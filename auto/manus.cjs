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
    if (d.st === 'blok') { blok(d, b, err, warn); done(); continue }
    if (d.st === 'toy') { toy(d, b, err, warn); done(); continue }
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

  function blok(d, b, err, warn) {
    const O = JSON.parse(fs.readFileSync(path.join(__dirname, '../blok/ord.json'), 'utf8')), cast = d.cast || {}, words = b.map(x => x[0]).join(' ').split(/\s+/).length;
    const one = (w, list, v, what) => { if (!list.includes(v)) err.push(`${w}: ukendt ${what} "${v}"`) }, N = /^-?\d*\.?\d+$/;
    if (!(d.yt && d.yt.title && d.yt.description && d.yt.tags)) err.push('mangler yt.title, yt.description eller yt.tags');
    else if (d.yt.title.length > 100) err.push('titlen er over 100 tegn');
    if (words < 110 || words > 190) warn.push(`${words} ord (mål 120-175, så filmen bliver 45-58 s)`);
    Object.entries(cast).forEach(([n, a]) => one('cast ' + n, O.figurer, a, 'figur'));
    let run = 0, last = '', n = 0;
    b.forEach((x, i) => { const w = 'beat ' + (i + 1), s = x[3] || {}, shots = s.shots || [];
      if (!x[0] || !String(x[0]).trim()) err.push(w + ': ingen tale');
      if (/—|–/.test(x[0])) warn.push(w + ': tankestreg i talen');
      if (!shots.length) err.push(w + ': mangler "shots"');
      if (String(x[0]).split(/\s+/).length > 12 && shots.length < 2) warn.push(w + ': over 12 ord og kun ét klip');
      shots.forEach((k, j) => { const q = `${w}.${j + 1}`, [cam, tg] = String(k.cam || 'two').split(':'), who = k.who || {}; n++;
        one(q, O.steder, k.at || s.at || 'street', 'sted'); one(q, O.kamera, cam, 'kamera'); [k.time, s.time].filter(Boolean).forEach(v => one(q, O.tid, v, 'tid')); if (k.weather) one(q, O.vejr, k.weather, 'vejr');
        if (k.weather && ['kitchen', 'bakery', 'room'].includes(k.at || s.at)) err.push(q + ': vejr virker kun ude');
        if (tg && !who[tg]) err.push(`${q}: kameraet ser på "${tg}", som ikke er i klippet`);
        if (!Object.keys(who).length && !['goose', 'fly', 'back'].includes(cam)) err.push(q + ': ingen figurer i klippet');
        Object.entries(who).forEach(([p, a]) => { one(q, O.figurer, cast[p] || p, 'figur');
          String(a).split(/\s+/).filter(Boolean).forEach(v => { const [key, val] = v.split('='), L = (val || '').split('>');
            if (val === undefined) return one(q, O.flag, key, 'ord'); if (O.tal.includes(key)) return L.length > 2 || L.some(z => !N.test(z)) ? err.push(`${q}: "${v}" skal være et tal eller fra>til`) : 0;
            if (key === 'face') return L.forEach(z => one(q, O.ansigter, z, 'ansigt')); if (['arm', 'armL', 'armR'].includes(key)) return L.forEach(z => one(q, O.arme, z, 'arm')); if (['hold', 'holdL'].includes(key)) return one(q, O.ting, val, 'ting'); if (!['sign', 'signcol'].includes(key)) err.push(`${q}: ukendt ord "${key}"`) }) });
        const look = cam + JSON.stringify(who); if (look === last) warn.push(q + ': samme billede som før'); last = look });
      const say = String(x[0]).toLowerCase(), all = JSON.stringify(shots), miss = O.ting.filter(p => new RegExp(`\\b${p}s?\\b`).test(say) && !all.includes('=' + p)); if (miss.length) warn.push(`${w}: nævner ${miss.join(', ')}, men viser det ikke`) });
    if (n < b.length * 1.3) warn.push(`${n} klip til ${b.length} sætninger (mål mindst ${Math.ceil(b.length * 1.3)})`);
  }

  function toy(d, b, err, warn) {
    // listerne læses fra motoren selv, så de ikke kan komme ud af takt
    const eng = fs.readFileSync(path.join(__dirname, '../film/src/scene.js'), 'utf8'), mk = fs.readFileSync(path.join(__dirname, '../film/make.py'), 'utf8');
    const keys = (from, to) => [...eng.slice(eng.indexOf(from), eng.indexOf(to)).matchAll(/^  (\w+):/gm)].map(m => m[1]);
    const ACT = keys('const ACTIONS={', 'const RESET='), SET = keys('const PLACE={', 'const SETOF='), THING = ['fish', 'picture', 'sandwich', 'cracker', 'stroller', ...keys('const THINGS={', 'const mark=')];
    const WHO = ['max', 'bruno', 'dee'], CAM = [...WHO, 'two', 'wide', 'fish', 'prop', 'bell', 'clock', 'tap'], FX = ['zoom', 'shake', 'tilt', '!', '?', 'sweat'], SFX = [...mk.matchAll(/^        '(\w+)': lambda/gm)].map(m => m[1]);
    const words = b.map(x => x[0]).join(' ').split(/\s+/).length;
    if (!(d.yt && d.yt.title && d.yt.description && d.yt.tags)) err.push('mangler yt.title, yt.description eller yt.tags');
    else if (d.yt.title.length > 100) err.push('titlen er over 100 tegn');
    if (words < 130 || words > 215) warn.push(`${words} ord (mål 150-200, så filmen bliver 40-55 s)`);
    if (!(b[0] && b[0][1] && b[0][1].set)) err.push('beat 1 skal have "set"');
    const one = (w, list, v, what) => { if (!list.includes(v)) err.push(`${w}: ukendt ${what} "${v}"`) };
    b.forEach((x, i) => { const w = 'beat ' + (i + 1), o = x[1] || {};
      if (!x[0] || !String(x[0]).trim()) err.push(w + ': ingen tale');
      if (/—|–/.test(x[0])) warn.push(w + ': tankestreg i talen');
      Object.keys(o).forEach(k => one(w, [...WHO, 'set', 'cast', 'cam', 'fx', 'sfx', 'fish', 'props', 'night', 'who', 'quiet', 'pause', 'speed', 'sid'], k, 'felt'));
      if (o.set) one(w, SET, o.set, 'sted');
      WHO.forEach(n => { if (o[n]) one(w, ACT, o[n], 'udtryk') });
      [].concat(o.cast || [], o.who || []).forEach(n => one(w, WHO, n, 'figur'));
      [].concat(o.cam || []).forEach(c => one(w, CAM, c.split('@')[0].replace('!', ''), 'billede'));
      (o.fx || []).forEach(v => one(w, FX, v, 'effekt'));
      (o.sfx || []).forEach(v => one(w, SFX, v.split('@')[0], 'lyd'));
      (o.props || []).forEach(v => one(w, THING, v.split('@')[0], 'ting'));
      if (o.fish) one(w, ['swim', 'still', 'asleep', 'wild'], o.fish, 'fisk');
      if (String(x[0]).split(/\s+/).length > 18) warn.push(w + ': over 18 ord, del den i to, så der sker noget nyt') });
  }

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
