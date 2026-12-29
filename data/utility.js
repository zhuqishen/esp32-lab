// New uses for hardware already listed in the catalog. Keep independent course progress.
(() => {
const copyKit = id => PROJECTS[id].bom.map(row=>row.slice())
PROJECTS.linkmeter = {
 board:'c3',title:'Wi-Fi 断线记录仪',level:'进阶',time:'55 分钟',stack:'Arduino · 2.4 GHz · OLED · CSV',
 summary:'书房总掉线，换个路由器位置有用吗？带着小屏在两个房间各测一轮，对比信号强度、掉线次数和离线时长。',
 keywords:'WiFi 断网 信号干扰 排查 网络 盲区 路由器 RSSI 测试仪',
 bom:copyKit('c3'),
 wires:[
  ['3V3 · J1-2','OLED · VCC','四针 I²C 屏用 3.3 V 供电，板载上拉也应接到 3.3 V。确认模块支持此电压。'],
  ['GND · J1-1','OLED · GND','共用参考地。看丝印确认，某些模块的 VCC 和 GND 顺序相反。'],
  ['GPIO4 · J3-11','OLED · SDA','双向数据线。Wire.begin 的第一项是 SDA，负责传输文字和数字。'],
  ['GPIO5 · J3-10','OLED · SCL','由 C3 产生时钟，配合 SDA 传输整屏像素。'],
  ['GPIO6 · J3-9','统计清零键一端','用内部上拉，按下接地。程序会过滤按键抖动，长按也只清零一次。'],
  ['GND · J3-7','统计清零键另一端','按钮两脚放在面包板不同的五孔排。松开时不能直接短接。'],
  ['Micro-B','电脑 USB','供电、烧录和输出日志。换房间可用笔记本，外接 USB 电源只能看屏，重新上电会清零。']
 ],
 steps:[
  ['先定比较条件','用自己的 2.4 GHz 路由器或备用热点。先在路由器附近测，再到常掉线的位置测。每轮至少 2 分钟，朝向、高度和握持方式尽量一样。C3 不能接纯 5 GHz 网络。'],
  ['断电接小屏与按钮','按 3D 演示连接 4 根屏幕线和 2 根按键线。屏幕用母对母线，按钮用两根公对母线。C3 天线端朝外，避开金属和手掌。最后插入 Micro-B。'],
  ['准备开发环境','在 Arduino IDE 2 安装 Espressif 的 esp32 3.x，选择 ESP32C3 Dev Module 和板上 USB 转串口对应端口，USB CDC On Boot 选 Disabled。库管理器安装 Adafruit SSD1306、Adafruit GFX Library 及其依赖。WiFi 和 Wire 随开发板包提供。'],
  ['只在自己电脑填写网络','解压后打开 LinkMeter.ino，在同目录 secrets.h 填入自己的网络名和密码，保留双引号。字符串内的双引号和反斜线要转义。代码不会输出密码。不要发送改过的工程文件，用完出借设备前擦除固件。'],
  ['上传后看连接状态','打开 115200 波特率串口监视器。WAIT 表示还未成功连接，不算掉线。出现负数和 dBm 后才开始统计。OFFLINE 表示已连接过但目前掉线。程序只连你填的网络，不列出周围设备。'],
  ['测两轮并记录','每到一个位置，等网络稳定后按一下外接按钮。记下 2 分钟后的 AVG 平均信号、MIN 最弱信号、DROPS 掉线次数、OFF 离线秒数。保存第一轮结果再清零。串口每秒输出一行，复制从表头开始的内容到 UTF-8 CSV，ms 是开机后毫秒数，round 是测量轮次。'],
  ['做一次受控验证','可用自己单独准备的备用热点做实验。连接后手动关掉热点，等屏幕显示 OFFLINE 再重新打开。恢复后 DROPS 应增加一次，OFF 保留这段时间。不要通过制造干扰测试。'],
  ['判读结果','同一台板上 −48 dBm 比 −75 dBm 强。若隔墙后平均值明显降低，先换摆位复测。若信号强却频繁断开，检查供电、路由器日志和其他终端。只测本地 Wi-Fi 连接，无法判定具体干扰源、网速或互联网是否可达。']
 ],
 files:[{name:'LinkMeter.ino',code:String.raw`#include <WiFi.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "secrets.h"

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
constexpr int KEY = 6;
uint32_t drops=0, samples=0, roundNo=1, lastTry=0, lastPrint=0, lastPoll=0;
uint64_t downMs=0;
int64_t total=0;
int weakest=0;
bool online=false, seen=false;
bool pressed() {
  static bool raw=HIGH, stable=HIGH;
  static uint32_t since=0;
  const bool v=digitalRead(KEY);
  const uint32_t now=millis();
  if (v!=raw) { raw=v; since=now; }
  if (raw==stable || now-since<35) return false;
  stable=raw;
  return !stable;
}

void setup() {
  Serial.begin(115200);
  pinMode(KEY,INPUT_PULLUP);
  Wire.begin(4,5);
  uint8_t addr=0;
  for (uint8_t a=0x3C; a<=0x3D; ++a) {
    Wire.beginTransmission(a);
    if (!Wire.endTransmission()) { addr=a; break; }
  }
  if (!addr || !oled.begin(SSD1306_SWITCHCAPVCC,addr,false,false)) {
    while(true) { Serial.println("Check OLED power, SDA, SCL"); delay(1500); }
  }
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextWrap(false);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(HOME_SSID,HOME_PASS);
  lastTry=millis();
  Serial.println("ms,round,link,rssi_dbm,avg_dbm,min_dbm,drops,offline_s");
}

void loop() {
  const uint32_t now=millis();
  const bool up=(WiFi.status()==WL_CONNECTED);
  if (seen && !online) downMs+=uint32_t(now-lastPoll);
  lastPoll=now;
  if (up) seen=true;
  if (!up && online) { ++drops; lastTry=now; }
  online=up;
  if (!up && now-lastTry>=20000) {
    lastTry=now;
    WiFi.reconnect();
  }
  if (pressed()) {
    ++roundNo; total=0; samples=0; weakest=0; downMs=0; drops=0;
    lastPrint=now-1000;
  }
  if (now-lastPrint<1000) { delay(5); return; }
  lastPrint=now;
  const int rssi=up?WiFi.RSSI():0;
  const bool valid=up && rssi<0 && rssi>=-127;
  if (valid) {
    total+=rssi;
    if (!samples || rssi<weakest) weakest=rssi;
    ++samples;
  }
  const unsigned long long offSec=downMs/1000;
  const char *state=up?"ONLINE":(seen?"OFFLINE":"WAIT");
  oled.clearDisplay();
  oled.setCursor(0,0);
  oled.setTextSize(2);
  if (valid) oled.printf("%d dBm",rssi);
  else oled.print(state);
  oled.setTextSize(1);
  oled.setCursor(0,23);
  if (samples) oled.printf("AVG %.1f  MIN %d",double(total)/samples,weakest);
  else oled.print("AVG --   MIN --");
  oled.setCursor(0,37);
  oled.printf("DROPS %lu  OFF %llus",(unsigned long)drops,offSec);
  oled.setCursor(0,53);
  oled.printf("R%lu   KEY: RESET",(unsigned long)roundNo);
  oled.display();
  Serial.printf("%lu,%lu,%s,",(unsigned long)now,(unsigned long)roundNo,state);
  if (valid) Serial.print(rssi);
  Serial.print(',');
  if (samples) Serial.printf("%.1f,%d",double(total)/samples,weakest);
  else Serial.print(',');
  Serial.printf(",%lu,%llu\n",(unsigned long)drops,offSec);
}`},{name:'secrets.h',code:`#pragma once
constexpr char HOME_SSID[] = "YOUR_2G4_NAME";
constexpr char HOME_PASS[] = "YOUR_PASSWORD";`}],
 test:['首次连接前 DROPS 与 OFF 都是 0，成功连接后出现信号值。','同一次断开持续数秒，掉线只加 1。恢复后 OFF 停止累计，断线期间的 RSSI 列留空。','按住 GPIO6 按钮两秒只切换一轮。清零不更改网络配置。断电会丢失统计，请先保存串口日志。'],
 fix:[
  ['一直 WAIT','确认热点支持 2.4 GHz、名称和密码正确。外部认证网页、企业网与纯 5 GHz 不适用。'],
  ['OLED 不亮','确认地址为 0x3C 或 0x3D，模块是四线 SSD1306，有 3.3 V 上拉。串口打印 Check OLED 时先断电核对线序。'],
  ['串口反复从零开始','检查 USB 供电和线缆，打开串口可能触发开发板复位。先开监视器再测量。'],
  ['手机打不开网页，仪表仍在线','仪表只看板子到接入点的连接。宽带和 DNS 故障需另查，极短的断线也可能被轮询漏掉。']
 ],
 extra:'用同一块板分别测试门开和门关、路由器低放和高放。每次只变一个条件，保留各轮 CSV，再决定是否需要挪动路由器。',
 sources:[['乐鑫 · Wi-Fi STA 接口','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/wifi.html'],['乐鑫 · WiFiSTA 源码','https://github.com/espressif/arduino-esp32/blob/master/libraries/WiFi/src/WiFiSTA.cpp'],['Adafruit · SSD1306 驱动与示例','https://github.com/adafruit/Adafruit_SSD1306']]
}

PROJECTS.lens = {
 board:'esp32',title:'摄像头镜头反光检查灯',level:'入门',time:'30 分钟',stack:'Arduino · 可见红光 · 手动观察',
 summary:'用一颗红灯对照旧手机镜头、螺丝和哑光面，练习从不同角度看反光。亮点只是复查线索，不能自动识别摄像头。',
 keywords:'光学 镜头探测 红光 摄像头检查 反光 反偷拍 手电筒',
 bom:copyKit('esp32'),
 wires:[
  ['GPIO23 · J3-2','330 Ω 电阻一端','程序输出高电平点亮灯珠。串联电阻用于限流，任何时候都不要短接它。'],
  ['电阻另一端','红色 LED 长脚','长脚是正极。电阻两脚跨两排，长脚放在第二排，和电阻末端导通。'],
  ['GND · J3-1','红色 LED 短脚','负极通常靠近外壳平边，插第三排。地线让电流回到主板。'],
  ['GPIO0 · 板载','BOOT 按键','无需跳线。正常启动后用作低电平按键，上电和复位时要松开。不要按旁边的 EN 复位键。'],
  ['Micro-B','电脑 USB','上传和供电都用这一根线。串口会显示亮灯和自动关灯状态。']
 ],
 steps:[
  ['明确用途','只在自己有权检查的地方使用。准备一部自己的旧手机、金属螺丝和哑光纸，排成一行做参照。只需用到手机背面镜头，不必开机。这是近距离反光观察实验，没有成像传感器或自动识别能力。'],
  ['装好限流回路','断开 USB。跟着 3D 演示，把 330 Ω 电阻跨接在面包板第一、二排，红色散光 LED 的长、短脚分别插第二、三排。GPIO23 接第一排，GND 接第三排。使用普通低功率红灯，不换激光、强光或红外灯。'],
  ['烧录自停程序','在 Arduino IDE 2 安装 Espressif 的 esp32 3.x，选择 ESP32 Dev Module。连接数据线，选对应串口，打开 LensLight.ino 上传，无需第三方库。结束后松开 BOOT 并按一下 EN，板载电源指示灯常亮属正常，外接红灯应熄灭。'],
  ['先看已知物体','稍微调暗环境，保留走动照明。将面包板放在脸侧但与脸保持距离，灯珠朝前、远离眼睛，别直视灯珠或照向人。先在十几厘米外对准自己旧手机的一颗镜头，按一下 BOOT 让红灯常亮，视线尽量靠近照明方向。观察镜头内小亮点在开灯和关灯时有何变化。'],
  ['换角度做对照','视线保持在参照物上，先横移灯，再换一个观察位置，重复看镜头、螺丝和哑光纸。镜头有机会把部分光返回光源附近，抛光金属也会在某个角度产生强亮点。拿已知镜头做对照，有助于认识这种误报。亮点位置和颜色都不能作为确认依据。'],
  ['在授权空间复查','先看明处的结构和用途，遇到可疑亮点，换角度、切回白光做肉眼复核。没有反光也不能排除镜头，遮挡、偏角、镀膜、弱光或距离都会影响观察。遇到隐私风险先离开，联系场所负责人或有关部门，不拆动设备。'],
  ['结束与收纳','随时再按 BOOT 关灯，60 秒后也会自动熄灭。检查脚位是否松动，拔掉 USB 再收起工具。']
 ],
 files:[{name:'LensLight.ino',code:`constexpr int LED_PIN=23;
constexpr int BOOT_KEY=0;
constexpr uint32_t MAX_ON_MS=60000;
bool lit=false, armed=false;
uint32_t started=0;
void setLight(bool on) {
  lit=on;
  digitalWrite(LED_PIN,on?HIGH:LOW);
  if (on) started=millis();
  Serial.println(on?"LIGHT ON":"LIGHT OFF");
}
void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN,OUTPUT);
  pinMode(BOOT_KEY,INPUT_PULLUP);
  setLight(false);
}
void loop() {
  static int raw=HIGH, stable=LOW;
  static uint32_t changed=0;
  const uint32_t now=millis();
  const int key=digitalRead(BOOT_KEY);
  if (key!=raw) { raw=key; changed=now; }
  if (key!=stable && now-changed>=35) {
    stable=key;
    if (stable==HIGH) armed=true;
    else if (armed) { setLight(!lit); armed=false; }
  }
  if (lit && uint32_t(millis()-started)>=MAX_ON_MS) setLight(false);
  delay(5);
}`}],
 test:['上电默认灭，短按一次亮，再按一次灭。按住不会连续切换。','计时约一分钟应自动熄灭。串口显示 LIGHT OFF。','记录三种样品在两个角度的亮点变化。验收目标是控制灯和理解反光，不以能否发现某台摄像头打分。'],
 fix:[
  ['只看到板上电源灯','拔线检查外接 LED 极性、330 Ω 阻值和面包板的三排位置。不要绕开电阻直接试。'],
  ['按键没反应','启动时按住 BOOT 可能进入下载模式。松开所有按钮，按 EN 重启后再短按 BOOT。'],
  ['已知镜头也没有亮点','先关掉背面其他光源，用较近的对照物，让光源和视线方向接近。灯光和镜头角度不合适时本实验可能无明显效果，不据此判断环境安全。'],
  ['亮点很多','镜面、装饰玻璃、金属边缘都能反光。关灯对照，换角度后回到正常照明，按实际结构复查。']
 ],
 extra:'在纸上画一张观察表，记录样品、距离、开关灯和观察角度。打乱三个样品顺序，看看单凭亮点会把哪些金属件误认成镜头。',
 sources:[
  ['乐鑫 · ESP32-DevKitC V4 引脚与 BOOT','https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html'],
  ['光学研究 · 镜头回反射的成因','https://pubmed.ncbi.nlm.nih.gov/38859343/'],
  ['鲁汶大学 COSIC · 单角度观察的误报与局限','https://www.esat.kuleuven.be/cosic/blog/mobisys-2026-spotlight-spotting-hidden-cameras-with-hide-and-sweep/']
 ]
}
})()
