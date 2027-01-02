# Byggeklodser til blokfigur-film i Blender (Cycles): materialer, ansigter, figurer, hår og steder.
# Figurerne kigger mod -Y, Z er op, 1 enhed = ca. 30 cm.
import bpy, math, random, os
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter

TMP = os.environ.get('BLOK_TMP', '/tmp/blok'); os.makedirs(TMP, exist_ok=True)
S = None
def start(w=540, h=960, samples=14):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    r = S.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = w, h; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; r.use_persistent_data = True
    c = S.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST'; c.denoising_prefilter = 'FAST'; c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3
    S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
    return S

def rgb(h, a=1):
    h = h.lstrip('#'); f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (a,)

# ---------- materialer ----------
CACHE = {}
def mat(col, rough=.5, bump=None, emit=0, who=None, scale=1, img=None, metal=0):
    """bump: cloth, knit, rib, wood, plank, grass, leaf, asphalt, stone. who = figur, så den kan miste farven."""
    key = (col, rough, bump, emit, who.name if who else None, scale, img.name if img else None, metal)
    if key in CACHE: return CACHE[key]
    m = bpy.data.materials.new('m'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']
    p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    src = N.new('ShaderNodeRGB'); src.outputs[0].default_value = rgb(col); out = src.outputs[0]
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs[0])
    def node(t, **k):
        n = N.new(t)
        for a, v in k.items():
            if a in n.inputs: n.inputs[a].default_value = v
            else: setattr(n, a, v)
        return n
    if img:
        im = N.new('ShaderNodeTexImage'); im.image = img; im.extension = 'CLIP'; out = im.outputs[0]; L.new(im.outputs[1], p.inputs['Alpha']); m['img'] = im.name
    h = None; st, di = .4, .05
    def ramp(s, a, b, c0='#000000', c1='#ffffff'):
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = a; r.color_ramp.elements[1].position = b; r.color_ramp.elements[0].color = rgb(c0); r.color_ramp.elements[1].color = rgb(c1); L.new(s, r.inputs[0]); return r.outputs[0]
    def mix(f, dark):   # farven varierer med mønsteret
        nonlocal out
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs['Factor'].default_value = 1; L.new(out, x.inputs['A']); L.new(ramp(f, 0, 1, dark, '#ffffff'), x.inputs['B']); out = x.outputs['Result']
    if bump == 'cloth':     # få korte, vandrette folder som på syet stof
        mp.inputs['Scale'].default_value = (.55, .55, 3.4); n = node('ShaderNodeTexNoise', Scale=1.5 * scale, Detail=1); L.new(mp.outputs[0], n.inputs['Vector'])
        r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .60; e[0].color = (1, 1, 1, 1); e[1].position = .68; e[1].color = (1, 1, 1, 1); q = e.new(.64); q.color = (0, 0, 0, 1); L.new(n.outputs[0], r.inputs[0]); h = r.outputs[0]; st, di = .55, .09
    elif bump in ('knit', 'rib'):
        if bump == 'knit':
            w = node('ShaderNodeTexWave', wave_type='BANDS', bands_direction='Z', Scale=2.6 * scale, Distortion=0); w2 = node('ShaderNodeTexWave', wave_type='BANDS', bands_direction='X', Scale=1.7 * scale)
            a = N.new('ShaderNodeVectorMath'); a.operation = 'ADD'; L.new(mp.outputs[0], w2.inputs['Vector']); cb = N.new('ShaderNodeCombineXYZ'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .16; L.new(w2.outputs['Fac'] if 'Fac' in w2.outputs else w2.outputs[1], mu.inputs[0]); L.new(mu.outputs[0], cb.inputs[2]); L.new(mp.outputs[0], a.inputs[0]); L.new(cb.outputs[0], a.inputs[1]); L.new(a.outputs[0], w.inputs['Vector'])
        else: w = node('ShaderNodeTexWave', wave_type='BANDS', bands_direction='X', Scale=1.6 * scale); L.new(mp.outputs[0], w.inputs['Vector'])
        h = w.outputs[1]; st, di = .5, .07; mix(h, '#cfcfcf')
    elif bump in ('wood', 'plank'):
        mp.inputs['Scale'].default_value = (.25, 2.2, 2.2); n = node('ShaderNodeTexNoise', Scale=2.2 * scale, Detail=4, Distortion=.6); L.new(mp.outputs[0], n.inputs['Vector']); h = n.outputs[0]; st, di = .25, .03; mix(ramp(h, .35, .65), '#b99a86')
    elif bump == 'siding':  # brædder på husene
        w = node('ShaderNodeTexWave', wave_type='BANDS', bands_direction='Z', wave_profile='SAW', Scale=.34 * scale); L.new(mp.outputs[0], w.inputs['Vector']); h = w.outputs[1]; st, di = .6, .12; mix(ramp(h, 0, .16), '#a8a3ad')
    elif bump in ('grass', 'leaf', 'asphalt', 'stone'):
        sc = {'grass': 2.6, 'leaf': 5, 'asphalt': 7, 'stone': 1.3}[bump] * scale; n = node('ShaderNodeTexNoise', Scale=sc, Detail=3); L.new(mp.outputs[0], n.inputs['Vector']); h = n.outputs[0]; st, di = {'grass': (.6, .12), 'leaf': (.9, .3), 'asphalt': (.15, .03), 'stone': (.3, .08)}[bump]; mix(ramp(h, .3, .7), {'grass': '#8fb070', 'leaf': '#7f9a68', 'asphalt': '#c8c8c8', 'stone': '#cfc6bc'}[bump])
    if h is not None:
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = di; L.new(h, b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    if who is not None:
        hs = N.new('ShaderNodeHueSaturation'); L.new(out, hs.inputs['Color']); out = hs.outputs[0]; who.hsv.append(hs)
    L.new(out, p.inputs['Base Color'])
    if emit: L.new(out, p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = emit
    CACHE[key] = m; return m

# ---------- former ----------
COL = None
def coll(name):
    global COL
    COL = bpy.data.collections.new(name); S.collection.children.link(COL); return COL
def obj(name, data, parent=None, loc=(0, 0, 0), m=None, rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, data); COL.objects.link(o); o.location = loc; o.rotation_euler = rot
    if parent: o.parent = parent
    if m and data: data.materials.clear(); data.materials.append(m)
    return o
def empty(parent=None, loc=(0, 0, 0)): return obj('e', None, parent, loc)
def box(w, d, h, loc, m, bev=.1, parent=None, rot=(0, 0, 0), seg=3, taper=None):
    me = bpy.data.meshes.new('b'); x, y, z = w / 2, d / 2, h / 2; t = taper or 1
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x * t, -y * t, z), (x * t, -y * t, z), (x * t, y * t, z), (-x * t, y * t, z)]
    me.from_pydata(v, [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); o = obj('b', me, parent, loc, m, rot)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, w / 2.1, d / 2.1, h / 2.1); b.segments = seg; b.harden_normals = True; me.polygons.foreach_set('use_smooth', [True] * 6)
    return o
def ball(r, loc, m, parent=None, scale=(1, 1, 1), n=3):
    import bmesh
    me = bpy.data.meshes.new('s'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=r); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [n > 2] * len(me.polygons)); o = obj('s', me, parent, loc, m); o.scale = scale; return o
