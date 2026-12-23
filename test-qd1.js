'use strict';
// Stage Q, Q-d1: Q38, a club with no youth coach pays no youth coach wage (John, 22 December 2026, 17:04, Option 2, a specifically
// authorised exception to the feature freeze; MATCHDAY-STAGE-Q-C4-APPROVAL.md, section 4). With every rule on, as the customer
// build has them.
//
//   1. The wages: no youth coach £0 a week in every division; Average, Good and Excellent youth coaches at their wages as before;
//      every other role at every grade as before, its lowest grade still £80 times the division's rate; switched off, the wages of
//      Q-b5e exactly.
//   2. The week at the highest grade employed in it, kept: an Excellent youth coach hired and dismissed in one week is paid for that
//      week at his grade, and the weeks after cost nothing; the Q-b5e cases of the staff wage rule at the new wages (the scout
//      exploit, hire and keep, several changes in a week, a dismissal, a change in the summer, a reload in the middle of a week).
//   3. Youth development untouched: the youth coaching record and the intake's reckoning are the same with the rule on and off, for
//      the same staff week by week; the intake's maker is given the same room.
//   4. Existing saves, prospectively: a game saved under the old wage, its record holding £80 charges, loaded now: nothing already
//      recorded changes; the week in progress is settled at the new wage; from then on no youth coach costs nothing. A week already
//      noted at a higher grade (staffPaid) is still paid at that grade.
//   5. Hot-seat: each manager's club pays for its own youth coach; computer clubs (no youth coach) pay nothing for one.
//   6. The screens: the Staff screen says "Youth coach: None" and its None button £0; Money's Summary, Forecast and Statement show
//      the staff wages the game charges; after a change of youth coach in the middle of a week the forecast's balance for the end of
//      the week is the game's, to the pound.
//
//   7. Q42 (John, 23 December 2026): two human managers never run one club: managers sacked together, offers of both kinds across weeks,
//      offers no longer there, saves, repeated taps, ownership and money, and games that never meet the defect unchanged.
//
//   node test-qd1.js            (SM91_VERBOSE=1 prints every check)
const E = require('./engine.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c){ pass++; if (process.env.SM91_VERBOSE) console.log('ok   ', m); } else { fail++; console.log('FAIL ' + m); } };
const part = s => console.log('\n' + s);
const Q = E.CFG.QB5E, ALL = () => { for (const k of Object.keys(Q)) Q[k] = true; };
const game = (seed, extra) => E.newGame(Object.assign({ seed, managers: ['John'], gameId: 'qd1-' + seed, startYouth: true }, extra || {}));
const clear = st => { if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } };
const lastStaff = u => { const l = u.ledger.filter(x => x.label === 'Staff wages'); return l.length ? -l[l.length - 1].amount : null; };
const fresh = (seed, staff, extra) => { const st = game(seed, extra), u = st.clubs[st.userClub]; u.staff = Object.assign({ coach: 1, physio: 1, scout: 1, youth: 0 }, staff || {}); return { st, u }; };
const M = d => E.CFG.STAFF_DIV_MULT[d], W = [80, 250, 600, 1200];

