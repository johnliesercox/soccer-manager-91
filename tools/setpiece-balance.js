#!/usr/bin/env node
'use strict';
// The measuring bench for penalties, direct free kicks and the shoot-out (milestone 4, stage B1; MATCHDAY-STAGE-B.md).
// It plays whole seasons through the engine and reads the record the engine writes. It changes nothing in the game.
//
//   node tools/setpiece-balance.js                      6 worlds of 2 seasons (about a minute)
//   node tools/setpiece-balance.js --worlds 20 --seasons 3
//   node tools/setpiece-balance.js --era                the same, with the alternative "as the early 1990s counted them" figures
//   node tools/setpiece-balance.js --examples           also print the record of some real matches
//   node tools/setpiece-balance.js --identity           also play the same games on the Milestone 3 engine and compare everything else
//
// What is measured against what. The figures John set as starting points on 4 December 2026 are: about 8 goals in 100 from
// penalties, about 3 in 100 from direct free kicks, about 1 penalty in 5 not scored. The published benchmarks (read 4 December
// 2026) are the Premier League's own counts:
//   penalties, 1992/93 to 1998/99, the seven seasons nearest the game's 1991 (premierleague.com, "Penalties in Premier League"):
//     581 taken, 431 scored (74%), 99 saved (17%), 51 missed (9%), in 2,906 matches: one in five matches, 0.20 a match;
//   penalties since: 0.24 a match on average since 2000 and 0.28 in 2023/24; penalty goals 7.7% of all goals in 2023/24 and
//     never fewer than 4.8% (2001/02); between 66% and 90% scored in a season (The Analyst, Opta, May and June 2024);
//   direct free kicks: 39 goals in 2013/14, 3.7% of all goals; 32 a season on average 2007 to 2014; of shots from direct free
//     kicks, between 3.6% and 6.8% scored in the seasons 2018/19 to 2021/22 (337 to 380 shots a season, a little under one a
//     match) and 4.8% in 2008/09, when there were more than twice as many (premierleague.com, Adrian Clarke, 2018 and 2024);
//   the First Division of 1990/91 itself: 1,049 goals in 380 matches, 2.76 a match (the season's own table).
// No count of penalties or free kicks for 1990/91 itself was found. Where a line is a round figure from general knowledge of
// the game it says "about". A line marked MISSED is outside its range; nothing is "approved" by this tool, it only measures.
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js')), { checkMatch } = require(path.join(__dirname, 'setpiece-check.js'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--')? process.argv[i + 1] : true); };
const WORLDS = +arg('worlds', 6), SEASONS = +arg('seasons', 2), U = 20, SEED = +arg('seed', 81000), ERA = !!arg('era', false);
const C = E.CFG.RECORDS.SETPIECE;
if (ERA){ C.PEN = 0.139; C.PEN_GOALS = 0.063; C.MISS = 0.26; C.PEN_OUT = [0.66, 0.08, 0.26]; }   // the alternative: about 6 goals in 100 from penalties and about 1 penalty in 4 not scored, as the Premier League's first seasons counted them
const f = (x, n = 1) => x === x? x.toFixed(n) : 'n/a', pc = (a, b, n = 1) => b? (100*a/b).toFixed(n) + '%' : 'n/a';
let missed = 0; const hold = (name, v, lo, hi, n = 1, unit = '') => { const ok = v >= lo && v <= hi; if (!ok) missed++; console.log(`   ${ok? 'ok    ' : 'MISSED'} ${name}: ${f(v, n)}${unit}  (range ${lo} to ${hi}${unit})`); };
const say = (name, v) => console.log(`          ${name}: ${v}`);

const T = { matches: 0, goals: 0, pen: [0, 0, 0, 0], fk: [0, 0, 0, 0, 0], cards: 0, cardTied: 0, penCard: [0, 0], fkCard: [0, 0], why: { pen: [0, 0, 0], fk: [0, 0, 0] }, perMatchPens: {}, perMatchFk: {}, perMatchAll: {}, bothPens: 0, penMatches: 0, fkMatches: 0, fkGoalMatches: 0, anyMatches: 0,
  byDiv: {}, byComp: {}, penBy: {}, fkBy: {}, penFoul: {}, aim: {}, shots: [0, 0], sav: [0, 0], penMin: [0, 0, 0, 0, 0, 0], late: 0,
  so: { n: 0, kicks: 0, scored: 0, scores: {}, len: {}, sudden: 0, first: 0, out: [0, 0, 0, 0], longest: 0, short: 0, keeper: 0 }, etMatches: 0 };
