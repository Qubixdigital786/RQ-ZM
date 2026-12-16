(() => {
  const hero = document.getElementById('garden-hero');
  const creamZone = document.querySelector('.garden-zone--cream');
  const lineartZone = document.getElementById('lineart-zone');
  const heroBlossoms = document.getElementById('hero-blossoms');
  const heroMotes = document.getElementById('hero-motes');
  const journeyPetals = document.getElementById('journey-petals');
  const lineartPetals = document.getElementById('lineart-petals');
  const enterBtn = document.getElementById('hero-enter-btn');
  const audio = document.getElementById('wedding-audio');
  const musicToggle = document.getElementById('music-toggle');

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function makePetal(i, variant) {
    const node = document.createElement('i');
    const isSoft = i % 4 === 0;
    node.className = 'air-petal' + (isSoft ? ' air-petal--soft' : '') + (variant === 'brown' && !isSoft ? ' air-petal--brown' : '');
    const size = isSoft ? 16 + (i % 3) * 4 : 9 + (i % 4) * 3;
    node.style.setProperty('--px', `${(i * 37 + 6) % 94}%`);
    node.style.setProperty('--pw', `${size}px`);
    node.style.setProperty('--ph', `${Math.round(size * 1.35)}px`);
    node.style.setProperty('--pd', `${9.5 + (i % 5) * 1.8}s`);
    node.style.setProperty('--pdelay', `${-(i * 0.85).toFixed(2)}s`);
    node.style.setProperty('--psway', `${(i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 12)}px`);
    node.style.setProperty('--po', `${(0.55 + (i % 3) * 0.14).toFixed(2)}`);
    return node;
  }

  function populateAir(container, count, variant) {
    if (!container || reduced) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) frag.appendChild(makePetal(i, variant));
    container.appendChild(frag);
  }

  function populateMotes(container, count) {
    if (!container || reduced) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const m = document.createElement('span');
      m.className = 'air-mote';
      m.style.setProperty('--mx', `${(i * 43 + 8) % 92}%`);
      m.style.setProperty('--my', `${12 + ((i * 29) % 74)}%`);
      m.style.setProperty('--ms', `${7 + (i % 4) * 4}px`);
      m.style.setProperty('--md', `${4.2 + (i % 4) * 1.1}s`);
      m.style.setProperty('--mdelay', `${-(i * 0.6).toFixed(2)}s`);
      frag.appendChild(m);
    }
    container.appendChild(frag);
  }

  populateAir(heroBlossoms, 16, 'pink');
  populateMotes(heroMotes, 14);
  populateAir(journeyPetals, 10, 'pink');
  populateAir(lineartPetals, 14, 'brown');

  // Celebratory settling petals when RSVP succeeds
  window.addEventListener('wedding:rsvp-saved', () => {
    if (reduced || !journeyPetals) return;
    for (let i = 0; i < 8; i++) {
      const p = makePetal(i + 20, 'pink');
      p.style.setProperty('--pdelay', `${(i * 0.2).toFixed(2)}s`);
      p.style.setProperty('--pd', `${6.5 + (i % 3)}s`);
      journeyPetals.appendChild(p);
    }
  });

  // Scroll progress driver across the 3 garden stages
  let rafId = 0;
  function updateScroll() {
    rafId = 0;
    const vh = window.innerHeight || 800;

    if (hero) {
      const rect = hero.getBoundingClientRect();
      const runway = Math.max(1, hero.offsetHeight - vh);
      const p = reduced ? 0 : clamp01(-rect.top / runway);
      hero.style.setProperty('--hero-p', p.toFixed(4));
      if (journeyPetals) {
        journeyPetals.classList.toggle('is-active', p > 0.72);
      }
    }

    if (creamZone) {
      const rect = creamZone.getBoundingClientRect();
      const p = reduced ? 0.5 : clamp01((vh - rect.top) / (rect.height + vh));
      creamZone.style.setProperty('--cream-p', p.toFixed(4));
    }

    if (lineartZone) {
      const rect = lineartZone.getBoundingClientRect();
      const p = reduced ? 1 : clamp01((vh * 0.9 - rect.top) / Math.max(240, vh * 1.15));
      lineartZone.style.setProperty('--lineart-p', p.toFixed(4));
    }
  }

  function requestUpdate() {
    if (!rafId && !reduced) {
      rafId = requestAnimationFrame(updateScroll);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  updateScroll();

  if (enterBtn) {
    enterBtn.addEventListener('click', (e) => {
      const target = document.getElementById('invitation-details');
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  // Optional garden sound toggle
  if (audio && musicToggle) {
    let userPaused = true; // Respect optional sound button unless toggled or unlocked on play click

    function syncMusicButton() {
      const playing = !audio.paused;
      musicToggle.setAttribute('aria-pressed', String(playing));
      musicToggle.setAttribute('aria-label', playing ? 'Mute garden sound' : 'Play garden sound');
      const lbl = musicToggle.querySelector('.music-label');
      if (lbl) lbl.textContent = playing ? 'Mute Sound' : 'Garden Sound';
    }

    function startMusic() {
      if (userPaused || !audio.paused) return;
      audio.play().then(syncMusicButton).catch(syncMusicButton);
    }

    musicToggle.addEventListener('click', () => {
      if (audio.paused) {
        userPaused = false;
        startMusic();
      } else {
        userPaused = true;
        audio.pause();
        syncMusicButton();
      }
    });

    audio.addEventListener('play', syncMusicButton);
    audio.addEventListener('pause', syncMusicButton);
    syncMusicButton();
  }
})();
