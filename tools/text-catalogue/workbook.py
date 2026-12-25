# Stage Q, Q-d5: the catalogue as John's Excel workbook. NOT PART OF THE GAME.   python3 tools/text-catalogue/workbook.py <cat.json> <out.xlsx> <build>
import json, re, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
cat, out, build = sys.argv[1:4]; C = json.load(open(cat)); R = C['rows']; F = 'Arial'
H = Font(name=F, bold=True, color='FFFFFF', size=10); HF = PatternFill('solid', fgColor='1F3A52'); T = Font(name=F, size=10); G = Font(name=F, size=9, color='808080'); B = Font(name=F, size=10, bold=True); Y = PatternFill('solid', fgColor='FFFBE0'); L = Side(style='thin', color='D9D9D9'); BD = Border(bottom=L); W = Alignment(wrap_text=True, vertical='top')
wb = Workbook(); 
def put(ws, r, c, v, font=T, fill=None):
    x = ws.cell(r, c); x.value = v
    if isinstance(v, str) and not (v.startswith('=') and font is not None and fill == 'formula'): x.data_type = 's'
    x.font = font; x.alignment = W; x.border = BD
    if fill and fill != 'formula': x.fill = fill
    return x
def head(ws, r, names, widths):
    for i, (n, w) in enumerate(zip(names, widths), 1):
        x = ws.cell(r, i, n); x.font = H; x.fill = HF; x.alignment = Alignment(wrap_text=True, vertical='center'); ws.column_dimensions[chr(64 + i)].width = w
def refs(rx, sec=None, flags=0, skip=('NAM', 'PRE')): return [q for q in R if q['sec'] not in skip and (not sec or q['sec'] in sec) and re.search(rx, q['wording'], flags)]
def lst(q, n=14): return ', '.join(x['ref'] for x in q[:n]) + (f' and {len(q) - n} more' if len(q) > n else '')
# ---- the sections ----
names = {}; COLS = ['Reference', 'Screen or area', 'Context', 'Existing wording', 'Proposed replacement wording', 'Notes and dynamic variables', 'Examples from the game', 'Where in the code (for Claude)']
first = wb.active; first.title = 'Read me'; pts = wb.create_sheet('Points to consider'); terms = wb.create_sheet('Terms')
for code, name, what in C['sections']:
    rows = [r for r in R if r['sec'] == code]; ws = wb.create_sheet(name[:31]); names[code] = (ws.title, len(rows), what); head(ws, 1, COLS, [11, 24, 20, 62, 62, 42, 48, 20]); ws.freeze_panes = 'E2'; ws.auto_filter.ref = f'A1:H{len(rows) + 1}'; ws.row_dimensions[1].height = 30
    for i, r in enumerate(rows, 2):
        for c, v in enumerate([r['ref'], r['screen'], r['context'], r['wording'], None, ' '.join(r['notes']) or None, '\n'.join(r['examples']) or None, ', '.join(r['source'][:4])], 1): put(ws, i, c, v, B if c == 1 else G if c == 8 else T, Y if c == 5 else None)
    ws.page_setup.orientation = 'landscape'; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True; ws.print_title_rows = '1:1'
# ---- points to consider ----
P = []
def pt(group, what, q, why): 
    if q: P.append((group, what, lst(q), why))
