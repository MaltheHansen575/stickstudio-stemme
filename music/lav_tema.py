# Laver music/In_This_Town_Theme: egen melodi (CC0), rolig og drømmende. 24 takter, går op i sig selv.
# Spilles ind i 92 slag/min og sænkes så til 75 ("slowed"), som lyden i de store In This Town-videoer. Kun tempo og klang ligner, ikke melodien.
# 5-7 = tre bud med klang som "slowed + reverb" bedroom-pop.
# Fire melodier: 1 = Theme (drømmende), 2 = Night (trist), 3 = Morning (varm), 4 = Weekend (lys guitar, 94 slag/min). Videoerne skifter mellem dem.
# Brug: python3 music/lav_tema.py 1  (skriver tema.wav), derefter: ffmpeg -i tema.wav music/In_This_Town_Theme.flac
import numpy as np, wave, sys
V=int(sys.argv[1]) if len(sys.argv)>1 else 1
SR=48000; BPM=92; b=60/BPM; bars=24; N=int(round(bars*4*b*SR)); rng=np.random.default_rng(7)
bus={k:np.zeros(N) for k in('gtr','keys','lead','bass','drum')}
hz=lambda n:440*2**((n-69)/12)
def add(k,t,s,g=1):
    i=int(round(t*SR)); idx=(i+np.arange(len(s)))%N; np.add.at(bus[k],idx,s*g)
def pluck(n,d,br=.5):                       # guitarstreng (Karplus-Strong)
    p=round(SR/hz(n)-.5);q=hz(n)*(p+.5)/SR;L=int(d*SR*q)+2;ex=rng.uniform(-1,1,p);ex=np.convolve(ex,np.ones(5)/5,'same')*br+ex*(1-br)*.5
    o=np.empty(L);buf=ex.copy();
    for i in range(0,L,p):
        k=min(p,L-i);o[i:i+k]=buf[:k];buf=.996*(.5*buf+.5*np.roll(buf,1))
    L=int(d*SR);o=np.interp(np.arange(L)*q,np.arange(len(o)),o)   # præcis stemning
    return o*np.minimum(1,np.arange(L)/60)*np.minimum(1,(L-np.arange(L))/2400)
def ep(n,d):                                # blødt elklaver
    t=np.arange(int(d*SR))/SR;f=hz(n);v=1+.004*np.sin(2*np.pi*4.7*t)
    return (np.sin(2*np.pi*f*t*1+1.1*np.exp(-t*3)*np.sin(2*np.pi*f*t))+.25*np.sin(4*np.pi*f*t)*np.exp(-t*2))*np.exp(-t*.9)*np.minimum(1,t/.012)*np.minimum(1,(t[-1]-t)/.08)*v
def lead(notes):                            # fløjtende synth, der glider mellem tonerne
    L=int(sum(d for _,d in notes)*b*SR);f=np.zeros(L);a=np.zeros(L);i=0
    for n,d in notes:
        k=int(d*b*SR);f[i:i+k]=hz(n) if n else 0
        if n:
            e=np.minimum(1,np.arange(k)/1800)*np.minimum(1,(k-np.arange(k))/3000)*(.65+.35*np.exp(-np.arange(k)/SR*1.6));a[i:i+k]=e
        i+=k
    last=next(x for x in f if x);g=np.empty(L)
    for j in range(L):
        if f[j]:last+=(f[j]-last)*.0011
        g[j]=last
    t=np.arange(L)/SR;ph=2*np.pi*np.cumsum(g*(1+.006*np.sin(2*np.pi*5.1*t)))/SR
    return (np.sin(ph)+.28*np.sin(2*ph)+.12*np.sin(3*ph))*a
