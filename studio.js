const studio = (() => {
 const root=document.documentElement
 const reduced=()=>root.dataset.still==='true'||matchMedia('(prefers-reduced-motion:reduce)').matches
 const icons={
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0',
  moon:'M20.8 14.4A9.3 9.3 0 0 1 9.6 3.2a9.1 9.1 0 1 0 11.2 11.2Z',
  mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4M8 22h8',
  cloud:'M6 19a5 5 0 0 1-1-9.9 7 7 0 0 1 13.6 1.9A4 4 0 0 1 18 19H6',
  screen:'M2 4h20v14H2zM8 21h8M12 18v3',
  key:'M4 14h16v5H4zM7 14V7h10v7M12 1v3M4 4l1 1m15-1-1 1',
  lamp:'M9 17h6m-6 3h6m-5 2h4M9 17c0-4-4-3-4-9a7 7 0 0 1 14 0c0 6-4 5-4 9',
  phone:'M6 4q0-2 2-2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2zM11 18h2',
  mode:'M2 12h4l3-9 5 18 3-9h5',
  play:'M7 4l12 8-12 8z', pause:'M8 5v14M16 5v14'
 }
 const flows={
  s3:[
   ['mic','采集','INMP441 把声音转成数字信号，通过 I²S 将左声道数据送到 GPIO6。'],
   ['cpu','采样','S3 以 16 kHz 采样，保留 16 位单声道。8 秒录音占 256000 字节。'],
   ['wifi','传输','开发板用 Wi-Fi 把 PCM 数据发到电脑，接收器写入 WAV 文件头。'],
   ['cloud','整理','启用云端后，电脑上传 WAV，收到转写和待办。仅本地模式停在上一步。']
  ],
  c3:[
   ['key','按下','按钮把 GPIO6 接到 GND。原本由内部上拉保持的高电平变成低电平。'],
   ['cpu','绘制','C3 检测到按键，在内存中把小猫的两只眼睛改画成弯线。'],
   ['mode','发送','GPIO5 输出 I²C 时钟，GPIO4 传输显示数据，屏幕按地址应答。'],
   ['screen','显示','OLED 显示笑脸。按钮松开两秒后，程序重新画出会眨眼的小猫。']
  ],
  esp32:[
   ['phone','点按','先连接 NightLamp 热点。在手机控制页选择开灯或晚安模式。'],
   ['wifi','请求','手机经 Wi-Fi 向开发板发出 HTTP 请求，不需要外部路由器。'],
   ['cpu','输出','程序把 GPIO23 置为高电平，电流流过 330 Ω 电阻和红色 LED。'],
   ['lamp','点亮','LED 亮起。晚安模式由板上计时器在 30 秒后熄灯，关闭网页也不影响。']
  ]
 }
 let mode=false,step=0,running=false,timer
 function theme(){
   const dark=root.dataset.theme==='dark',button=$('#theme')
   button.innerHTML=ic(dark?'sun':'moon',20)
   button.title=dark?'切换浅色模式':'切换深色模式'
   button.setAttribute('aria-label',button.title)
 }
 function stop(){clearTimeout(timer);running=false}
 function flow(k){
   return `<div class="journey" aria-label="${name(k)} 工作原理"><div class="flowTitle">${ic('mode')}${PROJECTS[k].title}</div>
   <div class="stages">${flows[k].map(([icon,label],i)=>`<button data-act="stage" data-v="${i}" aria-pressed="${step===i}"><i>${ic(icon,23)}</i>${label}</button>`).join('')}</div>
   <p class="explain" aria-live="polite"></p>
   <div class="flowBtns"><button data-act="animate"></button><button data-act="step">下一步</button><a href="#project/${k}">项目教程</a></div></div>`
 }
 function paint(){
  const k=featured[slide],box=$('.journey')
  if(!box)return stop()
  const arr=flows[k]
  box.querySelectorAll('[data-act=stage]').forEach((el,i)=>{
   el.setAttribute('aria-pressed',step===i)
   el.classList.toggle('passed',i<step)
  })
  box.querySelector('.explain').textContent=arr[step][2]
  box.querySelector('[data-act=animate]').innerHTML=ic(running?'pause':'play',16)+(running?'暂停':step===arr.length-1?'重播':'播放')
  box.querySelector('[data-act=step]').textContent=step===arr.length-1?'回到起点':'下一步'
  clearTimeout(timer)
  if(running)timer=setTimeout(()=>{
   step++
   if(step===arr.length-1)running=false
   paint()
  },4450)
 }
 function show(reset=false){
   stop()
   if(reset)step=0
   $('#featured').innerHTML=hero()
   if(mode){
     running=!reduced()
     paint()
   }
 }
 function init(){
  Object.assign(paths,icons)
  theme()
  $('#theme').onclick=()=>{
   const change=()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
    save('theme',root.dataset.theme)
    theme()
   }
   if(document.startViewTransition&&!reduced())document.startViewTransition(change)
   else change()
  }
  const footer=document.querySelector('footer .wrap')
  footer.insertAdjacentHTML('beforeend','<button id="motion"></button>')
  const motion=$('#motion')
  const update=()=>{motion.textContent=root.dataset.still==='true'?'启用页面动效':'减少页面动效'}
  motion.onclick=()=>{
    const still=root.dataset.still!=='true'
    root.dataset.still=String(still)
    save('still',still);update()
    if(still&&running){stop();paint()}
  }
  update()
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-act]')
    if(!el)return
    const {act,v}=el.dataset
    if(act==='mode'){
      if(mode===(v==='flow'))return
      mode=!mode
      show(true)
      $('#featured [aria-pressed=true][data-act=mode]')?.focus({preventScroll:true})
    }else if(act==='stage'||act==='step'){
      stop();step=act==='step'?(step+1)%4:+v;paint()
    }else if(act==='animate'){
      if(!running&&step===3)step=0
      running=!running;paint()
    }else if(act==='wireStep')selectWire(el.closest('.tracer'),+v)
    else if(act==='wireNext'){
      const section=el.closest('.tracer')
      selectWire(section,(Number(section.dataset.step)+1)%section.querySelectorAll('.wire').length)
    }else if(act==='wireAll'){
      selectWire(el.closest('.tracer'),-1)
    }
  })
 }
 function selectWire(section,i){
    section.dataset.step=String(i)
    const list=[...section.querySelectorAll('.wire')]
    list.forEach((el,n)=>{
      el.classList.toggle('selected',i===n)
      el.querySelector('button').setAttribute('aria-pressed',n===i)
    })
    section.querySelector('[data-act=wireAll]').setAttribute('aria-pressed',i<0)
    section.querySelector('[data-act=wireNext]').textContent=i===-1?'逐步接线':i===list.length-1?'重新走一遍':'下一根线'
    section.querySelector('output').textContent=i<0?`共 ${list.length} 条连接`:`第 ${i+1} / ${list.length} 条`
    if(i>=0){
      const rect=list[i].getBoundingClientRect()
      if(rect.bottom>innerHeight-12||rect.top<125)list[i].scrollIntoView({block:'center',behavior:reduced()?'instant':'smooth'})
    }
 }
 function reset(){
    stop();mode=false;step=0;clearTimeout(demoTimer)
 }
 function toggle(){
   return `<div class="modes"><button data-act="mode" data-v="image" aria-pressed="${!mode}">${ic('cpu',16)}实物标注</button><button data-act="mode" data-v="flow" aria-pressed="${mode}">${ic('mode',16)}工作原理</button></div>`
 }
 return {init,show,toggle,reset,flow,reduced,get mode(){return mode}}
})()
