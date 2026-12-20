const STYLES={
 cine:{n:'Filmisk',p:'cinematic flat vector illustration, characters with big round dark heads and white dot eyes, coloured clothes, muted cold blue-grey exteriors and warm brown interiors, soft vignette, film grain, glowing lights'},
 classic:{n:'Klassisk stickman (hvidt rundt hoved)',p:'hand-drawn 2D cartoon stick figure, round white head, black dot eyes, thin black stick limbs, bold black ink outlines with slight sketchy wobble, painterly digital color, textured environments, warm light against cool blue shadows, muted palette, clean composition'},
 pen:{n:'Kuglepen på papir',p:'black ballpoint pen stick figure doodle on lined white notebook paper, hand-drawn sketchy lines, simple crosshatch shading, a few red pen accents, flat camera'},
 flat:{n:'Flad farvestickman (side-view)',p:'side-view stick figure at ground level, flat color layers, simple geometric shapes, soft fog layers, limited palette, minimal clean vector look'},
 dark:{n:'Mørk og uhyggelig',p:'dark moody 2D stick figure illustration, black silhouette figure with white dot eyes, deep shadows, red emergency light accents, grainy texture, cinematic low light'},
 chalk:{n:'Kridt på tavle',p:'white chalk stick figure drawing on dark green chalkboard, smudged chalk texture, simple hand-drawn lines'},
 cartoon:{n:'Farverig tegnefilm (ikke stickman)',p:'colorful 2D cartoon animation style, simple rounded characters, thick outlines, bright flat colors, expressive faces'},
 anime:{n:'Anime-inspireret',p:'2D anime-inspired illustration, clean line art, cel shading, dramatic lighting, detailed backgrounds'},
 real:{n:'Filmisk realistisk',p:'cinematic photorealistic scene, natural lighting, shallow depth of field, film grain'}
};const beatsFor=len=>{len=+len||30;return len<=90?Math.max(4,Math.round(len/3.5)):Math.min(60,Math.round(len/10))};
const LANG=v=>({da:'Danish (natural, spoken, everyday Danish as young Danes talk, not translated English)',en:'English (natural, spoken, casual)',de:'German (natural, spoken, casual German as young Germans talk, use "du", not translated English)',es:'Spanish (natural, spoken, casual Spanish as young people talk, use "tú", neutral so it works in Spain and Latin America)',sv:'Swedish (natural, spoken, everyday Swedish as young Swedes talk, not translated English)',no:'Norwegian Bokmål (natural, spoken, everyday Norwegian as young Norwegians talk, not translated English)',fr:'French (natural, spoken, casual French, use "tu", not translated English)',it:'Italian (natural, spoken, casual Italian, use "tu", not translated English)',pt:'Brazilian Portuguese (natural, spoken, casual, use "você", not translated English)',nl:'Dutch (natural, spoken, casual Dutch, use "je", not translated English)'})[v.lang]||'English';
const PH={da:'{{dit tal}}',en:'{{your number}}',de:'{{deine Zahl}}',es:'{{tu número}}',sv:'{{ditt tal}}',no:'{{ditt tall}}',fr:'{{ton chiffre}}',it:'{{il tuo numero}}',pt:'{{seu número}}',nl:'{{jouw getal}}'};

