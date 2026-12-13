// ============================================================================
//  Ball-contact audit (Phase 3, Milestone 3C)
//  Measures, in the scene the renderers draw, whether the ball is where the
//  animation says it is at every contact: a kick leaves from the kicking foot,
//  a header is met by the head of a man who has jumped to it, a volley by a
//  raised foot, a catch lands in the keeper's hands, a parry on his
//  outstretched hand, a block on the blocker's body. For each contact it
//  takes the scene at the contact instant, works out the pose frame the
//  isometric renderer shows (the same rules as iso-actors.poseFor), places
//  that frame's skeleton in the world at the player's position and heading,
//  and measures the distance from the striking part to the ball, the ball's
//  height against the pose, whether the contact frame is the one showing,
//  and the ball's heading in the first fifth of a second after contact
//  against the flight it is meant to be on.
//
//    node tools/ball-audit.js [--matches 20] [--seed 1991] [--json out.json] [--worst 6] [--no-qb2]
//
//  Prints a table per contact class and the worst cases; --json writes the
//  whole measurement set (test-ball-contact.js reads the same functions).
// ============================================================================
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js')); globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback']) require(path.join(__dirname, '..', 'src', 'matchday', f + '.js'));
for (const f of ['iso-projection']) require(path.join(__dirname, '..', 'src', 'matchday', 'renderers', f + '.js'));
require(path.join(__dirname, '..', 'src', 'matchday', 'sprites.js'));
require(path.join(__dirname, '..', 'src', 'matchday', 'iso-sprites.js'));
const MD = globalThis.Matchday; const EV = MD.EVENT; const PR = MD.iso.projection; const SP = MD.isoSprites;
const DIM = PR.DIM; const BALL_Z_M = PR.BALL_Z_M;

// ---- the renderer's choice of picture for a player record: THE GAME'S OWN RULE, asked of the game ----
// Until 5 December 2026 this was a copy of iso-actors.poseFor kept by hand, and the copy had fallen behind the game: the game
// parries a low shot low ("a low shot is parried low, along the ground": the second parry picture, hand 0.42 m up, for a ball
// below 0.9 m) and gathers a low or chest-high ball differently from a high one, and the copy knew neither. So the audit
// measured every parry against the high picture and reported low shots as passing under the hand when in the game they do
// not (the "five parries outside the limit" of checkpoint 3 and of stage B1). It now asks the game itself, so the two cannot
// drift apart again. With the painted players the painted library's rule is used (key pictures); the Blender style shows the same
// key picture at the instant of contact.
for (const f of ['iso-assets', 'renderers/iso-pitch', 'renderers/iso-stadium', 'renderers/iso-actors']) require(path.join(__dirname, '..', 'src', 'matchday', f + '.js'));
require(path.join(__dirname, '..', 'src', 'matchday', 'iso-moves.js'));
// --style D (stage B2): the Blender players, which have pictures the painted library has not (the parry at waist height and
// the way down to a low one, the men of a wall). The game then chooses among those too, and the skeleton measured is the one
// that picture was rendered from (iso-moves.js). Without it: the painted library, as before.
// Since stage C2b (John, 6 December 2026, 22:17: "all future contact reports explicitly identify the player style being measured and
// the default Blender D2 build is the primary reference"): the default is the Blender players, as the game draws them; the painted
// players only when asked (--style painted, or E). Every report names the style it measured.
const STYLE = (() => { const i = process.argv.indexOf('--style'); const v = i >= 0? process.argv[i+1] : (process.env.AUDIT_STYLE || 'D'); return /^(painted|e|none)$/i.test(v)? '' : v; })();
const STYLE_NAME = STYLE? 'Blender ' + STYLE + '2 (the players as the game draws them: the primary reference)' : 'painted (the comparison style, not the game\'s default)';
const LIB = STYLE? JSON.parse(require('fs').readFileSync(path.join(__dirname, '..', 'assets', 'matchday', 'isometric', STYLE, 'blender-24.json'), 'utf8')) : null;
const ACT = MD.iso.actors; if (MD.isoAssets) MD.isoAssets.library = () => LIB;
function poseFor(pl){ const o = ACT.poseFor(pl, { dir: 'S', cyc: 0 }, 0); return { pose: o.pose, frame: o.frame || 0, lift: o.lift || 0 }; }
const skeletonOf = (pose, frame) => LIB? MD.isoMoves.pose(pose, frame) : SP.pose(pose, frame);
// the renderer's heading for a player record (iso-actors.actorItem, without the hysteresis of the previous frame)
const AIMED = new Set(['pass','shoot','volley','header','dive','catch','tackle','block','receive','chest','thigh','throw','placed','chip','glance','divehead','bicycle','punch','tip','smother','highfive']);   // (stage C2c: the finishes; an overhead kick faces away from its aim)   // (stage C2a: the chest and the thigh face the ball as it comes, as the game draws them)
const angleTo = (pl, pt) => Math.atan2((pt.y - pl.y)*DIM.W, (pt.x - pl.x)*DIM.L);
function headingFor(pl){
  const act = pl.action||'none';
  if (pl.aim && AIMED.has(act) && Math.hypot((pl.aim.x - pl.x)*DIM.L, (pl.aim.y - pl.y)*DIM.W) > 0.4) return PR.dir8(angleTo(pl, pl.aim) + (act==='bicycle'? Math.PI : 0), 'S', 0);
  if (pl.facingAngle!==undefined) return PR.dir8(pl.facingAngle, 'S', 0);
  return 'S';
}
// the skeleton of (pose, frame) placed in the world: joints in metres {X, Y, Z}
function skeletonInWorld(pl, pose, frame, lift){
  const j = skeletonOf(pose, frame); const dir = headingFor(pl); const a = SP.HEADING[dir];
  const m = PR.toMetres(pl.x, pl.y); const fx = Math.cos(a), fy = Math.sin(a), sx = -Math.sin(a), sy = Math.cos(a);
  const out = {};
  for (const k in j){ const v = j[k]; if (!Array.isArray(v)) continue; out[k] = { X: m.X + v[0]*fx + v[1]*sx, Y: m.Y + v[0]*fy + v[1]*sy, Z: v[2] + (lift||0) }; }
  out.dir = dir; return out;
}
const dist3 = (a, b) => Math.sqrt((a.X-b.X)**2 + (a.Y-b.Y)**2 + (a.Z-b.Z)**2);
const dist2 = (a, b) => Math.sqrt((a.X-b.X)**2 + (a.Y-b.Y)**2);
const ballWorld = b => { const m = PR.toMetres(b.x, b.y); return { X: m.X, Y: m.Y, Z: (b.z||0)*BALL_Z_M }; };

