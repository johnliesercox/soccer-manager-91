#!/usr/bin/env python3
"""
Stage R, round 4: Blender renders straight to the game's sheet cells. Nothing painted, nothing guessed from colours.

  from blender_sheet_r import convert_blender
  cells, meta = convert_blender(refdir, stem, spr)      # {(pose, frame, dir): (material, tone, pattern, (feet x, feet y))}

The references are what tools/visual-rnd/blender_figure.py --model d writes for a grid: the colour render, the material
map (exact, one code a pixel), the pattern pass and the layout. For each cell, at `spr` pixels a metre:

  material   a pixel is the material that covers most of it in the material map (clear if under half is covered). The
             eyes take no part in this: see below.
  tone       how light the render is beside the material's flat colour, in the converter's own five steps
             (tools/iso_paint.py, TONE_EDGES), averaged over the winning material's part of the pixel. One gain for
             the whole figure, fixed here and not fitted cell by cell, so a frame cannot come out lighter than the next.
  eyes       each eye that the material map shows (at least two fifths of it in view) becomes exactly one pixel, where
             its middle falls. A face is therefore present whenever the head faces the camera, never when it does not,
             and an eye cannot come and go between frames through rounding.
  pattern    the pattern pass read at the middle of each shirt pixel (the nearest shirt point where the middle is not
             shirt), which is how the generator samples its own layer: value 0 to 7, bit 1 stripes, 2 hoops, 4 quarters.
  creases    where one part of the body stands in front of another by 0.1 m or more (an arm across the chest, one leg
             before the other), the part behind is drawn two tones darker along the step: the line a painter puts there.
  outline    the game's own: one dark pixel round the silhouette.

`sheet()` packs a set of cells into one sheet in the template colours (R = material*16+8, G = tone*40+20, B = 128 + the
pattern value on a shirt pixel) with every figure standing on the same point of its cell.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..'))
from iso_paint import MATS, MAT, CLASSES, TONES, TONE_EDGES, lum, outline
GAIN = 1.0            # the render's lightness beside the flat colour; GAINS, a material's own, fitted once to the library's tones
GAINS = { 'SKIN': 1.575, 'HAIR': 0.781, 'SHIRT': 1.169, 'TRIM': 1.66, 'SHORTS': 1.388, 'SOCKS': 1.473, 'BOOTS': 0.482, 'GLOVE': 1.66, 'CARD': 1.388 }   # model d under --sun 4.4 --sky 0.3, fitted by fit_gains to the library's mean tones (3 December 2026)
CREASE_M, CREASE_SHARE, CREASE_TONES = 0.1, 0.3, 2
EYE_FULL = 0.034*0.034*3.14159          # an eye's disc, square metres, face on
PATTERN_SCALE = 36
def load(refdir, stem):
    meta = json.load(open(os.path.join(refdir, stem + '.json')))
    col = np.array(Image.open(os.path.join(refdir, stem + '-colour.png')).convert('RGB')); m = np.array(Image.open(os.path.join(refdir, stem + '-mat.png')).convert('RGBA'))
    mat = np.where(m[..., 3] > 0, (m[..., 0] >> 4).astype(np.int32), -1)
    dep = np.array(Image.open(os.path.join(refdir, stem + '-depth.png')).convert('L')).astype(np.float32)
    pp = os.path.join(refdir, stem + '-pat.png'); pat = np.rint(np.array(Image.open(pp).convert('L'))/PATTERN_SCALE).astype(np.int32) if os.path.exists(pp) else np.zeros(mat.shape, np.int32)
    return meta, col, mat, pat, dep
def box(a, tw, th): return np.array(Image.fromarray(a.astype(np.float32)).resize((tw, th), Image.BOX))
def convert_blender(refdir, stem, spr, gain=None):
    meta, col, mat, pat, dep = load(refdir, stem); kit = meta['kit']; k = spr/meta['refspr']; use_fitted = gain is None; gain = GAIN if gain is None else gain; out = {}
    flat = np.ones(len(MATS));
    for name, c in kit.items(): flat[MAT[name]] = max(1e-3, lum(np.array(c, np.float64)))
    L = lum(col.astype(np.float64)); eye = mat == MAT['EYE']; body = np.where(eye, MAT['SKIN'], mat)
    gains = np.full(len(MATS), gain)
    for name, g in (GAINS if use_fitted else {}).items(): gains[MAT[name]] = g
    bi = np.clip(body, 0, len(MATS) - 1); tone = np.digitize(gains[bi]*L/flat[bi], TONE_EDGES)
    for cell in meta['cells']:
        x0, y0, w, h = cell['x'], cell['y'], cell['w'], cell['h']; cm = body[y0:y0 + h, x0:x0 + w]; ct = tone[y0:y0 + h, x0:x0 + w]; ce = eye[y0:y0 + h, x0:x0 + w]; cp = pat[y0:y0 + h, x0:x0 + w]
        tw, th = max(1, int(round(w*k))), max(1, int(round(h*k))); cov = box(cm >= 0, tw, th); best = np.full((th, tw), -1, np.int32); bestc = np.zeros((th, tw), np.float32); btone = np.full((th, tw), 2.0, np.float32)
        for name in CLASSES:
            on = (cm == MAT[name]);
            if not on.any(): continue
            c = box(on, tw, th); lit = on & ~ce; cl = box(lit, tw, th); ts = box(np.where(lit, ct, 0), tw, th); better = c > bestc
            bestc = np.where(better, c, bestc); best = np.where(better, MAT[name], best); btone = np.where(better, np.where(cl > 0, ts/np.maximum(cl, 1e-6), 2.0), btone)
        tmat = np.where(cov >= 0.5, best, -1); ttone = np.clip(np.rint(btone), 0, TONES - 1).astype(np.int32)
        # creases: a step in depth between two neighbouring points of the figure; the point behind is marked
        zs = cell.get('zspan', 0)
        if zs:
            cd = dep[y0:y0 + h, x0:x0 + w]; on = cm >= 0; far = np.zeros(on.shape, bool); step = CREASE_M*195.0/zs     # nearer is brighter
            for ax in (0, 1):
                a_, b_ = (cd[1:], cd[:-1]) if ax == 0 else (cd[:, 1:], cd[:, :-1]); oa, ob = (on[1:], on[:-1]) if ax == 0 else (on[:, 1:], on[:, :-1]); d = a_ - b_; both = oa & ob
                if ax == 0: far[1:] |= both & (d < -step); far[:-1] |= both & (d > step)
                else: far[:, 1:] |= both & (d < -step); far[:, :-1] |= both & (d > step)
            far = ndimage.binary_dilation(far, iterations=max(1, int(round(0.012*meta['refspr'])))) & on
            dark = (box(far, tw, th) >= CREASE_SHARE) & (tmat >= 0); ttone = np.where(dark, np.maximum(0, ttone - CREASE_TONES), ttone)
        # the eyes: one pixel each, where its middle falls, if enough of it is in view and it lands on the head
        lab, n = ndimage.label(ce)
        for q in range(1, n + 1):
            comp = lab == q
            if comp.sum() < 0.4*EYE_FULL*meta['refspr']**2: continue
            cy, cx = ndimage.center_of_mass(comp); px, py = int(cx*k), int(cy*k)
            if 0 <= px < tw and 0 <= py < th and tmat[py, px] in (MAT['SKIN'], MAT['HAIR']): tmat[py, px] = MAT['EYE']; ttone[py, px] = 2
        # the pattern at each shirt pixel's middle
        tpat = np.zeros((th, tw), np.int32); shirt = cm == MAT['SHIRT']
        if shirt.any():
            _, (iy, ix) = ndimage.distance_transform_edt(~shirt, return_indices=True); ys, xs = np.where(tmat == MAT['SHIRT'])
            sy = np.clip(((ys + 0.5)/k).astype(int), 0, h - 1); sx = np.clip(((xs + 0.5)/k).astype(int), 0, w - 1); tpat[ys, xs] = cp[iy[sy, sx], ix[sy, sx]]
        tmat, ttone = outline(tmat, ttone)
        out[(cell['pose'], cell['frame'], cell['dir'])] = (tmat, ttone, tpat, (w/2*k, cell['feet']*k))
    return out, meta
def calibrate(refdir, stems):
    """the gain that puts the middle of the render's lightness, beside the flat colours, at 1.0: printed, then fixed in GAIN"""
    r = []
    for stem in stems:
        meta, col, mat, pat, dep = load(refdir, stem); L = lum(col.astype(np.float64))
        for name in ('SHIRT', 'SHORTS', 'SKIN', 'SOCKS'):
            on = mat == MAT[name]; r.append(L[on]/max(1e-3, lum(np.array(meta['kit'][name], np.float64))))
    r = np.concatenate(r); return float(1.0/np.median(r)), [float(np.quantile(r, q)) for q in (0.05, 0.25, 0.5, 0.75, 0.95)]
