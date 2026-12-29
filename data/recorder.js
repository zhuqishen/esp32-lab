// S3 同一套硬件，离线单段录音。先于采购标价脚本加载。
(() => {
  'use strict';
  const source=window.PROJECTS.s3;
  const core='https://github.com/espressif/arduino-esp32/blob/3.3.7/';
  window.PROJECTS.recorder={
    board:'s3',title:'离线 WAV 录音器',level:'进阶',time:'75 分钟',
    keywords:'录音笔 语音备忘录 录音机 本地录音 录音设备',
    stack:'Arduino-ESP32 3.3.7 · LittleFS · Python 3.10+',
    summary:'用实体按键记下最长 30 秒的灵感。红灯亮时录音，蓝灯亮后即可断电。下次接电脑，用 USB 线取回 WAV，全程无需联网。',
    bom:source.bom.map(row=>[...row]),
    wires:[
      ...source.wires.slice(0,6).map(row=>[...row]),
      ['GPIO7 · J1-7','常开按钮一端','另一端接公共地。内部上拉，按下接地。按一次开始，松开后再按一次停止。'],
      ['GPIO38 · 板载','RGB 状态灯','v1.1 已连好。绿灯待机、红灯录音、黄灯写入、蓝灯已保存、紫灯需检查。'],
      ['USB 转 UART · Micro-B','电脑 USB','烧录和导出都用转串口这一侧，使用支持数据传输的线。录音和写入时不要插拔或开关串口。']
    ],
    steps:[
      ['先约定录音范围','只在公开、所有参与者知情且同意时使用。说明录音用途、取回方式和保留时间，把按键及指示灯放在大家都能看到的位置。初次可只录自己拍手或数数。任何人撤回同意就停止录制，按约定清除相应文件。'],
      ['断电搭好电路','确认开发板是 ESP32-S3-DevKitC-1 v1.1，模组为 N16R8。拔掉电源再接线。INMP441 的 L/R 接地选左声道，SD 是数据线。100 kΩ 电阻跨接 SD 和公共地，已有等值下拉的模块可省略。让拾音孔朝外。'],
      ['准备电脑','解压示例包，在 OfflineRecorder 文件夹中确认有同名 .ino 草图和 read_wav.py。装好 Arduino IDE、乐鑫 esp32 板包 3.3.7 和 Python 3.10 或更高版本。在这个目录打开 PowerShell，执行 python -m pip install pyserial。下载工具和依赖后即可离线操作。'],
      ['设置板型和分区','先备份板上需要保留的文件。Arduino IDE 打开 OfflineRecorder.ino，选 ESP32S3 Dev Module。Flash Size 选 16MB，PSRAM 选 OPI PSRAM，USB CDC On Boot 选 Disabled，Erase All Flash Before Sketch Upload 选 Disabled。Partition Scheme 选 No OTA (2MB APP/2MB SPIFFS)。本例只使用前 4 MB 的布局，名为 spiffs 的数据分区交给 LittleFS 管理。不要随意换分区。'],
      ['上传并查询状态','用 Micro-B 数据线连接 USB 转 UART 口，选新增的串口并上传。松开按键，关闭串口监视器。执行 python -m serial.tools.list_ports 查看端口，下文的 COM5 换成实际值。执行 python read_wav.py COM5 status。绿灯 READY 可直接录音，蓝灯 SAVED 或 RECOVERED 先导出，紫灯看具体状态。'],
      ['仅首次使用时初始化','只有提示 UNMOUNTED，且确定该分区没有需要保留的数据时，才运行 python read_wav.py COM5 init。输入大写 FORMAT 并回车，将清空整个录音数据分区。挂载失败也可能是损坏或分区选错，有旧资料时先停止操作。看到 READY 再继续。'],
      ['按键录一小段','绿灯时按下再松开。红灯亮起后等半秒再说话，第二次按下立即停录，满 30 秒也会停。黄灯表示正在把内存里的音频写入临时文件，读回核对后才会改名为 /take.wav。等蓝灯再断电。红灯或黄灯期间不要复位、开串口或运行脚本，以免丢失本次录音。'],
      ['离线导出 WAV','若已断电，重新接 USB 转 UART，确认蓝灯。关闭占用这一端口的其他程序，执行 python read_wav.py COM5 get。脚本先等开发板复位完成，再接收数据并检查长度、CRC 和 WAV 格式。满 30 秒约需二十多秒传输。双击当前目录里的 take-日期-时间.wav 试听，板端原件保留。'],
      ['确认后再清空','板上只保留一段。蓝灯时再按按钮不会覆盖。确认已试听并妥善保存后，运行 python read_wav.py COM5 clear，输入大写 DELETE 并回车。只删除板上的正式录音和临时文件。等绿灯再录下一段。电脑副本需单独管理，录音文件未加密。']
    ],
    files:[
      {name:'OfflineRecorder.ino',code:String.raw`#include <Arduino.h>
#include <ESP_I2S.h>
#include <LittleFS.h>
#include <esp_partition.h>

// 仅供已向所有参与者说明、取得同意的现场使用。
constexpr int KEY_PIN = 7, LED_PIN = 38;
constexpr uint32_t SAMPLE_RATE = 16000, MAX_SAMPLES = 30 * SAMPLE_RATE, FRAMES_PER_READ = 128;
constexpr size_t AUDIO_CAPACITY = 44 + 2 * MAX_SAMPLES;
const char *FINAL_PATH = "/take.wav", *TEMP_PATH = "/take.part";
const char *state = "BOOT";
bool mounted = false;
uint8_t *audio = nullptr;
I2SClass mic;

void setState(const char *next, int r, int g, int b) {
  state = next;
  rgbLedWrite(LED_PIN, r, g, b);
  Serial.printf("REC %s\n", state);
}
void fault(const char *reason) { setState(reason, 28, 0, 36); }
bool isState(const char *name) { return strcmp(state, name) == 0; }

// 先看见一次稳定松手，才承认下一次按下。按住开机不会录音。
int rawKey = LOW, stableKey = LOW;
uint32_t changed = 0;
void waitRelease() {
  rawKey = stableKey = LOW;
  changed = millis();
}
bool pressed() {
  int level = digitalRead(KEY_PIN);
  if (level != rawKey) { rawKey = level; changed = millis(); }
  if (stableKey == rawKey || millis() - changed < 32) return false;
  stableKey = rawKey;
  return stableKey == LOW;
}

// WAV 的长度字段和 S3 的 PCM 样本均采用小端序。
void header(uint8_t *out, uint32_t bytes) {
  uint32_t riff = 36 + bytes, rate = SAMPLE_RATE, byteRate = SAMPLE_RATE * 2;
  uint32_t fmtSize = 16;
  uint16_t format = 1, channels = 1, align = 2, bits = 16;
  memcpy(out,      "RIFF", 4);     memcpy(out + 4,  &riff, 4);
  memcpy(out + 8,  "WAVEfmt ", 8); memcpy(out + 16, &fmtSize, 4);
  memcpy(out + 20, &format, 2);    memcpy(out + 22, &channels, 2);
  memcpy(out + 24, &rate, 4);      memcpy(out + 28, &byteRate, 4);
  memcpy(out + 32, &align, 2);     memcpy(out + 34, &bits, 2);
  memcpy(out + 36, "data", 4);     memcpy(out + 40, &bytes, 4);
}
bool completeWav(const char *path) {
  File f = LittleFS.open(path, FILE_READ);
  if (!f) return false;
  size_t n = f.size();
  if (n < 46 || n > AUDIO_CAPACITY || n % 2) return false;
  uint8_t actual[44], expected[44];
  header(expected, (uint32_t)(n - 44));
  return f.read(actual, 44) == 44 && memcmp(actual, expected, 44) == 0;
}

// 已存在的文件优先于新录音。即使掉电后只剩临时文件，也不自动清除。
void inspectStorage() {
  waitRelease();
  if (!mounted) { fault("UNMOUNTED"); return; }
  if (LittleFS.exists(FINAL_PATH)) {
    if (completeWav(FINAL_PATH)) setState("SAVED", 0, 0, 38);
    else fault("INCOMPLETE");
    return;
  }
  if (LittleFS.exists(TEMP_PATH)) {
    if (completeWav(TEMP_PATH)) setState("RECOVERED", 0, 0, 38);
    else fault("INCOMPLETE");
    return;
  }
  if (!audio) { fault("NO_PSRAM"); return; }
  if (LittleFS.totalBytes() < LittleFS.usedBytes() + AUDIO_CAPACITY + 65536) {
    fault("LOW_SPACE"); return;
  }
  setState("READY", 0, 25, 0);
}

bool commitAudio(size_t length) {
  if (!mounted || LittleFS.exists(FINAL_PATH) || LittleFS.exists(TEMP_PATH)) return false;
  File out = LittleFS.open(TEMP_PATH, FILE_WRITE);
  if (!out) return false;
  for (size_t pos = 0; pos < length; ) {
    size_t n = min((size_t)4096, length - pos);
    if (out.write(audio + pos, n) != n) { out.close(); return false; }
    pos += n;
    delay(1);
  }
  out.flush();
  out.close();
  File check = LittleFS.open(TEMP_PATH, FILE_READ);
  if (!check || check.size() != length) return false;
  uint8_t buf[512];
  for (size_t pos = 0; pos < length; ) {
    size_t n = min(sizeof(buf), length - pos);
    if (check.read(buf, n) != n || memcmp(audio + pos, buf, n) != 0) return false;
    pos += n;
  }
  check.close();
  return !LittleFS.exists(FINAL_PATH) && LittleFS.rename(TEMP_PATH, FINAL_PATH);
}

void recordOnce() {
  if (!isState("READY") || !audio || !mounted) return;
  if (LittleFS.exists(FINAL_PATH) || LittleFS.exists(TEMP_PATH)) {
    inspectStorage(); return;
  }
  // 红灯先亮，麦克风时钟随后启动。停止时先关闭 I2S。
  setState("RECORDING", 58, 0, 0);
  mic.setPins(4, 5, -1, 6);
  mic.setTimeout(350);
  if (!mic.begin(I2S_MODE_STD, SAMPLE_RATE, I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_STEREO)) {
    mic.end();
    fault("I2S_ERROR"); return;
  }
  int32_t frame[FRAMES_PER_READ * 2];
  int16_t *pcm = (int16_t *)(audio + 44);
  uint32_t samples = 0, started = millis();
  int warmup = 40;  // 40 × 128 帧，跳过启动时的 320 ms
  bool ok = true;
  while (samples < MAX_SAMPLES) {
    if (pressed()) break;
    if (millis() - started > 32000 ||
        mic.readBytes((char *)frame, sizeof(frame)) != sizeof(frame)) {
      ok = false; break;
    }
    if (warmup) { --warmup; continue; }
    for (unsigned i = 0; i < FRAMES_PER_READ && samples < MAX_SAMPLES; ++i) {
      int32_t v = frame[2 * i] >> 13;  // L/R 接地，只取左声道
      pcm[samples++] = (int16_t)constrain(v, -32768, 32767);
    }
  }
  if (!mic.end()) {
    Serial.println("REC I2S_ERROR");
    ESP.restart();  // 无法关闭采集外设时立即复位，复位后仅待机
    return;
  }
  if (!ok) { fault("READ_ERROR"); return; }
  if (!samples) { inspectStorage(); return; }
  setState("SAVING", 36, 20, 0);
  header(audio, samples * 2);
  if (!commitAudio(44 + samples * 2)) { fault("WRITE_ERROR"); return; }
  inspectStorage();
}

// 与 Python 的 zlib.crc32 使用相同的 CRC-32，核对串口传输。
uint32_t updateCrc(uint32_t crc, const uint8_t *buf, size_t n) {
  while (n--) {
    crc ^= *buf++;
    for (int i = 0; i < 8; ++i)
      crc = (crc >> 1) ^ ((crc & 1) ? 0xEDB88320UL : 0);
  }
  return crc;
}
void sendWav() {
  const char *path = isState("SAVED") ? FINAL_PATH : TEMP_PATH;
  if (!completeWav(path)) { fault("INCOMPLETE"); return; }
  File f = LittleFS.open(path, FILE_READ);
  if (!f) { fault("READ_ERROR"); return; }
  size_t left = f.size();
  uint32_t crc = 0xffffffffUL;
  Serial.printf("REC WAV %u\n", (unsigned)left);
  uint8_t chunk[512];
  while (left) {
    size_t n = min(left, sizeof(chunk));
    if (f.read(chunk, n) != n || Serial.write(chunk, n) != n) return;
    crc = updateCrc(crc, chunk, n);
    left -= n;
    delay(1);
  }
  Serial.printf("REC CRC %08lX\n", (unsigned long)(~crc));
  Serial.flush();
}

void command(const String &cmd) {
  if (cmd == "INIT FORMAT" && isState("UNMOUNTED")) {
    // 只有未挂载且用户明确确认，才允许首次格式化数据分区。
    if (!LittleFS.format()) { fault("FORMAT_ERROR"); return; }
    mounted = LittleFS.begin(false);
    inspectStorage();
  } else if (cmd == "CLEAR DELETE" && mounted &&
             (isState("SAVED") || isState("RECOVERED") || isState("INCOMPLETE"))) {
    if (LittleFS.exists(FINAL_PATH) && !LittleFS.remove(FINAL_PATH)) {
      fault("DELETE_ERROR"); return;
    }
    if (LittleFS.exists(TEMP_PATH) && !LittleFS.remove(TEMP_PATH)) {
      fault("DELETE_ERROR"); return;
    }
    inspectStorage();
  } else if (cmd == "GET" && (isState("SAVED") || isState("RECOVERED"))) {
    sendWav();
  } else {
    Serial.printf("REC %s\n", state);  // STATUS 或不适用的命令，只报告状态
  }
}

void setup() {
  pinMode(KEY_PIN, INPUT_PULLUP);
  Serial.begin(460800);
  // Arduino-ESP32 3.3.7 的 No OTA (2MB APP/2MB SPIFFS) 布局。
  const esp_partition_t *p = esp_partition_find_first(
    ESP_PARTITION_TYPE_DATA, ESP_PARTITION_SUBTYPE_DATA_SPIFFS, "spiffs");
  if (!p || p->address != 0x210000 || p->size != 0x1e0000) {
    fault("PARTITION_ERROR"); return;
  }
  if (psramFound()) audio = (uint8_t *)ps_malloc(AUDIO_CAPACITY);
  mounted = LittleFS.begin(false);
  inspectStorage();
}
void loop() {
  // 仅物理按钮可以启动录音。串口只有状态、读取和确认后的清理命令。
  if (pressed() && isState("READY")) {
    recordOnce();
    while (Serial.available()) Serial.read();
  } else if (Serial.available()) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();
    command(cmd);
  }
  delay(4);
}
`},
      {name:'read_wav.py',code:String.raw`"""把单段录音从 ESP32-S3 读回本机。读取、校验都不会清空板子。"""
import argparse
from datetime import datetime
import io
from pathlib import Path
import time
import wave
import zlib

import serial


def reply(port, seconds=6):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        line = port.readline(160)
        if line.startswith(b"REC ") and line.endswith(b"\n"):
            return line[4:].strip().decode("ascii")
    raise TimeoutError("没有收到有效回复，请检查端口、波特率和灯色。")


def ask(port, text, seconds=6):
    port.write((text + "\n").encode("ascii"))
    port.flush()
    return reply(port, seconds)


def fetch(port):
    message = ask(port, "GET")
    if not message.startswith("WAV "):
        raise ValueError("开发板未能发送 WAV，当前状态为 " + message)
    length = int(message[4:])
    if not 46 <= length <= 960044 or length % 2:
        raise ValueError("长度异常，未保存。")
    data = bytearray()
    while len(data) < length:
        block = port.read(min(8192, length - len(data)))
        if not block:
            raise TimeoutError("录音传输中断。等蓝灯稳定后重试。")
        data.extend(block)
    if reply(port) != f"CRC {zlib.crc32(data):08X}":
        raise ValueError("串口校验失败，请换一根数据线再导出。")
    with wave.open(io.BytesIO(data), "rb") as wav:
        fmt = (wav.getnchannels(), wav.getsampwidth(), wav.getframerate())
        frames = wav.getnframes()
        if fmt != (1, 2, 16000) or frames * 2 + 44 != length:
            raise ValueError("WAV 头与录音参数不符。")
        if len(wav.readframes(frames)) != 2 * frames:
            raise ValueError("WAV 音频不完整。")
    return data, frames / 16000


def run(port, action):
    state = ask(port, "STATUS")
    print("开发板状态", state)
    if action == "status":
        return
    if action == "get":
        if state not in ("SAVED", "RECOVERED"):
            raise ValueError("没有可导出的完整录音。")
        data, seconds = fetch(port)
        path = Path(datetime.now().strftime("take-%Y%m%d-%H%M%S-%f.wav"))
        with path.open("xb") as out:
            out.write(data)
        print(f"已校验并保存 {seconds:.2f} 秒录音", path.resolve())
        print("板端文件仍在。请先播放确认，再决定是否清空。")
        return
    if action == "init":
        if state != "UNMOUNTED":
            raise ValueError("仅在未挂载时允许初始化。")
        print("挂载失败也可能是分区错误或存储损坏。若可能有旧文件，请停止并先备份。")
        if input("确认格式化整个录音数据分区，请输入 FORMAT > ") != "FORMAT":
            print("已取消，未写入。")
            return
        result = ask(port, "INIT FORMAT", 60)
    elif action == "clear":
        if state not in ("SAVED", "RECOVERED", "INCOMPLETE"):
            raise ValueError("当前状态不允许清除录音。")
        if input("确认删除板端正式录音和临时文件，请输入 DELETE > ") != "DELETE":
            print("已取消，文件保留。")
            return
        result = ask(port, "CLEAR DELETE", 15)
    else:
        raise ValueError("未知操作。")
    print("操作后的状态", result)
    if result != "READY":
        raise ValueError("未进入待机状态。请参考教程排查。")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("port", help="例如 COM5 或 /dev/ttyUSB0")
    parser.add_argument("action", choices=("status", "get", "clear", "init"))
    args = parser.parse_args()
    # 先设置控制线再开串口。个别驱动仍可能触发复位，只在停录后运行。
    port = serial.Serial(port=None, baudrate=460800, timeout=2, write_timeout=3)
    port.dtr = False
    port.rts = False
    port.port = args.port
    try:
        port.open()
        time.sleep(2)
        port.reset_input_buffer()
        run(port, args.action)
    finally:
        port.close()


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, EOFError, wave.Error, serial.SerialException) as error:
        raise SystemExit(f"操作未完成。{error}")
`}
    ],
    test:[
      '按住按钮再上电，松手后保持待机。执行 status 只查状态，未按实体键时不会自动录音。',
      '绿灯时按一次，红灯常亮。等半秒数一到五，再按一次。黄灯可能只亮片刻，蓝灯时重启仍能导出。',
      '取回的 WAV 应为 16 kHz、单声道、16 位 PCM。每秒 32,000 字节，满 30 秒连同 44 字节文件头共 960,044 字节。',
      '蓝灯再按按钮不会改写原件。运行 clear 时直接回车应保留录音。输入 DELETE 确认后应恢复绿灯，旧的电脑副本仍可播放。'
    ],
    fix:[
      ['串口打不开或没有回复','退出 Arduino 串口监视器和绘图器。确认使用 UART 口，USB CDC On Boot 已禁用。脚本与草图都是 460800 波特。部分驱动开关串口会触发复位，等蓝灯再重试。若提示找不到 serial，请在同一 Python 环境安装 pyserial。'],
      ['紫灯，PARTITION_ERROR 或 NO_PSRAM','按步骤检查板型、No OTA 分区和 OPI PSRAM。重新烧录前先备份。程序不允许在错误分区上初始化。若已有完整文件，即使分配录音内存失败仍可先导出。'],
      ['UNMOUNTED、FORMAT_ERROR 或 LOW_SPACE','挂载失败不会自动格式化。仅新分区且无须保留内容时才用 init。空间不足需先备份并处理其他文件。clear 只删除本项目的两个录音文件，不能释放其他文件占用的空间。'],
      ['断电后出现 RECOVERED 或 INCOMPLETE','RECOVERED 表示临时文件的头和长度相符，可先用 get 取回并试听。INCOMPLETE 表示文件不完整，脚本拒绝导出。需要尝试恢复时不要清空。确定放弃这段后才使用 clear。录音期间掉电会丢失尚在 PSRAM 里的片段。'],
      ['I2S_ERROR、READ_ERROR 或录音无声','复位前先确认当前没有录音或写入。核对 GPIO4 接 SCK、5 接 WS、6 接 SD，L/R 接地。若声音削顶，把草图的右移 13 改为右移 15，降低增益。重刷前先导出。'],
      ['WRITE_ERROR、DELETE_ERROR 或传输校验失败','不要重复格式化。稳定供电后复位，再查 status。若是蓝灯，换数据线重新 get。若持续出现写入错误，停止写入，优先备份原文件。']
    ],
    extra:'录下自己敲出的两组节奏，用电脑的音频编辑器读出波形和间隔。想限制时长可将 MAX_SAMPLES 中的 30 调小，导出脚本仍接受更短的片段。',
    sources:[
      ['乐鑫 · S3 v1.1 接口和状态灯','https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html'],
      ['TDK · INMP441 声道和数据线下拉','https://invensense.tdk.com/wp-content/uploads/2015/02/INMP441.pdf'],
      ['乐鑫 · Arduino I²S 读取与停止',core+'libraries/ESP_I2S/src/ESP_I2S.cpp'],
      ['乐鑫 · Arduino 分区菜单',core+'boards.txt'],
      ['乐鑫 · No OTA 分区表',core+'tools/partitions/no_ota.csv'],
      ['乐鑫 · LittleFS 挂载与格式化',core+'libraries/LittleFS/src/LittleFS.cpp'],
      ['littlefs · 文件关闭与原子重命名','https://github.com/littlefs-project/littlefs#readme'],
      ['pySerial · 串口与控制线','https://pyserial.readthedocs.io/en/latest/pyserial_api.html'],
      ['Python · WAV 文件','https://docs.python.org/zh-cn/3/library/wave.html']
    ]
  };
})();
