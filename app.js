// Stickstudio 2.0: brugerfladen
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const UK='stickstudio.ui',CK='stickstudio.cur';
let busy=false,cur=null,step=1,tab='hooks',dl=null,tts=null,webOK=false,statusKey='',statusRaw=null,lastVideo=null;
const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
const kind=()=>document.querySelector('[name=kind]:checked').value;
const radio=n=>document.querySelector(`[name=${n}]:checked`).value;
const newId=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const LN={da:'Dansk',en:'English',de:'Deutsch',es:'Español',sv:'Svenska',no:'Norsk',fr:'Français',it:'Italiano',pt:'Português',nl:'Nederlands'};
const GC=['var(--ok)','var(--warn)','var(--acc)'];
const grade=g=>t('grade').split('|')[g];
const fname=h=>{const i=FORMULAS.findIndex(x=>x[0].toLowerCase()===String(h.formula||'').toLowerCase());return i<0?(h.formula||h.style||''):UI==='en'?FORMULAS[i][0]:FN[UI][i]};
function setStatus(k,raw){statusKey=k||'';statusRaw=raw??null;$('status').textContent=raw??(k?t(k):'')}

// ---------- sprog ----------
function applyUI(lang,setOut){
  UI=L.includes(lang)?lang:'da';document.documentElement.lang=UI;$('uilang').value=UI;
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  document.querySelectorAll('[data-ip]').forEach(e=>e.placeholder=t(e.dataset.ip));
  document.querySelectorAll('[data-ia]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.ia)));
  if(setOut){const r=$('lang-'+UI);if(r)r.checked=true}
  fillSelects();drawChips();drawScen();drawExamples();renderLib();renderLab();
  if(cur)renderResult();
  if(Tools.series)renderSeries();if(Tools.plan)renderPlan();if(Tools.trends)renderTrends();
  if(statusKey)setStatus(statusKey,statusRaw);
  $('pvPlay').textContent=t(P.playing?'pause':'play');
  try{localStorage.setItem(UK,UI)}catch(e){}
}
$('uilang').addEventListener('change',e=>applyUI(e.target.value,true));

// ---------- valgmenuer ----------
function fillStyles(){
  const k=kind(),c0=$('style').value;
  const keys=k==='stick'?['classic','pen','flat','dark','chalk']:['cartoon','anime','real','dark','flat'];
  $('style').innerHTML=keys.map(x=>`<option value="${x}">${esc(STYLE_N[x][L.indexOf(UI)])}</option>`).join('');
  if(keys.includes(c0))$('style').value=c0;
  drawStylePv();
}
function fillSelects(){
  const tone=$('tone').value||TONES[0][0],f=$('formula').value;
  $('tone').innerHTML=TONES.map(r=>`<option value="${esc(r[0])}">${esc(toneLabel(r[0]))}</option>`).join('');
  $('tone').value=tone;if(!$('tone').value)$('tone').value=TONES[0][0];
  $('formula').innerHTML=`<option value="">${esc(t('formAuto'))}</option>`+FORMULAS.map((x,i)=>`<option value="${i}">${esc(UI==='en'?x[0]:FN[UI][i]+' ('+x[0]+')')}</option>`).join('');
  $('formula').value=f;fillStyles();
}
const PV_SC={set:'bunker',act:'look',props:['door','shelf','lamp'],mood:'tense',cam:'wide'};
function drawStylePv(){
  const box=$('stylePv');box.innerHTML='';
  [...$('style').options].forEach(o=>{const cv=document.createElement('canvas');cv.width=180;cv.height=320;cv.title=o.textContent;cv.className=o.value===$('style').value?'on':'';
    cv.onclick=()=>{$('style').value=o.value;$('style').dispatchEvent(new Event('change',{bubbles:true}))};
    box.appendChild(cv);const c=cv.getContext('2d');c.save();c.scale(cv.width/SW,cv.height/SH);drawScene(c,PV_SC,1.2,{style:o.value,sig:sigOf($('sig').value||'rødt bandana')});c.restore()});
}
$('style').addEventListener('change',drawStylePv);
let sigT=0;$('sig').addEventListener('input',()=>{clearTimeout(sigT);sigT=setTimeout(drawStylePv,400)});
document.querySelectorAll('[name=kind]').forEach(r=>r.addEventListener('change',()=>{fillStyles()}));

// ---------- trin ----------
function go(n,scroll){
  step=n;document.querySelectorAll('.panel').forEach(p=>p.hidden=+p.dataset.panel!==n);
  document.querySelectorAll('#stepnav button').forEach(b=>{const s=+b.dataset.step;b.toggleAttribute('aria-current',false);if(s===n)b.setAttribute('aria-current','step');b.classList.toggle('done',s<n||(s===4&&!!cur&&n!==4))});
  if(scroll!==false)$('studio').scrollIntoView({behavior:red?'auto':'smooth',block:'start'});
  if(n===4){P.resize();if(cur&&!P.playing)P.play()}
}
$('stepnav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.step)});
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.go)));

// ---------- input ----------
function getInput(){
  return{kind:kind(),topic:$('topic').value.trim(),aud:$('aud').value.trim(),lang:radio('lang'),plat:radio('plat'),
    len:$('len').value,tone:$('tone').value,formula:$('formula').value,extra:$('extra').value.trim(),
    style:$('style').value,hero:$('hero').value.trim(),sig:$('sig').value.trim(),cast:$('cast').value.trim(),pov:radio('pov'),part:$('part').value,voice:$('voice').value.trim()};
}
function setInput(v){
  const k=v.kind||'stick';$('kind-'+k).checked=true;fillStyles();
  for(const id of['topic','aud','len','formula','extra','hero','sig','cast','part'])if(v[id]!=null)$(id).value=v[id];
  const tr=TONES.find(r=>r.includes(v.tone));if(tr)$('tone').value=tr[0];
  if(v.style){$('style').value=v.style;drawStylePv()}
  const lr=$('lang-'+v.lang);if(lr)lr.checked=true;
  $({'TikTok':'plat-tt','YouTube Shorts':'plat-yt','Instagram Reels':'plat-ig'}[v.plat]||'plat-tt').checked=true;
  if(v.pov)$(v.pov==='du'?'pov-du':'pov-3').checked=true;
}
function drawPicks(){document.querySelectorAll('.chips.pick').forEach(el=>{el.innerHTML=pickList(el.dataset.pick).map(x=>`<button type="button" data-v="${esc(x)}">${esc(x)}</button>`).join('')})}
document.addEventListener('click',e=>{const b=e.target.closest('.chips.pick [data-v]');if(!b)return;const f=b.parentElement.dataset.pick,inp=$(f);if(!inp)return;const v=b.dataset.v;
  if(f==='cast'||f==='extra'){const cur=inp.value.trim();if(!cur.split(/,\s*/).includes(v))inp.value=cur?cur+', '+v:v}else inp.value=v;
  inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))});
