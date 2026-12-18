'use strict';
// Milestone 4, stage B1: the record of penalties, direct free kicks and the shoot-out (MATCHDAY-STAGE-B.md; CFG.RECORDS.SETPIECE).
//
// John's conditions of 4 December 2026, each held here:
//   "Existing official results, scorers, goal timings, cards and injuries remain unchanged."
//   "The existing simulation's random-number sequence remains unchanged, with any supplementary events generated
//    deterministically and independently."
//   "Watched and unwatched matches produce identical official records."
//   "Penalty and direct free-kick goals are identified in the match report and do not receive assists."
//   "Missed and saved penalties fit within the recorded player and team shot statistics."
//   "Players cannot participate in events after being dismissed."
//   "The new event records remain consistent with the chronological order of goals, cards and other official incidents."
//   "A defensive foul resulting in a penalty must occur inside the penalty area, while a direct free kick at goal must
//    originate outside it."
//   "Please also preserve the historical rules switches, save compatibility and the integrity of previously completed matches.
//    No retrospective set-piece records should be invented for older saves."
//   The shoot-out: "a convincing and legally valid sequence under the appropriate rules for the game's era", "the correct
//    winning team", and its kicks "must not inflate ordinary match goals, shots, assists or player season-goal totals."
//
// This is the stage that test-presentation-only.js said would change the engine: "a stage that means to change the engine
// (only stage B's record of penalties and free kicks is approved to) replaces the engine check with the whole-game identity
// test, as Milestone 3 did." The Milestone 3 engine is kept, byte for byte, as legacy/engine.milestone3.js, and whole games are
// played on both.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } else if (process.env.VERBOSE) console.log('  ok  ', m); };
// CHANGED AT Q-b5e (John, 18 December 2026, 11:22): this suite holds the engine to older engines or to references recorded before the
// approved Q-b5e rules, so it runs with those five rules off (tools/rules-qb5d.js), as it already does for earlier approved changes.
// test-qb5e.js part 0 proves that switched off the engine is the Q-b5d engine in every field; the rules are held by test-qb5e.js.
const fresh = f => { delete require.cache[require.resolve(f)]; return require('./tools/rules-qb5d.js')(require(f)); };
const E = fresh('./engine.js'), M3 = fresh('./legacy/engine.milestone3.js'), { checkMatch, referee, AREA_DEEP, AREA_HALF } = require('./tools/setpiece-check.js');
const REF = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/milestone-3-fingerprints.json'), 'utf8'));
const md5 = f => crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, f))).digest('hex');
const unsack = st => { if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } };
// (Stage D, D-a, a justified change, MATCHDAY-STAGE-D-A.md: the officials' record of Stage D, os and the first half's inc, is
// left out too. It is made after everything here, from numbers of its own; test-incidents.js and test-subs-off.js hold that)
// (Stage D, D-b, a justified change: D-b's record of appeals, consultations and confrontations, `dr`, is left out wherever D-a's `os` is: the older references have neither)
const without = v => JSON.stringify(v, (k, x) => (k === 'sp' || k === 'pk' || k === 'os' || k === 'inc' || k === 'dr')? undefined : x);     // everything but the new fields
const C = E.CFG.RECORDS.SETPIECE;

