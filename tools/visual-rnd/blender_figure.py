#!/usr/bin/env python3
"""
Visual R&D, Option B: a Blender footballer posed by the game's own skeleton, rendered into the reference-grid layout
that tools/iso_paint.py already understands (colour, depth, mask, material map and json per grid), so the result
can be converted straight into an asset style (D) or sent through Floyo as a better control image (E).

Runs under a Python with the bpy module (tools/visual-rnd/bpyenv):
  bpyenv/bin/python tools/visual-rnd/blender_figure.py --joints tools/visual-rnd/joints.json --frames tools/visual-rnd/frames.json \
      --out tools/visual-rnd/refs-b [--only run-0+run-1] [--refspr 108] [--samples 48] [--engine CYCLES|WORKBENCH]

The view is the game's 2:1 dimetric projection: screen x = X - Y, screen y (down) = (X + Y)/2 - Z, `refspr` pixels per
metre, which an orthographic camera reproduces exactly at azimuth 45 degrees, elevation 40.9 degrees, with the pixel
aspect set so a metre of height is `refspr` pixels. The light comes from the same direction as the generator's.
"""
import argparse, json, math, os, sys, tempfile
import bpy, bmesh
from mathutils import Vector, Matrix, Quaternion

# ---- the game's conventions (tools/iso-art.js) ----
KIT = { 'SKIN':(224,172,130), 'HAIR':(60,38,22), 'SHIRT':(220,30,30), 'TRIM':(245,245,245), 'SHORTS':(30,60,200), 'SOCKS':(240,200,20),
        'BOOTS':(20,20,20), 'GLOVE':(245,245,245), 'EYE':(20,20,20), 'CARD':(240,200,20) }
MATS = ['SKIN','HAIR','SHIRT','TRIM','SHORTS','SOCKS','BOOTS','GLOVE','EYE','CARD','LINE','COAT','HAT','SCARF']
TEMPLATE = { m: (i*16 + 8, 2*40 + 20, 128) for i, m in enumerate(MATS) }     # material-coded colour (tone 2) for the mat map
BG = (200, 200, 200)
HEAD_R = 0.19
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from isocam import camera_canvas, add_sun, reflect_all_but_camera_and_lights   # the game's projection (see isocam.py)

def srgb(c): return tuple((v/255.0)**2.2 for v in c) + (1.0,)

def mid(a, b, u): return [a[i] + (b[i]-a[i])*u for i in range(3)]

# ---- scene ----
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '8'
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    s.display_settings.display_device = 'sRGB'
    return s

def make_material(name, rgb, emission=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = srgb(rgb)
    bsdf.inputs['Roughness'].default_value = 0.85
    bsdf.inputs['Specular IOR Level'].default_value = 0.2 if 'Specular IOR Level' in bsdf.inputs else 0.2
    m.diffuse_color = srgb(rgb)                                 # what Workbench draws with color_type MATERIAL
    return m

# ---- the figure: metaballs per material (they blend into smooth limbs and joints), meshes for the head and hair ----
class Figure:
    def __init__(self, mats):
        self.mats = mats; self.mbs = {}; self.objs = []
    def mb(self, mat):
        if mat not in self.mbs:
            data = bpy.data.metaballs.new('mb_'+mat); data.resolution = 0.06; data.render_resolution = 0.018; data.threshold = 0.6
            o = bpy.data.objects.new('mb_'+mat, data); bpy.context.scene.collection.objects.link(o); o.data.materials.append(self.mats[mat])
            self.mbs[mat] = o; self.objs.append(o)
        return self.mbs[mat].data
    def ball(self, c, r, mat):
        # a metaball element of radius R with the default stiffness shows a surface at about 0.78 R: scale up so the visible radius is r
        e = self.mb(mat).elements.new(); e.type = 'BALL'; e.co = Vector(c); e.radius = r/0.78; e.stiffness = 2.0
    def chain(self, a, b, r0, r1, mat):
        ln = math.dist(a, b); n = max(2, math.ceil(ln/(0.3*min(r0, r1))) + 1)
        for i in range(n):
            u = i/(n-1); self.ball(mid(a, b, u), r0 + (r1-r0)*u, mat)
    def ellipsoid(self, c, r, sx, sz, mat):
        e = self.mb(mat).elements.new(); e.type = 'ELLIPSOID'; e.co = Vector(c); e.radius = r/0.78; e.size_x = sx; e.size_y = 1.0; e.size_z = sz; e.stiffness = 2.0
    def sphere_mesh(self, c, r, mat, name):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=c)
        o = bpy.context.active_object; o.name = name; o.data.materials.append(self.mats[mat])
        for p in o.data.polygons: p.use_smooth = True
        self.objs.append(o); return o
    def hair(self, head, hr, style):
        # a cap clipped out of a slightly bigger sphere: 0 short (top and back), 1 cropped (close, high), 2 longer (down the
        # neck and over the ears, with a fringe above the brow); colour is the HAIR material, recoloured per player in the game
        r = hr + (0.012 if style == 1 else 0.03 if style == 2 else 0.02)
        front = -0.05 if style == 1 else -0.01 if style == 2 else -0.035
        top = 0.12 if style == 1 else 0.07 if style == 2 else 0.095
        low = -0.17 if style == 2 else -0.01 if style == 1 else -0.07
        c = (head[0] - 0.015, head[1], head[2] + 0.015)
        o = self.sphere_mesh(c, r, 'HAIR', 'hair')
        bm = bmesh.new(); bm.from_mesh(o.data)
        kill = []
        for v in bm.verts:
            w = o.matrix_world @ v.co; rel = w - Vector(head); f = rel.x
            keep = (f < front or rel.z > top) and rel.z >= low
            if style == 2 and f >= front and rel.z > 0.06 and abs(rel.y) < 0.12: keep = True      # the fringe
            if not keep: kill.append(v)
        bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(o.data); bm.free()
        return o

