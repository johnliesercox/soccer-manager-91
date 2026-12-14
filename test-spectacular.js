'use strict';
// Stage Q, Q-b3 (V08): spectacular moments, at the frequencies John approved once they had been measured, and never at the
// expense of the record. The permanent safeguard.
//
//   node test-spectacular.js
//
// John, 11 December 2026: "I don't want bicycle kicks, volleys or diving headers flooding every match. Equally, I don't want to
// play an entire season and see only one bicycle kick or three diving headers." "A spectacular attempt doesn't have to result
// in a goal to be entertaining." "Please present the measurements and proposed adjustments for my approval before making any
// changes. No underlying match outcomes or official statistics should change."
// The measurements are MATCHDAY-STAGE-Q-B3-MEASURES.md (448 club seasons). On 14 December 2026 he approved: "B: about 8 and 4
// to 5" (diving headers, and overhead or bicycle kicks, in one club's season of about 34 matches); "Yes, always show them"
// (every diving header, overhead kick, bicycle kick and chip, whatever came of it); "Allow a second overhead kick" in a match,
// the limit of two spectacular moments a match kept.
//
// A club's season is measured as tools/qb3-spectacular.js measures it: one whole season of a world, every match built as the
// viewer builds it, and for each league club every match of its own, by either side.
//
//   A. The record     1. with Q-b3 on and off every event of every match is the same event at the same time by the same man,
//                        the same kind of attempt with the same outcome: only how it is struck differs
//                     2. the goals, the cards and the count of attempts are the record's either way
//   B. How often      3. a club's season has about 8 diving headers (6.5 to 9.5 on the average of the clubs)
//                     4. and 4 to 5 overhead or bicycle kicks (3.5 to 5.5)
//                     5. almost no season is without either: at most one season in twenty with no overhead or bicycle
//                        kick, at most one in thirty with fewer than two diving headers
//                     6. a goal from an overhead or bicycle kick stays much rarer than an attempt
//                     7. they do not flood: no more than four matches in ten have a diving header, an overhead or a bicycle kick
//   C. The limits     8. no match has more than two spectacular moments (the three finishes and the goalkeeper's spectacular
//                        saves together), with substitution rules off
//                     9. nor with them on, where a match is built a half at a time: the limit is the match's
//                    10. no match has more than two overhead or bicycle kicks, rules off or on
//                    11. the first half of a match built in two halves is as it is when built on its own (it is settled at
//                        half-time and nothing in the second half may change it)
//   D. Shown         12. every diving header, overhead kick, bicycle kick and chip is in a highlight, goal or not, rules off
//                    13. and rules on
//   E. The switch    14. with Q-b3 off the same season has the old frequencies (a diving header about one match in ten, an
//                        overhead or bicycle kick about one in twenty-two), and a chip that misses is mostly not shown
//                    15. with Q-b3 off every event, scene, programme and commentary line is the Q-b2 build's
//                        (tools/qb2-fingerprint.js against tools/reference/qb2-programme-fingerprint.json)
//                        A change to this check, justified here (the closeout of Q-b3 and Q-b4, 14 December 2026): John
//                        made 2.0 the game's pace in place of 1.7. The reference was made when the game began at 1.7, and
//                        its programme part holds the pace and the time a match takes to watch, so the comparison is now
//                        made at that pace (--pace 1.7). What is compared, and that it must be the same, is unchanged.
const path = require('path'), cp = require('child_process'), ROOT = __dirname;
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT;
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else fails++; console.log((c? 'ok   ' : 'FAIL ') + m); };
const SHOT = /^SHOT_(SAVED|WIDE|BLOCKED|POST)$|^GOAL$/, SPECIAL = new Set(['diving', 'overhead', 'bicycle', 'chip']);
const isSave = S => (S.type === EV.SHOT_SAVED || S.type === EV.SHOT_POST) && S.spectacular && (S.scramble || S.gk === 'tipover' || S.full);

