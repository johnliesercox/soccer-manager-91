#!/usr/bin/env python3
"""
Milestone 4, Stage A2: the four corners of the ground rebuilt as one structure with the stands.

Each corner is a fan of terrace that carries the rows of the stand on one side round to the stand on the other: the same
tread, the same height row for row wherever the two stands share a rake, a front wall, a back wall and crush barriers like
theirs, and spectators who face the pitch. Where a tall stand meets a low one (the main stand at the X=105 end, the X=0 end
at the near terrace) the tall stand's raw end is closed by an end wall and the low stand's rows run round to meet it.

  corner<A-D>   the fan: terrace, crowd, walls (a placed piece, painted through Floyo like the stands' crowd)
  end<B|D>      the end wall of the tall stand at that corner (a placed piece, Blender only)
  pylon<A|B>    a lattice floodlight pylon with a bank of lamps (a placed piece, Blender only)

The pieces are written in the renderer's placed-piece format (png + json with the world anchor) at every scale, and at the
reference scale (24 px a metre) the fans also get the colour-on-grey render, the crowd mask and the depth map that the
painting pass wants, exactly as blender_pieces.py writes them for the stands.

  bpyenv/bin/python tools/visual-rnd/blender_corners.py --geometry tools/visual-rnd/stadium-geometry.json --out <dir> [--only fans,ends,pylons] [--ids A,B,C,D] [--samples 24] [--skirt 0.15]
(rendered at 24 px a metre; tools/visual-rnd/corner_paint.py makes the three scales the game ships)
"""
import argparse, json, math, os, sys
import bpy, bmesh
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import blender_pieces as BP
from blender_pieces import reset_scene, material, hexrgb, box, cylinder, render, render_mask, render_depth_piece, canvas_for, composite_grey, make_place
from isocam import camera_canvas, add_sun, project

SEG = 14            # facets in a quarter turn
OVERLAP = 0.5       # metres of straight terrace each fan carries into a neighbouring stand of the same rake, so no gap can open at the join
WALL_T = 0.96       # the stands' back wall: 1.2 treads thick, 1.1 m above the last row
WALL_UP = 1.1
SKIRT = 0.15        # how much of the back wall's outer face is kept below its top edge. The painted stands show their back
                    # wall as its top and this much of its outer face and nothing below (their textures stop there), so a
                    # fan seen from outside stops at the same line: one wall top running round the ground. 0 keeps the face
                    # down to the ground (for the day the stands are given their outer walls too).

def fan_spec(G, cid):
    """where a corner's fan sits and which stands it joins. In the fan's own quadrant coordinates x' runs away from the
    centre along the goal-line stand's depth and y' along the touchline stand's; row r lies between the quarter ellipses
    (a0 + r T, b0 + r T) and (a0 + (r+1) T, b0 + (r+1) T), which meet the two stands' rows exactly."""
    S = G['STAND']; D = G['DIM']; ro = D['runoff']; m = ro + S['gap']; L, W = D['L'], D['W']
    if cid == 'A':   # the X=0 end (left, rise 0.75) and the main stand (far, rise 0.75): the rows turn the corner at one height
        return dict(id='A', cx=-(ro + 2), cy=-(ro + 1), sx=-1, sy=-1, a0=m - (ro + 2), b0=m - (ro + 1), riseX=S['rise'], riseY=S['rise'], rows=S['endRows'], wallX=False, wallY=False)
    if cid == 'B':   # the X=105 end (right, rise 0.3) runs round to the main stand's end wall
        return dict(id='B', cx=L + ro + 2, cy=-(ro + 1), sx=1, sy=-1, a0=m - (ro + 2), b0=m - (ro + 1), riseX=S['rightRise'], riseY=S['rightRise'], rows=S['endRows'], wallX=False, wallY=True)
    if cid == 'C':   # the X=105 end (0.3) and the near terrace (0.25): one fan, its rake easing from one to the other
        return dict(id='C', cx=L + ro - 2, cy=W + ro - 2, sx=1, sy=1, a0=m - (ro - 2), b0=m - (ro - 2), riseX=S['rightRise'], riseY=S['nearRise'], rows=S['nearRows'], wallX=False, wallY=False)
    if cid == 'D':   # the near terrace (0.25) runs round to the X=0 end's end wall
        return dict(id='D', cx=-(ro - 2), cy=W + ro - 2, sx=-1, sy=1, a0=m - (ro - 2), b0=m - (ro - 2), riseX=S['nearRise'], riseY=S['nearRise'], rows=S['nearRows'], wallX=True, wallY=False)
    raise SystemExit('unknown corner ' + cid)

