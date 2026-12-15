# Stage Q, the artwork review (15 December 2026): the sample of the linesman's flag for John's choice of pole. "Please show the
# current flag alongside the candidate poles at all three sizes. I particularly want to see the flag down and on the move at
# actual phone size."
#   python3 tools/flag-sample.py <out dir> "LABEL=<sheets folder>[=<the pole's width in cm>]" ... [--direction "LABEL=<folder>" "LABEL=<folder>"]
#                                                                                                   (the first is the game's own)
# Writes, from the sheets themselves, coloured by the game's own rule (src/matchday/iso-assets.js: the referee's kit, the tone
# table), on the pitch's green:
#   flag-sample-size-24.png, -16.png, -12.png   eight flag pictures at one size, each set of sheets a column, enlarged, with the
#                                               picture at its actual size beside it
#   flag-sample-phone-actual-size.png           the flag down, standing and on the move (the jog and the run, every other frame),
#                                               at the two sizes a phone draws (16 close, 12 wide): actual size, and enlarged
#   flag-sample-on-the-move-16.gif, -12.gif     the jog and the run playing, actual size and enlarged, a column for each set
#   flag-sample-pole-direction.png              with --direction: the poses in which the way the pole points shows, from two sets
#                                               of sheets (the pole upright as it has been; the pole from his hand to its tip)
# For the closeout of the replacement (John, 15 December 2026, 11:41: "please include a before-and-after at actual phone size for
# the flag down, held out and raised. I'd like to confirm that the pole joins the hand to the cloth and that the cloth is
# complete across all three sizes"):
#   python3 tools/flag-sample.py <out dir> --before-after "LABEL=<the archive of the rows as they were>" "LABEL=<the game's sheets>"
#   flag-before-after-size-24.png, -16.png, -12.png   every pose in the headings the game draws it in, the picture as it was and as
#                                               it is side by side, each enlarged with its actual size beside it
# Nothing is changed. These are not screenshots of a match (the cut and the phone views in a match are made by the game itself).
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
OUT = sys.argv[1]; ARGS = sys.argv[2:]; DIRN = []; BA = []
if '--before-after' in ARGS: i = ARGS.index('--before-after'); BA = [tuple(a.split('=')[:2]) for a in ARGS[i + 1:i + 3]]; ARGS = ARGS[:i]
if '--direction' in ARGS: i = ARGS.index('--direction'); DIRN = [tuple(a.split('=')[:2]) for a in ARGS[i + 1:]]; ARGS = ARGS[:i]
SETS = [(a.split('=')[0], a.split('=')[1]) for a in ARGS]; CM = { a.split('=')[0]: float(a.split('=')[2]) for a in ARGS if len(a.split('=')) > 2 }; os.makedirs(OUT, exist_ok=True)
MATS = ['SKIN','HAIR','SHIRT','TRIM','SHORTS','SOCKS','BOOTS','GLOVE','EYE','CARD','LINE','COAT','HAT','SCARF']
hexrgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
# the referee's kit as the game dresses him (iso-sprites.js REF_KIT; iso-assets.js paletteFor): the pole is GLOVE, the cloth CARD
BASE = { 'SKIN': '#F2C9A0', 'HAIR': '#1C1C1C', 'SHIRT': '#1A1A1A', 'TRIM': '#F2F2F2', 'SHORTS': '#F2F2F2', 'SOCKS': '#1A1A1A', 'BOOTS': '#1A1A1A', 'GLOVE': '#E6E6E6', 'EYE': '#101010', 'CARD': '#F7D117', 'LINE': '#14161C', 'COAT': '#444444', 'HAT': '#333333', 'SCARF': '#C8102E' }
def tone(base, k, K=5):
    f = -0.42 + (k/(K - 1))*0.70
    return tuple(max(0, min(255, int(round(x + (255 - x)*f if f > 0 else x*(1 + f))))) for x in hexrgb(base))
TABLE = np.zeros((len(MATS), 8, 3), np.uint8)
for m, name in enumerate(MATS):
    for k in range(8): TABLE[m, k] = hexrgb(BASE[name]) if name in ('LINE', 'EYE') else tone(BASE[name], min(k, 4))
