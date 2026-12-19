// Stickstudio Stemme: gør et manuskript fra Stickstudio til en video med AI-stemme.
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
Object.assign(T, {
  sTitle: ['Giv din video en AI-stemme', 'Give your video an AI voice', 'Gib deinem Video eine KI-Stimme', 'Dale a tu vídeo una voz IA'],
  sLead: ['Dit manuskript fra Stickstudio er klar. Vælg en stemme, og tryk på knappen. Så laver siden en færdig video med stickman-scener, undertekster og AI-stemme. Alt sker i din egen browser.', 'Your Stickstudio script is ready. Pick a voice and press the button. The page makes a finished video with stickman scenes, subtitles and AI voice. Everything happens in your own browser.', 'Dein Stickstudio-Skript ist bereit. Wähle eine Stimme und drück den Knopf. Die Seite macht ein fertiges Video mit Strichmännchen-Szenen, Untertiteln und KI-Stimme, direkt in deinem Browser.', 'Tu guion de Stickstudio está listo. Elige una voz y pulsa el botón. La página crea un vídeo con escenas, subtítulos y voz IA, todo en tu navegador.'],
  sNoData: ['Der kom ikke noget manuskript med, så du ser et eksempel. Åbn siden fra knappen i Stickstudio for at bruge dit eget.', 'No script came along, so you are seeing an example. Open this page from the button in Stickstudio to use your own.', 'Es kam kein Skript mit, daher siehst du ein Beispiel. Öffne die Seite über den Knopf in Stickstudio.', 'No llegó ningún guion, así que ves un ejemplo. Abre esta página desde el botón de Stickstudio.'],
  sVoice: ['AI-stemme', 'AI voice', 'KI-Stimme', 'Voz IA'],
  sMake: ['Lav video med AI-stemme', 'Make video with AI voice', 'Video mit KI-Stimme erstellen', 'Crear vídeo con voz IA'],
  sFoot: ['Stemmer: Kokoro-82M (Apache 2.0) og Piper (CC0). Tekst til lyd: eSpeak NG. Intet sendes til en server.', 'Voices: Kokoro-82M (Apache 2.0) and Piper (CC0). Text to sound: eSpeak NG. Nothing is sent to a server.', 'Stimmen: Kokoro-82M (Apache 2.0) und Piper (CC0). Text zu Laut: eSpeak NG. Nichts wird an einen Server gesendet.', 'Voces: Kokoro-82M (Apache 2.0) y Piper (CC0). Texto a sonido: eSpeak NG. Nada se envía a un servidor.']
});

let cur = null, lastVideo = null;
const drawOpts = () => ({ style: cur?.input?.style || 'classic', sig: sigOf(cur?.input?.sig || ''), dayWord: t('day') });
const fileBase = () => String(cur?.res?.title || 'stickstudio').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 50) || 'stickstudio';

// ---------- manuskriptet fra linket ----------
function b64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u }
async function readHash() {
  const h = location.hash.slice(1), m = h.match(/^(p|j)=(.+)$/);
  if (!m) return null;
  try {
    let bytes = b64u(m[2]);
    if (m[1] === 'p') bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const d = JSON.parse(new TextDecoder().decode(bytes));
    const beats = (d.b || []).slice(0, 40).map(x => ({ say: String(x[0] || ''), onscreen: String(x[1] || ''), day: x[2] || '', scene: x[3] && typeof x[3] === 'object' ? x[3] : {} }));
    if (!beats.length) return null;
    return { voice: String(d.v || ''), input: { lang: ['da', 'en', 'de', 'es'].includes(d.l) ? d.l : 'en', style: String(d.st || 'classic'), sig: String(d.sg || '') }, res: { title: String(d.ti || ''), beats } };
  } catch (e) { return null }
}

// ---------- forhåndsvisning ----------
const P = { cv: $('pv'), time: 0, playing: false, last: 0, beats: null, tl: null, total: 1,
  load() { this.beats = cur.res.beats; this.tl = timeline(this.beats); this.total = this.tl.at(-1).start + this.tl.at(-1).dur; this.time = 0; this.resize(); this.play() },
  resize() { const r = devicePixelRatio > 1 ? 2 : 1, w = Math.round((this.cv.clientWidth || 300) * r); if (w && this.cv.width !== w) { this.cv.width = w; this.cv.height = Math.round(w * 16 / 9) } this.draw() },
  draw() { if (!this.beats) return; const f = paint(this.cv.getContext('2d'), this.beats, this.tl, this.time, Object.assign(drawOpts(), { bars: true })); markLine(f.i) },
  play() { if (this.playing) return; this.playing = true; this.last = performance.now(); $('pvPlay').textContent = t('pause'); requestAnimationFrame(tick) },
  pause() { this.playing = false; $('pvPlay').textContent = t('play') }
};
function tick(now) { if (!P.playing) return; P.time += Math.min(.1, (now - P.last) / 1000); P.last = now; if (P.time >= P.total) P.time = 0; P.draw(); requestAnimationFrame(tick) }
$('pvPlay').addEventListener('click', () => P.playing ? P.pause() : P.play());
addEventListener('resize', () => P.resize());
let lastLine = -1;
function markLine(i) { if (i === lastLine) return; lastLine = i; [...$('script').children].forEach((li, k) => li.classList.toggle('on', k === i)) }

