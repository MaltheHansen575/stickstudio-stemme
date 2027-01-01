
import * as THREE from 'three';
import {spring,Easing} from 'remotion';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export function build(out,tl){

const W=720,H=1280,V=THREE.Vector3;
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H,false);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.96;
out.width=W;out.height=H;const x2=out.getContext('2d');
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,W/H,.1,100);
scene.background=new THREE.Color('#1c1d3a');
scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.22;
const hemi=new THREE.HemisphereLight(0xffead6,0x5a4a78,.85),key=new THREE.DirectionalLight(0xffd9b0,2.4),rim=new THREE.DirectionalLight(0x7fa8ff,1.8),lamp=new THREE.PointLight(0xffb060,6,9,1.6);
key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.radius=5;key.shadow.normalBias=.03;Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-4,far:30});
key.position.set(-4,7,6);rim.position.set(5,4,-2);lamp.position.set(2.2,3.2,-.6);scene.add(hemi,key,rim,lamp);
const MC={},mat=(c,o={})=>MC[c+JSON.stringify(o)]||=new THREE.MeshStandardMaterial({color:c,roughness:.52,...o});
const mesh=(g,c,p,x=0,y=0,z=0,o)=>{const m=new THREE.Mesh(g,typeof c==='string'?mat(c,o):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p&&p.add(m);return m};
const ball=(p,r,c,x,y,z,sx=1,sy=1,sz=1,o)=>{const m=mesh(new THREE.SphereGeometry(r,32,22),c,p,x,y,z,o);m.scale.set(sx,sy,sz);return m};
const cap=(p,r,l,c,x,y,z,rz=0,rx=0)=>{const m=mesh(new THREE.CapsuleGeometry(r,l,6,16),c,p,x,y,z);m.rotation.set(rx,0,rz);return m};
const box=(p,w,h,d,c,x,y,z,r=.05,o)=>mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),c,p,x,y,z,o);
const cyl=(p,a,b,h,c,x,y,z,o,n=28)=>mesh(new THREE.CylinderGeometry(a,b,h,n),c,p,x,y,z,o);
const tube=(p,pts,r,c)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new V(...a))),20,r,8),c,p);
const G=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p&&p.add(g);return g};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// lærred som tekstur
const ctex=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
const tmat=(t,o={})=>new THREE.MeshStandardMaterial({map:t,roughness:.7,...o});
const sign=(p,text,w,h,bg,fg,x,y,z,size=.6,o={})=>{const lines=text.split('\n');const t=ctex(Math.round(w*300),Math.round(h*300),(c,cw,ch)=>{c.fillStyle=bg;c.fillRect(0,0,cw,ch);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';const fs=ch*size/lines.length;lines.forEach((l,i)=>{let f=fs;c.font=f+'px Cap';while(c.measureText(l).width>cw*.9){f-=2;c.font=f+'px Cap'}c.fillText(l,cw/2,ch*(i+.5)/lines.length+f*.04)})});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),tmat(t,o));m.position.set(x,y,z);p&&p.add(m);return m};
const blob=ctex(128,128,c=>{const g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(20,8,30,.6)');g.addColorStop(1,'rgba(20,8,30,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const shadow=(p,r=.75)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*1.5),new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}));m.rotation.x=-1.571;m.position.y=.012;p.add(m);return m};
const glowT=ctex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const glow=(p,color,s,x,y,z,a=.6)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color,transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);m.position.set(x,y,z);p.add(m);return m};

// ---------- figurer ----------
function person(o){
  const g=G(),skin=o.skin,body=G(g),head=G();shadow(g,.85);
  const legs=[-1,1].map(s=>{const hip=G(g,s*.22,.66,0);cap(hip,.17,.16,o.pants,0,-.14,0);const knee=G(hip,0,-.3,0);cap(knee,.165,.14,o.pants,0,-.1,0);ball(knee,.21,o.shoe,.01*s,-.21,.1,1,.66,1.5);box(knee,.42,.07,.66,'#f2ede4',.01*s,-.31,.1,.03);if(o.socks){cyl(knee,.185,.185,.16,'#f4f1ea',0,-.09,0);cyl(knee,.19,.19,.04,'#d8483f',0,-.05,0)}return{hip,knee}});
  const fat=o.fat||1;
  const torso=mesh(new THREE.LatheGeometry([[0,0],[.5,.02],[.56,.25],[.5,.7],[.4,1.0],[.22,1.13],[0,1.15]].map(a=>new THREE.Vector2(...a)),48),o.shirtTex?tmat(o.shirtTex,{roughness:.8}):o.shirt,body,0,.55,0,{roughness:.85});torso.scale.set(fat,1,fat*.82);
  // krave, lomme, snore/knapper
  const collar=mesh(new THREE.TorusGeometry(.24,.075,12,32),o.collar,body,0,1.66,.02);collar.rotation.x=1.45;
  if(o.strings)for(const s of[-1,1]){tube(body,[[s*.09,1.62,.3],[s*.13,1.4,.43],[s*.12,1.17,.47]],.018,'#f4f1ea');ball(body,.035,'#f4f1ea',s*.12,1.15,.47)}
  if(o.buttons)for(let i=0;i<3;i++)ball(body,.045,'#5a3a22',0,1.42-i*.26,(.4+.03*i)*fat*.95+.01);
  box(body,.5*fat,.2,.1,o.pocket,0,.86,.4*fat,.08);
  const arms=[-1,1].map(s=>{const a=G(body,s*.46*fat,1.52,0);cap(a,.14,.48,o.shirt,s*.03,-.32,0);cyl(a,.15,.15,.09,o.collar,s*.035,-.62,0);ball(a,.14,skin,s*.04,-.76,0,1,1.1,.85);for(let i=-1;i<2;i++)cap(a,.04,.07,skin,s*.04+i*.072,-.9,.03);cap(a,.045,.07,skin,s*.04-s*.14,-.76,.07,-s*.9);return a});
  head.position.y=2.42;g.add(head);
  ball(head,.78,skin,0,0,0,1.02,1.04,.95);
  for(const s of[-1,1]){ball(head,.17,skin,s*.79,-.05,0,.7,1,.8);ball(head,.09,o.nose,s*.84,-.05,.09,.5,1,.6);
    const bl=new THREE.Mesh(new THREE.PlaneGeometry(.34,.26),new THREE.MeshBasicMaterial({map:glowT,color:'#ff5a4a',transparent:true,opacity:.24,depthWrite:false}));bl.position.set(s*.47,-.2,.652);bl.rotation.set(.18,s*.66,0);head.add(bl)}
  if(o.freckle){const r=rnd(3);for(let i=0;i<16;i++){const x=(i%2?1:-1)*(.3+r()*.24),y=-.1-r()*.14;ball(head,.008,'#b06a48',x,y,Math.sqrt(Math.max(0,.608-x*x*.95-y*y*.9))*.95+.004)}}
  const eyes=[-1,1].map(s=>{const e=G(head,s*.29,.09,.6);
    ball(e,.212,'#fbf7ef',0,0,0,1,1.04,.8,{roughness:.15});const iris=G(e);ball(iris,.11,o.iris,0,0,.142,1,1,.45,{roughness:.15});ball(iris,.062,'#15100e',0,0,.178,1,1,.4,{roughness:.1});ball(iris,.027,'#ffffff',.038,.042,.198,1,1,.3,{emissive:'#ffffff',emissiveIntensity:.6});ball(iris,.012,'#ffffff',-.035,-.035,.2,1,1,.3,{emissive:'#ffffff',emissiveIntensity:.6});
    const lid=mesh(new THREE.SphereGeometry(.23,32,16,0,6.3,0,1.571),o.lid,e);lid.scale.z=.86;
    const low=mesh(new THREE.SphereGeometry(.226,32,16,0,6.3,0,1.571),skin,e);low.scale.z=.85;low.rotation.x=3.62;
    if(o.bag)tube(head,[[s*.29-.17,-.16,.69],[s*.29,-.22,.73],[s*.29+.17,-.16,.69]],.02,o.bag);
    const lash=tube(e,[[-.19,-.02,.13],[0,-.085,.215],[.19,-.02,.13]],.018,'#3a2118');const brow=G(head,s*.3,.43,.68);tube(brow,[[-.17,-.02,-.04],[0,.045,.02],[.17,-.02,-.04]],.042,o.brow);return{e,lid,iris,brow,lash,s}});
  ball(head,.14,o.nose,0,-.13,.76,1,.9,1);
  // mund: smil/sur streg eller åben med tænder og tunge
  const smile=G(head,0,-.42,.7);tube(smile,[[-.17,.04,-.03],[-.09,-.008,.02],[0,-.028,.035],[.09,-.008,.02],[.17,.04,-.03]],.022,'#7a2f33');
  const open=G(head,0,-.43,.665);ball(open,.15,'#3d1218',0,0,0,1.2,1,.4);box(open,.22,.055,.05,'#fbf7ef',0,.095,.045,.02);ball(open,.085,'#e0606a',0,-.085,.035,1.2,.6,.5);
  if(o.stache)for(const s of[-1,1])cap(head,.085,.3,o.stache,s*.19,-.29,.74,s*1.95);
  o.hair(head);
  const api={g,head,body,arms,eyes,
    set({lid=.45,brow=0,look=[0,0],mouth:m=0,tilt=0,turn=0,l=.12,r=-.12,lf=0,rf=0,sad=0,grin=0,sit=0,o:oo=0,talk=0,pop=0,squash=0}={},t){
      eyes.forEach(E=>E.e.scale.setScalar(1+pop*.38));g.userData.squash=squash;
      legs.forEach(L=>{L.hip.rotation.x=sit?-1.45:0;L.knee.rotation.x=sit?1.45:0});
      eyes.forEach(E=>{E.lid.rotation.x=-1.05+lid*1.6;E.lash.visible=E.lid.rotation.x>1.4;E.iris.rotation.set(-look[1]*.45+Math.sin(t*2.3+o.blink)*.02,look[0]*.55,0);E.brow.position.y=.43+brow*.14;E.brow.rotation.z=E.s*(sad*.38-(brow<0?.3:0))});
      smile.visible=m<.06;smile.scale.set(1+grin*.12,.8+grin*1.1-sad*2,1);open.visible=m>=.06;open.scale.set((1-m*.15)*(1-oo*.38+(talk?Math.sin(t*13)*.14:0)),.25+m*.85,1);
      const v=0;head.rotation.set(Math.sin(t*1.7+o.blink)*.025+v*Math.sin(t*11)*.06,turn+Math.sin(t*1.1+o.blink)*.04,tilt+Math.sin(t*1.3)*.018+v*Math.sin(t*7)*.07);
      head.position.y=2.42+Math.sin(t*3.2+o.blink)*.02+v*Math.abs(Math.sin(t*9))*.05;body.scale.y=1+Math.sin(t*5+o.blink)*.018;
      arms[0].rotation.set(lf-v*(.25+.3*Math.sin(t*8)),0,-l-v*.15*Math.sin(t*10));arms[1].rotation.set(rf-v*(.25+.3*Math.sin(t*9+2)),0,-r+v*.15*Math.sin(t*7));return api}};
  return api;
}
const hairMop=(c,n,seed)=>h=>{const r=rnd(seed);const c0=mesh(new THREE.SphereGeometry(.815,40,24,0,6.3,0,1.2),c,h,0,.05,-.05);c0.rotation.x=-.42;ball(h,.74,c,0,.1,-.2,1.06,.98,.95);
  for(let i=0;i<9;i++){const x=-.56+i*.14;const m=ball(h,.17,c,x,.66+Math.sin(i*.39)*.11,.44-Math.abs(x)*.22,1.15,.66,.95);m.rotation.z=-.55}
  for(let i=0;i<14;i++){const a=r()*6.283,k=.35+r()*.4;ball(h,.2+r()*.07,c,Math.cos(a)*k*.8,.72+r()*.14-k*.2,Math.sin(a)*k*.6-.22)}
  tube(h,[[-.05,.88,.2],[.1,1.02,.3],[.28,.96,.42]],.07,c)};
