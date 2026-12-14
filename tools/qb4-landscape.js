'use strict';
// Stage Q, Q-b4: the phone landscape camera exceptions, assessed.
//
//   node tools/qb4-landscape.js [--close 24 --wide 16] [--w 820 --h 203]
//
// John, 11 December 2026: "Please retain and explicitly document the existing phone landscape exceptions rather than
// inadvertently treating them as resolved. They should be assessed during Q-b4." On a phone held sideways (844x390: a stage
// 820 px wide and 203 px high) test-camera.js measures and reports, and does not assert, the checks the stage does not meet.
// This tool runs the same twelve matches at the same sixty frames a second on that stage and says, for every frame in which
// the ball is not in the picture, and every frame in which the man on the ball is not, where it is and why: above the top of
// the picture (a ball in the air), beyond an edge the view cannot go past (the painted ground ends), or beyond an edge the
// view was still moving towards. --close and --wide try other scales; nothing in the game is changed.
const path = require('path'), ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; E.CFG.TACTICS.on = false;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback','sprites','renderers/iso-projection','iso-sprites','iso-assets','renderers/iso-pitch','renderers/iso-stadium','renderers/iso-camera']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, PR = MD.iso.projection, CAM = MD.iso.camera; const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0? d : +process.argv[i + 1]; };
// (CAM_VARIANT=ground: camera approach B of Stage D, the view allowed further past the right-hand end and the near side; as in test-camera.js)
if (process.env.CAM_VARIANT) MD.STYLE.dcCam = process.env.CAM_VARIANT==='off'? false : process.env.CAM_VARIANT;
const v = { w: arg('w', 820), h: arg('h', 203), closeP: arg('close', 24), wideP: arg('wide', 16) };
function matches(){ const out = []; const st = E.newGame({ seed: 1991, userClub: 3 });
  for (let w = 0; w < 2 && out.length < 12; w++){ const res = E.advanceWeek(st); for (let i = 0; i < res.length && out.length < 12; i += 4) out.push(MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo))); } return out; }
const at = (pt, cam) => { const m = PR.toMetres(pt.x, pt.y); return PR.project(m.X, m.Y, pt.z || 0, cam); };
const T = { frames: 0, ball: 0, ballOut: {}, carrier: 0, carrierFrames: 0, carrierOut: {}, empty: 0, all: 0, wide: 0, windows: 0, runs: [], high: [] };
const why = (s, cam, P) => { const side = s.sy < 0? 'top' : s.sy > v.h? 'bottom' : s.sx < 0? 'left' : 'right';
  // can the view go further that way? (the painted ground's edge stops it, or it is still on its way)
  const cx = v.w/2 - cam.ox, cy = v.h/2 - cam.oy, dx = side==='left'? -40 : side==='right'? 40 : 0, dy = side==='top'? -40 : side==='bottom'? 40 : 0, c = CAM.clampToGround(cx + dx, cy + dy, v.w, v.h, P);
  const stopped = Math.hypot(c.cx - (cx + dx), c.cy - (cy + dy)) > 20; return side + (stopped? ', the view at the edge of the ground' : ', the view still moving'); };
for (const p of matches()){ const scene = MD.createScene(p), map = MD.createPlayback(p).timeMap();
  for (const seg of map.segs){ if (seg.ff) continue; T.windows++; const state = { anim: {} }; let first = true, run = 0;
    for (let t = seg.a; t <= seg.b; t += 1/60){ const s = scene.getSceneAt(t), P = CAM.chooseP(state, s, { a: seg.a, b: seg.b }, v.w, v.h, v.closeP, v.wideP, first); if (first && P===v.wideP) T.wide++;
      const cam = CAM.update(state, s, v.w, v.h, 'follow', 1/60, first, P); first = false; T.all++;
      const pts = s.frame || [], inShot = !!state.shot && !!pts.shot && pts.shot.id===state.shot, away = !!pts.away || inShot, scorer = pts.some(q => q.what==='scorer');
      if (!inShot && !s.players.some(q => { if (q.sentOff) return false; const a = at({ x: q.x, y: q.y, z: 0 }, cam); return a.sx >= 0 && a.sx <= v.w && a.sy >= 0 && a.sy <= v.h; })) T.empty++;
      if (!scorer && !away){ T.frames++; const zm = Math.max(0, s.ball.z || 0)*PR.BALL_Z_M, b = at({ x: s.ball.x, y: s.ball.y, z: zm }, cam);
        if (b.sx >= 0 && b.sx <= v.w && b.sy >= 0 && b.sy <= v.h){ T.ball++; if (run){ T.runs.push(run); run = 0; } }
        else { run++; const g = at({ x: s.ball.x, y: s.ball.y, z: 0 }, cam), onGround = g.sx >= 0 && g.sx <= v.w && g.sy >= 0 && g.sy <= v.h;
          const k = onGround? 'in the air above the picture, the ground under it in view' : why(b, cam, P) + (zm > 1.5? ' (the ball in the air)' : ''); T.ballOut[k] = (T.ballOut[k] || 0) + 1; if (onGround) T.high.push(zm); } }
      if (s.ball.carrierId && !away){ const c = s.players.find(q => q.id===s.ball.carrierId); if (c){ T.carrierFrames++; const a = at({ x: c.x, y: c.y, z: 0 }, cam);
          if (a.sx >= 0 && a.sx <= v.w && a.sy >= 0 && a.sy <= v.h) T.carrier++; else { const whats = new Set(pts.map(q => q.what)), sp = s.setPiece && (s.setPiece.kind || s.setPiece.type);
            // (what the picture is of at that moment: a set piece being taken, a shot or a delivery framed on the goal, or open play)
            const of = sp? 'a ' + sp + ' being taken' : whats.has('post')? 'the goal framed (a shot, or a ball into the box)' : whats.size? 'framed on: ' + Array.from(whats).sort().join(', ') : 'open play';
            const k = why(a, cam, P) + '; ' + of; T.carrierOut[k] = (T.carrierOut[k] || 0) + 1; } } } }
    if (run) T.runs.push(run); } }
const pc = (a, b) => (100*a/b).toFixed(1) + '%', list = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => `   ${String(n).padStart(5)}  ${k}`).join('\n');
console.log(`Stage Q, Q-b4: phone landscape${process.env.CAM_VARIANT? ' (camera approach: ' + process.env.CAM_VARIANT + ')' : ''}, a stage ${v.w}x${v.h} at ${v.closeP} and ${v.wideP} px a metre; ${T.windows} highlights of twelve matches (${T.wide} at the wider scale), ${T.all} frames`);
console.log(`the ball in view: ${pc(T.ball, T.frames)} (${T.frames - T.ball} of ${T.frames} frames without it; the check is 99.5%)`); console.log(list(T.ballOut));
console.log(`   spells without the ball: ${T.runs.length}, the longest ${(Math.max(0, ...T.runs)/60).toFixed(2)} s, half of them ${(T.runs.slice().sort((a, b) => a - b)[Math.floor(T.runs.length/2)]/60 || 0).toFixed(2)} s or shorter; a ball above the picture is ${T.high.length? (T.high.reduce((a, b) => a + b, 0)/T.high.length).toFixed(1) : '0'} m up on average`);
console.log(`the man on the ball in view: ${pc(T.carrier, T.carrierFrames)} (${T.carrierFrames - T.carrier} of ${T.carrierFrames} frames without him; the check is 99%)`); console.log(list(T.carrierOut));
console.log(`frames with no player in view: ${T.empty} of ${T.all} (${(1000*T.empty/T.all).toFixed(2)} in a thousand; the check is one in a thousand)`);
