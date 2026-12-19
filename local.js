// Stickstudio på egen side: alt kører i browseren, uden Claude, uden nøgle.
// - Manuskripter: lille AI (Qwen3-4B via WebLLM, WebGPU) eller skabeloner som reserve
// - Stemme: Kokoro/Piper (tts/worker.js), download: almindelige filer, bibliotek: localStorage
const LOCAL_MODEL = 'Qwen3-4B-q4f16_1-MLC';
const WEBLLM_URL = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm';
const LKEY = 'stickstudio.engine';

const Local = {
  engine: null, loading: null,
  gpu() { return !!navigator.gpu },
  mode() { let m = ''; try { m = localStorage.getItem(LKEY) || '' } catch (e) {} return m === 'tpl' || !this.gpu() ? 'tpl' : 'ai' },
  async load(onProg) {
    if (this.engine) return this.engine;
    if (!this.loading) this.loading = (async () => {
      const webllm = await import(WEBLLM_URL);
      const eng = await webllm.CreateMLCEngine(LOCAL_MODEL, {
        initProgressCallback: r => onProg && onProg(r)
      }, { context_window_size: 8192 });
      this.engine = eng; return eng;
    })().catch(e => { this.loading = null; throw e });
    return this.loading;
  },
  async chat(prompt, json) {
    const eng = await this.load(r => setStatus('', t('locLoad', { p: Math.round((r.progress || 0) * 100) })));
    setStatus('', t('locWrite'));
    const r = await eng.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8, max_tokens: 2200,
      response_format: json ? { type: 'json_object' } : undefined,
      extra_body: { enable_thinking: false }
    });
    return String(r.choices[0].message.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  }
};

