// 价格为人民币小批量采购预算。按官方板型核对接口，兼容板需重查丝印和原理图。
(() => {
  const kits = 'https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/';
  const guide = (path) => ['乐鑫 · 开发板与引脚表', kits + path + '/user_guide.html'];
  const arduino = 'https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/';
  const price = ['乐鑫 · 开发板样品参考价', 'https://www.espressif.com/zh-hans/products/devkits'];
  const shop = (part) => ['得捷 · 开发板零售价', 'https://www.digikey.cn/zh/products/detail/espressif-systems/' + part];
  const micro = ['Micro-USB 数据线', 1, 5, 15, '选 Micro-B 插头，能传数据。可复用旧手机数据线。'];
  const typeC = ['USB-C 数据线', 1, 6, 18, '按电脑接口选 A 转 C 或 C 转 C，确认带数据线芯。'];
  const bread = ['小面包板', 1, 3, 8, '170 孔即可。开发板放在旁边，只把小元件插到面包板上。'];
  const jump = ['母对公杜邦线小包', 1, 2, 6, '母头套开发板排针，公头插面包板。选 10～20 cm 长。'];
  const install = '第一次使用 Arduino IDE 2，在首选项的「其他开发板管理器地址」添加 https://espressif.github.io/arduino-esp32/package_esp32_index.json ，打开开发板管理器，安装 Espressif Systems 的 esp32 3.3.7。';
  const idf = '用乐鑫安装管理器安装 ESP-IDF v5.5.3 和对应芯片工具链，打开该版本的 ESP-IDF PowerShell。输入 idf.py --version 核对版本。以下以 Windows 为例，先进入无空格的英文工作目录。';
  const layout = ' 若单独下载的文件名以 main_ 开头，把它移到 main 子目录，去掉 main_ 前缀，使路径与代码框标题一致。';
  const flash = '从设备管理器找出插板后新增的端口，以下用 COM5 举例。依次运行 idf.py build 和 idf.py -p COM5 flash monitor。按 Ctrl+] 退出监视器。';
  const idfGuide = (target) => ['乐鑫 · 安装与烧录', 'https://docs.espressif.com/projects/esp-idf/zh_CN/v5.5.3/' + target + '/get-started/index.html'];

  window.PROJECTS = {
    esp32: {
      title: '手机遥控晚安灯',
      summary: '用手机连上 ESP32 自建的热点，在浏览器里开关一盏小灯。点「晚安」后离开网页，灯也会在 30 秒后熄灭。',
      level: '入门', time: '35 分钟', stack: 'Arduino-ESP32 3.3.7 · Wi-Fi AP / WebServer',
      bom: [
        ['ESP32-DevKitC V4 · 32E', 1, 75, 95, '搜 ESP32-DevKitC-32E，选 WROOM-32E、板载天线、两排各 19 针且已焊排针的版本。得捷单片参考约 ¥83。'],
        ['红色直插 LED', 1, 0.2, 1, '选 5 mm 散光红灯，长脚是正极。'],
        ['330 Ω 直插电阻', 1, 0.1, 1, '1/4 W 即可。四色环常见橙、橙、棕、金，注意别选 330 kΩ。'],
        bread, jump, micro
      ],
      wires: [
        ['GPIO23', '330 Ω 电阻一端', 'J3-2，丝印 23，指南中记作 IO23。输出高电平点亮。'],
        ['电阻另一端', 'LED 长脚（正极）', '串联限流，两个器件的这两只脚插同一排相连的孔。'],
        ['GND', 'LED 短脚（负极）', 'J3-1。灯壳平边也指向负极。'],
        ['Micro-USB', '电脑 USB', '烧录并供电。只做低压演示，勿接市电灯具。']
      ],
      steps: [
        ['搭出三排小电路', '拔下 USB。把电阻跨接在面包板的第 1、2 排，LED 长短脚分别插第 2、3 排。用两根杜邦线从 IO23、GND 分别接到第 1、3 排。同一排需位于中央沟槽同一侧。'],
        ['选择开发板', install + ' 连接 Micro-USB，在工具菜单选 ESP32 Dev Module 和新出现的串口。WiFi、WebServer 均随开发板包安装。'],
        ['设置自己的热点', '把代码完整粘贴到新草图，将 PASS 改成自己设置的 8～63 位英文或数字密码。这是新热点的密码，无需家庭路由器。点验证，再点上传。'],
        ['让手机留在热点上', '打开 115200 波特率的串口监视器，按一下 EN。手机连接 NightLamp，系统提示「无互联网」时选继续连接。用浏览器在地址栏输入串口显示的地址，通常为 http://192.168.4.1/ 。'],
        ['观察定时器', '点「晚安」时板子记下开灯时间。主循环一边处理新请求，一边用 millis() 比较经过的时间，因此倒计时期间仍可手动关灯或改为常亮。']
      ],
      files: [{name:'NightLamp.ino',code:String.raw`#include <WiFi.h>
#include <WebServer.h>

constexpr int LAMP = 23;
const char *PASS = "ChangeMe823";  // 上传前改成自己的热点密码
WebServer web(80);
bool lit = false, timed = false;
uint32_t started = 0;

void setLamp(bool on, bool timer) {
  lit = on;
  timed = timer;
  started = millis();
  digitalWrite(LAMP, on ? HIGH : LOW);
}

void page() {
  String html = R"HTML(<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>晚安灯</title>
<style>body{text-align:center;background:#162339;color:white;padding:12vh 0}
button{font-size:20px;padding:14px;margin:6px;border-radius:12px}</style>
<h1>晚安灯</h1><p>)HTML";
  html += timed ? "30 秒定时中" : (lit ? "常亮" : "已关闭");
  html += R"HTML(</p><form action="/set" method="post">
<button name="m" value="on">开灯</button>
<button name="m" value="off">关灯</button>
<button name="m" value="sleep">晚安 · 30 秒</button></form>)HTML";
  if (timed) html += "<script>setTimeout(()=>location.reload(),2000)</script>";
  web.sendHeader("Cache-Control", "no-store");
  web.send(200, "text/html; charset=utf-8", html);
}

void changeLamp() {
  String m = web.arg("m");
  if (m == "on") setLamp(true, false);
  else if (m == "off") setLamp(false, false);
  else if (m == "sleep") setLamp(true, true);
  web.sendHeader("Location", "/");
  web.send(303, "text/plain", "");
}

void setup() {
  Serial.begin(115200);
  pinMode(LAMP, OUTPUT);
  setLamp(false, false);
  WiFi.mode(WIFI_AP);
  if (!WiFi.softAP("NightLamp", PASS)) {
    Serial.println("AP failed: check password");
    return;
  }
  Serial.print("http://");
  Serial.println(WiFi.softAPIP());
  web.on("/", HTTP_GET, page);
  web.on("/set", HTTP_POST, changeLamp);
  web.begin();
}

void loop() {
  web.handleClient();
  if (timed && millis() - started >= 30000UL) setLamp(false, false);
  delay(2);
}`}],
      test: [
        '上电时外接 LED 熄灭。点开灯、关灯各一次，灯与网页状态均切换。',
        '点晚安后锁屏，约 30 秒后灯自行熄灭。再试一次，倒计时中点开灯，超过 30 秒仍保持常亮。'
      ],
      fix: [
        ['网页能开，灯不亮', '断电检查 LED 方向，确认电阻两脚分处不同排，GPIO23 没接成排针第 23 脚。板上电源灯一直亮是正常的。'],
        ['手机连上又跳走', '保留这个无互联网连接，暂时关闭自动切换移动数据。地址以 http:// 开头，避免浏览器强制使用 HTTPS。'],
        ['上传停在 Connecting', '确认端口和数据线，按住 BOOT，轻按 EN 后松开 EN，开始写入再松开 BOOT。完成后再按一次 EN。']
      ],
      extra: '给纸灯罩画一片星空，把 LED 放在后面。将 30000UL 改为 120000UL，同时修改网页上的秒数，就有了两分钟倒计时灯。',
      sources: [
        guide('esp32/esp32-devkitc'),
        ['乐鑫 · 热点示例', arduino + 'WiFi/examples/WiFiAccessPoint/WiFiAccessPoint.ino'],
        ['乐鑫 · WebServer 示例', arduino + 'WebServer/examples/HelloServer/HelloServer.ino'],
        shop('ESP32-DEVKITC-32E/12091810')
      ]
    },

    s2: {
      title: '一键暂停音乐',
      summary: '把轻触按键做成桌上的播放键。电脑把 S2 识别为 USB 多媒体控制器，按一下暂停，再按一下继续。',
      level: '入门', time: '30 分钟', stack: 'Arduino-ESP32 3.3.7 · USB HID',
      bom: [
        ['ESP32-S2-DevKitC-1-N8R2', 1, 60, 85, '乐鑫样品参考 ¥60。确认板上有 UART 和原生 USB 两个接口，排针已焊。'],
        ['两脚常开轻触按键', 1, 0.5, 3, '选适合面包板的直插瞬时按键，松手会弹起。'],
        bread, jump, micro
      ],
      wires: [
        ['GPIO4', '按键一端', 'J1-4，输入并启用内部上拉。'],
        ['GND', '按键另一端', 'J1-22，丝印 G。按下时 GPIO4 变低。'],
        ['USB-to-UART', '电脑 USB', '第一阶段用此口烧录。'],
        ['ESP32-S2 USB', '电脑 USB', '第二阶段改接此口。GPIO19、20 已作 USB D−、D+，保持空闲。']
      ],
      steps: [
        ['试一试开关', '断电，把两脚按键插在面包板的不同排。两根线分别将按键两端接至 4 和 G。内部上拉让松开时的输入稳定为高电平，这一路不必再接 3V3。'],
        ['用串口烧录', install + ' 接 USB-to-UART，选 ESP32S2 Dev Module、Flash Size 8MB、Upload Mode → UART0、USB CDC On Boot → Disabled，选对应串口。'],
        ['上传草图并换口', '复制整份 MediaKey.ino，验证后上传。完成后拔下数据线，将同一根线插到 ESP32-S2 USB 口。等待电脑识别 HID 设备，无需打开串口监视器。'],
        ['用播放器测试', '在电脑上打开一个支持系统媒体键的播放器，手动开始播放。每次按下时，程序等待 25 毫秒确认触点稳定，再发出一次按下和释放报告。松手后才能重新触发。']
      ],
      files: [{name:'MediaKey.ino',code:String.raw`#include <USB.h>
#include <USBHIDConsumerControl.h>

USBHIDConsumerControl media;
constexpr int KEY = 4;
int lastSample = HIGH, stable = HIGH;
uint32_t changedAt = 0;

void setup() {
  pinMode(KEY, INPUT_PULLUP);
  media.begin();
  USB.begin();
}

void loop() {
  int sample = digitalRead(KEY);
  if (sample != lastSample) {
    changedAt = millis();
    lastSample = sample;
  }
  if (sample != stable && millis() - changedAt >= 25) {
    stable = sample;
    if (stable == LOW) {
      media.press(CONSUMER_CONTROL_PLAY_PAUSE);
      delay(25);
      media.release();
    }
  }
  delay(2);
}`}],
      test: [
        '播放音乐时按一次，播放器暂停。长按两秒也只切换一次。',
        '松开后再按，播放恢复。拔插原生 USB 后，等待识别，功能仍在。'
      ],
      fix: [
        ['设备管理器只显示串口', '播放控制需要 ESP32-S2 USB 口。USB-to-UART 只提供串口通信。检查线材是否支持数据。'],
        ['电脑识别了设备却没有动作', '关闭其他播放标签页，先在播放器里手动点播放。断电检查按钮两脚是否误插同一排。'],
        ['换口后不能再上传', '把线接回 UART，重新选端口和 UART0。必要时按住 BOOT 点一下 RESET，进入下载模式。']
      ],
      extra: '把 CONSUMER_CONTROL_PLAY_PAUSE 改成 CONSUMER_CONTROL_SCAN_NEXT 可做切歌键。想保留两种功能，就再把一个常开按键接在 GPIO5 与 GND 之间，单独记录第二个按键的稳定状态。',
      sources: [guide('esp32s2/esp32-s2-devkitc-1'),
        ['乐鑫 · 多媒体按键示例', arduino + 'USB/examples/ConsumerControl/ConsumerControl.ino'],
        ['乐鑫 · 多媒体键值定义', arduino + 'USB/src/USBHIDConsumerControl.h'], price]
    },

    c2: {
      title: '绿灯抢拍挑战',
      summary: '红灯时忍住，绿灯一亮就按 BOOT。用板载三色灯和微秒计时器测反应速度，抢跑会亮蓝灯。',
      level: '进阶', time: '40 分钟', stack: 'ESP-IDF 5.5.3 · GPIO / esp_timer',
      bom: [
        ['ESP8684-DevKitM-1-H4X · v1.1', 1, 60, 80, '乐鑫样品参考 ¥60。认准 ESP8684-MINI-1-H4X 和 v1.1，早期单线彩灯版不适用。'],
        micro
      ],
      wires: [
        ['GPIO0 / GPIO1', '板载 D6 红 / 绿', '两路输出，共阳极，低电平点亮。'],
        ['GPIO8', '板载 D6 蓝', '输出，低电平点亮。复位时勿外接负载。'],
        ['GPIO9', '板载 BOOT', '上拉输入，按下为低。上电时松手。'],
        ['Micro-USB', '电脑 USB', '串口显示成绩，无需外接元件。']
      ],
      steps: [
        ['确认工具链', idf + ' 本板在工具里叫 esp32c2。'],
        ['创建空项目', '依次输入 mkdir reaction、cd reaction、mkdir main。按下方相对路径新建 4 个文件并粘贴内容。注意根目录和 main 下各有一个 CMakeLists.txt，sdkconfig.defaults 末尾不要加 .txt。' + layout],
        ['配置 26 MHz 晶振', '在 reaction 目录运行 idf.py set-target esp32c2，再运行 idf.py menuconfig。按 / 搜 XTAL_FREQ_26，确认它为 y。这里选的是模组主晶振频率，不能按 CPU 主频填写。按 Q 退出。'],
        ['写入并看成绩', flash + ' 等启动日志出现、板载 RGB 变红后再用 BOOT 玩游戏。'],
        ['试五轮', '红灯持续约 1.5～4 秒，变绿时尽快按下 BOOT，串口显示本次和最佳成绩。红灯抢跑时蓝灯亮。松开按键后下一轮自动开始，五轮内看谁用时最短。']
      ],
      files: [
        {name:'CMakeLists.txt',code:String.raw`cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(reaction)`},
        {name:'main/CMakeLists.txt',code:String.raw`idf_component_register(SRCS "reaction.c"
    INCLUDE_DIRS "."
    PRIV_REQUIRES esp_driver_gpio esp_timer esp_hw_support)`},
        {name:'sdkconfig.defaults',code:String.raw`CONFIG_XTAL_FREQ_26=y
CONFIG_ESPTOOLPY_FLASHSIZE_4MB=y
CONFIG_FREERTOS_HZ=1000`},
        {name:'main/reaction.c',code:String.raw`#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_timer.h"
#include "esp_random.h"

enum { RED = 0, GREEN = 1, BLUE = 8, KEY = 9 };

static void show(int color) {
    gpio_set_level(RED, color != RED);
    gpio_set_level(GREEN, color != GREEN);
    gpio_set_level(BLUE, color != BLUE);
}

void app_main(void) {
    gpio_set_direction(RED, GPIO_MODE_OUTPUT);
    gpio_set_direction(GREEN, GPIO_MODE_OUTPUT);
    gpio_set_direction(BLUE, GPIO_MODE_OUTPUT);
    gpio_set_direction(KEY, GPIO_MODE_INPUT);
    gpio_set_pull_mode(KEY, GPIO_PULLUP_ONLY);
    show(-1);
    int best = 5001;
    for (;;) {
        while (!gpio_get_level(KEY)) vTaskDelay(10);
        vTaskDelay(pdMS_TO_TICKS(80));
        show(RED);
        int64_t go = esp_timer_get_time() + 1500000 + esp_random() % 2500000;
        while (gpio_get_level(KEY) && esp_timer_get_time() < go)
            vTaskDelay(1);

        if (!gpio_get_level(KEY)) {
            show(BLUE);
            puts("Too early!");
        } else {
            show(GREEN);
            int64_t start = esp_timer_get_time();
            while (gpio_get_level(KEY) && esp_timer_get_time() - start < 5000000)
                vTaskDelay(1);
            int ms = (int)((esp_timer_get_time() - start) / 1000);
            show(-1);
            if (ms >= 5000) {
                puts("Timeout");
            } else {
                if (ms < best) best = ms;
                printf("%d ms | best %d ms\n", ms, best);
            }
        }
        vTaskDelay(pdMS_TO_TICKS(1100));
        show(-1);
    }
}`}
      ],
      test: [
        '绿灯后按键，串口得到毫秒数。程序每个系统节拍读取一次按键，适合游戏比较，不能当作精密测速仪。',
        '故意抢跑确认蓝灯和 Too early!，再等一次绿灯超过五秒确认 Timeout。两次都不会更新最佳值。'
      ],
      fix: [
        ['上电后不运行', '松开 BOOT 再按 RESET，确认目标为 esp32c2。进入下载模式才需要在复位时按住 BOOT。'],
        ['时间异常或串口乱码', '检查工程生成的 sdkconfig 是否包含 CONFIG_XTAL_FREQ_26=y 和 CONFIG_FREERTOS_HZ=1000。已有配置优先于 defaults，改用 menuconfig 修正后重编译。'],
        ['红绿灯均不亮', '复核板号和版本。v1.1 的灯有三根独立控制线，旧版只接 GPIO8，驱动方式不同。']
      ],
      extra: '在有效成绩分支累计五次用时，除以 5 得到平均值。和最佳值对照，看看连续练习是否能提高稳定性。',
      sources: [guide('esp32c2/esp8684-devkitm-1'),
        ['乐鑫 · D6 与 BOOT 原理图', 'https://dl.espressif.com/dl/schematics/esp8684-devkitm-1-schematics_V1.1.pdf'],
        ['乐鑫 · 模组晶振规格', 'https://documentation.espressif.com/esp8684-mini-1_mini-1u_datasheet_cn.pdf'],
        ['乐鑫 · 高精度计时器', 'https://docs.espressif.com/projects/esp-idf/en/v5.5.3/esp32c2/api-reference/system/esp_timer.html'],
        idfGuide('esp32c2'), price]
    },

    c5: {
      title: '双频 Wi-Fi 信号灯',
      summary: '同一张书桌上，2.4 GHz 和 5 GHz 哪个信号更强？让 C5 分两次连接家里的路由器，用三种颜色标记信号强弱。',
      level: '进阶', time: '35 分钟', stack: 'Arduino-ESP32 3.3.7 · 双频 Wi-Fi',
      bom: [
        ['ESP32-C5-DevKitC-1-N8R8 · v1.2', 1, 99, 125, '乐鑫样品参考 ¥99，得捷单片约 ¥124。选带板载天线的版本，确认 RGB 在 GPIO27。'],
        typeC
      ],
      wires: [
        ['USB-to-UART', '电脑 USB', '使用转串口的 Type-C 口烧录并记录结果。'],
        ['GPIO27', '板载 RGB 数据输入', '单线输出，已接好。复位时勿外接负载。']
      ],
      steps: [
        ['准备双频网络', '使用自己管理的双频路由器，确认两个频段都已启用。若两个频段共用名称和密码，两轮使用同一组凭据。若名称分开，第二轮要同时修改 SSID 和密码。'],
        ['配置开发板', install + ' 选 ESP32C5 Dev Module、Flash Size 8MB、Partition Scheme → 8M with spiffs、USB CDC On Boot → Disabled，接 UART 口并选择对应端口。'],
        ['先测 2.4 GHz', '在代码顶部填入自家 Wi-Fi 信息，保留 USE_5G = false。验证、上传，打开 115200 串口监视器。每秒输出当前信道和信号强度，抄下连续 5 次读数。请勿公开带密码的草图。'],
        ['再测 5 GHz', '将 USE_5G 改成 true，必要时更换网络名称和密码，重新上传。保持电脑、板子位置和朝向一致，再记 5 个数。每组排序取中间值。'],
        ['解读结果', 'RSSI 使用 dBm，−48 比 −73 强。程序以 −60、−75 为分界线显示绿、黄、红。阈值是本次观察的约定，不能由 RSSI 直接推算网速或距离。']
      ],
      files: [{name:'BandLamp.ino',code:String.raw`#include <WiFi.h>
const char *SSID = "YourWiFi";
const char *PASS = "YourPassword";
constexpr bool USE_5G = false;
constexpr int PIXEL = 27;

void setup() {
  Serial.begin(115200);
  rgbLedWrite(PIXEL, 0, 0, 12);
  WiFi.persistent(false);
  WiFi.mode(WIFI_STA);
  if (!WiFi.setBandMode(USE_5G ? WIFI_BAND_MODE_5G_ONLY : WIFI_BAND_MODE_2G_ONLY)) {
    Serial.println("Band selection failed");
    while (true) delay(1000);
  }
  WiFi.setAutoReconnect(true);
  WiFi.begin(SSID, PASS);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    rgbLedWrite(PIXEL, 0, 0, 12);
    Serial.println("Waiting for Wi-Fi...");
  } else {
    int rssi = WiFi.RSSI();
    int channel = WiFi.channel();
    Serial.printf("%s GHz | CH %d | %d dBm\n",
                  channel > 14 ? "5" : "2.4", channel, rssi);
    if (rssi >= -60) rgbLedWrite(PIXEL, 0, 20, 0);
    else if (rssi >= -75) rgbLedWrite(PIXEL, 22, 12, 0);
    else rgbLedWrite(PIXEL, 22, 0, 0);
  }
  delay(1000);
}`}],
      test: [
        '接入前蓝灯常亮。接入后每秒出现一条带信道的记录，灯色与数字对应。',
        '两轮串口分别显示 2.4 GHz、5 GHz。换到隔墙位置重复一遍，比较两组中间值各自变化多少。'
      ],
      fix: [
        ['只有 5 GHz 连不上', '检查第二轮 SSID，确认路由器打开了 5 GHz。若路由器允许，可试本地法规允许的非 DFS 信道，例如 36。'],
        ['上电后始终蓝灯', '先看串口。若显示 Waiting，核对密码和频段后按 RESET。若显示 Band selection failed，检查选板与开发板包版本。'],
        ['串口有值但灯不对', '核对是 C5-DevKitC-1 v1.2，灯线接在 GPIO27。其他板的 RGB 引脚需要按其原理图修改。']
      ],
      extra: '画一张家里的简图，每个房间写下两组中间值。用色笔标出信号变化最大的地方，试着移开遮挡物后再做一轮。',
      sources: [guide('esp32c5/esp32-c5-devkitc-1'),
        ['乐鑫 · setBandMode 实现', arduino + 'WiFi/src/WiFiGeneric.cpp'],
        ['乐鑫 · C5 板载灯定义', 'https://github.com/espressif/arduino-esp32/blob/3.3.7/variants/esp32c5/pins_arduino.h'],
        price, shop('ESP32-C5-DEVKITC-1-N8R8/28718162')]
    },

    c6: {
      title: '会变色的盆栽',
      summary: '用两份干湿不同的盆土校准电容探头。土干时亮橙灯，刚浇过水亮蓝灯，串口显示这盆土自己的湿润指数。',
      level: '进阶', time: '55 分钟', stack: 'Arduino-ESP32 3.3.7 · ADC / RGB',
      bom: [
        ['ESP32-C6-DevKitC-1-N8 · v1.2', 1, 74, 90, '乐鑫样品参考 ¥74。选有排针、板载天线的 DevKitC，确认 RGB 位于 GPIO8。'],
        ['SEN0193 电容式土壤湿度探头', 1, 35, 55, '选能用 3.3 V 的模拟输出款，带 Gravity 三芯线。准备两杯同种盆土。'],
        ['10 kΩ 直插电阻', 2, 0.1, 1, '两只等值电阻搭成分压器，让探头信号减半。'],
        ['公对公杜邦线小包', 1, 2, 6, '用三根把探头附带线末端的母头转接到面包板。'],
        bread, jump, typeC
      ],
      wires: [
        ['3V3', '探头 VCC（+）', 'J1-1 供电，核对线序后连接。'],
        ['GND', '探头 GND（−）及 R2 下端', 'J1-15，丝印 G。所有地线插在同一连通排。'],
        ['探头 AOUT（A）', 'R1 上端', '模拟电压从探头输出，R1、R2 均为 10 kΩ。'],
        ['GPIO3', 'R1 下端与 R2 上端的交点', 'J1-13，ADC1_CH3 输入，测量分压后电压。'],
        ['GPIO8', '板载 RGB', '输出灯色，已连接。'],
        ['USB-to-UART', '电脑 USB', '供电、烧录、查看原始读数。']
      ],
      steps: [
        ['先搭分压器', '断电。面包板同一侧用第 1、2、3、4 排分别作 3V3、AOUT、采样点、地。R1 跨第 2 和第 3 排，R2 跨第 3 和第 4 排。GPIO3 接第 3 排。探头的 +、A、− 依次接第 1、2、4 排。再将第 1 和第 4 排分别接到 3V3 和 G。'],
        ['烧录采样程序', install + ' 选 ESP32C6 Dev Module、Flash Size 8MB，USB CDC On Boot 设为 Disabled。选好 UART 端口，上传草图，打开 115200 串口监视器。'],
        ['记录两个基准', '先把探头插进偏干的土里，等读数稳定，抄下几次 raw 的中间值。再插进浇透后已沥去积水的土里，保持相同深度，记下第二个值。只埋入探测片，避免水或泥触及元件、接头和开发板。'],
        ['用实测值替换示例值', '把两次读数分别写进 DRY 和 WET，再次上传。程序把干土映射为 0、湿土映射为 100，超出范围时取边界值。指数只用于同种土、同一探头的相对比较。'],
        ['放回花盆', '探头避开盆壁和排水孔，保持插入深度一致。将板子固定在花盆外干燥的位置。观察几天，根据植物习性再调整阈值。']
      ],
      files: [{name:'PlantLamp.ino', code:String.raw`constexpr int PROBE = 3;
constexpr int DRY = 1850;  // 换成偏干盆土 raw
constexpr int WET = 950;   // 换成湿润盆土 raw

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
}

void loop() {
  long sum = 0;
  for (int i = 0; i < 32; i++) {
    sum += analogRead(PROBE);
    delay(5);
  }
  int raw = sum / 32;
  Serial.printf("raw=%d  ", raw);
  if (abs(DRY - WET) < 50) {
    Serial.println("Check calibration");
    rgbLedWrite(8, 12, 0, 12);
  } else {
    long index = map(raw, DRY, WET, 0, 100);
    index = constrain(index, 0L, 100L);
    Serial.printf("index=%ld/100\n", index);
    if (index < 30) rgbLedWrite(8, 24, 6, 0);
    else if (index < 75) rgbLedWrite(8, 0, 16, 0);
    else rgbLedWrite(8, 0, 3, 22);
  }
  delay(1000);
}`}],
      test: [
        '换回校准用的两杯土，干土指数应靠近 0 并亮橙灯，湿土靠近 100 并亮蓝灯。',
        '逐次少量加水，等待水分扩散。指数在 30～74 时亮绿灯，75 及以上亮蓝灯。'
      ],
      fix: [
        ['始终是 0 或接近满量程', '断电检查 GPIO3 是否接两只电阻的交点，探头 AOUT 是否误接到地。确保探头用 3V3 供电。'],
        ['干湿几乎没有差异', '查看 raw 而非指数，检查插入深度、土壤接触与探头线序。两个基准相差小于 50 时亮紫灯，需重新校准。'],
        ['灯色在边界反复切换', '先固定探头并缩短模拟线。也可改成连续三次越过阈值才切换灯色。']
      ],
      extra: '每天同一时间记一次指数和浇水量，连成一周的曲线。用这条曲线来选提醒阈值，换盆换土后再校准。',
      sources: [guide('esp32c6/esp32-c6-devkitc-1'),
        ['DFRobot · SEN0193 参数', 'https://www.dfrobot.com/product-1385.html'],
        ['乐鑫 · Arduino ADC 读数', 'https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html'],
        ['DFRobot · C6 零售价', 'https://mall.dfrobot.com.cn/goods-3703.html'], price]
    },

    h2: {
      title: '蓝牙桌游骰子',
      summary: '在手机上点一次读取，H2 就掷一次骰子。手机显示点数，板载彩灯按点数闪烁，全程不需要 Wi-Fi 或网关。',
      level: '进阶', time: '40 分钟', stack: 'Arduino-ESP32 3.3.7 · BLE GATT',
      bom: [
        ['ESP32-H2-DevKitM-1-N4S', 1, 60, 85, '乐鑫样品参考 ¥60。选 4 MB Flash、带板载 RGB 的 DevKitM。'],
        typeC
      ],
      wires: [
        ['USB-to-UART', '电脑 USB', '供电、烧录、查看点数。'],
        ['GPIO8', '板载 RGB 数据输入', '单线输出，已连接。'],
        ['H2 蓝牙天线', '手机 BLE', '无线连接，天线一侧远离金属遮挡。']
      ],
      steps: [
        ['安装查看工具', '在手机安装 Nordic 的 nRF Connect for Mobile，开启蓝牙并授予应用所需的附近设备权限。部分旧版安卓还需打开定位才能发现附近设备。'],
        ['选择 H2', install + ' 选 ESP32H2 Dev Module、Partition Scheme → Huge APP、USB CDC On Boot → Disabled。接 UART 口选择串口，直接使用包内 BLE 库。'],
        ['写入骰子程序', '上传后打开 115200 串口监视器并按 RESET。出现 DiceH2 后，打开手机应用，在扫描页搜索 DiceH2，点 Connect。无需在系统蓝牙设置中手动配对。'],
        ['找到读取按钮', '展开以 93a10001 开头的自定义服务，找到 93a10002 开头的特征值。点 Read 或向下箭头。返回值是一个字节，十六进制 01～06 对应点数 1～6。'],
        ['看懂一次通信', '手机读取时，H2 在 onRead 里生成新点数，立即返回并把点数交给主循环闪灯。等这一轮闪完再读下一次。部分工具在连接后会自动读一次，也会触发掷骰。']
      ],
      files: [{name:'DiceH2.ino', code:String.raw`#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include "freertos/FreeRTOS.h"
#include "freertos/queue.h"
#include "esp_random.h"

const char *SERVICE = "93a10001-c7d4-40d1-b31d-a754bea32096";
const char *FACE = "93a10002-c7d4-40d1-b31d-a754bea32096";
QueueHandle_t rolls;

class DiceRead : public BLECharacteristicCallbacks {
  void onRead(BLECharacteristic *value) override {
    uint8_t n = 1 + esp_random() % 6;
    value->setValue(&n, 1);
    xQueueOverwrite(rolls, &n);
  }
};

void setup() {
  Serial.begin(115200);
  rolls = xQueueCreate(1, sizeof(uint8_t));
  if (!rolls || !BLEDevice::init("DiceH2")) {
    Serial.println("Startup failed");
    while (true) delay(1000);
  }
  BLEServer *server = BLEDevice::createServer();
  server->advertiseOnDisconnect(true);
  BLEService *service = server->createService(SERVICE);
  BLECharacteristic *face =
      service->createCharacteristic(FACE, BLECharacteristic::PROPERTY_READ);
  face->setCallbacks(new DiceRead());
  service->start();
  BLEAdvertising *adv = BLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE);
  adv->setScanResponse(true);
  BLEDevice::startAdvertising();
  Serial.println("DiceH2 ready");
}

void loop() {
  uint8_t n;
  if (xQueueReceive(rolls, &n, pdMS_TO_TICKS(100)) == pdTRUE) {
    Serial.printf("Roll: %u\n", (unsigned)n);
    for (int i = 0; i < n; i++) {
      rgbLedWrite(8, 0, 14, 20);
      delay(160);
      rgbLedWrite(8, 0, 0, 0);
      delay(230);
    }
  }
}`}],
      test: [
        '手机读到 04 时，串口应出现 Roll: 4，灯闪四次。连续两次得到相同点数也属正常。',
        '在应用里主动断开，重新扫描并连接，再次读取。'
      ],
      fix: [
        ['系统蓝牙列表没有 DiceH2', '在 nRF Connect 的扫描页查找。若另一个手机已连接，先从该手机断开。'],
        ['数值看起来像乱码', '切换到 HEX 或无符号 8 位整数显示，确认操作的是带 READ 属性的特征值。'],
        ['点数和闪灯次数不同', '频繁点击时队列只保留最新的待显示结果。每轮等 3 秒再点，可逐次核对。'],
        ['编译找不到 BLE 接口', '检查 esp32 开发板包为 3.3.7，排除后来安装的同名旧版 ESP32 BLE Arduino 库。']
      ],
      extra: '把生成点数的 6 改为 8，就得到八面骰。若多人同时玩，轮流用同一部手机操作，记录每个人三轮的总点数。',
      sources: [guide('esp32h2/esp32-h2-devkitm-1'),
        ['乐鑫 · BLE 服务示例', arduino + 'BLE/examples/Server/Server.ino'],
        ['乐鑫 · 读取回调', arduino + 'BLE/src/BLECharacteristic.cpp'],
        ['Nordic · 手机调试工具', 'https://www.nordicsemi.com/Products/Development-tools/nRF-Connect-for-mobile'], price]
    },

    p4: {
      title: '触屏追点赛',
      summary: '在 7 英寸触摸屏上追着圆点跑。每点中一次，圆点就换一个位置。连击十次后看总用时，再和朋友交换挑战。',
      level: '挑战', time: '100 分钟', stack: 'ESP-IDF 5.5.3 · ESP-BSP / LVGL 9.3',
      bom: [
        ['ESP32-P4-Function-EV-Board 屏幕套装', 1, 399, 500, '教程按 v1.5.2 编写，旧款已停产。预算参照 P4X-Function-EV-Board v1.6 的乐鑫样品价 ¥399，旧款库存价另询。两款均需配 7 英寸 1024×600 EK79007 屏、GT911 触控、转接板、15 针反向排线、两根跳线及铜柱。'],
        typeC,
        ['LCD 转接板 USB 供电线', 1, 5, 15, '与转接板 J1 插座匹配，单独为屏幕供电。'],
        ['5 V USB 电源', 1, 15, 35, '按套装的供电要求选合规电源。已有合适的 USB 电源可复用。']
      ],
      wires: [
        ['主板 MIPI DSI', 'LCD 转接板 J3', '主板输出图像，用两端触点分居两面的反向屏线。'],
        ['GPIO27', '转接板 J6 · RST_LCD', '主板 J1 上标 27 的引脚输出屏幕复位信号。'],
        ['GPIO26', '转接板 J6 · PWM', '主板 J1 上标 26 的引脚输出背光控制信号。'],
        ['转接板 J1', '独立 5 V USB 电源', '通过此口供电时不再并接两板的 5V、GND 跳线。'],
        ['主板 USB Serial/JTAG', '电脑 USB', '主板供电、烧录和调试，避开 USB OTG 和 C6 编程口。']
      ],
      steps: [
        ['分清两种板', '读取主板背面版本号。P4 v1.5.2 通常用 v1.x 芯片，直接使用下面的配置。若是 P4X v1.6、芯片 v3.x，要在首次配置前按第 4 步修改选项。此处只用配套的 1024×600 屏。'],
        ['先固定，再接线', '关闭主板开关，拔下两路电源。用短铜柱固定主板与转接板。轻开排线锁扣，检查触点面与插座金属触点相对，插到底后锁紧。主板用 DSI 屏接口，CSI 接口留给摄像头。接好两根控制线，用长铜柱支撑屏幕。'],
        ['建立工程', idf + ' 依次输入 mkdir tap_game、cd tap_game、mkdir main。按下方路径创建 5 个文件。首次构建需联网下载屏驱、触控驱动和 LVGL，文件名 idf_component.yml 中有下划线。' + layout],
        ['选择芯片修订版', '老款保持 CONFIG_ESP32P4_SELECTS_REV_LESS_V3=y。若是 v3.x 芯片，把末尾 y 改成 n，并把下一行换成 CONFIG_ESP32P4_REV_MIN_300=y。保存后运行 idf.py set-target esp32p4，再用 idf.py menuconfig 核对 Board Support Package (ESP32-P4) → Display 下的 LCD 类型为 1024×600 EK79007。'],
        ['上电烧录', '先给转接板 J1 供电，再接主板 USB Serial/JTAG 并将电源开关拨到 ON。' + flash + ' 若手动进过下载模式，烧录后松开 BOOT，按一下 RESET。'],
        ['开始追点', '点屏幕中央的 START 开始计时，之后每点中一次，圆点就换位置。十次命中后，顶部显示毫秒数。点 AGAIN 重赛。游戏在 LVGL 点击回调中更新坐标，主程序初始化界面时先取得显示锁。']
      ],
      files: [
        {name:'CMakeLists.txt', code:String.raw`cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(tap_game)`},
        {name:'main/CMakeLists.txt', code:String.raw`idf_component_register(SRCS "tap_game.c" INCLUDE_DIRS ".")`},
        {name:'main/idf_component.yml', code:String.raw`dependencies:
  espressif/esp32_p4_function_ev_board: "5.2.4~1"
  lvgl/lvgl: "9.3.0"`},
        {name:'sdkconfig.defaults',code:String.raw`CONFIG_ESP32P4_SELECTS_REV_LESS_V3=y
CONFIG_ESP32P4_REV_MIN_100=y
CONFIG_ESP_CONSOLE_USB_SERIAL_JTAG=y
CONFIG_ESPTOOLPY_FLASHSIZE_16MB=y
CONFIG_PARTITION_TABLE_SINGLE_APP_LARGE=y
CONFIG_SPIRAM=y
CONFIG_SPIRAM_MODE_HEX=y
CONFIG_FREERTOS_HZ=1000
CONFIG_BSP_LCD_TYPE_1024_600=y
CONFIG_LV_USE_CLIB_MALLOC=y
CONFIG_LV_USE_CLIB_SPRINTF=y
CONFIG_LV_USE_CLIB_STRING=y
CONFIG_LV_FONT_MONTSERRAT_28=y
CONFIG_LV_BUILD_EXAMPLES=n`},
        {name:'main/tap_game.c',code:String.raw`#include <stdio.h>
#include <stdint.h>
#include "bsp/esp-bsp.h"
#include "lvgl.h"

static lv_obj_t *target, *caption, *score;
static int hits = -1;
static uint32_t started;
static const int xy[10][2] = {
    {60,100}, {740,350}, {420,185}, {100,400}, {836,95},
    {500,395}, {245,210}, {690,120}, {340,360}, {800,415}
};

static void clicked(lv_event_t *event) {
    (void)event;
    char msg[64];
    if (hits < 0) {
        hits = 0;
        started = lv_tick_get();
        lv_label_set_text(caption, "TAP");
    } else {
        ++hits;
    }
    if (hits == 10) {
        uint32_t elapsed = lv_tick_get() - started;
        snprintf(msg, sizeof(msg), "10 / 10     %lu ms", (unsigned long)elapsed);
        lv_label_set_text(caption, "AGAIN");
        lv_obj_set_pos(target, 448, 236);
        hits = -1;
    } else {
        snprintf(msg, sizeof(msg), "Hits    %d / 10", hits);
        lv_obj_set_pos(target, xy[hits][0], xy[hits][1]);
    }
    lv_label_set_text(score, msg);
    lv_obj_center(caption);
}

void app_main(void) {
    if (!bsp_display_start()) {
        puts("Display init failed");
        return;
    }
    bsp_display_lock(0);
    lv_obj_t *screen = lv_screen_active();
    lv_obj_set_style_bg_color(screen, lv_color_hex(0x111B32), 0);
    lv_obj_set_style_text_font(screen, &lv_font_montserrat_28, 0);
    score = lv_label_create(screen);
    lv_label_set_text(score, "Tap the circle 10 times");
    lv_obj_set_style_text_color(score, lv_color_hex(0xF5F8FF), 0);
    lv_obj_align(score, LV_ALIGN_TOP_MID, 0, 26);
    target = lv_button_create(screen);
    lv_obj_set_size(target, 128, 128);
    lv_obj_set_pos(target, 448, 236);
    lv_obj_set_style_radius(target, LV_RADIUS_CIRCLE, 0);
    lv_obj_set_style_bg_color(target, lv_color_hex(0x067670), 0);
    caption = lv_label_create(target);
    lv_label_set_text(caption, "START");
    lv_obj_center(caption);
    lv_obj_add_event_cb(target, clicked, LV_EVENT_CLICKED, NULL);
    bsp_display_unlock();
    bsp_display_backlight_on();
}`}
      ],
      test: [
        '开机后出现深色底、绿色 START 圆点。点空白处，分数保持不变。',
        '点 START 后依次点中十个位置，出现 10 / 10 与毫秒成绩。点 AGAIN 后计时和命中数重新开始。'
      ],
      fix: [
        ['提示芯片 revision 不兼容', '核对启动日志中的芯片修订号。已生成 sdkconfig 时，用 menuconfig 搜 ESP32P4_SELECTS_REV_LESS_V3 和 Minimum Supported ESP32-P4 Revision 修正，重新构建。'],
        ['背光不亮或出现白屏', '完全断电后检查 J1 供电、J6 的 26 与 27、有无误接 CSI，以及排线两端的触点方向。避免带电插拔。'],
        ['有画面但点不动', '确认选用带 GT911 的触摸版本，检查模组到 LCD 转接板的触摸排线及主板 DSI 排线，查看串口是否有触控初始化错误。'],
        ['分配显示缓冲区失败', '确认 PSRAM 已启用，启动日志能识别外部 RAM，并检查是否选对芯片修订版。']
      ],
      extra: '先修改 xy 坐标表设计新路线。屏幕为 1024×600、圆点直径 128 像素，所以左上角的 x 取 0～896、y 取 90～472，避免遮住顶部成绩。',
      sources: [guide('esp32p4/esp32-p4-function-ev-board'),
        ['乐鑫 · P4X v1.6 接线', kits + 'esp32p4/esp32-p4x-function-ev-board/user_guide.html'],
        ['乐鑫 · BSP 与芯片修订版', 'https://components.espressif.com/components/espressif/esp32_p4_function_ev_board'],
        ['乐鑫 · 显示初始化示例', 'https://github.com/espressif/esp-bsp/tree/master/examples/display'],
        ['LVGL · 按钮控件', 'https://docs.lvgl.io/9.3/details/widgets/button.html'], idfGuide('esp32p4'), price]
    },

    c61: {
      title: '联网像素时钟',
      summary: '把网络时间画在一块硬币大小的 OLED 上。四个数字由七段短线组成，秒钟藏在闪动的两个点里。',
      level: '挑战', time: '75 分钟', stack: 'ESP-IDF 5.5.3 · Wi-Fi / SNTP / I²C',
      bom: [
        ['ESP32-C61-DevKitC-1-N8R2 · v2.0', 1, 70, 90, '得捷单片参考约 ¥74。找板上明确标注 C61 的版本，注意与 C6 区分。'],
        ['0.96 英寸 SSD1306 OLED 模块', 1, 12, 25, '128×64、I²C 四针、3.3 V 供电、地址 0x3C。选已焊排针、板载上拉和上电复位的模块。避开 SH1106 和 SPI 版。'],
        ['母对母杜邦线小包', 1, 2, 6, '取四根不同颜色的短线，建议长度 10～15 cm。'],
        typeC
      ],
      wires: [
        ['3V3', 'OLED · VCC', 'J1-1，供电。先看两端丝印，屏幕电源针顺序可能不同。'],
        ['GND', 'OLED · GND', 'J1-15，丝印 G，提供共同参考地。'],
        ['GPIO22', 'OLED · SDA', 'J3-6，双向数据。'],
        ['GPIO23', 'OLED · SCL', 'J3-5，主机输出时钟。两根总线均由模块上拉到 3.3 V。'],
        ['USB-to-UART', '电脑 USB', '转串口 Type-C 口，负责供电、烧录和日志。']
      ],
      steps: [
        ['确认屏幕规格', '拔掉数据线，按丝印连接四根线。确认屏幕是 SSD1306、128×64、I²C 地址 0x3C。若卖家标的是 8 位写地址 0x78，程序所用 7 位地址就是 0x3C。'],
        ['复制乐鑫网络示例', idf + ' 在新目录中依次执行下方「PowerShell」的两行命令，复制整个 SNTP 示例，保留根目录 CMakeLists.txt 和 main 下的 idf_component.yml、Kconfig.projbuild。'],
        ['替换两个文件', '在 pixel_clock 里按下方路径覆盖 main/CMakeLists.txt 和 main/sntp_example_main.c。代码借用原示例的联网组件，屏幕由 IDF 自带 I²C 驱动控制，不用装 Arduino 库。' + layout],
        ['填写 Wi-Fi 信息', '在 pixel_clock 目录依次运行 idf.py set-target esp32c61 和 idf.py menuconfig。在 Example Connection Configuration 中选 WiFi，填 WiFi SSID 和 WiFi Password。使用能访问互联网的 2.4 GHz 网络。按 S 保存、Q 退出，含密码的 sdkconfig 和固件仅在本地使用。'],
        ['烧录和校时', flash + ' 屏幕先显示四道短线。获取地址并从网络校时后，程序以 UTC+8 显示小时和分钟。串口每秒打印一次带秒数的时间。'],
        ['读懂画面', 'digit 函数把一个数字拆成 7 段，box 把各段填进 1024 字节显存。每个字节对应竖向的 8 个像素。第一个字节 0x40 告诉屏幕，后面是图像数据。']
      ],
      files: [
        {name:'PowerShell',code:String.raw`Copy-Item -LiteralPath "$env:IDF_PATH\examples\protocols\sntp" -Destination .\pixel_clock -Recurse
Set-Location .\pixel_clock`},
        {name:'main/CMakeLists.txt',code:String.raw`idf_component_register(SRCS "sntp_example_main.c"
    INCLUDE_DIRS "."
    PRIV_REQUIRES esp_driver_i2c nvs_flash esp_event esp_netif protocol_examples_common)`},
        {name:'main/sntp_example_main.c',code:String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/i2c_master.h"
#include "esp_event.h"
#include "esp_netif.h"
#include "esp_netif_sntp.h"
#include "nvs_flash.h"
#include "protocol_examples_common.h"

static i2c_master_dev_handle_t oled;
static uint8_t pixels[1025] = {0x40};

static void send(const uint8_t *data, size_t len) {
    ESP_ERROR_CHECK(i2c_master_transmit(oled, data, len, 500));
}

static void init_display(void) {
    i2c_master_bus_config_t bus_config = {
        .i2c_port = I2C_NUM_0,
        .sda_io_num = 22, .scl_io_num = 23,
        .clk_source = I2C_CLK_SRC_DEFAULT,
        .glitch_ignore_cnt = 7
    };
    i2c_master_bus_handle_t bus;
    ESP_ERROR_CHECK(i2c_new_master_bus(&bus_config, &bus));
    i2c_device_config_t device = {
        .dev_addr_length = I2C_ADDR_BIT_LEN_7,
        .device_address = 0x3C, .scl_speed_hz = 100000
    };
    ESP_ERROR_CHECK(i2c_master_bus_add_device(bus, &device, &oled));
    vTaskDelay(pdMS_TO_TICKS(100));
    const uint8_t init[] = {
        0x00, 0xAE, 0xD5, 0x80, 0xA8, 0x3F, 0xD3, 0,
        0x40, 0x8D, 0x14, 0x20, 0, 0xA1, 0xC8, 0xDA, 0x12,
        0x81, 0x5F, 0xD9, 0xF1, 0xDB, 0x40, 0xA4, 0xA6, 0xAF
    };
    send(init, sizeof(init));
}

static void box(int x, int y, int w, int h) {
    for (int j = y; j < y + h; ++j)
        for (int i = x; i < x + w; ++i)
            if (i >= 0 && i < 128 && j >= 0 && j < 64)
                pixels[1 + (j / 8) * 128 + i] |= 1u << (j % 8);
}

static void digit(int x, int n) {
    // 第 11 个字形是一道横线，等待校时时显示。
    static const uint8_t masks[] =
        {0x3F,0x06,0x5B,0x4F,0x66,0x6D,0x7D,0x07,0x7F,0x6F,0x40};
    int m = masks[n];
    if (m & 1)  box(x+3,  7, 16, 4);
    if (m & 2)  box(x+18,11,  4,18);
    if (m & 4)  box(x+18,35,  4,18);
    if (m & 8)  box(x+3, 53, 16, 4);
    if (m & 16) box(x,   35,  4,18);
    if (m & 32) box(x,   11,  4,18);
    if (m & 64) box(x+3, 30, 16, 4);
}

static void draw(int hour, int minute, int colon) {
    memset(pixels + 1, 0, 1024);
    digit(5,   hour < 0 ? 10 : hour / 10);
    digit(32,  hour < 0 ? 10 : hour % 10);
    digit(74,  hour < 0 ? 10 : minute / 10);
    digit(101, hour < 0 ? 10 : minute % 10);
    if (colon) {
        box(61, 20, 6, 6);
        box(61, 38, 6, 6);
    }
    const uint8_t window[] = {0, 0x21, 0, 127, 0x22, 0, 7};
    send(window, sizeof(window));
    send(pixels, sizeof(pixels));
}

void app_main(void) {
    init_display();
    draw(-1, 0, 0);
    ESP_ERROR_CHECK(nvs_flash_init());
    ESP_ERROR_CHECK(esp_netif_init());
    ESP_ERROR_CHECK(esp_event_loop_create_default());
    ESP_ERROR_CHECK(example_connect());
    esp_sntp_config_t config = ESP_NETIF_SNTP_DEFAULT_CONFIG("pool.ntp.org");
    ESP_ERROR_CHECK(esp_netif_sntp_init(&config));
    while (esp_netif_sntp_sync_wait(pdMS_TO_TICKS(5000)) != ESP_OK)
        puts("Waiting for NTP...");
    setenv("TZ", "CST-8", 1);
    tzset();
    int last = -1;
    for (;;) {
        time_t now = time(NULL);
        struct tm t;
        localtime_r(&now, &t);
        if (last != t.tm_sec) {
            last = t.tm_sec;
            draw(t.tm_hour, t.tm_min, last & 1);
            printf("%02d:%02d:%02d\n", t.tm_hour, t.tm_min, last);
        }
        vTaskDelay(pdMS_TO_TICKS(100));
    }
}`}
      ],
      test: [
        '刚启动显示四道短横线。联网校时后出现四位数字，冒号每秒切换一次亮灭。',
        '对照手机的北京时间，观察跨分钟时 OLED 数字是否进位。断电重启后应能自动重新校时。'
      ],
      fix: [
        ['找不到 protocol_examples_common', '确认从 ESP-IDF PowerShell 复制了完整的 sntp 目录，保留 main/idf_component.yml。运行 idf.py reconfigure 后再构建。'],
        ['屏幕全黑或串口报 I²C 错误', '断电检查电源正负和 SDA、SCL，核对模块自带上拉。若模块地址为 0x3D，修改 device_address 后重新上传。'],
        ['一直显示横线', '没有 IP 时检查 2.4 GHz 网络名和密码。出现 Waiting for NTP 时检查 DNS 和网络是否允许 UDP 123，或把 pool.ntp.org 换成网络管理员提供的时间服务器。'],
        ['时间相差八小时', '保留 setenv 和 tzset 两行。POSIX 时区字符串中的 CST-8 对应 UTC+8。']
      ],
      extra: '在 draw 的 send 调用前用 box 画一条随秒数增长的进度条。可以把第四个参数 seconds 传给 draw，在 y=61 处画宽度为 seconds * 128 / 59、高度为 2 的横条。',
      sources: [guide('esp32c61/esp32-c61-devkitc-1'),
        ['乐鑫 · 官方 SNTP 工程', 'https://github.com/espressif/esp-idf/tree/v5.5.3/examples/protocols/sntp'],
        ['乐鑫 · C61 I²C 主机', 'https://docs.espressif.com/projects/esp-idf/en/v5.5.3/esp32c61/api-reference/peripherals/i2c.html'],
        ['SSD1306 · 控制器规格书', 'https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf'],
        idfGuide('esp32c61'), shop('ESP32-C61-DEVKITC-1-N8R2/26763163')]
    }
  };
})();