# akkorder pr. takt (rod til bas, stemme til guitar/klaver)
A=[(41,(57,60,64,67)),(38,(57,60,65,69)),(46,(58,62,65,69)),(43,(58,62,65,69)),(41,(57,60,64,67)),(45,(55,60,64,67)),(46,(58,62,65,69)),(48,(58,62,64,67))]
B=[(46,(58,62,65,69)),(45,(57,60,64,67)),(43,(58,62,65,70)),(41,(57,60,65,69)),(46,(58,62,65,69)),(45,(57,60,64,69)),(43,(58,62,65,67)),(48,(58,62,65,67))]
if V==2:
    A=[(45,(55,60,64,69)),(41,(57,60,64,67)),(48,(55,60,64,67)),(43,(55,59,62,67)),(38,(57,60,62,65)),(45,(55,60,64,69)),(41,(57,60,64,69)),(40,(56,59,62,64))]
    B=[(41,(57,60,64,67)),(43,(55,59,62,67)),(45,(57,60,64,67)),(45,(55,60,64,69)),(41,(57,60,64,67)),(43,(55,59,62,67)),(40,(55,59,62,64)),(40,(56,59,62,64))]
if V==3:
    A=[(43,(55,59,62,66)),(40,(55,59,62,64)),(48,(55,59,60,64)),(38,(57,62,66,69)),(47,(57,59,62,66)),(40,(55,59,62,64)),(45,(55,60,64,67)),(38,(57,60,62,66))]
    B=[(48,(55,59,60,64)),(38,(57,62,66,69)),(47,(57,59,62,66)),(40,(55,59,62,64)),(48,(55,59,60,64)),(38,(57,62,66,69)),(43,(55,59,62,66)),(38,(57,60,62,66))]
if V==4:
    A=[(39,(58,62,63,67)),(46,(57,58,62,65)),(43,(58,62,65,67)),(41,(57,60,63,65)),(39,(58,62,63,67)),(38,(57,60,62,65)),(43,(58,62,65,67)),(41,(57,60,63,65))]
    B=[(43,(58,62,65,67)),(38,(57,60,62,65)),(39,(58,62,63,67)),(41,(57,60,63,65))]*2
F,Em,Am,G,Dm=(41,(57,60,64,67)),(40,(55,59,62,64)),(45,(55,60,64,67)),(43,(55,59,62,67)),(38,(57,60,62,65))
if V==5:A=[F,Em,Am,G,F,Em,Dm,G];B=[Dm,Em,F,G,Dm,Em,Am,G]
if V==6:
    D,Av,Bm,Gm,Fs=(38,(57,61,62,66)),(45,(57,61,64,69)),(47,(57,59,62,66)),(43,(55,59,62,66)),(42,(57,61,64,66))
    A=[D,Av,Bm,Gm,D,Fs,Gm,Av];B=[Gm,Av,Fs,Bm,Gm,Av,D,D]
if V==7:
    Cm,Ab,Eb,Bb,Fm,Gn=(48,(58,60,63,67)),(44,(56,60,63,67)),(39,(58,62,63,67)),(46,(58,62,65,70)),(41,(56,60,63,65)),(43,(58,62,65,67))
    A=[Cm,Ab,Eb,Bb,Fm,Cm,Ab,Gn];B=[Ab,Bb,Gn,Cm,Ab,Bb,Eb,Eb]
if V==8:                                     # Lanterns: blød og romantisk, uden trommer
    A=[(41,(57,60,64,67)),(43,(55,59,62,67)),(40,(55,59,62,64)),(45,(55,60,64,67)),(38,(57,60,62,65)),(43,(55,59,62,65)),(48,(55,59,64,67)),(45,(57,60,64,67))]
    B=[(38,(57,60,65,69)),(40,(55,59,64,67)),(41,(57,60,64,69)),(43,(59,62,65,67))]*2
