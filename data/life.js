// Classroom BOM estimates in CNY, not live quotations. Each project is a standalone sketch.
(() => {
  const usb=['USB-C 数据线',1,6,18,'使用能传数据的线，接左侧 UART 口，电脑供电即可。'];
  const jump=['母对母杜邦线小包',1,2,6,'开发板和模块都选已焊排针版本，使用 10～15 cm 的线。'];
  const install='Arduino IDE 2 的首选项中添加开发板管理器地址 https://espressif.github.io/arduino-esp32/package_esp32_index.json ，安装 Espressif Systems 的 esp32 3.3.7。';
  const uart='选择左侧 UART 口对应的串口，USB CDC On Boot 设为 Disabled。';
  const core='https://github.com/espressif/arduino-esp32/blob/3.3.7/';
  const apSrc=['乐鑫 · Wi-Fi 热点接口',core+'libraries/WiFi/src/WiFiAP.h'];
  const webSrc=['乐鑫 · 本机 WebServer',core+'libraries/WebServer/src/WebServer.h'];
  const phone=(name)=>'在草图里把 PASS 换成自己设置的 8～63 位英文字母或数字，勿复用家庭密码。上传后，打开 115200 串口监视器并按复位键。手机连接 '+name+'，选择保留无互联网连接。浏览器地址栏输入串口显示的网址，通常是 http://192.168.4.1/ 。';
  const apFix=['手机连上后仍打不开网页','只允许一台设备连接。让其他设备先断开，确认手机没有切回移动网络。用浏览器输入完整的 http:// 地址，核对串口是否显示热点启动失败。'];
  const baseWire=(name)=>[
    ['3V3 · J1-1',name+' · VIN','模块供电和总线上拉均使用 3.3 V。'],
    ['GND · J3-1',name+' · GND','共地。先断电，按丝印接好四根线。']
  ];

  Object.assign(window.PROJECTS,{
    climate:{
      board:'c6',title:'阳台晾衣气象站',level:'进阶',time:'约 55 分钟',
      summary:'晾衣架旁边和通风窗附近，哪里更容易干？手机打开本地网页，看最近半小时的温湿度曲线，试着比较开窗前后的变化。',
      stack:'Arduino-ESP32 3.3.7 · SHT31 / Wi-Fi AP / WebServer',
      bom:[
        ['ESP32-C6-DevKitC-1-N8 · v1.2',1,74,90,'8 MB Flash，双 USB-C 接口，排针已焊接。'],
        ['SHT31-D 温湿度模块',1,15,38,'选支持 3.3 V 供电、带 I²C 上拉的数字模块，默认地址 0x44。裸传感器需要额外电路。'],
        jump,usb
      ],
      wires:[
        ...baseWire('SHT31'),
        ['GPIO6 · J1-5','SHT31 · SDA','温湿度共用这根数据线。'],
        ['GPIO7 · J1-6','SHT31 · SCL','程序使用 100 kHz 时钟。'],
        ['UART 口','电脑 USB','上传并供电，查看串口网址。']
      ],
      steps:[
        ['找一个有代表性的位置','把传感器放在遮阴、通风且不会淋雨的位置。保持探头干燥，离开发板的稳压器和电脑出风口几厘米以上。按接线表插线，模块标为 VCC 时先确认支持 3.3 V。'],
        ['装库并选择 C6',install+' 选择 ESP32C6 Dev Module，Flash Size 选 8MB，Partition Scheme 选 8M with spiffs。'+uart+'库管理器安装 Adafruit SHT31 Library 2.2.2 和 Adafruit BusIO。WiFi 与 WebServer 使用开发板包自带版本。'],
        ['打开手机仪表盘',phone('Laundry-C6')+'首条读数应在上电后出现。程序会依次检查 0x44 和 0x45。'],
        ['观察一次通风实验','保持位置不变，先关窗记录约 5 分钟，再开窗观察 5 分钟。每 30 秒采样一次，页面每 5 秒刷新，最多保留 60 组记录。曲线中断代表该次读取失败。'],
        ['读懂晾衣提示','湿度达到 70% 时优先提示换位置。其余情况下，湿度达到 50% 或温度低于 15 ℃ 时提示慢干。阈值是可修改的经验值，实际干燥速度还受风速、面料和日照影响。']
      ],
      files:[{name:'LaundryC6.ino',code:String.raw`#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <Adafruit_SHT31.h>
#include <math.h>

const char *PASS = "ChangeLaundry628";  // 上传前替换
WebServer web(80);
Adafruit_SHT31 sht;
constexpr int N = 60;
float tempC[N], percentRH[N];
bool valid[N];
int head = 0, used = 0;
uint32_t lastSample = 0;

const char PAGE[] PROGMEM = R"HTML(<!doctype html><html lang="zh">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>阳台晾衣气象站</title>
<style>
body{background:#10181e;color:#ecf3f4;margin:7vw auto;width:90%;max-width:660px;font:16px/1.6 system-ui}
h1{font-size:25px}h2{color:#ffdc81;font-size:21px}
section{background:#1a2730;padding:15px;border-radius:16px;margin:14px 0}
b{font-size:25px}canvas{width:100%;display:block}small{color:#b6c8ce}
</style>
<h1>阳台晾衣气象站</h1><h2 id="tip">正在读取传感器…</h2>
<section>温度　<b id="t"></b><canvas id="tc" width="600" height="170"></canvas></section>
<section>相对湿度　<b id="h"></b><canvas id="hc" width="600" height="170"></canvas></section>
<small id="note"></small><br><small>左早右晚 · 每 30 秒一点 · 断线处无有效读数</small>
<script>
const el=id=>document.getElementById(id);
function plot(id,values,color){
  const c=el(id).getContext('2d'),v=values.filter(Number.isFinite);
  c.clearRect(0,0,600,170);
  if(!v.length)return;
  const lo=Math.floor(Math.min(...v))-1,hi=Math.ceil(Math.max(...v))+1;
  c.font='20px system-ui';c.textBaseline='middle';
  for(let j=0;j<3;j++){
    const y=16+68*j;
    c.fillStyle='#b6c8ce';c.fillText(String(hi-(hi-lo)*j/2),2,y);
    c.fillStyle='#3a4d59';c.fillRect(70,y,520,1);
  }
  c.strokeStyle=c.fillStyle=color;c.lineWidth=4;
  let last=null;
  values.forEach((n,i)=>{
    if(n===null){last=null;return}
    const x=590-(values.length-1-i)*520/59,y=16+(hi-n)*136/(hi-lo);
    if(last){c.beginPath();c.moveTo(...last);c.lineTo(x,y);c.stroke()}
    c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();last=[x,y];
  });
}
async function refresh(){
  try{
    const r=await fetch('/history',{cache:'no-store'});
    if(!r.ok)throw Error();
    const rows=await r.json(),[t,h]=rows[rows.length-1];
    el('t').textContent=t===null?'—':t.toFixed(1)+' ℃';
    el('h').textContent=h===null?'—':h.toFixed(1)+' %';
    el('tip').textContent=t===null?'采样失败，检查传感器':h>=70?'偏潮，换个位置':h>=50||t<15?'慢干，留出间距':'适合晾衣';
    el('note').textContent='已记录 '+rows.length+' 次 · 跨度 '+(rows.length-1)/2+' 分钟';
    plot('tc',rows.map(a=>a[0]),'#ffbc66');plot('hc',rows.map(a=>a[1]),'#5adace');
  }catch(e){el('tip').textContent='已断开，以下为上次读数'}
  setTimeout(refresh,5000);
}
refresh();
</script></html>)HTML";

void takeSample() {
  float t = 0, h = 0;
  valid[head] = sht.readBoth(&t, &h) && isfinite(t) && isfinite(h) && h >= 0 && h <= 100;
  if (valid[head]) {
    tempC[head] = t; percentRH[head] = h;
    Serial.printf("%.1f C  %.1f %%RH\n", t, h);
  } else Serial.println("Sample error");
  head = (head + 1) % N;
  if (used < N) ++used;
  lastSample = millis();
}

void history() {
  String json;
  json.reserve(1400);
  json = "[";
  for (int j = 0; j < used; ++j) {
    int i = (head + N - used + j) % N;
    if (j) json += ',';
    if (!valid[i]) json += "[null,null]";
    else {
      json += '['; json += String(tempC[i],1); json += ',';
      json += String(percentRH[i],1); json += ']';
    }
  }
  json += ']';
  web.sendHeader("Cache-Control", "no-store");
  web.send(200,"application/json",json);
}

void setup() {
  Serial.begin(115200);
  Wire.begin(6,7,100000);
  while (!sht.begin(0x44) && !sht.begin(0x45)) {
    Serial.println("SHT31 not found"); delay(2500);
  }
  takeSample();
  WiFi.mode(WIFI_AP);
  if (!WiFi.softAP("Laundry-C6", PASS, 1, 0, 1)) {
    Serial.println("AP failed"); while (true) delay(1000);
  }
  web.on("/",HTTP_GET,[](){ web.send_P(200,"text/html; charset=utf-8",PAGE); });
  web.on("/history",HTTP_GET,history);
  web.begin();
  Serial.print("http://"); Serial.println(WiFi.softAPIP());
}

void loop() {
  if (millis()-lastSample >= 30000UL) takeSample();
  web.handleClient();
  delay(2);
}
`}],
      test:['串口能打印温湿度和热点网址。手机上的数值与最近一次串口采样一致。','约两分钟后曲线应有四五个点。离开页面再连接，仍保留板子通电期间的记录。','停电重启后从第一条记录重新开始，记录不会传到互联网。'],
      fix:[['不断提示 SHT31 not found','断电检查 SDA 和 SCL 的顺序、接地、3.3 V 电源和上拉。程序找到传感器后才启动热点。'],apFix,['网页数值变化很慢','采样间隔为 30 秒。传感器要放在空气流通处，避免包在盒中、靠近手掌或直接接触湿衣服。']],
      extra:'把最近十分钟的湿度变化量放在建议旁边。先检查有效读数数量，再区分「持续下降」和「几乎不变」。',
      sources:[['Adafruit · SHT31 接线与地址','https://learn.adafruit.com/adafruit-sht31-d-temperature-and-humidity-sensor-breakout/pinouts'],['Adafruit · 同步读取两个数值','https://github.com/adafruit/Adafruit_SHT31/blob/2.2.2/Adafruit_SHT31.h'],apSrc,webSrc]
    },

    radar:{
      board:'c5',title:'桌边距离提醒灯',level:'入门',time:'约 40 分钟',
      summary:'把小探头放在显示器下方，用板载彩灯提示自己离桌边有多远。偶尔伸手拿杯子时，短暂的遮挡不容易让灯来回跳色。',
      stack:'Arduino-ESP32 3.3.7 · VL53L0X / I²C / RGB',
      bom:[
        ['ESP32-C5-DevKitC-1-N8R8 · v1.2',1,99,125,'按 v1.2 的针位接线，确认板载可寻址灯接 GPIO27。'],
        ['VL53L0X 飞行时间测距板',1,18,45,'选兼容 Pololu 接口、可用 3.3 V 供电、带稳压和 I²C 上拉的模块。核对尾缀为 L0X。'],
        ['桌面小支架',1,0,8,'可用现有纸盒折成，固定时避开探头的发射窗和接收窗。'],jump,usb
      ],
      wires:[
        ...baseWire('VL53L0X'),
        ['GPIO8 · J1-9','VL53L0X · SDA','默认 7 位地址 0x29。此处不使用 SDIO。'],
        ['GPIO9 · J1-10','VL53L0X · SCL','使用普通 I²C 控制器。XSHUT 和 GPIO1 在带默认上拉的模块上留空。'],
        ['GPIO27 · J3-7','板载 RGB，已连接','启动配置脚，无需接线，保持默认电路。'],
        ['UART 口','电脑 USB','供电、烧录和查看实时距离。']
      ],
      steps:[
        ['安放探头','拔掉 USB 后按表接线。撕掉模块镜窗的运输保护膜，保留原有光学结构。将探头朝向胸口高度的衣服或一张竖直纸板，避开桌沿、窗外阳光和眼睛。'],
        ['安装测距库',install+' 在库管理器安装 Pololu 的 VL53L0X 1.3.1。选择 ESP32C5 Dev Module，Flash Size 选 8MB，Partition Scheme 选 8M with spiffs。'+uart],
        ['用直尺检查三种颜色','上传 DeskRange 草图。打开 115200 串口监视器，用浅色纸板分别停在距探头 20、40、60 cm 处。每处停一秒，核对串口毫米数和红、黄、绿三种灯色。'],
        ['理解三次确认','每约 100 ms 测量一次。新档位连续出现三次才更新灯色。小于 300 mm 为红，300～499 mm 为黄，500～1200 mm 为绿。蓝色表示超出本项目范围、无读数或超时。'],
        ['调成自己的提醒距离','坐到常用位置看串口读数，按习惯调整 RED_MM 和 GREEN_MM，前者必须更小。传感器只测它前面的物体，无法识别坐姿，颜色是个人提醒。']
      ],
      files:[{name:'DeskRange.ino',code:String.raw`#include <Wire.h>
#include <VL53L0X.h>

VL53L0X tof;
constexpr uint16_t RED_MM=300, GREEN_MM=500, LAST_MM=1200;
constexpr uint8_t PIXEL=27;
const char *names[] = {"RED","YELLOW","GREEN","NO TARGET"};
const uint8_t rgb[][3] = {{28,0,0},{25,15,0},{0,22,0},{0,2,22}};
int candidate=-1, stable=-1, repeats=0;

void showBand(int i) {
  rgbLedWrite(PIXEL,rgb[i][0],rgb[i][1],rgb[i][2]);
}

void setup() {
  Serial.begin(115200);
  Wire.begin(8,9,100000);
  tof.setTimeout(250);
  showBand(3);
  if (!tof.init()) {
    while (true) { Serial.println("VL53L0X not found"); delay(2000); }
  }
  tof.startContinuous(100);
}

void loop() {
  uint16_t mm=tof.readRangeContinuousMillimeters();
  bool lost=tof.timeoutOccurred() || mm==0 || mm>LAST_MM;
  int band=lost?3:mm<RED_MM?0:mm<GREEN_MM?1:2;

  if (candidate!=band) { candidate=band; repeats=1; }
  else if (repeats<3) ++repeats;
  if (repeats==3 && stable!=candidate) {
    stable=candidate;
    showBand(stable);
  }

  if (lost) Serial.print("outside / timeout");
  else Serial.printf("%u mm",(unsigned)mm);
  Serial.printf("  %d/3  %s\n",repeats,stable<0?"WAIT":names[stable]);
  delay(5);
}
`}],
      test:['纸板在 20、40、60 cm 时，灯依次变红、黄、绿。串口显示的单位是毫米。','用纸板挡住一次后立刻拿开，只有一两次新档读数时，原灯色保持不变。','让视野内最近物体超过 1.2 m，连续三次无有效目标后转蓝。'],
      fix:[['一直报 VL53L0X not found','断电核对型号、VIN 和两条信号线。确认使用 v1.2 板，XSHUT 未被拉低。'],['距离一直很短','移开挡住探头的支架或外壳，用白纸板在室内重新测试。若有盖板反光，先取下外加盖板。'],['一直蓝灯','先看串口。读数超出 1200 mm 时程序有意显示蓝色。若始终超时，缩短杜邦线并复位。']],
      extra:'给离开座位增加一档计时。持续 10 秒没有目标时熄灯，有人回来再恢复测距灯。把计时逻辑放在读取结果之后，避免长时间延时。',
      sources:[['Pololu · 模块供电与接线','https://www.pololu.com/product/2490'],['Pololu · VL53L0X 1.3.1 源码','https://github.com/pololu/vl53l0x-arduino/blob/1.3.1/VL53L0X.cpp'],['乐鑫 · C5 板载 RGB 引脚',core+'variants/esp32c5/pins_arduino.h']]
    },
    finder:{
      board:'h2',title:'蓝牙响铃寻物器',level:'进阶',time:'约 50 分钟',
      summary:'把它放进自己常用的收纳盒。找不到盒子时，手机连上蓝牙，主动让它响几声并闪橙灯。无需定位，也不记录移动路线。',
      stack:'Arduino-ESP32 3.3.7 · BLE GATT / LEDC / RGB',
      bom:[
        ['ESP32-H2-DevKitM-1-N4S',1,60,85,'选 4 MB Flash、带板载可寻址灯的官方开发板。'],
        ['无源压电蜂鸣片',1,1,6,'选外部驱动的双线压电片，约 2 kHz 可发声。勿用电磁蜂鸣器、带驱动模块或低阻扬声器。'],
        ['1 kΩ 直插电阻',1,0.1,1,'与压电片串联，棕黑红金。'],['面包板和母对公杜邦线',1,5,14,'小面包板即可。固定好元件，金属片背面用绝缘垫隔开。'],usb
      ],
      wires:[
        ['GPIO12 · J3-7','1 kΩ 电阻一端','输出 2 kHz 方波，驱动小功率无源压电片。'],
        ['电阻另一端','压电片正端','两根引脚在面包板同一导通排相连。'],
        ['GND · J3-10','压电片负端','振动面留出空间，不贴紧桌面。'],
        ['GPIO8 · J3-8','板载 RGB，已连接','无需接线，启动时保持默认电平。'],
        ['UART 口','电脑 USB','给板子持续供电。断电后无法接收手机命令。']
      ],
      steps:[
        ['连接压电片','断电后接线，先放在桌上测试，远离耳朵。这里只适用无源压电片。若不确定元件类型，可先只看板载灯。'],
        ['烧录蓝牙外设',install+' 选择 ESP32H2 Dev Module，Flash Size 选 4MB，Partition Scheme 选 Huge APP。'+uart+'使用包内 BLE 库，上传 BoxBell 草图。打开 115200 串口监视器，等到 BoxBell ready。'],
        ['手机找到设备','在自己的手机上安装 Nordic 的 nRF Connect for Mobile，开启蓝牙并授予系统要求的扫描权限。在应用里扫描 BoxBell，点 CONNECT。只在自己的物品和可控环境中试验。'],
        ['主动响铃和停止','展开以 93B60001 开头的自定义服务，在 93B60002 开头的特征旁选写入。使用 Write Request 和 UTF-8 文本模式，发送单个字符 1 开始，0 停止。若用十六进制模式，分别发送 31 和 30。不要带换行。'],
        ['验证离线停止','再次开始响铃，保持连接时最长响 15 秒。主动断开后设备检测到断连就停止并重新广播。示例没有配对鉴权，附近其他手机也可能控制响铃，演示后拔电。']
      ],
      files:[{name:'BoxBell.ino',code:String.raw`#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include "freertos/FreeRTOS.h"
#include "freertos/queue.h"

const char *SERVICE_ID="93b60001-981e-4028-8d66-7acf15ac17dd";
const char *COMMAND_ID="93b60002-981e-4028-8d66-7acf15ac17dd";
constexpr uint8_t PIEZO=12, PIXEL=8;
QueueHandle_t commands;
bool ringing=false, audible=false;
uint32_t started=0;

class BellCommands : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override {
    String v=c->getValue();
    if (v!="1" && v!="0") return;
    uint8_t command=(v=="1");
    xQueueOverwrite(commands,&command);
  }
};
class BellLink : public BLEServerCallbacks {
  void onDisconnect(BLEServer *server) override {
    uint8_t stopNow=0;
    xQueueOverwrite(commands,&stopNow);
  }
};

void setup() {
  Serial.begin(115200);
  commands=xQueueCreate(1,sizeof(uint8_t));
  if (!commands || !ledcAttach(PIEZO,2000,10) || !BLEDevice::init("BoxBell")) {
    Serial.println("Startup failed");
    while (true) delay(1000);
  }
  ledcWrite(PIEZO,0);
  rgbLedWrite(PIXEL,0,0,0);
  BLEServer *server=BLEDevice::createServer();
  server->setCallbacks(new BellLink());
  server->advertiseOnDisconnect(true);
  BLEService *svc=server->createService(SERVICE_ID);
  BLECharacteristic *cmd=svc->createCharacteristic(COMMAND_ID,BLECharacteristic::PROPERTY_WRITE);
  cmd->setCallbacks(new BellCommands());
  svc->start();
  BLEAdvertising *adv=BLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_ID);
  adv->setScanResponse(true);
  BLEDevice::startAdvertising();
  Serial.println("BoxBell ready");
}

void loop() {
  uint8_t command;
  if (xQueueReceive(commands,&command,pdMS_TO_TICKS(10))==pdTRUE) {
    if (command && !ringing) { ringing=true; started=millis(); }
    if (!command) ringing=false;
  }
  uint32_t elapsed=millis()-started;
  if (elapsed>=15000UL) ringing=false;
  bool on=ringing && elapsed%500<250;
  if (on!=audible) {
    audible=on;
    ledcWrite(PIEZO,on?512:0);
    rgbLedWrite(PIXEL,on?24:0,on?7:0,0);
  }
  delay(2);
}
`}],
      test:['写入文本 1 后，压电片和橙灯同步工作，每 250 ms 切换一次。','发送文本 0 立即停止。重新开始后不操作，15 秒后自动停止。','响铃时点断开，蓝牙断连事件触发后声光都停止。再次扫描可以重新连接。'],
      fix:[['找不到 BoxBell','在 nRF Connect 的扫描页查找，检查手机权限。确认板子持续供电，其他手机没有占用连接。'],['写入后没有反应','确认写的是特征 93B60002…，选择带响应的写入。十六进制 01 不是文本 1，请改发 31。'],['灯闪但声音小','核对 1 kΩ 和 GPIO12，确认是压电片。试着调整压电片固定位置和 ledcAttach 的频率以匹配谐振点，保留限流电阻。']],
      extra:'增加字符 2 对应的短响模式，例如连续三次短鸣。继续保留停止指令、超时和断连保护，不采集手机标识或位置。',
      sources:[['Nordic · nRF Connect 手机端','https://www.nordicsemi.com/Products/Development-tools/nRF-Connect-for-mobile'],['乐鑫 · BLE 服务器回调',core+'libraries/BLE/src/BLEServer.cpp'],['乐鑫 · BLE 写入回调',core+'libraries/BLE/src/BLECharacteristic.cpp'],['乐鑫 · LEDC 接口',core+'cores/esp32/esp32-hal-ledc.h']]
    },
    postcard:{
      board:'s3',title:'像素画留言板',level:'挑战',time:'约 75 分钟',
      summary:'用手机指尖画一颗心、一杯咖啡或下班暗号。点一下发送，桌上的小屏幕就会亮出你的作品，重新上电还能看到最后一张。',
      stack:'Arduino-ESP32 3.3.7 · SSD1306 / Wi-Fi AP / Preferences',
      bom:[
        ['ESP32-S3-DevKitC-1 v1.1 · N16R8',1,75,140,'选 WROOM-1-N16R8，16 MB Flash，8 MB 八线 PSRAM，双 Micro-B 接口。'],
        ['0.96 英寸单色 OLED',1,9,22,'四针 I²C，128×64，SSD1306 驱动，支持 3.3 V 且带总线上拉，地址 0x3C 或 0x3D。'],
        jump,['Micro-B 数据线',1,5,15,'接左侧 UART 口，电脑负责供电和下载。']
      ],
      wires:[
        ['3V3 · J1-1','OLED · VCC','先断电。不同厂家的屏幕电源脚顺序可能相反，请逐一核对丝印。'],
        ['GND · J3-1','OLED · GND','共地，接反电源会损坏显示屏。'],
        ['GPIO8 · J1-12','OLED · SDA','数据线，按本项目指定的引脚接。'],
        ['GPIO9 · J1-15','OLED · SCL','时钟线，使用短线。'],
        ['UART 口','电脑 USB','下载、供电、查看热点网址。']
      ],
      steps:[
        ['先看屏幕型号','确认是 SSD1306、128×64、四针 I²C 版，按接线表连接。这里每个格子对应 8×8 个屏幕像素，整幅画只需要记录 128 个黑白值。'],
        ['安装图形库',install+' 选择 ESP32S3 Dev Module，Flash Size 选 16MB，Partition Scheme 选 16M Flash (3MB APP/9.9MB FATFS)，PSRAM 设 OPI PSRAM。'+uart+'在库管理器安装 Adafruit SSD1306 2.5.18，并接受 Adafruit GFX Library 和 Adafruit BusIO 依赖。'],
        ['让手机连上画板',phone('Pixel-S3')+'第一次启动会显示一块空白画布，读取旧图成功后才可以动笔。'],
        ['画图并送到桌上','选画笔并在 16×8 画布上点按或滑动，选橡皮局部修改。清空只会擦掉草稿。点击“发送并保存”，等手机提示成功，再按复位键看图案重现。'],
        ['换一条留言','要清掉屏幕上的留言，先清空再发送。只在可信环境使用，知道热点密码的人可以打开页面读写最后一张图。请勿画姓名、密码等隐私信息。长时间不用请断电，避免静态图案使 OLED 老化。']
      ],
      files:[{name:'PixelS3.ino',code:String.raw`#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

const char *PASS="ChangePixel384";  // 上传前替换
WebServer web(80);
Preferences prefs;
Adafruit_SSD1306 oled(128,64,&Wire,-1);
char pixels[129]={};
uint32_t lastSave=0;
bool wrote=false;

const char PAGE[] PROGMEM=R"HTML(<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>像素画留言板</title><style>
body{color:#f6f6ed;background:#15171b;font:16px system-ui;margin:6vh auto;padding:0 4vw;max-width:640px}
canvas{display:block;width:100%;height:auto;touch-action:none;margin:20px 0}
button{font:inherit;border:0;border-radius:9px;margin:3px 0;padding:10px;background:#363a43;color:inherit}
button[aria-pressed=true],#save{background:#ffda69;color:#15171b}
p{color:#cacdd6}
</style><h2>像素画留言板</h2>
<canvas id="art" width="640" height="320" aria-label="16 列 8 行黑白画布"></canvas>
<button id="pen" aria-pressed="true">画笔</button>
<button id="rub" aria-pressed="false">橡皮</button>
<button id="clear">清空</button>
<button id="save" disabled>发送并保存</button>
<p id="msg" role="status">正在读取上一张图…</p>
<script>
const $=id=>document.getElementById(id), c=$('art'), ctx=c.getContext('2d');
let cells=Array(128).fill('0'), tool='1', ready=false, pointer=null, prev;
function draw(){
  ctx.fillStyle='#15171b'; ctx.fillRect(0,0,640,320);
  cells.forEach((b,i)=>{
    ctx.fillStyle=b==='1'?'#fcfcf5':'#323540';
    ctx.fillRect(i%16*40+1,Math.floor(i/16)*40+1,38,38);
  });
}
function choose(b){
  tool=b;
  $('pen').setAttribute('aria-pressed',b==='1');
  $('rub').setAttribute('aria-pressed',b==='0');
}
$('pen').onclick=()=>choose('1');
$('rub').onclick=()=>choose('0');
$('clear').onclick=()=>{if(ready){cells.fill('0');draw();$('msg').textContent='草稿已清空，发送后才会清屏。';}};
function paint(e){
  if(!ready || pointer!==e.pointerId)return;
  const r=c.getBoundingClientRect();
  const x=Math.floor((e.clientX-r.left)*16/r.width),y=Math.floor((e.clientY-r.top)*8/r.height);
  if(x<0||x>15||y<0||y>7){prev=null;return;}
  const [a,b]=prev||[x,y], n=Math.max(1,Math.abs(x-a),Math.abs(y-b));
  for(let j=1;j<=n;j++){
    cells[Math.round(b+(y-b)*j/n)*16+Math.round(a+(x-a)*j/n)]=tool;
  }
  prev=[x,y];draw();$('msg').textContent='草稿还没有发送。';
}
c.onpointerdown=e=>{
  if(!ready||pointer!==null)return;
  pointer=e.pointerId;prev=null;c.setPointerCapture(pointer);paint(e);
};
c.onpointermove=paint;
c.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null;};
function enable(b){ready=b;$('save').disabled=!b;}
$('save').onclick=async()=>{
  if(!ready)return;
  enable(false);$('msg').textContent='正在发送…';
  try{
    const res=await fetch('/save',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'bits='+cells.join('')});
    if(!res.ok)throw Error();
    $('msg').textContent='已发送并保存，看看小屏幕！';
  }catch(e){$('msg').textContent='未确认保存，请检查热点，等两秒再试。';}
  enable(true);
};
draw();
fetch('/last',{cache:'no-store'}).then(r=>r.text()).then(s=>{
  if(!/^[01]{128}$/.test(s))throw Error();
  cells=s.split('');draw();enable(true);$('msg').textContent='点按或滑动绘制。';
}).catch(()=>{$('msg').textContent='读取失败，请检查热点并刷新。';});
</script></html>)HTML";

void renderPicture(){
  oled.clearDisplay();
  for(int i=0;i<128;i++){
    if(pixels[i]=='1')oled.fillRect((i%16)*8,(i/16)*8,8,8,SSD1306_WHITE);
  }
  oled.display();
}
void savePicture(){
  String bits=web.arg("bits");
  if(bits.length()!=128){web.send(400,"text/plain","size");return;}
  for(int i=0;i<128;i++){
    if(bits[i]!='0' && bits[i]!='1'){web.send(400,"text/plain","pixel");return;}
  }
  if(memcmp(pixels,bits.c_str(),128)!=0){
    if(wrote && millis()-lastSave<2000UL){web.send(429,"text/plain","wait");return;}
    if(prefs.putBytes("img",bits.c_str(),128)!=128){web.send(500,"text/plain","NVS");return;}
    memcpy(pixels,bits.c_str(),128);
    lastSave=millis();wrote=true;
  }
  renderPicture();
  web.send(200,"text/plain","ok");
}
void haltWith(const char *msg){
  while(true){Serial.println(msg);delay(2000);}
}
void setup(){
  Serial.begin(115200);
  if(!Wire.begin(8,9))haltWith("I2C failed");
  int addr=0;
  for(int a=0x3C;a<=0x3D;a++){
    Wire.beginTransmission(a);
    if(Wire.endTransmission()==0){addr=a;break;}
  }
  if(!addr || !oled.begin(SSD1306_SWITCHCAPVCC,addr,false,false))haltWith("OLED not found");
  if(!prefs.begin("pixelboard",false))haltWith("NVS failed");
  memset(pixels,'0',128);
  if(prefs.getBytesLength("img")==128 && prefs.getBytes("img",pixels,128)!=128)haltWith("NVS read failed");
  renderPicture();
  WiFi.mode(WIFI_AP);
  if(!WiFi.softAP("Pixel-S3",PASS,1,0,1))haltWith("AP failed");
  web.on("/",HTTP_GET,[](){web.send_P(200,"text/html; charset=utf-8",PAGE);});
  web.on("/last",HTTP_GET,[](){
    web.sendHeader("Cache-Control","no-store");
    web.send(200,"text/plain",pixels);
  });
  web.on("/save",HTTP_POST,savePicture);
  web.begin();
  Serial.print("http://");Serial.println(WiFi.softAPIP());
}
void loop(){web.handleClient();delay(2);}
`}],
      test:['点击左上角、右下角两个格子并发送，屏幕上应出现两个对角白块。','刷新页面或按开发板复位键，两个白块都还在。','清空草稿后屏幕暂时不变。再发送并复位，屏幕和手机画布都应为空白。'],
      fix:[['串口提示 OLED not found','断电后核对供电、SDA、SCL 和模块模式。程序检测 0x3C、0x3D 两个七位地址。'],['发送成功但图像错位','确认屏幕驱动为 SSD1306，分辨率为 128×64。外观相近的 SH1106 需要匹配的显示库。'],apFix,['第二次发送失败','不同图案写入间隔至少两秒，避免频繁擦写 Flash。若一直失败，检查分区方案是否包含 NVS，确认开发板实际 Flash 容量。']],
      extra:'给网页添加心形、小猫等可修改的模板。模板只改变手机画布，仍由发送键决定何时写入 Flash。',
      sources:[['Adafruit · SSD1306 显示接口','https://github.com/adafruit/Adafruit_SSD1306/blob/2.5.18/Adafruit_SSD1306.h'],['乐鑫 · Preferences 本地保存',core+'libraries/Preferences/src/Preferences.h'],apSrc,webSrc]
    }
  });
})();