// ---- 1. everything that was there is exactly what it was ----
ok(md5('legacy/engine.milestone3.js') === REF.engine && REF.commit === '747543d', 'the engine kept for comparison is, byte for byte, the engine of the approved Milestone 3 checkpoint (747543d)');
{ let weeks = 0, differ = 0, matches = 0, noted = 0, goals = [0, 0], cards = [0, 0], inj = [0, 0], shots = [0, 0], as = [0, 0], rating = [0, 0], motm = 0;
  for (const [seed, club, humans] of [[11, 7, 1], [4242, 20, 1], [90210, 55, 2]]){
    const opts = { seed, userClub: club }; const a = E.newGame(opts), b = M3.newGame(opts); b.gameId = a.gameId;
    for (let w = 0; w < 70; w++){ const ra = E.advanceWeek(a), rb = M3.advanceWeek(b); unsack(a); unsack(b); weeks++;
      if (without([a, ra]) !== JSON.stringify([b, rb])) differ++;
      ra.forEach((m, i) => { const n = rb[i]; matches++; if (m.stats && m.stats.sp && m.stats.sp.length) noted++;
        goals[0] += m.scorers.length; goals[1] += n.scorers.length; cards[0] += m.cards.length; cards[1] += n.cards.length; inj[0] += m.injuries.length; inj[1] += n.injuries.length;
        if (m.stats && n.stats){ shots[0] += m.stats.sh[0] + m.stats.sh[1] + m.stats.so[0] + m.stats.so[1]; shots[1] += n.stats.sh[0] + n.stats.sh[1] + n.stats.so[0] + n.stats.so[1]; as[0] += m.stats.as.filter(Boolean).length; as[1] += n.stats.as.filter(Boolean).length;
          for (const r of m.stats.r) rating[0] += r[2]; for (const r of n.stats.r) rating[1] += r[2]; if (m.stats.motm !== n.stats.motm) motm++; } }); } }
  ok(differ === 0, `whole games on this engine and on the Milestone 3 engine: in ${differ} of ${weeks} weeks does anything but the new record differ (every club, player, result, scorer, minute, card, injury, shot, assist, rating, stored report and the saved game itself)`);
  ok(noted > matches/2, `and the new record is really there: ${noted} of ${matches} matches have a penalty or a direct free kick at goal`);
  ok(goals[0] === goals[1] && cards[0] === cards[1] && inj[0] === inj[1], `goals ${goals[0]} and ${goals[1]}, cards ${cards[0]} and ${cards[1]}, injuries ${inj[0]} and ${inj[1]}: the same`);
  ok(as[0] === as[1] && shots[0] === shots[1] && rating[0] === rating[1] && motm === 0, `MEASURED CHANGE to assists ${as[0] - as[1]} (of ${as[1]}), to shots and shots on target ${shots[0] - shots[1]} (of ${shots[1]}), to the sum of all ratings ${rating[0] - rating[1]} tenths (of ${rating[1]}), to the player of the match ${motm} matches: none`);
  console.log(`1. nothing that was there changes: ${matches} matches over ${weeks} weeks; assists, shots, ratings and players of the match unchanged`); }
// the game's own run of luck: a game played on with the record, and one played on without, draw the same numbers ever after
{ const EA = fresh('./engine.js'), EB = fresh('./engine.js'), M = fresh('./legacy/engine.milestone3.js'); EB.CFG.RECORDS.SETPIECE.on = false; EB.CFG.INCIDENTS.on = false;      // three engines, each with its own run of luck (Stage D: B with the officials' record off too)
  const a = EA.newGame({ seed: 707, userClub: 3 }), b = EB.newGame({ seed: 707, userClub: 3 }), c = M.newGame({ seed: 707, userClub: 3 }); b.gameId = c.gameId = a.gameId;
  for (let w = 0; w < 30; w++){ EA.advanceWeek(a); EB.advanceWeek(b); M.advanceWeek(c); unsack(a); unsack(b); unsack(c); }
  ok(JSON.stringify(b) === JSON.stringify(c) && without(a) === JSON.stringify(b) && JSON.stringify(a) !== JSON.stringify(b), 'switched off, the saved game is the Milestone 3 saved game to the letter; switched on, it differs by the new record alone');
  const ra = EA.advanceWeek(a), rb = EB.advanceWeek(b); unsack(a); unsack(b); ok(without(ra) === JSON.stringify(rb), 'and the weeks that follow are drawn alike: the record takes nothing from the game\'s own run of luck');
  EB.CFG.RECORDS.SETPIECE.on = true; EB.CFG.INCIDENTS.on = true; const rc = EB.advanceWeek(b), rd = EA.advanceWeek(a); ok(without(rc) === without(rd) && JSON.stringify(rc) === JSON.stringify(rd) && rc.every(m => !m.stats || Array.isArray(m.stats.sp)), 'switched on part way through a game, it writes from that week on, the same record a game that always had it writes'); }

