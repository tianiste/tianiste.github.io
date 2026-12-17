// Show the still image first; load the 3D desk once the page has settled.
// On data saver or slow connections, wait until the visitor asks for it.
// The desk zooms in as you scroll, so a reload should start from the wide shot,
// not wherever the browser left off. Links to a section (#work) still jump there.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) scrollTo(0, 0);

const root = document.documentElement;
const stage = document.querySelector('.stage');
const conn = navigator.connection || {};
const slow = new URLSearchParams(location.search).has('lite') || conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory < 2);
const btn = document.querySelector('.load-3d');

// The hero is tall only so there is room to scroll the camera to the monitor.
// Without the 3D there is nothing to scroll through, so it shrinks to one screen.
// If the visitor has already scrolled past it, keep what they were reading in place.
const failed = () => {
  const before = stage ? stage.offsetHeight : 0;
  root.classList.add('scene-failed');
  const lost = before - (stage ? stage.offsetHeight : 0);
  if (lost > 0 && scrollY > 0) scrollTo(0, Math.max(0, scrollY - lost));
};

const load = () => {
  if (load.done) return;
  load.done = true;
  if (btn) btn.hidden = true;
  root.classList.remove('scene-wait');
  import('./main.js').catch(failed);
};

if (slow && btn) {
  root.classList.add('scene-wait');
  btn.hidden = false;
  btn.addEventListener('click', load, { once: true });
} else {
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 200));
  if (document.readyState === 'complete') later();
  else addEventListener('load', later, { once: true });
}
