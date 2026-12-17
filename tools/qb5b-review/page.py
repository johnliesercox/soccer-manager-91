# Stage Q, Q-b5b (UI16, UI17): puts the before-and-after pictures on one page for John's review. NOT PART OF THE GAME.
#   python3 tools/qb5b-review/page.py <pictures dir> <out html>        (the pictures are made by pictures.js; needs Pillow)
import base64, io, json, sys
from PIL import Image, ImageChops, ImageDraw
S = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[2]; SCALE = 0.5
def enc(im, q=80):
    im = im.resize((int(im.size[0]*SCALE), int(im.size[1]*SCALE)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), im.size
def pic(name):   # the empty page below the last card, and the bar at the foot of the screen, are cut off
    im = Image.open(S + name + '-384.png').convert('RGB'); w, h = im.size; body = im.crop((0, 0, w, h - 180)); bg = Image.new('RGB', body.size, body.getpixel((6, body.size[1] - 4))); box = ImageChops.difference(body, bg).getbbox()
    return enc(im.crop((0, 0, w, min(h, box[3] + 36))) if box else im)
def headfoot(name, marks):   # a long list shown as its head and its foot, cut at the edges of rows (pictures.js writes where)
    m = json.load(open(S + marks)); im = Image.open(S + name + '-384.png').convert('RGB'); w, h = im.size; a = int(m['afterSecond']*2) + 2; b = int(m['fromRow']*2) - 2; e = min(h, int(m['end']*2) + 40); gap = 90
    top = im.crop((0, 0, w, a)); foot = im.crop((0, b, w, e)); out = Image.new('RGB', (w, top.size[1] + gap + foot.size[1]), (16, 38, 55)); out.paste(top, (0, 0)); out.paste(foot, (0, top.size[1] + gap)); d = ImageDraw.Draw(out); y = top.size[1] + gap//2
    for x in range(60, w - 60, 40): d.ellipse((x, y - 5, x + 10, y + 5), fill=(126, 168, 191))
    return enc(out)
rows = []
def fig(label, x, before=False): return f'<figure class="{"bf" if before else "af"}"><figcaption>{label}</figcaption><img src="{x[0]}" width="{x[1][0]}" height="{x[1][1]}" alt="{label}"></figure>'
def add(title, what, figs): rows.append(f'<section><h2>{title}</h2><p>{what}</p><div class="pair">{"".join(fig(l, x, b) for l, x, b in figs)}</div></section>')
B = 'Before: Money in build 1.8.0-matchday-qb5a2'
add('1. An ordinary game', 'Blackpool, Division 4, season 1, week 13. Two things were decided: the cheapest listed player was bought in week 5 (Darren Lloyd, £31,000) and five points of ground safety work were ordered in week 9 (£17,000). A repair bill of £8,500 came by chance. In the Statement two weeks are opened.',
    [(B, pic('before-A-money'), True), ('After: Summary (the default)', pic('after-A1-summary'), False), ('After: Forecast', pic('after-A2-forecast'), False), ('After: Statement', pic('after-A3-statement'), False)])
add('2. A club heading for trouble', 'The game\'s own Skint scenario, week 6. One thing was decided: a bank loan of £100,000 in week 2. The forecast gives the week the limit is reached and the week the bank would call in the overdraft. In this game, with nothing else decided, both then happened in those weeks.',
    [(B, pic('before-B-money'), True), ('After: Summary', pic('after-B1-summary'), False), ('After: Forecast', pic('after-B2-forecast'), False), ('After: Statement, with the week of the loan opened', pic('after-B3-statement'), False)])
add('3. A club in credit, heading past its limit when the summer wages are paid', 'The game\'s own Fallen giant scenario: Manchester United in Division 4, week 23, nothing decided. £40,335 in the bank and top of the table. No date is given for the bank, because the forecast does not reach next season.',
    [(B, pic('before-C-money'), True), ('After: Summary', pic('after-C1-summary'), False), ('After: Forecast', pic('after-C2-forecast'), False)])
add('4. The statement over a summer, and where the record runs out', 'The Blackpool game of part 1, played on. Season 2, week 3: the latest ten weeks, with week 1 and the summer opened. Season 2, week 5, after Show earlier weeks, cut to its head and its foot: the oldest week is only part of a week and is shown as that, with a closing balance and no total.',
    [('Before: Money, season 2 week 5 (Recent is the last 25 movements)', pic('before-D5-money'), True), ('After: Statement, season 2 week 3', pic('after-D1-statement-latest'), False), ('After: Statement, season 2 week 5, head and foot', headfoot('after-D2-statement-all', 'after-D2-marks.json'), False)])
add('5. Seven-figure sums, a cup final already reached, and a season the record no longer covers', 'Arsenal in the game\'s own Big job scenario, week 42. One thing was decided: a bank loan of £900,000 in week 3. The club is in the FA Cup final, so its share of that gate is counted. A First Division club makes more than 200 movements in a season, so the one-off card says that it does not have the whole season.',
    [(B, pic('before-E-money'), True), ('After: Summary', pic('after-E1-summary'), False), ('After: Forecast', pic('after-E2-forecast'), False), ('After: Statement', pic('after-E3-statement'), False)])
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soccer Manager '91: Q-b5b completed, before and after</title>
<style>body{{font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f3f5f7;color:#16202a;margin:0;padding:20px}}main{{max-width:1640px;margin:0 auto}}h1{{font-size:24px;margin:8px 0 4px}}.lead{{max-width:900px;margin:0 0 6px}}.box{{max-width:900px;background:#fff8e6;border:1px solid #e6c15a;border-radius:8px;padding:10px 14px;margin:12px 0 22px}}.box ul{{margin:6px 0 0;padding-left:20px}}
section{{background:#fff;border:1px solid #d5dbe1;border-radius:10px;padding:16px 18px 18px;margin:0 0 22px}}h2{{font-size:19px;margin:0 0 6px}}section p{{max-width:900px;margin:0 0 10px}}
.pair{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}}figure{{margin:0}}figcaption{{font-size:12.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#4a5a69;margin:0 0 6px;max-width:384px}}figure.bf figcaption{{color:#8a5a00}}figure.af img{{border:1px solid #20303f}}figure.bf img{{border:3px solid #d99a1c}}img{{display:block;max-width:100%;height:auto;border-radius:8px}}</style></head><body><main>
<h1>Soccer Manager '91: Q-b5b completed, before and after</h1>
<p class="lead">The Money screen at the width of a phone (384 points, shown at half size). Before is the build you approved for Q-b5a; after is build 1.8.0-matchday-qb5b. 17 December 2026.</p>
<div class="box"><b>These are pictures of the game itself, not drawings.</b> The same five games were made and played in both builds, and they reached the same balances to the pound in both: the game underneath is unchanged. The pictures with an amber frame are before.
<ul><li>Against the layouts you approved, the wording has your clarifications of 17 December: a conservative forecast and not a guaranteed minimum; a full season and not the results so far; the summer wages written as part of the 52 weeks; the loan limit and the overdraft limit each beside its own figure.</li><li>One thing differs in size: the three view buttons are 44 points high. In the layouts they were 40.</li></ul></div>
{''.join(rows)}
</main></body></html>'''
open(OUT, 'w', encoding='utf-8').write(html); print(OUT, round(len(html)/1e6, 2), 'MB', html.count('\u2014'), html.count('\u2013'))
