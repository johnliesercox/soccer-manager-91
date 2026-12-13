'use strict';
// Stage Q, Q-b1: football movement and natural player behaviour, measured from what the viewer draws, with the game's own code:
// the scene (scene.js), the drawn heading (iso-actors.js: an action faces its aim, otherwise the movement facing, snapped to eight
// screen headings with its hysteresis) and the drawn picture (iso-actors.js poseFor, with the Blender library, style D, the game's).
//
// The definitions are the ones John agreed on 12 December 2026 (MATCHDAY-STAGE-Q-B1-MEASURES.md, sections 5 and 6). Before and
// after are measured with the same definitions on the same matches; nothing in this file changes between them.
//
//   Sudden direction changes   a man's drawn heading swinging three or more of the eight headings between one picture (a
//                              fifteenth of a second) and the next, with no camera cut. Explained: the swing INTO an aimed action
//                              (he turns to play the ball). Unexplained: everything else (as an action ends, setting off, standing).
//   Wrong facing               an outfield man in open play moving at 0.5 m/s or more, drawn two or more headings (90 degrees or
//                              more) from where he is going. Legitimate, and kept apart: facing the aim of an action (a pass, shot,
//                              header, tackle, or adjusting his body to receive); jockeying; facing the ball while moving sideways;
//                              a defender (his side without the ball) facing the ball while backing away; the man a pass is for
//                              facing the ball. The rest is unexplained. A spell is one man's unbroken unexplained pictures. A
//                              spell of 0.5 s or less that ends with him facing where he goes while moving at 1.2 m/s or more is a
//                              responsive turn (legitimate). Every other spell of 0.3 s or more is genuine wrong facing.
//   Sliding                    the distance a man with the ball covers (at 1 m/s or more) while his picture does not change (over
//                              0.6 m at a time), as a share of the distance he covers; and, on the walking and running pictures,
//                              how far the planted foot slides over the grass per metre travelled (the method of foot-slip.js).
//                              (Added at the second iteration, 12 December 2026, beside that figure and not instead of it: the
//                              method takes the lower foot as the planted one, in the air or not, so a foot coming down to land
//                              or just lifted is counted as sliding. The same slide is also given in its two parts: while that
//                              foot is on the grass, its joint 0.08 m up or less, and while it is in the air.)
//   Stationary possession      the man on the ball (not a keeper), in open play, under 0.3 m/s for a second or more. It is
//                              unnatural when for a second or more of it nothing football is drawn: the idle picture, or one
//                              picture held unchanged.
//   Collective inactivity      open play in which no more than two outfield men move (0.5 m/s or more) for a second or more,
//                              unless the keeper has the ball in his hands.
//   Stoppages                  from the ball going dead to the restart, by kind (from the record: throw-in, goal kick, corner,
//                              free kick, penalty, offside, goal, substitution, injury, booking, dismissal, half-time, and the
//                              rest), counted from the stoppage's second second (the first is the play running out). A man has a
//                              reason to move at the restart if he is the taker, the man the restart goes to or his marker, a
//                              team-mate of the taker within 15 m of the ball (showing for it), or a defender within 3 m of an
//                              attacker within 20 m of the ball (marking). Sprinting (over 5.5 m/s) is unnecessary when, at that
//                              moment, he could reach the place he restarts from at a jog (3.6 m/s) in the time left. A far man
//                              (20 m or more from the ball, without a reason) is rushing back when over 4 m/s 0.4 s before the
//                              restart; the stoppage gave him time when the ground he covered from its second second, over the
//                              time it lasted after that, needs no more than a jog. Celebrations and confrontations are not
//                              counted as sprinting (men run to celebrate and to confront).
//
// Two views: the sample (20 thirty-second windows of each match, 15 pictures a second, five seconds drawn before each window and
// not counted, so every man carries his heading and stride in), and the highlights (every passage the match screen shows at the
// highlights pace, whole). Rates in the sample are converted to a whole match with the open-play time each match has.
//
//   node tools/qb1-audit.js [--seed 4242] [--matches 12] [--windows 20] [--subs on|off] [--qb1 on|off] [--json out.json]
//                           [--examples] [--no-highlights] [--root <a checkout>] [--as-drawn]
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..'))); const SEED = +opt('seed', 4242), MATCHES = +opt('matches', 12), WINDOWS = +opt('windows', 20), JSONOUT = opt('json', '');
const SUBS = opt('subs', 'off') === 'on', HL = !args.includes('--no-highlights'), EXAMPLES = args.includes('--examples');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
for (const f of ['sprites.js', 'renderers/iso-projection.js', 'iso-sprites.js', 'iso-moves.js', 'iso-assets.js', 'renderers/iso-pitch.js', 'renderers/iso-stadium.js', 'renderers/iso-actors.js']) if (fs.existsSync(path.join(ROOT, 'src/matchday', f))) require(path.join(ROOT, 'src/matchday', f));
const MD = globalThis.Matchday, EV = MD.EVENT; const ACT = MD.iso.actors, PR = MD.iso.projection, GAIT = ACT.GAIT; const L = 105, W = 68;
if (opt('qb1')) MD.STYLE.qb1 = opt('qb1') === 'on'; if (opt('cadence')) MD.STYLE.qb1Cadence = +opt('cadence');   // (--cadence: a trial of quicker strides, for the report)
// (--library: another index of the style's pictures. --library compare: the comparison library, the game's pictures with the
// ones the longer strides replaced beside them, tools/blender-library/compare-index.js. --stride old, the first checkpoint's
// walking and running pictures, needs them, so it reads the comparison library where the checkout has an archive.)
const OLD_STRIDE = !!opt('stride') && opt('stride') !== 'long', HAS_ARCHIVE = fs.existsSync(path.join(ROOT, 'assets/matchday/archive/D/blender-24.json'));
const LIB = (f => f === 'compare'? require(path.join(ROOT, 'tools/blender-library/compare-index.js'))(ROOT, 24) : JSON.parse(fs.readFileSync(f, 'utf8')))(opt('library', OLD_STRIDE && HAS_ARCHIVE? 'compare' : path.join(ROOT, 'assets/matchday/isometric/D/blender-24.json'))); MD.isoAssets.library = () => LIB;
if (opt('stride')) MD.STYLE.qb1Stride = OLD_STRIDE? false : undefined;
globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
const FPS = 15, DT = 1/FPS, WIN = 30, WARM = 5;
const LOCO = { walk: 1, stride: 1, sprint: 1, accel: 1, carrywalk: 1, qwalk: 1, qjog: 1, qrun: 1, qsprint: 1, qtrot: 1, qaccel: 1, qcarry: 1, qcarryjog: 1 };   // (the pictures a man walks and runs in; qwalk to qsprint are the longer strides of Q-b1's second iteration, named here so that their feet are measured as the others' are; the last four are the closeout's, each in the place of one already measured: the trot for the run, the sprint start, and the ball in the hands walking and at a jog for carrywalk)
const GRASS = 0.08;   // metres: a foot whose joint is this low is on the grass (a standing foot's is at 0.05)
const feetCache = {}; const feet = (pose, frame) => { const k = pose + ':' + frame; if (!feetCache[k]){ const j = MD.isoMoves.pose(pose, frame % (LIB.poses[pose] || 1)); feetCache[k] = { L: j.footL, R: j.footR }; } return feetCache[k]; };
const AIMED = new Set(['pass', 'shoot', 'volley', 'header', 'dive', 'catch', 'tackle', 'block', 'receive', 'chest', 'thigh', 'throw', 'placed', 'chip', 'glance', 'divehead', 'bicycle', 'punch', 'tip', 'smother', 'highfive']);
const HYST = ACT.HYST || 0.2;
const dm = (a, b) => Math.hypot((a.x - b.x)*L, (a.y - b.y)*W);
const angleTo = (pl, pt) => Math.atan2((pt.y - pl.y)*W, (pt.x - pl.x)*L);
// the heading the man is drawn with, exactly as iso-actors.js actorItem chooses it (the viewer's own function when it has one)
function drawnDir(pl, a, t, ctx, cut){ if (ACT.heading) return ACT.heading(pl, a, t, ctx, cut); const act = pl.action || 'none';
  if (pl.aim && AIMED.has(act) && Math.hypot((pl.aim.x - pl.x)*L, (pl.aim.y - pl.y)*W) > 0.4){ a.dir = PR.dir8(angleTo(pl, pl.aim) + (act === 'bicycle'? Math.PI : 0), a.dir, 0.05); return 'aim'; }
  if (pl.facingAngle !== undefined && (pl.speedMs > 0.2 || act !== 'none')) a.dir = PR.dir8(pl.facingAngle, a.dir, HYST);
  return 'move'; }
