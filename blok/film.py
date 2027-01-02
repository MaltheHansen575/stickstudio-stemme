# Laver billederne til en film ud fra et manus: python3 blok/film.py tl.json udmappe [--stills] [--part=1/8] [--only=0,5]
# tl.json kommer fra auto/tts.cjs. Alt, der ses, står i manusets "shots" (se blok/LÆSMIG.md og blok/ord.json). Billeder gemmes som <klip>_<nr>.jpg
import sys, os, json, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; import lib
A = sys.argv; D = json.load(open(A[1])); TL = D['tl']; OUT = A[2]; os.makedirs(OUT, exist_ok=True); STILL = '--stills' in A
part = next((a[7:] for a in A if a.startswith('--part=')), '1/1'); pi, pn = map(int, part.split('/')); only = next((a[7:].split(',') for a in A if a.startswith('--only=')), None)
W = int(os.environ.get('W', 540)); s = start(W, W * 16 // 9, int(os.environ.get('SPP', 14))); FPS = int(os.environ.get('FPS', 15)); PI = math.pi; V3 = Vector
ORD = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ord.json')))
ease = lambda x: 0 if x < 0 else 1 if x > 1 else x * x * (3 - 2 * x)
from steder import *; from steder import SETS

# ---------- klip: [beat, start, længde, manus-klip] ----------
SH = []
for b, x in enumerate(TL):
    q = x['scene']['shots']; w = sum(k.get('w', 1) for k in q); t = x['start']
    for k in q: d = x['dur'] * k.get('w', 1) / w; SH.append((b, t, d, k)); t += d
json.dump({'klip': [[round(a, 3), round(d, 3)] for _, a, d, _ in SH], 'fps': FPS}, open(OUT + '/klip.json', 'w'))

# ---------- figurer ----------
coll('cast'); from rbx import Rbx
CAST = TL[0]['scene'].get('cast') or {}; FEM = ORD['kvinder']; used = {n for *_, k in SH for n in k.get('who', {})}
C = {n: Rbx(CAST.get(n, n), CAST.get(n, n) in FEM, freckle=CAST.get(n, n) == 'mia') for n in sorted(used)}
N = [Rbx(a, a in FEM) for a in [a for a in ('kai', 'pizza_guy', 'tess', 'fogg', 'grandma', 'zoe', 'teacher') if a not in {CAST.get(n, n) for n in used}][:5]] if any(k.get('crowd') for *_, k in SH) else []

# ---------- ting i hånden: samme størrelse som kruset, bunden nede ved hånden ----------
def heart(p, r, m, loc=(0, 0, 0)): g = empty(p, loc); [ball(r, (q * r * .62, 0, r * .55), m, g) for q in (-1, 1)]; cyl(.02, r * 1.52, r * 1.9, (0, 0, -r * .62), m, g, n=32).scale = (1, .7, 1); return g
RED = mat('#e0283c', .35)
def ting(k, p):
    g = empty(p)
    if k == 'mug': mug(g, (0, 0, 0), mat('#f2f4f6', .3))
    elif k == 'flower':
        tube([[(0, 0, -.5, .05), (.03, 0, .3, .05), (0, 0, 1.1, .05)]], mat('#3f8f3a', .6), g); [ball(.2, (math.cos(a) * .24, 0, 1.3 + math.sin(a) * .24), mat('#ff5f8f', .5), g, n=2) for a in np.linspace(0, 6.28, 7)[:-1]]; ball(.18, (0, -.1, 1.3), mat('#ffd23f', .5), g, n=2)
    elif k == 'letter': box(1.5, .07, 1, (0, 0, .2), mat('#fff6e4', .7), .02, g); [box(.95, .03, .05, (0, -.045, .1 - q * .0 + .0), mat('#d9c9ae', .7), 0, g, (0, e * .62, 0)).__setattr__('location', (e * .38, -.045, .42)) for q, e in ((0, 1), (0, -1))]; heart(g, .13, RED, (0, -.1, .22))
    elif k == 'phone': box(.62, .09, 1.15, (0, 0, .25), mat('#1d1f26', .25), .08, g); box(.52, .03, .98, (0, .05, .27), mat('#9fd4ff', .2, emit=1.5), .04, g); box(.52, .03, .98, (0, -.05, .27), mat('#9fd4ff', .2, emit=1.5), .04, g)
    elif k == 'gift': box(1, 1, .9, (0, 0, .35), mat('#ff6f91', .4), .05, g); box(1.03, .22, .93, (0, 0, .35), mat('#fff3d6', .4), .02, g); box(.22, 1.03, .93, (0, 0, .35), mat('#fff3d6', .4), .02, g); [ball(.2, (q * .2, 0, .95), mat('#fff3d6', .4), g, (1.2, .6, .8)) for q in (-1, 1)]
    elif k == 'ring': box(.72, .62, .4, (0, 0, 0), mat('#7a1f3a', .5), .08, g); box(.72, .12, .6, (0, .3, .42), mat('#7a1f3a', .5), .05, g, (-.25, 0, 0)); tube([[(math.cos(a) * .17, -.05, .36 + math.sin(a) * .17, .04) for a in np.linspace(0, 6.28, 13)[:-1]]], mat('#ffcf40', .2, metal=1), g, close=True); ball(.1, (0, -.05, .6), mat('#d8f4ff', .05, emit=.8), g, n=1)
    elif k == 'heart': heart(g, .36, mat('#ff2f55', .25, emit=.35), (0, 0, .4))
    elif k == 'umbrella': cyl(.05, .05, 4.6, (0, 0, 1.9), mat('#3a2a24', .5), g); cyl(2.5, .12, 1.1, (0, 0, 4.3), mat('#e0283c', .5, 'cloth'), g, n=10); ball(.1, (0, 0, 4.95), mat('#3a2a24'), g, n=1)
    elif k == 'balloon': tube([[(0, 0, 0, .025), (.1, 0, 1.6, .025), (0, 0, 3.2, .025)]], mat('#ffffff', .6), g); ball(.85, (0, 0, 4.1), mat('#ff4f6d', .2), g, (1, 1, 1.18))
    elif k == 'suitcase': box(1.7, .7, 1.5, (0, 0, -.95), mat('#a5652f', .5, 'wood'), .15, g); box(.7, .16, .2, (0, 0, -.1), mat('#3a2a24', .5), .06, g); [box(.16, .74, 1.52, (q * .5, 0, -.95), mat('#6a3b1c', .5), .03, g) for q in (-1, 1)]
    elif k == 'photo': box(1.1, .06, 1.3, (0, 0, .3), mat('#ffffff', .6), .02, g); box(.9, .03, .85, (0, -.035, .42), mat('#ffb07a', .6), 0, g); [ball(.14, (q * .16, -.05, .42), mat(c, .6), g, (1, .2, 1), n=2) for q, c in ((-1, '#5a86d8'), (1, '#ffe06a'))]; [box(.24, .02, .22, (q * .16, -.06, .17), mat(c, .6), 0, g) for q, c in ((-1, '#5a86d8'), (1, '#ffe06a'))]
    elif k == 'key': tube([[(math.cos(a) * .2, 0, .7 + math.sin(a) * .2, .06) for a in np.linspace(0, 6.28, 13)[:-1]]], mat('#ffcf40', .2, metal=1), g, close=True); box(.1, .1, .8, (0, 0, .15), mat('#ffcf40', .2, metal=1), .03, g); [box(.25, .1, .1, (.14, 0, z), mat('#ffcf40', .2, metal=1), .02, g) for z in (-.15, .08)]
    elif k == 'candle': cyl(.2, .2, .7, (0, 0, .2), mat('#fff3e2', .5), g); ball(.13, (0, 0, .75), mat('#ffb640', .5, emit=8), g, (1, 1, 1.8), n=2)
    elif k == 'jar': cyl(.45, .45, .95, (0, 0, .3), mat('#cfe9f5', .08), g, bev=.08); cyl(.4, .4, .16, (0, 0, .85), mat('#b98f63', .7), g); ball(.3, (0, -.2, .3), mat('#ffd84a', .3, emit=5), g, n=2)
    return g
HOLD = {}   # (figur, arm) -> {ting: gruppe}
for *_, k in SH:
    for n, a in k.get('who', {}).items():
        for w in a.split():
            if w.startswith(('hold=', 'holdL=')): arm = 'L' if w[4] == 'L' else 'R'; v = w.split('=')[1]; h = HOLD.setdefault((n, arm), {}); v in h or h.update({v: ting(v, empty(C[n].aL if arm == 'L' else C[n].aR, (0, 0, -1.35)))})

# ---------- det, reglerne kan gøre ved en figur ud over grå ----------
font = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../town3d/fonts/Poppins-Bold.ttf')); SIGN = {}; THREAD = {}
def sign(n, txt, col):
    if n not in SIGN:
        g = empty(C[n].root, (0, 0, 7)); cu = bpy.data.curves.new('s', 'FONT'); cu.font = font; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = 1.35; cu.extrude = .1; cu.bevel_depth = .03; o = obj('s', cu, g, (0, 0, 0), None, (1.571, 0, 0)); h = heart(g, .55, mat('#ff2f55', .3, emit=1.2)); SIGN[n] = (g, o, h)
    g, o, h = SIGN[n]; g['on'] = 1; c = C[n].root.rotation_euler.z; g.rotation_euler.z = -c; isH = txt == 'heart'; o.hide_render = isH
    for z in h.children: z.hide_render = not isH
    if not isH and o.data.body != txt: o.data.body = txt
    o.data.materials.clear(); o.data.materials.append(mat(col, .4, emit=2.2)); return g
def ghost(c, k):   # 1 = helt væk
    for o in c.root.children_recursive:
        if o.type not in ('MESH', 'CURVE') or not o.data.materials: continue
        m = o.data.materials[0]; p = next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
        if not p or 'mx' in m and m['mx'] == -1: continue
        if 'mx' not in m:
            if not k or not m.name.startswith(c.name): continue
            N_, L = m.node_tree.nodes, m.node_tree.links; out = next(x for x in N_ if x.type == 'OUTPUT_MATERIAL'); src = out.inputs[0].links[0].from_socket; mx = N_.new('ShaderNodeMixShader'); tr = N_.new('ShaderNodeBsdfTransparent'); mx.name = 'GHOST'; L.new(src, mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0]); m['mx'] = 1
        m.node_tree.nodes['GHOST'].inputs[0].default_value = k

