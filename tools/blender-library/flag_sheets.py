#!/usr/bin/env python3
"""
The Blender library: the linesman's flag pictures made again (Stage Q, the artwork review, 15 December 2026).

  python3 tools/blender-library/flag_sheets.py --base <render folder[,folder]> --r24 <render folder[,folder]> --r16 <...> --r12 <...>
                                               --out <folder> [--sheets assets/matchday/isometric/D] [--archive <folder>] [--report out.json]
                                               [--reference]

John, 15 December 2026: "Do the linesman's flag now, with the sample first... Once I've chosen the pole, replace the 35 rows,
archive the originals, and rerun the flag audit and regression. The aim is a visible pole and complete cloth at every size,
with the raised flag keeping the look we already approved."

What was wrong with the 35 rows. The pole, 2.6 cm across, is under half a pixel at the two smaller sizes and often leaves no
pixel (tools/qb4-flag-audit.py). Four of the seven poses were rendered in a narrow cell (a metre either side of the man),
which cut the far edge of the cloth straight in four headings. And, found while making the sample, the pole was never turned
to run from his hand to its tip: it stood upright in every picture (officials_figure.py, SM91_FLAG_AIM, says how).

What this does. tools/blender-library/render-flag.sh renders the same 35 rows again, every one in a wide cell, with a pole of
the radius asked for, upright as it was or aimed from his hand. The three sizes are made from one render by the locked
conversion, so each size is given the render whose pole suits it (--r24, --r16, --r12). --base is the same 35 rows rendered
in the same wide cells with the flag exactly as it was at Stage D (radius 0.013, upright): the yardstick. A render made again
in a wider cell is not the same picture as the one in the game, even with nothing changed: the renderer's sampling follows the
place of each point in the image, and about one point in twenty of the man comes out a shade different. Two renders in the
same cells differ only where the flag differs. So each new picture is put together from the picture it replaces and the new
render, on the same feet point, by one rule:

  1. beyond the old picture's cell (which cut the cloth)                    the new render
  2. inside it, where the new render is the base render to the pixel         the old picture, untouched
     (the change to the flag touched nothing there)
  3. inside it, where the two renders differ (the new pole, the place       the new render
     the old pole stood, its shadow), or the old picture shows its pole

and the one dark pixel that the converter draws round every silhouette is drawn round the result by the converter's own
function, so it follows the new pole and the completed cloth and is as it was everywhere else.

So the man, and all of the cloth that was already there, are the pixels John approved wherever the change to the flag did not
reach. Every picture is checked: inside the old cell a point of the figure differs from the picture replaced only where the
two renders differ or the old pole was; the outline only beside such a point; and no point of the old picture is left
standing alone where neither render has anything (a scrap of the old pole).

Every other picture in the sheets is kept pixel for pixel and checked, as add_sheets.py checks an addition. --out is where
the new sheets are written: a scratch folder for a sample, the game's own folder for the replacement. --archive writes the
35 rows as they were, unchanged, to sheets of their own (they cannot join assets/matchday/archive/D, which holds poses the
game no longer has: these keep their names). --reference, with the game's own folder and an archive, records the new sheets
and the archive in tools/reference/blender-library-sheets.json, as add_sheets.py and retire_sheets.py do, so that
test-blender-library.js holds them. Nothing is rendered here.

The replacement (John, 15 December 2026, 11:41: "Please go ahead with the 6.3 cm pole at all three sizes, pointing from the
linesman's hand to the tip as designed... Please replace the 35 rows, archive the originals"): the renders of
SM91_FLAG_AIM=1 render-flag.sh <dir> 0.0313, the base of render-flag.sh <dir> 0.013, and
  flag_sheets.py --base <base> --r24 <r> --r16 <r> --r12 <r> --out assets/matchday/isometric/D
                 --archive assets/matchday/archive/D-flag --report tools/reference/flag-replacement.json --reference
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'tools', 'visual-rnd', 'stage-r')); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import blender_sheet_r as BS
import iso_pack
import build_sheets as BUILD
import add_sheets as ADD
MAT = { n: i for i, n in enumerate(BS.MATS) }; POLE, CLOTH = MAT['GLOVE'], MAT['CARD']
FRAMES = os.path.join(HERE, 'frames-officials-flag.json')
pose_of = lambda key: key.split('|')[0]

def find(dirs, stem):
    for d in dirs:
        if os.path.exists(os.path.join(d, stem + '.json')): return d
    raise SystemExit(f'{stem} is in none of {dirs}')

def put(im, fx, fy, box):
    """a picture on a canvas of its own, its feet point at the canvas's"""
    W, H, cx, cy = box; out = np.zeros((H, W, 4), np.uint8); h, w = im.shape[:2]; x0, y0 = cx - fx, cy - fy
    assert x0 >= 0 and y0 >= 0 and x0 + w <= W and y0 + h <= H, 'a picture is larger than the canvas it is compared on'
    out[y0:y0 + h, x0:x0 + w] = im; return out