def build_figure(mats, j, gk, hair_style, pose=None):
    """the footballer on the game's skeleton: proportions between the generator's chunky figure and the concept art
    (a smaller head, slimmer limbs, longer boots), a modelled face and three hair styles"""
    F = Figure(mats); HR = HEAD_R
    for s in ('L', 'R'):
        hip, knee, foot = j['hip'+s], j['knee'+s], j['foot'+s]
        F.chain(hip, mid(hip, knee, 0.5), 0.1, 0.088, 'SHORTS')
        F.chain(mid(hip, knee, 0.5), knee, 0.084, 0.072, 'SKIN')
        F.chain(mid(knee, foot, 0.08), mid(knee, foot, 0.2), 0.073, 0.071, 'TRIM')           # the sock top
        F.chain(mid(knee, foot, 0.2), foot, 0.069, 0.054, 'SOCKS')
        F.ellipsoid((foot[0] + 0.045, foot[1], foot[2] - 0.005), 0.068, 1.75, 0.62, 'BOOTS')
    pelvis, chest, neck, head = j['pelvis'], j['chest'], j['neck'], j['head']
    F.chain(pelvis, [pelvis[0], pelvis[1], pelvis[2] - 0.13], 0.18, 0.175, 'SHORTS')
    F.chain(mid(pelvis, chest, 0.1), chest, 0.165, 0.205, 'SHIRT')
    F.chain(chest, neck, 0.205, 0.135, 'SHIRT')
    F.chain(neck, mid(neck, head, 0.55), 0.06, 0.06, 'SKIN')
    for i in range(12):
        a = i/12*math.pi*2; F.ball((neck[0] + 0.095*math.cos(a), neck[1] + 0.095*math.sin(a), neck[2] - 0.005), 0.034, 'TRIM')   # the collar
    for s in ('L', 'R'):
        sh, el, hd = j['sh'+s], j['el'+s], j['hand'+s]
        F.ball(sh, 0.072, 'SHIRT')
        F.chain(sh, mid(sh, el, 0.55), 0.064, 0.058, 'SHIRT')
        F.ball(mid(sh, el, 0.57), 0.063, 'TRIM')                     # the cuff
        F.chain(mid(sh, el, 0.57), el, 0.056, 0.052, 'SKIN')
        F.chain(el, hd, 0.052, 0.045, 'SKIN')
        F.ball(hd, 0.075 if gk else 0.055, 'GLOVE' if gk else 'SKIN')
    # the head: an egg, ears, a nose and a brow for the depth map to carry, eyes
    h = F.sphere_mesh(head, HR, 'SKIN', 'head'); h.scale = (0.96, 0.94, 1.08)
    for sy in (-HR*0.98, HR*0.98): F.sphere_mesh((head[0] - 0.01, head[1] + sy, head[2] - 0.01), 0.03, 'SKIN', 'ear')
    F.sphere_mesh((head[0] + HR*0.93, head[1], head[2] - 0.02), 0.028, 'SKIN', 'nose')
    F.ellipsoid((head[0] + HR*0.8, head[1], head[2] + 0.055), 0.03, 1.0, 0.5, 'SKIN')          # the brow ridge (y scale 1 across, flat)
    F.hair(head, HR, hair_style)
    for sy in (-0.065, 0.065):
        F.sphere_mesh((head[0] + HR*0.86, head[1] + sy, head[2] + 0.015), 0.022, 'EYE', 'eye')
    if pose == 'card':                                                   # the referee's card, a flat rectangle held above the right hand (as the generator draws it)
        hd = j['handR']; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts: v.co = Vector((hd[0] + v.co.x*0.012, hd[1] + v.co.y*0.16, hd[2] + 0.14 + v.co.z*0.22))
        me = bpy.data.meshes.new('card'); bm.to_mesh(me); bm.free(); me.materials.append(mats['CARD'])
        o = bpy.data.objects.new('card', me); bpy.context.scene.collection.objects.link(o); F.objs.append(o)
    return F

