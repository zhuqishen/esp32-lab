// Served entirely from the board. No external resources or configurable destinations.
window.coexistMonitor = {
  name: 'monitor.h',
  code: String.raw`#pragma once
#include <Arduino.h>
const char MONITOR_HTML[] PROGMEM = R"MONITOR(<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,">
<title>Wi-Fi 心跳实测 · ESP32 Lab</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:dark;--ink:#f2f5fa;--dim:#aab8ca;--line:#2c3744;--mint:#83ebd5;--gold:#ffcc59;--red:#ff9289;--violet:#b9acff}
body{margin:0;background:#0b0e13;color:var(--ink);font:15px/1.58 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
main{width:min(94%,670px);margin:0 auto;padding:22px 0 32px}
header,footer,.line,.buttons{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}
header{color:var(--dim);font-weight:600;font-size:13px;letter-spacing:.04em}
header strong{display:flex;align-items:center;gap:8px;color:var(--ink);font-size:15px}
header svg{width:25px;height:25px}
h1,h2,p{margin:0}
h1{font-size:clamp(23px,6.8vw,32px);line-height:1.3;letter-spacing:-.02em;margin:20px 0 4px}
h2{font-size:16px;letter-spacing:.02em}
p,small,footer,summary{color:var(--dim)}
#live{display:flex;gap:8px;align-items:center;font-weight:600}
#live::before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor;box-shadow:0 0 12px currentColor}
#live[data-state="ok"]{color:var(--mint)}
#live[data-state="timeout"]{color:var(--gold)}
#live[data-state="error"]{color:var(--red)}
#group{font-weight:650;color:var(--mint)}
#group[data-mode="C"]{color:var(--violet)}
#tag{font:600 14px/1.4 ui-monospace,monospace}
section{margin-top:16px;padding:clamp(14px,4vw,22px);border:1px solid var(--line);border-radius:18px;background:#131a23}
#run{background:linear-gradient(140deg,#15232a,#121923 63%)}
#run .line{font-size:14px;color:var(--dim)}
#fraction{font-size:14px;color:var(--ink)}
#progress{height:4px;background:#35434d;border-radius:6px;margin:11px 0 17px;overflow:hidden}
#fill{display:block;height:100%;background:var(--mint);width:0}
dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:13px 24px}
dt{color:var(--dim);font-size:14px}
dd{margin:0;display:flex;align-items:baseline;gap:6px;line-height:1.22;color:var(--dim);font-size:14px}
dd b{font-size:clamp(27px,7.2vw,37px);font-weight:650;letter-spacing:-.04em;color:var(--ink)}
dd .small{font-size:24px}
#timeouts{color:var(--gold)}
#errors{color:var(--red)}
#chart{margin:20px 0 4px;display:grid;grid-template-columns:repeat(30,1fr);height:73px;gap:clamp(2px,.8vw,5px);align-items:end;background:repeating-linear-gradient(to top,transparent 0 23px,#ffffff14 23px 24px);border-bottom:1px solid #506579}
#chart i{border-radius:3px 3px 0 0;background:var(--mint);height:3px;min-height:3px}
#chart .empty{background:var(--line)}
#chart .timeout,#chart .error{height:100%;background:repeating-linear-gradient(-45deg,var(--gold) 0 3px,transparent 3px 6px)}
#chart .error{background:repeating-linear-gradient(45deg,var(--red) 0 3px,transparent 3px 6px)}
#run .legend{font-size:12px}
#event{font-size:13px;padding-top:11px}
#note{margin:12px 0 0;color:var(--dim);font-size:14px;overflow-wrap:anywhere}
#note[data-warn="1"]{color:#ffd888}
#counts{margin-top:14px;padding:10px 0 0;border-top:1px solid var(--line);color:var(--dim);font-size:13px}
.buttons{margin-top:14px;display:grid;grid-template-columns:1fr 1fr}
button,textarea{font:inherit;color:inherit}
button{padding:10px 7px;border-radius:10px;border:1px solid #3c495b;background:#202b3b;font-size:15px;font-weight:650;cursor:pointer;min-height:45px}
button:active{transform:translateY(1px)}
button:disabled{opacity:.45;cursor:default}
button:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid var(--mint);outline-offset:3px}
#toggle{background:var(--gold);color:#13171c;border-color:transparent}
#save p{margin-top:7px;font-size:14px}
textarea{width:100%;height:150px;border:1px solid #3a5061;padding:10px;margin-top:10px;border-radius:9px;background:#0a111a;color:#cdebe7;font:13px/1.5 ui-monospace,monospace;resize:vertical;white-space:pre;overflow:auto}
details{margin:18px 2px 12px;font-size:14px}
summary{cursor:pointer;font-weight:650}
details p{margin-top:8px}
footer{font-size:12px;margin:20px 0}
@media(max-width:355px){main{width:95%}section{padding:12px}dl{column-gap:12px}dt,button{font-size:13px}}
</style>
</head>
<body>
<main>
<header>
<strong><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="9" fill="#ffcc59"/><path d="M5 16h6l3-8 4 16 3-8h6" fill="none" stroke="#161d26" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>ESP32 Lab</strong>
<span id="tag">板号 —</span>
</header>
<h1>Wi-Fi 心跳实测</h1>
<div class="line"><span id="group">等待开发板响应</span><span id="live">准备中</span></div>
<section id="run">
<div class="line"><h2>最近 30 次请求</h2><b id="fraction">0 / 30</b></div>
<div id="progress"><span id="fill"></span></div>
<dl>
<div><dt>响应中位数</dt><dd><b id="med">—</b>ms</dd></div>
<div><dt>P95 响应时间</dt><dd><b id="p95">—</b>ms</dd></div>
<div><dt>超时 ≥ 900 ms</dt><dd><b class="small" id="timeouts">—</b>次</dd></div>
<div><dt>其他错误</dt><dd><b class="small" id="errors">—</b>次</dd></div>
</dl>
<div id="chart" role="img" aria-label="等待本轮数据"></div>
<div class="line legend"><span id="scale">成功耗时 · 毫秒</span><span>从左到右 · 新样本在右</span></div>
<p id="event">每秒向当前开发板发送一次请求。</p>
<div id="counts">首个有效响应到达后开始计数。</div>
<p id="note">请保持页面在前台，只打开一个实测页。</p>
<div class="buttons"><button id="toggle">暂停采样</button><button id="restart">重新开始</button></div>
</section>
<p id="status" role="status" style="margin:12px 3px 0;font-size:14px">可以并排打开 BLE 页和本页。隐藏本页会重置本轮，切换标签前请先暂停。</p>
<section id="save">
<h2>带回实验室</h2>
<p>完整 30 次后可导出。复制或下载会暂停采样，请分别保留 W 组和 C 组的结果。</p>
<div class="buttons"><button id="copy" disabled>复制 CSV</button><button id="download" disabled>下载 CSV</button></div>
<p id="copytip" role="status"></p>
<textarea id="csv" aria-label="本轮 CSV 原始数据" readonly hidden spellcheck="false" wrap="off"></textarea>
</section>
<details><summary>读数和记录规则</summary>
<p>每次只向这块板的 /sample 发起一个 GET。上一次结束后，距上次开始至少 1 秒才会再发。本轮从首个有效响应算起，满 30 次后每次替换最早一条。</p>
<p>青色柱表示收到完整响应的耗时，柱高随本轮最大值缩放。黄色斜纹为超时，红色斜纹为网络、HTTP 或数据错误。中位数和 P95 只用成功数据，偶数中位数取中间两数的平均值。P95 取从小到大第 ⌈成功数 × 0.95⌉ 项。</p>
<p>板端计数从 65535 回到 0。BLE 记录开发板尝试发送通知的次数，不能证明接收端收到。此处测量浏览器到板子的 HTTP 往返，包含排队与处理时间，超时也不能直接当作无线丢包。</p>
<p>C 组要求第 1 次和第 30 次均成功。按每秒一次检查相邻成功记录间的 BLE 计数增量，允许比请求序号差多或少 1 次。全程应增加 28～30 次。无法确认连续发送时仍可导出原始记录用于排查。</p>
<p>在同一台电脑、同一块板和同一局域网下分别做两组。C 组先让另一台设备订阅 BLE 通知，再开始本页采样。保持设备位置与供电不变。</p>
</details>
<footer><span>USB 供电 · ESP32-S3</span><span>数据仅保留在本页内存</span></footer>
</main>
<script>
(function(){
'use strict';
const el = id => document.getElementById(id);
const put = (id, text) => { el(id).textContent = text; };
const PERIOD = 1000, DEADLINE = 900, MAX_GAP = 1500, LIMIT = 30;
const header = 'tag,mode,index,result,ms,ble,count';
const rows = [];
let batch = null, lastGood = null, sinceGood = 0;
let paused = false, suspended = false, generation = 0;
let pending = null, wake = null, lastStart = null, lastWall = null;
let exportCount = 0;
const bars = Array.from({length:LIMIT}, () => {
  const b = document.createElement('i');
  el('chart').appendChild(b);
  return b;
});
const diff = (a,b) => (b-a+65536)%65536;
const is16 = v => Number.isInteger(v) && v>=0 && v<=65535;
function valid(o) {
  return o && (o.mode==='W' || o.mode==='C') && typeof o.tag==='string' &&
         /^[0-9A-F]{4}$/.test(o.tag) && is16(o.ble) && is16(o.count);
}
function metrics(list) {
  const times = list.filter(r => r.result==='ok').map(r => r.ms).sort((a,b)=>a-b);
  const n = times.length, m = Math.floor(n/2);
  const timeouts = list.filter(r => r.result==='timeout').length;
  return {
    n, timeouts, errors:list.length-n-timeouts,
    med:n ? (n%2 ? times[m] : (times[m-1]+times[m])/2) : '—',
    p95:n ? times[Math.ceil(n*.95)-1] : '—',
    max:n ? times[n-1] : 0
  };
}
function assess(list, mode) {
  if (!list.length) return [false,'首个成功响应后开始一轮。请保持页面在前台，只开一个实测页。'];
  const complete = list.length===LIMIT;
  const good = list.map((r,i)=>({r,i})).filter(x=>x.r.result==='ok');
  if (!good.length) return [true,'这 30 次均未成功，无法核验板号及计数。请检查连接后重测。'];
  if (mode==='C') {
    const first = good[0], last = good[good.length-1];
    if (good.length<2) return [complete,'C 组需先订阅通知，等待更多成功响应以核验 BLE 计数。'];
    const growth = diff(first.r.ble,last.r.ble);
    if (!growth && last.i-first.i>=2)
      return [true,'BLE 发送数未增长，不能比较。请在接收端订阅通知后重新开始。'];
    if (complete && (first.i!==0 || last.i!==LIMIT-1))
      return [true,'首尾请求有失败，无法确认 BLE 全程运行。本轮仅供排查，请继续采集。'];
    for (let j=1;j<good.length;j++) {
      const a = good[j-1], b = good[j];
      if (Math.abs(diff(a.r.ble,b.r.ble)-(b.i-a.i))>1 ||
          Math.abs(growth-(last.i-first.i))>1)
        return [true,'BLE 发送节奏异常，无法确认全程共存。保留原始记录，重新订阅后再测。'];
    }
    if (complete) return [false,'BLE 发送计数增长 '+growth+'，与每秒一次相符。请另核对接收端是否全程订阅。'];
    return [false,'C 组正在采集，请让接收端保持 BLE 订阅。'];
  }
  return [false,complete?'W 组已满 30 次，可暂停核对并导出。':'W 组仅测 Wi-Fi，保持页面在前台。'];
}
function csvText() {
  if (!batch || rows.length!==LIMIT) return '';
  return [header].concat(rows.map((r,i)=>[
    batch.tag,batch.mode,i+1,r.result,
    r.result==='ok'?r.ms:'',r.result==='ok'?r.ble:'',r.result==='ok'?r.count:''
  ].join(','))).join('\n');
}
function render() {
  const size = rows.length, m = metrics(rows);
  put('tag',batch?'板号 '+batch.tag:'板号 —');
  put('group',batch?(batch.mode==='C'?'C 组 · Wi-Fi 与 BLE 共存':'W 组 · 仅 Wi-Fi'):'等待开发板响应');
  el('group').dataset.mode = batch?batch.mode:'';
  put('fraction',size+' / '+LIMIT);
  el('fill').style.width = (100*size/LIMIT)+'%';
  put('med',m.med);
  put('p95',m.p95);
  put('timeouts',size?m.timeouts:'—');
  put('errors',size?m.errors:'—');
  put('scale',m.n?'最大 '+m.max+' ms':'暂无成功响应');
  el('chart').setAttribute('aria-label','当前 '+size+' 次，成功 '+m.n+' 次，超时 '+m.timeouts+' 次，其他错误 '+m.errors+' 次');
  bars.forEach((bar,i)=>{
    const r = rows[i];
    bar.className = r ? r.result : 'empty';
    bar.style.height = r && r.result==='ok' ? (100*r.ms/Math.max(1,m.max))+'%' : '';
    bar.title = r ? '第 '+(i+1)+' 次 · '+(r.result==='ok'?r.ms+' ms':r.result==='timeout'?'超时':'其他错误') : '';
  });
  put('counts',lastGood ? '成功 '+m.n+' / '+size+'  ·  最近成功时板端收到 '+lastGood.count+'  ·  BLE 已尝试 '+lastGood.ble : '首个有效响应到达后开始计数。');
  const [warn,info] = assess(rows,batch && batch.mode);
  put('note',info);
  el('note').dataset.warn = warn?'1':'0';
  el('toggle').textContent = paused?'继续采样':'暂停采样';
  el('copy').disabled = el('download').disabled = size!==LIMIT;
  if (paused && size===LIMIT) {
    el('csv').value = csvText();
    el('csv').hidden = false;
  } else {
    el('csv').value = '';
    el('csv').hidden = true;
  }
}
function live(label,state) {
  put('live',label);
  el('live').dataset.state = state||'';
}
function clearBatch(reason) {
  rows.length = 0;
  batch = null;
  lastGood = null;
  sinceGood = 0;
  put('status',reason);
  put('event','等待本轮首个成功响应。');
  put('copytip','');
  render();
}
function record(row) {
  if (row.result==='ok') {
    if (batch && (batch.tag!==row.tag || batch.mode!==row.mode)) {
      clearBatch('板号或模式改变，已从新板号和模式开始采集。');
    } else if (lastGood) {
      const step = diff(lastGood.count,row.count);
      if (step===0 || step>sinceGood+1)
        clearBatch('板端请求数异常，已重新计数。请检查是否重启开发板或打开了多个实测页。');
    }
    if (!batch) batch = {tag:row.tag,mode:row.mode};
    lastGood = row;
    sinceGood = 0;
    live('采样中','ok');
    put('event','最近一次成功，耗时 '+row.ms+' ms。');
  } else {
    if (batch) sinceGood++;
    const label = row.result==='timeout'?'请求超时':'请求失败';
    live(label,row.result);
    put('event',batch?'最近一次'+label+'，已记入本轮。':'尚未开始计数。'+label+'，请检查板子与当前局域网。');
  }
  if (batch) {
    rows.push(row);
    if (rows.length>LIMIT) rows.shift();
  }
  render();
}
function foreground() {
  return !document.hidden;
}
function cancelCurrent() {
  generation++;
  clearTimeout(wake);
  wake = null;
  if (pending) pending.abort();
}
function background() {
  if (paused || suspended) return;
  suspended = true;
  cancelCurrent();
  clearBatch('已离开前台，本轮已重置。回到前台后自动开始新一轮。');
  live('等待前台');
}
function foregroundAgain() {
  if (paused || !suspended || !foreground()) return;
  suspended = false;
  put('status','已回前台，正在重新计数。请保持本页可见。');
  live('准备中');
  schedule();
}
function pause() {
  paused = true;
  cancelCurrent();
  live('已暂停');
  put('status','已暂停并保留当前结果。继续采样会从新一轮开始。');
  render();
}
function restart() {
  cancelCurrent();
  paused = false;
  suspended = false;
  clearBatch('已重新开始。请保持前台，导出后再切换窗口。');
  live('准备中');
  schedule();
}
function schedule() {
  if (paused || suspended || pending || wake!==null) return;
  if (!foreground()) { background(); return; }
  const remaining = lastStart===null ? 0 : Math.max(0,Math.ceil(PERIOD-(performance.now()-lastStart)));
  wake = setTimeout(sample,remaining);
}
async function sample() {
  wake = null;
  if (paused || suspended || pending) return;
  if (!foreground()) { background(); return; }
  const start = performance.now(), wall = Date.now();
  if (lastStart!==null && start-lastStart<PERIOD) { schedule(); return; }
  if (lastStart!==null && (start-lastStart>MAX_GAP || wall-lastWall>MAX_GAP) && batch)
    clearBatch('采样间隔超过 1.5 秒，已重置。请关闭省电限制并保持前台。');
  lastStart = start;
  lastWall = wall;
  const key = generation;
  const controller = new AbortController();
  pending = controller;
  let expired = false;
  const deadline = setTimeout(()=>{ expired = true; controller.abort(); },DEADLINE);
  let data = null;
  try {
    const response = await fetch('/sample',{
      method:'GET',mode:'same-origin',redirect:'error',credentials:'omit',
      cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal
    });
    if (response.ok) data = await response.json();
    else controller.abort();
  } catch (_) {
    // Only the local deadline counts as a timeout. Other failures remain separate.
  } finally {
    clearTimeout(deadline);
    pending = null;
  }
  const elapsed = performance.now()-start;
  if (key===generation && !paused && !suspended) {
    if (!foreground()) background();
    else if (elapsed>MAX_GAP || Date.now()-wall>MAX_GAP) {
      clearBatch('页面出现较长停顿，当前请求已丢弃。请保持前台等待新一轮。');
      live('准备中');
    } else if (expired || elapsed>=DEADLINE) record({result:'timeout'});
    else if (!valid(data)) record({result:'error'});
    else record({result:'ok',ms:Math.floor(elapsed),tag:data.tag,mode:data.mode,ble:data.ble,count:data.count});
  }
  schedule();
}
function freeze() {
  if (rows.length!==LIMIT) return false;
  if (!paused) pause();
  return true;
}
function selectCSV() {
  const area = el('csv');
  area.focus();
  area.select();
  area.setSelectionRange(0,area.value.length);
}
el('copy').onclick = ()=>{
  if (!freeze()) return;
  selectCSV();
  let done = false;
  try { done = document.execCommand('copy'); } catch (_) {}
  put('copytip',done?'已复制 30 条记录和表头。':'已选中下方 CSV。请按 Ctrl+C、⌘C 或长按文本选择复制。');
};
el('download').onclick = ()=>{
  if (!freeze()) return;
  try {
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([csvText()],{type:'text/csv;charset=utf-8'}));
    link.href = url;
    link.download = 'ESP32-'+batch.tag+'-'+batch.mode+'-'+(++exportCount)+'.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
    put('copytip','已请求保存 CSV。如果浏览器未下载，可复制下方文本。');
  } catch (_) {
    selectCSV();
    put('copytip','此浏览器不支持下载，请手动复制下方文本。');
  }
};
el('toggle').onclick = ()=>paused?restart():pause();
el('restart').onclick = restart;
if (!window.fetch || !window.AbortController || !window.performance) {
  live('不支持采样','error');
  put('status','请改用支持请求超时控制的现代浏览器。');
  el('toggle').disabled = el('restart').disabled = true;
} else {
  document.addEventListener('visibilitychange',()=>document.hidden?background():foregroundAgain());
  window.addEventListener('pagehide',background);
  window.addEventListener('pageshow',foregroundAgain);
  render();
  schedule();
}
})();
</script>
</body>
</html>)MONITOR";
`
};