def template(tmat, ttone, tpat=None):
    h, w = tmat.shape; out = np.zeros((h, w, 4), np.uint8); on = tmat >= 0
    out[on, 0] = (tmat[on]*16 + 8).astype(np.uint8); out[on, 1] = (np.clip(ttone[on], 0, TONES - 1)*40 + 20).astype(np.uint8); out[on, 2] = 128; out[on, 3] = 255
    if tpat is not None: sh = on & (tmat == MAT['SHIRT']); out[sh, 2] = (128 + tpat[sh]).astype(np.uint8)
    return out
def sheet(cells, rows, dirs):
    """rows: [(pose, frame)], dirs across. Returns the sheet (template colours) and its index"""
    ims = { key: (template(m, t, p), (int(round(f[0])), int(round(f[1])))) for key, (m, t, p, f) in cells.items() }
    use = [(p, f, d) for p, f in rows for d in dirs]; half = max(max(ims[k][1][0], ims[k][0].shape[1] - ims[k][1][0]) for k in use); up = max(ims[k][1][1] for k in use); down = max(ims[k][0].shape[0] - ims[k][1][1] for k in use)
    cw, ch = 2*half, up + down; sh = np.zeros((ch*len(rows), cw*len(dirs), 4), np.uint8)
    for r, (p, f) in enumerate(rows):
        for c, d in enumerate(dirs):
            im, (fx, fy) = ims[(p, f, d)]; x = c*cw + half - fx; y = r*ch + up - fy; sh[y:y + im.shape[0], x:x + im.shape[1]] = im
    return sh, { 'cw': cw, 'ch': ch, 'feet': up, 'rows': [f'{p}|{f}' for p, f in rows], 'dirs': list(dirs) }
