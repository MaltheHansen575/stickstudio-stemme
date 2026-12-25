// In This Town 3D: blokkede figurer i en lav-poly by. Styres af window.SETUP(data) og window.FRAME(t).
import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { PEOPLE, BIG, parseActor, parseMods, makeKit } from './rules.js';

const QS = new URLSearchParams(location.search), W = +(QS.get('w') || 1080), H = +(QS.get('h') || 1920), FPS = 30, PORTRAIT = H > W, W0 = W, H0 = H;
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
const KIT = makeKit(THREE, box, mat, at);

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
function makeChar(kind0, seed, mods = {}) {
  const who = PEOPLE[kind0], kind = who ? who.base : kind0, skinM = [], hairM = [];
  const R = rnd(seed * 97 + 13), pick = a => a[Math.floor(R() * a.length)];
  const L = { skin: pick(SKINS), shirt: pick(SHIRTS), pants: pick(PANTS), hairC: pick(HAIRC), long: R() < .35, ...(LOOKS[kind] || {}), ...(who || {}) };
  if (mods.hair) L.tophat = L.chef = L.clown = false;
  const kid = kind === 'kid' || kind === 'hero', s = kid ? .82 : 1;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group(), neck = new THREE.Group();
  const lw = .44, lh = .9, tw = .9, th = .9, d = .45;
  [legL, legR].forEach((g, i) => { g.position.set((i ? .5 : -.5) * lw * 1.02, lh, 0); g.add(at(box(lw, lh, d, L.pants), 0, -lh / 2, 0)); body.add(g) });
  const torso = at(box(tw, th, d, L.shirt, .05), 0, lh + th / 2, 0); body.add(torso);
  if (L.coat) { body.add(at(box(tw + .04, th * .98, .06, '#ffffff'), 0, lh + th / 2, d / 2 + .01)); body.add(at(box(.12, th * .9, .07, '#d0d6dc'), 0, lh + th / 2, d / 2 + .04)) }
  if (L.clown) [['#e74c3c', -.2, .2], ['#3a7bd5', .22, -.1], ['#27ae60', -.15, -.25]].forEach(([c, x, y]) => body.add(at(box(.16, .16, .03, c, .02), x, lh + th / 2 + y, d / 2 + .01)));
  [armL, armR].forEach((g, i) => { g.position.set((i ? 1 : -1) * (tw / 2 + .22), lh + th - .08, 0); const a = at(box(.42, .9, .42, L.coat ? '#ffffff' : L.shirt), 0, -.37, 0); g.add(a); const hand = at(box(.4, .2, .4, L.skin), 0, -.78, 0); skinM.push(hand); g.add(hand); body.add(g) });
  neck.position.set(0, lh + th, 0); body.add(neck);
  const hs = .56, head = box(hs, hs, hs, L.skin, .1); head.position.y = hs / 2 + .02; neck.add(head);
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex('smile', L.skin) });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(hs * .86, hs * .86), new THREE.MeshStandardMaterial({ map: faceTex('smile', L.skin), roughness: .8 }));
  face.position.set(0, hs / 2 + .02, hs / 2 + .002); neck.add(face); skinM.push(head, face);
  const hy = hs + .02;
  if (L.chef) { neck.add(at(box(hs + .06, .18, hs + .06, '#ffffff', .03), 0, hy + .02, 0)); neck.add(at(box(hs + .2, .3, hs + .2, '#ffffff', .12), 0, hy + .24, 0)) }
  else if (L.cap) { neck.add(at(box(hs + .06, .2, hs + .06, L.cap, .05), 0, hy + .02, 0)); neck.add(at(box(hs * .9, .05, .3, L.cap, .02), 0, hy - .06, hs / 2 + .14)); neck.add(at(box(.14, .14, .03, '#ffffff', .02), 0, hy + .02, hs / 2 + .04)) }
  else if (L.tophat) { neck.add(at(box(hs + .2, .05, hs + .2, '#111'), 0, hy, 0)); neck.add(at(box(hs * .8, .5, hs * .8, '#111', .03), 0, hy + .27, 0)) }
  else if (L.clown) { [-1, 1].forEach(sx => neck.add(at(box(.22, .3, .4, L.hairC, .1), sx * (hs / 2 + .06), hy - .18, -.02))); neck.add(new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), mat('#ff2a2a'))).position.set(0, hs / 2 - .02, hs / 2 + .07) }
  else if (!L.torn || R() < .5) {
    const add = m => { hairM.push(m); neck.add(m) };
    add(at(box(hs + .05, .13, hs + .05, L.hairC, .05), 0, hy - .02, -.01));
    add(at(box(hs + .05, L.long ? .62 : .3, .12, L.hairC, .04), 0, hy - (L.long ? .34 : .17), -hs / 2 - .03));
    if (L.long) [-1, 1].forEach(sx => add(at(box(.1, .5, hs * .7, L.hairC, .03), sx * (hs / 2 + .03), hy - .28, -.08)));
  }
  // brillestel, så øjnene kan ses (før var glassene helt sorte)
  if (L.glasses) { [-1, 1].forEach(sx => [[.15, .018, 0, .066], [.15, .018, 0, -.066], [.018, .15, .066, 0], [.018, .15, -.066, 0]].forEach(([w, h, x, y]) => neck.add(at(box(w, h, .02, '#222', 0), sx * .083 + x, hs / 2 + .055 + y, hs / 2 + .02)))); neck.add(at(box(.03, .018, .02, '#222', 0), 0, hs / 2 + .06, hs / 2 + .02)) }
  // hår der viser noget: stor manke i fem striber, så farven kan ses på en telefon
  let mane = null;
  if (mods.hair) { hairM.forEach(m => m.visible = false); mane = []; const cap = !!L.cap;
    for (let k = 0; k < 5; k++) { const mm = new THREE.MeshStandardMaterial({ color: '#888', roughness: .75 }), x = (k - 2) * .155;
      if (!cap) neck.add(at(box(.165, .42 - Math.abs(k - 2) * .05, hs + .26, mm, .05), x, hy + .12, -.03)); neck.add(at(box(.165, .6, .16, mm, .04), x, hy - .3, -hs / 2 - .08)); mane.push(mm) }
    [-1, 1].forEach(sx => neck.add(at(box(.13, .5, hs * .8, mane[sx < 0 ? 0 : 4], .04), sx * (hs / 2 + .07), hy - .24, -.08))) }
  if (mods.glass) [...skinM, ...hairM].forEach(m => m.visible = false);
  if (mods.pack) { body.add(at(box(.7, .85, .4, '#8b5a2b', .08), 0, lh + th * .55, -d / 2 - .2)); [[-.15, .5], [.16, .56], [0, .7]].forEach(([x, y]) => body.add(at(box(.3, .26, .3, '#8f979e', .08), x, lh + th * .55 + y, -d / 2 - .2))) }
  if (mods.hold && KIT.holds[mods.hold]) { const o = KIT.holds[mods.hold]();
    if (BIG.includes(mods.hold)) body.add(at(o, 0, lh + th * .5, .72)); else { o.rotation.x = Math.PI / 2; armR.add(at(o, 0, -.92, .1)) } }
  root.scale.setScalar(s);
  return { root, body, legL, legR, armL, armR, neck, face, L, kid, kind, mane, s, expr: 'smile', setFace(k) { if (k !== this.expr) { this.expr = k; face.material.map = faceTex(k, L.skin); face.material.needsUpdate = true } } };
}
function makeDog(seed, mods = {}) {
  const R = rnd(seed + 5), c = ['#c8874a', '#f2e2c4', '#3b2a20', '#9a9a9a'][Math.floor(R() * 4)];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  body.add(at(box(.5, .4, .9, c, .08), 0, .55, 0)); body.add(at(box(.42, .4, .42, c, .08), 0, .85, .5));
  body.add(at(box(.16, .1, .12, '#222', .03), 0, .82, .74)); [-1, 1].forEach(sx => body.add(at(box(.1, .2, .08, '#5a3a22', .02), sx * .17, 1.08, .45)));
  [-1, 1].forEach(sx => body.add(at(box(.05, .06, .02, '#111', .01), sx * .1, .92, .72)));
  const legs = []; [[-.15, .32], [.15, .32], [-.15, -.32], [.15, -.32]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, .4, z); g.add(at(box(.14, .4, .14, c, .03), 0, -.2, 0)); body.add(g); legs.push(g) });
  const tail = new THREE.Group(); tail.position.set(0, .7, -.45); tail.add(at(box(.08, .08, .3, c, .03), 0, .05, -.12)); body.add(tail);
  if (mods.glass) { root.traverse(o => { if (o.isMesh) o.visible = false }); body.add(at(box(.58, .46, .7, '#e74c3c', .08), 0, .57, -.02), at(box(.5, .14, .2, '#ffd23f', .04), 0, .74, .3)) }
  return { root, body, legs, tail, dog: true, s: 1, setFace() {} };
}