const bad = {}, seasonsLog = [], takers = [], user = []; let examples = [];
const slotOf = (m, id) => { const x = [...m.xiH, ...m.xiA].find(x => x.p.id === id); return x? x.slot : '?'; };
const WANT = [ ['a penalty scored, with a booking for the foul', m => m.stats.sp.some(e => e[0] === 1 && e[4] === 0 && e[9] >= 0)], ['a penalty saved', m => m.stats.sp.some(e => e[0] === 1 && e[4] === 1)], ['a direct free kick scored', m => m.stats.sp.some(e => e[0] === 2 && e[4] === 0)], ['a match with two penalties', m => m.stats.sp.filter(e => e[0] === 1).length >= 2], ['a shoot-out', m => !!m.stats.pk], ['a shoot-out that went to sudden death', m => m.stats.pk && m.stats.pk.k.length > 10] ];
const t0 = Date.now();
for (let w0 = 0; w0 < WORLDS; w0++){ const st = E.newGame({ seed: SEED + w0, userClub: U });
  for (let s = 0; s < SEASONS; s++){ const season = st.season, pg = {}, club = {}, mine = { matches: 0, pens: 0, penGoals: 0, penMiss: 0, fk: 0, fkGoals: 0, so: 0, none: 0, any: 0 };
    while (st.season === season){ const rs = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
      for (const m of rs){ const S = m.stats; if (!S){ bad['a match without a record'] = (bad['a match without a record'] || 0) + 1; continue; }
        for (const b of checkMatch(m)) bad[b] = (bad[b] || 0) + 1;
        T.matches++; T.goals += m.scorers.length; T.cards += m.cards.length; if (m.extra) T.etMatches++;
        const comp = m.euro? 'Europe' : m.cupKey? 'the cups' : 'the league', div = !m.euro && !m.cupKey? 'Division ' + m.home.div : null;
        for (const key of [comp, div]) if (key){ const B = (key === comp? T.byComp : T.byDiv); const b = B[key] || (B[key] = { matches: 0, goals: 0, pens: 0, penGoals: 0, fk: 0, fkGoals: 0 }); b.matches++; b.goals += m.scorers.length; for (const e of S.sp){ if (e[0] === 1){ b.pens++; if (e[4] === 0) b.penGoals++; } else { b.fk++; if (e[4] === 0) b.fkGoals++; } } }
        let np = 0, nf = 0, sides = new Set(), fkGoal = false; const isMine = m.home.id === U || m.away.id === U; if (isMine) mine.matches++;
        for (const e of S.sp){ const [kind, side, min, taker, o, goal, why, fouled, fouler, card] = e;
          if (kind === 1){ np++; sides.add(side); T.pen[o]++; T.why.pen[why]++; T.penFoul[slotOf(m, fouler)] = (T.penFoul[slotOf(m, fouler)] || 0) + 1; T.penMin[Math.min(5, Math.floor((min - 1)/15))]++; if (min >= 80 && min <= 90) T.late++;
            if (card >= 0){ T.penCard[m.cards[card].type === 'R'? 1 : 0]++; T.cardTied++; }
            if (o === 0){ pg[taker] = (pg[taker] || 0) + 1; const c = (side? m.away : m.home).id; (club[c] || (club[c] = {}))[taker] = ((club[c] || {})[taker] || 0) + 1; T.penBy[slotOf(m, taker)] = (T.penBy[slotOf(m, taker)] || 0) + 1; }
            if (isMine){ mine.pens++; if (o === 0) mine.penGoals++; else mine.penMiss++; } }
          else { nf++; T.fk[o]++; T.why.fk[why]++; if (o === 0){ fkGoal = true; T.fkBy[slotOf(m, taker)] = (T.fkBy[slotOf(m, taker)] || 0) + 1; } if (card >= 0){ T.fkCard[m.cards[card].type === 'R'? 1 : 0]++; T.cardTied++; } if (isMine){ mine.fk++; if (o === 0) mine.fkGoals++; } } }
        T.perMatchPens[np] = (T.perMatchPens[np] || 0) + 1; T.perMatchFk[nf] = (T.perMatchFk[nf] || 0) + 1; T.perMatchAll[Math.min(6, np + nf)] = (T.perMatchAll[Math.min(6, np + nf)] || 0) + 1;
        if (np) T.penMatches++; if (sides.size === 2) T.bothPens++; if (nf) T.fkMatches++; if (fkGoal) T.fkGoalMatches++; if (np + nf) T.anyMatches++; if (isMine){ if (np + nf) mine.any++; else mine.none++; }
        T.shots[0] += S.sh[0] + S.sh[1]; T.shots[1] += S.so[0] + S.so[1];
        if (S.pk){ const P = S.pk, so = T.so; so.n++; so.kicks += P.k.length; so.scored += P.k.filter(k => k[2] === 0).length; for (const k of P.k){ so.out[k[2]]++; if (slotOf(m, k[1]) === 'GK') so.keeper++; }
          const hi = Math.max(P.s[0], P.s[1]), lo = Math.min(P.s[0], P.s[1]), key = hi + '-' + lo; so.scores[key] = (so.scores[key] || 0) + 1; const len = P.k.length; so.len[len] = (so.len[len] || 0) + 1; if (len > 10) so.sudden++; if (len < 10) so.short++; if (len > so.longest) so.longest = len;
          if ((P.s[0] > P.s[1]? 0 : 1) === P.f) so.first++; if (isMine) mine.so++; }
        if (arg('examples', false) && w0 === 0) for (const [label, test] of WANT) if (!examples.some(x => x[0] === label) && test(m)) examples.push([label, m, st.players]);
      } }
    seasonsLog.push(pg); user.push(mine);
    for (const c in club){ const v = Object.values(club[c]).sort((a, b) => b - a), tot = v.reduce((a, b) => a + b, 0); if (tot >= 3) takers.push(v[0]/tot); } } }
