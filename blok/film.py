# Laver filmen "graa-1": python3 blok/film.py tl.json udmappe [--stills] [--part=1/2]
# Hvert klip er (beat, andel, sted, kamera fra, kamera til, linse, blænde, funktion). Billeder gemmes som <klip>_<nr>.jpg i 15 billeder/sek.
import sys, os, json, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; import lib
A = sys.argv; TL = json.load(open(A[1]))['tl']; OUT = A[2]; os.makedirs(OUT, exist_ok=True); STILL = '--stills' in A
part = next((a[7:] for a in A if a.startswith('--part=')), '1/1'); pi, pn = map(int, part.split('/')); only = next((a[7:].split(',') for a in A if a.startswith('--only=')), None)
W = int(os.environ.get('W', 540)); s = start(W, W * 16 // 9, int(os.environ.get('SPP', 14))); FPS = 15
ease = lambda x: 0 if x < 0 else 1 if x > 1 else x * x * (3 - 2 * x)
SETS = {}
def newset(n): SETS[n] = coll(n)

# ---------- figurer ----------
cast = coll('cast'); Char.trimc = '#dba43a'
noah = Char(skin='#dd9f72', top='#2f7480', pants='#927a5c', hair='beanie', hairc='#4a2c1a', trim='#f0e2c4', extra=('zip',))
ivy = Char(skin='#f2c19b', top='#ffc81f', pants='#4f82c4', fem=True, hair='bob', hairc='#b0441d', cloth='knit', extra=('overall',), freckle=True)
mara = Char(skin='#cf9266', top='#c9384c', pants='#2f3552', fem=True, hair='long', hairc='#1f1614')
baker = Char(skin='#8f5a38', top='#f4efe6', pants='#4b4f5c', hair='chef', hairc='#2b1a12', extra=('apron', 'beard'))
wife = Char(skin='#75462c', top='#ee6a9c', pants='#5a4a8a', fem=True, hair='curls', hairc='#1c1210', cloth='knit')
Char.trimc = '#d8433a'
N = [Char(skin='#f0c09c', top='#7c56c8', pants='#3c4256', hair='cap', hairc='#6b3b1f', extra=('hoodie',)), Char(skin='#8f5a38', top='#37a35c', pants='#8a7358', hair='mess', hairc='#1c1210', trim='#f6d24a', extra=('stripe',)), Char(skin='#e6ac84', top='#ff8b3d', pants='#35507a', fem=True, hair='long', hairc='#d9a441', cloth='knit'), Char(skin='#f2c8a8', top='#3b82d8', pants='#5a4634', hair='short', hairc='#c9c4bd', extra=('glasses', 'zip'), trim='#f4f4f4'), Char(skin='#a86c44', top='#e8455a', pants='#3a3f52', fem=True, hair='curls', hairc='#3a1f14', extra=('scarf',), trim='#f4e3bd')]
ALL = [noah, ivy, mara, baker, wife] + N
mg = mat('#f2f4f6', .3); mR = mug(noah.aR, (.0, -.72, -1.3), mg); mL = mug(ivy.aL, (.0, -.72, -1.3), mat('#ff7d92', .3))

# ---------- steder ----------
newset('street')
box(600, 600, .2, (0, 0, -.35), mat('#78b04a', .9, 'grass'), 0); box(15, 340, .2, (0, 60, -.15), mat('#6a666e', .85, 'asphalt'), 0)
for q in (-1, 1):
    box(7, 340, .5, (q * 11, 60, -.05), mat('#cfc4b8', .85, 'stone', scale=.6), .08); box(.22, 340, .03, (q * 6.9, 60, -.03), mat('#f2efe8', .7), 0)
    for k in range(9): lamp((q * 8.3, -14 + k * 17, .2))
for k in range(34): box(.32, 3.2, .03, (0, -70 + k * 6.2, -.03), mat('#f6c530', .7), 0)
for k in range(7): box(1.25, 4, .03, (-6 + k * 2, -24, -.02), mat('#f6f3ec', .7), 0)
PAL = [('#8fc3e8', '#39455e', '#f2f2f2', '#d8433a'), ('#f3c86a', '#5a3a34', '#2f6f78', '#2f6f78'), ('#ef8f86', '#44404e', '#ffffff', '#3b6fb0'), ('#a9d9b2', '#39455e', '#c0453a', '#8a4fb0'), ('#c9b3e8', '#4b3a44', '#ffffff', '#e0a02e'), ('#f6e7cf', '#6a3f38', '#3f7a5c', '#c0392b')]
for k in range(9):
    for q in (-1, 1): p = PAL[(k * 2 + (q > 0) * 3) % 6]; house((q * 22.5, -12 + k * 13.5, 0), q * -math.pi / 2, p[0], p[1], p[2], p[3])
for k in range(8):
    for q in (-1, 1): tree((q * 14.2, -5 + k * 13.5, 0), ['#5cab3c', '#6fbb45', '#4f9c3a'][(k + (q > 0)) % 3], .72, k * 3 + q)
ws = mat('#efe6d6', .7, 'stone'); wt = mat('#faf6ee', .6); g = empty(loc=(0, 150, 0)); box(46, 14, 17, (0, 0, 8.5), ws, .2, g); box(50, 17, 2, (0, 0, 17.5), wt, .2, g); [cyl(1, .9, 14, (-18 + k * 5.15, -9, 8.5), wt, g, n=18) for k in range(8)]; box(44, 6, 1.6, (0, -9, .8), wt, .1, g); box(12, 12, 26, (0, 2, 30), ws, .2, g); box(13.4, 13.4, 1.4, (0, 2, 43), wt, .2, g); cyl(9.4, .2, 14, (0, 2, 50.5), mat('#4f7f8c', .5), g, (0, 0, .785), n=4); cyl(4.4, 4.4, .5, (0, -4.2, 35), wt, g, (1.571, 0, 0), n=36); [box(.35, .2, 1, (math.sin(a) * 3.7, -4.6, 35 + math.cos(a) * 3.7), mat('#2a2529'), 0, g, (0, a, 0)) for a in [k * .5236 for k in range(12)]]; box(.45, .2, 3.2, (.9, -4.6, 36.1), mat('#2a2529'), 0, g, (0, .7, 0)); box(.5, .2, 2.4, (-.9, -4.6, 35.5), mat('#2a2529'), 0, g, (0, -1.1, 0)); box(5, .5, 9, (0, -7.1, 5), mat('#7a4c2e', .5, 'wood'), .1, g)
car((3.6, 26, 0), 0, '#3b82d8'); car((-3.8, 62, 0), math.pi, '#e8b32e'); cyl(.5, .42, 1.6, (-8.6, -9, 1), mat('#d8342c', .35), n=16); ball(.45, (-8.6, -9, 1.85), mat('#d8342c', .35))
sun((.72, .22, -.55), 3.3, '#fff0da')

newset('park')
box(300, 60, .4, (0, 22, -.2), mat('#7dbb3f', .9, 'grass'), 0); box(300, 60, .2, (0, -36, -.75), mat('#5b6fa8', .07, 'grass', scale=.35), 0); box(300, 1.6, .8, (0, -7.4, -.3), mat('#b98f63', .9, 'stone'), .3); box(400, 200, .4, (0, -165, -.2), mat('#6f9c45', .9, 'grass'), 0)
bench((0, 0, 0)); R = random.Random(4)
for k in range(8): box(3.4 + R.random(), 2.4, .22, (R.random() * 1 - .5, 4.2 + k * 2.7, .05), mat(['#dcb488', '#cfa67c'][k % 2], .85, 'stone'), .12, rot=(0, 0, R.random() * .2 - .1))
for k in range(26): pine((-95 + k * 7.6 + R.random() * 3, -70 - R.random() * 16, 0), 1.1 + R.random() * .5, ['#4b7d3c', '#3f6e3a', '#5a8a42'][k % 3])
for x, y, c, z in ((-15, 9, '#6fb83d', 1), (14, 14, '#f08fb4', .95), (-24, -3, '#f08fb4', .8), (24, -2, '#6fb83d', .9), (-11, 26, '#5cab3c', 1), (9, 30, '#6fb83d', .9)): tree((x, y, 0), c, z, int(x + 50))
for k, (x, y) in enumerate(((-24, 34), (-9, 42), (7, 42), (23, 35), (38, 26), (-39, 26))): p = PAL[(k * 5 + 1) % 6]; house((x, y, 0), 0, p[0], p[1], p[2], p[3])
lamp((-7.2, 1.5, 0)); lamp((7.4, 1.5, 0)); gs = goose((5.6, -3.2, 0), -.6)
for k in range(70): a, b = R.uniform(-14, 14), R.uniform(-6, 18); (abs(a) > 4 or b < -2) and ball(.16, (a, b, .32), mat(['#ffffff', '#ff8fb0', '#ffd23f', '#c98fff'][k % 4], .6), n=1)
ball(17, (9, -210, 25), mat('#fff2c0', 1, emit=3.2), n=4)
sun((1.08, 0, -.42), 2.7, '#ffe6cf', .12); area((3, 15, 11), (0, 0, 4), 1500, 9, '#ffc8a8')

newset('kitchen')
box(40, 40, .2, (0, 0, -.1), mat('#d9cdb8', .5), 0)
for i in range(10):
    for j in range(8): (i + j) % 2 and box(2, 2, .02, (-10 + i * 2.05, -6 + j * 2.05, .01), mat('#8f9a8a', .4), 0)
wl = mat('#f0cf7c', .8); box(13, .4, 16, (-8.1, 7.2, 8), wl, 0); box(13, .4, 16, (9.9, 7.2, 8), wl, 0); box(5.2, .4, 5.4, (.9, 7.2, 2.7), wl, 0); box(5.2, .4, 5, (.9, 7.2, 13.4), wl, 0); box(.4, 30, 16, (-9.5, 0, 8), wl, 0)
fr = mat('#fbf7ef', .5); [box(.4, .6, 5.9, (x, 7, 8.2), fr, .05) for x in (-1.6, .9, 3.4)]; [box(5.4, .6, .4, (.9, 7, z), fr, .05) for z in (5.4, 8.2, 10.9)]
gn = mat('#3f7f72', .5, 'wood'); ct = mat('#e9dcc4', .4, 'stone')
for k in range(7): box(2.5, 2.4, 3.3, (-8.2 + k * 2.6, 5.8, 1.7), gn, .08); box(1.0, .12, .16, (-8.2 + k * 2.6, 4.52, 2.7), mat('#e0b040', .25, metal=1), .05)
box(19, 2.8, .4, (-.4, 5.7, 3.55), ct, .08)
for k in (0, 1, 5, 6): box(2.5, 1.5, 3.6, (-8.2 + k * 2.6, 6.3, 10.2), gn, .08); box(.14, .1, .9, (-7.3 + k * 2.6, 5.5, 9.2), mat('#e0b040', .25, metal=1), .03)
box(9, 4.6, .34, (0, -2.6, 2.9), mat('#b8672e', .35, 'wood'), .12); [box(.5, .5, 2.8, (x, y, 1.4), mat('#8f4f24', .5, 'wood'), .06) for x in (-4, 4) for y in (-4.4, -.8)]
cyl(1.15, 1.15, .1, (0, -3, 3.12), mat('#ffffff', .2), n=40); cyl(.95, .95, .8, (0, -3, 3.55), mat('#fff3e2', .5), n=40, bev=.12); cyl(1.0, 1.0, .22, (0, -3, 3.98), mat('#ff7fa8', .35), n=40, bev=.1)
FL = []
for k in range(4): x = -.45 + k * .3; cyl(.06, .06, .5, (x, -3 + (k % 2) * .2, 4.3), mat(['#4fb0e8', '#ffd23f'][k % 2], .5), n=12); FL.append(ball(.1, (x, -3 + (k % 2) * .2, 4.68), mat('#ffb640', .5, emit=6), scale=(1, 1, 1.7), n=2))
cyl(.9, .5, .6, (-2.9, -2.6, 3.4), mat('#e88a34', .4), n=10); [ball(.36, (-2.9 + math.cos(a) * .42, -2.6 + math.sin(a) * .42, 3.85), mat(c, .35)) for a, c in ((0, '#d8342c'), (1.6, '#7dbb3f'), (3.1, '#ffc81f'), (4.7, '#d8342c'))]
cyl(1.5, .5, 1, (0, -1.6, 10.6), mat('#d8502f', .4), n=28); cyl(.05, .05, 6, (0, -1.6, 14), mat('#222222'))
l = bpy.data.lights.new('p', 'POINT'); l.energy = 800; l.shadow_soft_size = .5; l.color = rgb('#ffe9cf')[:3]; obj('p', l, loc=(0, -2.2, 9.6)); area((-5, -11, 10), (0, 0, 4), 620, 5, '#e4e8ff')

newset('bakery')
box(40, 40, .2, (0, 0, -.1), mat('#c98f58', .5, 'wood'), 0); box(40, .4, 18, (0, 6, 9), mat('#f4dfae', .8), 0); box(40, .5, 5.2, (0, 5.8, 2.6), mat('#fbf4e6', .5, 'siding', scale=1.2), 0)
sh = mat('#8f4f24', .5, 'wood'); br = mat('#d98b2e', .5, 'leaf', scale=.15); cs = [mat(c, .4) for c in ('#ff8fb4', '#8fe0c4', '#fff3d6', '#7a4326')]
for z in (6, 8.9, 11.8):
    box(22, 1.7, .3, (0, 5, z), sh, .06); x = -9.5; k = int(z)
    while x < 9.5:
        k += 1
        if k % 3 == 0: [(cyl(.3, .4, .55, (x + q * .95, 4.8, z + .42), mat('#fff3e2', .6), n=16), ball(.42, (x + q * .95, 4.8, z + .85), cs[(k + q) % 4]), ball(.13, (x + q * .95, 4.75, z + 1.3), mat('#d8202c', .25), n=2)) for q in (0, 1)]; x += 2.2
        elif k % 3 == 1: box(2, .95, 1, (x + .7, 4.8, z + .62), br, .36, seg=5); x += 2.6
        else: [ball(.42, (x + j * .5, 4.8, z + .48), br, scale=(1, .9, .8)) for j in range(5)]; x += 2.9
box(20, 3, 3.1, (0, -2.6, 1.55), mat('#d9924c', .5, 'wood'), .1); box(20.6, 3.5, .34, (0, -2.6, 3.25), mat('#f0cf94', .3, 'wood'), .1)
for j in range(4): box(1.5, .9, .9, (-7.2 + j * 1.9 + (j > 1) * 6.8, -3.1, 3.85), br, .35, seg=5)
area((-6, -9, 13), (0, 0, 4), 1700, 6, '#fff0d6'); area((7, -8, 9), (0, 2, 4), 700, 6, '#ffd6a0')

WD = {k: sky(k) for k in ('day', 'dusk', 'night')}; WORLD = dict(street='day', park='dusk', kitchen='night', bakery='day')
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); s.collection.objects.link(cam); s.camera = cam; cd.dof.use_dof = True; cd.clip_end = 900

