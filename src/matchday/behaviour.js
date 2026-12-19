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
  const ROLES = ['shape','carrier','receiver','support','press','cover','line','zone','keeper','set','setPiece','off','ref','jockey','recover','runner','shield','contain'];   // (shield: Stage Q, Q-b1, the man on the ball holding it off a challenger; contain: its second iteration, the man on him)   // (jockey, recover: stage C1)
  const ROLE_CODE = {}; ROLES.forEach((r,i)=>{ ROLE_CODE[r] = i; });

  // ctx: see scene.js. pos: current positions [{x,y}]. mem: planner memory across ticks.
  // out: reusable records [{x,y,band,role}] plus out.ref; returns out.
  function plan(ctx, t, pos, mem, out){
    const { players, H, A } = ctx;
    const n = players.length;
    const ball = ctx.ballAt(t);
    const next = ball.to;                                  // next ball keyframe
    // (Stage Q, Q-b1: once the ball has gone out, both sides play to the restart it gives from the moment it goes, not from
    // the moment the taker picks it up: nobody waits for the throw to be collected to know whose it is)
    const P = (ctx.qb1 && ball.from && ball.from.out && ball.to && ball.to.team)? ball.to.team : (ball.team || mem.lastTeam || H); const D = P===H? A : H;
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
      const slot = Math.floor(t/7), ph = t - slot*7; if (mem.runSlot!==slot){ mem.runSlot = slot; mem.runH = MD.hashString(ctx.p.matchId + ':run:' + slot) % 100; } const h = mem.runH;   // (Stage Q, Q-c2: the slot's number, worked out once a slot, not at every tick)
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
      let tx, ty, band = BAND.JOG, role = 'shape'; o.tight = false; if (ctx.qb1) o.face = undefined;
      if (ctx.downAt && ctx.downAt(pl.id, t) && !ctx.offAtIdx(i, t)){ tx = pos[i].x; ty = pos[i].y; band = BAND.STILL; role = 'set'; }   // stage B2: a goalkeeper down after a dive gets up where he is
      else if (ctx.offAtIdx(i, t)){ const spot = ctx.offSpot(pl.id); tx = spot.x; ty = spot.y; band = (ctx.walkOff && ctx.walkOff(pl.id) && dm(pos[i].x, pos[i].y, tx, ty) < 20)? BAND.WALK : BAND.JOG; role = 'off';   // (Stage S, S-d: a man taken off walks the last of the way)
        // (Stage Q, Q-b4: a man taken off is now seen leaving, so he leaves at the pace that has him at the bench before play goes
        // on: a walk when he is near it, a jog or a run from the far side; one going off hurt never faster than a quick jog
        // (4.4 m/s: at a jog's 3.6 a hurt man on the far touchline was still a few metres short when play went on, measured))
        const lv = ctx.leaveBy? ctx.leaveBy(pl.id) : null; if (lv){ const top = lv.hurt? 4.4 : BAND.RUN, d = dm(pos[i].x, pos[i].y, tx, ty); band = d < 0.5? BAND.WALK : t < lv.by? Math.min(top, Math.max(BAND.WALK, 1.1*d/Math.max(0.5, lv.by - t))) : top; } }
      else if (win && win.targets[pl.id]){ const tg = win.targets[pl.id]; tx = tg.x; ty = tg.y; band = win.band && win.band[pl.id]? win.band[pl.id] : BAND.RUN; role = 'setPiece'; o.tight = !!(win.tight && win.tight[pl.id]);
        // (Stage Q, Q-b2, Q19: a man with a time to be there by makes his way at the pace that has him there then, from a walk, and
        // never faster than the window lets him: the man walking over to take a free kick that is waiting for him)
        if (win.by && win.by[pl.id]!==undefined){ const need = dm(pos[i].x, pos[i].y, tx, ty)/Math.max(0.4, win.by[pl.id] - t); band = Math.min(band, Math.max(BAND.WALK*0.8, need*1.12)); } }   // tight: a man in a wall, who stands shoulder to shoulder with the next (stage B2)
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
        if (launching && k1.sox!==undefined && (k1.t - t < (runIn? 1.5 : 1.0) || still || brake)){ tx = k1.x + k1.sox; ty = k1.y + k1.soy; if (still || ctx.c2) band = (ctx.c2d && dm(pos[i].x, pos[i].y, tx, ty) > 10)? BAND.SPRINT : BAND.RUN; }
        const whistle = ctx.qb1 && ((ctx.cutTimes && ctx.cutTimes.find(c => c > t && (!k1 || c <= k1.t))) || (!k1 && ctx.end > t? ctx.end : 0));   // he has it as the half (or the match) ends
        if (ctx.qb1 && ball.from && (whistle || (k1 && k1.kind!=='restart'))){   // (Stage Q, Q-b1: hold())
          const spot = whistle? { x: ball.from.x, y: ball.from.y, idx: ball.from.idx, t: whistle + HOLD_END, free: true } : k1;
          const robbed = !!(k1 && k1.kind==='launch' && k1.carrier && k1.carrier!==pl.id && k1.team && k1.team!==pl.teamId);   // (second iteration: or in a man of the other side playing it away from him there)
          // (second iteration: when the hold ends in the ball being taken off him, by a tackle, a block or a man of the other side playing it,
          // he has no kick of his own to set himself for: he goes on with it until HOLD_LOST before it is taken, instead of standing waiting)
          const lost = !whistle && !!k1 && k1.carrier!==pl.id && (!!k1.tackle || !!k1.block || robbed), tail = lost? HOLD_LOST : HOLD_END;
          if (spot.t - t > tail && (whistle || (k1 && ((dm(ball.from.x, ball.from.y, k1.x, k1.y) < HOLD_NEAR && ((launching && k1.carrier===pl.id) || robbed || (k1.carrier!==pl.id && (k1.tackle || k1.block)) || (k1.kind==='hold' && k1.carrier===pl.id))) || (k1.kind==='hold' && !k1.carrier && dm(ball.from.x, ball.from.y, k1.x, k1.y) < 2*HOLD_NEAR))))){   // (or in a foul on him there; or in play stopped with the ball still his)   // (the hold ends in his pass from the same spot, or in his losing it there to a challenge)
            const ct = ball.from.controlT || ball.from.t; if (t - ct > HOLD_START){ const h = hold(ctx, t, pos, i, pl, spot, ct, s1, s2, mem, launching && k1.carrier===pl.id, tail); if (h){ tx = h.x; ty = h.y; band = h.band; role = h.role; o.face = h.face; } } } }   // (stage C2d: still well short of a ball he has to get to, he goes flat out until he is near it)   // (stage C2a: he comes on to it at a run, not flat out, so that he is set as he strikes it rather than carried past it)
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
          // (Stage Q, Q-b4, V12 / Q9: until the pass that is for him is played he comes no nearer the goal line than the offside
          // line; he times his run. held: how far up the pitch he may be for now, and the moment the ball is played)
          const held = ctx.qb4? onsideHold(ctx, t, i, pl, take, spot, pos, players, n, ball) : null, hx = held? held.x : spot.x, hy = held? held.y : spot.y;
          // (held: he is restrained, never hurried. Short of his waiting place he comes on at the pace that would have had him at
          // the ball on time, as he always did, and stops there if he reaches it before the ball is played; beyond it, he is
          // back at it by then)
          const d = dm(pos[i].x, pos[i].y, hx, hy); const need = (held && !held.back)? dm(pos[i].x, pos[i].y, spot.x, spot.y)/Math.max(0.2, take.t - t) : d/Math.max(0.2, (held? held.by : take.t) - t);
          tx = hx; ty = hy; band = clamp(need*1.15, BAND.WALK, BAND.SPRINT); role = 'receiver';
          if (need < BAND.WALK*0.6 && take.t - t > 3){ shapeFor(i); tx = (sx+hx)/2; ty = (sy+hy)/2; band = BAND.WALK; if (held) tx = held.dir===1? Math.min(tx, held.x) : Math.max(tx, held.x); }   // no hurry yet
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
    // (an offside's own scene keeps the paces it was given, the line having to step up in time; and a celebration its choreography.
    // In the eight seconds that build up to an offside, the side that will catch him and the man caught keep theirs as well, so
    // that he is beyond their line by the margin the scene asks; everyone else moves as naturally as at any other time)
    const lead = ctx.qb1? offsideAt(ctx, t) : null;
    if (ctx.qb1 && !(win && (win.off || win.kind==='celebration')) && lead!==true) natural(ctx, t, pos, out, ball, win, players, n, roleOf, P, mem, lead);
    out.press = press; out.cover = cover; out.possession = P; out.ball = ball;
    return out;
  }

  // Stage Q, Q-b1 (John, 12 December 2026): men off the ball move at the pace the football asks of them. Nobody jogs a
  // couple of metres to a place: the pace rises with the distance, from a walk, and each man's own pace differs a little,
  // so that a side does not move as one at exactly the same speed. While the ball is dead a man heading for his place goes
  // at the pace that gets him there by the restart (a walk when there is time, faster only when there is not), and once
  // there he stops (the viewer turns him to the ball). The restart itself is never moved, and nobody with a part in it (a
  // set piece's own men, the taker, the man it goes to, a man coming off) is touched.
  // Stage Q, Q-b1 (John, 12 December 2026: the man on the ball behaving as the football asks): a man the record has holding
  // the ball where he took it, until he plays it from the same spot, does what a footballer does with that time, by the
  // circumstances. The last HOLD_END of the hold is the game's own (he sets himself on the spot he strikes from), so the pass,
  // its moment and its spot are exactly as before. The ball at his feet goes where he goes (scene.js displayedBall).
  // The second iteration (John, 12 December 2026, having played the checkpoint: "a player appeared to become stuck in a repeating
  // loop whilst shielding the ball ... I'd like prolonged possession to develop naturally, with the player potentially shielding,
  // turning, adjusting his position, taking a controlled touch or looking for a passing opportunity"): the first version chose
  // again every 1.6 s from the same circumstances, with a choice that hardly varied from one spell to the next, so a man with a
  // challenger near him shielded, with one unchanging shuffle, for spell after spell. Now a hold is a run of different things, each
  // chosen as the last one ends from where he, the ball and the nearest challenger then are, and from what he has just done:
  //   shield   his back to the challenger, the ball on his far side, one slow step across to keep between them. Once, briefly
  //            (twice in a very long hold, never twice running), and it always ends in his turning out of it
  //   roll     turning away from the challenger with the ball, a couple of metres to a new place
  //   touch    a controlled touch into space
  //   look     over the ball with his head up, turned to one of his options (a different one each time), opening his body
  //            with one step. Under a second: a pause to pick his pass, never a wait
  //   back     taking it back to where the record has him play it from, in time to set himself
  // No two the same running; he never goes further from the spot than he can come back from at a walk in the time he has.
  const HOLD_START = 0.5, HOLD_END = 1.1, HOLD_LOST = 0.3, HOLD_NEAR = 2.5, HOLD_FAR = 2.4;   // (a hold: he plays it, or loses it, within HOLD_NEAR metres of where he took it; meanwhile he takes it no further than HOLD_FAR from there)
  const TOUCH_M = 0.7, LOOK_PACE = 0.45, SHIELD_PACE = 0.3, PRESSED = 2.8;   // (TOUCH_M: as close to the spot as he need be when the game's own last second begins; PRESSED: a challenger this near is on him)
  function hold(ctx, t, pos, i, pl, k1, ct, s1, s2, mem, own, tail){
    const n = ctx.players.length, me = pos[i], end = k1.t - (tail || HOLD_END), left = end - t;
    const key = k1.idx + ':' + pl.id + (k1.free? ':w' : ''); let H = mem.hold; if (!H || H.key!==key) H = mem.hold = { key, n: 0, shields: 0, looks: 0, last: '', beat: null, total: end - (ct + HOLD_START), t: undefined, i: undefined, ang: undefined };   // (Stage Q, Q-c2: t, i and ang declared, undefined, so a hold keeps one shape)
    H.t = t; H.i = i;
    let opp = -1, dO = 1e9; for (let j=0;j<n;j++){ const q = ctx.players[j]; if (q.teamId===pl.teamId || q.role==='GK' || (ctx.offAtIdx && ctx.offAtIdx(j, t))) continue; const d = dm(pos[j].x, pos[j].y, me.x, me.y); if (d < dO){ dO = d; opp = j; } }
    let ux = 1, uy = 0; if (opp >= 0){ const dx = (pos[opp].x - me.x)*PX, dy = (pos[opp].y - me.y)*PY, d = Math.hypot(dx, dy) || 1; ux = dx/d; uy = dy/d; }
    const awayAng = Math.atan2(-uy, -ux);
    // where he plays it from (standing so that his foot meets the ball there, when it is his own pass or shot)
    const sx = k1.x + (own && k1.sox!==undefined? k1.sox : 0), sy = k1.y + (own && k1.soy!==undefined? k1.soy : 0);
    const toSpot = (x, y) => k1.free? 0 : dm(x, y, sx, sy), back = d => d <= TOUCH_M? 0 : (d - 0.4)/BAND.WALK + 0.35;   // (the time he needs to take it back within reach of the spot; none when the whistle ends it: there is nowhere he must be)
    const nk = ctx.keys[k1.idx + 1]; const ri = nk && nk.carrier && nk.carrier!==pl.id && ctx.index[nk.carrier]!==undefined && ctx.players[ctx.index[nk.carrier]].teamId===pl.teamId? ctx.index[nk.carrier] : undefined;
    const opts = [ri, s1 >= 0? s1 : undefined, s2 >= 0? s2 : undefined].filter(j => j!==undefined && j!==i);
    const angTo = j => Math.atan2((pos[j].y - me.y)*PY, (pos[j].x - me.x)*PX);
    if (!H.beat || t >= H.beat.until - 1e-6){
      const rnd = k => (MD.hashString(k + H.n + ':hold:' + k1.idx + ':' + ctx.p.matchId) % 1000)/1000; const r = rnd('a'), r2 = rnd('b'), r3 = rnd('c'); H.n++;
      const place = (ang, m) => ({ x: clamp(me.x + Math.cos(ang)*m/PX, 0.012, 0.988), y: clamp(me.y + Math.sin(ang)*m/PY, 0.018, 0.982) });
      const fits = (p, dur) => { const d = toSpot(p.x, p.y); return d <= HOLD_FAR && left - dur >= back(d) + 0.2; };
      const dSpot = toSpot(me.x, me.y), pressed = opp >= 0 && dO < PRESSED, spare = left - back(dSpot);
      const goBack = () => ({ kind: 'back', until: end + 9, x: sx, y: sy, band: BAND.WALK, role: 'carrier' });
      const look = () => { const dur = Math.max(0.3, Math.min(0.6 + 0.35*r2, spare - 0.1)), j = opts.length? opts[H.looks++ % opts.length] : undefined, fa = j!==undefined? angTo(j) : awayAng, side = r3 < 0.5? 1 : -1;
        const p = { x: clamp(me.x - Math.sin(fa)*0.22*side/PX, 0.012, 0.988), y: clamp(me.y + Math.cos(fa)*0.22*side/PY, 0.018, 0.982) };
        return { kind: 'look', until: t + dur, x: p.x, y: p.y, band: LOOK_PACE, role: 'carrier', look: j, face: fa }; };
      // a move with the ball: the first of the ways tried that he can still come back from in time
      const move = (kind, angs, m, pace, settle) => { for (const a of angs) for (const mm of [m, m*0.7]){ const p = place(a, mm), d = dm(me.x, me.y, p.x, p.y), dur = d/pace + settle; if (d > 0.5 && fits(p, dur)) return { kind, until: t + dur, x: p.x, y: p.y, band: pace, role: 'carrier', face: Math.atan2((p.y - me.y)*PY, (p.x - me.x)*PX) }; } return null; };
      const spotAng = Math.atan2((sy - me.y)*PY, (sx - me.x)*PX), fwd = ctx.dirAt(pl.teamId, t)===1? 0 : Math.PI;
      let b = null;
      if (spare <= 0.3 || left < 0.45) b = dSpot > TOUCH_M? goBack() : look();
      else if (H.last==='shield'){ const sgn = r3 < 0.5? 1 : -1, turnBy = 1.15 + 0.7*r2;   // out of the shield: away from him, to one side or the other
        b = move('roll', [awayAng + sgn*turnBy, awayAng - sgn*turnBy, spotAng], 1.3 + 0.7*r, BAND.WALK*1.25, 0.3); }
      else if (pressed && H.last!=='roll' && H.shields < (H.total >= 7? 2 : 1) && spare >= 0.6 && r < (H.n===1? 0.7 : 0.5)){ const dur = Math.min(1.1 + 0.6*r2, spare - 0.15), side = r3 < 0.5? 1 : -1;   // (with little time left and a man on him, a short one: he gets his body in the way)
        const p = { x: clamp(me.x + (ux*0.12 - uy*0.5*side)/PX, 0.012, 0.988), y: clamp(me.y + (uy*0.12 + ux*0.5*side)/PY, 0.018, 0.982) };
        b = { kind: 'shield', until: t + dur, x: p.x, y: p.y, band: Math.max(SHIELD_PACE, 0.55/dur), role: 'shield', away: true }; H.shields++; }   // (the step takes the whole of it: he is never a statue with a man on his back)
      else if (pressed && H.last!=='roll'){ const sgn = r3 < 0.5? 1 : -1, turnBy = 0.9 + 0.8*r2; b = move('roll', [awayAng + sgn*turnBy, awayAng - sgn*turnBy, spotAng], 1.2 + 0.7*r, BAND.WALK*1.25, 0.3); }
      else if (H.last!=='look' && opts.length && r < (pressed? 0.3 : 0.45)) b = look();
      else if (H.ang!==undefined){ const sgn = r3 < 0.5? 1 : -1, turnBy = 1.4 + 0.9*r2;   // (a touch after an earlier one turns off it, to one side or the other: he works the ball round, he does not go up and down one line)
        b = move('touch', [H.ang + sgn*turnBy, H.ang - sgn*turnBy, spotAng], 0.8 + 0.7*r, BAND.WALK, 0.25 + 0.2*r3); }
      else { const base = (opp >= 0 && dO < 8)? awayAng : fwd, off = (r2 - 0.5)*2.4; b = move('touch', [base + off, base - off, spotAng], 0.8 + 0.7*r, BAND.WALK, 0.25 + 0.2*r3); }
      if (!b) b = (H.last!=='look' || dSpot <= TOUCH_M)? look() : goBack();
      H.beat = b; H.last = b.kind; if (b.kind==='roll' || b.kind==='touch') H.ang = b.face; }
    const b = H.beat; let face = b.face, band = b.band;
    const lookFace = () => opts.length? angTo(b.look!==undefined? b.look : opts[0]) : awayAng;
    if (b.away) face = awayAng;                          // (shielding: his back kept to the man, wherever the man goes)
    else if (b.kind==='look') face = lookFace();
    else { const d = dm(me.x, me.y, b.x, b.y);
      if (b.kind==='back'){ band = clamp(d/Math.max(0.25, left - 0.15), 0.5, BAND.WALK*1.3); face = d > 0.35? Math.atan2((b.y - me.y)*PY, (b.x - me.x)*PX) : lookFace(); }
      else if (d < 0.25) face = lookFace(); }          // (arrived with it: his head comes up)
    return { x: b.x, y: b.y, band, role: b.role, face };
  }

  // (an offside's scene and the eight seconds that build up to it, whichever window the moment answers to: its line and its man keep
  // exactly the paces and places they were given, so the man is beyond the line by the margin the scene asks)
  // (true: in the scene itself, or building up to one whose line is not known here; otherwise, building up to one, its own
  // description: the side whose line it is, the man it catches, the back men who stand on the line)
  // Stage Q, Q-b4 (V12 / Q9; John, 11 December 2026: "Distinguish between the player's position when the ball is played and
  // when he receives it"). Measured before this (tools/qb4-offside-positions.js): the man a pass is for walks to where it
  // will reach him well before it is played, and in the highlights one match in two or three showed a pass played to a man
  // standing a metre or more beyond the second-last opponent, with nothing given. Only his position as the ball is played
  // is an offence, so the correction is in his timing and nowhere else: while a pass by a man of his own side that is for
  // him has not yet been played, he comes no nearer the goal line than the offside line (the second-last opponent, the ball
  // or halfway, whichever is nearest the goal), less a stride; the moment it is played he runs on to it. Where the ball is to
  // reach him further beyond the line than he can run while it flies, he is let that much nearer, so that he still meets it:
  // the contact comes first (a first version that trusted him to run 5.5 m/s from a standing start put one scorer in 19,751
  // kicks 0.75 m from his shot, outside the 0.6 m tolerance, which is not moved), and those are counted by the measure. The record, the pass, where it reaches him and when
  // are untouched. Not for a throw-in, a goal kick or a corner (no offence is possible), nor in the build-up to an offside
  // the record gives, whose man must be caught. Returns null when he need not be held.
  // MARGIN: how far inside the line he waits (m). SETTLE: he is at his waiting place this long before the ball is played, so
  // that he is standing as it is, not still arriving. SLACK: metres in hand on what he can cover while the ball is in the air.
  // UP, DOWN, VE, VM: the planner's own reckoning of what a man can cover in a given time and still arrive under control
  // (trajectories.js, reachIn: 5 m/s each second speeding up, braking at nine tenths of the limit, arriving at 2 m/s),
  // with a run's pace at the top, not a sprint's.
  const ONSIDE = { MARGIN: 0.6, SETTLE: 0.3, SLACK: 0.8, UP: 5.0, DOWN: 5.85, VE: 2.0, VM: 7.0 };
  function onsideReach(T){ if (T <= 0) return 0; const { UP, DOWN, VE, VM } = ONSIDE;
    const t1 = (VE + DOWN*T)/(UP + DOWN); if (t1 >= T) return 0.5*UP*T*T;                 // too short a time to need to brake
    if (UP*t1 > VM){ const ta = VM/UP, tb = (VM - VE)/DOWN, tc = T - ta - tb; if (tc >= 0) return 0.5*UP*ta*ta + VM*tc + (VM + VE)/2*tb; }
    return 0.5*UP*t1*t1 + (UP*t1 + VE)/2*(T - t1); }
  function onsideHold(ctx, t, i, pl, take, spot, pos, players, n, ball){
    // (the pass that is for him: the key before the one at which he takes the ball; or, when he strikes it first time, the one
    // before that, the ball's arrival there being nobody's)
    let lk = ctx.keys[take.idx - 1]; if (lk && lk.kind!=='launch' && !lk.carrier && take.kind==='launch' && take.t - lk.t < 0.6) lk = ctx.keys[lk.idx - 1];
    if (!lk || lk.kind!=='launch' || lk.team!==pl.teamId || !lk.carrier || lk.carrier===pl.id || lk.t <= t || lk.technique==='throw' || lk.shot) return null;
    // (no offence is possible straight from a goal kick, a corner or a throw-in: the ball played by the man who has just been given one)
    const free = ctx.qb4Free || (ctx.qb4Free = (() => { const m = {}, EV = MD.EVENT, ev = ctx.events; for (let k = 1; k < ev.length; k++){ const q = ev[k - 1]; if ((q.type===EV.GOAL_KICK || q.type===EV.CORNER || q.type===EV.THROW_IN) && ev[k].playerId===q.playerId && ev[k].teamId===q.teamId) m[ev[k].id] = true; } return m; })());
    if (free[lk.eventId]) return null;
    const lead = offsideAt(ctx, t); if (lead===true || (lead && lead.att===pl.id)) return null;   // (an offside the record gives: its own scene, and in the build-up the man it catches)
    const dir = ctx.dirAt(pl.teamId, t), ax = x => dir===1? x : 1 - x, spotAx = ax(spot.x), pAx = ax(pos[i].x);
    let a = -1, b = -1; for (let j = 0; j < n; j++){ if (players[j].teamId===pl.teamId || ctx.offAtIdx(j, t)) continue; const v = ax(pos[j].x); if (v > a){ b = a; a = v; } else if (v > b) b = v; }
    const line = Math.max(b, ax(ball.x), 0.5) - ONSIDE.MARGIN/PX; if (spotAx <= line) return null;
    // where he waits: where his way to the ball crosses the line; or, already beyond it, back on it, working across towards where the ball will come
    let hAx = line, hy = pAx < line - 1e-6? pos[i].y + (spot.y - pos[i].y)*(line - pAx)/(spotAx - pAx) : pos[i].y + (spot.y - pos[i].y)*0.5;
    // and no further from the ball's landing than he can run while it is on its way: the contact comes first
    const reach = Math.max(0, onsideReach(take.t - lk.t) - ONSIDE.SLACK), D = Math.hypot((spotAx - hAx)*PX, (spot.y - hy)*PY);
    if (D > reach){ const k = D > 1e-6? reach/D : 0; hAx = spotAx - (spotAx - hAx)*k; hy = spot.y - (spot.y - hy)*k; }
    return { x: dir===1? hAx : 1 - hAx, y: hy, by: lk.t - ONSIDE.SETTLE, dir, back: pAx > hAx + 0.2/PX };
  }
  function offsideAt(ctx, t){ const L = ctx.qb1Off || (ctx.qb1Off = (ctx.windows || []).filter(w => w.kind==='offside'));
    let lead = null; for (const w of L){ if (t < w.from - 8 || t > w.to) continue; if (t >= w.from) return true; const o = w.off || (L.find(x => x.incId===w.incId && x.off) || {}).off; if (!o) return true; lead = lead || o; }
    return lead; }
  const FREE = { shape: 1, line: 1, zone: 1, support: 1, cover: 1, press: 1, drift: 1 };
  const ARRIVED = 1.5;      // metres: in a stoppage, a man this close to his place is there
  const PACED = { corner: 1, freekick: 1, throw: 1 }, SETUP = { award: 1, gather: 1, place: 1, wait: 1, fetch: 1, carry: 1, back: 1 }, SET_EARLY = { freekick: 1.1, corner: 0.3, throw: 0.3 }, WALL_EARLY = 2.0;   // (a free kick's men are in their places a second before the kick, a wall two seconds before; at a corner or a throw they arrive as it is taken)
  const FAR = 20;          // metres from the ball beyond which a man has no part in a restart
  const DUTY = 5.0;         // m/s: the most a man of the defending side hurrying back to defend a set piece near his goal is given
  function natural(ctx, t, pos, out, ball, win, players, n, roleOf, P, mem, lead){
    const kept = pl => !!lead && (pl.teamId===lead.def || pl.id===lead.att);   // (building up to an offside: its line's side and the man it catches are left exactly as they were)
    const halt = !!(ctx.haltAt && ctx.haltAt(t));
    // stopped: the ball dead, placed, held for a throw or a change, or play waiting for a restart (a free kick being set up)
    const stopped = ball.state==='dead' || !!ball.placed || halt || !!(ball.from && ball.from.throwCollect) || !!(ball.to && ball.to.kind==='restart') || !!(ball.from && ball.from.kind==='hold' && !ball.from.carrier) || !!(ball.from && ball.from.kind==='restart' && !ball.from.throwin && ball.to && ball.to.kind==='launch');   // (the last two: the whistle has gone for a foul; a free kick given and waiting to be taken)
    let left = 3, restart = null;   // the restart: the ball played again (a throw's release; for the rest the kick itself)
    if (stopped){ let k = ball.to; while (k && !(k.kind==='launch' || (k.kind==='restart' && k.throwin)) && ctx.keys[k.idx + 1]) k = ctx.keys[k.idx + 1]; if (k && (k.kind==='launch' || k.kind==='restart')){ restart = k; left = Math.max(0.6, k.t - t - 0.5); } }
    const pace = ctx.qb1Pace || (ctx.qb1Pace = {});
    for (let i=0;i<n;i++){ const pl = players[i], o = out[i];
      const set = o.role==='setPiece' && !!win && PACED[win.kind] && !(win.phase && !SETUP[win.phase]), wall = set && !!(win.tight && win.tight[pl.id]);   // (a set piece's men while it is being set up; never a wall, a celebration, an offside's line, the kick itself)
      if (!(FREE[o.role] || ((set || o.role==='runner') && stopped)) || roleOf(i)==='GK' || (restart && restart.carrier===pl.id) || (!set && win && win.targets && win.targets[pl.id]) || kept(pl)) continue;
      const v = pace[pl.id] || (pace[pl.id] = 0.88 + 0.24*(MD.hashString(ctx.p.matchId + ':pace:' + pl.id) % 100)/100);
      const d = dm(pos[i].x, pos[i].y, o.x, o.y);
      if (stopped){ if (o.band===BAND.STILL) continue;
        if (d < ARRIVED && !set){ o.x = pos[i].x; o.y = pos[i].y; o.band = BAND.STILL; continue; }
        // the pace that has him there by the restart, from a walk; never more than a jog (he carries on after it, if need be)
        // unless he is defending a set piece near his own goal; and never faster than the move asked of him
        const need = d/(set? Math.max(0.6, left - (wall? WALL_EARLY : (SET_EARLY[win.kind] || 0))) : left), dir = ctx.dirAt(pl.teamId, t), own = dir===1? o.x : 1 - o.x;
        const duty = pl.teamId!==P && own < 0.3;
        const far = !set && dm(pos[i].x, pos[i].y, ball.x, ball.y) >= FAR;   // well away from the ball, he has no part in the restart: he walks to his place (a set piece's own men, a box filling for a long throw, go at the pace that has them there)
        const cap = (set && win.kind==='throw')? (o.band || BAND.JOG) : Math.min(o.band || BAND.JOG, duty? DUTY : far? BAND.WALK*1.3*v : BAND.JOG*v);   // (the box filling for a long throw may go as fast as it asks, when it needs to: the throw comes quickly)
        o.band = Math.min(cap, Math.max(BAND.WALK*0.8*v, need*1.3)); }
      else if (o.band===BAND.JOG && o.role!=='press' && o.role!=='drift') o.band = v*clamp(0.6*d, BAND.WALK, BAND.JOG);
    }
    if (!stopped) around(ctx, t, pos, out, ball, players, n, roleOf, P, pace, mem, lead, kept);
  }
  // Stage Q, Q-b1 (John, 12 December 2026: "a collective interaction between players"): while a man holds the ball, the play
  // around him goes on. The nearest of his team-mates (SHOW of them) keep making themselves available, checking a couple of
  // metres across the pitch (across only, so nobody strays offside); the man of the other side nearest each of them
  // goes with him, goal-side; and the man closing the ball down keeps with the man on it as he moves it. Nobody with a part in
  // what comes next (the man the pass is for, a runner, a set piece) is touched.
  // The second iteration (John, 12 December 2026: "Nearby teammates and opponents should also react appropriately"): a team-mate
  // showing for it no longer swings across and back to one rhythm: each check is to a new place, of its own size, and held for
  // its own time before the next. And the man closing the ball down no longer stands off the spot while the man on it moves it
  // about: he jockeys him (side-on, facing him, at the two metres he always kept), goes with the ball when it is moved, works
  // round towards his own goal's side of it, and gets tight to his back when it is shielded from him.
  const SHOW = 3, SHOW_M = 2.0, SHOW_MIN = 1.6, SHOW_MORE = 2.6, MARK_M = 1.8, SLOW = 1.5, CONTAIN = 2.1, TIGHT = 1.5, ON_HIM = 4.0;
  function around(ctx, t, pos, out, ball, players, n, roleOf, P, pace, mem, lead, kept){
    const k0 = ball.from, k1 = ball.to;
    const ci = ball.carrier? ctx.index[ball.carrier] : undefined; if (ci===undefined) return; const cp = pos[ci];
    const H = mem.hold && mem.hold.t===t && mem.hold.i===ci? mem.hold : null;   // (the hold he is in, if this tick's plan gave him one)
    if (ball.state!=='controlled' || !k0 || (!k1 && !H) || ball.placed) return;   // (a man holding it as the half ends has no next moment in the record: his hold stands for it)
    const ct = k0.controlT || k0.t; if (t - ct < HOLD_START || (k1 && k1.t - t < 0.6)) return;
    if ((cp.v || 0) > SLOW && !H) return;   // (a man running with it takes the play with him; this is for a man on the ball at a walk or standing)
    const D = players[ci].teamId===P? null : P;   // (the side on the ball is the carrier's)
    const mine = players[ci].teamId; const takeId = k1 && k1.kind==='launch' && ctx.keys[k1.idx + 1]? ctx.keys[k1.idx + 1].carrier : null;
    const cand = []; for (let j=0;j<n;j++){ if (j===ci || players[j].teamId!==mine || roleOf(j)==='GK' || players[j].id===takeId || kept(players[j])) continue; const r = out[j].role; if (r!=='support' && r!=='shape') continue; cand.push([dm(pos[j].x, pos[j].y, cp.x, cp.y), j]); }
    cand.sort((a, b) => a[0] - b[0]); const used = {};
    const skey = k0.idx + ':' + ball.carrier; const S = mem.show && mem.show.key===skey? mem.show : (mem.show = { key: skey, by: {} });
    for (const [, j] of cand.slice(0, SHOW)){ const o = out[j], pl = players[j], v = pace[pl.id] || 1;
      let m = S.by[pl.id]; if (!m || t >= m.until){ const k = m? m.n + 1 : 0, r = (MD.hashString(k + ':show:' + pl.id + ':' + k0.idx + ':' + ctx.p.matchId) % 1000)/1000, r2 = (MD.hashString(k + ':wait:' + pl.id + ':' + k0.idx + ':' + ctx.p.matchId) % 1000)/1000;
        m = S.by[pl.id] = { n: k, off: (m? (m.off > 0? -1 : 1) : (r2 < 0.5? 1 : -1))*SHOW_M*(0.45 + 0.55*r), until: t + SHOW_MIN + SHOW_MORE*r2 }; }   // (each check its own size, each wait its own length)
      o.y = clamp(o.y + m.off/PY, 0.02, 0.98); o.band = BAND.JOG*v*0.85;
      // the nearest man of the other side goes with him, goal-side
      let best = -1, bd = 12; for (let q=0;q<n;q++){ if (players[q].teamId===mine || roleOf(q)==='GK' || used[q] || kept(players[q])) continue; const r = out[q].role; if (r!=='line' && r!=='zone' && r!=='cover') continue; const d = dm(pos[q].x, pos[q].y, pos[j].x, pos[j].y); if (d < bd){ bd = d; best = q; } }
      if (best >= 0){ used[best] = 1; const g = ctx.dirAt(players[best].teamId, t)===1? 0 : 1, gx = (g - pos[j].x)*PX, gy = (0.5 - pos[j].y)*PY, gd = Math.hypot(gx, gy) || 1;
        const ob = out[best]; ob.x = clamp(pos[j].x + gx/gd*MARK_M/PX, 0.01, 0.99); ob.y = clamp(o.y + gy/gd*MARK_M/PY, 0.01, 0.99); ob.band = BAND.JOG*(pace[players[best].id] || 1); } }
    // the man closing him down: within reach of him, he contains him (facing him, side-on, keeping his distance as the ball is
    // moved, steered to his place continuously rather than standing until it has gone a metre and then darting after it)
    for (let q=0;q<n;q++){ if (players[q].teamId===mine || out[q].role!=='press' || (lead && lead.backs && lead.backs[players[q].id])) continue; const o = out[q];   // (building up to an offside, a back man of its line keeps his place)
      if (!H){ if (k1 && dm(k0.x, k0.y, k1.x, k1.y) < 0.3){ o.x = clamp(o.x + (cp.x - k0.x)*0.8, 0.01, 0.99); o.y = clamp(o.y + (cp.y - k0.y)*0.8, 0.01, 0.99); } continue; }   // (not in a hold: he closes the ball down as he always did)
      const b = H.beat, moving = b.kind==='roll' || b.kind==='touch' || b.kind==='back';
      const fx = moving? b.x : cp.x, fy = moving? b.y : cp.y;   // where the ball is, or is being taken
      let dx = (pos[q].x - fx)*PX, dy = (pos[q].y - fy)*PY; const d = Math.hypot(dx, dy) || 1; if (d > 9) continue;   // (still on his way: he closes down as he always did)
      // towards his own goal's side of the ball, a little more each moment
      const g = ctx.dirAt(players[q].teamId, t)===1? 0 : 1, gx = (g - fx)*PX, gy = (0.5 - fy)*PY, gd = Math.hypot(gx, gy) || 1;
      dx = 0.8*dx/d + 0.2*gx/gd; dy = 0.8*dy/d + 0.2*gy/gd; const dd = Math.hypot(dx, dy) || 1, R = b.kind==='shield'? TIGHT : CONTAIN;
      o.x = clamp(fx + dx/dd*R/PX, 0.01, 0.99); o.y = clamp(fy + dy/dd*R/PY, 0.01, 0.99);
      if (dm(pos[q].x, pos[q].y, cp.x, cp.y) < ON_HIM){ o.role = 'contain'; o.band = BAND.JOG*0.85; o.face = Math.atan2((cp.y - pos[q].y)*PY, (cp.x - pos[q].x)*PX); } }
  }

  MD.behaviour = { plan, BAND, PX, PY, dm, ROLES, ROLE_CODE };
})(typeof window!=='undefined'? window : globalThis);
