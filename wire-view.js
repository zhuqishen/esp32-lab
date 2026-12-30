// Both the lesson and the large workbench mount the same model and explanation panel.
let releaseWiring=()=>{}
const wireResume=new Map()
function wirePath(id,step=wireResume.get(id)||0){
 return 'project/'+id+'/wiring/'+(step+1)
}
function wirePane(id,large=false){
 const k=boardFor(id),p=PROJECTS[id],count=WIRE_PLANS[id].steps.length
 const icon=(path,size=17)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
 const ctl=(action,label,graphic='',attrs='')=>`<button type="button" data-bench="${action}" ${attrs}>${graphic}${label}</button>`
 const zoom=(action,label,graphic)=>ctl(action,'',graphic,`aria-label="${label}" title="${label}"`)
 const expand=icon('M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5')
 const reset=icon('M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6')
 const play=icon('M7 4l13 8-13 8z')
 const replay=icon('M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6M10 9l5 3-5 3z')
 const jump=large?`<a class="backToBuild" aria-label="返回教程" href="#project/${id}/connect">${ic('prev')}<span>返回教程</span></a>`:''
 return `<div class="wireLab ${large?'wireBig':'wireInline'}" data-kit="${id}">
  <div class="benchTop">${jump}
   <div class="benchTitle">${large?`<h1>${esc(p.title)}</h1>`:''}<b>3D 接线</b></div>
   ${large?`<a class="benchBoard" href="#chip/${k}/detail">${ic('cpu')}${name(k)}<span>芯片详情</span></a>`:`<a class="wireExpand" href="#${wirePath(id)}">${expand}大图接线</a>`}
  </div>
  <div class="benchMain">
   <div class="benchStage">
    <div class="benchTools">${modelDragControls()}
     ${ctl('reset','还原',reset)}${ctl('front','正视')}
     ${ctl('labels','标注','','aria-pressed="true"')}
     <div class="benchZoom">${zoom('minus','缩小模型',icon('M5 12h14'))}<span class="readZoom">100%</span>${zoom('plus','放大模型',ic('plus'))}</div>
    </div>
    <div class="benchFrame">
     <canvas tabindex="0" aria-label="${esc(p.title)}接线模型，拖动旋转或平移，滚轮与双指缩放，按 0 还原"></canvas>
     <canvas class="benchGlass" aria-hidden="true"></canvas><div class="modelLabels"></div>
    </div>
    <div class="benchStrip">
     <div class="benchModes" role="group" aria-label="显示线路">
      ${[['steps','逐步接入'],['one','只看本步'],['all','完整接线']].map(([key,t])=>ctl(key,t,'',`aria-pressed="${key==='steps'}"`)).join('')}
     </div>
     <div class="benchGuide">接完或预览完整接线后通电</div>
     ${ctl('power','模拟通电',icon('M12 2v10M6.5 5.5a9 9 0 1 0 11 0'),'aria-pressed="false" disabled')}
    </div>
   </div>
   <aside class="benchInfo" aria-label="接线说明">
    <div class="benchActions">
     <div class="benchProgress"><b>第 <span class="benchNum">1</span> / ${count} 步</b>
      ${ctl('replay','重播',replay)}${ctl('auto','自动演示',play,'aria-pressed="false"')}
     </div>
     <div class="benchTicks" role="group" aria-label="跳到指定步骤"></div>
     <div class="benchPager">${ctl('prev','上一步')}${ctl('next','下一步','', 'class="goNext"')}</div>
    </div>
    <div class="benchReading">
     <section class="benchLive" hidden aria-label="模拟通电实验">
      <div class="benchLiveTop"><b>模拟运行</b>${ctl('freeze','暂停动效','','aria-pressed="false"')}</div>
      <div class="benchLiveDisplay"><canvas width="384" height="192" aria-hidden="true"></canvas></div>
      <div class="benchInputs" role="group" aria-label="切换模拟输入">${wireTrials(id).map((s,j)=>`<button type="button" data-trial-wire="${j}" aria-pressed="${j===0}">${esc(s.action)}</button>`).join('')}</div>
      <div class="benchResponse" role="status" aria-atomic="true"><strong></strong><p></p></div>
      <div class="benchFocus"></div>
      <div class="benchTestActions">${ctl('leave','断电检查')}${ctl('next-stage','去操作步骤',ic('next',15))}</div>
      <small>${wireCoexist(id)?'实线是唯一的 USB 接线，两条虚线表示无线业务。1/s 表示计划每秒一次，WAIT 表示客户端还未启动，OFF 表示该项关闭。亮点只演示业务节奏，不连接设备或生成测量结果。':'亮点标出相关信号线，速度仅作示意。演示使用预设输入，不读取设备，也不验证实物接线。'}</small>
     </section>
     <div class="benchExplain" aria-live="polite"></div>
     <div class="benchNotice"></div>
     <details class="benchQuiz"><summary>断电排查练习</summary><div></div></details>
     <details class="benchList"><summary>全部步骤与接线端点</summary><div></div></details>
     <div class="benchSource">教学模型经过缩放，各批次模块排针顺序可能不同，请逐一核对实物丝印。线色只帮助追踪接法。<br>${ext(['官方开发板指南',PINS[k].url])}${Object.values(WIRE_PLANS[id].modules).some(m=>m[0]==='bread')?'　'+ext(['面包板原理','https://learn.adafruit.com/breadboards-for-beginners?view=all']):''}</div>
    </div>
   </aside>
  </div>
 </div>`
}
function showWireLab(id,n){
 title(PROJECTS[id].title+' · 3D 接线')
 document.body.classList.add('inExplorer')
 app.innerHTML=wirePane(id,true)
 mountWiring(id,true,n)
}
function mountWiring(id,large=false,n){
 const root=$('.wireLab'),stage=root.querySelector('.benchStage'),get=s=>root.querySelector(s)
 const k=boardFor(id),scene=createWireScene(id,get('.benchGlass')),coexist=wireCoexist(id)
 const model=createBoardModel(k,stage,onHit,false,scene)
 const {lines,ports,items}=scene
 const last=lines.length-1
 const initial=Number.isInteger(Number(n))?Number(n)-1:wireResume.get(id)||0
 let i=Math.min(last,Math.max(0,initial))
 let mode='steps',sel='',labels=true,playing=false,timeout=0,started=false,observer
 const button=key=>get(`[data-bench="${key}"]`)
 const trials=wireTrials(id),trialCanvas=get('.benchLiveDisplay canvas')
 let powered=false,frozen=false,visible=true
 let activeTrial=0
 // A stored WAV blocks the next take, including after a simulated power cycle.
 const recordSteps=[[1,4],[2,4],[3,4],[0],[0]]
 const [problem,right,wrong,reason,contact]=wireFault(id)
 const faultStep=lines.findIndex(l=>l.a.key===contact||l.b.key===contact)
 const opts=id.charCodeAt(id.length-1)%2?[right,wrong]:[wrong,right]
 get('.benchQuiz div').innerHTML=`<p>${esc(problem)}</p>${opts.map((answer,index)=>`<button type="button" data-check-wire="${index}" aria-pressed="false">${esc(answer)}</button>`).join('')}<p role="status"></p>`
 function checkFault(j){
   const answer=get('.benchQuiz [role="status"]'),correct=opts[j]===right
   root.querySelectorAll('[data-check-wire]').forEach(b=>{
    const on=+b.dataset.checkWire===j
    b.setAttribute('aria-pressed',String(on))
    b.dataset.correct=on?String(correct):''
   })
   answer.textContent=(correct?'答对了。':'再看一下这处接法。')+reason
   if(faultStep>=0){
    const link=document.createElement('button')
    link.type='button';link.dataset.line=faultStep;link.textContent='回到第 '+(faultStep+1)+' 步核对'
    answer.append(link)
   }
 }
 function trial(j,initial=false){
   const sample=trials[j]
   if(!powered||!sample)return
   if(id==='recorder'&&!initial&&!recordSteps[activeTrial].includes(j))return
   if(id==='lens'&&!initial&&activeTrial===j)return
   activeTrial=j
   root.querySelectorAll('[data-trial-wire]').forEach(b=>{
    const index=+b.dataset.trialWire
    b.setAttribute('aria-pressed',String(index===j))
    if(id==='recorder'){
     b.disabled=!recordSteps[j].includes(index)
     if(index===0)b.textContent=j===3?'已取回并清除':j===4?'排障后重启':trials[0].action
    }
   })
   get('.benchResponse strong').textContent=sample.title
   get('.benchResponse p').textContent=sample.why
   get('.benchFocus').textContent=(coexist?'当前演示 · ':'观察线路 · ')+sample.net.map(k=>{
    const port=ports.get(k)
    return port.module?port.owner+' '+port.label:port.label
   }).join('、')
   scene.power(sample,trialCanvas,sample.duration?()=>{
    trial(sample.next)
    if(id==='finder'){
     get('.benchResponse strong').textContent='已满 15 秒，自动停止'
     get('.benchResponse p').textContent='蓝牙仍然连接。再次发送字符 1 可以重新响铃。'
    }
    if(id==='recorder'&&j===1)get('.benchResponse strong').textContent='已满 30 秒，停止并写入'
   }:null)
 }
 function visibility(){
   if(document.hidden)stop()
   if(!powered)return
   button('freeze').hidden=studio.reduced()
   scene.pause(frozen||document.hidden||!visible)
 }
 function switchPower(next){
   if(next===powered)return
   if(next&&mode!=='all'&&(i!==last||mode==='one'))return
   stop();powered=next;sel='';frozen=false
   if(!next)scene.power(null)
   else{
    mode='all';i=last
    if(stage.classList.contains('zoomed'))model.reset()
   }
   root.dataset.powered=String(powered)
   get('.benchLive').hidden=!powered
   button('freeze').setAttribute('aria-pressed','false')
   button('freeze').textContent='暂停动效'
   move(i,'',false)
   if(powered){visibility();trial(id==='recorder'&&activeTrial===3?3:0,true)}
 }
 function advance(){
  if(large)location.hash='project/'+id+'/steps'
  else $('#part2').scrollIntoView()
 }
 const pinPath=p=>p.p?'chip/'+k+'/pins/'+p.key:p.component?'chip/'+k+'/detail/'+p.component.id:null
 const portText=p=>p.p?`${p.label} · ${p.key}`:p.bus?`${p.label} · 孔 ${p.hole}`:p.label
 const unitText=p=>p.p?name(k)+' · 丝印 '+p.p[1]:p.owner
 const endpoint=(p,j)=>`<button data-end="${esc(p.key)}" aria-pressed="${sel===p.key}" title="放大并查看端点说明">
  <span class="benchDot">${j}</span><span><small>${esc(unitText(p))}</small><b>${esc(portText(p))}</b></span>${ic('search',17)}</button>`
 const linkTo=(j,text)=>`<button data-line="${j}" title="${esc(lines[j].title)}">${text}</button>`
 const steps=lines.map((l,j)=>linkTo(j,`<span>${j+1}</span><span>${esc(l.title)}<small>${esc(portText(l.a))} → ${esc(portText(l.b))}</small></span>`)).join('')
 get('.benchList div').innerHTML=steps
 get('.benchTicks').innerHTML=lines.map((l,j)=>`<button data-line="${j}" aria-label="第 ${j+1} 步，${esc(l.title)}" title="${j+1} · ${esc(l.title)}"></button>`).join('')
 function inspect(p){
   let guide,content
   if(p.p)guide=describePin(k,p.h,p.p)
   if(p.component)guide=portGuide(k,p.component)||componentGuide(k,p.component)
   if(p.p&&p.p[4]!=null)content=`${p.h} 的第 ${p.p[0]} 脚，板上印着 ${p.p[1]}。程序里的 GPIO 编号为 ${p.p[4]}。${guide.title}。`
   else if(guide)content=guide.summary
   else content=wirePortInfo(p,id)
   const target=pinPath(p)
   const links=p.bus?ports.get(p.bus).links:p.links
   const elsewhere=links?.filter(j=>j!==i)||[]
   return `<section class="benchInspect"><div><b>${esc(p.owner)} · ${esc(portText(p))}</b><button data-bench="clear">收起</button></div>
    ${!links?.length?'<strong>本项目无需接这根针</strong>':''}
    <p>${esc(content)}</p>
    ${guide?.caution?`<p class="benchCaution">${esc(guide.caution)}</p>`:''}
    ${elsewhere.length?`<div class="benchLinks">关联步骤 ${elsewhere.map(j=>linkTo(j,'第 '+(j+1)+' 步')).join('')}</div>`:''}
    ${target?`<a class="textlink" href="#${target}">查看${p.p?'引脚':'器件'}详解</a>`:''}
   </section>`
 }
 function explain(){
   const l=lines[i],p=ports.get(sel),used=p?.links?.length
   if(powered){
    get('.benchExplain').innerHTML=p?inspect(p):''
    get('.benchReading').scrollTop=0
    return
   }
   const virtual=['internal','radio'].includes(l.kind)
   let alert
   if(coexist)alert=virtual?'断电核对。两条虚线共用板载天线，无需加线或另接天线。':'检查左侧 UART 和数据线。图中只有这一根实线，排针和另一 USB 口留空。'
   else alert=virtual?'虚线表示'+(l.kind==='radio'?'无线通信，无需加接导线。':'板上已有的连接，无需外接导线。'):l.kind==='swap'?'先拔下上一步的线，再换到图示接口。':l.kind==='usb'?'确认电源和地线没有接反、相邻针脚没有短接，再通电。':'接线前拔掉 USB 和外部电源。交叉的线只有在标记的接点才相连。'
   get('.benchNotice').textContent=l.insert?'断电操作。弧线指示元件脚要插入的孔位，把裸脚直接插到该孔即可，无需另接跳线。':alert
   get('.benchExplain').innerHTML=`${p&&!used?inspect(p):''}<div class="benchKind"><span>${esc(l.category)}</span>${esc(l.title)}</div>
    <div class="benchPorts">${endpoint(l.a,1)}${endpoint(l.b,2)}</div>
    <div class="benchWhy"><b>${virtual?'这一步的作用':'为什么这样接'}</b><p>${esc(l.why)}</p></div>
    ${p&&used?inspect(p):''}`
   get('.benchReading').scrollTop=0
 }
 function stop(){
   clearTimeout(timeout);playing=false
   button('auto').setAttribute('aria-pressed','false')
   button('auto').lastChild.textContent='自动演示'
 }
 function play(){
   clearTimeout(timeout);playing=true
   button('auto').setAttribute('aria-pressed','true')
   button('auto').lastChild.textContent='暂停演示'
   timeout=setTimeout(()=>{
    if(document.hidden||i===last){stop();return}
    move(i+1);play()
   },7200)
 }
 function sync(){
   const ready=mode==='all'||(i===last&&mode!=='one')
   button('power').disabled=!ready
   button('power').lastChild.textContent=powered?'模拟断电':'模拟通电'
   button('power').setAttribute('aria-pressed',String(powered))
   button('power').title=powered?'关闭教学演示':ready?'查看预设信号与输出':'完成逐步接线或选择完整接线'
   get('.benchGuide').textContent=powered?(coexist?'模拟运行 · 亮点仅示意业务':'已通电 · 亮点表示信号'):ready?'已断电 · 可模拟通电':'断电接线 · 完成后可通电'
   wireResume.set(id,i)
   if(large){
    try{history.replaceState(null,'','#'+wirePath(id,i))}catch{}
   }else for(const a of document.querySelectorAll('.wireExpand,.wireEntry'))a.href='#'+wirePath(id,i)
   root.style.setProperty('--lead',lines[i].color)
   get('.benchNum').textContent=i+1
   button('prev').disabled=i===0
   button('next').textContent=i===last?'去操作步骤':'下一步'
   for(const b of root.querySelectorAll('[data-line]')){
    const num=Number(b.dataset.line)
    b.setAttribute('aria-current',num===i?'step':'false')
    b.classList.toggle('isPast',num<i)
   }
   for(const m of ['steps','all','one'])button(m).setAttribute('aria-pressed',String(m===mode))
 }
 function move(step,port='',animate=true){
   const changed=step!==i
   i=step;sel=port
   if(changed&&stage.classList.contains('zoomed'))model.reset(true)
   sync();explain();scene.set(i,mode,sel,animate)
 }
 function inspectEnd(key,focus){
   const p=ports.get(key)
   if(!p)return
   const j=p.links?.includes(i)?i:p.links?.[0]??i
   stop();move(powered?i:j,key,false)
   if(focus)model.frame(scene.frameFor(key))
 }
 function onHit(key){
  stop()
  if(key.startsWith('line:')){
    const l=lines[Number(key.slice(5))]
    if(powered)inspectEnd(coexist&&l.kind==='radio'?l.b.key:l.a.key,false)
    else move(l.index)
  }
  else if(key.startsWith('module:')){
   const m=items.find(o=>o.uid===key.slice(7))
   const matches=lines.flatMap(l=>[l.a,l.b]).filter(p=>p.module===m)
   const linked=powered&&coexist&&matches.find(p=>trials[activeTrial].net.includes(p.key))
   const p=linked||matches.find(p=>p.links.includes(i))||matches[0]
   if(p)inspectEnd(p.key,false)
   model.frame({left:m.x-2,right:m.x+m.w+2,top:m.y-2,bottom:m.y+m.h+2})
  }else inspectEnd(key,true)
 }
 root.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const {bench:action,line,end}=b.dataset
   if(action==='power'||action==='leave'){
    switchPower(!powered)
    if(action==='leave')button('power').focus({preventScroll:true})
    return
   }
   if(action==='freeze'){
    frozen=!frozen;b.setAttribute('aria-pressed',String(frozen))
    b.textContent=frozen?'继续动效':'暂停动效';visibility();return
   }
   if(b.dataset.trialWire!=null){trial(+b.dataset.trialWire);return}
   if(b.dataset.checkWire!=null){stop();checkFault(+b.dataset.checkWire);return}
   if(action==='next-stage'){switchPower(false);advance();return}
   if(line!=null||['steps','one','all','prev','next','auto','replay'].includes(action))switchPower(false)
   if(line!=null){stop();move(+line);return}
   if(end){inspectEnd(end,true);return}
   if(action==='auto'){
    if(playing){stop();return}
    if(i===last)i=0
    mode='steps';model.reset();move(i);play();return
   }
   if(!action)return
   stop()
   if(action==='next'&&i===last){
    advance()
   }else if(action==='next'||action==='prev')move(Math.max(0,i+(action==='next'?1:-1)))
   else if(action==='reset'||action==='front')model.reset(action==='front')
   else if(action==='clear'){model.reset();move(i,'',false)}
   else if(action==='plus'||action==='minus')model.zoom(action==='plus'?1.35:1/1.35)
   else if(action==='labels'){labels=!labels;b.setAttribute('aria-pressed',String(labels));scene.setLabels(labels)}
   else if(action==='replay'){model.reset();move(i)}
   else if(['steps','one','all'].includes(action)){mode=action;model.reset();move(i,'',false)}
 }
 function begin(){if(!started){started=true;scene.replay()}}
 move(i,'',false)
 if(!window.IntersectionObserver)begin()
 else {
  observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting
    if(visible)begin()
    else stop()
    visibility()
  })
  observer.observe(root)
 }
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)')
 media?.addEventListener?.('change',visibility)
 const motion=window.MutationObserver?new MutationObserver(visibility):null
 motion?.observe(document.documentElement,{attributes:true,attributeFilter:['data-still']})
 document.addEventListener('visibilitychange',visibility)
 releaseWiring=()=>{
  stop();observer?.disconnect();motion?.disconnect();media?.removeEventListener?.('change',visibility);document.removeEventListener('visibilitychange',visibility)
  scene.dispose();model.dispose();root.onclick=null;releaseWiring=()=>{}
 }
}

