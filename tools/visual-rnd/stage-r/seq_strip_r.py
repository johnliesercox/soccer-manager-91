#!/usr/bin/env python3
"""
Stage R: whole sequences, frame by frame, as the game would draw them, the candidates one under another.
  python3 -I tools/visual-rnd/stage-r/seq_strip_r.py --ref <Blender refs dir> --frames <frames json of the round> --painted <dir, one folder a candidate>
          --order blender,e0,qb --labels <json> --out <dir> [--dirs SE,NW] [--zoom 4]
For every sequence (the frames of one pose, in order) a sheet: frames across; down it, each candidate in each of the chosen
headings (by default one that faces the camera and one that faces away). Each painting goes through the converter's own
steps first (match_size_r.py), so this is the figure at match size in the game's colours, enlarged for the eye, with the
true size beside it.
It also measures steadiness: between one frame and the next, the share of the figure's pixels that change. Movement changes
pixels by itself, and the Blender-only row shows how much; what a painter adds on top of that is flicker (a face that comes
and goes, shading that jumps). Written to <out>/steadiness.json, all eight headings counted.
Nothing is written into the asset library.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from match_size_r import convert, GRASS
def canvas(cell, cw, ch):
    img, (fx, fy) = cell; c = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); im = Image.fromarray(img); c.paste(im, (int(round(cw/2 - fx)), int(round(ch - 4 - fy))), im); return c
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--ref', required=True); ap.add_argument('--frames', required=True); ap.add_argument('--painted', required=True); ap.add_argument('--order', required=True)
    ap.add_argument('--labels', default=''); ap.add_argument('--out', required=True); ap.add_argument('--dirs', default='SE,NW'); ap.add_argument('--zoom', type=int, default=4); ap.add_argument('--spr', type=int, default=24)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); order = a.order.split(','); labels = json.load(open(a.labels)) if a.labels else {}; groups = json.load(open(a.frames))['groups']; show = a.dirs.split(',')
    cells = { c: {} for c in order }; seqs = {}; size = {}
    for g in groups:
        stem = g['stem']; st = stem.replace('+', '_'); meta = json.load(open(os.path.join(a.ref, stem + '.json')))
        for f in g['frames']:
            pose, fr = f.split(':'); seqs.setdefault(pose, [])
            if int(fr) not in seqs[pose]: seqs[pose].append(int(fr))
            w = int(np.ceil(meta['cellW']*a.spr/meta['refspr'])) + 4; h = int(np.ceil(meta['cellH']*a.spr/meta['refspr'])) + 6; size[pose] = (max(size.get(pose, (0, 0))[0], w), max(size.get(pose, (0, 0))[1], h))
        for c in order:
            base = c[:-6] if c.endswith('+guard') else c      # 'e0+guard': the same paintings with the head guard on (match_size_r.guard_heads)
            p = os.path.join(a.ref, stem + '-colour.png') if base == 'blender' else os.path.join(a.painted, base, st + '-painted.png')
            if not os.path.exists(p): continue
            got, _ = convert(a.ref, stem, p, a.spr, guard=c.endswith('+guard'))
            for k, v in got.items(): cells[c].setdefault(k, v)      # a frame painted twice (the change of direction's frame 0): the first painting is the one shown
    order = [c for c in order if cells[c]]; steady = {}
    for pose, frames in seqs.items():
        frames = sorted(frames); cw, ch = size[pose]; z = a.zoom; rows = [(c, d) for d in show for c in order]; LW = 300
        strip = Image.new('RGB', (len(frames)*cw, len(rows)*ch), GRASS)
        for r, (c, d) in enumerate(rows):
            for i, f in enumerate(frames):
                cell = cells[c].get((pose, f, d))
                if cell is None: continue
                im = canvas(cell, cw, ch); strip.paste(im, (i*cw, r*ch), im)
        big = strip.resize((strip.width*z, strip.height*z), Image.NEAREST); sheet = Image.new('RGB', (LW + big.width + 24 + strip.width + 12, big.height + 56), (24, 24, 24)); d_ = ImageDraw.Draw(sheet)
        d_.text((8, 8), f'{pose}: frames {frames[0]} to {frames[-1]} in order, as the game would draw them. Left: enlarged {z} times. Right: actual match size.', fill=(255, 255, 255))
        for i, f in enumerate(frames): d_.text((LW + i*cw*z + cw*z//2 - 4, 34), str(f), fill=(200, 200, 200))
        sheet.paste(big, (LW, 52)); sheet.paste(strip, (LW + big.width + 24, 52))
        for r, (c, d) in enumerate(rows): d_.text((8, 52 + r*ch*z + ch*z//2 - 6), f"{labels.get(c, c)}  [{'towards the camera' if d == show[0] else 'away from it'}]", fill=(255, 255, 255))
        sheet.save(os.path.join(a.out, f'sequence-{pose}.png')); print(pose, len(frames), 'frames', sheet.size)
        dirs = sorted({ k[2] for c in order for k in cells[c] if k[0] == pose }); loop = pose in ('stride', 'run', 'run12')
        for c in order:
            ch_px = fig_px = 0
            for d in dirs:
                ims = [cells[c].get((pose, f, d)) for f in frames]
                if any(x is None for x in ims): continue
                arr = [np.array(canvas(x, cw, ch)) for x in ims]; pairs = list(zip(arr, arr[1:])) + ([(arr[-1], arr[0])] if loop else [])
                for u, v in pairs:
                    both = (u[..., 3] > 0) | (v[..., 3] > 0); ch_px += int((np.any(u != v, axis=-1) & both).sum()); fig_px += int(both.sum())
            if fig_px: steady.setdefault(pose, {})[c] = round(ch_px/fig_px, 3)
    json.dump({ 'note': 'share of the figure\'s pixels that change between one frame and the next, at match size, all headings; Blender only is what movement alone changes', 'by_sequence': steady }, open(os.path.join(a.out, 'steadiness.json'), 'w'), indent=1)
    for pose, v in steady.items(): print(' steadiness', pose, v)
if __name__ == '__main__': main()