// 26 hook-formler, tilpasset fra Jake Schincariols MIT-licenserede instagram-agent-skill
const FORMULAS=[
 ['Cost Confession','Prisen for en fejl','{Specific amount} is what {one mistake} cost me.'],
 ['Negative Command','Stop med at …','Stop {common action}. Do {alternative} instead.'],
 ['Nobody Tells You','Ingen fortæller dig','Nobody tells you that {uncomfortable truth}.'],
 ['The Replacement','Det billige alternativ','{This thing} replaced {expensive thing} for {price}.'],
 ['Time Collapse','Fra lang tid til kort tid','This used to take {long time}. Now it takes {short time}.'],
 ['The Receipt','Jeg testede det i X dage','I {did thing} for {N days}. Here are the actual numbers.'],
 ['Wrong Way, Right Way','Du gør det forkert','You are doing {thing} wrong, and it is not your fault. {Fix}.'],
 ['Insider Leak','Indefra','I spent {N years} {inside the thing}. Here is what we never said out loud.'],
 ['The Steal','Stjæl det her','Steal this {artifact}. It took {time} to get right.'],
 ['If This, Then Watch','Hvis du …, så se med','If you {specific situation}, the next {short time} fixes it.'],
 ['Numbered With A Favourite','X ting, nr. Y er bedst','{N} {things} that {outcome}. Number {k} is the one nobody uses.'],
 ['The Objection','Indvendingen','"{Objection people actually say}." Fine. Here is the version that works anyway.'],
 ['Before And After','Før og efter','{Show old}. {Show new}. {One sentence on the single lever}.'],
 ['The Callout','Til dig der …','{Specific group}, this is the one you have been ignoring.'],
 ['The Flop Record','Mine første X fejlede','My first {N} {attempts} did nothing. Here is what changed on {N+1}.'],
 ['The Verbatim Question','Spørgsmålet jeg altid får','"{Question exactly as people ask it}" I get this every week.'],
 ['Head To Head','A mod B','{A} versus {B}. I tested both for {time} and it was not close.'],
 ['Cold Open Demo','Midt i handlingen','{Start mid-action}. Watch what this does.'],
 ['The Deadline','Før det er for sent','{Thing} changes on/in {time}. Do {action} before then.'],
 ['Permission','Du behøver ikke','You do not need {the thing everyone says you need}.'],
 ['Mid-Sentence Start','Midt i sætningen','...and that is when {the turn}.'],
 ['Contrarian Flip','Vendt talemåde','{Well-known saying, inverted}.'],
 ['The Statistic','Statistikken','{N}% of {group} {surprising fact}. (only real, sourceable numbers)'],
 ['The Reveal','Afsløringen','This is the new {thing}, and it changes {stake}.'],
 ["Someone Else's Result",'En andens resultat','There was one {person} who {outcome} in {time}.'],
 ['The Superlative','Den hurtigste måde','The {fastest/biggest/only} {thing} is {concrete answer}.']
];


const SCENE_SPEC=`STORYBOARD: for EVERY beat add "scene" so the page can draw it as a stickman scene:
- "set": one of ${SETS.join(', ')}
- "act" (what the main character does): one of ${ACTS.join(', ')}
- "props": 0-4 of ${PROPS.join(', ')} (use zombie, person or dog for other characters; tally = day marks on the wall)
- "mood": calm, tense or danger. "cam": wide or close. "night": true or false.
Add "day" (a number) to a beat when the story is at a specific day, else 0. Keep the set consistent unless the story moves.
For each of the 3 thumbnails also give text (max 4 words) and a "scene" in the same format.`;
const CTX=v=>{let s='';
  if(v.voice)s+=`\n- Match this creator's own voice, rhythm and phrasing (style only, never copy facts from it): """${String(v.voice).slice(0,1500)}"""`;
  if(v.series)s+=`\n- This is episode ${v.series.n} of the series "${v.series.title}". Plan for this episode: ${v.series.summary}. ${v.series.prev?'Story so far: '+v.series.prev:''} Keep characters and setting consistent with the series.`;
  return s};


// ---------- historie-motor: overblik, tidsbudget pr. afsnit, hændelser ----------
function totalDays(t){const m=String(t||'').match(/(\d+)\s*(dage|dagar|dager|dagen|days?|tagen|tage|tag|días|dias|día|dia|jours|jour|giorni|giorno|dag)\b/i);return m?Math.min(1000,+m[1]):0}
function partRanges(N,K){const w=i=>1+i*.35;let sum=0;for(let i=0;i<K;i++)sum+=w(i);const out=[];let a=0;
  for(let i=0;i<K;i++){const from=i?out[i-1][1]+1:1;a+=w(i);let to=i===K-1?N:Math.max(from,Math.round(a/sum*N));if(N-to<K-1-i)to=Math.max(from,N-(K-1-i));out.push([from,Math.min(N,to)])}return out}
