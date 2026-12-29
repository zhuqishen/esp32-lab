// Physical order is the front view with the USB sockets at the bottom.
// P4 v1.5.2 and S31 are distinct platforms; connector references follow the board schematics.
(() => {
  'use strict';
  const board = {
    // UART0 TX, UART0 RX, BOOT, native USB D- / D+, current-measurement jumper
    esp32:[1,3,0], s2:[43,44,0,19,20], s3:[43,44,0,19,20],
    c2:[20,19,9], c3:[21,20,9], c5:[11,12,28,13,14,'ESP32-C5-WROOM-1'],
    c6:[16,17,9,12,13,'ESP32-C6-WROOM-1'], c61:[11,10,9,12,13,'ESP32-C61-WROOM-1'],
    h2:[24,23,9,26,27,'ESP32-H2-MINI-1'], p4:[37,38,35,24,25],
    s31:[58,59,61,33,34,'ESP32-S31-WROOM-3']
  };
  const schematic={
    p4:'https://dl.espressif.com/dl/schematics/esp32-p4-function-ev-board-schematics_v1.52.pdf',
    s31:'https://dl.espressif.com/schematics/esp32-s31-function-coreboard-1-schematics.pdf'
  };
  const guide=(title,label,summary,specs,steps,caution,source)=>({
    title,label,summary,specs,steps,caution,...(source?{source}:{})
  });
  const jack=k=>['esp32','c2','c3','s2','s3'].includes(k)?'Micro-B':'USB-C';
  const reset=k=>k==='esp32'?'EN':k==='p4'||k==='s31'||k==='c2'||k==='c3'?'RST':'RESET';
  const bootCombo=k=>'按住 BOOT，按下再松开 '+reset(k)+'，然后松开 BOOT。';
  const dl=k=>k==='p4'?'中间的 USB Serial/JTAG 口':board[k][3]?'左侧 USB 转串口':'板载 Micro-B 口';

  function uart(k) {
    const [tx,rx]=board[k], module=board[k][5];
    const loc=k==='s31'?'底边左侧 J3 · USB-UART':board[k][3]?'底边左侧 · UART':'底边中央';
    return guide(jack(k)+' 转串口','串口下载',
      '用数据线连接电脑和开发板。板上的转换芯片把 USB 信号转成 UART0，适合第一次烧录、查看开机日志和发送串口命令。',
      [['位置',loc],['接口',jack(k)+' · 可供电'],['发送 / 接收','TX 为 GPIO'+tx+'，RX 为 GPIO'+rx]],
      ['先停用外部电源，用支持数据传输的 '+jack(k)+' 线直连电脑。'+(module?'确认 J5 跳帽已装好。':'')+'拔插一次，在设备管理器中找出随之出现的串口。',
       '在开发工具中选择对应芯片和刚才的串口，烧录示例。若卡在连接阶段，'+bootCombo(k)+'重新尝试连接。',
       '用与固件一致的波特率打开串口监视器，常用 115200、8N1。短按 '+reset(k)+' 观察启动日志。若没有端口，换一根数据线，再核对板载转换芯片的驱动。'],
      '烧录时让 GPIO'+tx+' 和 GPIO'+rx+' 保持空闲，避免并接另一台串口设备。电源灯亮只能说明有电。');
  }

  function native(k) {
    const p4=k==='p4', s31=k==='s31', s2=k==='s2', s3=k==='s3';
    const [dm,dp]=board[k].slice(3,5);
    const loc=p4?'底边中间的 USB-C · J19':s31?'底边右侧 USB-C · J1':'底边右侧 · USB';
    const summary=s2?'这个 Micro-B 口直接连接 USB OTG 控制器。它可用于下载程序，也能让运行中的开发板模拟键盘或虚拟串口。':
      (p4?'P4 v1.5.2 首选这个口下载和调试。':'用数据线接电脑，可直接烧录和调试。')+'片内 USB Serial/JTAG 控制器同时提供虚拟串口和硬件调试通道。';
    const type=s2?'USB OTG':s3?'Serial/JTAG 或 OTG':'USB Serial/JTAG';
    const caution=p4?'v1.5.2 已用此接口替代旧版的 USB 转串口。右边的 USB FS 默认使用另一组引脚。':
      s31?'USB-DBG 和左侧串口桥会生成不同的端口。请按实际插入的位置选择下载和日志端口。':
      s3?'切到 OTG 后默认调试通道会断开。主机模式下此口不能给外设输出 5 V，需 OTG 转接线及外设独立供电。':
      s2?'没有独立的 USB Serial/JTAG 硬件。使用此口时不要在 GPIO19、20 上另接模块。':
      '使用 USB 时保留 GPIO'+dm+'、'+dp+'。此口用于串口和 JTAG，不能接 U 盘或键盘当主机。';
    return guide(s2?'原生 USB OTG':'USB 串口与 JTAG',p4||s31?'USB 调试':'原生 USB',summary,
      [['位置',loc],['接口',jack(k)+' · 全速 12 Mbps'],['默认数据线','D− 为 GPIO'+dm+'，D+ 为 GPIO'+dp],['功能',type]],
      [p4?'用数据线连接 J19 与电脑，把 SW3 拨到 ON。选择新出现的 USB 串口。':
        s2?'用数据线连接右侧 USB 口。首次直接通过原生 USB 烧录时，'+bootCombo(k)+'等待电脑识别下载端口。':
        '用数据线连接此口和电脑，选择新出现的 USB 串口。'+(k==='h2'?'首次上手也可用左侧 UART 口。':''),
       s2?'下载 USB CDC 示例。重启后按固件设置选取应用生成的串口，再发送一行文字测试。':
        '选择目标芯片并下载程序。要通过这个口看应用日志，在工程中将控制台输出设为 USB Serial/JTAG。需要断点调试时选择板载 USB JTAG 调试器。',
       (s2?'若应用没有开启 USB 功能，运行后下载端口可能消失。':'若固件改变了 USB 引脚或进入休眠，端口可能消失。')+
         (s2?'可改用左侧 UART 口恢复烧录。':bootCombo(k)+'重新检查电脑上的端口。')],caution);
  }

  function host(k) {
    const p4=k==='p4';
    return guide('USB-A 高速主机口','USB 主机',
      '用来接键盘、鼠标或 U 盘。开发板负责识别和管理外设，需要运行与外设类别匹配的 USB 主机程序。',
      [['位置',p4?'底边最左侧 · J18':'右侧网口下方 · J4'],['角色','USB 2.0 High-Speed 主机'],['外设供电','5 V · 最高 500 mA']],
      ['通过'+dl(k)+'给板子供电并烧录 USB Host HID 键盘示例。'+(p4?'先拔掉紧邻的 USB HS DEVICE 线。':''),
       '打开监视器，等主机驱动启动后插入一把低功耗 USB 键盘。按几个键，检查设备识别信息和键码。',
       '识别不到设备时检查供电余量和主机驱动。要读 U 盘，需换用支持 USB 大容量存储和文件系统的示例。'],
      (p4?'J18 和 J15 共用高速 USB 信号，只能二选一。':'')+'不要用双头 USB-A 线连接电脑，也不要把该口当作开发板的电源输入。');
  }

  function p4Device(fast) {
    return guide(fast?'USB-C 高速设备口':'USB-C 全速设备口',fast?'高速设备':'全速设备',
      fast?'把 P4 当作 USB 外设连接到电脑。配合对应固件，可演示高速数据传输或 USB 摄像头等应用。':
        '这组 USB 线连接 P4 的全速 OTG 接口。可用数据线连接电脑，运行虚拟串口等自定义 USB 设备固件。',
      [['位置',fast?'左侧 USB-C · J15 · DEVICE':'最右 USB-C · J20 · USB FS'],['最高信号速率',fast?'高速 480 Mbps':'全速 12 Mbps'],['数据线',fast?'USB_DP / USB_DM':'GPIO26 为 D−，GPIO27 为 D+'],['供电','可作为 5 V 电源输入']],
      ['先用中间的 J19 调试口烧录 USB 设备示例，配置为'+(fast?'高速控制器。':'全速控制器并使用 GPIO26、27。'),
       (fast?'拔下 J18 上的外设。':'断电后断开 GPIO26、27 上的屏幕控制线。')+'用数据线接到电脑，确认 SW3 已拨向 ON。',
       '固件启动后，电脑应识别出示例声明的设备。若运行 CDC 示例，选择新出现的虚拟串口测试收发。只有电源指示灯亮时，先核对固件使用的控制器和线材。'],
      fast?'J15 与 USB-A 主机口 J18 共用数据线，不能同时使用。常规烧录请选 J19。':
        'J20 默认不承担串口下载。接官方屏幕时 GPIO26 和 GPIO27 用于背光和复位，不能同时进行全速 USB 通信。');
  }

  function flex(display) {
    return guide(display?'MIPI DSI 显示接口':'MIPI CSI 摄像头接口',display?'屏幕排线':'相机排线',
      display?'连接官方 LCD 适配板，将图像从 P4 送到显示屏。下面以配套 7 英寸触摸屏为例。':
        '连接配套的 200 万像素摄像头适配板，把视频帧送入 P4 的图像采集接口。',
      [['位置',display?'左上方 · J5 · DISPLAY':'左侧偏下 · J9 · CAMERA'],['排线','15 针 · 间距 1.0 mm · 厚 0.3 mm'],['触点方向',display?'反向线序 · 两端触点在不同面':'同向线序 · 两端触点在同一面'],['设备',display?'7 英寸 · 1024 × 600':'MIPI CSI · 2 MP']],
      display?[
        '主板和适配板全部断电。打开锁扣，把两端触点分处不同面的排线连接主板 J5 和适配板 J3。两端都要让裸露金属触点朝向插座触点，平直插到底再锁紧。',
        '适配板 J6 的 PWM 接主板 J1 的 GPIO26，RST_LCD 接 GPIO27。建议另用适配板 J1 的 USB 接口供电，此时无需再从主板跨接 5V 和 GND。',
        '在官方板级支持包中选择 7 英寸 1024 × 600 的 EK79007 屏，运行显示示例。若有背光但没有图像，断电核对排线和复位线。'
      ]:[
        '先断开主板电源。拿起排线看两端的金属触点，两端都在同一面的才是这里要用的同向排线。',
        '打开主板 J9 和摄像头适配板的锁扣，分别将金属触点对准插座触点。平行推入到底，确认没有歪斜，再扣好锁扣。',
        '运行匹配摄像头型号的 MIPI CSI 采集示例。先检查传感器识别日志，再查看预览。未识别时断电检查插入方向、排线和驱动配置。'
      ],
      display?'不要使用摄像头同向排线。此接法占用 GPIO26、27，USB FS 口不能同时使用。':
        '不要使用显示屏的反向排线。接口外形一致不代表针序兼容，禁止带电插拔。');
  }

  function speaker(k) {
    const p4=k==='p4';
    return guide('SPK 单声道扬声器输出','扬声器',
      '通过板载 ES8311 音频编解码器和 D 类功放，直接驱动一只匹配的无源扬声器。两个端子都是功放输出。',
      [['插座',p4?'J16 · 2 针 · 2.00 mm':'J9 · 2 针 · 1.25 mm'],['匹配负载','4 Ω · 3 W 扬声器'],['功放控制',p4?'GPIO53':'GPIO57']],
      ['断电后确认扬声器线束的插头间距和极性。把扬声器两根线分别接到 SPK 的正、负输出，再插好配套插头。',
       '运行本板音频播放示例。用 I²C 配置 ES8311，初始化 I²S 播放，先设低音量，然后解除静音并开启功放。',
       '播放一小段测试音。无声时先查编解码器和功放使能，再核对采样率、音量和线束。'],
      '扬声器负端不能接 GND。不要接共地耳机、麦克风或有源音箱的线路输入。');
  }
  function ethernet(k) {
    const p4=k==='p4';
    return guide('RJ45 有线网络','以太网',
      '用网线把开发板接到路由器的局域网口或网络交换机。开发板通过板载以太网收发器接收和发送数据。',
      [['连接器',p4?'J17 · RJ45':'J8 · RJ45'],['自协商速率',p4?'10 / 100 Mbps':'10 / 100 / 1000 Mbps'],['收发器',p4?'IP101GRI · RMII':'YT8531DC · RGMII']],
      ['使用完好的超五类或更高规格网线，插入网口直至卡扣锁定。通过 USB 给开发板供电。',
       '运行适配本板的 ESP-IDF 以太网示例，选用内置 MAC 和对应 PHY 驱动，按板级配置初始化时钟、复位和管理接口。',
       '查看网口灯和日志，先确认链路已连接，再等待 DHCP 分配 IP 地址。已连接却没有地址时，检查路由器的 DHCP 服务。'],
      '请使用普通以太网端口供数据通信，不通过网线直接给开发板送电。'+(p4?'':'GPIO4 连到 PHY 中断输出，请保留。'),schematic[k]);
  }
  const storage=()=>guide('microSD 存储卡槽','存储卡',
    'P4 的卡槽位于背面，可用来读取图片、声音文件，或保存传感器记录。',
    [['位置','背面 J21 · TF CARD'],['接口','SDMMC · 4 位数据'],['时钟 / 命令','GPIO43 / GPIO44'],['D0～D3','GPIO39、40、41、42']],
    ['准备一张已经备份、文件系统与固件兼容的 microSD 卡。断电后按照卡槽缺口方向平直插入，遇到阻力先检查方向。',
     '用官方板级支持包初始化卡电源和 SDMMC，挂载文件系统。首次测试先读取目录，不要启用挂载失败时自动格式化。',
     '在日志中检查容量和文件名。写入后先关闭文件并卸载卡，再断电取出。'],
    'GPIO45 默认控制卡电源。读写期间不要切断电源或拔卡。',schematic.p4);
  const slider=()=>guide('SW3 电源开关','电源开关',
    '控制板上 5 V 主供电。仅插入 USB 线而开发板没有运行时，先看开关是否拨到了 ON。',
    [['丝印','OFF / ON'],['控制对象','板载 5 V 电源路径'],['默认调试入口','USB Serial/JTAG · J19']],
    ['将开关拨到 OFF，接好外设和 USB 数据线。首次调试建议接中间的 USB-C 口 J19。',
     '向 ON 一侧拨动，观察电源指示和电脑端口变化。没有反应时换数据线，并断开额外负载排查。',
     '关机前结束存储写入，再拨回 OFF。需要接排线时还要断开 USB 和所有独立供电。'],
    '开关不能隔离所有外部电源。屏幕适配板或其他外设可能仍带电。');
  const progC6=()=>guide('J2 无线模组下载接口','C6 烧录',
    '这组 2 × 3 排针连接板载 ESP32-C6-MINI-1。只有需要维护无线协处理器固件时才用它，主控 P4 的程序从 J19 下载。',
    [['丝印','PROG_C6 · J2'],['1 / 2','C6 EN / NC'],['3 / 4','C6 TX0 / GND'],['5 / 6','C6 RX0 / BOOT（GPIO9）']],
    ['全部断电。核对 J2 第一脚和线序，选用支持 3.3 V 逻辑电平的 ESP-Prog 下载接口。第 2 脚悬空，板子由自己的 USB 端口供电。',
     '使用独立串口工具时，工具 RX 接第 3 脚，TX 接第 5 脚，GND 接第 4 脚。进入下载模式需控制 C6 的 EN 和 BOOT，主板上的按钮控制 P4。',
     '在工具中选 ESP32-C6 和下载器对应串口，先读取并核对芯片型号。仅使用与当前 P4 工程匹配的 C6 固件。'],
    '这里不能盖短路跳帽，也不能接 5 V 串口。误写 C6 固件可能使板载无线功能失效。',schematic.p4);
  const ammeter=k=>guide('J5 模组电流测量口','电流测量',
    '出厂跳帽接通模组供电。测量时用电流表替代跳帽，可以观察模组运行和休眠时的电流差别。',
    [['测量对象',board[k][5]],['日常状态','跳帽接通'],['测量方式','断开跳帽，电流表串联']],
    ['普通使用时让跳帽保持安装。若上电后模组没有启动，先断电检查跳帽是否接触良好。',
     '测量前拔掉全部电源和外部接线。取下跳帽，用有保险保护的直流电流档，从能覆盖峰值的较大量程开始。将表串接在原跳帽的两针之间。',
     '用 USB 转串口供电，记录工作和休眠读数。完成后先断电再拆表，装回跳帽，并把红表笔移回电压插孔。'],
    '严禁把电流表直接跨接电源和 GND。测得的是模组支路电流，整板耗电还包括其他器件。');
  function key(k,boot) {
    const n=board[k][2];
    if(boot)return guide('BOOT 下载按键','下载键',
      '按住时把 GPIO'+n+' 拉低。芯片在复位时读取这条线，决定是否进入下载模式。只在程序运行中按一下，通常不会切换启动方式。',
      [['控制信号','GPIO'+n+' · 低有效'],['配合按键',reset(k)],['下载接口',dl(k)]],
      ['用数据线连接'+dl(k)+'与电脑，选好开发板和串口。先尝试自动下载。',
       '若下载工具一直等待连接，'+bootCombo(k)+'再次发起下载，确认工具识别到目标芯片。',
       '烧录完成后松开 BOOT，短按 '+reset(k)+' 运行程序。若仍进入下载模式，检查按钮和外设是否持续拉低 GPIO'+n+'。'],
      '把 BOOT 用作程序按键时只配置成输入。不要输出高电平再按键，以免短接到地。');
    return guide(reset(k)+' 复位按键','复位键',
      '短按会让主控重新启动，从程序入口开始运行。复位不会清除已经写入 Flash 的固件。',
      [['控制信号','EN / CHIP_PU · 低有效'],['保持按下','主控暂停运行'],['配合 BOOT','进入下载模式']],
      ['连接'+dl(k)+'，打开对应串口监视器。波特率应与程序一致。',
       '保持 BOOT 松开，短按再松开 '+reset(k)+'，观察开机日志或程序指示灯。',
       '若程序一直重启，先断开外接负载，排查供电和启动配置脚。手动下载时，'+bootCombo(k)],
      '复位不等于切断开发板供电。接线前拔掉电源，写入程序或存储卡时不要复位。');
  }

  window.portGuide=(k,item)=>{
    if(!Object.hasOwn(board,k)||!item)return null;
    const {kind,name,index}=item;
    const p4=k==='p4',s31=k==='s31',i=Number(index);
    switch(kind) {
      case 'button':return key(k,String(name).toUpperCase()==='BOOT');
      case 'socket':
        if(p4)return [null,()=>host(k),()=>p4Device(true),()=>native(k),()=>p4Device(false)][i]?.()??null;
        if(s31&&i===3)return host(k);
        if(i===1)return uart(k);
        if(i===2&&board[k][3])return native(k);
        return null;
      case 'flex':return p4?flex(/DISPLAY/i.test(name)):null;
      case 'speaker':return p4||s31?speaker(k):null;
      case 'ethernet':return p4||s31?ethernet(k):null;
      case 'storage':return p4?storage():null;
      case 'slider':return p4?slider():null;
      case 'jumper':return p4?progC6():board[k][5]?ammeter(k):null;
      default:return null;
    }
  };
})();
