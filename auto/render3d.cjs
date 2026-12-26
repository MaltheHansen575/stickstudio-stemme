// node render3d.cjs tl.json voice.wav ud.mp4 [--stills=t1,t2]   (siden skal køre på :8766)
const { chromium } = require('playwright'); const fs = require('fs'), { spawn } = require('child_process');
const [,, tlf, wav, out, opt] = process.argv; const d = JSON.parse(fs.readFileSync(tlf, 'utf8'));
// Uden PART deles optagelsen i op til 3 dele, der kører samtidig og sættes sammen til sidst (ca. 3 gange så hurtigt på 4 kerner)
const split = async n => {
  const base = out.replace(/\.[a-z0-9]+$/i, ''), ps = Array.from({ length: n }, (_, i) => `${base}.del${i + 1}`);
  const run = (cmd, a, env) => new Promise((ok, bad) => spawn(cmd, a, { stdio: 'inherit', env: { ...process.env, ...env } }).on('error', bad).on('close', c => c ? bad(new Error(`${cmd} fejlede (${c})`)) : ok()));
  await Promise.all(ps.map((p, i) => run(process.execPath, [__filename, tlf, wav, p + '.mp4'], { PART: `${i + 1}/${n}` })));
  fs.writeFileSync(base + '.dele.txt', ps.map(p => `file '${require('path').resolve(p)}.mp4'\n`).join(''));
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', base + '.dele.txt', '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);
  for (const k of ['cuts', 'sfx']) fs.copyFileSync(`${ps[0]}.${k}.json`, `${base}.${k}.json`);
  for (const p of ps) for (const e of ['.mp4', '.cuts.json', '.sfx.json']) fs.rmSync(p + e);
  fs.rmSync(base + '.dele.txt');
};
(async () => {
  const dele = Math.min(3, require('os').cpus().length - 1);
  if (!opt && !process.env.PART && !process.env.GPU && dele > 1) return split(dele);
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: process.env.GPU ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('sidefejl:', e.message)); p.on('console', m => m.type() === 'error' && console.log('konsol:', m.text()));
  await p.goto((process.env.BASE || 'http://localhost:8765') + '/town3d/town3d.html' + (process.env.W ? `?w=${process.env.W}&h=${process.env.H}` : '')); await p.waitForFunction(() => window.SETUP && window.READY); await p.evaluate(() => window.READY);
  const { frames } = await p.evaluate(d => SETUP(d), d);
  if (opt && opt.startsWith('--stills=')) { for (const s of opt.slice(9).split(',')) { const u = await p.evaluate(f => FRAME(f), Math.round(+s * 30)); fs.writeFileSync(out.replace('.mp4', '') + '_' + s + '.jpg', Buffer.from(u.split(',')[1], 'base64')) } await b.close(); return }
  // PART=1/3: tag kun første tredjedel af billederne, uden lyd, så flere kan køre samtidig. Uden PART tages alt.
  const [pi, pn] = (process.env.PART || '1/1').split('/').map(Number), f0 = Math.floor(frames * (pi - 1) / pn), f1 = Math.floor(frames * pi / pn);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', ...(process.env.PART ? [] : ['-i', wav]), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', ...(process.env.PART ? [] : ['-c:a', 'aac', '-b:a', '192k', '-shortest']), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) { const u = await p.evaluate(f => FRAME(f), f); if (!ff.stdin.write(Buffer.from(u.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 60 === 0) console.log(f + '/' + frames, ((Date.now() - t0) / 1000 | 0) + 's') }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.writeFileSync(out.replace(/\.[a-z0-9]+$/i, '') + '.cuts.json', JSON.stringify(await p.evaluate(() => CUTS()))); fs.writeFileSync(out.replace(/\.[a-z0-9]+$/i, '') + '.sfx.json', JSON.stringify(await p.evaluate(() => SFX()))); console.log('færdig', ((Date.now() - t0) / 1000 | 0), 's'); await b.close();
})().catch(e => { console.error(e); process.exit(1) });