// --as-drawn (the second iteration). Until then the viewer turned three gestures to the camera after choosing the heading (a
// man shown a card, a man in dismay, arms aloft and the group hug: iso-actors.js actorItem, since 14 November 2026), and this
// tool, which takes the heading from the viewer's heading(), did not: a man in one of them who was walking or running was
// drawn facing the camera whichever way he went, and was read here as facing the way he went. From the second iteration the
// rule is inside heading() (and is for a man standing in the gesture only), so the tool reads that build as it is drawn. For a
// build without it (the first checkpoint, or Q-b1 switched off) --as-drawn applies the old rule here as the viewer did.
// Without the option those builds are read as every figure before the second iteration was.
const AS_DRAWN = args.includes('--as-drawn'), FRONT_AFTER = AS_DRAWN && !(ACT.frontInHeading && MD.STYLE.qb1 !== false);
function frontAfter(pl, a){ const act = pl.action || 'none', dv = (pl.actionDetail && pl.actionDetail.variant) || 0;
  if (act === 'booked' || act === 'dismay' || (act === 'celebrate' && (dv === 0 || dv === 3))){ a.dir = 'S'; if (MD.STYLE.qb1 !== false) a.ang = MD.isoSprites.HEADING.S; } }
const steps = (d1, d2) => { const i = PR.DIRS.indexOf(d1), j = PR.DIRS.indexOf(d2); const k = Math.abs(i - j) % 8; return Math.min(k, 8 - k); };
const ballLive = s => s.ball && (s.ball.state === 'travelling' || s.ball.state === 'controlled' || s.ball.state === 'loose');

function newView(){ return { minutes: 0, allMinutes: 0, snaps: {}, snapEx: [], facing: { moving: 0, aligned: 0, oneOff: 0, legit: {}, unexplainedFrames: 0, genuine: [], turns: 0, genuineEx: [] },
  carry: { withBall: { dist: 0, held: 0, byPose: {}, slide: 0, slideDist: 0 }, without: { dist: 0, held: 0, byPose: {}, slide: 0, slideDist: 0 }, gait: {} },
  poss: { spells: 0, unnatural: 0, seconds: [], shown: {}, pressured: 0, unnaturalEx: [] }, still: { episodes: [], keeper: 0 } }; }
const V = { sample: newView(), highlights: newView() };
const STOP = { all: {}, highlights: {} };
const META = { seed: SEED, subs: SUBS, qb1: MD.STYLE.qb1 === true, qb1Switch: MD.STYLE.qb1 === false? 'off' : MD.STYLE.qb1 === true? 'on' : 'default',   // (the header used to read "switch off" for a build left at its default, which from the first checkpoint is on: corrected at the closeout, 13 December 2026)
   asDrawn: AS_DRAWN || !!(ACT.frontInHeading && MD.STYLE.qb1 !== false), matches: 0, openMinutes: 0, matchMinutes: 0, hlMinutes: 0, hlOpenMinutes: 0 };