def colour(cell, kit, pattern=None):
    """a template cell in a kit's colours, for looking at: pattern None, 'stripes', 'hoops' or 'quarters'"""
    from match_size_r import colour as kit_colour
    on = cell[..., 3] > 0; m = np.where(on, (cell[..., 0] >> 4).astype(np.int32), -1); t = np.clip(np.rint((cell[..., 1].astype(np.int32) - 20)/40), 0, 4).astype(np.int32)
    bit = { 'stripes': 1, 'hoops': 2, 'quarters': 4 }.get(pattern, 0)
    if bit: m = np.where(on & (m == MAT['SHIRT']) & (((cell[..., 2].astype(np.int32) - 128) & bit) > 0), MAT['TRIM'], m)
    return kit_colour(m, t, kit)
def fit_gains(refdir, stems, targets):
    """a gain for each material so that its mean tone, over these references, is the library's (targets: material -> mean
    tone). Printed, then fixed in GAINS: fitted once for the figure and its lighting, never per frame."""
    acc = {}
    for stem in stems:
        meta, col, mat, pat, dep = load(refdir, stem); L = lum(col.astype(np.float64))
        for name in targets:
            on = mat == MAT[name]
            if on.any(): acc.setdefault(name, []).append(L[on]/max(1e-3, lum(np.array(meta['kit'][name], np.float64))))
    out = {}
    for name, parts in acc.items():
        r = np.concatenate(parts); lo, hi = 0.2, 6.0
        for _ in range(40):
            g = (lo + hi)/2; mean = np.digitize(g*r, TONE_EDGES).mean(); lo, hi = (g, hi) if mean < targets[name] else (lo, g)
        out[name] = round((lo + hi)/2, 3)
    return out
