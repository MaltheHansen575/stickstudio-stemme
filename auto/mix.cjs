// Lægger baggrundsmusik (duckes under stemmen) og lydeffekter (whoosh ved klip, bump i starten) på en video.
// Brug: node auto/mix.cjs video.mp4 manus.json ud.mp4 [kind]   kind = town | stick
//   Lyden i video.mp4 bruges som stemme. Klip-tider læses fra cuts.json ved siden af videoen, hvis den findes.
//   Skriver musikkens kreditering til GITHUB_OUTPUT (music=...) og til ud.mp4.credit.txt.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [,, video, scriptFile, out, kind = 'town'] = process.argv;
const SR = 48000;
const ROOT = path.join(__dirname, '..');
const decode = f => { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr); const b = r.stdout; return new Float32Array(b.buffer, b.byteOffset, b.length / 4) };

// ---------- vælg musik ----------
function pickMusic(d) {
  const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'music/index.json'), 'utf8'));
  const have = idx.filter(m => fs.existsSync(path.join(ROOT, 'music', m.file)));
  if (!have.length) return null;
  if (d.music) { const m = have.find(x => x.title === d.music || x.file === d.music); if (m) return m }
  // In This Town skifter mellem egne melodier: næste melodi, hver gang en video er lagt op
  if (kind === 'town') { const own = have.filter(x => x.original), done = path.join(ROOT, 'town/done'); if (own.length) return own[(fs.existsSync(done) ? fs.readdirSync(done).length : 0) % own.length] }
  const sc = (d.b || []).map(b => (b[3] || {}).mood || 'calm');
  const danger = sc.filter(m => m === 'danger').length / Math.max(1, sc.length), tense = sc.filter(m => m === 'tense').length / Math.max(1, sc.length);
  let mood = kind === 'town' ? (danger > .35 ? 'mystery' : 'funny') : (danger > .3 ? 'action' : tense > .4 ? 'tense' : 'adventure');
  if (d.musicMood) mood = d.musicMood;
  let pool = have.filter(m => m.mood.includes(mood) && m.use.includes(kind)); if (!pool.length) pool = have.filter(m => m.use.includes(kind)); if (!pool.length) pool = have;
  let h = 0; for (const c of path.basename(scriptFile)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

const d = JSON.parse(fs.readFileSync(scriptFile, 'utf8'));
const voice = decode(video), N = voice.length + Math.round(SR * .2), outA = new Float32Array(N);
for (let i = 0; i < voice.length; i++) outA[i] = voice[i];

// ---------- musik med ducking ----------
const UNDER = -16; // dB i forhold til stemmen, mens der tales
const m = pickMusic(d); let credit = '';
if (m) {
  const mus = decode(path.join(ROOT, 'music', m.file));
  const win = Math.round(SR * .05); let env = 0, acc = 0; const envA = new Float32Array(N);
  const att = Math.exp(-1 / (SR * .03)), rel = Math.exp(-1 / (SR * .35));
  for (let i = 0; i < N; i++) { const v = i < voice.length ? Math.abs(voice[i]) : 0; acc = acc * (1 - 1 / win) + v / win; const tgt = Math.min(1, acc * 12); env = tgt > env ? tgt + (env - tgt) * att : tgt + (env - tgt) * rel; envA[i] = env }
  // Musikken lægges lige højt under stemmen i alle videoer. Der måles over 250 Hz, for dybere toner kan ikke høres på en telefon
  // (før lå numrene 13 til 34 dB under stemmen, så mange videoer lød, som om de var uden musik).
  const rms = (x, hp) => { let a = 0, b = 0, s = 0, n = 0; const k = hp ? 1 - Math.exp(-2 * Math.PI * 250 / SR) : 0; for (let i = 0; i < x.length; i++) { a += (x[i] - a) * k; const y = x[i] - a; b += (y - b) * k; const z = y - b; if (Math.abs(x[i]) > .01) { s += z * z; n++ } } return Math.sqrt(s / Math.max(1, n)) + 1e-6 };
  const duck = Math.min(rms(voice, true) * 10 ** (UNDER / 20) / rms(mus, true), rms(voice) * .35 / rms(mus)), base = duck / .52, start = Math.round((m.start || 0) * SR);
  let quiet = 0, drop = 0;
  for (let i = 0; i < N; i++) {
    quiet = envA[i] < .04 ? quiet + 1 : 0;
    const want = kind === 'town' && quiet > SR * .45 ? 1 : 0;
    drop += (want - drop) * (want ? .0015 : .02);
    let g = (base - (base - duck) * envA[i]) * (1 - drop * .78);
    const t = i / SR, left = (N - i) / SR; if (t < .12) g *= t / .12; if (left < 1.5) g *= Math.max(0, left / 1.5);
    outA[i] += mus[(start + i) % mus.length] * g;
  }
  credit = m.original
    ? `Music: "${m.title}" - original composition for this channel, CC0 (public domain, no third-party rights).`
    : `Music: "${m.title}" by Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/`;
  console.log('musik:', m.title);
}

// ---------- lydeffekter ----------
let seed = 12345; const noise = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff) - 1;
function whoosh(at, g = .1) { const s = Math.round(at * SR) - Math.round(SR * .22), L = Math.round(SR * .45); let lp = 0;
  for (let i = 0; i < L; i++) { const k = i / L, e = Math.sin(Math.PI * k) ** 2, c = .02 + .5 * Math.sin(Math.PI * k); lp += (noise() - lp) * c; const j = s + i; if (j >= 0 && j < N) outA[j] += lp * e * g } }
