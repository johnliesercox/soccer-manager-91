'use strict';
// Stage S, the S-d reload correction (MATCHDAY-STAGE-S-D-RELOAD.md; John, 9 December 2026, 09:06, section 3). With the
// substitution rules on, a game keeps its own random numbers, so a game saved and loaded again, in this page or a new one,
// goes on exactly as it would have done: the same crowds, money, cup draws, transfers, training and weekly events.
// A season and a half of a two-manager game (hot-seat, the same half-time rule for both managers as test-subs-save.js):
//   1. saved at every half-time and loaded into a new engine (as a new page: its own shared random numbers, never seeded), the
//      week finished there is the week finished without saving, to the last field
//   2. the same for a game saved at a European half-time, and for one saved before Play, at the start of every week
//   3. loading the same save twice, in two new pages, gives the same week twice
//   4. a bid made after loading gets the same answer as the same bid made without saving
//   5. a game played straight through is unchanged by the correction (tools/subs-on-fingerprint.js against the S-d reference)
//   node test-subs-reload.js
const path = require('path'), { execFileSync } = require('child_process');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const fresh = () => { const p = require.resolve('./engine.js'); const keep = require.cache[p]; delete require.cache[p]; const e = require('./engine.js'); if (keep) require.cache[p] = keep; else delete require.cache[p]; e.CFG.SUBS.on = true; return e; };
const E = fresh();
const snap = st => JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null, clubs: st.clubs.map(c => Object.assign({}, c, { xi: null })) }));
const canon = v => Array.isArray(v)? '[' + v.map(canon).join(',') + ']' : v && typeof v==='object'? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v===undefined? null : v);
const same = st => canon(JSON.parse(snap(st)));
// the human managers' half-time rule (from the view alone)
function policy(v){
  const d = { changes: [] }, bench = v.mine.benchLeft.filter(b => b.pos!=='GK');
  const tired = v.mine.players.filter(x => x.slot!=='GK' && x.condition < 88).sort((a, b) => a.condition - b.condition || a.id - b.id);
  if (v.mine.changesLeft > 0 && tired.length && bench.length) d.changes.push({ on: bench[0].id, off: tired[0].id });
  if (v.score[0] < v.score[1]) d.plan = { mentality: 'attacking' };
  return d; }
function decideAll(Eng, st){ for (let p = Eng.subsWeekPending(st); p.length; p = Eng.subsWeekPending(st)){ const it = p[0], v = Eng.subsWeekView(st, it.i, it.s); let r = Eng.subsWeekDecide(st, it.mgr, [{ i: it.i, s: it.s, d: policy(v) }]); if (!r.ok) r = Eng.subsWeekDecide(st, it.mgr, [{ i: it.i, s: it.s, d: null }]); } }
// the rest of the week from a game at half-time: decisions, then on; a European half-time on the way is decided the same way
function finishWeek(Eng, st){ for (;;){ decideAll(Eng, st); const r = Eng.subsWeekContinue(st, false); if (r) return r; } }
let A = E.newGame({ seed: 4242, managers: ['Ann', 'Bob'], gameId: 'reload', userClub: 0 });   // (Ann has Arsenal, in Europe in the first season)
let euroSame = 0, euroAll = 0, halfSame = 0, halfAll = 0, startSame = 0, startAll = 0, twice = 0, twiceAll = 0, euro = 0, firstBad = null, seasonEnds = 0;
const crowds = new Set();
for (let w = 0; w < 64; w++){
  const season = A.season;
  // 2. saved before Play: the whole week in a new page
  E.migrate(A); const atStart = snap(A);   // (loading fills in any default a saved game lacks: the game played on gets the same, as test-subs-save.js)
  // 1. at half-time
  E.subsWeekStart(A); E.migrate(A); const atHalf = snap(A);
  const F1 = fresh(), F2 = fresh();
  const B = F1.restore(JSON.parse(atHalf)), C = F2.restore(JSON.parse(atHalf));
  let ra;   // the game played on: and at a European half-time on the way, saved again and finished in another new page
  { let euroCopy = null, Fe = null; for (;;){ decideAll(E, A); const r = E.subsWeekContinue(A, false); if (r){ ra = r; break; } E.migrate(A); Fe = fresh(); euroCopy = Fe.restore(JSON.parse(snap(A))); }
    if (euroCopy){ finishWeek(Fe, euroCopy); euroAll++; if (same(euroCopy) === same(A)) euroSame++; } }
  const rb = finishWeek(F1, B), rc = finishWeek(F2, C);
  if (ra.some(m => m.euro)) euro++;
  for (const m of ra) crowds.add(m.att);
  halfAll++; if (same(A) === same(B)) halfSame++; else if (!firstBad) firstBad = ['half-time', season, w];
  twiceAll++; if (same(B) === same(C)) twice++;
  const F3 = fresh(), D = F3.restore(JSON.parse(atStart)); F3.subsWeekStart(D); finishWeek(F3, D);
  startAll++; if (same(A) === same(D)) startSame++; else if (!firstBad) firstBad = ['start of week', season, w];
  if (A.season !== season) seasonEnds++;
}
ok(halfAll >= 60 && halfSame === halfAll, `saved at half-time and loaded in a new page, the week comes out the same to the last field (${halfSame} of ${halfAll} weeks, ${euro} with a European round, ${seasonEnds} season end)` + (firstBad? ' first different: ' + firstBad.join(' ') : ''));
ok(euroAll >= 3 && euroSame === euroAll, `saved at a European half-time and loaded in a new page, the same (${euroSame} of ${euroAll})`);
ok(startSame === startAll, `saved before Play and loaded in a new page, the same (${startSame} of ${startAll})`);
ok(twice === twiceAll, `the same save loaded twice, in two new pages, gives the same week twice (${twice} of ${twiceAll})`);
ok(crowds.size > 200, `crowds still vary from match to match (${crowds.size} different crowds): the numbers are kept, not fixed`);
// 4. a bid
{ const st = A, me = st.managers[0], club = st.clubs[me.userClub];
  const target = Object.values(st.players).filter(p => st.clubs[p.club] && p.club!==me.userClub && !E.isHuman(st, p.club) && !p.retired).sort((a, b) => a.value - b.value || a.id - b.id)[40];
  E.migrate(st); const save = snap(st); const F = fresh(), G = F.restore(JSON.parse(save));
  E.setCurrent(st, 0); F.setCurrent(G, 0);
  const a = [], b = [];
  for (let i = 0; i < 4; i++){ const amount = Math.round(target.value*(0.9 + 0.3*i)/500)*500; a.push(String(E.bidForPlayer(st, target.id, amount))); b.push(String(F.bidForPlayer(G, target.id, amount))); }
  ok(a.join('|') === b.join('|') && same(st) === same(G), `a bid made after loading gets the same answer, bid after bid (${a.map(x => x==='null'? 'accepted' : x.slice(0, 18)).join('; ')})`); }
// 5. straight through: unchanged
{ const out = execFileSync(process.execPath, [path.join(__dirname, 'test-subs-on.js')], { encoding: 'utf8', maxBuffer: 64*1024*1024 });
  ok(/all passed/.test(out), 'a game played straight through is unchanged: test-subs-on.js passes against the S-d references'); }
console.log(`\n${checks - fails}/${checks} checks passed`); process.exit(fails? 1 : 0);
