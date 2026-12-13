// Milestone 4, Stage R: the source of every pose and animation authored for the visual R&D checkpoint.
//   node tools/visual-rnd/stage-r/poses-r.js > tools/visual-rnd/stage-r/joints-r.json
// The output has the shape of tools/visual-rnd/joints.json (headings, dirs, poses), so blender_figure.py poses the same
// Blender figure from it. It holds every pose the game has, unchanged, and the new ones below. Nothing here is read by
// the game: these are trial animations, kept as source so that they can be rendered again, by this route or for a 3D engine.
// Joints are (forward, side, up) in metres on the game's own skeleton; side is negative to the player's left.
const path = require('path');
globalThis.window = undefined;
globalThis.Matchday = {}; for (const f of ['schema','sprites','renderers/iso-projection','iso-sprites']) require(path.resolve(__dirname, '../../../src/matchday/'+f+'.js'));
const MD = globalThis.Matchday; const PR = MD.iso.projection; const SP = MD.isoSprites;

// the game's own helpers, copied (they are private to iso-sprites.js): keep them in step with it
const skeleton = () => SP.pose('idle', 0);     // idle is the bare skeleton
function leg(j, side, f, z, kneeAhead){ const hip = j['hip'+side]; j['foot'+side] = [f, hip[1], z]; j['knee'+side] = [(hip[0]+f)/2 + (kneeAhead||0), hip[1], (hip[2]+z)/2 + 0.02]; }
function arm(j, side, f, s, z, elF, elS, elZ){ j['hand'+side] = [f, s, z]; j['el'+side] = [elF, elS, elZ]; }
function leanBody(j, f, dz){ for (const k of ['pelvis','chest','neck','head','shL','shR','elL','elR','handL','handR']) { j[k][0] += f*(j[k][2]/1.5); j[k][2] += dz||0; } }
const UPPER = ['pelvis','chest','neck','head','shL','shR','elL','elR','handL','handR'], ALL = ['footL','footR','kneeL','kneeR','hipL','hipR'].concat(UPPER);
const drop = (j, dz, keys) => { for (const k of keys||UPPER.concat(['hipL','hipR'])) j[k][2] += dz; };
// turn the whole figure about the side axis through a point (pitch: positive throws the head back), for the airborne poses
function pitch(j, ang, about){ const c = Math.cos(ang), s = Math.sin(ang); for (const k of ALL){ const x = j[k][0] - about[0], z = j[k][2] - about[1]; j[k] = [about[0] + x*c - z*s, j[k][1], about[1] + x*s + z*c]; } }
function lift(j, dz){ for (const k of ALL) j[k][2] += dz; }