// ---------- lyd ----------
let _ac = null;
function getAC() { if (!_ac) { try { _ac = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { _ac = null } } return _ac }
['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, () => { const ac = getAC(); if (ac && ac.state !== 'running') ac.resume().catch(() => {}) }, { capture: true, passive: true }));

function ambience(ac, dest, beats, tl, t0, lvl) {
  const m = ac.createGain(), total = tl.at(-1).start + tl.at(-1).dur;
  m.gain.setValueAtTime(0, t0); m.gain.linearRampToValueAtTime(lvl, t0 + 1); m.gain.setValueAtTime(lvl, t0 + total - .8); m.gain.linearRampToValueAtTime(0, t0 + total + .2); m.connect(dest);
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; const dg = ac.createGain(); dg.gain.value = .1; lp.connect(dg).connect(m);
  for (const [f, ty] of [[55, 'sawtooth'], [82.4, 'sine'], [110.5, 'triangle']]) { const o = ac.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(lp); o.start(t0); o.stop(t0 + total + .3) }
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const room = ac.createBufferSource(); room.buffer = nb; room.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; const rg = ac.createGain(); rg.gain.value = .03; room.connect(bp).connect(rg).connect(m); room.start(t0); room.stop(t0 + total + .3);
  beats.forEach((b, i) => {
    const s = t0 + tl[i].start;
    if (i) { const w = ac.createBufferSource(); w.buffer = nb; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500; const g = ac.createGain(); g.gain.setValueAtTime(0, s - .15); g.gain.linearRampToValueAtTime(.12, s); g.gain.exponentialRampToValueAtTime(.001, s + .45); w.connect(hp).connect(g).connect(m); w.start(s - .15); w.stop(s + .5) }
    if (b.scene?.mood === 'danger') { const th = ac.createOscillator(); th.frequency.setValueAtTime(70, s); th.frequency.exponentialRampToValueAtTime(35, s + .5); const tg = ac.createGain(); tg.gain.setValueAtTime(.4, s); tg.gain.exponentialRampToValueAtTime(.001, s + .6); th.connect(tg).connect(m); th.start(s); th.stop(s + .7) }
  });
  return m;
}

// ---------- stemmer ----------
function fillVoices() {
  const lang = cur.input.lang, list = aiVoicesFor(lang), sel = $('aiVoice'), keep = sel.value;
  sel.innerHTML = list.map(x => `<option value="${x.id}">${esc(x.n)} · ${esc(t('aig_' + x.g))}, ${esc(t('ais_' + x.s))}</option>`).join('');
  let pref = ''; try { pref = localStorage.getItem('stemme.voice.' + lang) || '' } catch (e) {}
  const want = cur.voice || keep;
  sel.value = list.some(x => x.id === want) ? want : list.some(x => x.id === pref) ? pref : list[0].id;
  $('aiNote').textContent = list[0].lang !== lang ? t('aiOther') : (lang === 'da' ? t('aiDa') : '');
}
$('aiVoice').addEventListener('change', () => { try { localStorage.setItem('stemme.voice.' + cur.input.lang, $('aiVoice').value) } catch (e) {} });
function prog(m) {
  const mb = x => Math.round(x / 1048576);
  if (m.type === 'load') $('state').textContent = t('aiLoad', { a: mb(m.loaded), b: mb(m.total) });
  else if (m.type === 'gen') $('state').textContent = t('aiGen', { i: m.i + 1, n: m.n });
}
let trySrc = null;
$('aiTry').addEventListener('click', async () => {
  const ac = getAC(); if (!ac) return;
  if (trySrc) { try { trySrc.stop() } catch (e) {} trySrc = null; return }
  $('aiTry').disabled = true;
  try {
    const [r] = await AI.say($('aiVoice').value, [cur.res.beats[0].say], +$('aiSpeed').value || 1, prog);
    $('state').textContent = '';
    const buf = ac.createBuffer(1, Math.max(1, r.a.length), r.sr); buf.copyToChannel(r.a, 0);
    const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination); s.onended = () => { if (trySrc === s) trySrc = null }; trySrc = s; s.start();
  } catch (e) { $('state').textContent = t('aiFail') }
  $('aiTry').disabled = false;
});

// ---------- video ----------
async function makeVideo() {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { $('state').textContent = t('noRec'); return }
  const ac = getAC(); if (ac && ac.state !== 'running') ac.resume().catch(() => {});
  const btn = $('make'); btn.disabled = true; $('save').hidden = true; $('bar').hidden = false; $('bar').firstElementChild.style.width = '0%';
  const beats = cur.res.beats, o = drawOpts();
  let tl = timeline(beats), total = tl.at(-1).start + tl.at(-1).dur, vbuf = null;
  try {
    const res = await AI.say($('aiVoice').value, beats.map(b => b.say), +$('aiSpeed').value || 1, prog);
    const sr = res[0].sr, lead = .3, gap = .18; let s = lead;
    tl = res.map((r, i) => { const d = Math.max(1.2, r.a.length / r.sr + gap); const x = { start: i ? s : 0, dur: i ? d : d + lead }; s += d; return x });
    tl.at(-1).dur += .4; total = tl.at(-1).start + tl.at(-1).dur;
    if (ac) {
      vbuf = ac.createBuffer(1, Math.ceil(total * sr), sr); const ch = vbuf.getChannelData(0);
      res.forEach((r, i) => { const off = Math.round((i ? tl[i].start : lead) * sr); ch.set(r.a.subarray(0, Math.max(0, Math.min(r.a.length, ch.length - off))), off) });
      let pk = 0; for (let j = 0; j < ch.length; j++) { const v = Math.abs(ch[j]); if (v > pk) pk = v }
      if (pk > 0) { const k = Math.min(4, .9 / pk); for (let j = 0; j < ch.length; j++) ch[j] *= k }
    }
  } catch (e) { $('state').textContent = t('aiFail'); btn.disabled = false; $('bar').hidden = true; return }
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:-10000px;top:0;width:72px;height:128px;pointer-events:none'; document.body.appendChild(cv);
  const c = cv.getContext('2d'); paint(c, beats, tl, 0, o);
  const tracks = [...cv.captureStream(30).getVideoTracks()], nodes = [];
  if (ac) {
    try {
      if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 800))]);
      const dest = ac.createMediaStreamDestination(), t0 = ac.currentTime + .05;
      if ($('snd').checked) nodes.push(ambience(ac, dest, beats, tl, t0, vbuf ? .3 : 1));
      if (vbuf) { const s = ac.createBufferSource(); s.buffer = vbuf; const g = ac.createGain(); s.connect(g).connect(dest); nodes.push(g); s.start(t0) }
      tracks.push(...dest.stream.getAudioTracks());
    } catch (e) {}
  }
  const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  const type = types.find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
  let rec; try { rec = new MediaRecorder(new MediaStream(tracks), type ? { mimeType: type, videoBitsPerSecond: 6e6 } : {}) } catch (e) { $('state').textContent = t('noRec'); cv.remove(); btn.disabled = false; return }
  const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data) }; const stopped = new Promise(r => rec.onstop = r);
  rec.start(250); const t0 = performance.now();
  await new Promise(res => { const f = () => { const el = (performance.now() - t0) / 1000; paint(c, beats, tl, Math.min(el, total - .01), o); const p = Math.min(100, Math.round(el / total * 100)); $('bar').firstElementChild.style.width = p + '%'; $('state').textContent = t('recording', { p }); if (el < total + .25) requestAnimationFrame(f); else res() }; requestAnimationFrame(f) });
  rec.stop(); await stopped; nodes.forEach(n => { try { n.disconnect() } catch (e) {} }); cv.remove();
  const blob = new Blob(chunks, { type: (rec.mimeType || type || 'video/webm').split(';')[0] });
  const ext = /mp4/.test(blob.type) ? 'mp4' : 'webm';
  if (lastVideo) URL.revokeObjectURL(lastVideo);
  lastVideo = URL.createObjectURL(blob);
  const a = $('save'); a.href = lastVideo; a.download = fileBase() + '.' + ext; a.textContent = t('saveVideo') + ' (' + (blob.size / 1048576).toFixed(1) + ' MB, ' + ext + ')'; a.hidden = false;
  $('state').textContent = t('videoReady'); btn.disabled = false;
  a.click();
}
$('make').addEventListener('click', makeVideo);

