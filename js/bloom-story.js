(() => {
  const root = document.querySelector('.bloom-story');
  if (!root) return;
  const stage = root.querySelector('.bloom-stage');
  const field = root.querySelector('.petals');
  const video = root.querySelector('video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paths = [root.querySelector('.vine-trunk'), root.querySelector('.vine-fork')];
  const lengths = paths.map(path => { const length = path.getTotalLength(); path.style.strokeDasharray = length + ' ' + length; return length; });
  const clamp = value => Math.max(0, Math.min(1, value));
  if (reduced.matches) video.pause();
  else {
    for (let i = 0; i < 10; i++) {
      const petal = document.createElement('i');
      petal.style.setProperty('--x', `${(i * 31 + 7) % 100}%`);
      petal.style.setProperty('--delay', `${-i * 1.2}s`);
      petal.style.setProperty('--duration', `${11 + i % 5}s`);
      field.appendChild(petal);
    }
  }
  let pending = false;
  function draw() {
    const range = root.offsetHeight - innerHeight;
    const progress = range > 0 ? clamp(-root.getBoundingClientRect().top / range) : 0;
    const trunkProgress = clamp((progress - .12) / .30);
    const forkProgress = clamp((progress - .42) / .20);
    [trunkProgress, forkProgress].forEach((amount, index) => { paths[index].style.strokeDashoffset = String(lengths[index] * (1 - amount)); paths[index].style.visibility = amount > 0 ? 'visible' : 'hidden'; });
    stage.style.setProperty('--intro', 1 - clamp(progress / .28));
    stage.style.setProperty('--trunk', trunkProgress);
    stage.style.setProperty('--fork', forkProgress);
    stage.style.setProperty('--leaves', clamp((forkProgress - .75) * 4));
    stage.style.setProperty('--logos', clamp((progress - .60) / .15));
    stage.style.setProperty('--line', clamp((progress - .77) / .15));
    pending = false;
  }
  addEventListener('scroll', () => {
    if (!pending) { pending = true; requestAnimationFrame(draw); }
  }, { passive: true });
  addEventListener('resize', draw);
  draw();
})();
