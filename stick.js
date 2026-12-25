// Stickstudio tegnemotor: tegner stickman-scener på et 9:16 canvas (720x1280)
const SW=720,SH=1280,FLOOR=800;
const SETS=['bunker','cellar','supermarket','street','city','forest','island','beach','house','room','elevator','school','hospital','lab','ship','snow','desert','car','roof','cave'];
const ACTS=['walk','run','stand','sit','sleep','eat','drink','look','point','panic','hide','knock','carry','reach','fall','cheer','talk','defend','think','count'];
const PROPS=['door','shelf','cans','water','lamp','bed','window','radio','map','flashlight','backpack','dog','fire','phone','clock','rain','mask','box','tally','alarm','tent','zombie','person','tree'];
const OUTDOOR=new Set(['street','city','forest','island','beach','ship','snow','desert','car','roof']);

function themeOf(style){
  const base={mode:'normal',ink:'#141414',head:'#ffffff',wall:['#d3ccb9','#b7af9a'],floor:'#867e6c',sky:['#9fc2d6','#efe0bd'],skyN:['#131b2b','#2e2a45'],lw:7,acc:'#e3311b'};
  if(style==='pen')return{...base,mode:'pen',ink:'#1d2b5e'};
  if(style==='chalk')return{...base,mode:'chalk'};
  if(style==='dark')return{...base,mode:'dark',ink:'#ece6d8',head:'#121212',wall:['#2a2c31','#1a1b1f'],floor:'#101114',sky:['#28303d','#3b3540'],skyN:['#07090f','#171523']};
  if(style==='flat')return{...base,ink:'#1f2b33',wall:['#e7dcc3','#e7dcc3'],floor:'#9a8f76',lw:8};
  if(style==='cartoon')return{...base,ink:'#1a1a1a',head:'#ffe0bd',wall:['#ffd88a','#f2b45c'],floor:'#9c6b3c',sky:['#6ec3ff','#c9ecff'],lw:8};
  if(style==='anime')return{...base,ink:'#1b1b26',head:'#ffe6d2',wall:['#c9d6ea','#9fb2d2'],floor:'#5d6a86',sky:['#7fb6ff','#ffd1e0']};
  return base;
}
const SIGC=[[/r[øo]d|red|\brot\b|rojo|roja/i,'#e3311b'],[/bl[åa]|blue|blau|azul/i,'#2f6fd6'],[/gr[øo]n|green|gr[üu]n|verde/i,'#2e9a52'],[/gul|yellow|gelb|amarill/i,'#f2c218'],[/orange|naranja/i,'#ff8a1c'],[/lilla|purple|lila|morad/i,'#8a4fd6'],[/pink|rosa/i,'#ff5fa2'],[/sort|black|schwarz|negr/i,'#1b1b1b'],[/gr[åa]|gr[ae]y|grau|gris/i,'#8b95a3'],[/brun|brown|braun|marr[oó]n/i,'#8a5a33'],[/hvid|white|wei[ßs]|blanc/i,'#f4f4f4']];
function sigOf(txt){
  txt=String(txt||'');let color='#e3311b',type='bandana';
  for(const[r,c]of SIGC)if(r.test(txt)){color=c;break}
  if(/kasket|cap|hat|hue|m[üu]tze|gorra|sombrero/i.test(txt))type='cap';
  else if(/ryg|backpack|rucksack|mochila/i.test(txt))type='pack';
  else if(/brille|glasses|gafas/i.test(txt))type='glasses';
  else if(/jakke|jacket|jacke|chaqueta|hoodie|shirt|coat|vest|frakke|tr[øo]je/i.test(txt))type='jacket';
  else if(/halst|scarf|t[øo]rkl|schal|bufanda|pa[ñn]uelo|bandana/i.test(txt))type='bandana';
  return{color,type};
}

