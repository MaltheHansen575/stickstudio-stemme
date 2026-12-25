// Lægger de samme In This Town-videoer op på Instagram (Reels) til samme tid som på YouTube.
// Køen er filerne i GitHub-udgivelsen "instagram-ko": <tidspunkt>-<youtube-id>.mp4 + .json med teksten.
// (Instagram henter selv videoen fra et offentligt link, og kan ikke selv vente til et tidspunkt.)
//   node auto/instagram.cjs add video.mp4 manus.json <youtube-id>   læg i køen (PUBLISH_AT, MUSIC_CREDIT)
//   node auto/instagram.cjs post                                    læg op, når tiden kommer (IG_TOKENS)
// Kræver gh med GH_TOKEN. IG_TOKENS: en eller flere nøgler adskilt af mellemrum, den første der virker bruges.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const TAG = 'instagram-ko', API = 'https://graph.instagram.com';
const MAX_LATE = 3 * 3600e3;  // ældre end det droppes, så en fejl ikke giver en bunke opslag på én gang
const STAY = 5.5 * 3600e3;    // så længe venter en kørsel højst (GitHub stopper den efter 6 timer)

const caption = (d, credit) => {
  const y = d.yt || {};
  return [y.title || d.ti, y.description, credit].filter(Boolean).join('\n\n').slice(0, 2200);
};
// assets: [{name, url}] -> videoer i køen, ældste tidspunkt først
const queue = assets => assets.map(a => {
  const m = /^(\d+)-(.+)\.mp4$/.exec(a.name), meta = m && assets.find(b => b.name === a.name.replace(/mp4$/, 'json'));
  return meta && { at: +m[1] * 1000, id: m[2], video: a, meta };
}).filter(Boolean).sort((a, b) => a.at - b.at);

const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const assets = () => JSON.parse(gh('release', 'view', TAG, '--json', 'assets')).assets;
const remove = x => [x.video, x.meta].forEach(a => gh('release', 'delete-asset', TAG, a.name, '--yes'));
const sleep = ms => new Promise(r => setTimeout(r, ms));

function add(video, script, ytId) {
  try { gh('release', 'view', TAG) }
  catch { gh('release', 'create', TAG, '--prerelease', '--title', 'Instagram-kø', '--notes', 'Videoer, der venter på at komme på Instagram. Slettes igen af sig selv.') }
  const d = JSON.parse(fs.readFileSync(script, 'utf8'));
  const at = Math.floor(Math.max(Date.parse(process.env.PUBLISH_AT || '') || 0, Date.now()) / 1000);
  const base = path.join(fs.mkdtempSync('/tmp/ig-'), `${at}-${ytId}`);
  fs.copyFileSync(video, base + '.mp4');
  fs.writeFileSync(base + '.json', JSON.stringify({ caption: caption(d, process.env.MUSIC_CREDIT) }));
  gh('release', 'upload', TAG, base + '.json', base + '.mp4', '--clobber');
  console.log('I kø til Instagram:', new Date(at * 1000).toISOString());
}

async function api(method, p, params, token) {
  const q = new URLSearchParams({ ...params, access_token: token });
  const r = await fetch(`${API}/${p}` + (method === 'GET' ? '?' + q : ''), method === 'GET' ? {} : { method, body: q });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`Instagram sagde nej (${p.split('?')[0]}): ${JSON.stringify(j.error || j)}`);
  return j;
}

async function login() {
  let last = new Error('Mangler hemmeligheden IG_TOKEN');
  for (const token of (process.env.IG_TOKENS || '').split(/\s+/).filter(Boolean)) {
    try { return { token, user: (await api('GET', 'me', { fields: 'user_id,username' }, token)).user_id } }
    catch (e) { last = e }
  }
  throw last;
}

async function publish(x) {
  const { token, user } = await login();
  const { caption } = await (await fetch(x.meta.url)).json();
  const { id } = await api('POST', `${user}/media`, { media_type: 'REELS', video_url: x.video.url, caption, share_to_feed: 'true' }, token);
  for (let i = 0; ; i++) {
    const s = await api('GET', id, { fields: 'status_code,status' }, token);
    if (s.status_code === 'FINISHED') break;
    if (s.status_code !== 'IN_PROGRESS' || i > 60) throw new Error('Instagram kunne ikke behandle videoen: ' + JSON.stringify(s));
    await sleep(10e3);
  }
  remove(x); // før udgivelsen: hellere miste én video end lægge den op to gange
  const done = await api('POST', `${user}/media_publish`, { creation_id: id }, token);
  console.log('Lagt på Instagram:', done.id, '(YouTube ' + x.id + ')');
}

async function post() {
  const start = Date.now(), failed = new Set();
  for (;;) {
    let all;
    try { all = assets() } catch (e) { if (/release not found/.test(e.stderr)) return; throw e }
    const x = queue(all).find(v => !failed.has(v.id));
    if (!x || x.at - start > STAY) break;
    if (Date.now() - x.at > MAX_LATE) { console.log('::warning::For gammel, springes over: ' + x.id); remove(x); continue }
    // vent i bidder, så en ny video med et tidligere tidspunkt også ses
    if (x.at > Date.now()) { await sleep(Math.min(x.at - Date.now(), 5 * 60e3)); continue }
    await publish(x).catch(e => { failed.add(x.id); console.log('::error::' + e.message) });
  }
  if (failed.size) process.exitCode = 1;
}

module.exports = { caption, queue };
if (require.main === module) {
  const [cmd, ...a] = process.argv.slice(2);
  (async () => cmd === 'add' ? add(...a) : post())().catch(e => { console.error(e.stderr || e.message || e); process.exit(1) });
}
