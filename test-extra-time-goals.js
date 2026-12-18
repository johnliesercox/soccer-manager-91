'use strict';
// The extra-time goal correction (CFG.FIXES.ET_GOALS_ONCE; approved by John on 29 November 2026).
//
// The defect: from 1.5.0 a goal scored in extra time of a tie settled in one match (the two domestic cups and a European final) was
// added twice to the scorer's season goals. The correction adds it once. It is A DELIBERATE EXCEPTION to the usual rule that every
// player statistic is identical to the engine before: with it on, that one counter differs, and this suite holds the difference to
// exactly the goals that were being counted twice and to nothing else.
//
//   1. With the correction on, against the engine as it stood before it (legacy/engine.ratings1.js): every match is identical (score,
//      scorers and their minutes, cards, injuries, bans, gate, elevens, plans); every league table, cup draw and cup winner is
//      identical; the whole game is identical week by week apart from players' season goals; and each player's season goals are
//      lower than the old counter by exactly his extra-time goals in single-match ties that season.
//   2. Each goal is credited once, to the player who scored it: a player's season goals are the number of times he appears among the
//      scorers of that season's matches, in every competition. The top scorers list is that count in order.
//   3. That the comparison is honest: it leaves out players' season goals and nothing else.
//   4. One tie at a time: a cup tie played directly, with and without the correction.
//   5. With the correction off, and under both rules switches, the game is byte for byte the engine before.
//   6. Saved games: a game saved by the engine before opens and plays on; what it had already counted is left alone; from the next
//      match every goal counts once. The new record of milestone 3 and the season goals agree from then on. Format 4, both ways.
const fs = require('fs'), path = require('path');
// CHANGED AT Q-b5e (John, 18 December 2026, 11:22): this suite holds the engine to older engines or to references recorded before the
// approved Q-b5e rules, so it runs with those five rules off (tools/rules-qb5d.js), as it already does for earlier approved changes.
// test-qb5e.js part 0 proves that switched off the engine is the Q-b5d engine in every field; the rules are held by test-qb5e.js.
const fresh = f => { delete require.cache[require.resolve(f)]; const X = require('./tools/rules-qb5d.js')(require(f)); if (X.CFG && X.CFG.FIXES && X.CFG.FIXES.FREE_AGENT_COUNTERS !== undefined && !(global.location && global.location.search)) X.CFG.FIXES.FREE_AGENT_COUNTERS = false; if (X.CFG && X.CFG.RECORDS && X.CFG.RECORDS.SETPIECE) X.CFG.RECORDS.SETPIECE.on = false; if (X.CFG && X.CFG.INCIDENTS) X.CFG.INCIDENTS.on = false; return X; };   // the later correction (free agents' counters, 29 November 2026) is switched off throughout: this suite is about the extra-time counter alone, against the stage 1 engine, and test-free-agent-counters.js proves the other
// Milestone 4, stage B1 (4 December 2026) adds one more record that no older engine writes: penalties, direct free kicks and the shoot-out (CFG.RECORDS.SETPIECE). This suite compares the engine with engines from before it, so the engine is loaded with that record switched off. test-setpieces.js proves that switched off the engine is the Milestone 3 engine to the letter, and that switched on it adds that record and changes nothing else. (Stage D, D-a, 9 December 2026, a justified change in the same way: the officials' record, CFG.INCIDENTS, is switched off here too; test-incidents.js and test-subs-off.js prove it changes nothing else.)
const OLD = require('./legacy/engine.ratings1.js');   // the engine exactly as it stood at the stage 1 checkpoint, before the correction
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };
const sig = m => [m.home.id, m.away.id, m.gH, m.gA, m.extra, m.att, m.xgH, m.xgA, m.poss, m.scorers.map(s => s.side + s.p.id + '@' + s.min + (s.et? 'e' : '')).join(','), m.cards.map(c => c.side + c.p.id + c.type + c.min).join(','), m.injuries.map(p => p.id + ':' + p.injury).join(','), m.bans.map(b => b.p.id + ':' + b.n).join(','), m.xiH.map(x => x.p.id + x.slot).join(','), m.xiA.map(x => x.p.id + x.slot).join(','), JSON.stringify([m.tH || null, m.tA || null]), JSON.stringify(m.stats || null)].join('|');
// the whole game as text, leaving out a player's season goals (by name and by place: "goals" on something that is a player) and nothing else
const isPlayer = o => o && o.pos !== undefined && o.skill !== undefined && o.apps !== undefined;
// (The engine before is the stage 1 engine. Stage 2 also added four of the simulation's own figures to a manager's stored match report:
// the two clubs, chances worth and possession. They are no part of this correction, so they are left out of both comparisons, by name
// and by place: on something that is a stored report. test-match-records.js holds them to the match they came from.)
const isReport = o => o && Array.isArray(o.sc) && Array.isArray(o.r) && Array.isArray(o.as);
const added = (k, o) => (k === 'hc' || k === 'ac' || k === 'xg' || k === 'ps') && isReport(o);
const butGoals = s => JSON.stringify(s, function(k, v){ return (k === 'goals' && isPlayer(this)) || added(k, this) || (k === 'form' && this === s)? undefined : k === 'gameId'? 'x' : v; });   // form: each club's latest results, kept since stage 4 for a scout's report (left out by name and by place)
const exact = s => JSON.stringify(s, function(k, v){ return added(k, this) || (k === 'form' && this === s)? undefined : k === 'gameId'? 'x' : v; });
const single = m => !m.euro || m.euro.final;                       // a tie settled in one match: extra time is played inside the match
const etGoals = (rs, id) => rs.reduce((n, m) => n + (single(m)? m.scorers.filter(k => k.et && k.p.id === id).length : 0), 0);
const tables = s => JSON.stringify([s.clubs.map(c => [c.id, c.div, c.st]), s.cups, s.euro, s.cupWinners, s.fixtures && s.week, s.news && s.news.length]);

