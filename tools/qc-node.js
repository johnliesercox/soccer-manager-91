'use strict';
// Stage Q, Q-c1 (John, 18 December 2026, 19:01): the engine-side half of the controlled benchmark that tools/qc-bench.js runs, one
// process per build per round. It builds the FIXED SET OF MATCHES (tools/qc-fixture.js) with the build's own match code, so every
// build builds the same matches whatever its rules:
//   calib        the fixed piece of plain JavaScript of Q-a, best of three (how fast the machine is at this moment)
//   cold         the very first match built in a fresh process (timeline and scene), as the first match after the game is opened:
//                the browser has not yet compiled the match code at its fastest
//   warm         every match of the set built twice over; the second pass is reported (median and the slowest tenth), with the
//                timeline and the scene apart. The first pass is reported too: its mean is what a run of 40 matches in a fresh
//                process gives, as test-phase25's stopwatch does
//   halves       the rules-on preview: the first half at half-time, and the whole match built to show the second half (the work
//                of the first half done again), each median and slowest tenth, after one pass to warm up
//   node tools/qc-node.js <site dir> <fixture.json>            prints one line of JSON
//   node tools/qc-node.js <site dir> --stopwatch               the regression's own stopwatch (test-phase25, unchanged in method:
//                the build's own game of seed 4242 under its own rules, its first 40 matches, createScene alone, the mean), in a
//                fresh process; it is reported beside the controlled figures and keeps its own 400 ms limit
const path = require('path'), fs = require('fs');
const SITE = path.resolve(process.argv[2] || '.'), ARG = process.argv[3];
const E = require(SITE + '/engine.js'); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene']) require(SITE + '/src/matchday/' + f + '.js');
const MD = globalThis.Matchday, now = () => Number(process.hrtime.bigint())/1e6;
const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b.length? b[Math.min(b.length - 1, Math.floor(b.length*p))] : null; };
const r1 = x => x === null? null : Math.round(x*10)/10;
const out = {};
if (ARG === '--stopwatch'){
  const st = E.newGame({ seed: 4242, userClub: 3 }); const all = [];
  for (let w = 0; w < 6; w++){ const res = E.advanceWeek(st); for (const m of res) all.push(MD.withTimeline(MD.capture(st, m, st.lastWeekInfo))); }
  const t0 = Date.now(); let n = 0; for (const p of all.slice(0, 40)){ MD.createScene(p); n++; }
  console.log(JSON.stringify({ stopwatch: r1((Date.now() - t0)/n), matches: n })); process.exit(0);
}
const FX = JSON.parse(fs.readFileSync(ARG, 'utf8'));
const clone = p => JSON.parse(JSON.stringify(p));   // each build gets its own copy, made before the clock starts
{ const t = []; for (let k = 0; k < 3; k++){ const t0 = now(); let h = 0x811c9dc5; const arr = new Float64Array(1 << 16);
    for (let i = 0; i < 3e7; i++){ const j = i & 0xffff; arr[j] = arr[j]*0.5 + Math.sqrt(i); h = Math.imul(h ^ (arr[j] | 0), 16777619); }
    if (h === 42) console.error(''); t.push(now() - t0); }
  out.calib = r1(Math.min(...t)); }
const build = p => { const c = clone(p); const t0 = now(); const tl = MD.withTimeline(c); const t1 = now(); MD.createScene(tl); const t2 = now(); return { timeline: t1 - t0, scene: t2 - t1, total: t2 - t0 }; };
const pass = list => list.map(build);
const sum = (rs, k) => ({ median: r1(q(rs.map(r => r[k]), 0.5)), slowestTenth: r1(q(rs.map(r => r[k]), 0.9)) });
// the first match of a fresh process
{ const r = build(FX.whole[0].pres); out.coldFirst = { total: r1(r.total), timeline: r1(r.timeline), scene: r1(r.scene) }; }
const p1 = pass(FX.whole.map(x => x.pres)), p2 = pass(FX.whole.map(x => x.pres));
out.firstPassMean = r1(p1.reduce((s, r) => s + r.total, 0)/p1.length); out.firstPassSceneMean = r1(p1.reduce((s, r) => s + r.scene, 0)/p1.length);
out.warm = { total: sum(p2, 'total'), timeline: sum(p2, 'timeline'), scene: sum(p2, 'scene') };
out.byKind = {}; for (const k of Object.keys(FX.kinds)){ const rs = p2.filter((_, i) => FX.whole[i].tags.includes(k)); out.byKind[k] = r1(q(rs.map(r => r.total), 0.5)); }
out.slowestMatches = p2.map((r, i) => ({ id: FX.whole[i].pres.matchId, ms: r1(r.total), tags: FX.whole[i].tags })).sort((a, b) => b.ms - a.ms).slice(0, 3);
// the halves, rules on
const wasOn = E.CFG.SUBS.on; E.CFG.SUBS.on = true;
pass(FX.halves.map(x => x.first)); pass(FX.halves.map(x => x.whole));
const h1 = pass(FX.halves.map(x => x.first)), h2 = pass(FX.halves.map(x => x.whole));
E.CFG.SUBS.on = wasOn;
out.firstHalf = sum(h1, 'total'); out.wholeForSecondHalf = sum(h2, 'total');
out.fixtureVersion = FX.version;
console.log(JSON.stringify(out));
