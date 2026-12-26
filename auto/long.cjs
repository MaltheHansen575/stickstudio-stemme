// Laver manus til en lang samlevideo (16:9) ud fra kanalens korte manus.
// Brug: node auto/long.cjs stick|town ud.json
//   stick: én hel 5-delt serie fra kanal/ som "Full Story".
//   town:  8 historier fra town/ som "In This Town Stories Compilation".
// town tager kun manus, der allerede er lagt op (done/). stick tager helst dem, ellers fra køen. Husker brugte i <mappe>/long.json.
// Skriver name=<nøgle> til GITHUB_OUTPUT.
const fs = require('fs'), path = require('path'), worldOf = require('./world.cjs');
const [,, kind, out] = process.argv;
const dir = path.join(__dirname, '..', kind === 'town' ? 'town' : 'kanal');
const stF = path.join(dir, 'long.json'), st = fs.existsSync(stF) ? JSON.parse(fs.readFileSync(stF, 'utf8')) : { used: [], uploads: [] };
const list = sub => fs.existsSync(path.join(dir, sub)) ? fs.readdirSync(path.join(dir, sub)).filter(f => f.endsWith('.json')).sort().map(f => ({ f, p: path.join(dir, sub, f), sub })) : [];
const all = [...list('done'), ...list('queue')];
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const emit = s => { console.log(s); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, s + '\n') };

if (kind !== 'town') {
  // serier: <dato>-<bogstav>-<navn>-<del>.json
  const series = {};
  for (const x of all) { const m = x.f.match(/^(.*)-(\d+)\.json$/); if (!m) continue; (series[m[1]] ||= {})[+m[2]] = x }
  const keys = Object.keys(series).filter(k => !st.used.includes(k) && [1, 2, 3, 4, 5].every(n => series[k][n]))
    .sort((a, b) => (series[b][5].sub === 'done') - (series[a][5].sub === 'done') || a.localeCompare(b));
  if (!keys.length) { console.log('Ingen hel serie at samle'); process.exit(0) }
  const k = keys[0], parts = [1, 2, 3, 4, 5].map(n => read(series[k][n].p));
  const b = [];
  parts.forEach((d, i) => d.b.forEach((x, j) => {
    const y = JSON.parse(JSON.stringify(x));
    if (j === d.b.length - 1 && i < 4) y[0] = String(y[0]).replace(/\s*Follow for part \w+[.!]?\s*$/i, '').trim();
    b.push(y)
  }));
  const base = String(parts[0].ti || '').replace(/\s*\(Part \d+\)\s*$/i, '').trim();
  const y0 = parts[0].yt || {};
  const title = (base + ' (Full Story)').slice(0, 100);
  const d = { v: parts[0].v, l: parts[0].l, st: parts[0].st || 'cine', a: '16:9', sg: parts[0].sg, ti: title, musicMood: parts[0].musicMood, b,
    yt: { title, description: `The whole survival story in one video: all 5 parts, start to finish.\n\n${(y0.description || '').split('\n')[0]}\n\nWould you have made it? Tell me in the comments, and subscribe for a new survival story every day.\n#survival #stickman #animation #fullstory`, tags: [...new Set([...(y0.tags || []).filter(t => t !== 'shorts'), 'full story', 'survival story', 'stickman animation'])].slice(0, 15) } };
  fs.writeFileSync(out, JSON.stringify(d)); emit('name=' + k);
} else {
  const soon = new Set((JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')).uploads || []).filter(u => Date.parse(u.at) > Date.now()).map(u => u.file));
  const free = list('done').filter(x => !st.used.includes(x.f) && !soon.has(x.f)); // kun historier, der allerede er ude som Shorts
  if (free.length < 6) { console.log('For få historier at samle'); process.exit(0) }
  const pick = free.slice(0, 8), ds = pick.map(x => read(x.p)), b = [];
  ds.forEach(d => d.b.forEach((x, j) => { const y = JSON.parse(JSON.stringify(x)); y[3] = Object.assign({}, y[3]); if (d.rule) y[3].rule = y[3].rule ?? d.rule; y[3].world = worldOf(d, x); if (d.landmark) y[3].landmark ??= d.landmark; if (j === 0) { if (d.hook) y[3].hook = d.hook; y[3].shot = y[3].shot || 'medium'; y[3].storyStart = true } b.push(y) }));
  const n = (st.uploads || []).length + 1;
  const rules = ds.map(d => String((d.yt && d.yt.title) || d.ti).replace(/\s*[#].*$/, '').trim());
  const title = `In This Town Stories Compilation #${n} | ${ds.length} Strange Town Rules`.slice(0, 100);
  const d = { v: ds[0].v, l: ds[0].l, st: 'cine', sg: ds[0].sg, ti: title, rate: 1.32, b,
    yt: { title, description: `${ds.length} towns, ${ds.length} strange rules, ${ds.length} twists, all in one video.\n\n` + rules.map((r, i) => `${i + 1}. ${r}`).join('\n') + `\n\nWhich rule would YOUR town have? Tell us in the comments!\n#inthistown #animation #story #compilation`, tags: ['in this town', 'in this town compilation', 'animation', 'story', 'compilation', 'town rules'] } };
  fs.writeFileSync(out, JSON.stringify(d)); emit('name=' + pick.map(x => x.f).join(','));
}
