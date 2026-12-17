import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/controls/OrbitControls.js';
import { RoundedBoxGeometry } from '../vendor/three/geometries/RoundedBoxGeometry.js';
import { FBXLoader } from '../vendor/three/loaders/FBXLoader.js';
import { Nvim } from './nvim.js';
import { createPC } from './pc.js';
import './shading.js';
import { createPost, createCanvasScreen } from './post.js';


const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('scene');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, powerPreference: 'high-performance' });
} catch (e) {
  canvas.remove();
  throw e; // boot.js shows the pictures instead
}
// phones: fewer pixels, cheaper shadows
const small = matchMedia('(max-width: 759px), (pointer: coarse)').matches;
const sharp = Math.min(devicePixelRatio, small ? 1.5 : 2);
renderer.setPixelRatio(sharp);
renderer.debug.checkShaderErrors = false; // each check stalls the page until the driver answers; turn on when editing shaders
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// nothing that casts a visible shadow moves, so shadows are drawn once and again when a model arrives
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

// let the page respond between heavy steps
const breathe = () => new Promise((done) => setTimeout(done));

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0C141B');
scene.fog = new THREE.Fog('#0C141B', 7, 16);
const pmrem = new THREE.PMREMGenerator(renderer);
// what glossy things reflect: a dark room with a tall window front left and the warm lamp
{
  const room = new THREE.Scene();
  const glow = (geo, color, power, x, y, z) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0.4, 0); room.add(m);
  };
  const shell = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), new THREE.MeshBasicMaterial({ color: '#18212b', side: THREE.BackSide }));
  shell.position.y = 1.5; room.add(shell);
  for (const x of [-2.75, -1.85]) glow(new THREE.PlaneGeometry(0.8, 2.2), '#a9c4e6', 5, x, 1.6, 2.6 + (x + 2.75) * 0.6);
  glow(new THREE.PlaneGeometry(0.5, 0.5), '#ffbe78', 7, -1.6, 0.9, -0.4);
  scene.environment = pmrem.fromScene(room, 0.02).texture;
  scene.environmentIntensity = 3.2;
}

const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 50);

// FBX files reference their authoring textures; we set our own materials, so skip those requests
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const fbxManager = new THREE.LoadingManager();
fbxManager.setURLModifier((url) => (/\.(jpe?g|png)$/i.test(url) ? BLANK : url));
const fbx = new FBXLoader(fbxManager);

// ---------- materials ----------
const mat = (color, rough = 0.6, metal = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const M = {
  desk: mat('#3A2A20', 0.55),
  deskEdge: mat('#2A1E17', 0.6),
  metal: mat('#1E2328', 0.35, 0.8),
  black: mat('#121518', 0.45, 0.3),
  case: mat('#16191D', 0.4, 0.6),
  key: mat('#1B1F24', 0.7),
  keyTop: mat('#262B31', 0.65),
  mat: mat('#10171D', 0.95),
  mug: mat('#D8D2C4', 0.35),
  floor: mat('#0A1016', 0.9),
};
const box = (w, h, d, m, r = 0.01) => {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
};

const world = new THREE.Group();
scene.add(world);

// the dark line where an object meets the desk, which shadow maps are too coarse to catch
const contactTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.shadowColor = '#000'; g.shadowBlur = 26; g.shadowOffsetX = 200;
  for (let i = 0; i < 2; i++) g.fillRect(32 - 200, 32, 64, 64);
  return new THREE.CanvasTexture(c);
})();
function grounded(parent, w, d, { x = 0, y = 0.0015, z = 0, dark = 0.7 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, d * 2), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: dark, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z);
  parent.add(m);
}

// floor
const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), M.floor);
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.76; floor.receiveShadow = true;
floor.renderOrder = 2; // drawn after the things in front of it, so hidden parts cost nothing
world.add(floor);

