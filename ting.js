// Ting der dukker op, når stemmen nævner dem (Stickmind). Hver ting er tegnet i et felt på ca. 200x200 omkring (0,0)
// og får en lys kant som et klistermærke. Ny ting: tilføj den i TING og dens ord i TING_ORD.
const TI='#15161a';
const TING=(()=>{
  const F=(c,f,w=7)=>{if(f){c.fillStyle=f;c.fill()}if(w){c.strokeStyle=TI;c.lineWidth=w;c.stroke()}};
  const P=(c,pts,f,w,open)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(!open)c.closePath();F(c,f,w)};
  const R=(c,x,y,w,h,r,f,lw)=>{rr(c,x,y,w,h,r);F(c,f,lw)};
  const O=(c,x,y,r,f,w,ry)=>{c.beginPath();c.ellipse(x,y,r,ry||r,0,0,7);F(c,f,w)};
  const L=(c,pts,col,w)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col||TI;c.lineWidth=w||7;c.stroke()};
  const T=(c,s,x,y,px,col)=>{c.font='900 '+px+'px "Sofia Sans Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col||TI;c.fillText(s,x,y)};
  const wheel=(c,x,y,r)=>{O(c,x,y,r,'#2b2f38');O(c,x,y,r*.4,'#cfd6dd',0)};
  const drop=(c,x,y,s,f)=>{c.beginPath();c.moveTo(x,y-s);c.bezierCurveTo(x+s*1.1,y+s*.2,x+s*.7,y+s,x,y+s);c.bezierCurveTo(x-s*.7,y+s,x-s*1.1,y+s*.2,x,y-s);F(c,f||'#4db5ff')};
  const flame=(c,x,y,s)=>{for(const[k,f]of[[1,'#ff5a1f'],[.62,'#ffb01f'],[.32,'#fff0a0']]){c.beginPath();c.moveTo(x,y-s*1.25*k);c.bezierCurveTo(x+s*1.1*k,y-s*.2*k,x+s*.8*k,y+s*.7,x,y+s*.7);c.bezierCurveTo(x-s*.8*k,y+s*.7,x-s*1.1*k,y-s*.2*k,x,y-s*1.25*k);F(c,f,k===1?7:0)}};
  const person=(c,x,y,s,f)=>{c.beginPath();c.moveTo(x-s*.7,y+s*1.5);c.quadraticCurveTo(x-s*.7,y+s*.35,x,y+s*.35);c.quadraticCurveTo(x+s*.7,y+s*.35,x+s*.7,y+s*1.5);c.closePath();F(c,f);O(c,x,y,s*.52,TI,0);c.fillStyle='#fff';c.beginPath();c.arc(x-s*.12,y,s*.09,0,7);c.arc(x+s*.2,y,s*.09,0,7);c.fill()};
  const car=(c,f)=>{P(c,[[-60,-10],[-36,-52],[40,-52],[66,-10]],'#bfe6ff');R(c,-96,-12,192,50,14,f);wheel(c,-52,40,22);wheel(c,52,40,22);R(c,80,0,16,14,4,'#ffe27a',5)};
  return{
    bad(c){for(const[x,y,r]of[[-50,-32,18],[-14,-46,24],[28,-36,20]])O(c,x,y,r,'#fff',6);c.beginPath();c.moveTo(-90,-18);c.lineTo(90,-18);c.quadraticCurveTo(84,56,44,56);c.lineTo(-44,56);c.quadraticCurveTo(-84,56,-90,-18);F(c,'#eaf4fb');L(c,[[-50,58],[-56,76]],TI,12);L(c,[[50,58],[56,76]],TI,12);L(c,[[74,-20],[74,-66],[50,-66]],'#8b98a5',12)},
    hane(c){R(c,-80,-30,110,34,10,'#b9c4ce');c.beginPath();c.moveTo(20,-30);c.quadraticCurveTo(70,-30,70,30);c.lineTo(38,30);c.quadraticCurveTo(38,4,20,4);F(c,'#b9c4ce');R(c,-40,-72,60,16,8,'#e0453a');L(c,[[-10,-56],[-10,-32]],TI,12);drop(c,54,66,20)},
    vand(c){R(c,-22,-96,44,26,6,'#2f6fd6');c.beginPath();c.moveTo(-22,-68);c.quadraticCurveTo(-52,-50,-52,-20);c.lineTo(-52,76);c.quadraticCurveTo(-52,92,-36,92);c.lineTo(36,92);c.quadraticCurveTo(52,92,52,76);c.lineTo(52,-20);c.quadraticCurveTo(52,-50,22,-68);c.closePath();F(c,'#7cc8ff');R(c,-50,-4,100,44,2,'#fff',5);drop(c,0,18,14)},
    koel(c){R(c,-58,-96,116,192,12,'#dff0f7');L(c,[[-58,-26],[58,-26]]);L(c,[[36,-72],[36,-46]],TI,10);L(c,[[36,-4],[36,34]],TI,10);for(const a of[0,1,2]){c.save();c.translate(-14,38);c.rotate(a*Math.PI/3);L(c,[[-26,0],[26,0]],'#3fa9f5',7);c.restore()}},
    is(c){P(c,[[-38,8],[38,8],[0,96]],'#e0a458');O(c,-22,-14,34,'#ff9ec2');O(c,24,-14,34,'#fff3d6');O(c,2,-50,34,'#8b5a3c');O(c,6,-90,11,'#e0342b',5)},
    baby(c){c.beginPath();c.ellipse(0,32,58,60,0,0,7);F(c,'#8fd3ff');O(c,0,-38,42,TI,0);c.fillStyle='#fff';c.beginPath();c.arc(-13,-40,7,0,7);c.arc(15,-40,7,0,7);c.fill();O(c,2,-18,11,'#ff9ec2',4);L(c,[[-46,20],[46,46]],'#fff',9)},
    radio(c){L(c,[[56,-48],[82,-104]],TI,7);O(c,82,-104,7,'#e0342b',4);R(c,-90,-50,180,116,16,'#d9583b');O(c,-38,10,36,'#2b2f38');O(c,-38,10,14,'#8b98a5',4);R(c,14,-28,58,26,4,'#ffe9a8',5);L(c,[[40,-28],[40,-2]],'#e0342b',5);O(c,28,30,10,'#fff',5);O(c,58,30,10,'#fff',5)},
    noegle(c){c.save();c.rotate(-.6);O(c,-52,0,40,'#ffc93c');O(c,-52,0,15,'#fff',6);R(c,-16,-11,112,22,4,'#ffc93c');R(c,54,8,14,26,2,'#ffc93c');R(c,78,8,14,34,2,'#ffc93c');c.restore()},
    brev(c){c.save();c.rotate(-.06);R(c,-66,-86,132,172,6,'#fffaf0');for(let i=0;i<5;i++)L(c,[[-44,-54+i*28],[i===4?6:44,-54+i*28]],'#7b8794',7);c.restore()},
    liste(c){R(c,-68,-84,136,176,8,'#b9834a');R(c,-54,-68,108,146,4,'#fffaf0',5);R(c,-28,-98,56,26,8,'#8b98a5');for(let i=0;i<4;i++){L(c,[[-42,-36+i*30],[-34,-28+i*30],[-22,-44+i*30]],'#2ea35a',7);L(c,[[-8,-36+i*30],[40,-36+i*30]],'#7b8794',7)}},
    kort(c){c.save();c.rotate(.05);P(c,[[-92,-54],[-32,-70],[30,-54],[92,-70],[92,56],[30,72],[-32,56],[-92,72]],'#f4e4b8');L(c,[[-32,-70],[-32,56]],'#c9b27a',4);L(c,[[30,-54],[30,72]],'#c9b27a',4);c.setLineDash([14,12]);L(c,[[-66,40],[-30,0],[10,26],[48,-14]],'#2f6fd6',8);c.setLineDash([]);L(c,[[40,-34],[66,-6]],'#e0342b',11);L(c,[[66,-34],[40,-6]],'#e0342b',11);c.restore()},
    bro(c){c.fillStyle='#4db5ff';c.fillRect(-98,52,196,34);L(c,[[-60,-70],[-60,66]],'#a33b2c',14);L(c,[[60,-70],[60,66]],'#a33b2c',14);c.beginPath();c.moveTo(-98,-10);c.quadraticCurveTo(-76,-60,-60,-68);c.quadraticCurveTo(0,40,60,-68);c.quadraticCurveTo(76,-60,98,-10);c.strokeStyle='#d9583b';c.lineWidth=8;c.stroke();for(let x=-40;x<=40;x+=20)L(c,[[x,x*x/38-28],[x,14]],'#d9583b',4);R(c,-98,12,196,18,3,'#d9583b')},
    bus(c){R(c,-94,-62,188,106,16,'#ffc21f');for(let i=0;i<4;i++)R(c,-80+i*42,-44,32,34,4,'#bfe6ff',5);L(c,[[-94,8],[94,8]],TI,6);wheel(c,-52,46,24);wheel(c,52,46,24)},
    bil(c){car(c,'#e0453a')},
    lastbil(c){R(c,-96,-60,120,96,6,'#e9eef2');P(c,[[24,-34],[66,-34],[92,2],[92,36],[24,36]],'#ff8a1c');P(c,[[38,-22],[60,-22],[76,2],[38,2]],'#bfe6ff',5);wheel(c,-56,42,23);wheel(c,52,42,23)},
    traktor(c){R(c,-6,-74,58,62,6,'#bfe6ff');R(c,-30,-22,120,46,8,'#2ea35a');L(c,[[70,-22],[70,-64]],TI,10);wheel(c,-34,30,48);wheel(c,66,50,27)},
    helikopter(c){L(c,[[-70,-62],[96,-62]],TI,9);L(c,[[12,-60],[12,-36]],TI,10);P(c,[[-24,-14],[-98,-22],[-98,-46],[-86,-46],[-80,-30],[-20,-34]],'#e0453a');O(c,24,0,58,'#e0453a',7,38);c.beginPath();c.ellipse(46,-6,30,22,0,-1.6,1.6);c.closePath();F(c,'#bfe6ff',5);L(c,[[-22,54],[76,54]],TI,8);L(c,[[4,36],[0,54]],TI,7);L(c,[[46,36],[50,54]],TI,7)},
    fly(c){c.save();c.rotate(-.25);c.beginPath();c.ellipse(0,0,96,24,0,0,7);F(c,'#eef3f7');P(c,[[-10,2],[34,2],[-22,70],[-46,70]],'#3a86ff');P(c,[[-84,-8],[-62,-12],[-82,-58],[-100,-58]],'#3a86ff');for(let i=0;i<4;i++)O(c,-20+i*24,-6,6,'#4a5866',0);c.restore()},
    baad(c){L(c,[[0,-96],[0,20]],'#7b4a2f',10);P(c,[[10,-92],[10,2],[74,2]],'#fff');P(c,[[-92,18],[92,18],[60,64],[-60,64]],'#e0453a');c.beginPath();c.moveTo(-98,78);for(let i=0;i<4;i++)c.quadraticCurveTo(-74+i*49,56,-49+i*49,78);c.strokeStyle='#4db5ff';c.lineWidth=12;c.stroke()},
    redningsbaad(c){P(c,[[-94,8],[94,8],[66,62],[-66,62]],'#ff7a1a');c.beginPath();c.moveTo(-70,8);c.quadraticCurveTo(-60,-52,0,-52);c.quadraticCurveTo(60,-52,70,8);c.closePath();F(c,'#ff9a4a');for(const x of[-34,0,34])O(c,x,-16,11,'#bfe6ff',5);c.beginPath();c.moveTo(-98,78);for(let i=0;i<4;i++)c.quadraticCurveTo(-74+i*49,56,-49+i*49,78);c.strokeStyle='#4db5ff';c.lineWidth=12;c.stroke()},
    skib(c){R(c,-54,-44,100,36,4,'#fff');R(c,-34,-76,60,34,4,'#fff');R(c,-8,-98,22,24,2,'#e0453a');for(let i=0;i<4;i++)O(c,-38+i*24,-26,6,'#3a86ff',0);P(c,[[-98,-8],[98,-8],[72,54],[-76,54]],'#23405f');c.beginPath();c.moveTo(-98,70);for(let i=0;i<4;i++)c.quadraticCurveTo(-74+i*49,48,-49+i*49,70);c.strokeStyle='#4db5ff';c.lineWidth=12;c.stroke()},
    fugl(c){c.beginPath();c.moveTo(-96,-20);c.quadraticCurveTo(-46,-64,0,6);c.quadraticCurveTo(46,-64,96,-20);c.quadraticCurveTo(44,-24,0,46);c.quadraticCurveTo(-44,-24,-96,-20);F(c,'#fff');P(c,[[0,34],[16,26],[8,52]],'#ffb01f',5)},
    hjort(c){for(const s of[-1,1])L(c,[[s*14,-46],[s*36,-78],[s*30,-100],[s*36,-78],[s*60,-92]],'#7b4a2f',9);P(c,[[-34,-46],[34,-46],[22,40],[-22,40]],'#b9774a');for(const s of[-1,1])P(c,[[s*32,-44],[s*70,-56],[s*42,-24]],'#b9774a');O(c,-15,-14,7,TI,0);O(c,15,-14,7,TI,0);O(c,0,40,22,'#3b2618',5,15)},
    klokke(c){c.beginPath();c.moveTo(-72,50);c.quadraticCurveTo(-48,30,-48,-14);c.bezierCurveTo(-48,-84,48,-84,48,-14);c.quadraticCurveTo(48,30,72,50);c.closePath();F(c,'#ffc93c');O(c,0,64,18,'#d98f1f');for(const s of[-1,1]){c.beginPath();c.arc(s*50,-30,42,s<0?2.5:-.65,s<0?3.8:.65);c.strokeStyle='#e0342b';c.lineWidth=9;c.stroke()}},
    ur(c){R(c,-12,-98,24,20,4,'#e0453a');O(c,0,8,80,'#e0453a');O(c,0,8,60,'#fff',6);for(let i=0;i<12;i+=3){const a=i*Math.PI/6;L(c,[[Math.sin(a)*46,8-Math.cos(a)*46],[Math.sin(a)*54,8-Math.cos(a)*54]],TI,7)}L(c,[[0,8],[0,-30]],TI,9);L(c,[[0,8],[28,24]],TI,9)},
    batteri(c){R(c,-22,-96,44,20,5,'#8b98a5');R(c,-48,-78,96,168,14,'#eef3f7');R(c,-36,44,72,34,6,'#e0342b',0);T(c,'!',0,-12,96,'#e0342b')},
    mobil(c){R(c,-54,-98,108,196,18,'#23272f');R(c,-42,-78,84,150,4,'#dff0f7',0);for(let i=0;i<4;i++){c.fillStyle='#a8b6c2';c.fillRect(-30+i*16,18-i*14,11,12+i*14)}L(c,[[-30,-46],[34,30]],'#e0342b',11);O(c,0,85,6,'#8b98a5',0)},
    paere(c){O(c,0,-22,58,'#ffe27a');L(c,[[-18,-10],[-8,10],[8,10],[18,-10]],'#d98f1f',7);R(c,-26,36,52,20,5,'#8b98a5');R(c,-20,58,40,18,5,'#8b98a5')},
    lys(c){R(c,-26,-26,52,116,6,'#fff6e0');c.beginPath();c.moveTo(-26,-6);c.quadraticCurveTo(-14,26,-6,-4);c.quadraticCurveTo(8,14,26,-8);c.strokeStyle='#e8d6ac';c.lineWidth=7;c.stroke();flame(c,0,-56,26)},
    ild(c){flame(c,0,26,74)},
    kulde(c){R(c,-22,-96,44,140,22,'#fff');O(c,0,58,38,'#3a86ff');R(c,-9,0,18,60,6,'#3a86ff',0);for(let i=0;i<4;i++)L(c,[[4,-68+i*22],[18,-68+i*22]],TI,5);for(const[x,y]of[[-68,-40],[68,-10]])for(let a=0;a<3;a++){c.save();c.translate(x,y);c.rotate(a*Math.PI/3);L(c,[[-22,0],[22,0]],'#5bc0ff',8);c.restore()}},
    varme(c){R(c,-22,-96,44,140,22,'#fff');O(c,0,58,38,'#e0342b');R(c,-9,-64,18,120,6,'#e0342b',0);for(let i=0;i<4;i++)L(c,[[4,-68+i*22],[18,-68+i*22]],TI,5)},
    roeg(c){for(const[x,y,r]of[[-44,34,36],[8,44,40],[52,24,32],[-20,-10,42],[28,-24,38],[-4,-58,32]])O(c,x,y,r,'#6d7680');for(const[x,y,r]of[[-44,34,32],[8,40,37],[50,24,28],[-20,-10,38],[28,-24,34],[-4,-56,28],[6,8,40]])O(c,x,y,r,'#8f99a3',0)},
    vind(c){for(const[y,w,r]of[[-40,60,24],[4,84,28],[44,40,20]]){c.beginPath();c.moveTo(-92,y);c.lineTo(w-r,y);c.arc(w-r,y-r,r,Math.PI/2,-Math.PI*.9,true);c.strokeStyle=TI;c.lineWidth=20;c.stroke();c.strokeStyle='#d5ecfb';c.lineWidth=9;c.stroke()}},
    sne(c){for(let a=0;a<6;a++){c.save();c.rotate(a*Math.PI/3);for(const[col,w]of[[TI,22],['#9fdcff',11]]){L(c,[[0,0],[0,-88]],col,w);L(c,[[-22,-72],[0,-50],[22,-72]],col,w)}c.restore()}},
    storm(c){for(const[x,y,r]of[[-44,-14,36],[44,-14,36],[0,-34,48]])O(c,x,y,r,'#56616e');R(c,-76,-26,152,42,20,'#56616e',0);P(c,[[6,8],[-26,56],[0,56],[-12,96],[36,40],[10,40],[24,8]],'#ffd23f')},
    regn(c){for(const[x,y,r]of[[-44,-24,34],[44,-24,34],[0,-44,46]])O(c,x,y,r,'#cfdbe6');R(c,-74,-34,148,40,18,'#cfdbe6',0);drop(c,-44,48,18);drop(c,2,68,18);drop(c,46,44,18)},
    sol(c){for(let a=0;a<8;a++){c.save();c.rotate(a*Math.PI/4);P(c,[[-15,-58],[15,-58],[0,-98]],'#ff9d1f',6);c.restore()}O(c,0,0,52,'#ffd23f')},
    maane(c){c.beginPath();c.arc(0,0,78,.6,5.2);c.quadraticCurveTo(-28,-10,64,44);F(c,'#ffe9a8')},
    spejl(c){O(c,0,-26,64,'#c9d3dc');O(c,0,-26,48,'#e6f7ff',5);R(c,-12,40,24,58,8,'#c9d3dc');P(c,[[10,-90],[24,-52],[62,-38],[24,-24],[10,14],[-4,-24],[-42,-38],[-4,-52]],'#fff6b0',5)},
    reb(c){for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,30-i*28,70,30,0,0,7);c.strokeStyle=TI;c.lineWidth=28;c.stroke();c.strokeStyle='#d9ac6b';c.lineWidth=16;c.stroke()}},
    stige(c){for(const x of[-38,38])L(c,[[x,-98],[x,98]],TI,20);for(let i=0;i<5;i++)L(c,[[-38,-72+i*36],[38,-72+i*36]],TI,18);for(const x of[-38,38])L(c,[[x,-94],[x,94]],'#d9ac6b',9);for(let i=0;i<5;i++)L(c,[[-38,-72+i*36],[38,-72+i*36]],'#d9ac6b',8)},
    daase(c){R(c,-52,-72,104,146,12,'#c9d3dc');R(c,-52,-40,104,84,0,'#e0453a',6);O(c,0,2,26,'#ffd23f',5);O(c,0,-72,52,'#e6ecf1',6,14)},
    mad(c){O(c,0,30,92,'#fff',7,34);c.beginPath();c.moveTo(-60,18);c.quadraticCurveTo(-50,-52,10,-50);c.quadraticCurveTo(62,-46,60,18);c.closePath();F(c,'#c9874a');L(c,[[-24,-26],[-12,6]],'#8b5a3c',7);L(c,[[8,-34],[18,2]],'#8b5a3c',7)},
    chokolade(c){R(c,-54,-84,108,140,6,'#7b4a2f');for(let i=0;i<2;i++)for(let j=0;j<3;j++)R(c,-46+i*48,-76+j*42,42,34,4,'#925b3b',4);P(c,[[-60,14],[60,-6],[60,88],[-60,88]],'#e0453a')},
    kartoffel(c){O(c,-26,18,56,'#c9975b',7,44);for(const[x,y]of[[-50,6],[-20,32],[-8,2]])O(c,x,y,5,'#8b5a3c',0);O(c,48,34,38,'#c0528a');L(c,[[48,-2],[42,-34]],'#2ea35a',9);L(c,[[48,-2],[60,-30]],'#2ea35a',9)},
    spire(c){c.beginPath();c.ellipse(0,74,80,26,0,Math.PI,0);c.closePath();F(c,'#6b4a2c');L(c,[[0,54],[0,-24]],'#2ea35a',13);for(const s of[-1,1]){c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(s*18,-70,s*76,-62);c.quadraticCurveTo(s*62,-8,0,-14);F(c,'#5fd07a')}},
    tomat(c){O(c,0,16,72,'#e0342b',7,64);P(c,[[0,-34],[16,-56],[44,-52],[24,-32],[36,-12],[0,-24],[-36,-12],[-24,-32],[-44,-52],[-16,-56]],'#2ea35a',5);O(c,-28,2,10,'rgba(255,255,255,.7)',0)},
    sko(c){c.beginPath();c.moveTo(-70,-48);c.lineTo(-14,-48);c.quadraticCurveTo(-4,0,56,10);c.quadraticCurveTo(92,18,90,46);c.lineTo(-74,46);c.closePath();F(c,'#e0453a');R(c,-80,44,174,20,8,'#fff');for(let i=0;i<3;i++)L(c,[[-10+i*16,-22+i*14],[10+i*16,-32+i*14]],'#fff',7)},
    haand(c){for(const[x,y,h]of[[-36,-58,60],[-12,-80,80],[12,-84,84],[36,-66,66]])R(c,x-12,y,24,h,12,'#ffd7b0');c.save();c.translate(-52,20);c.rotate(-.7);R(c,-12,-44,24,62,12,'#ffd7b0');c.restore();R(c,-50,-14,100,92,30,'#ffd7b0');c.fillStyle='#ffd7b0';c.fillRect(-42,-20,84,24)},
    oeje(c){c.beginPath();c.moveTo(-94,0);c.quadraticCurveTo(0,-84,94,0);c.quadraticCurveTo(0,84,-94,0);F(c,'#fff');O(c,0,0,34,'#3a86ff');O(c,0,0,15,TI,0);O(c,-10,-12,7,'#fff',0)},
    oere(c){c.beginPath();c.moveTo(-34,20);c.bezierCurveTo(-74,-90,64,-116,60,-20);c.bezierCurveTo(58,30,18,30,14,64);c.bezierCurveTo(8,104,-44,90,-34,50);F(c,'#ffd7b0');c.beginPath();c.moveTo(-10,-10);c.bezierCurveTo(-16,-60,34,-64,32,-18);c.bezierCurveTo(30,10,4,10,2,34);F(c,null,7);for(const r of[1,2]){c.beginPath();c.arc(-44,10,20+r*18,2.4,3.8);c.strokeStyle='#e0342b';c.lineWidth=8;c.stroke()}},
    fare(c){c.lineJoin='round';P(c,[[0,-88],[92,74],[-92,74]],'#ffc93c',14);T(c,'!',0,24,130)},
    kommentar(c){c.beginPath();c.moveTo(-44,40);c.lineTo(-58,88);c.lineTo(-6,46);F(c,'#fff');R(c,-94,-72,188,118,28,'#fff');c.fillStyle='#fff';c.fillRect(-44,30,34,12);T(c,'A',-42,-10,82,'#2f6fd6');T(c,'?',0,-10,50,'#8b98a5');T(c,'B',42,-10,82,'#e0342b')},
    taarn(c){P(c,[[-34,-22],[34,-22],[58,96],[-58,96]],null,0);for(const s of[-1,1])L(c,[[s*30,-18],[s*56,96]],TI,14);L(c,[[-42,34],[46,76]],TI,8);L(c,[[42,34],[-46,76]],TI,8);R(c,-54,-62,108,46,4,'#b9834a');R(c,-40,-52,80,22,2,'#bfe6ff',5);P(c,[[-66,-62],[66,-62],[0,-100]],'#e0453a')},
    hospital(c){R(c,-78,-60,156,148,6,'#f4f8fa');R(c,-18,42,36,46,2,'#7fb7d6',5);for(const x of[-54,30])R(c,x,-8,24,28,2,'#bfe6ff',5);c.fillStyle='#e0342b';c.fillRect(-26,-46,52,16);c.fillRect(-8,-64,16,52);},
    doktor(c){R(c,-88,-44,176,120,14,'#fff');R(c,-30,-74,60,32,10,null,9);c.fillStyle='#e0342b';c.fillRect(-36,4,72,24);c.fillRect(-12,-20,24,72)},
    pakke(c){c.beginPath();c.moveTo(-86,-28);c.quadraticCurveTo(-80,-100,0,-100);c.quadraticCurveTo(80,-100,86,-28);c.quadraticCurveTo(58,-46,30,-28);c.quadraticCurveTo(0,-46,-30,-28);c.quadraticCurveTo(-58,-46,-86,-28);F(c,'#ff7a1a');for(const x of[-84,-30,30,84])L(c,[[x,-28],[x*.3,36]],TI,4);R(c,-36,34,72,60,4,'#c9975b');L(c,[[0,34],[0,94]],'#fff',9)},
    laas(c){c.beginPath();c.arc(0,-26,42,Math.PI,0);c.lineTo(42,10);c.moveTo(-42,-26);c.lineTo(-42,10);c.strokeStyle=TI;c.lineWidth=30;c.stroke();c.strokeStyle='#c9d3dc';c.lineWidth=16;c.stroke();R(c,-64,0,128,90,12,'#ffc93c');O(c,0,38,13,TI,0);R(c,-6,40,12,28,4,TI,0)},
    doer(c){R(c,-60,-98,120,196,4,'#6b4a2c');R(c,-46,-84,92,182,2,'#c9874a',6);R(c,-30,-66,60,56,2,null,6);R(c,-30,10,60,66,2,null,6);O(c,30,2,8,'#ffd23f',5)},
    alarm(c){for(const a of[-1.2,-.4,.4,1.2])L(c,[[Math.sin(a)*78,20-Math.cos(a)*78],[Math.sin(a)*104,20-Math.cos(a)*104]],'#ffb01f',10);c.beginPath();c.moveTo(-48,48);c.lineTo(-48,8);c.arc(0,8,48,Math.PI,0);c.lineTo(48,48);c.closePath();F(c,'#e0342b');O(c,-16,-6,10,'rgba(255,255,255,.7)',0);R(c,-66,46,132,30,6,'#56616e')},
    satellit(c){c.save();c.rotate(-.5);R(c,-98,-24,60,48,3,'#3a86ff');R(c,38,-24,60,48,3,'#3a86ff');for(const x of[-78,-58,58,78])L(c,[[x,-24],[x,24]],'#bfe6ff',4);R(c,-30,-32,60,64,8,'#c9d3dc');c.restore();c.beginPath();c.arc(20,66,16,-.2,2);c.strokeStyle='#e0342b';c.lineWidth=8;c.stroke();c.beginPath();c.arc(20,66,34,-.2,2);c.stroke()},
    roer(c){R(c,-94,-22,130,44,2,'#8b98a5');R(c,14,-22,44,116,2,'#8b98a5');R(c,-30,-32,24,64,4,'#a9b6c2');R(c,4,50,64,22,4,'#a9b6c2');for(const[x,y]of[[-80,46],[-52,60]])drop(c,x,y,13)},
    toilet(c){R(c,-70,-92,64,92,8,'#fff');L(c,[[-56,-72],[-34,-72]],'#8b98a5',8);c.beginPath();c.moveTo(-70,2);c.lineTo(80,2);c.quadraticCurveTo(74,56,20,60);c.lineTo(20,92);c.lineTo(-52,92);c.lineTo(-52,56);c.quadraticCurveTo(-70,40,-70,2);F(c,'#fff');R(c,-12,-14,98,18,8,'#dfe8ee')},
    hus(c){R(c,-66,-20,132,110,2,'#fff1d6');P(c,[[-92,-16],[0,-92],[92,-16]],'#a33b2c');R(c,-18,32,36,58,2,'#7b4a2f',6);R(c,-52,4,26,26,2,'#bfe6ff',5);R(c,28,4,26,26,2,'#bfe6ff',5)},
    by(c){for(const[x,h,f]of[[-90,110,'#6f86a6'],[-36,170,'#8aa1c0'],[24,130,'#5d7392']]){R(c,x,90-h,60,h,2,f);c.fillStyle='#ffe27a';for(let y=90-h+16;y<72;y+=28)for(const q of[12,36])c.fillRect(x+q,y,12,14)}},
    folk(c){person(c,-54,-24,42,'#3a86ff');person(c,54,-24,42,'#2ea35a');person(c,0,-6,50,'#ff8a1c')},
    kniv(c){c.save();c.rotate(.7);P(c,[[-14,-98],[16,-70],[16,20],[-14,20]],'#dfe8ee');R(c,-20,18,42,72,8,'#7b4a2f');c.restore()},
    telt(c){P(c,[[-96,72],[0,-76],[96,72]],'#ff8a1c');P(c,[[-28,72],[0,-20],[28,72]],'#7b3a14')},
    trae(c){R(c,-14,30,28,64,2,'#7b4a2f');for(const[y,w]of[[44,78],[4,62],[-34,44]])P(c,[[0,y-64],[w,y],[-w,y]],'#2ea35a')},
    braende(c){R(c,-70,-30,86,122,8,'#e0453a');R(c,-56,-14,58,36,3,'#dff0f7',5);c.beginPath();c.moveTo(16,40);c.quadraticCurveTo(60,60,56,-20);c.lineTo(34,-52);c.strokeStyle=TI;c.lineWidth=11;c.stroke();drop(c,-27,56,16,'#ffb01f')},
    seng(c){R(c,-94,-6,188,50,6,'#8b5a3c');R(c,-84,-34,168,40,10,'#dfe8ee');R(c,-80,-54,56,34,12,'#fff');R(c,-14,-38,102,48,10,'#3a86ff');L(c,[[-84,44],[-84,74]],TI,13);L(c,[[84,44],[84,74]],TI,13)},
    jakke(c){P(c,[[-36,-78],[36,-78],[90,-34],[66,2],[48,-10],[48,86],[-48,86],[-48,-10],[-66,2],[-90,-34]],'#3a86ff');L(c,[[0,-70],[0,86]],TI,6);for(const y of[-30,10,50])O(c,14,y,5,'#fff',0)},
    sten(c){P(c,[[-92,64],[-74,0],[-28,-22],[-6,14],[22,-46],[70,-20],[94,64]],'#9aa3ac');L(c,[[-6,14],[8,62]],TI,6);L(c,[[-60,30],[-40,60]],TI,5)},
    revne(c){R(c,-90,-60,180,120,6,'#c9b79c');P(c,[[-90,-8],[-40,-24],[-14,12],[20,-20],[48,14],[90,-6],[90,8],[46,30],[20,0],[-14,34],[-40,-6],[-90,8]],TI,4)},
    kamera(c){R(c,-80,-36,160,104,14,'#2b2f38');R(c,-30,-60,60,28,6,'#2b2f38');O(c,0,16,40,'#c9d3dc');O(c,0,16,24,'#3a86ff',6);O(c,-8,8,7,'#fff',0);O(c,58,-14,8,'#e0342b',0)},
    hund(c){for(const s of[-1,1]){c.beginPath();c.ellipse(s*62,-14,22,46,s*-.3,0,7);F(c,'#7b4a2f')}O(c,0,0,64,'#d9a066',7,60);O(c,-22,-10,9,TI,0);O(c,22,-10,9,TI,0);O(c,0,24,34,'#fff1d6',5,25);O(c,0,12,13,TI,0,9);R(c,-10,38,20,28,10,'#ff7a90',5)},
    zombie(c){O(c,0,0,76,'#8dc063');O(c,-28,-14,21,'#fff',6);O(c,28,-10,15,'#fff',6);O(c,-24,-12,8,'#e0342b',0);O(c,30,-8,6,'#e0342b',0);R(c,-36,24,72,26,8,'#4a1414',6);for(const x of[-26,-4,18])R(c,x,24,12,12,1,'#fff',0);L(c,[[-50,-58],[-14,-44]],'#4f7a34',9);L(c,[[34,-66],[50,-40]],'#4f7a34',7)},
    sygdom(c){for(let a=0;a<8;a++){c.save();c.rotate(a*Math.PI/4);L(c,[[0,-50],[0,-82]],TI,13);O(c,0,-84,13,'#6fcf5b',6);c.restore()}O(c,0,0,56,'#6fcf5b');O(c,-16,-14,11,'#3f8f33',0);O(c,20,6,14,'#3f8f33',0);O(c,-10,24,8,'#3f8f33',0)},
  };
})();
// ord fra stemmen (små bogstaver) -> ting
const TING_ORD={};
for(const[k,w]of Object.entries({
  bad:'bathtub bathroom',hane:'tap taps sink faucet pump pumps',vand:'water bottle bottles liters liter drink thirsty dehydration',koel:'freezer fridge fridges',is:'ice-cream',baby:'baby',
  radio:'radio static broadcast frequency station channel',noegle:'key keys',brev:'letter note logbook paper recipe',liste:'list names',kort:'map coordinates gps marker position',bro:'bridge',bus:'bus',
  bil:'car cars highway headlights',lastbil:'truck pickup snowplow plow convoy',traktor:'tractor',helikopter:'helicopter',fly:'plane pilot',redningsbaad:'lifeboat lifeboats boat',skib:'ship cruise captain',
  fugl:'bird birds',hjort:'deer animals',klokke:'bell',ur:'minute minutes hour hours seconds countdown',batteri:'battery',mobil:'signal phone phones',paere:'light lights lamp power electricity grid',lys:'candle',
  ild:'fire flames burning embers ember burn burns burned',kulde:'freezing cold frostbite frozen shivering minus',varme:'heat warm warms heating oven fever',roeg:'smoke dust exhaust monoxide fumes',vind:'wind gusts',sne:'snow blizzard',
  storm:'storm thunder',regn:'rain rains',sol:'sun sunset dawn noon summer',maane:'night midnight moonlight evening',spejl:'mirror',reb:'rope knots',stige:'ladder hayloft',daase:'cans jars lunches',mad:'food breakfast lunchbox',
  chokolade:'chocolate crisps',kartoffel:'potatoes onions',spire:'shoot lettuce garden seeds',tomat:'tomatoes',sko:'shoes',haand:'hands hand fingers fists',oeje:'eyes vision',oere:'hear listen listens listening tapping voice silence quiet noise sound barking growls',
  fare:'danger dangerous worst alarm evacuate warning',kommentar:'comment comments',taarn:'tower',hospital:'hospital',doktor:'doctor medic medics nurse medicine kit bandage',pakke:'package parachute',
  laas:'lock locks locked lockdown',doer:'door doorway doorframe',alarm:'beacon siren',satellit:'satellite',roer:'pipe pipes radiator',toilet:'toilet bowl',hus:'farmhouse house home barn',by:'city town building buildings',
  folk:'people crowd families passengers survivors parents neighbors',kniv:'knife',telt:'tent tents camp',braende:'fuel diesel petrol',seng:'bed asleep sleep blanket blankets',jakke:'coat coats jacket',
  sten:'rubble concrete rock stones',revne:'crack cracking earthquake aftershock',kamera:'camera',hund:'dog dogs',zombie:'zombie zombies bites bitten',sygdom:'sickness infection infected bacteria virus',trae:'branches trees forest'
}))w.split(' ').forEach(x=>TING_ORD[x]=k);

