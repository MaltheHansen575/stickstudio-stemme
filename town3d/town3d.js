// In This Town 3D: blokkede figurer i en lav-poly by. Styres af window.SETUP(data) og window.FRAME(t).
import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { PEOPLE, BIG, parseActor, parseMods, makeKit } from './rules.js';
import { makeWorlds, theme } from './worlds.js';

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
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
const lan = new THREE.PointLight(0xffc28a, 0, 9, 1.5); scene.add(lan); // lyset fra en tændt lanterne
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
function faceTex(kind, skin, x = '') {
  const k = kind + skin + x; if (faceCache[k]) return faceCache[k];
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.scale(2, 2);
  g.fillStyle = skin; g.fillRect(0, 0, 256, 256); g.lineCap = 'round';
  const line = (w, col, ...p) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); p.length > 4 ? g.quadraticCurveTo(p[2], p[3], p[4], p[5]) : g.lineTo(p[2], p[3]); g.stroke() };
  const el = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill() };
  g.globalAlpha = .28; el(46, 168, 24, 15, '#ff5a4a'); el(210, 168, 24, 15, '#ff5a4a'); g.globalAlpha = 1;
  if (x === 'fregner') [[36, 158], [50, 166], [62, 156], [194, 156], [206, 166], [220, 158]].forEach(([a, b]) => el(a, b, 3.4, 3.4, '#b8693c'));
  if (x === 'vipper') [[54, 104], [202, 152]].forEach(([a, b]) => { const q = a < b ? -1 : 1; line(7, '#2a1710', a + q * 2, 116, a + q * 15, 104); line(7, '#2a1710', a - q * 6, 101, a + q * 7, 86) });
  if (x === 'rynker') { g.globalAlpha = .45; line(4, '#8a5a40', 70, 40, 128, 32, 186, 40); line(4, '#8a5a40', 80, 56, 128, 49, 176, 56); line(4, '#8a5a40', 32, 134, 24, 142, 20, 152); line(4, '#8a5a40', 224, 134, 232, 142, 236, 152); g.globalAlpha = 1 }
  const eyes = (r = 1, iris = '#5a3418') => [80, 176].forEach(x => { el(x, 122, 21 * r, 25 * r, '#ffffff'); el(x, 124, 14, 17, iris); el(x, 125, 8, 10, '#0d0d0d'); el(x + 5, 117, 4.5, 5, '#ffffff') });
  const brows = (a, b, y = 84) => { line(10, '#3a2214', 54, y + a, 104, y + b); line(10, '#3a2214', 202, y + a, 152, y + b) };
  if (kind === 'laugh') { line(9, '#1b1b1b', 60, 124, 80, 100, 102, 124); line(9, '#1b1b1b', 154, 124, 176, 100, 196, 124); brows(2, -4, 78); g.fillStyle = '#5a1420'; g.beginPath(); g.moveTo(84, 168); g.quadraticCurveTo(128, 164, 172, 168); g.quadraticCurveTo(166, 222, 128, 222); g.quadraticCurveTo(90, 222, 84, 168); g.fill(); g.fillStyle = '#fff'; g.fillRect(94, 169, 68, 11); el(128, 208, 22, 10, '#e2556b') }
  else if (kind === 'shock') { eyes(1.28); brows(-2, -12, 72); el(128, 198, 15, 21, '#5a1420') }
  else if (kind === 'scared') { [76, 180].forEach(x => { el(x, 116, 34, 40, '#ffffff'); el(x, 118, 9, 11, '#0d0d0d') }); brows(8, -16, 62); g.fillStyle = '#5a1420'; g.beginPath(); g.roundRect(82, 182, 92, 44, 14); g.fill(); g.fillStyle = '#fff'; g.fillRect(88, 186, 80, 14); g.fillRect(88, 208, 80, 13) }
  else if (kind === 'angry') { eyes(1.1); g.fillStyle = skin; g.fillRect(50, 88, 62, 22); g.fillRect(144, 88, 62, 22); line(15, '#3a2214', 50, 84, 110, 110); line(15, '#3a2214', 206, 84, 146, 110); g.fillStyle = '#5a1420'; g.beginPath(); g.roundRect(84, 180, 88, 40, 12); g.fill(); g.fillStyle = '#fff'; g.fillRect(90, 185, 76, 30); for (let k = 1; k < 5; k++) line(3, '#5a1420', 90 + k * 15, 185, 90 + k * 15, 215); line(3, '#5a1420', 90, 200, 166, 200) }
  else if (kind === 'smug') { eyes(1.05); g.fillStyle = skin; g.fillRect(50, 90, 156, 26); line(9, '#3a2214', 56, 116, 104, 116); line(9, '#3a2214', 152, 116, 200, 116); brows(-10, 2, 76); line(10, '#6a2a22', 98, 200, 140, 214, 168, 180) }
  else if (kind === 'cry') { eyes(1.15); brows(14, -12, 80); [70, 186].forEach(x => { g.fillStyle = '#5fc4ff'; g.beginPath(); g.roundRect(x - 9, 142, 18, 84, 9); g.fill() }); el(128, 200, 26, 18, '#5a1420'); el(128, 211, 14, 6, '#e2556b') }
  else if (kind === 'talk') { eyes(1.1); brows(0, -6, 78); el(128, 198, 26, 20, '#5a1420'); g.fillStyle = '#fff'; g.fillRect(110, 181, 36, 8); el(128, 210, 14, 6, '#e2556b') }
  else if (kind === 'sad') { eyes(.95); brows(10, -8); line(8, '#6a2a22', 104, 204, 128, 182, 152, 204) }
  else if (kind === 'blink') { line(8, '#1b1b1b', 60, 124, 80, 132, 100, 124); line(8, '#1b1b1b', 156, 124, 176, 132, 196, 124); brows(0, 0); line(8, '#6a2a22', 106, 190, 128, 200, 150, 190) }
  else if (kind === 'neutral') { eyes(.95); brows(-2, 4); line(8, '#6a2a22', 108, 194, 148, 194) }
  else { eyes(); brows(2, -2); line(8, '#6a2a22', 98, 186, 128, 210, 158, 186) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return faceCache[k] = t;
}

