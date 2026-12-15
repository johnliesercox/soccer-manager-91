#!/usr/bin/env python3
"""
Stage D, D-a (9 December 2026): the match officials on the locked player model (D2), with the linesman's flag.

John asked for "two assistant referees with positioning and flag animations", made "using the existing locked Blender D2
model and reusable animation workflow". The officials are the player figure in the referee's colours, as the referee
already is; their poses are the game's own (src/matchday/iso-moves.js, D). The one thing the figure script does not have
is the flag, so this file adds it without touching the locked scripts: it wraps blender_figure.build_figure_d and puts a
pole in the right hand (the GLOVE material, a fixed light grey) and the cloth at its end (the CARD material, which the game
paints the flag's yellow). Everything else, the figure, its lighting, the render settings and the conversion to the game's
pixels, is the locked model's, unchanged. tools/blender-library/lock.py --check holds before and after.

  1. python3 tools/blender-library/officials_figure.py --joints-out <joints-officials.json>
       the game's pose source (tools/visual-rnd/stage-r/joints-r.json) with the flag's end points added to each flag pose
       (flagtip, flagfar), so that a cell is grown to hold the flag as it is to hold a raised hand
  2. tools/blender-library/render-officials.sh <out dir>
       renders the groups of frames-officials.json from that file, with the locked settings of render.sh
  3. python3 tools/blender-library/add_sheets.py --refs <out dir> --frames tools/blender-library/frames-officials.json
       adds the officials' pictures to the game's sheets, every picture already there kept pixel for pixel
"""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
POLE = 0.56            # metres of pole beyond the hand (a linesman's flag of the period: a short stick)
CLOTH = (0.30, 0.36)   # the cloth: along the pole, and out from it
# Stage Q, the artwork review (John, 15 December 2026: "Do the linesman's flag now, with the sample first... The aim is a visible
# pole and complete cloth at every size, with the raised flag keeping the look we already approved"). The pole's thickness can
# be asked for from outside, and is as it was when not asked for, so that the pictures in the sheets can still be made:
#   SM91_FLAG_POLE   the pole's radius in metres (0.013 as rendered at Stage D: 2.6 cm across, which is 0.6 of a pixel at 24
#                    pixels a metre, 0.4 at 16 and 0.3 at 12; the converter keeps a pixel that is at least half covered, so the
#                    smaller the picture the more often no pixel of the pole survived)
POLE_R = float(os.environ.get('SM91_FLAG_POLE') or 0.013)
#   SM91_FLAG_AIM    1: the pole runs from his hand to its tip, as flag_geometry lays it out. Found on 15 December 2026 while
#                    making the sample: as rendered at Stage D the pole never did. The cylinder was given its turn (from
#                    upright to the line from hand to tip) and handed straight to the locked script's rotate_all, which
#                    multiplies each object's world matrix by the heading; Blender had not yet worked the turn into that
#                    matrix, so the turn was lost and the pole stood upright in every picture, its middle at the middle of
#                    the line from hand to tip. With the flag raised the line is upright anyway (1.4 degrees off), so the
#                    approved raised flag is as designed. Held down the pole should lean 19 degrees forward from his hand and
#                    stood upright 9 cm in front of it; waved it lost a lean of about 22 degrees; held out across the pitch it
#                    should lie along his arm and stood upright 28 cm beyond his hand, with the cloth hanging off its middle.
#                    Unset: the pole upright as at Stage D, so that the game's pictures can still be made again exactly.
POLE_AIM = os.environ.get('SM91_FLAG_AIM') == '1'

def unit(v):
    n = math.sqrt(sum(x*x for x in v)) or 1.0
    return [x/n for x in v]
