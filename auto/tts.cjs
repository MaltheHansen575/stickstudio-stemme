// Laver stemme + ord-tider til et manus med stemme-siden. Brug: node auto/tts.cjs manus.json udmappe  (siden skal køre på :8765)
const { chromium } = require('playwright');const fs=require('fs'),zlib=require('zlib');
const [,,file,out,max]=process.argv;const d=JSON.parse(fs.readFileSync(file,'utf8'));
if(max)d.b=d.b.slice(0,+max);
const hash=zlib.deflateRawSync(Buffer.from(JSON.stringify({v:d.v,l:d.l,st:d.st,sg:d.sg,ti:d.ti,b:d.b})),{level:9}).toString('base64url');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined});const p=await b.newPage();
await p.goto('http://localhost:8765/stemme.html#p='+hash);await p.waitForSelector('#make');
const r=await p.evaluate(async([v,bb])=>{const beats=bb.map(x=>({say:x[0],onscreen:x[1],day:x[2],scene:x[3]}));const res=await AI.say(v,beats.map(b=>b.say),1,()=>{});const t=VM.voiceTrack(res,beats);
 const i16=new Int16Array(t.pcm.length);for(let j=0;j<i16.length;j++)i16[j]=Math.max(-1,Math.min(1,t.pcm[j]))*32767;
 let s='';const u=new Uint8Array(i16.buffer);for(let j=0;j<u.length;j+=32768)s+=String.fromCharCode.apply(null,u.subarray(j,j+32768));
 return {sr:t.sr,total:t.total,tl:t.tl.map((x,i)=>({...x,say:beats[i].say,kw:beats[i].onscreen,scene:beats[i].scene})),pcm:btoa(s)}},[d.v,d.b]);
fs.mkdirSync(out,{recursive:true});
const pcm=Buffer.from(r.pcm,'base64');const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(r.sr,24);h.writeUInt32LE(r.sr*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
fs.writeFileSync(out+'/voice.wav',Buffer.concat([h,pcm]));delete r.pcm;fs.writeFileSync(out+'/tl.json',JSON.stringify(r,null,1));
console.log('total',r.total);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
