#!/usr/bin/env python3
"""
Stage R: every candidate's painting as the game would draw it, at match size, a row a candidate.
  python3 -I tools/visual-rnd/stage-r/match_size_r.py --ref <Blender refs dir> --painted <dir with one folder a candidate of <stem_>-painted.png>
          --order game,blender,e0,... --labels <json of name: label> --out <dir> [--spr 24] [--zoom 4]
A painting is not what the game shows. The converter (tools/iso_paint.py) files every painted pixel under a material and one
of five tones, shrinks the cell to 24 pixels a metre and draws the outline; the game then colours material and tone from the
team's kit. This runs those same steps (the converter's own functions) on each painting, colours the result by the game's
tone rule with the test kit, and lays the candidates one under another on grass green. The row "game" is the art in the game
today, where the pose exists; the row "blender" is Blender's colour render put through the same steps, with no painter.
Nothing is written into the asset library. The paintings are downloads: they are read only as pictures.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', '..'); sys.path.insert(0, os.path.join(HERE, '..', '..'))
from iso_paint import load_ref, extract_figure, nearest_fill, classify, outline, MATS, MAT, DOWN_CLASSES, BOOST, TONES
GRASS = (58, 122, 60); LINE = (20, 22, 28)
def tone_rgb(base, k, K=5):
    u = k/(K - 1); f = -0.42 + u*0.70; t = lambda x: max(0, min(255, round(x + (255 - x)*f if f > 0 else x*(1 + f)))); return tuple(t(v) for v in base)
def colour(tmat, ttone, kit):
    h, w = tmat.shape; out = np.zeros((h, w, 4), np.uint8)
    for m in range(len(MATS)):
        for k in range(TONES):
            z = (tmat == m) & (np.clip(ttone, 0, TONES - 1) == k)
            if not z.any(): continue
            name = MATS[m]; c = LINE if name == 'LINE' else tuple(kit['EYE']) if name == 'EYE' else tone_rgb(kit.get(name, (128, 128, 128)), k)
            out[z] = (*c, 255)
    return out
def guard_heads(mat, mat_p, meta, s, ppm):
    """the head guard (a Stage R trial, not in the production converter): where Blender's figure has its back to the camera, its
    head is hair and nothing else; a painter likes to put a face there all the same. In those cells every pixel the painting
    filed as skin or eye within the head's reach is filed as hair instead. Front and side views are left alone."""
    from scipy import ndimage
    n = 0
    for cell in meta['cells']:
        x0, y0 = int(round(cell['x']*s)), int(round(cell['y']*s)); x1, y1 = int(round((cell['x'] + cell['w'])*s)), int(round((cell['y'] + cell['h'])*s))
        r = mat_p[y0:y1, x0:x1]; hair = r == MAT['HAIR']
        if hair.sum() < 30: continue
        lab, k = ndimage.label(hair); big = lab == (1 + np.argmax(ndimage.sum(hair, lab, range(1, k + 1)))); near = ndimage.binary_dilation(big, iterations=max(3, int(0.11*ppm)))
        skin = ndimage.binary_opening((r == MAT['SKIN']) | (r == MAT['EYE']), iterations=2); lab2, k2 = ndimage.label(skin & near); face = np.zeros_like(big)      # opened: the map's soft edges read as specks of skin round the hair
        for j in range(1, k2 + 1):
            comp = lab2 == j
            if (ndimage.binary_dilation(comp, iterations=2) & big).any(): face |= comp
        if face.sum()/max(1, (big | face).sum()) >= 0.08: continue      # he is not turned away
        zone = ndimage.binary_dilation(big, iterations=max(3, int(0.13*ppm))); m = mat[y0:y1, x0:x1]; hit = zone & ((m == MAT['SKIN']) | (m == MAT['EYE']))
        m[hit] = MAT['HAIR']; n += 1
    return n
def convert(refdir, stem, painted_path, spr, guard=False, raw=False):
    """the converter's steps for one painting: {(pose, frame, dir): RGBA at match size, feet (x, y) in it}; raw: the cell
    as (material, tone) arrays, as a sheet holds it, instead of in the reference kit's colours"""
    meta, mask, refmat = load_ref(refdir, stem); painted = np.array(Image.open(painted_path).convert('RGB')); H, W, _ = painted.shape; s = W/meta['width']
    mask_p = np.array(Image.fromarray(mask.astype(np.uint8)*255).resize((W, H), Image.NEAREST)) > 127
    mat_p = np.array(Image.fromarray((refmat + 1).astype(np.uint8)).resize((W, H), Image.NEAREST)).astype(np.int32) - 1
    ppm = meta['refspr']*s; figure = extract_figure(painted, meta, mask_p, s); kit = meta['kit']
    mat, tone = classify(painted, figure, nearest_fill(np.where(figure | mask_p, mat_p, -1), figure), kit); out = {}
    if guard: guard_heads(mat, mat_p, meta, s, ppm)
    for cell in meta['cells']:
        x0, y0 = int(round(cell['x']*s)), int(round(cell['y']*s)); x1, y1 = int(round((cell['x'] + cell['w'])*s)), int(round((cell['y'] + cell['h'])*s))
        cm = mat[y0:y1, x0:x1]; ct = tone[y0:y1, x0:x1]; k = spr/ppm; tw, th = max(1, int(round((x1 - x0)*k))), max(1, int(round((y1 - y0)*k)))
        has = (cm >= 0).astype(np.float32); cov = np.array(Image.fromarray(has).resize((tw, th), Image.BOX)); best = np.full((th, tw), -1, np.int32); bestc = np.zeros((th, tw), np.float32)
        for m in DOWN_CLASSES:
            c = np.array(Image.fromarray((cm == MAT[m]).astype(np.float32)).resize((tw, th), Image.BOX))*BOOST.get(m, 1.0); better = c > bestc; bestc = np.where(better, c, bestc); best = np.where(better, MAT[m], best)
        tsum = np.array(Image.fromarray((np.clip(ct, 0, TONES - 1)*has).astype(np.float32)).resize((tw, th), Image.BOX)); tmean = np.where(cov > 0, tsum/np.maximum(cov, 1e-6), 2)
        tmat, ttone = outline(np.where(cov >= 0.5, best, -1), np.rint(tmean).astype(np.int32))
        out[(cell['pose'], cell['frame'], cell['dir'])] = ((tmat, ttone) if raw else colour(tmat, ttone, kit), (cell['w']*s/2*k, cell['feet']*s*k))
    return out, meta
