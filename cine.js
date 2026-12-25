// Filmisk stil ("cine"): dæmpede kolde/varme farver, figurer med store mørke hoveder og farvet tøj,
// kamera der aldrig står stille, bløde overtoninger hvert 2-3 sekund, små undertekster i en mørk pille,
// gyldne titelkort, lysende nøgleord, dagtæller og kalender. Bygger oven på stick.js (sæt, rekvisitter, stillinger).
const CINE_TH={mode:'cine',ink:'#1a1b20',head:'#16171b',wall:['#cdbfa6','#a8977c'],floor:'#6f6252',sky:['#8ea3b8','#d9d4c8'],skyN:['#0e1522','#26283a'],lw:6,acc:'#e0442a'};
function cineTheme(sc){
  const m=sc.mood,sky=m==='danger'?['#5b2338','#ff8a4a']:m==='tense'?['#3f6f9e','#f7c79a']:['#4aa8e8','#ffe9bd'],skyN=m==='danger'?['#1a0d24','#7a2a3c']:['#0b1740','#41508f'];
  return Object.assign({},CINE_TH,{sky,skyN});
}
const CINE_XF=()=>CINE_LAND?.5:.05; // overtoning mellem indstillinger (sek.): lange film blødt, Shorts skarpe klip uden dobbeltbillede
const CINE_GOLD='#f4c96a', CINE_RED='#ff5a44';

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
const CINE_IN=new Set(['bunker','cellar','supermarket','house','room','elevator','school','hospital','lab','cave']);
const CINE_LOOKS=['cabin','tower','control','rubble','lifeboat','field','bridge','library','incar','barn','river'];
function cineBG(c,sc,th,t){
  const night=!!sc.night,ink='#2a2a33',box=(x,y,w,h,f,r)=>{c.fillStyle=f;rr(c,x,y,w,h,r||4);c.fill()},ol=(x,y,w,h,r,lw)=>{c.strokeStyle=ink;c.lineWidth=lw||5;rr(c,x,y,w,h,r||4);c.stroke()};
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
  case'tower':{ // brandtårn: vinduer hele vejen rundt
    c.fillStyle=lg(c,0,FLOOR,...(night?th.skyN:th.sky));c.fillRect(0,0,SW,FLOOR);clouds();for(let L=0;L<3;L++){c.fillStyle=night?['#24365a','#1c2b48','#142036'][L]:['#7fae9a','#4f8f6b','#2f6b45'][L];c.beginPath();c.moveTo(0,FLOOR);for(let x=0;x<=SW;x+=40)c.lineTo(x,430+L*70+Math.sin(x*.011+L*2)*46);c.lineTo(SW,FLOOR);c.fill()}
    c.fillStyle='#8a5a38';c.fillRect(0,0,SW,150);c.fillRect(0,FLOOR-190,SW,190);c.fillStyle='#6b4029';for(const x of[0,230,470,702])c.fillRect(x-9,150,18,FLOOR-340);for(let y=FLOOR-190;y<FLOOR;y+=48)c.fillRect(0,y,SW,5);box(0,FLOOR-204,SW,18,'#c9874a',2);floor(c,'#b9834a');break}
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
  const out=OUTDOOR.has(sc.set),night=!!sc.night,danger=sc.mood==='danger';
  c.save();
  const gx=CINE_LAND?-720:0,gw=CINE_LAND?SW*3:SW;
  c.globalCompositeOperation='multiply';
  c.fillStyle=night?(danger?'#b58fa8':out?'#9fb0ea':'#aaa6dc'):danger?'#ffd6c8':out?'#ffffff':'#fff2df';c.fillRect(gx,0,gw,SH);
  c.globalCompositeOperation='soft-light';c.fillStyle=lg(c,0,SH,'rgba(255,255,255,.3)','rgba(20,10,60,.4)');c.fillRect(gx,0,gw,SH);
  c.globalCompositeOperation='source-over';
  if(!out||sc.set==='car')glow(c,360,230,560,night?'rgba(255,190,110,1)':'rgba(255,235,190,1)',night?.42:.3);
  else if(night)glow(c,560,150,300,'rgba(190,210,255,1)',.25);
  if((sc.props||[]).includes('fire'))glow(c,540,FLOOR-60,340,'rgba(255,150,60,1)',.5);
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

// ---------- figur: stort mørkt hoved med ansigt, farvet tøj, lys kant så den altid skiller sig ud ----------
function cineFace(c,hx,hy,act,t,o){
  const z=o.zombie,mood=o.mood,scared=act==='panic'||act==='hide'||act==='fall'||(mood==='danger'&&act!=='cheer'),happy=act==='cheer'||(mood==='calm'&&(act==='talk'||act==='stand'||act==='eat'||act==='drink')),think=act==='think',worry=!happy&&!scared;
  const blink=act==='sleep'||(!scared&&((t+.5+(o.seed||0))%3.6)<.12),r=scared?8.5:z?6:6.4,W=z?'#fff36b':'#fff';
  c.fillStyle=W;c.strokeStyle=W;c.lineCap='round';
  if(blink){c.lineWidth=3;c.beginPath();c.moveTo(hx+9,hy-3);c.lineTo(hx+21,hy-3);c.moveTo(hx-8,hy-3);c.lineTo(hx+4,hy-3);c.stroke()}
  else{c.beginPath();c.arc(hx+15,hy-4,r,0,7);c.arc(hx-2,hy-4,r,0,7);c.fill();
    if(scared||z){const jx=Math.sin(t*17)*.8;c.fillStyle=z?'#c8201a':'#15161a';c.beginPath();c.arc(hx+16.5+jx,hy-4,2.8,0,7);c.arc(hx-.5+jx,hy-4,2.8,0,7);c.fill()}}
  c.strokeStyle=W;c.lineWidth=3.2; // øjenbryn
  if(z){c.beginPath();c.moveTo(hx-10,hy-17);c.lineTo(hx+3,hy-11);c.moveTo(hx+24,hy-17);c.lineTo(hx+11,hy-11);c.stroke()}
  else if(scared){c.beginPath();c.moveTo(hx-11,hy-13);c.lineTo(hx+1,hy-19);c.moveTo(hx+25,hy-13);c.lineTo(hx+14,hy-19);c.stroke()}
  else if(think||mood==='tense'){c.beginPath();c.moveTo(hx-10,hy-15);c.lineTo(hx+3,hy-(think?15:13));c.moveTo(hx+9,hy-(think?20:13));c.lineTo(hx+23,hy-(think?21:15));c.stroke()}
  // mund
  c.lineWidth=3.2;c.beginPath();
  if(z){c.fillStyle='#4a0f10';c.beginPath();c.ellipse(hx+7,hy+13,10,6+2*Math.abs(Math.sin(t*4)),0,0,7);c.fill();c.fillStyle='#fff';for(const x of[-1,5,11])c.fillRect(hx+x,hy+8,3.5,4)}
  else if(act==='talk'){c.fillStyle='#fff';c.beginPath();c.ellipse(hx+8,hy+12,6.5,1.5+5*Math.abs(Math.sin(t*11)),0,0,7);c.fill()}
  else if(scared){c.fillStyle='#fff';c.beginPath();c.ellipse(hx+8,hy+13,5.5,7.5+Math.sin(t*9),0,0,7);c.fill()}
  else if(happy){c.arc(hx+7,hy+7,9,.25,Math.PI-.25);c.stroke()}
  else if(worry&&act!=='sleep'){c.arc(hx+7,hy+20,8,Math.PI+.5,-.5);c.stroke()}
  if(scared&&!z){c.fillStyle='#8fd8ff';const k=(t*1.3)%1;c.globalAlpha=1-k;c.beginPath();c.ellipse(hx-24,hy-14+k*30,3.6,6,0,0,7);c.fill();c.globalAlpha=1}
}
// arme, der ikke dækker det store hoved
const cinePose=(act,t)=>{const p=pose(act,t),k=Math.sin(t*26);
  if(act==='look'){p.ua=[2,.1];p.fa=[2.95,.2]}
  if(act==='think'){p.ua=[1.15,.1];p.fa=[2.85,.2]}
  if(act==='panic'){p.ua=[2+.15*k,-2-.15*k];p.fa=[2.8+.25*k,-2.8-.25*k]}
  if(act==='hide'){p.ua=[1.7,1.5];p.fa=[2.7,2.5]}
  if(act==='cheer'){p.ua=[2.15,-2.15];p.fa=[2.7,-2.7]}
  if(act==='reach'){p.ua=[2,.2];p.fa=[2.45,.3]}
  if(act==='defend'){p.ua=[1.35,1.1];p.fa=[2.2,2]}
  return p};
const CINE_ZP={ua:[1.55,1.35],fa:[1.7,1.45]};
function cineMan(c,x,y,act,t,o){
  let p=o.blend&&o.blend.k<1?lerpPose(cinePose(o.blend.act,t),cinePose(act,t),o.blend.k):cinePose(act,t);const s=o.s||1,L=1.55*s;
  if(o.zombie)p=Object.assign({},p,{lean:.16+.05*Math.sin(t*3),ua:CINE_ZP.ua.map((v,i)=>v+.12*Math.sin(t*4+i)),fa:CINE_ZP.fa.map((v,i)=>v+.12*Math.sin(t*4+i))});
  const ink='#15161a',skin=o.zombie?'#79a95a':ink,shirt=o.shirt||'#8a3b2e',pants=o.pants||'#33405a',dir=o.dir||1,dark=cineShade(o.shirtHex||'#8a3b2e',.68),sg=o.sig;
  if(!p.rot){c.save();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y+3,50*s,9*s,0,0,7);c.fill();c.restore()}
  c.save();c.translate(x+p.shake,y-p.bob);c.scale(dir,1);if(p.rot){c.translate(0,-20);c.rotate(p.rot)}c.scale(L,L);
  c.lineCap='round';c.lineJoin='round';
  const hip=[0,-108+p.hy],neck=[hip[0]+Math.sin(p.lean)*84,hip[1]-Math.cos(p.lean)*84],sh=[neck[0]-Math.sin(p.lean)*6,neck[1]+12];
  const hx=neck[0]+Math.sin(p.lean)*34,hy=neck[1]-32,R=35;let hand;
  // to lag: først en lys kant om hele figuren, så selve figuren
  for(const rim of[true,false]){
    const RC='#fff8e8',col=v=>rim?RC:v,w=v=>rim?v+8:v;
    const limb=(st,a1,l1,a2,l2,cl,lw)=>{c.strokeStyle=col(cl);c.lineWidth=w(lw);c.beginPath();c.moveTo(...st);const e=seg(c,...st,a1,l1),h=seg(c,...e,a2,l2);c.stroke();return h};
    const dot=(q,r,cl)=>{c.fillStyle=col(cl);c.beginPath();c.arc(q[0],q[1],rim?r+4:r,0,7);c.fill()};
    dot(limb(sh,p.ua[1],40,p.fa[1],38,dark,12),7,skin);
    for(const i of[1,0]){const f=limb(hip,p.th[i],54,p.sh[i],54,i?cineShade('#33405a',.72):pants,13);c.fillStyle=col(ink);c.beginPath();c.ellipse(f[0]+6,f[1]+1,rim?16:12,rim?10:6,0,0,7);c.fill()}
    if(sg&&sg.type==='pack'){c.fillStyle=col(sg.color);const g=rim?4:0;rr(c,neck[0]-46-g,neck[1]+4-g,32+g*2,64+g*2,10);c.fill()}
    c.strokeStyle=col(shirt);c.lineWidth=w(38);c.beginPath();c.moveTo(hip[0],hip[1]-6);c.lineTo(neck[0],neck[1]+14);c.stroke();
    if(!rim){c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=5;c.beginPath();c.moveTo(hip[0]+13,hip[1]-10);c.lineTo(neck[0]+13,neck[1]+14);c.stroke();
      c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=7;c.beginPath();c.moveTo(hip[0]-15,hip[1]-6);c.lineTo(neck[0]-15,neck[1]+14);c.stroke();
      if(sg&&sg.type==='jacket'&&!o.zombie){c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=2.5;c.beginPath();c.moveTo(hip[0]+4,hip[1]+8);c.lineTo(neck[0]+4,neck[1]+4);c.stroke()}
      if(sg&&sg.type==='pack'){c.strokeStyle=cineShade(sg.color,.75);c.lineWidth=5;c.beginPath();c.moveTo(neck[0]-10,neck[1]+2);c.quadraticCurveTo(neck[0]+8,neck[1]+20,neck[0]-8,neck[1]+52);c.stroke()}}
    dot([hx,hy],R,skin);
    if(!o.zombie){c.fillStyle=col(ink);c.beginPath();const g=rim?4:0;c.moveTo(hx-30-g,hy-14);c.quadraticCurveTo(hx-34-g,hy-46-g,hx-4,hy-R-9-g);c.quadraticCurveTo(hx+20+g,hy-R-10-g,hx+26+g,hy-24-g);c.closePath();c.fill();
      if(o.long){c.beginPath();c.moveTo(hx-6,hy-R-g);c.quadraticCurveTo(hx-R-22-g,hy-10,hx-R-12-g,hy+R+10+g);c.lineTo(hx-R+16+g,hy+R-2+g);c.closePath();c.fill()}}
    hand=limb(sh,p.ua[0],40,p.fa[0],38,shirt,12);dot(hand,7.5,skin);
  }
  if(!o.zombie){c.strokeStyle='rgba(255,226,180,.4)';c.lineWidth=3;c.beginPath();c.arc(hx,hy,R-3,-2.6,-1.4);c.stroke()}
  cineFace(c,hx,hy,act,t,o);
  if(o.mask){c.fillStyle='#bfe6f2';rr(c,hx-10,hy+3,42,22,7);c.fill()}
  if(sg&&!o.zombie){const cl=sg.color;c.fillStyle=cl;
    if(sg.type==='bandana'){c.beginPath();c.moveTo(neck[0]-22,neck[1]-1);c.quadraticCurveTo(neck[0],neck[1]+12,neck[0]+22,neck[1]-1);c.lineTo(neck[0]+18,neck[1]+15);c.quadraticCurveTo(neck[0],neck[1]+26,neck[0]-18,neck[1]+15);c.closePath();c.fill();
      c.strokeStyle=cl;c.lineWidth=11;c.beginPath();c.moveTo(neck[0]-16,neck[1]+7);c.quadraticCurveTo(neck[0]-32,neck[1]+8+Math.sin(t*5)*4,neck[0]-48,neck[1]+20+Math.sin(t*5+1)*6);c.stroke()}
    if(sg.type==='cap'){c.beginPath();c.ellipse(hx,hy-19,R+1,R-2,0,Math.PI,0);c.closePath();c.fill();rr(c,hx-R-9,hy-25,R*2+24,10,5);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(hx-R,hy-31,R*2,6)}
    if(sg.type==='glasses'){c.strokeStyle='#d9d4c8';c.lineWidth=3;c.beginPath();c.arc(hx+15,hy-4,11,0,7);c.moveTo(hx+8,hy-4);c.arc(hx-3,hy-4,11,0,7);c.stroke()}
  }
  // ting i hånden
  c.lineWidth=3;c.strokeStyle=ink;const [ax,ay]=hand;
  if(act==='eat'){c.fillStyle='#e0a458';rr(c,ax-10,ay-16,22,24,5);c.fill();c.stroke()}
  if(act==='drink'){c.fillStyle='#7cc8ff';rr(c,ax-9,ay-26,18,36,5);c.fill();c.stroke()}
  if(act==='carry'){c.fillStyle='#c9874a';rr(c,ax-10,ay-42,66,54,4);c.fill();c.stroke();c.beginPath();c.moveTo(ax-10,ay-20);c.lineTo(ax+56,ay-20);c.stroke()}
  if(o.hold==='phone'){c.fillStyle='#222';rr(c,ax-8,ay-20,16,28,3);c.fill();c.fillStyle='#bfe6ff';c.fillRect(ax-5,ay-16,10,19);glow(c,ax,ay-6,60,'rgba(170,220,255,1)',.5)}
  if(o.hold==='flashlight'){c.fillStyle='#ffc93c';rr(c,ax-4,ay-8,30,13,3);c.fill();c.stroke()}
  c.restore();
  return{hx:x+dir*(hx*L)*(p.rot?0:1),hy:y-p.bob+(p.rot?-40*s:hy*L)};
}