function drawChips(){drawPicks();$('chips').innerHTML=SC[UI].map(s=>`<button type="button" data-t="${esc(s[0])}">${esc(s[0])}</button>`).join('')}
$('chips').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){$('topic').value=b.dataset.t;$('topic').dispatchEvent(new Event('input',{bubbles:true}))}});
function drawScen(){$('sgrid').innerHTML=SC[UI].map(s=>`<button type="button" data-t="${esc(s[0])}">${esc(s[0])}<small>${esc(s[1])}</small></button>`).join('')}
$('sgrid').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('kind-stick').checked=true;fillStyles();$('topic').value=b.dataset.t;go(1);setTimeout(()=>$('topic').focus({preventScroll:true}),400)});

// ---------- scener: gæt hvis AI'en ikke gav en ----------
const SET_HINT=[[/bunker|shelter|schutz|refugio/i,'bunker'],[/k[æe]lder|cellar|keller|s[óo]tano/i,'cellar'],[/supermark|butik|store|laden|tienda/i,'supermarket'],[/[øo]de ?[øo]|island|insel|isla/i,'island'],[/strand|beach|playa/i,'beach'],[/skov|forest|wald|bosque/i,'forest'],[/elevator|aufzug|ascensor/i,'elevator'],[/skole|school|schule|escuela/i,'school'],[/hospital|krankenhaus/i,'hospital'],[/skib|ship|boat|schiff|barco/i,'ship'],[/sne|snow|schnee|nieve|frost/i,'snow'],[/[øo]rken|desert|w[üu]ste|desierto/i,'desert'],[/bil|car|auto|coche/i,'car'],[/hus|house|haus|casa|hjem|home/i,'house'],[/by|city|stadt|ciudad|epidemi|pandemi|epidem/i,'city'],[/hule|cave|h[öo]hle|cueva/i,'cave']];
const ACT_CYCLE=['walk','look','talk','point','think','run','sit','panic'];
function normalize(res,v){
  res.hooks=Array.isArray(res.hooks)?res.hooks:[];res.beats=Array.isArray(res.beats)?res.beats:[];
  const set=(SET_HINT.find(([r])=>r.test(v.topic||''))||[0,'room'])[1];
  res.beats.forEach((b,i)=>{if(!b.scene||typeof b.scene!=='object')b.scene={};const s=b.scene;
    if(!SETS.includes(s.set))s.set=set;if(!ACTS.includes(s.act))s.act=ACT_CYCLE[i%ACT_CYCLE.length];
    s.props=(Array.isArray(s.props)?s.props:[]).filter(p=>PROPS.includes(p)).slice(0,5);
    if(!['calm','tense','danger'].includes(s.mood))s.mood=i===res.beats.length-1?'danger':'tense';
    if(s.cam!=='close')s.cam='wide';s.night=!!s.night;b.day=+b.day||0});
  if(!Array.isArray(res.thumbnails)||!res.thumbnails.length)res.thumbnails=res.hooks.slice(0,3).map((h,i)=>({text:h.onscreen||h.text,scene:res.beats[[res.beats.length-1,0,1][i]]?.scene||{}}));
  res.thumbnails.forEach(x=>{if(!x.scene)x.scene=res.beats[0]?.scene||{}});
  return res;
}

// ---------- AI ----------
const errKey=e=>e&&e.code==='rate_limited'?'errRate':e&&e.code==='not_granted'?'errGrant':'errGen';
function lock(on,btn,txt){busy=on;['go','one'].forEach(id=>$(id).disabled=on);if(btn){btn.disabled=on;if(on){btn.dataset.o=btn.textContent;btn.innerHTML='<span class="spin"></span>'+esc(txt)}else if(btn.dataset.o)btn.textContent=t(btn.dataset.i||'')||btn.dataset.o}}
async function run(hookText,oneClick,vOver){
  if(busy)return;const v=vOver||getInput();
  if(!v.topic){setStatus('needTopic');go(1);$('topic').focus();return}
  if(!sample){setStatus('stNotReady');return}
  const btn=oneClick?$('one'):$('go');lock(true,btn,t('goBusy'));
  setStatus(hookText?'stHook':v.kind==='film'?'stFilm':'stAI');
  try{
    const res=normalize(await ask(v.kind==='film'?promptFilm(v,hookText):promptAI(v,hookText),['hooks','beats']),v);
    delete res._sources;
    if(hookText&&cur){res.hooks=cur.res.hooks;res.picked=hookText}
    cur={id:(hookText&&cur&&!cur.example)?cur.id:newId(),type:'script',created:Date.now(),title:res.title||v.topic,input:v,res};
    if(v.series)cur.series=v.series;
    saveCur();Store.save(cur);
    setStatus('');tab='hooks';renderResult();go(4);P.load();
    if(oneClick)makeVideo(true);
  }catch(e){setStatus(errKey(e))}
  finally{lock(false,btn)}
}
$('f').addEventListener('submit',e=>{e.preventDefault();run()});
$('one').addEventListener('click',()=>run(null,true));
$('newBtn').addEventListener('click',()=>{P.pause();go(1)});
function saveCur(){try{localStorage.setItem(CK,JSON.stringify(cur))}catch(e){}}

$('ideas').addEventListener('click',async e=>{
  if(busy)return;if(!sample){setStatus('stNotReady');return}
  const b=e.currentTarget;busy=true;b.disabled=true;b.textContent=t('ideasBusy');
  try{const j=await ask(IDEA_PROMPT(getInput()),['ideas']);
    $('ideaList').innerHTML=j.ideas.map(x=>`<li><div><q>${esc(x.title)}</q><div class="why">${esc(x.hook)}</div></div><button type="button" class="small" data-t="${esc(x.title)}">${esc(t('choose'))}</button></li>`).join('')}
  catch(err){setStatus(errKey(err))}
  finally{busy=false;b.disabled=false;b.textContent=t('ideasB')}
});
$('ideaList').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){$('topic').value=b.dataset.t;$('topic').focus()}});

// ---------- resultat ----------
const prBox=(lab,x)=>x?`<div class="pr"><div><b>${esc(lab)}</b><span>${esc(x)}</span></div><button type="button" class="small" data-copy="${esc(x)}">${esc(t('copy'))}</button></div>`:'';
const scriptText=res=>res.beats.map(b=>`[${b.time}] ${b.say}`+(b.show?`\n  ${t('show')}: ${b.show}`:'')+(b.onscreen?`\n  ${t('ost')}: ${b.onscreen}`:'')).join('\n\n');
const voText=res=>{const l=res.beats.map(b=>b.say);if(res.cliffhanger&&res.cliffhanger.trim()!==String(l[l.length-1]).trim())l.push(res.cliffhanger);return l.join('\n')};
const promptsText=res=>res.beats.map((b,i)=>`Scene ${i+1} (${b.time})\nImage: ${b.image||''}\nMotion: ${b.motion||''}`).join('\n\n');
const isAI=res=>!!res.character||res.beats.some(b=>b.image);
const fileBase=()=>String(cur?.res?.title||cur?.input?.topic||'stickstudio').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,50)||'stickstudio';

