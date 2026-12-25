// Videomotor: billede for billede (WebCodecs + mp4-muxer), så lyd og billede passer præcist
// og ingen billeder tabes. Falder tilbage til MediaRecorder i ældre browsere.
const VM = {
  W: 1080, H: 1920,
  // fjern stilhed før og efter hver stemmebid
  trim(a, sr) {
    let pk = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > pk) pk = v }
    if (!pk) return a;
    const th = Math.max(.003, pk * .04), win = Math.round(sr * .01);
    let s = 0, e = a.length;
    for (let i = 0; i < a.length; i += win) { let m = 0; for (let j = i; j < Math.min(a.length, i + win); j++) m = Math.max(m, Math.abs(a[j])); if (m > th) { s = i; break } }
    for (let i = a.length - win; i > s; i -= win) { let m = 0; for (let j = i; j < Math.min(a.length, i + win); j++) m = Math.max(m, Math.abs(a[j])); if (m > th) { e = i + win; break } }
    const pad = Math.round(sr * .03);
    return a.subarray(Math.max(0, s - pad), Math.min(a.length, e + pad));
  },
  // pauser i stemmen (sek.): mindst 80 ms under 4 % af toppen
  pauses(a, sr) {
    let pk = 0; for (let i = 0; i < a.length; i++) pk = Math.max(pk, Math.abs(a[i]));
    const win = Math.round(sr * .01), out = []; let st = -1;
    for (let j = 0; j * win < a.length; j++) {
      let m = 0; for (let k = j * win; k < Math.min(a.length, (j + 1) * win); k++) m = Math.max(m, Math.abs(a[k]));
      if (m < pk * .04) { if (st < 0) st = j } else { if (st > 0 && j - st >= 8) out.push([st * .01, j * .01]); st = -1 }
    }
    return out;
  },
  // ordtider: skønnet fra wordTimes låses til de rigtige pauser ved komma og punktum,
  // så underteksten ikke løber fra stemmen. Uden brugbare pauser bruges skønnet uændret.
  words(say, a, sr) {
    const est = wordTimes(say, 0, a.length / sr), P = VM.pauses(a, sr);
    const B = est.map((w, i) => ({ i, t: w.e, end: /[.!?…]["”'’)]*$/.test(w.w) })).filter(x => x.i < est.length - 1 && /[,;:.!?…]["”'’)]*$/.test(est[x.i].w));
    if (!P.length || !B.length) return est;
    // bedste parring i rækkefølge: afstand koster, uparret pause .5, uparret punktum .3
    const D = Array.from({ length: P.length + 1 }, () => []);
    for (let p = 0; p <= P.length; p++) for (let b = 0; b <= B.length; b++) {
      let best = p || b ? { c: 1e9 } : { c: 0, m: [] };
      if (p && D[p - 1][b].c + .5 < best.c) best = { c: D[p - 1][b].c + .5, m: D[p - 1][b].m };
      if (b && D[p][b - 1].c + (B[b - 1].end ? .3 : 0) < best.c) best = { c: D[p][b - 1].c + (B[b - 1].end ? .3 : 0), m: D[p][b - 1].m };
      if (p && b) { const d = Math.abs(P[p - 1][0] - B[b - 1].t); if (d < .8 && D[p - 1][b - 1].c + d < best.c) best = { c: D[p - 1][b - 1].c + d, m: D[p - 1][b - 1].m.concat([[p - 1, b - 1]]) } }
      D[p][b] = best;
    }
    const out = []; let from = 0, t = 0;
    const add = (to, end) => out.push(...wordTimes(est.slice(from, to).map(w => w.w).join(' '), t, end));
    for (const [p, b] of D[P.length][B.length].m) { add(B[b].i + 1, P[p][0]); from = B[b].i + 1; t = P[p][1] }
    add(est.length, a.length / sr);
    return out;
  },
  // byg stemmesporet og en tidslinje hvor hvert ord har sin egen tid
  voiceTrack(res, beats) {
    const sr = res[0].sr, lead = .3, clips = [], tl = [];
    let s = lead;
    res.forEach((r, i) => {
      const a = VM.trim(r.a, sr), d = a.length / sr, say = String(beats[i].say || '').trim();
      const gap = i === res.length - 1 ? .7 : /(\.\.\.|…)$/.test(say) ? .42 : /[?!]$/.test(say) ? .3 : /\.$/.test(say) ? .2 : .12;
      clips.push({ a, at: s });
      tl.push({ start: i ? s - .07 : 0, voiceAt: s, sp: d });
      s += d + gap;
    });
    const total = s + .15;
    tl.forEach((x, i) => {
      const end = i < tl.length - 1 ? tl[i + 1].start : total;
      x.dur = end - x.start;
      const at = x.voiceAt - x.start;
      x.words = VM.words(beats[i].say, clips[i].a, sr).map(w => ({ w: w.w, s: w.s + at, e: w.e + at }));
    });
    const pcm = new Float32Array(Math.ceil(total * sr));
    clips.forEach(c => pcm.set(c.a.subarray(0, Math.max(0, Math.min(c.a.length, pcm.length - Math.round(c.at * sr)))), Math.round(c.at * sr)));
    // ensartet lydstyrke: RMS mod et mål, men aldrig over 0,95 i top
    let pk = 0, sq = 0, n = 0;
    for (let j = 0; j < pcm.length; j++) { const v = Math.abs(pcm[j]); if (v > pk) pk = v; if (v > .01) { sq += v * v; n++ } }
    if (pk > 0) { const rms = Math.sqrt(sq / Math.max(1, n)), k = Math.min(.95 / pk, .16 / Math.max(rms, 1e-4), 6); for (let j = 0; j < pcm.length; j++) pcm[j] *= k }
    return { pcm, sr, tl, total };
  },
  // al lyd blandes færdig på forhånd (stemme + baggrund + effekter), med kompressor
  async mix({ beats, tl, total, voice, amb }) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return null;
    const sr = 48000, ac = new OAC(2, Math.ceil((total + .1) * sr), sr);
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .15;
    const master = ac.createGain(); master.gain.value = 1; master.connect(lim).connect(ac.destination);
    if (amb && typeof ambience === 'function') { const g = ac.createGain(); g.connect(master); ambience(ac, g, beats, tl, 0, voice ? .28 : 1) }
    if (voice) {
      let buf = voice.buffer;
      if (!buf) { buf = ac.createBuffer(1, voice.pcm.length, voice.sr); buf.copyToChannel ? buf.copyToChannel(voice.pcm, 0) : buf.getChannelData(0).set(voice.pcm) }
      const src = ac.createBufferSource(); src.buffer = buf;
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 80;
      const pres = ac.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3000; pres.Q.value = .8; pres.gain.value = 2.5;
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -22; comp.ratio.value = 3; comp.attack.value = .005; comp.release.value = .12;
      const vg = ac.createGain(); vg.gain.value = 1.15;
      src.connect(hp).connect(pres).connect(comp).connect(vg).connect(master); src.start(voice.at || 0);
    }
    return await new Promise((ok, no) => { const p = ac.startRendering(); if (p && p.then) p.then(ok, no); else ac.oncomplete = e => ok(e.renderedBuffer) });
  },
  async pickVideo(w, h, fps, bitrate) {
    if (!window.VideoEncoder || !window.VideoFrame) return null;
    for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42003e', 'avc1.42002a']) {
      const cfg = { codec, width: w, height: h, bitrate, framerate: fps, avc: { format: 'avc' } };
      try { const r = await VideoEncoder.isConfigSupported(cfg); if (r.supported) return r.config || cfg } catch (e) {}
    }
    return null;
  },
  async pickAudio(sr) {
    if (!window.AudioEncoder || !window.AudioData) return null;
    for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) {
      const cfg = { codec, sampleRate: sr, numberOfChannels: 2, bitrate: 192000 };
      try { const r = await AudioEncoder.isConfigSupported(cfg); if (r.supported) return { cfg: r.config || cfg, mux } } catch (e) {}
    }
    return null;
  },
  // billede-for-billede: hurtigere end realtid og helt præcis
  async encode({ total, draw, audio, onProg }) {
    if (typeof Mp4Muxer === 'undefined') return null;
    const W = VM.W, H = VM.H, fps = total <= 120 ? 60 : 30, br = total <= 240 ? 8e6 : 4e6;
    const vc = await VM.pickVideo(W, H, fps, br); if (!vc) return null;
    const ac = audio ? await VM.pickAudio(audio.sampleRate) : null; if (audio && !ac) return null;
    const long = total > 240, parts = [];
    const target = long ? new Mp4Muxer.StreamTarget({ onData: (d, pos) => parts.push([pos, d.slice()]) }) : new Mp4Muxer.ArrayBufferTarget();
    const mux = new Mp4Muxer.Muxer({
      target, fastStart: long ? 'fragmented' : 'in-memory', firstTimestampBehavior: 'offset',
      video: { codec: 'avc', width: W, height: H, frameRate: fps },
      audio: audio ? { codec: ac.mux, numberOfChannels: 2, sampleRate: audio.sampleRate } : undefined
    });
    let err = null;
    const ve = new VideoEncoder({ output: (ch, meta) => mux.addVideoChunk(ch, meta), error: e => err = e });
    ve.configure(vc);
    let ae = null;
    if (audio) {
      ae = new AudioEncoder({ output: (ch, meta) => mux.addAudioChunk(ch, meta), error: e => err = e });
      ae.configure(ac.cfg);
      const sr = audio.sampleRate, L = audio.getChannelData(0), R = audio.numberOfChannels > 1 ? audio.getChannelData(1) : L, N = 4800;
      for (let i = 0; i < L.length; i += N) {
        const n = Math.min(N, L.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n), 0); d.set(R.subarray(i, i + n), n);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / sr * 1e6), data: d });
        ae.encode(ad); ad.close();
      }
    }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d', { alpha: false });
    const frames = Math.ceil(total * fps), dur = Math.round(1e6 / fps);
    for (let k = 0; k < frames; k++) {
      if (err) throw err;
      const t = k / fps;
      c.setTransform(1, 0, 0, 1, 0, 0); draw(c, Math.min(t, total - .001));
      const vf = new VideoFrame(cv, { timestamp: Math.round(t * 1e6), duration: dur });
      ve.encode(vf, { keyFrame: k % (fps * 2) === 0 }); vf.close();
      while (ve.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 1));
      if (k % 15 === 0) { onProg && onProg(k / frames); await new Promise(r => setTimeout(r, 0)) }
    }
    await ve.flush(); if (ae) await ae.flush(); if (err) throw err;
    mux.finalize(); ve.close(); ae && ae.close();
    if (!long) return new Blob([target.buffer], { type: 'video/mp4' });
    parts.sort((a, b) => a[0] - b[0]);
    return new Blob(parts.map(p => p[1]), { type: 'video/mp4' });
  },
  // reserve: optag i realtid, men styr billedet efter lydens ur så de ikke glider fra hinanden
  async record({ total, draw, audio, onProg, ctx }) {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw new Error('norec');
    const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280;
    cv.style.cssText = 'position:fixed;left:-10000px;top:0;width:72px;height:128px;pointer-events:none'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    const c = cv.getContext('2d'); draw(c, 0);
    const tracks = [...cv.captureStream(30).getVideoTracks()]; let src = null, clock = null;
    if (audio && ctx) {
      try { if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 800))]) } catch (e) {}
      const dest = ctx.createMediaStreamDestination(); src = ctx.createBufferSource(); src.buffer = audio; src.connect(dest);
      tracks.push(...dest.stream.getAudioTracks());
    }
    const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const type = types.find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
    const rec = new MediaRecorder(new MediaStream(tracks), type ? { mimeType: type, videoBitsPerSecond: 8e6 } : {});
    const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data) }; const stopped = new Promise(r => rec.onstop = r);
    rec.start(250);
    const t0p = performance.now(); let t0a = 0;
    if (src) { t0a = ctx.currentTime + .05; src.start(t0a); clock = () => ctx.currentTime - t0a } else clock = () => (performance.now() - t0p) / 1000;
    await new Promise(res => {
      // en timer i en worker bliver ikke sat på pause, hvis fanen ikke er i fokus
      let wk = null; try { wk = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'], { type: 'text/javascript' }))) } catch (e) {}
      const tick = () => { const el = clock(); draw(c, Math.max(0, Math.min(el, total - .01))); onProg && onProg(Math.min(1, el / total)); if (el >= total + .2) { wk && wk.terminate(); res(); return true } };
      if (wk) wk.onmessage = tick; else { const f = () => { if (!tick()) requestAnimationFrame(f) }; requestAnimationFrame(f) }
    });
    rec.stop(); await stopped; try { src && src.disconnect() } catch (e) {} cv.remove();
    return new Blob(chunks, { type: (rec.mimeType || type || 'video/webm').split(';')[0] });
  },
  async fonts() { try { await Promise.race([Promise.all(['800 60px "Sofia Sans Condensed"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]) } catch (e) {} },
  // samlet: lav hele videoen
  async make({ beats, tl, total, voice, amb, o, ctx, onProg, onPhase }) {
    await VM.fonts();
    onPhase && onPhase('mix');
    let audio = null; try { audio = (voice || amb) ? await VM.mix({ beats, tl, total, voice, amb }) : null } catch (e) { audio = null }
    const draw = (c, t) => paint(c, beats, tl, t, o);
    onPhase && onPhase('enc');
    try { const b = await VM.encode({ total, draw, audio, onProg }); if (b) return b } catch (e) { console.warn('WebCodecs fejlede, bruger optagelse', e) }
    onPhase && onPhase('rec');
    return await VM.record({ total, draw, audio, onProg, ctx });
  }
};
