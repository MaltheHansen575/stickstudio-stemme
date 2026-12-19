// Stickstudio AI-stemme: kører helt i browseren (ingen konto, ingen nøgle).
// Kokoro-82M (Apache-2.0) til engelsk og spansk, Piper (CC0-stemmer) til dansk og tysk.
// eSpeak NG (via piper_phonemize) laver tekst om til lyde (fonemer).
importScripts('ort.wasm.min.js', 'piper_phonemize.js');
const BASE = new URL('./', self.location.href).href;
ort.env.wasm.wasmPaths = BASE;
ort.env.wasm.numThreads = 1;

const sessions = {}, blobs = {}, jsons = {};
let PH = null, phOut = [], vocab = null;

async function getPH(post) {
  if (PH) return PH;
  const data = await getBytes('piper_phonemize.data', 0, n => post({ type: 'load', loaded: n, total: 18077249 }));
  PH = await createPiperPhonemize({
    getPreloadedPackage: () => data.buffer,
    print: x => { try { phOut.push(JSON.parse(x)) } catch (e) {} },
    printErr: () => {},
    locateFile: f => BASE + f
  });
  return PH;
}
function phonemes(lang, text) {
  phOut = [];
  PH.callMain(['-l', lang, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
  return phOut.map(j => j.phonemes || []);
}
async function getJSON(name) {
  if (!jsons[name]) jsons[name] = await (await fetch(BASE + name)).json();
  return jsons[name];
}
async function getBytes(name, parts, onProg) {
  const r = await fetch(BASE + name);
  if (!r.ok) throw new Error('fetch ' + r.status + ' ' + name);
  const rd = r.body.getReader(), ch = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    ch.push(value); loaded += value.length; onProg(loaded);
  }
  const all = new Uint8Array(loaded);
  let o = 0; for (const b of ch) { all.set(b, o); o += b.length }
  return all;
}
async function getSession(v, post) {
  if (sessions[v.model]) return sessions[v.model];
  post({ type: 'load', loaded: 0, total: v.size });
  const bytes = await getBytes(v.model, v.parts, n => post({ type: 'load', loaded: n, total: v.size }));
  sessions[v.model] = await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] });
  return sessions[v.model];
}
async function getStyle(file) {
  if (!blobs[file]) blobs[file] = new Float32Array((await getBytes(file, 0, () => {})).buffer);
  return blobs[file];
}
function i64(a) { return BigInt64Array.from(a, x => BigInt(x)) }

async function kokoro(v, s, text, speed) {
  if (!vocab) vocab = await getJSON('vocab.json');
  const style = await getStyle(v.style);
  const out = [];
  for (const sent of phonemes(v.lang, text)) {
    let ph = sent.join('').replace(/ʲ/g, 'j').replace(/r/g, 'ɹ').replace(/x/g, 'k').replace(/ɬ/g, 'l');
    if (!v.lang.startsWith('en')) ph = sent.join('');
    let ids = [...ph].map(c => vocab[c]).filter(x => x !== undefined);
    // Kokoro kan højst 510 tegn ad gangen
    while (ids.length) {
      const part = ids.slice(0, 500); ids = ids.slice(500);
      const n = part.length, st = style.slice(256 * Math.min(n, 509), 256 * Math.min(n, 509) + 256);
      const r = await s.run({
        tokens: new ort.Tensor('int64', i64([0, ...part, 0]), [1, n + 2]),
        style: new ort.Tensor('float32', st, [1, 256]),
        speed: new ort.Tensor('float32', [speed], [1])
      });
      out.push(r.audio.data);
    }
  }
  return { a: join(out, 24000 * 0.12), sr: 24000 };
}
async function piper(v, s, text, speed) {
  const cfg = await getJSON(v.cfg), map = cfg.phoneme_id_map, inf = cfg.inference, out = [];
  for (const sent of phonemes(cfg.espeak.voice, text)) {
    const ids = [...map['^'], ...map['_']];
    for (const c of sent) if (map[c]) ids.push(...map[c], ...map['_']);
    ids.push(...map['$']);
    if (ids.length < 4) continue;
    const r = await s.run({
      input: new ort.Tensor('int64', i64(ids), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', i64([ids.length]), [1]),
      scales: new ort.Tensor('float32', [inf.noise_scale, inf.length_scale / speed, inf.noise_w], [3])
    });
    out.push(r[s.outputNames[0]].data);
  }
  const sr = cfg.audio.sample_rate;
  return { a: join(out, sr * 0.12), sr };
}
function join(parts, gap) {
  gap = Math.round(gap);
  const len = parts.reduce((s, p) => s + p.length, 0) + gap * Math.max(0, parts.length - 1);
  const a = new Float32Array(len); let o = 0;
  parts.forEach((p, i) => { a.set(p, o); o += p.length + (i < parts.length - 1 ? gap : 0) });
  return a;
}

self.onmessage = async e => {
  const { id, voice: v, texts, speed } = e.data;
  const post = m => self.postMessage(Object.assign({ id }, m));
  try {
    await getPH(post);
    const s = await getSession(v, post);
    const res = [];
    for (let i = 0; i < texts.length; i++) {
      post({ type: 'gen', i, n: texts.length });
      const t = String(texts[i] || '').trim();
      res.push(t ? await (v.engine === 'k' ? kokoro(v, s, t, speed || 1) : piper(v, s, t, speed || 1)) : { a: new Float32Array(0), sr: 24000 });
    }
    self.postMessage({ id, type: 'done', res }, res.map(r => r.a.buffer));
  } catch (err) {
    post({ type: 'error', msg: String(err && err.message || err) });
  }
};
