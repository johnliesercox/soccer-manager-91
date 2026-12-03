#!/usr/bin/env python3
"""
Stage R: a round's paintings, as cut from the contact sheets, made ready for the converter and the audit.
  python3 -I tools/visual-rnd/stage-r/prep_painted_r.py --inputs <inputs.json of the round> --split <dir with one folder a candidate> --out <dir>
          [--strip qb,qe] [--tag r2]
Each painting is brought back to the round's padded size (a model may have rescaled it), cut to its grid's own size and
named <stem_>-painted.png in a folder for its candidate.
--strip names the candidates whose heavy black outline is taken off first. Qwen Image Edit draws a black line two or three
pixels of its own art wide (about five of ours) round every figure, outside Blender's silhouette; the converter draws the
game's own outline later, so a painted one only fattens the figure (and fails the audit's silhouette test). Near-black
pixels reached from the open background are turned into background, eight pixels deep at most, and never inside Blender's
silhouette (--ref), so a black boot stays and the line round it goes.
The paintings are downloads: they are read only as pictures.
"""
import argparse, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
def strip_outline(im, keep=None, depth=8):
    a = np.array(im).astype(np.int32); edge = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]); bg = np.median(edge, axis=0)
    isbg = np.sqrt(((a - bg)**2).sum(-1)) < 26; lum = 0.2126*a[..., 0] + 0.7152*a[..., 1] + 0.0722*a[..., 2]; bl = 0.2126*bg[0] + 0.7152*bg[1] + 0.0722*bg[2]; dark = (lum < bl - 18) & ((a.max(-1) - a.min(-1)) < 46) & ~isbg      # the line and the soft grey edge between it and the background
    if keep is not None: dark &= ~keep      # Blender's own silhouette is never eaten: a black boot stays, the line round it goes
    lab, n = ndimage.label(isbg); big = lab == (1 + np.argmax(ndimage.sum(isbg, lab, range(1, n + 1)))) if n else isbg      # the open background, not a grey patch inside a figure
    for _ in range(depth):
        grow = ndimage.binary_dilation(big) & dark & ~big
        if not grow.any(): break
        big |= grow
    out = np.array(im).copy(); gone = big & dark; out[gone] = bg.astype(np.uint8); return Image.fromarray(out), int(gone.sum())
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--inputs', required=True); ap.add_argument('--split', required=True); ap.add_argument('--out', required=True); ap.add_argument('--strip', default=''); ap.add_argument('--tag', default=''); ap.add_argument('--ref', default='', help='the Blender refs dir: its silhouettes are what the outline strip keeps')
    a = ap.parse_args(); inp = json.load(open(a.inputs)); W, H = inp['size']; tag = a.tag or inp['tag']; strip = set(filter(None, a.strip.split(',')))
    for c in sorted(os.listdir(a.split)):
        d = os.path.join(a.split, c)
        if not os.path.isdir(d): continue
        n = 0; gone = 0
        for stem, g in inp['grids'].items():
            p = os.path.join(d, f'sm91-{tag}-{c}-' + stem.replace('+', '_') + '.png')
            if not os.path.exists(p): continue
            im = Image.open(p).convert('RGB')
            if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS)
            im = im.crop((0, 0, g['own'][0], g['own'][1]))
            if c in strip:
                keep = None
                if a.ref: keep = np.array(Image.open(os.path.join(a.ref, stem + '-mask.png')).convert('L').resize(im.size, Image.NEAREST)) > 127
                im, k = strip_outline(im, keep); gone += k
            os.makedirs(os.path.join(a.out, c), exist_ok=True); im.save(os.path.join(a.out, c, stem.replace('+', '_') + '-painted.png')); n += 1
        print(c, n, 'paintings' + (f', outline taken off: {gone} pixels' if c in strip else ''))
if __name__ == '__main__': main()
