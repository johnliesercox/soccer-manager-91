'use strict';
// Stage Q, Q-b5 (UI18), the balance run John asked to see before he agrees the ground safety figures (16 December 2026: "I'm happy
// for these to be the initial candidates for the balance run"; "Could you compare starting safety of 40, 50 and 55 as part of the
// balance run?"; "Please ensure that the revised improvement costs make maintaining safety a meaningful decision. We don't want the
// optimal long-term financial strategy for a small club simply to be ignoring stadium safety altogether"; "retain the existing
// deterioration rate, fines and capacity restrictions unless the balance run identifies a genuine issue").
//
// READ ONLY: it plays games in memory and prints figures. It changes nothing in the game. The two candidates are tried here without
// touching the engine: the price by setting the engine's own figure for the run (CFG.SAFETY_COST_PER_SEAT), the starting level by
// giving the manager's club, after the game is made, the level the candidate rule would have given it (the same club, the same
// offset: 60 + 25 x prestige/64 in place of 45 + 40 x prestige/64). Only the manager's club matters: computer clubs' grounds do not age.
//
//   node tools/qb5-safety-balance.js classic [games] [seasons] [prices] [starts] [division]     a Classic start (default: Division 4, 40 games of 6 seasons; prices 0.4,0.2; starts now,proposed)
//   node tools/qb5-safety-balance.js giant [games] [seasons] [prices]                the Fallen giant start at 40, 50 and 55 (default 24 games of 3 seasons)
// Each game is made and played on its own, one after another (a game with the substitution rules off draws on one shared stream of
// random numbers). Every row plays the same games from the same start; they are the same matches until the first roll for crowd
// trouble, which is a draw of its own and changes what follows. So the rows are compared as averages over the games, not match by match:
// what is spent on safety and what is paid in fines are the figures to compare; the balance at the end also carries the luck of the matches.
//
// The manager does nothing but what the policy says about safety (a team picked for him, no transfers, default prices), so the
// differences between the rows are differences in safety and nothing else. Policies:
//   never    never spends on safety
//   hold     keeps safety within ten points of where it started (buys +10 whenever it has fallen ten below)
//   floor    keeps safety out of the trouble zone and no more (buys +10 whenever it is under 50)
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js'));
const mean = a => a.length? a.reduce((s, v) => s + v, 0)/a.length : 0;
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length? s[Math.floor(s.length/2)] : 0; };
const money = n => (n < 0? '-' : '') + '£' + Math.abs(Math.round(n)).toLocaleString('en-GB');
const KIND = process.argv[2] || 'classic', GAMES = +process.argv[3] || (KIND==='giant'? 24 : 40), SEASONS = +process.argv[4] || (KIND==='giant'? 3 : 6);
E.CFG.QB5E.SAFETY = false;   // (Q-b5e: this run sets its own price and start, as it did before the rule; with the rule on the engine would use the approved figures instead)
const PRICE0 = E.CFG.SAFETY_COST_PER_SEAT, PRICES = (process.argv[5] || '0.4,0.2').split(',').map(Number), STARTS = (process.argv[6] || 'now,proposed').split(','), DIV = +process.argv[7] || 4, BASE = 16*(DIV - 1);
const startNow = p => 45 + p/64*40, startNew = p => 60 + p/64*25;

