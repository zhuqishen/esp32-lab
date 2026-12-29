// 采用开发板指南列出的原理图版本。模型序号只用于切换教学案例，不推断 PCB 位号。
(() => {
  'use strict';
  const sheets = {
    esp32:'esp32_devkitc_v4_sch.pdf',
    s2:'esp-idf/SCH_ESP32-S2-DEVKITC-1_V1_20220817.pdf',
    s3:'SCH_ESP32-S3-DevKitC-1_V1.1_20221130.pdf',
    c2:'esp8684-devkitm-1-schematics_V1.1.pdf',
    c3:'SCH_ESP32-C3-DEVKITM-1_V1_20200915A.pdf',
    c5:'SCH_ESP32-C5-DevkitC-1_V1.2_20250211.pdf',
    c6:'esp32-c6-devkitc-1-schematics_v1.4.pdf',
    c61:'esp32-c61-devkitc-1-schematics_v2.0.pdf',
    h2:'esp32-h2-devkitm-1_v1.3_schematics.pdf',
    s31:'esp32-s31-function-coreboard-1-schematics.pdf',
    p4:'esp32-p4-function-ev-board-schematics_v1.52.pdf'
  };
  // 模组、参考开发板的 Flash 与 PSRAM、无线功能、UART0 TX 和 RX。
  const moduleInfo = {
    esp32:['ESP32-WROOM-32E','4 MB','无','Wi-Fi 4、经典蓝牙与 BLE',1,3],
    s2:['ESP32-S2-SOLO-2','8 MB','2 MB','Wi-Fi 4',43,44],
    s3:['ESP32-S3-WROOM-1','16 MB','8 MB','Wi-Fi 4 与 BLE',43,44],
    c2:['ESP8684-MINI-1','4 MB','无','Wi-Fi 4 与 BLE',20,19],
    c3:['ESP32-C3-MINI-1','4 MB','无','Wi-Fi 4 与 BLE',21,20],
    c5:['ESP32-C5-WROOM-1','8 MB','8 MB','双频 Wi-Fi 6、BLE、802.15.4',11,12],
    c6:['ESP32-C6-WROOM-1','8 MB','无','Wi-Fi 6、BLE、802.15.4',16,17],
    c61:['ESP32-C61-WROOM-1','8 MB','2 MB','Wi-Fi 6 与 BLE',11,10],
    h2:['ESP32-H2-MINI-1','4 MB','无','BLE 与 802.15.4',24,23],
    s31:['ESP32-S31-WROOM-3','16 MB','16 MB','Wi-Fi 6、经典蓝牙、BLE、802.15.4',58,59],
    p4:['ESP32-C6-MINI-1',null,null,'Wi-Fi 6 与 BLE',37,38]
  };
  const lights = {
    s2:[18,'SK68XXMINI-HS'],s3:[38,'SK68XXMINI-HS'],c3:[8,'SK68XXMINI-HS'],
    c5:[27,'WS2812B'],c6:[8,'WS2812B'],c61:[8,'WS2812B'],h2:[8,'WS2812B'],s31:[60,'WS2812']
  };
  const exampleNote = '这里的位号和数值取自本板原理图，用于说明电路。模型中的贴片位置和编号仅作示意，请勿据此识别实物焊点。';
  const boardNote = '同名开发板可能更换元件或模组。检修前请按实物版本、位号和原理图核对。';

  window.componentGuide = function componentGuide(k,item) {
    if (!Object.hasOwn(sheets,k) || !item) return null;
    const {kind,index=1} = item;
    const name = (item.name || '').trim();
    const mark = name.toUpperCase();
    const info = moduleInfo[k], kit = window.PINS?.[k], soc = window.CHIPS?.[k];
    const source = 'https://dl.espressif.com/' + (k==='s31'?'':'dl/') + 'schematics/' + sheets[k];
    const card = (title,label,summary,specs,caution='',url=source) => ({title,label,summary,specs,caution,source:url});
    const p4 = k==='p4', s31 = k==='s31', classic = k==='esp32';
    const boardURL = kit?.url || source;
    const gpio = n => 'GPIO' + n;
    const boot = {esp32:0,s2:0,s3:0,c5:28,p4:35,s31:61}[k] ?? 9;
    if (kind==='board') {
      const headers = kit?.headers.map(h=>h.name+' × '+h.pins.length).join('、') || '见开发板指南';
      return card(kit?.board || info[0],'电路板',
        '电路板把电源、地线和信号分布到各个器件。表面的绝缘层覆盖铜线，带金属孔壁的过孔把不同层的走线接通。看实物时，先按 USB 口和排针第 1 脚辨认方向。',
        [['主控',p4?'ESP32-P4':info[0]],['扩展排针',headers],['入门供电','USB 5 V'],['逻辑电平','3.3 V']],
        '模型走线用于说明连接原理。接线请以排针表为准，勿把 USB 的 5 V 接到 GPIO。',boardURL);
    }
    if (kind==='radio') {
      if (p4) return card(info[0],'无线模组',
        'P4 负责运行应用和处理画面。板上这颗独立的 C6 通过 SDIO 与主控交换数据，为开发板提供无线连接。排查联网故障时，要同时检查两颗芯片的固件。',
        [['角色','无线协处理器'],['无线功能',info[3]],['主控接口','SDIO'],['P4 控制脚','GPIO54 使能，GPIO6 唤醒']],
        'J2 用于给 C6 烧录。给 P4 下载应用时，使用标有 USB Serial/JTAG 的接口。');
      const capacity = {s2:'N8R2',s3:'N16R8',c5:'N8R8',c61:'N8R2',c6:'N8',h2:'N4S',c2:'H4X',c3:'N4X'}[k];
      return card(/^ESP/i.test(name)?name:info[0],'主控模组',
        '金属屏蔽罩下集成了主控芯片、存储器和射频电路。开机后主控从 Flash 读出程序，使用片内 RAM 处理运行数据。'+(info[2]!=='无'?'额外的 PSRAM 可用作较大的数据缓冲区。':''),
        [['处理器',soc?.cpu || info[0]],['无线功能',info[3]],['Flash 示例',info[1]],['PSRAM 示例',info[2]]],
        (capacity?'容量按 '+capacity+' 版本列出。':'')+'同一系列有多种配置，选分区和内存模式前先核对模组完整后缀。',boardURL);
    }
    if (kind==='antenna') return card('PCB 印制天线','板载天线',
      '模组边缘的铜线负责收发无线电波。把天线端移到面包板或金属底板外侧，再对比同一位置的接收信号强度，能观察遮挡对通信的影响。',
      [['所属模组',info[0]],['工作频段',k==='c5'?'2.4 GHz 和 5 GHz':'2.4 GHz'],['支持通信',info[3]]],
      '避免金属外壳、电池和线束紧贴天线。图中曲线只表示天线位置，不能用作射频布线尺寸。',boardURL);

    if (kind==='R') {
      const cc = ['c5','c6','c61','h2','s31'].includes(k);
      if (!mark && index%3===0 && cc) return card('贴片电阻 · 接口识别','贴片电阻',
        'USB-C 设备在 CC 线上接下拉电阻，让供电端能识别设备插入。CC1、CC2 分别接电阻，插头正反两面都可以识别。',
        [['原理图示例',s31?'R3、R4':k==='h2'?'R20、R21':'R25、R26'],['每只阻值','5.1 kΩ'],['允许偏差','±1%'],['用途','USB-C 配置通道下拉']],exampleNote);
      if (!mark && index%2===0 && !p4 && !s31) return card('贴片电阻 · 限流','贴片电阻',
        '电阻与 LED 串联可以限制电流。估算时用供电电压减去 LED 正向压降，再除以阻值。相同条件下，电阻越大，电流越小。',
        [['本板电阻示例',classic?'R2 · 2 kΩ':'R16 · 1 kΩ'],['允许偏差',classic?'±5%':'±1%'],['外接实验','3.3 V，红色 LED 约 2 V'],['串联 1 kΩ 时','约 1.3 mA']],exampleNote);
      return card('贴片电阻 · 设定电平','贴片电阻',
        '输入端没有外部驱动时，电阻可以把它拉到确定的电平。例如，按键一端接地，另一端用 10 kΩ 上拉至 3.3 V，松开读高，按下读低。',
        [['本板电阻示例',classic?'R11':s31?'R2':p4?'R4':'R5'],['阻值','10 kΩ'],['允许偏差',classic?'±5%':'±1%'],['三位码示例','103 代表 10 × 10³ Ω']],exampleNote);
    }
    if (kind==='C') {
      if (s31 && ['C19','C20','C60'].includes(mark)) {
        const audio = mark==='C60';
        return card(mark+' · '+(audio?'功放去耦电容':'USB 输出储能电容'),'贴片电容',
          audio?'功放在声音较响时会快速改变取电电流。C60 和较大容量的 C61 并联，为功放电源提供局部去耦。':
          'C19 与 C20 并联在 USB 主机口的电源输出端。外设取电突然变化时，电容可以短时补充电流，减轻电压波动。',
          [['原理图位号',mark],['标称容量',audio?'1 µF':'100 µF'],['额定耐压','10 V'],['允许偏差',audio?'±10%':'±20%']],
          '耐压是电容本身的额定值。切勿按这个数值给开发板供电。');
      }
      const small = index%2===0;
      const modern = ['c5','c61','s31'].includes(k);
      const volts = small?(modern?10:50):(modern || p4 || classic?10:25);
      return card(small?'贴片电容 · 去耦':'贴片电容 · 储能','贴片电容',
        small?'靠近芯片供电脚的小电容可以在电流快速变化时就近提供电荷，减少电源线上短促的电压波动。100 nF 和 0.1 µF 表示同一容量。':
        '电源与地之间常并联较大的电容。当模组发射数据、瞬时电流上升时，电容可以补充一部分电荷。持续供电仍要靠稳压电路。',
        [['本板电容示例',classic?(small?'C19':'C1'):(small?'C2':'C1')],['标称容量',small?'0.1 µF':classic?'22 µF':'10 µF'],['额定耐压',volts+' V'],['允许偏差',small?'±10%':'±20%']],
        exampleNote+' 电容耐压不代表板卡供电电压。');
    }
    if (kind==='L') {
      if (k==='c5' || s31 || p4) return card('降压电路电感','功率电感',
        '开关芯片反复通断，使电感中的电流逐渐上升和下降。电感与输出电容共同把脉冲变成较平稳的直流电，供后级电路使用。',
        [['原理图示例',p4?'L1、L4':'L1'],['标称电感','2.2 µH'],['配套芯片',k==='c5'?'SY8088AAC':'TLV62569'],['输出用途',p4?'主控核心与板载 3.3 V 电源':'板载 3.3 V 电源']],
        (mark==='L1'?'更换时除电感量外，还要核对饱和电流与直流电阻。':exampleNote));
      return card('贴片电感','贴片电感','电感会阻碍电流快速变化，常和电容一起用于电源滤波。',[['原理图代号','L'],['常用单位','µH、nH']],boardNote);
    }
    if (kind==='regulator') {
      const buck = k==='c5' || s31 || p4;
      const model = classic?'AMS1117-3.3':k==='c5'?'SY8088AAC':buck?'TLV62569':'SGM2212-3.3';
      return card(model,buck?'降压转换器':'线性稳压器',
        buck?'把 USB 输入的 5 V 变成板载器件使用的 3.3 V。开关控制器调节导通时间，配合电感和电容稳定输出。':
        '把 USB 输入的 5 V 稳定到主控使用的 3.3 V。线性稳压器会把压差对应的功率变成热量，负载越重，发热越明显。',
        [['类型',buck?'开关降压 DC/DC':'低压差线性稳压 LDO'],['板端输入','5 V'],['标称输出','3.3 V'],buck?['电感示例','2.2 µH']:['100 mA 时压差损耗','约 0.17 W']],
        '不要用板上 3.3 V 给电机或大功率灯带供电。外设供电预算还要扣除模组和板载电路的用量。');
    }
    if (kind==='led') {
      const rail = classic || p4 || ['c2','c3'].includes(k)?'5 V':'3.3 V';
      return card(rail+' 电源指示灯','电源灯',
        '接通对应电源后，这颗灯通过限流电阻获得电流。排查无法烧录的问题时，先观察它，再看电脑能否识别串口。',
        [['指示电源',rail],['控制方式','随电源点亮'],['GPIO','无']],
        '亮灯只表明这条供电线路有电。主控能否启动、数据线是否可用，还需分别检查。',boardURL);
    }
    if (kind==='rgb') {
      if (k==='c2') return card('共阳极 RGB 灯','三色灯',
        'ESP8684-DevKitM-1 v1.1 的三种颜色各有一条控制线。先让三脚全为高电平，再单独把一脚拉低，就能看到对应的颜色。',
        [['红色','GPIO0'],['绿色','GPIO1'],['蓝色','GPIO8'],['有效电平','低电平点亮']],
        'GPIO8 参与启动配置。旧版采用单线可寻址灯，驱动方式不同。');
      const [pin,model] = lights[k] || [];
      if (pin===undefined) return null;
      return card(model+' 彩灯','可寻址灯',
        '灯内有控制电路。主控通过一根数据线按时序发送三色亮度值，灯会保持最后收到的颜色。可以从低亮度的红、绿、蓝轮流点亮开始。',
        [['数据输入',gpio(pin)],['控制方式','单线数字时序'],['控制内容','红、绿、蓝亮度']],
        k==='s3'?'此处为 v1.1。首版数据线接 GPIO48。':k==='s2'?'GPIO18 同时支持 DAC2。使用模拟输出时优先选 GPIO17。':'数据脚兼有启动配置功能。上电和复位时，避免外部电路改变它的电平。');
    }
    if (kind==='quartz') {
      const rtc = k==='h2' || (p4 && index===1);
      const cpu = p4 && index===2;
      if (rtc) return card('32.768 kHz 晶振','低频晶振',
        '给低功耗计时电路提供稳定的基准。32,768 等于 2 的 15 次方，连续做 15 次二分频就可以得到每秒一次的节拍。',
        [['标称频率','32.768 kHz'],['占用引脚',p4?'GPIO0、1':'GPIO13、14'],['用途','休眠计时']],
        p4?'J1 的 NC(0)、NC(1) 默认与对应 GPIO 断开。':'H2 早期批次可能未装此晶振。已装晶振的板上请勿使用 13/N 和 14/N。');
      if (cpu) return card('40 MHz 主晶振','主晶振','为 P4 提供参考时钟。芯片内部再通过时钟电路产生处理器和外设需要的不同频率。',
        [['原理图位号','Y2'],['参考频率','40 MHz'],['周期','25 ns']],'主晶振频率与 CPU 运行频率不同。不要把晶振端子接作普通 GPIO。');
      if (p4 || s31) return card('25 MHz 以太网晶振','网络晶振','为网口物理层芯片提供参考时钟。即使处理器运行正常，物理层缺少稳定时钟也无法建立链路。',
        [['标称频率','25 MHz'],['服务对象',p4?'IP101GRI':'YT8531DC-CA'],['接口',p4?'RMII':'RGMII']]);
      return card('石英晶振','晶振','为时钟电路提供稳定的振荡频率。',[['标称频率','按实物与原理图核对']],boardNote);
    }
    if (kind==='microphone') return card('板载驻极体麦克风','麦克风',
      '把声音转换成微弱的模拟电信号。ES8311 放大并采样后，主控通过 I²S 取得数字音频。可以先观察安静和说话时的波形幅度差异。',
      [['拾音通道','单声道'],['编解码器','ES8311'],['主控数据输入',s31?'GPIO54':'GPIO11'],['音频总线','I²S']],
      '保持拾音孔通畅。录音时先关闭扬声器回放，避免声音反馈产生啸叫。');
    if (kind!=='chip') return null;
    if (mark==='ESP32-P4') return card('ESP32-P4','主控芯片',
      '运行应用程序，处理摄像头、屏幕和音频数据。摄像头通过 CSI 输入图像，显示器通过 DSI 接收画面。无线通信由独立的 C6 模组负责。',
      [['处理器','双核 RISC-V 与低功耗核'],['片内高速存储','768 KB HP L2MEM'],['外部 Flash','16 MB'],['图像接口','MIPI CSI / DSI']],
      '这里对应 Function-EV-Board v1.5.2。开发板硬件版本和 P4 芯片修订号需要分开核对。',boardURL);
    if (p4 && mark.includes('FLASH')) return card('16 MB SPI Flash','程序存储器',
      '断电后仍保留引导程序、分区表、应用和持久化配置。烧录固件时，下载工具会把数据写入相应的 Flash 分区。',
      [['原理图位号','U2'],['容量','16 MB'],['接口','SPI'],['供电','3.3 V']],
      '擦除整个 Flash 会同时删除已存配置。用于显示帧缓存的 PSRAM 是另一类存储器。');
    if (/CP2102|USB.?UART/.test(mark)) return card('CP2102N','串口桥',
      '把电脑的 USB 数据转换成主控 UART0 的串口信号。烧录器还可用 DTR 和 RTS 配合自动下载电路控制启动与复位。',
      [['主控发送',gpio(info[4])+' → 桥接器 RX'],['主控接收',gpio(info[5])+' ← 桥接器 TX'],['日志设置示例','115200 波特，8N1']],
      '使用支持数据传输的 USB 线。串口桥接收脚和发送脚已经连到主控，调试时避免并接其他发送端。');
    if (mark==='ES8311') return card('ES8311','音频编解码',
      '主控用 I²C 配置增益、音量等参数，用 I²S 传输音频。录音时把麦克风信号转成数字样本，播放时将样本转回模拟信号送给功放。',
      [['通道','单声道 ADC 和 DAC'],['SDA / SCL',s31?'GPIO51 / 50':'GPIO7 / 8'],['MCLK / BCLK / LRCK',s31?'GPIO52 / 53 / 55':'GPIO13 / 12 / 10'],['主控录入 / 播放',s31?'GPIO54 / 56':'GPIO11 / 9']],
      '音频数据已经走板内连线。听不到声音时，分别检查时钟、静音状态和功放使能。');
    if (mark.startsWith('NS4150')) return card('NS4150B','音频功放',
      '接收 ES8311 输出的模拟音频，放大后通过 SPK 接口驱动扬声器。主控可以单独关闭功放，减少空闲功耗。',
      [['输出','单声道 D 类'],['板卡配套扬声器','4 Ω，3 W'],['使能信号',s31?'GPIO57':'GPIO53'],['扬声器插座间距',s31?'1.25 mm':'2.00 mm']],
      '扬声器接 SPK 的两个输出端。两端都不能直接接到板上 GND。');
    if (/^IP101|^YT8531|ETH PHY/.test(mark)) return card(s31?'YT8531DC-CA':'IP101GRI','以太网芯片',
      '以太网物理层芯片负责在主控的数字接口与网线信号之间转换。插入网线后，先与对端协商速率，再由网络协议栈获取地址。',
      [['主控接口',s31?'RGMII':'RMII'],['链路速率',s31?'10 / 100 / 1000 Mbps':'10 / 100 Mbps'],['时钟参考','25 MHz']]);
    if (/G24|TRANSFORMER/.test(mark)) return card('ML-G24P02S','网络变压器',
      '位于以太网物理层芯片与 RJ45 插座之间。借助磁耦合传递差分信号，同时让网线和板内电路保持电气隔离。',
      [['原理图位号','T1'],['物理层芯片','YT8531DC-CA'],['千兆链路','4 对差分信号']],
      '网络变压器不提供 PoE 供电功能。请按开发板指南给主板供电。');
    if (mark==='TLV62569') return card('TLV62569',p4?'核心电源':'降压转换器',
      '通过调节开关导通时间，把输入电压降到负载需要的电压。输出电感与电容共同减小纹波。',
      [['原理图位号',p4?'U7':'U4'],['供电对象',p4?'P4 的 VDD_HP 核心电源':'板载 3.3 V 电路'],['输出电感','L1 · 2.2 µH']],
      '这是板内供电电路。请通过开发板指定的供电接口上电。');
    if (mark.startsWith('TPS2051')) return card('TPS2051C','USB 电源开关',
      '给 USB Type-A 口接入的设备供电，并在负载过大时限制输出。键盘等设备由主机侧提供电源。',
      [['服务接口','USB Type-A 主机口'],['输出','5 V'],['开发板供电上限','500 mA']],
      '高耗电外设可用独立供电的 USB 集线器。勿从此口反向给主板供电。',boardURL);
    if (mark==='LM66200') return card('LM66200','电源选择器',
      '把两个 USB-C 供电入口接入同一条板内电源，并隔离两路输入，减少电流从一个接口倒流到另一个接口的风险。',
      [['原理图位号','U2'],['输入来源','USB-UART 与 USB Serial/JTAG'],['输出电源','板上 5 V 电源轨']],
      '两路输入的电流额度不能简单相加。不要再从排针并接另一组电源。');
    if (!mark && ((['s2','s3'].includes(k) && index>=4) || (['c5','c6','c61','h2'].includes(k) && index>=2))) {
      return card('USB 接口辅助电路','接口辅助',
        '靠近 USB 连接器的器件可承担信号保护等功能。以本板原理图中的静电保护二极管为例，插拔时它会为瞬间的静电脉冲提供泄放路径。',
        [['电路示例','USB 静电保护'],['图纸器件示例','LESD5D5.0CT1G'],['数据线','D+、D−']],
        '此处未标注具体器件的位号。示例用于学习接口保护，不能根据模型外形确定实物型号。');
    }
    if (!p4 && !s31) return card('串口与下载辅助电路','辅助器件',
      '学习这类小封装器件时，可以从原理图的自动下载电路入手。电脑改变 DTR、RTS 电平，板上的开关电路按顺序控制复位与 BOOT，让主控进入下载模式。',
      [['电路示例','自动下载'],['控制输入','DTR、RTS'],['对应信号','EN 与 '+gpio(boot)]],
      '模型未标注这颗器件的位号。以上说明用于认识本板电路，具体器件也可能用于保护或电源切换。');
    return card('板载辅助器件','辅助器件','板上还有供电、信号控制和保护电路。可以从邻近连接器的信号名入手，在原理图中沿同名网络查找相连器件。',
      [['核对依据','实物丝印和原理图位号'],['型号','此处未标注']],boardNote);
  };
})();
