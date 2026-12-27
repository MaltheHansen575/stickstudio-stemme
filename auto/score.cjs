// Gratis bedømmelse af et udkast, før Claude ser på det. Brug: node auto/score.cjs video.mp4 manus.json udmappe
// Skriver <navn>.json (point 0-100, fejl og bemærkninger) og <navn>.jpg (18 billeder fra hele videoen).
// Fejl = må ikke udgives. Point måler kun det, en maskine kan se: tomme billeder, stilstand, tempo og længde. Historien bedømmer Claude.
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const W = 90, H = 160, FPS = 4;

// frames: liste af gråtonebilleder (Uint8), 4 pr. sekund
function measure(frames) {
  const flat = [], diff = [];
  frames.forEach((f, i) => {
    let s = 0, q = 0; for (const v of f) { s += v; q += v * v }
    const m = s / f.length; if (Math.sqrt(Math.max(0, q / f.length - m * m)) < 8) flat.push(i / FPS);
    if (i) { let d = 0; for (let j = 0; j < f.length; j++) d += Math.abs(f[j] - frames[i - 1][j]); diff.push(d / f.length) }
  });
  let still = 0, run = 0; for (const d of diff) { run = d < 1.5 ? run + 1 : 0; still = Math.max(still, run / FPS) }
  const dur = frames.length / FPS, cuts = diff.filter((d, i) => d > 18 && !(diff[i - 1] > 18)).length;
  return { dur, flat, still, secPerCut: dur / (cuts + 1) };
}
function judge(m, d) {
  const fail = [], note = []; let point = 100;
  const take = (n, why) => { point -= n; note.push(why) };
  const say = d.b.map(x => x[0]), words = say.join(' ').split(/\s+/).length;
  if (m.flat.length) fail.push(`tomt billede ved ${m.flat.slice(0, 5).join(', ')} s`);
  if (m.dur > 60) fail.push(`${m.dur.toFixed(0)} s, højst 60`);
  if (/\?\s*$|\bcomment\b/i.test(say[say.length - 1])) fail.push('slutter med et spørgsmål til seeren');
  if (m.dur < 35) take(15, `kort: ${m.dur.toFixed(0)} s`);
  if (m.still > 2.5) take(Math.min(30, Math.round((m.still - 2.5) * 10)), `står stille i ${m.still.toFixed(1)} s`);
  if (m.secPerCut > 3) take(Math.min(30, Math.round((m.secPerCut - 3) * 10)), `nyt billede kun hvert ${m.secPerCut.toFixed(1)} s`);
  if (say[0].split(/[.!?]/)[0].split(/\s+/).length > 16) take(10, 'første sætning er over 16 ord');
  if (words / m.dur < 2.2 || words / m.dur > 4) take(10, `${(words / m.dur).toFixed(1)} ord i sekundet`);
  return { point: Math.max(0, point), fail, note, dur: +m.dur.toFixed(1), secPerCut: +m.secPerCut.toFixed(1), still: m.still, words };
}
module.exports = { measure, judge };

if (require.main === module) {
  const [,, video, file, out] = process.argv, name = path.basename(file, '.json');
  const ff = a => { const r = spawnSync('ffmpeg', ['-v', 'error', ...a], { maxBuffer: 1 << 29 }); if (r.status !== 0) { console.error(String(r.stderr || r.error)); process.exit(1) } return r.stdout };
  const raw = ff(['-i', video, '-vf', `fps=${FPS},scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-']), frames = [];
  for (let i = 0; i + W * H <= raw.length; i += W * H) frames.push(raw.subarray(i, i + W * H));
  const m = measure(frames), r = judge(m, JSON.parse(fs.readFileSync(file, 'utf8')));
  fs.mkdirSync(out, { recursive: true });
  ff(['-y', '-i', video, '-vf', `fps=${(18 / m.dur).toFixed(5)}:start_time=0:round=down,scale=180:320,tile=6x3`, '-frames:v', '1', '-update', '1', '-q:v', '5', path.join(out, name + '.jpg')]);
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(r, null, 1)); console.log(name, JSON.stringify(r));
}