// ---------- characters ----------
const SKINS = ['#f5cd30', '#ffd9b8', '#e8b48c', '#c68642', '#8d5524', '#f2c9a8'];
const SHIRTS = ['#e74c3c', '#3a7bd5', '#27ae60', '#f39c12', '#8e44ad', '#16a085', '#ff6fa5', '#f1c40f', '#2c3e50', '#ecf0f1'];
const PANTS = ['#2b2b3a', '#34495e', '#5d4037', '#1f3a5f', '#4a4a4a', '#6d8b3a'];
const HAIRC = ['#2b1d14', '#5a3a22', '#e2b65a', '#1b1b1b', '#a0522d', '#d9d9d9'];
const LOOKS = {
  hero: { skin: '#ffd9b8', shirt: '#2f6fe0', pants: '#5a4632', cap: '#e3311b', hairC: '#5a3a22', inner: '#ffffff', stripe: '#ffc21f', cuff: '#ffffff', shoe: '#e3311b', bag: '#7a4a2a' },
  clown: { skin: '#ffffff', shirt: '#f1c40f', pants: '#e74c3c', clown: true, hairC: '#ff7a1a' },
  doctor: { skin: '#e8b48c', shirt: '#f4f6f8', pants: '#7fb3e0', coat: true, hairC: '#1b1b1b' },
  zombie: { skin: '#7fbf5a', shirt: '#6b5b4a', pants: '#3b3b4a', hairC: '#2b2b2b', torn: true },
  old: { skin: '#ffd9b8', shirt: '#9b7bb5', pants: '#5d5d6b', hairC: '#e8e8e8', glasses: true },
  mayor: { skin: '#e8b48c', shirt: '#4f8f3a', pants: '#2f5a26', tophat: true, hairC: '#3a2a1a', inner: '#ffffff', stripe: '#ffd23f' },
  mom: { skin: '#f2c9a8', shirt: '#ff6fa5', pants: '#34495e', hairC: '#7a4a2a', long: true },
  dad: { skin: '#e8b48c', shirt: '#27ae60', pants: '#2b2b3a', hairC: '#2b1d14' },
};
const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
// små pynteting uden skygge, så de er billige at tegne
const bit = (w, h, d, c, r = 0) => { const m = box(w, h, d, c, r); m.castShadow = false; return m };
function tag(txt, w, h, bg, fg) { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 256, c.height) } let z = c.height * .8; do g.font = `800 ${z}px Cap`; while (g.measureText(txt).width > 236 && (z -= 2) > 8); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(txt, 128, c.height * .54); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .8, transparent: !bg })) }
// papskilt med håndskrevet tekst, | er linjeskift
function signBoard(txt) { const c = document.createElement('canvas'); c.width = 768; c.height = 448; const g = c.getContext('2d'), L = txt.replace(/_/g, ' ').split('|'); g.fillStyle = '#fff6df'; g.fillRect(0, 0, 768, 448); let z = L.length > 1 ? 170 : 220; do g.font = `800 ${z}px Cap`; while (L.some(l => g.measureText(l).width > 700) && (z -= 4) > 20);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#23202b'; L.forEach((l, i) => g.fillText(l, 384, 234 + (i - (L.length - 1) / 2) * z * 1.1)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .875), new THREE.MeshStandardMaterial({ map: t, roughness: .9, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .25 })), o = new THREE.Group(); o.add(box(1.58, .95, .05, '#b98a55', .02), at(f, 0, 0, .03)); return o }
function makeChar(kind0, seed, mods = {}, lite = false) {
  const who = PEOPLE[kind0], kind = who ? who.base : kind0, skinM = [], hairM = [];
  // navngivne personer har altid samme tøj og hår; kun tilfældige folk skifter
  if (who || LOOKS[kind0]) seed = [...kind0].reduce((a, c) => a * 31 + c.charCodeAt(0) & 0xfffff, 7);
  const R = rnd(seed * 97 + 13), pick = a => a[Math.floor(R() * a.length)];
  const L = { skin: pick(SKINS), shirt: pick(SHIRTS), pants: pick(PANTS), hairC: pick(HAIRC), long: R() < .35, ...(LOOKS[kind] || {}), ...(who || {}) };
  if (mods.hair) L.tophat = L.chef = L.clown = false;
  const kid = kind === 'kid' || kind === 'hero', s = L.s || (kid ? .82 : 1);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group(), neck = new THREE.Group();
  const lw = .44, lh = .9, tw = .9, th = .9, d = .45;
  [legL, legR].forEach((g, i) => { g.position.set((i ? .5 : -.5) * lw * 1.02, lh, 0); g.add(at(box(lw, lh, d, L.pants), 0, -lh / 2, 0)); body.add(g) });
  const torso = at(box(tw, th, d, L.shirt, .05), 0, lh + th / 2, 0); body.add(torso);
  const INN = ['#ffffff', '#ffe27a', '#bfe3ff', '#ffd0dc'], inner = L.inner || (R() < .6 && !L.coat && !L.clown ? pick(INN) : null), z1 = d / 2 + .012;
  if (inner) { body.add(at(box(tw * .42, th * .98, .03, inner, 0), 0, lh + th / 2, z1)); if (L.stripe || R() < .4) for (let k = 0; k < 4; k++) body.add(at(box(tw * .42, .09, .036, L.stripe || L.pants, 0), 0, lh + .14 + k * .21, z1 + .004)); [-1, 1].forEach(q => body.add(at(box(.07, th * .98, .07, L.shirt, .02), q * tw * .235, lh + th / 2, z1 + .01))) }
  else if (!L.coat && !L.clown) body.add(at(box(.34, .06, .05, '#ffffff', .01), 0, lh + th - .03, z1));
  if (!L.coat) { body.add(at(box(tw + .03, .12, d + .03, '#4a2f1c', .02), 0, lh + .05, 0)); body.add(at(box(.16, .13, .04, '#ffd23f', .02), 0, lh + .05, z1 + .02)) }
  if (L.bag) { const st = box(.09, 1.25, .04, L.bag, .01); st.rotation.z = .72; body.add(at(st, 0, lh + th / 2, z1 + .03)); body.add(at(box(.34, .3, .16, L.bag, .04), .5, lh + .08, .16)) }
  [legL, legR].forEach(g => { g.add(at(box(lw + .05, .17, d + .15, L.shoe || '#3a2a20', .05), 0, -lh + .1, .06)); g.add(at(box(lw - .02, .06, d + .17, '#cdbfa6', .02), 0, -lh + .02, .06)); for (let k = 0; k < 4; k++) g.add(at(box(lw * .72, .02, .06, '#7d6a52', 0), 0, -lh - .015, -.14 + k * .14)) });
  if (L.coat) { body.add(at(box(tw + .04, th * .98, .06, '#ffffff'), 0, lh + th / 2, d / 2 + .01)); body.add(at(box(.12, th * .9, .07, '#d0d6dc'), 0, lh + th / 2, d / 2 + .04)) }
  if (L.clown) [['#e74c3c', -.2, .2], ['#3a7bd5', .22, -.1], ['#27ae60', -.15, -.25]].forEach(([c, x, y]) => body.add(at(box(.16, .16, .03, c, .02), x, lh + th / 2 + y, d / 2 + .01)));
  [armL, armR].forEach((g, i) => { g.position.set((i ? 1 : -1) * (tw / 2 + .22), lh + th - .08, 0); const a = at(box(.42, .9, .42, L.coat ? '#ffffff' : L.shirt), 0, -.37, 0); g.add(a); const hand = at(box(.4, .2, .4, L.skin), 0, -.78, 0); skinM.push(hand); g.add(hand); g.add(at(box(.46, .1, .46, L.cuff || (L.coat ? '#dfe5ea' : inner || L.shirt), .03), 0, -.66, 0)); body.add(g) });
  neck.position.set(0, lh + th, 0); neck.scale.setScalar(1.3); body.add(neck);
  const hs = .56, head = box(hs, hs, hs, L.skin, .1); head.position.y = hs / 2 + .02; neck.add(head);
  const fx = kind === 'hero' ? 'fregner' : kind === 'old' ? 'rynker' : L.lash ? 'vipper' : '';
  const face = new THREE.Mesh(new THREE.PlaneGeometry(hs * .86, hs * .86), new THREE.MeshStandardMaterial({ map: faceTex('smile', L.skin, fx), roughness: .8 }));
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
    for (let k = 0; k < 9; k++) { const tf = box(.2 + R() * .06, .2 + R() * .1, .24, L.hairC, .06); tf.rotation.set((R() - .5) * .5, R() * 1.2, (R() - .5) * .6); add(at(tf, -.22 + (k % 3) * .22, hy + .06 + R() * .05, -.18 + Math.floor(k / 3) * .2)) }
    for (let k = 0; k < 4; k++) { const tf = box(.16, .15 + R() * .07, .08, L.hairC, .03); tf.rotation.z = (R() - .5) * .5; add(at(tf, -.22 + k * .148, hy - .07, hs / 2 + .02)) }
    if (L.long) [-1, 1].forEach(sx => add(at(box(.1, .5, hs * .7, L.hairC, .03), sx * (hs / 2 + .03), hy - .28, -.08)));
  }
  // brillestel, så øjnene kan ses (før var glassene helt sorte)
  if (L.glasses) { [-1, 1].forEach(sx => [[.15, .018, 0, .066], [.15, .018, 0, -.066], [.018, .15, .066, 0], [.018, .15, -.066, 0]].forEach(([w, h, x, y]) => neck.add(at(box(w, h, .02, '#222', 0), sx * .083 + x, hs / 2 + .055 + y, hs / 2 + .02)))); neck.add(at(box(.03, .018, .02, '#222', 0), 0, hs / 2 + .06, hs / 2 + .02)) }
  if (!lite) {
    const nk = m => { hairM.push(m); neck.add(m) }, sk = m => { skinM.push(m); neck.add(m) }, dark = shade(L.pants, .68), z2 = z1 + .03;
    sk(at(bit(.1, .1, .08, L.skin, .03), 0, .255, hs / 2 + .03)); if (!L.long) [-1, 1].forEach(q => sk(at(bit(.07, .15, .13, L.skin, .03), q * (hs / 2 + .025), .29, 0)));
    [legL, legR].forEach((g, i) => { const q = i ? 1 : -1; g.add(at(bit(.2, .17, .02, dark), 0, -.2, d / 2 + .01), at(bit(.2, .02, .03, shade(L.pants, 1.5)), 0, -.12, d / 2 + .012), at(bit(lw + .03, .1, d + .03, shade(L.pants, 1.35)), 0, -lh + .24, 0), at(bit(.02, .5, .02, dark), q * .17, -.5, d / 2 + .01)); [0, .07].forEach(y => g.add(at(bit(.22, .025, .02, '#ffffff'), 0, -lh + .13 + y * .6, d / 2 + .15 - y))) });
    [armL, armR].forEach((g, i) => { const q = i ? 1 : -1; g.add(at(bit(.43, .03, .43, shade(L.shirt, .72)), 0, -.22, 0), at(bit(.2, .22, .02, shade(L.shirt, .72)), 0, -.42, -.215)); const th = at(bit(.12, .17, .14, L.skin, .04), -q * .2, -.76, .14); skinM.push(th); g.add(th) });
    [-1, 1].forEach(q => { const c = bit(.2, .13, .05, inner || shade(L.shirt, 1.25)); c.rotation.z = q * .5; body.add(at(c, q * .13, lh + th - .05, z2)) });
    if (!L.coat && !L.clown) { body.add(at(bit(.2, .2, .02, shade(L.shirt, .78)), -.32, lh + .62, z1), at(bit(.2, .03, .03, shade(L.shirt, 1.3)), -.32, lh + .72, z1)); for (let k = 0; k < 3; k++) body.add(at(bit(.045, .045, .03, '#fff3d0'), .235, lh + .24 + k * .22, z2 + .02)) }
    if (kid) legR.add(at(bit(.24, .2, .02, '#ffd23f'), 0, -.5, d / 2 + .02), at(bit(.16, .03, .03, '#c0392b'), 0, -.5, d / 2 + .025), at(bit(.03, .14, .03, '#c0392b'), 0, -.5, d / 2 + .025));
    const stache = (c, w) => [-1, 1].forEach(q => { const m = bit(w, .075, .07, c, .03); m.rotation.z = -q * .28; nk(at(m, q * w * .46, .205, hs / 2 + .05)) });
    const apron = c => { body.add(at(bit(.62, .86, .03, c), 0, lh + .38, z2 + .02), at(bit(.86, .06, .04, shade(c, .8)), 0, lh + .3, z2 + .03), at(bit(.36, .2, .03, shade(c, .88)), 0, lh + .12, z2 + .04)); for (let k = 0; k < 5; k++) body.add(at(bit(.09, .09, .03, '#e74c3c'), -.25 + k * .125, lh + .01, z2 + .03)) };
    if (kind0 === 'hero') { const m = tag('R', .15, .15, null, '#e3311b'); neck.add(at(m, 0, hy + .02, hs / 2 + .058)) }
    if (kind0 === 'grandpa') { stache('#f4f4f4', .2); body.add(at(bit(.03, .03, .03, '#ffd23f'), .3, lh + .4, z2)); for (let k = 0; k < 5; k++) body.add(at(bit(.035, .035, .02, '#ffd23f'), .3 - k * .06, lh + .4 - Math.sin(k / 4 * 3.14) * .08, z2)); [armL, armR].forEach(g => g.add(at(bit(.26, .2, .02, '#8a5a34'), 0, -.42, -.225))) }
    if (kind0 === 'grandma') { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 1), mat(L.hairC, { flatShading: true })); b.castShadow = true; nk(at(b, 0, hy + .3, -.05)); nk(at(bit(.5, .03, .03, '#c0392b'), 0, hy + .3, -.02)); apron('#fff1dc'); body.add(at(bit(.05, .42, .04, '#a9713c'), .1, lh + .3, z2 + .06), at(bit(.13, .15, .05, '#a9713c', .04), .1, lh + .52, z2 + .06)) }
    if (kind0 === 'edna') { [-1, 1].forEach(q => nk(at(bit(.06, .06, .06, '#ffd23f'), q * (hs / 2 + .1), .16, .08))); for (let k = 0; k < 7; k++) body.add(at(bit(.06, .06, .05, '#fff7e8', .02), (k - 3) * .075, lh + th - .1 - Math.cos((k - 3) / 3 * 1.4) * .1, z2 + .04)) }
    if (kind0 === 'mayor') { stache('#2a1a10', .17); [-1, 1].forEach(q => nk(at(bit(.045, .1, .06, '#2a1a10', .02), q * .165, .215, hs / 2 + .05))); const sa = tag('MAYOR', 1.2, .22, '#d62839', '#ffe27a'); sa.rotation.z = -.62; body.add(at(sa, 0, lh + .46, z2 + .035), at(bit(.17, .17, .04, '#ffd23f', .03), .29, lh + .2, z2 + .06)); neck.add(at(bit(hs * .8 + .02, .1, hs * .8 + .02, '#d62839'), 0, hy + .08, 0), at(bit(.12, .12, .03, '#ffd23f'), 0, hy + .08, hs * .4 + .02)) }
    if (kind0 === 'baker') { apron('#ffffff'); stache('#5a3a22', .15) }
    if (kind0 === 'mailman') { body.add(at(tag('MAIL', .3, .12, '#ffd23f', '#1f3a5f'), -.3, lh + .72, z2 + .01)); const st = bit(.08, 1.2, .03, '#7a4a2a'); st.rotation.z = -.72; body.add(at(st, 0, lh + .46, z2 + .02), at(bit(.4, .34, .16, '#7a4a2a', .04), -.52, lh + .06, .14), at(bit(.2, .13, .03, '#ffffff'), -.52, lh + .24, .16)) }
    if (kind0 === 'kevin') [-1, 1].forEach(q => body.add(at(bit(.1, .8, .04, '#2f78c9'), q * .33, lh + .5, z2))), body.add(at(bit(.74, .8, .3, '#2f78c9', .06), 0, lh + .5, -d / 2 - .14));
    if (kind0 === 'teacher') body.add(at(bit(.1, .4, .04, '#ffd23f'), 0, lh + .6, z2 + .02), at(bit(.05, .05, .3, '#ffd23f'), .3, lh + .74, .1));
  }
  // hår der viser noget: stor manke i fem striber, så farven kan ses på en telefon
  let mane = null;
  if (mods.hair) { hairM.forEach(m => m.visible = false); mane = []; const cap = !!L.cap;
    for (let k = 0; k < 5; k++) { const mm = new THREE.MeshStandardMaterial({ color: '#888', roughness: .75 }), x = (k - 2) * .155;
      if (!cap) neck.add(at(box(.165, .42 - Math.abs(k - 2) * .05, hs + .26, mm, .05), x, hy + .12, -.03)); neck.add(at(box(.165, .6, .16, mm, .04), x, hy - .3, -hs / 2 - .08)); mane.push(mm) }
    [-1, 1].forEach(sx => neck.add(at(box(.13, .5, hs * .8, mane[sx < 0 ? 0 : 4], .04), sx * (hs / 2 + .07), hy - .24, -.08))) }
  if (mods.glass) [...skinM, ...hairM].forEach(m => m.visible = false);
  if (mods.bald) { hairM.forEach(m => m.visible = false); neck.children.filter(m => m.position.y >= hy - .03).forEach(m => m.visible = false); neck.add(at(box(hs + .01, .1, hs + .01, L.skin, .05), 0, hy - .02, 0)) }
  // bighair: en kæmpe manke og et skæg af totter. =cut: totterne klippes af én efter én og falder til jorden. =short: allerede klippet
  let locks = null, lantern = null;
  if (mods.sign) body.add(at(signBoard(String(mods.sign)), 0, lh + th * .55, 1.08));
  if (mods.frosting) [[-.17, .42, .12], [.2, .2, .14], [-.02, .5, .16], [.14, .44, .08], [-.2, .14, .1]].forEach(([x, y, w], k) => neck.add(at(bit(w, w * .8, .06, k % 2 ? '#ff9fc4' : '#ffffff', .03), x, y, hs / 2 + .02)));
  if (mods.bighair) { hairM.forEach(m => m.visible = false); locks = []; const v = mods.bighair, H = rnd(seed + 77);
    const lock = (w, h, d, x, y, z, keep) => { if (v === 'short' && !keep) return; const m = box(w, h, d, H() < .3 ? shade(L.hairC, 1.18) : L.hairC, .08); m.position.set(x + (H() - .5) * .05, y, z); m.rotation.set((H() - .5) * .3, H() * .6, (H() - .5) * .4); neck.add(m); if (!keep) locks.push({ m, y, r: m.rotation.z, o: H() }) };
    for (let k = 0; k < 9; k++) lock(.24, .14, .24, -.2 + (k % 3) * .2, hy + .03, -.2 + Math.floor(k / 3) * .2, true);
    for (let k = 0; k < 16; k++) lock(.26, .24, .26, -.3 + (k % 4) * .2, hy + .17 + (k % 3) * .06, -.3 + Math.floor(k / 4) * .2);
    for (let k = 0; k < 24; k++) { const q = k % 2 ? 1 : -1, j = Math.floor(k / 2); lock(.22, .3, .24, q * (hs / 2 + .1 + (j % 3) * .07), hy - .08 - Math.floor(j / 3) * .24, -.2 + (j % 3) * .12) }
    for (let k = 0; k < 20; k++) lock(.24, .3, .2, -.3 + (k % 5) * .15, hy - .05 - Math.floor(k / 5) * .26, -hs / 2 - .12);
    for (let k = 0; k < 9; k++) lock(.18, .2, .14, -.18 + (k % 3) * .18, .06 - Math.floor(k / 3) * .17, hs / 2 + .05) }
  // cape: frisørkappen
  if (mods.cape) { legL.visible = legR.visible = false; const hh = lh + th - .45, cy = .45 + hh / 2, c = new THREE.Mesh(new THREE.CylinderGeometry(.34, 1.1, hh, 16), mat('#f4f6f8')); c.position.y = cy; c.scale.z = .62; body.add(c); for (let k = 0; k < 8; k++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.345, 1.115, hh, 4, 1, true, k * Math.PI / 4, .2), mat('#e3311b')); st.position.y = cy; st.scale.z = .62; body.add(st) } }
  if (mods.pack) { body.add(at(box(.7, .85, .4, '#8b5a2b', .08), 0, lh + th * .55, -d / 2 - .2)); [[-.15, .5], [.16, .56], [0, .7]].forEach(([x, y]) => body.add(at(box(.3, .26, .3, '#8f979e', .08), x, lh + th * .55 + y, -d / 2 - .2))) }
  if (mods.hold && KIT.holds[mods.hold]) { const o = KIT.holds[mods.hold]();
    if (BIG.includes(mods.hold)) body.add(at(o, 0, lh + th * (mods.hold === 'cake' ? .08 : .5), .72)); else { o.rotation.x = Math.PI / 2; armR.add(at(o, 0, -.92, .1)); if (o.userData.lit) lantern = o } }
  root.scale.setScalar(s);
  return { root, body, legL, legR, armL, armR, neck, face, L, kid, kind, mane, locks, lantern, s, expr: 'smile', setFace(k) { if (k !== this.expr) { this.expr = k; face.material.map = faceTex(k, L.skin, fx); face.material.needsUpdate = true } } };
}
function makeDog(seed, mods = {}, biscuit) {
  const R = rnd(seed + 5), c = biscuit ? '#e8a04a' : ['#c8874a', '#f2e2c4', '#3b2a20', '#9a9a9a'][Math.floor(R() * 4)];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  body.add(at(box(.5, .4, .9, c, .08), 0, .55, 0)); body.add(at(box(.42, .4, .42, c, .08), 0, .85, .5));
  body.add(at(box(.16, .1, .12, '#222', .03), 0, .82, .74)); [-1, 1].forEach(sx => body.add(at(box(.1, .2, .08, '#5a3a22', .02), sx * .17, 1.08, .45)));
  [-1, 1].forEach(sx => body.add(at(box(.05, .06, .02, '#111', .01), sx * .1, .92, .72)));
  if (biscuit) { [-1, 1].forEach(q => body.add(at(box(.17, .19, .02, '#ffffff', .02), q * .11, .94, .72), at(box(.08, .1, .03, '#111111', .01), q * .1, .93, .73))); body.add(at(box(.5, .12, .5, '#e3311b', .03), 0, .66, .42), at(box(.2, .2, .04, '#e3311b', .02), 0, .56, .68), at(box(.26, .22, .06, '#fff1dc', .04), 0, .8, .7), at(box(.14, .09, .1, '#222', .03), 0, .85, .75), at(bit(.13, .13, .03, '#ffd23f', .03), 0, .5, .72), at(bit(.3, .02, .34, '#fff1dc'), .06, .765, -.15), at(bit(.02, .22, .26, '#fff1dc'), .26, .6, .1), at(bit(.1, .1, .03, '#ff7f9a', .03), .02, .73, .75)) }
  if (mods.hold && KIT.holds[mods.hold]) { const o = KIT.holds[mods.hold](); o.rotation.z = Math.PI / 2; body.add(at(o, 0, .78, .84)) }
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
const WORLD = makeWorlds(THREE);

// ---------- rum (inde) ----------
const room = new THREE.Group(); room.position.set(300, 0, 0); scene.add(room);
let roomWin, bedG, schoolG;
function buildRoom() {
  // møbleret stue: gulvbrædder, bjælkeloft, guirlande, reol, billeder, gardiner, bord og lampe
  const RC = ['#ff7a5c', '#ffd15c', '#4fb8d8', '#8fd18a', '#c98fff'];
  for (let k = 0; k < 13; k++) room.add(at(box(.56, .04, 12, k % 2 ? '#b9834f' : '#a87342', 0), -3.7 + k * .62, .02, 2)); room.add(at(box(8, .2, 13, '#f3e6cf', 0), 0, 4.6, 2)); for (let k = 0; k < 4; k++) room.add(at(box(8, .3, .34, '#7a4a28', .03), 0, 4.38, -3 + k * 2.1));
  room.add(at(box(8, .9, .1, '#e8dcc4', .02), 0, .45, -3.86)); for (let k = 0; k < 14; k++) { room.add(at(box(.06, .84, .06, '#cdbf9f', 0), -3.8 + k * .58, .45, -3.8)); const u = k / 13, fl = box(.34, .34, .04, RC[k % 5], .02); fl.rotation.z = .785; room.add(at(fl, -3.6 + k * .55, 3.95 - Math.sin(u * 3.14) * .5, -3.7)) }
  [-.15, 2.55].forEach(x => { for (let k = 0; k < 4; k++) room.add(at(box(.17, 2.5, .12 + (k % 2) * .08, k % 2 ? '#e2574c' : '#c9443c', .04), x - .25 + k * .16, 2.35, -3.7)) }); room.add(at(box(3.6, .1, .12, '#7a4a28', .02), 1.2, 3.62, -3.66));
  const sh = new THREE.Group(); [0, .8, 1.6].forEach(y => { sh.add(at(box(1.7, .1, .5, '#8a5630', .02), 0, y, 0)); for (let k = 0; k < 8; k++) sh.add(at(box(.13, .42 + (k * 7 % 3) * .08, .34, RC[(k + y * 5 | 0) % 5], .02), -.68 + k * .19, y + .29, 0)) }); sh.position.set(-2.6, 1.7, -3.6); room.add(sh);
  const lampe = at(box(.8, .34, .8, '#ffb84a', .12), 0, 3.5, -1.4); lampe.material = mat('#ffd98a', { emissive: '#ffb84a', emissiveIntensity: .8 }); room.add(lampe, at(box(.04, .9, .04, '#3a2a1a', 0), 0, 4.05, -1.4));
  const fl = box(8, .2, 16, '#c49a6c', 0); fl.position.set(0, -.1, 4); room.add(fl);
  room.add(at(box(8, 4.5, .2, '#8fc7c4', 0), 0, 2.25, -4)); room.add(at(box(.2, 4.5, 8, '#a5d6d2', 0), -4, 2.25, 0)); room.add(at(box(.2, 4.5, 8, '#a5d6d2', 0), 4, 2.25, 0));
  roomWin = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ color: 0xb8c4d0 })); roomWin.position.set(1.2, 2.4, -3.88); room.add(roomWin);
  room.add(at(box(2.6, .14, .14, '#ffffff', 0), 1.2, 3.35, -3.85)); room.add(at(box(2.6, .14, .14, '#ffffff', 0), 1.2, 1.45, -3.85)); room.add(at(box(.1, 1.9, .14, '#ffffff', 0), 1.2, 2.4, -3.85));
  const bed = new THREE.Group(); bed.add(at(box(2, .5, 3.4, '#7b4a2f', .05), 0, .35, 0)); bed.add(at(box(1.9, .3, 3.2, '#ffffff', .1), 0, .72, 0)); bed.add(at(box(1.95, .25, 2.2, '#3a7bd5', .1), 0, .8, .5)); bed.add(at(box(1.2, .25, .6, '#ffffff', .1), 0, .95, -1.2));
  bed.position.set(-2.6, 0, -1.8); room.add(bed); bedG = bed;
  schoolG = new THREE.Group(); schoolG.add(at(box(4.4, 2, .1, '#2f5d46', .02), -.8, 2.5, -3.85)); schoolG.add(at(box(4.6, .12, .2, '#7b4a2f', .02), -.8, 1.45, -3.8));
  [[-2.4, -.8], [0, -.8], [2.4, -.8], [-2.4, 1.6], [2.4, 1.6]].forEach(([x, z]) => { schoolG.add(at(box(1.4, .1, .9, '#d9b38c', .02), x, .9, z)); schoolG.add(at(box(.1, .85, .7, '#777', 0), x, .45, z)) }); room.add(schoolG);
  room.add(at(box(1.4, .8, .8, '#e3c08f', .04), 2.8, .4, -3.3)); room.add(at(box(.9, .14, 1, '#d63a3a', .04), -2.4, .07, 1.4));
  // tapet, tæppe og småting, så stuen ser beboet ud
  const wc = document.createElement('canvas'); wc.width = 512; wc.height = 256; const wg = wc.getContext('2d'); wg.fillStyle = '#8fc7c4'; wg.fillRect(0, 0, 512, 256); for (let k = 0; k < 16; k++) { wg.fillStyle = k % 2 ? '#86bfbc' : '#9ad0cc'; wg.fillRect(k * 32, 0, 32, 256) } for (let y = 0; y < 8; y++) for (let k = 0; k < 16; k++) { const X = k * 32 + 16, Y = y * 32 + (k % 2) * 16 + 8; wg.fillStyle = '#f6e7c4'; for (let a = 0; a < 4; a++) { wg.beginPath(); wg.arc(X + Math.cos(a * 1.57) * 3.4, Y + Math.sin(a * 1.57) * 3.4, 2.6, 0, 7); wg.fill() } wg.fillStyle = '#e8836a'; wg.beginPath(); wg.arc(X, Y, 2.1, 0, 7); wg.fill() }
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; const wp = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.6), new THREE.MeshStandardMaterial({ map: wt, roughness: .9 })); wp.receiveShadow = true; room.add(at(wp, 0, 2.7, -3.885));
  const disc = (rr, c, y, x, z, h = .03) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, h, 36), mat(c)); m.receiveShadow = true; return at(m, x, y, z) };
  [[2.5, '#c0392b'], [2.3, '#f6e7c4'], [2.1, '#2f78c9'], [1.5, '#f6e7c4'], [1.35, '#e8a13a'], [.6, '#c0392b']].forEach(([q, c], k) => room.add(disc(q, c, .055 + k * .006, .3, .9))); for (let k = 0; k < 40; k++) { const a = k / 40 * 6.28, f = bit(.05, .02, .22, '#f6e7c4'); f.rotation.y = -a + 1.57; room.add(at(f, .3 + Math.cos(a) * 2.58, .05, .9 + Math.sin(a) * 2.58)) }
  [[-.75, 3.05, '#ffd15c'], [-.72, 2.25, '#ff9fb0']].forEach(([x, y, c], k) => room.add(at(bit(.62, .62, .06, '#7a4a28'), x, y, -3.84), at(bit(.5, .5, .07, c), x, y, -3.83), at(bit(.18, .2, .08, k ? '#8d5524' : '#ffd9b8'), x, y + .04, -3.82), at(bit(.28, .14, .08, '#2f6fe0'), x, y - .14, -3.82), at(bit(.2, .06, .09, '#e3311b'), x, y + .16, -3.82)));
  const cl = disc(.36, '#7a4a28', 0, 0, 0, .06), cf = disc(.3, '#fffaf0', 0, 0, 0, .08); [cl, cf].forEach(m => { m.rotation.x = Math.PI / 2; m.position.set(3.25, 3.1, -3.8); room.add(m) }); room.add(at(bit(.03, .2, .02, '#222'), 3.25, 3.18, -3.74), at(bit(.15, .03, .02, '#222'), 3.31, 3.1, -3.74)); for (let k = 0; k < 12; k++) room.add(at(bit(.03, .03, .02, '#444'), 3.25 + Math.cos(k * .5236) * .25, 3.1 + Math.sin(k * .5236) * .25, -3.75));
  const pot = new THREE.Group(); pot.add(disc(.3, '#d9622b', .3, 0, 0, .5), disc(.34, '#e8773a', .56, 0, 0, .1)); for (let k = 0; k < 11; k++) { const l = bit(.13, .8, .04, k % 2 ? '#3f9e4d' : '#57bf4c', .02); l.rotation.set(Math.sin(k * 2.4) * .6, k, Math.cos(k * 2.4) * .6); pot.add(at(l, Math.cos(k * 2.4) * .2, .95 + (k % 3) * .12, Math.sin(k * 2.4) * .2)) } room.add(at(pot, 3.35, 0, -1.6));
  room.add(at(disc(.16, '#fffaf0', 0, 0, 0, .26), 2.55, .94, -3.2), at(bit(.16, .05, .05, '#fffaf0'), 2.74, .96, -3.2), at(disc(.12, '#e74c3c', 0, 0, 0, .18), 3.1, .9, -3.1)); [['#e74c3c', 0, 0], ['#ffd23f', .32, 0], ['#3a7bd5', .16, .28]].forEach(([c, x, y]) => room.add(at(bit(.27, .27, .27, c, .03), -3.3 + x, .17 + y, 1.6)));
  const bo = new THREE.Mesh(new THREE.SphereGeometry(.26, 18, 14), mat('#ff8a1c')); bo.castShadow = true; room.add(at(bo, 3.3, .3, .6), at(bit(.54, .05, .06, '#ffffff'), 3.3, .3, .85)); [-.14, .14].forEach(q => room.add(at(bit(.2, .1, .4, '#a974ff', .05), -1.55 + q, .1, -.9), at(bit(.16, .05, .1, '#ffffff', .02), -1.55 + q, .17, -.95)));
}
buildRoom();