// ---------- hjælpere ----------
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
function lg(c,y0,y1,a,b){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function seed(n){let s=n*9301+49297;return()=>((s=(s*9301+49297)%233280)/233280)}

// ---------- baggrunde ----------
function sky(c,th,night){c.fillStyle=lg(c,0,FLOOR,...(night?th.skyN:th.sky));c.fillRect(0,0,SW,FLOOR)}
function wall(c,th,a,b){c.fillStyle=lg(c,0,FLOOR,a||th.wall[0],b||th.wall[1]);c.fillRect(0,0,SW,FLOOR)}
function floor(c,col){c.fillStyle=col;c.fillRect(0,FLOOR,SW,SH-FLOOR);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,FLOOR,SW,8)}
function drawBG(c,sc,th,t){
  const night=!!sc.night,set=SETS.includes(sc.set)?sc.set:'room',R=seed(SETS.indexOf(set)+3);
  c.lineWidth=3;
  switch(set){
  case'bunker':case'cellar':{
    wall(c,th,set==='cellar'?'#b8ab95':null,set==='cellar'?'#94866f':null);
    c.strokeStyle='rgba(0,0,0,.14)';
    for(let y=0;y<FLOOR;y+=set==='cellar'?60:110){c.beginPath();c.moveTo(0,y);c.lineTo(SW,y);c.stroke();
      const off=(y/(set==='cellar'?60:110))%2?0:(set==='cellar'?60:120);for(let x=off;x<SW;x+=set==='cellar'?120:240){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+(set==='cellar'?60:110));c.stroke()}}
    c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,0,SW,70);
    c.strokeStyle='#5c5a54';c.lineWidth=14;c.beginPath();c.moveTo(0,110);c.lineTo(SW,110);c.stroke();
    floor(c,th.floor);
    if(set==='cellar'){c.fillStyle=night?'#1d2438':'#9fc0d2';c.fillRect(420,150,180,70);c.strokeStyle=th.ink;c.lineWidth=6;c.strokeRect(420,150,180,70)}
    break}
  case'supermarket':{
    wall(c,th,'#eef0ea','#d8dcd3');
    for(let i=0;i<3;i++){const x=20+i*240;c.fillStyle='#c9ccc4';c.fillRect(x,200,210,FLOOR-200);
      for(let r=0;r<5;r++){const y=220+r*112;c.fillStyle='#8d9088';c.fillRect(x,y+80,210,10);
        for(let k=0;k<7;k++){c.fillStyle=['#e5573c','#f2c14b','#4f8fd6','#5bb37a','#f08bb0'][(k+r+i)%5];c.fillRect(x+8+k*29,y+30+(k%2)*10,24,50-(k%2)*10)}}}
    c.fillStyle='#fff';for(let i=0;i<3;i++){c.fillRect(60+i*230,60,160,16)}
    glow(c,360,80,520,'rgba(255,255,240,.9)',.25);
    floor(c,'#d9d6cc');c.strokeStyle='rgba(0,0,0,.08)';for(let x=0;x<SW;x+=80){c.beginPath();c.moveTo(x,FLOOR);c.lineTo(x-40,SH);c.stroke()}
    break}
  case'street':case'city':case'roof':{
    sky(c,th,night);
    const base=set==='roof'?FLOOR-80:FLOOR-40;
    for(let i=0;i<9;i++){const w=60+R()*70,h=200+R()*420,x=i*85-20;c.fillStyle=night?'#1c2230':'#7f8a96';if(i%2)c.fillStyle=night?'#252c3d':'#96a1ac';c.fillRect(x,base-h,w,h);
      c.fillStyle=night?'#ffd77a':'#dfe8ef';for(let wy=base-h+20;wy<base-20;wy+=40)for(let wx=x+10;wx<x+w-14;wx+=24)if(R()>(night?.55:.3))c.fillRect(wx,wy,12,18)}
    if(set==='roof'){floor(c,'#6b6b6b');c.fillStyle='#4a4a4a';c.fillRect(0,FLOOR-14,SW,14)}
    else{floor(c,'#55585c');c.fillStyle='#8a8d90';c.fillRect(0,FLOOR,SW,40);c.fillStyle='#e8e4d0';for(let x=-((t*60)%160);x<SW;x+=160)c.fillRect(x,FLOOR+150,80,12)}
    if(night)glow(c,600,140,120,'rgba(255,250,220,1)',.6);
    break}
  case'forest':{
    sky(c,th,night);
    for(let L=0;L<2;L++)for(let i=0;i<8;i++){const x=i*100-30+L*50,h=380+R()*240-L*60;c.fillStyle=L?(night?'#13261b':'#2f6b45'):(night?'#0d1a12':'#3f7f55');
      c.beginPath();c.moveTo(x,FLOOR-h);c.lineTo(x+80,FLOOR);c.lineTo(x-80,FLOOR);c.fill();c.fillStyle='#4a3424';c.fillRect(x-8,FLOOR-30,16,30)}
    floor(c,night?'#1d2a1c':'#5d7a3e');break}
  case'island':case'beach':{
    sky(c,th,night);c.fillStyle=night?'#0f2a44':'#2f8fc2';c.fillRect(0,FLOOR-200,SW,200);
    c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=4;for(let i=0;i<5;i++){const y=FLOOR-170+i*36;c.beginPath();for(let x=0;x<=SW;x+=20)c.lineTo(x,y+Math.sin(x/40+t*2+i)*5);c.stroke()}
    floor(c,'#e7cf94');
    c.strokeStyle='#6b4a2c';c.lineWidth=18;c.beginPath();c.moveTo(110,FLOOR+10);c.quadraticCurveTo(80,FLOOR-200,140,FLOOR-380);c.stroke();
    c.fillStyle='#2f8a4a';for(let k=0;k<5;k++){c.save();c.translate(140,FLOOR-380);c.rotate(-2.6+k*.9+Math.sin(t+k)*.05);c.beginPath();c.ellipse(70,0,80,18,0,0,7);c.fill();c.restore()}
    if(!night)glow(c,560,220,160,'rgba(255,240,180,1)',.7);break}
  case'elevator':{
    wall(c,th,'#c3c8cc','#9aa1a7');c.strokeStyle='rgba(0,0,0,.15)';for(let x=0;x<SW;x+=120){c.beginPath();c.moveTo(x,0);c.lineTo(x,FLOOR);c.stroke()}
    c.fillStyle='#8d949a';c.fillRect(180,220,360,FLOOR-220);c.fillStyle='#2a2d30';c.fillRect(357,220,6,FLOOR-220);
    c.fillStyle='#3a3d40';c.fillRect(600,420,70,180);for(let i=0;i<4;i++){c.fillStyle=i===1?'#ffcc33':'#ddd';c.beginPath();c.arc(635,450+i*40,10,0,7);c.fill()}
    c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,0,SW,60);floor(c,'#6d7175');break}
  case'school':{
    wall(c,th,'#e9dcc0','#d4c39e');c.fillStyle='#2e4a3b';c.fillRect(120,200,480,260);c.strokeStyle='#8b6a45';c.lineWidth=14;c.strokeRect(120,200,480,260);
    c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=4;c.beginPath();c.moveTo(160,260);c.lineTo(330,260);c.moveTo(160,310);c.lineTo(420,310);c.stroke();
    floor(c,'#a7865c');for(let i=0;i<2;i++){c.fillStyle='#8a6a44';c.fillRect(60+i*420,FLOOR-110,200,20);c.fillRect(70+i*420,FLOOR-90,14,90);c.fillRect(236+i*420,FLOOR-90,14,90)}break}
  case'hospital':case'lab':{
    wall(c,th,'#e8f0ee','#cfdcda');c.fillStyle='#a9c7c2';c.fillRect(0,FLOOR-180,SW,180);
    if(set==='hospital'){c.fillStyle='#e3311b';c.fillRect(320,180,80,24);c.fillRect(348,152,24,80)}
    else{c.fillStyle='#9fb3b0';c.fillRect(40,FLOOR-260,640,24);for(let i=0;i<5;i++){c.fillStyle=['#7fd1ae','#f2c14b','#8fb7ff','#ff9a8a','#c7a6ff'][i];c.beginPath();c.moveTo(80+i*120,FLOOR-262);c.lineTo(110+i*120,FLOOR-262);c.lineTo(125+i*120,FLOOR-330);c.lineTo(65+i*120,FLOOR-330);c.fill()}}
    floor(c,'#b9c4c2');break}
  case'ship':{
    sky(c,th,night);c.fillStyle=night?'#0c2238':'#2a7db0';c.fillRect(0,FLOOR-160,SW,160);
    floor(c,'#8a5d3b');c.strokeStyle='#5c3b22';c.lineWidth=10;c.beginPath();c.moveTo(0,FLOOR-80);c.lineTo(SW,FLOOR-80);for(let x=40;x<SW;x+=80){c.moveTo(x,FLOOR-80);c.lineTo(x,FLOOR)}c.stroke();
    c.lineWidth=16;c.beginPath();c.moveTo(560,FLOOR);c.lineTo(560,140);c.stroke();break}
  case'snow':{
    sky(c,th,night||true);c.fillStyle=lg(c,0,FLOOR,'#9aa6b4','#d6dde4');if(!night)c.fillRect(0,0,SW,FLOOR);
    // fjerne bjerge i to lag med snetoppe
    for(let L=0;L<2;L++){const by=FLOOR-(L?150:230),pk=[];c.fillStyle=night?(L?'#2a3348':'#222a3d'):(L?'#a9b6c6':'#bfcad7');c.beginPath();c.moveTo(-20,by+200);
      for(let x=-20;x<=SW+40;x+=90+R()*80){const h=(L?120:200)+R()*(L?140:220);pk.push([x,by-h]);c.lineTo(x,by-h);c.lineTo(x+50+R()*40,by-h*.45)}
      c.lineTo(SW+40,by+200);c.fill();c.fillStyle=night?'rgba(220,230,245,.35)':'#f4f7fa';pk.forEach(([x,y])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+30,y+48);c.lineTo(x+8,y+40);c.lineTo(x-12,y+54);c.lineTo(x-28,y+44);c.fill()})}
    c.fillStyle='#f2f5f8';c.beginPath();c.moveTo(0,FLOOR-80);c.quadraticCurveTo(240,FLOOR-200,480,FLOOR-90);c.quadraticCurveTo(620,FLOOR-40,SW,FLOOR-120);c.lineTo(SW,FLOOR);c.lineTo(0,FLOOR);c.fill();
    // snedækkede graner
    for(let i=0;i<7;i++){const x=R()*SW,h=110+R()*150,y=FLOOR-60-R()*60;c.fillStyle=night?'#1a2a2a':'#4b6b62';c.beginPath();c.moveTo(x,y-h);c.lineTo(x+h*.32,y);c.lineTo(x-h*.32,y);c.fill();
      c.fillStyle=night?'rgba(230,240,255,.5)':'#f4f8fb';for(let k=0;k<3;k++){const yy=y-h+h*(.18+k*.3);c.beginPath();c.moveTo(x,yy-14);c.lineTo(x+h*.1*(k+1),yy+8);c.lineTo(x-h*.1*(k+1),yy+8);c.fill()}}
    // lav tåge der driver
    {const g=c.createLinearGradient(0,FLOOR-160,0,FLOOR);g.addColorStop(0,'rgba(240,244,248,0)');g.addColorStop(1,'rgba(240,244,248,.55)');c.fillStyle=g;c.fillRect(0,FLOOR-160,SW,160)}
    floor(c,'#eef2f6');break}
  case'desert':{
    sky(c,th,night);if(!night)glow(c,520,260,200,'rgba(255,230,150,1)',.8);
    // klippeplateauer i det fjerne
    c.fillStyle=night?'#3a2a2a':'#c98d5a';for(let i=0;i<4;i++){const x=R()*SW,w=120+R()*160,h=90+R()*140,y=FLOOR-120;c.beginPath();c.moveTo(x-w/2-30,y);c.lineTo(x-w/2,y-h);c.lineTo(x+w/2,y-h);c.lineTo(x+w/2+30,y);c.fill();c.fillStyle='rgba(0,0,0,.08)';c.fillRect(x-w/2,y-h,w,14);c.fillStyle=night?'#3a2a2a':'#c98d5a'}
    c.fillStyle='#d9a75f';c.beginPath();c.moveTo(0,FLOOR-120);c.quadraticCurveTo(220,FLOOR-280,460,FLOOR-110);c.quadraticCurveTo(600,FLOOR-60,SW,FLOOR-160);c.lineTo(SW,FLOOR);c.lineTo(0,FLOOR);c.fill();
    // kaktusser
    for(let i=0;i<3;i++){const x=80+R()*(SW-160),h=90+R()*90,y=FLOOR-30-R()*40;c.strokeStyle=night?'#1d3324':'#3f7a4a';c.lineCap='round';c.lineWidth=22;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.stroke();
      c.lineWidth=14;c.beginPath();c.moveTo(x,y-h*.5);c.lineTo(x+28,y-h*.5);c.lineTo(x+28,y-h*.8);c.moveTo(x,y-h*.35);c.lineTo(x-26,y-h*.35);c.lineTo(x-26,y-h*.6);c.stroke();c.lineCap='butt'}
    floor(c,'#e2b872');break}
  case'car':{
    sky(c,th,night);floor(c,'#4d5054');c.fillStyle='#e8e4d0';for(let x=-((t*240)%160);x<SW;x+=160)c.fillRect(x,FLOOR+150,80,12);
    c.fillStyle='#2f6fd6';rr(c,380,FLOOR-170,320,120,30);c.fill();rr(c,440,FLOOR-250,200,100,30);c.fill();c.fillStyle=night?'#ffd77a':'#bfe0f5';c.fillRect(460,FLOOR-235,70,70);c.fillRect(545,FLOOR-235,75,70);
    c.fillStyle='#1b1b1b';for(const x of[450,630]){c.beginPath();c.arc(x,FLOOR-45,40,0,7);c.fill()}break}
  case'cave':{
    c.fillStyle=lg(c,0,FLOOR,'#3a332d','#241f1b');c.fillRect(0,0,SW,FLOOR);c.fillStyle='#4a4038';
    for(let i=0;i<12;i++){c.beginPath();c.ellipse(R()*SW,R()*FLOOR,60+R()*80,30+R()*50,0,0,7);c.fill()}
    floor(c,'#2a2420');break}
  default:{
    wall(c,th,'#e3d6bf','#cdbd9f');c.strokeStyle='rgba(0,0,0,.06)';c.lineWidth=18;for(let x=30;x<SW;x+=70){c.beginPath();c.moveTo(x,0);c.lineTo(x,FLOOR);c.stroke()}
    c.fillStyle='#fff';c.fillRect(0,FLOOR-40,SW,40);floor(c,'#9b7a55');c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=3;for(let y=FLOOR+60;y<SH;y+=70){c.beginPath();c.moveTo(0,y);c.lineTo(SW,y);c.stroke()}
  }}
  if(night&&!OUTDOOR.has(set)){c.fillStyle='rgba(10,14,30,.35)';c.fillRect(0,0,SW,SH)}
}