(async () => {
ALL();
ok(Object.values(Q).every(v => v === true) && Object.keys(Q).includes('NO_YOUTH_WAGE'), 'the customer build: every rule on, Q38 among them');

// ---------- 1. the wages ----------
part('1. The wages');
{
  ok(E.staffRoleWage('youth', 0) === 0 && E.staffRoleWage('youth', 1) === 250 && E.staffRoleWage('youth', 2) === 600 && E.staffRoleWage('youth', 3) === 1200, 'youth coach: None £0, Average £250, Good £600, Excellent £1,200 (before the division\'s rate)');
  for (const r of ['coach', 'physio', 'scout']) ok([0, 1, 2, 3].every(g => E.staffRoleWage(r, g) === W[g]), `${r}: every grade as before, Useless still £80`);
  for (const d of [1, 2, 3, 4]){
    const u = { div: d, staff: { coach: 1, physio: 1, scout: 1, youth: 0 } };
    ok(E.staffWages(u) === Math.round(M(d) * 750), `Division ${d}: an average coach, physio and scout and no youth coach: ${E.staffWages(u)} a week (was ${Math.round(M(d) * 830)})`);
    for (const g of [1, 2, 3]){ u.staff.youth = g; ok(E.staffWages(u) === Math.round(M(d) * (750 + W[g])), `Division ${d}: youth coach grade ${g} paid as before`); }
    u.staff = { coach: 0, physio: 0, scout: 0, youth: 0 }; ok(E.staffWages(u) === Math.round(M(d) * 240), `Division ${d}: Useless coach, physio and scout and no youth coach: three times £80, nothing for the youth coach`);
  }
  Q.NO_YOUTH_WAGE = false; const old = E.staffWages({ div: 4, staff: { coach: 1, physio: 1, scout: 1, youth: 0 } }), oldRole = E.staffRoleWage('youth', 0); Q.NO_YOUTH_WAGE = true;
  ok(old === 830 && oldRole === 80, 'switched off: the Q-b5e wages exactly (£830; £80 for no youth coach), so the check above would notice');
}

// ---------- 2. the week at the highest grade employed in it ----------
part('2. The week at the highest grade employed in it');
{
  { const { st, u } = fresh(91); const d = u.div; E.setStaff(st, 'youth', 3); E.setStaff(st, 'youth', 0);
    ok(E.staffWagesThisWeek(u) === Math.round(M(d) * (750 + 1200)) && E.staffWages(u) === Math.round(M(d) * 750), 'an Excellent youth coach hired and dismissed in one week: this week at his grade, from next week nothing for him');
    E.advanceWeek(st); clear(st); ok(lastStaff(u) === Math.round(M(d) * 1950), `the week is charged at the Excellent wage (£${lastStaff(u)})`);
    E.advanceWeek(st); clear(st); ok(lastStaff(u) === Math.round(M(d) * 750), `the next week, no youth coach: nothing for one (£${lastStaff(u)})`);
    E.advanceWeek(st); clear(st); ok(lastStaff(u) === Math.round(M(d) * 750), 'and the week after'); }
  { const { st, u } = fresh(92, { youth: 3 }); const d = u.div; E.advanceWeek(st); clear(st); ok(lastStaff(u) === Math.round(M(d) * 1950), 'an Excellent youth coach kept for a week: his wage');
    E.setStaff(st, 'youth', 0); ok(E.staffWagesThisWeek(u) === Math.round(M(d) * 1950), 'dismissed at the start of the next week: that week still at his grade');
    E.advanceWeek(st); clear(st); ok(lastStaff(u) === Math.round(M(d) * 1950), 'and charged so'); E.advanceWeek(st); clear(st); ok(lastStaff(u) === Math.round(M(d) * 750), 'then nothing for a youth coach'); }
  // the Q-b5e cases (test-qb5e.js, part 4) at the new wages: each the same rule, £80 less a week in Division 4
  { const { st, u } = fresh(81); ok(u.div === 4 && E.staffWages(u) === 750, 'Division 4, an average coach, physio and scout and no youth coach: £750 a week');
    E.setStaff(st, 'scout', 3); E.scoutSearch(st, { pos: 'ANY' }); E.setStaff(st, 'scout', 0);
    ok(E.staffWagesThisWeek(u) === 1700 && E.staffWages(u) === 580, 'Excellent scout hired, used, made useless: this week £1,700 committed, £580 a week ongoing');
    E.advanceWeek(st); clear(st); ok(lastStaff(u) === 1700, `the week is charged £1,700 (charged ${lastStaff(u)})`); E.advanceWeek(st); clear(st); ok(lastStaff(u) === 580, 'and the next £580'); }
  { const { st, u } = fresh(82); E.setStaff(st, 'coach', 3); E.advanceWeek(st); clear(st); const a = lastStaff(u); E.advanceWeek(st); clear(st);
    ok(a === 1200 + 250 + 250 && lastStaff(u) === a, `hire and keep an excellent coach: £${a} a week, charged once each week`); }
  { const { st, u } = fresh(83); const before = u.ledger.filter(x => x.label === 'Staff wages').length;
    E.setStaff(st, 'youth', 2); E.setStaff(st, 'youth', 0); E.setStaff(st, 'youth', 3); E.setStaff(st, 'youth', 1); E.advanceWeek(st); clear(st);
    ok(u.ledger.filter(x => x.label === 'Staff wages').length - before === 1 && lastStaff(u) === 750 + 1200, `several changes of youth coach in one week: one charge, at the highest grade employed (£${lastStaff(u)})`); }
  { const { st, u } = fresh(85); for (let w = 0; w < 42; w++){ E.advanceWeek(st); clear(st); }
    ok(st.season === 2 && st.week === 1, 'the summer (season 2, week 1 to come)'); const d = u.div;
    E.setStaff(st, 'youth', 3); E.setStaff(st, 'youth', 0); clear(st); E.advanceWeek(st); clear(st);
    ok(lastStaff(u) === Math.round(M(d) * (750 + 1200)), `an excellent youth coach for a moment in the summer is paid for in week 1 (£${lastStaff(u)})`); }
  { const { st, u } = fresh(86); E.setStaff(st, 'youth', 3); E.setStaff(st, 'youth', 0); const re = E.restore(JSON.parse(JSON.stringify(st))), ru = re.clubs[re.userClub];
    ok(ru.staffPaid && ru.staffPaid.youth === 3 && E.staffWagesThisWeek(ru) === 1950, 'the note is in the saved game'); E.advanceWeek(re); clear(re);
    ok(lastStaff(ru) === 1950, 'after a reload the week is still charged at the Excellent wage'); E.advanceWeek(re); clear(re); ok(lastStaff(ru) === 750, 'then nothing for a youth coach'); }
}

// ---------- 3. youth development untouched ----------
part('3. Youth development untouched');
{
  const run = rule => { Q.NO_YOUTH_WAGE = rule; const st = game(93), u = st.clubs[st.userClub]; const recs = [], yc = [];
    for (let w = 0; w < 40; w++){ if (w % 5 === 2) E.setStaff(st, 'youth', (w / 5 | 0) % 4); if (w % 7 === 3){ E.setStaff(st, 'youth', 3); E.setStaff(st, 'youth', (w / 7 | 0) % 2); }
      st.userSel = E.autoSelect(st, u, u.formation).map(x => x.p.id); E.advanceWeek(st); clear(st); recs.push(JSON.stringify(u.youthRec)); yc.push(JSON.stringify(E.youthCoaching(u))); }
    Q.NO_YOUTH_WAGE = true; return { recs, yc }; };
  const on = run(true), off = run(false);
  ok(on.recs.join('|') === off.recs.join('|'), `the youth coaching record, week by week for 40 weeks of changing youth coaches, the same with the rule on and off (${on.recs[on.recs.length - 1]})`);
  ok(on.yc.join('|') === off.yc.join('|'), 'the intake\'s reckoning from it (the room it gives and whether it adds a prospect), the same each week');
  { const c = { div: 4, staff: { youth: 0 }, youthRec: [21, 40] }; const a = JSON.stringify(E.youthCoaching(c)); Q.NO_YOUTH_WAGE = false; const b = JSON.stringify(E.youthCoaching(c)); Q.NO_YOUTH_WAGE = true;
    ok(a === b, 'the reckoning reads only the record, never the wage'); }
  { const st = game(94), u = st.clubs[st.userClub]; ok((u.reserves || []).length === 2, 'the two starting youth players are there, made as before'); }
}

// ---------- 4. existing saves, prospectively ----------
part('4. Existing saves, prospectively');
{
  Q.NO_YOUTH_WAGE = false; const st = game(95), u = st.clubs[st.userClub];
  for (let w = 0; w < 6; w++){ st.userSel = E.autoSelect(st, u, u.formation).map(x => x.p.id); E.advanceWeek(st); clear(st); }
  const d = u.div, oldWeek = lastStaff(u); E.setStaff(st, 'scout', 3); E.setStaff(st, 'scout', 1);
  const saved = JSON.stringify(st), ledgerBefore = JSON.stringify(u.ledger), balanceBefore = u.balance; Q.NO_YOUTH_WAGE = true;
  ok(oldWeek === Math.round(M(d) * (750 + 80)), `the game saved under the old wage: its weeks were charged with £80 for no youth coach (£${oldWeek})`);
  const re = E.restore(JSON.parse(saved)), ru = re.clubs[re.userClub];
  ok(JSON.stringify(ru.ledger) === ledgerBefore && ru.balance === balanceBefore, 'loaded now: every recorded movement and the balance exactly as saved; nothing refunded, nothing rewritten');
  ok(ru.staffPaid && ru.staffPaid.scout === 3 && E.staffWagesThisWeek(ru) === Math.round(M(d) * (250 + 250 + 1200)), 'the week in progress keeps its noted Excellent scout, and is settled at the new wages (nothing for no youth coach)');
  const nb = ru.ledger.length; E.advanceWeek(re); clear(re);
  ok(lastStaff(ru) === Math.round(M(d) * 1700) && JSON.stringify(ru.ledger.slice(0, nb)) === ledgerBefore, `the week in progress is charged £${lastStaff(ru)} at the new wages, and the earlier record is untouched`);
  E.advanceWeek(re); clear(re); ok(lastStaff(ru) === Math.round(M(d) * 750), 'and from then on nothing for no youth coach');
  ok(ru.ledger.filter(l => l.label === 'Staff wages' && l.s === 1 && l.w <= 6).every(l => -l.amount === Math.round(M(d) * 830)), 'the weeks charged before the save keep their £80 for no youth coach in the record');
}

// ---------- 5. hot-seat and computer clubs ----------
part('5. Hot-seat and computer clubs');
{
  const st = game(96, { managers: ['John', 'Paul'] }); const a = st.clubs[st.managers[0].userClub], b = st.clubs[st.managers[1].userClub];
  E.withManager(st, 1, s => { E.setStaff(s, 'youth', 2); }); const wa = E.staffWagesThisWeek(a), wb = E.staffWagesThisWeek(b);
  E.advanceWeek(st); clear(st);
  ok(lastStaff(a) === wa && wa === Math.round(M(a.div) * (250 * 3)) && lastStaff(b) === wb && wb === Math.round(M(b.div) * (750 + 600)), `hot-seat: John pays nothing for no youth coach (£${lastStaff(a)}), Paul pays for his Good one (£${lastStaff(b)})`);
  const cpu = st.clubs.filter(c => !st.managers.some(m => m.userClub === c.id));
  ok(cpu.every(c => !(c.staff.youth > 0)) && cpu.every(c => E.staffWages(c) === Math.round(M(c.div) * (W[c.staff.coach] + W[c.staff.physio] + W[c.staff.scout]))), `computer clubs (${cpu.length}, none with a youth coach): their staff wages without a youth coach wage`);
}

// ---------- 6. the screens ----------
part('6. The screens');
{
  const { boot } = require('./harness.js');
  require('child_process').execSync('python3 build.py', { cwd: __dirname, stdio: 'ignore' });
  const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, PE = A.E; const u = () => S.state.clubs[S.state.userClub];
  ok(Object.values(PE.CFG.QB5E).every(v => v === true), 'the customer page: every rule on, Q38 among them');
  const tab = async (t, v) => { S.tab.club = t; if (v) S.tab.mview = v; else delete S.tab.mview; A.go('club'); await H.sleep(5); };
  const V = k => { const e = H.d.querySelector(`#main [data-f="${k}"]`); return e ? +e.dataset.v : NaN; };
  u().staff = { coach: 1, physio: 1, scout: 1, youth: 0 }; const d = u().div, m = n => '£' + n.toLocaleString('en-GB');
  await tab('staff');
  const h2 = Array.from(H.d.querySelectorAll('#main h2')).map(T);
  ok(h2.includes('Youth coach: None') && !h2.some(t => /^Youth coach: Useless/.test(t)), `the Staff screen names the lowest youth coach "None" (${h2.filter(t => /^Youth/.test(t)).join()})`);
  const yb = H.d.querySelector('#main [data-a="staff"][data-r="youth"][data-t="0"]');
  ok(T(yb).replace(/\s/g, '') === 'None£0', `its None button costs £0 (${T(yb)})`);
  ok([1, 2, 3].every(g => T(H.d.querySelector(`#main [data-a="staff"][data-r="youth"][data-t="${g}"]`)).endsWith(m(Math.round(W[g] * M(d))))), 'Average, Good and Excellent youth coaches at their wages as before');
  ok(['coach', 'physio', 'scout'].every(r => T(H.d.querySelector(`#main [data-a="staff"][data-r="${r}"][data-t="0"]`)).replace(/\s/g, '') === 'Useless' + m(Math.round(80 * M(d))).replace(/\s/g, '')), 'every other role\'s lowest grade still Useless at £80 times the rate');
  ok(V('staff-week') === Math.round(M(d) * 750) && V('staff-ongoing') === Math.round(M(d) * 750), `this week and from next week: ${m(V('staff-week'))}`);
  await H.click('[data-a="staff"][data-r="youth"][data-t="3"]', 20); await H.click('[data-a="staff"][data-r="youth"][data-t="0"]', 20);
  ok(V('staff-week') === Math.round(M(d) * 1950) && V('staff-ongoing') === Math.round(M(d) * 750), 'an Excellent youth coach hired and dismissed: this week at his wage, from next week nothing for him');
  await tab('money'); ok(new RegExp('Staff wages\\s*' + m(Math.round(M(d) * 750)).replace('£', '£') + ' a week').test(T(H.d.querySelector('#main'))), 'Summary: staff wages at the ongoing wage');
  await tab('money', 'forecast'); ok(V('staff') > 0 && Number.isFinite(V('staff')), `Forecast: the staff wages for the season (${m(V('staff'))})`);
  // the forecast against the game, with a change of youth coach in the middle of every week
  const STD = /^(Wages|Staff wages|Youth wages|Ground upkeep|Bank interest|Overdraft interest|Loan repayment)$/; let clean = 0, exact = 0; const bad = [];
  for (let w = 1; w <= 16; w++){ const g = S.state, c = u(); g.userSel = PE.autoSelect(g, c, c.formation).map(x => x.p.id);
    PE.setStaff(g, 'youth', (w % 2) ? 3 : 2); PE.setStaff(g, 'youth', (w % 3) ? 0 : 1);
    S.tab.club = 'money'; S.tab.mview = 'forecast'; A.go('club'); await H.sleep(5); const first = +H.d.querySelector('#main .fstat').dataset.first, n0 = c.ledger.length;
    PE.advanceWeek(g); clear(g); const got = c.ledger.slice(n0);
    if (got.length && got.every(l => STD.test(l.label))){ clean++; if (c.balance === first) exact++; else bad.push(`week ${w}: forecast ${first}, game ${c.balance}`); } }
  ok(clean >= 5 && exact === clean, `in each of ${clean} weeks with a change of youth coach in the middle and only standard movements, the forecast balance for the end of the week is the game's, to the pound` + (bad.length ? ' | ' + bad.slice(0, 3).join('; ') : ''));
  // the statement: the latest week's staff wages are the charge
  const c = u(); const st2 = S.state; st2.userSel = PE.autoSelect(st2, c, c.formation).map(x => x.p.id); PE.setStaff(st2, 'youth', 0); const expect = PE.staffWagesThisWeek(c); PE.advanceWeek(st2); clear(st2);
  await tab('money', 'statement'); const wk = H.d.querySelector('#main [data-a="stwk"]'); S.tab.stopen = [wk.dataset.k]; A.go('club'); await H.sleep(5);
  const line = Array.from(H.d.querySelectorAll('#main .ste .kv')).find(e => /Staff wages/.test(T(e)));
  ok(line && +line.dataset.amt === -expect && lastStaff(c) === expect, `Statement: the week's staff wages line is the charge (${line ? line.dataset.amt : 'none'}; expected -${expect})`);
  ok(H.errors.length === 0, 'no page errors' + (H.errors.length ? ': ' + H.errors.slice(0, 2).join(' | ') : ''));
  try { H.w.close(); } catch (e){}
}

// ---------- 7. Q42: two human managers never run one club ----------
// (John, 23 December 2026, MATCHDAY-STAGE-Q-D1-REVIEW.md, section 2.) The engine before the correction (legacy/engine.qc3.js) is put
// through the same cases, so that each is known to show the defect.
part('7. Q42: two human managers never run one club');
{
  const O = require('./legacy/engine.qc3.js'), NM = ['Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Fay', 'Gus', 'Hal'];
  const make = (X, n, seed) => X.newGame({ seed, managers: NM.slice(0, n), gameId: 'q42-' + seed, mode: 'classic', startYouth: true });
  const each = (X, st, f) => st.managers.map((m, i) => m.retired ? null : X.withManager(st, i, s => f(s, i)));
  const ready = (X, st) => each(X, st, s => { const c = s.clubs[s.userClub]; s.managers[s.cur].pendingReview = false; if (s.preseason && s.preseason.pending){ if (!s.preseason.sponsorDone) X.chooseSponsor(s, 0); if (!s.preseason.ticketsDone) X.setSeasonTickets(s, 12); } s.userSel = X.autoSelect(s, c, c.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); });
  const clubsOf = st => st.managers.filter(m => !m.retired).map(m => m.userClub), distinct = a => new Set(a).size === a.length;
  const sacks = (X, st) => each(X, st, s => s.gameOver ? s.sackOffer : null);
  const lists = st => { const own = new Map(), bad = []; for (const c of st.clubs) for (const id of c.players.concat(c.reserves || [])){ const p = st.players[id]; if (!p || p.club !== c.id || own.has(id)) bad.push(id); own.set(id, c.id); } return bad.length; };
  // every manager sacked in one week (the bank), or at the season's end (the rule that ends a Fallen giant career)
  const midSeason = (X, n, seed) => { const st = make(X, n, seed); for (let w = 0; w < 10; w++){ ready(X, st); X.advanceWeek(st); } for (const m of st.managers){ const c = st.clubs[m.userClub]; c.balance = -5000000; c.overdraftWeeks = X.CFG.OVERDRAFT_SACK_WEEKS; } ready(X, st); X.advanceWeek(st); return st; };
  const seasonEnd = (X, n, seed) => { const st = make(X, n, seed); while (st.season === 1){ if (st.week === X.CFG.WEEKS) for (const m of st.managers){ m.career.mode = 'giant'; m.career.seasons = 1; } each(X, st, s => { const c = s.clubs[s.userClub]; c.confidence = 60; c.overdraftWeeks = 0; s.jobOffer = null; }); ready(X, st); X.advanceWeek(st); } return st; };
  const eligible = (X, st) => X.tableFor(st, 4).filter(c => !X.isHuman(st, c.id)).map(c => c.id).reverse();   // lowest first
  for (const [when, play] of [['during a season', midSeason], ['at a season\'s end', seasonEnd]]) for (const n of [2, 4, 8]){
    const st = play(E, n, 300 + n), off = sacks(E, st), low = eligible(E, st), old = play(O, n, 300 + n), oldOff = sacks(O, old);
    ok(st.managers.every(m => m.gameOver) && off.every(x => x !== null && x !== undefined), `${n} managers sacked together ${when}: every one is offered a club`);
    ok(distinct(off) && off.every(id => !E.isHuman(st, id)), `${n} ${when}: each a different club, none with a human manager (${off.map(id => st.clubs[id].name).join(', ')})`);
    ok(off[0] === low[0] && off.every((id, i) => id === low[i]), `${n} ${when}: the lowest computer clubs of Division 4, lowest first`);
    ok(old.managers.every(m => m.gameOver) && new Set(oldOff).size === 1, `${n} ${when}: the engine before offered them all one club, so this check would notice`);
    // saved and loaded with the offers on the table
    const re = E.restore(JSON.parse(JSON.stringify(st))); ok(JSON.stringify(sacks(E, re)) === JSON.stringify(off), `${n} ${when}: the offers are in the saved game and come back the same`);
    const errs = each(E, re, s => E.takeSackOffer(s)); ok(errs.every(x => x === null) && distinct(clubsOf(re)) && JSON.stringify(clubsOf(re)) === JSON.stringify(off), `${n} ${when}: after the reload all take their jobs, each at the club he was offered`);
    const again = each(E, re, s => { const at = s.userClub, led = s.clubs[at].ledger.length, r = E.takeSackOffer(s); return r === 'No offer on the table.' && s.userClub === at && s.clubs[at].ledger.length === led; });
    ok(again.every(Boolean), `${n} ${when}: taking the job a second time does nothing`);
    // they play on, selling to every bid the Transfers screen shows: ownership and money
    let sold = 0, moneyBad = 0, listBad = 0; const paid = new Set(); let twice = 0;
    for (let w = 0; w < 12; w++){
      const pre = clubsOf(re).map(id => { const c = re.clubs[id]; return { id, b: c.balance, last: c.ledger[c.ledger.length - 1] || null }; });
      each(E, re, s => { if (s.gameOver) return; for (let k = s.offers.length - 1; k >= 0; k--){ const o = s.offers[k]; if (!o) continue; const p = s.players[o.pid]; if (!p || p.club !== s.userClub) continue; if (s.clubs[s.userClub].players.length > 13 && E.acceptOffer(s, k) === null){ sold++; const key = o.pid + '/' + s.userClub + '/' + s.season + '/' + s.week; if (paid.has(key)) twice++; paid.add(key); } } });
      ready(E, re); E.advanceWeek(re); each(E, re, s => { s.gameOver = null; s.sackOffer = null; s.jobOffer = null; s.clubs[s.userClub].confidence = 60; s.clubs[s.userClub].overdraftWeeks = 0; });
      listBad += lists(re); for (const x of pre){ const c = re.clubs[x.id], L = c.ledger, i = x.last ? L.lastIndexOf(x.last) : -1; if (x.last && i < 0) continue; if (c.balance !== x.b + L.slice(i + 1).reduce((a, l) => a + l.amount, 0)) moneyBad++; } }
    ok(listBad === 0 && twice === 0 && moneyBad === 0 && distinct(clubsOf(re)), `${n} ${when}: twelve weeks on, every player at one club only, no sale paid twice (${sold} sales), every balance matching its statement`);
  }

  // offers made in different weeks, and of different kinds
  { const st = make(E, 4, 321); for (let w = 0; w < 6; w++){ ready(E, st); E.advanceWeek(st); } const low = eligible(E, st);
    E.withManager(st, 0, s => E.resign(s)); ok(E.withManager(st, 0, s => s.sackOffer) === low[0], 'Ann resigns: she is offered the lowest computer club, as before');
    st.managers[1].jobOffer = low[1]; st.managers[1].jobOfferExpires = st.week + 2;
    E.withManager(st, 2, s => E.resign(s)); ok(E.withManager(st, 2, s => s.sackOffer) === low[2], 'Cat resigns later: the club offered to Ann and the one that has offered Bob a job are both passed over');
    ok(E.withManager(st, 0, s => E.takeSackOffer(s)) === null && E.withManager(st, 1, s => E.acceptJob(s)) === undefined && E.withManager(st, 2, s => E.takeSackOffer(s)) === null && distinct(clubsOf(st)), 'all three take their clubs: three different clubs');
    // a manager who has left the game holds nothing back
    E.withManager(st, 3, s => E.resign(s)); E.setCurrent(st, 3); E.retireManager(st, 3); const held = eligible(E, st)[0]; st.managers[3].sackOffer = held; E.withManager(st, 0, s => E.resign(s)); ok(E.withManager(st, 0, s => s.sackOffer) === held, `an offer to a manager who has left the game holds nothing back (${st.clubs[held].name})`); }

  // an offer that is no longer available: games saved before the correction can hold one club offered to two managers
  { const st = midSeason(O, 2, 330), re = E.restore(JSON.parse(JSON.stringify(st))), id = re.managers[0].sackOffer; ok(id === re.managers[1].sackOffer, 'a game saved by the engine before, one club offered to both');
    ok(E.withManager(re, 0, s => E.takeSackOffer(s)) === null, 'the first takes it'); const was = re.managers[1].userClub, led = JSON.stringify(re.clubs[was].ledger);
    const msg = E.withManager(re, 1, s => E.takeSackOffer(s)); ok(/have appointed someone else\./.test(msg || '') && re.managers[1].userClub === was && re.managers[1].gameOver && JSON.stringify(re.clubs[was].ledger) === led, `the second is told so and stays where he is (${msg})`);
    ok(re.managers[1].sackOffer !== id && !E.isHuman(re, re.managers[1].sackOffer) && re.managers[1].sackOffer === eligible(E, re)[0], 'and is offered the next lowest computer club');
    ok(E.withManager(re, 1, s => E.takeSackOffer(s)) === null && distinct(clubsOf(re)), 'which he can take'); }
  { const st = make(E, 3, 331); for (let w = 0; w < 5; w++){ ready(E, st); E.advanceWeek(st); } const x = st.clubs.find(c => c.div === 3).id;
    for (const i of [0, 1, 2]){ st.managers[i].jobOffer = x; st.managers[i].jobOfferExpires = st.week + 2; } E.setCurrent(st, 0);
    E.withManager(st, 0, s => E.acceptJob(s)); const was = st.managers[1].userClub, r = E.withManager(st, 1, s => E.acceptJob(s));
    ok(st.managers[0].userClub === x && r === `${st.clubs[x].name} have appointed someone else.` && st.managers[1].userClub === was && st.managers[1].jobOffer === null && st.managers[1].news[0].text === r, 'one job offered to two: the first gets it, the second is told they have appointed someone else and stays');
    ok(E.withManager(st, 1, s => E.acceptJob(s)) === undefined && st.managers[1].userClub === was, 'asking again does nothing');
    ready(E, st); E.advanceWeek(st); ok(st.managers[2].jobOffer !== x && st.managers[2].news.some(n => n.text === r), 'the third, who had not answered, is told the same at the end of the week');
    const b = make(E, 2, 332), low = eligible(E, b)[0]; b.managers[0].jobOffer = low; b.managers[0].jobOfferExpires = 9; b.managers[1].gameOver = 'x'; b.managers[1].sackOffer = low; E.setCurrent(b, 0);
    E.withManager(b, 1, s => E.takeSackOffer(s)); ok(/appointed someone else/.test(E.withManager(b, 0, s => E.acceptJob(s))) && distinct(clubsOf(b)), 'a job offer and a sacking offer for one club: whoever takes it first has it');
    const d = make(E, 2, 333), lo = eligible(E, d)[0]; d.managers[0].jobOffer = lo; d.managers[0].jobOfferExpires = 9; d.managers[1].gameOver = 'x'; d.managers[1].sackOffer = lo; E.setCurrent(d, 0); E.withManager(d, 0, s => E.acceptJob(s));
    ok(d.managers[0].userClub === lo && /appointed someone else/.test(E.withManager(d, 1, s => E.takeSackOffer(s)) || '') && d.managers[1].sackOffer !== lo && E.withManager(d, 1, s => E.takeSackOffer(s)) === null && distinct(clubsOf(d)), 'and the other way about: the job taken first, the sacked manager is offered another club and takes it'); }

  // the job offers the game makes: eight managers doing well in week 12, and one club that wants any of them
  { const run = X => { let offered = 0, doubles = 0; for (let seed = 340; seed < 352; seed++){ const st = make(X, 8, seed); while (st.week < 12){ ready(X, st); X.advanceWeek(st); }
      const hum = clubsOf(st); for (const c of st.clubs) if (c.div >= 1 && !hum.includes(c.id)) c.prestige = Math.max(c.prestige, 40); for (const id of hum){ st.clubs[id].prestige = 2; st.clubs[id].st.pts += 60; st.clubs[id].confidence = 60; st.clubs[id].overdraftWeeks = 0; } const want = st.clubs.find(c => c.div === 3 && !hum.includes(c.id)); want.prestige = 15;
      ready(X, st); X.advanceWeek(st); const j = st.managers.map(m => m.jobOffer).filter(x => x !== null && x !== undefined); offered += j.length; doubles += j.length - new Set(j).size; } return { offered, doubles }; };
    const now = run(E), old = run(O); ok(now.offered > 0 && now.doubles === 0, `one club after any of eight managers, twelve games: offered ${now.offered} times, never to two of them`); ok(old.doubles > 0, `the engine before offered it to two or more (${old.doubles} times over), so this check would notice`); }

  // games that never meet the defect, played on both engines from the same numbers
  // (Changed at Q-d2, 23 December 2026: John approved Q44 (MATCHDAY-STAGE-Q-D1-APPROVAL.md, section 5), by which a youth team left behind at a
  // computer's club grows older and leaves. That alone made these four games differ from the engine before Q42. What is checked here is that
  // the Q42 correction touches nothing else, so on BOTH engines a youth team is let go as its manager leaves the club, and everything else must
  // still be identical to the last character. What Q44 changes, and that it changes nothing else, is checked in test-qd2.js.)
  { Q.NO_YOUTH_WAGE = false; const play = (X, n, seed) => { const st = make(X, n, seed); let moves = 0; for (let w = 0; w < 84; w++){ if (w === 20){ X.withManager(st, 0, s => X.resign(s)); }
        each(X, st, s => { if (s.gameOver){ X.takeSackOffer(s); moves++; } else if (s.jobOffer !== null && s.jobOffer !== undefined){ X.acceptJob(s); moves++; } });
        for (const c of st.clubs) if ((c.reserves || []).length && !clubsOf(st).includes(c.id)){ for (const id of c.reserves) delete st.players[id]; c.reserves = []; }
        ready(X, st); X.advanceWeek(st); X.saveCurrent(st); } return { text: JSON.stringify(Object.assign({}, st, { lastResults: null })), moves }; };
    for (const [n, seed] of [[1, 360], [1, 361], [1, 362], [3, 363]]){ const a = play(E, n, seed), b = play(O, n, seed); ok(a.text === b.text && a.moves > 0, `${n === 1 ? 'single-player' : 'three managers, no two after one club'}, seed ${seed}: two seasons with ${a.moves} changes of club, the whole game identical to the engine before`); }
    Q.NO_YOUTH_WAGE = true; }

  // the screens
  { const { boot } = require('./harness.js'); const H = boot(); await H.start(['Ann', 'Bob']); const A = H.app(), S = A.S, X = A.E, st = S.state, T = () => H.d.querySelector('#main').textContent.replace(/\s+/g, ' ');
    const low = X.tableFor(st, 4).filter(c => !X.isHuman(st, c.id)).pop().id; X.saveCurrent(st); for (const m of st.managers){ m.gameOver = 'You have been sacked.'; m.sackOffer = low; } X.setCurrent(st, 0);
    A.go('sacked'); await H.sleep(10); H.d.querySelector('[data-a="takesack"]').click(); H.d.querySelector('[data-a="takesack"]').click(); await H.sleep(60); X.saveCurrent(st);
    ok(st.managers[0].userClub === low && !st.managers[0].gameOver, 'two quick taps on Take the job: he is at the club once');
    X.setCurrent(st, 1); const was = st.userClub; A.go('sacked'); await H.sleep(10); ok(T().includes(st.clubs[low].name), 'the other manager\'s screen still names the club that has gone');
    await H.click('[data-a="takesack"]', 60); const nx = st.sackOffer; ok(st.userClub === was && nx !== low && S.screen === 'sacked' && T().includes(st.clubs[nx].name) && !T().includes(st.clubs[low].name + ','), `he is not put there: the screen now names ${st.clubs[nx].name}`);
    await H.click('[data-a="takesack"]', 60); ok(st.userClub === nx && st.managers[0].userClub === low, 'and he takes that');
    st.managers[1].pendingReview = false; st.jobOffer = low; st.jobOfferExpires = st.week + 2; A.go('home'); await H.sleep(10);
    if (H.has('[data-a="acceptjob"]')) await H.click('[data-a="acceptjob"]', 60); ok(st.userClub === nx && st.jobOffer === null && !H.has('[data-a="acceptjob"]'), 'a job at a club that has since appointed the other manager: refused, and the offer leaves the screen');
    ok(H.errors.length === 0, 'no page errors' + (H.errors.length ? ': ' + H.errors.slice(0, 2).join(' | ') : '')); try { H.w.close(); } catch (e){} }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST FAIL', e && e.stack || e); process.exit(1); });