// one whole season of a world: each league club's own matches, and every match
function season(seed, subs, qb3){
  MD.STYLE.qb3 = qb3? undefined : false; E.CFG.SUBS.on = subs; const st = E.newGame({ seed, userClub: 3 }), s0 = st.season; const clubs = {}; let weeks = 0;
  const T = { matches: 0, most: 0, mostBikes: 0, over: 0, withOne: 0, special: 0, specialShown: 0, chipMiss: 0, chipMissShown: 0, dive: 0, bike: 0, bikeGoal: 0, firstHalf: 0, firstHalfSame: 0 };
  while (st.season === s0 && weeks < 80){ const res = E.advanceWeek(st); weeks++; if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
    for (const m of res){ let cap, p, map; try { cap = MD.capture(st, m, st.lastWeekInfo); p = MD.withTimeline(cap); map = MD.createPlayback(p, { replays: true }).timeMap(); } catch (e){ continue; }
      const wins = map.segs.filter(g => !g.ff && !g.so), shown = e => wins.some(g => e.matchSecond >= g.a && e.matchSecond <= g.b);
      let dive = 0, bike = 0, bikeGoal = 0, saves = 0;
      for (const e of p.events){ if (isSave(e)) saves++; if (!SHOT.test(e.type) || !e.finish) continue;
        if (e.finish === 'diving') dive++; if (e.finish === 'overhead' || e.finish === 'bicycle'){ bike++; if (e.type === EV.GOAL) bikeGoal++; }
        if (SPECIAL.has(e.finish)){ T.special++; if (shown(e)) T.specialShown++; if (e.finish === 'chip' && e.type !== EV.GOAL){ T.chipMiss++; if (shown(e)) T.chipMissShown++; } } }
      T.matches++; T.dive += dive; T.bike += bike; T.bikeGoal += bikeGoal; const moments = dive + bike + saves; T.most = Math.max(T.most, moments); T.mostBikes = Math.max(T.mostBikes, bike); if (moments > 2) T.over++; if (dive + bike) T.withOne++;
      // (a match built in two halves: its first half, as part of the whole, against the same half built on its own)
      if (subs && qb3 && cap.subs && cap.subs.halves && T.firstHalf < 150){ const alone = MD.buildTimeline(cap.subs.halves[0]), byId = {}; for (const e of p.events) byId[e.id] = e; T.firstHalf++;
        if (alone.every(e => { const w = byId[e.id]; return w && w.type === e.type && w.matchSecond === e.matchSecond && w.finish === e.finish && w.gk === e.gk && !!w.spectacular === !!e.spectacular; })) T.firstHalfSame++; }
      for (const side of [m.home, m.away]){ if (!side || side.id === undefined) continue; const c = clubs[side.id] || (clubs[side.id] = { league: 0, dive: 0, bike: 0, bikeGoal: 0 }); if (/-league$/.test(p.matchId)) c.league++; c.dive += dive; c.bike += bike; c.bikeGoal += bikeGoal; } } }
  MD.STYLE.qb3 = undefined; E.CFG.SUBS.on = false;
  T.clubs = Object.values(clubs).filter(c => c.league >= 30); return T; }
const mean = (a, f) => a.reduce((s, c) => s + f(c), 0)/Math.max(1, a.length);

console.log('A. the record is the same with Q-b3 on and off');
{ // every event is there either way, the same kind in the same order; every event of the record, and every attempt at goal, is
  // the same at the same time by the same man with the same outcome. (What may differ, besides how an attempt is struck, is the
  // drawing of the play around a save: with rules on the limit of two is now the match's and not each half's, so a save that
  // was a tip over the bar in the second half may be an ordinary parry behind, and the ball's touch behind is drawn a tenth of
  // a second apart. Those touches are the viewer's own events, not the record's.)
  const sig = p => p.events.map(e => (e.provenance === 'illustrative' && !SHOT.test(e.type))? [e.id, e.type].join('|') : [e.id, e.type, e.matchSecond, e.playerId || null, e.teamId || null, e.technique || null, e.save || null, e.miss || null, e.woodwork || null].join('|'));
  let n = 0, same = 0, goals = 0, goalsOff = 0, shots = 0, shotsOff = 0, cards = 0, cardsOff = 0, struck = 0;
  for (const subs of [false, true]){ E.CFG.SUBS.on = subs; const st = E.newGame({ seed: 5151 + (subs? 1 : 0), userClub: 3 });
    for (let w = 0; w < 6; w++){ const res = E.advanceWeek(st); for (let i = 0; i < res.length; i += 2){ let cap; try { cap = MD.capture(st, res[i], st.lastWeekInfo); } catch (e){ continue; }
      MD.STYLE.qb3 = undefined; const on = MD.withTimeline(cap); MD.STYLE.qb3 = false; const off = MD.withTimeline(cap); MD.STYLE.qb3 = undefined; n++;
      const a = sig(on), b = sig(off); if (a.length === b.length && a.every((x, k) => x === b[k])) same++;
      const cnt = (p, f) => p.events.filter(f).length; goals += cnt(on, e => e.type === EV.GOAL); goalsOff += cnt(off, e => e.type === EV.GOAL); shots += cnt(on, e => SHOT.test(e.type)); shotsOff += cnt(off, e => SHOT.test(e.type)); cards += cnt(on, e => e.type === EV.CARD); cardsOff += cnt(off, e => e.type === EV.CARD);
      on.events.forEach((e, k) => { if (off.events[k] && e.finish !== off.events[k].finish) struck++; }); } } }
  E.CFG.SUBS.on = false;
  ok(n >= 150 && same === n, `1. every event is there either way, and every event of the record and every attempt is the same at the same time by the same man with the same outcome (${same} of ${n} matches, rules off and on; ${struck} attempts are struck another way)`);
  ok(goals === goalsOff && shots === shotsOff && cards === cardsOff && struck > 0, `2. the goals (${goals} and ${goalsOff}), the attempts (${shots} and ${shotsOff}) and the cards (${cards} and ${cardsOff}) are the same either way`);
}

