// Henter følgere og visninger fra Facebook-siden og Instagram og gemmer dem til dashboardet. Lægger intet op.
// Brug: node auto/meta-stats.cjs   (kræver IG_TOKEN og IG_USER_ID; side-id står i kanal-fb/config.json)
// Svarer Meta nej til et tal, skrives grunden i "errors", og resten gemmes stadig.
const fs = require('fs'), path = require('path'), G = 'https://graph.facebook.com/v25.0/';
const root = path.join(__dirname, '..');

async function get(p, token) {
  const r = await fetch(G + p, { headers: { Authorization: 'Bearer ' + token } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(p.split('?')[0] + ': ' + (j.error?.message || r.status));
  return j;
}

async function facebook(token, page) {
  const out = { updated: new Date().toISOString(), followers: null, videos: [], errors: [] };
  const fail = e => out.errors.push(e.message);
  // en bruger-nøgle skal byttes til sidens egen; en side-nøgle svarer bare med sig selv eller intet
  try { token = (await get(page + '?fields=access_token', token)).access_token || token } catch {}
  try { out.followers = (await get(page + '?fields=followers_count', token)).followers_count ?? null } catch (e) { fail(e) }
  try { out.videos = (await get(page + '/videos?fields=id,title,views,created_time&limit=50', token)).data.map(v => ({ id: v.id, t: v.title || '', at: v.created_time, v: v.views ?? null })) } catch (e) { fail(e) }
  return out;
}

async function instagram(token, user) {
  const out = { updated: new Date().toISOString(), followers: null, videos: [], errors: [] };
  const fail = e => { if (!out.errors.includes(e.message)) out.errors.push(e.message) };
  try { out.followers = (await get(user + '?fields=followers_count', token)).followers_count ?? null } catch (e) { fail(e) }
  let media = [];
  try { media = (await get(user + '/media?fields=id,caption,permalink,timestamp,like_count&limit=30', token)).data } catch (e) { fail(e) }
  let why;
  for (const m of media) {
    let v = null;
    if (!why) try { const d = (await get(m.id + '/insights?metric=views', token)).data[0]; v = d.total_value?.value ?? d.values[0].value } catch (e) { why = e; out.errors.push('visninger: ' + e.message) }
    out.videos.push({ id: m.id, t: String(m.caption || '').split('\n')[0], at: m.timestamp, url: m.permalink, likes: m.like_count ?? null, v });
  }
  return out;
}

// Skriver kun, når der kom noget igennem, så en død nøgle ikke sletter de gamle tal
function save(file, s) {
  console.log(`${file}: ${s.followers} følgere, ${s.videos.length} videoer`);
  for (const e of s.errors) console.log('::warning::' + e);
  if (s.followers == null && !s.videos.length) return false;
  fs.writeFileSync(path.join(root, file), JSON.stringify(s, null, 1) + '\n');
  return true;
}

async function main() {
  const token = process.env.IG_TOKEN, user = process.env.IG_USER_ID;
  if (!token || !user) throw new Error('Mangler IG_TOKEN eller IG_USER_ID');
  const page = JSON.parse(fs.readFileSync(path.join(root, 'kanal-fb/config.json'), 'utf8')).pageId;
  const a = save('kanal-fb/stats.json', await facebook(token, page)), b = save('town/instagram.json', await instagram(token, user));
  if (!a && !b) throw new Error('Meta gav ingen tal');
}
module.exports = { facebook, instagram };
if (require.main === module) main().catch(e => { console.error('::error::' + e.message); process.exit(1) });