// ---------- sne / regn ----------
const NS = 2600, snowGeo = new THREE.BoxGeometry(.07, .07, .07), snow = new THREE.InstancedMesh(snowGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NS);
const PALC = ['#ff4d6d', '#ffd23f', '#3ec1d3', '#7bd389', '#b388ff', '#ff8a1c'].map(c => new THREE.Color(c)), PETAL = [0, 1, 2].map(() => new THREE.Color()), WHITE = new THREE.Color('#ffffff'), GOLD = new THREE.Color('#ffc928'), BILLC = new THREE.Color('#4fae60'), RAINC = new THREE.Color('#9fc3e8');
snow.frustumCulled = false; scene.add(snow); const sR = rnd(3), sd = []; for (let i = 0; i < NS; i++) sd.push([sR() * 24 - 12, sR() * 14, sR() * 24 - 12, .6 + sR() * .8, sR() * 6]);
const dummy = new THREE.Object3D();
function updSnow(t, amount, center, rain, kind = rain ? 'rain' : 'snow') {
  const n = Math.floor(NS * amount); snow.count = n; snow.material.color.set(0xffffff);
  const pet = kind === 'petals', conf = kind === 'confetti' || pet, coin = kind === 'coins', paper = kind === 'bills' || kind === 'papers';
  for (let i = 0; i < n; i++) { const [x, y, z, sp, ph] = sd[i]; const yy = ((y - t * sp * (rain ? 9 : 1.4)) % 14 + 14) % 14;
    dummy.position.set(center.x + x + Math.sin(t * .8 + ph) * (rain ? 0 : .4), yy, center.z + z);
    if (paper) { dummy.scale.set(4.6, .3, 2.6); dummy.rotation.set(Math.sin(t * 2 + ph) * .9 + .6, ph, Math.cos(t * 1.7 + ph) * .7) } else if (conf) { dummy.scale.set(2.2, .4, 1.4); dummy.rotation.set(t * 3 + ph, t * 2 + ph, 0) } else if (coin) { dummy.scale.set(2.6, 2.6, .6); dummy.rotation.set(0, t * 6 + ph, 0) } else { dummy.scale.set(rain ? .3 : 1, rain ? 6 : 1, rain ? .3 : 1); dummy.rotation.set(0, 0, 0) }
    dummy.updateMatrix(); snow.setMatrixAt(i, dummy.matrix); snow.setColorAt(i, pet ? PETAL[i % 3] : conf ? PALC[i % PALC.length] : coin ? GOLD : kind === 'bills' ? BILLC : rain ? RAINC : WHITE) }
  if (snow.instanceColor) snow.instanceColor.needsUpdate = true;
  snow.instanceMatrix.needsUpdate = true;
}

