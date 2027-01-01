// Henter tal for kanalens videoer (visninger, likes, hvor længe folk ser med) og gemmer dem i kanal/stats.json.
// Bruges af den natlige opgave til at se, hvad der virker, og skrive bedre manus.
// Kræver at YT_REFRESH_TOKEN har adgang til youtube.readonly og yt-analytics.readonly.
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'kanal';
const env = k => process.env[k] || '';
const get = (url, tok) => fetch(url, { headers: { Authorization: 'Bearer ' + tok } }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(url.split('?')[0] + ' ' + r.status + ': ' + JSON.stringify(j.error || j).slice(0, 300)); return j });
(async () => {
  const tok = (await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env('YT_CLIENT_ID'), client_secret: env('YT_CLIENT_SECRET'), refresh_token: env('YT_REFRESH_TOKEN'), grant_type: 'refresh_token' })
  }).then(r => r.json())).access_token;
  if (!tok) throw new Error('Kunne ikke logge ind hos Google');
  const out = { updated: new Date().toISOString(), videos: [], errors: [] };
  // alle videoer på kanalen
  const ch = await get('https://www.googleapis.com/youtube/v3/channels?part=contentDetails,statistics&mine=true', tok);
  out.channel = ch.items?.[0]?.statistics || null;
  const up = ch.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  let ids = [], page = '';
  do {
    const pl = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${up}${page ? '&pageToken=' + page : ''}`, tok);
    ids.push(...pl.items.map(i => i.contentDetails.videoId)); page = pl.nextPageToken;
  } while (page && ids.length < 500);
  const byId = {};
  for (let i = 0; i < ids.length; i += 50) {
    const v = await get('https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails,status&id=' + ids.slice(i, i + 50).join(','), tok);
    for (const x of v.items) byId[x.id] = { id: x.id, title: x.snippet.title, published: x.status.publishAt || x.snippet.publishedAt, privacy: x.status.privacyStatus, duration: x.contentDetails.duration, views: +x.statistics.viewCount || 0, likes: +x.statistics.likeCount || 0, comments: +x.statistics.commentCount || 0 };
  }
  // seertid og fastholdelse (YouTube Analytics)
  try {
    const end = new Date().toISOString().slice(0, 10);
    const a = await get(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=2020-01-01&endDate=${end}&metrics=views,averageViewDuration,averageViewPercentage,likes,subscribersGained,shares&dimensions=video&sort=-views&maxResults=200`, tok);
    const h = a.columnHeaders.map(c => c.name);
    for (const row of a.rows || []) { const o = Object.fromEntries(h.map((n, i) => [n, row[i]])); if (byId[o.video]) Object.assign(byId[o.video], { avgViewSec: o.averageViewDuration, avgViewPct: o.averageViewPercentage, subsGained: o.subscribersGained, shares: o.shares }) }
  } catch (e) { out.errors.push('analytics: ' + e.message) }
  // engagedViews: dem, der blev forbi det første billede. Delt med views er det tallet bag "Blev for at se" (eget kald, så resten virker, hvis det afvises)
  try {
    const a = await get(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=2020-01-01&endDate=${new Date().toISOString().slice(0, 10)}&metrics=views,engagedViews&dimensions=video&sort=-views&maxResults=200`, tok);
    for (const [id, views, engaged] of a.rows || []) if (byId[id] && views) byId[id].stayedPct = Math.round(100 * engaged / views);
  } catch (e) { out.errors.push('engagedViews: ' + e.message) }
  // fastholdelses-kurve for de 8 mest sete (bruges af yt-retention via auto/skilltjek.py)
  for (const v of Object.values(byId).filter(v => v.privacy === 'public' && v.views >= 100).sort((a, b) => b.views - a.views)) {
    // Analytics er 2-3 dage bagud: nye videoer har ingen kurve endnu og må ikke optage en af de 8 pladser
    if (Object.values(byId).filter(x => x.curve).length >= 8) break;
    try {
      const a = await get(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=2020-01-01&endDate=${new Date().toISOString().slice(0, 10)}&metrics=audienceWatchRatio&dimensions=elapsedVideoTimeRatio&filters=video==${v.id}`, tok);
      if (a.rows?.length) v.curve = a.rows;
    } catch (e) { out.errors.push('kurve ' + v.id + ': ' + e.message) }
  }
  // kobl til manus-filen
  const st = fs.existsSync(path.join(dir, 'state.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')) : {};
  for (const u of st.uploads || []) if (byId[u.id]) byId[u.id].script = 'done/' + u.file;
  out.videos = Object.values(byId).sort((a, b) => String(b.published).localeCompare(String(a.published)));
  fs.writeFileSync(path.join(dir, 'stats.json'), JSON.stringify(out, null, 1));
  console.log(out.videos.length + ' videoer gemt', out.errors.length ? out.errors : '');
})().catch(e => { console.error(e.message || e); process.exit(1) });
