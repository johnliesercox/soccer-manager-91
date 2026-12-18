'use strict';
// Stage Q, Q-c1 (John, 18 December 2026, 19:01): the FIXED SET OF MATCHES that the controlled benchmark builds, so that a change of
// the game's rules can never change which matches are measured (the regression's setup stopwatch, test-phase25, takes its 40
// matches from a game played under the current rules; Q-b5e changed which matches those are). The set is made ONCE, from the
// reference build named here, and every build being compared then builds exactly the same matches from it:
//   whole  40 matches under the customer rules (substitution rules off), as the match is captured for the viewer before its
//          timeline is made. The game of seed 4242 (club 3, as test-phase25) is played through its first season; the set is
//          every match of these kinds, in the order played, up to the number shown: 6 with a red card, 6 with a penalty in play,
//          4 decided by a shoot-out, 4 more that went to extra time, 4 with six goals or more; then ordinary league matches
//          spread evenly through the season to make 40. A match of several kinds counts once.
//   halves 16 matches with the substitution rules on (the rules-on preview), as tools/qa-baseline-node.js picks them (seed 5): the
//          first half as it is captured at half-time, and the whole match as it is captured to show the second half
// Nothing in the game uses it. The file is written outside the repository (about 0.6 MB) with the SHA-256 of its matches printed:
// the same reference build always gives the same matches.
//   node tools/qc-fixture.js <reference site dir> <out.json>
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const [SITE, OUT] = process.argv.slice(2).map((x, i) => i === 0? path.resolve(x) : x);
if (!SITE || !OUT){ console.error('usage: node tools/qc-fixture.js <reference site dir> <out.json>'); process.exit(2); }
const E = require(SITE + '/engine.js'); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline']) require(SITE + '/src/matchday/' + f + '.js');
const MD = globalThis.Matchday;
const wasOn = E.CFG.SUBS.on;
// ---- whole matches, customer rules
E.CFG.SUBS.on = false;
const st = E.newGame({ seed: 4242, userClub: 3 }); const all = [];
for (let w = 0; w < 60 && st.season === 1; w++){ const res = E.advanceWeek(st); for (const m of res) all.push(MD.capture(st, m, st.lastWeekInfo)); }
const o = p => p.official, goals = p => o(p).homeGoals + o(p).awayGoals;
const KINDS = [
  ['red card', 6, p => (o(p).cards || []).some(c => c.card === 'red')],
  ['penalty in play', 6, p => (o(p).setPieces || []).some(s => s.kind === 'pen')],
  ['shoot-out', 4, p => !!o(p).shootOut],
  ['extra time', 4, p => !!o(p).extra && !o(p).shootOut],
  ['six goals or more', 4, p => goals(p) >= 6],
];
const chosen = new Map();
for (const [name, n, f] of KINDS){ let k = 0; for (const p of all){ if (k >= n) break; if (!f(p)) continue; if (!chosen.has(p.matchId)) chosen.set(p.matchId, p); k++; } }
const league = all.filter(p => p.competition.kind === 'league' && !chosen.has(p.matchId)); const need = 40 - chosen.size;
for (let i = 0; i < need; i++) { const p = league[Math.floor(i*league.length/need)]; chosen.set(p.matchId, p); }
const whole = [...chosen.values()].sort((a, b) => all.indexOf(a) - all.indexOf(b)).map(p => ({ tags: KINDS.filter(([, , f]) => f(p)).map(([n]) => n), pres: p }));
// ---- the two halves, rules on (as tools/qa-baseline-node.js)
E.CFG.SUBS.on = true; const halves = [];
{ const s = E.newGame({ seed: 5, managers: ['A'], gameId: 'perf' });
  for (let w = 0; halves.length < 16 && w < 8; w++){
    const ws = E.subsWeekStart(s), info = { season: ws.season, week: ws.week }, views = [];
    for (let i = 0; i < ws.matches.length; i++){ const v = E.subsWeekView(s, i, 0); if (v) views.push(v); }
    const firsts = views.map(v => ({ v, p: MD.captureFirstHalf(s, v, info) }));
    for (let p = E.subsWeekPending(s); p.length; p = E.subsWeekPending(s)) E.subsWeekDecide(s, p[0].mgr, [{ i: p[0].i, s: p[0].s, d: null }]);
    for (const m of (E.subsWeekContinue(s, true) || [])){ if (halves.length >= 16) break; const f = firsts.find(x => x.v.home === m.home.id && x.v.away === m.away.id); if (f) halves.push({ first: f.p, whole: MD.capture(s, m, info) }); } } }
E.CFG.SUBS.on = wasOn;
let version = null; try { version = (fs.readFileSync(SITE + '/ui.html', 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1]; } catch (e) {}
const matchesSha256 = crypto.createHash('sha256').update(JSON.stringify({ whole, halves })).digest('hex');   // of the matches alone, so two makings can be compared
const fixture = { made: new Date().toISOString(), from: SITE, version, matchesSha256, whole, halves,
  kinds: Object.fromEntries(KINDS.map(([n]) => [n, whole.filter(x => x.tags.includes(n)).length])) };
const text = JSON.stringify(fixture); fs.writeFileSync(OUT, text);
console.log(`fixture: ${whole.length} whole matches (${Object.entries(fixture.kinds).map(([k, n]) => n + ' ' + k).join(', ')}), ${halves.length} rules-on matches in halves, from ${version}; ${(text.length/1e6).toFixed(2)} MB; the matches' sha256 ${matchesSha256}`);
