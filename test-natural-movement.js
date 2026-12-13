'use strict';
// Stage Q, Q-b1, second iteration (John, 12 December 2026): the gestures made to the camera, and men who stand or are down.
//
//   node test-natural-movement.js
//
// Three gestures are drawn facing the camera (since 14 November 2026): a man shown a card, a man in dismay, and a celebration
// with the arms aloft or in the group hug. Until this iteration the viewer turned the man to the camera whatever he was doing,
// so one who was walking or running was drawn walking or running facing the camera, whichever way he went (the beaten side
// walking back after a goal, team-mates running to the huddle). And a man standing for his card, or down on his knees, could be
// pushed along the grass in his gesture by a man walking past him or by the man on the ball.
//
// What it holds (the highlights of six matches, drawn as the viewer draws them, 15 pictures a second):
//   1. the rule itself: a man in a camera gesture who walks faces the way he walks; one who stands is turned to the camera,
//      and is turned, not jumped (never the sudden change of the agreed measure, three headings or more between two
//      pictures); with Q-b1 off the viewer faces him to the camera at once, walking or not, as it did.
//   2. no man in a camera gesture is drawn walking or running a quarter turn or more off the way he goes for longer than half
//      a second (it was up to six seconds).
//   3. a man shown a card stands for it: he is not moved while the card is shown.
//   4. with Q-b1 off, both happen as they did (so the switch still gives the earlier pictures).
//   5. the closeout (13 December 2026): the pictures with legs of their own (the ball in the hands, a long throw's run-up, the
//      sprint start, the linesman's run) and the comparison library.
const path = require('path'), fs = require('fs');
const E = require('./engine.js'); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback', 'sprites', 'renderers/iso-projection', 'iso-sprites', 'iso-moves', 'iso-assets', 'renderers/iso-pitch', 'renderers/iso-stadium', 'renderers/iso-actors']) require('./src/matchday/' + f + '.js');
const MD = globalThis.Matchday, ACT = MD.iso.actors, GAIT = ACT.GAIT, PR = MD.iso.projection, SP = MD.isoSprites; const L = 105, W = 68, DT = 1/15, WARM = 3;
const LIB = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets/matchday/isometric/D/blender-24.json'), 'utf8')); MD.isoAssets.library = () => LIB;
let passes = 0, fails = 0; const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const steps = (d1, d2) => { const i = PR.DIRS.indexOf(d1), j = PR.DIRS.indexOf(d2); const k = Math.abs(i - j) % 8; return Math.min(k, 8 - k); };
const front = (act, dv) => act === 'booked' || act === 'dismay' || (act === 'celebrate' && (dv === 0 || dv === 3));

console.log('1. the rule');
{ const west = { x: 0.5, y: 0.5, vx: -1.4/L, vy: 0, speedMs: 1.4, movement: 'walk', action: 'dismay', actionDetail: { variant: 0 }, facingAngle: Math.atan2(0, -1), intent: 'shape', teamId: 1 };
  const go = PR.dir8(Math.atan2(west.vy*W, west.vx*L), null, 0);
  const a = { dir: 'N', dist: 0 }; for (let k = 0; k < 15; k++) ACT.heading(west, a, 10 + k*DT, { ball: { x: 0.2, y: 0.2 }, poss: 2 }, k === 0);
  ok(a.dir === go, `a man in dismay walking at 1.4 m/s is drawn facing the way he walks (${a.dir}, going ${go})`);
  const still = Object.assign({}, west, { vx: 0, vy: 0, speedMs: 0, movement: 'idle' }); let worst = 0, was = a.dir;
  for (let k = 0; k < 15; k++){ ACT.heading(still, a, 11 + k*DT, { ball: { x: 0.2, y: 0.2 }, poss: 2 }, false); worst = Math.max(worst, steps(was, a.dir)); was = a.dir; }
  ok(a.dir === 'S', `once he stands he is turned to the camera (${a.dir})`); ok(worst < 3, `turned, not jumped: never a sudden change, three headings or more between two pictures (most ${worst})`);
  for (const [act, dv, yes] of [['booked', 0, true], ['celebrate', 0, true], ['celebrate', 3, true], ['celebrate', 1, false], ['celebrate', 2, false], ['none', 0, false], ['set', 0, false]]){
    const b = { dir: 'N', dist: 0 }, m = Object.assign({}, still, { action: act, actionDetail: { variant: dv }, facingAngle: SP.HEADING.N }); for (let k = 0; k < 15; k++) ACT.heading(m, b, 20 + k*DT, null, k === 0);
    ok((b.dir === 'S') === yes, `${act}${act === 'celebrate'? ' ' + dv : ''}, standing: ${yes? 'to the camera' : 'as the play has him'} (${b.dir})`); }
  MD.STYLE.qb1 = false; const c = { dir: 'N', dist: 0 }; ACT.heading(west, c, 30, null, true); ok(ACT.frontInHeading === true && c.dir !== 'S', 'with Q-b1 off the heading is chosen as it was (the viewer then faces him to the camera, as it did)'); delete MD.STYLE.qb1; }

