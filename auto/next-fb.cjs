// Facebook: finder næste manus, hvis et af de faste tidspunkter (dansk tid) er inden for den næste time.
// Skriver file=, name= og slot= (ISO-tid) til GITHUB_OUTPUT, eller ingenting hvis der ikke skal laves noget nu.
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'kanal-fb';
const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'));
const sf = path.join(dir, 'state.json'), st = fs.existsSync(sf) ? JSON.parse(fs.readFileSync(sf, 'utf8')) : {};
const out = s => { console.log(s); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, s + '\n') };
const force = process.env.FORCE === 'true';
if (cfg.paused && !force) { console.log('Sat på pause i config.json'); process.exit(0) }
// dansk klokkeslæt -> rigtig tid (tager højde for sommertid)
const tz = cfg.timeZone || 'Europe/Copenhagen';
function zoned(y, m, d, h) {
  let t = Date.UTC(y, m, d, h);
  for (let k = 0; k < 2; k++) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(new Date(t)).map(x => [x.type, x.value]));
    t += Date.UTC(y, m, d, h) - Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour);
  }
  return t;
}
const now = Date.now(), hours = cfg.hours || [3, 6, 9, 12, 15, 18, 21, 0], within = (cfg.renderMinutesAhead || 125) * 60e3;
let slot = null;
for (let dd = -1; dd <= 1 && !slot; dd++) {
  const b = new Date(now + dd * 864e5);
  const ymd = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(b).map(x => [x.type, x.value]));
  const c = hours.map(h => zoned(+ymd.year, +ymd.month - 1, +ymd.day, h)).filter(t => t > now - 20 * 60e3 && t - now <= within).sort((a, b) => a - b);
  if (c.length) slot = c[0];
}
if (!slot && force) slot = now;
if (!slot) { console.log('Intet tidspunkt inden for den næste time'); process.exit(0) }
if (cfg.startAt && slot < Date.parse(cfg.startAt) && !force) { console.log('Starter først ' + cfg.startAt); process.exit(0) }
if (!force && (st.slots || []).includes(new Date(slot).toISOString())) { console.log('Tidspunktet er allerede brugt'); process.exit(0) }
const files = fs.readdirSync(path.join(dir, 'queue')).filter(f => f.endsWith('.json')).sort();
if (!files.length) { console.log('::warning::Køen er tom i ' + dir + '/queue - ingen video kan laves'); process.exit(0) }
out('file=' + path.join(dir, 'queue', files[0]));
out('name=' + files[0]);
out('slot=' + new Date(slot).toISOString());
