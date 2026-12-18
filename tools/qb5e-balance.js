// Stage Q, Q-b5e: the gameplay and economic balance comparison John asked for (18 December 2026, 11:22, section 8: "league
// points, goals, finances, sackings, ground safety, crowd trouble, fines and the consequences of starting youth players").
// NOT PART OF THE GAME. It plays the same games (the same seeds) under different rules, with the same automated manager, and
// compares what came of them:
//
//   qb5d     every Q-b5e rule off and no starting youth players: the game approved at Q-b5d
//   all      the customer build: every rule on and the starting youth players
//   safety   the safety rule alone (15p, the new starting safety, the Fallen giant at 50)
//   youth    the starting youth players alone
//   noise    the Q-b5d rules again: the same worlds (the same seeds), but from the first week on a different run of luck (the
//            game's random numbers reseeded once the game is made). How far two sets of the same games differ by chance alone:
//            a difference between qb5d and another arm no larger than this is what different random numbers produce, not a rule.
//
// Two of the five rules change nothing for this manager by design and are not given arms of their own: he never changes staff
// (so the staff wage and youth coach rules give exactly the old wages and intakes) and never searches; the ledger rule changes
// only how much is kept. test-qb5e.js part 0 shows each of those identical to the Q-b5d engine when it has nothing to act on.
//
// The manager: picks his team by the game's own selector every week; keeps ground safety at 50 or more (+10 whenever it falls
// below 50, if he has the money, at whatever the rules charge); otherwise leaves everything as it is. When he is sacked the run
// counts it and he carries on at the same club, as the regression suites do.
//
//   node tools/qb5e-balance.js [games per start, 40] [seasons, 3]
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js'));
const GAMES = +(process.argv[2] || 40), SEASONS = +(process.argv[3] || 3);
const opt = k => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : null; };   // --starts giant,skint  --arms qb5d,youth,noise
const Q = E.CFG.QB5E, setRules = on => { for (const k of Object.keys(Q)) Q[k] = !!on[k]; };
const ARMS = {
  qb5d:   { rules: {}, youth: false, seed: 0 },
  all:    { rules: { SEARCH: 1, LEDGER: 1, SAFETY: 1, STAFF_WEEK: 1, YOUTH_COACH: 1 }, youth: true, seed: 0 },
  safety: { rules: { SAFETY: 1 }, youth: false, seed: 0 },
  youth:  { rules: {}, youth: true, seed: 0 },
  noise:  { rules: {}, youth: false, seed: 0, luck: true },
};
const STARTS = [['classic', 'Classic (Division 4)'], ['giant', 'Fallen giant'], ['skint', 'Skint']];
function playOne(arm, mode, seed){
  setRules(arm.rules); const st = E.newGame({ seed: seed + arm.seed, managers: ['John'], gameId: 'bal-' + mode + '-' + (seed + arm.seed), mode, startYouth: arm.youth });
  if (arm.luck) E.seedRng((seed * 2654435761) >>> 0);   // (noise: the same world, other luck)
  const u0 = st.clubs[st.userClub], R = { pts: 0, gf: 0, ga: 0, sacked: 0, sackedEver: 0, troubles: 0, fines: 0, safetySpent: 0, restricted: 0, youthWages: 0, promoted: 0, startSafety: u0.safety, d1: 0, relegated: 0, promotedClub: 0 };
  const wasYouth = new Set();
  for (let w = 0; w < SEASONS * 42; w++){
    const u = st.clubs[st.userClub]; st.userSel = E.autoSelect(st, u, u.formation).map(x => x.p.id); st.euroSel = st.userSel.slice();
    if (u.safety < 50 && u.balance > E.safetyCost(u, 10)){ const b = u.balance; E.improveSafety(st, 10); R.safetySpent += b - u.balance; }
    if (u.safety < E.CFG.SAFETY_RESTRICT_BELOW) R.restricted++; for (const id of (u.reserves || [])) wasYouth.add(id);
    const L = u.ledger, last = L[L.length - 1], div0 = u.div, season0 = st.season;
    const results = E.advanceWeek(st) || [];
    for (const m of results){ if (m.home && m.home.id === u.id){ R.gf += m.gH; R.ga += m.gA; } else if (m.away && m.away.id === u.id){ R.gf += m.gA; R.ga += m.gH; } }
    const i = last ? L.indexOf(last) : -1, fresh = L.slice(i + 1);
    for (const l of fresh){ if (l.label === 'Crowd trouble fine'){ R.troubles++; R.fines -= l.amount; } if (l.label === 'Youth wages') R.youthWages -= l.amount; }
    if (st.gameOver){ R.sacked++; R.sackedEver = 1; st.gameOver = null; st.sackOffer = null; }
    for (const m of st.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } }
    if (st.season !== season0){ const h = st.clubs[st.userClub].history[st.clubs[st.userClub].history.length - 1]; if (h){ R.pts += h.pts; } if (st.clubs[st.userClub].div < div0) R.promotedClub++; if (st.clubs[st.userClub].div > div0) R.relegated++; }
  }
  const u = st.clubs[st.userClub]; R.promoted = u.players.filter(id => wasYouth.has(id)).length; R.balance = u.balance; R.endSafety = u.safety; R.reserves = (u.reserves || []).length; R.div = u.div;
  // the whole league, for unrelated balance: every club's points over the last season played
  let lp = 0, n = 0; for (const c of st.clubs) if (c.div > 0 && c.history.length){ const h = c.history[c.history.length - 1]; lp += h.pts; n++; } R.leaguePts = lp / n;
  return R;
}
const KEYS = [['pts', 'league points a season', 1 / SEASONS], ['gf', 'goals for a season (all matches)', 1 / SEASONS], ['ga', 'goals against a season (all matches)', 1 / SEASONS], ['balance', 'balance at the end (£)', 1], ['sackedEver', 'share of games with a sacking', 1], ['sacked', 'weeks sacked (the run carries on)', 1], ['promotedClub', 'promotions in the run', 1], ['relegated', 'relegations in the run', 1],
  ['startSafety', 'starting safety', 1], ['endSafety', 'safety at the end', 1], ['safetySpent', 'spent on safety (£)', 1], ['troubles', 'crowd trouble incidents', 1], ['fines', 'fines (£)', 1], ['restricted', 'weeks with capacity restricted', 1],
  ['youthWages', 'youth wages paid (£)', 1], ['promoted', 'former youth players in the first team at the end', 1], ['reserves', 'youth team at the end', 1], ['leaguePts', 'whole league: points a club, last season', 1]];
