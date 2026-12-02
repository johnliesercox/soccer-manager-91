#!/usr/bin/env python3
"""
Stage R: the pictures to upload to Floyo for a round, made from blender_figure.py's renders.
  python3 tools/visual-rnd/stage-r/prep_inputs_r.py --refs <dir of renders> --frames tools/visual-rnd/stage-r/frames-round1.json --out <dir> --tag r1
For each grid three files, every one padded at the bottom to the tallest grid of the round so that all paintings of a
round come out one size and a contact sheet can be cut back exactly:
  sm91-<tag>-<stem>-d.png   the depth map (nearest brightest), the control picture of every route
  sm91-<tag>-<stem>-c.png   Blender's colour render on flat grey: the starting picture of the image-to-image and edit routes
  sm91-<tag>-<stem>-l.png   a line picture of our own making (white on black): the outline of the figure and the edges
                            between its materials (skin, hair, shirt, shorts, socks, boots), from Blender's material map.
                            No estimator or preprocessor model is used.
A '+' in a stem is written '_' in the file name. Writes inputs.json (the files, the padded size, each grid's own size).
"""
import argparse, json, os
import numpy as np
from PIL import Image
BG = (200, 200, 200)
def lines(mat, mask):
    m = np.array(mat.convert('RGBA')); a = np.array(mask.convert('L')) > 127
    code = (m[..., 0].astype(np.int32)//16 + 1)*a                              # the material's index (the map holds index*16 + 8, give or take the renderer's dither), 0 off the figure
    e = np.zeros(code.shape, bool)
    e[:, 1:] |= code[:, 1:] != code[:, :-1]; e[1:, :] |= code[1:, :] != code[:-1, :]
    out = np.zeros(code.shape, np.uint8); out[e] = 255
    out = np.maximum(out, np.roll(out, 1, 0)); out = np.maximum(out, np.roll(out, 1, 1))      # two pixels wide
    return Image.fromarray(out).convert('RGB')
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--refs', required=True); ap.add_argument('--frames', required=True); ap.add_argument('--out', required=True); ap.add_argument('--tag', default='r1')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    groups = json.load(open(a.frames))['groups']; ims = {}
    for g in groups:
        s = g['stem']; ims[s] = { k: Image.open(os.path.join(a.refs, f'{s}-{k}.png')) for k in ('colour', 'depth', 'mat', 'mask') }
    W = max(v['colour'].width for v in ims.values()); H = max(v['colour'].height for v in ims.values()); rec = { 'tag': a.tag, 'size': [W, H], 'grids': {} }
    for g in groups:
        s = g['stem']; v = ims[s]; w, h = v['colour'].size; name = f'sm91-{a.tag}-' + s.replace('+', '_')
        def pad(im, fill): c = Image.new('RGB', (W, H), fill); c.paste(im.convert('RGB'), (0, 0)); return c
        pad(v['depth'], (0, 0, 0)).save(os.path.join(a.out, name + '-d.png')); pad(v['colour'], BG).save(os.path.join(a.out, name + '-c.png')); pad(lines(v['mat'], v['mask']), (0, 0, 0)).save(os.path.join(a.out, name + '-l.png'))
        rec['grids'][s] = { 'name': name, 'own': [w, h], 'frames': g['frames'], 'wide': bool(g.get('wide')), 'hair': g.get('hair', 0), 'gk': bool(g.get('gk')) }
    json.dump(rec, open(os.path.join(a.out, 'inputs.json'), 'w'), indent=1); print(len(groups), 'grids,', 3*len(groups), 'files, padded to', W, 'x', H)
if __name__ == '__main__': main()
