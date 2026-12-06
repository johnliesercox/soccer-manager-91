#!/usr/bin/env python3
"""
The Blender player library: its own audit, and its own baseline.

  python3 tools/blender-library/audit.py [--dir assets/matchday/isometric/D] [--refs <the renders>]
                                         [--record tools/reference/blender-library-audit.json]
                                         [--baseline tools/reference/blender-library-audit.json] [--out <dir for pictures>]

The painted library has its own audits and its own backlog (ARTWORK-BACKLOG.md); this is separate and judges the
Blender style's sheets alone, picture by picture, at the three sizes. For every picture (a row of the index, a heading):

  whole        there is a figure, in one piece (no stray pixels), with skin, hair, shirt, shorts, socks and boots, and a
               goalkeeper has his gloves
  face         two eyes on a head facing the camera (SE, S, SW), none on a head turned away (NW, N, NE), one or two from
               the side (E, W): a face is there when it should be and never when it should not
  hair         the hair of a hairstyle is the same shape whatever the man is doing: its area in a heading stays within a
               band of the standing picture's for that hairstyle; and the three hairstyles differ from behind (1 cropped, 0 short, 2 long)
  head         the head is the same size in every pose (its area in a heading against the standing picture's)
  kit          the shirt, shorts and socks are there in their usual amounts (against the standing picture's)
  patterns     stripes, hoops and quarters each cover a fair share of the shirt and are present on both sides of it
  feet         no figure sinks: its lowest pixel is no lower than the standing picture's by more than its stance explains
               (a foot placed towards the camera is drawn lower), and every standing picture of a heading shares one feet
               line. How the feet travel over the grass
               in play is measured in the game, by tools/foot-slip.js
  not clipped  (with --refs) no render reaches the edge of its cell, so nothing of the figure was cut off

A man on the ground (a slide, getting up, a goalkeeper's dive and parry, the knee slide, a man on his knees) is held to the
first check only: seen from above or along his length, the
standing picture's face, head, kit amounts and feet line do not apply to him.

A finding is not necessarily a defect: a hand hidden behind the body has no glove to show. --record writes every finding
with the counts, as the baseline; --baseline compares with it and exits 1 on any finding that is not in it, so a later
checkpoint cannot make the library worse unnoticed. Nothing is re-recorded simply because it differs: a new finding is
looked at first.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
MATS = ['SKIN', 'HAIR', 'SHIRT', 'TRIM', 'SHORTS', 'SOCKS', 'BOOTS', 'GLOVE', 'EYE', 'CARD', 'LINE', 'COAT', 'HAT', 'SCARF']; M = { n: i for i, n in enumerate(MATS) }
FRONT, BACK, SIDE = ('SE', 'S', 'SW'), ('NW', 'N', 'NE'), ('E', 'W')
# On the ground (a slide, getting up) a man is seen from above or along his length: he is held to being whole and in one piece,
# and not to the standing picture's face, head, kit amounts, pattern shares or feet line, which do not apply to a man lying down.
FLOOR = { 'slide', 'slide_b', 'getup', 'getup_b', 'dive', 'dive_b', 'parry', 'parry_b', 'kneeslide', 'kneeslide_b', 'kneel', 'fulldive', 'pickup' }   # with a goalkeeper's dive and parry, the knee slide and the man on his knees (checkpoint 3); the full-length dive, laid out in the air and on the ground, and a man bent double to pick up the ball (checkpoint 5)
# With his hands at his head (a goalkeeper reaching for a high ball, a man with his head in his hands) the face and hair are
# partly covered and the arms stand beside the head: the face, hair and head-size checks do not apply; the rest do.
SHIELDED = { 'catch', 'catch_b', 'dismay' }
AIRBORNE = { 'header', 'header_b' }       # in a header's jump the lower legs are tucked up behind: from the front the socks may be hidden
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--dir', default=os.path.join(ROOT, 'assets/matchday/isometric/D')); ap.add_argument('--refs', default=''); ap.add_argument('--record', default=''); ap.add_argument('--baseline', default=''); ap.add_argument('--out', default=''); a = ap.parse_args()
    findings = []; counts = {}; measures = {}
    JOINTS = { k: v['joints'] for k, v in json.load(open(os.path.join(ROOT, 'tools/visual-rnd/stage-r/joints-r.json')))['poses'].items() }
    RENDERED = { v: k for k, v in json.load(open(os.path.join(HERE, 'frames-library.json'))).get('names', {}).items() }   # the game's name for a pose -> the name it was rendered under
    def note(check, spr, key, d, said): findings.append({ 'check': check, 'size': spr, 'picture': key, 'heading': d, 'said': said }); counts[check] = counts.get(check, 0) + 1
    pictures = 0
    for spr in (24, 16, 12):
        meta = json.load(open(os.path.join(a.dir, f'blender-{spr}.json'))); sh = np.array(Image.open(os.path.join(a.dir, f'blender-{spr}.png')).convert('RGBA')); dirs = meta['dirs']; cells = {}
        for key, y, cw, ch, feet, *rest in meta['rows']:
            x0 = rest[0] if rest else 0
            for i, d in enumerate(dirs):
                c = sh[y:y + ch, x0 + i*cw:x0 + (i + 1)*cw]; on = c[..., 3] > 0; mat = np.where(on, (c[..., 0] >> 4).astype(np.int32), -1); pat = np.where(mat == M['SHIRT'], c[..., 2].astype(np.int32) - 128, 0)
                cells[(key, d)] = (on, mat, pat, feet)
        def area(key, d, names): on, mat, pat, feet = cells[(key, d)]; return int(np.isin(mat, [M[n] for n in names]).sum())
        def head(key, d):
            # the head: hair, eyes and skin in the 0.4 m below the top of the hair and within a pixel or two of the hair's
            # width (so an arm raised beside the head, or a sleeve above the shoulder, is not counted with it or against it)
            on, mat, pat, feet = cells[(key, d)]; hair = np.isin(mat, [M['HAIR'], M['EYE']]); ys, xs = np.where(hair)
            if not len(ys): return 0
            y0 = ys.min(); y1 = min(mat.shape[0], y0 + int(round(0.4*spr))); pad = 2 if spr == 24 else 1; x0 = max(0, xs.min() - pad); x1 = xs.max() + pad + 1
            return int(np.isin(mat[y0:y1, x0:x1], [M['SKIN'], M['HAIR'], M['EYE']]).sum())
        tol = { 24: 1, 16: 1, 12: 1 }[spr]; heads = []
        for (key, d), (on, mat, pat, feet) in cells.items():
            pictures += 1; p = key.split('|'); gk = p[0] == 'gk'; pose, frame, hair = p[1:] if gk else p; stand = ('gk|' if gk else '') + f'idle|0|{hair}'
            floor = pose in FLOOR
            if not on.any(): note('whole', spr, key, d, 'no figure'); continue
            lab, n = ndimage.label(on, structure=np.ones((3, 3)));
            if n != 1: note('whole', spr, key, d, f'{n} pieces')
            for name in (('SKIN', 'SHIRT', 'SHORTS') if floor else ('SKIN', 'HAIR', 'SHIRT', 'SHORTS', 'SOCKS', 'BOOTS') + (('GLOVE',) if gk else ())):
                if not (mat == M[name]).any(): note('whole', spr, key, d, 'no ' + name.lower())
            if not gk and (mat == M['GLOVE']).any(): note('whole', spr, key, d, 'gloves on an outfield player')
            eyes = int((mat == M['EYE']).sum()); want = (2, 2) if d in FRONT else (0, 0) if d in BACK else (1, 2)
            shielded = pose in SHIELDED
            if not floor and not shielded and not want[0] <= eyes <= want[1]: note('face', spr, key, d, f'{eyes} eye pixels, {want[0]} to {want[1]} expected')
            h0, h1 = area(stand, d, ['HAIR']), area(key, d, ['HAIR'])
            if not floor and not shielded and h0 and not 0.6 <= h1/h0 <= 1.5 and abs(h1 - h0) > 3: note('hair', spr, key, d, f'{h1} hair pixels against {h0} standing')
            k0, k1 = head(stand, d), head(key, d)
            if not floor and not shielded: heads.append(k1/max(1, k0))
            if not floor and not shielded and k0 and not 0.75 <= k1/k0 <= 1.3: note('head', spr, key, d, f'head of {k1} pixels against {k0} standing')
            for name, lo, hi in (() if floor else (('SHIRT', 0.55, 1.6), ('SHORTS', 0.4, 2.5), ('SOCKS', 0.0 if pose in AIRBORNE else 0.3, 2.8))):
                s0, s1 = area(stand, d, [name]), area(key, d, [name])
                if s0 and not lo <= s1/s0 <= hi and abs(s1 - s0) > 4: note('kit', spr, key, d, f'{s1} {name.lower()} pixels against {s0} standing')
            shirt = mat == M['SHIRT']; ns = int(shirt.sum())
            if ns >= 12 and not gk and not floor:
                xs = np.where(shirt.any(axis=0))[0]; mid = (xs[0] + xs[-1] + 1)/2; left = shirt & (np.arange(shirt.shape[1])[None, :] < mid); right = shirt & ~left
                for bit, name, lo, hi in ((1, 'stripes', 0.25 if spr == 24 else 0.2, 0.75 if spr == 24 else 0.8), (2, 'hoops', 0.25 if spr == 24 else 0.2, 0.75 if spr == 24 else 0.8), (4, 'quarters', 0.05, 0.95)):
                    setp = shirt & ((pat & bit) > 0); share = setp.sum()/ns
                    if not lo <= share <= hi: note('patterns', spr, key, d, f'{name} cover {share:.0%} of the shirt')
                    elif name != 'quarters' and spr >= 16 and min(left.sum(), right.sum()) >= 10 and (not (setp & left).any() or not (setp & right).any() or not (shirt & ~setp & left).any() or not (shirt & ~setp & right).any()): note('patterns', spr, key, d, f'{name} missing from one side of the shirt')
            # the feet line is the height of the foot joint; the sole and the outline come a little below it. How far is taken
            # from the standing picture of the same man in the same heading, and every other picture is held to that
            low = lambda c: int(np.where(c[0].any(axis=1))[0][-1]) + 1 - c[3]; e, off = low(cells[(stand, d)]), low(cells[(key, d)])
            # A foot placed towards the camera is drawn lower on the screen, by up to 0.707 of its distance from the point he
            # stands on (the view's own projection), so the allowance is the pose's own: how far its feet are from that point
            jj = JOINTS.get(f'{RENDERED.get(pose, pose)}:{frame}'); reach = max(np.hypot(jj[f][0], jj[f][1]) for f in ('footL', 'footR')) if jj else 0.0; reach += 0.18; stand_reach = 0.216   # the boot's toe is 0.18 m ahead of the foot joint, standing or striding
            allow = int(np.ceil(spr*0.7072*max(0.0, reach - stand_reach))) + tol
            if not floor and off > e + allow: note('feet', spr, key, d, f'the lowest pixel is {off - e} below the standing picture\'s, more than his stance explains ({allow}): he sinks')
            if pose == 'idle' and off != e: note('feet', spr, key, d, 'standing pictures of one heading do not share a feet line')
        # the three hairstyles differ from behind
        for pre in ('', 'gk|'):
            b = [sum(area(f'{pre}idle|0|{h}', d, ['HAIR']) for d in BACK) for h in (0, 1, 2)]
            if not (b[1] < b[0] < b[2]): note('hair', spr, pre + 'idle|0', 'NW,N,NE', f'the hairstyles are not distinct from behind (cropped, short, long should grow in that order): {b}')
        measures[spr] = { 'headAreaAgainstStanding': [round(float(min(heads)), 3), round(float(max(heads)), 3)], 'pictures': len(cells) }
    if a.refs:
        seen = 0
        for f in sorted(os.listdir(a.refs)):
            if not f.endswith('.json'): continue
            m = json.load(open(os.path.join(a.refs, f))); mask = np.array(Image.open(os.path.join(a.refs, f[:-5] + '-mask.png')).convert('L')) > 127
            for c in m['cells']:
                x, y, w, h = c['x'], c['y'], c['w'], c['h']; cm = mask[y:y + h, x:x + w]; seen += 1
                if cm[0].any() or cm[-1].any() or cm[:, 0].any() or cm[:, -1].any(): note('not clipped', 0, f[:-5] + ' ' + c['pose'] + ':' + str(c['frame']), c['dir'], 'the figure reaches the edge of its render cell')
        measures['rendersChecked'] = seen
    by = {};
    for f in findings: by.setdefault(f['check'], []).append(f)
    print(f'{pictures} pictures at three sizes; findings:', json.dumps(counts) if counts else 'none')
    for check, fs in by.items():
        for f in fs[:6]: print(f"  {check}: size {f['size']} {f['picture']} {f['heading']}: {f['said']}")
        if len(fs) > 6: print(f'  {check}: and {len(fs) - 6} more')
    doc = { 'what': 'The Blender player library, audit baseline (tools/blender-library/audit.py). Separate from the painted library\'s audits.', 'pictures': pictures, 'counts': counts, 'measures': measures, 'findings': findings }
    if a.record: json.dump(doc, open(a.record, 'w'), indent=0); print('recorded', a.record)
    if a.baseline and os.path.exists(a.baseline) and a.baseline != a.record:
        key = lambda f: (f['check'], f['size'], f['picture'], f['heading'], f['said'].split(' ')[0] + ' ' + f['said'].split(' ')[1] if f['check'] == 'whole' else '')
        base = { key(f) for f in json.load(open(a.baseline))['findings'] }; now = { key(f) for f in findings }; new = [f for f in findings if key(f) not in base]
        for f in new[:300]: print('  new:', f['check'], f['size'], f['picture'], f['heading'], f['said'])
        print(f'against the baseline: {len(new)} new finding(s), {len(base - now)} no longer found'); sys.exit(1 if new else 0)
if __name__ == '__main__': main()
