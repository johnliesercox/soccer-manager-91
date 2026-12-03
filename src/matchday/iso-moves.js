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
  // the skeletons by the names the pictures were rendered under, with their frame counts
  const SOURCE = { walk8: [8, walk8], stride: [12, f => stride(f, 12, 0.36, 0.12, 0.3)], accel: [6, f => { const j = stride(f, 6, 0.26, 0.3, 0.36); drop(j, -0.07); j.head[0] -= 0.03; j.head[2] += 0.02; return j; }] };
  const RENDERED_AS = { walk: 'walk8' };          // the library's walk is its own eight-frame walk, not the game's four-frame one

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
  const M = MD.isoMoves = {
    settle,
    SOURCE: { walk8: 8, stride: 12, accel: 6 }, RULE: { RISE, FAST, WINDOW, HOLD_M, EASE, STEP_OFF, WALK_TURN },
    // null unless the style being drawn brings its own movement
    active(){ const lib = library(); return lib && lib.moves && (lib.moves.run || lib.moves.walk)? lib : null; },
    // how many frames a pose has in the style being drawn (0: the style has no pictures of its own for it)
    count(pose){ const lib = library(); return (lib && lib.poses && lib.poses[pose]) || 0; },
    // the pose and frame of a man who is walking or running, for the active style (lib is active()'s answer)
    walk(lib, a){ const n = lib.poses[lib.moves.walk]; return { pose: lib.moves.walk, frame: Math.floor(frac(a)*n) % n }; },
    run(lib, pl, a, t){
      if (pl && lib.moves.start){ note(pl, a, t); if (a.start){ const n = lib.poses[lib.moves.start]; return { pose: lib.moves.start, frame: Math.floor(frac(a)*n) % n }; } }
      const n = lib.poses[lib.moves.run]; return { pose: lib.moves.run, frame: Math.floor(frac(a)*n) % n };
    },
    // the painted library's picture nearest to one of the style's own, for the moment before the style's sheet has been
    // read: the same point of the cycle in the game's own walk or run
    fallback(pose, frame){
      const lib = library(); if (!lib || !lib.moves) return null; const n = (lib.poses && lib.poses[pose]) || 0; if (!n) return null;
      const to = pose===lib.moves.walk? 'walk' : (pose===lib.moves.run || pose===lib.moves.start)? 'run' : null; if (!to) return null;
      if (to===pose && SP.POSES[to]===n) return null; return { pose: to, frame: Math.floor(frame*SP.POSES[to]/n) % SP.POSES[to] };
    },
    // the skeleton of a pose as the style being drawn shows it (the game's own for every pose the style does not replace)
    pose(name, frame){ const src = SOURCE[name] || (library() && SOURCE[RENDERED_AS[name]] && M.count(name)===SOURCE[RENDERED_AS[name]][0]? SOURCE[RENDERED_AS[name]] : null); if (!src) return SP.pose(name, frame); const n = src[0]; return src[1](((frame % n) + n) % n); },
    // by the name it was rendered under, whatever style is being drawn (for the tools that keep the pictures' source in step)
    source(name, frame){ const src = SOURCE[name]; if (!src) return null; const n = src[0]; return src[1](((frame % n) + n) % n); },
  };
})(typeof window!=='undefined'? window : globalThis);