// the record's windows in which the ball is held and play is stopped, though the scene shows no set piece: a stoppage for an
// injury or a change (Stage S), and each kick-off until the ball is played
function deadWindows(p, scene){ const w = [];
  for (const e of p.events){ if (e.type === EV.STOPPAGE && e.until) w.push([e.matchSecond, e.until]);
    if (e.type === EV.KICK_OFF || e.type === EV.SECOND_HALF || e.type === EV.ET_START){ let t = e.matchSecond; for (; t < e.matchSecond + 6; t += 0.1){ const s = scene.getSceneAt(t); if (s.ball && s.ball.state === 'travelling') break; } w.push([e.matchSecond - 0.01, t]); } }
  return w; }
const inW = (w, t) => w.some(x => t >= x[0] && t < x[1]);
// The free-kick taker waiting over the ball after an offside (John, 13 December 2026: "I'm happy for the free-kick taker
// waiting over the ball to be classified as a legitimate stoppage rather than unnatural stationary possession. Please apply the
// revised definition consistently to both the before and after measurements and retain the original figures for
// transparency."). From the whistle until the free kick is played, a spell of the man the record names as its taker standing
// over the ball is a stoppage, not stationary possession. Both figures are always given: the revised one, and the original
// one (every such spell counted, as every figure before 13 December was). No other measure is touched.
function offsideWaits(p, scene){ const w = [];
  for (const e of p.events) if (e.type === EV.OFFSIDE && e.restartAt){ const from = e.whistleAt || e.matchSecond; let t = Math.max(from, e.restartAt); for (; t < from + 30; t += 0.1){ const s = scene.getSceneAt(t); if (s.ball && s.ball.state === 'travelling') break; } w.push([from, t, String(e.takerId)]); }
  return w; }

