# Stage S: writes tools/reference/stage-s-engine-edits.json, the list of every change Stage S makes to engine.js, for
# test-presentation-only.js to take out again (see that file). Run after a Stage S checkpoint changes the engine, and commit the
# result with that checkpoint, for John's review: python3 tools/stage-s-edits.py
import json, hashlib, difflib
before = open('legacy/engine.pre-stage-s.js').read(); now = open('engine.js').read()
blocks = [["  // ---- Stage S (milestone 4): planned", "};"], ["// ---------- Stage S: substitutions", "// ---------- Match statistics, ratings and records"]]
t = now
for a, b in blocks:
    i = t.index(a); j = t.index(b, i); t = t[:i] + t[j:]
A = before.split('\n'); B = t.split('\n'); pairs = []
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if tag == 'equal': continue
    pairs.append(['\n'.join(B[j1:j2]), '\n'.join(A[i1:i2])])
out = json.load(open('tools/reference/stage-s-engine-edits.json'))
out['pairs'] = pairs; out['beforeMd5'] = hashlib.md5(before.encode()).hexdigest()
json.dump(out, open('tools/reference/stage-s-engine-edits.json', 'w'), indent=1)
print(len(pairs), 'listed changes outside the two blocks')