function wirePortInfo(p,id){
 const type=p.module?.type,key=p.key.split('.')[1]
 if(wireCoexist(id)){
  if(p.key==='phone.ble')return '自己的手机或电脑订阅这块 S3 的 BLE 通知。只建立蓝牙连接不会开始接收序号，还要为通知特征开启订阅。'
  if(p.key==='pc.wifi')return '电脑通过自家局域网访问 S3 的网页。虚线包括经路由器转发的路径。可同时打开串口监视器和浏览器，网页请求不走串口。'
  if(p.key==='pc.usb')return '此处接电脑的数据口，另一端接 S3 左侧 Micro-B。串口选 115200。重启后输入一个模式字母，切换模式前再次重启。'
 }
 const common={vcc:'模块的供电正端。这里选用支持 3.3 V 供电与逻辑的版本。',vin:'模块的电源输入，按清单选择支持 3.3 V 的版本。',gnd:'模块电源的回流端。与主控共地后，双方判断高低电平才有共同的参照。',sda:'I²C 数据线。主控发送地址和命令，模块也通过这根线应答。用程序中配置为 SDA 的引脚。',scl:'I²C 时钟线。主控用它安排读写节奏，不能和 SDA 对调。'}
 const roles={
  mpu:{ad0:'地址选择脚。拉低后 MPU6050 使用七位地址 0x68，程序需要按同一地址访问。'},
  mic:{vdd:'麦克风电源，使用开发板的 3V3。',lr:'选择数字音频的左右声道。这个项目采集左声道，所以连到公共地。',sck:'位时钟输入，每个时钟传输一位。这里由 ESP32 产生时钟。',ws:'声道选择时钟。主控和麦克风用它区分一帧里的左右声道。',sd:'麦克风数据输出。主控从这根线接收数字音频，电阻用于在输出高阻时稳定电平。'},
  led:{p:'长脚是正极，通常接到限流电阻。剪过引脚时先核对外壳切边和器件规格。',n:'短脚是负极，接公共地，和正极一起形成回路。'},
  lcd:{j3:'图像数据经过 MIPI DSI 排线送入屏幕。锁扣需要在断电时操作。',rst:'J6 上的复位输入，负责让屏幕控制器回到已知状态。',pwm:'J6 上的背光控制输入，用控制脉冲调节亮度。',j1:'转接板的独立 USB 电源入口，用来给屏幕和背光供电。'},
  piezo:{p:'信号端通过串联电阻接 GPIO。选无源压电片，不能用低阻扬声器替代。',n:'接公共地，压电片两端的电压随输出变化而产生振动。'},
  encoder:{clk:'旋转时输出脉冲。和 DT 比较先后顺序就能判断方向。',dt:'另一相脉冲。转动时两相错开，刚好能区分顺转和反转。',sw:'按下旋钮时与公共地导通，输入脚读到低电平。'},
  soil:{out:'模拟输出，随探头周围介质而变化。使用图中的分压网络把信号送到 ADC。'}
 }
 return roles[type]?.[key]||common[key]||({
  res:'普通固定电阻没有极性。这两端可以互换，但两脚必须落在不同的电气节点上。',
  bread:'这块面包板每行横向五孔相通，与相邻行绝缘。图中孔号从左到右数，实物可用同一组的任一空孔。',
  foil:'这块铜箔是一枚触摸电极。手指靠近会改变电容，程序据此识别琴键。各键之间留出绝缘间隙。',
  key:'两脚常开按钮没有极性，按下才导通。让两脚分属不同孔组，避免一直短接。',
  reed:'无源触点没有极性。磁铁靠近时闭合，离开时断开，输入脚就能感知门的开合。',
  float:'浮球带动触点开合。先用万用表确认浮起时的通断状态，再核对程序的触发条件。',
  phone:'手机与开发板通过低功耗蓝牙通信，无需插线。',
  pc:'电脑的 USB 口同时提供数据连接和供电。仅充电线不能用于烧录。',
  power:'这里使用成品 5 V USB 电源。核对插头与输入接口，避免通过多路电源同时给同一块板供电。'
 })[type]||'按模块丝印找到这个端点，核对上方连接与用途。'
}

