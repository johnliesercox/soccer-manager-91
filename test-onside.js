'use strict';
// Stage Q, Q-b4 (V12 / Q9): the man a pass is for times his run to be onside as the ball is played. The permanent safeguard.
//
//   node test-onside.js
//
// John, 11 December 2026 (V12): "Investigate the potential unflagged offsides in open play, Q9. Distinguish between the
// player's position when the ball is played and when he receives it." And of Q9 (10 December): "Where a picture is genuinely
// inconsistent, correct the positions or the timing, never the official record, and invent no decision."
//
// What was found (tools/qb4-offside-positions.js): the man a pass is for used to walk to where the ball would reach him well
// before it was played, so that about twice a match, and in the highlights about once in two matches, a pass was played to a
// man standing a metre or more beyond the second-last opponent, with nothing given. Only his position as the ball is played
// is an offence. With Q-b4 he comes no nearer the goal line than the offside line until the pass is played, and then runs on
// to it (behaviour.js, onsideHold). The pass, where it reaches him and when, and the record, are untouched.
//
// The sample is world 8080 (32 matches with substitution rules off) and world 8181 (16 with them on): worlds nothing was
// measured or tuned on. Each match is drawn twice, with the timed run on and off (MD.STYLE.qb4Onside).
//
//   A. The offence
//      1. with the timed run off the fault is there to be found (so this suite is shown to see it): more than one pass a
//         match to a man in an offside position as it is played
//      2. with it on there is at most half of that, over whole matches
//      3. and in the highlights the manager watches, at most half as many matches have one, and no more than one match in six
//         (what is left is a ball that reaches him further beyond the line than he can run while it is in the air: he is
//         let that much nearer so that he still meets it, and the suite prints how many and by how much)
//   B. Nothing else
//      4. the ball is the same ball: in the same place at every moment looked at, on and off
//      5. every pass still reaches its man: the same passes are received, and he is no further from the ball as it reaches him
//      6. only the men of the side with the ball before their pass is played: the other side's men are where they were at
//         the moment each held pass is played, unless they were reacting to him (reported, not asserted)... the goalkeepers
//         are where they were
//      7. the offsides the record gives are untouched: each man caught is still beyond the line as the ball is played
//      8. where no offence is possible (straight from a throw-in, a goal kick or a corner) the man it is for is not held
//   C. The switch
//      9. with Q-b4 off the scene is the scene with the timed run off, for every player on the pitch and the ball
const path = require('path'), ROOT = __dirname;
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, PX = 105, PY = 68, LEVEL = 0.3;
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else fails++; console.log((c? 'ok   ' : 'FAIL ') + m); };

const geom = (s, team, id) => { const dir = s.attackDir[team], ax = x => dir===1? x : 1 - x;
  const def = s.players.filter(q => q.teamId!==team && !q.sentOff && q.x > -0.02 && q.x < 1.02 && q.y > -0.02 && q.y < 1.02).map(q => ax(q.x)).sort((x, y) => y - x);
  const a = s.players.find(q => q.id===id); if (!a || def.length < 2) return null; return { second: def[1], att: ax(a.x), ball: ax(s.ball.x) }; };
// his margin beyond the offside line, in metres, as the ball is played (over 0: an offside position)
const beyond = g => (g.att - Math.max(g.second, g.ball, 0.5))*PX;
const matches = (seed, weeks, subs, want) => { const out = [], was = E.CFG.SUBS.on; E.CFG.SUBS.on = subs; const st = E.newGame({ seed, userClub: 3 });
  for (let w = 0; w < weeks && out.length < want; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
    for (const m of res){ if (out.length >= want) break; try { out.push(MD.withTimeline(MD.capture(st, m, st.lastWeekInfo))); } catch (e){} } }
  E.CFG.SUBS.on = was; return out; };
const build = (p, hold) => { MD.STYLE.qb4Onside = hold? undefined : false; try { return MD.createScene(p); } finally { MD.STYLE.qb4Onside = undefined; } };