function renderResult(){try{fillAIVoices()}catch(e){}
  document.querySelectorAll('#rtabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  if(!cur){$('rbody').innerHTML=`<div class="empty">${esc(t('emptyRes'))}</div>`;return}
  const v=cur.input,res=cur.res;OUTLANG=v.lang||'da';
  const hooks=res.hooks.map((h,i)=>({h,i,s:scoreHook(h.text)})).sort((a,b)=>b.s.score-a.s.score);
  const b0=String(res.beats[0]?.say||'').toLowerCase().replace(/^[.…\s]+/,'').slice(0,15);
  const used=res.hooks.find(h=>h.text===res.picked)||res.hooks.find(h=>b0&&String(h.text).toLowerCase().replace(/^[.…\s]+/,'').startsWith(b0))||hooks[0]?.h;
  const ck=checkScript(v,res,used?.text),us=scoreHook(used?.text);
  const ai=isAI(res);
  let h='';
  if(tab==='hooks'){
    h=`<div class="ready"><h2>${esc(t('ready'))}</h2><dl>
      <div><dt>${esc(t('rHook'))}</dt><dd>${esc(fname(used||{}))}, <b style="color:${GC[us.g]}">${us.score} ${esc(grade(us.g))}</b></dd></div>
      <div><dt>${esc(t('rLen'))}</dt><dd>${esc(t('lenVal',{s:f1(ck.total),n:res.beats.length}))}</dd></div>
      <div><dt>${esc(t('rCards'))}</dt><dd>${ck.cards}</dd></div>
      <div><dt>${esc(t('rLoop'))}</dt><dd>${esc(t(ck.loop?'yes':'no'))}</dd></div></dl>
      ${ck.flags.length?`<ul class="flags">${ck.flags.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:`<p class="okline">${esc(t('okline'))}</p>`}</div>
    <div><div class="bar"><h2>${esc(t('hooksH'))}</h2><span class="note">${esc(t('hooksNote'))}</span></div>
    <ol class="list">${hooks.map(({h,i,s})=>`<li class="${res.picked===h.text?'pick':''}">
      <div><span class="tag">${esc(fname(h))}</span><q>${esc(h.text)}</q>${h.onscreen?`<div class="card">${esc(h.onscreen)}</div>`:''}</div>
      <div class="sc" style="--c:${GC[s.g]}"><b>${s.score}</b><span>${esc(grade(s.g))}</span></div>
      <div class="why">${esc(h.why)}</div>
      <div class="seg act"><button type="button" class="small" data-copy="${esc(h.text)}">${esc(t('copy'))}</button><button type="button" class="small" data-use="${i}">${esc(t('use'))}</button></div>
      <details class="why"><summary>${esc(t('seeScore'))}</summary>${s.checks.map(([k,x])=>`<div class="ck"><span>${esc(t(k))}</span><i><em style="width:${x}%"></em></i><span>${x}</span></div>`).join('')}${s.deal?`<div class="ck bad">${esc(t('deal'))}</div>`:''}</details>
    </li>`).join('')}</ol><p class="note">${esc(t('scoreNote'))}</p></div>`;
  }
  if(tab==='script'){
    const meta=`${esc(v.plat)} · ${esc(+v.len>90?Math.round(v.len/60)+" min":v.len+" s")} · ${esc(LN[v.lang]||v.lang)} · ${esc(toneLabel(v.tone).toLowerCase())}${STYLE_N[v.style]?' · '+esc(STYLE_N[v.style][L.indexOf(UI)].toLowerCase()):''}`;
    h=`<div><div class="bar"><h2>${esc(res.title||t('scriptH'))}</h2>
      <div class="seg"><button type="button" class="small" data-cp="vo">${esc(t('cpV'))}</button>${ai?`<button type="button" class="small" data-cp="pr">${esc(t('cpP'))}</button>`:''}<button type="button" class="small" data-cp="sc">${esc(t('cpS'))}</button></div></div>
      <p class="note" style="margin-top:0">${meta}</p>
      <div class="dl"><button type="button" class="small" data-dl="srt">${esc(t('dlSrt'))}</button><button type="button" class="small" data-dl="txt">${esc(t('dlTxt'))}</button></div>
      <div class="beats">${res.beats.map((b,i)=>`<div class="beat" data-b="${i}">
        <div class="t">${esc(t('scene'))} ${i+1} · ${esc(b.time)} <span class="est${ck.secs[i]>(i?4:3)?' over':''}">${esc(t('est',{s:f1(ck.secs[i])}))}</span></div>
        <p class="say">${esc(b.say)}</p>
        ${b.show?`<div class="see">${esc(t('show'))}: ${esc(b.show)}</div>`:''}
        ${b.onscreen?`<div class="ost">${esc(t('ost'))}: ${esc(b.onscreen)}</div>`:''}
        ${b.sound?`<div class="see">${esc(t('sound'))}: ${esc(b.sound)}</div>`:''}
        ${prBox(t('imgP'),b.image)}${prBox(t('motP'),b.motion)}
        <div class="rw">${['short','drama','fun','scary'].map(m=>`<button type="button" data-rw="${m}" data-bi="${i}">${esc(t('rw'+m[0].toUpperCase()+m.slice(1)))}</button>`).join('')}</div>
      </div>`).join('')}</div></div>
      ${res.cliffhanger&&res.cliffhanger.trim()!==String(res.beats[res.beats.length-1]?.say).trim()?`<div class="msg"><b>${esc(t(v.part&&v.part!=='1'?'cliff':'ending'))}:</b> ${esc(res.cliffhanger)}</div>`:''}
      <p class="note">${esc(t('aiNote'))}</p>`;
  }
  if(tab==='board'){
    h=`<div><div class="bar"><h2>${esc(t('boardH'))}</h2></div><p class="note" style="margin-top:0">${esc(t('boardNote'))}</p>
      <div class="board">${res.beats.map((b,i)=>`<figure data-seek="${i}"><canvas width="270" height="480" data-sb="${i}"></canvas><figcaption><b>${esc(t('scene'))} ${i+1}</b>${esc(b.say)}</figcaption></figure>`).join('')}</div></div>`;
  }
  if(tab==='extra'){
    h=`${Array.isArray(res.titles)&&res.titles.length?`<div><div class="bar"><h2>${esc(t('titlesH'))}</h2></div>
      <ol class="list">${res.titles.map(x=>`<li><div><q>${esc(x)}</q></div><button type="button" class="small" data-copy="${esc(x)}">${esc(t('copy'))}</button></li>`).join('')}</ol></div>`:''}
      <div><div class="bar"><h2>${esc(t('thumbH'))}</h2></div><div class="thumbs">${res.thumbnails.map((x,i)=>`<figure><canvas width="360" height="640" data-th="${i}"></canvas>${x.image?prBox(t('imgP'),x.image):''}<button type="button" class="small" data-png="${i}">${esc(t('dlPng'))}</button></figure>`).join('')}</div></div>
      ${(res.character||res.characterSheet)?`<div><div class="bar"><h2>${esc(t('figH'))}</h2></div><p class="note" style="margin-top:0">${esc(t('figNote'))}</p>${prBox(t('figDesc'),res.character)}${prBox(t('figSheet'),res.characterSheet)}</div>`:''}
      <div><div class="bar"><h2>${esc(t('capH'))}</h2><button type="button" class="small" data-copy="${esc(res.caption)}">${esc(t('copy'))}</button></div><div class="cap">${esc(res.caption)}</div></div>
      ${res.tip?`<div class="msg"><b>${esc(t('tip'))}:</b> ${esc(res.tip)}</div>`:''}`;
  }
  $('rbody').innerHTML=h;
  const o=drawOpts();
  $('rbody').querySelectorAll('canvas[data-sb]').forEach(cv=>{const i=+cv.dataset.sb,b=res.beats[i],c=cv.getContext('2d');c.save();c.scale(cv.width/SW,cv.height/SH);drawScene(c,Object.assign({day:b.day},b.scene),1.3,o);overlay(c,{card:b.onscreen,day:b.day?t('day')+' '+b.day:null});c.restore()});
  $('rbody').querySelectorAll('canvas[data-th]').forEach(cv=>paintThumb(cv,res.thumbnails[+cv.dataset.th],o));
  markBoard();
}
function paintThumb(cv,x,o){const c=cv.getContext('2d');c.save();c.scale(cv.width/SW,cv.height/SH);drawScene(c,x.scene||{},1.6,o);overlay(c,{big:x.text});c.restore()}
function markBoard(){$('rbody').querySelectorAll('.board figure').forEach(f=>f.classList.toggle('on',+f.dataset.seek===P.idx))}
$('rtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.tab;renderResult()});
const drawOpts=()=>({style:cur?.input?.style||'classic',sig:sigOf(cur?.input?.sig||''),dayWord:t('day')});

async function copy(x,btn){try{await navigator.clipboard.writeText(x);const o=btn.textContent;btn.textContent=t('copied');setTimeout(()=>btn.textContent=o,1500)}catch(e){setStatus('copyFail')}}
async function saveFile(name,data){
  if(!dl){setStatus('dlNA');return false}
  try{await dl.save({filename:name,data});return true}catch(e){if(e&&e.code!=='declined')setStatus('dlFail');return false}
}
$('rbody').addEventListener('click',async e=>{
  const c=e.target.closest('[data-copy]');if(c)return copy(c.dataset.copy,c);
  const cp=e.target.closest('[data-cp]');if(cp)return copy(cp.dataset.cp==='vo'?voText(cur.res):cp.dataset.cp==='pr'?promptsText(cur.res):scriptText(cur.res),cp);
  const u=e.target.closest('[data-use]');if(u&&cur)return run(cur.res.hooks[+u.dataset.use].text,false,cur.input);
  const d=e.target.closest('[data-dl]');if(d){return d.dataset.dl==='srt'?saveFile(fileBase()+'.srt.txt',makeSRT(cur.res.beats)):saveFile(fileBase()+'.txt',(cur.res.title||'')+'\n\n'+scriptText(cur.res)+'\n\n'+(cur.res.caption||''))}
  const pg=e.target.closest('[data-png]');if(pg){const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;paintThumb(cv,cur.res.thumbnails[+pg.dataset.png],drawOpts());cv.toBlob(b=>b&&saveFile(fileBase()+'-thumbnail-'+(+pg.dataset.png+1)+'.png',b),'image/png');return}
  const sk=e.target.closest('[data-seek]');if(sk){P.seek(+sk.dataset.seek);return}
  const rw=e.target.closest('[data-rw]');if(rw)return rewrite(+rw.dataset.bi,rw.dataset.rw,rw);
});

async function rewrite(i,mode,btn){
  if(busy||!cur)return;if(!sample){setStatus('stNotReady');return}
  busy=true;const o=btn.textContent;btn.innerHTML='<span class="spin" style="border-color:#8886;border-top-color:currentColor"></span>'+esc(t('rwBusy'));
  try{const j=await ask(REWRITE(cur.input,cur.res,i,mode));delete j._sources;
    const b=cur.res.beats[i];for(const k of['say','onscreen','show','image','motion'])if(typeof j[k]==='string'&&j[k])b[k]=j[k];
    if(j.scene&&typeof j.scene==='object')b.scene=j.scene;normalize(cur.res,cur.input);
    if(i===cur.res.beats.length-1&&cur.res.cliffhanger)cur.res.cliffhanger=b.say;
    saveCur();Store.save(cur);renderResult();P.load(i);
  }catch(e){setStatus(errKey(e))}
  finally{busy=false;btn.textContent=o}
}

// ---------- telefon-afspiller ----------
const P={cv:$('pv'),idx:0,time:0,playing:false,last:0,voice:false,
  resize(){const r=window.devicePixelRatio>1?2:1;const w=Math.round((this.cv.clientWidth||300)*r);if(w&&this.cv.width!==w){this.cv.width=w;this.cv.height=Math.round(w*16/9)}this.draw()},
  load(i){this.beats=cur?cur.res.beats:heroBeats();this.tl=timeline(this.beats);this.total=this.tl.length?this.tl[this.tl.length-1].start+this.tl[this.tl.length-1].dur:1;this.seek(i||0);if(!this.playing)this.play()},
  seek(i){if(!this.tl)return;this.idx=Math.max(0,Math.min(i,this.tl.length-1));this.time=this.tl[this.idx].start;this.draw();markBoard()},
  play(){if(this.playing)return;this.playing=true;this.last=performance.now();$('pvPlay').textContent=t('pause');requestAnimationFrame(this.tick)},
  pause(){this.playing=false;$('pvPlay').textContent=t('play')},
  tick:null,
  draw(){if(!this.beats)return;const c=this.cv.getContext('2d');const f=paint(c,this.beats,this.tl,this.time,Object.assign(drawOpts(),{bars:true}));if(f.i!==this.idx){this.idx=f.i;markBoard()}}
};
P.tick=now=>{if(!P.playing)return;const dt=Math.min(.1,(now-P.last)/1000);P.last=now;
  if(P.voice){const seg=P.tl[P.idx];P.time=Math.min(P.time+dt,seg.start+seg.dur-.01)}else{P.time+=dt;if(P.time>=P.total)P.time=P.rec?P.total-.01:0}
  P.draw();requestAnimationFrame(P.tick)};
$('pvPlay').addEventListener('click',()=>P.playing?P.pause():P.play());
addEventListener('resize',()=>P.resize());

$('pvListen').addEventListener('click',async()=>{
  if(!tts||!cur)return;
  if(P.voice){try{tts.stop()}catch(e){}return}
  const lang=cur.input.lang||'da';
  P.voice=true;$('pvListen').textContent=t('stopListen');P.seek(0);P.play();
  try{await tts.speak(cur.res.beats.map((b,i)=>({text:b.say,id:String(i),language:lang})))}catch(e){}
  P.voice=false;$('pvListen').textContent=t('listen');
});


// ---------- egen stemme ----------
let voiceBlob=null,micRec=null,micBusy=false;
function setVoice(blob,label){voiceBlob=blob;const a=$('vAudio');if(a.dataset.url)URL.revokeObjectURL(a.dataset.url);
  if(blob){const u=URL.createObjectURL(blob);a.dataset.url=u;a.src=u;a.hidden=false;$('vSet').hidden=false;$('vInfo').textContent=label}
  else{a.removeAttribute('src');delete a.dataset.url;a.hidden=true;$('vSet').hidden=true}}
$('vFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f){setVoice(f,f.name);$('vState').textContent=t('vReady')}e.target.value=''});
$('vDel').addEventListener('click',()=>{setVoice(null);$('vState').textContent=t('vHelp')});
$('vRec').addEventListener('click',async()=>{
  if(micRec){if(micRec.state!=='inactive')micRec.stop();return}
  if(micBusy||!cur)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){$('vState').textContent=t('vNoMic');return}
  micBusy=true;let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){micBusy=false;$('vState').textContent=t('vNoMic');return}
  const types=['audio/mp4','audio/webm;codecs=opus','audio/webm'];const type=types.find(x=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(x))||'';
  let r;try{r=new MediaRecorder(stream,type?{mimeType:type}:{})}catch(e){stream.getTracks().forEach(x=>x.stop());micBusy=false;$('vState').textContent=t('vNoMic');return}
  const ch=[];r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  r.onstop=()=>{stream.getTracks().forEach(x=>x.stop());micRec=null;P.rec=false;P.pause();$('vRec').textContent=t('vRec');$('vRec').classList.remove('rec');
    const b=new Blob(ch,{type:(r.mimeType||type||'audio/webm').split(';')[0]});
    if(b.size>2000){setVoice(b,t('vMine'));$('vState').textContent=t('vReady')}else $('vState').textContent=t('vHelp')};
  try{tts&&tts.stop()}catch(e){}
  P.pause();P.seek(0);
  for(const n of[3,2,1]){$('vState').textContent=t('vCount',{n});await new Promise(s=>setTimeout(s,800))}
  micRec=r;micBusy=false;$('vRec').textContent=t('vStop');$('vRec').classList.add('rec');
  r.start(250);$('vState').textContent=t('vGo');P.rec=true;P.seek(0);P.play();
  setTimeout(()=>{if(micRec===r&&r.state!=='inactive')r.stop()},180000);
});

// ---------- video ----------
function ambience(ac,dest,beats,tl,t0,lvl=1){
  const m=ac.createGain();m.gain.setValueAtTime(0,t0);m.gain.linearRampToValueAtTime(lvl,t0+1);m.connect(dest);
  const total=tl[tl.length-1].start+tl[tl.length-1].dur;m.gain.setValueAtTime(lvl,t0+total-.8);m.gain.linearRampToValueAtTime(0,t0+total+.2);
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;const dg=ac.createGain();dg.gain.value=.1;lp.connect(dg).connect(m);
  for(const[f,ty]of[[55,'sawtooth'],[82.4,'sine'],[110.5,'triangle']]){const o=ac.createOscillator();o.type=ty;o.frequency.value=f;o.connect(lp);o.start(t0);o.stop(t0+total+.3)}
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const room=ac.createBufferSource();room.buffer=nb;room.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=700;const rg=ac.createGain();rg.gain.value=.03;room.connect(bp).connect(rg).connect(m);room.start(t0);room.stop(t0+total+.3);
  beats.forEach((b,i)=>{const s=t0+tl[i].start;
    if(i){const w=ac.createBufferSource();w.buffer=nb;const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=1500;const g=ac.createGain();g.gain.setValueAtTime(0,s-.15);g.gain.linearRampToValueAtTime(.12,s);g.gain.exponentialRampToValueAtTime(.001,s+.45);w.connect(hp).connect(g).connect(m);w.start(s-.15);w.stop(s+.5)}
    if(b.scene?.mood==='danger'){for(let k=0;k<tl[i].dur;k+=.9){const o=ac.createOscillator();o.type='square';o.frequency.value=740;const g=ac.createGain();g.gain.setValueAtTime(0,s+k);g.gain.linearRampToValueAtTime(.035,s+k+.02);g.gain.exponentialRampToValueAtTime(.001,s+k+.25);o.connect(g).connect(m);o.start(s+k);o.stop(s+k+.3)}
      const th=ac.createOscillator();th.frequency.setValueAtTime(70,s);th.frequency.exponentialRampToValueAtTime(35,s+.5);const tg=ac.createGain();tg.gain.setValueAtTime(.4,s);tg.gain.exponentialRampToValueAtTime(.001,s+.6);th.connect(tg).connect(m);th.start(s);th.stop(s+.7)}
  });
}
// én fælles lydmotor, låst op ved første klik (Safari kræver et klik før lyd)
let _ac=null;
function getAC(){if(!_ac){try{_ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){_ac=null}}return _ac}
['pointerdown','keydown','touchend'].forEach(ev=>addEventListener(ev,()=>{const ac=getAC();if(ac&&ac.state!=='running')ac.resume().catch(()=>{})},{capture:true,passive:true}));

// ---------- AI-stemme ----------
const VKEY='stickstudio.voice';
function aiPref(){try{return JSON.parse(localStorage.getItem(VKEY)||'{}')}catch(e){return{}}}
function fillAIVoices(){
  const lang=(cur&&cur.input.lang)||'da',sel=$('aiVoice'),list=aiVoicesFor(lang),pref=aiPref();
  sel.innerHTML='<option value="">'+esc(t('aiNone'))+'</option>'+list.map(x=>`<option value="${x.id}">${esc(x.n)} · ${esc(t('aig_'+x.g))}, ${esc(t('ais_'+x.s))}${x.lang!==lang?' ('+x.lang.toUpperCase()+')':''}</option>`).join('');
  const want=pref[lang];sel.value=(want!==undefined&&(want===''||list.some(x=>x.id===want)))?want:list[0].id;
  $('aiSpeed').value=String(pref.speed||1);
  $('aiNote').textContent=list[0].lang!==lang?t('aiOther'):(lang==='da'?t('aiDa'):'');
}
function saveAIPref(){const p=aiPref(),lang=(cur&&cur.input.lang)||'da';p[lang]=$('aiVoice').value;p.speed=+$('aiSpeed').value||1;try{localStorage.setItem(VKEY,JSON.stringify(p))}catch(e){}}
$('aiVoice').addEventListener('change',saveAIPref);$('aiSpeed').addEventListener('change',saveAIPref);
function aiProg(m){
  if(m.type==='load'){const mb=x=>Math.round(x/1048576);$('aiState').textContent=t('aiLoad',{a:mb(m.loaded),b:mb(m.total)})}
  else if(m.type==='gen')$('aiState').textContent=t('aiGen',{i:m.i+1,n:m.n});
}
async function aiVoiceFor(beats){
  const id=$('aiVoice').value;if(!id)return null;
  const res=await AI.say(id,beats.map(b=>String(b.say||'')),+$('aiSpeed').value||1,aiProg);
  $('aiState').textContent=t('aiReady');
  return res;
}
let aiTrySrc=null;
$('aiTry').addEventListener('click',async()=>{
  const ac=getAC();if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
  if(aiTrySrc){try{aiTrySrc.stop()}catch(e){}aiTrySrc=null;return}
  const id=$('aiVoice').value;if(!id||!ac)return;
  const b=cur?cur.res.beats[0]:null,txt=b?String(b.say||''):t('aiSample');
  const btn=$('aiTry');btn.disabled=true;
  try{const [r]=await AI.say(id,[txt],+$('aiSpeed').value||1,aiProg);$('aiState').textContent='';
    const buf=ac.createBuffer(1,Math.max(1,r.a.length),r.sr);buf.copyToChannel(r.a,0);const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.onended=()=>{if(aiTrySrc===s)aiTrySrc=null};aiTrySrc=s;s.start()}
  catch(e){$('aiState').textContent=t('aiFail')}
  btn.disabled=false;
});

async function makeVideo(auto){
  if(!cur){setStatus('emptyRes');return}
  const cvp=HTMLCanvasElement.prototype;
  if(!window.MediaRecorder||!cvp.captureStream){$('recState').textContent=t('noRec');return}
  const ac=getAC();if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
  const btn=$('pvVideo');btn.disabled=true;$('vidSave').hidden=true;$('recBar').hidden=false;$('recBar').firstElementChild.style.width='0%';
  const beats=cur.res.beats,o=drawOpts();let tl=timeline(beats),total=tl[tl.length-1].start+tl[tl.length-1].dur;
  const wantAmb=$('snd').checked;let vbuf=null,voiceAt=.15;
  if(ac&&voiceBlob){try{const ab=await voiceBlob.arrayBuffer();vbuf=await new Promise((ok,no)=>{const p=ac.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)})}catch(e){vbuf=null;$('vState').textContent=t('vBad')}
    if(vbuf){const k=(vbuf.duration+.5)/total;tl=tl.map(x=>({start:x.start*k,dur:x.dur*k}));total=tl[tl.length-1].start+tl[tl.length-1].dur}}
  else if(ac&&$('aiVoice').value){
    $('recState').textContent=t('aiMaking');
    try{const res=await aiVoiceFor(beats);
      if(res){const sr=res[0].sr,lead=.3,gap=.18;let s=lead;tl=res.map((r,i)=>{const d=Math.max(1.2,r.a.length/r.sr+gap);const x={start:i?s:0,dur:i?d:d+lead};s+=d;return x});
        total=tl[tl.length-1].start+tl[tl.length-1].dur+.4;tl[tl.length-1].dur+=.4;
        vbuf=ac.createBuffer(1,Math.ceil(total*sr),sr);const ch=vbuf.getChannelData(0);
        res.forEach((r,i)=>{const off=Math.round(((i?tl[i].start:lead))*sr);ch.set(r.a.subarray(0,Math.max(0,Math.min(r.a.length,ch.length-off))),off)});voiceAt=0;
        let pk=0;for(let j=0;j<ch.length;j++){const v=Math.abs(ch[j]);if(v>pk)pk=v}if(pk>0){const k=Math.min(4,.9/pk);for(let j=0;j<ch.length;j++)ch[j]*=k}}}
    catch(e){$('aiState').textContent=t('aiFail')}}
  const cv=document.createElement('canvas');cv.width=720;cv.height=1280;cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;left:-10000px;top:0;width:72px;height:128px;pointer-events:none';document.body.appendChild(cv);
  const c=cv.getContext('2d');paint(c,beats,tl,0,o);
  const vs=cv.captureStream(30),tracks=[...vs.getVideoTracks()];let dest=null,nodes=[];
  if(ac&&(wantAmb||vbuf)){try{if(ac.state!=='running')await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,800))]);
    dest=ac.createMediaStreamDestination();const t0a=ac.currentTime+.05;
    if(wantAmb){const m=ac.createGain();m.connect(dest);nodes.push(m);ambience(ac,m,beats,tl,t0a,vbuf?.3:1)}
    if(vbuf){const s=ac.createBufferSource();s.buffer=vbuf;const g=ac.createGain();g.gain.value=1;s.connect(g).connect(dest);nodes.push(g);s.start(t0a+voiceAt)}
    tracks.push(...dest.stream.getAudioTracks())}catch(e){}}
  const types=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  const type=types.find(x=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(x))||'';
  let rec;try{rec=new MediaRecorder(new MediaStream(tracks),type?{mimeType:type,videoBitsPerSecond:6e6}:{})}catch(e){$('recState').textContent=t('noRec');cv.remove();btn.disabled=false;return}
  const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};const stopped=new Promise(r=>rec.onstop=r);
  rec.start(250);const t0=performance.now();
  await new Promise(res=>{const f=()=>{const el=(performance.now()-t0)/1000;paint(c,beats,tl,Math.min(el,total-.01),o);
    const p=Math.min(100,Math.round(el/total*100));$('recBar').firstElementChild.style.width=p+'%';$('recState').textContent=t('recording',{p});
    if(el<total+.25)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});
  rec.stop();await stopped;nodes.forEach(n=>{try{n.disconnect()}catch(e){}});cv.remove();
  const blob=new Blob(chunks,{type:(rec.mimeType||type||'video/webm').split(';')[0]});
  lastVideo={blob,ext:/mp4/.test(blob.type)?'mp4':'webm'};
  $('recState').textContent=t('videoReady')+' ('+(blob.size/1048576).toFixed(1)+' MB, '+lastVideo.ext+')';
  $('vidSave').hidden=false;btn.disabled=false;
  if(auto)saveFile(fileBase()+'.'+lastVideo.ext,lastVideo.blob);
}
$('pvVideo').addEventListener('click',()=>makeVideo(false));
$('vidSave').addEventListener('click',()=>lastVideo&&saveFile(fileBase()+'.'+lastVideo.ext,lastVideo.blob));

// ---------- bibliotek ----------
const Store={mode:'local',items:[],db:null,col:null,key:'stickstudio.lib',
  loadLocal(){try{this.items=JSON.parse(localStorage.getItem(this.key)||'[]')}catch(e){this.items=[]}
    try{const old=JSON.parse(localStorage.getItem('hookvaerktoej.hist')||'[]');old.forEach((x,i)=>{if(x&&x.res&&x.input&&!this.items.some(y=>y.input?.topic===x.input.topic))this.items.push({id:'old'+i,type:'script',created:0,title:x.res.title||x.input.topic,input:x.input,res:normalize(x.res,x.input),local:true})})}catch(e){}},
  saveLocal(){try{localStorage.setItem(this.key,JSON.stringify(this.items.filter(x=>x.type==='script').slice(0,40)))}catch(e){}},
  connect(db,uid){this.db=db;this.col=db.collection('data/users/'+uid);const tm=setTimeout(()=>renderLib(),10000);
    this.col.onSnapshot(s=>{if(s.metadata.fromCache&&s.empty)return;clearTimeout(tm);this.mode='db';
      const remote=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));
      const prof=remote.find(x=>x.id==='profile');if(prof&&prof.voice&&!$('voice').value)$('voice').value=prof.voice;
      const ser=remote.find(x=>x.id==='series');if(ser&&ser.plan&&!Tools.series){Tools.series=ser.plan;renderSeries()}
      const pl=remote.find(x=>x.id==='plan');if(pl&&pl.plan&&!Tools.plan){Tools.plan=pl.plan;if(pl.start)$('planStart').value=pl.start;renderPlan()}
      const scripts=remote.filter(x=>x.type==='script');const ids=new Set(scripts.map(x=>x.id));
      this.items=scripts.concat(this.items.filter(x=>!ids.has(x.id)&&x.local));renderLib()},()=>{clearTimeout(tm);this.mode='local';renderLib()})},
  async save(item){if(!item||item.example)return;const i=this.items.findIndex(x=>x.id===item.id);const copy=JSON.parse(JSON.stringify(item));
    if(i>=0)this.items[i]=copy;else this.items.unshift(copy);renderLib();
    if(this.mode==='db'){try{delete copy.local;await this.col.doc(item.id).set(copy)}catch(e){copy.local=true;this.saveLocal()}}else{copy.local=true;this.saveLocal()}},
  async del(id){this.items=this.items.filter(x=>x.id!==id);renderLib();if(this.mode==='db'&&!/^old/.test(id)){try{await this.col.doc(id).delete()}catch(e){}}this.saveLocal()},
  async put(id,data){if(this.mode==='db'){try{await this.col.doc(id).set(data)}catch(e){}}else{try{localStorage.setItem('stickstudio.'+id,JSON.stringify(data))}catch(e){}}},
  getLocal(id){try{return JSON.parse(localStorage.getItem('stickstudio.'+id)||'null')}catch(e){return null}}
};
function renderLib(){
  $('libState').textContent=t(Store.mode==='db'?'libSync':'libLocal');
  const items=Store.items.filter(x=>x.type==='script').sort((a,b)=>(b.created||0)-(a.created||0));
  if(!items.length){$('libList').innerHTML=`<p class="empty">${esc(t('libEmpty'))}</p>`;return}
  $('libList').innerHTML=items.map(x=>`<div class="lcard"><canvas width="140" height="248" data-lc="${esc(x.id)}"></canvas><div><b>${esc(x.title||x.input?.topic)}</b><small>${x.created?esc(new Date(x.created).toLocaleDateString(UI)):''} · ${esc(x.input?.plat||'')}</small><div class="dl"><button type="button" class="small" data-open="${esc(x.id)}">${esc(t('open'))}</button><button type="button" class="small" data-del="${esc(x.id)}">${esc(t('del'))}</button></div></div></div>`).join('');
  $('libList').querySelectorAll('canvas[data-lc]').forEach(cv=>{const x=items.find(y=>y.id===cv.dataset.lc);const b=x?.res?.beats?.[0];if(!b)return;const c=cv.getContext('2d');c.save();c.scale(cv.width/SW,cv.height/SH);drawScene(c,b.scene||{},1.2,{style:x.input?.style,sig:sigOf(x.input?.sig)});c.restore()});
}
$('libList').addEventListener('click',e=>{
  const o=e.target.closest('[data-open]');if(o){const x=Store.items.find(y=>y.id===o.dataset.open);if(x){cur=JSON.parse(JSON.stringify(x));setInput(cur.input);saveCur();tab='hooks';renderResult();go(4);P.load()}return}
  const d=e.target.closest('[data-del]');if(d)Store.del(d.dataset.del);
});
let voiceT=0;$('voice').addEventListener('input',()=>{clearTimeout(voiceT);voiceT=setTimeout(()=>{const v=$('voice').value.trim();Store.put('profile',{type:'profile',voice:v});try{localStorage.setItem('stickstudio.voice',v)}catch(e){}},1500)});

// ---------- eksempler ----------
function drawExamples(){
  const keys=Object.keys(EX);
  $('exList').innerHTML=keys.map(k=>{const x=exampleItem(k,UI);return`<button type="button" class="ecard" data-ex="${k}"><canvas width="360" height="640" data-ec="${k}"></canvas><b>${esc(x.title)}</b><span>${esc(x.res.hooks[0].text)}</span></button>`}).join('');
  $('exList').querySelectorAll('canvas[data-ec]').forEach(cv=>{const x=exampleItem(cv.dataset.ec,UI),b=x.res.beats[x.res.beats.length-2];const c=cv.getContext('2d');c.save();c.scale(cv.width/SW,cv.height/SH);drawScene(c,Object.assign({day:b.day},b.scene),1.4,{style:x.input.style,sig:sigOf(x.input.sig)});overlay(c,{card:b.onscreen,day:b.day?t('day')+' '+b.day:null,sub:b.say.split(/\s+/).slice(0,4).join(' ')});c.restore()});
}
$('exList').addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(!b)return;cur=exampleItem(b.dataset.ex,UI);setInput(cur.input);tab='board';renderResult();go(4);P.load()});

// ---------- værktøjer ----------
const Tools={series:null,plan:null,trends:null};
document.querySelectorAll('.tcard').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.tool;const open=b.getAttribute('aria-pressed')!=='true';
  document.querySelectorAll('.tcard').forEach(x=>x.setAttribute('aria-pressed','false'));document.querySelectorAll('.tpanel').forEach(p=>p.hidden=true);
  if(open){b.setAttribute('aria-pressed','true');const p=document.querySelector(`[data-tp="${k}"]`);p.hidden=false;p.scrollIntoView({behavior:red?'auto':'smooth',block:'nearest'})}}));
// hook-laboratorium
function renderLab(){
  const txt=$('labIn').value.trim();if(!txt){$('labScore').innerHTML=`<p class="note" style="margin:0">${esc(t('labSub'))}</p>`;return}
  OUTLANG=radio('lang');const s=scoreHook(txt);
  $('labScore').innerHTML=`<div class="big"><b style="color:${GC[s.g]}">${s.score}</b><span style="color:${GC[s.g]};font-weight:700">${esc(grade(s.g))}</span></div>${s.checks.map(([k,x])=>`<div class="ck"><span>${esc(t(k))}</span><i><em style="width:${x}%"></em></i><span>${x}</span></div>`).join('')}${s.deal?`<div class="ck bad">${esc(t('deal'))}</div>`:''}`;
}
$('labIn').addEventListener('input',renderLab);
$('labBoost').addEventListener('click',async e=>{
  const txt=$('labIn').value.trim();if(!txt||busy)return;if(!sample){setStatus('stNotReady');return}
  const b=e.currentTarget;busy=true;b.disabled=true;b.innerHTML='<span class="spin"></span>'+esc(t('labBusy'));
  try{const j=await ask(BOOST(getInput(),txt),['hooks']);OUTLANG=radio('lang');
    $('labOut').innerHTML=j.hooks.map(h=>{const s=scoreHook(h.text);return`<li><div><span class="tag">${esc(fname(h))}</span><q>${esc(h.text)}</q>${h.onscreen?`<div class="card">${esc(h.onscreen)}</div>`:''}<div class="why">${esc(h.why)}</div></div><div class="sc" style="--c:${GC[s.g]}"><b>${s.score}</b><span>${esc(grade(s.g))}</span></div><div class="seg act"><button type="button" class="small" data-copy="${esc(h.text)}">${esc(t('copy'))}</button><button type="button" class="small" data-lab="${esc(h.text)}">${esc(t('use'))}</button></div></li>`}).join('')}
  catch(err){setStatus(errKey(err))}finally{busy=false;b.disabled=false;b.textContent=t('labBoost')}
});
$('labOut').addEventListener('click',e=>{const c=e.target.closest('[data-copy]');if(c)return copy(c.dataset.copy,c);const u=e.target.closest('[data-lab]');if(u){if(!$('topic').value.trim())$('topic').value=u.dataset.lab;run(u.dataset.lab)}});
// serie
$('serB').addEventListener('click',async e=>{
  const v=getInput();if(!v.topic){setStatus('needTopic');go(1);return}if(busy)return;if(!sample){setStatus('stNotReady');return}
  const b=e.currentTarget;busy=true;b.disabled=true;b.innerHTML='<span class="spin"></span>'+esc(t('serBusy'));
  try{const j=await ask(SERIES(v),['episodes']);delete j._sources;Tools.series=j;Store.put('series',{type:'series',plan:j});renderSeries()}
  catch(err){setStatus(errKey(err))}finally{busy=false;b.disabled=false;b.textContent=t('serB')}
});
function renderSeries(){const s=Tools.series;if(!s)return;
  $('serOut').innerHTML=`<h3 style="margin-top:14px">${esc(s.title)}</h3><div class="eps">${s.episodes.map((x,i)=>`<div class="ep"><span class="n">${esc(x.n||i+1)}</span><div><b>${esc(x.title)}</b><p>${esc(x.hook)}</p><p>${esc(x.summary)}</p><p><i>${esc(x.cliffhanger)}</i></p></div><button type="button" class="small" data-ep="${i}">${esc(t('serWrite'))}</button></div>`).join('')}</div>`}
$('serOut').addEventListener('click',e=>{const b=e.target.closest('[data-ep]');if(!b)return;const s=Tools.series,i=+b.dataset.ep,x=s.episodes[i];
  const v=getInput();v.topic=x.title;v.part=i?'s2':'s1';v.series={n:x.n||i+1,title:s.title,summary:x.summary+' Ends with: '+x.cliffhanger,prev:s.episodes.slice(0,i).map(y=>y.summary).join(' ')};
  $('topic').value=x.title;$('part').value=v.part;run(null,false,v)});
// 30-dages plan
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
$('planB').addEventListener('click',async e=>{
  if(busy)return;if(!sample){setStatus('stNotReady');return}
  const b=e.currentTarget;busy=true;b.disabled=true;b.innerHTML='<span class="spin"></span>'+esc(t('serBusy'));
  try{const j=await ask(PLAN(getInput()),['days']);delete j._sources;Tools.plan=j;Store.put('plan',{type:'plan',plan:j,start:$('planStart').value});renderPlan()}
  catch(err){setStatus(errKey(err))}finally{busy=false;b.disabled=false;b.textContent=t('planB')}
});
function renderPlan(){const p=Tools.plan;if(!p)return;const st=$('planStart').value||today(),d0=new Date(st+'T00:00:00');
  $('planOut').innerHTML=`<div class="dl" style="margin-top:12px"><button type="button" class="small" id="icsB">${esc(t('dlIcs'))}</button><button type="button" class="small" id="csvB">${esc(t('dlCsv'))}</button></div>
  <div class="cal">${p.days.slice(0,30).map((x,i)=>{const d=new Date(d0);d.setDate(d0.getDate()+i);return`<button type="button" data-pd="${i}"><i>${esc(d.toLocaleDateString(UI,{weekday:'short',day:'numeric',month:'short'}))} · ${esc(x.time||'')}</i><b>${esc(x.title)}</b><span>${esc(x.hook)}</span><i>${esc(x.format||'')}</i></button>`}).join('')}</div>`;
  $('icsB').onclick=()=>saveFile('stickstudio-plan.ics',makeICS(p.days.slice(0,30),st));
  $('csvB').onclick=()=>saveFile('stickstudio-plan.csv',makeCSV(p.days.slice(0,30),['day','title','hook','format','time']));
}
$('planStart').addEventListener('change',renderPlan);
$('planOut').addEventListener('click',e=>{const b=e.target.closest('[data-pd]');if(!b)return;const x=Tools.plan.days[+b.dataset.pd];$('topic').value=x.title;go(1)});
// trends
$('trendB').addEventListener('click',async e=>{
  if(busy)return;if(!sample){setStatus('stNotReady');return}
  const b=e.currentTarget;busy=true;b.disabled=true;b.innerHTML='<span class="spin"></span>'+esc(t('trendBusy'));
  $('trendNote').textContent=webOK?'':t('trendNA');
  try{const j=await ask(TRENDS(getInput()),['trends'],webOK?{webSearch:true}:{});Tools.trends=j;renderTrends()}
  catch(err){setStatus(errKey(err))}finally{busy=false;b.disabled=false;b.textContent=t('trendB')}
});
const safeUrl=u=>/^https:\/\//i.test(String(u||''))?String(u):'';
function renderTrends(){const j=Tools.trends;if(!j)return;
  const src=(j._sources||[]).filter(s=>safeUrl(s.url)).slice(0,8);
  $('trendOut').innerHTML=`<div class="eps">${j.trends.map(x=>`<div class="trend"><b>${esc(x.topic)}</b><span>${esc(x.why)}</span><q>${esc(x.idea)}</q>${safeUrl(x.url)?`<a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${esc(safeUrl(x.url))}</a>`:''}<div><button type="button" class="small" data-tt="${esc(x.idea)}">${esc(t('useTopic'))}</button></div></div>`).join('')}</div>
  ${src.length?`<p class="note"><b>${esc(t('sources'))}:</b> ${src.map(s=>`<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.title||s.url)}</a>`).join(' · ')}</p>`:''}`}
$('trendOut').addEventListener('click',e=>{const b=e.target.closest('[data-tt]');if(b){$('topic').value=b.dataset.tt;go(1)}});

// ---------- forside-animation ----------
const H={cv:$('heroCv'),t0:performance.now()};
function heroFrame(now){
  const cv=H.cv;const r=window.devicePixelRatio>1?2:1,w=Math.round((cv.clientWidth||300)*r);if(w&&cv.width!==w){cv.width=w;cv.height=Math.round(w*16/9)}
  const beats=heroBeats(),tl=timeline(beats),total=tl[tl.length-1].start+tl[tl.length-1].dur;
  const time=red?tl[3].start+.5:((now-H.t0)/1000)%total;
  paint(cv.getContext('2d'),beats,tl,time,{style:'classic',sig:sigOf('rødt bandana'),dayWord:t('day'),bars:true,cards:false});
  if(!red)requestAnimationFrame(heroFrame);
}
requestAnimationFrame(heroFrame);

// ---------- sektioner glider ind ----------
if('IntersectionObserver'in window&&!red){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
  document.querySelectorAll('#tools,#library,#examples,#how,#ideas-sec').forEach(s=>{s.classList.add('pre');io.observe(s)})}

// ---------- start ----------
let start='da';try{start=localStorage.getItem(UK)||''}catch(e){}
if(!start){const n=(navigator.language||'da').slice(0,2).toLowerCase();start=L.includes(n)?n:'da'}
Store.loadLocal();
try{cur=JSON.parse(localStorage.getItem(CK)||'null');if(cur)cur.res=normalize(cur.res,cur.input)}catch(e){cur=null}
try{const v=localStorage.getItem('stickstudio.voice');if(v)$('voice').value=v;Tools.series=Store.getLocal('series')?.plan||null;const pl=Store.getLocal('plan');if(pl){Tools.plan=pl.plan;if(pl.start)$('planStart').value=pl.start}}catch(e){}
if(!$('planStart').value)$('planStart').value=today();
applyUI(start,!cur);
if(cur){setInput(cur.input);renderResult()}
go(1,false);
P.load();P.pause();P.resize();

renderLib();
