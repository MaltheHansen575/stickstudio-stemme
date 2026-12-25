// Filmisk stil ("cine"): dæmpede kolde/varme farver, figurer med store mørke hoveder og farvet tøj,
// kamera der aldrig står stille, bløde overtoninger hvert 2-3 sekund, små undertekster i en mørk pille,
// gyldne titelkort, lysende nøgleord, dagtæller og kalender. Bygger oven på stick.js (sæt, rekvisitter, stillinger).
const CINE_TH={mode:'cine',ink:'#1a1b20',head:'#16171b',wall:['#cdbfa6','#a8977c'],floor:'#6f6252',sky:['#8ea3b8','#d9d4c8'],skyN:['#0e1522','#26283a'],lw:6,acc:'#e0442a'};
const CINE_XF=()=>CINE_LAND?.5:.12; // overtoning mellem indstillinger (sek.): lange film blødt, Shorts skarpe klip uden dobbeltbillede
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
  r=Math.round(r*.78+m*.22);g=Math.round(g*.78+m*.22);b=Math.round(b*.78+m*.22);return`rgb(${r},${g},${b})`;
}
let _grain=null;
function cineGrain(){
  if(_grain)return _grain;
  try{const g=document.createElement('canvas');g.width=g.height=256;const x=g.getContext('2d'),d=x.createImageData(256,256);
    for(let i=0;i<d.data.length;i+=4){const v=110+Math.random()*36|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
    x.putImageData(d,0,0);_grain=g}catch(e){_grain=false}
  return _grain;
}

// ---------- farver og lys ----------
function cineGrade(c,sc){
  const out=OUTDOOR.has(sc.set),night=!!sc.night,danger=sc.mood==='danger';
  c.save();
  const gx=CINE_LAND?-720:0,gw=CINE_LAND?SW*3:SW;
  c.globalCompositeOperation='saturation';c.fillStyle='rgba(128,128,128,.5)';c.fillRect(gx,0,gw,SH);
  c.globalCompositeOperation='multiply';
  c.fillStyle=danger?'#c4aaa2':out?(night?'#8592b0':'#a9b7c6'):(night?'#a08872':'#e2bd93');c.fillRect(gx,0,gw,SH);
  c.globalCompositeOperation='soft-light';c.fillStyle=lg(c,0,SH,'rgba(255,255,255,.35)','rgba(0,0,0,.55)');c.fillRect(gx,0,gw,SH);
  c.globalCompositeOperation='source-over';
  if(!out||sc.set==='car'){glow(c,360,230,520,night?'rgba(255,170,90,1)':'rgba(255,205,140,1)',.32)}
  else if(night){glow(c,560,150,300,'rgba(190,210,255,1)',.18)}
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
  if(out){c.save();const hy=CINE_LAND?(FLOOR-260-cam.cy)*cam.z+VH()/2:FLOOR-260,hk=CINE_LAND?cam.z:1;c.fillStyle=lg(c,hy,hy+300*hk,'rgba(200,210,222,0)','rgba(200,210,222,.22)');c.fillRect(0,hy,VW(),300*hk);c.restore()}
}

// ---------- figur: stort mørkt hoved, hvide prikøjne, farvet tøj ----------
function cineMan(c,x,y,act,t,o){
  const p=o.blend&&o.blend.k<1?lerpPose(pose(o.blend.act,t),pose(act,t),o.blend.k):pose(act,t),s=o.s||1,L=1.55*s;
  const ink='#15161a',shirt=o.shirt||'#8a3b2e',pants=o.pants||'#2b313b',dir=o.dir||1;
  if(!p.rot){c.save();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y+3,50*s,9*s,0,0,7);c.fill();c.restore()}
  c.save();c.translate(x+p.shake,y-p.bob);c.scale(dir,1);if(p.rot){c.translate(0,-20);c.rotate(p.rot)}c.scale(L,L);
  c.lineCap='round';c.lineJoin='round';
  const hip=[0,-108+p.hy],neck=[hip[0]+Math.sin(p.lean)*84,hip[1]-Math.cos(p.lean)*84],sh=[neck[0]-Math.sin(p.lean)*6,neck[1]+12];
  const limb=(st,a1,l1,a2,l2,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...st);const e=seg(c,...st,a1,l1);const h=seg(c,...e,a2,l2);c.stroke();return h};
  // bagerste arm og ben (lidt mørkere)
  let hb=limb(sh,p.ua[1],40,p.fa[1],38,cineShade(o.shirtHex||'#8a3b2e',.62),10);
  c.fillStyle=ink;c.beginPath();c.arc(hb[0],hb[1],5,0,7);c.fill();
  for(const i of[1,0]){const f=limb(hip,p.th[i],54,p.sh[i],54,i?cineShade('#2b313b',.75):pants,11);c.fillStyle=ink;c.beginPath();c.ellipse(f[0]+5,f[1]+2,10,5,0,0,7);c.fill()}
  // krop (trøje)
  c.strokeStyle=shirt;c.lineWidth=34;c.beginPath();c.moveTo(hip[0],hip[1]-6);c.lineTo(neck[0],neck[1]+12);c.stroke();
  c.strokeStyle='rgba(255,236,210,.22)';c.lineWidth=4;c.beginPath();c.moveTo(hip[0]+13,hip[1]-10);c.lineTo(neck[0]+13,neck[1]+14);c.stroke();
  if(o.sig&&o.sig.type==='pack'){c.fillStyle=cineMute(o.sig.color);rr(c,neck[0]-38,neck[1]+10,22,50,8);c.fill()}
  // forreste arm
  const hand=limb(sh,p.ua[0],40,p.fa[0],38,shirt,10);
  c.fillStyle=ink;c.beginPath();c.arc(hand[0],hand[1],5.5,0,7);c.fill();
  // hoved
  const hx=neck[0]+Math.sin(p.lean)*34,hy=neck[1]-30,R=31;
  c.fillStyle=o.zombie?'#26301f':ink;c.beginPath();c.arc(hx,hy,R,0,7);c.fill();
  // hår-silhuet
  c.beginPath();c.ellipse(hx-8,hy-R+6,R*.85,11,-.15,Math.PI,0);c.fill();
  // kantlys
  c.strokeStyle=o.zombie?'rgba(170,220,150,.35)':'rgba(255,226,180,.5)';c.lineWidth=3;c.beginPath();c.arc(hx,hy,R-1.5,-2.5,-1.1);c.stroke();
  // øjne
  const blink=act==='sleep'||((t+.5+(o.seed||0))%4.1)<.12;
  c.fillStyle=o.zombie?'#ff6a4a':'#fff';
  if(!blink){c.beginPath();c.arc(hx+14,hy-3,4.6,0,7);c.arc(hx+1,hy-3,4.6,0,7);c.fill()}
  else{c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(hx+9,hy-2);c.lineTo(hx+19,hy-2);c.moveTo(hx-4,hy-2);c.lineTo(hx+6,hy-2);c.stroke()}
  if(act==='panic'||act==='hide'||o.zombie){c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.ellipse(hx+9,hy+13,4,6,0,0,7);c.fill()}
  if(o.mask){c.fillStyle='#bcd6df';rr(c,hx-2,hy+4,30,15,5);c.fill()}
  const sg=o.sig;
  if(sg&&!o.zombie){const col=cineMute(sg.color);c.fillStyle=col;
    if(sg.type==='bandana'){c.beginPath();c.moveTo(neck[0]-17,neck[1]+2);c.quadraticCurveTo(neck[0],neck[1]+14,neck[0]+17,neck[1]+2);c.lineTo(neck[0]+12,neck[1]+12);c.quadraticCurveTo(neck[0],neck[1]+20,neck[0]-12,neck[1]+12);c.closePath();c.fill();
      c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.moveTo(neck[0]-14,neck[1]+6);c.lineTo(neck[0]-30,neck[1]+16+Math.sin(t*5)*3);c.stroke()}
    if(sg.type==='cap'){c.beginPath();c.arc(hx,hy-6,R+1,Math.PI,0);c.closePath();c.fill();c.fillRect(hx,hy-10,38,8)}
    if(sg.type==='glasses'){c.strokeStyle='#d9d4c8';c.lineWidth=2.5;c.beginPath();c.arc(hx+14,hy-3,8,0,7);c.moveTo(hx+9,hy-3);c.arc(hx+1,hy-3,7,0,7);c.stroke()}
  }
  // ting i hånden
  c.lineWidth=2.5;c.strokeStyle=ink;
  if(act==='eat'){c.fillStyle='#b5523a';c.fillRect(hand[0]-8,hand[1]-14,16,22)}
  if(act==='drink'){c.fillStyle='rgba(140,190,225,.95)';c.fillRect(hand[0]-7,hand[1]-22,14,30)}
  if(act==='carry'){c.fillStyle='#9a7450';c.fillRect(hand[0]-6,hand[1]-36,60,46);c.strokeRect(hand[0]-6,hand[1]-36,60,46)}
  if(o.hold==='phone'){c.fillStyle='#222';c.fillRect(hand[0]-6,hand[1]-16,12,22);glow(c,hand[0],hand[1]-6,46,'rgba(170,220,255,1)',.7)}
  if(o.hold==='flashlight'){c.fillStyle='#555';c.fillRect(hand[0]-4,hand[1]-6,24,10)}
  c.restore();
  // hovedets plads på skærmen (bruges til nøgleord)
  return{hx:x+dir*(hx*L)*(p.rot?0:1),hy:y-p.bob+(p.rot?-40*s:hy*L)};
}