function play(make, startOf, price, policy){
  // one game: the manager's club given its starting safety, the price set, the policy followed each week before the week is played
  E.CFG.SAFETY_COST_PER_SEAT = price;
  const g = make(), u0 = g.clubs[g.userClub]; u0.safety = startOf(u0, g); const start = u0.safety, club0 = g.userClub;
  const R = { start, cap: u0.capacity, spend: 0, fines: 0, trouble: 0, restricted: 0, gates: 0, sacked: 0, low: start, refused: 0, bal0: u0.balance, seasons: [] };
  let last = u0.ledger.slice(-1)[0] || null;
  for (let y = 0; y < SEASONS; y++){ const S0 = { spend: R.spend, fines: R.fines, trouble: R.trouble, restricted: R.restricted };
    for (let w = 0; w < E.CFG.WEEKS; w++){ const u = g.clubs[g.userClub];
      const want = policy==='hold'? u.safety <= start - 10 : policy==='floor'? u.safety < 50 : false;
      if (want){ const err = E.improveSafety(g, 10); if (err) R.refused++; }
      E.advanceWeek(g);
      if (g.gameOver){ R.sacked++; g.gameOver = null; g.sackOffer = null; g.clubs[g.userClub].confidence = E.CFG.CONF_START; g.clubs[g.userClub].overdraftWeeks = 0; }
      const c = g.clubs[club0], L = c.ledger, i = last? L.indexOf(last) : -1;
      for (const l of L.slice(i + 1)){ if (l.label==='Ground safety work') R.spend -= l.amount; else if (l.label==='Crowd trouble fine'){ R.fines -= l.amount; R.trouble++; } else if (l.label==='Gate receipts') R.gates += l.amount; }
      last = L[L.length - 1] || last; if (c.safety < E.CFG.SAFETY_RESTRICT_BELOW) R.restricted++; if (c.safety < R.low) R.low = c.safety; }
    R.seasons.push({ safety: g.clubs[club0].safety, spend: R.spend - S0.spend, fines: R.fines - S0.fines, trouble: R.trouble - S0.trouble, restricted: R.restricted - S0.restricted }); }
  R.end = g.clubs[club0].safety; R.bal = g.clubs[club0].balance; R.net = R.bal - R.bal0;
  E.CFG.SAFETY_COST_PER_SEAT = PRICE0; return R;
}
const bySeason = runs => runs[0].seasons.map((_, y) => `${y + 1}: safety ${med(runs.map(r => r.seasons[y].safety)).toFixed(0)}, spent ${money(mean(runs.map(r => r.seasons[y].spend)))}, fines ${money(mean(runs.map(r => r.seasons[y].fines)))} (${mean(runs.map(r => r.seasons[y].trouble)).toFixed(1)} times), restricted ${mean(runs.map(r => r.seasons[y].restricted)).toFixed(0)} wk`).join(' | ');
function row(label, runs){
  const per = k => runs.map(r => r[k]/SEASONS);
  console.log(label.padEnd(46), '| start', med(runs.map(r => r.start)).toFixed(0).padStart(2), '| end', med(runs.map(r => r.end)).toFixed(1).padStart(5), '| lowest', med(runs.map(r => r.low)).toFixed(1).padStart(5),
    '| spent a season', money(mean(per('spend'))).padStart(8), '| fines a season', money(mean(per('fines'))).padStart(7), '(' + mean(per('trouble')).toFixed(2), 'times)',
    '| weeks restricted a season', mean(per('restricted')).toFixed(1).padStart(4), '| safety costs a season', money(mean(per('spend')) + mean(per('fines'))).padStart(8),
    '| balance change over the ' + SEASONS + ' seasons', money(mean(runs.map(r => r.net))).padStart(9), '| sacked', runs.reduce((s, r) => s + r.sacked, 0), '| refused by the bank', runs.reduce((s, r) => s + r.refused, 0));
  return { spend: mean(per('spend')), fines: mean(per('fines')), net: mean(runs.map(r => r.net)), nets: runs.map(r => r.net), restricted: mean(per('restricted')), trouble: mean(per('trouble')) };
}

