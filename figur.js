// Stickminds tegneseriestil: figurer med hvidt hoved, tyk sort streg, hår og rigtigt tøj, og steder tegnet med tynd streg
// i rolige, mørke farver. Bruges af cine.js (cineScene kalder cineMan og stedTegn).
const INK='#14151b';
const HAAR=['#6b4028','#2a2024','#b9783a','#8a3f2a','#4a3a34'];

// ---------- ansigt ----------
function cineFace(c,hx,hy,act,t,o){
  const z=o.zombie,mood=o.mood,scared=act==='panic'||act==='hide'||act==='fall'||(mood==='danger'&&act!=='cheer'),happy=act==='cheer'||(mood==='calm'&&(act==='talk'||act==='stand'||act==='eat'||act==='drink')),think=act==='think',worry=!happy&&!scared;
  const blink=act==='sleep'||(!scared&&((t+.5+(o.seed||0))%3.6)<.12),x0=hx+7,L=(w,...p)=>{c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);p.length>4?c.quadraticCurveTo(p[2],p[3],p[4],p[5]):c.lineTo(p[2],p[3]);c.stroke()};
  c.strokeStyle=INK;c.fillStyle=INK;c.lineCap='round';c.lineJoin='round';
  if(blink){L(3.4,x0-18,hy-2,x0-6,hy-2);L(3.4,x0+8,hy-2,x0+20,hy-2)}
  else for(const q of[-12,14]){const jx=scared?Math.sin(t*17)*.7:Math.sin(t*.9+(o.seed||0))*1.4;c.fillStyle=INK;c.beginPath();c.ellipse(x0+q+jx,hy-3,scared?5.6:5,scared?8:z?4:6.6,0,0,7);c.fill();c.fillStyle=z?'#d8dcc0':'#fff';c.beginPath();c.arc(x0+q+jx+1.6,hy-6,1.9,0,7);c.fill()}
  if(z){c.fillStyle=o.skin;c.fillRect(x0-20,hy-12,18,8);c.fillRect(x0+6,hy-12,18,8);L(3,x0-20,hy-4,x0-4,hy-4);L(3,x0+6,hy-4,x0+22,hy-4);L(2,x0-18,hy+7,x0-6,hy+8);L(2,x0+8,hy+8,x0+20,hy+7)}
  else if(scared){L(4.6,x0-22,hy-15,x0-8,hy-23);L(4.6,x0+24,hy-15,x0+10,hy-23)}
  else if(think){L(4.6,x0-22,hy-16,x0-5,hy-17);L(4.6,x0+7,hy-23,x0+15,hy-28,x0+24,hy-22)}
  else if(mood==='tense'){L(5,x0-22,hy-19,x0-5,hy-13);L(5,x0+24,hy-19,x0+7,hy-13)}
  else{L(4.4,x0-21,hy-18,x0-13,hy-22,x0-5,hy-18);L(4.4,x0+7,hy-18,x0+15,hy-22,x0+23,hy-18)}
  if(z){c.fillStyle='#2a2f28';c.beginPath();c.ellipse(x0+1,hy+17,6,3+2.4*Math.abs(Math.sin(t*3)),0,0,7);c.fill()}
  else if(act==='talk'){c.fillStyle='#3a1a1e';c.beginPath();c.ellipse(x0+1,hy+16,8,2+6*Math.abs(Math.sin(t*11)),0,0,7);c.fill();c.lineWidth=2.6;c.stroke()}
  else if(scared){c.fillStyle='#fff';c.lineWidth=3;rr(c,x0-14,hy+10,30,12+Math.sin(t*12)*1.5,5);c.fill();c.stroke();c.lineWidth=1.8;c.beginPath();for(const q of[-6,1,8]){c.moveTo(x0+q,hy+10);c.lineTo(x0+q,hy+21)}c.moveTo(x0-13,hy+16);c.lineTo(x0+15,hy+16);c.stroke()}
  else if(happy)L(3.6,x0-11,hy+11,x0+1,hy+22,x0+13,hy+11);
  else if(worry&&act!=='sleep')L(3.6,x0-9,hy+18,x0+1,hy+11,x0+11,hy+17);
  if(scared&&!z){c.fillStyle='#a9d8f2';c.strokeStyle='#5f8fb0';c.lineWidth=1.6;const k=(t*1.1)%1;c.globalAlpha=1-k;c.beginPath();c.ellipse(hx-27,hy-12+k*26,3.4,6,0,0,7);c.fill();c.stroke();c.globalAlpha=1}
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
const CINE_ZP={ua:[.12,-.1],fa:[.2,.02]};