// one picture of one view: every man's drawn heading and picture, then the measures
function picture(v, s, t, A, counted, open, ex){ const carrier = s.players.find(q => q.hasBall && !q.sentOff); let movers = 0;
  if (counted){ v.allMinutes += DT/60; if (open) v.minutes += DT/60; }
  const possTeam = carrier? carrier.teamId : null; const ctx = { ball: s.ball, poss: possTeam };
  for (const pl of s.players){ if (pl.sentOff) continue; const outfield = pl.role !== 'GK';
    let a = A[pl.id], fresh = false; if (!a){ a = A[pl.id] = { dir: 'S', dist: 0, lx: pl.x, ly: pl.y, sp: null, sig: null, held: 0, stillFor: 9 }; fresh = true; }   // (a man's first picture: the heading he had before it was never drawn)
    const moved = Math.hypot((pl.x - a.lx)*L, (pl.y - a.ly)*W); const cut = moved >= 12 || s.lastCut === t;
    if (!cut){ a.dist += moved; GAIT.advance(a, moved, pl.movement, pl.speedMs); } a.lx = pl.x; a.ly = pl.y;
    const was = a.dir, wasHow = a.how, wasStill = a.stillFor; const how = drawnDir(pl, a, t, ctx, cut); a.how = how; if (FRONT_AFTER) frontAfter(pl, a); const pf = ACT.poseFor(pl, a, t);
    a.stillFor = pl.speedMs < 0.5? a.stillFor + DT : 0; a.pose = pf.pose; a.sig = pf.pose + ':' + pf.frame;
    // sudden direction changes: every man, every picture shown (open play and stoppages), no camera cut
    if (counted && !cut && !fresh && steps(was, a.dir) >= 3 && s.setPiece !== 'celebration'){
      const k = how === 'aim'? 'explained: into an action' : wasHow === 'aim'? 'as an action ends' : wasStill > 0.3 && pl.speedMs >= 0.5? 'setting off from standing' : pl.speedMs < 0.5? 'standing' : 'moving';
      v.snaps[k] = (v.snaps[k] || 0) + 1;
      if (k !== 'explained: into an action' && v.snapEx.length < 16) v.snapEx.push({ match: ex.match, t: +t.toFixed(2), id: pl.id, from: was, to: a.dir, speed: +pl.speedMs.toFixed(2), pose: pf.pose, intent: pl.intent, action: pl.action || 'none', kind: k }); }
    if (!outfield || !open || cut){ closeSpell(v, a, false, ex); a.held = 0; a.planted = null; a.lastSig = a.sig; continue; }
    if (pl.speedMs >= 0.5) movers++;
    // wrong facing
    if (pl.speedMs >= 0.5 && counted){ const F = v.facing; F.moving++;
      const go = PR.dir8(Math.atan2(pl.vy*W, pl.vx*L), null, 0); const off = steps(a.dir, go);
      if (off <= 1){ if (off === 0) F.aligned++; else F.oneOff++; closeSpell(v, a, true, ex); }
      else { const toBall = PR.dir8(angleTo(pl, s.ball), null, 0), watching = steps(a.dir, toBall) <= 1;
        const why = how === 'aim'? 'facing the aim of an action' : (pf.pose === 'jockey' || pl.intent === 'jockey')? 'jockeying'
          : watching && off === 2? 'sideways, watching the ball' : watching && possTeam && pl.teamId !== possTeam? 'backing away, watching the ball'
          : watching && pl.intent === 'receiver'? 'the man a pass is for, facing the ball' : null;
        if (why){ F.legit[why] = (F.legit[why] || 0) + 1; closeSpell(v, a, false, ex); }
        else { F.unexplainedFrames++; if (!a.sp) a.sp = { n: 0, v: 0, t, intent: pl.intent, pose: pf.pose }; a.sp.n++; a.sp.v += pl.speedMs; } } }
    else closeSpell(v, a, false, ex);
    // sliding
    if (counted){ const c = pl.hasBall? v.carry.withBall : v.carry.without;
      if (LOCO[pf.pose] && pl.speedMs >= 0.5){ const g = feet(pf.pose, pf.frame); a.s = (a.s || 0) + moved;
        const lowL = g.L[2] < g.R[2] - 0.01, lowR = g.R[2] < g.L[2] - 0.01; const planted = lowL? 'L' : lowR? 'R' : (a.planted || 'L'); const fw = a.s + g[planted][0];
        if (a.planted !== planted){ if (a.planted && a.stance > 0){ const sl = Math.abs(a.footLast - a.footFirst); c.slide += sl; c.slideDist += a.stance; const G = v.carry.gait[a.stancePose] || (v.carry.gait[a.stancePose] = { slide: 0, dist: 0 }); G.slide += sl; G.dist += a.stance;
            c.slideGrass = (c.slideGrass || 0) + Math.abs(a.onGrass || 0); c.slideAir = (c.slideAir || 0) + Math.abs(a.inAir || 0); G.grass = (G.grass || 0) + Math.abs(a.onGrass || 0); G.air = (G.air || 0) + Math.abs(a.inAir || 0); }   // (also measured, the same slide in its two parts: see the report)
          a.footFirst = fw; a.stance = 0; a.stancePose = pf.pose; a.onGrass = 0; a.inAir = 0; }
        else { a.stance += moved; if (g[planted][2] <= GRASS) a.onGrass = (a.onGrass || 0) + (fw - a.footLast); else a.inAir = (a.inAir || 0) + (fw - a.footLast); }
        a.planted = planted; a.footLast = fw; } else { a.planted = null; a.stance = 0; }
      if (pl.speedMs >= 0.2 && pl.speedMs < 1.0){ c.slowDist = (c.slowDist || 0) + moved; if (a.sig === a.lastSig){ a.creep = (a.creep || 0) + moved; } else { if ((a.creep || 0) > 0.3) c.creep = (c.creep || 0) + a.creep; a.creep = 0; } } else { if ((a.creep || 0) > 0.3) c.creep = (c.creep || 0) + a.creep; a.creep = 0; }
      if (pl.speedMs >= 1.0){ c.dist += moved;
        if (a.sig === a.lastSig){ a.held += moved; a.heldPose = pf.pose; } else { if (a.held > 0.6){ c.held += a.held; c.byPose[a.heldPose] = (c.byPose[a.heldPose] || 0) + a.held; } a.held = 0; } }
      else { if (a.held > 0.6){ c.held += a.held; c.byPose[a.heldPose] = (c.byPose[a.heldPose] || 0) + a.held; } a.held = 0; } }
    a.lastSig = a.sig; }
  // stationary possession
  const P = v.poss; const ps = A.__poss;
  const holding = open && carrier && carrier.role !== 'GK' && s.ball.state === 'controlled' && carrier.speedMs < 0.3;
  if (holding){ const ac = A[carrier.id]; let r = ps && ps.id === carrier.id? ps : null;
    if (!r){ endPoss(v, ps, counted, ex); r = A.__poss = { id: carrier.id, n: 0, run: 0, longest: 0, shown: {}, press: false, t, sig: null }; }
    r.n++; if (ex.waits && ex.waits.some(x => t >= x[0] && t < x[1] && x[2] === String(carrier.id))) r.wait = (r.wait || 0) + 1; const inactive = ac.pose === 'idle' || ac.sig === r.sig; r.run = inactive? r.run + 1 : 0; if (r.run > r.longest) r.longest = r.run; r.sig = ac.sig;
    const shown = ac.pose + (carrier.action && carrier.action !== 'none'? ' (' + carrier.action + ')' : ''); r.shown[shown] = (r.shown[shown] || 0) + 1;
    if (s.players.some(q => q.teamId !== carrier.teamId && !q.sentOff && dm(q, carrier) < 3)) r.press = true; r.counted = counted; }
  else if (ps){ endPoss(v, ps, counted, ex); A.__poss = null; }
  // collective inactivity
  const keeperHolds = carrier && carrier.role === 'GK' && s.ball.state === 'controlled';
  if (open && movers <= 2 && !keeperHolds){ if (!A.__still) A.__stillAt = { t, ball: s.ball.state + (s.ball.inFlight? ' in the air' : ''), carrier: carrier? carrier.intent + (carrier.role === 'GK'? ' (keeper)' : '') : '-' }; A.__still = (A.__still || 0) + 1; }
  else { if (counted && (A.__still || 0)*DT >= 1){ v.still.episodes.push(A.__still*DT); if ((v.still.ex || (v.still.ex = [])).length < 12) v.still.ex.push(Object.assign({ match: ex.match, seconds: +(A.__still*DT).toFixed(2) }, A.__stillAt)); } A.__still = 0; }
  if (open && movers <= 2 && keeperHolds && counted) v.still.keeper += DT; }
function closeSpell(v, a, aligned, ex){ const sp = a.sp; if (!sp) return; a.sp = null; const d = sp.n*DT, speed = sp.v/sp.n;
  if (aligned && d <= 0.5 && speed >= 1.2){ v.facing.turns++; return; }
  if (d >= 0.3){ v.facing.genuine.push(d); if (v.facing.genuineEx.length < 12 && d >= 0.6) v.facing.genuineEx.push({ match: ex.match, t: +sp.t.toFixed(2), seconds: +d.toFixed(2), speed: +speed.toFixed(2), intent: sp.intent, pose: sp.pose }); } }