def add(a, b, k=1.0): return [a[i] + k*b[i] for i in range(3)]
def flag_geometry(pose, j):
    """The pole (from the hand to its tip) and the cloth's four corners, in the figure's own frame (forward, side, up)."""
    hand, el = j['handR'], j['elR']
    if pose in ('flagup', 'flagpoint', 'flagwave'): d = unit([hand[i] - el[i] for i in range(3)])   # along the forearm: raised, held out, or waved (Stage D, D-b)
    else: d = unit([0.32, 0.06, -0.95])                                                          # held down, a little forward
    tip = add(hand, d, POLE)
    # the cloth flies from the pole's end out to his right, square to the way he faces (a linesman faces the pitch, so the
    # camera, behind him or in front of him, sees the cloth face on rather than edge on); held out across the pitch it hangs
    # down and to his right
    want = [0.25, 1.0, 0.0] if pose != 'flagpoint' else [0.0, 0.75, -0.65]
    dot = sum(want[i]*d[i] for i in range(3)); c = unit([want[i] - dot*d[i] for i in range(3)])
    p0 = tip; p1 = add(tip, d, -CLOTH[0]); p2 = add(p1, c, CLOTH[1]); p3 = add(p0, c, CLOTH[1])
    return hand, tip, [p0, p1, p2, p3]

def joints_out(path, frames=None):
    J = json.load(open(os.path.join(ROOT, 'tools', 'visual-rnd', 'stage-r', 'joints-r.json')))
    for spec, P in J['poses'].items():
        if P['pose'].startswith('flag'):
            _, tip, cloth = flag_geometry(P['pose'], P['joints']); P['joints']['flagtip'] = tip; P['joints']['flagfar'] = cloth[2]
    # Stage Q, the artwork review: a group of the frames file may ask for a taller cell ("cellH", in the render's own pixels of
    # 108 a metre, with "below", the metres under the feet line that the pose already has). The locked script sizes a cell from
    # the pose's points, so the room is asked for as one more point, straight above the feet, that nothing is drawn at. A cell
    # is only ever made taller by whole quarter metres (27 render pixels: 6, 4 and 3 pixels at the three sizes), so that every
    # size's pixels fall exactly where they did and a picture made again lines up with the one it replaces.
    if frames:
        for g in json.load(open(frames))['groups']:
            if 'cellH' not in g: continue
            z = g['cellH']/108.0 - g['below'] - 0.18 + 1e-6
            for spec in g['frames']: J['poses'][spec]['joints']['flagroom'] = [0.0, 0.0, z]
    json.dump(J, open(path, 'w')); print('wrote', path)

def install():
    """Wrap the locked figure builder so that a flag pose carries its flag. Nothing else about the figure changes."""
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'visual-rnd')); sys.path.insert(0, os.path.join(ROOT, 'tools', 'visual-rnd', 'stage-r'))
    import blender_figure as BF
    import bpy, bmesh
    from mathutils import Vector
    built = BF.build_figure_d
    def with_flag(mats, j, gk, hair_style, pose=None, slim=False):
        F = built(mats, j, gk, hair_style, pose, slim)
        if not (pose and pose.startswith('flag')): return F
        hand, tip, cl = flag_geometry(pose, j)
        # the pole: a thin cylinder from the hand to the tip
        a, b = Vector(hand), Vector(tip); m = (a + b)/2; ln = (b - a).length
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=POLE_R, depth=ln, location=m)
        o = bpy.context.active_object; o.name = 'flagpole'; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference((b - a).normalized())
        if POLE_AIM: bpy.context.view_layer.update()      # the turn worked into the world matrix before rotate_all reads it (see SM91_FLAG_AIM above)
        o.data.materials.append(mats['GLOVE']); F.objs.append(o)
        # the cloth: a thin slab on the four corners (a little thickness, so that it is never lost edge-on)
        n = (Vector(cl[1]) - Vector(cl[0])).cross(Vector(cl[3]) - Vector(cl[0])).normalized()*0.007
        bm = bmesh.new(); vs = [bm.verts.new(Vector(p) + n) for p in cl] + [bm.verts.new(Vector(p) - n) for p in cl]
        for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)): bm.faces.new([vs[i] for i in f])
        me = bpy.data.meshes.new('flagcloth'); bm.to_mesh(me); bm.free(); me.materials.append(mats['CARD'])
        o = bpy.data.objects.new('flagcloth', me); bpy.context.scene.collection.objects.link(o); F.objs.append(o)
        return F
    BF.build_figure_d = with_flag
    return BF

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--joints-out': joints_out(sys.argv[2], sys.argv[4] if len(sys.argv) > 4 and sys.argv[3] == '--frames' else None)
    else: install().main()
