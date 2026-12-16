// Show the still image first; load the 3D desk once the page has settled.
// On data saver or slow connections, wait until the visitor asks for it.
// The desk zooms in as you scroll, so a reload should start from the wide shot,
// not wherever the browser left off. Links to a section (#work) still jump there.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) scrollTo(0, 0);

const conn = navigator.connection || {};
const slow = new URLSearchParams(location.search).has('lite') || conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory < 2);
const btn = document.querySelector('.load-3d');

const load = () => {
  if (load.done) return;
  load.done = true;
  if (btn) btn.hidden = true;
  import('./main.js').catch(() => document.documentElement.classList.add('scene-failed'));
};

if (slow && btn) {
  btn.hidden = false;
  btn.addEventListener('click', load, { once: true });
} else {
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 200));
  if (document.readyState === 'complete') later();
  else addEventListener('load', later, { once: true });
}
