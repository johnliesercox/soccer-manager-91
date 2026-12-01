#!/usr/bin/env python3
"""
A crowd mask for each of the four stands, written into the stand's texture metadata, so that when the crowd rises for a goal
the game lifts the PEOPLE and nothing else. (Milestone 4, Stage A2 closeout. Until then a stand's whole texture was lifted
in bands, walls and cut ends with it, and the cut end of one section showed over the next as a dark block.)

  python3 tools/visual-rnd/crowd_masks.py --blender <dir of far|near|left|right-crowd.png and -blender.png> [--style E] [--check]

The mask is Blender's own crowd pass (the same picture the painting was let in through), brought into the texture's frame:
a stand's texture is a plain crop of its 24 px a metre reference frame, and where the crop starts follows from the two
anchors (the reference's and the texture's). It is checked before it is written: the Blender silhouette, cropped the same
way, must lie on the texture's own outline. The texture pictures are not touched; only piece-<name>-<spr>.json (and
stand-<spr>.json for the main stand) gain `crowdMask` (a one-bit PNG at half size in a data URI) and `crowdMaskScale`.
The corner fans carry the same thing, written by corner_paint.py.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from corner_paint import crowd_mask_uri

STANDS = { 'far': ('stand-far-24.json', 'stand-%d'), 'near': ('piece-near-24.json', 'piece-near-%d'), 'left': ('piece-left-24.json', 'piece-left-%d'), 'right': ('piece-right-24.json', 'piece-right-%d') }

def origin(name, R, T):
    """where the texture's top-left pixel lies in the reference frame"""
    P = 24
    if name == 'far': return R['anchor']['x'] + P*(T['from'] - R['from']) - T['anchor']['x'], R['anchor']['y'] + P*(T['from'] - R['from'])/2 - T['anchor']['y']
    aw = list(R['anchorWorld']); aw[0 if R['axis'] == 'X' else 1] = T['from']
    return R['ox'] + P*(aw[0] - aw[1]) - T['anchor']['x'], R['oy'] + P*((aw[0] + aw[1])/2 - aw[2]) - T['anchor']['y']

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--blender', required=True); ap.add_argument('--style', default='E'); ap.add_argument('--check', action='store_true', help='measure and report, write nothing'); ap.add_argument('--only', default='far,near,left,right'); a = ap.parse_args()
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); art = os.path.join(root, 'assets/matchday/isometric', a.style); refs = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'refs-pieces'); bad = 0
    for name in a.only.split(','):
        rf, stem = STANDS[name]; R = json.load(open(os.path.join(refs, rf))); T = json.load(open(os.path.join(art, stem % 24 + '.json')))
        tex = np.array(Image.open(os.path.join(art, stem % 24 + '.png')).convert('RGBA'))[..., 3] > 0; H, W = tex.shape
        x0, y0 = origin(name, R, T); xi, yi = int(round(x0)), int(round(y0))
        def crop(path, chan):
            im = Image.open(path); im = im.resize((R['width'], R['height']), Image.LANCZOS) if im.size != (R['width'], R['height']) else im
            arr = np.array(im.convert('RGBA'))[..., 3] > 128 if chan == 'a' else np.array(im.convert('L')) > 128
            out = np.zeros((H, W), bool); ys0, xs0 = max(0, yi), max(0, xi); ys1, xs1 = min(arr.shape[0], yi + H), min(arr.shape[1], xi + W)
            out[ys0 - yi:ys1 - yi, xs0 - xi:xs1 - xi] = arr[ys0:ys1, xs0:xs1]; return out
        sil = crop(os.path.join(a.blender, f'{name}-blender.png'), 'a'); crowd = crop(os.path.join(a.blender, f'{name}-crowd.png'), 'l') & tex
        # the check: of the texture's own pixels, how many lie on the Blender silhouette, and of the crowd pass how much fell on the texture
        on = (tex & sil).sum()/max(1, tex.sum()); raw = crop(os.path.join(a.blender, f'{name}-crowd.png'), 'l'); kept = crowd.sum()/max(1, raw.sum())
        ok = on >= 0.97 and kept >= 0.90 and abs(x0 - xi) < 0.26 and abs(y0 - yi) < 0.26
        print(f'{name}: texture {W}x{H} starts at ({x0:.1f}, {y0:.1f}) of its {R["width"]}x{R["height"]} frame; {on*100:.1f}% of it on the Blender outline; crowd {crowd.sum()} px ({crowd.sum()/tex.sum()*100:.0f}% of the texture), {kept*100:.1f}% of the crowd pass inside the texture' + ('' if ok else '   NOT ALIGNED: nothing written for this stand'))
        if not ok: bad += 1; continue
        if a.check: continue
        uri, nbytes = crowd_mask_uri(crowd)
        for spr in (24, 16, 12):
            j = os.path.join(art, stem % spr + '.json')
            if not os.path.exists(j): continue
            m = json.load(open(j)); m['crowdMask'] = uri; m['crowdMaskScale'] = 0.5; json.dump(m, open(j, 'w'))
        print(f'  crowd mask written to {stem % 24}.json and the two smaller sizes ({nbytes} bytes each)')
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