# ---- model D (Stage R, round 4): the enhanced figure ----
# The same skeleton and the same materials, so everything downstream reads it as it reads the first figure. What differs:
#   proportions   a slightly smaller head, a chest that is wider than it is deep, real shoulders, fuller arms and hands
#   clothes       shorts that stand off the thigh with a hem, a shirt with a hem over the waistband, short sleeves that
#                 end in a cuff standing off the arm, a collar that shows from every side, sock tops
#   hair          three heads of hair with their own outlines: 0 short with a parting, 1 cropped close with the temples
#                 and nape bare, 2 long over the ears and collar with a fringe
#   face          eyes large and dark enough to be found in the material map; the sheet builder places one pixel an eye
#                 from where they are seen, so a face is there when the head faces the camera and never when it does not
#   frame         an empty set on the trunk (at the pelvis, its up along the spine, its side across the shoulders), turned
#                 with the figure: the pattern pass reads the trunk's own coordinates from it, so stripes run down the
#                 body and hoops round it whichever way the body lies. Standing upright this is the game's own rule
#                 (tools/iso-art.js: side and height in the figure's frame); the generator, which uses height above
#                 the ground, draws hoops along a body laid out in a dive, and this does not.
HEAD_R_D = 0.19
PELVIS_UP = 0.95          # the pelvis's height standing (set from the joints file in main): hoops and quarters count height from it
def trunk_frame(j):
    P = Vector(j['pelvis']); up = (Vector(j['neck']) - P).normalized(); across = Vector(j['shR']) - Vector(j['shL']); side = (across - up*across.dot(up)).normalized(); fwd = side.cross(up)
    M = Matrix((fwd, side, up)).transposed().to_4x4(); M.translation = P; return M
