import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { Nvim } from './nvim.js';


const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('scene');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  canvas.remove();
  throw e;
}
// phones: fewer pixels, cheaper shadows
const small = matchMedia('(max-width: 759px), (pointer: coarse)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0C141B');
scene.fog = new THREE.Fog('#0C141B', 7, 16);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.25;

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

// floor
const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), M.floor);
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.76; floor.receiveShadow = true;
world.add(floor);

// ---------- desk ----------
const desk = box(3.0, 0.06, 1.3, M.desk, 0.02);
desk.position.y = -0.03;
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
const screenTex = new THREE.CanvasTexture(nvim.canvas);
screenTex.colorSpace = THREE.SRGBColorSpace;
screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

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
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
screen.position.set(0, 0.61, 0.0181);
monitor.add(screen);
const neck = box(0.06, 0.36, 0.03, M.metal, 0.01);
neck.position.set(0, 0.2, -0.07);
monitor.add(neck);
const foot = box(0.34, 0.012, 0.22, M.metal, 0.006);
foot.position.set(0, 0.006, -0.03);
monitor.add(foot);

// soft glow the screen casts onto the desk
const screenLight = new THREE.PointLight('#7f9cff', 2.2, 2.2, 2);
screenLight.position.set(-0.1, 0.55, 0.05);
world.add(screenLight);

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
  mouse.add(obj);
});

// ---------- PC tower: mid-tower, tempered glass side facing the monitor ----------
const tower = new THREE.Group();
tower.position.set(1.02, 0, -0.16);
tower.rotation.y = 0.45; // glass (local -x) faces the monitor, angled a little toward the room
world.add(tower);
const TW = 0.42, TH = 0.9, TD = 0.84, FOOT = 0.02;
const steel = mat('#121417', 0.42, 0.65);
const steelIn = mat('#0d0f11', 0.7, 0.4);
const pcb = mat('#0a0c0e', 0.75, 0.2);
const heatsink = mat('#3a3f45', 0.35, 0.9);
const rubber = mat('#08090a', 0.9);
const T = (mesh, x, y, z, parent = tower) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
const Y0 = FOOT; // case floor

// feet
for (const x of [-TW / 2 + 0.05, TW / 2 - 0.05]) for (const z of [-TD / 2 + 0.08, TD / 2 - 0.08]) {
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, FOOT, 16), rubber);
  T(f, x, FOOT / 2, z);
}
// solid steel side (behind the motherboard), top, bottom, back
T(box(0.008, TH, TD, steel, 0.006), TW / 2, Y0 + TH / 2, 0);
T(box(TW, 0.008, TD, steel, 0.004), 0, Y0 + 0.004, 0);
T(box(TW, 0.01, TD, steel, 0.004), 0, Y0 + TH - 0.005, 0);
T(box(TW, TH, 0.008, steelIn, 0.004), 0, Y0 + TH / 2, -TD / 2 + 0.004);
// thin aluminium frame edges on the glass side
for (const y of [Y0 + 0.006, Y0 + TH - 0.006]) T(box(0.012, 0.012, TD, heatsink, 0.003), -TW / 2 + 0.006, y, 0);
T(box(0.012, TH, 0.012, heatsink, 0.003), -TW / 2 + 0.006, Y0 + TH / 2, -TD / 2 + 0.006);

// front panel: perforated mesh so the intake fans glow through
function meshTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#000';
  for (let y = 0; y < 256; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < 256; x += 8) { g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 14);
  return t;
}
const frontMesh = new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.03, TH - 0.03), new THREE.MeshStandardMaterial({ color: '#16191c', roughness: 0.6, metalness: 0.5, alphaMap: meshTexture(), alphaTest: 0.5, side: THREE.DoubleSide }));
T(frontMesh, 0, Y0 + TH / 2, TD / 2 + 0.004);
for (const x of [-TW / 2 + 0.008, TW / 2 - 0.008]) T(box(0.016, TH, 0.02, steel, 0.004), x, Y0 + TH / 2, TD / 2);
for (const y of [Y0 + 0.008, Y0 + TH - 0.008]) T(box(TW, 0.016, 0.02, steel, 0.004), 0, y, TD / 2);
// power button + front I/O on top edge
const pwr = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
T(pwr, 0.12, Y0 + TH + 0.002, TD / 2 - 0.05);
for (let i = 0; i < 2; i++) T(box(0.014, 0.004, 0.006, rubber, 0), 0.06 - i * 0.025, Y0 + TH + 0.001, TD / 2 - 0.05);