GRASS = [(62, 140, 62), (56, 130, 57)]        # two stripes of the pitch
CACHE = {}
def sheet(folder, spr):
    if (folder, spr) not in CACHE: CACHE[(folder, spr)] = (json.load(open(os.path.join(folder, f'blender-{spr}.json'))), np.array(Image.open(os.path.join(folder, f'blender-{spr}.png')).convert('RGBA')))
    return CACHE[(folder, spr)]
def picture(folder, spr, key, d):
    """the picture as the game colours it (RGBA), and its feet point in it"""
    meta, sh = sheet(folder, spr)
    for k, y0, cw, ch, up, x0 in meta['rows']:
        if k == key:
            c = meta['dirs'].index(d); a = sh[y0:y0 + ch, x0 + c*cw:x0 + (c + 1)*cw]; on = a[..., 3] > 0
            m = np.minimum(a[..., 0] >> 4, len(MATS) - 1); t = np.clip(np.rint((a[..., 1].astype(int) - 20)/40), 0, 7).astype(int)
            out = np.zeros(a.shape, np.uint8); out[..., :3] = TABLE[m, t]; out[..., 3] = np.where(on, 255, 0); out[~on] = 0
            return Image.fromarray(out), (cw//2, up)
    raise KeyError(key)
def on_grass(im, feet, box, zoom=1, stripe=0):
    """the picture on a patch of grass box = (w, h, feet x, feet y) in picture pixels, enlarged zoom times"""
    w, h, fx, fy = box; g = Image.new('RGB', (w, h), GRASS[stripe]); g.paste(im, (fx - feet[0], fy - feet[1]), im)
    return g.resize((w*zoom, h*zoom), Image.NEAREST) if zoom != 1 else g
WHITE, PALE = (255, 255, 255), (214, 232, 214); BG = (28, 60, 34); BAR = (20, 44, 26)
SIZE_SAID = { 24: '24 pixels a metre: a desktop\'s close view (the cut on a desktop)', 16: '16 pixels a metre: a phone\'s close view (the cut on a phone), a desktop\'s wide view', 12: '12 pixels a metre: a phone\'s wide view' }
# the pictures the game draws most, by a count over 40 matches' highlights on a desktop stage (tools/flag-shots.js find): the
# far-side linesman is drawn facing SW, the near-side linesman facing NE (and W and E when play is level with him); along
# the line they move NW and SE
ROWS = [('standing, flag down, far side', 'flagidle|0|0', 'SW'), ('standing, flag down, near side', 'flagidle|0|0', 'NE'), ('standing, flag down, side on', 'flagidle|0|0', 'W'),
        ('jogging, flag down', 'flagjog|2|0', 'SE'), ('running, flag down', 'flagqrun|5|0', 'NW'), ('side-stepping, flag down', 'flagside|1|0', 'NW'),
        ('flag raised, far side (the cut is drawn from S or SW)', 'flagup|0|0', 'SW'), ('flag raised, near side', 'flagup|0|0', 'NE'),
        ('flag held out, far side (an offside\'s place; a throw-in)', 'flagpoint|1|0', 'SW'), ('flag held out, near side', 'flagpoint|1|0', 'NE')]
SHIFT = { ('flagpoint', 'SW'): 0.5, ('flagpoint', 'NE'): -0.5 }      # metres the man is moved across his patch of grass, so that a flag held out is not cut by the patch's edge
def size_sheet(spr):
    # a row for each set of sheets, a column for each picture: the same picture is compared down a column
    zoom = { 24: 3, 16: 5, 12: 7 }[spr]; half = int(1.5*spr); up = int(3.1*spr); down = int(0.45*spr); box = (2*half, up + down, half, up)
    cw = box[0]*zoom + box[0] + 22; rh = box[1]*zoom + 34; LAB = 12; W = LAB + cw*len(ROWS) + 8; H = 86 + rh*len(SETS) + 8
    img = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(img); dr.text((LAB, 8), f'The linesman\'s flag at {SIZE_SAID[spr]}. Each picture is enlarged {zoom} times, with its actual size to the right of it. A row for each pole; the same picture down each column.', fill=WHITE)
    for c, (said, key, d) in enumerate(ROWS):
        words = said.split(' ('); dr.text((LAB + c*cw, 30), words[0], fill=PALE); dr.text((LAB + c*cw, 44), ('(' + words[1]) if len(words) > 1 else '', fill=PALE); dr.text((LAB + c*cw, 58), f'[{key.rsplit("|", 1)[0].replace("|", " frame ")}, heading {d}]', fill=(150, 190, 150))
    for r, (label, folder) in enumerate(SETS):
        y = 80 + r*rh; dr.rectangle([8, y, W - 8, y + 22], fill=BAR); dr.text((LAB + 4, y + 5), label + (f': {CM[label]*spr/100:.1f} of a pixel across at this size' if label in CM and CM[label]*spr/100 < 0.95 else f': {CM[label]*spr/100:.1f} pixels across at this size' if label in CM else ''), fill=WHITE)
        for c, (said, key, d) in enumerate(ROWS):
            im, feet = picture(folder, spr, key, d); x = LAB + c*cw; bx = (box[0], box[1], box[2] + int(SHIFT.get((key.split('|')[0], d), 0)*spr), box[3])
            img.paste(on_grass(im, feet, bx, zoom, c % 2), (x, y + 28)); img.paste(on_grass(im, feet, bx, 1, c % 2), (x + box[0]*zoom + 6, y + 28 + box[1]*zoom - box[1]))
    p = os.path.join(OUT, f'flag-sample-size-{spr}.png'); img.save(p); print('wrote', p, img.size)
MOVES = [('standing, far side', [('flagidle|0|0', 'SW')]), ('near side', [('flagidle|0|0', 'NE')]), ('side on', [('flagidle|0|0', 'W')]),
         ('jogging right (SE), four frames of the stride', [(f'flagjog|{f}|0', 'SE') for f in range(0, 12, 3)]), ('jogging left (NW)', [(f'flagjog|{f}|0', 'NW') for f in range(0, 12, 3)]),
         ('running right (SE)', [(f'flagqrun|{f}|0', 'SE') for f in range(0, 12, 3)]), ('running left (NW)', [(f'flagqrun|{f}|0', 'NW') for f in range(0, 12, 3)]),
         ('side-stepping, two frames', [(f'flagside|{f}|0', 'NW') for f in (0, 1)])]
def phone_sheet():
    Z = 3; blocks = []
    for spr in (16, 12):
        half = int(1.25*spr); up = int(2.2*spr); down = int(0.45*spr); box = (2*half, up + down, half, up)
        for zoom in (1, Z):
            rows = []
            for label, folder in SETS:
                strip = []
                for said, frames in MOVES:
                    for i, (key, d) in enumerate(frames): im, feet = picture(folder, spr, key, d); strip.append(on_grass(im, feet, box, zoom, 0))
                    strip.append(None)
                rows.append((label, strip))
            blocks.append((spr, zoom, box, rows))
    LAB = 330; W = LAB + max(sum((s.width + 2) if s is not None else 10 for s in b[3][0][1]) for b in blocks) + 16
    H = 52 + sum(34 + len(b[3])*(b[2][1]*b[1] + 6) + 10 for b in blocks); img = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(img)
    dr.text((12, 8), 'The flag down, standing and on the move, at the two sizes a phone draws.', fill=WHITE); dr.text((12, 24), 'Left to right: ' + '; '.join(m[0] for m in MOVES) + '.', fill=PALE); y = 46
    for spr, zoom, box, rows in blocks:
        dr.rectangle([8, y, W - 8, y + 24], fill=BAR); dr.text((14, y + 6), f'{SIZE_SAID[spr]}: ' + ('ACTUAL SIZE (one picture pixel to one screen pixel: view this file at 100%)' if zoom == 1 else f'the same pictures enlarged {zoom} times'), fill=WHITE); y += 34
        for label, strip in rows:
            dr.text((12, y + (box[1]*zoom)//2 - 6), label, fill=PALE); x = LAB
            for s in strip:
                if s is None: x += 10; continue
                img.paste(s, (x, y)); x += s.width + 2
            y += box[1]*zoom + 6
        y += 10
    p = os.path.join(OUT, 'flag-sample-phone-actual-size.png'); img.save(p); print('wrote', p, img.size)
def move_gif(spr):
    Z = 4; half = int(1.25*spr); up = int(2.2*spr); down = int(0.45*spr); box = (2*half, up + down, half, up); PAD = 10
    kinds = [('jog', 'flagjog', 'SE'), ('jog', 'flagjog', 'NW'), ('run', 'flagqrun', 'SE'), ('run', 'flagqrun', 'NW')]
    colw = max(len(kinds)*(box[0] + 4), len(kinds)*(box[0]*Z + 4)) + PAD; W = PAD + colw*len(SETS); H = 46 + box[1] + 26 + box[1]*Z + 10; frames = []
    for f in range(12):
        img = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(img); dr.text((PAD, 6), f'{SIZE_SAID[spr]}. Jog right, jog left, run right, run left. Top: actual size. Below: enlarged {Z} times.', fill=WHITE)
        for c, (label, folder) in enumerate(SETS):
            x0 = PAD + c*colw; dr.text((x0, 26), label, fill=PALE)
            for i, (_, pose, d) in enumerate(kinds):
                im, feet = picture(folder, spr, f'{pose}|{f}|0', d); img.paste(on_grass(im, feet, box, 1), (x0 + i*(box[0] + 4), 46)); img.paste(on_grass(im, feet, box, Z), (x0 + i*(box[0]*Z + 4), 46 + box[1] + 26))
        frames.append(img)
    p = os.path.join(OUT, f'flag-sample-on-the-move-{spr}.gif'); frames[0].save(p, save_all=True, append_images=frames[1:], duration=70, loop=0); print('wrote', p, frames[0].size)
DIRROWS = [('held out, high', 'flagpoint|0|0'), ('held out, level', 'flagpoint|1|0'), ('held out, low', 'flagpoint|2|0'), ('flag down, standing', 'flagidle|0|0'), ('flag down, jogging', 'flagjog|2|0'), ('waved', 'flagwave|0|0'), ('raised', 'flagup|0|0')]
DIRHEADS = ['SW', 'NE']
def direction_sheet():
    # for each size, a row for each of the two sets; a block of columns for each pose, a column for each heading
    blocks = []; LAB = 12
    for spr in (24, 16, 12):
        zoom = { 24: 3, 16: 4, 12: 5 }[spr]; half = int(1.6*spr); up = int(3.2*spr); down = int(0.45*spr); blocks.append((spr, zoom, (2*half, up + down, half, up)))
    W = LAB + max(len(DIRROWS)*(len(DIRHEADS)*(b[2][0]*b[1] + 2) + 12) for b in blocks) + 8; H = 52 + sum(58 + len(DIRN)*(b[2][1]*b[1] + 24) + 12 for b in blocks)
    img = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(img); dr.text((LAB, 8), 'Which way the pole points. Top row of each pair: upright, as it has been drawn since Stage D. Bottom row: from his hand to its tip, as it was designed.', fill=WHITE)
    dr.text((LAB, 24), 'Each pose as the game draws the far-side linesman (heading SW, the left of each pair) and the near-side linesman (heading NE, the right).', fill=PALE); y = 46
    for spr, zoom, box in blocks:
        dr.rectangle([8, y, W - 8, y + 22], fill=BAR); dr.text((LAB + 4, y + 5), f'{SIZE_SAID[spr]}, enlarged {zoom} times', fill=WHITE); y += 28; bw = len(DIRHEADS)*(box[0]*zoom + 2) + 12
        for c, (said, key) in enumerate(DIRROWS): dr.text((LAB + c*bw, y), said, fill=PALE); dr.text((LAB + c*bw, y + 13), 'far side, near side', fill=(150, 190, 150))
        y += 30
        for label, folder in DIRN:
            dr.text((LAB, y), label, fill=WHITE); y += 16
            for c, (said, key) in enumerate(DIRROWS):
                for i, d in enumerate(DIRHEADS): im, feet = picture(folder, spr, key, d); bx = (box[0], box[1], box[2] + int(SHIFT.get((key.split('|')[0], d), 0)*spr), box[3]); img.paste(on_grass(im, feet, bx, zoom, i % 2), (LAB + c*bw + i*(box[0]*zoom + 2), y))
            y += box[1]*zoom + 8
        y += 12
    p = os.path.join(OUT, 'flag-sample-pole-direction.png'); img.save(p); print('wrote', p, img.size)
# the closeout's before-and-after: the poses in the headings the game was seen to draw them in (counts over the highlights of 110
# matches on a phone stage and 40 on a desktop stage, tools/flag-shots.js find), and the raised flag from in front as in the cut
GROUPS = [('THE FLAG DOWN', [('standing, far side', 'flagidle|0|0', 'SW'), ('standing, near side', 'flagidle|0|0', 'NE'), ('standing, side on (far side)', 'flagidle|0|0', 'W'), ('standing, side on (near side)', 'flagidle|0|0', 'E'),
                             ('side-stepping, far side', 'flagside|1|0', 'NW'), ('side-stepping, near side', 'flagside|1|0', 'SE'), ('jogging left', 'flagjog|2|0', 'NW'), ('jogging right', 'flagjog|2|0', 'SE'),
                             ('running left', 'flagqrun|5|0', 'NW'), ('running right', 'flagqrun|5|0', 'SE')]),
          ('THE FLAG HELD OUT', [('level, far side', 'flagpoint|1|0', 'SW'), ('level, near side', 'flagpoint|1|0', 'NE'), ('high, far side', 'flagpoint|0|0', 'SW'), ('high, near side', 'flagpoint|0|0', 'NE'),
                                 ('low, far side', 'flagpoint|2|0', 'SW'), ('low, near side', 'flagpoint|2|0', 'NE'), ('high along the line, at a throw-in', 'flagpoint|0|0', 'NW'), ('high along the line, at a throw-in', 'flagpoint|0|0', 'SE')]),
          ('THE FLAG RAISED', [('far side', 'flagup|0|0', 'SW'), ('near side', 'flagup|0|0', 'NE'), ('from in front, as in the cut', 'flagup|0|0', 'S')]),
          ('THE FLAG WAVED', [('far side', 'flagwave|0|0', 'SW'), ('near side', 'flagwave|0|0', 'NE')])]
BASHIFT = { ('flagpoint', 'SW'): 0.55, ('flagpoint', 'NE'): -0.55, ('flagpoint', 'NW'): 0.2, ('flagpoint', 'SE'): -0.2, ('flagwave', 'SW'): 0.3, ('flagwave', 'NE'): -0.3 }
def before_after(spr):
    zoom = { 24: 3, 16: 4, 12: 5 }[spr]; half = int(1.55*spr); up = int(3.35*spr); down = int(0.45*spr); box = (2*half, up + down, half, up); PER = 4; LAB = 12
    pw = 2*(box[0]*zoom + 4 + box[0]) + 26; ph = box[1]*zoom + 46; lines = sum(1 + (len(g[1]) + PER - 1)//PER*0 for g in GROUPS)
    H = 52 + sum(30 + ((len(g[1]) + PER - 1)//PER)*ph for g in GROUPS) + 8; W = LAB + PER*pw + 8
    img = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(img)
    dr.text((LAB, 8), f'The linesman\'s flag before and after, at {SIZE_SAID[spr]}.', fill=WHITE)
    dr.text((LAB, 24), f'In each pair: left, {BA[0][0]}; right, {BA[1][0]}. Each picture is enlarged {zoom} times with its ACTUAL SIZE beside it (view this file at 100%).', fill=PALE); y = 48
    for title, pics in GROUPS:
        dr.rectangle([8, y, W - 8, y + 22], fill=BAR); dr.text((LAB + 4, y + 5), title, fill=WHITE); y += 30
        for i, (said, key, d) in enumerate(pics):
            x = LAB + (i % PER)*pw; yy = y + (i//PER)*ph; dr.text((x, yy), f'{said}  [{key.rsplit("|", 1)[0].replace("|", " frame ")}, heading {d}]', fill=PALE)
            bx = (box[0], box[1], box[2] + int(BASHIFT.get((key.split('|')[0], d), 0)*spr), box[3])
            for j, (label, folder) in enumerate(BA):
                im, feet = picture(folder, spr, key, d); xx = x + j*(box[0]*zoom + 4 + box[0] + 10)
                img.paste(on_grass(im, feet, bx, zoom, j), (xx, yy + 16)); img.paste(on_grass(im, feet, bx, 1, j), (xx + box[0]*zoom + 4, yy + 16 + box[1]*zoom - box[1]))
        y += ((len(pics) + PER - 1)//PER)*ph
    p = os.path.join(OUT, f'flag-before-after-size-{spr}.png'); img.save(p); print('wrote', p, img.size)
if BA:
    for spr in (24, 16, 12): before_after(spr)
    sys.exit(0)
for spr in (24, 16, 12): size_sheet(spr)
if DIRN: direction_sheet()
phone_sheet()
for spr in (16, 12): move_gif(spr)
