#!/usr/bin/env python3
"""
Stage R, round 3: the head guard tried on the existing player pictures. A DRY RUN: the library is read and never written.
  python3 tools/visual-rnd/stage-r/guard_library_r.py --root <checkout> --out <a scratch dir> [--examples 40]
The game's painted pictures (assets/matchday/isometric/E/overrides-<size>.png, and -keepers-) sit cell for cell on the
generated figures (E/players-<size>.png, B/keepers-<size>.png), which are drawn from the skeleton and so know which way a
head faces. For every painted cell:
  1. Is the generated figure turned away? Its head is its largest patch of hair; the skin joined to that patch is its face.
     Less than 8 per cent face means the back of a head. The hairstyle-0 figure is asked, whatever the hairstyle painted,
     because a cropped head shows skin all round and would fool the test.
  2. Does the painting show a face there all the same? (Most do not: see shows_face.) Only then:
  3. Painted skin and eyes lying where the generated figure has the hair on the back of its head become hair, shaded as
     the figure shades it and kept on the painting's own lightness. Skin outside that shape (a neck, a shoulder, a hand)
     stays skin; an eye out there becomes skin. A mouth drawn as a line or as a speck of another colour inside the hair
     goes the same way, new hair must join the head's own, and hair left adrift becomes skin. The figure's own outline
     is never touched and no pixel is added or removed, so every silhouette is the same.
Written to --out: guarded copies of the six sheets (for audits and a preview; not the library), report.json (what changed,
by size, hairstyle and keeper), and three sheets of before-and-after examples: a spread of the pictures changed, the
pictures where what was changed touches skin that stays (a neck, an ear, an arm), and the pictures changed that had no
eyes painted (so were perhaps right already), for the eye to judge.
"""
import argparse, json, os, collections
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
SKIN, HAIR, EYE = 0, 1, 8
def mats(c): return np.where(c[..., 3] > 0, (c[..., 0] >> 4).astype(np.int16), -1)
def tones(c): return np.clip(np.rint((c[..., 1].astype(np.int16) - 20)/40), 0, 7).astype(np.int16)
def head_of(m, spr):
    h = m == HAIR
    if h.sum() < 3: return None
    lab, k = ndimage.label(h); big = lab == (1 + int(np.argmax(ndimage.sum(h, lab, range(1, k + 1)))))
    near = ndimage.binary_dilation(big, iterations=max(1, round(0.11*spr))); sk = ((m == SKIN) | (m == EYE)) & near; lab2, k2 = ndimage.label(sk); face = np.zeros_like(big)
    for j in range(1, k2 + 1):
        comp = lab2 == j
        if (ndimage.binary_dilation(comp) & big).any(): face |= comp
    return big, face.sum()/max(1, (big | face).sum())
LINE, BOOTS = 10, 6
S8 = np.ones((3, 3), bool)
def shows_face(ref, ov, spr, ref0, cropped):
    """is a face painted on a head that is turned away? Asked of the size-24 picture, and the answer used at every size.
    Returns None (not turned away), False (turned away, and the painting shows the back of a head) or True.
    Most of the library's turned-away pictures are right already, and a guard let loose on those turns their necks to
    hair (found on the first dry run), so the guard is only let at a picture that shows a face: skin or eyes painted in
    the middle of where the generated figure has the back of the head (3 per cent of it or more). (cropped: a test by
    eyes alone, tried for hairstyle 1 and dropped: its head has hair behind like the others.)"""
    om = mats(ov)
    if not (om >= 0).any(): return None
    hd = head_of(mats(ref0), spr)
    if hd is None or hd[1] >= 0.08: return None
    big = hd[0]
    if cropped: return bool(((om == EYE) & big).sum() >= 1)
    core = ndimage.binary_erosion(big, iterations=max(1, round(spr/12))); sk = ((om == SKIN) | (om == EYE)) & core
    return bool(sk.sum() >= 3 and sk.sum() >= 0.03*core.sum())