const me=person({skin:'#eeac84',lid:'#da9070',bag:'',nose:'#ef9a86',iris:'#4f82c2',brow:'#3a2a26',shirt:'#2f9c74',collar:'#f4efe2',pocket:'#27825f',pants:'#3a4266',shoe:'#e8574a',strings:1,freckle:1,socks:1,blink:.3,
  hair:h=>{hairMop('#43291d',0,11)(h);const k=G(h,0,.73,.66);k.rotation.x=-.55;for(const s of[-1,1]){ball(k,.19,'#7a55c8',s*.18,0,0,1.25,.82,.35);tube(k,[[s*.18-.1,.02,.08],[s*.18,-.04,.09],[s*.18+.1,.02,.08]],.016,'#ffffff')}tube(h,[[-.4,.73,.66],[-.72,.56,.34],[-.82,.3,-.1]],.03,'#7a55c8');tube(h,[[.4,.73,.66],[.72,.56,.34],[.82,.3,-.1]],.03,'#7a55c8')}});
const bruno=person({skin:'#dd9f77',lid:'#c4825f',bag:'#a86670',nose:'#d2826a',iris:'#5a7d40',brow:'#8d8a88',shirt:'#d29a2e',collar:'#f4efe2',pocket:'#b6831f',pants:'#4c4038',shoe:'#5a3a2c',fat:1.2,stache:'#b4b0ad',buttons:1,blink:1.7,
  hair:h=>{const r=rnd(5);for(let i=0;i<70;i++){const a=2.2+r()*5,y=-.1+r()*.45,k=Math.sqrt(1-y*y);const x=Math.cos(a)*k,z=Math.sin(a)*k;if(z>.35)continue;ball(h,.12,'#c4c0bd',x*.77,y*.82,z*.74)}
    for(const s of[-1,1])mesh(new THREE.TorusGeometry(.255,.025,10,36),'#4a2f24',h,s*.29,.09,.84);tube(h,[[-.05,.13,.85],[0,.16,.88],[.05,.13,.85]],.022,'#4a2f24')}});
bruno.g.scale.setScalar(1.06);
const lady=person({skin:'#c68a66',lid:'#a86a50',nose:'#b87458',iris:'#5a3a22',brow:'#2a1a14',shirt:'#c2417a',collar:'#fbe3ee',pocket:'#a93468',pants:'#2f2b45',shoe:'#3a2a3a',buttons:1,blink:.9,
  hair:h=>{const r=rnd(9);for(let i=0;i<90;i++){const a=r()*6.283,y=r()*1.3-.45,k=Math.sqrt(Math.max(0,1-y*y));const x=Math.cos(a)*k,z=Math.sin(a)*k;if(z>.3&&y<.6)continue;ball(h,.19,'#2c1d18',x*.82,y*.85,z*.78)}ball(h,.5,'#2aa6b8',0,.86,-.05,1.25,.55,1.1);ball(h,.16,'#f4efe2',0,1.14,-.05)}});

function fish(){const g=G();ball(g,.2,'#ff8a1f',0,0,0,1.35,1,.85,{roughness:.25});ball(g,.14,'#ffc46a',.04,-.07,0,1.4,.75,1.05);
  const tail=G(g,-.25,0,0);for(const s of[-1,1]){const c=mesh(new THREE.ConeGeometry(.1,.24,16),'#ff5f18',tail,-.1,s*.07,0);c.rotation.z=-1.571+s*.6;c.scale.z=.3}
  const top=mesh(new THREE.ConeGeometry(.09,.16,16),'#ff5f18',g,-.02,.22,0);top.scale.z=.25;top.rotation.z=.4;
  for(const s of[-1,1]){ball(g,.088,'#ffffff',.17,.07,s*.13);ball(g,.044,'#111111',.21,.07,s*.2);ball(g,.014,'#ffffff',.235,.09,s*.235);const l=mesh(new THREE.SphereGeometry(.095,16,8,0,6.3,0,1.25),'#e86a10',g,.17,.075,s*.13);l.rotation.x=s*.25}
  const lip=mesh(new THREE.TorusGeometry(.04,.018,8,16),'#e0502a',g,.29,-.04,0);lip.rotation.y=1.571;g.userData.tail=tail;return g}
const glassO={transparent:true,opacity:.22,roughness:.02,side:2,depthWrite:false};
function bowl(water=true,label){const g=G();mesh(new THREE.SphereGeometry(.52,40,28,0,6.3,.55,2.35),'#d6efff',g,0,0,0,glassO).castShadow=false;
  if(water){mesh(new THREE.SphereGeometry(.49,40,28,0,6.3,1.15,1.7),'#3fb0ee',g,0,0,0,{transparent:true,opacity:.24,roughness:.05,depthWrite:false}).castShadow=false;const s=mesh(new THREE.CircleGeometry(.448,40),'#bfe9ff',g,0,.2,0,{transparent:true,opacity:.35,depthWrite:false});s.rotation.x=-1.571;s.castShadow=false;
    const r=rnd(4);for(let i=0;i<22;i++)ball(g,.045+r()*.02,['#e7b46a','#c7665a','#7fb3a0','#d9d0c0'][i%4],(r()-.5)*.5,-.4+r()*.05,(r()-.5)*.4);tube(g,[[-.22,-.4,-.1],[-.27,-.2,-.1],[-.2,0,-.1]],.022,'#3fae5a');tube(g,[[-.14,-.4,-.15],[-.1,-.22,-.15],[-.15,-.1,-.15]],.02,'#58c46e')}
  const rm=mesh(new THREE.TorusGeometry(.275,.018,10,40),'#9fd2f0',g,0,.443,0);rm.rotation.x=1.571;tube(g,[[-.34,.22,.36],[-.43,0,.3],[-.36,-.2,.3]],.014,'#ffffff');
  if(label){const l=sign(g,label,.46,.13,'#fff6d8','#3a2418',0,-.2,.515,.7);l.rotation.x=.25}return g}

// ---------- steder ----------
const planks=(a,b)=>ctex(512,512,c=>{const r=rnd(8);for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(i*64,0,64,512);c.fillStyle='rgba(40,15,5,.35)';c.fillRect(i*64,0,3,512);c.fillRect(i*64,r()*500,64,3);for(let k=0;k<7;k++){c.fillStyle='rgba(60,25,10,.12)';c.fillRect(i*64+r()*60,r()*512,2,30+r()*90)}}},[5,4]);
const paper=(bg,fg,kind)=>ctex(256,256,c=>{c.fillStyle=bg;c.fillRect(0,0,256,256);c.fillStyle=fg;if(kind==='stripe'){for(let x=0;x<256;x+=64){c.fillRect(x,0,26,256);c.fillRect(x+40,0,5,256)}}else if(kind==='dot'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const px=x*64+(y%2)*32+16,py=y*64+20;for(let k=0;k<5;k++){c.beginPath();c.arc(px+Math.cos(k*1.256)*9,py+Math.sin(k*1.256)*9,6,0,7);c.fill()}}}else{c.lineWidth=5;c.strokeStyle=fg;for(let v=0;v<=256;v+=64){c.strokeRect(v,-9,0,280);c.strokeRect(-9,v,280,0)}}},[8,4.5]);
function room(wallTex,floorTex,trim='#f1e6d2'){const g=G();const w=mesh(new THREE.PlaneGeometry(16,9),tmat(wallTex,{roughness:.9}),g,0,4.5,-2.5);const f=mesh(new THREE.PlaneGeometry(16,14),tmat(floorTex,{roughness:.55}),g,0,0,4.5);f.rotation.x=-1.571;w.castShadow=false;
  box(g,16,.22,.1,trim,0,.11,-2.45,.02);box(g,16,.12,.14,trim,0,1.15,-2.44,.03);for(let x=-6.4;x<=6.4;x+=1.28)box(g,1,.7,.04,trim,x,.66,-2.48,.02);box(g,16,.84,.02,trim,0,.66,-2.495,.01);return g}