pt('Recorded before', 'Q48. "Bottom of Division 4" is not always true', refs(r'bottom of Division 4', skip=('NAM', 'NEW', 'HLP', 'PRE')), 'When the bottom club already has another manager, the club offered is the next one up. The words could leave the place out, or say it only when it is true.')
pt('Recorded before', 'Q38. The youth coach\'s lowest grade now says None', refs(r'^None\. The youth team look|^None$', ['CLB']), 'Corrected on 22 December. For you to confirm the wording.')
pt('Recorded before', 'Q49 and Q55. The repair of a damaged game', [q for q in R if q['screen'].startswith('Repairing a damaged game') and 'exported file' not in q['screen']], 'All its screens are together, as you asked.')
pt('Setting', 'Expected goals (xG)', refs(r'xG|xpected goals', skip=('NAM', 'PRE', 'NEW')), 'A modern term in a game set in 1991. You approved the figure itself; this is only about its name.')
pt('Setting', 'Sponsors that share a name with a real company', [q for q in R if q['sec'] == 'NAM' and re.search(r'Imperial Tobacco|Britannia Building|Sovereign Cig', q['wording'])], 'As far as I know, these three are or were real companies or brands. The rest have not been checked. It may matter more for the commercial release (Milestone 5) than for the wording.')
pt('Advice', 'Lines that could be read as telling the manager what to do', refs(r'Check the squad before|Sort the finances out|Keep them up|so pick your team first|look at your team before|Get them back|Sell, cut and survive|want the ground sorted', flags=re.I), 'You asked that the game explain its workings without advising on decisions. These are the ones I noticed.')
pt('Advice', 'The match plan\'s "Suits" lines', refs(r'^Good against|^A (stronger|weaker) midfield|side, and playing', ['SQD']), 'They say which plan suits which side or opponent. They are part of the tactics as approved, so this may be exactly what you want.')
pt('Consistency', '"XI" and "eleven"', refs(r'\bXI\b', skip=('NAM', 'PRE', 'NEW')) + refs(r'\belevens?\b', skip=('NAM', 'PRE', 'NEW')), 'Both are used for the team picked.')
pt('Consistency', '"Attackers", "attack", "forwards" and "striker"', refs(r'\battackers?\b|\bforwards?\b(?! for| to)|striker', flags=re.I, skip=('NAM', 'PRE', 'NEW')), 'The squad screen has FWD, the training card Attackers, the match plan forwards.')
pt('Consistency', '"Keeper" and "goalkeeper"', refs(r'\bkeeper', flags=re.I, skip=('NAM', 'PRE', 'NEW')), 'Goalkeeper is used nearly everywhere; these say keeper.')
pt('Consistency', '"Game" and "match" for the same thing', refs(r'\b(next|cup|league|home|midweek|this week\'s|no) games?\b|\bgames? (this|a|played)\b', flags=re.I, skip=('NAM', 'PRE', 'NEW')), 'Both are natural in British English. Listed in case you prefer one.')
pt('Consistency', '"Defeat", "lost" and "beat"', refs(r'\bdefeat\b|\blost to\b|\bbeat\b', flags=re.I, skip=('NAM', 'PRE', 'NEW', 'COM')), 'Three ways of giving a result.')
pt('Consistency', 'Extra time and penalties in short', refs(r'\baet\b|\bpens\b|After extra time|\(pens\)', flags=re.I, skip=('NAM', 'PRE', 'NEW')), 'AET, aet, "After extra time", "Pens", "(pens)" and "on penalties" are all in use.')
pt('Consistency', '"Week" and "wk"', refs(r'\bwks?\b', flags=re.I, skip=('NAM', 'PRE', 'NEW')), 'The short form is used where space is tight, sometimes beside the long one.')
pt('Consistency', '"Youth team" and "academy"', refs(r'academy', flags=re.I, skip=('NAM', 'PRE', 'NEW')), 'The academy is the building and its grade; the youth team is the players. Listed so that you can see where each is used.')
pt('Consistency', '"Gate", "crowd" and "attendance"', refs(r'\bgates?\b|\battendance|\bcrowds?\b(?! trouble)', flags=re.I, skip=('NAM', 'PRE', 'NEW', 'COM')), 'Gate is used for the money and sometimes for the number of people.')
pt('Consistency', '"The board" as one or many', refs(r'\bboard (have|has|are|is|expect|expects|remember|wanted)\b', flags=re.I, skip=('NAM', 'PRE', 'NEW')), 'Listed to check they agree. Clubs, the board and the bank mostly take the plural, as in British football writing.')
pt('Rarely shown', 'Lines I did not meet while collecting examples', [q for q in R if q.get('rare')], 'Most are for rare events, refusals and failures, or need a particular situation. A few may be left over from earlier versions. Each says so in its notes, so you can filter for "Not met". If you change one, I will check that it can still appear.')
pt('Rarely shown', 'A joke fixture among the results', refs(r'Sleigh Bogey|v nobody, abandoned'), 'It appears in the results in about one week in 173. For you to say whether it stays in a commercial release.')
head(pts, 1, ['Kind', 'Point', 'Where (references)', 'Why it is listed', 'Your decision'], [20, 44, 60, 62, 48]); pts.freeze_panes = 'A2'
for i, p in enumerate(P, 2):
    for c, v in enumerate(list(p) + [None], 1): put(pts, i, c, v, B if c == 2 else T, Y if c == 5 else None)
# ---- terms ----
TT = [('The team picked', ['XI', 'eleven', 'side', 'team']), ('A spell of play before the match', ['Pre-match', 'pre-season']), ('The man in goal', ['goalkeeper', 'keeper']), ('Up front', ['attack', 'attackers', 'forwards', 'striker']), ('A caution', ['booked', 'booking', 'yellow card', 'yellow']), ('A dismissal', ['sent off', 'red card', 'sending-off']), ('A fixture', ['match', 'game', 'tie', 'fixture']), ('A result', ['win', 'won', 'draw', 'drew', 'defeat', 'lost', 'beat']), ('Beyond ninety minutes', ['extra time', 'aet', 'penalties', 'pens']), ('The people watching', ['crowd', 'attendance', 'gate']), ('Young players', ['youth team', 'youth', 'academy', 'prospect', 'intake']), ('What a player is worth', ['value', 'valued', 'valuation', 'price', 'fee']), ('How good he may become', ['potential', 'POT', 'how far']), ('How he feels', ['mood', 'morale', 'unhappy', 'unsettled']), ('How fit he is', ['fitness', 'fit', 'condition', 'knock', 'injured']), ('Owing the bank', ['overdraft', 'loan', 'in the red']), ('What the public can see of a side', ['known for', 'style', 'plan', 'tactics']), ('The men in charge', ['the board', 'chairman', 'the FA', 'the bank']), ('Keeping a game', ['save', 'saved game', 'export', 'load']), ('Time', ['week', 'wk', 'season', 'summer'])]
TT = [t for t in TT if t[0] != 'A spell of play before the match']
head(terms, 1, ['What it is about', 'Word or phrase', 'Pieces of text that use it', 'Where (the first few)', 'Preferred term, if you want one'], [30, 24, 16, 90, 40]); terms.freeze_panes = 'A2'; i = 2
for g, ws_ in TT:
    for k, w in enumerate(ws_):
        q = refs(r'(?<![A-Za-z])' + re.escape(w) + r'(?![A-Za-z])', flags=0 if w in ('XI', 'POT') else re.I, skip=('NAM', 'PRE', 'NEW'))
        if not q: continue
        for c, v in enumerate([g if k == 0 else None, w, len(q), lst(q, 12), None], 1): put(terms, i, c, v, B if c == 1 else T, Y if c == 5 else None)
        i += 1
