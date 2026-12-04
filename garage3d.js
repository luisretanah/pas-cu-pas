// The 3D car: one WebGL view, moved between the garage, the ride strip and the workshop lift.
// Model: Ferrari 458 Italia by vicent091036 (Sketchfab), as shipped in the three.js examples.
// The model has no mechanical parts, so the chassis, engine, gearbox, exhaust, suspension, radiators,
// battery and fuel tank are built here from simple shapes and sit where they do in the real car.
// The garage (home) is a pit box: a painted back wall with the car's name on it, a light strip,
// a glossy floor that mirrors it all. Cars without a 3D model stand in the bay as their photo.
// app.js talks to it through window.G3D once 'g3d-ready' fires; until then, and when WebGL
// or the network is missing, each container keeps its drawn SVG car (the fallback).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const BASE = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/models/gltf/';
const fail = why => window.dispatchEvent(new CustomEvent('g3d-fail', { detail: why }));

// Which meshes of the model make up each part he installs in the workshop (PARTS in data.js).
// Parts missing here are built in buildExtras().
const PART_MESHES = {
  scaun: ['leather', 'carpet', 'trim'],
  bord: ['interior_light', 'carbon_fibre_trim', 'carbon_fibre', 'blue'],
  volan: ['steering_wheel'],
  caroserie: ['body', 'chrome', 'grills', 'yellow_trim', 'plastic_gray', 'interior_dark', 'metal'],
  geam: ['glass'],
  far: ['lights', 'leds'],
  stop: ['lights_red', 'brakes'],
  stergator: ['wipers'],
};
const WHEELS = ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr'];
// Where each part comes from when it is installed (metres, car frame: y up, nose at -z), and
// where the camera looks from (angle around the car, height angle, distance factor).
const FROM = {
  sasiu: [0, 0.9, 0], suspensie: [0, 0.7, 0], frana: 'side', roata: 'side', motor: [0, 1.2, 0], cutie: [0, 0, 1.0], esapament: [0, 0, 1.1],
  radiator: [0, 0, -1.0], baterie: [0, 0.8, 0], rezervor: [0, 0.9, 0], bord: [0, 0.8, 0], volan: [0, 0.6, 0.2], scaun: [0, 0.9, 0],
  caroserie: [0, 1.3, 0], geam: [0, 0.9, 0], far: [0, 0, -0.8], stop: [0, 0, 0.8], stergator: [0, 0.6, 0],
};
const VIEW = {
  sasiu: [2.36, 1.12, 1], suspensie: [1.75, 1.2, 0.92], frana: [1.57, 1.3, 0.9], roata: [1.75, 1.3, 0.95], motor: [0.55, 0.95, 0.8], cutie: [0.3, 1.0, 0.8],
  esapament: [0.25, 1.12, 0.8], radiator: [2.75, 1.0, 0.82], baterie: [2.6, 0.92, 0.8], rezervor: [1.0, 0.9, 0.82], bord: [2.2, 0.9, 0.8], volan: [2.1, 0.9, 0.78],
  scaun: [1.7, 0.9, 0.8], caroserie: [2.36, 1.15, 1], geam: [2.5, 1.0, 0.92], far: [2.8, 1.25, 0.82], stop: [0.35, 1.25, 0.82], stergator: [2.6, 0.95, 0.82],
};

let renderer;
try {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no webgl');
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { fail('webgl'); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const canvas = renderer.domElement; canvas.className = 'g3d-canvas';

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0B0D11, 12, 24);
// A photo studio to reflect: long soft light strips overhead, darker walls. The strips are what
// draw the bright lines along a car's body in a showroom.
function studio() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x06070A);
  const light = (w, h, x, y, z, rx, ry, v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v * 1.03), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m); };
  light(9, 1.5, 0, 6, 0, Math.PI / 2, 0, 16);            // the main strip over the car
  light(9, 0.45, 0, 5.6, 3.4, Math.PI / 2, 0, 22);       // two thin ones beside it
  light(9, 0.45, 0, 5.6, -3.4, Math.PI / 2, 0, 22);
  light(12, 3, -10, 2.6, 0, 0, Math.PI / 2, 1.6);        // soft walls
  light(12, 3, 10, 2.6, 0, 0, -Math.PI / 2, 1.6);
  light(12, 2.4, 0, 2.2, 10, 0, Math.PI, 1.0);
  light(12, 2.4, 0, 2.2, -10, 0, 0, 2.2);
  light(30, 30, 0, -0.5, 0, -Math.PI / 2, 0, 0.12);      // a dim floor
  return s;
}
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio(), 0.035).texture;
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(4.6, 1.6, -4.6);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.45, 0); controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = false;
controls.minPolarAngle = 0.85; controls.maxPolarAngle = 1.45; controls.autoRotateSpeed = 1.2;

