// Pin names and header positions follow data/pins.js. Electrical restrictions take precedence
// over the peripheral list. Bus examples share their pin assignments with data/chips.js.
// https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/
// https://docs.espressif.com/projects/esp-idf/zh_CN/latest/esp32/api-reference/peripherals/gpio.html
// https://docs.espressif.com/projects/arduino-esp32/en/latest/api/touch.html
// https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf
// https://www.analog.com/media/en/technical-documentation/data-sheets/ds18b20.pdf
(() => {
  // In each row: SDA, SCL | SCLK, MOSI, MISO, CS
  const routes = {
    esp32:[[21,22],[18,23,19,27]], s2:[[8,9],[12,11,13,10]], s3:[[8,9],[12,11,13,10]],
    c2:[[4,5],[6,7,2,10]], c3:[[4,5],[6,7,3,10]], c5:[[8,9],[6,5,4,10]],
    c6:[[6,7],[19,20,21,18]], c61:[[22,23],[6,5,2,29]], h2:[[10,11],[4,5,0,1]],
    p4:[[7,8],[20,21,22,23]], s31:[[47,48],[42,43,44,45]]
  };
  const gp = n => 'GPIO'+n;
  const example = (name,wires,detail) => ({name,wires,detail});
  const info = (title,summary,functions,examples=[],caution='') => ({title,summary,functions,examples,caution});
  const meter = (contact,volts) => example('万用表测电压',[[contact,'红表笔 · V 孔'],['GND','黑表笔 · COM 孔']],
    '断电时夹好表笔，选直流电压档，再用 USB 供电。读数应接近 '+volts+' V。防止表笔跨接相邻排针，切勿用电流档跨接电源。');
  const indicator = example('常亮电源指示灯',[['3V3','经 1 kΩ 电阻接红色 LED 正极'],['GND','LED 负极']],
    '先断电接线，再插上 USB。灯随开发板供电常亮，不需要程序。若要让灯闪烁，把电阻的供电端改接可用的输出 GPIO。');

  function utility(label,pos) {
    if(label==='NC')return info('未连接 · 留空',pos+' 没有接入信号或电源。查找接线位置时仍要数这一针，下一针的编号不变。',[['NC','No Connect。板上的占位针没有可配置的 GPIO 编号。']],[],'不能当作地线、电源或转接端子。');
    if(label==='VBAT')return info('供电选择 · VBAT','这个端子属于模块的供电路径。做 USB 供电实验时保持板上跳线原状，让此针悬空。',[['VBAT','供电端。电压和供电路径取决于开发板的跳线及电源配置。']],[],'没有电池充电功能。不要把裸锂电池、5 V 或另一组电源直接接到这里。');
    if(label==='EN'||label==='RST')return info('芯片使能 · 低电平复位','平时由板上电路保持高电平。将它短时拉低再释放，程序会从头运行。它不分配 GPIO 编号。',[['CHIP_PU','高电平允许芯片运行，保持低电平时芯片停用。板载复位键也控制这条线。']],
      [example('外接复位按钮',[[label,'常开按钮一端'],['GND','按钮另一端']],'断电接线。上电后打开串口监视器，短按再松开按钮，观察开机日志重新出现。')],'不要接 5 V。持续拉低会让芯片无法启动。');
    if(label==='G'||label==='GND')return info('公共地 · 信号参考','同一块板上的 G 和 GND 都是地线。选离模块较近的一针，把外设地和开发板地连接起来，双方才有相同的电压参考。',[['GND','电流的返回路径，也是测量其他引脚电压的零点。']],
      [indicator,example('连接独立供电的串口模块',[[label,'3.3 V 串口模块 GND']],'先在断电状态下共地。双方各自供电时不要并接正电源。确认收发电平兼容后，再把 TX 和 RX 交叉连接。')],'不要直接短接 GND 和 3V3、5V 或输出高电平的引脚。');
    if(label==='5V')return info('5 V 电源','这针接到开发板的 5 V 供电路径。学习时用 USB 给整板供电，先测电压确认。外设是否适合在此取电还要看电路和供电余量。',[['5V','电源端，没有数字读写、PWM 或模拟采样功能。']],[meter('5V','5')],'不要接到 3V3 或 GPIO。使用 USB 时，不从这里再接入另一组电源。');
    return info('3.3 V 电源','USB 供电时，3V3 可给小电流、兼容 3.3 V 的传感器供电，也可作为上拉电阻的电源端。模块的 GND 要与开发板相连。',[['3V3','板上稳压电源。它始终提供电源电压，不能用程序切换高低电平。']],[indicator,meter('3V3','3.3')],'核对整板电流余量。不要接 5 V，不要直接给电机、舵机等大电流负载供电。');
  }

  const meanings = {
    S_VP:'芯片的 SENSOR_VP 名称，对应 GPIO36，可接分压后的模拟信号。',
    S_VN:'芯片的 SENSOR_VN 名称，对应 GPIO39。测量以 GND 为参考，不可接负电压。',
    MTMS:'JTAG 状态控制信号。调试器用它选择测试与调试状态。',
    MTDI:'JTAG 数据输入。外部调试器沿这条线向芯片移入数据。',
    MTCK:'JTAG 时钟输入，由外部调试器提供同步时钟。',
    MTDO:'JTAG 数据输出，芯片通过它把调试数据送回调试器。',
    WIRE_SDA:'经典 ESP32 的 Arduino Wire 常用数据脚，与 SCL 一起连接 I²C 设备。',
    WIRE_SCL:'经典 ESP32 的 Arduino Wire 常用时钟脚，主机用它给总线定时。',
    LP_I2C_SDA:'低功耗 I²C 数据线。应先释放普通 I²C 控制器对同一总线的占用。',
    LP_I2C_SCL:'低功耗 I²C 时钟线。需要与 SDA 配对，并确认总线有上拉。',
    I2C_SDA:'板载 I²C 数据线，双向交换地址、应答和数据。扩展设备前先查地址冲突。',
    I2C_SCL:'板载 I²C 时钟线，主机发出的时钟决定每一位的传输节奏。',
    BOOT:'按住板载 BOOT 会把信号拉低。在复位时按住它可以请求进入下载模式。',
    'RGB LED':'板载可寻址灯的数据输入，依靠一串有规定时序的位来区分颜色。',
    CLK:'内部存储总线的时钟，运行程序时会频繁切换。', CMD:'内部存储总线命令及片选相关信号，供芯片访问 Flash。',
    LOG:'复位时的状态参与决定启动日志输出方式。此处不直接传输串口日志。',
    SDIO_CLK:'SDIO 同步时钟。一个时钟周期定义一次数据传输的节拍。',
    SDIO_CMD:'SDIO 命令和响应线。主机发命令，设备通过同一根线答复。',
    C6_WAKEUP:'连接板上的 ESP32-C6 唤醒网络。无线协处理器休眠和唤醒会用到它。',
    C6_EN:'板载 ESP32-C6 使能控制。拉低会停用 C6，导致无线连接中断。',
    PA_CTRL:'音频功放控制信号。播放器负责按音频输出状态切换它，音频数据另走 I²S。',
    RST_LCD:'连接显示屏适配板的复位输入，屏幕初始化时由驱动控制。',
    LCD_PWM:'屏幕背光控制信号，通过调节占空比改变亮度。它不直接给背光供电。',
    SD_PWRn:'低电平有效的 SD 卡供电控制。错误切换会中断正在进行的读写。',
    ETH_INTN:'以太网 PHY 的低有效中断输出。网络芯片通过它通知主控处理状态变化。'
  };
  const serial = {
    TXD:'发送端，接对方 RX。', RXD:'接收端，接对方 TX。',
    RTS:'请求发送信号，使用硬件流控时接对方 CTS。', CTS:'允许发送输入，使用硬件流控时接对方 RTS。',
    RTSN:'低有效的请求发送输出。', CTSN:'低有效的允许发送输入。',
    DTRN:'低有效的数据终端就绪信号。', DSRN:'低有效的数据设备就绪信号。'
  };
  const spiRoles = {
    CLK:'时钟线，主机用它同步各数据位。',SCK:'串行时钟，接外设 SCK。',
    D:'数据线 0，普通 SPI 主机模式常用作 MOSI。',Q:'数据线 1，普通 SPI 主机模式常用作 MISO。',
    MOSI:'主机输出数据，接模块的 SDI 或 DIN。',MISO:'主机读取数据，接模块的 SDO 或 DOUT。',
    SS:'片选线，用于选中一个从设备。也可以在程序中改用其他可输出的脚。',
    HD:'保持信号，四线数据模式下可复用为数据线 3。',WP:'写保护信号，四线数据模式下可复用为数据线 2。',
    DQS:'高速传输的数据选通信号，用于确定采样时刻。'
  };
  function explain(f,k,n) {
    if(meanings[f])return meanings[f];
    let m;
    if((m=f.match(/^ADC(\d+)_CH(\d+)(?:_([PN]))?$/))){
      const channel='ADC'+m[1]+' 的第 '+m[2]+' 通道';
      if(m[3])return channel+'的 '+m[3]+' 端标记。ESP-IDF 单端采样应按 GPIO 查询驱动通道，不能直接把这对脚当差分表笔。';
      if(k==='c3' && m[1]==='2')return channel+'。此芯片的 ADC2 读数不稳定，常规驱动不支持，采样请改用 ADC1。';
      return channel+'，把输入电压转换为数字读数。'+(k==='esp32'&&m[1]==='2'?'只在 Wi-Fi 已关闭时采样。':'根据最大输入电压设置衰减，精确测量需校准。');
    }
    if((m=f.match(/^TOUCH(?:_CH)?(\d+)$/)))return '电容触摸通道 '+m[1]+'。接一片绝缘覆盖的铜箔，手指靠近时电容变化，可代替机械按键。';
    if((m=f.match(/^DAC_?(\d+)$/)))return '数模转换输出 '+m[1]+'，用数字设置模拟电压。仅驱动高阻输入，不可直接接扬声器。';
    if((m=f.match(/^(RTC|LP)_GPIO(\d+)$/)))return (m[1]==='RTC'?'RTC 域的输入输出':'低功耗域的输入输出')+'编号 '+m[2]+'。用于低功耗外设，休眠时是否保持电平或能否唤醒需按睡眠模式配置。';
    if((m=f.match(/^U(\d+)(TXD|RXD|RTS|CTS)$/)))return 'UART'+m[1]+' 的'+serial[m[2]];
    if(f.startsWith('LP_UART_'))return '低功耗串口的'+serial[f.slice(8)];
    if((m=f.match(/^(?:USB|USB_FS)_D([+-])$/)))return 'USB 差分数据线的'+(m[1]==='+'?'正':'负')+'端。与另一根数据线成对使用，两线都要保留。';
    if(/^VDET_/.test(f))return '芯片管脚的另一名称，对应输入脚 GPIO'+n+'。读取模拟电压时使用上面的 ADC 通道。';
    if(/^(XTAL_32K|X32K)/.test(f))return '外接 32.768 kHz 晶振的'+(f.endsWith('_P')?' P 端':f.endsWith('_N')?' N 端':'连接端')+'，用于低频计时。晶振工作时不能同时接普通外设。';
    if(f.startsWith('CLK_OUT'))return '可配置时钟输出 '+f.slice(7)+'。适合给兼容器件提供时钟或用示波器观察频率。';
    if(f.startsWith('LED '))return '板载 RGB 灯的'+({Red:'红',Green:'绿',Blue:'蓝'}[f.slice(4)])+'色通道。低电平点亮，高电平熄灭。';
    if(f.startsWith('SDIO_DATA'))return 'SDIO 数据线 D'+f.slice(-1)+'。四位总线使用 D0～D3 并行传输，单线模式以 D0 为主。';
    if(/^(ZCD|PAD_COMP)/.test(f))return '模拟电压比较器端子 '+f.slice(-1)+'，用于判断输入与参考电压的高低关系，不提供连续的 ADC 数值。';
    if(/^D\d$/.test(f))return '内部 Flash 总线的数据线 '+f.slice(-1)+'。不要接传感器或指示灯。';
    if((m=f.match(/^(H|V|F|SUB)?SPI_?(.+)$/))){
      const role=m[2];
      if(/^CS\d/.test(role))return 'SPI 片选信号 '+role.slice(2)+'。主机选中相应从设备后才开始交换数据。';
      if(/^IO\d/.test(role))return '多线 SPI 的第 '+role.slice(2)+' 号数据线。八线传输时需要与其他数据脚一起使用。';
      if(role.startsWith('CLK_'))return 'SPI 差分时钟的 '+role[4]+' 端，配对使用。普通四线 SPI 不需要差分时钟。';
      if(spiRoles[role])return (m[1]==='SUB'?'辅助 SPI ':'SPI ')+spiRoles[role];
    }
    return '该复用信号的方向和限制请查阅本板原理图与芯片手册，确认板载连接后再使用。';
  }

  function pushButton(g,external=false,reed=false) {
    const part=reed?'常开干簧管':'常开按钮';
    const wires=[[g,part+'一端'],['GND',part+'另一端']];
    if(external)wires.push(['3V3','经 10 kΩ 上拉电阻接 '+g]);
    return example(reed?'门磁开关':'轻触按钮',wires,
      (external?'设为普通输入，必须保留外部上拉电阻。':'把 '+g+' 设为上拉输入（INPUT_PULLUP）。')+
      (reed?'磁铁远离时读到 1，靠近并吸合时读到 0。':'松开读到 1，按下读到 0。四脚按钮要选按下才相通的两脚。')+'电平改变后等待约 20 ms 再读一次，避免重复计数。');
  }
  const light = (g,fade=false) => example(fade?'LED 亮度调节':'外接红色 LED',[[g,'经 1 kΩ 电阻接 LED 正极'],['GND','LED 负极']],
    fade?'把 LEDC 通道映射到 '+g+'，选择 1 kHz、8 位分辨率。把占空比设为 0、64、192、255，观察灯从熄灭到逐渐变亮。':
      '将 '+g+' 设为输出，每隔半秒切换电平。高电平点亮，低电平熄灭。电阻用于限流，不能省略。');
  const thermometer = g => example('DS18B20 温度探头',[[g,'DQ 数据端'],['3V3','VDD 供电端'],['3V3','经 4.7 kΩ 电阻接 DQ'],['GND','传感器 GND']],
    '使用三线供电，按器件标注核对线序。若模块已有上拉，省去外接上拉。用 1-Wire 驱动搜索设备，发起温度转换，等转换完成再读。手握探头后读数会上升。');
  function capacitive(k,n) {
    const instruction=k==='p4'?'用 ESP-IDF 触摸驱动读取该通道，比较触摸前后的计数。':
      '在 Arduino 中打印 touchRead('+n+')。触摸后计数通常会'+(k==='esp32'?'降低':'升高')+'。';
    return example('铜箔触摸按键',[[gp(n),'短导线接一片铜箔']],
      '在铜箔上覆盖薄绝缘胶带，铜箔不接电源或地。'+instruction+'分别记录空闲和触摸值，把阈值放在两组数之间。');
  }
  function potentiometer(k,n,adc) {
    const classic=k==='esp32' && adc.startsWith('ADC2');
    return example('10 kΩ 电位器',[
      ['3V3','经 22 kΩ 固定电阻接电位器外脚 A'],['GND','电位器外脚 B'],[gp(n),'电位器中间滑动端']],
      (classic?'先关闭 Wi-Fi。':'')+'串联电阻把最高输入限制在约 1.03 V。选择覆盖此电压的衰减档，'+
      (k==='esp32'?'用 analogRead('+n+') 读取 '+adc+'。':'用 ADC 单次采样读取 '+adc+'。')+'缓慢转动旋钮，观察读数变化。原始数值需要校准才能换算成毫伏。');
  }
  const dac = n => example('可调模拟电压',[[gp(n),'万用表红表笔 · V 孔'],['GND','万用表黑表笔 · COM 孔']],
    '万用表选直流电压档。Arduino 中依次调用 dacWrite('+n+', 64) 和 dacWrite('+n+', 192)，每次间隔 2 秒。第二次读到的电压应明显更高。');
  function display(k) {
    const [sda,scl]=routes[k][0];
    return example('SSD1306 · I²C OLED',[[gp(sda),'SDA 数据'],[gp(scl),'SCL 时钟'],['3V3','模块 VCC'],['GND','模块 GND']],
      '选兼容 3.3 V 的四针 I²C 模块。'+(k==='p4'?'复用板上已有的总线和上拉，确认没有地址冲突。':'若两线没有上拉，各接 4.7 kΩ 到 3V3。将总线设为 100 kHz。')+
      '先扫描 7 位地址，再把扫描到的地址和屏幕分辨率传给 SSD1306 驱动，显示一行文字。');
  }
  function sensor(k) {
    const [clk,mosi,miso,cs]=routes[k][1];
    return example('BME280 · 四线 SPI',[[gp(clk),'SCK 时钟'],[gp(mosi),'SDI 或 DIN'],[gp(miso),'SDO 或 DOUT'],[gp(cs),'CSB 或 CS'],['3V3','模块 VCC'],['GND','模块 GND']],
      '选支持 3.3 V 和 SPI 的模块，确认 CSB 没有固定接高。按表指定 SPI 引脚，用模式 0、1 MHz。拉低 CSB，发 0xD0，再发一字节 0 并读回器件 ID，最后拉高 CSB。BME280 应返回 0x60。');
  }
  const serialPeer = example('第二块 3.3 V 串口开发板',[['GPIO17','对端 RX'],['GPIO16','对端 TX'],['GND','对端 GND']],
    '两块板分别供电，不并接电源正极。在这块板将 UART2 的 TX、RX 分别设为 GPIO17、GPIO16。双方设为 9600、8N1，发送一行文字，检查对端收到的内容。');
  const strapRoles = {
    esp32:{2:'下载模式选择',5:'SDIO 从机时序配置',12:'Flash 供电选择',15:'启动日志和 SDIO 从机时序配置'},
    s2:{45:'存储器供电选择',46:'启动模式和日志配置'},
    s3:{3:'JTAG 信号源选择',45:'存储器供电选择',46:'启动模式和日志配置'},
    c2:{8:'启动模式和日志配置'}, c3:{8:'启动模式和日志配置'},
    c5:{2:'启动配置',3:'SDIO 从机时序配置',7:'JTAG 信号源选择',25:'SDIO 从机时序配置',26:'启动模式选择',27:'启动模式和日志配置'},
    c6:{4:'SDIO 从机时序配置',5:'SDIO 从机时序配置',8:'启动模式和日志配置',15:'JTAG 信号源选择'},
    c61:{3:'SDIO 从机时序配置',4:'SDIO 从机时序配置',7:'JTAG 信号源选择',8:'启动模式和日志配置'},
    h2:{8:'启动模式和日志配置',25:'JTAG 信号源选择'},
    p4:{36:'启动模式和日志配置',37:'启动模式选择',38:'启动模式选择'},
    s31:{36:'存储器供电选择',37:'JTAG 信号源选择',60:'启动模式和日志配置'}
  };

  window.describePin = function describePin(k,h,p) {
    const [index,label,fn,hint,n]=p;
    const pos=h+' 第 '+index+' 脚';
    if(n==null)return utility(label,pos);
    const g=gp(n), alt=fn.split(/,\s*/).slice(1);
    const find=pattern=>alt.find(f=>pattern.test(f));
    const adc=find(/^ADC/),touch=find(/^TOUCH/),analogOut=find(/^DAC/);
    const inputOnly=(k==='esp32'&&n>=34)||(k==='s2'&&n===46);
    const strapping=hint.includes('启动配置脚');
    const functions=alt.map(f=>[f,explain(f,k,n)]);
    const special=(title,summary,caution,examples=[],capability='')=>{
      const list=capability?[[g,capability],...functions]:functions;
      return info(title,summary,list.length?list:[[g,summary]],examples,caution);
    };
    const anchor=pos+'对应 '+g+'。';
    const isClassic=k==='esp32';
    const strap=strapRoles[k]?.[n]||'启动模式选择';
    const resetTip=strapping?'上电和复位时会采样此脚，外设不能改变它的默认电平。':'';

    // Physically disconnected, internally occupied and variant-dependent pads.
    if(isClassic && n>=6 && n<=11)return special('Flash 总线 · 保留',
      '丝印 '+label+' 对应芯片内部的 '+g+'。处理器通过这组信号读取程序，开发板把它引到了排针，但应用不能随意复用。',
      '请留空，不要接按钮、LED、传感器或长导线，也不要在程序中改变方向和上下拉。');
    if(k==='p4'&&label.startsWith('NC('))return special('默认断开 · 板载专用',
      '括号中的 '+g+' 表示电路可选路径。出厂时它接到 '+(n===45?'SD 卡供电控制':'32.768 kHz 晶振')+'，与 '+pos+'没有连通。',
      '改软件配置不会让这根排针接通。保持原厂电路并另选空闲脚。');
    if(k==='s3'&&n>=35&&n<=37)return special('核对模组 · 八线存储器',
      anchor+'使用八线 Flash 或 PSRAM 的 WROOM-1/1U 以及 WROOM-2 会把它用于内部存储通信。只有确认模组没有占用这条线时，才可考虑作普通输入输出。',
      'N16R8 等八线配置请留空。看不清模组型号时，优先改用 GPIO4 或 GPIO5。');
    if(k==='s3'&&(n===47||n===48))return special('数字输入输出 · 先核对电压',
      anchor+'电平由 VDD_SPI 供电配置决定。若 VDD_SPI 为 1.8 V，这一脚也按 1.8 V 工作。'+(n===48?'首版板载 RGB 灯接此脚，v1.1 已移到 GPIO38。':''),
      '不要根据整板的 3V3 标识判断此脚电压。先核对具体模组，无法确认时换用 GPIO4。',
      [pushButton(g),pushButton(g,false,true)],'确认没有被占用后，可用内部上拉和无源触点检测开关，不引入外部电压。');
    if(label.startsWith('NC/'))return special('PSRAM 片选 · 按模组确认',
      '丝印 '+label+' 代表两种装配。'+(k==='c5'?'N8R8':'N8R2')+' 等带 SPI PSRAM 的型号将 '+g+' 用作片选，外部不可用。仅无对应 PSRAM 且引脚确实接通的模组可复用。',
      '未查明模组后缀前请留空。不要用试点 LED 的方式判断是否接通。',[], '无 PSRAM 的对应模组可引出数字输入输出。带 PSRAM 时该信号交由存储控制器管理。');
    if(k==='h2'&&(n===13||n===14))return special('低频晶振 · 按批次确认',
      anchor+'从工单 PW-2024-02-0362 起，板上默认安装 32.768 kHz 晶振，通向排针的串联电阻不装。早期板需核对实际装配。',
      '有晶振或排针断开时不能作 GPIO 实验。可选 GPIO12 接无源开关。');

    // Fixed board connections take priority over optional chip-level functions.
    if(k==='p4'&&[6,53,54].includes(n)){
      const role={6:'无线模组唤醒',53:'音频功放控制',54:'无线模组使能'}[n];
      return special('板载专用 · '+role,anchor+'该信号已分配给'+(n===53?'音频功放，播放音频时由板级驱动管理。':'板上的 ESP32-C6，负责'+role+'。'),
        '请保留板载连接。'+(n===6?'触摸实验可改用 GPIO4。':'测量模拟电压建议改用 GPIO20，避免影响板载设备。'));
    }
    if(k==='p4'&&(n===26||n===27))return special('屏幕控制 · USB FS',
      anchor+'官方 7 英寸屏幕接线用它控制'+(n===26?'背光亮度。':'屏幕复位。')+'不接屏幕时，这条线也连接全速 USB 接口。',
      '使用屏幕控制线时拔掉 USB FS 数据线。不要把 PWM 控制脚接到背光供电端。',
      [example('官方 7 英寸屏幕适配板',[['GPIO26','适配板 J6 · PWM'],['GPIO27','适配板 J6 · RST_LCD'],['GND','适配板 GND']],
        '这里只列控制线。断电后按官方指南另接 MIPI DSI 排线和适配板电源。用开发板支持包初始化 1024 × 600 屏幕，再调整背光亮度。')]);
    if(k==='p4'&&(n===7||n===8))return special('板载 I²C · 可扩展',
      anchor+'这是板载音频等设备使用的 I²C '+(n===7?'双向数据线。':'时钟线。')+'可以在地址不冲突的前提下接入另一块 3.3 V I²C 模块。',
      '先确认总线上拉和设备地址。接着板载设备时，不要切换成触摸输入或普通推挽输出。',[display(k)]);
    if(k==='s31'&&n===4)return special('板载以太网 · 中断输入',
      'GPIO4 经 R83 连接以太网 PHY 的中断信号。启用网络时由 PHY 通知主控处理事件。',
      '外设可能主动驱动这根线。不要设为输出或开启 DAC。外接按钮可改用 J2 第 10 脚 GPIO3。');
    if(alt.includes('BOOT'))return special('板载 BOOT · 按键输入',
      anchor+'正常启动并进入应用后，可以把板上已有的 BOOT 当作低电平有效的按钮，用它切换页面或触发一次采样。',
      '正常上电、复位时松开 BOOT。不要配置为推挽输出，以免按下时把输出短接到地。',
      [example('读取板载 BOOT',[[g,'板载 BOOT，已连接'],['GND','按键另一端，已连接']],
        '不用外接导线。程序启动后设置为上拉输入，每隔 20 ms 读一次。按下为 0，松开为 1。只在稳定地从 1 变为 0 时计数。')],'用输入模式读取按键状态。复位时的电平同时参与启动配置。');
    if(alt.includes('RGB LED'))return special('板载可寻址 RGB 灯',
      anchor+'这根数据线控制板上可编程彩灯。程序按顺序发送各颜色分量，灯内的控制器会保存最新颜色。',
      resetTip+(k==='s3'?'此处按 v1.1 接线，首版使用 GPIO48。':'')+'不要再接其他输出，也不要用普通高低电平切换来选色。',
      [example('让板载灯变色',[[g,'板载 RGB 灯 DIN，已连接']],
        '无需外接导线。用 ESP-IDF 的 led_strip 组件选择本板灯珠类型，灯珠数设为 1。给第 0 颗灯依次设置低亮度红色和蓝色，每次写完刷新，观察颜色切换。')],
      '此脚驱动灯珠的数据输入，亮度和颜色由发送的数据决定。');
    if(k==='c2'&&[0,1,8].includes(n)){
      const color={0:'红',1:'绿',8:'蓝'}[n];
      return special('板载 RGB · '+color+'色通道',
        'v1.1 采用共阳 RGB 灯。GPIO0、1、8 分别控制红、绿、蓝。把 '+g+' 拉低就能点亮'+color+'色，输出高电平熄灭。',
        resetTip+'板载灯是额外负载。模拟采样可改用 GPIO3。首版采用单线可寻址灯，控制方式不同。',
        [example('单独点亮'+color+'灯',[[g,'板载'+color+'色通道，已连接']],
          '不接外部电路。进入程序后将三路设置为输出并全部写高，再将 '+g+' 写低 1 秒后写高，观察该颜色亮起再熄灭。')]);
    }
    if(alt.includes('U0TXD')||alt.includes('U0RXD')){
      const tx=alt.includes('U0TXD');
      if(k==='p4')return special('UART0 · 启动配置',
        anchor+'可用作 UART0 的'+(tx?'发送端 TX。':'接收端 RX。')+'它还会影响芯片启动方式。调试程序优先使用板载 USB Serial/JTAG。',resetTip+'复位时不要让外部串口驱动此脚。');
      return special('串口 0 · '+(tx?'发送 TX':'接收 RX'),
        anchor+'它接到板载 USB 转串口芯片，'+(tx?'负责把日志或程序发送的数据传给电脑。':'负责接收电脑发送的烧录数据和串口命令。'),
        '烧录和串口调试时保留这条线。不能并接第二个发送端，也不能直接连传统 RS-232 电平。',
        [example(tx?'在电脑查看日志':'从电脑发送命令',[['板载 USB 转串口','电脑 USB 数据口']],
          '无需另接排针。固件将 UART0 设为 115200、8N1，电脑选择对应串口并使用相同设置。'+(tx?'让程序每秒发一次计数，监视器应连续显示递增数字。':'让程序收到字符后原样回传，再从监视器发送一个 A，检查回显。'))]);
    }
    if(find(/^USB_D/)){
      const c3=k==='c3';
      return special('原生 USB · '+(fn.includes('D+')?'D+':'D−'),
        anchor+(c3?'本板的 Micro-USB 接到串口桥，原生 USB 数据对单独引至 GPIO18 和 GPIO19。':'它与另一条 USB 数据线配对工作，负责原生 USB 通信。')+'只有在没有 USB 连接、也不再使用该接口时才考虑改作 GPIO。',
        'USB 传输或调试期间不要接外设。重新配置为 GPIO 可能使电脑上的原生 USB 端口消失。',
        c3?[]:[example('连接原生 USB',[['板上标有 USB 的接口','电脑 USB 数据口']],
          '保留两根数据线，不在排针上飞线。'+(k==='s2'?'先烧录 USB CDC 示例固件，再连接原生 USB 接口查看虚拟串口。':'在默认 USB 串口/JTAG 配置下，插入数据线后检查电脑是否出现对应串口。'))]);
    }
    if(strapping){
      if(k==='c3'&&n===2)return special('启动配置 · 建议上拉',
        anchor+'规格书将它列为启动配置脚。芯片通过 GPIO8、GPIO9 的组合选择 SPI 启动或联合下载模式，GPIO2 不决定这两种模式。',
        '建议让 GPIO2 在复位时保持上拉，减少毛刺。入门时可优先使用 GPIO4。',[],
        '复位后可以用作数字输入或输出。接入外设时要考虑它在下次上电时会输出什么电平。');
      const voltage=n===45&&(k==='s2'||k==='s3')||k==='s31'&&n===36||isClassic&&n===12;
      const risk=isClassic&&n===12?'启动时拉高此脚可能把 Flash 供电切到 1.8 V，导致无法启动。':
        voltage?'错误的上拉或下拉可能改变存储器供电，导致无法启动。':'不要让外接模块在复位时改变默认电平。';
      return special((inputOnly?'仅输入 · ':strap==='启动配置'?'':'启动配置 · ')+strap,
        anchor+'上电或复位时芯片读取该脚电平，用于'+(/^[A-Z]/.test(strap)?' ':'')+strap+'。应用启动后才可切换到其他允许的功能。',
        risk+(inputOnly?'此脚不能驱动输出。':'')+'初次接线建议另选普通 GPIO。',
        [],inputOnly?'只允许输入。不能驱动 LED 或输出 PWM。':'复位完成后可复用数字功能。外部接线在下次复位时仍会影响芯片。');
    }

    // Available GPIOs. Each example is a complete independent wiring option.
    const [i2c,spi]=routes[k];
    const sda=i2c.indexOf(n), spiRole=spi.indexOf(n);
    const safeADC=adc && !(k==='c3' && n===5);
    const isUART2=isClassic && (n===16||n===17);
    const tags=[inputOnly?'只能输入':'数字输入输出'];
    if(touch)tags.push('触摸');
    if(safeADC)tags.push('模拟采样');
    if(analogOut)tags.push('模拟输出');
    if(sda>=0)tags.push('I²C '+['SDA','SCL'][sda]);
    if(spiRole>=0)tags.push('SPI '+['SCK','MOSI','MISO','CS'][spiRole]);
    if(isUART2)tags.push('UART2');
    if(tags.length===1)tags.push(find(/^SDIO_/)?'SDIO':find(/^(LP|RTC)_GPIO/)?'低功耗 I/O':'PWM');
    const tips=[];
    if(inputOnly)tips.push('只能输入，且没有内部上下拉。接机械开关要加外部上拉或下拉电阻。');
    if(isClassic && adc?.startsWith('ADC2'))tips.push('Wi-Fi 运行时无法可靠使用 ADC2。联网采样请改用 GPIO34 等 ADC1 引脚。此限制不影响普通数字读写。');
    if(isUART2)tips.push('此接法适用于 WROOM-32E。换用 WROVER 时，GPIO16 和 GPIO17 留给内部存储。');
    if(k==='c3'&&n===5)tips.push('ADC2 受硬件限制，常规 ESP-IDF 驱动不支持在此采样。读取模拟量可选 GPIO3。');
    if(k==='c2'&&n===5)tips.push('ESP8684 只有 ADC1。此脚不能采样模拟电压，建议改用 GPIO3。');
    if(k==='s3'&&adc?.startsWith('ADC2'))tips.push('ADC2 不适用于常规连续 DMA 采样。本例采用单次采样，连续采样优先选 ADC1。');
    if(k==='s31'&&adc)tips.push('模拟通道名的 P、N 是物理端子标记。按当前 ESP-IDF 查询 GPIO 与单端通道的映射，先核对输入量程。');
    if(find(/^MT/))tips.push('用排针连接外部 JTAG 调试器时，保留这条调试线。');
    if(find(/^SDIO/))tips.push('用于 SDIO 总线时，不要同时连接其他模块。');
    if(find(/^(XTAL|X32K)/))tips.push('若板上装有 32.768 kHz 晶振且接入此脚，保留晶振接线。');
    const examples=[];
    if(isUART2)examples.push(serialPeer);
    if(sda>=0)examples.push(display(k));
    if(spiRole>=0)examples.push(sensor(k));
    if(analogOut)examples.push(dac(n));
    examples.push(pushButton(g,inputOnly));
    if(touch)examples.push(capacitive(k,n));
    if(safeADC&&k!=='s31')examples.push(potentiometer(k,n,adc));
    if(!inputOnly)examples.push(light(g,n%2===1));
    if(examples.length<3)examples.push(inputOnly||n%3===0?pushButton(g,inputOnly,true):thermometer(g));
    const role=inputOnly?'可读开关和传感器电平，不能输出。':
        '可读取开关状态，也能输出高低电平或 PWM 波形。';
    const summary=[anchor,
      inputOnly?'适合读取已分压的模拟信号，或用外部上拉电阻检测开关。':
      isUART2?'可与 '+gp(n===16?17:16)+' 组成第二路外接串口，保留下载串口给日志。':
      analogOut?'能采集旋钮电压，也能输出可调的模拟电压。输入和输出需分开测试。':
      sda>=0?'可与 '+gp(i2c[1-sda])+' 搭配接 I²C 模块，本例让它承担'+(sda?'时钟':'数据')+'信号。':
      spiRole>=0?'接 SPI 设备时，本例用它'+['输出同步时钟','向外设发送数据','读取外设返回的数据','拉低片选线，选中外设'][spiRole]+'。在程序中显式指定引脚。':
      touch&&safeADC?'可用按钮检测开关，用铜箔感应触摸，或通过 '+adc+' 读取电位器。输出模式还能驱动串有限流电阻的 LED。':
      touch?'可以读电容触摸电极，也可以切换到数字模式检测按钮或控制指示灯。':
      safeADC?'它支持模拟量输入，也可切换成数字输入检测开关，或输出 PWM 调光。':
      find(/^SDIO/)?'未启用 SDIO 时可以按普通 GPIO 配置。'+role:
      role,
      '以下接法每次选一种。'].join('');
    functions.unshift([g,role+(inputOnly?'':'大电流负载需要独立驱动电路。')]);
    if(sda>=0&&!find(/^(WIRE|I2C)_/))functions.push(['I²C '+['SDA','SCL'][sda],'本例通过引脚映射把这条线用于'+(sda?'时钟同步':'双向数据交换')+'。初始化时需指定两根线的 GPIO 编号。']);
    if(spiRole>=0&&!find(/^(V|H)SPI_/))functions.push(['SPI '+['SCK','MOSI','MISO','CS'][spiRole],'这是示例在软件中分配的信号。'+spiRoles[['SCK','MOSI','MISO','SS'][spiRole]]]);
    return info(tags.join(' · '),summary,functions,examples.slice(0,4),tips.join(''));
  };
})();
