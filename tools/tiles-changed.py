#!/usr/bin/env python3
"""
Where on the ground the tiles that differ between two tile references lie: the proof that a change to the stadium art moved
the tiles it meant to and no others.
  python3 tools/tiles-changed.py <reference before.json> <reference after.json> --old <style dir before> --new <style dir after> --pieces cornerA,cornerB,... [--stands left] [--write <list.json>] [--expect <list.json>]
Both references come from tools/tile-reference.js. A tile is 256 pixels square on the ground's own screen plane (sx = P(X - Y),
sy = P((X + Y)/2 - Z)). The places a change is ALLOWED are worked out from the art itself: the screen box of each named piece
as it is placed (anchorWorld, anchor and size from its piece-<name>-<spr>.json, in the old style and the new, so that the
place an old piece stood counts too), a margin of --margin metres round it for the ends of the stands that meet it, and for
each stand named with --stands the whole of that stand. Exits 1 if any differing tile lies outside them.
"""
import argparse, json, os, sys

T = 256; L, W = 105.0, 68.0

def proj(P, X, Y, Z): return (P*(X - Y), P*((X + Y)/2 - Z))

def piece_box(d, name, P, margin):
    spr = min((24, 16, 12), key=lambda s: abs(s - P)) if P >= 10 else 12
    f = os.path.join(d, f'piece-{name}-{spr}.json')
    if not os.path.exists(f): return None
    m = json.load(open(f))
    if 'anchorWorld' not in m: return None
    from PIL import Image
    w, h = Image.open(f[:-5] + '.png').size; k = P/m['P']; ax, ay = proj(P, *m['anchorWorld'])
    x = ax - m['anchor']['x']*k; y = ay - m['anchor']['y']*k; g = margin*P
    return (x - g, y - g, x + w*k + g, y + h*k + g)

def stand_poly(P, name):
    # X from, X to, Y from, Y to, Z from, Z to. 'left' is the box of Stage A2; the other three were added at its closeout, when
    # the main stand was repainted, every stand was drawn at its true size and the hoardings were moved ('near' takes in the
    # hoardings, where they stood and where they stand)
    sm = 4.7; box = { 'left': (-15.5, -sm + 0.6, -5.5, W + 5.5, 0, 11.5), 'far': (-8.0, L + 8.0, -22.0, -sm + 0.6, 0, 17.0),
                      'right': (L + sm - 0.6, L + 15.5, -sm + 0.6, W + 5.5, 0, 7.0), 'near': (-4.0, L + 4.0, W + 1.8, W + 16.0, 0, 6.0) }[name]
    pts = [proj(P, X, Y, Z) for X in box[0:2] for Y in box[2:4] for Z in box[4:6]]
    pts = sorted(set(pts)); cross = lambda o, a, b: (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0]); lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]

def inside(poly, p):
    s = None
    for i in range(len(poly)):
        a, b = poly[i], poly[(i+1) % len(poly)]; c = (b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])
        if abs(c) < 1e-9: continue
        if s is None: s = c > 0
        elif (c > 0) != s: return False
    return True

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('before'); ap.add_argument('after'); ap.add_argument('--old', required=True); ap.add_argument('--new', required=True)
    ap.add_argument('--pieces', required=True); ap.add_argument('--stands', default=''); ap.add_argument('--margin', type=float, default=3.0); ap.add_argument('--write', default=''); ap.add_argument('--expect', default=''); a = ap.parse_args()
    A = json.load(open(a.before))['tiles']; B = json.load(open(a.after))['tiles']; keys = sorted(set(A) | set(B)); diff = [k for k in keys if A.get(k) != B.get(k)]
    outside = []; by = {}
    for k in diff:
        Ps, seed, tx, ty, j = k.split('|'); P = float(Ps); tx, ty = int(tx), int(ty); r = (tx*T, ty*T, (tx+1)*T, (ty+1)*T); ok = False
        for name in a.pieces.split(','):
            for d in (a.old, a.new):
                b = piece_box(d, name, P, a.margin)
                if b and b[0] < r[2] and b[2] > r[0] and b[1] < r[3] and b[3] > r[1]: ok = True
        for s in [x for x in a.stands.split(',') if x]:
            poly = stand_poly(P, s); n = 16
            if any(inside(poly, (r[0] + (r[2]-r[0])*i/n, r[1] + (r[3]-r[1])*jj/n)) for i in range(n+1) for jj in range(n+1)) or any(r[0] <= p[0] <= r[2] and r[1] <= p[1] <= r[3] for p in poly): ok = True
        by[Ps] = by.get(Ps, 0) + 1
        if not ok: outside.append(k)
    print(f'{len(diff)} of {len(keys)} tiles differ' + ''.join(f'; at {p} pixels a metre {n}' for p, n in sorted(by.items(), key=lambda x: -float(x[0]))))
    print(f'{len(diff) - len(outside)} of them lie where the named art stands or stood ({a.pieces}' + (f'; the {a.stands} stand' if a.stands else '') + f'), {len(outside)} lie elsewhere' + (': ' + ', '.join(outside[:20]) if outside else ''))
    bad = len(outside)
    if a.write: json.dump({ 'tiles': diff }, open(a.write, 'w')); print('list written to', a.write)
    if a.expect:
        want = set(json.load(open(a.expect))['tiles']); got = set(diff)
        if want != got: bad += 1; print(f'NOT the recorded list: {len(got - want)} more, {len(want - got)} fewer: {sorted(got - want)[:10]} {sorted(want - got)[:10]}')
        else: print(f'and they are exactly the {len(want)} tiles recorded')
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