const secs = (Date.now() - t0)/1000, M = T.matches, G = T.goals;
const pens = T.pen.reduce((a, b) => a + b, 0), penNot = pens - T.pen[0], fks = T.fk.reduce((a, b) => a + b, 0), fkNot = fks - T.fk[0];
const dist = (o, n) => Object.keys(o).map(Number).sort((a, b) => a - b).map(k => `${k}${n && k === n? ' or more' : ''}: ${pc(o[k], M)}`).join(', ');

console.log(`PENALTIES, DIRECT FREE KICKS AND THE SHOOT-OUT: ${WORLDS} worlds of ${SEASONS} seasons, ${M} matches, ${G} goals (${f(G/M, 2)} a match; the First Division of 1990/91 had 2.76), ${secs.toFixed(0)}s`);
console.log(ERA? '(the alternative figures: about 6 goals in 100 from penalties, about 1 penalty in 4 not scored)' : '(the provisional figures of 4 December 2026: about 8 goals in 100 from penalties, about 3 in 100 from direct free kicks, about 1 penalty in 5 not scored)');
console.log('\n1. What must never happen');
const kinds = Object.keys(bad); if (!kinds.length) console.log(`   ok     nothing: every record in ${M} matches passes every check in tools/setpiece-check.js`); else for (const k of kinds){ missed++; console.log(`   MISSED ${k}: ${bad[k]} times`); }

