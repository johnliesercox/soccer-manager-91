'use strict';
// Stage Q, Q-b5, the scope review (John's list of 16 December 2026): the figures the review quotes, read from the game as it is.
// READ ONLY. It plays games in memory and prints what it finds; it writes nothing and changes nothing in the game.
//   node tools/qb5-scope-probe.js            (about a minute and a half)
// Every game is made and played on its own, one after another: with the substitution rules off a new game draws on the page's one
// stream of random numbers (engine.js, the top), so two games made first and then played in turn are not the same two games.
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js'));
globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline']) require(path.join(__dirname, '..', 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday;
const mean = a => a.length? a.reduce((s, v) => s + v, 0)/a.length : 0;
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p*s.length))]; };
const money = n => (n < 0? '-' : '') + '£' + Math.abs(Math.round(n)).toLocaleString('en-GB');
const week = st => JSON.stringify(st.lastSlim.map(m => [m.h, m.a, m.gH, m.gA, m.att]));
const unsack = st => { if (st.gameOver){ st.gameOver = null; st.sackOffer = null; st.clubs[st.userClub].confidence = E.CFG.CONF_START; st.clubs[st.userClub].overdraftWeeks = 0; return 1; } return 0; };
const head = t => console.log('\n==== ' + t + ' ====');
const SEED = 19911213, CLUB = 60;   // a Division 4 club of the known world
const play = prep => { const g = E.newGame({ seed: SEED, userClub: CLUB }); if (prep) prep(g); E.advanceWeek(g); return g; };
const staffPaid = g => g.clubs[g.userClub].ledger.filter(l => l.label==='Staff wages').map(l => l.amount);

