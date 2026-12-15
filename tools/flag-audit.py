# Stage Q, the artwork review (15 December 2026): the linesman's flag in a set of sheets, at each size. John's aim: "a visible
# pole and complete cloth at every size". tools/qb4-flag-audit.py (Q-b4) counted the same faults in the game's sheets; it took a
# cloth touching the edge of its cell in the sheet as cut, which is right for the narrow cells of Stage D and says nothing of a
# picture trimmed to what it holds. This asks the renders themselves.
#   python3 tools/flag-audit.py <sheets folder> [--r24 <render folder[,folder]> --r16 <...> --r12 <...>] [--list]
# For every flag picture (35 rows, 8 headings, 3 sizes):
#   no pole           the picture has no pole pixel at all
#   apart             the cloth, or a piece of it, is a separate piece from the man: nothing joins it to his hand, not even the
#                     dark outline
#   gap               with the dark outline left out, nothing joins the cloth (or a piece of it) to the man: no pole pixel
#                     bridges from his hand to it, so it is held by the outline alone (the fault that is seen: a cloth with no pole)
# (Until the replacement of 15 December 2026 these two asked whether ANY of the cloth was joined, and so passed a picture in
# which one piece of the cloth is joined and another floats. They now ask it of every piece. The one such picture is the flag
# held out high seen from in front at the smallest size, where the cloth is edge on to the camera: flagpoint 0 S at 12.)
# and, where the renders the pictures were made from are given:
#   pole dropped      the render shows the pole (at least a pixel long at this size) and the picture has no pixel of it
#   cloth cut         the cloth reaches the edge of the cell it was rendered in
# Nothing is changed.
import json, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'visual-rnd', 'stage-r'))
D = sys.argv[1]; LIST = '--list' in sys.argv
def arg(n):
    return sys.argv[sys.argv.index(n) + 1].split(',') if n in sys.argv else None
REFS = { 24: arg('--r24'), 16: arg('--r16'), 12: arg('--r12') }
MATS = ['SKIN','HAIR','SHIRT','TRIM','SHORTS','SOCKS','BOOTS','GLOVE','EYE','CARD','LINE','COAT','HAT','SCARF']
GLOVE, CARD, LINE = MATS.index('GLOVE'), MATS.index('CARD'), MATS.index('LINE')
def comps(mask):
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
def render_facts(dirs, spr):
    """for each (pose, frame, heading): how long the pole is in the render, in pixels of this size, and whether the cloth reaches the cell's edge"""
    import blender_sheet_r as BS
    out = {}; frames = json.load(open(os.path.join(ROOT, 'tools/blender-library/frames-officials-flag.json')))['groups']
    for g in frames:
        d = next((x for x in dirs if os.path.exists(os.path.join(x, g['stem'] + '.json'))), None)
        if d is None: raise SystemExit(f"{g['stem']} is in none of {dirs}")
        meta, col, mat, pat, dep = BS.load(d, g['stem']); k = spr/meta['refspr']
        for c in meta['cells']:
            m = mat[c['y']:c['y'] + c['h'], c['x']:c['x'] + c['w']]; pole = m == GLOVE; cloth = m == CARD; ys, xs = np.nonzero(pole)
            ln = float(max(xs.max() - xs.min() + 1, ys.max() - ys.min() + 1)*k) if len(ys) else 0.0
            cy, cx = np.nonzero(cloth); cut = bool(len(cy) and (cx.min() == 0 or cx.max() == c['w'] - 1 or cy.min() == 0 or cy.max() == c['h'] - 1))
            fig = m >= 0; fy, fx = np.nonzero(fig); figcut = bool(len(fy) and (fx.min() == 0 or fx.max() == c['w'] - 1 or fy.min() == 0 or fy.max() == c['h'] - 1))
            out[(c['pose'], int(c['frame']), c['dir'])] = (ln, cut, figcut)
    return out
for spr in (24, 16, 12):
    meta = json.load(open(os.path.join(D, f'blender-{spr}.json'))); dirs = meta['dirs']
    sh = np.array(Image.open(os.path.join(D, f'blender-{spr}.png')).convert('RGBA'))
    rows = [r for r in meta['rows'] if r[0].split('|')[0].startswith('flag')]; facts = render_facts(REFS[spr], spr) if REFS[spr] else None
    n = nopole = apart = gap = dropped = cut = figcut = seen = polepx = 0; lists = { 'nopole': [], 'apart': [], 'gap': [], 'dropped': [], 'cut': [] }
    for k, y0, cw, ch, up, x0 in rows:
        pose, frame = k.split('|')[0], int(k.split('|')[1])
        for c, d in enumerate(dirs):
            cell = sh[y0:y0 + ch, x0 + c*cw:x0 + (c + 1)*cw]; a = cell[..., 3] > 0; m = cell[..., 0] >> 4
            cloth = a & (m == CARD); pole = a & (m == GLOVE); n += 1; name = f'{pose} {frame} {d}'; polepx += int(pole.sum())
            if not cloth.any(): continue
            if not pole.any(): nopole += 1; lists['nopole'].append(name)
            lab, nc = comps(a); body = a & (m != LINE) & ~cloth & ~pole; ids = set(lab[cloth].tolist()); joined = all((body & (lab == i)).any() for i in ids)   # (the outline round a floating piece is not the man)
            if not joined: apart += 1; lists['apart'].append(name)
            inner = a & (m != LINE); lab2, _ = comps(inner); man = inner & ~cloth & ~pole; ids2 = set(lab2[cloth].tolist())
            if not all((man & (lab2 == i)).any() for i in ids2): gap += 1; lists['gap'].append(name)
            if facts:
                ln, cc, fc = facts[(pose, frame, d)]; seen += int(ln >= 1.0); cut += int(cc); figcut += int(fc)
                if ln >= 1.0 and not pole.any(): dropped += 1; lists['dropped'].append(name)
                if cc: lists['cut'].append(name)
    said = f'size {spr}: {len(rows)} flag rows, {n} pictures; no pole pixel at all {nopole}; the cloth or a piece of it apart from the man {apart}; the cloth or a piece of it held by the outline alone, no pole bridging to it {gap}; pole pixels in all {polepx}'
    if facts: said += f'; the pole in view in the render {seen}, of those dropped from the picture {dropped}; the cloth cut by its render cell {cut} (anything of the figure at a cell\'s edge {figcut})'
    print(said)
    if LIST:
        for key in ('nopole', 'apart', 'gap', 'dropped', 'cut'):
            if lists[key]: print(f'   {key}: ' + ', '.join(lists[key]))