const lights=(g,y,z=-2.38,x0=-3.6,x1=3.6)=>{const cols=['#ff4a4a','#4ade6a','#4aa8ff','#ffd23a'];const pts=[];for(let i=0;i<=12;i++){const x=x0+(x1-x0)*i/12;pts.push([x,y-(i%2)*.16,z])}tube(g,pts,.035,'#1f5a32');for(let i=0;i<=24;i++){const x=x0+(x1-x0)*i/24,yy=y-.08-Math.abs(Math.sin(i*1.571/1))*.08;ball(g,.055,cols[i%4],x,yy,z+.05,1,1.3,1,{emissive:cols[i%4],emissiveIntensity:1.4});glow(g,cols[i%4],.36,x,yy,z+.1,.4)}};
const frameP=(g,x,y,w,h,kind)=>{box(g,w,h,.08,'#7a4c30',x,y,-2.42,.03);const t=ctex(200,240,c=>{c.fillStyle=kind==='sea'?'#9fd4ea':'#f4dfb4';c.fillRect(0,0,200,240);if(kind==='sea'){c.fillStyle='#3a86b8';c.fillRect(0,150,200,90);c.fillStyle='#fff';c.beginPath();c.moveTo(100,50);c.lineTo(100,150);c.lineTo(160,145);c.fill();c.fillStyle='#a5432f';c.fillRect(50,150,120,22)}else if(kind==='fam'){for(const[px,col,hr]of[[65,'#d29a2e','#999'],[135,'#c2417a','#322']]){c.fillStyle=col;c.fillRect(px-35,150,70,90);c.fillStyle='#e8ab85';c.beginPath();c.arc(px,115,36,0,7);c.fill();c.fillStyle=hr;c.fillRect(px-36,78,72,18);c.fillStyle='#222';c.fillRect(px-15,112,7,9);c.fillRect(px+9,112,7,9)}}else{c.fillStyle='#ff8a1f';c.beginPath();c.ellipse(108,120,55,38,0,0,7);c.fill();c.beginPath();c.moveTo(60,120);c.lineTo(20,80);c.lineTo(20,160);c.fill();c.fillStyle='#111';c.beginPath();c.arc(130,108,9,0,7);c.fill()}});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w-.16,h-.16),tmat(t));m.position.set(x,y,-2.375);g.add(m)};
const plant=(g,x,z)=>{cyl(g,.3,.22,.5,'#c9603a',x,.25,z);const r=rnd(Math.round(x*7+50));for(let i=0;i<14;i++){const a=r()*6.28,k=.2+r()*.35;const l=ball(g,.17,i%2?'#3f9a52':'#2f7d42',x+Math.cos(a)*k,.75+r()*.75,z+Math.sin(a)*k*.6,1,.45,.7);l.rotation.z=Math.cos(a)*-.8}};
const clock=(g,x,y)=>{const c=cyl(g,.45,.45,.09,'#e8574a',x,y,-2.42);c.rotation.x=1.571;const f=cyl(g,.37,.37,.02,'#fbf7ef',x,y,-2.36);f.rotation.x=1.571;const h=G(g,x,y,-2.33),m=G(g,x,y,-2.32);box(h,.05,.2,.02,'#222222',0,.1,0,.01);box(m,.035,.3,.02,'#222222',0,.15,0,.01);for(let i=0;i<12;i++)ball(g,.016,'#555555',x+Math.sin(i*.524)*.31,y+Math.cos(i*.524)*.31,-2.34);return{h,m}};
const tree=(g,x,z,s=1)=>{const t=G(g,x,0,z);t.scale.setScalar(s);cyl(t,.14,.18,.5,'#5a3a28',0,.25,0);for(let i=0;i<3;i++){const y=.95+i*.55,rr=.95-i*.22;mesh(new THREE.ConeGeometry(rr,.95,18),'#2f6f52',t,0,y,0);mesh(new THREE.ConeGeometry(rr*.5,.42,18),'#e9eefc',t,0,y+.3,0)}};
const win=(g,x,y,w=1.5,h=1.8)=>{const t=ctex(200,240,c=>{const gr=c.createLinearGradient(0,0,0,240);gr.addColorStop(0,'#1a2150');gr.addColorStop(1,'#41508c');c.fillStyle=gr;c.fillRect(0,0,200,240);c.fillStyle='#fff';const r=rnd(6);for(let i=0;i<60;i++){c.beginPath();c.arc(r()*200,r()*240,1+r()*2,0,7);c.fill()}c.fillStyle='#dfe6fa';c.fillRect(0,200,200,40);c.fillStyle='#23503f';for(const px of[40,160]){c.beginPath();c.moveTo(px,100);c.lineTo(px-35,205);c.lineTo(px+35,205);c.fill()}c.fillStyle='#fff4b0';c.beginPath();c.arc(150,45,18,0,7);c.fill()});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,-2.42);g.add(m);for(const dx of[-w/2,0,w/2])box(g,.09,h+.1,.1,'#f1e6d2',x+dx,y,-2.4,.02);for(const dy of[-h/2,0,h/2])box(g,w+.1,.09,.1,'#f1e6d2',x,y+dy,-2.39,.02);box(g,w+.35,.12,.3,'#f1e6d2',x,y-h/2-.06,-2.33,.03);
  for(const s of[-1,1])for(let i=0;i<3;i++)cap(g,.11,h-.1,'#b8404a',x+s*(w/2+.1+i*.16),y,-2.34+(i%2)*.04)};
const rug=(g,x,z,rx,rz,a,b)=>{const t=ctex(256,256,c=>{c.fillStyle=a;c.fillRect(0,0,256,256);c.strokeStyle=b;c.lineWidth=10;for(const r of[115,85])c.beginPath(),c.arc(128,128,r,0,7),c.stroke();for(let i=0;i<10;i++){c.fillStyle=b;c.beginPath();c.arc(128+Math.cos(i*.628)*55,128+Math.sin(i*.628)*55,10,0,7);c.fill()}});const m=new THREE.Mesh(new THREE.CircleGeometry(1,48),tmat(t,{roughness:.95}));m.rotation.x=-1.571;m.scale.set(rx,rz,1);m.position.set(x,.008,z);m.receiveShadow=true;g.add(m)};