# ---- read me ----
ws = first; ws.column_dimensions['A'].width = 30; ws.column_dimensions['B'].width = 62; ws.column_dimensions['C'].width = 14; ws.column_dimensions['D'].width = 18
ws['A1'] = "Soccer Manager '91: the text catalogue"; ws['A1'].font = Font(name=F, bold=True, size=16); ws['A2'] = f'Every piece of text the game can show, for your review. Build {build}, 25 December 2026. No wording has been changed.'; ws['A2'].font = T
lines = [('How to use it', None), ('Write only in yellow cells', 'In each section, put your new wording in "Proposed replacement wording". Leave it blank to keep the text as it is. To take a line out altogether, write DELETE.'), ('Things in {curly brackets}', 'The game fills these in: {club}, {player}, {£ amount}. Keep the ones you need and move them where you like. If you want one that is not there, say so in words.'), ('Choices in [square / brackets]', 'The game shows one of them. (nothing) means that sometimes nothing is added. You can change any of the choices.'), ('{...}', 'Another piece of text goes here. It has its own row nearby, or is a list of names.'), ('(s)', 'The s is added for more than one.'), ('Example', 'Existing: "{player} injured, out for {number of weeks} week(s)."  Proposed: "{player} is injured and will miss {number of weeks} week(s)."'), ('The same words in several places', 'The notes give the other references. Change one row and add "everywhere" if you want them all changed.'), ('Points to consider', 'What I noticed while collecting the text: the wording points recorded earlier, and terms that vary. They are for your decision; none has been acted on.'), ('Terms', 'Football and game terms with how often each is used, so that you can settle on one. Write your choice there and I will list every row it would change before changing anything.'), ('Room on the screen', 'Buttons, column headings and labels have little space. Say what you would like, and I will check that it fits and tell you if it does not.'), ('Sending it back', 'Return this file, or a Google Sheets copy of it, with the tabs and references as they are. The order of rows does not matter.')]
r = 4
for a, b in lines:
    x = ws.cell(r, 1, a); x.font = B if b else Font(name=F, bold=True, size=12); x.alignment = W
    if b: y = ws.cell(r, 2, b); y.font = T; y.alignment = W; ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=4); ws.row_dimensions[r].height = 15 * (1 + len(b) // 88) + 3
    if a == 'Example': ws.cell(r, 2).fill = Y
    r += 1
r += 1
for c, v in enumerate(['Section', 'What is in it', 'Pieces of text', 'With your wording'], 1): x = ws.cell(r, c, v); x.font = H; x.fill = HF; x.alignment = W
s0 = r + 1
for code, _, _ in C['sections']:
    r += 1; t, n, what = names[code]; q = "'" + t.replace("'", "''") + "'"; x = ws.cell(r, 1, t); x.hyperlink = f'#{q}!A1'; x.font = Font(name=F, size=10, color='0563C1', underline='single'); ws.cell(r, 2, what).font = T; ws.cell(r, 3, f'=COUNTA({q}!A2:A{n + 1})').font = T; ws.cell(r, 4, f'=COUNTA({q}!E2:E{n + 1})').font = T
    for c in range(1, 5): ws.cell(r, c).border = BD; ws.cell(r, c).alignment = W
r += 1; ws.cell(r, 1, 'All').font = B; ws.cell(r, 3, f'=SUM(C{s0}:C{r - 1})').font = B; ws.cell(r, 4, f'=SUM(D{s0}:D{r - 1})').font = B
r += 2; ws.cell(r, 1, 'Not in it').font = B; x = ws.cell(r, 2, 'The first names and surnames the game makes players from; the tools of the development build; words that only code reads. "Preview only" is there for information: the substitution rules stay off in the customer game, so it does not need your review now.'); x.font = T; x.alignment = W; ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=4); ws.row_dimensions[r].height = 50
ws.sheet_view.showGridLines = False
for x in (first, pts, terms): x.page_setup.orientation = 'landscape'; x.page_setup.fitToWidth = 1; x.page_setup.fitToHeight = 0; x.sheet_properties.pageSetUpPr.fitToPage = True
wb.save(out); print(out, len(R), 'rows;', len(P), 'points;', len(wb.sheetnames), 'tabs')
