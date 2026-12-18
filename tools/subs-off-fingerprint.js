// Stage S, checkpoint S-a (John, 7 December 2026, 17:22: "Please establish the rules-off whole-season fingerprints before
// changing the engine"). With the substitution rules off, the engine must give exactly the results it gave before Stage S.
// This plays whole seasons from fixed seeds, engine only, and prints a hash of the saved game after every week (the game as
// ui.html saves it: everything but the last week's match objects). The reference, tools/reference/subs-off-fingerprint.json,
// was written from the engine as it stood at commit be9d9eb, before any Stage S change; test-subs-off.js compares with it.
//
//   node tools/subs-off-fingerprint.js [root] [--seasons N] [--out file]
//
// Three games: one manager (seed 1991), two managers (seed 2027), four managers (seed 77), three seasons each by default.
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const flag = (k, d) => { const i = args.indexOf(k); return i>=0? args[i+1] : d; };
const ROOT = path.resolve(args[0] && !args[0].startsWith('--')? args[0] : path.join(__dirname, '..'));
const SEASONS = +flag('--seasons', 3), OUT = flag('--out', null);
// CHANGED AT Q-b5e (John, 18 December 2026, 11:22): this suite holds the engine to older engines or to references recorded before the
// approved Q-b5e rules, so it runs with those five rules off (tools/rules-qb5d.js), as it already does for earlier approved changes.
// test-qb5e.js part 0 proves that switched off the engine is the Q-b5d engine in every field; the rules are held by test-qb5e.js.
const E = require(path.join(__dirname, 'rules-qb5d.js'))(require(path.join(ROOT, 'engine.js')));
if (E.CFG.SUBS) E.CFG.SUBS.on = false;
// Stage D, D-a: --no-incidents turns the officials' record off (CFG.INCIDENTS, the Stage D development switch), so the engine
// is the one the references were written from; --strip-incidents keeps it on and leaves the record out of the hash (the
// reports' os and the first half's inc), which shows that keeping it changes nothing else in the game
if (args.includes('--no-incidents') && E.CFG.INCIDENTS) E.CFG.INCIDENTS.on = false;
// (Stage D, D-b, a justified change: D-b's record of appeals, consultations and confrontations, `dr`, is left out wherever D-a's `os` is: the older references have neither)
const STRIP = args.includes('--strip-incidents'), stripper = (k, v) => (STRIP && (k==='os' || k==='inc' || k==='dr') && Array.isArray(v))? undefined : v;   // (from Stage S: the rules off; before it there is no such switch)
const h = s => { let a = 2166136261; for (let i = 0; i < s.length; i++){ a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return a.toString(16).padStart(8, '0'); };
const snapshot = st => JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null }), stripper);
const GAMES = [
  { name: 'one manager', seed: 1991, managers: ['John'] },
  { name: 'two managers', seed: 2027, managers: ['Ann', 'Bob'] },
  { name: 'four managers', seed: 77, managers: ['Ann', 'Bob', 'Cat', 'Dan'] },
];
const out = {};
for (const g of GAMES){
  const st = E.newGame({ seed: g.seed, managers: g.managers, gameId: 'fp-' + g.seed });
  const weeks = [h(snapshot(st))]; let n = 0;
  while (st.season <= SEASONS && n < SEASONS*(E.CFG.WEEKS + 2)){ E.advanceWeek(st); n++; weeks.push(h(snapshot(st))); }
  const goals = st.honours? st.honours.length : 0;
  out[g.name] = { seed: g.seed, weeks: weeks.length, final: weeks[weeks.length - 1], hashes: weeks, honours: goals };
}
const text = JSON.stringify(out);
if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
else console.log(text);