function storyPlan(v){
  const N=totalDays(v.topic),s=v.series;
  if(s&&s.days)return{N:s.total||N,k:s.n,K:s.of,from:s.days[0],to:s.days[1]};
  const k=!v.part||v.part==='1'?0:(+String(v.part).slice(1)||1),K=Math.max(k,+v.serN||5);
  if(!k||!N)return{N,k,K};const r=partRanges(N,K)[k-1];return{N,k,K,from:r[0],to:r[1]};
}
const STORY=v=>{const p=storyPlan(v),s=v.series;
  let x=`STORY ENGINE (most important: the viewer must always know where we are, what the hero has, and what is at stake):
- Before writing, silently decide the situation: the exact place and its layout, why the hero is stuck there, the rules of the threat, the resources with exact numbers (food, water, battery, ammo…), the goal and the main danger. Stay consistent with it.
- Every beat is a concrete EVENT or DECISION with cause and effect: something happens, the hero reacts, there is a consequence. No filler, no vague mood lines, no summaries like "the days pass". Something new happens at least every ${v.len>90?'8':'4'} seconds.
- Structure: hook (the most dramatic moment or the stakes) → set-up in 1-2 beats (where, why, what you have) → at least ${v.len>90?Math.max(5,Math.round(v.len/40)):3} escalating problems, each worse than the last and each with an attempted fix → a turning point → ${p.k?'a cliffhanger that stops in the middle of danger':'climax and payoff'}.
- Show numbers as they change in "onscreen" (e.g. "WATER: 12 L" then "WATER: 8 L"), so the viewer feels time and loss.
- When time jumps, start the beat with the day ("Day 4.") and say what changed since.`;
  if(p.N&&p.k&&p.from)x+=`\n- TIME BUDGET: the whole story is ${p.N} days told over ${p.K} parts. THIS video is part ${p.k} of ${p.K} and covers ONLY day ${p.from} to day ${p.to}. Never show or mention any day after day ${p.to}. Do NOT finish the ${p.N} days${p.k<p.K?' – the big story stays open':' – this is the finale, resolve it'}. Use the time on few days with much detail. The "day" field of every beat must be between ${p.from} and ${p.to}.`;
  else if(p.N&&!p.k)x+=`\n- TIME BUDGET: this single video covers all ${p.N} days, so pick 5-8 key days and jump between them; every jump brings a new problem.`;
  else if(p.k)x+=`\n- This is part ${p.k}${p.K?' of '+p.K:''}: tell only the part of the story that belongs here and leave the rest for later parts.`;
  if(s&&s.bible)x+=`\n- Series bible (stay consistent): ${s.bible}`;
  if(s&&s.payoff)x+=`\n- Open by paying off the previous part's cliffhanger: "${s.payoff}"`;
  if(s&&s.events)x+=`\n- These events MUST happen in this part, in this order: ${s.events}`;
  if(s&&s.next)x+=`\n- End on this cliffhanger (it leads into the next part): ${s.next}`;
  return x};

function hookRules(v,hookText){
  const f=FORMULAS[+v.formula];
  const pick=f?`All 5 hooks use the formula "${f[0]}": ${f[2]} Write 5 clearly different variants of it.`:
`Each of the 5 hooks uses a DIFFERENT formula from this list, chosen because it genuinely fits this video:
${FORMULAS.map((x,i)=>`${i+1}. ${x[0]}: ${x[2]}`).join('\n')}${v.kind!=='film'?'\nFor survival/story videos, Mid-Sentence Start, The Deadline, Numbered With A Favourite, Nobody Tells You, Wrong Way Right Way, Contrarian Flip and Time Collapse usually fit well, but use judgement.':''}`;
  return `HOOKS
${pick}
- Spoken hook: 5 to 12 words. Put the payload (a number, a duration, a stake word like die/lose/trapped/mistake, or a name) in the FIRST 4 words.
- Talk to the viewer ("you" in the output language) or open with an imperative. Include at least one concrete number or duration and one stake word (loss, risk, cost, danger, saving).
- Never open with a greeting, "so", "today", "stop scrolling", "in this video", "I'll show you", a hashtag or an emoji. No setup: start at the sentence you would normally reach at second six.
- Write a separate on-screen hook card: 6 words or fewer, blunter than the spoken line.
- A hook promises something; the script must deliver it before the halfway mark.
${hookText?`- The script MUST open with this exact hook: "${hookText}"`:''}`;
}

const SHAPE=(v)=>`SCRIPT SHAPE
- HOOK (0-2s, max 3s): the claim.
- STAKE (next ~5s): one line on why this matters to the viewer.
- BODY: one idea per beat, the frame changes every beat, ${v.len>90?'each beat about '+Math.round(v.len/beatsFor(v.len))+' seconds of speech (about '+Math.round(v.len/beatsFor(v.len)*2.75)+' words, 1-3 short sentences). This is a LONG video: build it in chapters (days or stages), with a small cliffhanger or new problem every 30-45 seconds so people keep watching.':'no beat longer than 4 seconds of speech (about 11 words).'} Never three beats in a row without a number, a name, a duration or an amount.
- PAYOFF (last ~3s): deliver what the hook promised, then ONE single ask (follow, comment a word, or save). Only one.
- LOOP: the very last spoken line echoes one key word from the hook, so the replay lands clean.
- Pace: about 2.75 spoken words per second, so about ${Math.round(v.len*2.75)} words in total for ${v.len} seconds.
- Humanize: plain spoken language, short lines, contractions. No em dashes. No slop words (delve, unlock, game-changer, elevate, "let's dive in"). Nothing that sounds written rather than said.
- Numbers over adjectives. Never fabricate statistics, metrics or results; if a real number is needed and unknown, write ${PH[v.lang]||PH.en}.
- On-screen text: 6 words or fewer per card, burned-in style, the hook card is up from frame 1.`;