// ---------- rekvisitter ----------
function drawProps(c,sc,th,t,man){
  const P=new Set((sc.props||[]).filter(p=>PROPS.includes(p))),ink=th.ink,lw=th.lw;
  c.lineCap='round';c.lineJoin='round';
  const stroke=(w)=>{c.strokeStyle=ink;c.lineWidth=w||lw*.7;c.stroke()};
  if(P.has('lamp')||((sc.set==='bunker'||sc.set==='cellar')&&!OUTDOOR.has(sc.set))){
    const fl=sc.mood==='calm'?1:(Math.sin(t*23)>.92||Math.sin(t*7.3)>.97)?.35:1;
    glow(c,360,250,560,'rgba(255,226,160,1)',.55*fl);
    c.beginPath();c.moveTo(360,0);c.lineTo(360,215);stroke(5);
    c.fillStyle='#333';c.fillRect(340,210,40,14);c.beginPath();c.arc(360,240,17,0,7);c.fillStyle=fl>.5?'#fff3c8':'#8a8270';c.fill();stroke(4)}
  if(P.has('window')){c.fillStyle=sc.night?'#1a2338':'#a8d0e8';c.fillRect(440,300,200,170);c.beginPath();c.rect(440,300,200,170);c.moveTo(540,300);c.lineTo(540,470);c.moveTo(440,385);c.lineTo(640,385);stroke(8);
    if(sc.night){c.fillStyle='#fff8d0';c.beginPath();c.arc(600,335,14,0,7);c.fill()}}
  if(P.has('map')){c.save();c.translate(470,330);c.rotate(.04);c.fillStyle='#efe3c2';c.fillRect(0,0,170,120);c.strokeStyle='#7a6a4a';c.lineWidth=3;c.beginPath();c.moveTo(15,90);c.bezierCurveTo(50,40,90,100,150,30);c.stroke();
    c.strokeStyle=th.acc;c.lineWidth=6;c.beginPath();c.moveTo(120,40);c.lineTo(140,60);c.moveTo(140,40);c.lineTo(120,60);c.stroke();c.restore()}
  if(P.has('clock')){c.fillStyle='#fff';c.beginPath();c.arc(560,230,46,0,7);c.fill();stroke(6);c.beginPath();c.moveTo(560,230);c.lineTo(560+Math.sin(t*2)*34,230-Math.cos(t*2)*34);c.moveTo(560,230);c.lineTo(580,215);stroke(5)}
  if(P.has('tally')){const n=Math.min(25,+sc.day||7);c.strokeStyle=ink;c.lineWidth=5;
    for(let i=0;i<n;i++){const g=Math.floor(i/5),k=i%5,x=430+(g%3)*70,y=300+Math.floor(g/3)*70;c.beginPath();k<4?(c.moveTo(x+k*12,y),c.lineTo(x+k*12,y+46)):(c.moveTo(x-6,y+40),c.lineTo(x+48,y+6));c.stroke()}}
  if(P.has('shelf')||P.has('cans')){c.beginPath();c.moveTo(30,FLOOR-410);c.lineTo(250,FLOOR-410);c.moveTo(30,FLOOR-280);c.lineTo(250,FLOOR-280);c.moveTo(40,FLOOR-410);c.lineTo(40,FLOOR);c.moveTo(240,FLOOR-410);c.lineTo(240,FLOOR);stroke(lw*.9);
    const cols=['#d65a3a','#d65a3a','#5f8c6a','#e8e1cf','#7fa9c9','#d65a3a','#f2c14b'];
    for(let i=0;i<6;i++){c.fillStyle=cols[i];c.fillRect(52+i*31,FLOOR-454,26,44);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(52+i*31,FLOOR-454,26,44)}
    for(let i=0;i<4;i++){c.fillStyle=cols[(i+3)%7];c.fillRect(56+i*44,FLOOR-326,38,46);c.strokeRect(56+i*44,FLOOR-326,38,46)}}
  if(P.has('water')){for(let i=0;i<3;i++){c.fillStyle='rgba(120,180,230,.85)';rr(c,60+i*60,FLOOR-110,50,110,10);c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.fillStyle='#2f6fd6';c.fillRect(75+i*60,FLOOR-124,20,16)}}
  if(P.has('box')){c.fillStyle='#b88a55';for(const[x,y,w]of[[70,FLOOR-120,150],[90,FLOOR-220,110]]){c.fillRect(x,y,w,100);c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(x,y,w,100);c.beginPath();c.moveTo(x,y+30);c.lineTo(x+w,y+30);c.stroke()}}
  if(P.has('bed')){c.fillStyle='#7d8f9c';rr(c,30,FLOOR-90,270,60,10);c.fill();c.fillStyle='#eef';rr(c,40,FLOOR-118,80,34,12);c.fill();c.beginPath();c.moveTo(40,FLOOR-30);c.lineTo(40,FLOOR);c.moveTo(290,FLOOR-30);c.lineTo(290,FLOOR);stroke(8)}
  if(P.has('radio')){c.fillStyle='#4a4f45';rr(c,250,FLOOR-80,110,80,8);c.fill();c.beginPath();c.moveTo(340,FLOOR-80);c.lineTo(370,FLOOR-150);stroke(4);c.fillStyle='#ddd';c.beginPath();c.arc(285,FLOOR-40,18,0,7);c.fill();
    c.strokeStyle=th.acc;c.lineWidth=4;for(let i=0;i<3;i++){const r=20+((t*40+i*20)%60);c.globalAlpha=1-r/80;c.beginPath();c.arc(370,FLOOR-150,r,-1.2,.2);c.stroke()}c.globalAlpha=1}
  if(P.has('backpack')){c.fillStyle='#5e7a3a';rr(c,280,FLOOR-110,90,110,22);c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke()}
  if(P.has('tent')){c.fillStyle='#e07a3a';c.beginPath();c.moveTo(60,FLOOR);c.lineTo(190,FLOOR-230);c.lineTo(320,FLOOR);c.fill();c.fillStyle='#7a3a1a';c.beginPath();c.moveTo(160,FLOOR);c.lineTo(190,FLOOR-120);c.lineTo(220,FLOOR);c.fill()}
  if(P.has('tree')&&!['forest','island','beach'].includes(sc.set)){c.fillStyle='#5a3a22';c.fillRect(90,FLOOR-260,26,260);c.fillStyle='#3f7f55';c.beginPath();c.arc(103,FLOOR-300,110,0,7);c.fill()}
  if(P.has('fire')){const x=540,y=FLOOR;glow(c,x,y-60,300,'rgba(255,150,40,1)',.45+.1*Math.sin(t*13));
    c.strokeStyle='#5a3a22';c.lineWidth=12;c.beginPath();c.moveTo(x-50,y-6);c.lineTo(x+50,y-18);c.moveTo(x+50,y-6);c.lineTo(x-50,y-18);c.stroke();
    for(let i=0;i<3;i++){const h=90+Math.sin(t*9+i*2)*18;c.fillStyle=['#ff5a1f','#ffa21f','#ffe066'][i];c.beginPath();c.moveTo(x-40+i*12,y-12);c.quadraticCurveTo(x-10,y-h*(1-i*.25),x+Math.sin(t*6)*6,y-h*(1.05-i*.25));c.quadraticCurveTo(x+12,y-h*.5,x+40-i*12,y-12);c.fill()}}
  if(P.has('door')){const x=560,w=130,y=FLOOR-300;c.fillStyle=OUTDOOR.has(sc.set)?'#6b4a2c':'#59634f';rr(c,x,y,w,300,8);c.fill();c.strokeStyle=ink;c.lineWidth=lw;c.stroke();
    if(sc.set==='bunker'||sc.set==='cellar'){c.beginPath();c.arc(x+w/2,y+150,30,0,7);c.moveTo(x+w/2,y+120);c.lineTo(x+w/2,y+180);c.moveTo(x+w/2-30,y+150);c.lineTo(x+w/2+30,y+150);c.stroke()}
    else{c.fillStyle='#d9b45a';c.beginPath();c.arc(x+20,y+160,9,0,7);c.fill()}
    if(sc.act==='knock'||sc.mood==='danger'){const k=Math.max(0,Math.sin(t*14));c.save();c.translate(x+w/2,y+150);c.strokeStyle=ink;c.lineWidth=5;c.globalAlpha=k;for(const a of[-.6,0,.6]){c.beginPath();c.moveTo(Math.cos(a)*90+80,Math.sin(a)*90);c.lineTo(Math.cos(a)*120+80,Math.sin(a)*120);c.stroke()}c.restore()}}
  if(P.has('alarm')||(P.has('door')&&sc.mood==='danger')){const on=Math.sin(t*9)>0;c.fillStyle=on?'#ff3b1f':'#7a2010';c.beginPath();c.arc(625,FLOOR-330,16,0,7);c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke();if(on)glow(c,625,FLOOR-330,260,'rgba(255,40,20,1)',.35)}
  if(P.has('rain')){c.strokeStyle='rgba(200,220,255,.55)';c.lineWidth=3;const R=seed(7);for(let i=0;i<70;i++){const x=R()*SW,y=(R()*SH+t*900)%SH;c.beginPath();c.moveTo(x,y);c.lineTo(x-8,y+34);c.stroke()}}
  if(sc.set==='snow'){c.fillStyle='rgba(255,255,255,.9)';const R=seed(11);for(let i=0;i<60;i++){const x=(R()*SW+Math.sin(t+i)*20)%SW,y=(R()*SH+t*120)%SH;c.beginPath();c.arc(x,y,3+R()*3,0,7);c.fill()}}
}