const SNEEZE = 1.25;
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
    case 'sneeze': { const u = ((tt - ph) % SNEEZE) / SNEEZE, back = u < .28 ? u / .28 : 0, fwd = u >= .28 ? Math.exp(-(u - .28) * 5) : 0; B.rotation.x = -.22 * back + .42 * fwd; ch.neck.rotation.x = -.4 * back + .3 * fwd; ch.armL.rotation.x = ch.armR.rotation.x = -.5 * back + .5 * fwd; face = fwd > .5 ? 'laugh' : back ? 'shock' : 'smile'; break }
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
  const fl = box(8, .2, 16, '#c49a6c', 0); fl.position.set(0, -.1, 4); room.add(fl);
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
const PALC = ['#ff4d6d', '#ffd23f', '#3ec1d3', '#7bd389', '#b388ff', '#ff8a1c'].map(c => new THREE.Color(c)), WHITE = new THREE.Color('#ffffff'), GOLD = new THREE.Color('#ffc928'), BILLC = new THREE.Color('#4fae60'), RAINC = new THREE.Color('#9fc3e8');
snow.frustumCulled = false; scene.add(snow); const sR = rnd(3), sd = []; for (let i = 0; i < NS; i++) sd.push([sR() * 24 - 12, sR() * 14, sR() * 24 - 12, .6 + sR() * .8, sR() * 6]);
const dummy = new THREE.Object3D();
function updSnow(t, amount, center, rain, kind = rain ? 'rain' : 'snow') {
  const n = Math.floor(NS * amount); snow.count = n; snow.material.color.set(0xffffff);
  const conf = kind === 'confetti', coin = kind === 'coins', paper = kind === 'bills' || kind === 'papers';
  for (let i = 0; i < n; i++) { const [x, y, z, sp, ph] = sd[i]; const yy = ((y - t * sp * (rain ? 9 : 1.4)) % 14 + 14) % 14;
    dummy.position.set(center.x + x + Math.sin(t * .8 + ph) * (rain ? 0 : .4), yy, center.z + z);
    if (paper) { dummy.scale.set(4.6, .3, 2.6); dummy.rotation.set(Math.sin(t * 2 + ph) * .9 + .6, ph, Math.cos(t * 1.7 + ph) * .7) } else if (conf) { dummy.scale.set(2.2, .4, 1.4); dummy.rotation.set(t * 3 + ph, t * 2 + ph, 0) } else if (coin) { dummy.scale.set(2.6, 2.6, .6); dummy.rotation.set(0, t * 6 + ph, 0) } else { dummy.scale.set(rain ? .3 : 1, rain ? 6 : 1, rain ? .3 : 1); dummy.rotation.set(0, 0, 0) }
    dummy.updateMatrix(); snow.setMatrixAt(i, dummy.matrix); snow.setColorAt(i, conf ? PALC[i % PALC.length] : coin ? GOLD : kind === 'bills' ? BILLC : rain ? RAINC : WHITE) }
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
  hemi.intensity = night ? .7 : mood === 'danger' ? 1.3 : 2.1; hemi.color.set(night ? 0x6f86c8 : 0xdfefff);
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
  const rule = parseMods(sc.rule);
  return list.map((s, k) => { const a = parseActor(s); if (!a.act && k === 0) a.act = sc.act; if (a.kind !== 'hero' && a.kind !== 'dog' && !a.mods.free) a.mods = { ...rule, ...a.mods }; return a });
}
const emoCache = {};
function emoTex(k) { if (emoCache[k]) return emoCache[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = '900 104px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#111';
  if (k === 'drop') { g.fillStyle = '#4fb3ff'; g.beginPath(); g.moveTo(64, 14); g.quadraticCurveTo(108, 80, 64, 112); g.quadraticCurveTo(20, 80, 64, 14); g.fill(); g.lineWidth = 7; g.stroke() }
  else if (k === 'heart') { g.fillStyle = '#ff4d6d'; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(-10, 60, 30, 0, 64, 36); g.bezierCurveTo(98, 0, 138, 60, 64, 108); g.fill(); g.lineWidth = 7; g.stroke() }
  else if (k === 'pause') { g.fillStyle = '#3ec1ff'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#fff'; g.fillRect(42, 38, 16, 52); g.fillRect(70, 38, 16, 52) }
  else { const txt = { bang: '!', q: '?', z: 'Z' }[k]; g.strokeText(txt, 64, 70); g.fillStyle = k === 'bang' ? '#ff3b3b' : k === 'q' ? '#ffd23f' : '#ffffff'; g.fillText(txt, 64, 70) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return emoCache[k] = t }
const EMO = { panic: 'bang', fall: 'bang', hide: 'bang', think: 'q', look: 'q', sleep: 'z', sad: 'drop' };
let extras = [], propObjs = [];
function addProps(sc, P, inside) {
  propObjs.forEach(o => o.parent && o.parent.remove(o)); propObjs = [];
  const p = sc.props || [], add = (o, x, z) => { o.position.set(P.x + x, inside ? 0 : 0, P.z + z); scene.add(o); propObjs.push(o); return o };
  if (p.includes('fire')) { const f = new THREE.Group(); [0, 1, 2].forEach(k => { const l = box(.9, .16, .16, '#6b4226', .03); l.rotation.y = k * 1.05; l.position.y = .1; f.add(l) });
    const fl = new THREE.Mesh(new THREE.ConeGeometry(.35, 1, 7), new THREE.MeshBasicMaterial({ color: 0xff8a1c })); fl.position.y = .6; f.add(fl); const fl2 = new THREE.Mesh(new THREE.ConeGeometry(.2, .7, 7), new THREE.MeshBasicMaterial({ color: 0xffe14d })); fl2.position.y = .5; f.add(fl2); f.userData.flame = [fl, fl2]; add(f, 1.6, .8) }
  p.forEach(q => { const [n, pos] = String(q).split('@'); if (!KIT.props[n]) return; const [g, dx, dz, hw] = KIT.props[n](), [ux, uz] = pos ? pos.split(',').map(Number) : [dx, dz]; g.userData.x0 = P.x + ux; g.userData.hw = hw; add(g, ux, uz ?? dz) });
  if (p.includes('box') || p.includes('cans')) add(box(.8, .8, .8, '#c49a6c', .04), -1.8, .6).position.y = .4;
  if (p.includes('tree') && inside) add(new THREE.Mesh(new THREE.ConeGeometry(.9, 2.4, 7), mat('#2f8a46', { flatShading: true })), -2.5, -2.5).position.y = 1.2;
}
function spawnExtras(i, P, inside, night, rule, skip) {
  extras.forEach(e => e.ch.root.parent && e.ch.root.parent.remove(e.ch.root)); extras = [];
  if (inside || skip) return; const em = parseMods(rule), R = rnd(i * 13 + 7), n = night ? 2 : 6;
  for (let k = 0; k < n; k++) { const ch = makeChar(R() < .3 ? 'kid' : 'adult', 500 + i * 17 + k, em), side = R() < .5 ? 1 : -1, dir = R() < .5 ? 1 : -1;
    const z = side > 0 ? -4.3 : -3.9; ch.root.position.set(P.x + (R() < .5 ? -1 : 1) * (7 + R() * 22), 0, z); ch.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(ch.root); extras.push({ ch, mods: em, dir, sp: .9 + R() * .7, x0: ch.root.position.x, ph: R() * 6 }) }
}
// ---------- effekter der viser byens regel ----------
let crowd = [];
function bubbleTex(txt) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 640; c.height = 300; const words = txt.replace(/_/g, ' ').split(' '); let size = 92, lines;
  do { size -= 6; g.font = `800 ${size}px Cap`; lines = ['']; words.forEach(w => { const l = lines[lines.length - 1], n = l ? l + ' ' + w : w; if (g.measureText(n).width > 540 && l) lines.push(w); else lines[lines.length - 1] = n }) } while ((lines.length > 2 || lines.some(l => g.measureText(l).width > 560)) && size > 30);
  g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); g.roundRect(12, 12, 616, 222, 46); g.stroke(); g.fill(); g.beginPath(); g.moveTo(270, 232); g.lineTo(300, 290); g.lineTo(350, 232); g.stroke(); g.fill(); g.fillRect(262, 218, 98, 18);
  g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, 320, 124 + (i - (lines.length - 1) / 2) * size * 1.05));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function addExtras(o, c, seed) {
  const m = c.mods, add = x => { scene.add(x); o.extra.push(x); return x };
  if (m.say) { o.say = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(m.say), depthTest: false }))); o.say.renderOrder = 5 }
  if (m.tether) o.rope = add(box(.05, 1, .05, '#f4e3b2', 0));
  if (m.mirror) { const g = add(new THREE.Group()), gl = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.75), new THREE.MeshStandardMaterial({ color: '#a9dcf5', emissive: '#2c6f92', emissiveIntensity: .35, roughness: .3 }));
    g.add(at(box(2.05, 3.05, .14, '#d9a520', .05), 0, 1.5, -.35)); gl.position.set(0, 1.5, -.27); g.add(gl); g.position.set(o.base.x + 1.75, .05, o.base.z - .35);
    const tw = makeChar(c.kind, seed + (c.kind === 'hero' ? -3 : 0), {}); tw.root.scale.set(-tw.s * .92, tw.s * .92, tw.s * .25); g.add(tw.root); o.twin = tw; o.twinAct = m.mirror === 'copy' || m.mirror === true ? null : m.mirror; o.mirror = g }
}
function addCrowd(sc, P, i, list) {
  const w = sc.crowd; if (!w) return; const n = w.n || 10, m = parseMods(w.mods ?? sc.rule), R = rnd(i * 41 + 9);
  for (let k = 0; k < n; k++) { const row = k % 2, x = (Math.floor(k / 2) - (Math.ceil(n / 2) - 1) / 2) * 1.25 + row * .6, kind = R() < .3 ? 'kid' : R() < .2 ? 'old' : 'adult', ch = makeChar(kind, 900 + i * 23 + k, m);
    ch.root.position.set(P.x + x, 0, P.z - 1.5 - row * 1.1); if (m.wall) { ch.root.position.x = P.x }
    scene.add(ch.root); const o = { ch, act: w.act || 'cheer', base: ch.root.position.clone(), ry: -x * .1, ph: R() * 6, mods: { ...m }, extra: [], crowd: true };
    if (m.float) o.mods.float = String((+m.float || 1) * (.7 + R() * .9)); if (m.wall) o.mods.wall = (k % 2 ? 'R' : 'L') + (2.2 + Math.floor(k / 2) * 1.5); if (m.mirror) delete o.mods.mirror; if (m.say) delete o.mods.say; crowd.push(o) }
}
const WALLX = 2.15;
function addWalls(P) {
  [-1, 1].forEach(s => { const g = new THREE.Group(); g.add(at(box(2.4, 11, 2.6, s < 0 ? '#e59a7f' : '#8fb7d9', .03), s * 1.2, 5.5, 0)); for (let y = 1.6; y < 10; y += 2.4) g.add(at(box(.9, 1.1, .1, '#ffffff', .02), s * 1.2, y, 1.31), at(box(.7, .9, .1, '#fff0b3', 0), s * 1.2, y, 1.35)); g.position.set(P.x + s * WALLX, 0, P.z - .2); scene.add(g); propObjs.push(g) });
}
const HC = new THREE.Color(), MOOD = [.13, .33, .58, .95, .78, .06];
function actorFrame(c, b, t) {
  const m = c.mods, ch = c.ch, r = ch.root, dt = t - b.start; let pt = t;
  if (m.frozen) pt = Math.min(t, b.start + (+m.frozen || .45)); const pdt = pt - b.start;
  const moving = (c.act === 'walk' || c.act === 'run') && !b.inside && !m.wall && !c.crowd && !m.mirror;
  r.position.copy(c.base); r.rotation.set(0, c.ry, 0);
  if (moving) { r.position.x += (m.frozen ? .5 : 2.5) - pdt * (c.act === 'run' ? 3.2 : 1.3); r.rotation.y = -.85 }
  let face = pose(ch, c.act, pt, c.ph); if (ch.dog) { if (m.say) ch.body.position.y += Math.abs(Math.sin(t * 9)) * .06 } else {
    if (m.hold) { if (BIG.includes(m.hold)) ch.armL.rotation.set(-1.15, 0, .12), ch.armR.rotation.set(-1.15, 0, -.12); else if (!['cheer', 'panic', 'point'].includes(c.act)) ch.armR.rotation.set(-1.25 + Math.sin(pt * 3) * .12, 0, .05) }
    if (m.float) { const h = +m.float || 1; r.position.y = c.base.y + h + Math.sin(pt * 2.1 + c.ph) * .1; if (!['walk', 'run', 'sit'].includes(c.act)) { ch.legL.rotation.x = Math.sin(pt * 2.6 + c.ph) * .3 + .15; ch.legR.rotation.x = Math.sin(pt * 2.6 + c.ph + 1.6) * .3 + .15 } if (!m.blow) r.rotation.z = Math.sin(pt * 1.5 + c.ph) * .07 }
    if (m.upside) { r.rotation.z = Math.PI; r.position.y += 2.5 * ch.s }
    if (m.blow) { const u = ease(dt / .5); r.rotation.z = -.55 * u + Math.sin(t * 9 + c.ph) * .12; r.position.x += u * .5 + dt * (+m.blow || .5) }
    if (m.wall) { const w = String(m.wall), L = w[0] !== 'R', h = parseFloat(w.slice(1)) || 2.6, go = c.act === 'walk' ? dt * .45 : c.act === 'run' ? dt * 1.3 : 0; r.position.set(b.P.x + (L ? -1 : 1) * WALLX, h + go, b.P.z + .55); r.rotation.set(0, 0, (L ? -1 : 1) * Math.PI / 2) }
    if (ch.mane) { const v = String(m.hair); ch.mane.forEach((mm, k) => { if (v === 'rainbow') HC.setHSL((k / 5 + t * .35) % 1, .9, .55); else if (v === 'mood' || v === 'true') HC.setHSL(MOOD[Math.floor((t - b.start) * 1.1 + c.ph * 1.7) % 6], .9, .52); else if (v === 'gold') HC.set(Math.sin(t * 9) > 0 ? '#ffd21f' : '#b8860b'); else if (v === 'turnblue') HC.set('#e8a13a').lerp(new THREE.Color('#2f7bff'), ease((dt / b.dur - .3 - (c.ph % 1.3) * .2) * 4)); else HC.set(v); mm.color.copy(HC) }) }
  }
  // ingen smil midt i en fare
  if (face === 'smile' && ['tense', 'danger'].includes(b.scene.mood)) face = b.scene.mood === 'danger' || c.act === 'run' ? 'shock' : 'neutral';
  if (m.face) face = m.face; else if (b.scene.face && c === cast[0]) face = b.scene.face;
  if (!m.frozen && face !== 'laugh' && face !== 'shock' && ((t + .5 + c.ph * 1.7) % 3.3) < .13) face = 'blink';
  ch.setFace(face);
  if (c.twin) { const tw = c.twin; tw.setFace(pose(tw, c.twinAct || c.act, t, c.ph)); if (!c.twinAct) tw.setFace(face) }
  if (c.rope) { const a = new THREE.Vector3(c.base.x + .5, .8, c.base.z - .6), z = r.position.clone(); z.y += .1; const d = z.clone().sub(a); c.rope.position.copy(a).addScaledVector(d, .5); c.rope.scale.y = d.length(); c.rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) }
  const hp = c.hp ||= new THREE.Vector3(); r.updateMatrixWorld(true); if (ch.dog) hp.set(r.position.x, r.position.y + .7, r.position.z + .4); else ch.neck.getWorldPosition(hp);
  const pk = Math.min(1, dt / .2), pop = pk < 1 ? pk * 1.25 : 1;
  if (c.emo) { c.emo.position.set(hp.x + .25, hp.y + 1 + Math.sin(t * 5) * .06, hp.z); c.emo.scale.setScalar((m.frozen ? .8 : .55) * pop); if (m.frozen) c.emo.visible = pt < t }
  if (c.say) { c.say.position.set(hp.x, hp.y + 1.15, hp.z); c.say.scale.set(2 * pop, .94 * pop, 1) }
}
// hvor meget skal med i billedet: alle figurer (også svævende og på væggen) og de store rekvisitter
function extents(b) {
  let x0 = 1e9, x1 = -1e9, y1 = 1.6; const ld = cast[0], go = ld && !b.inside && ['walk', 'run'].includes(ld.act) && !ld.mods.wall && !ld.mods.mirror && !ld.mods.frozen;
  cast.forEach(c => { if (c !== ld && (go || (['walk', 'run'].includes(c.act) && !c.mods.wall)) && Math.abs(c.ch.root.position.x - ld.ch.root.position.x) > 2) return; const p = c.ch.root.position, h = (c.ch.dog ? 1.2 : 2.4 * c.ch.s) * (+c.mods.scale || 1), w = c.mods.wall; const lo = w ? (w[0] !== 'R' ? p.x : p.x - h) : p.x - .9, hi = w ? (w[0] !== 'R' ? p.x + h : p.x) : p.x + .9;
    x0 = Math.min(x0, c.say ? p.x - 1.05 : lo); x1 = Math.max(x1, (c.say ? p.x + 1.05 : hi) + (c.mirror ? 2.1 : 0)); y1 = Math.max(y1, c.mods.wall ? p.y + .8 : c.mods.upside ? p.y : p.y + h, c.mirror ? 3 : 0, c.say ? (c.hp ? c.hp.y : 1) + 1.65 : 0, c.emo && c.mods.frozen ? p.y + h + .7 : 0) });
  if (go) return { x0: x0 - .4, x1: x1 + .4, y1 };
  const mx = (x0 + x1) / 2; propObjs.forEach(o => { const u = o.userData; if (!u.hw || Math.abs(u.x0 - mx) > 3.5) return; x0 = Math.min(x0, u.x0 - u.hw); x1 = Math.max(x1, u.x0 + u.hw) });
  return { x0, x1, y1 };
}
// ---------- partikler: nys og vind ----------
const NB = 420, burst = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .09, .03), new THREE.MeshBasicMaterial({ color: 0xffffff }), NB); burst.frustumCulled = false; scene.add(burst);
const bd = []; for (let i = 0; i < NB; i++) bd.push([sR(), sR(), sR(), sR()]);
const SNC = { stars: ['#ffd23f'], glitter: ['#fff3b0', '#ffd23f'], snow: ['#ffffff'], wet: ['#6cc6ff'], ball: ['#e67e22', '#ff8a1c'], pink: ['#e84393'] }, CC = {}; const col = c => CC[c] ||= new THREE.Color(c);
function updBurst(b, t) {
  let n = 0; const em = [...cast, ...crowd].filter(c => c.mods.sneeze && c.act === 'sneeze' && c.hp && c.ch.root.visible);
  em.forEach(c => { const per = Math.max(12, Math.floor((b.scene.wind ? 300 : NB) / em.length)), pal = SNC[c.mods.sneeze], s0 = t - SNEEZE * .28, u = ((s0 % SNEEZE) + SNEEZE) % SNEEZE; if (s0 - u < b.start - SNEEZE * .3) return; const N = pal === SNC.wet ? Math.min(per, 26) : Math.min(per, 130);
    for (let i = 0; i < N && n < NB; i++) { const [a, q, e, f] = bd[(i + n) % NB], sp = 1.6 + a * 3.2; dummy.position.set(c.hp.x + (q - .5) * sp * 1.5 * u, Math.max(.06, c.hp.y + .2 + (e * 2.6 + .4) * u - 2.6 * u * u), c.hp.z + .35 + sp * .75 * u); dummy.rotation.set(t * 5 + f * 6, t * 4 + a * 6, 0); dummy.scale.setScalar((pal === SNC.wet ? .9 : 1.5) * Math.min(1, (SNEEZE - u) * 4)); dummy.updateMatrix(); burst.setMatrixAt(n, dummy.matrix); burst.setColorAt(n, pal ? col(pal[i % pal.length]) : PALC[i % PALC.length]); n++ } });
  if (b.scene.wind) for (let i = 0; i < 110 && n < NB; i++) { const [a, q, e, f] = bd[i]; dummy.position.set(b.P.x - 7 + ((a * 14 + t * (7 + f * 6)) % 14), .3 + q * 5 + Math.sin(t * 4 + f * 9) * .3, b.P.z - 2 + e * 5); dummy.rotation.set(t * 6 + f, t * 5, a); if (i % 4) dummy.scale.set(9, .3, .3), dummy.rotation.set(0, 0, 0); else dummy.scale.set(2.4, 1.6, .5); dummy.updateMatrix(); burst.setMatrixAt(n, dummy.matrix); burst.setColorAt(n, i % 4 ? WHITE : col('#7fb85a')); n++ }
  burst.count = n; burst.instanceMatrix.needsUpdate = true; if (burst.instanceColor) burst.instanceColor.needsUpdate = true;
}
function setupBeat(i) {
  crowd.forEach(c => { c.extra.forEach(o => scene.remove(o)); scene.remove(c.ch.root) }); crowd = [];
  cast.forEach(c => { c.extra.forEach(o => scene.remove(o)); c.ch.root.parent && c.ch.root.parent.remove(c.ch.root); c.emo && c.emo.parent && c.emo.parent.remove(c.emo) }); cast = [];
  const b = beats[i], sc = b.scene, inside = ['room', 'house', 'school', 'hospital', 'lab', 'bunker', 'cellar', 'elevator'].includes(sc.set) && !sc.outside;
  camera.fov = sc.fov || 52; camera.updateProjectionMatrix();
  setEnv(sc); bedG.visible = sc.set === 'room' || sc.set === 'house'; schoolG.visible = sc.set === 'school';
  const st = inside ? [300, 0] : (sc.stage || STAGES[i % STAGES.length]);
  const P = new THREE.Vector3(st[0], 0, inside ? 0 : st[1]);
  addProps(sc, P, inside);
  const list = parseCast(sc, i), n = list.length;
  list.forEach((c, k) => {
    const ch = c.kind === 'dog' ? makeDog(c.mods.say || c.kind === 'dog' ? 10 + k : i * 10 + k, c.mods) : makeChar(c.kind, i * 31 + k * 7 + (c.kind === 'hero' ? 0 : 3), c.mods);
    const off = n === 1 ? 0 : (k - (n - 1) / 2) * 1.6;
    ch.root.position.set(P.x + off, 0, P.z + (k === 0 ? .3 : -.3 - Math.abs(off) * .15)); ch.root.rotation.y = n > 1 ? -off * .12 : 0;
    if (inside && c.act === 'sit') { ch.root.position.set(P.x + 1.2, .45, P.z - 2.4); ch.root.rotation.y = .3 }
    if (inside && c.act === 'sleep') { ch.root.position.set(P.x - 2.6, .9, P.z - 1.2) }
    if (c.mods.at) { const [ax, az] = c.mods.at.split(',').map(Number); ch.root.position.x = P.x + ax; if (az != null) ch.root.position.z = P.z + az }
    if (c.mods.scale) ch.root.scale.multiplyScalar(+c.mods.scale);
    if (c.mods.turn) ch.root.rotation.y = +c.mods.turn;
    scene.add(ch.root); const act = c.act || (['cheer', 'panic', 'run', 'walk', 'laugh'].includes(sc.act) ? sc.act : (k % 2 ? 'talk' : 'stand'));
    let emo = null; const ek = c.mods.emo || (c.mods.frozen ? 'pause' : c.mods.say || c.mods.glass ? null : EMO[act]); if (ek && ek !== 'none' && !ch.dog) { emo = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoTex(ek), depthTest: false })); emo.scale.setScalar(.55); scene.add(emo) }
    const o = { ch, act, base: ch.root.position.clone(), ry: ch.root.rotation.y, ph: k * 1.3, emo, mods: c.mods, extra: [] }; addExtras(o, c, i * 31 + k * 7 + 3); cast.push(o);
  });
  addCrowd(sc, P, i, list);
  if (list.some(c => c.mods.wall) || (sc.crowd && parseMods(sc.crowd.mods || sc.rule).wall)) addWalls(P);
  spawnExtras(i, P, inside, sc.night, sc.rule, sc.crowd || String(sc.rule).includes('wall'));
  b.P = P; b.inside = inside; b.shot = sc.shot || (i === 0 ? (inside ? 'close' : 'medium') : inside ? (i % 2 ? 'close' : 'medium') : SHOTS[i % SHOTS.length]);
  b.shots = shotsFor(b);
  const lead = cast[0];
  b.focus = lead ? lead.ch.root.position : P;
  spot.position.set(P.x + 2, 3.5, P.z + 3); spot.intensity = sc.night || inside ? 18 : 0;
  sun.position.set(P.x + 9, 14, P.z + 14); sun.target.position.copy(P);
}
const canClose = c => !c.ch.dog && !['wall', 'float', 'upside', 'mirror', 'say', 'frozen', 'glass', 'scale', 'blow'].some(m => c.mods[m]) && !BIG.includes(c.mods.hold) && !['fall', 'sleep', 'sit', 'hide', 'walk', 'run', 'carry'].includes(c.act);
function shotsFor(b) {
  if (b.scene.oneShot) return [b.shot];
  const alt = { aerial: 'medium', wide: 'close', medium: 'close', close: 'medium', low: 'close', over: 'medium' };
  const l0 = parseCast(b.scene, 0)[0], second = b.scene.shot2 || (b.scene.hook || (l0 && l0.mods.float) ? 'low' : null) || alt[b.shot] || 'medium', n = Math.max(1, Math.min(5, Math.round(b.dur / 1.35)));
  // tredje og fjerde klip viser noget nyt: ansigtet på den anden person, og scenen fra den modsatte side
  const c1 = cast[1], third = c1 && canClose(c1) ? 'react' : 'low';
  const s = []; for (let j = 0; j < n; j++) s.push([b.shot, second, third, b.shot][j % 4]); return s;
}
function camFor(b, k, t) {
  const n = b.shots.length, si = Math.min(n - 1, Math.floor(k * n)); b.shot = b.shots[si]; k = k * n - si;
  const react = b.shot === 'react'; if (react) b.shot = 'close';
  const e = ease(k), lead = cast[react ? 1 : 0], hp = new THREE.Vector3();
  if (lead && !lead.ch.dog) lead.ch.neck.getWorldPosition(hp); else hp.set(b.focus.x, 1.3, b.focus.z);
  const H = hp.y + .3, people = cast.filter(c => !c.ch.dog);
  const xs = people.map(c => c.ch.root.position.x), gx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : b.focus.x, spread = xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
  const gz = b.focus.z, zMax = b.inside ? 6 : 7.4; let cp, look;
  if (b.shot === 'close' && lead && (lead.mods.wall || lead.mods.float || lead.mods.upside || lead.mods.mirror || lead.mods.say || lead.mods.frozen || BIG.includes(lead.mods.hold))) b.shot = 'medium';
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
  // Alt det vigtige skal være med, og fødderne skal stå over underteksten
  if (!['aerial', 'close', 'over'].includes(b.shot)) {
    const X = extents(b), top = b.scene.hook || b.scene.count ? .43 : .57, d = Math.max(PORTRAIT ? 4.3 : 5, (X.x1 - X.x0 + .35) / (.975 * W0 / H0), X.y1 / top) * (b.shot === 'wide' ? 1.18 : 1), cx = (X.x0 + X.x1) / 2, a = (si > 2 ? -1.4 : 1) * (b.shot === 'wide' ? lerp(-.38, -.28, e) : b.shot === 'low' ? lerp(.2, -.12, e) : lerp(.2, .1, e)), dd = d * lerp(1.05, .98, e), ly = .185 * d;
    cp = [cx + Math.sin(a) * dd, b.shot === 'low' ? .5 : ly + d * .07, gz + Math.cos(a) * dd]; look = [cx, ly, gz];
  } else if (b.shot === 'close') look[1] -= .12;
  const sh = b.scene.mood === 'danger' ? .05 : .015;
  camera.position.set(cp[0] + Math.sin(t * 1.7) * sh, cp[1] + Math.sin(t * 2.3 + 1) * sh, cp[2]);
  camera.lookAt(look[0] + Math.sin(t * 1.1) * sh, look[1], look[2]);
  // figurer foran fokus skjules
  const v = hp.clone().sub(camera.position), L = v.length(); v.normalize();
  if (b.shot !== 'close') cast.forEach(c => { c.ch.root.visible = true });
  else cast.forEach(c => { if (c === lead) { c.ch.root.visible = true; return } const w = c.ch.root.position.clone().setY(H * .6).sub(camera.position), pr = w.dot(v), perp = w.sub(v.clone().multiplyScalar(pr)).length();
    c.ch.root.visible = !(pr > 0 && pr < L - .6 && perp < .9); if (c.emo) c.emo.visible = c.ch.root.visible });
  b.head = hp;
}

