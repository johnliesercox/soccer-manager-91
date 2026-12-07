// Stage S, checkpoint S-b: the computer managers (John, 7 December 2026, 20:40, section 6).
// They decide only from what is known at the time (never the second half's numbers, never the match ratings); the same decisions
// get the same treatment from the engine whoever makes them; and over a season they behave sensibly: attacking changes when behind,
// defensive ones when ahead, half-time changes of formation and plan (weighed by the points expected from them), answers to a
// dismissal, tired, injured and booked men replaced, and changes sometimes kept in hand. The figures are checks of behaviour, not targets.
const E = require('./engine.js'), fs = require('fs'), path = require('path'); const S = E.CFG.SUBS;
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const was = S.on; S.on = true;
const sig = d => JSON.stringify(d);

console.log('1. nothing still to come');
{ const st = E.newGame({ seed: 41, managers: ['Probe'], gameId: 'ai1' }); let n = 0, same = 0, early = 0;
  for (let i = 0; i < 60; i++){ const a = st.clubs[2 + 2*(i % 30)], b = st.clubs[3 + 2*(i % 30)]; st.week = 1 + (i % 38);
    const mp = E.subsStart(st, a, b, { comp: 'league:' + i });
    if (mp.rates[0].length === 46 && mp.rates[1].length === 46) early++;            // no number of the second half exists yet
    for (const s of [0, 1]){ const d1 = sig(E.subsAIHalfTime(mp, s)); const key = mp.key; mp.key = (key ^ 0x2545F491) >>> 0; const d2 = sig(E.subsAIHalfTime(mp, s)); mp.key = key; n++; if (d1 === d2) same++; } }
  st.week = 1;
  ok(early === 60, 'at half-time no number of the second half has been drawn (60 matches)');
  ok(same === n, `the half-time decisions are the same whatever the second half would bring: the match's future numbers changed, the decisions not (${same} of ${n})`);
  const src = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8'), from = src.indexOf('// ---- Computer managers (checkpoint S-b'), to = src.indexOf('// one match from start to end with each side\'s half-time decision');
  const block = src.slice(from, to).split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
  ok(from > 0 && to > from && !/mp\.key|mp\.rates|subsPlay|subsRate|ratings|\brand\s*\(|rInt\s*\(|rNorm\s*\(|\.stats\b|\.perf\b/.test(block), 'the computer managers\' functions read neither the match\'s numbers, nor its ratings or statistics, nor the game\'s own luck'); }

console.log('2. the same decisions, the same treatment');
{ const st = E.newGame({ seed: 42, managers: ['Probe'], gameId: 'ai2' }); const H = st.clubs[5], A = st.clubs[6]; let n = 0, same = 0;
  for (let i = 0; i < 12; i++){ st.week = 3 + i;
    const comp = E.subsStart(st, H, A, { comp: 'league' }); const plan = comp.planned0[0]; const dH = E.subsAIHalfTime(comp, 0); E.subsHalfTime(comp, 0, dH); const dA = E.subsAIHalfTime(comp, 1); E.subsHalfTime(comp, 1, dA); const r1 = E.subsFinish(comp);
    const keepClub = st.managers[0].userClub; st.managers[0].userClub = H.id;            // the same club, now a human manager's
    const hum = E.subsStart(st, H, A, { comp: 'league', plannedH: plan, xiH: comp.sides[0].men.filter(x => x.on === 0).map(x => ({ p: x.p, slot: x.line })), xiA: comp.sides[1].men.filter(x => x.on === 0).map(x => ({ p: x.p, slot: x.line })), benchH: comp.sides[0].bench, benchA: comp.sides[1].bench, tH: comp.M.tH, tA: comp.M.tA });   /* the same eleven, bench and plan (a human picks his own) */ E.subsHalfTime(hum, 0, dH); E.subsHalfTime(hum, 1, E.subsAIHalfTime(hum, 1)); const r2 = E.subsFinish(hum);
    st.managers[0].userClub = keepClub;
    const g = r => sig([r.gH, r.gA, r.scorers.map(s => [s.p.id, s.min]), r.cards.map(c => [c.p.id, c.min]), r.S.changes, r.S.lapsed]); n++; if (g(r1) === g(r2)) same++; }
  st.week = 1; ok(same === n, `a human manager making the computer's decisions gets the same match, to the minute (${same} of ${n})`); }

console.log('3. a season of computer managers');
{ let back2def = 0, teams = 0, changes = 0, none = 0, afterHour = 0, nonInjury = 0, chaseOk = 0, chase = 0, protectOk = 0, protect = 0, ftAt2 = 0, ftAt2Formation = 0, red1 = 0, red1Answer = 0, booked = 0, knocks = 0, tired = 0, htForm = 0, htPlan = 0, kept = 0;
  for (const seed of [43, 44]){ const st = E.newGame({ seed, managers: ['Probe'], gameId: 'ai3' + seed }); const human = st.managers[0].userClub;
    while (st.season <= 1){ for (const m of E.advanceWeek(st)){ for (const s of [0, 1]){ const club = s? m.away : m.home; if (club.id === human) continue; teams++; const k = s? 'A' : 'H', ch = m.S.changes[s]; changes += ch.length; if (!ch.length) none++; if (ch.length < 2) kept++;
        for (const c of ch){ if (c.why === 'injury') continue; nonInjury++; if (c.min > 60) afterHour++;
          const gf = m.scorers.filter(x => x.side === k && x.min <= c.min).length, ga = m.scorers.filter(x => x.side !== k && x.min <= c.min).length, onP = (s? m.xiA : m.xiH).find(x => x.p.id === c.on);
          const plan = (m.S.planned0[s] || []).find(p => p.on === c.on && p.off === c.off && p.minute === c.min);
          if (plan && plan.cond === 'losing'){ chase++; if (gf < ga && onP.slot === 'FWD') chaseOk++; }
          if (plan && plan.cond === 'winning'){ protect++; if (gf > ga && onP.slot === 'DEF') protectOk++; } }
        const ht = m.S.halfTime[s], gf45 = m.scorers.filter(x => x.side === k && x.min <= 45).length, ga45 = m.scorers.filter(x => x.side !== k && x.min <= 45).length;
        if (ht && ht.formation) htForm++; if (ht && ht.plan) htPlan++;
        if (ga45 - gf45 >= 2){ ftAt2++; if (ht && (ht.formation || (ht.plan && ht.plan.m > 0))) ftAt2Formation++; if (ht && ht.plan && ht.plan.m < 0) back2def++; }
        const redsOurs = m.cards.filter(c => c.type === 'R' && c.side === k && c.min <= 45).length, redsTheirs = m.cards.filter(c => c.type === 'R' && c.side !== k && c.min <= 45).length;
        if (redsOurs > redsTheirs){ red1++; if (ht && (ht.plan || ht.formation || ht.changes.length)) red1Answer++; }
        for (const c of ch) if (c.why === 'half-time'){ const offFirst = m.S.first.sides[s].men.find(x => x[0] === c.off); if (offFirst){ if (offFirst[7]) knocks++; else if (offFirst[6]) booked++; else tired++; } } } } } }
  const per = changes/teams;
  console.log(`   ${teams} sides: ${per.toFixed(2)} changes a side a match (injury cover included); ${(100*none/teams).toFixed(1)}% made none; ${(100*afterHour/nonInjury).toFixed(1)}% of the chosen changes after the hour`);
  ok(per >= 0.5 && per <= 2, `changes a side a match in a sensible range (${per.toFixed(2)}; John's reference is one to one and a half, not a quota)`);
  ok(afterHour/nonInjury > 0.5, `most chosen changes come after the hour (${(100*afterHour/nonInjury).toFixed(1)}%)`);
  ok(kept/teams > 0.05 && none/teams > 0.02, `changes are sometimes kept in hand: ${(100*kept/teams).toFixed(1)}% of sides used fewer than two, ${(100*none/teams).toFixed(1)}% none`);
  ok(chase > 0 && chaseOk === chase, `an attacking change planned for when behind is made only when behind, and puts a forward on (${chaseOk} of ${chase})`);
  ok(protect > 0 && protectOk === protect, `a defensive change planned for when ahead is made only when ahead, and puts a defender on (${protectOk} of ${protect})`);
  ok(ftAt2 > 0 && ftAt2Formation/ftAt2 > 0.6 && back2def === 0, `two or more behind at half-time, the shape or the plan goes forward in most matches (${ftAt2Formation} of ${ftAt2}; the rest play on, the change not being worth it by the weighing) and never back (${back2def})`);
  ok(red1 > 0 && red1Answer/red1 > 0.6, `a man down at half-time, the manager reorganises in most matches (${red1Answer} of ${red1}); what it wins back is measured by tools/subs-redcard.js`);
  ok(htForm > 0 && htPlan > 0, `formation changes (${htForm}) and plan changes (${htPlan}) at half-time`);
  ok(knocks + booked + tired > 0, `half-time changes for knocks (${knocks}), bookings (${booked}) and tiredness or tactics (${tired})`); }

S.on = was;
console.log(`\n${checks} checks, ${fails? fails + ' FAILURES' : 'all passed'}`); process.exit(fails? 1 : 0);
