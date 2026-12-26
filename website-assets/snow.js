/* Holiday snow for the top of the home page (EN and FR).
   To take it out: delete the "Holiday snow" script line in index.html and fr/index.html, then this file. */
(() => {
  const LOOK = {
    size: [6, 16],      // flake width in px, smallest and largest
    speed: [16, 42],    // px per second, small flakes are the slowest
    amount: 11000,      // one flake for this many square px (a bigger number means less snow)
    most: 110,          // never more flakes than this
    sway: 14,           // px side to side
    light: '#7fb0e2',   // flake color, light mode
    dark: '#ffffff',    // flake color, dark mode
    fade: [0.35, 0.85]  // opacity, smallest and largest flakes
  };
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';
  const main = hero.querySelector('main');
  if (main && getComputedStyle(main).position === 'static') { main.style.position = 'relative'; main.style.zIndex = '1'; }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w = 0, h = 0, flakes = [], sprite, seen = true, last = 0, frame = 0;
  const between = ([a, b], t) => a + (b - a) * t;

  // Two pictures, drawn once per theme: a soft dot and a six-armed flake.
  const paint = () => {
    const theme = document.documentElement.dataset.theme;
    const color = (theme ? theme === 'dark' : systemDark.matches) ? LOOK.dark : LOOK.light;
    sprite = [0, 1].map((armed) => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'); g.translate(32, 32); g.fillStyle = g.strokeStyle = color;
      if (!armed) { g.shadowColor = color; g.shadowBlur = 10; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); return c; }
      g.lineWidth = 4.5; g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -28); g.moveTo(-8, -24); g.lineTo(0, -16); g.lineTo(8, -24); g.stroke(); g.rotate(Math.PI / 3);
      }
      return c;
    });
  };
  const flake = (anywhere) => {
    const t = Math.random() ** 1.6, s = between(LOOK.size, t);
    return { s, x: Math.random() * w, y: anywhere ? Math.random() * h : -s, v: between(LOOK.speed, t), o: between(LOOK.fade, t),
      p: Math.random() * 7, r: Math.random() * 7, k: (Math.random() - 0.5) * 0.5, a: t > 0.22 ? 1 : 0 };
  };
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(LOOK.most, Math.round(w * h / LOOK.amount));
    flakes.length = Math.min(flakes.length, n);
    while (flakes.length < n) flakes.push(flake(true));
  };
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    ctx.clearRect(0, 0, w, h);
    flakes.forEach((f, i) => {
      f.y += f.v * dt; f.p += dt * 0.6; f.r += f.k * dt;
      if (f.y > h + f.s) { flakes[i] = flake(false); return; }
      ctx.save(); ctx.globalAlpha = f.o; ctx.translate(f.x + Math.sin(f.p) * LOOK.sway, f.y); ctx.rotate(f.r);
      ctx.drawImage(sprite[f.a], -f.s / 2, -f.s / 2, f.s, f.s); ctx.restore();
    });
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame); frame = 0;
    canvas.hidden = still.matches; canvas.style.display = still.matches ? 'none' : '';
    if (!still.matches && seen) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };
  hero.prepend(canvas); paint(); fit();
  new ResizeObserver(() => { if (hero.clientWidth !== w || hero.clientHeight !== h) fit(); }).observe(hero);
  new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; run(); }).observe(hero);
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  systemDark.addEventListener?.('change', paint);
  still.addEventListener?.('change', run);
  run();
})();
