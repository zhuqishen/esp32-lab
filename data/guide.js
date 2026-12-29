window.GUIDE=[
 {id:'first',title:'认识开发板',blocks:[
 '第一次动手建议选 ESP32-C3-DevKitM-1 做桌宠，或用 ESP32-DevKitC V4 做晚安灯。准备录音时再选带 8 MB PSRAM 的 S3。先把一个项目做通，再根据接口和内存换板。',
 {title:'从外到内找型号'},
 {rows:[['开发板','手上整块带 USB 插口、按钮和排针的电路板。翻到背面找 DevKitC、DevKitM 和版本号。USB 口类型和每排针数也能帮助辨认。'],['模组','金属屏蔽罩上印着 WROOM、MINI 等字样。模组包含芯片、晶振、存储器和天线或天线座。比如 N16R8 一般表示 16 MB Flash 和 8 MB PSRAM，具体查该模组订购表。'],['芯片','真正执行程序的器件。芯片规格书列出的是封装管脚，开发板只引出其中一部分。芯片有某个 GPIO，不代表板上能直接接线。']]},
 '打开芯片图鉴，先看组件图，找到 BOOT、RST 或 EN、USB 转串口和天线。天线附近尽量留空，金属外壳会影响无线信号。',
 {title:'解读第一个针位'},
 '以 S3-DevKitC-1 v1.1 为例。正面 USB 朝下，J1 在左。J1-8 表示左侧第 8 个位置，丝印是 15，程序应写 GPIO15。在引脚页搜 GPIO15 可以看到它还可复用为 ADC2_CH4。接线时先看物理位置，编程时看 GPIO 号。',
 {wires:[['J1 第 8 脚','丝印 15'],['程序编号 15','GPIO15']]},
 {title:'买齐最少工具'},
 ['带排针的开发板和能传数据的 USB 线。优先选板子已经焊好排针的套装。','小面包板、母对公跳线、母对母跳线、330 Ω 电阻、普通红色 LED 和两脚按钮。开发板太宽时放在面包板旁边。','有条件再准备万用表。断电用通断档找相通的孔，带电量直流电压时黑表笔接 GND、红表笔碰测试点。']
 ]},
 {id:'setup',title:'环境与烧录',blocks:[
 '用项目页标明的环境。文件是 .ino 时选 Arduino IDE，包含 CMakeLists.txt 和 main 文件夹时选 ESP-IDF。同一个 COM 口同一时间只给一个程序使用。',
 {title:'Arduino IDE 2 · 首次上传'},
 '安装 Arduino IDE 2。在文件 → 首选项 → 其他开发板管理器地址中添加下面的稳定版地址。打开左侧开发板管理器，搜索 esp32，选择 Espressif Systems 发布的 3.3.7。中国大陆下载不畅时改用下方国内源，按官方说明选带 -cn 后缀的对应版本。两个地址选一个。',
 {name:'稳定版地址.txt',code:'https://espressif.github.io/arduino-esp32/package_esp32_index.json'},
 {name:'国内镜像地址.txt',code:'https://git.espressif.com.cn/espressif/arduino-esp32/raw/branch/gh-pages/package_esp32_index_cn.json'},
 '先拔板查看 Windows 设备管理器的「端口」，再用数据线连接 USB 转 UART 口，新增的 COM 号就是候选端口。没有端口时先换线，再按转串口芯片型号安装原厂驱动。原生 USB 与 UART 口在电脑上可能显示为不同设备。',
 '工具 → 开发板里选与芯片一致的目标。例如经典款用 ESP32 Dev Module，C3 用 ESP32C3 Dev Module，S3 用 ESP32S3 Dev Module。使用板载串口桥时，若有 USB CDC On Boot 选项，先设为 Disabled。按项目要求核对 Flash、PSRAM 和库。将下方程序粘贴到新草图，点验证，再点上传。',
 {name:'HelloBoard.ino',code:String.raw`void setup() {
  Serial.begin(115200);
}
void loop() {
  Serial.printf("%s  |  %lu ms  |  heap: %u bytes\n",
      ESP.getChipModel(), millis(), ESP.getFreeHeap());
  delay(1000);
}`},
 '上传完打开串口监视器，选 115200，按 RST。每秒应该出现芯片型号、开机毫秒数和剩余堆内存。将 1000 改为 250 再烧一次，输出频率应提高四倍。',
 {title:'ESP-IDF · 用官方工程检查工具链'},
 '用乐鑫安装管理器 EIM 选择项目指定版本和芯片目标，打开该版本的 ESP-IDF PowerShell。选择一个可写的英文空目录。下方例子针对 ESP32-C6，把 esp32c6 和 COM5 换成对应的芯片与串口。变更目标会重置项目配置，先在新的示例副本中操作。',
 {name:'hello.ps1',code:String.raw`idf.py --version
idf.py --list-targets
Copy-Item -Recurse "$env:IDF_PATH\examples\get-started\hello_world" .\hello_lab
Set-Location .\hello_lab
idf.py set-target esp32c6
idf.py build
idf.py -p COM5 flash monitor`},
 '看到 Hello world! 和芯片信息即表示编译、烧录、串口都正常。按 Ctrl+] 退出监视器。下载本站的多文件项目时，按每个代码框标题建立目录。例如 main/CMakeLists.txt 要放在 main 子目录；下载文件名中的下划线需要还原为目录分隔符。标注 PowerShell 的片段逐行在终端执行。',
 {sources:[['获取 Arduino IDE','https://www.arduino.cc/en/software/'],['乐鑫 · Arduino 板包安装','https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html'],['下载 ESP-IDF 安装管理器','https://dl.espressif.com/dl/eim/'],['乐鑫 · Windows 构建与烧录','https://docs.espressif.com/projects/esp-idf/en/stable/esp32/get-started/windows-start-project.html']]}
 ]},

 {id:'gpio',title:'第一次接线',blocks:[
 '准备一块 ESP32-DevKitC V4（WROOM-32E），一颗红色 LED、330 Ω 电阻和按钮。以下编号专用于这块板。换板请先查引脚图，选择可输出的空闲 GPIO 和带上拉能力的输入脚。',
 {title:'先认识面包板'},
 '常见面包板中间有凹槽，凹槽同一侧横向五孔相通，跨槽两组不通。长电源轨有时中间断开。把 LED 两脚插在不同排，电阻的一脚和 LED 长脚在同排。断开 USB 后按下图逐条跳线。',
 {wires:[['GPIO23','330 Ω 电阻'],['电阻另一端','LED 长脚 +'],['LED 短脚 −','GND'],['GPIO18','按钮一端'],['按钮另一端','GND']]},
 'GPIO 高电平约 3.3 V。以红灯压降 2 V 为例，电流约 (3.3 − 2) / 330 ≈ 3.9 mA。直接接灯可能损坏器件。GPIO 只能传低压信号，电机、灯带需要合适的驱动和电源。',
 {name:'ButtonLed.ino',code:String.raw`const int KEY = 18, LAMP = 23;
void setup() {
  pinMode(KEY, INPUT_PULLUP);
  pinMode(LAMP, OUTPUT);
  Serial.begin(115200);
}
void loop() {
  bool pressed = digitalRead(KEY) == LOW;
  digitalWrite(LAMP, pressed ? HIGH : LOW);
  Serial.println(pressed ? "DOWN" : "UP");
  delay(50);
}`},
 '按住按钮，串口显示 DOWN，灯亮。松开按钮，内部上拉把输入拉回高电平，显示 UP，灯灭。若串口正常而灯不亮，先检查正负极和面包板分组。若始终 DOWN，先拔 GPIO18 的线排除短接。',
 {title:'如何判断一根针能否使用'},
 ['先排除供电、地、使能和无连接针位。没有标注 5 V 容忍能力的 GPIO 一律按 3.3 V 接。','避开 Flash、PSRAM、启动采样脚和当前使用的 USB、调试串口。输入专用脚不能点灯。','确认同一引脚没有被项目的另一个外设使用。模拟传感器还要核对 ADC 通道、衰减和最大输入电压。'],
 {sources:[['乐鑫 · GPIO 编程','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html'],['经典款开发板指南','https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/esp32/esp32-devkitc/user_guide.html']]}
 ]},
 {id:'bus',title:'通信与传感器',blocks:[
 '接外设前，查清楚谁提供电源、谁发时钟、谁发数据。信号缩写描述的是设备本身的角色。下图只画信号线，实际还要提供合适的电源和公共地。',
 {title:'I²C · 小屏与温湿度传感器'},
 {wires:[['主控 SDA','模块 SDA'],['主控 SCL','模块 SCL']]},
 '两条信号线上拉到 3.3 V。可共享两根线，但不同设备要有不同地址。运行下面的程序找设备，示例针对 C3-DevKitM-1，其他型号替换 Wire.begin 的两个参数。扫描结果为十六进制，常见 OLED 地址为 0x3C。',
 {name:'ScanI2C.ino',code:String.raw`#include <Wire.h>
void setup() {
  Serial.begin(115200);
  Wire.begin(4, 5, 100000);
}
void loop() {
  int count = 0;
  for (int addr = 8; addr < 120; ++addr) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.printf("Found 0x%02X\n", addr);
      ++count;
    }
  }
  Serial.printf("%d devices\n", count);
  delay(3000);
}`},
 {title:'SPI · 彩屏和存储卡'},
 {wires:[['SCLK','SCK'],['MOSI','DIN / SDI'],['MISO','DOUT / SDO'],['CS','CS / SS']]},
 '主控发出的数据进入模块 DIN。只写屏可能不用 MISO。多设备共享时钟和数据线时，每个设备单独分配 CS。彩屏还可能需要 DC、RST 和背光控制。先用短线和较低频率排除波形问题。',
 {title:'UART · 串口设备'},
 {wires:[['TX 发送','RX 接收'],['RX 接收','TX 发送'],['GND','GND']]},
 '双方设置相同的波特率和帧格式，例如 115200、8 数据位、无校验、1 停止位。选 3.3 V TTL 设备。不要把 RS-232 电平直接接到 GPIO。调试输出占用串口时给外设另选一组 UART。',
 {title:'I²S · 数字音频'},
 {wires:[['BCLK 位时钟','SCK'],['WS 字选择','LRCLK'],['DIN 输入','麦克风 SD 输出']]},
 'I²S 传输连续的数字音频样本，和按地址访问的 I²C 用途不同。先确定采样率、每个时隙的位宽和左右声道，再对齐程序参数。用一个已知时长的 WAV 验证录音是否快慢正常。',
 {title:'ADC 与 PWM'},
 'ADC 把电压变成数字，优先选 ADC1，先读原始值再做校准。PWM 通过改变一段时间内高电平占比来调亮度。万用表显示的平均值变化并不意味着高电平峰值变低。',
 {sources:[['乐鑫 · I²C','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/i2c.html'],['乐鑫 · I²S','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/i2s.html'],['乐鑫 · ADC','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html']]}
 ]},

 {id:'debug',title:'排错与落地',blocks:[
 {title:'按症状逐项检查'},
 {rows:[['没有 COM 口','先拔外设，只留板和一根确认可传数据的 USB 线。直连电脑，再查设备管理器和板载 USB 桥型号。'],['停在 Connecting','确认端口未被占用。常见 DevKit 可以按住 BOOT，按一下 EN 或 RST 再松开，开始写入后松开 BOOT。若仍不行，先看该板指南，尝试把上传速率降至 115200。'],['乱码或没输出','核对 Serial.begin 与监视器速率、USB 口和 USB CDC 配置。按一次 RST 再观察。'],['反复重启','先保留串口日志首条错误。若有 brownout 提示，先断开功耗较大的外设，换可靠线材及电源。不要以关闭欠压保护来掩盖问题。'],['传感器偶发失联','核对共地和电平，缩短数据线，降低总线速度。I²C 设备逐个接入，记录每次扫描地址。'],['连不上路由器','先确认芯片带 Wi-Fi，多数型号只能接 2.4 GHz。检查密码、信号、访客隔离以及 DHCP，先打印本机 IP，再测试服务端。']]},
 {title:'从面包板到长期运行'},
 ['先保存一份能编译的工程，记录板子版本、依赖库版本和实际使用的 GPIO。每次只增加一个外设。','拔掉电脑改用预定 USB 电源，连续断电重启五次。记录开机耗时，尝试路由器断线再恢复，检查能否自动恢复功能。','让项目运行一晚，记录剩余内存和错误次数。需要持续联网的程序要有超时、重连和离线状态。','安装到外壳前做绝缘和线材固定，留出天线净空、通风和按键位置。家居实验先控制低压 LED，涉及市电用成品隔离设备。']
 ]},
 {id:'sources',title:'资料来源与范围',blocks:[
 '本手册面向使用开发板和跳线的学习者。以 11 款代表板为主，经典款及 S2、S3、S31、C2、C3、C5、C6、C61、H2、P4 各选一款。其他系列在图鉴末尾附资料入口。',
 '开发板实物图、器件标注图和排针表依据乐鑫官方用户指南整理，详见各型号的「参考资料」。同一套件的示意照片可能沿用早期版本。P4 和 S31 只展开主扩展口，摄像头、排线座、模组焊盘、芯片封装与其他板型请查对应的规格书和原理图。',
 '项目预算采用 2026 年 12 月 29 日淘宝和天猫的商品标价，按整包数量计算。未核实的选款标为参考价，P4 屏幕和附件另询价。库存、促销和运费以结算页为准。教程按公开资料、源码与接口定义整理，未逐板实物烧录。收藏、已购材料和进度只保存在本浏览器，清除站点数据后会消失。',
 {sources:[['乐鑫 · 芯片目录','https://www.espressif.com/zh-hans/products/socs'],['乐鑫 · 开发板与样品价','https://www.espressif.com/zh-hans/products/devkits'],['乐鑫 · 开发板文档仓库','https://github.com/espressif/esp-dev-kits'],['GitHub · ESP-IDF 示例','https://github.com/espressif/esp-idf/tree/master/examples'],['GitHub · Arduino-ESP32','https://github.com/espressif/arduino-esp32']]}
 ]}
]
