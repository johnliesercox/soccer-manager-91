#!/usr/bin/env node
// Stage S, checkpoint S-d: the time to set up the match viewer, a half at a time (MATCHDAY-STAGE-S-PLAN.md, section 9: "the setup
// time per half against the C2d figures", 382 to 396 ms for a whole match on the test machine). For the same matches:
//   - with the rules off, the whole match as today (capture, timeline, scene): the C2d measure
//   - with the rules on, the first half at half-time (from the first-half record alone)
//   - with the rules on, the whole match for the second half (both halves' timelines, stitched, and the scene of the match)
// Medians and the slowest tenth, in ms, over N matches of a fixed seed; each build timed alone after a warm-up.
//   node tools/subs-viewer-perf.js [N=24] [--no-d]
'use strict';
const path = require('path'); const R = path.join(__dirname, '..');
const E = require(R + '/engine.js'); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene']) require(R + '/src/matchday/' + f + '.js');
const MD = globalThis.Matchday, N = +(process.argv[2] || 24);
if (process.argv.includes('--no-d')) MD.STYLE.d = false;   // (Stage D, D-a: the same matches with Stage D's switch off, for the comparison)
if (process.argv.includes('--no-db')) MD.STYLE.db = false;   // (Stage D, D-b: the same matches with D-b's switch off: D-a's viewer)
const now = () => Number(process.hrtime.bigint())/1e6, q = (a, f) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length*f))]; };
function games(on){ E.CFG.SUBS.on = on; const st = E.newGame({ seed: 5, managers: ['A'], gameId: 'perf' }); const out = [];
  for (let w = 0; out.length < N && w < 8; w++){
    if (!on){ for (const m of E.advanceWeek(st)){ if (out.length < N) out.push({ m, info: st.lastWeekInfo, st }); } continue; }
    const ws = E.subsWeekStart(st), info = { season: ws.season, week: ws.week }, views = [];
    for (let i = 0; i < ws.matches.length; i++){ const v = E.subsWeekView(st, i, 0); if (v) views.push(v); }
    const firsts = views.map(v => ({ v, info, st }));
    for (let p = E.subsWeekPending(st); p.length; p = E.subsWeekPending(st)) E.subsWeekDecide(st, p[0].mgr, [{ i: p[0].i, s: p[0].s, d: null }]);
    const res = E.subsWeekContinue(st, true) || []; for (const m of res){ if (out.length >= N) break; const f = firsts.find(x => x.v.home===m.home.id && x.v.away===m.away.id); out.push({ m, info, st, first: f }); } }
  return out; }
const time = fn => { fn(); const t0 = now(); fn(); return now() - t0; };   // a warm-up, then the timed build
const off = games(false).map(x => time(() => MD.createScene(MD.withTimeline(MD.capture(x.st, x.m, x.info)))));
const on = games(true); E.CFG.SUBS.on = true;
const first = on.filter(x => x.first).map(x => time(() => MD.createScene(MD.withTimeline(MD.captureFirstHalf(x.st, x.first.v, x.info)))));
const whole = on.map(x => time(() => MD.createScene(MD.withTimeline(MD.capture(x.st, x.m, x.info)))));
const line = (label, a) => console.log(`${label.padEnd(48)} median ${q(a, 0.5).toFixed(0).padStart(4)} ms, slowest tenth ${q(a, 0.9).toFixed(0).padStart(4)} ms, worst ${Math.max(...a).toFixed(0).padStart(4)} ms (${a.length} matches)`);
console.log('match viewer setup, this machine (C2d, rules off, whole match: 382 to 396 ms)');
line('rules off, the whole match (as C2d)', off);
line('rules on, the first half at half-time', first);
line('rules on, the whole match, for the second half', whole);