def mesh_obj(name, verts, faces, mat):
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in verts]
    for f in faces:
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass          # a face that has collapsed to a line (the point of the fan)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def strip(name, inner, outer, ztop, mat, z0=0.0):
    """a solid between two polylines of the same length (world x, y), from z0 up to ztop[i] at their i-th points"""
    n = len(inner); verts = []; faces = []
    for i in range(n):
        (xi, yi), (xo, yo) = inner[i], outer[i]
        verts += [(xi, yi, z0), (xo, yo, z0), (xi, yi, ztop[i]), (xo, yo, ztop[i])]
    for i in range(n - 1):
        a = 4*i; b = 4*(i + 1)
        faces += [(a + 2, a + 3, b + 3, b + 2), (a, b, b + 1, a + 1), (a + 1, b + 1, b + 3, a + 3), (a, a + 2, b + 2, b)]
    faces += [(0, 1, 3, 2), (4*(n - 1), 4*(n - 1) + 2, 4*(n - 1) + 3, 4*(n - 1) + 1)]
    return mesh_obj(name, verts, faces, mat)

class Fan:
    def __init__(self, G, c):
        self.G = G; self.c = c; self.T = G['STAND']['tread']
    def rise(self, t):                       # t in 0..1 round the turn; beyond it (the straight overlap) the neighbour's own rake
        t = min(1.0, max(0.0, t)); return self.c['riseX'] + (self.c['riseY'] - self.c['riseX'])*t
    def z(self, r, t): return 0.5 + r*self.rise(t)
    def world(self, xq, yq): return (self.c['cx'] + self.c['sx']*xq, self.c['cy'] + self.c['sy']*yq)
    def path(self, k, ovX=None, ovY=None):
        """the line k treads out from the fan's front edge: [(t, xq, yq)], t = -1 for the straight run into the goal-line
        stand, 0..1 round the turn, 2 for the straight run into the touchline stand"""
        c = self.c; a = max(0.0, c['a0'] + k*self.T); b = max(0.0, c['b0'] + k*self.T)
        ovX = (0.0 if c['wallX'] else OVERLAP) if ovX is None else ovX; ovY = (0.0 if c['wallY'] else OVERLAP) if ovY is None else ovY
        pts = []
        if ovX: pts.append((-1.0, a, -ovX))
        for i in range(SEG + 1):
            th = (math.pi/2)*i/SEG; pts.append((i/SEG, a*math.cos(th), b*math.sin(th)))
        if ovY: pts.append((2.0, -ovY, b))
        return pts