def build_figure_d(mats, j, gk, hair_style, pose=None, slim=False):
    # slim (model d2, shown to John on 3 December 2026 beside d before either was committed to): the yoke, the shoulders,
    # the sleeves and their cuffs a sixth slimmer, the chest and waist a little slimmer, the sleeves a little shorter, so
    # that the figure's shoulders and shirt come nearer the painted figure's measure. The skeleton, the head, the legs and
    # everything else are the same.
    F = Figure(mats); HR = HEAD_R_D; k = 0.84 if slim else 1.0; cut = 0.42 if slim else 0.5; c_ = 0.93 if slim else 1.0
    fr = bpy.data.objects.new('frame', None); bpy.context.scene.collection.objects.link(fr); fr.matrix_world = trunk_frame(j); F.objs.append(fr); F.frame = fr
    pelvis, chest, neck, head = j['pelvis'], j['chest'], j['neck'], j['head']
    for s in ('L', 'R'):
        hip, knee, foot = j['hip'+s], j['knee'+s], j['foot'+s]
        hem = mid(hip, knee, 0.56)
        F.chain(hip, hem, 0.104, 0.114, 'SHORTS')                                          # the leg of the shorts widens to its hem
        F.chain(mid(hip, knee, 0.5), knee, 0.082, 0.07, 'SKIN')
        F.chain(knee, mid(knee, foot, 0.1), 0.068, 0.068, 'SKIN')
        F.chain(mid(knee, foot, 0.1), mid(knee, foot, 0.24), 0.076, 0.074, 'TRIM')         # the sock top, turned over
        F.chain(mid(knee, foot, 0.24), mid(knee, foot, 0.6), 0.073, 0.066, 'SOCKS')        # the calf
        F.chain(mid(knee, foot, 0.6), foot, 0.066, 0.055, 'SOCKS')
        F.ellipsoid((foot[0] + 0.05, foot[1], foot[2] - 0.004), 0.07, 1.8, 0.62, 'BOOTS')
        # the heel (John, 4 December 2026: "please add a heel to the football boots so that they are visible when viewing
        # players from behind"). The boot above is a toe: behind the foot joint it is hidden by the sock. This is the heel cup.
        # The foot joint itself, which the ball is struck with, is where it was. D2 only: option D, of round 4, is kept as
        # it was shown.
        # It sits behind the foot joint and is barely wider than the sock, so from the front the boot looks as it did; its
        # back is nearer a camera behind the man than the sock's, so from behind it is what is seen, up to the ankle. Its size is
        # worked out so that, seen from behind and above as the game sees it, its lowest point is where the sock's was on the
        # screen: 0.707 x 0.02 - 0.012 + the root of (0.707 x 0.05) squared + 0.056 squared = 0.068 m, against 0.067 m for
        # the sock's ball of 0.055 m. So the figure stands on the same line.
        if slim: F.ellipsoid((foot[0] - 0.02, foot[1], foot[2] + 0.012), 0.058, 0.05/0.058, 0.056/0.058, 'BOOTS')
    F.chain(pelvis, [pelvis[0], pelvis[1], pelvis[2] - 0.12], 0.178, 0.172, 'SHORTS')
    # the trunk: across the shoulders wider than deep, narrowing to the waist; the shirt's hem stands a little off the shorts
    waist = mid(pelvis, chest, 0.12)
    F.chain(waist, mid(pelvis, chest, 0.3), 0.178*(0.97 if slim else 1.0), 0.168*(0.96 if slim else 1.0), 'SHIRT')
    F.chain(mid(pelvis, chest, 0.3), chest, 0.164*(0.96 if slim else 1.0), 0.176*c_, 'SHIRT')
    shL, shR = j['shL'], j['shR']
    for u in (0.0, 0.25, 0.5, 0.75, 1.0):
        c = mid(shL, shR, u); F.ball((c[0], c[1], c[2] - 0.05), (0.086 + 0.032*math.sin(u*math.pi))*k, 'SHIRT')   # the yoke, shoulder to shoulder
    F.chain(chest, mid(chest, neck, 0.7), 0.176*c_, 0.125, 'SHIRT')
    F.chain(mid(chest, neck, 0.75), mid(neck, head, 0.5), 0.062, 0.058, 'SKIN')
    for i in range(14):
        a = i/14*math.pi*2; F.ball((neck[0] + 0.088*math.cos(a) + 0.008, neck[1] + 0.088*math.sin(a), neck[2] - 0.012), 0.04, 'TRIM')   # the collar
    for s in ('L', 'R'):
        sh, el, hd = j['sh'+s], j['el'+s], j['hand'+s]
        F.ball(sh, 0.067*k, 'SHIRT')
        F.chain(sh, mid(sh, el, cut), 0.062*k, 0.066*k, 'SHIRT')                           # the sleeve, a little wider at its end
        F.chain(mid(sh, el, cut), mid(sh, el, cut + 0.1), 0.069*k, 0.069*k, 'TRIM')        # the cuff
        F.chain(mid(sh, el, cut + 0.05), el, 0.052 if slim else 0.055, 0.049 if slim else 0.05, 'SKIN')
        F.chain(el, hd, 0.05, 0.044, 'SKIN')
        # A goalkeeper's glove (John, 4 December 2026: "Please proceed with the proposed larger goalkeeper gloves with the wrist
        # cuff. I'd like the gloves to be clearly identifiable during normal gameplay"): a cuff over the wrist, from seven tenths
        # of the way down the forearm, and a hand of 0.086 m. The hand joint, which the ball meets, is where it was. D2 only:
        # option D, of round 4, keeps the plain hand of 0.078 m it was shown with.
        if gk and slim: F.chain(mid(el, hd, 0.7), hd, 0.055, 0.062, 'GLOVE'); F.ball(hd, 0.086, 'GLOVE')
        else: F.ball(hd, 0.078 if gk else 0.056, 'GLOVE' if gk else 'SKIN')
    h = F.sphere_mesh(head, HR, 'SKIN', 'head'); h.scale = (0.97, 0.93, 1.08)
    for sy in (-HR*0.95, HR*0.95): F.sphere_mesh((head[0] - 0.012, head[1] + sy, head[2] - 0.015), 0.032, 'SKIN', 'ear')
    F.sphere_mesh((head[0] + HR*0.93, head[1], head[2] - 0.03), 0.028, 'SKIN', 'nose')
    F.ellipsoid((head[0] + HR*0.8, head[1], head[2] + 0.06), 0.03, 1.0, 0.5, 'SKIN')
    hair_d(F, head, HR, hair_style)
    for sy in (-0.07, 0.07):
        e = F.sphere_mesh((head[0] + HR*0.8, head[1] + sy, head[2] + 0.05), 0.034, 'EYE', 'eye'); e.scale = (0.6, 1.0, 1.0)
    if pose == 'card':
        hd = j['handR']; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts: v.co = Vector((hd[0] + v.co.x*0.012, hd[1] + v.co.y*0.16, hd[2] + 0.14 + v.co.z*0.22))
        me = bpy.data.meshes.new('card'); bm.to_mesh(me); bm.free(); me.materials.append(mats['CARD'])
        o = bpy.data.objects.new('card', me); bpy.context.scene.collection.objects.link(o); F.objs.append(o)
    return F

