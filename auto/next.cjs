// Finder næste manus ud fra faste klokkeslæt (dansk tid) i config.json:
//  - "shortHours": timer, hvor en Short fra queue/ skal være ude. Kl. 24 skrives 0.
//  - "longHours": timer, hvor en lang film fra long/ skal være ude (16:9). Mangler der en, springes timen over.
//  - "leadHours": hvor mange timer før videoen må laves.
// GitHub starter ikke præcist, så videoen laves i forvejen og lægges op med "publishAt": YouTube gør den selv offentlig til tiden.
// Et tidspunkt, der er overskredet med under en time, bliver indhentet. Hvert tidspunkt bruges én gang (state.slots).
// Skriver file=, name=, sub=, kind= (short/long), slot= og publishAt= til GITHUB_OUTPUT, eller ingenting.
const fs = require('fs'), path = require('path');
const read = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};

function slotsAround(cfg, now) {
  const H = 3600e3, first = Math.floor(now / H) * H, out = [];
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: cfg.timeZone || 'Europe/Copenhagen', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' });
  for (let t = first; t <= now + (cfg.leadHours ?? 4) * H; t += H) {
    const p = Object.fromEntries(f.formatToParts(new Date(t)).map(x => [x.type, x.value])), hour = +p.hour;
    const kind = (cfg.longHours || []).includes(hour) ? 'long' : (cfg.shortHours || []).includes(hour) ? 'short' : null;
    if (kind) out.push({ slot: `${p.year}-${p.month}-${p.day}T${p.hour}`, kind, publishAt: new Date(t).toISOString() });
  }
  return out;
}
// files = { short: [...], long: [...] }
function pick(cfg, st, files, now) {
  const used = new Set([...(st.slots || []), st.lastSlot]);
  return slotsAround(cfg, now).find(s => !used.has(s.slot) && files[s.kind].length) || null;
}
module.exports = { pick, slotsAround };

if (require.main === module) {
  const dir = process.argv[2] || 'kanal', cfg = read(path.join(dir, 'config.json')), st = read(path.join(dir, 'state.json'));
  const out = s => { console.log(s); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, s + '\n') };
  const force = process.env.FORCE === 'true', SUB = { short: 'queue', long: 'long' };
  if (cfg.paused && !force) { console.log('Sat på pause i config.json'); process.exit(0) }
  const list = sub => fs.existsSync(path.join(dir, sub)) ? fs.readdirSync(path.join(dir, sub)).filter(f => f.endsWith('.json')).sort() : [];
  const files = { short: list('queue'), long: list('long') };
  if (!files.short.length) console.log('::warning::Køen er tom i ' + dir + '/queue');
  const kind = process.env.KIND || 'short';
  const s = force ? (files[kind].length ? { kind, slot: '', publishAt: '' } : null) : pick(cfg, st, files, Date.now());
  if (!s) { console.log('Ingen video skal laves nu'); process.exit(0) }
  const name = files[s.kind][0];
  out('file=' + path.join(dir, SUB[s.kind], name));
  out('name=' + name); out('sub=' + SUB[s.kind]); out('kind=' + s.kind); out('slot=' + s.slot); out('publishAt=' + s.publishAt);
}
