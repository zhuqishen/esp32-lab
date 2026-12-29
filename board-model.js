function modelDragControls(){
 const option=(mode,text,hint,path)=>`<button type="button" data-gesture="${mode}" aria-pressed="${mode==='rotate'}" title="${hint}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>${text}</button>`
 return `<div class="modelDrag" role="group" aria-label="拖动模式">
  ${option('rotate','旋转','单指或左键拖动旋转。滚轮或双指缩放','M3 5v6h6M3 11a9 9 0 1 1 2 7M8 14l4 2 4-2v-4l-4-2-4 2z')}
  ${option('pan','平移','单指或左键拖动平移。也可用双指、中键或按住 Shift 拖动','M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3')}
 </div>`
}
// Board space uses one header pitch as a unit. Positive z is above the solder mask.
function createBoardModel(k,stage,onSelect,explore=false,scene=null){
 const b=PINS[k], dual=b.headers.length===1
 const [w,h]=dual?[33,28]:k==='esp32'?[11,19]:['s2','s3'].includes(k)?[10,24.5]:['c3','c2'].includes(k)?[10,15]:[11,19]
 const pins=b.headers.flatMap((head,side)=>head.pins.map((p,j)=>({
   id:head.name+'-'+p[0],p,h:head.name,side:dual?j%2:side,
   x:dual?3+Math.floor(j/2):side?w-.5:.5,y:dual?(j%2?.75:1.75):.5+j,
   kind:pinKind(p)
 })))
 const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d'),labels=stage.querySelector('.modelLabels')
 const lid=stage.querySelector('.readZoom'),parts=[],pitch=explore?96:70
 const clip=(n,a,b)=>Math.max(a,Math.min(b,n))
 const colors={io:'#50d6b8',gnd:'#b7c4d6',pwr:'#ff797a',note:'#f5aa44'}
 function add(o){
   const part={r:0,edge:'#343944',...o}
   if(o.paint||o.r){
     const tile=document.createElement('canvas')
     tile.width=Math.ceil(o.w*pitch);tile.height=Math.ceil(o.h*pitch)
     const c=tile.getContext('2d')
     c.scale(tile.width/o.w,tile.height/o.h)
     c.beginPath();c.roundRect(0,0,o.w,o.h,part.r);c.clip()
     c.fillStyle=o.fill;c.fillRect(0,0,o.w,o.h)
     if(o.paint)o.paint(c,o.w,o.h)
     part.tile=tile
   }
   parts.push(part)
 }
 boardParts(k,{w,h,pins,dual,explore:explore&&!scene},add)
 // Socket collars and contacts are generated from the same records as the pin table.
 for(const pin of pins){
   const {x,y,p,id}=pin
   if(dual)add({x:x-.48,y:y-.48,z:.02,w:.96,h:.96,d:.63,r:.1,fill:'#262931',edge:'#11151d'})
   else add({x:x-.37,y:y-.37,z:0,w:.74,h:.74,d:.11,r:p[0]===1?.04:.37,edge:'#5d4825',fill:'#d3a661',
     paint(c){
       const g=c.createRadialGradient(.23,.19,0,.37,.37,.38)
       g.addColorStop(0,'#fff9d9');g.addColorStop(.55,'#d6a255');g.addColorStop(.85,'#93622b');g.addColorStop(1,'#f1c477')
       c.fillStyle=g;c.fillRect(0,0,.74,.74)
       c.beginPath();c.arc(.37,.37,.235,0,Math.PI*2);c.fillStyle='#463419';c.fill()
     }})
   const r=dual?.15:.145
   add({x:x-r,y:y-r,z:dual?.65:.1,w:r*2,h:r*2,d:dual?1.12:.3,r:.018,edge:'#bf8635',fill:'#fff1b6'})
   if(explore||scene)continue
   const button=document.createElement('button')
   button.className='pinLabel '+(dual?'topRow ':'')+(pin.side?'second':'first')
   button.dataset.terminal=id
   button.type='button'
   button.title=`${id} · ${p[1]} · ${p[2]}`
   button.setAttribute('aria-label',`${id}，丝印 ${p[1]}，${p[4]!=null?'GPIO'+p[4]:p[2]}`)
   button.innerHTML=`<small>${p[0]}</small><b>${esc(p[1])}</b>`
   button.style.setProperty('--pincolor',colors[pin.kind])
   button.onclick=()=>onSelect(id)
   labels.append(button);pin.el=button
 }
 const bounds=scene?.init({w,h,dual,pins,parts,add})||{left:0,top:0,right:w,bottom:h}
 const cx=(bounds.left+bounds.right)/2,cy=(bounds.top+bounds.bottom)/2-(dual||scene?0:.77)
 const lens=explore&&!scene?createObjectLayer(k,stage,onSelect,parts,pins,dual):null
 const points=lens?lens.items:pins
 const pose={ax:.24,ay:-.19,scale:1,dx:0,dy:0,spread:0}
 const switchLayer=stage.querySelector('[data-do=explode]')
 let splitting=null,opened=false
 const maxZoom=10
 const gestures=stage.querySelectorAll('[data-gesture]')
 let pan=false,framed=null,framePoint=null,autoFocus=false
 function panMode(value){
   pan=!!value
   stage.classList.toggle('panMode',pan)
   for(const btn of gestures)btn.setAttribute('aria-pressed',String((btn.dataset.gesture==='pan')===pan))
 }
 let W,H,dpr,fit,raf,anim,selected,hovered,show=true,destroyed=false
 let match=null,rendered=[],focusId=null,related=new Set()
 function basis(v){
   const {ax,ay,spread}=v
   const sa=Math.sin(ax),ca=Math.cos(ax),sb=Math.sin(ay),cb=Math.cos(ay)
   let size=fit*v.scale,ox=0,oy=0,box
   if(lens&&spread>0){
     box=lens.extent(spread,cb,sa*sb,ca,sb,-sa*cb)
     const blend=Math.min(1,spread*6)
     const full=Math.min((W-28)/box.width,(H-28)/box.height)
     size+=(Math.max(.1,full)*v.scale-size)*blend
     ox=(cx*cb-box.x)*size*blend
     oy=(cx*sa*sb+cy*ca-box.y)*size*blend
   }
   const ex=size*cb,ey=size*sa*sb,fy=size*ca,gx=size*sb,gy=-size*sa*cb
   function pt(x,y,z=0){
     return [W/2+v.dx+ox+(x-cx)*ex+gx*z,H/2+v.dy+oy+(x-cx)*ey+(y-cy)*fy+gy*z]
   }
   return {pt,ex,ey,fy,gx,gy,size,box,ox,oy}
 }
 // Keep a visible section of the projected board in the viewport. Check its
 // vertical span at the closest visible column, even when both axes are tilted.
 function constrain(v){
   const {ex,ey,fy,box,size}=basis(v)
   if(box){
     const x=(box.width*size+W)/2-W*.26,y=(box.height*size+H)/2-H*.26
     v.dx=clip(v.dx,-x,x);v.dy=clip(v.dy,-y,y)
     return v
   }
   const {left,right,top,bottom}=bounds
   const mx=Math.min(W*.24,(right-left)*ex*.45)
   const my=Math.min(H*.24,(bottom-top)*fy*.45)
   v.dx=clip(v.dx,mx-W/2-(right-cx)*ex,W/2-mx-(left-cx)*ex)
   const column=clip(cx-v.dx/ex,left,right)
   const skew=(column-cx)*ey
   v.dy=clip(v.dy,my-H/2-(bottom-cy)*fy-skew,H/2-my-(top-cy)*fy-skew)
   return v
 }
 function pivot(){
   if(framePoint)return framePoint
   const item=focusId&&points.find(p=>p.id===focusId)
   if(item)return [item.x,item.y,item.z??(dual?1.77:.4)]
   const {ex,ey,fy,gx,gy,ox,oy}=basis(pose)
   // In a close-up, the centre can be over a tall connector, well above the PCB.
   const hit=pose.scale>1.01&&lens?.hit(W/2,H/2)
   const z=hit&&hit.kind!=='board'?hit.z:opened?points.find(x=>x.kind==='radio').z*.5:0
   const x=clip(cx-(pose.dx+ox+gx*z)/ex,bounds.left,bounds.right)
   const y=clip(cy-(pose.dy+oy+(x-cx)*ey+gy*z)/fy,bounds.top,bounds.bottom)
   return [x,y,z]
 }
 function zoomAnchor(v){
   autoFocus=false
   if((framePoint||focusId)&&v.scale>1.01){
     const [x,y]=basis(v).pt(...pivot())
     if(Math.abs(x-W/2)<W*.36&&Math.abs(y-H/2)<H*.36)return
   }
   focusId=null;framePoint=null
   constrain(v)
 }
 function turn(dx,dy,anchor){
   const [x,y]=basis(pose).pt(...anchor)
   const v={...pose,ax:clip(pose.ax+dy,-.95,.95),ay:clip(pose.ay+dx,-1.05,1.05)}
   if(opened&&!focusId&&pose.scale<=1.01)return constrain(v)
   const [u,t]=basis(v).pt(...anchor)
   v.dx+=x-u;v.dy+=y-t
   return focusId||framePoint||anchor[2]>0?v:constrain(v)
 }
 function fitRect(rect){
   const {left,right,top,bottom}=rect
   const v={...pose,scale:1,dx:0,dy:0}
   const {ex,ey,fy}=basis(v)
   const width=Math.max(.01,right-left),height=Math.max(.01,bottom-top)
   v.scale=clip(Math.min(W*.87/(ex*width),H*.87/(Math.abs(ey)*width+fy*height)),1,maxZoom)
   const [x,y]=basis(v).pt(...framePoint)
   v.dx=W/2-x;v.dy=H/2-y
   return v
 }
 function frame(rect){
   focusId=null;framed={...rect}
   framePoint=[(rect.left+rect.right)/2,(rect.top+rect.bottom)/2,rect.z??0]
   if(fit)move(fitRect(framed))
 }
 function aim(v,pin){
   const [x,y]=basis({...v,dx:0,dy:0}).pt(pin.x,pin.y,pin.z??(dual?1.77:.4))
   v.dx=(explore||scene||dual?.5:pin.side?.62:.38)*W-x
   v.dy=(dual&&!explore&&!scene?.4:.5)*H-y
   return v
 }
 function move(next,instant=false){
   cancelAnimationFrame(anim)
   const from={...pose},to={...pose,...next}
   const split=from.spread!==to.spread
   splitting=split?to:null
   if(instant||studio.reduced()){
     splitting=null;Object.assign(pose,to);draw();return
   }
   const start=performance.now()
   function tick(now){
     if(destroyed)return
     const t=clip((now-start)/(split?680:420),0,1)
     const ease=split?t*t*(3-2*t):1-(1-t)**3
     for(const field in pose)pose[field]=from[field]+(to[field]-from[field])*ease
     if(t===1){Object.assign(pose,to);splitting=null}
     draw()
     if(t<1)anim=requestAnimationFrame(tick)
   }
   anim=requestAnimationFrame(tick)
 }
 function settle(){
   if(!splitting)return
   cancelAnimationFrame(anim)
   Object.assign(pose,splitting);splitting=null
   draw()
 }
 function overview(separate=opened,front=false){
   opened=!!lens&&separate
   focusId=null;framed=null;framePoint=null;hovered=null
   stage.classList.toggle('isExploded',opened)
   if(switchLayer){
     switchLayer.setAttribute('aria-pressed',String(opened))
     switchLayer.title=opened?'将分层模型合回整板':'沿板面法线分开展示四个层次'
   }
   move({ax:opened?.43:front?0:.24,ay:opened?.84:front?0:-.19,dx:0,dy:0,scale:1,spread:opened?1:0})
 }
 function focal(item){
   return lens.focalScale(item,basis({...pose,scale:1}).size,W,H)
 }
 function center(id){
   settle()
   const pin=points.find(x=>x.id===id)
   if(!pin)return
   if(lens&&pin.kind==='board'){overview();return}
   focusId=id;framed=null;framePoint=null;autoFocus=true
   if(!fit)return
   const minimum=dual?clip(35/(fit*Math.cos(pose.ay)),2.8,4.5):2.05
   const target={...pose,scale:lens?focal(pin):Math.max(minimum,pose.scale)}
   move(aim(target,pin))
 }
 function select(id,zoom){
   selected=id
   if(zoom)center(id)
   else draw()
 }
 function reset(front=false){
   panMode(false);overview(false,front)
 }
 function zoomBy(f,x=W/2,y=H/2,instant=false){
   if(!fit)return
   settle()
   const scale=clip(pose.scale*f,1,maxZoom)
   if(scale===pose.scale)return
   framed=null
   const ratio=scale/pose.scale
   if(scale<=1){focusId=null;framePoint=null;move({dx:0,dy:0,scale},instant);return}
   const v={...pose,scale,dx:pose.dx*ratio+(x-W/2)*(1-ratio),dy:pose.dy*ratio+(y-H/2)*(1-ratio)}
   if(focusId&&!instant)aim(v,points.find(p=>p.id===focusId))
   zoomAnchor(v)
   move(v,instant)
 }
 function face(x,y,a,b,c,d,edge,shade){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+a,y+b);ctx.lineTo(x+a+c,y+b+d);ctx.lineTo(x+c,y+d);ctx.closePath()
   ctx.fillStyle=edge;ctx.fill()
   ctx.fillStyle=shade;ctx.fill()
 }
 function finishSurface(o){
   const kind=o.item?.kind
   const metal=kind==='shield'||kind==='radio'&&o.d>.7||kind==='quartz'||
     (kind==='socket'||kind==='ethernet')&&o.paint||kind==='microphone'&&o.d>.4
   if(!metal&&kind!=='board'&&!(kind==='chip'&&o.w>=1.6&&o.d>.14))return
   const {w,h}=o,reflection=.46+Math.sin(pose.ay*2+o.x*.19)*.31
   const sheen=ctx.createLinearGradient(0,0,w,h*(.23+.24*Math.sin(pose.ax)))
   if(metal){
     sheen.addColorStop(0,'#08283e22')
     sheen.addColorStop(reflection-.13,'#96c4ff05')
     sheen.addColorStop(reflection,'#f8ffff50')
     sheen.addColorStop(reflection+.15,'#d1eeff0c')
     sheen.addColorStop(1,'#153b5030')
   }else{
     sheen.addColorStop(0,'#acf4e716')
     sheen.addColorStop(.56,'#68869800')
     sheen.addColorStop(1,'#000c1722')
   }
   ctx.beginPath();ctx.roundRect(0,0,w,h,o.r);ctx.fillStyle=sheen;ctx.fill()
 }
 function schedule(){if(!raf&&!destroyed)raf=requestAnimationFrame(()=>{raf=0;draw()})}
 function draw(){
   if(!W||!H||destroyed)return
   if(lens)lens.layout(pose.spread)
   const {pt,ex,ey,fy,gx,gy}=basis(pose)
   ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
   ctx.setTransform(dpr,0,0,dpr,0,0)
   const layer=(fn)=>{ctx.save();fn();ctx.restore()}
   // Orthographic projection. Keep both headers in the same order when tilted.
   const top=pt(0,0,-.66)
   layer(()=>{
    ctx.transform(ex,ey,0,fy,...top);ctx.shadowColor='#000c';ctx.shadowBlur=22*dpr
    ctx.shadowOffsetY=9*dpr;ctx.fillStyle='#0b1013'
    ctx.beginPath();ctx.roundRect(0,0,w,h,.25);ctx.fill()
   })
   const split=!!(lens&&pose.spread)
   for(const o of split?lens.exploded:parts){
     const [x,y]=pt(o.x,o.y,o.z+o.d),a=ex*o.w,b=ey*o.w,c=fy*o.h
     const dx=-o.d*gx,dy=-o.d*gy
     if(x+Math.max(0,dx)+a<0||x+Math.min(0,dx)>W||y+c+Math.max(0,b)+Math.max(0,dy)<0||y+Math.min(0,b)+Math.min(0,dy)>H)continue
     if(o.d>0){
       if(Math.abs(dx)>.08)face(x+(dx>0?a:0),y+(dx>0?b:0),0,c,dx,dy,o.edge,dx<0?'#d6f5ff13':'#05132042')
       if(Math.abs(dy)>.08)face(x,y+(dy>0?c:0),a,b,dx,dy,o.edge,dy<0?'#fffefa17':'#02091465')
     }
     ctx.setTransform(dpr*ex,dpr*ey,0,dpr*fy,dpr*x,dpr*y)
     if(o.tile)ctx.drawImage(o.tile,0,0,o.w,o.h)
     else{ctx.fillStyle=o.fill;ctx.fillRect(0,0,o.w,o.h)}
     if(!scene&&o.item)finishSurface(o)
     ctx.setTransform(dpr,0,0,dpr,0,0)
     if(split&&o.item?.kind==='board')lens.guides(ctx,pt,pose.spread)
   }

   lid.textContent=Math.round(pose.scale*100)+'%'
   stage.classList.toggle('zoomed',pose.scale>1.01)
   if(scene){
     ctx.save()
     scene.draw({ctx,pt,ex,ey,fy,gx,gy,W,H,scale:pose.scale,hovered})
     ctx.restore()
     return
   }
   if(lens){
     lens.draw({pt,ctx,W,H,show,selected,hovered,match,related,ex,ey,fy,scale:pose.scale,spread:pose.spread,w,h})
     return
   }
   rendered=[]
   const narrow=W<420
   const tight=dual&&ex<18
   const bw=dual?tight?clip(2*ex-3,16,30):clip(ex-2,15,47):narrow?50:W<520?61:78
   const rows=b.headers[0].pins.length
   const spacing=dual?0:Math.max(0,Math.min(20,(H-44)/rows)-fy)
   const bh=dual?(ex>=30?38:tight?21:24):clip(fy+spacing-2,13,28)
   const gap=dual?clip(fy*.85,15,30):clip((W-w*ex)/2-bw-10,clip(ex*.55+5,12,40),47)
   labels.style.setProperty('--pw',bw+'px');labels.style.setProperty('--ph',bh+'px')
   labels.classList.toggle('compact',dual?ex<30:fy<19||W<335)
   for(const pin of pins){
     const {el,side,id,p}=pin,[x,y]=pt(pin.x,pin.y,dual?1.77:.4)
     const active=id===selected,over=id===hovered,paired=related.has(id)&&!active,dim=match&&!match.has(id)&&!paired
     const spread=tight?Math.max(0,10-ex):0
     const extra=tight&&Math.floor((p[0]-1)/2)%2?bh+4:0
     const tx=dual?x+(pin.x-10)*spread:x+(side?1:-1)*(gap+bw/2)
     const ty=dual?y+(side?-1:1)*(gap+bh/2+extra):y+spacing*(p[0]-(rows+1)/2)
     rendered.push({pin,x,y})
     let visible=show&&tx>=bw/2-1&&tx<=W-bw/2+1&&ty>=bh/2&&ty<=H-bh/2
     el.hidden=!visible
     if(visible){
       el.style.transform=`translate3d(${tx-bw/2}px,${ty-bh/2}px,0)`
       el.setAttribute('aria-pressed',String(active))
       el.classList.toggle('isMuted',!!dim)
       el.classList.toggle('near',over)
       el.classList.toggle('paired',paired)
     }
     const ink=active?'#ffce45':over?'#ecfbff':paired?'#6af5dc':colors[pin.kind]
     ctx.globalAlpha=dim?.14:active||over||paired?1:.66
     if(visible){
       ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(x,y)
       ctx.strokeStyle=ink;ctx.lineWidth=active||over?2:1;ctx.stroke()
     }
     const radius=clip(ex*.35,4,22)
     if(active||over){
       ctx.strokeStyle=ink;ctx.fillStyle=active?'#ffcc462b':'#b0efff22';ctx.lineWidth=2.5
       ctx.beginPath();ctx.arc(x,y,radius+2,0,Math.PI*2);ctx.fill();ctx.stroke()
       if(active){
         ctx.strokeStyle='#ffce456d';ctx.lineWidth=1.4
         ctx.beginPath();ctx.arc(x,y,radius+6,0,Math.PI*2);ctx.stroke()
       }
     }else if(paired||match&&!dim){
       ctx.strokeStyle=ink;ctx.lineWidth=2
       ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke()
     }
     if(show&&visible){
       ctx.fillStyle=ink;ctx.beginPath();ctx.arc(dual?x:x+(side?1:-1)*radius,dual?y+(side?-1:1)*radius:y,active?3.4:2,0,Math.PI*2);ctx.fill()
     }
     ctx.globalAlpha=1
   }
 }
 function resize(){
   if(destroyed)return
   const size=canvas.getBoundingClientRect()
   if(!size.width||!size.height)return
   const ratio=Math.min(window.devicePixelRatio||1,2)
   // A duplicate initial ResizeObserver delivery must not cancel a direct pin link's zoom.
   if(Math.round(size.width)===W&&Math.round(size.height)===H&&dpr===ratio)return
   settle()
   W=Math.round(size.width);H=Math.round(size.height);dpr=ratio
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
   const lastFit=fit
   fit=dual?Math.min((W-20)/(w+3),(H-100)/(h+3)):Math.min((W-(W<420?119:W<520?149:198))/w,(H-32)/(h+3.8))
   if(explore)fit=dual?Math.min((W-16)/(w+4.2),(H-22)/(h+1.7)):Math.min((W-12)/(w+1),(H-12)/(h+2.84))
   fit=Math.max(5,fit)
   if(scene){
     const width=bounds.right-bounds.left,height=bounds.bottom-bounds.top
     fit=Math.min(W*.94/width,H*.93/(height+.05*width))
   }
   cancelAnimationFrame(anim)
   if(framed)Object.assign(pose,fitRect(framed))
   else if(focusId){
     if(pose.scale===1)pose.scale=dual?clip(35/(fit*Math.cos(pose.ay)),2.8,4.5):2.05
     const item=points.find(x=>x.id===focusId)
     if(lens&&autoFocus)pose.scale=focal(item)
     aim(pose,item)
   }
   else if(lastFit){
     pose.dx*=fit/lastFit;pose.dy*=fit/lastFit
     if(!framePoint)constrain(pose)
   }
   draw()
 }
 const ro=new ResizeObserver(resize);ro.observe(canvas)
 const pointers=new Map()
 function local(e){
   const rect=canvas.getBoundingClientRect()
   return [e.clientX-rect.left,e.clientY-rect.top]
 }
 function near(x,y){
   if(scene){const id=scene.hit(x,y);return id==null?null:{id}}
   if(lens)return lens.hit(x,y)
   let found=null,dist=Math.max(11,fit*pose.scale*.49)
   for(const t of rendered){
     const d=Math.hypot(t.x-x,t.y-y)
     if(d<dist){dist=d;found=t.pin}
   }
   return found
 }
 function hover(id){
   if(hovered===id)return
   hovered=id
   canvas.style.cursor=id?'pointer':'';schedule()
 }
 const events=new AbortController()
 const on=(el,type,handler,options={})=>el.addEventListener(type,handler,{...options,signal:events.signal})
 for(const btn of gestures)on(btn,'click',()=>panMode(btn.dataset.gesture==='pan'))
 let drag
 function panBy(dx,dy){
   focusId=null;framed=null;framePoint=null
   pose.dx+=dx;pose.dy+=dy
   constrain(pose)
 }
 function pair(){
   const [[x,y],[u,v]]=[...pointers.values()]
   return {x:(x+u)/2,y:(y+v)/2,span:Math.hypot(u-x,v-y)}
 }
 function begin(e){
   if(e.button!==0&&e.button!==1||!fit)return
   settle()
   cancelAnimationFrame(anim)
   if(e.button===1)e.preventDefault()
   // Capture on the canvas. A label may move or disappear during the drag.
   canvas.setPointerCapture(e.pointerId)
   const [x,y]=local(e)
   pointers.set(e.pointerId,[x,y])
   if(pointers.size>1){drag=null;hover(null);return}
   const label=e.target.closest('[data-terminal]')?.dataset.terminal
   drag={x,y,label,move:false,middle:e.button===1,anchor:pivot()}
 }
 function motion(e){
   const [x,y]=local(e)
   if(!pointers.has(e.pointerId)){
     if(!pointers.size)hover(near(x,y)?.id)
     return
   }
   if(pointers.size>1){
     const a=pair()
     pointers.set(e.pointerId,[x,y])
     const b=pair()
     const scale=clip(pose.scale*(a.span>3&&b.span>3?b.span/a.span:1),1,maxZoom)
     const factor=scale/pose.scale
     // Map the old midpoint onto the new midpoint even at a zoom limit.
     pose.dx=b.x-W/2+(pose.dx+W/2-a.x)*factor
     pose.dy=b.y-H/2+(pose.dy+H/2-a.y)*factor
     pose.scale=scale
     framed=null;hovered=null
     zoomAnchor(pose);schedule()
     return
   }
   pointers.set(e.pointerId,[x,y])
   if(!drag)return
   const dx=x-drag.x,dy=y-drag.y
   if(!drag.move&&Math.hypot(dx,dy)<4)return
   drag.x=x;drag.y=y;drag.move=true;hovered=null
   if(pan||e.shiftKey||drag.middle){
     panBy(dx,dy)
     drag.anchor=pivot()
   }else{
     framed=null
     Object.assign(pose,turn(dx*.009,-dy*.009,drag.anchor))
   }
   schedule()
 }
 function finish(e){
   if(!pointers.delete(e.pointerId))return
   const ended=drag
   drag=null
   if(pointers.size===1){
     const [[x,y]]=[...pointers.values()]
     drag={x,y,move:true,anchor:pivot()}
   }else if(e.type==='pointerup'&&ended&&!ended.move&&!ended.middle){
     const [x,y]=local(e)
     if(Math.hypot(x-ended.x,y-ended.y)>=4)return
     const id=ended.label??near(x,y)?.id
     if(id!=null)onSelect(id)
   }
 }
 function wheel(e){
   if(!fit||!e.deltaY||pointers.size)return
   // Leave scrolling available below the embedded pin diagram at minimum zoom.
   if(stage.closest('.wireInline')&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&pose.scale<=1)return
   if(!explore&&!e.ctrlKey&&!e.altKey&&pose.scale<=1&&e.deltaY>0)return
   e.preventDefault()
   const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1)
   zoomBy(Math.exp(-delta*.0035),...local(e),true)
 }
 for(const el of [canvas,labels]){
   on(el,'pointerdown',begin)
   on(el,'wheel',wheel,{passive:false})
 }
 on(canvas,'pointermove',motion)
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(canvas,type,finish)
 on(canvas,'pointerleave',()=>{if(!pointers.size)hover(null)})
 on(labels,'pointerover',e=>{if(!pointers.size)hover(e.target.closest('button')?.dataset.terminal)})
 on(labels,'pointerout',()=>{if(!pointers.size)hover(null)})
 // Pointer taps have already been handled in finish(). Preserve keyboard activation.
 on(labels,'click',e=>{if(e.detail>0)e.stopPropagation()},{capture:true})
 on(canvas,'keydown',e=>{
   if(!fit||e.ctrlKey||e.metaKey||e.altKey)return
   const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
   if(keys[e.key]){
     const [x,y]=keys[e.key]
     settle()
     cancelAnimationFrame(anim)
     if(pan||e.shiftKey)panBy(x*32,y*32)
     else {framed=null;Object.assign(pose,turn(x*.13,-y*.13,pivot()))}
     schedule()
   }else if(e.key==='+'||e.key==='=')zoomBy(1.3)
   else if(e.key==='-')zoomBy(1/1.3)
   else if(e.key==='0')reset()
   else return
   e.preventDefault()
 })
 resize()
 return {select,reset,resize,center,points,hover,panMode,frame,redraw:schedule,
   explode:value=>{if(lens)overview(value??!opened)},
   overview:()=>overview(),
   zoom:factor=>zoomBy(factor),
   labels:value=>{show=value;draw()},
   filter:ids=>{match=ids;draw()},
   related:ids=>{related=new Set(ids);draw()},
   dispose(){
     destroyed=true;events.abort();ro.disconnect()
     for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
     pointers.clear()
     cancelAnimationFrame(raf);cancelAnimationFrame(anim);parts.length=0
   }
 }
}