// ---- the contact classes ----
// each: which events, the contact instant, the player, the striking joints, the action expected and the frame that is the contact
const CLASSES = {
  kick:   { joints: ['footR','footL'], actions: ['pass','shoot','placed'], frame: 1, maxDist: 0.6, zMax: 0.4 },   // (stage C2c: a placed finish is a kick)
  header: { joints: ['head'], actions: ['header'], frame: 1, maxDist: 0.55, zMin: 1.3 },
  volley: { joints: ['footR','footL'], actions: ['volley'], frame: 1, maxDist: 0.6, zMin: 0.2, zMax: 1.3 },
  catch:  { joints: ['handR','handL'], actions: ['catch'], frame: null, pose: 'catch', maxDist: 0.6 },   // the game chooses the picture by the ball's height (see poseFor above): the right action and a catch picture is what is asked
  parry:  { joints: ['handR','handL'], actions: ['dive'], frame: null, pose: ['parry', 'parrymid', 'fulldive'], maxDist: 0.75 },   // (parrymid: the Blender players' parry at waist height, stage B2; fulldive: the full-length dive, at full length, its third picture, at the contact, B3)
  block:  { joints: ['footR','footL','kneeR','kneeL','pelvis','handR','handL'], actions: ['block', 'wall', 'walljump'], frame: null, maxDist: 0.8 },
  // stage C2a (6 December 2026): a dropping ball met on the chest or the thigh, and a pass cut out by a leg (new classes, with
  // tolerances of their own; the classes above keep theirs)
  chest:  { joints: ['chest'], actions: ['chest'], frame: 0, maxDist: 0.45, zMin: 1.0, zMax: 1.6 },
  thigh:  { joints: ['kneeR','kneeL'], actions: ['thigh'], frame: 0, maxDist: 0.45, zMin: 0.6, zMax: 1.2 },
  deflect: { joints: ['footR','footL','kneeR','kneeL'], actions: ['block'], frame: null, maxDist: 0.6, zMax: 0.4 },
  throw:  { joints: ['handR','handL'], actions: ['throw'], frame: null, pose: ['throw', 'celebrate'], maxDist: 0.5, zMin: 1.7 },   // (the painted style throws with its arms raised: celebrate)   // stage C2b: a throw-in, released from both hands above the head (a class of its own, with its own tolerance)   // (wall, walljump: a free kick that strikes a man of the wall, stage B2)
  // stage C2c (6 December 2026): the finishes with pictures of their own, each with the tolerance of the strike it is (a chip is a
  // kick, a glancing header and a diving header are headers, an overhead kick is a volley). The diving header and the overhead
  // kick are measured only with the Blender players: the painted library has no pictures for them (it is the comparison style)
  chip:     { joints: ['footR','footL'], actions: ['chip'], frame: 1, maxDist: 0.6, zMax: 0.4 },
  glance:   { joints: ['head'], actions: ['glance'], frame: 1, maxDist: 0.55, zMin: 1.3 },
  divehead: { joints: ['head'], actions: ['divehead'], frame: 1, maxDist: 0.55, zMax: 1.0, blenderOnly: true },
  bicycle:  { joints: ['footR','footL'], actions: ['bicycle'], frame: 1, maxDist: 0.6, zMin: 1.2, blenderOnly: true },
  // stage C2d (7 December 2026): the keeper's own new contacts, each with the tolerance of the save it is (the punch and the smother
  // are met with both hands, as a catch is; the fingertips over the bar reach as a parry does). The painted style reaches up as it
  // catches for the punch and the tip, and goes down as it dives for the smother
  punch:    { joints: ['handR','handL'], actions: ['punch'], frame: null, pose: ['punch', 'catch'], maxDist: 0.6, zMin: 1.7 },
  tip:      { joints: ['handR','handL'], actions: ['tip'], frame: null, pose: ['tip', 'catch'], maxDist: 0.75, zMin: 1.9 },
  smother:  { joints: ['handR','handL','chest'], actions: ['smother'], frame: null, pose: ['smother', 'dive'], maxDist: 0.6, zMax: 0.5 },
};
const FIN_CLASS = { diving: 'divehead', bicycle: 'bicycle', overhead: 'bicycle', glance: 'glance', flick: 'glance' };
const isShot = t => t===EV.SHOT_SAVED || t===EV.SHOT_WIDE || t===EV.SHOT_BLOCKED || t===EV.SHOT_POST || t===EV.GOAL;

