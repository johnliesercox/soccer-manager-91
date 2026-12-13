#!/usr/bin/env python3
"""
Add pictures to the Blender library's sheets, keeping every picture already there pixel for pixel.

  python3 tools/blender-library/add_sheets.py --refs <the folder a render wrote> --frames <its frames file>
                                              [--out assets/matchday/isometric/D] [--report out.json] [--reference]
                                              [--players] [--only stem,stem]

build_sheets.py makes the sheets from the whole library's renders. This adds the grids of another frames file (Stage D:
the match officials, tools/blender-library/frames-officials.json) to the sheets as they are: each existing picture is
read back out of its sheet, the new grids are converted exactly as build_sheets.py converts every grid
(blender_sheet_r.convert_blender and template, unchanged), and all of them are packed again by build_sheets.py's own rule.
Before writing, it checks that every picture that was in the sheet is in the new one, pixel for pixel, with the same feet
line, so a picture can move on the sheet but never change.

The officials are drawn for the referee's figure only (the outfield figure, hairstyle 0): their poses are named in the
index's "officials" list, so that the game and test-blender-library.js know that they are not players' poses (a player's
pose is whole for three hairstyles, outfield and goalkeeper).
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'tools', 'visual-rnd', 'stage-r')); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import blender_sheet_r as BS
import iso_pack
import build_sheets as BUILD                                       # its order, headings, moves and lock: one source for them

def read_sheet(out, spr):
    meta = json.load(open(os.path.join(out, f'blender-{spr}.json')))
    sh = np.array(Image.open(os.path.join(out, f'blender-{spr}.png')).convert('RGBA'))
    cells = {}
    for k, y0, cw, ch, up, x0 in meta['rows']:
        cells[k] = { d: (sh[y0:y0 + ch, x0 + c*cw:x0 + (c + 1)*cw].copy(), (cw//2, up)) for c, d in enumerate(BUILD.DIRS) }
    return meta, cells

def pack(cells):
    # build_sheets.py's packing, as it is there: rows by the library's order, on shelves as wide as the widest row
    def rank(key):
        p = key.split('|'); gk = p[0] == 'gk'; pose, frame, hair = p[1:] if gk else p
        return (BUILD.ORDER.index(pose) if pose in BUILD.ORDER else len(BUILD.ORDER), pose, int(gk), int(hair), int(frame))
    keys = sorted(cells, key=rank); sized = []
    for k in keys:
        ims = cells[k]; half = max(max(fx, im.shape[1] - fx) for im, (fx, fy) in ims.values()); up = max(fy for im, (fx, fy) in ims.values()); down = max(im.shape[0] - fy for im, (fx, fy) in ims.values())
        sized.append((k, 2*half, up + down, up))
    width = max(cw for k, cw, ch, up in sized)*len(BUILD.DIRS)*BUILD.ACROSS; rows = []; y = 0; x = 0; shelf = 0   # (two of the widest row across: build_sheets.py ACROSS)
    for k, cw, ch, up in sized:
        if x and x + cw*len(BUILD.DIRS) > width: y += shelf; x = 0; shelf = 0
        rows.append([k, y, cw, ch, up, x]); x += cw*len(BUILD.DIRS); shelf = max(shelf, ch)
    y += shelf
    sh = np.zeros((y, width, 4), np.uint8); px = 0
    for k, y0, cw, ch, up, x0 in rows:
        for c, d in enumerate(BUILD.DIRS):
            im, (fx, fy) = cells[k][d]; x = x0 + c*cw + cw//2 - fx; yy = y0 + up - fy; assert not sh[yy:yy + im.shape[0], x:x + im.shape[1], 3].any(); sh[yy:yy + im.shape[0], x:x + im.shape[1]] = im; px += int((im[..., 3] > 0).sum())
    return sh, rows, width, y, px

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--refs', required=True); ap.add_argument('--frames', required=True); ap.add_argument('--out', default=os.path.join(ROOT, 'assets/matchday/isometric/D'))
    ap.add_argument('--report', default=''); ap.add_argument('--players', action='store_true', help='Stage D, D-b: the grids are players\' poses (every figure), not the officials\''); ap.add_argument('--reference', action='store_true', help='also write tools/reference/blender-library-sheets.json (the sheets as they now are)')
    ap.add_argument('--only', default='', help='only these groups of the frames file (stems, comma separated): a file that lists groups already in the sheets, such as frames-officials.json, can then be used to add the new ones')
    a = ap.parse_args()
    doc = json.load(open(a.frames)); groups = doc['groups']
    if a.only: want = a.only.split(','); groups = [g for g in groups if g['stem'] in want]; assert len(groups) == len(want), 'a group named with --only is not in the frames file'
    report = { 'lock': BUILD.lock_id(), 'added': [g['stem'] for g in groups], 'sizes': {} }
    for spr in (24, 16, 12):
        meta, cells = read_sheet(a.out, spr); before = { k: { d: (im.copy(), f) for d, (im, f) in v.items() } for k, v in cells.items() }
        assert meta['lock'] == report['lock'], f"the size {spr} sheet was made under the lock {meta['lock']}, the lock now is {report['lock']}"
        counts = dict(meta['poses']); officials = set(meta.get('officials', [])); added = 0
        for g in groups:
            got, _ = BS.convert_blender(a.refs, g['stem'], spr); hair = int(g.get('hair', 0)); gk = bool(g.get('gk'))
            for (pose, frame, d), (tmat, ttone, tpat, feet) in got.items():
                key = ('gk|' if gk else '') + f'{pose}|{frame}|{hair}'
                if key in before: raise SystemExit(f'{key} is already in the sheet: this tool only adds pictures')
                cells.setdefault(key, {})[d] = (BS.template(tmat, ttone, tpat), (int(round(feet[0])), int(round(feet[1])))); counts[pose] = max(counts.get(pose, 0), frame + 1); added += 1
                if not a.players: officials.add(pose)
        missing = [(k, d) for k in cells for d in BUILD.DIRS if d not in cells[k]]; assert not missing, missing[:6]
        sh, rows, width, height, px = pack(cells)
        # every picture that was there is there, the same to the pixel, standing on the same feet line
        at = { r[0]: r for r in rows }
        for k, dirs in before.items():
            _, y0, cw, ch, up, x0 = at[k]
            for c, d in enumerate(BUILD.DIRS):
                im, (fx, fy) = dirs[d]; x = x0 + c*cw + cw//2 - fx; yy = y0 + up - fy
                assert np.array_equal(sh[yy:yy + im.shape[0], x:x + im.shape[1]], im), f'{k} {d} changed'
        png = os.path.join(a.out, f'blender-{spr}.png'); Image.fromarray(sh).save(png); said = iso_pack.pack(png); assert 'FAILED' not in said and 'more than' not in said, said
        # the packed file read back: the same pixels again
        back = np.array(Image.open(png).convert('RGBA')); assert np.array_equal(back, sh), 'the packed sheet does not read back as it was written'
        out = dict(meta); out['poses'] = { p: counts[p] for p in sorted(counts, key=lambda p: (BUILD.ORDER.index(p) if p in BUILD.ORDER else len(BUILD.ORDER), p)) }
        out['officials'] = sorted(officials); out['rows'] = rows
        out['moves'] = BUILD.moves(counts)   # (Stage Q, Q-b1: movements added with their pictures are named, as build_sheets.py names them)
        json.dump(out, open(os.path.join(a.out, f'blender-{spr}.json'), 'w'), separators=(',', ':'))
        report['sizes'][spr] = { 'rows': len(rows), 'pictures': len(rows)*len(BUILD.DIRS), 'added': added, 'kept': len(before)*len(BUILD.DIRS), 'sheet': [int(width), int(height)], 'pngBytes': os.path.getsize(png), 'figurePixels': px, 'sha256': hashlib.sha256(open(png, 'rb').read()).hexdigest() }
        print(spr, report['sizes'][spr], said)
    if a.report: json.dump(report, open(a.report, 'w'), indent=1)
    if a.reference:
        ref = os.path.join(ROOT, 'tools/reference/blender-library-sheets.json'); old = json.load(open(ref))
        json.dump(dict(old, lock=report['lock'], sizes={ k: dict(v) for k, v in report['sizes'].items() }, officials=old.get('officials', "Stage D, D-a: the match officials added by tools/blender-library/add_sheets.py (every earlier picture kept pixel for pixel)"), stageDb=old.get('stageDb', "Stage D, D-b: squaring up and the push (every figure), the flag waved and play on (the officials), added by tools/blender-library/add_sheets.py (every earlier picture kept pixel for pixel)"),
                       stageQb1="Stage Q, Q-b1's second iteration (12 December 2026): the prototype of the longer strides (qwalk, qjog, qrun, qsprint) and the stop from a walk (qstop), every figure, added by tools/blender-library/add_sheets.py (every earlier picture kept pixel for pixel; the sheets packed two rows across from here on, build_sheets.py ACROSS)"), open(ref, 'w'), indent=1)
if __name__ == '__main__': main()
