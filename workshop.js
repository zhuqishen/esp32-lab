const topics={
 '无线实验':['blelab','wifilab','linkmeter'],
 '实用工具':['recorder','lens','linkmeter','level','drybox','radar','finder','focus','s2','s31','c5'],
 '音乐声音':['recorder','beat','equalizer','s3'],
 '智能家居':['drybox','linkmeter','fridge','rain','climate','c6','esp32','parking'],
 '创意桌面':['postcard','sketch','c3','c61'],
 '互动游戏':['maze','race','p4','h2','c2']
}
const projectIds=['blelab','wifilab','recorder','lens','linkmeter','level','drybox','postcard','beat','maze','climate','equalizer','fridge','radar','sketch','finder','race','focus','rain','parking','s3','c3','esp32','c6','h2','s2','c2','p4','c5','s31','c61'].filter(k=>PROJECTS[k])
const boardFor=id=>PROJECTS[id].board||id
const projectsFor=k=>projectIds.filter(id=>boardFor(id)===k)
const topicsFor=k=>Object.keys(topics).filter(t=>topics[t].includes(k))
const topicFor=k=>topicsFor(k)[0]
const projectArt=k=>window.coverArt?.(k)||(PROJECTS[k].board?makeArt(k):sample(k)||experimentArt(k))
const shelf={board:'',topic:'全部',order:'推荐排序',q:'',trial:'recorder',owned:false}
const totalLow=(id,skip=false)=>budget(PROJECTS[id],skip?[0]:[])[0]
function relatedProjects(k){
 const options=projectIds.filter(i=>i!==k&&(boardFor(i)===boardFor(k)||topicFor(i)===topicFor(k)))
 options.sort((a,b)=>(boardFor(a)!==boardFor(k))-(boardFor(b)!==boardFor(k)))
 return `<section class="paper moreIdeas"><h2>接下来做什么</h2>${options.slice(0,3).map(id=>`<a href="#project/${id}"><span>${boardFor(id)===boardFor(k)?'同一块板':topicFor(id)}</span>${esc(PROJECTS[id].title)}${ic('next',16)}</a>`).join('')}</section>`
}
function trialShelf(){
 const id=shelf.trial,p=PROJECTS[id],key=boardFor(id)
 return `<div class="trialPitch">
  <div class="trialTabs">${[['recorder','离线录音'],['lens','镜头检查'],['linkmeter','断线记录'],['postcard','像素画'],['beat','触摸琴'],['maze','迷宫']].map(([i,n])=>`<button data-trial="${i}" aria-pressed="${i===id}">${n}</button>`).join('')}</div>
  <h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p>
  <div class="trialStats"><span>${ic('cpu',16)}${name(key)}</span><span>${ic('clock',16)}${p.time}</span><a href="#project/${id}/market" title="查看采购清单">${ic('bag',16)}<b>${shelfPrice(p)}</b></a></div>
  <div class="actions">${btn('project/'+id,'查看制作教程','book','primary')}<a class="chipJump" href="#chip/${key}/detail">查看开发板 ${ic('next',14)}</a></div>
 </div>${tryProject(id,true)}`
}
function projects(){
 title('实战项目')
 const options=(list,value)=>list.map(([v,t])=>`<option value="${v}" ${v===value?'selected':''}>${t}</option>`).join('')
 app.innerHTML=`<div class="workshop">
  <div class="shelfHeading"><h1>实战项目 <small>${projectIds.length}</small></h1><span>先在网页试玩，再跟着教程搭建。</span><a href="#guide/setup">${ic('book',17)}第一次烧录</a></div>
  <section class="trialHero" aria-label="精选试玩">${trialShelf()}</section>
  <div class="discovery">
   <div class="topicTabs" role="group" aria-label="按主题筛选">${['全部',...Object.keys(topics)].map(t=>`<button data-topic="${t}" aria-controls="ideaGrid" aria-pressed="${shelf.topic===t}">${t}</button>`).join('')}</div>
   <label class="ideaSearch">${ic('search',16)}<input type="search" aria-label="搜索项目和材料" placeholder="项目、材料或关键词" value="${esc(shelf.q)}"></label>
  </div>
  <div class="shelfTools">
   <select aria-label="按开发板筛选" id="boardPick">${options([['','全部芯片'],...keys.map(k=>[k,name(k)])],shelf.board)}</select>
   <select aria-label="按难度筛选" id="levelPick">${options([['全部','全部难度'],['入门','入门'],['进阶','进阶'],['挑战','挑战']],level)}</select>
   <select aria-label="项目排序" id="sortPick">${options(['推荐排序','预算从低到高','用时从短到长'].map(t=>[t,t]),shelf.order)}</select>
   <label title="扣除清单首行的开发板，首次查看教程也会预选此项"><input id="skipBoard" type="checkbox" ${shelf.owned?'checked':''}>已有开发板</label>
   <button class="resetShelf" hidden>清除筛选</button><span class="ideaCount" role="status"></span>
  </div>
  <div class="shelfQuote">淘宝报价按整包计算，未含运费。P4 屏幕与配件另计。 <a class="textlink" download="ESP32-淘宝报价总表.csv" href="samples/taobao.csv">${ic('down',15)} 下载全部配件报价</a></div>
  <div class="cards projects" id="ideaGrid"></div>
 </div>`
 mountTryout(shelf.trial)
 $('.trialHero').onclick=e=>{
  const id=e.target.closest('[data-trial]')?.dataset.trial
  if(!id||id===shelf.trial)return
  clearTryout();shelf.trial=id;$('.trialHero').innerHTML=trialShelf();mountTryout(id);$('.tryHost').focus({preventScroll:true})
 }
 $('.topicTabs').onclick=e=>{
  if(!e.target.dataset.topic)return
  shelf.topic=e.target.dataset.topic
  $$('.topicTabs button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.topic===shelf.topic))
  refreshShelf()
 }
 $('#boardPick').onchange=e=>{shelf.board=e.target.value;refreshShelf()}
 $('#levelPick').onchange=e=>{level=e.target.value;refreshShelf()}
 $('#sortPick').onchange=e=>{shelf.order=e.target.value;refreshShelf()}
 $('#skipBoard').onchange=e=>{shelf.owned=e.target.checked;refreshShelf()}
 $('.ideaSearch input').oninput=e=>{shelf.q=e.target.value;refreshShelf()}
 $('.resetShelf').onclick=resetShelf
 refreshShelf()
}
function resetShelf(){
 Object.assign(shelf,{board:'',topic:'全部',q:''})
 level='全部'
 $('#boardPick').value='';$('#levelPick').value=level;$('.ideaSearch input').value=''
 $$('.topicTabs button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.topic==='全部'))
 refreshShelf()
 $('.topicTabs button').focus({preventScroll:true})
 $('.discovery').scrollIntoView({block:'nearest'})
}
const shelfPrice=p=>shelf.owned?'配件 '+cost(p,[0]):cost(p)
function refreshShelf(){
 $('.trialStats b').textContent=shelfPrice(PROJECTS[shelf.trial])
 const q=shelf.q.trim().toLowerCase().split(/\s+/)
 $('.resetShelf').hidden=!(shelf.board||shelf.topic!=='全部'||level!=='全部'||shelf.q.trim())
 const ids=projectIds.filter(id=>{
  const p=PROJECTS[id],k=boardFor(id)
  const categories=topicsFor(id)
  const terms=[name(k),p.title,p.summary,p.stack,p.level,p.keywords||'',...categories,...p.bom.map(t=>t[0]),...p.market.flat().map(t=>t.name)].join(' ').toLowerCase()
  return (!shelf.board||shelf.board===k)&&(level==='全部'||p.level===level)&&(shelf.topic==='全部'||categories.includes(shelf.topic))&&q.every(w=>terms.includes(w))
 })
 if(shelf.order==='预算从低到高')ids.sort((a,b)=>totalLow(a,shelf.owned)-totalLow(b,shelf.owned))
 const minutes=id=>Number(PROJECTS[id].time.match(/\d+/)[0])*(PROJECTS[id].time.includes('小时')?60:1)
 if(shelf.order==='用时从短到长')ids.sort((a,b)=>minutes(a)-minutes(b))
 $('.ideaCount').textContent=(shelf.owned?'不含开发板 · ':'')+ids.length+' 个项目'
 $('#ideaGrid').innerHTML=ids.map(id=>card(id,true)).join('')||`<div class="paper noIdeas"><p>没有符合这些条件的项目，可以放宽筛选范围。</p><button class="btn" id="clearIdeas">清空筛选</button></div>`
 if(shelf.owned)$$('#ideaGrid .budget b').forEach((el,i)=>{el.textContent=cost(PROJECTS[ids[i]],[0]);el.title='仅计算其余材料'})
 if(!ids.length)$('#clearIdeas').onclick=resetShelf
}
