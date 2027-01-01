// Alt det, der gør byens regel SYNLIG: ting i hånden, rekvisitter, navngivne personer og effekter på figurer.
// Listerne herunder er også facit for auto/manus.cjs, som tjekker et manus, før det lægges i kø.

// Faste personer, så Kevin, Linda og de andre ser ens ud i hver video. base = kropstype.
export const PEOPLE = {
  kevin: { base: 'kid', skin: '#f2c9a8', shirt: '#ff8a1c', pants: '#34495e', hairC: '#e2b65a', long: false },
  linda: { base: 'adult', skin: '#ffd9b8', shirt: '#e84393', pants: '#5d4037', hairC: '#a0522d', long: true },
  grandma: { base: 'old', s: .74, skin: '#ffd9b8', shirt: '#9b7bb5', pants: '#5d5d6b', hairC: '#e8e8e8', glasses: true, long: true },
  edna: { base: 'old', skin: '#8d5524', shirt: '#1fa39a', pants: '#3a3a4a', hairC: '#c9a7e8', glasses: true, long: true },
  grandpa: { base: 'old', skin: '#e8b48c', shirt: '#6d8b3a', pants: '#5d4037', hairC: '#e8e8e8', glasses: true, long: false },
  teacher: { base: 'adult', skin: '#c68642', shirt: '#8e44ad', pants: '#2c3e50', hairC: '#1b1b1b', glasses: true, long: true },
  baker: { base: 'adult', skin: '#f2c9a8', shirt: '#ffffff', pants: '#7b4a2f', hairC: '#5a3a22', long: false, chef: true },
  mailman: { base: 'adult', skin: '#8d5524', shirt: '#5aa9e6', pants: '#1f3a5f', hairC: '#1b1b1b', long: false, cap: '#1f3a5f' },
  guard: { base: 'adult', skin: '#e8b48c', shirt: '#c6f432', pants: '#2b2b3a', hairC: '#2b1d14', long: false, cap: '#ff7a1a' },
  girl: { base: 'kid', skin: '#f2c9a8', shirt: '#ffc928', pants: '#3f7d8c', hairC: '#b5452c', long: true },
  // Kevin og Linda som zombier, så man kan kende dem
  zkevin: { base: 'zombie', shirt: '#c9731f', pants: '#34495e', hairC: '#b79a4e', long: false, torn: false },
  zlinda: { base: 'zombie', shirt: '#a83a70', pants: '#5d4037', hairC: '#7a4426', long: true, torn: false },
  giant: { base: 'adult', skin: '#f2c9a8', shirt: '#3a7bd5', pants: '#5d4037', hairC: '#c8641e', long: true },
  // Kærlighedshistorierne: voksne hovedpersoner
  theo: { base: 'adult', skin: '#c68642', shirt: '#2f7d78', pants: '#3b3f55', hairC: '#2b1a12', long: false, inner: '#f6ead2', stripe: '#f6ead2', shoe: '#f2f2f2' },
  clara: { base: 'adult', skin: '#e8b48c', shirt: '#d8435a', pants: '#39406b', hairC: '#8a3b1e', long: true, inner: '#fff3e0', stripe: '#fff3e0', shoe: '#fff3e0', lash: true },
  driver: { base: 'adult', skin: '#c68642', shirt: '#2e6b8a', pants: '#1b1b1b', hairC: '#1b1b1b', long: false, cap: '#1b1b1b' },
};
export const KINDS = ['hero', 'kid', 'adult', 'mom', 'dad', 'old', 'clown', 'doctor', 'mayor', 'zombie', 'dog', 'biscuit', ...Object.keys(PEOPLE)];
export const ACTS = ['stand', 'walk', 'run', 'talk', 'point', 'laugh', 'cheer', 'panic', 'sit', 'sad', 'think', 'look', 'hide', 'fall', 'sleep', 'reach', 'carry', 'sneeze'];
export const MODS = ['float', 'upside', 'wall', 'glass', 'hair', 'frozen', 'mirror', 'sneeze', 'hold', 'say', 'tether', 'blow', 'at', 'face', 'scale', 'turn', 'free', 'pack', 'emo', 'bighair', 'cape', 'ladder', 'bald', 'lit', 'sign', 'frosting'];
// Ansigter til face= og scenens "face"
export const FACES = ['smile', 'laugh', 'sad', 'shock', 'neutral', 'scared', 'angry', 'smug', 'cry', 'talk', 'blink'];
export const HOLDS = ['letter', 'bread', 'duster', 'rake', 'coin', 'bill', 'can', 'umbrella', 'donut', 'chalk', 'scissors', 'goldscissors', 'ball', 'suit', 'candle', 'basket', 'moneybasket', 'present', 'presents', 'cake', 'puppy', 'book', 'bag', 'soup', 'lantern'];
export const BIG = ['basket', 'moneybasket', 'present', 'presents', 'cake', 'puppy', 'book', 'bag', 'soup', 'suit'];
export const PROPS = ['fire', 'box', 'cans', 'tree', 'person', 'zombie', 'dog', 'rain', 'fence', 'podium', 'drivecar', 'laundry', 'chimney', 'suitstick', 'swing', 'moneytree', 'moneybush', 'dimes', 'deadtree', 'vegplot', 'crates', 'finish', 'breadair', 'table', 'cake', 'hoop', 'presents', 'porch', 'puddle', 'bunting', 'bench', 'bike', 'tower', 'lever', 'ladder', 'hole', 'pot', 'moon', 'barberpole', 'hairpile', 'station', 'train', 'trainwin'];
export const WEATHER = ['snow', 'rain', 'confetti', 'coins', 'bills', 'papers'];