const grid = new THREE.GridHelper(30, 60, 0x3A4252, 0x232936);
grid.material.transparent = true; grid.material.opacity = 0.4; grid.material.depthWrite = false;
scene.add(grid);
// A polished dark turntable with a lit edge.
const floor = new THREE.Mesh(new THREE.CircleGeometry(3.25, 96), new THREE.MeshStandardMaterial({ color: 0x0C0E13, roughness: 0.28, metalness: 0.75 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.001; scene.add(floor);
const rim = new THREE.Mesh(new THREE.RingGeometry(3.25, 3.3, 128), new THREE.MeshBasicMaterial({ color: 0x8FA3C4, transparent: true, opacity: 0.55 }));
rim.rotation.x = -Math.PI / 2; rim.position.y = 0.001; scene.add(rim);
const spot = new THREE.SpotLight(0xffffff, 30, 12, 0.6, 0.6); spot.position.set(0, 6, 0); scene.add(spot);

/* ---------- the pit box (home) ---------- */
// Everything here is in metres. The camera stands at +z and looks at the back wall, the car turns on the spot.
const room = new THREE.Group(); room.visible = false; scene.add(room);
const WALL_W = 34, WALL_H = 5.6, INK_W = 12, WALL_Z = -4.6, CAM_Y = 1.4, LOOK_Y = 0.92;
const wallCv = document.createElement('canvas'); wallCv.width = 2048; wallCv.height = 1024;
const wallTex = new THREE.CanvasTexture(wallCv); wallTex.colorSpace = THREE.SRGBColorSpace; wallTex.anisotropy = 4; wallTex.wrapS = THREE.RepeatWrapping;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(WALL_W, WALL_H), new THREE.MeshBasicMaterial({ map: wallTex, fog: false, toneMapped: false }));
wall.position.set(0, WALL_H / 2, WALL_Z); room.add(wall);
const inkCv = document.createElement('canvas'); inkCv.width = 2048; inkCv.height = Math.round(2048 * WALL_H / INK_W);
const inkTex = new THREE.CanvasTexture(inkCv); inkTex.colorSpace = THREE.SRGBColorSpace; inkTex.anisotropy = 4;
const ink = new THREE.Mesh(new THREE.PlaneGeometry(INK_W, WALL_H), new THREE.MeshBasicMaterial({ map: inkTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
ink.position.set(0, WALL_H / 2, WALL_Z + 0.02); ink.layers.set(1); camera.layers.enable(1); room.add(ink);
// The wall without lettering is painted once: concrete lit from the strip above, a dark lower band, the three Turbo stripes.
let wallBase = null, wallTag = '', inkTop = 4.05; // inkTop: how high on the wall he can see, under the top bar
function wallBlank() {
  const c = document.createElement('canvas'); c.width = wallCv.width; c.height = wallCv.height;
  const g = c.getContext('2d'), W = c.width, H = c.height;
  // drawn in metres, the floor at the bottom
  g.save(); g.scale(W / WALL_W, H / WALL_H);
  const y = m => WALL_H - m, mid = WALL_W / 2;
  const bg = g.createLinearGradient(0, 0, 0, WALL_H); bg.addColorStop(0, '#2B3445'); bg.addColorStop(0.5, '#1D2431'); bg.addColorStop(1, '#141922');
  g.fillStyle = bg; g.fillRect(0, 0, WALL_W, WALL_H);
  const pool = g.createRadialGradient(mid, y(3.9), 0, mid, y(3.2), 6.5);
  pool.addColorStop(0, 'rgba(150, 175, 225, .42)'); pool.addColorStop(0.5, 'rgba(110, 135, 190, .14)'); pool.addColorStop(1, 'rgba(110, 135, 190, 0)');
  g.fillStyle = pool; g.fillRect(0, 0, WALL_W, WALL_H);
  // concrete: panel joints (evenly, so the wall repeats without a seam) and a fine grain
  g.fillStyle = 'rgba(0, 0, 0, .22)';
  for (let k = 0; k < 9; k++) g.fillRect((k + 0.5) * WALL_W / 9, 0, 0.03, WALL_H);
  g.restore();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255, 255, 255, .035)' : 'rgba(0, 0, 0, .09)'; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.4, 1 + rnd() * 2.4); }
  // the lower band and the stripes of the Turbo mark running along it
  const py = m => Math.round(H - m * H / WALL_H);
  g.fillStyle = 'rgba(8, 10, 14, .62)'; g.fillRect(0, py(1.02), W, H - py(1.02));
  [['#FF6A2B', 1.2], ['#2E8BFF', 1.11], ['#23C483', 1.02]].forEach(([col, m]) => { g.fillStyle = col; g.fillRect(0, py(m + 0.062), W, py(m) - py(m + 0.062)); });
  g.fillStyle = 'rgba(0, 0, 0, .35)'; g.fillRect(0, py(0.1), W, H - py(0.1));
  return c;
}
function paintWall(tag) {
  if (tag != null) wallTag = String(tag);
  if (!wallBase) { wallBase = wallBlank(); wallCv.getContext('2d').drawImage(wallBase, 0, 0); wallTex.needsUpdate = true; }
  const g = inkCv.getContext('2d'), W = inkCv.width, H = inkCv.height, u = W / INK_W, y = m => H - m * u;
  g.clearRect(0, 0, W, H);
  if (wallTag) {
    // the car's name, painted on the wall as high as a person: as big as the wall between the car's roof and the lights allows
    const cap = Math.max(0.9, Math.min(1.9, inkTop - 2.05)), mid = inkTop - 0.12 - cap / 2;
    let px = cap / 0.72 * u; const font = p => `italic 800 ${p}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    g.font = font(px); const w = g.measureText(wallTag).width, maxW = 6.5 * u;
    if (w > maxW) px *= maxW / w;
    g.font = font(px); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const base = y(mid) + px * 0.36, top = base - px * 0.72;
    const fill = g.createLinearGradient(0, top, 0, base); fill.addColorStop(0, 'rgba(236, 242, 255, .5)'); fill.addColorStop(1, 'rgba(236, 242, 255, .16)');
    g.fillStyle = 'rgba(0, 0, 0, .32)'; g.fillText(wallTag, W / 2 + px * 0.012, base + px * 0.018);
    g.fillStyle = fill; g.fillText(wallTag, W / 2, base);
  }
  inkTex.needsUpdate = true;
}
paintWall('');
if (document.fonts && document.fonts.load) document.fonts.load('italic 800 100px "Barlow Condensed"').then(() => paintWall(), () => {});
// One light strip over the bay, and its glow.
const strip = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.07, 0.3), new THREE.MeshBasicMaterial({ color: 0xF4F8FF, fog: false, toneMapped: false }));
strip.position.set(0, 4.06, -2.6); room.add(strip);
const glowCv = document.createElement('canvas'); glowCv.width = 256; glowCv.height = 64;
{ const g = glowCv.getContext('2d'), gr = g.createRadialGradient(128, 32, 0, 128, 32, 128); gr.addColorStop(0, 'rgba(190, 210, 255, .55)'); gr.addColorStop(1, 'rgba(190, 210, 255, 0)'); g.setTransform(1, 0, 0, 0.25, 0, 24); g.fillStyle = gr; g.fillRect(0, -100, 256, 300); }
const glow = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowCv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
glow.position.set(0, 4.06, -2.65); room.add(glow);
// The floor: a mirror under a coat of dark paint, so the wall, the light and the car show in it.
const mirror = new Reflector(new THREE.PlaneGeometry(44, 30), { textureWidth: 1024, textureHeight: 1024, color: 0x7C8798, clipBias: 0.003 });
mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, -0.012, 2); room.add(mirror);
const coatCv = document.createElement('canvas'); coatCv.width = coatCv.height = 1024;
{
  const g = coatCv.getContext('2d'), N = 1024, u = N / 24; // 24 m square, the car in the middle
  g.fillStyle = 'rgba(9, 11, 15, .8)'; g.fillRect(0, 0, N, N);
  // where the light falls the paint is thinner and the mirror shows through
  g.globalCompositeOperation = 'destination-out';
  const pool = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, 8.5 * u); pool.addColorStop(0, 'rgba(0, 0, 0, .5)'); pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = pool; g.fillRect(0, 0, N, N);
  g.globalCompositeOperation = 'source-over';
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(0, 0, 0, ${0.05 + rnd() * 0.12})`; g.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 5, 1 + rnd() * 2); }
}
const coatTex = new THREE.CanvasTexture(coatCv); coatTex.colorSpace = THREE.SRGBColorSpace; coatTex.anisotropy = 8;
const coat = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshBasicMaterial({ map: coatTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
coat.rotation.x = -Math.PI / 2; coat.position.y = -0.006; coat.renderOrder = 1; room.add(coat);
// beyond the painted square the floor is simply dark
const far = new THREE.Mesh(new THREE.RingGeometry(11.9, 40, 48), new THREE.MeshBasicMaterial({ color: 0x090B0F, fog: false, toneMapped: false }));
far.rotation.x = -Math.PI / 2; far.position.y = -0.007; room.add(far);

/* ---------- cars without a 3D model: the photo stands in the bay ---------- */
const MODELS = { f458: true };
const texLoader = new THREE.TextureLoader(), photoTex = new Map();
const blobCv = document.createElement('canvas'); blobCv.width = 256; blobCv.height = 128;
{ const g = blobCv.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(0, 0, 0, .78)'); gr.addColorStop(0.6, 'rgba(0, 0, 0, .4)'); gr.addColorStop(1, 'rgba(0, 0, 0, 0)'); g.setTransform(1, 0, 0, 0.5, 0, 0); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
const blobTex = new THREE.CanvasTexture(blobCv);
function photoSlot() {
  const grp = new THREE.Group(); grp.visible = false;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xF0F0F0, transparent: true, alphaTest: 0.04, fog: false, toneMapped: false }));
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.9), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.set(0, 0.004, 0.2); sh.renderOrder = 2;
  grp.add(sh, pic); scene.add(grp);
  return { grp, pic, id: null, a: 0.45 };
}
function sizeSlot(s) { const W = Math.max(2.9, Math.min(3.8, 3.6 * Math.sqrt(0.45 / s.a))) * (mode === 'strip' ? 0.74 : 1); s.pic.scale.set(W, W * s.a, 1); s.pic.position.y = W * s.a / 2 - 0.03; s.grp.children[0].scale.setScalar(W / 4.7); }
const slots = [photoSlot(), photoSlot()];
function loadPhoto(id) {
  if (photoTex.has(id)) return Promise.resolve(photoTex.get(id));
  return new Promise((res, rej) => texLoader.load(`pics/cars/${id}.webp`, t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; photoTex.set(id, t);
    for (const [k, old] of photoTex) { if (photoTex.size <= 10) break; if (k !== id && !slots.some(s => s.id === k)) { old.dispose(); photoTex.delete(k); } }
    res(t);
  }, undefined, rej));
}
let carId = 'f458', actor = null, swap = null; // actor: what stands in the bay now (the model or a photo); swap: one car leaving, one arriving
function setLive() { if (host) host.classList.toggle('live', !!actor); }
function endSwap() { if (!swap) return; swap.out.visible = false; swap.out.position.x = 0; swap.inn.position.x = 0; swap = null; }
// dir: +1 the next car comes in from the right, -1 from the left, 0 it is simply there
function setCar(id, dir = 0, tag) {
  if (tag != null) paintWall(tag);
  carId = id;
  const place = (next, late) => {
    if (carId !== id) return;
    endSwap();
    const prev = actor; actor = next;
    [car, slots[0].grp, slots[1].grp, ...[...extra.values()].map(m => m.grp)].forEach(o => { if (o && o !== next && o !== prev) o.visible = false; });
    if (next) { next.visible = true; next.position.x = 0; }
    if (is3d(next) && next !== prev) { spin = SPIN0; spinV = 0; }
    if (prev && prev !== next) {
      if (dir && !late && next && mode === 'show' && !calm) { swap = { out: prev, inn: next, dir, t0: performance.now() }; next.position.x = dir * 9; }
      else { prev.visible = false; prev.position.x = 0; }
    }
    idleAt = performance.now() + 1200; setLive(); applyBuild();
    // a kart or a bike is half a car long: the lift camera comes closer, so it fills the picture like a car does
    if (next && is3d(next)) { const L = new THREE.Box3().setFromObject(next).getSize(new THREE.Vector3()).z; const k = THREE.MathUtils.clamp(L / 4.4, 0.55, 1); if (Math.abs(k - sizeK) > 0.01) { sizeK = k; fit(); } }
  };
  if (MODELS[id]) return place(car);
  if (M3D[id]) {
    const have = extra.get(id);
    if (have) { have.used = performance.now(); return place(have.grp); }
    const arrive = m => { if (carId !== id) return; if (swap) return setTimeout(() => arrive(m), 80); m.used = performance.now(); place(m.grp, true); };
    loadModel(id).then(arrive, () => {});
  }
  loadPhoto(id).then(tex => {
    if (carId !== id) return;
    const slot = slots[0].grp === actor ? slots[1] : slots[0];
    if (swap && swap.out === slot.grp) endSwap();
    slot.id = id; slot.pic.material.map = tex; slot.pic.material.needsUpdate = true;
    slot.a = tex.image.height / tex.image.width; sizeSlot(slot);
    place(slot.grp);
  }, () => {});
}

/* ---------- small builders ---------- */
const mat = (color, roughness, metalness, more) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness }, more));
const MAT = {
  alu: mat(0xC4C9D0, 0.36, 1), darkAlu: mat(0x70757D, 0.48, 1), steel: mat(0xB4BAC2, 0.22, 1), chrome: mat(0xE8ECF0, 0.08, 1),
  black: mat(0x15171B, 0.6, 0.3), rubber: mat(0x0D0E11, 0.92, 0), red: mat(0xB3121A, 0.5, 0.35), spring: mat(0xD3181F, 0.35, 0.7),
  header: mat(0xA98C5E, 0.3, 1), tank: mat(0x3B4048, 0.42, 0.85), yellow: mat(0xF5C542, 0.5, 0.3), post: mat(0x2A3140, 0.6, 0.4),
};
const box = (w, h, d, m, x, y, z, r = 0.02) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.position.set(x, y, z); return o; };
function cyl(r1, r2, len, m, x, y, z, axis = 'y') {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 28), m);
  if (axis === 'z') o.rotation.x = Math.PI / 2; if (axis === 'x') o.rotation.z = -Math.PI / 2;
  o.position.set(x, y, z); return o;
}
function capsule(r, len, m, x, y, z, axis = 'z') {
  const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 24), m);
  if (axis === 'z') o.rotation.x = Math.PI / 2; if (axis === 'x') o.rotation.z = Math.PI / 2;
  o.position.set(x, y, z); return o;
}
function rod(a, b, r, m) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 14), m);
  o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o;
}
const pipe = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 12), m);
function finTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#8D949D'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#2B2F36';
  for (let i = 0; i < 128; i += 4) x.fillRect(0, i, 128, 2);
  x.fillStyle = '#B9C0C9'; for (let i = 0; i < 128; i += 16) x.fillRect(i, 0, 3, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// The mechanical parts, in the car's own frame: y up, nose at -z, front axle z -1.155, rear axle z 1.495.
function buildExtras() {
  const g = {}, grp = id => (g[id] = new THREE.Group());
  const AX = [-1.155, 1.495], WY = 0.358;

  const C = grp('sasiu'), A = MAT.alu; // an aluminium frame: floor, sills, rails front and back, hoops
  C.add(box(1.46, 0.025, 1.62, MAT.darkAlu, 0, 0.185, -0.08, 0.01), box(0.2, 0.13, 1.5, A, 0, 0.25, -0.1, 0.03));
  [-1, 1].forEach(s => {
    C.add(box(0.15, 0.2, 1.9, A, s * 0.76, 0.28, -0.05, 0.03), box(0.09, 0.12, 1.3, A, s * 0.36, 0.34, -1.5, 0.02), box(0.09, 0.12, 1.55, A, s * 0.58, 0.34, 1.45, 0.02));
    C.add(rod([s * 0.76, 0.3, -0.86], [s * 0.7, 0.72, -0.86], 0.035, A), rod([s * 0.76, 0.3, 0.6], [s * 0.66, 0.98, 0.6], 0.035, A));
    [AX[0], AX[1]].forEach(z => C.add(box(0.2, 0.05, 0.22, A, s * 0.43, 0.79, z, 0.015), rod([s * 0.4, 0.4, z + 0.1], [s * 0.43, 0.78, z + 0.06], 0.025, A), rod([s * 0.4, 0.4, z - 0.1], [s * 0.43, 0.78, z - 0.06], 0.025, A)));
  });
  C.add(box(1.36, 0.1, 0.07, A, 0, 0.4, -2.12, 0.02), box(1.3, 0.1, 0.07, A, 0, 0.4, 2.18, 0.02), box(1.55, 0.07, 0.07, A, 0, 0.3, -0.86, 0.02), box(1.45, 0.07, 0.07, A, 0, 0.7, -0.86, 0.02));
  C.add(box(1.55, 0.07, 0.07, A, 0, 0.3, 0.6, 0.02), box(1.36, 0.07, 0.07, A, 0, 0.98, 0.6, 0.02), box(1.2, 0.07, 0.07, A, 0, 0.34, 0.86, 0.02), box(1.2, 0.07, 0.07, A, 0, 0.34, 1.9, 0.02));

  const S = grp('suspensie');
  AX.forEach(z => [-1, 1].forEach(sx => {
    const lo = new THREE.Vector3(sx * 0.6, 0.3, z), hi = new THREE.Vector3(sx * 0.43, 0.76, z), d = hi.clone().sub(lo), len = d.length();
    const strut = new THREE.Group(); strut.position.copy(lo).add(hi).multiplyScalar(0.5); strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const pts = [], turns = 6.5, R = 0.056;
    for (let i = 0; i <= turns * 14; i++) { const a = i / 14 * Math.PI * 2, t = i / (turns * 14); pts.push(new THREE.Vector3(Math.cos(a) * R, (t - 0.5) * len * 0.66 + len * 0.1, Math.sin(a) * R)); }
    strut.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.0125, 8), MAT.spring));
    strut.add(cyl(0.032, 0.032, len * 0.5, MAT.black, 0, -len * 0.22, 0), cyl(0.012, 0.012, len * 0.5, MAT.chrome, 0, len * 0.2, 0));
    strut.add(cyl(0.07, 0.07, 0.014, MAT.black, 0, len * 0.44, 0), cyl(0.07, 0.07, 0.014, MAT.black, 0, -len * 0.235, 0));
    S.add(strut);
    [[0.25, 0.17], [0.25, -0.17], [0.5, 0.15], [0.5, -0.15]].forEach(([y, dz]) => S.add(rod([sx * 0.7, y, z], [sx * 0.3, y + 0.02, z + dz], 0.017, MAT.black)));
    S.add(cyl(0.06, 0.06, 0.07, MAT.darkAlu, sx * 0.7, WY, z, 'x')); // the hub the wheel bolts to
  }));

  const E = grp('motor'), ez = 1.13; // a V8: two banks in a V, red valve covers, the intake in the middle
  E.add(box(0.34, 0.22, 0.54, MAT.darkAlu, 0, 0.42, ez, 0.03), box(0.28, 0.07, 0.5, MAT.black, 0, 0.29, ez, 0.02));
  [-1, 1].forEach(s => {
    const bank = new THREE.Group(); bank.position.set(s * 0.165, 0.57, ez); bank.rotation.z = -s * Math.PI / 4;
    bank.add(box(0.17, 0.2, 0.52, MAT.alu, 0, 0, 0, 0.02), box(0.155, 0.055, 0.5, MAT.red, 0, 0.125, 0, 0.022));
    for (let i = 0; i < 4; i++) bank.add(cyl(0.02, 0.02, 0.02, MAT.black, 0, 0.16, -0.18 + i * 0.12));
    E.add(bank);
    E.add(capsule(0.06, 0.36, MAT.alu, s * 0.068, 0.815, ez));
    for (let i = 0; i < 4; i++) E.add(rod([s * 0.075, 0.79, ez - 0.18 + i * 0.12], [s * 0.2, 0.67, ez - 0.18 + i * 0.12], 0.027, MAT.alu));
  });
  E.add(box(0.26, 0.07, 0.09, MAT.black, 0, 0.81, ez - 0.26, 0.02));
  E.add(cyl(0.075, 0.075, 0.03, MAT.steel, 0, 0.4, ez - 0.288, 'z'), cyl(0.045, 0.045, 0.03, MAT.steel, 0.13, 0.53, ez - 0.288, 'z'), cyl(0.045, 0.045, 0.03, MAT.steel, -0.13, 0.53, ez - 0.288, 'z'));

  const G = grp('cutie'); // behind the engine, between the rear wheels, with a shaft to each wheel
  G.add(cyl(0.19, 0.19, 0.08, MAT.darkAlu, 0, 0.42, 1.45, 'z'), cyl(0.12, 0.185, 0.36, MAT.alu, 0, 0.42, 1.67, 'z'), box(0.3, 0.2, 0.18, MAT.alu, 0, 0.4, 1.51, 0.04));
  for (let i = 0; i < 5; i++) G.add(box(0.012, 0.3 - i * 0.025, 0.012, MAT.darkAlu, 0, 0.42, 1.56 + i * 0.06, 0.004), box(0.3 - i * 0.025, 0.012, 0.012, MAT.darkAlu, 0, 0.42, 1.56 + i * 0.06, 0.004));
  [-1, 1].forEach(s => { G.add(rod([s * 0.15, 0.38, AX[1]], [s * 0.68, WY, AX[1]], 0.02, MAT.steel), cyl(0.03, 0.055, 0.09, MAT.rubber, s * 0.21, 0.377, AX[1], 'x'), cyl(0.055, 0.03, 0.09, MAT.rubber, s * 0.6, 0.362, AX[1], 'x')); });

  const X = grp('esapament'); // four pipes from each bank, a silencer across the back, three tailpipes
  [-1, 1].forEach(s => {
    for (let i = 0; i < 4; i++) { const z = ez - 0.18 + i * 0.12; X.add(pipe([[s * 0.27, 0.5, z], [s * 0.37, 0.46, z + 0.02], [s * 0.42, 0.38, z + 0.08 + (3 - i) * 0.02], [s * 0.42, 0.34, ez + 0.34]], 0.017, MAT.header)); }
    X.add(pipe([[s * 0.42, 0.34, ez + 0.32], [s * 0.42, 0.34, 1.72], [s * 0.36, 0.4, 1.92], [s * 0.3, 0.47, 2.0]], 0.034, MAT.steel));
    X.add(cyl(0.052, 0.052, 0.17, MAT.steel, s * 0.42, 0.34, 1.6, 'z'));
  });
  X.add(capsule(0.1, 0.56, MAT.steel, 0, 0.48, 2.02, 'x'));
  [-0.09, 0, 0.09].forEach(x => X.add(cyl(0.04, 0.04, 0.22, MAT.chrome, x, 0.4, 2.16, 'z'), cyl(0.031, 0.031, 0.225, MAT.rubber, x, 0.4, 2.16, 'z')));

  const Rd = grp('radiator'), fins = mat(0xC6CCD4, 0.5, 0.7, { map: finTexture() }); // one on each side of the nose
  [-1, 1].forEach(s => {
    const r = new THREE.Group(); r.position.set(s * 0.52, 0.42, -1.84); r.rotation.set(-0.3, s * 0.4, 0);
    r.add(box(0.42, 0.3, 0.04, fins, 0, 0, 0, 0.006), box(0.035, 0.32, 0.055, MAT.black, -0.225, 0, 0, 0.01), box(0.035, 0.32, 0.055, MAT.black, 0.225, 0, 0, 0.01));
    r.add(cyl(0.125, 0.125, 0.03, MAT.black, 0, 0, 0.038, 'z'), cyl(0.03, 0.03, 0.036, MAT.darkAlu, 0, 0, 0.04, 'z'));
    Rd.add(r);
  });

  const B = grp('baterie');
  B.add(box(0.27, 0.17, 0.17, MAT.black, 0.26, 0.56, -1.42, 0.015), box(0.272, 0.03, 0.172, mat(0x30353D, 0.55, 0.1), 0.26, 0.645, -1.42, 0.012), box(0.2, 0.07, 0.004, MAT.yellow, 0.26, 0.55, -1.507, 0.001));
  B.add(cyl(0.016, 0.016, 0.03, mat(0xC62828, 0.45, 0.2), 0.18, 0.672, -1.42), cyl(0.016, 0.016, 0.03, mat(0x1E4FB5, 0.45, 0.2), 0.34, 0.672, -1.42));

  const T = grp('rezervor'); // behind the seats, in front of the engine
  T.add(box(0.98, 0.3, 0.17, MAT.tank, 0, 0.5, 0.75, 0.05), cyl(0.035, 0.035, 0.06, MAT.steel, 0.36, 0.67, 0.75), cyl(0.042, 0.042, 0.015, MAT.black, 0.36, 0.705, 0.75));
  [-0.3, 0.3].forEach(x => T.add(box(0.03, 0.31, 0.18, MAT.darkAlu, x, 0.5, 0.75, 0.01)));
  return g;
}

