#!/usr/bin/env python3
"""
Milestone 4, Stage A2: the rebuilt corners, from Blender (tools/visual-rnd/blender_corners.py) to the game's textures.

  prep   makes the images Floyo paints from. A fan's render is small (about 0.2 megapixels at 24 px a metre) and the
         painting graph works at one megapixel whatever it is given, so a fan sent as it is would be painted at 50-odd
         px a metre: finer, busier people than the stands', which were painted at about 31 (their references are about
         0.6 megapixels). Each fan is therefore set in the middle of a 0.6 megapixel canvas, so its crowd is painted at
         the stands' size and reads as the same crowd once it is scaled back.
           python3 tools/visual-rnd/corner_paint.py prep --blender <dir> --out <upload dir> [--tag a2]
         writes sm91-<tag>-corner<X>-c.png (colour on grey), sm91-<tag>-corner<X>.png (depth), and <dir>/pads.json

  apply  turns the paintings into the style's pieces: the painting is let in only where the crowd mask is (the stands'
         crowd-only treatment: Blender keeps the steps, walls and barriers exact), the Blender alpha is the silhouette,
         and the three scales are written with the piece's world anchor. Each fan's meta carries `fan` (the renderer
         paints it in its true place in the depth order) and `crowdMask`, a small one-bit picture of where its people
         are, so the crowd can rise for a goal without the walls moving. The end walls and pylons are Blender alone.
           python3 tools/visual-rnd/corner_paint.py apply --blender <dir> --painted <dir of sm91-qs-corner<X>-i-<tag>_00001_.png> [--style E] [--tag a2] [--unpainted]
         (--unpainted: no paintings yet; the Blender crowd is used, to look at the geometry in the game)

  left   the X=0 end's texture cut again by the Blender render's own outline, so its top rows and back wall are not lost
           python3 tools/visual-rnd/corner_paint.py left --blender <stage2b/pieces> --painted <dir of sm91-qs-left-i-<tag>_00001_.png>
"""
import argparse, base64, io, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import iso_paint

BG = (200, 200, 200); TARGET_MP = 0.6; FANS = ['cornerA', 'cornerB', 'cornerC', 'cornerD']; PLAIN = ['endB', 'endD', 'pylonA', 'pylonB']

def prep(a):
    os.makedirs(a.out, exist_ok=True); pads = {}
    for name in FANS:
        col = Image.open(os.path.join(a.blender, f'{name}-painted.png')).convert('RGB'); W, H = col.size
        k = math.sqrt(max(1.0, TARGET_MP*1e6/(W*H))); Wc, Hc = int(math.ceil(W*k/8)*8), int(math.ceil(H*k/8)*8); ox, oy = (Wc - W)//2, (Hc - H)//2
        canvas = Image.new('RGB', (Wc, Hc), BG); canvas.paste(col, (ox, oy)); canvas.save(os.path.join(a.out, f'sm91-{a.tag}-{name}-c.png'))
        d = Image.open(os.path.join(a.blender, f'{name}-depth.png')).convert('RGBA'); flat = Image.new('RGBA', d.size, (0, 0, 0, 255)); flat.alpha_composite(d)
        dc = Image.new('RGB', (Wc, Hc), (0, 0, 0)); dc.paste(flat.convert('RGB'), (ox, oy)); dc.save(os.path.join(a.out, f'sm91-{a.tag}-{name}.png'))
        pads[name] = { 'W': W, 'H': H, 'Wc': Wc, 'Hc': Hc, 'ox': ox, 'oy': oy, 'paintedPxPerMetre': round(24*math.sqrt(1e6/(Wc*Hc)), 1) }
        print(f'  {name}: {W}x{H} set in {Wc}x{Hc} (painted at about {pads[name]["paintedPxPerMetre"]} px a metre)')
    json.dump(pads, open(os.path.join(a.blender, 'pads.json'), 'w'), indent=1)

def crowd_mask_uri(mask, scale=0.5):
    """the crowd mask (bool, at 24 px a metre) as a one-bit PNG at half size in a data URI: opaque where the people are,
    transparent elsewhere (the game cuts the fan's people out with it)"""
    im = Image.fromarray((mask*255).astype(np.uint8), 'L'); im = im.resize((max(1, round(im.width*scale)), max(1, round(im.height*scale))), Image.BOX)
    ix = (np.array(im) >= 96).astype(np.uint8); pim = Image.fromarray(ix, 'P'); pim.putpalette([0, 0, 0, 255, 255, 255] + [0]*750)
    buf = io.BytesIO(); pim.save(buf, 'PNG', optimize=True, transparency=0, bits=1); return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii'), len(buf.getvalue())