// the highlights of the matches, as drawn
function measure(qb1){ if (qb1) delete MD.STYLE.qb1; else MD.STYLE.qb1 = false;
  globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
  const st = E.newGame({ seed: 4242, userClub: 3 }); let done = 0; const R = { walkSpells: [], cards: 0, cardMoved: [], cardPushed: 0, wrongSeconds: 0 };
  outer: for (let w = 0; w < 4; w++){ const res = E.advanceWeek(st);
    for (let i = 0; i < res.length; i += 5){ const p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); const scene = MD.createScene(p); const segs = MD.createPlayback(p).timeMap().segs.filter(g => !g.ff);
      for (const g of segs){ const A = {};
        for (let t = Math.max(0, g.a - WARM); t <= g.b; t += DT){ const s = scene.getSceneAt(t); const c = s.players.find(q => q.hasBall); const ctx = { ball: s.ball, poss: c? c.teamId : null };
          for (const pl of s.players){ if (pl.sentOff) continue; let a = A[pl.id]; if (!a) a = A[pl.id] = { dir: 'S', dist: 0, lx: pl.x, ly: pl.y };
            const moved = Math.hypot((pl.x - a.lx)*L, (pl.y - a.ly)*W), cut = moved >= 12 || s.lastCut === t; if (!cut){ a.dist += moved; GAIT.advance(a, moved, pl.movement, pl.speedMs); } a.lx = pl.x; a.ly = pl.y;
            ACT.heading(pl, a, t, ctx, cut); const act = pl.action || 'none', dv = (pl.actionDetail && pl.actionDetail.variant) || 0, fr = front(act, dv);
            if (fr && !qb1) a.dir = 'S';   // (as the viewer does with Q-b1 off)
            const wrong = fr && t >= g.a && !cut && pl.speedMs >= 0.7 && steps(a.dir, PR.dir8(Math.atan2(pl.vy*W, pl.vx*L), null, 0)) >= 2;
            if (wrong){ a.n = (a.n || 0) + 1; R.wrongSeconds += DT; } else if (a.n){ R.walkSpells.push(a.n*DT); a.n = 0; } } }
        for (const id in A) if (A[id].n) R.walkSpells.push(A[id].n*DT); }
      // every card of the match: the man shown it, from half a second before it is shown to two and a half after
      for (const e of p.events){ if (e.type !== MD.EVENT.CARD || !e.playerId) continue; let far = 0, x0 = null; R.cards++;
        for (let t = e.matchSecond - 0.5; t <= e.matchSecond + 2.5; t += DT){ const pl = scene.getSceneAt(t).players.find(q => q.id === e.playerId); if (!pl || pl.sentOff) break; if (!x0) x0 = pl; far = Math.max(far, Math.hypot((pl.x - x0.x)*L, (pl.y - x0.y)*W)); }
        R.cardMoved.push(far); if (far > 0.3) R.cardPushed++; }
      if (++done >= 6) break outer; } }
  delete MD.STYLE.qb1; R.longest = R.walkSpells.reduce((m, x) => Math.max(m, x), 0); R.matches = done; R.cardFar = R.cardMoved.reduce((m, x) => Math.max(m, x), 0); return R; }

