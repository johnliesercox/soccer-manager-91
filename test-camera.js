'use strict';
// Milestone 3D camera audit, run since Milestone 4 on the stage of each of the five viewport presets: over the highlights
// of a dozen matches, run the isometric camera at 60 frames a second and check that what must be seen is seen: the ball always; the striker and both posts
// through a shot; the offender and the referee through a booking; the scorer through a celebration; and that the camera
// never pans faster than its cap except at a cut.
//   node test-camera.js            prints the report and asserts
const E = require('./engine.js'); globalThis.Engine = E;
// The dozen matches this audit watches are a fixed sample, and its limits (an empty pitch one frame in a thousand, both posts
// at the arrival) were set on that sample. The tactics milestone changes which matches a seed gives, so the sample is kept as
// it was by playing these twelve under the match rules of 1.7.1. The camera itself is not affected by the plans. (On another
// dozen the two phone stages miss two of the limits by a little, with the 1.7.1 rules as well: seed 1992 gives 1.5 empty
// frames in a thousand. That is the camera's, and is noted in TACTICS-SLICE-1.md for the match-pictures slice.)
E.CFG.TACTICS.on = false;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback','sprites','renderers/iso-projection','iso-sprites','iso-assets','renderers/iso-pitch','renderers/iso-stadium','renderers/iso-camera']) require('./src/matchday/'+f+'.js');
const MD = globalThis.Matchday; const PR = MD.iso.projection; const CAM = MD.iso.camera;
// (Stage D, D-c: CAM_VARIANT=close|ground|off picks the camera approach measured; tools/camera-compare.js runs all three. Unset: the game's)
if (process.env.CAM_VARIANT) MD.STYLE.dcCam = process.env.CAM_VARIANT==='off'? false : process.env.CAM_VARIANT;
// A change to this suite, justified here (Stage Q, Q30; John, 15 December 2026: "For Q30, update the camera suite to measure at
// the default game pace from the next checkpoint. Keep the existing panning limit and record the 360 px exception openly. The
// baseline is 153 frames over the cap against 151 allowed."). Until now the suite stepped the football a sixtieth of a match
// second a frame: life speed. The game plays a highlight at its pace (2.0 since the closeout of Q-b3 and Q-b4, 14 December 2026)
// while the camera's own speeds are in real time, so the suite measured a camera with more time to follow the ball than the
// game gives it. From here the football steps at the game's default pace (MD.qb2Pace(): match seconds a real second) and the
// camera is still given a sixtieth of a real second a frame, which is how the game draws. No limit is changed.
//   * One check then fails on one stage, and is left failing in the open: the pan cap on the 360 px phone, 153 frames over
//     (0.203% against 0.2%). It is the known exception Q30 until the camera's top speed on phones is looked at. The allowance is
//     0.2% of that stage's 75,294 frames, which is 150.6: 150 whole frames pass. The closeout of 14 December gave it rounded up,
//     as 151, and John's message quotes that figure; the check was and is the same.
//   * On a phone held sideways a third figure is below its line at the game's pace (both posts in view as a shot arrives, 71 of
//     81); it is reported with the other two open landscape figures, for the final sweep.
//   * CAM_PACE=1 node test-camera.js is the suite as it was, at life speed, so that the earlier figures can be read again;
//     tools/camera-at-pace.js runs it at any pace and says what kind each frame over the cap is.
const PACE = +process.env.CAM_PACE || MD.qb2Pace();
const Q30 = { stage: 'phone 360x640', over: 153, of: 75294 };   // the baseline of the known exception, at the pace of 2.0 (STAGE-Q-BACKLOG.md, Q30)
let fails = 0, checks = 0; const check = (c, msg) => { checks++; if (!c){ fails++; console.log('FAIL', msg); } };

// the stage as it really is at the five viewport presets of the brief (tools/viewport-audit.js measures them): a stage
// 700 px or wider gets the desktop scales, as the renderer decides it
const VIEWS = [
  { name: 'phone 360x640',      w: 336,  h: 396, closeP: 16, wideP: 12 },
  { name: 'phone 390x664',      w: 366,  h: 411, closeP: 16, wideP: 12 },
  { name: 'landscape 844x390',  w: 820,  h: 203, closeP: 24, wideP: 16, open: true },   // measured and reported, not asserted: phone landscape is left as it is in Milestone 4 (John's decision, 16 Nov 2026). The wide, short stage does not meet three of the checks, and lower scales do worse (the view cannot follow play to the ends without leaving the painted ground), so it needs its own piece of work
  { name: 'desktop 1366x768',   w: 904,  h: 619, closeP: 24, wideP: 16 },
  { name: 'desktop 1920x1080',  w: 1164, h: 756, closeP: 24, wideP: 16 },
];
function matches(){
  const out = []; const st = E.newGame({ seed: 1991, userClub: 3 });
  for (let w=0; w<2 && out.length<12; w++){ const res = E.advanceWeek(st); for (let i=0; i<res.length && out.length<12; i+=4) out.push(MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo))); }
  return out;
}
const visible = (pt, cam, w, h, P) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, pt.z||0, cam); return s.sx >= 0 && s.sx <= w && s.sy >= 0 && s.sy <= h; };