form=A+A+B; arp={8:(0,2,1,3,2,3,1,2),1:(0,1,2,3,2,1,3,2),2:(0,2,3,2,1,2,3,1),3:(0,2,1,3,0,2,3,1),4:(3,1,2,0,3,1,2,1),5:(0,2,1,3,2,1,3,1),6:(0,1,3,2,0,3,1,2),7:(0,3,2,1,0,2,3,2)}[V]
for i,(r,ch) in enumerate(form):
    t0=i*4*b
    for k,(st,s) in enumerate(zip(arp,(0,.5,1,1.5,2,2.5,3,3.5))):
        n=ch[st]+12;sw=.035 if k%2 else 0;add('gtr',t0+s*b+sw,pluck(n,1.5),.55 if k%4 else .75)
    for st,n in enumerate(ch):add('keys',t0+.012*st,ep(n,2.5*b),.2);add('keys',t0+2.5*b+.012*st,ep(n,1.4*b),.13)
    for s,d,o in((0,1.4,0),(1.5,.9,0),(2.5,.45,7),(3,.9,0)):
        t=np.arange(int(d*b*SR))/SR;f=hz(r+o);x=np.sin(2*np.pi*f*t)+.55*np.sin(4*np.pi*f*t)+.3*np.sin(6*np.pi*f*t)+.12*np.sin(8*np.pi*f*t)
        add('bass',t0+s*b,x*np.exp(-t*1.8)*np.minimum(1,t/.006)*np.minimum(1,(t[-1]-t+1e-6)/.03),.34)
    kick=lambda:(lambda t:np.sin(2*np.pi*(52*t+9*(1-np.exp(-t*28))))*np.exp(-t*11))(np.arange(int(.3*SR))/SR)
    def nz(d,dec,hp):
        x=rng.normal(0,1,int(d*SR));
        for _ in range(hp):x=np.diff(x,prepend=0)
        return x*np.exp(-np.arange(len(x))/SR*dec)
    if V!=8:
        for s in(0,2.5):add('drum',t0+s*b,kick(),.75)
        for s in(1,3):
            t=np.arange(int(.16*SR))/SR;add('drum',t0+s*b+.008,np.sin(2*np.pi*196*t)*np.exp(-t*30),.3);add('drum',t0+s*b+.008,nz(.16,26,1),.16)
        for k in range(8):add('drum',t0+(k*.5)*b+(.035 if k%2 else 0),nz(.05,95 if k%2 else 70,2),.05 if k%2 else .08)
# melodi: nynnelig, med pauser, svar på hver frase
m1=[(72,1.5),(69,.5),(67,1),(0,1),(65,1),(67,.5),(69,1.5),(0,1), (74,1.5),(72,.5),(69,1),(0,1),(70,.5),(69,.5),(67,2),(0,1)]
m2=[(72,1),(76,1),(74,.5),(72,.5),(0,1),(67,1),(69,.5),(72,1.5),(0,1), (74,1),(77,1),(74,1),(72,1),(70,.5),(69,.5),(67,2),(0,1)]
m3=[(77,1.5),(76,.5),(74,2),(76,1.5),(74,.5),(72,2),(74,1),(72,.5),(70,1.5),(0,1),(72,3),(0,1)]
if V==2:
    m1=[(76,2),(74,.5),(72,.5),(69,1),(72,1.5),(74,.5),(72,1),(0,1),(67,2),(72,1),(74,1),(71,2.5),(0,1.5)]
    m2=[(77,1.5),(76,.5),(74,1),(69,1),(76,2),(72,1),(0,1),(69,1),(72,1),(76,1),(74,1),(71,1.5),(68,1.5),(0,1)]
    m3=[(69,1),(72,1),(76,2),(74,1.5),(71,.5),(67,2),(76,2),(79,1),(76,1),(76,2.5),(0,1.5)]
if V==3:
    m1=[(74,1),(71,1),(67,1),(0,1),(71,1.5),(69,.5),(67,1),(0,1),(76,1),(74,1),(72,.5),(71,1.5),(69,3),(0,1)]
    m2=[(78,1.5),(76,.5),(74,2),(71,1),(74,1),(76,1),(0,1),(72,1),(71,1),(69,1),(67,1),(66,1.5),(69,1.5),(0,1)]
    m3=[(76,2),(79,1),(76,1),(74,1.5),(72,.5),(69,2),(74,2),(71,1),(74,1),(74,2),(0,2)]