function endPoss(v, r, counted, ex){ if (!r || !r.counted || r.n*DT < 1) return; const P = v.poss; P.spells0 = (P.spells0 || 0) + 1; if (r.longest*DT >= 1) P.unnatural0 = (P.unnatural0 || 0) + 1;   // (the original definition: every spell)
  if ((r.wait || 0)*2 > r.n){ P.waits = (P.waits || 0) + 1; return; }   // (the revised definition: the taker's wait after an offside is a stoppage)
  P.spells++; P.seconds.push(r.n*DT); if (r.press) P.pressured++;
  for (const [k, n] of Object.entries(r.shown)) P.shown[k] = (P.shown[k] || 0) + n*DT;
  if (r.longest*DT >= 1){ P.unnatural++; if (P.unnaturalEx.length < 10) P.unnaturalEx.push({ match: ex.match, t: +r.t.toFixed(2), seconds: +(r.n*DT).toFixed(2), shown: Object.keys(r.shown).join(', ') }); } }

// the kind of a stoppage, from the record around it
const KINDS = [[EV.HALF_TIME, 'half-time'], [EV.SECOND_HALF, 'half-time'], [EV.GOAL, 'goal'], [EV.NO_GOAL, 'goal disallowed'], [EV.SENT_OFF, 'dismissal'], [EV.INJURY, 'injury'], [EV.SUBSTITUTION, 'substitution'],
  [EV.CARD, 'booking'], [EV.PENALTY, 'penalty'], [EV.FREE_KICK, 'free kick'], [EV.CORNER, 'corner'], [EV.GOAL_KICK, 'goal kick'], [EV.OFFSIDE, 'offside'], [EV.THROW_IN, 'throw-in'], [EV.CONFRONTATION, 'confrontation']];
function kindOf(p, from, to){ const ev = p.events.filter(e => e.matchSecond >= from - 1.5 && e.matchSecond <= to + 0.3); for (const [t, k] of KINDS) if (ev.some(e => e.type === t)) return k; return 'other'; }

function stoppages(p, scene, dead, segs, end, isOpen){ let st = null; const SD = 0.2;
  for (let t = 3; t < end - 1; t += SD){ const s = scene.getSceneAt(t); const isDead = !isOpen(s, t) && !(st && s.ball && s.ball.state === 'travelling');   // (the restart: the ball played again, though the set piece's own scene goes on through its flight)
    if (isDead && !st) st = { from: t, frames: [], pos0: null };
    if (isDead && st){ if (t - st.from >= 1.0){ if (!st.pos0){ st.pos0 = {}; for (const q of s.players) st.pos0[q.id] = { x: q.x, y: q.y }; st.t0 = t; }
        st.frames.push({ t, sp: s.setPiece, men: s.players.filter(q => !q.sentOff && q.role !== 'GK').map(q => ({ id: q.id, x: q.x, y: q.y, v: q.speedMs, team: q.teamId })) }); } }
    if (!isDead && st){ const dur = t - st.from; if (dur >= 2 && st.frames.length && !['finish'].includes(s.setPiece)) record(p, scene, st, t, segs); st = null; } } }
function record(p, scene, st, restart, segs){ let kind = kindOf(p, st.from, restart); if (kind === 'other' && st.frames.some(f => f.sp === 'offside')) kind = 'offside'; const inHL = segs.some(g => restart >= g.a && restart <= g.b);
  const b4 = scene.getSceneAt(restart - 0.4), after = scene.getSceneAt(restart + 0.6), later = scene.getSceneAt(restart + 2.5);
  const taker = (b4.players.find(q => q.hasBall) || after.players.find(q => q.hasBall) || {}).id;
  const atkTeam = (b4.players.find(q => q.id === taker) || {}).teamId || (b4.players.find(q => q.hasBall) || {}).teamId;
  const recv = (later.players.find(q => q.hasBall && q.id !== taker) || {}).id;
  const men = b4.players.filter(q => !q.sentOff && q.role !== 'GK'); const byId = {}; for (const q of men) byId[q.id] = q;
  const reason = q => { if (q.id === taker || q.id === recv) return true; const dB = dm(q, b4.ball);
    if (recv && byId[recv] && q.teamId !== atkTeam && dm(q, byId[recv]) < 5) return true;
    if (q.teamId === atkTeam && dB < 15) return true;
    if (q.teamId !== atkTeam && men.some(o => o.teamId === atkTeam && dm(o, b4.ball) < 20 && dm(o, q) < 3)) return true; return false; };
  const posAt = {}; for (const q of men) posAt[q.id] = q;
  for (const key of inHL? ['all', 'highlights'] : ['all']){ const K = STOP[key][kind] || (STOP[key][kind] = { n: 0, seconds: 0, men: 0, sprinted: 0, needless: 0, standing: 0, manFrames: 0, movingFrames: 0, jog36: 0, running: 0, runningNoReason: 0, far: 0, farTime: 0, rushing: 0, together: 0 });
    K.n++; K.seconds += restart - st.from;
    const ids = new Set(); const spr = {}, nl = {};
    let prevIds = null; for (const f of st.frames){ const counts = f.sp !== 'celebration' && f.sp !== 'confront'; const here = new Set(f.men.map(m => m.id));
      for (const m of f.men){ ids.add(m.id); K.manFrames++; if (prevIds && !prevIds.has(m.id)) continue; if (m.v < 0.3) K.standing++; else { K.movingFrames++; if (Math.abs(m.v - 3.6) < 0.05) K.jog36++; }   // (skipped: a substitute's first picture on the pitch, as he has just appeared)
        if (counts && m.v > 5.5 && m.id !== taker){ spr[m.id] = true; const to = posAt[m.id]; const left = Math.max(0.2, restart - 0.4 - f.t); if (to && dm(m, to)/left < 3.6) nl[m.id] = true; } } prevIds = here; }
    K.men += ids.size; K.sprinted += Object.keys(spr).length; K.needless += Object.keys(nl).length;
    for (const q of men){ const r = reason(q); if (q.speedMs > 2.2){ K.running++; if (!r) K.runningNoReason++; }
      if (!r && dm(q, b4.ball) >= 20){ K.far++; const p0 = st.pos0[q.id]; const avail = restart - 0.4 - st.t0;
        if (p0 && avail > 0.5 && dm(p0, q)/avail <= 3.6){ K.farTime++; if (q.speedMs > 4) K.rushing++; } } }
    // everyone setting off together: men under 0.3 m/s 0.6 s before the restart and over 2 m/s 0.4 s after it
    const pre = scene.getSceneAt(restart - 0.6), post = scene.getSceneAt(restart + 0.4); const v0 = {}; for (const q of pre.players) v0[q.id] = q.speedMs;
    if (post.players.filter(q => !q.sentOff && q.role !== 'GK' && v0[q.id] < 0.3 && q.speedMs > 2).length >= 10) K.together++; } }

