let disposePinView=()=>{}
function createPinCard(info,model,flat,icon){
 let current
 const guideTitle=p=>p[4]!=null?'GPIO'+p[4]:p[1]
 // Power and ground appear at several locations. Prefer a matching pad on the same header.
 function terminal(name){
   const option=x=>guideTitle(x.p)===name||(['G','GND'].includes(name)&&pinKind(x.p)==='gnd')
   if(option(current))return current
   return flat.filter(option).sort((a,b)=>(a.h!==current.h)-(b.h!==current.h)||
     Math.abs(a.p[0]-current.p[0])-Math.abs(b.p[0]-current.p[0]))[0]
 }
 function examples(i){
   const list=current.guide.examples,e=list[i]
   const pads=e?.wires.map(([a])=>terminal(a))||[]
   model.related(pads.filter(Boolean).map(x=>x.id))
   if(!e)return
   $$('#exampleOptions button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   $('#exampleDetail').innerHTML=`<div class="wireGuide">
    ${e.wires.length?`<div class="linkDiagram">
     <div><span>开发板</span><span>${esc(e.name)}</span></div>
     ${e.wires.map(([a,b],index)=>{
       const pad=pads[index]
       const type=/^(G|GND|地线)\b/i.test(a)?'return':/^(3V3|3\.3|5V|VBAT|VCC)/i.test(a)?'supply':'signal'
       const start=pad?`<button data-preview="${pad.id}" title="在模型中查看 ${pad.id}" class="${pad===current?'mainPad':'auxPad'}">${esc(a)} <small>${pad.id}</small></button>`:`<b>${esc(a)}</b>`
       return `<div class="pinConnection ${type}">${start}<i aria-hidden="true"></i><b>${esc(b)}</b></div>`
     }).join('')}
     ${pads.some(Boolean)?'<small>点左侧针位在模型上定位。同名电源和地线各示范一处。</small>':''}
    </div>`:''}<p>${esc(e.detail)}</p></div>`
 }
 function describe(next){
   current=next
   const {p,id,guide:d}=current,[,label,f,w,g]=p
   const warning=w==='Wi-Fi 工作时避免 ADC2 采样'&&d.caution.includes('ADC2')?'':w
   const alert=[...new Set([warning,d.caution].filter(Boolean))].filter((t,i,a)=>!a.some((v,j)=>j!==i&&v.includes(t)))
   const open=info.querySelector('details')?.open
   info.innerHTML=`<article class="guideSheet">
    <div class="guideTitle">
     <div class="pinIndex"><span>${esc(id)}</span>丝印 ${esc(label)}${g!=null?'　·　代码编号 '+g:''}</div>
     <h3 aria-live="polite">${esc(guideTitle(p))}</h3>
     <b>${esc(d.title)}</b>
    </div>
    <p>${esc(d.summary)}</p>
    ${alert.length?`<div class="pinRisk">${icon('M12 3 2 21h20ZM12 9v5m0 3v.1',18)}<span>${alert.map(esc).join('<br>')}</span></div>`:''}
    ${d.examples.length?`<div class="pinExamples">
     <h4>常见接法</h4>
     <div id="exampleOptions">${d.examples.map((e,i)=>`<button data-example="${i}">${esc(e.name)}</button>`).join('')}</div>
     <div id="exampleDetail"></div>
    </div>`:''}
    <details ${open||!d.examples.length?'open':''}>
     <summary>功能详解与复用</summary>
     <div class="fnList"><code>${esc(f)}</code>${d.functions.map(([a,b])=>`<div><strong>${esc(a)}</strong><p>${esc(b)}</p></div>`).join('')}</div>
    </details>
   </article>`
   examples(0)
 }
 return {describe,examples}
}
function pins(k,number){
 const b=PINS[k],heads=b.headers,dual=heads.length===1
 const sets=heads.map(h=>h.pins.map(p=>({p,h:h.name,id:h.name+'-'+p[0]})))
 const flat=sets.flat()
 const line=({id,p,h})=>`<button class="pin ${pinKind(p)}" data-act="pin" data-v="${id}" title="${esc(h+'-'+p[0]+' · '+p[2])}"><small>${p[0]}</small><strong>${esc(p[1])}</strong><i></i></button>`
 const rails=dual?[flat.filter(x=>x.p[0]%2),flat.filter(x=>!(x.p[0]%2))]:sets
 const icon=(d,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
 const cube=icon('M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5')
 const target=icon('M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0')
 const reset=icon('M3 4v6h6M3 10a9 9 0 1 1 1.4 7')
 const control=(op,text,content=text,attrs='')=>`<button type="button" data-op="${op}" aria-label="${text}" title="${text}" ${attrs}>${content}</button>`
 const guideTitle=p=>p[4]!=null?'GPIO'+p[4]:p[1]
 const norm=s=>s.trim().toUpperCase().replace(/\s+/g,'')
 for(const x of flat){
   const d=x.guide=describePin(k,x.h,x.p)
   x.search=norm([x.id,x.p[1],x.p[2],d.title,...d.functions.map(f=>f[0]),...d.examples.map(e=>e.name),pinKind(x.p)==='gnd'?'GND 地线':'',d.examples.some(e=>e.name.includes('按钮'))?'按键':''].join('|'))
 }
 $('#lesson').innerHTML=`<section class="paper pinWorkbench">
  <div class="pinHead">
   <div><h2>交互引脚图</h2><span>${esc(b.board)} · ${flat.length} 针</span></div>
   <div class="pinModes"><a class="openExplorer" href="#chip/${k}/detail" title="大图查看全板器件">${icon('M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5M4 4l6 6m4 4 6 6')}芯片详情</a>${control('model','3D 模型',cube+'3D 模型','aria-pressed="true"')}${control('map','排针图',ic('pin')+'排针图','aria-pressed="false"')}</div>
  </div>
  <div class="boardColumns">
   <div class="boardLeft">
    <div class="modelStage">
     <div class="boardTools">
      <div>${control('reset','还原视角',reset+'还原')}${control('front','正面俯视','正视')}${control('labels','显示或隐藏引脚标注','标注','aria-pressed="true"')}</div>
      <div>${control('out','缩小模型',icon('M5 12h14'))}<span class="readZoom">100%</span>${control('in','放大模型',ic('plus'))}</div>
     </div>
     <div class="modelFrame${dual?' horizontalPins':''}">
      <canvas tabindex="0" aria-label="${esc(b.board)} 三维教学模型，方向键按所选模式旋转或平移，按住 Shift 临时平移，加减键缩放，0 还原"></canvas>
      <div class="modelLabels"></div>
     </div>
     <div class="modelHint"><button data-op="focus" aria-label="定位当前引脚">${target}<b></b></button>${modelDragControls()}</div>
    </div>
    <div id="pinRails" hidden>${dual?'<p class="fine">表内从上到下，对应实物从左到右。</p>':''}
 <div class="pinBoard dots">${rails.map((arr,i)=>`<div class="rail"><b>${arr[0].h}${dual?i?' 外排 · 偶数':' 内排 · 奇数':''}</b>${arr.map(line).join('')}</div>`).join('')}</div>
    </div>
   <div class="legend">${[['io','GPIO'],['gnd','地线'],['pwr','电源'],['note','特殊 / 注意']].map(([a,b])=>`<span class="${a}"><i></i>${b}</span>`).join('')}</div>
    <div class="modelFoot">
     <p class="modelUsage">点击引脚放大。单指或左键按所选模式拖动，滚轮缩放。双指可同时缩放和平移，也可按住 Shift 或用鼠标中键拖动平移。</p>
     <p>${esc(b.orientation)}${dual?'全景中的数字表示排针位置，放大看丝印。':'小号数字是排针位置，粗体是丝印。'}</p>
     <p>黄色为当前引脚，青色描边表示示例中的配套针脚。模型简化了器件和尺寸，接线前请核对实物版本。</p>
     <div><a href="assets/front/${k}.webp" class="textlink" target="_blank" rel="noopener">查看器件图 ↗</a>${ext(['核对官方排针图',b.url])}</div>
    </div>
   </div>
   <div class="guideAside">
    <div class="pinFind">
     <label class="searchbox">${ic('search')}<input id="pinSearch" type="search" autocomplete="off" placeholder="搜 GPIO、排针编号、ADC 或外设" aria-label="筛选引脚"></label>
     ${control('prev','上一个引脚',ic('prev'))}${control('next','下一个引脚',ic('next'))}
    </div>
    <div id="pinCount" role="status" hidden></div>
    <div id="pinInfo"></div>
   </div>
  </div>
 </section>
 <section class="paper"><h2>接线前检查</h2>${ul([...b.notes,...CHIPS[k].cautions])}</section>
 <section class="paper"><h2>完整排针表</h2><div class="scroll"><table><thead><tr><th>位置</th><th>丝印</th><th>功能与复用</th><th>注意</th></tr></thead><tbody>${flat.map(({id,p})=>`<tr><td><button class="textlink" data-act="locate" data-v="${id}">${id}</button></td><td>${esc(p[1])}</td><td>${esc(p[2])}</td><td>${esc(p[3]||'—')}</td></tr>`).join('')}</tbody></table></div></section>`
 const stage=$('.modelStage'),root=$('.pinWorkbench'),railsBox=$('#pinRails')
 const info=$('#pinInfo'),search=$('#pinSearch'),result=$('#pinCount'),hint=$('.modelHint')
 let current=flat.find(x=>x.id===number)||flat.find(x=>x.p[4]===4)||flat[0],matches=flat,showLabels=true
 const model=createBoardModel(k,stage,id=>activePin(id,'model'))
 const movement=()=>studio.reduced()?'instant':'smooth'
 function scrollTo(node){node.scrollIntoView({block:'start',behavior:movement()})}
 function setMode(isModel){
   stage.hidden=!isModel;railsBox.hidden=isModel
   root.classList.toggle('standardMode',!isModel)
   for(const el of $$('.pinModes button'))el.setAttribute('aria-pressed',isModel===(el.dataset.op==='model'))
   if(isModel){model.resize();model.select(current.id,true)}
 }
 const pinCard=createPinCard(info,model,flat,icon)
 const examples=pinCard.examples
 function describe(){
   hint.querySelector('b').textContent=current.id+' · '+guideTitle(current.p)
   hint.querySelector('button').title='定位 '+current.id+' 并放大'
   pinCard.describe(current)
 }
 function showCount(){
   result.hidden=matches===flat
   result.textContent=matches.length?`第 ${matches.indexOf(current)+1} / ${matches.length} 个匹配 · 用左右按钮切换`:'没有匹配项，请检查编号或尝试 ADC、GND。'
   for(const el of $$('.pinFind button'))el.disabled=matches.length<2
 }
 function applyFilter(){
   const ids=matches===flat?null:new Set(matches.map(x=>x.id))
   $$('.pin').forEach(el=>el.classList.toggle('dim',!!ids&&!ids.has(el.dataset.v)))
   model.filter(ids)
 }
 function display(x,zoom){
   const changed=current!==x
   current=x
   $$('.pin').forEach(el=>el.setAttribute('aria-pressed',el.dataset.v===x.id))
   if(changed||!info.children.length)describe()
   model.select(x.id,zoom)
   showCount()
 }
 activePin=(id,source)=>{
   const x=flat.find(x=>x.id===id)
   if(!x)return
   if(!matches.includes(x)||source==='locate'){
     search.value='';matches=flat;applyFilter()
   }
   if(source==='locate')setMode(true)
   display(x,!stage.hidden)
   if(source==='locate')scrollTo(stage)
   else if(source==='pin'&&innerWidth<=760)scrollTo($('.guideAside'))
   else if(source==='model'&&innerWidth<=760&&info.getBoundingClientRect().top>innerHeight-140){
     const y=stage.getBoundingClientRect().bottom-innerHeight+180
     if(y>0)window.scrollBy({top:y,behavior:movement()})
   }
 }
 search.oninput=()=>{
   const q=norm(search.value),n=q.match(/^(?:GPIO|IO)?(\d+)$/)
   const exact=flat.find(x=>norm(x.id)===q)
   matches=!q?flat:exact?[exact]:flat.filter(x=>n?x.p[4]===Number(n[1]):x.search.includes(q))
   applyFilter()
   if(!q||matches.length!==1)model.reset()
   if(matches.length)display(matches.includes(current)?current:matches[0],!!q&&matches.length===1&&!stage.hidden)
   else showCount()
 }
 function step(delta){
   if(matches.length<2)return
   display(matches[(matches.indexOf(current)+delta+matches.length)%matches.length],!stage.hidden)
   if(stage.hidden&&innerWidth>=761)$('#pinRails [aria-pressed=true]').scrollIntoView({block:'nearest',behavior:movement()})
 }
 search.onkeydown=e=>{
   if(e.key==='Enter'&&matches.length){e.preventDefault();model.center(current.id);search.blur()}
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();step(e.key==='ArrowUp'?-1:1)}
 }
 root.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   if(btn.hasAttribute('data-example')){
     examples(+btn.dataset.example)
     if(stage.classList.contains('zoomed'))model.center(current.id)
   }
   if(btn.dataset.preview){
     if(stage.hidden)setMode(true)
     const id=btn.dataset.preview
     model.center(id)
     const rect=stage.getBoundingClientRect()
     if(rect.top<60||rect.top+rect.height*.65>innerHeight)scrollTo(stage)
   }
   switch(btn.dataset.op){
    case 'model':setMode(true);break
    case 'map':setMode(false);break
    case 'reset':model.reset();break
    case 'front':model.reset(true);break
    case 'in':model.zoom(1.3);break
    case 'out':model.zoom(1/1.3);break
    case 'focus':model.center(current.id);break
    case 'labels':showLabels=!showLabels;btn.setAttribute('aria-pressed',showLabels);model.labels(showLabels);break
    case 'next':step(1);break
    case 'prev':step(-1);break
   }
 }
 display(current,false)
 if(number===current.id)requestAnimationFrame(()=>{if(stage.isConnected)model.center(number)})
 disposePinView=()=>{model.dispose();activePin=null;disposePinView=()=>{}}
}