def game_cells(meta, spr, style='E'):
    """the cells the game draws today for this grid's poses, from the painted overrides (the generated sheet where a cell is not painted)"""
    base = os.path.join(ROOT, 'assets', 'matchday', 'isometric'); man = json.load(open(os.path.join(base, 'B', f'players-{spr}.json'))); gk = meta['cells'][0]['pose'] in ('parry', 'dive', 'catch')
    rows = man['keepers']['rows'] if gk else man['rows']; ov = np.array(Image.open(os.path.join(base, style, f"overrides-{'keepers-' if gk else ''}{spr}.png")).convert('RGBA'))
    out = {}; hair = 0 if gk else int(meta.get('hair', 0))
    for pose, frame, h, y, cw, ch, feet in rows:
        if h != hair: continue
        for i, d in enumerate(man['dirs']):
            c = ov[y:y + ch, i*cw:(i + 1)*cw]
            if (c[..., 3] > 0).sum() < 20: continue
            tmat = np.where(c[..., 3] > 0, (c[..., 0].astype(int) - 8)//16, -1); ttone = (c[..., 1].astype(int) - 20)//40
            out[(pose, frame, d)] = (colour(tmat, ttone, meta['kit']), (cw/2, feet))
    return out
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--ref', required=True); ap.add_argument('--painted', required=True); ap.add_argument('--order', required=True); ap.add_argument('--labels', default='')
    ap.add_argument('--out', required=True); ap.add_argument('--spr', type=int, default=24); ap.add_argument('--zoom', type=int, default=4); ap.add_argument('--stems', default='')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); order = a.order.split(','); labels = json.load(open(a.labels)) if a.labels else {}
    stems = sorted({ f[:-12] for c in os.listdir(a.painted) if os.path.isdir(os.path.join(a.painted, c)) for f in os.listdir(os.path.join(a.painted, c)) if f.endswith('-painted.png') })
    if a.stems: stems = [s for s in stems if s in a.stems.split(',')]
    for st in stems:
        stem = st.replace('_', '+'); meta = json.load(open(os.path.join(a.ref, stem + '.json'))); rows = []
        for c in order:
            if c == 'game': cells = game_cells(meta, a.spr)
            else:
                p = os.path.join(a.ref, stem + '-colour.png') if c == 'blender' else os.path.join(a.painted, c, st + '-painted.png')
                if not os.path.exists(p): continue
                cells, _ = convert(a.ref, stem, p, a.spr)
            keys = [(x['pose'], x['frame'], x['dir']) for x in meta['cells']]
            if not any(k in cells for k in keys): continue
            rows.append((c, [cells.get(k) for k in keys]))
        cw = max(int(np.ceil(meta['cellW']*a.spr/meta['refspr'])) + 2, 30); ch = int(np.ceil(meta['cellH']*a.spr/meta['refspr'])) + 2; n = len(meta['cells']); z = a.zoom; LW = 250
        strip = Image.new('RGB', (n*cw, len(rows)*ch), GRASS)
        for r, (_, cs) in enumerate(rows):
            for i, cell in enumerate(cs):
                if cell is None: continue
                img, (fx, fy) = cell; im = Image.fromarray(img); strip.paste(im, (int(round(i*cw + cw/2 - fx)), int(round(r*ch + ch - 3 - fy))), im)
        big = strip.resize((strip.width*z, strip.height*z), Image.NEAREST)
        sheet = Image.new('RGB', (LW + big.width + 24 + strip.width + 12, max(big.height, strip.height) + 34), (24, 24, 24)); d = ImageDraw.Draw(sheet)
        d.text((8, 8), f'{stem}: as the game would draw it. Left: enlarged {z} times. Right: actual match size.', fill=(255, 255, 255))
        sheet.paste(big, (LW, 30)); sheet.paste(strip, (LW + big.width + 24, 30))
        for r, (c, _) in enumerate(rows): d.text((8, 30 + r*ch*z + ch*z//2 - 6), labels.get(c, c), fill=(255, 255, 255))
        sheet.save(os.path.join(a.out, f'match-size-{st}.png')); strip.save(os.path.join(a.out, f'strip-{st}.png')); print(st, [c for c, _ in rows], sheet.size)
if __name__ == '__main__': main()
