'use strict';
// Stage Q, Q-b5d (UI14, the text match): THE MEASUREMENTS BEHIND THE PROPOSAL of 17 December 2026. NOT PART OF THE GAME. READ ONLY:
// it plays games by the engine's own functions in this process, and for a sample of their matches builds exactly what the watched
// match is built from (Matchday.capture and Matchday.withTimeline: the match's record and the football planned from it, with no
// pictures). It saves nothing and changes nothing.
//   node tools/qb5d-proposal/measure.js [--games 4] [--seasons 2] [--json out.json]
// It answers four questions for the proposal:
//   1. What the text match would tell: the lines it would show in a match, by kind, from the watched match's own events.
//   2. How long it would take under the proposed timing (text.js), for ordinary matches, extra time and shoot-outs, and the worst.
//   3. Where the chances come from: the match record keeps every player's shots and shots on target; the watched match shows some of
//      them at the minutes its football is planned for. Whether every chance shown is one the record gives that player.
//   4. How long the watched match really takes now (John, 17 December 2026: "please check whether the stated viewing durations are
//      still accurate"): the whole match and the first half, at 1x, with goal replays on and off, as the playback works it out.
const path = require('path'), fs = require('fs'); const R = path.join(__dirname, '..', '..');
const E = require(path.join(R, 'engine.js')); globalThis.Engine = E;   // (capture reads the engine's set pieces and shoot-out from a global Engine, as the page has it; without it they are left out)
for (const f of ['schema', 'capture', 'timeline', 'playback']) require(path.join(R, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, P = MD.PERIODS; const T = require('./text.js');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0? args[i + 1] : d; };
const GAMES = +opt('games', 4), SEASONS = +opt('seasons', 2), JSON_OUT = opt('json', null);
const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return s.length? s[Math.min(s.length - 1, Math.floor(s.length*f))] : NaN; };
const f1 = x => x.toFixed(1);
// the real seconds the watched match takes, at 1x, up to match second `upTo` (Infinity: all of it), with or without replays
function watched(p, upTo){ const pb = MD.createPlayback(p, {}); const map = pb.timeMap(); pb.dispose();
  let real = 0; for (const s of map.segs){ if (s.a >= upTo) break; real += (Math.min(s.b, upTo) - s.a)/s.rate; }
  const reps = map.replays.filter(r => r.at < upTo).reduce((t, r) => t + r.real, 0); return { plain: real + 2.5, replays: real + reps + 2.5 }; }   // (2.5: the playback's hold on the final whistle)
