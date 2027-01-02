# Rigtige Roblox-figurer (fra Town Story Engine) med samme greb som lib.Char. TSE = mappen med værktøjet.
# Figurerne tilhører Roblox og deres skabere og ligger IKKE i dette repo.
import os, sys, math
TSE = os.environ.get('TSE', '/home/claude/hentet/tse'); sys.path.insert(0, TSE + '/blender')
import rbx_import
import lib
from lib import *
class Rbx(Char):
    def __init__(s, avatar, fem=False, head=1.22, freckle=False):
        Char.n += 1; s.name = f'r{Char.n}_{avatar}'; s.hsv, s.hands = [], {}; s.skin, s.fem, s.freckle = '#' + avatar, fem, freckle; E = empty
        r = rbx_import.import_avatar(f'{TSE}/assets/avatars_classic/{avatar}', s.name); P = r['parts']
        s.root = E(); s.body = E(s.root); s.torso = E(s.body, (0, 0, 2)); s.head = E(s.torso, (0, 0, 2)); s.head.scale = (head,) * 3
        s.aL, s.aR, s.lL, s.lR = E(s.torso, (-1.5, 0, 1.5)), E(s.torso, (1.5, 0, 1.5)), E(s.body, (-.5, 0, 2)), E(s.body, (.5, 0, 2))
        # figuren kigger mod +Y i værktøjet og -Y her: drej 180 grader, så dens højre arm er til venstre i billedet
        for part, pv, z in (('Torso', s.torso, 1), ('Head', s.head, .5), ('Right Arm', s.aL, -.5), ('Left Arm', s.aR, -.5), ('Right Leg', s.lL, -1), ('Left Leg', s.lR, -1)):
            o = P[part]; o.parent = pv; o.location = (0, 0, z); o.rotation_euler = (0, 0, math.pi)
            if part != 'Head': o.data.materials[0] = o.data.materials[0].copy()
            if len(o.data.vertices) < 200: o.data.normals_split_custom_set([(0, 0, 0)] * len(o.data.loops)); 
        seen = set()
        for o in r['collection'].objects:
            if o.type != 'MESH': continue
            o.visible_shadow = True; m = o.data.materials[0]
            if m.name in seen: continue
            seen.add(m.name); N, L = m.node_tree.nodes, m.node_tree.links; p = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); p.inputs['Roughness'].default_value = .36 if 'acc' in m.name else .5
            hs = N.new('ShaderNodeMix'); hs.data_type = 'RGBA'; bw = N.new('ShaderNodeRGBToBW'); bc = p.inputs['Base Color']; a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = -.6; a.inputs[2].default_value = 1; b = N.new('ShaderNodeMath'); b.operation = 'MULTIPLY'; L.new(bw.outputs[0], a.inputs[0]); L.new(bw.outputs[0], b.inputs[0]); L.new(a.outputs[0], b.inputs[1]); L.new(b.outputs[0], hs.inputs['B'])   # lys hud bliver grå, ikke hvid
              # 0 = farver, 1 = grå
            if bc.links: q = bc.links[0].from_socket; L.new(q, hs.inputs['A']); L.new(q, bw.inputs[0])
            else: hs.inputs['A'].default_value = bc.default_value; bw.inputs[0].default_value = bc.default_value
            L.new(hs.outputs['Result'], bc); s.hsv.append(hs)
            arm = 'L' if o is P['Right Arm'] else 'R' if o is P['Left Arm'] else None
            if arm:   # hånden (nederst på armen) kan have sin egen farve
                tc, sp, lt, mx = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeSeparateXYZ'), N.new('ShaderNodeMath'), N.new('ShaderNodeMix'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = -.64
                L.new(tc.outputs['Object'], sp.inputs[0]); L.new(sp.outputs[2], lt.inputs[0]); L.new(lt.outputs[0], mx.inputs['Factor']); L.new(mx.outputs['Result'], hs.inputs['Factor']); s.hands[arm] = mx; s.hsv.remove(hs); mx.inputs['A'].default_value = mx.inputs['B'].default_value = 0
            if o is P['Head']: s.fm = m; m['img'] = next(n.name for n in N if n.type == 'TEX_IMAGE')
        for o in list(r['collection'].objects):
            if o.type == 'EMPTY': bpy.data.objects.remove(o)
    def gray(s, k):
        for h in s.hsv: h.inputs['Factor'].default_value = k
        for m in s.hands.values(): m.inputs['A'].default_value = m.inputs['B'].default_value = k
    def hand(s, arm, sat): s.hands[arm].inputs['B'].default_value = 1 - sat
