const fs=require('fs'),V='v25.0',ME=process.env.IG_USER_ID,T=process.env.IG_TOKEN;
const j=async(u,o={})=>{const r=await fetch(u,{...o,headers:{Authorization:'OAuth '+T,...o.headers}});return [r.status,await r.text()]};
const mk=async b=>JSON.parse((await j(`https://graph.facebook.com/${V}/${ME}/media`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}))[1]);
(async()=>{for(const [f,extra,ct] of [['c.mp4',{}],['c.mp4',{is_ai_generated:true}],['c.mp4',{},'application/octet-stream'],['d.mp4',{}],['d.mp4',{is_ai_generated:true}],['d.mp4',{},'application/octet-stream'],['a.mp4',{}]]){
 const c=await mk({media_type:'REELS',upload_type:'resumable',caption:'test',...extra});const buf=fs.readFileSync(f);
 const u=c.id?await j(`https://rupload.facebook.com/ig-api-upload/${V}/${c.id}`,{method:'POST',headers:{offset:'0',file_size:String(buf.length),...(ct?{'Content-Type':ct}:{})},body:buf}):['-',''];
 await new Promise(r=>setTimeout(r,45000));
 const s=c.id?await j(`https://graph.facebook.com/${V}/${c.id}?fields=status_code,status`):'';
 console.log('PROEVE',f,JSON.stringify(extra),ct||'-',buf.length,JSON.stringify(c),'| UP',u.join(' '),'| ST',String(s))}})();