const out = { matches: 0, normal: [], extra: [], pens: [], kinds: {}, linesPer: [], chances: { shown: 0, beyond: 0, onBeyond: 0 }, watch: { whole: [], wholeRep: [], half: [], halfRep: [] }, worst: null, examples: [] };
for (let gi = 0; gi < GAMES; gi++){
  const g = E.newGame({ seed: 4100 + gi, userClub: [52, 30, 14, 0][gi % 4], gameId: 'qb5d' + gi });
  for (let w = 0; w < SEASONS*E.CFG.WEEKS; w++){
    const res = E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } }
    res.forEach((m, i) => {
      if (!m.extra && (i + w) % 9) return;   // every match with extra time; one in nine of the others
      let p; try { p = MD.withTimeline(MD.capture(g, m, g.lastWeekInfo)); } catch (e){ return; }
      out.matches++;
      const lines = T.linesOf(p), plan = T.timing(p, lines);
      out.linesPer.push(lines.length); for (const l of lines) out.kinds[l.kind] = (out.kinds[l.kind] || 0) + 1;
      (m.extra && m.extra.startsWith('pens')? out.pens : m.extra? out.extra : out.normal).push(plan.total);
      if (!m.extra && (!out.worst || plan.total > out.worst.total)) out.worst = { total: plan.total, score: m.gH + '-' + m.gA, lines: lines.length, home: m.home.name, away: m.away.name, clock: plan.clock, pauses: plan.pauses };
      // 3. every chance shown is one the record gives that player: no more shots, and no more on target, than the record keeps
      const rec = p.official.shots || {}, seen = {};
      for (const e of p.events){ if (!/^SHOT_(SAVED|WIDE|POST|BLOCKED)$/.test(e.type) && !(e.type === EV.GOAL && !e.so)) continue; const s = seen[e.playerId] || (seen[e.playerId] = [0, 0]); s[0]++; if (e.type === EV.SHOT_SAVED || e.type === EV.GOAL) s[1]++; }
      for (const id of Object.keys(seen)){ const r = rec[id] || [0, 0]; out.chances.shown += seen[id][0]; if (seen[id][0] > r[0]) out.chances.beyond += seen[id][0] - r[0]; if (seen[id][1] > r[1]) out.chances.onBeyond += seen[id][1] - r[1]; }
      // 3b. of the chances the text match would tell, how many the watched match shows in its highlights (the rest it passes in a fast-forward)
      { const pb = MD.createPlayback(p, {}), segs = pb.timeMap().segs; pb.dispose(); const shownByWatch = l => { const sg = segs.find(x => l.t >= x.a && l.t < x.b); return !!(sg && !sg.ff); };
        for (const l of lines) if (l.kind === 'chance' || l.kind === 'save'){ out.chances.told = (out.chances.told || 0) + 1; if (shownByWatch(l)) out.chances.inHighlights = (out.chances.inHighlights || 0) + 1; }
        // decision D1, option B: only the chances the watched match shows; the time an ordinary match would then take
        if (!m.extra){ const lb = lines.filter(l => (l.kind !== 'chance' && l.kind !== 'save') || shownByWatch(l)); (out.normalB = out.normalB || []).push(T.timing(p, lb).total); } }
      // 4. the watched match, now
      if (!m.extra){ const a = watched(p, Infinity), h = watched(p, P.regulation.half); out.watch.whole.push(a.plain); out.watch.wholeRep.push(a.replays); out.watch.half.push(h.plain - 2.5); out.watch.halfRep.push(h.replays - 2.5); }
    });
  }
  process.stderr.write(`game ${gi + 1} of ${GAMES}: ${out.matches} matches so far\n`);
}
// the rules-on preview: the first half on its own, as Watch the first half shows it, and as the text match would tell it
{ const key = require.resolve(path.join(R, 'engine.js')), keep = require.cache[key]; delete require.cache[key]; const E2 = require(path.join(R, 'engine.js')); require.cache[key] = keep; E2.CFG.SUBS.on = true;
  out.rules = { watched: [], watchedRep: [], text: [] };
  for (let gi = 0; gi < Math.min(2, GAMES); gi++){ const g = E2.newGame({ seed: 5100 + gi, userClub: 52, gameId: 'qb5dr' + gi });
    for (let w = 0; w < 30; w++){ const ws = E2.subsWeekStart(g);
      for (const it of E2.subsWeekPending(g)){ const v = E2.subsWeekView(g, it.i, it.s); let p; try { p = MD.withTimeline(MD.captureFirstHalf(g, v, { season: g.weekStep.season, week: g.weekStep.week })); } catch (e){ continue; }
        const a = watched(p, Infinity); out.rules.watched.push(a.plain - 2.5); out.rules.watchedRep.push(a.replays - 2.5); out.rules.text.push(T.timing(p, T.linesOf(p)).total); }
      for (;;){ const pd = E2.subsWeekPending(g); if (!pd.length) break; const r = E2.subsWeekDecide(g, pd[0].mgr, [{ i: pd[0].i, s: pd[0].s, d: null }]); if (!r.ok) break; }
      E2.subsWeekContinue(g, false); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } } } }
const N = out.normal;
console.log(`Stage Q, Q-b5d: the text match, measured on ${out.matches} matches of ${GAMES} games of ${SEASONS} seasons (every match that went to extra time, one in nine of the rest)\n`);
console.log('1. What it would tell, a match on average: ' + Object.entries(out.kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v/out.matches).toFixed(1)}`).join(', ') + ` | lines a match: median ${q(out.linesPer, 0.5)}, 95% ${q(out.linesPer, 0.95)}, most ${Math.max(...out.linesPer)}`);
console.log(`2. How long, under the proposed timing: ordinary matches (${N.length}) median ${f1(q(N, 0.5))} s, 90% ${f1(q(N, 0.9))}, 99% ${f1(q(N, 0.99))}, longest ${f1(Math.max(...N))}; over 60 s: ${N.filter(x => x > 60).length}`);
console.log(`   decision D1, option B (only the chances the watched match shows): ordinary matches median ${f1(q(out.normalB, 0.5))} s, 90% ${f1(q(out.normalB, 0.9))}, longest ${f1(Math.max(...out.normalB))}`);
console.log(`   after extra time (${out.extra.length}): median ${f1(q(out.extra, 0.5))} s, longest ${f1(Math.max(...out.extra, 0))} | with a shoot-out (${out.pens.length}): median ${f1(q(out.pens, 0.5))} s, longest ${f1(Math.max(...out.pens, 0))}`);
console.log(`   the longest ordinary match: ${out.worst.home} ${out.worst.score} ${out.worst.away}, ${out.worst.lines} lines, ${f1(out.worst.total)} s (the clock ${f1(out.worst.clock)} s, pauses ${f1(out.worst.pauses)} s)`);
console.log(`3. Chances: ${out.chances.shown} shots in the watched match's plan (goals included); beyond the shots the record gives that player: ${out.chances.beyond}; on target beyond the record: ${out.chances.onBeyond} | of the ${out.chances.told} chances and saves the text match would tell, the watched match shows ${out.chances.inHighlights} (${(100*out.chances.inHighlights/out.chances.told).toFixed(0)}%) in its highlights and passes the rest in its fast-forwards`);
const W = out.watch; console.log(`4. The watched match now, at 1x (ordinary matches, ${W.whole.length}): the whole match with goal replays on, median ${f1(q(W.wholeRep, 0.5))} s (10% to 90%: ${f1(q(W.wholeRep, 0.1))} to ${f1(q(W.wholeRep, 0.9))}); with them off ${f1(q(W.whole, 0.5))} s (${f1(q(W.whole, 0.1))} to ${f1(q(W.whole, 0.9))}) | the first half, replays on ${f1(q(W.halfRep, 0.5))} s (${f1(q(W.halfRep, 0.1))} to ${f1(q(W.halfRep, 0.9))}), off ${f1(q(W.half, 0.5))} s`);
{ const r = out.rules; console.log(`5. The rules-on preview, the first half on its own (${r.watched.length} halves): Watch the first half with replays on, median ${f1(q(r.watchedRep, 0.5))} s (${f1(q(r.watchedRep, 0.1))} to ${f1(q(r.watchedRep, 0.9))}), off ${f1(q(r.watched, 0.5))} s | the text first half, median ${f1(q(r.text, 0.5))} s, longest ${f1(Math.max(...r.text))}`); }
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ matches: out.matches, normal: { median: q(N, 0.5), p90: q(N, 0.9), p99: q(N, 0.99), max: Math.max(...N), over60: N.filter(x => x > 60).length, n: N.length }, optionB: { median: q(out.normalB, 0.5), p90: q(out.normalB, 0.9), max: Math.max(...out.normalB) }, extra: { n: out.extra.length, median: q(out.extra, 0.5), max: Math.max(...out.extra, 0) }, pens: { n: out.pens.length, median: q(out.pens, 0.5), max: Math.max(...out.pens, 0) }, kinds: out.kinds, chances: out.chances, watch: { wholeRep: q(W.wholeRep, 0.5), whole: q(W.whole, 0.5), wholeRepP10: q(W.wholeRep, 0.1), wholeRepP90: q(W.wholeRep, 0.9), halfRep: q(W.halfRep, 0.5), half: q(W.half, 0.5), halfRepP10: q(W.halfRep, 0.1), halfRepP90: q(W.halfRep, 0.9) }, worst: out.worst, rules: { n: out.rules.watched.length, watchedRep: q(out.rules.watchedRep, 0.5), watched: q(out.rules.watched, 0.5), watchedRepP10: q(out.rules.watchedRep, 0.1), watchedRepP90: q(out.rules.watchedRep, 0.9), text: q(out.rules.text, 0.5), textMax: Math.max(...out.rules.text) } }, null, 1));