// The workshop lift: a hydraulic ram under the car with a yellow frame under the sills, so nothing
// stands in front of the car. Only shown in the workshop.
const lift = new THREE.Group();
lift.add(box(1.0, 0.04, 1.5, MAT.post, 0, 0.02, 0.15, 0.01));
const ram = cyl(0.09, 0.09, 1, MAT.chrome, 0, 0.5, 0.15); lift.add(ram);
const arms = new THREE.Group();
[-1, 1].forEach(s => arms.add(box(0.1, 0.06, 2.5, MAT.post, s * 0.6, 0, 0.15, 0.02), box(0.102, 0.062, 0.3, MAT.yellow, s * 0.6, 0, 1.25, 0.02), box(0.102, 0.062, 0.3, MAT.yellow, s * 0.6, 0, -0.95, 0.02)));
[-0.7, 1.0].forEach(z => arms.add(box(1.2, 0.05, 0.1, MAT.post, 0, -0.005, z, 0.02)));
arms.add(cyl(0.14, 0.14, 0.08, MAT.post, 0, -0.04, 0.15));
lift.add(arms);
lift.visible = false; scene.add(lift);
const LIFT_H = 0.42;
let carY = 0; // how high the lift holds the car right now

const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xE1261C, metalness: 0.9, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.15 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0E1116, metalness: 0.6, roughness: 0.04, transparent: true, opacity: 0.5 });
const rimMat = mat(0xD9DDE2, 0.2, 1);
// A part not yet installed is a faint blue outline of itself, like a blueprint.
const ghostMat = new THREE.MeshBasicMaterial({ color: 0x3BA0FF, transparent: true, opacity: 0.055, depthWrite: false });
// The other vehicles have no separate part meshes: what is not built yet is an x-ray of itself, a little brighter.
const xrayMat = new THREE.MeshBasicMaterial({ color: 0x3BA0FF, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending });

