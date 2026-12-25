// Sidste tjek før upload. Brug: node auto/check.cjs video.mp4 [short|long]
// Stopper (exit 1) kun ved ting, der ødelægger videoen: ingen lyd, forkert format, sort eller frosset billede, lyd og billede i utakt.
// Skæv lydstyrke giver kun en advarsel. Kontrolbilleder gemmes som video.check.jpg.
const { spawnSync } = require('child_process');
const [,, f, kind = 'short'] = process.argv;
const run = (c, a) => { const r = spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status !== 0) { console.error(`::error::${c} fejlede: ${(r.stderr || String(r.error)).slice(-400)}`); process.exit(1) } return r };
const p = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).stdout);
const v = p.streams.find(s => s.codec_type === 'video'), a = p.streams.find(s => s.codec_type === 'audio'), bad = [], warn = [];
if (!v || !a) { console.error('::error::mangler ' + (v ? 'lyd' : 'billede')); process.exit(1) }
const dur = +p.format.duration, vd = +v.duration || dur, ad = +a.duration || dur;
const [w, h] = kind === 'long' ? [1280, 720] : [1080, 1920];
if (v.width !== w || v.height !== h) bad.push(`format ${v.width}x${v.height}, skal være ${w}x${h}`);
if (kind === 'short' && (dur < 10 || dur > 180)) bad.push(`længde ${dur.toFixed(1)} s, en Short skal være 10-180 s`);
if (Math.abs(vd - ad) > .5) bad.push(`lyd og billede er ikke lige lange (${ad.toFixed(1)} mod ${vd.toFixed(1)} s)`);
const log = run('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-filter_complex', '[0:v]scale=270:-2,fps=10,blackdetect=d=0.3:pix_th=0.06,freezedetect=n=0.0005:d=8[v];[0:a]silencedetect=n=-50dB:d=2.5,ebur128=peak=true[a]', '-map', '[v]', '-f', 'null', '-', '-map', '[a]', '-f', 'null', '-']).stderr;
for (const m of log.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)) bad.push(`sort billede ${m[1]}-${m[2]} s`);
for (const m of log.matchAll(/freeze_start: ([\d.]+)/g)) bad.push(`billedet står stille fra ${m[1]} s`);
for (const m of log.matchAll(/silence_start: ([\d.-]+)/g)) warn.push(`stilhed i over 2,5 s fra ${m[1]} s`);
const sum = log.slice(log.lastIndexOf('Summary:')), I = +(sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], tp = +(sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1];
if (!(I > -40)) bad.push(`næsten ingen lyd (${I} LUFS)`); else if (Math.abs(I + 14) > 1) warn.push(`lydstyrke ${I} LUFS, målet er -14`);
if (tp > -.5) warn.push(`toppe på ${tp} dBTP kan skratte`);
run('ffmpeg', ['-v', 'error', '-y', '-i', f, '-vf', `fps=${(12 / dur).toFixed(5)}:start_time=0:round=down,scale=270:-2,tile=6x2`, '-frames:v', '1', '-update', '1', f.replace(/\.[a-z0-9]+$/i, '') + '.check.jpg']);
console.log(`tjek: ${v.width}x${v.height}, ${dur.toFixed(1)} s, ${I} LUFS, top ${tp} dBTP`);
warn.forEach(x => console.log('::warning::' + x)); bad.forEach(x => console.log('::error::' + x));
process.exit(bad.length ? 1 : 0);