// ---- 1 and 2. the correction on, against the engine before ----
{
  const E = fresh('./engine.js'); ok(E.CFG.FIXES.ET_GOALS_ONCE === true, 'the correction is on when nothing is chosen');
  let matches = 0, differ = 0, weeks = 0, statesOk = 0, tablesBad = 0, goalsBad = 0, goalsChecked = 0, twice = 0, ties = 0, creditBad = 0, creditChecked = 0, topBad = 0, topChecked = 0, worlds = 0, carriedSeen = 0; const hit = new Set();
  for (const opts of [{ seed: 201, userClub: 20 }, { seed: 202, userClub: 3 }, { seed: 203, userClub: 61 }, { seed: 204, managers: ['Ann', 'Bob', 'Cy'] }]){
    const a = E.newGame(opts), b = OLD.newGame(opts); worlds++; let same = true, allow = {}, count = {}, carried = new Set();
    for (let s = 0; s < 2; s++){ const season = a.season;
      while (a.season === season){ const ra = E.advanceWeek(a), rb = OLD.advanceWeek(b); unsack(a); unsack(b); weeks++;
        for (let i = 0; i < Math.max(ra.length, rb.length); i++){ matches++; if (!ra[i] || !rb[i] || sig(ra[i]) !== sig(rb[i])) differ++; }
        if (tables(a) !== tables(b)) tablesBad++;
        if (butGoals(a) !== butGoals(b)) same = false;
        // The season turned inside this week: both counters start again from nought. One thing in the old game is left exactly as it is
        // and allowed for here: a player without a club when the season turns (a free agent) is not among those whose appearances and
        // goals are set back to nought, so if he signs for a club he carries last season's figures. That is not the extra-time defect
        // and this correction does not touch it (RATINGS-STAGE-2.md, "found and not changed"). Such players are left out of the count.
        if (a.season !== season){ allow = {}; count = {}; carried = new Set(Object.keys(a.players).filter(id => a.players[id].club < 0 && (a.players[id].goals || a.players[id].apps))); carriedSeen += carried.size; }
        else { for (const m of ra){ if (single(m) && m.extra === 'aet') ties++; for (const k of m.scorers){ count[k.p.id] = (count[k.p.id] || 0) + 1; if (k.et && single(m)){ allow[k.p.id] = (allow[k.p.id] || 0) + 1; twice++; hit.add(worlds + ':' + k.p.id); } } } }
        for (const id in a.players){ const p = a.players[id], q = b.players[id]; if (p.club < 0) continue;   // a player who has left the game (retired or released) keeps the figures he left with
          goalsChecked++; if (!q || q.goals - p.goals !== (allow[id] || 0)) goalsBad++; if (carried.has(id)) continue; creditChecked++; if (p.goals !== (count[id] || 0)) creditBad++; }
        // the top scorers list is the true count, in order
        if (a.week % 6 === 0) for (const d of [1, 2, 3, 4]){ const top = E.topScorers(a, d, 10); topChecked++; if (top.some(p => !carried.has(String(p.id)) && p.goals !== (count[p.id] || 0)) || top.some((p, i) => i && top[i - 1].goals < p.goals)) topBad++; } } }
    if (same) statesOk++; }
  ok(differ === 0, `match results, scorers, goalscorers' minutes, cards, injuries, bans, gates, elevens, plans and match statistics: ${differ} of ${matches} matches differ from the engine before the correction`);
  ok(tablesBad === 0, `league tables, cup draws, European draws and cup winners differ in ${tablesBad} of ${weeks} weeks`);
  ok(statesOk === worlds, `the whole game is identical every week, apart from players' season goals, in ${statesOk} of ${worlds} worlds`);
  ok(twice > 40 && ties > 20, `the sample holds ${twice} extra-time goals in ${ties} ties settled in one match (so the correction is exercised)`);
  ok(goalsBad === 0, `only the affected counter changes: a player's season goals are lower than the old counter by exactly his extra-time goals in such ties, and by nothing for everyone else (${goalsChecked - goalsBad} of ${goalsChecked} player-weeks)`);
  ok(creditBad === 0, `each goal is credited once to the player who scored it: season goals equal the number of times he appears among the scorers of that season's matches, in every competition (${creditChecked - creditBad} of ${creditChecked} player-weeks)`);
  ok(topChecked > 100 && topBad === 0, `the top scorers list is that count, in order (${topChecked} lists)`);
  console.log(`(left exactly as it was and allowed for: ${carriedSeen} players without a club when a season turned kept last season's appearances and goals, as they always have)`);
  console.log(`the correction on: ${matches} matches over ${weeks} weeks in ${worlds} worlds identical to the engine before; ${twice} extra-time goals for ${hit.size} players now counted once; nothing else differs`);
}