function contactsOf(p){
  const out = [];
  for (const e of p.events){
    if (!e.from || !e.duration) continue;
    const launch = Math.round((e.matchSecond - e.duration)*100)/100;
    const strikes = isShot(e.type) || e.type===EV.PASS || e.type===EV.CROSS || e.type===EV.CLEARANCE;
    if (strikes && e.playerId){
      // (Stage Q, Q-b2: a corner flicked on at the near post is a glancing header that is not a shot; the event says how it is headed, e.headAs)
      const cls = (e.finish && FIN_CLASS[e.finish]) || (e.headAs && FIN_CLASS[e.headAs]) || (e.technique==='header'? 'header' : e.technique==='volley'? 'volley' : e.technique==='throw'? 'throw' : e.technique==='punch'? 'punch' : 'kick');
      out.push({ cls, t: launch, playerId: e.playerId, e, phase: 'launch' });
    }
    if (e.type===EV.SHOT_SAVED && e.keeperId) out.push({ cls: e.gk==='tipover'? 'tip' : e.gk==='smother'? 'smother' : e.gk==='fist'? 'punch' : e.save==='catch'? 'catch' : 'parry', t: e.matchSecond, playerId: e.keeperId, e, phase: 'arrive' });   // (stage C2d: how he made it)
    if (e.type===EV.SHOT_BLOCKED && e.blockerId) out.push({ cls: 'block', t: e.matchSecond, playerId: e.blockerId, e, phase: 'arrive' });
  }
  return out;
}

