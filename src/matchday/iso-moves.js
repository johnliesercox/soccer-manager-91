// ============================================================================
//  Matchday: the movement of the Blender player library (Milestone 4, Stage R)
//
//  A style of art may bring its own pictures for walking, running and the
//  first steps of a sprint (the Blender library, style D, does: an eight-frame
//  walk, a twelve-frame run and a six-frame sprint start; its sheet's index
//  says so). This module holds what the view needs in order to draw them:
//
//    the three skeletons, so that tools can measure where the feet are
//    (tools/foot-slip.js) and the generated figure can stand in for a picture
//    that has not arrived. They are the ones the pictures were rendered from
//    (tools/visual-rnd/stage-r/poses-r.js; test-blender-library.js holds the
//    two in step);
//
//    which picture a moving man is shown in: the frame by the distance he has
//    covered, exactly as the game already does it, and the sprint start when he
//    has just put on speed.
//
//  A style without such pictures (the painted library, style E) is drawn as it
//  always was: active() is null and nothing here is used. Presentation only:
//  nothing reads a clock or a random number, and nothing is stored.
// ============================================================================
(function(root){
  const MD = root.Matchday; if (!MD || !MD.isoSprites) return;
  const SP = MD.isoSprites;
  const skeleton = () => SP.pose('idle', 0);     // idle is the bare skeleton
  function leg(j, side, f, z, kneeAhead){ const hip = j['hip'+side]; j['foot'+side] = [f, hip[1], z]; j['knee'+side] = [(hip[0]+f)/2 + (kneeAhead||0), hip[1], (hip[2]+z)/2 + 0.02]; }
  function arm(j, side, f, s, z, elF, elS, elZ){ j['hand'+side] = [f, s, z]; j['el'+side] = [elF, elS, elZ]; }
  const UPPER = ['pelvis','chest','neck','head','shL','shR','elL','elR','handL','handR'];
  function leanBody(j, f, dz){ for (const k of UPPER){ j[k][0] += f*(j[k][2]/1.5); j[k][2] += dz||0; } }
  const drop = (j, dz) => { for (const k of UPPER.concat(['hipL','hipR'])) j[k][2] += dz; };
  // the run: a foot lands ahead, travels back at an even rate while it is on the ground, folds up behind and drives through
  function strideLeg(u, reach){
    u = ((u % 1) + 1) % 1; const K = [ [0, reach, 0.05, 0.02], [0.15, 0.06, 0.05, 0.05], [0.35, -reach, 0.07, 0.0], [0.5, -reach*0.75, 0.34, -0.05], [0.7, 0.12, 0.3, 0.2], [0.9, reach*0.95, 0.14, 0.1], [1, reach, 0.05, 0.02] ];
    for (let i=0;i<K.length-1;i++) if (u <= K[i+1][0]){ const a = K[i], b = K[i+1], t = (u - a[0])/(b[0] - a[0]), s = t*t*(3 - 2*t), e = (i < 2)? t : s;
      return [a[1] + (b[1]-a[1])*e, a[2] + (b[2]-a[2])*s, a[3] + (b[3]-a[3])*s]; }
    return [reach, 0.05, 0.02];
  }
  function stride(frame, n, reach, lean, armSwing){
    const u = frame/n, j = skeleton(); const L = strideLeg(u, reach), Rr = strideLeg(u + 0.5, reach);
    leg(j, 'L', L[0], L[1], L[2]); leg(j, 'R', Rr[0], Rr[1], Rr[2]);
    const a = Math.sin((u - 0.02)*Math.PI*2)*armSwing;
    arm(j, 'L', -a + 0.06, -0.27, 1.12 + 0.1*Math.max(0, -a/armSwing), -0.45*a - 0.06, -0.31, 1.22);
    arm(j, 'R', a + 0.06, 0.27, 1.12 + 0.1*Math.max(0, a/armSwing), 0.45*a - 0.06, 0.31, 1.22);
    const bob = 0.035*Math.cos(u*Math.PI*4); leanBody(j, lean, -0.03 + bob); return j;
  }
  // the walk: the same foot lands at the same point of the cycle as in the run (so a man going from a walk to a run does
  // not change feet), stays down for six tenths of the cycle, then lifts a little and swings through
  function walkLeg(u, reach){
    u = ((u % 1) + 1) % 1; const K = [ [0, reach, 0.05, 0.0], [0.6, -reach, 0.05, 0.0], [0.8, -0.02, 0.13, 0.08], [1, reach, 0.05, 0.0] ];
    for (let i=0;i<K.length-1;i++) if (u <= K[i+1][0]){ const a = K[i], b = K[i+1], t = (u - a[0])/(b[0] - a[0]), s = t*t*(3 - 2*t), e = (i < 1)? t : s;
      return [a[1] + (b[1]-a[1])*e, a[2] + (b[2]-a[2])*(i===1? Math.sin(t*Math.PI/2) : i===2? 1 - Math.sin((1 - t)*Math.PI/2) : s), a[3] + (b[3]-a[3])*s]; }
    return [reach, 0.05, 0.0];
  }
  const WALK_TURN = 0.165;   // how far round its own cycle the walk's first frame is, so that the same foot leads in the walk and in the run at every point of the game's cycle
  function walk8(frame){
    const u = frame/8 + WALK_TURN, j = skeleton(); const L = walkLeg(u, 0.3), Rr = walkLeg(u + 0.5, 0.3);
    leg(j, 'L', L[0], L[1], L[2]); leg(j, 'R', Rr[0], Rr[1], Rr[2]);
    const a = 0.11*Math.cos(u*Math.PI*2);
    arm(j, 'L', -a + 0.04, -0.3, 0.98, -0.4*a + 0.01, -0.32, 1.2); arm(j, 'R', a + 0.04, 0.3, 0.98, 0.4*a + 0.01, 0.32, 1.2);
    leanBody(j, 0.03, -0.02 - 0.015*Math.cos(u*Math.PI*4)); return j;
  }
  // ---- the picture half way between two key pictures of a ball action ----
  // The game shows a pass in four pictures, a volley and a header in three, a touch, a slide and getting up in two. Each
  // key picture is the game's own and appears at exactly the moment it always did, so the ball is struck where and when it
  // was. A style may hold one more between each two (name_b, frame i, between frames i and i + 1 of name): every joint
  // midway, except that a leg does not shrink as it swings: its foot is put half way round the arc about the hip and the
  // knee is found from the thigh's and the shin's own lengths. (The same function as tools/visual-rnd/stage-r/poses-r.js.)
  const BETWEEN = { kick: 3, shoot: 3, volley: 2, header: 2, receive: 1, slide: 1, getup: 1, dive: 2, parry: 1, catch: 1, kneeslide: 1 };   // the last four from checkpoint 3: a goalkeeper's dive, parry and catch, and the knee slide
  const midway = (p, q) => {
    const j = {}; for (const k of Object.keys(p)) j[k] = Array.isArray(p[k])? p[k].map((x, i) => (x + q[k][i])/2) : p[k];
    for (const s of ['L', 'R']){
      const hip = j['hip'+s]; const pol = (h, f) => [Math.atan2(f[0] - h[0], h[2] - f[2]), Math.hypot(f[0] - h[0], f[2] - h[2])];
      const a = pol(p['hip'+s], p['foot'+s]), b = pol(q['hip'+s], q['foot'+s]); const len = k => (Math.hypot(p['knee'+s][0] - p[k[0]+s][0], p['knee'+s][2] - p[k[0]+s][2]) + Math.hypot(q['knee'+s][0] - q[k[0]+s][0], q['knee'+s][2] - q[k[0]+s][2]))/2;
      const L1 = len(['hip']), L2 = len(['foot']); const ang = (a[0] + b[0])/2, d = Math.min((a[1] + b[1])/2, L1 + L2 - 1e-6); const ux = Math.sin(ang), uz = -Math.cos(ang);
      j['foot'+s] = [hip[0] + d*ux, j['foot'+s][1], Math.max(hip[2] + d*uz, Math.min(p['foot'+s][2], q['foot'+s][2]))];
      const along = (L1*L1 - L2*L2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, L1*L1 - along*along));
      j['knee'+s] = [hip[0] + along*ux + h*Math.cos(ang), j['knee'+s][1], Math.max(hip[2] + along*uz + h*Math.sin(ang), Math.min(p['knee'+s][2], q['knee'+s][2]))];
    }
    return j;
  };
  // the skeletons by the names the pictures were rendered under, with their frame counts
  const SOURCE = { walk8: [8, walk8], stride: [12, f => stride(f, 12, 0.36, 0.12, 0.3)], accel: [6, f => { const j = stride(f, 6, 0.26, 0.3, 0.36); drop(j, -0.07); j.head[0] -= 0.03; j.head[2] += 0.02; return j; }] };
  for (const name of Object.keys(BETWEEN)) SOURCE[name + '_b'] = [BETWEEN[name], f => midway(SP.pose(name, f), SP.pose(name, f + 1))];
  const RENDERED_AS = { walk: 'walk8' };          // the library's walk is its own eight-frame walk, not the game's four-frame one

  // ---- stage B2 (5 December 2026): pictures that only the Blender library has ----
  // John, 5 December 2026: a goalkeeper's low save needs "an appropriate dive, hand contact and subsequent recovery", and
  // "Yes please, add in the third waist-height parry picture". And the free kick needs men in a wall, a man placing the
  // ball and a man waiting to take it. The painted library has none of these and is drawn as it always was.
  //   lowdive    on his way down to a low save: between the ready stance and the full stretch along the ground
  //   parrymid   the parry at waist height: the same dive, lower, the saving hand 0.95 m up (the high parry's is 1.47 m,
  //              the low one's 0.42 m)
  //   wall       standing in a wall: feet together, hands held low in front
  //   wallup     the wall jumping: 0 crouched to spring, 1 in the air, straight, arms across the chest (the name walljump is a trial pose of Stage R and is left as it was)
  //   place      down on one knee, a hand on the ball, placing it
  //   ready      waiting to take it: feet apart, hands at his waist
  const B2 = {
    lowdive: [1, () => midway(SP.pose('set', 0), SP.pose('parry', 1))],
    parrymid: [1, () => { const j = SP.pose('parry', 0); for (const k of Object.keys(j)) if (Array.isArray(j[k])) j[k][2] -= 0.30; j.handR = [1.25, 0.12, 0.95]; j.elR = [0.95, 0.2, 0.84]; return j; }],
    wall: [1, () => wallMan()],
    wallup: [2, f => { const j = wallMan();
      if (f===0){ drop(j, -0.14); j.kneeL = [0.17, -0.08, 0.43]; j.kneeR = [0.17, 0.08, 0.43]; leanBody(j, 0.05, 0); return j; }
      j.footL = [-0.03, -0.07, 0.13]; j.footR = [-0.03, 0.07, 0.13]; j.kneeL = [0, -0.08, 0.55]; j.kneeR = [0, 0.08, 0.55];
      arm(j, 'L', 0.16, 0.0, 1.22, 0.13, -0.25, 1.2); arm(j, 'R', 0.17, -0.02, 1.3, 0.13, 0.25, 1.22); j.head[2] += 0.02; return j; }],
    place: [1, () => { const j = skeleton();
      j.pelvis = [-0.03, 0, 0.5]; j.hipL = [-0.03, -0.11, 0.52]; j.hipR = [-0.03, 0.11, 0.52];
      j.kneeR = [0.41, 0.15, 0.47]; j.footR = [0.3, 0.16, 0.05]; j.kneeL = [0.02, -0.15, 0.09]; j.footL = [-0.42, -0.16, 0.07];
      j.chest = [0.3, 0, 0.74]; j.neck = [0.45, 0, 0.85]; j.head = [0.59, 0, 0.99]; j.shL = [0.37, -0.27, 0.76]; j.shR = [0.37, 0.27, 0.76];
      arm(j, 'R', 0.63, 0.09, 0.3, 0.52, 0.22, 0.55); arm(j, 'L', 0.16, -0.2, 0.5, 0.2, -0.36, 0.56); return j; }],
    ready: [1, () => { const j = skeleton(); j.footL = [0.02, -0.17, 0.05]; j.footR = [-0.02, 0.17, 0.05]; j.kneeL = [0.02, -0.14, 0.5]; j.kneeR = [0, 0.14, 0.5];
      arm(j, 'L', 0.03, -0.22, 1.04, -0.03, -0.42, 1.24); arm(j, 'R', 0.03, 0.22, 1.04, -0.03, 0.42, 1.24); return j; }],
  };
  function wallMan(){ const j = skeleton(); j.footL = [0, -0.07, 0.05]; j.footR = [0, 0.07, 0.05]; j.kneeL = [0.02, -0.08, 0.5]; j.kneeR = [0.02, 0.08, 0.5];
    j.shL[1] = -0.27; j.shR[1] = 0.27; arm(j, 'L', 0.13, -0.06, 1.01, 0.06, -0.24, 1.21); arm(j, 'R', 0.13, 0.06, 1.01, 0.06, 0.24, 1.21); j.head[0] += 0.02; j.head[2] -= 0.02; return j; }
  for (const k of Object.keys(B2)) SOURCE[k] = B2[k];
  // ---- the close of stage B3 (John, 5 December 2026, 18:43): two additions to the library, on the locked model ----
  // "the full-length goalkeeper dive ... natural take-off, extension, hand contact, landing and recovery", reusable for
  // penalties, the shoot-out, free kicks and spectacular saves in open play; and "players carrying the ball in their hands",
  // picking it up and carrying it, reusable for free kicks, corners and throw-ins. Each limb keeps its length: an arm or a
  // leg is laid along a direction from its shoulder or hip (reach), the elbow or the knee a little bent towards `bend`.
  //   fulldive   0 the take-off, off the far foot, the body thrown sideways and the arms swinging up; 1 rising, the body
  //              climbing at a quarter turn, the arms beyond the head; 2 full length in the air, level, both arms stretched
  //              past the head and the top hand ahead (the hand meets the ball here: the renderer lifts him to its height);
  //              3 the landing, along the ground on his side, the arms still out; 4 gathering himself, the knees drawn up
  //              and an elbow under him, before he gets up (the game's own getting up follows)
  //   pickup     bending to the ball at his feet, both hands on it
  //   carry      standing with the ball held in both hands at the waist
  //   carrywalk  walking with it, the legs of the library's walk (eight frames)
  const LIMB = { upper: 0.3, fore: 0.28, thigh: 0.45, shin: 0.45 };
  const unitV = v => { const n = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0]/n, v[1]/n, v[2]/n]; };
  const along = (p, u, d) => [p[0] + u[0]*d, p[1] + u[1]*d, p[2] + u[2]*d];
  function reach(j, kind, side, dir, bend){
    const top = kind==='arm'? j['sh'+side] : j['hip'+side], L1 = kind==='arm'? LIMB.upper : LIMB.thigh, L2 = kind==='arm'? LIMB.fore : LIMB.shin;
    const u = unitV(dir), b = bend || [0, 0, 0]; const mid = along(along(top, u, L1), b, 0.06);   // the joint pushed a little off the straight line
    const u2 = unitV([top[0] + u[0]*(L1 + L2) - mid[0], top[1] + u[1]*(L1 + L2) - mid[1], top[2] + u[2]*(L1 + L2) - mid[2]]);
    const end = along(mid, u2, L2);
    if (kind==='arm'){ j['el'+side] = mid; j['hand'+side] = end; } else { j['knee'+side] = mid; j['foot'+side] = end; }
  }
  // a trunk laid along a direction from the pelvis: chest, neck, head and the shoulders and hips across it
  function trunk(j, pelvis, dir, across){
    const u = unitV(dir), s = unitV(across || [0, 1, 0]); j.pelvis = pelvis.slice();
    j.chest = along(pelvis, u, 0.43); j.neck = along(pelvis, u, 0.63); j.head = along(pelvis, u, 0.84);
    const shc = along(pelvis, u, 0.54); j.shL = along(shc, s, -0.27); j.shR = along(shc, s, 0.27);
    j.hipL = along(pelvis, s, -0.11); j.hipR = along(pelvis, s, 0.11);
  }
  const holdBall = j => { arm(j, 'L', 0.3, -0.11, 1.02, 0.12, -0.27, 1.12); arm(j, 'R', 0.3, 0.11, 1.02, 0.12, 0.27, 1.12); return j; };   // the hands round a ball held at the waist, in front of him
  const B3 = {
    fulldive: [5, f => { const j = skeleton();
      if (f===0){ trunk(j, [0.12, 0, 0.8], [0.62, 0, 0.78]);
        reach(j, 'leg', 'L', [-0.22, -0.18, -1], [0.6, 0, 0.3]); reach(j, 'leg', 'R', [0.55, 0.05, -0.55], [0.5, 0, 0.6]);
        reach(j, 'arm', 'L', [0.75, 0.05, 0.62], [0, -0.3, -0.4]); reach(j, 'arm', 'R', [0.8, 0.08, 0.56], [0, 0.3, -0.4]); return j; }
      if (f===1){ trunk(j, [0.15, 0, 0.98], [0.9, 0, 0.42]);
        reach(j, 'leg', 'L', [-0.85, -0.05, -0.55], [0, 0, -0.5]); reach(j, 'leg', 'R', [-0.7, 0.08, -0.72], [0.4, 0, -0.2]);
        reach(j, 'arm', 'L', [0.88, 0.02, 0.48], [0, -0.3, -0.2]); reach(j, 'arm', 'R', [0.9, 0.05, 0.42], [0, 0.3, -0.2]); return j; }
      if (f===2){ trunk(j, [0.18, 0, 0.88], [1, 0, 0.06], [0, 0.96, 0.28]);
        reach(j, 'leg', 'L', [-1, -0.03, -0.1]); reach(j, 'leg', 'R', [-1, 0.04, -0.16], [0, 0, -0.3]);
        reach(j, 'arm', 'L', [1, 0.06, 0.2]); reach(j, 'arm', 'R', [1, -0.04, 0.02]); return j; }
      if (f===3){ trunk(j, [0.18, 0, 0.24], [1, 0, 0.04], [0, 0.6, 0.8]);
        reach(j, 'leg', 'L', [-1, -0.05, -0.08], [0, 0, 0.3]); reach(j, 'leg', 'R', [-0.85, 0.35, -0.1], [0.3, 0.5, 0]);
        reach(j, 'arm', 'L', [1, 0.1, -0.02], [0, 0, 0.4]); reach(j, 'arm', 'R', [0.95, -0.15, -0.1], [0, 0, 0.4]); return j; }
      trunk(j, [0.05, 0, 0.32], [0.86, 0, 0.5], [0, 0.8, 0.6]);
      reach(j, 'leg', 'L', [0.3, -0.2, -0.95], [0.8, 0, 0.2]); reach(j, 'leg', 'R', [-0.6, 0.2, -0.75], [0.7, 0, 0.3]);
      reach(j, 'arm', 'L', [0.35, -0.1, -0.94], [0.4, 0, 0]); reach(j, 'arm', 'R', [0.7, 0.3, -0.62], [0.3, 0, 0.3]); return j; }],
    pickup: [1, () => { const j = skeleton(); trunk(j, [-0.08, 0, 0.62], [0.78, 0, 0.62]);
      j.footL = [0.08, -0.15, 0.05]; j.footR = [-0.1, 0.15, 0.05]; j.kneeL = [0.3, -0.16, 0.38]; j.kneeR = [0.16, 0.16, 0.36];
      arm(j, 'L', 0.48, -0.08, 0.14, 0.42, -0.24, 0.5); arm(j, 'R', 0.48, 0.08, 0.14, 0.42, 0.24, 0.5); return j; }],
    carry: [1, () => holdBall(skeleton())],
    carrywalk: [8, f => holdBall(walk8(f))],
  };
  for (const k of Object.keys(B3)) SOURCE[k] = B3[k];
  // ---- stage C1 (John, 6 December 2026): running with the ball and taking men on, and a sprint of its own ----
  //   sprint     ten frames: the run's cycle with a longer reach, more lean and a stronger arm drive, for a man flat out (so
  //              that the ground each stride covers is a sprinter's, and the feet do not slide under him)
  //   touch      the dribbling touch: running, the leading foot reaching forward low to push the ball on
  //   feint      0 the dip: the weight dropped onto the outside foot, the shoulder going one way; 1 the cut: pushing off it
  //              the other way, the body low and leaning into the new line
  //   turn       turning back with the ball: the sole on top of it, dragging it back, the body coming round
  //   jockey     four frames: the defender's shuffle, side-on and low, knees bent, arms a little out, the feet stepping
  //              without crossing
  //   lunge      the beaten lunge: low and stretched, one leg thrust out sideways at the ball that has gone
  const C1 = {
    sprint: [10, f => { const j = stride(f, 10, 0.5, 0.24, 0.44); return j; }],
    touch: [1, () => { const j = stride(3, 12, 0.36, 0.16, 0.26); reach(j, 'leg', 'R', [0.44, 0.05, -0.9], [0.4, 0, 0.25]); return j; }],
    feint: [2, f => { const j = skeleton();
      if (f===0){ trunk(j, [0, 0.06, 0.86], [0.18, 0.22, 0.96], [0, 0.97, -0.24]);
        reach(j, 'leg', 'L', [0.05, -0.12, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [0.18, 0.5, -0.86], [0.4, 0, 0.3]);
        reach(j, 'arm', 'L', [0.1, -0.7, -0.5], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.2, 0.5, -0.7], [0, 0, 0.3]); return j; }
      trunk(j, [0.06, -0.05, 0.84], [0.4, -0.3, 0.86], [0, 0.95, 0.3]);
      reach(j, 'leg', 'L', [0.35, -0.3, -0.9], [0.5, 0, 0.2]); reach(j, 'leg', 'R', [-0.2, 0.45, -0.86], [0.4, 0, 0.3]);
      reach(j, 'arm', 'L', [0.3, -0.75, -0.4], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.2, 0.6, -0.6], [0, 0, 0.3]); return j; }],
    turn: [1, () => { const j = skeleton(); trunk(j, [-0.04, 0, 0.9], [-0.1, 0.1, 1], [0.3, 0.95, 0]);
      reach(j, 'leg', 'L', [-0.05, -0.12, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [0.55, 0.08, -0.84], [0.4, 0, 0.4]);
      reach(j, 'arm', 'L', [-0.2, -0.6, -0.7], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.3, 0.55, -0.7], [0, 0, 0.3]); return j; }],
    jockey: [4, f => { const j = skeleton(); const u = f/4, sw = 0.14*Math.sin(u*Math.PI*2), up = 0.05*Math.max(0, Math.cos(u*Math.PI*2));
      trunk(j, [0, 0, 0.82], [0.22, 0, 0.97], [0.26, 0.96, 0]);
      reach(j, 'leg', 'L', [0.12 + sw*0.5, -0.32 - sw, -0.94 + up], [0.6, 0, 0]); reach(j, 'leg', 'R', [-0.1 - sw*0.5, 0.34 - sw, -0.94 + (0.05 - up)], [0.6, 0, 0]);
      reach(j, 'arm', 'L', [0.25, -0.55, -0.8], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.25, 0.55, -0.8], [0, 0, 0.3]); return j; }],
    lunge: [1, () => { const j = skeleton(); trunk(j, [0, -0.05, 0.62], [0.3, 0.25, 0.92], [0, 0.95, -0.3]);
      j.kneeL = [0.38, -0.2, 0.42]; j.footL = [0.14, -0.24, 0.05]; reach(j, 'leg', 'R', [0.35, 0.86, -0.36], [0, 0, 0.5]);
      reach(j, 'arm', 'L', [-0.2, -0.75, 0.1], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.25, 0.5, -0.5], [0, 0, 0.3]); return j; }],
  };
  for (const k of Object.keys(C1)) SOURCE[k] = C1[k];
  // ---- stage C2a (John, 6 December 2026): a dropping ball controlled on the chest or the thigh ----
  //   chest      0 meeting it: leaning back from the hips, the chest out under the ball, the arms out wide for balance and the
  //              knees a little bent; 1 the cushion: the body coming forward over it as it drops, the arms lowering
  //   thigh      0 meeting it: the thigh raised level in front of him, the standing leg a little bent, the arms out; 1 the leg
  //              coming down as the ball drops to his feet
  const C2 = {
    chest: [2, f => { const j = skeleton();
      if (f===0){ trunk(j, [-0.04, 0, 0.9], [-0.3, 0, 0.95]);
        reach(j, 'leg', 'L', [0.12, -0.08, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [-0.1, 0.06, -1], [0.5, 0, 0]);
        reach(j, 'arm', 'L', [-0.15, -0.85, -0.5], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.15, 0.85, -0.5], [0, 0, 0.3]); return j; }
      trunk(j, [0, 0, 0.91], [0.1, 0, 0.99]);
      reach(j, 'leg', 'L', [0.08, -0.08, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [-0.08, 0.06, -1], [0.5, 0, 0]);
      reach(j, 'arm', 'L', [0.05, -0.6, -0.8], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.05, 0.6, -0.8], [0, 0, 0.3]); return j; }],
    thigh: [2, f => { const j = skeleton(); trunk(j, [-0.02, 0, 0.93], [-0.12, 0, 0.99]);
      reach(j, 'leg', 'L', [0.02, -0.05, -1], [0.4, 0, 0]);
      if (f===0){ j.kneeR = [0.42, 0.13, 0.82]; j.footR = [0.3, 0.14, 0.38]; } else { j.kneeR = [0.3, 0.13, 0.62]; j.footR = [0.22, 0.14, 0.18]; }
      reach(j, 'arm', 'L', [0.05, -0.8, -0.55], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.05, 0.8, -0.55], [0, 0, 0.3]); return j; }],
  };
  // ---- stage C2b (John, 6 December 2026): the throw-in ----
  //   throw      0 the ball taken back behind the head, both hands on it, the front foot forward, the body arched a little back;
  //              1 the release: arms coming over, the ball leaving above the head; 2 the follow-through, arms forward and down.
  //              Both feet stay on the ground throughout (the law).
  //   throwrun   six frames: the run-up of a long throw, the legs of a jog, the ball held above the head in both hands
  const throwLegs = j => { reach(j, 'leg', 'L', [0.27, -0.02, -0.96], [0.5, 0, 0]); reach(j, 'leg', 'R', [-0.22, 0.02, -0.97], [0.5, 0, 0]); return j; };
  C2.throw = [3, f => { const j = skeleton();
    if (f===0){ trunk(j, [0, 0, 0.92], [-0.2, 0, 0.98]); throwLegs(j); reach(j, 'arm', 'L', [-0.35, 0.22, 0.91], [0, -0.4, 0]); reach(j, 'arm', 'R', [-0.35, -0.22, 0.91], [0, 0.4, 0]); return j; }
    if (f===1){ trunk(j, [0, 0, 0.92], [0.08, 0, 1]); throwLegs(j); reach(j, 'arm', 'L', [0.38, 0.18, 0.91], [0, -0.3, 0]); reach(j, 'arm', 'R', [0.38, -0.18, 0.91], [0, 0.3, 0]); return j; }
    trunk(j, [0.02, 0, 0.9], [0.32, 0, 0.95]); throwLegs(j); reach(j, 'arm', 'L', [0.9, 0.12, -0.1], [0, -0.3, 0.3]); reach(j, 'arm', 'R', [0.9, -0.12, -0.1], [0, 0.3, 0.3]); return j; }];
  C2.throwrun = [6, f => { const j = stride(f*2, 12, 0.36, 0.16, 0.26); reach(j, 'arm', 'L', [0.05, 0.2, 0.98], [0, -0.4, 0]); reach(j, 'arm', 'R', [0.05, -0.2, 0.98], [0, 0.4, 0]); return j; }];
  // ---- stage C2c (John, 6 December 2026, 22:17): finishes and headers. In each, frame 1 is the contact ----
  //   chip      0 the standing foot planted beside the ball, the kicking leg drawn back, the body over it; 1 the foot under the
  //             ball, the body leaning back; 2 a short, high follow-through
  //   glance    a header met off the side of the head, the head turned (the header's own three pictures, the head and the
  //             neck turned to his right): a glancing header, or a flick on with the ball carrying on past him
  //   divehead  0 the take-off, thrown forward off one foot; 1 flat out in the air, the head on the ball about 0.6 m up, the
  //             arms by his sides; 2 down on his chest, the hands taking his weight (then he gets up: the game's getup)
  //   bicycle   facing away from the goal: 0 the take-off, leaning back, the other leg swung up; 1 on his back in the air,
  //             the kicking leg straight up meeting the ball about 1.65 m up above his chest; 2 coming down; 3 landed on his
  //             back and hands (then the getup)
  const C2C = {
    chip: [3, f => { const j = skeleton();
      if (f===0){ trunk(j, [0, 0, 0.92], [0.12, 0, 1]); reach(j, 'leg', 'L', [0.02, -0.1, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [-0.55, 0.02, -0.78], [0.3, 0, 0.3]);
        reach(j, 'arm', 'L', [0.3, -0.85, -0.35], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.2, 0.85, -0.45], [0, 0, 0.3]); return j; }
      if (f===1){ trunk(j, [-0.04, 0, 0.9], [-0.28, 0, 1]); reach(j, 'leg', 'L', [0.05, -0.1, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [0.5, 0.02, -0.86], [0.4, 0, 0.2]);
        reach(j, 'arm', 'L', [0.1, -0.9, -0.25], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.1, 0.9, -0.3], [0, 0, 0.3]); return j; }
      trunk(j, [-0.06, 0, 0.9], [-0.32, 0, 1]); reach(j, 'leg', 'L', [0.06, -0.1, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [0.85, 0.02, -0.25], [0, 0, 0.5]);
      reach(j, 'arm', 'L', [0.15, -0.9, -0.2], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.15, 0.9, -0.25], [0, 0, 0.3]); return j; }],
    glance: [3, f => { const j = SP.pose('header', f); const turn = f===1? 0.09 : f===0? 0.03 : 0.05;
      j.head = [j.head[0] - 0.05, j.head[1] + turn, j.head[2] - 0.02]; j.neck = [j.neck[0] - 0.02, j.neck[1] + turn*0.5, j.neck[2]]; return j; }],
    divehead: [3, f => { const j = skeleton();
      if (f===0){ trunk(j, [0.12, 0, 0.82], [1, 0, 0.45]); reach(j, 'leg', 'L', [-0.35, -0.1, -0.94], [0.5, 0, 0]); reach(j, 'leg', 'R', [-0.75, 0.1, -0.5], [0, 0, -0.4]);
        reach(j, 'arm', 'L', [0.35, -0.3, -0.9], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.35, 0.3, -0.9], [0, 0, 0.3]); return j; }
      if (f===1){ trunk(j, [0, 0, 0.55], [1, 0, 0.08]); reach(j, 'leg', 'L', [-1, -0.08, 0.04]); reach(j, 'leg', 'R', [-1, 0.08, 0.12], [0, 0, 0.2]);
        reach(j, 'arm', 'L', [-0.85, -0.25, -0.3], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.85, 0.25, -0.3], [0, 0, 0.3]); return j; }
      trunk(j, [0, 0, 0.2], [1, 0, 0.06]); reach(j, 'leg', 'L', [-1, -0.08, -0.12]); reach(j, 'leg', 'R', [-1, 0.08, -0.1]);
      reach(j, 'arm', 'L', [0.45, -0.4, -0.8], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.45, 0.4, -0.8], [0, 0, 0.3]); return j; }],
    bicycle: [4, f => { const j = skeleton();
      if (f===0){ trunk(j, [0, 0, 1.0], [-0.42, 0, 1]); reach(j, 'leg', 'L', [0.75, -0.08, 0.15], [0, 0, 0.4]); reach(j, 'leg', 'R', [0.1, 0.1, -1], [0.5, 0, 0]);
        reach(j, 'arm', 'L', [0, -0.9, 0.1], [0, 0, 0.3]); reach(j, 'arm', 'R', [0, 0.9, 0.1], [0, 0, 0.3]); return j; }
      if (f===1){ trunk(j, [0, 0, 0.75], [-1, 0, -0.08]); reach(j, 'leg', 'R', [-0.15, 0.06, 1], [0.4, 0, 0]); reach(j, 'leg', 'L', [0.75, -0.08, -0.45], [0, 0, 0.4]);
        reach(j, 'arm', 'L', [-0.3, -0.9, -0.35], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.3, 0.9, -0.35], [0, 0, 0.3]); return j; }
      if (f===2){ trunk(j, [0, 0, 0.5], [-1, 0, -0.2]); reach(j, 'leg', 'R', [0.45, 0.08, 0.8], [0, 0, 0.3]); reach(j, 'leg', 'L', [0.85, -0.08, -0.1], [0, 0, 0.3]);
        reach(j, 'arm', 'L', [-0.45, -0.75, -0.6], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.45, 0.75, -0.6], [0, 0, 0.3]); return j; }
      trunk(j, [0, 0, 0.2], [-1, 0, 0.12]); reach(j, 'leg', 'R', [1, 0.1, -0.08]); reach(j, 'leg', 'L', [1, -0.1, -0.12]);
      reach(j, 'arm', 'L', [-0.2, -0.7, -0.7], [0, 0, 0.3]); reach(j, 'arm', 'R', [-0.2, 0.7, -0.7], [0, 0, 0.3]); return j; }],
  };
  // stage C2d (John, 7 December 2026, 10:08): the goalkeeper's punch (both fists, rising to meet a ball above his head, then landing),
  // the fingertip save over the bar (a leap back with one arm at full stretch, then falling away), the smother at a forward's feet
  // (going down sideways, lying across the ball with his arms round it, then gathered), the scramble up off the ground (on his
  // hands and knees, then rising and driving across), and the high five (the hand drawn up, then the palms meeting in front, a
  // little to his left of his right shoulder, so that two men facing each other meet hand to hand). Round the post he uses the
  // dives he has (the full-length dive from close in), as the brief asked
  // a limb bent to put its end at a point (the joint pushed out towards `out`), its two bones keeping their lengths
  function bendTo(j, kind, side, end, out){
    const top = kind==='arm'? j['sh'+side] : j['hip'+side], L1 = kind==='arm'? LIMB.upper : LIMB.thigh, L2 = kind==='arm'? LIMB.fore : LIMB.shin;
    let v = [end[0] - top[0], end[1] - top[1], end[2] - top[2]]; let d = Math.hypot(v[0], v[1], v[2]); const u = unitV(v); d = Math.max(Math.abs(L1 - L2) + 0.02, Math.min(L1 + L2 - 0.01, d));
    const a = (L1*L1 - L2*L2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, L1*L1 - a*a));
    const o = out || [0, 0, -1], k = o[0]*u[0] + o[1]*u[1] + o[2]*u[2]; const pp = unitV([o[0] - k*u[0], o[1] - k*u[1], o[2] - k*u[2]]);
    const mid = [top[0] + u[0]*a + pp[0]*h, top[1] + u[1]*a + pp[1]*h, top[2] + u[2]*a + pp[2]*h], tip = along(top, u, d);
    if (kind==='arm'){ j['el'+side] = mid; j['hand'+side] = tip; } else { j['knee'+side] = mid; j['foot'+side] = tip; }
  }
  const C2D = {
    punch: [3, f => { const j = skeleton();
      if (f===0){ trunk(j, [0.02, 0, 0.98], [0.1, 0, 1]); reach(j, 'leg', 'L', [0.05, -0.12, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [0.55, 0.1, -0.62], [0.4, 0, 0.5]);
        bendTo(j, 'arm', 'L', [0.32, -0.14, 1.5], [0, -0.6, -1]); bendTo(j, 'arm', 'R', [0.32, 0.14, 1.5], [0, 0.6, -1]); return j; }
      if (f===1){ trunk(j, [0.04, 0, 1.04], [0.14, 0, 1]); reach(j, 'leg', 'L', [-0.05, -0.1, -1], [0.3, 0, 0]); reach(j, 'leg', 'R', [0.3, 0.1, -0.9], [0.4, 0, 0.3]);
        reach(j, 'arm', 'L', [0.46, 0.26, 0.85]); reach(j, 'arm', 'R', [0.46, -0.26, 0.85]); return j; }
      trunk(j, [0, 0, 0.9], [0.08, 0, 1]); reach(j, 'leg', 'L', [0.02, -0.14, -1], [0.6, 0, 0]); reach(j, 'leg', 'R', [0.1, 0.14, -1], [0.6, 0, 0]);
      reach(j, 'arm', 'L', [0.62, -0.4, 0.3], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.62, 0.4, 0.3], [0, 0, 0.3]); return j; }],
    tip: [3, f => { const j = skeleton();
      if (f===0){ trunk(j, [-0.04, 0, 0.95], [-0.12, 0.05, 1]); reach(j, 'leg', 'L', [0.12, -0.12, -1], [0.5, 0, 0]); reach(j, 'leg', 'R', [0.42, 0.12, -0.72], [0.4, 0, 0.4]);
        reach(j, 'arm', 'R', [0.05, 0.08, 1]); reach(j, 'arm', 'L', [0.2, -0.62, -0.5], [0, 0, 0.3]); return j; }
      if (f===1){ trunk(j, [-0.1, 0, 1.05], [-0.15, 0.08, 1]); reach(j, 'leg', 'L', [0.22, -0.1, -0.95], [0.3, 0, 0]); reach(j, 'leg', 'R', [0.38, 0.12, -0.85], [0.3, 0, 0.3]);
        reach(j, 'arm', 'R', [0.15, -0.35, 0.92]); reach(j, 'arm', 'L', [0.1, -0.88, 0.2], [0, 0, 0.3]); return j; }
      trunk(j, [-0.25, 0, 0.66], [-0.72, 0.05, 0.7]); reach(j, 'leg', 'L', [0.62, -0.12, -0.7], [0, 0, 0.4]); reach(j, 'leg', 'R', [0.76, 0.12, -0.5], [0, 0, 0.4]);
      reach(j, 'arm', 'R', [-0.55, 0.4, 0.6], [0, 0, 0.3]); reach(j, 'arm', 'L', [-0.3, -0.62, 0.3], [0, 0, 0.3]); return j; }],
    smother: [3, f => { const j = skeleton();
      if (f===0){ trunk(j, [0.1, -0.12, 0.86], [0.42, 0.42, 0.8]); reach(j, 'leg', 'L', [-0.1, -0.3, -0.9], [0.6, 0, 0]); reach(j, 'leg', 'R', [0.3, -0.12, -0.9], [0.5, 0, 0.3]);
        reach(j, 'arm', 'L', [0.86, 0.05, -0.5], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.86, 0.3, -0.44], [0, 0, 0.3]); return j; }
      // lying on his side across the forward's line, chest towards him, the arms out to the ball in front of it
      if (f===1){ trunk(j, [0.06, -0.42, 0.3], [0, 1, 0.08], [0, 0, 1]); reach(j, 'leg', 'L', [0.1, -1, -0.12], [0.3, 0, 0]); reach(j, 'leg', 'R', [0.25, -0.95, 0.1], [0.4, 0, 0]);
        bendTo(j, 'arm', 'L', [0.6, 0.02, 0.12], [0, 0, -1]); bendTo(j, 'arm', 'R', [0.6, 0.2, 0.22], [0, 0.6, 1]); return j; }
      trunk(j, [0.04, -0.42, 0.34], [0.05, 1, 0.1], [0, 0, 1]); reach(j, 'leg', 'L', [0.5, -0.85, -0.1], [0.6, 0, 0]); reach(j, 'leg', 'R', [0.56, -0.78, 0.12], [0.6, 0, 0]);
      bendTo(j, 'arm', 'L', [0.32, 0.04, 0.2], [0.4, 0, -1]); bendTo(j, 'arm', 'R', [0.32, 0.12, 0.36], [0.4, 0.4, 1]); return j; }],
    scramble: [2, f => { const j = skeleton();
      if (f===0){ trunk(j, [-0.05, 0, 0.45], [0.9, 0, 0.4]); bendTo(j, 'leg', 'L', [-0.32, -0.14, 0.06], [0.4, 0, -1]); bendTo(j, 'leg', 'R', [0.36, 0.14, 0.05], [1, 0, 0.6]);
        bendTo(j, 'arm', 'L', [0.6, -0.26, 0.05], [-0.2, -0.3, 1]); bendTo(j, 'arm', 'R', [0.64, 0.22, 0.05], [-0.2, 0.3, 1]); return j; }
      trunk(j, [0.06, 0, 0.8], [0.62, 0, 0.8]); reach(j, 'leg', 'L', [-0.45, -0.12, -0.85], [0.5, 0, 0]); reach(j, 'leg', 'R', [0.36, 0.12, -0.86], [0.5, 0, 0.3]);
      reach(j, 'arm', 'L', [0.5, -0.5, -0.5], [0, 0, 0.3]); reach(j, 'arm', 'R', [0.62, 0.3, -0.42], [0, 0, 0.3]); return j; }],
    highfive: [2, f => { const j = skeleton();
      if (f===0){ trunk(j, [0, 0, 0.95], [0.06, 0, 1]); bendTo(j, 'arm', 'R', [0.06, 0.3, 1.92], [-0.3, 0.6, -1]); reach(j, 'arm', 'L', [0.1, -0.3, -0.95], [0, 0, 0.3]); return j; }
      trunk(j, [0.02, 0, 0.95], [0.12, 0, 1]); reach(j, 'arm', 'R', [0.5, -0.42, 0.76]); reach(j, 'arm', 'L', [0.05, -0.32, -0.94], [0, 0, 0.3]); return j; }],
  };
  for (const k of Object.keys(C2D)) C2C[k] = C2D[k];
  for (const k of Object.keys(C2C)) C2[k] = C2C[k];
  for (const k of Object.keys(C2)) SOURCE[k] = C2[k];
  // ---- Stage D, D-a (John, 9 December 2026: "two assistant referees with positioning and flag animations"): the officials ----
  // On the locked figure (D2), in the referee's own colours. The flag is not part of the skeleton: it is put on by
  // tools/blender-library/officials_figure.py (a pole from the right hand, the cloth at its end), and coloured by the card's
  // material, which the game paints the flag's yellow.
  //   armup      the referee's arm raised straight up: an indirect free kick (after an offside, or a foul on the goalkeeper)
  //   flagidle   a linesman standing, the flag held down at his side
  //   flagup     the flag raised straight up: an offence seen
  //   flagpoint  the flag held out across the pitch to show where: 0 high (the far third), 1 level (the middle), 2 low (the near)
  //   flagside   side-stepping along the touchline, facing the pitch: feet apart, together, apart, together (the flag down)
  //   flagrun    running along the touchline: the library's own stride, the flag arm held down and a little forward
  const FLAG_DOWN = j => reach(j, 'arm', 'R', [0.22, 0.12, -1], [0.3, 0.2, 0]);
  const D = {
    armup: [1, () => { const j = skeleton(); reach(j, 'arm', 'R', [0.02, 0.05, 1], [0, 0.3, 0]); return j; }],
    flagidle: [1, () => { const j = skeleton(); FLAG_DOWN(j); return j; }],
    flagup: [1, () => { const j = skeleton(); reach(j, 'arm', 'R', [0.03, 0.05, 1], [0, 0.3, 0]); return j; }],
    flagpoint: [3, f => { const j = skeleton(); reach(j, 'arm', 'R', [1, 0.1, [0.62, 0, -0.55][f]], [0, 0, -0.2]); return j; }],
    flagside: [4, f => { const j = skeleton(); const w = [0.25, 0.13, 0.25, 0.13][f]; drop(j, -0.03);
      leg(j, 'L', 0.02, 0.05 + (f===3? 0.07 : 0), 0.05); leg(j, 'R', 0.02, 0.05 + (f===1? 0.07 : 0), 0.05);
      j.footL[1] = -w; j.footR[1] = w; j.kneeL[1] = -(0.11 + w)/2 - 0.02; j.kneeR[1] = (0.11 + w)/2 + 0.02;
      FLAG_DOWN(j); reach(j, 'arm', 'L', [0.1, -0.25, -1], [0.3, 0, 0]); return j; }],
    flagrun: [12, f => { const j = stride(f, 12, 0.36, 0.12, 0.3); reach(j, 'arm', 'R', [0.4, 0.15, -1], [0.3, 0.2, 0]); return j; }],
  };
  for (const k of Object.keys(D)) SOURCE[k] = D[k];
  // ---- Stage D, D-b (John, 10 December 2026: confrontations, the referee intervening, the linesman calling the referee): ----
  // only the pictures the agreed scope needs, on the locked figure (D2). Players (every figure):
  //   squareup   squaring up to a man: chest out, leaning in, the arms held down and back, the feet apart
  //   push       a push: 0 the hands brought up to the chest, 1 the arms thrust out in front at chest height, leaning in
  // The officials (the referee's figure, the flag put on by tools/blender-library/officials_figure.py):
  //   flagwave   the flag raised above his head and waved, to call the referee: 0 out to his right, 1 across over his head
  //   playon     the referee waving play on: both arms out in front of him, a little apart and low, the palms up
  const DB = {
    squareup: [1, () => { const j = skeleton(); leanBody(j, 0.07); leg(j, 'L', 0.14, 0.05, 0.03); leg(j, 'R', -0.08, 0.05, 0.02); j.footL[1] -= 0.06; j.footR[1] += 0.06;
      reach(j, 'arm', 'L', [-0.22, -0.32, -0.92], [0.2, 0, 0]); reach(j, 'arm', 'R', [-0.22, 0.32, -0.92], [0.2, 0, 0]); return j; }],
    push: [2, f => { const j = skeleton(); leanBody(j, f? 0.16 : 0.05); leg(j, 'L', f? 0.2 : 0.1, 0.05, 0.03); leg(j, 'R', -0.12, 0.05, 0.02);
      if (!f){ bendTo(j, 'arm', 'L', [0.3, -0.12, 1.28], [-0.4, -0.3, -0.2]); bendTo(j, 'arm', 'R', [0.3, 0.12, 1.28], [-0.4, 0.3, -0.2]); return j; }
      reach(j, 'arm', 'L', [1, -0.12, 0.02], [0, -0.3, -0.1]); reach(j, 'arm', 'R', [1, 0.12, 0.02], [0, 0.3, -0.1]); return j; }],
    flagwave: [2, f => { const j = skeleton(); reach(j, 'arm', 'R', f? [0.1, -0.35, 0.94] : [0.12, 0.42, 0.9], [0, 0.3, 0]); reach(j, 'arm', 'L', [0.1, -0.25, -1], [0.3, 0, 0]); return j; }],
    playon: [1, () => { const j = skeleton(); reach(j, 'arm', 'L', [1, -0.3, -0.28], [0, -0.2, -0.3]); reach(j, 'arm', 'R', [1, 0.3, -0.28], [0, 0.2, -0.3]); return j; }],
  };
  for (const k of Object.keys(DB)) SOURCE[k] = DB[k];
  // ---- Stage Q, Q-b1, second iteration (John, 12 December 2026): the longer strides, a prototype ----
  // "I'd like to pursue Option B: longer-stride walking and running pictures through our approved Blender D2 pipeline ... I would
  // prefer to address the underlying mismatch between stride length and player movement speed rather than compensate by making
  // the players' legs move unnaturally quickly." "I don't want the players taking exaggerated strides simply to achieve the
  // numerical target." "Please also investigate whether we can improve the transition from walking to standing, including a
  // suitable frame with both feet grounded where appropriate."
  // The library's walk and run take one length of step whatever the speed: a walk of half a metre a step and a run of a
  // metre. A footballer's step grows with his pace: about 0.8 m walking briskly, 1.2 m jogging, 1.7 m running, 2 m flat out.
  // These four cycles are cut to those lengths, so that at a natural rate of steps a foot stays where it was put down:
  //   qwalk     twelve pictures, 1.56 m a cycle. A foot is flat on the grass for six of them, then the heel comes up
  //   qjog      twelve pictures, 2.34 m a cycle. On the grass for four, both feet off it between steps
  //   qrun      twelve pictures, 3.42 m a cycle. On the grass for three, a longer flight, the knee driven through higher
  //   qsprint   ten pictures, 3.9 m a cycle. On the grass for two
  //   qstop     coming to a stand from a walk, both feet on the grass: 0 the last step, the left foot ahead, a short pace
  //             between the feet; 1 the back foot drawn up almost level; 2 and 3 the same with the right foot ahead
  // Unlike the earlier cycles, every limb keeps its own length (the knee is found from the thigh and the shin, the elbow from the
  // upper arm and the forearm), so a long stride lowers the hips a little, as it does a man's, instead of stretching the leg;
  // the pelvis turns with the stride; and the arms swing against the legs (the left arm forward as the right leg reaches).
  // The game's choice between them, by speed, is qset below.
  const QARM = [0.272, 0.224];                 // the standing figure's upper arm and forearm
  const QTOP = ['pelvis', 'chest', 'neck', 'head', 'shL', 'shR', 'elL', 'elR', 'handL', 'handR'];
  function qleg(j, s, x, z){ const hip = j['hip'+s]; let dx = x - hip[0], dz = z - hip[2], d = Math.hypot(dx, dz); const max = LIMB.thigh + LIMB.shin - 0.002;
    if (d > max){ dx *= max/d; dz *= max/d; d = max; }   // (out of reach: the foot comes in along the line; the cycles are cut so that it never is)
    const a = d/2, h = Math.sqrt(Math.max(0, LIMB.thigh*LIMB.thigh - a*a)), ux = dx/d, uz = dz/d;
    j['knee'+s] = [hip[0] + a*ux - h*uz, hip[1], hip[2] + a*uz + h*ux]; j['foot'+s] = [hip[0] + dx, hip[1] + (s==='L'? -0.01 : 0.01), hip[2] + dz]; }
  function qarm(j, s, swing, bend){ const sh = j['sh'+s], y = s==='L'? -1 : 1;   // an arm by its swing at the shoulder (forward of straight down, radians) and the bend at its elbow
    const el = [sh[0] + QARM[0]*Math.sin(swing), sh[1] + y*0.03, sh[2] - QARM[0]*Math.cos(swing)], a = swing + bend;
    j['el'+s] = el; j['hand'+s] = [el[0] + QARM[1]*Math.sin(a), el[1] - y*0.02, el[2] - QARM[1]*Math.cos(a)]; }
  // a foot's path round the cycle, from the pelvis: [phase, forward, height] points, straight between them
  function qpath(K, u){ u = ((u % 1) + 1) % 1; for (let i=0;i<K.length-1;i++) if (u <= K[i+1][0] + 1e-9){ const a = K[i], b = K[i+1], t = (u - a[0])/(b[0] - a[0]); return [a[1] + (b[1]-a[1])*t, a[2] + (b[2]-a[2])*t]; } return [K[0][1], K[0][2]]; }
  // a foot on the grass goes back at the rate the body goes forward (C/n a picture), so at C metres a cycle it stays where it was put down
  const qflat = (n, C, x0, k, z) => Array.from({ length: k }, (_, i) => [i/n, x0 - i*C/n, z]);
  function qgait(G, f){ const u = f/G.n, j = skeleton(); const c = Math.cos(2*Math.PI*(u - G.off + 0.5));   // (a hip is furthest back as its foot leaves the grass, at phase G.off)
    const L = qpath(G.foot, u), R = qpath(G.foot, u + 0.5); const hx = G.turn*c;
    // the hips' height: the cycle's own rise and fall, and never higher than a leg on the grass can reach from
    let dz = G.rise[0] + G.rise[1]*Math.cos(4*Math.PI*(u - G.rise[2])); const far = LIMB.thigh + LIMB.shin - 0.004;
    for (const [p, x] of [[L, hx], [R, -hx]]) if (p[1] <= 0.13){ const dx = p[0] - x; dz = Math.min(dz, Math.sqrt(Math.max(0, far*far - dx*dx)) + p[1] - j.hipL[2]); }
    for (const k of QTOP.concat(['hipL', 'hipR'])) j[k][2] += dz;
    j.hipL[0] += hx; j.hipR[0] -= hx; j.shL[0] -= hx*0.6; j.shR[0] += hx*0.6;
    const pz = j.pelvis[2]; for (const k of QTOP) if (k!=='pelvis') j[k][0] += G.lean*(j[k][2] - pz)/0.54;   // (lean: metres forward at the shoulders)
    qleg(j, 'L', L[0], L[1]); qleg(j, 'R', R[0], R[1]);
    const A = G.arm, s = Math.cos(2*Math.PI*(u + A.lag)); qarm(j, 'L', A.mid - A.swing*s, A.bend + A.more*Math.max(0, -s)); qarm(j, 'R', A.mid + A.swing*s, A.bend + A.more*Math.max(0, s));
    j.head[0] -= G.lean*0.25; return j; }
  const QG = {
    qwalk: { n: 12, C: 1.56, off: 6/12, turn: 0.035, lean: 0.035, rise: [-0.0275, -0.0225, 0], arm: { mid: 0.03, swing: 0.36, bend: 0.22, more: 0.12, lag: 0 },
      foot: qflat(12, 1.56, 0.355, 6, 0.05).concat([[6/12, -0.415, 0.12], [7/12, -0.37, 0.17], [8/12, -0.17, 0.15], [9/12, 0.06, 0.11], [10/12, 0.25, 0.10], [11/12, 0.36, 0.095], [1, 0.355, 0.05]]) },
    qjog: { n: 12, C: 2.34, off: 4/12, turn: 0.03, lean: 0.10, rise: [-0.025, -0.03, 0.125], arm: { mid: -0.12, swing: 0.58, bend: 1.45, more: 0.2, lag: 0.02 },
      foot: qflat(12, 2.34, 0.27, 4, 0.055).concat([[4/12, -0.47, 0.12], [5/12, -0.50, 0.30], [6/12, -0.34, 0.40], [7/12, -0.08, 0.34], [8/12, 0.16, 0.26], [9/12, 0.33, 0.20], [10/12, 0.39, 0.15], [11/12, 0.35, 0.09], [1, 0.27, 0.055]]) },   // (as a foot leaves the grass its heel is up and its toe still down: it is lower than the foot coming through)
    qrun: { n: 12, C: 3.42, off: 3/12, turn: 0.04, lean: 0.13, rise: [-0.0375, -0.0375, 1/12], arm: { mid: -0.1, swing: 0.85, bend: 1.5, more: 0.25, lag: 0.02 },
      foot: qflat(12, 3.42, 0.27, 3, 0.06).concat([[3/12, -0.52, 0.16], [4/12, -0.60, 0.44], [5/12, -0.44, 0.60], [6/12, -0.12, 0.54], [7/12, 0.20, 0.44], [8/12, 0.41, 0.34], [9/12, 0.50, 0.24], [10/12, 0.47, 0.15], [11/12, 0.39, 0.09], [1, 0.27, 0.06]]) },
    qsprint: { n: 10, C: 3.9, off: 2/10, turn: 0.045, lean: 0.20, rise: [-0.04, -0.035, 0.05], arm: { mid: -0.08, swing: 1.05, bend: 1.5, more: 0.3, lag: 0.02 },
      foot: qflat(10, 3.9, 0.20, 2, 0.06).concat([[2/10, -0.50, 0.17], [3/10, -0.62, 0.50], [4/10, -0.34, 0.70], [5/10, 0.10, 0.62], [6/10, 0.42, 0.50], [7/10, 0.60, 0.36], [8/10, 0.58, 0.20], [9/10, 0.42, 0.10], [1, 0.20, 0.06]]) },
  };
  function qstop(f){ const j = skeleton(), lead = f < 2? 'L' : 'R', back = lead==='L'? 'R' : 'L', near = f % 2===1;
    const ahead = near? 0.06 : 0.15, behind = near? -0.07 : -0.15; for (const k of QTOP.concat(['hipL', 'hipR'])) j[k][2] -= near? 0.008 : 0.028;
    qleg(j, lead, ahead, 0.05); qleg(j, back, behind, near? 0.065 : 0.05);
    const sw = near? 0.03 : 0.10; qarm(j, lead, -sw + 0.03, 0.2); qarm(j, back, sw + 0.03, 0.2);   // (the arms still a little out of step with the legs, coming to rest)
    for (const k of QTOP) if (k!=='pelvis') j[k][0] += (near? 0.008 : 0.02)*(j[k][2] - j.pelvis[2])/0.54; return j; }
  const Q = { qwalk: [12, f => qgait(QG.qwalk, f)], qjog: [12, f => qgait(QG.qjog, f)], qrun: [12, f => qgait(QG.qrun, f)], qsprint: [10, f => qgait(QG.qsprint, f)], qstop: [4, qstop] };
  for (const k of Object.keys(Q)) SOURCE[k] = Q[k];
  // ---- Stage Q, Q-b1, the closeout (John, 13 December 2026): the full set of longer strides ----
  // "I approve completing the longer-stride artwork through our existing locked Blender D2 pipeline": the sprint start, walking
  // with the ball in the hands, the long throw-in run-up, the linesman's run, a matching trot, and "any small adjustments
  // required to ensure natural transitions between the approved movement cycles". "I'm comfortable retaining the existing very
  // slow walk." "I don't want to reopen the wider animation library."
  //   qtrot      twelve pictures, 2.05 m a cycle: the pace between the long walk and the jog. It was the library's run, whose
  //              legs were stretched to its stride and whose feet passed each other a little before the long walk's do. A foot
  //              is on the grass for five pictures, then a short flight
  //   qaccel     eight pictures, 2.8 m a cycle: the first strides of a sprint, low and driving, the body well forward, a foot on
  //              the grass for three (it was the library's start, six pictures of 1.5 m a cycle, timed to the run it led into)
  //   qcarry     the long walk with the ball held in both hands at the waist; qcarryjog the jog with it
  //   qthrowrun  the jog with the ball held above the head in both hands: a long throw's run-up once the ball has gone up (it
  //              was one stride of six pictures over the whole run-up, however far he ran, the arms up from its first step
  //              though the ball is at his waist for the first two fifths of it: those steps are now the jog with the ball
  //              in his hands, qcarryjog). The game draws the ball 0.2 m behind him and 2.15 m up (scene.js, a throw-in's
  //              carry), which the old picture's hands, straight up from a leaning trunk, were 0.4 m in front of; here he
  //              runs upright and his arms go up and back to it, his wrists under the ball as they are in the throw's own
  //              first picture
  //   flagjog    the jog with the flag held down in the right hand: a linesman running along his line (an official's picture)
  //   flagqrun   the run with the flag held down: a linesman running along his line at 4.5 m/s or more, which is over half of
  //              the ground he covers at a run (measured: the jog's legs alone were at their limit there and slipped)
  // The two new cycles are cut as the first four were (qgait). Each is turned round its own cycle (shift, in pictures) so that
  // the same foot is ahead at every point of the game's cycle as in the long walk: a change of pace never changes feet. The
  // other four are the long walk's and the jog's own legs, with the arms of the pictures they replace (the hands where the game
  // draws the ball, the flag where it was), so they change with the walk and the jog picture for picture.
  QG.qtrot = { n: 12, C: 2.05, off: 5/12, turn: 0.032, lean: 0.07, rise: [-0.03, -0.022, 0.05], arm: { mid: -0.08, swing: 0.5, bend: 1.15, more: 0.18, lag: 0.02 }, shift: -0.47,
    foot: qflat(12, 2.05, 0.30, 5, 0.052).concat([[5/12, -0.50, 0.11], [6/12, -0.47, 0.25], [7/12, -0.29, 0.32], [8/12, -0.06, 0.27], [9/12, 0.16, 0.2], [10/12, 0.31, 0.14], [11/12, 0.37, 0.085], [1, 0.30, 0.052]]) };
  QG.qaccel = { n: 8, C: 2.8, off: 3/8, turn: 0.045, lean: 0.27, rise: [-0.105, -0.02, 0.06], arm: { mid: -0.05, swing: 1.0, bend: 1.5, more: 0.3, lag: 0.02 }, shift: -0.77,
    foot: qflat(8, 2.8, 0.27, 3, 0.06).concat([[3/8, -0.60, 0.16], [4/8, -0.42, 0.42], [5/8, -0.04, 0.44], [6/8, 0.30, 0.30], [7/8, 0.40, 0.13], [1, 0.27, 0.06]]) };
  const qshifted = (G, f) => qgait(G, f + (G.shift || 0));
  const QTHROW = Object.assign({}, QG.qjog, { lean: 0.04 }), BALL_UP = [-0.20, 2.15];   // (the ball above his head: metres behind him and up)
  const overhead = j => { for (const [sd, y, out] of [['L', -0.13, -0.4], ['R', 0.13, 0.4]]){ const sh = j['sh' + sd]; reach(j, 'arm', sd, [BALL_UP[0] - sh[0], y - sh[1], BALL_UP[1] - 0.13 - sh[2]], [0, out, 0]); } return j; };
  const QX = {
    qtrot: [12, f => qshifted(QG.qtrot, f)], qaccel: [8, f => qshifted(QG.qaccel, f)],
    qcarry: [12, f => holdBall(qgait(QG.qwalk, f))], qcarryjog: [12, f => holdBall(qgait(QG.qjog, f))],
    qthrowrun: [12, f => overhead(qgait(QTHROW, f))],
    flagjog: [12, f => { const j = qgait(QG.qjog, f); reach(j, 'arm', 'R', [0.4, 0.15, -1], [0.3, 0.2, 0]); return j; }],
    flagqrun: [12, f => { const j = qgait(QG.qrun, f); reach(j, 'arm', 'R', [0.4, 0.15, -1], [0.3, 0.2, 0]); return j; }],
  };
  for (const k of Object.keys(QX)) SOURCE[k] = QX[k];
  // The game's choice between the cycles (Stage Q, Q-b1, second iteration), by the speed a man is moving at, where the style holds
  // the longer strides: each cycle from the speed its step suits, in order. A cycle's feet are made for C metres a cycle, and the
  // legs turn over at the rate that covers exactly that (speed / C), so the rate of steps follows from the speed and a foot on
  // the grass stays put; `hi` is the most cycles a second a cycle is ever turned at (beyond it the feet slip a little rather
  // than the legs whirring). The slow walk and the trot are the library's own walk and run, whose short steps suit those paces.
  //   under 1.15 m/s   the short walk (1 m a cycle)          1.15 to 2.05   qwalk (1.56 m): 1.5 to 2.6 steps a second
  //   2.05 to 3.1      the short run, a trot (2.05 m)        3.1 to 4.5     qjog (2.34 m): 2.6 to 3.6
  //   4.5 to 6.6       qrun (3.42 m): 2.6 to 3.9             6.6 and over   qsprint (3.9 m): 3.4 to 4.1
  // A man changes cycle only once he is QHYST past the speed (so a man at a steady pace near one does not flicker between two),
  // and the point he has reached in his cycle carries over, the same foot leading.
  // `turn`: the faster a man runs, the sooner after a foot lands the other leg passes it. So that the same foot is ahead in every
  // cycle at every point of the game's cycle (a change of pace never changes feet), a faster cycle's pictures are taken a
  // picture or two behind: picture (the cycle's frame + turn). test-blender-library.js holds this for every pair.
  // (The closeout, 13 December 2026: the trot is the longer trot, qtrot, where the library holds it; `or` names the library's
  // own move that a library from before the closeout is drawn in instead, as it was.)
  const QSETS = [ { move: 'walk', C: 1.0, from: 0 }, { pose: 'qwalk', C: 1.56, from: 1.15 }, { pose: 'qtrot', or: 'run', C: 2.05, from: 2.05 }, { pose: 'qjog', C: 2.34, from: 3.1, hi: 1.8, turn: -1 }, { pose: 'qrun', C: 3.42, from: 4.5, turn: -2 }, { pose: 'qsprint', C: 3.9, from: 6.6, turn: -2 } ];
  // The closeout: the pictures with legs of their own. A man with the ball in his hands, a man running up to a long throw, a
  // man in the first strides of a sprint and a linesman running along his line are drawn in pictures of their own. Their legs
  // turn at the cycle those pictures are cut to, not at the cycle of the pace they happen to be going at, so their feet hold
  // the grass as everybody else's do. (Before, each was one fixed set of pictures turned at whatever the pace's cycle was.)
  //   carry      qcarry, the long walk's legs (1.56 m a cycle), and from 2.4 m/s qcarryjog, the jog's (2.34 m)
  //   throwrun   qthrowrun, the jog's legs: as many steps as the run-up is long (it was one stride over the whole run-up)
  //   start      qaccel (2.8 m a cycle, at most 2.1 cycles a second)
  //   flag       flagjog, the jog's legs, and from 4.5 m/s flagqrun, the run's (3.42 m)
  const QOWN = {
    carry: [ { pose: 'qcarry', C: 1.56, from: 0 }, { pose: 'qcarryjog', C: 2.34, from: 2.4, hi: 1.8, turn: -1 } ],
    throwrun: [ { pose: 'qthrowrun', C: 2.34, from: 0, hi: 1.8, turn: -1 } ],
    start: [ { pose: 'qaccel', C: 2.8, from: 0, hi: 2.1 } ],
    flag: [ { pose: 'flagjog', C: 2.34, from: 0, hi: 1.8, turn: -1 }, { pose: 'flagqrun', C: 3.42, from: 4.5, turn: -2 } ],
  };
  const QTURN = {}; for (const q of QSETS.concat(...Object.values(QOWN))) if (q.pose) QTURN[q.pose] = q.turn || 0;
  const QHYST = 0.12;
  const QLOCO = { qwalk: 1, qtrot: 1, qjog: 1, qrun: 1, qsprint: 1, qaccel: 1 };
  // The longer strides are drawn where the style holds them and they have not been switched off (the development build's
  // comparison). A library whose own run is one of them holds nothing else to run in (the closeout: the pictures they
  // replaced are no longer in the normal build; tools/blender-library/retire_sheets.py --compare puts them back for a comparison
  // build), so there they are always drawn.
  const qHas = lib => !!lib && !!lib.poses && !!lib.poses.qwalk && !!lib.poses.qjog && !!lib.poses.qrun && !!lib.poses.qsprint;
  const qOnly = lib => !!lib.moves && !!QLOCO[lib.moves.run];
  const qOn = lib => qHas(lib) && (qOnly(lib) || (!!MD.STYLE && MD.STYLE.qb1!==false && MD.STYLE.qb1Stride!==false));
  const qname = (lib, s) => (s.pose && lib.poses[s.pose])? s.pose : lib.moves[s.or || s.move];
  function qset(a, v){ let k = a.qk; if (k===undefined){ k = 0; while (k + 1 < QSETS.length && v >= QSETS[k + 1].from) k++; }
    else { while (k + 1 < QSETS.length && v >= QSETS[k + 1].from + QHYST) k++; while (k > 0 && v < QSETS[k].from - QHYST) k--; }
    a.qk = k; return QSETS[k]; }
  // the set of a man in a picture with legs of its own (null: the library has no such picture, so he is drawn as he was)
  function qownset(lib, a, v, own){ const S = QOWN[own]; if (!S || !lib.poses[S[0].pose]) return null;
    let o = a.qo; if (!o || o.m!==own) o = a.qo = { m: own, k: undefined };
    let k = o.k; const has = i => i < S.length && !!lib.poses[S[i].pose];
    if (k===undefined){ k = 0; while (has(k + 1) && v >= S[k + 1].from) k++; }
    else { while (has(k + 1) && v >= S[k + 1].from + QHYST) k++; while (k > 0 && v < S[k].from - QHYST) k--; }
    o.k = k; return S[k]; }
  // the metres a cycle a man's legs are turned at (iso-actors GAIT.advance asks; 0: the style has no longer strides, or they
  // are switched off). A man last drawn in a picture with legs of its own (a.own, noted as his picture is chosen) is turned at
  // that picture's cycle.
  function qcycle(a, v){ const lib = library(); if (!qOn(lib)) return 0; const s = (a.own && qownset(lib, a, v || 0, a.own)) || qset(a, v || 0); return (s.hi && v/s.C > s.hi)? v/s.hi : s.C; }
  // (the set is chosen here too when the man's speed is given, as GAIT.advance chooses it: the picture asked for on the first
  // frame after a cut, before his legs have been turned, is then the one for the speed he is going at, not the one he was last in)
  function qpose(lib, a, v){ if (v!==undefined && v!==null) qset(a, v); const s = QSETS[a.qk || 0], pose = qname(lib, s), n = lib.poses[pose]; return { pose, frame: ((Math.floor(frac(a)*n) + ((s.pose===pose && s.turn) || 0)) % n + n) % n }; }
  function qownpose(lib, a, v, own){ const s = qownset(lib, a, v || 0, own); if (!s) return null; const n = lib.poses[s.pose]; return { pose: s.pose, frame: ((Math.floor(frac(a)*n) + (s.turn || 0)) % n + n) % n }; }
  const qfrac = (pose, k, n) => (((k - (QTURN[pose] || 0)) % n + n) % n + 0.02)/n;   // (the point of the cycle at which a picture of a cycle is shown)
  const C1_ACTION = { squareup: 'squareup', push: 'push', feint: 'feint', turn: 'turn', lunge: 'lunge', touch: 'touch', chest: 'chest', thigh: 'thigh', throw: 'throw', throwrun: 'throwrun', chip: 'chip', glance: 'glance', divehead: 'divehead', bicycle: 'bicycle', punch: 'punch', tip: 'tip', smother: 'smother', scramble: 'scramble', highfive: 'highfive' };   // (stage C2c: the chip, the glancing header, the diving header and the overhead kick)   // (with stage C2a's chest and thigh, and C2b's throw-in)   // (with stage C2a's chest and thigh)
  const SPRINT_V = 6.6;   // m/s from which a man flat out is drawn in the sprint (where the style has it)
  // The goalkeeper's parry by the height the ball arrives at, where the style has the pictures: below LOW along the ground
  // (the hand 0.42 m up), from LOW to HIGH at the waist (0.95 m), above HIGH as it always was (1.47 m). The two heights are
  // half way between the hands, so the ball is never more than about a quarter of a metre above or below one of them.
  const PARRY_LOW = 0.68, PARRY_HIGH = 1.2;
  // what a man in one of the free kick's actions is shown in, where the style has the picture (else the game's own choice stands)
  const B2_ACTION = { wall: 'wall', place: 'place', ready: 'ready' };

  // ---- the active style's movement, or null ----
  // { poses: { idle: 1, walk: 8, stride: 12, accel: 6 }, moves: { walk: 'walk', run: 'stride', start: 'accel' } } from the sheet's index
  const library = () => (MD.isoAssets && MD.isoAssets.library && MD.isoAssets.library()) || null;
  const frac = a => { const c = a.cyc || 0; return c - Math.floor(c); };
  // A sprint start: at 4 m/s or more, and 2 m/s or more faster than half a second of match time ago. It is shown for his
  // next three metres, or until he slows below 3 m/s. (Players in these matches jog at about 3.6 m/s for two fifths of
  // the time and are rarely any faster, so the rule is by the gain in speed, not by the engine's word "sprint".)
  const RISE = 2.0, FAST = 4.0, WINDOW = 0.5, HOLD_M = 3.0, EASE = 3.0;
  function note(pl, a, t){
    let h = a.mvh; if (!h || (h.length && (t < h[h.length-1][0] || t - h[h.length-1][0] > 1))){ h = a.mvh = []; a.start = false; }
    const v = pl.speedMs || 0; if (!h.length || t > h[h.length-1][0]) h.push([t, v]);
    while (h.length > 1 && h[1][0] <= t - WINDOW) h.shift();
    if (!a.start && v >= FAST && v - h[0][1] >= RISE){ a.start = true; a.startAt = a.dist || 0; }
    else if (a.start && (v < EASE || (a.dist || 0) - a.startAt >= HOLD_M)) a.start = false;
  }
  // A man who sets off from standing starts his walk with his feet passing (the walk's second picture), not half way
  // through a step: the cycle is turned to that point as he leaves the idle picture. Only for a style with its own walk.
  const STEP_OFF = 0.13;
  function settle(a, mv){ if (mv==='idle') a.rest = true; else if (a.rest){ a.rest = false; a.cyc = Math.floor(a.cyc || 0) + STEP_OFF; } }
  // ---- a ball action in a style that holds the half-way pictures, and the first stride after it ----
  // Called with the pose the game has chosen (out), for a style with its own library.
  //   The half-way picture: for the last LEAD of an action's phase before the game moves on to the next key picture, the
  //   picture between the two is shown. peekAt(phase) is the game's own choice at another phase of the same action, so the
  //   moments the key pictures change are the game's and are not written down a second time here.
  //   The first stride: a man who has just played the ball sets off again on the stride nearest to how the action left his
  //   feet, not wherever his cycle happened to be (the cycle is turned to it, as it is when he sets off from standing).
  const LEAD = 0.05;
  const THROWRUN_UP = 0.486;   // the point of a long throw's run-up at which the ball is half way from his waist to above his head (scene.js: a run-up of 1.8 s, the ball taken up over 0.35 s from 0.7 s into it)
  const HOLD_MAX = 0.45;   // Stage Q, Q-b1: metres of travel an action's still picture is held for (1: the picture itself; 2: a kick, whose frame 1 is the strike and is never replaced)
  const CAP = { touch: 1, feint: 1, turn: 1, kick: 2, shoot: 2 };
  const KICK_AT = 0.55, KICK_S = 0.83;   // a kick's cue: the strike picture from phase 0.55, the cue lasting about 0.83 s (scene.js)
  const t0 = pl => 0;   // (run() is asked without a man, so the sprint start is not noted twice; its time is not read)
  const feetApart = (p, q) => Math.hypot(p.footL[0] - q.footL[0], p.footL[2] - q.footL[2]) + Math.hypot(p.footR[0] - q.footR[0], p.footR[2] - q.footR[2]);
  const nearest = {};
  function nearestFrame(lib, from, frame, to){
    const key = from + ':' + frame + '>' + to; if (nearest[key] !== undefined) return nearest[key];
    const n = lib.poses[to]; const p = M.pose(from, frame); let best = 0, bd = Infinity; for (let k=0; k<n; k++){ const d = feetApart(p, M.pose(to, k)); if (d < bd){ bd = d; best = k; } }
    return (nearest[key] = best);
  }
  function refine(lib, a, out, pl, peekAt){
    if (pl && pl.action){ const d = pl.actionDetail || {}, ph = pl.actionPhase || 0, moving = (pl.speedMs || 0) >= 0.7;
      // stage B2: the goalkeeper's parry by the height of the ball; a low one has its way down
      if (pl.action==='dive' && d.parry && ph >= 0.18 && lib.poses.parrymid){ const zm = (d.z || 0)*MD.iso.projection.BALL_Z_M;
        if (zm < PARRY_LOW){ if (ph < 0.30 && lib.poses.lowdive){ out.pose = 'lowdive'; out.frame = 0; } else { out.pose = 'parry'; out.frame = 1; } }
        else if (zm < PARRY_HIGH){ if (ph < 0.62){ out.pose = 'parrymid'; out.frame = 0; } else { out.pose = 'parry'; out.frame = 1; } } }
      // stage B2: the free kick's own pictures (a man who is still walking to his place is drawn walking)
      else if (B2_ACTION[pl.action] && lib.poses[B2_ACTION[pl.action]] && !moving){ out.pose = B2_ACTION[pl.action]; out.frame = 0; }
      else if (pl.action==='walljump' && lib.poses.wallup && !moving){ out.pose = 'wallup'; out.frame = (ph >= 0.25 && ph < 0.8)? 1 : 0; } }   // (how high he is off the ground is the renderer's: iso-actors WALL_JUMP)
    const loco = out.pose===lib.moves.walk || out.pose===lib.moves.run || out.pose===lib.moves.start || !!QLOCO[out.pose];   // (Stage Q, Q-b1: and the longer strides)
    if (!loco && pl && pl.action && lib.poses[out.pose + '_b'] && out.frame < lib.poses[out.pose + '_b']){
      const ph = pl.actionPhase || 0; if (ph + LEAD <= 1){ const nx = peekAt(ph + LEAD); if (nx && nx.pose===out.pose && nx.frame===out.frame + 1) out.pose = out.pose + '_b'; }
    }
    // the close of stage B3: the full-length dive, and a man with the ball in his hands
    if (pl && pl.action && lib.poses.fulldive){ const d = pl.actionDetail || {}, ph = pl.actionPhase || 0;
      if (pl.action==='dive' && d.full){ const c = d.cph!==undefined? d.cph : 0.385;          // the phase his hand meets the ball (or the moment it passes him)
        const fr = ph < c - 0.28? -1 : ph < c - 0.16? 0 : ph < c - 0.07? 1 : ph < c + 0.14? 2 : ph < c + 0.4? 3 : 4;
        if (fr >= 0){ out.pose = 'fulldive'; out.frame = fr;
          const zm = (d.z || 0)*MD.iso.projection.BALL_Z_M;                                       // lifted so that his hands meet a ball above them
          out.lift = fr===2? Math.max(0, Math.min(1.25, zm - 0.95)) : fr===1? Math.max(0, Math.min(0.9, (zm - 0.95)*0.6)) : 0; }
        else { out.pose = 'set'; out.frame = 0; out.lift = 0; } }
      else if (pl.action==='pickup' && lib.poses.pickup){ out.pose = 'pickup'; out.frame = 0; }
      else if (pl.action==='carry' && lib.poses.carry){ const moving = (pl.speedMs || 0) >= 0.7;
        if (!moving){ out.pose = 'carry'; out.frame = 0; }
        else { const q = qOn(lib)? qownpose(lib, a, pl.speedMs, 'carry') : null;   // (the closeout: the long walk's legs, or the jog's, with the ball in his hands)
          if (q){ out.pose = q.pose; out.frame = q.frame; a.own = 'carry'; }
          else if (lib.poses.carrywalk){ out.pose = 'carrywalk'; out.frame = Math.floor(frac(a)*8) % 8; } } } }   // (a library from before the closeout: its own eight pictures, at the point of the cycle he has reached, whatever the walk is drawn in)
    // stage C1: the feint, the turn back, the beaten lunge, the dribbling touch; a defender jockeying; and a man flat out
    if (pl && lib.poses.jockey){ const ph = pl.actionPhase || 0;
      if (pl.action && C1_ACTION[pl.action] && lib.poses[C1_ACTION[pl.action]] && !(pl.action==='throwrun' && qOn(lib) && lib.poses.qthrowrun) && !(pl.action==='lunge' && (pl.speedMs || 0) > 1.6) && !((pl.action==='chest' || pl.action==='thigh') && ph >= 0.45 && (pl.speedMs || 0) > ((MD.STYLE && MD.STYLE.qb1!==false)? 0.7 : 1.2))){   /* the lunge only once he has planted; the chest and the thigh until the ball drops, then only while he is set (moving off with it, his legs go; Stage Q, Q-b1, second iteration: from 0.7 m/s, the pace at which any standing picture gives way to his legs, where it was 1.2, so he no longer slides in the picture between the two) */ const n = lib.poses[C1_ACTION[pl.action]]; out.pose = C1_ACTION[pl.action]; out.frame = Math.min(n - 1, Math.floor(ph*n)); }
      else if (pl.action==='throwrun' && qOn(lib) && lib.poses.qthrowrun){   // (the closeout: a long throw's run-up, a step for every step he takes: with the ball in his hands at his waist until it goes up, then above his head)
        const up = ph >= THROWRUN_UP, own = up? 'throwrun' : 'carry', q = (up || (pl.speedMs || 0) >= 0.7)? qownpose(lib, a, pl.speedMs, own) : null;
        if (q){ out.pose = q.pose; out.frame = q.frame; a.own = own; } else if (lib.poses.carry){ out.pose = 'carry'; out.frame = 0; } }
      else if (!pl.action || pl.action==='none'){
        if ((pl.intent==='jockey' || ((pl.intent==='shield' || pl.intent==='contain') && MD.STYLE && MD.STYLE.qb1!==false)) && (pl.speedMs || 0) < 5.5){ out.pose = 'jockey'; out.frame = Math.floor(frac(a)*4) % 4; }   // (Stage Q, Q-b1: shielding the ball, side-on and low as well; and the man containing him)
        else if (out.pose===lib.moves.run && (pl.speedMs || 0) >= SPRINT_V && lib.poses.sprint){ out.pose = 'sprint'; out.frame = Math.floor(frac(a)*10) % 10; } } }
    // Stage Q, Q-b1 (John, 12 December 2026: a carrier sliding rather than running): a ball action's picture that has no
    // movement of its own (the dribbling touch, the feint, the turn, a pass's or a shot's wind-up and follow-through) is held
    // for no more than HOLD_MAX of travel while he is moving; then his running or walking stride carries on until the
    // action's next picture is due. The picture he strikes the ball in is never touched, so every contact is as it was.
    if (pl && MD.STYLE && MD.STYLE.qb1!==false && CAP[out.pose] && !(CAP[out.pose]===2 && out.frame===1) && (pl.speedMs || 0) >= 1.0){
      const sig = out.pose + ':' + out.frame; if (a.capSig!==sig){ a.capSig = sig; a.capFrom = a.dist || 0; }
      // a kick's wind-up comes at the end of his run to the ball, not the start: his stride carries on until he is within
      // HOLD_MAX of the strike, so he goes from his stride to the wind-up to the strike, as he always did, without gliding
      const windUp = CAP[out.pose]===2 && out.frame===0, toStrike = windUp? Math.max(0, KICK_AT - (pl.actionPhase || 0))*KICK_S*(pl.speedMs || 0) : 0;
      if (windUp? toStrike > HOLD_MAX : (a.dist || 0) - a.capFrom > HOLD_MAX){ const q = (pl.movement==='walk' && lib.moves.walk)? M.walk(lib, a, pl.speedMs) : M.run(lib, null, a, t0(pl), pl.speedMs); out.pose = q.pose; out.frame = q.frame; out.lift = 0; } }
    else if (!(pl && CAP[out.pose])) a.capSig = null;
    const loco2 = loco || out.pose==='sprint';
    if (loco2 && !loco && a.was){ const n = lib.poses[out.pose], k = nearestFrame(lib, a.was.pose, a.was.frame, out.pose); a.cyc = Math.floor(a.cyc || 0) + (k + 0.02)/n; out.frame = k; a.was = null; }
    if (loco){ if (a.was){ const n = lib.poses[out.pose], k = nearestFrame(lib, a.was.pose, a.was.frame, out.pose); a.cyc = Math.floor(a.cyc || 0) + qfrac(out.pose, k, n); out.frame = k; a.was = null; } }   // (qfrac: as (k + 0.02)/n for every cycle but the longer strides taken a picture or two behind)
    else a.was = (out.pose!=='idle' && out.pose!=='runcheer' && lib.poses[out.pose])? { pose: out.pose, frame: out.frame } : null;
  }
  const M = MD.isoMoves = {
    settle,
    HOLD_MAX, CAP,
    SOURCE: Object.fromEntries(Object.entries(SOURCE).map(([k, v]) => [k, v[0]])), RULE: { RISE, FAST, WINDOW, HOLD_M, EASE, STEP_OFF, WALK_TURN, LEAD, PARRY_LOW, PARRY_HIGH, SPRINT_V }, BETWEEN,
    B2: Object.fromEntries(Object.entries(B2).map(([k, v]) => [k, v[0]])),      // the poses of stage B2, with their frame counts
    B3: Object.fromEntries(Object.entries(B3).map(([k, v]) => [k, v[0]])),      // and of the close of stage B3: the full-length dive and carrying the ball
    C1: Object.fromEntries(Object.entries(C1).map(([k, v]) => [k, v[0]])),      // and of stage C1: the sprint, the dribbling touch, the feint, the turn, the jockey and the lunge
    C2: Object.fromEntries(Object.entries(C2).map(([k, v]) => [k, v[0]])),
    D: Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v[0]])),
    Q: Object.fromEntries(Object.entries(Q).map(([k, v]) => [k, v[0]])), QG, QX: Object.fromEntries(Object.entries(QX).map(([k, v]) => [k, v[0]])),      // and of Stage Q, Q-b1's second iteration: the longer strides and the stop (QG: what each cycle is cut to)
    DB: Object.fromEntries(Object.entries(DB).map(([k, v]) => [k, v[0]])),      // and of Stage D, D-b: squaring up and the push (players), the flag waved and play on (officials)        // and of Stage D (D-a): the referee's raised arm and the linesman with his flag      // and of stage C2: the chest and the thigh (C2a), the throw-in and a long throw's run-up (C2b)
    refine,
    // null unless the style being drawn brings its own movement
    active(){ const lib = library(); return lib && lib.moves && (lib.moves.run || lib.moves.walk)? lib : null; },
    // how many frames a pose has in the style being drawn (0: the style has no pictures of its own for it)
    count(pose){ const lib = library(); return (lib && lib.poses && lib.poses[pose]) || 0; },
    // the pose and frame of a man who is walking or running, for the active style (lib is active()'s answer)
    walk(lib, a, v){ if (qOn(lib)) return qpose(lib, a, v); const n = lib.poses[lib.moves.walk]; return { pose: lib.moves.walk, frame: Math.floor(frac(a)*n) % n }; },   // (Stage Q, Q-b1: by his speed, where the style holds the longer strides)
    run(lib, pl, a, t, v){
      if (pl && lib.moves.start){ note(pl, a, t);
        // (The closeout: the longer sprint start, at its own cycle. It is a fast man's picture, low and driving: a man who has
        // eased back under FAST, the speed a start is noted from, within its three metres is drawn in the stride of the pace
        // he is now going at for the rest of them, not in a sprinter's crouch at a jog. A library from before the closeout
        // shows its own sprint start exactly as it did: for the three metres, or until he slows below EASE.)
        if (!a.start) a.eased = false; else if ((v!==undefined? v : (pl.speedMs || 0)) < FAST) a.eased = true;
        if (a.start){
          if (qOn(lib) && lib.poses.qaccel){ if (!a.eased){ const q = qownpose(lib, a, v!==undefined? v : pl.speedMs, 'start'); a.own = 'start'; return q; } }
          else if (!QLOCO[lib.moves.start]){ const n = lib.poses[lib.moves.start]; return { pose: lib.moves.start, frame: Math.floor(frac(a)*n) % n }; } } }
      if (qOn(lib)) return qpose(lib, a, v!==undefined? v : (pl? pl.speedMs : undefined));
      const n = lib.poses[lib.moves.run]; return { pose: lib.moves.run, frame: Math.floor(frac(a)*n) % n };
    },
    qcycle, qOn: () => qOn(library()), qOnly: () => { const lib = library(); return qHas(lib) && qOnly(lib); }, QSETS, QOWN,
    // the picture with legs of its own for a man (the closeout; null: the style has none, or the longer strides are off)
    ownPose(lib, a, v, own){ return qOn(lib)? qownpose(lib, a, v, own) : null; },
    // which foot is ahead in the picture a walking man is in (Stage Q, Q-b1: he comes to a stand on that step)
    lead(lib, a){ const q = M.walk(lib, a), j = M.pose(q.pose, q.frame); return j.footL[0] >= j.footR[0]? 'L' : 'R'; },
    // the painted library's picture nearest to one of the style's own, for the moment before the style's sheet has been
    // read: the same point of the cycle in the game's own walk or run
    fallback(pose, frame){
      const lib = library(); if (!lib || !lib.moves) return null; const n = (lib.poses && lib.poses[pose]) || 0; if (!n) return null;
      const to = (pose===lib.moves.walk || pose==='qwalk')? 'walk' : (pose===lib.moves.run || pose===lib.moves.start || QLOCO[pose])? 'run' : null; if (!to) return null;
      if (to===pose && SP.POSES[to]===n) return null; return { pose: to, frame: Math.floor(frame*SP.POSES[to]/n) % SP.POSES[to] };
    },
    // the skeleton of a pose as the style being drawn shows it (the game's own for every pose the style does not replace)
    pose(name, frame){ const src = SOURCE[name] || (library() && SOURCE[RENDERED_AS[name]] && M.count(name)===SOURCE[RENDERED_AS[name]][0]? SOURCE[RENDERED_AS[name]] : null); if (!src) return SP.pose(name, frame); const n = src[0]; return src[1](((frame % n) + n) % n); },
    // by the name it was rendered under, whatever style is being drawn (for the tools that keep the pictures' source in step)
    source(name, frame){ const src = SOURCE[name]; if (!src) return null; const n = src[0]; return src[1](((frame % n) + n) % n); },
  };
})(typeof window!=='undefined'? window : globalThis);
