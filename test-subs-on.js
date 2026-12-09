// Stage S, checkpoint S-c: whole-season fingerprints with the substitution rules ON. Three games (one, two and four managers),
// two seasons each, played straight through with no human change at half-time; the saved game is hashed after every week and
// compared with tools/reference/subs-on-fingerprint.json, written at S-c. A later change that moves any rules-on result shows here
// and must be explained. (tools/reference/subs-on-fingerprint-3o.json is the same measure from the S-b closing engine, 5517b6a:
// the week in two steps reproduces it exactly when both sides of a match decide at half-time in turn, as that engine had them;
// at S-c both decide from the match as it stood at half-time, which is why the two references differ. MATCHDAY-STAGE-S-C.md.)
// S-d (MATCHDAY-STAGE-S-D.md, "Changes to existing tests"): the reference is written again, because S-d changes what the match
// records hold (the report keeps the substitutes; shots, assists and set pieces are settled a half at a time). S-c's reference is
// kept as subs-on-fingerprint-3p.json; and a second check shows that, with the records left out, every week of the three games is
// still exactly S-c's (subs-on-fingerprint-3p-norecords.json, written by S-c's engine, 3c8668e).
const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
let fails = 0; const ok = (c, m) => { console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools', 'reference', 'subs-on-fingerprint.json'), 'utf8'));
// Stage D, D-a (a justified change, MATCHDAY-STAGE-D-A.md): with the officials' record off, and with it on and left out of the hash
const runOn = extra => JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'tools', 'subs-on-fingerprint.js'), __dirname].concat(extra), { maxBuffer: 64*1024*1024 }).toString());
for (const [label, now] of [['the officials\' record off', runOn(['--no-incidents'])], ['the officials\' record on, left out', runOn(['--strip-incidents'])]])
for (const name of Object.keys(ref)){ const a = ref[name], b = now[name];
  ok(!!b && b.weeks===a.weeks, `${label}: ${name}: ${a.weeks} weeks played (seed ${a.seed})`); if (!b) continue;
  const first = a.hashes.findIndex((h, i) => b.hashes[i]!==h);
  ok(first<0, `${label}: ${name}: with the rules on, the saved game identical after every week of two seasons` + (first<0? ` (final ${b.final})` : `: first differs after week ${first}`)); }
{ const ref0 = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools', 'reference', 'subs-on-fingerprint-3p-norecords.json'), 'utf8'));
  const now0 = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'tools', 'subs-on-fingerprint.js'), __dirname, '--no-records'], { maxBuffer: 64*1024*1024 }).toString());
  for (const name of Object.keys(ref0)){ const a = ref0[name], b = now0[name]; const first = b? a.hashes.findIndex((h, i) => b.hashes[i]!==h) : 0;
    ok(!!b && b.weeks===a.weeks && first<0, `${name}: the match records left out, every week exactly as at S-c` + (b && first>=0? `: first differs after week ${first}` : '')); } }
console.log(`\n${fails? fails + ' FAILURES' : 'all passed'}`); process.exit(fails? 1 : 0);