// "kevin:cheer+float=2+hold=ball" -> { kind, act, mods }
export function parseActor(s) {
  const [head, ...rest] = String(s).split('+'), [kind, act] = head.split(':'), mods = {};
  rest.forEach(r => { const i = r.indexOf('='); if (i < 0) mods[r] = true; else mods[r.slice(0, i)] = r.slice(i + 1) });
  return { kind, act: act || null, mods };
}
export const parseMods = s => parseActor('x+' + (s || '')).mods;

export function makeKit(THREE, box, mat, at) {
  const G = (...m) => { const g = new THREE.Group(); m.forEach(x => g.add(x)); return g };
  const cyl = (r1, r2, h, c, n = 14) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), mat(c)); m.castShadow = m.receiveShadow = true; return m };
  const ball = (r, c, o) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(c, { flatShading: true, ...o })); m.castShadow = true; return m };
  const GREEN = '#58b368', bill = () => G(box(.5, .26, .03, GREEN, 0), at(box(.16, .16, .04, '#dff5e1', .02), 0, 0, 0));
  const veg = () => G(at(ball(.17, '#e74c3c'), -.25, 0, .05), at(ball(.17, '#e74c3c'), .05, .05, .12), at(ball(.16, '#c9975b'), .3, 0, 0), at(box(.1, .4, .1, '#4fb35a', .03), -.05, .12, -.12), at(ball(.16, '#ff8a1c'), .12, .12, -.1));
  const present = (c, r, s = .6) => G(box(s, s * .8, s, c, .03), box(s * 1.02, s * .82, s * .18, r, 0), box(s * .18, s * .82, s * 1.02, r, 0), at(box(s * .4, s * .16, s * .2, r, .03), 0, s * .46, 0));
  const cake = (s = 1) => G(at(cyl(.42 * s, .42 * s, .3 * s, '#fff1e0'), 0, .15 * s, 0), at(cyl(.43 * s, .43 * s, .08 * s, '#ff6fa5'), 0, .32 * s, 0), ...[-.2, 0, .2].flatMap(x => [at(box(.05 * s, .24 * s, .05 * s, '#3a7bd5', 0), x * s, .48 * s, 0), at(flame(.07 * s), x * s, .66 * s, 0)]));
  const flame = r => new THREE.Mesh(new THREE.ConeGeometry(r, r * 2.6, 7), new THREE.MeshBasicMaterial({ color: 0xffb01c }));
  const loaf = () => G(box(.55, .24, .28, '#d99a4e', .1), at(box(.06, .05, .24, '#f6d9a6', .02), -.12, .12, 0), at(box(.06, .05, .24, '#f6d9a6', .02), .1, .12, 0));

  // lit(k): 0 = slukket, 1 = tændt
  const glowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,236,170,.95)'); r.addColorStop(.3, 'rgba(255,180,80,.4)'); r.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) };
  const lantern = () => { const glass = new THREE.Mesh(new THREE.BoxGeometry(.25, .32, .25), new THREE.MeshStandardMaterial({ color: '#6d7682', emissive: '#ffae3c', emissiveIntensity: 0, roughness: .3 })), glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })), d = '#2a2d36';
    const g = G(at(glass, 0, -.36, 0), at(box(.34, .07, .34, d, .02), 0, -.55, 0), at(box(.34, .07, .34, d, .02), 0, -.17, 0), at(box(.16, .08, .16, d, .02), 0, -.1, 0), at(box(.04, .14, .04, d, 0), 0, 0, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => at(box(.035, .34, .035, d, 0), x * .14, -.36, z * .14)), at(glow, 0, -.36, .2)); glow.scale.setScalar(2.1);
    g.userData.lit = k => { glass.material.emissiveIntensity = 2.4 * k; glass.material.color.set(k > .3 ? '#fff0c0' : '#6d7682'); glow.material.opacity = k; glow.visible = k > .01 }; g.userData.lit(0); return g };
  // togvogn: vinduerne lyser
  const WIN = () => new THREE.MeshBasicMaterial({ color: '#ffdf9a' });
  const car = () => { const g = G(at(box(10.4, 2.5, 2.2, '#a5283a', .1), 0, 1.85, 0), at(box(10.42, .34, 2.24, '#f6e2b8', .02), 0, 1.15, 0), at(box(10.2, .3, 2, '#3a3038', .1), 0, 3.2, 0), at(box(10, .4, 1.8, '#25222b', 0), 0, .45, 0)); for (let k = 0; k < 6; k++) g.add(at(box(1.15, 1, .05, '#f6e2b8', .02), -4.1 + k * 1.64, 2.2, 1.1), at(new THREE.Mesh(new THREE.PlaneGeometry(.95, .8), WIN()), -4.1 + k * 1.64, 2.2, 1.14)); [-3.8, -2.7, 2.7, 3.8].forEach(x => { const w = cyl(.36, .36, .14, '#4a4a55'); w.rotation.x = Math.PI / 2; g.add(at(w, x, .38, 1)) }); return g };

  const holds = {
    lantern,
    letter: () => G(box(.5, .34, .03, '#ffffff', .01), at(box(.09, .11, .04, '#e74c3c', .01), .16, .08, 0)),
    bread: loaf, bill, candle: () => G(box(.1, .4, .1, '#fff', .02), at(flame(.09), 0, .32, 0)),
    duster: () => G(at(box(.05, .7, .05, '#7b4a2f', 0), 0, .25, 0), at(ball(.22, '#ff6fa5'), 0, .65, 0)),
    rake: () => G(at(box(.06, 1.8, .06, '#a0703c', 0), 0, 0, 0), at(box(.6, .06, .08, '#777', 0), 0, -.9, 0), ...[-.25, -.12, 0, .12, .25].map(x => at(box(.04, .2, .04, '#777', 0), x, -1, 0))),
    coin: () => { const c = cyl(.2, .2, .05, '#ffc928', 20); c.rotation.x = Math.PI / 2; return G(c) },
    can: () => G(cyl(.2, .24, .4, '#3a7bd5'), at(box(.4, .06, .06, '#3a7bd5', 0), .3, .1, 0), at(box(.06, .3, .06, '#2c3e50', 0), -.28, .05, 0)),
    umbrella: () => G(at(box(.05, 1.2, .05, '#333', 0), 0, .4, 0), at(cyl(.02, .75, .35, '#e74c3c', 8), 0, 1.05, 0)),
    donut: () => { const d = new THREE.Mesh(new THREE.TorusGeometry(.2, .1, 10, 20), mat('#ff6fa5')); return G(d) },
    chalk: () => box(.07, .28, .07, '#ffffff', .01),
    scissors: () => G(box(.07, .5, .04, '#cfd6dd', 0), at(box(.3, .12, .06, '#e74c3c', .03), 0, -.25, 0)),
    goldscissors: () => G(box(.11, .6, .05, '#ffc928', 0), at(box(.11, .55, .05, '#ffd94a', 0), .1, .02, 0), at(box(.36, .15, .08, '#ffc928', .03), .04, -.3, 0)),
    ball: () => new THREE.Mesh(new THREE.SphereGeometry(.24, 18, 14), mat('#e67e22')),
    suit: () => G(box(.9, .95, .3, '#2c3e50', .05), at(box(.2, .5, .32, '#ffffff', .02), 0, .2, 0), at(box(.08, .4, .34, '#e74c3c', .02), 0, .15, 0)),
    basket: () => G(box(.95, .4, .6, '#b9834a', .05), at(veg(), 0, .28, 0)),
    moneybasket: () => G(box(.95, .4, .6, '#b9834a', .05), ...[-.25, 0, .25].map((x, i) => { const b = at(bill(), x, .32, 0); b.rotation.set(-.6, i, .4 * i - .4); return b })),
    present: () => present('#e74c3c', '#ffd23f', .75), presents: () => G(present('#e74c3c', '#ffd23f', .7), at(present('#3a7bd5', '#ffffff', .55), 0, .52, 0), at(present('#27ae60', '#ff6fa5', .42), .02, .92, 0)),
    cake: () => cake(1.1), puppy: () => G(box(.6, .34, .34, '#c8874a', .08), at(box(.34, .34, .34, '#c8874a', .08), .3, .28, .06), at(box(.1, .2, .08, '#5a3a22', .02), .18, .42, .1), at(box(.1, .2, .08, '#5a3a22', .02), .42, .42, .1), at(box(.12, .08, .08, '#222', .02), .3, .26, .26)),
    book: () => box(.6, .45, .1, '#8e44ad', .02), bag: () => G(box(.6, .7, .4, '#d9b38c', .03), ...[0, 1, 2, 3, 4].map(i => at(box(.13, .13, .13, ['#ff4d6d', '#ffd23f', '#3ec1d3', '#7bd389', '#b388ff'][i], 0), (i - 2) * .11, .4, (i % 2) * .12))),
    soup: () => G(cyl(.36, .22, .24, '#ffffff'), at(cyl(.32, .32, .03, '#e67e22'), 0, .11, 0)),
  };

  // Rekvisitter: [gruppe, standardplads x, z, halv bredde der skal med i billedet]
  const moneytree = dead => { const lc = dead ? '#8a8f86' : '#3f9e4d', g = G(at(box(.35, 1.8, .35, '#7b4a2f', .05), 0, .9, 0), at(ball(1.15, lc), 0, 2.5, 0));
    for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 1 - (i / 21) * 1.7, r = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y))) * 1.18 + .05, b = dead ? box(.5, .26, .03, '#6f7468', 0) : bill(); b.scale.setScalar(1.05); b.position.set(Math.cos(a) * r, 2.5 + y * 1.1, Math.sin(a) * r); b.rotation.set(.3 * Math.sin(i), -a + Math.PI / 2, .5 * Math.cos(i * 3)); g.add(b) } return g };
  const props = {
    station: () => { const g = G(at(box(70, .06, 2.6, '#7d6f62', 0), 0, .03, -3.2)); [-.7, .7].forEach(z => g.add(at(box(70, .12, .1, '#b9c0c9', 0), 0, .16, -3.2 + z))); for (let k = -34; k < 35; k++) g.add(at(box(.3, .08, 2.1, '#5a3f2b', 0), k, .09, -3.2)); g.add(at(box(16, .07, .22, '#ffd23f', 0), 0, .05, -1.35));
      [-4.6, 5].forEach(x => { const l = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffe3a0' })); g.add(at(box(.14, 3.4, .14, '#2a2d36', .02), x, 1.7, -1.1), at(l, x, 3.5, -1.1)) }); return [g, 0, 0, 0] },
    train: () => { const g = G(); for (let k = 0; k < 4; k++) g.add(at(car(), k * 10.9, 0, 0)); g.userData.train = true; return [g, 30, -3.2, 0] },
    // siden af en vogn set tæt på: personen står bag vinduet
    trainwin: () => { const r = '#a5283a', cr = '#f6e2b8', g = G(at(box(14, .95, .2, r, .02), 0, .45, 0), at(box(14, .16, .24, cr, .02), 0, .82, 0), at(box(14, 1.7, .2, r, .02), 0, 3.75, 0)); [-2.9, 0, 2.9].forEach(x => g.add(at(box(.9, 2.1, .2, r, .02), x - 1.45, 1.95, 0), at(box(.1, 2, .26, cr, .02), x - .98, 1.93, 0), at(box(.1, 2, .26, cr, .02), x + .98, 1.93, 0), at(box(2.06, .1, .26, cr, .02), x, 2.88, 0), at(box(2.06, .1, .26, cr, .02), x, .95, 0))); g.add(at(box(.9, 2.1, .2, r, .02), 4.35, 1.95, 0), at(box(14, 4.6, .1, '#e9c98f', 0), 0, 2.3, -2.5)); [-2.9, 0, 2.9].forEach(x => g.add(at(box(1.7, 1.5, .3, '#3f6f8f', .1), x, 1.1, -2.2), at(new THREE.Mesh(new THREE.BoxGeometry(1.5, .1, .2), WIN()), x, 3.3, -2.3))); return [g, 0, 1.15, 1.3] },
    fence: () => [G(...[-1.2, -.8, -.4, 0, .4, .8, 1.2].map(x => at(box(.16, .9, .08, '#ffffff', .02), x, .45, 0)), at(box(2.7, .1, .06, '#ffffff', 0), 0, .65, -.05), at(box(2.7, .1, .06, '#ffffff', 0), 0, .3, -.05)), 0, -.9, 1.2],
    lever: () => { const h = new THREE.Group(); h.add(at(box(.1, 1, .1, '#3a3f4a', .02), 0, .5, 0), at(ball(.17, '#e3311b'), 0, 1.05, 0)); h.position.y = .5; h.rotation.z = -.5; return [G(at(box(.95, .5, .7, '#5a6a8a', .05), 0, .25, 0), at(box(1.05, .1, .8, '#ffd23f', .02), 0, .5, 0), h), 1.1, .4, .6] },
    ladder: () => { const g = G(); [-1, 1].forEach(q => g.add(at(box(.1, 30, .1, '#a9713c', .02), q * .38, 15, 0))); for (let k = 0; k < 60; k++) g.add(at(box(.8, .08, .1, '#c98f48', .02), 0, .3 + k * .5, 0)); return [g, 1.4, -.8, .5] },
    hole: () => [G(at(cyl(1.15, 1.15, .06, '#6b5136', 26), 0, .05, 0), at(cyl(.95, .95, .06, '#050507', 26), 0, .08, 0)), 0, .4, 1.2],
    pot: () => [G(at(cyl(.8, .68, .8, '#c0392b', 22), 0, .42, 0), at(cyl(.86, .86, .1, '#e8e2d6', 22), 0, .84, 0), at(cyl(.72, .72, .05, '#e67e22', 22), 0, .9, 0), ...[-1, 1].map(q => at(box(.26, .12, .3, '#7d2419', .03), q * .9, .6, 0))), 0, .4, .9],
    moon: () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.62, 26, 20), new THREE.MeshBasicMaterial({ color: '#fff3b8' })); return [G(at(m, 0, .66, 0), ...[[.2, .85, .54, .13], [-.22, .6, .55, .1], [.1, .42, .54, .08]].map(([x, y, z, r]) => at(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), new THREE.MeshBasicMaterial({ color: '#e6d48a' })), x, y, z))), 1.1, .4, .7] },
    barberpole: () => { const g = G(at(cyl(.3, .3, 2.6, '#ffffff'), 0, 1.5, 0), at(cyl(.4, .4, .2, '#8a93a0'), 0, .15, 0), at(ball(.36, '#8a93a0'), 0, 2.95, 0)); for (let i = 0; i < 5; i++) { const r = at(cyl(.32, .32, .2, i % 2 ? '#2f6fe0' : '#e3311b'), 0, .5 + i * .5, 0); r.rotation.z = .25; g.add(r) } return [g, -2.2, .5, .5] },
    hairpile: () => { const g = G(); for (let i = 0; i < 70; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / 70), l = box(.8, .22, .3, i % 3 ? '#c8641e' : '#e07b2c', .08); l.position.set(Math.cos(a) * q * 2.2, .15 + (1 - q) * 1.3, Math.sin(a) * q * 1.1); l.rotation.set(Math.sin(i), a, Math.cos(i * 3) * .6); g.add(l) } return [g, 0, 1.2, 2.2] },
    podium: () => [G(at(box(1.1, 1.05, .5, '#8b5a2b', .04), 0, .52, 0), at(box(1.25, .1, .65, '#a9713c', .02), 0, 1.08, 0), at(ball(.22, '#ffd23f'), 0, .6, .22)), 0, .95, .6],
    drivecar: () => { const c = G(at(box(3.2, .7, 1.5, '#f1c40f', .12), 0, .6, 0), at(box(1.7, .6, 1.35, '#f1c40f', .12), -.1, 1.2, 0), at(box(1.5, .42, 1.4, '#9fd3ff', .05), -.1, 1.22, 0)); [[-1, .75], [1, .75], [-1, -.75], [1, -.75]].forEach(([x, z]) => { const w = cyl(.32, .32, .22, '#1b1b1b'); w.rotation.x = Math.PI / 2; c.add(at(w, x, .32, z)) }); c.userData.drive = true; return [c, 0, 0, 0] },
    laundry: () => [G(at(box(.1, 3, .1, '#7b4a2f', 0), -2.4, 1.5, 0), at(box(.1, 3, .1, '#7b4a2f', 0), 2.4, 1.5, 0), at(box(4.8, .03, .03, '#eee', 0), 0, 2.85, 0), ...['#e74c3c', '#ffffff', '#3a7bd5', '#ffd23f', '#ff6fa5'].map((c, i) => at(box(.65, .75, .05, c, .03), (i - 2) * .85, 2.45, 0))), 0, -.8, 1.4],
    chimney: () => [G(at(box(1.2, 4.6, 1.2, '#a5533d', .03), 0, 2.3, 0), at(box(1.4, .3, 1.4, '#7d3a2a', .03), 0, 4.6, 0)), 2, -1.4, .6],
    suitstick: () => { const s = holds.suit(); s.position.y = 1.55; return [G(at(box(.08, 2.2, .08, '#a0703c', 0), 0, 1.1, 0), s, at(box(.72, .05, .72, '#111', 0), 0, 2.25, 0), at(box(.46, .45, .46, '#111', .03), 0, 2.5, 0)), 0, 0, .6] },
    swing: () => [G(...[-1, 1].map(x => at(box(.12, 3, .12, '#e74c3c', 0), x, 1.5, 0)), at(box(2.2, .12, .12, '#e74c3c', 0), 0, 3, 0), at(box(.04, 2.3, .04, '#999', 0), -.55, 1.85, 0), at(box(.04, 2.3, .04, '#999', 0), .55, 1.85, 0), at(box(1.2, .08, .45, '#7b4a2f', 0), 0, .72, 0)), 0, -.1, 1.1],
    moneytree: () => [moneytree(false), 1.7, -.9, 1.1], deadtree: () => [moneytree(true), 1.7, -.9, 1.1],
    moneybush: () => { const g = G(at(box(2.4, 1, .8, '#3f9e4d', .15), 0, .5, 0)); for (let i = 0; i < 14; i++) { const b = bill(); b.position.set(-1.05 + (i % 7) * .35, .3 + Math.floor(i / 7) * .45, .44); b.rotation.set(-.2, 0, ((i * 37) % 10 - 5) * .1); g.add(b) } return [g, 0, -.9, 1.2] },
    dimes: () => { const g = G(); for (let i = 0; i < 18; i++) { const x = -1.9 + (i % 6) * .75 + (i % 2) * .2, z = .2 + Math.floor(i / 6) * .5, c = cyl(.17, .17, .04, i % 3 ? '#dfe6ec' : '#ffc928', 18); c.rotation.x = Math.PI / 2; g.add(at(box(.04, .45, .04, '#2f8a46', 0), x, .22, z), at(c, x, .55, z)) } return [g, 0, .5, 1.6] },
    vegplot: () => { const g = G(at(box(3.4, .18, 1.4, '#5d3a1f', .03), 0, .09, 0)); for (let i = 0; i < 10; i++) { const x = -1.4 + (i % 5) * .7, z = i < 5 ? -.3 : .35; g.add(at(box(.08, .55, .08, '#2f8a46', 0), x, .4, z), at(ball(.24, '#4fb35a'), x, .62, z), at(ball(.13, '#e74c3c'), x + .14, .58, z + .18)) } return [g, 0, .9, 1.5] },
    crates: () => { const c = () => G(at(box(.95, .5, .7, '#b9834a', .04), 0, .25, 0), at(veg(), 0, .55, 0)); return [G(at(c(), -1.5, 0, 0), at(c(), 1.5, 0, 0), at(c(), 1.5, .62, -.1), at(c(), -1.5, .62, -.1)), 0, .3, 1.9] },
    finish: () => { const g = G(...[-1.9, 1.9].map(x => at(box(.14, 3.4, .14, '#e74c3c', 0), x, 1.7, 0))); for (let i = 0; i < 16; i++) g.add(at(box(.475, .3, .06, (i + (i / 8 | 0)) % 2 ? '#111111' : '#ffffff', 0), -1.66 + (i % 8) * .475, 3 + (i / 8 | 0) * .3, 0)); return [g, 0, -.7, 1.9] },
    breadair: () => [G(...[[-.8, 2.7], [.1, 3], [.95, 2.6], [.6, 1.9], [-1.1, 1.8]].map(([x, y], i) => { const l = at(loaf(), x, y, .3); l.rotation.z = i * .7; return l })), 0, .2, 1.2],
    table: () => [G(at(box(2, .1, .9, '#c49a6c', .02), 0, .95, 0), ...[[-.85, -.35], [.85, -.35], [-.85, .35], [.85, .35]].map(([x, z]) => at(box(.1, .9, .1, '#7b4a2f', 0), x, .45, z))), 0, .95, 1],
    cake: () => [G(at(box(1.2, .8, .8, '#ffffff', .04), 0, .4, 0), at(cake(1.3), 0, .8, 0)), -1.4, .7, .6],
    hoop: () => { const r = new THREE.Mesh(new THREE.TorusGeometry(.36, .04, 8, 20), mat('#e74c3c')); r.rotation.x = Math.PI / 2; return [G(at(box(.14, 3.4, .14, '#555', 0), 0, 1.7, -.2), at(box(1.5, 1, .08, '#ffffff', .02), 0, 3.4, 0), at(box(.55, .4, .1, '#e74c3c', 0), 0, 3.3, .01), at(r, 0, 3, .42)), 1.6, -.9, .8] },
    presents: () => { const g = G(), C = [['#e74c3c', '#ffd23f'], ['#3a7bd5', '#ffffff'], ['#27ae60', '#ff6fa5'], ['#8e44ad', '#ffd23f'], ['#ff8a1c', '#ffffff']]; let k = 0; [[7, 0], [6, .58], [4, 1.16], [2, 1.74]].forEach(([n, y]) => { for (let i = 0; i < n; i++) { const c = C[k++ % 5]; g.add(at(present(c[0], c[1], .7), (i - (n - 1) / 2) * .76, y + .28, (k % 3) * .06)) } }); return [g, 0, -1.2, 1.7] },
    porch: () => [G(at(box(3.4, .2, 1.4, '#a9713c', .02), 0, 1.15, 0), at(box(3.4, .9, .1, '#3a2413', 0), 0, .6, -.65), ...[-1.6, 1.6].map(x => at(box(.18, 1.1, .18, '#ffffff', 0), x, .55, .6))), 0, -.4, 1.5],
    puddle: () => [G(at(cyl(2.3, 2.3, .05, '#5fb8f0', 28), 0, .05, 0)), 0, .8, 1.6],
    bunting: () => { const g = G(); for (let i = 0; i < 13; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(.24, .5, 3), mat(['#ff4d6d', '#ffd23f', '#3ec1d3', '#7bd389', '#b388ff'][i % 5])); m.rotation.x = Math.PI; m.scale.z = .2; g.add(at(m, (i - 6) * .55, 4.1 - .5 * Math.cos((i - 6) / 6 * 1.5), 0)) } return [g, 0, -1.6, 0] },
    bench: () => [G(at(box(2.2, .12, .6, '#a9713c', .02), 0, .7, 0), at(box(2.2, .5, .1, '#a9713c', .02), 0, 1.1, -.3), ...[-.9, 1 - .1].map(x => at(box(.12, .7, .5, '#444', 0), x, .35, 0))), 0, -.2, 1],
    bike: () => { const w = x => { const m = new THREE.Mesh(new THREE.TorusGeometry(.42, .06, 8, 22), mat('#1b1b1b')); return at(m, x, .45, 0) }, bar = (l, x, y, r) => { const b = at(box(l, .09, .09, '#e74c3c', .02), x, y, 0); b.rotation.z = r; return b }; return [G(w(-.75), w(.75), bar(1.1, -.2, .72, .55), bar(1.1, .3, .72, -.75), bar(1, .05, 1.05, 0), at(box(.4, .08, .2, '#222', .03), -.45, 1.15, 0), at(box(.08, .08, .7, '#222', 0), .6, 1.2, 0)), -1.3, .5, 1.1] },
    tower: () => [G(at(box(1.8, 9, 1.8, '#d8c3a5', .03), 0, 4.5, 0), ...[1.5, 3.8, 6.1].map(y => at(box(.7, .9, .1, '#9fd3ff', .02), 0, y, .92))), 0, -1.6, .9],
  };
  return { holds, props, G, bill };
}
