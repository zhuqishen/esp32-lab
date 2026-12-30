const heartBits=['0000111001110000','0001111111111000','0001101111111000','0001111111111000','0000111111110000','0000011111100000','0000001111000000','0000000110000000'].join('')
function makeArt(id,s={}){
 const gold='#ffce4c',mint='#55e5c1',pink='#ff768a',sky='#71c7ff',white='#f2f6fd',ink='#0a131f',muted='#40536b',box='#1c2e42'
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const rect=(x,y,w,h,fill,r=3,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
 const dot=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`
 const path=(d,c=white,w=2,f='none')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
 const text=(x,y,t,c=white,size=12)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="Consolas,monospace" font-size="${size}" font-weight="700">${t}</text>`
 const screen=()=>rect(24,18,192,108,box,10,'#60809a')+rect(31,25,178,94,ink,7)+many(4,i=>dot(i%2?210:30,i>1?119:25,2,muted))
 const sparkle=(x,y,c)=>path(`M${x-5} ${y}h10m-5-5v10`,c,2.5)
 const waves=(x,y,c)=>`<g class="pulseRing">${[9,17,25].map(r=>path(`M${x+r} ${y-r}q${r} ${r} 0 ${r*2}`,c,3)).join('')}</g>`
 const maze=['################','#...#......#...#','###.#.####.#.#.#','#...#....#...#.#','#.#####.######.#','#.....#....#...#','#.###...##...#.#','################'].join('')
 let art=''
 if(id==='postcard'){
  art=screen()+many(128,i=>rect(40+i%16*10,32+Math.floor(i/16)*10,8.6,8.6,heartBits[i]==='1'?pink:'#1b3041',1.4))+sparkle(61,56,gold)+sparkle(179,83,mint)
 }else if(id==='maze'){
  art=screen()+many(128,i=>maze[i]==='#'?rect(40+i%16*10,32+Math.floor(i/16)*10,10,10,mint,.6):'')+dot(55,47,4.6,gold)+rect(181,93,8,8,pink,2)+path('M66 47h9v20H55v19',gold,1.4)
 }else if(id==='beat'){
  art=many(5,i=>{
   const x=40+40*i,c=[pink,'#ff9d49',gold,mint,'#bf9aff'][i]
   return path(`M${x} 76v30q0 9 8 9h${120-x}`,c,1.6)+dot(x,79,18,c)+dot(x-7,73,3,'#ffffff80')+path(`M${x} 63q-1 -13 8 -17`,'#99e187',2.5)+path(`M${x} 57q-11 1 -12 -8q10 -1 12 8`,'#77ce85',1,'#77ce85')+text(x,84,['C','D','E','G','A'][i],ink,13)
  })+rect(97,106,46,19,box,5,muted)+many(6,i=>dot(105+6*i,115,1.8,mint))+path('M101 29V16l21-4v15',gold,3)+dot(96,30,5,gold)+dot(117,28,5,gold)+sparkle(56,27,mint)+sparkle(180,27,pink)
 }else if(id==='equalizer'){
  art=screen()+[2,4,7,9,6,4,7,5,3,5,8,4].map((h,i)=>`<g class="eqBand" style="animation-delay:-${i*.19}s">${many(h,j=>rect(39+i*13.7,106-j*8,10,6,j>6?pink:j>4?gold:mint,1))}${rect(39+i*13.7,101-h*8,10,2,white,1)}</g>`).join('')
 }else if(id==='focus'){
  art=rect(54,14,132,116,box,21,muted)+dot(120,72,48,ink)+many(26,i=>`<g transform="rotate(${-130+i*10} 120 72)">${rect(118.6,27,3,8,i<18?mint:muted,1)}</g>`)+dot(120,72,32,'#556c84','#a2b8ce')+dot(120,72,27,box)+path('M136 56l6 -6',gold,3)+text(120,78,'68',white,22)+text(120,116,'VOL',mint,12)
 }else if(id==='climate'){
  const t=s.t??24,rh=s.rh??46,chart=s.chart||[72,68,71,65,64,62,56,54,57,49,46]
  art=rect(18,15,204,113,box,13,muted)+dot(45,40,8,gold)+many(8,i=>`<g transform="rotate(${i*45} 45 40)">${path('M45 26v2',gold,2)}</g>`)+text(89,48,t+'°C',white,22)+text(175,49,rh+'%',mint,25)+many(3,i=>path('M33 '+(69+i*16)+'H207',muted,.6))+path(chart.map((v,i)=>(i?'L':'M')+(34+172*i/(chart.length-1))+' '+(113-(v-20)*.69)).join(''),mint,2.7)+dot(206,113-(rh-20)*.69,4,gold)+text(45,120,'-30m','#9bb7ce',9)+text(198,120,'NOW','#9bb7ce',9)
 }else if(id==='radar'){
  const n=s.n??43,c=n>120?sky:n<30?pink:n<50?gold:mint,x=104+Math.min(n,120)*.78
  art=rect(26,23,63,95,box,9,muted)+dot(57,42,7,c)+rect(34,63,48,17,'#090e19',5,'#748aa0')+dot(46,71,5,c)+dot(69,71,4,muted)+many(5,i=>dot(38+i*10,106,3,gold))+path(`M89 72H${x}`,c,2)+rect(x,35,17,73,'#506a84',5)+rect(x+3,39,3,65,sky,1)+text(150,26,n>120?'OUT':n+' cm',c,18)+many(12,i=>rect(95+9*i,112,2,i%3===0?10:6,'#7794a8',0))
 }else if(id==='finder'){
  const c=s.on===false?muted:gold
  art=path('M43 46l63-23 59 22-62 24Z','#a08fce',1.5,'#665da3')+path('M43 46l60 23v58l-60-24Z','#7975bb',1.5,'#534b89')+path('M103 69l62-24v57l-62 25Z','#938ece',1.5,'#393961')+path('M73 35l61 23v20',gold,8)+rect(66,70,24,27,ink,5)+dot(78,82,5,c)+path('M123 37l-9-7 4-4v13l-4-3 9-7',sky,1.5)+(s.on===false?'':waves(164,72,c))
 }else if(id==='fridge'){
  const open=s.open??true
  art=rect(74,9,87,126,'#a3c7d7',10)+rect(80,55,75,73,'#233c54',6)+rect(80,16,75,33,'#ddf1f4',5)+rect(86,22,3,20,'#435e76',1)+path('M83 85H151M83 109H151',white,2)+rect(92,64,10,19,mint)+rect(113,72,20,11,gold)+dot(118,100,7,pink)+(open?path('M154 55l42-10v75l-42 8Z','#b6dbe9',2,'#6e9cb5')+waves(33,68,s.alarm?pink:gold):rect(80,55,75,73,'#ddf1f4',5)+rect(86,61,3,32,muted,1))+dot(144,31,5,s.alarm?pink:mint)
 }else if(id==='rain'){
  art=rect(42,23,88,103,'#142839',8,'#94b8cf')+rect(47,54,78,67,'#2679a7',5)+path('M48 55q13-7 25 0t25 0t26 0',sky,3)+rect(81,12,11,88,white,3)+rect(68,43,38,24,gold,9)+path('M87 12h91v34',white,2)+rect(142,46,80,51,box,7,muted)+rect(149,53,66,37,ink,3)+text(181,77,'WET!',sky,19)
 }else if(id==='parking'){
  art=rect(22,16,196,111,box,10,muted)+rect(33,25,31,30,sky)+text(49,47,'P',ink,21)+text(149,47,'02 / 04',mint,23)+many(4,i=>rect(32+i*45,66,39,50,ink,4,muted)+(i%2===0?rect(39+i*45,69,25,44,i?gold:pink,7)+rect(42+i*45,79,19,12,box)+rect(42+i*45,101,19,6,box):text(52+i*45,97,'+',mint,22)))
 }else if(id==='race'){
  art=rect(20,21,200,102,box,15,muted)+rect(68,31,104,30,ink,5)+text(93,53,'02',pink,20)+text(120,52,':',white,18)+text(147,53,'01',sky,20)+dot(120,89,8,mint)+[pink,sky].map((c,i)=>dot(65+110*i,94,22,ink)+dot(65+110*i,90,20,c)+text(65+110*i,96,i?'B':'A',ink,19)).join('')
 }else if(id==='sketch'){
  art=screen()+rect(34,28,172,88,'#fff8e9',5)+dot(159,55,16,'#f5b82e')+path('M53 84l39-35 29 29 16-12 47 29H56','#15966b',5)+path('M75 76q18 5 38-9l24 21 24-5','#2878df',4)+['#17202A','#e44545','#f5b82e','#15966b','#2878df','#8948d8'].map((c,i)=>dot(51+14*i,105,5,c)).join('')+path('M166 85l49-52',muted,9)+path('M168 83l47-50',gold,5)
 }
 return `<svg class="kitArt" aria-label="${esc(PROJECTS[id].title)}效果示意" role="img" viewBox="0 0 240 144" width="240" height="144">${art}</svg>`
}

let unmountTry
function clearTryout(){
 if(typeof unmountTry==='function')unmountTry()
 unmountTry=null
}
function tryProject(id,compact=false){
 if(id==='blelab'||id==='wifilab')return `<section class="makerTrial coLab ${id}" id="radioBench" aria-label="无线共存实测"><div class="tryLabel"><i></i>实测工作台<span>本机分析</span></div><div class="tryHost" tabindex="-1"></div><div class="tryReport" role="status" aria-live="polite"></div></section>`
 return `<section class="makerTrial ${compact?'inShelf':''}" aria-label="${esc(PROJECTS[id].title)}互动模拟">
 <div class="tryLabel"><i></i>网页试玩<span>互动模拟</span></div>
 <div class="tryHost" tabindex="-1"></div>
 <div class="tryReport" role="status" aria-live="polite"></div></section>`
}
function mountTryout(id){
 const host=$('.tryHost'),note=$('.tryReport')
 const report=t=>{if(note.textContent!==t)note.textContent=t}
 if(window.toolLabs?.[id])unmountTry=window.toolLabs[id](host,report)
 else if(['beat','maze','focus','equalizer'].includes(id))unmountTry=window.musicLab(id,host,report)
 else if(['race','rain','sketch','parking'].includes(id))unmountTry=window.fieldLab(id,host,report)
 else if(id==='postcard')mountPixels(host,report)
 else unmountTry=mountSensors(id,host,report)
}
function mountPixels(host,report){
 const prev=read('pixelMail')
 const pixels=(typeof prev==='string'&&/^[01]{128}$/.test(prev)?prev:heartBits).split('')
 const cat=['0000000000000000','0001000000001000','0001100000011000','0001111111111000','0001011111101000','0001111001111000','0000111111110000','0000000000000000'].join('')
 host.innerHTML=`<div class="pixelLab"><div class="mailGrid" role="group" aria-label="像素画布，方向键移动，空格键绘制">${pixels.map((v,i)=>`<button aria-label="第${Math.floor(i/16)+1}行第${i%16+1}列" aria-pressed="${v==='1'}" tabindex="${i?-1:0}"></button>`).join('')}</div>
 <div class="tryButtons"><button data-paint="heart">爱心</button><button data-paint="cat">小猫</button><button data-paint="clear">清空</button><button data-paint="send" class="doTry">发送到屏幕</button></div></div>`
 const grid=host.querySelector('.mailGrid'),cells=Array.from(grid.children)
 let active=false,bit='1',last=-1,focus=0
 function update(i,n){
  pixels[i]=n;cells[i].setAttribute('aria-pressed',n==='1')
 }
 function setFocus(i){
  cells[focus].tabIndex=-1;focus=i;cells[i].tabIndex=0
 }
 function draft(){
  grid.classList.remove('delivered');report('草稿 · 点亮或擦除格子，再发送到模拟屏。')
 }
 function draw(e){
  const r=grid.getBoundingClientRect()
  const x=Math.floor((e.clientX-r.left)*16/r.width),y=Math.floor((e.clientY-r.top)*8/r.height)
  if(x<0||x>15||y<0||y>7){last=-1;return}
  const i=x+y*16
  if(e.type==='pointerdown'){bit=pixels[i]==='1'?'0':'1';setFocus(i);draft()}
  if(i===last)return
  const x0=last===-1?x:last%16,y0=last===-1?y:Math.floor(last/16)
  const n=Math.max(1,Math.abs(x-x0),Math.abs(y-y0))
  for(let j=1;j<=n;j++)update(Math.round(x0+(x-x0)*j/n)+16*Math.round(y0+(y-y0)*j/n),bit)
  last=i
 }
 grid.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  e.preventDefault();grid.setPointerCapture(e.pointerId);active=true;draw(e)
 }
 grid.onpointermove=e=>{if(active&&e.isPrimary)draw(e)}
 grid.onlostpointercapture=grid.onpointerup=grid.onpointercancel=()=>{active=false;last=-1}
 grid.onkeydown=e=>{
  const i=cells.indexOf(e.target)
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:16,ArrowUp:-16}[e.key]
  if(i<0||!delta)return
  e.preventDefault()
  const to=i+delta
  if(to<0||to>127||(Math.abs(delta)===1&&Math.floor(i/16)!==Math.floor(to/16)))return
  setFocus(to);cells[to].focus({preventScroll:true})
 }
 grid.onclick=e=>{
  const i=cells.indexOf(e.target)
  if(e.detail!==0||i<0)return
  update(i,pixels[i]==='1'?'0':'1');draft()
 }
 host.querySelector('.tryButtons').onclick=e=>{
  const key=e.target.dataset.paint
  if(!key)return
  if(key==='send'){
   const data=pixels.join('');save('pixelMail',data)
   grid.classList.add('delivered')
   report(`模拟屏已点亮 ${pixels.filter(i=>i==='1').length} 格${read('pixelMail')===data?' · 图案已保存在本机':''}`)
  }else{
   draft();const tpl=key==='heart'?heartBits:key==='cat'?cat:'0'.repeat(128)
   pixels.forEach((p,i)=>update(i,tpl[i]))
  }
 }
 report('点按或拖动画图，再次划过亮格可擦除。')
}
function mountSensors(id,host,report){
 const range=(label,min,max,v)=>`<label class="simRange">${label}<input type="range" aria-label="${label}" min="${min}" max="${max}" value="${v}"><b></b></label>`
 const action=(t,c='')=>`<button class="${c}">${t}</button>`
 const controls={
  fridge:action('开门','doTry')+action('下个 10 秒')+action('断开网络'),
  climate:range('温度',0,40,24)+range('湿度',20,95,46),
  finder:action('开始寻物','doTry')+action('断开蓝牙'),
  radar:range('距离',1,121,43)
 }
 host.innerHTML=`<div class="sensorLab"><div class="sensorArt"></div><div class="tryButtons">${controls[id]}</div></div>`
 const art=host.querySelector('.sensorArt'),show=state=>art.innerHTML=makeArt(id,state)
 const [a,b,c]=host.querySelectorAll('button'),[first,second]=host.querySelectorAll('input')
 let timer
 if(id==='climate'){
  const chart=[72,68,71,65,64,62,56,54,57,49,46]
  const update=()=>{
   const t=+first.value,rh=+second.value
   first.nextElementSibling.textContent=t+' °C';second.nextElementSibling.textContent=rh+'%'
   chart[chart.length-1]=rh
   show({t,rh,chart})
   report((rh>=70?'偏潮，换个位置':rh>=50||t<15?'慢干，留出间距':'适合晾衣')+' · 曲线模拟近半小时的湿度变化')
  }
  second.onchange=()=>{chart.push(+second.value);chart.shift()}
  first.oninput=second.oninput=update;update()
 }else if(id==='radar'){
  function update(){
   const n=+first.value
   first.nextElementSibling.textContent=n>120?'>120 cm':n+' cm'
   clearTimeout(timer);report('测距中 · 等待 3 次连续读数确认')
   timer=setTimeout(()=>{show({n});report(n>120?'蓝灯 · 已超出设定范围':n<30?'红灯 · 小于 30 厘米':n<50?'黄灯 · 30 至不足 50 厘米':'绿灯 · 50 至 120 厘米')},300)
  }
  show({n:43});first.oninput=update;update()
 }else if(id==='finder'){
  let linked=true,ticks=0
  function stop(){
   clearInterval(timer);ticks=0;show({on:false});a.textContent='开始寻物'
   report(linked?'模拟蓝牙已连接 · 发送字符 1，观察声光提示。':'已断开，提示停止 · 等待重新连接')
  }
  function pulse(){
   if(++ticks>60){stop();report('已到 15 秒，自动停止。');return}
   show({on:studio.reduced()||ticks%2===1});report('模拟声光提示 · 每 250 ms 切换 · 剩余 '+(16-Math.ceil(ticks/4))+' 秒')
  }
  a.onclick=()=>{
   if(ticks){stop();report('已发送字符 0，停止提示。');return}
   a.textContent='停止寻物';pulse();timer=setInterval(pulse,250)
  }
  b.onclick=()=>{linked=!linked;b.textContent=linked?'断开蓝牙':'连接蓝牙';a.disabled=!linked;stop()}
  stop()
 }else{
  let open=false,online=true,sec=0
  function display(){
   const alarm=sec>=30&&sec%10===0
   show({open,alarm});b.disabled=!open
   a.textContent=open?'关门':'开门';c.textContent=online?'断开网络':'恢复网络'
   report((online?'在线':'离线')+' · '+(!open?'门已关，计时清零':`已开门 ${sec} 秒 · ${alarm?'模拟响两声':sec<30?'还有 '+(30-sec)+' 秒提醒':'每 10 秒再响两声'}`))
  }
  a.onclick=()=>{
   open=!open;sec=0;clearInterval(timer);display()
   if(open)timer=setInterval(()=>{sec++;display()},1000)
  }
  b.onclick=()=>{sec=10*(Math.floor(sec/10)+1);display()};c.onclick=()=>{online=!online;display()};display()
 }
 return ()=>{clearTimeout(timer);clearInterval(timer)}
}
