#!/usr/bin/env python3
"""
A contact sheet laid out as a grid (rows of pictures, a solid red strip between pictures and between rows) cut back into
its pictures, exactly. The grid form keeps a sheet of eight under the size at which a chat attachment is shrunk (8,000 px
on a side); split_sheets.py cuts the single-row form.
  python3 -I tools/visual-rnd/split_grid.py --sheet <downloaded sheet.png> --names <sheets.json> [--index 0] --out <dir>
sheets.json: { "sheets": [ { "prefix": ..., "grid": [across, down], "names": [...in reading order...] } ] }
The sheet is a download: it is read only as a picture.
"""
import argparse, json, os
import numpy as np
from PIL import Image

def runs(flags):
    out = []; s = None
    for i, f in enumerate(list(flags) + [False]):
        if f and s is None: s = i
        if not f and s is not None: out.append((s, i)); s = None
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--sheet', required=True); ap.add_argument('--names', required=True); ap.add_argument('--index', type=int, default=0); ap.add_argument('--out', required=True)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    spec = json.load(open(a.names))['sheets'][a.index]; across, down = spec.get('grid', [len(spec['names']), 1]); names = spec['names']
    im = Image.open(a.sheet).convert('RGB'); arr = np.array(im).astype(int); H, W = arr.shape[:2]
    red = (arr[..., 0] > 240) & (arr[..., 1] < 16) & (arr[..., 2] < 16)
    rowstrips = [r for r in runs(red.mean(axis=1) > 0.98) if r[1] - r[0] >= 8]
    ys = [0] + [v for r in rowstrips for v in r] + [H]; bands = [(ys[i], ys[i + 1]) for i in range(0, len(ys), 2)]
    if len(bands) != down: raise SystemExit(f'{len(bands)} rows found, {down} expected')
    n = 0
    for y0, y1 in bands:
        colstrips = [r for r in runs(red[y0:y1].mean(axis=0) > 0.98) if r[1] - r[0] >= 8]
        xs = [0] + [v for r in colstrips for v in r] + [W]; cells = [(xs[i], xs[i + 1]) for i in range(0, len(xs), 2)]
        if len(cells) != across: raise SystemExit(f'{len(cells)} pictures found in a row, {across} expected')
        for x0, x1 in cells:
            im.crop((x0, y0, x1, y1)).save(os.path.join(a.out, names[n])); n += 1
    print(f'{n} pictures written to {a.out} ({cells[0][1] - cells[0][0]} x {bands[0][1] - bands[0][0]} each)')

if __name__ == '__main__':
    main()
