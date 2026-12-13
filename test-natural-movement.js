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
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
