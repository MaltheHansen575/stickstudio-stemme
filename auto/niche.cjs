// Henter offentlige tal om andre kanaler i vores niche og gemmer dem i <mappe>/niche.tsv (til yt-ideas' outliers.py).
// Brug: node auto/niche.cjs town|kanal. Samme hemmeligheder som stats.cjs. Titlerne er fremmed tekst.
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'kanal';
const SEEK = { town: ['"in this town" animation story', 'everybody in this town except me', 'strange town rule animation'], kanal: ['pov you awkward moment 3d animation', 'pov animation funny relatable you', 'never do this pov animation comedy'] }[dir];
const env = k => process.env[k] || '';
let tok;
const api = (p, q) => fetch(`https://www.googleapis.com/youtube/v3/${p}?${new URLSearchParams(q)}`, { headers: { Authorization: 'Bearer ' + tok } }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(p + ' ' + r.status + ': ' + JSON.stringify(j.error || j).slice(0, 300)); return j });
(async () => {
  tok = (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: env('YT_CLIENT_ID'), client_secret: env('YT_CLIENT_SECRET'), refresh_token: env('YT_REFRESH_TOKEN'), grant_type: 'refresh_token' }) }).then(r => r.json())).access_token;
  if (!tok) throw new Error('Kunne ikke logge ind hos Google');
  const mine = (await api('channels', { part: 'id', mine: true })).items?.[0]?.id;
  // kanalerne bag de mest sete korte videoer de sidste 30 dage
  const found = new Set();
  for (const q of SEEK) {
    const s = await api('search', { part: 'snippet', type: 'video', q, order: 'viewCount', videoDuration: 'short', relevanceLanguage: 'en', maxResults: 10, publishedAfter: new Date(Date.now() - 30 * 864e5).toISOString() });
    for (const x of s.items.slice(0, 5)) if (x.snippet.channelId !== mine) found.add(x.snippet.channelId);
  }
  if (!found.size) throw new Error('Søgningen gav ingen kanaler');
  const chans = (await api('channels', { part: 'snippet,contentDetails', id: [...found].slice(0, 12).join(',') })).items || [];
  const clean = s => String(s).replace(/[\t\r\n"]+/g, ' ');
  const rows = ['channel\tviews\ttitle\turl'];
  for (const c of chans) {
    try {
      const pl = await api('playlistItems', { part: 'contentDetails', maxResults: 20, playlistId: c.contentDetails.relatedPlaylists.uploads });
      const v = await api('videos', { part: 'snippet,statistics', id: pl.items.map(i => i.contentDetails.videoId).join(',') });
      // under 2 døgn gamle tæller ikke: de har ikke haft tid til at få visninger
      for (const x of v.items) if (Date.now() - Date.parse(x.snippet.publishedAt) > 2 * 864e5) rows.push([clean(c.snippet.title), +x.statistics.viewCount || 0, clean(x.snippet.title), 'https://youtu.be/' + x.id].join('\t'));
    } catch (e) { console.log(c.id, e.message) }
  }
  fs.writeFileSync(path.join(__dirname, '..', dir, 'niche.tsv'), rows.join('\n') + '\n');
  console.log(rows.length - 1 + ' videoer fra ' + chans.length + ' kanaler');
})().catch(e => { console.error(e.message || e); process.exit(1) });