const tally = {}; let known = 0;
for (const v of VIEWS){
  const ok = v.open? (c, msg) => { if (!c){ known++; console.log('OPEN', msg); } } : check;
  const T = tally[v.name] = { frames: 0, ballIn: 0, shotFrames: 0, shotIn: 0, strikes: 0, strikesIn: 0, arrivals: 0, arrivalsIn: 0, cardFrames: 0, cardIn: 0, celebFrames: 0, celebIn: 0, tackleFrames: 0, tackleIn: 0, windows: 0, wide: 0, maxStep: 0, overCap: 0, cuts: 0, pCuts: 0, pCutsOdd: 0, celebClose: 0, empty: 0, carrierFrames: 0, carrierIn: 0 };
  for (const p of matches()){
    const scene = MD.createScene(p); const pb = MD.createPlayback(p); const map = pb.timeMap();
    for (const seg of map.segs){
      if (seg.ff) continue; T.windows++;
      const state = { anim: {} }; let first = true, lastOx = 0, lastOy = 0, lastP = null, lastShot = null;
      for (let t = seg.a; t <= seg.b; t += PACE/60){   // (Q30: the football at the game's pace; the camera's own step below stays a sixtieth of a real second)
        const s = scene.getSceneAt(t); const P = CAM.chooseP(state, s, { a: seg.a, b: seg.b }, v.w, v.h, v.closeP, v.wideP, first);   // every frame, as the game does
        if (first && P===v.wideP) T.wide++;
        const pChanged = !first && P!==lastP; lastP = P;
        const cam = CAM.update(state, s, v.w, v.h, 'follow', 1/60, first, P);
        // Stage Q, Q-b4 (14 December 2026), a justified addition. John, 11 December 2026: "Rather than necessarily widening the camera
        // to include everyone, I'd like to consider whether a short, deliberate camera cut to the relevant participant would provide a
        // clearer and more engaging experience. In particular, when a goal is disallowed for offside, briefly showing the linesman
        // with his flag clearly raised". The camera now takes such cuts (the linesman's flag; on a phone, a substitution's two men
        // and an offside's flag when the linesman is out of the picture): state.shot names the one being taken. A cut is at the
        // close scale, so the scale may change as one begins and as it ends: those are cuts, like the cut to the scorer.
        const shotNow = state.shot || null, atShot = shotNow!==lastShot; lastShot = shotNow;
        if (pChanged){ T.pCuts++; if (!((s.celebration && Math.abs(s.celebration.cut - t) < 0.05) || (s.lastCut >= 0 && Math.abs(s.lastCut - t) < 0.05) || atShot)) T.pCutsOdd++; }   // the scale changes only at a cut: to the scorer, or to the restart after him (or, Q-b4, into or out of one of the camera's short cuts)
        if (!first && !state.snapped){ const step = Math.hypot(cam.ox - lastOx, cam.oy - lastOy); T.maxStep = Math.max(T.maxStep, step); if (step > CAM.PAN_MAX*CAM.SHOT_PAN*v.w/60 + 1.5) T.overCap++; } else T.cuts++;
        { const c = CAM.clampToGround(v.w/2 - cam.ox, v.h/2 - cam.oy, v.w, v.h, P); if (Math.hypot(c.cx - (v.w/2 - cam.ox), c.cy - (v.h/2 - cam.oy)) > 1.5) T.offGround = (T.offGround||0) + 1; }
        { const c = CAM.clampToGround(v.w/2 - cam.ox, v.h/2 - cam.oy, v.w, v.h, P, CAM.EDGE), d = Math.hypot(c.cx - (v.w/2 - cam.ox), c.cy - (v.h/2 - cam.oy)); if (d > 1.5){ T.past = (T.past||0) + 1; T.pastMax = Math.max(T.pastMax||0, d); } }   // (Stage D, D-c: frames that look past the edges the ground was drawn for at D-b, and by how many pixels at most)   // the view never leaves the painted ground
        lastOx = cam.ox; lastOy = cam.oy; first = false;
        T.frames++; T.all = (T.all||0) + 1;
        const pts = s.frame || [];
        const whats = new Set(pts.map(q=>q.what));
        // Stage Q, Q-b2 (13 December 2026), a justified addition: a card shown away from the ball (a man sent off for an offence
        // behind the referee's back, the ball held for the restart thirty metres off). John: "Straight red cards and second yellow
        // cards resulting in a dismissal must always be shown." Until Q-b2 a phone kept the ball and showed neither the referee nor
        // the man sent off (7% of those frames at the Q-b1 closeout). The scene now frames the two of them and marks the moments
        // (frame.away); through them, as through a celebration, it is they who matter and not the ball or the man holding it,
        // so those frames are left out of the ball's count and the carrier's. They are counted in the booking check below.
        // (Q-b4: and through one of the camera's short cuts it is the man or the official the cut is to who matters. Those frames
        // are left out of the ball's count, the carrier's and the empty-pitch count in the same way, and are held by their own
        // check below: whoever the cut is to is in the picture in every frame of it. test-cuts.js holds the cuts themselves.)
        const inShot = !!shotNow && !!pts.shot && pts.shot.id===shotNow; if (inShot){ T.shotCut = (T.shotCut||0) + 1; if (pts.shot.points.every(q => visible(q, cam, v.w, v.h, P))) T.shotCutIn = (T.shotCutIn||0) + 1; }
        const away = !!pts.away || inShot; if (pts.away) T.away = (T.away||0) + 1;
        if (whats.has('scorer') || away) T.frames--; else if (visible({ x: s.ball.x, y: s.ball.y, z: Math.max(0, s.ball.z||0)*PR.BALL_Z_M }, cam, v.w, v.h, P)) T.ballIn++;   // through a celebration the scorer matters, not the ball in the net
        const allIn = names => pts.filter(q=>names.includes(q.what)).every(q=>visible(q, cam, v.w, v.h, P));
        if (whats.has('striker') && whats.has('post')){ T.shotFrames++; if (allIn(['striker','post'])) T.shotIn++; }
        // the moments that matter in a shot: the strike (the striker and the ball) and the arrival (the ball and both posts)
        const k = scene.keyframes; // launch within this frame?
        if (!T._launchIdx) T._launchIdx = 0;
        if (s.ball.inFlight && s.ball.actionId!==T._lastShotId && whats.has('striker')){ T._lastShotId = s.ball.actionId; T.strikes++; if (allIn(['striker']) && visible({ x: s.ball.x, y: s.ball.y, z: 0 }, cam, v.w, v.h, P)) T.strikesIn++; }
        if (!s.ball.inFlight && T._lastShotId && s.ball.actionId===T._lastShotId && whats.has('post')){ T._lastShotId = null; T.arrivals++; if (allIn(['post'])) T.arrivalsIn++; }
        if (whats.has('referee') && whats.has('offender')){ T.cardFrames++; if (allIn(['referee','offender'])) T.cardIn++; }
        if (whats.has('scorer')){ T.celebFrames++; if (allIn(['scorer'])) T.celebIn++; if (s.celebration && P===v.closeP) T.celebClose++; }
        if (whats.has('challenger')){ T.tackleFrames++; if (allIn(['challenger','carrier'])) T.tackleIn++; }
        // never an empty pitch: at least one player in view every frame, and the man on the ball whenever there is one
        if (!inShot && !s.players.some(q => !q.sentOff && visible({ x: q.x, y: q.y, z: 0 }, cam, v.w, v.h, P))) T.empty++;
        if (s.ball.carrierId && !away){ const c = s.players.find(q=>q.id===s.ball.carrierId); T.carrierFrames++; if (c && visible({ x: c.x, y: c.y, z: 0 }, cam, v.w, v.h, P)) T.carrierIn++; }
      }
    }
  }
  const pct = (a, b) => b? (100*a/b).toFixed(1)+'%' : 'n/a';
  console.log(`${v.name} ${v.w}x${v.h}: ${T.windows} highlights (${T.wide} at the wider scale), ${T.frames} frames: ball in view ${pct(T.ballIn, T.frames)}, shots: striker and ball at the strike ${pct(T.strikesIn, T.strikes)} of ${T.strikes}, both posts at the arrival ${pct(T.arrivalsIn, T.arrivals)} of ${T.arrivals}, striker and both posts throughout ${pct(T.shotIn, T.shotFrames)} of ${T.shotFrames} frames, bookings (offender and referee) ${pct(T.cardIn, T.cardFrames)} of ${T.cardFrames}, celebrations (scorer) ${pct(T.celebIn, T.celebFrames)} of ${T.celebFrames}, challenges (both men) ${pct(T.tackleIn, T.tackleFrames)} of ${T.tackleFrames}; max pan ${T.maxStep.toFixed(1)} px per frame, over the cap ${T.overCap} frames; scale cuts ${T.pCuts} (${T.pCutsOdd} away from a goal), celebration frames at the close scale ${pct(T.celebClose, T.celebFrames)}; frames with no player in view ${T.empty}, man on the ball in view ${pct(T.carrierIn, T.carrierFrames)}`);
  console.log(`   ${v.name}: frames of a card shown away from the ball ${T.away||0} (left out of the ball's count and the carrier's; Q-b2)`);
  console.log(`   ${v.name}: frames in one of the camera's short cuts ${T.shotCut||0}, whoever it is to in the picture in ${T.shotCutIn||0} (left out of the ball's count, the carrier's and the empty-pitch count; Q-b4)`);
  console.log(`   ${v.name}: frames looking past the D-b edge of the ground ${T.past||0} of ${T.all} (at most ${Math.round(T.pastMax||0)} px)`);
  console.log(`   ${v.name}: frames with no player in view ${T.empty} of ${T.all} (${(1000*T.empty/T.all).toFixed(2)} in a thousand); both posts at the arrival ${T.arrivalsIn} of ${T.arrivals}`);   // the two figures the phone camera sits near its limit on, printed always (the tactics lean is judged by them, style by style)
  ok(T.ballIn >= T.frames*0.995, `${v.name}: the ball is in view in at least 99.5% of frames`);
  ok(T.strikesIn >= T.strikes*0.95, `${v.name}: the striker and the ball in view at the strike (${T.strikesIn} of ${T.strikes})`);
  ok(T.arrivalsIn >= T.arrivals*0.95, `${v.name}: both posts in view when the shot arrives (${T.arrivalsIn} of ${T.arrivals})`);
  ok(T.cardIn >= T.cardFrames*0.9, `${v.name}: offender and referee in view through at least 90% of booking frames`);
  ok(T.celebIn >= T.celebFrames*0.9, `${v.name}: the scorer in view through at least 90% of celebration frames`);
  ok(T.overCap <= T.all*0.002, `${v.name}: the camera stays within its pan cap (over on ${T.overCap} frames)`);
  if (v.name===Q30.stage && T.overCap > T.all*0.002) console.log(`   KNOWN EXCEPTION Q30 (${v.name}, the football at the pace of ${PACE}): ${T.overCap} of ${T.all} frames over the pan cap (${(100*T.overCap/T.all).toFixed(3)}% against 0.2%, which is ${(T.all*0.002).toFixed(1)} frames, so ${Math.floor(T.all*0.002)} whole frames pass); the baseline is ${Q30.over} of ${Q30.of}. The limit is unchanged; the check fails in the open until the camera's top speed on phones is looked at.`);
  ok(T.pCutsOdd===0, `${v.name}: the scale changes only at a cut (${T.pCutsOdd} elsewhere)`);
  ok((T.shotCutIn||0)===(T.shotCut||0), `${v.name}: in one of the camera's short cuts, whoever it is to is in the picture in every frame (${T.shotCutIn||0} of ${T.shotCut||0}; Q-b4)`);
  ok(T.empty <= T.all*0.001, `${v.name}: no empty pitch: a frame with no player in view at most one time in a thousand (${T.empty}; a loose ball rolling clear for a moment on a narrow stage)`);
  ok(T.carrierIn >= T.carrierFrames*0.99, `${v.name}: the man on the ball in view (${pct(T.carrierIn, T.carrierFrames)})`);
  ok(!T.offGround, `${v.name}: the view never runs off the painted ground (${T.offGround||0} frames)`);
  ok(T.celebClose >= T.celebFrames*0.85, `${v.name}: celebrations are shown at the close scale (${pct(T.celebClose, T.celebFrames)})`);
}
console.log(checks+' checks, '+fails+' failures'+(known? ' ('+known+' open in phone landscape, reported above)' : '')+'; the football at the pace of '+PACE); if (fails) process.exit(1); console.log('ALL CAMERA TESTS PASSED');