const T = { matches: 0, on: { all: [], shown: [], matchesShown: 0, received: 0, far: 0 }, off: { all: [], shown: [], matchesShown: 0, received: 0, far: 0 }, ball: 0, ballMoved: 0, keepers: 0, keepersMoved: 0, others: 0, othersMoved: 0, held: 0, given: 0, givenStill: 0, free: 0, freeMoved: 0, same: 0, sameMoved: 0, worst: 0 };
const sample = matches(8080, 1, false, 32).concat(matches(8181, 1, true, 16));
for (const p of sample){ T.matches++;
  const on = build(p, true), off = build(p, false), ev = p.events;
  const segs = MD.createPlayback(p, { replays: true }).timeMap().segs.filter(g => !g.ff && !g.so), shownAt = t => segs.some(g => t >= g.a && t <= g.b);
  const given = ev.filter(e => e.type===EV.OFFSIDE || (e.type===EV.NO_GOAL && e.reason==='offside'));
  const inMatch = { on: 0, off: 0 };
  for (let i = 0; i < ev.length; i++){ const e = ev[i]; if ((e.type!==EV.PASS && e.type!==EV.CROSS) || !e.toPlayerId || !e.from || !e.to || e.setPiece) continue;
    const tL = e.matchSecond - (e.duration || 0), tA = e.matchSecond, prev = ev[i - 1];
    const noOffence = !!(prev && (prev.type===EV.THROW_IN || prev.type===EV.GOAL_KICK || prev.type===EV.CORNER) && prev.playerId===e.playerId && prev.teamId===e.teamId);
    const sOn = on.getSceneAt(tL), sOff = off.getSceneAt(tL), who = q => q.id===e.toPlayerId, aOn = sOn.players.find(who), aOff = sOff.players.find(who); if (!aOn || !aOff) continue;
    // (he may be somewhere else for having been held a moment before, for another pass; what is asked is that he is not held for
    // this one: no further from where the ball will reach him than he is with the timed run off, by more than a stride)
    if (noOffence){ T.free++; const dOn = Math.hypot((aOn.x - e.to.x)*PX, (aOn.y - e.to.y)*PY), dOff = Math.hypot((aOff.x - e.to.x)*PX, (aOff.y - e.to.y)*PY); if (dOn > dOff + 1.0) T.freeMoved++; continue; }
    if (given.some(g => g.teamId===e.teamId && tA >= (g.playedAt || g.matchSecond) - 0.5 && tL <= (g.whistleAt || g.matchSecond) + 0.5)) continue;
    const shown = shownAt(tL) && shownAt(tA);
    for (const [k, sc, sL] of [['on', on, sOn], ['off', off, sOff]]){ const R = T[k];
      let has = false; for (let t = tA; t <= tA + 1.0; t += 0.2){ if (sc.getSceneAt(t).ball.carrierId===e.toPlayerId){ has = true; break; } } if (!has) continue; R.received++;
      const sA = sc.getSceneAt(tA), a = sA.players.find(who), d = Math.hypot((a.x - sA.ball.x)*PX, (a.y - sA.ball.y)*PY); if (d > 1.5) R.far++; if (k==='on') T.worst = Math.max(T.worst, d);
      const g = geom(sL, e.teamId, e.toPlayerId); if (!g) continue; const m = beyond(g); if (m > LEVEL){ R.all.push(m); if (shown){ R.shown.push(m); inMatch[k]++; } } }
    // (the ball, and who else is moved, at the moment a pass is played to a man the timed run has moved)
    T.ball++; if (Math.hypot((sOn.ball.x - sOff.ball.x)*PX, (sOn.ball.y - sOff.ball.y)*PY) > 0.01) T.ballMoved++;
    if (Math.hypot((aOn.x - aOff.x)*PX, (aOn.y - aOff.y)*PY) > 0.3){ T.held++;
      for (let j = 0; j < sOn.players.length; j++){ const a = sOn.players[j], b = sOff.players[j]; if (a.id===e.toPlayerId || a.sentOff || b.sentOff) continue; const mv = Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY) > 0.5;
        if (a.role==='GK'){ T.keepers++; if (mv) T.keepersMoved++; } else if (a.teamId!==e.teamId){ T.others++; if (mv) T.othersMoved++; } } } }
  if (inMatch.on) T.on.matchesShown++; if (inMatch.off) T.off.matchesShown++;
  // the offsides the record gives: the man caught is still beyond the line as the ball is played
  for (const g of given){ if (g.flagAt===null || g.flagAt===undefined || g.playedAt===undefined) continue; T.given++; const gg = geom(on.getSceneAt(g.playedAt), g.teamId, g.playerId); if (gg && (gg.att - gg.second)*PX > LEVEL && gg.att > gg.ball && gg.att > 0.5) T.givenStill++; }
  // the switch: Q-b4 off against the timed run off
  MD.STYLE.qb4 = false; const q3 = MD.createScene(p); MD.STYLE.qb4 = undefined;
  for (let t = 30; t < off.duration; t += 47){ const a = off.getSceneAt(t), b = q3.getSceneAt(t); T.same++;
    const A = a.players.filter((q, i) => !q.sentOff && !b.players[i].sentOff).map(q => [q.id, q.x, q.y]), B = b.players.filter((q, i) => !q.sentOff && !a.players[i].sentOff).map(q => [q.id, q.x, q.y]);
    if (JSON.stringify([A, a.ball.x, a.ball.y]) !== JSON.stringify([B, b.ball.x, b.ball.y])) T.sameMoved++; } }