function measure(scene, c){
  const C = CLASSES[c.cls];
  const s = scene.getSceneAt(c.t); const pl = s.players.find(x=>x.id===c.playerId); if (!pl) return null;
  const ball = ballWorld(s.ball);
  const { pose, frame, lift } = poseFor(pl); const sk = skeletonInWorld(pl, pose, frame, lift);
  let best = Infinity, bestJ = null; for (const jn of C.joints){ if (!sk[jn]) continue; const d = dist3(sk[jn], ball); if (d < best){ best = d; bestJ = jn; } }
  const feet = { X: (sk.footL.X + sk.footR.X)/2, Y: (sk.footL.Y + sk.footR.Y)/2, Z: 0 };
  const ground = dist2({ X: PR.toMetres(pl.x, pl.y).X, Y: PR.toMetres(pl.x, pl.y).Y }, ball);
  const actionOk = C.actions.includes(pl.action);
  const frameOk = C.frame===null? (C.pose? actionOk && [].concat(C.pose).includes(pose) && (pose!=='fulldive' || frame===2) : true) : (actionOk && frame===C.frame);
  const zOk = (C.zMin===undefined || ball.Z >= C.zMin) && (C.zMax===undefined || ball.Z <= C.zMax);
  // the ball's heading after a strike against the flight it is on (launches only)
  let headingErr = null;
  if (c.phase==='launch'){
    const s2 = scene.getSceneAt(c.t + 0.2); const b2 = ballWorld(s2.ball);
    const want = Math.atan2((c.e.to.y - c.e.from.y)*DIM.W, (c.e.to.x - c.e.from.x)*DIM.L);
    const got = Math.atan2(b2.Y - ball.Y, b2.X - ball.X);
    const moved = dist2(b2, ball);
    headingErr = moved < 0.3? null : Math.abs(((got - want + Math.PI) % (2*Math.PI) + 2*Math.PI) % (2*Math.PI) - Math.PI)*180/Math.PI;
  }
  return { cls: c.cls, t: c.t, matchId: scene.matchId, player: pl.name, playerId: pl.id, event: c.e.type, technique: c.e.technique||'', action: pl.action, phase: +(pl.actionPhase||0).toFixed(2), pose, frame, dir: sk.dir, joint: bestJ, dist: +best.toFixed(2), ground: +ground.toFixed(2), ballZ: +ball.Z.toFixed(2), lift: +(lift||0).toFixed(2), actionOk, frameOk, zOk, headingErr: headingErr===null? null : +headingErr.toFixed(0), pass: actionOk && frameOk && zOk && best <= C.maxDist && (headingErr===null || headingErr <= 25) };
}

function auditMatch(p){
  const scene = MD.createScene(p); scene.matchId = p.matchId;
  const rows = [];
  const extra = (scene.controls || []).filter(c => CLASSES[c.kind]).map(c => ({ cls: c.kind, t: c.t, playerId: c.playerId, e: { type: 'PASS' }, phase: 'arrive' }));   // stage C2a
  const chips = new Set(scene.keyframes.filter(k => k.kind==='launch' && k.fin==='chip').map(k => k.carrier + '@' + Math.round(k.t*100)/100));   // stage C2c: a chip is chosen in the scene
  for (const c of contactsOf(p).concat(extra)){ if (c.cls==='kick' && chips.has(c.playerId + '@' + c.t)) c.cls = 'chip'; if (!STYLE && CLASSES[c.cls].blenderOnly) continue; const m = measure(scene, c); if (m) rows.push(m); }
  return rows;
}

function summarise(rows){
  const by = {};
  for (const r of rows){ (by[r.cls] = by[r.cls]||[]).push(r); }
  const q = (arr, f) => { const s = arr.slice().sort((a,b)=>a-b); return s[Math.min(s.length-1, Math.floor(s.length*f))]; };
  const out = {};
  for (const cls in by){
    const list = by[cls]; const d = list.map(r=>r.dist);
    out[cls] = { n: list.length, pass: list.filter(r=>r.pass).length, actionOk: list.filter(r=>r.actionOk).length, frameOk: list.filter(r=>r.frameOk).length, zOk: list.filter(r=>r.zOk).length,
      headingOk: list.filter(r=>r.headingErr===null || r.headingErr <= 25).length, median: q(d, 0.5), p95: q(d, 0.95), max: Math.max(...d), maxDist: CLASSES[cls].maxDist,
      worst: list.slice().sort((a,b)=>b.dist-a.dist) };
  }
  return out;
}

