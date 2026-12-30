// 两个共存实验共享固件。打包时和 monitor.h 放在 CoexistLab/ 内。
window.coexistDevice = [
  { name:'CoexistLab.ino', code:String.raw`// ESP32-S3-DevKitC-1 N16R8 v1.1 · Arduino-ESP32 3.3.7
// USB-UART 115200，USB CDC On Boot Disabled。只在自己的设备和可信局域网内使用。
#include <Arduino.h>
#include <atomic>
#include <esp_mac.h>
#include <WiFi.h>
#include <WebServer.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEAdvertising.h>
#include <BLE2902.h>
#include "secrets.h"
#include "monitor.h"

constexpr char SERVICE_ID[] = "9b350001-abcd-4c27-93be-001122334455";
constexpr char NOTIFY_ID[]  = "9b350002-abcd-4c27-93be-001122334455";
char tag[5], boardName[16], mode = 0;
WebServer server(80);
BLEAdvertising *advertising = nullptr;
BLECharacteristic *reading = nullptr;

// 只有 loop() 读写这两个计数，包括同步的 WebServer 路由。65535 后回到 0。
uint16_t bleSequence = 0, sampleCount = 0;

// BLE 回调与 loop() 分属不同任务。奇数表示已订阅，每次切换都更新代数，
// 即使快速退订后又订阅，loop() 也会重新等一秒，不会补发离线时的数据。
std::atomic<uint32_t> subscription{0};
std::atomic<bool> needAdvertising{false};

void changeSubscription(bool enabled) {
  if (bool(subscription.load() & 1U) == enabled) return;
  subscription.fetch_add(1);
  Serial.println(enabled ? "BLE SUBSCRIBED" : "BLE UNSUBSCRIBED");
}

#if defined(CONFIG_BLUEDROID_ENABLED)
BLE2902 *cccd = nullptr;
class SubscriptionEvents : public BLEDescriptorCallbacks {
  void onWrite(BLEDescriptor *desc) override {
    changeSubscription(desc->getLength() == 2 && cccd->getNotifications());
  }
};
#elif defined(CONFIG_NIMBLE_ENABLED)
// NimBLE 由协议栈提供 0x2902，不能再挂第二个。
class SubscriptionEvents : public BLECharacteristicCallbacks {
  void onSubscribe(BLECharacteristic *, ble_gap_conn_desc *, uint16_t flags) override {
    changeSubscription((flags & 1U) != 0);
  }
};
#endif

class LinkEvents : public BLEServerCallbacks {
  void onConnect(BLEServer *) override {
    changeSubscription(false);
#if defined(CONFIG_BLUEDROID_ENABLED)
    cccd->setNotifications(false);
#endif
    Serial.println("BLE CONNECTED");
  }
  void onDisconnect(BLEServer *) override {
    changeSubscription(false);
    needAdvertising.store(true);
    Serial.println("BLE DISCONNECTED");
  }
};

bool advertiseBoard() {
  if (!advertising->start()) return false;
  Serial.printf("BLE ADV %s\n", boardName);
  return true;
}

bool beginPeripheral() {
  if (!BLEDevice::init(boardName)) return false;
  BLEServer *gatt = BLEDevice::createServer();
  if (!gatt) return false;
  gatt->setCallbacks(new LinkEvents());
  // 单客户端。连接建立后不继续广播，断开后由主循环恢复。
  gatt->advertiseOnDisconnect(false);
  BLEService *service = gatt->createService(SERVICE_ID);
  if (!service) return false;
  reading = service->createCharacteristic(
    NOTIFY_ID, BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY);
  if (!reading) return false;
  char initial[] = {mode, ',', '0', ',', '0'};
  reading->setValue((const uint8_t *)initial, sizeof(initial));
#if defined(CONFIG_BLUEDROID_ENABLED)
  cccd = new BLE2902();
  cccd->setCallbacks(new SubscriptionEvents());
  reading->addDescriptor(cccd);
#elif defined(CONFIG_NIMBLE_ENABLED)
  reading->setCallbacks(new SubscriptionEvents());
#endif
  if (!service->start()) return false;
  advertising = BLEDevice::getAdvertising();
  if (!advertising) return false;
  advertising->addServiceUUID(SERVICE_ID);
  advertising->setScanResponse(true);
#if defined(CONFIG_BLUEDROID_ENABLED)
  // 128 位服务 UUID 放在广播包，完整板名放在扫描响应，避免名称被截短。
  BLEAdvertisementData response;
  response.setName(boardName);
  if (!advertising->setScanResponseData(response)) return false;
#endif
  return advertiseBoard();
}

void tickPeripheral() {
  static uint32_t session = 0, lastSent = 0, disconnectedAt = 0;
  static bool waiting = false;
  const uint32_t now = millis();
  if (needAdvertising.exchange(false)) {
    waiting = true;
    disconnectedAt = now;
  }
  if (waiting && now - disconnectedAt >= 500U) {
    waiting = !advertiseBoard();
    disconnectedAt = now;
    if (waiting) Serial.println("BLE ADV RETRY");
  }

  const uint32_t current = subscription.load();
  if (current != session) {
    session = current;
    lastSent = now;
  }
  if (!(session & 1U) || now - lastSent < 1000U) return;
  lastSent = now;  // 遇到延迟不追发
  const uint16_t next = uint16_t(bleSequence + 1U);
  char text[16];  // 最长 C,65535,65535，共 13 字节
  const int n = snprintf(text, sizeof(text), "%c,%u,%u", mode, unsigned(next), unsigned(sampleCount));
  if (subscription.load() != session) return;
  reading->setValue((const uint8_t *)text, size_t(n));
  reading->notify();
  bleSequence = next;  // 尝试通知的序号，不能作为接收端已收到的证明
}

void noCache() {
  server.sendHeader("Cache-Control", "no-store, no-cache, max-age=0");
}

void beginLocalWeb() {
  server.on("/", HTTP_GET, []() {
    noCache();
    server.send_P(200, "text/html; charset=utf-8", MONITOR_HTML);
  });
  server.on("/sample", HTTP_GET, []() {
    ++sampleCount;
    char json[80];
    snprintf(json, sizeof(json), "{\"mode\":\"%c\",\"ble\":%u,\"count\":%u,\"tag\":\"%s\"}",
             mode, unsigned(bleSequence), unsigned(sampleCount), tag);
    noCache();
    server.send(200, "application/json", json);
  });
  server.onNotFound([]() {
    noCache();
    server.send(404, "text/plain", "Not found");
  });
  // 只连填写的自有网络，不把本次连接配置保存到 NVS。
  Serial.println("WIFI CONNECTING");
  WiFi.persistent(false);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
}

void tickLocalWeb() {
  static bool serving = false;
  static uint32_t lastHint = millis();
  static IPAddress address;
  const IPAddress ip = WiFi.localIP();
  const bool ready = WiFi.status() == WL_CONNECTED && uint32_t(ip) != 0;
  if (serving && (!ready || ip != address)) {
    server.stop();
    serving = false;
    lastHint = millis();
    Serial.println("WEB OFFLINE");
  }
  if (!ready) {
    if (millis() - lastHint >= 20000U) {
      Serial.println("WIFI WAITING - check 2.4 GHz and secrets.h");
      lastHint = millis();
    }
    return;
  }
  if (!serving) {
    address = ip;
    server.begin();
    serving = true;
    Serial.printf("WEB http://%s/\n", address.toString().c_str());
  }
  server.handleClient();
}

void setup() {
  Serial.begin(115200);
  delay(300);
  uint8_t mac[6];
  if (esp_efuse_mac_get_default(mac) != ESP_OK) {
    Serial.println("BOARD ID ERROR - press EN");
    for (;;) delay(1000);
  }
  snprintf(tag, sizeof(tag), "%02X%02X", unsigned(mac[4]), unsigned(mac[5]));
  snprintf(boardName, sizeof(boardName), "ESP32-Lab-%s", tag);
  Serial.printf("BOARD %s\n", boardName);
  Serial.println("READY B=BLE W=WiFi C=Both");
  // 只在启动阶段接收本地串口的一个模式字母。按 EN 重新选择。
  while (!mode) {
    int c = Serial.read();
    if (c == 'B' || c == 'W' || c == 'C') mode = char(c);
    else delay(10);
  }
  Serial.printf("MODE %c\n", mode);
  if (mode != 'B') {
    if (!WIFI_SSID[0] || !WIFI_PASSWORD[0] || !strcmp(WIFI_SSID, "YOUR_2G_WIFI") ||
        !strcmp(WIFI_PASSWORD, "YOUR_WIFI_PASSWORD")) {
      Serial.println("EDIT secrets.h THEN UPLOAD");
      for (;;) delay(1000);
    }
    beginLocalWeb();
  }
  if (mode != 'W' && !beginPeripheral()) {
    Serial.println("BLE INIT ERROR - press EN");
    for (;;) delay(1000);
  }
}

void loop() {
  if (mode != 'W') tickPeripheral();
  if (mode != 'B') tickLocalWeb();
  delay(2);
}
` },
  { name:'secrets.h', code:String.raw`#pragma once
// 替换成自己的 2.4 GHz 网络信息。不要公开修改后的源码或固件。
constexpr char WIFI_SSID[] = "YOUR_2G_WIFI";
constexpr char WIFI_PASSWORD[] = "YOUR_WIFI_PASSWORD";
` }
];