function boom(at, g = .45) { const s = Math.round(at * SR), L = Math.round(SR * .9);
  for (let i = 0; i < L; i++) { const t = i / SR, f = 38 + 55 * Math.exp(-t * 9), e = Math.exp(-t * 5.5); const j = s + i; if (j < N) outA[j] += Math.sin(2 * Math.PI * f * t) * e * g + noise() * Math.exp(-t * 40) * .08 } }
const cutsF = video.replace(/\.[a-z0-9]+$/i, '') + '.cuts.json';
const cuts = fs.existsSync(cutsF) ? JSON.parse(fs.readFileSync(cutsF, 'utf8')) : [];
boom(.05, kind === 'town' ? .3 : .45);
// kun et sus af og til: ét ved hvert klip (hvert 1,3 s) larmede og overdøvede musikken
let lastW = -9; cuts.forEach(c => { if (c - lastW < 4) return; lastW = c; whoosh(c, kind === 'town' ? .05 : .06) });
// lyde til det, der sker i billedet (tal, nys, vind, pause), skrevet af render3d.cjs
const tone = (at, L, f) => { const s = Math.round(at * SR); for (let i = 0; i < L * SR && s + i < N; i++) if (s + i >= 0) outA[s + i] += f(i / SR) };
const S = x => Math.sin(2 * Math.PI * x), sfxF = cutsF.replace('.cuts.json', '.sfx.json');
(fs.existsSync(sfxF) ? JSON.parse(fs.readFileSync(sfxF, 'utf8')) : []).forEach(({ t, k, d }) => {
  if (k === 'ding') tone(t, .9, x => (S(1319 * x) + .6 * S(1976 * x) + .3 * S(2637 * x)) * Math.exp(-x * 5) * .11);
  if (k === 'pop') tone(t, .12, x => S((300 + 2600 * x) * x) * Math.exp(-x * 30) * .22);
  if (k === 'stop') tone(t, .35, x => S((520 - 900 * x) * x) * Math.exp(-x * 9) * .16);
  if (k === 'wind') { let lp = 0; tone(t, d, x => { const a = .02 + .015 * Math.sin(x * 3); lp += (noise() - lp) * a; return lp * .55 * Math.min(1, x / .3, (d - x) / .3) }) }
});

// ---------- lydstyrke: -14 LUFS (YouTubes niveau), toppe under -1 dBTP ----------
// YouTube skruer ned for høj lyd, men aldrig op for lav, så en for lav video bare lyder svagere end naboerne.
const LUFS = -14, TP = -1;
function measure(f, af = '') {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', af + 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const j = r.status === 0 && r.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/); if (!j) throw new Error('kunne ikke måle lydstyrken: ' + r.stderr.slice(-300));
  const m = JSON.parse(j[0]); return { i: +m.input_i, tp: +m.input_tp };
}
// fast forstærkning + blød limiter (4x oversampling fanger toppe mellem samples); måles og efterjusteres
function loudFilter(f) {
  let gain = 0, af = '', m = measure(f);
  if (!isFinite(m.i)) throw new Error('videoen har ingen hørbar lyd');
  console.log(`lyd før: ${m.i} LUFS, top ${m.tp} dBTP`);
  for (let k = 0; k < 4 && (!k || Math.abs(LUFS - m.i) > .3); k++) {
    gain += LUFS - m.i;
    af = `aresample=192000,volume=${gain.toFixed(2)}dB,alimiter=limit=${(10 ** ((TP - .7) / 20)).toFixed(4)}:attack=4:release=80:level=false,aresample=${SR}`;
    m = measure(f, af + ',');
  }
  console.log(`lyd efter: ${m.i} LUFS, top ${m.tp} dBTP`);
  return af;
}

// ---------- skriv ----------
let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(outA[i])); const k = pk > .98 ? .98 / pk : 1;
const pcm = Buffer.alloc(N * 2); for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outA[i] * k)) * 32767), i * 2);
const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
const wav = out + '.mix.wav'; fs.writeFileSync(wav, Buffer.concat([h, pcm]));
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-af', loudFilter(wav), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
fs.unlinkSync(wav); if (r.status) process.exit(1);
fs.writeFileSync(out + '.credit.txt', credit);
if (process.env.GITHUB_OUTPUT && credit) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'music=' + credit + '\n');
