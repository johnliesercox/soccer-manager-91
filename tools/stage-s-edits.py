# Stage S: writes tools/reference/stage-s-engine-edits.json, the list of every change Stage S makes to engine.js, for
# test-presentation-only.js to take out again (see that file). Run after a Stage S checkpoint changes the engine, and commit the
# result with that checkpoint, for John's review: python3 tools/stage-s-edits.py
# Each listed change is a stretch of today's engine and the stretch of the engine before Stage S it replaced. From S-c, nearby
# changes are listed together, and each stretch carries enough unchanged lines around it to be found in one place only, so that
# taking the changes out again in order (as the test does) cannot touch the wrong place. The tool checks that it does.
import json, hashlib, difflib
before = open('legacy/engine.pre-stage-s.js').read(); now = open('engine.js').read()
blocks = [["  // ---- Stage S (milestone 4): planned", "};"], ["// ---------- Stage S: substitutions", "// ---------- Match statistics, ratings and records"]]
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
assert apply(t, pairs) == before, 'the listed changes, taken out in order, do not give back the engine before Stage S'
out = json.load(open('tools/reference/stage-s-engine-edits.json'))
out['pairs'] = pairs; out['beforeMd5'] = hashlib.md5(before.encode()).hexdigest()
json.dump(out, open('tools/reference/stage-s-engine-edits.json', 'w'), indent=1)
print(len(pairs), 'listed changes outside the two blocks')
