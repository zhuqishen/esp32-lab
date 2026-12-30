// The model only stages the two client roles. It never opens a radio or measures packets.
function wireCoexist(id){return id==='blelab'||id==='wifilab'}
function wireServiceState(s,key){
 if(s.net.includes(key))return '1/s'
 if(s.readout==='C')return 'WAIT'
 return s.readout==='?'?'--':'OFF'
}
// Local dimensions in header pitches. Device silkscreens represent one common variant.
window.wireModule=function(type,label,add,project){
 const size={oled:[10,10],mpu:[8,10],mic:[7,6],res:[6,1.6],led:[3.5,5],key:[4.5,3.5],piezo:[7,7],foil:[3.4,3.4],soil:[5.5,16],encoder:[9,8],sht:[7,6],tof:[7.8,6],reed:[7,5],float:[5,9],lcd:[17,14],pc:[8,6],power:[4.5,5],phone:[4,7],bread:[6.6,5]}
 const [w,h]=size[type],ports={},mid=w/2,m=h/2
 const ink='#101720',metal='#b9c4d1',gold='#ebc373',white='#f6f7f7',mint='#67e8cc'
 const block=(x,y,w,h,z,d,fill,r=.08,paint,edge='#243043')=>add({x,y,z,d,w,h,r,fill,paint,edge})
 const box=(c,x,y,w,h,col,r=.04)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const mark=(c,x,y,t,col=white,s=.42,max=w-.6)=>{c.font='bold '+s+'px Arial,Microsoft YaHei';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,max)}
 const grad=(c,y,h,pal)=>{const g=c.createLinearGradient(0,y,0,y+h);pal.forEach((v,i)=>g.addColorStop(i/(pal.length-1),v));return g}
 const hole=(c,x,y,r)=>{box(c,x-r,y-r,r*2,r*2,gold,r);box(c,x-r*.65,y-r*.65,1.3*r,1.3*r,ink,r)}
 const silver=['#697482','#e6eff6','#bdcbd5','#98a4ab','#5f6b76']
 const S=(x,y,w,h,z,d=.22,r=.05)=>block(x,y,w,h,z,d,metal,r,c=>box(c,0,0,w,h,grad(c,0,h,silver)))
 const pin=(k,x,y,l,z=.62)=>{ports[k]=[x,y,z,l];block(x-.36,y-.36,.72,.72,.24,z-.24,ink,.09,c=>hole(c,.36,.36,.28))}
 const smd=(x,y,z=.24)=>{S(x,y,.76,.36,z,.13);block(x+.14,y,.48,.36,z+.13,.04,ink)}
 const portSet={oled:'GND VCC SCL SDA',mpu:'VCC GND SCL SDA XDA XCL AD0 INT',mic:'SCK WS SD L/R GND VDD',encoder:'CLK DT SW + GND',soil:'A + –',tof:'VIN GND SDA SCL XSH GPIO',sht:'VIN GND SCL SDA ADR'}
 if(portSet[type]){
  const sequence=portSet[type].split(' '),start=mid-(sequence.length-1)/2
  block(0,0,w,h,0,.24,({sht:'#523580',soil:'#171b22',tof:'#1d4561',mic:'#30518d',encoder:'#273230'})[type]||'#19529c',.28,c=>{
    for(let j=0;j<14;j++){
     c.strokeStyle='#85dde122';c.lineWidth=.072;c.beginPath();c.moveTo(.67+j*.16,2);c.lineTo(.67+j*.16,m+j*.11);c.lineTo(w-.54,m+j*.11);c.stroke()
    }
    sequence.forEach((s,i)=>mark(c,start+i,1.25,s,white,.34,.94))
    for(const x of [.56,w-.56])hole(c,x,h-.57,.38)
    mark(c,mid,h-.61,label,white,.54,w-2.3)
   })
  sequence.forEach((s,i)=>{
    const k=({'+':'vcc','–':'gnd',A:'out','L/R':'lr'})[s]||s.toLowerCase()
    pin(k,start+i,.51,s)
  })
  if(type==='oled'){
   block(.25,1.9,w-.5,6.7,.24,.53,'#121d2d',.18,c=>{
    box(c,.14,.14,9.22,6.42,'#040911',.12);box(c,.44,.86,8.62,4.98,'#071623')
    box(c,.45,.87,8.6,4.95,grad(c,.87,4.95,['#0f1924','#070b0e','#0a1219']))
    box(c,.19,.19,9.1,.06,'#a3bfdc')
   })
  }else if(type==='mpu'){
   for(let i=0;i<8;i++){S(2.38+i*.44,3,.22,4.05,.24);S(2,3.46+i*.44,4,.22,.24)}
   block(2.24,3.23,3.54,3.61,.36,.38,'#242b33',.1,c=>{mark(c,1.77,1.49,'InvenSense',metal,.43,3.1);mark(c,1.77,2.08,'MPU-6050',metal,.4,3.1);hole(c,.32,.32,.13)})
   for(let j=0;j<5;j++)smd(.45,2.6+j*.93)
   for(let i=0;i<4;i++)smd(1.54+i*1.4,7.75)
  }else if(type==='mic'){
   S(1.54,2.05,3.38,2.43,.24,.61,.23)
   block(1.67,2.15,3.1,2.1,.85,.05,metal,.14,c=>{mark(c,1.55,.76,'INMP',ink,.54,2.9);mark(c,1.55,1.41,'441',ink,.41)})
   smd(5.54,2.32);smd(5.54,3.34)
  }else if(type==='encoder'){
   S(2,1.87,5,5.2,.24,.71,.34)
   block(2.37,2.23,4.25,4.25,.95,1.2,'#485361',2.1,c=>{for(let j=0;j<38;j++){c.save();c.translate(2.12,2.12);c.rotate(j*Math.PI/19);box(c,-.062,-2.1,.124,.36,'#bfc7d1');c.restore()}})
   block(2.76,2.62,3.47,3.47,2.15,.36,'#212933',1.73,c=>box(c,1.62,.04,.22,1.19,white))
  }else if(type==='soil'){
   for(let j=0;j<3;j++)smd(1+j*1.32,2.3)
   block(.4,4.5,w-.8,10,.24,.02,ink,.5,c=>{for(let j=0;j<19;j++)box(c,.5+(j%2)*.41,.48+j*.46,3.3,.14,'#594d2d')})
  }else if(type==='tof'){
   block(1.74,2.43,4.32,1.62,.24,.5,ink,.12,c=>{hole(c,.83,.8,.48);hole(c,3.5,.8,.39);box(c,1.8,.26,.77,1.1,'#364253')})
   smd(.46,2.65);smd(6.5,3)
  }else{
   block(2.1,2.04,2.8,2.59,.24,.4,ink,.2,c=>{box(c,.3,.23,2.2,2.08,metal,.14);hole(c,1.4,1.28,.61)})
   smd(.51,2.61);smd(5.5,2.8)
  }
 }
 else if(type==='bread'){
  block(0,0,w,h,0,.58,'#d5dce4',.22,c=>{
   box(c,.23,.16,w-.46,h-.32,'#f6f9fb',.12)
   for(let i=0;i<4;i++){
    mark(c,.74,i+1,i+1,ink,.47)
    for(let j=0;j<5;j++){
     const x=mid-2+j
     box(c,x-.34,i+.66,.68,.68,grad(c,i+.66,.68,['#64717b','#dbe3e8','#eef3fa']),.09)
     box(c,x-.18,i+.82,.36,.36,'#181c24',.04)
    }
   }
  })
  for(let i=0;i<4;i++)ports['abcd'[i]]=[mid,i+1,.59,'第 '+(i+1)+' 排']
 }else if(type==='res'){
  S(0,m-.08,w,.16,.3,.13)
  block(1,m-.58,4,1.16,.35,.5,'#b59c74',.37,c=>{
   box(c,0,0,4,1.16,grad(c,0,1.16,['#987657','#e9d5a4','#fff5d7','#dfbd8e','#725f41']))
   const bars=label.includes('330')?['#ea6c20','#ea6c20','#79320b']:['#723000','#19171a',label.includes('100')?'#edcf21':label.includes('10')?'#f47c1b':'#e6261b']
   bars.concat('#b89326').forEach((v,i)=>box(c,[.54,1.23,1.92,3.16][i],0,.25,1.16,v))
  })
  ports.a=[.1,m,.43,'引脚 A'];ports.b=[w-.1,m,.43,'引脚 B']
 }else if(type==='key'){
  S(0,m-.22,w,.44,.21,.11)
  block(.72,.22,w-1.44,h-.44,.26,.66,ink,.21)
  S(.83,.32,2.84,2.86,.92,.1,.16)
  block(mid-.99,m-.99,1.98,1.98,1.02,.68,/红|入口/.test(label)?'#eb6463':/蓝|出口/.test(label)?'#539de3':'#303841',.99,c=>box(c,.44,.22,1,.18,'#ffffff47',.07))
  ports.a=[.17,m,.33,'触点 A'];ports.b=[w-.17,m,.33,'触点 B']
 }else if(type==='led'){
  S(1,2,.23,2.9,0,.25);S(2.27,2,.23,2.37,0,.25)
  block(.32,.03,2.86,2.93,.3,.76,'#a71c28',1.4,c=>{const g=c.createRadialGradient(.9,.7,.1,1.45,1.48,1.8);g.addColorStop(0,'#d89888');g.addColorStop(.32,'#ab302a');g.addColorStop(.84,'#a5162f');g.addColorStop(1,'#fd4949');box(c,0,0,2.86,2.93,g)})
  block(.1,2.5,3.3,.49,.39,.7,'#872535',.2)
  ports.p=[1.12,4.83,.24,'长脚 +'];ports.n=[2.39,4.29,.24,'短脚 −']
 }else if(type==='piezo'){
  block(.5,0,6,6,0,.14,'#dda844',3)
  block(1.32,.82,4.36,4.36,.14,.09,'#f4ebe1',2.18)
  block(1.61,1.11,3.78,3.78,.23,.04,metal,1.89,c=>box(c,0,0,3.78,3.78,grad(c,0,3.78,silver)))
  for(const n of [0,1]){
   const x=2.45+2*n,y=n?5.26:3.62
   S(x-.2,y,.4,.4,.26,.24,.2)
   block(x-.08,y+.15,.16,6.86-y,.3,.1,n?'#202936':'#ef4558')
   ports[n?'n':'p']=[x,6.94,.4,n?'黑线 −':'红线 +']
  }
 }else if(type==='foil'){
  block(0,0,w,h,.12,.09,'#cf8240',.35,c=>{box(c,0,0,w,h,grad(c,0,h,['#ac5328','#e9a968','#b76237','#ffcb88']));mark(c,mid,m,label,'#5a2919',.68,3)})
  ports.pad=[mid,h-.19,.22,'铜箔']
 }else if(type==='reed'||type==='float'){
  for(let i=0;i<2;i++){
   const x=mid-.77+i*1.54
   block(x-.09,.25,.18,h-.3,.2,.12,i?'#98a8bf':'#d4d5d7')
   ports[i?'b':'a']=[x,h-.14,.35,'引线 '+(i?'B':'A')]
  }
  if(type==='reed'){
   for(let i=0;i<2;i++)block(.26,.21+i*1.92,w-.52,1.62,.38,.91,'#e9edef',.24,c=>{hole(c,.73,.81,.29);hole(c,5.78,.81,.29);mark(c,3.22,.8,i?'门磁':'磁铁',ink,.51)})
  }else{
   S(mid-.56,.1,1.12,7.6,.33,.95,.21);S(.85,.62,3.3,.69,.42,.65,.15)
   block(.2,3.1,4.6,3.2,.92,1.67,white,.72,c=>box(c,0,0,4.6,3.2,grad(c,0,3.2,['#7b909b','#f3f7fa','#fff','#acbbbf'])))
  }
 }else if(type==='lcd'){
  block(0,0,w,h,.05,.6,'#14625d',.23)
  block(.12,.18,16.76,9.91,.65,.83,ink,.13,c=>{
   box(c,.43,.43,15.9,9.05,grad(c,.43,9.05,['#101b27','#080d10']))
  })
  S(.62,11.35,4.1,1.8,.65,.38)
  for(let j=0;j<15;j++)block(.82+j*.25,11.44,.15,1.1,1.03,.07,gold)
  S(13,11.12,3,2.52,.65,1)
  ports.j3=[2.72,12.9,1.11,'J3 · DSI'];ports.j1=[14.5,13.56,1.65,'J1 · USB']
  for(let i=0;i<2;i++){const x=7.4+2*i;block(x-.47,11.12,.94,1.2,.65,.63,ink,.1,c=>hole(c,.47,.6,.34));ports[i?'pwm':'rst']=[x,11.72,1.28,i?'J6 · PWM':'J6 · RST_LCD']}
 }else if(type==='pc'||type==='power'||type==='phone'){
  const ph=type==='phone',pc=type==='pc'
  const depth=ph?.31:pc?.4:1.58
  block(0,0,w,h,0,depth,ph?metal:pc?'#43546b':'#e2edf2',.52,c=>{
   if(pc||ph){
    box(c,.16,.16,w-.32,h-.32,ink,.4)
    box(c,.31,.36,w-.62,ph?h-.72:h*.56,grad(c,.3,h,['#162028','#0c1015']),.2)
    if(ph)box(c,1.5,6.32,1,.06,'#96a4af')
    if(pc)for(let j=0;j<3;j++)for(let i=0;i<10;i++)box(c,.72+i*.665,4.02+j*.43,.54,.32,'#577189')
   }else mark(c,mid,2,'5 V',ink,.84)
  })
  if(ph)ports.ble=[mid,wireCoexist(project) ? .12 : 1,depth,wireCoexist(project)?'BLE 订阅':'蓝牙']
  else{
   S(.04,m-.91,1.34,1.82,depth,.23)
   block(.13,m-.72,1.07,1.44,depth+.23,.03,'#1c3448')
   ports.usb=[.28,m,depth+.27,pc?'USB':'5 V USB']
   // The bundle exporter requests the full port dictionary without a project id.
   if(pc&&(project==null||wireCoexist(project)))ports.wifi=[mid,.12,depth,'网页 · 经路由器']
  }
 }
 return {w,h,ports}
}