// ---- 2. what must never be true of the record, over whole seasons ----
{ const bad = {}; let n = 0, events = 0, pens = 0, penGoals = 0, fk = 0, fkGoals = 0, goals = 0, so = 0, tied = 0, sent = 0, same = 0, et = 0, perPlayer = 0;
  const first = [];
  for (const seed of [81000, 81001, 81002]){ const st = E.newGame({ seed, userClub: 20 }); const season = st.season; let keep = [];
    while (st.season === season){ const rs = E.advanceWeek(st); unsack(st);
      for (const m of rs){ if (!m.stats) continue; n++; goals += m.scorers.length; for (const b of checkMatch(m)) bad[b] = (bad[b] || 0) + 1; if (m.stats.pk) so++; if (m.extra) et++;
        for (const e of m.stats.sp){ events++; if (e[0] === 1){ pens++; if (e[4] === 0) penGoals++; } else { fk++; if (e[4] === 0) fkGoals++; } if (e[9] >= 0) tied++; if (e[9] >= 0 && m.cards[e[9]].type === 'R') sent++; if (e[2] > 90) same++; }
        if (seed === 81000) keep.push(JSON.stringify([m.stats.sp, m.stats.pk || null])); } }
    if (seed === 81000) first.push(keep.join('|')); }
  const kinds = Object.keys(bad); ok(kinds.length === 0, `${n} matches of three seasons: every record passes every check of tools/setpiece-check.js` + (kinds.length? ' BUT ' + kinds.map(k => `${k} (${bad[k]})`).join('; ') : ''));
  ok(pens > 400 && fk > 2000 && so > 20 && tied > 100 && sent > 3 && same > 3, `and the checks had work to do: ${pens} penalties, ${fk} direct free kicks at goal, ${so} shoot-outs, ${tied} fouls tied to a card (${sent} of them dismissals), ${same} in extra time`);
  const pg = 100*penGoals/goals, fg = 100*fkGoals/goals, miss = 100*(pens - penGoals)/pens;
  ok(pg > 6.5 && pg < 9.5, `penalty goals are ${pg.toFixed(1)}% of goals (John's starting point: about 8%)`);
  ok(fg > 2.2 && fg < 3.8, `direct free-kick goals are ${fg.toFixed(1)}% of goals (about 3%)`);
  ok(miss > 15 && miss < 25, `${miss.toFixed(1)}% of penalties are not scored (about 20%)`);
  // the same game again: the same record, to the letter
  { const st = E.newGame({ seed: 81000, userClub: 20 }); const season = st.season, keep = []; while (st.season === season){ const rs = E.advanceWeek(st); unsack(st); for (const m of rs) if (m.stats) keep.push(JSON.stringify([m.stats.sp, m.stats.pk || null])); }
    ok(keep.join('|') === first[0], 'the same game played again writes the same record, event for event and kick for kick'); }
  console.log(`2. the record is sound: ${events} events and ${so} shoot-outs in ${n} matches`); }