// ---------- hår og hovedbeklædning ----------
function haarBag(c,hx,hy,R,o,line){ // bag hovedet
  c.fillStyle=line?INK:o.hair;const g=line?4:0;
  if(o.style==='long'){for(const q of[-1,1])for(let k=0;k<5;k++){c.beginPath();c.ellipse(hx+q*(R+2+k*1.2),hy+6+k*15,10+g-k*.7,10+g,q*.5,0,7);c.fill()}if(!line){c.fillStyle='#d8433a';for(const q of[-1,1])c.fillRect(hx+q*(R+7)-7,hy+70,14,6)}}
  else if(o.style==='spike'){c.beginPath();for(let k=0;k<9;k++){const a=2.5+k*.52,x=hx+Math.cos(a)*(R-2),y=hy+Math.sin(a)*(R-2);c.moveTo(x+Math.cos(a+1.4)*9,y+Math.sin(a+1.4)*9);c.lineTo(hx+Math.cos(a-.12)*(R+13+(k%3)*4+g),hy+Math.sin(a-.12)*(R+13+(k%3)*4+g));c.lineTo(x-Math.cos(a+1.4)*9,y-Math.sin(a+1.4)*9)}c.fill();if(line){c.strokeStyle=INK;c.lineWidth=7;c.stroke()}}
  else if(o.style==='bun'){c.beginPath();c.arc(hx-4,hy-R-12,15+g,0,7);c.fill()}
}
function haarFor(c,hx,hy,R,o){ // pandehår oven på hovedet
  c.fillStyle=o.hair;c.strokeStyle=INK;c.lineWidth=3.4;c.beginPath();
  if(o.style==='bald'){c.lineWidth=2.4;c.moveTo(hx-8,hy-R+2);c.quadraticCurveTo(hx-2,hy-R-12,hx+8,hy-R-6);c.stroke();return}
  if(o.style==='long'||o.style==='bun'){c.moveTo(hx-R-1,hy+4);c.quadraticCurveTo(hx-R-5,hy-R-9,hx,hy-R-7);c.quadraticCurveTo(hx+R+6,hy-R-7,hx+R+1,hy+3);c.quadraticCurveTo(hx+R-7,hy-16,hx+3,hy-R+7);c.quadraticCurveTo(hx-R+8,hy-17,hx-R-1,hy+4)}
  else{c.moveTo(hx-R-2,hy-3);c.quadraticCurveTo(hx-R-7,hy-R-10,hx-2,hy-R-9);c.quadraticCurveTo(hx+R+8,hy-R-9,hx+R+1,hy-7);for(let k=0;k<5;k++){const x=hx+R-2-k*15;c.lineTo(x-6,hy-R+(k%2?17:9));c.lineTo(x-13,hy-R+(k%2?6:19))}c.lineTo(hx-R+4,hy-10)}
  c.closePath();c.fill();c.stroke();
  c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=2;c.beginPath();for(const q of[-16,-4,9]){c.moveTo(hx+q,hy-R-4);c.quadraticCurveTo(hx+q-3,hy-R+2,hx+q-5,hy-R+8)}c.stroke();
}
function hue(c,hx,hy,R,cl){ // strikhue med ribkant
  c.strokeStyle=INK;c.lineWidth=4;c.fillStyle=cl;c.beginPath();c.moveTo(hx-R-1,hy-15);c.quadraticCurveTo(hx-R+1,hy-R-21,hx,hy-R-21);c.quadraticCurveTo(hx+R-1,hy-R-21,hx+R+1,hy-15);c.closePath();c.fill();c.stroke();
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2.2;c.beginPath();for(const q of[-20,-7,7,20]){c.moveTo(hx+q*.6,hy-R-19);c.quadraticCurveTo(hx+q*1.1,hy-R-4,hx+q*1.15,hy-20)}c.stroke();
  c.fillStyle=cl;c.strokeStyle=INK;c.lineWidth=4;rr(c,hx-R-6,hy-26,R*2+12,16,6);c.fill();c.fillStyle='rgba(255,255,255,.16)';c.fill();c.stroke();c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;c.beginPath();for(let q=-R;q<=R;q+=8){c.moveTo(hx+q,hy-23);c.lineTo(hx+q,hy-13)}c.stroke();
}