# ---------- klip ----------
PI = math.pi
def put(c, x=0, y=0, yaw=0, face='smile', gray=0, sit=False, z=0): c.reset((x, y, z + (.4 if sit else 0)), yaw); c.face(face); c.gray(gray); sit and c.sit(); c.on = True
def talk(c, t, a='talk', b='talk2'): c.face([a, b, a, 'neutral' if int(t * 1.7) % 3 == 2 else b][int(t * 7.5) % 4])
def crowd(t, sp=1, skip=()):
    for i, (c, x, y, d) in enumerate(((N[0], -10.6, 6, 1), (N[1], 10.8, 2, -1), (N[2], -11.6, 20, -1), (N[3], 11.4, 16, 1), (N[4], 9.8, 32, -1))):
        if i in skip: continue
        put(c, x, y - d * t * 2.6 * sp, 0 if d > 0 else PI, 'smile'); c.walk(t * sp + i)
def duo(t, fn='smile', fi='smile', g=1): put(noah, -2.05, 0, 0, fn, g, True); put(ivy, 2.05, 0, 0, fi, 0, True); noah.breathe(t); ivy.breathe(t, 2)
def s1(t, u): crowd(t); put(mara, 1.3, 18, 0, 'smile'); put(N[0], -1.4, 18, 0, 'smile')
def s2(t, u): put(N[0], -.6, 0, .15, 'smile' if u < .25 else 'sad' if u < .7 else 'cry', ease((u - .25) * 2.2)); put(N[2], 3.4, 3 + t * 2.6, PI - .3, 'neutral'); N[2].walk(t); N[0].breathe(t); N[0].head.rotation_euler.x += .16 * ease(u * 2)
def s3(t, u): put(baker, 0, .4, 0, 'sad', 1); baker.breathe(t); baker.head.rotation_euler.x = .1; baker.aL.rotation_euler.x = baker.aR.rotation_euler.x = -.75
def s4(t, u): put(baker, -1.25, .6, PI / 2 - .55, 'shock' if u < .35 else 'love', 1 - ease((u - .2) * 2.5)); put(wife, 1.35 + 1.4 * (1 - ease(u * 3)), .6, -PI / 2 + .55, 'laugh'); [setattr(c.aL.rotation_euler, 'x', -1.3) or setattr(c.aR.rotation_euler, 'x', -1.3) for c in (baker, wife)]; baker.breathe(t); wife.breathe(t, 1)
def s5(t, u): put(baker, 0, .4, 0, 'love'); baker.breathe(t * 2); baker.head.rotation_euler.y = math.sin(t * 5) * .08
def s6(t, u): crowd(t, skip=(0, 1)); put(N[1], -2.2, 0, .2, 'laugh'); put(N[4], 2.2, .6, -.2, 'smile'); N[1].aL.rotation_euler = (0, 2.5 + math.sin(t * 9) * .3, 0); N[1].breathe(t); N[4].breathe(t, 1)
def s7(t, u): put(noah, 0, 0, 0, 'sad', 1); noah.breathe(t)
def s8(t, u): put(noah, 0, 0, 0, 'sad', 1, True, .55); noah.aL.rotation_euler.x = noah.aR.rotation_euler.x = -.9; noah.breathe(t); noah.head.rotation_euler.x += .14
def s8b(t, u): s8(t, u); noah.face('sad' if u < .6 else 'blink')
def s9(t, u): put(mara, 0, 0, .1, 'love' if u < .6 else 'smile'); mara.breathe(t); mara.head.rotation_euler.y = .08
def s10(t, u): put(noah, -1.8, -2.6, PI * .8, 'sad', .0); put(mara, 3.4 + t * .4, 2.6 + t * 2.6, PI - .2, 'neutral'); mara.walk(t); noah.breathe(t); noah.root.rotation_euler.z = PI - .25; noah.aR.rotation_euler.x = -1.1
def s11(t, u): put(noah, 0, -2.5, 0, 'sad', .45 * ease(u * 1.5)); noah.breathe(t)
def s12(t, u): put(noah, 0, -2.5, 0, 'sad' if u < .35 else 'cry', .45 + .55 * ease(u * 1.6)); noah.breathe(t); noah.head.rotation_euler.x += .1
def s13(t, u):
    put(noah, 0, 0, 0, 'sad', 1); noah.breathe(t)
    for i, (c, x, d) in enumerate(((N[0], -4.1, 1), (N[1], 4.2, -1), (N[2], -7.2, -1), (N[3], 6.9, 1), (N[4], 3.6, 1))): put(c, x, (5 if d > 0 else -5) - d * t * 3.2 + i * 1.6, 0 if d > 0 else PI, 'smile'); c.walk(t + i)