// ---- 3. the conditions one by one, on real matches ----
{ const st = E.newGame({ seed: 5150, userClub: 20 }); const all = []; for (let w = 0; w < 46; w++){ const rs = E.advanceWeek(st); unsack(st); for (const m of rs) if (m.stats) all.push(m); }
  const ev = []; for (const m of all) for (const e of E.setPieceRows(m.stats)) ev.push([m, e]);
  const goalsNoted = ev.filter(([m, e]) => e.outcome === 'goal');
  ok(goalsNoted.length > 150 && goalsNoted.every(([m, e]) => m.stats.as[e.goal] === 0), `no penalty or free-kick goal has an assist (${goalsNoted.length} of them)`);
  ok(goalsNoted.every(([m, e]) => m.scorers[e.goal].p.id === e.taker && m.scorers[e.goal].min === e.min), 'each is one of the official goals: its official scorer took it, in its official minute');
  const redMin = m => { const r = {}; for (const c of m.cards) if (c.type === 'R') r[c.p.id] = c.min; return r; };
  ok(ev.every(([m, e]) => { const r = redMin(m); return (r[e.taker] === undefined || r[e.taker] > e.min) && (!e.fouled || r[e.fouled] === undefined || r[e.fouled] > e.min) && (r[e.fouler] === undefined || r[e.fouler] > e.min || (e.card >= 0 && m.cards[e.card].p.id === e.fouler && r[e.fouler] >= e.min - 1)); }), 'nobody takes, wins or gives away a penalty or a free kick after he has been sent off (a player sent off for the foul itself gave it away as he went)');
  ok(ev.filter(([m, e]) => e.kind === 'pen').every(([m, e]) => e.x > 0 && e.x <= AREA_DEEP && Math.abs(e.y) <= AREA_HALF), 'every penalty\'s foul is inside the penalty area');
  ok(ev.filter(([m, e]) => e.kind === 'fk').every(([m, e]) => !(e.x <= AREA_DEEP && Math.abs(e.y) <= AREA_HALF) && Math.hypot(e.x, e.y) >= 17 && Math.hypot(e.x, e.y) <= 34), 'every direct free kick at goal is from outside it, within shooting distance');
  // inside the shots: a player's saved ones within his shots on target that were not goals, his others within his shots off target
  { let worst = 0, n = 0; for (const m of all){ const rows = {}; m.stats.r.forEach(r => rows[r[0]] = r); const g = {}; for (const k of m.scorers) g[k.p.id] = (g[k.p.id] || 0) + 1; const sv = {}, of = {};
      for (const e of E.setPieceRows(m.stats)) if (e.outcome !== 'goal'){ n++; if (e.outcome === 'saved') sv[e.taker] = (sv[e.taker] || 0) + 1; else of[e.taker] = (of[e.taker] || 0) + 1; }
      for (const id in sv) worst = Math.max(worst, sv[id] - (rows[id][4] - (g[id] || 0))); for (const id in of) worst = Math.max(worst, of[id] - (rows[id][3] - rows[id][4])); }
    ok(n > 1000 && worst <= 0, `the ${n} that were not scored are all among their takers' recorded shots: saved ones among his shots on target that were not goals, the rest among his shots off target`); }
  // a viewer that showed every one of them, and every goal, would show no more shots than the record has
  ok(all.every(m => [0, 1].every(s => { const g = s? m.gA : m.gH, mine = m.stats.sp.filter(e => e[1] === s && e[4] !== 0); return g + mine.length <= m.stats.sh[s] && g + mine.filter(e => e[4] === 1).length <= m.stats.so[s]; })), 'showing every goal and every one of these would never show more shots, or more shots on target, than a side is recorded with');
  // in order, and apart
  ok(all.every(m => m.stats.sp.every((e, i, a) => i === 0 || e[2] - a[i-1][2] >= 2)), 'the events are in the order of their minutes and no two are within a minute of each other');
  ok(all.every(m => m.stats.sp.every(e => e[4] === 0 || !m.scorers.some(k => k.min === e[2]))), 'one that was not scored never shares a minute with a goal');
  ok(all.every(m => m.stats.sp.every(e => !m.cards.some((c, j) => c.min === e[2] && j !== e[9]))), 'and none shares a minute with a card that is not the card for its own foul');
  // not every booking leads to one
  { const cards = all.reduce((a, m) => a + m.cards.length, 0), tied = ev.filter(([m, e]) => e.card >= 0).length; ok(tied > 30 && tied < 0.3*cards, `most bookings lead to neither: ${tied} of ${cards} cards are tied to a penalty or a free kick at goal`); }
  // watched or not: the record is written when the week is settled, and showing a match changes nothing
  { globalThis.Engine = E; for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene']) require('./src/matchday/' + f + '.js'); const MD = globalThis.Matchday;
    const st2 = E.newGame({ seed: 5150, userClub: 20 }); let same = true, shown = 0, i = 0;
    for (let w = 0; w < 12; w++){ const rs = E.advanceWeek(st2); unsack(st2); for (const m of rs){ if (!m.stats){ continue; } const before = JSON.stringify(m.stats); const p = MD.capture(st2, m, st2.lastWeekInfo); MD.withTimeline(p); shown++; if (JSON.stringify(m.stats) !== before || before !== JSON.stringify(all[i].stats)) same = false; i++; } }
    ok(shown > 300 && same, `watched and unwatched: ${shown} matches were put through the match viewer and their records are, to the letter, those of the same matches never shown`); }
  console.log(`3. the conditions hold on ${all.length} real matches (${ev.length} events)`); }

