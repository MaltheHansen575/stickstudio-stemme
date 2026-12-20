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
      }, { context_window_size: 16384 });
      this.engine = eng; return eng;
    })().catch(e => { this.loading = null; throw e });
    return this.loading;
  },
  async chat(prompt, json) {
    const eng = await this.load(r => setStatus('', t('locLoad', { p: Math.round((r.progress || 0) * 100) })));
    setStatus('', t('locWrite'));
    const r = await eng.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8, max_tokens: Math.min(9000, 1600 + (+(window.__len || 45)) * 10),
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
  const sm = !m && p.match(/^Plan a (\d+)-episode series/);
  if (sm && Local.mode() === 'tpl') return { text: JSON.stringify(templateSeries(+sm[1], p)), sources: [] };
  if (Local.mode() === 'tpl') throw { code: 'needs_ai' };
  try { return { text: await Local.chat(m ? p.slice(m[0].length) : p, /JSON/.test(p)), sources: [] } }
  catch (e) {
    if (m) { setStatus('', t('locFallback')); return { text: JSON.stringify(templateScript(JSON.parse(m[1]))), sources: [] } }
    if (sm) { setStatus('', t('locFallback')); return { text: JSON.stringify(templateSeries(+sm[1], p)), sources: [] } }
    throw e;
  }
};