// hvilke ting vises i et beat og hvornår (sek. fra beatets start): højst én ad gangen, mindst 0,75 s hver
function tingIBeat(b,words,dur){
  const out=[],P=new Set((b.scene&&b.scene.props)||[]),seen=new Set();
  if(b.scene&&b.scene.things===false)return out;
  // det, der allerede står stort i scenen, gentages ikke
  if(P.has('zombie'))seen.add('zombie');if(P.has('dog'))seen.add('hund');if(P.has('person'))seen.add('folk');
  if(P.has('fire'))seen.add('ild');if(P.has('door'))seen.add('doer');if(P.has('window'))seen.add('vindue');
  words.forEach((w,i)=>{
    const s=w.w.toLowerCase().replace(/[’']s$/,'').replace(/[^a-z-]/g,''),nx=words[i+1]?words[i+1].w.toLowerCase().replace(/[^a-z]/g,''):'';
    const k=s==='ice'&&nx==='cream'?'is':TING_ORD[s];
    if(!k||seen.has(k)||(out.length&&w.s-out[out.length-1].s<.75)||w.s>dur-.7)return;
    seen.add(k);out.push({k,s:Math.max(0,w.s-.06)});
  });
  // nævnes ingen ting, vises den rekvisit, der ellers ikke kan ses i scenen
  if(!out.length){const q={map:'kort',clock:'ur',radio:'radio',phone:'mobil',water:'vand',cans:'daase'},k=q[[...P].find(p=>q[p])];if(k)out.push({k,s:Math.min(.7,dur*.25)})}
  out.forEach((x,i)=>{x.e=Math.min(out[i+1]?out[i+1].s:dur,x.s+2.8)});
  return out;
}
const _ting={};
function tingBillede(k){ // tegnes én gang med lys kant
  if(_ting[k])return _ting[k];
  const S=2,n=260*S,mk=()=>{const x=document.createElement('canvas');x.width=x.height=n;return x},a=mk(),x=a.getContext('2d');
  x.translate(n/2,n/2);x.scale(S,S);x.lineCap=x.lineJoin='round';TING[k](x);
  const m=mk(),y=m.getContext('2d');for(let i=0;i<20;i++){const q=i*Math.PI/10;y.drawImage(a,Math.cos(q)*8*S,Math.sin(q)*8*S)}
  y.globalCompositeOperation='source-in';y.fillStyle='#fffdf6';y.fillRect(0,0,n,n);y.globalCompositeOperation='source-over';y.drawImage(a,0,0);
  return _ting[k]=m;
}
function tegnTing(c,k,x,y,size,lt,left){
  const inn=backOut(lt/.26),out=Math.min(1,Math.max(0,left/.14)),s=size/200*(.3+.7*inn)*(.6+.4*out);
  c.save();c.globalAlpha=Math.min(1,lt/.07)*out;c.translate(x,y+(1-inn)*40+Math.sin(lt*2.6)*5);c.rotate((1-inn)*-.35+Math.sin(lt*1.9)*.035);c.scale(s,s);
  c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=22;c.shadowOffsetY=9;c.drawImage(tingBillede(k),-130,-130,260,260);c.restore();
}