# ---------- vejr: ét net, der falder i ring ----------
WX = {}
def weather(kind):
    R = random.Random(7); g = []
    m = {'rain': mat('#cfe2ff', .2, emit=.55), 'snow': mat('#ffffff', .8, emit=.5), 'petals': mat('#ff9fc0', .7, emit=.2)}[kind]; w, h = {'rain': (.012, .8), 'snow': (.06, .11), 'petals': (.17, .12)}[kind]; v, f = [], []
    for _ in range({'rain': 420, 'snow': 420, 'petals': 130}[kind]):
        x, y, z = R.uniform(-11, 11), R.uniform(-10, 12), R.uniform(0, 20); i = len(v); a = R.random() * 3 if kind != 'rain' else 0; dx, dy = math.cos(a) * w, math.sin(a) * w
        v += [(x - dx, y - dy, z), (x + dx, y + dy, z), (x + dx, y + dy, z + h), (x - dx, y - dy, z + h)]; f.append((i, i + 1, i + 2, i + 3))
    me = bpy.data.meshes.new('wx'); me.from_pydata(v, [], f)
    for z in (0, 20): o = obj('wx', me, None, (0, 0, z), m); o.visible_shadow = False; g.append(o)
    return g
for k in {k.get('weather') for *_, k in SH} - {None}: coll('wx_' + k); WX[k] = (lib.COL, weather(k))

