// 每格用 100 个横坐标单位，游标位于 50。时序示意用逻辑电平，不表示实际频率或电压。
(() => {
  const icons = {
    trace: 'M2 13h4V6h5v12h5v-7h6',
    prev: 'M6 5v14m12-13-9 6 9 6Z',
    next: 'M18 5v14M6 6l9 6-9 6Z',
    play: 'M7 5l11 7-11 7Z',
    pause: 'M8 5v14m8-14v14',
    again: 'M4 10a8 8 0 1 1 1 7M4 4v6h6'
  };
  const icon = k => `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}" stroke="currentColor" stroke-width="${k==='pause'?3:2}" stroke-linecap="round" stroke-linejoin="round" fill="${k==='play'?'currentColor':'none'}"/></svg>`;
  const bits = (v,n=8) => v.toString(2).padStart(n,'0');
  const step = (label, title, detail) => ({ label, title, detail });
  // 每行的 transitions 是 [时间, 电平]。start/end 之外不绘制驱动电平。
  function line(name, color, transitions, end, sample=false) {
    return {name,color,transitions,end,sample};
  }
  function data(name,color,seq,offset=0,end) {
    return line(name,color,[...seq].map((b,i)=>[offset+100*i,+b]),end,true);
  }
  function clock(name,count,start=0) {
    return line(name,'gold',[[0,0],...Array.from({length:count},(_,i)=>{
      const x=(i+start)*100;
      return [[x+50,1],[x+100,0]];
    }).flat()]);
  }
  const address = bits(0x3c,7);
  const tx = [...bits(0x53)].reverse().join('');
  const mosi = bits(0x96), miso = bits(0x3d);
  const stereo = bits(0x59)+bits(0xae);
  const lessons = {
    i2c: {
      tab:'I²C', title:'向地址 0x3C 写入', rule:'7 位地址 · 高位先发',
      bands:[[1,'S'],[7,'地址 0x3C'],[1,'W'],[1,'A']],
      lines:[
        line('SCL','gold',[[0,1],[75,0],...Array.from({length:9},(_,i)=>[[125+i*100,1],[175+i*100,0]]).flat()]),
        line('SDA','mint',[[0,1],[50,0],...[...address+'00'].map((v,i)=>[100+i*100,+v])],undefined,true)
      ],
      steps:[
        step('S','起始条件','总线空闲时两条线都为高。主机保持 SCL 为高，把 SDA 拉低，通知所有设备开始传输。'),
        ...[...address].map((v,i)=>step(v,`地址位 A${6-i} = ${v}`,i===6
          ? '七位地址已齐。按发送顺序读出 0111100，即 0x3C。下一拍决定读还是写。'
          : `主机趁 SCL 为低时准备数据，在高电平期间保持 SDA 稳定。已读到 ${address.slice(0,i+1)}，还差 ${6-i} 位地址。`)),
        step('0','读写位为 0，主机写入','主机把 0 接在地址后面，线上首字节是 01111000，即 0x78。若接口要求 7 位地址，仍填写 0x3C。'),
        step('0','第 9 拍，设备应答 ACK','主机释放 SDA，被寻址设备接手拉低。高电平期间若读到 1 则为 NACK。本例已收到 ACK，接下来才能写数据。')
      ]
    },
    uart: {
      tab:'UART', title:'发送字符 S · 0x53', rule:'8N1 · 低位先发',
      bands:[[1,'起'],[8,'8 位数据'],[1,'停']],
      lines:[line('TX','mint',[[-14,1],[0,0],...[...tx+'1'].map((b,i)=>[100+i*100,+b])],undefined,true)],
      steps:[
        step('0','起始位为低电平','TX 空闲时为高。接收端检测到下降沿，按双方约定的波特率计时，在每位中间附近采样。'),
        ...[...tx].map((v,i)=>step(v,`数据位 D${i} = ${v}`,i===7
          ? '按 D7 到 D0 重排，得到 01010011，即字符 S 的编码 0x53。8N1 不设校验位，下一位就是停止位。'
          : `第 ${i+1} 个数据位的权值是 ${2**i}。接收端将这一位记在第 ${i} 位，当前低 ${i+1} 位是 ${tx.slice(0,i+1).split('').reverse().join('')}。`)),
        step('1','停止位为高电平','一帧有 1 个起始位、8 个数据位、0 个校验位和 1 个停止位。以 9600 波特发送，10 位共用约 1.04 毫秒。')
      ]
    },
    spi: {
      tab:'SPI', title:'同时收发一个字节', rule:'模式 0 · CPOL 0 / CPHA 0',
      bands:[[1,'选'],[8,'MOSI 0x96 · MISO 0x3D'],[1,'释']],
      lines:[
        line('CS','lilac',[[0,1],[50,0],[950,1]]),
        clock('SCK',8,1),
        data('MOSI','mint',mosi,100,926),
        data('MISO','coral',miso,100,926)
      ],
      steps:[
        step('↓','片选 CS 拉低','主机选中从设备。模式 0 的 SCK 空闲为低，双方在第一个上升沿之前就要准备好最高位。'),
        ...[...mosi].map((v,i)=>step(v,`上升沿 ${i+1} · D${7-i}`,`主机从 MISO 读入 ${miso[i]}，从设备同时从 MOSI 读入 ${v}。${i===7?'双方都收齐了 8 位。':'下一个下降沿可切换到下一位。'}`)),
        step('↑','传输完成，CS 拉高','最后一个下降沿后，时钟回到低电平。主机发送了 0x96，同时收到了 0x3D。图中空白段不表示数据值。')
      ]
    },
    i2s: {
      tab:'I²S', title:'左右声道交替传输', rule:'Philips 格式 · 每声道示例 8 位',
      bands:[[1,'前'],[8,'左声道'],[8,'右声道']],
      lines:[
        clock('BCLK',17),
        line('WS','lilac',[[-14,1],[0,0],[800,1],[1600,0]]),
        data('SD','mint','0'+stereo)
      ],
      steps:[
        step('0','WS 先切换到低电平','当前 SD 仍在传上一帧右声道的最低位。标准 I²S 让 WS 提前一拍变化，下一拍才送左声道最高位。'),
        ...[...stereo].map((v,i)=>{
          const left=i<8, side=left?'左':'右', bit=7-i%8;
          const explain=bit===0
            ? `WS 已${left?'升高':'降低'}，这一拍仍属${side}声道。${side}声道采样字为 ${left?'0x59':'0xAE'}，下一拍才是${left?'右':'下一帧左'}声道。`
            : bit===7
              ? `距离 WS ${left?'拉低':'拉高'}已过一拍。${side}声道从最高位开始，接收端在 BCLK 上升沿读取 SD。`
              : `本例在 BCLK 下降沿准备数据，上升沿读取。${side}声道已读入 ${8-bit} 位，依次是 ${stereo.slice(left?0:8,i+1)}。`;
          return step(v,`${side}声道 D${bit} = ${v}`,explain);
        })
      ]
    }
  };

  const makeTab = (key,active) => `<button type="button" data-sigt-tab="${key}" aria-pressed="${key===active}">${lessons[key].tab}</button>`;
  const controls = (action, content, label) => `<button type="button" data-sigt-action="${action}" aria-label="${label}" title="${label}"${action==='prev'?' disabled':''}>${content}</button>`;
  function level(track,i) {
    const x=i*100+50;
    if(track.end!=null && x>track.end)return null;
    let bit=null;
    for(const [at,next] of track.transitions) {
      if(at>x) break;
      bit=next;
    }
    return bit;
  }
  function draw(track,n) {
    const y = v => v?12:40;
    let path='',prev;
    for(const [x,v] of track.transitions){
      if(prev===undefined)path=`M${x} ${y(v)}`;
      else if(v!==prev)path+=`H${x}V${y(v)}`;
      prev=v;
    }
    const end=track.end??n*100;
    path+=`H${end}`;
    const dots=track.sample?Array.from({length:n},(_,i)=>{
      const v=level(track,i);
      if(v==null || track.name==='SDA' && !i)return '';
      return `<i style="left:${(i+.5)*100/n}%;top:${100*y(v)/52}%"></i>`;
    }).join(''):'';
    return `<div class="sigt-track" style="--trace:var(--sg-${track.color})">
      <div class="sigt-name">${track.name}<b>${level(track,0)??'·'}</b></div>
      <div class="sigt-lane"><svg width="100%" height="100%" viewBox="0 0 ${n*100} 52" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 12H${n*100}M0 40H${n*100}" stroke="var(--sg-grid)" stroke-dasharray="2 4" vector-effect="non-scaling-stroke" fill="none"/>
        <path d="${path}V46H${track.transitions[0][0]}Z" fill="currentColor" opacity=".07"/>
        <path d="${path}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>
      </svg>${dots}</div></div>`;
  }
  function frame(k) {
    const {title,rule,bands,lines,steps}=lessons[k], n=steps.length;
    return `<div class="sigt-summary"><strong>${title}</strong><span>${rule}</span></div>
      <div class="sigt-scope" style="--sg-cols:${n};--sg-index:0">
        <div class="sigt-time" aria-hidden="true">时间 →</div>
        <div class="sigt-axis" aria-hidden="true">${bands.map(([size,name])=>`<span style="grid-column:span ${size}">${name}</span>`).join('')}</div>
        <div class="sigt-traces" aria-hidden="true">${lines.map(t=>draw(t,n)).join('')}</div>
        <div class="sigt-probe" aria-hidden="true"><i></i></div>
        <div class="sigt-slots" role="group" aria-label="点击波形跳转到这一拍">${steps.map((s,i)=>`<button type="button" data-sigt-index="${i}" aria-pressed="${i===0}" aria-label="第 ${i+1} 步，${s.title}" title="${s.title}">${s.label}</button>`).join('')}</div>
      </div>
      <div class="sigt-controls">
        ${controls('play',icon('play')+'播放','播放')}
        ${controls('prev',icon('prev'),'上一步')}
        ${controls('next',icon('next'),'下一步')}
        <input type="range" min="0" max="${n-1}" value="0" step="1" aria-label="时序进度" aria-valuetext="${steps[0].title}">
        <output>01 / ${n}</output>
      </div>
      <div class="sigt-readout" aria-live="polite" aria-atomic="true"><strong>${steps[0].title}</strong><div>${steps[0].detail}</div></div>`;
  }
  window.signalLesson = (type='i2c')=>{
    const k=Object.keys(lessons).includes(type)?type:'i2c';
    return `<section class="sigt" data-sigt="${k}" aria-label="总线时序演示"><div class="sigt-top">
      <div class="sigt-title">${icon('trace')}总线时序</div><div class="sigt-tabs" role="group" aria-label="通信协议">${Object.keys(lessons).map(t=>makeTab(t,k)).join('')}</div></div>
      <div class="sigt-body">${frame(k)}</div></section>`;
  };
  let playing=null, timer=0;
  const button=(box,key)=>box.querySelector(`[data-sigt-action="${key}"]`);
  function refresh(box) {
    const range=box.querySelector('input');
    const i=+range.value, n=+range.max;
    const running=box===playing;
    const play=button(box,'play');
    const label=running?'暂停':i===n?'重播':'播放';
    play.innerHTML=icon(running?'pause':i===n?'again':'play')+label;
    play.title=label;
    play.setAttribute('aria-label',label);
    button(box,'prev').disabled=!i;
    button(box,'next').disabled=i===n;
    box.querySelector('.sigt-readout').setAttribute('aria-live',running?'off':'polite');
  }
  function stop() {
    if(!playing)return;
    clearInterval(timer);
    const last=playing;
    playing=null;
    if(last.isConnected && last.querySelector('input'))refresh(last);
  }
  function move(box,index) {
    const {steps,lines}=lessons[box.dataset.sigt];
    const i=Math.min(steps.length-1,Math.max(0,index));
    const range=box.querySelector('input');
    range.value=i;
    range.setAttribute('aria-valuetext',steps[i].title);
    range.style.setProperty('--sigt-pct',100*i/(steps.length-1)+'%');
    box.querySelector('.sigt-scope').style.setProperty('--sg-index',i);
    box.querySelectorAll('[data-sigt-index]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
    box.querySelectorAll('.sigt-name b').forEach((el,j)=>el.textContent=level(lines[j],i)??'·');
    box.querySelector('.sigt-readout strong').textContent=steps[i].title;
    box.querySelector('.sigt-readout div').textContent=steps[i].detail;
    box.querySelector('output').textContent=String(i+1).padStart(2,'0')+' / '+steps.length;
    if(playing===box && i===steps.length-1)stop();
    else refresh(box);
  }
  function play(box) {
    const pause=playing===box;
    stop();
    if(pause)return;
    const input=box.querySelector('input');
    if(input.value===input.max)move(box,0);
    playing=box;
    refresh(box);
    timer=setInterval(()=>{
      if(!box.isConnected || !input.isConnected || document.hidden)return stop();
      move(box,+input.value+1);
    },1650);
  }
  document.addEventListener('click',event=>{
    const el=event.target.closest('.sigt button');
    if(!el)return;
    const box=el.closest('.sigt');
    const {sigtAction:action,sigtIndex:index,sigtTab:tab}=el.dataset;
    if(action==='play')return play(box);
    stop();
    if(tab){
      box.dataset.sigt=tab;
      box.querySelectorAll('[data-sigt-tab]').forEach(btn=>btn.setAttribute('aria-pressed',btn===el));
      box.querySelector('.sigt-body').innerHTML=frame(tab);
      refresh(box);
    } else {
      move(box,index!=null?+index:+box.querySelector('input').value+(action==='next'?1:-1));
    }
  });
  document.addEventListener('input',event=>{
    if(!event.target.matches('.sigt input[type=range]'))return;
    stop();
    move(event.target.closest('.sigt'),+event.target.value);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('hashchange',stop);
  window.addEventListener('pagehide',stop);
})();
