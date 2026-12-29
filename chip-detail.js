function showChipDetail(k,start){
 const b=PINS[k],base='#chip/'+k
 title(name(k)+' · 芯片详情')
 document.body.classList.add('inExplorer')
 const glyph=(path,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`
 const expand=glyph('M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5')
 const target=glyph('M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M1 12h5m12 0h5M12 1v5m0 12v5M10 12h4m-2-2v4')
 const restore=glyph('M3 4v6h6M3 10a9 9 0 1 1 1.4 7')
 const close=glyph('M6 6l12 12M18 6 6 18')
 const badge=glyph('M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5')
 const tagIcon=glyph('M3 4h10l8 8-9 9-9-9zM9 9a1 1 0 1 1-2 0 1 1 0 1 1 2 0')
 const btn=(action,label,content,attrs='')=>`<button type="button" data-do="${action}" title="${label}" aria-label="${label}" ${attrs}>${content}</button>`
 const groups={all:'全部',outside:'接口与按键',onboard:'板载器件',passive:'阻容电感',pins:'引脚'}
 const icons={outside:glyph('M6 9h12v3a6 6 0 0 1-12 0zM9 9V4m6 5V4m-3 14v4'),onboard:ic('cpu'),passive:glyph('M2 12h4l2-5 4 10 4-10 2 5h4'),pins:ic('pin')}
 app.innerHTML=`<div class="chipExplorer">
  <div class="explorerBar">
   <a href="${base}" class="leaveDetail" aria-label="返回芯片概览" title="返回芯片概览">${ic('prev')}<img src="assets/mark.svg" width="30" height="30" alt=""></a>
   <h1>芯片详情</h1>
   <label class="chooseBoard"><select aria-label="切换开发板">${keys.map(id=>`<option value="${id}" ${id===k?'selected':''}>${name(id)}</option>`).join('')}</select>${glyph('M6 9l6 6 6-6',16)}</label>
   <div class="chipStamp">${esc(b.board)}</div>
   <div class="barLinks"><a href="assets/front/${k}.webp" target="_blank" rel="noopener">${glyph('M3 4h18v16H3zM3 16l5-4 4 3 5-6 4 6M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0')}实物图</a>
    <a href="${base}/pins" class="toPins">${ic('pin')}引脚详解</a>
    ${btn('wide','大图模式',expand+'<span>大图模式</span>')}
   </div>
  </div>
  <div class="explorerBody">
   <section class="objectStage" aria-label="开发板模型">
    <div class="layerRail">
     <div class="pointReadout"><i></i><span>已选</span><strong></strong></div>
     <div class="planePicker" role="group" aria-label="分层示意，点选代表器件">
      <span>分层示意</span>
      ${['PCB','器件','模组','屏蔽盖'].map((text,i)=>`<button type="button" data-plane="${i}"><small>0${i+1}</small>${text}</button>`).join('')}
     </div>
     <button type="button" data-do="explode" aria-pressed="false" title="查看开发板装配层次">${ic('layers',17)}<span>分层拆解</span><span>合回整板</span></button>
    </div>
    <div class="modelFrame">
     <canvas tabindex="0" aria-label="${esc(b.board)}，点选元件，方向键按所选模式旋转或平移，按住 Shift 临时平移，加减键缩放，0 还原。分层仅示意装配关系，未展示模组内部。"></canvas>
     <div class="modelLabels"></div>
     <div class="objectTip" hidden></div>
    </div>
    <div class="objectControls">
     ${modelDragControls()}
     <div class="stageHelp"><span>滚轮缩放 · Shift 拖动平移</span><span>双指缩放和平移</span></div>
     ${btn('reset','还原全板',restore+'还原') }
     ${btn('front','正面俯视',badge+'正视')}
     ${btn('labels','切换标注',tagIcon+'标注','aria-pressed="true"')}
     ${btn('focus','定位所选点位',target+'定位')}
     ${btn('list','点位目录',ic('list')+'目录')}
     <div class="zoomStack">${btn('minus','缩小模型',glyph('M5 12h14',18))}<span class="readZoom">100%</span>${btn('plus','放大模型',ic('plus',18))}</div>
     ${btn('exit','退出大图',close+'<span>退出大图</span>')}
    </div>
   </section>
   <aside class="explorerInfo">
    <div class="browseBox">
     <label>${ic('search')}<input type="search" placeholder="搜索 USB、GPIO、电阻…" aria-label="搜索开发板点位" autocomplete="off"></label>
     ${btn('index','浏览全部点位',ic('list')+'目录')}
    </div>
    <div class="detailScroll">
     <div id="objectReading"></div>
     <div id="objectList" hidden>
      <div class="partFilters">${Object.entries(groups).map(([id,t])=>`<button data-filter="${id}">${t}</button>`).join('')}</div>
      <div class="resultHint"></div>
      <div id="objectResults"></div>
     </div>
    </div>
   </aside>
  </div>
 </div>`
 const root=$('.chipExplorer'),stage=$('.objectStage'),reading=$('#objectReading')
 const list=$('#objectList'),scroller=$('.detailScroll'),search=$('.browseBox input'),results=$('#objectResults')
 const model=createBoardModel(k,stage,id=>pick(id),true)
 const points=model.points,find=id=>points.find(x=>x.id===id)
 const planeTargets=[find('board-1'),points.find(x=>x.main&&x.kind==='chip')||find('socket-1'),find('radio-1'),find('shield-1')]
 const planeNotes=[
   ['主板与排针','观察排针、丝印和元件焊接位置。示意走线不能作为电路图。'],
   ['板载器件','接口、按键和芯片一起移开，便于对照它们与主板的相对位置。'],
   ['无线模组',k==='p4'?'这里是负责无线通信的 C6 模组。P4 主控位于板载器件层。':'基板和天线作为整体移动。罩内元件及实际布线已省略。'],
   ['屏蔽盖','将金属罩与模组分开，观察天线区为何留在金属罩外。']
 ]
 const planeButtons=[...stage.querySelectorAll('[data-plane]')]
 planeButtons.forEach((el,i)=>{
   const label=planeNotes[i][0]+' · '+(i?'定位 '+planeTargets[i].title:'查看全板')
   el.title=label;el.setAttribute('aria-label',label)
 })
 const grouped=Object.fromEntries(Object.keys(groups).map(group=>[group,points.filter(x=>group==='all'||x.group===group)]))
 const pinCard=createPinCard(reading,model,grouped.pins,glyph)
 let current=find(start)||points.find(x=>x.main)||points[0]
 let filter='all',showLabels=true,wide=false,matches=points
 const pos=x=>x.p?'排针 · '+x.h:x.group==='passive'?('模型 '+x.kind+' · '+String(x.index).padStart(2,'0')):x.kind==='socket'?'USB · '+x.index:groups[x.group]
 const zone=x=>x.p?x.id+' · 丝印 '+x.p[1]:x.px==null?'':(x.y<6?'上':x.y>(b.headers.length===1?18:12)?'下':'中')+(x.x<(b.headers.length===1?12:4)?'左':x.x>(b.headers.length===1?22:6.8)?'右':'部')
 function wideMode(value){
   wide=value
   root.classList.toggle('wideBoard',value)
   model.resize()
   // A horizontal board already fills the width of a portrait phone. Use the
   // extra canvas height for a closer, pannable view of its central components.
   if(value&&b.headers.length===1&&stage.clientHeight>stage.clientWidth*1.3&&!stage.matches('.zoomed,.isExploded'))model.zoom(1.5)
 }
 function closeList(){
   list.hidden=true;reading.hidden=false;search.value=''
   filter='all';model.filter(null)
   root.querySelector('[data-do=index]').innerHTML=ic('list')+'目录'
   root.querySelector('[data-do=index]').setAttribute('aria-label','浏览全部点位')
   scroller.scrollTop=0
 }
 function linkGroup(group){
   return `<button data-browse="${group}">${icons[group]}${groups[group]}<small>${grouped[group].length}</small>${ic('next',14)}</button>`
 }
 function renderCard(x){
   const d=x.guide
   const [plane,lesson]=planeNotes[x.plane]
   stage.querySelector('.pointReadout strong').textContent=x.title
   planeButtons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===x.plane)))
   model.related([])
   if(x.p){
     pinCard.describe(x)
   }else{
     const caution=d.caution?`<div class="pinRisk">${glyph('M12 3 2 21h20ZM12 9v5m0 3v.1',18)}<span>${esc(d.caution)}</span></div>`:''
     const specs=d.specs?.length?`<dl class="objectSpecs">${d.specs.map(([a,v])=>`<div><dt>${esc(a)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:''
     const steps=d.steps?.length?`<section class="objectSteps"><h3>${['button','slider','jumper'].includes(x.kind)?'操作方法':'连接与使用'}</h3><ol>${d.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></section>`:''
     reading.innerHTML=`<article class="partCard">
      <h2 aria-live="polite">${esc(x.title)}</h2>
      <p>${esc(d.summary)}</p>${specs}${steps}${caution}
     </article>`
   }
   reading.insertAdjacentHTML('afterbegin',`<div class="partTitle">
    <span>${icons[x.group]}${esc(pos(x))}</span>
    ${btn('prev','上一个同类点位',ic('prev',16))}${btn('next','下一个同类点位',ic('next',16))}
   </div><div class="assemblyNote"><b>${ic('layers',15)}${plane} · 拆解示意</b>${lesson} 层距经过放大，请勿拆焊实物。</div>`)
   reading.insertAdjacentHTML('beforeend',`<div class="objectDocs">
    ${x.p?`<a class="source" href="${base}/pins/${x.id}">在排针图中查看 ${ic('next',13)}</a>`:''}
    ${ext(['官方开发板指南',b.url])}${d.source&&d.source!==b.url?ext(['器件参考',d.source]):''}
   </div>
   <div class="exploreFurther"><h3>浏览全板 <small>${points.length} 个模型点位</small></h3><div>${['outside','onboard','passive','pins'].map(linkGroup).join('')}</div></div>
   <div class="modelNote">点选元件查看详情。单指或左键按所选模式拖动，滚轮缩放。双指可同时缩放和平移，也可按住 Shift 或用鼠标中键拖动平移。</div>
   <div class="modelNote">模型按开发板正面绘制，器件布局和尺寸经过简化。阻容编号仅用于模型定位，实际位号和数值请核对对应版本原理图。</div>`)
   $('.toPins').href=base+'/pins'+(x.p?'/'+x.id:'')
   scroller.scrollTop=0
 }
 function pick(id,zoom=true){
   const x=find(id)
   if(!x)return
   if(wide)wideMode(false)
   if(!list.hidden)closeList()
   current=x
   model.hover(null)
   renderCard(x)
   model.select(id,zoom)
   if(zoom){
     try{history.replaceState(null,'',base+'/detail/'+id)}catch{}
   }
 }
 function next(delta){
   const group=grouped[current.group]
   pick(group[(group.indexOf(current)+delta+group.length)%group.length].id)
 }
 function showList(which='all',keepQuery=false){
   if(wide)wideMode(false)
   if(!keepQuery)search.value=''
   if(list.hidden)model.overview()
   list.hidden=false;reading.hidden=true
   root.querySelector('[data-do=index]').innerHTML=close+'返回'
   root.querySelector('[data-do=index]').setAttribute('aria-label','返回点位详情')
   $$('.partFilters button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===which)))
   filter=which
   const normalize=s=>s.replace(/\s/g,'').toUpperCase()
   const q=normalize(search.value),digits=q.match(/^(?:GPIO|IO)?(\d+)$/)
   matches=grouped[which].filter(x=>{
     if(!q)return true
     if(digits)return x.p&&x.p[4]===+digits[1]
     if(/^J\d+-\d+$/.test(q))return x.id===q
     if(/^[RCL]-?\d+$/.test(q))return x.group==='passive'&&x.kind+x.index===q.replace('-','')
     const terms=x.p?[x.p[1],x.p[2],x.guide.title,...x.guide.examples.map(e=>e.name)]:[x.name,x.kind+x.index,x.kind==='socket'?'USB':'']
     return normalize([x.id,x.tag,x.title,groups[x.group],...terms].join('|')).includes(q)
   })
   $('.resultHint').textContent=matches.length?`共 ${matches.length} 个点位，点选即可放大查看`:'没有匹配点位，试试 USB、GPIO4 或电容。'
   results.innerHTML=matches.map(x=>`<button data-show="${x.id}" class="${x.id===current.id?'chosenObject':''}">${icons[x.group]}<span>${esc(x.title)}<small>${esc((x.group==='passive'?pos(x)+' · ':'')+zone(x))}${x.p?' · '+esc(x.guide.title):''}</small></span>${ic('next',15)}</button>`).join('')
   model.filter(q||which!=='all'?new Set(matches.map(x=>x.id)):null)
   scroller.scrollTop=0
 }
 function toggleList(){
   if(list.hidden)showList()
   else closeList()
 }
 search.oninput=()=>showList(filter,true)
 search.onkeydown=e=>{
   if(e.key==='Enter'&&matches[0]){search.blur();pick(matches[0].id)}
   if(e.key==='Escape'){e.preventDefault();search.blur();closeList()}
 }
 results.onpointerover=e=>{
   const id=e.target.closest('[data-show]')?.dataset.show
   if(id)model.hover(id)
 }
 results.onpointerleave=()=>model.hover(null)
 root.querySelector('select').onchange=e=>location.hash='chip/'+e.target.value+'/detail'
 root.onclick=e=>{
   const el=e.target.closest('button')
   if(!el)return
   const d=el.dataset
   if(d.show)pick(d.show)
   if(d.plane!==undefined)pick(planeTargets[+d.plane].id)
   if(d.browse)showList(d.browse)
   if(d.filter)showList(d.filter,true)
   if(d.example!==undefined){pinCard.examples(+d.example);model.center(current.id)}
   if(d.preview)model.center(d.preview)
   switch(d.do){
     case 'explode':
       if(!list.hidden)closeList()
       model.explode()
       break
     case 'reset':model.reset();break
     case 'front':model.reset(true);break
     case 'plus':model.zoom(1.38);break
     case 'minus':model.zoom(1/1.38);break
     case 'focus':model.center(current.id);break
     case 'next':next(1);break
     case 'prev':next(-1);break
     case 'labels':showLabels=!showLabels;el.setAttribute('aria-pressed',showLabels);model.labels(showLabels);break
     case 'wide':wideMode(true);break
     case 'exit':wideMode(false);break
     case 'index':toggleList();break
     case 'list':showList();break
   }
 }
 function onKey(e){
   if(finder.open||e.defaultPrevented||e.target.tagName==='INPUT')return
   if(e.key==='Escape'){
     if(wide)wideMode(false)
     else if(!list.hidden)closeList()
     else model.reset()
   }
 }
 document.addEventListener('keydown',onKey)
 pick(current.id,!!find(start))
 disposePinView=()=>{
   document.removeEventListener('keydown',onKey)
   model.dispose()
   disposePinView=()=>{}
 }
}
