// Finder udkast i */kladde, der ikke er bedømt i deres nuværende udgave. Brug: node auto/kladder.cjs rapportmappe  -> JSON-liste
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const rep = process.argv[2] || 'rapporter', out = [];
for (const c of ['town', 'kanal']) { const d = path.join(c, 'kladde'); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter(f => f.endsWith('.json')).sort()) {
    const file = path.join(d, f), sha = crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');
    let old; try { old = JSON.parse(fs.readFileSync(path.join(rep, c, f))) } catch {}
    if (!old || old.sha !== sha) out.push({ file, kanal: c, name: f.slice(0, -5), sha });
  } }
// GitHub har 20 maskiner ad gangen; resten tages i næste kørsel
console.log(JSON.stringify(out.slice(0, 20)));
