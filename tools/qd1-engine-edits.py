# Stage Q, Q-d1: writes tools/reference/stage-q-d1-engine-edits.json, the list of every change Q-d1 made to engine.js, for the
# presentation-only safeguard (test-presentation-only.js). NOT PART OF THE GAME. The same method as tools/qb5e-engine-edits.py:
# each change is a pair [as it is now, as it was], with a line of unchanged text either side so that each "now" occurs once; taken
# out again, in order, they must leave the engine of the approved Q-c3 build (legacy/engine.qc3.js, the engine.js of 494b2d5, which
# Stage Q-c did not change) to the letter. The script checks that before writing.
#   python3 tools/qd1-engine-edits.py
import difflib, hashlib, json
old = open('legacy/engine.qc3.js', encoding='utf-8').read(); new = open('engine.js', encoding='utf-8').read()
a = old.split('\n'); b = new.split('\n'); pairs = []
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == 'equal': continue
    lo_a, hi_a, lo_b, hi_b = max(0, i1 - 1), min(len(a), i2 + 1), max(0, j1 - 1), min(len(b), j2 + 1)
    pairs.append(['\n'.join(b[lo_b:hi_b]), '\n'.join(a[lo_a:hi_a])])
t = new; ok = True
for now, before in pairs:
    if t.count(now) != 1: ok = False; print('not unique:', now[:80]); break
    t = t.replace(now, before, 1)
assert ok and t == old, 'the changes taken out do not leave the Q-c3 engine'
out = { 'note': "Stage Q, Q-d1's engine changes: Q38, no youth coach wage for no youth coach (John, 22 December 2026, 17:04, Option 2, a specifically authorised exception to the feature freeze; MATCHDAY-STAGE-Q-C4-APPROVAL.md, section 4): the switch CFG.QB5E.NO_YOUTH_WAGE and staffRoleWage; and Q42, two human managers never run one club (John, 23 December 2026, 09:46; MATCHDAY-STAGE-Q-D1-REVIEW.md, section 2): heldByAnother and offeredToAnother, and their checks where offers are made and taken; and, from Q-d2, Q45 (a bid for a player no longer at the club is refused by the engine) and Q44 (youth players at a club with no human manager grow older and leave), both John, 23 December 2026, 12:08 (MATCHDAY-STAGE-Q-D1-APPROVAL.md, sections 4 and 5). Taken out of engine.js again, in order, they must leave the engine of the approved Q-c3 build (494b2d5), kept as legacy/engine.qc3.js. Written by tools/qd1-engine-edits.py; test-presentation-only.js. Q-d2, the corrections of 23 December 2026, 17:09 (John's approval, MATCHDAY-STAGE-Q-D2-REVIEW.md): looking at a saved game on a copy before it is opened (examineSave and what it uses; Q54, Q55), and the two repairs of Q49 (repairSquads, recoveryOffer, recoveryMove, recoveryFaults, trialSave), none of which the engine calls by itself; and in moveManager one argument, given only by the repair, that leaves the staying manager's players for sale.",
        'before': 'legacy/engine.qc3.js', 'beforeMd5': hashlib.md5(old.encode('utf-8')).hexdigest(), 'pairs': pairs }
json.dump(out, open('tools/reference/stage-q-d1-engine-edits.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(pairs), 'changes; taken out again they leave legacy/engine.qc3.js to the letter')