def parts(im):
    """a picture from a sheet as the converter had it before its outline: material (-1 where there is none), tone, pattern"""
    on = im[..., 3] > 0; mat = np.where(on, (im[..., 0] >> 4).astype(np.int32), -1); tone = np.where(on, np.rint((im[..., 1].astype(np.int32) - 20)/40).astype(np.int32), 0)
    pat = np.where(on & (mat == MAT['SHIRT']), im[..., 2].astype(np.int32) - 128, 0); ring = mat == MAT['LINE']
    return np.where(ring, -1, mat), np.where(ring, 0, tone), pat

def merge(old, of, new, nf, base, bf):
    """the rule above; returns the picture (trimmed to what it holds), its feet point, and what changed.
    The converter draws one dark pixel round the silhouette after everything else (iso_paint.outline). So the rule is applied
    to the pictures without their outlines, and the outline is drawn again by the converter's own function: where the
    silhouette is as it was, the outline is as it was."""
    W = max(old.shape[1], new.shape[1], base.shape[1])*4; H = max(old.shape[0], new.shape[0], base.shape[0])*4; box = (W, H, W//2, H//2)
    A = put(old, of[0], of[1], box); B = put(new, nf[0], nf[1], box); U = put(base, bf[0], bf[1], box); cx = box[2]
    am, at, ap = parts(A); bm, bt, bp = parts(B); um, ut, up = parts(U); flag = lambda m: (m == POLE) | (m == CLOTH); man = lambda m: (m >= 0) & ~flag(m)
    oy0, ox0 = box[3] - of[1], cx - of[0]; cell = (slice(oy0, oy0 + old.shape[0]), slice(ox0, ox0 + old.shape[1])); inside = np.zeros((H, W), bool); inside[cell] = True      # where the old picture's cell lies on the canvas: the cell it was rendered in, converted (48 or 96 pixels wide at the largest size)
    assert np.array_equal(BS.template(*BS.outline(am, at), ap)[cell], A[cell]), 'the old picture is not its own silhouette with the converter\'s outline'   # (beyond its cell the outline was cut with the cloth: 69 pictures a size)
    moved = (bm != um) | ((bm >= 0) & ((bt != ut) | (bp != up)))            # where the new render is not the base render: what the change to the flag touched
    takeNew = ~inside | moved | (am == POLE)
    om = np.where(takeNew, bm, am); ot = np.where(takeNew, bt, at); op = np.where(takeNew, bp, ap); core = (om != am) | ((om >= 0) & ((ot != at) | (op != ap)))
    out = BS.template(*BS.outline(om, ot), op); changed = (out != A).any(axis=-1)
    near = np.zeros_like(core); nb = lambda a: np.stack([np.roll(np.roll(a, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)]).any(axis=0)
    near = nb(core)
    # a point of the old picture that neither render has (the renderer's sampling at an edge of the man or of the cloth) is kept with
    # the rest of the old picture. One left where nothing that the new render also has touches it would be a scrap standing alone
    # (a bit of the old pole where the pole no longer is): there must be none
    lone = (om >= 0) & ~takeNew & (bm < 0); stray = lone & ~nb((om >= 0) & (bm >= 0))
    if os.environ.get('FLAG_DEBUG') and stray.any(): print('   stray', [(int(y - oy0), int(x - ox0), BS.MATS[am[y, x]], [BS.MATS[om[y + dy, x + dx]] if om[y + dy, x + dx] >= 0 else '.' for dy in (-1, 0, 1) for dx in (-1, 0, 1)]) for y, x in zip(*np.nonzero(stray))])
    said = { 'pole': int((om == POLE).sum()), 'poleWas': int((am == POLE).sum()), 'cloth': int((om == CLOTH).sum()), 'clothWas': int((am == CLOTH).sum()),
             'changed': int(changed.sum()), 'beyond': int((core & ~inside).sum()), 'moved': int((moved & inside).sum()),
             # inside the old cell a point of the figure changes only where the two renders differ or the old pole was; and the outline only
             # beside such a point, or just outside the old cell, where the cell had cut the outline itself
             'unexplained': int((core & inside & ~moved & (am != POLE)).sum()) + int((changed & ~near & inside).sum()), 'edgeOutline': int((changed & ~near & ~inside).sum()), 'lone': int(lone.sum()), 'stray': int(stray.sum()),
             # beyond the old cell there is the flag (cloth or pole), and in two pictures at the largest size one pixel of the hand that holds it
             'beyondMan': int((~inside & man(om)).sum()),
             # how far the base render's flag is the old picture's flag (it should be the same flag), and its man the old man (the same but for the renderer's sampling)
             'baseFlagOff': int((inside & (flag(am) != flag(um))).sum()), 'silhouette': int((inside & ((am >= 0) != (um >= 0)) & ~flag(am) & ~flag(um)).sum()), 'manPoints': int((inside & man(am)).sum()),
             # what of the man himself changed: points of his now under the new pole, points the old pole no longer covers, and points whose shade the new render changed (the pole's shadow)
             'manCovered': int((inside & man(am) & (om == POLE)).sum()), 'manUncovered': int((inside & flag(am) & man(om)).sum()), 'manShade': int((inside & man(am) & man(om) & core).sum()), 'manGone': int((inside & man(am) & (om < 0)).sum()),
             'clothLost': int(((am == CLOTH) & (om != CLOTH) & (om != POLE)).sum()) }
    ys, xx = np.nonzero(out[..., 3] > 0); x0, x1, y0, y1 = xx.min(), xx.max() + 1, ys.min(), ys.max() + 1
    return out[y0:y1, x0:x1].copy(), (int(cx - x0), int(box[3] - y0)), said

def write(folder, spr, cells, meta):
    sh, rows, width, height, px = ADD.pack(cells)
    at = { r[0]: r for r in rows }
    for k, dirs in cells.items():
        _, y0, cw, ch, up, x0 = at[k]
        for c, d in enumerate(BUILD.DIRS):
            im, (fx, fy) = dirs[d]; x = x0 + c*cw + cw//2 - fx; yy = y0 + up - fy; assert np.array_equal(sh[yy:yy + im.shape[0], x:x + im.shape[1]], im), f'{folder}: {k} {d} changed in packing'
    os.makedirs(folder, exist_ok=True); png = os.path.join(folder, f'blender-{spr}.png'); Image.fromarray(sh).save(png); said = iso_pack.pack(png); assert 'FAILED' not in said and 'more than' not in said, said
    back = np.array(Image.open(png).convert('RGBA')); assert np.array_equal(back, sh), 'the packed sheet does not read back as it was written'
    out = dict(meta); out['rows'] = rows; json.dump(out, open(os.path.join(folder, f'blender-{spr}.json'), 'w'), separators=(',', ':'))
    return { 'rows': len(rows), 'pictures': len(rows)*len(BUILD.DIRS), 'sheet': [int(width), int(height)], 'pngBytes': os.path.getsize(png), 'figurePixels': px, 'sha256': hashlib.sha256(open(png, 'rb').read()).hexdigest() }

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--r24', required=True); ap.add_argument('--r16', required=True); ap.add_argument('--r12', required=True); ap.add_argument('--out', required=True); ap.add_argument('--base', required=True, help='the 35 rows in the same wide cells with the flag as it was at Stage D (radius 0.013, upright)')
    ap.add_argument('--sheets', default=os.path.join(ROOT, 'assets/matchday/isometric/D')); ap.add_argument('--archive', default=''); ap.add_argument('--report', default='')
    ap.add_argument('--plain', action='store_true', help='for comparison only: the new render as it is, without the rule that keeps the man (never for the game)'); ap.add_argument('--reference', action='store_true', help='also record the new sheets and the archive in tools/reference/blender-library-sheets.json (the game\'s own folder only)')
    a = ap.parse_args(); refs = { 24: a.r24.split(','), 16: a.r16.split(','), 12: a.r12.split(',') }; base = a.base.split(',')
    groups = json.load(open(FRAMES))['groups']; report = { 'lock': BUILD.lock_id(), 'renders': { str(k): v for k, v in refs.items() }, 'base': base, 'sizes': {} }
    own = os.path.abspath(a.out) == os.path.abspath(a.sheets)
    if own and not a.archive: raise SystemExit('replacing the game\'s own sheets wants --archive: the pictures replaced are kept')
    if a.reference and (not own or a.plain or os.path.abspath(a.sheets) != os.path.join(ROOT, 'assets/matchday/isometric/D')): raise SystemExit('--reference is for the replacement in the game\'s own sheets')
    for spr in (24, 16, 12):
        meta, cells = ADD.read_sheet(a.sheets, spr); assert meta['lock'] == report['lock'], f"the size {spr} sheet was made under the lock {meta['lock']}, the lock now is {report['lock']}"
        before = { k: { d: (im.copy(), f) for d, (im, f) in v.items() } for k, v in cells.items() }
        flags = sorted(k for k in cells if pose_of(k).startswith('flag')); done = set(); KEYS = ('pole', 'poleWas', 'cloth', 'clothWas', 'changed', 'beyond', 'moved', 'unexplained', 'edgeOutline', 'lone', 'stray', 'beyondMan', 'baseFlagOff', 'silhouette', 'manPoints', 'manCovered', 'manUncovered', 'manShade', 'manGone', 'clothLost'); tot = dict({ k: 0 for k in KEYS }, pictures=0, nopole=0, nopoleWas=0, clothGrew=0, same=0)
        for g in groups:
            got, _ = BS.convert_blender(find(refs[spr], g['stem']), g['stem'], spr); ubase, _ = BS.convert_blender(find(base, g['stem']), g['stem'], spr)
            for (pose, frame, d), (tmat, ttone, tpat, feet) in got.items():
                key = f'{pose}|{frame}|0'; assert key in before, f'{key} is not in the sheet: this tool only replaces the flag pictures that are there'
                new = BS.template(tmat, ttone, tpat); nf = (int(round(feet[0])), int(round(feet[1]))); old, of = before[key][d]
                if a.plain: ys, xx = np.nonzero(new[..., 3] > 0); pic, f, said = new[ys.min():ys.max() + 1, xx.min():xx.max() + 1].copy(), (int(nf[0] - xx.min()), int(nf[1] - ys.min())), None
                else:
                    um, ut, upat, ufeet = ubase[(pose, frame, d)]
                    if os.environ.get('FLAG_DEBUG'): print(key, d)
                    pic, f, said = merge(old, of, new, nf, BS.template(um, ut, upat), (int(round(ufeet[0])), int(round(ufeet[1]))))
                    for k in KEYS: tot[k] += said[k]
                    tot['same'] += int(said['changed'] == 0)
                    tot['nopole'] += int(said['pole'] == 0); tot['nopoleWas'] += int(said['poleWas'] == 0); tot['clothGrew'] += int(said['cloth'] > said['clothWas'])
                cells[key][d] = (pic, f); done.add((key, d)); tot['pictures'] += 1
        assert done == set((k, d) for k in flags for d in BUILD.DIRS), 'not every flag picture was made again'
        if not a.plain: assert tot['unexplained'] == 0 and tot['beyondMan'] <= 4 and tot['stray'] == 0, f'size {spr}: a pixel changed that the rule does not account for, or a scrap was left: {tot}'
        res = write(a.out, spr, cells, meta)
        # every picture that is not a flag picture is there, the same to the pixel, on the same feet line
        back_meta, back = ADD.read_sheet(a.out, spr); kept = 0
        for k, dirs in before.items():
            if k in flags: continue
            for d in BUILD.DIRS:
                im, f = dirs[d]; im2, f2 = back[k][d]
                def trim(im, f):
                    ys, xx = np.nonzero(im[..., 3] > 0)
                    if not len(ys): return im[:0, :0], f
                    return im[ys.min():ys.max() + 1, xx.min():xx.max() + 1], (f[0] - xx.min(), f[1] - ys.min())
                t1, g1 = trim(im, f); t2, g2 = trim(im2, f2); assert np.array_equal(t1, t2) and tuple(g1) == tuple(g2), f'{k} {d} changed'; kept += 1
        report['sizes'][spr] = dict(res, replaced=tot['pictures'], kept=kept, flag=tot)
        print(spr, { k: v for k, v in res.items() if k != 'sha256' }, '| replaced', tot['pictures'], 'kept', kept, '|', tot)
        if a.archive:
            old = { k: before[k] for k in flags }; counts = {}
            for k in old: counts[pose_of(k)] = max(counts.get(pose_of(k), 0), int(k.split('|')[1]) + 1)
            report.setdefault('archive', {})[spr] = write(a.archive, spr, old, { 'what': "The linesman's flag pictures as they were from Stage D (9 and 10 December 2026) and the closeout of Stage Q, Q-b1 (13 December 2026) until the artwork review of 15 December 2026, pixel for pixel: the 35 rows that tools/blender-library/flag_sheets.py replaced. Not part of any build.",
                'model': meta['model'], 'lock': meta['lock'], 'tones': meta['tones'], 'dirs': meta['dirs'], 'poses': counts, 'officials': sorted(counts) })
    if a.report: json.dump(report, open(a.report, 'w'), indent=1)
    if a.reference:
        ref = os.path.join(ROOT, 'tools/reference/blender-library-sheets.json'); was = json.load(open(ref)); assert was['lock'] == report['lock']
        sizes = { str(k): dict(was['sizes'][str(k)], **{ q: v[q] for q in ('rows', 'pictures', 'sheet', 'pngBytes', 'figurePixels', 'sha256') }, flagReplaced=v['replaced']) for k, v in report['sizes'].items() }
        json.dump(dict(was, sizes=sizes, flagArchive={ str(k): dict(v) for k, v in report['archive'].items() },
                       stageQFlag="Stage Q, the artwork review (15 December 2026): the linesman's 35 flag rows (flagidle, flagup, flagpoint, flagside, flagwave, flagjog, flagqrun) made again by tools/blender-library/flag_sheets.py with a pole 6.3 cm across running from his hand to its tip and the cloth whole; the man kept from the pictures replaced wherever the change to the flag did not reach; every other picture kept pixel for pixel; the 35 rows as they were kept unchanged in " + os.path.relpath(os.path.abspath(a.archive), ROOT) + " ('flagArchive')"), open(ref, 'w'), indent=1)
if __name__ == '__main__': main()
