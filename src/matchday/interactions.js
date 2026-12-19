// ============================================================================
//  Matchday: interactions
//  The beats of every ball action, decided before anything is drawn:
//    setup -> set feet -> CONTACT -> flight or roll -> receive/control,
//    save, block or miss -> recovery.
//  From the ball keyframes it derives, per player, timed action windows
//  with a normalised phase (pass, shoot, receive, tackle, block, dive, set,
//  celebrate, booked), the ball's state at any moment (controlled,
//  travelling, loose, dead), when a loose ball is actually brought under
//  control by the player the timeline hands it to, and a camera interest
//  point. Renderers read these; they never work any of it out themselves.
// ============================================================================
(function(root){
  const MD = root.Matchday;
  const DIM = { L: 105, W: 68 }; const B = MD.behaviour;
  const CONTROL_RADIUS = 1.6;     // metres: within this the carrier has the ball
  const CONTROL_GRACE = 1.6;      // seconds a loose ball waits for its new owner before we give up and snap

  // Decide when each hand-over key really takes effect: the ball waits (loose) at the key point
  // until its new carrier is close, up to a grace period. traj.at(i, t) gives planned positions.
  const challengeControl = (k, next) => Math.max(k.t, Math.min(k.t + 0.5, next? next.t - 0.2 : k.t + 0.5));
  // known before the simulation runs (the planner reads the ball's state while it plans): a challenge's control time
  function presetControl(keys){ for (let i=0;i<keys.length;i++){ const k = keys[i]; if ((k.tackle || k.block) && k.carrier) k.controlT = challengeControl(k, keys[i+1]); } return keys; }
  function controlTimes(ctx, traj){
    const keys = ctx.keys;
    for (let i=0;i<keys.length;i++){
      const k = keys[i];
      k.controlT = k.t;
      if (!k.carrier || k.kind==='launch') continue;
      if (k.kind==='restart' || k.cut) continue;           // restarts are placed, not chased
      const pi = ctx.index[k.carrier]; if (pi===undefined) continue;
      const next = keys[i+1];
      // a ball won in a tackle or stopped by a block lies where it was met while the man who met it gets up to it: it does
      // not jump to his feet at the instant of the challenge
      if (k.tackle || k.block){ k.controlT = challengeControl(k, next);
        // stage C2b: a tackle won with a stretch leaves the ball where it was met until he is on it (within the control radius),
        // as any ball he goes to collect; never past his next touch. Only with stage C2 on
        if (k.tackle && !(MD.STYLE && (MD.STYLE.c1===false || MD.STYLE.b2===false || MD.STYLE.c2===false))){ const limit = Math.min(k.t + CONTROL_GRACE, next? next.t - 0.2 : k.t + CONTROL_GRACE);
          let tt = k.controlT; while (tt < limit){ const q = traj.at(pi, tt); if (B.dm(q.x, q.y, k.x, k.y) <= CONTROL_RADIUS) break; tt += traj.dt; } k.controlT = Math.max(k.controlT, Math.min(tt, limit)); }
        continue; }
      const limit = Math.min(k.t + CONTROL_GRACE, next? next.t - 0.2 : k.t + CONTROL_GRACE);
      let tt = k.t, found = k.t;
      while (tt <= limit){ const q = traj.at(pi, tt); if (B.dm(q.x, q.y, k.x, k.y) <= CONTROL_RADIUS){ found = tt; break; } tt += traj.dt; found = tt; }
      k.controlT = Math.max(k.t, Math.min(found, limit));
    }
  }

  // Per-player action windows: { from, to, action, aimX, aimY, contact, ... }
  // Actions: pass, shoot, volley, header, receive, catch, dive, getup, block (slide/line flags), tackle (slide
  // flag), set, celebrate, booked, dismay. A renderer without art for one of them falls back to a near pose.
  function actions(ctx){
    const keys = ctx.keys; const cues = {}; for (const pl of ctx.players) cues[pl.id] = [];
    const add = (id, from, to, action, extra) => { if (id && cues[id]) cues[id].push(Object.assign({ from, to, action }, extra||{})); };
    // The close of stage B3 (John, 5 December 2026, 18:43: "select the appropriate animation according to the position, height
    // and trajectory of the ball. I don't want every goalkeeper save to look identical"). The full-length dive, where the
    // style has it (iso-moves.js), for a ball that arrives towards a corner, at least 1.7 m from the middle of the goal, between
    // half a metre and the bar, struck from inside some 25 m (a penalty, a free kick or a shot from close in, which leaves him no
    // time to move his feet); a ball nearer him, along the ground or from further out keeps the dives and parries there were.
    // The C2 closeout (John, 7 December 2026, 17:22, option A): with stage C2d on, "at least 1.7 m" is measured across the goal
    // from where the keeper himself stands as the ball is struck, not from the middle of the goal, so that a keeper drawn across
    // by an earlier shot or deflection does not dive full length for a ball that comes straight at him (and one left on the wrong
    // side may). With C2d off, the rule of the close of stage B3 as it was.
    const fullDive = (at, from, gkId) => { let side = Math.abs(at.y - 0.5)*DIM.W; const zm = (at.z1||0)*3, dist = from? Math.hypot((at.x - from.x)*DIM.L, (at.y - from.y)*DIM.W) : 99;
      if (ctx.c2d && ctx.traj && from && gkId!==undefined && ctx.index[gkId]!==undefined){ const g = ctx.traj.at(ctx.index[gkId], from.t); if (g) side = Math.abs(at.y - g.y)*DIM.W; }
      return side >= 1.7 && zm >= 0.5 && zm <= 2.5 && dist <= 25; };
    // stage C2c: how a shot is struck (timeline.js finishes; the chip is chosen in scene.js). A flick and a glance are both met off
    // the side of the head; an overhead kick and a bicycle kick are the same strike, he has his back to the goal
    const FIN_ACTION = { diving: 'divehead', bicycle: 'bicycle', overhead: 'bicycle', glance: 'glance', flick: 'glance', placed: 'placed', chip: 'chip' };
    const strikeAction = k => (k.fin && FIN_ACTION[k.fin]) || (k.technique==='header'? 'header' : k.technique==='volley'? 'volley' : k.technique==='throw'? 'throw' : k.technique==='punch'? 'punch' : k.shot? 'shoot' : 'pass');   // (stage C2d: a keeper's punched clearance)   // (stage C2b: a throw-in)
    const deliveredFrom = i => { for (let j = i - 1; j >= 0 && j >= i - 3; j--) if (keys[j].kind==='launch') return keys[j]; return null; };   // where the ball he meets was played from
    for (let i=0;i<keys.length;i++){
      const k = keys[i]; const nk = keys[i+1], pk = keys[i-1];
      if (k.kind==='launch' && k.carrier && !k.parry){
        const act = strikeAction(k); const aerial = act==='header' || act==='volley' || act==='glance' || act==='punch';
        // the wind-up starts half a second before the strike, or just after the block or save he has only just made
        const lead = Math.min(aerial? 0.45 : act==='throw'? 0.6 : 0.5, (pk && pk.carrier===k.carrier && (pk.block || pk.save || pk.tackle))? Math.max(0.1, k.t - pk.t - 0.15) : 9);
        // stage C2c: a diving header (the take-off, flat out at the contact, down on his chest, then up) and an overhead kick (the
        // take-off, the contact on his back in the air, coming down, landed, then up); a glance and a flick face the ball as it comes
        if (act==='divehead'){ add(k.carrier, k.t - 0.4, k.t + 0.5, act, { aimX: nk? nk.x : k.x, aimY: nk? nk.y : k.y, contact: k.t, z: k.z0||0 }); add(k.carrier, k.t + 0.5, k.t + 1.5, 'getup', {}); }
        else if (act==='bicycle'){ add(k.carrier, k.t - 0.45, k.t + 1.15, act, { aimX: nk? nk.x : k.x, aimY: nk? nk.y : k.y, contact: k.t, z: k.z0||0, back: true }); add(k.carrier, k.t + 1.15, k.t + 2.1, 'getup', {}); }
        else if (act==='glance'){ const df = deliveredFrom(i) || pk || k; add(k.carrier, k.t - lead, k.t + 0.45, act, { aimX: df.x, aimY: df.y, contact: k.t, z: k.z0||0 }); }
        else { const full = aerial? 0.45 : act==='throw'? 0.6 : 0.5, tail = aerial? 0.45 : 0.35; add(k.carrier, k.t-lead, k.t+((ctx.c2d && lead < full)? Math.max(0.08, tail*lead/full) : tail), act, { aimX: nk? nk.x : k.x, aimY: nk? nk.y : k.y, contact: k.t, z: k.z0||0, firstTime: k.technique==='first-time' }); }   // (stage C2d: a kick made straight after winning the ball is quicker all through, so that the foot still meets it in the contact picture)
        if (k.shot && nk){
          const gk = nk.keeper || (nk.save? nk.carrier : null) || ctx.gkOf[ctx.other(k.team)];
          // the keeper facing a shot sets himself as it is struck, then saves, is beaten or dives in vain
          if (gk && (nk.save || nk.kind==='goal' || nk.post || nk.line || nk.wall) && nk.nogoal!=='foul') add(gk, k.t-1.0, nk.wall? nk.t+0.4 : nk.t-0.45, 'set', { aimX: k.x, aimY: k.y });
          // stage B2, a direct free kick: which way the goalkeeper went is the record's (as the taker sees it: 0 left, 1 he
          // stayed where he was, 2 right). Beaten, or watching it go wide or onto the woodwork, he goes that way or stands.
          if (gk && nk.fk && (nk.kind==='goal' || nk.post || nk.out)){
            const sg = nk.x > 0.5? 1 : -1, side = nk.fk.dive===1? 0 : (nk.fk.dive===2? 1 : -1)*sg;
            if (!nk.save && !(nk.kind==='goal' || nk.post)) add(gk, k.t-1.0, nk.t-0.45, 'set', { aimX: k.x, aimY: k.y });
            if (side){ add(gk, nk.t-0.45, nk.t+0.8, 'dive', { aimX: nk.x, aimY: 0.5 + side*2.9/DIM.W, beaten: true, full: true, cph: 0.36, z: Math.max(nk.z1||0, 0.9/3) }); add(gk, nk.t+0.8, nk.t+2.0, 'getup', {}); }   // (the close of stage B3: at full length)
            else add(gk, nk.t-0.45, nk.t+0.9, 'set', { aimX: k.x, aimY: k.y });
          }
          else if (gk && k.fin==='chip' && (nk.kind==='goal' || nk.post)){ add(gk, k.t, nk.t+0.8, 'dismay', { variant: 0 }); }   // stage C2c: chipped: it goes over him, and he knows it
          else if (gk && (nk.kind==='goal' || nk.post || nk.line) && nk.nogoal!=='foul'){ add(gk, nk.t-0.45, nk.t+0.8, 'dive', { aimX: nk.x, aimY: nk.y, beaten: true, full: fullDive(nk, k, gk), cph: 0.36, z: nk.z1||0 }); add(gk, nk.t+0.8, nk.t+2.0, 'getup', {}); }
          // a miss, the woodwork or a last-gasp clearance: the shooter shows it, one of three ways
          if (nk.out || nk.post || nk.line){ const h = MD.hashString((k.eventId||'')+':'+k.carrier); const variant = nk.post? (h%2? 2 : 0) : (h%3); const up = act==='divehead'? k.t + 1.5 : act==='bicycle'? k.t + 2.1 : 0; add(k.carrier, Math.max(nk.t+0.6, up), Math.max(nk.t+3.2, up + 2.6), 'dismay', { kind: nk.post? 'woodwork' : nk.line? 'line' : (nk.miss||'wide'), variant }); }
        }
      }
      if (k.kind==='arrive' && k.carrier && !k.save && !k.block){
        // met in the air and struck straight away: the header/volley cue covers it; otherwise a first touch
        const struckNow = nk && nk.kind==='launch' && nk.carrier===k.carrier && nk.t - k.t < 0.6;
        if (k.catch) add(k.carrier, k.t-0.6, k.t+0.7, 'catch', { aimX: pk? pk.x : k.x, aimY: pk? pk.y : k.y, contact: k.t, z: k.z1||0 });
        else if (!struckNow){
          // the first touch; it ends before his next kick begins (a late-collected ball can run close to it)
          const ct = k.controlT||k.t; const nextKick = (nk && nk.kind==='launch' && nk.carrier===k.carrier)? nk.t - 0.5 : Infinity;
          const to = Math.min(ct + 0.55, nextKick - 0.05);
          const c2on = !!(MD.STYLE && MD.STYLE.c1!==false && MD.STYLE.b2!==false && MD.STYLE.c2!==false);
          if (c2on && k.c2c){ add(k.carrier, ct-0.25, Math.min(ct + 0.4, nextKick - 0.05), k.c2c, { aimX: pk? pk.x : k.x, aimY: pk? pk.y : k.y, contact: ct, z: k.z1||0 }); }   // stage C2a: on the chest or the thigh, cushioned down
          else if (c2on && k.c2d){ add(k.carrier, ct-0.2, ct + 0.3, 'block', { aimX: pk? pk.x : k.x, aimY: pk? pk.y : k.y, contact: ct, z: 0, deflect: true }); }   // stage C2a: a leg out, and the ball comes off it
          else if (to > ct - 0.15) add(k.carrier, ct-0.15, to, 'receive', { aimX: pk? pk.x : k.x, aimY: pk? pk.y : k.y, contact: ct, z: k.z1||0, intercept: !!k.intercept });
        }
      }
      if (k.save && k.carrier){
        // stage C2d: a second save straight after his first: he scrambles up and across to it, rather than getting up at leisure
        if (k.scramble && ctx.c2d){ const cs = cues[k.carrier]; for (let c = cs.length - 1; c >= 0; c--){ const q = cs[c]; if (q.action==='getup' && q.from < k.t && q.from > k.t - 4.5){ q.action = 'scramble'; q.to = Math.max(q.from + 0.2, k.t - 0.5); break; } } }
        // stage C2d (timeline.js keepers): his fingertips over the bar; a smother at a forward's feet; a high ball straight at him
        // punched away with both fists. Round the post is the dive he has (at full length from close in)
        const at = { aimX: pk? pk.x : k.x, aimY: pk? pk.y : k.y, contact: k.t, z: k.z1||0 };
        if (ctx.c2d && k.gk==='tipover'){ add(k.carrier, k.t-0.45, k.t+0.55, 'tip', at); add(k.carrier, k.t+0.55, k.t+1.7, 'getup', {}); }
        else if (ctx.c2d && k.gk==='smother'){ add(k.carrier, k.t-0.4, k.t+0.6, 'smother', at); add(k.carrier, k.t+0.6, k.t+1.5, 'getup', { held: true }); }
        else if (ctx.c2d && k.gk==='fist'){ add(k.carrier, k.t-0.45, k.t+0.4, 'punch', at); }
        else if (ctx.c2d && k.gk==='tippost'){ add(k.carrier, k.t-0.5, k.t+0.8, 'dive', { aimX: k.x, aimY: k.y, contact: k.t, z: k.z1||0, parry: true, full: !!k.full, tip: true }); add(k.carrier, k.t+0.8, k.t+2.0, 'getup', {}); }
        else if (k.catch) add(k.carrier, k.t-0.5, k.t+0.8, 'catch', { aimX: pk? pk.x : k.x, aimY: pk? pk.y : k.y, contact: k.t, z: k.z1||0 });
        else { add(k.carrier, k.t-0.5, k.t+0.8, 'dive', { aimX: k.x, aimY: k.y, contact: k.t, z: k.z1||0, parry: !!k.parried, full: !!pk && fullDive(k, pk, k.carrier) }); add(k.carrier, k.t+0.8, k.t+2.0, 'getup', {}); }
      }
      if (k.block && k.carrier && !k.wall){ add(k.carrier, k.t-0.4, k.t+0.6, 'block', { aimX: pk? pk.x : k.x, aimY: pk? pk.y : k.y, contact: k.t, slide: !!k.slide, line: !!k.line }); }
      if (k.tackle && k.carrier){ const aim = k.tackleFrom? k : (pk||k); add(k.carrier, k.t-0.5, k.t+0.55, 'tackle', { aimX: aim.x, aimY: aim.y, contact: k.t, slide: k.slide!==false }); }
      if (k.kind==='restart' && k.carrier && !k.throwin){ const n2 = keys.slice(i+1).find(x=>x.kind==='launch'); if (n2 && n2.carrier===k.carrier && n2.t - k.t < 12) add(k.carrier, n2.t-0.5, n2.t+0.35, 'pass', { aimX: keys[n2.idx+1]? keys[n2.idx+1].x : n2.x, aimY: keys[n2.idx+1]? keys[n2.idx+1].y : n2.y, contact: n2.t }); }
    }
    for (const e of ctx.events){ if (e.type===MD.EVENT.CARD && e.playerId) add(e.playerId, e.matchSecond-0.5, e.matchSecond+2.5, 'booked'); }
    // stage C1, a man taken on: the attacker's feint and cut past (or his turn back), and the beaten defender's lunge
    for (const x of (ctx.takeOns||[])){
      if (x.outcome==='beat'){ add(x.playerId, x.t - 0.35, x.t + 0.25, 'feint', { side: x.side }); add(x.defenderId, x.t - 0.15, x.t + 0.3, 'lunge', { aimX: x.x, aimY: x.y, side: x.side }); }
      else if (x.outcome==='held') add(x.playerId, x.t - 0.2, x.t + 0.5, 'turn', { side: x.side });
    }
    // a foul: a clumsy slide from the offender at the man on the ball, who goes down on his knees for a moment
    for (const f of (ctx.fouls||[])){
      if (!f.handball) add(f.playerId, f.t-0.45, f.t+0.6, 'tackle', { aimX: f.x, aimY: f.y, contact: f.t, slide: !f.mild });   // (Stage D, D-b: a bookable foul is a trip, standing)
      if (f.victimId!==null && f.victimId!==undefined) add(f.victimId, f.t+0.05, f.t+2.4, 'dismay', { variant: 1 });
    }
    for (const c of (ctx.extraCues||[])) add(c.id, c.from, c.to, c.action, c.extra);   // (Stage S, S-d: a man injured, down and getting up)
    // set-piece and celebration windows: a plain action name spans the window; a list gives timed segments with extras
    for (const w of ctx.windows) for (const id in w.anim){
      const an = w.anim[id];
      if (typeof an==='string') add(id, w.from+0.8, w.to-1.8, an);
      else for (const seg of an) add(id, w.from + seg.from, Math.min(w.to, w.from + seg.to), seg.action, Object.assign({}, seg.extra||{}, seg.aim? { aimX: seg.aim.x, aimY: seg.aim.y } : {}));
    }
    for (const id in cues) cues[id].sort((a,b)=>a.from-b.from);
    return cues;
  }

  // The ball at t, honouring control times: {x,y,z,carrier,team,state,inFlight,from,to,progress}
  // position along a move that accelerates over the first `ramp` of it, cruises, and brakes over the last `ramp`
  function trapezoid(u, ramp){
    if (ramp <= 0) return u; const flat = 1 - 2*ramp; const vmax = 1/(ramp + flat);   // distance = area under the speed profile = 1
    if (u < ramp) return vmax*u*u/(2*ramp);
    if (u < 1 - ramp) return vmax*(ramp/2 + (u - ramp));
    const r = 1 - u; return 1 - vmax*r*r/(2*ramp);
  }
  // Stage Q, Q-b2, Q1 (John, 13 December 2026: "correct the trajectory of shots that go over or wide of the goal, ensuring the ball
  // doesn't abruptly drop to the ground or roll through the net"). A shot that misses goes on as a ball does: from the pace and the
  // height it had as its flight ended, under gravity, until it comes down or reaches the front of the terrace behind the goal (some
  // four metres behind the line: the grass beyond it is three and a half). One over the bar stays above the bar until it is past the
  // back of the net and drops at the foot of the terrace; one wide of a post stays wide of it, bounces once and rolls to a stop. It
  // never turns back across the line of the post, never passes through the net and never changes height except as a ball falls.
  // Until Q-b2 it was put on the ground in one frame where its flight ended, a stride short of the line, and rolled on along its line
  // of flight, which for a shot over the bar is into the goal.
  const Q1 = { POST: 3.66, BAR: 2.44, NET: 1.9, WALL: 4.1, G: 9.8 };
  function missPath(ctx, keys, i, k0){
    if (k0.q1) return k0.q1;
    const pk = keys[i-1]; let vx = 0, vy = 0, vz = 0;
    if (pk && pk.kind==='launch' && k0.t - pk.t > 0.15){ const a = ballAt(ctx, k0.t - 0.06), b = ballAt(ctx, k0.t - 0.01); vx = (b.x - a.x)*DIM.L/0.05; vy = (b.y - a.y)*DIM.W/0.05; vz = (b.z - a.z)*3/0.05; }
    const gx = k0.x > 0.5? 1 : 0, sgn = gx? 1 : -1, over = k0.miss==='over';
    let vh = Math.hypot(vx, vy); if (vh < 1 || vx*sgn <= 0){ vx = sgn*12; vy = 0; vh = 12; }
    const sp0 = Math.max(9, Math.min(24, vh)); vx *= sp0/vh; vy *= sp0/vh; if (vx*sgn < 5) vx = sgn*5;
    const z0 = Math.max(0, (k0.z1||0)*3), dLine = Math.max(0, (gx - k0.x)*sgn*DIM.L), y0 = (k0.y - 0.5)*DIM.W, side = y0 >= 0? 1 : -1;
    if (over){ const tau = (dLine + Q1.NET + 0.3)/Math.abs(vx); vz = Math.min(8, Math.max(vz, (Q1.BAR + 0.35 - z0 + 0.5*Q1.G*tau*tau)/tau)); }   // above the bar until it is past the back of the net
    else { vz = Math.max(-6, Math.min(3, vz));
      if (Math.abs(y0) >= Q1.POST){ const tn = (dLine + Q1.NET)/Math.abs(vx); if (side*(y0 + vy*tn) < Q1.POST + 0.35) vy = side*(Q1.POST + 0.35 - Math.abs(y0))/tn; } }   // wide of the post, and it stays wide of it
    const sp = Math.hypot(vx, vy), ux = vx/sp, uy = vy/sp;
    const tg = (vz + Math.sqrt(vz*vz + 2*Q1.G*z0))/Q1.G, tw = (dLine + Q1.WALL)/Math.abs(vx), sMax = (dLine + Q1.WALL - 0.3)*sp/Math.abs(vx);
    let f;
    if (tw <= tg){
      // it reaches the terrace first: it stops there and drops at its foot
      const zw = z0 + vz*tw - 0.5*Q1.G*tw*tw, vw = Math.min(0, vz - Q1.G*tw)*0.4, td = (vw + Math.sqrt(vw*vw + 2*Q1.G*zw))/Q1.G, hb = Math.min(0.3, 0.1*zw);
      f = tau => { if (tau <= tw) return [sp*tau, z0 + vz*tau - 0.5*Q1.G*tau*tau]; const a = tau - tw, back = 0.35*Math.min(1, a/Math.max(0.2, td));
        if (a <= td) return [sp*tw - back, zw + vw*a - 0.5*Q1.G*a*a]; const b2 = a - td; return [sp*tw - back, b2 < 0.3? hb*Math.sin(Math.PI*b2/0.3) : 0]; };
    } else {
      // it comes down first: one low bounce, and it rolls to a stop short of the terrace
      const sg = sp*tg, v1 = sp*0.55, dec = 7, ts = v1/dec, vb = Math.min(2.4, 0.35*Math.abs(vz - Q1.G*tg)), tb = 2*vb/Q1.G;
      f = tau => { if (tau <= tg) return [Math.min(sMax, sp*tau), Math.max(0, z0 + vz*tau - 0.5*Q1.G*tau*tau)]; const a = tau - tg, c = Math.min(a, ts);
        return [Math.min(sMax, sg + v1*c - 0.5*dec*c*c), a < tb? Math.max(0, vb*a - 0.5*Q1.G*a*a) : 0]; };
    }
    return (k0.q1 = { f, ux, uy });
  }
  // (Stage Q, Q-c2: every ball returned has the same fields in the same order, placed and deflected left undefined where they
  // do not apply, so the code reading it keeps one shape to deal with; an undefined field reads exactly as a missing one)
  function ballAt(ctx, t){
    const keys = ctx.keys;
    const i = ctx.lastIndex(keys, t, k=>k.t);
    if (i<0) return { x:0.5, y:0.5, z:0, carrier:null, team: ctx.H, state:'dead', placed:undefined, inFlight:false, deflected:undefined, from:null, to:null, progress:0 };
    const k0 = keys[i], k1 = keys[i+1];
    const lerp = (a,b,u) => a + (b-a)*u; const smooth = u => u<0? 0 : u>1? 1 : u*u*(3-2*u);
    const held = !k1 || k1.t<=k0.t || k1.cut;
    const dead = k0.kind==='goal' || k0.out || (held && k0.kind!=='restart' && k0.kind!=='hold' && k0.kind!=='arrive');
    const c2on = !!(MD.STYLE && MD.STYLE.c1!==false && MD.STYLE.b2!==false && MD.STYLE.c2!==false);
    if (k0.kind==='launch' && k1 && k0.c2 && c2on){
      // stage C2a: along the ground, losing pace as it rolls (it arrives at a little over half the speed it set off at); or in
      // the air, landing short of where it is met, then a hop or two, each as high as its time off the ground allows (a ball
      // in the air for t seconds rises g t^2 / 8), skidding on and slowing
      const u = Math.max(0, Math.min(1, (t-k0.t)/(k1.t-k0.t))), T = k1.t - k0.t, z0 = k0.z0||0, z1 = k1.z1||0; let s, z;
      if (k0.c2.m==='g'){ const K = 0.55; s = (2*u - (1 - K)*u*u)/(1 + K); z = lerp(z0, z1, u); }
      else {
        const a = k0.c2.a, ua = 0.55*a/(1 - 0.45*a), H = Math.min(1, Math.hypot(k1.x-k0.x, k1.y-k0.y)*1.6)*(k0.arc!==undefined? k0.arc : 1);
        if (u < ua){ const w = u/ua; s = a*w; z = H*Math.sin(Math.PI*w) + z0*(1 - w); }
        else { const w = (u - ua)/(1 - ua), Tg = T*(1 - ua); s = a + (1 - a)*(2*w - 0.5*w*w)/1.5;
          const hop = (w0, w1) => { const tb = (w1 - w0)*Tg, hm = 9.8*tb*tb/8; return (w >= w0 && w < w1)? Math.min(H*0.35, hm/3)*Math.sin(Math.PI*(w - w0)/(w1 - w0)) : 0; };
          z = hop(0, 0.45) + hop(0.45, 0.7) + z1*w; }
      }
      return { x: lerp(k0.x,k1.x,s), y: lerp(k0.y,k1.y,s), z, carrier:null, team:k0.team, state:'travelling', placed:undefined, inFlight:true, deflected:undefined, from:k0, to:k1, progress:u };
    }
    if (k0.kind==='launch' && k1){
      const u = (t-k0.t)/(k1.t-k0.t); const dist = Math.hypot(k1.x-k0.x, k1.y-k0.y);
      // a flight rises in an arc over the straight line from its launch height to the height it is met at
      const arc = k0.arc!==undefined? k0.arc : (k1.kind==='goal'? 0.35 : k0.parry? 0.25 : 1);
      let z = Math.min(1, Math.sin(Math.PI*u) * Math.min(1, dist*1.6) * arc + lerp(k0.z0||0, k1.z1||0, u));
      let x = lerp(k0.x,k1.x,u), y = lerp(k0.y,k1.y,u);
      // stage B2, a direct free kick: its own height (apex, peaking early for one that goes up and over the wall and down)
      // and its bend off the straight line (metres, greatest half way: a steady pull to one side, as a ball struck with spin has)
      if (k0.apex!==undefined) z = Math.max(0, Math.min(1.1, k0.apex*Math.sin(Math.PI*Math.pow(u, k0.peak||1)) + lerp(k0.z0||0, k1.z1||0, u)));
      // stage C2d, off the fingertips over the bar: up over it in a third of a second, down behind the goal by a second and a tenth
      // (a small bounce), then along the ground to where it lies for the corner
      if (k0.tipOver){ const tau = t - k0.t, z0 = (k0.z0||0)*3; z = (tau < 0.35? z0 + (3.3 - z0)*Math.sin(Math.PI/2*tau/0.35) : tau < 1.1? 3.3*(1 - Math.pow((tau - 0.35)/0.75, 2)) : tau < 1.4? 0.3*Math.sin(Math.PI*(tau - 1.1)/0.3) : 0)/3; }
      if (k0.bend){ const dx = (k1.x - k0.x)*DIM.L, dy = (k1.y - k0.y)*DIM.W, len = Math.sqrt(dx*dx + dy*dy) || 1, off = k0.bend*4*u*(1 - u); x += -dy/len*off/DIM.L; y += dx/len*off/DIM.W; }
      return { x, y, z, carrier:null, team:k0.team, state:'travelling', placed:undefined, inFlight:true, deflected:undefined, from:k0, to:k1, progress:u };
    }
    // a ball that has gone out of play is dead where it crossed the line: it runs on for a moment with what is left of
    // its pace (behind the goal, towards the boards) and lies there until the restart places it on its spot. It never
    // rolls back into play to be collected (it used to drift to the next key, so a wide shot came back off the boards
    // to a defender's feet)
    if (k0.out && k0.miss && !k0.touch && MD.stageQb2On && MD.stageQb2On()){   // (Stage Q, Q-b2, Q1: missPath above)
      const q = missPath(ctx, keys, i, k0), m = q.f(Math.max(0, t - k0.t));
      return { x: k0.x + q.ux*m[0]/DIM.L, y: Math.max(0, Math.min(1, k0.y + q.uy*m[0]/DIM.W)), z: Math.max(0, m[1])/3, carrier: null, team: k0.team, state: 'dead', placed: undefined, inFlight: false, deflected: undefined, from: k0, to: k1, progress: 0 };
    }
    if (k0.out){
      if (k0.rx===undefined && k0.touch){ k0.rx = k0.restX!==undefined? k0.restX : k0.x; k0.ry = k0.restY!==undefined? k0.restY : k0.y; }   // stage C2b: over the touchline, to where the thrower will find it
      if (k0.rx===undefined){
        const pk = keys[i-1]; let dx = 0, dy = 0;
        if (pk && pk.kind==='launch'){ dx = (k0.x - pk.x)*105; dy = (k0.y - pk.y)*68; }
        const len = Math.hypot(dx, dy) || 1; const run = k0.miss==='over'? 2.5 : 2.2;   // metres of run-on, over the bar a touch more
        let rx = k0.x + dx/len*run/105, ry = k0.y + dy/len*run/68;
        // and at least a metre beyond the goal line, so it is seen to be out; a ball the timeline has already run to the
        // corner flag (behind for a corner) lies there as it is
        const atFlag = Math.abs(k0.y - 0.5) > 0.45;
        if (atFlag){ rx = k0.x; ry = k0.y; }
        else if (k0.x > 0.9) rx = Math.max(rx, 1 + 1.0/105); else if (k0.x < 0.1) rx = Math.min(rx, -1.0/105);
        k0.rx = rx; k0.ry = Math.max(0, Math.min(1, ry));
      }
      const u = Math.max(0, Math.min(1, (t - k0.t)/0.8)); const e = 1 - (1-u)*(1-u);
      return { x: lerp(k0.x, k0.rx, e), y: lerp(k0.y, k0.ry, e), z: 0, carrier: null, team: k0.team, state: 'dead', placed: undefined, inFlight: false, deflected: undefined, from: k0, to: k1, progress: 0 };
    }
    // a hand-over waits for its carrier: loose at the key point until controlT
    const ct = k0.controlT||k0.t;
    if (t < ct) return { x:k0.x, y:k0.y, z: k0.z1||0, carrier:null, team:k0.team, state:'loose', placed:undefined, inFlight:false, deflected:undefined, from:k0, to:k1, progress:0 };
    if (held){
      // (a catch with nothing after it, as the whistle goes: taken where the ball arrived and brought down to the chest, as below)
      // in the net after a goal, a little behind the line
      const behind = k0.kind==='goal';
      const x = behind? k0.x + (k0.x>0.5? 0.012 : -0.012) : k0.x;
      // a restart nobody takes (the whistle goes first) stays placed on its spot
      return { x, y:k0.y, z: (k0.catch && k0.carrier && k0.save)? lerp(k0.z1||1.15/3, 1.15/3, Math.min(1, (t - ct)/0.3)) : 0, carrier:k0.carrier, team:k0.team, state: k0.carrier? 'controlled' : (dead? 'dead' : 'loose'), placed: k0.kind==='restart', inFlight:false, deflected:undefined, from:k0, to:null, progress:1 };
    }
    // a restart is placed: the ball lies on its spot (the corner arc, the centre spot, the six-yard line) until it is kicked
    if (k0.kind==='restart' && k1 && k1.kind==='launch' && k1.carrier===k0.carrier) return { x:k0.x, y:k0.y, z:0, carrier:k0.carrier, team:k0.team, state:'controlled', placed:true, inFlight:false, deflected:undefined, from:k0, to:k1, progress:0 };
    // a carried ball moves at a steady pace with a short ease at each end (a smoothstep over a long carry peaks at one and a
    // half times the average speed, which the man carrying it cannot match, so he was left behind at the strike)
    // stage C1: at the end of a run with the ball he has it at his feet a moment before he plays it (half a second), so
    // that he is on it, not still chasing it, as he strikes it
    const c1on = !!(MD.STYLE && MD.STYLE.c1!==false && MD.STYLE.b2!==false);
    // stage C2a: a pass cut out by a leg runs off him a few metres, slowing, with a little hop, before he has it again; the
    // run with it that follows starts from there
    let bx0 = k0.x, by0 = k0.y, bct = ct;
    if (k0.c2d && c2on){ const d = k0.c2d, te = ct + d.dur;
      if (t < te){ const w = (t - ct)/d.dur, sd = (2*w - 0.6*w*w)/1.4, z = w < 0.5? (d.hop||0.25)/3*Math.sin(Math.PI*w/0.5) : 0;
        return { x: lerp(k0.x, d.x, sd), y: lerp(k0.y, d.y, sd), z, carrier:null, team:k0.team, state:'loose', placed:undefined, inFlight:false, deflected:true, from:k0, to:k1, progress:0 }; }
      if (k1.t > te + 0.05){ bx0 = d.x; by0 = d.y; bct = te; } }
    const early = (c1on && k0.carrier && k1.kind==='launch' && k1.carrier===k0.carrier && k1.t - bct > 1.2 && Math.hypot((k1.x - bx0)*DIM.L, (k1.y - by0)*DIM.W)/(k1.t - bct) > 1.6)? 0.5 : 0;
    const T = Math.max(0.01, k1.t-bct-early); let ramp = Math.min(0.3, 0.25*T)/T; const uu = Math.max(0, Math.min(1, (t-bct)/T));
    // stage C1: a real run with the ball (over two metres a second) speeds up and slows down as fast as the man with it can,
    // at about four and a half metres a second each second, rather than in the old three tenths of a second
    if (k0.carrier && c1on){ const vAvg = Math.hypot((k1.x - bx0)*DIM.L, (k1.y - by0)*DIM.W)/T; if (vAvg > 2) ramp = Math.max(ramp, Math.min(0.4, vAvg/4.5/T, Math.max(0, 1 - vAvg/6.5))); }   // (and never faster at its quickest than a man can run with it, 6.5 m/s)
    const u = k0.carrier? trapezoid(uu, ramp) : smooth(uu);
    const state = k0.carrier? 'controlled' : (k0.kind==='goal'? 'dead' : 'loose');
    const CHEST = 1.15/3;
    let zHold = (k0.z1 && k1.kind==='launch' && k1.t - k0.t < 0.6)? lerp(k0.z1, k1.z0||0, u) : (k0.z1 && k0.post)? k0.z1*(1-u) : 0;
    // stage C2a: met on the chest or the thigh, it drops to his feet as a ball falls (from 1.3 m in half a second), and
    // bounces once, low, before he has it on the ground
    if (k0.c2c && c2on && t >= ct){ const z1m = (k0.z1||0)*3, tf = Math.sqrt(2*z1m/9.8), tau = t - ct;
      zHold = tau < tf? (z1m - 4.9*tau*tau)/3 : (tau < tf + 0.2? 0.12/3*Math.sin(Math.PI*(tau - tf)/0.2) : 0); }
    if (k0.catch && k0.carrier && k0.save){                      // caught and clutched to the chest, lowered as he rolls it out
      const down = k1.kind==='launch'? Math.max(0, Math.min(1, (t - (k1.t - 0.6))/0.6)) : 0;
      zHold = lerp(lerp(k0.z1||CHEST, CHEST, Math.min(1, (t - ct)/0.3)), k1.z0||0, down);
      // stage C2d: smothered at a forward's feet, it stays in his arms on the ground while he is down, and comes up with him
      if (k0.gk==='smother' && c2on) zHold = lerp(lerp(0.25/3, CHEST, Math.max(0, Math.min(1, (t - (k0.t + 0.6))/0.9))), k1.z0||0, down);
    }
    // the ball rolls to the next key (a dribble when carried, a slow roll when loose); a dead ball stays in the net until the
    // restart, which is a cut (it used to glide to the centre spot over the last two seconds, dragging the camera across an empty pitch)
    if (k0.kind==='goal'){ const x = k0.x + (k0.x>0.5? 0.012 : -0.012); return { x, y: k0.y, z:0, carrier:null, team:k0.team, state:'dead', placed:undefined, inFlight:false, deflected:undefined, from:k0, to:k1, progress:0 }; }
    return { x: lerp(bx0,k1.x,u), y: lerp(by0,k1.y,u), z: zHold, carrier:k0.carrier, team:k0.team, state, placed:undefined, inFlight:false, deflected:undefined, from:k0, to:k1, progress:u };
  }

  // Where the camera should look: the ball plus whoever is about to matter
  function cameraInterest(ctx, ball, t, win, flash, focus){
    let x = ball.x, y = ball.y, kind = 'openPlay'; const participants = [];
    if (ball.carrier) participants.push(ball.carrier);
    if (win && win.kind==='celebration'){
      // a goal: the net first, then the camera moves ahead to where the scorer is heading, so he runs into the frame
      const age = t - win.from; kind = age < 1.5? 'goal' : 'celebration'; const u = Math.max(0, Math.min(1, (age - 0.8)/1.6));
      if (focus){ x = ball.x + (focus.x - ball.x)*u; y = ball.y + (focus.y - ball.y)*u; participants.push(focus.id); }
      return { x, y, kind, participants };
    }
    if (flash){ kind = 'goal'; }
    else if (win){ kind = 'setPiece'; }
    // stage B2, a direct free kick: the picture is composed between the ball and the goal from the moment it is given, and
    // stays there until the kick is struck (the flight is followed as any shot is)
    if (win && (win.kind==='freekick' || win.kind==='penalty') && !ball.inFlight){   /* (stage B3: a penalty too) */ x = (ball.x + win.fk.gx)/2; y = (ball.y + 0.5)/2; if (win.fk.taker) participants.push(win.fk.taker); return { x, y, kind, participants }; }
    if (ball.inFlight && ball.to){
      // anticipate the arrival a little
      const k1 = ball.to; x = ball.x + (k1.x-ball.x)*0.35; y = ball.y + (k1.y-ball.y)*0.35;
      if (k1.carrier) participants.push(k1.carrier);
      if (k1.save || k1.kind==='goal' || (ball.from && ball.from.shot)){ kind = flash? 'goal' : 'attack'; const gx = k1.x>0.5? 1 : 0; x = (ball.x + gx)/2; y = (ball.y + 0.5)/2; }
    } else if (ball.to && ball.to.t - t < 1.2 && ball.from && ball.from.carrier){
      // a pass is about to be played: lean towards the receiver
      const k1 = ball.to; x = ball.x + (k1.x-ball.x)*0.2; y = ball.y + (k1.y-ball.y)*0.2; if (k1.carrier) participants.push(k1.carrier);
    }
    if (kind==='openPlay' && (ball.x < 0.22 || ball.x > 0.78)) kind = 'attack';
    return { x, y, kind, participants };
  }

  // ---- stand-offs: where a player stands so that the striking part of his pose meets the ball ----
  // The ball's keys are where the ball is. A kicker's foot is 0.42 m in front of him at the contact frame, a header is
  // met 0.27 m in front of the head's owner, a keeper's hands are 0.46 m in front of him for a catch and 1.25 m along
  // his body for a parry, a first touch is taken 0.32 m in front. Each key gets the offset (normalised units) from the
  // ball to where its player should stand, along the heading the renderer will give him; the planner and the
  // re-aiming use (k.x + k.sox, k.y + k.soy) as the player's spot. A key that moves keeps its offset.
  // how far behind the ball a man stands so that the contact point of the pose drawn (iso-sprites) meets it: the kicking foot
  // of the kick and shoot poses, the volley foot, the head thrown forward, the keeper's hands (reaching up for a high ball,
  // in front of the chest for one at chest height, low for one along the ground), the outstretched hand of a parry, the
  // receiving foot, the shins of a standing block, the leading foot of a sliding block, a slide tackle or a standing poke
  const STAND = { punch: 0.38, tip: -0.1, smother: 0.55, highfive: 0.29, pass: 0.42, shoot: 0.52, volley: 0.6, header: 0.27, catch: 0.46, catchChest: 0.26, catchLow: 0.3, parry: 1.25, receive: 0.32, block: 0.1, slide: 0.6, tackle: 0.7, poke: 0.62, chest: 0.12, throw: 0.26, chip: 0.41, glance: 0.22, divehead: 0.84, bicycle: 0.13 };   // (stage C2c: from their contact pictures, iso-moves.js)   // (stage C2a: chest; C2b: throw, a stride's fraction behind the line, the ball above and in front of his head)
  const catchStand = z => { const zm = (z||0)*3; return zm < 0.8? STAND.catchLow : zm < 1.45? STAND.catchChest : STAND.catch; };
  // the world direction of the eight-way sprite heading a world direction is drawn with (iso-projection.dir8 and
  // iso-sprites.HEADING, in closed form): the screen direction of (dX, dY) is (dX - dY, (dX + dY)/2); the sector centre
  // at angle s has screen direction (cos s, sin s), which is the world direction ((cos s + 2 sin s)/2, (2 sin s - cos s)/2)
  function quantised(ux, uy){
    const sx = ux - uy, sy = (ux + uy)*0.5; if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) return { x: ux, y: uy };
    const sector = Math.round(Math.atan2(sy, sx)/(Math.PI/4))*(Math.PI/4); const a = Math.cos(sector), b = Math.sin(sector);
    const wx = (a + 2*b)/2, wy = (2*b - a)/2; const d = Math.sqrt(wx*wx + wy*wy); return { x: wx/d, y: wy/d };
  }
  // the launch's own stand (stage C2d: also asked again by the trajectories when a kick's spot is moved after it was first set,
  // so that he stands behind the ball for the way it is now played, not the way it was first meant to go)
  function standLaunch(keys, i){
    const PX = DIM.L, PY = DIM.W; const k = keys[i], nk = keys[i+1], pk = keys[i-1]; if (!(k && k.kind==='launch' && k.carrier && !k.parry && nk)) return;
    const unit = (from, to) => { const dx = (to.x - from.x)*PX, dy = (to.y - from.y)*PY; const d = Math.sqrt(dx*dx + dy*dy); return d > 1e-6? quantised(dx/d, dy/d) : null; };
    const set = (k, u, off) => { if (!u){ k.sox = 0; k.soy = 0; return; } k.sox = -off*u.x/PX; k.soy = -off*u.y/PY; };
        const off = k.technique==='header'? STAND.header : k.technique==='volley'? STAND.volley : k.technique==='throw'? STAND.throw : k.technique==='punch'? STAND.punch : k.shot? STAND.shoot : STAND.pass;
        // stage C2c: the finishes, each from its own contact picture; a glance or a flick faces the ball coming in, so he stands on
        // the far side of the ball from where it was played
        const fin = k.fin==='diving'? STAND.divehead : (k.fin==='bicycle' || k.fin==='overhead')? STAND.bicycle : k.fin==='placed'? STAND.pass : k.fin==='chip'? STAND.chip : null;
        if (k.fin==='glance' || k.fin==='flick'){ let df = null; for (let j = i - 1; j >= 0 && j >= i - 3; j--) if (keys[j].kind==='launch'){ df = keys[j]; break; } set(k, df? unit(k, df) : unit(k, nk), STAND.glance); }
        else set(k, unit(k, nk), fin!==null? fin : off);
        // met first time: he waits where the strike will be made, not where the ball lands
        if (pk && pk.kind==='arrive' && pk.carrier===k.carrier && k.t - pk.t < 0.6 && !pk.save){ pk.sox = k.sox; pk.soy = k.soy; }
  }
  function standOffsets(keys){
    const PX = DIM.L, PY = DIM.W;
    const unit = (from, to) => { const dx = (to.x - from.x)*PX, dy = (to.y - from.y)*PY; const d = Math.sqrt(dx*dx + dy*dy); return d > 1e-6? quantised(dx/d, dy/d) : null; };
    const set = (k, u, off) => { if (!u){ k.sox = 0; k.soy = 0; return; } k.sox = -off*u.x/PX; k.soy = -off*u.y/PY; };
    for (let i=0;i<keys.length;i++){
      const k = keys[i], nk = keys[i+1], pk = keys[i-1];
      if (k.kind==='launch' && k.carrier && !k.parry && nk) standLaunch(keys, i);
      else if (k.kind==='arrive' && k.save && k.carrier && pk){
        if (k.gk && MD.STYLE && MD.STYLE.c2d!==false && (k.gk==='tipover' || k.gk==='smother' || k.gk==='fist')) set(k, unit(k, pk), STAND[k.gk==='tipover'? 'tip' : k.gk==='fist'? 'punch' : 'smother']);   // stage C2d: facing the shooter (a ball over his head just behind his fingertips; a smother lying across it; fists at it)
        else if (k.catch) set(k, unit(k, pk), catchStand(k.z1));                              // facing the shooter, hands in front at the ball's height
        else { const g = { x: k.x < 0.5? 0 : 1, y: 0.5 }; set(k, unit(g, k), STAND.parry); }   // diving from the middle of his goal at the ball
      } else if (k.kind==='arrive' && k.carrier && !k.save && !k.block && pk && pk.kind==='launch' && k.sox===undefined){
        set(k, unit(k, pk), k.c2c==='chest'? STAND.chest : STAND.receive);               // the first touch, facing the ball (stage C2a: under it, for the chest)
      } else if (k.block && k.carrier && pk && pk.kind==='launch'){
        set(k, unit(k, pk), k.slide? STAND.slide : STAND.block);
      } else if (k.tackle && k.carrier && pk){
        // the line the ball is on: where it has come from since the last key, or, when it has not moved on yet (a man
        // tackled as he takes his first touch), the line it came in on; failing both, the line from the middle of the pitch
        const ppk = keys[i-2]; const centre = { x: 0.5, y: 0.5 };
        const path = unit(pk, k) || (ppk && unit(ppk, pk)) || unit(centre, k) || { x: 1, y: 0 };   // (a tackle on the centre spot itself: along the halfway line)
        if (k.slide===false) set(k, { x: -path.x, y: -path.y }, STAND.poke);             // a standing poke: he meets the ball head on
        else {
          // a sliding tackle comes in from the side of the ball's path (from the inside, towards the middle of the pitch),
          // the leading foot reaching the ball where it is won; the cue faces him at the ball along the same line
          let nx = -path.y, ny = path.x;                                                  // a normal to the path
          const cx = (0.5 - k.x)*PX, cy = (0.5 - k.y)*PY; if (nx*cx + ny*cy < 0){ nx = -nx; ny = -ny; }   // the one towards the middle
          const n = quantised(nx, ny); k.sox = -STAND.tackle*n.x/PX; k.soy = -STAND.tackle*n.y/PY; k.tackleFrom = { x: k.x + k.sox, y: k.y + k.soy };
        }
      }
    }
    return keys;
  }
  const standOf = k => ({ x: k.x + (k.sox||0), y: k.y + (k.soy||0) });

  MD.interactions = { controlTimes, presetControl, actions, ballAt, cameraInterest, standOffsets, standLaunch, standOf, STAND, catchStand, CONTROL_RADIUS, CONTROL_GRACE };
})(typeof window!=='undefined'? window : globalThis);
