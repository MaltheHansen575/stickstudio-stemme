// In This Town 3D: blokkede figurer i en lav-poly by. Styres af window.SETUP(data) og window.FRAME(t).
import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const QS = new URLSearchParams(location.search), W = +(QS.get('w') || 1080), H = +(QS.get('h') || 1920), FPS = 30;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- renderer ----------
const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const ctx = out.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xdfefff, 0x7a9a5a, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
const spot = new THREE.PointLight(0xffd59a, 0, 14, 1.6); scene.add(spot);

const M = {}; const mat = (c, o = {}) => M[c + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: 0, ...o });
const box = (w, h, d, c, r = 0.04) => { const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)) : new THREE.BoxGeometry(w, h, d), typeof c === 'string' || typeof c === 'number' ? mat(c) : c); m.castShadow = m.receiveShadow = true; return m };
const at = (m, x, y, z) => (m.position.set(x, y, z), m);

// ---------- sky ----------
function skyTex(top, bot) { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
const SKY = {
  day: [skyTex('#4fa3f7', '#cfe9ff'), 0xcfe9ff], snow: [skyTex('#9fb6cf', '#e8eef5'), 0xe8eef5], grey: [skyTex('#7d8a99', '#c3cad3'), 0xc3cad3],
  night: [skyTex('#0b1330', '#2a3a6a'), 0x1c2850], danger: [skyTex('#3a1f2e', '#a8584a'), 0x7a4048], party: [skyTex('#5b7cff', '#ffd1f0'), 0xffd1f0]
};

// ---------- faces ----------
const faceCache = {};
function faceTex(kind, skin) {
  const k = kind + skin; if (faceCache[k]) return faceCache[k];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = skin; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1b1b1b'; g.strokeStyle = '#1b1b1b'; g.lineCap = 'round'; g.lineWidth = 12;
  const eye = (x, y, rx = 13, ry = 22) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill() };
  if (kind === 'laugh') {
    g.beginPath(); g.arc(88, 110, 20, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(168, 110, 20, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.moveTo(70, 150); g.quadraticCurveTo(128, 150, 186, 150); g.quadraticCurveTo(180, 225, 128, 225); g.quadraticCurveTo(76, 225, 70, 150); g.fill();
    g.fillStyle = '#e2556b'; g.beginPath(); g.ellipse(128, 205, 30, 14, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(84, 152, 88, 14);
  } else if (kind === 'shock') {
    g.fillStyle = '#fff'; eye(88, 110, 26, 30); eye(168, 110, 26, 30); g.fillStyle = '#1b1b1b'; eye(88, 112, 12, 14); eye(168, 112, 12, 14);
    g.beginPath(); g.ellipse(128, 190, 22, 28, 0, 0, 7); g.fill();
  } else if (kind === 'sad') {
    eye(90, 118, 11, 18); eye(166, 118, 11, 18); g.lineWidth = 9; g.beginPath(); g.moveTo(66, 92); g.lineTo(108, 80); g.moveTo(190, 92); g.lineTo(148, 80); g.stroke();
    g.lineWidth = 11; g.beginPath(); g.arc(128, 215, 38, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
  } else if (kind === 'blink') {
    g.lineWidth = 9; g.beginPath(); g.moveTo(74, 112); g.lineTo(106, 112); g.moveTo(150, 112); g.lineTo(182, 112); g.stroke();
    g.lineWidth = 11; g.beginPath(); g.arc(128, 150, 48, Math.PI * .2, Math.PI * .8); g.stroke();
  } else if (kind === 'neutral') {
    eye(90, 112); eye(166, 112); g.lineWidth = 10; g.beginPath(); g.moveTo(100, 185); g.lineTo(156, 185); g.stroke();
  } else { // smile
    eye(90, 110); eye(166, 110); g.lineWidth = 11; g.beginPath(); g.arc(128, 150, 48, Math.PI * .2, Math.PI * .8); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return faceCache[k] = t;
}

// ---------- characters ----------
const SKINS = ['#f5cd30', '#ffd9b8', '#e8b48c', '#c68642', '#8d5524', '#f2c9a8'];
const SHIRTS = ['#e74c3c', '#3a7bd5', '#27ae60', '#f39c12', '#8e44ad', '#16a085', '#ff6fa5', '#f1c40f', '#2c3e50', '#ecf0f1'];
const PANTS = ['#2b2b3a', '#34495e', '#5d4037', '#1f3a5f', '#4a4a4a', '#6d8b3a'];
const HAIRC = ['#2b1d14', '#5a3a22', '#e2b65a', '#1b1b1b', '#a0522d', '#d9d9d9'];
const LOOKS = {
  hero: { skin: '#ffd9b8', shirt: '#3a7bd5', pants: '#2b2b3a', cap: '#e3311b', hairC: '#5a3a22' },
  clown: { skin: '#ffffff', shirt: '#f1c40f', pants: '#e74c3c', clown: true, hairC: '#ff7a1a' },
  doctor: { skin: '#e8b48c', shirt: '#f4f6f8', pants: '#7fb3e0', coat: true, hairC: '#1b1b1b' },
  zombie: { skin: '#7fbf5a', shirt: '#6b5b4a', pants: '#3b3b4a', hairC: '#2b2b2b', torn: true },
  old: { skin: '#ffd9b8', shirt: '#9b7bb5', pants: '#5d5d6b', hairC: '#e8e8e8', glasses: true },
  mayor: { skin: '#e8b48c', shirt: '#2c3e50', pants: '#2c3e50', tophat: true, hairC: '#3a2a1a' },
  mom: { skin: '#f2c9a8', shirt: '#ff6fa5', pants: '#34495e', hairC: '#7a4a2a', long: true },
  dad: { skin: '#e8b48c', shirt: '#27ae60', pants: '#2b2b3a', hairC: '#2b1d14' },
};
function makeChar(kind, seed) {
  const R = rnd(seed * 97 + 13), pick = a => a[Math.floor(R() * a.length)];
  const L = { skin: pick(SKINS), shirt: pick(SHIRTS), pants: pick(PANTS), hairC: pick(HAIRC), long: R() < .35, ...(LOOKS[kind] || {}) };
  const kid = kind === 'kid' || kind === 'hero', s = kid ? .82 : 1;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group(), neck = new THREE.Group();
  const lw = .44, lh = .9, tw = .9, th = .9, d = .45;
  [legL, legR].forEach((g, i) => { g.position.set((i ? .5 : -.5) * lw * 1.02, lh, 0); g.add(at(box(lw, lh, d, L.pants), 0, -lh / 2, 0)); body.add(g) });
  const torso = at(box(tw, th, d, L.shirt, .05), 0, lh + th / 2, 0); body.add(torso);
  if (L.coat) { body.add(at(box(tw + .04, th * .98, .06, '#ffffff'), 0, lh + th / 2, d / 2 + .01)); body.add(at(box(.12, th * .9, .07, '#d0d6dc'), 0, lh + th / 2, d / 2 + .04)) }
  if (L.clown) [['#e74c3c', -.2, .2], ['#3a7bd5', .22, -.1], ['#27ae60', -.15, -.25]].forEach(([c, x, y]) => body.add(at(box(.16, .16, .03, c, .02), x, lh + th / 2 + y, d / 2 + .01)));
  [armL, armR].forEach((g, i) => { g.position.set((i ? 1 : -1) * (tw / 2 + .22), lh + th - .08, 0); const a = at(box(.42, .9, .42, L.coat ? '#ffffff' : L.shirt), 0, -.37, 0); g.add(a); g.add(at(box(.4, .2, .4, L.skin), 0, -.78, 0)); body.add(g) });
  neck.position.set(0, lh + th, 0); body.add(neck);
  const hs = .56, head = box(hs, hs, hs, L.skin, .1); head.position.y = hs / 2 + .02; neck.add(head);
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex('smile', L.skin) });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(hs * .86, hs * .86), new THREE.MeshStandardMaterial({ map: faceTex('smile', L.skin), roughness: .8 }));
  face.position.set(0, hs / 2 + .02, hs / 2 + .002); neck.add(face);
  const hy = hs + .02;
  if (L.cap) { neck.add(at(box(hs + .06, .2, hs + .06, L.cap, .05), 0, hy + .02, 0)); neck.add(at(box(hs * .9, .05, .3, L.cap, .02), 0, hy - .06, hs / 2 + .14)); neck.add(at(box(.14, .14, .03, '#ffffff', .02), 0, hy + .02, hs / 2 + .04)) }
  else if (L.tophat) { neck.add(at(box(hs + .2, .05, hs + .2, '#111'), 0, hy, 0)); neck.add(at(box(hs * .8, .5, hs * .8, '#111', .03), 0, hy + .27, 0)) }
  else if (L.clown) { [-1, 1].forEach(sx => neck.add(at(box(.22, .3, .4, L.hairC, .1), sx * (hs / 2 + .06), hy - .18, -.02))); neck.add(new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), mat('#ff2a2a'))).position.set(0, hs / 2 - .02, hs / 2 + .07) }
  else if (!L.torn || R() < .5) {
    neck.add(at(box(hs + .05, .13, hs + .05, L.hairC, .05), 0, hy - .02, -.01));
    neck.add(at(box(hs + .05, L.long ? .62 : .3, .12, L.hairC, .04), 0, hy - (L.long ? .34 : .17), -hs / 2 - .03));
    if (L.long) [-1, 1].forEach(sx => neck.add(at(box(.1, .5, hs * .7, L.hairC, .03), sx * (hs / 2 + .03), hy - .28, -.08)));
  }
  if (L.glasses) [-1, 1].forEach(sx => neck.add(at(box(.15, .1, .02, '#222', .01), sx * .13, hs / 2 + .08, hs / 2 + .02)));
  root.scale.setScalar(s);
  return { root, body, legL, legR, armL, armR, neck, face, L, kid, kind, expr: 'smile', setFace(k) { if (k !== this.expr) { this.expr = k; face.material.map = faceTex(k, L.skin); face.material.needsUpdate = true } } };
}
function makeDog(seed) {
  const R = rnd(seed + 5), c = ['#c8874a', '#f2e2c4', '#3b2a20', '#9a9a9a'][Math.floor(R() * 4)];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  body.add(at(box(.5, .4, .9, c, .08), 0, .55, 0)); body.add(at(box(.42, .4, .42, c, .08), 0, .85, .5));
  body.add(at(box(.16, .1, .12, '#222', .03), 0, .82, .74)); [-1, 1].forEach(sx => body.add(at(box(.1, .2, .08, '#5a3a22', .02), sx * .17, 1.08, .45)));
  [-1, 1].forEach(sx => body.add(at(box(.05, .06, .02, '#111', .01), sx * .1, .92, .72)));
  const legs = []; [[-.15, .32], [.15, .32], [-.15, -.32], [.15, -.32]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, .4, z); g.add(at(box(.14, .4, .14, c, .03), 0, -.2, 0)); body.add(g); legs.push(g) });
  const tail = new THREE.Group(); tail.position.set(0, .7, -.45); tail.add(at(box(.08, .08, .3, c, .03), 0, .05, -.12)); body.add(tail);
  return { root, body, legs, tail, dog: true, setFace() {} };
}

