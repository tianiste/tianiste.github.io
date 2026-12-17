// The PC on the desk: a mid-tower with its glass side facing the monitor.
// Parts are laid out in real millimetres (ATX board, 140 mm intakes, 300 mm graphics card)
// and static pieces are merged per material, so all this detail costs only a few draw calls.
import * as THREE from '../vendor/three/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/three/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from '../vendor/three/utils/BufferGeometryUtils.js';

const MM = 0.00195;                                   // one millimetre in scene units
const TW = 0.42, TH = 0.9, TD = 0.84, Y0 = 0.02;      // case size, Y0 = case floor
const BX = 0.185, ZR = -0.4, YT = Y0 + 0.765;         // motherboard surface, rear edge, top edge
const BOARD_W = 244, BOARD_H = 305;
// board coordinates: mm from the rear edge, mm down from the top, mm out toward the glass
const bz = (mm) => ZR + mm * MM, by = (mm) => YT - mm * MM, bx = (mm) => BX - mm * MM;

const std = (color, roughness, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// traces, pads, tiny components and silkscreen
function boardTexture() {
  const K = 4;
  return canvasTexture(BOARD_W * K, BOARD_H * K, (g, W, H) => {
    const rnd = random(11);
    g.fillStyle = '#0d1013'; g.fillRect(0, 0, W, H);
    g.lineWidth = 1.5;
    for (let i = 0; i < 90; i++) {                     // bundles of traces with 45 degree bends
      let x = rnd() * W, y = rnd() * H;
      const n = 3 + Math.floor(rnd() * 7), horizontal = rnd() > 0.5;
      const a = 40 + rnd() * 200, b = 20 + rnd() * 90, c = 40 + rnd() * 200, flip = rnd() > 0.5 ? 1 : -1;
      g.strokeStyle = rnd() > 0.4 ? '#1a2127' : '#151b20';
      for (let k = 0; k < n; k++) {
        const o = k * 5;
        g.beginPath();
        if (horizontal) { g.moveTo(x, y + o); g.lineTo(x + a, y + o); g.lineTo(x + a + b, y + o + b * flip); g.lineTo(x + a + b + c, y + o + b * flip); }
        else { g.moveTo(x + o, y); g.lineTo(x + o, y + a); g.lineTo(x + o + b * flip, y + a + b); g.lineTo(x + o + b * flip, y + a + b + c); }
        g.stroke();
      }
    }
    for (let i = 0; i < 1100; i++) { g.fillStyle = rnd() > 0.5 ? '#4b4330' : '#2a2f33'; g.beginPath(); g.arc(rnd() * W, rnd() * H, 1.1 + rnd(), 0, 7); g.fill(); }
    const parts = ['#7a6a4c', '#1c1c1e', '#5b4c38', '#8d8f90', '#202326'];
    for (let i = 0; i < 70; i++) {                     // rows of tiny capacitors and resistors
      const x = rnd() * W, y = rnd() * H, n = 2 + Math.floor(rnd() * 7), up = rnd() > 0.5;
      for (let k = 0; k < n; k++) {
        const px = x + (up ? 0 : k * 11), py = y + (up ? k * 11 : 0);
        g.fillStyle = '#9b9d9e'; g.fillRect(px, py, up ? 9 : 5, up ? 5 : 9);
        g.fillStyle = parts[Math.floor(rnd() * parts.length)]; g.fillRect(px + (up ? 2 : 0), py + (up ? 0 : 2), 5, 5);
      }
    }
    const text = (s, x, y, size = 13) => { g.fillStyle = '#a9b0b5'; g.font = `500 ${size}px "IBM Plex Mono", monospace`; g.fillText(s, x * K, y * K); };
    text('CPU_FAN1', 150, 7); text('CPU_OPT', 178, 7); text('DIMM_A1 A2 B1 B2', 163, 165, 11);
    text('ATX_PWR1', 214, 122, 11); text('M2_1', 60, 165); text('PCI_E1', 40, 193); text('PCI_E2', 40, 268);
    text('M2_2', 60, 243); text('JAUD1', 10, 301, 11); text('JUSB2  JUSB3  JFP1', 120, 301, 11); text('SATA5 6', 214, 262, 11);
    g.strokeStyle = '#7f878c'; g.lineWidth = 1.5;
    for (const [x, y, w, h] of [[74, 50, 76, 76], [164, 20, 37, 139], [230, 58, 12, 60], [48, 195, 96, 10]]) g.strokeRect(x * K, y * K, w * K, h * K);
  });
}

// a small round LCD on the pump, like current liquid coolers have
function pumpTexture() {
  return canvasTexture(256, 256, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    g.lineCap = 'round'; g.lineWidth = 9;
    g.strokeStyle = '#1b2a33'; g.beginPath(); g.arc(128, 128, 94, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
    g.strokeStyle = '#6fd6ee'; g.beginPath(); g.arc(128, 128, 94, Math.PI * 0.75, Math.PI * 1.36); g.stroke();
    g.fillStyle = '#eef6f8'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '500 78px "IBM Plex Sans Condensed", sans-serif'; g.fillText('41°', 136, 122);
    g.fillStyle = '#8fa3ad'; g.font = '500 24px "IBM Plex Sans Condensed", sans-serif'; g.fillText('CPU', 128, 178);
  });
}

// staggered round holes; `t` is an alpha map for the front, or a painted pattern for solid panels
function perforated(hole, solid, repeatX, repeatY, srgb, radius = 2.6) {
  const t = canvasTexture(256, 256, (g) => {
    g.fillStyle = solid; g.fillRect(0, 0, 256, 256); g.fillStyle = hole;
    for (let r = 0; r < 32; r++) for (let x = r % 2 ? 4 : 0; x <= 256; x += 8) { g.beginPath(); g.arc(x, r * 8 + 4, radius, 0, 7); g.fill(); }
  }, srgb);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeatX, repeatY);
  return t;
}