// ---------- miljø pr. beat ----------
const worldOf = sc => sc.world || (sc.set === 'snow' || sc.snowy ? 'snow' : 'town');
function setEnv(sc, P) {
  const w = worldOf(sc), night = !!sc.night || !!theme(w).night, danger = sc.mood === 'danger' && !night;
  WORLD.show(scene, w, { night: sc.night, mood: sc.mood, sky: sc.sky, landmark: sc.landmark, nomoon: sc.nomoon, eyes: sc.eyes, near: sc.near, x: P.x > 200 ? 0 : P.x });
  hemi.intensity = night ? 1.7 : danger ? 1.5 : 2; hemi.color.set(night ? 0x6f8cff : danger ? 0xffb0a0 : 0xe6f2ff); hemi.groundColor.set(night ? 0x2a2f5a : theme(w).ground);
  sun.intensity = night ? 1.3 : danger ? 2 : 3; sun.color.set(night ? 0x9fb8ff : danger ? 0xffa27a : 0xfff0d2);
  if (sc.sky === 'dusk' && !night) { hemi.intensity = 2.3; hemi.color.set(0xffd6dc); hemi.groundColor.set(0xd99a86); sun.intensity = 2.8; sun.color.set(0xff9f5c) }
  roomWin.material.color.set(night ? 0x1c2f78 : 0x7cc8ff);
}

