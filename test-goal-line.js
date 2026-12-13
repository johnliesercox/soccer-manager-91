'use strict';
// Stage Q, Q-b2, Q1 (John, 7, 11 and 13 December 2026): "a player sometimes shoots and the ball appears to enter the net, but no
// goal is awarded"; "Please retain a permanent goal-line and trajectory regression safeguard. Every ordinary missed, saved or
// blocked shot must remain consistent with its official outcome, with legitimate disallowed goals handled separately."
//
//   node test-goal-line.js
//
// The record was never wrong (tools/q1-audit.js, part A). The picture was: a shot over the bar was put on the ground in one frame a
// stride short of the line and rolled on into the goal (86 of 92 over the bar in the audit's sample, at the Q-b1 closeout). This
// suite follows the ball of every shot in a sample of drawn matches (substitution rules off and on), thirty pictures a second, from
// the strike until play moves on, and holds the picture to the record:
//   1. a goal crosses the line between the posts and under the bar; so does a goal disallowed (the one legitimate exception, told
//      apart by the record: it is a NO_GOAL, never a GOAL, and the score never counts it);
//   2. no other shot is ever inside the goal: behind the line, between the posts, under the bar, within the net's depth;
//   3. a shot over the bar crosses the line above the bar (or wide of a post), a shot wide crosses it wide of a post, and a shot
//      saved, blocked or against the woodwork does not cross it between the posts at all;
//   4. after a miss the ball's height never changes faster than a falling ball's can (no drop to the ground in one frame), and it
//      comes to rest behind the line, outside the goal;
//   5. a shot wide stays wide of its post until it is past the back of the net (it is never carried into the side netting);
//   6. with Q-b2 switched off the picture is the Q-b1 closing build's, where shots over the bar do enter the goal: so the switch
//      still gives the earlier picture, and this suite can tell the two apart.
const path = require('path'), ROOT = __dirname;
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback', 'renderers/iso-projection']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, D = MD.iso.projection.DIM, BALL_Z = MD.iso.projection.BALL_Z_M;
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else fails++; console.log((c? 'ok   ' : 'FAIL ') + m); };
const POST = (D.goalW/2)/D.W, BAR = D.goalH/BALL_Z, DEPTH = D.goalD/D.L, FPS = 30;
const SHOT = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_POST, EV.SHOT_BLOCKED, EV.SHOOTOUT_SHOT]);
const inGoal = (b, gx) => (gx? b.x > gx + 0.0005 : b.x < gx - 0.0005) && Math.abs(b.x - gx) < DEPTH && Math.abs(b.y - 0.5) < POST && Math.max(0, b.z || 0) < BAR;

