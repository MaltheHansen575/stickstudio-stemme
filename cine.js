// Filmisk stil ("cine"): dæmpede kolde/varme farver, figurer med store mørke hoveder og farvet tøj,
// kamera der aldrig står stille, bløde overtoninger hvert 2-3 sekund, små undertekster i en mørk pille,
// gyldne titelkort, lysende nøgleord, dagtæller og kalender. Bygger oven på stick.js (sæt, rekvisitter, stillinger).
const CINE_TH={mode:'cine',ink:'#1a1b20',head:'#16171b',wall:['#cdbfa6','#a8977c'],floor:'#6f6252',sky:['#8ea3b8','#d9d4c8'],skyN:['#0e1522','#26283a'],lw:6,acc:'#e0442a'};
function cineTheme(sc){
  const m=sc.mood,sky=m==='danger'?['#5b2338','#ff8a4a']:m==='tense'?['#3f6f9e','#f7c79a']:['#4aa8e8','#ffe9bd'],skyN=m==='danger'?['#121633','#5a3f66']:['#0b1740','#41508f'];
  return Object.assign({},CINE_TH,{sky,skyN});
}
const CINE_XF=()=>CINE_LAND?.5:.05; // overtoning mellem indstillinger (sek.): lange film blødt, Shorts skarpe klip uden dobbeltbillede
if(typeof document!=='undefined'&&document.fonts)document.fonts.load('700 40px Quicksand');

