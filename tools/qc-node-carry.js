'use strict';
// Stage Q, Q-c2, step 3: the second half's preparation as the match view makes it, on the FIXED SET (tools/qc-fixture.js): the
// first half built with { carry: true }, then the whole match for the second half built with { resume: carry } (a build without
// the carry-over, such as the Q-b5f reference, ignores both and builds from the kick-off, which is what its viewer does). One pass
// to warm up, then the 16 matches timed; prints one line of JSON (median and slowest tenth, and how many were resumed).
//   node tools/qc-node-carry.js <site dir> <fixture.json>
const path = require('path'), fs = require('fs');
const SITE = path.resolve(process.argv[2]), FX = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const E = require(SITE + '/engine.js'); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene']) require(SITE + '/src/matchday/' + f + '.js');
const MD = globalThis.Matchday, now = () => Number(process.hrtime.bigint())/1e6, copy = p => JSON.parse(JSON.stringify(p));
const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length*p))]; };
E.CFG.SUBS.on = true;
const run = () => FX.halves.map(x => { const first = MD.createScene(MD.withTimeline(copy(x.first)), { carry: true }); const c = first.carry || null;
  const w = copy(x.whole); const t0 = now(); const sc = MD.createScene(MD.withTimeline(w), c? { resume: c } : undefined); return { ms: now() - t0, resumed: !!sc.resumed }; });
run(); const r = run();
console.log(JSON.stringify({ secondHalfMedian: +q(r.map(x => x.ms), 0.5).toFixed(1), secondHalfSlowestTenth: +q(r.map(x => x.ms), 0.9).toFixed(1), resumed: r.filter(x => x.resumed).length, of: r.length }));
