// Stage Q, the closeout of Q-b3 and Q-b4 (14 December 2026). The camera suite (test-camera.js) steps the football a sixtieth of a
// match second a frame: life speed. The game does not play at life speed: a highlight is played at the game's pace (2.0 from this
// closeout; 1.7 from Q-b2; 2.8 on average before it), while the camera's own speeds are in real time. So the suite's figures are
// the camera's at life speed, and have been since it was written. This tool runs the suite's own measures and checks, unchanged,
// with the football stepping at a pace asked for, and says what kind each frame over the pan cap is:
//
//   node tools/camera-at-pace.js [--pace 2]        (1 is life speed; CAM_VARIANT as for the suite)
//
// From 15 December 2026 the suite itself steps the football at the game's default pace (John's decision on Q30) and takes
// CAM_PACE for any other; this tool sets that and adds, in memory, a line that sorts the frames in which the camera moved
// further than its cap (at a change of scale or one of its cuts; a jump of more than four times the cap; a pan over the cap).
// Nothing of the suite itself is changed, and no limit. It exits 1 if a check of the suite fails at that pace. Records:
// tools/reference/qb4b-camera-at-pace-*.txt (made on 14 December, when the suite stepped at life speed and the pace was set here).
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module'), ROOT = path.join(__dirname, '..');
const i = process.argv.indexOf('--pace'); const PACE = i > 0? +process.argv[i + 1] : 2; if (!(PACE > 0)) throw new Error('--pace wants a number');
let src = fs.readFileSync(path.join(ROOT, 'test-camera.js'), 'utf8');
const sub = (a, b) => { if (src.split(a).length !== 2) throw new Error('test-camera.js is not as this tool expects: ' + a); src = src.replace(a, b); };
process.env.CAM_PACE = String(PACE);
sub('if (step > CAM.PAN_MAX*CAM.SHOT_PAN*v.w/60 + 1.5) T.overCap++; }',
  'if (step > CAM.PAN_MAX*CAM.SHOT_PAN*v.w/60 + 1.5){ T.overCap++; if (pChanged || atShot) T.ocCut = (T.ocCut||0) + 1; else if (step > 4*CAM.PAN_MAX*CAM.SHOT_PAN*v.w/60) T.ocJump = (T.ocJump||0) + 1; else { T.ocPan = (T.ocPan||0) + 1; T.ocPanMax = Math.max(T.ocPanMax||0, step); } } }');
sub('  ok(T.overCap <= T.all*0.002,',
  '  console.log(`   AT PACE ' + PACE + ', ${v.name}: over the pan cap ${T.overCap} of ${T.all} frames (${(100*T.overCap/T.all).toFixed(3)}%; the check allows 0.2%, which is ${(T.all*0.002).toFixed(1)} frames, so ${Math.floor(T.all*0.002)} whole frames): at a change of scale or one of the camera\'s cuts ${T.ocCut||0}; a jump of more than four times the cap ${T.ocJump||0}; a pan over the cap ${T.ocPan||0} (the largest ${(T.ocPanMax||0).toFixed(1)} px in a frame against a cap of ${(CAM.PAN_MAX*CAM.SHOT_PAN*v.w/60).toFixed(1)})`);\n  ok(T.overCap <= T.all*0.002,');
console.log(`The camera suite's measures with the football stepping at ${PACE} match seconds a real second (1 is life speed, as the suite stepped until 15 December 2026)`);
const m = new Module(path.join(ROOT, 'test-camera.js'), null); m.filename = path.join(ROOT, 'test-camera.js'); m.paths = Module._nodeModulePaths(ROOT); m._compile(src, m.filename);
