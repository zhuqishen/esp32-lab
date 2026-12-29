(() => {
  'use strict';
  const list = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const button = (key, text, label, cls='') =>
    `<button type="button" data-ml="${key}" aria-label="${label}" class="${cls}" title="${label}">${text}</button>`;
  const svg = (w,h,content,cls='') =>
    `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${content}</svg>`;
  const icon = d => svg(24,24,`<path d="${d}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,'mLab-icon');
  const colors = ['#ff876e','#ffbb5c','#ffe676','#74efb6','#b8a0ff'];
  function fruit(i) {
    const shape = [
      '<path d="M32 18C15 8 4 24 10 41Q16 59 26 55Q32 53 38 55Q49 59 55 39C60 25 51 8 32 18Z"/>',
      '<circle cx="32" cy="35" r="22"/><path d="M27 14Q32 8 37 14L32 18Z"/>',
      '<g transform="rotate(35 32 32)"><path d="M9 27Q11 21 16 22C21 7 49 9 51 25Q60 27 55 36Q53 41 49 40C44 56 15 55 13 39Q5 38 9 27Z"/></g>',
      '<path d="M32 12C23 12 23 23 16 29Q4 43 14 52Q20 58 32 58Q53 58 53 42C53 31 42 30 40 20Q38 12 32 12Z"/>',
      '<g stroke="#35275a" stroke-width="1.6"><circle cx="32" cy="48" r="10"/><circle cx="23" cy="35" r="10"/><circle cx="41" cy="35" r="10"/><circle cx="16" cy="21" r="10"/><circle cx="48" cy="21" r="10"/><circle cx="32" cy="21" r="11"/></g>'
    ][i];
    const stem = i === 2 ? '' : '<path d="M32 19Q34 10 30 4" fill="none" stroke="#e4a477" stroke-width="3.3" stroke-linecap="round"/><path d="M33 12Q37 2 48 4Q44 14 33 12" fill="#87ee96"/>';
    return svg(64,64,stem+'<g fill="'+colors[i]+'">'+shape+'</g>' +
      (i===4 ? '<path d="M13 18l2-1M29 17l2-1M20 33l2-1M38 33l2-1M30 47l2-1"/>' :
      '<path d="M18 31q0-6 6-8"/>').replace('<path ','<path stroke="#fff" opacity=".67" stroke-width="4" fill="none" stroke-linecap="round" ') +
      (i===4?'':'<path d="M15 44Q35 59 50 36Q45 51 36 52Q19 54 15 44" opacity=".11" fill="#382039"/>'),'mLab-fruit');
  }

  window.musicLab = function(id, host, report = () => {}) {
    const root = document.createElement('div');
    root.className = 'mLab mLab-' + id;
    host.replaceChildren(root);
    const $ = s => root.querySelector(s);
    const all = s => Array.from(root.querySelectorAll(s));
    const controls = () => all('[data-ml]');
    const timers = new Set(), off = [];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const later = (fn, ms) => {
      const t = setTimeout(() => {timers.delete(t); fn();}, ms);
      timers.add(t);
      return t;
    };
    const cancel = t => {clearTimeout(t); timers.delete(t);};
    const on = (el, event, fn, options) => {
      el.addEventListener(event, fn, options);
      off.push(() => el.removeEventListener(event, fn, options));
    };
    const click = fn => on(root, 'click', e => {
      const b = e.target.closest('[data-ml]');
      if (b && root.contains(b)) fn(b.dataset.ml, b, e);
    });
    const keys = fn => on(document, 'keydown', e => {
      if (e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (!root.contains(e.target) && e.target !== document.body && e.target !== host) return;
      let r = root.getBoundingClientRect();
      if (r.bottom < 50 || r.top > innerHeight - 50 || !r.width) return;
      if (fn(e.key, e.repeat)) e.preventDefault();
    });
    const glow = b => {
      b.classList.add('mLab-hit');
      later(() => b.classList.remove('mLab-hit'), 130);
    };
    if (id === 'beat') {
      const hz = [262,294,330,392,440], names = ['Do','Re','Mi','Sol','La'];
      const song = [0,0,3,3,4,4,3];
      const wave = i => 'M'+list(161,x => {
        const level = i<0 ? .15 : 1;
        const h = Math.sin(x*(i<0 ? .19 : hz[i]/1000)) * Math.sin(Math.PI*x/160) * 15 * level;
        return `${x*1.5},${(18-h).toFixed(1)} `;
      });
      root.innerHTML = `<div class="mLab-meter"><strong>♪</strong>
      ${svg(240,36,'<path d="M0 18H240" stroke="#597080" stroke-dasharray="2 4"/><path class="mLab-wave" fill="none" stroke="#55e4ce" stroke-width="2" d="'+wave(-1)+'"/>')}
      <span>— Hz</span></div><div class="mLab-keys">${list(5,i =>
        button(i,fruit(i)+`<b>${names[i]}</b><span>${i+1}</span>`,`第 ${i+1} 键 ${names[i]}，${hz[i]} 赫兹`,'mLab-key')
      )}</div><div class="mLab-row"><span>小星星　${song.map(i=>i+1).join(' ')}</span>${button('song','▷ 示范','播放或停止小星星','mLab-song')}</div>`;
      const pads = all('.mLab-key');
      pads.forEach((b,i) => b.style.setProperty('--note',colors[i]));
      let audio, oscillator, amp, next, release, running = false;
      function silence() {
        if (!oscillator) return;
        const now = audio.currentTime;
        amp.gain.cancelScheduledValues(now);
        amp.gain.setTargetAtTime(.0001, now, .008);
        oscillator.stop(now+.04);
        oscillator = null;
      }
      function play(i, duration=350) {
        cancel(release);
        silence();
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (Audio) {
          try {
            if (!audio) audio = new Audio();
            if (audio.state === 'suspended') audio.resume().catch(()=>{});
            oscillator = audio.createOscillator();
            amp = audio.createGain();
            oscillator.type = 'triangle';
            oscillator.frequency.value = hz[i];
            const now = audio.currentTime;
            amp.gain.setValueAtTime(0, now);
            amp.gain.linearRampToValueAtTime(.11, now+.012);
            amp.gain.exponentialRampToValueAtTime(.035, now+duration/1000);
            oscillator.connect(amp);
            amp.connect(audio.destination);
            oscillator.start();
          } catch { oscillator = null; }
        }
        pads.forEach((b,n) => b.classList.toggle('mLab-hit',n===i));
        $('.mLab-meter strong').textContent = names[i];
        $('.mLab-meter span').textContent = hz[i] + ' Hz';
        $('.mLab-wave').setAttribute('stroke', colors[i]);
        $('.mLab-wave').setAttribute('d', wave(i));
        report(`第 ${i+1} 键 · GPIO${[32,33,27,14,13][i]} → ${names[i]} ${hz[i]} Hz${oscillator?'':'（仅图示）'}`);
        release = later(() => {
          silence();
          pads[i].classList.remove('mLab-hit');
          $('.mLab-wave').setAttribute('d',wave(-1));
        }, duration);
      }
      function stop() {
        running = false;
        cancel(next);
        cancel(release);
        silence();
        pads.forEach(b => b.classList.remove('mLab-hit'));
        $('.mLab-song').textContent = '▷ 示范';
        $('.mLab-wave').setAttribute('d',wave(-1));
      }
      function demo(n) {
        if (n===song.length) { stop(); report('试着按 1 1 4 4 5 5 4 弹一次。'); return; }
        play(song[n], n===6 ? 640 : 275);
        next = later(() => demo(n+1), n===6 ? 730 : 365);
      }
      click(k => {
        if (k !== 'song') { stop(); play(Number(k)); }
        else if (running) { stop(); report('示范已停止，点击水果可弹奏。'); }
        else { running = true; $('.mLab-song').textContent = '□ 停止'; demo(0); }
      });
      keys((key,repeat) => {
        if (!/^[1-5]$/.test(key)) return;
        if (!repeat) pads[Number(key)-1].click();
        return true;
      });
      off.push(() => {silence(); if (audio) audio.close().catch(()=>{});});
      report('点击水果，或用数字键 1～5 演奏。');
    }
    if (id === 'maze') {
      const map = [
        '################','#...#......#...#','###.#.####.#.#.#','#...#....#...#.#',
        '#.#####.######.#','#.....#....#...#','#.###...##...#.#','################'
      ];
      const dirs = {Left:[-1,0,180,'左'],Up:[0,-1,-90,'上'],Down:[0,1,90,'下'],Right:[1,0,0,'右']};
      const cell = (x,y) => {
        if (map[y][x]!== '#') return `<circle cx="${x*20+10}" cy="${y*20+10}" r="1.5" fill="#364e5e"/>`;
        return `<rect x="${x*20+1}" y="${y*20+1}" width="18" height="18" fill="#294757" rx="3" stroke="#3e6376"/>
        <path d="M${x*20+4} ${y*20+3}h12" stroke="#527484"/>`;
      };
      const maze = list(8,y => list(16,x => cell(x,y))) +
        '<rect x="283" y="123" width="14" height="14" rx="3" fill="none" stroke="#55e4ce" stroke-width="2.5"/>' +
        '<path class="mLab-trace" fill="none" stroke="#ffcf45" opacity=".42" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'+
        '<g class="mLab-ball"><circle r="7" fill="#ffcf45"/><circle cx="-2" cy="-2" r="2.5" fill="#fff1b7"/></g>';
      root.innerHTML = `<div class="mLab-row"><span>小球 → 方框</span><b>0 步</b></div>
        ${svg(320,160,maze,'mLab-screen')}<div class="mLab-controls">
        ${Object.entries(dirs).map(([k,[,,turn,zh]]) => button(k,
          svg(24,24,`<path d="M4 12h16m-7-7 7 7-7 7" transform="rotate(${turn} 12 12)" stroke="currentColor" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`,'mLab-icon'),'向'+zh)).join('')}
        ${button('reset',icon('M4 4v6h6M5 10a8 8 0 1 1 1 7'),'回到起点')}</div>`;
      let x, y, steps, finished, restart, trace, repeat;
      const paint = () => {
        $('.mLab-ball').style.transform = `translate(${x*20+10}px,${y*20+10}px)`;
        $('.mLab-trace').setAttribute('d','M'+trace.join(' '));
        $('.mLab-row b').textContent = (finished?'过关 · ':'')+steps+' 步';
      };
      function reset() {
        cancel(restart);
        x = y = 1;
        steps = 0; finished = false; trace = ['30,30'];
        paint();
        report('点箭头或按方向键，把球送到右下方框。');
      }
      function move(k) {
        if (k==='reset') { reset(); return; }
        if (finished) return;
        const [dx,dy,,name] = dirs[k];
        const nx = x + dx, ny = y + dy;
        glow($('[data-ml="'+k+'"]'));
        if (map[ny][nx] === '#') {
          glow($('.mLab-screen'));
          report('前面是墙，换个方向试试。');
          return;
        }
        x = nx; y = ny; steps++;
        trace.push((x*20+10)+','+(y*20+10));
        if (trace.length > 12) trace.shift();
        finished = x===14 && y===6;
        paint();
        if (finished) {
          report('过关！共走 '+steps+' 步，最短路线为 26 步。');
          cancel(repeat);
          restart = later(reset,2000);
        } else report('向'+name+'倾斜，球移到 ('+x+', '+y+')。');
      }
      let held = false;
      const endHold = () => { held = false; cancel(repeat); };
      on(root,'pointerdown', e => {
        const b = e.target.closest('[data-ml]');
        if (!b || b.dataset.ml==='reset' || e.button!==0 || !e.isPrimary) return;
        b.setPointerCapture(e.pointerId);
        endHold();
        held = true;
        move(b.dataset.ml);
        const again = () => {
          if (!held || finished) return;
          move(b.dataset.ml);
          repeat = later(again,170);
        };
        repeat = later(again,350);
      });
      for (const ev of ['pointerup','pointercancel','lostpointercapture']) on(root,ev,endHold);
      on(window,'blur',endHold);
      click((k,b,e) => { if (!e.detail || k==='reset') move(k); });
      let last = 0;
      keys((key,repeatKey) => {
        const k = key.slice(5);
        if (!key.startsWith('Arrow') || !dirs[k]) return;
        if (!repeatKey || performance.now()-last >= 160) { move(k); last = performance.now(); }
        return true;
      });
      reset();
    }

    if (id === 'focus') {
      const ticks = list(41,i => `<path d="M100 18v${i%5 ? 5:10}" transform="rotate(${i*6.5-130} 100 100)" stroke-width="${i%5?2:3}" stroke-linecap="round"/>`);
      root.innerHTML = `<div class="mLab-knob">
        ${svg(200,180,ticks,'mLab-ticks')}
        <button type="button" class="mLab-dial" data-ml="mute" aria-label="按下切换静音，上下拖动调节音量">
          <span></span><b></b><small></small>
        </button>
      </div>
      <div class="mLab-controls">
        ${button('less',icon('M5 12h14'),'音量减')}
        ${button('mute','静音','切换静音')}
        ${button('more',icon('M5 12h14M12 5v14'),'音量加')}
      </div>`;
      const dial = $('.mLab-dial'), ticksEls = all('.mLab-ticks path');
      let volume = 42, muted = false, origin, pointer = null, moved = false;
      const update = text => {
        ticksEls.forEach((p,i) => p.setAttribute('stroke',i<=volume*.4 && volume && !muted ? (i<32?'#55e4ce':'#ffcf45') : '#455c70'));
        $('.mLab-dial span').style.transform = `rotate(${2.6*volume-130}deg)`;
        $('.mLab-dial b').textContent = volume+'%';
        $('.mLab-dial small').textContent = muted ? '已静音' : '模拟音量';
        all('[data-ml="mute"]').forEach(b => b.setAttribute('aria-pressed',String(muted)));
        $('.mLab-controls [data-ml="mute"]').textContent = muted ? '取消静音':'静音';
        report(text);
      };
      function set(v) {
        volume = Math.max(0,Math.min(100,v));
        update('模拟音量 '+volume+'%'+(muted?' · 已静音':' · 不改变电脑设置'));
      }
      click((k,b,e) => {
        if (b===dial && moved && e.detail) { moved = false; return; }
        if (k==='mute') {
          muted = !muted;
          update(muted?'发送一次静音键，再按恢复。':'恢复到 '+volume+'% 的模拟音量。');
        } else set(volume+(k==='more'?2:-2));
      });
      on(dial,'pointerdown',e => {
        if (e.button!==0 || !e.isPrimary) return;
        pointer = e.pointerId;
        dial.setPointerCapture(pointer);
        moved = false;
        origin = [e.clientX,e.clientY,volume];
      });
      on(dial,'pointermove',e => {
        if (pointer!==e.pointerId) return;
        const dx=e.clientX-origin[0], dy=origin[1]-e.clientY;
        if (!moved && Math.hypot(dx,dy) < 5) return;
        moved = true;
        const n = Math.round((Math.abs(dx)>Math.abs(dy)?dx:dy)/3);
        set(origin[2]+2*n);
      });
      on(dial,'lostpointercapture',() => { pointer = null; });
      on(dial,'wheel',e => {
        if (e.ctrlKey || !e.deltaY) return;
        e.preventDefault();
        set(volume-2*Math.sign(e.deltaY));
      },{passive:false});
      keys(key => {
        if (!/^Arrow(Left|Down|Right|Up)$/.test(key)) return;
        set(volume+(/Up|Right/.test(key)?2:-2)); return true;
      });
      update('拖动或滚动旋钮调音量，点按切换静音。');
    }
    if (id === 'equalizer') {
      const labels = ['鼓点','440 Hz','1 kHz','3 kHz'];
      const centers = [-1,4,6,9];
      const bars = list(12,i => {
        const x = 9+27*i;
        return `<rect fill="#183142" x="${x}" y="11" width="20" height="105" rx="2"/>
        <rect class="mLab-level" x="${x}" y="116" width="20" height="0" fill="${i<4?'#55e4ce':i<8?'#8befb1':'#ffcf45'}" rx="1"/>
        <rect class="mLab-peak" x="${x}" width="20" height="2" fill="#fffddd" rx="1"/>`;
      });
      const mask = list(14,i=>`<path d="M6 ${116-i*8}h326" stroke="#101a29" stroke-width="2"/>`);
      const pause = icon('M8 5v14M16 5v14');
      root.innerHTML = `<div class="mLab-row"><span>低频</span><b>12 频带</b><span>高频</span></div>
        ${svg(336,128,bars+mask,'mLab-graph')}
        <div class="mLab-controls">${labels.map((s,i)=>button(i,s,'切换至'+s)).join('')}
        ${button('pause',pause,'暂停动画')}</div>`;
      const heights = all('.mLab-level'), caps = all('.mLab-peak');
      const peaks = Array(12).fill(0);
      let mode = 0, phase = 0, paused = reduced, timer;
      const draw = () => {
        const beat = Math.pow(1-((phase%10)/10),2);
        for (let i=0;i<12;i++) {
          const j = Math.abs(i-centers[mode]);
          const h = mode
            ? (j===0 ? 92 : j===1 ? 14 : 2) + 3*Math.sin(i*2+phase*.34)
            : 12+10*Math.sin(.41*phase+i*1.6)+beat*63/(1+i*.27)+15*(1+Math.cos(phase*.3-i*.85));
          const v = Math.max(3,Math.min(101,Math.round(h)));
          peaks[i] = Math.max(v,peaks[i]-3);
          heights[i].setAttribute('height', v);
          heights[i].setAttribute('y',116-v);
          caps[i].setAttribute('y',111-peaks[i]);
        }
        phase++;
        if (!paused) timer = later(draw,65);
      };
      const change = () => {
        cancel(timer);
        const pauseButton = $('[data-ml="pause"]');
        pauseButton.innerHTML = paused ? icon('M6 4l13 8-13 8Z') : pause;
        pauseButton.title = paused?'播放动画':'暂停动画';
        pauseButton.setAttribute('aria-label',pauseButton.title);
        controls().slice(0,4).forEach((b,i) => b.setAttribute('aria-pressed',String(i===mode)));
        const desc = mode ? labels[mode]+' 主峰在第 '+(centers[mode]+1)+' 根柱。':'鼓点带动低频柱，白线标记近期峰值。';
        report((paused?'已暂停 · ':'模拟 · ')+desc);
        if (!paused || phase===0) draw();
      };
      click(k => {
        if (k==='pause') paused=!paused;
        else { mode=Number(k); phase=0; peaks.fill(0); }
        change();
      });
      change();
    }
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
      off.forEach(unbind => unbind());
      root.remove();
    };
  };
})();
