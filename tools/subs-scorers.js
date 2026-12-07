// Stage S, checkpoint S-b: the forwards' share of goals (John, 7 December 2026, 20:40, section 7). Today's scorer rule (pickScorer,
// the game's own random numbers) and the minute-by-minute engine's (subsPickScorer, the match's own numbers) are given the same
// elevens and asked for many scorers each: if the rules are the same, the shares by position agree within their standard errors.
//   node tools/subs-scorers.js [--draws 2000000]
const path = require('path'); const E = require(path.join(__dirname, '..', 'engine.js'));
const args = process.argv.slice(2), N = +(args[args.indexOf('--draws') + 1] || 2000000);
const st = E.newGame({ seed: 818, managers: ['Probe'], gameId: 'sc' }); E.seedRng(818);
const xis = st.clubs.filter(c => c.div >= 1).map(c => ({ xi: E.autoSelect(st, c), plan: { p: 0, r: 0, s: [-1, 0, 1][c.id % 3], m: 0 } }));
const a = { GK: 0, DEF: 0, MID: 0, FWD: 0 }, b = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
let u = 12345; const next = () => { u = (Math.imul(u, 1664525) + 1013904223) >>> 0; return u/4294967296; };
for (let i = 0; i < N; i++){ const t = xis[i % xis.length]; const p1 = E.pickScorer(t.xi, t.plan); a[p1.pos]++;
  const men = t.xi.map(x => ({ p: x.p, slot: x.slot })), p2 = E.subsPickScorer(men, t.plan, next()).p; b[p2.pos]++; }
const share = (o, k) => o[k]/N, se = k => Math.sqrt(share(a, k)*(1 - share(a, k))/N + share(b, k)*(1 - share(b, k))/N);
console.log(`${N} scorers drawn by each rule from the same ${xis.length} elevens`);
for (const k of ['GK', 'DEF', 'MID', 'FWD']) console.log(`  ${k.padEnd(4)} today's rule ${(100*share(a, k)).toFixed(2)}%   the new engine's ${(100*share(b, k)).toFixed(2)}%   difference ${((share(b, k) - share(a, k))/se(k)).toFixed(2)} standard errors`);