def guard_cell(ref, ov, spr, ref0=None, marks=False):
    """one painted cell against its generated figure; ref0 is the same pose, frame and heading with hairstyle 0, which says
    which way the head faces and where the skull is whatever the hairstyle. marks: only the eyes and dark marks are taken
    off (the cropped hairstyle, where the skin of a painted face is right for the back of the head too).
    Returns (new cell or None, info)"""
    om = mats(ov)
    if not (om >= 0).any(): return None, None
    rm = mats(ref); hd = head_of(mats(ref0) if ref0 is not None else rm, spr)
    if hd is None: return None, { 'back': False }
    big, share = hd
    if share >= 0.08: return None, { 'back': False }
    zone = ndimage.binary_dilation(big, iterations=max(1, round(0.13*spr))); refhead = (rm == SKIN) | (rm == EYE) | (rm == HAIR)
    if not refhead.any(): return None, { 'back': True, 'px': 0, 'eye': 0 }
    # a face painted where the generated figure has the back of its head becomes hair, and no further: skin outside that
    # shape (a neck, a shoulder, a hand at the mouth) stays skin, and an eye painted out there becomes skin. (Taking
    # whichever of hair and skin the figure has nearest, tried first, ran the hair down over the neck.)
    want = np.where(rm == HAIR, HAIR, SKIN)
    solid = om >= 0; inner = ndimage.binary_erosion(solid, structure=S8)                   # a line on the figure's edge is its outline and is never touched
    if marks: hit = zone & (om == EYE)
    else:
        hit = zone & (((om == SKIN) | (om == EYE)) & (want != om))
        hit |= zone & inner & (om == LINE) & (rm == HAIR)                                  # a mouth or a brow drawn as a line where the back of the head is hair
    cap = max(2, int(10*(spr/24)**2 + 0.5))                                                   # the size of patch the hair audit calls a patch
    nm = om.copy(); nm[hit] = want[hit]
    # the head's hair is one piece: new hair that does not join the painting's own head of hair is not made (the audit
    # would rightly call it hair colour away from the head)
    lab0, k0 = ndimage.label((om == HAIR) & zone, structure=S8)
    if k0:
        main0 = lab0 == (1 + int(np.argmax(ndimage.sum(np.ones(om.shape), lab0, range(1, k0 + 1)))))
        labp, _ = ndimage.label(np.isin(om, (HAIR, EYE, BOOTS)) & zone, structure=S8); pre = np.isin(labp, list(set(np.unique(labp[main0])) - {0}))
        for _ in range(3):
            lab, k = ndimage.label((nm == HAIR) & zone, structure=S8); ids = set(np.unique(lab[main0])) - {0}; mass = np.isin(lab, list(ids))
            loose = hit & (nm == HAIR) & ~mass
            # hair the painting joined to the head only through an eye that is now gone (a shadow under a chin, filed as hair)
            # is no longer the head's hair, and becomes the skin it sits in
            orphan = (om == HAIR) & (nm == HAIR) & pre & ~mass
            if orphan.any(): nm[orphan] = SKIN; hit |= orphan
            if loose.any():
                if marks: nm[loose] = SKIN
                else: nm[loose] = om[loose]; hit &= ~loose
            # dark paint now joined to the hair (a mouth or a brow filed as boot black) goes with the face it belonged to
            dk = zone & (nm == BOOTS); labd, kd = ndimage.label(dk, structure=S8); grown = ndimage.binary_dilation(mass, structure=S8); ch = False
            for q in range(1, kd + 1):
                comp = labd == q
                if comp.sum() <= cap and (comp & grown).any(): nm[comp] = want[comp]; hit |= comp; ch = True
            # and a small patch of anything else left shut inside the hair (the last of a face) is filled
            hh = (nm == HAIR) & zone; holes = ndimage.binary_fill_holes(hh) & ~hh & solid; labh, kh = ndimage.label(holes)
            for q in range(1, kh + 1):
                comp = labh == q
                if comp.sum() <= cap: nm[comp] = HAIR; hit |= comp; ch = True
            # the same, counting hair beyond the head's reach (long hair hanging past it), for a patch that the change itself
            # shut in: found by the hair audit at size 12 (walk 3, hairstyle 2, NW), where the last pixel of a chin was left
            # with new hair above it and the painting's own hair on the other three sides
            ha = nm == HAIR; holes = ndimage.binary_fill_holes(ha) & ~ha & solid; labh, kh = ndimage.label(holes); grown = ndimage.binary_dilation(hit, structure=np.array([[0,1,0],[1,1,1],[0,1,0]], bool))
            for q in range(1, kh + 1):
                comp = labh == q
                if comp.sum() <= cap and (comp & grown).any() and (comp & zone).any(): nm[comp] = HAIR; hit |= comp; ch = True
            if not ch and not loose.any(): break
    else:
        nm[hit & (nm == HAIR)] = SKIN if marks else om[hit & (nm == HAIR)]
    hit &= nm != om
    info = { 'back': True, 'px': int(hit.sum()), 'eye': int((zone & (om == EYE)).sum()) }
    if not hit.any(): return None, info
    ot = tones(ov); rt = tones(ref); to_hair = hit & (nm == HAIR); to_skin = hit & (nm == SKIN); new = ov.copy()
    if to_hair.any():
        # the new hair is shaded as the generated figure shades the back of this head, moved up or down a whole tone so that
        # the head keeps the lightness the painting's hair had (the library's hair is all on one level, and stays there)
        rh = rm == HAIR; _, (hy, hx) = ndimage.distance_transform_edt(~rh, return_indices=True); base = rt[hy, hx]
        ph = zone & (om == HAIR); target = float(ot[ph].mean()) if ph.sum() >= 6 else 1.6; best = None
        for dlt in (0, 1, -1, 2, -2):
            t = np.clip(base + dlt, 0, 4); mean = (ot[ph].sum() + t[to_hair].sum())/(ph.sum() + to_hair.sum()); sc = abs(mean - target) + (0 if 1.1 < mean <= 2.1 else 10)
            if best is None or sc < best[0] - 1e-9: best = (sc, t)
        new[to_hair, 0] = HAIR*16 + 8; new[to_hair, 1] = (best[1][to_hair]*40 + 20).astype(np.uint8)
    if to_skin.any():
        ps = (om == SKIN) & ~hit; ts = int(np.median(ot[ps])) if ps.any() else 2; new[to_skin, 0] = SKIN*16 + 8; new[to_skin, 1] = ts*40 + 20
    info['to_skin'] = int(to_skin.sum()); stays = ((om == SKIN) | (om == EYE)) & ~hit; info['touches_skin_that_stays'] = int((ndimage.binary_dilation(hit, structure=S8) & stays).sum())
    return new, info
