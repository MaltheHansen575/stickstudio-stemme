// Sætter thumbnail på en video, der lige er lagt op. Kaldes af upload.cjs. Fejl her må aldrig vælte upload.
// Short: billedet efter 0,6 sek. (skiltet er på). Lang video: yt-thumb med højst 4 ord.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const THUMBS = path.join(__dirname, '../.claude/skills/yt-thumb/thumbs.py');
const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' });

function make(video, d) {
  const out = path.join(path.dirname(path.resolve(video)), 'thumb.jpg');
  const [w, h] = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', video]).trim().split(',').map(Number);
  if (h > w) { run('ffmpeg', ['-v', 'error', '-y', '-ss', '0.6', '-i', video, '-frames:v', '1', '-q:v', '3', out]); return out }
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'frames-'));
  run('python3', ['-B', THUMBS, 'frames', video, '--count', '5', '--out', dir]);
  const frames = fs.readdirSync(dir).sort(), towns = d.b.filter(b => b[3] && b[3].storyStart).length;
  const words = towns ? `${towns} STRANGE TOWNS` : String(d.b[0][1] || d.ti).split(/\s+/).slice(0, 4).join(' ');
  run('python3', ['-B', THUMBS, 'make', path.join(dir, frames[Math.floor(frames.length / 2)]), words, '-o', out]);
  return out;
}

module.exports = async function thumbnail(id, video, d, tok) {
  const file = make(video, d), auth = { Authorization: 'Bearer ' + tok };
  // YouTube siger: først når videoen er færdigbehandlet
  for (let i = 0; i < 20; i++) {
    const r = await fetch('https://www.googleapis.com/youtube/v3/videos?part=processingDetails&id=' + id, { headers: auth }).then(x => x.json());
    const s = r.items?.[0]?.processingDetails?.processingStatus;
    if (s === 'succeeded') break;
    await new Promise(z => setTimeout(z, 30000));
    if (!s && i >= 3) break; // må vi ikke se status, venter vi 2 min og prøver
  }
  const res = await fetch('https://www.googleapis.com/upload/youtube/v3/thumbnails/set?uploadType=media&videoId=' + id, { method: 'POST', headers: { ...auth, 'Content-Type': 'image/jpeg' }, body: fs.readFileSync(file) });
  if (!res.ok) throw new Error(res.status + ': ' + (await res.text()).slice(0, 300));
  console.log('Thumbnail sat');
};
module.exports.make = make;
