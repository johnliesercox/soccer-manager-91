# Stage Q, the artwork review (14 December 2026; ARTWORK-REVIEW-STAGE-Q.md): contact sheets of the open items among the Blender
# player pictures, made straight from the game's own sheets and coloured as the game colours them (a kit's two colours, a
# pattern's bit in the sheet's blue channel; the shading steps are this script's own approximation of the game's), at the three
# sizes, enlarged. They are not screenshots of a match.
#   python3 tools/artwork-review-sheet.py assets/matchday/isometric/D <out dir>
# writes artwork-review-pictures.png (A boots from behind, B a striped shirt side on, C hoops on a body laid out),
# artwork-review-stripes.png (a striped man standing and running from four sides, at 24 and 12 pixels a metre) and
# artwork-review-hoops-check.png (every laid-out pose of an outfield player in a hooped shirt, from three sides, at 24).
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1]; OUTDIR = sys.argv[2]; os.makedirs(OUTDIR, exist_ok=True); OUT = os.path.join(OUTDIR, 'artwork-review-pictures.png')
MATS = ['SKIN','HAIR','SHIRT','TRIM','SHORTS','SOCKS','BOOTS','GLOVE','EYE','CARD','LINE','COAT','HAT','SCARF']
REF = { 'SKIN': (242,201,160), 'HAIR': (40,30,25), 'SHIRT': (26,26,30), 'TRIM': (242,242,242), 'SHORTS': (242,242,242), 'SOCKS': (26,26,30), 'BOOTS': (20,20,20), 'GLOVE': (200,204,210), 'EYE': (20,20,20), 'CARD': (242,200,40), 'LINE': (28,28,34), 'COAT': (60,60,70), 'HAT': (60,60,70), 'SCARF': (200,40,40) }
RED = dict(REF, SHIRT=(200,30,36), TRIM=(245,245,245), SHORTS=(245,245,245), SOCKS=(200,30,36), HAIR=(70,45,25))
BLUE = dict(REF, SHIRT=(40,80,190), TRIM=(245,245,245), SHORTS=(245,245,245), SOCKS=(245,245,245), HAIR=(30,25,20))
CACHE = {}
def sheet(spr):
    if spr not in CACHE: CACHE[spr] = (json.load(open(os.path.join(D, f'blender-{spr}.json'))), np.array(Image.open(os.path.join(D, f'blender-{spr}.png')).convert('RGBA')))
    return CACHE[spr]
def cell(spr, key, d, kit, bit):
    meta, sh = sheet(spr)
    for k, y0, cw, ch, up, x0 in meta['rows']:
        if k == key:
            c = meta['dirs'].index(d); a = sh[y0:y0 + ch, x0 + c*cw:x0 + (c + 1)*cw]; out = np.zeros((ch, cw, 4), np.uint8)
            m = (a[..., 0] >> 4).astype(int); tone = np.clip(np.round((a[..., 1].astype(int) - 20)/40), 0, 4); pat = np.maximum(0, a[..., 2].astype(int) - 128) & 7
            m = np.where((m == 2) & ((pat & bit) > 0), 3, m)          # a shirt pixel under the pattern asked for takes the kit's second colour, as in the game
            count = {}
            for i, name in enumerate(MATS):
                sel = (a[..., 3] > 0) & (m == i); count[name] = int(sel.sum()); base = np.array(kit[name])
                for tI in range(5):
                    s2 = sel & (tone == tI); f = 0.55 + 0.1125*tI
                    out[s2, :3] = np.clip(base*f, 0, 255).astype(np.uint8); out[s2, 3] = 255
            return Image.fromarray(out), count
    raise KeyError(key)
# (label, key, heading, kit, pattern bit, sizes)
GROUPS = [
 ('A. Boots at the smallest size: a man seen from behind', [
   ('walking away from the camera: the frame of the walk with no boot pixel at 12', 'qwalk|4|0', 'N', RED, 0),
   ('the same walk two frames on: boots there at every size', 'qwalk|7|0', 'N', RED, 0),
   ('stopping from a walk, from behind', 'qstop|1|0', 'N', RED, 0),
   ('striking the ball, from behind', 'kick|2|0', 'N', RED, 0)]),
 ('B. Stripes at the smallest size: a man seen side on', [
   ('running, seen from his right: stripes on under a fifth of the shirt at 12', 'qrun|1|0', 'E', RED, 1),
   ('the same run, from his left: stripes on four fifths of it', 'qrun|7|0', 'W', RED, 1),
   ('running, seen from in front: as it should be', 'qrun|1|0', 'S', RED, 1)]),
 ('C. Hoops on a body laid out (the painted library ran them along the body)', [
   ('a slide tackle in a hooped shirt', 'slide|1|0', 'E', BLUE, 2),
   ('a diving header at the contact, side on', 'divehead|1|0', 'E', BLUE, 2),
   ('a diving header taking off towards the camera (the audit reads "no hoops")', 'divehead|0|0', 'S', BLUE, 2),
   ('standing, for comparison', 'idle|0|0', 'S', BLUE, 2)]),
]
Z = { 24: 5, 16: 7, 12: 9 }; SIZES = (24, 16, 12)
rows = []
for title, items in GROUPS:
    rows.append(('title', title))
    for label, key, d, kit, bit in items:
        ims = []; notes = []
        for spr in SIZES:
            im, cnt = cell(spr, key, d, kit, bit); ims.append(im.resize((im.width*Z[spr], im.height*Z[spr]), Image.NEAREST))
            notes.append(f"boots {cnt['BOOTS']} px" if title.startswith('A') else f"shirt {cnt['SHIRT']} + second colour {cnt['TRIM']} px")
        rows.append(('item', label, key, d, ims, notes))