// ---- the sample
E.CFG.SUBS.on = SUBS;
const st = E.newGame({ seed: SEED, userClub: 3 });
outer: for (let w = 0; w < 8; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (let i = 0; i < res.length; i += 5){ if (META.matches >= MATCHES) break outer;
    let p; try { p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); } catch (e){ continue; }
    const scene = MD.createScene(p); const end = p.events[p.events.length - 1].matchSecond; META.matches++; const ex = { match: p.matchId };
    const dead = deadWindows(p, scene); ex.waits = offsideWaits(p, scene);
    // an offside's own scene (Stage D, D-a) starts as the pass is played: until the whistle the ball is still in play
    const whistles = p.events.filter(e => e.type === EV.OFFSIDE).map(e => e.whistleAt || e.matchSecond); const beforeWhistle = t => whistles.some(w => t < w && w - t < 15);
    const isOpen = (s, t) => ballLive(s) && (!s.setPiece || (s.setPiece === 'offside' && beforeWhistle(t))) && !inW(dead, t);
    let segs = []; if (HL){ try { segs = MD.createPlayback(p).timeMap().segs.filter(g => !g.ff); } catch (e){ segs = []; } }
    // open-play time of the whole match (5 pictures a second), to turn the sample's rates into a whole match's
    for (let t = 0; t < end; t += 0.2){ const s = scene.getSceneAt(t); META.matchMinutes += 0.2/60; if (isOpen(s, t)) META.openMinutes += 0.2/60; }
    for (let k = 0; k < WINDOWS; k++){ const t0 = 15 + (end - 25 - WIN)*k/(WINDOWS - 1); const A = {};
      for (let f = -WARM*FPS; f <= WIN*FPS; f++){ const t = t0 + f*DT; const s = scene.getSceneAt(t); picture(V.sample, s, t, A, f > 0, isOpen(s, t), ex); } }
    for (const g of segs){ const A = {};
      for (let t = Math.max(0, g.a - WARM); t <= g.b; t += DT){ const s = scene.getSceneAt(t); const c = t >= g.a; if (c){ META.hlMinutes += DT/60; if (isOpen(s, t)) META.hlOpenMinutes += DT/60; } picture(V.highlights, s, t, A, c, isOpen(s, t), ex); } }
    stoppages(p, scene, dead, segs, end, isOpen);
    if (args.includes('--progress')) process.stderr.write(`match ${META.matches} ${p.matchId}\n`);
  } }

