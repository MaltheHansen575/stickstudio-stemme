const V='v25.0',ME=process.env.IG_USER_ID,T=process.env.IG_TOKEN;
const j=async(p,b)=>(await fetch(`https://graph.facebook.com/${V}/${p}`,{method:b?'POST':'GET',headers:{Authorization:'OAuth '+T,'Content-Type':'application/json'},...(b?{body:JSON.stringify(b)}:{})})).text();
(async()=>{const base=`https://github.com/${process.env.GITHUB_REPOSITORY}/releases/download/ig-midlertidig/`;const L=[];
for(const f of ['a.mp4','a.mp4','d.mp4','d.mp4','a.mp4']) L.push([f,await j(ME+'/media',{media_type:'REELS',video_url:base+f,caption:'test',is_ai_generated:true})]);
for(let i=0;i<7;i++){await new Promise(r=>setTimeout(r,20000));for(const [f,r] of L){const id=JSON.parse(r).id;console.log('PROEVE',(i+1)*20,f,id?await j(id+'?fields=status_code,status'):r)}}})();