// ---------------------------------------------------------------------------------------------------------------------------
head('UI21. Staff: is the wage paid the wage of the staff whose work was used?');
{ const g0 = E.newGame({ seed: SEED, userClub: CLUB }), u = g0.clubs[g0.userClub];
  console.log('Division', u.div, '| staff at the start', JSON.stringify(u.staff), '| weekly staff wages by grade', E.CFG.STAFF_WAGE.map(w => money(w*E.CFG.STAFF_DIV_MULT[u.div])).join(', '));
  const plain = play(), exc = play(g => E.setStaff(g, 'scout', 3));
  let read = null;
  const dodge = play(g => { E.setStaff(g, 'scout', 3); const r = E.scoutReport(g), s = E.scoutSearch(g, { pos: 'FWD' }); read = { grade: r.grade, mentality: r.mentality!==undefined, form: !!r.form, names: s.list.length, of: s.total }; E.setStaff(g, 'scout', 0); });
  console.log('scout left at Average all week: staff wages', staffPaid(plain).map(money).join());
  console.log('scout Excellent all week:       staff wages', staffPaid(exc).map(money).join());
  console.log('scout made Excellent, his report and a search read (' + JSON.stringify(read) + '), then made Useless before the week is played: staff wages', staffPaid(dodge).map(money).join());
  console.log('the week\'s results are the same in all three:', week(plain)===week(exc) && week(exc)===week(dodge));
}
{ // the youth coach: the summer intake reads his grade once, as the season ends
  const season = (plan, seed) => { const g = E.newGame({ seed, userClub: CLUB }); g.clubs[g.userClub].balance = 800000; let paid = 0, last = null;
    for (let w = 1; w <= E.CFG.WEEKS; w++){ E.setStaff(g, 'youth', plan(w)); const L = g.clubs[g.userClub].ledger; E.advanceWeek(g); unsack(g);
      const i = last? L.indexOf(last) : -1; for (const l of L.slice(i + 1)) if (l.label==='Staff wages') paid -= l.amount; last = L[L.length - 1]; }
    const news = g.news.map(n => n.text).find(t => /^Youth intake/.test(t)) || ''; const names = (news.match(/\(/g) || []).length;
    const pots = Object.values(g.players).filter(p => news.includes(p.name + ' (') && p.age <= 18).map(p => p.pot - p.skill);
    return { paid, names, room: pots }; };
  const rows = { none: [], lastWeek: [], all: [] };
  for (let s = 0; s < 12; s++){ rows.none.push(season(() => 0, 7000 + s)); rows.lastWeek.push(season(w => w===E.CFG.WEEKS? 3 : 0, 7000 + s)); rows.all.push(season(() => 3, 7000 + s)); }
  for (const [k, label] of [['none', 'no youth coach all season          '], ['lastWeek', 'Excellent for the last week only   '], ['all', 'Excellent all season               ']])
    console.log('youth coach:', label, '| prospects in the summer intake', mean(rows[k].map(r => r.names)).toFixed(2), '| their room to grow (potential less skill), mean', mean(rows[k].flatMap(r => r.room)).toFixed(1), '| staff wages paid over the season', money(mean(rows[k].map(r => r.paid))), '(12 seasons)');
}

// ---------------------------------------------------------------------------------------------------------------------------
head('UI13. The scout\'s search: how many names, and why');
for (const tier of [0, 1, 2, 3]){
  const g = E.newGame({ seed: SEED, userClub: CLUB }); E.setStaff(g, 'scout', tier);
  const r = E.scoutSearch(g, { pos: 'ANY' }); const seen = new Set(r.list.map(p => p.id)); for (let i = 0; i < 9; i++) for (const p of E.scoutSearch(g, { pos: 'ANY' }).list) seen.add(p.id);
  const a = play(x => E.setStaff(x, 'scout', tier)), b = play(x => { E.setStaff(x, 'scout', tier); E.scoutSearch(x, { pos: 'ANY' }); });
  console.log(['Useless  ', 'Average  ', 'Good     ', 'Excellent'][tier], '| divisions either side of his own', [0, 1, 4, 4][tier], '| a search for any player brings back', r.list.length, 'of', r.total, '| different names over ten searches of the same brief', seen.size, '| a search draws on the game\'s random numbers:', week(a)!==week(b));
}

// ---------------------------------------------------------------------------------------------------------------------------
head('UI09 and UI10. Reading a scout report and the team figures changes nothing');
{ const a = play(g => E.setStaff(g, 'scout', 3));
  let snap = null, same = null;
  const b = play(g => { E.setStaff(g, 'scout', 3); const before = JSON.stringify(g);
    for (let i = 0; i < 5; i++){ E.scoutReport(g); const u = g.clubs[g.userClub]; E.teamStrength(E.buildXI(g, u, g.userSel || [], u.formation)); E.nextFixture(g); }
    same = JSON.stringify(g)===before; const u = g.clubs[g.userClub], mine = E.teamStrength(E.buildXI(g, u, g.userSel || [], u.formation)), nf = E.nextFixture(g), theirs = E.teamStrength(E.autoSelect(g, nf.opp)); snap = { mine: [mine.defEff, mine.mid, mine.att].map(Math.round), theirs: [theirs.defEff, theirs.mid, theirs.att].map(Math.round), opp: nf.opp.name }; });
  console.log('the saved game is the same text before and after five readings:', same, '| the week then played is the same week:', week(a)===week(b));
  console.log('the figures the Squad screen already shows (defence, midfield, attack):', snap.mine.join(', '), '| the same reading of the next opponent,', snap.opp + ':', snap.theirs.join(', '));
}

// ---------------------------------------------------------------------------------------------------------------------------
head('UI18. Ground safety as it is now');
{ const by = { 1: [], 2: [], 3: [], 4: [] }, word = v => v >= 80? 'excellent' : v >= 60? 'sound' : v >= 45? 'tired' : v >= 25? 'poor' : 'dangerous';
  for (let s = 1; s <= 200; s++){ const st = E.newGame({ seed: 5000 + s, userClub: 48 }); for (const c of st.clubs) if (c.div) by[c.div].push({ safety: c.safety, cap: c.capacity, turn: E.turnover(st, c) }); }
  console.log('rule: start = 45 + 40 x prestige/64, plus or minus 8, held between 20 and 95 | falls', E.CFG.SAFETY_DECAY, 'a week (' + (E.CFG.SAFETY_DECAY*E.CFG.WEEKS).toFixed(1) + ' a season), for a club with a human manager only | work costs', Math.round(100*E.CFG.SAFETY_COST_PER_SEAT) + 'p a seat a point | a seat in a new stand', money(E.CFG.SEAT_COST));
  for (const d of [1, 2, 3, 4]){ const a = by[d], s = a.map(x => x.safety), cap = q(a.map(x => x.cap), 0.5), t = q(a.map(x => x.turn), 0.5), share = w => Math.round(100*s.filter(v => word(v)===w).length/s.length) + '%';
    const hold = cap*E.CFG.SAFETY_COST_PER_SEAT*E.CFG.SAFETY_DECAY*E.CFG.WEEKS;
    console.log('Division', d, '| starting safety', Math.min(...s), 'to', Math.max(...s) + ', median', q(s, 0.5), '| sound or better', Math.round(100*s.filter(v => v >= 60).length/s.length) + '%, tired', share('tired') + ', poor', share('poor'), '| median ground', cap.toLocaleString('en-GB'), '| +10 safety there', money(E.safetyCost({ capacity: cap }, 10)), '| holding safety level for a season', money(hold), '=', (100*hold/t).toFixed(1) + '% of a season\'s turnover (median', money(t) + ')'); }
  console.log('John\'s example: +10 safety', money(173000), 'and +25', money(433000), 'are a ground of', (173000/(E.CFG.SAFETY_COST_PER_SEAT*10)).toLocaleString('en-GB'), 'seats or so: safetyCost(43,300 seats, 10) =', money(E.safetyCost({ capacity: 43300 }, 10)) + ', (.., 25) =', money(E.safetyCost({ capacity: 43300 }, 25)), '| upkeep', money(Math.round(43300*E.CFG.GROUND_COST_PER_SEAT)), 'a week | holding safety level for a season there', money(43300*E.CFG.SAFETY_COST_PER_SEAT*E.CFG.SAFETY_DECAY*E.CFG.WEEKS));
}
{ // what it costs a Division 4 club never to spend on safety: three seasons, a manager who does nothing
  const N = 60, per = [[], [], []], fines = [[], [], []], fineSum = [[], [], []], restricted = [[], [], []], hold = [];
  for (let s = 0; s < N; s++){ const g = E.newGame({ seed: 9000 + s, userClub: 48 + (s % 16) }); g.clubs[g.userClub].balance += 400000;   // (money enough that the bank is not the story)
    hold.push(g.clubs[g.userClub].capacity*E.CFG.SAFETY_COST_PER_SEAT*E.CFG.SAFETY_DECAY*E.CFG.WEEKS);
    for (let y = 0; y < 3; y++){ let n = 0, sum = 0, rw = 0, last = g.clubs[g.userClub].ledger.slice(-1)[0] || null;
      for (let w = 0; w < E.CFG.WEEKS; w++){ const uc = g.userClub; E.advanceWeek(g); unsack(g); const u = g.clubs[uc], L = u.ledger, i = last? L.indexOf(last) : -1;
        for (const l of L.slice(i + 1)) if (l.label==='Crowd trouble fine'){ n++; sum -= l.amount; } last = L[L.length - 1] || last; if (u.safety < E.CFG.SAFETY_RESTRICT_BELOW) rw++; }
      per[y].push(g.clubs[g.userClub].safety); fines[y].push(n); fineSum[y].push(sum); restricted[y].push(rw); } }
  console.log('crowd trouble: only below', E.CFG.CROWD_TROUBLE_BELOW + ', at a home match, with a chance of (45 - safety)/200 (5% at 35, 10% at 25); the fine is £2 a head of that day\'s crowd, safety falls 3 more and the board\'s confidence 3 | below', E.CFG.SAFETY_RESTRICT_BELOW, 'the ground holds 60% of its capacity');
  for (let y = 0; y < 3; y++) console.log('a Division 4 club that never spends on safety, season', y + 1, '(' + N + ' games): safety at the end, median', q(per[y], 0.5).toFixed(1), '| crowd trouble', mean(fines[y]).toFixed(2), 'times a season, fines', money(mean(fineSum[y])), 'a season | weeks with capacity restricted', mean(restricted[y]).toFixed(1));
  console.log('against that, holding safety level costs such a club', money(mean(hold)), 'a season (mean of the same', N, 'grounds)');
}

// ---------------------------------------------------------------------------------------------------------------------------
head('UI16 and UI17. The money as the engine keeps it');
{ // a season of one Division 4 club, every entry of its ledger added up by kind
  const g = E.newGame({ seed: SEED, userClub: CLUB }), u0 = g.clubs[g.userClub]; const start = u0.balance, est = E.turnover(g, u0); const sums = {}, perWeek = []; let last = null, n = 0;
  const wages0 = E.squadOf(g, u0).reduce((s, p) => s + p.wage, 0), staff0 = E.staffWages(u0), upkeep0 = Math.round(u0.capacity*E.CFG.GROUND_COST_PER_SEAT);
  for (let w = 0; w < E.CFG.WEEKS; w++){ E.advanceWeek(g); unsack(g); const L = g.clubs[CLUB].ledger, i = last? L.indexOf(last) : -1, fresh = L.slice(i + 1); perWeek.push(fresh.length); n += fresh.length;
    for (const l of fresh){ const k = l.label.replace(/^(Bought|Sold|Released|Signed) .*/, '$1 a player').replace(/^.* sponsorship$/, 'Sponsorship').replace(/^.* win bonus$/, 'Sponsor\'s win bonus'); sums[k] = (sums[k] || 0) + l.amount; } last = L[L.length - 1]; }
  const u = g.clubs[CLUB], inc = Object.entries(sums).filter(x => x[1] > 0), out = Object.entries(sums).filter(x => x[1] < 0), tot = a => a.reduce((s, x) => s + x[1], 0);
  console.log('one season, a Division 4 club, a manager who does nothing. Balance', money(start), 'to', money(u.balance), '| every entry added up', money(tot(inc) + tot(out)), '| the two agree:', start + tot(inc) + tot(out)===u.balance);
  console.log('money in ', money(tot(inc)), ':', inc.sort((a, b) => b[1] - a[1]).map(x => x[0] + ' ' + money(x[1])).join(', '));
  console.log('money out', money(tot(out)), ':', out.sort((a, b) => a[1] - b[1]).map(x => x[0] + ' ' + money(x[1])).join(', '));
  console.log('the Money screen\'s "Turnover, about ... a season" at the start of that season:', money(est), '(15 home league gates at the usual crowd and price, television money and a sponsor of the usual size; no prize money, cups, season tickets or interest)');
  console.log('the costs at the start, a week: wages', money(wages0) + ', staff', money(staff0) + ', upkeep', money(upkeep0), '| wages are paid for', E.CFG.WEEKS, 'weeks and then', E.CFG.SUMMER_WEEKS, 'more in one sum in the summer; staff and upkeep for', E.CFG.WEEKS);
  console.log('ledger: entries a week, mean', mean(perWeek).toFixed(1) + ', most', Math.max(...perWeek), '| written in the season', n, '| the game keeps the latest 200 | as text', JSON.stringify(u.ledger).length, 'bytes of a saved game of', JSON.stringify(g).length);
  let bal = u.balance; for (let i = u.ledger.length - 1; i >= 0; i--) bal -= u.ledger[i].amount; console.log('worked back through the', u.ledger.length, 'entries kept, the balance before the oldest of them is', money(bal), '(the opening balance was', money(start) + ')');
}
{ // John's illustration (16 December 2026), with the engine's own weeks
  const w = 19790, s = 2130, k = 2598, t = 647000;
  console.log('John\'s illustration: (' + [w, s, k].map(money).join(' + ') + ') x 42 =', money((w + s + k)*42), '| by the engine\'s rules: wages x', E.CFG.WEEKS + E.CFG.SUMMER_WEEKS, '+ staff x', E.CFG.WEEKS, '+ upkeep x', E.CFG.WEEKS, '=', money(w*(E.CFG.WEEKS + E.CFG.SUMMER_WEEKS) + (s + k)*E.CFG.WEEKS), '| against turnover of', money(t) + ':', money(t - (w + s + k)*42), 'and', money(t - (w*(E.CFG.WEEKS + E.CFG.SUMMER_WEEKS) + (s + k)*E.CFG.WEEKS)));
}
{ // the Fallen giant start, which John's figures are from: a few of them
  for (const seed of [11, 12, 13]){ const g = E.newGame({ seed, mode: 'giant' }), u = g.clubs[g.userClub];
    console.log('Fallen giant, seed', seed + ':', u.name, '| Division', u.div, '| balance', money(u.balance), '| ground', u.capacity.toLocaleString('en-GB'), '| safety', u.safety, '| support', E.supportOf(g, u).toLocaleString('en-GB'), '| wages', money(E.squadOf(g, u).reduce((s, p) => s + p.wage, 0)), 'a week | upkeep', money(Math.round(u.capacity*E.CFG.GROUND_COST_PER_SEAT)), 'a week | turnover', money(E.turnover(g, u)), '| +10 safety', money(E.safetyCost(u, 10))); }
}

// ---------------------------------------------------------------------------------------------------------------------------
head('UI06. Attendances in the week\'s results');
{ const g = E.newGame({ seed: SEED, userClub: 20 }); let n = 0, cup = 0, euro = 0, none = 0;
  for (let w = 0; w < E.CFG.WEEKS; w++){ E.advanceWeek(g); unsack(g); for (const m of g.lastSlim){ n++; if (m.euro) euro++; else if (m.cupKey) cup++; if (!(m.att > 0)) none++; } }
  console.log('a season:', n, 'matches (' + cup, 'cup,', euro, 'European); without a recorded attendance:', none, '| kept: the latest week only (the list the Results screen shows)');
}

// ---------------------------------------------------------------------------------------------------------------------------
head('UI14. A text match from what the watched match already has');
{ const g = E.newGame({ seed: SEED, userClub: 20 }); const kinds = {}; let n = 0, ms = 0, lines = 0; const KEY = new Set(['GOAL', 'NO_GOAL', 'SHOT_SAVED', 'SHOT_POST', 'SHOT_WIDE', 'SHOT_BLOCKED', 'CARD', 'SENT_OFF', 'INJURY', 'SUBSTITUTION', 'PENALTY', 'FREE_KICK', 'OFFSIDE', 'HALF_TIME', 'FULL_TIME', 'KICK_OFF', 'SECOND_HALF', 'ET_START', 'ET_END', 'SHOOTOUT_KICK', 'SHOOTOUT_RESULT', 'DECISION', 'APPEAL', 'CONSULT', 'CONFRONTATION']); let key = 0;
  for (let w = 0; w < 12; w++){ const res = E.advanceWeek(g); unsack(g);
    for (const m of res){ if (m.home.id!==g.userClub && m.away.id!==g.userClub) continue; const t0 = process.hrtime.bigint(); const p = MD.withTimeline(MD.capture(g, m, g.lastWeekInfo)); ms += Number(process.hrtime.bigint() - t0)/1e6; n++;
      for (const e of p.events){ kinds[e.type] = (kinds[e.type] || 0) + 1; if (e.text) lines++; if (KEY.has(e.type)) key++; } } }
  console.log(n, 'of one club\'s matches: the match\'s events and commentary are ready in', (ms/n).toFixed(0), 'ms a match with no pictures built | commentary lines a match', (lines/n).toFixed(0), '| of the kinds a text match would show (goals, shots saved, wide, blocked or off the woodwork, cards, injuries, substitutions, offsides, set pieces, the whistles)', (key/n).toFixed(0));
  console.log('kinds, in all:', Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
}

// ---------------------------------------------------------------------------------------------------------------------------
head('UI22. The youth team of a new game');
{ const g = E.newGame({ seed: SEED, userClub: CLUB }), u = g.clubs[g.userClub];
  console.log('youth team at the start:', E.reservesOf(g, u).length, 'players | academy grade', u.academy, '(prospects a summer by grade:', E.CFG.ACADEMY_INTAKE.join(', ') + ', one more with a Good or Excellent youth coach) | youth coach:', ['none', 'average', 'good', 'excellent'][u.staff.youth || 0], '| room for', E.CFG.RESERVES_CAP + ', nobody past', E.CFG.RESERVES_MAX_AGE, '| a youth player\'s wage', money(E.CFG.YOUTH_WAGE), 'a week');
}
{ // what the existing maker gives a grade 1 academy with no youth coach: the summer prospect of a Division 4 club, 40 seasons
  const skill = [], age = [], room = [], first = []; let others = 0, clubs = 0;
  for (let s = 0; s < 40; s++){ const g = E.newGame({ seed: 8000 + s, userClub: CLUB }); g.clubs[g.userClub].balance = 800000; const squad0 = mean(E.squadOf(g, g.clubs[g.userClub]).map(p => p.skill));
    for (let w = 0; w < E.CFG.WEEKS; w++){ E.advanceWeek(g); unsack(g); }
    for (const c of g.clubs) if (c.id!==g.userClub){ clubs++; if ((c.reserves || []).length) others++; }
    const news = g.news.map(n => n.text).find(t => /^Youth intake/.test(t)) || '';
    for (const p of Object.values(g.players)) if (news.includes(p.name + ' (') && p.age <= 18 && p.club===g.userClub){ skill.push(p.skill); age.push(p.age); room.push(p.pot - p.skill); first.push(squad0); } }
  console.log('the summer prospect of a Division 4 club with a grade 1 academy and no youth coach (' + skill.length, 'players of 40 seasons): skill', Math.min(...skill), 'to', Math.max(...skill) + ', mean', mean(skill).toFixed(1), '| age', Math.min(...age), 'to', Math.max(...age), '| room to grow', Math.min(...room), 'to', Math.max(...room) + ', mean', mean(room).toFixed(1), '| the first-team squad\'s mean skill at those clubs at the start', mean(first).toFixed(1));
  console.log('computer clubs with a youth player after those seasons:', others, 'of', clubs, '(a youth team is kept for a club with a human manager only)');
  console.log('the rule (engine.js, youthIntake): skill about the division\'s mean first-team skill less 14, plus 2 a grade of academy (Division 4:', E.CFG.DIV_MEAN[4] - 14 + 2 + '; 3:', E.CFG.DIV_MEAN[3] - 14 + 2 + '; 2:', E.CFG.DIV_MEAN[2] - 14 + 2 + '; 1:', E.CFG.DIV_MEAN[1] - 14 + 2 + '), never under 15; age 16 to 18; potential 8 to 18 above skill, plus 2 a grade and 4 a grade of youth coach');
}

// ---------------------------------------------------------------------------------------------------------------------------
head('UI23. The match report\'s Penalties and free kicks card');
{ const g = E.newGame({ seed: SEED, userClub: 20 }); let n = 0, none = 0, pens = 0, penGoal = 0, penMissed = 0, fks = 0, fkGoal = 0, fkNot = 0, withFkNot = 0, so = 0;
  for (let w = 0; w < E.CFG.WEEKS; w++){ const res = E.advanceWeek(g); unsack(g);
    for (const m of res){ const ev = E.setPieceRows(m.stats); if (!ev) continue; n++; if (!ev.length) none++; let f = 0;
      for (const e of ev){ if (e.kind==='pen'){ pens++; if (e.outcome==='goal') penGoal++; else penMissed++; } else { fks++; if (e.outcome==='goal') fkGoal++; else { fkNot++; f++; } } }
      if (f) withFkNot++; if (E.shootOutRows(m.stats)) so++; } }
  console.log('a season,', n, 'matches with a record: the card would read "No penalty and no direct free kick at goal in this match" in', none, '(' + Math.round(100*none/n) + '%)');
  console.log('penalties', pens, '(' + penGoal, 'scored,', penMissed, 'not): each stays on the report, in the score header (a goal marked "pen", or the "Pen missed" row)');
  console.log('direct free kicks at goal', fks, '(' + fkGoal, 'scored, marked "free kick" in the header;', fkNot, 'not scored, listed nowhere else on the report, in', withFkNot, 'matches,', Math.round(100*withFkNot/n) + '%) | they stay in the match record and in the shot totals');
  console.log('matches settled by a shoot-out', so + ': their kick-by-kick table is a separate card, drawn by the same code');
}
