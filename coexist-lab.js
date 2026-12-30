// Local measurements only. The public site never fetches a LAN address.
(() => {
 'use strict'
 const N=30, header='tag,mode,index,result,ms,ble,count'
 const delta=(a,b)=>(b-a+65536)%65536
 const tagOK=s=>typeof s==='string'&&/^[0-9A-F]{4}$/.test(s)
 function check(ok,msg){if(!ok)throw Error(msg)}
 function number(s,limit=65535){
  check(/^\d{1,5}$/.test(s)&&+s<=limit,'请保留原始整数读数，检查计数和响应时间。')
  return +s
 }
 function lines(raw){
  check(typeof raw==='string'&&raw.length<=32768,'请使用本次实验导出的短记录。')
  return raw.trim().split(/\r?\n/).map(s=>s.trim())
 }
 // Compare each adjacent observation and the total, allowing one boundary tick.
 function pace(points){
  if(points.length<2)return false
  const fits=([i,a],[j,b])=>Math.abs(delta(a,b)-(j-i))<=1
  return fits(points[0],points.at(-1))&&points.every((p,i)=>!i||fits(points[i-1],p))
 }
 function paired(current,incoming){
  check(!current||current.tag===incoming.tag,'两组板号不同。请用同一块板，或导出后清空已有记录。')
  return incoming
 }
 function parseBLE(raw,tag,live=false){
  check(tagOK(tag),'请填写串口板名末尾的四位编号，如 0A3F。')
  const rows=lines(raw), cells=[], points=[], messages=[]
  const mode=rows[0].split(',')[0]
  let previous,first
  for(const line of rows){
   const parts=line.split(',')
   check(parts.length===3&&['B','C'].includes(mode)&&parts[0]===mode,'每行一条同模式的通知，如 B,12,0。请去掉时间戳。')
   const seq=number(parts[1]), count=number(parts[2])
   check(mode!=='B'||count===0,'仅蓝牙模式的网页计数应为零。')
   if(previous!==undefined){
    const gap=delta(previous,seq)
    if(!gap){check(line===messages.at(-1),'重复序号的内容不同，请重新采集。');continue}
    check(gap<=N,'序号倒退或间隔过大，请使用一次连续订阅的通知。')
    for(let n=1;n<gap&&cells.length<N;n++)cells.push({result:'miss',seq:(previous+n)%65536})
   }
   if(first===undefined)first=seq
   points.push([delta(first,seq),count])
   if(cells.length<N)cells.push({result:'ok',seq,count})
   messages.push(line)
   previous=seq
   if(cells.length===N)break
  }
  const full=cells.length===N, miss=cells.length-cells.filter(x=>x.result==='ok').length
  check(live||full,'当前覆盖 '+cells.length+' / 30 个序号，请继续收取后再导入。')
  const warn=full&&mode==='C'&&!pace(points)?'网页计数未按每秒一次增长。先打开板载采样页，再重新订阅。':''
  return {tag,mode,cells,full,warn,miss,raw:messages.join('\n')}
 }
 function parseWifi(raw){
  const rows=lines(raw)
  check(rows.shift()===header&&rows.length===N,'请使用板载网页导出的 CSV，保留表头和完整 30 条记录。')
  const [tag,mode]=rows[0].split(',')
  check(tagOK(tag)&&['W','C'].includes(mode),'请核对四位板号与 W 或 C 模式。')
  let prev, timeouts=0, errors=0
  const times=[], points=[]
  const cells=rows.map((line,i)=>{
   const fields=line.split(','),[id,m,index,result,ms,ble,count]=fields
   check(fields.length===7&&id===tag&&m===mode&&index===String(i+1),'第 '+(i+1)+' 条编号或模式不一致，请使用同一轮未编辑的记录。')
   if(result!=='ok'){
    check(['error','timeout'].includes(result)&&[ms,ble,count].every(v=>v===''),'失败记录应保留三个空字段。')
    if(result==='timeout')timeouts++;else errors++
    return {result}
   }
   const t=number(ms,899), b=number(ble), c=number(count)
   check(mode!=='W'||b===0,'W 组的蓝牙计数应为零。')
   if(prev){
    const d=delta(prev.count,c)
    check(d>0&&d<=i-prev.i,'采样计数异常。只开一个板载采样页，避免中途复位。')
   }
   prev={i,count:c}
   times.push(t);points.push([i,b])
   return {result,ms:t}
  })
  times.sort((a,b)=>a-b)
  const n=times.length
  const med=n?(times[Math.floor((n-1)/2)]+times[Math.floor(n/2)])/2:null
  const p95=n?times[Math.ceil(n*.95)-1]:null
  let warn=''
  if(!n)warn='没有成功响应，无法核对计数或延迟。'
  else if(mode==='C'&&(points[0][0]!==0||points.at(-1)[0]!==N-1||!pace(points)))
   warn='无法确认蓝牙持续发送。先订阅，保留首尾均成功的一轮再比较。'
  return {tag,mode,cells,full:true,med,p95,n,timeouts,errors,warn,raw:[header,...rows].join('\n')}
 }
 const signed=x=>x>0?'+'+x:String(x)
 function difference(a,c){
  if(!a?.full||!c?.full||a.warn||c.warn||a.tag!==c.tag)return ''
  if(a.mode==='B')return '漏收 '+signed(c.miss-a.miss)+' 条，缺号率 '+signed(+((c.miss-a.miss)*100/N).toFixed(1))+' 个百分点'
  return '中位数 '+signed(c.med-a.med)+' ms，P95 '+signed(c.p95-a.p95)+' ms，超时 '+signed(c.timeouts-a.timeouts)+' 次，错误 '+signed(c.errors-a.errors)+' 次'
 }
 function mount(host,report,ble){
  const main=ble?'B':'W', modes=[main,'C'], id=ble?'blelab':'wifilab'
  const localKey='coexist.'+id, stored=read(localKey), groups={}
  const find=s=>host.querySelector(s)
  const capable=ble&&window.isSecureContext&&typeof navigator.bluetooth?.requestDevice==='function'
  for(const mode of modes){
   const item=stored?.[mode]
   if(!item)continue
   try{
    const g=ble?parseBLE(item.raw,item.tag):parseWifi(item.raw)
    if(g.mode===mode)groups[mode]=paired(groups[main],g)
   }catch{/* Ignore incomplete or obsolete local data. */}
  }
  host.innerHTML=`
   <div class="coTop">
    <h2>${ble?'通知漏收对比':'网页响应对比'}</h2>
    <a download href="samples/${id}.zip">${ic('down',15)} 共用固件 ZIP</a>
   </div>
   <div class="coIntro">${ble?'烧录后串口发 B，连接板子收满 30 格。再按 EN 发 C，先用电脑打开板载采样页，手机重新订阅。':'串口发 W，在电脑打开板载网址，满 30 次后暂停并导出。按 EN 发 C，先用手机订阅蓝牙，再测一次。两份文件分次导入。'}</div>
   <div class="coControls">
   ${ble?`<button data-run>连接开发板</button><span data-link></span>`:'<button data-file>选择 CSV 文件</button><input type="file" hidden accept=".csv,text/csv,text/plain">'}
   <button data-paste aria-expanded="false">${ble?'粘贴通知':'粘贴 CSV'}</button>
   <button data-clear>清空记录</button></div>
   <div class="coInput" hidden>
    ${ble?'<label>板号 <input type="text" maxlength="4" placeholder="如 0A3F" autocomplete="off" spellcheck="false"></label>':''}
    <label>${ble?'每行一条原始通知，按接收顺序粘贴':'含表头的 30 条请求记录'}<textarea maxlength="32768" rows="4" spellcheck="false" placeholder="${ble?'模式,蓝牙序号,网页计数':header}"></textarea></label>
    <button data-import>导入本轮</button>
   </div>
   <div class="coGrid"></div>
   <div class="coDiff"></div>
   <div class="coBottom"><span>${ble?'每格一个序号，橙色表示缺号':'两组共用纵轴，橙色超时，红色错误'} · 记录留在本浏览器</span>
   <a href="#project/${ble?'wifilab':'blelab'}">${ble?'去测 Wi-Fi 延迟':'打开蓝牙订阅页'} ${ic('next',14)}</a></div>`
  const run=find('[data-run]'), paste=find('[data-paste]'), clear=find('[data-clear]'), panel=find('.coInput'), area=find('textarea')
  const tagInput=find('input[type=text]'), file=find('input[type=file]')
  let active=null, partial=null, disposed=false, reading=false
  function persist(){
   const data={}
   for(const [m,g] of Object.entries(groups))data[m]={raw:g.raw,tag:g.tag}
   save(localKey,data)
  }
  function render(){
   const view={...groups}
   if(partial)view[partial.mode]=partial
   const scale=Math.max(1,...Object.values(view).flatMap(g=>g.cells.map(c=>c.ms||0)))
   const grid=find('.coGrid')
   grid.innerHTML=modes.map(mode=>{
    const g=view[mode], count=g?.cells.length||0
    let primary=ble?g?.miss:g?.med
    const metrics=ble?['漏收','条','实收 '+(g?count-g.miss:'—')+' 条','缺号率 '+(g?(g.miss*100/count).toFixed(1)+'%':'—')]:
     ['中位数','ms','P95 '+(g?.p95??'—')+' ms','超时 '+(g?.timeouts??'—')+' · 错误 '+(g?.errors??'—')]
    const bars=Array.from({length:N},(_,i)=>{
     const cell=g?.cells[i], r=cell?.result
     let tip='第 '+(i+1)+' 格'
     if(cell)tip+=ble?' · 序号 '+cell.seq+(r==='miss'?' 缺号':' 实收'):' · '+(r==='ok'?cell.ms+' ms':r==='timeout'?'超时':'错误')
     const height=ble||r!=='ok'?100:Math.max(6,100*cell.ms/scale)
     return `<i class="${r||'empty'}" title="${tip}" style="height:${height}%"></i>`
    }).join('')
    return `<section class="coCard ${mode==='C'?'coBoth':''}">
     <div class="coRow"><strong><b>${mode}</b> ${mode==='C'?'两项共存':ble?'仅蓝牙':'仅 Wi-Fi'}</strong><span>${g?'#'+g.tag:'等待数据'}</span></div>
     <div class="coRead"><span>${metrics[0]}</span><b>${primary??'—'}</b> ${metrics[1]}</div>
     <div class="coBars" role="img" aria-label="${mode} 组，已记录 ${count} 格">${bars}</div>
     <div class="coRow"><span>${metrics[2]}</span><span>${metrics[3]}</span></div>
     <div class="coRow coFoot"><span>${count} / 30 ${ble?'个序号':'次请求'}</span>${g?.full?`<button data-export="${mode}">导出 ${mode} 组</button>`:''}</div>
     ${g?.warn?`<div class="coWarn">${g.warn}</div>`:''}
    </section>`
   }).join('')
   const diff=difference(view[main],view.C)
   const waiting=modes.filter(m=>!view[m]?.full)
   find('.coDiff').innerHTML=diff?`<strong>C − ${main}</strong>${diff}<small>只反映本轮差异，换序复测后再判断。</small>`:
    Object.values(view).some(g=>g.warn)?'本轮仅供排查。请按卡片提示重测，再比较两组。':
    waiting.length===2?'完成两组后自动计算差值。请固定板子位置，使用同一接收端。':'还需完成 '+waiting[0]+' 组。切换前请先保存读数。'
   clear.disabled=!!active||reading||!Object.keys(groups).length
   paste.disabled=!!active||reading
   if(run){
    run.disabled=!capable
    run.textContent=active?'停止订阅':capable?'连接开发板':'当前浏览器无法直连'
    find('[data-link]').textContent=active?.label||''
   }
   if(file)find('[data-file]').disabled=reading
  }
  function download(g){
   const url=URL.createObjectURL(new Blob([g.raw+'\n'],{type:ble?'text/plain;charset=utf-8':'text/csv;charset=utf-8'}))
   const a=document.createElement('a')
   a.href=url;a.download='S3-'+g.tag+'-'+g.mode+(ble?'-BLE.txt':'-WiFi.csv')
   a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  find('.coGrid').onclick=e=>{
   const m=e.target.closest('[data-export]')?.dataset.export
   if(m&&groups[m])download(groups[m])
  }
  function showInput(open){
   panel.hidden=!open;paste.setAttribute('aria-expanded',String(open))
   if(open){
    if(tagInput&&!tagInput.value)tagInput.value=groups[main]?.tag||groups.C?.tag||''
    ;(tagInput||area).focus()
   }
  }
  paste.onclick=()=>showInput(panel.hidden)
  clear.onclick=()=>{
   if(!window.confirm('清空本课保存在当前浏览器的两组读数？'))return
   for(const key of modes)delete groups[key]
   if(tagInput)tagInput.value=''
   area.value='';persist();render();report('本课记录已清空。')
  }
  function accept(g){
   paired(groups[g.mode===main?'C':main],g)
   groups[g.mode]=g
   persist();render()
   report(g.mode+' 组已记录。'+(g.warn?'请查看核对提示。':'再次测量同组会替换此轮，请及时导出。'))
  }
  find('[data-import]').onclick=()=>{
   try{
    accept(ble?parseBLE(area.value,tagInput.value.trim().toUpperCase()):parseWifi(area.value))
    showInput(false);area.value=''
   }catch(e){report(e.message)}
  }
  if(file){
   find('[data-file]').onclick=()=>file.click()
   file.onchange=async()=>{
    const f=file.files[0]
    if(!f)return
    file.value='';reading=true;render();showInput(false)
    try{
     check(f.size<=32768,'请选单次板载采样导出的 CSV 文件。')
     const raw=await f.text()
     if(!disposed)accept(parseWifi(raw))
    }catch(e){if(!disposed)report(e.message)}
    finally{reading=false;if(!disposed)render()}
   }
  }
  function stop(message){
   const s=active
   active=null;partial=null
   if(s){
    clearTimeout(s.watch)
    s.char?.removeEventListener('characteristicvaluechanged',s.notify)
    s.device?.removeEventListener('gattserverdisconnected',s.lost)
    if(s.device?.gatt?.connected)s.device.gatt.disconnect()
   }
   if(!disposed){render();report(message)}
  }
  function arm(s){
   clearTimeout(s.watch)
   s.watch=setTimeout(()=>{
    if(active===s)stop('超过 12 秒没有通知，订阅已停止。请核对串口并重测。已完成的组仍保留。')
   },12000)
  }
  async function connect(){
   if(active){stop('订阅已停止，未完成的本轮不计入比较。');return}
   const service='9b350001-abcd-4c27-93be-001122334455'
   const characteristic='9b350002-abcd-4c27-93be-001122334455'
   const s=active={label:'选择板号',packets:[]}
   showInput(false);render()
   report('请选串口中显示的 ESP32-Lab-XXXX。连接后保持本页可见。')
   try{
    const device=await navigator.bluetooth.requestDevice({filters:[{namePrefix:'ESP32-Lab-',services:[service]}]})
    if(active!==s)return
    const tag=/^ESP32-Lab-([A-F0-9]{4})$/.exec(device.name)?.[1]
    check(tagOK(tag),'请选择使用本课固件的开发板。')
    s.device=device
    s.lost=()=>{if(active===s)stop('连接已断开。完整记录已保留，下一轮请重新订阅。')}
    device.addEventListener('gattserverdisconnected',s.lost)
    s.label='#'+tag+' 连接中';render()
    const server=await device.gatt.connect()
    if(active!==s){if(active?.device!==device&&server.connected)server.disconnect();return}
    const svc=await server.getPrimaryService(service)
    if(active!==s)return
    const ch=await svc.getCharacteristic(characteristic)
    if(active!==s)return
    s.char=ch
    s.notify=event=>{
     if(active!==s)return
     try{
      arm(s)
      const line=new TextDecoder().decode(event.target.value)
      if(s.done){
       check(line.startsWith(s.mode+','),'模式变化，请重新订阅。')
       find('[data-link]').textContent='#'+tag+' 继续订阅 · '+(++s.extra)+' 条'
       return
      }
      if(s.packets.at(-1)===line)return
      s.packets.push(line)
      const g=parseBLE(s.packets.join('\n'),tag,true)
      paired(groups[g.mode===main?'C':main],g)
      s.label='#'+tag+' 订阅中'
      if(!g.full){partial=g;render();return}
      partial=null;s.done=true;s.mode=g.mode;s.extra=0
      s.label='#'+tag+' 继续订阅'
      accept(g)
      report(g.mode+' 组已满 30 格。'+(g.warn?'请查看核对提示。':'')+'若在测 Wi-Fi，请保持订阅至采样结束。')
     }catch(e){stop(e.message)}
    }
    ch.addEventListener('characteristicvaluechanged',s.notify)
    await ch.startNotifications()
    if(active!==s)return
    arm(s)
    s.label='#'+tag+' 订阅中';render()
    report('已订阅，每秒等待一条消息。首个完整窗口会替换对应组的旧记录。')
   }catch(e){
    if(active===s)stop(e.name==='NotFoundError'?'未选择设备。请核对 B / C 模式和蓝牙权限。':'蓝牙连接未完成。核对板号、附近设备权限与浏览器支持，或手动粘贴通知。')
   }
  }
  function leave(){if(active)stop('页面已离开前台，订阅已结束。已完成的记录仍保留。')}
  function visibility(){if(document.hidden&&active?.char)leave()}
  if(ble){
   run.onclick=connect
   document.addEventListener('visibilitychange',visibility)
   window.addEventListener('pagehide',leave)
  }
  render()
  report(ble?(capable?'连接前请核对串口板号。也可从 BLE 工具粘贴通知。':'可用支持网页蓝牙的 Android Chrome 打开，或用 BLE 工具订阅后粘贴通知。'):'只读取本地文件或粘贴的记录。板载网页地址见串口，网络密码仅填在本机固件中。')
  return ()=>{
   disposed=true
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('pagehide',leave)
   stop()
  }
 }
 Object.assign(window.toolLabs,{blelab:(...args)=>mount(...args,true),wifilab:(...args)=>mount(...args,false)})
})()
