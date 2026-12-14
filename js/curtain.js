(() => {
  const intro = document.getElementById('curtain-intro');
  const shell = document.querySelector('.curtain-shell');
  const button = document.getElementById('curtain-open');
  const reveal = document.getElementById('intro-reveal');
  const audio = document.getElementById('wedding-audio');
  const toggle = document.getElementById('music-toggle');
  const nextLink = intro?.querySelector('.intro-next');
  if (!intro || !shell || !button || !reveal || !audio || !toggle) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Mount natural un-mirrored closed halves and mirrored open tieback drapes; animated purely by CSS.
  intro.querySelectorAll('.curtain').forEach((el, idx) => {
    const isRight = idx === 1;
    const closedImg = document.createElement('img');
    closedImg.className = 'curtain-closed-img';
    closedImg.src = isRight ? 'assets/curtain_closed_right.webp' : 'assets/curtain_closed_half.webp';
    closedImg.alt = '';
    closedImg.decoding = 'async';

    const openPic = document.createElement('picture');
    openPic.className = 'curtain-open-wrap';
    const mobileSrc = document.createElement('source');
    mobileSrc.media = '(max-width: 600px)';
    mobileSrc.srcset = 'assets/curtain_open_mobile_half.webp';

    const openImg = document.createElement('img');
    openImg.className = 'curtain-open-img';
    openImg.src = 'assets/curtain_open_half.webp';
    openImg.alt = '';
    openImg.decoding = 'async';

    openPic.appendChild(mobileSrc);
    openPic.appendChild(openImg);
    el.appendChild(openPic);
    el.appendChild(closedImg);
    closedImg.decode?.().catch(() => {});
    openImg.decode?.().catch(() => {});
  });

  reveal.querySelectorAll('img').forEach((img) => img.decode?.().catch(() => {}));
  reveal.inert = true;

  let isOpen = false;
  let userPaused = false;

  function updateMusic() {
    const playing = !audio.paused;
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    const label = toggle.querySelector('.music-label');
    if (label) label.textContent = playing ? 'Pause music' : 'Play music';
  }

  function startMusic() {
    if (userPaused || !audio.paused) return;
    audio.play().then(() => {
      detachUnlockListeners();
      updateMusic();
    }).catch(updateMusic);
  }

  function onFirstGesture(e) {
    if (e && e.target && toggle.contains(e.target)) return;
    startMusic();
  }

  function detachUnlockListeners() {
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('touchend', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
  }

  document.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
  document.addEventListener('touchend', onFirstGesture, { capture: true, passive: true });
  document.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });

  function setCurtain(open) {
    if (open === isOpen) return;
    isOpen = open;
    intro.classList.toggle('is-open', open);
    reveal.inert = !open;
    button.hidden = open;
    toggle.hidden = !open;
    if (open) startMusic();
  }

  function syncScroll() {
    const y = window.scrollY;
    if (!isOpen && y > 12) setCurtain(true);
    else if (isOpen && y <= 4) setCurtain(false);
  }

  button.addEventListener('click', () => {
    userPaused = false;
    startMusic();
    // Step into the sticky plateau without visually shifting the stage so scrolling back to top closes again.
    const runway = Math.max(0, shell.offsetHeight - intro.offsetHeight);
    if (window.scrollY <= 12 && runway > 20) {
      window.scrollTo({ top: Math.min(80, Math.round(runway * 0.35)), behavior: 'auto' });
    }
    setCurtain(true);
  });

  addEventListener('scroll', syncScroll, { passive: true });

  nextLink?.addEventListener('click', (e) => {
    const target = document.getElementById('invitation-details');
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
  });

  toggle.addEventListener('click', () => {
    if (audio.paused) {
      userPaused = false;
      startMusic();
    } else {
      userPaused = true;
      detachUnlockListeners();
      audio.pause();
      updateMusic();
    }
  });

  audio.addEventListener('play', updateMusic);
  audio.addEventListener('pause', updateMusic);
  syncScroll();
  startMusic();
})();
