// Stillbilleder af et Stickmind-manus uden at lave stemme eller video. Brug: node auto/stills.cjs manus.json udmappe [antal]   (siden skal køre på :8765)
const { chromium } = require('playwright'); const fs = require('fs');
const [,, file, out, max = 24] = process.argv, d = JSON.parse(fs.readFileSync(file, 'utf8'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('sidefejl:', e.message));
  await p.goto('http://localhost:8765/stemme.html'); await p.evaluate(() => Promise.all(['700 40px Quicksand', '900 40px "Sofia Sans Condensed"'].map(f => document.fonts.load(f))));
  fs.mkdirSync(out, { recursive: true });
  const r = await p.evaluate(([d, max]) => {
    cineSetLand(d.a === '16:9'); const c = document.createElement('canvas'); c.width = VW() * .75; c.height = VH() * .75; const x = c.getContext('2d');
    const beats = d.b.map(q => ({ say: q[0], onscreen: q[1], day: q[2], scene: q[3] })); let t = 0;
    const tl = beats.map(q => { const w = q.say.split(/\s+/), dur = w.length / 3.2 + .3, r = { start: t, dur, words: w.map((s, i) => ({ w: s, s: i / 3.2, e: (i + 1) / 3.2 })) }; t += dur; return r });
    const o = { style: 'cine', sig: sigOf(d.sg || '') }, n = Math.min(max, 60), res = [];
    for (let i = 0; i < n; i++) { cinePaint(x, beats, tl, i ? (i + .45) / n * t : 0, o); res.push(c.toDataURL('image/jpeg', .85)) }
    return res;
  }, [d, +max]);
  r.forEach((u, i) => fs.writeFileSync(`${out}/s${String(i).padStart(2, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'))); await b.close();
})().catch(e => { console.error(e); process.exit(1) });
