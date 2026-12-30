// Shared orthographic world. Positions are measured in header pitches.
function createWireScene(id,overlay){
 const k=boardFor(id),plan=WIRE_PLANS[id],items=[],ports=new Map(),lines=[]
 let powerLed,board,state,markers=[],targets=[],tracks=[],raf=0,started=0,amount=1,active=0,mode='steps',chosen='',labels=true
 const ctx=overlay.getContext('2d'),coexist=wireCoexist(id)
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
 const colors={power:'#ff707a',ground:'#bfcde2',usb:'#91b6f8',swap:'#91b6f8',flex:'#ffbf65',radio:'#bd99ff',internal:'#7eb7ff'}
 const names={power:'供电',ground:'地线',usb:'USB 连接',swap:'更换接口',flex:'屏幕排线',radio:'无线通信',internal:'板内已接',signal:'信号线'}
 const signals=['#56e5c4','#ffce54','#b6a0ff','#67ccff','#ff9d69','#fc90d7']
 function init({w,h,dual,pins,parts,add}){
   board={w,h,dual}
   powerLed=parts.find(o=>o.item?.id==='led-1')
   for(const p of pins){
    const label=p.p[4]!=null?'GPIO'+p.p[4]:p.p[1]
    ports.set(p.id,{...p,key:p.id,owner:name(k),label,z:dual?1.77:.4})
   }
   const sockets={'@uart':[k==='p4'?'socket-3':'socket-1',k==='p4'?'USB Serial/JTAG':(['esp32','c2','c3'].includes(k)?'Micro-B':'USB-UART')],
     '@native':[k==='p4'?'socket-3':'socket-2',k==='p4'?'USB Serial/JTAG':'原生 USB'],
     '@rgb':['rgb-1','板载 RGB'],'@boot':[k==='esp32'?'button-2':'button-1','BOOT'],'@dsi':['flex-1','J5 · DSI'],'@antenna':['antenna-1','天线']}
   for(const [key,[part,label]] of Object.entries(sockets)){
    if(!plan.steps.some(s=>s[0]===key||s[1]===key))continue
    const solids=parts.filter(o=>o.item?.id===part)
    const largest=solids.sort((a,b)=>b.w*b.h-a.w*a.h)[0]
    if(!largest)throw Error(id+' missing device '+key)
    const x=largest.x+largest.w/2,y=largest.item.kind==='socket'?Math.max(...solids.map(o=>o.y+o.h))-.16:largest.y+largest.h/2
    ports.set(key,{key,owner:name(k),label,x,y,z:Math.max(...solids.map(o=>o.z+o.d)),component:largest.item})
   }
   for(const [uid,[type,label]] of Object.entries(plan.modules)){
    const shapes=[],m=wireModule(type,label,part=>shapes.push(part),id)
    items.push({uid,type,label,...m,shapes})
   }
   const of=t=>items.filter(o=>o.type===t)
   const used=new Set()
   // Stacks preserve space above pin headers and below USB sockets for cable bends.
   function stack(types,x,y,gap=2.7){
    const list=types.flatMap(of).filter(o=>!used.has(o))
    const width=Math.max(0,...list.map(o=>o.w))
    for(const m of list){
     m.x=x+(width-m.w)/2;m.y=y
     y+=m.h+gap;used.add(m)
    }
    return x+width
   }
   function row(types,x,y,gap=2.5){
    const list=types.flatMap(of).filter(o=>!used.has(o))
    const height=Math.max(0,...list.map(o=>o.h))
    for(const m of list){
     m.x=x;m.y=y+(height-m.h)/2
     x+=m.w+gap;used.add(m)
    }
    return y+height
   }
   const X=w+(dual?7:6)
   if(coexist){
    // Keep the Bluetooth client clear of the curved LAN path to the same computer.
    stack(['phone'],X+3,3.2)
   }else if(id==='beat'){
    row(['foil'],X,0,1.5);row(['bread','res','piezo'],X,6.9,2.5)
   }else if(['maze','level','equalizer','s3','recorder','rain'].includes(id)){
    stack(['bread','res'],X,3,4)
    stack(['mic','mpu','float','oled','key'],X+10,0)
   }else if(id==='c6'){
    stack(['bread','res'],X,1,3.5);stack(['soil'],X+11,.5)
   }else if(id==='fridge'||id==='finder'){
    stack(['bread','res'],X,2,3.5);stack(['reed','piezo'],X+10,0);stack(['phone'],X+11,10)
   }else if(id==='p4'||id==='sketch'){
    stack(['lcd'],X,1);stack(['power'],X+11,21)
   }else if(id==='race'||id==='parking'){
    row(['key'],X,.5,3.5);stack(['bread'],X+3,7.5)
   }else if(id==='c3'||id==='linkmeter'){
    stack(['oled'],X+10,0);stack(['bread','key'],X,.15,3)
   }else if(id==='esp32'||id==='lens'){
    stack(['bread','res'],X,.5);stack(['led'],X+9,2)
   }else{
    stack(['oled','key','sht','tof','encoder','phone','bread'],X,0)
   }
   const other=items.filter(m=>!used.has(m)&&!['pc','power'].includes(m.type))
   if(other.length)stack([...new Set(other.map(m=>m.type))],Math.max(X,...[...used].map(m=>m.x+m.w+3)),0)
   const topOfPC=Math.max(h-5.5,...[...used].filter(o=>o.x<X+(id==='fridge'?17:9)).map(o=>o.y+o.h+3))
   row(['pc','power'],X,topOfPC,3)
   let right=w,bottom=h+2.3
   for(const m of items){
    for(const shape of m.shapes)add({...shape,x:m.x+shape.x,y:m.y+shape.y})
    right=Math.max(right,m.x+m.w);bottom=Math.max(bottom,m.y+m.h+1.2)
    for(const [p,[x,y,z,label]] of Object.entries(m.ports)){
     const key=m.uid+'.'+p
     ports.set(key,{key,module:m,owner:m.label,label,x:m.x+x,y:m.y+y,z})
    }
    delete m.shapes
   }
   let sig=0
   const counts={},netColors={}
   function resolve(key){
    const p=ports.get(key)
    if(!p)throw Error(id+' invalid terminal '+key)
    if(p.module?.type!=='bread')return p
    const total=plan.steps.filter(s=>s[0]===key||s[1]===key).length
    const num=counts[key]||0;counts[key]=num+1
    // Keep both legs of a through-hole switch in the same physical column.
    const reverse=total===2&&plan.steps.find(s=>s[1]===key)?.[0]==='key.b'
    const n=total<2?0:(reverse?-1:1)*Math.round(-2+num*4/(total-1))
    const contact={...p,key:key+'~'+num,x:p.x+n,bus:key,hole:n+3}
    ports.set(contact.key,contact)
    return contact
   }
   for(const [a,b,why,kind='signal',title] of plan.steps){
    const from=resolve(a),to=resolve(b)
    const bus=from.bus||to.bus
    const color=b==='pc.wifi'?'#83ebd5':colors[kind]||netColors[bus]||signals[sig++%signals.length]
    if(bus)netColors[bus]=color
    const line={a:from,b:to,why,kind,title:title||names[kind],category:names[kind],color,index:lines.length}
    if(to.bus&&['key','res','led'].includes(from.module?.type)){
      line.insert=true;line.category='插脚'
    }
    for(const p of [from,to]){
     p.links??=[];p.links.push(line.index)
     if(p.bus){
      const bus=ports.get(p.bus);bus.links??=[];bus.links.push(line.index)
     }
    }
    lines.push(line)
   }
   return {left:-2.5,top:-2.15,right:right+1.45,bottom:bottom+1.1}
 }
 // The output layer has a separate clock. Step playback can never switch on a device.
 let sample=null,monitor=null,elapsed=0,liveRAF=0,previous=0,halted=false,onTimeout=null
 const selectedNets=new Set()
 function updateNets(){
   selectedNets.clear()
   if(!sample)return
   for(const key of sample.net){
     const port=ports.get(key)
     for(const j of port?.links||[]){
       selectedNets.add(j)
       const l=lines[j],bus=l.a.bus||l.b.bus
       // Highlight the plate's bus and the control pin at the other end of it.
       if(bus)for(const n of ports.get(bus).links){
         const other=lines[n]
         if(other.a.p||other.b.p)selectedNets.add(n)
       }
     }
   }
 }
 function liveTick(now){
   liveRAF=0
   if(!sample||halted||studio.reduced())return
   if(!previous)previous=now
   if(now-previous>=40){
     elapsed+=Math.min(100,now-previous);previous=now
     if(onTimeout&&sample.duration&&elapsed>=sample.duration){
       const finish=onTimeout;onTimeout=null;finish();return
     }
     paint()
   }
   liveRAF=requestAnimationFrame(liveTick)
 }
 function redrawLive(){
   cancelAnimationFrame(liveRAF);liveRAF=0;previous=0
   if(sample&&!halted&&!studio.reduced())liveRAF=requestAnimationFrame(liveTick)
   paint()
 }
 function power(next,preview=null,finish=null){
   if(next&&mode!=='all'&&(active!==lines.length-1||mode==='one'))return false
   cancelAnimationFrame(raf);amount=1
   if(monitor&&monitor!==preview)monitor.getContext('2d').clearRect(0,0,monitor.width,monitor.height)
   sample=next||null;monitor=sample?preview:null;elapsed=0;onTimeout=sample?finish:null
   updateNets();redrawLive()
   return !!sample
 }
 function pause(value){halted=!!value;redrawLive()}
 function liveShapes(){
   const {pt,ex,ey,fy}=state
   if(monitor){
     const c=monitor.getContext('2d')
     c.save();c.setTransform(monitor.width/128,0,0,monitor.height/64,0,0)
     wireDisplay(c,id,sample,elapsed)
     c.restore()
   }
   for(const m of items){
     const z={lcd:1.48,oled:.77,pc:.4,phone:.31,foil:.21,piezo:.52,encoder:2.52}[m.type]
     if(z===undefined)continue
     const [x,y]=pt(m.x,m.y,z)
     ctx.save();ctx.transform(ex,ey,0,fy,x,y)
     wirePoweredPart(ctx,m,id,sample,elapsed)
     ctx.restore()
   }
 }
 function led(x,y,z,size,color){
   if(!color)return
   const {pt,ex,fy}=state,[a,b]=pt(x,y,z)
   const r=clamp(Math.min(ex,fy)*size,3,80)
   const glow=ctx.createRadialGradient(a,b,r*.25,a,b,r*2.35)
   glow.addColorStop(0,color+'ff');glow.addColorStop(.4,color+'8c');glow.addColorStop(1,color+'00')
   dot(a,b,r*2.35,glow);dot(a,b,r*.74,color,color+'cc',1.5);dot(a,b,r*.41,'#fff6e9bd')
 }
 function indicators(){
   if(powerLed)led(powerLed.x+powerLed.w/2,powerLed.y+powerLed.h/2,powerLed.z+powerLed.d,.26,'#ff5d45')
   const rgb=ports.get('@rgb')
   if(!rgb&&id!=='esp32'&&id!=='lens')return
   const count=Number(sample.readout)
   const off=id==='finder'?elapsed>=15000||elapsed%500>=250:id==='h2'&&(elapsed>=count*390||elapsed%390>=160)
   if(rgb&&!off)led(rgb.x,rgb.y,rgb.z,.57,sample.color)
   if(id==='esp32'||id==='lens'){
    const bulb=items.find(m=>m.type==='led')
    led(bulb.x+1.75,bulb.y+1.47,1.06,1.43,sample.color)
   }
 }
 function draw(view){
   state=view
   const {canvas}=state.ctx
   if(overlay.width!==canvas.width||overlay.height!==canvas.height){overlay.width=canvas.width;overlay.height=canvas.height}
   paint()
 }
 function replay(){
   if(sample)return
   cancelAnimationFrame(raf);amount=studio.reduced()?1:0;started=performance.now()
   function tick(now){
    const t=clamp((now-started)/1350,0,1)
    amount=t*t*(3-2*t)
    paint()
    if(t<1)raf=requestAnimationFrame(tick)
   }
   if(amount===0)raf=requestAnimationFrame(tick)
   paint()
 }
 function set(i,shown,selected,animate=true){
   active=i;mode=shown;chosen=selected
   if(sample&&mode!=='all'&&(active<lines.length-1||mode==='one'))power(null)
   if(animate&&!sample)replay()
   else {cancelAnimationFrame(raf);amount=1;paint()}
 }
 function shownLines(){
   const subset=mode==='all'?lines:mode==='one'?[lines[active]]:lines.slice(0,active+1)
   // One physical cable is moved to another jack, never draw both routes as live.
   return subset.filter(l=>{
    if(l.kind!=='usb'&&l.kind!=='swap')return true
    const swapped=subset.filter(o=>o.kind==='swap'&&(o.a.key===l.a.key||o.b.key===l.b.key))
    if(!swapped.length)return true
    if(sample)return l===swapped.at(-1)
    if(l.index===active&&l.kind==='usb')return true
    if(l.kind==='swap'&&subset.some(o=>o.index===active&&o.kind==='usb'&&(o.a.key===l.a.key||o.b.key===l.b.key)))return false
    return l===swapped.at(-1)
   })
 }
 function route(line){
   const {a,b,index,kind}=line
   const length=Math.hypot(a.x-b.x,a.y-b.y)
   const lift=Math.min(4.2,1.1+length*.12)+index%3*.32
   const joint=(p,q)=>{
    const z=p.z+lift
    if(kind==='usb'||kind==='swap')return [p.x+(q.x-p.x)*.18,Math.max(a.y,b.y,board.h)+2.3,.7]
    if(b.key==='pc.wifi')return p===a?[board.w+4,p.y+2,1.5]:[p.x-5,p.y-5,1.5]
    if(kind==='radio')return [p.x+(q.x-p.x)*.3,Math.min(p.y,q.y)-2,z]
    if(kind==='flex')return [p.x+(q.x-p.x)*.2,p.y,z]
    if(p.p&&!board.dual&&p.side===0&&kind!=='internal'){
     return [-2.5,p.y+((q.y>p.y?1:-1)*(index%3+1)*.52),z]
    }
    if(p.p&&board.dual)return [p.x,p.y-2,z]
    if(p.module&&['mpu','oled','sht','tof','encoder','soil'].includes(p.module.type))return [p.x,p.y-2.7-(index%3)*.5,z]
    const s=(index%4-1.5)*1.1
    return [p.x+(q.x-p.x)*.36,p.y+clamp((q.y-p.y)*.1+s,-2,2),z]
   }
   const {pt}=state
   const A=pt(a.x,a.y,a.z),B=pt(b.x,b.y,b.z),U=pt(...joint(a,b)),V=pt(...joint(b,a))
   return Array.from({length:65},(_,i)=>{
    const t=i/64,r=1-t
    return [0,1].map(d=>r*r*r*A[d]+3*r*r*t*U[d]+3*r*t*t*V[d]+t*t*t*B[d])
   })
 }
 function dot(x,y,r,fill,stroke,width=1.5){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 }
 function cable(line,selected,hovered){
   const {kind,color,index}=line
   const path=route(line)
   const dash=kind==='internal'||kind==='radio'
   const weight=clamp(state.fy*.2,3,7)*(kind==='flex'?2.9:/usb|swap/.test(kind)?1.75:1)
   const count=selected?Math.ceil(64*amount):64
   const [x,y]=path[count]
   tracks.push({line,path:path.slice(0,count+1)})
   ctx.save()
   const activeSignal=sample&&selectedNets.has(index)
   ctx.globalAlpha=selected||hovered||activeSignal?1:sample ? .44 :mode==='all'?.84:.46
   ctx.lineJoin=ctx.lineCap='round'
   if(dash)ctx.setLineDash([4,6])
   function pass(w,fill,dy=0){
    ctx.strokeStyle=fill;ctx.lineWidth=w;ctx.beginPath()
    for(let i=0;i<=count;i++)ctx.lineTo(path[i][0],path[i][1]+dy)
    ctx.stroke()
   }
   pass(weight+3,'#030c17db',1.3)
   pass(weight+1.7,'#040a11df')
   pass(weight,color)
   pass(weight*.28,'#ffffff70',-weight*.18)
   if(kind==='flex')pass(weight*.16,'#985d22')
   ctx.setLineDash([])
   if(activeSignal){
    // Pulses emphasize the active path without implying current direction.
    const t=studio.reduced() ? .5 :(elapsed/1450+index*.12)%1
    ctx.shadowColor=color;ctx.shadowBlur=9
    // Only the scheduled client action is shown. A reply or a successful delivery is never assumed.
    const client=coexist&&kind==='radio',phase=studio.reduced() ? .5 : (elapsed%1000)/1000
    for(const u of client?[line.b.key==='pc.wifi'?1-phase:phase]:[t,1-t]){
     const [px,py]=path[Math.round(u*64)]
     dot(px,py,clamp(weight*.82,3,6),'#f5fffc',color,1.5)
    }
   }
   if(selected&&amount<1){ctx.shadowColor=color;ctx.shadowBlur=14;dot(x,y,weight*.7+2,'white',color,2.5)}
   ctx.restore()
 }

 function paint(){
   if(!state||!lines.length)return
   const {pt,ex,fy,W,H,hovered}=state
   ctx.setTransform(overlay.width/W,0,0,overlay.height/H,0,0)
   ctx.clearRect(0,0,W,H)
   markers=[];targets=[];tracks=[]
   const current=lines[active],shown=shownLines()
   const px=p=>pt(p.x,p.y,p.z)
   const small=W<500,unit=Math.min(Math.abs(ex),Math.abs(fy))
   if(sample)liveShapes()
   const endpoints=sample?[]:[current.a,current.b]
   const center=pt(board.w/2,board.h/2)
   const lit=new Set(shown.flatMap(l=>[l.a.key,l.b.key]))
   const selected=ports.get(chosen)
   const hot=ports.get(hovered)||selected
   const high=[...new Set([hot,...endpoints].filter(Boolean))]
   function busMark(p){
    const bus=ports.get(p.bus)
    ctx.save();ctx.lineWidth=clamp(unit*.52,4,26);ctx.lineCap='round'
    ctx.beginPath();ctx.moveTo(...pt(bus.x-2,bus.y,bus.z));ctx.lineTo(...pt(bus.x+2,bus.y,bus.z))
    ctx.strokeStyle=current.color+'5e';ctx.stroke();ctx.restore()
   }
   if(sample){
    for(const j of selectedNets)for(const p of [lines[j].a,lines[j].b])if(p.bus)busMark(p)
   }else for(const p of endpoints)if(p.bus)busMark(p)
   for(const l of shown)if(sample?!selectedNets.has(l.index):l.index!==active)cable(l,false,hovered==='line:'+l.index)
   if(sample){
    for(const l of shown)if(selectedNets.has(l.index))cable(l,false,false)
   }else if(shown.includes(current))cable(current,true,false)
   for(const p of ports.values()){
    if(p.module?.type==='bread'&&!p.bus)continue
    const [x,y]=px(p)
    if(x<-15||y<-15||x>W+15||y>H+15)continue
    const physicalSize=clamp(unit*.5,6,21)
    if(p.p||p.links)targets.push({x,y,r:p.links?Math.max(11,physicalSize):physicalSize,p})
    if(high.includes(p)||!p.links||p.key==='@rgb'&&sample)continue
    const used=lit.has(p.key),link=sample&&p.links.find(i=>selectedNets.has(i))
    const color=used?lines[link??p.links.find(i=>shown.includes(lines[i]))??p.links[0]].color:'#d2e4f5'
    const r=clamp(unit*.24,2.6,9)
    dot(x,y,r+1.6,'#101b29a6','#080e1bbc',1.3)
    dot(x,y,r,used?color:null,color,used?1:1.1)
    if(used)dot(x,y,r*.36,'#27313b')
   }
   if(sample)indicators()
   // Leave the rest of the header accessible, including unused and future contacts.
   const obstacles=targets.filter(t=>!high.includes(t.p)).map(({x,y})=>[x-4,y-4,8,8])
   for(const p of high.slice().reverse()){
    const [x,y]=px(p),col=p===hot?'#fff':current.color
    const r=clamp(unit*.33,5.2,16)
    dot(x,y,r+3,'#08121d88','#050a14',2)
    dot(x,y,r+3,null,col,2.3)
    dot(x,y,r*.64,col,'#091422')
    dot(x,y,r*.25,'#fff')
    obstacles.push([x-r-5,y-r-5,2*r+10,2*r+10])
   }
   // Keep callouts outside glass displays, even when the device is unpowered.
   for(const m of items)if(m.type==='oled'||m.type==='lcd'){
    const oled=m.type==='oled',z=oled ? .77 : 1.48
    const top=m.y+(oled?2.7:.6),bottom=m.y+(oled?7.7:9.7)
    const corners=[pt(m.x,top,z),pt(m.x+m.w,top,z),pt(m.x,bottom,z),pt(m.x+m.w,bottom,z)]
    const x=corners.map(c=>c[0]),y=corners.map(c=>c[1])
    obstacles.push([Math.min(...x),Math.min(...y),Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)])
   }
   function collides(x,y,w,h){
    return obstacles.some(([a,b,c,d])=>x<a+c+3&&x+w+3>a&&y<b+d+3&&y+h+3>b)
   }
   function tag(text,anchor,opts,ink,key,low=false){
    const [x,y]=anchor
    if(x<0||x>W||y<0||y>H)return
    const fontSize=small?12:low?13:14
    ctx.font=(low?'500 ':'650 ')+fontSize+'px "Segoe UI","Microsoft YaHei",sans-serif'
    const width=Math.min(ctx.measureText(text).width+18,W*.60),height=fontSize+12
    let rect
    for(const [sx,sy] of opts){
     const left=clamp(x+sx-(sx===0?width/2:sx<0?width:0),4,W-width-4)
     const top=y+sy-(sy===0?height/2:sy<0?height:0)
     if(top<3||top+height>H-3||collides(left,top,width,height))continue
     rect=[left,top,width,height];break
    }
    if(!rect)return
    const [a,b]=rect
    obstacles.push(rect)
    if(!low){
     const u=clamp(x,a,a+width),v=clamp(y,b,b+height)
     ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(x+(u-x)*.4,y+(v-y)*.4)
     ctx.strokeStyle=ink;ctx.lineWidth=1.4;ctx.stroke()
    }
    ctx.beginPath();ctx.roundRect(...rect,6)
    ctx.fillStyle=low?'#15191eea':'#0a0c10f8';ctx.fill()
    ctx.lineWidth=low?1:1.4;ctx.strokeStyle=low?'#6e7986c0':ink;ctx.stroke()
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(text,a+width/2,b+height/2+.5,width-13)
    if(key)markers.push({x:a,y:b,w:width,h:height,key})
   }
   for(const p of high){
    if(!labels&&p!==hot)continue
    const [x,y]=px(p),s=(p.p?x>center[0]:x<W/2)?1:-1
    const g=clamp(unit*.54+16,22,45)
    const options=p.module?[[0,-g],[s*g,-g],[s*g,0],[0,g],[-s*g,0],[s*g,g],[0,-2*g],[0,2*g]]:
      [[s*g,0],[s*g,-g],[s*g,g],[-s*g,0],[0,-g],[0,g]]
    const label=p.p?p.label+(small?'':' · '+p.key):p.module?.type==='bread'?p.label+' · 孔 '+p.hole:p.label
    tag(label,[x,y],options,p===hot?'#fff':current.color,p.key)
   }
   if(!labels)return
   const caption=(name,x,y,width,height,key)=>{
    const bottom=pt(x+width/2,y+height),top=pt(x+width/2,y)
    if(bottom[1]<0||top[1]>H)return
    const anchor=top[1]>32?top:bottom
    tag(name,anchor,anchor===top?[[0,-6]]:[[0,6]],'#d7dfe7',key,true)
   }
   if(unit>10||!small)caption(name(k),0,0,board.w,board.h)
   for(const m of items){
    if(m.type==='foil'||(small&&unit<12&&items.length>3))continue
    caption(m.label,m.x,m.y,m.w,m.h,'module:'+m.uid)
   }
 }
 function hit(x,y){
   for(const m of markers)if(x>=m.x&&x<=m.x+m.w&&y>=m.y&&y<=m.y+m.h)return m.key
   let dist=Infinity,result=null
   for(const t of targets){
    const d=Math.hypot(x-t.x,y-t.y)
    if(d<t.r&&d<dist){dist=d;result=t.p.key}
   }
   if(result)return result
   for(const {path,line} of tracks.slice().reverse()){
    for(let j=1;j<path.length;j++){
     const [a,b]=path[j-1],dx=path[j][0]-a,dy=path[j][1]-b
     const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1)
     const d=Math.hypot(x-a-t*dx,y-b-t*dy)
     if(d<7&&d<dist){dist=d;result='line:'+line.index}
    }
   }
   if(result)return result
   if(state)for(const m of items){
     const [a,b]=state.pt(m.x,m.y,.45),u=(x-a)/state.ex,v=(y-b-u*state.ey)/state.fy
     if(u>=0&&u<=m.w&&v>=0&&v<=m.h)return 'module:'+m.uid
   }
   return null
 }
 function frameFor(key){
   const p=ports.get(key)
   if(!p)return
   const radius=p.component?4.5:p.p?3.3:3.8
   return {left:p.x-radius,right:p.x+radius,top:p.y-radius,bottom:p.y+radius,z:p.z}
 }
 return {init,draw,hit,set,lines,ports,items,frameFor,replay,power,pause,
  setLabels(value){labels=value;paint()},
  dispose(){cancelAnimationFrame(raf);cancelAnimationFrame(liveRAF);onTimeout=sample=monitor=state=null;overlay.width=overlay.height=1}}
}
