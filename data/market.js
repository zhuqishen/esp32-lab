// Load after the project data and the dated offers. Each BOM row keeps its original index.
(() => {
  'use strict';
  const date = '2026-12-29';
  const offers = window.OFFERS || {};
  // Entry = display name, Taobao search terms, physical unit, selection constraints.
  const spec = {
    esp32: ['ESP32-DevKitC-32E V4','ESP32-DevKitC-32E V4','块','选板载天线的 WROOM-32E，4 MB Flash，左右各 19 针，带 Micro-B 转串口。'],
    s2: ['ESP32-S2-DevKitC-1-N8R2','ESP32-S2-DevKitC-1 N8R2','块','8 MB Flash、2 MB PSRAM，确认有 UART 和原生 USB 两个 Micro-B 口。'],
    s3: ['ESP32-S3-DevKitC-1-N16R8 v1.1','ESP32-S3-DevKitC-1 乐鑫科技','块','选 WROOM-1、PCB 天线、16 MB Flash 和 8 MB 八线 PSRAM，板载灯接 GPIO38，双 Micro-B。'],
    c2: ['ESP8684-DevKitM-1-H4X v1.1','ESP8684-DevKitM-1 H4X','块','选 ESP8684-MINI-1-H4X，确认三色灯共阳并由 GPIO0、1、8 分别驱动。旧版单线灯不适用。'],
    c3: ['ESP32-C3-DevKitM-1-N4X','乐鑫 ESP32-C3-DevKitM-1-N4X','块','选 MINI-1 模组、左右各 15 针、Micro-B 转串口的开发板。'],
    c5: ['ESP32-C5-DevKitC-1-N8R8 v1.2','乐鑫 ESP32-C5-DevKitC-1-N8R8 v1.2','块','按 v1.2 排针接线，8 MB Flash、8 MB PSRAM、板载天线，RGB 接 GPIO27。'],
    c6: ['ESP32-C6-DevKitC-1-N8 v1.2','乐鑫 ESP32-C6-DevKitC-1-N8 v1.2','块','8 MB Flash、板载天线、双 USB-C，RGB 接 GPIO8。核对 DevKitC-1 排针。'],
    h2: ['ESP32-H2-DevKitM-1-N4S','乐鑫科技 ESP32-H2','块','选 4 MB Flash、双 USB-C、板载 RGB 接 GPIO8 的 DevKitM。'],
    c61: ['ESP32-C61-DevKitC-1-N8R2 v2.0','ESP32-C61-DevKitC-1 N8R2','块','按 v2.0 排针接线，注意型号中的 C61，核对 J3 第 5、6 针分别是 GPIO23、22。'],
    s31: ['ESP32-S31-Function-CoreBoard-1','ESP32-S31 乐鑫 开发板','块','确认使用 ESP32-S31-WROOM-3、J2 双排针已焊接，带 USB-UART 接口。'],
    p4: ['ESP32-P4-Function-EV-Board','ESP32-P4-Function-EV-Board','块','先向商家确认主板版本和屏幕附件，主板价不能当作含屏套装价。'],
    lcd: ['7 英寸触摸屏和转接附件','ESP32-P4-Function-EV-Board EK79007 7寸 屏幕 转接板','套','核对 1024×600 EK79007 屏、GT911 触控、LCD 转接板、15 针 1.0 mm 异面排线、8 mm 和 20 mm 铜柱各 4 根。确认含 2 根母对母跳线。若板卡套装已含这套附件，可勾选已有。'],
    led: ['红色 LED · 5 mm','5mm 散光 红色 发光二极管 直插','只','直插散光红灯，长脚为正极，另串 330 Ω 电阻。'],
    r330: ['330 Ω 直插电阻','330欧 1/4W 直插 电阻 330R','只','核对 330 Ω，常见四色环为橙橙棕金。'],
    r1k: ['1 kΩ 直插电阻','1K 1/4W 直插 电阻','只','1 kΩ 即 1000 Ω，用于压电片串联限流。'],
    r10k: ['10 kΩ 直插电阻','10K 1/4W 直插 电阻','只','用两只等值 10 kΩ 电阻分压。核对一包至少有两只相同阻值。'],
    r100k: ['100 kΩ 直插电阻','100K 1/4W 直插 电阻','只','检查麦克风 SD 是否已有 100 kΩ 下拉。已有可勾选此行免购。'],
    button: ['两脚常开瞬时按钮','两脚 直插 轻触开关 常开 5.08mm 面包板','只','松手自动断开，优先选脚距 5.08 mm 的两脚直插款。自锁开关不适用。'],
    bread: ['170 孔免焊面包板','170孔 2.54mm 迷你 面包板 免焊','块','同侧每排五孔相通，2.54 mm 孔距。开发板放旁边，用跳线引入。'],
    mf: ['公对母杜邦线','杜邦线 公对母 15cm 2.54mm 40P','根','母头套排针，公头插面包板。'],
    ff: ['母对母杜邦线','杜邦线 母对母 15cm 2.54mm 40P','根','两端均为母头，用来直连已焊好公排针的板子和模块。'],
    mm: ['公对公杜邦线','杜邦线 公对公 15cm 2.54mm 40P','根','两端都是公针，可将探头线束的母头引到面包板。'],
    jump: ['三种杜邦线套装','杜邦线 120根 三种 组合套装','套','确认同一套含公对母、母对母、公对公三种线，建议每种 40 根，长 10～15 cm。'],
    clip: ['鳄鱼夹转公针线','鳄鱼夹 转公头 杜邦线 测试线','根','一端夹铜箔，一端为 2.54 mm 杜邦公针。五个键分别使用，不能用双头鳄鱼夹替代。'],
    foil: ['铜箔胶带','双导 铜箔胶带 20mm','卷','剪出五块约 2 cm 见方的琴键，夹子要接触金属面。家用铝箔也可以。'],
    tape: ['泡棉双面胶','可移除 泡棉双面胶 薄款','卷','用来固定小模块，避免压到元件、遮住传感器窗口或留下裸露接头。'],
    terminal: ['2P 接线端子','KF128 2P 2.54mm 接线端子','个','每个端子固定两根软线。选带 2.54 mm 插针的转接板，端子两脚接不同导通排。'],
    micro: ['Micro-B 数据线','Micro USB Micro-B 安卓 数据传输线','根','按电脑端接口选线，开发板端为 Micro-B。必须能传数据。'],
    usbc: ['USB-C 数据线','USB2.0 A公转Type-C公 数据传输线','根','开发板端为 USB-C，电脑端按接口选 USB-A 或 USB-C，确认支持数据传输。'],
    power: ['5 V USB 电源适配器','5V 2A USB 电源适配器 充电器','个','选择合规成品电源，输出端匹配所用线材。按设备所需电流选型，已有适用的充电器可复用。'],
    oled: ['SSD1306 OLED · 0.96 英寸','SSD1306 0.96寸 OLED 128x64 I2C 4针 白色 0x3C 已焊','块','白色 128×64 四针 I²C 屏，3.3 V 供电、板载上拉与复位，地址 0x3C。排除 SH1106 和 SPI 版。'],
    mic: ['INMP441 数字麦克风','INMP441 I2S 3.3V 六针 麦克风 已焊','块','3.3 V 六针 I²S 模块，带去耦，L/R 选声道，背面拾音孔保持畅通。'],
    soil: ['SEN0193 土壤湿度探头','DFRobot SEN0193 电容式 土壤湿度 Gravity 模拟','套','选 3.3 V 可用的模拟输出款，含 Gravity 三芯线。'],
    mpu: ['MPU6050 六轴模块','MPU6050 GY-521 3.3V AD0 已焊排针','块','带 AD0、X/Y 标识，支持 3.3 V 输入和总线上拉。AD0 接地使用 0x68。'],
    sht: ['SHT31-D 温湿度模块','SHT31-D 3.3V I2C 温湿度模块 已焊','块','选带 I²C 上拉和排针的 3.3 V 模块，默认地址 0x44。'],
    tof: ['VL53L0X 测距板','VL53L0X 3.3V 飞行时间 测距模块 稳压 电平转换','块','选兼容 Pololu 接线的 L0X 版，带稳压、电平转换和 I²C 上拉，地址 0x29。'],
    encoder: ['EC11 带按键编码器','EC11 KY-040 20脉冲 20定位 模块 带按键 旋钮帽','套','3.3 V 五针模块，含 CLK、DT、SW、+、GND，带旋钮帽。按键已包含。'],
    piezo: ['两线无源压电片','无源 压电陶瓷 蜂鸣片 带线 27mm','片','用 20～27 mm 外部驱动压电片，约 2 kHz 可发声，优先选带插针引线。低阻扬声器、电磁蜂鸣器不适用。'],
    reed: ['门磁和磁铁','两线 门磁 磁铁靠近导通 无源 干接点','套','选磁铁靠近时两线导通、离开时断开的无源触点。磁铁应随套装提供。'],
    float: ['两线常开浮球开关','两线 常开 浮球开关 低水位断开 液位 干接点','只','低水位断开，浮起后闭合。选带绝缘线和固定夹的无源款。'],
    stand: ['桌面支架','亚克力 L型 台卡 展示架 桌面','个','可用纸盒折叠代替，支架不能遮挡测距窗口。'],
    paper: ['卡纸与透明薄胶带','','份','自备卡纸固定五个琴键，薄胶带覆盖触摸面。'],
    card: ['硬卡板','','块','用现有硬纸板固定屏幕和六轴模块。'],
    host: ['已有电脑或 Home Assistant 主机','','台','按已有设备计算。只做本地提醒可以用电脑上的 ESPHome 命令行，新购主机费用另计。']
  };
  const cents = x => Math.round(x * 100);
  const offerFor = key => {
    const a = offers[key];
    if (!Array.isArray(a)) return null;
    const [ref,price,shop,note,status,size=1,unit=spec[key][2],skuId] = a;
    if (!/^[BT]\d+$/.test(ref) || !Number.isFinite(price) || price <= 0 ||
        !Number.isInteger(size) || size < 1 || !['list','sku'].includes(status)) return null;
    const host = ref[0] === 'T' ? 'https://detail.tmall.com/item.htm?id=' : 'https://item.taobao.com/item.htm?id=';
    const variant = typeof skuId==='string' && /^\d+$/.test(skuId) ? '&skuId='+skuId : '';
    return {url:host+ref.slice(1)+variant,price,shop:shop || '',note:note || '',status,size,unit};
  };
  const searchUrl = query => {
    if (!query) return '';
    const q = encodeURIComponent(query);
    return 'https://uland.taobao.com/sem/tbsearch?keyword='+q+'&page=1&q='+q+'&search_type=item&tab=all';
  };
  const orderCount = (need,size) => size > 1 ? Math.ceil(need / size) : need;
  const part = (key,need=1,weight=1,detail='') => ({key,need,weight,detail});
  const own = (key,detail='',need=1) => ({...part(key,need,0,detail),own:true});
  const wireTypes = ['mf','ff','mm'];
  // Prefer a single mixed pack if it covers the required types and is cheaper.
  const useKit = needs => {
    const kit = offerFor('jump');
    // A single lead cannot cover the other connector types. The mixed set is
    // offered in three equal strips, with size expressed as its total lead count.
    if (!kit || kit.size < 3 * Math.max(...needs)) return false;
    let total = 0;
    for (const [i,n] of needs.entries()) {
      if (!n) continue;
      const offer = offerFor(wireTypes[i]);
      if (!offer) return true;
      total += orderCount(n,offer.size) * cents(offer.price);
    }
    return cents(kit.price) <= total;
  };
  const wires = (needs,weight=1) => {
    const items = needs.map((n,i)=>n ? part(wireTypes[i],n) : null).filter(Boolean);
    const detail = '至少取用'+items.map(x=>spec[x.key][0].replace('杜邦线','')+' '+x.need+' 根').join('、')+'。';
    if (useKit(needs)) return [part('jump',1,weight,detail)];
    return items.map(x => part(x.key,x.need,weight/items.length,'此处需 '+x.need+' 根，建议 10～15 cm。'));
  };
  const kit = (mf,ff=0,extras=[],mm=0) => [part('bread',1,4),...wires([mf,ff,mm],3),...extras];
  const soilKit = useKit([3,0,3]);
  const bundledP4 = /(?:含|送|配有|带有)[^。；]{0,12}(?:杜邦线|跳线)/.test(offerFor('p4')?.note || '') &&
    !/(?:不含|缺|不送|另购|确认|核对)/.test(offerFor('p4').note);
  const lcdPower = [part('usbc',1,1,'这根线给 LCD 转接板 J1 的 USB-C 口单独供电。主板还要另一根数据线，两根同时使用。')];
  // Entries after the board, in the original BOM order. A string represents a single stock item.
  // Split combined lines into actual purchases. Weights only allocate an old estimate to missing prices.
  const plans = {
    blelab:['micro'], wifilab:['micro'],
    esp32: ['led','r330','bread',wires([2]),'micro'],
    s2: ['button','bread',wires([2]),'micro'],
    c2: ['micro'],
    c5: ['usbc'],
    c6: ['soil','r10k',soilKit ? wires([3,0,3]) : wires([0,0,3]),'bread',
      soilKit ? [own('mf','取自第 4 行三种杜邦线套装，已计价。若只备有公对公线，还需另备 3 根公对母线。',3)] : wires([3]),'usbc'],
    h2: ['usbc'],
    p4: ['usbc',lcdPower,'power','lcd'],
    c61: ['oled',wires([0,4]),'usbc'],
    c3: ['oled','button',kit(2,4),'micro'],
    s3: ['mic','r100k',kit(6,3),'button','micro'],
    s31: ['button',kit(2),'usbc'],
    beat: ['piezo','r330',[part('foil'),own('paper')],'clip',kit(7),'micro'],
    maze: ['mpu','oled',[part('tape'),own('card')],kit(12,1),'micro'],
    focus: ['encoder',wires([0,5]),'micro'],
    equalizer: ['mic','r100k','oled',kit(9,4),'micro'],
    climate: ['sht',wires([0,4]),'usbc'],
    radar: ['tof','stand',wires([0,4]),'usbc'],
    finder: ['piezo','r1k',kit(2),'usbc'],
    postcard: ['oled',wires([0,4]),'micro'],
    race: ['button',kit(3),'micro'],
    parking: ['button',kit(3),'usbc'],
    rain: ['float','oled','button',kit(4,3,[part('terminal',1,1,'浮球为裸线时使用，取一根公对公线接公共地。')],1),'usbc'],
    sketch: [bundledP4 ? [own('ff','屏幕套装已含背光与复位跳线，取两根即可。',2)] : wires([0,2]),'usbc',lcdPower,'power','lcd'],
    fridge: ['reed','piezo','r1k',kit(4,0,[part('terminal',2,1,'门磁和压电片若为两芯软线，各用一个。'),part('tape')]),
      'micro','power',[own('host')]]
  };

  // Identical wiring kits, separate "already have" selections per lesson.
  for (const [id,kitId] of Object.entries({lens:'esp32',linkmeter:'c3',recorder:'s3',level:'maze',drybox:'climate'})) plans[id]=plans[kitId];
  const wirePack = key => wireTypes.includes(key);
  const itemData = (entry,fallback,combined) => {
    const {key,need,detail} = entry;
    const [name,terms,piece,selection] = spec[key];
    const query = entry.own ? '' : terms;
    const search = searchUrl(query);
    const offer = entry.own ? null : offerFor(key);
    const status = entry.own ? 'own' : offer ? offer.status : 'pending';
    const count = entry.own ? 0 : offer ? orderCount(need,offer.size) : wirePack(key) ? 1 : need;
    const unit = offer?.unit || (wirePack(key) && !entry.own ? '包' : piece);
    const pack = offer?.size || null;
    const packNote = pack > 1 ? '每'+unit+'含 '+pack+' '+(key==='jump' ? '根' : piece)+'。' : '';
    const amount = offer ? cents(offer.price) * count / 100 : 0;
    const subtotal = offer && (combined || count>1) ? '本项小计 ¥'+amount.toFixed(2)+'。' : '';
    const note = [subtotal,detail,selection,packNote,offer?.note].filter(Boolean).join(' ');
    return {name,query,search,url:offer?.url || '',shop:offer?.shop || '',price:offer?.price ?? null,
      unit,note,date,status,count,estimate:status === 'pending' ? fallback : [amount,amount],
      key,need,piece,pack,unpriced:key==='lcd'&&!offer};
  };

  function lineData(entries,low,high) {
    // Preserve both old line totals exactly if all prices are missing. A quote replaces
    // its own share, leaving only the uncovered parts as estimates.
    const weight = entries.reduce((v,x)=>v+x.weight,0);
    let used = 0;
    return entries.map(entry=>{
      const amount = v => weight ? Math.round(cents(v)*used/weight) : 0;
      const before = [amount(low),amount(high)];
      used += entry.weight;
      return itemData(entry,[(amount(low)-before[0])/100,(amount(high)-before[1])/100],entries.length>1);
    });
  }

  for (const [id,plan] of Object.entries(plans)) {
    const p = window.PROJECTS[id];
    if (!p) continue;
    const parts = [p.board || id,...plan];
    // Append the separate screen at the end so saved checkbox indices stay valid.
    if (parts[0]==='p4') {
      p.bom[0]=['ESP32-P4-Function-EV-Board v1.5.2',1,0,0,''];
      p.bom.push(['屏幕与配套附件',1,0,0,'此项目必须使用触摸屏。整套配件未查到可确认的报价，合计暂不含这部分。']);
    }
    if (p.bom.length !== parts.length) throw Error('采购行数与项目不一致 '+id);
    p.market = [];
    // Original projects sometimes share one item array. Replace rows instead of mutating shared arrays.
    p.bom = p.bom.map(([name,qty,lo,hi,tip],i) => {
      const selection = parts[i];
      const entries = typeof selection === 'string' ? [part(selection,qty)] : selection;
      const items = lineData(entries,lo*qty,hi*qty);
      p.market.push(items);
      const single = items.length===1 && items[0].pack===1 && items[0].need===qty;
      const unitCost = bound => single ? items[0].price :
        items.reduce((sum,t)=>sum+cents(t.estimate[bound]),0)/100/qty;
      if (i===0) {
        tip = spec[parts[0]][3]+' 选已焊好排针的版本。';
        if (parts[0]==='p4') tip = spec.p4[3];
      }
      if (selection===lcdPower) tip = '转接板 J1 是 USB-C，匹配独立 5 V 电源，需与主板数据线同时使用。';
      if (id==='c6' && soilKit && i===3) tip = '这一套同时供给第 6 行。请核对至少含公对公、公对母各 3 根。';
      if (id==='c6' && soilKit && i===5) tip = '从第 4 行套装中取 3 根公对母线，本行不重复计费。';
      if (id==='sketch' && i===1) tip = bundledP4 ? '从开发板套装中取出两根，不再计费。' : '连接 PWM 和 RST_LCD。若套装中已经附带，勾选已有。';
      if (['c3','s3','s31','beat','maze','equalizer','race','parking','rain','fridge','finder','linkmeter','recorder','level'].includes(id) &&
          entries.some(x=>x.key==='bread')) {
        tip = '170 孔面包板配 2.54 mm 跳线。按下方规格选购，模块选已焊排针的版本。';
        if (id==='fridge') tip += '用可移双面胶在箱体外固定，裸线用接线端子并做好绝缘。';
        if (id==='finder') tip += '压电片贴绝缘垫，避免金属背面与电路接触。';
      }
      return [name,qty,unitCost(0),unitCost(1),tip];
    });
  }

  const statusName = {sku:'已核选款价',list:'页面参考价，需复核规格',pending:'估算，待核价',own:'自备或已包含'};
  window.marketCatalog = () => {
    const rows = [['材料','整包价（元）','包装','报价状态','记录日期','店铺','商品直达','淘宝搜索','选购说明','使用项目']];
    for (const key of Object.keys(spec)) {
      if (!spec[key][1]) continue;
      const x = itemData(part(key), [0,0], false);
      const projects = Object.values(PROJECTS).filter(p=>p.market.flat().some(t=>t.key===key && t.status!=='own'));
      const unit = x.pack>1 ? x.pack+(key==='jump'?'根':x.piece)+'/'+x.unit : x.unit;
      rows.push([x.name,x.price??'',unit,x.unpriced?'需另询价':statusName[x.status],x.date,x.shop,x.url,x.search,x.note,
        projects.map(p=>p.title).join('、')||'可单购替代同类套装']);
    }
    return rows;
  };
  window.marketRows = function marketRows(p,owned=[]) {
    const have = new Set(owned.map(Number));
    const rows = [['项目','清单行号','清单材料','整行用量','整行已有','采购分项','分项需求','需求单位',
      '每包装含量','包装单位','每包装标价（元）','原需包装数','待购包装数','分项预算下限（元）','分项预算上限（元）',
      '待购金额下限（元）','待购金额上限（元）','报价状态','记录日期','店铺','商品直达','淘宝搜索','搜索词','分项选购提示','整行说明']];
    p.bom.forEach(([name,qty,,,tip],i)=>{
      const skip = have.has(i);
      p.market[i].forEach((item,j)=>{
        const {name:label,need,piece,pack,unit,price,count,estimate:[lo,hi],status,date,shop,url,search,query,note}=item;
        rows.push([p.title,i+1,name,j===0?qty:'',skip?'是':'否',label,need,piece,pack ?? '',unit,price ?? '',count,
          skip?0:count,item.unpriced?'':lo,item.unpriced?'':hi,skip?0:item.unpriced?'':lo,skip?0:item.unpriced?'':hi,item.unpriced?'另询价，未计入合计':statusName[status],status==='own'?'':date,
          shop,url,search,query,note,j===0?tip:'']);
      });
    });
    return rows;
  };
})();