console.log('\n2. Penalties');
if (ERA){ hold('goals that were penalties', 100*T.pen[0]/G, 4.8, 7.0, 1, '%'); hold('penalties not scored', 100*penNot/pens, 22, 30, 1, '%'); hold('penalties a match', pens/M, 0.17, 0.25, 2); }
else { hold('goals that were penalties (John: about 8%; the Premier League 4.8% to 7.7%, most in the newest seasons)', 100*T.pen[0]/G, 7.0, 9.0, 1, '%'); hold('penalties not scored (John: about 20%; the Premier League 26% in 1992 to 1999, 10% to 34% in a season)', 100*penNot/pens, 17, 23, 1, '%'); hold('penalties a match (the Premier League 0.20 in 1992 to 1999, 0.24 since 2000, 0.28 in 2023/24)', pens/M, 0.20, 0.33, 2); }
say('so one penalty every', f(M/pens, 1) + ' matches; one scored every ' + f(M/T.pen[0], 1) + '; one not scored every ' + f(M/penNot, 0));
say('of those not scored', `saved ${pc(T.pen[1], penNot, 0)}, off the post or bar ${pc(T.pen[2], penNot, 0)}, wide or over ${pc(T.pen[3], penNot, 0)}  (the Premier League 1992 to 1999: saved 66%, missed 34%)`);
say('of all penalties', `scored ${pc(T.pen[0], pens)}, saved ${pc(T.pen[1], pens)}, the woodwork ${pc(T.pen[2], pens)}, wide or over ${pc(T.pen[3], pens)}`);
say('matches with a penalty', `${pc(T.penMatches, M)} (one in ${f(M/T.penMatches, 1)}); with two or more ${pc(M - (T.perMatchPens[0] || 0) - (T.perMatchPens[1] || 0), M, 2)} (one in ${f(M/Math.max(1, M - (T.perMatchPens[0] || 0) - (T.perMatchPens[1] || 0)), 0)}); with three or more ${pc(Object.keys(T.perMatchPens).filter(k => +k >= 3).reduce((a, k) => a + T.perMatchPens[k], 0), M, 2)}; the most in one match ${Math.max(...Object.keys(T.perMatchPens).map(Number))}`);
say('matches in which both sides had one', pc(T.bothPens, M, 2));
say('given for', `a foul ${pc(T.why.pen[0], pens, 0)}, handball ${pc(T.why.pen[1], pens, 0)}, the goalkeeper bringing a man down ${pc(T.why.pen[2], pens, 0)}  (handball was about one in seven before the newest handball laws)`);
say('given away by', ['DEF', 'MID', 'GK', 'FWD'].map(k => `${k} ${pc(T.penFoul[k] || 0, pens, 0)}`).join(', '));
say('with a card for the foul', `${pc(T.penCard[0] + T.penCard[1], pens, 0)} (a booking ${pc(T.penCard[0], pens, 0)}, a dismissal ${pc(T.penCard[1], pens, 0)})`);
say('scored by', ['FWD', 'MID', 'DEF', 'GK'].map(k => `${k} ${pc(T.penBy[k] || 0, T.pen[0], 0)}`).join(', '));
say('a club\'s leading penalty scorer took', `${f(100*takers.reduce((a, b) => a + b, 0)/Math.max(1, takers.length), 0)}% of its penalty goals in a season, on average (clubs with three or more)`);
{ const tops = seasonsLog.map(pg => Math.max(0, ...Object.values(pg))); say('the most penalty goals by one player in a season', `${f(tops.reduce((a, b) => a + b, 0)/tops.length, 1)} on average across the whole game, ${Math.max(...tops)} at most`); }
say('by quarter of an hour', T.penMin.slice(0, 6).map((v, i) => `${i < 5? (15*i + 1) + ' to ' + (15*i + 15) : (T.penMin[5]? '76 on' : '')}: ${pc(v, pens, 0)}`).join(', ') + `; in the last ten minutes of the ninety ${pc(T.late, pens, 0)}`);