function pose(ch, act, t, ph = 0) {
  if (ch.dog) { const w = act === 'walk' || act === 'run' ? Math.sin(t * 12 + ph) * .6 : 0; ch.legs.forEach((l, i) => l.rotation.x = (i % 2 ? -1 : 1) * w); ch.tail.rotation.y = Math.sin(t * 14) * .6; ch.body.position.y = Math.abs(Math.sin(t * 6)) * .04; return }
  const B = ch.body; B.position.set(0, 0, 0); B.rotation.set(0, 0, 0); ch.neck.rotation.set(0, 0, 0);
  [ch.legL, ch.legR, ch.armL, ch.armR].forEach(g => g.rotation.set(0, 0, 0));
  const tt = t + ph, br = Math.sin(tt * 2.2) * .03;
  ch.armL.rotation.z = -.06; ch.armR.rotation.z = .06; ch.neck.rotation.x = br;
  let face = 'smile';
  switch (act) {
    case 'walk': case 'run': case 'carry': {
      const f = act === 'run' ? 11 : 7, a = act === 'run' ? .95 : .55, s = Math.sin(tt * f);
      ch.legL.rotation.x = s * a; ch.legR.rotation.x = -s * a; ch.armL.rotation.x = -s * a * .9; ch.armR.rotation.x = s * a * .9;
      B.position.y = Math.abs(Math.cos(tt * f)) * (act === 'run' ? .12 : .05); if (act === 'run') B.rotation.x = .18;
      if (act === 'carry') { ch.armL.rotation.x = ch.armR.rotation.x = -1.3 }
      break }
    case 'laugh': case 'cheer': {
      if (act === 'cheer') { const s = Math.sin(tt * 9); ch.armL.rotation.z = -2.6 + s * .3; ch.armR.rotation.z = 2.6 - s * .3; B.position.y = Math.max(0, Math.sin(tt * 7)) * .35 }
      else { B.rotation.x = -.18 + Math.sin(tt * 22) * .04; ch.neck.rotation.x = -.35 + Math.sin(tt * 22) * .08; ch.armL.rotation.x = -.9; ch.armR.rotation.x = -.9; ch.armL.rotation.z = .45; ch.armR.rotation.z = -.45; B.position.y = Math.abs(Math.sin(tt * 22)) * .05 }
      face = 'laugh'; break }
    case 'point': ch.armR.rotation.x = -1.55; ch.armR.rotation.z = .1; face = 'smile'; break;
    case 'talk': ch.armR.rotation.x = -.6 + Math.sin(tt * 4) * .35; ch.armL.rotation.x = -.3 + Math.sin(tt * 3 + 1) * .2; ch.neck.rotation.y = Math.sin(tt * 2) * .15; break;
    case 'panic': { const s = Math.sin(tt * 18); ch.armL.rotation.z = -2.4 + s * .4; ch.armR.rotation.z = 2.4 - s * .4; B.position.x = Math.sin(tt * 25) * .03; face = 'shock'; break }
    case 'sit': ch.legL.rotation.x = ch.legR.rotation.x = -1.5; B.position.y = -.5; B.position.z = -.1; ch.armL.rotation.x = ch.armR.rotation.x = -.5; face = 'sad'; break;
    case 'sad': case 'think': ch.neck.rotation.x = .35; B.rotation.x = .05; ch.armL.rotation.x = ch.armR.rotation.x = .1; face = act === 'sad' ? 'sad' : 'neutral'; if (act === 'think') { ch.armR.rotation.x = -2.2; ch.armR.rotation.z = -.5; ch.neck.rotation.x = -.15 } break;
    case 'look': ch.neck.rotation.y = Math.sin(tt * 1.3) * .6; face = 'neutral'; break;
    case 'hide': B.position.y = -.45; ch.legL.rotation.x = ch.legR.rotation.x = -1.2; B.rotation.x = .3; ch.armL.rotation.x = ch.armR.rotation.x = -2.4; face = 'shock'; break;
    case 'fall': B.rotation.x = -Math.min(1.5, tt * 3) ; face = 'shock'; break;
    case 'sleep': B.rotation.x = -1.57; B.position.set(0, .3, -1); face = 'neutral'; break;
    case 'reach': ch.armL.rotation.x = ch.armR.rotation.x = -1.4; face = 'smile'; break;
    default: break;
  }
  return face;
}