// ---------- bredformat (16:9) ----------
// CINE_LAND=true: billedet er 1280x720 i stedet for 720x1280. Verden er stadig 720 bred,
// men baggrunden spejles til begge sider, så der er plads til et bredt billede.
let CINE_LAND=false;
const VW=()=>CINE_LAND?1280:SW, VH=()=>CINE_LAND?720:SH;
function cineSetLand(on){CINE_LAND=!!on}
// ---------- små hjælpere ----------
function cineClampCam(cam){
  const z=Math.max(1,cam.z),hx=VW()/2/z,hy=VH()/2/z,x0=CINE_LAND?-700:0,x1=CINE_LAND?SW+700:SW;
  return{z,cx:Math.max(x0+hx,Math.min(x1-hx,cam.cx)),cy:Math.max(hy,Math.min(SH-hy,cam.cy))};
}
function cineApply(c,cam){c.translate(VW()/2,VH()/2);c.scale(cam.z,cam.z);c.translate(-cam.cx,-cam.cy)}
function cineShade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;r=Math.round(r*k);g=Math.round(g*k);b=Math.round(b*k);return`rgb(${Math.min(255,r)},${Math.min(255,g)},${Math.min(255,b)})`}
function cineMute(hex){ // dæmp en signalfarve en smule, så den passer ind i paletten
  if(!/^#[0-9a-f]{6}$/i.test(hex))return'#9a3b2c';
  const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=(r+g+b)/3;
  if(m<40)return'#3b414b';
  return`rgb(${r},${g},${b})`;
}
let _grain=null;
function cineGrain(){
  if(_grain)return _grain;
  try{const g=document.createElement('canvas');g.width=g.height=256;const x=g.getContext('2d'),d=x.createImageData(256,256);
    for(let i=0;i<d.data.length;i+=4){const v=110+Math.random()*36|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
    x.putImageData(d,0,0);_grain=g}catch(e){_grain=false}
  return _grain;
}

// ---------- steder: møblerede rum og særlige steder (scene.look) ----------
// billeder af stedet uden hovedperson: brandtårnet udefra og flokken set forfra
const CINE_TOMT=new Set(['firetower','horde','blaze']);
const CINE_IN=new Set(['bunker','cellar','supermarket','house','room','elevator','school','hospital','lab','cave']);
const CINE_LOOKS=['firetower','horde','blaze','cabin','tower','control','rubble','lifeboat','field','bridge','library','incar','barn','river'];
// zombieflok set forfra. y0-y1 = dybden, s0-s1 = størrelsen bagest og forrest
function flok(c,t,y0,y1,n,s0,s1){const R=seed(31),L=[];for(let i=0;i<n;i++){const k=Math.sqrt((i+.5)/n);L.push([R(),k,i])}
  const F=['#6f7f8f','#7d6a74','#8a7a5c','#5f7466','#77706a','#6a6488'];for(const[a,k,i]of L)cineMan(c,-30+a*(SW+60),y0+(y1-y0)*k,i%3?'stand':'look',t*.6+i,{dir:i%2?1:-1,zombie:true,shirt:F[i%6],shirtHex:F[i%6],s:s0+(s1-s0)*k,seed:i*.7+.1,long:i%5===0})}
function cineBG(c,sc,th,t){
  if(stedTegn(c,sc,th,t))return;
  const night=!!sc.night,ink='#1d1f29',box=(x,y,w,h,f,r)=>{c.fillStyle=f;rr(c,x,y,w,h,r||4);c.fill();if(w>9&&h>9){c.strokeStyle=ink;c.lineWidth=3;c.stroke()}},ol=(x,y,w,h,r,lw)=>{c.strokeStyle=ink;c.lineWidth=lw||5;rr(c,x,y,w,h,r||4);c.stroke()};
  const pane=(x,y,w,h)=>{c.save();rr(c,x,y,w,h,6);c.clip();c.fillStyle=lg(c,y,y+h,...(night?th.skyN:th.sky));c.fillRect(x,y,w,h);if(night){c.fillStyle='#fff8d0';c.beginPath();c.arc(x+w*.74,y+h*.28,14,0,7);c.fill()}c.restore();c.strokeStyle='#fff8ec';c.lineWidth=12;rr(c,x,y,w,h,6);c.stroke();c.lineWidth=7;c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.stroke()};
  const wallpaper=(a,b,fl)=>{c.fillStyle=lg(c,0,FLOOR,a,b);c.fillRect(0,0,SW,FLOOR);c.fillStyle='rgba(255,255,255,.07)';for(let x=0;x<SW;x+=72)c.fillRect(x,0,36,FLOOR);c.fillStyle='#fff8ec';c.fillRect(0,FLOOR-26,SW,26);floor(c,fl);c.strokeStyle='rgba(0,0,0,.13)';c.lineWidth=4;for(let y=FLOOR+50;y<SH;y+=62){c.beginPath();c.moveTo(0,y);c.lineTo(SW,y);c.stroke()}};
  const plant=x=>{box(x-24,FLOOR-52,48,52,'#d9683b',6);c.fillStyle='#3da35d';for(let k=-2;k<=2;k++){c.save();c.translate(x,FLOOR-52);c.rotate(k*.42+Math.sin(t+k)*.03);c.beginPath();c.ellipse(0,-46,13,48,0,0,7);c.fill();c.restore()}};
  const sea=(y0,h)=>{c.fillStyle=lg(c,y0,y0+h,night?'#17386b':'#3fa7dd',night?'#0b1d3f':'#1c6ca8');c.fillRect(0,y0,SW,h);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=5;c.lineCap='round';const R=seed(5);for(let i=0;i<12;i++){const y=y0+16+R()*(h-30),x=(R()*SW+t*22)%(SW+80)-40;c.beginPath();c.moveTo(x-24,y);c.quadraticCurveTo(x,y-9,x+24,y);c.stroke()}c.lineCap='butt'};
  const clouds=()=>{if(night){const R=seed(9);c.fillStyle='#fff';for(let i=0;i<40;i++){c.globalAlpha=.3+.6*Math.abs(Math.sin(t+i));c.fillRect(R()*SW,R()*420,4,4)}c.globalAlpha=1;return}c.fillStyle='rgba(255,255,255,.75)';for(const[x0,y,s]of[[90,190,1],[430,110,.8],[640,300,.7]]){const x=(x0+t*9)%(SW+260)-130;for(const[dx,dy,r]of[[-44,6,28],[0,-10,40],[44,6,30]]){c.beginPath();c.arc(x+dx*s,y+dy*s,r*s,0,7);c.fill()}c.fillRect(x-50*s,y+4*s,100*s,30*s)}};
  switch(CINE_LOOKS.includes(sc.look)?sc.look:sc.set){
  case'house':{ // køkken-alrum
    wallpaper('#ffe2ad','#f3b978','#b9764a');pane(90,250,190,200);
    box(0,FLOOR-170,230,170,'#5fa8a0');box(0,FLOOR-184,240,20,'#fff4dc');for(const x of[14,122]){ol(x,FLOOR-150,96,130,6,4)}
    box(470,300,220,16,'#a3653c');for(const[x,h,f]of[[486,50,'#e0453a'],[522,38,'#3a86ff'],[556,58,'#ffd23f'],[600,42,'#5fd07a'],[640,54,'#fff']])box(x,300-h,28,h,f,5);
    box(560,FLOOR-330,150,330,'#e6eef2',12);ol(560,FLOOR-330,150,330,12);c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.moveTo(560,FLOOR-210);c.lineTo(710,FLOOR-210);c.moveTo(582,FLOOR-290);c.lineTo(582,FLOOR-240);c.moveTo(582,FLOOR-180);c.lineTo(582,FLOOR-110);c.stroke();break}
  case'room':{ // stue
    wallpaper('#a9d3e8','#7fb0d0','#a8714a');pane(450,240,200,220);c.fillStyle='#ff8f6b';for(const s of[0,1]){c.beginPath();c.moveTo(s?664:436,226);c.lineTo(s?606:494,226);c.quadraticCurveTo(s?640:460,350,s?664:436,480);c.fill()}
    box(90,270,130,100,'#fff8ec');box(102,282,106,76,'#ffd23f');c.fillStyle='#3da35d';c.beginPath();c.moveTo(102,358);c.lineTo(145,306);c.lineTo(208,358);c.fill();
    box(20,FLOOR-150,250,90,'#e0705a',26);box(6,FLOOR-104,278,76,'#c9573f',22);box(24,FLOOR-30,18,30,ink);box(246,FLOOR-30,18,30,ink);plant(665);
    c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(390,FLOOR+66,250,34,0,0,7);c.fill();break}
  case'library':{
    wallpaper('#8b5a3c','#6b4029','#8a5a38');const C=['#e0453a','#3a86ff','#ffd23f','#5fd07a','#fff1d6','#b388ff'],R=seed(4);for(const x0 of[10,500]){box(x0,150,210,FLOOR-150,'#5a3422');for(let r=0;r<6;r++){box(x0+12,170+r*104,186,92,'#3b2114',2);let x=x0+16;while(x<x0+180){const w=12+R()*12,h=60+R()*26;box(x,262+r*104-h,w,h,C[Math.floor(R()*6)],2);x+=w+3}}}pane(270,220,180,280);break}
  case'cabin':{ // kahyt med køje og koøje
    wallpaper('#e9f3f8','#b9d4e2','#3f6d92');c.fillStyle='#b9764a';c.fillRect(0,FLOOR-190,SW,190);c.fillStyle='#8f5836';for(let x=0;x<SW;x+=90)c.fillRect(x,FLOOR-190,5,190);
    for(const x of[180,520]){c.save();c.beginPath();c.arc(x,330,78,0,7);c.clip();c.fillStyle=lg(c,250,410,...(night?th.skyN:th.sky));c.fillRect(x-80,250,160,160);c.fillStyle=night?'#17386b':'#2f9bd2';c.fillRect(x-80,336+Math.sin(t*1.2)*10,160,100);c.restore();c.strokeStyle='#c9a45a';c.lineWidth=18;c.beginPath();c.arc(x,330,82,0,7);c.stroke();c.fillStyle='#8a6a2c';for(let a=0;a<8;a++){c.beginPath();c.arc(x+Math.cos(a*.785)*82,330+Math.sin(a*.785)*82,4,0,7);c.fill()}}
    box(0,FLOOR-120,250,120,'#8f5836',8);box(0,FLOOR-150,256,46,'#fff',14);box(80,FLOOR-154,176,52,'#e0453a',12);break}
  case'firetower':{ // brandtårnet udefra, med flokken omkring benene
    c.fillStyle=lg(c,0,FLOOR,...(night?['#141b3c','#4a5688']:['#7fa0bb','#ead6bd']));c.fillRect(0,0,SW,FLOOR);clouds();if(night){c.fillStyle='#f4eed2';c.beginPath();c.arc(590,150,46,0,7);c.fill();glow(c,590,150,240,'rgba(190,205,255,1)',.35)}
    for(let L=0;L<3;L++){const R=seed(L+4);c.fillStyle=night?['#2b3764','#212c52','#182142'][L]:['#8fa8a2','#6f8f7c','#4f6f56'][L];c.beginPath();c.moveTo(0,SH);for(let x=0;x<=SW;x+=15){const y=520+L*70+Math.sin(x*.012+L*2)*40;c.lineTo(x,y-(x/15%2?26+R()*20:0))}c.lineTo(SW,SH);c.fill()}
    c.fillStyle=night?'#1a2038':'#7a7f52';c.fillRect(0,FLOOR-60,SW,SH);const W=night?'#4a3a44':'#8a5f42',ben=(a,b)=>{c.strokeStyle=ink;c.lineWidth=20;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.strokeStyle=W;c.lineWidth=13;c.stroke()};
    for(let k=0;k<4;k++){const y=400+k*100,a=88+k*16,b=a+16;c.lineWidth=7;ben([360-a,y],[360+b,y+100]);ben([360+a,y],[360-b,y+100]);ben([360-b,y+100],[360+b,y+100])}ben([272,390],[208,FLOOR+20]);ben([448,390],[512,FLOOR+20]);
    c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.moveTo(346,392);c.lineTo(346,FLOOR-170);c.moveTo(376,392);c.lineTo(376,FLOOR-170);for(let y=404;y<FLOOR-170;y+=18){c.moveTo(346,y);c.lineTo(376,y)}c.stroke();
    box(224,372,272,24,W,2);box(250,250,220,124,night?'#6b4a42':'#a8704c',2);for(const x of[262,334,406]){c.fillStyle=night?lg(c,262,340,'#ffe6a0','#f0a648'):'#b9d3da';c.fillRect(x,264,54,62);c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(x,264,54,62)}if(night)glow(c,360,300,330,'rgba(255,190,95,1)',.5);
    c.fillStyle='#fbfaf4';c.beginPath();c.arc(361,300,15,0,7);c.fill();c.lineWidth=3.4;c.stroke();c.fillStyle=(sc.sigC||'#c9402f');c.beginPath();c.arc(361,294,16,Math.PI,0);c.fill();c.stroke();c.fillStyle=ink;c.beginPath();c.arc(357,302,2.2,0,7);c.arc(367,302,2.2,0,7);c.fill();c.strokeStyle=W;c.lineWidth=5;c.beginPath();for(let x=230;x<=490;x+=26){c.moveTo(x,372);c.lineTo(x,340)}c.moveTo(226,342);c.lineTo(494,342);c.stroke();
    c.fillStyle='#3a3340';c.beginPath();c.moveTo(218,252);c.lineTo(360,164);c.lineTo(502,252);c.closePath();c.fill();c.strokeStyle=ink;c.lineWidth=5;c.stroke();if(sc.empty!==true)flok(c,t,FLOOR-40,FLOOR+250,46,.2,.5);break}
  case'blaze':{ // ildmuren: flammer højere end skoven, set uden hovedperson
    c.fillStyle=lg(c,0,FLOOR,'#2a0d12','#e0621c');c.fillRect(0,0,SW,FLOOR);c.fillStyle='#2b1408';c.fillRect(0,FLOOR-80,SW,SH);const R=seed(17),ild=(y,h,n,f)=>{c.fillStyle=f;for(let i=0;i<n;i++){const x=(i+R()*.7)*SW/n,w=60+R()*70,q=h*(.6+R()*.6)*(1+Math.sin(t*7+i*2.3)*.12),b=Math.sin(t*5+i)*26;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w*.5,y-q*.5,x+b,y-q);c.quadraticCurveTo(x+w*.3,y-q*.45,x+w,y);c.fill()}};
    ild(FLOOR-60,720,9,'#c8320f');for(let i=0;i<7;i++){const x=40+i*108,h=240+R()*170;c.fillStyle='#160b08';c.beginPath();c.moveTo(x,FLOOR-40-h);c.lineTo(x+56,FLOOR-30);c.lineTo(x-56,FLOOR-30);c.fill()}ild(FLOOR+10,420,11,'#ff7a18');ild(FLOOR+60,230,13,'#ffd23f');glow(c,360,FLOOR-200,620,'rgba(255,140,40,1)',.45);
    c.fillStyle='#ffd98a';for(let i=0;i<60;i++){const x=(R()*SW+t*90)%SW,y=FLOOR-((R()*FLOOR+t*140)%FLOOR);c.fillRect(x,y,6,6)}break}
  case'horde':{ // flokken forfra: rækker af zombier, størst forrest
    c.fillStyle=lg(c,0,FLOOR,...(night?['#141b3c','#56608f']:['#8a93a8','#dcc6b2']));c.fillRect(0,0,SW,FLOOR);clouds();const R=seed(11);for(let i=0;i<16;i++){const x=i*50-20,h=180+R()*220;c.fillStyle=night?'#212c52':'#7f9188';c.beginPath();c.moveTo(x,FLOOR-190-h);c.lineTo(x+46,FLOOR-160);c.lineTo(x-46,FLOOR-160);c.fill()}c.fillStyle=night?'#242a45':'#85805f';c.fillRect(0,FLOOR-170,SW,SH);flok(c,t,FLOOR-120,FLOOR+330,54,.28,.98);break}
  case'tower':{ // brandtårn: vinduer hele vejen rundt
    c.fillStyle=lg(c,0,FLOOR,...(night?th.skyN:th.sky));c.fillRect(0,0,SW,FLOOR);clouds();for(let L=0;L<3;L++){c.fillStyle=night?['#24365a','#1c2b48','#142036'][L]:['#7fae9a','#4f8f6b','#2f6b45'][L];c.beginPath();c.moveTo(0,FLOOR);for(let x=0;x<=SW;x+=40)c.lineTo(x,430+L*70+Math.sin(x*.011+L*2)*46);c.lineTo(SW,FLOOR);c.fill()}
    c.fillStyle='#8a5a38';c.fillRect(0,0,SW,150);c.fillRect(0,FLOOR-190,SW,190);c.fillStyle='#6b4029';for(const x of[0,230,470,702])c.fillRect(x-9,150,18,FLOOR-340);for(let y=FLOOR-190;y<FLOOR;y+=48)c.fillRect(0,y,SW,5);box(0,FLOOR-204,SW,18,'#a9784c',2);floor(c,'#8f6a48');c.strokeStyle='rgba(20,18,28,.35)';c.lineWidth=2.5;c.beginPath();for(let y=FLOOR+34,d=36;y<SH;y+=d,d*=1.2){c.moveTo(0,y);c.lineTo(SW,y)}c.stroke();
    box(20,FLOOR-92,250,30,'#e6dcc6',8);box(14,FLOOR-66,262,40,'#6b4a36',4);box(26,FLOOR-112,74,34,'#f4efe2',12);box(110,FLOOR-100,160,40,'#7a4a48',8);box(28,FLOOR-28,14,28,'#5a3a2a');box(250,FLOOR-28,14,28,'#5a3a2a');
    box(520,FLOOR-262,180,12,'#6b4a36',2);for(const[x,h,f]of[[528,40,'#8d4a3c'],[560,34,'#7f9a94'],[592,44,'#c9a24a'],[628,36,'#8d4a3c'],[662,42,'#d9ceb8']])box(x,FLOOR-262-h,26,h,f,4);box(560,FLOOR-130,120,130,'#4a4e5a',8);box(580,FLOOR-104,80,52,'#e8843a',6);box(604,150,26,FLOOR-280,'#3f434e',2);
    c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.moveTo(360,150);c.lineTo(360,206);c.stroke();box(342,206,36,46,'#ffd98a',6);if(night)glow(c,360,230,360,'rgba(255,190,100,1)',.55);break}
  case'control':{ // maskinrum
    c.fillStyle=lg(c,0,FLOOR,'#6f8798','#4a5e70');c.fillRect(0,0,SW,FLOOR);c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=4;for(let x=0;x<=SW;x+=180){c.beginPath();c.moveTo(x,0);c.lineTo(x,FLOOR);c.stroke()}for(const[y,f]of[[90,'#e0453a'],[126,'#ffc93c'],[162,'#c9d3dc']]){c.strokeStyle=f;c.lineWidth=20;c.beginPath();c.moveTo(0,y);c.lineTo(SW,y);c.stroke()}
    for(const x of[24,470]){box(x,300,226,FLOOR-300,'#2f3d4c',10);box(x+18,322,190,110,'#0f2a2a',6);c.strokeStyle='#5fffa0';c.lineWidth=5;c.beginPath();for(let q=0;q<=170;q+=8)c.lineTo(x+28+q,378+Math.sin(q*.09+t*5)*22);c.stroke();for(let i=0;i<12;i++){c.fillStyle=Math.sin(t*4+i*1.9)>0?['#ff5a44','#ffd23f','#5fd07a'][i%3]:'#1b2530';c.beginPath();c.arc(x+36+(i%4)*50,474+Math.floor(i/4)*50,13,0,7);c.fill()}}
    floor(c,'#3d4b59');break}
  case'rubble':{ // under murbrokkerne
    c.fillStyle=lg(c,0,FLOOR,'#5d564f','#8a7c6c');c.fillRect(0,0,SW,FLOOR);const g=c.createLinearGradient(420,0,300,FLOOR);g.addColorStop(0,'rgba(255,240,200,.75)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(400,120);c.lineTo(470,120);c.lineTo(560,FLOOR);c.lineTo(180,FLOOR);c.fill();
    const R=seed(12),slab=(x,y,w,h,a,f)=>{c.save();c.translate(x,y);c.rotate(a);box(-w/2,-h/2,w,h,f,4);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(-w/2,-h/2,w,9);c.strokeStyle='#b5533a';c.lineWidth=6;for(let k=0;k<3;k++){c.beginPath();c.moveTo(w/2,-h/3+k*h/3);c.lineTo(w/2+26+k*8,-h/3+k*h/3+8);c.stroke()}c.restore()};
    slab(150,110,520,110,.22,'#a39a8e');slab(610,130,430,120,-.3,'#8f867b');slab(60,430,300,80,1.2,'#988e82');slab(690,440,340,84,-1.15,'#a39a8e');floor(c,'#6f655a');for(let i=0;i<22;i++){const x=R()*SW,s=18+R()*46;c.save();c.translate(x,FLOOR+6-R()*10);c.rotate(R()*3);box(-s/2,-s/2,s,s*.8,['#a39a8e','#b5684a','#8f867b'][i%3],3);c.restore()}break}
  case'lifeboat':{ // redningsbåd på åbent hav
    c.fillStyle=lg(c,0,FLOOR,...(night?th.skyN:th.sky));c.fillRect(0,0,SW,FLOOR);clouds();if(!night)glow(c,560,220,190,'rgba(255,245,190,1)',.8);sea(FLOOR-230,SH-FLOOR+230);
    const b=Math.sin(t*1.3)*7;c.save();c.translate(0,b);c.fillStyle='#d9560f';c.beginPath();c.moveTo(-20,FLOOR-70);c.lineTo(SW+20,FLOOR-70);c.lineTo(SW-50,FLOOR-20);c.lineTo(50,FLOOR-20);c.fill();c.restore();
    c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(-30,FLOOR-14);c.lineTo(SW+30,FLOOR-14);c.lineTo(SW-40,FLOOR+150);c.quadraticCurveTo(SW/2,FLOOR+190,40,FLOOR+150);c.fill();c.fillStyle='#fff';c.fillRect(0,FLOOR+24,SW,18);c.strokeStyle='#ffd23f';c.lineWidth=9;c.beginPath();for(let x=0;x<SW;x+=90){c.moveTo(x,FLOOR+52);c.quadraticCurveTo(x+45,FLOOR+98,x+90,FLOOR+52)}c.stroke();break}
  case'field':{ // mark med bondegård
    c.fillStyle=lg(c,0,FLOOR,...(night?th.skyN:th.sky));c.fillRect(0,0,SW,FLOOR);clouds();c.fillStyle=night?'#24365a':'#8fbf6a';c.beginPath();c.moveTo(0,FLOOR-170);c.quadraticCurveTo(300,FLOOR-270,SW,FLOOR-180);c.lineTo(SW,FLOOR);c.lineTo(0,FLOOR);c.fill();
    box(70,FLOOR-330,170,130,'#fff1d6',2);c.fillStyle='#7a4a35';c.beginPath();c.moveTo(48,FLOOR-324);c.lineTo(155,FLOOR-410);c.lineTo(262,FLOOR-324);c.fill();for(const x of[92,184])box(x,FLOOR-300,34,40,night?'#ffd77a':'#bfe6ff',3);box(138,FLOOR-262,36,62,'#7b4a2f',2);
    box(285,FLOOR-350,150,150,'#c9402f',2);c.fillStyle='#8a2a20';c.beginPath();c.moveTo(272,FLOOR-346);c.lineTo(310,FLOOR-410);c.lineTo(410,FLOOR-410);c.lineTo(448,FLOOR-346);c.fill();c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(326,FLOOR-290,68,90);c.beginPath();c.moveTo(326,FLOOR-290);c.lineTo(394,FLOOR-200);c.moveTo(394,FLOOR-290);c.lineTo(326,FLOOR-200);c.stroke();
    c.fillStyle=night?'#4a5a3f':'#e6c04f';c.fillRect(0,FLOOR-130,SW,130);c.strokeStyle=night?'#5f7050':'#c99a2c';c.lineWidth=6;for(let x=-10;x<SW+20;x+=17){const k=Math.sin(t*1.6+x*.03)*8;c.beginPath();c.moveTo(x,FLOOR);c.quadraticCurveTo(x+2,FLOOR-70,x+k,FLOOR-130-(x*7%23));c.stroke()}floor(c,night?'#3b3a2c':'#a8854a');break}
  case'river':{ // flod i skoven
    c.fillStyle=lg(c,0,FLOOR,...(night?th.skyN:th.sky));c.fillRect(0,0,SW,FLOOR);clouds();const R=seed(3);for(let L=0;L<2;L++)for(let i=0;i<9;i++){const x=i*90-20+L*44,h=170+R()*150;c.fillStyle=night?['#1c2b48','#142036'][L]:['#5fa57c','#3b8259'][L];c.beginPath();c.moveTo(x,FLOOR-190-h);c.lineTo(x+62,FLOOR-190);c.lineTo(x-62,FLOOR-190);c.fill()}
    sea(FLOOR-200,200);for(const[x,q]of[[130,34],[300,24],[470,40],[640,26]]){c.fillStyle='#9aa3ac';c.beginPath();c.ellipse(x,FLOOR-60-q,q*1.5,q*.7,0,Math.PI,0);c.fill()}floor(c,night?'#3b3f3a':'#a9b58a');break}
  case'barn':{
    c.fillStyle=lg(c,0,FLOOR,'#b5673f','#8a4a2c');c.fillRect(0,0,SW,FLOOR);c.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<SW;x+=80)c.fillRect(x,0,6,FLOOR);c.fillStyle='#6b3a22';c.fillRect(0,250,SW,28);for(const x of[60,640])c.fillRect(x,0,30,FLOOR);pane(280,60,160,130);for(const[x,y]of[[90,FLOOR-90],[0,FLOOR-90],[50,FLOOR-176],[590,FLOOR-90]]){box(x,y,130,88,'#ffcf5a',10);c.strokeStyle='#c9952c';c.lineWidth=5;for(const q of[38,88]){c.beginPath();c.moveTo(x+q,y);c.lineTo(x+q,y+88);c.stroke()}}floor(c,'#d9b062');break}
  case'bridge':{ // jernbanebro over floden
    c.fillStyle=lg(c,0,FLOOR,...(night?th.skyN:th.sky));c.fillRect(0,0,SW,FLOOR);clouds();const R=seed(6);for(let i=0;i<9;i++){const w=60+R()*50,h=70+R()*150,x=i*84-20;c.fillStyle=night?'#1c2850':'#7d9cc0';c.fillRect(x,FLOOR-210-h,w,h)}sea(FLOOR-210,SH-FLOOR+210);
    c.strokeStyle='#c9402f';c.lineWidth=16;c.beginPath();c.moveTo(-20,FLOOR-330);c.lineTo(SW+20,FLOOR-330);for(let x=-60;x<SW+60;x+=180){c.moveTo(x,FLOOR);c.lineTo(x+90,FLOOR-330);c.lineTo(x+180,FLOOR)}c.stroke();
    c.fillStyle='#8a2a20';c.fillRect(0,FLOOR,SW,64);c.fillStyle='#c9d3dc';c.fillRect(0,FLOOR-6,SW,12);c.fillStyle='#7b4a2f';for(let x=8;x<SW;x+=48)c.fillRect(x,FLOOR+6,26,20);for(const x of[150,540]){c.fillStyle='#a8a095';c.fillRect(x,FLOOR+64,70,SH)}break}
  case'incar':{ // inde i bilen: forrude, rat og sæder
    c.fillStyle='#2b3442';c.fillRect(0,0,SW,SH);c.save();rr(c,40,150,640,FLOOR-430,50);c.clip();c.fillStyle=lg(c,150,FLOOR-280,...(night?th.skyN:th.sky));c.fillRect(0,0,SW,FLOOR);c.fillStyle=sc.snowy?'#f2f7fb':night?'#22304a':'#7fae5f';c.fillRect(0,430,SW,300);c.fillStyle=sc.snowy?'#dfe9f1':'#4d5562';c.beginPath();c.moveTo(330,430);c.lineTo(390,430);c.lineTo(620,730);c.lineTo(100,730);c.fill();
    if(sc.snowy){c.fillStyle='#fff';const R=seed(8);for(let i=0;i<80;i++){c.beginPath();c.arc((R()*SW+t*(sc.mood==='danger'?320:120)+Math.sin(t+i)*20)%SW,(R()*640+t*160)%640+100,4+R()*5,0,7);c.fill()}}else{c.fillStyle='#ffe27a';for(let k=0;k<4;k++){const q=((k/4+t*.7)%1),y=430+q*q*300;c.fillRect(360-3-q*8,y,6+q*16,10+q*34)}}c.restore();
    c.strokeStyle='#151a22';c.lineWidth=18;rr(c,40,150,640,FLOOR-430,50);c.stroke();box(290,176,140,44,'#151a22',14);box(0,FLOOR-240,SW,130,'#3b4657',20);box(400,FLOOR-216,170,60,'#151a22',10);c.fillStyle='#5fffa0';c.fillRect(420,FLOOR-200,60,10);c.fillStyle='#ff8a1c';c.fillRect(420,FLOOR-180,96,10);
    box(190,FLOOR-190,220,300,'#6b4a3a',40);box(460,FLOOR-190,220,300,'#6b4a3a',40);c.fillStyle='#1b2029';c.fillRect(0,FLOOR+4,SW,SH);break}
  case'forest':case'street':case'city':case'roof':drawBG(c,sc,th,t);c.save();c.globalAlpha=.55;clouds();c.restore();break;
  default:drawBG(c,sc,th,t);
  }
  if(night&&CINE_IN.has(sc.set)){c.fillStyle='rgba(14,16,60,.28)';c.fillRect(0,0,SW,SH)}
}

// ---------- farver og lys ----------
function cineGrade(c,sc){
  const out=OUTDOOR.has(sc.set),night=!!sc.night,danger=sc.mood==='danger',gx=CINE_LAND?-720:0,gw=CINE_LAND?SW*3:SW,lag=(m,f)=>{c.globalCompositeOperation=m;c.fillStyle=f;c.fillRect(gx,0,gw,SH)};
  c.save();
  const ny=sc.look?CINE_TOMT.has(sc.look)||sc.look==='tower':STEDER.has(sc.set); // de nye steder er allerede tegnet i dæmpede farver
  if(!ny)lag('saturation','rgba(128,120,118,.5)');
  lag('multiply',night?(danger?'#a08fb8':ny?'#a3a9d6':'#6f7bb4'):danger?'#d9b3a6':sc.mood==='tense'?'#c9c6cf':ny?'#f2ebe2':'#d9d2c9');
  lag('soft-light',lg(c,0,SH,'rgba(255,240,215,.16)','rgba(15,12,45,.5)'));
  c.globalCompositeOperation='source-over';
  if((sc.props||[]).includes('fire'))glow(c,540,FLOOR-60,380,'rgba(255,150,60,1)',.5);
  if(!out&&!night)glow(c,360,260,520,'rgba(255,230,190,1)',.16);
  c.restore();
}
function cineAtmos(c,sc,t,cam){
  const out=OUTDOOR.has(sc.set),P=new Set(sc.props||[]);
  // regn foran (bevæger sig hurtigere end kameraet = dybde)
  if(P.has('rain')||(sc.night&&(sc.set==='city'||sc.set==='street'))){
    c.save();c.strokeStyle='rgba(205,220,240,.32)';c.lineWidth=2;const R=seed(19),ox=(cam.cx-VW()/2)*.6;
    for(let i=0;i<90;i++){const x=((R()*VW()*1.4-ox)%(VW()*1.2)+VW()*1.2)%(VW()*1.2)-VW()*.1,y=(R()*VH()+t*1300)%(VH()+60)-60,l=22+R()*30;c.beginPath();c.moveTo(x,y);c.lineTo(x-5,y+l);c.stroke()}
    c.restore();
  }
  // svævende støv i lyset indenfor
  if(!out){c.save();const R=seed(23);for(let i=0;i<26;i++){const x=(R()*VW()+Math.sin(t*.4+i)*30+(cam.cx-VW()/2)*-.3)%VW(),y=(R()*VH()*.8+t*(8+R()*10))%(VH()*.8);
    c.globalAlpha=.15+.25*Math.max(0,Math.sin(t*.9+i*1.7));c.fillStyle='#ffe9c4';c.beginPath();c.arc(x,y,1.6+R()*2.2,0,7);c.fill()}c.restore()}
  // lav dis ved horisonten udenfor
  if(out&&CINE_LAND){c.save();const hy=(FLOOR-260-cam.cy)*cam.z+VH()/2,hk=cam.z;c.fillStyle=lg(c,hy,hy+300*hk,'rgba(200,210,222,0)','rgba(200,210,222,.22)');c.fillRect(0,hy,VW(),300*hk);c.restore()}
}

// ---------- hele scenen ----------
// forgrund, der dækker benene: instrumentbræt i bilen, ræling på redningsbåden
function cineFG(c,sc,t){
  const k=sc.night?.55:1,x0=CINE_LAND?-SW:0,w=CINE_LAND?SW*3:SW,b=(x,y,W,h,f,r)=>{c.fillStyle=cineShade(f,k);rr(c,x,y,W,h,r||4);c.fill()};
  if(sc.look==='incar'){b(x0-20,FLOOR-70,w+40,SH,'#2f3a4a',26);b(x0-20,FLOOR-70,w+40,16,'#4d5d73',8);b(410,FLOOR-36,190,74,'#151a22',10);c.fillStyle='#5fffa0';c.fillRect(428,FLOOR-20,70,11);c.fillStyle='#ff8a1c';c.fillRect(428,FLOOR+4,120,11);
    c.save();c.translate(230,FLOOR+20);c.scale(1,.62);c.rotate(Math.sin(t*1.1)*.12);c.strokeStyle='#12161d';c.lineWidth=26;c.beginPath();c.arc(0,0,105,0,7);c.stroke();c.lineWidth=20;c.beginPath();c.moveTo(-100,0);c.lineTo(100,0);c.moveTo(0,0);c.lineTo(0,100);c.stroke();c.fillStyle='#4d5d73';c.beginPath();c.arc(0,0,30,0,7);c.fill();c.restore()}
  if(sc.look==='lifeboat'){const y=FLOOR-14+Math.sin(t*1.3)*7;c.fillStyle=cineShade('#ff7a1a',k);c.beginPath();c.moveTo(-30,y);c.lineTo(SW+30,y);c.lineTo(SW-40,y+164);c.quadraticCurveTo(SW/2,y+204,40,y+164);c.fill();b(-20,y+34,SW+40,18,'#ffffff');c.strokeStyle=cineShade('#ffd23f',k);c.lineWidth=9;c.beginPath();for(let x=0;x<SW;x+=90){c.moveTo(x,y+62);c.quadraticCurveTo(x+45,y+108,x+90,y+62)}c.stroke()}
}
let _lag=null;
function cineScene(c,sc,t,o){
  sc=sc||{};o=o||{};
  const TH=cineTheme(sc),cam=cineClampCam(o.cam||{z:1.08,cx:SW/2,cy:SH/2-30}),sig=o.sig||sigOf(''),P=new Set(sc.props||[]);
  let m=o.man||cineManX(sc,t);
  // i bil og båd sidder man bag instrumentbræt og ræling
  const FY=FLOOR+(sc.look==='incar'?150:sc.look==='lifeboat'?70:0);if(sc.look==='incar'&&(sc.act==='sit'||sc.act==='sleep'))sc=Object.assign({},sc,{act:'stand'});
  // nærbilleder: baggrunden tegnes for sig selv og sløres, så ansigtet står skarpt
  const C0=c,naer=cam.z>=1.42;if(naer){const T=c.getTransform(),q=_lag||(_lag=document.createElement('canvas'));if(q.width!==c.canvas.width||q.height!==c.canvas.height){q.width=c.canvas.width;q.height=c.canvas.height}c=q.getContext('2d');c.setTransform(T)}
  c.save();cineApply(c,cam);
  if(CINE_LAND){ // spejlede kopier af baggrunden til venstre og højre
    for(const k of[-1,1]){c.save();c.beginPath();c.rect(k<0?-SW:SW,0,SW,SH);c.clip();c.translate(k<0?0:SW*2,0);c.scale(-1,1);cineBG(c,sc,TH,t);c.restore()}
    c.save();c.beginPath();c.rect(0,0,SW,SH);c.clip();cineBG(c,sc,TH,t);c.restore();
  } else cineBG(c,sc,TH,t);
  // ting, der ville hænge i luften udenfor, tegnes ikke her (de dukker op som klistermærker i stedet)
  const NO=OUTDOOR.has(sc.set)||sc.look==='incar'||sc.look==='lifeboat'?['lamp','window','clock','map','tally','shelf','radio','bed'].concat(sc.look==='incar'?['water','box','door','cans']:[]):['radio'];
  drawProps(c,Object.assign({},sc,{props:(sc.props||[]).filter(p=>!NO.includes(p))}),TH,t,m);
  cineGrade(c,sc);
  if(naer){c.restore();c=C0;c.save();c.setTransform(1,0,0,1,0,0);c.filter='blur('+Math.round(c.canvas.width/150)+'px)';c.drawImage(_lag,0,0);c.restore();c.save();cineApply(c,cam)}
  const others=(sc.others||[]).concat([...P].filter(x=>x==='zombie'||x==='person'||x==='dog')),seen=new Set();
  others.forEach(w=>{if(seen.has(w))return;seen.add(w);
    if(w==='dog')for(const d of sc.many&&!P.has('person')?[[-150,0],[250,-14],[330,8]]:[[-150,0]])dog(c,m.x+(m.dir>0?d[0]:-d[0]),FY+d[1]-(sc.look==='incar'?130:0),t+d[0],'#1a1b20');
    if(w==='zombie'){const k=(t*22)%60;
      if(!CINE_IN.has(sc.set)||sc.mood==='danger')for(const[zx,zs,q]of[[690,.74,.6],[640,.84,2.2]])cineMan(c,zx-k*.6,FY-(1-zs)*70,'walk',t*.45+q,{dir:-1,zombie:true,shirt:q>1?'#6b5b7a':'#7a5a45',shirtHex:q>1?'#6b5b7a':'#7a5a45',pants:'#3b3a35',s:zs,seed:q});
      cineMan(c,600-k,FY,'walk',t*.5,{dir:-1,zombie:true,shirt:'#5d6b86',shirtHex:'#5d6b86',pants:'#3b3a35',s:.98,seed:1.3})}
    if(w==='person'&&sc.many)for(const[px,pc,pl,q]of[[690,'#b9783a',1,.4],[455,'#5f7f58',0,1.7],[625,'#7d6a94',0,3.1]])cineMan(c,m.x<360?px:SW-px,FY-24,sc.act==='cheer'?'cheer':sc.act==='panic'?'panic':'stand',t+q,{dir:m.x<360?-1:1,shirt:pc,shirtHex:pc,long:!!pl,mood:sc.mood,s:.84,seed:q});
    if(w==='person')cineMan(c,m.x<360?560:150,FY,sc.act==='cheer'?'cheer':sc.act==='panic'?'panic':sc.act==='sit'?'sit':'talk',t+1,{dir:m.x<360?-1:1,shirt:sc.who||'#c79a3a',shirtHex:sc.who||'#c79a3a',long:!!sc.long,mood:sc.mood,s:.96,seed:2.1});
  });
  if(P.has('flashlight')&&(sc.night||sc.set==='cave'||sc.set==='cellar')){c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(m.x,0,m.x+m.dir*500,0);g.addColorStop(0,'rgba(255,240,200,.6)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(m.x+m.dir*40,FLOOR-250);c.lineTo(m.x+m.dir*620,FLOOR-430);c.lineTo(m.x+m.dir*620,FLOOR-60);c.fill();c.restore()}
  const shirtHex=sig.type==='bandana'||sig.type==='pack'||sig.type==='cap'||sig.color==='#1b1b1b'?(/^#(e|c|d|f)/i.test(sig.color)?'#4a5f96':'#b5533c'):sig.color;
  const pb=o.prev;
  const head=CINE_TOMT.has(sc.look)?{hx:m.x,hy:FLOOR-300}:cineMan(c,m.x,FY,ACTS.includes(sc.act)?sc.act:'stand',t,{blend:pb?{act:ACTS.includes(pb.act)?pb.act:'stand',k:pb.k}:null,dir:m.dir,shirt:shirtHex,shirtHex,mood:sc.mood,sig,mask:P.has('mask'),hold:P.has('phone')?'phone':P.has('flashlight')?'flashlight':null});
  cineFG(c,sc,t);
  c.restore();
  cineAtmos(c,sc,t,cam);
  if(sc.mood==='danger'){const k=.02+.12*Math.max(0,Math.sin(t*5));const g=c.createRadialGradient(VW()/2,VH()/2,VH()*.25,VW()/2,VH()/2,Math.max(VW(),VH())*.75);g.addColorStop(0,'rgba(150,0,0,0)');g.addColorStop(1,`rgba(150,10,0,${k+.2})`);c.fillStyle=g;c.fillRect(0,0,VW(),VH())}
  // hovedets skærmposition
  const ox=(sc.props||[]).some(p=>p==='person'||p==='zombie')?((P.has('zombie')?585:m.x<360?560:150)-cam.cx)*cam.z+VW()/2:null;
  return{ox,x:(head.hx-cam.cx)*cam.z+VW()/2,y:(head.hy-cam.cy)*cam.z+VH()/2,z:cam.z};
}

// ---------- indstillinger: bred / halvnær / nær, med langsom glidende bevægelse ----------
// ting, der ikke giver mening som nærbillede på et bord (dem viser scenen selv)
const CINE_IKKE=new Set('bad,koel,baby,bro,bus,bil,lastbil,traktor,helikopter,fly,baad,redningsbaad,skib,hjort,ild,kulde,varme,roeg,vind,sne,storm,regn,sol,maane,haand,oeje,oere,fare,kommentar,taarn,hospital,doktor,alarm,satellit,roer,toilet,hus,by,folk,telt,trae,seng,sten,revne,hund,zombie,sygdom,doer,fugl,spejl,stige'.split(','));
const CINE_PAT=['wide','medium','close','medium','wide','close','medium'];
function cineShotType(b,i,sub){
  const a=b&&b.scene&&b.scene.act,mood=b&&b.scene&&b.scene.mood;
  if(i===0&&sub===0)return CINE_LAND?'wide':'medium'; // Shorts: figuren skal fylde i første billede
  let t=CINE_PAT[(i*2+sub)%CINE_PAT.length];
  if((a==='walk'||a==='run'||a==='carry')&&t==='close')t='medium';
  if(mood==='danger'&&t==='wide'&&sub)t='close';
  return t;
}
function cineCam(type,m,e,dir,sc){
  const drift=dir>0?e:1-e;let cam;
  if(CINE_LAND){
    if(type==='wide')cam={z:1+.06*drift,cx:SW/2+dir*(e-.5)*60,cy:FLOOR-250};
    else if(type==='medium')cam={z:1.3+.08*drift,cx:m.x+dir*(e-.5)*40,cy:FLOOR-250};
    else cam={z:1.75+.12*drift,cx:m.x+m.dir*24+dir*(e-.5)*20,cy:FLOOR-300};
    return cineClampCam(cam);
  }
  const sx=cineSubject(sc,m),mid=sx==null?m.x+m.dir*30:(m.x+sx)/2,fit=sx==null?1.55:Math.min(1.55,SW/(Math.abs(sx-m.x)+230));
  if(type==='wide')cam={z:1.0+.06*drift,cx:mid+dir*(e-.5)*40,cy:FLOOR-245};
  else if(type==='medium')cam={z:fit+.09*drift,cx:mid+dir*(e-.5)*26,cy:FLOOR-255+(1.5-fit)*60};
  else cam={z:1.5+.12*drift,cx:m.x+m.dir*30+dir*(e-.5)*16,cy:FLOOR-308};
  if(sc.look==='incar')cam.cy+=95;else if(sc.look==='lifeboat')cam.cy+=50;
  return cineClampCam(cam);
}
// hvor står det, scenen handler om? (samme pladser som i drawProps)
const CINE_SUBJ={zombie:585,person:560,fire:540,door:615,window:540,clock:560,map:555,tally:500,dog:180,water:145,box:145,cans:140,shelf:140,bed:165,radio:305,tent:190,backpack:325};
// går figuren sammen med andre, bliver den foran dem i stedet for at gå igennem dem
function cineManX(sc,t){const m=manX(sc,t),P=sc.props||[];if(sc.act!=='knock'&&(P.includes('zombie')||P.includes('person'))&&m.x!==330)return{x:P.includes('zombie')?270+(m.x-360)*.25:300+(m.x-360)*.25,dir:1};return m}
function cineSubject(sc,m){
  if((sc.act==='walk'||sc.act==='run'||sc.act==='carry')&&!(sc.props||[]).some(p=>p==='person'||p==='zombie'))return null;
  for(const k in CINE_SUBJ)if((sc.props||[]).includes(k))return k==='person'&&m.x>=360?150:CINE_SUBJ[k];
  return null;
}
// del hvert beat op i 1-3 indstillinger på ca. 2-3 sek.
function cineSubs(T){const n=CINE_LAND?(T.dur>6.6?3:T.dur>3.6?2:1):Math.max(1,Math.min(4,Math.round(T.dur/2.1)));return{n,len:T.dur/n}}
function cineShot(c,beats,tl,i,sub,time,o){
  const b=beats[i]||{},T=tl[i]||{start:0,dur:1},S=cineSubs(T),s0=T.start+sub*S.len,lt=time-T.start;
  const e=ease(Math.max(0,Math.min(1,(time-s0+CINE_XF())/(S.len+CINE_XF()*2)))),sc=sceneOf(b),dir=(i+sub)%2?1:-1;
  if(!('many'in sc)&&/\b(crowd|everybody|everyone|families|students|people|passengers|survivors|soldiers|firefighters|dozens|them all)\b/i.test(b.say||''))sc.many=true;
  let m=cineManX(sc,time);
  const pv=i>0&&beats[i-1]?sceneOf(beats[i-1]):null,k=easeOut(lt/.6),prev=pv&&(pv.set||'')===(sc.set||'')&&k<1?{act:pv.act,k}:null;
  if(prev){const a=cineManX(pv,time);m={x:a.x+(m.x-a.x)*k,dir:k<.5?a.dir:m.dir}}
  let cam=cineCam(cineShotType(b,i,sub),m,e,dir,sc);
  if(!CINE_LAND){cam.z*=1+.07*(1-easeOut((time-s0)/.28));if(i===0&&sub===0){cam.z*=1+.12*(1-easeOut(time/.5));cam.cy-=26}cam=cineClampCam(cam)}
  if(CINE_TOMT.has(sc.look)){const k=(time-T.start)/T.dur;cam=cineClampCam(sc.look==='horde'?{z:1.04+.1*k,cx:SW/2,cy:SH/2+90}:{z:1.02+.14*k,cx:SW/2,cy:SH/2-70*k})}
  // er der to i billedet, skal begge kunne ses
  const sub2=!CINE_LAND&&!CINE_TOMT.has(sc.look)&&cineSubject(sc,m);if(sub2&&cam.z<1.75){cam.z=Math.min(cam.z,1.3,SW/(Math.abs(sub2-m.x)+330));cam.cx=(m.x+sub2)/2;cam=cineClampCam(cam)}
  const mood=sc.mood;if(mood==='danger'||mood==='tense'){const a=(mood==='danger'?5:1.6)/cam.z;cam.cx+=(Math.sin(time*13.1)*.6+Math.sin(time*21.7)*.4)*a;cam.cy+=(Math.sin(time*11.3)*.6+Math.cos(time*19.9)*.4)*a}
  return cineScene(c,sc,time,Object.assign({},o,{cam,man:m,prev}));
}
function cineWhere(tl,time){
  let i=tl.findIndex(x=>time<x.start+x.dur);if(i<0)i=tl.length-1;
  const T=tl[i],S=cineSubs(T),sub=Math.min(S.n-1,Math.floor((time-T.start)/S.len));
  return{i,sub,t0:T.start+sub*S.len};
}
function cinePrevShot(tl,w){
  if(w.sub>0)return{i:w.i,sub:w.sub-1};
  if(w.i===0)return null;
  const S=cineSubs(tl[w.i-1]);return{i:w.i-1,sub:S.n-1};
}

// ---------- tekst og grafik ovenpå ----------
const CFONT='"Sofia Sans Condensed","Arial Narrow",sans-serif';
function cineSpaced(c,px){try{c.letterSpacing=px+'px'}catch(e){}}
function cineDayOf(beats,i){for(let k=i;k>=0;k--)if(beats[k]&&beats[k].day)return beats[k].day;return null}
function cineOverlay(c,beats,tl,time,o,f,head){
  const b=f.b||{},T=tl[f.i],lt=f.lt,dw=(o.dayWord||'DAY').toUpperCase();
  const day=b.day||null,prevDay=f.i>0?cineDayOf(beats,f.i-1):null,newDay=f.i>0&&day&&String(day)!==String(prevDay);
  c.save();c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';
  const TF='Quicksand,"Trebuchet MS",sans-serif',LX=CINE_LAND?48:40;
  // nævnes en ting, klippes der kort til et nærbillede af den
  if(typeof tingIBeat==='function'&&f.words&&f.i>0){const g=(T.ting||(T.ting=tingIBeat(b,f.words,T.dur))).find(x=>!CINE_IKKE.has(x.k)&&lt>=x.s&&lt<Math.min(x.e,x.s+1.5));if(g)cineInsert(c,g.k,lt-g.s,b.scene||{})}
  // krogen i første billede: stor gul tekst med tyk sort kant
  const kw=b.onscreen?String(b.onscreen).toUpperCase().trim():'';
  if(f.i===0&&kw&&o.cards!==false){const mw=CINE_LAND?760:620;let fs=CINE_LAND?96:128;c.font='900 '+fs+'px '+CFONT;let ls=wrap(c,kw,mw);while(fs>52&&(ls.length>2||Math.max(...ls.map(l=>c.measureText(l).width))>mw)){fs-=4;c.font='900 '+fs+'px '+CFONT;ls=wrap(c,kw,mw)}
    ls.forEach((l,k)=>{const y=(CINE_LAND?110:158)+k*fs*.98;c.lineWidth=fs*.2;c.strokeStyle='#0b0b0e';c.strokeText(l,LX,y);c.fillStyle='#ffdf1f';c.fillText(l,LX,y)})}
  // ny dag: lille hvid tekst nederst til venstre med en orange streg
  if(day&&(newDay||f.i===0)&&lt<3){const a=Math.min(1,lt/.25)*(1-Math.max(0,(lt-2.6)/.4)),y=CINE_LAND?VH()-130:925,x=LX;c.save();c.globalAlpha=a;c.font='italic 900 '+(CINE_LAND?58:76)+'px '+CFONT;c.lineWidth=12;c.strokeStyle='rgba(8,8,12,.85)';const tx=`${dw} ${day}`,w=c.measureText(tx).width;c.strokeText(tx,x,y);c.fillStyle='#fff';c.fillText(tx,x,y);c.fillStyle='#e8702a';c.fillRect(x,y+14,w*easeOut(Math.min(1,lt/.5)),6);c.restore()}
  // undertekst: rolige hvide sætninger, 3-6 ord ad gangen
  if(o.subs!==false&&f.words&&f.words.length){
    const W=f.words,ch=[];let cur=[];
    for(let k=0;k<W.length;k++){if(cur.length&&(cur.length>=6||(cur.length>=3&&/[.!?,;:…]$/.test(W[k-1].w))||(/[.!?…]$/.test(W[k-1].w))))(ch.push(cur),cur=[]);cur.push(k)}
    if(cur.length){if(cur.length===1&&ch.length&&!/[.!?…]$/.test(W[cur[0]-1].w))ch[ch.length-1].push(cur[0]);else ch.push(cur)}
    let wi=W.findIndex(x=>lt+.05<x.s);wi=wi<0?W.length-1:Math.max(0,wi-1);
    const g=ch.find(x=>x.includes(wi))||ch[0],fs=CINE_LAND?36:50;c.textAlign='center';c.font='700 '+fs+'px '+TF;
    const tx=g.map(k=>W[k].w).join(' ').replace(/[.,;:]$/,''),tw=c.measureText(tx).width,mw=CINE_LAND?900:600,ls=wrap(c,tx,tw>mw?Math.min(mw,tw*.62):mw),y=CINE_LAND?VH()-44-(ls.length-1)*fs*1.2:1050;
    ls.forEach((l,k)=>{const q=y+k*fs*1.2;c.lineWidth=fs*.16;c.strokeStyle='rgba(8,9,14,.8)';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=12;c.strokeText(l,VW()/2,q);c.shadowBlur=0;c.fillStyle='#fff';c.fillText(l,VW()/2,q)});
  }
  if(o.bars){const n=beats.length,gp=n>30?3:6,w=(VW()-60-(n-1)*gp)/n;for(let k=0;k<n;k++){c.fillStyle='rgba(255,255,255,.25)';c.fillRect(30+k*(w+gp),20,w,4);c.fillStyle='#fff';c.fillRect(30+k*(w+gp),20,w*(k<f.i?1:k>f.i?0:f.pr),4)}}
  c.restore();
}
// nærbillede af en ting på et bord i samme lys som scenen
function cineInsert(c,k,lt,sc){
  const w=VW(),h=VH(),n=!!sc.night,q=_lag||(_lag=document.createElement('canvas'));if(q.width!==c.canvas.width||q.height!==c.canvas.height){q.width=c.canvas.width;q.height=c.canvas.height}
  const x=q.getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(c.canvas,0,0);c.save();c.setTransform(1,0,0,1,0,0);c.filter='blur('+Math.round(q.width/40)+'px) brightness(.8)';c.drawImage(q,-q.width*.1,-q.height*.1,q.width*1.2,q.height*1.2);c.restore();
  const by=h*(CINE_LAND?.68:.56);c.fillStyle=n?'#3d3440':'#7a5a48';c.fillRect(0,by,w,h);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(0,by,w,8);c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(0,by);c.lineTo(w,by);c.stroke();c.strokeStyle='rgba(20,18,28,.3)';c.lineWidth=2.5;c.beginPath();for(let y=by+36,d=40;y<h;y+=d,d*=1.2){c.moveTo(0,y);c.lineTo(w,y)}c.stroke();
  const s=(CINE_LAND?2.1:2.75)*(1+.05*lt),cy=by-(CINE_LAND?60:80)*2.2*.62;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(w/2,by+40,190*s/2.75,26,0,0,7);c.fill();
  c.save();c.translate(w/2,cy);c.scale(s,s);c.lineCap=c.lineJoin='round';TING[k](c);c.restore();
  c.fillStyle=n?'rgba(40,50,110,.28)':'rgba(60,45,40,.14)';c.fillRect(0,0,w,h);
}
function cineFinish(c,time){
  const v=c.createRadialGradient(VW()/2,VH()*.46,VH()*.28,VW()/2,VH()*.46,VH()*.78);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.42)');c.fillStyle=v;c.fillRect(0,0,VW(),VH());
  const g=cineGrain();if(g){c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.09;const k=Math.floor(time*24),R=seed(k%97+1);c.translate(-R()*256,-R()*256);c.fillStyle=c.createPattern(g,'repeat');c.fillRect(0,0,VW()+256,VH()+256);c.restore()}
}

// ---------- hele billedet til video ----------
function cinePaint(c,beats,tl,time,o){
  const f=frameAt(beats,tl,time);
  c.save();c.scale(c.canvas.width/VW(),c.canvas.height/VH());
  const t=Math.max(0,Math.min(time,f.total-.001)),w=cineWhere(tl,t);
  let head=cineShot(c,beats,tl,w.i,w.sub,t,o);
  const into=t-w.t0;
  if(into<CINE_XF()){const p=cinePrevShot(tl,w);if(p){c.save();c.globalAlpha=1-ease(into/CINE_XF());cineShot(c,beats,tl,p.i,p.sub,t,o);c.restore()}}
  cineFinish(c,t);
  // lange film toner kort frem; Shorts starter med fuldt billede, for første billede afgør om folk bliver
  if(CINE_LAND&&t<.45){c.save();c.globalAlpha=.55*(1-ease(t/.45));c.fillStyle=lg(c,0,VH(),'#c9d2db','#8e99a6');c.fillRect(0,0,VW(),VH());c.restore()}
  cineOverlay(c,beats,tl,t,o,f,head);
  // ingen sort udtoning til sidst: Shorts looper, så slutningen glider direkte over i starten
  c.restore();
  return f;
}
