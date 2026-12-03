// The 3D car: one WebGL view, moved between the garage, the ride strip and the workshop lift.
// Model: Ferrari 458 Italia by vicent091036 (Sketchfab), as shipped in the three.js examples.
// app.js talks to it through window.G3D once 'g3d-ready' fires; until then, and when WebGL
// or the network is missing, each container keeps its drawn SVG car (the fallback).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const BASE = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/models/gltf/';
const fail = why => window.dispatchEvent(new CustomEvent('g3d-fail', { detail: why }));

// Which meshes make up each part he installs in the workshop, bottom to top (PARTS in data.js).
const PART_MESHES = {
  sasiu: ['interior_dark', 'interior_light', 'carpet', 'plastic_gray', 'metal'],
  roata: ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr'],
  scaun: ['leather', 'trim', 'carbon_fibre_trim'],
  volan: ['steering_wheel', 'carbon_fibre', 'blue'],
  caroserie: ['body', 'chrome', 'grills', 'yellow_trim'],
  geam: ['glass'],
  far: ['lights', 'leds'],
  stop: ['lights_red', 'brakes'],
  stergator: ['wipers'],
};

let renderer;
try {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no webgl');
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
} catch (e) { fail('webgl'); throw e; }
renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
const canvas = renderer.domElement; canvas.className = 'g3d-canvas';

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0B0D11, 12, 24);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(4.6, 1.6, -4.6);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.45, 0); controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = false;
controls.minPolarAngle = 0.9; controls.maxPolarAngle = 1.45; controls.autoRotateSpeed = 1.2;

const grid = new THREE.GridHelper(30, 60, 0x3A4252, 0x232936);
grid.material.transparent = true; grid.material.opacity = 0.55; grid.material.depthWrite = false;
scene.add(grid);
const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), new THREE.MeshStandardMaterial({ color: 0x10131A, roughness: 0.85, metalness: 0.1 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.001; scene.add(floor);
const spot = new THREE.SpotLight(0xffffff, 40, 12, 0.6, 0.6); spot.position.set(0, 6, 0); scene.add(spot);
// The workshop lift: two arms under the sills and a post, only shown in the workshop.
const lift = new THREE.Group();
const liftMat = new THREE.MeshStandardMaterial({ color: 0xF5C542, roughness: 0.5, metalness: 0.3 });
[-0.55, 0.55].forEach(x => { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 3.4), liftMat); arm.position.set(x, 0.1, 0); lift.add(arm); });
const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.18), new THREE.MeshStandardMaterial({ color: 0x2A3140 })); post.position.set(0, 0.05, 0); lift.add(post);
lift.visible = false; scene.add(lift);

const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xE1261C, metalness: 1, roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.03 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0E1116, metalness: 0.6, roughness: 0.05, transparent: true, opacity: 0.55 });
// A part not yet installed is a faint blue outline of itself, like a blueprint.
const ghostMat = new THREE.MeshBasicMaterial({ color: 0x3BA0FF, transparent: true, opacity: 0.07, depthWrite: false });

let car = null, wheels = [], shadow = null, mode = 'show', host = null, ro = null;
let installed = null; // null = the whole car; otherwise a Set of part ids
const partObjs = {};  // part id -> [{ mesh, mat }]

function applyParts() {
  if (!car) return;
  for (const [id, list] of Object.entries(partObjs)) {
    const on = !installed || installed.has(id);
    list.forEach(({ mesh, mat }) => { mesh.material = on ? mat : ghostMat; mesh.visible = true; mesh.position.y = mesh.userData.y0; });
  }
  shadow.visible = !installed || installed.has('roata');
}

const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
loader.load(BASE + 'ferrari.glb', gltf => {
  car = gltf.scene.children[0];
  car.getObjectByName('body').material = bodyMat;
  car.getObjectByName('glass').material = glassMat;
  ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr'].forEach(n => wheels.push(car.getObjectByName(n)));
  for (const [id, names] of Object.entries(PART_MESHES)) {
    partObjs[id] = [];
    names.forEach(n => {
      const o = car.getObjectByName(n); if (!o) return;
      o.traverse(m => { if (m.isMesh) { m.userData.y0 = m.position.y; partObjs[id].push({ mesh: m, mat: m.material }); } });
    });
  }
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4),
    new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load(BASE + 'ferrari_ao.png'), blending: THREE.MultiplyBlending, toneMapped: false, transparent: true }));
  shadow.rotation.x = -Math.PI / 2; shadow.renderOrder = 2; car.add(shadow);
  scene.add(car); applyParts();
  if (host) host.classList.add('live');
  window.dispatchEvent(new Event('g3d-model'));
}, undefined, () => fail('model'));