// ---- 3. the comparison leaves out season goals and nothing else ----
{
  const E = fresh('./engine.js'); const a = E.newGame({ seed: 205, userClub: 20 }), b = OLD.newGame({ seed: 205, userClub: 20 }); let seen = false;
  for (let w = 0; w < 46 && !seen; w++){ const ra = E.advanceWeek(a); OLD.advanceWeek(b); unsack(a); unsack(b); if (w > 8 && Object.keys(a.players).some(id => a.players[id].goals !== b.players[id].goals)) seen = true; }
  ok(seen && butGoals(a) === butGoals(b) && exact(a) !== exact(b), 'once an extra-time goal has been scored the two games differ, and compare as the same without season goals');
  const alter = (what, f, same) => { const c = JSON.parse(JSON.stringify(a)), d = JSON.parse(JSON.stringify(b)); f(c); ok((butGoals(c) === butGoals(d)) === same, what + (same? ' is not noticed (it is the counter)' : ' is noticed')); };
  const some = Object.values(a.players).find(p => p.club === 20 && p.apps > 3);
  alter('a player\'s appearances', c => { c.players[some.id].apps++; }, false);
  alter('a point of skill', c => { c.players[some.id].skill++; }, false);
  alter('a booking', c => { c.players[some.id].yellows++; }, false);
  alter('a goal in a league table', c => { c.clubs[20].st.gf++; }, false);
  alter('a point in a league table', c => { c.clubs[20].st.pts++; }, false);
  alter('a goal in a club\'s all-time scorers', c => { const r = Object.values(c.records).find(x => Object.keys(x.scorers || {}).length); const k = Object.keys(r.scorers)[0]; r.scorers[k].goals++; }, false);
  alter('a goal in the manager\'s own results', c => { const k = Object.keys(c.userResults)[0]; c.userResults[k].gF++; }, false);
  alter('a field called goals on a club', c => { c.clubs[20].goals = 3; }, false);
  alter('a goal in a player\'s record of milestone 3', c => { const p = Object.values(c.players).find(x => x.perf && x.perf[2] > 0); p.perf[2]++; }, false);
  alter('a shot in a stored match report', c => { const r = Object.values(c.reports[0].l)[0]; r.sh[0]++; }, false);
  alter('a field called xg outside a stored report', c => { c.clubs[20].xg = [1, 1]; }, false);
  alter('a different figure in a player\'s season goals', c => { c.players[some.id].goals += 2; }, true);
  console.log('the comparison leaves out players\' season goals and nothing else');
}