// ---------- tekst ----------
function wordAt(t) {
  for (const b of beats) { if (t < b.start || t >= b.start + b.dur) continue; let cur = b === beats[0] ? b.words[0] || null : null; for (const w of b.words) if (t >= b.start + w.s - .02) cur = w; if (cur && t < b.start + cur.e + .35) return { w: cur.w, since: t - b.start - cur.s }; return cur ? { w: cur.w, since: t - b.start - cur.s } : null }
  return null;
}
function caption(t) {
  const c = wordAt(t); if (!c) return;
  const word = c.w.replace(/^["“]|["”]$/g, '').toLowerCase(), pop = c.since >= 0 && c.since < .09 ? 1.25 - c.since / .09 * .25 : 1;
  const S0 = Math.min(W, H) / 1080; let size = Math.round(185 * S0); ctx.font = `800 ${size}px Cap`; while (ctx.measureText(word).width > W * .86 && size > 60 * S0) { size -= 6; ctx.font = `800 ${size}px Cap` }
  const fit = Math.min(pop, W * .96 / (ctx.measureText(word).width + size * .24));
  ctx.save(); ctx.translate(W / 2, H * (W > H ? .8 : .73)); ctx.scale(fit, fit); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * .24; ctx.strokeStyle = '#111'; ctx.strokeText(word, 0, 0);
  ctx.fillStyle = '#fff'; ctx.fillText(word, 0, 0); ctx.restore();
}

