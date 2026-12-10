# Stage D: writes tools/reference/stage-d-engine-edits.json, the list of every change Stage D makes to engine.js, for
# test-presentation-only.js to take out again: what is left must be the engine as Stage S closed it (20a40d6), kept byte for
# byte as legacy/engine.pre-stage-d.js. Run after a Stage D checkpoint changes the engine, and commit the result with that
# checkpoint, for John's review:  python3 tools/stage-d-edits.py
# Two blocks (the settings CFG.INCIDENTS and the Stage D functions) are cut between their markers; each pair is [the line(s) now,
# the line(s) before] (an empty 'before' is a line Stage D added), with enough unchanged lines round it to be found in one place
# only, so that taking them out in order cannot touch the wrong place. The tool checks that it gives back that file exactly.
import json, hashlib, difflib
before = open('legacy/engine.pre-stage-d.js').read(); now = open('engine.js').read()
blocks = [["  // ---- Stage D (milestone 4): the officials' record.", "  // ---- Stage S (milestone 4): planned"],
          ["// ---------- Stage D: the officials' record (milestone 4).", "// ---------- Match statistics, ratings and records"]]
t = now
for a, b in blocks:
    i = t.index(a); j = t.index(b, i); t = t[:i] + t[j:]
A = before.split('\n'); B = t.split('\n')
hunks = [[i1, i2, j1, j2] for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes() if tag != 'equal']
merged = []
for h in hunks:
    if merged and h[2] - merged[-1][3] < 3: merged[-1][1] = h[1]; merged[-1][3] = h[3]
    else: merged.append(h)
def apply(t, pairs):
    for nw, bf in pairs:
        k = nw + '\n' if bf == '' else nw
        if k == '' or t.find(k) < 0: return None
        t = t.replace(k, bf, 1)
    return t
pairs = []
for i1, i2, j1, j2 in merged:
    c = 0
    while True:
        a1, a2, b1, b2 = max(0, i1 - c), min(len(A), i2 + c), max(0, j1 - c), min(len(B), j2 + c)
        nw, bf = '\n'.join(B[b1:b2]), '\n'.join(A[a1:a2])
        if nw and t.count(nw) == 1: break
        c += 1
    pairs.append([nw, bf])
assert apply(t, pairs) == before, 'the listed changes, taken out in order, do not give back the engine before Stage D'
out = { 'about': "Stage D (John, 9 December 2026, 14:43; checkpoint D-a): every change Stage D makes to engine.js, so that test-presentation-only.js can take them out again and find the engine as Stage S closed it, to the letter. Two blocks (the settings CFG.INCIDENTS and the Stage D functions) are cut between their markers; each pair is [the line(s) now, the line(s) before] (an empty 'before' is a line Stage D added). Each later checkpoint of Stage D adds its own changes here, in its own commit, for John's review. D-b (10 December 2026): its settings CFG.DRAMA are inside the first block and its functions (dramaOf, dramaBusy, subsPartDrama, dramaRows) inside the second; its calls are among the pairs.",
        'before': 'legacy/engine.pre-stage-d.js', 'beforeMd5': hashlib.md5(before.encode()).hexdigest(), 'beforeCommit': '20a40d6', 'blocks': blocks, 'pairs': pairs }
json.dump(out, open('tools/reference/stage-d-engine-edits.json', 'w'), indent=1)
print(len(pairs), 'listed changes outside the two blocks')