// ---- report
const sum = a => a.reduce((x, y) => x + y, 0), med = a => { const b = a.slice().sort((x, y) => x - y); return b.length? b[b.length >> 1] : 0; };
const pct = (x, n, d = 2) => n? (100*x/n).toFixed(d) + '%' : '-'; const f1 = x => (+x).toFixed(1);
const out = { meta: META, views: {}, stoppages: {} };
const openPerMatch = META.openMinutes/META.matches, matchMin = META.matchMinutes/META.matches;
console.log(`Q-b1 audit: seed ${SEED}, substitution rules ${SUBS? 'on' : 'off'}, Q-b1 ${MD.STYLE.qb1 === false? 'switched off' : MD.STYLE.qb1 === true? 'switched on' : 'as the build has it (on from the first checkpoint)'}; ${META.matches} matches (${f1(matchMin)} minutes each, ${f1(openPerMatch)} of them open play)`);
for (const [name, v] of Object.entries(V)){ if (name === 'highlights' && !HL) continue;
  // per match: the sample is scaled up by its share of each match; the highlights are measured whole
  const kOpen = name === 'sample'? (META.openMinutes/Math.max(1e-9, v.minutes))/META.matches : 1/META.matches;
  const kAll = name === 'sample'? (META.matchMinutes/Math.max(1e-9, v.allMinutes))/META.matches : 1/META.matches;
  const F = v.facing, G = F.genuine, sn = v.snaps; const unexpl = Object.entries(sn).filter(([k]) => !k.startsWith('explained')).reduce((x, [, n]) => x + n, 0);
  const o = out.views[name] = {
    minutesMeasured: +v.allMinutes.toFixed(1), openMinutesMeasured: +v.minutes.toFixed(1),
    suddenChangesPerMatch: { unexplained: unexpl*kAll, byKind: Object.fromEntries(Object.entries(sn).map(([k, n]) => [k, n*kAll])) },
    facing: { movingPictures: F.moving, aligned: F.aligned/F.moving, oneOff: F.oneOff/F.moving, legitimate: Object.fromEntries(Object.entries(F.legit).map(([k, n]) => [k, n/F.moving])), unexplainedShare: F.unexplainedFrames/F.moving,
      genuineSpellsPerMatch: G.length*kOpen, genuineMedian: med(G), genuineLongest: Math.max(0, ...G), genuineOver05PerMatch: G.filter(x => x > 0.5).length*kOpen, responsiveTurnsPerMatch: F.turns*kOpen, genuineSeconds: sum(G) },
    sliding: { withBall: { metres: v.carry.withBall.dist, unchangingShare: v.carry.withBall.held/Math.max(1e-9, v.carry.withBall.dist), byPose: v.carry.withBall.byPose, footSlidePerMetre: v.carry.withBall.slide/Math.max(1e-9, v.carry.withBall.slideDist) },
      without: { metres: v.carry.without.dist, unchangingShare: v.carry.without.held/Math.max(1e-9, v.carry.without.dist), byPose: v.carry.without.byPose, footSlidePerMetre: v.carry.without.slide/Math.max(1e-9, v.carry.without.slideDist) },
      footSlidePerMetre: (v.carry.withBall.slide + v.carry.without.slide)/Math.max(1e-9, v.carry.withBall.slideDist + v.carry.without.slideDist),
      footSlideOnGrassPerMetre: ((v.carry.withBall.slideGrass || 0) + (v.carry.without.slideGrass || 0))/Math.max(1e-9, v.carry.withBall.slideDist + v.carry.without.slideDist),
      footSlideInAirPerMetre: ((v.carry.withBall.slideAir || 0) + (v.carry.without.slideAir || 0))/Math.max(1e-9, v.carry.withBall.slideDist + v.carry.without.slideDist),
      byGait: Object.fromEntries(Object.entries(v.carry.gait).map(([k, g]) => [k, { metres: +g.dist.toFixed(0), slidePerMetre: g.slide/Math.max(1e-9, g.dist), onGrassPerMetre: (g.grass || 0)/Math.max(1e-9, g.dist), inAirPerMetre: (g.air || 0)/Math.max(1e-9, g.dist) }])) },
    possession: { stillSpellsPerMatch: v.poss.spells*kOpen, unnaturalPerMatch: v.poss.unnatural*kOpen, offsideWaitsPerMatch: (v.poss.waits || 0)*kOpen, original: { stillSpellsPerMatch: (v.poss.spells0 || 0)*kOpen, unnaturalPerMatch: (v.poss.unnatural0 || 0)*kOpen }, median: med(v.poss.seconds), pressured: v.poss.pressured/Math.max(1, v.poss.spells), shownSeconds: v.poss.shown },
    inactivity: { episodesPerMatch: v.still.episodes.length*kOpen, secondsPerMatch: sum(v.still.episodes)*kOpen, keeperHoldingSecondsPerMatch: v.still.keeper*kOpen } };
  console.log(`\n== ${name === 'sample'? 'The sample (open-play windows), scaled to a whole match' : 'The highlights (every passage shown at the highlights pace), per match'}: ${f1(v.allMinutes)} minutes measured, ${f1(v.minutes)} of open play`);
  console.log(`Sudden direction changes, a match: unexplained ${f1(o.suddenChangesPerMatch.unexplained)} (${Object.entries(o.suddenChangesPerMatch.byKind).filter(([k]) => !k.startsWith('explained')).sort((x, y) => y[1] - x[1]).map(([k, n]) => k + ' ' + f1(n)).join(', ')}); explained, into an action: ${f1(o.suddenChangesPerMatch.byKind['explained: into an action'] || 0)}`);
  console.log(`Facing: ${F.moving} moving pictures; the way he goes ${pct(F.aligned, F.moving)}, one heading off ${pct(F.oneOff, F.moving)}; legitimate: ${Object.entries(F.legit).sort((x, y) => y[1] - x[1]).map(([k, n]) => k + ' ' + pct(n, F.moving)).join(', ')}; unexplained ${pct(F.unexplainedFrames, F.moving)}`);
  console.log(`  genuine wrong-facing spells (0.3 s or more): ${f1(o.facing.genuineSpellsPerMatch)} a match (median ${med(G).toFixed(2)} s, longest ${o.facing.genuineLongest.toFixed(2)} s; over 0.5 s ${f1(o.facing.genuineOver05PerMatch)} a match); responsive turns kept apart ${f1(o.facing.responsiveTurnsPerMatch)} a match`);
  console.log(`Sliding: with the ball, ${pct(v.carry.withBall.held, v.carry.withBall.dist, 3)} of ${v.carry.withBall.dist.toFixed(0)} m on an unchanging picture (${Object.entries(v.carry.withBall.byPose).sort((x, y) => y[1] - x[1]).map(([k, m]) => k + ' ' + m.toFixed(0) + ' m').join(', ') || 'none'}); without, ${pct(v.carry.without.held, v.carry.without.dist, 3)}`);
  const cr = (v.carry.withBall.creep || 0) + (v.carry.without.creep || 0), sd = (v.carry.withBall.slowDist || 0) + (v.carry.without.slowDist || 0); o.sliding.slowCreepShare = cr/Math.max(1e-9, sd);
  console.log(`  slow creep (also measured): under 1 m/s, ${pct(cr, sd, 2)} of ${sd.toFixed(0)} m covered on an unchanging picture (over 0.3 m at a time)`);
  console.log(`  foot slide per metre on the walking and running pictures: ${o.sliding.footSlidePerMetre.toFixed(3)} m (with the ball ${o.sliding.withBall.footSlidePerMetre.toFixed(3)}, without ${o.sliding.without.footSlidePerMetre.toFixed(3)}); by picture: ${Object.entries(o.sliding.byGait).map(([k, g]) => k + ' ' + g.slidePerMetre.toFixed(3) + ' (' + g.metres + ' m)').join(', ')}`);
  console.log(`  also measured, the same slide in its two parts: while that foot is on the grass ${o.sliding.footSlideOnGrassPerMetre.toFixed(3)} m a metre, while it is in the air (coming down to land, or just lifted: it is still the lower foot) ${o.sliding.footSlideInAirPerMetre.toFixed(3)}; by picture: ${Object.entries(o.sliding.byGait).map(([k, g]) => k + ' ' + g.onGrassPerMetre.toFixed(3) + ' / ' + g.inAirPerMetre.toFixed(3)).join(', ')}`);
  console.log(`Stationary possession: the man on the ball still a second or more ${f1(o.possession.stillSpellsPerMatch)} a match (median ${med(v.poss.seconds).toFixed(1)} s; an opponent within 3 m in ${pct(v.poss.pressured, v.poss.spells, 0)}); unnatural (nothing football drawn for a second or more) ${f1(o.possession.unnaturalPerMatch)} a match`);
  console.log(`  (the definition as revised on 13 December 2026: the free-kick taker waiting over the ball after an offside, ${f1(o.possession.offsideWaitsPerMatch)} a match, is a stoppage. The original definition, which counted it: still ${f1(o.possession.original.stillSpellsPerMatch)} a match, unnatural ${f1(o.possession.original.unnaturalPerMatch)} a match)`);
  console.log(`  drawn meanwhile: ${Object.entries(v.poss.shown).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, n]) => k + ' ' + n.toFixed(0) + ' s').join(', ')}`);
  console.log(`Collective inactivity (open play, two men or fewer moving, a second or more, the keeper not holding): ${f1(o.inactivity.episodesPerMatch)} a match, ${f1(o.inactivity.secondsPerMatch)} s a match; with the keeper holding (kept apart) ${f1(o.inactivity.keeperHoldingSecondsPerMatch)} s a match`);
  if (EXAMPLES){ for (const x of v.snapEx) console.log('  sudden ' + JSON.stringify(x)); for (const x of F.genuineEx) console.log('  facing ' + JSON.stringify(x)); for (const x of v.poss.unnaturalEx) console.log('  holding ' + JSON.stringify(x)); for (const x of (v.still.ex || [])) console.log('  still ' + JSON.stringify(x)); } }
