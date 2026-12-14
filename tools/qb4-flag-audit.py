# Stage Q, Q-b4 (V13 / Q10): the linesman's flag in the library's pictures, at each size.
# For every flag picture (pose, frame, heading): is there a pole, and is the cloth joined to the figure, or a separate piece?
# And does the cloth touch the edge of its cell (cut by it)?
#   python3 tools/qb4-flag-audit.py assets/matchday/isometric/D [--list]
# Nothing is changed. (Stage Q, Q-b4: John, 11 December 2026: "Review the linesman's flagpole visibility at smaller picture sizes, Q10.")
import json, os, sys
import numpy as np
from PIL import Image
D = sys.argv[1]; LIST = '--list' in sys.argv
MATS = ['SKIN','HAIR','SHIRT','TRIM','SHORTS','SOCKS','BOOTS','GLOVE','EYE','CARD','LINE','COAT','HAT','SCARF']
GLOVE, CARD = MATS.index('GLOVE'), MATS.index('CARD')
def comps(mask):
    # 8-connected components of a small boolean mask
    H, W = mask.shape; lab = -np.ones((H, W), int); n = 0
    for y in range(H):
        for x in range(W):
            if mask[y, x] and lab[y, x] < 0:
                st = [(y, x)]; lab[y, x] = n
                while st:
                    cy, cx = st.pop()
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and lab[ny, nx] < 0: lab[ny, nx] = n; st.append((ny, nx))
                n += 1
    return lab, n
tot = {}
for spr in (24, 16, 12):
    meta = json.load(open(os.path.join(D, f'blender-{spr}.json'))); dirs = meta['dirs']
    sh = np.array(Image.open(os.path.join(D, f'blender-{spr}.png')).convert('RGBA'))
    rows = [r for r in meta['rows'] if r[0].split('|')[0].startswith('flag')]
    n = nopole = apart = cut = 0; lists = {'nopole': [], 'apart': [], 'cut': []}
    for k, y0, cw, ch, up, x0 in rows:
        for c, d in enumerate(dirs):
            cell = sh[y0:y0 + ch, x0 + c*cw:x0 + (c + 1)*cw]; a = cell[..., 3] > 0; m = cell[..., 0] >> 4
            cloth = a & (m == CARD); pole = a & (m == GLOVE); n += 1; name = f'{k.rsplit("|", 1)[0]} {d}'
            if not cloth.any(): continue
            if not pole.any(): nopole += 1; lists['nopole'].append(name)
            lab, nc = comps(a)
            # the piece the cloth is in: does it hold anything of the man himself (anything but cloth and pole)?
            body = a & ~cloth & ~pole; ids = set(lab[cloth].tolist()); joined = any((body & (lab == i)).any() for i in ids)
            if not joined: apart += 1; lists['apart'].append(name)
            ys, xs = np.nonzero(cloth)
            if xs.min() == 0 or xs.max() == cw - 1 or ys.min() == 0 or ys.max() == ch - 1: cut += 1; lists['cut'].append(name)
    print(f'size {spr}: {len(rows)} flag rows, {n} pictures; no pole pixel at all {nopole}; the cloth a separate piece from the man {apart}; the cloth touching the edge of its cell {cut}')
    if LIST:
        for key in ('nopole', 'apart', 'cut'): print(f'   {key}: ' + ', '.join(lists[key]))