// ---- 4. the shoot-out ----
{ // the checker's own referee knows the laws of 1991
  const el = [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31]], K = (...a) => a.map((v, i) => [i % 2, el[i % 2][Math.floor(i/2) % 11], v]);
  ok(referee(K(0, 0, 0, 0, 0, 0, 0, 1, 0), 0, el).ok === true && referee(K(0, 0, 0, 0, 0, 0, 0, 1, 0), 0, el).winner === 0, 'a referee of its own: 5-3 after nine kicks is over, the tenth not needed');
  ok(referee(K(0, 0, 0, 0, 0, 0, 0, 1, 0, 0), 0, el).ok === false, 'a kick after it is decided is not allowed');
  ok(referee(K(0, 0, 0, 0, 0, 0, 0, 0), 0, el).ok === false, 'stopping while it is still level is not allowed');
  ok(referee(K(0, 1, 0, 1, 0, 1), 0, el).ok === true && referee(K(0, 1, 0, 1, 0, 1), 0, el).score.join('-') === '3-0', 'three up with two left each cannot be caught: over after six');
  ok(referee(K(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0), 0, el).winner === 1 && referee(K(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1), 0, el).winner === 0, 'level after five each: one kick each until one scores and the other does not');
  ok(referee([[0, 1, 0], [1, 21, 0], [0, 1, 0]], 0, el).ok === false && referee([[0, 1, 0], [0, 2, 0]], 0, el).ok === false && referee([[0, 99, 0]], 0, el).ok === false, 'a second kick before all have kicked, two kicks running by one side, and a kick by a man not on the pitch are all refused');
  // the real ones
  const st = E.newGame({ seed: 9090, userClub: 20 }); const outs = []; let seasonGoals = true;
  for (let w = 0; w < 138 && outs.length < 60; w++){ const rs = E.advanceWeek(st); unsack(st); for (const m of rs) if (m.stats && m.stats.pk) outs.push(m); }
  ok(outs.length >= 30, `${outs.length} ties settled on penalties were played`);
  ok(outs.every(m => { const P = m.stats.pk; return (P.s[0] > P.s[1]? 'pens-H' : 'pens-A') === m.extra && P.s[0] !== P.s[1]; }), 'every shoot-out is won by the side the game itself said won: the winner is never changed');
  ok(outs.every(m => { const red = new Set(m.cards.filter(c => c.type === 'R').map(c => c.p.id)), el = [m.xiH, m.xiA].map(l => l.filter(x => !red.has(x.p.id)).map(x => x.p.id)); const R = referee(m.stats.pk.k, m.stats.pk.f, el); return R.ok && R.score[0] === m.stats.pk.s[0] && R.score[1] === m.stats.pk.s[1]; }), 'and every one is legal by the laws of 1991: in turn, five each, stopped as soon as it is decided, then one kick each; only men on the pitch at the end; nobody twice before all of his side');
  ok(outs.every(m => (m.agg? m.agg.a === m.agg.b : m.gH === m.gA) && m.scorers.length === m.gH + m.gA && m.stats.sh[0] >= m.gH && m.stats.sh[1] >= m.gA && m.stats.as.length === m.scorers.length), 'its kicks are no goals of the match: the tie stays level, and the scorers, shots and assists are those of the match played');
  ok(outs.some(m => m.stats.pk.k.length > 10) && outs.some(m => m.stats.pk.k.length < 10) && outs.some(m => m.stats.pk.f === 0) && outs.some(m => m.stats.pk.f === 1), 'some are decided early, some go to sudden death, and either side may kick first');
  { const withRed = outs.filter(m => m.cards.some(c => c.type === 'R')); ok(withRed.every(m => { const red = new Set(m.cards.filter(c => c.type === 'R').map(c => c.p.id)); return m.stats.pk.k.every(k => !red.has(k[1])); }), `a player sent off takes no kick (${withRed.length} shoot-outs after a dismissal)`); }
  { const P = E.shootOutRows(outs[0].stats); ok(P && P.kicks.length === outs[0].stats.pk.k.length && (P.first === 'H' || P.first === 'A') && P.kicks.every(k => ['goal', 'saved', 'woodwork', 'wide'].includes(k.outcome)), 'shootOutRows() reads it back with names on'); }
  // a player's season goals are the game's own count: the same on the Milestone 3 engine (so no shoot-out kick, and no free kick, is in them)
  { const a = E.newGame({ seed: 9090, userClub: 20 }), b = M3.newGame({ seed: 9090, userClub: 20 }); for (let w = 0; w < 44; w++){ E.advanceWeek(a); M3.advanceWeek(b); unsack(a); unsack(b); }
    ok(Object.keys(a.players).every(id => a.players[id].goals === b.players[id].goals && JSON.stringify(a.players[id].perf) === JSON.stringify(b.players[id].perf)), 'every player\'s season goals, shots, assists and ratings are what they are without the record: shoot-out kicks are in none of them'); }
  console.log(`4. the shoot-out: ${outs.length} of them, all won by the official winner and legal by the laws of 1991`); }