function promptFilm(v,hookText){
  return `You are an expert short-form video scriptwriter who helps small creators get more views on ${v.plat}.
Write everything the viewer hears or reads in ${LANG(v)}. Keep the JSON keys in English.

Video (the creator films it themselves):
- Topic: ${v.topic}
- Target audience: ${v.aud||'general audience, pick the most likely one'}
- Length: about ${v.len} seconds
- Tone: ${v.tone}
${v.extra?'- Extra wishes: '+v.extra:''}${CTX(v)}

${STORY(v)}

${hookRules(v,hookText)}

${SHAPE(v)}
- One idea per video. For each beat say what to show (shot/b-roll, with motion in the first frame).
- Caption: 1-2 short lines plus 3-6 relevant hashtags.

${SCENE_SPEC}

Answer with ONLY valid JSON, no markdown, in this shape:
{"hooks":[{"formula":"formula name in English exactly as in the list","text":"spoken hook","onscreen":"max 6 words","why":"one short sentence in the output language"}],
"title":"short working title",
"beats":[{"time":"0-2s","say":"...","show":"...","onscreen":"...","day":0,"scene":{"set":"room","act":"talk","props":[],"mood":"calm","cam":"close","night":false}}],
"thumbnails":[{"text":"max 4 words","image":"English image prompt for a vertical thumbnail","scene":{"set":"room","act":"point","props":[],"mood":"tense","cam":"close","night":false}}],
"caption":"...",
"tip":"one practical filming tip for this video"}
Make exactly 5 hooks and exactly 3 thumbnails.`;
}

function promptAI(v,hookText){
  const st=STYLES[v.style]||STYLES.classic, stick=v.kind==='stick';
  const scenes=beatsFor(v.len);
  const part={'1':'A single standalone video. End with the payoff and one comment question, and loop back to the hook word.','s1':'Part 1 of a series: it must work on its own for new viewers, and end on a concrete cliffhanger threat that makes people follow for Part 2. The cliffhanger line still echoes a word from the hook.','s2':'Part 2 of a series: open with its OWN fresh hook (new viewers come here too), recap Part 1 in one sentence max, pay off a mistake or threat from Part 1, and end on a new cliffhanger.'}[v.part]||(()=>{const k=+String(v.part).slice(1);return `Part ${k} of a series: open with its OWN fresh hook (new viewers come here too), recap the story so far in one sentence max, pay off the previous cliffhanger, raise the stakes higher than before, and end on a new cliffhanger.`})();
  return `You write viral faceless ${stick?'AI stickman':'AI-animated'} survival/what-if videos for ${v.plat}.
Voiceover, hooks, titles, on-screen text and caption in ${LANG(v)}. Image and animation prompts ALWAYS in English (AI image tools work best in English). Keep JSON keys in English.

Video:
- Scenario: ${v.topic}
- Target audience: ${v.aud||'teens and young adults who love survival and what-if stories'}
- Length: about ${v.len} seconds, about ${scenes} scenes (${v.len>90?'a new shot every '+Math.round(v.len/scenes)+' seconds':'a new shot every 2-4 seconds'})
- Tone of voiceover: ${v.tone}
- Narration: ${v.pov==='du'?'second person, present tense ("You wake up. The door is locked.") so the viewer IS the hero':'third person about the main character, present tense'}
- Main character: ${v.hero||'invent a short memorable name'}${v.sig?', always wearing/carrying: '+v.sig:', give them ONE signature detail (e.g. a red bandana) that appears in every scene'}
${v.cast?'- Other characters: '+v.cast:'- Keep the cast minimal (main character, maybe one arrival, maybe an animal or object that acts as an alarm)'}
- Art style for every image: ${st.p}
- ${part}
${v.extra?'- Extra wishes: '+v.extra:''}${CTX(v)}

${STORY(v)}

${hookRules(v,hookText)}

${SHAPE(v)}

What makes survival videos perform (follow it):
- One trapped or dangerous place, a ticking clock (Day 1, Day 7, Day 30 or minutes left), and limited resources.
- The story doubles as a practical guide: priorities, rules, concrete numbers (litres of water, days of food), 2-3 smart decisions and 1 mistake with consequences.
- Each sentence is one clear drawable moment. Mix shots: wide, close-up, object insert, top-down map, over-the-shoulder. At least 3 settings. Escalate.
- Keep survival advice realistic. No gore or blood (infected people are pale and hollow-eyed). Safe for monetisation.
- Original story: do not copy any existing channel's characters or episodes.

Image prompts: each self-contained, start with the locked character description, then setting, action, camera angle, lighting, and end with the art style and "vertical 9:16, no text, no letters, no numbers". Put motion in the first scene.
Animation prompts: one simple motion for a 4-5 second clip, locked camera, plus subtle background motion (flicker, dust, rain).

${SCENE_SPEC}

Answer with ONLY valid JSON, no markdown, in this shape:
{"hooks":[{"formula":"formula name in English exactly as in the list","text":"spoken hook","onscreen":"max 6 words","why":"one short sentence"}],
"titles":["5 titles using proven patterns like 'What if...', '30 Days Locked Inside [place]', 'Can you survive...', 'How long would you last...'"],
"title":"best working title",
"character":"locked character description in English, 1-2 sentences, reused in every image prompt",
"characterSheet":"English image prompt for a character reference sheet (front, side, back view, neutral background, ${st.p})",
"beats":[{"time":"0-2s","say":"voiceover line","onscreen":"max 6 words","image":"full English image prompt","motion":"English animation prompt","sound":"short sound effect idea","day":1,"scene":{"set":"bunker","act":"walk","props":["door","lamp"],"mood":"tense","cam":"wide","night":false}}],
"thumbnails":[{"text":"max 4 words in output language","image":"English image prompt for a vertical thumbnail","scene":{"set":"bunker","act":"panic","props":["door"],"mood":"danger","cam":"close","night":false}}],
"cliffhanger":"the final spoken line (payoff/ask or cliffhanger), echoing a hook word",
"caption":"1-2 short lines plus 3-6 hashtags",
"tip":"one practical production tip for this video"}
Make exactly 5 hooks, exactly 3 thumbnails and about ${scenes} beats. The last beat's "say" must equal the cliffhanger line.`;
}

