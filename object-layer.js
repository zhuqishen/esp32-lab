// Component identity follows the solid being drawn, including stacked bodies and their sides.
function createObjectLayer(k,stage,onSelect,parts,pins,dual){
 const labels=stage.querySelector('.modelLabels'),tip=stage.querySelector('.objectTip')
 const index=new Map(), clamp=(n,l,r)=>Math.max(l,Math.min(r,n))
 const tiny=['R','C','L']
 function make(item){
   const x={...item,solids:[]}
   index.set(item.id,x)
   return x
 }
 const bodies=parts.filter(o=>o.item)
 for(const o of bodies){
   const item=index.get(o.item.id)||make(o.item)
   item.solids.push(o)
   o.target=item
   if(!item.base||item.base.w*item.base.h<o.w*o.h)item.base=o
 }
 for(const x of index.values()){
   const a=x.base
   x.x=a.x+a.w/2;x.y=a.y+a.h/2;x.z=Math.max(...x.solids.map(o=>o.z+o.d))
   x.width=a.w;x.height=a.h
   x.plane=x.kind==='board'?0:x.kind==='shield'?3:['radio','antenna'].includes(x.kind)?2:1
   x.top=x.z
   const port=portGuide(k,x)
   x.guide=x.kind==='shield'?{
     title:'模组屏蔽盖',label:'屏蔽盖',
     summary:'模组上的金属罩用于减少电磁干扰。观察罩边与天线的位置，天线区域留在罩外，以便收发无线信号。',
     specs:[['所属模组',x.name],['所在位置','模组基板上方，避开天线区'],['识别方法','金属表面印有模组型号']],
     caution:'拆解动画仅示意装配关系，省略罩内器件。请勿撬开或拆焊实物屏蔽盖。'
   }:port||componentGuide(k,x)
   x.group=tiny.includes(x.kind)?'passive':port?'outside':'onboard'
   x.rank=x.kind==='radio'||x.name==='ESP32-P4'?1:x.kind==='socket'?2:x.kind==='button'?3:
      ['flex','ethernet','antenna','regulator','rgb','microphone','speaker'].includes(x.kind)?4:
      x.kind==='chip'&&x.name?5:x.kind==='led'?6:x.kind==='board'?20:8
   x.main=k==='p4'?x.name==='ESP32-P4':x.kind==='radio'
   x.tag=x.guide.label||x.guide.title
   x.title=x.guide.title
 }
 for(const pin of pins){
   const x=make({...pin,kind:'pin',group:'pins',plane:0,z:dual?1.77:.4,width:.86,height:.86,rank:10,index:pin.p[0]})
   x.guide=describePin(k,x.h,x.p)
   x.title=x.p[4]!=null?'GPIO'+x.p[4]:x.p[1]
   x.tag=x.title+' · '+x.id
 }
 const items=[...index.values()].sort((a,b)=>a.rank-b.rank||a.kind.localeCompare(b.kind)||a.index-b.index)
 const samples=new Set()
 for(const item of items){
   const common=['R','C','L','chip','pin'].includes(item.kind)
   item.feature=!['board','shield'].includes(item.kind)&&(!common||item.kind==='chip'&&item.name||!samples.has(item.kind))
   samples.add(item.kind)
   if(item.kind==='pin')item.feature=item.p[4]===4||(!dual&&item.p[0]===1)
   const b=document.createElement('button')
   b.dataset.terminal=item.id
   b.textContent=item.tag
   b.title=item.title
   b.type='button';b.className='partMarker'
   b.onclick=()=>onSelect(item.id)
   b.hidden=true;item.el=b;labels.append(b)
 }
 const byDepth=bodies.slice().reverse(), contacts=items.filter(x=>x.p)
 const radio=index.get('radio-1'),cover=index.get('shield-1')
 const guidesTo=items.filter(o=>o.kind==='socket'||o.main&&o!==radio)
 // Move complete assemblies along the board normal. An antenna always travels
 // with its module. The pins stay attached to the base circuit board.
 const planes=Array.from({length:4},(_,i)=>{
   const shapes=parts.filter(o=>(o.target?.plane||0)===i)
   for(const o of shapes)o.mount=o.z
   return {shapes,left:Math.min(...shapes.map(o=>o.x)),right:Math.max(...shapes.map(o=>o.x+o.w)),
     top:Math.min(...shapes.map(o=>o.y)),bottom:Math.max(...shapes.map(o=>o.y+o.h)),
     z0:Math.min(...shapes.map(o=>o.z)),z1:Math.max(...shapes.map(o=>o.z+o.d)),lift:0}
 })
 for(let i=1;i<planes.length;i++){
   const p=planes[i],before=planes[i-1]
   p.lift=before.lift+Math.max(1,before.right-p.left)*.93+1.75
 }
 const exploded=planes.flatMap(p=>p.shapes),reverse=exploded.filter(o=>o.item).reverse()
 let previous
 function layout(t){
   if(previous===t)return
   previous=t
   for(const p of planes)for(const o of p.shapes)o.z=o.mount+p.lift*t
   for(const item of items)if(!item.p)item.z=item.top+planes[item.plane].lift*t
   if(!t)radio.z=cover.z
 }
 // Fit all four projected bounding boxes, including overhanging antennae and
 // ports. No second copy of the PCB texture is needed during the transition.
 function extent(t,xx,yx,yy,xz,yz){
   let l=Infinity,r=-Infinity,u=Infinity,d=-Infinity
   for(const p of planes){
     const z=p.z0+t*p.lift,Z=p.z1+t*p.lift
     l=Math.min(l,p.left*xx+Math.min(z*xz,Z*xz))
     r=Math.max(r,p.right*xx+Math.max(z*xz,Z*xz))
     u=Math.min(u,p.top*yy+Math.min(p.left*yx,p.right*yx)+Math.min(z*yz,Z*yz))
     d=Math.max(d,p.bottom*yy+Math.max(p.left*yx,p.right*yx)+Math.max(z*yz,Z*yz))
   }
   return {width:r-l,height:d-u,x:(l+r)/2,y:(u+d)/2}
 }
 function guides(ctx,pt,t){
   if(t<.02)return
   ctx.save();ctx.globalAlpha=Math.min(.65,t*.67)
   ctx.lineWidth=1;ctx.strokeStyle='#81b4b2';ctx.fillStyle='#b7fff0'
   ctx.setLineDash([3,5])
   function pair(x,y,z0,z1){
     const a=pt(x,y,z0),b=pt(x,y,z1)
     ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
     for(const p of [a,b]){ctx.beginPath();ctx.arc(...p,2,0,Math.PI*2);ctx.fill()}
   }
   const lid=cover.base
   for(const [x,y] of [[lid.x,lid.y],[lid.x+lid.w,lid.y+lid.h]]){
     pair(x,y,0,radio.base.z)
     pair(x,y,radio.z,lid.z)
   }
   for(const target of guidesTo){
     pair(target.x,target.y,0,planes[1].lift*t)
   }
   ctx.restore()
 }
 let last
 // Intersect the camera ray with each box in reverse paint order. The same calculation
 // works with negative tilts, and keeps closely spaced resistors individually selectable.
 function inside(o,x,y){
   const {pt,ex,ey,fy}=last
   const [l,t]=pt(o.x,o.y,o.z),[u,v]=pt(o.x,o.y,o.z+o.d)
   const sx=(x-l)/ex,dx=(l-u)/ex,sy=(y-t-sx*ey)/fy,dy=(t-v-dx*ey)/fy
   let lo=0,hi=1
   for(const [val,d,max] of [[sx,dx,o.w],[sy,dy,o.h]]){
     if(Math.abs(d)<1e-6){if(val<0||val>max)return false;continue}
     const a=-val/d,b=(max-val)/d
     lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
     if(lo>hi)return false
   }
   return true
 }
 function hit(x,y){
   if(!last)return null
   let nearest=null,distance=Infinity
   for(const p of contacts){
     const d=Math.hypot(x-p.px,y-p.py)
     if(d<distance&&d<=Math.max(6,Math.min(last.ex,last.fy)*.5)){distance=d;nearest=p}
   }
   if(!last.spread&&nearest)return nearest
   let board
   for(const o of last.spread?reverse:byDepth){
     if(!inside(o,x,y))continue
     if(o.target===cover&&!last.spread)return radio
     if(o.item.kind!=='board')return o.target
     board=o.target;break
   }
   if(nearest)return nearest
   distance=7
   for(const item of items){
     if(item.kind==='board')continue
     const d=Math.hypot(x-item.px,y-item.py)
     if(d<distance){distance=d;nearest=item}
   }
   return nearest||board
 }
 function focalScale(x,fit,W,H){
   if(x.kind==='board')return 1
   const fraction=tiny.includes(x.kind)?.23:x.p?.18:.51
   const factor=Math.min(W/Math.max(.6,x.width),H/Math.max(.6,x.height))*fraction/fit
   return clamp(factor,x.p?2.65:tiny.includes(x.kind)?4.8:1.65,tiny.includes(x.kind)?8:x.p?4.3:4.8)
 }
 function draw(view){
   last=view
   const {pt,ctx,W,H,show,selected,hovered,match,related,ex,ey,fy,scale,w,h,spread}=view
   const gold='#ffcc59',mint='#83ebd5',white='#f6fdff'
   const [left]=pt(0,0),[right]=pt(w,h)
   const banks=[[],[]]
   const gap=37,limit=Math.min(Math.floor((H-8)/gap),match?14:dual?9:11)
   const mobile=W<490
   function rim(item,ink,thin){
     const {px,py}=item
     ctx.beginPath()
     if(item.p||item.width*ex<10){
       ctx.arc(px,py,Math.max(5,Math.min(32,ex*.44)),0,Math.PI*2)
     }else{
       const o=item.base
       for(const [i,[a,b]] of [[0,0],[1,0],[1,1],[0,1]].entries()){
         const [x,y]=pt(o.x+a*o.w,o.y+b*o.h,item.z)
         ctx[i?'lineTo':'moveTo'](x+(2*a-1)*2,y+(2*b-1)*2)
       }
       ctx.closePath()
     }
     ctx.strokeStyle=ink;ctx.fillStyle=ink+(thin?'1f':'12');ctx.lineWidth=thin?1.2:2
     if(!thin){
       ctx.save();ctx.lineWidth=4.2;ctx.strokeStyle='#02080697';ctx.stroke();ctx.restore()
       ctx.shadowColor=ink+'99';ctx.shadowBlur=9
     }
     ctx.stroke();ctx.fill();ctx.shadowBlur=0
   }
   for(const item of items){
     const {id,el}=item
     const [x,y]=pt(item.x,item.y,item.z)
     item.px=x;item.py=y
     const active=id===selected,over=id===hovered,linked=related.has(id),found=match?.has(id)
     const visible=x>=2&&y>=2&&x<W-2&&y<H-2
     item.placed=false
     if((found||linked)&&!active&&!over&&item.kind!=='board')rim(item,mint,true)
     if(!show||!visible||item.kind==='board')continue
     if(!active&&!over&&!(match?found:scale<1.45&&(spread?item===cover||item===radio||item.main||item.kind==='socket':item.feature)))continue
     const side=item.p&&!dual&&!spread?item.side:x>=W/2?1:0
     const len=clamp([...item.tag].reduce((n,c)=>n+(c.charCodeAt(0)>255?13:8),0)+39,74,172)
     const room=side?W-right:left
     if(!spread&&scale<=1.1&&len+17>room){
       if(!active&&!over&&!found&&(item.rank<7||item.kind==='R'||item.kind==='C')){
         ctx.beginPath();ctx.arc(x,y,3.1,0,Math.PI*2)
         ctx.fillStyle=mint;ctx.fill();ctx.strokeStyle='#111b2e';ctx.lineWidth=1.4;ctx.stroke()
       }
       continue
     }
     if(scale>1.1&&(mobile||Math.min(x,W-x)<len+29))continue
     banks[side].push({item,x,y,len,weight:active?-2:over?-1:item.rank})
   }
   const chosen=index.get(selected),hot=index.get(hovered)
   if(chosen)rim(chosen,gold,false)
   if(hot&&hot!==chosen&&hot.kind!=='board')rim(hot,white,false)
   for(const side of [0,1]){
     const queue=banks[side].sort((a,b)=>a.weight-b.weight).slice(0,limit).sort((a,b)=>a.y-b.y)
     let previous=-gap
     for(let i=0;i<queue.length;i++){
       const {item,x,y,len}=queue[i]
       const {el}=item
       const active=item.id===selected,over=item.id===hovered
       const cy=clamp(y,Math.max(20,previous+gap),H-20-(queue.length-i-1)*gap)
       previous=cy
       const end=spread?(side?W-len-8:len+8):side?Math.min(W-len-8,Math.max(right+W*.071,W*.69)):Math.max(len+8,Math.min(left-W*.071,W*.31))
       const color=active?gold:over?white:mint
       const x0=item.p?x:x+(side?1:-1)*Math.max(0,item.width*ex/2-5)
       if(side?x0>end-9:x0<end+9)continue
       if(spread){
         const bx=side?end:end-len
         if(items.some(o=>o!==item&&o.kind!=='board'&&o.px>=bx-7&&o.px<=bx+len+7&&Math.abs(o.py-cy)<=22))continue
       }
       ctx.beginPath();ctx.moveTo(x0,y)
       ctx.lineTo(end+(side?-1:1)*Math.min(Math.abs(end-x0)*.45,36),cy);ctx.lineTo(end,cy)
       ctx.strokeStyle=color+(active||over?'ec':'83');ctx.lineWidth=1.2;ctx.stroke()
       ctx.beginPath();ctx.arc(x0,y,3.25,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
       ctx.strokeStyle='#121925';ctx.stroke()
       el.style.transform=`translate3d(${side?end:end-len}px,${cy-15}px,0)`
       el.style.width=len+'px';el.setAttribute('aria-pressed',String(active))
       el.classList.toggle('isNear',over);el.hidden=false;item.placed=true
     }
   }
   for(const item of items)if(!item.placed&&!item.el.hidden)item.el.hidden=true
   const hint=hot&&!hot.placed&&hot.kind!=='board'&&hot!==chosen?hot:null
   tip.hidden=!hint
   if(hint){
     tip.textContent=hint.tag
     tip.style.left=clamp(hint.px,85,W-85)+'px'
     tip.style.top=(hint.py>52?hint.py-44:hint.py+15)+'px'
   }
 }
 return {items,draw,hit,focalScale,exploded,extent,layout,guides}
}