def build_fan(G, c, seed):
    """the fan of terrace at one corner; returns (the world corners of its box, its world anchor, the number of spectators)"""
    F = Fan(G, c); T = F.T; rows = c['rows']
    concrete = material('concrete', hexrgb('#5C6269'), 0.9); concrete_d = material('concrete_d', hexrgb('#454A50'), 0.9)
    rail = material('rail', hexrgb('#AEB4BA'), 0.4); back = material('back', hexrgb('#3A3F46'), 0.9)
    tt = lambda t: 0.0 if t < 0 else 1.0 if t > 1 else t
    def ring(name, k0, k1, zf, mat):
        pin, pout = F.path(k0), F.path(k1)
        if max(max(p[1], p[2]) for p in pout) < 1e-6: return None
        return strip(name, [F.world(p[1], p[2]) for p in pin], [F.world(p[1], p[2]) for p in pout], [zf(tt(p[0])) for p in pout], mat)
    ring('frontwall', -0.35/T, 0, lambda t: 0.5, concrete_d)
    for r in range(rows): ring(f'step{r}', r, r + 1, lambda t, r=r: F.z(r, t), concrete if r % 2 else concrete_d)
    ring('backwall', rows, rows + WALL_T/T, lambda t: F.z(rows, t) + WALL_UP, back)
    if SKIRT:   # everything below the kept strip of the outer face is cut out of the picture (a holdout: zero alpha, and it hides what is behind it)
        pin, pout = F.path(rows + WALL_T/T + 0.001), F.path(rows + WALL_T/T + 0.02)
        o = strip('skirt', [F.world(p[1], p[2]) for p in pin], [F.world(p[1], p[2]) for p in pout], [F.z(rows, tt(p[0])) + WALL_UP - SKIRT for p in pout], back, z0=-8.0)
        o.is_holdout = True
    # A cut end of the fan that faces the viewer stands inside the neighbouring stand, which is painted over it. The stand's
    # texture is only its visible skin, so the part of the cut end below the stand's own outline would show beside or under
    # it. A holdout the shape of the stand's solid (front wall, steps, back wall, down below the ground) stands just outside
    # the cut and hides what the solid stand would hide; the people above the steps are left for the stand's people to cover.
    def cap(name, endX):
        ov = OVERLAP + 0.01; prof = [(c['a0' if endX else 'b0'] - 0.35, 0.5), (c['a0' if endX else 'b0'], 0.5)]
        t = 0.0 if endX else 1.0
        for r in range(rows): prof += [(c['a0' if endX else 'b0'] + r*T, F.z(r, t)), (c['a0' if endX else 'b0'] + (r + 1)*T, F.z(r, t))]
        prof += [(c['a0' if endX else 'b0'] + rows*T, F.z(rows, t) + WALL_UP), (c['a0' if endX else 'b0'] + rows*T + WALL_T, F.z(rows, t) + WALL_UP)]
        prof += [(prof[-1][0] + 0.4, prof[-1][1])]                # a little past the wall, so no sliver shows between this and the skirt
        prof = [(max(0.0, d), z) for d, z in prof]
        pin = [F.world(d, -ov) if endX else F.world(-ov, d) for d, z in prof]; pout = [F.world(d, -ov - 0.02) if endX else F.world(-ov - 0.02, d) for d, z in prof]
        o = strip(name, pin, pout, [z for d, z in prof], back, z0=-8.0); o.is_holdout = True
    if c['sy'] < 0 and not c['wallX']: cap('capX', True)      # the end along the goal-line stand faces the viewer at the two far corners
    if c['sx'] < 0 and not c['wallY']: cap('capY', False)     # the end along the touchline stand faces the viewer at the two X=0 corners
    # crush barriers on the same rows as the stands', in three-metre lengths with gaps to walk through
    for r in range(3, rows, 4):
        pts = F.path(r + 0.2, 0, 0); P3 = [F.world(p[1], p[2]) + (F.z(r, p[0]),) for p in pts]
        ln = [0.0]
        for i in range(1, len(P3)): ln.append(ln[-1] + math.dist(P3[i][:2], P3[i - 1][:2]))
        if ln[-1] < 2.0: continue
        def at(s):
            i = max(1, next((j for j in range(1, len(ln)) if ln[j] >= s), len(ln) - 1)); f = (s - ln[i - 1])/max(1e-9, ln[i] - ln[i - 1])
            return tuple(P3[i - 1][q] + (P3[i][q] - P3[i - 1][q])*f for q in range(3))
        s = 0.5
        while s < ln[-1] - 0.9:
            e = min(s + 3.0, ln[-1] - 0.4); n = max(1, int((e - s)/0.6)); prev = at(s)
            cylinder(prev, (prev[0], prev[1], prev[2] + 1.0), 0.035, rail, 'barpost')
            for j in range(1, n + 1):
                q = at(s + (e - s)*j/n); cylinder((prev[0], prev[1], prev[2] + 1.0), (q[0], q[1], q[2] + 1.0), 0.04, rail, 'bar'); prev = q
            cylinder(prev, (prev[0], prev[1], prev[2] + 1.0), 0.035, rail, 'barpost'); s = e + 1.1
    # the people: along every row at the stands' spacing, each facing the pitch
    place = make_place(G, seed); n = 0
    for r in range(rows):
        pts = F.path(r + 0.55); W3 = [F.world(p[1], p[2]) for p in pts]
        if max(max(p[1], p[2]) for p in pts) < 0.3: continue
        ln = [0.0]
        for i in range(1, len(W3)): ln.append(ln[-1] + math.dist(W3[i], W3[i - 1]))
        s = 0.2
        while s < ln[-1] - 0.15:
            i = max(1, next((j for j in range(1, len(ln)) if ln[j] >= s), len(ln) - 1)); f = (s - ln[i - 1])/max(1e-9, ln[i] - ln[i - 1])
            x = W3[i - 1][0] + (W3[i][0] - W3[i - 1][0])*f; y = W3[i - 1][1] + (W3[i][1] - W3[i - 1][1])*f; t = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0])*f
            # the way down the terrace: at right angles to the row, towards its front
            dx, dy = W3[i][0] - W3[i - 1][0], W3[i][1] - W3[i - 1][1]; d = math.hypot(dx, dy) or 1.0; nx, ny = -dy/d, dx/d
            inner = F.path(r + 0.05); wi = F.world(inner[min(i, len(inner) - 1)][1], inner[min(i, len(inner) - 1)][2])
            if (wi[0] - x)*nx + (wi[1] - y)*ny < 0: nx, ny = -nx, -ny
            if place.rnd.random() > 0.04:
                j = place.rnd.uniform(-0.17, 0.17); place(x + nx*j, y + ny*j, F.z(r, tt(t)), math.atan2(ny, nx), r); n += 1
            s += place.rnd.uniform(0.36, 0.46)
    far = max(c['a0'], c['b0']) + rows*T + WALL_T; zmax = max(F.z(rows, 0), F.z(rows, 1)) + WALL_UP + 1.0
    corners = [F.world(dx, dy) + (zz,) for dx in (-OVERLAP, far) for dy in (-OVERLAP, far) for zz in (0, zmax + 0.9)]
    return corners, (c['cx'], c['cy'], 0), n

