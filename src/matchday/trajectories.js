// ============================================================================
//  Matchday: trajectories
//  Turns the behaviour planner's targets into bounded, deterministic paths.
//  The whole match is stepped ONCE, at scene build time, in quarter-second
//  ticks: every actor accelerates towards its target within a speed band
//  (walk, jog, run, sprint, in metres per second on a 105 x 68 m pitch),
//  decelerates to arrive, keeps a little separation from everyone else, and
//  is only ever placed instantly at a genuine cut (the start of a period).
//  Each actor also carries a facing (radians, metre space) that turns at a
//  limited rate and holds when he stops, so renderers get a stable heading.
//  The recorded positions are then sampled by interpolation, so
//  getSceneAt(t) is a pure lookup whatever order it is called in, and the
//  velocity it reports is the slope of the path, never a finite-difference
//  spike.
// ============================================================================
(function(root){
  const MD = root.Matchday; const B = MD.behaviour;
  const DT = 0.25;               // planning tick (match seconds)
  const ACCEL = 6.5;             // m/s^2, also the braking limit
  const ACCEL_UP0 = 7.2, ACCEL_UP_FALL = 0.5;   // stage C1: speeding up, from a standstill and how much less for each m/s already reached
  const SEPARATION = 1.4;        // metres; actors closer than this are nudged apart
  const SEP_MAX = 0.15;          // metres per tick an actor can be nudged (keeps speeds honest)
  const TURN_RATE = 9.0;         // radians per second a facing may turn
  const SET_OFF = 1.0, PULL_UP = 0.3;   // metres: a man who has stopped sets off only once his target is this far away, and stops this close (no creeping after a drifting shape target)
  const PRECISE = { carrier: 1, receiver: 1, setPiece: 1, off: 1, shield: 1, contain: 1 };   // (shield: Stage Q, Q-b1, the man on the ball; contain: the man on him, who goes with every move of it)   // roles steered to the point regardless
  const FACE_SPEED = 1.2;        // m/s above which movement sets the facing
  const PX = B.PX, PY = B.PY;

  // ctx: see scene.js. Returns { sample(t), at(i,t), dt, ticks, stats, bytes }
  function build(ctx){
    const players = ctx.players, n = players.length;
    const end = ctx.end;
    const ticks = Math.floor(end/DT) + 12;   // a few ticks past the final whistle, so everyone brakes rather than freezes
    const X = new Float32Array(ticks*n), Y = new Float32Array(ticks*n), F = new Float32Array(ticks*n);
    const RX = new Float32Array(ticks), RY = new Float32Array(ticks), RF = new Float32Array(ticks);
    const role = new Uint8Array(ticks*n);
    // state in pitch units for position, metres per second for velocity
    const px = new Float64Array(n), py = new Float64Array(n), vx = new Float64Array(n), vy = new Float64Array(n), face = new Float64Array(n);
    let rpx = 0.5, rpy = 0.62, rvx = 0, rvy = 0, rface = 0;
    // (Stage Q, Q-c2: the planner's memory, every field it uses declared here and left undefined until the planner sets it, so the
    // memory has one shape in every match whichever field a match happens to use first; the planner reads an undefined field
    // exactly as a missing one)
    const mem = { lastTeam: undefined, possSince: undefined, cache: undefined, takePtr: undefined, takeT: undefined, press: undefined, cover: undefined, brake: undefined, hold: undefined, show: undefined, runSlot: undefined, runH: undefined };
    let maxSpeed = 0, maxAccel = 0;
    const offTime = players.map(pl => ctx.offTimeOf(pl.id));
    const onAt = ctx.isOnIdx? ctx.isOnIdx : ((i, t) => offTime[i]===null || t < offTime[i]);   // (Stage S, S-d: a substitute is on from when he comes on)
    // (Stage Q, Q-c2: made with fractional numbers and with the speed the planner may read (v), so every man's place has one
    // shape from the start and keeps it: made with whole zeros, and given v later, it changed shape as play began, and the
    // browser threw its fastest code away. Every tick sets x and y before anything reads them, and v is read as (v || 0), for
    // which -0 is the same as no v at all)
    const pos = players.map(()=>({ x: 0.5, y: 0.5, v: -0 }));
    pos.ref = { x: 0.5, y: 0.62 };   // (Stage Q, Q-c2: and the referee's entry from the start too, so the list keeps one shape; every tick sets it before the planner reads it)
    let out = null;

    // put everyone on their kick-off spots: each side in its own half in its formation, squeezed towards its own goal
    // (a forward on the halfway line), the receiving side outside the centre circle, the taker on the ball with a
    // partner beside him, the referee a few metres off
    const CIRCLE_M = 9.15;
    function placeAll(t){
      const anchors = ctx.anchorsAt(t); const b = ctx.ballAt(t); const kicking = b.carrier? b.team : null;
      const taker = b.carrier!==null && b.carrier!==undefined? ctx.index[b.carrier] : undefined;
      let partner = -1, pd = Infinity;
      for (let i=0;i<n;i++){
        const pl = players[i];
        if (!onAt(i, t)){ const s = ctx.offSpot(pl.id); px[i] = s.x; py[i] = s.y; vx[i] = vy[i] = 0; continue; }
        const dir = ctx.dirAt(pl.teamId, t); const role = ctx.roleAt(i, t); const sp = MD.shapePos(anchors[pl.id], role, 0.5, 0.5, 0.5);
        let ax = role==='GK'? sp.x : Math.min(0.47, sp.x*0.68), y = sp.y;      // own half: the forwards up to the line, the rest behind them
        if (pl.teamId!==kicking || taker===undefined){                            // not the side kicking off: outside the circle
          const dym = (y - 0.5)*PY; const need = Math.sqrt(Math.max(0, CIRCLE_M*CIRCLE_M - dym*dym)) + 0.4;
          ax = Math.min(ax, 0.5 - need/PX);
        }
        px[i] = dir===1? ax : 1-ax; py[i] = y; vx[i] = vy[i] = 0;
        face[i] = dir===1? 0 : Math.PI;   // facing the goal they attack
        if (pl.teamId===kicking && i!==taker && role==='FWD'){ const d = Math.abs(y - 0.5); if (d < pd){ pd = d; partner = i; } }
      }
      // the kick-off taker stands on the ball, his partner a stride beside him, both facing the goal they attack
      if (taker!==undefined){
        px[taker] = b.x; py[taker] = b.y;
        if (partner >= 0){ const dir = ctx.dirAt(players[taker].teamId, t); px[partner] = b.x - dir*1.2/PX; py[partner] = b.y + (py[partner] >= 0.5? 1 : -1)*1.6/PY; }
      }
      rpx = 0.5; rpy = 0.62; rvx = rvy = 0; rface = -Math.PI/2;
    }
    // (Stage Q, Q-b2, Q2) a cut to a set piece being placed: the men with a place in it are put there, standing; the rest stay where they are
    function placeSet(c){
      const w = ctx.windowAt(c.t); if (!w || w.kind!==c.kind || !w.targets) return;
      const b = ctx.ballAt(c.t);
      for (let i=0;i<n;i++){ const tg = w.targets[players[i].id]; if (!tg || !onAt(i, c.t)) continue;
        px[i] = tg.x; py[i] = tg.y; vx[i] = vy[i] = 0; face[i] = Math.atan2((b.y - tg.y)*PY, (b.x - tg.x)*PX); }
    }
    // steer a velocity towards a target within a band, with acceleration and braking limits
    let nvx = 0, nvy = 0;
    function steer(x, y, cvx, cvy, tx, ty, band){
      const dxm = (tx - x)*PX, dym = (ty - y)*PY; const d = Math.sqrt((dxm)*(dxm) + (dym)*(dym));
      let sx = 0, sy = 0;
      if (band > 0 && d > 0.05){
        const arrive = Math.min(band, Math.sqrt(2*ACCEL*d)*0.9, d/DT);   // brake to arrive, never overshoot
        sx = dxm/d*arrive; sy = dym/d*arrive;
      }
      // stage C1: a man speeds up hardest from a standstill and less the faster he is already going (a footballer reaches some
      // 7 m/s each second from standing, under half that near his top speed), and brakes as hard as before
      let ax = sx - cvx, ay = sy - cvy; const a = Math.sqrt((ax)*(ax) + (ay)*(ay));
      const cv = Math.sqrt(cvx*cvx + cvy*cvy), amax = (ctx.c1 && sx*sx + sy*sy > cv*cv)? Math.max(3.0, Math.min(ACCEL_UP0, ACCEL_UP0 - ACCEL_UP_FALL*cv))*DT : ACCEL*DT;
      if (a > amax){ ax *= amax/a; ay *= amax/a; }
      nvx = cvx + ax; nvy = cvy + ay;
      const sp = Math.sqrt((nvx)*(nvx) + (nvy)*(nvy)); if (sp > maxSpeed) maxSpeed = sp; if (a/DT > maxAccel) maxAccel = a/DT;
    }
    // turn a facing towards a heading at a limited rate
    function turn(cur, target){
      let d = target - cur; while (d > Math.PI) d -= 2*Math.PI; while (d < -Math.PI) d += 2*Math.PI;
      const max = TURN_RATE*DT; if (d > max) d = max; else if (d < -max) d = -max;
      let f = cur + d; if (f > Math.PI) f -= 2*Math.PI; else if (f < -Math.PI) f += 2*Math.PI; return f;
    }

    // ---- pass targeting: when a pass is struck, aim it where its receiver can actually be ----
    // The timeline aimed each pass at the receiver's shape position; by now the planner may have
    // him elsewhere. At the launch tick the arrival point is pulled towards him so that he can
    // meet the ball (at most REAIM metres from the original spot), and the keys of his following
    // run with the ball (dribble, next pass) shift by the same amount so the chain stays short.
    // Shots and goals are never moved (the shooter carries the ball to the official spot), except a strike
    // played first time from the arriving ball, which must start where that ball lands.
    const REAIM = 7, REAIM_CLEAR = 22, REAIM_REBOUND = 14;
    let nextLaunch = 0; const launches = ctx.keys.filter(k=>k.kind==='launch' && !k.shot && (!k.parry || (ctx.keys[k.idx+1] && ctx.keys[k.idx+1].carrier)));
    const reachIn = (T, v0) => { const UP = 5.0, DOWN = ACCEL*0.9, VE = 2.0, VM = B.BAND.SPRINT; let best = 0;
      for (let vp = Math.max(v0, VE); vp <= VM + 1e-9; vp += 0.25){ const t1 = (vp - v0)/UP, t3 = (vp - VE)/DOWN; if (t1 + t3 > T) break; best = (v0 + vp)/2*t1 + vp*(T - t1 - t3) + (vp + VE)/2*t3; }
      return best || Math.max(VE*T, v0*T - 0.5*DOWN*T*T); };   // (already too fast to slow in time: what he covers braking all the way)
    const QB2 = !!(MD.stageQb2On && MD.stageQb2On());   // Stage Q, Q-b2
    function reaim(k, t){
      const a = ctx.keys[k.idx+1]; if (!a || a.kind!=='arrive' || !a.carrier) return;
      const i = ctx.index[a.carrier]; if (i===undefined || !onAt(i, t)) return;
      // a ball met first time (a header, a volley, a first-time shot) cannot wait for him: no grace then
      const after = ctx.keys[a.idx+1]; const struckNow = !!(after && after.kind==='launch' && after.carrier===a.carrier && after.t - a.t < 0.6);
      const flight = Math.max(0.3, a.t - k.t) + (struckNow? 0.05 : 0.4);
      const dx = (a.x + (a.sox||0) - px[i])*PX, dy = (a.y + (a.soy||0) - py[i])*PY; const d = Math.sqrt((dx)*(dx) + (dy)*(dy));
      let reach = B.BAND.SPRINT*0.95*flight;
      // stage C2d: a ball he strikes first time he meets on the move and set for it, not flat out: how far he can get in the
      // time, from the speed he has towards it, speeding up and then slowing to some two metres a second for the strike
      if (ctx.c2d && struckNow){ const v0 = Math.max(0, (vx[i]*dx + vy[i]*dy)/Math.max(1e-6, d)); reach = reachIn(flight, v0); }
      if (d <= reach) return;
      // move the arrival point along the line towards the receiver, by at most REAIM metres (a clearance is a
      // hoof towards a team-mate rather than a pass to a spot, so it may land a good deal nearer him)
      // stage C2d (the kick contacts): a long pass to a man who is far from where it was aimed may land nearer him, by up to a
      // third of its length, so that he is not still metres short when he has to play it on (a forty-metre ball to a forward
      // still in his own half at a kick-off)
      const len = Math.hypot((a.x - k.x)*PX, (a.y - k.y)*PY), soon = !!(after && after.kind==='launch' && after.carrier===a.carrier && after.t - a.t < 3.2);   // (only when he has to play it on within some three seconds: with longer he collects it and carries it on)
      const long = ctx.c2d && soon && !k.clearance && !k.parry && len >= 25? Math.max(REAIM, 0.34*len) : REAIM;
      const move = Math.min(k.clearance? REAIM_CLEAR : k.parry? REAIM_REBOUND : long, d - reach); const ux = dx/d, uy = dy/d;
      const nx = Math.max(0.01, Math.min(0.99, a.x - ux*move/PX)), ny = Math.max(0.01, Math.min(0.99, a.y - uy*move/PY));
      const ddx = nx - a.x, ddy = ny - a.y; a.x = nx; a.y = ny;
      // (a first-time strike moves with its arrival so the ball stays continuous; a shot after a carry does not)
      let j = a.idx+1;
      for (; j<ctx.keys.length; j++){ const kk = ctx.keys[j]; if (kk.carrier!==a.carrier || kk.kind==='restart' || kk.cut) break; if (kk.shot && kk.t - a.t > 0.6 && kk.technique!=='first-time') break; if (kk.kind!=='hold' && kk.kind!=='launch') break; kk.x = Math.max(0.01, Math.min(0.99, kk.x + ddx)); kk.y = Math.max(0.01, Math.min(0.99, kk.y + ddy)); if (ctx.c2d && kk.kind==='launch') MD.interactions.standLaunch(ctx.keys, kk.idx); if (kk.shot) break; }   // (stage C2d: and stands behind it for the way it is now played)
      // stage C1: and a challenge or clearance by the other side on him straight after (within three seconds of the ball
      // reaching him) is made where he now is, not where the ball was first aimed (a man was asked to clear a ball fifteen
      // metres from him). Never a shot, and only with stage C1 on.
      if (ctx.c1){ const kk = ctx.keys[j]; if (kk && kk.carrier && kk.carrier!==a.carrier && !kk.shot && !kk.cut && kk.kind!=='restart' && (kk.kind==='hold' || kk.kind==='launch') && kk.t - a.t < 3){ kk.x = Math.max(0.01, Math.min(0.99, kk.x + ddx)); kk.y = Math.max(0.01, Math.min(0.99, kk.y + ddy));
        // Stage Q, Q-b2, Q18 (John, 13 December 2026: "correct the discontinuity following a penalty appeal being turned down"). The
        // man who wins it there plays it on from there: what he does with the ball straight after (his clearance, his pass) moves with
        // the challenge when he has no time to bring the ball to where it was first aimed (more than a walk of 2.2 m/s from the
        // moment he has it). Until Q-b2 only the challenge moved: after an appeal turned down the clearance 1.5 s later still started
        // where the pass into the area had been aimed, up to seven metres off, the ball slid there at over 8 m/s and the man who
        // "kicked" it was drawn 4.46 m from it (the worst contact of the audit).
        if (QB2 && kk.kind==='hold'){ const far = Math.hypot(ddx*PX, ddy*PY);
          for (let j2 = j + 1; j2 < ctx.keys.length; j2++){ const k2 = ctx.keys[j2]; if (k2.carrier!==kk.carrier || k2.kind==='restart' || k2.cut || k2.shot || (k2.kind!=='hold' && k2.kind!=='launch')) break;
            if (far <= 2.2*Math.max(0.2, k2.t - (kk.controlT || kk.t) - 0.4)) break;
            k2.x = Math.max(0.01, Math.min(0.99, k2.x + ddx)); k2.y = Math.max(0.01, Math.min(0.99, k2.y + ddy)); if (k2.kind==='launch'){ if (ctx.c2d) MD.interactions.standLaunch(ctx.keys, k2.idx); break; } } } } }
    }

    // stage C2d (the kick contacts): a challenge made on the man with the ball by a man of the other side who cannot get there in
    // time. A second before the kick, if the man who makes it cannot reach the spot running flat out, the spot comes towards him:
    // the man with the ball carries it on into him, by at most LATE_MAX metres. Never a shot, a restart, a throw-in or a ball
    // the kicker already has.
    // Decided as the man with the ball takes it, so that his run with it is the one drawn from the start; the spot moves no more
    // than he could carry it at a run (LATE_DRIBBLE) and never more than LATE_MAX metres.
    const LATE_MAX = 10, LATE_DRIBBLE = 7.0; let nextLate = 0;
    const lates = ctx.c2d? ctx.keys.filter(k => { if (k.kind!=='launch' || k.shot || !k.carrier || k.technique==='throw' || k.cut) return false; const pk = ctx.keys[k.idx-1]; return !!(pk && pk.carrier && pk.carrier!==k.carrier && (pk.kind==='arrive' || pk.kind==='hold') && !pk.restart && k.t - pk.t > 0.3); })
      .map(k => ({ k, at: (ctx.keys[k.idx-1].controlT || ctx.keys[k.idx-1].t) })).sort((a, b) => a.at - b.at) : [];
    function late(o, t){
      const k = o.k, pk = ctx.keys[k.idx-1]; const i = ctx.index[k.carrier]; if (i===undefined || !onAt(i, t)) return;
      const T = Math.max(0, k.t - t), sx = k.x + (k.sox||0), sy = k.y + (k.soy||0);
      const dx = (sx - px[i])*PX, dy = (sy - py[i])*PY, d = Math.sqrt(dx*dx + dy*dy), reach = Math.max(0, B.BAND.SPRINT*0.85*T - 0.5);
      if (d <= reach + 0.3) return;
      const ux = dx/d, uy = dy/d; let move = Math.min(LATE_MAX, d - reach + 0.8);   // (and a little to spare: he slows as he comes to it)
      // no faster than a run with the ball, from where he takes it
      { const R = LATE_DRIBBLE*Math.max(0.3, k.t - o.at), qx = (k.x - pk.x)*PX, qy = (k.y - pk.y)*PY;   // |q - u m| <= R: the largest m along his way
        const b = qx*ux + qy*uy, c = qx*qx + qy*qy - R*R, disc = b*b - c; const mMax = disc < 0? 0 : b + Math.sqrt(disc); move = Math.max(0, Math.min(move, mMax)); }
      k.x = Math.max(0.01, Math.min(0.99, k.x - ux*move/PX)); k.y = Math.max(0.01, Math.min(0.99, k.y - uy*move/PY)); k.late = move; MD.interactions.standLaunch(ctx.keys, k.idx);
    }

    const SETTLE_M = 0.5; let settled = 0, focusWin = null;
    placeAll(0);
    const moving = new Uint8Array(n); let refMoving = 0;
    let cutIdx = 0, setIdx = 0;
    const cuts = ctx.cutTimes, sets = ctx.setCuts || [];
    // (Stage Q, Q-c2: the tick loop runs in a function of its own. The browser compiles a long loop while it runs; with the loop in
    // the middle of build, the code it compiled also carried the rest of build, which had never yet run, and was thrown away as the
    // loop ended, in every match, so the next match started slow again. Nothing the loop does has changed.)
    // (Stage Q, Q-c2: the development trace (TRACE_ID, under Node only) is looked up once a match, not at every tick: reading
    // Node's environment at every tick cost some 15 ms a match under Node; in a browser there is no such lookup)
    const TRACE_ID = (typeof process!=='undefined' && process.env)? process.env.TRACE_ID : undefined;
    const ROLE_OFF = B.ROLE_CODE['off'];
    // a copy of a value the build put on a moment; one holding a function (a ball's flight, worked out once and never changed) is
    // shared as it is
    const cloneOr = v => { try { return structuredClone(v); } catch (e){ return v; } };
    // what the paths up to the carry-over rest on, as text: the moments of the match as they were before the build moved any, the
    // events and the windows, all up to the horizon (a minute past the tick)
    function leadText(horizon){
      try { const a = [];
        ctx.keys.forEach((kk, j) => { if (kk.t < horizon) a.push('k' + keyText(Object.assign({}, kk, Object.fromEntries(KF.map((f, q) => [f, keysBefore[j][q]]))))); });
        (ctx.events || []).forEach(e => { if (e.matchSecond < horizon) a.push('e' + JSON.stringify(e)); });
        (ctx.windows || []).forEach(w => { if (w.from < horizon) a.push('w' + keyText(w)); });
        return a; } catch (e){ return null; }
    }
    // the carry-over at the start of tick k, every man by id
    function carryOut(k){
      const ids = players.map(pl => pl.id), T = k*DT, horizon = T + 60;
      const men = {}; for (let i=0;i<n;i++){ const x = new Float32Array(k), y = new Float32Array(k), f = new Float32Array(k), r = new Uint8Array(k);
        for (let j=0;j<k;j++){ x[j] = X[j*n+i]; y[j] = Y[j*n+i]; f[j] = F[j*n+i]; r[j] = role[j*n+i]; }
        const o = out? out[i] : null;
        let offAll = true, offSome = false; for (let j=0;j<k;j++){ if (r[j]===ROLE_OFF) offSome = true; else offAll = false; }
        const sp = ctx.offSpot(ids[i]);
        men[ids[i]] = { px: px[i], py: py[i], vx: vx[i], vy: vy[i], face: face[i], moving: moving[i], X: x, Y: y, F: f, R: r, takePtr: mem.takePtr? mem.takePtr[i] : 0, offAll: offAll && !onAt(i, T), offSome, spot: [sp.x, sp.y],
          out: o? { x: o.x, y: o.y, band: o.band, role: o.role, tight: o.tight, face: o.face } : null }; }
      const idOf = i => (i===undefined || i===null || i < 0)? i : ids[i];
      // every field the build has set, changed or removed on a moment of the match so far (a moment it points to would not carry over)
      const moved = []; ctx.keys.forEach((kk, j) => { const was = keysStart[j], set = {}, gone = []; let any = false;
        for (const f of Object.keys(kk)) if (!Object.is(kk[f], was[f]) || !(f in was)){ const v = kk[f]; if (v && typeof v==='object' && v.t!==undefined && v.kind!==undefined) throw new Error('a moment points to another'); set[f] = (v && typeof v==='object')? cloneOr(v) : v; any = true; }
        for (const f of Object.keys(was)) if (!(f in kk)){ gone.push(f); any = true; }
        if (any) moved.push({ j, set, gone }); });
      const lead = leadStart;
      const hold = mem.hold? Object.assign(structuredClone(Object.assign({}, mem.hold, { beat: null })), { beat: mem.hold.beat? structuredClone(mem.hold.beat) : mem.hold.beat, i: idOf(mem.hold.i) }) : mem.hold;
      const td = {}; if (ctx.takeOnDef) for (const key of Object.keys(ctx.takeOnDef)) td[key] = idOf(ctx.takeOnDef[key]);
      return { k, n, ids, men, horizon, lead,
        lists: { cuts: cuts.slice(0, cutIdx), sets: sets.slice(0, setIdx).map(x => [x.t, x.kind]), launches: launches.slice(0, nextLaunch).map(x => x.idx), lates: lates.slice(0, nextLate).map(x => [x.k.idx, x.at]) },
        at: { cutIdx, setIdx, nextLaunch, nextLate }, moved,
        ref: { px: rpx, py: rpy, vx: rvx, vy: rvy, face: rface, moving: refMoving, X: RX.slice(0, k), Y: RY.slice(0, k), F: RF.slice(0, k), out: out? { x: out.ref.x, y: out.ref.y, band: out.ref.band, role: out.ref.role } : null },
        settled, focusWin: focusWin? { from: focusWin.from, kind: focusWin.kind } : null, maxSpeed, maxAccel,
        out: out? { press: idOf(out.press), cover: idOf(out.cover), possession: out.possession } : null,
        mem: { lastTeam: mem.lastTeam, possSince: mem.possSince, takeT: mem.takeT, press: idOf(mem.press), cover: idOf(mem.cover), brake: mem.brake? structuredClone(mem.brake) : mem.brake,
          hold, show: mem.show? structuredClone(mem.show) : mem.show, runSlot: mem.runSlot, runH: mem.runH, hasTakePtr: !!mem.takePtr, hasOut: !!out },
        takeOnDef: ctx.takeOnDef? td : null };
    }
    // the carry-over taken in: null (and the whole match built from the kick-off) unless everything it rests on is the same here
    function carryIn(c){
      try {
        const no = why => { ctx.resumeWhy = why; return null; };
        if (!c || c.k <= 0 || c.k >= ticks) return no('no carry-over');
        const index = {}; players.forEach((pl, i) => { index[pl.id] = i; });
        if (!c.ids.every(id => index[id]!==undefined)) return no('a man of the first half missing');
        // a man off the pitch at some time before the tick: where the men off it stand can differ between the two builds (a bench
        // placed in a different order); one off it all along is placed here as a substitute is, and for one who came on or went off
        // the spot must be the same, or the carry-over is not taken
        for (const id of c.ids){ const m = c.men[id]; if (m.offAll || !m.offSome) continue; const sp = ctx.offSpot(id); if (sp.x!==m.spot[0] || sp.y!==m.spot[1]) return no('a man who came on or went off stands elsewhere off the pitch'); }   // every man of the first half is in this match
        const T = c.k*DT; for (let i=0;i<n;i++){ const m = c.men[players[i].id]; if ((!m || m.offAll) && (onAt(i, 0) || onAt(i, T + DT) || onAt(i, Math.max(0, T - DT)))) return no('a man off the pitch all the first half is on here'); }   // and the rest are not yet on
        const lead = leadText(c.horizon);
        if (!lead || lead.length!==c.lead.length) return no('the moments before half-time differ in number');
        { const j = lead.findIndex((x, q) => x!==c.lead[q]); if (j >= 0) return no('the moments before half-time differ at ' + j + ': ' + lead[j].slice(0, 300) + ' | ' + c.lead[j].slice(0, 300)); }   // the same moments of the match, well past the tick
        // the same items read before the tick, and the next item here not yet due then (the second half adds items after it)
        const L = { cuts: cuts.slice(0, c.at.cutIdx), sets: sets.slice(0, c.at.setIdx).map(x => [x.t, x.kind]), launches: launches.slice(0, c.at.nextLaunch).map(x => x.idx), lates: lates.slice(0, c.at.nextLate).map(x => [x.k.idx, x.at]) };
        const last = (c.k - 1)*DT;
        if (c.at.cutIdx < cuts.length && cuts[c.at.cutIdx] <= last) return no('a cut before the tick');
        if (c.at.setIdx < sets.length && sets[c.at.setIdx].t <= last) return no('a set piece before the tick');
        if (c.at.nextLaunch < launches.length && launches[c.at.nextLaunch].t <= last + DT) return no('a pass before the tick');
        if (c.at.nextLate < lates.length && lates[c.at.nextLate].at <= last + DT) return no('a late challenge before the tick');
        for (const name of Object.keys(L)) if (JSON.stringify(L[name])!==JSON.stringify(c.lists[name])) return no('the list of ' + name + ' differs: ' + JSON.stringify(L[name]).slice(-120) + ' | ' + JSON.stringify(c.lists[name]).slice(-120));   // the same lists, read to the same places
        if (c.moved.some(m => !ctx.keys[m.j])) return no('a moved moment missing');
        if (c.focusWin && !ctx.windows.some(w => w.from===c.focusWin.from && w.kind===c.focusWin.kind)) return no('the celebration differs');
        // all checked: take it in
        const idx = id => (id===undefined || id===null || (typeof id==='number' && id < 0))? id : index[id];
        for (const m of c.moved){ const kk = ctx.keys[m.j]; for (const f of Object.keys(m.set)){ const v = m.set[f]; kk[f] = (v && typeof v==='object')? cloneOr(v) : v; } for (const f of m.gone) delete kk[f]; }
        if (c.mem.hasTakePtr) mem.takePtr = new Int32Array(n);
        if (c.mem.hasOut){ out = new Array(n); for (let i=0;i<n;i++) out[i] = { x:0, y:0, band:0, role:'shape', tight: false, face: undefined }; out.ref = { x:0.5, y:0.6, band:B.BAND.RUN, role:'ref' }; }
        for (let i=0;i<n;i++){ const id = players[i].id, m = c.men[id];
          if (m && !m.offAll){ px[i] = m.px; py[i] = m.py; vx[i] = m.vx; vy[i] = m.vy; face[i] = m.face; moving[i] = m.moving; if (mem.takePtr) mem.takePtr[i] = m.takePtr;
            for (let j=0;j<c.k;j++){ X[j*n+i] = m.X[j]; Y[j*n+i] = m.Y[j]; F[j*n+i] = m.F[j]; role[j*n+i] = m.R[j]; }
            if (out && m.out) Object.assign(out[i], m.out); }
          else { const s = ctx.offSpot(id); px[i] = s.x; py[i] = s.y; vx[i] = 0; vy[i] = 0; face[i] = 0; moving[i] = 0; if (mem.takePtr) mem.takePtr[i] = m? m.takePtr : 0;   // off the pitch all the first half (a substitute, or on the bench)
            for (let j=0;j<c.k;j++){ X[j*n+i] = s.x; Y[j*n+i] = s.y; F[j*n+i] = 0; role[j*n+i] = ROLE_OFF; }
            if (out) Object.assign(out[i], { x: s.x, y: s.y, band: 0, role: 'off', tight: false, face: undefined }); } }
        rpx = c.ref.px; rpy = c.ref.py; rvx = c.ref.vx; rvy = c.ref.vy; rface = c.ref.face; refMoving = c.ref.moving; RX.set(c.ref.X); RY.set(c.ref.Y); RF.set(c.ref.F);
        if (out && c.ref.out) Object.assign(out.ref, c.ref.out);
        if (out && c.out){ out.press = idx(c.out.press); out.cover = idx(c.out.cover); out.possession = c.out.possession; }
        settled = c.settled; focusWin = c.focusWin? ctx.windows.find(w => w.from===c.focusWin.from && w.kind===c.focusWin.kind) : null; maxSpeed = c.maxSpeed; maxAccel = c.maxAccel;
        cutIdx = c.at.cutIdx; setIdx = c.at.setIdx; nextLaunch = c.at.nextLaunch; nextLate = c.at.nextLate;
        const M = c.mem; mem.lastTeam = M.lastTeam; mem.possSince = M.possSince; mem.takeT = M.takeT; mem.press = idx(M.press); mem.cover = idx(M.cover);
        mem.brake = M.brake? structuredClone(M.brake) : M.brake; mem.show = M.show? structuredClone(M.show) : M.show; mem.runSlot = M.runSlot; mem.runH = M.runH;
        mem.hold = M.hold? Object.assign(structuredClone(M.hold), { i: idx(M.hold.i) }) : M.hold;
        if (c.takeOnDef){ ctx.takeOnDef = {}; for (const key of Object.keys(c.takeOnDef)) ctx.takeOnDef[key] = idx(c.takeOnDef[key]); }
        return { k: c.k };
      } catch (e){ ctx.resumeWhy = 'failed: ' + e.message; return null; }
    }
    // Stage Q, Q-c2, step 3 (John, 19 December 2026: "Avoid rebuilding the first half when preparing the second half"): the
    // carry-over. The whole match, built to show the second half, follows exactly the paths of the first half built at half-time
    // up to some seconds before the whistle (only the end of a first half is drawn differently). So the first half's build keeps
    // everything the build has at the start of tick CARRY.k (a minute before half-time): every man's place, speed, facing and
    // paths so far, the referee's, the planner's memory and records, the moments of the match moved so far, and where each list
    // has been read to; and the second half's build starts from there instead of from the kick-off. Men are matched by id, not by
    // their place in the list (the second half's list has its substitutes in it). Everything the carry-over rests on is checked
    // first (the same men, the same moments of the match up to well past that tick, the same lists), and any difference means the
    // whole match is built from the kick-off as before. tools/qc-fingerprint.js and test-qc2-carry.js prove the pictures the same.
    const CARRY_AT = ctx.carryAt!==undefined && ctx.carryAt!==null? Math.round(ctx.carryAt/DT) : -1;
    const KF = ['x', 'y', 'late', 'sox', 'soy'];   // (the fields of a moment of the match that the build may move)
    const keyText = k => JSON.stringify(k, (f, v) => (typeof v === 'object' && v!==null && f!=='' && v.t!==undefined && v.kind!==undefined)? undefined : v);
    const keysBefore = (CARRY_AT >= 0 || ctx.resume)? ctx.keys.map(k => KF.map(f => k[f])) : null;
    const keysStart = (CARRY_AT >= 0 || ctx.resume)? ctx.keys.map(k => Object.assign({}, k)) : null;   // (every field of every moment as the build found it)
    const leadStart = CARRY_AT >= 0? leadText(CARRY_AT*DT + 60) : null;
    const resume = ctx.resume? carryIn(ctx.resume) : null; ctx.resumed = !!resume;
    const runTicks = () => {
    for (let k=(resume? resume.k : 0);k<ticks;k++){
      const t = k*DT;
      if (k===CARRY_AT){ try { const c = carryOut(k); ctx.carryOut = c.lead? c : null; if (!c.lead) ctx.carryWhy = 'no record of the moments before half-time'; } catch (e){ ctx.carryOut = null; ctx.carryWhy = 'not kept: ' + e.message; } }
      // a new period: everyone is placed, not run, to the kick-off (the camera cuts here too)
      while (cutIdx < cuts.length && cuts[cutIdx] <= t){ placeAll(cuts[cutIdx]); cutIdx++; mem.press = mem.cover = undefined; }
      while (setIdx < sets.length && sets[setIdx].t <= t){ placeSet(sets[setIdx]); setIdx++; mem.press = mem.cover = undefined; }
      while (nextLaunch < launches.length && launches[nextLaunch].t <= t + DT){ reaim(launches[nextLaunch], t); nextLaunch++; }
      while (nextLate < lates.length && lates[nextLate].at <= t + DT){ late(lates[nextLate], t); nextLate++; }
      for (let i=0;i<n;i++){ pos[i].x = px[i]; pos[i].y = py[i]; }
      let focus = null; if (ctx.qb1){ const w = ctx.windowAt(t); if (w && w.kind==='celebration' && w.style===2 && w.focusId){ focus = w.focusId; if (focusWin!==w){ focusWin = w; settled = 0; } } }
      if (ctx.c2d) for (let i=0;i<n;i++) pos[i].v = Math.sqrt(vx[i]*vx[i] + vy[i]*vy[i]);   // (stage C2d: the planner knows how fast each man is going)
      pos.ref = { x: rpx, y: rpy };
      // the positions at this tick are the ones the plan is made from; the step below takes everyone to the next tick
      for (let i=0;i<n;i++){ X[k*n+i] = px[i]; Y[k*n+i] = py[i]; F[k*n+i] = face[i]; }
      RX[k] = rpx; RY[k] = rpy; RF[k] = rface;
      out = B.plan(ctx, t, pos, mem, out);
      if (TRACE_ID){ const ti = ctx.index[TRACE_ID]; const [ta, tb] = (process.env.TRACE_T||'0,0').split(',').map(Number); if (ti!==undefined && t >= ta && t <= tb){ const tg = out[ti]; console.log('trace', t.toFixed(2), 'at', (px[ti]*PX).toFixed(2), (py[ti]*PY).toFixed(2), 'target', (tg.x*PX).toFixed(2), (tg.y*PY).toFixed(2), 'band', tg.band, tg.role); } }
      if (t >= end){ for (let i=0;i<n;i++) out[i].band = 0; out.ref.band = 0; }   // the whistle has gone: pull up
      for (let i=0;i<n;i++){
        const tg = out[i];
        if (tg.role==='off'){
          const s = ctx.offSpot(players[i].id);
          if (Math.hypot((px[i]-s.x)*PX, (py[i]-s.y)*PY) < 0.5){ px[i] = s.x; py[i] = s.y; vx[i] = vy[i] = 0; }
          else { steer(px[i], py[i], vx[i], vy[i], tg.x, tg.y, tg.band || B.BAND.JOG); vx[i] = nvx; vy[i] = nvy; px[i] += nvx*DT/PX; py[i] += nvy*DT/PY; }
        } else {
          let band = tg.band;
          if (!PRECISE[tg.role]){
            const d = Math.sqrt(((tg.x - px[i])*PX)**2 + ((tg.y - py[i])*PY)**2);
            if (moving[i]){ if (d < PULL_UP) moving[i] = 0; } else if (d > SET_OFF) moving[i] = 1;
            if (!moving[i]) band = 0;
          } else moving[i] = 1;
          steer(px[i], py[i], vx[i], vy[i], tg.x, tg.y, band);
          // (Stage Q, Q-b1: the scorer whose knee slide carries him a stride past his spot stops there rather than stepping back to it)
          if (focus===players[i].id){ const near = Math.hypot((tg.x - px[i])*PX, (tg.y - py[i])*PY) < SETTLE_M; if (!near) settled = 0; else if (settled || nvx*vx[i] + nvy*vy[i] < 0){ settled = 1; nvx = 0; nvy = 0; } }
          vx[i] = nvx; vy[i] = nvy; px[i] += nvx*DT/PX; py[i] += nvy*DT/PY;
        }
        role[k*n+i] = B.ROLE_CODE[tg.role]||0;
      }
      // separation: nudge pairs apart a little (never more than SEP_MAX per tick), carrier stays put
      const ball = out.ball || ctx.ballAt(t);
      const bx = SEPARATION/PX, by = SEPARATION/PY; const stood = ctx.qb1 && ctx.stoodAt? ctx.stoodAt : null;
      for (let i=0;i<n;i++){
        if (!onAt(i, t)) continue;
        const xi = px[i], yi = py[i];
        for (let j=i+1;j<n;j++){
          if (px[j]-xi > bx || xi-px[j] > bx || py[j]-yi > by || yi-py[j] > by) continue;   // far apart: the common case
          if (!onAt(j, t)) continue;
          const dxm = (px[j]-xi)*PX, dym = (py[j]-yi)*PY; const d = Math.sqrt((dxm)*(dxm) + (dym)*(dym));
          if (d >= SEPARATION || d < 1e-6) continue;
          if (out[i].tight && out[j].tight) continue;                                   // two men of one wall: shoulder to shoulder is where they belong (stage B2)
          const push = Math.min(SEP_MAX, (SEPARATION - d)*0.5); const ux = dxm/d, uy = dym/d;
          const iFixed = ball.carrier===players[i].id, jFixed = ball.carrier===players[j].id;
          // (Q-b1, second iteration: nor is a man standing for his card, or down, pushed along. The other man is nudged as he was
          // before, no harder: he goes round at the pace he was pushed at when the two of them were pushed apart)
          const iStood = !iFixed && stood && stood(players[i].id, t), jStood = !jFixed && stood && stood(players[j].id, t);
          if (!iFixed && !iStood){ const m = jFixed? Math.min(SEP_MAX, push*2) : push; px[i] -= ux*m/PX; py[i] -= uy*m/PY; }
          if (!jFixed && !jStood){ const m = iFixed? Math.min(SEP_MAX, push*2) : push; px[j] += ux*m/PX; py[j] += uy*m/PY; }
        }
        px[i] = Math.max(0.003, Math.min(0.997, px[i]));
        if (onAt(i, t)){ const lo = (py[i] < 0.003 || py[i] > 0.997) && ctx.lineFree && ctx.lineFree(players[i].id, t)? -0.012 : 0.003; py[i] = Math.max(lo, Math.min(1 - lo, py[i])); }   // (stage C2b: a thrower may go up to 0.8 m over the touchline)
      }
      // facing: follows the direction of travel when moving, holds when still
      for (let i=0;i<n;i++){ const sp = Math.sqrt((vx[i])*(vx[i]) + (vy[i])*(vy[i])); if (ctx.qb1 && out[i].face!==undefined) face[i] = turn(face[i], out[i].face); else if (out[i].role==='jockey' && out.ball){ face[i] = turn(face[i], Math.atan2((out.ball.y - py[i])*PY, (out.ball.x - px[i])*PX)); } else if (sp > FACE_SPEED) face[i] = turn(face[i], Math.atan2(vy[i], vx[i])); }   // (stage C1: a man jockeying faces the ball as he backs off)
      // referee
      { const r = out.ref; const rd = Math.sqrt(((r.x - rpx)*PX)**2 + ((r.y - rpy)*PY)**2); if (refMoving){ if (rd < PULL_UP) refMoving = 0; } else if (rd > SET_OFF) refMoving = 1; steer(rpx, rpy, rvx, rvy, r.x, r.y, refMoving? r.band : 0); rvx = nvx; rvy = nvy; rpx += rvx*DT/PX; rpy += rvy*DT/PY; rpx = Math.max(0.01, Math.min(0.99, rpx)); rpy = Math.max(0.01, Math.min(0.99, rpy)); if (Math.sqrt((rvx)*(rvx) + (rvy)*(rvy)) > FACE_SPEED) rface = turn(rface, Math.atan2(rvy, rvx)); }
    }
    };
    runTicks();

    // ---- sampling ----
    const outP = players.map(()=>({ x:0, y:0, vx:0, vy:0, speed:0, facing:0, role:'shape' }));
    const ref = { x:0, y:0, vx:0, vy:0, facing:0 };
    const lerpAngle = (a, b, u) => { let d = b - a; while (d > Math.PI) d -= 2*Math.PI; while (d < -Math.PI) d += 2*Math.PI; return a + d*u; };
    // Stage Q, Q-b1: the speed through tick j, for the smooth path (none at a man's first or last tick, beside a cut, or where
    // he is at rest on either side of it)
    // (a man about to play the ball, or playing it, keeps the straight path between ticks that every contact was made to: carrier,
    // receiver, set piece, shielding; and so does anyone whose part in a contact the record names, as he is a receiver then)
    const EXACT = new Uint8Array(B.ROLES.length); for (const r of ['carrier', 'receiver', 'setPiece', 'shield']) EXACT[B.ROLE_CODE[r]] = 1;
    const MONO = 2.0, SMOOTH = !!ctx.qb1, cutTick = new Uint8Array(ticks + 1); for (const c of cuts){ const j = Math.ceil(c/DT - 1e-9); if (j >= 0 && j <= ticks) cutTick[j] = 1; }
    const setT = sets.map(c => c.t); for (const c of setT){ const j = Math.ceil(c/DT - 1e-9); if (j >= 0 && j <= ticks) cutTick[j] = 1; }   // (Stage Q, Q-b2: nor across a cut to a set piece)
    function tangent(j, i, ax){ if (j <= 0 || j >= ticks - 1 || cutTick[j] || cutTick[j + 1]) return 0; const A = ax==='x'? X : Y, P = ax==='x'? PX : PY;
      const a = A[(j-1)*n+i], b = A[j*n+i], c = A[(j+1)*n+i];
      const qa = Math.hypot((X[j*n+i] - X[(j-1)*n+i])*PX, (Y[j*n+i] - Y[(j-1)*n+i])*PY), qb = Math.hypot((X[(j+1)*n+i] - X[j*n+i])*PX, (Y[(j+1)*n+i] - Y[j*n+i])*PY);
      if (qa < 0.02 || qb < 0.02) return 0; return (c - a)/(2*DT); }
    function sample(t){
      const tt = Math.max(0, Math.min(t, (ticks-2)*DT)); const k = Math.floor(tt/DT); const u = (tt - k*DT)/DT;
      const base0 = k*n, base1 = (k+1)*n;
      // never interpolate across a cut: hold the last tick before it
      let cutBetween = false; for (const c of cuts){ if (c > k*DT && c <= (k+1)*DT && c > tt){ cutBetween = true; break; } }
      // (Stage Q, Q-b2: a cut to a set piece: before it within the tick, where he was; from it, where it put him: nobody slides between the two)
      let cutAfter = false; if (!cutBetween) for (const c of setT){ if (c > k*DT && c <= (k+1)*DT){ if (c > tt) cutBetween = true; else cutAfter = true; break; } }
      const celeb = SMOOTH && (ctx.windowAt(tt) || {}).kind==='celebration';   // (Stage Q, Q-b1: a celebration keeps the paths it was choreographed with: a high five meets palm to palm)
      for (let i=0;i<n;i++){
        const x0 = X[base0+i], y0 = Y[base0+i], x1 = X[base1+i], y1 = Y[base1+i];
        const o = outP[i];
        if (cutBetween){ o.x = x0; o.y = y0; o.vx = 0; o.vy = 0; o.facing = F[base0+i]; }
        else if (cutAfter){ o.x = x1; o.y = y1; o.vx = 0; o.vy = 0; o.facing = F[base1+i]; }
        else if (SMOOTH && !celeb && !EXACT[role[base0+i]] && !(tangent(k, i, 'x')===0 && tangent(k, i, 'y')===0 && tangent(k + 1, i, 'x')===0 && tangent(k + 1, i, 'y')===0)){   // (a step from rest to rest, a man settling on his spot, is drawn as before)
          // Stage Q, Q-b1 (John, 12 December 2026: acceleration, deceleration and the transitions between speeds): between two
          // planning ticks the path is a curve through both with the speed carried smoothly across them, rather than a straight
          // line whose speed changes in a step four times a second. A man is exactly where he was at every tick; one at rest at
          // either end of a tick starts or stops there smoothly (no creeping either side of it).
          // (each speed is held to what the step itself allows, axis by axis, so the curve never overshoots the tick and comes back:
          // no backwards creep, and a man slowing to a stop slows all the way)
          const dx = (x1 - x0)/DT, dy = (y1 - y0)/DT, lim = (m, d) => (d===0 || m*d <= 0)? 0 : Math.sign(m)*Math.min(Math.abs(m), MONO*Math.abs(d));
          const mx0 = lim(tangent(k, i, 'x'), dx), my0 = lim(tangent(k, i, 'y'), dy), mx1 = lim(tangent(k + 1, i, 'x'), dx), my1 = lim(tangent(k + 1, i, 'y'), dy);
          const u2 = u*u, u3 = u2*u, h00 = 2*u3 - 3*u2 + 1, h10 = u3 - 2*u2 + u, h01 = -2*u3 + 3*u2, h11 = u3 - u2;
          const d00 = 6*u2 - 6*u, d10 = 3*u2 - 4*u + 1, d01 = -6*u2 + 6*u, d11 = 3*u2 - 2*u;
          o.x = h00*x0 + h10*DT*mx0 + h01*x1 + h11*DT*mx1; o.y = h00*y0 + h10*DT*my0 + h01*y1 + h11*DT*my1;
          o.vx = (d00*x0 + d10*DT*mx0 + d01*x1 + d11*DT*mx1)/DT; o.vy = (d00*y0 + d10*DT*my0 + d01*y1 + d11*DT*my1)/DT;
          o.facing = lerpAngle(F[base0+i], F[base1+i], u); }
        else { o.x = x0 + (x1-x0)*u; o.y = y0 + (y1-y0)*u; o.vx = (x1-x0)/DT; o.vy = (y1-y0)/DT; o.facing = lerpAngle(F[base0+i], F[base1+i], u); }
        o.speed = Math.sqrt((o.vx*PX)*(o.vx*PX) + (o.vy*PY)*(o.vy*PY));
        o.role = B.ROLES[role[base0+i]]||'shape';
      }
      if (cutBetween){ ref.x = RX[k]; ref.y = RY[k]; ref.vx = ref.vy = 0; ref.facing = RF[k]; }
      else { ref.x = RX[k] + (RX[k+1]-RX[k])*u; ref.y = RY[k] + (RY[k+1]-RY[k])*u; ref.vx = (RX[k+1]-RX[k])/DT; ref.vy = (RY[k+1]-RY[k])/DT; ref.facing = lerpAngle(RF[k], RF[k+1], u); }
      return { players: outP, ref };
    }
    // position of one player at a tick (for control timing)
    const at = (i, t) => { const k = Math.max(0, Math.min(ticks-1, Math.round(t/DT))); return { x: X[k*n+i], y: Y[k*n+i] }; };
    return { sample, at, dt: DT, ticks, stats: { maxSpeed, maxAccel }, bytes: (X.byteLength+Y.byteLength+F.byteLength+RX.byteLength+RY.byteLength+RF.byteLength+role.byteLength) };
  }

  MD.trajectories = { build, DT, ACCEL, SEPARATION, SEP_MAX, TURN_RATE };
})(typeof window!=='undefined'? window : globalThis);