// Hook-score 0-100 efter reglerne i Jake Schincariols MIT-licenserede instagram-agent-skill, udvidet til dansk, tysk og spansk
const RX={
 num:/^(\d[\d.,:%]*|to|tre|fire|fem|seks|syv|otte|ni|ti|tolv|tyve|tredive|halvtreds|hundrede?|tusind|million(er)?|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|thirty|fifty|hundred|thousand|million|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|zwölf|zwanzig|dreißig|hundert|tausend|millionen?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|veinte|treinta|cien|mil|millón|millones|halv|half|halb|medio|dobbelt|doppelt|doble)$/i,
 unit:/^(kr|kroner|\$|€|euro|dkk|sek|sekund(er)?|minut(ter)?|min|time[r]?|dag(e|en)?|døgn|uge[r]?|måned(er)?|år|liter|kg|km|procent|%|seconds?|minutes?|hours?|days?|weeks?|months?|years?|litres?|liters?|sekunden|minuten|stunden?|tage?n?|wochen?|monate?n?|jahre?n?|segundos?|minutos?|horas?|días?|semanas?|meses|mes|años?|litros?)$/i,
 stake:/^(mist|tab|kost|fejl|død|dø|dør|døde|overlev|fanget|farlig|fare|risik|redd|spar|fordobl|fyret|viral|sult|tørst|løber|slipper|alene|sidste|panik|angreb|smitte|epidemi|zombie|alarm|låst|strandet|lost|lose|cost|mistake|broke|saved|save|doubled|fired|die|dead|death|surviv|trapped|danger|risk|starv|alone|last|panic|locked|stranded|infect|verlier|verlor|kost|fehler|tod|tot|sterb|überleb|gefangen|gefahr|gefährlich|rett|spar|verdoppel|gefeuert|hunger|allein|letzt|eingesperrt|perd|cuest|error|muert|morir|muer|sobreviv|atrapad|peligr|riesgo|salv|ahorr|hambre|sol[oa]$|últim|encerrad|pánico)/i,
 weak:/^(så |hej|hey|hi |i dag|today|i denne video|in this video|jeg vil|i want to|lad mig|let me|so |also |hallo|heute|in diesem video|ich will|lass mich|hola|hoy|en este v[ií]deo|quiero|déjame|bueno )/i,
 you:/(^|[^\p{L}])(du|dig|din|dit|dine|jer|you|your|you're|yours|dich|dir|dein|deine|deinen|euch|tú|tu|tus|te|ti|usted|vosotros)(?=$|[^\p{L}])/iu,
 me:/(^|[^\p{L}])(jeg|mig|min|mit|mine|vi|os|i|me|my|we|our|ich|mich|mir|mein|meine|wir|uns|yo|mi|mis|nosotros)(?=$|[^\p{L}])/iu,
 imp:/^(stop|se|prøv|glem|gør|tag|husk|stjæl|lyt|forestil|tænk|vent|løb|watch|try|steal|forget|imagine|look|listen|wait|run|never|aldrig|hör|schau|stell|vergiss|versuch|warte|klau|mira|escucha|imagina|olvida|prueba|espera|para|nunca|roba|deja)$/i,
 bad:/(stop (med at )?scroll|stop scrolling|hör auf zu scrollen|deja de hacer scroll|i denne video|in this video|in diesem video|en este v[ií]deo|i'll show you|jeg viser dig|ich zeige dir|te enseño|^(hej|hey|hi|hello|hallo|hola)\b|#|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}])/iu
};
const cleanW=x=>x.replace(/^[^\p{L}\p{N}$€%]+|[^\p{L}\p{N}%]+$/gu,'');
const isNum=x=>/\d/.test(x)||RX.num.test(x);
function scoreHook(tx){
  const raw=String(tx||'').trim(), w=raw.replace(/[„“"«»¿¡]/g,'').split(/\s+/).filter(Boolean), cl=w.map(cleanW);
  const n=w.length;
  const length=n>=5&&n<=12?100:n<5?Math.max(0,100-20*(5-n)):Math.max(0,100-11*(n-12));
  const cap=(x,i)=>i>0&&/^\p{Lu}\p{Ll}/u.test(x)&&UI_CAPS(x);
  let spec=0;cl.forEach((x,i)=>{if(isNum(x)||RX.unit.test(x)||cap(x,i))spec++});
  const specificity=spec===0?15:spec===1?75:100;
  const st=cl.filter(x=>RX.stake.test(x)).length;
  const stakes=st===0?20:st===1?70:100;
  const fi=cl.findIndex((x,i)=>isNum(x)||RX.stake.test(x)||cap(x,i));
  let front=fi<0?30:fi<4?100:fi<7?70:40;if(RX.weak.test(raw.toLowerCase()+' '))front-=30;front=Math.max(0,front);
  const address=RX.you.test(raw)?100:RX.imp.test(cl[0]||'')?90:RX.me.test(raw)?70:35;
  const checks=[['cLen',length],['cSpec',specificity],['cStake',stakes],['cFront',front],['cYou',address]];
  const vals=checks.map(c=>c[1]), mean=vals.reduce((a,b)=>a+b,0)/vals.length, min=Math.min(...vals);
  const deal=RX.bad.test(raw)?1:0;
  const score=Math.max(0,Math.round(mean*.6+min*.4-15*deal));
  const g=score>=70&&min>=55&&!deal?0:score>=50?1:2;
  return{score,g,checks,deal};
}
// Tysk skriver alle navneord med stort, så store bogstaver tæller ikke som navn på tysk
let OUTLANG='da';
const UI_CAPS=()=>OUTLANG!=='de';

const f1=x=>UI==='en'?x.toFixed(1):x.toFixed(1).replace('.',',');
const words=s=>String(s||'').trim().split(/\s+/).filter(Boolean).length;
const hasConcrete=s=>String(s).split(/\s+/).map(cleanW).some((x,i)=>isNum(x)||RX.unit.test(x)||(i>0&&/^\p{Lu}\p{Ll}/u.test(x)&&UI_CAPS()));
function checkScript(v,res,hook){
  const secs=res.beats.map(b=>words(b.say)/WPS), total=secs.reduce((a,b)=>a+b,0), flags=[];
  if(secs[0]>3)flags.push(t('fHook',{s:f1(secs[0])}));
  secs.forEach((s,i)=>{if(i>0&&s>4)flags.push(t('fBeat',{n:i+1,s:f1(s)}))});
  let run=0;for(let i=1;i<res.beats.length;i++){run=hasConcrete(res.beats[i].say)?0:run+1;if(run===3){flags.push(t('fRun',{n:i-1}));break}}
  const target=+v.len;
  if(total>target*1.15)flags.push(t('fLong',{s:Math.round(total),t:target,w:Math.round((total-target)*WPS)}));
  else if(total<target*.7)flags.push(t('fShort',{s:Math.round(total),t:target}));
  const key=w=>new Set(String(w).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>=4));
  const hk=key(hook||res.beats[0]?.say), lastLine=res.beats[res.beats.length-1]?.say||'';
  const loop=[...key(lastLine)].some(x=>hk.has(x));
  if(!loop)flags.push(t('fLoop'));
  if(/—/.test(res.beats.map(b=>b.say).join(' ')))flags.push(t('fDash'));
  const cards=res.beats.filter(b=>b.onscreen).length;
  const longCards=res.beats.filter(b=>words(b.onscreen)>6).length;
  if(longCards)flags.push(t('fCards',{n:longCards}));
  return{secs,total,flags,cards,loop};
}

// ---------- flere AI-opgaver ----------
function parseJSON(s,need){
  s=String(s||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/```\s*$/,'');
  const a=s.indexOf('{'),b=s.lastIndexOf('}');
  if(a<0||b<a)throw new Error('no json');
  const j=JSON.parse(s.slice(a,b+1));
  for(const k of need||[])if(!Array.isArray(j[k]))throw new Error('shape');
  return j;
}
let sample=null;
async function ask(p,need,opts){
  const o=Object.assign({modelTier:'default'},opts||{});
  const r=await sample(p,o);
  try{const j=parseJSON(r.text,need);j._sources=r.sources;return j}catch(e){
    const r2=await sample(p+'\n\nIMPORTANT: Reply with the JSON object only, nothing else.',o);
    const j=parseJSON(r2.text,need);j._sources=r2.sources;return j;
  }
}
const REWRITE=(v,res,i,mode)=>`You are editing one beat of a short ${v.plat} video script. Output language: ${LANG(v)} (image/motion prompts in English).
Whole script for context:
${res.beats.map((b,k)=>`${k+1}. [${b.time}] ${b.say}`).join('\n')}

Rewrite ONLY beat ${i+1} to be ${({short:'shorter and punchier (fewer words, same meaning)',drama:'more dramatic and tense',fun:'funnier, with dry humour',scary:'scarier and more eerie, without gore'})[mode]}. Keep it a natural spoken line, max 11 words, no em dashes. Keep the same time slot and story logic.${i===res.beats.length-1?' It is the last line: keep echoing a key word from the hook so the video loops.':''}${i===0?' It is the hook: keep the payload in the first 4 words.':''}
${SCENE_SPEC}
Answer with ONLY JSON: {"say":"...","onscreen":"max 6 words","show":"what to show","image":"English image prompt","motion":"English animation prompt","scene":{"set":"","act":"","props":[],"mood":"","cam":"","night":false}}`;

const BOOST=(v,txt)=>`You improve short-video hooks. Output language: ${LANG(v)}.
Original hook: "${txt}"
Topic: ${v.topic||'(same as the hook)'}
Write 3 stronger versions. Rules: 5 to 12 words. A number, duration or name in the first 4 words. At least one stake word (lose, die, trapped, mistake, save, risk, cost). Talk to "you" or open with an imperative. No greeting, no "in this video", no hashtag, no emoji. Each uses a different formula from: ${FORMULAS.map(f=>f[0]).join(', ')}.
Answer with ONLY JSON: {"hooks":[{"formula":"English formula name","text":"...","onscreen":"max 6 words","why":"one short sentence in the output language"}]}`;

const SERIES=v=>{const K=v.serN||10,N=totalDays(v.topic),rg=N?partRanges(N,K):null;return `Plan a ${K}-episode series of faceless ${v.kind==='film'?'':'stickman '}short videos for ${v.plat}. Language: ${LANG(v)}.
Premise: ${v.topic}
Audience: ${v.aud||'teens and young adults who love survival and what-if stories'}
Main character: ${v.hero||'invent one'}${v.sig?', always with '+v.sig:''}.
Each video is about ${v.len} seconds.

First write a series bible (3-4 sentences): the exact place and layout, why the hero is trapped, the rules of the threat, starting supplies with exact numbers, and any other characters.
${N?`TIME: the premise spans ${N} days. Split the days over the episodes in order, with no gaps and no overlap: episode 1 starts at day 1 and the last episode ends at day ${N}. Early episodes cover few days in detail, later ones jump faster. Use this split: ${rg.map((r,i)=>'ep '+(i+1)+' = day '+r[0]+'-'+r[1]).join(', ')}.`:'TIME: give every episode a clear time span that continues from the previous one.'}
ARC across the whole series: episode 1 = set-up and the first real threat. The middle episodes escalate (supplies run low, a newcomer arrives, someone lies, an injury, the threat gets inside). Put one midpoint twist that changes the plan. The last episode is the climax and resolution (escape, rescue or final stand) and pays off something from episode 1.
EVERY episode: its own hook for new viewers, 4-6 concrete events (short phrases, each a real thing that happens), and a concrete cliffhanger that the next episode opens by paying off. Nothing repeats. No gore. Original story.
Answer with ONLY JSON: {"title":"series title","bible":"3-4 sentences","episodes":[{"n":1,"days":[1,3],"title":"episode title","hook":"first spoken line, max 12 words","events":["event 1","event 2","event 3","event 4"],"summary":"2 sentences of what happens","cliffhanger":"the last line"}]} with exactly ${K} episodes.`};

const PLAN=(v,start)=>`Make a 30-day content plan for a small creator posting one ${v.plat} short per day. Language: ${LANG(v)}.
Niche: ${v.topic||'stickman survival and what-if videos'}. Audience: ${v.aud||'teens and young adults'}.
Mix: ongoing series episodes, standalone what-if scenarios, survival tips told as stories, and a few experiments. Vary hook formulas. Mark the best upload time as a local time like "18:00" (evenings and weekends perform best for teens).
Answer with ONLY JSON: {"days":[{"day":1,"title":"video title","hook":"first spoken line, max 12 words","format":"stickman, animation or filmed","time":"18:00"}]} with exactly 30 days.`;

const TRENDS=v=>`Search the web for what is trending RIGHT NOW (this month) in short-form survival, what-if, disaster and stickman animation videos on YouTube Shorts, TikTok and Instagram Reels, and in news events that creators are turning into what-if videos. Then give 8 concrete video ideas for a small creator.
Language for the answer: ${LANG(v)}.
Answer with ONLY JSON: {"trends":[{"topic":"short topic","why":"why it is trending, one sentence","idea":"a concrete video title","url":"https source URL or empty"}]}`;

// ---------- filer ----------
const pad=(n,l=2)=>String(n).padStart(l,'0');
function srtTime(s){const ms=Math.round(s*1000),h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),se=Math.floor(ms%60000/1000);return`${pad(h)}:${pad(m)}:${pad(se)},${pad(ms%1000,3)}`}
function makeSRT(beats){
  const tl=timeline(beats);let n=1,out=[];
  beats.forEach((b,i)=>{const w=String(b.say||'').split(/\s+/).filter(Boolean),ch=[];for(let k=0;k<w.length;k+=5)ch.push(w.slice(k,k+5).join(' '));
    ch.forEach((c,k)=>{const a=tl[i].start+tl[i].dur*k/ch.length,e=tl[i].start+tl[i].dur*(k+1)/ch.length;out.push(`${n++}\n${srtTime(a)} --> ${srtTime(e)}\n${c}\n`)})});
  return out.join('\n');
}
function icsEsc(s){return String(s||'').replace(/[\\,;]/g,m=>'\\'+m).replace(/\n/g,'\\n')}
function makeICS(days,start){
  const d0=new Date(start+'T00:00:00');const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Stickstudio//DA','CALSCALE:GREGORIAN'];
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  days.forEach((x,i)=>{const d=new Date(d0);d.setDate(d0.getDate()+i);const [hh,mm]=String(x.time||'18:00').split(':');
    const ds=`${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(+hh||18)}${pad(+mm||0)}00`;
    L.push('BEGIN:VEVENT',`UID:stickstudio-${i}-${Date.now()}@stickstudio`,`DTSTAMP:${stamp}`,`DTSTART:${ds}`,'DURATION:PT30M',`SUMMARY:${icsEsc(x.title)}`,`DESCRIPTION:${icsEsc((x.hook||'')+' · '+(x.format||''))}`,'END:VEVENT')});
  L.push('END:VCALENDAR');return L.join('\r\n');
}
const csvCell=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
function makeCSV(rows,cols){return[cols.map(csvCell).join(',')].concat(rows.map(r=>cols.map(c=>csvCell(r[c])).join(','))).join('\n')}

const IDEA_PROMPT=v=>`List 8 fresh, original survival / what-if scenarios for viral faceless ${v.kind==='stick'?'stickman':'animated'} short videos on ${v.plat}, for ${v.aud||'teens and young adults'}.
Use proven formats: trapped in one familiar place for X days (bunker, supermarket, school, cellar, ship), sudden disasters (epidemic, blackout, flood, nuclear alarm), being stranded, and 'what if' twists. Mix well-known and surprising ones. Avoid gore.
${v.topic?`The creator is interested in: ${v.topic}. Make some ideas close to that.`:''}
Write in ${LANG(v)}.
Answer with ONLY valid JSON: {"ideas":[{"title":"catchy video title","hook":"first line of voiceover, max 12 words"}]}`;