console.log('B. how often, in one club\'s season (world 6161, a whole season, rules off)');
const on = season(6161, false, true);
{ const c = on.clubs, dive = mean(c, x => x.dive), bike = mean(c, x => x.bike), noBike = c.filter(x => x.bike === 0).length, fewDive = c.filter(x => x.dive < 2).length, sorted = f => c.map(f).sort((a, b) => a - b);
  ok(c.length === 64 && dive >= 6.5 && dive <= 9.5, `3. diving headers: ${dive.toFixed(1)} in a club's season on average (about 8 approved; 6.5 to 9.5), from ${sorted(x => x.dive)[0]} to ${sorted(x => x.dive)[c.length - 1]} over ${c.length} clubs and ${on.matches} matches`);
  ok(bike >= 3.5 && bike <= 5.5, `4. overhead and bicycle kicks: ${bike.toFixed(1)} in a club's season on average (4 to 5 approved; 3.5 to 5.5), from ${sorted(x => x.bike)[0]} to ${sorted(x => x.bike)[c.length - 1]}`);
  ok(noBike <= c.length/20 && fewDive <= c.length/30, `5. seasons with no overhead or bicycle kick ${noBike} of ${c.length} (at most one in twenty); with fewer than two diving headers ${fewDive} (at most one in thirty)`);
  ok(on.bikeGoal <= on.bike/4 && on.bikeGoal > 0, `6. goals from an overhead or bicycle kick: ${on.bikeGoal} of ${on.bike} attempts (${mean(c, x => x.bikeGoal).toFixed(1)} in a club's season; no more than a quarter of the attempts)`);
  ok(on.withOne <= 0.4*on.matches, `7. a diving header, an overhead or a bicycle kick in ${on.withOne} of ${on.matches} matches (${Math.round(100*on.withOne/on.matches)}%; no more than four in ten)`);
}

console.log('C. the limits');
const onSubs = season(6161, true, true);
ok(on.over === 0 && on.most <= 2, `8. no match with more than two spectacular moments, rules off (${on.over} of ${on.matches}; the most ${on.most})`);
ok(onSubs.over === 0 && onSubs.most <= 2, `9. nor with rules on, where a match is built a half at a time (${onSubs.over} of ${onSubs.matches}; the most ${onSubs.most})`);
ok(on.mostBikes <= 2 && onSubs.mostBikes <= 2, `10. no match with more than two overhead or bicycle kicks (the most ${on.mostBikes} with rules off, ${onSubs.mostBikes} with rules on)`);
ok(onSubs.firstHalf >= 100 && onSubs.firstHalfSame === onSubs.firstHalf, `11. the first half of a match built in two halves is as when built on its own (${onSubs.firstHalfSame} of ${onSubs.firstHalf})`);

console.log('D. shown');
ok(on.special > 500 && on.specialShown === on.special, `12. every diving header, overhead kick, bicycle kick and chip is in a highlight, rules off (${on.specialShown} of ${on.special}; chips that did not score ${on.chipMissShown} of ${on.chipMiss})`);
ok(onSubs.special > 400 && onSubs.specialShown === onSubs.special, `13. and rules on (${onSubs.specialShown} of ${onSubs.special})`);

console.log('E. the switch');
{ const off = season(6161, false, false), perDive = off.matches/Math.max(1, off.dive), perBike = off.matches/Math.max(1, off.bike);
  ok(perDive >= 7 && perDive <= 14 && perBike >= 12 && perBike <= 35 && off.chipMissShown < 0.4*off.chipMiss, `14. with Q-b3 off: a diving header one match in ${perDive.toFixed(1)} (one in ${(on.matches/on.dive).toFixed(1)} with it on), an overhead or bicycle kick one in ${perBike.toFixed(1)} (one in ${(on.matches/on.bike).toFixed(1)}); chips that did not score shown ${off.chipMissShown} of ${off.chipMiss}`);
  let fp = ''; try { fp = cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/qb2-fingerprint.js'), '--pace', '1.7', '--no-qb3', '--compare', path.join(ROOT, 'tools/reference/qb2-programme-fingerprint.json')], { encoding: 'utf8', timeout: 600000 }); } catch (e){ fp = String((e.stdout || '') + (e.message || '')); }
  ok(/^the same/m.test(fp), `15. with Q-b3 off every event, scene, programme and commentary line is the Q-b2 build's, at the pace that build played at, 1.7 (${fp.trim().split('\n').pop().slice(0, 110)})`);
}
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