coll('kamera'); WD = {k: sky(k) for k in ('day', 'dusk', 'night')}
cd = bpy.data.cameras.new('c'); cam = obj('c', cd); s.camera = cam; cd.dof.use_dof = True; cd.clip_end = 900

# ---------- handlinger ----------
def num(v, u):   # "1>0" glider fra 1 til 0 gennem klippet
    p = [float(x) for x in v.split('>')]
    return p[0] if len(p) == 1 else p[0] + (p[1] - p[0]) * ease(u * 1.25)
def pick(v, u): p = v.split('>'); return p[min(len(p) - 1, int(u * len(p)))]
def arms(c, k, t, kv, arm):
    L, R = c.aL.rotation_euler, c.aR.rotation_euler; q = ('L', 'R') if arm is None else (arm,); S = lambda r, e, x, y: setattr(r, 'x', x) or setattr(r, 'y', e * y)
    for a in q:
        r, e = (L, 1) if a == 'L' else (R, -1)
        if k == 'wave': r.x, r.y = 0, e * (2.5 + math.sin(t * 9) * .3)
        elif k == 'hold': S(r, e, -1.3 - .06 * math.sin(t * 2), .05)
        elif k == 'reach': S(r, e, -1.45, -.1)
        elif k == 'up': S(r, e, -2.9 + math.sin(t * 7) * .12, .15)
        elif k == 'point': S(r, e, -1.55, -.05)
        elif k == 'hug': S(r, e, -1.35, -.42)
        elif k == 'see': S(r, e, -2.1, -.45)     # kigger på sin hånd
        elif k == 'cry': S(r, e, -2.45, -.5)     # hænder for ansigtet
        elif k == 'talk': S(r, e, -1.1 + math.sin(t * 6 + (a == 'L')) * .35, .1)
        elif k == 'down': S(r, e, 0, .07)
