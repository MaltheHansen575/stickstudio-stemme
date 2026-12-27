// Tjekker manus til alle kanaler, FØR de lægges i kø. Brug: node auto/manus.cjs town/queue/*.json kanal/queue/*.json kanal/long/*.json
// Filer i en mappe under town/ tjekkes som In This Town (3D), alle andre som stickman.
// Fejl (exit 1): ukendte steder, figurer, effekter eller rekvisitter, forkert format. Advarsel: billederne viser ikke det, der fortælles.
const fs = require('fs'), path = require('path');
(async () => {
  // rules.js er et ES-modul; læses som tekst, så det virker i alle Node-versioner
  const src = fs.readFileSync(path.join(__dirname, '../town3d/rules.js'), 'utf8');
  const R = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  const ws = fs.readFileSync(path.join(__dirname, '../town3d/worlds.js'), 'utf8'), wn = k => ws.match(new RegExp(`const ${k} = \\[(.*?)\\]`))[1].match(/\w+/g), WORLDS = wn('WORLDS'), MARKS = wn('LANDMARKS');
  const ENV = fs.readFileSync(path.join(__dirname, '../town3d/town3d.js'), 'utf8').match(/const ENV = \[(.*?)\]/)[1].match(/\w+/g), SHOTS = [...ENV, 'drop', 'wide', 'medium', 'close', 'low', 'over', 'react'];
  const stick = fs.readFileSync(path.join(__dirname, '../stick.js'), 'utf8'), names = k => stick.match(new RegExp(`const ${k}=\\[(.*?)\\]`))[1].match(/\w+/g);
  const SETS = names('SETS'), ACTS = names('ACTS'), PROPS = names('PROPS'), LOOKS = fs.readFileSync(path.join(__dirname, '../cine.js'), 'utf8').match(/const CINE_LOOKS=\[(.*?)\]/)[1].match(/\w+/g);
  let bad = 0; const seen = {};
  for (const f of process.argv.slice(2)) {
    const err = [], warn = []; let d; try { d = JSON.parse(fs.readFileSync(f, 'utf8')) } catch (e) { console.log(`FEJL ${f}: ${e.message}`); bad++; continue }
    const b = d.b || [], mods = (m, n) => Object.entries(m).forEach(([k, v]) => { if (!R.MODS.includes(k)) err.push(`beat ${n}: ukendt effekt "${k}"`); if (k === 'hold' && !R.HOLDS.includes(v)) err.push(`beat ${n}: ukendt ting i hånden "${v}"`); if (k === 'face' && !R.FACES.includes(v)) err.push(`beat ${n}: ukendt ansigt "${v}"`) });
    const same = String(d.ti).toLowerCase(), done = () => { if (seen[same]) err.push('samme titel som ' + seen[same]); seen[same] = f; console.log(`${err.length ? 'FEJL' : 'ok  '} ${path.basename(f)}`); err.forEach(e => console.log('   FEJL ' + e)); warn.forEach(w => console.log('   obs  ' + w)); bad += err.length ? 1 : 0 };
    if (!path.resolve(f).split(path.sep).includes('town')) { stickman(d, b, err, warn); done(); continue }
    if (b.length < 12 || b.length > 20) warn.push(`${b.length} beats (mål 16-20)`);
    if (!d.world) warn.push('mangler "world" (videoens egen by)');
    [d, ...b.map(x => x[3] || {})].forEach((q, i) => { const w = i ? 'beat ' + i : 'manus'; if (q.world && !WORLDS.includes(q.world)) err.push(`${w}: ukendt verden "${q.world}"`); if (q.landmark && !MARKS.includes(q.landmark)) err.push(`${w}: ukendt vartegn "${q.landmark}"`); (q.shots || []).forEach(k => { if (!SHOTS.includes(k)) err.push(`${w}: ukendt billede "${k}"`) }) });
    if (!(d.yt && d.yt.title && d.yt.description)) err.push('mangler yt.title eller yt.description');
    if (d.yt && d.yt.title.length > 100) err.push('titlen er over 100 tegn');
    if (d.rule) mods(R.parseMods(d.rule), 'rule');
    let plain = 0;
    b.forEach((x, i) => { const n = i + 1, s = x[3] || {}, c = (s.cast || []).map(R.parseActor);
      if (!x[0] || !String(x[0]).trim()) err.push(`beat ${n}: ingen tale`);
      if (/—|–/.test(x[0])) warn.push(`beat ${n}: tankestreg i talen`);
      c.forEach(a => { if (!R.KINDS.includes(a.kind)) err.push(`beat ${n}: ukendt figur "${a.kind}"`); if (a.act && !R.ACTS.includes(a.act)) err.push(`beat ${n}: ukendt handling "${a.act}"`); mods(a.mods, n) });
      (s.props || []).forEach(p => { if (!R.PROPS.includes(p.split('@')[0])) err.push(`beat ${n}: ukendt rekvisit "${p}"`) });
      if (s.face && !R.FACES.includes(s.face)) err.push(`beat ${n}: ukendt ansigt "${s.face}"`);
      if (s.weather && !R.WEATHER.includes(s.weather)) err.push(`beat ${n}: ukendt vejr "${s.weather}"`);
      if (s.crowd && !R.ACTS.includes(s.crowd.act || 'cheer')) err.push(`beat ${n}: ukendt handling i crowd`);
      const shows = c.some(a => Object.keys(a.mods).some(k => !['at', 'face', 'turn', 'free', 'emo', 'scale'].includes(k)) || (d.rule && a.kind !== 'hero' && !a.mods.free)) || (s.props || []).length || s.weather || s.crowd || s.count || s.wind || s.world || (s.shots || []).some(k => ENV.includes(k));
      if (!shows) { plain++; if (i < 6) warn.push(`beat ${n}: billedet viser kun en figur, ikke det der fortælles`) }
      if (i === 0 && c.length < 2) warn.push('beat 1: vis reglen med mindst én anden figur ved siden af hovedpersonen') });
    if (plain > 5) warn.push(`${plain} beats uden noget særligt i billedet (højst 5)`);
    done();
  }
  process.exit(bad ? 1 : 0);

  function stickman(d, b, err, warn) {
    const wide = d.a === '16:9', meta = d.fb || d.yt, words = b.map(x => x[0]).join(' ').split(/\s+/).length;
    if (!(meta && meta.title && meta.description)) err.push('mangler titel eller beskrivelse (yt/fb)');
    else if (meta.title.length > 100) err.push('titlen er over 100 tegn');
    if (!b.length) err.push('ingen beats');
    if (!d.sg) warn.push('mangler "sg" (hovedpersonens faste kendetegn)');
    if (!wide && (words < 120 || words > 210)) warn.push(`${words} ord (mål 150-190)`);
    if (wide && words < 1500) warn.push(`${words} ord (lange film skal have mindst 1.500)`);
    let run = 0, last = '';
    b.forEach((x, i) => { const n = i + 1, s = x[3] || {}, props = s.props || [], say = String(x[0] || '').toLowerCase();
      if (!say.trim()) err.push(`beat ${n}: ingen tale`);
      if (/—|–/.test(say)) warn.push(`beat ${n}: tankestreg i talen`);
      if (!SETS.includes(s.set)) err.push(`beat ${n}: ukendt sted "${s.set}"`);
      if (s.look && !LOOKS.includes(s.look)) err.push(`beat ${n}: ukendt look "${s.look}"`);
      if (!ACTS.includes(s.act)) err.push(`beat ${n}: ukendt handling "${s.act}"`);
      props.forEach(p => { if (!PROPS.includes(p)) err.push(`beat ${n}: ukendt rekvisit "${p}"`) });
      // nævnes en ting, som motoren kan tegne, skal den også ses
      const miss = ['zombie', 'dog', 'fire', 'radio', 'map', 'flashlight', 'phone', 'tent', 'backpack'].filter(p => new RegExp(`\\b${p}s?\\b`).test(say) && !props.includes(p) && !(p === 'fire' && s.look === 'blaze') && !(p === 'zombie' && s.look === 'horde'));
      if (miss.length) warn.push(`beat ${n}: nævner ${miss.join(', ')}, men viser det ikke`);
      const look = s.set + s.act + props.join(); run = look === last ? run + 1 : 1; last = look;
      if (run === 3) warn.push(`beat ${n}: samme billede tre gange i træk`) });
  }
})();
