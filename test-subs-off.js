// Stage S, checkpoint S-a: with the substitution rules off, the engine gives exactly the results it gave before Stage S.
// Three games (one, two and four managers) played for three whole seasons from fixed seeds; the saved game is hashed after
// every week and compared with tools/reference/subs-off-fingerprint.json, written from the engine at commit be9d9eb, before
// any Stage S change (John, 7 December 2026, 17:22: "Please establish the rules-off whole-season fingerprints before changing
// the engine").
const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
let fails = 0; const ok = (c, m) => { console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools', 'reference', 'subs-off-fingerprint.json'), 'utf8'));
// Stage D, D-a (a justified change, MATCHDAY-STAGE-D-A.md): the engine now keeps the officials' record (offsides and goals
// disallowed, CFG.INCIDENTS), which the saved game's match reports carry. So the reference is compared twice: with the record
// switched off (the engine as the reference was written from), and with it on and the record left out of the hash, which shows
// that keeping it consumes none of the game's random numbers and changes nothing else, week by week, for three seasons
const run = extra => JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'tools', 'subs-off-fingerprint.js'), __dirname].concat(extra), { maxBuffer: 64*1024*1024 }).toString());
for (const [label, now] of [['the officials\' record off', run(['--no-incidents'])], ['the officials\' record on, left out', run(['--strip-incidents'])]])
for (const name of Object.keys(ref)){
  const a = ref[name], b = now[name];
  ok(!!b && b.weeks===a.weeks, `${label}: ${name}: ${a.weeks} weeks played (seed ${a.seed})`);
  if (!b) continue;
  const first = a.hashes.findIndex((h, i) => b.hashes[i]!==h);
  ok(first<0, `${label}: ${name}: the saved game identical after every week of three seasons` + (first<0? ` (final ${b.final})` : `: first differs after week ${first}`));
}
// and the switch exists and is off by default at S-a (the rules are built and tested, not yet in play)
const E = require('./engine.js');
ok(!!E.CFG.SUBS, 'CFG.SUBS exists');
ok(E.CFG.SUBS && E.CFG.SUBS.on===false, 'the substitution rules are off by default at checkpoint S-a');
const st = E.newGame({ seed: 5, managers: ['A'], gameId: 'x' });
ok(st.subs===undefined, 'with the rules off a new game carries nothing new');
console.log(`\n${fails? fails + ' FAILURES' : 'all passed'}`); process.exit(fails? 1 : 0);