let car = null, wheels = [], shadow = null, mode = 'show', host = null, ro = null;
let installed = null; // null = the whole car; otherwise a Set of part ids
const partObjs = {};  // part id -> [{ obj, p0, meshes: [{ mesh, mat }] }]
function addPart(id, obj) {
  const meshes = []; obj.traverse(m => { if (m.isMesh) meshes.push({ mesh: m, mat: m.material }); });
  (partObjs[id] = partObjs[id] || []).push({ obj, p0: obj.position.clone(), meshes });
}
function applyParts() {
  if (!car) return;
  for (const [id, list] of Object.entries(partObjs)) {
    const on = !installed || installed.has(id);
    list.forEach(({ obj, p0, meshes }) => { obj.position.copy(p0); meshes.forEach(({ mesh, mat: m }) => { mesh.material = on ? m : ghostMat; }); });
  }
  shadow.visible = !installed || installed.has('roata');
}

const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
loader.load(BASE + 'ferrari.glb', gltf => {
  car = gltf.scene.children[0];
  car.getObjectByName('body').material = bodyMat;
  car.getObjectByName('glass').material = glassMat;
  // the model's liners and tub are a pale grey: darken them so the wheel arches read as shadow
  ['interior_dark', 'plastic_gray'].forEach(n => { const o = car.getObjectByName(n); if (o && o.material) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.12); o.material.roughness = 0.85; o.material.metalness = 0.1; } });
  { const o = car.getObjectByName('metal'); if (o && o.material) { o.material = o.material.clone(); o.material.color.set(0x24272D); o.material.roughness = 0.38; o.material.metalness = 0.8; } }
  WHEELS.forEach(n => {
    const w = car.getObjectByName(n); wheels.push(w);
    w.children.forEach(m => { if (/^(rim|wheel)/.test(m.name)) m.material = rimMat; addPart(/^brake/.test(m.name) ? 'frana' : 'roata', m); });
  });
  for (const [id, names] of Object.entries(PART_MESHES)) names.forEach(n => { const o = car.getObjectByName(n); if (o) addPart(id, o); });
  for (const [id, grp] of Object.entries(buildExtras())) { car.add(grp); addPart(id, grp); }
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4),
    new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load(BASE + 'ferrari_ao.png'), blending: THREE.MultiplyBlending, toneMapped: false, transparent: true }));
  shadow.rotation.x = -Math.PI / 2; shadow.renderOrder = 2; car.add(shadow);
  scene.add(car); applyParts(); setLift(); fit();
  car.visible = carId === 'f458'; if (car.visible) { actor = car; setLive(); }
  window.dispatchEvent(new Event('g3d-model'));
}, undefined, () => fail('model'));