def clipped_sphere(F, c, r, keep, name, scale=(1.0, 1.0, 1.0)):
    o = F.sphere_mesh(c, r, 'HAIR', name); o.scale = scale; bpy.context.view_layer.update()
    bm = bmesh.new(); bm.from_mesh(o.data); kill = [v for v in bm.verts if not keep(o.matrix_world @ v.co)]
    bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(o.data); bm.free(); return o
def hair_d(F, head, HR, style):
    H = Vector(head)
    if style == 1:
        # cropped: a close cap on the crown; the temples, the ears and the nape are bare
        clipped_sphere(F, (head[0] - 0.012, head[1], head[2] + 0.02), HR + 0.014, lambda w: (w - H).z > (0.115 if (w - H).x > 0.04 else 0.03 if (w - H).x > -0.1 else -0.02), 'hair', (0.99, 0.95, 1.07))
    elif style == 2:
        # long: over the ears and down to the collar behind, full at the back, a fringe over the brow
        def keep(w):
            r = w - H
            if r.x > 0.045: return r.z > 0.14 or (abs(r.y) > 0.14 and r.z > -0.06)        # the fringe, and the sides in front of the ears
            return r.z > -0.2
        clipped_sphere(F, (head[0] - 0.03, head[1], head[2] + 0.005), HR + 0.055, keep, 'hair', (1.02, 1.0, 1.1))
        clipped_sphere(F, (head[0] - 0.1, head[1], head[2] - 0.12), 0.125, lambda w: (w - H).x < -0.02, 'hair-back', (0.8, 1.15, 1.0))
    else:
        # short: off the ears, to the hairline behind, with a quiff to one side of a parting
        def keep(w):
            r = w - H
            return (r.x < -0.03 and r.z > -0.075) or r.z > (0.125 if r.x > 0.05 else 0.07)
        clipped_sphere(F, (head[0] - 0.015, head[1], head[2] + 0.02), HR + 0.034, keep, 'hair', (1.0, 0.97, 1.08))
        clipped_sphere(F, (head[0] + 0.06, head[1] + 0.035, head[2] + HR*0.9), 0.08, lambda w: (w - H).z > 0.125, 'quiff', (1.1, 1.25, 0.6))

def pattern_material(frame):
    """emission = the shirt-pattern value at this point of the figure, as the generator defines it (tools/iso-art.js): bit 1
    stripes down the body in 0.1 m bands of the side coordinate, bit 2 hoops in 0.11 m bands of height, bit 4 quarters,
    written as value*36 (the scale the pattern sheets use). Side and height are the trunk's own, from the frame empty."""
    m = bpy.data.materials.new('pattern'); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); tc = nt.nodes.new('ShaderNodeTexCoord'); tc.object = frame; sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    def math_(op, a, b=None, c=None):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[0]
    even = lambda x: math_('LESS_THAN', math_('ABSOLUTE', math_('MODULO', math_('FLOOR', x), 2.0)), 0.5)
    height = math_('ADD', sep.outputs['Z'], PELVIS_UP)
    stripes = even(math_('DIVIDE', math_('ADD', sep.outputs['Y'], 2.0), 0.1)); hoops = even(math_('DIVIDE', math_('SUBTRACT', height, 0.9), 0.11))
    quarters = math_('ABSOLUTE', math_('SUBTRACT', math_('LESS_THAN', sep.outputs['Y'], 0.0), math_('GREATER_THAN', height, 1.22)))
    val = math_('ADD', math_('ADD', stripes, math_('MULTIPLY', hoops, 2.0)), math_('MULTIPLY', quarters, 4.0))
    nt.links.new(math_('MULTIPLY', val, 36.0/255.0), em.inputs['Color']); em.inputs['Strength'].default_value = 1.0
    nt.links.new(em.outputs['Emission'], out.inputs['Surface']); return m