// ---------- town ----------
const world = new THREE.Group(); scene.add(world);
const snowCover = [], clouds = [];
let groundMat, roadMat;
function buildTown() {
  const R = rnd(7);
  groundMat = mat('#7cc35a'); const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), groundMat); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; world.add(g);
  roadMat = mat('#55585e');
  const road = (x, z, w, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .04, d), roadMat); m.position.set(x, .02, z); m.receiveShadow = true; world.add(m) };
  const walk = (x, z, w, d) => { const m = box(w, .16, d, '#c9c3b8', 0); m.position.set(x, .08, z); m.castShadow = false; world.add(m) };
  road(0, 0, 160, 5); [-30, 0, 30].forEach(x => road(x, 0, 5, 160)); road(0, -26, 160, 4); road(0, 26, 160, 4);
  for (let x = -78; x < 80; x += 4) if (Math.abs(x) % 30 > 3.5 && Math.abs(Math.abs(x) - 30) > 3.5) { const m = box(1.6, .02, .2, '#f4f4f4', 0); m.position.set(x, .05, 0); m.castShadow = false; world.add(m) }
  walk(0, 3.4, 160, 1.8); walk(0, -3.4, 160, 1.8);
  const roofC = ['#c0392b', '#7b4a2f', '#34495e', '#2e6b8a', '#8e3b46', '#5b5b5b'], wallC = ['#f6e7c8', '#ffd7d7', '#d7ecff', '#e3f7d7', '#fff1b8', '#f0dcff', '#ffffff', '#ffe0c2'];
  const house = (x, z, face) => {
    const h = new THREE.Group(), w = 5 + R() * 1.5, d = 4.5, hh = 3 + (R() < .3 ? 2.6 : 0), wc = wallC[Math.floor(R() * wallC.length)], rc = roofC[Math.floor(R() * roofC.length)];
    h.add(at(box(w, hh, d, wc, .05), 0, hh / 2, 0));
    const roofG = new THREE.CylinderGeometry(0, 1, 1, 4, 1); roofG.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofG, mat(rc)); roof.scale.set(w * .78, 1.8, d * .78); roof.position.y = hh + .9; roof.castShadow = true; h.add(roof); snowCover.push({ m: roof, c: rc });
    const winM = mat('#9fd3ff', { emissive: 0x000000 }); winM.userData.win = true;
    for (let fl = 0; fl < (hh > 4 ? 2 : 1); fl++) [-1.4, 1.4].forEach(wx => { h.add(at(box(1, 1, .1, '#ffffff', .02), wx, 1.8 + fl * 2.6, d / 2 + .02)); const gl = box(.8, .8, .1, winM, 0); gl.castShadow = false; h.add(at(gl, wx, 1.8 + fl * 2.6, d / 2 + .06)) });
    h.add(at(box(1, 1.8, .12, '#7b4a2f', .03), 0, .9, d / 2 + .04));
    h.position.set(x, 0, z); h.rotation.y = face; world.add(h);
  };
  const tree = (x, z, s = 1) => {
    const t = new THREE.Group(); t.add(at(box(.4 * s, 1.6 * s, .4 * s, '#7b4a2f', .05), 0, .8 * s, 0));
    const fc = ['#3f9e4d', '#4fb35a', '#2f8a46', '#66bb44'][Math.floor(R() * 4)];
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 * s, 0), mat(fc, { flatShading: true })); f.position.y = 2.6 * s; f.castShadow = true; t.add(f); snowCover.push({ m: f, c: fc, tree: true });
    t.position.set(x, 0, z); world.add(t);
  };
  const lamp = (x, z) => { const l = new THREE.Group(); l.add(at(box(.14, 3.4, .14, '#333', 0), 0, 1.7, 0)); const b = box(.4, .35, .4, mat('#fff4c2', { emissive: 0x000000 }), .05); b.material.userData.lamp = true; l.add(at(b, 0, 3.5, 0)); l.position.set(x, 0, z); world.add(l) };
  for (let x = -75; x < 78; x += 8.5) {
    if (Math.abs(Math.abs(x) - 30) < 4 || Math.abs(x) < 4) continue;
    house(x, 8, Math.PI); house(x, -8, 0); house(x + 1, 19.5, 0); house(x + 1, -19.5, Math.PI); house(x - 1, 33, Math.PI); house(x - 1, -33, 0);
    if (R() < .8) tree(x + 4.2, 5.4, .8 + R() * .3); if (R() < .8) tree(x + 4.2, -5.4, .8 + R() * .3);
    lamp(x + 2, 4.6); lamp(x - 2, -4.6);
  }
  for (let i = 0; i < 90; i++) { const x = (R() - .5) * 200, z = (R() < .5 ? 1 : -1) * (40 + R() * 60); tree(x, z, .8 + R() * .6) }
  // parkerede biler
  const carC = ['#e74c3c', '#3a7bd5', '#f1c40f', '#27ae60', '#ecf0f1', '#8e44ad', '#ff8a1c', '#2c3e50'];
  const car = (x, z, rot) => { const c = new THREE.Group(), col = carC[Math.floor(R() * carC.length)];
    c.add(at(box(3.4, .75, 1.6, col, .12), 0, .65, 0)); c.add(at(box(1.9, .65, 1.45, col, .12), -.2, 1.3, 0));
    const gm = mat('#9fd3ff'); c.add(at(box(1.7, .45, 1.5, gm, .05), -.2, 1.32, 0)); c.add(at(box(.08, .45, 1.3, gm, .02), .76, 1.3, 0));
    [[-1.1, .8], [1.1, .8], [-1.1, -.8], [1.1, -.8]].forEach(([wx, wz]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .25, 14), mat('#1b1b1b')); w.rotation.x = Math.PI / 2; w.position.set(wx, .33, wz); w.castShadow = true; c.add(w) });
    [-1, 1].forEach(sz => c.add(at(box(.06, .18, .3, mat('#fff7c2', { emissive: 0x332200 }), .02), 1.72, .75, sz * .5)));
    c.position.set(x, 0, z); c.rotation.y = rot; world.add(c); snowCover.push({ m: c.children[1], c: col }) };
  for (let x = -74; x < 76; x += 6 + R() * 9) { if (Math.abs(Math.abs(x) - 30) < 4 || Math.abs(x) < 3) continue; if (R() < .55) car(x, 1.55, 0); if (R() < .45) car(x + 3, -1.55, Math.PI) }
  // skyer
  for (let i = 0; i < 26; i++) { const cl = new THREE.Group(); for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + R() * 2.5, 0), mat('#ffffff', { flatShading: true, roughness: 1 })); m.position.set(j * 2.6 - 4, R() * 1.2, R() * 2); m.scale.y = .6; cl.add(m) } cl.position.set((R() - .5) * 220, 32 + R() * 14, (R() - .5) * 220); clouds.push(cl); world.add(cl) }
  // fontæne på pladsen ved x=30
  const fo = new THREE.Group(); fo.add(at(box(3.2, .5, 3.2, '#bfc5cc', .1), 0, .25, 0)); fo.add(at(box(2.6, .1, 2.6, '#5fb8f0', .02), 0, .5, 0)); fo.add(at(box(.5, 1.4, .5, '#bfc5cc', .1), 0, 1, 0)); fo.position.set(15, 0, -14); world.add(fo);
}
buildTown();

