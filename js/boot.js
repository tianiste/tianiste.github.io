// Show the still image first; load the 3D desk once the page has settled.
// On data saver or a very slow connection, wait until the visitor asks for it.
// Where 3D is missing, broken or too slow, play pictures of the same desk instead (flat.js).
import { startFlat } from './flat.js';

// The desk zooms in as you scroll, so a reload should start from the wide shot,
// not wherever the browser left off. Links to a section (#work) still jump there.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) scrollTo(0, 0);

const root = document.documentElement;
const params = new URLSearchParams(location.search);
const conn = navigator.connection || {};
const slow = params.has('lite') || conn.saveData || /2g/.test(conn.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory < 2);
const btn = document.querySelector('.load-3d');

// true only with a real graphics chip; without one the browser draws 3D on the processor, about a frame a second
function has3D() {
  if (params.has('flat')) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    const free = gl.getExtension('WEBGL_lose_context');
    if (free) free.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch (e) { return false; }
}

// main.js sends this when the desk stops working or stays too slow after it was shown
document.addEventListener('scene-failed', startFlat);

const load = () => {
  if (load.done) return;
  load.done = true;
  if (btn) btn.hidden = true;
  root.classList.remove('scene-wait');
  if (has3D()) import('./main.js').catch(startFlat);
  else startFlat();
};

if (slow && btn) {
  root.classList.add('scene-wait'); // a still image needs no scroll distance to zoom
  btn.hidden = false;
  btn.addEventListener('click', load, { once: true });
} else {
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 200));
  if (document.readyState === 'complete') later();
  else addEventListener('load', later, { once: true });
}