// ---------- kort prompt til den lille AI ----------
const LN_FULL = { da: 'Danish', en: 'English', de: 'German', es: 'Spanish', sv: 'Swedish', no: 'Norwegian (Bokmål)', fr: 'French', it: 'Italian', pt: 'Brazilian Portuguese', nl: 'Dutch' };
function localPrompt(v, hookText) {
  const len = +v.len || 30, n = len <= 90 ? Math.max(5, Math.round(len / 3.3)) : beatsFor(len), words = Math.round(len * 2.75), per = Math.round(words / n);
  window.__len = len;
  const L = LN_FULL[v.lang] || 'English';
  const meta = JSON.stringify({ topic: v.topic, lang: v.lang, hero: v.hero, sig: v.sig, len: v.len, pov: v.pov, part: v.part, serN: v.serN, series: v.series ? { n: v.series.n, of: v.series.of, days: v.series.days, total: v.series.total, events: v.series.events } : null });
  const P = storyPlan(v);
  return `##LOCALSCRIPT##${meta}##
Write a viral short-video script for ${v.plat || 'TikTok'}: a stickman survival story.
Topic: ${v.topic}
Language for ALL text values: ${L}. Natural spoken ${L}, like young people talk. JSON keys stay in English.
Main character: ${v.hero || 'the hero'}${v.sig ? ', always with ' + v.sig : ''}.
Narration: ${v.pov === 'du' ? 'second person, present tense ("You wake up. The door is locked.")' : 'third person, present tense'}.
Tone: ${v.tone || 'tense'}. No gore.${v.extra ? '\nExtra wishes: ' + v.extra : ''}${hookText ? '\nThe first beat MUST be exactly this hook: "' + hookText + '"' : ''}

Rules:
- 3 hooks. Each 5-12 words, with a number or a duration and a stake word (die, trapped, mistake) in the first 4 words. Talk to the viewer.
- Exactly ${n} beats, about ${words} words in total. Each "say" ${len <= 90 ? 'max 11 words' : 'about ' + per + ' words (1-3 short sentences)'}, one idea per beat.${len > 90 ? ' This is a LONG video: tell it in chapters, with a new problem or small cliffhanger every 30-45 seconds.' : ''}
- Beat 1 is the hook. Then 1-2 beats of set-up: where you are, why, and what you have (exact numbers).
- Every beat is a concrete event or decision with a consequence. No filler. At least ${len > 90 ? Math.max(5, Math.round(len / 40)) : 3} problems that get worse, each with an attempted fix.
- Show supplies as numbers in "onscreen" when they change (e.g. "WATER: 8 L").
${P.N && P.k && P.from ? `- TIME: the full story is ${P.N} days in ${P.K} parts. This is part ${P.k}: ONLY day ${P.from} to day ${P.to}. Never mention a later day. Every "day" value is between ${P.from} and ${P.to}.` : P.N ? `- TIME: pick 5-8 key days out of ${P.N} and jump between them with day counters.` : '- Use day counters to show time passing.'}${v.series && v.series.bible ? '\n- Series bible: ' + v.series.bible : ''}${v.series && v.series.payoff ? '\n- Open by paying off: "' + v.series.payoff + '"' : ''}${v.series && v.series.events ? '\n- These events must happen, in order: ' + v.series.events : ''}${v.series && v.series.next ? '\n- End on this cliffhanger: ' + v.series.next : ''}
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
  },
  sv: {
    hooks: ['{n} dagar. {T}. Ett misstag och det är över.', 'Du har {n} dagar att överleva: {T}.', 'De flesta dör dag {d}. Här är varför.'],
    cards: ['{n} DAGAR. ETT MISSTAG.', 'ÖVERLEV {n} DAGAR', 'DAG {d} DÖDAR'],
    beats: ['{n} dagar. {T}. Ett misstag och det är över.', 'Ingen kommer att rädda dig. Du är helt ensam.', 'Dag 1. Du räknar allt du har.', 'Vatten för tre dagar. Mat för fem.', 'Dag 3. Du hör något utanför.', 'Du släcker lampan och håller andan.', 'Dag 7. Maten tar slut snabbare än planerat.', 'Du delar varje ranson på två.', 'Dag {d}. Något knackar på dörren.', 'Följ för del 2. Du har fortfarande {n} dagar.'],
    titles: ['Skulle du överleva {n} dagar?', '{T}: dag för dag'], caption: '{T}. Hur länge skulle du klara dig? #stickman #survival #fyp', tip: 'Lägg första meningen som text på skärmen i första sekunden.'
  },
  no: {
    hooks: ['{n} dager. {T}. Én feil, og du er ferdig.', 'Du har {n} dager på å overleve: {T}.', 'De fleste dør på dag {d}. Her er hvorfor.'],
    cards: ['{n} DAGER. ÉN FEIL.', 'OVERLEV {n} DAGER', 'DAG {d} DREPER'],
    beats: ['{n} dager. {T}. Én feil, og du er ferdig.', 'Ingen kommer for å redde deg. Du er helt alene.', 'Dag 1. Du teller alt du har.', 'Vann til tre dager. Mat til fem.', 'Dag 3. Du hører noe utenfor.', 'Du slukker lyset og holder pusten.', 'Dag 7. Maten tar slutt raskere enn planlagt.', 'Du deler hver rasjon i to.', 'Dag {d}. Noe banker på døren.', 'Følg med for del 2. Du har fortsatt {n} dager.'],
    titles: ['Kunne du overlevd {n} dager?', '{T}: dag for dag'], caption: '{T}. Hvor lenge ville du klart deg? #stickman #survival #fyp', tip: 'Legg den første setningen som tekst på skjermen i første sekund.'
  },
  fr: {
    hooks: ['{n} jours. {T}. Une erreur et c\'est fini.', 'Tu as {n} jours pour survivre : {T}.', 'La plupart meurent le jour {d}. Voici pourquoi.'],
    cards: ['{n} JOURS. UNE ERREUR.', 'SURVIS {n} JOURS', 'LE JOUR {d} TUE'],
    beats: ['{n} jours. {T}. Une erreur et c\'est fini.', 'Personne ne viendra te sauver. Tu es seul.', 'Jour 1. Tu comptes tout ce que tu as.', 'De l\'eau pour trois jours. De la nourriture pour cinq.', 'Jour 3. Tu entends quelque chose dehors.', 'Tu éteins la lumière et tu retiens ton souffle.', 'Jour 7. La nourriture part plus vite que prévu.', 'Tu coupes chaque ration en deux.', 'Jour {d}. Quelque chose frappe à la porte.', 'Abonne-toi pour la partie 2. Il te reste {n} jours.'],
    titles: ['Tu survivrais {n} jours ?', '{T} : jour après jour'], caption: '{T}. Tu tiendrais combien de temps ? #stickman #survie #fyp', tip: 'Mets la première phrase en texte à l\'écran dès la première seconde.'
  },
  it: {
    hooks: ['{n} giorni. {T}. Un errore ed è finita.', 'Hai {n} giorni per sopravvivere: {T}.', 'Quasi tutti muoiono il giorno {d}. Ecco perché.'],
    cards: ['{n} GIORNI. UN ERRORE.', 'SOPRAVVIVI {n} GIORNI', 'IL GIORNO {d} UCCIDE'],
    beats: ['{n} giorni. {T}. Un errore ed è finita.', 'Nessuno verrà a salvarti. Sei da solo.', 'Giorno 1. Conti tutto quello che hai.', 'Acqua per tre giorni. Cibo per cinque.', 'Giorno 3. Senti qualcosa fuori.', 'Spegni la luce e trattieni il respiro.', 'Giorno 7. Il cibo finisce prima del previsto.', 'Dividi ogni razione a metà.', 'Giorno {d}. Qualcosa bussa alla porta.', 'Seguimi per la parte 2. Ti restano ancora {n} giorni.'],
    titles: ['Sopravviveresti {n} giorni?', '{T}: giorno per giorno'], caption: '{T}. Quanto resisteresti? #stickman #sopravvivenza #fyp', tip: 'Metti la prima frase come testo sullo schermo nel primo secondo.'
  },
  pt: {
    hooks: ['{n} dias. {T}. Um erro e acabou.', 'Você tem {n} dias para sobreviver: {T}.', 'A maioria morre no dia {d}. Veja por quê.'],
    cards: ['{n} DIAS. UM ERRO.', 'SOBREVIVA {n} DIAS', 'O DIA {d} MATA'],
    beats: ['{n} dias. {T}. Um erro e acabou.', 'Ninguém vem te salvar. Você está sozinho.', 'Dia 1. Você conta tudo o que tem.', 'Água para três dias. Comida para cinco.', 'Dia 3. Você ouve algo lá fora.', 'Você apaga a luz e prende a respiração.', 'Dia 7. A comida acaba mais rápido do que o planejado.', 'Você divide cada ração em duas.', 'Dia {d}. Algo bate na porta.', 'Me segue para a parte 2. Você ainda tem {n} dias.'],
    titles: ['Você sobreviveria {n} dias?', '{T}: dia a dia'], caption: '{T}. Quanto tempo você aguentaria? #stickman #sobrevivencia #fyp', tip: 'Coloque a primeira frase como texto na tela no primeiro segundo.'
  },
  nl: {
    hooks: ['{n} dagen. {T}. Eén fout en het is voorbij.', 'Je hebt {n} dagen om te overleven: {T}.', 'De meeste mensen sterven op dag {d}. Dit is waarom.'],
    cards: ['{n} DAGEN. EÉN FOUT.', 'OVERLEEF {n} DAGEN', 'DAG {d} DOODT'],
    beats: ['{n} dagen. {T}. Eén fout en het is voorbij.', 'Niemand komt je redden. Je bent helemaal alleen.', 'Dag 1. Je telt alles wat je hebt.', 'Water voor drie dagen. Eten voor vijf.', 'Dag 3. Je hoort iets buiten.', 'Je doet het licht uit en houdt je adem in.', 'Dag 7. Het eten raakt sneller op dan gepland.', 'Je deelt elk rantsoen in tweeën.', 'Dag {d}. Er klopt iets op de deur.', 'Volg voor deel 2. Je hebt nog {n} dagen.'],
    titles: ['Zou jij {n} dagen overleven?', '{T}: dag voor dag'], caption: '{T}. Hoe lang zou jij het volhouden? #stickman #survival #fyp', tip: 'Zet de eerste zin als tekst in beeld in de eerste seconde.'
  }
};
const DAYW = { da: 'DAG', en: 'DAY', de: 'TAG', es: 'DÍA', sv: 'DAG', no: 'DAG', fr: 'JOUR', it: 'GIORNO', pt: 'DIA', nl: 'DAG' };
const DAYS = { da: 'Dag', en: 'Day', de: 'Tag', es: 'Día', sv: 'Dag', no: 'Dag', fr: 'Jour', it: 'Giorno', pt: 'Dia', nl: 'Dag' };
function templateScript(v) {
  const L = TPL[v.lang] || TPL.en;
  const n = +(String(v.topic).match(/\d+/) || [30])[0], P = storyPlan(v), lo = P.from || 1, hi = P.to || n, d = Math.max(lo, Math.min(hi, Math.round(lo + (hi - lo) * .8)));
  const T = String(v.topic || '').replace(/[.!?]+$/, '').trim(), h = v.sig || v.hero || '';
  const f = s => s.replace(/\{n\}/g, n).replace(/\{d\}/g, d).replace(/\{T\}/g, T).replace(/\{h\}/g, h || '—');
  const want = Math.max(5, (+v.len || 30) <= 90 ? Math.round((+v.len || 30) / 3.3) : beatsFor(+v.len));
  const q = x => Math.max(lo, Math.round(lo + (hi - lo) * x)), days = [0, 0, lo, lo, q(.25), q(.25), q(.5), q(.5), d, d];
  const moods = ['tense', 'tense', 'calm', 'calm', 'tense', 'tense', 'tense', 'calm', 'danger', 'danger'];
  const acts = ['look', 'think', 'sit', 'point', 'look', 'panic', 'think', 'sit', 'panic', 'look'];
  const DW = DAYW[v.lang] || 'DAY', DS = DAYS[v.lang] || 'Day';
  const mk = (k, dayN, text) => ({ say: text, onscreen: dayN ? DW + ' ' + dayN : '', day: dayN || 0, scene: { act: acts[k], mood: moods[k], night: k >= 5 } });
  let beats;
  if (want <= L.beats.length) {
    const idx = [...Array(want - 1).keys()].concat([L.beats.length - 1]);
    const rx0 = new RegExp('^' + DS + '\\s*(\\d+|\\{d\\})\\.\\s*');
    beats = idx.map((k, i) => { let tx = f(L.beats[k]); if (rx0.test(tx) && days[k]) tx = DS + ' ' + days[k] + '. ' + tx.replace(rx0, ''); const b = mk(k, days[k], tx); if (i === 0) b.onscreen = f(L.cards[0]); return b });
  } else {
    // lang video: gentag midter-scenerne og lad dagene tælle op
    beats = [mk(0, 0, f(L.beats[0])), mk(1, 0, f(L.beats[1]))];
    beats[0].onscreen = f(L.cards[0]);
    const body = want - 3, rx = new RegExp('^' + DS + '\\s*(\\d+|\\{d\\})\\.\\s*');
    for (let i = 0; i < body; i++) {
      const k = 2 + (i % 7), dayN = Math.max(lo, Math.round(lo + (hi - lo) * i / Math.max(1, body - 1)));
      // hvert afsnit fylder så meget tid, som videolængden kræver (ca. 2,6 sek pr. linje)
      const per = Math.max(1, Math.round((+v.len / want) / 2.6));
      let s = [...Array(per).keys()].map(j => f(L.beats[2 + ((i * per + j) % 7)]).replace(rx, '')).join(' ');
      s = DS + ' ' + dayN + '. ' + s;
      beats.push(mk(k, dayN, s));
    }
    beats.push(mk(9, hi, f(L.beats[L.beats.length - 1])));
  }
  return {
    title: f(L.titles[0]), hooks: L.hooks.map((x, i) => ({ text: f(x), onscreen: f(L.cards[i]) })), beats,
    titles: L.titles.map(f), caption: f(L.caption), tip: L.tip
  };
}

// serie uden AI: dagene tæller op, hvert afsnit slutter med en cliffhanger
function templateSeries(N, p) {
  const v = typeof getInput === 'function' ? getInput() : { lang: 'da', topic: '' };
  const L = TPL[v.lang] || TPL.en, DS = DAYS[v.lang] || 'Day';
  const T = String((p.match(/Premise: (.*)/) || [])[1] || v.topic || '').replace(/[.!?]+$/, '').trim();
  const n = +(T.match(/\d+/) || [30])[0];
  const eps = [], rg = partRanges(n, N);
  for (let k = 0; k < N; k++) {
    const d = rg[k][0], d2 = rg[k][1];
    const f = s => s.replace(/\{n\}/g, n).replace(/\{d\}/g, k === N - 1 ? n : d2).replace(/\{T\}/g, T).replace(/\{h\}/g, '');
    const b1 = f(L.beats[2 + (k * 2) % 6]).replace(new RegExp('^' + DS + '\\s*\\d+\\.\\s*'), ''), b2 = f(L.beats[3 + (k * 2) % 6]).replace(new RegExp('^' + DS + '\\s*\\d+\\.\\s*'), '');
    eps.push({ n: k + 1, days: [d, d2], events: [b1, b2], title: T + ' – ' + DS + ' ' + d + (d2 > d ? '-' + d2 : ''), hook: k ? DS + ' ' + d + '. ' + f(L.hooks[k % L.hooks.length]) : f(L.hooks[0]), summary: DS + ' ' + d + '. ' + b1 + ' ' + b2, cliffhanger: k === N - 1 ? f(L.beats[L.beats.length - 1]) : f(L.beats[8]) });
  }
  return { title: f0(L.titles[1], T, n), episodes: eps };
}
const f0 = (s, T, n) => s.replace(/\{T\}/g, T).replace(/\{n\}/g, n);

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
