// Finder næste manus. Kører hver time (GitHub Actions) og vælger ud fra dansk klokkeslæt:
//  - timer i "longHours": en lang film fra kanal/long/ (16:9, 8-10 min)
//  - timer i "skipHours": ingenting (pause)
//  - alle andre timer: en Short fra kanal/queue/
//  - "longFallback": false = lav ikke en Short, når der mangler en lang film
// Hver time bruges højst én gang (state.lastSlot), så en lang film, der tager over en time
// at lave, ikke får den næste time til at blive sprunget over.
// Skriver file=, name=, kind= (short/long) og slot= til GITHUB_OUTPUT, eller ingenting.
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'kanal';
const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'));
const st = fs.existsSync(path.join(dir, 'state.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')) : {};
const out = s => { console.log(s); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, s + '\n') };
const force = process.env.FORCE === 'true';
if (cfg.paused && !force) { console.log('Sat på pause i config.json'); process.exit(0) }
if (cfg.startAt && Date.now() < Date.parse(cfg.startAt) && !force) { console.log('Starter først ' + cfg.startAt); process.exit(0) }
const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: cfg.timeZone || 'Europe/Copenhagen', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value]));
const hour = +p.hour, slot = `${p.year}-${p.month}-${p.day}T${p.hour}`;
if (!force && st.lastSlot === slot) { console.log('Denne time er allerede brugt: ' + slot); process.exit(0) }
// gammel opsætning uden lastSlot: hold mindst ca. en time mellem uploads
if (!force && !st.lastSlot && (Date.now() - Date.parse(st.lastUpload || 0)) / 3600e3 < (cfg.everyHours || 1) - 0.25) { console.log('For tidligt'); process.exit(0) }
const want = process.env.KIND || ((cfg.longHours || []).includes(hour) ? 'long' : (cfg.skipHours || []).includes(hour) ? 'skip' : 'short');
if (want === 'skip') { console.log('Pausetime kl. ' + hour); process.exit(0) }
const list = sub => fs.existsSync(path.join(dir, sub)) ? fs.readdirSync(path.join(dir, sub)).filter(f => f.endsWith('.json')).sort() : [];
let kind = want, sub = kind === 'long' ? 'long' : 'queue', files = list(sub);
if (!files.length && kind === 'long' && cfg.longFallback !== false) { console.log('Ingen lange film i kø, laver en Short i stedet'); kind = 'short'; sub = 'queue'; files = list(sub) }
if (!files.length) { console.log('::warning::Køen er tom i ' + dir + '/' + sub + ' - ingen video kan laves'); process.exit(0) }
out('file=' + path.join(dir, sub, files[0]));
out('name=' + files[0]);
out('sub=' + sub);
out('kind=' + kind);
out('slot=' + slot);