def extrude_profile(name, profile, plane, at0, at1, mat):
    """a wall: the profile [(d, z)] (d = distance out from the pitch edge) extruded between at0 and at1 across it.
    plane 'x': the wall stands across the far stand (d along -Y, thickness along X); 'y': across the X=0 end (d along -X, thickness along Y)"""
    n = len(profile); verts = []
    for at in (at0, at1):
        for d, z in profile: verts.append((at, -d, z) if plane == 'x' else (-d, at, z))
    faces = [tuple(range(n)), tuple(range(2*n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    return mesh_obj(name, verts, faces, mat)

def build_end(G, cid):
    """the end wall that closes the raw end of the tall stand at corners B (the main stand) and D (the X=0 end)"""
    S = G['STAND']; D = G['DIM']; ro = D['runoff']; m = ro + S['gap']; L, W = D['L'], D['W']; T = S['tread']
    concrete = material('endwall', hexrgb('#6A7078'), 0.9); coping = material('coping', hexrgb('#AEB4BA'), 0.6); plinth = material('plinth', hexrgb('#454A50'), 0.9)
    th = 0.35
    if cid == 'B':
        rows = S['rows']; r0 = rows - S['roofRows']; rise = S['rise']; zTop = 0.5 + rows*rise + 2.6; at0 = L + ro + 2; at1 = at0 + th
        dF = m - 0.35; dMid = m + r0*T; dBack = m + (rows + 1.5)*T; zMid = 0.5 + r0*rise + WALL_UP
        clad = material('cladding', hexrgb('#7C848E'), 0.7); fascia = material('fascia', hexrgb('#D8DCE2'), 0.7); door = material('door', hexrgb('#3C4148'), 0.8)
        extrude_profile('rake', [(dF, 0), (dF, 0.5 + WALL_UP), (dMid, zMid), (dMid, 0)], 'x', at0, at1, concrete)
        extrude_profile('gable', [(dMid, 0), (dMid, zTop - 0.9), (dBack, zTop - 0.9), (dBack, 0)], 'x', at0, at1, clad)
        extrude_profile('fascia', [(dMid - 0.25, zTop - 0.9), (dMid - 0.25, zTop + 0.06), (dBack + 0.1, zTop + 0.06), (dBack + 0.1, zTop - 0.9)], 'x', at0, at1 + 0.06, fascia)
        extrude_profile('coping', [(dF - 0.03, 0.5 + WALL_UP), (dF - 0.03, 0.5 + WALL_UP + 0.12), (dMid, zMid + 0.12), (dMid, zMid)], 'x', at0 - 0.03, at1 + 0.05, coping)
        extrude_profile('plinth', [(dMid, 0), (dMid, 1.0), (dBack, 1.0), (dBack, 0)], 'x', at0, at1 + 0.04, plinth)
        d = dMid + 0.45                      # the cladding's ribs
        while d < dBack - 0.2:
            extrude_profile('rib', [(d, 1.0), (d, zTop - 0.9), (d + 0.09, zTop - 0.9), (d + 0.09, 1.0)], 'x', at1, at1 + 0.05, material('rib', hexrgb('#6A727C'), 0.7)); d += 0.6
        extrude_profile('door', [(dMid + 1.6, 0), (dMid + 1.6, 2.1), (dMid + 2.6, 2.1), (dMid + 2.6, 0)], 'x', at1, at1 + 0.07, door)
        corners = [(x, -d_, z) for x in (at0 - 0.1, at1 + 0.2) for d_ in (dF - 0.1, dBack + 0.2) for z in (0, zTop + 0.2)]
        return corners, (at0, -dF, 0)
    rows = S['endRows']; rise = S['rise']; at0 = W + ro - 2; at1 = at0 + th
    dF = m - 0.35; dTop = m + rows*T; dBack = m + (rows + 1.2)*T; zB = 0.5 + rows*rise + WALL_UP
    extrude_profile('rake', [(dF, 0), (dF, 0.5 + WALL_UP), (dTop, zB), (dBack, zB), (dBack, 0)], 'y', at0, at1, concrete)
    extrude_profile('coping', [(dF - 0.03, 0.5 + WALL_UP), (dF - 0.03, 0.5 + WALL_UP + 0.12), (dTop, zB + 0.12), (dBack + 0.03, zB + 0.12), (dBack + 0.03, zB), (dTop, zB)], 'y', at0 - 0.03, at1 + 0.05, coping)
    corners = [(-d_, y, z) for y in (at0 - 0.1, at1 + 0.2) for d_ in (dF - 0.1, dBack + 0.2) for z in (0, zB + 0.3)]
    return corners, (-dF, at0, 0)

def build_pylon(G, X, Y, aim):
    """a floodlight pylon: four legs tapering to a platform, braced all the way up, and a bank of twenty lamps turned
    towards the centre of the pitch, on a concrete footing"""
    H = G['PYLON_H']; b0, b1 = 2.6, 1.0; zt = H - 4.0
    steel = material('steel', hexrgb('#C4CAD1'), 0.5); steel_d = material('steel_d', hexrgb('#9BA2AA'), 0.5); lamp = material('lamp', (255, 246, 205), 0.3, emission=2.2)
    housing = material('housing', hexrgb('#E3E7EB'), 0.6); frame = material('lampframe', hexrgb('#5A6068'), 0.6); foot = material('footing', hexrgb('#5C6269'), 0.9)
    box(X - 1.7, X + 1.7, Y - 1.7, Y + 1.7, 0, 0.35, foot, 'footing')
    w = lambda z: b0 + (b1 - b0)*min(1.0, z/zt)
    for sx_, sy_ in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        cylinder((X + sx_*b0/2, Y + sy_*b0/2, 0.3), (X + sx_*b1/2, Y + sy_*b1/2, zt), 0.1, steel, 'leg', 8)
    z = 0.3; step = 3.4; k = 0
    while z < zt - 0.5:
        z2 = min(zt, z + step); wa, wb = w(z), w(z2)
        for sx_, sy_, ex, ey in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1)):
            cylinder((X + sx_*wb/2, Y + sy_*wb/2, z2), (X + ex*wb/2, Y + ey*wb/2, z2), 0.06, steel_d, 'brace', 6)
            a = (X + sx_*wa/2, Y + sy_*wa/2, z); b = (X + ex*wb/2, Y + ey*wb/2, z2)
            if k % 2: a = (X + ex*wa/2, Y + ey*wa/2, z); b = (X + sx_*wb/2, Y + sy_*wb/2, z2)
            cylinder(a, b, 0.05, steel_d, 'diag', 6)
        z = z2; k += 1
    box(X - 0.75, X + 0.75, Y - 0.75, Y + 0.75, zt, zt + 0.12, steel_d, 'platform')
    # the lamp bank: five across and four up, in a frame, turned to face the centre spot
    ang = math.atan2(aim[1] - Y, aim[0] - X); objs = []
    bw, bh = 5.0, 3.8; z0 = zt + 0.1
    objs.append(box(-0.08, 0.08, -bw/2, bw/2, z0, z0 + bh, frame, 'bankback'))
    for u in (-bw/2, bw/2 - 0.12): objs.append(box(-0.12, 0.14, u, u + 0.12, z0, z0 + bh, housing, 'bankside'))
    for v in (z0, z0 + bh - 0.12): objs.append(box(-0.12, 0.14, -bw/2, bw/2, v, v + 0.12, housing, 'bankrail'))
    for i in range(5):
        for j in range(4):
            u = -bw/2 + 0.3 + i*((bw - 0.6)/5) + 0.08; v = z0 + 0.28 + j*((bh - 0.5)/4)
            objs.append(box(0.08, 0.3, u, u + 0.72, v, v + 0.66, housing, 'lamphouse')); objs.append(box(0.3, 0.34, u + 0.07, u + 0.65, v + 0.07, v + 0.59, lamp, 'lamp'))
    M = Matrix.Translation((X, Y, 0)) @ Matrix.Rotation(ang, 4, 'Z')
    for o in objs: o.matrix_world = M
    corners = [(X + dx, Y + dy, zz) for dx in (-2.8, 2.8) for dy in (-2.8, 2.8) for zz in (0, H + 0.4)]
    return corners, (X, Y, 0)

def write_piece(out, name, spr, corners, anchorW, samples, sun=(2.6, 0.6), extra=None):
    W, H, ox, oy = canvas_for(corners, spr); camera_canvas(W, H, ox, oy, spr); add_sun(*sun)
    path = os.path.join(out, f'piece-{name}-{spr}.png'); render(path, samples)
    ax, ay = project(*anchorW, spr, ox, oy)
    meta = { 'piece': name, 'axis': None, 'metres': 0, 'from': 0, 'anchor': { 'x': ax, 'y': ay }, 'anchorWorld': list(anchorW), 'P': spr, 'width': W, 'height': H }
    if extra: meta.update(extra)
    json.dump(meta, open(os.path.join(out, f'piece-{name}-{spr}.json'), 'w'))
    return path, W, H

def fresh():
    reset_scene(); BP.MATS.clear(); BP.PERSON_MESHES.clear(); BP.PERSON2_MESHES.clear()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--geometry', required=True); ap.add_argument('--out', required=True); ap.add_argument('--only', default='fans,ends,pylons'); ap.add_argument('--ids', default='A,B,C,D')
    ap.add_argument('--samples', type=int, default=24); ap.add_argument('--sprs', default='24'); ap.add_argument('--crowd', type=int, default=2)
    ap.add_argument('--skirt', type=float, default=0.15, help='metres of the back wall\'s outer face kept below its top (0: the whole face, down to the ground)')
    a = ap.parse_args(); G = json.load(open(a.geometry)); os.makedirs(a.out, exist_ok=True); BP.CROWD_GEN = a.crowd
    globals()['SKIRT'] = a.skirt
    only = a.only.split(','); ids = a.ids.split(','); sprs = [int(x) for x in a.sprs.split(',')]
    for spr in sprs:
        if 'fans' in only:
            for cid in ids:
                fresh(); c = fan_spec(G, cid); corners, anchorW, n = build_fan(G, c, 4100 + ord(cid)); name = 'corner' + cid
                path, W, H = write_piece(a.out, name, spr, corners, anchorW, a.samples)
                if spr == 24:
                    composite_grey(path, os.path.join(a.out, f'{name}-painted.png')); render_mask(os.path.join(a.out, f'{name}-crowd.png')); render_depth_piece(os.path.join(a.out, f'{name}-depth.png'), corners)
                print(f'wrote piece-{name}-{spr}.png {W}x{H} ({n} spectators)', flush=True)
        if 'ends' in only:
            for cid in ids:
                if cid not in ('B', 'D'): continue
                fresh(); corners, anchorW = build_end(G, cid); path, W, H = write_piece(a.out, 'end' + cid, spr, corners, anchorW, a.samples)
                print(f'wrote piece-end{cid}-{spr}.png {W}x{H}', flush=True)
        if 'pylons' in only:
            for c in G['CORNERS']:
                if not c.get('pylon') or c['id'] not in ids: continue
                D = G['DIM']; aim = (D['L']/2, D['W']/2) if c['id'] == 'A' else (D['L'] - 8, D['W']/2 + 10)   # A lights the middle of the pitch, B the X=105 end's penalty area (so its lamps are seen, not their edge)
                fresh(); corners, anchorW = build_pylon(G, c['pylon']['X'], c['pylon']['Y'], aim); path, W, H = write_piece(a.out, 'pylon' + c['id'], spr, corners, anchorW, max(a.samples, 32), sun=(2.6, 0.7))
                print(f'wrote piece-pylon{c["id"]}-{spr}.png {W}x{H}', flush=True)

if __name__ == '__main__':
    main()
