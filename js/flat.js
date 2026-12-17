// The desk without 3D: for computers that can't run it, play pictures rendered from the same scene.
// Frame 0 is the wide shot, the last one is the seat in front of the monitor. Any browser can do this.
const FRAMES = 32;

export function startFlat() {
  if (startFlat.done) return;
  startFlat.done = true;
  const root = document.documentElement;
  const stage = document.querySelector('.stage');
  const poster = document.querySelector('.poster');
  const sticky = document.querySelector('.sticky');
  const heroCopy = document.querySelector('.hero-copy');
  root.classList.remove('scene-ready', 'scene-wait');
  root.classList.add('scene-flat');

  const canvas = document.createElement('canvas');
  poster.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: false });
  const narrow = matchMedia('(max-width: 759px)');
  const sets = {};
  let shown = -1, at = 0, goal = 0, moving = false;

  // every eighth picture first, then the ones between, so scrolling works before all have arrived
  function frames() {
    const name = narrow.matches ? 'tall' : 'wide';
    if (!sets[name]) {
      const list = sets[name] = [];
      const order = [0, FRAMES - 1];
      for (const step of [8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (order.indexOf(i) < 0) order.push(i);
      let next = 0;
      const load = () => {
        if (next >= order.length) return;
        const i = order[next++], img = new Image();
        img.onload = () => { list[i] = img; draw(); load(); };
        img.onerror = load;
        img.src = 'assets/desk-' + name + '/' + (i < 10 ? '0' : '') + i + '.webp';
      };
      for (let n = 0; n < 4; n++) load();
    }
    return sets[name];
  }

  function draw(force) {
    const list = frames(), want = Math.round(at * (FRAMES - 1));
    let best = -1;
    for (let i = 0; i < FRAMES; i++) if (list[i] && (best < 0 || Math.abs(i - want) < Math.abs(best - want))) best = i;
    if (best < 0 || (list[best] === shown && !force)) return;
    shown = list[best];
    const w = canvas.width, h = canvas.height, s = Math.max(w / shown.width, h / shown.height);
    ctx.drawImage(shown, (w - shown.width * s) / 2, (h - shown.height * s) / 2, shown.width * s, shown.height * s);
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(poster.clientWidth * ratio), h = Math.round(poster.clientHeight * ratio);
    if (canvas.width === w && canvas.height === h) return; // only the phone's address bar moved
    canvas.width = w; canvas.height = h;
    draw(true);
  }

  // glide to the scroll position, then stop, so an idle page costs nothing
  function step() {
    at += (goal - at) * 0.3;
    if (Math.abs(goal - at) < 0.004) { at = goal; moving = false; } else requestAnimationFrame(step);
    draw();
  }
  function onScroll() {
    const total = stage.offsetHeight - sticky.offsetHeight;
    goal = total > 0 ? Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / total)) : 0;
    heroCopy.style.opacity = String(Math.max(0, 1 - goal * 3));
    if (!moving) { moving = true; requestAnimationFrame(step); }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { resize(); onScroll(); });
  resize();
  onScroll();
}