// tempered glass with the dark silk-screen border real panels have
const glassMat = new THREE.MeshPhysicalMaterial({ color: '#8fa2b0', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.14, envMapIntensity: 2.5, clearcoat: 1, side: THREE.DoubleSide });
const glass = new THREE.Mesh(new THREE.PlaneGeometry(TD - 0.012, TH - 0.012), glassMat);
glass.rotation.y = -Math.PI / 2;
T(glass, -TW / 2 - 0.002, Y0 + TH / 2, 0);
const border = mat('#050607', 0.3, 0.2);
for (const [w, h, y, z] of [[TD, 0.03, Y0 + TH - 0.02, 0], [TD, 0.03, Y0 + 0.02, 0], [0.03, TH, Y0 + TH / 2, TD / 2 - 0.02], [0.03, TH, Y0 + TH / 2, -TD / 2 + 0.02]]) {
  T(box(0.002, h, w, border, 0), -TW / 2 - 0.001, y, z);
}

// motherboard on the far wall
const board = T(box(0.006, 0.6, 0.5, pcb, 0.002), TW / 2 - 0.03, Y0 + 0.5, -0.12);
// VRM heatsinks and chipset cover
T(box(0.03, 0.12, 0.035, heatsink, 0.004), TW / 2 - 0.05, Y0 + 0.72, -0.27);
T(box(0.03, 0.035, 0.16, heatsink, 0.004), TW / 2 - 0.05, Y0 + 0.79, -0.15);
T(box(0.012, 0.18, 0.12, mat('#1b1e22', 0.4, 0.7), 0.004), TW / 2 - 0.04, Y0 + 0.3, 0.02);
// I/O shroud
T(box(0.045, 0.16, 0.05, mat('#1b1e22', 0.4, 0.7), 0.004), TW / 2 - 0.055, Y0 + 0.72, -0.37);

// tower air cooler: fin stack + heatpipes + fan
const cooler = new THREE.Group();
cooler.position.set(TW / 2 - 0.12, Y0 + 0.62, -0.17);
tower.add(cooler);
const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.15, 0.0015), heatsink, 26);
for (let i = 0; i < 26; i++) { dummy.position.set(0, 0, -0.04 + i * 0.0032); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); fins.setMatrixAt(i, dummy.matrix); }
cooler.add(fins);
T(box(0.144, 0.012, 0.09, mat('#c9ccd0', 0.25, 0.9), 0.004), 0, 0.08, 0.002, cooler);
const copper = mat('#b8733f', 0.3, 0.9);
for (let i = 0; i < 4; i++) T(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 10), copper), 0.04 - i * 0.012, -0.02, -0.048, cooler);

const rgbParts = [];
function fan(parent, x, y, z, rot, size = 0.12) {
  const g = new THREE.Group();
  g.position.set(x, y, z); g.rotation.set(rot[0], rot[1], rot[2]);
  const frame = box(size, size, 0.025, mat('#111316', 0.6, 0.2), 0.008);
  g.add(frame);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.46, size * 0.46, 0.026, 40), mat('#050607', 0.9));
  hole.rotation.x = Math.PI / 2; g.add(hole);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(size * 0.46, 0.004, 8, 48), rgbMat());
  ring.position.z = 0.014; g.add(ring);
  const ring2 = ring.clone(); ring2.position.z = -0.014; g.add(ring2);
  const blades = new THREE.Group();
  const bladeMat = new THREE.MeshStandardMaterial({ color: '#dfe7ef', roughness: 0.3, transparent: true, opacity: 0.55, emissive: '#00ADD8', emissiveIntensity: 0.25 });
  rgbParts.push(bladeMat);
  for (let b = 0; b < 9; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(size * 0.36, size * 0.12, 0.002), bladeMat);
    blade.position.x = size * 0.22; blade.rotation.x = 0.5;
    const pivot = new THREE.Group(); pivot.rotation.z = (b / 9) * Math.PI * 2; pivot.add(blade);
    blades.add(pivot);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.15, size * 0.15, 0.02, 24), mat('#15181b', 0.5));
  hub.rotation.x = Math.PI / 2; blades.add(hub);
  g.add(blades);
  fans.push(blades);
  parent.add(g);
  return g;
}
const fans = [];
fan(cooler, 0, 0, 0.055, [0, 0, 0], 0.13);                 // cooler fan
for (const y of [0.3, 0.48, 0.66]) fan(tower, 0, Y0 + y + 0.02, TD / 2 - 0.035, [0, 0, 0]); // front intakes
fan(tower, 0.02, Y0 + 0.7, -TD / 2 + 0.03, [0, 0, 0]);    // rear exhaust
for (const z of [-0.2, -0.06]) fan(tower, 0.01, Y0 + TH - 0.03, z, [Math.PI / 2, 0, 0]); // top exhaust