// ---- 4. one tie at a time ----
{
  const run = on => { const E = fresh('./engine.js'); E.CFG.FIXES.ET_GOALS_ONCE = on; const st = E.newGame({ seed: 206, userClub: 20 }); E.seedRng(9001); const out = []; let aet = 0, n = 0;
    for (let i = 0; i < 400; i++){ const h = st.clubs[1 + (i*7) % 80], a = st.clubs[1 + (i*11 + 3) % 80]; if (h === a) continue; const before = {}; for (const id in st.players) before[id] = st.players[id].goals;
      const m = E.playMatch(st, h, a, { knockout: true }); n++; if (m.extra === 'aet') aet++;
      const gained = {}; for (const id in st.players) if (st.players[id].goals !== before[id]) gained[id] = st.players[id].goals - before[id];
      const scored = {}, et = {}; for (const k of m.scorers){ scored[k.p.id] = (scored[k.p.id] || 0) + 1; if (k.et) et[k.p.id] = (et[k.p.id] || 0) + 1; }
      out.push({ sig: sig(m), gained, scored, et, extra: m.extra, total: m.gH + m.gA, n: m.scorers.length }); }
    return { out, aet, n }; };
  const on = run(true), off = run(false);
  ok(on.n === off.n && on.out.every((x, i) => x.sig === off.out[i].sig), `${on.n} cup ties played one at a time are the same ties with the correction and without (${on.aet} went to extra time)`);
  ok(on.aet > 25, 'enough of them went to extra time to mean something');
  ok(on.out.every(x => JSON.stringify(x.gained) === JSON.stringify(x.scored)), 'with the correction every scorer gains exactly the goals he scored, extra time included, and nobody else gains any');
  ok(on.out.every(x => x.n === x.total), 'and the scorers listed are the goals in the score');
  ok(off.out.every(x => Object.keys(x.scored).every(id => x.gained[id] === x.scored[id] + (x.et[id] || 0))) && off.out.some(x => Object.keys(x.et).length), 'without it an extra-time goal adds two, as it did before (the defect, reproduced)');
  ok(on.out.filter(x => x.extra && x.extra !== 'aet').every(x => JSON.stringify(x.gained) === JSON.stringify(x.scored)), 'a tie that goes to penalties credits no shoot-out kick to anyone');
  console.log(`one tie at a time: ${on.n} ties, ${on.aet} decided in extra time; each scorer gains exactly his goals`);
}

// ---- 5. switched off, and under the rules switches ----
{
  const E = fresh('./engine.js'); E.CFG.FIXES.ET_GOALS_ONCE = false; let same = 0;
  for (const opts of [{ seed: 201, userClub: 20 }, { seed: 204, managers: ['Ann', 'Bob', 'Cy'] }]){ const a = E.newGame(opts), b = OLD.newGame(opts); let all = true; for (let w = 0; w < 70; w++){ E.advanceWeek(a); OLD.advanceWeek(b); unsack(a); unsack(b); if (exact(a) !== exact(b)) all = false; } if (all) same++; }
  ok(same === 2, `with the correction switched off the whole game is byte for byte the engine before, season goals included, in ${same} of 2 worlds`);
  for (const q of ['?rules=1.8', '?rules=1.7']){ global.location = { search: q }; ok(fresh('./engine.js').CFG.FIXES.ET_GOALS_ONCE === false, `under ${q} the old counter is kept, so the switch still reproduces the older game exactly`); }
  delete global.location; ok(fresh('./engine.js').CFG.FIXES.ET_GOALS_ONCE === true, 'and it is on again when nothing is chosen');
  const src = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8'); const uses = src.split('\n').filter(l => !l.trim().startsWith('//') && /ET_GOALS_ONCE/.test(l));
  ok(uses.length === 4 && uses.filter(l => /s\.p\.goals\+\+/.test(l)).length === 1, `the switch is read in one place, the line that adds a scorer's goal (${uses.length} lines name it: the setting, that line, and the two rules switches)`);
  console.log('switched off, and under both rules switches, the old counter is reproduced exactly');
}