def s14(t, u): put(noah, 0, 0, 0, 'sad', 1, True); noah.breathe(t)
def s15(t, u): s14(t, u); noah.root.location.x = -2.05
def s16(t, u): put(noah, -2.05, 0, 0, 'sad', 1, True); k = ease(u * 1.4); put(ivy, 2.05 + (1 - k) * 4, -1.9 * (1 - k), -.9 * (1 - k), 'smile', 0, u > .68); u <= .68 and ivy.walk(t); noah.breathe(t); noah.head.rotation_euler.z = .5 * k; noah.face('sad' if u < .4 else 'shock')
def s17(t, u): put(ivy, 0, -2.5, -.15, 'smile'); talk(ivy, t, 'laugh', 'talk2'); ivy.breathe(t); ivy.aL.rotation_euler = (-2.2, -.3, 0); ivy.head.rotation_euler.y = .1
def s18(t, u): duo(t); noah.root.location.z = -50; ivy.face('smile' if u < .4 else 'laugh'); ivy.head.rotation_euler.z = -.2
def s19(t, u): duo(t, 'neutral'); talk(ivy, t); ivy.aR.rotation_euler = (-1.9 + math.sin(t * 6) * .35, -.2, 0); ivy.head.rotation_euler.z = -.45; noah.head.rotation_euler.z = .3
def s20(t, u): gs.rotation_euler.z = -.2 + math.sin(t * 5) * .25; gs.location.z = abs(math.sin(t * 7)) * .2
def s21(t, u): duo(t, 'neutral'); ivy.root.location.z = -50; noah.head.rotation_euler.z = .5 * ease(u * 1.5); u > .55 and noah.face('smile')
def s22(t, u): duo(t, 'smile', 'smile'); mug_on(); noah.aR.rotation_euler.x = ivy.aL.rotation_euler.x = -1.35 - .1 * math.sin(t * 2); talk(ivy, t)
def s23(t, u): duo(t); noah.head.rotation_euler.y = .16; ivy.head.rotation_euler.y = -.2; ivy.torso.rotation_euler.y = -.06
def s24(t, u): duo(t, 'laugh'); ivy.root.location.z = -50; noah.head.rotation_euler.x = -.14 + math.sin(t * 16) * .05; noah.torso.rotation_euler.x = math.sin(t * 16) * .03
def s25(t, u): duo(t, 'laugh', 'shock'); noah.root.location.z = -50; ivy.head.rotation_euler.z = -.3
def s26(t, u): duo(t, 'neutral', 'shock'); talk(ivy, t, 'talk2', 'shock'); ivy.aL.rotation_euler = (-1.25, .15, 0); ivy.head.rotation_euler.z = -.4; ivy.head.rotation_euler.x = .15
def hand(c, t): put(c, 0, 0, 0, 'neutral', 1, True); c.aR.rotation_euler = (-1.5, 0, 0)
def s27(t, u): duo(t, 'shock'); ivy.root.location.z = -50; noah.aR.rotation_euler = (-2.05, .5, 0); finger(ease(u * 2)); noah.head.rotation_euler.x = .25
def s28(t, u): duo(t, 'love' if u < .55 else 'laugh'); ivy.root.location.z = -50; finger(1); noah.breathe(t * 3); noah.aR.rotation_euler = (-2.3, .35, 0)
def s29(t, u): duo(t, 'smile', 'sad'); finger(1); noah.root.location.z = -50; ivy.aL.rotation_euler = (-2.05, -.5, 0); ivyhand(ease(u * 1.8)); ivy.head.rotation_euler.x = .25; ivy.head.rotation_euler.z = -.15
def s30(t, u): s29(t, 1); ivy.face('sad' if u < .5 else 'cry'); ivy.head.rotation_euler.x = .05
def finger(k): noah.part_gray(noah.tR, 1 - k)
def ivyhand(k): ivy.part_gray(ivy.hL, k); ivy.part_gray(ivy.tL, k)
MUG = [False]
def mug_on(): MUG[0] = True
V3 = Vector
SH = [  # beat, andel, sted, (kamera, mål) start, slut, linse, blænde
 (0, .62, 'street', (0, -74, 30), (0, 40, 8), (0, -40, 9), (0, 40, 13), 34, 9, s1), (0, .38, 'street', (1.6, -9.5, 5), (0, 0, 4.1), (1.1, -7.6, 5), (-.4, 0, 4.4), 42, .5, s2),
 (1, 1, 'bakery', (2.4, -11, 6.2), (0, 0, 4.6), (1.2, -9.6, 6), (0, 0, 4.7), 42, 1, s3), (2, .55, 'bakery', (0, -14.5, 6), (0, 0, 4.7), (0, -12.5, 5.8), (0, 0, 4.7), 44, 1, s4), (2, .45, 'bakery', (.8, -6.6, 5.5), (0, 0, 5.1), (.3, -5.6, 5.4), (0, 0, 5.2), 45, .6, s5),
 (3, 1, 'street', (0, -16, 5), (0, 4, 4.2), (0, -14.5, 5), (0, 4, 4.2), 40, 1.6, s6), (4, 1, 'street', (.9, -7.2, 4.9), (0, 0, 4.5), (.4, -5.8, 4.9), (0, 0, 4.7), 46, .45, s7),
 (5, .55, 'kitchen', (3.4, -13.5, 7.4), (0, 0, 4.4), (2.2, -12, 7), (0, 0, 4.5), 40, 1.6, s8), (5, .45, 'kitchen', (.3, -8.2, 5.7), (0, 0, 5), (.1, -7.2, 5.5), (0, 0, 5), 46, .7, s8b),
 (6, .3, 'park', (.7, -7.2, 5), (0, 0, 4.7), (.3, -6.2, 5), (0, 0, 4.8), 45, .5, s9), (6, .4, 'park', (-2.6, -14.5, 5.8), (.6, 2, 3.9), (-2.2, -13.5, 5.6), (.8, 3, 4), 40, 1.6, s10), (6, .3, 'park', (.5, -9.3, 4.9), (0, -2.5, 4.5), (.3, -8.5, 4.9), (0, -2.5, 4.7), 45, .5, s11),
 (7, 1, 'park', (-.5, -8.7, 4.9), (0, -2.5, 4.7), (-.2, -7.2, 4.9), (0, -2.5, 4.8), 47, .45, s12), (8, .55, 'street', (4, -17, 11), (0, 0, 3), (2.5, -14.5, 9.5), (0, 0, 3.2), 40, 2, s13), (8, .45, 'street', (-.8, -8, 4.6), (0, 0, 4.4), (-.4, -6.6, 4.7), (0, 0, 4.6), 45, .5, s13),
 (9, .5, 'park', (-2.2, 17, 7.6), (1, -30, 5.6), (-1.2, 12.5, 6.4), (1, -30, 6), 36, 4, s15), (9, .5, 'park', (-4, -9.6, 4.9), (-2.05, 0, 4.4), (-3.2, -7.8, 4.9), (-2.05, 0, 4.7), 44, .6, s15),
 (10, 1, 'park', (0, -17, 5.6), (0, 0, 3.7), (0, -15.8, 5.4), (0, 0, 3.8), 42, 1.6, s16), (11, 1, 'park', (-.9, -8.9, 4.7), (0, -2.5, 4.7), (-.5, -8.2, 4.7), (0, -2.5, 4.8), 44, .5, s17), (12, .5, 'park', (1, -7.6, 4.9), (2.05, 0, 4.3), (1.3, -6.4, 4.9), (2.05, 0, 4.9), 44, .5, s18), (12, .5, 'park', (3, -6, 4.3), (2.05, 0, 3.7), (2.7, -5.6, 5.2), (2.05, 0, 5), 44, .6, s18),
 (13, .6, 'park', (0, -16, 5.4), (0, 0, 3.9), (0, -14.6, 5.3), (0, 0, 4), 44, 1.4, s19), (13, .4, 'park', (8.2, -9.4, 2.4), (5.6, -3.2, 1.7), (7.6, -8.4, 2.3), (5.6, -3.2, 1.9), 44, .6, s20), (14, 1, 'park', (-.9, -7.2, 4.9), (-2.05, 0, 4.7), (-1.2, -6, 4.9), (-2.05, 0, 4.9), 45, .5, s21),
 (15, .5, 'park', (0, -15.4, 5.2), (0, 0, 4), (0, -14.2, 5.2), (0, 0, 4.1), 44, 1.4, s22), (15, .5, 'park', (0, 12.5, 6.2), (2, -30, 5.8), (0, 15, 6.8), (2, -30, 5.8), 37, 4, s23), (16, 1, 'park', (-1.3, -6.8, 4.8), (-2.05, 0, 4.8), (-1.6, -5.9, 4.9), (-2.05, 0, 5), 45, .5, s24), (17, 1, 'park', (1.2, -6.8, 4.9), (2.05, 0, 4.8), (1.5, -5.6, 4.9), (2.05, 0, 5), 46, .45, s25),
 (18, 1, 'park', (-.3, -14, 5), (.5, 0, 4.1), (.3, -12.4, 5), (.8, 0, 4.2), 44, 1, s26), (19, 1, 'park', (-1, -9.6, 5.3), (-1.4, -1, 4.6), (-.6, -5.2, 5.5), (-.75, -1.3, 4.75), 46, .8, s27), (20, 1, 'park', (-1.6, -7.4, 4.9), (-1.9, 0, 4.7), (-1.6, -6.3, 4.9), (-1.9, 0, 4.8), 45, .6, s28),
 (21, .5, 'park', (1, -9.2, 5.3), (1.4, -1, 4.6), (.6, -5.4, 5.5), (.75, -1.3, 4.75), 46, .8, s29), (21, .5, 'park', (1.4, -7, 4.9), (2, 0, 4.7), (1.7, -5.6, 4.9), (2.05, 0, 4.9), 46, .5, s30)]