if V==4:
    m1=[(0,.5),(70,.5),(74,1),(72,.5),(70,1.5),(69,1),(70,1),(65,1),(0,1),(0,.5),(70,.5),(74,1),(77,.5),(74,1.5),(72,3),(0,1)]
    m2=[(75,1.5),(74,.5),(70,2),(72,1),(69,1),(65,1),(0,1),(67,1),(70,1),(74,1),(72,1),(69,2.5),(0,1.5)]
    m3=[(74,2),(70,1),(67,1),(69,1.5),(72,.5),(74,2),(79,1.5),(77,.5),(75,1),(74,1),(72,2.5),(0,1.5)]
if V==5:
    m1=[(72,1),(76,.5),(74,.5),(0,1),(72,1),(71,1.5),(67,.5),(0,2),(72,1),(76,.5),(79,.5),(0,.5),(76,1.5),(74,2),(0,2)]
    m2=[(69,.5),(72,.5),(76,1),(0,2),(74,.5),(71,.5),(67,1),(0,2),(69,1),(74,1),(77,1),(76,1),(74,2.5),(0,1.5)]
    m3=[(77,1),(74,1),(0,2),(79,1),(76,1),(0,2),(81,1.5),(79,.5),(76,2),(74,1),(71,1),(0,2)]
if V==6:
    m1=[(78,3),(0,1),(76,1),(73,1),(69,2),(74,3),(0,1),(71,1),(74,1),(78,2)]
    m2=[(81,2),(78,1),(0,1),(76,1.5),(73,.5),(69,2),(74,1),(71,1),(67,2),(69,1),(73,1),(76,1),(0,1)]
    m3=[(74,1),(79,2),(78,1),(76,2),(73,2),(69,1),(73,1),(78,2),(78,1),(74,1),(0,2)]
if V==7:
    m1=[(75,.5),(74,.5),(72,1),(67,2),(75,.5),(74,.5),(72,1),(68,2),(70,1),(75,1),(79,2),(77,1.5),(74,.5),(70,2)]
    m2=[(80,1),(77,1),(72,2),(79,1),(75,1),(72,2),(72,1),(75,1),(79,1),(80,1),(77,1),(74,3)]
    m3=[(75,1.5),(72,1.5),(0,1),(74,1.5),(70,1.5),(0,1),(74,1),(79,1),(77,2),(75,2),(79,1),(0,1)]
if V==8:
    m1=[(76,2),(72,1),(0,1),(74,1.5),(71,.5),(67,2),(71,1),(74,1),(79,1.5),(0,.5),(76,3),(0,1)]
    m2=[(77,1.5),(76,.5),(74,2),(71,1),(74,1),(77,1),(0,1),(76,2),(79,2),(72,3),(0,1)]
    m3=[(81,2),(77,1),(74,1),(79,2),(76,2),(77,1),(76,1),(72,2),(74,2.5),(0,1.5)]
def spil(t,m):                               # melodien på guitar i stedet for synth
    for n,d in m:
        if n:add('lead',t*b,pluck(n,min(2.6,d*b+.9),.35),.6);add('lead',t*b+.011,pluck(n+12,.8,.6),.12)
        t+=d
assert all(sum(d for _,d in m)==16 for m in(m1,m2,m3))
for i,m in enumerate((m1,m2,m1,m2,m3,m3)):
    if V in(5,7,8):spil(16*i,m)
    if V!=5:add('lead',16*i*b,lead(m),(.14 if V in(7,8) else .30)*(.9 if i==5 else 1))