def render_pattern(path, objs, frame):
    """the pattern pass: one sample at each pixel's middle, no filtering, written raw, so the file holds the codes exactly"""
    s = bpy.context.scene; pm = pattern_material(frame)
    for o in objs:
        if getattr(o, 'data', None) is not None and hasattr(o.data, 'materials'):
            for i in range(len(o.data.materials)): o.data.materials[i] = pm
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 1; s.cycles.use_denoising = False; s.cycles.use_adaptive_sampling = False
    s.cycles.max_bounces = 0; s.cycles.filter_width = 0.01; s.view_settings.view_transform = 'Raw'
    if s.world: s.world.node_tree.nodes.get('Background').inputs['Strength'].default_value = 0.0
    s.render.filepath = path; bpy.ops.render.render(write_still=True)

def rotate_all(objs, angle):
    R = Matrix.Rotation(angle, 4, 'Z')
    for o in objs: o.matrix_world = R @ o.matrix_world

# ---- rendering one cell: colour (Cycles), mat (Workbench flat), depth (Z pass) ----
def depth_material():
    # emission = camera-space depth mapped 248..252 m -> 0..1 (isocam puts the camera 250 m out along the view direction),
    # rendered through the Raw view transform so the file holds the value linearly; the figure's own range is rescaled later
    m = bpy.data.materials.new('depth'); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); cam = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = 248.0; mr.inputs['From Max'].default_value = 252.0; mr.inputs['To Min'].default_value = 0.0; mr.inputs['To Max'].default_value = 1.0
    nt.links.new(cam.outputs['View Z Depth'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], em.inputs['Color']); em.inputs['Strength'].default_value = 1.0
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    return m

def render_depth(path, objs):
    s = bpy.context.scene; dm = depth_material()
    for o in objs:
        if getattr(o, 'data', None) is not None and hasattr(o.data, 'materials'):
            for i in range(len(o.data.materials)): o.data.materials[i] = dm
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 1; s.cycles.use_denoising = False; s.cycles.use_adaptive_sampling = False
    s.cycles.max_bounces = 0; s.view_settings.view_transform = 'Raw'
    if s.world: s.world.node_tree.nodes.get('Background').inputs['Strength'].default_value = 0.0
    s.render.filepath = path; bpy.ops.render.render(write_still=True)

def render(path, engine, samples):
    s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH' if engine == 'WORKBENCH' else engine
    if engine == 'CYCLES':
        s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.use_adaptive_sampling = True
        try: s.cycles.denoiser = 'OPENIMAGEDENOISE'
        except Exception: pass
    s.render.filepath = path; bpy.ops.render.render(write_still=True)