/* ---------- more cars in 3D ---------- */
// Fitted models (tools/fit) wait in models/<id>.glb and are fetched the first time he chooses the car: until then its photo stands in the bay.
// Each is already nose at -z, on the floor, in metres, its wheels named wheel_fl/fr/rl/rr and its painted panels one material named "paint".
const M3D = window.M3D || {};
const is3d = o => !!o && o.userData.is3d === true;
const extra = new Map(), loading = new Map(), tint = {}; // tint: the colour he gave each car
const shCv = document.createElement('canvas'); shCv.width = 128; shCv.height = 256;
{ const g = shCv.getContext('2d'); g.shadowColor = 'rgba(0, 0, 0, .95)'; g.shadowBlur = 22; g.fillStyle = 'rgba(0, 0, 0, .82)'; g.beginPath(); g.roundRect ? g.roundRect(30, 30, 68, 196, 18) : g.rect(30, 30, 68, 196); g.fill(); g.fill(); }
const shTex = new THREE.CanvasTexture(shCv);
function loadModel(id) {
  if (extra.has(id)) return Promise.resolve(extra.get(id));
  if (loading.has(id)) return loading.get(id);
  const p = loader.loadAsync(`models/${id}.glb${M3D[id].v ? '?v=' + M3D[id].v : ''}`).then(gltf => {
    const grp = new THREE.Group(); grp.visible = false; grp.userData.is3d = true;
    const root = gltf.scene; grp.add(root);
    let paintMat = null;
    root.traverse(o => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m.name === 'paint' && !m.map) { // lacquer like the Ferrari's, in the car's own colour
        if (!paintMat) { paintMat = bodyMat.clone(); paintMat.color.copy(m.color); paintMat.name = 'paint'; }
        o.material = paintMat;
      } else if (m.transparent) { m.depthWrite = false; m.envMapIntensity = 1.2; }
    });
    const own = paintMat ? paintMat.color.clone() : null;
    const meshes = []; root.updateWorldMatrix(true, true);
    root.traverse(o => {
      if (!o.isMesh) return;
      let wheel = false; for (let p = o; p; p = p.parent) if (WHEELS.includes(p.name)) { wheel = true; break; }
      const y = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).y + (o.material.transparent ? 10 : 0);
      meshes.push({ mesh: o, mat: o.material, y, wheel, p0: o.position.clone() });
    });
    meshes.sort((a, b) => a.y - b.y);
    if (paintMat && tint[id]) paintMat.color.set(tint[id]);
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(size.x * 1.62, size.z * 1.34), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.004; sh.renderOrder = 2; grp.add(sh);
    const m = { grp, wheels: WHEELS.map(n => root.getObjectByName(n)).filter(Boolean), paint: paintMat, own, used: performance.now(), meshes };
    scene.add(grp); extra.set(id, m); loading.delete(id);
    // three cars in memory are enough: the one longest unused goes
    if (extra.size > 3) { const old = [...extra].filter(([k, v]) => k !== id && v.grp !== actor && !(swap && (swap.out === v.grp || swap.inn === v.grp))).sort((a, b) => a[1].used - b[1].used)[0]; if (old) dropModel(old[0]); }
    return m;
  });
  loading.set(id, p); p.catch(() => loading.delete(id));
  return p;
}
function dropModel(id) {
  const m = extra.get(id); if (!m) return;
  scene.remove(m.grp); extra.delete(id);
  m.grp.traverse(o => { if (!o.isMesh || o.material.map === shTex) return; o.geometry.dispose(); ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach(k => o.material[k] && o.material[k].dispose()); o.material.dispose(); });
}