// ---------- hele scenen ----------
// forgrund, der dækker benene: instrumentbræt i bilen, ræling på redningsbåden
function cineFG(c,sc,t){
  const k=sc.night?.55:1,x0=CINE_LAND?-SW:0,w=CINE_LAND?SW*3:SW,b=(x,y,W,h,f,r)=>{c.fillStyle=cineShade(f,k);rr(c,x,y,W,h,r||4);c.fill()};
  if(sc.look==='incar'){b(x0-20,FLOOR-70,w+40,SH,'#2f3a4a',26);b(x0-20,FLOOR-70,w+40,16,'#4d5d73',8);b(410,FLOOR-36,190,74,'#151a22',10);c.fillStyle='#5fffa0';c.fillRect(428,FLOOR-20,70,11);c.fillStyle='#ff8a1c';c.fillRect(428,FLOOR+4,120,11);
    c.save();c.translate(230,FLOOR+20);c.scale(1,.62);c.rotate(Math.sin(t*1.1)*.12);c.strokeStyle='#12161d';c.lineWidth=26;c.beginPath();c.arc(0,0,105,0,7);c.stroke();c.lineWidth=20;c.beginPath();c.moveTo(-100,0);c.lineTo(100,0);c.moveTo(0,0);c.lineTo(0,100);c.stroke();c.fillStyle='#4d5d73';c.beginPath();c.arc(0,0,30,0,7);c.fill();c.restore()}
  if(sc.look==='lifeboat'){const y=FLOOR-14+Math.sin(t*1.3)*7;c.fillStyle=cineShade('#ff7a1a',k);c.beginPath();c.moveTo(-30,y);c.lineTo(SW+30,y);c.lineTo(SW-40,y+164);c.quadraticCurveTo(SW/2,y+204,40,y+164);c.fill();b(-20,y+34,SW+40,18,'#ffffff');c.strokeStyle=cineShade('#ffd23f',k);c.lineWidth=9;c.beginPath();for(let x=0;x<SW;x+=90){c.moveTo(x,y+62);c.quadraticCurveTo(x+45,y+108,x+90,y+62)}c.stroke()}
}
function cineScene(c,sc,t,o){
  sc=sc||{};o=o||{};
  const TH=cineTheme(sc),cam=cineClampCam(o.cam||{z:1.08,cx:SW/2,cy:SH/2-30}),sig=o.sig||sigOf(''),P=new Set(sc.props||[]);
  let m=o.man||cineManX(sc,t);
  // i bil og båd sidder man bag instrumentbræt og ræling
  const FY=FLOOR+(sc.look==='incar'?150:sc.look==='lifeboat'?70:0);if(sc.look==='incar'&&(sc.act==='sit'||sc.act==='sleep'))sc=Object.assign({},sc,{act:'stand'});
  c.save();cineApply(c,cam);
  if(CINE_LAND){ // spejlede kopier af baggrunden til venstre og højre
    for(const k of[-1,1]){c.save();c.beginPath();c.rect(k<0?-SW:SW,0,SW,SH);c.clip();c.translate(k<0?0:SW*2,0);c.scale(-1,1);cineBG(c,sc,TH,t);c.restore()}
    c.save();c.beginPath();c.rect(0,0,SW,SH);c.clip();cineBG(c,sc,TH,t);c.restore();
  } else cineBG(c,sc,TH,t);
  // ting, der ville hænge i luften udenfor, tegnes ikke her (de dukker op som klistermærker i stedet)
  const NO=OUTDOOR.has(sc.set)||sc.look==='incar'||sc.look==='lifeboat'?['lamp','window','clock','map','tally','shelf','radio','bed'].concat(sc.look==='incar'?['water','box','door','cans']:[]):['radio'];
  drawProps(c,Object.assign({},sc,{props:(sc.props||[]).filter(p=>!NO.includes(p))}),TH,t,m);
  cineGrade(c,sc);
  const others=(sc.others||[]).concat([...P].filter(x=>x==='zombie'||x==='person'||x==='dog')),seen=new Set();
  others.forEach(w=>{if(seen.has(w))return;seen.add(w);
    if(w==='dog')for(const d of sc.many&&!P.has('person')?[[-150,0],[250,-14],[330,8]]:[[-150,0]])dog(c,m.x+(m.dir>0?d[0]:-d[0]),FY+d[1]-(sc.look==='incar'?130:0),t+d[0],'#1a1b20');
    if(w==='zombie'){const k=(t*22)%60;
      if(!CINE_IN.has(sc.set)||sc.mood==='danger')for(const[zx,zs,q]of[[690,.74,.6],[640,.84,2.2]])cineMan(c,zx-k*.6,FY-(1-zs)*70,'walk',t*.45+q,{dir:-1,zombie:true,shirt:q>1?'#6b5b7a':'#7a5a45',shirtHex:q>1?'#6b5b7a':'#7a5a45',pants:'#3b3a35',s:zs,seed:q});
      cineMan(c,600-k,FY,'walk',t*.5,{dir:-1,zombie:true,shirt:'#5d6b86',shirtHex:'#5d6b86',pants:'#3b3a35',s:.98,seed:1.3})}
    if(w==='person'&&sc.many)for(const[px,pc,pl,q]of[[690,'#ff8a1c',1,.4],[455,'#2ea35a',0,1.7],[625,'#b388ff',0,3.1]])cineMan(c,m.x<360?px:SW-px,FY-24,sc.act==='cheer'?'cheer':sc.act==='panic'?'panic':'stand',t+q,{dir:m.x<360?-1:1,shirt:pc,shirtHex:pc,long:!!pl,mood:sc.mood,s:.84,seed:q});
    if(w==='person')cineMan(c,m.x<360?560:150,FY,sc.act==='cheer'?'cheer':sc.act==='panic'?'panic':sc.act==='sit'?'sit':'talk',t+1,{dir:m.x<360?-1:1,shirt:sc.who||'#3a86ff',shirtHex:sc.who||'#3a86ff',long:!!sc.long,mood:sc.mood,s:.96,seed:2.1});
  });
  if(P.has('flashlight')&&(sc.night||sc.set==='cave'||sc.set==='cellar')){c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(m.x,0,m.x+m.dir*500,0);g.addColorStop(0,'rgba(255,240,200,.6)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(m.x+m.dir*40,FLOOR-250);c.lineTo(m.x+m.dir*620,FLOOR-430);c.lineTo(m.x+m.dir*620,FLOOR-60);c.fill();c.restore()}
  const shirtHex=sig.type==='bandana'||sig.type==='pack'||sig.type==='cap'||sig.color==='#1b1b1b'?'#efe3cc':sig.color;
  const pb=o.prev;
  const head=cineMan(c,m.x,FY,ACTS.includes(sc.act)?sc.act:'stand',t,{blend:pb?{act:ACTS.includes(pb.act)?pb.act:'stand',k:pb.k}:null,dir:m.dir,shirt:shirtHex,shirtHex,mood:sc.mood,sig,mask:P.has('mask'),hold:P.has('phone')?'phone':P.has('flashlight')?'flashlight':null});
  cineFG(c,sc,t);
  c.restore();
  cineAtmos(c,sc,t,cam);
  if(sc.mood==='danger'){const k=.02+.12*Math.max(0,Math.sin(t*5));const g=c.createRadialGradient(VW()/2,VH()/2,VH()*.25,VW()/2,VH()/2,Math.max(VW(),VH())*.75);g.addColorStop(0,'rgba(150,0,0,0)');g.addColorStop(1,`rgba(150,10,0,${k+.2})`);c.fillStyle=g;c.fillRect(0,0,VW(),VH())}
  // hovedets skærmposition
  const ox=(sc.props||[]).some(p=>p==='person'||p==='zombie')?((P.has('zombie')?585:m.x<360?560:150)-cam.cx)*cam.z+VW()/2:null;
  return{ox,x:(head.hx-cam.cx)*cam.z+VW()/2,y:(head.hy-cam.cy)*cam.z+VH()/2,z:cam.z};
}

// ---------- indstillinger: bred / halvnær / nær, med langsom glidende bevægelse ----------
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
  if(type==='wide')cam={z:1.24+.08*drift,cx:mid+dir*(e-.5)*40,cy:FLOOR-245};
  else if(type==='medium')cam={z:fit+.09*drift,cx:mid+dir*(e-.5)*26,cy:FLOOR-255+(1.5-fit)*60};
  else cam={z:1.95+.14*drift,cx:m.x+m.dir*30+dir*(e-.5)*16,cy:FLOOR-308};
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
function cineGlowText(c,txt,x,y,col,blur){c.save();c.shadowColor='rgba(0,0,0,.75)';c.shadowBlur=18;c.shadowOffsetY=3;c.fillStyle='rgba(0,0,0,.55)';c.fillText(txt,x,y);c.shadowOffsetY=0;c.shadowColor=col;c.shadowBlur=blur;c.fillStyle=col;c.fillText(txt,x,y);c.shadowBlur=blur*.4;c.fillText(txt,x,y);c.shadowBlur=0;c.fillStyle='#fff6df';c.globalAlpha=.35;c.fillText(txt,x,y);c.restore()}
function cineDayOf(beats,i){for(let k=i;k>=0;k--)if(beats[k]&&beats[k].day)return beats[k].day;return null}
function cineOverlay(c,beats,tl,time,o,f,head){
  const b=f.b||{},T=tl[f.i],lt=f.lt,dw=(o.dayWord||'DAY').toUpperCase();
  const day=b.day||null,prevDay=f.i>0?cineDayOf(beats,f.i-1):null,newDay=f.i>0&&day&&String(day)!==String(prevDay);
  c.save();c.textAlign='center';c.textBaseline='alphabetic';
  // gyldent titelkort når en ny dag begynder
  let titleUntil=0;
  if(newDay){const a=Math.min(1,Math.max(0,(lt-.15)/.35))*(1-Math.min(1,Math.max(0,(lt-2.1)/.45)));titleUntil=2.6;
    if(a>0){c.save();c.globalAlpha=a;const y=(CINE_LAND?140:300)-(1-easeOut((lt-.15)/.8))*18;
      {const g=c.createLinearGradient(0,y-170,0,y+90);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,y-170,VW(),260)}
      c.font='800 '+(CINE_LAND?110:128)+'px '+CFONT;cineSpaced(c,10);cineGlowText(c,`${dw} ${day}`,VW()/2+5,y,CINE_GOLD,38);
      const w=Math.min(1,Math.max(0,(lt-.35)/.6)),uw=360*easeOut(w);c.shadowColor=CINE_GOLD;c.shadowBlur=18;c.fillStyle=CINE_GOLD;c.fillRect(VW()/2-uw/2,y+26,uw,5);
      c.restore()}}
  // nøgleord: skilt øverst (Shorts) eller lysende ved figuren (lange film)
  let kw=b.onscreen?String(b.onscreen).toUpperCase().trim():'';
  if(kw&&day&&kw.replace(/\s+/g,' ')===(dw+' '+day))kw='';
  if(kw&&o.cards!==false){const st=f.i===0?0:Math.max(.2,titleUntil),en=T.dur-.25,red=(b.scene&&b.scene.mood==='danger')||/!$/.test(kw);
    if(lt>=st&&lt<en+.15){const q=f.i===0?1:backOut((lt-st)/.24),out=Math.max(0,(lt-en)/.15);const mw=CINE_LAND?900:560;let fs=CINE_LAND?58:f.i===0?104:78;
      c.save();c.globalAlpha=Math.min(1,f.i===0?1:(lt-st)/.06)*(1-Math.min(1,out));c.font='900 '+fs+'px '+CFONT;cineSpaced(c,1);
      let ls=wrap(c,kw,mw-20);while(fs>44&&Math.max(...ls.map(l=>c.measureText(l).width))>mw){fs-=4;c.font='900 '+fs+'px '+CFONT;ls=wrap(c,kw,mw-20)}
      const w=Math.max(...ls.map(l=>c.measureText(l).width))+56,lh=fs*.96,h=ls.length*lh+30;
      c.translate(VW()/2,CINE_LAND?74:Math.max(150+h/2,235));c.rotate(-.025+Math.sin(time*1.7)*.006);const z=(.7+.3*q)*(1-out*.1);c.scale(z,z);
      c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=20;c.shadowOffsetY=8;c.fillStyle=red?'#e8362b':'#ffd23f';rr(c,-w/2,-h/2,w,h,14);c.fill();c.shadowColor='transparent';
      c.textBaseline='middle';c.fillStyle=red?'#ffffff':'#15161a';ls.forEach((l,k)=>c.fillText(l,0,-h/2+15+lh*(k+.54)));c.restore()}}
  // ting, der bliver nævnt, dukker op i samme øjeblik som ordet
  if(typeof tingIBeat==='function'&&f.words){
    const g=(T.ting||(T.ting=tingIBeat(b,f.words,T.dur))).find(x=>lt>=x.s&&lt<x.e);
    if(g){const gap=head.ox==null?0:Math.abs(head.ox-head.x),two=gap&&head.ox>40&&head.ox<VW()-40; // to i billedet: tingen svæver over og imellem dem
      const x=two?(head.x+head.ox)/2:CINE_LAND?head.x+(head.x<VW()/2+60?260:-260):head.x<VW()/2?Math.min(585,head.x+235):Math.max(135,head.x-235);
      tegnTing(c,g.k,x,CINE_LAND?Math.max(210,head.y):two?Math.max(400,head.y-40):Math.max(470,Math.min(640,head.y+40)),two?Math.max(105,Math.min(190,gap-185)):235,lt-g.s,g.e-lt)}
  }
  // undertekst: små versaler i mørk pille, 3-6 ord ad gangen
  if(o.subs!==false&&f.words&&f.words.length){
    const W=f.words,ch=[];let cur=[];
    for(let k=0;k<W.length;k++){if(cur.length&&(cur.length>=6||(cur.length>=3&&/[.!?,;:…]$/.test(W[k-1].w))||(/[.!?…]$/.test(W[k-1].w))))(ch.push(cur),cur=[]);cur.push(k)}
    if(cur.length)ch.push(cur);
    let wi=W.findIndex(x=>lt+.05<x.s);wi=wi<0?W.length-1:Math.max(0,wi-1);
    if(!CINE_LAND){ // store ord-for-ord-undertekster (2-3 ord), det aktive ord i guld
      const gs=[];let cu=[];for(let k=0;k<W.length;k++){cu.push(k);if(cu.length>=3||/[.!?,;:…]$/.test(W[k].w)||(cu.length>=2&&W[k].w.length>7)){gs.push(cu);cu=[]}}if(cu.length)gs.push(cu);
      const g=gs.find(x=>x.includes(wi))||gs[0],since=Math.max(0,lt-W[g[0]].s),pop=since<.1?1.18-since/.1*.18:1;
      c.save();c.translate(VW()/2,1010);c.scale(pop,pop);c.textAlign='center';c.textBaseline='middle';let fs=86;c.font='900 '+fs+'px '+CFONT;cineSpaced(c,1);
      const full=g.map(k=>W[k].w.toUpperCase()).join(' ');while(c.measureText(full).width>540&&fs>44){fs-=4;c.font='900 '+fs+'px '+CFONT}
      let x=-c.measureText(full).width/2;c.textAlign='left';c.lineJoin='round';
      g.forEach((k,j)=>{const w=W[k].w.toUpperCase()+(j<g.length-1?' ':''),ww=c.measureText(w).width,on=k===wi;
        c.lineWidth=fs*.22;c.strokeStyle='rgba(8,8,10,.95)';c.strokeText(w,x,0);c.fillStyle=on?CINE_GOLD:'#ffffff';c.fillText(w,x,0);x+=ww});
      c.restore();
    } else {
    const g=ch.find(x=>x.includes(wi))||ch[0],a=Math.min(1,Math.max(0,(lt-W[g[0]].s+.1)/.12));
    const txt=g.map(k=>W[k].w).join(' ').toUpperCase();
    c.save();c.globalAlpha=a;c.font='700 33px '+CFONT;cineSpaced(c,2.5);
    const ls=wrap(c,txt,CINE_LAND?900:560),w=Math.max(...ls.map(l=>c.measureText(l).width))+44,h=ls.length*40+22,y=CINE_LAND?VH()-62:1145;
    c.fillStyle='rgba(12,14,18,.62)';rr(c,VW()/2-w/2,y-h/2,w,h,14);c.fill();
    c.fillStyle='#f3efe6';ls.forEach((l,k)=>c.fillText(l,VW()/2,y-h/2+38+k*40));c.restore();
    }
  }
  // dagtæller øverst til venstre og kalender øverst til højre
  const curDay=cineDayOf(beats,f.i);
  if(curDay){let maxD=0;beats.forEach(x=>{const n=parseInt(x.day);if(n>maxD)maxD=n});const n=parseInt(curDay)||0;
    if(CINE_LAND){c.save();c.textAlign='left';c.font='800 30px '+CFONT;cineSpaced(c,4);c.globalAlpha=.95;
    cineGlowText(c,`${dw} ${curDay}`,40,82,CINE_GOLD,12);
    if(maxD>0&&n>0){c.fillStyle='rgba(255,255,255,.18)';c.fillRect(40,96,150,4);c.fillStyle=CINE_GOLD;c.fillRect(40,96,150*Math.min(1,n/maxD),4);
      c.font='600 18px '+CFONT;cineSpaced(c,3);c.fillStyle='rgba(240,236,226,.7)';c.fillText(`/ ${maxD}`,40,124)}
    c.restore()}
    // kalender der vender blad
    const fl=newDay?Math.min(1,lt/.45):1,x=VW()-122,y=46;
    c.save();c.fillStyle='rgba(0,0,0,.35)';rr(c,x+4,y+6,84,92,8);c.fill();
    c.fillStyle='#ece5d6';rr(c,x,y,84,92,8);c.fill();c.fillStyle='#b8402e';c.fillRect(x,y,84,22);
    c.fillStyle='#2a2a2a';c.font='800 48px '+CFONT;c.textAlign='center';cineSpaced(c,0);c.fillText(String(curDay),x+42,y+76);
    if(fl<1&&prevDay){c.save();c.translate(x,y+22);c.scale(1,1-easeOut(fl));c.fillStyle='#ddd5c3';c.fillRect(0,0,84,70);c.fillStyle='#2a2a2a';c.fillText(String(prevDay),42,54);c.restore()}
    c.restore()}
  if(o.bars){const n=beats.length,gp=n>30?3:6,w=(VW()-60-(n-1)*gp)/n;for(let k=0;k<n;k++){c.fillStyle='rgba(255,255,255,.25)';c.fillRect(30+k*(w+gp),20,w,4);c.fillStyle='#fff';c.fillRect(30+k*(w+gp),20,w*(k<f.i?1:k>f.i?0:f.pr),4)}}
  c.restore();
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