// Powered artwork is drawn on the transparent overlay, never in a board texture.
// A 128 × 64 local frame is also used for the enlarged preview beside the model.
function wireDisplay(c,id,s,ms){
 const ink='#061016',lit='#c6f4ff',mint='#83ebd5'
 const rect=(x,y,w,h,col=lit,r=0)=>{
  c.fillStyle=col
  if(!r){c.fillRect(x,y,w,h);return}
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 const text=(t,x,y,size,color=lit)=>{
  c.fillStyle=color;c.font='bold '+size+'px Consolas,monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,117)
 }
 const line=(pts,color,width=1)=>{
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
  c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.stroke()
 }
 const i=s.index,t=ms/1000
 rect(0,0,128,64,ink)
 if(wireCoexist(id)){
  const mode=s.readout
  text('UART 115200',35,8,9);text('MODE '+mode,99,8,10,'#ffcc59')
  line([[6,16],[122,16]],'#33505d')
  for(const [key,title,y,color] of [['phone.ble','BLE',29,'#cbafff'],['pc.wifi','HTTP',51,mint]]){
   const status=wireServiceState(s,key),on=status==='1/s',accent=on?color:'#80969f'
   text(title,20,y,11,accent)
   for(let x=39;x<86;x+=7)rect(x,y-1,4,2,accent)
   if(on){
    const phase=studio.reduced() ? .5 : (ms%1000)/1000
    rect(36+(key==='pc.wifi'?1-phase:phase)*47,y-3,6,6,lit,3)
   }
   text(status,107,y,11,accent)
  }
 }else if(id==='linkmeter'){
  const drops=i===1||i===2,reset=i===3
  text(i===1?'OFFLINE':i===0?'-51 dBm':'-66 dBm',64,11,18)
  text(reset?'AVG -66.0  MIN -66':i===2?'AVG -53.0  MIN -66':'AVG -50.4  MIN -63',64,29,10)
  text(drops?'DROPS 1  OFF 20s':'DROPS 0  OFF 0s',64,42,10)
  text((reset?'R2':'R1')+'   KEY: RESET',64,55,10)
 }else if(id==='level'){
  if(i===2||i===3)text(i===2?'HOLD STILL':'RANGE +/-45 deg',64,32,12)
  else{
   const roll=i===1?9.4:i===4?0:.2,pitch=i===1?-6:i===4?0:-.1
   const scale=22/Math.max(10,Math.hypot(roll,pitch))
   const angle=v=>(v>=0?'+':'')+v.toFixed(1)+'°'
   for(const r of [27,7]){
    c.strokeStyle=lit;c.lineWidth=1;c.beginPath();c.arc(30,31,r,0,Math.PI*2);c.stroke()
   }
   rect(4,31,53,1);rect(30,5,1,53)
   rect(26-Math.round(pitch*scale),27-Math.round(roll*scale),8,8,lit,4)
   text(i===4?'REL':'ABS',92,9,10)
   text('R '+angle(roll),92,24,11);text('P '+angle(pitch),92,38,11)
   text(i===1?'TILT':'LEVEL',92,54,11)
  }
 }else if(id==='lens'){
  // Static reflections, independent of the animated signal markers.
  const on=i===1,edge='#8296a2'
  text(on?'LIGHT ON  '+Math.max(0,60-Math.floor(t))+'s':'LIGHT OFF',64,9,11,on?s.color:lit)
  for(const [x,r,col] of [[23,14,edge],[23,12,'#111d2e'],[23,8,'#344c5d'],[23,6,ink],[64,13,edge],[64,11,'#465969']]){
   rect(x-r,32-r,r*2,r*2,col,r)
  }
  line([[57,32],[71,32]],ink,3);line([[64,25],[64,39]],ink,3)
  rect(94,19,20,26,on?'#a48686':'#849196',1)
  if(on){
   for(const [x,y] of [[24,31],[69,27]]){
    rect(x-4,y-4,8,8,'#ff554466',4);rect(x-2,y-2,4,4,'#ff9380',2);rect(x-1,y-1,2,2,'#ffeccb',1)
   }
  }
  text('LENS',23,55,9);text('METAL',64,55,9);text('PAPER',104,55,9)
 }else if(id==='recorder'){
  const sec=Math.min(30,Math.floor(t))
  rect(8,9,8,8,s.color,4)
  text(s.readout,72,13,14,s.color)
  if(i===1||i===2){
   const done=Math.min(1,ms/s.duration)
   text(i===1?'00:'+String(sec).padStart(2,'0')+' / 00:30':'WAV',64,33,12)
   rect(9,48,110,5,'#2e4752',2);if(done)rect(9,48,110*done,5,s.color,2)
  }else{
   text(i===0?'I2S   16 kHz':i===3?'WAV   LOCKED':'CHECK FLASH',64,33,12)
   text(i===0?'LOCAL ONLY':i===3?'USB SERIAL':'USB LOG',64,51,10,mint)
  }
 }else if(id==='drybox'){
  const rh=[46,62,62,29,null][i],status=['OK','WAIT','HIGH','LOW','ERROR'][i]
  const x=n=>10+(n-20)*1.8
  text('SHT31   '+status,64,8,10,s.color)
  text(rh==null?'--.-°C  --%':('24.1°C  '+rh+'%'),64,24,14)
  for(const [lo,hi,col] of [[20,35,'#64acff'],[35,55,'#68e9a1'],[55,80,'#ff655c']])rect(x(lo),38,x(hi)-x(lo),3,col)
  if(rh!=null)rect(x(rh)-1,34,3,11,lit)
  text(i===1?'HIGH '+Math.min(60,2*Math.floor(t/2))+'s / 60s':i===2?'HIGH 60s':i===4?'CHECK I2C':'35% - 55% RH',64,54,10)
 }else if(id==='c3'){
  const y=32+Math.round(2*Math.sin(ms/400)),blink=(ms+400)%3000<140
  for(const dir of [-1,1]){
   const x=64+dir*28
   c.fillStyle=lit;c.beginPath();c.moveTo(x,y-12);c.lineTo(x,y-26);c.lineTo(x-dir*18,y-15);c.fill()
  }
  rect(32,y-16,64,38,lit,13)
  for(const x of [50,78]){
   if(i)line([[x-5,y+2],[x,y-3],[x+5,y+2]],ink,2)
   else rect(x-(blink?5:2.5),y-(blink?1:5),blink?10:5,blink?2:10,ink,2)
  }
  line([[61,y+5],[64,y+7],[67,y+5]],ink,2)
  line([[60,y+10],[64,y+7],[68,y+10]],ink,1.5)
 }else if(id==='maze'){
  const rows=['################','#...#......#...#','###.#.####.#.#.#','#...#....#...#.#','#.#####.######.#','#.....#....#...#','#.###...##...#.#','################']
  rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='#')rect(8*x,8*y,8,8)}))
  rect(113,49,6,6);rect(114,50,4,4,ink)
  rect(9+(i?(studio.reduced()?2:Math.min(2,Math.floor(ms/170)))*8:0),9,6,6,lit,3)
 }else if(id==='equalizer'){
  for(let n=0;n<12;n++){
   const tone=Math.max(0,1-Math.abs(n-(i?6:4))*.73)
   const a=i===2 ? .48+.29*Math.sin(t*3+n*.76)+.16*Math.cos(t*5+n) : .07+.81*tone+.04*Math.sin(3*t+n)
   const h=Math.max(1,Math.round(a*50))
   rect(5+n*10,54-h,8,h);rect(5+n*10,51-h,8,1)
  }
  line([[14,59],[114,59]],lit);text('L',7,60,8);text('H',121,60,8)
 }else if(id==='postcard'){
  const bits=i?['0000000000000000','0001000000001000','0001100000011000','0001111111111000','0001011111101000','0001111001111000','0000111111110000','0000000000000000']:
   ['0000111001110000','0001111111111000','0001101111111000','0001111111111000','0000111111110000','0000011111100000','0000001111000000','0000000110000000']
  bits.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')rect(x*8,y*8,8,8)}))
 }else if(id==='p4'){
  rect(0,0,128,64,'#111b32')
  const places=[[16,20],[100,44],[61,27],[20,49],[112,18]],hit=Math.floor(t/1.5)%5
  const [x,y]=i?places[hit]:[64,35]
  text(i?'Hits  '+hit+' / 10':'Tap target',64,7,7)
  rect(x-(i?9:15),y-(i?9:15),i?18:30,i?18:30,mint,16)
  text(i?'TAP':'START',x,y,i?6:7,ink)
 }else if(id==='sketch'){
  rect(0,0,128,64,'#fff');rect(0,0,128,12,'#e3eaf1')
  ;['#17202a','#e44545','#f5b82e','#15966b','#2878df','#8948d8'].forEach((col,j)=>rect(2+11*j,2,9,8,col,2))
  text('6  18   ERASE  CLEAR',96,6,5,ink)
  if(i!==2){
   const n=studio.reduced()?100:Math.min(100,Math.floor(100*(.35+t*.5)))
   line(Array.from({length:n},(_,j)=>[j+13,37+Math.sin(j*.1)*13+Math.sin(j*.21)*3]),i?'#15966b':'#2878df',i?3:1)
  }
 }else if(id==='rain'||id==='c61'){
  const inverted=id==='rain'&&i===1&&ms%1000>=500
  if(inverted)rect(0,0,128,64,lit)
  text(s.readout,64,33,35,inverted?ink:lit)
 }else{
  const color=s.color||mint
  const off=(id==='fridge'&&!i)||(id==='esp32'&&i)||(id==='finder'&&i)
  text(s.readout,64,24,22,color)
  if(id==='h2'){
   for(let n=0;n<6;n++)rect(32+11*n,44,8,8,n<Number(s.readout)?color:'#29333b',4)
  }else if(['c5','parking','c6','radar','climate'].includes(id)){
   const size=({c5:[10,6,3],parking:[12,3,0],c6:[2,7,10],radar:[4,8,12],climate:[6,9]})[id][i]
   for(let j=0;j<12;j++)rect(11+j*9,44,7,9,j<size?color:'#29333b',1)
  }else{
   const pts=Array.from({length:104},(_,j)=>[12+j,48+(off?0:Math.sin(j*.48-t*6)*Math.sin(j*.09)*7)])
   line(pts,off?'#667380':color,1.7)
  }
 }
}

