// Finder næste manus i køen, hvis der er gået længe nok siden sidste upload.
// Skriver file=<sti> til GITHUB_OUTPUT, eller ingenting hvis der ikke skal laves noget nu.
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'queue';
const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'));
const st = fs.existsSync(path.join(dir, 'state.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')) : {};
const out = s => { console.log(s); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, s + '\n') };
if (cfg.paused) { console.log('Sat på pause i config.json'); process.exit(0) }
if (cfg.startAt && Date.now() < Date.parse(cfg.startAt) && process.env.FORCE !== 'true') { console.log('Starter først ' + cfg.startAt); process.exit(0) }
const gap = (Date.now() - Date.parse(st.lastUpload || 0)) / 3600e3;
if (process.env.FORCE !== 'true' && gap < (cfg.everyHours || 1) - 0.25) { console.log('For tidligt: ' + gap.toFixed(2) + ' timer siden sidste upload'); process.exit(0) }
const files = fs.readdirSync(path.join(dir, 'queue')).filter(f => f.endsWith('.json')).sort();
if (!files.length) { console.log('Køen er tom'); process.exit(0) }
out('file=' + path.join(dir, 'queue', files[0]));
out('name=' + files[0]);