// ---------- rum (inde) ----------
const room = new THREE.Group(); room.position.set(300, 0, 0); scene.add(room);
let roomWin, bedG, schoolG;
function buildRoom() {
  const fl = box(8, .2, 8, '#c49a6c', 0); fl.position.y = -.1; room.add(fl);
  room.add(at(box(8, 4.5, .2, '#bcd6ee', 0), 0, 2.25, -4)); room.add(at(box(.2, 4.5, 8, '#cfe2f3', 0), -4, 2.25, 0)); room.add(at(box(.2, 4.5, 8, '#cfe2f3', 0), 4, 2.25, 0));
  roomWin = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ color: 0xb8c4d0 })); roomWin.position.set(1.2, 2.4, -3.88); room.add(roomWin);
  room.add(at(box(2.6, .14, .14, '#ffffff', 0), 1.2, 3.35, -3.85)); room.add(at(box(2.6, .14, .14, '#ffffff', 0), 1.2, 1.45, -3.85)); room.add(at(box(.1, 1.9, .14, '#ffffff', 0), 1.2, 2.4, -3.85));
  const bed = new THREE.Group(); bed.add(at(box(2, .5, 3.4, '#7b4a2f', .05), 0, .35, 0)); bed.add(at(box(1.9, .3, 3.2, '#ffffff', .1), 0, .72, 0)); bed.add(at(box(1.95, .25, 2.2, '#3a7bd5', .1), 0, .8, .5)); bed.add(at(box(1.2, .25, .6, '#ffffff', .1), 0, .95, -1.2));
  bed.position.set(-2.6, 0, -1.8); room.add(bed); bedG = bed;
  schoolG = new THREE.Group(); schoolG.add(at(box(4.4, 2, .1, '#2f5d46', .02), -.8, 2.5, -3.85)); schoolG.add(at(box(4.6, .12, .2, '#7b4a2f', .02), -.8, 1.45, -3.8));
  [[-2.4, -.8], [0, -.8], [2.4, -.8], [-2.4, 1.6], [2.4, 1.6]].forEach(([x, z]) => { schoolG.add(at(box(1.4, .1, .9, '#d9b38c', .02), x, .9, z)); schoolG.add(at(box(.1, .85, .7, '#777', 0), x, .45, z)) }); room.add(schoolG);
  room.add(at(box(1.4, .8, .8, '#e3c08f', .04), 2.8, .4, -3.3)); room.add(at(box(.9, .14, 1, '#d63a3a', .04), -2.4, .07, 1.4));
}
buildRoom();