/* ---------- camera per place ---------- */
let R = 8;
function fit() {
  if (!host) return;
  const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  R = mode === 'strip' ? Math.max(1.1 / tv, 3.7 / (tv * camera.aspect)) : Math.max(6.2, 8.4 / Math.min(1.3, camera.aspect));
  if (mode === 'strip') {
    // side view, nose to the right, low: like a racing game camera
    controls.target.set(0, 0.5, 0);
    camera.position.set(0.15, 0.8, R); camera.lookAt(0, 0.5, 0);
  } else {
    controls.target.set(0, mode === 'lift' ? 0.62 : 0.45, 0);
    camera.position.sub(controls.target).setLength(R).add(controls.target);
  }
  controls.update();
}
function show(el, m, opts = {}) {
  mode = m; host = el;
  el.prepend(canvas);
  if (car) el.classList.add('live');
  ro?.disconnect(); ro = new ResizeObserver(fit); ro.observe(el);
  controls.enabled = m !== 'strip';
  controls.autoRotate = m === 'show' || m === 'lift';
  controls.autoRotateSpeed = m === 'lift' ? 0.6 : 1.2;
  lift.visible = m === 'lift';
  if (car) car.position.y = m === 'lift' ? 0.16 : 0;
  installed = opts.parts ? new Set(opts.parts) : null;
  if (opts.paint) paint(opts.paint);
  if (m !== 'strip') camera.position.set(4.6, 1.6, -4.6);
  speed = 0; driveUntil = 0;
  applyParts(); fit();
}

/* ---------- actions ---------- */
function paint(hex) { bodyMat.color.set(hex); }
let driveUntil = 0, speed = 0, dist = 0;
function drive(sec = 1.2) { driveUntil = performance.now() + sec * 1000; }
// A part drops into place from above and takes its real material.
function install(id) {
  return new Promise(res => {
    if (!car || !partObjs[id]) return res();
    if (!installed) installed = new Set();
    installed.add(id);
    const list = partObjs[id], t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 700;
    list.forEach(({ mesh, mat }) => { mesh.material = mat; });
    if (id === 'roata') shadow.visible = true;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      list.forEach(({ mesh }) => { mesh.position.y = mesh.userData.y0 + (1 - e) * 0.9; });
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
function reset(parts) { installed = new Set(parts || []); applyParts(); }

/* ---------- loop ---------- */
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!host || !document.body.contains(canvas)) return;
  const on = now < driveUntil;
  speed += ((on ? 14 : 0) - speed) * Math.min(1, dt * (on ? 2.2 : 2.6));
  dist += speed * dt;
  wheels.forEach(w => { w.rotation.x = -dist * 2.6; });
  grid.position.z = mode === 'strip' ? 0 : -(dist % 0.5);
  grid.position.x = mode === 'strip' ? -(dist % 0.5) : 0;
  if (car && mode === 'strip') { car.rotation.y = -Math.PI / 2; car.position.y = on ? Math.sin(now / 60) * 0.004 : 0; }
  else if (car) car.rotation.y = 0;
  if (mode === 'show' && on) { // swing around the car to a low side view while the engine runs
    controls.autoRotate = false;
    const sp = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    let d = (-Math.PI / 2) - sp.theta; d = Math.atan2(Math.sin(d), Math.cos(d));
    sp.theta += d * Math.min(1, dt * 2.2); sp.phi += (1.36 - sp.phi) * Math.min(1, dt * 2.2); sp.radius = R;
    camera.position.setFromSpherical(sp).add(controls.target);
  } else if (mode === 'show' && !controls.autoRotate && speed < 0.3) controls.autoRotate = true;
  if (mode !== 'strip') controls.update();
  renderer.render(scene, camera);
});

window.G3D = { show, paint, drive, install, reset, ready: () => !!car, PART_MESHES };
window.dispatchEvent(new Event('g3d-ready'));