// Apply the current view's projection so the image and case rotate as one.
function wirePoweredPart(c,m,id,s,ms){
 const {type,w,h}=m
 const face=(x,y,width,height,draw)=>{
  c.save();c.translate(x,y);c.scale(width/128,height/64)
  c.beginPath();c.rect(0,0,128,64);c.clip()
  draw();c.restore()
 }
 if(type==='lcd')face(.55,.61,15.9,9.05,()=>wireDisplay(c,id,s,ms))
 if(type==='oled')face(.7,2.77,8.6,4.95,()=>wireDisplay(c,id,s,ms))
 if(type==='pc'&&id!=='fridge')face(.31,.36,w-.62,h*.56,()=>{
  c.fillStyle='#0b1b21';c.fillRect(0,0,128,64)
  c.fillStyle=s.color||'#acede3';c.font='bold 21px Consolas,monospace';c.textAlign='center';c.textBaseline='middle'
  if(wireCoexist(id)){
   c.fillText('MODE '+s.readout,64,18,112)
   c.fillStyle=s.net.includes('pc.wifi')?'#83ebd5':'#98adbf'
   c.fillText('HTTP '+wireServiceState(s,'pc.wifi'),64,45,112)
  }else c.fillText(s.readout,64,32,114)
 })
 if(type==='phone'){
  c.fillStyle='#b8f6ff';c.textAlign='center';c.textBaseline='middle'
  c.font='bold .82px Consolas,monospace'
  if(wireCoexist(id)){
   c.fillStyle=s.net.includes('phone.ble')?'#cbafff':'#98adbf'
   c.fillText('BLE',w/2,h/2-.64,w-.7);c.fillText(wireServiceState(s,'phone.ble'),w/2,h/2+.64,w-.7)
  }else c.fillText(s.readout,w/2,h/2,w-.7)
 }
 const bell=ms%10000
 if(type==='piezo'&&(id==='beat'||(id==='finder'&&!s.index&&ms<15000&&ms%500<250)||(id==='fridge'&&s.index&&(bell<215||bell>=430&&bell<645)))){
  for(let j=0;j<2;j++){
   const t=(ms/1150+j*.5)%1
   c.beginPath();c.arc(3.5,3,2.5+t*1.4,0,Math.PI*2);c.lineWidth=.17
   c.globalAlpha=.95-t*.75;c.strokeStyle='#ffce65';c.stroke()
  }
 }
 if(type==='foil'&&s.net.includes(m.uid+'.pad')){
  c.beginPath();c.roundRect(0,0,w,h,.32);c.lineWidth=.24;c.strokeStyle='#ffdb79';c.stroke()
 }
 if(type==='encoder'){
  const angle=[.78,-.78,0][s.index]
  c.translate(4.49,4.35)
  c.beginPath();c.arc(0,0,1.7,0,Math.PI*2);c.fillStyle='#20272d';c.fill()
  c.rotate(angle);c.fillStyle=s.index===2?'#ffcc59':'#83ebd5';c.fillRect(-.1,-1.66,.2,1.12)
 }
}