// ---------- sne / regn ----------
const NS = 2600, snowGeo = new THREE.BoxGeometry(.07, .07, .07), snow = new THREE.InstancedMesh(snowGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NS);
const PALC = ['#ff4d6d', '#ffd23f', '#3ec1d3', '#7bd389', '#b388ff', '#ff8a1c'].map(c => new THREE.Color(c)), WHITE = new THREE.Color('#ffffff'), GOLD = new THREE.Color('#ffc928'), RAINC = new THREE.Color('#9fc3e8');
snow.frustumCulled = false; scene.add(snow); const sR = rnd(3), sd = []; for (let i = 0; i < NS; i++) sd.push([sR() * 24 - 12, sR() * 14, sR() * 24 - 12, .6 + sR() * .8, sR() * 6]);
const dummy = new THREE.Object3D();
function updSnow(t, amount, center, rain, kind = rain ? 'rain' : 'snow') {
  const n = Math.floor(NS * amount); snow.count = n; snow.material.color.set(0xffffff);
  const conf = kind === 'confetti', coin = kind === 'coins';
  for (let i = 0; i < n; i++) { const [x, y, z, sp, ph] = sd[i]; const yy = ((y - t * sp * (rain ? 9 : 1.4)) % 14 + 14) % 14;
    dummy.position.set(center.x + x + Math.sin(t * .8 + ph) * (rain ? 0 : .4), yy, center.z + z);
    if (conf) { dummy.scale.set(2.2, .4, 1.4); dummy.rotation.set(t * 3 + ph, t * 2 + ph, 0) } else if (coin) { dummy.scale.set(2.6, 2.6, .6); dummy.rotation.set(0, t * 6 + ph, 0) } else { dummy.scale.set(rain ? .3 : 1, rain ? 6 : 1, rain ? .3 : 1); dummy.rotation.set(0, 0, 0) }
    dummy.updateMatrix(); snow.setMatrixAt(i, dummy.matrix); snow.setColorAt(i, conf ? PALC[i % PALC.length] : coin ? GOLD : rain ? RAINC : WHITE) }
  if (snow.instanceColor) snow.instanceColor.needsUpdate = true;
  snow.instanceMatrix.needsUpdate = true;
}

// ---------- miljø pr. beat ----------
function setEnv(sc) {
  const snowy = sc.set === 'snow' || sc.snowy, night = !!sc.night, mood = sc.mood;
  const sky = night ? SKY.night : mood === 'danger' ? SKY.danger : snowy ? SKY.snow : sc.sky ? SKY[sc.sky] : SKY.day;
  scene.background = sky[0]; scene.fog = new THREE.Fog(sky[1], 35, 150);
  groundMat.color.set(snowy ? '#eef3f8' : '#7cc35a'); roadMat.color.set(snowy ? '#8a9098' : '#55585e');
  snowCover.forEach(o => o.m.material.color.set(snowy ? (o.tree ? '#dfeee6' : '#f2f6fa') : o.c));
  hemi.intensity = night ? .35 : mood === 'danger' ? .9 : 1.6; hemi.color.set(night ? 0x6f86c8 : 0xdfefff);
  sun.intensity = night ? .5 : mood === 'danger' ? 1.6 : snowy ? 1.8 : 2.6; sun.color.set(night ? 0x9fb4ff : mood === 'danger' ? 0xffa58a : 0xfff2dd);
  Object.values(M).forEach(m => { if (m.userData.win) m.emissive.set(night ? 0xffc65a : 0x000000); if (m.userData.lamp) m.emissive.set(night ? 0xffe08a : 0x000000) });
  roomWin.material.color.set(night ? 0x1c2850 : sc.mood === 'tense' ? 0x9aa6b2 : 0xbfe3ff);
}