def colour(c, kit):
    m = mats(c); t = tones(c); out = np.zeros(c.shape[:2] + (4,), np.uint8)
    def tone(base, k, K=5):
        u = k/(K - 1); f = -0.42 + u*0.70; return tuple(max(0, min(255, round(x + (255 - x)*f if f > 0 else x*(1 + f)))) for x in base)
    for mi, name in enumerate(['SKIN', 'HAIR', 'SHIRT', 'TRIM', 'SHORTS', 'SOCKS', 'BOOTS', 'GLOVE', 'EYE', 'CARD', 'LINE']):
        for k in range(5):
            z = (m == mi) & (np.minimum(t, 4) == k)
            if z.any(): out[z] = ((20, 22, 28) if name in ('LINE', 'EYE', 'BOOTS') else tone(kit.get(name, (128, 128, 128)), k)) + (255,)
    return out
KIT = { 'SKIN': (224, 172, 105), 'HAIR': (196, 150, 60), 'SHIRT': (200, 16, 46), 'TRIM': (255, 255, 255), 'SHORTS': (255, 255, 255), 'SOCKS': (200, 16, 46), 'GLOVE': (240, 240, 240), 'CARD': (240, 200, 40) }   # fair hair, so a face and hair are easy to tell apart
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--out', required=True); ap.add_argument('--examples', type=int, default=40); a = ap.parse_args()
    R = os.path.join(a.root, 'assets', 'matchday', 'isometric'); os.makedirs(a.out, exist_ok=True); rep = { 'sizes': {}, 'cells': [] }; ex = []
    # which pictures show a face on a head turned away: decided once, at size 24, for the three sizes (they are one painting)
    face = {}; man = json.load(open(os.path.join(R, 'E', 'players-24.json'))); dirs = man['dirs']
    for kind, refp, ovp, rows in (('outfield', os.path.join(R, 'E', 'players-24.png'), os.path.join(R, 'E', 'overrides-24.png'), man['rows']),
                                  ('keeper', os.path.join(R, 'B', 'keepers-24.png'), os.path.join(R, 'E', 'overrides-keepers-24.png'), man['keepers']['rows'])):
        ref = np.array(Image.open(refp).convert('RGBA')); ov = np.array(Image.open(ovp).convert('RGBA')); y0 = { (r[0], r[1]): r[3] for r in rows if r[2] == 0 }
        for pose, frame, hair, y, cw, ch, feet in rows:
            for i, d in enumerate(dirs):
                yy = y0.get((pose, frame), y); face[(kind, pose, frame, hair, d)] = shows_face(ref[y:y + ch, i*cw:(i + 1)*cw], ov[y:y + ch, i*cw:(i + 1)*cw], 24, ref[yy:yy + ch, i*cw:(i + 1)*cw], False)
    for spr in (24, 16, 12):
        man = json.load(open(os.path.join(R, 'E', f'players-{spr}.json'))); dirs = man['dirs']; thr = { 24: 6, 16: 3, 12: 2 }[spr]
        tally = collections.defaultdict(lambda: collections.Counter())
        for kind, refp, ovp, rows in (('outfield', os.path.join(R, 'E', f'players-{spr}.png'), os.path.join(R, 'E', f'overrides-{spr}.png'), man['rows']),
                                      ('keeper', os.path.join(R, 'B', f'keepers-{spr}.png'), os.path.join(R, 'E', f'overrides-keepers-{spr}.png'), man['keepers']['rows'])):
            ref = np.array(Image.open(refp).convert('RGBA')); ov = np.array(Image.open(ovp).convert('RGBA')); out = ov.copy(); before_alpha = ov[..., 3].copy()
            y0 = { (r[0], r[1]): r[3] for r in rows if r[2] == 0 }
            for pose, frame, hair, y, cw, ch, feet in rows:
                who = 'keeper' if kind == 'keeper' else f'hair {hair}'
                for i, d in enumerate(dirs):
                    rc = ref[y:y + ch, i*cw:(i + 1)*cw]; oc = ov[y:y + ch, i*cw:(i + 1)*cw]; yy = y0.get((pose, frame), y); f = face.get((kind, pose, frame, hair, d))
                    if not (oc[..., 3] > 0).any(): continue
                    tally[who]['painted'] += 1
                    if f is None: continue
                    tally[who]['turned away'] += 1
                    if not f: tally[who]['the back of a head already, left alone'] += 1; continue
                    tally[who]['a face painted'] += 1; new, info = guard_cell(rc, oc, spr, ref[yy:yy + ch, i*cw:(i + 1)*cw])
                    if info is None or not info['back']: tally[who]['a face painted, not reached at this size'] += 1; continue
                    if new is None: tally[who]['a face painted, nothing found to change at this size'] += 1; continue
                    out[y:y + ch, i*cw:(i + 1)*cw] = new; big = info['px'] >= thr
                    tally[who]['corrected' if big else 'a pixel or two tidied'] += 1; tally[who]['pixels changed'] += info['px']
                    if info['touches_skin_that_stays']: tally[who]['changed beside skin that stays'] += 1
                    rep['cells'].append([spr, who, pose, frame, d, info['px'], info['eye'], info['touches_skin_that_stays']])
                    if spr == 24: ex.append((info['px'], info['touches_skin_that_stays'], who, pose, frame, d, rc.copy(), oc.copy(), new.copy(), info['eye']))
            assert np.array_equal(out[..., 3], before_alpha)      # no pixel added or removed: every outline is the same
            Image.fromarray(out).save(os.path.join(a.out, os.path.basename(ovp)))
        rep['sizes'][spr] = { k: dict(v) for k, v in tally.items() }
        tot = collections.Counter()
        for v in tally.values(): tot.update(v)
        rep['sizes'][spr]['all'] = dict(tot); print(spr, dict(tot)); [print('   ', k, dict(v)) for k, v in sorted(tally.items())]
    def sheet(items, path, title):
        if not items: return
        z = 4; cw, ch = items[0][6].shape[1], items[0][6].shape[0]; per = 6; rows_n = (len(items) + per - 1)//per; W = per*(3*cw*z + 22) + 10; H = 30 + rows_n*(ch*z + 22)
        sh = Image.new('RGB', (W, H), (24, 24, 24)); d = ImageDraw.Draw(sh); d.text((8, 8), title, fill=(255, 255, 255))
        for n, (px, ts, who, pose, frame, dr, rc, oc, new, eye) in enumerate(items):
            x = 10 + (n % per)*(3*cw*z + 22); y = 30 + (n//per)*(ch*z + 22); d.text((x, y), f'{who} {pose}:{frame} {dr}  {px} px', fill=(200, 200, 200))
            for j, c in enumerate((rc, oc, new)):
                tile = Image.new('RGB', (cw, ch), (58, 122, 60)); im = Image.fromarray(colour(c, KIT)); tile.paste(im, (0, 0), im); sh.paste(tile.resize((cw*z, ch*z), Image.NEAREST), (x + j*cw*z, y + 14))
        sh.save(path)
    ex.sort(key=lambda e: -e[0]); step = max(1, len(ex)//a.examples)
    sheet(ex[::step][:a.examples], os.path.join(a.out, 'before-after.png'), 'The head guard on the existing pictures, a spread from the most changed to the least. Each: generated figure, painting today, painting with the guard. Fair hair, so face and hair are easy to tell apart.')
    risk = sorted([e for e in ex if e[1]], key=lambda e: -e[1])[:a.examples]
    sheet(risk, os.path.join(a.out, 'beside-skin.png'), 'Pictures where what the guard changed touches skin that stays (a neck, an ear, an arm): the ones to judge by eye. Each: generated, today, guarded.')
    noeye = sorted([e for e in ex if not e[9] and e[0] >= 6], key=lambda e: -e[0])[:a.examples]
    sheet(noeye, os.path.join(a.out, 'no-eyes.png'), 'Pictures changed where no eyes were painted: a back of a head already, or a face without marks. The ones where the guard could be changing an ear, a neck or a hand. Each: generated, today, guarded.')
    json.dump(rep, open(os.path.join(a.out, 'report.json'), 'w'), indent=0)
if __name__ == '__main__': main()