// RAM: four sticks with diffused RGB tops
for (let i = 0; i < 4; i++) {
  const z = -0.05 + i * 0.016;
  T(box(0.034, 0.13, 0.007, mat('#15181b', 0.45, 0.6), 0.002), TW / 2 - 0.05, Y0 + 0.62, z);
  const ramGlow = rgbMat(); ramGlow.emissiveIntensity = 0.7;
  T(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.014, 0.0075), ramGlow), TW / 2 - 0.05, Y0 + 0.69, z);
}

// graphics card: long shroud, backplate up, lit edge facing the glass
const gpu = new THREE.Group();
gpu.position.set(TW / 2 - 0.1, Y0 + 0.36, 0.01);
tower.add(gpu);
T(box(0.14, 0.055, 0.52, mat('#1a1d21', 0.35, 0.7), 0.01), 0, 0, 0, gpu);
T(box(0.14, 0.004, 0.52, mat('#2a2e33', 0.3, 0.85), 0.002), 0, 0.03, 0, gpu);   // backplate
T(new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.012, 0.36), rgbMat()), -0.071, 0.01, 0.02, gpu); // light bar
const logoBar = T(box(0.002, 0.02, 0.09, mat('#c9ccd0', 0.3, 0.9), 0), -0.071, -0.012, -0.16, gpu);
// GPU fans underneath (seen from the side as dark discs)
for (const z of [-0.16, 0, 0.16]) {
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 32), mat('#0b0c0e', 0.6));
  T(d, 0, -0.03, z, gpu);
}
// PCIe bracket
T(box(0.01, 0.14, 0.04, mat('#9ca2a8', 0.3, 0.9), 0.002), 0.02, 0.02, -0.29, gpu);

// PSU shroud with a small cut-out and badge
T(box(TW - 0.012, 0.15, TD - 0.03, steelIn, 0.006), 0, Y0 + 0.08, 0);
T(box(0.002, 0.03, 0.1, mat('#c9ccd0', 0.3, 0.9), 0), -TW / 2 + 0.01, Y0 + 0.08, 0.2);

// sleeved cables: 24-pin and GPU power
const cableMat = mat('#16181b', 0.85);
const tube = (pts, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 10), cableMat);
T(tube([[TW / 2 - 0.035, Y0 + 0.16, 0.14], [TW / 2 - 0.07, Y0 + 0.26, 0.16], [TW / 2 - 0.05, Y0 + 0.5, 0.17], [TW / 2 - 0.04, Y0 + 0.58, 0.14]], 0.012), 0, 0, 0);
T(tube([[TW / 2 - 0.035, Y0 + 0.16, -0.05], [TW / 2 - 0.09, Y0 + 0.24, -0.02], [TW / 2 - 0.12, Y0 + 0.36, 0.2]], 0.008), 0, 0, 0);

