(() => {
  const gold='#ffd44f',teal='#61eaca',aqua='#74d7ff',ruby='#ff7a77',light='#f3f8ff',dark='#111820',slate='#38434e';
  const rect=(x,y,w,h,r,fill,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attr}/>`;
  const circle=(x,y,r,fill,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
  const trace=(d,col,width=2,cls='')=>`<path d="${d}" stroke="${col}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none" class="${cls}"/>`;
  const text=(x,y,val,color=light,size=11,cls='')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}" font-weight="700" font-family="Consolas,monospace" class="${cls}">${val}</text>`;
  const led=(x,y,color,r=7,cls='')=>`<g class="${cls}">${circle(x,y,r*2,color,'opacity=".11"')}${circle(x,y,r*1.45,color,'opacity=".2"')}${circle(x,y,r,color)}${circle(x-r*.22,y-r*.24,r*.35,light,'opacity=".55"')}</g>`;
  const panel=(x,y,w,h,fill=dark)=>rect(x,y+3,w,h,10,'#080e14','opacity=".28"')+rect(x,y,w,h,10,fill,'stroke="#637485" stroke-width="1.5"');
  const pins=(x,y,n,d)=>Array.from({length:n},(_,i)=>rect(x+i*d,y,6,7,1,'#c4aa6f')+circle(x+i*d+3,y+3.5,1.6,dark)).join('');
  const times=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const name={
    s2:'USB 媒体键', c2:'反应计时器', c5:'双频信号表', c6:'土壤湿润指数',
    h2:'低功耗蓝牙骰子', p4:'触屏追点', c61:'OLED 网络时钟',s31:'摩斯电报'
  };
  const radio=(x,y,on=3)=>`<g transform="translate(${x} ${y})">${times(3,i=>trace(`M${-9*(i+1)} ${-8*(i+1)}q${9*(i+1)} ${-8*(i+1)} ${18*(i+1)} 0`,i<on?teal:slate,4,'ex-wave ex-wave'+i))}${circle(0,0,3.6,teal)}</g>`;
  const face=(n)=>[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[-1,1],[1,-1],[1,1]],[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]][n-1];
  const die=(n)=>`<g class="ex-die">${rect(123,24,86,86,16,'#c08b30')}${rect(123,18,86,86,16,gold)}${rect(129,24,74,74,12,'none','stroke="#fff2a3" stroke-width="2"')}${face(n).map(([x,y])=>circle(166+x*23,61+y*23,6.6,dark)).join('')}</g>`;
  const number=(x,n)=>{
    const mask=[63,6,91,79,102,109,125,7,127,111,64][n];
    return `<g transform="translate(${x} 49)">${['M5 0h15','M24 5v14','M24 27v14','M5 46h15','M1 27v14','M1 5v14','M5 23h15'].map((line,i)=>trace(line,mask&(1<<i)?aqua:'#1b3141',4.5)).join('')}</g>`;
  };
  const colorSignal=v=>v>=-60?teal:v>=-75?gold:ruby;
  const colorSoil=v=>v<30?'#ff9544':v<75?teal:aqua;
  const screens={
    s2:({playing=true,uart=false})=>panel(22,17,196,111)+
      `<g ${playing?'class="ex-spin"':''}>`+circle(78,72,44,slate)+[39,34,29,24].map(r=>circle(78,72,r,'none','stroke="#202934" stroke-width="3"')).join('')+
      trace('M44 63q5-18 23-25M89 106q17-6 23-25','#63717d',5)+circle(78,72,17,gold)+circle(78,72,5,dark)+`</g>`+
      text(167,43,uart?'UART':'USB HID',uart?ruby:teal,12)+
      [15,26,19,34,17,23,12].map((h,i)=>rect(136+i*10,70-h/2,5,h,2.5,playing?gold:slate,playing?`class="ex-eq" style="animation-delay:${-.31*i}s"`:'')).join('')+
      (playing?rect(159,96,5,14,1,light)+rect(170,96,5,14,1,light):'<path d="M162 95l13 8-13 8z" fill="#fff"/>'),
    c2:({lamp=1,score='248'})=>panel(19,33,202,78,'#2d4b50')+pins(33,36,16,11)+pins(33,101,16,11)+
      rect(31,50,91,46,6,dark)+[ruby,teal,aqua].map((color,i)=>i===lamp?led(49+i*27,73,color,8,'ex-pulse'):circle(49+i*27,73,8,slate)).join('')+
      rect(132,50,76,46,6,dark)+text(170,74,score,light,21)+text(170,89,'ms','#a4b9c3',10)+
      trace('M50 32V20H88M189 112v12h-36','#8098a5',1.4)+circle(91,20,3,gold)+circle(150,124,3,gold),
    c5:({db=-54,band=5})=>panel(21,20,198,103)+radio(68,78,db>=-60?3:db>=-75?2:1)+text(67,103,band+' GHz',light,12)+
      trace('M108 36v70',slate,1.5)+
      times(5,i=>rect(124+i*15,78-(12+i*8),10,12+i*8,2,db>=-91+i*9?colorSignal(db):slate,'class="ex-bars"'))+
      text(158,101,db+' dBm',light,13)+led(202,34,colorSignal(db),4),
    c6:({soil=57})=>{
      const col=colorSoil(soil);
      return trace('M34 126H205','#81908d',1.5)+
        `<g class="ex-leaves">${trace('M88 87V41Q89 30 98 23M88 64L69 47M89 53l16-17','#36845a',5)}
        <path d="M87 59Q49 62 44 25Q81 24 87 59" fill="#45b878"/>
        <path d="M89 48Q98 12 135 18Q133 47 89 48" fill="#8bdd85"/>
        <path d="M88 74Q114 45 135 63Q126 85 88 74" fill="#65cd87"/>
        ${trace('M58 36l25 19M95 43l25-17','#216e51',2)}</g>`+
        '<path d="M51 80h75l-9 39q-1 6-8 6H68q-7 0-8-6z" fill="#c26a48"/>'+
        rect(46,77,84,14,4,'#f59b67')+rect(57,77,63,4,2,'#6b4538')+
        `<g transform="rotate(14 115 96)">${rect(111,47,9,59,2,'#313d41')}${rect(107,45,17,21,3,'#275b55')}${circle(115,52,2.6,gold)}</g>`+
        trace('M125 49C149 19 143 111 164 80','#7a8c9f',2)+panel(156,28,55,90)+
        led(183,47,col,5,'ex-pulse')+rect(168,64,30,26,3,slate)+rect(168,90-soil*.26,30,soil*.26,2,col)+
        text(183,107,soil,light,13);
    },
    h2:({n=5,count=0,on=true})=>panel(22,16,66,111)+rect(28,24,54,91,6,'#1f2d42')+
      trace('M42 54l23 23-10 8V46l10 8-23 23',aqua,3)+text(55,103,'READ',teal,10)+
      trace('M87 63h30',aqua,2,'ex-data')+die(n)+
      times(6,i=>circle(131+i*14,126,3.4,count>i||(!count&&i<n&&on)?aqua:'#6b7887'))+
      (on?led(103,94,aqua,5):circle(103,94,5,slate)),
    p4:()=>panel(17,10,206,123,'#28343f')+rect(24,17,192,109,6,'#101a32')+
      text(120,35,'HITS    03 / 10',light,11)+
      trace('M55 58L141 105L170 63','#5a7382',2,'ex-data')+
      [circle(55,58,7,slate),circle(141,105,7,slate),circle(170,63,26,teal,'opacity=".18" class="ex-pulse"'),circle(170,63,17,teal),text(170,67,'TAP',dark,11)].join(''),
    c61:({clock='0825'})=>panel(16,18,208,108,'#30516f')+rect(26,30,188,84,4,'#0a121b')+
      [47,82,133,168].map((x,i)=>number(x,clock[i]==='-'?10:+clock[i])).join('')+
      (clock[0]==='-'?'':`<g class="ex-colon">${circle(120,62,3,aqua)}${circle(120,84,3,aqua)}</g>`)+
      pins(91,119,4,17)+circle(24,25,3,gold)+circle(216,25,3,gold),
    s31:({letters='SOS',bits='...',down=false})=>panel(16,16,208,72)+text(120,44,letters.slice(-9)||'_',teal,24)+
      `<g class="ex-keybits">${times(bits.length,i=>rect(120-bits.length*15+i*30+(bits[i]==='.'?11:4),60,bits[i]==='.'?8:22,8,4,gold))}</g>`+
      trace('M43 87v23q0 10 12 10h19','#768890',3)+rect(67,118,104,13,5,'#434f5d')+
      rect(87,107,64,11,2,slate)+rect(79,down?108:98,80,12,4,gold,'class="ex-keycap"')+circle(75,124,3,'#202d31')+circle(163,124,3,'#202d31')
  };
  const art=(key,state={})=>Object.hasOwn(screens,key)?`<svg class="ex-art" viewBox="0 0 240 144" width="240" height="144" role="img" aria-label="${name[key]}" xmlns="http://www.w3.org/2000/svg">${screens[key](state)}</svg>`:'';
  window.experimentArt=key=>art(key);

  const initial={
    s2:()=>({playing:false,uart:false}),c2:()=>({lamp:-1,score:'----',best:null,phase:'ready'}),
    c5:()=>({db:-56,band:2.4,values:{'2.4':-56,5:-74}}),
    c6:()=>({soil:50}),h2:()=>({n:1,count:0,on:false}),p4:()=>({hits:-1}),
    c61:()=>({clock:'----',offset:8,connected:false}),
    s31:()=>({bits:'',letters:'',down:false,auto:true})
  };
  const button=(cmd,label,primary=false,pressed=null)=>`<button type="button" data-ex-cmd="${cmd}" ${primary?'class="ex-primary"':''} ${pressed==null?'':`aria-pressed="${pressed}"`}>${label}</button>`;
  const slider=(label,min,max,value)=>`<label class="ex-range"><span>${label}</span><output>${value}</output><input type="range" min="${min}" max="${max}" value="${value}" aria-label="${label}"></label>`;
  const configs={
    s2:['试按多媒体键','切换 USB 接口，再按播放键。代码只在电平稳定 25 毫秒后发送一次按键报告。',button('usb','原生 USB',false,true)+button('uart','UART',false,false)+button('press','按一下播放键',true),'原生 USB 已连接，播放器暂停。'],
    c2:['试试你的反应速度','点开始后等待绿灯，再点同一个按钮。红灯时抢跑会亮蓝灯，绿灯亮起后有 5 秒作答。',button('react','开始挑战',true),'等待开始。计时使用浏览器时钟。'],
    c5:['比较两个频段','切换频段，拖动滑杆模拟不同位置的实测值。RSSI 越接近 0，信号越强。',button('low','2.4 GHz',false,true)+button('high','5 GHz',false,false)+slider('接收信号强度（dBm）',-90,-35,-56),''],
    c6:['给盆栽浇水','拖动滑杆或切换土样。程序把示例干土读数 1850 映射到 0，湿土读数 950 映射到 100。',button('dry','偏干土')+button('wet','刚浇水')+slider('湿润指数',0,100,50),''],
    h2:['从手机读一次点数','模拟手机读取 BLE 特征值。H2 将点数作为一个字节发回手机，主循环按同样的次数闪灯。',button('roll','读取点数',true),'等待发起 Read 请求。'],
    p4:['触屏追点挑战','点 START 开始，跟着圆点依次点中 10 次。坐标按配套 1024 × 600 屏幕换算。',button('restart','回到起点'),'等待开始。点击空白区域不计分。'],
    c61:['给 OLED 校时','先连网校时，再切换时区。这里用浏览器时钟模拟 SNTP 授时，板上的程序使用北京时间。',button('sync','联网校时',true)+button('beijing','北京',false,true)+button('utc','UTC',false,false),'尚未收到时间，四位数字先显示横线。'],
    s31:['发送摩斯电码','按住电键，短于 300 毫秒发点，长按发划。松手 0.8 秒后解码。也可直接点选符号，试试三短、三长、三短。',button('key','按住发报',true)+button('dot','短点 ·')+button('dash','长划 −')+button('auto','自动分字',false,true)+button('finish','分字')+button('clear','清空'),'GPIO3 处于高电平，等待输入。']
  };
  function readout(k,s){
    if(k==='c5'){
      const {db,band}=s;
      return `${band} GHz · ${db} dBm · ${db>=-60?'绿灯，信号强':db>=-75?'黄灯，信号中等':'红灯，信号弱'}。分界值为 −60 和 −75 dBm。`;
    }
    if(k==='c6'){
      const v=s.soil;
      return `ADC 原始值 ${1850-9*v} · 指数 ${v}/100 · ${v<30?'橙灯，土壤偏干':v<75?'绿灯，湿度适中':'蓝灯，土壤较湿'}。`;
    }
    return configs[k][3];
  }
  const board=()=>`<div class="ex-touch"><div class="ex-hits">0 / 10</div><button type="button" data-ex-cmd="tap" class="ex-target">START</button></div>`;
  window.experimentDemo=k=>{
    if(!Object.hasOwn(configs,k))return '';
    const [title,description,controls]=configs[k],s=initial[k]();
    return `<section class="experiment" data-experiment="${k}" aria-label="${title}">
      <div class="ex-stage">${k==='p4'?board():art(k,s)}</div>
      <div class="ex-main"><small>交互模拟</small><h2>${title}</h2><p>${description}</p>
      <div class="ex-actions">${controls}</div>
      <div class="ex-status" role="status" aria-atomic="true">${readout(k,s)}</div></div>
    </section>`;
  };
  const states=new WeakMap(),pending=new Map();
  function start(root){
    if(!states.has(root))states.set(root,initial[root.dataset.experiment]());
    return states.get(root);
  }
  function cancel(root){
    clearTimeout(pending.get(root));
    pending.delete(root);
  }
  function later(root,ms,fn){
    cancel(root);
    pending.set(root,setTimeout(()=>{
      pending.delete(root);
      if(root.isConnected)fn();
    },ms));
  }
  function cleanup(){for(const root of pending.keys())cancel(root)}
  window.addEventListener('hashchange',cleanup);
  window.addEventListener('pagehide',e=>{if(!e.persisted)cleanup()});
  const btn=(r,cmd)=>r.querySelector(`[data-ex-cmd="${cmd}"]`);
  const mark=(r,cmd,on)=>btn(r,cmd).setAttribute('aria-pressed',String(on));
  const report=(r,txt)=>r.querySelector('.ex-status').textContent=txt;
  function draw(root,message){
    const k=root.dataset.experiment,s=start(root);
    if(k!=='p4')root.querySelector('.ex-stage').innerHTML=art(k,s);
    if(message!=null)report(root,message);
  }
  function setSlider(root,s){
    const k=root.dataset.experiment,value=k==='c5'?s.db:s.soil;
    root.querySelector('input').value=value;
    root.querySelector('output').textContent=value;
    draw(root,readout(k,s));
  }
  document.addEventListener('input',e=>{
    if(!e.target.matches('.experiment .ex-range input'))return;
    const root=e.target.closest('.experiment'),s=start(root);
    if(root.dataset.experiment==='c5')s.values[s.band]=s.db=Number(e.target.value);
    else s.soil=Number(e.target.value);
    setSlider(root,s);
  });
  function media(root,s,cmd){
    if(cmd==='press'){
      if(s.uart)return report(root,'UART 只用于烧录和串口通信。换到原生 USB，再按一次。');
      s.playing=!s.playing;
    }else{
      s.uart=cmd==='uart';
      mark(root,'usb',!s.uart);mark(root,'uart',s.uart);
    }
    draw(root,`${cmd==='press'?'GPIO4 拉低 → HID 报告发送后释放':s.uart?'已切换至 UART':'已接入原生 USB'} · ${s.playing?'模拟播放中':'已暂停'}。`);
  }
  function reaction(root,s){
    const key=btn(root,'react');
    function finish(message,lamp,score='----'){
      cancel(root);
      Object.assign(s,{phase:'ready',score,lamp});
      key.textContent='再来一轮';
      draw(root,message+(s.best!==null?` 最佳 ${s.best} ms。`:''));
    }
    if(s.phase==='red')return finish('抢跑了！蓝灯亮，GPIO8 输出低电平。',2);
    if(s.phase==='green'){
      const ms=Math.round(performance.now()-s.start);
      if(ms>=5000)return finish('本轮超时，未记录成绩。',-1);
      s.best=Math.min(s.best??Infinity,ms);
      return finish(`本轮 ${ms} ms。`,1,ms);
    }
    Object.assign(s,{phase:'red',lamp:0,score:'----'});
    key.textContent='按下 BOOT';
    draw(root,'红灯，等待变绿。GPIO0 输出低电平。');
    later(root,1500+Math.random()*2500,()=>{
      Object.assign(s,{phase:'green',lamp:1,start:performance.now()});
      draw(root,'绿灯！现在按下 BOOT，GPIO9 将被拉低。');
      later(root,5000,()=>finish('本轮超时，未记录成绩。',-1));
    });
  }
  const reduce=()=>document.documentElement.dataset.still==='true'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function roll(root,s){
    if(s.rolling)return;
    Object.assign(s,{rolling:true,n:1+Math.floor(Math.random()*6),count:0,on:false});
    const b=btn(root,'roll');
    b.setAttribute('aria-disabled','true');
    b.textContent='正在读取…';
    root.querySelector('.ex-stage').classList.add('ex-rolling');
    draw(root,'手机发送 Read，等待点数返回。');
    function pulse(){
      root.querySelector('.ex-stage').classList.remove('ex-rolling');
      if(reduce()){
        s.count=s.n;
        s.on=false;
        s.rolling=false;
        b.removeAttribute('aria-disabled');
        b.textContent='再掷一次';
        draw(root,`手机收到 0${s.n} · ${s.n} 个亮点代表闪灯次数。`);
        return;
      }
      s.on=true;s.count++;
      draw(root,s.count===1?`手机收到 0${s.n}，点数为 ${s.n}。`:null);
      later(root,160,()=>{
        s.on=false;draw(root);
        if(s.count<s.n)later(root,230,pulse);
        else{
          s.rolling=false;
          b.removeAttribute('aria-disabled');
          b.textContent='再掷一次';
          report(root,`手机收到 0${s.n} · GPIO8 共闪 ${s.n} 次。`);
        }
      });
    }
    later(root,260,pulse);
  }
  const route=[[60,100],[740,350],[420,185],[100,400],[836,95],[500,395],[245,210],[690,120],[340,360],[800,415]];
  function touch(root,s,cmd){
    const key=btn(root,'tap');
    if(cmd==='restart')s.hits=-1;
    else if(s.hits<0){s.start=performance.now();s.hits=0}
    else s.hits++;
    const finished=s.hits===10;
    const loc=route[s.hits]||[448,236];
    key.style.left=`${(loc[0]+64)/1024*100}%`;
    key.style.top=`${(loc[1]+64)/600*100}%`;
    key.textContent=s.hits===-1?'START':finished?'AGAIN':'TAP';
    root.querySelector('.ex-hits').textContent=`${Math.max(0,s.hits)} / 10`;
    if(finished){
      const elapsed=Math.round(performance.now()-s.start);
      s.best=Math.min(s.best??Infinity,elapsed);
      report(root,`10 次命中！本轮 ${elapsed} ms，最佳 ${s.best} ms。`);
      s.hits=-1;
    }else report(root,s.hits<0?configs.p4[3]:`已点中 ${s.hits} 次 · 下一点左上角坐标 (${loc[0]}, ${loc[1]})。`);
  }
  function clock(root,s,cmd){
    if(cmd!=='sync'){
      s.offset=cmd==='utc'?0:8;
      mark(root,'beijing',s.offset===8);mark(root,'utc',s.offset===0);
    }
    function tick(){
      const now=new Date(Date.now()+s.offset*3600000);
      const hhmm=now.toISOString().slice(11,16);
      s.clock=hhmm.replace(':','');
      draw(root,`${s.offset?'北京时间':'协调世界时'} ${hhmm} · 两个时区相差 8 小时。`);
      later(root,60000-Date.now()%60000,tick);
    }
    if(cmd!=='sync'){
      if(s.connected)tick();
      else if(!s.syncing)report(root,`已选择${s.offset?'北京时间':'UTC'}，请先联网校时。`);
      return;
    }
    if(s.syncing)return;
    const b=btn(root,'sync');
    Object.assign(s,{syncing:true,clock:'----',connected:false});
    b.setAttribute('aria-disabled','true');
    draw(root,'1 / 3　连接 2.4 GHz Wi-Fi，获取 IP 地址。');
    later(root,750,()=>{
      report(root,'2 / 3　SNTP 请求网络时间，等待服务器回应。');
      later(root,850,()=>{
        Object.assign(s,{connected:true,syncing:false});
        b.textContent='重新校时';
        b.removeAttribute('aria-disabled');
        tick();
      });
    });
  }
  const morse='.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(' ');
  function finish(root,s){
    if(!s.bits||s.down)return;
    cancel(root);
    const bits=s.bits,index=morse.indexOf(bits),letter=index<0?'?':String.fromCharCode(65+index);
    s.letters=(s.letters+letter).slice(-9);
    s.bits='';
    draw(root,`${bits} → ${letter}　已收到 ${s.letters}${index<0?'。此组合没有对应字母。':''}`);
  }
  function send(root,s,symbol,info){
    if(s.bits.length<5)s.bits+=symbol;
    draw(root,`${info} · 当前电码 ${s.bits} ${s.auto?'':'，点「分字」解码。'}`);
    if(s.auto)later(root,800,()=>finish(root,s));
  }
  function pressKey(root){
    const s=start(root);if(s.down)return;
    cancel(root);s.down=true;s.start=performance.now();
    draw(root,'GPIO3 已拉低，松开电键记录时长。');
  }
  function releaseKey(root){
    const s=start(root);if(!s.down)return;
    s.down=false;
    const ms=Math.round(performance.now()-s.start);
    send(root,s,ms<300?'.':'-',`按下 ${ms} ms`);
  }
  const keySelector='.experiment [data-ex-cmd="key"]';
  document.addEventListener('pointerdown',e=>{
    const key=e.target.closest(keySelector);
    if(!key||!e.isPrimary||e.button!==0)return;
    key.setPointerCapture?.(e.pointerId);
    pressKey(key.closest('.experiment'));
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture','focusout'])document.addEventListener(event,e=>{
    if(e.target.matches(keySelector))releaseKey(e.target.closest('.experiment'));
  });
  for(const event of ['keydown','keyup'])document.addEventListener(event,e=>{
    if(!e.target.matches(keySelector)||![' ','Enter'].includes(e.key))return;
    e.preventDefault();
    if(!e.repeat)(event==='keydown'?pressKey:releaseKey)(e.target.closest('.experiment'));
  });
  document.addEventListener('click',e=>{
    const target=e.target.closest('.experiment [data-ex-cmd]');
    if(!target)return;
    const root=target.closest('.experiment'),cmd=target.dataset.exCmd,s=start(root);
    switch(root.dataset.experiment){
      case 's2':return media(root,s,cmd);
      case 'c2':return reaction(root,s);
      case 'c5':
        s.band=cmd==='low'?2.4:5;s.db=s.values[s.band];
        mark(root,'low',s.band===2.4);mark(root,'high',s.band===5);
        return setSlider(root,s);
      case 'c6':s.soil=cmd==='dry'?10:90;return setSlider(root,s);
      case 'h2':return roll(root,s);
      case 'p4':return touch(root,s,cmd);
      case 'c61':return clock(root,s,cmd);
      case 's31':
        if(s.down)return;
        if(cmd==='finish')return finish(root,s);
        if(cmd==='auto'){
          s.auto=!s.auto;mark(root,'auto',s.auto);cancel(root);
          report(root,s.auto?'松手 0.8 秒后自动解码。':'手动分字模式。输入完一个字母，点「分字」。');
          if(s.auto&&s.bits)later(root,800,()=>finish(root,s));
        }else if(cmd==='clear'){
          cancel(root);s.bits='';s.letters='';draw(root,configs.s31[3]);
        }else if(cmd==='dot'||cmd==='dash'){
          send(root,s,cmd==='dot'?'.':'-',cmd==='dot'?'短按 100 ms':'长按 500 ms');
        }
    }
  });
})();
