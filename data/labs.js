(() => {
const adafruit='https://github.com/adafruit/Adafruit_SSD1306'
const wirePack=['面包板和杜邦线',1,7,16,'小面包板，公对母、母对母跳线各一排。选已焊排针的模块。']
const key=['常开两脚瞬时按钮',1,0.5,2,'按下导通，松开断开。两脚插在面包板上不同的排。']
const micro=['Micro-B USB 数据线',1,5,15,'确认能传输数据。']
Object.assign(window.PROJECTS,{
 c3:{
 title:'会眨眼的 OLED 桌宠',summary:'用四根线点亮小屏。小猫会呼吸、眨眼，按一下按钮就露出笑脸，松开两秒后恢复。',level:'入门',time:'50 分钟',stack:'Arduino-ESP32 3.3.7 · I²C',
 bom:[['ESP32-C3-DevKitM-1',1,48,85,'优先搜 N4X，选 MINI-1 模组、两排各 15 针、带 USB 转串口的官方板。'],['0.96 英寸 OLED 白色屏',1,9,22,'SSD1306、128×64、四针 I²C 版，支持 3.3 V 供电，带总线上拉电阻。不要选 SPI 或 SH1106 版本。'],key,wirePack,micro],
 wires:[['3V3 · J1-2','OLED · VCC','按丝印找电源，有些模块的 VCC 和 GND 顺序相反。'],['GND · J1-1','OLED · GND','屏和主板共地。'],['GPIO4 · J3-11','OLED · SDA','双向数据线。'],['GPIO5 · J3-10','OLED · SCL','屏上也可能写 SCK。此处作数字时钟，未使用 ADC2。'],['GPIO6 · J3-9','按钮一端','使用内部上拉，松开时为高。'],['GND · J3-7','按钮另一端','按下接地，触发开心状态。']],
 steps:[
 ['认准屏幕','看背面驱动型号和针脚数。先不接按钮，断电后接好屏幕四根线。电源和地只看字母，别依赖线的颜色。'],
 ['装开发板包和库','按「入门指南 → 环境与烧录」装好 Arduino IDE 和 esp32 3.3.7。库管理器搜索 Adafruit SSD1306，安装 2.x 并同意安装所有依赖，确认还有 Adafruit GFX Library 和 Adafruit BusIO。'],
 ['检查 I²C 地址','接 Micro-USB，在工具里选 ESP32C3 Dev Module，USB CDC On Boot 设为 Disabled，选新出现的串口。新建 Pet 草图，粘贴下方文件并上传。打开 115200 串口监视器，按一下 RST。程序会依次尝试 0x3C 和 0x3D。'],
 ['读懂第一帧','坐标原点在屏幕左上角，宽 128、高 64。每帧先清空内存画布，画耳朵、脸和眼睛，再调用 display 把整帧送到屏幕。每 3 秒闭眼约 0.14 秒，纵向位移产生呼吸感。'],
 ['接入互动按钮','拔线后把按钮接到 GPIO6 和 GND，再上电。按住时 smileUntil 被不断推迟，松开后仍保持笑脸两秒。想改成五秒，把 2000 改为 5000 再上传。']
 ],
 files:[{name:'Pet.ino',code:String.raw`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 screen(128, 64, &Wire, -1);
const int button = 6;
uint32_t smileUntil = 0;
bool smiling = false;

void setup() {
  Serial.begin(115200);
  pinMode(button, INPUT_PULLUP);
  Wire.begin(4, 5);
  uint8_t addr = 0;
  for (int a = 0x3C; a <= 0x3D; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) { addr = a; break; }
  }
  if (!addr || !screen.begin(SSD1306_SWITCHCAPVCC, addr, false, false)) {
    while (true) { Serial.println("OLED not ready"); delay(1000); }
  }
  Serial.printf("OLED 0x%02X ready\n", addr);
}
void loop() {
  uint32_t t = millis();
  if (!digitalRead(button)) { smiling = true; smileUntil = t + 2000; }
  if (smiling && (int32_t)(t - smileUntil) >= 0) smiling = false;
  int y = 32 + (int)(2 * sin(t / 400.0));
  bool blink = t % 3000 < 140;
  screen.clearDisplay();
  screen.fillTriangle(36,y-12,36,y-26,54,y-15,1);
  screen.fillTriangle(92,y-12,92,y-26,74,y-15,1);
  screen.fillRoundRect(32,y-16,64,38,13,1);
  for (int x=50; x<=78; x+=28) {
    if (smiling) {
      screen.drawLine(x-5,y+2,x,y-3,0);
      screen.drawLine(x,y-3,x+5,y+2,0);
    } else if (blink) screen.drawFastHLine(x-4,y,9,0);
    else screen.fillRoundRect(x-2,y-5,5,10,2,0);
  }
  screen.fillTriangle(61,y+4,67,y+4,64,y+7,0);
  screen.drawLine(64,y+7,60,y+10,0);
  screen.drawLine(64,y+7,68,y+10,0);
  screen.display();
  delay(38);
}`}],
 test:['串口打印 OLED 地址，屏幕上出现两只尖耳朵。','观察 10 秒，应看到至少三次眨眼。按住按钮时两只眼睛变成弯线。'],
 fix:[['OLED not ready','先看屏幕针脚顺序，检查 SDA、SCL 是否接反。确认模块带上拉电阻，否则两条线各加一只 4.7 kΩ 到 3V3。'],['有地址却花屏','核对 128×64 分辨率和 SSD1306 型号。SH1106 需要对应的库。'],['一直笑','拔掉 GPIO6 上的线再测。若恢复正常，按钮两脚可能被插在同一组相通的孔上。']],
 extra:'增加心情值。每次按键只在高变低时加 1，达到 5 时用 fillCircle 画一颗爱心，每分钟减 1。',
 sources:[['得捷 · C3 N4X 采购参考','https://www.digikey.cn/zh/products/detail/espressif-systems/ESP32-C3-DEVKITM-1-N4X/25587617'],['Adafruit · 显示库与示例',adafruit],['Adafruit · 图形库','https://github.com/adafruit/Adafruit-GFX-Library'],['乐鑫 · Wire 接口','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/i2c.html']]
 },

 s3:{
 title:'远程录音与 AI 语音便签',summary:'按键直接录制，或在板端授权后从电脑发起一次录音。把 8 秒语音经 Wi-Fi 存成 WAV，再让云端 AI 提取文字和待办。',level:'挑战',time:'2 – 3 小时',stack:'Arduino-ESP32 3.3.7 · Python 3.10+ · 阿里云百炼',
 bom:[['ESP32-S3-DevKitC-1 v1.1 · N16R8',1,75,140,'WROOM-1，16 MB Flash，8 MB 八线 PSRAM，PCB 天线。确认板载 RGB 在 GPIO38，USB 转串口为 Micro-B。'],['INMP441 I²S 数字麦克风模块',1,8,22,'带稳压去耦和六根排针的 3.3 V 版。拾音孔不要被面包板或胶带挡住。'],['100 kΩ 电阻',1,0.1,1,'接 SD 到地，若模块已有相同下拉可略去。'],wirePack,key,micro],
 wires:[['3V3 · J1-1','INMP441 · VDD','只接 3.3 V。'],['G · J1-22','INMP441 · GND','地线引到面包板公共地。'],['G · 公共地','INMP441 · L/R','固定左声道，不要悬空。'],['GPIO4 · J1-4','INMP441 · SCK','位时钟 BCLK，16 kHz × 64 = 1.024 MHz。'],['GPIO5 · J1-5','INMP441 · WS','帧时钟，也写作 LRCLK。'],['GPIO6 · J1-6','INMP441 · SD','麦克风数据输出接主控输入。用 100 kΩ 从这条线下拉到地。'],['GPIO7 · J1-7','按钮一端','另一端接公共地。短按直接录，长按开放一次远程操作。'],['GPIO38 · 板载','RGB 状态灯','无须接线。蓝色表示等待远程请求，红色表示正在录音。']],
 steps:[
 ['准备私有局域网','电脑和开发板加入同一可信的 2.4 GHz 网络，关闭客户端隔离。只在取得在场者同意的环境测试。板到电脑这一段用局域网 HTTP，口令和声音都未加密，不要做公网端口映射。电脑到云端使用 HTTPS。'],
 ['启动电脑接收器','安装 Python 3.10 或更高版本。把下方 relay.py 下载到一个空文件夹，在此处打开 PowerShell。用 ipconfig 找到 Wi-Fi 的 IPv4 地址，例如 192.168.1.23。运行 python relay.py，填写该地址和一个自选的至少 20 位随机字母数字口令。首次云端配置直接回车，只保存到电脑。保持窗口打开，仅允许专用网络中的设备连接 TCP 8765。'],
 ['接线并设置板型','断开供电，按图接麦克风和按钮。数据线接 UART 口。选 ESP32S3 Dev Module，Flash Size 设为 16MB，PSRAM 设为 OPI PSRAM，USB CDC On Boot 设为 Disabled。使用板包自带的 ESP_I2S、WiFi 和 HTTPClient。'],
 ['配对并上传','新建 VoiceNote 草图，把 Wi-Fi 名称、密码、电脑 IP 和配对口令填入 VoiceNote.ino 顶部。配对口令只用于局域网，切勿把云 API Key 填到板端。上传后打开 115200 监视器，复位，等到 ready。'],
 ['先听本地录音','短按并松开按钮，灯变红再说话。8 秒后熄灯，串口显示 HTTP 201。接收器目录下出现带时间戳的 WAV，双击试听。16 kHz 单声道每秒 16000 个 16 位样本，共 256000 字节原始音频。确认音量和清晰度再启用云端。'],
 ['试一次远程触发','长按按钮至少 1.2 秒再松开。蓝灯亮起，在 30 秒内到接收器窗口输入 r 后回车。只有蓝灯时主板才轮询；收到请求立即转为红灯并录一次。超时需再次按键授权。'],
 ['让 AI 整理便签','用 Ctrl+C 停止接收器。在百炼北京地域开通 qwen3-omni-flash，准备业务空间 ID 和同地域 API Key。重新运行接收器，填入原 IP 和口令，再按提示输入空间 ID 和密钥。录一段“周五下午三点给花浇水”，检查同名 TXT。云端只接收启用后新录的片段。'],
 ['核算费用与清理','本地模式无模型费。云端按实际 token 计费。以每百万音频输入 15.8 元、文本输入 1.8 元、多模态文本输出 12.7 元举例，假设分别使用 200、60、100 token，一次约 0.0045 元。实际用量以控制台和价格页为准。用完停止接收器并删除不需要的 WAV 和 TXT。']
 ],
 files:[{name:'VoiceNote.ino',code:String.raw`#include <ESP_I2S.h>
#include <WiFi.h>
#include <HTTPClient.h>
const char *ssid = "WIFI_NAME", *password = "WIFI_PASSWORD";
const char *host = "http://192.168.1.23:8765";
const char *token = "CHANGE_TO_YOUR_PAIRING_TOKEN";
const int keyPin = 7, led = 38, samples = 16000 * 8;
int16_t *pcm;
I2SClass mic;
int request(bool upload) {
  WiFiClient client;
  HTTPClient http;
  http.begin(client, String(host) + (upload ? "/note" : "/trigger"));
  http.setTimeout(4000);
  http.addHeader("X-Token", token);
  int status = upload ? http.POST((uint8_t*)pcm, samples * 2) : http.GET();
  http.end();
  return status;
}
void recordNote() {
  rgbLedWrite(led, 35, 0, 0);
  mic.setPins(4, 5, -1, 6);
  if (!mic.begin(I2S_MODE_STD, 16000, I2S_DATA_BIT_WIDTH_32BIT,
                 I2S_SLOT_MODE_STEREO)) {
    Serial.println("I2S error"); rgbLedWrite(led,0,0,0); return;
  }
  int32_t frame[256];
  bool ok = true;
  // 每次 128 个立体声帧，只取左声道，丢掉最初的 80 ms
  for (int i=-1280; i<samples; i+=128) {
    if (mic.readBytes((char*)frame,sizeof(frame)) != sizeof(frame)) {
      ok=false; break;
    }
    if (i<0) continue;
    for (int j=0; j<128; ++j) {
      int32_t v = frame[2*j] >> 13;
      pcm[i+j] = constrain(v, -32768, 32767);
    }
  }
  mic.end();
  rgbLedWrite(led,0,0,0);
  if (ok) Serial.printf("HTTP %d\n", request(true));
  else Serial.println("Short I2S read");
}
void setup() {
  Serial.begin(115200);
  pinMode(keyPin, INPUT_PULLUP);
  rgbLedWrite(led,0,0,0);
  pcm=(int16_t*)ps_malloc(samples*2);
  if (!pcm) { while(true){Serial.println("Check PSRAM");delay(1500);} }
  WiFi.begin(ssid,password);
  while(WiFi.status()!=WL_CONNECTED){Serial.print(".");delay(500);}
  Serial.println("ready");
}
void loop() {
  delay(25);
  if (digitalRead(keyPin)) return;
  uint32_t start=millis();
  while(!digitalRead(keyPin)) delay(15);
  if (millis()-start<40) return;
  if (millis()-start<1200) { recordNote(); return; }
  rgbLedWrite(led,0,0,30);
  start=millis();
  while (millis()-start<30000) {
    if (request(false)==200 && millis()-start<30000) {
      recordNote(); return;
    }
    delay(600);
  }
  rgbLedWrite(led,0,0,0);
}`},

 {name:'relay.py',code:String.raw`import base64, getpass, hmac, json, re, threading, time, wave
from datetime import datetime
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.request import Request, urlopen

ip = input("电脑局域网 IPv4: ").strip()
token = getpass.getpass("配对口令 (20 位以上字母数字): ")
if not re.fullmatch("[a-zA-Z0-9]{20,}", token):
    raise SystemExit("请设置至少 20 位字母数字口令")
space = input("百炼北京空间 ID (回车仅本地): ").strip()
if space and not re.fullmatch("[a-zA-Z0-9-]+", space):
    raise SystemExit("请检查业务空间 ID")
key = getpass.getpass("百炼 API Key: ") if space else ""
deadline = 0

def analyze(path):
    url = f"https://{space}.cn-beijing.maas.aliyuncs.com/compatible-mode/v1/chat/completions"
    data = base64.b64encode(path.read_bytes()).decode()
    content = [
        {"type":"input_audio","input_audio":{
            "data":"data:audio/wav;base64,"+data, "format":"wav"}},
        {"type":"text","text":"请按原文、摘要、待办三栏整理这段语音。只转写听到的内容，不推测，听不清就标注。"}
    ]
    body = {"model":"qwen3-omni-flash", "stream":True,
            "modalities":["text"], "enable_thinking":False,
            "messages":[{"role":"user","content":content}]}
    req = Request(url, data=json.dumps(body).encode(),
                  headers={"Authorization":"Bearer "+key,
                           "Content-Type":"application/json"})
    text = ""
    with urlopen(req, timeout=60) as stream:
        for line in stream:
            if not line.startswith(b"data:"): continue
            part = line[5:].strip()
            if part == b"[DONE]": break
            item = json.loads(part)
            for choice in item.get("choices", []):
                text += choice["delta"].get("content") or ""
    if not text: raise ValueError("未收到文本，检查模型和权限")
    path.with_suffix(".txt").write_text(text, encoding="utf-8")
    print(text)

class Relay(BaseHTTPRequestHandler):
    timeout = 10
    def reply(self, status):
        self.send_response(status)
        self.send_header("Content-Length","0")
        self.end_headers()
    def paired(self):
        return hmac.compare_digest(self.headers.get("X-Token","").encode(),
                                   token.encode())
    def do_GET(self):
        global deadline
        if not self.paired() or self.path != "/trigger": return self.reply(403)
        go = time.monotonic() < deadline
        deadline = 0
        self.reply(200 if go else 204)
    def do_POST(self):
        if not self.paired() or self.path != "/note": return self.reply(403)
        if self.headers.get("Content-Length") != "256000": return self.reply(400)
        pcm = self.rfile.read(256000)
        if len(pcm) != 256000: return self.reply(400)
        path = Path(datetime.now().strftime("note-%Y%m%d-%H%M%S-%f.wav"))
        with wave.open(str(path), "wb") as out:
            out.setparams((1,2,16000,0,"NONE","not compressed"))
            out.writeframes(pcm)
        self.reply(201)
        print("已保存", path)
        if key:
            try: analyze(path)
            except Exception as err: print("云端未完成，WAV 已保留", err)
    def log_message(self, *args): pass

def control():
    global deadline
    while True:
        if input().strip().lower() == "r":
            deadline = time.monotonic() + 3
            print("已发出一次请求，有效期 3 秒")

server = HTTPServer((ip,8765), Relay)
print("等待录音。蓝灯亮时输入 r 回车。Ctrl+C 退出。")
threading.Thread(target=control,daemon=True).start()
try: server.serve_forever()
except KeyboardInterrupt: server.server_close()`}],
 test:['无云端密钥也能生成 8 秒、单声道、16 kHz 的 WAV，能听清完整短句。','不按按钮时在接收器里输入 r，板子不会开启录音。长按授权后再输入 r，红灯只亮一次。','启用 AI 后，等 TXT 写完再发下一条，核对数字和时间，听不清的内容人工订正。'],
 fix:[['一直打印点或 Check PSRAM','检查是否连接 2.4 GHz，密码是否正确。检查模组尾缀 R8、OPI PSRAM 和板型，调整后重新烧录。'],['HTTP 403 或负数','403 表示口令不匹配，负数先检查电脑 IP、局域网隔离和专用网络端口。IP 变化后要更新草图。'],['声音太小或失真','先查 L/R 接地、SD 接 GPIO6，拾音孔朝外。失真时把右移 13 改成 15 以减小增益。'],['有 WAV 没有 TXT','本地模式只存声音。若已配置密钥，核对北京空间和模型权限，401 通常是鉴权失败，429 先查配额。']],
 extra:'把便签按日期归档。再次上传任何声音前都先向参与者说明用途和保存期限。跨网络使用时，让电脑通过私有 VPN 连接，保留板端按键授权。',
 sources:[['TDK · INMP441 接口时序','https://invensense.tdk.com/wp-content/uploads/2015/02/INMP441.pdf'],['乐鑫 · I²S 实现','https://github.com/espressif/arduino-esp32/tree/3.3.7/libraries/ESP_I2S'],['百炼 · 音频输入与流式输出','https://help.aliyun.com/zh/model-studio/qwen-omni'],['百炼 · 计费表','https://help.aliyun.com/zh/model-studio/model-pricing']]
 },

 s31:{
 title:'单键摩斯密码电报机',summary:'一个按钮发出点和划，让串口把节奏翻译为英文字母。试着不看键盘敲出 SOS。',level:'进阶',time:'60 分钟',stack:'ESP-IDF 6.1.x · GPIO / esp_timer',
 bom:[['ESP32-S31-Function-CoreBoard-1',1,149,220,'官方样品参考价 ¥149。确认 J2 已焊排针。'],key,wirePack,['USB-C 数据线',1,6,18,'接板上 USB to UART 口。']],
 wires:[['GPIO3 · J2-10','按钮一端','找到 1 脚标记，偶数排数到第 5 个位置。'],['G · J2-8','按钮另一端','同排第 4 个位置。程序开启 GPIO3 内部上拉。']],
 steps:[
 ['准备工具链','在乐鑫安装管理器里安装支持 ESP32-S31 的 ESP-IDF 6.1.x 和对应工具链，打开该版本终端。用 idf.py --list-targets 确认包含 esp32s31。'],
 ['建立项目','复制 examples/get-started/hello_world 为 morse，在 morse/main 里找到 hello_world_main.c 和 CMakeLists.txt，分别替换成下面两个文件。保留项目根目录下的 CMakeLists.txt。'],
 ['接按钮并编译','断电完成图中两根线。进 morse 根目录，执行 idf.py set-target esp32s31，接着 idf.py build。接上 UART 口，从设备管理器找新增 COM 号。'],
 ['烧录与解码','把 COM5 换成实际端口，执行 idf.py -p COM5 flash monitor。显示 Morse ready 后短按约 0.1 秒是点，按约 0.5 秒是划，同字母内间隔小于 0.8 秒。'],
 ['发求救码','先三短，等约一秒，接着三长，等约一秒，最后三短。观察串口逐个打印 S、O、S。按 Ctrl+] 退出。']
 ],
 files:[{name:'hello_world_main.c',code:String.raw`#include <stdio.h>
#include <string.h>
#include "driver/gpio.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

static const char *letters[] = {
  ".-","-...","-.-.","-..",".","..-.","--.","....","..",".---",
  "-.-",".-..","--","-.","---",".--.","--.-",".-.","...","-",
  "..-","...-",".--","-..-","-.--","--.."
};
void app_main(void) {
  gpio_config_t cfg = {
    .pin_bit_mask = 1ULL << GPIO_NUM_3,
    .mode = GPIO_MODE_INPUT, .pull_up_en = GPIO_PULLUP_ENABLE
  };
  ESP_ERROR_CHECK(gpio_config(&cfg));
  char buf[6] = {0};
  int len=0, prev=1;
  int64_t then=0;
  puts("Morse ready");
  while (1) {
    int level=gpio_get_level(GPIO_NUM_3);
    vTaskDelay(pdMS_TO_TICKS(20));
    if (level!=gpio_get_level(GPIO_NUM_3)) continue;
    int64_t now=esp_timer_get_time()/1000;
    if (level!=prev) {
      if (level && len<5) {
        buf[len++]=(now-then<300) ? '.' : '-';
        buf[len]=0;
      }
      then=now;
      prev=level;
    }
    if (level && len && now-then>=800) {
      char c='?';
      for(int i=0;i<26;++i) if(!strcmp(buf,letters[i])) c='A'+i;
      printf("%s = %c\n", buf, c);
      len=0;
    }
  }
}`},{name:'CMakeLists.txt',code:'idf_component_register(SRCS "hello_world_main.c" INCLUDE_DIRS "." PRIV_REQUIRES esp_driver_gpio esp_timer)'}],
 test:['短按一次，等 0.8 秒看到 . = E。','长按一次看到 - = T。三短、三长、三短分三组收到 SOS。'],
 fix:[['目标无效','检查终端内 idf.py --version。换用支持 S31 的版本并安装 RISC-V 工具链。'],['持续无输入','对照 J2 的 1 脚和丝印 3，检查按钮两端是否常通，确认监视器连到 UART。'],['连续出现问号','一个字母最多四个符号。拉开字母间停顿，降低按键速度。']],
 extra:'在表末加上数字 0 至 9 的编码，并在解码时把后十项映射到数字字符。用手机秒表测试能否在一分钟内敲完自己的名字。',
 sources:[['乐鑫 · S31 Windows 工作流','https://docs.espressif.com/projects/esp-idf/en/stable/esp32s31/get-started/windows-start-project.html'],['乐鑫 · S31 GPIO','https://docs.espressif.com/projects/esp-idf/en/latest/esp32s31/api-reference/peripherals/gpio.html'],['乐鑫 · 开发板样品价格','https://www.espressif.com/zh-hans/products/devkits']]
 }
})
})()
