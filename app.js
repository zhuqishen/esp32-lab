const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const app=$('#app'), finder=$('#finder')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
 search:'M21 21l-5-5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 bookmark:'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4z',
 book:'M12 6C9 4 5 4 2 5v14q5-2 10 0 5-2 10 0V5q-5-2-10 1v13',
 cpu:'M5 7q0-2 2-2h10q2 0 2 2v10q0 2-2 2H7q-2 0-2-2z M9 9h6v6H9z M9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 pin:'M8 5h8v14H8zM4 7h4m-4 5h4m-4 5h4M16 7h4m-4 5h4m-4 5h4',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6',
 prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',
 wifi:'M2 8q10-9 20 0M5.5 12q6.5-6 13 0M9 16q3-3 6 0M12 20h.01',
 bt:'M6 6l12 12-6 4V2l6 4L6 18',
 code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
 copy:'M8 10q0-2 2-2h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2zM4 16h-1V3h13v1',
 down:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
 spark:'M12 2l2.4 6.8L22 11l-7.6 2.3L12 21l-2.5-7.7L2 11l7.5-2.2z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 check:'M4 12l5 5 11-11',
 plus:'M12 5v14M5 12h14',
 bag:'M4 7h16l1 14H3zM8 9V6a4 4 0 0 1 8 0v3',
 external:'M14 4h6v6M20 4L10 14M10 5H4v15h15v-6'
}
function ic(name,size=18){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`}
function read(k){try{return JSON.parse(localStorage.getItem('esp.lab.'+k))}catch{return null}}
function save(k,v){try{localStorage.setItem('esp.lab.'+k,JSON.stringify(v))}catch{toast('浏览器未允许本地存储，当前修改仅在此页面有效')}}
let fav=read('saved')||[], progress=read('done')||{}, view=read('view')||'grid',filter='全部', level='全部', slide=0, timer,files=[],current='',activePin,selectedWire
const keys=['esp32','s3','c3','c6','s2','c2','c5','h2','p4','c61','s31'].filter(k=>CHIPS[k])
const featured=['s3','c3','esp32']
const series=k=>k=='esp32'?'经典系列':k[0].toUpperCase()+' 系列'
const name=k=>CHIPS[k].name
const pic=k=>`<img class="photo ${k}" src="assets/${k}.webp" alt="${PINS[k].board} 开发板实物">`
const btn=(hash,txt,icon,cls='')=>`<a class="btn ${cls}" href="#${hash}">${icon?ic(icon):''}${txt}</a>`
const ext=([label,url])=>`<a class="source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} <small>↗</small></a>`
const sources=links=>`<div class="links">${links.map(ext).join('')}</div>`
const ul=arr=>`<ul>${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`
const group=(arr,sel,action)=>`<div class="group">${arr.map(x=>`<button aria-pressed="${x===sel}" data-act="${action}" data-v="${x}">${x}</button>`).join('')}</div>`
const mark=id=>`<button class="mark" aria-label="${fav.includes(id)?'取消收藏':'收藏'}" aria-pressed="${fav.includes(id)}" data-act="fav" data-v="${id}">${ic('bookmark',21)}</button>`
const tags=arr=>`<div class="tags">${arr.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`
function toast(t){clearTimeout(timer);$('#notice').textContent=t;$('#notice').classList.add('on');timer=setTimeout(()=>$('#notice').classList.remove('on'),2200)}
function title(t){document.title=t+' · ESP32 Lab'}
$('#search').innerHTML=ic('search',19)+'<span>搜索芯片、项目…</span><kbd>/</kbd>'
paths.lab='M9 3h6m-5 0v6l-6 10q-1 2 2 2h12q3 0 2-2L14 9V3M8 13h8M10 17h.5'
$('#saved').innerHTML=ic('lab',21)+'<span>我的实验室</span>'
const heroData={
 s3:['双核 Xtensa LX7','Wi-Fi 4','蓝牙 5 LE','支持 AI 向量指令与原生 USB，适合打造语音助手、智能摄像头和带屏桌面宠物。'],
 c3:['单核 RISC-V','Wi-Fi 4','蓝牙 5 LE','小巧省电，适合从一块 OLED 屏开始，做会眨眼、能互动的桌面宠物。'],
 esp32:['双核 Xtensa LX6','Wi-Fi 4','双模蓝牙','从连接 Wi-Fi 到编写网页控制器，用手机点亮第一盏智能夜灯。']
}
function hero(){
 const k=featured[slide],d=heroData[k]
 const points=[[[166,99],[331,120],[395,227]],[[203,101],[340,101],[373,196]],[[211,120],[320,112],[412,219]]][slide]
 return `<div class="hero dots ${studio.mode?"viewFlow":""}">
 <div class="pitch">${studio.toggle()}<h1>${name(k)}</h1>
 <div class="meta">${['cpu','wifi','bt'].map((s,i)=>`<span>${ic(s)}${d[i]}</span>`).join('')}</div>
 <p>${d[3]}</p><div class="actions">${btn('chip/'+k,'开始学习','book','primary')}${btn('chip/'+k+'/pins','查看引脚','pin')}</div></div>
 ${studio.mode?studio.flow(k):` <div class="heroArt art-${k}"><div class="sun"></div>${pic(k)}
 <svg class="leaders" viewBox="0 0 560 320" fill="none"><g stroke="#343637" stroke-width="1.1"><path d="M${points[0]} 118 20H22 M${points[1]} 376 65H498 M${points[2]} 342 283H233"/><g fill="#ffcf32" stroke-width="2">${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g></g></svg>
 <span class="call a">${['WROOM-1','MINI-1','WROOM-32'][slide]} 模组</span><span class="call b">GPIO 排针</span><span class="call c">${slide?'Micro-USB':'双 USB 接口'}</span>
 </div>`}
 <div class="pager"><button data-act="slide" data-v="-1" aria-label="上一款">${ic('prev')}</button><span>0${slide+1} <em>/ 03</em></span><button data-act="slide" data-v="1" aria-label="下一款">${ic('next')}</button></div></div>`
}
function card(k,proj=false){
 const chipId=proj?boardFor(k):k,c=CHIPS[chipId],p=PROJECTS[k],id=(proj?'project/':'chip/')+k
 return `<article class="card ${proj?'pcard':''}">${mark(id)}<a href="#${id}">
 <div class="visual">${proj?(window.coverArt?.(k)||projectArt(k)):pic(k)}</div>
 <div class="ct">${proj?`<div class="mini">${name(chipId)}　·　${p.level}<span class="topicTag">${topicFor(k)}</span></div>`:''}
 <h3>${proj?p.title:name(k)}</h3>
 <p>${proj?p.summary:c.description}</p>
 ${proj?`<div class="budget">${ic('clock',16)}${p.time}<b>${cost(p)}</b></div>`:tags(c.features)}
 </div></a></article>`
}
function catalogue(){
 let arr=keys.filter(k=>filter=='全部'||series(k)==filter)
 return `<div class="sectionHead"><h2>芯片图鉴 <small>${arr.length}</small></h2>
 ${group(['全部','经典系列','S 系列','C 系列','H 系列','P 系列'],filter,'series')}
 <div class="switch">${['grid','list'].map((x,i)=>`<button data-act="view" data-v="${x}" aria-label="${i?'列表':'网格'}视图" aria-pressed="${x===view}">${ic(x)}</button>`).join('')}</div></div>
 <div class="cards ${view}">${arr.map(k=>card(k)).join('')}</div>`
}
function home(){
 title('互动实验室')
 app.innerHTML=showcase()+discovery()
 mountShowcase()
}
function library(){
 title('芯片图鉴')
 app.innerHTML=`<div id="featured">${hero()}</div><section id="library">${catalogue()}</section>
 <section class="paper"><h2>更多系列</h2><p>以下型号可查阅官方资料，暂未收录可复现的开发板课程。</p>${(window.OTHERS||[]).map(([n,d,u])=>`<div class="row"><b>${ext([n,u])}</b><span>${esc(d)}</span></div>`).join('')}</section>`
}

function heading(t,desc){
 title(t)
 return `<div class="pageHead"><h1>${t}</h1><p>${desc}</p></div>`
}
const crumb=(link,label,t)=>`<div class="crumb"><a href="#${link}">${label}</a>${ic('next',14)}${t}</div>`
const rows=list=>list.map(([a,b])=>`<div class="row"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')
function chip(k,tab='intro',number){
 const c=CHIPS[k], b=PINS[k], p=PROJECTS[k]
 title(c.name+' · '+b.board)
 if(tab==='detail')return showChipDetail(k,number)
 const base='chip/'+k
 app.innerHTML=crumb('chips','芯片图鉴',name(k))+`<div class="chipHead">
 <div><div class="titleRow"><h1>${c.name}</h1>${mark(base)}</div><p>${b.board}</p>${tags(c.features)}</div>${pic(k)}</div>
 <div class="tabs">${[['intro','芯片概览'],['detail','芯片详情'],['pins','引脚详解'],['wire','接口接线'],['lab','实战项目'],['docs','参考资料']].map(([id,t])=>`<a class="${id==tab?'active':''}" href="#${base}/${id}">${t}</a>`).join('')}</div>
 <div id="lesson"></div>`
 const lesson=$('#lesson')
 if(tab==='intro')setTimeout(()=>{if(lesson.isConnected)lesson.querySelector('section')?.insertAdjacentHTML('beforeend',`<figure class="figure"><a href="assets/front/${k}.webp" target="_blank" rel="noopener"><img src="assets/front/${k}.webp" alt="${b.board} 正面器件标注图"></a><figcaption>乐鑫官方组件图 · 点击放大${k==='c61'?'，官方沿用 v1 照片，排针按 v2.0 表核对':''}</figcaption></figure>`)},0)
 if(tab=='pins')return pins(k,number)
 if(tab=='wire') lesson.innerHTML=`<section class="paper"><h2>接口接线</h2><p>下表按 ${b.board} 举例。每一行是独立方案，先检查引脚冲突，再在程序里设置相同的编号。</p>${rows(c.interfaces)}<div class="actions">${btn(base+'/pins','查引脚','pin')}${btn('guide/bus','认识通信协议','book')}</div></section>${signalLesson(k==="s3"?"i2s":"i2c")}<section class="paper"><h2>跟着接线 · ${p.title}</h2>${wireEntry(k)}${wiring(k)}${btn('project/'+k,'打开完整项目','code','primary')}${btn(base+'/lab','这块板还能做什么','layers')}</section>`
 else if(tab=='docs')lesson.innerHTML=`<section class="paper"><h2>官方资料与项目参考</h2><p>查裸芯片焊盘请看技术规格书的管脚章节。查板上排针顺序、供电与具体版本，请看开发板指南内的原理图。</p>${sources([[b.board+' · 开发板指南与实物图',b.url],...c.sources,...p.sources].filter((v,i,a)=>a.findIndex(x=>x[1]==v[1])===i))}</section>`
 else if(tab=='lab')lesson.innerHTML=`<div class="actions moreKits">${btn('projects','浏览全部项目','grid')}</div><div class="cards projects">${projectsFor(k).map(id=>card(id,true)).join('')}</div>`
 else lesson.innerHTML=`<div class="columns"><section class="paper"><h2>认识 ${c.name}</h2>${c.intro.map(i=>`<p>${esc(i)}</p>`).join('')}<h3>选脚注意事项</h3>${ul(c.cautions)}<div class="actions">${btn(base+'/detail','芯片详情 · 大图','layers','primary')}${btn(base+'/pins','查看引脚','pin')}${btn('project/'+k,p.title,'code')}</div></section><aside class="paper"><h2>芯片参数</h2>${rows([['处理器',c.cpu],['片上内存',c.ram],['Wi-Fi',c.wifi],['蓝牙',c.bt],['GPIO',c.gpio]])}<p class="fine">芯片规格按系列列出，可用引脚取决于模组和板上外设。</p>${btn('compare','选型对比','layers')}</aside></div>`
}
function pinKind(pin){
 const [n,label,f,w,g]=pin
 if(/GND|^G$|^地$/i.test(label))return 'gnd'
 if(/3V3|3\.3|5V|VDD|VCC|VIN|VBAT|VBUS|^5$/.test(label)&&g==null)return 'pwr'
 if(g==null||w)return 'note'
 return 'io'
}

// Full-pack prices can be apportioned over several pieces. Round each line
// only after restoring its quantity, then sum integer fen throughout the site.
const fen=value=>Math.round(value*100)
const money=value=>'¥'+(value/100).toFixed(value%100?2:0)
const amount=([low,high])=>money(low)+(low===high?'':' – '+money(high))
const lineCost=([,qty,low,high])=>[fen(qty*low),fen(qty*high)]
function budget(p,skip=[]){
 const sum=[0,0]
 p.bom.forEach((line,i)=>{
   if(skip.includes(i))return
   const [low,high]=lineCost(line)
   sum[0]+=low;sum[1]+=high
 })
 return sum
}
const missingScreen=(p,skip=[])=>p.market?.some((items,i)=>!skip.includes(i)&&items.some(t=>t.unpriced))
const cost=(p,skip=[])=>amount(budget(p,skip))+(missingScreen(p,skip)?' + 屏幕另计':'')
const ownedRows=()=>$$('[data-have]:checked').map(v=>+v.dataset.have)
function offerDetails(item,tip){
 const {name,query,search,url,shop,price,unit,date,count,estimate}=item
 const note=(item.note?.match(/[^。！？]+[。！？]?/g)||[]).filter(t=>!tip?.includes(t.trim())).join('').trim()
 const status=item.status==='own'?'own':Number.isFinite(price)?item.status:'pending'
 const own=status==='own',pending=status==='pending'
 const store=/(?:^|[/.])tmall\.com(?:[/?]|$)/i.test(url)?'天猫':'淘宝'
 const label={sku:'已核选款价',list:store+'参考价',pending:'尚未核价',own:'自备或已包含'}[status]
 const direct=!!url&&!own
 const link=(href,title,cls,desc)=>`<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(title+' · '+desc)}">${title}${ic('external',14)}</a>`
 const priceLabel=own?'不计价':item.unpriced?'需另询价':pending?(estimate?'合计估算 '+amount(estimate.map(fen)):'按估算计'):money(fen(price))+' / '+esc(unit)
 return `<div class="marketOffer" data-quote="${esc(status)}">
  ${window.partThumb?.(item.key)||''}<div class="quoteBody">
   <div class="quoteTop"><strong>${esc(name)}</strong><span class="quoteType">${label}</span></div>
   <div class="quotePrice"><b>${priceLabel}</b>${own?'':`<span>购 ${esc(count)} ${esc(unit)}</span>`}</div>
   ${!own&&(shop||date)?`<div class="quoteSource">${shop?`<span>${esc(shop)}</span>`:''}${date?`<time>${pending?'记录':'核对'} ${esc(date)}</time>`:''}</div>`:''}
   ${note?`<div class="quoteNote">${esc(note)}</div>`:''}
  </div>
  ${own||!url&&!search?'':`<div class="quoteActions">
   ${direct?link(url,store+'商品','quoteBuy',name):''}
   ${search?link(search,direct?'搜同款':'淘宝搜索',direct?'quoteMore':'quoteFind',query||name):''}
  </div>`}
 </div>`
}
function marketSheet(k,p,b,owned){
 const all=cost(p)
 const offers=p.market.flat()
 const direct=offers.filter(x=>x.url&&x.status!=='own').length
 const pending=offers.filter(x=>x.status==='pending').length
 return `<section id="part0" class="paper marketSheet" aria-labelledby="marketTitle">
  <div class="marketHeading"><h2 id="marketTitle">采购清单</h2><div>${direct?'<span>'+direct+' 个商品直链</span>':''}${pending?'<span>'+pending+' 项待核价</span>':''}</div></div>
  <p class="marketIntro">适配 ${esc(b.board)}。勾选「已有」可扣除整行费用。</p>
  <div class="sum marketSum">
   <div aria-live="polite">预计还需 <b id="total">${cost(p,owned)}</b></div>
   <span id="marketCount">已有 ${owned.length} / ${p.bom.length} 行</span>
   <button data-act="csv" data-v="${k}">${ic('down',16)}导出 CSV</button>
  </div>
  <p class="marketRule">项目预算 <b>${all}</b>，按整包购买计算。已核选款价来自对应商品选项，参考价仍需核对版本和包装。价格以结算页为准，未含运费、工具及可选云服务。${missingScreen(p)?'<b>必需的屏幕与附件尚未计价。</b>':''}</p>
  <div class="marketControls"><button data-act="marketFold" aria-expanded="true">${ic('next',15)}<span>收起全部详情</span></button><button data-act="filterOwned" aria-pressed="false">只看待购</button></div>
  <div class="bom marketList" role="list">${p.bom.map((line,i)=>{
    const [name,qty,,,tip]=line
    return `<div class="marketLine" role="listitem">
     <div class="marketLineHead">
      <label class="marketCheck"><input type="checkbox" aria-label="已有 ${esc(name)}" data-have="${i}" ${owned.includes(i)?'checked':''}>已有</label>
      <div class="marketMaterial"><b>${esc(name)}</b><span>用量 × ${esc(qty)}</span></div>
      <div class="marketSubtotal"><span>小计</span><strong>${p.market[i].some(t=>t.unpriced)?'另计':amount(lineCost(line))}</strong></div>
      <button class="marketToggle" data-act="offer" aria-expanded="true" aria-controls="offer${i}" aria-label="选购详情 · ${esc(name)}">详情 ${ic('next',16)}</button>
     </div>
     <div class="marketDetails" id="offer${i}">${tip?`<div class="marketTip">${esc(tip)}</div>`:''}
     <div class="marketOffers">${p.market[i].map(item=>offerDetails(item,tip)).join('')}</div></div>
    </div>`
  }).join('')}</div>
  <div class="marketEnd"><span>已扣除勾选项，预计还需 <b id="marketRemaining">${cost(p,owned)}</b></span>${ext(['开发板选购渠道','https://www.espressif.com/zh-hans/products/devkits'])}</div>
 </section>`
}
function wiring(id){
 const k=boardFor(id),wires=PROJECTS[id].wires
 const endpoint=a=>esc(a).replace(/GPIO(\d+)/g,(t,n)=>{
  for(const h of PINS[k].headers){
    const p=h.pins.find(p=>p[4]===Number(n))
    if(p)return `<a class="textlink" href="#chip/${k}/pins/${h.name}-${p[0]}">${t}</a>`
  }
  return t
 })
 return `<div class="tracer" data-step="-1"><div class="traceTools"><output aria-live="polite">共 ${wires.length} 条连接</output><button data-act="wireAll" aria-pressed="true">全部</button><button data-act="wireNext">逐步接线</button></div><div class="wires dots"><div><b>${name(k)}</b><b>连接端</b></div>${wires.map(([a,b,c],i)=>`<div class="wire"><button data-act="wireStep" data-v="${i}" aria-label="查看第 ${i+1} 条接线" aria-pressed="false">${i+1}</button><strong>${endpoint(a)}</strong><i style="--wire:${/GND|地线|^G ·/.test(a)?'#333':/3V3|3\.3V|5V/.test(a)?'#dc5949':'#35879a'}"><u></u></i><strong>${endpoint(b)}</strong><span>${esc(c)}</span></div>`).join('')}</div></div>`
}
function code(file){
 const i=files.push(file)-1
 return `<div class="code"><div><b>${esc(file.name)}</b><button data-act="copy" data-v="${i}">${ic('copy',15)}复制</button><button data-act="download" data-v="${i}">${ic('down',16)}下载</button></div><pre tabindex="0"><code>${esc(file.code)}</code></pre></div>`
}
function wireEntry(k){
 return `<a class="wireEntry" href="#${wirePath(k)}">${ic('layers',17)}3D 逐步接线 <small>${WIRE_PLANS[k].steps.length} 步</small></a>`
}
function project(k){
 const p=PROJECTS[k], chipId=boardFor(k),b=PINS[chipId],done=progress[k]||[]
 title(p.title)
 const id='project/'+k
 const owned=read('have'+k)??(shelf.owned?[0]:[])
 app.innerHTML=crumb('projects','实战项目',name(chipId))+`<div class="chipHead projectHead"><div><div class="titleRow"><h1>${esc(p.title)}</h1>${mark(id)}</div><p>${esc(p.summary)}</p>${tags([name(chipId),p.level,p.time,p.stack])}<div class="projectLinks">${wireEntry(k)}<a class="marketEntry" href="#${id}/market" data-act="jump" data-v="part0">${ic('bag',17)}采购清单 <span id="marketPreview">${cost(p,owned)}</span></a></div></div><div class="projectPoster">${window.coverArt?.(k)||projectArt(k)}</div></div>
 <div class="reading"><aside class="toc"><b>制作流程</b>${['blelab','wifilab'].includes(k)?'<button data-act="jump" data-v="radioBench">实测工作台</button>':''}${['采购清单','3D 接线','操作步骤','示例代码','验收与排错','资料来源'].map((t,i)=>`<button data-act="jump" data-v="part${i}">${t}</button>`).join('')}<hr>${btn('chip/'+chipId+'/pins','引脚详解','pin')}${btn('chip/'+chipId+'/lab','同板项目','layers')}${btn('guide/setup','环境配置','book')}<button data-act="print">打印教程</button></aside><div class="prose">
 ${p.board?tryProject(k):demo(k)||experimentDemo(k)}${marketSheet(k,p,b,owned)}
 <section id="part1" class="paper"><h2>接线图解</h2><p>先断电，再按实物丝印核对。点击模型引脚或下方两个端点可放大查看用途。</p>${wirePane(k)}<h3>接线速查</h3>${wiring(k)}${btn('chip/'+chipId+'/pins','核对排针位置','pin')}</section>
 <section id="part2" class="paper"><div class="titleRow"><h2>操作步骤</h2><b id="count">${done.length} / ${p.steps.length}</b></div><progress value="${done.length}" max="${p.steps.length}"></progress>
 ${p.steps.map(([t,d],i)=>`<div class="step"><label><input type="checkbox" data-done="${i}" ${done.includes(i)?'checked':''}>${i+1}. ${esc(t)}</label><p>${esc(d)}</p></div>`).join('')}</section>
 <section id="part3" class="paper"><h2>示例代码</h2><p>${esc(p.stack)}　·　示例未在实物板上验证。</p><a class="btn primary" download href="samples/${k}.zip">${ic('down')}下载示例包 ZIP</a><p class="fine">含代码、逐步接线说明 WIRING.txt、操作步骤和采购清单。${k==='c61'?'先按步骤复制官方 SNTP 工程，再用包内文件覆盖。':k==='fridge'?'按步骤填写本地 secrets.yaml，再用 ESPHome 安装。':p.files.some(f=>f.name==='CMakeLists.txt')?'已保留工程目录，解压后可跳过手动建文件的步骤。':'解压后在 Arduino IDE 中打开同名文件夹里的 .ino 草图。'}</p>${p.files.map(code).join('')}</section>
 <section id="part4" class="paper"><h2>验收与排错</h2>${ul(p.test)}${rows(p.fix)}<h3>继续挑战</h3><p>${esc(p.extra)}</p></section>
 <section id="part5" class="paper"><h2>资料来源</h2>${sources([[b.board,b.url],...p.sources].filter((v,i,a)=>a.findIndex(x=>x[1]===v[1])===i))}</section>${relatedProjects(k)}</div></div>`
 if(p.board)mountTryout(k)
 mountWiring(k)
 app.onchange=e=>{
   if(e.target.hasAttribute('data-have')){
    const list=ownedRows(),remaining=cost(p,list)
    save('have'+k,list)
    for(const node of $$('#total,#marketPreview,#marketRemaining'))node.textContent=remaining
    $('#marketCount').textContent='已有 '+list.length+' / '+p.bom.length+' 行'
   }
   if(e.target.hasAttribute('data-done')){
    const list=$$('[data-done]:checked').map(v=>+v.dataset.done);progress[k]=list;save('done',progress)
    $('progress').value=list.length;$('#count').textContent=list.length+' / '+p.steps.length
   }
 }
}
function guide(id){
 const idx=Math.max(0,GUIDE.findIndex(a=>a.id===id)),a=GUIDE[idx]
 app.innerHTML=heading('入门指南','手边有一块开发板和一根 USB 数据线，就可以从串口实验开始。')+`<div class="reading"><aside class="toc">${GUIDE.map(d=>`<a class="${d===a?'active':''}" href="#guide/${d.id}">${d.title}</a>`).join('')}</aside><article class="paper prose"><h2>${a.title}</h2>${a.id==="bus"?signalLesson():""}${a.blocks.map(x=>typeof x=='string'?`<p>${esc(x)}</p>`:x.code?code(x):x.rows?rows(x.rows):x.title?`<h3>${esc(x.title)}</h3>`:x.sources?sources(x.sources):x.wires?`<div class="wires dots">${x.wires.map(([a,b])=>`<div class="wire"><strong>${esc(a)}</strong><i></i><strong>${esc(b)}</strong></div>`).join('')}</div>`:ul(x)).join('')}<div class="actions">${GUIDE[idx+1]?btn('guide/'+GUIDE[idx+1].id,'下一课 · '+GUIDE[idx+1].title,'book','primary'):btn('projects','实战项目','code','primary')}</div></article></div>`
}

function compare(){
 const cols=[['芯片','name'],['处理器','cpu'],['片上内存','ram'],['Wi-Fi','wifi'],['蓝牙','bt'],['GPIO','gpio'],['适合方向','tag'],['项目预算','price']]
 app.innerHTML=heading('选型对比','选择两款或多款芯片并排比较。GPIO 为芯片规格，项目预算包含开发板和配件，按整包标价及待核价估算合计。点击预算可查看淘宝商品、规格和估价依据。')+`<section class="paper"><div class="choose">${keys.map(k=>`<label><input type="checkbox" value="${k}" ${['esp32','s3','c3','c6'].includes(k)?'checked':''}>${name(k)}</label>`).join('')}</div><div id="matrix" class="scroll"></div></section><section class="paper"><h2>从用途出发</h2>${rows([['语音与图像','先选带 PSRAM 的 S3，录音暂存和摄像头帧缓冲都需要内存。'],['低成本小屏','C3 可通过 I²C 驱动单色 OLED，能同时联网和显示。'],['智能家居','普通路由器联网可用 C3。需要 802.15.4 时可看 C6、H2，H2 需要另外准备网关才能接入互联网。'],['双频网络','目标网络只有 5 GHz 时先看 C5。Wi-Fi 6 本身不代表支持 5 GHz。']])}</section>`
 function draw(){
  let ks=$$('.choose input:checked').map(n=>n.value)
  $('#matrix').innerHTML=ks.length?`<table class="comp"><tbody>${cols.map(([t,a])=>`<tr><th>${t}</th>${ks.map(k=>`<td>${a=='name'?`<a class="textlink" href="#chip/${k}">${pic(k)}${name(k)}</a>`:a=='price'?projectsFor(k).map(id=>`<a class="priceJump" href="#project/${id}/market">${esc(PROJECTS[id].title)}<br>${cost(PROJECTS[id])}</a>`).join(''):esc(CHIPS[k][a])}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p>勾选上方型号查看参数。</p>'
 }
 app.onchange=draw;draw()
}
function saved(){showNotebook()}
function search(){
 const q=$('#q').value.trim().toLowerCase()
 const hit=t=>t.toLowerCase().includes(q)
 let items=[]
 for(let k of keys){
  const c=CHIPS[k],p=PROJECTS[k],b=PINS[k]
  if(hit([c.name,c.description,b.board,c.cpu,c.wifi,c.bt,...c.features].join(' ')))items.push(['chip/'+k,c.name,b.board])
  if(q&&hit([c.name,p.title,p.summary,p.stack,topicFor(k),...p.bom.map(a=>a[0])].join(' ')))items.push(['project/'+k,p.title,c.name+' · 实战项目'])
 }
 if(q){
  for(const id of projectIds.filter(k=>PROJECTS[k].board)){
   const p=PROJECTS[id],board=boardFor(id)
   if(hit([name(board),p.title,p.summary,p.stack,p.keywords||'',topicFor(id),...p.bom.map(a=>a[0])].join(' ')))items.push(['project/'+id,p.title,name(board)+' · '+topicFor(id)])
  }
  for(let a of GUIDE)if(hit(a.title+JSON.stringify(a.blocks)))items.push(['guide/'+a.id,a.title,'入门指南'])
  for(let k of keys)for(let h of PINS[k].headers)for(let p of h.pins){
    if(/^gpio\d+$/.test(q)?q==='gpio'+p[4]:hit(p[2]+' '+p[1]))items.push(['chip/'+k+'/pins/'+h.name+'-'+p[0],name(k)+' · '+h.name+'-'+p[0],p[2]])
  }
 }
 $('#results').innerHTML=items.map(([id,t,d])=>`<a href="#${id}"><b>${esc(t)}</b><small>${esc(d)}</small></a>`).join('')||'<p>没有找到，试试 S3、OLED 或 ADC。</p>'
}
function openSearch(){$('#q').value='';search();finder.showModal();$('#q').focus()}
$('#q').oninput=search;$('#search').onclick=openSearch
document.addEventListener('keydown',e=>{
 if(!finder.open&&(e.key=='/'||((e.ctrlKey||e.metaKey)&&e.key=='k'))&&!['TEXTAREA','INPUT'].includes(e.target.nodeName)){e.preventDefault();openSearch()}
 else if(finder.open&&e.key=='Enter'&&e.target===$('#q'))$('#results a')?.click()
})
function download(n,s){
 let url=URL.createObjectURL(new Blob([s],{type:'text/plain;charset=utf-8'}))
 let a=document.createElement('a');a.href=url;a.download=n.replace(/[\\/]/g,'_');a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
document.addEventListener('click',async e=>{
 if(e.target===finder||e.target.closest('#results a'))finder.close()
 const el=e.target.closest('[data-act]');if(!el)return
 const v=el.dataset.v
 switch(el.dataset.act){
 case 'demo':interact(v,el);break
 case 'fav':{
  const ok=!fav.includes(v)
  fav=ok?[...fav,v]:fav.filter(x=>x!=v);save('saved',fav)
  el.setAttribute('aria-pressed',ok);el.setAttribute('aria-label',ok?'取消收藏':'收藏')
  toast(ok?'已加入我的收藏':'已取消收藏');if(current==='saved')saved();break
 }
 case 'offer':case 'marketFold':case 'filterOwned':updateMarketView(el);break
 case 'series':filter=v;$('#library').innerHTML=catalogue();break
 case 'level':level=v;refreshShelf();break
 case 'view':view=v;save('view',view);$('#library').innerHTML=catalogue();break
 case 'slide':slide=(slide+Number(v)+featured.length)%featured.length;studio.show(true);break
 case 'close':finder.close();break
 case 'pin':case 'locate':
  activePin(v,el.dataset.act)
  break
 case 'jump':
  if(el.tagName==='A'){
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)break
   e.preventDefault()
   try{history.replaceState(null,'',el.hash)}catch{}
  }
  document.getElementById(v).scrollIntoView({behavior:studio.reduced()?'instant':'smooth'});break
 case 'copy':try{await navigator.clipboard.writeText(files[v].code);toast('已复制代码')}catch{const r=document.createRange();r.selectNodeContents(el.closest('.code').querySelector('code'));getSelection().removeAllRanges();getSelection().addRange(r);toast('已选中，请按 Ctrl+C 复制')}break
 case 'download':download(files[v].name,files[v].code);break
 case 'csv':{
  const csv=window.marketRows(PROJECTS[v],ownedRows()).map(a=>a.map(t=>'"'+String(t??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
  download(PROJECTS[v].title+'-清单.csv','\ufeff'+csv);break
 }
 case 'print':window.print();break
 }
})
function render(){
 stopShowcase();stopShowcase=()=>{}
 releaseWiring()
 disposePinView()
 clearTryout()
 document.body.classList.remove('inExplorer')
 const [page,k,tab,n]=decodeURI(location.hash.slice(1)).split('/')
 studio.reset()
 current=page||'home';app.onchange=null;files=[]
 $$('nav a,#saved').forEach(a=>a.classList.toggle('active',a.hash==='#'+({chip:'chips',project:'projects'}[page]||current)))
 if(page=='chip'&&keys.includes(k))chip(k,tab,n)
 else if(page=='project'&&projectIds.includes(k))tab==='wiring'?showWireLab(k,n):project(k)
 else if(page=='chips')library()
 else if(page=='projects')projects()
 else if(page=='guide')guide(k)
 else if(page=='compare')compare()
 else if(page=='saved')saved()
 else home()
 if(page==='chip'&&keys.includes(k))rememberLesson('boards',k)
 if(page==='project'&&projectIds.includes(k))rememberLesson('recent',k)
 app.classList.remove('enter');void app.offsetWidth;app.classList.add('enter')
 window.scrollTo(0,0)
 if(page=='chip'&&tab=='pins')$('.pinWorkbench')?.scrollIntoView({block:'start'})
 if(page==='project'&&['market','connect','steps'].includes(tab))$({market:'#part0',connect:'#part1',steps:'#part2'}[tab])?.scrollIntoView({block:'start'})
}
addEventListener('hashchange',render)
studio.init()
render()