// gang
const hall=room(paper('#3f5590','#4a64a4','stripe'),planks('#a86c48','#99603f'));
box(hall,2.55,4.6,.16,'#f1e6d2',.85,2.3,-2.45);box(hall,2.25,4.4,.14,'#b8392f',.85,2.2,-2.36);for(const y of[1.25,3.15])box(hall,1.55,1.45,.05,'#cc473a',.85,y,-2.27,.12);ball(hall,.11,'#f0c84a',1.72,2.2,-2.2,1,1,1,{metalness:.8,roughness:.25});
const wreath=mesh(new THREE.TorusGeometry(.42,.14,12,36),'#2f7d42',hall,.85,3.25,-2.18);for(let i=0;i<9;i++)ball(hall,.07,'#e8362f',.85+Math.cos(i*.7)*.43,3.25+Math.sin(i*.7)*.43,-2.04);box(hall,.3,.18,.08,'#e8362f',.85,2.8,-2.05);
frameP(hall,-1.45,3.2,1,1.2,'fam');plant(hall,-2.1,-1.6);lights(hall,4.75);rug(hall,0,.4,1.7,1.3,'#a93a3a','#f0d49a');
box(hall,.9,1.05,.5,'#7a4c30',2.75,.55,-2.0,.08);ball(hall,.3,'#ffd58a',2.75,1.55,-2.0,1,.85,1,{emissive:'#ffb04a',emissiveIntensity:.8});glow(hall,'#ffb060',1.9,2.75,1.6,-1.8,.45);
// stue
const liv=room(paper('#5f5478','#6b5f85','stripe'),planks('#94603f','#855436'));
box(liv,3.7,.75,1.3,'#b4492e',-.3,.62,-1.6,.26);box(liv,3.7,1.35,.42,'#b4492e',-.3,1.3,-2.15,.2);for(const s of[-1,1]){box(liv,.48,1.15,1.35,'#9c3d27',-.3+s*1.95,.75,-1.6,.22);box(liv,.8,.65,.3,s<0?'#e9b44a':'#3f7f86',-.3+s*1.15,1.35,-1.75,.14)}
frameP(liv,-1.2,3.6,.9,1.1,'sea');frameP(liv,-.45,3.75,.8,.95,'fam');win(liv,1.55,3.2);lights(liv,4.85);rug(liv,0,.6,2.6,1.7,'#e8c98a','#b8404a');const lclock=clock(liv,-2.9,3.0);
{const t=G(liv,3.4,0,-1.7);cyl(t,.05,.05,2.4,'#3a3038',0,1.2,0);cyl(t,.3,.52,.55,'#ffdf9e',0,2.55,0,{emissive:'#ffb54a',emissiveIntensity:.7});glow(t,'#ffb060',2,0,2.5,.3,.35)}
// køkken
const kit=room(paper('#f0d9a8','#d9bd85','grid'),ctex(512,512,c=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y)%2?'#e8e2d6':'#8a4a42';c.fillRect(x*64,y*64,64,64)}},[5,4]),'#e8f0ec');
for(let x=-3.6;x<=3.6;x+=1.2){box(kit,1.14,1.5,.8,'#4f8f86',x,.86,-2.05,.06);box(kit,.9,1.1,.05,'#5fa398',x,.82,-1.64,.04);ball(kit,.055,'#f0c84a',x+.32,1.05,-1.58);box(kit,1.14,1.1,.55,'#4f8f86',x,4.35,-2.2,.06);ball(kit,.055,'#f0c84a',x+.32,4.05,-1.9)}
box(kit,9,.14,.95,'#c98f5e',0,1.68,-2.0,.04);win(kit,.2,2.95,1.7,1.5);box(kit,1.3,3.5,1,'#dfe8ee',2.55,1.75,-1.7,.14);box(kit,.06,.9,.1,'#9aa6b4',2.05,2.4,-1.14,.02);sign(kit,'MAX\n+ TAXES',.55,.55,'#fff6d8','#3a2418',2.7,2.55,-1.19,.5);
cyl(kit,.28,.24,.35,'#e85f4a',-1.9,1.93,-1.9);const spout=cyl(kit,.05,.08,.35,'#e85f4a',-1.6,2.0,-1.9);spout.rotation.z=-.9;for(let i=0;i<3;i++)cyl(kit,.14,.14,.4,['#f0b23a','#7ab0e0','#c2417a'][i],-1.15+i*.33,1.95,-2.15);lights(kit,4.95,-1.85);
// badeværelse
const bath=room(paper('#7fc4c0','#bfe8e2','grid'),paper('#d8d2c8','#b8b0a4','grid'),'#f4fbf9');
{const t=G(bath,0,0,-.95);for(const z of[-.72,.72])box(t,3.5,.95,.16,'#fdfaf2',0,.72,z,.08);for(const s of[-1,1])box(t,.16,.95,1.52,'#fdfaf2',s*1.72,.72,0,.08);box(t,3.4,.12,1.4,'#e8e4da',0,.3,0);box(t,3.3,.05,1.3,'#4fbcf0',0,1.02,0,.02,{transparent:true,opacity:.85,roughness:.05});for(const s of[-1,1])for(const z of[-.55,.55])ball(t,.16,'#e0b040',s*1.5,.14,z,1,1,1,{metalness:.7,roughness:.3});
  tube(t,[[-1.6,1.15,-.4],[-1.6,1.75,-.4],[-1.2,1.8,-.4],[-1.15,1.6,-.4]],.07,'#c9c9d2')}
