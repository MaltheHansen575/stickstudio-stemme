// Laver én video fra et manus (JSON) med stemme-siden i en usynlig Chromium.
// Brug: node auto/render.cjs manus.json ud.mp4   (siden skal køre på http://localhost:8765)
const { chromium } = require('playwright');
const fs = require('fs'), zlib = require('zlib');
const [,, file, out] = process.argv;
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const data = { v: d.v, l: d.l, st: d.st || 'cine', sg: d.sg || '', ti: d.ti || '', b: d.b };
if (d.a) data.a = d.a;
const hash = zlib.deflateRawSync(Buffer.from(JSON.stringify(data)), { level: 9 }).toString('base64url');
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ acceptDownloads: true, viewport: { width: 1000, height: 900 } });
  p.on('pageerror', e => console.log('sidefejl:', e.message));
  await p.goto('http://localhost:8765/stemme.html#p=' + hash);
  await p.waitForSelector('#make');
  // cirka 3,2 ord i sekundet, som de mest sete videoer. "speed" i manus kan være 0.9, 1, 1.1 eller 1.25
  await p.selectOption('#aiSpeed', String(d.speed || 1.1));
  const dl = p.waitForEvent('download', { timeout: (+process.env.RENDER_MIN || 40) * 60e3 });
  await p.click('#make');
  const iv = setInterval(async () => {
    let s = ''; try { s = await p.textContent('#state'); console.log(((Date.now() - t0) / 1000 | 0) + 's', s) } catch (e) {}
    // stemmen kom ikke i gang: stop nu, ellers venter vi flere timer på ingenting
    if (/could not start/.test(s)) { console.error('::error::AI-stemmen ' + d.v + ' kunne ikke starte'); process.exit(1) }
  }, 30000);
  const f = await dl; await f.saveAs(out); clearInterval(iv);
  console.log('færdig på', ((Date.now() - t0) / 1000 | 0), 'sek.'); await b.close();
})().catch(e => { console.error(e); process.exit(1) });
