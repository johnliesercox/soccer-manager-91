# Stage Q, Q-b5e: puts the before-and-after pictures on one page for John's review. NOT PART OF THE GAME.
#   python3 tools/qb5e-review/page.py <dir of pictures.js for both builds> <out html>   (needs Pillow)
import base64, io, sys
from PIL import Image
P = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[2]; SCALE = 0.5
def enc(im, q=80):
    im = im.convert('RGB'); im = im.resize((int(im.size[0]*SCALE), int(im.size[1]*SCALE)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), (int(im.size[0]), int(im.size[1]))
def p(name, top=None, h=None):
    im = Image.open(P + name + '-384.png')
    if top is not None: im = im.crop((0, top, im.size[0], min(im.size[1], top + h)))
    return enc(im)
rows = []
def fig(label, x, before=False): return f'<figure class="{"bf" if before else "af"}"><figcaption>{label}</figcaption><img src="{x[0]}" width="{x[1][0]}" height="{x[1][1]}" alt="{label}"></figure>'
def add(title, what, figs): rows.append(f'<section><h2>{title}</h2><p>{what}</p><div class="pair">{"".join(fig(l, x, b) for l, x, b in figs)}</div></section>')
add('1. Staff (UI21)', 'Northampton Town, Division 4, week 13: an average coach, physio and scout and no youth coach (&pound;830 a week). An Excellent scout is hired and then made Useless in the same week. Before: &pound;660 a week is all that shows, and all the week would cost. After: this week &pound;1,780 committed (the Excellent scout is paid for the week he was employed), from next week &pound;660 a week, with your sentence; the youth coach line says the intake goes by the whole season.',
    [('Before: build 1.8.0-matchday-qb5d', p('before-staff'), True), ('After', p('after-staff'), False)])
add('2. Youth (UI21, UI22)', 'Scarborough, Division 4, week 31: a Good youth coach from week 1, Excellent from week 20. After: the two starting youth players (made at the start of the game), "Youth coaching this season: 2.36 of 3, over 30 weeks" (cut, never rounded up), the factual sentence, and "Next intake: the end of this season."',
    [('Before', p('before-youth'), True), ('After', p('after-youth'), False)])
add('3. Scout search, Useless (Q33)', 'Gillingham, Division 4, week 5, a Useless scout, Any player. After: the words say he brings his own five and the same five if asked again this week. Asked ten times, the list stays the same; the next week it changes.',
    [('Before', p('before-scout-useless', 0, 2400), True), ('After', p('after-scout-useless', 0, 2400), False)])
add('4. Scout search, Excellent (UI13)', 'The same club with an Excellent scout. Before: forty names. After: every match (2,032 here, the whole league and Europe), forty to a page, with "Showing 1 to 40 of 2032, page 1 of 51", and Previous and Next at the foot of the list. Dropping to a lesser scout leaves only the first forty.',
    [('Before: the top of the list', p('before-scout-excellent', 0, 1500), True), ('After: the top of page 1', p('after-scout-excellent', 0, 1500), False), ('After: the foot of page 1', p('after-scout-excellent-pager'), False), ('After: page 2', p('after-scout-excellent-page2', 0, 1500), False)])
add('5. Ground (UI18)', 'Cardiff City, Division 4, week 7. Safety work at 15p a seat a point instead of 40p (the &pound;5,000 least and the rounding to &pound;500 kept). Starting safety follows the new rule in a new game.',
    [('Before', p('before-ground'), True), ('After', p('after-ground'), False)])
add('6. Statement of an older saved game (UI17)', 'Arsenal (Big job), season 2, week 39, played under the rules before Q-b5e until its record of movements had reached 200, then loaded. After: the record keeps growing to 400 from here, and the statement says why earlier weeks are missing; nothing discarded is filled in. The oldest week is marked as part of a week.',
    [('Before: the foot of the statement', p('before-statement-older-save'), True), ('After: the foot of the statement', p('after-statement-older-save'), False)])
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soccer Manager '91: Q-b5e completed, before and after</title>
<style>body{{font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f3f5f7;color:#16202a;margin:0;padding:20px}}main{{max-width:1640px;margin:0 auto}}h1{{font-size:24px;margin:8px 0 6px}}.lead{{max-width:900px}}
.box{{background:#fff8e6;border:1px solid #e6c46a;border-radius:10px;padding:12px 16px;margin:12px 0 22px;max-width:900px}}
section{{background:#fff;border:1px solid #d5dbe1;border-radius:10px;padding:16px 18px 18px;margin:0 0 22px}}h2{{font-size:19px;margin:0 0 6px}}section p{{max-width:900px;margin:0 0 10px}}
.pair{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}}figure{{margin:0}}figcaption{{font-size:12.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#4a5a69;margin:0 0 6px}}
figure img{{display:block;border-radius:8px;border:3px solid #c8d0d8}}figure.bf img{{border-color:#e0a63a}}</style></head><body><main>
<h1>Soccer Manager '91: Q-b5e completed, before and after</h1>
<p class="lead">The screens the approved rules change, at the width of a phone (384 points, shown at half size). Before is build 1.8.0-matchday-qb5d, the build you approved; after is 1.8.0-matchday-qb5e.</p>
<div class="box"><b>These are pictures of the game itself, not drawings.</b> The same games were made in both builds by the game's own functions. The pictures with an amber frame are before.</div>
{''.join(rows)}
</main></body></html>'''
open(OUT, 'w', encoding='utf-8').write(html); print(OUT, round(len(html)/1e6, 2), 'MB', 'long dashes:', html.count('\u2014'), html.count('\u2013'))
