'use strict';
// Stage Q, Q-d2: the two corrections John approved on 23 December 2026, 12:08 (MATCHDAY-STAGE-Q-D1-APPROVAL.md, sections 4 and 5).
//   1. Q45: a bid for a player who no longer exists, belongs to another club or is not in the squad is refused by the engine itself
//      ("Offer gone."), the offer goes, and nothing else in the whole game changes. Good bids are exactly as before.
//   2. Q44: a youth team at a club with no human manager grows a year older each season and leaves at the usual age, with no development,
//      no intake and no random number drawn; its wages are as before; it develops again under a new manager. Old saves: from the next
//      season's end, with nothing put right backwards.
// The engine before (legacy/engine.qd1b.js, the approved build of Q-d1) is put through the same cases.
//   node test-qd2.js            (SM91_VERBOSE=1 prints every check)
const E = require('./engine.js'), O = require('./legacy/engine.qd1b.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c){ pass++; if (process.env.SM91_VERBOSE) console.log('ok   ', m); } else { fail++; console.log('FAIL ' + m); } };
const part = s => console.log('\n' + s);
const ready = (X, st) => st.managers.forEach((m, i) => { if (!m.retired) X.withManager(st, i, s => { if (s.gameOver) X.takeSackOffer(s); const c = s.clubs[s.userClub]; s.managers[s.cur].pendingReview = false; c.confidence = 60; c.overdraftWeeks = 0;
  if (s.preseason && s.preseason.pending){ if (!s.preseason.sponsorDone) X.chooseSponsor(s, 0); if (!s.preseason.ticketsDone) X.setSeasonTickets(s, 12); } s.userSel = X.autoSelect(s, c, c.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); }); });
const week = (X, st) => { ready(X, st); X.advanceWeek(st); X.withManager(st, 0, s => { s.jobOffer = null; }); };
const text = st => JSON.stringify(Object.assign({}, st, { lastResults: null }));
const start = (X, seed, names) => X.newGame({ seed, managers: names || ['Ann'], gameId: 'qd2-' + seed, startYouth: true });

part('1. Q45: bids for players no longer there');
{
  const set = (X, seed) => { const st = start(X, seed, ['Ann', 'Bob']); for (let w = 0; w < 5; w++) week(X, st); const u = st.clubs[st.userClub], sq = X.squadOf(st, u), b = st.clubs.filter(c => c.div === 3 && c.players.length < 18);
    st.offers = [0, 1, 2].map(i => ({ pid: sq[i].id, club: b[i].id, name: b[i].name, amount: 50000 + i })); return { st, u, sq, b }; };
  const without = (st, o) => { const c = JSON.parse(text(st)); c.offers = c.offers.filter(x => x.pid !== o.pid); return JSON.stringify(c); };
  const cases = [
    ['released', (X, g) => X.releasePlayer(g.st, g.sq[0].id)],
    ['sold already to another club', (X, g) => { g.st.offers.push({ pid: g.sq[0].id, club: g.b[1].id, name: g.b[1].name, amount: 70000 }); const again = Object.assign({}, g.st.offers[0]); X.acceptOffer(g.st, 3); g.st.offers.unshift(again); }],
    ['no longer in the game', (X, g) => { g.u.players = g.u.players.filter(id => id !== g.sq[0].id); delete g.st.players[g.sq[0].id]; }],
    ['his at another club, though his name is still in this squad', (X, g) => { g.sq[0].club = g.b[2].id; }],
    ['not in the squad, though he says he belongs to the club', (X, g) => { g.u.players = g.u.players.filter(id => id !== g.sq[0].id); }],
  ];
  for (const [name, make] of cases){
    const g = set(E, 501); make(E, g); const o = g.st.offers[0], want = without(g.st, o), b0 = g.u.balance, l0 = g.u.ledger.length;
    const r = E.acceptOffer(g.st, 0); ok(r === 'Offer gone.' && !g.st.offers.some(x => x === o), `${name}: refused ("${r}") and the offer goes`);
    ok(text(g.st) === want && g.u.balance === b0 && g.u.ledger.length === l0, `${name}: nothing else in the whole game has changed: no player moved, nothing paid, no record or news`);
    const n = g.st.offers.length; g.st.offers.push(o); const t = text(g.st); E.acceptOffer(g.st, n); E.acceptOffer(g.st, n); g.st.offers.push(o); ok(text(g.st) === t, `${name}: tried again and again, still nothing`);
    const h = set(O, 501); make(O, h); let old; try { old = O.acceptOffer(h.st, 0); } catch (e){ old = 'stopped: ' + e.message; } ok(old !== 'Offer gone.', `${name}: the engine before did not refuse it (${old}), so these checks would notice`);
  }
  { const g = set(E, 502), p = g.sq[1]; const bal = g.u.balance; ok(E.acceptOffer(g.st, 1) === null && p.club === g.b[1].id && g.u.balance === bal + 50001 && E.acceptOffer(g.st, 5) === 'Offer gone.', 'a good bid is taken, once'); }
  { // a bid from the other manager, gone the same way
    const g = set(E, 503), bob = g.st.managers[1]; g.st.offers = [{ pid: g.sq[0].id, club: bob.userClub, name: 'x', amount: 1000, human: 1 }]; E.releasePlayer(g.st, g.sq[0].id); const o = g.st.offers[0]; const want = without(g.st, o); ok(E.acceptOffer(g.st, 0) === 'Offer gone.' && text(g.st) === want, 'a bid from another manager for a player since released: the same'); }
  // good bids, over whole seasons, exactly as before
  for (const seed of [510, 511, 512]){ const run = X => { const st = start(X, seed); let n = 0; for (let w = 0; w < 80; w++){ ready(X, st); for (let k = st.offers.length - 1; k >= 0; k--){ const o = st.offers[k], p = o && st.players[o.pid]; if (p && p.club === st.userClub && st.clubs[st.userClub].players.length > 13 && X.acceptOffer(st, k) === null) n++; } for (const p of X.squadOf(st, st.clubs[st.userClub]).slice(-2)) X.listPlayer(st, p.id, 10000); week(X, st); } return [text(st), n]; };
    const a = run(E), b = run(O); ok(a[0] === b[0] && a[1] > 0, `seed ${seed}: 80 weeks with ${a[1]} players sold, the whole game identical to the engine before`); }
}

part('2. Q44: youth teams left at a club with no human manager');
{
  const leave = (X, st) => { const from = st.userClub, to = st.clubs.find(c => c.div === 3 && !X.isHuman(st, c.id)); st.jobOffer = to.id; X.acceptJob(st); return from; };
  const build = (X, seed) => { const st = start(X, seed); ready(X, st); X.setStaff(st, 'youth', 3); st.clubs[st.userClub].academy = 4; while (st.season < 3) week(X, st); for (let w = 0; w < 6; w++) week(X, st); return st; };
  const toSummer = (X, st) => { const s = st.season; while (st.season === s) week(X, st); };
  for (const seed of [521, 522, 523]){
    const st = build(E, seed), od = build(O, seed); ok(text(st) === text(od), `seed ${seed}: two seasons and six weeks with one manager at one club: identical to the engine before`);
    const from = leave(E, st); leave(O, od); const ids = st.clubs[from].reserves.slice(), was = new Map(ids.map(id => [id, Object.assign({}, st.players[id])])); ok(ids.length >= 5, `he leaves ${ids.length} youth players behind`);
    // to the week before the season ends nothing is different; then only those youth players are
    while (st.week < E.CFG.WEEKS){ week(E, st); week(O, od); } ok(text(st) === text(od), 'nothing is different until the season ends');
    week(E, st); week(O, od); const strip = s => { const c = JSON.parse(text(s)); for (const id of ids) delete c.players[id]; delete c.clubs[from].reserves; return JSON.stringify(c); };
    ok(strip(st) === strip(od), 'at the season\'s end the whole game is the same but for those youth players: no other player, balance, result, offer or piece of news differs, and no random number was drawn');
    ok(ids.every(id => { const p = st.players[id], b = was.get(id); return b.age + 1 > E.CFG.RESERVES_MAX_AGE ? !p && !st.clubs[from].reserves.includes(id) : p && p.age === b.age + 1 && p.club === from && p.reserve; }), 'each is a year older, and one past the age limit has gone from the club and the game');
    ok(ids.every(id => !st.players[id] || (st.players[id].skill === was.get(id).skill && st.players[id].pot === was.get(id).pot && st.players[id].wage === was.get(id).wage && st.players[id].value === E.valueFor(st.players[id]))), 'none has developed; his wage is the same; his value is the one for his age');
    ok(st.clubs[from].reserves.every(id => ids.includes(id)), 'and no intake has come'); ok(ids.every(id => od.players[id].age === was.get(id).age), 'the engine before left every one the same age, so these checks would notice');
    // the club's money: its youth wages are what they were for those still there
    { const c = st.clubs[from], n = c.reserves.length, d = od.clubs[from], m = d.reserves.length, a0 = c.balance, b0 = d.balance; week(E, st); week(O, od); ok((c.balance - a0) - (d.balance - b0) === (m - n) * E.CFG.YOUTH_WAGE || m === n, `the club pays £${E.CFG.YOUTH_WAGE} a week for each youth player still there and nothing for those who have gone (${n} of ${m} left)`); }
    // every one leaves in the end
    let left = ids.length; for (let y = 0; y < 6; y++){ toSummer(E, st); const n = st.clubs[from].reserves.length; ok(n <= left, `season ${st.season}: ${n} still there`); left = n; } ok(left === 0 && ids.every(id => !st.players[id] || !st.players[id].reserve), 'after six more seasons all have left at the usual age');
  }
  { // back after two seasons: they are two years older, can be promoted, and the youth work starts again
    const st = build(E, 524), from = leave(E, st), ids = st.clubs[from].reserves.slice(), ages = new Map(ids.map(id => [id, st.players[id].age])); toSummer(E, st); toSummer(E, st); const there = st.clubs[from].reserves.slice();
    st.jobOffer = from; E.acceptJob(st); const u = st.clubs[from]; ok(there.length > 0 && there.every(id => st.players[id].age === ages.get(id) + 2), `back two seasons later: ${there.length} of ${ids.length} are there, two years older`);
    while (u.players.length > 18) E.releasePlayer(st, E.squadOf(st, u).sort((a, b) => a.skill - b.skill)[0].id); const p = st.players[there[0]]; ok(E.promoteReserve(st, p.id) === null && u.players.includes(p.id) && !u.reserves.includes(p.id), 'one can be promoted');
    E.setStaff(st, 'youth', 3); const sk = new Map(there.slice(1).map(id => [id, st.players[id].skill])); toSummer(E, st); const now = u.reserves; ok(now.some(id => !ids.includes(id)), 'at the season\'s end a new intake comes');
    const stay = [...sk.keys()].filter(id => st.players[id]); ok(stay.length > 0 && stay.reduce((a, id) => a + st.players[id].skill, 0) > stay.reduce((a, id) => a + sk.get(id), 0), `and the ${stay.length} still there have developed again under him`); }
  { // a save from the engine before, its youth team frozen for four seasons
    const od = build(O, 525), from = leave(O, od); for (let y = 0; y < 4; y++) toSummer(O, od); const ids = od.clubs[from].reserves.slice(), j = JSON.stringify(od); const a = od.clubs[from].balance;
    const st = E.restore(JSON.parse(j)); ok(ids.every(id => st.players[id].age === od.players[id].age) && st.clubs[from].balance === a && JSON.stringify(st.clubs[from].ledger) === JSON.stringify(od.clubs[from].ledger), `an old save with ${ids.length} frozen youth players: loading changes no age and no money`);
    const ages = new Map(ids.map(id => [id, st.players[id].age])); toSummer(E, st); ok(ids.every(id => ages.get(id) + 1 > E.CFG.RESERVES_MAX_AGE ? !st.players[id] : st.players[id].age === ages.get(id) + 1), 'at the next season\'s end each is one year older, not five'); }
  { // hot-seat: the clubs of the managers still in the game are untouched; one who retires leaves his behind
    const names = ['Ann', 'Bob']; const run = X => { const st = start(X, 526, names); while (st.season < 2) week(X, st); return st; }; const st = run(E), od = run(O); ok(text(st) === text(od), 'hot-seat, both managers staying: a whole season and its youth work identical to the engine before');
    const c = st.clubs[st.managers[1].userClub]; E.setCurrent(st, 1); E.retireManager(st, 1); const ages = c.reserves.map(id => [id, st.players[id].age]); toSummer(E, st); ok(ages.length > 0 && ages.every(([id, a]) => !st.players[id] || st.players[id].age === a + 1), 'a manager who leaves the game: his youth team ages too'); }
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