// ---- 5. saved games: an older save, the rules switches, and what the report keeps ----
{ // a game saved by the Milestone 3 engine, carried on by this one
  const old = M3.newGame({ seed: 3131, userClub: 20 }); for (let w = 0; w < 12; w++){ M3.advanceWeek(old); unsack(old); }
  const text = JSON.stringify(old), st = JSON.parse(text); E.migrate(st);
  const before = JSON.stringify(st.reports), last = JSON.stringify(st.lastResults);
  ok(E.SAVE_VERSION === 4 && M3.SAVE_VERSION === 4, 'the save format is still 4');
  ok(!/"sp":|"pk":/.test(text) && Object.values(st.reports[0].l).every(R => E.setPieceRows(R) === null && E.shootOutRows(R) === null), 'an older save has no such record, and none is made up for it: its stored reports read as having none (not as having an empty one)');
  const cont = JSON.parse(text); M3.migrate(cont); M3.seedRng(60606); E.seedRng(60606); M3.advanceWeek(cont); const rs = E.advanceWeek(st); unsack(st); unsack(cont);   // a loaded game takes up a new run of luck: both are given the same one
  ok(without(st) === JSON.stringify(cont), 'carried on by this engine, the older save plays exactly as it would have on the engine that made it (given the same run of luck)');
  const olderWeeks = Object.keys(JSON.parse(before)[0].l); ok(olderWeeks.every(w => JSON.stringify(st.reports[0].l[w]) === JSON.stringify(JSON.parse(before)[0].l[w])), `its ${olderWeeks.length} earlier match reports are untouched, letter for letter`);
  const mine = Object.keys(st.reports[0].l).filter(w => !olderWeeks.includes(w)); ok(mine.length === 1 && Array.isArray(st.reports[0].l[mine[0]].sp), 'and the first match played after it has its record');
  // through a save and back
  const back = JSON.parse(JSON.stringify(st)); ok(JSON.stringify(E.setPieceRows(back.reports[0].l[mine[0]])) === JSON.stringify(E.setPieceRows(st.reports[0].l[mine[0]])), 'the record survives a save and a load unchanged');
  // the report says which goals were penalties and which free kicks
  const g = E.newGame({ seed: 3131, userClub: 20 }); let found = null; for (let w = 0; w < 40 && !found; w++){ E.advanceWeek(g); unsack(g); const R = E.matchReport(g, g.week - 1, false) || E.matchReport(g, g.week, false); if (R && R.sp && R.sp.some(e => e[4] === 0)) found = R; }
  ok(found && E.setPieceRows(found).filter(e => e.outcome === 'goal').every(e => found.sc[e.goal] && found.sc[e.goal][1] === e.taker && found.sc[e.goal][2] === e.min && found.as[e.goal] === 0), 'a manager\'s stored report names the goal each one was, by its place among the scorers');
  ok(E.setPieceRows(found).every(e => e.card < 0 || (found.cd[e.card] && found.cd[e.card][1] === e.fouler)), 'and the card for a foul, by its place among the cards');
  // the size of a saved game
  { const a = E.newGame({ seed: 77, userClub: 20 }), b = M3.newGame({ seed: 77, userClub: 20 }); for (let w = 0; w < 40; w++){ E.advanceWeek(a); M3.advanceWeek(b); unsack(a); unsack(b); }
    const pack = s => zlib.gzipSync(JSON.stringify(s)).length, sa = pack(a), sb = pack(b); ok(sa - sb < 6000 && (sa - sb)/sb < 0.04, `late in a first season a saved game is ${Math.round(sa/1024)} K packed with the record and ${Math.round(sb/1024)} K without: ${(sa - sb)} bytes more (${(100*(sa - sb)/sb).toFixed(1)}%)`); }
  console.log('5. older saves are carried on untouched; nothing is made up for a match already played'); }
// the historical rules switches: under the rules of 1.7 and of 1.8 the record is off altogether, as it was
{ const html = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8');
  ok(/rules=1\\\.7[^\n]*CFG\.RECORDS\.on = false/.test(html) && /rules=1\\\.8[^\n]*CFG\.RECORDS\.on = false/.test(html), 'the rules switches of 1.7 and 1.8 still switch the whole record off');
  const X = fresh('./engine.js'); X.CFG.RECORDS.on = false; const st = X.newGame({ seed: 12, userClub: 20 }); let any = false; for (let w = 0; w < 6; w++){ const rs = X.advanceWeek(st); for (const m of rs) if (m.stats) any = true; }
  ok(!any && !st.reports, 'and with the record off nothing of it is written: no statistics, no penalties, no free kicks, no shoot-out'); }
// the settings are the provisional ones John set, and are named as such
ok(C.on === true && C.MISS === 0.20 && Math.abs(C.PEN_GOALS - 0.08) < 0.01, 'the figures are the provisional starting points of 4 December 2026 (about 8 in 100, about 3 in 100, about 1 in 5)');

console.log(`\n${checks} checks, ${fails} failures`); console.log(fails? 'SET-PIECE RECORD TESTS FAILED' : 'ALL SET-PIECE RECORD TESTS PASSED'); process.exit(fails? 1 : 0);