console.log('\n3. Direct free kicks at goal');
hold('goals that were direct free kicks (John: about 3%; the Premier League 3.7% in 2013/14, fewer since)', 100*T.fk[0]/G, 2.4, 3.8, 1, '%');
hold('direct free kicks at goal a match, scored or not (the Premier League a little under 1 now, about 2 in 2008/09)', fks/M, 0.9, 2.0, 2);
hold('of them, scored (the Premier League 3.6% to 6.8%)', 100*T.fk[0]/fks, 3.6, 7.5, 1, '%');
say('so a direct free kick scored every', f(M/T.fk[0], 1) + ' matches; one not scored ' + f(fkNot/M, 2) + ' times a match');
say('of all of them', `scored ${pc(T.fk[0], fks)}, saved ${pc(T.fk[1], fks)}, the woodwork ${pc(T.fk[2], fks)}, wide or over ${pc(T.fk[3], fks)}, into the wall ${pc(T.fk[4], fks)}  (about a third into the wall, a third off target and a quarter saved)`);
say('matches with at least one', `${pc(T.fkMatches, M)}; with a free-kick goal ${pc(T.fkGoalMatches, M)} (one in ${f(M/T.fkGoalMatches, 0)})`);
say('how many in a match', dist(T.perMatchFk));
say('given for', `a foul ${pc(T.why.fk[0], fks, 0)}, handball ${pc(T.why.fk[1], fks, 0)}`);
say('with a card for the foul', `${pc(T.fkCard[0] + T.fkCard[1], fks, 0)} (a booking ${pc(T.fkCard[0], fks, 0)}, a dismissal ${pc(T.fkCard[1], fks, 0)})`);
say('scored by', ['MID', 'FWD', 'DEF', 'GK'].map(k => `${k} ${pc(T.fkBy[k] || 0, T.fk[0], 0)}`).join(', '));

console.log('\n4. All of them together');
say('penalties and free kicks at goal in a match', dist(T.perMatchAll, 6));
say('matches with none at all', pc(M - T.anyMatches, M));
say('of the match\'s cards, tied to one of them', `${pc(T.cardTied, T.cards)} (so ${pc(T.cards - T.cardTied, T.cards, 0)} of bookings and dismissals lead to neither)`);
say('of all shots, penalties and free kicks at goal', pc(pens + fks, T.shots[0]));
for (const B of [T.byDiv, T.byComp]) for (const k of Object.keys(B).sort()){ const b = B[k]; say(k, `${b.matches} matches: penalty goals ${pc(b.penGoals, b.goals)} of goals, a penalty every ${f(b.matches/Math.max(1, b.pens), 1)} matches; free-kick goals ${pc(b.fkGoals, b.goals)}, ${f(b.fk/b.matches, 2)} free kicks at goal a match`); }

console.log('\n5. What one manager sees in a season (the club managed in these games; its own matches only)');
{ const n = user.length, av = k => user.reduce((a, u) => a + u[k], 0)/n, lo = k => Math.min(...user.map(u => u[k])), hi = k => Math.max(...user.map(u => u[k]));
  for (const [k, label] of [['matches', 'matches'], ['pens', 'penalties (either side)'], ['penGoals', 'penalties scored'], ['penMiss', 'penalties not scored'], ['fk', 'direct free kicks at goal'], ['fkGoals', 'direct free kicks scored'], ['none', 'matches with neither'], ['so', 'shoot-outs']]) say(label, `${f(av(k), 1)} a season on average (from ${lo(k)} to ${hi(k)} in ${n} seasons)`); }

console.log('\n6. The shoot-out');
{ const so = T.so; if (!so.n) console.log('          none in this run'); else {
  say('ties settled on penalties', `${so.n} in ${M} matches (${pc(so.n, M, 2)}); ${pc(so.n, T.etMatches, 0)} of the matches that went beyond ninety minutes`);
  hold('kicks scored (about three in four in shoot-outs)', 100*so.scored/so.kicks, 70, 80, 1, '%');
  say('of the kicks', `scored ${pc(so.out[0], so.kicks)}, saved ${pc(so.out[1], so.kicks)}, the woodwork ${pc(so.out[2], so.kicks)}, wide or over ${pc(so.out[3], so.kicks)}; taken by a goalkeeper ${pc(so.keeper, so.kicks, 1)}`);
  say('kicks in a shoot-out', `${f(so.kicks/so.n, 1)} on average, ${so.longest} at most; decided before ten kicks ${pc(so.short, so.n, 0)}; in ten exactly ${pc(so.len[10] || 0, so.n, 0)}; went to sudden death ${pc(so.sudden, so.n, 0)}`);
  say('won by the side that kicked first', pc(so.first, so.n, 0) + '  (51% in a study of more than 2,000 shoot-outs)');
  say('the scores', Object.keys(so.scores).sort((a, b) => so.scores[b] - so.scores[a]).slice(0, 9).map(k => `${k}: ${pc(so.scores[k], so.n, 0)}`).join(', ')); } }