def act(n, a, t, u, st):
    c = C[n] if isinstance(n, str) else n; fl, kv = set(), {}
    for w in a.split(): k, _, v = w.partition('='); kv.update({k: v}) if v else fl.add(k)
    g = lambda k, d=0: num(kv[k], u) if k in kv else d
    base = .5 if st == 'bakery' else 0; sit = 'sit' in fl; z = (SIT[st] if sit else base) + g('float') + (.25 * math.sin(t * 1.8) if 'float' in kv else 0)
    dy = -2.5 if st == 'park' and not sit else 0   # bænken står ved y=0
    c.reset((g('x'), g('y', dy), z), math.radians(g('turn'))); c.on = True; c.at = V3((g('x'), g('y', dy), z)); c.turn = math.radians(g('turn')); c.size = g('size', 1); c.root.scale = (c.size,) * 3
    sit and c.sit()
    if fl & {'walk', 'run'}: c.walk(t, *((11, .95) if 'run' in fl else (6.5, .6)))
    if 'lie' in fl: c.root.rotation_euler.x = -1.5; c.root.location.z = z + .6; c.at = V3((g('x'), g('y') + 3.6, z - 3.6)) if st != 'room' else V3((g('x'), g('y') + 3.6, z - 1.5)); c.root.location.z = z + (2.7 if st == 'room' else .6)
    if 'kneel' in fl: c.lL.rotation_euler.x = -1.5; c.lR.rotation_euler.x = .2; c.root.location.z = z - .9; c.at.z -= .9
    c.breathe(t, len(c.name))
    for k, arm in (('arm', None), ('armL', 'L'), ('armR', 'R')):
        if k in kv: arms(c, pick(kv[k], u), t, kv, arm)
    for k, arm in (('hold', 'R'), ('holdL', 'L')):
        if k in kv:
            if not ({'arm', 'arm' + arm} & set(kv)) and kv[k] != 'suitcase': arms(c, 'hold', t, kv, arm)
            p = HOLD[(n, arm)][kv[k]]; r = (c.aR if arm == 'R' else c.aL).rotation_euler; p['on'] = 1; p.parent.location = (0, -.62 if kv[k] != 'suitcase' else 0, -1.3); p.rotation_euler = (-r.x, 0, 0) if kv[k] != 'suitcase' else (0, 0, 0)
    f = pick(kv.get('face', 'smile'), u)
    if 'talk' in fl: m = ['talk', 'talk2', 'talk', 'neutral' if f != 'laugh' else 'laugh', 'talk2']; f = m[int(t * 7.5) % 5]
    if f in ('smile', 'neutral', 'sad', 'think') and (t + len(c.name) * .7) % 2.9 < .12: f = 'blink'
    c.face(f); c.head.rotation_euler.z += math.radians(g('look')); c.head.rotation_euler.x += math.radians(g('nod')); c.head.rotation_euler.y += math.radians(g('tilt'))
    if f == 'laugh' and 'talk' not in fl: c.head.rotation_euler.x += math.sin(t * 16) * .05 - .08; c.torso.rotation_euler.x += math.sin(t * 16) * .03
    if f == 'cry': c.head.rotation_euler.x += .1; c.torso.rotation_euler.x += math.sin(t * 11) * .012
    c.gray(g('gray'))
    for arm in 'LR':
        if 'hand' + arm in kv: c.hand(arm, g('hand' + arm))     # 1 = farver i hånden, 0 = grå
    ghost(c, g('ghost'))
    if 'sign' in kv: v = pick(kv['sign'], u).replace('_', ' '); sign(n, v, kv.get('signcol', '#ffd84a')).location.z = 6.45 + .1 * math.sin(t * 2.4)