/* ---------- camera per place ---------- */
let R = 8, sizeK = 1, view = null; // view: a camera move in progress { th, ph, r, until }
const HOME = [2.36, 1.24];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// In the garage the camera stays put and the car turns: spin is its angle, SPIN0 nose towards him and to the right, SIDE the side view.
const SPIN0 = Math.PI + 0.62, SIDE = -Math.PI / 2;
let spin = SPIN0, spinV = 0, par = 0, parT = 0, drag = null, idleAt = 0;
function fit() {
  if (!host) return;
  const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
  // the garage is seen a little wider and from closer than the ride and the lift: more room around the car
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = mode === 'show' ? 42 : 36; camera.updateProjectionMatrix();
  const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  R = mode === 'strip' ? Math.max(1.3 / tv, 3.7 / (tv * camera.aspect)) : mode === 'show' ? 6.7 / Math.min(1, camera.aspect) : Math.max(6.2, 8.4 / Math.min(1.3, camera.aspect));
  if (mode === 'show') {
    camera.position.set(0, CAM_Y, R); camera.lookAt(0, LOOK_Y, 0);
    // the lettering is painted where he can see it: between the cars' roofs and the top bar (60 px), whatever the screen
    const top = CAM_Y + (R - WALL_Z) * Math.tan(Math.atan(tv * (1 - 120 / h)) + Math.atan((LOOK_Y - CAM_Y) / R));
    if (Math.abs(top - inkTop) > 0.03) { inkTop = top; paintWall(); }
    // the light strip hangs just above the top edge of what he sees: its glow falls into the picture, the tube never
    // runs through the lettering or the top bar
    strip.position.y = glow.position.y = CAM_Y + (R - strip.position.z) * Math.tan(Math.atan(tv) + Math.atan((LOOK_Y - CAM_Y) / R)) + 0.12;
    return;
  }
  if (mode === 'strip') {
    // side view, nose to the right, low: like a racing game camera
    controls.target.set(0, 0.5, 0);
    camera.position.set(0.15, 0.8, R); camera.lookAt(0, 0.5, 0);
  } else {
    R *= sizeK; controls.target.set(0, 0.35 + 0.15 * sizeK + carY, 0);
    camera.position.sub(controls.target).setLength(R).add(controls.target);
  }
  controls.update();
}
function show(el, m, opts = {}) {
  mode = m; host = el;
  el.prepend(canvas);
  ro?.disconnect(); ro = new ResizeObserver(fit); ro.observe(el);
  controls.enabled = controls.autoRotate = m === 'lift'; controls.autoRotateSpeed = 0.5;
  // the garage and the ride share the pit box; the lift keeps its turntable, the camera goes all the way round it
  room.visible = m !== 'lift'; grid.visible = floor.visible = rim.visible = m === 'lift';
  ink.visible = strip.visible = glow.visible = m === 'show'; wallTex.offset.x = 0;
  scene.fog.near = m === 'lift' ? 12 : 18; scene.fog.far = m === 'lift' ? 24 : 44;
  lift.visible = m === 'lift';
  carY = m === 'lift' ? LIFT_H : 0; setLift();
  build = opts.build || null;
  installed = opts.parts ? new Set(opts.parts) : ferrariSet();
  if (opts.paint) paint(opts.paint);
  if (opts.paints) for (const [k, v] of Object.entries(opts.paints)) paint(v, k);
  if (m === 'lift') camera.position.set(4.6, 1.6, -4.6);
  speed = 0; driveUntil = 0; view = null; drag = null; par = parT = 0; spin = SPIN0; spinV = 0;
  endSwap(); setCar(opts.car || 'f458', 0, opts.tag);
  applyParts(); fit();
}
// In the garage a sideways drag turns the 3D car; a photo cannot turn, so the same drag brings the next car.
canvas.addEventListener('pointerdown', e => { if (mode !== 'show') return; drag = { x: e.clientX, x0: e.clientX }; spinV = 0; });
window.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x; drag.x = e.clientX;
  if (is3d(actor)) { spin += dx * 0.011; spinV = dx * 0.5; } else parT = Math.max(-1, Math.min(1, (e.clientX - drag.x0) / 150));
});
const dragEnd = e => {
  if (!drag) return;
  const total = e.clientX - drag.x0; drag = null; parT = 0; idleAt = performance.now() + 2600;
  if (!is3d(actor) && e.type === 'pointerup' && Math.abs(total) > 42) window.dispatchEvent(new CustomEvent('g3d-swipe', { detail: total < 0 ? 1 : -1 }));
};
window.addEventListener('pointerup', dragEnd); window.addEventListener('pointercancel', dragEnd);
function setLift() {
  if (car) car.position.y = carY;
  const h = Math.max(0.12, carY + 0.1); arms.position.y = h; ram.scale.y = h; ram.position.y = h / 2;
}

