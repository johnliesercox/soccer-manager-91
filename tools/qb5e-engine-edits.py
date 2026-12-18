# Stage Q, Q-b5e: writes tools/reference/stage-q-b5e-engine-edits.json, the list of every change Q-b5e made to engine.js, for the
# presentation-only safeguard (test-presentation-only.js). NOT PART OF THE GAME. Each change is a pair [as it is now, as it was],
# with a line of unchanged text either side so that each "now" occurs once; taken out again, in order, they must leave the engine
# of the Q-b5d checkpoint (legacy/engine.qb5d.js, the engine.js of 23c13df) to the letter. The script checks that before writing.
#   python3 tools/qb5e-engine-edits.py
import difflib, hashlib, json
old = open('legacy/engine.qb5d.js', encoding='utf-8').read(); new = open('engine.js', encoding='utf-8').read()
a = old.split('\n'); b = new.split('\n'); pairs = []
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == 'equal': continue
    lo_a, hi_a, lo_b, hi_b = max(0, i1 - 1), min(len(a), i2 + 1), max(0, j1 - 1), min(len(b), j2 + 1)
    pairs.append(['\n'.join(b[lo_b:hi_b]), '\n'.join(a[lo_a:hi_a])])
t = new; ok = True
for now, before in pairs:
    if t.count(now) != 1: ok = False; print('not unique:', now[:80]); break
    t = t.replace(now, before, 1)
assert ok and t == old, 'the changes taken out do not leave the Q-b5d engine'
out = { 'note': "Stage Q, Q-b5e's engine changes (approved by John, 18 December 2026, 11:22; MATCHDAY-STAGE-Q-B5E-DECISIONS.md): the five rule switches CFG.QB5E and what is behind them (UI13 with Q33 the scout search, UI17 the ledger, UI18 ground safety, UI21 with Q32 staff wages and the youth coach), the one-time changes to an older game (qb5eMigrate), and the starting youth players (UI22, an option of newGame). Taken out of engine.js again, in order, they must leave the engine of the Q-b5d checkpoint (23c13df), kept as legacy/engine.qb5d.js. Written by tools/qb5e-engine-edits.py; test-presentation-only.js.",
        'before': 'legacy/engine.qb5d.js', 'beforeMd5': hashlib.md5(old.encode('utf-8')).hexdigest(), 'blocks': [], 'pairs': pairs }
json.dump(out, open('tools/reference/stage-q-b5e-engine-edits.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(pairs), 'changes; taken out again they leave legacy/engine.qb5d.js to the letter')
