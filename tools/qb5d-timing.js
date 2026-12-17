'use strict';
// Stage Q, Q-b5d (UI14): the text match's playback timing, measured on the game's own module (src/matchday/textmatch.js). READ ONLY:
// it plays games by the engine's own functions in this process and reads each match as the text match reads it. Nothing is saved.
// John, 17 December 2026, 18:51, asked for "Playback timing measurements" with the checkpoint. It measures:
//   1. ordinary matches, matches after extra time and matches with a shoot-out, from kick-off to the Full time button, at 1x
//   2. the rules-on preview: the first half on its own (to the Half-time team talk button), and the second half from its restart
//      (Text match: the second half), with the substitution rules on and the half-time decisions left as they come
//   3. at 2x: the same, halved (the playback runs on real time, so 2x is exactly half; shown for the record)
//   node tools/qb5d-timing.js [--games 4] [--seasons 2]
const path = require('path'); const R = path.join(__dirname, '..');
const E = require(path.join(R, 'engine.js')); globalThis.Engine = E;   // (capture reads the record's set pieces and shoot-out from a global Engine, as the page has it)
for (const f of ['schema', 'capture', 'timeline', 'playback', 'textmatch']) require(path.join(R, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, P = MD.PERIODS;
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0? +args[i + 1] : d; };
const GAMES = opt('games', 4), SEASONS = opt('seasons', 2);
const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return s.length? s[Math.min(s.length - 1, Math.floor(s.length*f))] : NaN; }, f1 = x => x.toFixed(1);
const total = p => { const L = MD.text.linesOf(p); return MD.text.timing(p, L).total; };
const out = { normal: [], extra: [], pens: [], lines: [], first: [], second: [] };
for (let gi = 0; gi < GAMES; gi++){ const g = E.newGame({ seed: 4100 + gi, userClub: [52, 30, 14, 0][gi % 4], gameId: 'qb5d' + gi });
  for (let w = 0; w < SEASONS*E.CFG.WEEKS; w++){ const res = E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } }
    res.forEach((m, i) => { if (!m.extra && (i + w) % 9) return; let p; try { p = MD.withTimeline(MD.capture(g, m, g.lastWeekInfo)); } catch (e){ return; }
      const t = total(p); out.lines.push(MD.text.linesOf(p).length); (m.extra && m.extra.startsWith('pens')? out.pens : m.extra? out.extra : out.normal).push(t); }); }
  process.stderr.write(`game ${gi + 1} of ${GAMES}\n`); }
// the rules-on preview: the first half on its own, and the second half from its restart
{ const key = require.resolve(path.join(R, 'engine.js')), keep = require.cache[key]; delete require.cache[key]; const E2 = require(path.join(R, 'engine.js')); require.cache[key] = keep; E2.CFG.SUBS.on = true;
  for (let gi = 0; gi < 2; gi++){ const g = E2.newGame({ seed: 5100 + gi, userClub: 52, gameId: 'qb5dr' + gi });
    for (let w = 0; w < 30; w++){ E2.subsWeekStart(g); const mine = [];
      for (const it of E2.subsWeekPending(g)){ const v = E2.subsWeekView(g, it.i, it.s); try { out.first.push(total(MD.withTimeline(MD.captureFirstHalf(g, v, { season: g.weekStep.season, week: g.weekStep.week })))); mine.push(v.home + '-' + v.away); } catch (e){} }
      for (;;){ const pd = E2.subsWeekPending(g); if (!pd.length) break; const r = E2.subsWeekDecide(g, pd[0].mgr, [{ i: pd[0].i, s: pd[0].s, d: null }]); if (!r.ok) break; }
      const res = E2.subsWeekContinue(g, false), list = Array.isArray(res)? res : (res && res.results) || [];
      for (const m of list){ if (!mine.includes(m.home.id + '-' + m.away.id)) continue; try { const p = MD.withTimeline(MD.capture(g, m, g.lastWeekInfo)); out.second.push(total(p) - MD.text.secondHalfFrom(p)); } catch (e){} }
      if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } } } }
const N = out.normal;
console.log(`Stage Q, Q-b5d: the text match's playback timing, on the game's own module (src/matchday/textmatch.js), at 1x. ${N.length + out.extra.length + out.pens.length} matches of ${GAMES} games of ${SEASONS} seasons (every match that went to extra time, one in nine of the rest)\n`);
console.log(`ordinary matches (${N.length}): median ${f1(q(N, 0.5))} s, 10% ${f1(q(N, 0.1))}, 90% ${f1(q(N, 0.9))}, 99% ${f1(q(N, 0.99))}, longest ${f1(Math.max(...N))}; over 60 s: ${N.filter(x => x > 60).length} | at 2x: median ${f1(q(N, 0.5)/2)} s, longest ${f1(Math.max(...N)/2)}`);
console.log(`after extra time (${out.extra.length}): median ${f1(q(out.extra, 0.5))} s, longest ${f1(Math.max(...out.extra))}`);
console.log(`with a shoot-out (${out.pens.length}): median ${f1(q(out.pens, 0.5))} s, 90% ${f1(q(out.pens, 0.9))}, longest ${f1(Math.max(...out.pens))}`);
console.log(`lines a match: median ${q(out.lines, 0.5)}, 95% ${q(out.lines, 0.95)}, most ${Math.max(...out.lines)}`);
console.log(`rules-on preview: the first half on its own (${out.first.length}) median ${f1(q(out.first, 0.5))} s, longest ${f1(Math.max(...out.first))} | the second half from its restart (${out.second.length}) median ${f1(q(out.second, 0.5))} s, 10% ${f1(q(out.second, 0.1))}, 90% ${f1(q(out.second, 0.9))}, longest ${f1(Math.max(...out.second))}`);
