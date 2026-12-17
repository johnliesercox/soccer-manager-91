# Stage Q, Q-b5c: THE LAYOUT PROPOSAL of 17 December 2026. NOT PART OF THE GAME. Puts the proposal's pictures on one page for John.
#   python3 tools/qb5c-proposal/page.py <pictures dir> <out html>        (the pictures are made by pictures.js; needs Pillow)
import base64, io, json, sys
from PIL import Image
S = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[2]
def jpg(name, part=None, scale=0.55, q=82):
    """part: None the whole picture; 'head' down to the end of the first comparison card; 'foot' from just above the menu to the end."""
    im = Image.open(S + name).convert('RGB'); w, h = im.size
    if part:
        m = {} if part == 'trim' else json.load(open(S + name.replace('.png', '.json')))
        if part == 'head': im = im.crop((0, 0, w, min(h, int(m['cmp']*2) + 28)))
        if part == 'foot': im = im.crop((0, max(0, int(m['nav']*2) - 150), w, h))
        if part == 'trim':   # the empty page below the last thing on the screen is cut off
            from PIL import ImageChops
            bg = Image.new('RGB', im.size, im.getpixel((6, h - 6))); box = ImageChops.difference(im, bg).getbbox(); im = im.crop((0, 0, w, min(h, (box[3] if box else h) + 36)))
    im = im.resize((int(im.size[0]*scale), int(im.size[1]*scale)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), im.size
rows = []
def fig(label, x, title): return f'<figure><figcaption>{label}</figcaption><img src="{x[0]}" width="{x[1][0]}" height="{x[1][1]}" alt="{label}: {title}"></figure>'
def add(title, what, figs, ask=''):
    rows.append(f'<section><h2>{title}</h2>{what}' + (f'<p class="ask"><b>For you to decide:</b> {ask}</p>' if ask else '') + f'<div class="pair">{"".join(fig(l, jpg(*n) if isinstance(n, tuple) else jpg(n), title) for l, n in figs)}</div></section>')

add('1. The new step, and what you see on arrival',
    '''<p><b>Today</b> the week is played and saved the moment you press Play the match on Home. The Matchday screen comes after that, so the result already exists and there is nothing to go back to.</p>
    <p><b>Proposed:</b> Play the match opens the Pre-match screen first. Nothing is played until you press Watch, Text or Instant. Back to club returns to Home with nothing done. The menu stays on the screen as well, so Squad is one tap away, and when you come back the comparison has followed your changes.</p>
    <div class="flow"><div><span class="tag">Today</span><span class="box">Home: Play the match</span><span class="arr">&rarr;</span><span class="box hot">the week is played</span><span class="arr">&rarr;</span><span class="box">Matchday: Watch or Instant</span></div>
    <div><span class="tag">Proposed</span><span class="box">Home: Play the match</span><span class="arr">&rarr;</span><span class="box new">Pre-match: review, or Back to club</span><span class="arr">&rarr;</span><span class="box">Watch, Text or Instant</span><span class="arr">&rarr;</span><span class="box hot">the week is played</span></div></div>
    <p>The number of taps to a result is the same as now: Play the match, then Instant result. On a phone 700 points high (the second picture) the whole comparison, the three ways of following the match and Back to club are all on the screen before anything is scrolled. The third picture is a shorter phone, 640 points high.</p>''',
    [('Today: Matchday, after the week is played', ('T2-today-matchday-384.png', 'trim')), ('Proposed: on arrival, 384 by 700', 'A3-excellent-384x700.png'), ('Proposed: on arrival, 384 by 640', 'A3-excellent-384x640.png')])
add('2. The whole screen, at each grade of scout',
    '''<p>One week of one game: Blackpool, Division 4, season 1, week 13, away to Darlington. Nothing was decided in this game. Only the scout's grade differs between the four pictures.</p>
    <ul><li><b>Your side</b> (amber) is always shown in full: overall 43, defence 40, midfield 46, attack 44. Defence, midfield and attack are the figures already on your Squad screen.</li>
    <li><b>Useless:</b> no figures for the opposition. <b>Average:</b> their overall figure (42), beside your own. <b>Good:</b> their defence, midfield and attack as well (41, 41, 43). <b>Excellent:</b> the same figures, with their mentality on the day and their players in form.</li>
    <li><b>From your scout</b> is a short digest of the existing report, limited to what the grade already allows: who is missing, their style, the passing they will use against you, their mentality, who is in form. Full scout report opens the report itself.</li>
    <li><b>Every bar is on one scale, 0 to 100,</b> and starts at zero, so lengths compare as the match compares the sides. At the start of a game Division 4 sides run from about 28 to 51 and Division 1 sides from about 62 to 87. No club is above 100.</li></ul>''',
    [('Useless', 'A0-useless-384.png'), ('Average', 'A1-average-384.png'), ('Good', 'A2-good-384.png'), ('Excellent', 'A3-excellent-384.png')])
add('3. Your match plan in the comparison',
    '''<p>You asked that the comparison reflect your selection, formation and tactics. Selection and formation change the bars directly. The match plan is different: mentality and pressing move your lines in the match itself (Attacking lifts the attack and opens the defence, and so on), while passing and shooting do not move them.</p>
    <p><b>First picture, as I recommend:</b> the bars compare the two elevens like for like, and a line beneath says in figures where your plan puts your lines in the match. Here Attacking with a High press takes the defence from 40 to 34, the midfield from 46 to 48 and the attack from 44 to 48. The line appears only when the plan moves something, and changes when you change the plan.</p>
    <p><b>Second picture, the alternative:</b> the amber bars themselves include the plan. Your figures then differ from the Squad screen's, and you would be comparing your side with its plan against theirs without one, because only an Excellent scout knows their mentality.</p>''',
    [('Recommended: the plan stated beneath', ('A4-excellent-with-a-plan-384.png', 'head')), ('Alternative: the plan inside the bars', ('A5-alternative-bars-with-the-plan-384.png', 'head'))],
    'the first version or the second.')
add('4. Two matches in one week',
    '''<p>Arsenal, Division 1, week 5: Manchester City at home in the league, then Ajax away in the European Cup. Both comparisons are on the one screen. The European tie is compared against your European eleven. As in the scout report today, it gives no forecast of their mentality or passing, because the tie is played after the league match.</p>
    <p>The choice at the foot is for the first match. The European tie is then offered on the Matchday screen as it is now.</p>''',
    [('Two matches, an Excellent scout', 'B1-two-matches-arsenal-384.png')])
add('5. A hot-seat game',
    '''<p>Two managers: John at Blackpool and Alex at Hartlepool United. Each manager sees their own Pre-match screen on their own turn. The button there is Ready for kick-off, and it does what Ready for kick-off does on Home today: nothing is played until every manager is ready, and each chooses how to follow their match when the phone comes back to them, as now. So that the same words are not on two buttons in a row, Home's button would read Play the match in a hot-seat game as well.</p>
    <p><b>First picture:</b> John's turn before a match against a computer club (his scout is Average). <b>Second picture:</b> the week the two managers meet, with John's scout made Excellent for the picture. Nothing of Alex's side is shown at any grade: no figures, no tactics, no comparison. The words are the scout report's own.</p>''',
    [('Against a computer club', 'C1-hot-seat-ready-384.png'), ('Against another manager', 'C2-hot-seat-two-managers-meet-384.png')])
add('6. The rules-on preview',
    '''<p>The preview with the substitution rules on (its own build; the customer game is not changed). Your team also shows the substitutes, with the stand-in line that is on Home today: here Scott Dixon stands in because Fraser Kendrick, a named substitute, is in the eleven. The two substitutes were named in week 1 of this game; by week 20 the eleven had changed around them, which is how the line came about.</p>
    <p>In this build the first choice after kick-off is about the first half. The same three choices that follow Play the match today sit in the same row, so the number of taps is unchanged and everything after them is as it is now.</p>''',
    [('Rules-on preview', 'D1-rules-on-preview-384.png')],
    'whether you are happy for the three first-half choices to sit here in the rules-on preview.')
add('7. Two smaller points',
    '''<p><b>First picture:</b> the foot of the screen as the Q-b5c build would have it. The text match is built at Q-b5d, so until then the row has two buttons, and Text takes the middle place when it arrives. I would not show a button that does nothing.</p>
    <p><b>Second picture:</b> the two longest club names in the game meeting each other, with a full match plan set. Every proposed screen on this page was measured at 360, 375, 384 and 412 points, and once more with figures of three digits: nothing is wider than the screen, outside its card or cut off (52 of 52).</p>''',
    [('The foot of the screen at Q-b5c', ('A6-the-bar-before-the-text-match-384.png', 'foot')), ('The longest names', ('E1-longest-names-384.png', 'head'))])
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soccer Manager '91: Q-b5c proposed pre-match layout</title>
<style>body{{font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f3f5f7;color:#16202a;margin:0;padding:20px}}main{{max-width:1420px;margin:0 auto}}h1{{font-size:24px;margin:8px 0 4px}}.lead{{max-width:900px;margin:0 0 6px}}.box0{{max-width:900px;background:#fff8e6;border:1px solid #e6c15a;border-radius:8px;padding:10px 14px;margin:12px 0 22px}}
section{{background:#fff;border:1px solid #d5dbe1;border-radius:10px;padding:16px 18px 18px;margin:0 0 22px}}h2{{font-size:19px;margin:0 0 6px}}section p,section ul{{max-width:900px;margin:0 0 10px}}section ul{{padding-left:20px}}section li{{margin:0 0 4px}}.ask{{background:#eef3fb;border-left:4px solid #3b6fb5;padding:8px 12px;border-radius:0 6px 6px 0}}
.flow{{max-width:900px;margin:4px 0 12px}}.flow>div{{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 8px}}.tag{{flex:none;width:78px;font-size:12.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#4a5a69}}.flow .box{{border:1px solid #b9c4cf;border-radius:6px;padding:4px 9px;font-size:14px;background:#f7f9fb}}.flow .hot{{background:#fde9e4;border-color:#d98a78}}.flow .new{{background:#fff3d6;border-color:#e0b040;font-weight:600}}.arr{{color:#4a5a69}}
.pair{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}}figure{{margin:0}}figcaption{{font-size:12.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#4a5a69;margin:0 0 6px}}img{{display:block;max-width:100%;height:auto;border-radius:8px;border:1px solid #20303f}}</style></head><body><main>
<h1>Soccer Manager '91: Q-b5c proposed pre-match layout</h1>
<p class="lead">The pre-match comparison (UI09) and Back to club (UI10), at the width of a phone (384 points, shown here at about half size). 17 December 2026.</p>
<div class="box0"><b>Nothing here is built.</b> The game is unchanged (build 1.8.0-matchday-qb5b). Each picture is the real game with the proposed screen drawn into the page for the picture. Every figure and every line from the scout is a real one, read from games made and played by the game itself. Two things are for you to decide. They are marked in blue in sections 3 and 6.</div>
{''.join(rows)}
</main></body></html>'''
open(OUT, 'w', encoding='utf-8').write(html); print(OUT, round(len(html)/1e6, 2), 'MB', 'em dashes', html.count('\u2014'), 'en dashes', html.count('\u2013'))