// ---------- instruktør ----------
const STAGES = [[-12, -2.4], [12, -2.4], [44, -2.4], [-44, -2.4], [-60, -2.4], [20, -2.4], [60, -2.4], [-20, -2.4]];
let beats = [], total = 0, cast = [];
const SHOTS = ['wide', 'medium', 'close', 'low', 'medium', 'wide', 'close', 'over'];
function parseCast(sc, i) {
  let list = sc.cast;
  if (!list) { list = ['hero:' + (sc.act || 'stand')]; const p = sc.props || []; if (p.includes('person')) list.push('adult', 'kid'); if (p.includes('zombie')) list.push('zombie'); if (p.includes('dog')) list.push('dog') }
  return list.map((s, k) => { const [kind, act] = String(s).split(':'); return { kind, act: act || (k === 0 ? sc.act : null) } });
}
const emoCache = {};
function emoTex(k) { if (emoCache[k]) return emoCache[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = '900 104px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#111';
  if (k === 'drop') { g.fillStyle = '#4fb3ff'; g.beginPath(); g.moveTo(64, 14); g.quadraticCurveTo(108, 80, 64, 112); g.quadraticCurveTo(20, 80, 64, 14); g.fill(); g.lineWidth = 7; g.stroke() }
  else if (k === 'heart') { g.fillStyle = '#ff4d6d'; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(-10, 60, 30, 0, 64, 36); g.bezierCurveTo(98, 0, 138, 60, 64, 108); g.fill(); g.lineWidth = 7; g.stroke() }
  else { const txt = { bang: '!', q: '?', z: 'Z' }[k]; g.strokeText(txt, 64, 70); g.fillStyle = k === 'bang' ? '#ff3b3b' : k === 'q' ? '#ffd23f' : '#ffffff'; g.fillText(txt, 64, 70) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return emoCache[k] = t }
const EMO = { panic: 'bang', fall: 'bang', hide: 'bang', think: 'q', look: 'q', sleep: 'z', sad: 'drop' };
let extras = [], propObjs = [];
function addProps(sc, P, inside) {
  propObjs.forEach(o => o.parent && o.parent.remove(o)); propObjs = [];
  const p = sc.props || [], add = (o, x, z) => { o.position.set(P.x + x, inside ? 0 : 0, P.z + z); scene.add(o); propObjs.push(o); return o };
  if (p.includes('fire')) { const f = new THREE.Group(); [0, 1, 2].forEach(k => { const l = box(.9, .16, .16, '#6b4226', .03); l.rotation.y = k * 1.05; l.position.y = .1; f.add(l) });
    const fl = new THREE.Mesh(new THREE.ConeGeometry(.35, 1, 7), new THREE.MeshBasicMaterial({ color: 0xff8a1c })); fl.position.y = .6; f.add(fl); const fl2 = new THREE.Mesh(new THREE.ConeGeometry(.2, .7, 7), new THREE.MeshBasicMaterial({ color: 0xffe14d })); fl2.position.y = .5; f.add(fl2); f.userData.flame = [fl, fl2]; add(f, 1.6, .8) }
  if (p.includes('box') || p.includes('cans')) add(box(.8, .8, .8, '#c49a6c', .04), -1.8, .6).position.y = .4;
  if (p.includes('tree') && inside) add(new THREE.Mesh(new THREE.ConeGeometry(.9, 2.4, 7), mat('#2f8a46', { flatShading: true })), -2.5, -2.5).position.y = 1.2;
}
function spawnExtras(i, P, inside, night) {
  extras.forEach(e => e.ch.root.parent && e.ch.root.parent.remove(e.ch.root)); extras = [];
  if (inside) return; const R = rnd(i * 13 + 7), n = night ? 2 : 6;
  for (let k = 0; k < n; k++) { const ch = makeChar(R() < .3 ? 'kid' : 'adult', 500 + i * 17 + k), side = R() < .5 ? 1 : -1, dir = R() < .5 ? 1 : -1;
    const z = side > 0 ? -4.3 : -3.9; ch.root.position.set(P.x + (R() < .5 ? -1 : 1) * (7 + R() * 22), 0, z); ch.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(ch.root); extras.push({ ch, dir, sp: .9 + R() * .7, x0: ch.root.position.x, ph: R() * 6 }) }
}
function setupBeat(i) {
  cast.forEach(c => { c.ch.root.parent && c.ch.root.parent.remove(c.ch.root); c.emo && c.emo.parent && c.emo.parent.remove(c.emo) }); cast = [];
  const b = beats[i], sc = b.scene, inside = ['room', 'house', 'school', 'hospital', 'lab', 'bunker', 'cellar', 'elevator'].includes(sc.set) && !sc.outside;
  camera.fov = sc.fov || 52; camera.updateProjectionMatrix();
  setEnv(sc); bedG.visible = sc.set === 'room' || sc.set === 'house'; schoolG.visible = sc.set === 'school';
  const st = inside ? [300, 0] : (sc.stage || STAGES[i % STAGES.length]);
  const P = new THREE.Vector3(st[0], 0, inside ? 0 : st[1]);
  const list = parseCast(sc, i), n = list.length;
  list.forEach((c, k) => {
    const ch = c.kind === 'dog' ? makeDog(i * 10 + k) : makeChar(c.kind === 'adult' ? 'adult' : c.kind, i * 31 + k * 7 + (c.kind === 'hero' ? 0 : 3));
    const off = n === 1 ? 0 : (k - (n - 1) / 2) * 1.6;
    ch.root.position.set(P.x + off, 0, P.z + (k === 0 ? .3 : -.3 - Math.abs(off) * .15)); ch.root.rotation.y = n > 1 ? -off * .12 : 0;
    if (inside && c.act === 'sit') { ch.root.position.set(P.x + 1.2, .45, P.z - 2.4); ch.root.rotation.y = .3 }
    if (inside && c.act === 'sleep') { ch.root.position.set(P.x - 2.6, .9, P.z - 1.2) }
    scene.add(ch.root); const act = c.act || (['cheer', 'panic', 'run', 'walk', 'laugh'].includes(sc.act) ? sc.act : (k % 2 ? 'talk' : 'stand'));
    let emo = null; const ek = c.emo || EMO[act]; if (ek && !ch.dog) { emo = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoTex(ek), depthTest: false })); emo.scale.setScalar(.55); scene.add(emo) }
    cast.push({ ch, act, base: ch.root.position.clone(), ph: k * 1.3, emo });
  });
  addProps(sc, P, inside); spawnExtras(i, P, inside, sc.night);
  b.P = P; b.inside = inside; b.shot = sc.shot || (i === 0 ? (inside ? 'close' : 'medium') : inside ? (i % 2 ? 'close' : 'medium') : SHOTS[i % SHOTS.length]);
  b.shots = shotsFor(b);
  const lead = cast[0];
  b.focus = lead ? lead.ch.root.position : P;
  spot.position.set(P.x + 2, 3.5, P.z + 3); spot.intensity = sc.night || inside ? 18 : 0;
  sun.position.set(P.x + 10, 18, P.z + 9); sun.target.position.copy(P);
}
function shotsFor(b) {
  if (b.scene.oneShot) return [b.shot];
  const alt = { aerial: 'medium', wide: 'close', medium: 'close', close: 'medium', low: 'close', over: 'medium' };
  const second = b.scene.shot2 || alt[b.shot] || 'medium', n = Math.max(1, Math.min(5, Math.round(b.dur / 1.35)));
  const s = []; for (let j = 0; j < n; j++) s.push(j % 2 ? second : b.shot); return s;
}
function camFor(b, k, t) {
  const n = b.shots.length, si = Math.min(n - 1, Math.floor(k * n)); b.shot = b.shots[si]; k = k * n - si;
  const e = ease(k), lead = cast[0], hp = new THREE.Vector3();
  if (lead && !lead.ch.dog) lead.ch.neck.getWorldPosition(hp); else hp.set(b.focus.x, 1.3, b.focus.z);
  const H = hp.y + .3, people = cast.filter(c => !c.ch.dog);
  const xs = people.map(c => c.ch.root.position.x), gx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : b.focus.x, spread = xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
  const gz = b.focus.z, zMax = b.inside ? 6 : 7.4; let cp, look;
  if (b.shot === 'close' && lead && ['fall', 'sleep', 'sit', 'hide', 'walk', 'run', 'carry'].includes(lead.act)) b.shot = 'medium';
  switch (b.shot) {
    case 'aerial': cp = [gx, lerp(34, 10, e), gz + lerp(22, 9, e)]; look = [gx, 1, gz]; break;
    case 'close': cp = [hp.x + lerp(.55, .3, e), H - .12, hp.z + lerp(2.6, 2.15, e)]; look = [hp.x, H - .12, hp.z]; break;
    case 'wide': { const d = Math.max(8, spread * 2.2 + 5); cp = [gx - d * lerp(.72, .62, e), 3 + lerp(.4, 0, e), gz + Math.min(zMax, d * .55)]; look = [gx, 1.2, gz]; break }
    case 'low': { const d = Math.max(4.4, spread * 1.6 + 3.6); cp = [gx + lerp(1.2, -1, e), .55, gz + Math.min(zMax, d)]; look = [gx, H * .9, gz]; break }
    case 'over': cp = [gx + lerp(-2.5, -1.5, e), lerp(7, 5.5, e), gz + Math.min(zMax, lerp(7, 6, e))]; look = [gx, 1.1, gz]; break;
    default: { const d = Math.max(5, spread * 1.9 + 3.4); cp = [gx + lerp(2.2, 1.4, e), H * .72 + .35, gz + Math.min(zMax, lerp(d * 1.12, d, e))]; look = [gx, H * .62, gz] }
  }
  const cs = b.scene.camShift; if (cs) { cp[0] += cs[0]; look[0] += cs[0]; cp[1] += cs[1] || 0; look[1] += cs[1] || 0 }
  const sh = b.scene.mood === 'danger' ? .05 : .015;
  camera.position.set(cp[0] + Math.sin(t * 1.7) * sh, cp[1] + Math.sin(t * 2.3 + 1) * sh, cp[2]);
  camera.lookAt(look[0] + Math.sin(t * 1.1) * sh, look[1], look[2]);
  // figurer foran fokus skjules
  const v = hp.clone().sub(camera.position), L = v.length(); v.normalize();
  cast.forEach((c, i) => { if (i === 0) { c.ch.root.visible = true; return } const w = c.ch.root.position.clone().setY(H * .6).sub(camera.position), pr = w.dot(v), perp = w.sub(v.clone().multiplyScalar(pr)).length();
    c.ch.root.visible = !(pr > 0 && pr < L - .6 && perp < .9); if (c.emo) c.emo.visible = c.ch.root.visible });
  b.head = hp;
}