def crowd(t):
    for i, (c, (x, y, d)) in enumerate(zip(N, ((-10.6, 6, 1), (10.8, 2, -1), (-11.6, 20, -1), (11.4, 16, 1), (9.8, 32, -1)))):
        act(c, f'x={x} y={y - d * t * 2.6} turn={0 if d > 0 else 180} face=smile walk', t + i, 0, 'street')

# ---------- kamera ----------
def camera(k, st, u):
    c0 = k.get('cam', 'two'); nm, _, tg = c0.partition(':'); L = [C[n] for n in k.get('who', {})]
    if isinstance(k.get('kam'), list): p0, q0, p1, q1, lens, fs = k['kam']; return V3(p0), V3(q0), V3(p1), V3(q1), lens, fs
    me = C[tg] if tg else L[0] if L else None; ix = (me.at.x if me else 0); h = V3((me.at.x, me.at.y, me.at.z + 4.55 * me.size)) if me else V3((0, 0, 4.4)); side = -1 if ix > 0 else 1
    yaw = me.turn if me else 0; yaw = math.atan2(math.sin(yaw), math.cos(yaw)); d = V3((math.sin(yaw * .62 + side * .1), -math.cos(yaw * .62 + side * .1), 0))
    xs = [c.at.x for c in L] or [0]; ys = [c.at.y for c in L] or [0]; mid = V3(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, (min([c.at.z for c in L] or [0])) + 3.9)); far = max(10.5, (max(xs) - min(xs) + 2.9) / .42)
    if nm == 'close': return h + d * 7.4 + V3((0, 0, .25)), h, h + d * 5.9 + V3((0, 0, .2)), h + V3((0, 0, .12)), 45, .5
    if nm == 'medium': return h + d * 10.5 + V3((0, 0, .8)), h - V3((0, 0, .7)), h + d * 9.2 + V3((0, 0, .6)), h - V3((0, 0, .6)), 44, .9
    if nm == 'low': return h + d * 7 + V3((side * .6, 0, -2.9)), h, h + d * 6 + V3((side * .3, 0, -2.7)), h + V3((0, 0, .1)), 40, .8
    if nm == 'high': return h + d * 11 + V3((side * 1.5, 0, 8)), h - V3((0, 0, 1.6)), h + d * 9.5 + V3((0, 0, 7)), h - V3((0, 0, 1.4)), 42, 1.5
    if nm == 'hand': q = h + V3((math.sin(yaw) * 1.6 + (-.9 if 'L=' in k['who'][tg or next(iter(k['who']))] else .9), -1.7, -.5)); return q + V3((side * .5, -7.6, 1.3)), q, q + V3((side * .2, -5.6, 1.1)), q, 46, .7
    if nm == 'back': return mid + V3((-1.6, 15.5, 3.2)), mid + V3((.6, -30, 1.6)), mid + V3((-.8, 12.5, 2.6)), mid + V3((.6, -30, 1.9)), 36, 4
    if nm == 'fly': return V3((0, -74, 30)), V3((0, 40, 8)), V3((0, -40, 9)), V3((0, 40, 13)), 34, 9
    if nm == 'wide': return mid + V3((3, -far - 6.5, 5)), mid - V3((0, 0, .6)), mid + V3((1.8, -far - 4, 3.8)), mid - V3((0, 0, .3)), 40, 2
    if nm == 'goose': q = V3((5.6, -3.2, 1.8)); return q + V3((2.6, -6.2, .6)), q, q + V3((2, -5.2, .5)), q, 44, .6
    return mid + V3((0, -far - .9, 1.3)), mid, mid + V3((0, -far + .5, 1.2)), mid + V3((0, 0, .1)), 44, 1.3

