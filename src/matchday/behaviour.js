// ============================================================================
//  Matchday: behaviour (role and target planner)
//  For a moment in the match, decides what every player should be doing and
//  where they should be heading: the carrier keeps the ball, the intended
//  receiver moves to meet the pass, two teammates offer support, the rest of
//  the attacking side keeps its shape, one defender presses, one covers, the
//  back line and midfield hold their zones, keepers stay goal-oriented and the
//  referee keeps up with play from a polite distance.
//
//  It is a pure function of (time, current positions, planner memory) and the
//  precomputed timeline, so the trajectory builder can step it once per tick
//  and the result is deterministic. It never moves anyone itself; it only
//  returns targets and speed bands, which trajectories.js turns into bounded
//  movement in metres per second. Hot code: it runs ~30,000 times per match
//  at build time, so it writes into reusable output records.
// ============================================================================
(function(root){
  const MD = root.Matchday;
  const PX = 105, PY = 68;                       // pitch in metres
  const BAND = { STILL:0, WALK:1.6, JOG:3.6, RUN:6.0, SPRINT:8.0 };   // m/s
  const dm = (ax, ay, bx, by) => { const dx = (ax-bx)*PX, dy = (ay-by)*PY; return Math.sqrt(dx*dx + dy*dy); };   // (Math.hypot is several times slower in V8)
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const ROLES = ['shape','carrier','receiver','support','press','cover','line','zone','keeper','set','setPiece','off','ref','jockey','recover','runner'];   // (jockey, recover: stage C1)
  const ROLE_CODE = {}; ROLES.forEach((r,i)=>{ ROLE_CODE[r] = i; });

  // ctx: see scene.js. pos: current positions [{x,y}]. mem: planner memory across ticks.
  // out: reusable records [{x,y,band,role}] plus out.ref; returns out.
  function plan(ctx, t, pos, mem, out){
    const { players, H, A } = ctx;
    const n = players.length;
    const ball = ctx.ballAt(t);
    const next = ball.to;                                  // next ball keyframe
    const P = ball.team || mem.lastTeam || H; const D = P===H? A : H;
    if (mem.lastTeam!==P){ mem.possSince = t; mem.lastTeam = P; }
    const possAge = t - (mem.possSince||0);
    const anchors = ctx.anchorsAt(t);
    const shapeBall = ctx.ballAt(Math.max(ctx.cutFloor(t), t-1));   // the shape follows the ball with a little lag
    const win = ctx.windowAt(t);
    const attackH = ctx.attackAt(H, t), attackA = ctx.attackAt(A, t);
    const dirH = ctx.dirAt(H, t), dirA = ctx.dirAt(A, t);
    // The tactics lean, stage B: the side without the ball holds its lines higher or deeper by its pressing, a High press closes
    // down at a run and a Low press does not chase in the other side's part of the pitch. Only where a side presses High or
    // Low: with Normal pressing (r 0), no plans, or the lean off, every line below takes the path it always took.
    const ST = MD.STYLE, tac = (ST && ST.on && ST.shape && MD.timelineLeans && MD.timelineLeans(ctx.p))? ctx.p.tactics : null;
    const rH = tac? tac.home.r : 0, rA = tac? tac.away.r : 0;
    const pushOf = (r, attack, ballAx) => r? ST.LINE[r+1]*(1 - attack)*clamp((ballAx - ST.LINE_FROM)/ST.LINE_OVER, 0, 1) : 0;
    const pushH = pushOf(rH, attackH, dirH===1? shapeBall.x : 1-shapeBall.x), pushA = pushOf(rA, attackA, dirA===1? shapeBall.x : 1-shapeBall.x);
    if (!out){ out = new Array(n); for (let i=0;i<n;i++) out[i] = { x:0, y:0, band:0, role:'shape' }; out.ref = { x:0.5, y:0.6, band:BAND.RUN, role:'ref' }; }

    // the shape position of player i (writes into sx/sy)
    let sx = 0, sy = 0;
    // Stage C2c (John, 6 December 2026, 22:17: targeted, low-risk savings): a man's role and his place in the shape are the same
    // however often the planner asks for them in one step, so each is worked out once a step and remembered (stamped with the
    // step's time, so nothing from another step is ever used). The same values, so the same pictures (tools/scene-fingerprint.js).
    if (!mem.cache || mem.cache.n!==n) mem.cache = { n, rT: new Float64Array(n).fill(NaN), r: new Array(n), sT: new Float64Array(n).fill(NaN), sx: new Float64Array(n), sy: new Float64Array(n) };
    const CA = mem.cache;
    const roleSet = ctx.roleSetAt? ctx.roleSetAt(t) : null;   // (the step's roles, found once: what ctx.roleAt finds for each man)
    const roleOf = i => { if (CA.rT[i]!==t){ CA.r[i] = roleSet? (roleSet.roles[players[i].id] || players[i].role) : ctx.roleAt(i, t); CA.rT[i] = t; } return CA.r[i]; };
    const shapeFor = i => {
      if (CA.sT[i]===t){ sx = CA.sx[i]; sy = CA.sy[i]; return; }
      const pl = players[i]; const dir = pl.teamId===H? dirH : dirA;
      const sp = MD.shapePos(anchors[pl.id], roleOf(i), dir===1? shapeBall.x : 1-shapeBall.x, shapeBall.y, pl.teamId===H? attackH : attackA, pl.teamId===H? pushH : pushA);
      sx = dir===1? sp.x : 1-sp.x; sy = sp.y; CA.sx[i] = sx; CA.sy[i] = sy; CA.sT[i] = t;
    };
    const ownGoalX = i => ((players[i].teamId===H? dirH : dirA)===1? 0 : 1);

    // the next key at which this player takes the ball: an arrive, hold or restart, or a launch
    // handed to him by someone else (a keeper rolling it out, a loose ball he collects)
    // (time only moves forward within one planning run, so a pointer per player replaces a binary search per tick)
    if (!mem.takePtr || mem.takeT===undefined || t < mem.takeT){ mem.takePtr = new Int32Array(n); }
    mem.takeT = t;
    const nextTake = i => {
      const list = ctx.carries[players[i].id]; if (!list.length) return null;
      let ans = mem.takePtr[i];
      while (ans < list.length && ctx.keys[list[ans]].t <= t) ans++;
      mem.takePtr[i] = ans;
      if (ans >= list.length) return null;
      const k = ctx.keys[list[ans]];
      if (k.kind==='launch'){ const pk = ctx.keys[k.idx-1]; if (!pk || pk.carrier===k.carrier) return null; }   // already his
      return k;
    };

    // defending side: who presses, who covers (with hysteresis so roles do not flicker).
    // Nobody presses a dead ball lying in the net: the beaten keeper fetches it (set-piece window).
    let press = -1, cover = -1, best = 1e9, second = 1e9;
    const distBall = i => dm(pos[i].x, pos[i].y, ball.x, ball.y);
    const inNet = (ball.state==='dead' && (ball.x < 0.005 || ball.x > 0.995 || (ball.from && ball.from.out))) || !!(ctx.haltAt && ctx.haltAt(t));   // or dead beyond a line after a miss (Stage S, S-d: or play stopped for a change or an injury: nobody presses)
    for (let i=0;i<n;i++){ const pl = players[i]; if (inNet || pl.teamId!==D || roleOf(i)==='GK' || ctx.offAtIdx(i, t)) continue; const d = distBall(i); if (d < best){ second = best; cover = press; best = d; press = i; } else if (d < second){ second = d; cover = i; } }
    if (!inNet && mem.press!==undefined && mem.press>=0 && mem.press!==press && players[mem.press].teamId===D && !ctx.offAtIdx(mem.press, t) && distBall(mem.press) < best + 3){ if (cover===mem.press) cover = press; press = mem.press; }
    if (!inNet && mem.cover!==undefined && mem.cover>=0 && mem.cover!==cover && mem.cover!==press && players[mem.cover].teamId===D && !ctx.offAtIdx(mem.cover, t) && distBall(mem.cover) < second + 3) cover = mem.cover;
    mem.press = press; mem.cover = cover;
    // attacking side: the two closest outfield teammates (by shape) support the carrier
    let s1 = -1, s2 = -1, d1 = 1e9, d2 = 1e9;
    for (let i=0;i<n;i++){ const pl = players[i]; if (pl.teamId!==P || roleOf(i)==='GK' || ball.carrier===pl.id || ctx.offAtIdx(i, t)) continue; shapeFor(i); const d = dm(sx, sy, ball.x, ball.y); if (d < d1){ d2 = d1; s2 = s1; d1 = d; s1 = i; } else if (d < d2){ d2 = d; s2 = i; } }

    // stage C1: the attacking side's run in behind. Now and then, while his side has the ball under control in the middle of
    // the pitch, its most advanced forward (or the next) sprints for three or four seconds into the space beyond his place in
    // the shape, towards goal, and drifts back after. Which moments, and who, follow the match and the time, so any moment
    // can be planned on its own.
    const C1 = !!ctx.c1; let runner = -1, runAt = null, carrierRunning = false;
    if (C1 && ball.carrier && ball.state==='controlled' && !win){
      const dirP = P===H? dirH : dirA, bAx = dirP===1? ball.x : 1 - ball.x;
      const nx = ball.to; carrierRunning = !!(nx && ball.from && nx.t > ball.from.t && dm(nx.x, nx.y, ball.from.x, ball.from.y)/(nx.t - ball.from.t) > 2.5);
      const slot = Math.floor(t/7), ph = t - slot*7, h = MD.hashString(ctx.p.matchId + ':run:' + slot) % 100;
      if (bAx > 0.3 && bAx < 0.78 && h < 45 && ph < 3.6){
        let best = -1, bx = -1;
        for (let i=0;i<n;i++){ const pl = players[i]; if (pl.teamId!==P || ball.carrier===pl.id || roleOf(i)!=='FWD' || ctx.offAtIdx(i, t)) continue; shapeFor(i); const ax = dirP===1? sx : 1 - sx; if (ax > bx + (h % 2? 0.05 : -0.05)){ bx = ax; best = i; } }
        if (best >= 0 && best!==s1 && best!==s2){
          // he runs at the last defender's shoulder and no further (a man beyond him with the ball behind would look offside)
          let line = -1; for (let j=0;j<n;j++){ if (players[j].teamId===P || roleOf(j)==='GK' || ctx.offAtIdx(j, t)) continue; const ax = dirP===1? pos[j].x : 1 - pos[j].x; if (ax > line) line = ax; }
          shapeFor(best); const ax0 = dirP===1? pos[best].x : 1 - pos[best].x, want = Math.min((dirP===1? sx : 1 - sx) + 0.2, Math.max(bAx, line) - 1.0/PX);
          if (want - ax0 > 5/PX && !foulSoon(players[best].id, t)){ runner = best; const lat = ((h % 7) - 3)*0.012; runAt = { x: clamp(dirP===1? want : 1 - want, 0.04, 0.96), y: clamp(sy + lat, 0.06, 0.94) }; } }
      }
    }
    // stage C1 leaves alone a man who is about to commit a foul: he keeps the pace he had at Stage B, so that he is at hand to commit it
    function foulSoon(id, tt){
      if (!ctx.fouls || !ctx.fouls.length) return null;
      if (!ctx.foulsBy){ ctx.foulsBy = {}; for (const f of ctx.fouls) (ctx.foulsBy[f.playerId] || (ctx.foulsBy[f.playerId] = [])).push(f); }
      const l = ctx.foulsBy[id]; if (!l) return null; for (const f of l) if (tt >= f.from - 8 && tt <= f.t) return f; return null; }
    for (let i=0;i<n;i++){
      const pl = players[i]; const o = out[i];
      let tx, ty, band = BAND.JOG, role = 'shape'; o.tight = false;
      if (ctx.downAt && ctx.downAt(pl.id, t) && !ctx.offAtIdx(i, t)){ tx = pos[i].x; ty = pos[i].y; band = BAND.STILL; role = 'set'; }   // stage B2: a goalkeeper down after a dive gets up where he is
      else if (ctx.offAtIdx(i, t)){ const spot = ctx.offSpot(pl.id); tx = spot.x; ty = spot.y; band = (ctx.walkOff && ctx.walkOff(pl.id) && dm(pos[i].x, pos[i].y, tx, ty) < 20)? BAND.WALK : BAND.JOG; role = 'off'; }   // (Stage S, S-d: a man taken off walks the last of the way)
      else if (win && win.targets[pl.id]){ const tg = win.targets[pl.id]; tx = tg.x; ty = tg.y; band = win.band && win.band[pl.id]? win.band[pl.id] : BAND.RUN; role = 'setPiece'; o.tight = !!(win.tight && win.tight[pl.id]); }   // tight: a man in a wall, who stands shoulder to shoulder with the next (stage B2)
      else if (ball.placed && ball.carrier!==pl.id && ball.from && (ball.from.cut || ball.from.t===0) && !(ball.to && ctx.keys[ball.to.idx+1] && ctx.keys[ball.to.idx+1].carrier===pl.id)){ tx = pos[i].x; ty = pos[i].y; band = BAND.STILL; role = 'set'; }   // a kick-off being placed: nobody but the taker and the man he plays it to moves until it is taken
      else if (ball.carrier===pl.id){
        // he runs with the ball a quarter of a second ahead of him; never past the point he strikes it from, and in the
        // last half second before the strike he drops behind the ball so that his kicking foot (or head) meets it
        const k1 = ball.to; const launching = !!(k1 && k1.kind==='launch' && k1.carrier===pl.id);
        // (stage C1: on a real run with the ball he aims further ahead, so that he keeps up with it rather than braking for a point a stride away)
        const lead = (ctx.c1 && k1 && ball.from && k1.t > ball.from.t && Math.hypot((k1.x - ball.from.x)*PX, (k1.y - ball.from.y)*PY)/(k1.t - ball.from.t) > 2.5)? 0.65 : 0.25;
        const ahead = ctx.ballAt(launching? Math.min(t + lead, k1.t - 0.02) : t + lead); tx = ahead.x; ty = ahead.y; band = BAND.SPRINT; role = 'carrier';
        // in the last second he heads for the spot he strikes from (a fixed target, so he brakes to arrive on it)
        const still = launching && ball.from && dm(ball.from.x, ball.from.y, k1.x, k1.y) < 0.3;   // a restart, or a ball he strikes from where he got it
        const runIn = ctx.c2 && launching && ball.from && dm(ball.from.x, ball.from.y, k1.x, k1.y)/Math.max(0.1, k1.t - ball.from.t) > 3;   // (stage C2a: a man running in fast with it starts for the spot half a second earlier, so that he has room to slow to it)
        // (stage C2d: and, running with it to shoot, he makes for that spot as soon as he would need the room to slow to it, so that he is
        // not carried past it, the ball having then to come back to him: a shot is struck from its own spot, which never moves)
        let brake = ctx.c2d && launching && k1.shot && k1.sox!==undefined && !still && dm(pos[i].x, pos[i].y, k1.x + k1.sox, k1.y + k1.soy) < (pos[i].v||0)*(pos[i].v||0)/10 + 0.6;
        if (ctx.c2d && launching && k1.shot){ const bm = mem.brake || (mem.brake = {}); if (brake) bm[pl.id] = k1.idx; else brake = bm[pl.id]===k1.idx; }   // (once he has started for it, he keeps to it)
        if (launching && k1.sox!==undefined && (k1.t - t < (runIn? 1.5 : 1.0) || still || brake)){ tx = k1.x + k1.sox; ty = k1.y + k1.soy; if (still || ctx.c2) band = (ctx.c2d && dm(pos[i].x, pos[i].y, tx, ty) > 10)? BAND.SPRINT : BAND.RUN; }   // (stage C2d: still well short of a ball he has to get to, he goes flat out until he is near it)   // (stage C2a: he comes on to it at a run, not flat out, so that he is set as he strikes it rather than carried past it)
      }
      // the man who has just struck it holds his follow-through for a moment rather than sprinting off at the instant of
      // the kick (the plan for the launch tick would otherwise move him before the ball has left his foot)
      else if (ball.inFlight && ball.from && ball.from.carrier===pl.id && t - ball.from.t < 0.45){ tx = pos[i].x; ty = pos[i].y; band = BAND.WALK; role = 'carrier'; }
      else if (ball.state==='loose' && ball.from && ball.from.carrier===pl.id){
        // the loose ball is his to collect; after a tackle or a block he finishes the challenge where he made it first
        if ((ball.from.tackle || ball.from.block) && t - ball.from.t < 0.3){ tx = pos[i].x; ty = pos[i].y; band = BAND.WALK; role = 'carrier'; }
        else { tx = ball.x; ty = ball.y; band = BAND.RUN; role = 'receiver'; }
      }
      else {
        const take = nextTake(i);
        if (take && take.t - t < 9){
          const spot = MD.interactions.standOf(take);           // where he stands so that his foot, head or hands meet the ball
          const d = dm(pos[i].x, pos[i].y, spot.x, spot.y); const need = d/Math.max(0.2, take.t - t);
          tx = spot.x; ty = spot.y; band = clamp(need*1.15, BAND.WALK, BAND.SPRINT); role = 'receiver';
          if (need < BAND.WALK*0.6 && take.t - t > 3){ shapeFor(i); tx = (sx+spot.x)/2; ty = (sy+spot.y)/2; band = BAND.WALK; }   // no hurry yet
        } else if (roleOf(i)==='GK'){
          const dir = pl.teamId===H? dirH : dirA; const gx = ownGoalX(i);
          const ballAx = dir===1? ball.x : 1-ball.x;                       // ball depth from this keeper's goal
          const off = ballAx < 0.3? 0.015 : ballAx < 0.6? 0.04 : 0.06;     // come off the line when play is far away
          const gy = 0.5 + clamp(ball.y - 0.5, -0.5, 0.5)*0.3;
          tx = gx + (dir===1? off : -off); ty = clamp(gy, 0.43, 0.57); band = BAND.JOG; role = 'keeper';
          if (next && (next.save || next.kind==='goal') && ball.inFlight){ tx = pos[i].x; ty = pos[i].y; band = BAND.STILL; role = 'set'; }
        } else if (pl.teamId===D){
          const rD = D===H? rH : rA;
          if (i===press && possAge > 0.4 && rD < 0 && ((D===H? dirH : dirA)===1? ball.x : 1-ball.x) > ST.STAND_OFF){ shapeFor(i); tx = sx; ty = sy; band = BAND.JOG; role = pl.role==='DEF'? 'line' : 'zone'; }   // a Low press stands off: the ball is far up the pitch, and he keeps his place
          else if (i===press && possAge > 0.4){ const d = distBall(i), thr = ctx.throwAt && ctx.throwAt(t); const u = d>1e-6? (thr? 3.2 : 2.1)/d : 0;   /* (stage C2b: at a throw-in he stands off the thrower, the two metres the law asks and a little more) */   /* outside the separation radius, so he is never nudged off the carrier */ tx = ball.x + (pos[i].x-ball.x)*u; ty = ball.y + (pos[i].y-ball.y)*u; band = d > (rD > 0? ST.CLOSE_HI : 14)? BAND.RUN : BAND.JOG; if (thr){ ty = clamp(ty, 0.05, 0.95); if (d < 6) band = BAND.WALK; } role = 'press'; }
          else if (i===cover && possAge > 0.4){ const gx = ownGoalX(i); const d = dm(ball.x, ball.y, gx, 0.5); const u = d>1e-6? Math.min(1, 8/d) : 0; tx = ball.x + (gx-ball.x)*u; ty = ball.y + (0.5-ball.y)*u; if (C1) tx = clamp(tx, 0.02, 0.98); band = BAND.JOG; role = 'cover'; }   /* stage C1: short of his own goal line, so that he slows to it rather than stopping at the edge of the pitch */
          else { shapeFor(i); tx = sx; ty = sy; band = BAND.JOG; role = pl.role==='DEF'? 'line' : 'zone'; }
        } else {
          shapeFor(i);
          if (i===s1 || i===s2){
            // offer an angle: a third of the way to the ball, never inside seven metres of it
            tx = sx + (ball.x - sx)*0.33; ty = sy + (ball.y - sy)*0.33;
            const d = dm(tx, ty, ball.x, ball.y); if (d < 7){ const dd = dm(ball.x, ball.y, sx, sy); const u = dd>1e-6? 7/dd : 0; tx = ball.x + (sx-ball.x)*u; ty = ball.y + (sy-ball.y)*u; }
            band = BAND.JOG; role = 'support';
          } else if (C1 && i===runner && runAt){ tx = runAt.x; ty = runAt.y; band = BAND.SPRINT; role = 'runner'; }   // stage C1: a run in behind
          else { tx = sx; ty = sy; band = BAND.JOG; role = 'shape'; }
          if (C1 && role==='support' && carrierRunning) band = BAND.RUN;   // keeping up with a man running with the ball
        }
      }
      // stage C1: a man well away from where he should be gets there at a run, or a sprint when he is far off (after the ball
      // has changed hands, or a long ball has gone over him), instead of jogging everywhere
      // stage C1: in the seconds before he commits a foul, a man out of the play drifts towards where it will be, so that he is at hand
      const fs = C1 && (role==='shape' || role==='line' || role==='zone' || role==='cover')? foulSoon(pl.id, t) : null;
      if (fs && t < fs.from){ const d = dm(pos[i].x, pos[i].y, fs.x, fs.y); if (d > 9){ const u = (d - 8)/d; tx = pos[i].x + (fs.x - pos[i].x)*u; ty = pos[i].y + (fs.y - pos[i].y)*u; band = clamp((d - 8)/Math.max(0.5, fs.from - t)*1.2, BAND.JOG, BAND.RUN); role = 'drift'; } }
      if (C1 && (role==='shape' || role==='line' || role==='zone' || role==='cover') && band===BAND.JOG && !fs){ const d = dm(pos[i].x, pos[i].y, tx, ty); if (d > 24) band = BAND.SPRINT; else if (d > 9) band = BAND.RUN; }
      if (C1 && role==='press' && possAge < 2.5 && dm(pos[i].x, pos[i].y, ball.x, ball.y) < 16) band = BAND.SPRINT;   // straight after losing it: the nearest man goes for it
      o.x = clamp(tx, -0.008, 1.008); o.y = role==='off'? ty : clamp(ty, -0.012, 1.012); o.band = band; o.role = role;   // a stride beyond the lines is allowed: a corner taker stands off the pitch
    }
    // referee: behind play, a little inside, never within four metres of the ball
    const attDir = P===H? dirH : dirA;
    let rx = ball.x - attDir*0.07, ry = ball.y + (0.5 - ball.y)*0.35;
    const dr = dm(rx, ry, ball.x, ball.y); if (dr < 4){ const u = dr>1e-6? 4/dr : 0; rx = ball.x + (rx-ball.x)*u; ry = ball.y + (ry-ball.y)*u; if (dr<1e-6){ rx = ball.x; ry = ball.y + 4/PY; } }
    const behind = pos.ref? dm(pos.ref.x, pos.ref.y, ball.x, ball.y) : 0;
    out.ref.x = clamp(rx, 0.02, 0.98); out.ref.y = clamp(ry, 0.02, 0.98); out.ref.band = behind > 20? BAND.SPRINT : BAND.RUN; out.ref.role = 'ref';   // left well behind by a long ball: he sprints
    // a foul: the offender runs at the man on the ball and goes in on him where the ball is
    const foul = ctx.foulAt? ctx.foulAt(t) : null;
    if (foul){
      const fi = ctx.index[foul.playerId]; const fp = pos[fi];
      if (fp){ const o = out[fi]; const d = dm(fp.x, fp.y, foul.x, foul.y); const u = d > 1e-6? Math.min(1, Math.max(0, (d - 0.75)/d)) : 0;
        o.x = fp.x + (foul.x - fp.x)*u; o.y = fp.y + (foul.y - fp.y)*u; o.band = t < foul.t? BAND.SPRINT : BAND.WALK; o.role = 'press'; }
      if (foul.victimId!==null && foul.victimId!==undefined && t >= foul.t){ const vi = ctx.index[foul.victimId]; const vp = pos[vi]; if (vp){ const o = out[vi]; o.x = vp.x; o.y = vp.y; o.band = BAND.WALK; o.role = 'set'; } }
      // the whistle has gone: the referee makes straight for the offender
      if (fp && t >= foul.t){ const side = fp.y < 0.5? 1 : -1; out.ref.x = clamp(fp.x + 0.6/PX, 0.02, 0.98); out.ref.y = clamp(fp.y + side*1.4/PY, 0.02, 0.98); out.ref.band = BAND.SPRINT; }
    }
    // stage C1, a man taken on: the defender faces him and backs off, two to three metres goal-side of him, matching his pace,
    // until they meet; beaten, he is left where he lunged for a moment, then turns and chases back goal-side of him
    const to = ctx.takeOnAt? ctx.takeOnAt(t) : null;
    if (to && !win){
      // who meets him: as the duel begins, the nearest man of the other side who is goal-side of the point they will meet at
      // and within fifteen metres of it (the script's choice when there is none), kept for the whole duel (ctx.takeOnDef, read by the scene)
      const chosen = ctx.takeOnDef || (ctx.takeOnDef = {});
      if (chosen[to.t]===undefined){ let best = -1, bd = 15; const g = (to.teamId===H? dirA : dirH)===1? 0 : 1;
        for (let j=0;j<n;j++){ if (players[j].teamId===to.teamId || roleOf(j)==='GK' || ctx.offAtIdx(j, t)) continue; if (Math.abs(pos[j].x - g) > Math.abs(to.x - g) + 1/PX) continue; const d = dm(pos[j].x, pos[j].y, to.x, to.y); if (d < bd){ bd = d; best = j; } }   // (by where they will meet: the ball may still be on its way to him)
        chosen[to.t] = (best >= 0 && to.outcome!=='tackled')? best : ctx.index[to.defenderId]; }   // (a tackle is the tackler's: the record of who won it back is the script's)
      const di = chosen[to.t], ai = ctx.index[to.playerId], dp = pos[di], ap = pos[ai];
      if (dp && ap && ctx.offAtIdx && !ctx.offAtIdx(di, t) && (t >= to.t || to.outcome!=='tackled' || dm(dp.x, dp.y, ball.x, ball.y) < 9)){   // (he goes to meet his man; for a tackle, a man still far off just runs to the ball, as for any challenge)
        const o = out[di]; const gx = ownGoalX(di); const bx = ball.x, by = ball.y;
        const dxm = (gx - bx)*PX, dym = (0.5 - by)*PY, dd = Math.sqrt(dxm*dxm + dym*dym) || 1;
        if (to.outcome==='beat' && t >= to.t - 0.4 && t < to.t + 0.7){ o.x = dp.x; o.y = dp.y; o.band = BAND.STILL; o.role = 'set'; }   /* beaten: he plants and lunges where he is, then stops before he turns */
        else if (t < to.t){ const close = to.outcome==='tackled'? 0.6 : to.outcome==='beat'? 1.2 : 2.0, gap = (to.t - t < 0.6)? close + (2.2 - close)*(to.t - t)/0.6 : 2.2 + 1.2*Math.max(0, Math.min(1, (to.t - t - 0.6)/1.2));   /* in the last moment he steps in: to tackle, to lunge, or to hold him up */ if (to.outcome==='tackled'){ o.x = clamp(bx + dxm/dd*gap/PX, 0, 1); o.y = clamp(by + dym/dd*gap/PY, 0, 1); }
          else {   /* to beat him or hold him up, he must be in his path: he keeps goal-side of the point where they will meet, which the man on the ball is running to, so that the attacker comes to him rather than running past him across the pitch */
            const mx = (gx - to.x)*PX, my = (0.5 - to.y)*PY, md = Math.sqrt(mx*mx + my*my) || 1;
            o.x = clamp(to.x + mx/md*gap/PX, 0, 1); o.y = clamp(to.y + my/md*gap/PY, 0, 1); }
          o.band = BAND.SPRINT; o.role = 'jockey'; }   /* (the point he keeps to moves with the ball: he may need his pace to stay with it) */
        else if (to.outcome==='beat'){ o.x = clamp(bx + dxm/dd*3.5/PX, 0, 1); o.y = clamp(by + dym/dd*3.5/PY, 0, 1); o.band = BAND.SPRINT; o.role = 'recover'; }
        else if (to.outcome==='held'){ o.x = dp.x; o.y = dp.y; o.band = BAND.WALK; o.role = 'jockey'; }
      }
    }
    // stage B3, a penalty: the referee runs in to the spot pointing at it, then takes his place on the edge of the area
    if (win && win.ref){ out.ref.x = clamp(win.ref.x, 0.02, 0.98); out.ref.y = clamp(win.ref.y, 0.02, 0.98); out.ref.band = win.ref.band || BAND.RUN; }
    // a booking: the referee goes to the offender and shows him the card from a metre and a half; the offender stands for it
    const card = ctx.cardAt? ctx.cardAt(t) : null;
    if (card){
      const bi = ctx.index[card.playerId]; const bp = pos[bi];
      if (bp){
        const o = out[bi]; o.x = bp.x; o.y = bp.y; o.band = BAND.WALK; o.role = 'set';
        const side = bp.y < 0.5? 1 : -1;                   // the referee stands on the inside of him, towards the centre
        out.ref.x = clamp(bp.x + 0.6/PX, 0.02, 0.98); out.ref.y = clamp(bp.y + side*1.4/PY, 0.02, 0.98); out.ref.band = (pos.ref && dm(pos.ref.x, pos.ref.y, bp.x, bp.y) > 6)? BAND.SPRINT : BAND.RUN;
      }
    }
    // Stage D, D-a (an offside, scene.js): the defending side's line as the ball is played. Its back men stand on it; nobody
    // else of theirs but the goalkeeper is deeper than it; and, once it is to catch him, it is never deeper than the man caught
    // offside less a margin, so that he is beyond it as the ball is played however his run has gone (the line steps up to him)
    if (win && win.off){ const O = win.off, ai = ctx.index[O.att], ap = ai!==undefined? pos[ai] : null;
      if (ap){ const ax = x => O.dir===1? x : 1 - x, ab = a => O.dir===1? a : 1 - a;
        const line = O.follow? Math.max(O.floor || 0, Math.min(ax(O.line), ax(ap.x) - O.margin/PX)) : ax(O.line);
        let deepest = -1;
        for (let i=0;i<n;i++){ const pl = players[i]; if (pl.teamId!==O.def || roleOf(i)==='GK' || ctx.offAtIdx(i, t) || (ctx.downAt && ctx.downAt(pl.id, t))) continue; const o = out[i];
          if (ax(pos[i].x) > deepest) deepest = ax(pos[i].x);
          if (O.backs[pl.id]){ o.x = ab(line); o.band = O.backs[pl.id]; o.role = 'setPiece'; }
          else if (ax(o.x) > line - 2.5/PX){ o.x = ab(line - 2.5/PX); if (o.band < BAND.RUN) o.band = BAND.RUN; } }
        // and he keeps beyond the deepest of them as they are now (a back man still on his way up to the line is not left level with him)
        if (O.follow && deepest >= 0){ const o = out[ai], want = deepest + (O.margin + 0.6)/PX; if (ax(o.x) < want){ o.x = ab(Math.min(0.97, want)); o.band = BAND.SPRINT; } } } }
    out.press = press; out.cover = cover; out.possession = P; out.ball = ball;
    return out;
  }

  MD.behaviour = { plan, BAND, PX, PY, dm, ROLES, ROLE_CODE };
})(typeof window!=='undefined'? window : globalThis);