// Explicit test inputs mirror the sketch examples. The animated path indicates a
// relevant signal, not voltage, current direction, timing or a hardware measurement.
function wireCoexistTrials(id){
 const ble=id==='blelab'
 const blue=['B 仅蓝牙','B · 只订阅蓝牙通知','phone.ble','B','复位后发送 B。按串口 BOARD 后的编号选自己的板，订阅 Notify。看到 BLE SUBSCRIBED 后检查每秒一条的序号，收满 30 格。Wi-Fi 关闭。']
 const wifi=['W 仅 Wi-Fi','W · 只访问板载网页','pc.wifi','W','复位后发送 W。S3 以 STA 模式接入自家 2.4 GHz 网络。用同一局域网的电脑打开串口 WEB 后的地址，保持唯一的采样页在前台，每秒一次请求。满 30 次后暂停并保存 CSV。蓝牙关闭。']
 const waiting=ble?
  ['C 先开网页','C · 等待蓝牙订阅','pc.wifi','C','保存 B 轮并停止订阅，复位后发 C。先用电脑打开串口 WEB 后的地址，确认采样计数每秒增加。只连上路由器还不够。确认网页在运行后，再订阅本板的蓝牙通知。']:
  ['C 先订阅','C · 等待网页采样','phone.ble','C','保存 W 轮并关闭网页，复位后发 C。先订阅同一块板的 BLE 通知，确认收到几条序号。仅打开蓝牙还不够。保持订阅，再用电脑打开本轮的板载网址。']
 const together=['C 两项已开','C · 通知和请求各每秒一次','phone.ble pc.wifi','C',ble?
  '保持手机订阅和电脑采样。确认 C 轮通知第三列的网页计数持续增加，再对比 B 和 C 各 30 格的缺号数。接收端也会影响结果，不能用差值断言有干扰。':
  '保持蓝牙订阅和网页采样。检查 C 轮 CSV 的 ble 列持续增长，再对比 W 和 C 各 30 次的中位数、P95 和超时次数。网络与浏览器也会影响结果，不能用差值断言有干扰。']
 return [
  ['串口待选','等待串口命令 · 115200','@uart','?', '将串口监视器设为 115200，按 EN 复位，看到 READY 后发一个大写字母。B 只开蓝牙，W 只开 Wi-Fi，C 两项都开。'+(ble?'本实验对比 B 和 C。':'本实验对比 W 和 C。')+'切换模式前要重启。'],
  ...(ble?[blue,wifi]:[wifi,blue]),waiting,together
 ]
}
function wireTrials(id){
 const red='#ff655c',green='#68e9a1',blue='#64acff',amber='#ffb655'
 const examples={
  linkmeter:[
   ['稳定连接','已连上自家 2.4 GHz 网络','oled.sda','-51 dBm','当前 RSSI 为 −51 dBm。数值越接近 0，收到的信号越强。首次连接前的等待时间不计作掉线。'],
   ['连接中断','断开一次，计数加一','oled.sda','OFFLINE','连接从在线变为离线时记录一次，断开期间没有实时 RSSI。这里只模拟自身连接变化，不发干扰或扫描其他网络。'],
   ['重新连上','连接恢复，保留一次掉线','oled.sda','-66 dBm','重新连接后继续更新信号强度。比起刚才的 −51 dBm，−66 dBm 更弱。单看信号强度不能确定掉线原因。'],
   ['按键清零','统计归零，连接保持','key.a oled.sda','R2 -66 dBm','按一下使 GPIO6 短暂接地。程序重置本轮掉线统计并刷新屏幕，当前 Wi-Fi 连接仍然保留。']
  ],
  lens:[
   ['灯灭','启动后红灯熄灭','J3-2','OFF','保持 BOOT 松开再上电。灯珠朝向自己的镜头，从灯旁观察反光，勿直视灯珠或照向他人。'],
   ['按 BOOT 开','红灯恒亮，观察两种反光','@boot J3-2 led.p','ON','按键让 GPIO0 短暂接地，GPIO23 输出高电平。图中依次为镜头、金属和哑光纸。前两者都可能有亮点，不能据此判断有摄像头。再按可关，最长 60 秒。',red,60000,3],
   ['再按关灯','手动关灯','@boot J3-2','OFF','松开后再按一次，GPIO23 回到低电平，外接红灯熄灭。板上的电源指示灯仍会亮。'],
   ['满 60 秒','计时结束，红灯自动关闭','J3-2','OFF','开灯满 60 秒，即使没有再次按键，程序也会把 GPIO23 拉低。整段照明保持恒亮，不使用闪烁。']
  ],
  recorder:[
   ['待机','绿灯 · 可录音','@rgb','READY','先公开说明录音用途，征得所有在场者同意，再操作实体按键。这里仅模拟状态，不调用麦克风。',green],
   ['按键录音','红灯常亮 · 正在录音','key.a mic.sd @rgb','RECORDING','GPIO7 按钮触发本地录音。INMP441 通过 I²S 送入声音，红灯保持常亮。再按一次或满 30 秒后结束。',red,30000,2],
   ['按键停止','黄灯 · 写入 WAV','@rgb','SAVING','停止采集后，在板上写入并核对 WAV。请保持供电，不复位、不开串口，等蓝灯亮起。演示中写入用时仅作示意。','#ffda60',2000,3],
   ['保存完成','蓝灯 · 已有录音，禁止覆盖','@uart @rgb','SAVED','通过 USB 串口用 get 取回 WAV，核对备份后再用 clear 清除板上文件。清除前不能再录，重新上电仍是蓝灯。',blue],
   ['存储故障','紫灯 · 存储异常','@rgb @uart','ERROR','检查串口中的文件系统挂载或写入错误，先保护原文件。排除分区、空间或供电问题后再试。','#ca89ff']
  ],
  level:[
   ['放平','两轴均在 ±0.5° 以内','mpu.sda oled.sda','LEVEL','静止时重力提供方向参考。横滚与俯仰都在水平容差内，气泡靠近十字中心。'],
   ['倾斜','横滚 +9.4°，俯仰 −6.0°','mpu.sda oled.sda','TILT','将测量面垫高一侧并放稳。R 是横滚角，P 是俯仰角，任一超出水平容差就显示 TILT。'],
   ['移动中','暂停读角，等待放稳','mpu.sda oled.sda','HOLD STILL','移动时加速度包含运动分量，此时不能只靠重力可靠计算倾角。把板子放稳，等读数恢复。'],
   ['超出量程','倾角超过 ±45°','mpu.sda oled.sda','RANGE','任一绝对角超过 45° 时会提示量程并隐藏气泡。减小倾斜，再放稳读角。'],
   ['串口归零','改用当前平面作参考','@uart mpu.sda oled.sda','REL','静止时从串口发送 z，将当前姿态记为相对零点。此时 REL 为零也可能斜放，发 r 可切回绝对角 ABS。']
  ],
  drybox:[
   ['正常','绿灯 · 46% RH','sht.sda @rgb @uart','46% RH','SHT31 返回温湿度，串口输出统计。相对湿度在 35%～55% 之间时亮绿灯，两个边界都包含在内。',green],
   ['高湿计时','黄灯 · 超过 55% RH','sht.sda @rgb','62% RH','开箱后湿度升到 62%，先亮黄灯。连续高于 55% RH 满 60 秒才亮红灯，短暂升高后回落无需报警。','#ffda60',60000,2],
   ['持续 60 秒','红灯 · 持续高湿','sht.sda @rgb @uart','62% RH','已连续高于 55% RH 一分钟。检查箱门密封和干燥剂，查看串口记录，等温湿度稳定后再判断。',red],
   ['过干','蓝灯 · 低于 35% RH','sht.sda @rgb','29% RH','测得 29% RH，亮蓝灯提示低湿。35% 到 55% 是示例设定，实际存放条件以器材说明为准。',blue],
   ['读取失败','紫灯 · 无有效读数','sht.sda @rgb @uart','ERROR','不要把读数失败当成湿度为零。断电检查模块供电、共地、GPIO6 到 SDA 和 GPIO7 到 SCL 的接法。','#ca89ff']
  ],
  esp32:[
   ['开灯','红灯点亮','J3-2 led.p','ON','GPIO23 输出高电平，330 Ω 电阻限制流过 LED 的电流。',red],
   ['关灯','红灯熄灭','J3-2 led.p','OFF','GPIO23 改为低电平，灯灭了，开发板仍然通电。']
  ],
  s2:[
   ['按下暂停','播放器暂停','key.a @native','PAUSE','GPIO4 持续为低，消抖后通过原生 USB 发送播放暂停键。长按不会重复触发。'],
   ['再次按下','恢复播放','key.a @native','PLAY','先松开，再按一次。电脑收到相同的 HID 指令，切换回播放。']
  ],
  c2:[
   ['等待','红灯等待','J1-9','WAIT','板载共阳灯的红色通道拉低。此时按 BOOT 会被判抢跑。',red],
   ['开始','绿灯开始计时','J1-10','GO','GPIO1 拉低，绿灯点亮。此时按 BOOT，GPIO9 变低，程序计算反应时间。',green],
   ['抢跑','蓝灯提示抢跑','J3-6 @boot','EARLY','在红灯阶段提前按下 BOOT，蓝色通道点亮。',blue]
  ],
  c5:[
   ['强信号','绿色 · −48 dBm','@rgb','−48 dBm','Wi-Fi 信号强于 −60 dBm，GPIO27 向板载灯发送绿色数据。',green],
   ['中等','黄色 · −67 dBm','@rgb','−67 dBm','处于 −75 到 −60 dBm 之间。比较两个频段时，要保持开发板位置和朝向不变。',amber],
   ['较弱','红色 · −81 dBm','@rgb','−81 dBm','信号低于 −75 dBm。灯色反映接收信号强度，不能直接推算网速。',red]
  ],
  c6:[
   ['偏干','橙灯 · 指数 18','J1-13 @rgb','18 / 100','GPIO3 采样两只 10 kΩ 电阻的分压点。干湿指数低于 30，GPIO8 控制灯变橙。',amber],
   ['适中','绿灯 · 指数 56','J1-13 @rgb','56 / 100','指数在 30～74 之间。实物需要先用同一盆土校准干湿基准。',green],
   ['较湿','蓝灯 · 指数 86','J1-13 @rgb','86 / 100','指数达到 75 后显示蓝色。这个相对值不代表土壤含水百分比。',blue]
  ],
  h2:[
   ['读到 02','骰子点数 2','phone.ble @rgb','02','手机读取 BLE 特征，H2 返回一个字节，板载灯按点数闪两下。','#61dfea'],
   ['读到 05','骰子点数 5','phone.ble @rgb','05','再读一次，示例结果为 5，板载灯闪五下。实物由程序随机生成点数。','#61dfea']
  ],
  p4:[
   ['开始页','触屏待机','@dsi','START','MIPI DSI 送出画面，GPIO26 控制背光，GPIO27 复位面板。'],
   ['点击目标','命中后目标移位','@dsi','TAP','触控芯片把点击坐标送给程序。每次命中都会更新计数和下一处目标。']
  ],
  c61:[
   ['校时成功','屏幕显示时分','oled.sda','12:34','程序从网络获取时间，换算到 UTC+8，再通过 GPIO22 把数字图案写到 OLED。'],
   ['等待网络','四道短线','oled.sda','----','屏幕已能显示图形，等待网络校时。先查 Wi-Fi 和时间服务器连接。']
  ],
  c3:[
   ['待机','小猫眨眼','oled.sda','PET','GPIO4 传送像素，GPIO5 提供时钟。小猫每 3 秒眨眼一次，脸部随呼吸轻轻移动。'],
   ['按住互动键','小猫露出笑脸','key.a oled.sda','SMILE','按住按钮，GPIO6 读到低电平，程序重绘双眼。实物松开后还会保持笑脸两秒。']
  ],
  s3:[
   ['长按授权','蓝灯 · 等待远程触发','key.a @rgb','READY','长按录音键再松开，蓝灯亮起。30 秒内允许电脑触发一次录音。',blue],
   ['录音片段','红灯 · 采集左声道','mic.sd @rgb','16 kHz','WS 和 SCK 给出时序，麦克风经 SD 送出左声道样本。这里只播放示意，不访问麦克风。',red]
  ],
  s31:[
   ['三短','串口解码为 S','key.a','... = S','每次按住约 100 ms，GPIO3 三次短暂接地，松开至少 0.8 秒后输出字母。'],
   ['三长','串口解码为 O','key.a','--- = O','每次按住约 500 ms。按住达到 300 ms 记作划，连续三个划组成字母 O。']
  ],
  beat:[
   ['触碰 Do','第 1 键 · 262 Hz','do1.pad J2-9','262 Hz','GPIO32 的触摸读数下降，GPIO25 输出方波，经电阻驱动压电片。波纹表示发声。'],
   ['触碰 La','第 5 键 · 440 Hz','la.pad J2-9','440 Hz','触摸 GPIO13 对应的铜箔后，输出频率升高。画面中的波纹仅提示发声状态。']
  ],
  maze:[
   ['平放','白球停在起点','mpu.sda','FLAT','传感器和屏幕共用 SDA。平放后以当前读数为零点，白球保持不动。'],
   ['右边压低','白球向右靠墙','mpu.sda oled.sda','RIGHT','加速度计给出倾斜量，程序逐格移动白球。右侧第三个可通行格之后有墙。']
  ],
  focus:[
   ['顺时针','音量上调','enc.clk enc.dt @native','VOL +','A、B 相依次变化。程序统计完整的一格后，通过原生 USB 发出音量增大键。'],
   ['逆时针','音量下调','enc.clk enc.dt @native','VOL −','两相变化次序反过来，程序发出音量减小键。'],
   ['按下','切换静音','enc.sw @native','MUTE','SW 闭合到地，GPIO6 稳定为低后发送一次静音键。']
  ],
  equalizer:[
   ['440 Hz','第 5 根频谱柱最高','mic.sd oled.sda','440 Hz','模拟 440 Hz 单音。GPIO6 接收左声道，程序分析 512 个采样点，再经 GPIO8 更新屏幕。'],
   ['1 kHz','第 7 根频谱柱最高','mic.sd oled.sda','1 kHz','输入升到 1000 Hz。峰值向右移动，柱高表示相对强度。'],
   ['乐曲','多个频段同时变化','mic.sd oled.sda','MUSIC','演示多频信号。每根柱代表一个频段，短横线保留最近的峰值。']
  ],
  climate:[
   ['晴朗','适合晾衣','sht.sda','24°C  46%','SHT31 返回 24 ℃ 和 46% 相对湿度。主板接收读数后，更新本地网页上的建议。'],
   ['偏潮','偏潮，换个位置','sht.sda','20°C  76%','湿度达到 70% 后优先提示换位置。实物每 30 秒采样一次。']
  ],
  radar:[
   ['20 cm','红灯 · 距离较近','tof.sda @rgb','200 mm','连续三次读到小于 300 mm 的距离，GPIO27 控制灯变红。',red],
   ['40 cm','黄灯 · 中间档','tof.sda @rgb','400 mm','300～499 mm 属于中间档。偶尔一次遮挡不会马上改变灯色。',amber],
   ['60 cm','绿灯 · 距离较远','tof.sda @rgb','600 mm','500～1200 mm 对应绿灯。超出本项目测量范围或读取失败则为蓝灯。',green]
  ],
  finder:[
   ['发送 1','橙灯与响铃同步','phone.ble J3-7 @rgb','RING','手机发送字符 1，GPIO12 驱动压电片，灯光每 250 ms 切换一次。实物满 15 秒自动停。',amber,15000,1],
   ['发送 0','停止响铃','phone.ble','STOP','手机发送字符 0，程序关闭方波和灯光。断开蓝牙也会停止。']
  ],
  postcard:[
   ['发送爱心','OLED 显示爱心','oled.sda','HEART','程序把手机的 16×8 格图案放大到 128×64 像素，通过 I²C 更新 OLED。'],
   ['发送小猫','OLED 更新为小猫','oled.sda','CAT','再次发送会覆盖上一张。实物把最后一张图存入 Flash，重新上电可以恢复。']
  ],
  race:[
   ['A 抢答','红灯 · A 得分','left.a J1-9','A +1','绿灯后 A 先按下，GPIO2 接地。胜方由红灯表示。',red],
   ['B 抢答','蓝灯 · B 得分','right.a J3-6','B +1','B 先按下，GPIO3 接地，GPIO8 拉低点亮蓝灯。',blue],
   ['同时按','白灯 · 平局','left.a right.a','TIE','两次有效按下相差不超过 10 ms，三色通道一起亮，双方均不得分。','#fff7dc']
  ],
  parking:[
   ['空车库','绿灯 · 4 个空位','@rgb','FREE 4/4','上电默认四个空位。同时按住两键两秒也能恢复空库状态。',green],
   ['进入 3 辆','橙灯 · 剩 1 位','enter.a @rgb','FREE 1/4','入口键有效按下再松开三次，空位减到一个。',amber],
   ['车库满','红灯 · 无空位','enter.a @rgb','FREE 0/4','四个空位都被占用。再按入口键不会继续减，出口键可增加空位。',red]
  ],
  rain:[
   ['正常','水位正常','oled.sda','OK','浮球处于低位，GPIO24 因内部上拉读高，屏幕显示 OK。'],
   ['满水','屏幕反色告警','float.a oled.sda','WET!','浮球闭合一秒后，程序每半秒反转屏幕颜色。此时按确认键也不能清掉提醒。'],
   ['排水后','等待按键确认','ack.a oled.sda','CHECK','水位恢复后出现 CHECK。检查水盘，再按确认键使 GPIO29 接地，恢复正常显示。']
  ],
  sketch:[
   ['蓝色画笔','蓝色细笔','@dsi','BLUE','触控输入位置，程序在画布上补齐笔迹，再经排线送出彩色画面。'],
   ['绿色粗笔','绿色粗笔','@dsi','GREEN','换成 18 像素画笔，手指滑过时画出更粗的绿色线条。'],
   ['清空','回到白色画布','@dsi','CLEAR','CLEAR 将内存中的画布清空。实物断电后也不会保留笔迹。']
  ],
  fridge:[
   ['关门','门磁闭合，提示停止','door.a','CLOSED','磁铁靠近，门磁让 GPIO6 接地。程序清零计时并关闭压电片。'],
   ['开门 30 秒','压电片响两声','door.a J3-8','ALERT','门磁断开，输入变高。持续 30 秒后本地发出两声提醒，波纹表示提示音。']
  ]
 }
 const samples=wireCoexist(id)?wireCoexistTrials(id):examples[id]
 return samples.map(([action,title,net,readout,why,color,duration,next],index)=>({action,title,net:net.split(' '),readout,why,color,index,duration,next}))
}