// Erstatter Claude: samme form som claude.use('sample') giver ({text, sources})
sample = async (p) => {
  const m = p.match(/^##LOCALSCRIPT##(.*?)##\n/s);
  if (m && Local.mode() === 'tpl') return { text: JSON.stringify(templateScript(JSON.parse(m[1]))), sources: [] };
  if (Local.mode() === 'tpl') throw { code: 'needs_ai' };
  try { return { text: await Local.chat(m ? p.slice(m[0].length) : p, /JSON/.test(p)), sources: [] } }
  catch (e) {
    if (m) { setStatus('', t('locFallback')); return { text: JSON.stringify(templateScript(JSON.parse(m[1]))), sources: [] } }
    throw e;
  }
};

// ---------- kort prompt til den lille AI ----------
const LN_FULL = { da: 'Danish', en: 'English', de: 'German', es: 'Spanish' };
function localPrompt(v, hookText) {
  const n = Math.max(5, Math.round((+v.len || 30) / 3.3)), words = Math.round((+v.len || 30) * 2.75);
  const L = LN_FULL[v.lang] || 'English';
  const meta = JSON.stringify({ topic: v.topic, lang: v.lang, hero: v.hero, sig: v.sig, len: v.len, pov: v.pov, part: v.part });
  return `##LOCALSCRIPT##${meta}##
Write a viral short-video script for ${v.plat || 'TikTok'}: a stickman survival story.
Topic: ${v.topic}
Language for ALL text values: ${L}. Natural spoken ${L}, like young people talk. JSON keys stay in English.
Main character: ${v.hero || 'the hero'}${v.sig ? ', always with ' + v.sig : ''}.
Narration: ${v.pov === 'du' ? 'second person, present tense ("You wake up. The door is locked.")' : 'third person, present tense'}.
Tone: ${v.tone || 'tense'}. No gore.${v.extra ? '\nExtra wishes: ' + v.extra : ''}${hookText ? '\nThe first beat MUST be exactly this hook: "' + hookText + '"' : ''}

Rules:
- 3 hooks. Each 5-12 words, with a number or a duration and a stake word (die, trapped, mistake) in the first 4 words. Talk to the viewer.
- Exactly ${n} beats, about ${words} words in total. Each "say" max 11 words, one idea per beat.
- Beat 1 is the hook. Use day counters (1, 3, 7, ...) to show time passing.
- ${v.part && v.part !== 's1' ? 'End on a cliffhanger for the next part.' : 'End with a cliffhanger and one ask (follow for part 2).'} The last line repeats a key word from the hook.
- "onscreen": max 6 words.
- "scene.set": one of ${SETS.join(', ')}.
- "scene.act": one of ${ACTS.join(', ')}.
- "scene.props": up to 3 of ${PROPS.join(', ')}.
- "scene.mood": calm, tense or danger.

Answer with ONLY this JSON:
{"title":"","hooks":[{"text":"","onscreen":""}],"beats":[{"say":"","onscreen":"","day":1,"scene":{"set":"","act":"","props":[],"mood":"tense","night":false}}],"titles":["",""],"caption":"caption with 3-5 hashtags","tip":"one filming or posting tip"}`;
}
promptAI = (v, h) => localPrompt(v, h);
promptFilm = (v, h) => localPrompt(v, h);

// ---------- skabeloner (reserve uden AI) ----------
const TPL = {
  da: {
    hooks: ['{n} dage. {T}. Én fejl, og du er færdig.', 'Du har {n} dage til at overleve: {T}.', 'De fleste dør på dag {d}. Her er hvorfor.'],
    cards: ['{n} DAGE. ÉN FEJL.', 'OVERLEV {n} DAGE', 'DAG {d} DRÆBER'],
    beats: ['Du har {n} dage. {T}. Én fejl, og du er færdig.', 'Ingen kommer og redder dig. Du er helt alene.', 'Dag 1. Du tæller alt, hvad du har.', 'Vand til tre dage. Mad til fem.', 'Dag 3. Du hører noget udenfor.', 'Du slukker lyset og holder vejret.', 'Dag 7. Maden slipper op hurtigere end planlagt.', 'Du deler hver ration i to.', 'Dag {d}. Noget banker på døren.', 'Følg med til del 2. Du har stadig {n} dage.'],
    titles: ['Kan du overleve {n} dage?', '{T}: dag for dag'], caption: '{T}. Hvor længe ville du klare dig? #stickman #survival #hvadnu #fyp', tip: 'Læg den første sætning ind som tekst på skærmen i første sekund.'
  },
  en: {
    hooks: ['{n} days. {T}. One mistake and you are done.', 'You have {n} days to survive: {T}.', 'Most people die on day {d}. Here is why.'],
    cards: ['{n} DAYS. ONE MISTAKE.', 'SURVIVE {n} DAYS', 'DAY {d} KILLS'],
    beats: ['{n} days. {T}. One mistake and you are done.', 'Nobody is coming to save you. You are alone.', 'Day 1. You count everything you have.', 'Water for three days. Food for five.', 'Day 3. You hear something outside.', 'You turn off the light and hold your breath.', 'Day 7. The food runs out faster than planned.', 'You split every ration in two.', 'Day {d}. Something knocks on the door.', 'Follow for part 2. You still have {n} days.'],
    titles: ['Could you survive {n} days?', '{T}: day by day'], caption: '{T}. How long would you last? #stickman #survival #whatif #fyp', tip: 'Put the first line on screen as text in the very first second.'
  },
  de: {
    hooks: ['{n} Tage. {T}. Ein Fehler und du bist raus.', 'Du hast {n} Tage, um zu überleben: {T}.', 'Die meisten sterben an Tag {d}. Darum.'],
    cards: ['{n} TAGE. EIN FEHLER.', 'ÜBERLEBE {n} TAGE', 'TAG {d} TÖTET'],
    beats: ['{n} Tage. {T}. Ein Fehler und du bist raus.', 'Niemand kommt, um dich zu retten. Du bist allein.', 'Tag 1. Du zählst alles, was du hast.', 'Wasser für drei Tage. Essen für fünf.', 'Tag 3. Du hörst etwas draußen.', 'Du machst das Licht aus und hältst den Atem an.', 'Tag 7. Das Essen geht schneller aus als geplant.', 'Du teilst jede Ration in zwei.', 'Tag {d}. Etwas klopft an die Tür.', 'Folge für Teil 2. Du hast noch {n} Tage.'],
    titles: ['Könntest du {n} Tage überleben?', '{T}: Tag für Tag'], caption: '{T}. Wie lange würdest du durchhalten? #stickman #survival #fyp', tip: 'Zeig den ersten Satz in der ersten Sekunde als Text.'
  },
  es: {
    hooks: ['{n} días. {T}. Un error y se acabó.', 'Tienes {n} días para sobrevivir: {T}.', 'Casi todos mueren el día {d}. Por esto.'],
    cards: ['{n} DÍAS. UN ERROR.', 'SOBREVIVE {n} DÍAS', 'EL DÍA {d} MATA'],
    beats: ['{n} días. {T}. Un error y se acabó.', 'Nadie viene a salvarte. Estás solo.', 'Día 1. Cuentas todo lo que tienes.', 'Agua para tres días. Comida para cinco.', 'Día 3. Oyes algo afuera.', 'Apagas la luz y aguantas la respiración.', 'Día 7. La comida se acaba antes de lo previsto.', 'Partes cada ración en dos.', 'Día {d}. Algo golpea la puerta.', 'Sígueme para la parte 2. Aún te quedan {n} días.'],
    titles: ['¿Sobrevivirías {n} días?', '{T}: día a día'], caption: '{T}. ¿Cuánto aguantarías? #stickman #survival #fyp', tip: 'Pon la primera frase como texto en el primer segundo.'
  }
};
function templateScript(v) {
  const L = TPL[v.lang] || TPL.en;
  const n = +(String(v.topic).match(/\d+/) || [30])[0], d = Math.max(9, Math.round(n * 0.4));
  const T = String(v.topic || '').replace(/[.!?]+$/, '').trim(), h = v.sig || v.hero || '';
  const f = s => s.replace(/\{n\}/g, n).replace(/\{d\}/g, d).replace(/\{T\}/g, T).replace(/\{h\}/g, h || '—');
  const want = Math.max(5, Math.min(L.beats.length, Math.round((+v.len || 30) / 3.3)));
  let lines = L.beats.slice(0, want - 1).concat(L.beats.slice(-1));
  const days = [0, 0, 1, 1, 3, 3, 7, 7, d, d];
  const moods = ['tense', 'tense', 'calm', 'calm', 'tense', 'tense', 'tense', 'calm', 'danger', 'danger'];
  const acts = ['look', 'think', 'sit', 'point', 'look', 'panic', 'think', 'sit', 'panic', 'look'];
  const beats = lines.map((s, i) => {
    const k = i === lines.length - 1 ? L.beats.length - 1 : i;
    return { say: f(s), onscreen: i === 0 ? f(L.cards[0]) : (days[k] ? (v.lang === 'da' ? 'DAG ' : v.lang === 'de' ? 'TAG ' : v.lang === 'es' ? 'DÍA ' : 'DAY ') + days[k] : ''), day: days[k] || 0, scene: { act: acts[k], mood: moods[k], night: k >= 5 } };
  });
  return {
    title: f(L.titles[0]), hooks: L.hooks.map((x, i) => ({ text: f(x), onscreen: f(L.cards[i]) })), beats,
    titles: L.titles.map(f), caption: f(L.caption), tip: L.tip
  };
}

// ---------- download uden claude.ai ----------
dl = {
  async save({ filename, data }) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'text/plain;charset=utf-8' });
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
};

// ---------- "Lyt" med AI-stemmen i stedet for Claude ----------
const LocalTTS = {
  cb: null, src: null, stopped: false,
  onLine(f) { this.cb = f },
  stop() { this.stopped = true; try { this.src && this.src.stop() } catch (e) {} },
  async speak(lines) {
    this.stopped = false;
    const id = ($('aiVoice') && $('aiVoice').value) || (aiVoicesFor(cur?.input?.lang || 'da')[0] || {}).id;
    if (!id) throw { code: 'unavailable' };
    const ac = getAC(); if (!ac) throw { code: 'unavailable' };
    const res = await AI.say(id, lines.map(l => l.text), +($('aiSpeed') && $('aiSpeed').value) || 1, m => aiProg && aiProg(m));
    for (let i = 0; i < res.length && !this.stopped; i++) {
      const r = res[i]; if (!r.a.length) continue;
      const buf = ac.createBuffer(1, r.a.length, r.sr); buf.copyToChannel(r.a, 0);
      const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination); this.src = s;
      this.cb && this.cb({ line: i, id: lines[i].id });
      await new Promise(ok => { s.onended = ok; s.start() });
    }
    $('aiState') && ($('aiState').textContent = '');
  }
};
tts = LocalTTS;