// soft light inside the case
const caseLight = new THREE.PointLight('#00ADD8', 1.4, 0.9, 2);
caseLight.position.set(-0.05, Y0 + 0.5, 0.05);
tower.add(caseLight);
const stripMat = rgbMat();
T(new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, TD - 0.1), stripMat), -TW / 2 + 0.02, Y0 + TH - 0.02, 0);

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
const labelMat = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.22 });
const setLabel = () => { const t = canLabel(); labelMat.map = t; labelMat.emissiveMap = t; labelMat.needsUpdate = true; };
setLabel();
document.fonts.ready.then(setLabel);
const lidTex = new THREE.TextureLoader().load('models/textures/can-top.jpg');
lidTex.colorSpace = THREE.SRGBColorSpace;
fbx.load('models/monster-can.fbx', (obj) => {
  const b3 = new THREE.Box3().setFromObject(obj);
  const s = 0.17 / b3.getSize(new THREE.Vector3()).y;
  obj.scale.setScalar(s);
  obj.position.y = -b3.min.y * s;
  const alu = mat('#c4c9cf', 0.22, 0.95);
  const lid = new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.25, metalness: 0.85 });
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.material = [alu, labelMat, lid];
  });
  drink.add(obj);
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
const shade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 24, 1, true), mat('#15191d', 0.5, 0.4, { side: THREE.DoubleSide }));
shade.position.set(0.4, 0.62, 0.05); shade.rotation.z = 0.5; lamp.add(shade);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 16), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }));
bulb.position.set(0.39, 0.58, 0.05); lamp.add(bulb);
const lampLight = new THREE.SpotLight('#ffcf8a', 9, 3.2, 0.9, 0.6, 1.6);
lampLight.position.set(-0.72, 0.58, -0.25);
lampLight.target.position.set(-0.5, 0, 0.2);
lampLight.castShadow = true;
lampLight.shadow.mapSize.set(1024, 1024);
lampLight.shadow.bias = -0.0004;
world.add(lampLight, lampLight.target);

// ---------- lights ----------
scene.add(new THREE.HemisphereLight('#4a6a85', '#0a0e12', 0.55));
const key = new THREE.DirectionalLight('#c8d8ff', 0.9);
key.position.set(2.5, 4, 3);
key.castShadow = true;
key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2, bottom: -1.5 });
key.shadow.bias = -0.0003;
scene.add(key);
const rim = new THREE.DirectionalLight('#00ADD8', 0.6);
rim.position.set(-3, 2, -3);
scene.add(rim);

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.45, 0.5, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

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
  const same = w === layout.w && h === layout.h;
  layout.w = w; layout.h = h;
  if (!same) {
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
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
document.fonts.load('22px "JetBrains Mono"').then(() => { fontsReady = true; nvim.dirty = true; });
if (reduceMotion) nvim.typed = nvim.target;

function tick() {
  const raw = Math.min(clock.getDelta(), 0.5);
  const dt = Math.min(raw, 0.05);
  const t = clock.elapsedTime;

  if (fontsReady && !reduceMotion) {
    // step the typist in small slices so it keeps pace even at low frame rates
    for (let left = raw; left > 0; left -= 0.03) nvim.update(Math.min(left, 0.03));
  }
  if (fontsReady) {
    if (nvim.draw()) screenTex.needsUpdate = true;
  }

  // keys spring back
  let moved = false;
  for (let i = 0; i < keyDepth.length; i++) if (keyDepth[i] > 0) { keyDepth[i] = Math.max(0, keyDepth[i] - dt * 9); moved = true; }
  if (moved) placeKeys();
  if (!reduceMotion) glowTex.offset.x = (t * 0.12) % 1;

  // fans + RGB
  if (!reduceMotion) for (const f of fans) f.rotation.z += dt * 9;
  const hue = (t * 0.04) % 1;
  rgbMats.forEach((m, i) => m.emissive.setHSL((hue + i * 0.015) % 1, 0.9, 0.5));
  rgbParts.forEach((m) => m.emissive.setHSL(hue, 0.9, 0.5));
  caseLight.color.setHSL(hue, 0.9, 0.5);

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
    composer.render();
    camera.position.copy(savedPos);
    camera.lookAt(controls.target);
  } else {
    layout.lastP !== 0 && layout();
    layout.lastP = 0;
    composer.render();
  }
  if (progress > 0) layout.lastP = progress;
  if (!tick.shown) { tick.shown = true; requestAnimationFrame(() => document.documentElement.classList.add('scene-ready')); }
  requestAnimationFrame(tick);
}
tick();