def apply(a):
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); outdir = a.out or os.path.join(root, 'assets/matchday/isometric', a.style); os.makedirs(outdir, exist_ok=True)
    sprs = [int(x) for x in a.sprs.split(',')]; pads = json.load(open(os.path.join(a.blender, 'pads.json'))) if os.path.exists(os.path.join(a.blender, 'pads.json')) else {}
    total = 0
    for name in FANS + PLAIN:
        meta = json.load(open(os.path.join(a.blender, f'piece-{name}-24.json'))); bl = Image.open(os.path.join(a.blender, f'piece-{name}-24.png')).convert('RGBA'); arr = np.array(bl)
        info = { 'piece': name, 'axis': None, 'metres': 0, 'from': 0, 'anchor': meta['anchor'], 'anchorWorld': meta['anchorWorld'] }
        if name in FANS:
            base = np.array(Image.open(os.path.join(a.blender, f'{name}-painted.png')).convert('RGB')); H, W = base.shape[:2]
            crowd = np.array(Image.open(os.path.join(a.blender, f'{name}-crowd.png')).convert('L')) > 128; crowd = ndimage.binary_dilation(crowd, iterations=2) & (arr[..., 3] > 0)
            if not a.unpainted:
                cands = sorted(f for f in os.listdir(a.painted) if f.startswith(f'sm91-qs-{name}-i-{a.tag}') and f.endswith('.png'))
                if not cands: raise SystemExit(f'no painting for {name} in {a.painted}')
                p = pads[name]; paint = np.array(Image.open(os.path.join(a.painted, cands[-1])).convert('RGB').resize((p['Wc'], p['Hc']), Image.LANCZOS))[p['oy']:p['oy'] + H, p['ox']:p['ox'] + W]
                base = base.copy(); base[crowd] = paint[crowd]
            arr = np.dstack([base, arr[..., 3]]).astype(np.uint8)
            uri, nbytes = crowd_mask_uri(crowd); info['fan'] = True; info['crowdMask'] = uri; info['crowdMaskScale'] = 0.5
        arr[..., 3] = np.where(arr[..., 3] >= 128, 255, 0)          # a crisp edge, as the other pieces have
        im = Image.fromarray(arr, 'RGBA')
        for spr in sprs:
            iso_paint.save_texture(im, os.path.join(outdir, f'piece-{name}-{spr}'), spr, 24, 'png', info); total += os.path.getsize(os.path.join(outdir, f'piece-{name}-{spr}.png')) + os.path.getsize(os.path.join(outdir, f'piece-{name}-{spr}.json'))
    print(f'{len(FANS + PLAIN)} pieces at {len(sprs)} scales: {total//1024} KB')

def left(a):
    """The X=0 end's texture again, from the same Blender render and the same painting graph as the one in the game, cut by
    the Blender render's own silhouette. The texture in the game was cut by the outline of the game's generated stand, whose
    people are short blocks and which has no back wall: the painted people of the top rows stood above that outline and
    were cut off with the wall behind them, and the generated crowd showed in their place along the top of the stand."""
    import shutil, tempfile
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); outdir = a.out or os.path.join(root, 'assets/matchday/isometric', a.style); refs = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'refs-pieces')
    base = np.array(Image.open(os.path.join(a.blender, 'left-painted.png')).convert('RGB')); H, W = base.shape[:2]
    sil = np.array(Image.open(os.path.join(a.blender, 'left-blender.png')).convert('RGBA'))[..., 3] > 128
    crowd = ndimage.binary_dilation(np.array(Image.open(os.path.join(a.blender, 'left-crowd.png')).convert('L')) > 128, iterations=2)
    cands = sorted(f for f in os.listdir(a.painted) if f.startswith(f'sm91-qs-left-i-{a.tag}') and f.endswith('.png'))
    if not cands: raise SystemExit(f'no painting of the left stand in {a.painted}')
    paint = np.array(Image.open(os.path.join(a.painted, cands[-1])).convert('RGB').resize((W, H), Image.LANCZOS)); comp = base.copy(); comp[crowd] = paint[crowd]
    tmp = tempfile.mkdtemp(prefix='sm91-left-'); meta = json.load(open(os.path.join(refs, 'piece-left-24.json')))
    meta['box']['xa'] = min(meta['box']['xa'], -14.0); meta['box']['zTop'] = max(meta['box']['zTop'], 9.6)          # room for the back wall and the heads of the top row
    json.dump(meta, open(os.path.join(tmp, 'piece-left-24.json'), 'w')); Image.fromarray((sil*255).astype(np.uint8), 'L').save(os.path.join(tmp, 'piece-left-24-mask.png'))
    comp_im = Image.fromarray(np.where(sil[..., None], comp, np.array(BG, dtype=np.uint8)).astype(np.uint8)); path = os.path.join(tmp, 'left-crowd.png'); comp_im.save(path)
    sprs = [int(x) for x in a.sprs.split(',')]; iso_paint.piece(tmp, 'left', [path], outdir, sprs, None, 'png'); shutil.rmtree(tmp)
    for spr in sprs:      # whole: the texture is the stand complete, people and back wall, so the game draws no generated people under it
        j = os.path.join(outdir, f'piece-left-{spr}.json'); meta = json.load(open(j)); meta['whole'] = True; json.dump(meta, open(j, 'w'))

def main():
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('prep'); p.add_argument('--blender', required=True); p.add_argument('--out', required=True); p.add_argument('--tag', default='a2')
    q = sub.add_parser('apply'); q.add_argument('--blender', required=True); q.add_argument('--painted', default=''); q.add_argument('--style', default='E'); q.add_argument('--tag', default='a2')
    q.add_argument('--sprs', default='24,16,12'); q.add_argument('--out', default=''); q.add_argument('--unpainted', action='store_true')
    l = sub.add_parser('left'); l.add_argument('--blender', required=True, help='the stage 2b ground renders (left-painted.png, left-crowd.png, left-blender.png)'); l.add_argument('--painted', required=True); l.add_argument('--style', default='E'); l.add_argument('--tag', default='a2'); l.add_argument('--sprs', default='24,16,12'); l.add_argument('--out', default='')
    a = ap.parse_args(); { 'prep': prep, 'apply': apply, 'left': left }[a.cmd](a)

if __name__ == '__main__':
    main()
