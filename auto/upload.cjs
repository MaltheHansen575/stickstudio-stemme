// Lægger en video op på YouTube med YouTube Data API (offentlig, ikke lavet til børn).
// Brug: node auto/upload.cjs video.mp4 manus.json
// Kræver hemmelighederne YT_CLIENT_ID, YT_CLIENT_SECRET og YT_REFRESH_TOKEN (sættes i GitHub, aldrig i koden).
const fs = require('fs');
const [,, video, file] = process.argv;
const d = JSON.parse(fs.readFileSync(file, 'utf8')), y = d.yt || {};
const env = k => { const v = process.env[k]; if (!v) { console.error('Mangler hemmeligheden ' + k); process.exit(1) } return v };
(async () => {
  const tok = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env('YT_CLIENT_ID'), client_secret: env('YT_CLIENT_SECRET'), refresh_token: env('YT_REFRESH_TOKEN'), grant_type: 'refresh_token' })
  }).then(r => r.json());
  if (!tok.access_token) throw new Error('Kunne ikke logge ind hos Google: ' + JSON.stringify(tok));
  const size = fs.statSync(video).size;
  const meta = {
    snippet: { title: String(y.title || d.ti || 'Stickmind').slice(0, 100), description: (String(y.description || '') + (process.env.MUSIC_CREDIT ? '\n\n' + process.env.MUSIC_CREDIT : '')).slice(0, 4900), tags: y.tags || ['stickman', 'animation', 'survival', 'shorts'], categoryId: String(y.categoryId || 24), defaultLanguage: d.l || 'en', defaultAudioLanguage: d.l || 'en' },
    // PUBLISH_AT i fremtiden: YouTube gør selv videoen offentlig præcis til tiden. Ellers offentlig med det samme
    status: { ...(Date.parse(process.env.PUBLISH_AT || '') > Date.now() + 60e3 ? { privacyStatus: 'private', publishAt: process.env.PUBLISH_AT } : { privacyStatus: y.privacy || 'public' }), selfDeclaredMadeForKids: false, embeddable: true }
  };
  const start = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + tok.access_token, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(size) },
    body: JSON.stringify(meta)
  });
  if (!start.ok) throw new Error('YouTube sagde nej (' + start.status + '): ' + await start.text());
  const res = await fetch(start.headers.get('location'), { method: 'PUT', headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(size) }, body: fs.readFileSync(video) });
  const j = await res.json();
  if (!res.ok || !j.id) throw new Error('Upload fejlede (' + res.status + '): ' + JSON.stringify(j));
  console.log('Lagt op: https://youtube.com/watch?v=' + j.id, JSON.stringify(j.status));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'id=' + j.id + '\n');
  // videoen er oppe: en thumbnail-fejl må kun give en advarsel, ellers bliver den lagt op igen
  await require('./thumb.cjs')(j.id, video, d, tok.access_token).catch(e => console.log('::warning::Thumbnail ikke sat: ' + e.message));
})().catch(e => { console.error(e.message || e); process.exit(1) });