if (arg('identity', false)){ console.log('\n7. Everything else, against the Milestone 3 engine (the same games played on both)');
  const B = require(path.join(__dirname, '..', 'legacy', 'engine.milestone3.js')); const strip = v => JSON.stringify(v, (k, x) => (k === 'sp' || k === 'pk')? undefined : x);
  let weeks = 0, diff = 0, as = [0, 0], rt = [0, 0], sh = [0, 0], n = 0;
  for (const seed of [SEED, SEED + 1, SEED + 2]){ const a = E.newGame({ seed, userClub: U }), b = B.newGame({ seed, userClub: U }); b.gameId = a.gameId;
    for (let w = 0; w < 46*SEASONS; w++){ const ra = E.advanceWeek(a), rb = B.advanceWeek(b); for (const st of [a, b]) if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } weeks++; if (strip([a, ra]) !== JSON.stringify([b, rb])) diff++;
      ra.forEach((m, i) => { const x = m.stats, y = rb[i].stats; if (!x || !y) return; n++; as[0] += x.as.filter(Boolean).length; as[1] += y.as.filter(Boolean).length; for (const r of x.r){ rt[0] += r[2]; sh[0] += r[3]; } for (const r of y.r){ rt[1] += r[2]; sh[1] += r[3]; } }); } }
  if (diff) missed++; console.log(`   ${diff? 'MISSED' : 'ok    '} ${weeks} weeks of ${3} games: ${diff} weeks in which anything but the new record differs (every club, player, result, scorer, card, injury, statistic and the saved game itself are compared)`);
  say('assists', `${as[0]} with the record, ${as[1]} without, in ${n} matches: a change of ${as[0] - as[1]}`); say('the sum of all ratings (tenths)', `${rt[0]} with, ${rt[1]} without: a change of ${rt[0] - rt[1]}`); say('shots', `${sh[0]} with, ${sh[1]} without: a change of ${sh[0] - sh[1]}`); }

if (examples.length){ console.log('\nExamples (the first of each kind met in the first season of the first world)');
  const O = { goal: 'scored', saved: 'saved', woodwork: 'off the woodwork', wide: 'wide or over', wall: 'into the wall' };
  for (const [label, m, players] of examples){ const nm = id => { const x = [...m.xiH, ...m.xiA].find(x => x.p.id === id); return x? x.p.name : '?'; };
    console.log(`\n  ${label}: ${m.home.short} ${m.gH}-${m.gA} ${m.away.short}${m.extra? ' (' + m.extra + ')' : ''}; shots ${m.stats.sh.join('-')}, on target ${m.stats.so.join('-')}`);
    console.log('    goals: ' + (m.scorers.map((k, i) => `${k.min}' ${k.p.name} (${k.side})${m.stats.as[i]? ', made by ' + nm(m.stats.as[i]) : ''}`).join('; ') || 'none') + ' | cards: ' + (m.cards.map(c => `${c.min}' ${c.p.name} ${c.type}`).join('; ') || 'none'));
    for (const e of E.setPieceRows(m.stats)) console.log(`    ${e.min}' ${e.kind === 'pen'? 'PENALTY' : 'FREE KICK'} to ${(e.side === 'H'? m.home : m.away).short}: ${e.why === 'handball'? 'handball by ' + nm(e.fouler) : (e.why === 'keeper'? 'the goalkeeper ' : '') + nm(e.fouler) + ' on ' + nm(e.fouled)}${e.card >= 0? ' (' + (m.cards[e.card].type === 'R'? 'sent off' : 'booked') + ')' : ''}, ${e.x} m out and ${Math.abs(e.y)} m ${e.y < 0? 'left' : e.y > 0? 'right' : 'across'}; taken by ${nm(e.taker)}: ${O[e.outcome]}`);
    const P = E.shootOutRows(m.stats); if (P){ console.log(`    SHOOT-OUT ${P.score.join('-')}, ${(P.first === 'H'? m.home : m.away).short} first: ` + P.kicks.map(k => `${(k.side === 'H'? m.home : m.away).short} ${nm(k.taker)} ${k.outcome === 'goal'? 'scored' : O[k.outcome]}`).join('; ')); } } }
console.log(missed? `\n${missed} LINES MISSED` : '\nNOTHING MISSED'); process.exit(0);