// ---------- figurer ----------
function pose(act,t){
  const s=Math.sin,p={lean:0,hy:0,rot:0,th:[.11,-.11],sh:[.05,-.05],ua:[.15,-.15],fa:[.2,-.1],bob:0,shake:0};
  switch(act){
  case'walk':case'carry':{const ph=t*2*Math.PI*1.4;p.th=[.42*s(ph),-.42*s(ph)];p.sh=[p.th[0]-Math.max(0,s(ph))*.6,p.th[1]-Math.max(0,-s(ph))*.6];p.ua=[-.4*s(ph),.4*s(ph)];p.fa=[p.ua[0]+.3,p.ua[1]+.3];p.bob=Math.abs(s(ph))*6;
    if(act==='carry'){p.ua=[1.2,1.1];p.fa=[1.6,1.5]}break}
  case'run':{const ph=t*2*Math.PI*2.4;p.lean=.28;p.th=[.8*s(ph),-.8*s(ph)];p.sh=[p.th[0]-Math.max(0,s(ph))*1.4,p.th[1]-Math.max(0,-s(ph))*1.4];p.ua=[-.9*s(ph),.9*s(ph)];p.fa=[p.ua[0]+1.3,p.ua[1]+1.3];p.bob=Math.abs(s(ph))*14;break}
  case'sit':p.hy=56;p.th=[1.5,1.4];p.sh=[.25,.1];p.ua=[.5,.3];p.fa=[1.2,1.0];p.lean=-.05+.02*s(t*2);break;
  case'sleep':p.rot=-Math.PI/2;p.ua=[.2,.1];p.fa=[.3,.1];p.th=[.05,-.05];p.sh=[.05,-.05];break;
  case'eat':case'drink':{const k=.5+.5*s(t*4);p.ua=[1.35,.1];p.fa=[3.15+.15*k,.2];break} // hånden ved munden, ikke foran øjnene
  case'look':p.ua=[2.5,.1];p.fa=[4.1,.2];p.lean=.04*s(t*1.3);break;
  case'point':case'count':p.ua=[1.85+.05*s(t*3),.1];p.fa=[1.85+.05*s(t*3),.2];break;
  case'panic':{const k=s(t*26);p.ua=[2.7+.25*k,-2.7-.25*k];p.fa=[3.1+.3*k,-3.1-.3*k];p.bob=Math.abs(s(t*8))*16;p.shake=k*3;p.th=[.18,-.18];p.sh=[.18,-.18];break}
  case'hide':p.hy=80;p.lean=.55;p.th=[1.25,1.1];p.sh=[-.5,-.6];p.ua=[2.4,2.2];p.fa=[3.9,3.7];p.shake=s(t*30)*1.5;break;
  case'knock':{const k=s(t*14);p.ua=[1.5,.1];p.fa=[1.6+.5*Math.max(0,k),.2];break}
  case'reach':p.ua=[2.9,.2];p.fa=[3.0,.3];p.bob=Math.max(0,s(t*3))*10;break;
  case'fall':p.rot=.9;p.ua=[2.6,-2.4];p.fa=[3.0,-2.8];p.th=[.5,-.3];p.sh=[.2,-.5];break;
  case'cheer':{const k=Math.abs(s(t*6));p.ua=[2.6,-2.6];p.fa=[2.9,-2.9];p.bob=k*30;p.th=[.2-k*.3,-.2+k*.3];p.sh=[.2+k*.4,-.2-k*.4];break}
  case'talk':p.ua=[1.0+.25*s(t*5),.1];p.fa=[1.6+.4*s(t*5),.2];break;
  case'defend':p.th=[.35,-.35];p.sh=[.35,-.35];p.ua=[1.2,1.0];p.fa=[2.6,2.4];p.lean=.1;break;
  case'think':p.ua=[1.9,.1];p.fa=[3.9,.2];p.lean=.03*s(t*1.1);break;
  default:p.ua=[.15+.04*s(t*2),-.15-.04*s(t*2)];p.fa=[.2,-.1];p.bob=s(t*2)*2;
  }
  return p;
}
function lerpPose(a,b,k){const o={};for(const n in b){const x=a[n],y=b[n];o[n]=Array.isArray(y)?[x[0]+(y[0]-x[0])*k,x[1]+(y[1]-x[1])*k]:x+(y-x)*k}return o}
function seg(c,x,y,a,l){const nx=x+Math.sin(a)*l,ny=y+Math.cos(a)*l;c.lineTo(nx,ny);return[nx,ny]}
function stick(c,x,y,sc,act,t,o){
  // o: {ink,head,sig:{color,type},dir,zombie,mask,lw,hold}
  const p=o.blend&&o.blend.k<1?lerpPose(pose(o.blend.act,t),pose(act,t),o.blend.k):pose(act,t),L=1.55;
  c.save();c.translate(x+p.shake,y-p.bob);c.scale(o.dir||1,1);
  if(p.rot){c.translate(0,-20);c.rotate(p.rot);}
  c.scale(L*sc,L*sc);
  c.strokeStyle=o.ink;c.lineWidth=o.lw||5.5;c.lineCap='round';c.lineJoin='round';
  const hip=[0,-110+p.hy],neck=[hip[0]+Math.sin(p.lean)*90,hip[1]-Math.cos(p.lean)*90];
  // ben
  for(const i of[0,1]){c.beginPath();c.moveTo(...hip);const k=seg(c,...hip,p.th[i],56);seg(c,...k,p.sh[i],56);c.stroke()}
  // krop
  c.beginPath();c.moveTo(...hip);c.lineTo(...neck);c.stroke();
  if(o.sig&&o.sig.type==='pack'){c.fillStyle=o.sig.color;rr(c,neck[0]-34,neck[1]+8,24,52,8);c.fill();c.stroke()}
  if(o.sig&&o.sig.type==='jacket'){c.save();c.strokeStyle=o.sig.color;c.lineWidth=14;c.beginPath();c.moveTo(neck[0],neck[1]+6);c.lineTo(hip[0]+(neck[0]-hip[0])*.35,hip[1]+(neck[1]-hip[1])*.35);c.stroke();c.restore()}
  // arme
  const sh=[neck[0]+Math.sin(p.lean)*-8,neck[1]+10];
  let hand=null;
  for(const i of[0,1]){c.beginPath();c.moveTo(...sh);const e=seg(c,...sh,p.ua[i],44);const h=seg(c,...e,p.fa[i],44);c.stroke();if(i===0)hand=h}
  if(o.zombie){c.beginPath();c.moveTo(...sh);seg(c,...seg(c,...sh,1.55,44),1.6,44);c.stroke()}
  // hoved
  const hx=neck[0]+Math.sin(p.lean)*30,hy=neck[1]-30;
  c.beginPath();c.arc(hx,hy,24,0,7);c.fillStyle=o.zombie?'#b9d4a3':o.head;c.fill();c.lineWidth=(o.lw||5.5)*.85;c.stroke();
  c.fillStyle=o.head==='#121212'?'#fff':o.ink;
  const eye=act==='sleep'||((t+(o.zombie?1.3:0))%3.7)<.13?'line':'dot';
  if(eye==='dot'){c.beginPath();c.arc(hx+9,hy-3,3.4,0,7);c.arc(hx-2,hy-3,3.4,0,7);c.fill()}
  else{c.beginPath();c.moveTo(hx+4,hy-2);c.lineTo(hx+13,hy-2);c.moveTo(hx-6,hy-2);c.lineTo(hx+1,hy-2);c.lineWidth=3;c.stroke()}
  if(act==='panic'||act==='hide'||o.zombie){c.beginPath();c.ellipse(hx+5,hy+10,5,7,0,0,7);c.fillStyle=o.ink;c.fill()}
  if(o.mask){c.fillStyle='#bfe3f2';rr(c,hx-6,hy+2,26,16,5);c.fill();c.lineWidth=2.5;c.stroke()}
  const sg=o.sig;
  if(sg&&!o.zombie){c.lineWidth=2.5;c.fillStyle=sg.color;
    if(sg.type==='bandana'){c.beginPath();c.moveTo(neck[0]-15,neck[1]-6);c.quadraticCurveTo(neck[0],neck[1]+4,neck[0]+15,neck[1]-6);c.lineTo(neck[0]+12,neck[1]+3);c.quadraticCurveTo(neck[0],neck[1]+12,neck[0]-12,neck[1]+3);c.closePath();c.fill();c.stroke();
      c.strokeStyle=sg.color;c.lineWidth=5;c.beginPath();c.moveTo(neck[0]-12,neck[1]);c.lineTo(neck[0]-26,neck[1]+8+Math.sin(t*6)*3);c.stroke()}
    if(sg.type==='cap'){c.beginPath();c.arc(hx,hy-4,25,Math.PI,0);c.closePath();c.fill();c.stroke();c.fillRect(hx,hy-8,34,7);c.strokeRect(hx,hy-8,34,7)}
    if(sg.type==='glasses'){c.strokeStyle=sg.color==='#f4f4f4'?o.ink:sg.color;c.lineWidth=3;c.beginPath();c.arc(hx+10,hy-3,7,0,7);c.moveTo(hx+3,hy-3);c.arc(hx-3,hy-3,6,0,7);c.stroke()}
    if(sg.type==='jacket'||sg.type==='pack'){c.beginPath();c.moveTo(neck[0]-13,neck[1]-4);c.quadraticCurveTo(neck[0],neck[1]+6,neck[0]+13,neck[1]-4);c.lineTo(neck[0]+10,neck[1]+3);c.quadraticCurveTo(neck[0],neck[1]+10,neck[0]-10,neck[1]+3);c.fill()}
  }
  // ting i hånden
  if(hand){c.lineWidth=2.5;c.strokeStyle=o.ink;
    if(act==='eat'){c.fillStyle='#d65a3a';c.fillRect(hand[0]-8,hand[1]-12,16,22);c.strokeRect(hand[0]-8,hand[1]-12,16,22)}
    if(act==='drink'){c.fillStyle='rgba(120,180,230,.95)';c.fillRect(hand[0]-7,hand[1]-20,14,30);c.strokeRect(hand[0]-7,hand[1]-20,14,30)}
    if(act==='carry'){c.fillStyle='#b88a55';c.fillRect(hand[0]-6,hand[1]-34,60,46);c.strokeRect(hand[0]-6,hand[1]-34,60,46)}
    if(o.hold==='phone'){c.fillStyle='#222';c.fillRect(hand[0]-6,hand[1]-14,12,22);glow(c,hand[0],hand[1]-4,40,'rgba(170,220,255,1)',.6)}
    if(o.hold==='flashlight'){c.fillStyle='#444';c.fillRect(hand[0]-4,hand[1]-6,22,10)}
  }
  c.restore();
  return hand?{x:x+(o.dir||1)*hand[0]*L*sc,y:y-p.bob+hand[1]*L*sc}:null;
}
function dog(c,x,y,t,ink){
  const k=Math.sin(t*10);c.save();c.translate(x,y);c.strokeStyle=ink;c.lineWidth=6;c.lineCap='round';c.fillStyle='#c8955a';
  c.beginPath();c.ellipse(0,-46,46,20,0,0,7);c.fill();c.stroke();
  for(const[dx,a]of[[-30,.3*k],[-18,-.3*k],[20,-.3*k],[32,.3*k]]){c.beginPath();c.moveTo(dx,-36);c.lineTo(dx+Math.sin(a)*12,0);c.stroke()}
  c.beginPath();c.arc(52,-70,18,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(-44,-54);c.lineTo(-64,-80+Math.sin(t*16)*8);c.stroke();
  c.fillStyle=ink;c.beginPath();c.arc(58,-74,3,0,7);c.fill();c.restore();
}

// ---------- hele scenen ----------
function manX(sc,t){
  const a=sc.act;
  if(a==='walk'||a==='run'||a==='carry'){const sp=a==='run'?.9:.45,ph=Math.sin(t*sp);return{x:360+ph*200,dir:Math.cos(t*sp)>=0?1:-1}}
  if(a==='knock')return{x:470,dir:1};
  if(a==='count'||(a==='point'&&(sc.props||[]).includes('shelf')))return{x:350,dir:-1};
  if(a==='sleep')return{x:260,dir:1};
  return{x:330,dir:1};
}
function drawScene(c,sc,t,o){
  sc=sc||{};o=o||{};
  if(o.style==='cine'&&typeof cineScene==='function'){cineScene(c,sc,t,o);cineFinish(c,t);return}
  const th=themeOf(o.style),sig=o.sig||sigOf('');
  c.save();
  const cam=sc.cam==='close'?1.55:1;let m=manX(sc,t);
  const pb=o.prev&&o.prev.k<1&&o.prev.sc&&(o.prev.sc.set||'')===(sc.set||'')?o.prev:null;
  if(pb){const a=manX(pb.sc,t),k=pb.k;m={x:a.x+(m.x-a.x)*k,dir:k<.5?a.dir:m.dir}}
  if(cam>1){const fx=Math.max(SW/2/cam,Math.min(SW-SW/2/cam,m.x)), fy=FLOOR-210;c.translate(SW/2,SH*.48);c.scale(cam,cam);c.translate(-fx,-fy)}
  drawBG(c,sc,th,t);
  drawProps(c,sc,th,t,m);
  const P=new Set(sc.props||[]);
  const others=(sc.others||[]).concat([...P].filter(x=>x==='zombie'||x==='person'||x==='dog'));
  const seen=new Set();
  others.forEach((w,i)=>{if(seen.has(w))return;seen.add(w);
    if(w==='dog')dog(c,m.x+(m.dir>0?-150:150),FLOOR,t,th.ink);
    if(w==='zombie'){const zx=SW-80-((t*25)%120);stick(c,zx,FLOOR,1,'walk',t*.5,{ink:th.ink,head:th.head,dir:-1,zombie:true,lw:th.lw*.8})}
    if(w==='person'){stick(c,m.x<360?560:150,FLOOR,.95,'talk',t+1,{ink:th.ink,head:th.head,dir:m.x<360?-1:1,sig:{color:'#2f6fd6',type:'cap'},lw:th.lw*.8})}
  });
  const night=!!sc.night;
  if(P.has('flashlight')&&(night||sc.set==='cave'||sc.set==='cellar')){c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(m.x,0,m.x+m.dir*500,0);g.addColorStop(0,'rgba(255,245,200,.7)');g.addColorStop(1,'rgba(255,245,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(m.x+m.dir*40,FLOOR-250);c.lineTo(m.x+m.dir*620,FLOOR-430);c.lineTo(m.x+m.dir*620,FLOOR-60);c.fill();c.restore()}
  stick(c,m.x,FLOOR,1,ACTS.includes(sc.act)?sc.act:'stand',t,{blend:pb?{act:ACTS.includes(pb.sc.act)?pb.sc.act:'stand',k:pb.k}:null,ink:th.ink,head:th.head,sig,dir:m.dir,mask:P.has('mask'),lw:th.lw*.8,hold:P.has('phone')?'phone':P.has('flashlight')?'flashlight':null});
  c.restore();
  // stemning
  if(sc.mood==='danger'){const k=.18+.12*Math.max(0,Math.sin(t*6));const g=c.createRadialGradient(SW/2,SH/2,SH*.25,SW/2,SH/2,SH*.75);g.addColorStop(0,'rgba(200,0,0,0)');g.addColorStop(1,`rgba(200,10,0,${k+.25})`);c.fillStyle=g;c.fillRect(0,0,SW,SH)}
  const v=c.createRadialGradient(SW/2,SH*.45,SH*.3,SW/2,SH*.45,SH*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${sc.mood==='calm'?.35:.6})`);c.fillStyle=v;c.fillRect(0,0,SW,SH);
  if(th.mode==='pen'||th.mode==='chalk')stylize(c,th);
}
let _tmp=null;
function stylize(c,th){
  try{
    if(!_tmp){_tmp=document.createElement('canvas');_tmp.width=SW;_tmp.height=SH}
    const x=_tmp.getContext('2d');x.clearRect(0,0,SW,SH);x.drawImage(c.canvas,0,0,SW,SH);
    c.save();c.setTransform(1,0,0,1,0,0);c.scale(c.canvas.width/SW,c.canvas.height/SH);
    if(th.mode==='pen'){c.fillStyle='#fbf8ee';c.fillRect(0,0,SW,SH);c.strokeStyle='rgba(80,120,200,.25)';c.lineWidth=2;for(let y=60;y<SH;y+=44){c.beginPath();c.moveTo(0,y);c.lineTo(SW,y);c.stroke()}
      c.strokeStyle='rgba(220,60,60,.35)';c.beginPath();c.moveTo(70,0);c.lineTo(70,SH);c.stroke();
      c.globalCompositeOperation='multiply';c.filter='grayscale(1) contrast(1.6) brightness(1.25)';c.drawImage(_tmp,0,0,SW,SH)}
    else{c.fillStyle='#24392e';c.fillRect(0,0,SW,SH);c.globalCompositeOperation='screen';c.filter='grayscale(1) invert(1) contrast(1.5) brightness(.85)';c.drawImage(_tmp,0,0,SW,SH)}
    c.restore();c.filter='none';c.globalCompositeOperation='source-over';
  }catch(e){}
}

function wrap(c,txt,max){const w=String(txt).split(/\s+/),lines=[];let l='';for(const x of w){const tst=l?l+' '+x:x;if(c.measureText(tst).width>max&&l){lines.push(l);l=x}else l=tst}if(l)lines.push(l);return lines}
// ---------- tidslinje ----------
const WPS=2.75;
function timeline(beats){let s=0;return beats.map(b=>{const n=String(b.say||'').trim().split(/\s+/).filter(Boolean).length,d=Math.min(16,Math.max(1.6,n/WPS));const r={start:s,dur:d};s+=d;return r})}
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x), easeOut=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
const backOut=x=>{x=Math.max(0,Math.min(1,x));const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
// ordenes tider: vægtet efter bogstaver, ekstra pause ved komma og punktum
function wordTimes(say,from,to){
  const w=String(say||'').split(/\s+/).filter(Boolean);if(!w.length)return[];
  const wt=w.map(x=>x.replace(/[^\p{L}\p{N}]/gu,'').length+2+(/[,;:]$/.test(x)?3:/[.!?…]$/.test(x)?5:0));
  const sum=wt.reduce((a,b)=>a+b,0);let s=from;
  return w.map((x,i)=>{const d=(to-from)*wt[i]/sum,r={w:x,s,e:s+d*(/[,.!?;:…]$/.test(x)?.75:.95)};s+=d;return r});
}
function frameAt(beats,tl,time){
  const total=tl.length?tl[tl.length-1].start+tl[tl.length-1].dur:0;time=Math.max(0,Math.min(time,total-.001));
  let i=tl.findIndex(x=>time<x.start+x.dur);if(i<0)i=tl.length-1;
  const b=beats[i]||{},lt=time-(tl[i]?.start||0),pr=tl[i]?lt/tl[i].dur:0;
  const T=tl[i]||{dur:1};if(!T.words)T.words=wordTimes(b.say,T.dur*.04,T.dur*.96);
  let wi=T.words.findIndex(x=>lt<x.s);wi=wi<0?T.words.length-1:Math.max(0,wi-1);
  const sub=T.words.length?T.words.map(x=>x.w).join(' '):'';
  return{i,lt,pr,b,sub,total,words:T.words,wi};
}
const TR=.32;
function camFor(i,lt,dur,b,time){
  const pr=dur?lt/dur:0,dir=i%2?1:-1,e=ease(pr);
  let z=1.05+(dir>0?e:1-e)*.07,px=dir*(e-.5)*26,py=0;
  z+=.07*Math.pow(Math.max(0,1-lt/.35),2);           // lille "punch" ved hvert klip
  if(i===0)z+=.16*Math.pow(Math.max(0,1-lt/.6),2);    // stærk start på hooket
  const m=b&&b.scene&&b.scene.mood;
  const sh=m==='danger'?7:m==='tense'?2.2:0;
  if(sh){px+=(Math.sin(time*23.1)*.6+Math.sin(time*37.7)*.4)*sh;py+=(Math.sin(time*19.3)*.6+Math.cos(time*41.9)*.4)*sh}
  return{z,px,py};
}
function sceneOf(b){const sc=Object.assign({},(b&&b.scene)||{});if(b&&b.day&&!sc.day)sc.day=b.day;return sc}
function shot(c,beats,tl,i,time,o,extra){
  const b=beats[i]||{},T=tl[i]||{start:0,dur:1},lt=time-T.start,cm=camFor(i,lt,T.dur,b,time);
  const prev=i>0?{sc:sceneOf(beats[i-1]),k:easeOut(lt/.55)}:null;
  c.save();c.translate(SW/2+cm.px,SH*.45+cm.py);c.scale(cm.z,cm.z);c.translate(-SW/2,-SH*.45);
  if(extra)extra(c);
  drawScene(c,sceneOf(b),time,Object.assign({},o,{prev}));
  c.restore();
}
function paint(c,beats,tl,time,o){
  if(o&&o.style==='cine'&&typeof cinePaint==='function')return cinePaint(c,beats,tl,time,o);
  const f=frameAt(beats,tl,time);
  c.save();c.scale(c.canvas.width/SW,c.canvas.height/SH);
  const i=f.i,b=f.b,pb=beats[i-1],cut=i>0&&f.lt<TR&&pb&&((pb.scene||{}).set||'')!==((b.scene||{}).set||'');
  if(cut){
    const q=ease(f.lt/TR),pt=tl[i-1].start+tl[i-1].dur-.001,kind=(b.scene&&b.scene.mood==='danger')?2:i%2;
    if(kind===0){ // whip-pan
      c.save();c.translate(-q*SW,0);shot(c,beats,tl,i-1,pt,o);c.restore();
      c.save();c.translate((1-q)*SW,0);shot(c,beats,tl,i,time,o);c.restore();
      c.save();c.globalAlpha=Math.sin(q*Math.PI)*.55;c.fillStyle='#fff';const R=seed(i);for(let k=0;k<26;k++){c.fillRect(0,R()*SH,SW,1+R()*5)}c.restore();
    }else{ // zoom gennem / blitz
      shot(c,beats,tl,i,time,o,cc=>{const z=1.25-.25*q;cc.translate(SW/2,SH*.45);cc.scale(z,z);cc.translate(-SW/2,-SH*.45)});
      c.save();c.globalAlpha=1-q;shot(c,beats,tl,i-1,pt,o,cc=>{const z=1+q*.5;cc.translate(SW/2,SH*.45);cc.scale(z,z);cc.translate(-SW/2,-SH*.45)});c.restore();
      const fl=Math.max(0,1-Math.abs(q-.45)/.35);if(fl>0){c.save();c.globalAlpha=fl*(kind===2?.85:.5);c.fillStyle=kind===2?'#ffe6e0':'#fff';c.fillRect(0,0,SW,SH);c.restore()}
    }
  }else shot(c,beats,tl,i,time,o);
  overlay(c,{f,o,beats,tl,time});
  c.restore();
  return f;
}
// ---------- tekst ovenpå (animeret) ----------
const FONT='"Sofia Sans Condensed","Arial Narrow",sans-serif';
function overlay(c,a){
  if(a.big){c.save();c.textAlign='center';c.lineJoin='round';c.font='800 110px '+FONT;const ls=wrap(c,String(a.big).toUpperCase(),640);c.lineWidth=16;c.strokeStyle='#000';ls.forEach((l,i)=>{const y=360+i*110;c.strokeText(l,SW/2,y);c.fillStyle=i===ls.length-1?'#ffdd33':'#fff';c.fillText(l,SW/2,y)});c.restore();return}
  const{f,o,beats,tl}=a;if(!f||!f.b)return;
  c.save();c.textAlign='center';c.lineJoin='round';
  // tekstkort: hopper ind og glider væk
  let card=o.cards!==false&&f.b.onscreen?String(f.b.onscreen).toUpperCase():null;if(card&&f.b.day&&card.replace(/\s+/g,' ').trim()===((o.dayWord||'DAY')+' '+f.b.day).toUpperCase())card=null;
  if(card){const T=tl[f.i],inn=backOut(f.lt/.28),out=ease((f.lt-T.dur*.72)/.25),al=Math.min(1,f.lt/.08)*(1-out);
    if(al>0){c.save();c.globalAlpha=al;c.font='800 56px '+FONT;const ls=wrap(c,card,560),h=ls.length*60+30,y=200,wmax=Math.max(...ls.map(l=>c.measureText(l).width))+48;
      c.translate(SW/2,y+h/2);c.scale(.6+.4*inn,.6+.4*inn);c.translate(0,-out*40);c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=24;c.shadowOffsetY=8;
      c.fillStyle='#fff';rr(c,-wmax/2,-h/2,wmax,h,16);c.fill();c.shadowColor='transparent';
      c.fillStyle='#111';ls.forEach((l,k)=>c.fillText(l,0,-h/2+64+k*60));c.restore()}}
  // undertekster: 1-3 ord ad gangen, det ord der siges lige nu lyser gult
  if(o.subs!==false&&f.words.length){
    c.font='800 76px '+FONT;const W=f.words,ch=[];let curc=[];
    for(let k=0;k<W.length;k++){const tst=curc.concat(W[k].w).join(' ');if(curc.length&&(curc.length>=3||c.measureText(tst).width>580||/[.!?,]$/.test(W[k-1].w))){ch.push(curc);curc=[]}curc.push(k)}
    if(curc.length)ch.push(curc);
    const pre=f.lt+.04;let wi=W.findIndex(x=>pre<x.s);wi=wi<0?W.length-1:Math.max(0,wi-1);
    const ci=ch.findIndex(g=>g.includes(wi)),g=ch[ci]||ch[0],cs=W[g[0]].s,pop=backOut((f.lt-cs+.04)/.16);
    const words=g.map(k=>W[k].w),full=words.join(' '),tw=c.measureText(full).width,sp=c.measureText(' ').width+16;
    c.save();c.translate(SW/2,1000);const sc=.82+.18*pop;c.scale(sc,sc);c.textAlign='left';let x=-tw/2;
    c.lineWidth=13;c.strokeStyle='#000';
    words.forEach((w,k)=>{const on=g[k]===wi&&pre>=W[g[k]].s-.02,ww=c.measureText(w).width;
      c.save();if(on){c.translate(x+ww/2,0);c.scale(1.1,1.1);c.translate(-(x+ww/2),0)}
      c.strokeText(w,x,0);c.fillStyle=on?'#ffe14d':'#fff';c.fillText(w,x,0);c.restore();x+=ww+sp});
    c.restore();
  }
  // dag-skilt glider ind når dagen skifter
  if(f.b.day){const d=(o.dayWord||'DAY')+' '+f.b.day,pd=f.i>0&&beats[f.i-1]&&beats[f.i-1].day===f.b.day,k=pd?1:easeOut(f.lt/.35);
    c.textAlign='left';c.font='800 42px '+FONT;const w=c.measureText(d).width+30;c.save();c.translate(-(1-k)*(w+60),0);
    c.fillStyle='#ff4a1c';c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=14;rr(c,36,116,w,62,12);c.fill();c.shadowColor='transparent';c.fillStyle='#fff';c.fillText(d,51,162);c.restore()}
  if(o.bars){const n=beats.length,g=n>30?3:8,w=(SW-60-(n-1)*g)/n;for(let k=0;k<n;k++){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(30+k*(w+g),40,w,6);c.fillStyle='#fff';c.fillRect(30+k*(w+g),40,w*(k<f.i?1:k>f.i?0:f.pr),6)}}
  c.restore();
}