def frame(n, t, path):
    b, _, dur, k = SH[n]; u = t / dur; st = k.get('at') or TL[b]['scene'].get('at') or 'street'; tm = k.get('time') or TL[b]['scene'].get('time') or TIME[st]
    for q, c in SETS.items(): c.hide_render = not (q == st or (st in OUT_ and q == 'L_' + tm))
    for q, (c, g) in WX.items(): c.hide_render = q != k.get('weather'); sp = {'rain': 34, 'snow': 2.6, 'petals': 2.2}[q]; [setattr(o.location, 'z', -(t * sp) % 20 - 20 + i * 20) or setattr(o.location, 'x', 0 if q == 'rain' else math.sin(t) * .5) for i, o in enumerate(g)]
    s.world = WD[tm]
    for c in [*C.values(), *N]: c.on = False
    for h in HOLD.values():
        for g in h.values(): g['on'] = 0
    for g, *_ in SIGN.values(): g['on'] = 0
    gs.location.z = abs(math.sin(t * 7)) * .2 if nmcam(k) == 'goose' else 0; gs.rotation_euler.z = -.6 + (math.sin(t * 5) * .25 if nmcam(k) == 'goose' else 0)
    TRAIN.location.x = num(str(k.get('train', 0)), u) if 'train' in k else 0
    for m, a in k.get('who', {}).items(): act(m, a, t, u, st)
    k.get('crowd') and crowd(t)
    for c in [*C.values(), *N]:
        if not c.on: c.root.location.z = -60
    for g in [g for h in HOLD.values() for g in h.values()] + [g for g, *_ in SIGN.values()]: g.scale = (1,) * 3 if g['on'] else (.001,) * 3
    c0, l0, c1, l1, lens, fs = camera(k, st, u); e = ease(u) * .6 + u * .4; p = c0.lerp(c1, e); q = l0.lerp(l1, e)
    cam.location = p; cam.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens; cd.dof.aperture_fstop = fs; cd.dof.focus_distance = (q - p).length - .6 if fs < 3 else 60
    s.render.filepath = path; bpy.ops.render.render(write_still=True)
nmcam = lambda k: k.get('cam', '').split(':')[0]
jobs = []
for n, (_, a, d, k) in enumerate(SH):
    if only and str(n) not in only: continue
    if STILL: jobs.append((n, d * .62, f'{OUT}/s{n:02d}.jpg'))
    else: jobs += [(n, f / FPS, f'{OUT}/{n:02d}_{f:03d}.jpg') for f in range(math.ceil((a + d) * FPS - 1e-6) - math.ceil(a * FPS - 1e-6))]
jobs = jobs[pi - 1::pn]   # hver maskine får lidt fra alle klip, så de bliver færdige nogenlunde samtidig
t0 = time.time()
for i, (n, t, p) in enumerate(jobs):
    if os.path.exists(p) and not STILL: continue
    frame(n, t, p)
    if i % 20 == 0 or STILL: print('BILLED', i, len(jobs), round(time.time() - t0), flush=True)
print('FAERDIG', flush=True)
