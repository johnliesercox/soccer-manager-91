'use strict';
// Stage Q, Q-a: the engine-side half of the repeatable baseline (tools/qa-baseline.js runs it, once per build per round, each in
// its own process so that two builds never share one). Everything is from fixed seeds, so every run measures the same work:
//   calib      a fixed piece of plain JavaScript, best of three: how fast the machine is at this moment
//   setup      the match viewer's setup (capture, timeline, scene), as tools/subs-viewer-perf.js: rules off, the whole match;
//              rules on, the first half at half-time; rules on, the whole match for the second half. Median of 16 matches each
//   week       a week in the engine: rules off (one step) and rules on (both steps), median of the first 12 weeks of seed 11
//   save/load  the game as the page saves it (text, then packed with gzip): before kick-off and at half-time, the time to write it
//              and to read it back (parse, then the engine's restore), and its size
//   node tools/qa-baseline-node.js <site dir>      prints one line of JSON
const path = require('path'), zlib = require('zlib'), R = path.resolve(process.argv[2] || '.');
const E = require(R + '/engine.js'); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene']) require(R + '/src/matchday/' + f + '.js');
const MD = globalThis.Matchday, now = () => Number(process.hrtime.bigint())/1e6;
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length? b[b.length >> 1] : null; };
const out = {};
// ---- calibration
{ const t = []; for (let k = 0; k < 3; k++){ const t0 = now(); let h = 0x811c9dc5; const arr = new Float64Array(1 << 16);
    for (let i = 0; i < 3e7; i++){ const j = i & 0xffff; arr[j] = arr[j]*0.5 + Math.sqrt(i); h = Math.imul(h ^ (arr[j] | 0), 16777619); }
    if (h === 42) console.error('');   // keep the work
    t.push(now() - t0); }
  out.calib = Math.min(...t); }
// ---- setup
{ const N = 16;
  const games = on => { E.CFG.SUBS.on = on; const st = E.newGame({ seed: 5, managers: ['A'], gameId: 'perf' }); const list = [];
    for (let w = 0; list.length < N && w < 8; w++){
      if (!on){ for (const m of E.advanceWeek(st)) if (list.length < N) list.push({ m, info: st.lastWeekInfo, st }); continue; }
      const ws = E.subsWeekStart(st), info = { season: ws.season, week: ws.week }, views = [];
      for (let i = 0; i < ws.matches.length; i++){ const v = E.subsWeekView(st, i, 0); if (v) views.push(v); }
      for (let p = E.subsWeekPending(st); p.length; p = E.subsWeekPending(st)) E.subsWeekDecide(st, p[0].mgr, [{ i: p[0].i, s: p[0].s, d: null }]);
      for (const m of (E.subsWeekContinue(st, true) || [])){ if (list.length >= N) break; const f = views.find(v => v.home===m.home.id && v.away===m.away.id); list.push({ m, info, st, first: f }); } }
    return list; };
  const time = fn => { fn(); const t0 = now(); fn(); return now() - t0; };
  out.setupOff = med(games(false).map(x => time(() => MD.createScene(MD.withTimeline(MD.capture(x.st, x.m, x.info))))));
  const on = games(true); E.CFG.SUBS.on = true;
  out.setupFirstHalf = med(on.filter(x => x.first).map(x => time(() => MD.createScene(MD.withTimeline(MD.captureFirstHalf(x.st, x.first, x.info))))));
  out.setupWholeForSecond = med(on.map(x => time(() => MD.createScene(MD.withTimeline(MD.capture(x.st, x.m, x.info))))));
  E.CFG.SUBS.on = false; }
// ---- the week, and saving and loading
{ const ser = st => JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null, clubs: st.clubs.map(c => Object.assign({}, c, { xi: null })) }));
  const wOff = [], wOn = [], sv = { before: [], half: [] }, ld = { before: [], half: [] }, size = {};
  E.CFG.SUBS.on = false; { const st = E.newGame({ seed: 11, managers: ['John'], gameId: 'pf' }); for (let w = 0; w < 12; w++){ const t = now(); E.advanceWeek(st); wOff.push(now() - t); } }
  E.CFG.SUBS.on = true; { const st = E.newGame({ seed: 11, managers: ['John'], gameId: 'pf' });
    const saveLoad = k => { let t = now(); const s = ser(st), z = zlib.gzipSync(s); sv[k].push(now() - t); size[k] = { kb: +(s.length/1024).toFixed(0), packedKb: +(z.length/1024).toFixed(0) };
      t = now(); E.restore(JSON.parse(zlib.gunzipSync(z).toString())); ld[k].push(now() - t); };
    for (let w = 0; w < 12; w++){ saveLoad('before'); const t = now(); E.subsWeekStart(st); const a = now() - t; saveLoad('half');
      const t2 = now(); for (;;){ const p = E.subsWeekPending(st); for (const q of p) E.subsWeekDecide(st, q.mgr, [{ i: q.i, s: q.s, d: null }]); if (E.subsWeekContinue(st, false)) break; } wOn.push(a + now() - t2); } }
  E.CFG.SUBS.on = false;
  Object.assign(out, { weekOff: med(wOff), weekOn: med(wOn), saveBefore: med(sv.before), loadBefore: med(ld.before), saveHalf: med(sv.half), loadHalf: med(ld.half),
    sizeBeforeKb: size.before.kb, sizeBeforePackedKb: size.before.packedKb, sizeHalfKb: size.half.kb, sizeHalfPackedKb: size.half.packedKb }); }
for (const k in out) if (typeof out[k] === 'number') out[k] = +out[k].toFixed(1);
console.log(JSON.stringify(out));