cur = {}; J = []
for n, x in enumerate(SH):
    b = TL[x[0]]; st = b['start'] + cur.get(x[0], 0) * b['dur']; cur[x[0]] = cur.get(x[0], 0) + x[1]; J.append((st, x[1] * b['dur']))
json.dump([[round(a, 3), round(d, 3)] for a, d in J], open(OUT + '/klip.json', 'w'))
def frame(n, t, path):
    b, _, st, c0, l0, c1, l1, lens, fs, fn = SH[n]; u = t / J[n][1]
    for k, c in SETS.items(): c.hide_render = k != st
    s.world = WD[WORLD[st]]; MUG[0] = False
    for c in ALL: c.on = False
    gs.location.z = 0; finger(0); ivyhand(0); fn(t, u)
    for c in ALL:
        if not c.on: c.root.location.z = -60
    for g in (mR, mL): g.scale = (1,) * 3 if MUG[0] else (.001,) * 3; g.rotation_euler.x = 1.35
    k = ease(u) * .6 + u * .4; p = V3(c0).lerp(V3(c1), k); q = V3(l0).lerp(V3(l1), k); cam.location = p; cam.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens; cd.dof.aperture_fstop = fs; cd.dof.focus_distance = (q - p).length - .6 if fs < 3 else 60
    s.render.filepath = path; bpy.ops.render.render(write_still=True)
jobs = []
for n, (a, d) in enumerate(J):
    if only and str(n) not in only: continue
    if STILL: jobs.append((n, d * .65, f'{OUT}/s{n:02d}.jpg'))
    else: jobs += [(n, f / FPS, f'{OUT}/{n:02d}_{f:03d}.jpg') for f in range(math.ceil((a + d) * FPS - 1e-6) - math.ceil(a * FPS - 1e-6))]
jobs.sort(key=lambda j: (SH[j[0]][2], j[0])); m = len(jobs); jobs = jobs[m * (pi - 1) // pn:m * pi // pn]; t0 = time.time()
for i, (n, t, p) in enumerate(jobs):
    if os.path.exists(p) and not STILL: continue
    frame(n, t, p)
    if i % 10 == 0 or STILL: print('BILLED', i, len(jobs), SH[n][2], round(time.time() - t0), flush=True)
print('FAERDIG', flush=True)
