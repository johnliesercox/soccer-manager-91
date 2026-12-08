// Stage S, checkpoint S-c: the week in two steps and the saved game (MATCHDAY-STAGE-S-PLAN.md, sections 7.1 to 7.3; John,
// 8 December 2026, 15:17, sections 4 and 5). Engine only. Whole seasons with the substitution rules on are played three ways,
// with the same half-time decisions by the human managers (a fixed rule that changes tired men, attacks when behind and plans
// a second-half change):
//   straight: the steps one after another, never saved;
//   reloaded: the game saved and loaded again (as the page does: JSON, then restore) after the first halves, after every
//     manager's decision, at every European half-time and at every full time;
//   crashed:  as reloaded, but every second step first fails part way through (an error thrown in the middle of the round),
//     the half-finished game is thrown away, and the step is run again from the saved game.
// All three must give the same game after every week: every result, balance, statistic, record and news item. Also: nothing
// is played twice (starting a week again, or continuing a week already closed, changes nothing); a manager's half-time view
// is the same whatever the other manager in the match has decided; a decision that is not allowed is refused and seals
// nothing; weeks with a domestic and a European round; cup ties with extra time and penalties; a season ending and the next
// one beginning.
const E = require('./engine.js');
E.CFG.SUBS.on = true;
// a second copy of the engine, for the attempt that fails: as when the page itself fails, nothing of that attempt (not even the
// game's random numbers it used) reaches the game that is carried on from the save
const E2 = (() => { const p = require.resolve('./engine.js'); const keep = require.cache[p]; delete require.cache[p]; const e = require('./engine.js'); require.cache[p] = keep; e.CFG.SUBS.on = true; return e; })();
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('  FAIL ' + m); } else console.log('  ok   ' + m); };
const snap = st => JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null, clubs: st.clubs.map(c => Object.assign({}, c, { xi: null })) }));
const reload = st => E.restore(JSON.parse(snap(st)));
// (loading a game also fills in any default a saved game lacks: E.migrate. The straight run has the same defaults filled in at the
// same points, so that only the saving and loading differ between the runs.)
const norm = st => { E.migrate(st); return st; };
// the game's content in a fixed order (two saves of the same game can list an object's fields in a different order, which means nothing)
const canon = v => Array.isArray(v)? '[' + v.map(canon).join(',') + ']' : v && typeof v==='object'? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v===undefined? null : v);
const same = st => canon(JSON.parse(snap(st)));
const h = s => { let a = 2166136261; for (let i = 0; i < s.length; i++){ a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return a.toString(16).padStart(8, '0'); };
// the human managers' half-time rule (deterministic, from the view alone)
function policy(v){
  const d = { changes: [] }, bench = v.mine.benchLeft.filter(b => b.pos!=='GK');
  const tired = v.mine.players.filter(x => x.slot!=='GK' && x.condition < 84).sort((a, b) => a.condition - b.condition || a.id - b.id);
  if (v.mine.changesLeft > 0 && tired.length && bench.length) d.changes.push({ on: bench[0].id, off: tired[0].id });
  if (v.score[0] < v.score[1]) d.plan = Object.assign({}, v.mine.plan, { m: 1 });
  const rest = bench.filter(b => !d.changes.some(c => c.on===b.id)), fwd = v.mine.players.filter(x => x.slot==='FWD' && !d.changes.some(c => c.off===x.id));
  if (v.mine.changesLeft > d.changes.length && rest.length && fwd.length) d.planned = [{ on: rest[0].id, off: fwd[0].id, minute: 75, cond: 'losing' }];
  return d.changes.length || d.plan || d.planned? d : null;
}
const tally = { half: 0, euroHalf: 0, changed: 0, et: 0, pens: 0, both: 0, weeks: 0, seasons: 0 };
function decideAll(st, count){
  for (;;){ const p = E.subsWeekPending(st); if (!p.length) return st;
    const it = p[0], v = E.subsWeekView(st, it.i, it.s), d = policy(v);
    if (count){ tally.half++; if (v.phase==='euro') tally.euroHalf++; if (d) tally.changed++; if (E.subsWeekPending(st).filter(q => q.i===it.i).length===2) tally.both++; }
    const r = E.subsWeekDecide(st, it.mgr, [{ i: it.i, s: it.s, d }]); if (!r.ok) throw new Error('refused: ' + r.why); }
}
// a trap that throws part way through a second step: the n-th time any club's balance is changed in it
function trap(st, n){ let k = 0; const clubs = st.clubs.filter(c => c.div > 0); for (const c of clubs){ let b = c.balance; Object.defineProperty(c, 'balance', { configurable: true, enumerable: true, get(){ return b; }, set(v){ if (++k===n) throw new Error('simulated failure in the middle of step 2'); b = v; } }); } }
function playWeek(st, mode, count){
  E.subsWeekStart(st); st = mode==='straight'? norm(st) : reload(st);
  for (;;){
    st = decideAll(st, count && mode==='straight');
    st = mode==='straight'? norm(st) : reload(st);
    const saved = snap(st);
    if (mode==='crashed'){ const bad = E2.restore(JSON.parse(saved)); trap(bad, 7); let threw = false; try { E2.subsWeekContinue(bad, false); } catch(e){ threw = /simulated failure/.test(e.message); } if (!threw) throw new Error('the trap did not fire'); st = E.restore(JSON.parse(saved)); }
    const r = E.subsWeekContinue(st, false);
    if (r){ if (count && mode==='straight'){ tally.weeks++; for (const m of r){ if (m.extra==='aet') tally.et++; else if (m.extra && String(m.extra).startsWith('pens')) tally.pens++; } } return mode==='straight'? norm(st) : reload(st); }
    st = mode==='straight'? norm(st) : reload(st);
  }
}
function season(game, mode, weeks){ let st = E.newGame(game); const out = []; for (let w = 0; w < weeks; w++){ const s0 = st.season; st = playWeek(st, mode, true); if (st.season!==s0) tally.seasons++; out.push(h(same(st))); } return { st, out }; }
const GAMES = [
  { name: 'one manager at the biggest club (Europe in season two)', game: { seed: 4242, managers: ['John'], mode: 'big', gameId: 'sv1' }, weeks: 2*E.CFG.WEEKS + 4 },
  { name: 'four managers in Division 4 (they meet each other)', game: { seed: 77, managers: ['Ann', 'Bob', 'Cat', 'Dan'], gameId: 'sv4' }, weeks: E.CFG.WEEKS + 2 },
];
console.log('1. straight through, saved and reloaded at every step, and failing part way through every second step');
for (const g of GAMES){
  const a = season(g.game, 'straight', g.weeks), b = season(g.game, 'reloaded', g.weeks), c = season(g.game, 'crashed', g.weeks);
  const fb = a.out.findIndex((x, i) => x!==b.out[i]), fc = a.out.findIndex((x, i) => x!==c.out[i]);
  ok(fb < 0, `${g.name}: saved and reloaded at every half-time and full time, the game is the same after every one of ${a.out.length} weeks` + (fb < 0? '' : ` (first differs after week ${fb + 1})`));
  ok(fc < 0, `${g.name}: with every second step failing part way and run again from the save, the game is the same after every week` + (fc < 0? '' : ` (first differs after week ${fc + 1})`));
}
ok(tally.half > 150 && tally.changed > 50, `half-time decisions made by the human managers: ${tally.half} a run, ${tally.changed} with a change`);
ok(tally.euroHalf > 0, `European half-times reached in a week with a domestic round as well: ${tally.euroHalf} a run`);
ok(tally.both > 0, `matches between two human managers, each deciding in turn: ${tally.both} a run`);
ok(tally.et > 0 && tally.pens > 0, `cup ties settled in extra time (${tally.et}) and on penalties (${tally.pens}) a run`);
ok(tally.seasons >= 1, 'seasons end and the next one begins in the middle of the runs');

console.log('2. nothing is played twice');
{ const st = E.newGame({ seed: 5150, managers: ['Ann', 'Bob'], gameId: 'tw' });
  const ws1 = E.subsWeekStart(st), first = JSON.stringify(ws1.matches);
  const ws2 = E.subsWeekStart(st); ok(ws2===ws1 && JSON.stringify(ws2.matches)===first, 'starting the week again at half-time returns the same first halves, untouched');
  const before = snap(st); ok(E.subsWeekContinue(st, false)===null && snap(st)===before, 'the second step does not start while a manager has still to decide, and changes nothing');
  decideAll(st, false); const r = E.subsWeekContinue(st, false); const after = snap(st);
  ok(Array.isArray(r) && !st.weekStep, 'with every decision made the second step closes the week');
  ok(E.subsWeekContinue(st, false)===null && snap(st)===after, 'continuing a week already closed does nothing');
  ok(E.subsWeekDecide(st, 0, [{ i: 0, s: 0, d: null }]).ok===false && snap(st)===after, 'a decision with no half-time waiting is refused and changes nothing');
  // money, statistics and records are applied once: a club's ledger has one gate for its home match
  const home = r.find(m => !m.euro).home; ok(home.ledger.filter(l => l.w===st.lastWeekInfo.week && /Gate/.test(l.what||l.text||l.label||'')).length <= 1, 'one gate receipt for a home match');
}
console.log('3. sealed decisions and what each manager sees');
{ const st = E.newGame({ seed: 77, managers: ['Ann', 'Bob', 'Cat', 'Dan'], gameId: 'pv' });
  let found = null;
  for (let w = 0; w < 30 && !found; w++){ E.subsWeekStart(st); const p = E.subsWeekPending(st); const byMatch = {}; for (const q of p) (byMatch[q.i] = byMatch[q.i] || []).push(q); found = Object.values(byMatch).find(x => x.length===2) || null; if (!found){ decideAll(st, false); E.subsWeekContinue(st, false); } }
  ok(!!found, 'two human managers meet');
  if (found){ const [a, b] = found, vb0 = JSON.stringify(E.subsWeekView(st, b.i, b.s));
    const va = E.subsWeekView(st, a.i, a.s), bench = va.mine.benchLeft[0], man = va.mine.players.find(x => x.slot!=='GK');
    const r1 = E.subsWeekDecide(st, a.mgr, [{ i: a.i, s: a.s, d: { changes: [{ on: bench.id, off: man.id }], formation: '4-3-3', plan: Object.assign({}, va.mine.plan, { m: -1 }), planned: [] } }]);
    ok(r1.ok, 'the first manager seals a substitution, a new shape and a new plan');
    ok(JSON.stringify(E.subsWeekView(st, b.i, b.s))===vb0, 'the other manager\'s half-time view is exactly what it was before: nothing of the first manager\'s decision shows');
    ok(E.subsWeekDecide(st, b.mgr, [{ i: a.i, s: a.s, d: null }]).ok===false, 'a manager cannot make (or change) the other manager\'s decision');
    const vb = E.subsWeekView(st, b.i, b.s), off = vb.mine.players[1], notOn = vb.mine.players[2];
    const bad = E.subsWeekDecide(st, b.mgr, [{ i: b.i, s: b.s, d: { changes: [{ on: notOn.id, off: off.id }] } }]);
    ok(!bad.ok && E.subsWeekPending(st, b.mgr).length===1, 'bringing on a man who is not on the bench is refused, and nothing is sealed');
    const pre = JSON.stringify(st.weekStep.matches[a.i].d); ok(E.subsWeekDecide(st, a.mgr, [{ i: a.i, s: a.s, d: null }]).ok===false && JSON.stringify(st.weekStep.matches[a.i].d)===pre, 'a sealed decision cannot be changed afterwards');
    E.subsWeekDecide(st, b.mgr, [{ i: b.i, s: b.s, d: null }]); decideAll(st, false);
    let res = E.subsWeekContinue(st, false); while (!res){ decideAll(st, false); res = E.subsWeekContinue(st, false); }
    const m = res.find(x => x.home.id===va.home && x.away.id===va.away);
    const ch = m.S.changes[a.s].find(c => c.min===45);
    ok(ch && ch.on===bench.id && ch.off===man.id && m.S.halfTime[a.s].formation==='4-3-3', 'the sealed decision is what the second half played');
    ok(JSON.stringify(m.S.first)===JSON.stringify(va.first), 'the first half in the record is exactly the first half the managers saw at half-time');
  }
}
console.log(`\n${checks} checks, ${fails? fails + ' FAILURES' : 'all passed'}`); process.exit(fails? 1 : 0);