def cyl(r1, r2, h, loc, m, parent=None, rot=(0, 0, 0), n=24, bev=0):
    import bmesh
    me = bpy.data.meshes.new('c'); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r1, radius2=r2, depth=h); bm.to_mesh(me); bm.free(); o = obj('c', me, parent, loc, m, rot)
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4 and n > 10
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'
    return o
def tube(strands, m, parent=None, loc=(0, 0, 0), res=3, close=False):
    """strands: liste af [(x,y,z,radius), ...]. Ét objekt med alle lokker."""
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = res; cu.use_fill_caps = True; cu.resolution_u = 4
    for s in strands:
        sp = cu.splines.new('NURBS'); sp.points.add(len(s) - 1); sp.order_u = 3; sp.use_endpoint_u = not close; sp.use_cyclic_u = close
        for p, (x, y, z, r) in zip(sp.points, s): p.co = (x, y, z, 1); p.radius = r
    return obj('t', cu, parent, loc, m)
def inst(o, loc, rot=0, s=1, parent=None):
    """kopi, der deler geometri (også børnene)"""
    c = bpy.data.objects.new('i', o.data); COL.objects.link(c); c.parent = parent
    for md in o.modifiers:
        n = c.modifiers.new(md.name, md.type)
        for a in ('width', 'segments', 'harden_normals', 'limit_method'): setattr(n, a, getattr(md, a))
    c.location = loc; c.rotation_euler = (0, 0, rot); c.scale = (s, s, s)
    for k in o.children: q = inst(k, k.location, 0, 1, c); q.rotation_euler = k.rotation_euler; q.scale = k.scale
    return c

