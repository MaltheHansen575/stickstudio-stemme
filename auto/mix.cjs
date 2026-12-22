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
  if (kind === 'town') return have.find(x => x.title === 'In This Town Classic') || have[0];
  if (d.music) { const m = have.find(x => x.title === d.music || x.file === d.music); if (m) return m }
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
const m = pickMusic(d); let credit = '';
if (m) {
  const mus = decode(path.join(ROOT, 'music', m.file));
  const win = Math.round(SR * .05); let env = 0, acc = 0; const envA = new Float32Array(N);
  const att = Math.exp(-1 / (SR * .03)), rel = Math.exp(-1 / (SR * .35));
  for (let i = 0; i < N; i++) { const v = i < voice.length ? Math.abs(voice[i]) : 0; acc = acc * (1 - 1 / win) + v / win; const tgt = Math.min(1, acc * 12); env = tgt > env ? tgt + (env - tgt) * att : tgt + (env - tgt) * rel; envA[i] = env }
  const base = m.gain || .22, duck = base * .38, start = Math.round((m.start || 0) * SR);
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
cuts.forEach(c => whoosh(c, kind === 'town' ? .09 : .07));

// ---------- skriv ----------
let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(outA[i])); const k = pk > .98 ? .98 / pk : 1;
const pcm = Buffer.alloc(N * 2); for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outA[i] * k)) * 32767), i * 2);
const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
const wav = out + '.mix.wav'; fs.writeFileSync(wav, Buffer.concat([h, pcm]));
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
fs.unlinkSync(wav); if (r.status) process.exit(1);
fs.writeFileSync(out + '.credit.txt', credit);
if (process.env.GITHUB_OUTPUT && credit) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'music=' + credit + '\n');