// the matches: with a club, that club's first n matches (the ones a player of that club would watch, reproducible in
// the game from the seed); without, the first n matches of the world's first week(s)
function matches(seed, n, club){
  const st = E.newGame({ seed, userClub: club===undefined? 3 : club }); const pres = [];
  let guard = 0;
  while (pres.length < n && guard++ < 60){
    const res = E.advanceWeek(st);
    if (st.gameOver){ st.gameOver = null; st.sackOffer = null; st.clubs[st.userClub].confidence = E.CFG.CONF_START; st.clubs[st.userClub].overdraftWeeks = 0; }
    for (const m of res){
      if (pres.length >= n) break;
      const pr = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo));
      if (club===undefined || pr.teams.home.clubId===club || pr.teams.away.clubId===club) pres.push(pr);
    }
  }
  return pres;
}

if (require.main === module){
  const arg = (k, d) => { const i = process.argv.indexOf('--'+k); return i>=0? process.argv[i+1] : d; };
  const N = +arg('matches', 20), seed = +arg('seed', 1991), worstN = +arg('worst', 6), jsonOut = arg('json', ''); const club = arg('club', ''); const rare = arg('rare', '');
  if (process.argv.includes('--no-qb2')) MD.STYLE.qb2 = false;   // (Stage Q, Q-b2: the Q-b1 closing build's picture, for comparison)
  if (rare){ MD.DEV_BUILD = true; MD.DEV_RARE = rare; }   // stage C2c: the development trigger (every shot whose circumstances allow it takes that finish), to measure the rare finishes' contacts; never in the game's release build
  const pres = matches(seed, N, club===''? undefined : +club); const rows = [];
  for (const p of pres) rows.push(...auditMatch(p));
  const sum = summarise(rows);
  console.log(`ball-contact audit, players measured: ${STYLE_NAME}${rare? '; rare finish triggered: '+rare : ''}\n${pres.length} matches (seed ${seed}${club!==''? ', club '+club+': '+pres.map(p=>p.matchId.replace('-league','')).join(' ') : ''}), ${rows.length} contacts\n`);
  console.log('class    n    pass   action  frame   height  heading  median   p95    max   limit');
  for (const cls of Object.keys(CLASSES)){ const s = sum[cls]; if (!s) continue;
    const pc = v => (100*v/s.n).toFixed(0).padStart(3)+'%';
    console.log(`${cls.padEnd(7)} ${String(s.n).padStart(4)}  ${pc(s.pass)}   ${pc(s.actionOk)}   ${pc(s.frameOk)}   ${pc(s.zOk)}    ${pc(s.headingOk)}   ${s.median.toFixed(2)}m  ${s.p95.toFixed(2)}m  ${s.max.toFixed(2)}m  ${s.maxDist.toFixed(2)}m`);
  }
  console.log('\nworst cases (distance from the striking part to the ball at the contact instant):');
  for (const cls of Object.keys(CLASSES)){ const s = sum[cls]; if (!s) continue;
    for (const r of s.worst.slice(0, worstN)) console.log(`  ${cls.padEnd(7)} ${r.matchId} t=${r.t} ${r.player} ${r.event}${r.technique? ' ('+r.technique+')' : ''} action=${r.action}@${r.phase} ${r.pose}/${r.frame} ${r.dir} ${r.joint}: ${r.dist}m (ground ${r.ground}m, ball z ${r.ballZ}m${r.lift? ', jump '+r.lift+'m' : ''})${r.headingErr!==null? ' heading off by '+r.headingErr+'°' : ''}${r.actionOk? '' : ' WRONG ACTION'}${r.frameOk? '' : ' WRONG FRAME'}${r.zOk? '' : ' WRONG HEIGHT'}`);
  }
  if (jsonOut) require('fs').writeFileSync(jsonOut, JSON.stringify({ style: STYLE || 'painted', styleName: STYLE_NAME, seed, matches: pres.map(p=>p.matchId), rows, summary: Object.fromEntries(Object.entries(sum).map(([k,v])=>[k, Object.assign({}, v, { worst: v.worst.slice(0, 20) })])) }, null, 1));
}
module.exports = { STYLE: STYLE || 'painted', STYLE_NAME, contactsOf, measure, auditMatch, summarise, matches, CLASSES, poseFor, headingFor, skeletonInWorld };