def render_mat(path, mats):
    # the material map: every material drawn flat in its template code (R = index*16 + 8), no lighting, no anti-aliasing,
    # written through the Raw view transform so the file holds the codes exactly
    s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'
    for m, mat in mats.items(): mat.diffuse_color = tuple(v/255.0 for v in TEMPLATE[m]) + (1.0,)
    s.view_settings.view_transform = 'Raw'
    sh = s.display.shading; sh.light = 'FLAT'; sh.color_type = 'MATERIAL'; sh.show_shadows = False; sh.show_cavity = False
    s.display.render_aa = 'OFF'; s.render.filepath = path; bpy.ops.render.render(write_still=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--joints', required=True); ap.add_argument('--frames', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--only', default=''); ap.add_argument('--refspr', type=int, default=108); ap.add_argument('--samples', type=int, default=48)
    ap.add_argument('--engine', default='CYCLES'); ap.add_argument('--hair', type=int, default=0); ap.add_argument('--cols', type=int, default=4); ap.add_argument('--model', default='c', choices=['c', 'd', 'd2'], help='c: the first figure, as every reference so far; d: the enhanced figure of Stage R round 4, which also writes a pattern pass (<stem>-pat.png)')
    ap.add_argument('--sun', type=float, default=3.2); ap.add_argument('--sky', type=float, default=0.55)
    ap.add_argument('--blend', default='', help='also save the scene of the first cell rendered (the figure posed, the camera, the light) as a .blend file, to open in Blender')
    ap.add_argument('--passes', default='all', choices=['all', 'pattern'], help='pattern: render the pattern pass again for grids already rendered (model d), leaving their other files as they are')
    ap.add_argument('--fit', action='store_true', help='grow a cell above and below for a pose laid out in the air or on the ground (Stage R); off, every grid is sized as before')
    a = ap.parse_args()
    J = json.load(open(a.joints)); groups = json.load(open(a.frames))['groups']
    global PELVIS_UP
    if 'idle:0' in J['poses']: PELVIS_UP = J['poses']['idle:0']['joints']['pelvis'][2]
    if a.only: groups = [g for g in groups if g['stem'] in a.only.split(',')]
    os.makedirs(a.out, exist_ok=True)
    from PIL import Image
    import numpy as np
    refspr = a.refspr
    dirs = J['dirs']; headings = J['headings']
    tmp = tempfile.mkdtemp(prefix='sm91-blender-')
    def top_of(spec):
        # the highest point of a pose: head, hands (and the referee's card above the right hand), with the limb radius
        jj = J['poses'][spec]['joints']; t = max(jj['head'][2] + HEAD_R, jj['handL'][2] + 0.07, jj['handR'][2] + 0.07)
        t = max(t, jj['footL'][2] + 0.12, jj['footR'][2] + 0.12)      # a foot above the head (the bicycle kick of Stage R); no pose of the game's own reaches it
        if spec.startswith('card:'): t = max(t, jj['handR'][2] + 0.14 + 0.12)
        return t
    def reach(spec):
        # --fit (Stage R): how far a pose reaches up and down the picture in any of the eight headings. A point's height on
        # screen is its height above the ground plus up to 0.707 of its distance from the figure's origin along the ground
        # (the projection halves each ground axis), so a body laid out in the air or on the ground needs room above the head
        # line and below the feet line that an upright one does not.
        jj = J['poses'][spec]['joints']; up = dn = 0.0
        for k, v in jj.items():
            if not (isinstance(v, (list, tuple)) and len(v) == 3): continue
            # (the enhanced figure's head is larger and carries hair up to 0.055 m beyond it: its allowance is its own, so that the
            # crown of a man leaning away from the camera is not cut by the top of his cell. Checkpoint 1, 3 December 2026.)
            r = ((HEAD_R_D + 0.12) if a.model in ('d', 'd2') else (HEAD_R + 0.06)) if k == 'head' else 0.12; h = 0.7072*math.hypot(v[0], v[1]); up = max(up, v[2] + h + r); dn = max(dn, h - v[2] + r)
        # (the referee's card stands above his raised hand: room for it, so that its top is not cut. Checkpoint 3, 4 December 2026.)
        if spec.split(':')[0] == 'card' and a.model in ('d', 'd2'): up += 0.3
        return up, dn
    for g in groups:
        wide = bool(g.get('wide')); gk = bool(g.get('gk')); hair = int(g.get('hair', a.hair))   # the hair style per grid when frames.json says so
        cellW = round((4.0 if wide else 2.0)*refspr); cols = max(1, round(a.cols/2)) if wide else a.cols
        # the cell is 2.125 m above the feet (the generator's reference layout) unless a pose in the grid reaches higher
        # (the raised card, the two-armed celebration): then it grows, and the converter aligns by each cell's own feet line
        above = max(2.125, max(top_of(s) for s in g['frames']) + 0.12); below = 0.25
        if a.fit: above = max(above, max(reach(s)[0] for s in g['frames']) + 0.06); below = max(below, max(reach(s)[1] for s in g['frames']) + 0.06)
        cellH = round((above + below)*refspr); FEET = cellH - round(refspr*below)
        n = len(g['frames'])*len(dirs); rows = math.ceil(n/cols); W, H = cellW*cols, cellH*rows
        colour = Image.new('RGB', (W, H), BG); depth = Image.new('L', (W, H), 0); mask = Image.new('L', (W, H), 0); matimg = Image.new('RGBA', (W, H), (0, 0, 0, 0)); patimg = Image.new('L', (W, H), 0)
        cells = []; idx = 0
        for spec in g['frames']:
            pose, frame = spec.split(':'); joints = J['poses'][spec]['joints']
            for d in dirs:
                i = idx; idx += 1; x0, y0 = (i % cols)*cellW, (i//cols)*cellH
                reset_scene(); mats = { m: make_material(m, KIT[m]) for m in KIT }
                camera_canvas(cellW, cellH, cellW/2, FEET, refspr); add_sun(a.sun, a.sky)
                F = build_figure_d(mats, joints, gk, hair, pose, slim=(a.model == 'd2')) if a.model in ('d', 'd2') else build_figure(mats, joints, gk, hair, pose); rotate_all(F.objs, headings[d]); reflect_all_but_camera_and_lights()
                base = os.path.join(tmp, f'{g["stem"].replace("+","_")}-{d}-{frame}')
                if a.blend: bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.blend), compress=True); a.blend = ''
                if a.passes == 'pattern':
                    al = np.array(Image.open(os.path.join(a.out, f'{g["stem"]}-mask.png')).convert('L'))[y0:y0 + cellH, x0:x0 + cellW] > 127
                    render_pattern(base + '-p.png', F.objs, F.frame); pa = np.array(Image.open(base + '-p.png').convert('RGB'))[..., 0].copy(); pa[~al] = 0; patimg.paste(Image.fromarray(pa), (x0, y0)); print(f'  {g["stem"]} {spec} {d} (pattern)', flush=True); continue
                render(base + '-c.png', a.engine, a.samples)
                render_mat(base + '-m.png', mats)
                c = Image.open(base + '-c.png').convert('RGBA'); al = np.array(c)[..., 3] > 32
                rgb = np.array(c)[..., :3].copy(); rgb[~al] = BG
                # depth from the emission render (nearest = brightest, 60..255 over the figure's own range)
                render_depth(base + '-z.png', F.objs)
                z = np.array(Image.open(base + '-z.png').convert('RGB'))[..., 0].astype(np.float32)
                dz = np.zeros(al.shape, dtype=np.uint8); zz = z[al]; zspan = 0.0
                if zz.size:
                    zmin, zmax = float(zz.min()), float(zz.max()); span = max(1.0, zmax - zmin); zspan = span*4.0/255.0     # the figure's depth in metres (the pass maps 4 m to the byte)
                    dz[al] = np.clip(60 + 195*(1 - (z[al] - zmin)/span), 0, 255).astype(np.uint8)
                m = Image.open(base + '-m.png').convert('RGBA'); marr = np.array(m).copy(); marr[~al] = 0; marr[al, 3] = 255
                if a.model in ('d', 'd2'):
                    render_pattern(base + '-p.png', F.objs, F.frame); pa = np.array(Image.open(base + '-p.png').convert('RGB'))[..., 0].copy(); pa[~al] = 0; patimg.paste(Image.fromarray(pa), (x0, y0))
                colour.paste(Image.fromarray(rgb), (x0, y0)); depth.paste(Image.fromarray(dz), (x0, y0)); mask.paste(Image.fromarray((al*255).astype(np.uint8)), (x0, y0)); matimg.paste(Image.fromarray(marr), (x0, y0))
                cells.append({ 'pose': pose, 'frame': int(frame), 'dir': d, 'x': x0, 'y': y0, 'w': cellW, 'h': cellH, 'feet': FEET, 'zspan': round(zspan, 4) })
                print(f'  {g["stem"]} {spec} {d}', flush=True)
        stem = g['stem']
        if a.passes == 'pattern': patimg.save(os.path.join(a.out, f'{stem}-pat.png')); print(f'pattern {stem}', flush=True); continue
        colour.save(os.path.join(a.out, f'{stem}-colour.png')); depth.save(os.path.join(a.out, f'{stem}-depth.png')); mask.save(os.path.join(a.out, f'{stem}-mask.png')); matimg.save(os.path.join(a.out, f'{stem}-mat.png'))
        if a.model in ('d', 'd2'): patimg.save(os.path.join(a.out, f'{stem}-pat.png'))
        json.dump({ 'frames': [{ 'pose': s.split(':')[0], 'frame': int(s.split(':')[1]) } for s in g['frames']], 'gk': gk, 'hair': hair, 'refspr': refspr, 'cellW': cellW, 'cellH': cellH, 'feet': FEET,
                    'width': W, 'height': H, 'cols': cols, 'cells': cells, 'kit': { k: list(v) for k, v in KIT.items() }, 'bg': list(BG), 'source': 'blender', 'model': a.model, 'patternScale': 36 if a.model in ('d', 'd2') else None }, open(os.path.join(a.out, f'{stem}.json'), 'w'))
        print(f'ref {stem}: {W}x{H}, {len(cells)} cells', flush=True)

if __name__ == '__main__':
    main()