/* ---------- actions ---------- */
// the Ferrari's colour, or (with an id) the colour of one of the other 3D cars; null gives that car its own colour back
function paint(hex, id) {
  if (!id || id === 'f458') return bodyMat.color.set(hex);
  if (hex) tint[id] = hex; else delete tint[id];
  const m = extra.get(id); if (m && m.paint) { if (hex) m.paint.color.set(hex); else m.paint.color.copy(m.own); }
}
let driveUntil = 0, speed = 0, dist = 0;
function drive(sec = 1.2) { driveUntil = performance.now() + sec * 1000; }
// The camera swings to where the part goes, then the turntable carries on.
function focus(id) {
  const v = VIEW[id]; if (!v || mode !== 'lift') return;
  view = { th: v[0], ph: v[1], r: R * v[2], until: performance.now() + 2600 };
  controls.autoRotate = false;
}
const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
// A part moves into place from where a mechanic would bring it and takes its real material.
function install(id) {
  return new Promise(res => {
    if (!car || !partObjs[id]) return res();
    if (!installed) installed = new Set();
    installed.add(id); focus(id);
    const list = partObjs[id], t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 950;
    const from = FROM[id] || [0, 0.9, 0];
    const offs = list.map(({ obj }) => {
      const w = from === 'side' ? _v.set(Math.sign(obj.getWorldPosition(new THREE.Vector3()).x - car.position.x) * 0.75, 0, 0).clone() : new THREE.Vector3(...from);
      return w.applyQuaternion(obj.parent.getWorldQuaternion(_q).invert());
    });
    list.forEach(({ meshes }) => meshes.forEach(({ mesh, mat: m }) => { mesh.material = m; }));
    if (id === 'roata') shadow.visible = true;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      list.forEach(({ obj, p0 }, i) => { obj.position.copy(p0).addScaledVector(offs[i], 1 - e); });
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
function reset(parts) { installed = new Set(parts || []); applyParts(); }
/* ---------- the workshop project: which of its parts are on ---------- */
let build = null; // { have, all }: the parts of the vehicle on the lift, and the ones he has fitted; null = a finished vehicle
// The Ferrari has real part meshes: the parts that are not part of this project count as on.
const ferrariSet = () => (build ? new Set(Object.keys(FROM).filter(p => !build.all.includes(p) || build.have.includes(p))) : null);
// A fitted model is built up from the floor: the wheels with the wheel job, the rest a share of the meshes, bottom up.
function solidOf(m) {
  if (!build) return null;
  const all = build.all, have = build.have.filter(p => all.includes(p)), wj = all.includes('roata');
  const on = new Set(), rest = wj ? m.meshes.filter(x => !x.wheel) : m.meshes;
  if (wj && have.includes('roata')) m.meshes.forEach(x => { if (x.wheel) on.add(x); });
  const k = have.filter(p => p !== 'roata' || !wj).length, n = all.length - (wj ? 1 : 0);
  rest.slice(0, n ? Math.round(rest.length * k / n) : rest.length).forEach(x => on.add(x));
  return on;
}
function applyBuild(drop) {
  if (actor === car && car) { installed = ferrariSet(); applyParts(); return Promise.resolve(); }
  const m = [...extra.values()].find(v => v.grp === actor); if (!m) return Promise.resolve();
  const on = solidOf(m), fresh = [];
  m.meshes.forEach(x => { const solid = !on || on.has(x); if (solid && x.mesh.material !== x.mat) fresh.push(x); x.mesh.material = solid ? x.mat : xrayMat; x.mesh.position.copy(x.p0); });
  return drop ? dropIn(fresh) : Promise.resolve();
}
// What he has just fitted comes down into place from above.
function dropIn(list) {
  return new Promise(res => {
    if (!list.length) return res();
    const t0 = performance.now(), dur = calm ? 1 : 950;
    const offs = list.map(({ mesh }) => { const s = mesh.parent.getWorldScale(new THREE.Vector3()).y || 1; return new THREE.Vector3(0, 0.9 / s, 0).applyQuaternion(mesh.parent.getWorldQuaternion(new THREE.Quaternion()).invert()); });
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      list.forEach((x, i) => { x.mesh.position.copy(x.p0).addScaledVector(offs[i], 1 - e); });
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
// A job done: the part goes on (the Ferrari's own part, or the next share of the vehicle).
function fitPart(have, all, id) {
  build = { have: have.slice(), all: all.slice() };
  if (actor === car && car && partObjs[id]) { installed = ferrariSet(); installed.delete(id); applyParts(); focus(id); return install(id); }
  return applyBuild(true);
}
// The finished car comes down off the lift.
function lower() {
  return new Promise(res => {
    const y0 = carY, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 1600), e = k * k * (3 - 2 * k); carY = y0 * (1 - e); setLift(); controls.target.y = 0.35 + 0.15 * sizeK + carY; if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
}

/* ---------- loop ---------- */
let last = performance.now();
const sph = new THREE.Spherical();
renderer.setAnimationLoop(now => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!host || !document.body.contains(canvas)) return;
  const on = now < driveUntil, flat = !!actor && !is3d(actor);
  speed += ((on ? 14 : 0) - speed) * Math.min(1, dt * (on ? 2.2 : 2.6));
  dist += speed * dt;
  wheels.forEach(w => { w.rotation.x = -dist * 2.6; });
  for (const m of extra.values()) {
    if (!m.grp.visible) continue;
    m.wheels.forEach(w => { w.rotation.x = -dist * 2.6; });
    m.grp.rotation.y = mode === 'strip' ? SIDE : mode === 'lift' ? 0 : spin; m.grp.position.y = mode === 'lift' ? carY : mode === 'strip' && on ? Math.sin(now / 60) * 0.004 : 0;
  }
  grid.position.z = -(dist % 0.5);
  if (mode === 'strip' && !flat) wallTex.offset.x = (dist / WALL_W) % 1; // on a ride the wall and its lights run past the car
  if (swap) { // one car rolls out, the next rolls in
    const k = Math.min(1, (now - swap.t0) / 460), e = k * k * (3 - 2 * k);
    swap.out.position.x = -swap.dir * e * 9; swap.inn.position.x = swap.dir * (1 - e) * 9;
    if (k >= 1) endSwap();
  }
  if (car && mode === 'strip') { car.rotation.y = SIDE; car.position.y = on ? Math.sin(now / 60) * 0.004 : 0; }
  else if (car) car.rotation.y = mode === 'show' ? spin : 0;
  // a photo cannot spin its wheels: with the engine on it trembles on the spot
  slots.forEach(s => { s.grp.position.y = flat && on && s.grp === actor ? Math.abs(Math.sin(now / 42)) * 0.022 : 0; s.grp.rotation.y = mode === 'show' ? Math.atan2(camera.position.x - s.grp.position.x, camera.position.z) : 0; });
  if (mode === 'show') {
    par += (parT - par) * Math.min(1, dt * 7);
    const sway = calm ? 0 : Math.sin(now / 5200) * 0.12;
    camera.position.set(par * 1.1 + sway, CAM_Y, R); camera.lookAt(par * 0.3, LOOK_Y, 0);
    if (!flat) {
      if (on) { let d = SIDE - spin; d = Math.atan2(Math.sin(d), Math.cos(d)); spin += d * Math.min(1, dt * 2.6); spinV = 0; idleAt = now + 1500; } // engine on: it turns side on, wheels spinning
      else if (!drag) { spin += spinV * dt; spinV *= Math.exp(-dt * 2.6); if (!calm && now > idleAt) spin += dt * 0.2; }
    }
  }
  if (mode === 'lift' && view) {
    sph.setFromVector3(camera.position.clone().sub(controls.target));
    let d = view.th - sph.theta; d = Math.atan2(Math.sin(d), Math.cos(d));
    const k = Math.min(1, dt * 3);
    sph.theta += d * k; sph.phi += (view.ph - sph.phi) * k; sph.radius += (view.r - sph.radius) * k;
    camera.position.setFromSpherical(sph).add(controls.target);
    if (now > view.until) { view = null; controls.autoRotate = true; }
  } else if (mode === 'lift') { // ease back out to the full view
    sph.setFromVector3(camera.position.clone().sub(controls.target));
    if (Math.abs(sph.radius - R) > 0.01) { sph.radius += (R - sph.radius) * Math.min(1, dt * 1.5); camera.position.setFromSpherical(sph).add(controls.target); }
  }
  if (mode === 'lift') controls.update();
  renderer.render(scene, camera);
});

window.G3D = { THREE, get car() { return car; }, partObjs, camera, controls, show, paint, drive, install, reset, focus, lower, setCar, fit: fitPart, ready: () => !!car, has: id => id === 'f458' ? !!car : extra.has(id), parts: () => Object.keys(partObjs), HOME };
window.dispatchEvent(new Event('g3d-ready'));