// ---------- tekst ----------
function wordAt(t) {
  for (const b of beats) { if (t < b.start || t >= b.start + b.dur) continue; let cur = null; for (const w of b.words) if (t >= b.start + w.s - .02) cur = w; if (cur && t < b.start + cur.e + .35) return { w: cur.w, since: t - b.start - cur.s }; return cur ? { w: cur.w, since: t - b.start - cur.s } : null }
  return null;
}
function caption(t) {
  const c = wordAt(t); if (!c) return;
  const word = c.w.replace(/^["“]|["”]$/g, '').toLowerCase(), pop = c.since < .09 ? 1.25 - c.since / .09 * .25 : 1;
  const S0 = Math.min(W, H) / 1080; let size = Math.round(185 * S0); ctx.font = `800 ${size}px Cap`; while (ctx.measureText(word).width > W * .86 && size > 60 * S0) { size -= 6; ctx.font = `800 ${size}px Cap` }
  ctx.save(); ctx.translate(W / 2, H * (W > H ? .8 : .66)); ctx.scale(pop, pop); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * .24; ctx.strokeStyle = '#111'; ctx.strokeText(word, 0, 0);
  ctx.fillStyle = '#fff'; ctx.fillText(word, 0, 0); ctx.restore();
}

// ---------- API ----------
let curBeat = -1, hidden = [], boxes = null; const ray = new THREE.Raycaster();
window.SETUP = d => { beats = d.tl.map(x => ({ ...x, scene: x.scene || {} })); total = d.total; curBeat = -1; return { frames: Math.ceil(total * FPS) } };
window.FRAME = (f, q = .9) => {
  const t = f / FPS; let i = beats.findIndex(b => t >= b.start && t < b.start + b.dur); if (i < 0) i = beats.length - 1;
  if (i !== curBeat) { setupBeat(i); curBeat = i }
  const b = beats[i], k = (t - b.start) / b.dur, sc = b.scene;
  cast.forEach(c => {
    const moving = c.act === 'walk' || c.act === 'run'; const sp = c.act === 'run' ? 3.2 : 1.3;
    if (moving && !b.inside) { c.ch.root.position.x = c.base.x + 2.5 - (t - b.start) * sp; c.ch.root.rotation.y = -0.85 }
    let face = pose(c.ch, c.act, t, c.ph); face = sc.face && c === cast[0] ? sc.face : face;
    if (face !== 'laugh' && face !== 'shock' && ((t + c.ph * 1.7) % 3.3) < .13) face = 'blink';
    c.ch.setFace(face);
    if (c.emo) { const hp = new THREE.Vector3(); c.ch.neck.getWorldPosition(hp); c.emo.position.set(hp.x + .25, hp.y + 1 + Math.sin(t * 5) * .06, hp.z); const pk = Math.min(1, (t - b.start) / .2); c.emo.scale.setScalar(.55 * (pk < 1 ? pk * 1.3 : 1)) }
  });
  extras.forEach(e => { e.ch.root.position.x = e.x0 + e.dir * e.sp * (t - b.start); e.ch.root.visible = Math.abs(e.ch.root.position.x - b.focus.x) > 2.5; pose(e.ch, 'walk', t * .8, e.ph); if (((t + e.ph) % 3.7) < .12) e.ch.setFace('blink'); else e.ch.setFace('smile') });
  propObjs.forEach(o => o.userData.flame && o.userData.flame.forEach((f, j) => { f.scale.set(1 + Math.sin(t * 20 + j) * .12, 1 + Math.sin(t * 13 + j * 2) * .2, 1) }));
  clouds.forEach((c, j) => c.position.x += .01);
  if ((sc.props || []).includes('fire')) { spot.intensity = 25 + Math.sin(t * 17) * 6; spot.color.set(0xff9a3a) } else spot.color.set(0xffd59a);
  camFor(b, k, t); camera.updateMatrixWorld();
  hidden.forEach(o => o.visible = true); hidden = [];
  if (!b.inside) {
    if (!boxes) boxes = world.children.slice(1).map(o => [o, new THREE.Box3().setFromObject(o).expandByScalar(.3)]);
    const hit = new THREE.Vector3(), right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), hd = b.head || new THREE.Vector3(b.focus.x, 1.6, b.focus.z);
    const pts = [hd, new THREE.Vector3(b.focus.x, .3, b.focus.z), hd.clone().setY(hd.y * .55).addScaledVector(right, .8), hd.clone().setY(hd.y * .55).addScaledVector(right, -.8)];
    for (const [o, bb] of boxes) { if (!o.visible) continue; let block = bb.containsPoint(camera.position) || bb.distanceToPoint(camera.position) < 1.2;
      for (const q of pts) { if (block) break; const dir = q.clone().sub(camera.position), len = dir.length(); ray.set(camera.position, dir.normalize()); if (ray.ray.intersectBox(bb, hit) && hit.distanceTo(camera.position) < len - .5) block = true }
      if (block) { o.visible = false; hidden.push(o) } } }
  const wx = sc.weather || (sc.set === 'snow' && (sc.props || []).length ? 'snow' : (sc.props || []).includes('rain') ? ((sc.set === 'snow' || sc.snowy) ? 'snow' : 'rain') : null);
  let amt = wx ? (sc.snowAmt ?? .45) : 0; if (sc.snowRamp) amt = k < sc.snowRamp ? .08 : Math.min(1, .08 + (k - sc.snowRamp) * 3);
  if (wx === 'confetti' || wx === 'coins') amt = sc.snowAmt ?? (wx === 'coins' ? .12 : .35);
  updSnow(t, b.inside && wx !== 'confetti' ? 0 : amt, camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(6)), wx === 'rain', wx || 'snow');
  renderer.render(scene, camera);
  ctx.filter = 'saturate(1.18) contrast(1.06)'; ctx.drawImage(gl, 0, 0); ctx.filter = 'none';
  if (sc.mood === 'danger') { ctx.fillStyle = 'rgba(120,0,0,.12)'; ctx.fillRect(0, 0, W, H) }
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.28)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  caption(t);
  return out.toDataURL('image/jpeg', q);
};
window.CUTS = () => { const c = []; beats.forEach(b => { c.push(b.start); const s = shotsFor(b); for (let j = 1; j < s.length; j++) c.push(b.start + b.dur * j / s.length) }); return c.slice(1) };
window.READY = document.fonts.load('800 100px Cap').then(() => true);