// ---------- hele figuren ----------
function cineMan(c,x,y,act,t,o){
  let p=o.blend&&o.blend.k<1?lerpPose(cinePose(o.blend.act,t),cinePose(act,t),o.blend.k):cinePose(act,t);const s=o.s||1,L=1.55*s;
  if(o.zombie)p=Object.assign({},p,{lean:.06+.05*Math.sin(t*2),ua:CINE_ZP.ua.map((v,i)=>v+.08*Math.sin(t*3+i)),fa:CINE_ZP.fa.map((v,i)=>v+.08*Math.sin(t*3+i))});
  const sd=Math.round((o.seed||0)*10),z=o.zombie,skin=z?'#a3ab90':'#fbfaf4',hand0=z?skin:'#fbfaf4',shirt=o.shirtHex||o.shirt||'#b5533c',pants=z?'#5f6168':o.pants||'#3f5478',dir=o.dir||1,dark=cineShade(shirt,.74),sg=o.sig;
  const h={skin,hair:z?'#4b4a45':sg?HAAR[1]:HAAR[sd%5],style:o.long?'long':z?['bald','spike','bun'][sd%3]:sg||!sd?'spike':['bun','spike','bald'][sd%3]};
  if(!p.rot){c.save();c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(x,y+3,56*s,9*s,0,0,7);c.fill();c.restore()}
  c.save();c.translate(x+p.shake,y-p.bob);c.scale(dir,1);if(p.rot){c.translate(0,-20);c.rotate(p.rot)}c.scale(L,L);
  c.lineCap='round';c.lineJoin='round';
  const hip=[0,-108+p.hy],neck=[hip[0]+Math.sin(p.lean)*74,hip[1]-Math.cos(p.lean)*74],sh=[neck[0]-Math.sin(p.lean)*8,neck[1]+16];
  const hx=neck[0]+Math.sin(p.lean)*38,hy=neck[1]-36,R=41;let hand;
  // arme og ben: sort streg yderst, farve indeni. En svag lys kant gør, at sorte streger kan ses om natten
  const limb=(st,a1,l1,a2,l2,c1,c2,w)=>{const e=[st[0]+Math.sin(a1)*l1,st[1]+Math.cos(a1)*l1],f=[e[0]+Math.sin(a2)*l2,e[1]+Math.cos(a2)*l2];
    const go=(cl,lw,a,b)=>{c.strokeStyle=cl;c.lineWidth=lw;c.beginPath();c.moveTo(...st);if(a)c.lineTo(...e);if(b)c.lineTo(...f);c.stroke()};
    go('rgba(215,222,238,.5)',w+9,1,1);go(INK,w+6,1,1);if(c2){go(c2,w,1,1)}if(c1){c.strokeStyle=c1;c.lineWidth=w;c.beginPath();c.moveTo(...st);c.lineTo(st[0]+(e[0]-st[0])*(c2?1:.62),st[1]+(e[1]-st[1])*(c2?1:.62));c.stroke()}return f};
  const haand=(q,a)=>{c.fillStyle=hand0;c.strokeStyle=INK;c.lineWidth=3.6;c.beginPath();c.arc(q[0],q[1],8.6,0,7);c.fill();c.stroke();c.lineWidth=2.4;c.beginPath();c.moveTo(q[0]+3,q[1]+1);c.lineTo(q[0]+8,q[1]+5);c.stroke()};
  haand(limb(sh,p.ua[1],38,p.fa[1],36,dark,z?skin:null,z?7:6));
  for(const i of[1,0]){const pc=i?cineShade(pants,.72):pants,f=limb(hip,p.th[i],54,p.sh[i],50,pc,pc,12);c.fillStyle='#f4f1ea';c.strokeStyle=INK;c.lineWidth=3.6;c.beginPath();c.moveTo(f[0]-9,f[1]+6);c.lineTo(f[0]-8,f[1]-5);c.quadraticCurveTo(f[0]+6,f[1]-7,f[0]+19,f[1]+1);c.quadraticCurveTo(f[0]+22,f[1]+6,f[0]+17,f[1]+6);c.closePath();c.fill();c.stroke()}
  if(sg&&sg.type==='pack'){c.fillStyle=sg.color;c.strokeStyle=INK;c.lineWidth=4;rr(c,neck[0]-48,neck[1]+6,34,64,11);c.fill();c.stroke()}
  // trøje
  c.save();c.translate(hip[0],hip[1]);c.rotate(p.lean);const H=78,trunk=()=>{c.beginPath();c.moveTo(-22,8);c.lineTo(-24,-H+26);c.quadraticCurveTo(-23,-H+4,-8,-H+2);c.lineTo(9,-H+2);c.quadraticCurveTo(24,-H+4,24,-H+26);c.lineTo(22,8);c.quadraticCurveTo(0,13,-22,8);c.closePath()};
  trunk();c.strokeStyle='rgba(215,222,238,.5)';c.lineWidth=11;c.stroke();c.fillStyle=shirt;c.fill();c.save();c.clip();c.fillStyle='rgba(0,0,0,.2)';c.fillRect(-30,-H,15,H+20);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(12,-H,8,H+20);
  if(z&&sd%2){c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=2;c.beginPath();for(let q=-24;q<26;q+=9){c.moveTo(q,-H);c.lineTo(q,12)}for(let q=-H;q<12;q+=10){c.moveTo(-26,q);c.lineTo(26,q)}c.stroke()}
  c.restore();c.strokeStyle=INK;c.lineWidth=4.4;trunk();c.stroke();
  c.lineWidth=2.4;c.strokeStyle='rgba(0,0,0,.5)';c.beginPath();if(sg&&sg.type==='jacket'||z){c.moveTo(4,-H+6);c.lineTo(3,10)}else{c.moveTo(-12,-6);c.lineTo(-8,-26);c.lineTo(14,-26);c.lineTo(18,-6);c.moveTo(-20,2);c.lineTo(20,2)}c.stroke();
  if(!z&&!(sg&&sg.type==='jacket')){c.strokeStyle='#f4f1ea';c.lineWidth=2.6;c.beginPath();c.moveTo(-1,-H+13);c.lineTo(-3,-H+30);c.moveTo(10,-H+13);c.lineTo(11,-H+29);c.stroke()}
  if(sg&&sg.type==='pack'){c.strokeStyle=INK;c.lineWidth=10;c.beginPath();c.moveTo(-12,-H+4);c.quadraticCurveTo(4,-H+26,-14,-22);c.stroke();c.strokeStyle=cineShade(sg.color,.85);c.lineWidth=5;c.stroke()}
  c.restore();
  // hoved
  haarBag(c,hx,hy,R,h,true);haarBag(c,hx,hy,R,h,false);
  c.beginPath();c.arc(hx,hy,R+3.5,0,7);c.fillStyle='rgba(215,222,238,.5)';if(h.style==='bald')c.fill();c.beginPath();c.arc(hx,hy,R,0,7);c.fillStyle=skin;c.fill();c.save();c.clip();c.fillStyle='rgba(70,80,120,.13)';c.beginPath();c.arc(hx-13,hy+13,R+4,0,7);c.arc(hx+9,hy-7,R+3,0,7,true);c.fill('evenodd');c.restore();c.beginPath();c.arc(hx,hy,R,0,7);c.strokeStyle=INK;c.lineWidth=5.2;c.stroke();
  if(!(sg&&sg.type==='cap')||z)haarFor(c,hx,hy,R,h);
  cineFace(c,hx,hy,act,t,Object.assign({skin},o));
  if(o.mask){c.fillStyle='#c9dde2';c.strokeStyle=INK;c.lineWidth=3;rr(c,hx-12,hy+6,44,24,8);c.fill();c.stroke()}
  if(sg&&!z){const cl=sg.color;
    if(sg.type==='bandana'){const w=Math.sin(t*5)*4;c.fillStyle=cl;c.strokeStyle=INK;c.lineWidth=3.6;c.beginPath();c.moveTo(neck[0]-14,neck[1]+8);c.quadraticCurveTo(neck[0]-34,neck[1]+4+w,neck[0]-54,neck[1]+16+w);c.lineTo(neck[0]-48,neck[1]+30+w);c.quadraticCurveTo(neck[0]-30,neck[1]+18+w,neck[0]-12,neck[1]+20);c.closePath();c.fill();c.stroke();rr(c,neck[0]-24,neck[1],48,17,8);c.fill();c.stroke()}
    if(sg.type==='cap')hue(c,hx,hy,R,cl);
    if(sg.type==='glasses'){c.strokeStyle=INK;c.lineWidth=3.4;c.beginPath();c.arc(hx+21,hy-3,12,0,7);c.moveTo(hx+9,hy-3);c.arc(hx-5,hy-3,12,0,7);c.stroke()}
  }
  hand=limb(sh,p.ua[0],38,p.fa[0],36,shirt,z?skin:null,z?7:6);
  // ting i hånden
  c.lineWidth=3.6;c.strokeStyle=INK;const [ax,ay]=hand;
  if(act==='eat'){c.fillStyle='#c99a5f';rr(c,ax-10,ay-16,22,24,5);c.fill();c.stroke()}
  if(act==='drink'){c.fillStyle='#9cc3dc';rr(c,ax-9,ay-26,18,36,5);c.fill();c.stroke()}
  if(act==='carry'){c.fillStyle='#a9784c';rr(c,ax-10,ay-42,66,54,4);c.fill();c.stroke();c.beginPath();c.moveTo(ax-10,ay-20);c.lineTo(ax+56,ay-20);c.stroke()}
  if(o.hold==='phone'){c.fillStyle='#22252e';rr(c,ax-9,ay-24,18,32,4);c.fill();c.stroke();c.fillStyle='#bfe0f5';c.fillRect(ax-5,ay-19,10,21);glow(c,ax,ay-6,60,'rgba(170,220,255,1)',.45)}
  if(o.hold==='flashlight'){c.fillStyle='#d9a93c';rr(c,ax-4,ay-8,32,14,3);c.fill();c.stroke()}
  haand(hand);
  c.restore();
  return{hx:x+dir*(hx*L)*(p.rot?0:1),hy:y-p.bob+(p.rot?-40*s:hy*L)};
}

