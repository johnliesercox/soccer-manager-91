#!/usr/bin/env python3
"""
The Blender player library: from the renders to the game's sheets.

  python3 tools/blender-library/build_sheets.py --refs <the folder render.sh wrote> [--out assets/matchday/isometric/D]
                                                [--checkpoint 1] [--report out.json]

For each of the game's three sizes (24, 16 and 12 pixels a metre) it writes into --out:

  blender-<size>.png    every picture of the library in the template colours (red: the material, green: the tone, blue:
                        128 + the shirt-pattern value on a shirt pixel, so stripes, hoops and quarters come from the
                        figure itself and need no second sheet). Packed losslessly as a palette PNG.
  blender-<size>.json   where each picture is: rows of [key, y, cell width, cell height, feet line, x], eight headings
                        across from x. A key is pose|frame|hairstyle for an outfield player (and the referee, who is an
                        outfield figure in his own colours) and gk|pose|frame|hairstyle for a goalkeeper. It also
                        names the model and its lock, the poses with their frame counts, and which poses the style
                        uses for walking, running and the sprint start.

The pictures are made by tools/visual-rnd/stage-r/blender_sheet_r.py (convert_blender), unchanged: materials straight
from the material pass, tones from the render through one fixed gain a material, one pixel an eye, creases, the game's
outline. Nothing is painted and nothing is fitted cell by cell. Each row's cell is only as large as its own eight
pictures need, and every figure of a row stands on the same point of its cell.

The folder it writes to is the Blender style, D. That folder's `inherit` file names the painted style, E, so the ground,
the crowd and every picture this library does not have yet still come from E. Nothing in E is read or written here.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'visual-rnd', 'stage-r')); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import blender_sheet_r as BS
import iso_pack
DIRS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE']
ORDER = ['idle', 'walk', 'stride', 'accel', 'kick', 'kick_b', 'shoot', 'shoot_b', 'receive', 'receive_b', 'poke', 'slide', 'slide_b', 'block', 'getup', 'getup_b', 'header', 'header_b', 'volley', 'volley_b', 'set', 'dive', 'dive_b', 'parry', 'parry_b', 'catch', 'catch_b', 'celebrate', 'runcheer', 'kneeslide', 'kneeslide_b', 'hug', 'booked', 'dismay', 'kneel', 'appeal', 'whistle', 'card', 'point']   # rows in this order, then any other pose by name
MOVES = { 'walk': 'walk', 'run': 'stride', 'start': 'accel', 'walk2': 'qwalk', 'trot2': 'qtrot', 'jog2': 'qjog', 'run2': 'qrun', 'sprint2': 'qsprint', 'start2': 'qaccel' }    # which pose the style draws for walking, running and a sprint start; and (Stage Q, Q-b1) its longer strides, chosen between by speed (src/matchday/iso-moves.js QSETS)
# Stage Q, Q-b1, the closeout (John, 13 December 2026: "please remove genuinely superseded and unused artwork from the normal
# build, whilst preserving the previous assets and checkpoints for historical comparisons"): the pictures the full set of
# longer strides replaced. They are not in the game's sheets. They are kept, pixel for pixel, in assets/matchday/archive/D
# (retire_sheets.py), which also puts them back beside the others for a comparison build; their skeletons, their grids in
# frames-library.json and the lock's reference grid (the run) stay, so they can always be rendered again.
#   stride (the run: the trot is qtrot)   accel (the sprint start: qaccel)   sprint (qsprint)
#   carrywalk (qcarry, qcarryjog)         throwrun (qthrowrun)               flagrun (the linesman's run: flagjog, flagqrun)
RETIRED = ['stride', 'accel', 'sprint', 'carrywalk', 'throwrun', 'flagrun']
def moves(counts):
    """Which pose a sheet draws for each movement, for the poses it holds. A sheet without the retired run and sprint start
    runs in the longer trot and starts in the longer sprint start (the game then draws the longer strides always)."""
    m = { k: v for k, v in MOVES.items() if v in counts }
    if 'run' not in m and 'qtrot' in counts: m['run'] = 'qtrot'
    if 'start' not in m and 'qaccel' in counts: m['start'] = 'qaccel'
    return m
ACROSS = 2    # Stage Q, Q-b1's second iteration: a sheet is two of its widest row across (it was one). The largest sheet had grown to
              # 54,585 pixels tall and the longer strides would have taken it past 70,000; an image over 65,535 pixels in one
              # dimension is not one to rely on every phone's browser to read. Two across, it is about 35,000 tall. Pictures only
              # move on the sheet: each row's place is in the index, and add_sheets.py checks every picture pixel for pixel.
LOCK = os.path.join(HERE, 'model-d2.lock.json')
def lock_id():
    return json.load(open(LOCK))['id'] if os.path.exists(LOCK) else 'unlocked'
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--refs', required=True); ap.add_argument('--out', default=os.path.join(ROOT, 'assets/matchday/isometric/D'))
    ap.add_argument('--frames', default=os.path.join(HERE, 'frames-library.json')); ap.add_argument('--checkpoint', type=int, default=99, help='only the grids of checkpoints up to this one')
    ap.add_argument('--report', default=''); ap.add_argument('--complete', action='store_true', help='mark the index complete: the library holds every picture the game asks for, so a build of this style alone leaves the painted players out (test-blender-library.js verifies the claim)'); ap.add_argument('--reference', default='', help='record the finished sheets as the library\'s reference (tools/reference/blender-library-sheets.json)')
    ap.add_argument('--with-retired', action='store_true', help='also the pictures the longer strides replaced (RETIRED): the sheets as they were before the closeout of Stage Q, Q-b1'); a = ap.parse_args()
    doc = json.load(open(a.frames)); names = doc.get('names', {}); groups = [g for g in doc['groups'] if not isinstance(g.get('checkpoint', 1), int) or g.get('checkpoint', 1) <= a.checkpoint]   # (a checkpoint named in words, from Stage D on, is always in)
    if not a.with_retired: groups = [g for g in groups if not any(names.get(f.split(':')[0], f.split(':')[0]) in RETIRED for f in g['frames'])]
    os.makedirs(a.out, exist_ok=True); report = { 'lock': lock_id(), 'sizes': {} }
    for spr in (24, 16, 12):
        cells = {}; counts = {}
        for g in groups:
            got, _ = BS.convert_blender(a.refs, g['stem'], spr); hair = int(g.get('hair', 0)); gk = bool(g.get('gk'))
            for (pose, frame, d), (tmat, ttone, tpat, feet) in got.items():
                pose = names.get(pose, pose); key = ('gk|' if gk else '') + f'{pose}|{frame}|{hair}'
                cells.setdefault(key, {})[d] = (BS.template(tmat, ttone, tpat), (int(round(feet[0])), int(round(feet[1])))); counts[pose] = max(counts.get(pose, 0), frame + 1)
        def rank(key):
            p = key.split('|'); gk = p[0] == 'gk'; pose, frame, hair = p[1:] if gk else p
            return (ORDER.index(pose) if pose in ORDER else len(ORDER), pose, int(gk), int(hair), int(frame))
        keys = sorted(cells, key=rank); missing = [(k, d) for k in keys for d in DIRS if d not in cells[k]]; assert not missing, missing[:6]
        # Rows are laid on shelves as wide as the widest row (a slide's): a row of upright figures is half that, so two share
        # a shelf. The game holds the sheet at a byte a pixel, and an empty half of a sheet is memory spent on nothing.
        sized = []
        for k in keys:
            ims = cells[k]; half = max(max(fx, im.shape[1] - fx) for im, (fx, fy) in ims.values()); up = max(fy for im, (fx, fy) in ims.values()); down = max(im.shape[0] - fy for im, (fx, fy) in ims.values())
            sized.append((k, 2*half, up + down, up))
        width = max(cw for k, cw, ch, up in sized)*len(DIRS)*ACROSS; rows = []; y = 0; x = 0; shelf = 0
        for k, cw, ch, up in sized:
            if x and x + cw*len(DIRS) > width: y += shelf; x = 0; shelf = 0
            rows.append([k, y, cw, ch, up, x]); x += cw*len(DIRS); shelf = max(shelf, ch)
        y += shelf
        sh = np.zeros((y, width, 4), np.uint8); px = 0
        for k, y0, cw, ch, up, x0 in rows:
            for c, d in enumerate(DIRS):
                im, (fx, fy) = cells[k][d]; x = x0 + c*cw + cw//2 - fx; yy = y0 + up - fy; assert not sh[yy:yy + im.shape[0], x:x + im.shape[1], 3].any(); sh[yy:yy + im.shape[0], x:x + im.shape[1]] = im; px += int((im[..., 3] > 0).sum())
        png = os.path.join(a.out, f'blender-{spr}.png'); Image.fromarray(sh).save(png); said = iso_pack.pack(png); assert 'FAILED' not in said and 'more than' not in said, said
        meta = { 'what': "The Blender player library (model D2): tools/blender-library/build_sheets.py. Red material*16+8, green tone*40+20, blue 128 + the shirt-pattern value.",
                 'model': 'd2', 'lock': report['lock'], 'tones': BS.TONES, 'dirs': DIRS, 'poses': { p: counts[p] for p in sorted(counts, key=lambda p: (ORDER.index(p) if p in ORDER else len(ORDER), p)) },
                 'moves': moves(counts), 'keeperHair': True, 'complete': bool(a.complete), 'rows': rows }
        json.dump(meta, open(os.path.join(a.out, f'blender-{spr}.json'), 'w'), separators=(',', ':'))
        report['sizes'][spr] = { 'rows': len(rows), 'pictures': len(rows)*len(DIRS), 'sheet': [int(width), int(y)], 'pngBytes': os.path.getsize(png), 'figurePixels': px, 'sha256': hashlib.sha256(open(png, 'rb').read()).hexdigest() }
        print(spr, report['sizes'][spr], said)
    inh = os.path.join(a.out, 'inherit')
    if not os.path.exists(inh): open(inh, 'w').write('E\n')
    if a.report: json.dump(report, open(a.report, 'w'), indent=1)
    if a.reference: json.dump(dict(report, what="The Blender player library's own reference: the finished sheets (tools/blender-library/build_sheets.py --reference). Separate from the painted library's references. test-blender-library.js fails if a sheet differs."), open(a.reference, 'w'), indent=1)
if __name__ == '__main__': main()