for (const [key, S] of Object.entries(STOP)){ if (key === 'highlights' && !HL) continue; out.stoppages[key] = {};
  console.log(`\n== Stoppages, ${key === 'all'? 'every one in the matches' : 'those whose restart is shown in the highlights'} (two seconds or more; from the second second; a kind seen fewer than 20 times is marked *, too few to judge)`);
  console.log('  kind              count  mean    sprinting (needless)   standing  at 3.6 m/s   running at the restart (no reason)   far men rushing back, time allowing   all setting off together');
  const T = { n: 0, men: 0, sprinted: 0, needless: 0, running: 0, runningNoReason: 0, farTime: 0, rushing: 0, together: 0, manFrames: 0, standing: 0, movingFrames: 0, jog36: 0 };
  for (const [k, K] of Object.entries(S).sort((x, y) => y[1].n - x[1].n)){ for (const f of Object.keys(T)) T[f] += K[f];
    out.stoppages[key][k] = { n: K.n, meanSeconds: K.seconds/K.n, sprintedShare: K.sprinted/Math.max(1, K.men), needlessSprintShare: K.needless/Math.max(1, K.men), standingShare: K.standing/Math.max(1, K.manFrames), jog36Share: K.jog36/Math.max(1, K.movingFrames),
      runningPerRestart: K.running/K.n, runningNoReasonPerRestart: K.runningNoReason/K.n, farWithTime: K.farTime, rushingShare: K.rushing/Math.max(1, K.farTime), togetherShare: K.together/K.n, few: K.n < 20 };
    console.log(`  ${(k + (K.n < 20? ' *' : '')).padEnd(17)} ${String(K.n).padStart(5)}  ${(K.seconds/K.n).toFixed(1).padStart(5)} s   ${pct(K.sprinted, K.men, 1).padStart(6)} (${pct(K.needless, K.men, 1)})        ${pct(K.standing, K.manFrames, 0).padStart(4)}     ${pct(K.jog36, K.movingFrames, 0).padStart(4)}       ${(K.running/K.n).toFixed(1).padStart(5)} (${(K.runningNoReason/K.n).toFixed(1)})                        ${pct(K.rushing, K.farTime, 1).padStart(6)} of ${K.farTime}                       ${pct(K.together, K.n, 0)}`); }
  out.stoppages[key].__all = { n: T.n, sprintedShare: T.sprinted/Math.max(1, T.men), needlessSprintShare: T.needless/Math.max(1, T.men), runningNoReasonPerRestart: T.runningNoReason/Math.max(1, T.n), rushingShare: T.rushing/Math.max(1, T.farTime), standingShare: T.standing/Math.max(1, T.manFrames), jog36Share: T.jog36/Math.max(1, T.movingFrames), togetherShare: T.together/Math.max(1, T.n) };
  console.log(`  ${'all kinds'.padEnd(17)} ${String(T.n).padStart(5)}          ${pct(T.sprinted, T.men, 1).padStart(6)} (${pct(T.needless, T.men, 1)})        ${pct(T.standing, T.manFrames, 0).padStart(4)}     ${pct(T.jog36, T.movingFrames, 0).padStart(4)}       ${(T.running/Math.max(1, T.n)).toFixed(1).padStart(5)} (${(T.runningNoReason/Math.max(1, T.n)).toFixed(1)})                        ${pct(T.rushing, T.farTime, 1).padStart(6)} of ${T.farTime}                       ${pct(T.together, T.n, 0)}`); }
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(out, null, 1));
