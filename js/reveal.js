/**
 * Scroll Reveals & Self-Drawing Gold Frames
 * Sizing vector SVG path frames and observing intersections
 */

(function () {
  function createCornerBloom(posClass) {
    const NS = 'http://www.w3.org/2000/svg';
    const wrap = document.createElement('span');
    wrap.className = `card-bloom ${posClass}`;
    wrap.setAttribute('aria-hidden', 'true');

    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'card-bloom__svg');
    svg.setAttribute('viewBox', '0 0 280 210');
    svg.setAttribute('focusable', 'false');

    const add = (tag, attrs, parent = svg) => {
      const el = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      parent.appendChild(el);
      return el;
    };

    // Soft translucent watercolor rose glow behind the primary & secondary blooms
    add('circle', { class: 'cb-wash', cx: '34', cy: '34', r: '36' });
    add('circle', { class: 'cb-wash', cx: '118', cy: '20', r: '24' });
    add('circle', { class: 'cb-wash', cx: '20', cy: '112', r: '22' });

    // Rich overarching botanical stems hugging ~half of the top & side border
    add('path', { class: 'cb-stem', d: 'M32 32 C76 22, 146 18, 258 17' });
    add('path', { class: 'cb-stem', d: 'M32 32 C22 72, 18 122, 17 192' });
    add('path', { class: 'cb-stem cb-stem--sub', d: 'M86 22 C104 10, 124 6, 146 9' });
    add('path', { class: 'cb-stem cb-stem--sub', d: 'M162 18 C184 26, 208 25, 228 19' });
    add('path', { class: 'cb-stem cb-stem--sub', d: 'M218 17 C232 10, 246 8, 260 12' });
    add('path', { class: 'cb-stem cb-stem--sub', d: 'M22 78 C9 92, 6 108, 9 128' });
    add('path', { class: 'cb-stem cb-stem--sub', d: 'M18 134 C28 150, 27 166, 20 182' });

    // Veined watercolor rose leaves clustered richly along both branches
    const addLeaf = (x, y, rot, sc, delay) => {
      const posG = add('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${sc})` });
      const lg = add('g', { class: 'cb-leaf', style: `--d:${delay}s` }, posG);
      add('path', { class: 'cb-leaf__blade', d: 'M0 0 C5 -9, 18 -11, 26 -3 C19 6, 7 7, 0 0 Z' }, lg);
      add('path', { class: 'cb-leaf__vein', d: 'M1 0 C9 -2, 16 -3, 23 -3' }, lg);
    };
    addLeaf(56, 25, -44, 0.98, 0.12);
    addLeaf(66, 25, 26, 0.90, 0.16);
    addLeaf(98, 20, -34, 0.86, 0.20);
    addLeaf(138, 18, 24, 0.88, 0.24);
    addLeaf(162, 18, -36, 0.82, 0.28);
    addLeaf(206, 18, 20, 0.78, 0.34);
    addLeaf(234, 17, -26, 0.70, 0.38);
    addLeaf(25, 56, 134, 0.96, 0.14);
    addLeaf(22, 68, 38, 0.88, 0.18);
    addLeaf(19, 102, 136, 0.84, 0.24);
    addLeaf(18, 134, 34, 0.78, 0.30);
    addLeaf(17, 164, 128, 0.70, 0.36);

    // Painterly multi-layered English garden rose that unfolds petal-by-petal
    const addRose = (cx, cy, sc, baseDelay) => {
      const g = add('g', { transform: `translate(${cx} ${cy}) scale(${sc})` });
      const outer = add('g', { class: 'cb-ring cb-ring--outer', style: `--bd:${baseDelay}s` }, g);
      for (let a = 0; a < 7; a++) {
        add('path', {
          class: 'cb-petal cb-petal--outer',
          transform: `rotate(${(a * 51.4).toFixed(1)})`,
          d: 'M0 -3 C-10 -12, -11 -22, -3 -24 C0 -25, 4 -25, 7 -22 C11 -16, 8 -8, 0 -3 Z'
        }, outer);
        add('path', {
          class: 'cb-petal-vein',
          transform: `rotate(${(a * 51.4).toFixed(1)})`,
          d: 'M0 -5 Q-1 -13 -1 -19'
        }, outer);
      }
      const mid = add('g', { class: 'cb-ring cb-ring--mid', style: `--bd:${(baseDelay + 0.16).toFixed(2)}s` }, g);
      for (let a = 0; a < 6; a++) {
        add('path', {
          class: 'cb-petal cb-petal--mid',
          transform: `rotate(${a * 60 + 22})`,
          d: 'M0 -2 C-8 -9, -7 -17, -1 -18 C5 -19, 8 -12, 0 -2 Z'
        }, mid);
      }
      const inner = add('g', { class: 'cb-ring cb-ring--inner', style: `--bd:${(baseDelay + 0.32).toFixed(2)}s` }, g);
      for (let a = 0; a < 4; a++) {
        add('path', {
          class: 'cb-petal cb-petal--inner',
          transform: `rotate(${a * 90 + 14})`,
          d: 'M0 0 C-5 -6, -5 -11, 0 -11 C5 -11, 5 -6, 0 0 Z'
        }, inner);
      }
      const core = add('g', { class: 'cb-core', style: `--bd:${(baseDelay + 0.44).toFixed(2)}s` }, g);
      add('circle', { class: 'cb-core__heart', cx: '0', cy: '0', r: '3.4' }, core);
      add('circle', { class: 'cb-core__stamen', cx: '-2.2', cy: '-2.4', r: '0.9' }, core);
      add('circle', { class: 'cb-core__stamen', cx: '2.4', cy: '-1.8', r: '0.9' }, core);
      add('circle', { class: 'cb-core__stamen', cx: '0.4', cy: '2.6', r: '0.9' }, core);
    };

    // Main focal garden rose + rich trailing blossoms & opening buds along the border
    addRose(34, 34, 1.12, 0.14);
    addRose(88, 20, 0.62, 0.28);
    addRose(144, 18, 0.50, 0.40);
    addRose(196, 17, 0.38, 0.50);
    addRose(19, 92, 0.58, 0.32);
    addRose(17, 146, 0.42, 0.44);

    // Delicate filler rosebuds & tiny pearl blossom tips
    add('circle', { class: 'cb-bud', style: '--bd:.54s', cx: '234', cy: '17', r: '3.8' });
    add('circle', { class: 'cb-bud', style: '--bd:.58s', cx: '256', cy: '16', r: '2.6' });
    add('circle', { class: 'cb-bud', style: '--bd:.56s', cx: '17', cy: '182', r: '3.4' });
    add('circle', { class: 'cb-bud', style: '--bd:.60s', cx: '116', cy: '12', r: '2.5' });
    add('circle', { class: 'cb-bud', style: '--bd:.62s', cx: '11', cy: '118', r: '2.4' });

    wrap.appendChild(svg);
    return wrap;
  }

  function setupFrames() {
    const panels = Array.from(document.querySelectorAll('[data-frame]'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frames = panels.map((panel) => {
      if (!panel.querySelector('.card-bloom')) {
        panel.append(createCornerBloom('card-bloom--tl'), createCornerBloom('card-bloom--br'));
      }
      const svg = panel.querySelector('.frame');
      const paths = svg ? Array.from(svg.querySelectorAll('.frame__path')) : [];
      return svg && paths.length === 2 ? { panel, svg, paths, len: 1, progress: -1 } : null;
    }).filter(Boolean);

    function applyFrameProgress(f, rawP) {
      const p = Math.max(0, Math.min(1, rawP));
      const pOuter = Math.min(1, p * 1.12);
      const pInner = Math.max(0, Math.min(1, (p - 0.14) / 0.86));
      f.paths.forEach((path) => {
        path.style.strokeDashoffset = (f.len * (1 - pOuter)).toFixed(1);
      });
      f.panel.style.setProperty('--inner-p', pInner.toFixed(3));
      f.panel.classList.toggle('is-bloomed', p > 0.18);
      f.progress = p;
    }

    function sizeFrame(f) {
      const w = f.panel.clientWidth;
      const h = f.panel.clientHeight;
      if (!w || !h) return;

      const i = 1;
      const r = Math.max(0, Math.min(22 - i, w / 2 - i, h / 2 - i));
      const cx = w / 2;

      // Left half path: from top-center -> top-left corner -> bottom-left corner -> bottom-center
      const L = `M${cx} ${i} H${i + r} A${r} ${r} 0 0 0 ${i} ${i + r} V${h - i - r} A${r} ${r} 0 0 0 ${i + r} ${h - i} H${cx}`;
      // Right half path: from top-center -> top-right corner -> bottom-right corner -> bottom-center
      const R = `M${cx} ${i} H${w - i - r} A${r} ${r} 0 0 1 ${w - i} ${i + r} V${h - i - r} A${r} ${r} 0 0 1 ${w - i - r} ${h - i} H${cx}`;

      f.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      f.paths[0].setAttribute('d', L);
      f.paths[1].setAttribute('d', R);

      const len = (w - 2 * i) + (h - 2 * i) - 4 * r + Math.PI * r + 4;
      f.len = len;
      f.paths.forEach((p) => {
        p.style.strokeDasharray = `${len} ${len}`;
      });
      applyFrameProgress(f, reduced ? 1 : Math.max(0, f.progress));
    }

    const envShell = document.getElementById('envelope-stage');
    const envStage = envShell ? envShell.querySelector('.env-stage') : null;
    const calShell = document.getElementById('cal-shell');
    const calStage = calShell ? calShell.querySelector('.cal-stage') : null;

    function updateStoryScrollProgress(vh) {
      if (envShell && envStage) {
        let envP = 1;
        if (!reduced) {
          const rect = envShell.getBoundingClientRect();
          const maxScroll = Math.max(140, envShell.offsetHeight - envStage.offsetHeight);
          const start = vh * 0.25;
          envP = Math.max(0, Math.min(1, (start - rect.top) / (maxScroll + start * 0.6)));
        }
        envShell.style.setProperty('--env-p', envP.toFixed(3));
        if (envP >= 0.35) envShell.classList.add('is-couples-visible');
        else if (envP < 0.08) envShell.classList.remove('is-couples-visible');
      }

      if (calShell && calStage) {
        let p = 1;
        if (!reduced) {
          const rect = calShell.getBoundingClientRect();
          const maxScroll = Math.max(180, calShell.offsetHeight - calStage.offsetHeight);
          const start = vh * 0.18;
          p = Math.max(0, Math.min(1, (start - rect.top) / (maxScroll + start * 0.5)));
        }
        const novP = Math.max(0, Math.min(1, (p - 0.10) / 0.30));
        const decP = Math.max(0, Math.min(1, (p - 0.42) / 0.30));
        const heartP = Math.max(0, Math.min(1, (p - 0.74) / 0.22));
        calShell.style.setProperty('--nov-p', novP.toFixed(3));
        calShell.style.setProperty('--dec-p', decP.toFixed(3));
        calShell.style.setProperty('--heart-p', heartP.toFixed(3));
      }
    }

    function updateFramesOnScroll() {
      const vh = window.innerHeight || 800;
      const startY = vh * 0.92;
      const span = Math.max(220, vh * 0.56);
      frames.forEach((f) => {
        if (reduced) {
          applyFrameProgress(f, 1);
          return;
        }
        const rect = f.panel.getBoundingClientRect();
        const rawP = (startY - rect.top) / span;
        const clamped = Math.max(0, Math.min(1, rawP));
        if (Math.abs(clamped - f.progress) > 0.008) {
          applyFrameProgress(f, clamped);
        }
      });
      updateStoryScrollProgress(vh);
    }

    let frameRaf = 0;
    function scheduleFrameUpdate() {
      if (frameRaf) return;
      frameRaf = requestAnimationFrame(() => {
        frameRaf = 0;
        updateFramesOnScroll();
      });
    }

    frames.forEach(sizeFrame);
    updateFramesOnScroll();

    if (!reduced) {
      window.addEventListener('scroll', scheduleFrameUpdate, { passive: true });
      window.addEventListener('resize', scheduleFrameUpdate, { passive: true });
    }

    if ('ResizeObserver' in window) {
      const byPanel = new Map(frames.map(frame => [frame.panel, frame]));
      const resize = new ResizeObserver(entries => {
        for (const entry of entries) sizeFrame(byPanel.get(entry.target));
        scheduleFrameUpdate();
      });
      frames.forEach(frame => resize.observe(frame.panel));
    } else {
      window.addEventListener('resize', () => {
        frames.forEach(sizeFrame);
        scheduleFrameUpdate();
      }, { passive: true });
    }

    // Content Intersection Observer
    const targets = Array.from(document.querySelectorAll('[data-reveal]'));
    const reveal = (el) => el.classList.add('is-in');

    if (!('IntersectionObserver' in window)) {
      targets.forEach(reveal);
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          reveal(e.target);
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px 140px 0px', threshold: 0.01 });

    targets.forEach((t) => io.observe(t));
  }

  function setupPetals() {
    const details = document.getElementById('invitation-details');
    if (!details || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (details.querySelector('.petal-rain')) return;

    const field = document.createElement('div');
    field.className = 'petal-rain';
    field.setAttribute('aria-hidden', 'true');

    const count = 16;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      const w = 10 + (i % 4) * 2;
      p.style.setProperty('--px', `${(i * 37 + 5) % 96}%`);
      p.style.setProperty('--pw', `${w}px`);
      p.style.setProperty('--ph', `${Math.round(w * 1.42)}px`);
      p.style.setProperty('--pd', `${10.5 + (i % 5) * 1.6}s`);
      p.style.setProperty('--pdelay', `${-(i * 0.95).toFixed(2)}s`);
      p.style.setProperty('--psway', `${(i % 2 === 0 ? 1 : -1) * (28 + (i % 4) * 12)}px`);
      field.appendChild(p);
    }
    details.prepend(field);
  }

  function buildCalendarSheets() {
    const sheets = document.querySelectorAll('.cal-sheet[data-cal-year][data-cal-month]');
    if (!sheets.length) return;
    const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    sheets.forEach((sheet) => {
      const year = parseInt(sheet.dataset.calYear, 10);
      const month = parseInt(sheet.dataset.calMonth, 10);
      const targetDay = parseInt(sheet.dataset.calTarget || '0', 10);
      if (!year || !month) return;

      const first = new Date(year, month - 1, 1);
      const daysInMonth = new Date(year, month, 0).getDate();
      const leadBlanks = (first.getDay() + 6) % 7;

      const title = document.createElement('h3');
      title.className = 'cal-month';
      title.textContent = first.toLocaleString('en-US', { month: 'long' });

      const yr = document.createElement('p');
      yr.className = 'cal-year';
      yr.textContent = String(year);

      const grid = document.createElement('div');
      grid.className = 'cal-grid';

      weekdays.forEach((wd) => {
        const w = document.createElement('span');
        w.className = 'cal-wd';
        w.textContent = wd;
        grid.appendChild(w);
      });

      for (let b = 0; b < leadBlanks; b++) {
        grid.appendChild(document.createElement('span'));
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const col = (leadBlanks + d - 1) % 7;
        const cell = document.createElement('span');
        cell.className = 'cal-day';
        if (col >= 5) cell.classList.add('cal-day--weekend');
        if (d === targetDay) {
          cell.classList.add('cal-day--target');
          cell.innerHTML = `${d}<svg class="cal-heart-svg" viewBox="0 0 44 40" aria-hidden="true" focusable="false"><path class="cal-heart-path" pathLength="140" d="M22 10 C17 3 6 4 5 13 C4 22 14 31 23 36 C33 30 41 21 39 11 C38 4 27 3 22 10 C20 13 19 15 18 16"/></svg>`;
        } else {
          cell.textContent = String(d);
        }
        grid.appendChild(cell);
      }

      sheet.replaceChildren(title, yr, grid);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildCalendarSheets();
    setupFrames();
    setupPetals();
  });
})();