// Regel-skilt i første billede (virker uden lyd) og store tal, der tæller op
function signs(b, t) {
  const S = Math.min(W, H) / 1080, dt = t - b.start; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (b.scene.hook) { const L = String(b.scene.hook).split('|'), p = dt < .15 ? 1.12 - dt / .15 * .12 : 1; let size = (PORTRAIT ? 84 : 62) * S; ctx.font = `800 ${size}px Cap`; while (L.some(l => ctx.measureText(l).width > W * .8)) ctx.font = `800 ${size -= 4}px Cap`;
    const w = Math.max(...L.map(l => ctx.measureText(l).width)) + size, h = L.length * size * 1.18 + size * .55; ctx.save(); ctx.translate(W / 2, H * .135); ctx.scale(p, p); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, size * .4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, size * .4); ctx.fill();
    L.forEach((l, i) => { ctx.fillStyle = i && i === L.length - 1 ? '#e3311b' : '#111'; ctx.fillText(l, 0, (i - (L.length - 1) / 2) * size * 1.18 + size * .04) }); ctx.restore() }
  if (b.scene.count) { const n = +b.scene.count, st = countAt(b), u = (t - st) / .9; if (u < 0) return; const v = Math.round(n * (1 - (1 - Math.min(1, u)) ** 3)), p = u > 1 && u < 1.2 ? 1.25 - (u - 1) * 1.25 : 1; ctx.save(); ctx.translate(W / 2, H * .14); ctx.scale(p, p); ctx.font = `800 ${250 * S}px Cap`; ctx.lineWidth = 46 * S; ctx.strokeStyle = '#111'; const s = v.toLocaleString('en-US'); ctx.strokeText(s, 0, 0); ctx.fillStyle = '#ffd23f'; ctx.fillText(s, 0, 0); ctx.restore() }
}
const countAt = b => b.start + Math.min(b.dur * .3, Math.max(0, b.dur - 1.5));