const foam=G(bath,0,1.1,-.95);{const r=rnd(21);for(let i=0;i<110;i++){const x=(r()-.5)*3.1,z=(r()-.5)*1.15;if(Math.abs(x)<.5&&z>-.1)continue;ball(foam,.07+r()*.12,'#f8fbff',x,r()*.07,z,1,1,1,{roughness:.25})}}
const bubbles=G(bath);{const r=rnd(31);for(let i=0;i<26;i++){const b=ball(bubbles,.04+r()*.09,'#ffffff',(r()-.5)*3.2,0,-.9+(r()-.5),1,1,1,{transparent:true,opacity:.35,roughness:0,metalness:.3});b.userData={y:r()*2.6,s:.2+r()*.4,x:b.position.x};b.castShadow=false}}
const duck=G(bath,1.05,1.15,-.6);ball(duck,.2,'#ffd23a',0,0,0,1.2,.9,1);ball(duck,.13,'#ffd23a',.16,.2,0);ball(duck,.06,'#ff8a1f',.3,.18,0,1.4,.6,1);ball(duck,.02,'#111111',.24,.25,.09);
frameP(bath,-1.5,3.3,.9,1.05,'fish');win(bath,1.4,3.3,1.2,1.4);for(let i=0;i<2;i++)box(bath,.75,1.3,.12,i?'#f0b23a':'#e85f7a',-2.9+i*.9,2.2,-2.38,.05);box(bath,2,.08,.1,'#c9c9d2',-2.45,2.9,-2.36);
// gaden
const street=G();{const sky=new THREE.Mesh(new THREE.PlaneGeometry(30,18),new THREE.MeshBasicMaterial({map:ctex(512,512,c=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#141a44');g.addColorStop(1,'#5a63a8');c.fillStyle=g;c.fillRect(0,0,512,512);c.fillStyle='#fff';const r=rnd(2);for(let i=0;i<150;i++){c.beginPath();c.arc(r()*512,r()*330,r()*1.6,0,7);c.fill()}})}));sky.position.set(0,6,-9);street.add(sky);
  const f=mesh(new THREE.PlaneGeometry(30,18),'#dce4f8',street,0,0,0,{roughness:.8});f.rotation.x=-1.571;box(street,30,.05,2.2,'#aab4d4',0,.02,.3,.02);
  for(const[x,c,h]of[[-4.3,'#a5503f',2.6],[-1.2,'#3f6f8a',3.1],[2,'#8a5a9a',2.5],[5,'#a5763f',3]]){box(street,2.6,h,1,c,x,h/2,-5.2,.05);const rf=mesh(new THREE.ConeGeometry(2,1.2,4),'#e9eefc',street,x,h+.6,-5.2);rf.rotation.y=.785;rf.scale.z=.55;for(const dx of[-.6,.6]){box(street,.6,.7,.05,'#ffd98a',x+dx,h*.55,-4.68,.03,{emissive:'#ffb040',emissiveIntensity:.9});glow(street,'#ffb060',1.3,x+dx,h*.55,-4.55,.35)}}
  tree(street,-2.7,-3.2,1.2);tree(street,.4,-3.9,.9);tree(street,3.3,-3.0,1.3);for(const x of[-2.2,2.4]){cyl(street,.06,.08,3.2,'#232844',x,1.6,-1.4);ball(street,.17,'#fff0b8',x,3.3,-1.4,1,1,1,{emissive:'#ffd070',emissiveIntensity:1.6});glow(street,'#ffc060',2.2,x,3.3,-1.3,.55)}
  const sm=G(street,-1.55,0,-1.7);ball(sm,.42,'#f4f7ff',0,.4,0);ball(sm,.3,'#f4f7ff',0,.98,0);ball(sm,.22,'#f4f7ff',0,1.4,0);for(const s of[-1,1])ball(sm,.03,'#111111',s*.08,1.46,.2);const n=mesh(new THREE.ConeGeometry(.045,.22,12),'#ff8a1f',sm,0,1.38,.3);n.rotation.x=1.571}
const snow=G(street);{const r=rnd(77);for(let i=0;i<170;i++){const b=ball(snow,.014+r()*.018,'#ffffff',(r()-.5)*7,0,-3+r()*6,1,1,1,{emissive:'#ffffff',emissiveIntensity:.5});b.userData={y:r()*6,s:.4+r()*.6,x:b.position.x};b.castShadow=false}}
// dyrebutik
const shop=room(paper('#5a3f8a','#684c9c','stripe'),planks('#7a5238','#6c4630'),'#f0d49a');
sign(shop,'PET PLANET',3.2,.6,'#ffd23a','#3a1f55',0,4.55,-2.3,.66);sign(shop,'GOLDFISH  $1',1.7,.4,'#ff5a7a','#ffffff',0,3.9,-2.3,.6);
const tankFish=[];for(const y of[1.75,2.95])for(const x of[-1.55,0,1.55]){box(shop,1.4,.08,.7,'#3a2a4a',x,y-.52,-2.05,.02);box(shop,1.36,.98,.5,'#2f8fd0',x,y,-2.2,.04,{emissive:'#1a5a90',emissiveIntensity:.6});for(let i=0;i<2;i++){const f=fish();f.scale.setScalar(.8+((x+y)*7%3)*.08);f.userData.base=[x+(i?.25:-.2),y+(i?.2:-.18),-1.86,i*2.3+x+y];shop.add(f);tankFish.push(f)}box(shop,1.4,.07,.56,'#222a3a',x,y+.52,-2.18,.02)}
// soveværelse / dørklokke: bruger gang og stue
scene.add(hall,liv,kit,bath,street,shop);

// ---------- ting ----------
const B=bowl(true,'GERALD'),Be=bowl(true,'GERALD'),F=fish();
const table=G();box(table,1.45,.12,.85,'#a8734a',0,1.0,0,.04);for(const s of[-1,1])box(table,.11,1,.65,'#855634',s*.6,.5,0,.03);shadow(table,1.0);
const sandwich=G();{cyl(sandwich,.34,.3,.04,'#f4f7ff',0,0,0);const bread='#e8b56a';box(sandwich,.42,.07,.36,bread,0,.06,0,.03);box(sandwich,.45,.035,.39,'#5fb04a',0,.11,0,.015);box(sandwich,.43,.045,.37,'#e8707a',0,.15,0,.02);box(sandwich,.44,.03,.38,'#ffd23a',0,.19,0,.01);box(sandwich,.42,.08,.36,bread,0,.25,0,.035);tube(sandwich,[[0,.28,0],[0,.48,0]],.008,'#8a5a3a');sign(sandwich,'4 GERALD',.3,.11,'#ffffff','#b8392f',.14,.45,0,.7,{side:2})}
const cracker=G();{ball(cracker,.17,'#f59a1e',.03,0,0,1.3,.9,.4,{roughness:.9});const c=mesh(new THREE.ConeGeometry(.15,.2,3),'#f59a1e',cracker,-.24,0,0,{roughness:.9});c.rotation.z=-1.571;c.scale.z=.35;ball(cracker,.022,'#5a2a05',.12,.04,.075);tube(cracker,[[.1,-.05,.072],[.15,-.07,.065],[.19,-.04,.055]],.01,'#5a2a05')}
const stroller=G();{const c='#3a4fa0';box(stroller,1.1,.45,.75,c,0,1.0,0,.22);const hood=mesh(new THREE.SphereGeometry(.48,32,16,0,6.3,0,1.571),'#4a62c0',stroller,-.42,1.2,0,{side:2});hood.scale.z=.8;hood.rotation.z=.55;for(const x of[-.42,.42])for(const z of[-.36,.36]){const w=mesh(new THREE.TorusGeometry(.2,.055,10,28),'#20222c',stroller,x,.25,z);ball(stroller,.06,'#c9c9d2',x,.25,z);tube(stroller,[[x,.25,z],[x*.5,.85,z]],.028,'#c9c9d2')}tube(stroller,[[.5,1.15,-.3],[.95,1.6,-.3],[.95,1.6,.3],[.5,1.15,.3]],.035,'#c9c9d2');shadow(stroller,.8)}
const bell=G();{box(bell,.9,1.2,.16,'#f1e6d2',0,0,-.06,.1);const c=cyl(bell,.27,.27,.12,'#c9952e',0,0,.05,{metalness:.8,roughness:.3});c.rotation.x=1.571;const b=cyl(bell,.16,.16,.14,'#fbf7ef',0,0,.1);b.rotation.x=1.571;bell.userData.b=b;sign(bell,'MAX',.5,.16,'#c9952e','#3a2418',0,.4,.03,.75);const fg=G(bell,.0,0,.5);cap(fg,.12,.55,'#dd9f77',.3,-.3,.05,.82);ball(fg,.24,'#dd9f77',.55,-.55,.05);cap(fg,.2,.6,'#d29a2e',.9,-.9,0,.82);bell.userData.finger=fg}
const Zs=[0,1,2].map(i=>sign(scene,'Z',.34+i*.1,.34+i*.1,'#00000000','#ffffff',0,0,0,.9,{transparent:true,emissive:'#99aaff',emissiveIntensity:.8,depthWrite:false}));
scene.add(B,Be,F,sandwich,cracker,table,stroller,bell,me.g,bruno.g,lady.g);

// ---------- ekstra ting ----------
const doorway=G(hall,.85,0,0);{const t=ctex(256,512,c=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#101a48');g.addColorStop(.75,'#46548f');g.addColorStop(.75,'#dce4f8');g.addColorStop(1,'#c4cfec');c.fillStyle=g;c.fillRect(0,0,256,512);c.fillStyle='#1d4636';for(const[x,y,s]of[[50,380,1],[200,390,1.3],[130,370,.7]]){c.beginPath();c.moveTo(x,y-150*s);c.lineTo(x-48*s,y);c.lineTo(x+48*s,y);c.fill()}c.fillStyle='#fff';const r=rnd(12);for(let i=0;i<60;i++){c.beginPath();c.arc(r()*256,r()*380,1+r()*1.6,0,7);c.fill()}});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.25,4.4),new THREE.MeshBasicMaterial({map:t}));m.position.set(0,2.2,-2.15);doorway.add(m);const d=G(doorway,-1.18,0,-2.1);d.rotation.y=-3.02;box(d,2.2,4.4,.12,'#b8392f',1.1,2.2,0);ball(d,.1,'#f0c84a',1.95,2.2,.12)}
const flakes=G(doorway);{const r=rnd(44);for(let i=0;i<55;i++){const b=ball(flakes,.012+r()*.022,'#ffffff',(r()-.5)*2.1,0,-2.1,1,1,1,{emissive:'#ffffff',emissiveIntensity:.8});b.castShadow=false;b.userData={x:b.position.x,y:r()*4.2,s:.3+r()*.45}}}
const xmas=G(liv,-2.75,0,-1.75);{cyl(xmas,.2,.24,.4,'#5a3a28',0,.2,0);for(let i=0;i<4;i++)mesh(new THREE.ConeGeometry(1.05-i*.19,1.05,20),'#2c6b45',xmas,0,.85+i*.62,0);const cols=['#ff4a4a','#ffd23a','#4aa8ff','#ff9ad0'];const r=rnd(19);for(let i=0;i<34;i++){const h=r(),a=r()*3.14,y=.55+h*2.4,q=.95*(1-h*.75);ball(xmas,.07,cols[i%4],Math.cos(a)*q,y,Math.sin(a)*q*.85+.05,1,1,1,{emissive:cols[i%4],emissiveIntensity:1.1})}ball(xmas,.17,'#ffd23a',0,3.55,0,1,1,.5,{emissive:'#ffc020',emissiveIntensity:1.5});glow(xmas,'#ffd060',1.1,0,3.55,.2,.6)}
{const l=G(liv,1.75,0,-1.7);cyl(l,.05,.05,1.7,'#3a3038',0,.85,0);cyl(l,.28,.45,.5,'#ffdf9e',0,1.85,0,{emissive:'#ffb54a',emissiveIntensity:.8});glow(l,'#ffb060',2.2,0,1.85,.4,.45)}
const hand=G(scene);{cap(hand,.09,.4,'#eeac84',.34,0,0,1.571);ball(hand,.2,'#eeac84',.72,-.03,0,1.1,1,.8);cap(hand,.19,.6,'#2f9c74',1.2,-.12,0,1.75)}
const ocean=G(scene);{box(ocean,1.25,.95,.07,'#fbf7ef',0,0,0,.03);const t=ctex(300,220,c=>{c.fillStyle='#9fdcf5';c.fillRect(0,0,300,220);c.fillStyle='#ffd23a';c.beginPath();c.arc(240,55,30,0,7);c.fill();for(let i=0;i<3;i++){c.fillStyle=['#3fa0d8','#2c84c0','#1d689f'][i];c.beginPath();c.moveTo(0,110+i*35);for(let x=0;x<=300;x+=30)c.quadraticCurveTo(x+15,90+i*35,x+30,110+i*35);c.lineTo(300,220);c.lineTo(0,220);c.fill()}});const m=new THREE.Mesh(new THREE.PlaneGeometry(1.13,.83),tmat(t));m.position.z=.04;ocean.add(m)}
const notes=[0,1,2].map(()=>sign(scene,'♪',.4,.4,'#00000000','#ffffff',0,0,0,.9,{transparent:true,emissive:'#ffd060',emissiveIntensity:1,depthWrite:false}));
scene.add(hand,ocean);

// ---------- instruktøren: laver skuespil, kamera og rekvisitter ud fra manus ----------
const seg=tl.seg,words=seg.flatMap(g=>g.words),ENV=tl.env,FPS=30,END=tl.end;
const clamp=x=>Math.max(0,Math.min(1,x)),io=Easing.inOut(Easing.cubic),oc=Easing.out(Easing.cubic);
const sp=(dt,c)=>dt<=0?0:spring({frame:dt*FPS,fps:FPS,config:c});
const SOFT={damping:11,stiffness:130,mass:.8},ARM={damping:9,stiffness:150,mass:.8},EYE={damping:24,stiffness:420,mass:.5},SLOW={damping:30,stiffness:30,mass:1.2};
const DEF={lid:.45,brow:0,browL:0,lx:0,ly:0,mo:0,o:0,grin:0,sad:0,tilt:0,turn:0,pitch:0,lean:0,l:.2,r:-.2,lf:0,rf:0,pop:0,squash:0};
const CFG={lid:EYE,lx:EYE,ly:EYE,pop:ARM,l:ARM,r:ARM,lf:ARM,rf:ARM},LAG={tilt:.05,turn:.04,pitch:.06,l:.02,r:.04,lf:.02,rf:.04,brow:.01};
const PEOPLE={max:me,bruno,dee:lady};
const TR=new Map(Object.values(PEOPLE).map(p=>[p,[]]));
const sample=(p,key,t)=>{let v=DEF[key],goal=DEF[key];for(const K of TR.get(p)){if(!(key in K.pose))continue;const d=K.pose[key]-goal;goal=K.pose[key];
  if(K.cut){if(t>=K.t)v=goal;continue}
  v+=d*sp(t-K.t-(LAG[key]||0),K.slow?SLOW:CFG[key]||SOFT);
  const a=t-(K.t-.14);if(a>0&&a<.14&&(key==='l'||key==='r'||key==='pitch'||key==='lean'))v-=d*.14*Math.sin(a/.14*Math.PI)}return v};
// færdige udtryk. A(t0,t1) giver en liste af [tid, posering, valg]
const loop=(t0,t1,step,a,b)=>{const out=[];for(let t=t0,i=0;t<t1&&i<40;t+=step,i++)out.push([t,i%2?b:a]);return out};
const HOLD={l:.55,lf:-1.15,r:-.55,rf:-1.15};
const ACTIONS={
  idle:t=>[[t,{}]],
  tired:(a,b)=>[[a,{lid:.95,brow:-.15,pitch:.05}],[a+(b-a)*.35,{lid:1.55,pitch:.32,tilt:.16},{slow:1}],[a+(b-a)*.75,{lid:.15,brow:.9,pitch:-.1,tilt:0,pop:.3}]],
  yawn:a=>[[a,{lid:1.68,mo:1,o:1,pitch:-.3,brow:.8,r:-2.4,rf:-.6,l:1.4}],[a+.9,{lid:1.0,mo:0,o:0,pitch:.1,brow:0,r:-.2,rf:0,l:.2}]],
  sleep:a=>[[a,{lid:1.68,pitch:.32,tilt:.28,brow:.2},{slow:1}]],
  shock:a=>[[a,{lid:-.25,brow:1.3,pop:1.15,mo:1,o:1,l:1.9,r:-1.9,lf:-.3,rf:-.3,lean:-.24,pitch:-.12,squash:-.12}],[a+.12,{squash:.06}],[a+.5,{pop:.45,mo:.3,squash:0,l:1.2,r:-1.2}]],
  panic:(a,b)=>[[a,{lid:-.2,brow:1.2,pop:.7,sad:.6,lean:0}],...loop(a,b,.17,{l:2.7,r:-.7,mo:.8,tilt:-.22,turn:-.25,lx:-.9},{l:.7,r:-2.7,mo:.35,tilt:.22,turn:.25,lx:.9})],
  cry:(a,b)=>[[a,{lid:1.68,sad:1,brow:1.2}],...loop(a,b,.2,{mo:.8,pitch:-.12,l:.7,r:-.7,lf:-1.1,rf:-1.1},{mo:.3,pitch:.2,l:.4,r:-.4,lf:-.9,rf:-.9})],
  happy:(a,b)=>[[a,{grin:1,brow:.8,lid:.2,pop:.15}],...loop(a,b,.22,{l:1.1,r:-.5,tilt:.14,squash:.05},{l:.5,r:-1.1,tilt:-.14,squash:-.03})],
  proud:a=>[[a,{lid:1.68,grin:1,pitch:-.24,brow:.8,l:1.0,lf:-.8,r:-1.0,rf:-.8,lean:-.1}]],
  sad:a=>[[a,{sad:1,brow:1,pitch:.24,ly:-.8,lid:.65,l:.08,r:-.08,squash:.06}]],
  angry:(a,b)=>[[a,{brow:-1.1,lid:.55,lean:.2,l:.7,r:-.7,lf:-.4,rf:-.4,mo:.15}],...loop(a+.2,b,.16,{tilt:.04},{tilt:-.04})],
  suspicious:a=>[[a,{lid:.92,browL:1.3,brow:-.2,lean:.2,lx:.9,turn:.2}],[a+.6,{lx:-.6},{slow:1}]],
  think:a=>[[a,{r:-1.3,rf:-2.1,ly:.85,lx:-.7,tilt:.22,brow:.7,browL:.8,mo:.1,o:1}]],
  nod:(a,b)=>[[a,{lid:1.68,grin:1,brow:.5}],...loop(a,b,.16,{pitch:.34,squash:.04},{pitch:-.14,squash:-.02})],
  no:(a,b)=>[[a,{brow:.6,sad:.4}],...loop(a,b,.17,{turn:.42},{turn:-.42})],
  point:a=>[[a,{r:-1.5,rf:-1.35,lean:.2,brow:.9,mo:.25,lid:.15,pop:.2}]],
  shrug:a=>[[a,{l:1.3,r:-1.3,lf:-.4,rf:-.4,brow:1.1,tilt:.24,grin:.4,squash:-.06}]],
  wave:(a,b)=>[[a,{grin:1,brow:.6,lid:.2}],...loop(a,b,.18,{r:-2.8},{r:-2.1})],
  sing:(a,b)=>[[a,{lid:1.68,brow:1}],...loop(a,b,.26,{mo:.9,o:1,tilt:.3,l:2.0,r:-.9,squash:-.04},{mo:.4,o:0,tilt:-.3,l:.9,r:-2.0,squash:.05})],
  offer:a=>[[a,{...HOLD,grin:1,brow:.6,lid:.15,lean:.1}]],
  show:a=>[[a,{...HOLD,grin:1,brow:.9,lid:.15,pop:.25,tilt:.1}]],
  hold:a=>[[a,{...HOLD}]],
  reach:a=>[[a,{r:-.9,rf:-1.4,lean:.26,brow:.6,lx:.8,ly:-.5}]],
  cheer:(a,b)=>[[a,{grin:1,brow:1,lid:.1,pop:.4,mo:.5}],...loop(a,b,.2,{l:2.8,r:-2.8,squash:-.08},{l:2.3,r:-2.3,squash:.08})],
  stare:a=>[[a,{lid:-.1,pop:.35,brow:.3,lean:.28,pitch:.12,lx:.85,ly:-.55},{slow:1}]],
  talk:a=>[[a,{brow:.6,lid:.25,r:-1.2,rf:-.6,lean:.08}]],
};
const RESET={...DEF};
const JUMPS=[],QT=[],FX=[],SHOTS=[];
const B_=tl.b.map((x,i)=>({say:x[0],...(x[1]||{}),i}));
let prevSet=null,cast={},night=false,props=[],fishState='swim',stillAt=0;
for(const b of B_){
  const t0=b.i?seg[b.i].start-.06:0,t1=b.i+1<B_.length?seg[b.i+1].start-.06:END,set=b.set||prevSet||'living',moved=set!==prevSet;
  if(moved){cast={};props=[]}
  const mentioned=Object.keys(PEOPLE).filter(n=>b[n]!==undefined);
  if(b.cast)cast=Object.fromEntries(b.cast.map(n=>[n,cast[n]||'idle']));
  for(const n of mentioned)cast[n]=b[n];
  if(!Object.keys(cast).length&&!b.cast)cast={max:'idle'};
  night=moved?!!b.night:b.night??night;if(b.props)props=b.props;
  if(b.fish&&b.fish!==fishState){fishState=b.fish;if(b.fish==='still')stillAt=t0}
  for(const[n,p] of Object.entries(PEOPLE)){if(!(n in cast))continue;const fresh=moved||mentioned.includes(n);
    if(moved)TR.get(p).push({t:t0,pose:{...RESET},cut:1});
    if(fresh){const act=ACTIONS[cast[n]];if(!act)throw Error('ukendt udtryk '+cast[n]);
      if(!moved)TR.get(p).push({t:t0-.001,pose:{...RESET}});
      for(const[t,pose,o] of act(t0+.02,t1))TR.get(p).push({t,pose,...o});
      if(cast[n]==='shock'||cast[n]==='cheer')JUMPS.push([p,t0+.05,cast[n]==='cheer'?3:1])}}
  // hvem taler højt i citationstegn
  let q=0,inQ=false;const who=[].concat(b.who||'max');
  for(const w of seg[b.i].words){const open=w.w.startsWith('"');if(open)inQ=true;if(inQ)QT.push([w.t,w.e,PEOPLE[who[Math.min(q,who.length-1)]]]);if(inQ&&/"[.,!?]*$/.test(w.w)&&!(open&&w.w.length<2)){inQ=false;q++}}
  // billeder: "max", "max!" (tæt på), "two", "wide", "fish", "bell", "clock" ... evt. med "@ord"
  const ws=seg[b.i].words,dur=t1-t0,names=Object.keys(cast);
  let cams=b.cam?[].concat(b.cam):[moved?'wide':names[0]||'wide'];
  if(!b.cam&&dur>2)cams.push((names[0]||'max')+'!');
  if(cams.length===1&&dur>2.6&&!['bell','clock'].includes(cams[0]))cams.push(cams[0].endsWith('!')?cams[0].slice(0,-1):cams[0]+'!');
  const norm=w=>w.toLowerCase().replace(/[^a-z']/g,''),starts=cams.map((c,k)=>{if(!k)return t0;const at=c.split('@')[1];
    if(at){const w=ws.find(w=>norm(w.w)===at.toLowerCase());if(w)return w.t-.05}
    const want=t0+dur*k/cams.length;let best=want,bd=9;ws.forEach((w,j)=>{const d=Math.abs(w.t-want)-(j&&/[.,!?]"?$/.test(ws[j-1].w)?.25:0);if(d<bd){bd=d;best=w.t-.05}});return best});
  cams.forEach((c,k)=>SHOTS.push({t:starts[k],cam:c.split('@')[0],set,night,cast:{...cast},props:[...props],fish:fishState,stillAt,fx:k===cams.length-1?[].concat(b.fx||[]):b.fx==='shake'&&!k?['shake']:[],beat:t0,end:t1}));
  prevSet=set;
}
SHOTS.sort((a,b)=>a.t-b.t);SHOTS[0].t=0;
for(const a of TR.values())a.sort((x,y)=>x.t-y.t);
const talkAt=(p,t)=>{if(!QT.some(q=>q[2]===p&&t>=q[0]&&t<q[1]+.06))return 0;const f=Math.round(t*FPS);return(ENV[f]||0)*.6+(ENV[f-1]||0)*.25+(ENV[f+1]||0)*.15};
const act=(p,t,off,sit)=>{const q={};for(const key in DEF)q[key]=sample(p,key,t);const e=talkAt(p,t),br=Math.sin(t*2.6+off*1.7);
  const per=2.3+off*.4,d=((t+off*.9+Math.sin(Math.floor((t+off*.9)/per))*.5)%per)/.15,blink=d<1?Math.sin(d*Math.PI):0;
  p.set({...q,lid:q.lid+(1.68-q.lid)*blink,mouth:Math.max(q.mo,e>.06?Math.min(1,.2+e*1.1):0),talk:e,sit},t);
  p.body.rotation.x=q.lean;p.body.rotation.z=Math.sin(t*1.1+off)*.022;p.body.scale.y=1+br*.014+e*.03-q.squash;p.body.scale.x=p.body.scale.z=1+q.squash*.6;
  p.head.rotation.x+=q.pitch+e*.1*Math.sin(t*9)+q.lean*.6;p.head.position.z=q.lean*1.6;p.head.position.y=2.42+br*.025-Math.abs(q.lean)*.14-q.squash*1.6;p.head.scale.set(1+q.squash*.5,1-q.squash*.7,1+q.squash*.5).multiplyScalar(1+q.pop*.12);
  p.arms[0].rotation.z+=br*.03;p.arms[1].rotation.z-=br*.03;p.eyes.forEach(E=>{E.brow.position.y+=e*.09+(E.s<0?q.browL:-q.browL*.4)*.12+q.pop*.1})};

// ---------- nye ting ----------
const prop=fn=>{const g=G(scene);fn(g);g.visible=false;return g};
const THINGS={sandwich,cracker,stroller,
  mug:prop(g=>{cyl(g,.22,.2,.46,'#e8574a',0,.23,0);const h=mesh(new THREE.TorusGeometry(.13,.04,10,24),'#e8574a',g,.25,.24,0);cyl(g,.19,.19,.02,'#5a3218',0,.455,0)}),
  phone:prop(g=>{box(g,.34,.64,.07,'#20222c',0,.32,0,.05);box(g,.29,.54,.02,'#8fd4ff',0,.33,.04,.02,{emissive:'#3a86c8',emissiveIntensity:.8});for(const[x,y,w,c]of[[-.04,.48,.17,'#ffffff'],[.04,.37,.17,'#34c759'],[-.05,.26,.14,'#ffffff']])box(g,w,.07,.02,c,x,y,.055,.01)}),
  pizza:prop(g=>{box(g,1.0,.1,1.0,'#d9a15c',0,.05,0,.02);cyl(g,.42,.42,.05,'#ffd23a',0,.13,0);for(let i=0;i<7;i++)cyl(g,.07,.07,.03,'#d8432f',Math.cos(i*.9)*.25,.17,Math.sin(i*.9)*.25)}),
  present:prop(g=>{box(g,.7,.6,.7,'#2f8fd0',0,.3,0,.04);box(g,.12,.62,.72,'#ffd23a',0,.3,0,.02);box(g,.72,.62,.12,'#ffd23a',0,.3,0,.02);for(const s of[-1,1])ball(g,.13,'#ffd23a',s*.12,.66,0,1.2,.7,.7)}),
  cake:prop(g=>{cyl(g,.45,.45,.34,'#f4a9c0',0,.17,0);cyl(g,.46,.46,.08,'#fbf7ef',0,.36,0);for(let i=-1;i<2;i++){cyl(g,.025,.025,.2,'#4aa8ff',i*.18,.5,0);ball(g,.045,'#ffb020',i*.18,.63,0,1,1.4,1,{emissive:'#ff9010',emissiveIntensity:1.6})}}),
  duck:prop(g=>{ball(g,.24,'#ffd23a',0,.22,0,1.2,.9,1);ball(g,.15,'#ffd23a',.17,.45,0);ball(g,.07,'#ff8a1f',.33,.43,0,1.4,.6,1);ball(g,.025,'#111111',.26,.5,.11)}),
};
const mark=(txt,col)=>sign(scene,txt,.6,.8,'#00000000',col,0,0,0,.95,{transparent:true,emissive:col,emissiveIntensity:.9,depthWrite:false});
const bang=mark('!','#ffd23a'),ques=mark('?','#8fd4ff');
const DROPS=[...Array(8)].map(()=>{const m=ball(scene,.075,'#8fd4ff',0,0,0,1,1.5,1,{transparent:true,opacity:.85,emissive:'#3a86c8',emissiveIntensity:.5});m.visible=false;return m});

const PLACE={ // [x,y,z,drejning]
  door:{max:[-.85,0,-.5,.45],bruno:[.85,0,-1.2,-.3],dee:[.1,0,.1,-.1],w:[0,1.95,-.8,11]},
  living:{max:[-.55,.42,-1.3,0],bruno:[1.15,-.2,-.7,-.45],dee:[-1.75,0,-.5,.5],w:[0,1.8,-.6,10.8]},
  kitchen:{max:[-.65,0,-.3,.25],bruno:[.85,0,-.5,-.35],dee:[-1.8,0,.1,.5],w:[0,1.85,-.5,11]},
  bath:{max:[-1.05,0,.45,.45],bruno:[1.2,0,.5,-.45],dee:[0,0,.9,0],w:[0,1.75,-.4,11]},
  street:{max:[-.7,0,0,.3],bruno:[1.0,0,-.3,-.4],dee:[-1.9,0,-.5,.55],w:[0,1.9,0,11]},
  shop:{max:[-.65,0,.2,.3],bruno:[.95,0,0,-.35],dee:[-1.8,0,0,.5],w:[0,2.1,-.5,11.5]},
};
const SETOF={door:hall,living:liv,kitchen:kit,bath,street,shop};
const all=[hall,liv,kit,bath,street,shop,B,Be,F,table,bell,hand,ocean,doorway,...Zs,...notes,me.g,bruno.g,lady.g,bang,ques,...Object.values(THINGS)];
const put=(o,x=0,y=0,z=0,ry=0)=>{o.visible=true;o.position.set(x,y,z);o.rotation.y=ry};
const fishAt=(t,x,y,z,state,stillAt,amp=1)=>{const still=state==='still'||state==='asleep',tau=.4,dt=Math.max(0,t-stillAt),fast=state==='wild'?4.5:2.2;
  const a=still?fast*stillAt+fast*tau*(1-Math.exp(-dt/tau)):fast*t,m=still?Math.exp(-dt/tau):1,face=still?sp(dt-.2,SLOW):0,ry=-a-1.571,rest=-1.571+Math.round((ry+1.571)/(2*Math.PI))*2*Math.PI;
  put(F,x+Math.cos(a)*.17*amp*(1-face),y+Math.sin(a*2)*.05*m+Math.sin(t*1.4)*.015*face+(state==='wild'?Math.abs(Math.sin(t*7))*.14:0),z+Math.sin(a)*.1*amp*(1-face)+.07*face,ry+(rest-ry)*face);
  F.userData.tail.rotation.y=Math.sin(t*19)*.55*m;F.rotation.z=Math.sin(t*3)*.08*m};
const vg=x2.createRadialGradient(W/2,H*.45,W*.4,W/2,H*.45,H*.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(30,8,30,.45)');

return t=>{
  let i=SHOTS.length-1;while(SHOTS[i].t>t)i--;const S=SHOTS[i],U=t-S.t,DUR=Math.max(.6,(SHOTS[i+1]?.t??END)-S.t),P=PLACE[S.set];
  for(const o of all)o.visible=false;for(const m of DROPS)m.visible=false;xmas.visible=true;
  for(const o of[F,B,me.g,bruno.g,lady.g,hand,ocean,...Object.values(THINGS)])o.rotation.set(0,0,0),o.position.set(0,0,0),o.scale.setScalar(1);
  F.scale.setScalar(1.14);bruno.g.scale.setScalar(1.04);table.scale.set(1,1,1);THINGS.sandwich.scale.setScalar(.85);
  lamp.intensity=S.set==='street'?0:6;lamp.color.set(0xffb060);lamp.position.set(2.2,3.2,-.6);hemi.intensity=.7;hemi.color.set(0xffdcc0);hemi.groundColor.set(0x5a3a5a);key.intensity=2.3;key.color.set(0xffc58c);rim.intensity=1.6;
  lclock.h.rotation.z=-.8;lclock.m.rotation.z=-t*.4;
  if(S.night){lamp.intensity=2.5;lamp.position.set(.6,1.8,.8);lamp.color.set(0x88a8ff);hemi.intensity=.3;hemi.color.set(0x8fa0ff);key.intensity=.9;key.color.set(0x90a8ff);rim.intensity=2;lclock.h.rotation.z=-2.094}
  SETOF[S.set].visible=true;
  if(S.set==='door'){doorway.visible=true;flakes.children.forEach(b=>{const d=b.userData;b.position.y=4.3-((d.y+t*d.s*1.6)%4.2);b.position.x=d.x+Math.sin(t+d.y*3)*.05})}
  if(S.set==='street')snow.children.forEach(b=>{const d=b.userData;b.position.y=6-((d.y+t*d.s*1.6)%6);b.position.x=d.x+Math.sin(t*.8+d.y)*.2});
  if(S.set==='bath'){foam.visible=true;bubbles.children.forEach(b=>{const d=b.userData;b.position.y=1.1+(d.y+t*d.s*1.4)%2.6;b.position.x=d.x+Math.sin(t+d.y*4)*.08})}
  if(S.set==='shop')tankFish.forEach(f=>{const[x,y,z,ph]=f.userData.base,a=t*2.2+ph;f.position.set(x+Math.sin(a)*.22,y+Math.sin(a*2.1)*.05,z);f.rotation.y=Math.cos(a)>0?0:3.14;f.userData.tail.rotation.y=Math.sin(t*17+ph)*.5});
  // figurer
  const has=n=>n in S.cast;let off=0;
  for(const[n,p] of Object.entries(PEOPLE)){off++;if(!has(n))continue;const[x,y,z,ry]=P[n],standing=['cheer','shock','panic','sing','cry','wave'].includes(S.cast[n]),sit=S.set==='living'&&n==='max'&&!standing?1:0;
    put(p.g,x,sit?y:S.set==='living'&&n==='max'?0:y,sit||!(S.set==='living'&&n==='max')?z:-.55,ry);act(p,t,off,sit);
    const solo=S.cam.replace('!','');if(solo!==n&&PEOPLE[solo]&&has(solo))p.g.position.x+=Math.sign(x-P[solo][0])*1.1; // de andre rykkes ud af nærbilledet
    for(const[jp,j0,c] of JUMPS)if(jp===p){const d=(t-j0)/.34;if(d>0&&d<c)p.g.position.y+=Math.abs(Math.sin(d*Math.PI))*.3*(1-d/c*.5)}
    if(S.cast[n]==='cry')for(let k=0;k<4;k++){const m=DROPS[k+(n==='max'?0:4)],s=k%2?1:-1,d=(t*2.2+k*.25)%1;m.visible=true;m.position.set(p.g.position.x+s*(.34+d*.75),p.g.position.y+2.55+Math.sin(d*3.14)*.35-d*d*1.2,p.g.position.z+.8)}}
  // fisk og ting. navn eller navn@sted (table, max, bruno, dee, stroller, floor)
  const holder=n=>{const p=PEOPLE[n],r=p.g.rotation.y;return[p.g.position.x+Math.sin(r)*.95,p.g.position.y+1.42,p.g.position.z+Math.cos(r)*.95]};
  const tx=S.set==='living'?.45:.25,tz=S.set==='living'?-.05:.45;let onTable=false,fishPos=[tx,1.14,tz],main=null;
  const useTable=()=>{if(!onTable){put(table,tx,0,tz);table.scale.set(1,.68,1);onTable=true}};
  for(const item of S.props){const[name,where='table']=item.split('@');
    if(name==='fish'){
      if(where==='bath'){fishPos=[0,1.19,-.55];fishAt(t,0,1.17,-.55,S.fish,S.stillAt,4);F.scale.setScalar(1.6)}
      else{if(where==='table'){useTable();put(B,tx,1.19,tz);fishPos=[tx,1.11,tz]}
        else if(where==='stroller'){put(B,.25,1.45,.4);fishPos=[.25,1.37,.4]}
        else{if(!has(where))continue;const[x,y,z]=holder(where);put(B,x,y,z);fishPos=[x,y-.08,z]}
        if(S.fish==='wild')B.rotation.z=Math.sin(t*23)*.09;fishAt(t,...fishPos,S.fish,S.stillAt)}
      continue}
    if(name==='picture'){const[x,y,z]=has(where)?holder(where):[tx,1.7,tz];const g=sp(U,ARM);put(ocean,x,y+.35*g,z+.1);ocean.rotation.z=(1-g)*.7+Math.sin(t*5)*.05;ocean.scale.setScalar(.3+.7*g);main=[x,y+.35,z];continue}
    const o=THINGS[name];if(!o)throw Error('ukendt ting '+name);const g=sp(t-S.beat,ARM);
    if(name==='stroller'){put(o,.2,0,.4);main=[.2,1.2,.4];continue}
    let pos;if(where==='table'){useTable();pos=[tx+(S.props.some(p=>p.startsWith('fish'))?.95:0),.74,tz+.15]}
      else if(where==='floor')pos=[.3,.02,.9];else if(where==='bowl'){pos=[fishPos[0],fishPos[1]+.5,fishPos[2]]}
      else{if(!has(where))continue;const h=holder(where);pos=name==='phone'?[h[0]+.4,h[1]-.5,h[2]]:[h[0],h[1]-.15,h[2]]}
    const held=name==='phone'&&where!=='table'&&where!=='floor'; // telefonen holdes under ansigtet og falder ikke ind forbi det
    put(o,pos[0],pos[1]+(held?0:(1-g)*1.2+Math.sin(g*3.14)*.2),pos[2]);if(name==='sandwich')o.children.slice(-2).forEach(c=>c.visible=S.props.some(p=>p.startsWith('fish')));if(name==='cracker')o.rotation.y=(1-g)*12;o.rotation.z=Math.sin(t*4)*.02;o.scale.setScalar((name==='sandwich'?.85:1)*(.4+.6*g));main=[pos[0],pos[1]+.25,pos[2]]}
  if(S.props.some(p=>p.startsWith('fish'))&&S.fish==='asleep')Zs.forEach((m,k)=>{const d=(t*.8+k/3)%1;m.visible=true;m.position.set(fishPos[0]+.3+d*.6+Math.sin(d*6)*.08,fishPos[1]+.55+d*.9,fishPos[2]+.45);m.material.opacity=Math.sin(d*3.14);m.scale.setScalar(.6+d*.6)});
  if(Object.values(S.cast).includes('sing')){const p=PEOPLE[Object.keys(S.cast).find(n=>S.cast[n]==='sing')];notes.forEach((m,k)=>{const d=(t*1.1+k/3)%1;m.visible=true;m.position.set(p.g.position.x-.8+k*.8+Math.sin(d*8)*.1,p.g.position.y+2.6+d*1.1,p.g.position.z+.5);m.material.opacity=Math.sin(d*3.14)})}
  // kamera: et ryk ind ved hvert klip, derefter stille og roligt tættere på
  const cam_=(c,d,yaw=0,up=.09)=>{const q=io(clamp(U/DUR)),punch=S.fx.includes('zoom')?.2:.09;let D=d*(1+punch*(1-oc(clamp(U/.2)))-.08*q);
    const sh=S.fx.includes('shake')?Math.exp(-U*3)*.16:0,sx=Math.sin(t*61)*sh,sy=Math.sin(t*47)*sh;
    cam.position.set(c[0]+Math.sin(yaw)*D+sx,c[1]+D*up+sy,c[2]+Math.cos(yaw)*D);cam.lookAt(c[0]+sx,c[1]+sy,c[2]);cam.rotateZ(S.fx.includes('tilt')?.09:0)};
  const tight=S.cam.endsWith('!'),name=S.cam.replace('!',''),hy=p=>p.g.position.y+2.42*p.g.scale.y;
  if(PEOPLE[name]&&has(name)){const p=PEOPLE[name],x=p.g.position.x,side=i%2?.12:-.12;
    tight?cam_([x,hy(p)-.45,p.g.position.z],6.2,side,.05):cam_([x*.85,hy(p)-.8,p.g.position.z],8.1,side)}
  else if(name==='fish'){if(S.set==='bath')cam_([0,1.15,-.6],tight?3.2:4.6,0,.55);else cam_([fishPos[0],fishPos[1]-(tight?.1:.2),fishPos[2]],tight?3.2:4.4,0,.07)}
  else if(name==='prop'&&main)cam_(main,tight?3:4.2,0,.12);
  else if(name==='two'){const ps=Object.keys(S.cast).map(n=>PEOPLE[n]),x=ps.reduce((s,p)=>s+p.g.position.x,0)/ps.length;cam_([x,1.85,-.6],tight?8.4:9.6,i%2?.14:-.14)}
  else if(name==='bell'){for(const o of all)o.visible=false;hall.visible=true;put(bell,0,2.2,0);const c=(U*2.4+.35)%1,press=c<.35?oc(c/.35):c<.55?1:1-io((c-.55)/.45);bell.userData.finger.position.set(.35-.35*press,-.35+.35*press,.45);bell.userData.b.position.z=press>.9?.04:.11;cam_([.15,2.05,0],tight?3.4:4.4,Math.sin(t*40)*(press>.9?.02:0),.03)}
  else if(name==='clock'){for(const o of all)o.visible=false;liv.visible=true;xmas.visible=false;lclock.m.rotation.z=-U*9;lclock.h.rotation.z=-U*1.4-.8;cam_([-2.7,2.7,-2.3],tight?4:5.6,.1,.03)}
  else if(name==='tap'){const c=(U*4)%1,s=c<.6?oc(c/.6):1-(c-.6)/.4;put(hand,fishPos[0]+.5+s*.3,fishPos[1]+.15,fishPos[2]+.4);if(c<.14)B.rotation.z=.04;cam_([fishPos[0]+.35,fishPos[1]-.1,fishPos[2]],4.4,0,.1)}
  else cam_(P.w.slice(0,3),P.w[3],tight?.16:0,.1);
  // udråbstegn, spørgsmålstegn og svedperler over den, det handler om
  const tg=PEOPLE[name]&&has(name)?PEOPLE[name]:PEOPLE[Object.keys(S.cast)[0]];
  if(tg&&tg.g.visible){const x=tg.g.position.x,y=hy(tg),z=tg.g.position.z;
    for(const[f,m] of[['!',bang],['?',ques]])if(S.fx.includes(f)){const g=sp(U,ARM);put(m,x+.95,y+.75,z+.8);m.scale.setScalar(g*(1+Math.sin(t*14)*.06))}
    if(S.fx.includes('sweat'))for(let k=0;k<3;k++){const m=DROPS[k],d=(t*1.6+k/3)%1;m.visible=true;m.position.set(x+(k%2?.72:-.72),y+.5-d*.7,z+.75)}}
  cam.fov=34;cam.updateProjectionMatrix();R.render(scene,cam);x2.drawImage(R.domElement,0,0);x2.fillStyle=vg;x2.fillRect(0,0,W,H)};
}
