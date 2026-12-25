// Flytter et manus til done/ og skriver uploadet i state.json. Brug: node auto/done.cjs <mappe> <undermappe> <navn> <video-id> <kind> <slot> <publishAt>
// "at" er tidspunktet, hvor videoen er offentlig.
const fs = require('fs'), path = require('path');
const [,, dir, sub, name, id, kind, slot, publishAt] = process.argv;
const f = path.join(dir, 'state.json'), s = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}, now = new Date().toISOString();
fs.mkdirSync(path.join(dir, 'done'), { recursive: true });
fs.renameSync(path.join(dir, sub, name), path.join(dir, 'done', name));
s.lastUpload = now;
if (slot) { s.lastSlot = slot; s.slots = (s.slots || []).concat(slot).slice(-60) }
s.uploads = (s.uploads || []).concat({ file: name, id, kind, at: publishAt > now ? publishAt : now }).slice(-400);
fs.writeFileSync(f, JSON.stringify(s, null, 1));