# ---------- ansigter (tegnet, som på en Roblox-figur) ----------
def face_img(kind, fem, skin, freckle=False):
    path = f'{TMP}/f_{kind}_{int(fem)}_{skin[1:]}_{int(freckle)}.png'; name = os.path.basename(path)
    if name in bpy.data.images: return bpy.data.images[name]
    Z = 2; im = Image.new('RGBA', (1024 * Z, 1024 * Z), (0, 0, 0, 0)); d = ImageDraw.Draw(im); K = (28, 18, 16, 255); q = lambda *a: [v * Z for v in a]
    def curve(pts, w, c=K):
        P = []; (a, b, e) = pts
        for i in range(41): t = i / 40; P.append(((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * e[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * e[1]))
        for x, y in P: d.ellipse(q(x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=c)
        d.line([(x * Z, y * Z) for x, y in P], fill=c, width=int(w * Z))
    bl = Image.new('RGBA', im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(bl); a = 190 if kind in ('love', 'laugh') else 120
    rb = skin[1] not in '0123456789abcdef' or len(skin) != 7   # rigtigt Roblox-hoved: ansigtet er smallere
    for x in ((262, 762) if rb else (190, 834)): bd.ellipse(q(x - (62 if rb else 82), 575, x + (62 if rb else 82), 675), fill=(255, 92, 84, a))
    im.alpha_composite(bl.filter(ImageFilter.GaussianBlur(26 * Z))); d = ImageDraw.Draw(im)
    if freckle:
        for s in (-1, 1):
            for dx, dy in ((0, 0), (34, 18), (-30, 22), (6, 42), (58, 46)): x = 512 + s * (240 + dx * s); d.ellipse(q(x - 7, 590 + dy - 7, x + 7, 590 + dy + 7), fill=(150, 84, 50, 190))
    curve([(494, 590), (512, 606), (530, 590)], 9, (90, 45, 35, 120))
    ex, ey = 205, 450
    for s in (-1, 1):
        x = 512 + s * ex
        if kind in ('laugh', 'blink'):
            c = -46 if kind == 'laugh' else 40; curve([(x - 66, ey + 20), (x, ey + 20 + c * 1.6), (x + 66, ey + 20)], 17)
            if fem: curve([(x + s * 62, ey + 18), (x + s * 84, ey + 8), (x + s * 100, ey - 12)], 11)
        else:
            rx, ry = (56, 82) if kind != 'shock' else (70, 88)
            if kind in ('shock',): d.ellipse(q(x - 92, ey - 108, x + 92, ey + 108), fill=(255, 255, 255, 255), outline=K, width=9 * Z); rx, ry = 50, 62
            d.ellipse(q(x - rx, ey - ry, x + rx, ey + ry), fill=(22, 13, 12, 255))
            g = Image.new('RGBA', im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g); gd.ellipse(q(x - rx * .7, ey + ry * .1, x + rx * .7, ey + ry * .86), fill=(120, 66, 34, 210)); im.alpha_composite(g.filter(ImageFilter.GaussianBlur(9 * Z))); d = ImageDraw.Draw(im)
            d.ellipse(q(x - 30, ey - ry * .68, x + 12, ey - ry * .68 + 50), fill=(255, 255, 255, 255)); d.ellipse(q(x + 10, ey + 26, x + 32, ey + 50), fill=(255, 255, 255, 235))
            if kind == 'love': d.ellipse(q(x - 34, ey + 30, x - 16, ey + 48), fill=(255, 255, 255, 220))
            curve([(x - s * 62, ey - ry + 12), (x, ey - ry - 26), (x + s * 70, ey - ry + 20)], 14)
            if kind == 'sad' or kind == 'cry': curve([(x - 52, ey + ry + 18), (x, ey + ry + 32), (x + 52, ey + ry + 18)], 6, (70, 35, 30, 120))
            if fem:
                for k in range(3): bx, by = x + s * (52 + k * 7), ey - ry + 14 + k * 20; curve([(bx, by), (bx + s * 20, by - 4), (bx + s * 36, by - 24 + k * 6)], 10)
        by = ey - 158; tilt = {'sad': 34, 'cry': 42, 'shock': -4, 'love': 8, 'think': -16}.get(kind, 0); up = {'shock': -46, 'laugh': -12, 'love': -10}.get(kind, 0)
        curve([(x - s * 72, by + up - tilt), (x, by + up - 34), (x + s * 76, by + up + tilt * .7)], 15 if fem else 21)
        if kind == 'cry':
            d.rounded_rectangle(q(x - 13, ey + 92, x + 13, ey + 262), 13 * Z, fill=(120, 200, 245, 235)); d.ellipse(q(x - 17, ey + 232, x + 17, ey + 270), fill=(150, 215, 250, 245))
    my = 742
    if kind in ('smile', 'love'):
        curve([(412, my - 14), (512, my + 74), (612, my - 14)], 15)
        for s in (-1, 1): curve([(512 + s * 88, my - 20), (512 + s * 104, my - 26), (512 + s * 116, my - 8)], 11)
    elif kind in ('sad', 'cry'): curve([(426, my + 40), (512, my - 22), (598, my + 40)], 15)
    elif kind in ('neutral', 'think', 'blink'): curve([(440, my + 10), (512, my + 14), (584, my + 6)], 15)
    else:
        w, t, b = {'laugh': (116, 0, 120), 'talk': (78, 4, 74), 'talk2': (64, 10, 44), 'shock': (44, -14, 84)}[kind]
        mm = Image.new('L', im.size, 0); md = ImageDraw.Draw(mm)
        if kind == 'shock': md.ellipse(q(512 - w, my + t, 512 + w, my + b), fill=255)
        else: md.pieslice(q(512 - w, my + t - (b - t), 512 + w, my + b), 0, 180, fill=255)
        mo = Image.new('RGBA', im.size, (84, 20, 28, 255)); m2 = ImageDraw.Draw(mo); m2.ellipse(q(512 - w * .62, my + b * .55, 512 + w * .62, my + b * 1.5), fill=(226, 92, 106, 255))
        if kind != 'shock': m2.rectangle(q(512 - w, my - 4, 512 + w, my + 24), fill=(255, 255, 255, 255))
        im.paste(mo, (0, 0), mm)
        if kind != 'shock': curve([(512 - w, my + 2), (512, my + 4), (512 + w, my + 2)], 9)
    im.resize((1024, 1024), Image.LANCZOS).save(path); i = bpy.data.images.load(path); return i

# ---------- figurer ----------
class Char:
    """parts: root, torso, head, aL, aR, lL, lR (drejepunkter). gray(k): 1 = helt grå."""
    n = 0
    def __init__(s, skin='#e0a070', top='#3b7dd8', pants='#4a5570', shoe='#f4f2ee', fem=False, hair=None, hairc='#2a1a14', cloth='cloth', trim=None, extra=(), freckle=False, scale=1, pantsb='cloth'):
        Char.n += 1; s.name = f'c{Char.n}'; s.hsv = []; s.skin, s.fem, s.freckle = skin, fem, freckle; M = lambda c, r=.5, b=None, **k: mat(c, r, b, who=s, **k); s.M = M
        s.root = empty(); s.root.scale = (scale,) * 3; s.body = empty(s.root); sk = M(skin, .42); tp = M(top, .62, cloth); pn = M(pants, .65, pantsb); sh = M(shoe, .4)
        s.torso = empty(s.body, (0, 0, 2)); box(2, 1.02, 2.02, (0, 0, 1), tp, .13, s.torso)
        s.head = empty(s.torso, (0, 0, 2)); s.head.scale = (1.08,) * 3; s.skull = box(1.66, 1.5, 1.5, (0, 0, .83), sk, .24, s.head, seg=5); cyl(.42, .42, .3, (0, 0, .02), sk, s.head)
        s.fm = mat('#ffffff', .5, img=face_img('smile', fem, skin, freckle), who=s); me = bpy.data.meshes.new('f'); me.from_pydata([(-.72, 0, -.72), (.72, 0, -.72), (.72, 0, .72), (-.72, 0, .72)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]; f = obj('f', me, s.head, (0, -.757, .8), s.fm); f.visible_shadow = False
        cf = M(trim or top, .6, 'rib' if trim else cloth)
        def arm(q):
            a = empty(s.torso, (q * 1.46, 0, 1.55)); box(.92, .98, 1.55, (0, 0, -.34), tp, .14, a); box(.97, 1.03, .2, (0, 0, -1.04), cf, .07, a); h = box(.9, .95, .5, (0, 0, -1.28), sk, .15, a); th = box(.3, .34, .46, (-q * .36, -.5, -1.16), sk, .12, a); return a, h, th
        (s.aL, s.hL, s.tL), (s.aR, s.hR, s.tR) = arm(-1), arm(1)      # set forfra: aL er til venstre i billedet
        def leg(q):
            l = empty(s.body, (q * .5, 0, 2)); box(.96, .98, 1.75, (0, 0, -.86), pn, .1, l); box(1.02, 1.36, .36, (0, -.16, -1.82), sh, .12, l); box(1.05, 1.4, .1, (0, -.16, -1.97), M('#c9b79e', .7), .04, l); [box(.8, .16, .05, (0, -.62 + k * .31, -2.03), M('#a8937a', .8), .02, l) for k in range(4)]; return l
        s.lL, s.lR = leg(-1), leg(1)
        if 'hoodie' in extra: box(1.3, .5, .34, (0, .3, 2.02), tp, .15, s.torso); box(1.25, .1, .62, (0, -.53, .45), tp, .06, s.torso, taper=.75); tube([[(q * .24, -.53, 2, .035), (q * .27, -.6, 1.7, .035), (q * .25, -.57, 1.35, .04)] for q in (-1, 1)], M('#f4f0e8', .5), s.torso)
        if 'stripe' in extra: box(2.03, 1.05, .3, (0, 0, 1.18), M(trim, .6), .05, s.torso); [box(.95, 1.01, .24, (0, 0, -.2), M(trim, .6), .05, a) for a in (s.aL, s.aR)]
        if 'zip' in extra: box(.09, .06, 1.95, (0, -.53, 1), M('#e9e4da', .35), .02, s.torso); [box(.5, .2, .42, (q * .34, -.42, 1.95), tp, .1, s.torso, (0, q * .35, q * .15)) for q in (-1, 1)]; [box(.55, .06, .07, (q * .6, -.53, .55), M('#e9e4da', .5), .02, s.torso, (0, q * .5, 0)) for q in (-1, 1)]
        if 'overall' in extra:
            dn = M(pants, .7, pantsb); box(2.05, 1.07, .62, (0, 0, .28), dn, .1, s.torso); box(1.25, .1, .78, (0, -.54, .92), dn, .05, s.torso); box(.6, .05, .36, (0, -.61, .92), M(pants, .6), .04, s.torso); [box(.24, .06, 1.0, (q * .56, -.53, 1.6), dn, .02, s.torso) for q in (-1, 1)]; [cyl(.09, .09, .06, (q * .56, -.6, 1.2), M('#e8b93c', .3), s.torso, (1.571, 0, 0)) for q in (-1, 1)]
        if 'apron' in extra: box(1.5, .07, 1.95, (0, -.54, .75), M('#fbf7ef', .7, 'cloth'), .03, s.torso); box(.8, .06, .42, (0, -.6, .6), M('#f1e6d4', .7), .05, s.torso)
        if 'scarf' in extra: tube([[(math.cos(a) * .98, math.sin(a) * .7, 0, .25) for a in np.linspace(0, 6.28, 13)[:-1]]], M(trim, .7, 'rib', scale=2), s.torso, (0, 0, 2.04), close=True); box(.5, .18, 1.2, (.45, -.66, 1.4), M(trim, .7, 'rib', scale=2), .06, s.torso, (.06, .08, 0))
        if 'glasses' in extra: [tube([[(q * .29 + math.cos(a) * .24, 0, math.sin(a) * .22, .028) for a in np.linspace(0, 6.28, 13)[:-1]]], M('#2b211e', .3), s.head, (0, -.83, .9), close=True) for q in (-1, 1)]; box(.14, .04, .05, (0, -.83, .92), M('#2b211e', .3), .01, s.head)
        if 'beard' in extra: hc = M(hairc, .5); tube([[(x, -.62 + abs(x) ** 6 * .5, .2 + abs(x) ** 3 * 1.5, .1), (x, -.76 + abs(x) ** 6 * .5, .1 + abs(x) ** 3, .14), (x * .9, -.7, -.14, .05)] for x in np.linspace(-.76, .76, 13)], hc, s.head)
        if hair: HAIR[hair](s, M(hairc, .28), random.Random(Char.n + 5), M)
    def gray(s, k):
        for h in s.hsv: h.inputs['Saturation'].default_value = 1 - k; h.inputs['Value'].default_value = 1 + .0 * k
    def part_gray(s, part, k):
        """kun én kropsdel: får sit eget materiale"""
        if not part.get('own'): m = part.data.materials[0].copy(); part.data.materials[0] = m; part['own'] = 1
        next(n for n in part.data.materials[0].node_tree.nodes if n.type == 'HUE_SAT').inputs['Saturation'].default_value = 1 - k
    def face(s, kind): s.fm.node_tree.nodes[s.fm['img']].image = face_img(kind, s.fem, s.skin, s.freckle)
    def reset(s, loc=(0, 0, 0), yaw=0):
        s.root.location = loc; s.root.rotation_euler = (0, 0, yaw); s.body.location = (0, 0, 0); s.body.rotation_euler = (0, 0, 0)
        for p in (s.torso, s.head, s.aL, s.aR, s.lL, s.lR): p.rotation_euler = (0, 0, 0)
        s.aL.rotation_euler = (0, .07, 0); s.aR.rotation_euler = (0, -.07, 0)
    def breathe(s, t, ph=0): s.torso.rotation_euler.x += math.sin(t * 2 + ph) * .012; s.head.rotation_euler.x += math.sin(t * 1.7 + ph) * .025; s.head.rotation_euler.y += math.sin(t * 1.1 + ph) * .025
    def sit(s): s.lL.rotation_euler.x = s.lR.rotation_euler.x = -1.52; s.aL.rotation_euler = (-.5, .05, 0); s.aR.rotation_euler = (-.5, -.05, 0)
    def walk(s, t, f=6.5, a=.6): k = math.sin(t * f); s.lL.rotation_euler.x = k * a; s.lR.rotation_euler.x = -k * a; s.aL.rotation_euler.x = -k * a * .8; s.aR.rotation_euler.x = k * a * .8; s.body.location.z = abs(math.cos(t * f)) * .09

# ---------- hår: bundter af lokker, blankt som plastik ----------
def cap(s, m, top=1.5, d=.1): box(1.66 + d, 1.5 + d, .62, (0, .03, top - .12), m, .28, s.head, seg=4); box(1.66 + d, .3, 1.15, (0, .68, .98), m, .14, s.head)
def h_mess(s, m, R, M):     # kort, rodet hår med pandehår til siden
    cap(s, m); st = []
    for i in range(15):
        x = -.84 + i * .12; st.append([(x * .55 - .1, .1, 1.74, .17), (x * .85, -.62, 1.78 + R.random() * .08, .18), (x + .12, -.9, 1.5, .14), (x + .22 + R.random() * .08, -.9, 1.2 + R.random() * .12, .02)])
    for i in range(26):
        a = R.random() * 6.28; r = .2 + R.random() * .45; x, y = math.cos(a) * r, math.sin(a) * r * .9; st.append([(x * .3, y * .3, 1.72, .16), (x, y, 1.95 + R.random() * .12, .17), (x * 1.75, y * 1.7, 1.78, .12), (x * 2, y * 1.95, 1.6 + R.random() * .1, .02)])
    for q in (-1, 1):
        for i in range(6): y = -.55 + i * .22; st.append([(q * .7, y, 1.68, .17), (q * .92, y, 1.4, .16), (q * .92, y - .04, 1.02 + R.random() * .1, .02)])
    tube(st, m, s.head)
def h_beanie(s, m, R, M):   # strikket hue med totter foran
    k = M(s_trim(s), .75, 'rib', scale=1.6); box(1.84, 1.68, .42, (0, 0, 1.36), k, .17, s.head, seg=4); ball(.96, (0, .03, 1.45), k, s.head, (.97, .88, .72)); ball(.25, (0, .03, 2.2), M('#f4ead8', .9, 'leaf'), s.head)
    st = [[(x, -.7, 1.3, .12), (x + .07, -.9, 1.16, .13), (x + .17, -.88, 1.13 - R.random() * .07, .02)] for x in np.linspace(-.72, .6, 9)]
    for q in (-1, 1): st += [[(q * .78, y, 1.25, .13), (q * .93, y, .95, .14), (q * .88, y - .05, .6 + R.random() * .12, .02)] for y in np.linspace(-.5, .6, 6)]
    st += [[(x, .7, 1.2, .14), (x, .92, .8, .15), (x * 1.05, .9, .38, .02)] for x in np.linspace(-.7, .7, 8)]; tube(st, m, s.head)
def s_trim(s): return s.trimc
def h_bob(s, m, R, M):      # page med pandehår og sløjfe
    cap(s, m, 1.52, .16); st = [[(x * .5, 0, 1.78, .18), (x * .9, -.66, 1.72, .2), (x, -.93, 1.4, .15), (x * 1.02, -.9, 1.12 + abs(x) * -.1, .04)] for x in np.linspace(-.78, .78, 12)]
    for q in (-1, 1): st += [[(q * .55, y * .8, 1.78, .2), (q * 1.0, y, 1.3, .22), (q * 1.1, y, .6, .24), (q * (.98 - .1 * R.random()), y - .16, .02, .17), (q * .74, y - .3, -.1, .03)] for y in np.linspace(-.62, .7, 7)]
    st += [[(x * .6, .55, 1.75, .2), (x, .92, 1.2, .24), (x * 1.08, 1.0, .5, .25), (x, .86, -.05, .1)] for x in np.linspace(-.85, .85, 9)]; tube(st, m, s.head)
    bw = M('#e8433f', .45, 'cloth'); [box(.62, .2, .5, (.62 + q * .33, -.35, 1.98 + q * .05), bw, .1, s.head, (0, q * .2, 0), taper=.7) for q in (-1, 1)]; ball(.15, (.62, -.4, 1.98), bw, s.head)
def h_long(s, m, R, M):     # langt glat hår
    cap(s, m, 1.5, .14); st = []
    for q in (-1, 1): st += [[(q * .06, -.3, 1.85, .16), (q * (.3 + i * .1), -.86, 1.66, .17), (q * (.66 + i * .06), -.9, 1.15, .13), (q * (.9 + i * .03), -.72 + i * .1, .4, .15), (q * .92, -.6 + i * .14, -.7, .03)] for i in range(5)]; st += [[(q * .6, y, 1.75, .2), (q * 1.0, y, 1.2, .2), (q * 1.02, y, .2, .2), (q * .95, y, -.9, .04)] for y in np.linspace(-.2, .7, 5)]
    st += [[(x * .6, .55, 1.75, .2), (x, .93, 1.1, .22), (x, .98, 0, .22), (x * .95, .9, -1.0, .04)] for x in np.linspace(-.85, .85, 9)]; tube(st, m, s.head)
def h_short(s, m, R, M): cap(s, m, 1.53, .1); tube([[(x, -.3, 1.72, .15), (x, -.72, 1.72, .15), (x * 1.02, -.8, 1.48, .05)] for x in np.linspace(-.72, .72, 11)], m, s.head)
def h_curls(s, m, R, M):
    cap(s, m, 1.45)
    for i in range(34): a = i * 2.4; z = 1.35 + .75 * (i / 34); r = math.sqrt(max(.05, 1 - (i / 34) ** 2)) * .95; ball(.29, (math.cos(a) * r, math.sin(a) * r * .85 + .08, z), m, s.head, n=2).data.polygons.foreach_set('use_smooth', [True] * 320)
def h_cap(s, m, R, M): k = M(s_trim(s), .55, 'cloth'); ball(.98, (0, 0, 1.32), k, s.head, (.93, .86, .68)); box(1.3, .8, .11, (0, -1.0, 1.34), k, .05, s.head, (.08, 0, 0)); tube([[(q * .8, y, 1.2, .12), (q * .88, y, .85, .03)] for q in (-1, 1) for y in np.linspace(-.3, .6, 5)], m, s.head)
def h_chef(s, m, R, M): w = M('#ffffff', .7); box(1.78, 1.62, .62, (0, 0, 1.5), w, .24, s.head, seg=4); box(1.71, .9, .5, (0, .36, 1.12), m, .12, s.head); [ball(.44, (math.cos(a) * .55, math.sin(a) * .5, 2.12), w, s.head) for a in np.linspace(0, 6.28, 8)[:-1]]; ball(.6, (0, 0, 2.25), w, s.head)
HAIR = dict(mess=h_mess, beanie=h_beanie, bob=h_bob, long=h_long, short=h_short, curls=h_curls, cap=h_cap, chef=h_chef)
Char.trimc = '#d9a02b'

# ---------- himmel og lys ----------
def fbm(w, h, sx, sy, seed, oct=5):
    r = np.random.default_rng(seed); o = np.zeros((h, w)); amp = 1
    for k in range(oct): a = Image.fromarray((r.random((max(2, int(sy * 2 ** k)), max(2, int(sx * 2 ** k)))) * 255).astype('uint8')).resize((w, h), Image.BICUBIC); o += np.asarray(a) / 255 * amp; amp *= .5
    return (o - o.min()) / (o.max() - o.min())
def sky(kind):
    W, H = 2048, 1024; y = np.linspace(1, 0, H)[:, None]; el = (y - .5) * 2  # 0 = horisont, 1 = lige op
    stops = {'day': [(0, '#dfeaf2'), (.12, '#b9d6ee'), (.45, '#6fa5df'), (1, '#4a82cc')], 'dusk': [(0, '#ffb25e'), (.1, '#ff9d62'), (.26, '#f58cb0'), (.5, '#b069c4'), (1, '#6a4aa8')], 'night': [(0, '#3a3f8c'), (.3, '#23275f'), (1, '#12143a')]}[kind]
    px = [p for p, _ in stops]; c = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for _, h in stops], float); img = np.stack([np.interp(np.repeat(np.clip(el, 0, 1), W, 1), px, c[:, k]) for k in range(3)], -1)
    n = fbm(W, H, 5, 34, 4) if kind == 'dusk' else fbm(W, H, 9, 22, 8); k = np.clip((n - (.50 if kind == 'dusk' else .56)) * (5 if kind == 'dusk' else 4), 0, 1)[..., None] * np.clip(el * 9, 0, 1)[..., None] * {'day': .8, 'dusk': .85, 'night': .15}[kind]
    col = {'day': (255, 255, 255), 'dusk': (232, 74, 152), 'night': (90, 90, 170)}[kind]; img = img * (1 - k) + np.array(col) * k
    if kind == 'night':
        r = np.random.default_rng(1)
        for _ in range(500): a, b = r.integers(0, H // 2 - 30), r.integers(0, W); img[a:a + 2, b:b + 2] = 255
    p = f'{TMP}/sky_{kind}.png'; Image.fromarray(img.clip(0, 255).astype('uint8')).save(p)
    w = bpy.data.worlds.new(kind); w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(p); L.new(e.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = {'day': .85, 'dusk': 1, 'night': .7}[kind]
    # himlen ses i farver, men lyser næsten hvidt, så en grå figur faktisk ser grå ud
    a = N.new('ShaderNodeBackground'); a.inputs[0].default_value = rgb({'day': '#dce8f6', 'dusk': '#f3e2e6', 'night': '#b9c0e0'}[kind]); a.inputs[1].default_value = {'day': .8, 'dusk': .62, 'night': .4}[kind]
    lp, mx = N.new('ShaderNodeLightPath'), N.new('ShaderNodeMixShader'); cam = N.new('ShaderNodeMath'); cam.operation = 'MAXIMUM'; L.new(lp.outputs['Is Camera Ray'], cam.inputs[0]); L.new(lp.outputs['Is Glossy Ray'], cam.inputs[1]); L.new(cam.outputs[0], mx.inputs[0]); L.new(a.outputs[0], mx.inputs[1]); L.new(N['Background'].outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['World Output'].inputs[0]); return w
def sun(rot, e, col, angle=.06): l = bpy.data.lights.new('sun', 'SUN'); l.energy = e; l.color = rgb(col)[:3]; l.angle = angle; o = obj('sun', l); o.rotation_euler = rot; return o
def area(loc, tgt, e, size, col='#ffffff'): l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = rgb(col)[:3]; o = obj('a', l, loc=loc); o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

# ---------- ting ----------
def tree(loc, col='#57a83a', s=1, seed=1):
    R = random.Random(seed); g = empty(loc=loc); g.scale = (s,) * 3; cyl(.55, .38, 5, (0, 0, 2.5), mat('#7a4c2e', .8, 'wood'), g); lf = mat(col, .8, 'leaf')
    for i in range(9): a = i * 2.4; r = 0 if i == 0 else 1.6 + R.random() * .5; ball(2.1 + R.random() * .5 if i == 0 else 1.5 + R.random() * .5, (math.cos(a) * r, math.sin(a) * r, 6.4 + (i % 3) * 1.1), lf, g, n=2).data.polygons.foreach_set('use_smooth', [True] * 320)
    return g
def pine(loc, s=1, col='#3f7d3c'):
    g = empty(loc=loc); g.scale = (s,) * 3; cyl(.5, .4, 3, (0, 0, 1.5), mat('#7a4c2e', .8, 'wood'), g)
    for k in range(4): cyl(3.1 - k * .62, .25, 3.6, (0, 0, 4 + k * 2.1), mat(col, .8, 'leaf', scale=.7), g, (0, 0, k), n=12)
    return g
def house(loc, rot, wall, roof='#4b3a44', shut='#b6403a', door='#c0392b', seed=0, trim='#f6efe4'):
    g = empty(loc=loc); g.rotation_euler.z = rot; w, d, h = 11, 10, 12; W = mat(wall, .7, 'siding'); T = mat(trim, .6); G = mat('#9cc4de', .12)
    box(w, d, h, (0, 0, h / 2), W, .05, g); box(w + .5, d + .5, .7, (0, 0, .35), mat('#a39a94', .8, 'stone'), .08, g); [box(.5, .5, h, (q * w / 2, -d / 2, h / 2), T, .05, g) for q in (-1, 1)]
    me = bpy.data.meshes.new('g'); a, b, rh = w / 2, d / 2, 5; me.from_pydata([(-a, -b, 0), (a, -b, 0), (0, -b, rh), (-a, b, 0), (a, b, 0), (0, b, rh)], [], [(0, 1, 2), (4, 3, 5), (0, 2, 5, 3), (1, 4, 5, 2)]); obj('g', me, g, (0, 0, h), W)
    an = math.atan2(rh, a); ln = math.hypot(rh, a) + 1.1
    for q in (-1, 1): box(ln, d + 1.4, .4, (q * (math.cos(an) * ln / 2 - .02), 0, h + rh + .18 - math.sin(an) * ln / 2), mat(roof, .8, 'siding', scale=.9), .06, g, (0, q * an, 0)); box(ln, .2, .5, (q * math.cos(an) * ln / 2, -d / 2 - .65, h + rh - .1 - math.sin(an) * ln / 2), T, .04, g, (0, q * an, 0))
    box(1.3, 1.3, 3.6, (2.8, 1, h + 4.2), mat('#a5533d', .8, 'stone'), .06, g); box(1.6, 1.6, .3, (2.8, 1, h + 6), mat('#d8cfc4', .7), .05, g)
    def win(x, z): box(2.1, .24, 2.9, (x, -d / 2 - .04, z), T, .05, g); box(1.65, .1, 2.45, (x, -d / 2 - .15, z), G, 0, g); box(.12, .1, 2.45, (x, -d / 2 - .2, z), T, 0, g); box(1.65, .1, .12, (x, -d / 2 - .2, z), T, 0, g); [box(.75, .16, 2.9, (x + q * 1.5, -d / 2 - .08, z), mat(shut, .6, 'siding', scale=2.6), .04, g) for q in (-1, 1)]; box(2.5, .5, .2, (x, -d / 2 - .22, z - 1.55), T, .04, g)
    win(-2.7, 8.8); win(2.7, 8.8); win(2.7, 3.7); box(2.7, .3, 5.2, (-2.5, -d / 2 - .05, 2.9), T, .05, g); box(2.1, .2, 4.7, (-2.5, -d / 2 - .2, 2.7), mat(door, .4), .08, g); ball(.13, (-1.8, -d / 2 - .36, 2.6), mat('#e8c25a', .25, metal=1), g); box(3.4, 1.8, .5, (-2.5, -d / 2 - .8, .25), mat('#c9c0b6', .8, 'stone'), .08, g)
    return g
def lamp(loc, rot=0, h=9):
    g = empty(loc=loc); g.rotation_euler.z = rot; k = mat('#23242a', .4); cyl(.4, .3, .8, (0, 0, .4), k, g); cyl(.14, .12, h, (0, 0, h / 2), k, g); box(.85, .85, 1.1, (0, 0, h + .55), mat('#fff1c4', .3, emit=1.2), .05, g); cyl(.85, .1, .6, (0, 0, h + 1.35), k, g, (0, 0, .785), n=4); cyl(.65, .65, .12, (0, 0, h - .05), k, g, (0, 0, .785), n=4); return g
def bench(loc, rot=0):
    g = empty(loc=loc); g.rotation_euler.z = rot; w = mat('#c8713a', .5, 'wood'); k = mat('#2a2529', .4)
    for i in range(3): box(7.6, .62, .24, (0, -.72 + i * .72, 1.75), w, .07, g)
    for i in range(3): box(7.6, .24, .58, (0, 1.12 + i * .1, 2.5 + i * .72), w, .07, g, (-.12, 0, 0))
    for q in (-1, 1): box(.3, 2.5, .26, (q * 3.3, .1, 1.5), k, .06, g); box(.3, .26, 4.2, (q * 3.3, 1.32, 2.1), k, .06, g, (-.1, 0, 0)); box(.3, .26, 1.6, (q * 3.3, -.9, .8), k, .06, g)
    return g
def goose(loc, rot=0):
    g = empty(loc=loc); g.rotation_euler.z = rot; w = mat('#fbfaf5', .5); o = mat('#f08a24', .4); ball(.75, (0, .1, 1.05), w, g, (.85, 1.3, .8)); tube([[(0, -.6, 1.2, .3), (0, -1.0, 1.7, .22), (0, -.95, 2.3, .2), (0, -1.05, 2.6, .24)]], w, g); ball(.34, (0, -1.08, 2.7), w, g); box(.26, .6, .16, (0, -1.5, 2.64), o, .06, g); [ball(.06, (q * .24, -1.28, 2.82), mat('#111111', .2), g) for q in (-1, 1)]; [cyl(.07, .07, .6, (q * .28, .1, .3), o, g) for q in (-1, 1)]; [box(.4, .6, .08, (q * .28, -.08, .05), o, .03, g) for q in (-1, 1)]; return g
def mug(parent, loc, m): g = empty(parent, loc); cyl(.34, .36, .7, (0, 0, 0), m, g, bev=.05); tube([[(.34, 0, .2, .06), (.62, 0, .15, .06), (.6, 0, -.18, .06), (.33, 0, -.2, .06)]], m, g); [ball(.14, (math.cos(a) * .16, math.sin(a) * .16, .36), mat('#fff6ea', .6), g, n=2) for a in (0, 2.1, 4.2)]; return g
def car(loc, rot, c):
    g = empty(loc=loc); g.rotation_euler.z = rot; m = mat(c, .25); gl = mat('#1b2733', .1); box(4.6, 9, 1.7, (0, 0, 1.5), m, .4, g, seg=4); box(4.1, 4.8, 1.6, (0, .5, 2.9), m, .45, g, seg=4, taper=.84); box(3.5, .1, 1.1, (0, -1.72, 2.95), gl, .05, g, (-.28, 0, 0)); box(4.15, 3.6, .95, (0, .5, 2.95), gl, .1, g, taper=.9); [box(.8, .1, .45, (q * 1.6, -4.5, 1.7), mat('#fff3cf', .2, emit=.8), .05, g) for q in (-1, 1)]; box(4.7, .3, .4, (0, -4.5, .85), mat('#d9dde2', .3), .1, g); [cyl(.85, .85, .6, (x * 2.1, y * 2.8, .85), mat('#1c1c20', .7), g, (0, 1.571, 0)) for x in (-1, 1) for y in (-1, 1)]; return g
