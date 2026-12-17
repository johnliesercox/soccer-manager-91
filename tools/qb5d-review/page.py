# Stage Q, Q-b5d (UI14): puts the before-and-after pictures on one page for John's review. NOT PART OF THE GAME.
#   python3 tools/qb5d-review/page.py <dir of pictures.js for both builds> <dir of textmatch-fit.js --shots> <out html>   (needs Pillow)
import base64, io, sys
from PIL import Image
P = sys.argv[1].rstrip('/') + '/'; F = sys.argv[2].rstrip('/') + '/'; OUT = sys.argv[3]; SCALE = 0.5
def enc(im, q=80):
    im = im.convert('RGB'); im = im.resize((int(im.size[0]*SCALE), int(im.size[1]*SCALE)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), im.size
def p(name, cut=None):
    im = Image.open(P + name + '-384.png')
    if cut: im = im.crop((0, max(0, im.size[1] - cut), im.size[0], im.size[1]))
    return enc(im)
def f(name): return enc(Image.open(F + name + '-384x700.png'))
rows = []
def fig(label, x, before=False): return f'<figure class="{"bf" if before else "af"}"><figcaption>{label}</figcaption><img src="{x[0]}" width="{x[1][0]}" height="{x[1][1]}" alt="{label}"></figure>'
def add(title, what, figs): rows.append(f'<section><h2>{title}</h2><p>{what}</p><div class="pair">{"".join(fig(l, x, b) for l, x, b in figs)}</div></section>')
add('1. The Pre-match screen', 'Blackpool, Division 4, season 1, week 13, away to Darlington, with a Good scout. Text match takes the middle place at the foot, and the line under Your team gives the durations you approved. The foot of the screen is shown.',
    [('Before: build 1.8.0-matchday-qb5c', p('before-one-prematch', 900), True), ('After', p('after-one-prematch', 900), False)])
add('2. The text match', 'The same week, Darlington 1, Blackpool 1, on a phone 384 by 700, as it is on the screen with nothing scrolled. Early on; mid-match, paused by the manager; full time.',
    [('After: 5 lines told', f('early'), False), ('After: 20 lines told, paused', f('mid-match'), False), ('After: full time', f('full-time'), False)])
add('3. A shoot-out, and the longest names', 'Blackpool, week 3: the League Cup tie with Bolton Wanderers, 1-1 after extra time, won on penalties, with the tally of every kick. Wolverhampton Wanderers away to Brighton and Hove Albion: the names drawn smaller to fit, never broken inside a word.',
    [('After: the shoot-out won', f('a-shoot-out'), False), ('After: the longest names', f('longest-names'), False)])
add('4. The Matchday screen', 'Arsenal, week 5: the European tie after the league match (and every match in hot-seat). Text match among the choices, and the durations you approved.',
    [('Before', p('before-two-matchday'), True), ('After', p('after-two-matchday'), False)])
add('5. The rules-on preview', 'Blackpool, week 4. The four first-half choices in two rows of two at the foot of the Pre-match screen; The first half screen (a second match in the week, or hot-seat); the first half told as text to half-time; and after the team talk, the second half as text among the choices.',
    [('Before: the Pre-match screen', p('before-rules-prematch', 900), True), ('After: the Pre-match screen', p('after-rules-prematch', 900), False), ('Before: The first half screen', p('before-rules-first-half-screen'), True), ('After: The first half screen', p('after-rules-first-half-screen'), False),
     ('After: the text first half', f('rules-on-first-half'), False), ('Before: after the team talk', p('before-rules-second-half'), True), ('After: after the team talk', p('after-rules-second-half'), False)])
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soccer Manager '91: Q-b5d completed, before and after</title>
<style>body{{font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f3f5f7;color:#16202a;margin:0;padding:20px}}main{{max-width:1640px;margin:0 auto}}h1{{font-size:24px;margin:8px 0 4px}}.lead{{max-width:900px;margin:0 0 6px}}.box{{max-width:900px;background:#fff8e6;border:1px solid #e6c15a;border-radius:8px;padding:10px 14px;margin:12px 0 22px}}.box ul{{margin:6px 0 0;padding-left:20px}}
section{{background:#fff;border:1px solid #d5dbe1;border-radius:10px;padding:16px 18px 18px;margin:0 0 22px}}h2{{font-size:19px;margin:0 0 6px}}section p{{max-width:900px;margin:0 0 10px}}
.pair{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}}figure{{margin:0}}figcaption{{font-size:12.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#4a5a69;margin:0 0 6px;max-width:384px}}figure.bf figcaption{{color:#8a5a00}}figure.af img{{border:1px solid #20303f}}figure.bf img{{border:3px solid #d99a1c}}img{{display:block;max-width:100%;height:auto;border-radius:8px}}</style></head><body><main>
<h1>Soccer Manager '91: Q-b5d completed, before and after</h1>
<p class="lead">The screens where you choose how to follow a match, and the text match itself, at the width of a phone (384 points, shown at half size). Before is the build you approved for Q-b5c; after is build 1.8.0-matchday-qb5d. 17 December 2026.</p>
<div class="box"><b>These are pictures of the game itself, not drawings.</b> The same games were made in both builds by the game's own functions. The pictures with an amber frame are before.
<ul><li>Against the layout you approved, one thing differs in size: in the rules-on preview the four first-half choices are 44 points high, not 54, so that the whole comparison and every button still fit a phone 360 by 700 on arrival.</li><li>Club names too long for their half of the board are drawn smaller; they are never broken inside a word.</li></ul></div>
{''.join(rows)}
</main></body></html>'''
open(OUT, 'w', encoding='utf-8').write(html); print(OUT, round(len(html)/1e6, 2), 'MB', 'long dashes:', html.count('\u2014'), html.count('\u2013'))
