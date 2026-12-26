// Lægger en video op på Instagram som reel (Graph API), præcis kl. PUBLISH_AT.
// Brug: node auto/upload-ig.cjs video.mp4 manus.json   Uden filer: tjekker kun nøglen og lægger intet op.
// Kræver hemmeligheden IG_TOKEN (sættes i GitHub, aldrig i koden) og IG_USER_ID.
const fs = require('fs'), V = 'v25.0';
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Instagram tager højst 2200 tegn
const caption = (d, credit) => [d.yt?.title || d.ti, d.yt?.description, credit].filter(Boolean).join('\n\n').slice(0, 2200);

async function call(url, opt = {}) {
  const r = await fetch(url, { ...opt, headers: { Authorization: 'OAuth ' + process.env.IG_TOKEN, ...opt.headers } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error || j.success === false) throw new Error(`Instagram sagde nej (${r.status}): ` + JSON.stringify(j.error || j));
  return j;
}
const api = (p, body) => call(`https://graph.facebook.com/${V}/${p}`, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

async function main(video, file, wait = sleep) {
  if (!process.env.IG_TOKEN || !process.env.IG_USER_ID) throw new Error('Mangler IG_TOKEN eller IG_USER_ID');
  const ME = process.env.IG_USER_ID;
  const me = await api(ME + '?fields=username'), q = await api(ME + '/content_publishing_limit?fields=quota_usage,config');
  console.log(`Nøglen virker: @${me.username}, brugt i dag: ${JSON.stringify(q.data)}`);
  if (!video) return;
  const buf = fs.readFileSync(video), d = JSON.parse(fs.readFileSync(file, 'utf8'));
  // stemmen er lavet med AI, og det siger vi til Instagram
  const { id } = await api(ME + '/media', { media_type: 'REELS', upload_type: 'resumable', share_to_feed: true, is_ai_generated: true, caption: caption(d, process.env.MUSIC_CREDIT) });
  await call(`https://rupload.facebook.com/ig-api-upload/${V}/${id}`, { method: 'POST', headers: { offset: '0', file_size: String(buf.length) }, body: buf });
  const status = async () => (await api(id + '?fields=status_code,status'));
  let s;
  for (let i = 0; i < 60; i++) {
    s = await status();
    if (s.status_code !== 'IN_PROGRESS') break;
    await wait(10e3);
  }
  if (s.status_code !== 'FINISHED') throw new Error('Instagram kunne ikke klargøre videoen: ' + JSON.stringify(s));
  const ms = Date.parse(process.env.PUBLISH_AT || '') - Date.now();
  if (ms > 0) { console.log('Klar. Venter til ' + process.env.PUBLISH_AT); await wait(ms) }
  // Prøver ikke igen i blinde: fejler svaret, spørger vi først, om den alligevel kom op, så den aldrig kommer to gange
  try { console.log('Lagt op på Instagram: ' + (await api(ME + '/media_publish', { creation_id: id })).id) }
  catch (e) { await wait(20e3); if ((await status()).status_code !== 'PUBLISHED') throw e; console.log('Lagt op på Instagram') }
}
module.exports = { main, caption };
if (require.main === module) main(...process.argv.slice(2, 4)).catch(e => { console.error('::error::' + (e.message || e)); process.exit(1) });