// ---- running: the game's own stride, sampled twice as finely (the in-between frames), and a fuller stride ----
// The game's run is a sine swing in six frames. run12 is the same stride in twelve, so nothing but the sampling changes.
function run12(frame){
  const ph = frame/12*Math.PI*2, j = skeleton(), sw = Math.sin(ph), up = v => 0.16*Math.max(0, v);
  leg(j, 'L', 0.34*sw, 0.05 + up(sw), 0.08*Math.max(0, sw)); leg(j, 'R', -0.34*sw, 0.05 + up(-sw), 0.08*Math.max(0, -sw));
  arm(j, 'L', -0.28*sw + 0.05, -0.3, 1.1 + 0.08*Math.abs(sw), -0.12*sw + 0.02, -0.33, 1.25);
  arm(j, 'R', 0.28*sw + 0.05, 0.3, 1.1 + 0.08*Math.abs(sw), 0.12*sw + 0.02, 0.33, 1.25);
  leanBody(j, 0.1, 0.02*Math.abs(Math.cos(ph))); return j;
}
// stride: a run with the phases a runner has. Each leg, through one cycle u in 0..1: plant ahead (0), mid-stance under
// the hip (0.15), toe-off behind (0.35), the heel folding up behind (0.5), the knee driving through high (0.7), reach (0.9).
// A planted foot travels back at an even rate, which is what lets the game slide the figure forward under it without slip.
function strideLeg(u, reach){
  u = ((u % 1) + 1) % 1; const K = [ [0, reach, 0.05, 0.02], [0.15, 0.06, 0.05, 0.05], [0.35, -reach, 0.07, 0.0], [0.5, -reach*0.75, 0.34, -0.05], [0.7, 0.12, 0.3, 0.2], [0.9, reach*0.95, 0.14, 0.1], [1, reach, 0.05, 0.02] ];
  for (let i=0;i<K.length-1;i++) if (u <= K[i+1][0]){ const a = K[i], b = K[i+1], t = (u - a[0])/(b[0] - a[0]), s = t*t*(3 - 2*t), e = (i < 2)? t : s;   // even on the ground, eased in the air
    return [a[1] + (b[1]-a[1])*e, a[2] + (b[2]-a[2])*s, a[3] + (b[3]-a[3])*s]; }
  return [reach, 0.05, 0.02];
}
function stride(frame, n, reach, lean, armSwing){
  const u = frame/n, j = skeleton(); const L = strideLeg(u, reach), R = strideLeg(u + 0.5, reach);
  leg(j, 'L', L[0], L[1], L[2]); leg(j, 'R', R[0], R[1], R[2]);
  const a = Math.sin((u - 0.02)*Math.PI*2)*armSwing;                 // arms opposite the legs: the left arm forward as the right leg reaches
  arm(j, 'L', -a + 0.06, -0.27, 1.12 + 0.1*Math.max(0, -a/armSwing), -0.45*a - 0.06, -0.31, 1.22);
  arm(j, 'R', a + 0.06, 0.27, 1.12 + 0.1*Math.max(0, a/armSwing), 0.45*a - 0.06, 0.31, 1.22);
  const bob = 0.035*Math.cos(u*Math.PI*4);                            // lowest at each plant, highest in each flight
  leanBody(j, lean, -0.03 + bob); return j;
}
// ---- walking, for the Blender library (checkpoint 1, 3 December 2026): eight frames with the feet planted ----
// The game's walk is a sine swing in four frames: a foot on the ground travels back and then forward again under the body,
// so it cannot stand still on the grass. walk8 is a walk cut the way the stride is: a foot lands ahead (the same foot leads
// at the same point of the game's cycle as in the stride and the sprint start, so a man going from a walk to a run does
// not change feet: WALK_TURN), travels back at an even rate for six tenths of the cycle (so both feet are down as one lands and
// the other leaves), then lifts a little and swings through. Upright, a small sway of the arms opposite the legs, hands low.
function walkLeg(u, reach){
  u = ((u % 1) + 1) % 1; const K = [ [0, reach, 0.05, 0.0], [0.6, -reach, 0.05, 0.0], [0.8, -0.02, 0.13, 0.08], [1, reach, 0.05, 0.0] ];
  for (let i=0;i<K.length-1;i++) if (u <= K[i+1][0]){ const a = K[i], b = K[i+1], t = (u - a[0])/(b[0] - a[0]), s = t*t*(3 - 2*t), e = (i < 1)? t : s;
    return [a[1] + (b[1]-a[1])*e, a[2] + (b[2]-a[2])*(i===1? Math.sin(t*Math.PI/2) : i===2? 1 - Math.sin((1 - t)*Math.PI/2) : s), a[3] + (b[3]-a[3])*s]; }
  return [reach, 0.05, 0.0];
}
const WALK_TURN = 0.165;   // how far round its own cycle the walk's first frame is, so that the same foot leads in the walk and in the run at every point of the game's cycle
function walk8(frame){
  const u = frame/8 + WALK_TURN, j = skeleton(); const L = walkLeg(u, 0.3), R = walkLeg(u + 0.5, 0.3);
  leg(j, 'L', L[0], L[1], L[2]); leg(j, 'R', R[0], R[1], R[2]);
  const a = 0.11*Math.cos(u*Math.PI*2);                              // the left hand is forward as the right foot lands (half way round)
  arm(j, 'L', -a + 0.04, -0.3, 0.98, -0.4*a + 0.01, -0.32, 1.2); arm(j, 'R', a + 0.04, 0.3, 0.98, 0.4*a + 0.01, 0.32, 1.2);
  leanBody(j, 0.03, -0.02 - 0.015*Math.cos(u*Math.PI*4)); return j;  // lowest with both feet down, highest over the standing foot
}
// ---- the new poses ----
const NEW = {
  walk8: [8, walk8],
  run12: [12, run12],
  stride: [12, f => stride(f, 12, 0.36, 0.12, 0.3)],
  // acceleration: the first steps of a sprint. Low, far forward over a short driving stride, the arms pumping hard
  accel: [6, f => { const j = stride(f, 6, 0.26, 0.3, 0.36); drop(j, -0.07); j.head[0] -= 0.03; j.head[2] += 0.02; return j; }],
  // a change of direction to the player's left: 0 the outside (right) foot planted wide and the body dropped over it,
  // 1 the push across with the hips turned, 2 the first step away on the left foot
  cut: [3, f => { const j = skeleton();
    if (f === 0){ j.footR = [0.16, 0.34, 0.05]; j.kneeR = [0.2, 0.24, 0.44]; j.footL = [-0.12, -0.1, 0.12]; j.kneeL = [0.1, -0.12, 0.5]; drop(j, -0.12); for (const k of UPPER) j[k][1] -= 0.1*(j[k][2]/1.5); leanBody(j, 0.06, 0);
      arm(j, 'L', 0.1, -0.44, 1.02, 0.0, -0.4, 1.2); arm(j, 'R', -0.12, 0.42, 1.1, -0.1, 0.38, 1.24); }
    else if (f === 1){ j.footR = [-0.1, 0.36, 0.06]; j.kneeR = [0.08, 0.26, 0.48]; j.footL = [0.2, -0.3, 0.2]; j.kneeL = [0.24, -0.2, 0.56]; drop(j, -0.08); for (const k of UPPER) j[k][1] -= 0.2*(j[k][2]/1.5); leanBody(j, 0.1, 0);
      arm(j, 'L', -0.14, -0.5, 1.12, -0.12, -0.44, 1.26); arm(j, 'R', 0.22, 0.34, 1.16, 0.06, 0.36, 1.24); }
    else { j.footL = [0.3, -0.34, 0.05]; j.kneeL = [0.24, -0.24, 0.48]; j.footR = [-0.34, 0.14, 0.26]; j.kneeR = [-0.06, 0.14, 0.5]; drop(j, -0.05); for (const k of UPPER) j[k][1] -= 0.16*(j[k][2]/1.5); leanBody(j, 0.16, 0);
      arm(j, 'L', -0.2, -0.46, 1.16, -0.16, -0.42, 1.28); arm(j, 'R', 0.26, 0.3, 1.2, 0.08, 0.34, 1.26); }
    return j; }],
  // a dribbling touch with the right foot: 0 the foot drawn back beside the ball, 1 the touch (the ball at the right
  // instep, 0.3 m ahead), 2 the step on after it. The head is over the ball throughout
  dribble: [3, f => { const j = skeleton();
    if (f === 0){ leg(j, 'L', 0.12, 0.05, 0.06); leg(j, 'R', -0.22, 0.14, 0.02); drop(j, -0.07); leanBody(j, 0.14, 0); arm(j, 'L', 0.16, -0.4, 1.06, 0.04, -0.38, 1.2); arm(j, 'R', -0.16, 0.42, 1.04, -0.1, 0.38, 1.2); }
    else if (f === 1){ leg(j, 'L', -0.04, 0.05, 0.05); leg(j, 'R', 0.3, 0.09, 0.08); j.footR[1] = 0.06; drop(j, -0.08); leanBody(j, 0.16, 0); arm(j, 'L', -0.12, -0.46, 1.08, -0.08, -0.4, 1.22); arm(j, 'R', 0.14, 0.44, 1.02, 0.04, 0.4, 1.2); }
    else { leg(j, 'L', -0.3, 0.12, 0.0); leg(j, 'R', 0.16, 0.05, 0.05); drop(j, -0.05); leanBody(j, 0.14, 0); arm(j, 'L', 0.2, -0.38, 1.1, 0.06, -0.36, 1.22); arm(j, 'R', -0.18, 0.4, 1.08, -0.1, 0.38, 1.22); }
    j.neck[0] += 0.03; j.head[0] += 0.07; j.head[2] -= 0.03; j.headTilt = 0.35; return j; }],
  // a defender in the wall: 0 set, the hands crossed low in front; 1 the jump, the body straight and the chin tucked
  walljump: [2, f => { const j = skeleton();
    if (f === 0){ j.footL = [0, -0.1, 0.05]; j.footR = [0, 0.1, 0.05]; j.kneeL = [0.12, -0.1, 0.46]; j.kneeR = [0.12, 0.1, 0.46]; drop(j, -0.08); leanBody(j, 0.04, 0); }
    else { j.footL = [-0.04, -0.09, 0.05]; j.footR = [-0.02, 0.09, 0.05]; j.kneeL = [0.02, -0.1, 0.5]; j.kneeR = [0.03, 0.1, 0.5]; lift(j, 0.34); j.footL[2] -= 0.04; j.footR[2] -= 0.04; j.head[0] -= 0.02; j.head[2] -= 0.02; }
    arm(j, 'L', 0.2, -0.05, f? 1.26 : 0.86, 0.14, -0.27, f? 1.5 : 1.12); arm(j, 'R', 0.21, 0.05, f? 1.24 : 0.84, 0.14, 0.27, f? 1.5 : 1.12); return j; }],
  // a throw-in: 0 the ball taken back behind the head, the back arched; 1 the release above the forehead; 2 the follow-through
  throwin: [3, f => { const j = skeleton();
    j.footL = [0.14, -0.1, 0.05]; j.kneeL = [0.16, -0.1, 0.5]; j.footR = [-0.2, 0.1, 0.05]; j.kneeR = [-0.06, 0.1, 0.5];
    if (f === 0){ leanBody(j, -0.16, 0); arm(j, 'L', -0.26, -0.12, 1.86, -0.02, -0.26, 1.78); arm(j, 'R', -0.26, 0.12, 1.86, -0.02, 0.26, 1.78); }
    else if (f === 1){ leanBody(j, 0.04, 0); arm(j, 'L', 0.2, -0.12, 2.02, 0.1, -0.26, 1.78); arm(j, 'R', 0.2, 0.12, 2.02, 0.1, 0.26, 1.78); }
    else { leanBody(j, 0.2, 0); j.footR = [-0.26, 0.1, 0.1]; arm(j, 'L', 0.56, -0.16, 1.5, 0.34, -0.28, 1.6); arm(j, 'R', 0.56, 0.16, 1.5, 0.34, 0.28, 1.6); }
    return j; }],
  // a bicycle kick, facing away from goal (the ball goes back over the head): 0 the take-off, the left leg thrown up;
  // 1 the body laid back in the air, the left leg high; 2 the scissor: the right foot strikes above the hips with the
  // body level; 3 the landing on the back and the hands
  bicycle: [4, f => { const j = skeleton();
    if (f === 0){ j.footR = [0.02, 0.1, 0.05]; j.kneeR = [0.16, 0.1, 0.46]; j.footL = [0.42, -0.1, 0.62]; j.kneeL = [0.3, -0.1, 0.9]; drop(j, -0.06); leanBody(j, -0.22, 0);
      arm(j, 'L', -0.2, -0.5, 1.2, -0.14, -0.42, 1.34); arm(j, 'R', -0.2, 0.5, 1.2, -0.14, 0.42, 1.34); return j; }
    // in the air: build the figure upright with the legs in their scissor, then lay it back about the hips and lift it
    if (f === 1){ j.footL = [0.5, -0.1, 0.86]; j.kneeL = [0.34, -0.1, 0.98]; j.footR = [0.1, 0.1, 0.36]; j.kneeR = [0.26, 0.1, 0.62]; arm(j, 'L', 0.0, -0.6, 1.3, 0.0, -0.44, 1.42); arm(j, 'R', 0.0, 0.6, 1.3, 0.0, 0.44, 1.42); pitch(j, 0.95, [0, 0.95]); lift(j, 0.2); return j; }
    if (f === 2){ j.footR = [0.62, 0.1, 0.98]; j.kneeR = [0.36, 0.1, 1.0]; j.footL = [0.26, -0.1, 0.5]; j.kneeL = [0.34, -0.1, 0.78]; arm(j, 'L', 0.0, -0.62, 1.24, 0.0, -0.46, 1.4); arm(j, 'R', 0.0, 0.62, 1.24, 0.0, 0.46, 1.4); pitch(j, 1.45, [0, 0.95]); lift(j, 0.25); return j; }
    j.footR = [0.44, 0.12, 0.7]; j.kneeR = [0.3, 0.12, 0.92]; j.footL = [0.3, -0.12, 0.4]; j.kneeL = [0.32, -0.12, 0.72]; arm(j, 'L', -0.1, -0.56, 1.0, -0.04, -0.44, 1.3); arm(j, 'R', -0.1, 0.56, 1.0, -0.04, 0.44, 1.3); pitch(j, 1.5, [0, 0.95]); lift(j, -0.72); return j; }],
  // a diving header: 0 the launch off the left foot, the body thrown forward; 1 the flight, level, the head at the
  // ball and the arms spread; 2 the landing on the chest and forearms
  diveheader: [3, f => { const j = skeleton();
    if (f === 0){ j.footL = [-0.3, -0.1, 0.05]; j.kneeL = [-0.02, -0.1, 0.4]; j.footR = [-0.5, 0.1, 0.4]; j.kneeR = [-0.16, 0.1, 0.5]; drop(j, -0.22); leanBody(j, 0.62, 0);
      for (const k of ['chest','neck','head','shL','shR']) j[k][2] -= 0.16; arm(j, 'L', 0.3, -0.5, 0.86, 0.34, -0.42, 1.02); arm(j, 'R', 0.3, 0.5, 0.86, 0.34, 0.42, 1.02); j.head[2] += 0.05; return j; }
    // level in the air: upright figure with the legs trailing, laid forward about the hips
    j.footL = [-0.06, -0.12, 0.08]; j.kneeL = [-0.02, -0.12, 0.5]; j.footR = [-0.12, 0.12, 0.12]; j.kneeR = [0.06, 0.12, 0.52];
    if (f === 1){ arm(j, 'L', 0.06, -0.62, 1.42, 0.04, -0.46, 1.44); arm(j, 'R', 0.06, 0.62, 1.42, 0.04, 0.46, 1.44); j.head[0] -= 0.1; j.head[2] += 0.02; pitch(j, -1.36, [0, 0.95]); lift(j, -0.2); return j; }
    arm(j, 'L', 0.16, -0.36, 1.7, 0.1, -0.42, 1.5); arm(j, 'R', 0.16, 0.36, 1.7, 0.1, 0.42, 1.5); j.head[0] -= 0.14; pitch(j, -1.5, [0, 0.95]); lift(j, -0.74); return j; }],
};
// ---- the pictures between the key pictures of a ball action (checkpoint 2 of the Blender library, 4 December 2026) ----
// The game shows a pass in four pictures, a volley and a header in three, a touch, a slide and getting up in two. Each
// key picture is the game's own and appears at exactly the moment it always did, so the ball is struck where and when it
// was. Between two key pictures the Blender library has one more, half way: every joint midway between the two. It is
// shown for the last instant of the earlier one (src/matchday/iso-moves.js). name_b, frame i, lies between frames i and
// i + 1 of name.
const BETWEEN = { kick: 3, shoot: 3, volley: 2, header: 2, receive: 1, slide: 1, getup: 1, dive: 2, parry: 1, catch: 1, kneeslide: 1 };   // the last four from checkpoint 3: a goalkeeper's dive, parry and catch, and the knee slide
// (A leg does not shrink as it swings: its foot is put half way round the arc about the hip, by angle and by reach, and the
// knee is found from the thigh's and the shin's own lengths, bending forward.)
const midway = (p, q) => {
  const j = {}; for (const k of Object.keys(p)) j[k] = Array.isArray(p[k])? p[k].map((x, i) => (x + q[k][i])/2) : p[k];
  for (const s of ['L', 'R']){
    const hip = j['hip'+s]; const pol = (h, f) => [Math.atan2(f[0] - h[0], h[2] - f[2]), Math.hypot(f[0] - h[0], f[2] - h[2])];
    const a = pol(p['hip'+s], p['foot'+s]), b = pol(q['hip'+s], q['foot'+s]); const len = k => (Math.hypot(p['knee'+s][0] - p[k[0]+s][0], p['knee'+s][2] - p[k[0]+s][2]) + Math.hypot(q['knee'+s][0] - q[k[0]+s][0], q['knee'+s][2] - q[k[0]+s][2]))/2;
    const L1 = len(['hip']), L2 = len(['foot']); const ang = (a[0] + b[0])/2, d = Math.min((a[1] + b[1])/2, L1 + L2 - 1e-6); const ux = Math.sin(ang), uz = -Math.cos(ang);
    j['foot'+s] = [hip[0] + d*ux, j['foot'+s][1], Math.max(hip[2] + d*uz, Math.min(p['foot'+s][2], q['foot'+s][2]))];   // never lower than it is in either key picture
    const along = (L1*L1 - L2*L2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, L1*L1 - along*along));
    j['knee'+s] = [hip[0] + along*ux + h*Math.cos(ang), j['knee'+s][1], Math.max(hip[2] + along*uz + h*Math.sin(ang), Math.min(p['knee'+s][2], q['knee'+s][2]))];
  }
  return j;
};
for (const [pose, n] of Object.entries(BETWEEN)) NEW[pose + '_b'] = [n, f => midway(SP.pose(pose, f), SP.pose(pose, f + 1))];
// ---- stage B2 (5 December 2026): the goalkeeper's way down to a low save and his waist-height parry, and the free kick's
// wall, its jump, placing the ball and waiting to take it. Their skeletons are the game's own (src/matchday/iso-moves.js),
// asked of the game here so that there is one source and the two cannot drift apart.
require(path.resolve(__dirname, '../../../src/matchday/iso-moves.js'));
for (const [pose, n] of Object.entries(MD.isoMoves.B2)) NEW[pose] = [n, f => MD.isoMoves.source(pose, f)];
// the close of stage B3 (5 December 2026): the full-length dive and carrying the ball, the same way
for (const [pose, n] of Object.entries(MD.isoMoves.B3)) NEW[pose] = [n, f => MD.isoMoves.source(pose, f)];
// stage C1 (6 December 2026): the sprint, the dribbling touch, the feint, the turn back, the jockey and the beaten lunge, the same way
for (const [pose, n] of Object.entries(MD.isoMoves.C1)) NEW[pose] = [n, f => MD.isoMoves.source(pose, f)];
// stage C2a (6 December 2026): the chest and the thigh, the same way
for (const [pose, n] of Object.entries(MD.isoMoves.C2)) NEW[pose] = [n, f => MD.isoMoves.source(pose, f)];
// Stage D, D-a (9 December 2026): the referee's raised arm and the linesman with his flag, the same way (their flag: tools/blender-library/officials_figure.py)
for (const [pose, n] of Object.entries(MD.isoMoves.D)) NEW[pose] = [n, f => MD.isoMoves.source(pose, f)];
// ---- Stage D, D-b (10 December 2026): squaring up and the push, the linesman's flag waved, the referee's play on (src/matchday/iso-moves.js, DB)
for (const [pose, n] of Object.entries(MD.isoMoves.DB)) NEW[pose] = [n, f => MD.isoMoves.source(pose, f)];
// ---- Stage Q, Q-b1, second iteration (12 December 2026): the longer-stride walk, jog, run and sprint, and the stop from a walk (src/matchday/iso-moves.js, Q)
for (const [pose, n] of Object.entries(MD.isoMoves.Q)) NEW[pose] = [n, f => MD.isoMoves.source(pose, f)];
// ---- Stage Q, Q-b1, the closeout (13 December 2026): the full set of longer strides: the trot, the sprint start, the walk and the jog with the ball in the hands, a long throw's run-up, the linesman's run at a jog and at a run (src/matchday/iso-moves.js, QX)
for (const [pose, n] of Object.entries(MD.isoMoves.QX)) NEW[pose] = [n, f => MD.isoMoves.source(pose, f)];
const out = { headings: {}, dirs: PR.DIRS, poses: {}, new: {} };
for (const d of PR.DIRS) out.headings[d] = SP.HEADING[d];
for (const [pose, n] of Object.entries(SP.POSES)) for (let f=0; f<n; f++) out.poses[pose+':'+f] = { pose, frame: f, joints: SP.pose(pose, f) };
for (const [pose, [n, fn]] of Object.entries(NEW)){ out.new[pose] = n; for (let f=0; f<n; f++) out.poses[pose+':'+f] = { pose, frame: f, joints: fn(f) }; }
process.stdout.write(JSON.stringify(out));
