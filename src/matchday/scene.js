// ============================================================================
//  Matchday: scene model
//  createScene(presentation) returns an object whose getSceneAt(second) gives
//  the state of the pitch at any match second: where every player, the
//  referee and the ball are, who has possession, what each player is doing
//  (action and phase), how fast they move, the phase of the match and the
//  score as it stood at that moment. It is deterministic and random-access:
//  the same second always gives the same scene whatever was sampled before.
//
//  How it is built (once, at createScene):
//    1. ball keyframes from the timeline's events (this file);
//    2. set-piece targets for corners and goal celebrations (this file);
//    3. behaviour.js decides roles and targets tick by tick, trajectories.js
//       turns them into bounded paths in metres per second, recorded for the
//       whole match;
//    4. interactions.js decides when a loose ball is really under control,
//       and the action beats (pass, shoot, receive, tackle, block, dive, set,
//       celebrate, booked) every renderer animates.
//
//  Renderers consume scenes and nothing else. Coordinates are absolute (0..1
//  across the pitch; 105 x 68 m); the home side attacks towards x = 1 in the
//  first half and the scene mirrors formations after half-time.
// ============================================================================
(function(root){
  const MD = root.Matchday; const EV = MD.EVENT; const P = MD.PERIODS; const B = MD.behaviour;

  const PHASE_LABEL = { pre:'Kick-off', firstHalf:'First half', halfTime:'Half-time', secondHalf:'Second half', fullTime:'Full time', extraTime1:'Extra time', etBreak:'Extra time break', extraTime2:'Extra time', etEnd:'End of extra time', penalties:'Penalties', final:'Full time' };
  const POSSESSION_EASE = 2.5;        // seconds for a shape to switch between attacking and defending
  const lerp = (a,b,t) => a + (b-a)*t;
  const smooth = t => t<0? 0 : t>1? 1 : t*t*(3-2*t);
  // what a renderer needs to know about an action beyond its name and phase: the ball height it meets, whether a
  // tackle or block is a slide or a goal-line clearance, what a reaction is about, whether a keeper was beaten
  const DETAIL_KEYS = ['z','slide','line','kind','beaten','firstTime','intercept','parry','variant','full','cph','slideX','slideY','tip'];   // (slideX, slideY, tip: stage C2d)   // (full, cph: the close of stage B3, the full-length dive and the phase of its contact)
  function cueDetail(c){ let d = null; for (const k of DETAIL_KEYS) if (c[k]!==undefined){ (d||(d={}))[k] = c[k]; } return d; }
  const AHEAD = 0.3;               // metres a controlled ball is shown ahead of its owner's feet
  // stage C2a: the share of a bouncing flight's time spent in the air before it lands, for a landing a share a of the way along
  // (in the air at v, then along the ground at about 0.55 v on average: a*D/(T*ua)*0.55 = (1-a)*D/(T*(1-ua)))
  const bounceUa = a => 0.55*a/(1 - 0.45*a);
  const ANIM_ALIAS = { punch:'catch', tip:'dive', smother:'dive', scramble:'getup', highfive:'celebrate', pass:'kick', shoot:'shoot', volley:'volley', header:'header', dive:'dive', catch:'catch', getup:'getup', tackle:'slide', block:'block', receive:'receive', feint:'feint', lunge:'lunge', turn:'turn', touch:'touch', chest:'chest', thigh:'thigh', throw:'throw', throwrun:'throwrun', placed:'kick', chip:'chip', glance:'glance', divehead:'divehead', bicycle:'bicycle', set:'set', celebrate:'celebrate', booked:'booked', dismay:'dismay' };
  const movementOf = s => s < (QB1_STEP()? 0.25 : 0.5)? 'idle' : s < 2.4? 'walk' : s < 4.8? 'jog' : s < 7.2? 'run' : 'sprint';
  // (Stage Q, Q-b1: a man moving slowly is drawn stepping from a quarter of a metre a second, not standing and sliding over the grass)
  const QB1_STEP = () => (MD.stageDOn? MD.stageDOn() : true) && !(MD.STYLE && MD.STYLE.qb1===false);

  function lastIndex(arr, t, get){ // last i with get(arr[i]) <= t, binary search
    let lo = 0, hi = arr.length-1, ans = -1;
    while (lo<=hi){ const mid = (lo+hi)>>1; if (get(arr[mid])<=t){ ans = mid; lo = mid+1; } else hi = mid-1; }
    return ans;
  }

  // opts (Stage Q, Q-c2, step 3), from the viewer only: { carry: true } keeps, for a first half, what the second half's build can
  // start from (scene.carry, not enumerable); { resume: c } starts the build from such a carry-over when it fits (scene.resumed)
  function createScene(p, opts){
    if (!p.events) throw new Error('createScene needs a presentation with events');
    const H = p.teams.home.id, A = p.teams.away.id;
    const other = id => id===H? A : H;
    const players = p.players; const index = {}; players.forEach((pl,i)=>{ index[pl.id] = i; });
    const byId = {}; for (const pl of players) byId[pl.id] = pl;
    const gkOf = {}; for (const pl of players) if (pl.role==='GK' && !gkOf[pl.teamId]) gkOf[pl.teamId] = pl.id;
    const teamOf = id => players.filter(x=>x.teamId===id);
    const dirAt = (teamId, t) => (teamId===H? MD.homeDirAt(p, t) : -MD.homeDirAt(p, t));
    const toAbs = (teamId, t, ax, y) => ({ x: dirAt(teamId, t)===1? ax : 1-ax, y });
    // the end of the players' movement: the final whistle, or after a shoot-out (stage B4) the end of the shoot-out
    const soLast = p.events.some(e => e.type===EV.SHOOTOUT_KICK)? p.events[p.events.length-1].matchSecond + 2 : 0;
    const end = (p.subs && p.subs.range && !(MD.STYLE && MD.STYLE.subs===false))? p.subs.range[1] : Math.max(p.official.extra? P.extraTime.end : P.regulation.end, soLast);   // (Stage S, S-d: the first half watched at half-time ends there)

    // ---- dismissals: who is off from when, and the formation of the ten that remain ----
    const offs = p.events.filter(e=>e.type===EV.SENT_OFF && e.playerId);
    const offTime = {}; for (const o of offs) offTime[o.playerId] = o.matchSecond;
    // ---- Stage S, S-d: a match with the substitution rules on: men coming on and going off ----
    // A substitute waits by his side's bench (by the halfway line, in front of the main stand) until he comes on; a man taken off,
    // or helped off injured, walks to it. A change at half-time is simply there when the teams come out, as on television.
    const SUBS = (p.subs && !(MD.STYLE && MD.STYLE.subs===false))? p.subs : null;
    const onTime = {}, outTime = {}, injuries = [];
    if (SUBS){
      if (!SUBS.range) for (const c of SUBS.changes) if (c.why==='half-time'){ outTime[c.offId] = P.regulation.half; onTime[c.onId] = P.regulation.half; }
      for (const e of p.events){ if (e.type===EV.SUBSTITUTION && e.why!=='half-time'){ outTime[e.playerId] = e.matchSecond; onTime[e.onId] = e.matchSecond + 2; }
        else if (e.type===EV.INJURY){ injuries.push(e); if (e.leaves) outTime[e.playerId] = e.until - 8; } }
      for (const pl of players){ const sp = SUBS.spans[pl.id]; if (sp && sp[0] > 0 && onTime[pl.id]===undefined) onTime[pl.id] = Infinity; } }   // (one who never came on in this picture)
    const subOff = (id, t) => (outTime[id]!==undefined && t >= outTime[id]) || (onTime[id]!==undefined && t < onTime[id]);
    // (Stage Q, Q-b4, V19: "so the player coming off and the substitute entering the pitch are clearly identifiable". Until now a man
    // taken off was simply no longer drawn from the moment of the change, and the substitute was first drawn two seconds later.
    // With Q-b4 the man going off is seen making his way to the bench until he is off the pitch, and the substitute is seen
    // waiting at the touchline for two and a half seconds before he comes on. Both are off the pitch all the while, as far as
    // the football is concerned: only the drawing changes, and the pace the man going off leaves at, which is now the pace
    // that has him off a second before the stoppage for the change ends (behaviour.js). Not at half-time, when a change is
    // simply there as the teams come out)
    const QB4SUBS = !!(SUBS && MD.stageQb4On && MD.stageQb4On()), leaveWin = {}, waitWin = {};
    if (QB4SUBS){ const stops = p.events.filter(e => e.type===EV.STOPPAGE && e.until!==undefined), ends = p.events.filter(e => e.type===EV.HALF_TIME || e.type===EV.FULL_TIME || e.type===EV.ET_HALF || e.type===EV.ET_END || e.type===EV.SECOND_HALF || e.type===EV.ET_START || e.type===EV.PENALTIES).map(e => e.matchSecond).sort((a, b) => a - b);   // (the kick-offs as well: a stoppage that runs past the end of a half leaves no whistle in the timeline, Q29)
      for (const e of p.events) if (e.type===EV.SUBSTITUTION && e.why!=='half-time'){ const own = e.until!==undefined? e.until : e.matchSecond + 12, s = stops.find(x => x.matchSecond <= e.matchSecond && x.until >= e.matchSecond), end = ends.find(x => x >= e.matchSecond);
        // (seen until he is off, and no later than a second after the whistle that ends the half he went off in; and off by then if he can be)
        leaveWin[e.playerId] = { from: e.matchSecond, by: Math.min(Math.max(own, s? s.until : own), end!==undefined? end : Infinity) - 1, to: Math.min(e.matchSecond + 45, end!==undefined? end + 1 : Infinity), hurt: e.why==='injury' }; waitWin[e.onId] = { from: e.matchSecond - 2.5, to: e.matchSecond + 2 }; } }
    const offAt = (id, t) => (offTime[id]!==undefined && t >= offTime[id]) || (SUBS!==null && subOff(id, t));
    const benchOrder = {}; if (SUBS) for (const tid of [H, A]){ let k = 0; for (const pl of players) if (pl.teamId===tid && (onTime[pl.id]!==undefined || outTime[pl.id]!==undefined)) benchOrder[pl.id] = k++; }
    const offSpot = id => (SUBS && benchOrder[id]!==undefined && offTime[id]===undefined)? { x: (byId[id].teamId===H? 0.445 : 0.555) + (byId[id].teamId===H? -1 : 1)*0.012*benchOrder[id], y: 1.045 } : ({ x: byId[id].teamId===H? 0.3 : 0.7, y: 1.04 });
    // a dismissed keeper is replaced in goal by a defender (the XI has no substitute to bring on)
    const anchorSets = [{ t: 0, anchors: MD.formationAnchors(players), roles: {} }];
    for (const o of offs){
      const remaining = players.filter(x=>!(offTime[x.id]!==undefined && offTime[x.id] <= o.matchSecond));
      const roles = Object.assign({}, anchorSets[anchorSets.length-1].roles);
      for (const teamId of [H, A]){ if (!remaining.some(x=>x.teamId===teamId && (roles[x.id]||x.role)==='GK')){ const d = remaining.find(x=>x.teamId===teamId && (roles[x.id]||x.role)==='DEF') || remaining.find(x=>x.teamId===teamId); if (d) roles[d.id] = 'GK'; } }
      const a = MD.formationAnchors(remaining.map(x=>roles[x.id]? Object.assign({}, x, { role: roles[x.id] }) : x));
      for (const pl of players) if (!a[pl.id]) a[pl.id] = anchorSets[0].anchors[pl.id];
      anchorSets.push({ t: o.matchSecond, anchors: a, roles });
    }
    if (SUBS){
      // the shape at each change of the men on the pitch, with the places the record gives them then (Stage S, S-d)
      anchorSets.length = 0;
      const slotsAt = (s, mm) => { const log = (SUBS.slots||[])[s] || []; let e = log[0]; for (const x of log) if (x[0] <= mm) e = x; return e? Object.fromEntries(e[1].map(v => [String(v[0]), v[1]])) : {}; };
      const times = new Set([0, P.regulation.half]); for (const id in onTime) if (isFinite(onTime[id])) times.add(onTime[id]); for (const id in outTime) times.add(outTime[id]); for (const o of offs) times.add(o.matchSecond);
      for (const T of Array.from(times).sort((a, b) => a - b)){
        const mm = T >= P.regulation.half && T < P.regulation.half + 1? 45 : Math.min(120, Math.floor(T/60) + 1), sl = [slotsAt(0, mm), slotsAt(1, mm)];
        const remaining = players.filter(x => !offAt(x.id, T + 0.01)), roles = {};
        for (const x of remaining){ const r = sl[x.teamId===H? 0 : 1][x.id]; if (r && r!==x.role) roles[x.id] = r; }
        for (const teamId of [H, A]){ if (!remaining.some(x => x.teamId===teamId && (roles[x.id]||x.role)==='GK')){ const d = remaining.find(x => x.teamId===teamId && (roles[x.id]||x.role)==='DEF') || remaining.find(x => x.teamId===teamId); if (d) roles[d.id] = 'GK'; } }
        const a = MD.formationAnchors(remaining.map(x => roles[x.id]? Object.assign({}, x, { role: roles[x.id] }) : x));
        const prev = anchorSets.length? anchorSets[anchorSets.length - 1].anchors : a; for (const pl of players) if (!a[pl.id]) a[pl.id] = prev[pl.id] || { x: 0.5, y: 0.5 };
        a.formations = anchorSets.length? MD.formationAnchors(remaining.map(x => roles[x.id]? Object.assign({}, x, { role: roles[x.id] }) : x)).formations : MD.formationAnchors(remaining).formations;   // (the shape as it is then: a change at half-time shows)
        anchorSets.push({ t: T, anchors: a, roles }); } }
    const setAt = t => anchorSets[Math.max(0, lastIndex(anchorSets, t, s=>s.t))];
    const anchorsAt = t => setAt(t).anchors;
    const roleAt = (i, t) => setAt(t).roles[players[i].id] || players[i].role;
    const formations = anchorSets[0].anchors.formations || {};
    const offSoFar = new Set();
    const on = x => !offSoFar.has(x.id);
    const kicker = teamId => { const f = players.find(x=>x.teamId===teamId && x.role==='FWD' && on(x)) || players.find(x=>x.teamId===teamId && x.role!=='GK' && on(x)); return f? f.id : null; };
    const anyOf = (teamId, role) => { const f = players.find(x=>x.teamId===teamId && x.role===role && on(x)) || players.find(x=>x.teamId===teamId && on(x)); return f? f.id : null; };

    // ---- ball keyframes: {t, x, y, carrier, team, kind, ...} ----
    // A launch key may carry z0 (height the ball leaves from), arc (how high the flight rises: 1 = a lofted pass,
    // 0.35 = a driven shot, 1.3 = a cross), technique and shot/parry/cross flags; an arrive key z1 (height it is
    // met at: a header, a volley, a save, the crossbar) and save/catch/out/block/post flags.
    const keys = [];
    const key = (t, pos, carrier, team, kind, extra) => { const k = { t, x: pos.x, y: pos.y, carrier: (carrier && !offSoFar.has(carrier))? carrier : null, team: team||null, kind: kind||'hold' }; if (extra) Object.assign(k, extra); keys.push(k); return k; };
    const centre = { x:0.5, y:0.5 };
    const cornerKeys = [], goalKeys = [], fkKeys = [], penKeys = [], soKeys = [], throwKeys = [], fkdKeys = [];
    const z = pt => (pt && pt.z)? pt.z : 0;
    const flight = (e, extraLaunch, extraArrive, arriveCarrier, arriveTeam, arriveKind) => {
      const d = e.duration||0;
      // (to the millionth of a second: 1976.1 - 1.2 is a hair under 1974.9 in a computer's arithmetic, and a deflection that
      // began a hair before the save it came off was put in front of it, so the save was drawn with the ball on the ground)
      key(MD.STYLE && MD.STYLE.b2===false? e.matchSecond-d : Math.round((e.matchSecond-d)*1e6)/1e6, e.from, e.playerId, e.teamId, 'launch', Object.assign({ eventId: e.id, z0: z(e.from), technique: e.technique||'kick' }, extraLaunch||{}));
      return key(e.matchSecond, e.to, arriveCarrier===undefined? null : arriveCarrier, arriveTeam||e.teamId, arriveKind||'arrive', Object.assign({ eventId: e.id, z1: z(e.to) }, extraArrive||{}));
    };
    // ---- Stage D, D-a: an offside and a goal disallowed (timeline.js, incident) ----
    // An offside: he has the ball where it reached him and pulls up as the whistle goes; he knocks it back to where the free
    // kick is taken (where he stood when the ball was played) and the other side places it there. A goal disallowed: the ball
    // goes into the net (never a GOAL: the score counts GOAL events only); the goalkeeper takes it out and brings it to the
    // spot. Neither is a shot in the record.
    const DON = MD.stageDOn? MD.stageDOn() : !(MD.STYLE && MD.STYLE.d===false);
    const QB1ON = DON && !(MD.STYLE && MD.STYLE.qb1===false), QB1_SEE = 0.6;   // Stage Q, Q-b1 (John, 12 December 2026): natural movement
    const QB2ON = !!(MD.stageQb2On && MD.stageQb2On());   // Stage Q, Q-b2 (John, 13 December 2026, 15:32)
    const QB4ON = !!(MD.stageQb4On && MD.stageQb4On());   // Stage Q, Q-b4: the camera's short cuts (the linesman's flag, a substitution on a phone)
    const incCarries = [];   // (a goal disallowed: the goalkeeper's ball in his hands, from the net to the free kick)
    const incEvents = DON? p.events.filter(e => (e.type===EV.OFFSIDE || e.type===EV.NO_GOAL) && e.recv && e.spot) : [];
    // Stage D, D-b: the appeals, consultations and confrontations (the timeline's, from the record)
    const DBON = DON && (MD.stageDbOn? MD.stageDbOn() : !(MD.STYLE && MD.STYLE.db===false));
    const DCON = DBON && MD.STYLE.dc!==false;   // Stage D, D-c (John, 10 December 2026): the camera's framing of the significant moments
    const consultsDb = DBON? p.events.filter(e => e.type===EV.CONSULT) : [];
    const dbEvents = DBON? p.events.filter(e => e.type===EV.CONSULT || e.type===EV.CONFRONTATION || e.type===EV.OFF_BALL || e.type===EV.APPEAL || e.type===EV.DECISION) : [];
    // an offence behind the referee's back: play stops at his whistle with the ball where it is (the timeline then knocks it to where
    // it happened, once the card is shown, for the free kick there)
    const offBallKeys = e => { const vt = other(e.teamId), kb = Math.round((e.fk.at - 4.2)*10)/10, back = Math.max(0.9, Math.min(2.2, Math.hypot((e.fk.spot.x - e.ballAt.x)*B.PX, (e.fk.spot.y - e.ballAt.y)*B.PY)/9));
      key(e.whistleAt + 0.3, e.ballAt, e.holderId, e.holderTeamId, 'hold', { eventId: e.id }); void vt; void kb; void back; };   // (the ball is then knocked to the spot by the timeline's own pass)
    const offsidePlace = {};   // (Stage Q, Q-b2, Q19: when each offside's free kick is placed)
    const offsideKeys = e => {
      const def = other(e.teamId), back = Math.max(0.9, Math.min(2.0, Math.hypot((e.spot.x - e.recv.x)*B.PX, (e.spot.y - e.recv.y)*B.PY)/9)), kb = Math.round((e.whistleAt + 1.4)*10)/10;
      if (e.fk) key(e.fk.at, e.fk.spot, e.fk.takerId, e.teamId, 'restart', { eventId: e.id + ':fk' });   // (the free kick it came from: placed where the foul was)
      key(e.whistleAt + 0.3, e.recv, e.playerId, e.teamId, 'hold', { eventId: e.id });
      // Stage Q, Q-b2, Q19 (John, 13 December 2026: "so that the ball is placed and the free kick taken naturally"). The ball is
      // knocked back to the spot and lies there, nobody's; the man who takes the free kick comes to it, puts it down with his hand
      // (placeFrom to placeTo) and plays it. Until Q-b2 it was passed to his feet and he stood over it for three seconds or more.
      if (QB2ON && e.takerId){ const arr = Math.round((kb + back)*10)/10, an = anchorsAt(e.whistleAt)[e.takerId], ad = dirAt(def, e.whistleAt), far = an? Math.hypot(((ad===1? an.x : 1 - an.x) - e.spot.x)*B.PX, (an.y - e.spot.y)*B.PY) : 12;
        // (he puts it down two seconds before he plays it: down to it, up, a look, and it is gone. He comes to it in time for that and
        // no sooner, so that he is not left standing over a ball he has already placed, nor beside one he has yet to)
        const placeFrom = Math.round(Math.max(arr + 0.4, Math.min(e.restartAt - 1.6, e.restartAt - 2.0))*10)/10, placeTo = placeFrom + 1.3;
        flight({ id: e.id + ':back', matchSecond: arr, from: e.recv, to: e.spot, duration: back, playerId: e.playerId, teamId: e.teamId }, { arc: 0.3 }, { loose: true }, null, def);
        key(Math.round((placeFrom + 0.7)*10)/10, e.spot, e.takerId, def, 'restart', { eventId: e.id, freekick: true, offsideFk: true });
        offsidePlace[e.id] = { arr, placeFrom, placeTo, far }; return; }
      flight({ id: e.id + ':back', matchSecond: Math.round((kb + back)*10)/10, from: e.recv, to: e.spot, duration: back, playerId: e.playerId, teamId: e.teamId }, { arc: 0.3 }, {}, e.takerId, def);
      key(Math.max(kb + back + 0.6, e.restartAt - 1.0), e.spot, e.takerId, def, 'restart', { eventId: e.id });
    };
    const noGoalKeys = e => {
      const foul = e.reason==='foul', def = other(e.teamId);
      flight(Object.assign({}, e, { matchSecond: e.intoNet }), { arc: foul? 0.2 : 0.35, shot: true }, { nogoal: e.reason, keeper: e.keeperId || null }, null, e.teamId, 'goal');
      // (the ball stays in the net, dead, through the protests; the goalkeeper takes it out in his hands, carries it to where the free
      // kick is taken and puts it down there: a ball in his hands is out of play, as a thrower's is)
      if (e.takerId){ const pick = (e.decideAt || e.whistleAt) + 4.6, down = e.restartAt - 1.4, inNet = { x: e.to.x + (e.to.x > 0.5? 0.012 : -0.012), y: e.to.y };
        incCarries.push({ id: e.takerId, from: pick - 0.5, held: pick, until: down - 0.5, down, spot: e.spot, throwin: true, inNet });
        key(down + 0.1, e.spot, e.takerId, def, 'restart', { eventId: e.id }); }
    };
    // ---- stage B2: how a direct free kick flies ----
    // The record says how it was struck (curled, up and over the wall and down, or driven), where it went and what became
    // of it; the timeline says who stands in the wall and where. From those: how high the ball rises (apex, in ball
    // heights, and how early it peaks) and how far it bends off the straight line (metres, to the left of its line when
    // positive). A kick that is not into the wall never passes through it: it goes round the end of it or over it.
    // stage B3: seconds from the foul to the taker collecting the ball where it lies: some 4 s, more when he has further to come
    // (from where his place in the side's shape puts him then, at a run)
    const penCollectOf = e => { const d = e.pen || {}, q = anchorsAt(d.foulT)[e.playerId], f = e.foulAt; const far = (q && f)? Math.hypot((q.x - f.x)*B.PX, (q.y - f.y)*B.PY) : 20; return Math.max(4.0, Math.min(9.0, 1.2 + far/5.2)); };
    const WALL_HALF = 0.45, OVER_JUMP = 0.86, OVER_STAND = 0.74;       // a man's half width with the ball's; the height that clears a wall that jumps (2.6 m) and one that does not (2.2 m)
    const fkShape = e => {
      const d = e.fk; if (!d || !e.from || !e.to) return {};
      const L = Math.hypot((e.to.x - e.from.x)*B.PX, (e.to.y - e.from.y)*B.PY) || 1, ux = (e.to.x - e.from.x)*B.PX/L, uy = (e.to.y - e.from.y)*B.PY/L;
      // stage B3, a penalty: no wall; low and flat, or chipped softly down the middle
      if (d.pen){ const h = MD.hashString(e.id + ':p') % 100; return { fk: d, fkShot: true, jump: false, pen: true, apex: d.style==='dink'? 0.2 + 0.06*h/100 : d.style==='driven'? 0.02 + 0.03*h/100 : 0.04 + 0.04*h/100, peak: d.style==='dink'? 0.85 : 1 }; }
      const out = { fk: d, fkShot: true, jump: d.how!==3 };
      if (e.wall){ out.apex = 0.05; out.peak = 1; out.jump = d.how!==3 && (MD.hashString(e.id + ':j') % 3)!==0; return out; }
      // the wall as the kick meets it: how far along the kick it stands, and how far to each side of the line it reaches
      let lo = Infinity, hi = -Infinity, uw = 0; const spots = d.wallSpots || [];
      for (const sp of spots){ const rx = (sp.x - e.from.x)*B.PX, ry = (sp.y - e.from.y)*B.PY; const side = -rx*uy + ry*ux; lo = Math.min(lo, side); hi = Math.max(hi, side); uw += (rx*ux + ry*uy)/L/spots.length; }
      uw = Math.max(0.2, Math.min(0.8, uw || 0.45)); out.wallU = uw;
      const blocked = spots.length > 0 && lo - WALL_HALF < 0 && hi + WALL_HALF > 0;
      const round = blocked? (Math.abs(hi + WALL_HALF) < Math.abs(lo - WALL_HALF)? hi + WALL_HALF + 0.25 : lo - WALL_HALF - 0.25) : 0;   // the nearer end of the wall, and a little more
      const curve = u => 4*u*(1 - u), z1 = e.to.z || 0, h = MD.hashString(e.id + ':s') % 100;
      const over = (clear, peak) => { out.peak = peak; out.apex = Math.max(0.12, (clear - z1*uw)/Math.sin(Math.PI*Math.pow(uw, peak))); };
      // the least room the ball has past any man of the wall on the flight chosen (metres: round his side, or over his head
      // as he jumps or stands), by the same sums the ball is drawn with (interactions.ballAt)
      const room = () => { let least = Infinity; const top = (out.jump? 2.19 : 1.85) + 0.11;
        for (let u = 0.05; u < 0.96; u += 0.01){ const off = (out.bend || 0)*curve(u), bx = e.from.x*B.PX + ux*L*u - uy*off, by = e.from.y*B.PY + uy*L*u + ux*off, bz = 3*((out.apex || 0)*Math.sin(Math.PI*Math.pow(u, out.peak || 1)) + z1*u);
          for (const sp of spots){ const r = Math.max(Math.hypot(sp.x*B.PX - bx, sp.y*B.PY - by) - WALL_HALF, bz - top); if (r < least) least = r; } }
        return least; };
      if (d.how===1){                                                   // curled
        if (blocked && Math.abs(round)/curve(uw) <= 2.6){ out.bend = round/curve(uw); out.apex = 0.22 + 0.12*h/100; out.peak = 0.9; }
        else if (blocked){ over(OVER_JUMP, 0.85); out.bend = (round > 0? 1 : -1)*(0.5 + 0.5*h/100); }
        else { out.bend = (((lo + hi)/2 > 0)? -1 : 1)*(0.7 + 0.8*h/100); out.apex = 0.2 + 0.15*h/100; out.peak = 0.9; }   // nothing in its way: it still bends, away from the wall and back
      } else if (d.how===2){                                            // up and over the wall and down
        over(blocked? OVER_JUMP : 0.6 + 0.2*h/100, 0.72); out.bend = (h % 2? 1 : -1)*0.25;
      } else {                                                          // driven
        if (blocked && Math.abs(round) <= 1.1){ out.bend = round/curve(uw); out.apex = 0.06; out.peak = 1; out.jump = false; }
        else if (blocked){ over(OVER_STAND, 0.95); out.jump = false; }
        else { out.apex = z1 > 0.4? 0.03 : 0.08; out.peak = 1; }       // low and hard, or rising all the way
      }
      // and never through a man: a little more bend or a little more height until it is clear of every one of them
      for (let i = 0; i < 12 && spots.length && room() < 0.15; i++){ if (out.bend && Math.abs(out.bend) > 0.6 && out.apex < 0.5) out.bend *= 1.12; else out.apex = (out.apex || 0.1)*1.1 + 0.02; }
      return out;
    };
    const evById = {}; for (const e of p.events) evById[e.id] = e;
    for (const e of p.events){
      switch (e.type){
        case EV.SENT_OFF: offSoFar.add(e.playerId); break;
        case EV.STOPPAGE: if (e.at){ key(e.matchSecond, e.at, e.carrierId, e.teamId, 'hold', { eventId: e.id }); key(e.until, e.at, e.carrierId, e.teamId, 'hold', { eventId: e.id }); } break;   // (Stage S, S-d: the ball held while play is stopped)
        case EV.SUBSTITUTION: case EV.INJURY: break;
        case EV.KICK_OFF: case EV.SECOND_HALF: case EV.ET_START: key(e.matchSecond, centre, e.playerId||kicker(e.teamId), e.teamId, 'restart', Object.assign({ eventId: e.id }, (e.type!==EV.KICK_OFF || e.matchSecond > 0)? { cut:true } : {})); break;   // every restart from the centre but the first is a cut: everyone is placed for it
        case EV.PASS: case EV.RUN: if (e.out){ flight(e, { arc: 1 }, { out: true, touch: true }, null, e.teamId); break; }   // stage C2b: over the touchline
          flight(e, { arc: 1 }, {}, e.type===EV.RUN? e.playerId : e.toPlayerId, e.teamId); break;
        case EV.CROSS: flight(e, Object.assign({ arc: e.low? 0.35 : 1.3, cross: true }, (QB2ON && e.flick && e.headAs)? { fin: e.headAs } : {}), { aerial: true, catch: !!e.catch }, e.toPlayerId, e.toTeamId||e.teamId); break;   // (Stage Q, Q-b2: a header flicked on is a glancing header, met facing the ball as it comes)   // (stage C2c: a cross driven in low, for a diving header)
        case EV.INTERCEPTION: flight(e, { arc: 0.9 }, { intercept: true }, e.toPlayerId, other(e.teamId)); break;
        case EV.DEFLECTION: {
          // Stage Q, Q-b2, Q2: put behind where the contact sends it. Tipped over the bar it goes on over it as a shot over the bar does
          // (interactions.js missPath); otherwise it crosses the goal line wide of the post and lies a stride behind it
          if (QB2ON && e.out==='goal'){ if (e.over) flight(e, { arc: 0.4, parry: true }, { out: true, miss: 'over' }, null, e.teamId); else flight(e, { arc: 0.25, parry: true }, { out: true, behind: true }, null, e.teamId); break; }
          // off the woodwork to the keeper's hand: he dives and pushes it on (a parry where the ball reaches him)
          if (e.keeperId){ flight(e, { arc: 0.5 }, { save: true, parried: true, rebound: true }, e.keeperId, e.teamId); break; }
          // a rebound falls to whoever plays it next (a follow-up shot, a hacked clearance) within a couple of seconds
          let taker = null;
          if (e.rebound){ const nx = p.events.find(x=>x.matchSecond > e.matchSecond && x.from && x.playerId && x.matchSecond - (x.duration||0) <= e.matchSecond + 2.5 && x.matchSecond - (x.duration||0) >= e.matchSecond - 0.01); if (nx) taker = nx.playerId; }
          flight(e, Object.assign({ arc: e.rebound? 0.5 : 0.25, parry: true }, e.tip==='over'? { tipOver: true } : {}), { out: !e.rebound, rebound: !!e.rebound }, taker, e.teamId); break; }   // (stage C2d: tipped over the bar, it rises over it at once, interactions.js ballAt)
        case EV.SHOT_SAVED: flight(e, Object.assign({ arc: e.gk==='smother'? 0 : 0.35, shot: true }, fkShape(e), e.finish? { fin: e.finish } : {}), Object.assign({ save: true, catch: e.save==='catch', parried: e.save==='parry', fk: e.fk||null }, e.gk? { gk: e.gk, full: !!e.full } : {}, e.scramble? { scramble: true } : {}), e.keeperId||null, e.teamId); break;   // (stage C2d: how the keeper makes it, timeline.js keepers)
        case EV.SHOT_WIDE: flight(e, Object.assign({ arc: e.miss==='over'? 0.6 : 0.35, shot: true }, fkShape(e), e.finish? { fin: e.finish } : {}), { out: true, miss: e.miss||'wide', fk: e.fk||null }, null, e.teamId); break;
        case EV.SHOT_POST: flight(e, Object.assign({ arc: 0.35, shot: true }, fkShape(e), e.finish? { fin: e.finish } : {}), { post: true, woodwork: e.woodwork||'post', keeper: e.keeperId||null, fk: e.fk||null }, null, e.teamId); break;
        case EV.SHOT_BLOCKED: flight(e, Object.assign({ arc: 0.3, shot: true }, fkShape(e), e.finish? { fin: e.finish } : {}), { block: !!e.blockerId, slide: !!e.slide, line: !!e.line, keeper: e.keeperId||null, wall: !!e.wall }, e.blockerId||null, e.blockerId? other(e.teamId) : e.teamId, e.blockerId? 'hold' : 'arrive'); break;
        case EV.GOAL: if (e.from && e.to){ goalKeys.push(flight(e, Object.assign({ arc: 0.35, shot: true }, fkShape(e), e.finish? { fin: e.finish } : {}), { scorer: e.playerId||null, fk: e.fk||null }, null, e.teamId, 'goal')); } break;
        case EV.THROW_IN: {
          // stage C2b: the ball lies where it ran on to over the line; the thrower collects it there and brings it to where it went out
          const outK = keys.slice().reverse().find(k => k.touch && k.t <= e.matchSecond); if (outK && e.ballAt){ outK.restX = e.ballAt.x; outK.restY = e.ballAt.y; }
          if (e.ballAt && e.collect!==undefined) key(e.collect, e.ballAt, e.playerId, e.teamId, 'hold', { throwCollect: true, eventId: e.id });
          throwKeys.push(key(e.matchSecond, e.at, e.playerId, e.teamId, 'restart', { throwin: true, long: !!e.long, release: e.release, eventId: e.id })); break; }
        case EV.FREE_KICK: fkKeys.push(key(e.matchSecond, e.at, e.playerId, e.teamId, 'restart', { freekick: true, eventId: e.id })); break;   // stage B2: the ball is placed where the foul was
        // stage B3: a penalty. The taker collects the ball where the foul was (some seconds on, once the protests are over) and
        // takes it to the spot; the restart is on the spot
        // stage B4, the shoot-out: the ball fetched back; the taker collects it beside the spot and the restart is on the spot; the kick
        case EV.SHOOTOUT_BALL: if (e.from && e.to) flight(e, { arc: 0.7 }, { loose: true }, null, e.teamId); break;
        case EV.SHOOTOUT_KICK: { const d = e.so || {}; if (e.ballAt && d.collect!==undefined) key(Math.round(d.collect*10)/10, e.ballAt, e.playerId, e.teamId, 'hold', { soCollect: true, eventId: e.id });
          soKeys.push(key(e.matchSecond, e.at, e.playerId, e.teamId, 'restart', { shootout: true, eventId: e.id })); break; }
        case EV.SHOOTOUT_SHOT: { const sh = Object.assign({ arc: 0.35, shot: true }, fkShape(e));
          if (e.outcome==='goal') flight(e, sh, { soGoal: true, fk: e.fk||null }, null, e.teamId, 'goal');
          else if (e.outcome==='saved') flight(e, sh, { save: true, catch: e.save==='catch', parried: e.save==='parry', fk: e.fk||null }, e.keeperId||null, e.teamId);
          else if (e.outcome==='woodwork') flight(e, sh, { post: true, woodwork: e.woodwork||'post', keeper: e.keeperId||null, fk: e.fk||null }, null, e.teamId);
          else flight(e, sh, { out: true, miss: e.miss||'wide', fk: e.fk||null }, null, e.teamId);
          break; }
        case EV.PENALTY: { const d = e.pen || {}; if (e.foulAt && d.foulT!==undefined) key(Math.round((d.foulT + penCollectOf(e))*10)/10, e.foulAt, e.playerId, e.teamId, 'hold', { penCollect: true, eventId: e.id });
          penKeys.push(key(e.matchSecond, e.at, e.playerId, e.teamId, 'restart', { penalty: true, eventId: e.id })); break; }
        // (Stage Q, Q-b2, Q2: the ball went out where it was put behind, so the corner is a cut, as it is on television: the picture
        // goes to the flag a little before the corner is given, with the taker putting the ball down in the quadrant)
        case EV.CORNER: cornerKeys.push(key((QB2ON && e.behind)? Math.round((e.matchSecond - 1.2)*10)/10 : e.matchSecond, e.at, e.playerId||anyOf(e.teamId,'MID'), e.teamId, 'restart', Object.assign({ corner:true, eventId: e.id }, (QB2ON && e.behind)? { cut: true, setCut: 'corner', behind: true } : {}))); break;
        case EV.GOAL_KICK: key(e.matchSecond, e.at, e.playerId||gkOf[e.teamId]||null, e.teamId, 'restart', { eventId: e.id }); break;
        case EV.TACKLE: key(e.matchSecond, e.at, e.playerId, e.teamId, 'hold', { tackle:true, slide: !!e.slide, eventId: e.id }); break;
        case EV.TAKE_ON: if (e.outcome!=='tackled' && e.at) key(e.matchSecond, e.at, e.playerId, e.teamId, 'hold', { takeOn: e.outcome, eventId: e.id }); break;   // stage C1: the point he meets his man (he cuts past him, or turns back), on his run with the ball
        case EV.CLEARANCE: if (QB2ON && e.from && e.to && e.out==='goal') flight(e, { arc: e.technique==='header'? 0.7 : 0.5, clearance: true }, { out: true, behind: true }, null, e.teamId);   // (Stage Q, Q-b2, Q2: headed or hooked behind, over the goal line)
          else if (e.from && e.to && e.out) flight(e, { arc: 0.9, clearance: true }, { out: true, touch: true }, null, e.teamId);   // stage C2b: over the touchline
          else if (e.from && e.to) flight(e, { arc: 0.9, clearance: true }, { loose: true }, e.toPlayerId||null, (QB2ON && e.toTeamId) || e.teamId); else key(e.matchSecond, e.at, e.playerId, e.teamId, 'hold', { eventId: e.id }); break;   // (Stage Q, Q-b2: a header out that drops to a man of the other side is his side's ball)
        case EV.FOUL: key(e.matchSecond, e.at, null, e.teamId, 'hold', { eventId: e.id });
          // Stage Q, Q-b2, passage 1: a free kick delivered into the box. The ball is put down where the foul was by the man who takes it
          if (QB2ON && e.fkd && index[e.fkd.takerId]!==undefined) fkdKeys.push(key(Math.round((e.fkd.kickAt - 1.5)*10)/10, e.fkd.spot, e.fkd.takerId, e.fkd.teamId, 'restart', { eventId: e.id, freekick: true, fkd: true }));
          break;
        case EV.OFFSIDE: if (DON && e.recv && e.spot) offsideKeys(e); break;
        case EV.NO_GOAL: if (DON && e.from && e.to) noGoalKeys(e); break;
        case EV.OFF_BALL: if (DBON && e.ballAt && e.fk) offBallKeys(e); break;   // (Stage D, D-b)
        default: break;
      }
    }
    keys.forEach((k,i)=>{ k.i = i; });
    keys.sort((a,b)=>a.t-b.t || a.i-b.i);
    keys.forEach((k,i)=>{ k.idx = i; delete k.i; });
    // ---- stage C2a (John, 6 December 2026): the ball itself ----
    // The record says where each pass, clearance and interception starts and ends and when; C2a draws how the ball gets there.
    //   a pass of under 24 m goes along the ground and loses pace as it rolls (k0.c2 'g'), and most of those of 24 to 30 m;
    //   a longer one, and a clearance of 18 m or more, is in the air, lands short of where it is met, bounces once or twice
    //     (each hop as high as its time in the air allows) and skids on, slowing (k0.c2 'b');
    //   some long passes are met in the air instead: on the chest (one in ten) or the thigh (one in twelve or so), when the man
    //     has the time to bring it down before he plays it (k1.c2c, with the height it is met at);
    //   about one interception in eight is a pass cut out by a leg: it deflects two to four metres off him the way he goes on
    //     with it, or, when he plays it from where he won it, pops up off his shin and drops beside him (k1.c2d).
    // Every one keeps the record's times and places: the ball leaves when it did and arrives where and when it did.
    const C2ON = !(MD.STYLE && (MD.STYLE.c1===false || MD.STYLE.b2===false || MD.STYLE.c2===false));
    const C2DON = C2ON && !(MD.STYLE && MD.STYLE.c2d===false);   // stage C2d
    const HF_WAYS = [5.497787143782138, 2.356194490192345];   // (for the high fives: two of the eight headings a man is drawn in, iso-sprites.js HEADING, the ones across the screen, E and W, so that the two men stand side by side as the camera sees them, not one in front of the other)
    const controls = [];
    if (C2ON){
      const firstKey = {}; for (const k of keys) if (k.eventId && k.kind==='launch' && firstKey[k.eventId]===undefined) firstKey[k.eventId] = k.idx;
      const roleOf = id => { const q = byId[id]; return q? q.role : null; }; const ctlN = {};
      for (const e of p.events){
        if (e.type!==EV.PASS && e.type!==EV.CLEARANCE && e.type!==EV.INTERCEPTION) continue;
        const i0 = firstKey[e.id]; if (i0===undefined) continue; const k0 = keys[i0], k1 = keys[i0 + 1];
        if (!k1 || k1.eventId!==e.id || k0.technique==='header' || k0.technique==='volley' || k1.aerial || (k1.z1||0) > 0 || (k0.z0||0) > 0) continue;
        const D = Math.hypot((k1.x - k0.x)*B.PX, (k1.y - k0.y)*B.PY), T = k1.t - k0.t; if (T <= 0.3 || D < 3) continue;
        const r = (MD.hashString(e.id + ':c2') % 1000)/1000, r2 = (MD.hashString(e.id + ':c2b') % 1000)/1000;
        const nk = keys[k1.idx + 1], gap = (nk && nk.kind==='launch' && k1.carrier && nk.carrier===k1.carrier)? nk.t - k1.t : 0;
        if (e.type===EV.CLEARANCE){ if (D >= 18) k0.c2 = { m: 'b', a: 0.62 + 0.18*r2 }; continue; }
        if (D < 24 || (D < 30 && r2 >= 0.35)){
          k0.c2 = { m: 'g' };
          // (it comes off him the way he will go with it, a little to one side, and no further than most of the way: he follows it)
          const onD = nk? Math.hypot((nk.x - k1.x)*B.PX, (nk.y - k1.y)*B.PY) : 0;
          // (when he plays it from where he won it, it pops up off his shin a metre or so to the side and he steps to it)
          if (e.type===EV.INTERCEPTION && k1.carrier && gap >= 1.4 && r < 0.12 && roleOf(k1.carrier)!=='GK'){
            const far = onD >= 3, bx = far? (nk.x - k1.x)*B.PX/onD : (k1.x - k0.x)*B.PX/D, by = far? (nk.y - k1.y)*B.PY/onD : (k1.y - k0.y)*B.PY/D;
            const ux = bx, uy = by, rot = (r2 < 0.5? 1 : -1)*(far? 0.15 + 0.35*((r2*5)%1) : 0.7 + 0.5*((r2*5)%1)), m = far? Math.min(2 + 2*((r*7)%1), 0.7*onD) : 0.5 + 0.3*((r*7)%1);
            const cx = ux*Math.cos(rot) - uy*Math.sin(rot), cy = ux*Math.sin(rot) + uy*Math.cos(rot);
            k1.c2d = { x: Math.max(0.02, Math.min(0.98, k1.x + cx*m/B.PX)), y: Math.max(0.02, Math.min(0.98, k1.y + cy*m/B.PY)), dur: far? 0.55 + 0.1*m : 0.6, hop: far? 0.25 : 0.5 };
            controls.push({ t: k1.t, playerId: k1.carrier, kind: 'deflect' });
          }
          continue;
        }
        if (e.type===EV.PASS && k1.carrier && gap >= 1.1 && D >= 28 && roleOf(k1.carrier)!=='GK' && r < 0.18 && (ctlN[r < 0.10? 'chest' : 'thigh'] || 0) < 7){   // (at most seven of each a match, so that it does not become a habit)
          const kind = r < 0.10? 'chest' : 'thigh'; ctlN[kind] = (ctlN[kind] || 0) + 1; k1.c2c = kind; k1.z1 = (kind==='chest'? 1.3 : 0.95)/3;
          controls.push({ t: k1.t, playerId: k1.carrier, kind }); continue;
        }
        k0.c2 = { m: 'b', a: 0.62 + 0.18*r2 };
        if (e.type===EV.PASS && k1.carrier) controls.push({ t: k0.t + T*bounceUa(k0.c2.a), playerId: k1.carrier, kind: 'bounce' });
      }
    }
    // Stage B2: a direct free kick's timing, from the moment it is given (G) to the kick (L): how far the taker's run-up is (metres),
    // how long he takes over it, and when he is down placing the ball. Until then the ball lies loose on its spot where the foul
    // was, and nobody has it: the restart key is moved to the moment he reaches it, so the ball is never his from metres away.
    function fkTiming(d, G, L){ const h = d.run || 0; const runLen = d.how===3? 4.6 + 1.6*h/100 : d.how===2? 3.4 + 1.2*h/100 : 2.8 + 1.4*h/100;
      const fast = runLen > 3.6, runT = Math.round((fast? runLen/4.6 + 0.55 : runLen/3.0 + 0.45)*10)/10;
      return { runLen, runT, fast, placeFrom: Math.max(G + 2.4, L - runT - (fast? 7.2 : 6.6)) }; }
    for (const fk of fkKeys){ const e = evById[fk.eventId], d = e && e.fk, kick = keys.slice(fk.idx+1).find(k => k.kind==='launch' && k.fkShot);
      if (!d || !kick || kick.carrier!==fk.carrier) continue; const T = fkTiming(d, fk.t, kick.t); fk.given = fk.t; fk.t = Math.max(fk.t, Math.min(T.placeFrom - 0.2, kick.t - T.runT - 2)); }
    // Stage B3: a penalty's timing, from the foul (F) to the kick (L): the run-up (metres, how long it takes him, how fast), when
    // he is down placing the ball on the spot, and how long he and the goalkeeper wait for the whistle. All of it from the kick's
    // own number and how it is struck, so penalties do not all look alike: a short walk-in and a side-foot, a long angled run
    // and a drive, a straight run and a pause; the goalkeeper on his line, feet still, as the laws of 1991 had it.
    const penTiming = MD.penTiming;                                     // (timeline.js: the shoot-out's timing is worked out there from the same rule)
    for (const pk of penKeys){ const e = evById[pk.eventId], d = e && e.pen, kick = keys.slice(pk.idx+1).find(k => k.kind==='launch' && k.fkShot);
      if (!d || !kick || kick.carrier!==pk.carrier) continue; const T = penTiming(d, d.foulT, kick.t, d.foulT + penCollectOf(e)); pk.given = pk.t; pk.t = Math.max(pk.t, Math.min(T.placeTo, kick.t - T.runT - 1)); }
    for (const sk of soKeys){ const e = evById[sk.eventId], d = e && e.so, kick = keys.slice(sk.idx+1).find(k => k.kind==='launch' && k.fkShot);
      if (!d || !kick || kick.carrier!==sk.carrier) continue; const T = penTiming(d, d.walkFrom, kick.t); sk.given = sk.t; sk.t = Math.max(sk.t, T.placeTo); }
    if (penKeys.length || soKeys.length){ keys.sort((a, b) => a.t - b.t || a.idx - b.idx); keys.forEach((k, i) => { k.idx = i; }); }   // (the restart now comes after the taker has collected the ball)
    const c1Here = !(MD.STYLE && (MD.STYLE.c1===false || MD.STYLE.b2===false));
    // a man cannot carry the ball further than his legs allow between taking it and striking it: a kick straight after
    // a restart is taken from the spot, a quick pass from where he collected it
    for (let i=1;i<keys.length;i++){
      const k = keys[i], pk = keys[i-1];
      if (k.kind!=='launch' || !k.carrier || pk.carrier!==k.carrier || !(pk.kind==='restart' || pk.kind==='hold' || pk.kind==='arrive')) continue;
      const dt = Math.max(0, k.t - pk.t); const dx = (k.x - pk.x)*105, dy = (k.y - pk.y)*68; const d = Math.sqrt(dx*dx + dy*dy); let allow = Math.min(7*dt, 2*dt*dt) + 0.3;   // from a standing start
      // stage C1: after a pass reaches him he takes a touch and settles before he can run (some eight tenths of a second), and
      // has it at his feet before he plays it on: no further than he can go in what is left, at a footballer's pace
      if (c1Here && pk.kind==='arrive' && !k.shot){ const de = Math.max(0, dt - 0.8); allow = Math.min(allow, Math.min(6*de, 1.8*de*de) + 0.6); }
      if (d > allow){ const u = allow/d; k.x = pk.x + (k.x - pk.x)*u; k.y = pk.y + (k.y - pk.y)*u; }
    }
    MD.interactions.standOffsets(keys); MD.interactions.presetControl(keys);
    const cutTimes = keys.filter(k=>k.cut).map(k=>k.t);
    // (Stage Q, Q-b2, Q2: a cut that is not a kick-off. The ball has gone behind off a defender; the picture cuts to the corner being
    // placed, as a broadcast does while the ball is fetched. The camera treats it as any cut; the movement planner puts the men who
    // have a place at the corner in it (the taker at the quadrant, the box filled, the keeper on his line) instead of on their
    // kick-off spots, and leaves everyone else where he is.)
    const kickCuts = keys.filter(k => k.cut && !k.setCut).map(k => k.t), setCuts = keys.filter(k => k.setCut).map(k => ({ t: k.t, kind: k.setCut }));
    const cutFloor = t => { let f = 0; for (const c of cutTimes){ if (c<=t) f = c; else break; } return f; };
    // possession changes with the eased value each blend starts from, so a quick turnover never jumps
    const possChanges = [];
    for (let i=0;i<keys.length;i++){ if (keys[i].team && (i===0 || keys[i].team!==keys[i-1].team)) possChanges.push({ t: keys[i].t, team: keys[i].team }); }
    // Stage Q, Q-b1 (John, 12 December 2026): when the ball goes out, the sides take up the shape of the restart it gives once
    // they see it go (QB1_SEE after), not when the taker picks it up, so nobody turns round together a second before it is taken
    if (QB1ON) for (const c of possChanges){ const i = keys.findIndex(k => k.t===c.t && k.team===c.team); const pk = i > 0? keys[i-1] : null; if (pk && pk.out && c.t - pk.t > QB1_SEE) c.t = pk.t + QB1_SEE; }
    { let sH = 0.5, sA = 0.5; for (let i=0;i<possChanges.length;i++){ const c = possChanges[i]; if (i>0){ const pc = possChanges[i-1]; const u = smooth((c.t - pc.t)/POSSESSION_EASE); sH = lerp(pc.startH, pc.team===H? 1 : 0, u); sA = lerp(pc.startA, pc.team===A? 1 : 0, u); } c.startH = sH; c.startA = sA; } }
    const attackAt = (teamId, t) => { const i = lastIndex(possChanges, t, c=>c.t); if (i<0) return 0.5; const c = possChanges[i]; const u = smooth((t - c.t)/POSSESSION_EASE); return lerp(teamId===H? c.startH : c.startA, c.team===teamId? 1 : 0, u); };
    const carries = {}; for (const pl of players) carries[pl.id] = [];
    keys.forEach((k,i)=>{ if (k.carrier && carries[k.carrier]) carries[k.carrier].push(i); });

    // ---- set pieces: target spots and speed bands for a window of time ----
    const windows = [];
    const jitter = (seed, i) => ((MD.hashString(seed+':'+i) % 1000)/1000 - 0.5);
    const cornerCarries = [];   // (Stage Q, Q-b2, Q2: the ball in the corner taker's hands as the picture cuts to him)
    for (const ck of cornerKeys){
      const kick = keys[ck.idx+1]; const kickAt = kick? Math.min(kick.t, ck.t + 12) : ck.t + 8;
      const att = ck.team, def = other(att), t = ck.t;
      const targets = {}, band = {};
      const near = ck.y < 0.5;
      const attackers = teamOf(att).filter(x=>x.role!=='GK' && x.id!==ck.carrier && !offAt(x.id, t));
      if (ck.carrier){ targets[ck.carrier] = (kick && kick.carrier===ck.carrier && kick.sox!==undefined)? MD.interactions.standOf(kick) : { x: ck.x, y: ck.y }; band[ck.carrier] = B.BAND.SPRINT; }   // the taker gets out to the flag at whatever pace it takes
      const box = attackers.filter(x=>x.role==='FWD').concat(attackers.filter(x=>x.role==='DEF').slice(0,2)).concat(attackers.filter(x=>x.role==='MID').slice(0,1)).slice(0,5);
      box.forEach((pl,i)=>{ const ax = 0.9 + jitter(p.matchId+'c', i)*0.06, y = 0.36 + i*0.07 + jitter(p.matchId+'cy', i)*0.04; targets[pl.id] = toAbs(att, t, ax, y); band[pl.id] = B.BAND.RUN; });
      const edge = attackers.filter(x=>!box.includes(x)).filter(x=>x.role!=='DEF').slice(0,2);
      edge.forEach((pl,i)=>{ targets[pl.id] = toAbs(att, t, 0.78, i? 0.68 : 0.32); band[pl.id] = B.BAND.JOG; });
      const markers = teamOf(def).filter(x=>x.role!=='GK' && x.role!=='FWD' && !offAt(x.id, t)).slice(0,8);
      markers.forEach((pl,i)=>{ const ax = 0.075 + jitter(p.matchId+'d', i)*0.05, y = 0.33 + i*0.05 + jitter(p.matchId+'dy', i)*0.04; targets[pl.id] = toAbs(def, t, ax, y); band[pl.id] = B.BAND.RUN; });
      if (gkOf[def]){ targets[gkOf[def]] = toAbs(def, t, 0.025, 0.5 + (near? -0.03 : 0.03)); band[gkOf[def]] = B.BAND.JOG; }
      // whoever meets the corner (an attacker, a defender heading clear, the keeper claiming) waits where it will land
      const met = keys[ck.idx+2];
      if (kick && met && met.kind==='arrive' && met.carrier){ targets[met.carrier] = MD.interactions.standOf(met); band[met.carrier] = B.BAND.RUN; }
      // (Stage Q, Q-b2, passage 6: and the man a flick-on or a header back across goal is for, or the man at the edge of the area
      // the defence's header drops to: each where that ball will come to him, a second or so after the corner lands)
      if (QB2ON && kick && met && met.kind==='arrive') for (let j2 = ck.idx + 3; j2 <= ck.idx + 5; j2++){ const k2 = keys[j2]; if (!k2 || k2.t > met.t + 1.7) break; if (k2.kind==='arrive' && k2.carrier && k2.carrier!==met.carrier && k2.carrier!==ck.carrier && k2.carrier!==gkOf[def] && !k2.out && !k2.save){ targets[k2.carrier] = MD.interactions.standOf(k2); band[k2.carrier] = B.BAND.RUN; } }
      // stage C2a: and a man who blocks the shot that comes from it takes his place goal-side of where it will be struck from, so
      // that he is there to block it rather than running in from his marking position as it is struck
      const sh = keys[ck.idx+3], bl = keys[ck.idx+4];
      if (C2ON && kick && met && sh && sh.kind==='launch' && sh.shot && bl && bl.block && (!bl.line || QB2ON) && bl.carrier && bl.carrier!==met.carrier && bl.t - kickAt < 6){ targets[bl.carrier] = { x: bl.x, y: bl.y }; band[bl.carrier] = B.BAND.RUN; }   // (Stage Q, Q-b2: and a man who clears it off the line is on the line, as a man on the post is at a corner)
      // nobody takes up a corner position while the ball is still in play: the window opens at the last touch
      let j = ck.idx - 1; while (j > 0 && !keys[j].carrier) j--;
      const deadAt = keys[j].t;
      // (Stage Q, Q-b2, Q2: after the cut he has the ball in his hands and puts it down in the quadrant, then stands up to take it)
      const canim = {}; if (ck.behind && ck.carrier && kickAt - t >= 1.8){ const w0 = Math.max(t - 7, deadAt + 0.3); cornerCarries.push({ id: ck.carrier, from: t - 0.02, held: t, until: t + 0.45, down: t + 0.95, spot: { x: ck.x, y: ck.y }, throwin: true });
        canim[ck.carrier] = [{ from: t - w0, to: t + 1.15 - w0, action: 'place', extra: {}, aim: { x: ck.x, y: ck.y } }]; }
      windows.push({ from: Math.max(t - 7, deadAt + 0.3), to: kickAt + 0.4, targets, band, anim: canim, kind:'corner' });
    }
    // ---- Stage Q, Q-b2, passage 1: a free kick delivered into the penalty area ----
    // From a second and a half after the foul (after the card, when there is one): the man who takes it comes to the ball, puts it
    // down and stands up to it; the attacking side's big men go up into the area, each with a marker goal-side, the keeper on his
    // line, two men wait at the edge of the area for what comes out, and one of the defending side stands ten yards off the ball.
    // Whoever the kick is for starts short of where it will land and comes on to it as it is struck.
    for (const fk of fkdKeys){
      const e = evById[fk.eventId]; if (!e || !e.fkd) continue;
      const kick = keys.slice(fk.idx + 1).find(k => k.kind==='launch' && k.carrier===fk.carrier); if (!kick || kick.t - fk.t > 4) continue;
      const att = fk.team, def = other(att), t = fk.t, kickAt = kick.t, d = dirAt(att, t), gx = d===1? 1 : 0;
      const card = p.events.find(x => x.type===EV.CARD && x.matchSecond >= e.matchSecond && x.matchSecond <= e.matchSecond + 4);
      const w0 = Math.max(e.matchSecond + 1.5, card? card.matchSecond + 2.8 : 0); if (kickAt - w0 < 2.5) continue;
      const targets = {}, band = {}, anim = {};
      // (one window: at any moment the scene follows the window that began last)
      const stand = { x: Math.max(0.005, Math.min(0.995, fk.x + (d===1? -1 : 1)*0.6/B.PX)), y: fk.y }; targets[fk.carrier] = (kick.sox!==undefined)? MD.interactions.standOf(kick) : stand; band[fk.carrier] = B.BAND.RUN;
      const placeFrom = Math.max(w0 + 0.8, kickAt - 3.2), placeTo = Math.min(kickAt - 1.0, placeFrom + 1.3);
      anim[fk.carrier] = [{ from: placeFrom - w0, to: placeTo - w0, action: 'place', extra: {}, aim: { x: fk.x, y: fk.y } }];
      const attackers = teamOf(att).filter(x => x.role!=='GK' && x.id!==fk.carrier && !offAt(x.id, t));
      const box = attackers.filter(x => x.role==='FWD').concat(attackers.filter(x => x.role==='DEF').slice(0, 2)).concat(attackers.filter(x => x.role==='MID').slice(0, 1)).slice(0, 5);
      // the line they wait on: level with the edge of the area or the ball, whichever is nearer the goal line, never beyond the ball
      const ballAx = d===1? fk.x : 1 - fk.x, lineAx = Math.min(0.9, Math.max(0.855, ballAx + 0.02));
      box.forEach((pl, i) => { const ax = lineAx + jitter(p.matchId + 'f' + e.id, i)*0.025, y = 0.37 + i*0.065 + jitter(p.matchId + 'fy' + e.id, i)*0.03; targets[pl.id] = toAbs(att, t, ax, y); band[pl.id] = B.BAND.RUN; });
      attackers.filter(x => !box.includes(x) && x.role!=='DEF').slice(0, 2).forEach((pl, i) => { targets[pl.id] = toAbs(att, t, 0.775, i? 0.64 : 0.36); band[pl.id] = B.BAND.JOG; });
      const defenders = teamOf(def).filter(x => x.role!=='GK' && !offAt(x.id, t));
      // (the man a headed clearance is for waits out for it, a few strides goal-side of where it will drop, and is not one of the
      // markers: as a marker he stood in the area, the ball was sent to him there instead, and the header left on a line of its
      // own, up to 68 degrees from the one recorded: three headers of 227 in the audit's 80 matches)
      const met = keys[kick.idx + 1];
      const outFor = (() => { if (!met || met.kind!=='arrive' || !met.carrier || met.carrier===gkOf[def] || !byId[met.carrier] || byId[met.carrier].teamId!==def) return null;
        const hd = keys[met.idx + 1]; if (!hd || hd.kind!=='launch' || hd.carrier!==met.carrier || !hd.clearance || hd.t - met.t > 0.6) return null;
        const dr = keys[hd.idx + 1]; if (!dr || dr.kind!=='arrive' || !dr.carrier || dr.carrier===met.carrier || dr.carrier===gkOf[def] || !byId[dr.carrier] || byId[dr.carrier].teamId!==def || offAt(dr.carrier, t)) return null;
        return dr; })();
      if (outFor){ targets[outFor.carrier] = { x: Math.max(0.01, Math.min(0.99, outFor.x + (gx? 1 : -1)*2.5/B.PX)), y: outFor.y }; band[outFor.carrier] = B.BAND.RUN; }
      const markers = defenders.filter(x => x.role!=='FWD' && !(outFor && x.id===outFor.carrier)).slice(0, 6);
      markers.forEach((pl, i) => { const b = box[i % Math.max(1, box.length)], tg = b? targets[b.id] : null; if (!tg) return; const jx = jitter(p.matchId + 'g' + e.id, i)*0.008;
        targets[pl.id] = { x: Math.max(0.01, Math.min(0.99, tg.x + (gx? 1 : -1)*(1.4/B.PX + (i >= box.length? 2.2/B.PX : 0)) + jx)), y: Math.max(0.03, Math.min(0.97, tg.y + (i >= box.length? 0.03 : 0.008)*(i % 2? 1 : -1))) }; band[pl.id] = B.BAND.RUN; });
      // one man ten yards off the ball, on its line to the near post
      { const np = { x: gx, y: 0.5 + (fk.y < 0.5? -1 : 1)*3.66/B.PY }, vx = (np.x - fk.x)*B.PX, vy = (np.y - fk.y)*B.PY, vl = Math.hypot(vx, vy) || 1, off = defenders.find(x => !targets[x.id] && x.role!=='DEF') || defenders.find(x => !targets[x.id]);
        if (off && vl > 14){ targets[off.id] = { x: fk.x + vx/vl*9.15/B.PX, y: fk.y + vy/vl*9.15/B.PY }; band[off.id] = B.BAND.RUN; } }
      if (gkOf[def]){ targets[gkOf[def]] = toAbs(def, t, 0.03, 0.5 + (fk.y < 0.5? -0.02 : 0.02)); band[gkOf[def]] = B.BAND.JOG; }
      // whoever it is for (an attacker to head or volley it, a defender to head it away, the keeper to claim it): a few strides short of where it will land, to come on to it
      if (met && met.kind==='arrive' && met.carrier && met.carrier!==gkOf[def]){ const sp = MD.interactions.standOf(met), mine = byId[met.carrier] && byId[met.carrier].teamId===att, back = mine? (gx? -1 : 1)*3.5/B.PX : 0;   // (an attacker comes on to it; a defender heads it away from where he stands, goal-side of it)
        targets[met.carrier] = { x: Math.max(0.01, Math.min(0.99, sp.x + back)), y: sp.y }; band[met.carrier] = B.BAND.RUN; }
      else if (met && met.kind==='arrive' && met.carrier){ targets[met.carrier] = toAbs(def, t, 0.035, 0.5); band[met.carrier] = B.BAND.JOG; }
      windows.push({ from: w0, to: kickAt + 0.3, targets, band, anim, kind: 'fkd' });
    }
    // ---- stage C2b: a throw-in ----
    // From the ball going out: the thrower runs to where it lies over the line, picks it up, brings it to where it went out and
    // throws it. A routine throw is quick: the man it is for and one more come short to take it. A long throw: he steps back along
    // the line while the box fills (attackers in, each with a marker goal-side, the keeper on his line) and runs up to it.
    const throwWins = [], throwCarries = [], throwSpans = [];
    for (const tk of throwKeys){
      const e = evById[tk.eventId]; if (!e || !e.ballAt || e.release===undefined) continue;
      const launch = keys.slice(tk.idx + 1).find(k => k.kind==='launch'); if (!launch || launch.technique!=='throw' || launch.carrier!==tk.carrier) continue;
      const outK = keys.slice(0, tk.idx).reverse().find(k => k.touch); const outT = outK? outK.t : e.collect - 1.5;
      const att = tk.team, def = other(att), thrower = tk.carrier, R = launch.t, C = e.collect, G = tk.t, long = !!e.long;
      const spot = { x: tk.x, y: tk.y }, inY = spot.y < 0.5? 1 : -1;      // inY: which way is into the pitch
      const m = (x, y) => ({ x: Math.max(0.01, Math.min(0.99, x)), y: Math.max(-0.01, Math.min(1.01, y)) });
      const seg = (w0, from, to, action) => ({ from: from - w0, to: to - w0, action, extra: {}, aim: null });
      const fwd = dirAt(att, G);                                          // +1: attacking towards x = 1
      const stance = launch.sox!==undefined? MD.interactions.standOf(launch) : spot;   // where he throws from: behind the line, so that the ball leaves his hands over it
      const tg = {}, bd = {}, an = {};
      const fetchW = { from: outT + 0.2, to: C, targets: { [thrower]: { x: e.ballAt.x, y: e.ballAt.y } }, band: { [thrower]: B.BAND.RUN }, anim: { [thrower]: [seg(outT + 0.2, C - 0.3, C + 0.01, 'pickup')] }, kind: 'throw', phase: 'fetch' };
      const carryW = { from: C, to: G, targets: { [thrower]: stance }, band: { [thrower]: B.BAND.WALK }, anim: { [thrower]: [seg(C, C, C + 0.15, 'pickup'), seg(C, C + 0.15, G, 'carry')] }, kind: 'throw', phase: 'carry' };
      throwWins.push(fetchW, carryW);
      if (!long){
        // the man it is for, and one more, come short to take it
        const arrive = keys[launch.idx + 1], rec = arrive && arrive.carrier;
        if (rec){ tg[rec] = { x: arrive.x, y: arrive.y }; bd[rec] = B.BAND.JOG; }
        const near = teamOf(att).filter(x => x.id!==thrower && x.id!==rec && x.role!=='GK' && !offAt(x.id, G)).map(x => ({ x, d: B.dm(anchorsAt(G)[x.id].x, anchorsAt(G)[x.id].y, spot.x, spot.y) })).sort((a, b) => a.d - b.d)[0];
        if (near){ tg[near.x.id] = m(spot.x - fwd*5/B.PX, spot.y + inY*7/B.PY); bd[near.x.id] = B.BAND.JOG; }
        tg[thrower] = stance; bd[thrower] = B.BAND.WALK; an[thrower] = [seg(G, G, R - 0.6, 'carry')];
        throwWins.push({ from: G, to: R + 0.3, targets: tg, band: bd, anim: an, kind: 'throw', phase: 'throw' });
      } else {
        // the box fills: the side throwing in sends its tall men forward, each picked up by a marker; the keeper on his line
        const gx = fwd===1? 1 : 0, sg = fwd;
        const box = teamOf(att).filter(x => x.role!=='GK' && x.id!==thrower && !offAt(x.id, G)); const up = box.filter(x => x.role==='FWD').concat(box.filter(x => x.role==='DEF').slice(0, 2)).concat(box.filter(x => x.role==='MID').slice(0, 1)).slice(0, 5);
        const marks = teamOf(def).filter(x => x.role!=='GK' && !offAt(x.id, G));
        up.forEach((pl, i) => { const depth = 6 + 7*Math.abs(jitter(p.matchId + 'ld' + e.id, i)) + (i % 2)*3, y = 0.5 + (spot.y < 0.5? -1 : 1)*(-0.07 + 0.05*i)*1 + 0.03*jitter(p.matchId + 'ly' + e.id, i);
          tg[pl.id] = m(gx - sg*depth/B.PX, y); bd[pl.id] = B.BAND.RUN;
          const mk = marks.filter(x => !tg[x.id]).map(x => ({ x, d: B.dm(anchorsAt(G)[x.id].x, anchorsAt(G)[x.id].y, tg[pl.id].x, tg[pl.id].y) })).sort((a, b) => a.d - b.d)[0];
          if (mk){ tg[mk.x.id] = m(gx - sg*(depth - 1.2)/B.PX, y + (0.5 - y)*0.05); bd[mk.x.id] = B.BAND.RUN; } });
        if (gkOf[def] && !offAt(gkOf[def], G)){ tg[gkOf[def]] = m(gx - sg*0.8/B.PX, 0.5 + (spot.y < 0.5? -1 : 1)*0.4/B.PY); bd[gkOf[def]] = B.BAND.JOG; }
        { const met = keys[launch.idx + 1]; if (met && met.carrier){ tg[met.carrier] = MD.interactions.standOf(met); bd[met.carrier] = B.BAND.RUN; } }   // whoever meets it waits where it will come down
        Object.assign(fetchW.targets, tg, { [thrower]: fetchW.targets[thrower] }); Object.assign(fetchW.band, bd, { [thrower]: B.BAND.RUN }); Object.assign(carryW.targets, tg, { [thrower]: stance }); Object.assign(carryW.band, bd, { [thrower]: B.BAND.WALK });   // (the box fills from the moment the ball goes out)
        // the thrower: back along the line, then the run-up to the line with the ball above his head
        const back = m(stance.x - fwd*4/B.PX, stance.y), runFrom = R - 2.4;   // (four metres back; the run-up of about a second and a half ends with his feet planted at the line before he throws)
        const t1 = Object.assign({}, tg, { [thrower]: back }), b1 = Object.assign({}, bd, { [thrower]: B.BAND.WALK });
        throwWins.push({ from: G, to: runFrom, targets: t1, band: b1, anim: { [thrower]: [seg(G, G, runFrom, 'carry')] }, kind: 'throw', phase: 'back' });
        const t2 = Object.assign({}, tg, { [thrower]: stance }), b2 = Object.assign({}, bd, { [thrower]: B.BAND.RUN });
        throwWins.push({ from: runFrom, to: R + 0.3, targets: t2, band: b2, anim: { [thrower]: [seg(runFrom, runFrom, R - 0.6, 'throwrun')] }, kind: 'throw', phase: 'run' });
      }
      throwCarries.push({ id: thrower, from: C - 0.25, held: C + 0.15, until: R, down: R, spot, up: long? R - 1.7 : R - 0.7, throwin: true });
      throwSpans.push({ id: thrower, from: outT + 0.2, to: R + 1.5 });   // (he may stand behind the touchline: from setting off for the ball until he has stepped back on after the throw)
    }
    for (const w of throwWins) windows.push(Object.assign({ tight: {} }, w));
    // stage C2c: a man who has thrown himself at the ball to head it goes on about a metre as he comes down on his chest; one who
    // has met it overhead comes down where he struck it. Each stays down for a moment and gets up (interactions.js) before the
    // play, or a celebration, takes him on
    const DOWN = { diving: 1.5, bicycle: 2.1, overhead: 2.1 };
    const downOf = k => (k && k.kind==='launch' && k.carrier && DOWN[k.fin])? k.t + DOWN[k.fin] : 0;
    // stage C2c: a man through on goal who chips it: the keeper has come out to meet him, some six metres off his line on the
    // way to the ball, and stays there as it goes over him (where no set piece's own positions are in force)
    for (const k of keys){ if (k.kind!=='launch' || k.fin!=='chip' || !k.carrier) continue; const nk = keys[k.idx + 1]; const gid = gkOf[other(k.team)]; if (!nk || !gid) continue;
      const from = k.t - 1.4, to = nk.t + 0.4; if (windows.some(w => w.from < to && w.to > from)) continue;
      const gx = nk.x > 0.5? 1 : 0, dx = (k.x - gx)*B.PX, dy = (k.y - 0.5)*B.PY, d = Math.hypot(dx, dy) || 1, out = Math.min(6, d - 5);
      windows.push({ from, to, targets: { [gid]: { x: gx + out*dx/d/B.PX, y: 0.5 + out*dy/d/B.PY } }, band: { [gid]: B.BAND.RUN }, kind: 'finish', phase: 'rush', tight: {} }); }
    // stage C2d: a keeper smothering at a forward's feet has come out to him, flat out, to where he goes down (timeline.js keepers)
    if (C2DON) for (const k of keys){ if (!(k.kind==='arrive' && k.save && k.gk==='smother' && k.carrier)) continue; const pk = keys[k.idx - 1]; if (!pk) continue;
      const from = pk.t - 1.4, to = k.t + 0.05; if (windows.some(w => w.from < to && w.to > from)) continue;
      windows.push({ from, to, targets: { [k.carrier]: { x: k.x + (k.sox||0), y: k.y + (k.soy||0) } }, band: { [k.carrier]: B.BAND.SPRINT }, kind: 'finish', phase: 'rush', tight: {} }); }
    for (const k of keys){ const end = downOf(k); if (!end) continue; const nk = keys[k.idx + 1]; if (!nk) continue;
      const st = { x: k.x + (k.sox||0), y: k.y + (k.soy||0) }; let land = st;
      if (k.fin==='diving'){ const dx = (nk.x - k.x)*B.PX, dy = (nk.y - k.y)*B.PY, d = Math.hypot(dx, dy) || 1; land = { x: st.x + 0.8*dx/d/B.PX, y: st.y + 0.8*dy/d/B.PY }; }
      windows.push({ from: k.t + 0.02, to: end, targets: { [k.carrier]: land }, band: { [k.carrier]: k.fin==='diving'? B.BAND.RUN : B.BAND.STILL }, kind: 'finish', phase: 'down', tight: {} }); }
    // ---- stage B2: a direct free kick ----
    // From the free kick being given to the kick: the wall forms where the timeline put each man, the goalkeeper takes
    // his place on the side the wall does not cover, attackers and their markers gather level with the wall, and the
    // taker places the ball, steps back for his run-up and waits. Three windows a kick: to the ball being placed; the
    // step back and the wait; the run-up and the kick. How long the run-up is, what angle it comes from and how fast it
    // is taken come from how the kick was struck and from the kick's own number (the same every time it is built).
    const fkSignals = [], fkSpans = [];
    const handCarries = [];                                              // the close of stage B3: a ball in a man's hands, { id, from, held, until, down, spot }
    handCarries.push(...throwCarries);                                   // (stage C2b: the thrower's)
    handCarries.push(...incCarries);                                     // (Stage D, D-a: a goalkeeper's after a goal disallowed)
    handCarries.push(...cornerCarries);                                  // (Stage Q, Q-b2, Q2: a corner taker's, put down in the quadrant)
    const carryAt = t => { for (const c of handCarries) if (t >= c.from && t <= c.down) return c; return null; };
    for (const fk of fkKeys){
      const e = evById[fk.eventId], d = e && e.fk; const kick = keys.slice(fk.idx+1).find(k => k.kind==='launch' && k.fkShot);
      if (!d || !kick || kick.carrier!==fk.carrier || kick.t - (fk.given!==undefined? fk.given : fk.t) < 4) continue;
      const arrive = keys[kick.idx+1]; if (!arrive) continue;
      const att = fk.team, def = other(att), G = fk.given!==undefined? fk.given : fk.t, L = kick.t, taker = fk.carrier;
      const ball = { x: fk.x, y: fk.y }, gx = arrive.x > 0.5? 1 : 0, sgn = gx? 1 : -1;       // sgn: which way along the pitch the kick goes
      const m = (x, y) => ({ x: Math.max(0.01, Math.min(0.99, x)), y: Math.max(0.02, Math.min(0.98, y)) });
      const base = {}, band = {};
      const tight = {}; const wallIds = (d.wallSpots || []).filter(sp => !offAt(sp.id, G)).map(sp => { base[sp.id] = { x: sp.x, y: sp.y }; band[sp.id] = B.BAND.RUN; tight[sp.id] = true; return sp.id; });
      // the goalkeeper: a stride off his line, on the side of the goal the wall leaves him
      const keeper = gkOf[def] && !offAt(gkOf[def], G)? gkOf[def] : null;
      if (keeper){ base[keeper] = m(gx - sgn*0.9/B.PX, 0.5 - (d.near||1)*1.0/B.PY); band[keeper] = B.BAND.JOG; }
      // attackers level with the wall, across the side it does not cover (one beyond its far end), each with a marker goal-side
      const wallDepth = Math.max(9, Math.abs(gx - d.wallAt.x)*B.PX);
      const wallY = (d.wallAt.y - 0.5)*B.PY, farSide = -(d.near||1);
      const free = teamOf(att).filter(x => x.role!=='GK' && x.id!==taker && !offAt(x.id, G));
      const up = free.filter(x => x.role==='FWD').concat(free.filter(x => x.role==='MID')).concat(free.filter(x => x.role==='DEF')).slice(0, 4);
      const lanes = [farSide*3.2, farSide*8.5, wallY + (d.near||1)*(wallIds.length*0.31 + 3.5), farSide*14].map(v => Math.max(-27, Math.min(27, v)));
      const marks = teamOf(def).filter(x => x.role!=='GK' && !wallIds.includes(x.id) && !offAt(x.id, G));
      up.forEach((pl, i) => { const depth = wallDepth + 0.6 + 2.2*Math.abs(jitter(p.matchId + 'fa' + e.id, i)), y = 0.5 + (lanes[i] + 1.6*jitter(p.matchId + 'fy' + e.id, i))/B.PY;
        base[pl.id] = m(gx - sgn*depth/B.PX, y); band[pl.id] = B.BAND.JOG;
        const mk = marks.map(x => ({ x, d: Math.hypot((anchorsAt(G)[x.id].x - base[pl.id].x)*B.PX, (anchorsAt(G)[x.id].y - base[pl.id].y)*B.PY) })).filter(o => !base[o.x.id]).sort((a, b) => a.d - b.d)[0];
        if (mk){ base[mk.x.id] = m(gx - sgn*(depth - 1.5)/B.PX, y + (0.5 - y)*0.06); band[mk.x.id] = B.BAND.JOG; } });
      // the taker: to the ball, down to place it, back for his run-up, and in
      const h = d.run || 0, aim = { x: arrive.x, y: arrive.y };
      const kx = (aim.x - ball.x)*B.PX, ky = (aim.y - ball.y)*B.PY, kl = Math.hypot(kx, ky) || 1;
      const { runLen, runT, fast, placeFrom } = fkTiming(d, G, L);
      const runAngle = (h % 5===0? -1 : 1)*(d.how===3? 0.1 + 0.2*h/100 : d.how===2? 0.28 + 0.2*h/100 : 0.5 + 0.25*h/100);   // radians off the line of the kick: mostly from the left, as a right-footed man comes
      const ca = Math.cos(runAngle), sa = Math.sin(runAngle), bx = -(kx*ca - ky*sa)/kl, by = -(kx*sa + ky*ca)/kl;   // from the ball back along his run-up
      const at = dist => m(ball.x + bx*dist/B.PX, ball.y + by*dist/B.PY);
      const placeTo = placeFrom + 1.3, runFrom = L - runT;
      if (runFrom - placeTo < 1.5) continue;                             // no room for it (it cannot happen with the timeline's waits): the kick is taken as any restart is
      const stand = kick.sox!==undefined? MD.interactions.standOf(kick) : at(0.5);
      // a second man over the ball on some kicks, standing off to the side
      const second = (h % 3===0)? free.filter(x => !base[x.id] && x.role!=='DEF')[0] : null;
      if (second){ base[second.id] = m(ball.x + (-by)*2.4/B.PX - bx*0.6/B.PX, ball.y + (bx)*2.4/B.PY - by*0.6/B.PY); band[second.id] = B.BAND.JOG; }
      const W = (from, to, more, anim, phase) => { const targets = Object.assign({}, base, more.targets || {}), bd = Object.assign({}, band, more.band || {}); for (const id of (more.without || [])){ delete targets[id]; } windows.push({ from, to, targets, band: bd, anim, kind: 'freekick', phase, tight, fk: { eventId: e.id, taker, keeper, wall: wallIds, ball, gx, kickAt: L, arriveAt: arrive.t, whistleAt: runFrom - 0.9, shown: e.shown!==false } }); };
      const seg = (w0, from, to, action, aimAt, extra) => ({ from: from - w0, to: to - w0, action, extra: extra || {}, aim: aimAt });
      const still = (w0, from, to) => { const an = {}; for (const id of wallIds) an[id] = [seg(w0, from, to, 'wall', ball)]; if (second) an[second.id] = [seg(w0, from, to, 'ready', ball)]; return an; };
      // 1. the wall forms; the taker goes to the ball and places it
      { const w0 = G + 0.4, an = still(w0, w0 + 1.5, placeTo); an[taker] = [seg(w0, placeFrom, placeTo, 'place', ball)]; if (keeper) an[keeper] = [seg(w0, w0 + 2.5, placeTo, 'ready', ball)];
        W(w0, placeTo, { targets: { [taker]: at(0.63) }, band: { [taker]: B.BAND.RUN } }, an, 'place'); }
      // 2. he steps back and waits; the referee's whistle
      { const w0 = placeTo, an = still(w0, w0, runFrom); an[taker] = [seg(w0, w0, runFrom, 'ready', ball)]; if (keeper) an[keeper] = [seg(w0, w0, runFrom, 'ready', ball)];
        W(w0, runFrom, { targets: { [taker]: at(runLen) }, band: { [taker]: runLen > 4.2? B.BAND.JOG : B.BAND.WALK } }, an, 'wait'); }
      // 3. the run-up and the kick: the wall goes up as the ball reaches it (or stands, for a kick driven low)
      { const w0 = runFrom, endAt = arrive.t + 0.3, tw = L + (kick.wallU || 0.45)*(arrive.t - L), an = {};
        wallIds.forEach((id, i) => { const o = 0.05*jitter(p.matchId + 'fj' + e.id, i); an[id] = kick.jump? [seg(w0, w0, tw - 0.42 + o, 'wall', ball), seg(w0, tw - 0.42 + o, tw + 0.38 + o, 'walljump', ball), seg(w0, tw + 0.38 + o, endAt, 'wall', ball)] : [seg(w0, w0, endAt, 'wall', ball)]; });
        if (second) an[second.id] = [seg(w0, w0, L, 'ready', ball)];
        if (keeper) an[keeper] = [seg(w0, w0, L - 1.0, 'ready', ball)];
        W(w0, L - 0.3, { targets: { [taker]: stand }, band: { [taker]: fast? B.BAND.RUN : B.BAND.JOG } }, an, 'run');
        const an2 = {}; for (const id of Object.keys(an)) if (id!==String(keeper)) an2[id] = an[id].map(sg0 => ({ from: sg0.from - (L - 0.3 - w0), to: sg0.to - (L - 0.3 - w0), action: sg0.action, extra: sg0.extra, aim: sg0.aim })).filter(sg0 => sg0.to > 0);
        W(L - 0.3, endAt, { without: [taker, keeper] }, an2, 'kick'); }
      fkSignals.push({ from: runFrom - 0.9, to: runFrom + 0.4, signal: 'whistle' });
      fkSpans.push({ id: e.id, given: G, kickAt: L, arriveAt: arrive.t, goal: arrive.kind==='goal' });   // (the renderer's wider phone camera for a long free kick reads these: John, 5 December 2026, 15:03)
    }
    // ---- stage B3: a penalty ----
    // From the foul to the kick and just after it, in five windows. The award: the referee runs in pointing to the spot,
    // two or three defenders go to him with their arms out, an attacker or two raise theirs, and everyone else starts for the
    // edge of the area. The gathering: everyone but the taker and the goalkeeper outside the area and the arc, ten yards from
    // the spot (Law XIV); the side taking it with two men left back, the other side with one up; the goalkeeper on his line;
    // the taker collects the ball and takes it to the spot. The placing, the wait (he walks back to the end of his run-up and
    // stands; the goalkeeper on his line, feet still), the referee's whistle, the run-up and the kick, as the players come in
    // from the edge of the area for anything that comes back off the goalkeeper or the woodwork.
    for (const pk of penKeys){
      const e = evById[pk.eventId], d = e && e.pen; const kick = keys.slice(pk.idx+1).find(k => k.kind==='launch' && k.fkShot);
      if (!d || !kick || kick.carrier!==pk.carrier) continue;
      const arrive = keys[kick.idx+1]; if (!arrive) continue;
      const att = pk.team, def = other(att), F = d.foulT, L = kick.t, taker = pk.carrier;
      const spot = { x: pk.x, y: pk.y }, gx = arrive.x > 0.5? 1 : 0, sgn = gx? 1 : -1;
      const collect = F + penCollectOf(e), T = penTiming(d, F, L, collect); if (T.placeFrom - collect < 1.6) continue;
      const m = (x, y) => ({ x: Math.max(0.01, Math.min(0.99, x)), y: Math.max(0.02, Math.min(0.98, y)) });
      const at = (dx, dy) => m(gx - sgn*dx/B.PX, 0.5 + dy/B.PY);           // dx metres out from the goal line, dy across (to the y+ side)
      const hh = MD.hashString(p.matchId + ':pk:' + e.id) >>> 0;
      // the places outside the area and the arc: along the edge of the area each side of the D, round the arc, and further back
      const edge = [8.4, 10.6, 12.8, 15.0, 17.2].flatMap(v => [v, -v]).map(v => at(17.6 + 0.5*Math.abs(jitter(p.matchId + 'pe' + e.id, v)), v + 0.4*jitter(p.matchId + 'py' + e.id, v)));
      const arc = [0.42, 0.78].flatMap(a => [a, -a]).map(a => at(11 + 9.9*Math.cos(a), 9.9*Math.sin(a)));
      const deep = [-6, 6, 0, -12, 12].map(v => at(24.5 + 1.5*Math.abs(jitter(p.matchId + 'pd' + e.id, v)), v));
      const slots = edge.concat(arc).concat(deep);
      const keeper = gkOf[def] && !offAt(gkOf[def], F)? gkOf[def] : null, ownKeeper = gkOf[att];
      const men = players.filter(x => x.id!==taker && x.id!==keeper && x.id!==ownKeeper && !offAt(x.id, F));
      // left back: the side taking it keeps two of its defenders near halfway, the other side leaves a forward up
      const backA = men.filter(x => x.teamId===att && x.role==='DEF').slice(0, 2), backD = men.filter(x => x.teamId===def && x.role==='FWD').slice(0, 1);
      const base = {}, band = {};
      backA.forEach((pl, i) => { base[pl.id] = at(42 + 4*i, (i? 1 : -1)*(9 + 4*Math.abs(jitter(p.matchId + 'pb' + e.id, i)))); band[pl.id] = B.BAND.JOG; });
      backD.forEach((pl) => { base[pl.id] = at(48, 6*jitter(p.matchId + 'pf' + e.id, 0)); band[pl.id] = B.BAND.JOG; });
      // the rest take the nearest free place to where each stands now, attackers and defenders alike, nearest first
      const here = anchorsAt(F); const free = slots.slice(); const rest = men.filter(x => !base[x.id]);
      const want = rest.map(pl => { const q = here[pl.id] || spot; return { pl, q }; });
      while (want.length && free.length){ let bi = 0, bj = 0, bd = Infinity;
        for (let i = 0; i < want.length; i++) for (let j = 0; j < free.length; j++){ const dd = Math.hypot((want[i].q.x - free[j].x)*B.PX, (want[i].q.y - free[j].y)*B.PY); if (dd < bd){ bd = dd; bi = i; bj = j; } }
        base[want[bi].pl.id] = free[bj]; band[want[bi].pl.id] = B.BAND.JOG; want.splice(bi, 1); free.splice(bj, 1); }
      if (keeper){ base[keeper] = { x: gx - sgn*0.3/B.PX, y: 0.5 }; band[keeper] = B.BAND.JOG; }   // on his line (not clamped in from it as the others are)
      // the referee: on the edge of the area beside the spot, on the side away from the run-up
      const runSide = (hh >>> 5) % 4===0? 1 : -1;                           // mostly from the taker's left, as a right-footed man comes
      const refStand = at(12.5, -runSide*sgn*9.5);
      // the run-up: from the spot back along the line of the kick, angled to one side (straighter for a long, driven run)
      const h = d.run || 0, ang = runSide*(d.style==='driven'? 0.12 + 0.25*h/100 : 0.35 + 0.3*h/100);
      const kx = gx - spot.x, ky = 0, kl = Math.abs(kx*B.PX) || 1, ca = Math.cos(ang), sa = Math.sin(ang);
      const bx = -(kx*B.PX*ca - ky*sa)/kl, by = -(kx*B.PX*sa + ky*ca)/kl;
      const runStart = m(spot.x + bx*T.runLen/B.PX, spot.y + by*T.runLen/B.PY);
      const stand = kick.sox!==undefined? MD.interactions.standOf(kick) : m(spot.x + bx*0.5/B.PX, spot.y + by*0.5/B.PY);
      const foulAt = e.foulAt || spot;
      const foulEv = p.events.find(x => x.type===EV.FOUL && x.setPiece==="pen" && Math.abs(x.matchSecond - F) < 0.05) || {};
      const W = (from, to, more, anim, phase) => { const targets = Object.assign({}, base, more.targets || {}), bd = Object.assign({}, band, more.band || {}); for (const id of (more.without || [])) delete targets[id];
        windows.push({ from, to, targets, band: bd, anim, kind: 'penalty', phase, tight: {}, ref: more.ref || null, fk: { eventId: e.id, taker, keeper, wall: [], ball: spot, gx, kickAt: L, arriveAt: arrive.t, whistleAt: T.whistleAt, pen: true } }); };
      const seg = (w0, from, to, action, aimAt, extra) => ({ from: from - w0, to: to - w0, action, extra: extra || {}, aim: aimAt });
      // 1. the award: the referee in to the spot pointing; protests and raised arms; the rest walk towards their places
      { const w0 = F + 0.4, an = {}, targets = {}, bnd = {};
        const nearRef = m(spot.x - sgn*1.6/B.PX, spot.y + runSide*1.0/B.PY);
        const protest = players.filter(x => x.teamId===def && x.id!==keeper && !offAt(x.id, F) && x.id!==foulEv.playerId).map(pl => ({ pl, d: here[pl.id]? Math.hypot((here[pl.id].x - foulAt.x)*B.PX, (here[pl.id].y - foulAt.y)*B.PY) : 99 })).sort((a, b) => a.d - b.d).slice(0, 2 + hh % 2).map(o => o.pl.id);
        if (foulEv.playerId && !(e.card >= 0) && !offAt(foulEv.playerId, F) && foulEv.playerId!==keeper) protest.unshift(foulEv.playerId);   // the man who gave it away, when no card is coming
        protest.forEach((id, i) => { const a = 0.8 + 0.9*i; targets[id] = m(nearRef.x + Math.cos(a)*1.8*sgn/B.PX, nearRef.y + Math.sin(a)*1.8/B.PY); bnd[id] = B.BAND.RUN; an[id] = [seg(w0, w0 + 1.2 + 0.25*i, F + 5.2, 'dismay', null, { variant: 2 })]; });
        const cheer = players.filter(x => x.teamId===att && x.id!==taker && x.id!==foulEv.victimId && !offAt(x.id, F) && x.role!=='GK').map(pl => ({ pl, d: here[pl.id]? Math.hypot((here[pl.id].x - foulAt.x)*B.PX, (here[pl.id].y - foulAt.y)*B.PY) : 99 })).sort((a, b) => a.d - b.d).slice(0, 1 + (hh >>> 2) % 2).map(o => o.pl.id);
        cheer.forEach((id, i) => { an[id] = [seg(w0, w0 + 0.3 + 0.3*i, w0 + 2.2 + 0.3*i, 'celebrate', null, { variant: 0 })]; });
        targets[taker] = foulAt; bnd[taker] = B.BAND.SPRINT;
        const slow = {}; for (const id of Object.keys(base)) slow[id] = B.BAND.WALK;
        W(w0, F + 5.6, { targets, band: Object.assign(slow, bnd), ref: { x: nearRef.x, y: nearRef.y, band: B.BAND.SPRINT } }, an, 'award'); }
      // 2. the gathering: to the places; the taker has the ball (from F + PEN_COLLECT) and takes it to the spot
      { const w0 = F + 5.6, an = {}; if (keeper) an[keeper] = [seg(w0, w0 + 3, T.placeFrom, 'ready', spot)];
        if (collect > w0 + 0.3) W(w0, collect, { targets: { [taker]: foulAt }, band: { [taker]: B.BAND.SPRINT }, ref: { x: refStand.x, y: refStand.y, band: B.BAND.JOG } }, an, 'gather');
        const w1 = Math.max(w0, collect), an1 = {}; if (keeper) an1[keeper] = [seg(w1, Math.max(w1, w0 + 3), T.placeFrom, 'ready', spot)];
        // (the close of stage B3: he picks the ball up and carries it to the spot in his hands)
        an1[taker] = [seg(w1, w1, w1 + 0.45, 'pickup', foulAt), seg(w1, w1 + 0.45, T.placeFrom + 0.3, 'carry', spot)];
        handCarries.push({ id: taker, from: w1 + 0.1, held: w1 + 0.45, until: T.placeFrom + 0.3, down: T.placeFrom + 0.85, spot });
        const toSpot = Math.hypot((spot.x - foulAt.x)*B.PX, (spot.y - foulAt.y)*B.PY), carryBand = toSpot > 3.0*Math.max(0.5, T.placeFrom - w1 - 0.6)? B.BAND.RUN : B.BAND.JOG;   // a jog with the ball in his hands; a run when the spot is far and time short
        W(w1, T.placeFrom, { targets: { [taker]: m(spot.x + bx*0.55/B.PX, spot.y + by*0.55/B.PY) }, band: { [taker]: carryBand }, ref: { x: refStand.x, y: refStand.y, band: B.BAND.JOG } }, an1, 'gather'); }
      // 3. down to place it on the spot
      { const w0 = T.placeFrom, an = { [taker]: [seg(w0, w0 + 0.3, T.placeTo, 'place', spot)] }; if (keeper) an[keeper] = [seg(w0, w0, T.placeTo, 'ready', spot)];
        W(w0, T.placeTo, { targets: { [taker]: m(spot.x + bx*0.55/B.PX, spot.y + by*0.55/B.PY) }, band: { [taker]: B.BAND.WALK }, ref: { x: refStand.x, y: refStand.y, band: B.BAND.WALK } }, an, 'place'); }
      // 4. back to the end of his run-up, and the wait; the whistle
      { const w0 = T.placeTo, an = { [taker]: [seg(w0, w0 + T.back, T.runFrom, 'ready', spot)] }; if (keeper) an[keeper] = [seg(w0, w0, T.runFrom, 'ready', spot)];
        W(w0, T.runFrom, { targets: { [taker]: runStart }, band: { [taker]: B.BAND.WALK }, ref: { x: refStand.x, y: refStand.y, band: B.BAND.WALK } }, an, 'wait'); }
      // 5. the run-up and the kick
      { const w0 = T.runFrom, an = {}; if (keeper) an[keeper] = [seg(w0, w0, L - 1.0, 'ready', spot)];
        W(w0, L - 0.3, { targets: { [taker]: stand }, band: { [taker]: T.fast? B.BAND.RUN : B.BAND.JOG }, ref: { x: refStand.x, y: refStand.y, band: B.BAND.WALK } }, an, 'run');
        // as it is struck the men at the edge of the area come in: a few metres towards the spot, the nearest first
        const inTo = {}, inBand = {}; for (const id of Object.keys(base)){ const q = base[id]; if (id===String(keeper)) continue; const dd = Math.hypot((q.x - spot.x)*B.PX, (q.y - spot.y)*B.PY); if (dd > 15) continue; const u = Math.min(0.42, 4.5/Math.max(1, dd)); inTo[id] = m(q.x + (spot.x - q.x)*u, q.y + (spot.y - q.y)*u); inBand[id] = B.BAND.RUN; }
        W(L - 0.3, L, { without: [taker], ref: { x: refStand.x, y: refStand.y, band: B.BAND.WALK } }, {}, 'strike');   // the goalkeeper stays on his line until it is struck
        W(L, arrive.t + 0.5, { targets: inTo, band: inBand, without: [taker, keeper], ref: null }, {}, 'kick'); }
      // 6. after a kick that was not scored: the goalkeeper who saved it, up again, clenches his fists; two of his team-mates
      // nearest the spot raise their arms. (A goal has its celebration; a taker who missed shows it, interactions.js.)
      if (arrive.kind!=='goal'){ const an = {}, w0 = arrive.t + 0.5;
        if (keeper && arrive.save && !arrive.catch) an[keeper] = [seg(w0, arrive.t + 2.1, arrive.t + 3.7, 'celebrate', null, { variant: 0 })];
        players.filter(x => x.teamId===def && x.id!==keeper && base[x.id] && !offAt(x.id, L)).map(pl => ({ pl, dd: Math.hypot((base[pl.id].x - spot.x)*B.PX, (base[pl.id].y - spot.y)*B.PY) })).sort((a, b) => a.dd - b.dd).slice(0, 2)
          .forEach((o, i) => { an[o.pl.id] = [seg(w0, w0 + 0.2*i, w0 + 1.8 + 0.2*i, 'celebrate', null, { variant: 0 })]; });
        windows.push({ from: w0, to: arrive.t + 3.8, targets: {}, band: {}, anim: an, kind: 'penalty', phase: 'after', tight: {}, ref: null, fk: { eventId: e.id, taker, keeper, wall: [], ball: spot, gx, kickAt: L, arriveAt: arrive.t, whistleAt: T.whistleAt, pen: true } }); }
      fkSignals.push({ from: F + 0.35, to: F + 3.2, signal: 'penalty' });
      fkSignals.push({ from: T.whistleAt, to: T.whistleAt + 1.1, signal: 'whistle' });
      fkSpans.push({ id: e.id, given: F, kickAt: L, arriveAt: arrive.t, goal: arrive.kind==='goal', pen: true });
    }
    // ---- stage B4: the penalty shoot-out ----
    // John, 5 December 2026, 18:43: "a special occasion rather than simply a succession of ordinary penalties". After the final
    // whistle both sides gather in the centre circle, on the halfway line with their arms linked, each side together; the
    // goalkeeper facing the first kick goes into goal, the other waits beside the area, the referee stands on the edge of the
    // area. For each kick the taker walks forward from the circle to the area, picks up the ball, carries it to the spot and
    // places it, walks back to his run-up and waits; the whistle, the run-up and the kick, the goalkeeper on his line until it is
    // struck. Then the reaction: a scorer clenches his fists and his side's men in the circle raise their arms; after a miss or a
    // save the other side's do, and a goalkeeper who saved it celebrates. He walks back to his place in the circle as the next man
    // comes forward, and the goalkeepers change over. When it is decided the winners run to their hero (the man who scored the
    // last kick, or the goalkeeper who saw the last one saved or missed) and the losers sink to their knees in the circle.
    const soEvents = p.events.filter(e => e.type===EV.SHOOTOUT_KICK), soShots = p.events.filter(e => e.type===EV.SHOOTOUT_SHOT);
    const soStartEv = p.events.find(e => e.type===EV.PENALTIES), soEndEv = p.events.find(e => e.type===EV.SHOOTOUT_RESULT);
    const soSpans = [];
    if (soEvents.length && soShots.length===soEvents.length && soStartEv && soEndEv){
      const spot0 = soEvents[0].at, gx = spot0.x > 0.5? 1 : 0, sgn = gx? 1 : -1;
      const m = (x, y) => ({ x: Math.max(0.01, Math.min(0.99, x)), y: Math.max(0.02, Math.min(0.98, y)) });
      const at = (dx, dy) => m(gx - sgn*dx/B.PX, 0.5 + dy/B.PY);
      const t0 = soStartEv.matchSecond, H0 = p.teams.home.id, A0 = p.teams.away.id;
      const on = id => !offAt(id, t0);
      const gkH = gkOf[H0] && on(gkOf[H0])? gkOf[H0] : null, gkA = gkOf[A0] && on(gkOf[A0])? gkOf[A0] : null;
      // the line across the centre circle: each side together, half a stride apart, the home side towards y = 0
      const slot = {}; const line = (team, sign) => { const men = teamOf(team).filter(x => on(x.id) && x.id!==(team===H0? gkH : gkA)); men.forEach((pl, i) => { slot[pl.id] = m(0.5 + sgn*0.6/B.PX*(i % 2? 1 : -1)*0.3, 0.5 + sign*(1.2 + 0.78*i)/B.PY); }); };
      line(H0, -1); line(A0, 1);
      const waitSpot = at(0.6, 21.2),   /* the other goalkeeper: on the goal line where the area meets it, outside the area (Law XIV, 1991) */ goalLine = { x: gx - sgn*0.3/B.PX, y: 0.5 }, refStand = at(12.5, -9.5), centre = { x: 0.5, y: 0.5 };
      const keeperFor = side => side==='H'? gkA : gkH;                                       // the goalkeeper facing a kick
      const seg = (w0, from, to, action, aimAt, extra) => ({ from: from - w0, to: to - w0, action, extra: extra || {}, aim: aimAt });
      const base = () => { const b = {}, bd = {}; for (const id of Object.keys(slot)){ b[id] = slot[id]; bd[id] = B.BAND.WALK; } return { b, bd }; };
      const W = (from, to, targets, band, anim, phase, fk, ref) => windows.push({ from, to, targets, band, anim, kind: 'shootout', phase, tight: {}, ref: ref || { x: refStand.x, y: refStand.y, band: B.BAND.WALK }, fk });
      const fkOf = (k, i, L, A, whistleAt) => ({ eventId: k.id, taker: k.playerId, keeper: keeperFor(k.so.side), wall: [], ball: k.at, gx, kickAt: L, arriveAt: A, whistleAt, so: true, n: i + 1 });
      // 1. the gathering, from the final whistle to the first man setting off
      { const { b, bd } = base(); const k0 = keeperFor(soEvents[0].so.side), k1 = k0===gkH? gkA : gkH; if (k0){ b[k0] = goalLine; bd[k0] = B.BAND.RUN; } if (k1){ b[k1] = waitSpot; bd[k1] = B.BAND.RUN; }   /* the keepers may start at the far end: in place before the first kick */
        W(t0 + 0.5, soEvents[0].matchSecond, b, bd, {}, 'gather', fkOf(soEvents[0], 0, soEvents[0].kickAt, soShots[0].matchSecond, soEvents[0].kickAt - 2)); }
      soEvents.forEach((k, i) => {
        const d = k.so, sh = soShots[i], taker = k.playerId, side = d.side, keeper = keeperFor(side), other = keeper===gkH? gkA : gkH;
        const S = k.matchSecond, C = d.collect, kick = keys.find(x => x.kind==='launch' && x.eventId===sh.id), arrive = kick? keys[kick.idx+1] : null; if (!kick || !arrive) return;
        const L = kick.t, A = arrive.t, T = penTiming(d, S, L), spot = k.at, pickAt = k.ballAt || spot;
        const next = soEvents[i+1], endAt = next? next.matchSecond : soEndEv.matchSecond;
        const { b, bd } = base(); if (keeper){ b[keeper] = goalLine; bd[keeper] = B.BAND.JOG; } if (other){ b[other] = waitSpot; bd[other] = B.BAND.JOG; }
        const prev = i > 0? soEvents[i-1].playerId : null; if (prev && slot[prev]){ b[prev] = slot[prev]; bd[prev] = B.BAND.JOG; }   /* the last taker back in the circle before this ball is placed (Law XIV) */
        const fk = fkOf(k, i, L, A, T.whistleAt);
        // the run-up's line (from the spot back along the kick, from the taker's left mostly) and where he stands to strike it
        const h = d.run || 0, runSide = (h % 4===0)? 1 : -1, ang = runSide*(d.style==='driven'? 0.12 + 0.25*h/100 : 0.35 + 0.3*h/100);
        const kx = gx - spot.x, kl = Math.abs(kx*B.PX) || 1, bx = -(kx*B.PX*Math.cos(ang))/kl, by = -(kx*B.PX*Math.sin(ang))/kl;
        const runStart = m(spot.x + bx*T.runLen/B.PX, spot.y + by*T.runLen/B.PY), stand = kick.sox!==undefined? MD.interactions.standOf(kick) : m(spot.x + bx*0.5/B.PX, spot.y + by*0.5/B.PY);
        const keeperAn = keeper? { [keeper]: null } : {};
        const T1 = (from, to, tg, tb, an, phase) => { const tt = Object.assign({}, b, tg), bb = Object.assign({}, bd, tb); W(from, to, tt, bb, an, phase, fk); };
        // the walk forward from the circle
        T1(S, C, { [taker]: pickAt }, { [taker]: B.BAND.JOG }, keeper? { [keeper]: [seg(S, S, C, 'ready', spot)] } : {}, 'walk');
        // he picks it up, carries it to the spot and places it
        const placeFrom = T.placeFrom, placeTo = T.placeTo;
        T1(C, placeTo, { [taker]: m(spot.x + bx*0.55/B.PX, spot.y + by*0.55/B.PY) }, { [taker]: B.BAND.WALK }, Object.assign({ [taker]: [seg(C, C, C + 0.45, 'pickup', pickAt), seg(C, C + 0.45, placeFrom + 0.3, 'carry', spot), seg(C, placeFrom + 0.3, placeTo, 'place', spot)] }, keeper? { [keeper]: [seg(C, C, placeTo, 'ready', spot)] } : {}), 'place');
        handCarries.push({ id: taker, from: C + 0.1, held: C + 0.45, until: placeFrom + 0.3, down: placeFrom + 0.85, spot });
        // back to the end of his run-up; the wait; the whistle; the run-up; the kick
        T1(placeTo, T.runFrom, { [taker]: runStart }, { [taker]: B.BAND.WALK }, Object.assign({ [taker]: [seg(placeTo, placeTo + T.back, T.runFrom, 'ready', spot)] }, keeper? { [keeper]: [seg(placeTo, placeTo, T.runFrom, 'ready', spot)] } : {}), 'wait');
        T1(T.runFrom, L - 0.3, { [taker]: stand }, { [taker]: T.fast? B.BAND.RUN : B.BAND.JOG }, keeper? { [keeper]: [seg(T.runFrom, T.runFrom, L - 1.0, 'ready', spot)] } : {}, 'run');
        { const tt = Object.assign({}, b); delete tt[taker]; W(L - 0.3, L, tt, bd, {}, 'strike', fk); }
        { const tt = Object.assign({}, b); delete tt[taker]; delete tt[keeper]; W(L, A + 0.5, tt, bd, {}, 'kick', fk); }
        // the reaction
        const scored = d.outcome==='goal', an = {}, w0 = A + 0.5, kickSide = side==='H'? H0 : A0, glad = scored? kickSide : (kickSide===H0? A0 : H0);
        if (scored) an[taker] = [seg(w0, w0 + 0.1, w0 + 1.9, 'celebrate', null, { variant: 0 })];
        if (!scored && keeper && arrive.save) an[keeper] = [seg(w0, A + 2.1, A + 3.5, 'celebrate', null, { variant: 0 })];
        const cheer = teamOf(glad).filter(x => slot[x.id] && x.id!==taker); const hh = MD.hashString(p.matchId + ':soc:' + i) >>> 0;
        cheer.filter((x, j) => ((hh >>> j) & 3)!==0).slice(0, 6).forEach((x, j) => { an[x.id] = [seg(w0, w0 + 0.05*j, w0 + 1.6 + 0.05*j, 'celebrate', null, { variant: 0 })]; });
        if (!d.decisive){ const tt = Object.assign({}, b); delete tt[keeper]; tt[taker] = slot[taker] || centre; const bb = Object.assign({}, bd, { [taker]: B.BAND.JOG });
          W(w0, endAt, tt, bb, an, 'after', fk); }
        else {
          // the end: the winners run to their hero; the losers sink to their knees where they stand
          const win = p.official.penaltiesWinnerTeamId, hero = (kickSide===win)? taker : keeper;
          const tt = {}, bb = {}, an2 = {}; const heroAt = (hero===taker)? spot : goalLine;
          teamOf(win).filter(x => on(x.id) && x.id!==hero).forEach((x, j) => { const a = j*0.7, r = 1.1 + 0.45*(j % 3); tt[x.id] = m(heroAt.x - sgn*(1.5 + r*Math.cos(a))/B.PX, heroAt.y + r*Math.sin(a)/B.PY); bb[x.id] = B.BAND.SPRINT;
            an2[x.id] = [seg(w0, w0 + 0.3, endAt + 8, 'celebrate', null, { variant: j < 3? 3 : 1 })]; });
          if (hero) an2[hero] = [seg(w0, w0, endAt + 8, 'celebrate', null, { variant: 0 })];
          teamOf(win===H0? A0 : H0).filter(x => on(x.id)).forEach((x, j) => { if (slot[x.id]){ tt[x.id] = slot[x.id]; bb[x.id] = B.BAND.WALK; } an2[x.id] = [seg(w0, w0 + 0.4 + 0.15*(j % 4), endAt + 8, 'dismay', null, { variant: (j + hh) % 3 })]; });
          W(w0, endAt + 1, tt, bb, an2, 'final', Object.assign({}, fk, { hero, heroAt, winner: win }), { x: refStand.x, y: refStand.y, band: B.BAND.WALK }); }
        fkSignals.push({ from: T.whistleAt, to: T.whistleAt + 1.1, signal: 'whistle' });
        fkSpans.push({ id: k.id, given: C, kickAt: L, arriveAt: A, goal: scored, so: true });
        soSpans.push({ n: i + 1, side, outcome: d.outcome, at: A, score: d.score });
      });
      fkSignals.push({ from: soEndEv.matchSecond - 0.6, to: soEndEv.matchSecond + 1.4, signal: 'whistle' });
    }
    // ---- goal celebrations: four styles, chosen per goal from the seed, bigger for a goal that matters ----
    const goalEvents = p.events.filter(e=>e.type===EV.GOAL);
    for (const gk of goalKeys){
      const restart = keys.slice(gk.idx+1).find(k=>k.kind==='restart');
      let to = restart? restart.t - 0.5 : gk.t + 4.5;
      const ge0 = DBON? p.events.find(e => e.type===EV.GOAL && e.id===gk.eventId) : null, held = !!(ge0 && ge0.confirmAt);   // (Stage D, D-b: a goal the defenders protest is celebrated only once the referee has let it stand)
      if (!held && to - gk.t < 4) continue;   // a goal right before a whistle: no time to celebrate
      const team = gk.team, sk0 = keys[gk.idx - 1], t = held? ge0.confirmAt : (sk0 && sk0.carrier===gk.scorer && downOf(sk0))? Math.max(gk.t, downOf(sk0)) : gk.t;   // (stage C2c: a scorer down after a diving header or an overhead kick celebrates once he is up)
      if (to - t < 2.5) continue;
      const scorer = gk.scorer && byId[gk.scorer]? byId[gk.scorer] : null;
      const targets = {}, band = {}, anim = {}; let hf = null;
      // how much it matters: an equaliser or a lead taken, late in the game, by a side that was behind
      const tally = tt => { let h=0, a=0; for (const g of goalEvents){ if ((g.confirmAt || g.matchSecond)<=tt){ if (g.teamId===H) h++; else a++; } } return { home:h, away:a }; };
      const before = tally(t - 0.5), after = tally(t + 0.5);
      const forH = team===H; const lead = (after.home - after.away)*(forH? 1 : -1), leadBefore = (before.home - before.away)*(forH? 1 : -1);
      const swing = (leadBefore < 0 && lead >= 0) || (leadBefore===0 && lead > 0);
      const late = t > P.regulation.end - 15*60 || t > P.regulation.end;
      const big = swing && late? 2 : (swing || late)? 1 : 0;
      const ge = goalEvents.find(e=>e.id===gk.eventId) || {}; const seed = MD.hashString(p.matchId+':'+(ge.id||t));
      let style = seed % 4;                                      // 0 arms aloft, 1 run to the crowd, 2 knee slide, 3 group hug
      // stage C2d (John, 7 December 2026, 10:08): two more, and a simple choice by the goal. A routine goal mostly high fives (4), or
      // arms aloft or a huddle; a goal that matters (an equaliser or a lead taken, or late) more often the run to the crowd or the knee
      // slide; a late equaliser or winner mostly the knee slide towards the crowd with the team-mates piling in; a spectacular finish
      // (an overhead kick, a diving header, a chip, a shot from range) something expressive; a consolation for a side still two or more
      // behind something subdued (5): a quick high five on the way back. The choice within each is the goal's own number
      const sk = keys[gk.idx-1], fin = sk && sk.kind==='launch' && sk.carrier===gk.scorer? sk.fin : null;
      const fromRange = sk && sk.carrier===gk.scorer && Math.hypot((sk.x - (gk.x > 0.5? 1 : 0))*B.PX, (sk.y - 0.5)*B.PY) >= 24;
      const showy = fin==='bicycle' || fin==='overhead' || fin==='diving' || fin==='chip' || fromRange;
      if (C2DON){ const r = (seed >>> 3) % 100;
        style = lead <= -2? 5 : big===2? (r < 65? 2 : r < 90? 1 : 3) : showy? (r < 40? 1 : r < 75? 2 : 0) : big===1? (r < 35? 2 : r < 60? 1 : r < 80? 3 : 4) : (r < 40? 4 : r < 60? 0 : r < 82? 3 : r < 92? 1 : 2); }
      const span = to - t;
      if (scorer){
        const shot = keys[gk.idx-1]; const sx = shot? shot.x : gk.x, sy = shot? shot.y : gk.y;
        const dir = dirAt(team, t); const sideY = sy < 0.5? 0.14 : 0.86;
        const crowd = { x: Math.max(0.06, Math.min(0.94, sx - dir*0.12)), y: sideY };            // towards the touchline, a little back from the goal
        const huddle = { x: Math.max(0.08, Math.min(0.92, sx - dir*0.16)), y: Math.max(0.2, Math.min(0.8, sy + (sy < 0.5? 0.12 : -0.12))) };
        const mates = teamOf(team).filter(x=>x.id!==scorer.id && x.role!=='GK' && !offAt(x.id, t))
          .map(x=>({ x, d: Math.hypot(anchorsAt(t)[x.id].x - anchorsAt(t)[scorer.id].x, anchorsAt(t)[x.id].y - anchorsAt(t)[scorer.id].y) })).sort((a,b)=>a.d-b.d).slice(0, 3 + big).map(o=>o.x);
        const ring = (c, i, n, r) => ({ x: Math.max(0.03, Math.min(0.97, c.x + r*Math.cos(i/n*Math.PI*2)*0.65)), y: Math.max(0.03, Math.min(0.97, c.y + r*Math.sin(i/n*Math.PI*2))) });
        if (style===1){
          // runs to the supporters with both arms up, the others chasing him; everybody up at the end
          targets[scorer.id] = crowd; band[scorer.id] = B.BAND.SPRINT;
          anim[scorer.id] = [{ from: 0.4, to: 4.2, action: 'celebrate', extra: { variant: 1 } }, { from: 4.2, to: span, action: 'celebrate', extra: { variant: 0 } }];
          mates.forEach((pl,i)=>{ targets[pl.id] = ring(crowd, i, mates.length, 0.03); band[pl.id] = B.BAND.SPRINT; anim[pl.id] = [{ from: 0.8, to: 4.6, action: 'celebrate', extra: { variant: 1 } }, { from: 4.6, to: span, action: 'celebrate', extra: { variant: 3 } }]; });
        } else if (style===2){
          // a short run and the knee slide towards the crowd, the others arriving to pile in
          const slideAt = C2DON? { x: Math.max(0.06, Math.min(0.94, sx - dir*0.07)), y: sy < 0.5? 0.1 : 0.9 } : { x: Math.max(0.06, Math.min(0.94, sx - dir*0.08)), y: sy < 0.5? 0.22 : 0.78 };   // (stage C2d: right up to the supporters)
          targets[scorer.id] = slideAt; band[scorer.id] = B.BAND.SPRINT;
          // (stage C2d: the slide itself is drawn from where he is, not the clock: on his knees once he is within a few metres of the
          // spot and slowing, so it is the last of his run carried on along the ground, and he stops there, arms up: iso-actors.js)
          const kneel = C2DON? Math.max(5.0, Math.min(span - 0.8, 6.2)) : 5.0;   // (stage C2d: time to finish the slide and stay on his knees a moment, arms up, before they pile in)
          anim[scorer.id] = [{ from: 0.4, to: kneel, action: 'celebrate', extra: C2DON? { variant: 2, slideX: slideAt.x, slideY: slideAt.y } : { variant: 2 }, aim: crowd }, { from: kneel, to: span, action: 'celebrate', extra: { variant: 3 } }];
          mates.forEach((pl,i)=>{ targets[pl.id] = ring(slideAt, i, mates.length, 0.028); band[pl.id] = (C2DON && i % 2)? B.BAND.RUN : B.BAND.SPRINT; anim[pl.id] = [{ from: C2DON? 0.7 + 0.35*i : 0.8, to: 4.5, action: 'celebrate', extra: { variant: 1 } }, { from: 4.5, to: span, action: 'celebrate', extra: { variant: 3 } }]; });   // (stage C2d: not all the same way: one flat out, the next at a run, each setting off a moment after the last)
        } else if (style===4 || style===5){
          // stage C2d, high fives: the scorer comes a few steps to meet the nearest of his team-mates, and they meet palm to palm, each
          // standing a stride from the other and facing him (iso-moves.js highfive: the hand 0.37 m in front, so 0.74 m apart); the
          // next comes to him from another side a moment later; the rest arrive and pat him. Subdued (a consolation): one quick high
          // five on the way back to his own half, nobody else
          const back = { x: Math.max(0.1, Math.min(0.9, sx - dir*(style===5? 0.1 : 0.04))), y: Math.max(0.12, Math.min(0.88, sy + (0.5 - sy)*0.35)) };
          const meet = style===5? back : { x: Math.max(0.08, Math.min(0.92, sx - dir*0.05)), y: Math.max(0.14, Math.min(0.86, sy + (sy < 0.5? 0.06 : -0.06))) };
          targets[scorer.id] = meet; band[scorer.id] = style===5? B.BAND.JOG : B.BAND.RUN;
          const at = anchorsAt(t), slots = [], HF = 0.74;   // (where they are meant to be at the goal: the runs themselves are made later)
          const five = style===5? mates.slice(0, 1) : mates.slice(0, 2);
          five.forEach((pl, i) => { const a = at[pl.id]; let ux = (a.x - meet.x)*B.PX, uy = (a.y - meet.y)*B.PY; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
            if (i===1 && slots.length){ const p0 = slots[0]; if (ux*p0.ux + uy*p0.uy > 0.3){ const sg = (p0.ux*uy - p0.uy*ux >= 0)? 1 : -1; const tx = -p0.uy*sg, ty = p0.ux*sg; ux = tx; uy = ty; } }   // (from another side than the first)
            // along the nearer of the two ways across the screen a man is drawn facing (the isometric headings E and W, iso-sprites.js HEADING,
            // in metres on the pitch), so that each, facing the other, has his hand on the line between them
            let best = 0, bd = -2; for (const h of HF_WAYS){ const c = Math.cos(h)*ux + Math.sin(h)*uy; if (c > bd){ bd = c; best = h; } } if (i===1 && slots.length) best = HF_WAYS.find(h => Math.abs(Math.cos(h) - slots[0].ux) > 1e-6) || best; ux = Math.cos(best); uy = Math.sin(best);   // (the second comes to his other side)
            const spot = { x: meet.x + ux*HF/B.PX, y: meet.y + uy*HF/B.PY }; slots.push({ pl, spot, ux, uy }); targets[pl.id] = spot; band[pl.id] = B.BAND.SPRINT; });
          // the moments the palms meet are found once the runs are known (placeHighFives, below): the first time both men are there
          // and still. Until then (and if they never are) they celebrate without one
          anim[scorer.id] = [{ from: 0.4, to: span, action: 'celebrate', extra: { variant: style===5? 3 : 0 } }];
          for (const sl of slots) anim[sl.pl.id] = [{ from: 0.6, to: span, action: 'celebrate', extra: { variant: 1 } }];
          hf = { a: scorer.id, mates: slots.map(sl => ({ id: sl.pl.id, spot: sl.spot })), meet, subdued: style===5 };
          if (style===4) mates.slice(2).forEach((pl, i) => { targets[pl.id] = ring(meet, i + 2, mates.length + 1, 0.03); band[pl.id] = i % 2? B.BAND.RUN : B.BAND.SPRINT; anim[pl.id] = [{ from: 0.9 + 0.3*i, to: 4.4, action: 'celebrate', extra: { variant: 1 } }, { from: 4.4, to: span, action: 'celebrate', extra: { variant: 3 } }]; });
        } else if (style===3){
          // turns and meets his teammates: a huddle
          targets[scorer.id] = huddle; band[scorer.id] = B.BAND.RUN;
          anim[scorer.id] = [{ from: 0.4, to: 2.6, action: 'celebrate', extra: { variant: 1 } }, { from: 2.6, to: span, action: 'celebrate', extra: { variant: 3 } }];
          mates.forEach((pl,i)=>{ targets[pl.id] = ring(huddle, i, mates.length, 0.024); band[pl.id] = B.BAND.SPRINT; anim[pl.id] = [{ from: 0.6, to: 3.0, action: 'celebrate', extra: { variant: 1 } }, { from: 3.0, to: span, action: 'celebrate', extra: { variant: 3 } }]; });
        } else {
          // arms aloft where he stands (a few steps on), the others come to him
          const spot = { x: Math.max(0.06, Math.min(0.94, sx - dir*0.06)), y: Math.max(0.1, Math.min(0.9, sy + (sy < 0.5? 0.05 : -0.05))) };
          targets[scorer.id] = spot; band[scorer.id] = B.BAND.RUN;
          anim[scorer.id] = [{ from: 0.4, to: span, action: 'celebrate', extra: { variant: 0 } }];
          mates.forEach((pl,i)=>{ targets[pl.id] = ring(spot, i, mates.length, 0.026); band[pl.id] = B.BAND.SPRINT; anim[pl.id] = [{ from: 0.8, to: 3.4, action: 'celebrate', extra: { variant: 1 } }, { from: 3.4, to: span, action: 'celebrate', extra: { variant: 3 } }]; });
        }
      }
      // the beaten side: the keeper fetches the ball and shows it; the nearest defender turns away with his hands on his head
      const beaten = gkOf[other(team)]; if (beaten){ targets[beaten] = { x: gk.x, y: gk.y }; band[beaten] = B.BAND.JOG; anim[beaten] = [{ from: 1.2, to: Math.min(span, 5.5), action: 'dismay', extra: { variant: seed % 2? 1 : 0 } }]; }
      const defs = teamOf(other(team)).filter(x=>x.role!=='GK' && !offAt(x.id, t)).map(x=>({ x, d: Math.hypot((anchorsAt(t)[x.id].x - gk.x), (anchorsAt(t)[x.id].y - gk.y)) })).sort((a,b)=>a.d-b.d).slice(0, 1 + (big? 1 : 0)).map(o=>o.x);
      defs.forEach((pl,i)=>{ anim[pl.id] = [{ from: 0.8, to: Math.min(span, 4.5), action: 'dismay', extra: { variant: (seed + i + 1) % 3 } }]; });
      windows.push({ from: t, to, targets, band, anim, kind:'celebration', teamId: team, style, big, focusId: scorer? scorer.id : null, crowd: style===5? 0.6 : (style===2 && C2DON)? 1.15 : 1, hf, tight: hf? Object.fromEntries([hf.a].concat(hf.mates.map(m => m.id)).map(id => [id, true])) : undefined });   // (stage C2d: the crowd as the goal is: quieter for a consolation, louder for the slide in front of them)
    }
    // ---- Stage D, D-a: the offside line, the trap, and the protests ----
    // As the ball is played the defending side's back four stand in a line (the second-last man of that side, the goalkeeper
    // being the last), with the man caught offside beyond it; in a trap the line steps up together from some three metres
    // deeper in the second before. After the whistle the side penalised protests, and after a goal disallowed the defenders
    // are relieved. The record's line (e.line) and his position (e.stood) are the timeline's: the scene stands the men there.
    const incCues = [];
    const downs0 = {};   // (Stage D, D-b: men down after an appeal, an offence behind the referee's back, a confrontation's foul)
    for (const e of incEvents){
      const team = e.teamId, def = other(team), dD = dirAt(def, e.playedAt), att = e.playerId, foul = e.reason==='foul';
      const backs = teamOf(def).filter(x => !offAt(x.id, e.playedAt) && x.id!==gkOf[def] && roleAt(index[x.id], e.playedAt)==='DEF');
      const deeper = x => Math.max(0.02, Math.min(0.98, x + (e.line > 0.5? 1 : -1)*3.2/B.PX));
      const ys = backs.map(x => { const an = anchorsAt(e.playedAt)[x.id]; return an? an.y : 0.5; });
      const sh = e.stood? (e.stood.y - 0.5)*0.35 : 0, Y = i => Math.max(0.08, Math.min(0.92, ys[i] + sh));
      if (!foul && backs.length){
        // (from the moment he has last played the ball himself: a man is not taken away from a ball he is about to pass)
        let t0 = Math.min(e.playedAt - 6.5, e.runFrom!==undefined? e.runFrom : Infinity); for (const k of keys) if (k.kind==='launch' && k.carrier===att && k.t < e.playedAt - 0.5 && k.t + 0.3 > t0) t0 = Math.min(e.playedAt - 1.6, k.t + 0.3);
        // (the line is never behind the ball as it is played: a flick-on is beyond nobody, so the man it is flicked to is beyond the line and the ball)
        const pk = keys.find(k => k.kind==='launch' && Math.abs(k.t - e.playedAt) < 0.06), dA = dirAt(team, e.playedAt), floor = pk? (dA===1? pk.x : 1 - pk.x) + 1.0/B.PX : 0;
        const off = (line, follow, bandB) => ({ att, def, dir: dA, line, margin: 1.7, follow, floor, backs: Object.fromEntries(backs.map(x => [x.id, bandB])) });
        const tg = l => { const o = {}; backs.forEach((x, i) => { o[x.id] = { x: l, y: Y(i) }; }); o[att] = { x: e.stood.x, y: e.stood.y }; return o; };
        if (e.trap){
          windows.push({ from: t0, to: e.playedAt - 1.25, targets: tg(deeper(e.line)), band: { [att]: B.BAND.SPRINT }, anim: {}, kind: 'offside', phase: 'line', incId: e.id, off: off(deeper(e.line), false, B.BAND.RUN) });
          windows.push({ from: e.playedAt - 1.25, to: e.playedAt + 0.15, targets: tg(e.line), band: { [att]: B.BAND.SPRINT }, anim: {}, kind: 'offside', phase: 'trap', incId: e.id, off: off(e.line, true, B.BAND.SPRINT) });
        } else windows.push({ from: t0, to: e.playedAt + 0.15, targets: tg(e.line), band: { [att]: B.BAND.SPRINT }, anim: {}, kind: 'offside', phase: 'line', incId: e.id, off: off(e.line, true, B.BAND.RUN) });
      }
      if (foul && e.keeperId && index[e.keeperId]!==undefined){
        // he comes off his line to claim it, and is bundled over as it is headed in
        const c = { x: e.recv.x + (e.recv.x > 0.5? 0.6 : -0.6)/B.PX, y: e.recv.y };
        windows.push({ from: e.arriveAt - 2.4, to: e.strikeAt + 0.1, targets: { [e.keeperId]: c }, band: { [e.keeperId]: B.BAND.RUN }, anim: {}, kind: 'nogoal', phase: 'claim', incId: e.id });
        incCues.push({ id: e.keeperId, from: e.strikeAt - 0.55, to: e.strikeAt + 0.1, action: 'catch', extra: { aimX: e.recv.x, aimY: e.recv.y, contact: e.strikeAt, z: (e.from && e.from.z) || 0.6 } }, { id: e.keeperId, from: e.strikeAt + 0.1, to: e.strikeAt + 2.4, action: 'getup', extra: {} });
      }
      // the protests: the man penalised and the nearest of his team-mates; after a goal disallowed the defenders' relief
      const seed = MD.hashString(p.matchId + ':inc:' + e.id), w0 = (e.decideAt || e.whistleAt) + 0.15, span = e.type===EV.NO_GOAL? 5.2 : 2.4;   // (Stage D, D-b: after a consultation, from its decision)
      const near = (tid, n, ex) => teamOf(tid).filter(x => !offAt(x.id, w0) && x.id!==ex && x.id!==gkOf[tid]).map(x => ({ x, d: Math.hypot(anchorsAt(w0)[x.id].x - anchorsAt(w0)[att].x, anchorsAt(w0)[x.id].y - anchorsAt(w0)[att].y) })).sort((a, b) => a.d - b.d).slice(0, n).map(o => o.x.id);
      const anim = { [att]: [{ from: 0.1, to: span, action: 'dismay', extra: { variant: e.type===EV.NO_GOAL? 2 : seed % 2? 2 : 0 } }] };
      if (e.type===EV.NO_GOAL){ near(team, 2, att).forEach((id, i) => { anim[id] = [{ from: 0.4 + 0.3*i, to: span, action: 'dismay', extra: { variant: 2 } }]; });
        near(def, 2, null).forEach((id, i) => { anim[id] = [{ from: 0.5 + 0.4*i, to: 2.6 + 0.4*i, action: 'celebrate', extra: { variant: 0 } }]; }); }
      const cr = incCarries.find(c => c.id===e.takerId && Math.abs(c.held - ((e.decideAt || e.whistleAt) + 4.6)) < 0.01), tg = {}, bd = {};
      if (e.type===EV.NO_GOAL && cr){ tg[cr.id] = cr.inNet; bd[cr.id] = B.BAND.RUN; }
      windows.push({ from: w0, to: e.type===EV.NO_GOAL && cr? cr.held : w0 + span, targets: tg, band: bd, anim, kind: e.type===EV.NO_GOAL? 'nogoal' : 'offside', phase: 'protest', incId: e.id });
      // (Stage Q, Q-b2, Q19: the man who takes the free kick comes to the ball where it lies, a stride on his own goal's side of it,
      // goes down to put it on its spot, and stands up to play it)
      { const q = offsidePlace[e.id]; if (q && e.type===EV.OFFSIDE && index[e.takerId]!==undefined){ const back = dirAt(def, e.restartAt)===1? -1 : 1, st = { x: Math.max(0.005, Math.min(0.995, e.spot.x + back*0.6/B.PX)), y: e.spot.y };
          // (he makes his way to it in the time there is: at a walk when it is near, a jog or a run when it is not, from about where his
          // place in the side's shape has him, so that he gets to it as he is to put it down and not seconds before)
          const f0 = w0 + 0.2;
          windows.push({ from: f0, to: q.placeTo, targets: { [e.takerId]: st }, band: { [e.takerId]: B.BAND.RUN }, by: { [e.takerId]: q.placeFrom - 0.3 }, anim: { [e.takerId]: [{ from: q.placeFrom - f0, to: q.placeTo - f0, action: 'place', extra: {}, aim: { x: e.spot.x, y: e.spot.y } }] }, kind: 'offside', phase: 'place', incId: e.id }); } }
      if (e.type===EV.NO_GOAL && cr) windows.push({ from: cr.held, to: cr.down, targets: { [cr.id]: { x: cr.spot.x + (cr.spot.x > 0.5? 0.4 : -0.4)/B.PX, y: cr.spot.y } }, band: { [cr.id]: B.BAND.JOG }, anim: { [cr.id]: [{ from: 0, to: cr.down - cr.held, action: 'carry', extra: {} }] }, kind: 'nogoal', phase: 'carry', incId: e.id });
    }
    // ---- Stage D, D-b: the referee and his linesman, appeals, confrontations ----
    // A consultation: the referee runs to his linesman (where the timeline has them meet), two or three of the side that wants the
    // decision go after him and stop a few strides off, appealing; the rest hold their places. A confrontation: the man the record
    // names squares up to the offender, two of each side come in round them, pushing, and the referee runs in and stands between
    // them (then shows the record's card). An offence behind the referee's back: the offender goes to the man he strikes, away from
    // the ball, who goes down; the linesman's flag. A penalty appeal: the man goes down under the challenge and appeals with his
    // team-mates. Each from the record's incident, each on the pitch then.
    const dbCues = [], dbSignals = [];
    const nearPt = (tid, n, pt, t, ex) => teamOf(tid).filter(x => !offAt(x.id, t) && x.id!==gkOf[tid] && !(ex || []).includes(x.id) && anchorsAt(t)[x.id]).map(x => ({ id: x.id, d: Math.hypot((anchorsAt(t)[x.id].x - pt.x)*B.PX, (anchorsAt(t)[x.id].y - pt.y)*B.PY) })).sort((a, b) => a.d - b.d).slice(0, n).map(o => o.id);
    for (const e of dbEvents){
      if (e.type===EV.CONSULT){
        const inner = e.meet.y? -1 : 1, rx = e.meet.x, ring = { x: rx + (rx > 0.5? -1 : 1)*1.0/B.PX, y: e.meet.y + inner*6.5/B.PY }, span = e.decideAt - e.startAt;
        // (Stage Q, Q-d3, Q23; John, 24 December 2026: the man who has the ball stays with it. When he was one of the two nearest he ran over
        // to protest and took it with him, up to 72 m, and it was back where it had been for the free kick. The next nearest goes.)
        const struck = e.subject==='red'? dbEvents.find(x => x.type===EV.OFF_BALL && x.recordId===e.recordId) : null;
        const prot = nearPt(e.teamId, (e.subject==='goal' || e.subject==='nogoal' || e.subject==='appeal')? 3 : 2, e.where, e.startAt, [e.subject==='red'? e.playerId : null, struck? struck.holderId : null]);
        const targets = {}, band = {}, anim = {};
        prot.forEach((id, i) => { targets[id] = { x: Math.max(0.02, Math.min(0.98, ring.x + (i - (prot.length - 1)/2)*1.6/B.PX)), y: ring.y + (i % 2)*0.9*inner/B.PY }; band[id] = B.BAND.RUN; anim[id] = [{ from: 0.8 + 0.3*i, to: span + 0.4, action: 'dismay', extra: { variant: 2 }, aim: { x: rx, y: e.meet.y } }]; });
        windows.push({ from: e.startAt, to: e.decideAt + 0.5, targets, band, anim, kind: 'consult', phase: 'consult', incId: e.id, consult: e, ref: { x: rx, y: e.meet.y? 0.975 : 0.025, band: e.subject==='red'? B.BAND.SPRINT : B.BAND.RUN } });   // (to a linesman who saw what he did not, from wherever play had taken him: at a sprint)
        if (e.subject==='penalty'){ const w0 = e.calledAt || e.startAt - 1.4; dbSignals.push({ from: w0 + 0.3, to: w0 + 1.1, signal: 'whistle' }); }
      }
      else if (e.type===EV.CONFRONTATION && index[e.playerId]!==undefined && index[e.otherId]!==undefined){
        const a = e.playerId, b = e.otherId, at = e.at, t0 = e.startAt, span = e.until - t0, dy = at.y < 0.5? 1 : -1, sideB = byId[b].teamId, sideA = byId[a].teamId;
        const targets = { [a]: { x: at.x, y: at.y }, [b]: { x: at.x, y: Math.max(0.02, Math.min(0.98, at.y + dy*0.85/B.PY)) } }, band = { [a]: B.BAND.WALK, [b]: B.BAND.SPRINT };
        const anim = { [a]: [{ from: 0.4, to: 2.3, action: 'squareup', extra: {}, aim: targets[b] }, { from: 2.3, to: 2.9, action: 'push', extra: {}, aim: targets[b] }, { from: 2.9, to: span, action: 'squareup', extra: {}, aim: targets[b] }],
          [b]: [{ from: 0.9, to: 1.5, action: 'squareup', extra: {}, aim: at }, { from: 1.5, to: 2.1, action: 'push', extra: {}, aim: at }, { from: 2.1, to: span, action: 'squareup', extra: {}, aim: at }] };
        const mB = nearPt(sideB, 2, at, t0, [b, e.victimId]), mA = nearPt(sideA, 2, at, t0, [a]);
        mB.concat(mA).forEach((id, i) => { const ang = (sideB===byId[id].teamId? 0.9 : -0.9)*dy + (i % 2? 0.6 : -0.6), rr = 1.9 + 0.3*(i % 2); targets[id] = { x: Math.max(0.02, Math.min(0.98, at.x + Math.sin(ang)*rr/B.PX)), y: Math.max(0.02, Math.min(0.98, at.y + dy*0.42/B.PY + Math.cos(ang)*rr*dy/B.PY)) }; band[id] = B.BAND.SPRINT;
          anim[id] = [{ from: 1.6 + 0.35*i, to: span, action: i % 3===1? 'push' : 'dismay', extra: { variant: 2 }, aim: at }]; });
        windows.push({ from: t0, to: e.until, targets, band, anim, kind: 'confront', phase: 'confront', incId: e.id, ref: { x: at.x, y: Math.max(0.02, Math.min(0.98, at.y + dy*0.42/B.PY)) - dy*0.5/B.PY, band: B.BAND.SPRINT }, tight: { [a]: true, [b]: true } });
        if (e.victimId && index[e.victimId]!==undefined && e.victimId!==b){ (downs0[e.victimId] = downs0[e.victimId] || []).push([t0 - 0.8, t0 + 3.4]); dbCues.push({ id: e.victimId, from: t0 - 0.8, to: t0 + 3.4, action: 'dismay', extra: { variant: 1 } }, { id: e.victimId, from: t0 + 3.4, to: t0 + 4.3, action: 'getup', extra: {} }); }
        dbSignals.push({ from: t0 + 2.0, to: Math.max(t0 + 2.6, e.until - 3.9), signal: 'separate' });
      }
      else if (e.type===EV.OFF_BALL && index[e.playerId]!==undefined && index[e.victimId]!==undefined){
        const Ti = e.matchSecond, off = e.playerId, vic = e.victimId, at = e.where, side = at.y < 0.5? 1 : -1;
        windows.push({ from: Ti - 8.5, to: Ti + 0.3, targets: { [off]: { x: at.x, y: Math.max(0.02, Math.min(0.98, at.y + side*0.7/B.PY)) }, [vic]: { x: at.x, y: at.y } }, band: { [off]: B.BAND.RUN, [vic]: B.BAND.RUN }, anim: {}, kind: 'offball', phase: 'strike', incId: e.id });   // (they come together away from the ball as play goes on)
        dbCues.push({ id: off, from: Ti - 0.35, to: Ti + 0.25, action: 'push', extra: {}, aimX: at.x, aimY: at.y });
        (downs0[vic] = downs0[vic] || []).push([Ti + 0.1, e.whistleAt + 5]); dbCues.push({ id: vic, from: Ti + 0.1, to: e.whistleAt + 5, action: 'dismay', extra: { variant: 1 } }, { id: vic, from: e.whistleAt + 5, to: e.whistleAt + 6, action: 'getup', extra: {} });
        dbSignals.push({ from: e.whistleAt - 0.1, to: e.whistleAt + 0.9, signal: 'whistle' });
      }
      else if (e.type===EV.APPEAL && index[e.playerId]!==undefined){
        const f = e.fallAt, att = e.playerId;
        (downs0[att] = downs0[att] || []).push([f, f + 1.3]);
        dbCues.push({ id: att, from: f, to: f + 1.3, action: 'dismay', extra: { variant: 1 } }, { id: att, from: f + 1.3, to: f + 2.1, action: 'getup', extra: {} });
        if (!e.consulted) dbCues.push({ id: att, from: f + 2.1, to: f + 4.0, action: 'dismay', extra: { variant: 2 } });
        if (e.defenderId && index[e.defenderId]!==undefined) dbCues.push({ id: e.defenderId, from: f - 0.4, to: f + 0.3, action: 'lunge', extra: {}, aimX: e.at.x, aimY: e.at.y });
        nearPt(e.teamId, 2, e.at, f, [att]).forEach((id, i) => dbCues.push({ id, from: f + 0.5 + 0.3*i, to: f + 3.2, action: 'dismay', extra: { variant: 2 } }));
      }
      else if (e.type===EV.DECISION){ if (e.decision==='playon') dbSignals.push({ from: e.matchSecond, to: e.matchSecond + 2.2, signal: 'playon' }); else if (e.decision==='stands') dbSignals.push({ from: e.matchSecond, to: e.matchSecond + 2.4, signal: 'goal' }); }
    }
    // Stage D, D-c (John, 10 December 2026): players returning to their places after a stoppage. When a consultation or a confrontation
    // is over, the men who were in it go back towards their places at a jog (they had sprinted back, and most were still running when play
    // restarted), arriving by the restart where there is time and never holding it up: the return ends just before the restart, the men
    // who take it or are in the first moves of play after it are left to it, and nobody being substituted, injured or sent off is moved. The restart itself is where it always was.
    if (DCON){
      const RESTART = [EV.FREE_KICK, EV.PENALTY, EV.KICK_OFF, EV.GOAL_KICK, EV.THROW_IN, EV.CORNER, EV.PASS], back = [];
      for (const w of windows){ if ((w.kind!=='consult' && w.kind!=='confront') || !w.targets) continue;
        const restart = p.events.find(x => x.matchSecond > w.to + 0.1 && RESTART.includes(x.type)); if (!restart) continue;
        const nextW = windows.reduce((m, x) => (x!==w && x.from > w.to - 0.01)? Math.min(m, x.from) : m, Infinity), until = Math.min(restart.matchSecond - 0.2, nextW - 0.05);
        if (until - w.to < 1.2) continue;
        const busy = new Set(p.events.filter(x => ((x.type===EV.SUBSTITUTION || x.type===EV.INJURY || x.type===EV.SENT_OFF || x.type===EV.CARD) && x.matchSecond >= w.to - 1 && x.matchSecond <= until + 6)
          || (x.matchSecond > w.to && x.matchSecond <= until + 8)).flatMap(x => [x.playerId, x.onId, x.toPlayerId]).filter(Boolean));   // (and anyone on the ball, or passed to, from the restart on: the play needs him where it puts him)
        const A = anchorsAt(until), targets = {}, band = {};
        for (const id of Object.keys(w.targets)){ if (offAt(id, until) || id===restart.playerId || busy.has(id) || !A[id]) continue; targets[id] = { x: A[id].x, y: A[id].y }; band[id] = B.BAND.JOG; }
        if (Object.keys(targets).length) back.push({ from: w.to + 0.01, to: until, targets, band, anim: {}, kind: 'return', phase: 'return', incId: w.incId });
      }
      windows.push(...back);
    }
    windows.sort((a,b)=>a.from-b.from);
    const windowAt = t => { const i = lastIndex(windows, t, w=>w.from); const w = i>=0? windows[i] : null; return (w && t<=w.to)? w : null; };

    // ---- the context the planner, trajectories and interactions share ----
    const offTimeOf = id => offTime[id]===undefined? null : offTime[id];
    const offTimeIdx = players.map(pl=>offTimeOf(pl.id));
    const offAtIdx = SUBS? ((i, t) => offAt(players[i].id, t)) : ((i, t) => offTimeIdx[i]!==null && t >= offTimeIdx[i]);
    // Stage B2 (John: a save with "an appropriate dive, hand contact and subsequent recovery"): a goalkeeper who has dived for a
    // parry, or been beaten by a shot, stays down where he landed and gets up there, before he moves again (he used to be drawn
    // running from the moment the getting-up began). From the moment of the save (or of being beaten) to the end of getting up.
    const downs = {};
    if (!(MD.STYLE && MD.STYLE.b2===false)) for (let i=0;i<keys.length;i++){ const k = keys[i], pk = keys[i-1];
      if (k.kind==='arrive' && k.save && !k.catch && k.carrier) (downs[k.carrier] = downs[k.carrier] || []).push([k.t, k.t + 1.9]);
      else if (pk && pk.kind==='launch' && pk.shot && (k.kind==='goal' || k.post || k.line)){ const gk = k.keeper || gkOf[other(pk.team)]; if (gk) (downs[gk] = downs[gk] || []).push([k.t, k.t + 1.9]); } }
    for (const e of incEvents) if (e.reason==='foul' && e.keeperId) (downs[e.keeperId] = downs[e.keeperId] || []).push([e.strikeAt + 0.1, e.strikeAt + 2.4]);   // (Stage D: a goalkeeper bundled over stays down, then gets up)
    for (const e of injuries) (downs[e.playerId] = downs[e.playerId] || []).push([e.matchSecond, e.until - (e.leaves? 8 : 2)]);   // (Stage S, S-d: a man injured stays down where he fell, then gets up)
    for (const id of Object.keys(downs0)) (downs[id] = downs[id] || []).push(...downs0[id]);   // (Stage D, D-b)
    // (Stage Q, Q-b2: a man down after a diving header or an overhead kick stays where he came down until he is up, whatever
    // begins meanwhile. A corner won off his header now begins to be set while he is still on the ground, and its window, the
    // later one, had him sliding to his place in it as he got up)
    if (QB2ON) for (const k of keys){ const end = downOf(k); if (end) (downs[k.carrier] = downs[k.carrier] || []).push([k.t + (k.fin==='diving'? 0.5 : 0.05), end]); }
    const downAt = (id, t) => { const l = downs[id]; if (!l) return false; for (const d of l) if (t >= d[0] && t <= d[1]) return true; return false; };
    const halts = SUBS? p.events.filter(e => e.type===EV.STOPPAGE).map(e => [e.matchSecond, e.until]) : [];
    // (Stage Q, Q-b4: the camera's short cuts, listed here because the linesmen's flags are timed by them; the rest is by frameAt, below)
    const shots = [];
    if (QB4ON){
      for (const e of incEvents){ if (e.flagAt===null || e.flagAt===undefined || !e.stood || e.reason==='foul') continue; const line = e.stood.x > 0.5? 0 : 1;
        if (e.type===EV.NO_GOAL && e.intoNet) shots.push({ id: 'flag:' + e.id, kind: 'flag', from: e.intoNet + 0.25, to: e.intoNet + 2.85, line, eventId: e.id });
        else if (e.type===EV.OFFSIDE) shots.push({ id: 'offside:' + e.id, kind: 'offside', from: e.whistleAt - 0.2, to: e.whistleAt + 1.6, line, phone: true, ifOut: true, eventId: e.id }); }
      if (SUBS){ let busyTo = -1; for (const e of p.events){ if (e.type!==EV.SUBSTITUTION || e.why==='half-time' || e.matchSecond - 0.5 < busyTo) continue;   // (a second change in the same stoppage keeps the frame it had)
        shots.push({ id: 'off:' + e.id, kind: 'off', from: e.matchSecond - 0.5, to: e.matchSecond + 3.4, who: e.playerId, phone: true, eventId: e.id }, { id: 'on:' + e.id, kind: 'on', from: e.matchSecond + 3.4, to: e.matchSecond + 9, who: e.onId, phone: true, eventId: e.id }); busyTo = e.matchSecond + 9; } }
      shots.sort((a, b) => a.from - b.from);
      for (let i = shots.length - 1; i > 0; i--) if (shots[i].from < shots[i - 1].to){ if (shots[i - 1].eventId===shots[i].eventId) shots[i - 1].to = shots[i].from; else shots.splice(i, 1); }   // (never two at once: the earlier one is kept)
    }
    const shotFor = eventId => shots.find(s => s.eventId===eventId) || null;
    const subMoments = SUBS? p.events.filter(e => (e.type===EV.SUBSTITUTION && e.why!=='half-time') || e.type===EV.INJURY).map(e => e.type===EV.INJURY? { from: e.matchSecond, to: e.until - 3, who: [[e.playerId, 'hard']] } : { from: e.matchSecond - 0.5, to: e.matchSecond + 9, who: [[e.onId, 'hard'], [e.playerId, 'must']] }) : [];
    // Stage Q, Q-c2: every field the planner adds to ctx on first use (behaviour.js: foulsBy, takeOnDef, qb4Free, qb1Off, qb1Pace) is
    // declared here, empty, so ctx has the same shape in every match and the browser keeps its fastest code for the match code
    // (Q-c1 profile: the shape differed with the order of first use, and the code was thrown away again and again). The planner
    // treats an empty field exactly as a missing one, so nothing it does changes.
    const CARRY_AT = (opts && opts.carry && end <= P.regulation.half + 1)? P.regulation.half - 60 : null;   // (a first half: keep the carry-over a minute before half-time)
    const ctx = { foulsBy: null, takeOnDef: null, qb4Free: null, qb1Off: null, qb1Pace: null, carryAt: CARRY_AT, resume: (opts && opts.resume) || null, carryOut: null, resumed: false, resumeWhy: null, carryWhy: null, p, events: p.events, players, index, byId, H, A, other, gkOf, keys, carries, windows, windowAt, downAt, cutTimes: kickCuts, setCuts, cutFloor, end, anchorsAt, roleAt, offAt, offAtIdx, offTimeOf, offSpot,
      leaveBy: QB4SUBS? (id => leaveWin[id] || null) : null,
      haltAt: SUBS? (t => halts.some(h => t >= h[0] && t <= h[1])) : null, isOnIdx: SUBS? ((i, t) => !offAt(players[i].id, t)) : null, walkOff: SUBS? (id => outTime[id]!==undefined || onTime[id]!==undefined) : null,
      extraCues: (SUBS || incCues.length || dbCues.length)? incCues.concat(dbCues, SUBS? injuries.flatMap(e => { const up = e.until - (e.leaves? 8 : 2); return [{ id: e.playerId, from: e.matchSecond, to: up - 1.2, action: 'dismay', extra: { variant: 1 } }, { id: e.playerId, from: up - 1.2, to: up, action: 'getup', extra: {} }]; }) : []) : null, dirAt, attackAt, lastIndex };
    ctx.ballAt = t => MD.interactions.ballAt(ctx, t);
    ctx.roleSetAt = setAt;   // stage C2c: the planner looks the roles of a step up once (roleAt(i, t) is setAt(t).roles[id] || the man's own role)
    ctx.lineFree = throwSpans.length? ((id, t) => { for (const x of throwSpans) if (x.id===id && t >= x.from && t <= x.to) return true; return false; }) : null;   // stage C2b: the thrower, off the pitch over the touchline
    ctx.throwAt = throwCarries.length? (t => { for (const c of throwCarries) if (t >= c.from - 1.0 && t <= c.until + 0.2) return c; return null; }) : null;   // stage C2b: a throw-in being taken (opponents stand off it)
    // bookings: the referee walks to the offender and shows the card beside him; the offender stands and takes it
    // fouls: the offender runs at the man on the ball and brings him down where the ball is; the victim goes down
    const fouls = p.events.filter(e=>e.type===EV.FOUL && e.playerId!==null && e.playerId!==undefined && index[e.playerId]!==undefined && e.at).map(e=>{ const b = ctx.ballAt(e.matchSecond - 0.05); return { t: e.matchSecond, from: e.matchSecond - (e.handball? 0 : (byId[e.playerId].role==='GK' && !(MD.STYLE && MD.STYLE.b2===false))? 4.4 : 3.2),   /* stage B2: a goalkeeper comes out of his area for it, so he sets off sooner */ to: e.matchSecond + 0.3, x: e.at.x, y: e.at.y, playerId: e.playerId, victimId: e.setPiece? (e.handball? null : (e.victimId!==undefined && e.victimId!==null && index[e.victimId]!==undefined? e.victimId : null)) : ((b.carrier && b.carrier!==e.playerId)? b.carrier : null), handball: !!e.handball, mild: !!e.mild }; });   /* (mild: Stage D, D-b, a bookable foul: a trip, not a slide) */
    const foulAt = t => { const i = lastIndex(fouls, t, f=>f.from); const f = i>=0? fouls[i] : null; return (f && t<=f.to)? f : null; };
    const cards = p.events.filter(e=>e.type===EV.CARD && e.playerId!==null && e.playerId!==undefined && index[e.playerId]!==undefined).map(e=>{ const f = fouls.filter(x=>x.playerId===e.playerId && x.t <= e.matchSecond && e.matchSecond - x.t < 8).pop(); return { from: Math.max(e.matchSecond - 4.5, f? f.t + 0.7 : -1), to: e.matchSecond + (e.second? 3.4 : 2.7), playerId: e.playerId, t: e.matchSecond }; });
    const cardAt = t => { const i = lastIndex(cards, t, c=>c.from); const c = i>=0? cards[i] : null; return (c && t<=c.to)? c : null; };
    ctx.fouls = fouls; ctx.foulAt = foulAt; ctx.cardAt = cardAt;
    // Stage Q, Q-b1, second iteration: a man standing for his card, or down (on his knees after being fouled or brought down,
    // or hurt), keeps his ground: a man walking past goes round him, and the man on the ball goes by him (trajectories.js),
    // where they used to push him along the grass in his gesture. Goalkeepers down after a save are left as they were.
    ctx.stoodAt = (id, t) => { const c = cardAt(t); if (c && c.playerId===id) return true; if (byId[id].role!=='GK' && downAt(id, t)) return true;
      const i = lastIndex(fouls, t, f=>f.from); for (let j = i; j >= 0 && j > i - 3; j--){ const f = fouls[j]; if (f.victimId===id && t >= f.t + 0.05 && t <= f.t + 2.4) return true; } return false; };
    ctx.c1 = !(MD.STYLE && (MD.STYLE.c1===false || MD.STYLE.b2===false));   
    ctx.c2 = C2ON;   // stage C2a
    ctx.c2d = C2ON && !(MD.STYLE && MD.STYLE.c2d===false);   // stage C2d   // stage C1 switched on (it builds on B2: with B2 off, the pictures of the earlier stages)
    ctx.qb1 = (MD.stageDOn? MD.stageDOn() : true) && !(MD.STYLE && MD.STYLE.qb1===false);   // Stage Q, Q-b1 (John, 12 December 2026): natural movement (trajectories.js, behaviour.js)
    ctx.qb4 = QB4ON && !(MD.STYLE && MD.STYLE.qb4Onside===false);   // Stage Q, Q-b4 (V12 / Q9): a man a pass is for times his run to be onside as it is played (behaviour.js)
    // stage C1, a man taken on: from jockeyFrom the defender backs off in front of him; at the moment they meet the attacker
    // cuts past (the defender lunges, is left, and turns to chase back), turns back with it, or is tackled (the TACKLE does that)
    const takeOns = p.events.filter(e => e.type===EV.TAKE_ON && index[e.playerId]!==undefined && index[e.defenderId]!==undefined && e.at)
      .map(e => ({ t: e.matchSecond, from: e.jockeyFrom!==undefined? e.jockeyFrom : e.matchSecond - 1.5, to: e.matchSecond + (e.outcome==='beat'? 2.6 : 0.6), x: e.at.x, y: e.at.y, playerId: e.playerId, defenderId: e.defenderId, outcome: e.outcome, side: e.side || 1, teamId: e.teamId }))
      .sort((a, b) => a.from - b.from);
    ctx.takeOns = takeOns; ctx.takeOnAt = t => { for (let i = lastIndex(takeOns, t, x => x.from); i >= 0 && i >= lastIndex(takeOns, t - 4.5, x => x.from); i--){ const x = takeOns[i]; if (t <= x.to) return x; } return null; };
    const traj = MD.trajectories.build(ctx);
    // stage C2c, the chip (timeline.js finishes): the foot under the ball, which rises some three metres and drops behind the keeper
    for (const k of keys){ if (k.kind==='launch' && k.fin==='chip'){ const r = MD.seededRandom(MD.hashString(p.matchId + ':chip:' + k.eventId)); k.apex = (2.6 + 0.6*r())/3; k.peak = 0.9; } }
    MD.interactions.controlTimes(ctx, traj);
    // stage C2a: a ball met on the chest or the thigh only where he is there to meet it as it comes (within half a metre, on
    // time, and all but still); otherwise it comes down and bounces to him as other long balls do
    if (controls.length){ for (const k of keys){ if (!k.c2c) continue; const at = traj.at(index[k.carrier], k.t), was = traj.at(index[k.carrier], k.t - 0.3), late = (k.controlT||k.t) > k.t + 0.05;
      const moving = at && was && Math.hypot((at.x - was.x)*B.PX, (at.y - was.y)*B.PY)/0.3 > 1.5;   // (and set for it: a man still moving on as it comes would slide in a standing pose)
      if (late || !at || moving || Math.hypot((at.x - k.x)*B.PX, (at.y - k.y)*B.PY) > 0.5){ const pk = keys[k.idx - 1]; if (pk && pk.kind==='launch') pk.c2 = { m: 'b', a: 0.7 }; k.z1 = 0;
        const c = controls.find(x => x.t===k.t && x.playerId===k.carrier); if (c){ c.kind = 'bounce'; c.t = pk? pk.t + (k.t - pk.t)*bounceUa(0.7) : k.t; } delete k.c2c; } } }
    // stage C1: a take-on is drawn as one only where the defender did get to his man (within three and a half metres as they
    // meet); otherwise the run with the ball goes on past him and no feint, lunge or turn is shown
    for (const x of takeOns){ const di = ctx.takeOnDef && ctx.takeOnDef[x.t]; if (di!==undefined && players[di]) x.defenderId = players[di].id; }   // the man who did meet him
    ctx.takeOns = takeOns.filter(x => { if (x.outcome==='tackled') return true; const a = traj.at(index[x.defenderId], x.t), b = ctx.ballAt(x.t);
      const g = dirAt(byId[x.defenderId].teamId, x.t)===1? 0 : 1, a0 = traj.at(index[x.defenderId], x.t - 0.5), b0 = ctx.ballAt(x.t - 0.5);   // and was goal-side of the ball as they met
      return Math.hypot((a.x - b.x)*B.PX, (a.y - b.y)*B.PY) < 3.5 && Math.abs(a0.x - g) < Math.abs(b0.x - g) + 0.5/B.PX; });
    // stage C2d, the high fives: for each pair in turn, the first moment (from a second and a quarter after the goal, and after the
    // last pair) both men are on their spots, a stride apart, and still: the palms meet then, at phase one half of a 0.7 s high five
    // (iso-moves.js highfive: its contact picture), each facing the other. If that moment never comes they celebrate without it
    for (const w of windows){ if (!w.hf) continue; const ia = index[w.hf.a]; let after = w.from + 1.25; const segA = [];
      for (const m of w.hf.mates){ const ib = index[m.id]; if (ia===undefined || ib===undefined) continue; let T = null;
        for (let t = after; t < w.to - 0.5; t += 0.05){ const a = traj.at(ia, t), b = traj.at(ib, t), a0 = traj.at(ia, t - 0.15), b0 = traj.at(ib, t - 0.15); if (!a || !b || !a0 || !b0) continue;
          const va = Math.hypot((a.x - a0.x)*B.PX, (a.y - a0.y)*B.PY)/0.15, vb = Math.hypot((b.x - b0.x)*B.PX, (b.y - b0.y)*B.PY)/0.15, g = Math.hypot((a.x - b.x)*B.PX, (a.y - b.y)*B.PY);
          if (va < 0.5 && vb < 0.5 && g > 0.62 && g < 0.86){ const a2 = traj.at(ia, t + 0.4), b2 = traj.at(ib, t + 0.4), a3 = traj.at(ia, t + 0.3), b3 = traj.at(ib, t + 0.3); const g2 = a2 && b2? Math.hypot((a2.x - b2.x)*B.PX, (a2.y - b2.y)*B.PY) : 0;
            let still = !!(a3 && b3); for (let u = t + 0.1; still && u <= t + 0.7; u += 0.1){ const au = traj.at(ia, u), bu = traj.at(ib, u); if (!au || !bu || Math.hypot((au.x - a2.x)*B.PX, (au.y - a2.y)*B.PY) > 0.08 || Math.hypot((bu.x - b2.x)*B.PX, (bu.y - b2.y)*B.PY) > 0.08) still = false; }
            if (g2 > 0.62 && g2 < 0.86 && still){ T = t + 0.4; break; } } }   // (and still there, still, when the palms meet)
        if (T===null || T + 0.35 > w.to) continue;
        // each faces the other where he is, and the palms meet at phase 0.57 of the high five (its contact picture, frame 1 of 2, from phase one half)
        const pa = traj.at(ia, T), pb = traj.at(ib, T); segA.push({ T, mate: m, aim: { x: pb.x, y: pb.y } });
        w.anim[m.id] = [{ from: 0.6, to: T - 0.4 - w.from, action: 'celebrate', extra: { variant: 1 } }, { from: T - 0.4 - w.from, to: T + 0.3 - w.from, action: 'highfive', extra: { contact: T }, aim: { x: pa.x, y: pa.y } }, { from: T + 0.3 - w.from, to: w.to - w.from, action: 'celebrate', extra: { variant: 3 } }];
        after = T + 0.8; }
      if (segA.length){ const v = w.hf.subdued? 3 : 0; const sa = []; let last = 0.4;
        for (const sg of segA){ const f = sg.T - 0.4 - w.from; if (f > last) sa.push({ from: last, to: f, action: 'celebrate', extra: { variant: v } }); sa.push({ from: f, to: f + 0.7, action: 'highfive', extra: { contact: sg.T }, aim: sg.aim }); last = f + 0.7; }
        sa.push({ from: last, to: w.to - w.from, action: 'celebrate', extra: { variant: v } }); w.anim[w.hf.a] = sa; w.hf.at = segA.map(sg => ({ id: sg.mate.id, t: sg.T })); } }
    ctx.traj = traj;   // (the C2 closeout: where the keeper stands as a shot is struck, for the full-length dive, interactions.js)
    const cues = MD.interactions.actions(ctx);
    // the moments a renderer may mark with a flash of contact: a header or volley struck, a catch, a parry, a block, a
    // goal-line clearance, the woodwork; each with where it happens and how high
    const contacts = [];
    for (let i=0;i<keys.length;i++){
      const k = keys[i];
      if (k.kind==='launch' && (k.technique==='header' || k.technique==='volley')) contacts.push({ t: k.t, x: k.x, y: k.y, z: k.z0||0, kind: k.technique });
      else if (k.kind==='arrive' && k.save) contacts.push({ t: k.t, x: k.x, y: k.y, z: k.z1||0, kind: k.catch? 'catch' : 'parry' });
      else if (k.block) contacts.push({ t: k.t, x: k.x, y: k.y, z: k.z1||0, kind: k.line? 'line' : 'block' });
      else if (k.post) contacts.push({ t: k.t, x: k.x, y: k.y, z: k.z1||0, kind: 'woodwork' });
    }
    const contactAt = t => { const i = lastIndex(contacts, t, c=>c.t); if (i < 0) return null; const c = contacts[i]; const age = t - c.t; return age < 0.5? Object.assign({ age }, c) : null; };

    // referee signals
    const signals = fkSignals.slice();
    for (const e of p.events){
      if (e.type===EV.GOAL) signals.push({ from: e.matchSecond, to: e.matchSecond+2.5, signal:'goal' });
      else if (e.type===EV.CARD && e.second){ signals.push({ from: e.matchSecond-0.3, to: e.matchSecond+1.1, signal: 'yellow' }); signals.push({ from: e.matchSecond+1.2, to: e.matchSecond+3.4, signal: 'red' }); }   // (Stage D, D-b: a second booking: the yellow card, then the red)
      else if (e.type===EV.CARD) signals.push({ from: e.matchSecond-0.3, to: e.matchSecond+2.7, signal: e.card==='red'? 'red' : 'yellow' });
      else if (e.type===EV.HALF_TIME || e.type===EV.FULL_TIME || e.type===EV.ET_HALF || e.type===EV.ET_END) signals.push({ from: e.matchSecond-0.8, to: e.matchSecond+1.2, signal:'whistle' });
      else if (e.type===EV.KICK_OFF || e.type===EV.SECOND_HALF || e.type===EV.ET_START) signals.push({ from: e.matchSecond-0.6, to: e.matchSecond+0.8, signal:'whistle' });
    }
    // Stage D, D-a: the referee's whistle for an offside or a goal disallowed, then his arm raised straight up (an indirect free kick)
    for (const e of incEvents){ signals.push({ from: e.whistleAt - 0.1, to: e.whistleAt + 0.9, signal: 'whistle' }); const w = e.decideAt? e.decideAt - 0.8 : e.whistleAt; signals.push({ from: w + 0.9, to: w + 3.6, signal: 'indirect' }); }   // (Stage D, D-b: after a consultation, at its decision)
    for (const sg of dbSignals) signals.push(sg);
    signals.sort((a, b) => a.from - b.from);
    // phase boundaries
    const phases = [{ t:-1, phase:'pre' }];
    let etStarts = 0;
    for (const e of p.events){
      if (e.type===EV.KICK_OFF && e.matchSecond===0) phases.push({ t:e.matchSecond, phase:'firstHalf' });
      else if (e.type===EV.HALF_TIME) phases.push({ t:e.matchSecond, phase:'halfTime' });
      else if (e.type===EV.SECOND_HALF) phases.push({ t:e.matchSecond, phase:'secondHalf' });
      else if (e.type===EV.FULL_TIME) phases.push({ t:e.matchSecond, phase:'fullTime' });
      else if (e.type===EV.ET_START){ etStarts++; phases.push({ t:e.matchSecond, phase: etStarts===1? 'extraTime1' : 'extraTime2' }); }
      else if (e.type===EV.ET_HALF) phases.push({ t:e.matchSecond, phase:'etBreak' });
      else if (e.type===EV.ET_END) phases.push({ t:e.matchSecond, phase:'etEnd' });
      else if (e.type===EV.PENALTIES) phases.push({ t:e.matchSecond, phase:'penalties' });
      else if (e.type===EV.SHOOTOUT_RESULT) phases.push({ t:e.matchSecond, phase:'final' });
    }
    const goals = p.events.filter(e=>e.type===EV.GOAL);
    const duration = p.events.length? p.events[p.events.length-1].matchSecond : P.regulation.end;
    const phaseAt = t => { let ph = phases[0]; for (const x of phases){ if (x.t<=t) ph = x; else break; } return ph.phase; };
    const scoreAt = t => { let h=0, a=0; for (const g of goals){ if ((g.confirmAt || g.matchSecond)<=t){ if (g.teamId===H) h++; else a++; } } return { home:h, away:a }; };   // (Stage D, D-b: a goal the referee confirms after consulting his linesman counts from his decision)
    const clockAt = t => { const et = t>=P.regulation.end && p.official.extra; const base = et? Math.min(t, P.extraTime.end) : Math.min(t, P.regulation.end); const m = Math.floor(base/60), s = Math.floor(base%60); return { minute: m, second: s, label: (m<10?'0':'')+m+':'+(s<10?'0':'')+s, extraTime: !!et }; };

    // The displayed ball: a controlled ball sits at its carrier's feet (the planned trajectory is
    // the truth for players; the keyframes only pin the ball at the instants it is struck or
    // arrives), with short blends into and out of those pinned points so nothing ever jumps.
    // the facing a player is drawn with: his movement facing, or towards the aim of his current action
    function facingOf(id, q, t){
      let f = q.facing; const cl = cues[id]; const ci = lastIndex(cl, t, c=>c.from);
      if (ci>=0 && t<=cl[ci].to){ const c = cl[ci]; if (c.aimX!==undefined && c.action!=='celebrate' && c.action!=='booked'){ const d = Math.hypot((c.aimY - q.y)*B.PY, (c.aimX - q.x)*B.PX); if (d > 0.3) f = Math.atan2((c.aimY - q.y)*B.PY, (c.aimX - q.x)*B.PX); } }
      return f;
    }
    // who a picture may name at t (the renderer decides whether and how): the scorer for five seconds from his goal, else
    // the man with the ball at his feet or standing over it at a restart. Nobody while the ball is in flight, loose or dead.
    const namedAt = (ball, t) => { const g = goals.filter(g=>(g.confirmAt || g.matchSecond)<=t).pop(); if (g && g.playerId && t - (g.confirmAt || g.matchSecond) < 5) return { id: g.playerId, kind: 'scorer' }; return (ball.state==='controlled' && ball.carrier && !ball.inFlight)? { id: ball.carrier, kind: 'carrier' } : null; };
    const flashAt = t => { const g = goals.filter(g=>(g.confirmAt || g.matchSecond)<=t).pop(), g0 = g? (g.confirmAt || g.matchSecond) : 0; return (g && t - g0 < 2.5)? { type:'goal', teamId: g.teamId, age: t - g0 } : null; };   // (Stage D, D-b: a goal confirmed after a consultation flashes at the decision)
    // the camera's interest now, with where it will be 0.8 s on (the scene is known, so a camera can lead the play)
    function interestAt(ball, t, win, flash, noLead){
      const focusOf = w => (w && w.focusId && w.targets[w.focusId])? Object.assign({ id: w.focusId }, w.targets[w.focusId]) : null;
      const ci = MD.interactions.cameraInterest(ctx, ball, t, win, flash, focusOf(win));
      if (noLead) return ci;
      const t2 = Math.min(duration, t + 0.8); const b2 = ctx.ballAt(t2); const w2 = windowAt(t2);
      const fl2 = flashAt(t2);
      const a = MD.interactions.cameraInterest(ctx, b2, t2, w2, fl2, focusOf(w2));
      ci.ahead = { x: a.x, y: a.y, kind: a.kind };
      return ci;
    }
    // stage C1, running with the ball: it is touched ahead and caught up with, not stuck to his boot. A touch every few
    // metres (more often slowly, further apart at a run), the ball running on to as much as a metre and a half ahead of him at
    // a run, and kept half as close with a man of the other side within three metres. Where he is in his run with it comes
    // from how far the ball has gone since he took it, so any moment can be drawn on its own. Under two metres a second, or
    // with c1 off, the ball sits a touch ahead of his feet as before.
    const TOUCH_UP = 0.35;                 // the share of a touch's stretch in which the ball runs away from him
    function touchLead(ball, q, t){
      const v = q.speed || 0; if (!ctx.c1 || v < 1.8 || !ball.from) return { d: AHEAD, u: -1 };
      const run = B.dm(ball.x, ball.y, ball.from.x, ball.from.y), gapM = Math.max(1.6, Math.min(5, 1.1 + 0.55*v));
      const u = (run/gapM) % 1; let L = AHEAD + Math.max(0, v - 1.6)*0.28;
      const team = players[index[ball.carrier]].teamId;
      for (let j = 0; j < players.length; j++){ const o = s0.players[j]; if (players[j].teamId!==team && !offAt(players[j].id, t) && B.dm(o.x, o.y, q.x, q.y) < 3){ L = AHEAD + (L - AHEAD)*0.5; break; } }
      const w = u < TOUCH_UP? smooth(u/TOUCH_UP) : 1 - smooth((u - TOUCH_UP)/(1 - TOUCH_UP));
      return { d: AHEAD + (L - AHEAD)*w, u };
    }
    let s0 = null;   // (the players' sample the ball is being placed among)
    function displayedBall(ball, s, t){ s0 = s;
      if (ball.state!=='controlled' || !ball.carrier || ball.placed) return ball;   // a placed ball stays on its spot
      const i = index[ball.carrier]; if (i===undefined) return ball;
      const q = s.players[i];
      // a controlled ball sits a touch ahead of its owner's feet along the facing he is drawn with, so it shows at the front foot
      const fa = facingOf(ball.carrier, q, t); const k0 = ball.from, k1 = ball.to;
      const lead = touchLead(ball, q, t); const feet = { x: q.x + Math.cos(fa)*lead.d/B.PX, y: q.y + Math.sin(fa)*lead.d/B.PY };
      const ct = k0? (k0.controlT||k0.t) : t;
      let x = feet.x, y = feet.y;
      const dist = k0? B.dm(feet.x, feet.y, k0.x, k0.y) : 0;
      const inBlend = Math.min(0.9, 0.3 + dist/9);
      if (t - ct < inBlend){ const u = smooth((t - ct)/inBlend); x = lerp(k0.x, feet.x, u); y = lerp(k0.y, feet.y, u); }   // gathering it
      // setting it for the kick, or losing it in a challenge: the ball is exactly at the key point when the key comes
      if (k1 && k1.carrier!==undefined && ((k1.kind==='launch' && k1.carrier===ball.carrier) || k1.tackle || k1.block)){
        const d1 = B.dm(feet.x, feet.y, k1.x, k1.y); const outBlend = Math.min(1.0, 0.3 + d1/9);
        if (k1.t - t < outBlend){ const u = smooth(1 - (k1.t - t)/outBlend); x = lerp(x, k1.x, u); y = lerp(y, k1.y, u); }
      }
      return Object.assign({}, ball, { x, y, touchU: lead.u });
    }

    // ---- Stage D, D-a: the two linesmen ----
    // Each runs one touchline, just outside it, covering one half (the diagonal system: one in the half x > 0.5 on the
    // touchline y = 0, the other in the half x < 0.5 on the touchline y = 1). He keeps level with the second-last man of
    // the side defending his half, or with the ball when it is nearer the goal line than that man, and never crosses the
    // halfway line. He goes no faster than a man running along a touchline (seven metres a second) and stands still while
    // his flag is up or he is signalling. His flag: up as the offence is seen (flagAt) until just after the whistle; then
    // held out across the pitch to show where (high for the far third, level for the middle, low for the near third). From
    // the moment the ball is played he stands where he was, level with the line then. And for a throw-in on his touchline in his
    // half, his flag held up at an angle along the line, the way the throw goes.
    // The record's line is never moved by him: he is drawn only. Worked out a quarter-second at a time, as far as asked.
    const LINE = DON? (() => {
      const Y0 = [-1.5/B.PY, 1 + 1.5/B.PY], STEP = 0.25, VMAX = 9.0, tr = [[], []], flags = [[], []];
      // (Stage Q, Q-b4: the flag stays up until the camera's cut to it is over; with Q-b4 off there is none and the times are as they were)
      const cutEnd = e => { const s = shotFor(e.id); return s? s.to : -Infinity; };
      for (const e of incEvents){ if (e.flagAt===null || e.flagAt===undefined || !e.stood) continue; const j = e.stood.x > 0.5? 0 : 1, yy = j===0? e.stood.y : 1 - e.stood.y, pt = yy > 2/3? 0 : yy > 1/3? 1 : 2;
        if (e.decideAt){ const c = consultsDb.find(x => x.subject==='nogoal' && x.recordId===e.recordId); const st = c? c.startAt : e.whistleAt + 0.9;   // (Stage D, D-b: asked by the referee: the flag up until he comes, lowered as they talk, then held out at the decision)
          const up = Math.max(st + 0.8, cutEnd(e));
          flags[j].push({ from: e.playedAt, to: e.flagAt, flag: 'down' }, { from: e.flagAt, to: up, flag: 'up' }, { from: up, to: Math.max(up, e.decideAt), flag: 'down' }, { from: Math.max(up, e.decideAt), to: Math.max(up, e.decideAt) + 2.7, flag: 'point', point: pt }); continue; }
        const up = Math.max(e.whistleAt + 0.5, cutEnd(e));
        flags[j].push({ from: e.playedAt, to: e.flagAt, flag: 'down' }, { from: e.flagAt, to: up, flag: 'up' }, { from: up, to: up + 2.7, flag: 'point', point: pt }); }
      // Stage D, D-b: a consultation: he walks along his line to where the referee comes, flag down, until the decision; his flag waved
      // to call the referee for a penalty he saw, or for an offence behind the referee's back
      const meets = [[], []];
      for (const c of consultsDb){ meets[c.line].push({ from: c.startAt, to: c.decideAt + 0.6, x: c.meet.x });
        if (c.subject==='penalty'){ const w0 = c.calledAt || c.startAt - 1.1; flags[c.line].push({ from: w0, to: w0 + 2.0, flag: 'wave' }, { from: w0 + 2.0, to: c.decideAt, flag: 'down' }); }
        else if (c.subject==='red'){ const ob = dbEvents.find(x => x.type===EV.OFF_BALL && x.recordId===c.recordId); if (ob) flags[c.line].push({ from: ob.flagFrom, to: ob.whistleAt + 0.4, flag: 'wave' }); flags[c.line].push({ from: c.startAt, to: c.decideAt, flag: 'down' }); }
        else if (c.subject!=='nogoal') flags[c.line].push({ from: c.startAt, to: c.decideAt, flag: 'down' }); }
      meets.forEach(l => l.sort((a, b) => a.from - b.from));
      const meetAt = (j, t) => { for (const m of meets[j]) if (t >= m.from && t <= m.to) return m; return null; };
      // a throw-in on his own touchline, in his own half: from the ball going out until it is collected, his flag held up at an angle
      // along the line, the way the throw goes (towards the goal the side taking it attacks)
      for (const k of keys){ if (!k.touch || !k.out) continue; const thr = p.events.find(e => e.type===EV.THROW_IN && e.matchSecond > k.t && e.matchSecond < k.t + 14 && e.at); if (!thr) continue;
        const j = thr.at.y < 0.5? 0 : 1; if (j===0? thr.at.x < 0.5 : thr.at.x > 0.5) continue; const until = Math.min(k.t + 8, (thr.collect!==undefined? thr.collect : thr.matchSecond) - 0.2); if (until <= k.t + 0.6) continue;
        flags[j].push({ from: k.t + 0.4, to: until, flag: 'point', point: 0, face: dirAt(thr.teamId, k.t)===1? 0 : Math.PI }); }
      flags.forEach(l => l.sort((a, b) => a.from - b.from));
      const flagAt = (j, t) => { const l = flags[j]; for (let i = lastIndex(l, t, f => f.from); i >= 0 && i >= lastIndex(l, t, f => f.from) - 1; i--) if (t <= l[i].to) return l[i]; return null; };
      const live = t => { const ph = phaseAt(t); return ph==='firstHalf' || ph==='secondHalf' || ph==='extraTime1' || ph==='extraTime2'; };
      const target = (j, t) => {
        if (!live(t)) return j===0? 0.54 : 0.46;
        const sg = j===0? 1 : -1, defT = dirAt(H, t)===-sg? H : A, v = [];
        for (let i = 0; i < players.length; i++){ if (players[i].teamId!==defT || offAt(players[i].id, t)) continue; v.push(sg*traj.at(i, t).x); }
        v.sort((a, b) => b - a); const second = v.length > 1? v[1] : (v[0] || 0.5*sg); const b = ctx.ballAt(t);
        const x = sg*Math.max(second, sg*b.x); return j===0? Math.max(0.5, Math.min(0.995, x)) : Math.max(0.005, Math.min(0.5, x)); };
      const step = VMAX*STEP/B.PX;
      const ensure = k => { for (let j = 0; j < 2; j++){ const a = tr[j]; while (a.length <= k){ const i = a.length, t = i*STEP, tg = target(j, t + STEP);
        if (!i){ a.push(tg); continue; } const prev = a[i - 1], f = flagAt(j, t), mt = meetAt(j, t); a.push(mt? prev + Math.max(-0.7*step, Math.min(0.7*step, mt.x - prev)) : f? prev : prev + Math.max(-step, Math.min(step, tg - prev))); } } };
      return t => { const tt = Math.max(0, t), k = Math.floor(tt/STEP), u = tt/STEP - k; ensure(k + 1);
        return [0, 1].map(j => { const x0 = tr[j][k], x1 = tr[j][k + 1], x = x0 + (x1 - x0)*u, vx = (x1 - x0)/STEP, sp = Math.abs(vx)*B.PX, f = flagAt(j, t);
          const toPitch = j===0? Math.PI/2 : -Math.PI/2, facing = (f && f.face!==undefined)? f.face : (sp > 3.5 && !f)? (vx > 0? 0 : Math.PI) : toPitch;
          return { id: 'L' + (j + 1), x, y: Y0[j], vx, vy: 0, speedMs: sp, movement: movementOf(sp), facingAngle: facing, flag: f? f.flag : 'down', point: f && f.point!==undefined? f.point : null, wave: (f && f.flag==='wave')? Math.floor(t*4.5) % 2 : null, side: j }; }); };
    })() : null;
    function getSceneAt(t){
      t = Math.max(0, t);
      const s = traj.sample(t);
      let ball = displayedBall(ctx.ballAt(t), s, t);
      const phase = phaseAt(t);
      const flash = flashAt(t);
      const win = windowAt(t);
      // the crowd's moment: the celebration window (or the goal flash before it), for the scoring side
      const contact = contactAt(t);
      const crowd = (win && win.kind==='celebration')? { teamId: win.teamId, age: t - win.from, intensity: (1 + 0.5*(win.big||0))*(win.crowd||1) } : (flash? { teamId: flash.teamId, age: flash.age, intensity: 1 } : null);
      const out = players.map((pl, i)=>{
        const q = s.players[i];
        let x = q.x, y = q.y;
        const off = offAt(pl.id, t);
        if (off){ const sp = offSpot(pl.id); if (Math.hypot(x-sp.x, y-sp.y) < 0.002){ x = sp.x; y = sp.y; } }
        // (Stage Q, Q-b4: off the pitch, but seen: leaving after a change until he is over the touchline or at the bench, or waiting
        // to come on. For the 3.4 seconds of the cut to him he is drawn wherever he is: a man taken off beside the bench is seen stepping over the line)
        let offShown; if (off && QB4SUBS){ const lw = leaveWin[pl.id], ww = waitWin[pl.id]; if (lw && t >= lw.from && t < lw.to){ const sp = offSpot(pl.id), M = 1.2; if (t < lw.from + 3.4 || (x*B.PX > -M && x*B.PX < B.PX + M && y*B.PY > -M && y*B.PY < B.PY + M && Math.hypot((x - sp.x)*B.PX, (y - sp.y)*B.PY) > 1.0)) offShown = 'leaving'; } else if (ww && t >= ww.from && t < ww.to) offShown = 'waiting'; }
        let action = 'none', actionPhase = 0, aim = null, actionDetail = null;
        const cl = cues[pl.id]; const ci = lastIndex(cl, t, c=>c.from);
        if (ci>=0 && t<=cl[ci].to){ const c = cl[ci]; action = c.action; actionPhase = (t - c.from)/Math.max(0.01, c.to - c.from); if (c.aimX!==undefined) aim = { x: c.aimX, y: c.aimY }; actionDetail = cueDetail(c); }
        const speed = q.speed; const movement = movementOf(speed);                      // a dismissed man walks off, he does not slide
        let facingAngle = q.facing;
        if (aim && action!=='celebrate' && action!=='booked'){ const d = Math.hypot((aim.y - y)*B.PY, (aim.x - x)*B.PX); if (d > 0.3) facingAngle = Math.atan2((aim.y - y)*B.PY, (aim.x - x)*B.PX) + (action==='bicycle'? Math.PI : 0); }   // (stage C2c: an overhead kick is struck with his back to where it goes)
        return { id: pl.id, teamId: pl.teamId, name: pl.name, shirtNo: pl.shirtNo, role: roleAt(i, t), x, y, vx: q.vx, vy: q.vy, speedMs: speed, movement, facingAngle, action, actionPhase, actionDetail, anim: ANIM_ALIAS[action]||'idle', aim, intent: q.role, hasBall: ball.carrier===pl.id, sentOff: off, offShown };
      });
      // stage C1: the dribbling touch, drawn as he plays the ball on (the first seventh of each touch's stretch)
      if (ball.touchU!==undefined && ball.touchU >= 0 && ball.touchU < 0.14){ const q = out[index[ball.carrier]]; if (q && q.action==='none'){ q.action = 'touch'; q.actionPhase = ball.touchU/0.14; q.anim = 'touch'; } }
      // the close of stage B3: a ball carried in the hands (picked up, carried, put down)
      const cy = carryAt(t); if (cy){ const q = out.find(o => o.id===cy.id); if (q){ const fa = q.facingAngle, ov = (cy.up!==undefined && t > cy.up)? smooth(Math.min(1, (t - cy.up)/0.35)) : 0, rel = (cy.up!==undefined && t > cy.until - 0.15)? smooth(Math.min(1, (t - (cy.until - 0.15))/0.15)) : 0, reachF = 0.32 - 0.52*ov + 0.46*rel, hx = q.x + Math.cos(fa)*reachF/B.PX, hy = q.y + Math.sin(fa)*reachF/B.PY, hz = (1.02 + 1.13*ov - 0.05*rel)/3;   /* (stage C2b: taken up above and behind the head for a throw-in, and brought over it as it is let go, where his hands are) */
        const u = t < cy.held? smooth((t - cy.from)/Math.max(0.01, cy.held - cy.from)) : t > cy.until? 1 - smooth((t - cy.until)/Math.max(0.01, cy.down - cy.until)) : 1;
        const gx = t > cy.until? cy.spot.x : ball.x, gy = t > cy.until? cy.spot.y : ball.y;
        ball = Object.assign({}, ball, { x: gx + (hx - gx)*u, y: gy + (hy - gy)*u, z: hz*u, carried: u > 0.02, feet: { x: ball.x, y: ball.y } }); } }
      const outHeld = !!(cy && cy.throwin && t < cy.until);
      if (outHeld){ const q = out.find(o => o.id===cy.id); if (q) q.hasBall = false; }   // (in his hands, not at his feet: the ball is out of play and nobody's; the scene still names him as the man taking the throw)
      const si = lastIndex(signals, t, s=>s.from); const sig = (si>=0 && t<=signals[si].to)? signals[si].signal : null;
      const r = s.ref;
      const ref = { x: r.x, y: r.y, vx: r.vx, vy: r.vy, speedMs: Math.hypot(r.vx*B.PX, r.vy*B.PY), movement: movementOf(Math.hypot(r.vx*B.PX, r.vy*B.PY)), facingAngle: r.facing, signal: sig };
      return {
        t, phase, phaseLabel: PHASE_LABEL[phase]||phase, clock: clockAt(t), score: scoreAt(t),
        possession: ball.team, attackDir: { [H]: dirAt(H, t), [A]: dirAt(A, t) }, attack: { [H]: attackAt(H, t), [A]: attackAt(A, t) }, formations: SUBS? (setAt(t).anchors.formations || formations) : formations,
        ball: { x: ball.x, y: ball.y, z: ball.z, carried: !!ball.carried, feet: ball.feet || null, inFlight: ball.inFlight, carrierId: outHeld? null : ball.carrier, state: outHeld? 'dead' : ball.state, actionId: ball.from? (ball.from.eventId||null) : null },   // (stage C2b: a ball in the thrower's hands is out of play until it is thrown: dead, and nobody's at his feet)
        players: out, ref, lines: LINE? LINE(t) : null, setPiece: win? win.kind : null, crowd, contact,
        celebration: celebrationCutAt(t), cameraInterest: interestAt(ball, t, win, flash), frame: frameAt(t), frameAt, lastCut: lastCutAt(t), shot: shotAt(t),   // frameAt: so the camera can look ahead when it chooses its scale
        named: namedAt(ball, t), flash, live: phase==='firstHalf'||phase==='secondHalf'||phase==='extraTime1'||phase==='extraTime2',
        freeKick: fkSpanAt(t),   // stage B2: a direct free kick from its being given to some seconds after the kick, for the camera
      };
    }
    // ---- what a camera must keep in view at t (Milestone 3D): normalised points, z in metres ----
    // The ball always; the man about to strike it and both posts in the second before a shot and while it flies at the
    // goal (and while the keeper deals with it); the taker and the goalmouth while a corner is in the air; the man on
    // the ball and the man about to challenge him around a tackle; the offender, the man he fouled and the referee
    // from a foul to the card; the scorer and the nearest of his teammates through a celebration.
    const posAt = (id, t) => { const i = index[id]; if (i===undefined) return null; const q = traj.sample(t).players[i]; return { x: q.x, y: q.y }; };
    const goalPosts = gx => [{ x: gx, y: 0.5 - 3.66/B.PY, z: 2.44 }, { x: gx, y: 0.5 + 3.66/B.PY, z: 2.44 }];
    // Each point has a weight: 'hard' (never out of the inner view: the ball, or the scorer through a celebration),
    // 'must' (kept in view and counted when the scale is chosen) or 'nice' (kept in view when it costs nothing).
    // the celebration the camera is in at t, if any: a celebration holds the camera until the restart cuts away, not
    // just until its window closes half a second before the kick-off
    const celebrationAt = (t, ball) => {
      let win = windowAt(t);
      if (!win && ball.state==='dead'){ const i = lastIndex(windows, t, w=>w.from); const lw = i>=0? windows[i] : null; if (lw && lw.kind==='celebration' && t - lw.to < 1.0) win = lw; }
      return (win && win.kind==='celebration' && win.focusId)? win : null;
    };
    const CELEB_CUT = 1.2;                                       // the net first, then the cut to the scorer
    // the free kick the instant is part of, from its being given until four seconds after the ball arrives (time enough for a
    // camera that zoomed out for it to come back)
    function fkSpanAt(t){ for (const f of fkSpans) if (t >= f.given && t <= f.arriveAt + 4) return f; return null; }
    // ---- Stage Q, Q-b4: a short, deliberate cut to the one who matters ----
    // John, 11 December 2026: "Rather than necessarily widening the camera to include everyone, I'd like to consider whether a
    // short, deliberate camera cut to the relevant participant would provide a clearer and more engaging experience. In
    // particular, when a goal is disallowed for offside, briefly showing the linesman with his flag clearly raised may be more
    // effective than attempting to include both him and the attacking player in the same picture." And V19: "so the player
    // coming off and the substitute entering the pitch are clearly identifiable without unnecessary wide zoom-outs".
    // A cut here is the camera's alone: nothing in the scene is moved or placed for it, the clock runs on, and when it is over
    // the picture is back where the play is. The scene says when and on whom; the camera (iso-camera.js) takes it or not:
    //   flag      a goal disallowed for offside: from a quarter of a second after the ball is in the net, the linesman who
    //             flagged, his flag up, for 2.6 match seconds (a second and a half at the game's pace). On every stage.
    //   offside   an offside given in a highlight: the same linesman at the whistle, for 1.8 match seconds. On a phone only, and
    //             only when he is not already in the picture.
    //   off, on   a substitution: the man going off as he leaves, then the substitute coming on. On a phone only, where the two
    //             are too far apart for one picture.
    // The points of a cut replace the frame's own while it lasts; the frame itself (below) is as it was, for a stage that does
    // not take the cut and for the camera's choice of scale. Never in a fast-forward. With Q-b4 off there are none.
    const shotAt = t => { for (const s of shots){ if (s.from > t) break; if (t < s.to) return s; } return null; };
    const shotPoints = (s, t) => { const pts = [];
      if (s.line!==undefined){ const L = LINE? LINE(t)[s.line] : null; if (!L) return null; const y = Math.max(-0.03, Math.min(1.03, L.y));
        pts.push({ x: L.x, y, z: 1.2, what: 'linesman', weight: 'hard' }, { x: L.x, y, z: 2.7, what: 'flag', weight: 'must' }); }
      else { const q = posAt(s.who, t); if (!q) return null; pts.push({ x: q.x, y: Math.max(-0.03, Math.min(1.05, q.y)), z: 1.0, what: s.kind==='on'? 'substitute' : 'leaving', weight: 'hard' }); }
      return { id: s.id, kind: s.kind, from: s.from, to: s.to, phone: !!s.phone, ifOut: !!s.ifOut, points: pts }; };
    function frameAt(t){ const pts = frameBase(t); if (shots.length){ const s = shotAt(t), sp = s? shotPoints(s, t) : null; if (sp) pts.shot = sp; } return pts; }
    function frameBase(t){
      const ball = ctx.ballAt(t); const win = celebrationAt(t, ball);
      const celebrating = !!win;
      const settled = celebrating && t - win.from > CELEB_CUT;
      const pts = [{ x: ball.x, y: ball.y, z: Math.max(0, ball.z||0)*3, what: 'ball', weight: settled? 'nice' : 'hard' }];
      const k0 = ball.from, k1 = ball.to;
      const add = (p, what, weight) => { if (p) pts.push({ x: p.x, y: p.y, z: 0, what, weight: weight||'must' }); };
      // Stage B2, a direct free kick (John, 5 December 2026: "I want to see the taker, the wall, the goalkeeper and the goal
      // during the important moments of the sequence"). From the free kick being given until the kick has been dealt with,
      // one picture holds all four where the screen is wide enough for them (on a phone held upright, a kick from up to some
      // 26 metres): the ball and the taker, the two ends of the wall, the goal and the goalkeeper, in that order when not
      // everything can be had. They may stand nearer the edge of the picture than a man in open play (`tight`), and while
      // the ball lies still it need not be kept to the middle. Once it is struck it is followed as any shot is.
      const fwin0 = windowAt(t);
      // Stage B4, the shoot-out: the gathering in the centre circle; the taker walking forward (followed, the spot ahead of him);
      // from the ball being placed, as a penalty; at the end, the winners round their hero
      if (fwin0 && fwin0.kind==='shootout' && (fwin0.phase==='gather' || fwin0.phase==='walk' || fwin0.phase==='final')){
        const f = fwin0.fk; pts[0].weight = 'nice';
        if (fwin0.phase==='gather') pts.push({ x: 0.5, y: 0.5, z: 0, what: 'centre', weight: 'must' });
        else if (fwin0.phase==='walk'){ const q = posAt(f.taker, t); if (q) pts.push({ x: q.x, y: q.y, z: 1.8, what: 'taker', weight: 'hard' }); pts.push({ x: f.ball.x, y: f.ball.y, z: 0, what: 'spot', weight: 'nice' }); }
        else { const q = f.hero? posAt(f.hero, t) : null; if (q) pts.push({ x: q.x, y: q.y, z: 1.8, what: 'hero', weight: 'hard' }); }
        return pts; }
      const fwin = (fwin0 && (fwin0.kind==='freekick' || fwin0.kind==='penalty' || fwin0.kind==='shootout'))? fwin0 : null;   // (stage B3: a penalty is framed the same way, with no wall; B4: a shoot-out's kick)
      // On a phone held upright not all of them fit for a kick from beyond some 22 metres, so the order changes with the moment:
      // while the ball is placed and the taker waits, the ball, the taker and the wall come first; from the referee's whistle to
      // the kick, the ball, the wall, the goalkeeper and the goal, with the taker running in from the edge of the picture.
      // Stage B3, a penalty: while the referee gives it and the players protest, the place of the foul and the referee, with the
      // goal if it can be had; from then on as a free kick (the ball, the taker, the goalkeeper and the goal), with no wall.
      if (fwin && fwin.kind==='penalty' && fwin.phase==='award'){ const r = traj.sample(t).ref; pts[0].weight = 'must'; pts.push({ x: r.x, y: r.y, z: 1.8, what: 'referee', weight: 'must', tight: true });
        const kq = fwin.fk.keeper? posAt(fwin.fk.keeper, t) : null; if (kq) pts.push({ x: kq.x, y: kq.y, z: 1.8, what: 'keeper', weight: 'nice', tight: true });
        for (const g of goalPosts(fwin.fk.gx)) pts.push(Object.assign({ what: 'post', weight: 'nice', tight: true }, g)); }
      else if (fwin){ const f = fwin.fk; const still = !ball.inFlight && t <= f.kickAt + 0.02, whistled = t >= f.whistleAt;
        const tight = (id, what, weight) => { const q = id? posAt(id, t) : null; if (q) pts.push({ x: q.x, y: q.y, z: 1.8, what, weight: weight || 'must', tight: true }); };
        if (still){ pts[0].weight = 'must'; pts[0].tight = true; if (!whistled) tight(f.taker, 'taker'); }
        if (still){ tight(f.wall[0], 'wall'); tight(f.wall[f.wall.length-1], 'wall'); } tight(f.keeper, 'keeper');   // once it is struck: the ball, the goal and the goalkeeper
        const posts = goalPosts(f.gx); if (Math.abs(posts[1].y - f.ball.y) < Math.abs(posts[0].y - f.ball.y)) posts.reverse();   // the post nearer the ball first
        for (const g of posts) pts.push(Object.assign({ what: 'post', weight: 'must', tight: true }, g));
        if (still && whistled) tight(f.taker, 'taker', 'nice'); }
      if (ball.carrier && !fwin) add(posAt(ball.carrier, t), 'carrier');
      // a shot: from a second before the strike until the keeper, the net, the woodwork or the line has dealt with it
      const shotNext = !!(k1 && k1.kind==='launch' && k1.shot && k1.t - t < 2.6);   // notice, so the camera has time to compose it
      const shotNow = !!(ball.inFlight && k0 && k0.shot);
      if (shotNext || shotNow){
        const sk = shotNext? k1 : k0; const target = shotNext? keys[keys.indexOf(k1)+1] : k1;
        const gx = target? (target.x > 0.5? 1 : 0) : (sk.x > 0.5? 1 : 0);
        // once it is struck, the goal comes before the man who struck it (stage B2: a shot from range on a phone cannot always have
        // both, and the camera must be at the goal when the ball gets there)
        if (shotNow){ for (const g of goalPosts(gx)) pts.push(Object.assign({ what: 'post', weight: 'must' }, g)); add(posAt(sk.carrier, t), 'striker'); }
        else { add(posAt(sk.carrier, t), 'striker'); for (const g of goalPosts(gx)) pts.push(Object.assign({ what: 'post', weight: 'must' }, g)); }
      }
      if (k0 && (k0.save || k0.post || k0.kind==='goal' || (k0.out && k0.miss)) && t - k0.t < 1.2){ const gx = k0.x > 0.5? 1 : 0; for (const g of goalPosts(gx)) pts.push(Object.assign({ what: 'post', weight: 'must' }, g)); if (k0.carrier) add(posAt(k0.carrier, t), 'keeper'); }
      // (Stage Q, Q-b2, Q1 and Q2: the ball now lies where it went, some metres behind the goal line, until the goal kick or the
      // corner. On a narrow stage that could be a picture of grass and a ball: the goalkeeper whose goal it is, who is the nearest
      // man to it, is kept in the picture with it when the two fit)
      if (QB2ON && !celebrating && ball.state==='dead' && (ball.x < 0 || ball.x > 1)){ const end = ball.x > 1? 1 : -1, def = dirAt(H, t)===end? A : H; add(posAt(gkOf[def], t), 'keeper'); }
      // a cross or a corner in the air: where it is going, and the goalmouth if it costs nothing
      if (ball.inFlight && k0 && k0.cross && k1){ add({ x: k1.x, y: k1.y }, 'landing'); const gx = k1.x > 0.5? 1 : 0; for (const g of goalPosts(gx)) pts.push(Object.assign({ what: 'post', weight: 'nice' }, g)); }
      // a challenge: the man coming in, from a second before to half a second after
      if (k1 && (k1.tackle || k1.block) && k1.carrier && k1.t - t < 1.0) add(posAt(k1.carrier, t), 'challenger');
      if (k0 && (k0.tackle || k0.block) && k0.carrier && t - k0.t < 0.6) add(posAt(k0.carrier, t), 'challenger');
      // a foul and the card that follows
      const foul = foulAt(t); const card = cardAt(t);
      if (foul){ add(posAt(foul.playerId, t), 'offender'); if (foul.victimId) add(posAt(foul.victimId, t), 'victim'); }
      if (card){ add(posAt(card.playerId, t), 'offender'); const r = traj.sample(t).ref; pts.push({ x: r.x, y: r.y, z: 1.8, what: 'referee' });
        // Stage Q, Q-b2 (John, 13 December 2026: "Straight red cards and second yellow cards resulting in a dismissal must always be
        // shown"). A card is nearly always shown where the ball is. When it is not (a man sent off for something behind the referee's
        // back, the ball held thirty metres away for the restart) a narrow stage kept the ball and showed neither the referee nor the
        // man he was sending off. While such a card is shown, the two of them are what is framed and the ball only if it fits; then,
        // as the card goes back in his pocket, the picture pans back to the ball before play goes on (frame.away marks these moments)
        if (QB2ON && card.t!==undefined){ const oq = posAt(card.playerId, t); if (oq && Math.hypot((oq.x - ball.x)*B.PX, (oq.y - ball.y)*B.PY) > 18){ const back = t > card.t + 1.9;
          for (const q of pts){ const his = q.what==='offender' || q.what==='referee'; q.weight = back? (q.what==='ball'? 'must' : 'nice') : (his? 'must' : 'nice'); } pts.away = true; } } }
      // Stage S, S-d: play stopped for an injury or a change: the man down; the substitute coming on and the man going off
      for (const mo of subMoments) if (t >= mo.from && t <= mo.to){ for (const q of pts) q.weight = 'nice'; for (const [id, w] of mo.who){ const q = posAt(id, t); if (q) pts.push({ x: q.x, y: q.y, z: 1.8, what: 'change', weight: w }); } }
      // Stage D, D-a: an offside. From a second and a half before the ball is played: the man caught offside and the defender on
      // the line nearest him (so that the line can be judged as the ball is played); from the flag, the linesman who raised it;
      // a goal disallowed for a foul, the referee once he has blown. The ball is still kept as always.
      for (const e of incEvents){ if (t < e.playedAt - 1.5 || t > e.whistleAt + 2.5) continue;
        const aq = posAt(e.playerId, t); add(aq, 'offside', 'must');
        if (aq && t <= e.playedAt + 0.6){ const w = windows.find(x => x.incId===e.id && x.off); if (w){ let best = null, bd = 1e9; for (const id in w.off.backs){ const q = posAt(id, t); if (q){ const d = Math.abs(q.y - aq.y); if (d < bd){ bd = d; best = q; } } } add(best, 'line', 'nice'); } }
        // (Stage Q, Q-b4: when a goal is disallowed the cut shows him, so the picture of the goalmouth need not be widened to hold him)
        if (LINE && e.flagAt!==null && e.flagAt!==undefined && t >= e.flagAt - 0.3){ const L = LINE(t)[e.stood.x > 0.5? 0 : 1]; pts.push({ x: L.x, y: Math.max(-0.02, Math.min(1.02, L.y)), z: 1.8, what: 'linesman', weight: (QB4ON && e.type===EV.NO_GOAL && shotFor(e.id))? 'nice' : 'must' }); }
        if (e.reason==='foul' && t >= e.whistleAt - 0.3){ const r = traj.sample(t).ref; pts.push({ x: r.x, y: r.y, z: 1.8, what: 'referee', weight: 'must' }); } }
      // Stage D, D-b: while the referee asks his linesman, the two of them; a confrontation, the two men and the referee; an offence
      // behind the referee's back, the offender and the man he struck, and the linesman once his flag goes; an appeal, the man down
      // (Stage D, D-c: while they talk play is held, so the two officials are what is framed, the ball only if it fits)
      for (const e of dbEvents){
        if (e.type===EV.CONSULT && t >= e.startAt - 0.5 && t <= e.decideAt + 1.0){ const talk = DCON && t >= e.talkAt - 1.5 && t <= e.decideAt + 0.3; for (const q of pts) if (q.weight!=='must' || (talk && q.what==='ball')) q.weight = 'nice'; const r = traj.sample(t).ref; pts.push({ x: r.x, y: r.y, z: 1.8, what: 'referee', weight: 'must' }); if (LINE){ const L = LINE(t)[e.line]; pts.push({ x: L.x, y: Math.max(-0.02, Math.min(1.02, L.y)), z: 1.8, what: 'linesman', weight: 'must' }); } }
        else if (e.type===EV.CONFRONTATION && t >= e.startAt - 0.5 && t <= e.until + 0.5){ add(posAt(e.playerId, t), 'offender', 'must'); add(posAt(e.otherId, t), 'confront', 'must'); const r = traj.sample(t).ref; pts.push({ x: r.x, y: r.y, z: 1.8, what: 'referee', weight: 'hard' }); }
        else if (e.type===EV.OFF_BALL && t >= e.matchSecond - 1.2 && t <= e.whistleAt + 1.5){ add(posAt(e.playerId, t), 'offender', 'must'); add(posAt(e.victimId, t), 'victim', 'must'); if (LINE && t >= e.flagFrom - 0.2){ const L = LINE(t)[e.where.x > 0.5? 0 : 1]; pts.push({ x: L.x, y: Math.max(-0.02, Math.min(1.02, L.y)), z: 1.8, what: 'linesman', weight: 'hard' }); } }
        else if (e.type===EV.APPEAL && t >= e.fallAt - 1.0 && t <= e.fallAt + 2.5){ add(posAt(e.playerId, t), 'appeal', 'must'); if (e.defenderId) add(posAt(e.defenderId, t), 'challenger', 'nice'); } }
      // a celebration: the scorer above all (never out of the inner view once the camera has left the net), where he
      // is running to (so a run to the supporters or a knee slide has room in front of it), and the two teammates
      // nearest him when they fit
      if (celebrating){
        const sc = posAt(win.focusId, t); add(sc, 'scorer', t - win.from > CELEB_CUT + 0.5? 'hard' : 'must');   // half a second for the camera to reach him after the cut
        if (sc){
          const ahead = posAt(win.focusId, Math.min(t + 0.7, win.to)); if (ahead && B.dm(ahead.x, ahead.y, sc.x, sc.y) > 0.5) add(ahead, 'lead', 'nice');
          const goal = win.targets && win.targets[win.focusId]; if (goal && B.dm(goal.x, goal.y, sc.x, sc.y) < 14) add(goal, 'lead', 'nice');
          const mates = Object.keys(win.targets).filter(id => id!==win.focusId && win.anim && win.anim[id]).map(id => ({ id, p: posAt(id, t) })).filter(m=>m.p).sort((a,b)=>B.dm(a.p.x,a.p.y,sc.x,sc.y)-B.dm(b.p.x,b.p.y,sc.x,sc.y)).slice(0, 2); for (const m of mates) add(m.p, 'teammate', 'nice');
        }
      }
      return pts;
    }
    // the cut to the scorer inside a celebration, for the camera's choice of scale: { cut, end } while the camera is on him
    const celebrationCutAt = t => { const win = celebrationAt(t, ctx.ballAt(t)); return (win && t - win.from > CELEB_CUT)? { cut: win.from + CELEB_CUT, end: win.to + 1.0 } : null; };
    // the camera's cuts are the scene's: every restart from the centre spot after the first (a half placed rather than run
    // to, the kick-off after a goal), where the picture cuts to the centre circle rather than whipping across the pitch
    const lastCutAt = t => { let c = -1; for (const x of cutTimes){ if (x <= t) c = x; else break; } return c; };
    const SCENE = { shots: shots.map(s => ({ id: s.id, kind: s.kind, from: s.from, to: s.to, phone: !!s.phone, ifOut: !!s.ifOut, eventId: s.eventId, who: s.who || null })), getSceneAt, frameAt, duration, keyframes: keys, anchors: anchorSets[0].anchors, anchorSets, phases, windows, formations, trajectory: traj, cutTimes, takeOns: ctx.takeOns, controls, throwIns: throwKeys.map(k => { const e = evById[k.eventId] || {}; return { t: e.release, ready: k.t, collect: e.collect, playerId: k.carrier, teamId: k.team, long: !!e.long, outcome: e.outcome || null, at: e.at }; }) };   // (takeOns: stage C1, the duels drawn as such)
    // (Stage Q, Q-c2, step 3: the carry-over and whether this build started from one, kept off the scene's own data)
    Object.defineProperty(SCENE, 'carry', { value: ctx.carryOut || null }); Object.defineProperty(SCENE, 'resumed', { value: !!ctx.resumed }); Object.defineProperty(SCENE, 'resumeWhy', { value: ctx.resumeWhy || null }); Object.defineProperty(SCENE, 'carryWhy', { value: ctx.carryWhy || null });
    return SCENE;
  }

  MD.createScene = createScene; MD.PHASE_LABEL = PHASE_LABEL;
})(typeof window!=='undefined'? window : globalThis);
