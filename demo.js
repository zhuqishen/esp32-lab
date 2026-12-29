function sample(k){
 const content={
 c3:`<svg viewBox="0 0 160 96" width="180" aria-label="OLED 上的小猫"><rect x="2" y="2" width="156" height="92" rx="9" fill="#324e67"/><rect x="9" y="9" width="142" height="78" rx="4" fill="#0b1722"/><g class="cat"><path fill="#ebffff" d="M52 39V20L70 31H90L108 20V39Q112 42 112 50V59Q112 70 99 70H61Q48 70 48 59V50Q48 42 52 39Z"/><g fill="#0b1722"><g class="eyes"><rect x="64" y="43" width="5" height="10" rx="2"/><rect x="92" y="43" width="5" height="10" rx="2"/></g><path class="smiling" fill="none" stroke="#0b1722" stroke-width="2" d="M61 50l5-5 5 5M89 50l5-5 5 5"/><path d="M77 53h6l-3 3z"/><path stroke="#0b1722" stroke-width="1.5" fill="none" d="M75 59l5-3 5 3"/></g></g></svg>`,
 esp32:`<svg viewBox="0 0 160 96" width="180" aria-label="红色 LED"><path stroke="#999" stroke-width="3" fill="none" d="M72 57v29M88 57v24"/><g stroke="#93251b" stroke-width="2" class="bulb"><path d="M60 54v-23a20 20 0 0 1 40 0v23z"/><rect x="56" y="54" width="48" height="9" rx="4"/></g><path stroke="#fff8" stroke-width="5" d="M68 32q0-9 7-11" fill="none" stroke-linecap="round"/></svg>`,
 s3:`<svg viewBox="0 0 160 96" width="180" aria-label="模拟录音波形"><rect x="3" y="7" width="154" height="82" rx="10" fill="#1d2630"/><circle cx="19" cy="22" r="5" fill="#fc5a55"/><text x="31" y="26" fill="white" font-family="monospace" font-size="11">REC　00:08</text>${[9,19,7,12,23,39,29,16,24,30,9,6,14,19,8,25,37,22,14,30,8,18].map((h,i)=>`<rect x="${15+i*6}" y="${55-h/2}" width="3" height="${h}" rx="1.5" fill="#ffcf32"/>`).join('')}</svg>`}
 return content[k]
}
function demo(k){
 const settings={
  c3:['按下按钮','GPIO6 处于高电平，小猫每 3 秒眨眼。'],
  esp32:['点亮 LED','GPIO23 输出低电平，灯灭。'],
  s3:['演示录音流程','使用模拟数据，无需麦克风权限。']
 }[k]
 if(!settings)return ''
 return `<div class="demo">${sample(k)}<div><b>效果模拟</b><p id="feedback" aria-live="polite">${settings[1]}</p><button class="btn" data-act="demo" data-v="${k}">${settings[0]}</button></div></div>`
}
let demoTimer
function interact(k,btn){
 const node=$('.demo'),msg=$('#feedback')
 clearTimeout(demoTimer)
 if(k==='esp32'){
  const lit=node.classList.toggle('on')
  msg.textContent=lit?'GPIO23 输出高电平，电流经过限流电阻和 LED。':'GPIO23 输出低电平，灯灭。'
  btn.textContent=lit?'熄灭 LED':'点亮 LED'
 }else if(k==='c3'){
  node.classList.add('on');msg.textContent='GPIO6 短暂接地，松开后保持笑脸 2 秒。'
  demoTimer=setTimeout(()=>{node.classList.remove('on');msg.textContent='GPIO6 恢复高电平，小猫继续眨眼。'},2000)
 }else{
  btn.disabled=true
  const steps=['长按授权，蓝灯亮。电脑发出一次请求。','红灯亮，麦克风采集 8 秒。','电脑收到 256000 字节 PCM，写入 WAV。','启用云端后生成笔记。例如，周五 15:00 给花浇水。']
  let i=0
  if(!node.querySelector('.flowDots'))msg.insertAdjacentHTML('afterend','<div class="flowDots" aria-hidden="true"><i></i><i></i><i></i><i></i></div>')
  function next(){
   node.classList.toggle('recording',i===1)
   node.querySelector('circle').setAttribute('fill',['#70bcff','#ff6750','#ffca37','#6bddb8'][i])
   node.querySelector('text').textContent=['READY','REC　00:08','WAV　256 KB','AI　TEXT'][i]
   node.querySelectorAll('.flowDots i').forEach((el,n)=>el.classList.toggle('lit',n<=i))
   msg.textContent=steps[i++]
   if(i<steps.length)demoTimer=setTimeout(next,2600)
   else btn.disabled=false
  }
  next()
 }
}
