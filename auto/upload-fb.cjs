// Lægger en video op på en Facebook-side (Graph API, offentlig).
// Brug: node auto/upload-fb.cjs video.mp4 manus.json
// Kræver hemmeligheden FB_PAGE_TOKEN (sættes i GitHub, aldrig i koden): en side-nøgle eller en lang bruger-nøgle (udløber efter ca. 60 dage). Side-id står i kanal-fb/config.json (pageId).
// Uden filer tjekker den kun, om nøglen har adgang til siden, og lægger intet op.
// Prøver først stykvis upload (start/transfer/finish), som klarer store filer; ellers én samlet upload.
const fs = require('fs');
const [,, video, file] = process.argv;
const d = file ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}, f = d.fb || d.yt || {};
const env = k => { const v = process.env[k]; if (!v) { console.error('Mangler hemmeligheden ' + k); process.exit(1) } return v };
let cfgPage = ''; try { cfgPage = JSON.parse(fs.readFileSync(require('path').join(__dirname, '..', 'kanal-fb', 'config.json'), 'utf8')).pageId || '' } catch {}
const PAGE = process.env.FB_PAGE_ID || cfgPage || env('FB_PAGE_ID'), V = 'v25.0';
let TOKEN = env('FB_PAGE_TOKEN');
const title = String(f.title || d.ti || 'Stickmind').slice(0, 250);
const description = String(f.description || '') + (process.env.MUSIC_CREDIT ? '\n\n' + process.env.MUSIC_CREDIT : '') + (f.tags && f.tags.length ? '\n\n' + f.tags.map(t => '#' + String(t).replace(/[^\p{L}\p{N}]+/gu, '')).join(' ') : '');
const buf = video ? fs.readFileSync(video) : Buffer.alloc(0), size = buf.length;

async function post(host, form) {
  const r = await fetch(`https://${host}/${V}/${PAGE}/videos`, { method: 'POST', body: form });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Facebook sagde nej (${r.status}): ` + JSON.stringify(j.error || j));
  return j;
}
const fd = o => { const x = new FormData(); x.set('access_token', TOKEN); for (const [k, v] of Object.entries(o)) x.set(k, v); return x };

async function chunked(host) {
  const s = await post(host, fd({ upload_phase: 'start', file_size: String(size) }));
  let start = +s.start_offset, end = +s.end_offset, tries = 0;
  while (start < end) {
    try {
      const x = fd({ upload_phase: 'transfer', upload_session_id: s.upload_session_id, start_offset: String(start) });
      x.set('video_file_chunk', new Blob([buf.subarray(start, end)]), 'chunk.mp4');
      const r = await post(host, x); start = +r.start_offset; end = +r.end_offset; tries = 0;
      console.log('Sendt ' + Math.round(start / size * 100) + ' %');
    } catch (e) { if (++tries > 4) throw e; console.log('Prøver igen:', e.message); await new Promise(r => setTimeout(r, 5000 * tries)) }
  }
  const fin = await post(host, fd({ upload_phase: 'finish', upload_session_id: s.upload_session_id, title, description, published: 'true' }));
  if (!fin.success && !fin.video_id) throw new Error('Afslutning fejlede: ' + JSON.stringify(fin));
  return s.video_id;
}
async function single(host) {
  const x = fd({ title, description, published: 'true' });
  x.set('source', new Blob([buf], { type: 'video/mp4' }), 'video.mp4');
  return (await post(host, x)).id;
}

// Virker både med en side-nøgle og en (lang) bruger-nøgle: med en bruger-nøgle hentes sidens egen nøgle først.
async function pageToken() {
  try {
    const u = new URL(`https://graph.facebook.com/${V}/${PAGE}`); u.searchParams.set('fields', 'access_token');
    const r = await fetch(u, { headers: { Authorization: 'Bearer ' + TOKEN } }), j = await r.json().catch(() => ({}));
    if (j.access_token) { console.log('Bruger-nøgle fundet: henter sidens nøgle'); return j.access_token }
    if (j.error) console.log('Kunne ikke hente sidens nøgle (bruger måske allerede en side-nøgle): ' + (j.error.message || ''));
  } catch (e) { console.log('Tjek af nøgle fejlede: ' + e.message) }
  return TOKEN;
}

(async () => {
  TOKEN = await pageToken();
  if (!video) {
    const j = await (await fetch(`https://graph.facebook.com/${V}/me?fields=id,name`, { headers: { Authorization: 'Bearer ' + TOKEN } })).json();
    if (j.id !== PAGE) throw new Error('::error::Nøglen har ikke adgang til Facebook-siden: ' + (j.error ? j.error.message : 'den hører til ' + j.name));
    return console.log('Nøglen virker til siden ' + j.name);
  }
  console.log('Video: ' + (size / 1048576).toFixed(0) + ' MB, titel: ' + title);
  let id = null, last;
  for (const [how, host] of [['stykvis', 'graph-video.facebook.com'], ['stykvis', 'graph.facebook.com'], ['samlet', 'graph-video.facebook.com'], ['samlet', 'graph.facebook.com']]) {
    try { id = how === 'stykvis' ? await chunked(host) : await single(host); console.log('Virkede: ' + how + ' via ' + host); break }
    catch (e) { last = e; console.log(how + ' via ' + host + ' fejlede: ' + e.message) }
  }
  if (!id) throw last;
  console.log('Lagt op på Facebook: https://www.facebook.com/' + PAGE + '/videos/' + id);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'id=' + id + '\n');
})().catch(e => { console.error(e.message || e); process.exit(1) });
