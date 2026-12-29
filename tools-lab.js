// Standalone, deterministic instrument exercises. No sensor, network or microphone access.
(() => {
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const svg=(label,body)=>`<svg role="img" aria-label="${label}" viewBox="0 0 360 145" class="kitLCD">${body}</svg>`
  const txt=(x,y,v,c='#ebf6fa',size=15,anchor='start')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}">${v}</text>`
  const mint='#6af1cf',red='#ff697b',gold='#ffd163',blue='#7fc9ff',muted='#a5bacc'
  const slider=(label,min,max,v,unit,step=1)=>`<label class="toolSlider">${label}<input type="range" min="${min}" max="${max}" value="${v}" step="${step}"><output>${v}${unit}</output></label>`
  function mount(host,controls,buttons){
    host.innerHTML=`<div class="labMachine"><div class="labScreen"></div>${controls}
    <div class="tryButtons">${buttons.map((b,i)=>`<button type="button" class="${i===0?'doTry':''}">${b}</button>`).join('')}</div></div>`
    const screen=host.querySelector('.labScreen')
    return {draw:(label,body)=>screen.innerHTML=svg(label,body),keys:host.querySelectorAll('button'),knobs:host.querySelectorAll('input')}
  }
  function demoAudio(seconds){
    const rate=16000,n=Math.max(1,Math.round(seconds*rate))
    const buffer=new ArrayBuffer(44+n*2),d=new DataView(buffer)
    const word=(k,s)=>Array.from(s).forEach((v,i)=>d.setUint8(k+i,v.charCodeAt(0)))
    const u32=(k,x)=>d.setUint32(k,x,true),u16=(k,x)=>d.setUint16(k,x,true)
    word(0,'RIFF');u32(4,36+2*n);word(8,'WAVEfmt ');u32(16,16)
    u16(20,1);u16(22,1);u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16)
    word(36,'data');u32(40,n*2)
    const notes=[392,494,587,784,587,494]
    for(let i=0;i<n;i++){
      const t=i/rate,phase=t*3%1
      const amp=2900*Math.sin(Math.PI*phase)**2*Math.min(1,(n-i)/256)
      d.setInt16(44+i*2,Math.round(amp*Math.sin(2*Math.PI*notes[Math.floor(t*3)%6]*t)),true)
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}))
    a.download='esp32-demo-tone.wav';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }
  function recorder(host,report){
    const {draw,keys:[main,save,reset]}=mount(host,'',['模拟录音','导出示例 WAV','重置'])
    let phase=0,elapsed=0,started=0,clock,finish
    function paint(){
      const color=[mint,red,gold,blue][phase],state=['准备就绪','正在录音','写入文件','已保存'][phase]
      const sec=(elapsed/1000).toFixed(1).padStart(4,'0')
      const offset=studio.reduced()?0:elapsed/230
      const bars=many(66,i=>{
        const active=phase>0 && (i<elapsed/30000*66 || phase===1)
        const val=3+Math.abs(Math.sin(i*.24+offset*.35)*Math.cos(i*3.96-offset))*49
        const h=active?val:Math.max(3,val*.43)
        return `<rect x="${17+5*i}" y="${79-h/2}" width="2.8" height="${h}" rx="1.4" fill="${active?color:'#365466'}"/>`
      })
      draw(`${state}，${sec} 秒`,`<circle cx="22" cy="25" r="11" fill="${color}" opacity=".12"/><circle cx="22" cy="25" r="5" fill="${color}"/>`+
        txt(37,30,state,color,15)+txt(342,32,'00:'+sec,'#ebf6fa',26,'end')+bars+
        `<rect x="17" y="111" width="326" height="2" fill="#283845"/><rect x="17" y="111" width="${326*elapsed/30000}" height="2" fill="${color}"/>`+
        txt(17,133,'PCM  ·  16 kHz  ·  MONO',muted,13)+txt(343,133,`${(elapsed*.032+0.044).toFixed(1)} / 960 kB`,muted,13,'end'))
    }
    function change(to){
      phase=to
      main.textContent=['模拟录音','停止并保存','正在写入','已保存'][phase]
      main.disabled=phase>=2;save.disabled=phase!==3;reset.disabled=phase!==3
      report(['使用合成音演示，不会打开麦克风。','红灯亮起。再按一次停止，最长 30 秒。','黄灯写入中，实物此时请勿断电。','蓝灯亮起。可下载同样时长的合成音 WAV。'][phase])
      paint()
    }
    function stop(){
      clearInterval(clock)
      elapsed=Math.min(30000,Math.max(100,performance.now()-started))
      change(2)
      finish=setTimeout(()=>change(3),650)
    }
    main.onclick=()=>{
      if(phase===1)return stop()
      started=performance.now();change(1)
      clock=setInterval(()=>{
        elapsed=Math.min(performance.now()-started,30000)
        if(elapsed>=30000)stop();else paint()
      },125)
    }
    reset.onclick=()=>{elapsed=0;change(0)}
    save.onclick=()=>demoAudio(elapsed/1000)
    change(0)
    return ()=>{clearInterval(clock);clearTimeout(finish)}
  }
  function lens(host,report){
    const {draw,keys:[toggle,center,side],knobs:[angle]}=mount(host,slider('灯的位置',-24,24,0,'°'),['打开红灯','正面','侧面'])
    let on=false,timer
    function paint(){
      const a=+angle.value,glow=on?Math.exp(-((a/8)**2)):0,shine=on?Math.exp(-(((a-15)/5)**2)):0
      angle.nextElementSibling.textContent=(a>0?'+':'')+a+'°'
      toggle.setAttribute('aria-pressed',on);toggle.textContent=on?'关闭红灯':'打开红灯'
      const point=(x,y,v)=>`<g opacity="${v}"><circle cx="${x}" cy="${y}" r="24" fill="url(#spotGlow)"/><circle cx="${x}" cy="${y}" r="4" fill="#ffefde"/></g>`
      const state=!on?'观察未照明时的亮点，再开灯做对照。':glow>.5?'镜头中出现了小亮点。试试把灯移到侧面。':shine>.5?'螺丝也会反光。仅凭亮点无法确认有摄像头。':'没有明显反光，也无法排除镜头。'
      draw(state,`<defs>
        <radialGradient id="toolGlass"><stop stop-color="#182e43"/><stop offset=".55" stop-color="#070b11"/><stop offset=".9" stop-color="#1e4661"/><stop offset="1" stop-color="#101923"/></radialGradient>
        <linearGradient id="toolAlloy" x2="1" y2=".8"><stop stop-color="#4c5d68"/><stop offset=".38" stop-color="#b3c6d5"/><stop offset=".48" stop-color="#5c798e"/><stop offset="1" stop-color="#303f50"/></linearGradient>
        <radialGradient id="spotGlow"><stop stop-color="#fff3e8"/><stop offset=".2" stop-color="#ff464e"/><stop offset="1" stop-color="#ff294a" stop-opacity="0"/></radialGradient>
      </defs>
      <rect x="19" y="15" width="92" height="92" rx="23" fill="#263845" stroke="#597082"/>
      <circle cx="65" cy="61" r="38" fill="#080f16" stroke="url(#toolAlloy)" stroke-width="3"/>
      <circle cx="65" cy="61" r="30" fill="url(#toolGlass)" stroke="#384656"/>
      <circle cx="65" cy="61" r="14" fill="#05080c" stroke="#29475e"/>
      <path d="M43 50 Q50 35 68 37" fill="none" stroke="#779ec9" stroke-width="4" opacity=".52"/>
      <g transform="translate(180 61) rotate(25)"><circle r="34" fill="url(#toolAlloy)" stroke="#a7b8c7" stroke-width="2"/>
      <path d="M-20 -5h15v-15h10v15h15v10H5v15H-5V5h-15Z" fill="#142132" stroke="#364957" stroke-width="3"/></g>
      <path d="M256 24h68l10 10v64h-78Z" fill="#768d9e" stroke="#9db4c3"/><path d="M324 24v11h10" fill="#3f566d"/>
      <path d="M267 48h52M267 61h52M267 74h41" stroke="#556d80" stroke-width="4"/>
      ${on?'<rect x="0" y="0" width="360" height="113" rx="12" fill="#ff3945" opacity=".09"/>':''}
      ${point(66+a*.22,60,glow)}${point(183+a*.9,48,shine)}`+
      txt(65,133,'手机镜头',glow>.5?red:muted,15,'middle')+txt(180,133,'金属螺丝',shine>.5?red:muted,15,'middle')+txt(295,133,'哑光纸',muted,15,'middle'))
      report(state)
    }
    function light(v){
      clearTimeout(timer);on=v
      if(v)timer=setTimeout(()=>light(false),60000)
      paint()
    }
    toggle.onclick=()=>light(!on)
    center.onclick=()=>{angle.value=0;light(true)}
    side.onclick=()=>{angle.value=15;light(true)}
    angle.oninput=paint
    paint()
    return ()=>clearTimeout(timer)
  }
  function linkmeter(host,report){
    const {draw,keys:[near,far,drop,reset]}=mount(host,'',['路由器旁','隔两堵墙','模拟掉线','清零'])
    let history=[-46,-49,-43,-48,-47,-44],drops=0,off=0,up=true
    function add(value){
      if(value===null){
        if(up)drops++
        off+=5
      }
      up=value!==null
      history.push(value)
      const valid=history.filter(v=>v!==null)
      const avg=valid.length?(valid.reduce((s,x)=>s+x,0)/valid.length).toFixed(1):'--'
      const min=valid.reduce((a,b)=>b<a?b:a,0)||'--'
      const state=up?value+' dBm':'OFFLINE'
      const bars=history.slice(-27).map((v,i)=>{
        const h=v===null?4:Math.max(5,Math.round((v+95)*.98))
        return `<rect x="${15+12.3*i}" y="${107-h}" width="8" height="${h}" rx="2.5" fill="${v===null?red:v < -65?gold:mint}"/>`
      }).join('')
      draw(`${state}，掉线 ${drops} 次，共 ${off} 秒`,txt(15,34,state,up?mint:red,25)+txt(343,23,'平均 '+avg,muted,14,'end')+
        txt(343,44,'最弱 '+min,muted,14,'end')+`<path d="M15 107H345 M15 83H345 M15 59H345" stroke="#233343" stroke-dasharray="3 4"/>`+bars+
        txt(15,133,'掉线 '+drops+' 次',drops?red:muted)+txt(343,133,'离线 '+off+' 秒',muted,15,'end'))
      report(!up?'每次模拟离线 5 秒。连续掉线只计一次，选择任一位置可恢复。':value< -65?'读数越负，信号越弱。不能凭此定位干扰源。':'每次点击取一个示例读数。仅模拟与自家路由器的连接。')
    }
    near.onclick=()=>add(-44-history.length%6)
    far.onclick=()=>add(-74-history.length%7)
    drop.onclick=()=>add(null)
    reset.onclick=()=>{history=[];drops=off=0;near.click()}
    add(-46)
  }
  function level(host,report){
    const {draw,keys:[zero,absolute,flat],knobs:[roll,pitch]}=mount(host,
      slider('横滚 R',-10,10,4,'°',.1)+slider('俯仰 P',-10,10,-3,'°',.1),['以此为零','绝对角度','放平底板'])
    let ref=null,timer
    function paint(moving=false){
      for(const k of [roll,pitch])k.nextElementSibling.textContent=k.value+'°'
      const r=+roll.value-(ref?.[0]||0),p=+pitch.value-(ref?.[1]||0)
      const f=48/Math.max(10,Math.hypot(r,p)),ok=Math.max(Math.abs(r),Math.abs(p))<=.50001
      const color=moving?muted:ok?mint:gold
      const state=moving?'等待放稳':ok?'接近水平':'存在倾斜'
      zero.disabled=moving
      draw(state,`<g transform="translate(92,72)" stroke="#416070" fill="none"><circle r="60"/><circle r="40" stroke-dasharray="3 4"/><path d="M-66 0H66M0 -66V66"/><circle r="14" stroke="${mint}"/></g>`+
        (moving?'':`<circle cx="${92-p*f}" cy="${72-r*f}" r="10" fill="${color}"/><circle cx="${89-p*f}" cy="${69-r*f}" r="3" fill="#fff" opacity=".8"/>`)+
        txt(195,26,ref?'相对参考面':'绝对角度',muted)+txt(195,59,'R   '+(moving?'–':r.toFixed(1)+'°'),'#ecf3fd',21)+
        txt(195,90,'P   '+(moving?'–':p.toFixed(1)+'°'),'#ecf3fd',21)+txt(195,124,state,color,16))
      report(moving?'等待约 1 秒，消除移动造成的测量干扰。':ref?'当前比较与参考面的差值。调零后读数为零，不代表绝对水平。':'拖动角度观察气泡。两个读数都在 ±0.5° 内时显示水平。')
    }
    function move(){clearTimeout(timer);paint(true);timer=setTimeout(()=>paint(),1000)}
    roll.oninput=pitch.oninput=move
    zero.onclick=()=>{ref=[+roll.value,+pitch.value];paint()}
    absolute.onclick=()=>{ref=null;clearTimeout(timer);paint()}
    flat.onclick=()=>{roll.value=pitch.value=0;move()}
    paint()
    return ()=>clearTimeout(timer)
  }
  function drybox(host,report){
    const {draw,keys:[advance,close,error],knobs:[knob]}=mount(host,slider('相对湿度',15,90,64,'%'),['经过 30 秒','恢复到 45%','模拟故障'])
    let seconds=0,fault=false
    function paint(){
      const h=+knob.value,high=h>55
      if(!high||fault)seconds=0
      const stage=fault?4:h<35?0:!high?1:seconds<60?2:3
      const color=[blue,mint,gold,red,'#bf96ff'][stage]
      const label=['偏干','范围内','观察中','持续偏湿','读取失败'][stage]
      knob.nextElementSibling.textContent=h+'%'
      advance.disabled=fault
      error.textContent=fault?'恢复传感器':'模拟故障'
      const bands=many(41,i=>`<path transform="rotate(${-115+i*5.75} 88 83)" d="M88 15v10" stroke-width="5" stroke-linecap="round" stroke="${!fault&&i<=h*.4?color:'#334455'}"/>`)
      draw(`湿度${fault?'未知':h+'%'}，${label}`,bands+
        txt(88,87,fault?'--':h+'%',color,29,'middle')+txt(88,114,'24.0 °C',fault?'transparent':muted,15,'middle')+
        txt(185,38,label,color,21)+txt(185,73,'参考 35–55 %RH',muted)+txt(185,103,'连续偏湿 '+seconds+' 秒')+
        `<rect x="185" y="118" width="145" rx="3" height="5" fill="#293f51"/><rect x="185" y="118" width="${145*Math.min(1,seconds/60)}" height="5" rx="3" fill="${color}"/>`)
      report(['低于 35%，查看干燥剂是否过量。','读数回到参考范围，连续偏湿计时清零。','超过 55% 先亮黄灯。试试让时间经过 60 秒。','持续偏湿满一分钟，红灯提醒检查箱门和干燥剂。','故障时重置本轮计时。实物请断电检查接线。'][stage])
    }
    knob.oninput=paint
    advance.onclick=()=>{seconds+=30;paint()}
    close.onclick=()=>{knob.value=45;fault=false;paint()}
    error.onclick=()=>{fault=!fault;paint()}
    paint()
  }
  window.toolLabs={recorder,lens,linkmeter,level,drybox}
})()
