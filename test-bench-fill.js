'use strict';
// Q13 (John, 11 December 2026, 17:00): a manager's named substitutes who cannot sit on the bench are replaced for the match by the
// assistant's choice (CFG.SUBS.FILL_BENCH: on since John adopted it, 11 December 2026, 22:21). A new check confirms the game ships
// with it on; the checks of the switch turned off (the engine exactly as before) set it off for themselves and restore it.
// His principles, each checked:
//   - a valid substitute the manager named stays named;            - only unavailable selections are replaced;
//   - replacements come from the assistant's own bench choice;    - the replacement is clearly shown before the match;
//   - the manager's own choice is never overwritten;               - fewer than two only when nobody fit is left;
//   - a planned change naming an unavailable man never becomes an instruction about his stand-in.
// Also: a named man who has left the club never sits on its bench (found at Q-a: with the switch off he still can, which is the
// defect the correction removes); the bench the screens show is the bench the match uses; with the switch off, nothing changes.
//   node test-bench-fill.js     (after python3 build.py; builds the preview itself)
const E = require('./engine.js'); const { boot } = require('./harness.js');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('  FAIL ' + m); } else console.log('  ok   ' + m); };
require('child_process').execSync('python3 build.py', { cwd: __dirname, env: Object.assign({}, process.env, { PREVIEW: 'subs' }), stdio: 'ignore' });
const ids = l => l.map(p => p.id).join(',');
function game(seed){ E.CFG.SUBS.on = true; const st = E.newGame({ seed, managers: ['Bench'], gameId: 'bf-' + seed }); const u = st.clubs[st.userClub]; return { st, u, xi: () => E.buildXI(st, u, [], u.formation) }; }
// plays the week (keeping the team at half-time) and returns the manager's match and his side
function playWeek(st, u){ E.subsWeekStart(st); for (let p = E.subsWeekPending(st); p.length; p = E.subsWeekPending(st)) for (const q of p) E.subsWeekDecide(st, q.mgr, [{ i: q.i, s: q.s, d: null }]);
  const ms = E.subsWeekContinue(st, true) || []; const m = ms.find(m => m.home.id === u.id || m.away.id === u.id); return m && { m, s: m.home.id === u.id? 0 : 1 }; }
