// Laver stemme + ord-tider til et manus med stemme-siden. Brug: node auto/tts.cjs manus.json udmappe [maxBeats]  (siden skal køre på :8765)
// Lange manus laves i bidder på 18 beats med en frisk side for hver bid, så stemmemotoren ikke løber tør for hukommelse.
const { chromium } = require('playwright'); const fs = require('fs'), zlib = require('zlib');
const [,, file, out, max] = process.argv; const d = JSON.parse(fs.readFileSync(file, 'utf8'));
if (max) d.b = d.b.slice(0, +max);
// Byens regel og skiltet i første billede følger med scenerne videre til town3d
// Hver video har sin egen verden (world.cjs)
const worldOf = require('./world.cjs'), worlds = d.b.map(x => worldOf(d, x));
d.b.forEach((x, i) => { x[3] = { world: worlds[i], ...(d.landmark ? { landmark: d.landmark } : {}), ...(d.rule ? { rule: d.rule } : {}), ...(i === 0 && d.hook ? { hook: d.hook } : {}), ...(i === 0 && d.cast ? { cast: d.cast } : {}), ...(x[3] || {}) } });
const rate = Math.max(.5, Math.min(2, +d.rate || 1));
const CH = 18;
async function chunk(browser, bb) {
  const hash = zlib.deflateRawSync(Buffer.from(JSON.stringify({ v: d.v, l: d.l, st: d.st, sg: d.sg, ti: d.ti, b: bb })), { level: 9 }).toString('base64url');
  const p = await browser.newPage();
  await p.goto('http://localhost:8765/stemme.html#p=' + hash); await p.waitForSelector('#make');
  const r = await p.evaluate(async ([v, bb, rate, speed]) => {
    const beats = bb.map(x => ({ say: x[0], onscreen: x[1], day: x[2], scene: x[3] })); const res = []; for (const id of new Set(beats.map(b => b.scene.voice || v))) { const ix = beats.map((b, i) => i).filter(i => (beats[i].scene.voice || v) === id); (await AI.say(id, ix.map(i => beats[i].say), speed, () => {})).forEach((r, k) => { res[ix[k]] = r }) } // scene.voice = en anden stemme i den scene
     const t = VM.voiceTrack(res, beats);
    if (rate !== 1) {
      const n = Math.floor(t.pcm.length / rate), pcm = new Float32Array(n);
      for (let j = 0; j < n; j++) { const x = j * rate, a = Math.floor(x), f = x - a; pcm[j] = t.pcm[a] * (1 - f) + (t.pcm[a + 1] || 0) * f }
      t.pcm = pcm; t.total /= rate;
      t.tl.forEach(x => { x.start /= rate; x.voiceAt /= rate; x.sp /= rate; x.dur /= rate; x.words.forEach(w => { w.s /= rate; w.e /= rate }) });
    }
    const i16 = new Int16Array(t.pcm.length); for (let j = 0; j < i16.length; j++) i16[j] = Math.max(-1, Math.min(1, t.pcm[j])) * 32767;
    let s = ''; const u = new Uint8Array(i16.buffer); for (let j = 0; j < u.length; j += 32768) s += String.fromCharCode.apply(null, u.subarray(j, j + 32768));
    return { sr: t.sr, total: t.total, tl: t.tl.map((x, i) => ({ ...x, say: beats[i].say, kw: beats[i].onscreen, scene: beats[i].scene })), pcm: btoa(s) }
  }, [d.v, bb, rate, +d.speed || (d.rate > 1 ? .85 : 1)]);
  await p.close(); return r;
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const parts = []; let sr = 24000, total = 0; const tl = [];
  for (let i = 0; i < d.b.length; i += CH) {
    const r = await chunk(browser, d.b.slice(i, i + CH)); sr = r.sr;
    const pcm = Buffer.from(r.pcm, 'base64'), off = pcm.length / 2 / sr;
    r.tl.forEach(x => tl.push({ ...x, start: x.start + total })); parts.push(pcm); total += off;
    console.log(`stemme ${Math.min(i + CH, d.b.length)}/${d.b.length}`);
  }
  await browser.close();
  fs.mkdirSync(out, { recursive: true });
  const pcm = Buffer.concat(parts); const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(out + '/voice.wav', Buffer.concat([h, pcm])); fs.writeFileSync(out + '/tl.json', JSON.stringify({ sr, total, tl }, null, 1));
  console.log('total', total.toFixed(1));
})().catch(e => { console.error(e); process.exit(1) });
