# Stage Q, Q-b5b: THE LAYOUT PROPOSAL of 16 December 2026. NOT PART OF THE GAME. Puts the proposal's pictures on one page for John.
#   python3 tools/qb5b-proposal/page.py <pictures dir> <out html>        (the pictures are made by pictures.js; needs Pillow)
import base64, io, json, os, sys
from PIL import Image, ImageChops
S = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[2]
def jpg(name, scale=0.55, q=80, trim=True):
    im = Image.open(S + name).convert('RGB'); w, h = im.size
    if trim:   # the empty page below the last card, and the bar at the foot of the screen, are cut off
        body = im.crop((0, 0, w, h - 180)); bg = Image.new('RGB', body.size, body.getpixel((6, body.size[1] - 4))); box = ImageChops.difference(body, bg).getbbox()
        if box: im = im.crop((0, 0, w, min(h, box[3] + 36)))
    im = im.resize((int(im.size[0]*scale), int(im.size[1]*scale)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), im.size
def headfoot(name, marks, scale=0.55, q=80):   # a long list shown as its head and its foot, cut at the edges of rows (pictures.js writes where)
    from PIL import ImageDraw
    m = json.load(open(S + marks)); im = Image.open(S + name).convert('RGB'); w, h = im.size; a = int(m['afterSecond']*2) + 2; b = int(m['fromRow']*2) - 2; e = min(h, int(m['end']*2) + 40); gap = 90
    top = im.crop((0, 0, w, a)); foot = im.crop((0, b, w, e)); out = Image.new('RGB', (w, top.size[1] + gap + foot.size[1]), (16, 38, 55)); out.paste(top, (0, 0)); out.paste(foot, (0, top.size[1] + gap)); d = ImageDraw.Draw(out); y = top.size[1] + gap//2
    for x in range(60, w - 60, 40): d.ellipse((x, y - 5, x + 10, y + 5), fill=(126, 168, 191))
    out = out.resize((int(out.size[0]*scale), int(out.size[1]*scale)), Image.LANCZOS); buf = io.BytesIO(); out.save(buf, 'JPEG', quality=q); return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), out.size
rows = []
def fig(label, x, title): return f'<figure><figcaption>{label}</figcaption><img src="{x[0]}" width="{x[1][0]}" height="{x[1][1]}" alt="{label}: {title}"></figure>'
def add(title, what, figs, then=''):
    rows.append(f'<section><h2>{title}</h2><p>{what}</p>' + (f'<p class="then"><b>What then happened in this game:</b> {then}</p>' if then else '') + f'<div class="pair">{"".join(fig(l, n if isinstance(n, tuple) else jpg(n), title) for l, n in figs)}</div></section>')
add('1. The three views of Money, in an ordinary game',
    'Blackpool, Division 4, season 1, week 13. Two things were decided in this game so that the example has something to show: the cheapest listed player the bank would fund was bought in week 5 (Darren Lloyd, £31,000), and five points of ground safety work were ordered in week 9 (£17,000). A repair bill of £8,500 came by chance. Summary is the screen as it is today with one new card. Forecast and Statement are new. In the Statement two weeks are shown opened.',
    [('Summary', 'A1-summary-blackpool-s1w13-384.png'), ('Forecast', 'A2-forecast-blackpool-s1w13-384.png'), ('Statement', 'A3-statement-blackpool-s1w13-384.png')],
    'the balance after week 42 was £75,849 (forecast £67,720) and after the summer £91,299 (forecast £83,170). The £8,129 between them: the gates came to £6,500 more than estimated, one match was shown live on television (£12,000, which the forecast does not count), a repair bill of £10,500 came by chance, and the interest was £129 more.')
