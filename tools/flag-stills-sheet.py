# Stage Q, the artwork review (15 December 2026): the stills that tools/flag-shots.js took of the same moments in builds of the
# game with different flag pictures, set side by side. John: "I particularly want to see the flag down and on the move at actual
# phone size, plus a before-and-after of the raised flag in the disallowed-goal cut."
#   python3 tools/flag-stills-sheet.py <out.png> "<title>" [--full] [--zoom N] --moments name,name,... "LABEL=<stills folder>" ...
# Each moment is a row and each build a column. A cell is the stage as the game drew it, one picture pixel to one screen pixel
# (the whole stage with --full, otherwise the part of it round the linesman), and beside it the linesman enlarged. Which
# linesman is meant is read from the moment's name (L1 the far side, L2 the near side; the cut: the one with his flag raised),
# and where he stands from the stills' own record (drawn.json). Nothing is changed.
import json, os, sys
from PIL import Image, ImageDraw
A = sys.argv[1:]; OUT, TITLE = A[0], A[1]; FULL = '--full' in A; ZOOM = int(A[A.index('--zoom') + 1]) if '--zoom' in A else 4
MOMENTS = A[A.index('--moments') + 1].split(','); SETS = [tuple(a.split('=', 1)) for a in A[2:] if '=' in a and not a.startswith('--')]
BG, BAR, WHITE, PALE = (28, 60, 34), (20, 44, 26), (255, 255, 255), (214, 232, 214)
SAID = { 'flagidle': 'standing, flag down', 'flagjog': 'jogging, flag down', 'flagqrun': 'running, flag down', 'flagside': 'side-stepping, flag down', 'flagup': 'flag raised', 'flagpoint': 'flag held out', 'flagwave': 'flag waved' }
def linesman(rec, name):
    ls = rec['lines']
    if name == 'cut': return next(l for l in ls if l['pose'] == 'flagup')
    key = 'line:' + name.rsplit('-', 1)[1]; return next(l for l in ls if l['key'] == key)
cells = []
for name in MOMENTS:
    row = []
    for label, folder in SETS:
        rec = next(m for m in json.load(open(os.path.join(folder, 'drawn.json')))['moments'] if m['name'] == name); im = Image.open(os.path.join(folder, name + '.png')).convert('RGB'); l = linesman(rec, name)
        row.append((label, rec, l, im))
    cells.append((name, row))
# the part of the stage shown at actual size, and the part enlarged (a man is about 2 m tall: 2*P pixels; the flag reaches a metre and a half from him)
def parts(rec, l, im):
    P = rec['P']; W, H = im.size
    ex0, ey0, ex1, ey1 = l['sx'] - int(1.6*P), l['sy'] - int(3.1*P), l['sx'] + int(1.6*P), l['sy'] + int(0.45*P)
    if FULL: view = (0, 0, W, H)
    else:
        vw, vh = min(W, 200), min(H, 200); x0 = max(0, min(W - vw, l['sx'] - vw//2)); y0 = max(0, min(H - vh, l['sy'] - int(vh*0.62))); view = (x0, y0, x0 + vw, y0 + vh)
    return view, (ex0, ey0, ex1, ey1)
PAD = 10; widths = []; heights = []
for name, row in cells:
    hs = []
    for i, (label, rec, l, im) in enumerate(row):
        view, big = parts(rec, l, im); w = (view[2] - view[0]) + 8 + (big[2] - big[0])*ZOOM; h = max(view[3] - view[1], (big[3] - big[1])*ZOOM)
        if len(widths) <= i: widths.append(w)
        widths[i] = max(widths[i], w); hs.append(h)
    heights.append(max(hs))
W = PAD + sum(w + PAD for w in widths); H = 34 + sum(h + 44 for h in heights) + PAD
img = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(img); dr.text((PAD, 8), TITLE, fill=WHITE); y = 30
for (name, row), rh in zip(cells, heights):
    rec0, l0 = row[0][1], row[0][2]
    dr.rectangle([6, y, W - 6, y + 20], fill=BAR); dr.text((PAD, y + 4), f"{rec0['teams']}: the {'far-side' if l0['key'].endswith('L1') else 'near-side'} linesman, {SAID.get(l0['pose'], l0['pose'])}{', in the cut to him' if name == 'cut' else ''}. Drawn at {rec0['P']} pixels a metre.", fill=WHITE); y += 24; x = PAD
    for i, (label, rec, l, im) in enumerate(row):
        view, big = parts(rec, l, im); dr.text((x, y), label, fill=PALE)
        a = im.crop(view); img.paste(a, (x, y + 16)); b = im.crop(big).resize(((big[2] - big[0])*ZOOM, (big[3] - big[1])*ZOOM), Image.NEAREST); img.paste(b, (x + a.width + 8, y + 16))
        # a faint box on the actual-size picture round what is enlarged
        dr.rectangle([x + big[0] - view[0], y + 16 + big[1] - view[1], x + big[2] - view[0], y + 16 + big[3] - view[1]], outline=(255, 255, 255)) if FULL else None
        x += widths[i] + PAD
    y += rh + 20
img.save(OUT); print('wrote', OUT, img.size)