// ---- 6. saved games ----
{
  const E = fresh('./engine.js'); ok(E.SAVE_VERSION === 4 && OLD.SAVE_VERSION === 4, 'saved games stay in format 4');
  // a game from the engine before, saved after it has double-counted at least one goal
  const old = OLD.newGame({ seed: 207, userClub: 20 }); let had = {}, guard = 0;
  while (guard++ < 46){ const rs = OLD.advanceWeek(old); unsack(old); for (const m of rs) for (const k of m.scorers) if (k.et && single(m)) had[k.p.id] = (had[k.p.id] || 0) + 1; if (Object.keys(had).length >= 2 && old.week > 8) break; }
  ok(Object.keys(had).length >= 2, 'the old game has counted some extra-time goals twice before it is saved');
  const text = JSON.stringify(Object.assign({}, old, { lastResults: null, lastWeek: null }));
  const st = E.restore(JSON.parse(text)); const kept = {}; for (const id in st.players) kept[id] = st.players[id].goals;
  ok(Object.keys(st.players).every(id => st.players[id].goals === old.players[id].goals), 'it opens with every counter exactly as it was saved: nothing already counted is rewritten');
  let good = 0, n = 0, etSeen = 0; const season = st.season;
  for (let w = 0; w < 30 && st.season === season; w++){ const before = {}; for (const id in st.players) before[id] = st.players[id].goals; const rs = E.advanceWeek(st); unsack(st); if (st.season !== season) break;
    const scored = {}; for (const m of rs) for (const k of m.scorers){ scored[k.p.id] = (scored[k.p.id] || 0) + 1; if (k.et && single(m)) etSeen++; }
    for (const id in st.players){ if (before[id] === undefined || st.players[id].club < 0) continue; n++; if (st.players[id].goals - before[id] === (scored[id] || 0)) good++; } }
  ok(n > 20000 && good === n, `played on, every goal from the next match counts once (${good} of ${n} player-weeks${etSeen? ', ' + etSeen + ' of them extra-time goals' : ''})`);
  // and the season after, the counter is the true count from nought
  while (st.season === season){ E.advanceWeek(st); unsack(st); } const count = {}; let exactNext = true; const carried6 = new Set(Object.keys(st.players).filter(id => st.players[id].club < 0));
  for (let w = 0; w < 20; w++){ for (const m of E.advanceWeek(st)) for (const k of m.scorers) count[k.p.id] = (count[k.p.id] || 0) + 1; unsack(st); } for (const id in st.players) if (st.players[id].club >= 0 && !carried6.has(id) && st.players[id].goals !== (count[id] || 0)) exactNext = false;
  ok(exactNext, 'and from the next season the counter is exactly the goals scored');
  // back to the engine before, and here again
  const back = OLD.restore(JSON.parse(JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null })))); let played = 0; for (let w = 0; w < 6; w++){ played += OLD.advanceWeek(back).length; unsack(back); }
  const again = E.restore(JSON.parse(JSON.stringify(Object.assign({}, back, { lastResults: null, lastWeek: null })))); E.advanceWeek(again);
  ok(played > 0 && again.week === st.week + 7, 'a save made with the correction opens in the engine before, plays on, and comes back');
  // the record of milestone 3 and the season goals now agree
  const g = E.newGame({ seed: 208, userClub: 20 }); let agree = 0, of = 0, et2 = 0; const s0 = g.season;
  while (g.season === s0){ const rs = E.advanceWeek(g); unsack(g); if (g.season !== s0) break; for (const m of rs) for (const k of m.scorers) if (k.et && single(m)) et2++;
    for (const p of Object.values(g.players)){ const c = g.clubs[p.club]; if (!c || !(c.div >= 1) || !p.perf || p.perf[0] !== s0) continue; of++; if (p.perf[2] === p.goals && p.perf[1] === p.apps) agree++; } }
  ok(of > 30000 && agree === of && et2 > 5, `in a game begun with the correction, a player's season goals and the goals in his milestone 3 record are the same number every week (${agree} of ${of} player-weeks; ${et2} extra-time goals among them)`);
  console.log('saved games: nothing already counted is rewritten; every goal counts once from the next match; the season goals and the new record agree');
}

console.log(`${checks} checks, ${fails} failures`);
console.log(fails? 'EXTRA-TIME GOALS TESTS FAILED' : 'EXTRA-TIME GOALS TESTS OK');
process.exit(fails? 1 : 0);