if (KIND==='classic'){
  console.log('A Classic start in Division ' + DIV + ':', GAMES, 'games of', SEASONS, 'seasons for each row; the manager does nothing but follow the policy. Fall of', E.CFG.SAFETY_DECAY, 'a week, fines and restriction as they are.');
  const make = s => () => E.newGame({ seed: 9000 + s, userClub: BASE + (s % 16) });
  const rule = f => (u) => Math.max(20, Math.min(95, Math.round(u.safety - startNow(u.prestige) + f(u.prestige))));   // the same club and the same offset, under the rule asked for
  const out = {}, SETS = [['start as now', startNow, 'now'], ['start as proposed', startNew, 'proposed']].filter(x => STARTS.includes(x[2]));
  for (const [sname, f] of SETS) for (const price of PRICES) for (const policy of ['never', 'hold', 'floor']){
    const runs = []; for (let s = 0; s < GAMES; s++) runs.push(play(make(s), rule(f), price, policy));
    out[sname + '|' + price + '|' + policy] = row(`${sname}, ${Math.round(price*100)}p, ${policy}`, runs);
    if (price === PRICES[0] || policy !== 'never') console.log('   by season:', bySeason(runs)); }
  // the difference in the closing balance, game by game against the same game under "never", with the standard error of its mean: how far the luck of the matches alone moves it
  const diff = (a, b) => { const dd = a.nets.map((v, i) => v - b.nets[i]), m = mean(dd), se = Math.sqrt(mean(dd.map(v => (v - m)*(v - m)))/Math.max(1, dd.length - 1)); return `${money(m)} (give or take ${money(se)})`; };
  console.log('\nWhat is spent and paid on safety, a season, by policy (never: fines; hold and floor: work and any fines):');
  for (const [sname] of SETS) for (const price of PRICES){ const n = out[sname + '|' + price + '|never'], h = out[sname + '|' + price + '|hold'], f = out[sname + '|' + price + '|floor'];
    console.log(`  ${sname}, ${Math.round(price*100)}p: never ${money(n.fines)} in fines, with ${n.restricted.toFixed(1)} weeks restricted and ${n.trouble.toFixed(2)} incidents a season; hold ${money(h.spend + h.fines)}; floor ${money(f.spend + f.fines)} | closing balance after ${SEASONS} seasons against never: hold ${diff(h, n)}, floor ${diff(f, n)}`); }
  // for scale: what such a club's balance does in a season with a safe ground and nothing spent
  { const runs = []; for (let s = 0; s < GAMES; s++){ const g = make(s)(); const u = g.clubs[g.userClub]; u.safety = 95; const b0 = u.balance; for (let w = 0; w < E.CFG.WEEKS; w++){ E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } } runs.push(g.clubs[BASE + (s % 16)].balance - b0); }
    console.log(`\nFor scale: with a safe ground and nothing spent, such a club's balance changes by ${money(mean(runs))} in its first season on average (median ${money(med(runs))}; ${GAMES} games).`); }
} else {
  console.log('The Fallen giant start:', GAMES, 'games of', SEASONS, 'seasons for each row; the manager does nothing but follow the policy.');
  const make = s => () => E.newGame({ seed: 4000 + s, mode: 'giant' });
  for (const price of PRICES) for (const start of [40, 50, 55]) for (const policy of ['never', 'hold']){
    const runs = []; for (let s = 0; s < GAMES; s++) runs.push(play(make(s), () => start, price, policy));
    row(`start ${start}, ${Math.round(price*100)}p, ${policy}`, runs); console.log('   by season:', bySeason(runs)); }
  { const g = make(0)(), u = g.clubs[g.userClub]; console.log(`\nFor scale (the first game): ${u.name}, Division ${u.div}, ground ${u.capacity.toLocaleString('en-GB')}, support ${E.supportOf(g, u).toLocaleString('en-GB')}, balance ${money(u.balance)}, safety as the game makes it ${u.safety}, upkeep ${money(Math.round(u.capacity*E.CFG.GROUND_COST_PER_SEAT))} a week; +10 safety ${money(E.safetyCost(u, 10))} at 40p and ${money(Math.max(5000, Math.round(u.capacity*0.2*10/500)*500))} at 20p.`); }
}
