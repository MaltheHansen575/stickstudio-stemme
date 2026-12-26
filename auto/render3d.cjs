// node render3d.cjs tl.json voice.wav ud.mp4 [--stills=t1,t2]   (siden skal køre på :8766)
const { chromium } = require('playwright'); const fs = require('fs'), { spawn } = require('child_process');
const [,, tlf, wav, out, opt] = process.argv; const d = JSON.parse(fs.readFileSync(tlf, 'utf8'));
// SAML=5: optag ikke, men sæt delene ud.del1.mp4 til ud.del5.mp4 (lavet med PART=1/5 osv. på hver sin maskine) sammen med lyden.
// Flere dele på samme maskine hjælper ikke hos GitHub: én optagelse bruger allerede alle kernerne.
const saml = async n => {
  const base = out.replace(/\.[a-z0-9]+$/i, ''), ps = Array.from({ length: n }, (_, i) => `${base}.del${i + 1}`);
  fs.writeFileSync(base + '.dele.txt', ps.map(p => `file '${require('path').resolve(p)}.mp4'\n`).join(''));
  await new Promise((ok, bad) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', base + '.dele.txt', '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('error', bad).on('close', c => c ? bad(new Error(`ffmpeg fejlede (${c})`)) : ok()));
  for (const k of ['cuts', 'sfx']) fs.copyFileSync(`${ps[0]}.${k}.json`, `${base}.${k}.json`);
};
(async () => {
  if (process.env.SAML) return saml(+process.env.SAML);
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: process.env.GPU ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('sidefejl:', e.message)); p.on('console', m => m.type() === 'error' && console.log('konsol:', m.text()));
  await p.goto((process.env.BASE || 'http://localhost:8765') + '/town3d/town3d.html' + (process.env.W ? `?w=${process.env.W}&h=${process.env.H}` : '')); await p.waitForFunction(() => window.SETUP && window.READY); await p.evaluate(() => window.READY);
  const { frames } = await p.evaluate(d => SETUP(d), d);
  if (opt && opt.startsWith('--stills=')) { for (const s of opt.slice(9).split(',')) { const u = await p.evaluate(f => FRAME(f), Math.round(+s * 30)); fs.writeFileSync(out.replace('.mp4', '') + '_' + s + '.jpg', Buffer.from(u.split(',')[1], 'base64')) } await b.close(); return }
  // PART=1/3: tag kun første tredjedel af billederne, uden lyd, så flere maskiner kan dele arbejdet. Uden PART tages alt.
  const [pi, pn] = (process.env.PART || '1/1').split('/').map(Number), f0 = Math.floor(frames * (pi - 1) / pn), f1 = Math.floor(frames * pi / pn);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', ...(process.env.PART ? [] : ['-i', wav]), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', ...(process.env.PART ? [] : ['-c:a', 'aac', '-b:a', '192k', '-shortest']), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) { const u = await p.evaluate(f => FRAME(f), f); if (!ff.stdin.write(Buffer.from(u.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 60 === 0) console.log(f + '/' + frames, ((Date.now() - t0) / 1000 | 0) + 's') }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.writeFileSync(out.replace(/\.[a-z0-9]+$/i, '') + '.cuts.json', JSON.stringify(await p.evaluate(() => CUTS()))); fs.writeFileSync(out.replace(/\.[a-z0-9]+$/i, '') + '.sfx.json', JSON.stringify(await p.evaluate(() => SFX()))); console.log('færdig', ((Date.now() - t0) / 1000 | 0), 's'); await b.close();
})().catch(e => { console.error(e); process.exit(1) });