// one impeller as a single mesh: swept, twisted blades like a real case fan
function bladeGeometry(size, count = 9) {
  const r0 = size * 0.16, r1 = size * 0.445, R = 8, C = 5, pos = [], idx = [];
  for (let b = 0; b < count; b++) {
    const base = pos.length / 3, a0 = (b / count) * Math.PI * 2;
    for (let i = 0; i <= R; i++) {
      const t = i / R, r = r0 + (r1 - r0) * t, chord = 0.62 - 0.1 * t, sweep = 0.55 * t * t;
      for (let j = 0; j <= C; j++) {
        const u = j / C - 0.5, a = a0 + sweep + u * chord;
        pos.push(Math.cos(a) * r, Math.sin(a) * r, (-u * 0.15 + (0.25 - u * u) * 0.05) * size * (1 - 0.25 * t));
      }
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      const p = base + i * (C + 1) + j, q = p + C + 1;
      idx.push(p, q, p + 1, q, q + 1, p + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); // merging needs matching attributes
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function frameGeometry(size, depth) {
  const h = size / 2, c = size * 0.07, s = new THREE.Shape();
  s.moveTo(-h + c, -h); s.lineTo(h - c, -h); s.quadraticCurveTo(h, -h, h, -h + c); s.lineTo(h, h - c); s.quadraticCurveTo(h, h, h - c, h);
  s.lineTo(-h + c, h); s.quadraticCurveTo(-h, h, -h, h - c); s.lineTo(-h, -h + c); s.quadraticCurveTo(-h, -h, -h + c, -h);
  const ring = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(p); };
  ring(0, 0, size * 0.465);
  for (const x of [-1, 1]) for (const y of [-1, 1]) ring(x * size * 0.437, y * size * 0.437, size * 0.018);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export function createPC({ small, rgbMat, envMap }) {
  const tower = new THREE.Group();
  const fans = [], rgbParts = [];

  // ---------- materials ----------
  const steel = std('#23272c', 0.42, 0.4);
  // inside the case less of the room's light arrives, so reflections are weaker there
  const inside = { envMap, envMapIntensity: 1.3 };
  const inner = std('#1a1d21', 0.62, 0.35, inside);
  const plastic = std('#101215', 0.5, 0.05, inside);
  const soft = std('#0a0b0d', 0.85, 0, inside);
  const dark = std('#2a2e34', 0.36, 0.85, inside);             // black anodised aluminium
  const alu = std('#8e959c', 0.32, 0.95, inside);
  const nickel = std('#d3d7da', 0.18, 1, inside);
  const gold = std('#b58f45', 0.35, 0.95, inside);
  const sleeve = std('#17191c', 0.8), sleeveLight = std('#5d656d', 0.75);
  const chip = std('#15171a', 0.35, 0.1, inside);

  // ---------- static parts, merged per material ----------
  const batches = new Map();
  const put = (m, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {}; g.clearGroups();
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m).push(g);
  };
  const block = (m, w, h, d, x, y, z, r = 0) => put(m, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), x, y, z);
  // a part on the board: from/to in mm along z, down from the top, and out of the board
  const part = (m, z0, z1, y0, y1, o0, o1, r = 0) =>
    block(m, (o1 - o0) * MM, (y1 - y0) * MM, (z1 - z0) * MM, bx((o0 + o1) / 2), by((y0 + y1) / 2), bz((z0 + z1) / 2), r);
  // cylinders: standing on the board (x), upright (y) or front to back (z)
  const rod = (m, r, len, x, y, z, axis = 'x', seg = 16) =>
    put(m, new THREE.CylinderGeometry(r, r, len, seg), x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0);
  const tube = (m, pts, r, seg = 22, sides = 6) =>
    put(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, sides));
  const screw = (z, y, o, r = 2.6) => { rod(nickel, r * MM, 1.4 * MM, bx(o), by(y), bz(z), 'x', 12); part(soft, z - r * 0.7, z + r * 0.7, y - 0.4, y + 0.4, o + 0.6, o + 0.9); };
  const loose = (geo, m, parent = tower) => { const mesh = new THREE.Mesh(geo, m); mesh.receiveShadow = true; parent.add(mesh); return mesh; };

  // ---------- case ----------
  for (const x of [-TW / 2 + 0.05, TW / 2 - 0.05]) for (const z of [-TD / 2 + 0.08, TD / 2 - 0.08]) { rod(soft, 0.02, Y0, x, Y0 / 2, z, 'y', 24); rod(alu, 0.0215, 0.004, x, Y0 - 0.003, z, 'y', 24); }
  block(steel, 0.008, TH, TD, TW / 2, Y0 + TH / 2, 0, 0.003);
  block(steel, TW, 0.008, TD, 0, Y0 + 0.004, 0, 0.003);
  block(steel, TW, 0.01, TD, 0, Y0 + TH - 0.005, 0, 0.004);
  block(inner, TW, TH, 0.008, 0, Y0 + TH / 2, -TD / 2 + 0.004, 0.003);
  block(dark, 0.012, TH, 0.012, -TW / 2 + 0.006, Y0 + TH / 2, -TD / 2 + 0.006, 0.003);
  for (const y of [Y0 + 0.006, Y0 + TH - 0.006]) block(dark, 0.012, 0.012, TD, -TW / 2 + 0.006, y, 0, 0.003);
  for (const x of [-TW / 2 + 0.008, TW / 2 - 0.008]) block(steel, 0.016, TH, 0.02, x, Y0 + TH / 2, TD / 2, 0.004);
  for (const y of [Y0 + 0.008, Y0 + TH - 0.008]) block(steel, TW, 0.016, 0.02, 0, y, TD / 2, 0.004);
  // top dust filter
  const filter = loose(new THREE.PlaneGeometry(TW - 0.11, TD - 0.2), std('#8f969c', 0.75, 0.3, { map: perforated('#050607', '#262a2f', 6, 12, true) }));
  filter.rotation.x = -Math.PI / 2; filter.position.set(0, Y0 + TH + 0.0008, -0.02);
  // front panel: perforated so the intakes glow through
  const front = loose(new THREE.PlaneGeometry(TW - 0.03, TH - 0.03), std('#2a2e33', 0.6, 0.5, { alphaMap: perforated('#000', '#fff', 6, 14, false, 2.25), transparent: true, side: THREE.DoubleSide }));
  front.renderOrder = 1; // after everything behind it
  front.position.set(0, Y0 + TH / 2, TD / 2 + 0.004);
  // power button and front ports
  const led = new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0012, 8, 28), new THREE.MeshBasicMaterial({ color: '#dfe9ee' }));
  led.rotation.x = Math.PI / 2; led.position.set(0.14, Y0 + TH + 0.001, TD / 2 - 0.045); tower.add(led);
  rod(dark, 0.0075, 0.004, 0.14, Y0 + TH + 0.001, TD / 2 - 0.045, 'y', 24);
  for (const x of [0.085, 0.052]) { block(alu, 0.026, 0.0012, 0.013, x, Y0 + TH + 0.0004, TD / 2 - 0.045); block(soft, 0.023, 0.0014, 0.0095, x, Y0 + TH + 0.0006, TD / 2 - 0.045); }
  block(soft, 0.016, 0.0014, 0.006, 0.022, Y0 + TH + 0.0005, TD / 2 - 0.045, 0.0006);

  // tempered glass: black base so it only tints and reflects, plus the dark printed border real panels have
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(TD - 0.012, TH - 0.012), std('#000000', 0.04, 0, { transparent: true, opacity: 0.2, envMap, envMapIntensity: 4 }));
  glass.renderOrder = 2; glass.rotation.y = -Math.PI / 2; glass.position.set(-TW / 2 - 0.002, Y0 + TH / 2, 0); tower.add(glass);
  for (const [w, h, y, z] of [[TD, 0.026, Y0 + TH - 0.014, 0], [TD, 0.026, Y0 + 0.014, 0], [0.026, TH, Y0 + TH / 2, TD / 2 - 0.014], [0.026, TH, Y0 + TH / 2, -TD / 2 + 0.014]]) block(chip, 0.002, h, w, -TW / 2 - 0.001, y, z);

  // motherboard tray with rubber grommets
  block(inner, 0.004, TH - 0.18, TD - 0.14, BX + 0.016, Y0 + 0.16 + (TH - 0.18) / 2, -0.04);
  for (const y of [by(88), by(196)]) { block(soft, 0.008, 0.15, 0.034, BX + 0.013, y, 0.185, 0.0035); for (let i = -3; i <= 3; i++) block(plastic, 0.0095, 0.002, 0.03, BX + 0.013, y + i * 0.02, 0.185); }

  // ---------- motherboard ----------
  part(chip, 0, BOARD_W, 0, BOARD_H, -1.8, -0.1);
  const board = loose(new THREE.PlaneGeometry(BOARD_W * MM, BOARD_H * MM), std('#ffffff', 0.48, 0.15, { map: boardTexture(), ...inside }));
  board.rotation.y = -Math.PI / 2; board.position.set(BX, by(BOARD_H / 2), bz(BOARD_W / 2));
  for (const z of [7, 163, 238]) for (const y of [7, 165, 298]) screw(z, y, 0.8);
  // rear I/O cover, stepped, with an accent line
  part(dark, 0, 33, 12, 160, 0, 34, 0.006);
  part(plastic, 4, 41, 20, 132, 0, 25, 0.005);
  part(alu, 33, 34, 24, 128, 24, 34.6);
  for (let i = 0; i < 9; i++) part(soft, 5, 28, 100 + i * 5.5, 102.4 + i * 5.5, 33.4, 34.4);
  // power stage heatsinks: solid base with cut fins
  part(dark, 45, 68, 40, 136, 1, 12, 0.003);
  for (let i = 0; i < 16; i++) part(dark, 45, 67, 41 + i * 6, 45 + i * 6, 12, 28);
  part(dark, 62, 152, 10, 33, 1, 12, 0.003);
  for (let i = 0; i < 15; i++) part(dark, 63 + i * 6, 67 + i * 6, 11, 32, 12, 28);
  // chokes and solid capacitors around the socket
  for (let i = 0; i < 9; i++) { part(chip, 69.5, 76, 44 + i * 10, 51 + i * 10, 0, 6, 0.0015); part(alu, 70.5, 75, 45 + i * 10, 50 + i * 10, 6, 6.2); }
  for (let i = 0; i < 7; i++) part(chip, 79 + i * 10.5, 86 + i * 10.5, 35, 42, 0, 6, 0.0015);
  const can = (z, y, r = 3, h = 8) => { rod(plastic, r * MM, h * MM, bx(h / 2), by(y), bz(z), 'x', 14); rod(alu, r * 0.9 * MM, 0.4 * MM, bx(h + 0.2), by(y), bz(z), 'x', 14); };
  for (let i = 0; i < 8; i++) can(80 + i * 9, 135);
  for (let i = 0; i < 5; i++) can(157, 48 + i * 11);
  for (let i = 0; i < 6; i++) can(10 + (i % 3) * 8, 272 + Math.floor(i / 3) * 9, 2.8, 7);
  for (const [z, y] of [[214, 148], [222, 148], [206, 186], [214, 186], [150, 222], [158, 222]]) can(z, y);
  // 8-pin CPU power, fan headers
  for (const z of [36, 49]) part(plastic, z - 5.5, z + 5.5, 3, 12, 0, 13, 0.001);
  for (const z of [156, 180]) part(plastic, z, z + 10, 9, 13, 0, 7);
  // memory slots
  const SLOTS = [167, 176.5, 186, 195.5];
  for (const z of SLOTS) {
    part(plastic, z - 3.2, z + 3.2, 20, 159, 0, 8, 0.001);
    for (const y of [19, 157]) part(alu, z - 2.6, z + 2.6, y, y + 4, 0, 14);
  }
  // 24-pin, front USB, SATA
  part(plastic, 231, 241, 60, 114, 0, 12, 0.001);
  part(plastic, 231, 241, 128, 148, 0, 9, 0.001);
  for (const y of [204, 220]) { part(plastic, 232, 243, y, y + 13, 0, 11, 0.001); part(soft, 243, 243.4, y + 2, y + 11, 3, 8); }
  // M.2 heatsinks with machined grooves
  for (const [z0, z1, y0, y1] of [[58, 158, 168, 190], [54, 160, 246, 262]]) {
    part(dark, z0, z1, y0, y1, 1, 9, 0.003);
    for (let i = 0; i < 4; i++) part(soft, z0 + 14 + i * 4, z0 + 15.4 + i * 4, y0 + 2, y1 - 2, 8.8, 9.2);
    screw(z1 - 6, (y0 + y1) / 2, 9.2, 2.4);
  }
  // PCIe slots with steel armour
  for (const y of [199, 273]) { part(plastic, 50, 140, y, y + 8, 0, 11, 0.001); part(nickel, 49, 141, y - 0.6, y + 0.4, 0, 11.3); part(nickel, 49, 141, y + 7.6, y + 8.6, 0, 11.3); part(soft, 52, 138, y + 3, y + 5, 10.6, 11.2); }
  // chipset cover, two levels
  part(dark, 168, 238, 240, 294, 1, 9, 0.004);
  part(plastic, 176, 238, 248, 294, 9, 12, 0.003);
  for (let i = 0; i < 6; i++) part(soft, 182 + i * 5, 184 + i * 5, 252, 290, 11.8, 12.2);
  // battery, controllers, front panel headers
  rod(nickel, 10 * MM, 3 * MM, bx(3), by(284), bz(152), 'x', 32); rod(plastic, 11.5 * MM, 2 * MM, bx(1), by(284), bz(152), 'x', 32);
  for (const [z, y, s] of [[22, 250, 11], [36, 212, 9], [156, 206, 8], [212, 166, 10], [36, 288, 8]]) part(chip, z - s / 2, z + s / 2, y - s / 2, y + s / 2, 0, 1.6);
  for (let i = 0; i < 5; i++) { part(plastic, 46 + i * 22, 58 + i * 22, 299, 303, 0, 3); for (let k = 0; k < 5; k++) part(gold, 47 + k * 2.2 + i * 22, 47.8 + k * 2.2 + i * 22, 300.6, 301.4, 3, 8); }

  // ---------- memory: heatspreaders with a diffused light bar ----------
  SLOTS.forEach((z) => {
    part(dark, z - 3.4, z + 3.4, 22, 157, 7, 37, 0.002);
    for (let i = 0; i < 7; i++) part(soft, z - 3.6, z + 3.6, 34 + i * 17, 35.4 + i * 17, 12, 30);
    part(alu, z - 3.6, z + 3.6, 22, 157, 36, 37.2);
    const bar = loose(new RoundedBoxGeometry(6 * MM, 133 * MM, 6 * MM, 2, 0.003), rgbMat());
    bar.material.color.set('#3c4247'); bar.material.roughness = 0.5; bar.material.emissiveIntensity = 0.7;
    bar.position.set(bx(40), by(89.5), bz(z));
  });

  // ---------- liquid cooler: pump with a small screen ----------
  const PZ = 112, PY = 88;
  part(dark, PZ - 39, PZ + 39, PY - 39, PY + 39, 4, 9, 0.003);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { rod(nickel, 4.2 * MM, 9 * MM, bx(13), by(PY + a * 33), bz(PZ + b * 33), 'x', 18); rod(soft, 2 * MM, 0.5 * MM, bx(17.7), by(PY + a * 33), bz(PZ + b * 33), 'x', 6); }
  rod(dark, 32 * MM, 8 * MM, bx(13), by(PY), bz(PZ), 'x', 56);
  rod(plastic, 35 * MM, 34 * MM, bx(34), by(PY), bz(PZ), 'x', 56);
  rod(dark, 36 * MM, 4 * MM, bx(49), by(PY), bz(PZ), 'x', 56);
  const pumpRing = loose(new THREE.TorusGeometry(33.4 * MM, 1.5 * MM, 12, 72), rgbMat());
  pumpRing.material.emissiveIntensity = 1.3;
  pumpRing.rotation.y = Math.PI / 2; pumpRing.position.set(bx(51.2), by(PY), bz(PZ));
  const pumpMat = new THREE.MeshStandardMaterial({ color: '#050607', roughness: 0.08, emissive: '#ffffff', emissiveIntensity: 0.9 });
  const drawPump = () => { pumpMat.emissiveMap = pumpTexture(); pumpMat.needsUpdate = true; };
  drawPump(); document.fonts.ready.then(drawPump);
  const face = loose(new THREE.CircleGeometry(32 * MM, 56), pumpMat);
  face.rotation.y = -Math.PI / 2; face.position.set(bx(51.4), by(PY), bz(PZ));

  // radiator across the top, its three fans below it
  const RY = Y0 + 0.858, RX = -0.012;
  block(soft, 0.22, 0.046, 0.68, RX, RY, -0.05);
  for (const s of [-1, 1]) block(dark, 0.008, 0.054, 0.72, RX + s * 0.115, RY, -0.035, 0.002);
  block(dark, 0.234, 0.054, 0.05, RX, RY, 0.31, 0.006);
  block(dark, 0.234, 0.054, 0.018, RX, RY, -0.392, 0.004);
  for (let i = 0; i < 40; i++) block(alu, 0.0005, 0.03, 0.0035, RX - 0.1195, RY, -0.365 + i * 0.0165);
  // sleeved tubes with fittings
  const hose = std('#131518', 0.7);
  const ends = [[RX - 0.05, 0.31], [RX + 0.03, 0.31]];
  [[PY - 14, 0], [PY + 14, 1]].forEach(([y, i]) => {
    const [ex, ez] = ends[i];
    rod(nickel, 8.4 * MM, 12 * MM, bx(36), by(y), bz(PZ + 37), 'z', 22);
    rod(dark, 7.4 * MM, 12 * MM, bx(36), by(y), bz(PZ + 46), 'z', 22);
    rod(nickel, 8.4 * MM, 0.02, ex, RY - 0.034, ez, 'y', 22);
    rod(dark, 7.4 * MM, 0.022, ex, RY - 0.05, ez, 'y', 22);
    tube(hose, [[bx(36), by(y), bz(PZ + 46)], [bx(48 + i * 4), by(y), bz(PZ + 60)], [bx(66 - i * 10), by(y - 4), bz(PZ + 96)], [bx(80 - i * 22), by(y - 8), bz(PZ + 150)], [(bx(80 - i * 22) + ex) / 2, by(y - 24), 0.17 + i * 0.03], [ex, RY - 0.17 - i * 0.02, 0.29 + i * 0.012], [ex, RY - 0.05, ez]], 6.2 * MM, 64, 14);
  });

  // ---------- fans ----------
  const geoCache = {}, frames = [];
  const bladeMat = new THREE.MeshStandardMaterial({ color: '#4d565e', roughness: 0.38, emissive: '#00ADD8', emissiveIntensity: 0.12, ...inside, side: THREE.DoubleSide });
  rgbParts.push(bladeMat);
  const frameMat = std('#121417', 0.55, 0.1);
  function fan(x, y, z, rot, size) {
    const depth = 25 * MM;
    const geo = geoCache[size] ||= {
      frame: mergeGeometries([frameGeometry(size, depth), ...[0, 1, 2, 3].map((i) => {
        const g = new THREE.BoxGeometry(size * 0.46, 0.005, 0.004).toNonIndexed(); g.translate(size * 0.24, 0, -depth / 2 + 0.002); g.rotateZ(i * Math.PI / 2 + 0.5); return g;
      }), new THREE.CylinderGeometry(size * 0.16, size * 0.16, 0.004, 32).toNonIndexed().rotateX(Math.PI / 2).translate(0, 0, -depth / 2 + 0.002)]),
      blades: bladeGeometry(size),
      band: mergeGeometries([-1, 1].map((s) => new THREE.CylinderGeometry(size * 0.463, size * 0.463, 0.007, 72, 1, true).rotateX(Math.PI / 2).translate(0, 0, s * (depth / 2 - 0.0042)))),
      hub: new THREE.CylinderGeometry(size * 0.155, size * 0.165, depth * 0.7, 40).rotateX(Math.PI / 2),
      cap: new THREE.CircleGeometry(size * 0.12, 40),
    };
    const g = new THREE.Group();
    g.position.set(x, y, z); g.rotation.set(...rot); tower.add(g);
    g.updateMatrix(); frames.push(geo.frame.clone().applyMatrix4(g.matrix));
    const bandMat = rgbMat(); bandMat.side = THREE.DoubleSide; bandMat.emissiveIntensity = 1.4;
    loose(geo.band, bandMat, g);
    const spin = new THREE.Group(); g.add(spin);
    loose(geo.blades, bladeMat, spin);
    loose(geo.hub, frameMat, spin);
    loose(geo.cap, dark, spin).position.z = depth * 0.352;
    fans.push(spin);
  }
  for (const i of [0, 1, 2]) fan(0, Y0 + 0.165 + i * 0.277, 0.383, [0, 0, 0], 140 * MM);          // intakes
  for (const i of [0, 1, 2]) fan(RX, RY - 0.054, -0.268 + i * 0.228, [Math.PI / 2, 0, 0], 0.226);  // radiator
  fan(-0.045, by(84), -0.385, [0, 0, 0], 120 * MM);                                              // exhaust

  loose(mergeGeometries(frames), frameMat);

  // ---------- graphics card ----------
  const G0 = -2, G1 = 302, GT = 196, GB = 252;         // rear, front, top, bottom in board mm
  part(dark, G0, G1, GT, GT + 2, 6, 131, 0.0015);      // backplate
  for (let i = 0; i < 9; i++) part(soft, 226 + i * 7, 229.5 + i * 7, GT - 0.3, GT + 0.5, 22, 116);  // flow-through vents
  for (const [z, o] of [[14, 14], [14, 122], [112, 40], [112, 86], [158, 40], [158, 86], [292, 14], [292, 122]]) rod(nickel, 2 * MM, 0.8 * MM, bx(o), by(GT - 0.4), bz(z), 'y', 10);
  part(chip, G0 + 4, 212, GT + 3, GT + 5, 4, 118);     // circuit board
  part(gold, 54, 136, GT + 3.4, GT + 4.6, 2, 5);
  for (let z = 6; z < 298; z += 2.6) part(alu, z, z + 0.7, GT + 7, GB - 8, 10, 126);       // fin stack
  for (const y of [GT + 18, GT + 28]) for (const o of [40, 90]) rod(nickel, 3.2 * MM, 286 * MM, bx(o), by(y), bz(150), 'z', 12);
  part(plastic, G0, G1, GB - 8, GB, 6, 130, 0.004);    // fan shroud
  {                                                    // outer edge: rails with slanted windows onto the fins
    const s = new THREE.Shape(), L = (G1 - G0) * MM, H = (GB - GT - 2) * MM;
    s.moveTo(0, 0); s.lineTo(L, 0); s.lineTo(L, H * 0.8); s.lineTo(L - 0.02, H); s.lineTo(0, H); s.closePath();
    for (const [a, b] of [[0.04, 0.3], [0.73, 0.965]]) {
      const p = new THREE.Path(); p.moveTo(a * L + 0.018, H * 0.2); p.lineTo(a * L, H * 0.8); p.lineTo(b * L - 0.018, H * 0.8); p.lineTo(b * L, H * 0.2); p.closePath(); s.holes.push(p);
    }
    put(plastic, new THREE.ExtrudeGeometry(s, { depth: 4 * MM, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 2 }), bx(127), by(GB), bz(G0), 0, -Math.PI / 2, 0);
    part(alu, 92, 216, GT + 6, GT + 7.2, 131, 132.6); part(alu, 92, 216, GB - 9, GB - 7.8, 131, 132.6);
  }
  const nameMat = rgbMat(); nameMat.emissiveIntensity = 1.5;
  const drawName = () => {
    nameMat.emissiveMap = canvasTexture(512, 96, (g) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'italic 700 66px "IBM Plex Sans Condensed", sans-serif'; g.fillText('T I A N I S T E', 256, 50);
    });
    nameMat.needsUpdate = true;
  };
  drawName(); document.fonts.ready.then(drawName);
  const name = loose(new THREE.PlaneGeometry(104 * MM, 19.5 * MM), nameMat);
  name.rotation.y = -Math.PI / 2; name.position.set(bx(132.2), by((GT + GB) / 2 + 1), bz(153));
  const lightLine = loose(new THREE.BoxGeometry(1.2 * MM, 2 * MM, 286 * MM), rgbMat());
  lightLine.material.emissiveIntensity = 1.3; lightLine.position.set(bx(130.6), by(GB - 2), bz(148));
  for (const z of [52, 150, 248]) {                    // fans underneath
    rod(soft, 45 * MM, 1 * MM, bx(68), by(GB + 0.2), bz(z), 'y', 40);
    put(plastic, bladeGeometry(90 * MM, 11), bx(68), by(GB + 3), bz(z), Math.PI / 2);
    rod(dark, 15 * MM, 5 * MM, bx(68), by(GB + 2), bz(z), 'y', 24);
  }
  part(nickel, -6, -4.6, 192, 272, 2, 118);            // slot bracket
  // support post so the card doesn't sag
  rod(dark, 4.5 * MM, by(GB) - Y0 - 0.162, bx(112), (by(GB) + Y0 + 0.162) / 2, bz(286), 'y', 18);
  rod(nickel, 6.5 * MM, 5 * MM, bx(112), by(GB + 9), bz(286), 'y', 20); rod(soft, 12 * MM, 3 * MM, bx(112), Y0 + 0.164, bz(286), 'y', 28);

  // ---------- rear wall: slot covers and vents ----------
  for (let i = 0; i < 7; i++) { if (i === 0 || i === 1) continue; part(dark, -7, -5.5, 190 + i * 20.3, 207 + i * 20.3, 4, 118, 0.001); for (let k = 0; k < 6; k++) part(soft, -5.6, -5.2, 196 + i * 20.3, 201 + i * 20.3, 16 + k * 16, 28 + k * 16); }

  // the back, for anyone who turns the desk around
  {
    const BZ = -TD / 2 - 0.0008;
    const flat = (geo, m, x, y) => { const p = loose(geo, m); p.rotation.y = Math.PI; p.position.set(x, y, BZ); };
    const grille = (rx, ry) => std('#ffffff', 0.6, 0.3, { map: perforated('#040506', '#23272c', rx, ry, true) });
    flat(new THREE.CircleGeometry(0.108, 48), grille(5, 5), -0.045, by(84));
    flat(new THREE.PlaneGeometry(0.2, 0.12), grille(5, 3), -0.075, Y0 + 0.082);
    const back = (m, w, h, x, y, d = 0.004, r = 0) => block(m, w, h, d, x, y, BZ, r);
    const IX = bx(21);
    back(plastic, 0.074, 0.3, IX, by(88), 0.003);                       // port panel
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = by(32 + i * 15); back(alu, 0.027, 0.013, IX + s * 0.016, y); back(i < 2 ? gold : soft, 0.023, 0.005, IX + s * 0.016, y + 0.0018, 0.0046); }
    back(alu, 0.032, 0.027, IX - 0.014, by(98)); back(soft, 0.025, 0.02, IX - 0.014, by(98), 0.0046);  // network
    back(alu, 0.018, 0.0075, IX + 0.02, by(98), 0.004, 0.0018); back(soft, 0.0145, 0.004, IX + 0.02, by(98), 0.0046);
    for (const s of [-1, 1]) { rod(gold, 0.006, 0.016, IX + s * 0.014, by(116), BZ - 0.006, 'z', 14); for (const y of [130, 141, 152]) { rod(alu, 0.0068, 0.004, IX + s * 0.014, by(y), BZ, 'z', 20); rod(soft, 0.0038, 0.0046, IX + s * 0.014, by(y), BZ, 'z', 14); } }
    for (let i = 0; i < 7; i++) { const y = by(198.5 + i * 20.3); if (y < Y0 + 0.17) break; back(i < 2 ? nickel : dark, 0.235, 0.032, bx(62), y, 0.003, 0.001); if (i < 2) continue; for (let k = 0; k < 9; k++) back(soft, 0.014, 0.013, bx(14 + k * 12), y, 0.0036); }
    for (let i = 0; i < 4; i++) { back(soft, 0.034, 0.012, bx(22 + i * 24), by(198.5), 0.0038, 0.0015); }  // display outputs
    back(plastic, 0.056, 0.046, 0.075, Y0 + 0.1, 0.005, 0.002); back(soft, 0.042, 0.03, 0.075, Y0 + 0.1, 0.0062, 0.002);  // power socket and switch
    for (const x of [-0.011, 0, 0.011]) back(alu, 0.003, 0.009, 0.075 + x, Y0 + 0.1 + (x ? -0.003 : 0.005), 0.0068);
    back(plastic, 0.03, 0.022, 0.135, Y0 + 0.1, 0.007, 0.002);
  }

  // ---------- power supply cover ----------
  const SH = 0.152;
  block(inner, TW - 0.016, SH, 0.75, 0, Y0 + 0.008 + SH / 2, -0.038, 0.005);
  for (let i = 0; i < 30; i++) block(soft, 0.0015, 0.05, 0.005, -TW / 2 + 0.0076, Y0 + 0.085, -0.37 + i * 0.0125);
  block(alu, 0.0012, 0.0016, 0.7, -TW / 2 + 0.0076, Y0 + 0.138, -0.04);
  const lid = loose(new THREE.PlaneGeometry(0.3, 0.46), std('#ffffff', 0.65, 0.3, { map: perforated('#060708', '#1d2024', 5, 8, true) }));
  lid.rotation.x = -Math.PI / 2; lid.position.set(0.0, Y0 + 0.1608, -0.13);
  // a 2.5 inch drive on top
  block(dark, 0.136, 0.0137, 0.195, -0.1, Y0 + 0.168, -0.2, 0.003);
  block(alu, 0.09, 0.0006, 0.05, -0.1, Y0 + 0.1752, -0.2);

  // ---------- cables: individually sleeved, with combs ----------
  for (let i = 0; i < 12; i++) for (const layer of [0, 1]) {
    const y = by(62 + i * 4.4), o = 12 + layer * 4.4, m = i % 6 === 2 || i % 6 === 3 ? sleeveLight : sleeve;
    tube(m, [[bx(o), y, bz(234 + layer * 3)], [bx(o + 14), y, bz(238 + layer * 2)], [bx(o + 19), y, bz(256)], [bx(o + 10), y - 0.003, bz(282)], [bx(-6), y - 0.006, bz(300)]], 1.75 * MM);
  }
  part(plastic, 254, 257, 59, 113, 25, 40, 0.001);
  for (let i = 0; i < 8; i++) for (const layer of [0, 1]) {
    const z = bz(222 + i * 4.4), x = bx(134 + layer * 4.4), m = i === 3 || i === 4 ? sleeveLight : sleeve;
    tube(m, [[bx(126), by(GT + 8 + layer * 4.4), z], [x - 0.012, by(GT + 9 + layer * 4.4), z], [x - 0.018, by(GT + 24), z + 0.004], [x - 0.012, by(GB + 10), z + 0.02], [x + 0.02, Y0 + 0.22, z + 0.05], [x + 0.03, Y0 + 0.15, z + 0.055]], 1.75 * MM);
  }
  part(plastic, 220, 256, GT + 4, GT + 17, 116, 132, 0.001);
  block(soft, 0.05, 0.004, 0.1, bx(120), Y0 + 0.162, bz(267), 0.0018);

  for (const [m, list] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(list), m);
    mesh.castShadow = mesh.receiveShadow = true;
    tower.add(mesh);
  }

  // ---------- light ----------
  // the parts light the inside of the case; only what gets out through the glass reaches the desk
  const caseLight = new THREE.PointLight('#00ADD8', 1.5, 0.95, 2);
  caseLight.position.set(-0.16, Y0 + 0.66, 0.16);
  tower.add(caseLight);
  const caseSpill = new THREE.SpotLight('#00ADD8', 1.5, 1.8, 0.95, 0.9, 2);
  caseSpill.position.set(-0.14, Y0 + 0.5, 0);
  caseSpill.target.position.set(-1, 0.1, 0.1);
  caseSpill.castShadow = !small;
  caseSpill.shadow.mapSize.set(512, 512);
  caseSpill.shadow.camera.near = 0.05;
  caseSpill.shadow.bias = -0.001; caseSpill.shadow.normalBias = 0.012; caseSpill.shadow.radius = 5;
  tower.add(caseSpill, caseSpill.target);
  const strip = loose(new THREE.BoxGeometry(0.004, 0.004, TD - 0.1), rgbMat());
  strip.position.set(-TW / 2 + 0.02, Y0 + TH - 0.02, 0);

  return { tower, fans, rgbParts, caseLight, caseSpill };
}