function sample(matches){
  const caps = [];
  for (const [subs, seed] of [[false, 3101], [true, 3102]]){
    E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'gl-' + seed }); let n = 0;
    for (let w = 0; w < 30 && n < matches/2; w++){ const ms = E.advanceWeek(st); for (const m of ms){ if (n >= matches/2) break; let c; try { c = MD.capture(st, m, st.lastWeekInfo); } catch (e){ continue; } caps.push(c); n++; } } }
  E.CFG.SUBS.on = false; return caps;
}
function follow(caps){
  const R = { shots: 0, goals: 0, goalsRight: 0, disallowed: 0, disallowedRight: 0, entered: [], wrongCrossing: [], overUnder: 0, over: 0, wide: 0, wideInside: 0, snap: 0, worstDrop: 0, restInGoal: 0, restShort: 0, rested: 0, misses: 0, sideNet: 0, crossings: {} };
  for (const cap of caps){ const p = MD.withTimeline(JSON.parse(JSON.stringify(cap))), sc = MD.createScene(p), evs = p.events;
    for (let i = 0; i < evs.length; i++){ const e = evs[i];
      const disallowed = e.type===EV.NO_GOAL && e.intoNet, isGoal = e.type===EV.GOAL || disallowed || (e.type===EV.SHOOTOUT_SHOT && e.outcome==='goal');
      if (!(SHOT.has(e.type) || isGoal) || !e.to || !e.from) continue;
      const at = disallowed? e.intoNet : e.matchSecond, gx = e.to.x > 0.5? 1 : 0, miss = (e.type===EV.SHOT_WIDE || (e.type===EV.SHOOTOUT_SHOT && e.outcome==='missed'))? (e.miss || 'wide') : null;
      const next = evs.slice(i + 1).find(x => x.matchSecond > at + 0.2 && x.type!==EV.CROWD), t1 = Math.min(next? next.matchSecond : at + 4, at + 4);
      let prev = null, cross = null, entered = false, last = null;
      for (let t = at - (e.duration || 0); t <= t1 + 1e-9; t += 1/FPS){ const b = sc.getSceneAt(t).ball; last = b;
        if (prev){
          const was = gx? prev.x < gx : prev.x > gx, now = gx? b.x >= gx : b.x <= gx;
          // (where it crosses is read between two pictures a twentieth of a frame apart, not two a frame apart: a ball struck hard
          // from a narrow angle goes more than a metre in a frame, and turns at the net, so a straight line between the frame before
          // the goal line and the frame in the net puts the crossing wide of where the ball in fact crossed. 13 December 2026: one
          // goal disallowed, struck from 25 m out on the wing to 0.36 m inside the far post, was read as wide by 0.2 m that way)
          if (was && now && !cross){ let pa = prev, pb = b; for (let k = 1; k <= 20; k++){ const q = sc.getSceneAt(t - 1/FPS + k/(20*FPS)).ball; if (gx? q.x >= gx : q.x <= gx){ pb = q; break; } pa = q; }
            const u = (gx - pa.x)/((pb.x - pa.x) || 1e-9); cross = { dy: Math.abs(pa.y + (pb.y - pa.y)*u - 0.5), z: Math.max(0, (pa.z || 0) + ((pb.z || 0) - (pa.z || 0))*u) }; }
          if (miss && t > at + 1e-6){ const drop = ((prev.z || 0) - (b.z || 0))*BALL_Z; if (drop > R.worstDrop) R.worstDrop = drop; if (drop > 0.5) R.snap++;
            if (miss!=='over' && (gx? b.x > gx : b.x < gx) && Math.abs(b.x - gx) < DEPTH && Math.abs(b.y - 0.5) < POST) R.sideNet++; } }
        if (!isGoal && inGoal(b, gx)) entered = true; prev = b; }
      const where = !cross? 'not reached' : (cross.dy < POST && cross.z < BAR)? 'in' : cross.dy < POST? 'over' : 'wide';
      if (isGoal){ if (disallowed){ R.disallowed++; if (where==='in') R.disallowedRight++; } else { R.goals++; if (where==='in') R.goalsRight++; } continue; }
      R.shots++; const kind = e.type + (miss? ' ' + miss : ''); R.crossings[kind + ': ' + where] = (R.crossings[kind + ': ' + where] || 0) + 1;
      if (entered) R.entered.push(p.matchId + ' ' + Math.round(at) + ' ' + kind);
      if (where==='in') R.wrongCrossing.push(p.matchId + ' ' + Math.round(at) + ' ' + kind);
      if (miss){ R.misses++; if (miss==='over'){ R.over++; if (where==='in' || where==='not reached') R.overUnder++; } else { R.wide++; if (where!=='wide') R.wideInside++; }
        // where it lies: two seconds on, or just before the restart takes its place if that comes sooner
        const rest = t1 - at > 1.2? sc.getSceneAt(Math.min(at + 2, t1 - 0.15)).ball : null;
        if (rest){ R.rested++; if (inGoal(rest, gx)) R.restInGoal++; if (!(gx? rest.x > gx + 0.9/D.L : rest.x < gx - 0.9/D.L)) R.restShort++; } }
    } }
  return R;
}

const caps = sample(40);
const R = follow(caps);
console.log(`(${caps.length} matches, rules off and on: ${R.shots} shots that are not goals, ${R.goals} goals, ${R.disallowed} goals disallowed with the ball in the net; ${R.over} over the bar, ${R.wide} wide)`);
ok(R.goals > 60 && R.goalsRight===R.goals, `1. every goal crosses the line between the posts and under the bar (${R.goalsRight} of ${R.goals})`);
ok(R.disallowedRight===R.disallowed, `   and so does every goal disallowed, the one exception, which the record tells apart (${R.disallowedRight} of ${R.disallowed})`);
ok(R.shots > 250 && R.entered.length===0, `2. no shot that is not a goal is ever drawn inside the goal (${R.entered.length} of ${R.shots})` + (R.entered.length? ': ' + R.entered.slice(0, 4).join('; ') : ''));
ok(R.wrongCrossing.length===0, `3. none of them crosses the line between the posts and under the bar (${R.wrongCrossing.length})` + (R.wrongCrossing.length? ': ' + R.wrongCrossing.slice(0, 4).join('; ') : ''));
ok(R.over > 30 && R.overUnder===0, `   a shot over the bar crosses the line above the bar or wide of a post (${R.over - R.overUnder} of ${R.over})`);
ok(R.wide > 40 && R.wideInside===0, `   a shot wide crosses it wide of a post (${R.wide - R.wideInside} of ${R.wide})`);
ok(R.snap===0 && R.worstDrop < 0.5, `4. after a miss the ball never drops faster than a falling ball can (the most between two pictures ${R.worstDrop.toFixed(2)} m; half a metre is 15 m/s)`);
ok(R.rested > 80 && R.restInGoal===0 && R.restShort===0, `   and it comes to rest behind the line, outside the goal (in the goal ${R.restInGoal}, less than 0.9 m behind the line ${R.restShort}, of ${R.rested} followed to rest)`);
ok(R.sideNet===0, `5. a shot wide stays wide of its post until it is past the back of the net (${R.sideNet} pictures inside the posts behind the line)`);
{ MD.STYLE.qb2 = false; const O = follow(caps.slice(0, 16)); delete MD.STYLE.qb2;
  ok(O.entered.length > 5 && O.snap > 5, `6. with Q-b2 off the Q-b1 picture is there, defect and all (${O.entered.length} shots drawn inside the goal and ${O.snap} dropped in one frame, in ${O.shots}), so the switch still gives it and this suite tells the two apart`); }
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