// ---------- fugle over byen ----------
const birds = Array.from({ length: 12 }, (_, k) => { const g = new THREE.Group(), wings = [-1, 1].map(q => { const w = new THREE.Group(); w.add(at(bit(.62, .05, .26, '#ffffff'), q * .31, 0, 0), at(bit(.2, .05, .2, '#5b6470'), q * .7, 0, 0)); g.add(w); return w }); g.add(at(bit(.2, .16, .6, '#ffffff'), 0, 0, 0), at(bit(.08, .07, .14, '#ff9a1f'), 0, 0, .36)); g.userData = { wings, k }; scene.add(g); return g });
function updBirds(b, t) { birds.forEach(g => { const { wings, k } = g.userData, a = t * .35 + k * .52 + (k % 3) * .2, r = 13 + (k % 4) * 4; g.visible = !b.inside; g.position.set(b.P.x + Math.cos(a) * r, 14 + (k % 5) * 2.6 + Math.sin(t + k) * .5, Math.sin(a) * r + 6); g.rotation.y = -a; wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(t * 11 + k * 2) * .6 }) }) }

// ---------- instruktør ----------
const STAGES = [[-12, -2.4], [12, -2.4], [34, -2.4], [-34, -2.4], [-22, -2.4], [22, -2.4], [44, -2.4], [-44, -2.4]];
let beats = [], total = 0, cast = [];
const SHOTS = ['wide', 'medium', 'close', 'low', 'medium', 'wide', 'close', 'over'];
function parseCast(sc, i) {
  let list = sc.cast;
  if (!list) { list = ['hero:' + (sc.act || 'stand')]; const p = sc.props || []; if (p.includes('person')) list.push('adult', 'kid'); if (p.includes('zombie')) list.push('zombie'); if (p.includes('dog')) list.push('dog') }
  const rule = parseMods(sc.rule);
  return list.map((s, k) => { const a = parseActor(s); if (!a.act && k === 0) a.act = sc.act; if (!['hero', 'dog', 'biscuit'].includes(a.kind) && !a.mods.free) a.mods = { ...rule, ...a.mods }; return a });
}
const emoCache = {};
function emoTex(k) { if (emoCache[k]) return emoCache[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = '900 104px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#111';
  if (k === 'drop') { g.fillStyle = '#4fb3ff'; g.beginPath(); g.moveTo(64, 14); g.quadraticCurveTo(108, 80, 64, 112); g.quadraticCurveTo(20, 80, 64, 14); g.fill(); g.lineWidth = 7; g.stroke() }
  else if (k === 'heart') { g.fillStyle = '#ff4d6d'; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(-10, 60, 30, 0, 64, 36); g.bezierCurveTo(98, 0, 138, 60, 64, 108); g.fill(); g.lineWidth = 7; g.stroke() }
  else if (k === 'pause') { g.fillStyle = '#3ec1ff'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#fff'; g.fillRect(42, 38, 16, 52); g.fillRect(70, 38, 16, 52) }
  else { const txt = { bang: '!', q: '?', z: 'Z' }[k]; g.strokeText(txt, 64, 70); g.fillStyle = k === 'bang' ? '#ff3b3b' : k === 'q' ? '#ffd23f' : '#ffffff'; g.fillText(txt, 64, 70) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return emoCache[k] = t }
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
  const em = parseMods(rule); if (inside || skip || !Object.keys(em).length) return; const R = rnd(i * 13 + 7), n = night ? 2 : 6;
  for (let k = 0; k < n; k++) { const ch = makeChar(R() < .3 ? 'kid' : 'adult', 500 + i * 17 + k, em, true), side = R() < .5 ? 1 : -1, dir = R() < .5 ? 1 : -1;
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
  if (m.ladder) { const g = add(new THREE.Group()), h = +m.float || 1; [-1, 1].forEach(q => g.add(at(box(.1, h + .5, .1, '#a9713c', .02), q * .42, (h + .5) / 2 - h, 0))); for (let y = .3; y < h; y += .45) g.add(at(box(.84, .09, .1, '#c98f48', .02), 0, y - h, 0)); g.position.set(o.base.x, h, o.base.z - .3) }
  if (m.tether) o.rope = add(box(.05, 1, .05, '#f4e3b2', 0));
  if (m.mirror) { const g = add(new THREE.Group()), gl = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.75), new THREE.MeshStandardMaterial({ color: '#a9dcf5', emissive: '#2c6f92', emissiveIntensity: .35, roughness: .3 }));
    g.add(at(box(2.05, 3.05, .14, '#d9a520', .05), 0, 1.5, -.35)); gl.position.set(0, 1.5, -.27); g.add(gl); g.position.set(o.base.x + 1.75, .05, o.base.z - .35);
    const tw = makeChar(c.kind, seed + (c.kind === 'hero' ? -3 : 0), {}); tw.root.scale.set(-tw.s * .92, tw.s * .92, tw.s * .25); g.add(tw.root); o.twin = tw; o.twinAct = m.mirror === 'copy' || m.mirror === true ? null : m.mirror; o.mirror = g }
}
function addCrowd(sc, P, i, list) {
  const w = sc.crowd; if (!w) return; const n = w.n || 10, m = parseMods(w.mods ?? sc.rule), R = rnd(i * 41 + 9);
  for (let k = 0; k < n; k++) { const row = k % 2, x = (Math.floor(k / 2) - (Math.ceil(n / 2) - 1) / 2) * 1.25 + row * .6, kind = R() < .3 ? 'kid' : R() < .2 ? 'old' : 'adult', ch = makeChar(kind, 900 + i * 23 + k, m, k > 5);
    ch.root.position.set(P.x + x, 0, P.z - 1.5 - row * 1.1); if (m.wall) { ch.root.position.x = P.x }
    scene.add(ch.root); const o = { ch, act: w.act || 'cheer', base: ch.root.position.clone(), ry: -x * .1, ph: R() * 6, mods: { ...m }, extra: [], crowd: true };
    if (m.float) o.mods.float = String((+m.float || 1) * (.7 + R() * .9)); if (m.wall) o.mods.wall = (k % 2 ? 'R' : 'L') + (2.2 + Math.floor(k / 2) * 1.5); if (m.mirror) delete o.mods.mirror; if (m.say) delete o.mods.say; crowd.push(o) }
}
const WALLX = 2.15;
function addWalls(P) {
  [-1, 1].forEach(s => { const g = new THREE.Group(); g.add(at(box(2.4, 11, 2.6, s < 0 ? '#e59a7f' : '#8fb7d9', .03), s * 1.2, 5.5, 0)); for (let y = 1.6; y < 10; y += 2.4) g.add(at(box(.9, 1.1, .1, '#ffffff', .02), s * 1.2, y, 1.31), at(box(.7, .9, .1, '#fff0b3', 0), s * 1.2, y, 1.35)); g.position.set(P.x + s * WALLX, 0, P.z - .2); scene.add(g); propObjs.push(g) });
}
const HV = new THREE.Vector3(), HC = new THREE.Color(), MOOD = [.13, .33, .58, .95, .78, .06];
function actorFrame(c, b, t) {
  const m = c.mods, ch = c.ch, r = ch.root, dt = t - b.start; let pt = t;
  if (m.frozen) pt = Math.min(t, b.start + (+m.frozen || .45)); const pdt = pt - b.start;
  const moving = (c.act === 'walk' || c.act === 'run') && !b.inside && !m.wall && !c.crowd && !m.mirror;
  r.position.copy(c.base); r.rotation.set(0, c.ry, 0);
  if (moving) { r.position.x += (m.frozen ? .5 : 2.5) - pdt * (c.act === 'run' ? 3.2 : 1.3); r.rotation.y = -.85 }
  let face = pose(ch, c.act, pt, c.ph); if (ch.dog) { if (m.say) ch.body.position.y += Math.abs(Math.sin(t * 9)) * .06 } else {
    if (m.sign) ch.armL.rotation.set(-1.2, 0, .1), ch.armR.rotation.set(-1.2, 0, -.1); else if (m.hold) { if (BIG.includes(m.hold)) ch.armL.rotation.set(-1.15, 0, .12), ch.armR.rotation.set(-1.15, 0, -.12); else if (!['cheer', 'panic', 'point'].includes(c.act)) ch.armR.rotation.set(-1.25 + Math.sin(pt * 3) * .12, 0, .05) }
    if (m.float && m.ladder) r.position.y = c.base.y + +m.float; else if (m.float) { const h = +m.float || 1; r.position.y = c.base.y + h + Math.sin(pt * 2.1 + c.ph) * .1; if (!['walk', 'run', 'sit'].includes(c.act)) { ch.legL.rotation.x = Math.sin(pt * 2.6 + c.ph) * .3 + .15; ch.legR.rotation.x = Math.sin(pt * 2.6 + c.ph + 1.6) * .3 + .15 } if (!m.blow) r.rotation.z = Math.sin(pt * 1.5 + c.ph) * .07 }
    if (m.upside) { r.rotation.z = Math.PI; r.position.y += 2.5 * ch.s }
    if (m.blow) { const u = ease(dt / .5); r.rotation.z = -.55 * u + Math.sin(t * 9 + c.ph) * .12; r.position.x += u * .5 + dt * (+m.blow || .5) }
    if (m.wall) { const w = String(m.wall), L = w[0] !== 'R', h = parseFloat(w.slice(1)) || 2.6, go = c.act === 'walk' ? dt * .45 : c.act === 'run' ? dt * 1.3 : 0; r.position.set(b.P.x + (L ? -1 : 1) * WALLX, h + go, b.P.z + .55); r.rotation.set(0, 0, (L ? -1 : 1) * Math.PI / 2) }
    if (ch.mane) { const v = String(m.hair); ch.mane.forEach((mm, k) => { if (v === 'rainbow') HC.setHSL((k / 5 + t * .35) % 1, .9, .55); else if (v === 'mood' || v === 'true') HC.setHSL(MOOD[Math.floor((t - b.start) * 1.1 + c.ph * 1.7) % 6], .9, .52); else if (v === 'gold') HC.set(Math.sin(t * 9) > 0 ? '#ffd21f' : '#b8860b'); else if (v === 'turnblue') HC.set('#e8a13a').lerp(new THREE.Color('#2f7bff'), ease((dt / b.dur - .3 - (c.ph % 1.3) * .2) * 4)); else HC.set(v); mm.color.copy(HC) }) }
  }
  // lit = tændt hele scenen, lit=0.5 tændes midt i, lit=-0.5 slukkes midt i
  if (ch.lantern) { const v = +m.lit, u = dt / b.dur, k = m.lit == null ? 0 : m.lit === true ? 1 : v > 0 ? ease((u - v) * 7) : 1 - ease((u + v) * 7); const kk = k * (.92 + Math.sin(t * 7 + c.ph) * .08); ch.lantern.userData.lit(kk); if (kk > .02) { r.updateMatrixWorld(true); ch.lantern.getWorldPosition(HV); if (kk * 8 > lan.intensity) { lan.intensity = kk * 8; lan.position.set(HV.x, HV.y + .1, HV.z + .5) } } }
  if (ch.locks && m.bighair === 'cut') { r.updateMatrixWorld(true); const ny = ch.neck.getWorldPosition(HV).y, u = r.scale.y * 1.3; ch.locks.forEach(l => { const q = Math.max(0, dt - l.o * b.dur * .8), fall = 7 * q * q / u; l.m.position.y = Math.max(l.y - fall, (.12 - ny) / u); l.m.rotation.z = l.r + Math.min(q, 1.2) * (l.o - .5) * 7 }) }
  // ingen smil midt i en fare
  if (face === 'smile' && ['tense', 'danger'].includes(b.scene.mood)) face = b.scene.mood === 'danger' || c.act === 'run' ? 'scared' : 'neutral';
  if (c.act === 'talk' && !m.frozen && Math.sin(t * 19 + c.ph) > 0) face = 'talk';
  if (m.face) face = m.face; else if (b.scene.face && c === cast[0]) face = b.scene.face;
  if (!m.frozen && ['smile', 'neutral', 'sad'].includes(face) && ((t + .5 + c.ph * 1.7) % 3.3) < .13) face = 'blink';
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
  cast.forEach(c => { if (c !== ld && (go || (['walk', 'run'].includes(c.act) && !c.mods.wall)) && Math.abs(c.ch.root.position.x - ld.ch.root.position.x) > 2) return; const p = c.ch.root.position, h = (c.ch.dog ? 1.2 : 2.4 * c.ch.s) * (+c.mods.scale || 1), w = c.mods.wall; const hw = +c.mods.scale >= 2.5 ? .9 * c.mods.scale * .75 : .9, lo = w ? (w[0] !== 'R' ? p.x : p.x - h) : p.x - hw, hi = w ? (w[0] !== 'R' ? p.x + h : p.x) : p.x + hw;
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
  bedG.visible = sc.set === 'room' || sc.set === 'house'; schoolG.visible = sc.set === 'school';
  const st = inside ? [300, 0] : (sc.stage || STAGES[i % STAGES.length]);
  const P = new THREE.Vector3(st[0], 0, inside ? 0 : st[1]); setEnv(sc, P);
  addProps(sc, P, inside);
  const list = parseCast(sc, i), n = list.length;
  list.forEach((c, k) => {
    const ch = c.kind === 'dog' || c.kind === 'biscuit' ? makeDog(10 + k, c.mods, c.kind === 'biscuit') : makeChar(c.kind, i * 31 + k * 7 + (c.kind === 'hero' ? 0 : 3), c.mods);
    const off = n === 1 ? 0 : (k - (n - 1) / 2) * 1.6;
    ch.root.position.set(P.x + off, 0, P.z + (k === 0 ? .3 : -.3 - Math.abs(off) * .15)); ch.root.rotation.y = n > 1 ? -off * .12 : 0;
    if (inside && c.act === 'sit') { ch.root.position.set(P.x + 1.2, .45, P.z - 2.4); ch.root.rotation.y = .3 }
    if (inside && c.act === 'sleep') { ch.root.position.set(P.x - 2.6, .9, P.z - 1.2) }
    if (c.mods.at) { const [ax, az] = c.mods.at.split(',').map(Number); ch.root.position.x = P.x + ax; if (az != null) ch.root.position.z = P.z + az }
    if (c.mods.scale) ch.root.scale.multiplyScalar(+c.mods.scale);
    if (c.mods.turn) ch.root.rotation.y = +c.mods.turn;
    scene.add(ch.root); const act = c.act || (['cheer', 'panic', 'run', 'walk', 'laugh'].includes(sc.act) ? sc.act : (k % 2 ? 'talk' : 'stand'));
    let emo = null; const ek = c.mods.emo; if (ek && ek !== 'none' && !ch.dog) { emo = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoTex(ek), depthTest: false })); emo.scale.setScalar(.55); scene.add(emo) }
    const o = { ch, act, base: ch.root.position.clone(), ry: ch.root.rotation.y, ph: k * 1.3, emo, mods: c.mods, extra: [] }; addExtras(o, c, i * 31 + k * 7 + 3); cast.push(o);
  });
  addCrowd(sc, P, i, list);
  if (list.some(c => c.mods.wall) || (sc.crowd && parseMods(sc.crowd.mods || sc.rule).wall)) addWalls(P);
  spawnExtras(i, P, inside, sc.night, sc.rule, sc.crowd || String(sc.rule).includes('wall'));
  b.P = P; b.inside = inside; b.shot = sc.shot || (i === 0 ? 'medium' : inside ? (i % 2 ? 'close' : 'medium') : SHOTS[i % SHOTS.length]);
  b.shots = shotsFor(b);
  const lead = cast[0];
  b.focus = lead ? lead.ch.root.position : P;
  const dark = sc.night || theme(worldOf(sc)).night; spot.position.set(P.x + 2.2, 3.2, P.z + 3.4); spot.intensity = dark ? 46 : inside ? 20 : 0; b.dark = dark;
  sun.position.set(P.x - 16, 26, P.z + 22); sun.target.position.copy(P);
}
const canClose = c => !c.ch.dog && !['wall', 'float', 'upside', 'mirror', 'say', 'frozen', 'glass', 'blow'].some(m => c.mods[m]) && !(c.mods.scale && c.mods.scale < 2.5) && !BIG.includes(c.mods.hold) && (c.mods.scale >= 2.5 || !['fall', 'sleep', 'sit', 'hide', 'walk', 'run', 'carry'].includes(c.act));
function shotsFor(b) {
  if (b.scene.shots) return opening(b, b.scene.shots);
  if (b.scene.oneShot) return [b.shot];
  const inside = ['room', 'house', 'school', 'hospital', 'lab', 'bunker', 'cellar', 'elevator'].includes(b.scene.set) && !b.scene.outside;
  const alt = { aerial: 'medium', wide: 'close', medium: 'close', close: 'medium', low: 'close', over: 'medium' };
  const l0 = parseCast(b.scene, 0)[0], second = b.scene.shot2 || (b.scene.hook || (l0 && l0.mods.float) ? 'low' : null) || alt[b.shot] || 'medium', n = Math.max(1, Math.min(6, Math.round(b.dur / 1.25)));
  // tredje og fjerde klip viser noget nyt: ansigtet på den anden person, og scenen fra den modsatte side
  const c1 = cast[1], third = c1 && canClose(c1) ? 'react' : 'low';
  const s = []; for (let j = 0; j < n; j++) s.push([b.shot, second, third, b.shot][j % 4]);
  // hvert andet beat udenfor starter med byen, så verdenen fylder lige så meget som figurerne
  const i = beats.indexOf(b); if (!inside && i > 0 && i % 2 && n > 1) s[0] = ['skyline', 'aerial', 'mark'][(i >> 1) % 3];
  // første billede viser det mærkelige tæt på, så langt væk; videoen slutter med, at kameraet trækker sig væk igen
  if (!inside && i === beats.length - 1 && i && n > 1) s[n - 1] = 'pull'; return opening(b, s);
}
// Malthes regel: enhver video starter højt oppe og flyver ned til figurerne ('drop'), også når manus glemmer det
function opening(b, s) {
  if (beats.indexOf(b) !== 0 || b.inside || ['drop', 'far', 'dive'].includes(s[0])) return s;
  return ['drop', ...s.filter(q => !ENV.includes(q))];
}
// Billeder af selve verdenen. 'back' og 'sea' har hovedpersonen med bagfra; 'crowd' viser folk på gaden.
// 'far' = hele byen fra meget langt væk, 'dive' = én lang flyvetur ned bag hovedpersonen, 'high' = lille figur set oppefra,
// 'pov' = set med hovedpersonens egne øjne, 'pull' = kameraet trækker sig væk til sidst
const ENV = ['far', 'dive', 'high', 'pov', 'pull', 'aerial', 'skyline', 'top', 'mark', 'markup', 'back', 'sea', 'street', 'ground'];
const WEIGHT = { drop: 2.2, far: 1.7, dive: 2.4, pull: 1.8 }; // de lange kamerature får mere tid end de andre klip
const FOLKFRI = ['far', 'skyline', 'street', 'mark', 'markup', 'ground', 'aerial', 'top'], FAR = PORTRAIT ? [-14, 60, 106] : [-9, 34, 62]; // i det brede format ses byens kant, hvis kameraet er længere væk
// hænderne i 'pov' hænger på kameraet
// 'blink' i scenen: et lys, der blinker tre gange i toppen af vartegnet
const blinker = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffff'); r.addColorStop(.2, 'rgba(255,240,170,.95)'); r.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })(), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); blinker.scale.setScalar(14); blinker.visible = false; scene.add(blinker);
const hands = new THREE.Group(); [-1, 1].forEach(q => { const g = new THREE.Group(); g.add(at(box(.17, .17, .62, LOOKS.hero.shirt, .03), 0, 0, 0), at(box(.18, .18, .07, '#ffffff', .02), 0, 0, -.33), at(box(.16, .16, .2, LOOKS.hero.skin, .04), 0, 0, -.45)); g.position.set(q * .27, -.56, -.9); g.rotation.set(.34, q * .16, 0); g.userData.q = q; hands.add(g) }); hands.visible = false; camera.add(hands); scene.add(camera);
const MARKY = { clocktower: 28, lighthouse: 13, volcano: 24, bigtree: 24, ferris: 27, castle: 15, ship: 8, wave: 22 };
function envCam(b, e, t) {
  const lead = cast[0] && cast[0].ch.root.position, x = ['back', 'sea', 'dive', 'high', 'pov', 'pull'].includes(b.shot) && lead ? lead.x : b.P.x, sc = b.scene, mk = WORLD.mark, mp = mk ? mk.pos : new THREE.Vector3(x, 0, -40), my = MARKY[sc.landmark || theme(worldOf(sc)).mark] || 14; const wideOf = sc.landmark || theme(worldOf(sc)).mark; const wide = { castle: 34, ferris: 26 }[wideOf] || 0; // borgen er 26 bred, pariserhjulet 45
  let cp, look;
  const back0 = [x - .5, 2, b.P.z + 5.2], look0 = [x + (mp.x - x) * .12, 3.1, -14];
  switch (b.shot) {
    case 'far': cp = [x + lerp(FAR[0], FAR[0] * .55, e), lerp(FAR[1], FAR[1] * .78, e), lerp(FAR[2], FAR[2] * .79, e)]; look = [x + 2, 14, -40]; break;
    case 'dive': case 'pull': { const u = b.shot === 'dive' ? e : 1 - e; cp = [x + lerp(FAR[0], back0[0] - x, u), lerp(FAR[1], back0[1], u), lerp(FAR[2], back0[2], u)]; look = [lerp(x + 2, look0[0], u), lerp(14, look0[1], u), lerp(-40, look0[2], u)]; break }
    case 'high': cp = [x + lerp(3.5, 2, e), lerp(15, 12.5, e), b.P.z + lerp(11, 9, e)]; look = [x, .6, b.P.z]; break;
    case 'pov': { const to = cast[1], bob = lead && ['walk', 'run'].includes(cast[0].act) ? Math.sin(t * 11) * .05 : 0, h = sc.high || 0, y = 1.5 + h, z0 = h ? mp.z + 3 : b.P.z + .4, x0 = h ? mp.x : x; cp = [x0, y + bob, z0 - (bob ? (e * 1.2) : 0)];
      look = sc.gaze === 'moon' ? [-34, lerp(40, 70, e), -150] : h ? [x0 - lerp(6, 2, e), h * .25, z0 + 42] : sc.gaze === 'up' ? [x + .5, y + lerp(3, 9, e), z0 - 9] : to ? [lerp(x, to.ch.root.position.x, .8), 1.45, to.ch.root.position.z] : [mp.x * .4 + x * .6, 3.4, z0 - 14];
      if (to && !h && !sc.gaze) cp[2] = to.ch.root.position.z + 3.1; break }
    case 'aerial': cp = [x - lerp(17, 11, e), lerp(35, 30, e), lerp(58, 51, e)]; look = [x + 1, 3, -8]; break;
    case 'top': cp = [x + lerp(-4, 4, e), 62, lerp(4, 0, e)]; look = [x + lerp(-2, 3, e), 0, -8]; break;
    case 'mark': case 'markup': if (sc.landmark === 'wave') { cp = [x - lerp(3, 1, e), 2.2, 9]; look = [x, sc.near ? 14 : 12, mp.z]; break } if (b.shot === 'markup') { const d = my * .55 + 9 + wide; cp = [mp.x - lerp(5, 3, e), mp.y + my * .32 + 3, mp.z + d]; look = [mp.x, mp.y + my, mp.z]; break } { const d = my * .8 + 13 + wide, q = mp.z > 0 ? -1 : 1; cp = [mp.x - lerp(9, 5, e), Math.max(3, mp.y + my * lerp(.75, .85, e)), mp.z + d * lerp(1.1, .95, e) * (q < 0 ? 1.1 : 1)]; look = [mp.x, mp.y + my * .85, mp.z]; break }
    case 'back': cp = [x - lerp(.8, .5, e), 1.9, b.P.z + lerp(6.4, 5.2, e)]; look = [x + (mp.x - x) * .12, sc.landmark === 'wave' ? 6.2 : 3.1, -14]; break;
    case 'sea': cp = [x - lerp(.9, .6, e), 2.3, b.P.z - lerp(5.4, 4.6, e)]; look = [x + 1, 2.6, 20]; break;
    case 'street': cp = [x - lerp(9, 6.5, e), 2.2, 3.6]; look = [x + 9, 2.7, -7]; break;
    case 'ground': cp = [x + lerp(-1.5, -.8, e), .55, 5.6]; look = [x + .6, 1.7, -8]; break;
    default: cp = [x - lerp(6, 3, e), lerp(2.6, 3.4, e), 8.2]; look = [x + 2.5, 7.2, -24];
  }
  if (['far', 'dive', 'pull'].includes(b.shot)) { const a = Math.max(0, (cp[1] - 4) / 56); scene.fog.near = b.fog[0] + 70 * a; scene.fog.far = b.fog[1] + 160 * a } // klart udsyn langt væk fra
  camera.position.set(...cp); camera.lookAt(...look); b.head = new THREE.Vector3(x, 1.6, b.P.z); cast.forEach(c => { c.ch.root.visible = !['skyline', 'street', 'mark', 'markup', 'ground'].includes(b.shot) && !(b.shot === 'pov' && c === cast[0]) });
  hands.visible = b.shot === 'pov'; hands.children.forEach(h => { h.position.y = -.56 + Math.sin(t * 2.2 + h.userData.q) * .015 + (cast[0] && cast[0].act === 'run' ? Math.sin(t * 11 + h.userData.q * 1.57) * .06 : 0) });
  if (b.shot === 'back' || b.shot === 'dive' || b.shot === 'pull') cast.forEach(c => { c.ch.root.rotation.y += Math.PI });
}
function camFor(b, k, t) {
  const W1 = b.shots.map(q => WEIGHT[q] || 1), sum = W1.reduce((a, q) => a + q, 0); let si = 0, u = k * sum; while (si < W1.length - 1 && u >= W1[si]) u -= W1[si++]; b.shot = b.shots[si]; k = u / W1[si]; hands.visible = false;
  if (scene.fog) { b.fog ||= [scene.fog.near, scene.fog.far]; [scene.fog.near, scene.fog.far] = b.fog }
  if (ENV.includes(b.shot)) return envCam(b, ease(k), t);
  const drop = b.shot === 'drop'; if (drop) b.shot = 'medium';
  const react = b.shot === 'react'; if (react) b.shot = 'close';
  const e = ease(k), lead = cast[react ? 1 : 0], hp = new THREE.Vector3();
  if (lead && !lead.ch.dog) lead.ch.neck.getWorldPosition(hp); else hp.set(b.focus.x, 1.3, b.focus.z);
  const H = hp.y + .3, people = cast.filter(c => !c.ch.dog);
  const xs = people.map(c => c.ch.root.position.x), gx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : b.focus.x, spread = xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
  const gz = b.focus.z, zMax = b.inside ? 6 : 7.4; let cp, look;
  if (b.shot === 'close' && lead && (lead.mods.wall || lead.mods.float || lead.mods.upside || lead.mods.mirror || lead.mods.say || lead.mods.frozen || lead.mods.sign || BIG.includes(lead.mods.hold))) b.shot = 'medium';
  if (b.shot === 'close' && lead && !(lead.mods.scale >= 2.5) && ['fall', 'sleep', 'sit', 'hide', 'walk', 'run', 'carry'].includes(lead.act)) b.shot = 'medium';
  switch (b.shot) {
    case 'aerial': cp = [gx, lerp(34, 10, e), gz + lerp(22, 9, e)]; look = [gx, 1, gz]; break;
    case 'close': { const z = lead && +lead.mods.scale >= 2.5 ? +lead.mods.scale * .9 : 1, y = H - .12 + (z - 1) * .15; cp = [hp.x + lerp(.55, .3, e) * z, y, hp.z + lerp(2.6, 2.15, e) * z]; look = [hp.x, y, hp.z]; break }
    case 'wide': { const d = Math.max(8, spread * 2.2 + 5); cp = [gx - d * lerp(.72, .62, e), 3 + lerp(.4, 0, e), gz + Math.min(zMax, d * .55)]; look = [gx, 1.2, gz]; break }
    case 'low': { const d = Math.max(4.4, spread * 1.6 + 3.6); cp = [gx + lerp(1.2, -1, e), .55, gz + Math.min(zMax, d)]; look = [gx, H * .9, gz]; break }
    case 'over': cp = [gx + lerp(-2.5, -1.5, e), lerp(7, 5.5, e), gz + Math.min(zMax, lerp(7, 6, e))]; look = [gx, 1.1, gz]; break;
    default: { const d = Math.max(5, spread * 1.9 + 3.4); cp = [gx + lerp(2.2, 1.4, e), H * .72 + .35, gz + Math.min(zMax, lerp(d * 1.12, d, e))]; look = [gx, H * .62, gz] }
  }
  const cs = b.scene.camShift; if (cs) { cp[0] += cs[0]; look[0] += cs[0]; cp[1] += cs[1] || 0; look[1] += cs[1] || 0 }
  // Alt det vigtige skal være med, og fødderne skal stå over underteksten
  if (!['aerial', 'close', 'over'].includes(b.shot)) {
    const X = extents(b), top = b.scene.count ? .43 : .57, d = Math.max(PORTRAIT ? 4.3 : 5, (X.x1 - X.x0 + .35) / (.975 * W0 / H0), X.y1 / top) * (b.shot === 'wide' ? 1.18 : 1), cx = (X.x0 + X.x1) / 2, a = (si > 2 ? -1.4 : 1) * (b.shot === 'wide' ? lerp(-.38, -.28, e) : b.shot === 'low' ? lerp(.2, -.12, e) : lerp(.2, .1, e)), dd = d * lerp(1.05, .98, e), ly = .185 * d;
    cp = [cx + Math.sin(a) * dd, b.shot === 'low' ? .5 : ly + d * .07, gz + Math.cos(a) * dd]; look = [cx, ly, gz];
  } else if (b.shot === 'close') look[1] -= .12;
  if (drop) { // starter over tagene, falder hurtigt og bremser blødt lige foran figurerne
    const u = Math.min(1, k / .86), q = 1 - (1 - u) ** 2.3, sx = b.focus.x + (WORLD.mark && WORLD.mark.pos.z > 0 ? 22 : -9), // uden om fyrtårnet, som står foran byen
      a = Math.max(0, 1 - q);
    cp = [lerp(sx, cp[0], q), lerp(PORTRAIT ? 48 : 30, cp[1], q), lerp(PORTRAIT ? 70 : 46, cp[2], q)]; look = [look[0], lerp(3, look[1], q), lerp(-9, look[2], q)];
    if (scene.fog) { scene.fog.near = b.fog[0] + 60 * a; scene.fog.far = b.fog[1] + 140 * a }
  }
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
const bare = w => w.toLowerCase().replace(/[^a-z0-9']/g, ''), isKey = (b, w) => bare(w).length > 2 && String(b.kw || '').split(/\s+/).some(k => bare(k) === bare(w));
function wordAt(t) {
  for (const b of beats) { if (t < b.start || t >= b.start + b.dur) continue; let cur = b === beats[0] ? b.words[0] || null : null; for (const w of b.words) if (t >= b.start + w.s - .02) cur = w; if (cur && t < b.start + cur.e + .35) return { w: cur.w, key: isKey(b, cur.w), since: t - b.start - cur.s }; return cur ? { w: cur.w, key: isKey(b, cur.w), since: t - b.start - cur.s } : null }
  return null;
}
// Kærlighedsstilen: hvid tekst, to korte ord ad gangen, nøgleord i gult og navnet på den, der taler
function loveCaption(t, b) {
  const g = []; b.words.forEach((w, i) => { const l = g[g.length - 1]; if (l && l.length < 2 && !/[.,!?]["”]?$/.test(l[0].w) && (l[0].w + w.w).length < 13) l.push(w); else g.push([w]) });
  let cur = null; for (const q of g) if (t >= b.start + q[0].s - .02) cur = q; if (!cur) return;
  const S = Math.min(W, H) / 1080, size = 74 * S, since = t - b.start - cur[0].s, pop = since < .1 ? .85 + Math.max(0, since) * 1.5 : 1;
  ctx.save(); ctx.translate(W / 2, H * (W > H ? .84 : .72)); ctx.scale(pop, pop); ctx.font = `800 ${size}px Cap`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = size * .24; ctx.strokeStyle = '#120d10';
  const sp = size * .26, ws = cur.map(w => ctx.measureText(w.w).width); let x = -(ws.reduce((a, q) => a + q, 0) + sp * (ws.length - 1)) / 2; const xs = ws.map(w => { const v = x; x += w + sp; return v });
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 12 * S; ctx.shadowOffsetY = 5 * S; cur.forEach((w, i) => ctx.strokeText(w.w, xs[i], 0)); ctx.shadowColor = 'transparent'; cur.forEach((w, i) => { ctx.fillStyle = isKey(b, w.w) ? '#ffd24a' : '#ffffff'; ctx.fillText(w.w, xs[i], 0) });
  if (b.scene.who) { ctx.font = `800 ${38 * S}px Cap`; ctx.textAlign = 'center'; const n = b.scene.who.toUpperCase(), w = ctx.measureText(n).width + 34 * S; ctx.fillStyle = b.scene.whoC || '#d8435a'; ctx.strokeStyle = '#120d10'; ctx.lineWidth = 7 * S; ctx.beginPath(); ctx.roundRect(-w / 2, -size - 32 * S, w, 56 * S, 28 * S); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillText(n, 0, -size - 2 * S) }
  ctx.restore();
}
function caption(t) {
  const lb = beats.find(b => t >= b.start && t < b.start + b.dur); if (lb && lb.scene.style === 'love') return loveCaption(t, lb);
  const c = wordAt(t); if (!c) return;
  const word = c.w.replace(/^["“(]+|["”).,!?;:…]+$/g, ''), pop = c.since >= 0 && c.since < .08 ? .8 + c.since / .08 * .2 : 1; if (!word) return;
  const S0 = Math.min(W, H) / 1080; let size = Math.round((word.length > 5 ? 108 : word.length > 3 ? 94 : 82) * S0); ctx.font = `800 ${size}px Cap`; while (ctx.measureText(word).width > W * .8 && size > 40 * S0) { size -= 4; ctx.font = `800 ${size}px Cap` }
  ctx.save(); ctx.translate(W / 2, H * (W > H ? .84 : .738)); ctx.scale(pop, pop); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * .2; ctx.strokeStyle = '#141a08'; ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10 * S0; ctx.shadowOffsetX = 4 * S0; ctx.shadowOffsetY = 6 * S0; ctx.strokeText(word, 0, 0); ctx.shadowColor = 'transparent';
  ctx.fillStyle = c.key ? '#ff9a1f' : '#d9ff2b'; ctx.fillText(word, 0, 0); ctx.restore();
}

// Store tal, der tæller op
function signs(b, t) {
  const S = Math.min(W, H) / 1080; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (b.scene.count) { const n = +b.scene.count, st = countAt(b), u = (t - st) / .9; if (u < 0) return; const v = Math.round(n * (1 - (1 - Math.min(1, u)) ** 3)), p = u > 1 && u < 1.2 ? 1.25 - (u - 1) * 1.25 : 1; ctx.save(); ctx.translate(W / 2, H * .14); ctx.scale(p, p); ctx.font = `800 ${250 * S}px Cap`; ctx.lineWidth = 46 * S; ctx.strokeStyle = '#111'; const s = v.toLocaleString('en-US'); ctx.strokeText(s, 0, 0); ctx.fillStyle = '#ffd23f'; ctx.fillText(s, 0, 0); ctx.restore() }
}
const countAt = b => b.start + Math.min(b.dur * .3, Math.max(0, b.dur - 1.5));

// ---------- API ----------
let curBeat = -1; const soft = document.createElement('canvas'); soft.width = W >> 3; soft.height = H >> 3; const sctx = soft.getContext('2d');
window.SETUP = d => { beats = d.tl.map(x => ({ ...x, scene: x.scene || {} })); total = d.total; curBeat = -1; return { frames: Math.ceil(total * FPS) } };
window.FRAME = (f, q = .9) => {
  const t = f / FPS; let i = beats.findIndex(b => t >= b.start && t < b.start + b.dur); if (i < 0) i = beats.length - 1;
  if (i !== curBeat) { setupBeat(i); curBeat = i }
  const b = beats[i], k = (t - b.start) / b.dur, sc = b.scene;
  lan.intensity = 0; cast.forEach(c => actorFrame(c, b, t)); crowd.forEach(c => actorFrame(c, b, t)); updBurst(b, t); updBirds(b, t);
  propObjs.forEach(o => { if (o.userData.train) o.position.x = b.P.x + 9 - (t - b.start) * 13; if (o.userData.drive) o.position.x = b.P.x + 5 - ((t - b.start) * 4.2 % 11) });
  extras.forEach(e => { e.ch.root.position.x = e.x0 + e.dir * e.sp * (t - b.start); e.ch.root.visible = Math.abs(e.ch.root.position.x - b.focus.x) > 2.5; pose(e.ch, 'walk', t * .8, e.ph); if (e.mods.float) e.ch.root.position.y = (+e.mods.float || 1) + Math.sin(t * 2 + e.ph) * .1; if (e.ch.mane) e.ch.mane.forEach(m => m.color.setHSL(MOOD[Math.floor(e.ph)], .9, .52)); if (e.mods.frozen) e.ch.root.position.x = e.x0; if (((t + e.ph) % 3.7) < .12) e.ch.setFace('blink'); else e.ch.setFace('smile') });
  propObjs.forEach(o => o.userData.flame && o.userData.flame.forEach((f, j) => { f.scale.set(1 + Math.sin(t * 20 + j) * .12, 1 + Math.sin(t * 13 + j * 2) * .2, 1) }));
  if ((sc.props || []).includes('fire')) { spot.intensity = 25 + Math.sin(t * 17) * 6; spot.color.set(0xff9a3a) } else spot.color.set(b.dark ? 0xffa850 : 0xffd59a);
  camFor(b, k, t); camera.updateMatrixWorld();
  blinker.visible = !!sc.blink && !b.inside && !!WORLD.mark && ((t - b.start) % 2.4) < 1.5 && ((t - b.start) % .5) < .28; if (blinker.visible) blinker.position.copy(WORLD.mark.pos).add(new THREE.Vector3(0, (MARKY[sc.landmark || theme(worldOf(sc)).mark] || 14) * ((sc.landmark || theme(worldOf(sc)).mark) === 'ferris' ? 1.8 : 1.15), 2));
  if (!b.inside) WORLD.frame(t, b.P.x, FOLKFRI.includes(b.shot) ? null : b.P.x, sc.landmark === 'wave' || sc.alone, sc.still === true ? 0 : sc.still ? Math.min(t, b.start + sc.still * b.dur) : t);
  const air = !b.inside && !b.dark && { spring: 'petals', autumn: 'petals', town: 'petals', magic: 'petals' }[worldOf(sc)];
  const wx = sc.weather || (sc.set === 'snow' && (sc.props || []).length ? 'snow' : (sc.props || []).includes('rain') ? ((sc.set === 'snow' || sc.snowy) ? 'snow' : 'rain') : air || null);
  let amt = wx ? (sc.snowAmt ?? .45) : 0; if (sc.snowRamp) amt = k < sc.snowRamp ? .08 : Math.min(1, .08 + (k - sc.snowRamp) * 3);
  if (wx === 'confetti' || wx === 'coins') amt = sc.snowAmt ?? (wx === 'coins' ? .12 : .35);
  if (wx === 'bills' || wx === 'papers') amt = sc.snowAmt ?? .05;
  if (wx === 'petals') { amt = .035; const f = theme(worldOf(sc)).leaf; PETAL.forEach((c, j) => c.set(f[j % f.length])) }
  updSnow(t, b.inside && !['confetti', 'bills', 'papers'].includes(wx) ? 0 : amt, camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(6)), wx === 'rain', wx || 'snow');
  renderer.render(scene, camera);
  ctx.filter = 'saturate(1.2) contrast(1.07)'; ctx.drawImage(gl, 0, 0); ctx.filter = 'none';
  // blødt skær omkring lyse ting (lygter, vinduer, sol på hvide vægge)
  sctx.filter = 'brightness(.62) contrast(2.2) blur(5px)'; sctx.drawImage(gl, 0, 0, soft.width, soft.height); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = b.dark ? .6 : .16; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(soft, 0, 0, W, H); ctx.restore();
  if (sc.mood === 'danger') { ctx.fillStyle = 'rgba(120,0,0,.12)'; ctx.fillRect(0, 0, W, H) }
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.16)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  signs(b, t); caption(t);
  return out.toDataURL('image/jpeg', q);
};
window.CUTS = () => { const c = []; beats.forEach(b => { c.push(b.start); const w = shotsFor(b).map(q => WEIGHT[q] || 1), sum = w.reduce((a, q) => a + q, 0); let u = 0; for (let j = 0; j < w.length - 1; j++) c.push(b.start + b.dur * (u += w[j]) / sum) }); return c.slice(1) };
window.SFX = () => beats.flatMap(b => { const sc = b.scene, r = []; if (sc.count) r.push({ t: countAt(b) + .9, k: 'ding' }); if (sc.wind) r.push({ t: b.start, k: 'wind', d: b.dur });
  const l = parseCast(sc, 0); if (l.some(c => c.act === 'sneeze')) for (let x = Math.ceil((b.start - .1) / SNEEZE) * SNEEZE + SNEEZE * .28; x < b.start + b.dur; x += SNEEZE) r.push({ t: x, k: 'pop' }); if (l.some(c => c.mods.say)) r.push({ t: b.start + .08, k: 'pop' }); if (l.some(c => c.mods.frozen)) r.push({ t: b.start + .45, k: 'stop' }); return r });
window.READY = document.fonts.load('800 100px Cap').then(() => true);
