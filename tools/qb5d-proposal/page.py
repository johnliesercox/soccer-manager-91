# Stage Q, Q-b5d (UI14): THE LAYOUT PROPOSAL of 17 December 2026. NOT PART OF THE GAME. Puts the proposal's pictures and its timing on one
# page for John's review.
#   python3 tools/qb5d-proposal/page.py <pictures dir> <measure.json> <out html>     (pictures.js and measure.js make the inputs; needs Pillow)
import base64, io, json, sys, html as H
from PIL import Image
D = sys.argv[1].rstrip('/') + '/'; M = json.load(open(sys.argv[2])); OUT = sys.argv[3]; SCALE = 0.5
def enc(im, q=80):
    im = im.convert('RGB'); im = im.resize((int(im.size[0]*SCALE), int(im.size[1]*SCALE)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), im.size
def pic(name, maxh=None):
    im = Image.open(D + name + '.png')
    if maxh and im.size[1] > maxh: im = im.crop((0, 0, im.size[0], maxh))
    return enc(im)
rows = []
def fig(label, x, today=False): return f'<figure class="{"td" if today else "pr"}"><figcaption>{label}</figcaption><img src="{x[0]}" width="{x[1][0]}" height="{x[1][1]}" alt="{H.escape(label)}"></figure>'
def add(title, what, figs, extra=''): rows.append(f'<section><h2>{title}</h2><p>{what}</p><div class="pair">{"".join(fig(l, x, t) for l, x, t in figs)}</div>{extra}</section>')
# ---- the timing strip for the match of part 2 ----
T = json.load(open(D + 'B-timing.json')); W = 900; total = T['total']
def strip():
    out = [f'<svg viewBox="0 0 {W+40} 150" width="100%" role="img" aria-label="When each line appears, in real seconds"><g font-family="system-ui,sans-serif" font-size="12">']
    x = lambda s: 20 + s/total*W
    out.append(f'<rect x="20" y="60" width="{W}" height="10" rx="5" fill="#dfe5ea"/>')
    for s in range(0, int(total) + 1, 10): out.append(f'<line x1="{x(s):.1f}" x2="{x(s):.1f}" y1="74" y2="80" stroke="#7a8794"/><text x="{x(s):.1f}" y="94" text-anchor="middle" fill="#4a5a69">{s} s</text>')
    col = { 'goal': '#d98a00', 'red': '#d0342c', 'booking': '#e0b400', 'save': '#2a7fc4', 'chance': '#8fb6d8', 'offside': '#b8c2cc', 'whistle': '#20303f', 'kickoff': '#20303f' }
    for l in T['lines']:
        c = col.get(l['kind'], '#8fb6d8'); h = 22 if l['kind'] in ('goal', 'red') else 14 if l['kind'] in ('whistle', 'kickoff', 'booking', 'save') else 9
        out.append(f'<rect x="{x(l["at"])-1.5:.1f}" y="{60-h}" width="3" height="{h}" fill="{c}"><title>{H.escape((str(l["min"]) + chr(39) + " " if l["min"] else "") + l["text"])}</title></rect>')
        if l['kind'] in ('goal', 'red') or (l['kind'] == 'whistle' and 'Half-time' in l['text']): out.append(f'<text x="{x(l["at"]):.1f}" y="{30 - (6 if l["kind"]=="red" else 0)}" text-anchor="middle" fill="{c}" font-weight="700">{H.escape("Goal" if l["kind"]=="goal" else "Sent off" if l["kind"]=="red" else "Half-time")}</text>')
    out.append(f'<text x="20" y="122" fill="#4a5a69">Each mark is a line of the text match at the real second it appears. Goals and the sending-off (tall), saves, bookings and the whistles (middle), other chances and offsides (short).</text>')
    out.append(f'<text x="20" y="140" fill="#4a5a69">This match: {total:.1f} s in all; the clock {T["clock"]:.1f} s, the pauses {T["pauses"]:.1f} s, then 2 s on the final whistle.</text></g></svg>')
    return ''.join(out)
add('1. Where you choose it', 'Blackpool, Division 4, season 1, week 13, away to Darlington, with a Good scout, as in the Q-b5c pictures. The Pre-match screen as built, with the text match in the middle place at the foot (the new button has a dashed outline here only, to show what is new). The line under Your team gives the measured durations (section 7 of the note). Nothing is played until you choose.',
    [('Proposed: the whole screen', pic('A-prematch-384'), False), ('Proposed: on arrival, a phone 384 by 700', pic('A-prematch-arrival-384x700'), False)])
add('2. The text match', 'The same week, Darlington 1, Blackpool 1, told as text. Every line is an event of the match the game played and planned, in the words the watched match already uses. Four moments: the opening minutes; the sending-off (the clock pauses briefly); the equaliser in the 57th minute, seen at the 65th; and full time, where Full time goes to the result screen as now. Newest line first, so the latest is always next to the score.',
    [('Proposed: 6 seconds in', pic('B1-text-early-384'), False), ('Proposed: 11 seconds, the sending-off', pic('B2-text-red-card-384'), False), ('Proposed: 35 seconds', pic('B3-text-equaliser-384', 2400), False), ('Proposed: full time, 47 seconds', pic('B4-text-full-time-384', 2400), False)],
    f'<div class="strip"><h3>The timing of this match</h3>{strip()}</div>')
add('3. Extra time and a shoot-out', 'Blackpool, week 3: the League Cup first round against Bolton Wanderers, 1-1 after extra time, Blackpool win on penalties. Nothing set. Extra time runs at the same pace; the shoot-out is told kick by kick with the same tally the watched match draws, and never says who has won until the last kick. This match takes 75.6 seconds in all.',
    [('Proposed: the end of extra time', pic('C1-text-extra-time-384', 2400), False), ('Proposed: the shoot-out, 2-1 after six kicks', pic('C2-text-shoot-out-384', 2400), False), ('Proposed: the shoot-out won', pic('C3-text-shoot-out-won-384', 2400), False)])
add('4. Two matches in one week', 'Arsenal, week 5: Manchester City at home, then Ajax away in the European Cup, with an Excellent scout, as in the Q-b5c pictures. The choice at the foot of the Pre-match screen is for the first match. The European tie is then offered on the Matchday screen as now, with the text match among its choices (new, outlined).',
    [('Proposed: the Pre-match screen', pic('D1-prematch-two-matches-384', 2600), False), ('Proposed: the Matchday screen for the second match', pic('D2-matchday-second-match-384'), False)])
add('5. Hot-seat', 'Two managers, John at Blackpool and Alex at Hartlepool United, week 13. When both are ready the week is played and the phone goes round as now; each chooses how to follow his own match on the Matchday screen, with the text match among the choices. The privacy line is the game\'s own.',
    [('Proposed: John\'s Matchday screen', pic('E1-hot-seat-matchday-384'), False)])
add('6. The rules-on preview', 'Blackpool, week 20, with the two substitutes named in week 1, as in the Q-b5c pictures. The four first-half choices, two rows of two, on the Pre-match screen. Text the first half plays the first halves and tells yours to half-time (about 20 seconds), then goes to the team talk exactly as Watch the first half does. After the team talk the Matchday screen offers the second half, now also as text.',
    [('Proposed: the foot of the Pre-match screen', pic('F1-prematch-rules-on-384'), False), ('Proposed: on arrival, 384 by 700', pic('F1-prematch-rules-on-arrival-384x700'), False), ('Proposed: the text first half at half-time', pic('F2-text-first-half-done-384'), False), ('Proposed: after the team talk', pic('F3-matchday-second-half-384'), False)])
n = M['normal']; w = M['watch']; r = M['rules']
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soccer Manager '91: Q-b5d proposed text match</title>
<style>body{{font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f3f5f7;color:#16202a;margin:0;padding:20px}}main{{max-width:1640px;margin:0 auto}}h1{{font-size:24px;margin:8px 0 4px}}.lead{{max-width:900px;margin:0 0 6px}}.box{{max-width:900px;background:#fff8e6;border:1px solid #e6c15a;border-radius:8px;padding:10px 14px;margin:12px 0 22px}}.box ul{{margin:6px 0 0;padding-left:20px}}
section{{background:#fff;border:1px solid #d5dbe1;border-radius:10px;padding:16px 18px 18px;margin:0 0 22px}}h2{{font-size:19px;margin:0 0 6px}}h3{{font-size:16px;margin:14px 0 4px}}section p{{max-width:900px;margin:0 0 10px}}
.pair{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}}figure{{margin:0}}figcaption{{font-size:12.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#4a5a69;margin:0 0 6px;max-width:384px}}figure img{{border:1px solid #20303f}}img{{display:block;max-width:100%;height:auto;border-radius:8px}}.strip{{max-width:960px}}
table{{border-collapse:collapse;margin:6px 0 4px}}td,th{{border-bottom:1px solid #e3e8ec;padding:4px 12px 4px 0;text-align:left;font-size:14.5px}}</style></head><body><main>
<h1>Soccer Manager '91: Q-b5d, the proposed text match</h1>
<p class="lead">For your decision before anything is built. The pictures are drawn into the real game at the width of a phone (384 points, shown at half size), from real games; the text match's lines are the watched match's own and each moment is placed by the proposed timing. 17 December 2026.</p>
<div class="box"><b>In short</b><ul>
<li>A third way to follow a match, in the middle of the choices wherever they are offered. Nothing about the match is new: the week is played as now, and the text match tells the match the game played, from the same events the watched match is drawn from.</li>
<li>Timing, measured on {M['matches']:,} real matches: an ordinary match takes {n['median']:.0f} seconds (median), {n['p90']:.0f} seconds or less in nine matches out of ten, and never more than {n['max']:.0f}; none over 60. Extra time takes about {M['extra']['median']:.0f} seconds; with a shoot-out about {M['pens']['median']:.0f}.</li>
<li>The durations the game states are out of date: watching a whole match now takes about {w['wholeRep']/60:.1f} minutes with goal replays on ({w['whole']:.0f} seconds off), not "about a minute and a half"; the first half in the rules-on preview about {r['watchedRep']:.0f} seconds, not "about forty". New wording is proposed.</li>
<li>Five decisions for you are in section 9 of the note.</li></ul></div>
{''.join(rows)}
</main></body></html>'''
open(OUT, 'w', encoding='utf-8').write(html); print(OUT, round(len(html)/1e6, 2), 'MB', 'long dashes:', html.count('\u2014'), html.count('\u2013'))