colW = [max(r[4][c].width for r in rows if r[0] == 'item') + 30 for c in range(3)]; X0 = 16; W = X0 + sum(colW) + 16
H = 44 + sum(34 if r[0] == 'title' else max(b.height for b in r[4]) + 62 for r in rows)
img = Image.new('RGB', (W, H), (46, 125, 62)); dr = ImageDraw.Draw(img)
x = X0
for c, spr in enumerate(SIZES): dr.text((x + 6, 10), f'{spr} pixels a metre' + (' (desktop close)' if spr == 24 else ' (phone close, desktop wide)' if spr == 16 else ' (phone wide)') + f', enlarged {Z[spr]} times', fill=(255, 255, 255)); x += colW[c]
y = 34
for r in rows:
    if r[0] == 'title': dr.rectangle([8, y, W - 8, y + 26], fill=(30, 90, 44)); dr.text((16, y + 7), r[1], fill=(255, 255, 255)); y += 34; continue
    _, label, key, d, ims, notes = r; h = max(b.height for b in ims) + 62
    dr.rectangle([8, y, W - 8, y + h - 8], outline=(90, 160, 100)); dr.text((16, y + 6), f'{label}   [{key.rsplit("|", 1)[0].replace("|", " frame ")}, heading {d}]', fill=(255, 255, 255)); x = X0
    for c in range(3): b = ims[c]; img.paste(b, (x + (colW[c] - b.width)//2, y + 28), b); dr.text((x + 8, y + h - 26), notes[c], fill=(220, 240, 220)); x += colW[c]
    y += h
img.save(OUT); print('wrote', OUT, img.size)

# ---- a striped man from four sides, at the largest and smallest sizes
def grid(tiles, across, out):
    cw = max(t[1].width for t in tiles) + 12; ch = max(t[1].height for t in tiles) + 26
    im2 = Image.new('RGB', (cw*across, ch*((len(tiles) + across - 1)//across)), (46, 125, 62)); d2 = ImageDraw.Draw(im2)
    for i, (lab, im) in enumerate(tiles):
        x = (i % across)*cw; y = (i//across)*ch; d2.text((x + 4, y + 4), lab, fill=(255, 255, 255)); im2.paste(im, (x + 6, y + 20), im)
    im2.save(out); print('wrote', out, im2.size)
tiles = []
for spr, z in ((24, 6), (12, 10)):
    for k in ('idle|0|0', 'qrun|1|0', 'qrun|7|0'):
        for d in ('S', 'E', 'N', 'W'):
            im, c = cell(spr, k, d, RED, 1); tiles.append((f'{spr} {k} {d} shirt {c["SHIRT"]} second {c["TRIM"]}', im.resize((im.width*z, im.height*z), Image.NEAREST)))
grid(tiles, 4, os.path.join(OUTDIR, 'artwork-review-stripes.png'))
# ---- every laid-out pose of an outfield player in a hooped shirt, from three sides
have = set(r[0] for r in sheet(24)[0]['rows']); tiles = []
for k in ('slide|0|0', 'slide|1|0', 'getup|0|0', 'getup|1|0', 'divehead|1|0', 'divehead|2|0', 'bicycle|1|0', 'bicycle|2|0', 'kneeslide|0|0', 'kneeslide|1|0', 'lunge|0|0', 'scramble|1|0'):
    if k not in have: raise KeyError(k)
    for d in ('E', 'SW', 'N'):
        im, c = cell(24, k, d, BLUE, 2); tiles.append((k + ' ' + d, im.resize((im.width*4, im.height*4), Image.NEAREST)))
grid(tiles, 6, os.path.join(OUTDIR, 'artwork-review-hoops-check.png'))