// ---------- API ----------
let curBeat = -1, hidden = [], boxes = null; const ray = new THREE.Raycaster();
window.SETUP = d => { beats = d.tl.map(x => ({ ...x, scene: x.scene || {} })); total = d.total; curBeat = -1; return { frames: Math.ceil(total * FPS) } };
window.FRAME = (f, q = .9) => {
  const t = f / FPS; let i = beats.findIndex(b => t >= b.start && t < b.start + b.dur); if (i < 0) i = beats.length - 1;
  if (i !== curBeat) { setupBeat(i); curBeat = i }
  const b = beats[i], k = (t - b.start) / b.dur, sc = b.scene;
  cast.forEach(c => actorFrame(c, b, t)); crowd.forEach(c => actorFrame(c, b, t)); updBurst(b, t);
  propObjs.forEach(o => { if (o.userData.drive) o.position.x = b.P.x + 5 - ((t - b.start) * 4.2 % 11) });
  extras.forEach(e => { e.ch.root.position.x = e.x0 + e.dir * e.sp * (t - b.start); e.ch.root.visible = Math.abs(e.ch.root.position.x - b.focus.x) > 2.5; pose(e.ch, 'walk', t * .8, e.ph); if (e.mods.float) e.ch.root.position.y = (+e.mods.float || 1) + Math.sin(t * 2 + e.ph) * .1; if (e.ch.mane) e.ch.mane.forEach(m => m.color.setHSL(MOOD[Math.floor(e.ph)], .9, .52)); if (e.mods.frozen) e.ch.root.position.x = e.x0; if (((t + e.ph) % 3.7) < .12) e.ch.setFace('blink'); else e.ch.setFace('smile') });
  propObjs.forEach(o => o.userData.flame && o.userData.flame.forEach((f, j) => { f.scale.set(1 + Math.sin(t * 20 + j) * .12, 1 + Math.sin(t * 13 + j * 2) * .2, 1) }));
  clouds.forEach((c, j) => c.position.x += .01);
  if ((sc.props || []).includes('fire')) { spot.intensity = 25 + Math.sin(t * 17) * 6; spot.color.set(0xff9a3a) } else spot.color.set(0xffd59a);
  camFor(b, k, t); camera.updateMatrixWorld();
  hidden.forEach(o => o.visible = true); hidden = [];
  if (!b.inside) {
    if (!boxes) boxes = world.children.slice(1).map(o => [o, new THREE.Box3().setFromObject(o).expandByScalar(.3)]);
    const hit = new THREE.Vector3(), right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), hd = b.head || new THREE.Vector3(b.focus.x, 1.6, b.focus.z);
    const pts = [hd, new THREE.Vector3(b.focus.x, .3, b.focus.z), hd.clone().setY(hd.y * .55).addScaledVector(right, .8), hd.clone().setY(hd.y * .55).addScaledVector(right, -.8)];
    for (const [o, bb] of boxes) { if (!o.visible || bb.max.y < .6) continue; const mx = (bb.min.x + bb.max.x) / 2, parked = Math.abs(mx - b.focus.x) < 6.5 && bb.min.z > b.P.z - .9 && bb.min.z < camera.position.z;
      let block = parked || bb.containsPoint(camera.position) || bb.distanceToPoint(camera.position) < 1.2;
      for (const q of pts) { if (block) break; const dir = q.clone().sub(camera.position), len = dir.length(); ray.set(camera.position, dir.normalize()); if (ray.ray.intersectBox(bb, hit) && hit.distanceTo(camera.position) < len - .5) block = true }
      if (block) { o.visible = false; hidden.push(o) } } }
  const wx = sc.weather || (sc.set === 'snow' && (sc.props || []).length ? 'snow' : (sc.props || []).includes('rain') ? ((sc.set === 'snow' || sc.snowy) ? 'snow' : 'rain') : null);
  let amt = wx ? (sc.snowAmt ?? .45) : 0; if (sc.snowRamp) amt = k < sc.snowRamp ? .08 : Math.min(1, .08 + (k - sc.snowRamp) * 3);
  if (wx === 'confetti' || wx === 'coins') amt = sc.snowAmt ?? (wx === 'coins' ? .12 : .35);
  if (wx === 'bills' || wx === 'papers') amt = sc.snowAmt ?? .05;
  updSnow(t, b.inside && !['confetti', 'bills', 'papers'].includes(wx) ? 0 : amt, camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(6)), wx === 'rain', wx || 'snow');
  renderer.render(scene, camera);
  ctx.filter = 'saturate(1.18) contrast(1.06)'; ctx.drawImage(gl, 0, 0); ctx.filter = 'none';
  if (sc.mood === 'danger') { ctx.fillStyle = 'rgba(120,0,0,.12)'; ctx.fillRect(0, 0, W, H) }
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.28)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  signs(b, t); caption(t);
  return out.toDataURL('image/jpeg', q);
};
window.CUTS = () => { const c = []; beats.forEach(b => { c.push(b.start); const s = shotsFor(b); for (let j = 1; j < s.length; j++) c.push(b.start + b.dur * j / s.length) }); return c.slice(1) };
window.SFX = () => beats.flatMap(b => { const sc = b.scene, r = []; if (sc.count) r.push({ t: countAt(b) + .9, k: 'ding' }); if (sc.wind) r.push({ t: b.start, k: 'wind', d: b.dur });
  const l = parseCast(sc, 0); if (l.some(c => c.act === 'sneeze')) for (let x = Math.ceil((b.start - .1) / SNEEZE) * SNEEZE + SNEEZE * .28; x < b.start + b.dur; x += SNEEZE) r.push({ t: x, k: 'pop' }); if (l.some(c => c.mods.say)) r.push({ t: b.start + .08, k: 'pop' }); if (l.some(c => c.mods.frozen)) r.push({ t: b.start + .45, k: 'stop' }); return r });
window.READY = document.fonts.load('800 100px Cap').then(() => true);
