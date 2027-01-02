# Stederne i filmene. Hvert sted er en samling (collection), som film.py tænder og slukker. Figurerne står ved (0, 0) og kigger mod -Y.
from lib import *; import lib
SETS = {}
def newset(n): SETS[n] = coll(n)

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

newset('park')
box(300, 60, .4, (0, 22, -.2), mat('#7dbb3f', .9, 'grass'), 0); box(300, 60, .2, (0, -36, -.75), mat('#5b6fa8', .07, 'grass', scale=.35), 0); box(300, 1.6, .8, (0, -7.4, -.3), mat('#b98f63', .9, 'stone'), .3); box(400, 200, .4, (0, -165, -.2), mat('#6f9c45', .9, 'grass'), 0)
bench((0, 0, 0)); R = random.Random(4)
for k in range(8): box(3.4 + R.random(), 2.4, .22, (R.random() * 1 - .5, 4.2 + k * 2.7, .05), mat(['#dcb488', '#cfa67c'][k % 2], .85, 'stone'), .12, rot=(0, 0, R.random() * .2 - .1))
for k in range(26): pine((-95 + k * 7.6 + R.random() * 3, -70 - R.random() * 16, 0), 1.1 + R.random() * .5, ['#4b7d3c', '#3f6e3a', '#5a8a42'][k % 3])
for x, y, c, z in ((-15, 9, '#6fb83d', 1), (14, 14, '#f08fb4', .95), (-24, -3, '#f08fb4', .8), (24, -2, '#6fb83d', .9), (-11, 26, '#5cab3c', 1), (9, 30, '#6fb83d', .9)): tree((x, y, 0), c, z, int(x + 50))
for k, (x, y) in enumerate(((-24, 34), (-9, 42), (7, 42), (23, 35), (38, 26), (-39, 26))): p = PAL[(k * 5 + 1) % 6]; house((x, y, 0), 0, p[0], p[1], p[2], p[3])
lamp((-7.2, 1.5, 0)); lamp((7.4, 1.5, 0)); gs = goose((5.6, -3.2, 0), -.6)
for k in range(70): a, b = R.uniform(-14, 14), R.uniform(-6, 18); (abs(a) > 4 or b < -2) and ball(.16, (a, b, .32), mat(['#ffffff', '#ff8fb0', '#ffd23f', '#c98fff'][k % 4], .6), n=1)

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


newset('room')   # soveværelse om natten: seng til venstre, vindue bag figuren
box(40, 40, .2, (0, 0, -.1), mat('#a9744a', .5, 'wood'), 0); cyl(4.6, 4.6, .08, (0, -2.5, .05), mat('#e7b7c8', .9, 'grass'), n=40)
wl = mat('#8fa6d8', .8); box(9, .4, 16, (-7.1, 7.2, 8), wl, 0); box(9, .4, 16, (7.1, 7.2, 8), wl, 0); box(5.2, .4, 5, (0, 7.2, 2.5), wl, 0); box(5.2, .4, 5, (0, 7.2, 13.4), wl, 0); box(.4, 30, 16, (-11.5, 0, 8), wl, 0); box(.4, 30, 16, (11.5, 0, 8), wl, 0)
[box(.4, .6, 5.9, (x, 7, 8), fr, .05) for x in (-2.5, 0, 2.5)]; [box(5.4, .6, .4, (0, 7, z), fr, .05) for z in (5.1, 8, 10.8)]; [box(1.5, .3, 7.6, (q * 3.5, 6.7, 7.6), mat('#f2d06b', .8, 'rib'), .1) for q in (-1, 1)]
bw = mat('#9a5d34', .5, 'wood'); box(6, 9.6, 1.1, (-7.4, 1.6, .9), bw, .15); box(6, .5, 4.6, (-7.4, 6.6, 2.3), bw, .2); box(5.6, 9, .9, (-7.4, 1.6, 1.8), mat('#fbf7ef', .7), .35, seg=5); box(5.8, 6, .6, (-7.4, 0, 2.15), mat('#4f86c6', .8, 'cloth'), .28, seg=5); box(3.6, 1.7, .8, (-7.4, 5.2, 2.6), mat('#ffffff', .7), .35, seg=5)
box(5, 2.2, 3.2, (6.6, 5.6, 1.6), bw, .1); [box(4.4, .1, 1.1, (6.6, 4.46, z), mat('#b9774a', .5, 'wood'), .05) for z in (1, 2.35)]; cyl(.5, .35, .9, (7.9, 5.4, 3.7), mat('#d8502f', .4), n=20); cyl(.95, .55, 1, (7.9, 5.4, 4.7), mat('#fff0c8', .5, emit=1.6), n=24)
box(1.5, .2, 1.9, (5.6, 5.9, 4.2), mat('#e0b040', .3, metal=1), .06, rot=(-.15, 0, 0)); box(1.2, .2, 1.6, (5.6, 5.82, 4.2), mat('#ff9fb8', .5), .02, rot=(-.15, 0, 0)); box(3.4, .12, 2.4, (7, 6.95, 9), mat('#f6efe4', .5), .05); box(3, .14, 2, (7, 6.9, 9), mat('#ff8a5c', .6), .02)
area((-5, -11, 11), (0, 0, 4), 900, 5, '#dfe4ff'); l = bpy.data.lights.new('p', 'POINT'); l.energy = 520; l.shadow_soft_size = .6; l.color = rgb('#ffcf96')[:3]; obj('p', l, loc=(6, 2, 7))

