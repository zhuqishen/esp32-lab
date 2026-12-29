// 元件按单件人民币估价。项目可沿用实验室已有开发板。
(() => {
  const guide = (path) => ['乐鑫 · 开发板接口和排针', 'https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/' + path + '.html'];
  const core = 'https://github.com/espressif/arduino-esp32/blob/3.3.7/';
  const install = '在 Arduino IDE 2 首选项的「其他开发板管理器地址」里加入 https://espressif.github.io/arduino-esp32/package_esp32_index.json ，用开发板管理器安装 Espressif Systems 的 esp32 3.3.7。';
  const libs = '在库管理器装 Adafruit SSD1306 2.x，接受依赖安装，确认有 Adafruit GFX Library 和 Adafruit BusIO。';
  const oled = ['0.96 英寸 OLED',1,9,22,'四针 I²C、SSD1306、128×64，支持 3.3 V 供电并带总线上拉。选已焊排针版。'];
  const screenLib = ['Adafruit · SSD1306 显示库','https://github.com/adafruit/Adafruit_SSD1306'];
  const jump = ['面包板与杜邦线',1,7,16,'170 孔小板、公对母和公对公短线。主板放在旁边，模块插面包板，留出足够的分线孔。'];
  const usb = ['Micro-B 数据线',1,5,15,'可复用能传数据的旧手机线。'];
  const displaySetup = String.raw`// 显示屏地址通常为 0x3C，也有模块出厂为 0x3D。
void initScreen() {
  for (uint8_t addr = 0x3C; addr <= 0x3D; ++addr) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() != 0) continue;
    // 最后一个参数为 false，保留已经设好的 SDA 和 SCL。
    if (oled.begin(SSD1306_SWITCHCAPVCC, addr, true, false)) {
      Serial.printf("OLED 0x%02X\n", addr);
      oled.setTextColor(SSD1306_WHITE);
      oled.clearDisplay();
      oled.display();
      return;
    }
  }
  Serial.println("Check OLED");
  while (true) delay(500);
}`;

  Object.assign(window.PROJECTS, {
    beat: {
      board:'esp32', title:'水果触摸电子琴',
      summary:'把五片铜箔变成琴键，摸一下唱一个音。换上苹果、橙子也能弹，用五个音就能奏出《小星星》的第一句。',
      level:'入门', time:'40 分钟', stack:'Arduino-ESP32 3.3.7 · 电容触摸 / LEDC',
      bom:[
        ['ESP32-DevKitC V4 · 32E',1,75,95,'选经典 ESP32-WROOM-32E、双排各 19 针。其他系列的触摸通道和读数方向可能不同。'],
        ['带引线无源压电片',1,1,5,'直径 20～27 mm，选已焊线的压电陶瓷片。避开有源蜂鸣器、低阻扬声器和电磁蜂鸣器。'],
        ['330 Ω 直插电阻',1,0.1,1,'串在压电片前，1/4 W 即可。'],
        ['铜箔胶带和卡纸',1,3,9,'剪成 5 片约 2 cm 见方的琴键。可用厨房铝箔代替，另备透明薄胶带。'],
        ['带鳄鱼夹的公头跳线',5,1,3,'夹住金属面，公头插面包板。可选用家里的五个带皮水果换掉琴键。'],
        jump, usb
      ],
      wires:[
        ['GPIO32 · J2-7','第 1 键 · Do','触摸通道 T9，262 Hz。'],
        ['GPIO33 · J2-8','第 2 键 · Re','T8，294 Hz。'],
        ['GPIO27 · J2-11','第 3 键 · Mi','T7，330 Hz。'],
        ['GPIO14 · J2-12','第 4 键 · Sol','T6，392 Hz。'],
        ['GPIO13 · J2-15','第 5 键 · La','T4，440 Hz。每个触摸片只接一根信号线。'],
        ['GPIO25 · J2-9','330 Ω → 压电片红线','方波输出，电阻串联。'],
        ['GND · J2-14','压电片黑线','与主板共地，压电片另外一面朝外。'],
        ['Micro-USB','电脑 USB','上传和供电。触摸区远离主板和裸露焊点。']
      ],
      steps:[
        ['做五个独立的琴键','断电。把五片铜箔间隔至少 2 cm 贴在卡纸上，折起一角夹住。每根触摸线与对应的开发板跳线在面包板上独占一排。夹好后用薄胶带覆住触摸区，避免直接碰金属。'],
        ['把琴声放大一点','电阻和压电片串好后，把压电片金属边缘轻贴到纸杯底，让杯子共鸣。不要压住陶瓷中心，也不要敲打或弯折压电片。'],
        ['上传并保持双手离开',install + ' 选 ESP32 Dev Module 及新出现的串口。无需额外库。粘贴下方草图并上传，打开 115200 串口监视器，按 EN。看到 ready 前约两秒内不要碰键。'],
        ['从简谱开始','串口每列显示当前读数占校准值的百分比。经典 ESP32 触摸后这个数字会变小。依次轻触 1、1、4、4、5、5、4（这里的数字是键位），重复音之间完整松手，最后一音多留一拍。同时触摸时只演奏最左边触发的键。'],
        ['换成果盘试试','先拔 USB。在五个分开的干燥水果表皮各贴一片连着夹子的铜箔，触摸铜箔旁的果皮。用干托盘承接，避免汁液接触电路。换好再上电重新校准。如表皮太厚，直接触摸覆膜铜箔。']
      ],
      files:[{name:'FruitKeys.ino',code:String.raw`#include <Arduino.h>

const uint8_t keys[] = {32, 33, 27, 14, 13};
const int pitch[] = {262, 294, 330, 392, 440};
const int PIEZO = 25;
const int PRESS_AT = 75, RELEASE_AT = 87;
uint32_t base[5] = {};
bool down[5] = {};
int playing = -1;
uint32_t lastLog = 0;

void setup() {
  Serial.begin(115200);
  if (!ledcAttach(PIEZO, 1000, 10)) {
    Serial.println("Check LEDC");
    while (true) delay(500);
  }
  Serial.println("Hands off");
  for (int i = 0; i < 5; ++i) touchRead(keys[i]);
  delay(600);
  for (int n = 0; n < 64; ++n) {
    for (int i = 0; i < 5; ++i) base[i] += touchRead(keys[i]);
    delay(15);
  }
  for (int i = 0; i < 5; ++i) {
    base[i] /= 64;
    if (!base[i]) {
      Serial.printf("Check GPIO%d\n", keys[i]);
      while (true) delay(500);
    }
  }
  Serial.println("ready: 1 2 3 4 5 (%)");
}

void loop() {
  int nextKey = -1;
  bool report = millis() - lastLog >= 250;
  for (int i = 0; i < 5; ++i) {
    uint32_t sum = 0;
    for (int j = 0; j < 3; ++j) sum += touchRead(keys[i]);
    int pct = sum * 100 / (3 * base[i]);
    // 按下和抬起采用不同阈值，减少临界位置的抖动。
    down[i] = pct < (down[i] ? RELEASE_AT : PRESS_AT);
    if (down[i] && nextKey < 0) nextKey = i;
    if (report) Serial.printf("%4d", pct);
  }
  if (report) {
    Serial.println();
    lastLog = millis();
  }
  if (nextKey != playing) {
    playing = nextKey;
    ledcWriteTone(PIEZO, playing < 0 ? 0 : pitch[playing]);
  }
  delay(8);
}`}],
      test:['五键悬空时读数应接近 100，压电片安静。','从左到右逐个触摸，能听到五个上行音。松开后声音停止。','同时按住第 1、5 键，再放开第 1 键，应从低音切到高音。'],
      fix:[
        ['摸了没反应','先看对应列。若空闲约 100、触摸约 82，改 PRESS_AT 为 88，RELEASE_AT 为 94。两阈值都应在按下和空闲之间。若几乎不变化，先缩短线，确认夹子接触铜面。'],
        ['自己响或相邻琴键串音','分开夹线，不要捆扎。移开手和其他导体再按 EN。换水果、移动导线或换供电后也要重新校准。'],
        ['有数值变化但声音很轻','确认用无源压电片，听一下 440 Hz 的第 5 键。可换纸杯试共鸣，勿用 GPIO 直接带 8 Ω 喇叭。']
      ],
      extra:'把 pitch 换成 {330, 392, 440, 523, 587}，保留同一段指法，听听旋律哪里不同。',
      sources:[guide('esp32/esp32-devkitc/user_guide'),['乐鑫 · 触摸读数和阈值','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/touch.html'],['乐鑫 · LEDC 音调输出',core+'cores/esp32/esp32-hal-ledc.h']]
    },
    maze: {
      board:'c3', title:'重力迷宫掌机',
      summary:'倾斜手里的小屏，让白球从左上角走进右下方的空心方框。墙会挡住球，过关后还能看到用了多少步。',
      level:'进阶', time:'65 分钟', stack:'Arduino-ESP32 3.3.7 · I²C / MPU6050 / SSD1306',
      bom:[
        ['ESP32-C3-DevKitM-1',1,48,85,'选 MINI-1 模组、两排各 15 针、排针已焊且带 USB 转串口的板子。'],
        ['MPU6050 六轴模块',1,6,19,'选支持 3.3 V 输入、I²C 上拉至 3.3 V、印有 X/Y 方向且引出 AD0 的 GY-521 或同类模块。'],
        oled, ['硬卡板与泡棉双面胶',1,2,6,'固定模块，避免手持晃动时相互碰线。'],jump,usb
      ],
      wires:[
        ['3V3 · J1-2','OLED VCC + MPU VCC','同一排分线给两个模块，全程用 3.3 V。'],
        ['GND · J1-1','两块模块的 GND','用一排做公共地。'],
        ['GPIO4 · J3-11','OLED SDA + MPU SDA','两条数据线并到同一个 GPIO，保持短线。'],
        ['GPIO5 · J3-10','OLED SCL + MPU SCL','时钟并接。OLED 上也可能写 SCK。'],
        ['GND · J1-6','MPU AD0','选择地址 0x68，INT、XDA 和 XCL 留空。'],
        ['Micro-USB','电脑 USB','烧录与供电，留一段松弛线便于倾斜。']
      ],
      steps:[
        ['把屏和传感器固定在一起','断电接线。屏幕横放，MPU 芯片面朝上，优先让 +X 箭头朝屏幕右边、+Y 朝屏幕上方。把模块固定到同一块硬卡板。只需小角度倾斜，不用甩动。'],
        ['装库和选板',install + libs + ' MPU6050 通过 Wire 读寄存器，无需再装传感器库。选 ESP32C3 Dev Module，USB CDC On Boot 选 Disabled，接 Micro-USB 并选择新增端口。'],
        ['平放校准','上传草图，打开 115200 串口监视器。平放后按 RST，等到出现迷宫再拿起。屏幕用 0x3C 或 0x3D，传感器用 0x68。主控按地址轮流访问它们。'],
        ['验证方向','先把右边缘压低约 15°，白球应向右。再向前后倾斜观察串口 dx、dy。右低时 dx 为正，下低时 dy 为正。若两个轴对调，改 SWAP_XY 为 true，然后再分别修正 SX、SY 的正负。'],
        ['挑战最少步数','每 170 毫秒只走一格。倾斜超过阈值后，取变化较大的轴决定方向，下一格为墙就停。进入空心终点后显示成功移动的步数，两秒后自动回到起点。']
      ],
      files:[{name:'TiltMaze.ino',code:String.raw`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
constexpr uint8_t MPU = 0x68;
constexpr bool SWAP_XY = false;
constexpr int SX = -1, SY = 1, LIMIT = 3600;
const char field[8][17] = {
  "################",
  "#...#......#...#",
  "###.#.####.#.#.#",
  "#...#....#...#.#",
  "#.#####.######.#",
  "#.....#....#...#",
  "#.###...##...#.#",
  "################"
};
int px = 1, py = 1, moves = 0;
int zeroX = 0, zeroY = 0;
uint32_t lastStep = 0;

${displaySetup}

void checkMPU(bool ok) {
  if (ok) return;
  Serial.println("Check MPU 0x68");
  oled.clearDisplay();
  oled.setCursor(2, 24);
  oled.print("Check MPU 0x68");
  oled.display();
  while (true) delay(500);
}

void regWrite(uint8_t reg, uint8_t value) {
  Wire.beginTransmission(MPU);
  Wire.write(reg);
  Wire.write(value);
  checkMPU(Wire.endTransmission() == 0);
}

void readTilt(int &x, int &y) {
  Wire.beginTransmission(MPU);
  Wire.write(0x3B);  // ACCEL_XOUT_H
  checkMPU(Wire.endTransmission(false) == 0);
  checkMPU(Wire.requestFrom(MPU, size_t(4)) == 4);
  int hi = Wire.read();
  x = int16_t((hi << 8) | Wire.read());
  hi = Wire.read();
  y = int16_t((hi << 8) | Wire.read());
}

void drawMaze() {
  oled.clearDisplay();
  for (int y = 0; y < 8; ++y)
    for (int x = 0; x < 16; ++x)
      if (field[y][x] == '#')
        oled.fillRect(8*x, 8*y, 8, 8, SSD1306_WHITE);
  oled.drawRect(14*8+1, 6*8+1, 6, 6, SSD1306_WHITE);
  oled.fillCircle(8*px+4, 8*py+4, 2, SSD1306_WHITE);
  oled.display();
}

void setup() {
  Serial.begin(115200);
  Wire.begin(4, 5, 400000);
  initScreen();
  regWrite(0x6B, 0);  // 退出休眠
  regWrite(0x1C, 0);  // ±2 g
  regWrite(0x1A, 4);  // 加速度低通滤波
  oled.setCursor(18, 25);
  oled.print("Keep flat...");
  oled.display();
  delay(400);
  for (int i = 0; i < 80; ++i) {
    int x, y;
    readTilt(x, y);
    zeroX += x;
    zeroY += y;
    delay(10);
  }
  zeroX /= 80;
  zeroY /= 80;
  drawMaze();
}

void loop() {
  if (millis() - lastStep < 170) { delay(5); return; }
  lastStep = millis();
  int x, y;
  readTilt(x, y);
  x -= zeroX;
  y -= zeroY;
  int dx = SX * (SWAP_XY ? y : x);
  int dy = SY * (SWAP_XY ? x : y);
  Serial.printf("dx=%d dy=%d\n", dx, dy);
  int nx = px, ny = py;
  if (abs(dx) > abs(dy) && abs(dx) > LIMIT) nx += dx > 0 ? 1 : -1;
  else if (abs(dy) > LIMIT) ny += dy > 0 ? 1 : -1;
  else return;
  if (nx < 0 || nx >= 16 || ny < 0 || ny >= 8 || field[ny][nx] == '#') return;
  px = nx;
  py = ny;
  ++moves;
  if (px == 14 && py == 6) {
    oled.clearDisplay();
    oled.setCursor(12, 26);
    oled.print("Goal! Steps: ");
    oled.print(moves);
    oled.display();
    delay(2000);
    px = py = 1;
    moves = 0;
    lastStep = millis();
  }
  drawMaze();
}`}],
      test:['平放时球不动。右低时先走两格遇墙停，再向下两格、向左两格即可过第一个弯。','走到右下空心方框，能看到 Goal! Steps 和本局步数，随后回到起点。'],
      fix:[
        ['显示 Check MPU 0x68','检查 AD0 是否接地、SDA 是否错接 XDA，确认传感器在 3.3 V 下工作。重新上电。'],
        ['串口提示 Check OLED 或屏幕闪烁','检查两块模块的 VCC、GND 顺序，确认屏为 I²C SSD1306。先只连屏检查，再接回传感器。总线各分支尽量短于 15 cm。'],
        ['球平放也溜走','把整机放平按 RST，校准期间保持静止。若手持轻微倾斜就移动，把 LIMIT 增到 4800。']
      ],
      extra:'在 field 中用 # 筑墙、用英文句点开路。每行保留 16 格，四周封闭，起点 (1,1) 和终点 (14,6) 都要留通路。',
      sources:[guide('esp32c3/esp32-c3-devkitm-1/user_guide'),['TDK · MPU6050 寄存器表','https://invensense.tdk.com/wp-content/uploads/2015/02/MPU-6000-Register-Map.pdf'],screenLib,['乐鑫 · Wire 总线接口',core+'libraries/Wire/src/Wire.h']]
    },
    focus: {
      board:'s2', title:'桌面 USB 音量旋钮',
      summary:'顺时针转一格，让电脑音量升一级。反向转小，按一下切换静音。插上电脑就能用，切换窗口后也能继续调。',
      level:'进阶', time:'45 分钟', stack:'Arduino-ESP32 3.3.7 · USB HID / 旋转编码器',
      bom:[
        ['ESP32-S2-DevKitC-1-N8R2',1,60,85,'选有 UART 和原生 USB 两个接口、已焊排针的版本。'],
        ['带按键的 EC11 增量编码器模块',1,4,12,'选 KY-040 类五针模块，支持 3.3 V，丝印 CLK、DT、SW、+、GND。推荐 20 脉冲、20 定位点，带旋钮帽。'],
        ['母对母杜邦线',1,2,6,'五根，10～15 cm，接两端的公排针。'],
        usb
      ],
      wires:[
        ['3V3 · J1-1','编码器 +','给模块的上拉电阻供电。只接 3.3 V。'],
        ['G · J1-22','编码器 GND','编码器和按键的公共地。'],
        ['GPIO4 · J1-4','编码器 CLK','A 相输入，内置上拉。'],
        ['GPIO5 · J1-5','编码器 DT','B 相输入，通过两相先后顺序判断方向。'],
        ['GPIO6 · J1-6','编码器 SW','按下时接地。'],
        ['USB-to-UART','电脑 USB','第一步用此口上传草图。'],
        ['ESP32-S2 USB','电脑 USB','上传完拔线后换到此口，发出多媒体按键。GPIO19、20 留给 USB。']
      ],
      steps:[
        ['先确定每格的脉冲数','选带定位感的增量编码器。20 脉冲、20 定位点通常每格有四次电平变化，保留 EDGES = 4。若为 15 脉冲、30 定位点，改用 2。拔下 USB 后接好五根线。'],
        ['通过串口上传',install + ' 接 USB-to-UART，选 ESP32S2 Dev Module、Flash Size → 8MB、Upload Mode → UART0、USB CDC On Boot → Disabled。选择新增串口。USB 和 USBHIDConsumerControl 随板包安装。'],
        ['让电脑识别旋钮','粘贴草图并上传。先调低电脑音量，拔下数据线，改接板上 ESP32-S2 USB 口。等系统识别 USB HID 多媒体控制设备，打开系统音量面板。此阶段无需运行串口监视器。'],
        ['校对方向和步数','慢慢顺时针转一格，观察系统音量条。若变小，把 REVERSE 改成 true，换回 UART 口重新上传。每格发一次系统音量键，具体改变几个百分点由电脑决定。'],
        ['试试盲操','播放一段低音量音乐。旋转时 A/B 两路轮流变高或变低，程序把正向和反向的变化相加抵消触点抖动。按下旋钮稳定 25 毫秒后发送一次静音，长按不会反复切换。']
      ],
      files:[{name:'VolumeDial.ino',code:String.raw`#include <USB.h>
#include <USBHIDConsumerControl.h>

USBHIDConsumerControl media;
constexpr int PIN_A = 4, PIN_B = 5, PIN_SW = 6;
constexpr int EDGES = 4;
constexpr bool REVERSE = false;
// 行为上一次 AB 状态，列为当前 AB 状态，顺序均为 00 01 10 11。
const int8_t deltaAB[16] = {
   0, -1,  1,  0,
   1,  0,  0, -1,
  -1,  0,  0,  1,
   0,  1, -1,  0
};
int prevAB, countAB = 0;
int rawSwitch, stableSwitch;
uint32_t changedAt = 0;

int readAB() {
  return (digitalRead(PIN_A) << 1) | digitalRead(PIN_B);
}

void tapMedia(uint16_t key) {
  media.press(key);
  media.release();
}

void setup() {
  pinMode(PIN_A, INPUT_PULLUP);
  pinMode(PIN_B, INPUT_PULLUP);
  pinMode(PIN_SW, INPUT_PULLUP);
  prevAB = readAB();
  rawSwitch = stableSwitch = digitalRead(PIN_SW);
  media.begin();
  USB.begin();
}

void loop() {
  int ab = readAB();
  if (ab != prevAB) {
    // 两位同时变化说明跳过了中间状态，丢弃未完成的那一格。
    if ((ab ^ prevAB) == 3) countAB = 0;
    else countAB += deltaAB[prevAB * 4 + ab];
    prevAB = ab;
    if (abs(countAB) >= EDGES) {
      bool louder = (countAB > 0) != REVERSE;
      countAB = 0;
      tapMedia(louder ? CONSUMER_CONTROL_VOLUME_INCREMENT
                      : CONSUMER_CONTROL_VOLUME_DECREMENT);
    }
  }
  int sample = digitalRead(PIN_SW);
  if (sample != rawSwitch) {
    rawSwitch = sample;
    changedAt = millis();
  }
  if (rawSwitch != stableSwitch && millis() - changedAt >= 25) {
    stableSwitch = rawSwitch;
    if (stableSwitch == LOW) tapMedia(CONSUMER_CONTROL_MUTE);
  }
  delay(1);
}`}],
      test:['从中等偏低音量开始，顺时针慢转三格，再反向慢转三格，音量应回到原处。','按住两秒只静音一次，松开并再按一次恢复。','切换到其他窗口，仍能改变系统音量。'],
      fix:[
        ['只能看到串口，音量不变','换到原生 ESP32-S2 USB 接口，确认线能传数据。检查系统输出设备是否支持软件调音量，可用电脑自带扬声器试验。'],
        ['转两格才变化一次','把 EDGES 从 4 调成 2。若每格触发两次则反过来。快速旋转漏步时先慢转确认，轮询方式适合手动调节。'],
        ['按下不静音或上电就乱跳','确认 SW 与 GND，检查模块 + 接 3V3，核对五针顺序。拔线后再调整，避免带电插错。']
      ],
      extra:'把 CONSUMER_CONTROL_MUTE 换成 CONSUMER_CONTROL_PLAY_PAUSE，让桌面旋钮也能控制播放与暂停。',
      sources:[guide('esp32s2/esp32-s2-devkitc-1/user_guide'),['乐鑫 · USB 多媒体键示例',core+'libraries/USB/examples/ConsumerControl/ConsumerControl.ino'],['乐鑫 · 音量键与静音键定义',core+'libraries/USB/src/USBHIDConsumerControl.h']]
    },
    equalizer: {
      board:'s3', title:'桌面音乐频谱屏',
      summary:'左边的柱子跟着低音鼓跳，右边回应清脆的拍手声。麦克风在本地分析声音，12 条峰值线慢慢回落，全程无需联网。',
      level:'挑战', time:'80 分钟', stack:'Arduino-ESP32 3.3.7 · I²S / FFT / OLED',
      bom:[
        ['ESP32-S3-DevKitC-1 v1.1 · N16R8',1,75,140,'选 WROOM-1 模组、16 MB Flash、8 MB 八线 PSRAM 的版本，确认有 Micro-B 串口。'],
        ['INMP441 数字麦克风模块',1,8,22,'选带去耦电容、已焊排针的 3.3 V I²S 模块，拾音孔在背面，装好后不要遮挡。'],
        ['100 kΩ 直插电阻',1,0.1,1,'接 SD 与地。若模块已装 100 kΩ 下拉，就不用重复接。'],
        oled,jump,usb
      ],
      wires:[
        ['3V3 · J1-1','麦克风 VDD + OLED VCC','面包板分线供电，两个模块均接 3.3 V。'],
        ['G · J1-22','麦克风 GND + OLED GND','公共地，另留接孔给 L/R 和下拉电阻。'],
        ['G · 公共地','麦克风 L/R','固定输出左声道数据，不能悬空。'],
        ['GPIO4 · J1-4','麦克风 SCK','主控输出 I²S 位时钟，1.024 MHz。'],
        ['GPIO5 · J1-5','麦克风 WS','主控输出左右声道选择时钟，16 kHz。'],
        ['GPIO6 · J1-6','麦克风 SD','主控数据输入。同一排另接一只 100 kΩ 电阻到公共地。'],
        ['GPIO8 · J1-12','OLED SDA','屏幕的 I²C 数据线。'],
        ['GPIO9 · J1-15','OLED SCL','屏幕的 I²C 时钟，可能标作 SCK，与麦克风的 SCK 分开接。'],
        ['USB-to-UART','电脑 USB','上传、串口诊断和供电。']
      ],
      steps:[
        ['区分两种总线','断电接线。先接屏幕，再接麦克风。OLED 接 I²C 的两根线，麦克风接 I²S 的三根线。用短线，把拾音孔朝向音箱，别贴住桌面。'],
        ['准备开发环境',install + libs + ' ESP_I2S 随板包提供，FFT 运算已写在草图中。接 USB-to-UART，选 ESP32S3 Dev Module、Flash Size → 16MB、PSRAM → OPI PSRAM、USB CDC On Boot → Disabled，选新增串口。'],
        ['看第一帧','复制代码并上传。打开 115200 串口监视器，按 RESET。看到 OLED 地址和 ready 后，屏幕下方有 L、H 标记。先观察安静时的柱高，再播放音乐，保持舒适音量。'],
        ['把声音拆成频率','每秒读 16000 帧，每帧左右声道各占 32 位，麦克风只填左边。取连续 512 个左声道样本，减去平均值并乘汉宁窗，减轻截断带来的频谱泄漏。一次分析覆盖 32 毫秒，相邻频点间隔 31.25 Hz。'],
        ['读懂 12 根柱子','FFT 得到各频点的强度。程序跳过最靠近直流的两格，按频率由低到高分成 12 段，取每段最强的频点，换算成相对分贝再画柱。短横线记录最近的峰值。屏幕显示相对电平，不能用来测量环境声压级。'],
        ['试试单音','用另一台设备的音调发生器低音量播放 440 Hz 和 1000 Hz 正弦波。最明显的柱应从第 5 根移向第 7 根。声音太弱可把 GAIN_DB 从 0 增到 8，安静时普遍起柱则改为 −8。']
      ],
      files:[{name:'MusicBars.ino',code:String.raw`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <ESP_I2S.h>
#include <math.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
I2SClass mic;
constexpr int NFFT = 512;
constexpr float GAIN_DB = 0.0f;
constexpr float TAU_F = 6.28318530718f;
// 频带为左闭右开，边界频率 = 频点编号 × 31.25 Hz。
const int edges[13] = {2,4,6,9,13,18,26,36,52,74,108,164,256};
int32_t stereo[2 * NFFT];
float reBuf[NFFT], imBuf[NFFT], win[NFFT];
int heightPx[12] = {}, peakPx[12] = {};

${displaySetup}

// 基 2 快速傅里叶变换，输入长度必须是 2 的整数次幂。
void fft512() {
  for (int i = 1, j = 0; i < NFFT; ++i) {
    int bit = NFFT >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      float t = reBuf[i];
      reBuf[i] = reBuf[j];
      reBuf[j] = t;  // 初始虚部全部为零
    }
  }
  for (int len = 2; len <= NFFT; len <<= 1) {
    int half = len / 2;
    float c = cosf(TAU_F / len), s = -sinf(TAU_F / len);
    for (int start = 0; start < NFFT; start += len) {
      float wr = 1, wi = 0;
      for (int k = 0; k < half; ++k) {
        int a = start + k, b = a + half;
        float tr = wr * reBuf[b] - wi * imBuf[b];
        float ti = wr * imBuf[b] + wi * reBuf[b];
        reBuf[b] = reBuf[a] - tr;
        imBuf[b] = imBuf[a] - ti;
        reBuf[a] += tr;
        imBuf[a] += ti;
        float next = wr*c - wi*s;
        wi = wr*s + wi*c;
        wr = next;
      }
    }
  }
}

void setup() {
  Serial.begin(115200);
  Wire.begin(8, 9, 400000);
  initScreen();
  for (int i = 0; i < NFFT; ++i)
    win[i] = 0.5f - 0.5f * cosf(TAU_F * i / (NFFT - 1));
  mic.setPins(4, 5, -1, 6);  // SCK、WS、不发送、SD
  if (!mic.begin(I2S_MODE_STD, 16000, I2S_DATA_BIT_WIDTH_32BIT,
                 I2S_SLOT_MODE_STEREO)) {
    Serial.println("Check I2S");
    while (true) delay(500);
  }
  Serial.println("ready");
}

void loop() {
  if (mic.readBytes((char*)stereo, sizeof(stereo)) != sizeof(stereo)) {
    Serial.println("Short I2S read");
    delay(5);
    return;
  }
  float mean = 0;
  for (int i = 0; i < NFFT; ++i) {
    // 左声道 24 位有符号样本位于 32 位槽的高位。
    reBuf[i] = (stereo[2*i] >> 8) / 8388608.0f;
    mean += reBuf[i];
  }
  mean /= NFFT;
  for (int i = 0; i < NFFT; ++i) {
    reBuf[i] = (reBuf[i] - mean) * win[i];
    imBuf[i] = 0;
  }
  fft512();
  oled.clearDisplay();
  for (int b = 0; b < 12; ++b) {
    float power = 0;
    for (int k = edges[b]; k < edges[b+1]; ++k)
      power = fmaxf(power, reBuf[k]*reBuf[k] + imBuf[k]*imBuf[k]);
    float db = 20 * log10f(4 * sqrtf(power) / NFFT + 1e-9f) + GAIN_DB;
    int target = constrain(int(db + 78), 0, 52);
    heightPx[b] = max(target, heightPx[b] - 4);
    peakPx[b] = max(heightPx[b], peakPx[b] - 1);
    int x = 5 + 10*b;
    int h = heightPx[b];
    if (h > 0) oled.fillRect(x, 54-h, 8, h, SSD1306_WHITE);
    if (peakPx[b] > 0) oled.drawFastHLine(x, 52-peakPx[b], 8, SSD1306_WHITE);
  }
  oled.setCursor(5, 56);
  oled.print("L");
  oled.setCursor(117, 56);
  oled.print("H");
  oled.drawFastHLine(15, 59, 98, SSD1306_WHITE);
  oled.display();
}`}],
      test:['开机可见底部 L 和 H。轻拍手后，多根柱子升起，停止后峰值横线比柱子落得慢。','用单音比较 440 Hz 和 1000 Hz。两次的主峰应该在不同频带，音箱失真时也可能出现谐波。','断开网络后仍能工作。程序只在内存里处理眼前这一帧，不保存录音。'],
      fix:[
        ['只有底线，拍手也没变化','确认 L/R 接地、麦克风供电为 3.3 V，SD 接 GPIO6。若 L/R 接高电平，麦克风会把数据送进右声道。检查拾音孔是否被堵。'],
        ['整屏常亮或柱子随机满格','检查麦克风和主板共地，确认 100 kΩ 下拉接在 SD，缩短时钟线，别把屏和麦克风的 SCK 并接。若音乐过响，先移远音箱再减小 GAIN_DB。'],
        ['串口报 Check OLED','屏幕应为四针 SSD1306。确认 SDA 用 GPIO8，SCL 用 GPIO9，尤其注意 J1-12 与 J1-15 中间隔着两根针。']
      ],
      extra:'想让底鼓更醒目，可把最左两段的边界改为 {2, 3, 6}，把 62.5 Hz 单独显示。保持所有边界递增，末端不超过 256。',
      sources:[guide('esp32s3/esp32-s3-devkitc-1/user_guide_v1.1'),['TDK · INMP441 时序和电路','https://invensense.tdk.com/wp-content/uploads/2015/02/INMP441.pdf'],['乐鑫 · I²S 采集接口',core+'libraries/ESP_I2S/src/ESP_I2S.h'],screenLib]
    }
  });
})();