add('2. A club heading for trouble',
    'The game\'s own Skint scenario: Blackpool, deep in the overdraft with a wage bill it cannot afford. Week 6. One thing was decided: a bank loan of £100,000 taken in week 2. The forecast says the overdraft limit will be reached in week 21 and that the bank will call it in at the end of week 28.',
    [('Summary', 'B1-summary-skint-s1w6-384.png'), ('Forecast', 'B2-forecast-skint-s1w6-384.png'), ('Statement', 'B3-statement-skint-s1w6-384.png')],
    'with nothing else decided, the balance first passed the limit in week 21 and the bank called in the overdraft after week 28. Both as forecast in week 6.')
add('3. A club in credit that is heading past its limit in the summer',
    'The game\'s own Fallen giant scenario: Manchester United in Division 4. Week 23, nothing decided. The club has £40,335 in the bank and is top of the table, and the forecast says it will pass its overdraft limit when the summer wages are paid. This is the case you described: the money looks fine until the ten weeks of summer wages arrive in one sum.',
    [('Summary', 'C1-summary-giant-s1w23-384.png'), ('Forecast', 'C2-forecast-giant-s1w23-384.png')],
    'the balance after week 42 was -£206,332 (forecast -£204,979). After the summer it was -£288,782, inside the limit of £323,500, because the club finished first and was paid the promotion bonus of £40,000. The forecast does not count that bonus and says so in its last card. Without it the balance would have been -£328,782, past the limit, as forecast.')
add('4. The statement over a summer, and where the record runs out',
    'The Blackpool game of the first example, played on. On the left, season 2, week 3: the list opens with the latest ten weeks; week 1 is opened to show the sponsor and season-ticket money arriving, and the summer has a row of its own. On the right, season 2, week 5, after Show earlier weeks, cut to its head and its foot: the game keeps the latest 200 movements, so the oldest week is only part of a week. It is shown as that, with a closing balance and no total, and nothing is made up.',
    [('Season 2, week 3: the latest ten weeks', 'D1-statement-blackpool-s2w3-latest-384.png'), ('Season 2, week 5: the head and the foot of the full list', headfoot('D3-statement-blackpool-s2w5-record-incomplete-384.png', 'D3-marks.json'))])
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soccer Manager '91: Q-b5b proposed layouts</title>
<style>body{{font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f3f5f7;color:#16202a;margin:0;padding:20px}}main{{max-width:1420px;margin:0 auto}}h1{{font-size:24px;margin:8px 0 4px}}.lead{{max-width:900px;margin:0 0 6px}}.box{{max-width:900px;background:#fff8e6;border:1px solid #e6c15a;border-radius:8px;padding:10px 14px;margin:12px 0 22px}}
section{{background:#fff;border:1px solid #d5dbe1;border-radius:10px;padding:16px 18px 18px;margin:0 0 22px}}h2{{font-size:19px;margin:0 0 6px}}section p{{max-width:900px;margin:0 0 10px}}.then{{background:#eef6f1;border-left:4px solid #3c9a72;padding:8px 12px;border-radius:0 6px 6px 0}}
.pair{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}}figure{{margin:0}}figcaption{{font-size:12.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#4a5a69;margin:0 0 6px}}img{{display:block;max-width:100%;height:auto;border-radius:8px;border:1px solid #20303f}}</style></head><body><main>
<h1>Soccer Manager '91: Q-b5b proposed layouts</h1>
<p class="lead">The forecast (UI16) and the weekly statement (UI17), at the width of a phone (384 points, shown here at about half size). 16 December 2026.</p>
<div class="box"><b>Nothing here is built.</b> The game is unchanged (build 1.8.0-matchday-qb5a2). Each picture is the real game with the proposed views drawn into the page for the picture. Every figure is a real one: three games made and played by the game itself (the first is also shown later in its life), with the figures worked out from them by the game's own rules.</div>
{''.join(rows)}
</main></body></html>'''
open(OUT, 'w', encoding='utf-8').write(html); print(OUT, round(len(html)/1e6, 2), 'MB', html.count('\u2014'), html.count('\u2013'))
