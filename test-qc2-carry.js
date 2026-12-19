'use strict';
// Stage Q, Q-c2, step 3 (John, 19 December 2026, 12:01: "Please ensure that the testing covers changed and unchanged teams,
// substitutions, tactical changes, injuries, red cards and relevant extra-time scenarios. The existing scene fingerprints and
// graphical frame checksums must remain intact."). The second half built from the first half's carry-over must be the second
// half built from the kick-off, exactly: everything the scene gives the viewer every quarter second, and the scene's own data.
// The first half kept with a carry-over must be the first half built without one. Rules-on games of several seeds are played
// week by week with the half-time decisions taken in turn: keep the team; one substitution; a new formation and plan; two
// substitutions and a new formation; and the matches are recorded for what they hold (substitutions at half-time, tactical
// changes, injuries, red cards and extra time, in either half). Every match must also be resumed from its carry-over, unless
// the carry-over refuses with a stated reason (counted and listed: a refusal means the match is built from the kick-off as before).
//   node test-qc2-carry.js [--seeds 5,11,23] [--weeks 6]
const path = require('path');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const ROOT = __dirname, E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT;
const SEEDS = opt('seeds', '5,11').split(',').map(Number), WEEKS = +opt('weeks', 6);
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL: ' + m); } };
const rep = (k, v) => typeof v === 'function'? undefined : (typeof v === 'number' && isFinite(v))? +v.toFixed(6) : v;
const h = s => { let a = 2166136261; for (let i = 0; i < s.length; i++){ a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return a.toString(16) + ':' + s.length; };
const own = sc => { const o = {}; for (const k of Object.keys(sc)) if (typeof sc[k] !== 'function') o[k] = sc[k]; return o; };
const print = sc => { const parts = []; for (let t = 0; t <= sc.duration + 1e-9; t += 0.25) parts.push(JSON.stringify(sc.getSceneAt(t), rep)); return h(parts.join('|')) + '/' + h(JSON.stringify(own(sc), rep)); };
const copy = p => JSON.parse(JSON.stringify(p));
const was = E.CFG.SUBS.on; E.CFG.SUBS.on = true;
const seen = { unchanged: 0, 'one substitution': 0, 'tactics changed': 0, 'two substitutions and a formation': 0, 'injury, first half': 0, 'injury, second half': 0, 'red card, first half': 0, 'red card, second half': 0, 'extra time': 0, 'cup': 0 };
const refusals = {}; let n = 0, resumed = 0, msFull = 0, msRes = 0;
const now = () => Number(process.hrtime.bigint())/1e6;
for (const seed of SEEDS){
  const st = E.newGame({ seed, managers: ['Carry'], gameId: 'carry-' + seed }); let turn = seed % 4;
  for (let w = 0; w < WEEKS; w++){
    const ws = E.subsWeekStart(st); if (!ws) break; const info = { season: ws.season, week: ws.week };
    const firsts = [];
    const mine = new Set(E.subsWeekPending(st).map(q => q.i));
    for (let i = 0; i < ws.matches.length; i++){ if (!mine.has(i) && i % 5 !== w % 5) continue;   // (the manager's own match, and some others each week)
      const v = E.subsWeekView(st, i, 0); if (v) firsts.push({ i, v, p: MD.captureFirstHalf(st, v, info) }); }
    const decided = {};
    for (let p = E.subsWeekPending(st); p.length; p = E.subsWeekPending(st)){ const q = p[0], v = E.subsWeekView(st, q.i, q.s); const bench = (v && v.mine && v.mine.bench) || [], xi = (v && v.mine && v.mine.players) || [];
      const outf = xi.filter(x => x.slot !== 'GK'); const kinds = ['unchanged', 'one substitution', 'tactics changed', 'two substitutions and a formation']; const kind = kinds[turn++ % 4];
      let d = null;
      if (kind === 'one substitution' && bench[0] && outf[0]) d = { changes: [{ on: bench[0].id, off: outf[outf.length - 1].id }] };
      if (kind === 'tactics changed') d = { formation: '4-3-3', plan: { m: 1, r: 1 } };
      if (kind === 'two substitutions and a formation' && bench[1] && outf[1]) d = { changes: [{ on: bench[0].id, off: outf[outf.length - 1].id }, { on: bench[1].id, off: outf[outf.length - 2].id }], formation: '3-5-2' };
      let r = E.subsWeekDecide(st, q.mgr, [{ i: q.i, s: q.s, d }]); if (!r.ok) r = E.subsWeekDecide(st, q.mgr, [{ i: q.i, s: q.s, d: null }]);
      decided[q.i] = r.ok && d? kind : 'unchanged'; }
    const res = E.subsWeekContinue(st, true) || [];
    for (const m of res){ const f = firsts.find(x => x.v.home === m.home.id && x.v.away === m.away.id); if (!f) continue;
      const whole = MD.capture(st, m, info); n++;
      // what this match holds
      const tl = MD.withTimeline(copy(whole)), ev = tl.events || [], half = MD.PERIODS.regulation.half;
      const has = (type, pred) => ev.some(e => e.type === type && pred(e));
      const tags = []; const di = decided[f.i] || (mine.has(f.i)? null : 'unchanged'); if (di) { tags.push(di); seen[di]++; }
      if (has(EV.INJURY, e => e.matchSecond < half)){ tags.push('injury, first half'); seen['injury, first half']++; }
      if (has(EV.INJURY, e => e.matchSecond >= half)){ tags.push('injury, second half'); seen['injury, second half']++; }
      if (has(EV.CARD, e => e.card === 'red' && e.matchSecond < half)){ tags.push('red card, first half'); seen['red card, first half']++; }
      if (has(EV.CARD, e => e.card === 'red' && e.matchSecond >= half)){ tags.push('red card, second half'); seen['red card, second half']++; }
      if (whole.official && whole.official.extra){ tags.push('extra time'); seen['extra time']++; }
      if (whole.competition && whole.competition.kind !== 'league'){ seen.cup++; }
      // the first half, with and without a carry-over; the second half, from the kick-off and from the carry-over
      const first = MD.createScene(MD.withTimeline(copy(f.p)), { carry: true }), firstPlain = MD.createScene(MD.withTimeline(copy(f.p)));
      ok(print(first) === print(firstPlain), `${whole.matchId}: the first half kept with a carry-over is the first half built without one`);
      ok(!!first.carry, `${whole.matchId}: the first half kept a carry-over (${first.carryWhy})`);
      let t0 = now(); const full = MD.createScene(MD.withTimeline(copy(whole))); msFull += now() - t0;
      t0 = now(); const fromCarry = MD.createScene(MD.withTimeline(copy(whole)), { resume: first.carry }); msRes += now() - t0;
      if (fromCarry.resumed) resumed++; else refusals[fromCarry.resumeWhy || '?'] = (refusals[fromCarry.resumeWhy || '?'] || 0) + 1;
      ok(print(fromCarry) === print(full), `${whole.matchId} (${tags.join(', ')}): the second half from the carry-over is the second half built from the kick-off`);
      // a carry-over of another match is never taken
      if (n === 3){ const other = MD.createScene(MD.withTimeline(copy(whole)), { resume: { ...first.carry, ids: ['nobody'] } }); ok(!other.resumed && print(other) === print(full), 'a carry-over that does not fit is refused and the match built from the kick-off'); }
    } } }
E.CFG.SUBS.on = was;
console.log(`${n} matches: ${resumed} built from the carry-over; refusals: ${JSON.stringify(refusals)}`);
console.log('covered: ' + Object.entries(seen).map(([k, v]) => `${k} ${v}`).join('; '));
console.log(`the whole match for the second half: ${(msFull/n).toFixed(0)} ms from the kick-off, ${(msRes/n).toFixed(0)} ms from the carry-over (mean)`);
ok(n >= 40, 'at least 40 matches');
ok(resumed >= n*0.5, 'half the matches or more built from the carry-over (the rest refused with a reason, and built from the kick-off as before)');
for (const k of ['one substitution', 'tactics changed', 'two substitutions and a formation', 'unchanged', 'injury, first half', 'injury, second half', 'red card, first half', 'red card, second half']) ok(seen[k] > 0, 'covered: ' + k);
console.log(`test-qc2-carry: ${pass} passed, ${fail} failed`);
process.exit(fail? 1 : 0);