(async () => {
  console.log('1. the engine');
  const ADOPTED = E.CFG.SUBS.FILL_BENCH; ok(ADOPTED === true, 'the correction is on in the game as built (adopted by John, 11 December 2026)');
  E.CFG.SUBS.FILL_BENCH = true;
  { const { st, u, xi } = game(11); const a = E.autoBench(st, u, xi()); u.subsPlan = { bench: a.map(p => p.id), planned: [] };
    const b = E.subsBenchFor(st, u, xi(), u.subsPlan.bench);
    ok(ids(b.list) === ids(a) && !b.fill.length && !b.auto, 'two valid named substitutes stay exactly as named, with no stand-in'); }
  { const { st, u, xi } = game(12); const spare = E.squadOf(st, u).filter(p => E.available(p) && p.pos !== 'GK' && !xi().some(x => x.p.id === p.id));
    const named = [spare[spare.length - 1], spare[spare.length - 2]]; u.subsPlan = { bench: named.map(p => p.id), planned: [] }; const before = JSON.stringify(u.subsPlan);
    named[0].injury = 3; const b = E.subsBenchFor(st, u, xi(), u.subsPlan.bench);
    const want = E.autoBench(st, u, xi().concat([{ p: named[1] }])).find(p => p !== named[1]);
    ok(b.list.length === 2 && b.list.includes(named[1]) && !b.list.includes(named[0]), 'an injured named man is replaced and the other named man stays');
    ok(b.fill.length === 1 && b.fill[0].p === want && b.fill[0].for === named[0].id && b.fill[0].why === 'injured', 'the stand-in is the assistant\'s choice among the rest, recorded with the man he stands in for and why');
    ok(b.list[0] === b.fill[0].p, 'the stand-in takes the injured man\'s place in the order');
    const r = playWeek(st, u); const bench = r && r.m.S.bench[r.s];
    ok(r && ids(bench.map(id => st.players[id])) === ids(b.list), 'the match takes exactly that bench (what the screens show is what plays)');
    ok(JSON.stringify(u.subsPlan) === before, 'the manager\'s own choice is unchanged after the match');
    named[0].injury = 0; const b2 = E.subsBenchFor(st, u, xi(), u.subsPlan.bench);
    ok(ids(b2.list) === ids(named.filter(p => E.available(p) && !xi().some(x => x.p.id === p.id))) && !b2.fill.length, 'when he is fit again his own choice comes back'); }
  { const { st, u, xi } = game(13); const x = xi(); const inSide = x[x.length - 1].p, spare = E.squadOf(st, u).filter(p => E.available(p) && p.pos !== 'GK' && !x.some(y => y.p.id === p.id));
    const b = E.subsBenchFor(st, u, x, [inSide.id, spare[0].id]);
    ok(b.fill.length === 1 && b.fill[0].why === 'in the side' && b.list.includes(spare[0]) && !b.list.includes(inSide), 'a named man picked in the side is replaced'); }
  { const { st, u, xi } = game(14); const spare = E.squadOf(st, u).filter(p => E.available(p) && p.pos !== 'GK' && !xi().some(y => y.p.id === p.id));
    spare[0].ban = 1; const b = E.subsBenchFor(st, u, xi(), [spare[0].id, spare[1].id]);
    ok(b.fill.length === 1 && b.fill[0].why === 'suspended' && !b.list.includes(spare[0]), 'a suspended named man is replaced'); }
  { const { st, u, xi } = game(15); const other = st.clubs.find(c => c.id !== u.id && c.div === u.div), stranger = E.squadOf(st, other).find(p => E.available(p) && p.pos !== 'GK');
    const spare = E.squadOf(st, u).filter(p => E.available(p) && p.pos !== 'GK' && !xi().some(y => y.p.id === p.id));
    u.subsPlan = { bench: [stranger.id, spare[0].id], planned: [] };
    E.CFG.SUBS.FILL_BENCH = false; const legacy = E.subsBenchFor(st, u, xi(), u.subsPlan.bench); E.CFG.SUBS.FILL_BENCH = true;
    const b = E.subsBenchFor(st, u, xi(), u.subsPlan.bench); const r = playWeek(st, u);
    ok(legacy.list.includes(stranger), '(the defect found at Q-a: with the switch off, a named man who has left the club still sits on its bench)');
    ok(!b.list.includes(stranger) && b.fill.length === 1 && b.fill[0].why === 'no longer at the club' && r && !r.m.S.bench[r.s].includes(stranger.id), 'with the correction, a named man who has left the club is replaced and never sits on its bench'); }
  { const { st, u, xi } = game(16); const x = xi(), spare = E.squadOf(st, u).filter(p => E.available(p) && !x.some(y => y.p.id === p.id));
    const keepers = spare.filter(p => p.pos === 'GK'), outfield = spare.filter(p => p.pos !== 'GK');
    while (keepers.length < 2) { const p = outfield.pop(); p.pos = 'GK'; keepers.push(p); }   // (a second spare keeper, so that the rule is really tested)
    keepers[0].injury = 2; const b = E.subsBenchFor(st, u, x, [keepers[0].id, outfield[0].id]);
    ok(b.fill.length === 1 && b.fill[0].p.pos === 'GK' && b.fill[0].p !== keepers[0], 'an injured named keeper is replaced by a fit keeper'); }
  { const { st, u, xi } = game(17); const spare = E.squadOf(st, u).filter(p => !xi().some(y => y.p.id === p.id));
    const named = spare.slice(0, 2); for (const p of spare) if (!named.includes(p)) p.injury = 3; named[0].injury = 3;
    const b = E.subsBenchFor(st, u, xi(), named.map(p => p.id));
    ok(b.list.length === (E.available(named[1])? 1 : 0) && !b.fill.length && b.out.some(o => o.id === named[0].id), 'with nobody fit left, the bench has fewer than two and says why'); }
  { const { st, u, xi } = game(18); const x = xi(), spare = E.squadOf(st, u).filter(p => E.available(p) && p.pos !== 'GK' && !x.some(y => y.p.id === p.id));
    const named = [spare[0], spare[1]]; named[0].injury = 3;
    u.subsPlan = { bench: named.map(p => p.id), planned: [{ on: named[0].id, off: x[x.length - 1].p.id, minute: 30 }, { on: named[1].id, off: x[x.length - 2].p.id, minute: 31 }] };
    const stand = E.subsBenchFor(st, u, x, u.subsPlan.bench).fill[0].p; const r = playWeek(st, u); const ch = r? r.m.S.changes[r.s] : [], lapsed = r? r.m.S.lapsed[r.s] : [];
    ok(!ch.some(c => c.on === stand.id && c.why === 'planned') && !ch.some(c => c.on === named[0].id), 'a planned change naming the injured man never brings on his stand-in');
    ok(lapsed.some(l => l.on === named[0].id && /not on the bench/.test(l.why)), 'it lapses, saying the substitute was not on the bench');
    ok(ch.some(c => c.on === named[1].id && c.why === 'planned') || lapsed.some(l => l.on === named[1].id), 'the other planned change, naming a man who is there, is handled as before');
    ok(u.subsPlan.planned.length === 2 && u.subsPlan.planned[0].on === named[0].id, 'the manager\'s planned changes are left as he set them'); }
  E.CFG.SUBS.FILL_BENCH = false;   // (the switch turned off, for the comparison only)
  { const { st, u, xi } = game(12); const spare = E.squadOf(st, u).filter(p => E.available(p) && p.pos !== 'GK' && !xi().some(y => y.p.id === p.id));
    spare[0].injury = 3; const b = E.subsBenchFor(st, u, xi(), [spare[0].id, spare[1].id]);
    ok(b.list.length === 1 && !b.fill.length, 'with the switch off, the bench is exactly as before (the injured man dropped, nobody standing in)'); }
  E.CFG.SUBS.FILL_BENCH = ADOPTED;
  E.CFG.SUBS.on = false;

  console.log('2. the screens (the preview, with the correction switched on in the page)');
  { const H = boot({ file: 'soccer-manager-91-subs-preview.html' }); await H.start(['John']); await H.preseason(); const A = H.app(), AE = A.E;
    ok(AE.CFG.SUBS.FILL_BENCH === true, 'the preview page has the correction on'); const st = A.S.state, u = st.clubs[st.userClub], xi = AE.buildXI(st, u, st.userSel || [], u.formation);
    const spare = AE.squadOf(st, u).filter(p => AE.available(p) && p.pos !== 'GK' && !xi.some(y => y.p.id === p.id)), named = [spare[0], spare[1]];
    u.subsPlan = Object.assign({}, u.subsPlan || {}, { bench: named.map(p => p.id), planned: [{ on: named[0].id, off: xi[xi.length - 1].p.id, minute: 60 }] }); named[0].injury = 3;
    const stand = AE.subsBenchFor(st, u, xi, u.subsPlan.bench).fill[0].p;
    A.go('home'); await H.sleep(80);
    ok(new RegExp(`Substitutes.*${stand.name} stands in for ${named[0].name} \\(injured\\)`).test(H.text()), 'Home, before the match, names the stand-in and the man he stands in for');
    A.go('squad'); await H.sleep(80);
    ok(H.text().includes(`stand-in for ${named[0].name} (injured)`) && H.text().includes(`${stand.name} stands in for ${named[0].name} (injured)`), 'the Squad screen marks the stand-in on the bench and explains it');
    ok(H.text().includes(`Will not happen: ${named[0].name} is injured, and the plan does not pass to anyone standing in for him`), 'the planned change naming the injured man says it will not happen and does not pass to the stand-in');
    if (!H.has('[data-a="sb-bench"]')) await H.click('[data-a="sb-benchopen"]', 80);
    const other = AE.squadOf(st, u).find(p => AE.available(p) && p.pos !== 'GK' && !xi.some(y => y.p.id === p.id) && p !== stand && !named.includes(p));
    await H.click(`[data-a="sb-bench"][data-id="${other.id}"]`, 80);
    ok(!u.subsPlan.bench.includes(stand.id) && u.subsPlan.bench.includes(other.id) && u.subsPlan.bench.includes(named[1].id) && u.subsPlan.bench.length === 2, 'choosing another man saves him with the manager\'s other named man, and never saves the stand-in as his own choice');
    AE.CFG.SUBS.FILL_BENCH = false; A.go('home'); await H.sleep(80);   // (the switch turned off in the page, for the comparison only)
    ok(!/stands in for/.test(H.text()), 'with the switch off, Home says nothing of stand-ins');
    ok(!H.errors || !H.errors.length, 'no page errors'); }
  console.log(`\n${checks} checks, ${fails? fails + ' FAILED' : 'all passed'}`); process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
