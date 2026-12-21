// ============================================================================
//  Matchday: isometric actors (Phase 3)
//  Turns one scene into a depth-sorted list of things to draw: players and
//  the referee as eight-direction sprites with ground shadows, the ball with
//  its shadow pinned to its ground coordinate while it lifts, and the two
//  goals split into a back part (far post, crossbar, back net) and a front
//  part (near post) so players and the ball can pass between them. Depth is
//  the world's X + Y; ties break on a stable key so two players crossing
//  never flicker. The only state kept is animation state per actor (the
//  current heading, run distance) in info.state.anim, reset on cuts.
// ============================================================================
(function(root){
  const MD = root.Matchday;
  const PR = MD.iso.projection; const DIM = PR.DIM; const SP = MD.isoSprites; const STAD = MD.iso.stadium;
  const STRIDE_M = 0.9;            // metres per run frame (the cycle's length flat out; see GAIT)
  // The legs keep a footballer's cadence, and the ground a stride covers follows from his speed. (They used to turn
  // over once every 4.05 m run and every 2.52 m walked whatever the speed: right flat out, but at a jog the legs took
  // a step and a half a second and each picture was held for over a metre of travel, which read as gliding.) A cycle
  // is two steps. Running, he takes about three steps a second at a jog rising to three and a half flat out; walking,
  // about two. `cycle(movement, speed)` is the metres one cycle covers, held within the range the pictures suit.
  const QSTOP_T = 0.34, QSTOP_WIDE = 0.18;   // Stage Q, Q-b1, second iteration: coming to a stand takes a third of a second: the last step held, then the back foot drawn up
  const STOP_FRAMES = { 1: 1, 5: 1 }, STOP_T = 0.3, STOP_RATE = 1.6;   // Stage Q, Q-b1: the library's walk has its feet together in pictures 1 and 5; the step is finished within 0.3 s, at 1.6 cycles a second
  const QB1_CAD = { walk: 1.15, run: 1.15, fast: 1.3, from: 6.0, to: 6.6 };   // Stage Q, Q-b1: how much quicker the feet turn over (walking; running; flat out, from 6 m/s to 6.6)
  const GAIT = {
    run:  { base: 1.40, perMs: 0.045, min: 1.5, max: STRIDE_M*0.75*6 },   // cycles a second = base + perMs * speed; flat out is the old 4.05 m
    walk: { base: 0.85, perMs: 0.10,  min: 0.9, max: STRIDE_M*0.7*4 },
    // Stage Q, Q-b1 (John, 12 December 2026: walking, jogging, running and sprinting stride timing): the library's pictures
    // take shorter steps than a footballer at these speeds, so at the cadence above the planted foot slides. A little quicker
    // feet take most of it out while staying within a footballer's own range: walking about 2.3 steps a second at 1.6 m/s,
    // jogging about 3.6 at 3.6 m/s, flat out about 4.5 (QB1_CAD; MD.STYLE.qb1Cadence, a review setting, replaces it).
    cycle(mv, v){ const g = mv==='walk'? GAIT.walk : GAIT.run; const sp = Math.max(0, v||0); const c = Math.max(g.min, Math.min(g.max, sp/(g.base + g.perMs*sp)));
      if (!(MD.STYLE && MD.STYLE.qb1!==false)) return c;
      const k = MD.STYLE.qb1Cadence || (mv==='walk'? QB1_CAD.walk : QB1_CAD.run + (QB1_CAD.fast - QB1_CAD.run)*Math.max(0, Math.min(1, (sp - QB1_CAD.from)/(QB1_CAD.to - QB1_CAD.from))));
      return c/k; },
    // how far through its cycle a stride is, for an actor's state: the distance he has just moved is turned into a
    // share of a cycle at the speed he is moving, and added up (so a change of speed never makes the legs jump)
    advance(a, moved, mv, v){
      // stage C1: a man setting off from standing starts his stride at its first picture whenever the frame falls (the men
      // now get going more sharply, and where in the stride the first frame caught him used to depend on its timing)
      if (MD.STYLE && MD.STYLE.c1!==false && MD.STYLE.b2!==false){ if (!mv || mv==='idle'){ a.still = true; return a.cyc||0; } if (a.still){ a.still = false; a.cyc = Math.floor(a.cyc||0); return a.cyc; } }
      // (Stage Q, Q-b1, second iteration: where the style holds the longer strides, the legs turn at the rate that covers the ground
      // the picture's feet are made for at his speed; iso-moves.js qcycle)
      if (mv && mv!=='idle'){ const q = (MD.isoMoves && MD.isoMoves.qcycle)? MD.isoMoves.qcycle(a, v) : 0; a.cyc = (a.cyc||0) + moved/(q || GAIT.cycle(mv, v)); } return a.cyc||0; },   // (the closeout: a man last drawn in a picture with legs of its own, a.own, is turned at that picture's cycle; iso-moves.js QOWN)
    // fixed: true draws the legs as they were before Milestone 4 Stage A2 (one stride length at every speed), which is how
    // the tests show that nothing else in the pictures has moved
    fixed: false,
    frame(a, n, walk){ return GAIT.fixed? Math.floor(a.dist/(STRIDE_M*(walk? 0.7 : 0.75))) % n : Math.floor((a.cyc||0)*n) % n; },
  };
  const HYST = 0.2;                // radians of screen angle before a heading changes

  // Pose and frame for a scene player: locomotion by distance covered, actions by their phase.
  // Nothing here reads a wall clock, so a paused or rewound match shows the same frame again.
  // Pose and frame for a scene player's action. The header's jump is added here (a lift in metres, apex at the
  // contact) so the player meets the ball where it is. Celebrations and reactions come in variants chosen by the
  // scene (actionDetail.variant), so the same incident does not always look the same.
  const JUMP = { base: 0.1, maxExtra: 0.6, headHeight: 1.82 };
  // actions drawn standing: while the man is still travelling at a walk or faster he is drawn walking or running instead
  // (a receiver on his way to the ball, a teammate running to the celebration, the beaten side walking back), and the
  // action pose takes over when he has slowed to take it
  // how far off the ground a man in a wall is as he jumps (metres), by how far through the jump he is: up from a quarter of the
  // way through, down again by four fifths
  const WALL_JUMP = ph => (ph >= 0.25 && ph < 0.8)? 0.34*Math.sin(Math.PI*(ph - 0.25)/0.55) : 0;
  const STANDING = { receive: true, set: true, celebrate: true, dismay: true, booked: true, block: true, getup: true, wall: true, walljump: true, place: true, ready: true };   // (the last four: a free kick, stage B2)
  // A style with its own library (the Blender library; iso-moves.js) may hold a picture half way between two key pictures
  // of a ball action, and sets a man off again after one on the stride nearest to how it left his feet. The game's own
  // choice of pose is poseBase, unchanged; asked again at another phase of the same action (peek: nothing is remembered),
  // it tells iso-moves when the next key picture is due. The painted library is drawn by poseBase alone.
  function poseFor(pl, a, t){
    a.own = null;   // (the closeout: noted afresh with each picture, by iso-moves.js, when it is one with legs of its own)
    const out = poseBase(pl, a, t, false); const lib = MD.isoMoves? MD.isoMoves.active() : null;
    if (lib && MD.isoMoves.refine) MD.isoMoves.refine(lib, a, out, pl, ph => poseBase(Object.assign(Object.create(pl), { actionPhase: ph }), Object.assign({}, a), t, true));
    return out;
  }
  function poseBase(pl, a, t, peek){
    let pose = 'idle', frame = 0, lift = 0;
    const mv = pl.movement || 'idle';
    const runFrame = n => GAIT.frame(a, n);
    // a style with its own walk, run and sprint start (the Blender library; iso-moves.js) is drawn in those, by the same
    // distance covered; the painted library is drawn as it always was
    const lib = MD.isoMoves? MD.isoMoves.active() : null; if (lib && lib.moves.walk && !peek) MD.isoMoves.settle(a, mv);
    // Stage Q, Q-b1 (John, 12 December 2026: players coming to a natural stop): a man who stops walking finishes the step he is
    // in, his feet coming together, rather than his legs jumping to the standing picture wherever the step had got to: the
    // walk carries on in place to the walk's next feet-together picture (STOP_FRAMES), for at most STOP_T
    if (!peek && QB1() && lib && lib.moves.walk){ if (mv==='walk'){ a.stopT = null; a.stopLead = null; a.walked = true; } else if (mv==='idle' && a.walked){ if (a.stopT===null || a.stopT===undefined){ a.stopT = t; a.stopCyc = a.cyc || 0; }
        // (second iteration, John: "a suitable frame with both feet grounded where appropriate": where the style has it, he comes to
        // a stand on the step he was taking: both feet on the grass a short pace apart, the back foot drawn up, then standing)
        if (lib.poses.qstop && MD.isoMoves.qOn && MD.isoMoves.qOn()){ if (a.stopLead===undefined || a.stopLead===null) a.stopLead = MD.isoMoves.lead(lib, a);
          if (t - a.stopT < QSTOP_T && (!pl.action || pl.action==='none')) return { pose: 'qstop', frame: (a.stopLead==='L'? 0 : 2) + (t - a.stopT < QSTOP_WIDE? 0 : 1), lift };
          a.walked = false; a.stopLead = null; }
        else { const n = lib.poses[lib.moves.walk], c = a.stopCyc + Math.max(0, t - a.stopT)*STOP_RATE, f = Math.floor((c - Math.floor(c))*n) % n;
          if (t - a.stopT < STOP_T && !STOP_FRAMES[f] && !STOP_FRAMES[Math.floor(((a.stopCyc - Math.floor(a.stopCyc)))*n) % n]) return { pose: lib.moves.walk, frame: f, lift };
          a.walked = false; } } else if (mv!=='idle') a.walked = false; }
    if (mv==='walk'){ pose = 'walk'; frame = GAIT.frame(a, SP.POSES.walk, true); if (lib && lib.moves.walk){ const q = MD.isoMoves.walk(lib, a, pl.speedMs); pose = q.pose; frame = q.frame; } }
    else if (mv==='jog' || mv==='run' || mv==='sprint'){ pose = 'run'; frame = runFrame(SP.POSES.run); if (lib && lib.moves.run){ const q = MD.isoMoves.run(lib, peek? null : pl, a, t, pl.speedMs); pose = q.pose; frame = q.frame; } }
    const ph = pl.actionPhase||0; const d = pl.actionDetail||{}; const v = d.variant||0;
    const moving = (pl.speedMs||0) >= 0.7;
    const act = pl.action||'none'; const dv = (pl.actionDetail && pl.actionDetail.variant)||0;
    if (STANDING[act] && moving && !(act==='celebrate' && (dv===1 || dv===2)) && !(act==='block' && pl.actionDetail && pl.actionDetail.slide)){
      if (act==='celebrate'){ pose = 'runcheer'; frame = runFrame(SP.POSES.runcheer); }      // on his way to the huddle, arms up
      return { pose, frame, lift };
    }
    switch (pl.action){
      // the kick cue runs from half a second before the ball leaves to a third of a second after, so the ball leaves at
      // phase 0.59: the wind-up until just before that, the contact frame as it goes, then the follow-through
      case 'pass': case 'shoot': case 'placed': case 'chip': pose = (pl.action==='pass' || pl.action==='placed')? 'kick' : 'shoot'; frame = ph < 0.55? 0 : ph < 0.74? 1 : ph < 0.9? 2 : 3; break;   // (stage C2c: a placed finish is side-footed; the chip has its own pictures in the Blender style)
      // stage C2c: the diving header, flat out at the contact (phase 0.33 to 0.67) and lifted so that his head meets the ball; the
      // overhead kick, his foot meeting it above his chest. The painted library dives as a goalkeeper does and volleys the other
      case 'divehead': { pose = 'dive'; frame = ph < 0.33? 0 : ph < 0.67? 1 : 2; const zm = (d.z||0)*PR.BALL_Z_M; if (ph >= 0.33 && ph < 0.67) lift = Math.max(0, Math.min(0.3, zm - 0.62)); break; }
      case 'bicycle': { pose = 'volley'; frame = ph < 0.25? 0 : ph < 0.5? 1 : 2; const zm = (d.z||0)*PR.BALL_Z_M; if (ph >= 0.25 && ph < 0.5) lift = Math.max(0, Math.min(0.3, zm - 1.63)); break; }
      case 'volley': pose = 'volley'; frame = ph < 0.35? 0 : ph < 0.7? 1 : 2; break;
      // stage C2d: the keeper's punch and his fingertips over the bar, each lifted so that his fists (2.07 m standing) or his
      // fingertips (2.06 m) meet the ball at the contact (phase 0.33 to 0.67); the smother, the scramble and the high five. The
      // painted library reaches up to catch for the first two, goes down as it dives for the smother, gets up for the scramble and
      // raises its arms for the high five
      case 'punch': case 'tip': { pose = 'catch'; frame = 0; const zm = (d.z||0)*PR.BALL_Z_M; if (ph >= 0.2 && ph < 0.8) lift = Math.max(0, Math.min(0.6, zm - (pl.action==='punch'? 2.07 : 2.06)))*Math.sin(Math.PI*Math.min(1, Math.max(0, (ph - 0.2)/0.6))); break; }
      case 'smother': pose = 'dive'; frame = ph < 0.3? 1 : 2; break;
      case 'scramble': pose = 'getup'; frame = ph < 0.5? 0 : 1; break;
      case 'highfive': pose = 'celebrate'; frame = 0; break;
      case 'header': case 'glance': {   // (stage C2c: a glancing header or a flick, met as a header is, off the side of the head)
        pose = 'header'; frame = ph < 0.3? 0 : ph < 0.72? 1 : 2;
        const ballZ = (d.z||0)*PR.BALL_Z_M;                     // metres; the head of the jump frame is at 1.82 m standing
        const h = Math.max(JUMP.base, Math.min(JUMP.maxExtra + JUMP.base, ballZ - JUMP.headHeight));   // so the head meets the ball
        lift = h*Math.max(0, Math.sin(Math.PI*Math.min(1, ph)));   // the apex is the contact, at phase 0.5
        break;
      }
      case 'receive': pose = 'receive'; frame = ph < 0.45? 0 : 1; break;
      case 'tackle': if (d.slide===false){ pose = 'poke'; } else { pose = 'slide'; frame = ph < 0.3? 0 : 1; } break;
      case 'block': if (d.slide){ pose = 'slide'; frame = ph < 0.35? 0 : 1; } else pose = 'block'; break;
      // the dive cue runs from half a second before the ball arrives to 0.8 s after (the ball arrives at phase 0.385): he is
      // set until a quarter of a second before it, springs, is at full stretch as it arrives, and is down a third of a second later
      case 'dive': if (d.parry){ const low = (d.z||0)*PR.BALL_Z_M < 0.9; pose = ph < 0.18? 'set' : 'parry'; frame = (low || ph >= 0.62)? 1 : 0; } else { pose = 'dive'; frame = ph < 0.2? 0 : ph < 0.62? 1 : 2; } break;   // a low shot is parried low, along the ground
      case 'catch': {                                             // reach for a high ball, gather one at the chest, crouch for one along the ground
        const zm = (d.z||0)*PR.BALL_Z_M;
        if (zm < 0.8){ pose = ph < 0.4? 'set' : 'catch'; frame = 1; }
        else if (zm < 1.45){ pose = 'catch'; frame = 1; }
        else { pose = 'catch'; frame = ph < 0.5? 0 : 1; }
        break;
      }
      case 'set': pose = 'set'; break;
      case 'getup': pose = 'getup'; frame = ph < 0.5? 0 : 1; break;
      case 'celebrate': {
        // variants: arms aloft (0), running to the crowd (1), the knee slide (2), the group hug (3)
        if (v===2 && d.slideX!==undefined){   // stage C2d: on his knees for the last metres of the run, then still there, arms up
          const left = Math.hypot((d.slideX - pl.x)*DIM.L, (d.slideY - pl.y)*DIM.W), sp = pl.speedMs || 0;
          if (sp > 0.8 && left < 5.5 && ph > 0.1){ pose = 'kneeslide'; frame = 0; } else if (sp <= 0.8 && left < 1.6){ pose = 'kneeslide'; frame = 1; } else if (sp < 0.5){ pose = 'celebrate'; frame = Math.floor((t||0)*3)%2; } else { pose = 'runcheer'; frame = runFrame(SP.POSES.runcheer); }
        }
        else if (v===1 || (v===2 && ph < 0.45)){ if ((pl.speedMs||0) < 0.5){ pose = 'celebrate'; frame = Math.floor((t||0)*3)%2; } else { pose = 'runcheer'; frame = runFrame(SP.POSES.runcheer); } }   // arms up on the spot once he has stopped
        else if (v===2){ pose = 'kneeslide'; frame = ph < 0.7? 0 : 1; }
        else if (v===3){ pose = 'hug'; frame = ph < 0.4? 0 : 1; }
        else { pose = 'celebrate'; frame = Math.floor((t||0)*3)%2; }
        break;
      }
      // Stage B2, a direct free kick. The Blender library has its own pictures for these (iso-moves.js draws them); the
      // painted library, which has none, stands its men in the wall as it stands a man blocking, and its taker waits upright.
      case 'wall': pose = 'block'; break;
      case 'walljump': pose = 'block'; lift = WALL_JUMP(ph); break;
      case 'place': case 'pickup': pose = 'kneel'; break;   // (pickup: the close of stage B3; the painted library bends no other way)
      case 'ready': break;
      // stage C1: the Blender library has its own feint, turn, touch and lunge (iso-moves.js); the painted library keeps the man
      // running through the feint, the turn and the touch, and shows the beaten lunge as a man stretching to block
      case 'feint': case 'turn': case 'touch': break;
      case 'lunge': if ((pl.speedMs || 0) <= 1.6) pose = 'block'; break;
      case 'squareup': pose = 'appeal'; break;   // Stage D, D-b: the Blender library has its own squaring up and push (iso-moves.js); the painted library has the man appeal, and stretch to block for the push
      case 'push': pose = 'block'; break;
      case 'chest': case 'thigh': if (ph < 0.45 || (pl.speedMs || 0) <= (QB1()? 0.7 : 1.2)){ pose = 'receive'; frame = ph < 0.45? 0 : 1; } break;   // (Q-b1, second iteration: once the ball has dropped his legs go from 0.7 m/s, as for any standing picture)
      case 'throw': pose = 'celebrate'; frame = 0; break;   // stage C2b: the painted library throws in with its arms raised
      case 'throwrun': pose = 'runcheer'; break;            // and runs up with them raised   // stage C2a: the painted library brings a dropping ball down with its first touch   // a man still carried along by his pace keeps his legs going: only a man who has planted is drawn stretching
      case 'booked': pose = 'booked'; break;
      case 'dismay': pose = v===1? 'kneel' : v===2? 'appeal' : 'dismay'; break;   // head in hands, down on the knees, arms out appealing
      default: break;
    }
    return { pose, frame, lift };
  }
  function refPose(r, a){
    let pose = 'idle', frame = 0;
    const mv = r.movement || 'idle';
    const lib = MD.isoMoves? MD.isoMoves.active() : null; if (lib && lib.moves.walk) MD.isoMoves.settle(a, mv);
    if (mv==='walk'){ pose = 'walk'; frame = GAIT.frame(a, SP.POSES.walk, true); if (lib && lib.moves.walk){ const q = MD.isoMoves.walk(lib, a, r.speedMs); pose = q.pose; frame = q.frame; } }
    else if (mv==='jog' || mv==='run' || mv==='sprint'){ pose = 'run'; frame = GAIT.frame(a, SP.POSES.run); if (lib && lib.moves.run){ const q = MD.isoMoves.run(lib, null, a, undefined, r.speedMs); pose = q.pose; frame = q.frame; } }   // the referee keeps to the run: no sprint start
    if (r.signal==='yellow' || r.signal==='red') pose = 'card';
    else if (r.signal==='whistle') pose = 'whistle';
    else if (r.signal==='goal' || r.signal==='penalty') pose = 'point';   // (stage B3: pointing to the spot)
    else if (r.signal==='indirect') pose = (MD.isoMoves && MD.isoMoves.count('armup'))? 'armup' : 'appeal';   // (Stage D: an indirect free kick, his arm straight up)
    else if (r.signal==='playon') pose = (MD.isoMoves && MD.isoMoves.count('playon'))? 'playon' : 'point';   // (Stage D, D-b: play on, both arms forward)
    else if (r.signal==='separate') pose = 'appeal';   // (Stage D, D-b: between two men squaring up, his arms out)
    return { pose, frame };
  }
  // Stage D, D-a: a linesman. His flag held down as he moves along the touchline (side-stepping while he faces the pitch,
  // running when he goes faster), up as the offence is seen, then held out across the pitch to show where. In a style
  // without the linesmen's own pictures he is drawn as the referee is, his raised flag as the referee's card.
  function linePose(l, a){
    const lib = MD.isoMoves? MD.isoMoves.active() : null, own = !!(MD.isoMoves && MD.isoMoves.count('flagup'));
    const mv = l.movement || 'idle'; if (lib && lib.moves.walk) MD.isoMoves.settle(a, mv); a.own = null;
    if (l.flag==='wave') return (MD.isoMoves && MD.isoMoves.count('flagwave'))? { pose: 'flagwave', frame: l.wave||0 } : own? { pose: 'flagup', frame: 0 } : { pose: 'card', frame: 0 };   // (Stage D, D-b: waved, to call the referee)
    if (l.flag==='up') return own? { pose: 'flagup', frame: 0 } : { pose: 'card', frame: 0 };
    if (l.flag==='point') return own? { pose: 'flagpoint', frame: l.point||0 } : { pose: 'point', frame: 0 };
    if (mv==='walk' || ((mv==='jog' || mv==='run') && l.speedMs <= 3.5)){
      if (own) return { pose: 'flagside', frame: Math.floor(((a.dist||0)/1.1) % 4) };
      if (lib && lib.moves.walk) return MD.isoMoves.walk(lib, a, l.speedMs); return { pose: 'walk', frame: GAIT.frame(a, SP.POSES.walk, true) }; }
    if (mv==='jog' || mv==='run' || mv==='sprint'){
      if (own){ const q = lib && MD.isoMoves.ownPose? MD.isoMoves.ownPose(lib, a, l.speedMs, 'flag') : null; if (q){ a.own = 'flag'; return q; }   // (the closeout: the jog's legs, the flag held down, at their own cycle)
        const n = MD.isoMoves.count('flagrun'); if (n) return { pose: 'flagrun', frame: GAIT.frame(a, n) }; }   // (a library from before the closeout: its own twelve pictures, at the point of the cycle he has reached, whatever a player's run is drawn in)
      if (lib && lib.moves.run) return MD.isoMoves.run(lib, null, a, undefined, l.speedMs); return { pose: 'run', frame: GAIT.frame(a, SP.POSES.run) }; }
    return { pose: own? 'flagidle' : 'idle', frame: 0 };
  }

  // Draw-order depth for something on the ground at (X, Y) metres. Normally X + Y, but anyone in the
  // goalmouth in front of the X=105 goal is lifted above that whole goal: its net is nearer the viewer
  // than its line, and seeing a keeper through the mesh reads as "inside the net".
  const ZONE = { depth: 3.5, half: 5.0 };
  function goalmouthDepth(X, Y){
    const g = STAD.goalGeometry(1);
    if (X < g.gx && X > g.gx - ZONE.depth && Math.abs(Y - g.cy) < ZONE.half) return g.frontDepth + 0.02 + (X + Y - g.gx - g.cy)*0.001;
    return PR.depth(X, Y);
  }

  // the world angle from a player towards a point (normalised scene coordinates), in metre space
  const angleTo = (pl, pt) => Math.atan2((pt.y - pl.y)*DIM.W, (pt.x - pl.x)*DIM.L);

  // The heading a man is drawn facing (one of eight on screen). An action with an aim (a pass, a shot, a header, a tackle, a
  // trap) faces it. Otherwise, as before Q-b1, the movement's facing, once he moves faster than a shuffle.
  // Stage Q, Q-b1 (John, 12 December 2026: no snapping between directions, players turning towards the ball where appropriate):
  // the drawn heading is an angle that turns at a footballer's rate rather than jumping. As an aimed action ends he turns from
  // where he played the ball; standing, he turns gently to face the play, so that he sets off already facing about the right
  // way; moving slowly he faces where he goes, except a man of the side without the ball stepping back or across, who keeps
  // facing it. Turning towards an aim is still immediate, so the ball is struck exactly as before.
  const AIMED = { pass:1, shoot:1, volley:1, header:1, dive:1, catch:1, tackle:1, block:1, receive:1, chest:1, thigh:1, throw:1, placed:1, chip:1, glance:1, divehead:1, bicycle:1, punch:1, tip:1, smother:1, highfive:1 };
  const QB1 = () => !!(MD.STYLE && MD.STYLE.qb1!==false);
  // the gestures made to the camera (since 14 November 2026): a man shown a card, a man in dismay, arms aloft and the group hug
  const FRONT = (act, dv) => act==='booked' || act==='dismay' || (act==='celebrate' && (dv===0 || dv===3));
  const TURN = { move: 12, stand: 4.5, near: 1.0 };   // radians a second moving and standing; the ball nearer than this (metres) is not turned to
  const turnTo = (cur, target, max) => { let d = target - cur; while (d > Math.PI) d -= 2*Math.PI; while (d < -Math.PI) d += 2*Math.PI; if (d > max) d = max; else if (d < -max) d = -max; let f = cur + d; if (f > Math.PI) f -= 2*Math.PI; else if (f < -Math.PI) f += 2*Math.PI; return f; };
  function heading(pl, a, t, ctx, cut){
    const act = pl.action||'none';
    if (pl.aim && AIMED[act] && Math.hypot((pl.aim.x - pl.x)*DIM.L, (pl.aim.y - pl.y)*DIM.W) > 0.4){   // (the action's own aim: a man playing the ball where he stands has none)
      const ang = angleTo(pl, pl.aim) + (act==='bicycle'? Math.PI : 0);
      a.dir = PR.dir8(ang, a.dir, 0.05); a.ang = ang; a.ht = t;   // face the ball for a kick, a trap, a block; fly towards it for a dive or a slide (stage C2c: an overhead kick with his back to where it goes)
      return 'aim';
    }
    if (!QB1()){ if (pl.facingAngle!==undefined && (pl.speedMs > 0.2 || act!=='none')) a.dir = PR.dir8(pl.facingAngle, a.dir, HYST); return 'move'; }
    const dt = (cut || a.ht===undefined || t < a.ht || t - a.ht > 0.6)? null : t - a.ht; a.ht = t;
    const v = pl.speedMs||0, ball = ctx && ctx.ball; let target = a.ang, rate = TURN.move;
    const ballAng = ball && Math.hypot((ball.x - pl.x)*DIM.L, (ball.y - pl.y)*DIM.W) > TURN.near? angleTo(pl, ball) : undefined;
    const asWalking = STANDING[act] && v >= 0.7;   // (an action drawn walking while he is still on the move, a man in dismay walking away, faces where he walks)
    // (second iteration: the gestures made to the camera are made to it standing. They used to be turned to it after this
    // function, at once and whatever the man was doing, so a man in dismay walking back, or one running to the huddle with
    // his arms up, was drawn walking or running facing the camera whichever way he went, and no measure taken from this
    // function saw it. Now a man drawn walking or running faces where he goes, and turns to the camera as he stands.)
    if (FRONT(act, (pl.actionDetail && pl.actionDetail.variant)||0) && !asWalking) target = SP.HEADING.S;
    else if ((act!=='none' && !asWalking) || pl.intent==='jockey' || pl.intent==='shield' || pl.intent==='contain' || (pl.hasBall && v < 0.5)){ if (pl.facingAngle!==undefined) target = pl.facingAngle; }   // (the man on the ball, slow or still, faces as the play has him: shielding it, looking up)
    else if (v >= 0.5){ const va = Math.atan2((pl.vy||0)*DIM.W, (pl.vx||0)*DIM.L); target = va;
      const watch = ballAng!==undefined && ctx.poss && pl.teamId!==ctx.poss && PR.angleDiff(va, ballAng) > Math.PI/2 && v < (a.watch? 1.6 : 1.2); a.watch = watch; if (watch) target = ballAng; }   // stepping back or across, watching the ball (from under 1.2 m/s until over 1.6, so he does not flick between the two)
    else if (v > 0.2){ a.watch = false; if (pl.facingAngle!==undefined) target = pl.facingAngle; }
    else if (ballAng!==undefined){ target = ballAng; rate = TURN.stand; }
    if (target===undefined) target = pl.facingAngle!==undefined? pl.facingAngle : (SP.HEADING[a.dir]||0);
    a.ang = (a.ang===undefined || dt===null)? target : turnTo(a.ang, target, rate*dt);
    a.dir = PR.dir8(a.ang, a.dir, HYST);
    return 'move';
  }

  // one actor (player or referee) -> item
  function actorItem(kind, pl, kit, variant, st, t, cam, spr){
    const a = st.anim[kind+':'+(pl.id||'ref')] || (st.anim[kind+':'+(pl.id||'ref')] = { dir:'S', dist:0, lx: pl.x, ly: pl.y });
    // the distance he has covered drives his leg frames; a placement (a cut to a restart, a seek) is not a stride, but a
    // long step at a high fast-forward rate is (it used to be dropped past three metres, which froze the legs of a sprinter
    // at the fastest playback)
    const moved = Math.hypot((pl.x - a.lx)*DIM.L, (pl.y - a.ly)*DIM.W); if (!st.sceneCut && moved < 12){ a.dist += moved; GAIT.advance(a, moved, pl.movement, pl.speedMs); } a.lx = pl.x; a.ly = pl.y;
    const act = pl.action||'none';
    heading(pl, a, t, st.qb1Ctx, kind!=='player' || st.sceneCut);
    const dv = (pl.actionDetail && pl.actionDetail.variant)||0;
    if (FRONT(act, dv)){ if (!QB1()) a.dir = 'S'; }   // (with Q-b1 on, heading() has turned him to the camera, if he is standing for it)
    else if (act==='celebrate' && dv===2 && (pl.actionPhase||0) >= 0.45 && pl.aim){ a.dir = PR.dir8(angleTo(pl, pl.aim), a.dir, 0.05); if (QB1()) a.ang = angleTo(pl, pl.aim); }   // the knee slide faces the crowd
    const pf = kind==='ref'? refPose(pl, a) : kind==='line'? linePose(pl, a) : poseFor(pl, a, t); const pose = pf.pose, lift = pf.lift;
    // a pose is asked for by a frame it has: an action taken while walking or running came with the stride's frame, which a
    // one-frame pose (set, poke, block, booked, kneel, the referee's card) does not have, so the painted picture was not
    // found and the generated figure was drawn for those moments (found by tools/hair-audit.js, fixed in 1.7.1)
    const frame = (pf.frame||0) % ((MD.isoMoves && MD.isoMoves.count(pose)) || SP.POSES[pose] || 1);   // by the drawn style's own count where it has the pose (its walk has eight frames)
    const k = kind==='ref' && pose==='card'? Object.assign({}, kit, { card: pl.signal }) : kind==='line'? Object.assign({}, kit, { card: 'flag' }) : kit;
    const m = PR.toMetres(pl.x, pl.y); const g = PR.project(m.X, m.Y, 0, cam); const p = lift? PR.project(m.X, m.Y, lift, cam) : g;
    // (a man in an action, a pass or a save or a celebration, always has his picture made now: only walking, running and
    // standing pictures wait a frame under the allowance, so the picture showing as the ball is played is never late)
    const acting = kind!=='ref' && !!pl.action && pl.action!=='none';
    // (and no man waits twice running: one who was shown his last picture again in the frame before has this one made now)
    let sprite = MD.isoAssets && MD.isoAssets.get(k, variant, a.dir, pose, frame, spr, acting || a.stale > 0);
    // over this frame's allowance of new pictures (a style with its own library; iso-assets.js): the picture he was last shown
    // in at this size, once more, and failing that the picture is made after all. A man is never left without one.
    if (!sprite && MD.isoAssets && MD.isoAssets.refused && MD.isoAssets.refused()){
      // (Stage Q, Q-c3: not a picture the library has since given up, whose cell may now hold another; iso-assets.js)
      if (a.shown && a.shownSpr===spr && !a.shown.dead){ sprite = a.shown; a.stale = (a.stale||0) + 1; if (MD.isoAssets.heldOver) MD.isoAssets.heldOver(a.stale); }
      else sprite = MD.isoAssets.get(k, variant, a.dir, pose, frame, spr, true);
    } else a.stale = 0;
    if (!sprite && MD.isoMoves){ const fb = MD.isoMoves.fallback(pose, frame); if (fb) sprite = (MD.isoAssets && MD.isoAssets.get(k, variant, a.dir, fb.pose, fb.frame, spr)) || SP.get(k, variant, a.dir, fb.pose, fb.frame, spr); }   // a style's own movement asked for before its sheet is read
    if (!sprite) sprite = SP.get(k, variant, a.dir, pose, frame, spr);
    a.shown = sprite; a.shownSpr = spr;
    return { kind, key: kind+':'+(pl.id||'ref'), pl, depth: goalmouthDepth(m.X, m.Y), sx: Math.round(p.sx), sy: Math.round(p.sy), gsx: Math.round(g.sx), gsy: Math.round(g.sy), lift: lift||0, sprite, dir: a.dir, pose };
  }

  // Who wears what. The two sides wear the kits the presentation gives them. Each goalkeeper and the referee are dressed
  // here, for this match, so that nobody can be mistaken for anybody else. The referee wears black unless a shirt on the
  // pitch is dark. Each keeper wears the first colour of a short list that stands clear of the opposing side's shirt
  // above all, then of his own side's, the referee and the grass, and that differs from the other keeper's. Distances
  // are the same plain measure the kit-clash rule uses (110 apart is the game's line between two shirts being alike).
  const KEEPER_COLOURS = ['#F2C200', '#9AA0A6', '#F28C28', '#35B7E8', '#8A4FD0', '#E85D9A', '#C4E538', '#0FB5AE', '#F4F4F4', '#B0123B', '#1D3F8F', '#5B3A29'];   // yellow, grey, orange, sky, purple, pink, lime, teal, white, crimson, royal blue, brown
  const REFEREE_COLOURS = ['#1A1A1A', '#7B1E3A', '#C9CDD2', '#6A3FA0', '#E46A1F', '#F0F0F0', '#D9A400', '#E85D9A'];   // black, maroon, silver, purple, orange, white, gold, pink
  const GRASS_COLOUR = '#3C9A46'; const NEAR = 110;
  const rgbOf = c => MD.rgbOf? MD.rgbOf(c) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));   // club colours come as #rrggbb or hsl()
  const apart = (a, b) => { const x = rgbOf(a), y = rgbOf(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  // the first colour in the list that keeps every required distance; failing that, the one that comes nearest to doing so
  const clearest = (list, needs) => { let best = list[0], bestS = -1; for (const c of list){ let sc = Infinity; for (const [o, d] of needs) sc = Math.min(sc, apart(c, o)/d); if (sc >= 1) return c; if (sc > bestS){ bestS = sc; best = c; } } return best; };
  const kitMemo = typeof WeakMap!=='undefined'? new WeakMap() : null;
  function kitsFor(teams){
    let k = kitMemo && kitMemo.get(teams); if (k) return k;
    const shirts = c => (MD.shirtColours? MD.shirtColours(c) : [c.primary]); const hs = shirts(teams.home.kit), as = shirts(teams.away.kit);
    const ref = clearest(REFEREE_COLOURS, hs.concat(as).map(c => [c, NEAR]).concat([[GRASS_COLOUR, 100]]));
    const keeperOf = (own, opp, other) => clearest(KEEPER_COLOURS, opp.map(c => [c, NEAR]).concat(own.map(c => [c, 90]), [[ref, 90], [GRASS_COLOUR, 100]], other? [[other, 70]] : []));
    const hg = keeperOf(hs, as, null), ag = keeperOf(as, hs, hg);
    const keeper = c => ({ primary: c, secondary: '#1F2A44', pattern:'plain', gk: true });
    k = { home: teams.home.kit, away: teams.away.kit, homeGK: keeper(hg), awayGK: keeper(ag), ref: ref===SP.REF_KIT.primary? SP.REF_KIT : { primary: ref, secondary: '#F2F2F2', pattern:'plain' } };
    if (kitMemo) kitMemo.set(teams, k); return k;
  }

  function build(scene, teams, st, now, cam, spr){
    const items = [], shadows = []; const t = scene.t||0;
    const home = teams.home, away = teams.away; const kits = kitsFor(teams);
    let carrier = null; const holder = scene.players.find(q => q.hasBall && !q.sentOff); st.qb1Ctx = { ball: scene.ball, poss: holder? holder.teamId : null };   // (Stage Q, Q-b1: what a man standing turns to)
    for (const pl of scene.players){
      if (pl.sentOff && !pl.offShown) continue;                 // off the pitch: not drawn (Stage Q, Q-b4: but for a man seen leaving after a change, or a substitute seen waiting to come on)
      const kit = pl.teamId===home.id? home.kit : away.kit;
      const gk = pl.role==='GK'? (pl.teamId===home.id? kits.homeGK : kits.awayGK) : kit;
      const it = actorItem('player', pl, gk, SP.variantFor(pl.id), st, t, cam, spr);
      items.push(it); shadows.push({ sx: it.gsx, sy: it.gsy, w: 0.9, ring: !!pl.hasBall });
      if (pl.hasBall) carrier = it;
    }
    if (scene.ref){ const it = actorItem('ref', scene.ref, kits.ref, { skin:1, hair:0, style:1 }, st, t, cam, spr); items.push(it); shadows.push({ sx: it.gsx, sy: it.gsy, w: 0.9 }); }
    if (scene.lines) for (const l of scene.lines){ const it = actorItem('line', l, kits.ref, { skin: l.side? 2 : 0, hair: 0, style:1 }, st, t, cam, spr); items.push(it); shadows.push({ sx: it.gsx, sy: it.gsy, w: 0.9 }); }   // (Stage D: the linesmen)
    // the ball: shadow at its ground point, the ball itself lifted by its height (the scene already puts a controlled
    // ball a touch ahead of its owner's feet, and blends it onto the spot it is struck from or lost at)
    // (the close of stage B3: a ball carried in the hands is drawn there by a style that has pictures of a man carrying it;
    // a style without them draws it at his feet, as before)
    const libC = MD.isoMoves? MD.isoMoves.active() : null; const b = (scene.ball.carried && scene.ball.feet && !(libC && libC.poses.carry))? Object.assign({}, scene.ball, scene.ball.feet, { z: 0 }) : scene.ball; const bm = PR.toMetres(b.x, b.y); const bz = Math.max(0, b.z||0)*PR.BALL_Z_M;
    const bg = PR.project(bm.X, bm.Y, 0, cam), bp = PR.project(bm.X, bm.Y, bz, cam);
    shadows.push({ sx: Math.round(bg.sx), sy: Math.round(bg.sy), w: 0.5, ball: true });
    // a ball in the air at a man's hands or head is drawn in front of him, not hidden behind his sprite (a lift of the
    // draw order by a stride of depth); on the ground it sorts with everything else
    items.push({ kind:'ball', key:'ball', depth: goalmouthDepth(bm.X, bm.Y) + (bz > 0.5? 1.2 : 0.06), sx: Math.round(bp.sx), sy: Math.round(bp.sy), gsx: Math.round(bg.sx), gsy: Math.round(bg.sy), z: bz });
    // goals
    if (STAD.nearPylons) STAD.nearPylons().forEach((q, i) => items.push({ kind:'pylon', key:'pylon'+i, X: q.X, Y: q.Y, depth: q.depth }));   // the near corners' floodlights, in front of the near terrace
    for (const end of [0, 1]){ const g = STAD.goalGeometry(end); items.push({ kind:'goal', key:'goal'+end+'b', end, part:'back', depth: g.backDepth }); items.push({ kind:'goal', key:'goal'+end+'f', end, part:'front', depth: g.frontDepth }); }
    items.sort((p, q) => (p.depth - q.depth) || (p.key < q.key? -1 : p.key > q.key? 1 : 0));
    return { items, shadows };
  }

  MD.iso.actors = { build, heading, FRONT, frontInHeading: true, QB1_CAD, poseFor, refPose, linePose, goalmouthDepth, kitsFor, KEEPER_COLOURS, REFEREE_COLOURS, STRIDE_M, GAIT, HYST, ZONE, JUMP };
})(typeof window!=='undefined'? window : globalThis);