// ---------- hele scenen ----------
function cineScene(c,sc,t,o){
  sc=sc||{};o=o||{};
  const cam=cineClampCam(o.cam||{z:1.08,cx:SW/2,cy:SH/2-30}),sig=o.sig||sigOf(''),P=new Set(sc.props||[]);
  let m=o.man||manX(sc,t);
  c.save();cineApply(c,cam);
  if(CINE_LAND){ // spejlede kopier af baggrunden til venstre og højre
    for(const k of[-1,1]){c.save();c.beginPath();c.rect(k<0?-SW:SW,0,SW,SH);c.clip();c.translate(k<0?0:SW*2,0);c.scale(-1,1);drawBG(c,sc,CINE_TH,t);c.restore()}
    c.save();c.beginPath();c.rect(0,0,SW,SH);c.clip();drawBG(c,sc,CINE_TH,t);c.restore();
  } else drawBG(c,sc,CINE_TH,t);
  drawProps(c,sc,CINE_TH,t,m);
  cineGrade(c,sc);
  const others=(sc.others||[]).concat([...P].filter(x=>x==='zombie'||x==='person'||x==='dog')),seen=new Set();
  others.forEach(w=>{if(seen.has(w))return;seen.add(w);
    if(w==='dog')dog(c,m.x+(m.dir>0?-150:150),FLOOR,t,'#1a1b20');
    if(w==='zombie'){const zx=SW-80-((t*25)%120);cineMan(c,zx,FLOOR,'walk',t*.5,{dir:-1,zombie:true,shirt:'#4d5646',shirtHex:'#4d5646',pants:'#34332c',s:.95,seed:1.3})}
    if(w==='person'){cineMan(c,m.x<360?560:150,FLOOR,'talk',t+1,{dir:m.x<360?-1:1,shirt:'#3e6a93',shirtHex:'#3e6a93',pants:'#33363d',s:.96,seed:2.1})}
  });
  if(P.has('flashlight')&&(sc.night||sc.set==='cave'||sc.set==='cellar')){c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(m.x,0,m.x+m.dir*500,0);g.addColorStop(0,'rgba(255,240,200,.6)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(m.x+m.dir*40,FLOOR-250);c.lineTo(m.x+m.dir*620,FLOOR-430);c.lineTo(m.x+m.dir*620,FLOOR-60);c.fill();c.restore()}
  const shirtHex=/^#[0-9a-f]{6}$/i.test(sig.color)&&sig.color!=='#1b1b1b'?sig.color:'#3b414b';
  const pb=o.prev;
  const head=cineMan(c,m.x,FLOOR,ACTS.includes(sc.act)?sc.act:'stand',t,{blend:pb?{act:ACTS.includes(pb.act)?pb.act:'stand',k:pb.k}:null,dir:m.dir,shirt:cineMute(sig.type==='bandana'?'#7d8794':shirtHex),shirtHex:sig.type==='bandana'?'#7d8794':shirtHex,pants:'#2b313b',sig,mask:P.has('mask'),hold:P.has('phone')?'phone':P.has('flashlight')?'flashlight':null});
  c.restore();
  cineAtmos(c,sc,t,cam);
  if(sc.mood==='danger'){const k=.15+.1*Math.max(0,Math.sin(t*5));const g=c.createRadialGradient(VW()/2,VH()/2,VH()*.25,VW()/2,VH()/2,Math.max(VW(),VH())*.75);g.addColorStop(0,'rgba(150,0,0,0)');g.addColorStop(1,`rgba(150,10,0,${k+.2})`);c.fillStyle=g;c.fillRect(0,0,VW(),VH())}
  // hovedets skærmposition
  return{x:(head.hx-cam.cx)*cam.z+VW()/2,y:(head.hy-cam.cy)*cam.z+VH()/2,z:cam.z};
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
function cineCam(type,m,e,dir){
  const drift=dir>0?e:1-e;let cam;
  if(CINE_LAND){
    if(type==='wide')cam={z:1+.06*drift,cx:SW/2+dir*(e-.5)*60,cy:FLOOR-215};
    else if(type==='medium')cam={z:1.3+.08*drift,cx:m.x+dir*(e-.5)*40,cy:FLOOR-200};
    else cam={z:1.75+.12*drift,cx:m.x+m.dir*24+dir*(e-.5)*20,cy:FLOOR-300};
    return cineClampCam(cam);
  }
  if(type==='wide')cam={z:1.08+.08*drift,cx:SW/2+dir*(e-.5)*40,cy:SH/2-40};
  else if(type==='medium')cam={z:1.5+.1*drift,cx:m.x+dir*(e-.5)*30,cy:FLOOR-190};
  else cam={z:2.15+.14*drift,cx:m.x+m.dir*18+dir*(e-.5)*16,cy:FLOOR-330};
  return cineClampCam(cam);
}
// del hvert beat op i 1-3 indstillinger på ca. 2-3 sek.
function cineSubs(T){const n=T.dur>6.6?3:T.dur>3.6?2:1;return{n,len:T.dur/n}}
function cineShot(c,beats,tl,i,sub,time,o){
  const b=beats[i]||{},T=tl[i]||{start:0,dur:1},S=cineSubs(T),s0=T.start+sub*S.len,lt=time-T.start;
  const e=ease(Math.max(0,Math.min(1,(time-s0+CINE_XF())/(S.len+CINE_XF()*2)))),sc=sceneOf(b),dir=(i+sub)%2?1:-1;
  let m=manX(sc,time);
  const pv=i>0&&beats[i-1]?sceneOf(beats[i-1]):null,k=easeOut(lt/.6),prev=pv&&(pv.set||'')===(sc.set||'')&&k<1?{act:pv.act,k}:null;
  if(prev){const a=manX(pv,time);m={x:a.x+(m.x-a.x)*k,dir:k<.5?a.dir:m.dir}}
  let cam=cineCam(cineShotType(b,i,sub),m,e,dir);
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
    if(a>0){c.save();c.globalAlpha=a;const y=(CINE_LAND?250:330)-(1-easeOut((lt-.15)/.8))*18;
      {const g=c.createLinearGradient(0,y-170,0,y+90);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,y-170,VW(),260)}
      c.font='800 '+(CINE_LAND?110:128)+'px '+CFONT;cineSpaced(c,10);cineGlowText(c,`${dw} ${day}`,VW()/2+5,y,CINE_GOLD,38);
      const w=Math.min(1,Math.max(0,(lt-.35)/.6)),uw=360*easeOut(w);c.shadowColor=CINE_GOLD;c.shadowBlur=18;c.fillStyle=CINE_GOLD;c.fillRect(VW()/2-uw/2,y+26,uw,5);
      c.restore()}}
  // lysende nøgleord ved figuren
  let kw=b.onscreen?String(b.onscreen).toUpperCase().trim():'';
  if(kw&&day&&kw.replace(/\s+/g,' ')===(dw+' '+day))kw='';
  if(kw&&o.cards!==false){const st=f.i===0?.05:Math.max(.35,titleUntil),en=T.dur-.35,a=Math.min(1,Math.max(0,(lt-st)/.35))*(1-Math.min(1,Math.max(0,(lt-en)/.3)));
    if(a>0){const red=(b.scene&&b.scene.mood==='danger')||/!$/.test(kw),col=red?CINE_RED:CINE_GOLD;
      c.save();c.globalAlpha=a;c.font='800 '+(f.i===0?(kw.length>14?58:74):(kw.length>14?46:58))+'px '+CFONT;cineSpaced(c,5);
      const ls=wrap(c,kw,520),lh=kw.length>14?52:64;let y=Math.max((CINE_LAND?150:230)+ls.length*lh,Math.min(CINE_LAND?470:880,head.y-90*Math.min(1.6,head.z)))-(lt-st)*6;
      let x=Math.max(190,Math.min(VW()-190,head.x));if(CINE_LAND){x=head.x<VW()/2?VW()*.72:VW()*.28;y=250+(ls.length-1)*lh*.5-(lt-st)*6}
      ls.forEach((l,k)=>cineGlowText(c,l,x,y-(ls.length-1-k)*lh,col,30));c.restore()}}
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
    c.save();c.textAlign='left';c.font='800 30px '+CFONT;cineSpaced(c,4);c.globalAlpha=.95;
    cineGlowText(c,`${dw} ${curDay}`,40,82,CINE_GOLD,12);
    if(maxD>0&&n>0){c.fillStyle='rgba(255,255,255,.18)';c.fillRect(40,96,150,4);c.fillStyle=CINE_GOLD;c.fillRect(40,96,150*Math.min(1,n/maxD),4);
      c.font='600 18px '+CFONT;cineSpaced(c,3);c.fillStyle='rgba(240,236,226,.7)';c.fillText(`/ ${maxD}`,40,124)}
    c.restore();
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
  const v=c.createRadialGradient(VW()/2,VH()*.46,VH()*.28,VW()/2,VH()*.46,VH()*.78);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.62)');c.fillStyle=v;c.fillRect(0,0,VW(),VH());
  const g=cineGrain();if(g){c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.16;const k=Math.floor(time*24),R=seed(k%97+1);c.translate(-R()*256,-R()*256);c.fillStyle=c.createPattern(g,'repeat');c.fillRect(0,0,VW()+256,VH()+256);c.restore()}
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