// ---------- steder med streg ----------
// Tegnes i fulde, rolige farver; cineGrade gør dem kolde om natten. Returnerer false, hvis stedet ikke findes her.
const STEDER=new Set(['street','city','house','room','forest','school','hospital','roof']);
function stedTegn(c,sc,th,t){
  if(sc.look||!STEDER.has(sc.set))return false;
  const n=!!sc.night,R=seed(17),lit='#ffd98a',st=(w=3)=>{c.strokeStyle='#1d1f29';c.lineWidth=w;c.stroke()};
  const bx=(x,y,w,h,f,r=2,lw=3)=>{rr(c,x,y,w,h,r);c.fillStyle=f;c.fill();if(lw)st(lw)},pl=(P,f,lw=3)=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill();if(lw)st(lw)};
  const ln=(a,l=2)=>{c.strokeStyle='rgba(20,22,32,.32)';c.lineWidth=l;c.beginPath();a.forEach(([x,y,X,Y])=>{c.moveTo(x,y);c.lineTo(X,Y)});c.stroke()};
  const himmel=()=>{c.fillStyle=n?lg(c,0,FLOOR,'#1b2440','#46557f'):lg(c,0,FLOOR,sc.mood==='danger'?'#8a5a66':sc.mood==='tense'?'#8f8fae':'#7fa9c8',sc.mood==='danger'?'#e0a07a':'#efd9bf');c.fillRect(0,0,SW,FLOOR);if(n){c.fillStyle='#fff';for(let i=0;i<44;i++){c.globalAlpha=.25+.5*Math.abs(Math.sin(t*.7+i));c.beginPath();c.arc(R()*SW,R()*430,1+R()*1.6,0,7);c.fill()}c.globalAlpha=1}
    c.fillStyle=n?'rgba(120,135,180,.22)':'rgba(255,255,255,.5)';for(const[x0,y,s]of[[60,170,1.3],[390,90,1],[620,260,1.1]]){const x=(x0+t*5)%(SW+300)-150;for(const[dx,dy,r]of[[-60,8,26],[-20,-6,38],[28,-10,42],[70,6,28]]){c.beginPath();c.ellipse(x+dx*s,y+dy*s,r*s*1.3,r*s*.6,0,0,7);c.fill()}}};
  const krone=(x,y,r,cs)=>{c.beginPath();for(let k=0;k<=26;k++){const a=k/26*6.283,q=r*(1+.13*Math.sin(k*2.6)+.06*Math.sin(k*5.1));c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.86)}c.closePath();c.fillStyle=cs[0];c.fill();st(3.4);const Q=seed(Math.round(x+y)+3);for(let k=0;k<r*.8;k++){const a=Q()*6.283,d=Math.sqrt(Q())*r*.86,lx=x+Math.cos(a)*d,ly=y+Math.sin(a)*d*.84;c.fillStyle=cs[1+(k%(cs.length-1))];c.beginPath();c.ellipse(lx,ly,7,4.6,Q()*3,0,7);c.fill()}};
  const trae=(x,y,h,r,cs)=>{const b=n?'#3a2f35':'#6b4c3a';pl([[x-13,y],[x-7,y-h],[x+7,y-h],[x+13,y]],b);c.strokeStyle=b;c.lineWidth=9;c.beginPath();c.moveTo(x,y-h*.7);c.lineTo(x+r*.6,y-h-r*.3);c.moveTo(x,y-h*.6);c.lineTo(x-r*.6,y-h-r*.2);c.stroke();krone(x+Math.sin(t*.8+x)*2,y-h-r*.4,r,cs)};
  const LV=n?['#2d4038','#39523f','#24352f','#456048']:['#6f8f58','#86a566','#5b7a4a','#9db673'],EF=n?['#6b4030','#8a5236','#54302a','#a0683c']:['#c9773c','#e09a4a','#a8552f','#d9b05a'];
  const rude=(x,y,w,h,on)=>{bx(x-7,y-7,w+14,h+14,n?'#8f9ab8':'#efe9dc');rr(c,x,y,w,h,1);c.fillStyle=on?lg(c,y,y+h,'#ffe9a8','#f2ab4e'):n?'#26304c':'#a9c6d4';c.fill();st(2.6);c.strokeStyle=n?'#8f9ab8':'#efe9dc';c.lineWidth=5;c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.moveTo(x,y+h/2);c.lineTo(x+w,y+h/2);c.stroke();bx(x-11,y+h+7,w+22,9,n?'#7d88a8':'#ddd4c2');if(on&&n)glow(c,x+w/2,y+h/2,w*1.5,'rgba(255,190,90,1)',.3)};
  const lygte=(x,h)=>{bx(x-4,FLOOR-h,8,h,'#2b2f3b',2);bx(x-12,FLOOR-16,24,16,'#2b2f3b');pl([[x-17,FLOOR-h],[x+17,FLOOR-h],[x+12,FLOOR-h-40],[x-12,FLOOR-h-40]],n?lit:'#f4efdf');pl([[x-19,FLOOR-h-40],[x+19,FLOOR-h-40],[x,FLOOR-h-60]],'#2b2f3b');if(n){glow(c,x,FLOOR-h-20,190,'rgba(255,195,100,1)',.6);glow(c,x,FLOOR+20,170,'rgba(255,180,90,1)',.3)}};
  const mur=(x,y,w,h,f,g)=>{bx(x,y,w,h,f);const a=[];for(let q=y+14;q<y+h;q+=14)a.push([x,q,x+w,q]);for(let i=0;i<w*h/900;i++){const q=y+Math.floor(R()*h/14)*14,X=x+R()*(w-24);a.push([X,q,X,q+14])}ln(a,g||1.4)};
  const vaeg=(a,b,panel,gulv)=>{c.fillStyle=lg(c,0,FLOOR,a,b);c.fillRect(0,0,SW,FLOOR);const k=[];for(let x=30;x<SW;x+=60)k.push([x,60,x,FLOOR-150]);ln(k,1.2);bx(-10,-10,SW+20,62,panel);bx(-10,FLOOR-150,SW+20,150,panel);bx(-10,FLOOR-160,SW+20,16,panel);for(let x=14;x<SW;x+=116)bx(x,FLOOR-128,92,92,panel,2,2.2);
    c.fillStyle=lg(c,FLOOR,SH,gulv,cineShade(gulv,.72));c.fillRect(0,FLOOR,SW,SH-FLOOR);const g=[];for(let y=FLOOR,d=26;y<SH;y+=d,d*=1.16)g.push([0,y,SW,y]);for(let i=0;i<40;i++){const y=FLOOR+R()*460;g.push([R()*SW,y,R()*SW,y+1])}for(let i=-6;i<13;i++)g.push([SW/2+(i-3)*76,FLOOR,SW/2+(i-3)*190,SH]);ln(g,1.7);bx(-10,FLOOR-26,SW+20,26,panel)};
  const vindue=(x,y,w,h,g)=>{bx(x-16,y-16,w+32,h+32,'#efe6d3');c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=n?lg(c,y,y+h,'#1f2b50','#52659a'):lg(c,y,y+h,'#8fb6cf','#ecdcc4');c.fillRect(x,y,w,h);c.fillStyle=n?'#26324f':'#8d9f78';c.beginPath();c.moveTo(x,y+h);for(let q=0;q<=w;q+=12)c.lineTo(x+q,y+h*.68+Math.sin(q*.05)*12);c.lineTo(x+w,y+h);c.fill();if(n){c.fillStyle='#f6f0d6';c.beginPath();c.arc(x+w*.72,y+h*.25,15,0,7);c.fill()}c.restore();rr(c,x,y,w,h,1);st(3);c.strokeStyle='#efe6d3';c.lineWidth=10;c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.moveTo(x,y+h/2);c.lineTo(x+w,y+h/2);c.stroke();bx(x-26,y+h+16,w+52,15,'#e3d8c0');
    if(g)for(const q of[0,1]){const X=q?x+w-18:x-34;c.beginPath();c.moveTo(X,y-30);c.lineTo(X+52,y-30);c.quadraticCurveTo(X+(q?26:26),y+h*.6,X+(q?52:18),y+h+34);c.lineTo(X+(q?22:-4),y+h+34);c.quadraticCurveTo(X+6,y+h*.4,X,y-30);c.fillStyle=g;c.fill();st(3);ln([[X+14,y-26,X+12,y+h*.8],[X+30,y-26,X+24,y+h*.7]],2)}bx(x-48,y-38,w+96,10,'#6b4a36',5)};
  const lampe=x=>{c.strokeStyle='#1d1f29';c.lineWidth=4;c.beginPath();c.moveTo(x,50);c.lineTo(x,150);c.stroke();pl([[x-16,150],[x+16,150],[x+46,196],[x-46,196]],'#c9853f');if(n||sc.mood!=='calm')glow(c,x,215,330,'rgba(255,200,120,1)',.42)};
  switch(sc.set){
  case'house':{ // køkken
    vaeg('#c9a294','#b98f84','#e6d9c4','#8c6a58');vindue(68,236,170,190,'#d3a550');
    bx(300,150,390,150,'#d9cbb4');for(const x of[312,438,564]){bx(x,162,114,126,'#e8dcc7',2,2.6);bx(x+94,216,8,24,'#5a4a3e',3,1.5)}bx(300,352,390,12,'#8a6248');for(const[x,h,f]of[[316,44,'#8d4a3c'],[352,34,'#5f7f86'],[388,50,'#c9a24a'],[430,38,'#e8dcc7'],[640,44,'#6f8558']])bx(x,352-h,26,h,f,5,2.4);
    bx(-10,FLOOR-190,300,190,'#7f9a94');bx(-16,FLOOR-208,312,22,'#efe4cd');for(const x of[8,104,200]){bx(x,FLOOR-170,84,150,'#8ba69f',2,2.6);bx(x+66,FLOOR-104,8,26,'#4a4238',3,1.5)}c.strokeStyle='#8b949c';c.lineWidth=11;c.beginPath();c.moveTo(120,FLOOR-206);c.lineTo(120,FLOOR-262);c.quadraticCurveTo(150,FLOOR-286,164,FLOOR-244);c.stroke();c.lineWidth=3;
    bx(560,FLOOR-350,170,350,'#d5d9d6',10);ln([[560,FLOOR-226,730,FLOOR-226]],4);bx(578,FLOOR-310,9,56,'#6f767c',4,2);bx(578,FLOOR-206,9,80,'#6f767c',4,2);bx(620,FLOOR-316,40,46,'#f2e7b8',2,1.8);bx(668,FLOOR-300,34,34,'#c98f8a',2,1.8);lampe(410);break}
  case'room':{ // stue
    vaeg('#8d9cab','#7b8a9c','#d8d2c4','#7d5d4c');vindue(440,230,190,220,'#a8564a');
    bx(56,210,150,120,'#6b4a36');bx(70,224,122,92,'#cfc19c',1,2);pl([[70,316],[112,262],[140,296],[164,272],[192,316]],'#6f8558',2);bx(236,250,74,92,'#6b4a36');bx(246,260,54,72,'#d9b48a',1,2);
    bx(20,FLOOR-196,300,130,'#8a4f48',26);bx(4,FLOOR-140,58,120,'#96584f',18);bx(278,FLOOR-140,58,120,'#96584f',18);bx(56,FLOOR-104,228,52,'#a5655a',14);ln([[170,FLOOR-100,170,FLOOR-56]],3);bx(86,FLOOR-160,70,62,'#c9a24a',10);
    bx(640,FLOOR-300,10,290,'#3b3f4a',2,2.4);pl([[604,FLOOR-296],[686,FLOOR-296],[668,FLOOR-364],[622,FLOOR-364]],n?lit:'#eadfc4');if(n)glow(c,645,FLOOR-300,300,'rgba(255,195,110,1)',.5);c.beginPath();c.ellipse(380,FLOOR+110,290,60,0,0,7);c.fillStyle='#8f5a50';c.fill();st(3);c.beginPath();c.ellipse(380,FLOOR+110,250,46,0,0,7);c.strokeStyle='#d8b98a';c.lineWidth=5;c.stroke();break}
  case'school':case'hospital':{const h=sc.set==='hospital';
    vaeg(h?'#b5c6c4':'#c2b596',h?'#9fb2b2':'#ad9f82',h?'#dfe6e2':'#8a6248',h?'#8c9a9a':'#8c6a50');
    if(h){vindue(60,220,170,190);bx(300,FLOOR-190,350,34,'#eef0ea',10);bx(300,FLOOR-160,350,44,'#7fa0ac');bx(286,FLOOR-270,16,250,'#8b949c');bx(648,FLOOR-220,16,200,'#8b949c');bx(320,FLOOR-216,90,34,'#fff',14);bx(560,250,110,90,'#2b3440',6);c.strokeStyle='#7fd8a0';c.lineWidth=4;c.beginPath();for(let q=0;q<94;q+=4)c.lineTo(568+q,298+(q%46>18&&q%46<28?-24:0)+Math.sin(q+t*6)*2);c.stroke()}
    else{bx(190,190,480,250,'#7a5238');bx(206,206,448,218,'#3d5a4c',1,2.4);c.strokeStyle='rgba(240,240,225,.75)';c.lineWidth=4;c.beginPath();for(let r=0;r<4;r++)for(let q=0;q<9;q++){const x=236+q*30,y=250+r*38;c.moveTo(x,y);c.lineTo(x+12+(q*7+r*5)%12,y+((q+r)%3-1)*4)}c.stroke();c.strokeRect(540,250,84,84);bx(50,230,90,90,'#efe6d3',45);ln([[95,275,95,246],[95,275,116,284]],4);for(const x of[20,470]){bx(x,FLOOR-140,220,20,'#a97c50');bx(x+16,FLOOR-120,12,120,'#5f6670');bx(x+190,FLOOR-120,12,120,'#5f6670');bx(x+60,FLOOR-170,70,30,'#8d4a3c',2,2.4)}}
    break}
  case'street':{ // villavej
    himmel();for(const[x,h,r]of[[40,190,80],[300,230,96],[520,200,86],[700,220,90]])trae(x,FLOOR-70,h,r,LV);
    for(const[x,w,f,g]of[[-60,330,n?'#6f7c9c':'#d6cdb9','#4a4250'],[400,350,n?'#7a7488':'#c9b39c','#5a4038']]){const y=FLOOR-330;bx(x,y,w,280,f);const k=[];for(let q=y+16;q<y+280;q+=16)k.push([x,q,x+w,q]);ln(k,1.5);pl([[x-26,y+6],[x+w/2,y-150],[x+w+26,y+6]],g);pl([[x+34,y-6],[x+w/2,y-118],[x+w-34,y-6]],f);rude(x+w/2-24,y-74,48,52,n);
      rude(x+30,y+58,64,84,n&&x<0);rude(x+w-94,y+58,64,84,n);bx(x+w/2-34,y+96,68,150,'#5c3a34');bx(x+w/2-24,y+110,48,46,n?lit:'#c9d6da',2,2);bx(x+w/2-60,y+244,120,14,'#a9a294');bx(x+w/2-72,y+258,144,22,'#958e82')}
    for(let x=-20;x<SW;x+=74){c.beginPath();for(let k=0;k<=12;k++){const a=Math.PI+k/12*Math.PI;c.lineTo(x+40+Math.cos(a)*48*(1+.08*Math.sin(k*3)),FLOOR-34+Math.sin(a)*42)}c.closePath();c.fillStyle=LV[(x/74|0)%2*2]||LV[0];c.fill();st(3)}
    c.fillStyle=n?'#3a4056':'#8d8a84';c.fillRect(0,FLOOR-36,SW,SH);bx(-10,FLOOR-40,SW+20,44,n?'#5f6880':'#b9b2a5');const k=[];for(let x=20;x<SW;x+=92)k.push([x,FLOOR-40,x-10,FLOOR+4]);ln(k,2);bx(-10,FLOOR+4,SW+20,16,n?'#4b536b':'#99938a');c.fillStyle=n?'rgba(230,205,140,.5)':'rgba(245,235,200,.8)';for(let x=-40;x<SW;x+=210)pl([[x,FLOOR+230],[x+120,FLOOR+230],[x+104,FLOOR+254],[x-22,FLOOR+254]],c.fillStyle,0);lygte(352,330);break}
  case'city':case'roof':{ // bymidte med mursten
    himmel();for(let i=0;i<9;i++){const w=70+R()*60,h=330+R()*330,x=i*84-30;bx(x,FLOOR-60-h,w,h,n?'#2c3654':'#9aa2ad',1,2);for(let y=FLOOR-40-h;y<FLOOR-120;y+=34)for(let q=x+12;q<x+w-14;q+=24)if(R()<.45){c.fillStyle=n?'#e8b660':'#c9d3da';c.fillRect(q,y,11,17)}}
    if(sc.set==='roof'){c.fillStyle=n?'#4a4f62':'#8f8b86';c.fillRect(0,FLOOR,SW,SH);mur(-10,FLOOR-70,SW+20,74,n?'#6b4a48':'#a5695a');bx(-14,FLOOR-84,SW+28,18,'#b9b2a5');bx(520,FLOOR-230,150,150,'#8b949c');ln([[520,FLOOR-190,670,FLOOR-190],[520,FLOOR-150,670,FLOOR-150]],3);const k=[];for(let y=FLOOR+40;y<SH;y+=70)k.push([0,y,SW,y]);ln(k,2);break}
    for(const[x,w,f,m,q]of[[-30,250,n?'#7a4d48':'#b06a56','#7d3f3a',0],[222,240,n?'#6a5a60':'#b99b84','#4c6a5c',1],[464,290,n?'#74463f':'#a4604c','#b98a3c',2]]){const y=FLOOR-560+q*44;mur(x,y,w,560-q*44,f);bx(x-8,y-18,w+16,26,n?'#8f8896':'#d9ceb8');for(let r=0;r<2;r++)for(let k=0;k<3;k++)rude(x+26+k*(w-62)/2.3,y+44+r*118,40,66,n&&(k+r+q)%3<2);
      const Y=FLOOR-226;bx(x+14,Y+44,w-28,186,n?'#2f3448':'#5a4c44');bx(x+28,Y+60,w*.5,112,n?'#f0b45c':'#b9ced6',1,2.6);if(n)glow(c,x+28+w*.25,Y+116,150,'rgba(255,185,90,1)',.35);bx(x+w*.5+42,Y+62,w*.24,166,'#4c3a34');for(let k=0;k<8;k++){const a=x+8+k*(w-16)/8,b=(w-16)/8;pl([[a,Y],[a+b,Y],[a+b-3,Y+44],[a-3,Y+44]],k%2?'#e6dcc6':m,2)}}
    c.fillStyle=n?'#363c50':'#87847f';c.fillRect(0,FLOOR,SW,SH);bx(-10,FLOOR-12,SW+20,34,n?'#646b82':'#bbb4a6');const k=[];for(let x=10;x<SW;x+=70)k.push([x,FLOOR-12,x-8,FLOOR+22]);ln(k,2);lygte(214,350);lygte(668,350);break}
  case'forest':{
    himmel();for(let L=0;L<2;L++)for(let i=0;i<9;i++){const x=i*92-30+L*46,h=360+R()*170-L*70;pl([[x,FLOOR-60-h],[x+64,FLOOR-40],[x-64,FLOOR-40]],n?['#2a3550','#25304a'][L]:['#8fa79c','#7a968a'][L],0)}
    c.fillStyle=n?'#33392f':'#7d8258';c.fillRect(0,FLOOR-50,SW,SH);for(const[x,h,r]of[[70,340,120],[250,410,110],[470,370,126],[650,330,118]])trae(x,FLOOR-10,h,r,x%3?LV:EF);
    for(let i=0;i<13;i++){const x=i*62-20;c.beginPath();for(let k=0;k<=10;k++){const a=Math.PI+k/10*Math.PI;c.lineTo(x+Math.cos(a)*44*(1+.12*Math.sin(k*3)),FLOOR+6+Math.sin(a)*(34+i%3*9))}c.closePath();c.fillStyle=LV[i%3];c.fill();st(2.8)}
    c.fillStyle=n?'#474036':'#9a835f';c.beginPath();c.moveTo(270,FLOOR);c.quadraticCurveTo(330,FLOOR+140,90,SH);c.lineTo(660,SH);c.quadraticCurveTo(470,FLOOR+120,430,FLOOR);c.fill();for(let i=0;i<46;i++){c.fillStyle=EF[i%4];c.save();c.translate(R()*SW,FLOOR+20+R()*440);c.rotate(R()*3);c.beginPath();c.ellipse(0,0,8,4,0,0,7);c.fill();c.restore()}break}
  }
  return true;
}
