function updateMarketView(el){
  const sheet=el.closest('.marketSheet'),act=el.dataset.act
  if(act==='filterOwned'){
    const filtering=sheet.classList.toggle('hideOwned')
    el.textContent=filtering?'显示全部材料':'只看待购'
    el.setAttribute('aria-pressed',filtering)
    return
  }
  const expand=el.getAttribute('aria-expanded')!=='true'
  const rows=[...sheet.querySelectorAll('.marketToggle')]
  for(const row of act==='offer'?[el]:rows){
    row.setAttribute('aria-expanded',expand)
    document.getElementById(row.getAttribute('aria-controls')).hidden=!expand
  }
  const any=rows.some(row=>row.getAttribute('aria-expanded')==='true')
  const all=sheet.querySelector('.marketControls button')
  all.setAttribute('aria-expanded',any)
  all.querySelector('span').textContent=any?'收起全部详情':'展开全部详情'
}

function lessonHistory(type){
  const v=read(type)
  const ids=type==='boards'?keys:projectIds
  return Array.isArray(v)?v.filter(id=>ids.includes(id)):[]
}
function rememberLesson(type,key){
  const a=lessonHistory(type)
  if(a[0]!==key)save(type,[key,...a.filter(x=>x!==key)])
}
function buildProgress(id){
  const n=PROJECTS[id].steps.length
  const done=Array.isArray(progress[id])?progress[id]:[]
  return {n,total:done.length,finished:done.length===n,next:PROJECTS[id].steps.findIndex((_,i)=>!done.includes(i))}
}
function historyLink(id){
  const record=buildProgress(id)
  return record.total?'#project/'+id+'/steps':'#project/'+id
}
function discovery(){
  const recent=lessonHistory('recent').find(id=>!buildProgress(id).finished)
  const ideas=['recorder','lens','linkmeter']
  return `<div class="disc">
    ${recent?`<div class="carry">${ic('clock',18)} <span>上次在做</span><a href="${historyLink(recent)}">${esc(PROJECTS[recent].title)}</a><a href="#saved">我的实验室</a></div>`:''}
    <section aria-label="精选项目">
      <div class="discHead"><h2>新上架的实用工具</h2><a href="#projects">${ic('grid',16)}全部 ${projectIds.length} 个项目</a></div>
      <div class="cards projects">${ideas.map(id=>card(id,true)).join('')}</div>
    </section>
    <section aria-label="开发板选型">
      <div class="discHead"><h2>挑一块开发板</h2><a href="#chips">${ic('cpu',17)}芯片图鉴</a></div>
      <div class="boardTiles">
        ${[['s3','语音与图像','录音、声音分析与图形显示'],['c3','小巧的联网设备','从一块 OLED 开始'],['c6','智能家居','环境监测与低功耗通信']].map(([key,what,desc])=>`<a href="#chip/${key}/detail">${pic(key)}<span><small>${what}</small><b>${name(key)}</b><em>${desc}</em></span></a>`).join('')}
      </div>
    </section>
    <section class="firstSteps"><div>${ic('book',26)}<h2>第一次接触 ESP32？</h2></div><div>${btn('guide','认识开发板','cpu')}${btn('guide/setup','环境与烧录','code')}${btn('compare','选型对比','layers')}</div></section>
  </div>`
}