// One diagnostic question per circuit family, with a link back to the exact contact.
function wireFault(id){
 const byType={
  blelab:['数据线接在右侧 USB 口，115200 串口没有模式提示。先检查什么？','断电改接左侧 UART 口','在排针另接供电','左侧 Micro-B 经 USB 转串口芯片连接程序使用的 UART。用可传数据的线接电脑，选择新出现的端口并重启。只需要这一路供电。','@uart'],
  wifilab:['串口已经显示网页地址，电脑却只插了 USB，没有接入局域网。怎样访问？','电脑加入同一局域网','再插一根 USB 数据线','板载网页由 S3 通过 Wi-Fi 提供。电脑须能经自家局域网访问 S3，USB 只负责供电、烧录与串口。不要为了网页访问多接一根线。','pc.wifi'],
  linkmeter:['网络连接正常，清零键却一直读低。哪里容易接错？','按钮两脚在同一排','OLED 用了 3.3 V 供电','若两只脚落在同一导通排，GPIO6 将一直接地。断电后将两脚分排，复核第一排接 GPIO6、第三排接地。','key.a'],
  lens:['复位后不运行，发现 BOOT 一直被压住。如何恢复？','松开 BOOT 再复位','一直按住等灯亮','BOOT 接到启动配置脚 GPIO0，上电时拉低可能进入下载模式。启动后才用它切换红灯。','@boot'],
  recorder:['红灯正常，录音却没有声音，麦克风 L/R 接到了 3V3。怎么改？','断电后把 L/R 改接地','把数据线串入 100 kΩ','程序读取左声道，L/R 接高会选中右声道。改接公共地，再确认 SD 直接连 GPIO6，下拉电阻接在 SD 与地之间。','mic.lr'],
  level:['屏幕正常，传感器地址却是 0x69。如何恢复为程序设置的 0x68？','断电后把 AD0 接地','互换两条总线信号','MPU6050 的 AD0 决定地址最低位。把 AD0 接 J1-6 的 GND，OLED 与传感器仍然共用 GPIO4 和 GPIO5。','mpu.ad0'],
  drybox:['紫灯亮，检查发现 SDA 接到了 GPIO7。如何恢复通信？','断电改接 GPIO6','延长高湿计时','紫灯表示读取失败。断电后接 GPIO6 到 SDA、GPIO7 到 SCL，并检查 3V3 和 GND。高湿计时只对有效读数有意义。','sht.sda'],
  lamp:['LED 灯不亮，发现长脚和短脚插进同一排。先做什么？','让长短脚分属两排','换更大的电源','同一排五孔相通，两脚之间就没有电压差。先断电，再把长脚移到串联限流电阻所在排，短脚接地。','led.p'],
  led:['板载彩灯已经焊好，要在 RGB 引脚上另接一根供电线吗？','排针留空','另接一根 3V3 线','板载灯已经供电。程序通过板内连线控制灯色，外接供电会干扰数据输出或启动电平。','@rgb'],
  key:['没按按钮，程序却一直读到低电平。先核对什么？','按钮两脚是否在同一导通排','是否开启了蓝牙','两脚落到同一导通排会让输入直接接地。断电后把两只脚分排，确认松开时输入能恢复高电平。','key.a'],
  audio:['麦克风有供电，程序却读不到左声道。先查哪根线？','声道选择 L/R','屏幕时钟 SCL','程序读取左声道，L/R 应接地。麦克风的数据脚 SD 还要接到 GPIO6，不能与时钟线混接。','mic.lr'],
  oled:['屏幕上电后找不到 I²C 地址，发现 SDA 接到了时钟脚。怎么处理？','断电后核对 SDA、SCL','先交换电源和地','SDA 传数据，SCL 提供时钟。按程序指定的引脚逐一复核。不要试着反接电源。','oled.sda'],
  panel:['屏幕排线和背光线已接好，转接板却没有供电。还缺什么？','转接板 J1 的 USB-C 电源','摄像头排线','屏幕和背光需要独立的 5 V USB 供电。先断电检查排线，按教程给 J1 供电时不再并接两板之间的电源跳线。','lcd.j1'],
  usb:['上传成功，电脑却收不到媒体键。数据线应该换到哪个口？','原生 USB','继续用 USB 转串口','串口桥用于下载草图。完成后拔下同一根数据线，改接芯片原生 USB，才能发送 HID 报告。','@native'],
  div:['采样线误接到探头 AOUT，读值与校准时不同。应移到哪一排？','第 3 排，两个电阻的交点','第 4 排，公共地','AOUT 还没有经过分压。断电后把 GPIO3 接到 R1 和 R2 的交点，才能读到约一半的电压。','J1-13'],
  piezo:['无源压电片的串联电阻两脚插在同一排。会发生什么？','电阻被短接，失去限流作用','电阻作用不变','同一五孔组内的铜片会绕过电阻。先拔掉电源，将两脚分别插入两排。','r.a'],
  bus:['传感器一直找不到，检测到 SDA 与 SCL 对调。先做什么？','断电再交换两根信号线','提高 USB 电压','I²C 依赖一根双向数据线和一根时钟线。先对照排针表与模块丝印，再重新上电。',id==='radar'?'tof.sda':'sht.sda'],
  race:['只按 A 键，两路输入却同时被拉低。哪两条线最需要检查？','两键的独立信号线','公共地和 USB 屏蔽层','按钮的地线可以共用，两根输入线要分开接。若放在同一五孔组内，程序会把两键同时视为按下。','left.a']
 }
 const group={esp32:'lamp',s2:'usb',focus:'usb',s31:'key',s3:'audio',equalizer:'audio',c3:'oled',maze:'oled',postcard:'oled',rain:'oled',c61:'oled',c6:'div',p4:'panel',sketch:'panel',finder:'piezo',beat:'piezo',fridge:'piezo',climate:'bus',radar:'bus',race:'race'}
 return byType[id]||byType[group[id]||'led']
}
