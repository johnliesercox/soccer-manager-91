#!/usr/bin/env python3
"""
Stage R: what a round's paintings measure, candidate by candidate.
  python3 tools/visual-rnd/stage-r/measure_r.py --ref <Blender refs dir> --painted <dir with one folder a candidate of <stem_>-painted.png> --audits <dir of audit-<cand>.json from audit_cells.py> --out <json>
Two things beside the defect audit (audit_cells.py: the silhouette against Blender's, paint outside it, missing limbs):
  head: whether the head faces the way the body does. In Blender's material map the head is the hair and the skin joined to
        it; the share of that region that is face says which way the head is turned. Reading the painting's own head by
        colour was tried and is too weak to count with (a painted face is a few shaded pixels), so the back views' heads
        are cut out as a sheet (--heads) and the heads painted with a face are counted by eye.
  kit:  the middle colour the painting has where Blender has shirt, shorts and socks, against the kit asked for.
The paintings are downloads: they are read only as pictures.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
MATS = ['SKIN','HAIR','SHIRT','TRIM','SHORTS','SOCKS','BOOTS','GLOVE','EYE']; M = {m: i for i, m in enumerate(MATS)}
KIT = { 'SHIRT': (214, 40, 40), 'SHORTS': (40, 70, 200), 'SOCKS': (235, 205, 40) }
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--ref', required=True); ap.add_argument('--painted', required=True); ap.add_argument('--audits', default=''); ap.add_argument('--out', required=True); ap.add_argument('--heads', default='', help='write the back views\' heads as a sheet, a row a candidate')
    a = ap.parse_args(); res = {}; heads = {}
    for c in sorted(os.listdir(a.painted)):
        d = os.path.join(a.painted, c)
        if not os.path.isdir(d): continue
        R = { 'cells': 0, 'back_views': 0, 'front_views': 0, 'kit': {} }; kit = { k: [] for k in KIT }; backs = []; fronts = []
        for f in sorted(os.listdir(d)):
            if not f.endswith('-painted.png'): continue
            stem = f[:-12].replace('_', '+'); meta = json.load(open(os.path.join(a.ref, stem + '.json')))
            mat = np.array(Image.open(os.path.join(a.ref, stem + '-mat.png')).convert('RGB'))[..., 0]//16; mask = np.array(Image.open(os.path.join(a.ref, stem + '-mask.png')).convert('L')) > 127
            pt = np.array(Image.open(os.path.join(d, f)).convert('RGB')); bg = np.median(pt[~ndimage.binary_dilation(mask, iterations=20)].reshape(-1, 3), axis=0)
            ppm = meta['refspr']
            for cell in meta['cells']:
                x, y, w, h = cell['x'], cell['y'], cell['w'], cell['h']; m = mat[y:y+h, x:x+w]; k = mask[y:y+h, x:x+w]; p = pt[y:y+h, x:x+w]; R['cells'] += 1
                hairm = k & (m == M['HAIR'])      # the map holds a material's number times 16 plus 8 in red; skin is number 0, told from the background by the mask
                if hairm.sum() < 30: continue
                lab, n = ndimage.label(hairm); big = lab == (1 + np.argmax(ndimage.sum(hairm, lab, range(1, n + 1))))
                near = ndimage.binary_dilation(big, iterations=max(3, int(0.11*ppm)))
                skinm = k & ((m == M['SKIN']) | (m == M['EYE']))
                # the face is the skin joined to the hair, not an arm that passes near it: the skin component that touches the hair
                lab2, n2 = ndimage.label(skinm & near); face = np.zeros_like(big)
                for j in range(1, n2 + 1):
                    comp = lab2 == j
                    if (ndimage.binary_dilation(comp, iterations=2) & big).any(): face |= comp
                head = big | face; ref_share = face.sum()/max(1, head.sum())
                zone = ndimage.binary_dilation(head, iterations=max(2, int(0.075*ppm))); name = f"{cell['pose']}:{cell['frame']}:{cell['dir']}" + (' h%d' % meta.get('hair', 0) if meta.get('hair') else '')
                if ref_share < 0.08 or ref_share > 0.25:
                    ys, xs = np.where(zone); cy, cx = int(ys.mean()), int(xs.mean()); r = int(0.2*ppm); tile = np.full((2*r, 2*r, 3), 128, np.uint8)
                    y0, x0 = max(0, cy - r), max(0, cx - r); cut = p[y0:cy + r, x0:cx + r]; tile[:cut.shape[0], :cut.shape[1]] = cut
                    (backs if ref_share < 0.08 else fronts).append((name, tile)); R['back_views' if ref_share < 0.08 else 'front_views'] += 1
                far = np.sqrt(((p.astype(float) - bg)**2).sum(-1)) > 28
                for kname in KIT:
                    z = k & (m == M[kname]) & far
                    if z.sum() > 40: kit[kname].append(np.median(p[z].reshape(-1, 3), axis=0))
        for kname, want in KIT.items():
            if kit[kname]:
                med = np.median(np.array(kit[kname]), axis=0); R['kit'][kname] = { 'painted': [int(v) for v in med], 'distance': round(float(np.sqrt(((med - np.array(want))**2).sum())), 0) }
        ap_ = os.path.join(a.audits, f'audit-{c}.json')
        if a.audits and os.path.exists(ap_): R['audit_file'] = os.path.basename(ap_)
        res[c] = R; heads[c] = backs; R['back_view_cells'] = [n for n, _ in backs]
        print(c, 'cells', R['cells'], '| back views', R['back_views'], '| front views', R['front_views'], '| kit', { k: v['painted'] for k, v in R['kit'].items() })
    if a.heads:      # every back view's head, a row a candidate, for counting by eye the heads painted with a face
        n = max(len(v) for v in heads.values()); t = next(iter(heads.values()))[0][1].shape[0]; sheet = np.full((t*len(heads), t*n, 3), 60, np.uint8)
        for i, (c, v) in enumerate(heads.items()):
            for j, (_, tile) in enumerate(v): sheet[i*t:(i + 1)*t, j*t:(j + 1)*t] = tile
        Image.fromarray(sheet).save(a.heads); print('rows:', list(heads))
    json.dump(res, open(a.out, 'w'), indent=1)
if __name__ == '__main__': main()
