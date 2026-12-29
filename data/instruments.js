// These projects use the same physical builds as maze and climate. Copy rows before market.js prices them.
(() => {
  'use strict';
  const copy = rows => rows.map(row => [...row]);
  const {maze, climate} = window.PROJECTS;
  const setup = '在 Arduino IDE 2 的首选项中，把 https://espressif.github.io/arduino-esp32/package_esp32_index.json 加入「其他开发板管理器地址」，在开发板管理器安装 Espressif Systems 的 esp32 3.3.7。';
  Object.assign(window.PROJECTS, {
    level: {
      board: 'c3', title: '桌面电子水平仪',
      summary: '把重力迷宫的硬件换成水平仪。放稳后看气泡和两个方向的角度，还能以当前平面为零点，比较两层搁板的倾斜程度。',
      level: '进阶', time: '55 分钟', stack: 'Arduino-ESP32 3.3.7 · MPU6050 / SSD1306',
      bom: copy(maze.bom), wires: copy(maze.wires),
      steps: [
        ['组装一块平整的底板','已有重力迷宫可以直接换草图。新搭建时先拔 USB，屏和传感器共用 SDA、SCL、3V3、GND，传感器 AD0 接地。按模块丝印接，特别留意有些屏把 GND 和 VCC 排反了。'],
        ['给两个方向做标记','传感器芯片面朝上，+X 指向屏幕右边，+Y 指向屏幕上边。用两块等厚薄胶垫把模块固定在硬卡板上，底面保持平整。线束从旁边引出，不能垫在板底或拉起一侧。'],
        ['配置并上传',setup + ' 安装 Adafruit SSD1306 2.x 并接受全部依赖，确认库列表中有 Adafruit GFX Library 和 Adafruit BusIO。MPU6050 用 Wire 直接读取。接 Micro-USB，选 ESP32C3 Dev Module、新出现的串口和 USB CDC On Boot → Disabled，粘贴整份草图后上传。'],
        ['读懂静止提示','打开 115200 串口监视器，按 RST。程序每 40 毫秒读一次加速度和角速度。最近 25 次的变化过大或合加速度明显偏离 1 g 时，屏上显示 HOLD STILL。把底板放稳约 1 秒，出现气泡和角度再读。'],
        ['分清横滚与俯仰','R 是绕 X 轴的横滚角，抬高 +Y 边时增大。P 是绕 Y 轴的俯仰角，抬高 +X 边时变负。气泡向较高的一侧移动，距中心越远表示越斜，超过约 10° 后停在圆边。两个读数都在 ±0.5° 内时显示 LEVEL，这只是本例的判断阈值。'],
        ['比较两块平面','上电默认 ABS，直接按重力方向算角度，不会把一张歪桌子当水平面。放在参考面上等读数稳定，在串口监视器发送小写 z，出现 REL 后平移到第二块板，保持箭头朝向不变。现在读数是相对参考面的角度差。发 r 或复位可恢复 ABS。'],
        ['用书本验证方向','在同一张桌面上先发 z，再在底板上边缘下垫一本薄书。例如两支点沿底板相距 100 mm，垫高约 10 mm，预期约 5.7°。保持板面朝上，使用范围限每轴约 ±45°。持续加速、车辆运动或软垫变形都会影响结果，本例用于桌面比较。']
      ],
      files: [{name:'DeskLevel.ino',code:String.raw`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <math.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
constexpr uint8_t IMU_ADDR = 0x68;
constexpr int N_SAMPLES = 25;
constexpr float LEVEL_TOL = 0.5f;
float samples[N_SAMPLES][6];
int cursorIndex = 0, filled = 0;
float referenceR = 0, referenceP = 0;
bool relativeMode = false;
uint32_t lastRead = 0, lastView = 0, lastReport = 0;

void message(const char *s) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(7, 27);
  oled.print(s);
  oled.display();
}

void setupDisplay() {
  for (uint8_t a = 0x3C; a <= 0x3D; ++a) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() != 0) continue;
    if (oled.begin(SSD1306_SWITCHCAPVCC, a, true, false)) {
      oled.setTextColor(SSD1306_WHITE);
      message("HOLD STILL");
      return;
    }
  }
  Serial.println("Check OLED 0x3C/0x3D");
  while (true) delay(500);
}

bool writeIMU(uint8_t reg, uint8_t value) {
  Wire.beginTransmission(IMU_ADDR);
  Wire.write(reg);
  Wire.write(value);
  return Wire.endTransmission() == 0;
}

bool initIMU() {
  if (!writeIMU(0x6B, 0x01)) return false;
  delay(100);
  return writeIMU(0x1A, 4) &&  // 低通滤波
         writeIMU(0x1B, 0) &&  // ±250 度/秒
         writeIMU(0x1C, 0);    // ±2 g
}

bool sampleIMU() {
  Wire.beginTransmission(IMU_ADDR);
  Wire.write(0x3B);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom(IMU_ADDR, size_t(14)) != 14) return false;
  for (int j = 0; j < 7; ++j) {
    int hi = Wire.read();
    int16_t raw = int16_t((hi << 8) | Wire.read());
    if (j < 3) samples[cursorIndex][j] = raw / 16384.0f;
    if (j > 3) samples[cursorIndex][j-1] = raw / 131.0f;
    // 第四个 16 位数是温度，本例跳过。
  }
  cursorIndex = (cursorIndex + 1) % N_SAMPLES;
  if (filled < N_SAMPLES) ++filled;
  return true;
}

bool stableAngles(float &r, float &p) {
  if (filled < N_SAMPLES) return false;
  float avg[3] = {};
  for (int j = 0; j < 6; ++j) {
    float lo = samples[0][j], hi = lo;
    for (int i = 0; i < N_SAMPLES; ++i) {
      float v = samples[i][j];
      lo = fminf(lo, v);
      hi = fmaxf(hi, v);
      if (j < 3) avg[j] += v;
    }
    // 比较窗口内的峰峰值，避免把固定的陀螺零偏当成转动。
    if (hi - lo > (j < 3 ? 0.023f : 3.0f)) return false;
  }
  float x = avg[0]/N_SAMPLES, y = avg[1]/N_SAMPLES, z = avg[2]/N_SAMPLES;
  float norm = sqrtf(x*x + y*y + z*z);
  if (norm < 0.88f || norm > 1.12f) return false;
  r = atan2f(y, z) * 57.29578f;
  p = atan2f(-x, sqrtf(y*y + z*z)) * 57.29578f;
  return true;
}

void angleLine(int y, char axis, float deg) {
  char buf[16];
  snprintf(buf, sizeof(buf), "%c %+.1f", axis, deg);
  oled.setCursor(66, y);
  oled.print(buf);
  oled.drawCircle(oled.getCursorX()+2, y+1, 1, SSD1306_WHITE);
}

void drawLevel(float r, float p) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.drawCircle(30, 31, 27, SSD1306_WHITE);
  oled.drawCircle(30, 31, 7, SSD1306_WHITE);
  oled.drawFastVLine(30, 5, 53, SSD1306_WHITE);
  oled.drawFastHLine(4, 31, 53, SSD1306_WHITE);
  float scale = 22.0f / fmaxf(10.0f, sqrtf(p*p + r*r));
  oled.fillCircle(30-lroundf(p*scale), 31-lroundf(r*scale), 4, SSD1306_WHITE);
  oled.setCursor(66, 4);
  oled.print(relativeMode ? "REL" : "ABS");
  angleLine(20, 'R', r);
  angleLine(34, 'P', p);
  oled.setCursor(66, 51);
  oled.print(fabsf(r)<=LEVEL_TOL && fabsf(p)<=LEVEL_TOL ? "LEVEL" : "TILT");
  oled.display();
}

void setup() {
  Serial.begin(115200);
  Wire.begin(4, 5, 400000);
  setupDisplay();
  if (!initIMU()) {
    message("Check MPU 0x68");
    Serial.println("Check MPU 0x68");
    while (true) delay(500);
  }
  Serial.println("z = zero here, r = reset reference");
}

void loop() {
  uint32_t now = millis();
  if (now - lastRead < 40) { delay(2); return; }
  if (now - lastRead > 120) filled = 0;
  lastRead = now;
  if (!sampleIMU()) {
    filled = 0;
    message("Check MPU 0x68");
    Serial.println("MPU read failed");
    delay(500);
    initIMU();
    return;
  }
  float r = 0, p = 0;
  bool stable = stableAngles(r, p);
  bool valid = stable && fabsf(r) <= 45 && fabsf(p) <= 45;
  while (Serial.available()) {
    int cmd = Serial.read();
    if (cmd == 'r') {
      referenceR = referenceP = 0;
      relativeMode = false;
    }
    if (cmd == 'z') {
      if (!valid) { Serial.println("Wait for stable angles"); continue; }
      referenceR = r;
      referenceP = p;
      relativeMode = true;
    }
  }
  if (now - lastView < 160) return;
  lastView = now;
  if (!stable) { message("HOLD STILL"); return; }
  if (!valid) { message("RANGE +/-45 deg"); return; }
  r -= referenceR;
  p -= referenceP;
  drawLevel(r, p);
  if (now - lastReport >= 500) {
    lastReport = now;
    Serial.printf("%s R=%+.2f P=%+.2f deg\n", relativeMode ? "REL" : "ABS", r, p);
  }
}`}],
      test: [
        '将底板平放，约 1 秒后出现 ABS 和 R、P。拿起并左右晃动时显示 HOLD STILL，重新放稳才恢复角度。',
        '发送 z 后，板子不动时气泡应接近中心。抬起 +Y 一侧，R 增大且气泡向上。抬起 +X 一侧，P 变负且气泡向右。',
        '在倾斜桌面校零后发 r，屏幕应恢复 ABS，并重新显示相对重力方向的原始角度。'
      ],
      fix: [
        ['屏黑或 Check MPU 0x68','串口报 Check OLED 时核对屏幕是否为 128×64 I²C 版。报 MPU 错误则核对 AD0 已接地、SDA 没有接到 XDA。断电整理短线后再试。'],
        ['一直 HOLD STILL','把组件放在硬桌面，关掉会带来振动的风扇，移开压线。确认用的是 MPU6050，量程配置与代码一致。快速或持续运动时，加速度不能只代表重力。'],
        ['明明水平却偏了几度','先检查卡板翘曲、两边胶垫厚度和排针顶起问题。把传感器固定好，在已知水平面放稳后发 z。参考值只保存在内存，复位后需重新设置。'],
        ['横滚俯仰看起来反了','按传感器箭头定位 X、Y，芯片面朝上，沿一个方向单独垫高验证。出现 RANGE 时将面板放回 ±45° 内。']
      ],
      extra:'把 LEVEL_TOL 改成 1.0，再比较同一组垫片。屏幕只显示到 0.1°，实际误差还取决于传感器、固定方式与参考面。',
      sources: [
        ...maze.sources.map(x=>[...x]),
        ['Adafruit · MPU6050 加速度及角速度的量程换算','https://github.com/adafruit/Adafruit_MPU6050/blob/master/Adafruit_MPU6050.cpp'],
        ['Analog Devices · 用重力方向测静态倾角','https://www.analog.com/en/resources/app-notes/an-1057.html']
      ]
    },
    drybox: {
      board: 'c6', title: '相机防潮箱温湿度记录器',
      summary: '关上箱门后，看看里面多久能恢复到设定湿度。板载彩灯提示状态，串口记录温湿度、最高最低值和超限时间，短暂开门不会立刻亮红灯。',
      level: '进阶', time: '45 分钟', stack: 'Arduino-ESP32 3.3.7 · SHT31 / RGB / 串口 CSV',
      bom: copy(climate.bom),
      wires: climate.wires.map((row,i)=>i===4 ? [row[0],row[1],'上传、供电并接收 CSV 数据。板载 RGB 由 GPIO8 驱动，无需另接。'] : [...row]),
      steps: [
        ['先在桌面试接','沿用晾衣气象站的四根传感器线即可。拔掉 USB，核对 VIN 接 3V3、GND 共地、SDA 接 GPIO6、SCL 接 GPIO7。SHT31 模块须支持 3.3 V 并自带总线上拉。板载 RGB 接 GPIO8，保持这根排针空闲。'],
        ['选板与安装库',setup + ' 在库管理器安装 Adafruit SHT31 Library 2.2.2 和 Adafruit BusIO。USB-C 数据线插在板上标有 UART 的口。选 ESP32C6 Dev Module、Flash Size → 8MB、Partition Scheme → 8M with spiffs、USB CDC On Boot → Disabled，再选新出现的串口。'],
        ['设定演示区间','草图开头 RH_LOW、RH_HIGH 是相对湿度上下限，默认 35% 和 55% 仅为演示值。按你的器材说明调整，保持 0 ≤ 下限 < 上限 ≤ 100。本装置只监测和提示，不接管防潮箱的除湿或供电。'],
        ['上传并读灯','上传完整草图，打开 115200 串口监视器并按 RESET。程序每 2 秒读一组。35%～55% 含边界为绿，低于 35% 为蓝。超过 55% 先黄，连续高湿满 60 秒转红。恢复到区间内立即转绿。读取失败亮紫，程序会自动重试。'],
        ['布置测量点','先用空箱试验。把 SHT31 放在器材所在高度，通气孔朝向箱内空气，避开除湿口、干燥剂和主板热源。优先让主板留在箱外，线走原有穿线孔。没有合适孔位时先在开口收纳盒中演示，不要强行夹线、破坏密封或改装箱体。'],
        ['看一段开门记录','在读数稳定后短暂开门再关上，复制串口表头和数据到文本文件，保存为 drybox.csv，用表格软件按英文逗号分列。uptime_s 为开机秒数，t_C 和 rh_pct 为本次温湿度，min、max 为有效样本的最低和最高值。状态列中 WAIT 表示高湿观察，HIGH 表示持续高湿。'],
        ['分清三个计时值','high_run_s 为当前连续高湿秒数。high_sum_s、low_sum_s 分别累计高湿和低湿秒数，包含高湿等候亮红灯的时间。前后两个样本同属一种超限状态且间隔不超过 3 秒时才计入。ERROR 不更新极值，连续高湿计时清零。断电或复位后统计重置，需保留的记录请预先复制。']
      ],
      files: [{name:'DryBox.ino',code:String.raw`#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_SHT31.h>
#include <esp32-hal-rgb-led.h>
#include <math.h>

constexpr float RH_LOW = 35.0f, RH_HIGH = 55.0f;
constexpr uint32_t PERIOD_MS = 2000, RED_AFTER_MS = 60000;
constexpr uint8_t LED_DATA = 8;
static_assert(0 <= RH_LOW && RH_LOW < RH_HIGH && RH_HIGH <= 100,
              "Check RH_LOW and RH_HIGH");

Adafruit_SHT31 sensor;
bool connected = false, haveData = false, sampled = false;
float minT, maxT, minH, maxH;
uint32_t previousMS = 0;
uint64_t uptimeMS = 0, highRun = 0, highSum = 0, lowSum = 0;
int previousBand = 0;

bool readAir(float &t, float &rh) {
  if (!connected) connected = sensor.begin(0x44) || sensor.begin(0x45);
  if (!connected || !sensor.readBoth(&t, &rh) ||
      !isfinite(t) || !isfinite(rh) || rh < 0 || rh > 100) {
    connected = false;
    return false;
  }
  return true;
}

void recordSample(bool ok, float t, float rh, uint32_t dt) {
  // 1 代表高湿，-1 代表低湿，0 包括正常和无效样本。
  int band = !ok ? 0 : (rh > RH_HIGH ? 1 : (rh < RH_LOW ? -1 : 0));
  bool adjacent = dt <= 3000 && previousBand == band;
  if (band == 1 && adjacent) {
    highRun += dt;
    highSum += dt;
  } else {
    highRun = 0;
  }
  if (band == -1 && adjacent) lowSum += dt;
  previousBand = band;

  if (ok) {
    if (!haveData) {
      minT = maxT = t;
      minH = maxH = rh;
      haveData = true;
    }
    minT = fminf(minT, t);
    maxT = fmaxf(maxT, t);
    minH = fminf(minH, rh);
    maxH = fmaxf(maxH, rh);
  }

  const char *status;
  if (!ok) {
    rgbLedWrite(LED_DATA, 17, 0, 20);
    status = "ERROR";
  } else if (band < 0) {
    rgbLedWrite(LED_DATA, 0, 0, 22);
    status = "LOW";
  } else if (band == 0) {
    rgbLedWrite(LED_DATA, 0, 15, 0);
    status = "OK";
  } else if (highRun < RED_AFTER_MS) {
    rgbLedWrite(LED_DATA, 18, 12, 0);
    status = "WAIT";
  } else {
    rgbLedWrite(LED_DATA, 22, 0, 0);
    status = "HIGH";
  }

  Serial.printf("%llu,", (unsigned long long)(uptimeMS/1000));
  if (ok) Serial.printf("%.2f,%.2f,", t, rh);
  else Serial.print(",,");
  if (haveData) Serial.printf("%.2f,%.2f,%.2f,%.2f,", minT, maxT, minH, maxH);
  else Serial.print(",,,,");
  Serial.printf("%llu,%llu,%llu,%s\n",
                (unsigned long long)(highRun/1000),
                (unsigned long long)(highSum/1000),
                (unsigned long long)(lowSum/1000), status);
}

void setup() {
  Serial.begin(115200);
  Wire.begin(6, 7, 100000);
  delay(350);
  Serial.println("uptime_s,t_C,rh_pct,t_min,t_max,rh_min,rh_max,high_run_s,high_sum_s,low_sum_s,state");
}

void loop() {
  uint32_t now = millis();
  uint32_t dt = now - previousMS;  // 无符号减法跨越 millis 回绕
  if (sampled && dt < PERIOD_MS) { delay(10); return; }
  previousMS = now;
  uptimeMS += dt;
  float t = NAN, rh = NAN;
  bool ok = readAir(t, rh);
  recordSample(ok, t, rh, sampled ? dt : 0);
  sampled = true;
}`}],
      test: [
        '上电后应每 2 秒输出一行，共 11 列。首次有效读数的四个极值与当次温湿度相同，后续各列的最小值不升、最大值不降。',
        '无需给相机加湿。例如房间读数约 48%，可先把 RH_HIGH 暂改为 43，保留 RH_LOW 为 35。重新上传，观察 WAIT 黄灯约一分钟后变成 HIGH 红灯。high_run_s 应达到 60。',
        '若环境仍约 48%，把两个阈值暂改成 50、60，上传后应见 LOW 蓝灯。试验完成恢复自己的阈值。拔 USB 后断开传感器，再上电应为紫灯 ERROR。断电接回后重新验证。'
      ],
      fix: [
        ['一直紫灯或 CSV 只有空白读数','程序依次检查 0x44、0x45。检查供电和地线，核对 SDA、SCL 的丝印与 GPIO6、7，缩短跳线，确认模块确为 SHT31。错误期间留空当前读数，避免把读取失败记成 0%。'],
        ['湿度偏高却没有亮红灯','看 high_run_s 而非 high_sum_s。回到 55% 或以下、读取失败或采样中断都会终止本轮计时。显示值经过四舍五入，灯色按未取整的读数判断。'],
        ['串口有数据但没变色','确认是官方 ESP32-C6-DevKitC-1 v1.2，观察可寻址 RGB 灯而非电源指示灯。兼容板需要查对应原理图并修改 LED_DATA。'],
        ['数据与箱内表头差异明显','先把两个探头放到相同位置静置，等读数稳定再比较。避开主控发热、除湿口和直接气流，检查导线是否妨碍关门。']
      ],
      extra:'做两次开门时间相同的试验，在 CSV 中标出关门时刻，比较回到绿色区间所需的时间。每次记录开机秒数，跨复位的数据要分开处理。',
      sources: [
        ['乐鑫 · ESP32-C6-DevKitC-1 v1.2 排针与 RGB 灯','https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/esp32c6/esp32-c6-devkitc-1/user_guide.html'],
        ['乐鑫 · C6 的 GPIO8 定义','https://github.com/espressif/arduino-esp32/blob/3.3.7/variants/esp32c6/pins_arduino.h'],
        ['乐鑫 · rgbLedWrite 实现','https://github.com/espressif/arduino-esp32/blob/3.3.7/cores/esp32/esp32-hal-rgb-led.c'],
        ['Adafruit · SHT31 接线与地址','https://learn.adafruit.com/adafruit-sht31-d-temperature-and-humidity-sensor-breakout/pinouts'],
        ['Adafruit · SHT31 2.2.2 同步读取与错误处理','https://github.com/adafruit/Adafruit_SHT31/blob/2.2.2/Adafruit_SHT31.cpp']
      ]
    }
  });
})();