ix=np.arange(N)
def chorus(x,depth=.0022,rate=.6,mix=.55):
    o=x.copy()
    for ph,r in((0,1),(2.1,1.31)):
        cyc=max(1,round(rate*r*N/SR));d=(.012+depth*np.sin(2*np.pi*cyc*ix/N+ph))*SR;q=ix-d;f=np.floor(q).astype(int);w=q-f;o+=mix*(x[f%N]*(1-w)+x[(f+1)%N]*w)
    return o
def filt(x,lo,hi):                           # rund filtrering, så løkken stadig passer
    F=np.fft.rfft(x);f=np.fft.rfftfreq(N,1/SR);return np.fft.irfft(F/np.sqrt(1+(f/hi)**4)*((f/lo)**2/np.sqrt(1+(f/lo)**4)),N)
def verb(x,g):
    L=int(1.6*SR);h=rng.normal(0,1,L)*np.exp(-np.arange(L)/SR*4.2);h[:900]=0;H=np.zeros(N);H[:L]=h/np.sqrt((h**2).sum());w=np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(H),N);return x+g*filt(w,250,4200)
rms=lambda x:np.sqrt(np.mean(x**2))
mix=.0
for k,(g,lo,hi,c,v) in dict(gtr=(.100,170,5200,1,.45),keys=(.085,200,3000,1,.4),lead=(.085,250,4200,1,.5),bass=(.095,45,1400,0,0),drum=(.060,40,7000,0,.12)).items():
    x=filt(bus[k],lo,hi);x=chorus(x) if c else x;x=verb(x,v) if v else x;mix=mix+x/(rms(x) or 1)*g
# båndoptager: langsom tone-vaklen og blød mætning
q=ix+.0009*SR*np.sin(2*np.pi*round(.55*N/SR)*ix/N)+.00012*SR*np.sin(2*np.pi*round(6*N/SR)*ix/N);f=np.floor(q).astype(int);w=q-f;mix=mix[f%N]*(1-w)+mix[(f+1)%N]*w
SLOW={1:75,2:70,3:82,4:94}.get(V,75)/92; M=int(round(N/SLOW)); q=np.arange(M)*N/M; f=np.floor(q).astype(int); w=q-f; mix=mix[f%N]*(1-w)+mix[(f+1)%N]*w; N=M
if V<5 or V==8:mix=filt(mix,120,3800) if V==8 else filt(mix,170,2600 if V==4 else 1500)                       # dæmpet og varm: ingen dyb bas og ingen skarpe toner
else:                                        # "slowed + reverb": stort rum og en smal, telefon-agtig klang (kun klangen er målt på forbilledet)
    mix=verb(mix,.55)
    maal={71:-34,100:-27,141:-15.9,200:-11.3,283:-5.5,400:-6.5,566:-4.4,800:-17,1131:-20,1600:-19.3,2263:-20,3200:-24.6,4525:-38,6400:-52,9051:-62}
    for _ in range(3):
        X=np.fft.rfft(mix);fq=np.fft.rfftfreq(N,1/SR);T=(np.abs(X)**2).sum();kf=np.array(list(maal));g=[v-10*np.log10((np.abs(X[(fq>=k)&(fq<k*2**.5)])**2).sum()/T+1e-12) for k,v in maal.items()]
        mix=np.fft.irfft(X*10**(np.interp(np.log2(fq+1),np.log2(kf*2**.25),np.clip(g,-30,14))/20),N)
mix=mix/rms(mix)*.17; mix=np.tanh(mix*1.8);mix*=.8/np.abs(mix).max()
wv=wave.open('tema.wav','wb');wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(SR);wv.writeframes((mix*32767).astype('<i2').tobytes());wv.close()
S=np.abs(np.fft.rfft(mix));fr=np.fft.rfftfreq(N,1/SR)
for a,c in((20,120),(120,300),(300,800),(800,2000),(2000,5000),(5000,12000)):print(a,c,round(10*np.log10((S[(fr>a)&(fr<c)]**2).sum()),1))
print('sek',N/SR,'rms',20*np.log10(rms(mix)),'sømspring',abs(mix[0]-mix[-1]))
