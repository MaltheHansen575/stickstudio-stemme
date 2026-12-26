// ---------- AI-stemmer (kører i browseren via tts/worker.js) ----------
const KOK={engine:'k',model:'tts/kokoro.onnx',parts:0,size:92361271};
const AIV=[
  {id:'af_heart',n:'Heart',lang:'en',g:'f',s:'warm',v:Object.assign({},KOK,{style:'kv/af_heart.bin',lang:'en-us'})},
  {id:'af_bella',n:'Bella',lang:'en',g:'f',s:'energy',v:Object.assign({},KOK,{style:'kv/af_bella.bin',lang:'en-us'})},
  {id:'af_nicole',n:'Nicole',lang:'en',g:'f',s:'whisper',v:Object.assign({},KOK,{style:'kv/af_nicole.bin',lang:'en-us'})},
  {id:'af_aoede',n:'Aoede',lang:'en',g:'f',s:'calm',v:Object.assign({},KOK,{style:'kv/af_aoede.bin',lang:'en-us'})},
  {id:'am_michael',n:'Michael',lang:'en',g:'m',s:'calm',v:Object.assign({},KOK,{style:'kv/am_michael.bin',lang:'en-us'})},
  {id:'am_fenrir',n:'Fenrir',lang:'en',g:'m',s:'deep',v:Object.assign({},KOK,{style:'kv/am_fenrir.bin',lang:'en-us'})},
  {id:'am_puck',n:'Puck',lang:'en',g:'m',s:'energy',v:Object.assign({},KOK,{style:'kv/am_puck.bin',lang:'en-us'})},
  {id:'bf_emma',n:'Emma',lang:'en',g:'f',s:'british',v:Object.assign({},KOK,{style:'kv/bf_emma.bin',lang:'en-gb-x-rp'})},
  {id:'bm_george',n:'George',lang:'en',g:'m',s:'narrator',v:Object.assign({},KOK,{style:'kv/bm_george.bin',lang:'en-gb-x-rp'})},
  {id:'bm_fable',n:'Fable',lang:'en',g:'m',s:'british',v:Object.assign({},KOK,{style:'kv/bm_fable.bin',lang:'en-gb-x-rp'})},
  {id:'ef_dora',n:'Dora',lang:'es',g:'f',s:'warm',v:Object.assign({},KOK,{style:'kv/ef_dora.bin',lang:'es'})},
  {id:'em_alex',n:'Alex',lang:'es',g:'m',s:'calm',v:Object.assign({},KOK,{style:'kv/em_alex.bin',lang:'es'})},
  {id:'ff_siwis',n:'Siwis',lang:'fr',g:'f',s:'warm',v:Object.assign({},KOK,{style:'kv/ff_siwis.bin',lang:'fr'})},
  {id:'if_sara',n:'Sara',lang:'it',g:'f',s:'warm',v:Object.assign({},KOK,{style:'kv/if_sara.bin',lang:'it'})},
  {id:'im_nicola',n:'Nicola',lang:'it',g:'m',s:'calm',v:Object.assign({},KOK,{style:'kv/im_nicola.bin',lang:'it'})},
  {id:'pf_dora',n:'Dora',lang:'pt',g:'f',s:'warm',v:Object.assign({},KOK,{style:'kv/pf_dora.bin',lang:'pt-br'})},
  {id:'pm_alex',n:'Alex',lang:'pt',g:'m',s:'calm',v:Object.assign({},KOK,{style:'kv/pm_alex.bin',lang:'pt-br'})},
  {id:'no_talesyntese',n:'Bjørn',lang:'no',g:'m',s:'calm',v:{engine:'p',model:'tts/no.onnx',parts:0,size:63104526,cfg:'no.json'}},
  {id:'nl_mls',n:'Daan',lang:'nl',g:'m',s:'calm',v:{engine:'p',model:'tts/nl.onnx',parts:0,size:63104526,cfg:'nl.json'}},
  {id:'sv_nst',n:'Lars',lang:'sv',g:'m',s:'calm',v:{engine:'p',model:'tts/sv.onnx',parts:0,size:63104526,cfg:'sv.json'}},
  {id:'da_nst',n:'Nils',lang:'da',g:'m',s:'calm',v:{engine:'p',model:'tts/da.onnx',parts:0,size:69260126,cfg:'da.json'}},
  {id:'de_thorsten',n:'Thorsten',lang:'de',g:'m',s:'calm',v:{engine:'p',model:'tts/de_t.onnx',parts:0,size:63104526,cfg:'de_t.json'}},
  {id:'de_kerstin',n:'Kerstin',lang:'de',g:'f',s:'warm',v:{engine:'p',model:'tts/de_k.onnx',parts:0,size:63104526,cfg:'de_k.json'}}
];
// modelstierne i worker er relative til tts/
AIV.forEach(x=>{x.v=Object.assign({},x.v,{model:x.v.model.replace(/^tts\//,'')})});

const AI={w:null,seq:0,cb:{},cache:new Map(),
  worker(){if(!this.w){this.w=new Worker('tts/worker.js');this.w.onmessage=e=>{const f=this.cb[e.data.id];if(f)f(e.data)};this.w.onerror=e=>{for(const k in this.cb)this.cb[k]({type:'error',msg:e.message||'worker'})}}return this.w},
  // returnerer [{a:Float32Array,sr}] for hver tekst
  async say(voiceId,texts,speed,onProg){
    const vo=AIV.find(x=>x.id===voiceId);if(!vo)throw new Error('voice');
    const key=t=>voiceId+'|'+speed+'|'+t,miss=[...new Set(texts.filter(t=>!this.cache.has(key(t))))];
    if(miss.length){
      const id=++this.seq;
      const res=await new Promise((ok,no)=>{this.cb[id]=m=>{if(m.type==='done'){delete this.cb[id];ok(m.res)}else if(m.type==='error'){delete this.cb[id];no(new Error(m.msg))}else onProg&&onProg(m)};
        this.worker().postMessage({id,voice:vo.v,texts:miss,speed})});
      miss.forEach((t,i)=>this.cache.set(key(t),res[i]));
    }
    return texts.map(t=>this.cache.get(key(t)));
  }
};
function aiVoicesFor(lang){const l=AIV.filter(x=>x.lang===lang);return l.length?l:AIV.filter(x=>x.lang==='en')}