// An owned line indicates at least enough parts for that build. A part used
// twice in a single project counts twice, but reusable stock across builds
// contributes only its largest confirmed quantity.
function materialMatches(){
  const stock=new Map(),uses={},labels={}
  for(const id of projectIds){
    const owned=read('have'+id)||[],local=new Map()
    uses[id]=new Map()
    PROJECTS[id].market.forEach((line,i)=>{
      for(const m of line)if(m.status!=='own'){
        labels[m.key]=m.name
        const add=map=>map.set(m.key,(map.get(m.key)||0)+m.need)
        add(uses[id])
        if(owned.includes(i))add(local)
      }
    })
    for(const [key,qty] of local)stock.set(key,Math.max(qty,stock.get(key)||0))
  }
  const matches=projectIds.filter(id=>!buildProgress(id).finished).map(id=>{
    const missing=[...uses[id]].filter(([key,n])=>(stock.get(key)||0)<n)
    const hits=uses[id].size-missing.length
    return {id,hits,missing:missing.map(([key])=>labels[key]),sameBoard:stock.has(boardFor(id))}
  }).filter(x=>x.hits).sort((a,b)=>a.missing.length-b.missing.length||b.sameBoard-a.sameBoard||b.hits-a.hits)
  return {stock,labels,matches}
}
function showNotebook(){
  const {stock,labels,matches}=materialMatches()
  const list=[...new Set([...lessonHistory('recent'),...projectIds.filter(k=>buildProgress(k).total)])]
  const viewed=lessonHistory('boards')
  const finished=list.filter(id=>buildProgress(id).finished)
  const learned=read('skills')||[]
  const courses=[['GPIO','gpio'],['I²C','bus'],['SPI','bus'],['I²S','bus'],['UART','bus'],['ADC','bus'],['PWM','gpio']]
  const cover=id=>window.coverArt?.(id)||projectArt(id)
  const section=(label,n,content)=>`<section class="bookSection"><h2>${label}<small>${n}</small></h2>${content}</section>`
  const savedCards=fav.filter(id=>id.startsWith('project/')?projectIds.includes(id.split('/')[1]):keys.includes(id.split('/')[1]))
  app.innerHTML=heading('我的实验室','收藏、制作进度和材料记录保存在这台设备的当前浏览器中。')+`
   <div class="bookSplit"><div>
    ${section('最近制作',list.length,list.length?`<div class="buildLog">${list.map(id=>{
      const p=PROJECTS[id],d=buildProgress(id)
      return `<a class="buildRow" href="${historyLink(id)}"><div>${cover(id)}</div><div><b>${esc(p.title)}</b><span>${d.finished?'步骤已完成':d.total?'下一步 · '+esc(p.steps[d.next][0]):'继续查看教程'}</span><progress value="${d.total}" max="${d.n}" aria-label="制作进度"></progress></div><small>${d.total} / ${d.n}</small></a>`
    }).join('')}</div>`:`<div class="labEmpty"><div>${cover('c3')}</div><div><h3>做一只会眨眼的桌宠</h3><p>打开教程，按步骤勾选进度。</p>${btn('project/c3','开始制作','book','primary')}</div></div>`)}
    ${section('已备材料',stock.size,stock.size?`<p>根据采购清单的「已有」整理。可复用的配件按单个项目中勾选的最大用量统计。</p><div class="stockList">${[...stock].map(([key,n])=>`<span>${esc(labels[key])} × ${n}</span>`).join('')}</div>`:`<p>在项目采购清单勾选「已有」，这里会列出材料，并推荐可以接着做的项目。</p>${btn('projects','查看实战项目','grid')}`)}
    ${matches.length?section('按材料推荐',Math.min(matches.length,3),`<p>根据相同材料和用量匹配，开始前请复核板卡版本和配件数量。</p>${matches.slice(0,3).map(({id,missing})=>`<a class="matchRow" href="#project/${id}/market"><b>${esc(PROJECTS[id].title)}</b><span>${missing.length?'还需核对 '+missing.length+' 项 · '+esc(missing.slice(0,2).join('、'))+(missing.length>2?' 等':''):'清单材料已匹配'}</span></a>`).join('')}`):''}
    </div><div>
    ${section('学习记录',finished.length+' 个项目已完成',`<p>勾选已掌握的接口，点击书本复习。</p><div class="skillSet">${courses.map(([skill,key])=>`<div><label><input type="checkbox" data-mastery="${skill}" ${learned.includes(skill)?'checked':''}>${skill}</label><a aria-label="复习 ${skill}" href="#guide/${key}">${ic('book',17)}</a></div>`).join('')}</div>`)}
    ${section('看过的开发板',viewed.length,viewed.length?`<div class="sawBoards">${viewed.map(k=>`<a href="#chip/${k}">${pic(k)}${name(k)}</a>`).join('')}</div>`:btn('chips','浏览芯片图鉴','cpu'))}
    </div></div>
    ${section('我的收藏',savedCards.length,savedCards.length?`<div class="cards projects">${savedCards.map(id=>card(id.split('/')[1],id.startsWith('project/'))).join('')}</div>`:'<p>在芯片或项目上点击书签，就能在这里找到它。</p>')}`
  app.onchange=e=>{
    if(e.target.dataset.mastery)save('skills',$$('[data-mastery]:checked').map(n=>n.dataset.mastery))
  }
}
