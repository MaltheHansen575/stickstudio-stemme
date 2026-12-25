// Kommentarer: sender svarene i <mappe>/replies.json og gemmer de ubesvarede i <mappe>/comments.json.
// Brug: node auto/replies.cjs kanal|town   (kræver YT_CLIENT_ID, YT_CLIENT_SECRET og en YT_REFRESH_TOKEN med youtube.force-ssl)
// replies.json: [{ "id": "<kommentarens id>", "text": "..." }]. Et svar sendes kun, hvis kommentaren stadig er ubesvaret.
const fs = require('fs'), path = require('path');
const MAX_PER_RUN = 10, MAX_AGE_DAYS = 30;
const API = 'https://www.googleapis.com/youtube/v3/';

async function run(dir, env = process.env, now = Date.now()) {
  const call = async (url, opt) => { const r = await fetch(url, opt), j = await r.json(); if (!r.ok) throw new Error(url.split('?')[0] + ' ' + r.status + ': ' + JSON.stringify(j.error || j).slice(0, 300)); return j };
  const tok = (await call('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: 'refresh_token' }) })).access_token;
  const auth = { Authorization: 'Bearer ' + tok };
  const me = (await call(API + 'channels?part=id&mine=true', { headers: auth })).items[0].id;

  const open = [];
  let page = '', pages = 0;
  do {
    const j = await call(`${API}commentThreads?part=snippet,replies&maxResults=100&order=time&allThreadsRelatedToChannelId=${me}${page ? '&pageToken=' + page : ''}`, { headers: auth });
    for (const t of j.items || []) {
      const c = t.snippet.topLevelComment, s = c.snippet;
      const mine = x => x.snippet.authorChannelId?.value === me;
      if (mine(c) || (t.replies?.comments || []).some(mine) || now - Date.parse(s.publishedAt) > MAX_AGE_DAYS * 864e5) continue;
      open.push({ id: c.id, video: t.snippet.videoId, author: s.authorDisplayName, text: s.textOriginal || s.textDisplay, published: s.publishedAt });
    }
    page = j.nextPageToken;
  } while (page && ++pages < 5);

  const file = path.join(dir, 'replies.json');
  const wanted = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const used = new Set();
  let sent = 0;
  for (const r of wanted) {
    const i = open.findIndex(c => c.id === r.id), text = String(r.text || '').trim();
    // aldrig links og aldrig samme tekst to gange (YouTubes spamregler)
    if (i < 0 || !text || used.has(text.toLowerCase()) || /https?:|www\./i.test(text)) continue;
    if (sent >= MAX_PER_RUN) break;
    await call(API + 'comments?part=snippet', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ snippet: { parentId: r.id, textOriginal: text.slice(0, 500) } }) });
    used.add(text.toLowerCase()); open.splice(i, 1); sent++;
  }
  fs.writeFileSync(path.join(dir, 'comments.json'), JSON.stringify(open, null, 1) + '\n');
  return { sent, open: open.length };
}

module.exports = run;
if (require.main === module) run(process.argv[2] || 'kanal').then(r => console.log(r.sent + ' svar sendt, ' + r.open + ' ubesvarede')).catch(e => { console.error(e.message || e); process.exit(1) });
