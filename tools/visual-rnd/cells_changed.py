#!/usr/bin/env python3
"""
Which cells of the painted player sheets differ between two copies of a style: the proof that a repaint touched the cells
it meant to and no others.
  python3 tools/visual-rnd/cells_changed.py <old style dir> <new style dir> [--expect "parry:0:E,W;parry:1:E,W;getup:0:E,W"]
Reads players-<spr>.json for the layout (rows of pose, frame, hair; eight headings across) and compares overrides-<spr>.png
and overrides-keepers-<spr>.png pixel for pixel at 24, 16 and 12. With --expect, exits 1 unless exactly those cells (in every
hairstyle and on the keepers' sheet) changed.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('old'); ap.add_argument('new'); ap.add_argument('--expect', default=''); a = ap.parse_args()
    want = None
    if a.expect:
        want = set()
        for spec in a.expect.split(';'):
            pose, frame, ds = spec.split(':')
            for d in ds.split(','): want.add((pose, int(frame), d))
    bad = 0
    for spr in (24, 16, 12):
        m = json.load(open(os.path.join(a.new, f'players-{spr}.json'))); dirs = m['dirs']
        for gk, name, rows in ((False, f'overrides-{spr}.png', m['rows']), (True, f'overrides-keepers-{spr}.png', m['keepers']['rows'])):
            x = np.array(Image.open(os.path.join(a.old, name)).convert('RGBA')); y = np.array(Image.open(os.path.join(a.new, name)).convert('RGBA'))
            if x.shape != y.shape: print(f'{name}: the sheets are of different sizes {x.shape} {y.shape}'); bad += 1; continue
            diff = (x != y).any(-1); changed = []; seen = np.zeros_like(diff)
            for pose, frame, hair, y0, cw, ch, feet in rows:
                for i, d in enumerate(dirs):
                    cell = diff[y0:y0+ch, i*cw:(i+1)*cw]; seen[y0:y0+ch, i*cw:(i+1)*cw] = True
                    if cell.any(): changed.append((pose, frame, hair, d, int(cell.sum())))
            stray = int((diff & ~seen).sum())
            cells = sorted(set((p, f, d) for p, f, h, d, n in changed)); hairs = sorted(set(h for p, f, h, d, n in changed))
            print(f'{name}: {len(changed)} cells changed' + (f' (hair styles {hairs})' if changed else '') + (': ' + ', '.join(f'{p}:{f}:{d}' + (f' h{h}' if not gk else '') for p, f, h, d, n in changed) if changed else '') + (f'; {stray} pixels changed outside any cell' if stray else ''))
            if want is not None:
                got = set((p, f, d) for p, f, h, d, n in changed); per = {}
                for p, f, h, d, n in changed: per.setdefault(h, set()).add((p, f, d))
                okay = stray == 0 and got == want and all(v == want for v in per.values()) and (gk or len(per) == 3)
                if not okay: bad += 1; print(f'  NOT AS EXPECTED: wanted exactly {sorted(want)} in every hairstyle; extra {sorted(got - want)}, missing {sorted(want - got)}')
    if want is not None: print('only the cells that were meant to change have changed' if not bad else f'{bad} sheets are not as expected')
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
