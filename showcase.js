// The three projects use the same display. Pin labels and quotes come from the live lessons.
let stopShowcase=()=>{}
const showcaseProjects=[
  {id:'c3',name:'会眨眼的<br>OLED 桌宠',short:'眨眼桌宠',verb:'摸摸小猫',hue:'#89ffe6',desc:'轻触屏幕，和小猫打个招呼。',icon:'M7 13c-2 1-4 3-3 5 1 4 5 1 8 1s7 3 8-1c1-2-1-4-3-5l-2-3q-3-3-6 0zM6 9a1.6 2 0 1 1-3 0 1.6 2 0 1 1 3 0M21 9a1.6 2 0 1 1-3 0 1.6 2 0 1 1 3 0M11 5a1.5 2 0 1 1-3 0 1.5 2 0 1 1 3 0M16 5a1.5 2 0 1 1-3 0 1.5 2 0 1 1 3 0'},
  {id:'equalizer',name:'桌面音乐<br>频谱屏',short:'音乐频谱',verb:'切换节拍',hue:'#ffcc74',desc:'切换模拟节拍，看看声音怎样变成光。',icon:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4'},
  {id:'postcard',name:'点亮一块<br>像素留言板',short:'像素留言',verb:'换个图案',hue:'#ff93a7',desc:'一颗心，一封信，或一杯热咖啡。',icon:'M9 3v18m6-18v18M3 9h18M3 15h18M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1'},
]
const showcaseIcons=["<svg viewBox=\"0 0 48 40\" fill=\"none\" stroke=\"#8bffe7\" stroke-width=\"3\" aria-hidden=\"true\"><path d=\"M6 28V8h4l8 7h12l8-7h4v20l-6 6H12Z\"/><path d=\"M16 20v5m16-5v5m-11 1 3 2 3-2\"/></svg>","<svg viewBox=\"0 0 48 40\" fill=\"none\" stroke=\"#ffc76a\" stroke-width=\"3.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 16v8m7-14v20m7-26v32m7-21v10m7-16v22m7-17v12m6-8v4\"/></svg>","<svg viewBox=\"0 0 48 40\" fill=\"#ff8999\" aria-hidden=\"true\"><path d=\"M15 4h6v5h6V4h12v5h5v12h-5v5h-5v5h-5v5H19v-5h-5v-5H9v-5H4V9h5V4Z\"/><path d=\"M10 10h6v5h-6z\" fill=\"#ffced1\"/></svg>"]
function showcase(){
  return `<section id="showcase" data-stage="0" aria-label="作品体验">
    <div class="showBg">
    <div class="showStage">
      <div class="es-art">
        <svg class="es-machine" viewBox="0 0 540 460" role="img" aria-label="带四根杜邦线的 OLED 开发模块">
          <defs>
            <linearGradient id="es-board" x1="0" y1="0" x2=".8" y2="1">
              <stop stop-color="#566366"/><stop offset=".075" stop-color="#30404a"/><stop offset=".48" stop-color="#14202b"/><stop offset="1" stop-color="#10171b"/>
            </linearGradient>
            <linearGradient id="es-wall" x2="1" y2=".2">
              <stop stop-color="#4e5f68"/><stop offset=".02" stop-color="#263340"/><stop offset=".1" stop-color="#101518"/><stop offset=".95" stop-color="#0b0e12"/><stop offset="1" stop-color="#46525c"/>
            </linearGradient>
            <linearGradient id="es-silver" x1=".2" x2=".68" y2="1">
              <stop stop-color="#f9f6d8"/><stop offset=".13" stop-color="#c7a35b"/><stop offset=".42" stop-color="#765225"/><stop offset=".7" stop-color="#ffdb7d"/><stop offset="1" stop-color="#ac7640"/>
            </linearGradient>
            <linearGradient id="es-plug">
              <stop stop-color="#0c0e11"/><stop offset=".07" stop-color="#525659"/><stop offset=".17" stop-color="#383b3c"/><stop offset=".78" stop-color="#1c1d23"/><stop offset=".94" stop-color="#101116"/><stop offset="1" stop-color="#272d2f"/>
            </linearGradient>
            <linearGradient id="es-glass" x2="1" y2=".95">
              <stop stop-color="#91a6b3" stop-opacity=".21"/><stop offset=".23" stop-color="#a2b4bf" stop-opacity=".05"/><stop offset=".44" stop-color="#a4e7ef" stop-opacity=".01"/><stop offset=".46" stop-color="#252c37" stop-opacity=".05"/><stop offset="1" stop-color="#192736" stop-opacity=".22"/>
            </linearGradient>
            <radialGradient id="es-lens">
              <stop stop-color="var(--light)" stop-opacity=".09"/><stop offset=".9" stop-color="#060c11" stop-opacity=".1"/>
            </radialGradient>
            <pattern id="es-px" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0H3V3" fill="none" stroke="#020911" stroke-width=".55" opacity=".55"/></pattern>
            <pattern id="es-strip" width="5" height="18" patternUnits="userSpaceOnUse"><rect width="3.4" height="18" fill="#b77938"/><path d="M1 0V18" stroke="#ffc666"/></pattern>
            <g id="es-hole">
              <circle r="12" fill="#14222a" stroke="#61717a"/>
              <circle r="9.5" fill="#080a0e" stroke="url(#es-silver)" stroke-width="3.4"/>
              <path d="M-7 3q6 9 14-1" stroke="#54646c" stroke-width="1.7" fill="none"/>
            </g>
            <g id="es-socket">
              <rect x="-12" y="-5" width="24" height="31" rx="3" fill="#010309" opacity=".6"/>
              <rect x="-11" y="-33" width="22" height="51" rx="2.2" fill="url(#es-plug)" stroke="#0e151a"/>
              <path d="M-10-32h20M-10-6h19" stroke="#747b80" stroke-width="1.5"/>
              <rect x="-6" y="-24" width="11" height="12" rx="1" fill="#0c1016"/>
              <rect x="-4" y="-22" width="7" height="7" fill="url(#es-silver)"/>
              <path d="M-10 14h20v4l-4 4H-6l-4-4Z" fill="#050a0d"/>
              <path d="M-5 22h10v4H-5Z" fill="url(#es-silver)"/>
            </g>
          </defs>
          <g class="es-assembly" transform="translate(249 236) rotate(-11) skewX(-4)">
            <g class="es-leads" fill="none" stroke-linecap="round"></g>
            <rect x="-175" y="-130" width="350" height="309" rx="20" fill="#010408" opacity=".8" style="filter:blur(21px)" transform="translate(0 13)"/>
            <rect x="-175" y="-137" width="350" height="303" rx="16" fill="url(#es-wall)" stroke="#202833" stroke-width="1.3"/>
            <rect x="-175" y="-146" width="350" height="303" rx="16" fill="url(#es-board)" stroke="#576b76" stroke-width="1.4"/>
            <path d="M-174-98v-32q0-15 16-15H142M-173 106v34q0 15 14 15H-86" stroke="#a8bbc0" stroke-width="1.4" opacity=".62" fill="none"/>
            <g fill="none" stroke="#73909c" stroke-width="1" opacity=".36">
              <path d="M-130-141v13l15 15h47l9 9M-124-141v11l13 13h48l6 6M75-108l13-14h26l11-9v-12M90-112l6-6h27l13-11v-14M-171-90v62l9 9v60l-9 10v42M-167-88v58l9 10v65l-9 10v40M171-80v112l-9 10v54"/>
              <path d="M-102 125h27l18 17h29m-93-13h37l19 18h37M64 146h40l18-17h18M70 141h31l18-16h20"/>
            </g>
            <use href="#es-hole" x="-151" y="-122"/><use href="#es-hole" x="151" y="-122"/>
            <use href="#es-hole" x="-151" y="133"/><use href="#es-hole" x="151" y="133"/>
            <g class="es-pins"></g>
            <path d="M-60 109H60v34l-7 8H-53l-7-8Z" fill="#502a19" stroke="#955422"/>
            <rect x="-55" y="127" width="110" height="19" fill="url(#es-strip)"/>
            <rect x="-50" y="132" width="100" height="14" rx="2" fill="#2c1612" opacity=".8"/>
            <rect x="-161" y="-89" width="322" height="214" rx="9" fill="#05080c" stroke="#070911" stroke-width="2"/>
            <rect x="-162" y="-97" width="322" height="214" rx="8" fill="#16232e" stroke="#566164" stroke-width="1.3"/>
            <rect x="-158" y="-94" width="314" height="206" rx="5" fill="#04090e" stroke="#010406" stroke-width="3"/>
            <rect x="-145" y="-79" width="288" height="172" rx="3" fill="url(#es-lens)"/>
            <g class="es-draw" transform="translate(-3 7)"></g>
            <rect x="-155" y="-91" width="308" height="199" rx="4" fill="url(#es-px)"/>
            <rect x="-156" y="-91" width="310" height="201" rx="4" fill="url(#es-glass)"/>
            <path d="M-139-95H104M-159-84V43" stroke="#b2c4d1" stroke-width="1.5" opacity=".38"/>
            <g font-family="Consolas,monospace" font-weight="600" font-size="11" fill="#c7d7dd" letter-spacing="1">
              <text x="-127" y="143">SSD1306</text><text x="76" y="143">128×64</text>
            </g>
          </g>
        </svg>
        <button type="button" class="es-hit" aria-label="触摸屏幕"></button>
      </div>
      <div class="es-intro">
        <div class="es-meta"><a class="es-board" href="#chip/c3/detail"></a><i></i><span></span></div>
        <div class="es-copy" aria-live="polite"><h1></h1><p></p></div>
        <div class="es-extra"></div>
        <div class="es-actions">
          <button class="es-primary" type="button"></button>
          <a class="es-second" href="#project/c3"></a>
        </div>
      </div>
      <div class="es-modes" role="group" aria-label="作品模式">
        <button data-mode="0" type="button">${ic('play',16)}试玩</button>
        <button data-mode="1" type="button">${ic('pin',16)}接线预览</button>
        <button data-mode="2" type="button">${ic('bag',16)}采购清单</button>
      </div>
    </div>
    </div>
    <div class="es-pick" role="group" aria-label="切换作品">
      ${showcaseProjects.map(({id,short},i)=>`<button type="button" data-project="${i}" aria-pressed="${i===0}">${showcaseIcons[i]}<span><small>${name(boardFor(id))}</small>${short}</span></button>`).join('')}
    </div>
  </section>`
}

function mountShowcase(){
  const root=$('#showcase'),find=s=>root.querySelector(s)
  const draw=find('.es-draw'),intro=find('.es-copy'),more=find('.es-extra')
  const projects=showcaseProjects
  const pins=['GND','VCC','SCL','SDA'],wireColors=['#9faeb9','#fe6353','#f9c761','#61c5f9']
  const leads=find('.es-leads'),sockets=find('.es-pins')
  for(let n=0;n<4;n++){
    const x=-51+34*n,y=-165
    const path='M'+x+' '+y+' C '+x+' '+(-300+n*20)+' '+(160+n*5)+' '+(-165+n*12)+' 252 '+(-251+n*24)+' S 401 '+(-335+n*21)+' 475 '+(-297+n*24)
    const shade=n===0?'#464c56':wireColors[n]
    leads.insertAdjacentHTML('beforeend','<g><path d="'+path+'" stroke="#0006" stroke-width="16" transform="translate(1 3)"/><path d="'+path+'" stroke="'+shade+'" stroke-width="12"/><path d="'+path+'" stroke="#090e1a" opacity=".36" stroke-width="5" transform="translate(2 2)"/><path d="'+path+'" stroke="#ffffff" stroke-width="2.5" opacity=".26" transform="translate(-2 -2)"/></g>')
    sockets.insertAdjacentHTML('beforeend','<g transform="translate('+x+' -141)"><use href="#es-socket"/><text y="38" fill="#e1eced" text-anchor="middle" font-family="Consolas,monospace" font-size="12" font-weight="600">'+pins[n]+'</text></g>')
  }
  let index=Math.max(0,projects.findIndex(p=>p.id===read("spotlight"))),mode=0,pin=1,frame=0,beat=0,pet=false,timer,cycle=0
  const svg=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
  const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
  const star=(x,y,a,c)=>'<g transform="translate('+x+' '+y+') scale('+a+')">'+svg('M-2-10H2V-3H5V-2H10V2H5V3H2V10H-2V3H-5V2H-10V-2H-5V-3H-2Z',c)+'</g>'
  const heart=(x,y,a,c)=>'<g transform="translate('+x+' '+y+') scale('+a+')">'+svg('M-1-3H1V-4H4V-3H5V0H4V1H3V2H2V3H1V4H-1V3H-2V2H-3V1H-4V0H-5V-3H-4V-4H-1Z',c)+'</g>'
  const cat=(blink)=>{
    const c=projects[0].hue
    const eye=blink?svg('M-47 6H-40V0H-29V6H-22V13H-30V8H-39V13H-47Z',c):rect(-43,-8,16,29,c,6)+rect(-41,-6,5,8,'#eaffff',2)
    const side=svg('M0-38H-20V-44H-30V-51H-40V-58H-51V-65H-68V-58H-75V-18H-83V-1H-89V29H-82V40H-74V50H-60V57H-39V63H0V55H-38V50H-57V43H-69V34H-76V26H-82V1H-76V-16H-68V-55H-57V-50H-45V-43H-34V-36H-25V-31H0Z',c)+svg('M-61-42H-55V-36H-48V-30H-61Z','#ffd59a')+rect(-64,22,22,6,'#ff8496',2)+rect(-106,12,24,5,c)+rect(-100,27,24,5,c)+'<g class="es-eye">'+eye+'</g>'
    return '<g transform="translate(0 4)">'+side+'<g transform="scale(-1 1)">'+side+'</g>'+svg('M-16 18H-10V24H-4V17H4V24H10V18H16V28H11V32H3V28H-3V32H-11V28H-16Z',c)+'</g>'+heart(100,-49,pet?4.6:2.55,'#ff92a5')+star(-113,-30,1,'#ffd57a')+star(-91,-58,.58,c)+star(104,43,.67,c)+(pet?heart(-111,52,2,'#ff92a5')+heart(6,-59,1.7,'#ff92a5'):'')
  }
  const postcard=()=>[
    heart(0,0,14,'#ff829b')+rect(-48,-43,15,13,'#ffcbd6'),
    '<g stroke="#ff98ad" stroke-width="7" stroke-linejoin="round" fill="none"><rect x="-77" y="-43" width="154" height="98" rx="5"/><path d="M-76-39 0 15 76-39M-76 48-25 0M76 48 25 0"/></g>'+heart(0,8,4,'#fff7e3'),
    svg('M-58-16H50V-4H75V10H83V28H74V37H46V46H36V54H-42V46H-52V37H-58ZM49 4V28H67V4Z','#ff98ac')+rect(-76,62,146,5,'#ffd4bd')+[-32,-4,24].map(a=>'<path d="M'+a+'-29 q-13-9 0-20 t0-21" stroke="#ffc5d0" stroke-width="6" fill="none"/>').join('')
  ][frame]+star(103,-35,1,'#ffdf8a')+star(-105,31,.85,'#ffc2d2')
  function spectrum(time){
    const t=time*(beat?0.0055:0.0024);let s=''
    for(let i=0;i<25;i++){
      const v=(Math.sin(i*.66+t)+Math.sin(i*.42-1.65*t)+Math.sin(i*.26+t*1.55))/3
      const z=2+Math.floor(16*Math.pow(Math.max(0,.53+.47*v),1.45))
      for(let q=0;q<z;q++)s+=rect(-123+i*10,55-7*q,7,4,q>12?'#ff8f69':'#ffca72',.7)
      s+=rect(-123+i*10,45-7*z,7,2,'#fff1c7')
    }
    return s
  }
  let visible=true,offset=[0,0],started=0
  const gaze=()=>{
    draw.querySelectorAll('.es-eye').forEach((el,n)=>el.setAttribute('transform','translate('+(n?-1:1)*offset[0]+' '+offset[1]+')'))
  }
  function live(){
    clearInterval(cycle)
    const moving=visible&&!studio.reduced()&&mode===0
    let t=0,prev=null
    const loop=()=>{
      if(document.hidden)return
      if(index===0){
        const blink=pet||(moving&&t%42>=40)
        if(prev!==blink){draw.innerHTML=cat(blink);gaze()}
        prev=blink
      }else draw.innerHTML=index===1?spectrum((t+beat*17)*65):postcard()
      t++
    }
    loop()
    if(moving&&index!==2)cycle=setInterval(loop,index?69:84)
  }
  function act(){
    if(index===0){
      pet=true;clearTimeout(timer)
      timer=setTimeout(()=>{pet=false;live()},1550)
    }
    if(index===1)beat=1-beat
    if(index===2)frame=(frame+1)%3
    live()
    if(!studio.reduced())draw.animate([{opacity:.4},{opacity:1}],{duration:220})
  }
  function render(){
    const p=projects[index],lesson=PROJECTS[p.id],board=boardFor(p.id),wiring=mode===1
    const dataPin=tail=>lesson.wires.find(row=>row[1].includes('OLED')&&row[1].endsWith(tail))?.[0].split(' ')[0]
    const source=['GND','3V3',dataPin('SCL'),dataPin('SDA')]
    const why=['共地，让屏幕和主板使用相同的电压基准。','断电后接 3.3 V。请先核对模块上的电源丝印。','时钟线告诉屏幕何时读取数据。','这根数据线把画面送到 OLED。']
    root.style.setProperty('--light',p.hue)
    root.dataset.stage=mode
    const link=find('.es-board')
    link.textContent=name(board);link.href='#chip/'+board+'/detail'
    find('.es-meta span').textContent=mode===0?lesson.time:wiring?'OLED 引脚':'材料预算'
    intro.querySelector('h1').innerHTML=mode===0?p.name:wiring?source[pin]+' → '+pins[pin]:cost(lesson)
    intro.querySelector('p').textContent=mode===0?p.desc:wiring?why[pin]:'含开发板，按整包报价计算，运费另计。'
    if(!wiring)more.replaceChildren()
    if(mode===2){
      const main=lesson.bom[0],display=lesson.bom.findIndex((_,i)=>lesson.market[i].some(t=>t.key==='oled'))
      const bill=[[name(board)+' 开发板',money(lineCost(main)[0])],['OLED 显示屏',money(lineCost(lesson.bom[display])[0])],['其他配件与线材',cost(lesson,[0,display])]]
      more.innerHTML=bill.map(([k,v])=>`<p><span>${k}</span><strong>${v}</strong></p>`).join('')
    }
    if(wiring){
      if(!more.querySelector('button'))more.innerHTML='<div>'+pins.map((q,i)=>`<button type="button" data-wire="${i}">${q}</button>`).join('')+'</div>'
      more.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===pin))
    }
    const primary=find('.es-primary'),secondary=find('.es-second')
    paths.spot=p.icon
    primary.innerHTML=mode===0?ic('spot',19)+p.verb:wiring?ic('pin',18)+'下一根线':ic('play',17)+'返回试玩'
    secondary.innerHTML=mode===0?ic('book')+'制作教程':wiring?ic('layers')+'3D 接线':ic('bag')+'查看报价'
    secondary.href='#project/'+p.id+['','/wiring/1','/market'][mode]
    find('.es-hit').setAttribute('aria-label',wiring?'切换 OLED 引脚':mode===2?'点击屏幕返回试玩':'点击屏幕，'+p.verb)
    for(let layer of [leads,sockets])Array.from(layer.children).forEach((g,i)=>{
      g.style.opacity=wiring&&i!==pin ? .21 : 1
      g.style.filter=wiring&&pin===i?'drop-shadow(0 0 5px '+wireColors[i]+')':'none'
    })
    for(let [sel,key] of [['[data-mode]',mode],['[data-project]',index]])root.querySelectorAll(sel).forEach((b,i)=>b.setAttribute('aria-pressed',i===key))
    live()
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return
    let fade=true
    if(b.hasAttribute('data-mode'))mode=Number(b.dataset.mode)
    else if(b.hasAttribute('data-project')){
      index=Number(b.dataset.project);pet=false;clearTimeout(timer)
      save('spotlight',projects[index].id)
    }
    else if(b.hasAttribute('data-wire')){pin=Number(b.dataset.wire);fade=false}
    else if(mode===0){act();return}
    else if(mode===1){pin=(pin+1)%4;fade=false}
    else mode=0
    render()
    if(fade&&!studio.reduced())intro.animate([{opacity:.1,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:290,easing:'ease-out'})
  })
  const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;live()})
  watch.observe(root)
  const motionObserver=new MutationObserver(live)
  motionObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-still']})
  root.addEventListener('pointermove',e=>{
    if(index||mode||studio.reduced()||e.pointerType!=='mouse')return
    const t=performance.now()
    if(t-started<36)return
    started=t
    const r=find('.es-hit').getBoundingClientRect()
    offset=[5*Math.tanh((e.clientX-r.left-r.width/2)*.009),4*Math.tanh((e.clientY-r.top-r.height/2)*.01)]
    gaze()
  })
  root.addEventListener('pointerleave',()=>{offset=[0,0];gaze()})
  stopShowcase=()=>{watch.disconnect();motionObserver.disconnect();clearInterval(cycle);clearTimeout(timer)}
  render()
}
