// 主频与 GPIO 数量按系列上限列出，接线以对应开发板和硬件版本为准。
(() => {
  const kits = 'https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/';
  const pdf = 'https://documentation.espressif.com/';
  const refs = (soc, board, version = '') => [
    [soc.toUpperCase() + ' 技术规格书' + (['esp32-s31', 'esp32-p4'].includes(soc) ? '（预发布）' : ''), pdf + soc + '_datasheet_cn.pdf'],
    [board + ' 用户指南', kits + (soc === 'esp8684' ? 'esp32c2' : soc.replace('-', '')) + '/' + board.toLowerCase() + '/user_guide' + version + '.html']
  ];
  const i2c = (sda, scl, tip) => ['I²C', 'SDA 接 GPIO' + sda + '，SCL 接 GPIO' + scl + '，两端共地。若模块没有上拉，可先给两线各接一个 4.7 kΩ 电阻到 3.3 V。' + tip];
  const spi = (clk, mosi, miso, cs, tip) => ['SPI', '主机 SCLK、MOSI、MISO、CS 依次用 GPIO' + [clk, mosi, miso, cs].join('、') + '。MOSI 接外设数据输入，MISO 接数据输出，两端共地。' + tip];

  window.CHIPS = {
    esp32: {
      name: 'ESP32', tag: '通用入门',
      description: '可同时学习 Wi-Fi、经典蓝牙和低功耗蓝牙，适合做蓝牙串口、传感器采集和无线控制。',
      cpu: '双核 Xtensa LX6 · 240 MHz', wifi: '2.4 GHz · Wi-Fi 4', bt: '经典蓝牙 + BLE 4.2', ram: '520 KB SRAM', gpio: '最多 34 个',
      features: ['经典蓝牙', '双路 DAC', '电容触摸'],
      intro: [
        '这里用 ESP32-DevKitC V4 上的 WROOM-32E 模组。双核处理器能把传感器采样与网络通信分开调度。入门时可先用串口观察采样间隔，再开启 Wi-Fi，比较联网前后的时间波动。',
        '经典蓝牙支持串口配置文件 SPP 和音频传输，低功耗蓝牙则常用 GATT 特征值交换数据。先确认手机端或上位机使用哪种协议，再选示例。只支持 BLE 的型号无法直接运行经典蓝牙串口程序。',
        '官方 32E 板配有 4 MB Flash，无额外 PSRAM。Flash 存放固件和文件，运行时缓冲区主要占用 SRAM。换用有 PSRAM 的 WROVER 板时，要同时调整内存配置和引脚分配。'
      ],
      cautions: [
        'GPIO0、2、5、12、15 在复位时参与启动配置。尤其避免外设把 GPIO12 拉高，否则可能将 Flash 供电切换到 1.8 V，导致无法启动。',
        'GPIO6～11 已连接 Flash。即使排针标有 CLK、D0～D3 或 CMD，也不要接普通外设。',
        '本板引出的 GPIO34、35、36、39 只能输入，且没有内部上下拉。接按键时要加外部上拉或下拉电阻。',
        'GPIO1、3 连接下载串口。WROOM-32E 可用 GPIO16、17 接第二路设备，换成 WROVER 后要给内部存储留出这两脚。'
      ],
      interfaces: [
        i2c(21, 22, '先扫描地址，再接入温湿度计或 OLED。'),
        spi(18, 23, 19, 27, '这里另选 GPIO27 作片选，避开启动配置脚 GPIO5。'),
        ['UART2', 'GPIO17 作 TX，接对端 RX。GPIO16 作 RX，接对端 TX。两端按 3.3 V 电平共地并设置相同波特率。'],
        ['ADC / DAC', '联网采样优先用 GPIO34（ADC1_CH6），ADC2 与 Wi-Fi 冲突。GPIO25、26 可输出两路 8 位模拟电压，测试时接高阻输入。']
      ],
      sources: [...refs('esp32', 'ESP32-DevKitC'), ['ADC 与硬件设计指南', 'https://docs.espressif.com/projects/esp-hardware-design-guidelines/zh_CN/latest/esp32/schematic-checklist.html']]
    },
    s2: {
      name: 'ESP32-S2', tag: '有线交互',
      description: '用原生 USB 制作键盘、控制器或数据采集器，也能通过 Wi-Fi 联网。芯片不含蓝牙。',
      cpu: '单核 Xtensa LX7 · 240 MHz', wifi: '2.4 GHz · Wi-Fi 4', bt: '无', ram: '320 KB SRAM', gpio: '最多 43 个',
      features: ['USB OTG', '双路 DAC', '触摸感应'],
      intro: [
        '单核 LX7 负责应用和联网，超低功耗协处理器可在主核休眠期间执行简单采集任务。做有线控制面板时，可把按键或触摸输入转换成 USB HID 报告，再通过 Wi-Fi 修改面板配置。',
        'DevKitC-1 上有两个不同用途的 USB 口。首次烧录建议使用 USB 转 UART 口，测试键盘、鼠标或虚拟串口功能时，把数据线接到标有 USB 的原生接口。保留转串口连接，便于 USB 程序出错时查看日志。',
        'N8R2 版采用 ESP32-S2-SOLO-2，提供 8 MB Flash 和 2 MB PSRAM。旧板可能采用不同模组。需要手机蓝牙配网时，可考虑同时带原生 USB 与 BLE 的 S3。'
      ],
      cautions: [
        'GPIO0、45、46 参与启动配置。GPIO46 只能输入，下载固件时不要把它拉高。GPIO45 涉及存储器供电选择。',
        'GPIO19、20 分别连接 USB D−、D+，使用原生 USB 时保留。GPIO43、44 连接 UART0，烧录调试时避免外设驱动。',
        'GPIO18 同时接可寻址 RGB 灯和 DAC2。测试模拟输出优先选 GPIO17 的 DAC1，避免板载灯影响信号。'
      ],
      interfaces: [
        i2c(8, 9, '用 100 kHz 起步，先读一个传感器的标识寄存器。'),
        spi(12, 11, 13, 10, '仅写入的 SPI 屏可以省去 MISO，另选 GPIO14 接数据与命令选择脚。'),
        ['USB HID', '使用板载原生接口，无需另接 D−、D+。先让程序在电脑上枚举成 HID 设备，再用按键触发单次上报。'],
        ['触摸 / ADC', 'GPIO4 可在 TOUCH4 与 ADC1_CH3 之间选择。做触摸实验先记录空闲和触摸时的原始值，再从两组读数之间选阈值。']
      ],
      sources: refs('esp32-s2', 'ESP32-S2-DevKitC-1')
    },
    s3: {
      name: 'ESP32-S3', tag: '视觉与语音',
      description: '双核处理器配合向量指令和可选 PSRAM，适合摄像头预览、语音唤醒、彩屏与 USB 外设。',
      cpu: '双核 Xtensa LX7 · 240 MHz', wifi: '2.4 GHz · Wi-Fi 4', bt: 'BLE 5', ram: '512 KB SRAM', gpio: '最多 45 个',
      features: ['向量指令', 'LCD / 摄像头', 'USB OTG'],
      intro: [
        '两颗 LX7 主核支持 128 位向量运算。使用优化过的信号处理或推理库，可以加快滤波和小模型计算。适合用 I²S 麦克风采样、在本地识别关键词，再用 Wi-Fi 上报结果。',
        '图像项目先估算缓冲区。320 × 240 的 RGB565 画面每帧占 153,600 字节，双缓冲要 300 KiB，还要给网络、任务栈和驱动留空间。DevKitC-1 的 N16R8 版配 16 MB Flash 和 8 MB PSRAM，适合存放帧数据。',
        '芯片支持 BLE，不支持经典蓝牙 SPP。板上原生 USB 默认可用于下载与调试，切换到 USB OTG 后，建议通过另一个 USB 转串口接口看日志。'
      ],
      cautions: [
        'GPIO0、3、45、46 在复位时参与启动配置。外设上电时应保持高阻，尤其避免改变 GPIO45 的存储器供电选择。',
        'WROOM-2 或使用八线 Flash / PSRAM 的 WROOM-1、1U 会占用 GPIO35～37。N16R8 板请直接避开这三脚。',
        'DevKitC-1 v1.1 的可寻址 RGB 灯接 GPIO38，首版接 GPIO48。运行灯效示例前先核对板号。',
        '原生 USB 使用 GPIO19、20，UART0 使用 GPIO43、44。此板在 USB 主机模式下需要为外接设备另供 5 V。'
      ],
      interfaces: [
        i2c(8, 9, '用触摸屏时先确认触控芯片的地址和中断脚。'),
        spi(12, 11, 13, 10, '连接彩屏时先刷单色测试图，检查色序和旋转方向。'),
        ['I²S', '以常见的三线数字麦克风为例，GPIO4 输出 BCLK，GPIO5 输出 WS，GPIO6 接麦克风数据输出。通道选择要与麦克风 L/R 接法一致。'],
        ['ADC', 'GPIO1 对应 ADC1_CH0。先选择能覆盖输入电压的衰减档，再用校准接口将读数转成毫伏。']
      ],
      sources: refs('esp32-s3', 'ESP32-S3-DevKitC-1', '_v1.1')
    },
    c2: {
      name: 'ESP32-C2', tag: '小型联网',
      description: '以 ESP8684 为例，用少量引脚实现按键、灯控和温湿度上报，适合练习内存与功耗管理。',
      cpu: '单核 RISC-V · 120 MHz', wifi: '2.4 GHz · Wi-Fi 4', bt: 'BLE 5', ram: '272 KB SRAM', gpio: '最多 14 个',
      features: ['封装内 Flash', '小型模组', '低功耗蓝牙'],
      intro: [
        'ESP8684 属于 ESP32-C2 系列。选开发目标时会看到 esp32c2，查开发板和规格书时则要搜索 ESP8684。芯片内含 Flash，适合只接一两个传感器、平时休眠、定时联网的小设备。',
        '272 KB SRAM 中有 16 KB 用作缓存，实际可用堆还会受无线协议栈和任务数量影响。可以在连接 Wi-Fi 前后分别打印剩余内存，比较分批发送数据和拼接长字符串的差别。',
        'DevKitM-1 v1.1 的 H4X 版本有 4 MB Flash。为远程升级划分双应用分区前，先核对实物容量和编译后的固件大小。较小容量的同系列模组需要单独规划分区。'
      ],
      cautions: [
        'GPIO8、9 决定启动方式。GPIO9 接 BOOT 键，下载时要让 GPIO8 保持高电平。外接模块不要在复位时拉低这两脚。',
        'v1.1 板的红、绿、蓝灯分别接 GPIO0、1、8。首版仅用 GPIO8 控制可寻址灯，两版灯效程序不同。',
        'GPIO19 是 UART0 接收脚，GPIO20 是发送脚，连接板载 USB 转串口芯片。外部串口不要同时驱动这两脚。',
        'GPIO4～7 兼有外部 JTAG 调试功能。接入四线调试器前，先断开这几脚的传感器。'
      ],
      interfaces: [
        i2c(4, 5, '地址不同的多个传感器可以共用这两脚，若模块已有上拉电阻，先核算并联阻值。'),
        spi(6, 7, 2, 10, '先低速读取外设标识，接屏幕时按需另配复位脚。'),
        ['ADC', '用 GPIO3（ADC1_CH3）读取分压后的模拟信号。GPIO0、1 带板载灯负载，测量时优先避开。'],
        ['数字输入', '将 GPIO18 配置为上拉输入，按键另一端接 GND。按下读到低电平，用软件消抖后再统计次数。']
      ],
      sources: refs('esp8684', 'ESP8684-DevKitM-1')
    },
    c3: {
      name: 'ESP32-C3', tag: '无线传感',
      description: '单核 RISC-V 配合 Wi-Fi 与低功耗蓝牙，适合做手机配网、无线传感器和小型控制器。',
      cpu: '单核 RISC-V · 160 MHz', wifi: '2.4 GHz · Wi-Fi 4', bt: 'BLE 5', ram: '400 KB SRAM', gpio: '最多 22 个',
      features: ['USB 串口 / JTAG', 'BLE Mesh', '小型模组'],
      intro: [
        '一颗 160 MHz RISC-V 核可完成采样、按键响应和无线通信。可先做一个只通过串口上报温度的程序，再加 BLE 配网与 Wi-Fi 发布。网络重连时让采样任务继续运行，便于学习队列和超时处理。',
        'DevKitM-1 常见的 MINI-1 带 PCB 天线，MINI-1U 使用外接天线。两款都配 4 MB Flash。不同型号的 C3 有 22 个或 16 个 GPIO，实际接线只按开发板排针表选择。',
        '内置 USB 串口/JTAG 可用于下载、日志和调试，无法像 S2、S3 的 USB OTG 那样自由实现键盘等设备。此板的 Micro-USB 接口连接独立的 USB 转串口芯片。'
      ],
      cautions: [
        'GPIO2、8、9 是启动配置脚。GPIO9 接 BOOT，下载时 GPIO8 应为高。外接电路不要在复位时将 GPIO2 强制拉低。',
        'GPIO8 还接可寻址 RGB 灯。要用支持该灯的驱动发送颜色数据，简单写高低电平无法选色。',
        'GPIO20、21 分别是 UART0 的 RX 和 TX。使用原生 USB 串口/JTAG 时，另需保留 GPIO18（D−）和 GPIO19（D+）。',
        '排针没有引出 Flash 总线。GPIO4～7 同时用于外部 JTAG，外接调试器时应改用其他脚接传感器。'
      ],
      interfaces: [
        i2c(4, 5, '在初始化函数中明确指定引脚，避免套用其他 C3 小板的默认配置。'),
        spi(6, 7, 3, 10, '将 MISO 经 GPIO 矩阵映射到 GPIO3，避免使用启动脚 GPIO2。'),
        ['UART1', 'GPIO0 作 TX，GPIO1 作 RX，交叉接另一块 3.3 V 开发板并共地。保留 UART0 打印日志。'],
        ['ADC', '可单独用 GPIO3（ADC1_CH3）读电位器分压，输入范围要与衰减档匹配。与上面的 SPI 示例二选一。']
      ],
      sources: refs('esp32-c3', 'ESP32-C3-DevKitM-1')
    },
    c5: {
      name: 'ESP32-C5', tag: '双频联网',
      description: '双频 Wi-Fi 6 可接入 5 GHz 热点，也支持 Thread 和 Zigbee，适合家庭网关。',
      cpu: '单核 RISC-V · 240 MHz', wifi: '2.4 / 5 GHz · Wi-Fi 6', bt: 'BLE 5', ram: '384 KB HP SRAM', gpio: '最多 29 个',
      features: ['双频 Wi-Fi', '802.15.4', '低功耗核'],
      intro: [
        'C5 可接入两个频段的无线网络。做双频实验时，分别连接 2.4 GHz 和 5 GHz 热点，在相同位置、相同数据量下记录信号强度、往返时延与丢包率，不要只根据频段判断速度。',
        '高性能主核运行应用和协议栈，另一颗最高 48 MHz 的低功耗核处理简单任务。Wi-Fi、BLE 与 IEEE 802.15.4 分时使用射频资源。如果开 BLE 扫描后上报变慢，可以调整扫描窗口再比较。',
        'DevKitC-1 v1.2 的 N8R8 版配 8 MB Flash 和 8 MB PSRAM。用它做带缓存的数据采集器时，可把历史样本放到 PSRAM，给无线连接和驱动留足内部内存。'
      ],
      cautions: [
        'GPIO2、3、7、25、26、27、28 都参与启动配置。GPIO28 接 BOOT，正常从 Flash 启动时保持高电平。',
        'GPIO27 还接可寻址 RGB 灯。外部下拉可能改变下载模式选择，调试启动问题时先断开负载。',
        'N8R8 模组的 GPIO15 已作 PSRAM 片选，排针标为 NC/15，不可外接。无 PSRAM 的模组要按具体规格书判断。',
        'GPIO11、12 是 UART0 的 TX、RX，GPIO13、14 分别接 USB D−、D+。使用两路调试接口时保留这四脚。'
      ],
      interfaces: [
        i2c(8, 9, '此处使用普通 I²C 控制器。若启用 SDIO，应重新分配这两脚。'),
        spi(6, 5, 4, 10, 'MOSI 和 MISO 通过 GPIO 矩阵映射，避开启动配置脚。接外部 JTAG 调试器时请改线。'),
        ['UART1', '可把 TX 映射到 GPIO23、RX 映射到 GPIO24。与传感器交叉接线、共地，用串口监视器查看解析结果。'],
        ['ADC', 'GPIO1 对应 ADC1_CH0。可用它读取光敏电阻分压，确定测量范围后再换算亮度。']
      ],
      sources: [...refs('esp32-c5', 'ESP32-C5-DevKitC-1'), ['v1.2 原理图', 'https://dl.espressif.com/dl/schematics/SCH_ESP32-C5-DevkitC-1_V1.2_20250211.pdf']]
    },
    c6: {
      name: 'ESP32-C6', tag: '智能家居',
      description: '在一块板上学习 Wi-Fi 6、蓝牙配网和 802.15.4，适合做智能灯具与家庭传感器。',
      cpu: '单核 RISC-V · 160 MHz', wifi: '2.4 GHz · Wi-Fi 6', bt: 'BLE 5', ram: '512 KB HP SRAM', gpio: '最多 30 个',
      features: ['Thread', 'Zigbee', '低功耗核'],
      intro: [
        '高性能主核最高 160 MHz，另有一颗最高 20 MHz 的低功耗核。可先让主核定时读取 I²C 传感器，再尝试让低功耗核轮询并在读数越界时唤醒主核，比较两种方案的平均电流。',
        'Wi-Fi 6 仅工作在 2.4 GHz。Thread 和 Zigbee 都用 IEEE 802.15.4 无线接口，但组网流程与应用协议不同。做 Matter 灯具可以先走 Wi-Fi，再换用 Thread，后者接入家庭局域网需要 Thread 边界路由器。',
        'DevKitC-1 的 WROOM-1 带 PCB 天线，WROOM-1U 需接外置天线。N8 板有 8 MB Flash。多个协议共享射频资源，测试时先单独验证每条链路，再观察同时运行时的响应时间。'
      ],
      cautions: [
        'GPIO4、5、8、9、15 参与启动配置。GPIO9 接 BOOT，GPIO8 接可寻址 RGB 灯，下载固件时要保持 GPIO8 为高。',
        'GPIO12、13 是原生 USB D−、D+。GPIO16、17 接 UART0 的 TX、RX，使用 USB 转串口时不要并接其他发送端。',
        'GPIO18～23 可组成 SDIO 总线。将 C6 用作另一颗处理器的无线协处理器时，应先确认这六脚是否已用于主机通信。'
      ],
      interfaces: [
        i2c(6, 7, '这对脚也支持 LP I²C。主核与低功耗核切换时，先释放原控制器。'),
        spi(19, 20, 21, 18, '在未使用 SDIO 时经 GPIO 矩阵分配，给 GPIO6、7 留出 I²C。'),
        ['ADC', 'GPIO2、3 分别接 ADC1_CH2、CH3，可分时采集两路分压信号。记录时保留通道号和时间。'],
        ['PWM', '用 GPIO10 输出 LEDC 波形，串联 1 kΩ 电阻接普通 LED 至 GND。逐级改变占空比，观察亮度。']
      ],
      sources: refs('esp32-c6', 'ESP32-C6-DevKitC-1')
    },
    c61: {
      name: 'ESP32-C61', tag: '联网与缓存',
      description: '支持 2.4 GHz Wi-Fi 6 与低功耗蓝牙，可选封装内 PSRAM，适合带数据缓存的联网终端。',
      cpu: '单核 RISC-V · 160 MHz', wifi: '2.4 GHz · Wi-Fi 6', bt: 'BLE 5', ram: '320 KB SRAM', gpio: '最多 30 个',
      features: ['可选 PSRAM', 'SDIO 从机', 'USB 串口 / JTAG'],
      intro: [
        'C61 适合需要连接路由器、手机配网和临时存放较多数据的终端。它与 C6 的名称很接近，但没有 IEEE 802.15.4 无线接口。计划直接运行 Zigbee 或 Thread 时，选 C6、C5 或 H2。',
        'DevKitC-1 v2.0 的 N8R2 板使用 WROOM-1 模组，配有 8 MB Flash 和 2 MB PSRAM。可以把一段时间的读数存在 PSRAM，断网时继续采集，恢复后分批补发。若断电也要保留记录，需另存到非易失存储器。',
        '同一颗芯片也可通过 SDIO 为外部主机提供通信能力。规划这类项目时，先给主机总线分配好时钟、命令和四根数据线，再选择本地传感器引脚。'
      ],
      cautions: [
        'GPIO8、9 控制启动方式，分别接板载 RGB 灯和 BOOT 键。GPIO7 涉及 JTAG 选择，GPIO3、4 还影响 SDIO 时钟边沿，复位时避免强拉。',
        'N8R2 板的 NC/14 已用于 PSRAM 片选。只有不带封装内 SPI PSRAM 的对应模组才可考虑用 GPIO14。',
        'GPIO11、10 分别为 UART0 发送和接收脚。GPIO12、13 分别为 USB D−、D+，下载与调试期间请保留。',
        'v2.0 调整了 J1 和 J3 排针。旧板不能直接按新板的物理序号接线，需同时核对丝印和版本。'
      ],
      interfaces: [
        i2c(22, 23, '这两脚与 SDIO 数据线复用，外接主机时可以改用空闲的 GPIO24、29。'),
        spi(6, 5, 2, 29, '通过 GPIO 矩阵指定数据线与片选，避开 GPIO7、8。'),
        ['ADC', 'GPIO1 对应 ADC1_CH0。分批记录采样值，比较每次发送一条和聚合发送时的网络开销。'],
        ['SDIO', 'CMD 接 GPIO25，CLK 接 GPIO26，D0～D3 依次接 GPIO27、28、22、23。先确认主机电平、上拉和时钟配置，避免与 I²C 同时占用。']
      ],
      sources: [...refs('esp32-c61', 'ESP32-C61-DevKitC-1'), ['v2.0 原理图', 'https://dl.espressif.com/dl/schematics/esp32-c61-devkitc-1-schematics_v2.0.pdf']]
    },
    h2: {
      name: 'ESP32-H2', tag: '低功耗组网',
      description: '专注低功耗蓝牙、Thread 与 Zigbee，适合门磁、开关和电池传感器。芯片不含 Wi-Fi。',
      cpu: '单核 RISC-V · 96 MHz', wifi: '无', bt: 'BLE 5.3', ram: '320 KB SRAM', gpio: '最多 19 个',
      features: ['802.15.4', 'Thread', 'Zigbee'],
      intro: [
        'H2 用一颗 96 MHz RISC-V 核处理传感器与无线协议。用手机直接查看数据，可以先做 BLE 广播。需要多节点组网时，可分别尝试 Zigbee 终端或 Thread 休眠终端。',
        '做 Zigbee 门磁需要协调器建立网络。做 Matter over Thread 设备时，常用 BLE 完成初始配网，后续数据走 Thread。要从家庭局域网访问设备，还需 Thread 边界路由器和相应的控制器。',
        'DevKitM-1 的 N4S 板配 4 MB Flash。评估电池续航时，串口桥、电源灯和稳压电路的消耗也会计入整板电流。按板卡指南测量模组支路，并记录睡眠与唤醒各自的持续时间。'
      ],
      cautions: [
        'GPIO8、9、25 是启动配置脚。GPIO9 接 BOOT，GPIO8 接可寻址 RGB 灯。下载时需要 GPIO8 高、GPIO9 低。',
        '生产工单号 PW-2024-02-0362 起，GPIO13、14 默认留给 32.768 kHz 晶振，13/N、14/N 排针未接通。',
        'GPIO26、27 是 USB D−、D+。GPIO24 是 UART0 TX，GPIO23 是 RX，使用下载或日志接口时请保留对应引脚。',
        'VBAT 是供电端。连接电池前核对供电方式和允许的电压范围，不能用作数字输入。'
      ],
      interfaces: [
        i2c(10, 11, '传感器支持休眠时，可在上报后发送休眠指令，下次采样前再唤醒。'),
        spi(4, 5, 0, 1, 'GPIO4、5 也用于外部 JTAG，保留 USB 调试可减少冲突。'),
        ['数字输入', 'GPIO12 配置成上拉输入，干簧开关另一端接 GND。先验证开闭时的电平与消抖，再加入唤醒逻辑。'],
        ['ADC', 'GPIO2 对应 ADC1_CH1。测电池时按最高电压计算电阻分压比，保证衰减后的电压在 ADC 量程内。']
      ],
      sources: refs('esp32-h2', 'ESP32-H2-DevKitM-1')
    },
    p4: {
      name: 'ESP32-P4', tag: '多媒体终端',
      description: '双核处理器搭配 MIPI 摄像头、显示和视频编码硬件，适合触控中控屏与可视门铃。无线连接需外接模组。',
      cpu: '双核 RISC-V · 最高 400 MHz', wifi: '无内置 Wi-Fi', bt: '无内置蓝牙', ram: '768 KB HP L2MEM', gpio: '最多 55 个',
      features: ['MIPI CSI / DSI', 'H.264 编码', '高速 USB'],
      intro: [
        '两颗高性能核负责图像、界面和应用，另有一颗低功耗核。摄像头经 MIPI CSI 输入，图像信号处理器处理画面，显示屏经 MIPI DSI 输出。需要传输视频时，可用硬件 H.264 编码降低数据量。',
        '此处以 ESP32-P4-Function-EV-Board v1.5.2 为例。P4 本身没有无线收发器，这块板由 ESP32-C6-MINI-1 提供 Wi-Fi 和蓝牙。联网要同时检查 C6 固件、主机驱动和通信总线。也可以先用板载百兆以太网验证网络应用。',
        '开发板版本与芯片修订号要分开看。芯片 v1.x 主频最高为 360 MHz，v3.x 提至 400 MHz。搭载 v3.x 的 P4X 开发板另有指南。选屏前先核对板级支持包、屏幕分辨率和排线方向。'
      ],
      cautions: [
        'GPIO34～38 参与启动配置，GPIO35 是 BOOT。J1 上的 GPIO37、38 还承担 UART0 发送、接收功能，避免外部模块在复位时驱动。',
        'J1 标注 NC 的 GPIO0、1 默认用于 32.768 kHz 晶振，GPIO45 用于 SD 卡电源控制。这三脚未直接接通。',
        'GPIO6、54 用于与板载 C6 配合，GPIO53 控制音频功放。复用前查看原理图，以免误停无线模组或打开功放。',
        '高速 USB 的 Type-A 主机口与 Type-C 设备口只能二选一。烧录优先使用单独的 USB 串口/JTAG 接口。'
      ],
      interfaces: [
        ['I²C', 'J1 第 3、5 脚分别为 GPIO7（SDA）、GPIO8（SCL），与板载音频等外设共用。复用现有总线，先排查地址冲突，检查已有上拉。'],
        spi(20, 21, 22, 23, '这些脚在 J1 上，适合通过 GPIO 矩阵接低速 SPI 模块。接线前先核对外设逻辑电平。'),
        ['MIPI DSI', '断电后用反向线序排线连接屏幕适配板 J3。官方 7 英寸 1024 × 600 屏默认将 PWM 接 GPIO26、RST_LCD 接 GPIO27，避免与全速 USB 共用。'],
        ['MIPI CSI', '断电后用同向线序排线连接摄像头。先读摄像头型号，再采集单帧检查尺寸和像素格式，最后启动连续预览。']
      ],
      sources: [...refs('esp32-p4', 'ESP32-P4-Function-EV-Board'), ['芯片 v3.x 改版说明', pdf + 'esp32-p4-chip-revision-v3.x_user_guide_cn.pdf'], ['v1.5.2 原理图', 'https://dl.espressif.com/dl/schematics/esp32-p4-function-ev-board-schematics_v1.52.pdf']]
    },
    s31: {
      name: 'ESP32-S31', tag: '联网音视频',
      description: '双核 RISC-V 集成 Wi-Fi 6、双模蓝牙与 802.15.4，适合语音终端和多协议网关。',
      cpu: '双核 RISC-V · 320 MHz', wifi: '2.4 GHz · Wi-Fi 6', bt: '经典蓝牙 + BLE 5.4', ram: '512 KB HP SRAM', gpio: '最多 60 个',
      features: ['千兆以太网 MAC', '双模蓝牙', '802.15.4'],
      intro: [
        'S31 采用双核 RISC-V 主处理器，另有最高 40 MHz 的低功耗核。集成 2.4 GHz Wi-Fi 6、经典蓝牙、低功耗蓝牙和 IEEE 802.15.4。移植 S3 应用时，需要重选编译目标并检查依赖的指令集和外设驱动。',
        'Function-CoreBoard-1 采用 WROOM-3 模组，配 16 MB Flash 和 16 MB PSRAM。板载麦克风、ES8311 编解码器、功放和千兆以太网接口。可以先本地录音回放，再接入有线或无线网络传输音频。',
        '芯片规格书仍标为预发布版。选用蓝牙音频、Thread 或高速 USB 前，先核对所装 ESP-IDF 版本是否已有对应目标的驱动和示例。'
      ],
      cautions: [
        'GPIO36、37、60、61 参与启动配置。GPIO61 接 BOOT，GPIO60 接可寻址 RGB 灯，进入下载模式时要求 GPIO61 低、GPIO60 高。',
        'GPIO58、59 接板载 USB 转串口。调试时保留这两脚，或直接使用独立的 USB 串口/JTAG 接口。',
        'GPIO4 与板载以太网 PHY 中断相连。J2 的 D0～D3、CLK、CMD 对应 GPIO20～25，已分配给 SDIO 时不要重复接线。',
        'GPIO50～57 用于板载音频控制、音频数据和功放使能。外接设备时优先选择 J2 实际引出的空闲脚。'
      ],
      interfaces: [
        i2c(47, 48, '这对脚位于 J2 第 13、14 脚。板载音频控制总线另用 GPIO51 作 SDA、GPIO50 作 SCL。'),
        spi(42, 43, 44, 45, '在驱动中明确映射这四脚，先低速读取器件标识。'),
        ['I²S', '板载 ES8311 的 MCLK、BCLK、LRCK 分别接 GPIO52、53、55。GPIO54 采集麦克风数据，GPIO56 输出播放数据，GPIO57 控制功放。'],
        ['以太网', '将 RJ45 接到交换机或路由器。按板级示例初始化 PHY，先确认链路速率，再检查 DHCP 分配的地址。']
      ],
      sources: [...refs('esp32-s31', 'ESP32-S31-Function-CoreBoard-1'), ['核心板原理图', 'https://dl.espressif.com/schematics/esp32-s31-function-coreboard-1-schematics.pdf']]
    }
  };

  window.OTHERS = [
    ['ESP32-H21', '面向电池传感器的单核芯片，片上 DC-DC 可降低接收功耗，支持 BLE、Thread 与 Zigbee。官方已列出 ESP32-H21-DevKitM-1，接线前需核对对应板卡资料。', 'https://www.espressif.com/zh-hans/products/socs/esp32-h21'],
    ['ESP32-H4', '双核低功耗芯片，支持 BLE 音频、802.15.4 与外接 PSRAM，适合可穿戴设备。官方已列出 ESP32-H4-DevKitC-1，不能直接沿用 H2 的引脚表。', 'https://www.espressif.com/zh-hans/products/socs/esp32-h4'],
    ['ESP32-E22', '面向外部主机的无线协处理器，支持 2.4、5、6 GHz 三频 Wi-Fi 6E 和双模蓝牙。官方已公布产品规格，开发时需按主机的 PCIe 或 SDIO 接口选型。', 'https://www.espressif.com/zh-hans/products/socs/esp32-e22']
  ];
})();