// ---------- opstart ----------
function applyUI(lang) {
  UI = L.includes(lang) ? lang : 'da'; document.documentElement.lang = UI; $('uilang').value = UI;
  $('title').textContent = t('sTitle'); $('lead').textContent = t('sLead'); $('noData').textContent = t('sNoData');
  $('lVoice').textContent = t('sVoice'); $('aiTry').textContent = t('aiTry'); $('lSnd').textContent = t('withSound');
  $('make').textContent = t('sMake'); $('foot').textContent = t('sFoot'); $('pvPlay').textContent = P.playing ? t('pause') : t('play');
  if (cur) fillVoices();
}
$('uilang').addEventListener('change', e => { try { localStorage.setItem('stemme.ui', e.target.value) } catch (x) {} applyUI(e.target.value) });
(async () => {
  cur = await readHash();
  let ui = ''; try { ui = localStorage.getItem('stemme.ui') || '' } catch (e) {}
  if (!cur) { $('noData').hidden = false; const lg = ui || (navigator.language || 'da').slice(0, 2); cur = exampleItem('bunker', lg === 'da' ? 'da' : 'en') }
  applyUI(ui || cur.input.lang);
  $('script').innerHTML = cur.res.beats.map(b => `<li>${esc(b.say)}</li>`).join('');
  P.load();
})();
addEventListener('hashchange', () => location.reload());
}
