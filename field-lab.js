// 四个网页实验使用与固件相同的状态和阈值。切换项目时释放输入和计时器。
(() => {
  'use strict';
  const svg=(content,w=320,h=144)=>`<svg class="fScene" viewBox="0 0 ${w} ${h}" aria-hidden="true">${content}</svg>`;
  const button=(id,text,extra='')=>`<button type="button" data-f="${id}" ${extra}>${text}</button>`;
  const views={race,parking,rain,sketch};
  window.fieldLab=(id,host,report=()=>{})=>{
    if(!Object.hasOwn(views,id))return ()=>{};
    const root=document.createElement('div');
    root.className='fLab fLab-'+id;
    host.replaceChildren(root);
    const timers=new Set(), events=new AbortController();
    const on=(el,type,cb)=>el.addEventListener(type,cb,{signal:events.signal});
    const get=id=>root.querySelector('[data-f="'+id+'"]');
    function delay(cb,ms){
      const t=setTimeout(()=>{timers.delete(t);cb()},ms);
      timers.add(t);
      return ()=>{clearTimeout(t);timers.delete(t)};
    }
    // 独立追踪每个手指或按键。以键盘或辅助设备合成的点击也能触发。
    function keys(bindings,change){
      const held=new Map();
      let mask=0;
      function press(token,bit){
        if(bit)held.set(token,bit);
        else held.delete(token);
        let next=0;
        for(const b of held.values())next|=b;
        if(next===mask)return;
        const prev=mask;
        mask=next;
        bindings.forEach(([id],i)=>get(id).classList.toggle('fHeld',!!(mask&(1<<i))));
        change(mask,prev);
      }
      bindings.forEach(([id],i)=>{
        const el=get(id),bit=1<<i;
        on(el,'pointerdown',e=>{
          if(e.button!==0)return;
          el.setPointerCapture(e.pointerId);
          press(e.pointerId,bit);
        });
        for(const type of ['pointerup','pointercancel','lostpointercapture'])
          on(el,type,e=>press(e.pointerId,0));
        on(el,'contextmenu',e=>e.preventDefault());
        on(el,'click',e=>{
          if(e.detail===0&&!e.pointerType){press('tap',bit);press('tap',0)}
        });
      });
      on(root,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
        const i=bindings.findIndex(([id,code])=>e.code===code||
          (e.code==='Space'||e.code==='Enter')&&e.target===get(id));
        if(i<0)return;
        e.preventDefault();
        if(!e.repeat)press(e.code,1<<i);
      });
      on(window,'keyup',e=>press(e.code,0));
      on(window,'blur',()=>{held.clear();press('',0)});
    }
    views[id]({root,get,on,keys,delay,report});
    return ()=>{
      events.abort();
      timers.forEach(t=>clearTimeout(t));
      timers.clear();
      root.remove();
    };
  };

  function race({root,get,on,keys,delay,report}){
    const player=(name,label)=>`<div class="fPlayer fSide${name}">
      <div>${label} · ${name}</div><strong data-f="score${name}">0</strong>
      <div class="fDots" data-f="dots${name}"><i></i><i></i><i></i></div></div>`;
    root.innerHTML=`<div class="fScores">${player('A','红方')}
      <div class="fJudge"><div data-f="lamp"></div><span data-f="flag">三分制</span></div>
      ${player('B','蓝方')}</div>
      <div class="fActions">${button('red','A 抢答')}${button('start','开始比赛')}${button('blue','B 抢答')}</div>`;
    const colors=['#ff7373','#62afff'],name=['A','B'],score=[0,0];
    let stage='idle',held=0,go=0,first=0,at=0,second=false;
    let cancel=()=>{};
    function after(ms,cb){cancel();cancel=delay(cb,ms)}
    function lamp(c){get('lamp').style.setProperty('--led',c||'#36475a')}
    function flag(s,c){get('flag').textContent=s;lamp(c)}
    function render(){
      name.forEach((n,i)=>{
        get('score'+n).textContent=score[i];
        [...get('dots'+n).children].forEach((dot,j)=>dot.classList.toggle('fOn',j<score[i]));
      });
    }
    function ready(){
      stage='ready';
      if(held){flag('请松手');report('松开双方的按钮，准备下一轮。');return}
      after(50,()=>{
        if(held)return;
        stage='wait';
        flag('等绿灯','#ffcf45');
        report('等灯变绿。黄灯时抢答，对手得一分。');
        after(1500+Math.floor(Math.random()*2501),()=>{
          stage='go';
          go=performance.now();
          flag('抢答！','#4ef289');
          report('现在按 A 或 B，五秒内有效。');
          after(5000,()=>judge(-1,'超时'));
        });
      });
    }
    function judge(winner,label){
      stage='score';
      if(winner>=0)score[winner]++;
      render();
      flag(label,colors[winner]||'#fff');
      report(label+'，'+(winner<0?'双方不计分。':name[winner]+' 方得一分。'));
      const frames=[['',350]];
      for(let i=0;i<2;i++){
        for(let j=0;j<score[i];j++)frames.push([colors[i],180],['',180]);
        if(!i)frames.push(['',350]);
      }
      function flash(){
        if(frames.length){
          const [c,ms]=frames.shift();
          lamp(c);after(ms,flash);
        }else if(score[winner]===3){
          flag(name[winner]+' 获胜',colors[winner]);
          report(name[winner]+' 方先得三分，两秒后自动开启新比赛。');
          after(2000,()=>{score.fill(0);render();ready()});
        }else ready();
      }
      after(650,flash);
    }
    function start(){
      cancel();score.fill(0);render();
      get('start').textContent='重新开始';
      ready();
    }
    on(get('start'),'click',start);
    keys([['red','KeyA'],['blue','KeyB']],(mask,prev)=>{
      held=mask;
      const down=mask&~prev;
      if(stage==='ready'){if(!held)ready();return}
      if(!down)return;
      if(stage==='idle'){start();return}
      const now=performance.now();
      if(stage==='hit'){
        if(!(down&(1<<first))&&now-at<=10)second=true;
        return;
      }
      if(stage!=='wait'&&stage!=='go')return;
      const early=stage==='wait';
      if(!early&&now-go>=5000){judge(-1,'超时');return}
      stage='hit';at=now;first=down===1?0:1;second=false;
      after(20,()=>{
        if(second)judge(-1,'同时按下');
        else if(early)judge(1-first,name[first]+' 抢跑');
        else judge(first,Math.round(at-go)+' ms');
      });
    });
    report('点开始比赛，两人分别点抢答按钮或按键盘 A、B。');
  }

  function parking({root,get,keys,delay,report}){
    const cars=['#ffcf45','#69c7ff','#ff837a','#7ce1c3'];
    const bays=cars.map((c,i)=>`<g transform="translate(${19+i*71} 4)">
      <path d="M0 0v76h68V0" stroke="#718397" stroke-width="2" fill="none"/>
      <text x="34" y="44" text-anchor="middle" fill="#90a6bb" font-size="15" font-family="monospace">0${i+1}</text>
      <g data-f="car${i}" class="fCar">
        <rect x="13" y="22" width="42" height="25" rx="6" fill="#081320"/>
        <rect x="16" y="4" width="36" height="64" rx="11" fill="${c}"/>
        <path d="M19 19Q34 12 49 19L46 29H22Z M22 50H46L49 57Q34 62 19 57Z M19 24L22 33V46L19 51Z M49 24L46 33V46L49 51Z" fill="#20374e"/>
        <path d="M21 10h6m14 0h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <path d="M21 62h5m16 0h5" stroke="#aa3f4a" stroke-width="3" stroke-linecap="round"/>
      </g></g>`).join('');
    root.innerHTML=`<div class="fGarage"><span class="fParkingP">P</span><span>剩余车位</span>
      <strong data-f="free">4</strong><span>/ 4</span><span data-f="status"></span></div>
      ${svg(bays+'<path d="M20 98h280" stroke="#6a8096" stroke-width="2" stroke-dasharray="14 10"/>',320,101)}
      <div class="fActions">${button('in','↓ 入口')}${button('reset','长按复位')}${button('out','↑ 出口')}</div>`;
    let free=4,pending=0,done=false,cancel=()=>{};
    function show(event){
      const status=get('status');
      status.textContent=['满位','仅一位','有空位'][Math.min(free,2)];
      status.style.color=['#ff7474','#ffac48','#55e4ad'][Math.min(free,2)];
      get('free').textContent=free;
      cars.forEach((_,i)=>get('car'+i).classList.toggle('fParked',i<4-free));
      report(event+' · FREE '+free+'/4');
    }
    keys([['in','ArrowDown'],['out','ArrowUp'],['reset','KeyR']],mask=>{
      pending|=mask;
      const both=(mask&3)===3||(mask&4)!==0;
      cancel();get('reset').classList.toggle('fTiming',both&&!done);
      if(both&&!done){
        report('保持按住两秒，校正为空库。');
        cancel=delay(()=>{
          done=true;free=4;show('已复位');
          get('reset').classList.remove('fTiming');
        },2000);
      }
      if(mask)return;
      if(pending===1){
        if(free){free--;show('一辆车进入')}else show('FULL · 车库已满');
      }else if(pending===2){
        if(free<4){free++;show('一辆车离开')}else show('EMPTY · 车库已空');
      }else if(!done)show('不足两秒，已取消复位');
      done=false;pending=0;
    });
    show('点击入口或出口，长按中间键两秒复位');
  }

  function rain({root,get,on,delay,report}){
    root.innerHTML=svg(`
      <path d="M104 30V15H271V40" fill="none" stroke="#70adc6" stroke-width="2"/>
      <path d="M17 35V119Q17 130 28 130H139Q150 130 150 119V35" fill="#1e334a" stroke="#acc3d5" stroke-width="3"/>
      <path data-f="water" d="M20 55Q36 48 52 55T84 55T116 55T147 55V119Q147 127 138 127H29Q20 127 20 119Z" fill="#2387bf" stroke="none"/>
      <path d="M25 54H144" stroke="#ffcf45" stroke-width="1.5" stroke-dasharray="4 4"/>
      <path d="M28 69h7m-7 14h12m-12 14h7m-7 14h12" stroke="#d7e9f9" stroke-width="2"/>
      <rect x="95" y="27" width="18" height="10" rx="2" fill="#8295a8"/>
      <rect x="100" y="37" width="8" height="82" rx="2" fill="#d9e4ed"/>
      <g data-f="float"><rect x="82" y="42" width="44" height="24" rx="9" fill="#ffcf45" stroke="#ad792a" stroke-width="1.5"/>
        <path d="M84 54H124" stroke="#a77123" stroke-width="2"/><path d="M89 48h17" stroke="#fff6b4" stroke-linecap="round" stroke-width="3"/></g>
      <rect x="172" y="32" width="136" height="94" rx="10" fill="#29516b" stroke="#6088a3"/>
      <path d="M186 41h108M186 117h108" stroke="#aec2d2" stroke-linecap="round" stroke-width="6" stroke-dasharray=".1 108"/>
      <rect x="180" y="47" width="120" height="64" rx="4" fill="#060e18"/>
      <g data-f="screen"><rect x="184" y="51" width="112" height="56" rx="2"/><text data-f="word" x="240" y="88" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="29">OK</text></g>
    `,320,143)+`<div class="fActions">${button('up','加水')}${button('down','排水')}${button('ack','确认')}</div>`;
    let high=false,state='OK',cancel=()=>{};
    function draw(word,desc){
      state=word;
      get('word').textContent=word;
      get('screen').classList.toggle('fAlarm',state==='WET!');
      report(desc);
    }
    function level(up){
      if(up===high)return;
      high=up;cancel();
      root.classList.toggle('fHigh',high);
      get('up').setAttribute('aria-pressed',String(high));
      get('down').setAttribute('aria-pressed',String(!high));
      report(high?'浮球升起，闭合一秒后报警。':'浮球落下，等待低水位稳定一秒。');
      cancel=delay(()=>{
        if(high)draw('WET!','水位过高，先点排水。');
        else if(state==='OK')draw('OK','水位正常。短于一秒的闭合不会报警。');
        else draw('CHECK','水位已回落，检查接水盘后点确认。');
      },1000);
    }
    on(get('up'),'click',()=>level(true));
    on(get('down'),'click',()=>level(false));
    on(get('ack'),'click',()=>{
      if(high)report('浮球仍在高位，先排水。');
      else if(state==='WET!')report('请等水位稳定，出现 CHECK 后再确认。');
      else if(state==='CHECK')draw('OK','已确认，重新监测水位。');
      else report('水位正常，当前没有待确认的提醒。');
    });
    get('up').setAttribute('aria-pressed','false');
    get('down').setAttribute('aria-pressed','true');
    report('点加水抬起浮球，观察 OLED 一秒后的变化。');
  }

  function sketch({root,get,on,report}){
    const colors=['17202A','E44545','F5B82E','15966B','2878DF','8948D8'];
    const labels=['黑色','红色','黄色','绿色','蓝色','紫色','细笔 6 像素','粗笔 18 像素','橡皮擦','清空画布'];
    const tools=labels.map((name,i)=>button(i,i<6?'':['6','18','橡皮','清屏'][i-6],
      `aria-label="${name}" title="${name}" ${i<6?'style="--swatch:#'+colors[i]+'"':''}`));
    root.innerHTML=`<div class="fToolkit"><div class="fPalette">${tools.slice(0,6).join('')}</div>
      <div class="fTools">${tools.slice(6).join('')}</div></div>
      <div class="fPaper"><canvas width="1024" height="500" aria-label="触屏彩绘画布"></canvas>
      <span data-f="hint">从这里开始画</span></div>`;
    const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
    let ink=0,size=6,erase=false,touch=null,prev=null;
    function clear(){
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,1024,500);
      get('hint').hidden=false;
    }
    function refresh(){
      for(let i=0;i<9;i++)
        get(i).setAttribute('aria-pressed',String(erase?i===8:i===ink||i===(size===6?6:7)));
    }
    tools.forEach((_,i)=>on(get(i),'click',()=>{
      if(i<6){ink=i;erase=false}
      else if(i<8){size=i===6?6:18;erase=false}
      else if(i===8)erase=true;
      else clear();
      refresh();
      report((i===9?'已清空。':'')+(erase?'橡皮擦 · 32 像素，点颜色切回画笔。':labels[ink]+'画笔 · '+size+' 像素'));
    }));
    function trace(e){
      if(e.pointerId!==touch)return;
      const box=canvas.getBoundingClientRect();
      const x=(e.clientX-box.left)*1024/box.width,y=(e.clientY-box.top)*500/box.height;
      if(x<0||y<0||x>=1024||y>=500){prev=null;return}
      ctx.lineWidth=erase?32:size;
      ctx.strokeStyle=ctx.fillStyle=erase?'#fff':'#'+colors[ink];
      ctx.beginPath();
      if(prev){
        ctx.lineCap='round';ctx.moveTo(...prev);ctx.lineTo(x,y);ctx.stroke();
      }else{
        ctx.arc(x,y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();
      }
      prev=[x,y];
      get('hint').hidden=true;
    }
    on(canvas,'pointerdown',e=>{
      if(touch!==null||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      touch=e.pointerId;trace(e);
    });
    on(canvas,'pointermove',trace);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      on(canvas,type,e=>{if(e.pointerId===touch){prev=null;touch=null}});
    clear();refresh();
    report('用手指或鼠标画画，6 和 18 分别是两种笔宽。');
  }
})();
