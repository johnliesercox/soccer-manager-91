// Stage Q, Q-d1: what Q38 does to the game's balance (John, 22 December 2026, 17:04, section 4: "Please confirm the annual
// financial effect in each division, using the actual number of weeks for which staff are paid, and report any unexpected balance
// consequences."). NOT PART OF THE GAME.
//
// Q38 (CFG.QB5E.NO_YOUTH_WAGE): a club with no youth coach pays no youth coach wage. Every club starts with no youth coach and only a
// human manager can hire one, so the rule reaches every computer club, every week, as well as a human club without a youth coach.
//
// It plays the same games (the same seeds) under two rule sets, with the same automated manager as tools/qb5e-balance.js (the game's
// own selector every week, ground safety kept at 50 or more, nothing else changed, staff never changed):
//
//   qb5e   the customer build as approved at Q-b5e: the five Q-b5e rules and the starting youth players, Q38 off
//   qd1    the same with Q38: the customer build from Q-d1
//   noise  qb5e again on the same worlds with another run of luck from the first week (the game's random numbers reseeded once the
//          game is made): how far two sets of the same games differ by chance alone
//
// It also counts, in one game, the weeks in each season in which staff wages are charged, and gives the annual effect in each
// division from them.
//
//   node tools/qd1-youth-wage-balance.js [games per start, 30] [seasons, 3]
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js'));
const GAMES = +(process.argv[2] || 30), SEASONS = +(process.argv[3] || 3);
const Q = E.CFG.QB5E, QB5E = { SEARCH: 1, LEDGER: 1, SAFETY: 1, STAFF_WEEK: 1, YOUTH_COACH: 1 };
const setRules = on => { for (const k of Object.keys(Q)) Q[k] = !!on[k]; };
const ARMS = { qb5e: { rules: QB5E }, qd1: { rules: Object.assign({ NO_YOUTH_WAGE: 1 }, QB5E) }, noise: { rules: QB5E, luck: true } };
const STARTS = [['classic', 'Classic (Division 4)'], ['giant', 'Fallen giant'], ['skint', 'Skint']];
const clear = st => { if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } };

// the weeks charged in a season, counted from the human club's record (each charge carries its season and week)
function weeksCharged(){
  setRules(ARMS.qd1.rules); const st = E.newGame({ seed: 4242, managers: ['John'], gameId: 'qd1-weeks', mode: 'classic', startYouth: true });
  const seen = new Set(), per = {};
  for (let w = 0; w < 4 * 42; w++){ const u = st.clubs[st.userClub]; st.userSel = E.autoSelect(st, u, u.formation).map(x => x.p.id); E.advanceWeek(st); clear(st);
    for (const l of st.clubs[st.userClub].ledger) if (l.label === 'Staff wages' && !seen.has(l.s + '-' + l.w)){ seen.add(l.s + '-' + l.w); per[l.s] = (per[l.s] || 0) + 1; } }
  return per;
}

function playOne(arm, mode, seed){
  setRules(arm.rules); const st = E.newGame({ seed, managers: ['John'], gameId: 'qd1-' + mode + '-' + seed, mode, startYouth: true });
  if (arm.luck) E.seedRng((seed * 2654435761) >>> 0);
  const R = { pts: 0, sackedEver: 0, staffPaid: 0, promoted: 0, relegated: 0 };
  for (let w = 0; w < SEASONS * 42; w++){
    const u = st.clubs[st.userClub]; st.userSel = E.autoSelect(st, u, u.formation).map(x => x.p.id); st.euroSel = st.userSel.slice();
    if (u.safety < 50 && u.balance > E.safetyCost(u, 10)) E.improveSafety(st, 10);
    const div0 = u.div, season0 = st.season; R.staffPaid += E.staffWagesThisWeek(u);
    E.advanceWeek(st); if (st.gameOver) R.sackedEver = 1; clear(st);
    if (st.season !== season0){ const c = st.clubs[st.userClub], h = c.history[c.history.length - 1]; if (h) R.pts += h.pts; if (c.div < div0) R.promoted++; if (c.div > div0) R.relegated++; }
  }
  const u = st.clubs[st.userClub]; R.balance = u.balance;
  // the computer clubs: mean balance by division at the end, and how many players have changed club between computer clubs
  for (const d of [1, 2, 3, 4]){ const cs = st.clubs.filter(c => c.div === d && c.id !== u.id); R['cpuBal' + d] = cs.reduce((s, c) => s + c.balance, 0) / cs.length; }
  const eu = st.clubs.filter(c => c.div === 0); R.cpuBal0 = eu.reduce((s, c) => s + c.balance, 0) / eu.length;
  let lp = 0, n = 0; for (const c of st.clubs) if (c.div > 0 && c.history.length){ lp += c.history[c.history.length - 1].pts; n++; } R.leaguePts = lp / n;
  R.squadWage = st.clubs.filter(c => c.div > 0 && c.id !== u.id).reduce((s, c) => s + E.squadOf(st, c).reduce((a, p) => a + p.wage, 0), 0) / st.clubs.filter(c => c.div > 0 && c.id !== u.id).length;
  return R;
}