const on = measure(true), off = measure(false);
console.log('2. walking or running in a camera gesture');
ok(on.longest <= 0.5 + 1e-9, `no man in a camera gesture is drawn walking or running a quarter turn or more off his way for over half a second (longest ${on.longest.toFixed(2)} s; ${(on.wrongSeconds/on.matches).toFixed(1)} player-seconds a match)`);
console.log('3. the man shown a card');
ok(on.cards >= 6, `cards in the sample: ${on.cards}`);
ok(on.cardPushed === 0, `none is moved more than 0.3 m while it is shown (furthest ${on.cardFar.toFixed(2)} m)`);
console.log('4. with Q-b1 off, as it was');
ok(off.longest > 2 && off.wrongSeconds/off.matches > 10, `the gestures face the camera on walking and running men as they did (longest ${off.longest.toFixed(2)} s; ${(off.wrongSeconds/off.matches).toFixed(1)} player-seconds a match)`);
console.log(`   (men shown a card with Q-b1 off: ${off.cardPushed} of ${off.cards} moved more than 0.3 m, furthest ${off.cardFar.toFixed(2)} m)`);
// ---- 5. Stage Q, Q-b1, the closeout (13 December 2026; checks added with what they check, none altered): the full set of longer
// strides. A man with the ball in his hands, a man running up to a long throw, a man in the first strides of a sprint and a
// linesman running along his line are drawn in pictures with legs of their own, and their legs are turned at the cycle those
// pictures are cut to; the sprint start is a fast man's picture; and the comparison library (the game's pictures with the ones
// they replaced beside them) still draws the first two checkpoints' pictures with the longer strides off.
console.log('5. the closeout: the full set of longer strides');
{ const LIBC = require('./tools/blender-library/compare-index.js')(__dirname, 24); const was = MD.isoAssets.library; const band = v => v < 0.25? 'idle' : v < 2.4? 'walk' : v < 4.8? 'jog' : v < 7.2? 'run' : 'sprint';
  // a man moved along as the viewer moves him, 15 pictures a second: the pictures he is drawn in, and the metres a cycle his legs
  // are turned at while he is in the picture named
  const along = (lib, n, speed, pl, pose, kind) => { MD.isoAssets.library = () => lib; const a = { dir: 'S', dist: 0, cyc: 0 }; const seen = []; let dm = 0, dc = 0, last = null;
    for (let i = 0; i < n; i++){ const v = typeof speed === 'function'? speed(i/15) : speed, moved = v/15, c0 = a.cyc || 0; a.dist += moved; GAIT.advance(a, moved, band(v), v);
      const o = kind === 'line'? ACT.linePose({ movement: band(v), speedMs: v }, a) : ACT.poseFor(Object.assign({ id: 'x', action: 'none', actionPhase: 0 }, typeof pl === 'function'? pl(i/15) : pl, { speedMs: v, movement: band(v) }), a, i/15);
      if (o.pose === pose && last === pose){ dm += moved; dc += (a.cyc || 0) - c0; } last = o.pose; seen.push(o.pose + '@' + v.toFixed(1)); }
    MD.isoAssets.library = was; return { seen, poses: [...new Set(seen.map(x => x.split('@')[0]))], C: dc? dm/dc : 0 }; };
  const near = (x, y) => Math.abs(x - y) < 0.02;
  const cw = along(LIB, 30, 1.6, { action: 'carry' }, 'qcarry'), cj = along(LIB, 30, 3.6, { action: 'carry' }, 'qcarryjog'), cs = along(LIB, 6, 0, { action: 'carry' }, 'carry');
  ok(cw.poses.join() === 'qcarry' && near(cw.C, 1.56) && cj.poses.join() === 'qcarryjog' && near(cj.C, 2.34) && cs.poses.join() === 'carry', `a man with the ball in his hands walks on the long walk's legs at their own cycle (${cw.C.toFixed(2)} m), jogs on the jog's (${cj.C.toFixed(2)} m), and stands in the standing picture`);
  // a long throw's run-up as the scene stages it: 1.8 s, the ball at his waist until it goes up 0.7 to 1.05 s in
  const ru = along(LIB, 27, t => Math.min(4.8, 0.5 + 6*t)*(t > 1.2? Math.max(0.2, 1 - (t - 1.2)/0.55) : 1), t => ({ action: 'throwrun', actionPhase: Math.min(1, t/1.8) }), 'qthrowrun');
  const waist = ru.seen.slice(1, 12).every(x => /^qcarry/.test(x)), up = ru.seen.slice(15).every(x => /^qthrowrun/.test(x));
  ok(waist && up && ru.C > 2.3 && ru.C < 2.75, `a long throw's run-up: the ball in his hands at his waist while the game draws it there, above his head once it has gone up, a step for every step he takes (the jog's legs at ${ru.C.toFixed(2)} m a cycle)`);
  // a sprint start: from a trot to 6 m/s in half a second; and one who eases back to a jog within its three metres
  const st = along(LIB, 22, t => Math.min(6, 2.5 + 9*t), {}, 'qaccel'), ea = along(LIB, 22, t => t < 0.35? 2.5 + 9*t : Math.max(3.5, 5.6 - 8*(t - 0.35)), {}, 'qaccel');
  const inIt = st.seen.filter(x => /^qaccel/.test(x)).length, eased = ea.seen.filter(x => /^qaccel/.test(x)), slow = eased.filter(x => +x.split('@')[1] < 4);
  ok(inIt >= 5 && st.C >= 2.79 && st.C <= 2.9 && !st.poses.includes('accel'), `the first strides of a sprint are the longer sprint start, at its own cycle (${inIt} pictures, ${st.C.toFixed(2)} m a cycle)`);
  ok(eased.length >= 2 && slow.length === 0 && ea.seen.slice(-6).every(x => /^qjog/.test(x)), `a man who eases back under 4 m/s within those three metres is drawn in the stride of his pace, not in the sprinter's crouch (${eased.length} pictures of the start, none under 4 m/s; then ${ea.seen[ea.seen.length - 1]})`);
  const lr = along(LIB, 20, 4, null, 'flagjog', 'line'), lq = along(LIB, 20, 6, null, 'flagqrun', 'line'), ls = along(LIB, 8, 2, null, 'flagside', 'line');
  ok(lr.poses.join() === 'flagjog' && near(lr.C, 2.34) && lq.poses.join() === 'flagqrun' && near(lq.C, 3.42) && ls.poses.join() === 'flagside', `a linesman running along his line runs on the jog's legs, his flag down (${lr.C.toFixed(2)} m a cycle at 4 m/s), on the run's from 4.5 m/s as a player does (${lq.C.toFixed(2)} m at 6 m/s, ${(6/lq.C).toFixed(2)} cycles a second), and side-steps below 3.5 m/s as he did`);
  // the change between his two runs, as he speeds up and as he slows: never back and forth at one speed, and the same foot leading
  { const up = along(LIB, 45, t => 3.8 + 0.6*t, null, 'flagqrun', 'line'), dn = along(LIB, 45, t => 5.6 - 0.6*t, null, 'flagjog', 'line'); const flips = s => s.seen.map(x => x.split('@')[0]).filter((p, i, A) => i && p !== A[i - 1]).length;
    const hold = along(LIB, 45, t => 4.5 + 0.08*Math.sin(9*t), null, 'flagjog', 'line');
    ok(flips(up) === 1 && flips(dn) === 1 && flips(hold) <= 1, `he changes between them once as he speeds up and once as he slows, and does not flicker between them at the speed of the change (${flips(hold)} change${flips(hold) === 1? '' : 's'} in three seconds at 4.5 m/s)`); }
  // the comparison library, the longer strides off: the pictures of the first two checkpoints, chosen as they were
  MD.STYLE.qb1Stride = false;
  const o1 = along(LIBC, 30, 1.6, { action: 'carry' }, 'carrywalk'), o2 = along(LIBC, 27, 3, t => ({ action: 'throwrun', actionPhase: Math.min(1, t/1.8) }), 'throwrun'), o3 = along(LIBC, 22, t => t < 0.35? 2.5 + 9*t : Math.max(3.5, 5.6 - 8*(t - 0.35)), {}, 'accel'), o4 = along(LIBC, 20, 5, null, 'flagrun', 'line');
  const heldSlow = o3.seen.filter(x => /^accel/.test(x) && +x.split('@')[1] < 4).length;
  ok(o1.poses.join() === 'carrywalk' && o2.poses.join() === 'throwrun' && o3.poses.includes('accel') && heldSlow >= 3 && o4.poses.join() === 'flagrun', `the comparison library with the longer strides off draws the pictures they replaced, chosen as they were (carrywalk, throwrun, the sprint start held until 3 m/s: ${heldSlow} pictures under 4 m/s, flagrun)`);
  const n1 = along(LIB, 30, 1.6, { action: 'carry' }, 'qcarry'), n4 = along(LIB, 20, 4, null, 'flagjog', 'line'), n5 = along(LIB, 20, 6, null, 'flagqrun', 'line');
  ok(n1.poses.join() === 'qcarry' && n4.poses.join() === 'flagjog' && n5.poses.join() === 'flagqrun', 'and the game\'s own sheets, which no longer hold them, draw the longer strides whatever that switch says');
  delete MD.STYLE.qb1Stride; }
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