const mean = a => a.reduce((s, x) => s + x, 0) / a.length, sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / Math.max(1, a.length - 1)); };
const fmt = (k, x) => /balance|Spent|fines|Wages/.test(k) ? (x < 0 ? '-' : '') + '£' + Math.round(Math.abs(x)).toLocaleString('en-GB') : x.toFixed(2);
const out = [];
const say = s => { console.log(s); out.push(s); };
say(`Q-b5e balance comparison: ${GAMES} games for each start, ${SEASONS} seasons each, the same automated manager. Means over the games.`);
say('Each difference is the arm against qb5d on the same seeds; "chance" is the same games under the same rules with another run of luck (noise), the size of difference random numbers alone produce. A difference marked * is more than twice the standard error of a difference between two such sets of games.\n');
const ARM_LIST = opt('--arms') ? opt('--arms').split(',') : Object.keys(ARMS), START_LIST = opt('--starts') ? STARTS.filter(s => opt('--starts').split(',').includes(s[0])) : STARTS;
for (const [mode, label] of START_LIST){
  const res = {}; for (const a of ARM_LIST){ res[a] = []; for (let g = 0; g < GAMES; g++) res[a].push(playOne(ARMS[a], mode, 31000 + g * 7)); }
  setRules({ SEARCH: 1, LEDGER: 1, SAFETY: 1, STAFF_WEEK: 1, YOUTH_COACH: 1 });
  say(`== ${label}`);
  const SHOW = ARM_LIST.filter(a => a !== 'qb5d'), HEAD = { all: 'all', safety: 'safety', youth: 'youth', noise: 'chance' };
  say(['measure'.padEnd(42), 'qb5d'].concat(SHOW.map(a => HEAD[a])).map((s, i) => i ? s.padStart(i === 1 ? 12 : 22) : s).join(''));
  for (const [k, name, f] of KEYS){
    const col = a => res[a].map(r => r[k] * f), base = col('qb5d'), se = Math.sqrt(2) * sd(base) / Math.sqrt(GAMES);
    const cell = a => { const d = mean(col(a)) - mean(base); return (fmt(k, mean(col(a))) + ' (' + (d >= 0 ? '+' : '') + fmt(k, d) + (Math.abs(d) > 2 * se && se > 0 ? '*' : '') + ')').padStart(22); };
    say(name.padEnd(42) + fmt(k, mean(base)).padStart(12) + SHOW.map(cell).join(''));
  }
  say('');
}
if (process.env.QB5E_BALANCE_OUT) require('fs').writeFileSync(process.env.QB5E_BALANCE_OUT, out.join('\n') + '\n');