const out = [], say = s => { console.log(s); out.push(s); };
const per = weeksCharged();
say(`Q38 (no youth coach, no youth coach wage): balance comparison, ${GAMES} games for each start, ${SEASONS} seasons each, the same automated manager.`);
say(`Weeks in which staff wages are charged, by season, in one game of four seasons: ${JSON.stringify(per)}`);
const W = Math.round(Object.values(per).reduce((s, x) => s + x, 0) / Object.keys(per).length);
say(`The annual effect of Q38 on a club with no youth coach, at ${W} weeks a season (the lowest grade's £80 times the division's rate):`);
for (const d of [1, 2, 3, 4, 0]){ const m = E.CFG.STAFF_DIV_MULT[d], wk = Math.round(80 * m); say(`  ${d ? 'Division ' + d : 'European clubs (division 0)'}: £${wk} a week, £${(wk * W).toLocaleString('en-GB')} a season`); }
say('');
const KEYS = [['pts', 'league points a season', 1 / SEASONS], ['balance', 'his balance at the end (£)', 1], ['staffPaid', 'staff wages he paid (£)', 1], ['sackedEver', 'share of games in which he was sacked', 1],
  ['promoted', 'promotions', 1], ['relegated', 'relegations', 1], ['cpuBal1', 'computer clubs, Division 1: mean balance (£)', 1], ['cpuBal2', 'computer clubs, Division 2: mean balance (£)', 1],
  ['cpuBal3', 'computer clubs, Division 3: mean balance (£)', 1], ['cpuBal4', 'computer clubs, Division 4: mean balance (£)', 1], ['cpuBal0', 'European clubs: mean balance (£)', 1],
  ['squadWage', 'computer clubs: mean weekly squad wage (£)', 1], ['leaguePts', 'whole league: points a club, last season', 1]];
const mean = a => a.reduce((s, x) => s + x, 0) / a.length, sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / Math.max(1, a.length - 1)); };
const fmt = (k, x) => /bal|Bal|Paid|Wage/.test(k) ? (x < 0 ? '-' : '') + '£' + Math.round(Math.abs(x)).toLocaleString('en-GB') : x.toFixed(2);
for (const [mode, label] of STARTS){
  const res = {}; for (const a of Object.keys(ARMS)){ res[a] = []; for (let g = 0; g < GAMES; g++) res[a].push(playOne(ARMS[a], mode, 52000 + g * 7)); }
  say(`== ${label}`);
  say(['measure'.padEnd(46), 'qb5e'.padStart(14), 'qd1 (Q38)'.padStart(26), 'chance (noise)'.padStart(26)].join(''));
  for (const [k, name, f] of KEYS){
    const col = a => res[a].map(r => r[k] * f), base = col('qb5e'), se = Math.sqrt(2) * sd(base) / Math.sqrt(GAMES);
    const cell = a => { const d = mean(col(a)) - mean(base); return (fmt(k, mean(col(a))) + ' (' + (d >= 0 ? '+' : '') + fmt(k, d) + (Math.abs(d) > 2 * se && se > 0 ? '*' : '') + ')').padStart(26); };
    say(name.padEnd(46) + fmt(k, mean(base)).padStart(14) + cell('qd1') + cell('noise'));
  }
  say('');
}
say('A difference marked * is more than twice its standard error against qb5e. "chance" is the size of difference random numbers alone produce.');
setRules(Object.assign({ NO_YOUTH_WAGE: 1 }, QB5E));
if (process.env.QD1_BALANCE_OUT) require('fs').writeFileSync(process.env.QD1_BALANCE_OUT, out.join('\n') + '\n');