const per = n => (n/T.matches).toFixed(2), most = a => a.length? Math.max(...a).toFixed(2) : '0';
console.log(`(${T.matches} matches: 32 of world 8080 with substitution rules off, 16 of world 8181 with them on)`);
console.log('A. the offence');
ok(T.off.all.length > T.matches, `1. with the timed run off the fault is found: ${T.off.all.length} passes to a man in an offside position as the ball is played (${per(T.off.all.length)} a match; ${T.off.shown.length} of them in the highlights, in ${T.off.matchesShown} of ${T.matches} matches)`);
ok(T.on.all.length <= T.off.all.length/2, `2. with it on: ${T.on.all.length} (${per(T.on.all.length)} a match), at most half of that; the most ${most(T.on.all)} m`);
ok(T.on.matchesShown <= T.off.matchesShown/2 && T.on.matchesShown <= T.matches/6, `3. in the highlights: ${T.on.shown.length}, in ${T.on.matchesShown} of ${T.matches} matches (at most half as many matches, and no more than one in six); the most ${most(T.on.shown)} m`);
console.log('B. nothing else');
ok(T.ball > 20000 && T.ballMoved === 0, `4. the ball is where it was as every pass is played (${T.ballMoved} of ${T.ball} differ)`);
ok(T.on.received === T.off.received && T.on.far <= T.off.far, `5. every pass still reaches its man: ${T.on.received} received with the timed run on and ${T.off.received} with it off; he is more than 1.5 m from the ball as it reaches him in ${T.on.far} (${T.off.far} with it off; the most with it on ${T.worst.toFixed(2)} m)`);
ok(T.held > 50 && T.keepersMoved === 0, `6. as a pass is played to a man who has been held (${T.held} of them), the goalkeepers are where they were (${T.keepersMoved} of ${T.keepers} differ); men of the other side who are elsewhere, having closed on him where he now is: ${T.othersMoved} of ${T.others} (reported)`);
ok(T.given >= 20 && T.givenStill === T.given, `7. the offsides the record gives are untouched: the man caught is beyond the line as the ball is played in ${T.givenStill} of ${T.given}`);
ok(T.free > 200 && T.freeMoved === 0, `8. straight from a throw-in, a goal kick or a corner the man it is for is not held (${T.freeMoved} of ${T.free} further from where the ball will reach him)`);
console.log('C. the switch');
ok(T.same > 3000 && T.sameMoved === 0, `9. with Q-b4 off every player on the pitch and the ball are where they are with the timed run off (${T.sameMoved} of ${T.same} moments differ)`);
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