// ---------- desk ----------
{
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 1024, 512);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) {
    const y = rnd() * 512, a = rnd() * 6, p = rnd() * 6;
    g.strokeStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '60,60,60'},${0.04 + rnd() * 0.12})`; g.lineWidth = 0.5 + rnd() * 1.6;
    const x0 = rnd() * 1024, len = 200 + rnd() * 800;
    g.beginPath(); for (let x = x0; x < x0 + len; x += 24) g.lineTo(x, y + Math.sin(x / 170 + p) * a); g.stroke();
  }
  const grain = new THREE.CanvasTexture(c); grain.anisotropy = 8;
  const tint = grain.clone(); tint.colorSpace = THREE.SRGBColorSpace;
  M.desk.map = tint; M.desk.roughnessMap = grain;
}
const desk = box(3.0, 0.06, 1.3, M.desk, 0.02);
desk.position.y = -0.03; desk.renderOrder = 1;
world.add(desk);
for (const x of [-1.38, 1.38]) for (const z of [-0.55, 0.55]) {
  const leg = box(0.05, 0.72, 0.05, M.metal, 0.01);
  leg.position.set(x, -0.42, z);
  world.add(leg);
}
const deskMat = box(1.5, 0.006, 0.55, M.mat, 0.003);
deskMat.position.set(-0.1, 0.003, 0.3);
world.add(deskMat);

// ---------- monitor ----------
const nvim = new Nvim();
const nvimScreen = createCanvasScreen(renderer, nvim.canvas);

const monitor = new THREE.Group();
monitor.position.set(-0.1, 0, -0.32);
world.add(monitor);
const SW = 1.12, SH = 0.7;
const bezel = box(SW + 0.04, SH + 0.05, 0.035, M.black, 0.012);
bezel.position.y = 0.6;
monitor.add(bezel);
const back = box(0.5, 0.32, 0.05, M.black, 0.03);
back.position.set(0, 0.58, -0.035);
monitor.add(back);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: nvimScreen.texture, toneMapped: false }));
screen.position.set(0, 0.61, 0.0181);
monitor.add(screen);
const neck = box(0.06, 0.36, 0.03, M.metal, 0.01);
neck.position.set(0, 0.2, -0.07);
monitor.add(neck);
const foot = box(0.34, 0.012, 0.22, M.metal, 0.006);
foot.position.set(0, 0.006, -0.03);
monitor.add(foot);
grounded(monitor, 0.34, 0.22, { z: -0.03 });

// the screen only lights what is in front of it
const screenLight = new THREE.SpotLight('#9db2e6', 6, 3, 1.25, 1, 2);
screenLight.position.set(-0.1, 0.62, -0.27);
screenLight.target.position.set(-0.1, 0.1, 0.7);
screenLight.castShadow = !small;
screenLight.shadow.mapSize.set(1024, 1024);
screenLight.shadow.camera.near = 0.05;
screenLight.shadow.bias = -0.0006; screenLight.shadow.normalBias = 0.012; screenLight.shadow.radius = 5;
world.add(screenLight, screenLight.target);

const rgbMats = [];
const rgbMat = () => { const m = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#00ADD8', emissiveIntensity: 2.2 }); rgbMats.push(m); return m; };

// ---------- keyboard: tenkeyless, black, per-key RGB shining up between the caps ----------
const U = 0.032; // one key unit
const kb = new THREE.Group();
kb.position.set(-0.14, 0.006, 0.33);
world.add(kb);
const KB_W = 18.25 * U + 0.03, KB_D = 6.5 * U + 0.03;
const kbBase = box(KB_W, 0.026, KB_D, mat('#0e0f11', 0.45, 0.5), 0.008);
kbBase.position.y = 0.013;
kb.add(kbBase);
grounded(kb, KB_W, KB_D);

// rainbow wave under the keys
const glowCanvas = document.createElement('canvas');
glowCanvas.width = 256; glowCanvas.height = 4;
{
  const g = glowCanvas.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 256, 0);
  for (let i = 0; i <= 6; i++) grad.addColorStop(i / 6, `hsl(${i * 60}, 100%, 55%)`);
  g.fillStyle = grad; g.fillRect(0, 0, 256, 4);
}
const glowTex = new THREE.CanvasTexture(glowCanvas);
glowTex.colorSpace = THREE.SRGBColorSpace;
glowTex.wrapS = THREE.RepeatWrapping;
const glowPlate = new THREE.Mesh(
  new THREE.PlaneGeometry(18.25 * U - 0.008, 6.5 * U - 0.008),
  new THREE.MeshBasicMaterial({ map: glowTex, color: '#8c8c8c', toneMapped: false })
);
glowPlate.rotation.x = -Math.PI / 2; glowPlate.position.y = 0.0265;
kb.add(glowPlate);

// ANSI TKL layout: [row, x in units, width in units, label]
const LAYOUT = [];
const row = (r, start, items) => { let x = start; for (const it of items) { const [w, l] = Array.isArray(it) ? it : [1, it]; if (l !== null) LAYOUT.push([r, x, w, l]); x += w; } };
row(0, 0, ['esc', [1, null], 'f1', 'f2', 'f3', 'f4', [0.5, null], 'f5', 'f6', 'f7', 'f8', [0.5, null], 'f9', 'f10', 'f11', 'f12', [0.25, null], 'prt', 'scr', 'pau']);
row(1.5, 0, ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', [2, 'bksp'], [0.25, null], 'ins', 'home', 'pgup']);
row(2.5, 0, [[1.5, 'tab'], 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', [1.5, '\\'], [0.25, null], 'del', 'end', 'pgdn']);
row(3.5, 0, [[1.75, 'caps'], 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", [2.25, 'enter']]);
row(4.5, 0, [[2.25, 'lshift'], 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', [2.75, 'rshift'], [1.25, null], 'up']);
row(5.5, 0, [[1.25, 'lctrl'], [1.25, 'win'], [1.25, 'lalt'], [6.25, 'space'], [1.25, 'ralt'], [1.25, 'fn'], [1.25, 'menu'], [1.25, 'rctrl'], [0.25, null], 'left', 'down', 'right']);

const keyGeo = new RoundedBoxGeometry(U * 0.9, 0.02, U * 0.9, 2, 0.004);
const keys = new THREE.InstancedMesh(keyGeo, mat('#151618', 0.7, 0.05), LAYOUT.length);
keys.castShadow = true;
const keyIndex = {};
LAYOUT.forEach(([, , , l], i) => { keyIndex[l] = i; });
const keyDepth = new Float32Array(LAYOUT.length);
const dummy = new THREE.Object3D();
function placeKeys() {
  LAYOUT.forEach(([r, x, w], i) => {
    dummy.position.set((x + w / 2 - 18.25 / 2) * U, 0.039 - keyDepth[i] * 0.009, (r - 5.5 / 2) * U);
    dummy.scale.set((w * U - U * 0.1) / (U * 0.9), 1, 1);
    dummy.updateMatrix();
    keys.setMatrixAt(i, dummy.matrix);
  });
  keys.instanceMatrix.needsUpdate = true;
}
placeKeys();
kb.add(keys);

const SHIFTED = { '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', _: '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/' };
const press = (l) => { if (keyIndex[l] !== undefined) keyDepth[keyIndex[l]] = 1; };
nvim.onKey = (ch) => {
  if (ch === ' ') return press('space');
  if (ch === '\n') return press('enter');
  const lower = ch.toLowerCase();
  if (SHIFTED[ch]) { press('lshift'); return press(SHIFTED[ch]); }
  if (lower !== ch) press('rshift');
  press(lower);
};

// ---------- mouse: Logitech G502 X Lightspeed model ----------
const mouse = new THREE.Group();
mouse.position.set(0.36, 0.006, 0.36);
mouse.rotation.y = -0.12;
world.add(mouse);
grounded(mouse, 0.09, 0.18);
fbx.load('models/g502.fbx', (obj) => {
  const box3 = new THREE.Box3().setFromObject(obj);
  const size = box3.getSize(new THREE.Vector3());
  const s = 0.21 / size.z; // same footprint as the rest of the desk props
  obj.scale.setScalar(s);
  const c = box3.getCenter(new THREE.Vector3());
  obj.position.set(-c.x * s, -box3.min.y * s, -c.z * s);
  const shell = mat('#141517', 0.5, 0.15);
  const matte = mat('#0c0d0e', 0.8, 0.05);
  const metal = mat('#8d939a', 0.28, 0.9);
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    const pick = (m) => (m.name === 'Material.003' ? metal : m.name === 'Material.001' ? matte : shell);
    o.material = Array.isArray(o.material) ? o.material.map(pick) : pick(o.material);
  });
  mouse.add(obj); renderer.shadowMap.needsUpdate = true;
});

// ---------- PC tower: glass side facing the monitor, angled a little toward the room ----------
await breathe();
const { tower, fans, rgbParts, caseLight, caseSpill } = createPC({ small, rgbMat, envMap: scene.environment });
await breathe();
tower.position.set(1.02, 0, -0.16);
tower.rotation.y = 0.45;
world.add(tower);
grounded(tower, 0.42, 0.84, { dark: 0.85 });

// ---------- props ----------
// energy drink: can model wrapped in a Full Throttle Zero Sugar label
function canLabel() {
  // same proportions as the model's label UVs (wraps the whole can, 1030:840)
  const W = 1024, H = 836;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2b2f9e'); bg.addColorStop(0.55, '#3a2a9a'); bg.addColorStop(1, '#2a1f78');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const swirl = (col, w, y0, amp, ph) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
    for (let x = -20; x <= W + 20; x += 8) { const y = y0 + Math.sin(x / 90 + ph) * amp + Math.sin(x / 37 + ph * 2) * amp * 0.3; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
  };
  swirl('rgba(110,160,255,0.55)', 40, 200, 60, 4.1);
  swirl('rgba(70,220,200,0.75)', 34, 330, 90, 0.3);
  swirl('rgba(230,90,210,0.6)', 22, 440, 100, 1.7);
  swirl('rgba(60,210,120,0.55)', 14, 540, 70, 2.6);
  swirl('rgba(30,20,90,0.6)', 30, 640, 80, 0.9);
  // claw
  g.fillStyle = '#e8e23a';
  const claw = (cx, top, bot, w) => {
    g.beginPath(); g.moveTo(cx - w, top);
    for (let y = top; y < bot; y += 26) g.lineTo(cx - w * 0.55 + (y % 52 ? -6 : 6), y);
    g.lineTo(cx, bot + 26);
    for (let y = bot; y > top; y -= 26) g.lineTo(cx + w * 0.55 + (y % 52 ? 6 : -6), y);
    g.lineTo(cx + w * 0.4, top); g.closePath(); g.fill();
  };
  g.save(); g.translate(W / 2, 0);
  g.beginPath(); g.moveTo(-140, 200); g.quadraticCurveTo(0, 172, 140, 200); g.lineTo(140, 222); g.quadraticCurveTo(0, 196, -140, 222); g.fill();
  claw(-96, 202, 530, 36); claw(0, 196, 560, 38); claw(96, 202, 515, 36);
  g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffffff';
  g.font = 'italic 700 52px "IBM Plex Sans Condensed", sans-serif';
  g.fillText('FULL THROTTLE', W / 2, 128);
  g.font = '500 60px "IBM Plex Sans Condensed", sans-serif';
  g.fillText('M O N S T E R', W / 2, 640);
  g.fillStyle = '#e8e23a'; g.font = '500 28px "IBM Plex Mono", monospace';
  g.fillText('E N E R G Y', W / 2, 688);
  g.fillStyle = '#ffffff'; g.font = 'italic 700 42px "IBM Plex Sans Condensed", sans-serif';
  g.fillText('ZERO SUGAR', W / 2, 740);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const drink = new THREE.Group();
drink.position.set(0.66, 0, 0.02);
drink.rotation.y = 0.44;
world.add(drink);
// printed aluminium, lit only by the room; the grey tint keeps the ink from outshining the desk
const labelMat = new THREE.MeshStandardMaterial({ color: '#b8b8b8', roughness: 0.24, metalness: 0.75 });
const setLabel = () => { const t = canLabel(); labelMat.map = t; labelMat.needsUpdate = true; };
setLabel();
document.fonts.ready.then(setLabel);
grounded(drink, 0.062, 0.062);
const lidTex = new THREE.TextureLoader().load('models/textures/can-top.jpg');
lidTex.colorSpace = THREE.SRGBColorSpace;
fbx.load('models/monster-can.fbx', (obj) => {
  const b3 = new THREE.Box3().setFromObject(obj);
  const s = 0.17 / b3.getSize(new THREE.Vector3()).y;
  obj.scale.setScalar(s);
  obj.position.y = -b3.min.y * s;
  const alu = mat('#c4c9cf', 0.28, 0.95);
  const lid = new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.3, metalness: 0.85 });
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.material = [alu, labelMat, lid];
  });
  drink.add(obj); renderer.shadowMap.needsUpdate = true;
});

// over-ear headphones, matte black, resting on the desk
const hpMat = mat('#141416', 0.75, 0.05);
const hpCushion = mat('#0d0d0f', 0.95);
const hpMetal = mat('#2a2c30', 0.3, 0.8);
const phones = new THREE.Group();
phones.position.set(-0.78, 0, 0.18);
phones.rotation.set(0, 0.35, 0);
world.add(phones);
const SPAN = 0.085;
// cups swivelled flat, cushions down, headband lying flat behind them
for (const side of [-1, 1]) {
  const cup = new THREE.Group();
  cup.position.set(side * SPAN, 0, 0);
  grounded(cup, 0.08, 0.1);
  phones.add(cup);
  const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.012, 14, 40), hpCushion);
  cushion.rotation.x = Math.PI / 2; cushion.scale.set(1, 1.28, 1); cushion.position.y = 0.012;
  cushion.castShadow = true;
  cup.add(cushion);
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.032, 40), hpMat);
  shell.scale.set(1, 1, 1.28); shell.position.y = 0.04; shell.castShadow = true;
  cup.add(shell);
  const yoke = box(0.012, 0.008, 0.04, hpMetal, 0.003);
  yoke.position.set(0, 0.03, -0.068);
  cup.add(yoke);
}
const bandGroup = new THREE.Group();
bandGroup.position.set(0, 0.012, -0.085);
bandGroup.rotation.x = -Math.PI / 2;
phones.add(bandGroup);
const band = new THREE.Mesh(new THREE.TorusGeometry(SPAN, 0.011, 14, 48, Math.PI), hpMat);
band.scale.set(1, 0.9, 0.7); band.castShadow = true; band.receiveShadow = true;
bandGroup.add(band);
const bandPad = new THREE.Mesh(new THREE.TorusGeometry(SPAN - 0.012, 0.007, 10, 40, Math.PI * 0.6), hpCushion);
bandPad.rotation.z = Math.PI * 0.2; bandPad.scale.set(1, 0.9, 0.7);
bandGroup.add(bandPad);

// desk lamp
const lamp = new THREE.Group();
lamp.position.set(-1.12, 0, -0.3);
world.add(lamp);
const lb = box(0.16, 0.02, 0.16, M.black, 0.02); lb.position.y = 0.01; lamp.add(lb);
const arm1 = box(0.02, 0.5, 0.02, M.black, 0.008); arm1.position.set(0, 0.26, 0); arm1.rotation.z = -0.25; lamp.add(arm1);
const arm2 = box(0.02, 0.4, 0.02, M.black, 0.008); arm2.position.set(0.2, 0.58, 0); arm2.rotation.z = -1.25; lamp.add(arm2);
const shadeGeo = new THREE.ConeGeometry(0.08, 0.12, 32, 1, true);
const shade = new THREE.Mesh(shadeGeo, mat('#15191d', 0.5, 0.4));
shade.add(new THREE.Mesh(shadeGeo, mat('#e8dcc8', 0.6, 0, { side: THREE.BackSide, emissive: '#ffb163', emissiveIntensity: 1.6 })));
shade.position.set(0.4, 0.62, 0.05); shade.rotation.z = 0.5; lamp.add(shade);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(5) }));
bulb.position.set(0.39, 0.58, 0.05); lamp.add(bulb);
grounded(lamp, 0.16, 0.16);
const lampLight = new THREE.SpotLight('#ffc27d', 11, 3.2, 1.0, 1, 2);
lampLight.position.set(-0.72, 0.58, -0.25);
lampLight.target.position.set(-0.5, 0, 0.2);
lampLight.castShadow = true;
lampLight.shadow.mapSize.set(1024, 1024);
lampLight.shadow.bias = -0.0004; lampLight.shadow.normalBias = 0.012; lampLight.shadow.radius = 4;
world.add(lampLight, lampLight.target);

// ---------- lights ----------
scene.add(new THREE.HemisphereLight('#4a6a85', '#0a0e12', 0.25));
// evening light from the same window the reflections show
const key = new THREE.DirectionalLight('#b4c8e8', 3.6);
key.position.set(-1.6, 2.9, 3.6);
key.castShadow = true;
key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3 });
key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
scene.add(key);

// ---------- post ----------
const post = createPost(renderer, { strength: 0.3, radius: 0.5, threshold: 1 });
const renderFrame = () => post.render(scene, camera);

// ---------- camera + controls ----------
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enableZoom = false;
controls.enablePan = false;
controls.minPolarAngle = Math.PI * 0.2;
controls.maxPolarAngle = Math.PI * 0.49;
controls.rotateSpeed = 0.6;
// OrbitControls sets touch-action: none on the canvas, and the canvas fills the hero,
// so on phones a swipe there could never scroll the page. Let vertical swipes scroll;
// sideways drags still turn the desk.
canvas.style.touchAction = 'pan-y';

const screenWorld = new THREE.Vector3();
const orbitTarget = new THREE.Vector3();
const orbitPos = new THREE.Vector3();
let mobile = false;

function layout() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  // phones fire resize whenever the address bar slides in or out; the canvas
  // (100svh) keeps its size, so skip the costly render-target rebuild
  const ratio = renderer.getPixelRatio();
  const same = w === layout.w && h === layout.h && ratio === layout.ratio;
  layout.w = w; layout.h = h; layout.ratio = ratio;
  if (!same) {
    renderer.setSize(w, h, false);
    post.setSize(canvas.width, canvas.height);
  }
  camera.aspect = w / h;
  mobile = w < 760;
  // push the desk to the right half on wide screens so the headline has room
  if (!mobile) camera.setViewOffset(w, h, -w * 0.13, 0, w, h);
  else camera.setViewOffset(w, h, 0, -h * 0.16, w, h);
  camera.fov = mobile ? 52 : 34;
  camera.updateProjectionMatrix();
}

const dist = () => (mobile ? 6.4 : 5.4);
camera.position.set(2.3, 1.55, 3.6).setLength(dist());
controls.target.set(0.15, 0.36, 0);
layout();
camera.position.copy(new THREE.Vector3(2.3, 1.55, 3.6).normalize().multiplyScalar(dist()).add(controls.target));
controls.update();
addEventListener('resize', layout);

// idle sway between two azimuths; dragging takes over, then it resumes
let lastInteract = -10, swayDir = 1;
controls.addEventListener('start', () => { lastInteract = performance.now() / 1000; dragging = true; });
controls.addEventListener('end', () => { lastInteract = performance.now() / 1000; dragging = false; });
let dragging = false;

// scroll: sit down in front of the monitor
const stage = document.querySelector('.stage');
const heroCopy = document.querySelector('.hero-copy');
const hint = document.querySelector('.hint');
const sticky = document.querySelector('.sticky');
let progress = 0;
function onScroll() {
  const r = stage.getBoundingClientRect();
  // measure against the sticky box, not innerHeight: on phones innerHeight changes as
  // the address bar moves, which made the camera jump mid-scroll
  const total = stage.offsetHeight - sticky.offsetHeight;
  progress = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  heroCopy.style.opacity = String(Math.max(0, 1 - progress * 3));
  hint.style.opacity = String(Math.max(0, 1 - progress * 5));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const ease = (t) => t * t * (3 - 2 * t);
const seatPos = new THREE.Vector3();
const seatTarget = new THREE.Vector3();
const tmpPos = new THREE.Vector3();
const tmpTarget = new THREE.Vector3();
// ---------- loop ----------
const clock = new THREE.Clock();
let fontsReady = false;
const showCode = () => { fontsReady = true; nvim.dirty = true; };
document.fonts.load('22px "JetBrains Mono"').then(showCode, showCode);
if (reduceMotion) nvim.typed = nvim.target;

// stop completely while the desk is scrolled out of view
let onScreen = true, running = true;
new IntersectionObserver(([e]) => {
  onScreen = e.isIntersecting;
  if (onScreen && !running) { running = true; requestAnimationFrame(tick); }
}).observe(stage);

// Only on devices that can't keep up: lower the 3D resolution step by step until it runs smoothly.
// If a step doesn't help (a 30 Hz screen, a busy processor) it is undone and left alone.
// If the desk is still a slideshow after that, stop it and let boot.js show the pictures.
const pace = { scale: 1, times: [], spent: 0, before: 0, done: false, crawl: 0, stalled: 0, stalls: 0 };
let stopped = false;
function giveUp() {
  if (stopped) return;
  stopped = true;
  canvas.remove();
  controls.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  document.dispatchEvent(new Event('scene-failed'));
}
canvas.addEventListener('webglcontextlost', giveUp);

function keepPace(ms) {
  // one long gap is a hidden tab or a hiccup; several in a row are a computer that can't cope
  if (ms > 250) {
    pace.stalled += ms;
    if (++pace.stalls >= 4 && pace.stalled > 3000) giveUp();
    return;
  }
  pace.stalled = pace.stalls = 0;
  if (tick.frames < 30 && clock.elapsedTime < 2) return; // loading is still settling
  pace.times.push(ms); pace.spent += ms;
  if (pace.times.length < 31 && (pace.spent < 700 || pace.times.length < 9)) return;
  const typical = pace.times.sort((a, b) => a - b)[pace.times.length >> 1];
  pace.times = []; pace.spent = 0;
  pace.crawl = pace.done && typical > 50 ? pace.crawl + 1 : 0;
  if (pace.crawl > 1) return giveUp();
  if (pace.done) return;
  const set = (scale) => { pace.scale = scale; renderer.setPixelRatio(sharp * scale); layout(); };
  if (pace.before && typical > pace.before * 0.93) { set(pace.last); pace.done = true; return; }
  pace.before = 0;
  if (typical <= 21) return;
  const least = Math.min(1, 0.7 / sharp); // any lower would look blurry
  if (pace.scale <= least) { pace.done = true; return; }
  pace.before = typical; pace.last = pace.scale;
  set(Math.max(least, pace.scale * Math.min(0.84, Math.max(0.6, Math.sqrt(17 / typical)))));
}

function tick() {
  if (stopped) return;
  if (!onScreen && tick.shown) { running = false; return; }
  const delta = clock.getDelta();
  if (tick.shown) { tick.frames = (tick.frames || 0) + 1; keepPace(delta * 1000); if (stopped) return; }
  const raw = Math.min(delta, 0.5);
  const dt = Math.min(raw, 0.05);
  const t = clock.elapsedTime;

  if (fontsReady && !reduceMotion) {
    // step the typist in small slices so it keeps pace even at low frame rates
    for (let left = raw; left > 0; left -= 0.03) nvim.update(Math.min(left, 0.03));
  }
  if (fontsReady) {
    if (nvim.draw()) nvimScreen.update();
  }

  // keys spring back
  let moved = false;
  for (let i = 0; i < keyDepth.length; i++) if (keyDepth[i] > 0) { keyDepth[i] = Math.max(0, keyDepth[i] - dt * 9); moved = true; }
  if (moved) placeKeys();
  if (!reduceMotion) glowTex.offset.x = (t * 0.12) % 1;

  // fans + RGB
  if (!reduceMotion) for (const f of fans) f.rotation.z += dt * 9;
  const hue = (0.5 + t * 0.04) % 1; // starts on the colour in the still image
  rgbMats.forEach((m, i) => m.emissive.setHSL((hue + i * 0.015) % 1, 0.9, 0.5));
  rgbParts.forEach((m) => m.emissive.setHSL(hue, 0.9, 0.5));
  caseLight.color.setHSL(hue, 0.5, 0.6); caseSpill.color.copy(caseLight.color);

  // camera
  const idle = t - lastInteract > 3 && !dragging;
  controls.enabled = progress < 0.02;
  if (idle && progress < 0.02 && !reduceMotion) {
    const az = controls.getAzimuthalAngle();
    if (az > 0.95) swayDir = -1;
    if (az < 0.05) swayDir = 1;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35 * swayDir;
  } else controls.autoRotate = false;
  controls.update();

  if (progress > 0) {
    screen.getWorldPosition(screenWorld);
    seatTarget.copy(screenWorld);
    seatPos.copy(screenWorld).add(new THREE.Vector3(0, 0.02, mobile ? 2.4 : 1.34));
    const p = ease(progress);
    orbitPos.copy(camera.position);
    orbitTarget.copy(controls.target);
    tmpPos.lerpVectors(orbitPos, seatPos, p);
    tmpTarget.lerpVectors(orbitTarget, seatTarget, p);
    const savedPos = camera.position.clone();
    camera.position.copy(tmpPos);
    camera.lookAt(tmpTarget);
    // centre the screen as we sit down
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.setViewOffset(w, h, mobile ? 0 : -w * 0.13 * (1 - p), mobile ? -h * 0.16 * (1 - p) : 0, w, h);
    camera.updateProjectionMatrix();
    renderFrame();
    camera.position.copy(savedPos);
    camera.lookAt(controls.target);
  } else {
    layout.lastP !== 0 && layout();
    layout.lastP = 0;
    renderFrame();
  }
  if (progress > 0) layout.lastP = progress;
  if (!tick.shown) {
    if (!drewSomething()) return giveUp();
    tick.shown = true; requestAnimationFrame(() => document.documentElement.classList.add('scene-ready'));
  }
  requestAnimationFrame(tick);
}
// some old drivers accept everything and then show nothing; the night sky is never pure black
function drewSomething() {
  const gl = renderer.getContext(), px = new Uint8Array(4);
  if (gl.isContextLost() || renderer.info.programs.some((p) => !gl.getProgramParameter(p.program, gl.LINK_STATUS))) return false;
  gl.readPixels(canvas.width >> 1, canvas.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return px[0] + px[1] + px[2] > 0;
}
// compile shaders in the background first, so the page never freezes while the desk loads
renderer.setRenderTarget(post.target);
const ready = [renderer.compileAsync(scene, camera), ...post.compile(camera)];
renderer.setRenderTarget(null);
await Promise.allSettled(ready);
// send textures to the GPU one at a time for the same reason
const textures = new Set();
scene.traverse((o) => { for (const m of [o.material || []].flat()) for (const v of Object.values(m)) if (v?.isTexture && !v.isRenderTargetTexture && v.image) textures.add(v); });
for (const t of textures) { renderer.initTexture(t); await breathe(); }
tick();