newset('station')   # perron med tog. Toget er sin egen gruppe (TRAIN), så det kan køre
box(300, 40, .4, (0, -14, -.2), mat('#c9c0b6', .8, 'stone', scale=.5), 0); box(300, .9, .06, (0, 4.6, .03), mat('#f6c530', .6), 0); box(300, 30, .3, (0, 20, -2.2), mat('#7d736c', .9, 'asphalt'), 0); box(300, 200, .3, (0, 130, -2.3), mat('#7dbb3f', .9, 'grass'), 0)
[box(300, .25, .3, (0, y, -1.9), mat('#8d9199', .3, metal=1), 0) for y in (7.5, 11.5)]
for k in range(-4, 5): box(.55, .55, 12, (k * 13 + 6.5, 1.8, 6), mat('#2f6f78', .5), .08); box(.9, .9, .6, (k * 13 + 6.5, 1.8, .3), mat('#23242a', .5), .08)
box(130, 9, .5, (0, .8, 12.2), mat('#b6403a', .6, 'siding'), .1); box(130, .5, 1, (0, -3.6, 11.9), mat('#f6efe4', .6), .1)
for k in range(22): tree((-95 + k * 9, 34 + (k % 3) * 5, -2), ['#5cab3c', '#6fbb45', '#4f9c3a'][k % 3], 1.15, k)
TRAIN = empty(loc=(0, 9.5, -1.6)); tr = mat('#2f6fd0', .3); ts = mat('#f6f3ec', .35); tg = mat('#ffe9b0', .3, emit=1.1)
for c in range(-2, 3):
    X = c * 31; box(30, 6.4, 9.2, (X, 0, 6), tr, .7, TRAIN, seg=4); box(30.1, 6.5, .9, (X, 0, 4.2), ts, .05, TRAIN); box(29, 5.6, .5, (X, 0, 10.8), ts, .2, TRAIN); [box(3.2, .2, 2.9, (X - 11 + k * 4.4, -3.2, 7.4), tg, .25, TRAIN) for k in range(6) if k not in (1, 4)]; [box(3.4, .22, 7.2, (X + q * 6.6, -3.2, 5.3), ts, .1, TRAIN) for q in (-1, 1)]; [box(1.1, .1, 2.6, (X + q * 6.6 + e * .8, -3.35, 7.2), tg, .1, TRAIN) for q in (-1, 1) for e in (-1, 1)]; [cyl(1.1, 1.1, .6, (X + w, -2.2, .9), mat('#2a2529', .4), TRAIN, (1.571, 0, 0)) for w in (-11, -8, 8, 11)]
clk = empty(loc=(-3.4, .6, 9.6)); cyl(1.1, 1.1, .4, (0, 0, 0), mat('#ffffff', .4), clk, (1.571, 0, 0), n=32); tube([[(math.cos(a) * 1.15, -.15, math.sin(a) * 1.15, .1) for a in np.linspace(0, 6.28, 17)[:-1]]], mat('#23242a', .4), clk, close=True); box(.12, .1, .8, (0, -.25, .35), mat('#23242a'), 0, clk); box(.12, .1, .55, (.25, -.25, 0), mat('#23242a'), 0, clk, (0, 1.571, 0)); box(.2, .2, 1.4, (0, 0, 1.7), mat('#23242a'), 0, clk)

# ---------- lys ude: dag, aften eller nat ----------
newset('L_day'); sun((.72, .22, -.55), 3.3, '#fff0da')
newset('L_dusk'); sun((1.08, 0, -.42), 2.7, '#ffe6cf', .12); area((3, 15, 11), (0, 0, 4), 1500, 9, '#ffc8a8'); ball(17, (9, -210, 25), mat('#fff2c0', 1, emit=3.2), n=4)
newset('L_night'); sun((.8, .2, -.6), .75, '#aebcff', .1); area((-7, -9, 11), (0, 0, 3.5), 1300, 5, '#ffd9a0'); area((7, 9, 11), (0, 0, 4), 900, 5, '#8fa0ff'); ball(9, (60, 230, 120), mat('#fff8e0', 1, emit=2.5), n=4)
OUT_ = ('street', 'park', 'station'); SIT = dict(street=.0, park=.4, kitchen=.55, bakery=.5, room=.4, station=.4); TIME = dict(street='day', park='dusk', kitchen='night', bakery='day', room='night', station='day')
