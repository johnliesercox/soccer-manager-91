#!/usr/bin/env python3
"""
The Blender player library: a contact picture to look at, in a kit's colours, as the game would colour it.

  python3 tools/blender-library/contact.py --out picture.png [--dir assets/matchday/isometric/D] [--size 24] [--zoom 3]
          [--rows 'idle|0|0,walk|0|0,...' | --pose walk [--hair 0] [--gk]] [--shirt '#C8102E'] [--trim '#FFFFFF']
          [--pattern plain|stripes|hoops|quarters]

Each row of the picture is one row of the sheet: the eight headings E, SE, S, SW, W, NW, N, NE. The colours are worked
out the way src/matchday/iso-assets.js does it (five tones of each material's colour), so this is what the game draws.
Writes a PNG; nothing in the repository is changed. (Pictures are not kept in the repository outside the art folders.)
"""
import argparse, json, os
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
MATS = ['SKIN', 'HAIR', 'SHIRT', 'TRIM', 'SHORTS', 'SOCKS', 'BOOTS', 'GLOVE', 'EYE', 'CARD', 'LINE', 'COAT', 'HAT', 'SCARF']
def rgb(c): return [int(c[i:i + 2], 16) for i in (1, 3, 5)]
def tone(base, k, K=5):
    f = -0.42 + (k/(K - 1))*0.70; return [max(0, min(255, round(x + (255 - x)*f if f > 0 else x*(1 + f)))) for x in rgb(base)]
def lum(c): r, g, b = rgb(c); return (0.299*r + 0.587*g + 0.114*b)/255
def table(shirt, trim, skin='#E0AC69', hair='#4A2F1B', gk=False):
    shorts = trim
    if abs(lum(shorts) - lum(shirt)) < 0.12: shorts = '#1F2A44' if lum(shirt) > 0.5 else '#F2F2F2'
    line = '#2A2A2A' if lum(shirt) > 0.8 else '#14161C'
    base = { 'SKIN': skin, 'HAIR': hair, 'SHIRT': shirt, 'TRIM': trim, 'SHORTS': shorts, 'SOCKS': shirt, 'BOOTS': '#1A1A1A', 'GLOVE': '#E6E6E6', 'EYE': '#101010', 'CARD': '#F7D117', 'LINE': line, 'COAT': '#444444', 'HAT': '#333333', 'SCARF': '#C8102E' }
    return { (m, k): (rgb(line) if n == 'LINE' else rgb(base['EYE']) if n == 'EYE' else tone(base[n], k)) for m, n in enumerate(MATS) for k in range(5) }
def colour(cell, tab, bit):
    h, w = cell.shape[:2]; out = np.zeros((h, w, 4), np.uint8)
    for y, x in zip(*np.where(cell[..., 3] > 0)):
        m = int(cell[y, x, 0]) >> 4; k = max(0, min(4, round((int(cell[y, x, 1]) - 20)/40)))
        if bit and m == 2 and ((int(cell[y, x, 2]) - 128) & bit): m = 3
        out[y, x, :3] = tab[(m, k)]; out[y, x, 3] = 255
    return out
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--dir', default=os.path.join(ROOT, 'assets/matchday/isometric/D')); ap.add_argument('--out', required=True); ap.add_argument('--size', type=int, default=24); ap.add_argument('--zoom', type=int, default=3)
    ap.add_argument('--rows', default=''); ap.add_argument('--pose', default=''); ap.add_argument('--hair', type=int, default=0); ap.add_argument('--gk', action='store_true'); ap.add_argument('--shirt', default='#C8102E'); ap.add_argument('--trim', default='#FFFFFF'); ap.add_argument('--pattern', default='plain')
    a = ap.parse_args(); meta = json.load(open(os.path.join(a.dir, f'blender-{a.size}.json'))); sh = np.array(Image.open(os.path.join(a.dir, f'blender-{a.size}.png')).convert('RGBA')); rows = { r[0]: r for r in meta['rows'] }
    keys = [k for k in a.rows.split(',') if k] or [('gk|' if a.gk else '') + f'{a.pose}|{f}|{a.hair}' for f in range(meta['poses'][a.pose])]
    tab = table(a.shirt, a.trim); bit = { 'stripes': 1, 'hoops': 2, 'quarters': 4 }.get(a.pattern, 0); z = a.zoom
    cw = max(rows[k][2] for k in keys); ch = max(rows[k][3] for k in keys); pad = 110; img = Image.new('RGB', (pad + 8*cw*z, len(keys)*ch*z), (58, 122, 61)); dr = ImageDraw.Draw(img)
    for r, k in enumerate(keys):
        _, y, w, h, feet = rows[k][:5]; x0 = rows[k][5] if len(rows[k]) > 5 else 0; dr.rectangle([0, r*ch*z, pad - 1, (r + 1)*ch*z], fill=(24, 24, 24)); dr.text((4, r*ch*z + ch*z//2), k, fill=(240, 240, 240))
        for i in range(8):
            c = Image.fromarray(colour(sh[y:y + h, x0 + i*w:x0 + (i + 1)*w], tab, bit)).resize((w*z, h*z), Image.NEAREST); img.paste(c, (pad + i*cw*z + (cw - w)*z//2, r*ch*z + (ch - h)*z), c)
    img.save(a.out); print('wrote', a.out, img.size)
if __name__ == '__main__': main()
