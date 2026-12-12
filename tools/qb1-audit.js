'use strict';
// Stage Q, Q-b1 (John, 11 December 2026, 22:21): football movement and natural player behaviour, measured before anything is
// changed, so that each change can be shown before and after on independent samples. Everything is taken from what the viewer
// draws, using the game's own code: the scene (scene.js), the drawn heading (iso-actors.js: an action faces its aim, otherwise the
// movement facing, snapped to eight screen headings with its hysteresis) and the drawn picture (iso-actors.js poseFor with the
// Blender library, style D, the game's style).
//
//   V01 facing     every outfield man moving (0.5 m/s or more) in open play: the angle between the way he is drawn facing and the
//                  way he is going, in the eight screen headings. Within one heading is "facing the way he goes". Two or more
//                  headings off is sorted by why, so that the deliberate is kept apart from the wrong:
//                    deliberate   facing what he is playing (an action with an aim); a defender jockeying (drawn in the
//                                 sideways jockey picture, facing the ball)
//                    drifting     under 1.2 m/s, where the movement keeps his last facing (trajectories.js FACE_SPEED): he
//                                 walks one way drawn facing another
//                    turning      over 1.2 m/s, still turning towards the way he goes (the facing turns at 9 rad/s)
//                    other        anything else
//                  Each also as episodes (the same man, the same cause, without a break), since a tenth of a second is not
//                  seen and half a second is: episodes of 0.3 s or more per match, and how long they last. And snaps: the
//                  drawn heading jumping three or more headings between one picture and the next with no action and no cut.
//   V02 sliding    the man with the ball while he runs with it, against every other man moving: the distance he travels while
//                  his picture does not change (gliding), and the steps a metre, by speed.
//   V03 idle       the man with the ball standing (under 0.3 m/s) in open play for a second or more: how often and how long;
//                  whether an opponent is close (within 3 m: holding the ball under pressure is believable), and whether a
//                  team-mate is running into place meanwhile (over 3.5 m/s: the "waiting for a team-mate" John describes).
//   V14 stillness  open play in which almost nobody moves (no more than two outfield men at 0.5 m/s or more) for a second or more.
//   stoppages      every stoppage, from the ball going dead to the restart, by kind (throw-in, free kick, goal kick, corner,
//                  and the rest): the men who sprint during it (over 5.5 m/s), the share of the stoppage the men spend standing,
//                  the men still running at the restart (over 2.2 m/s), and the men far from play (over 20 m from the ball) who
//                  are still covering ground in the three seconds after it (over 8 m: not back in place in time).
//
//   node tools/qb1-audit.js [--seed 4242] [--matches 12] [--windows 20] [--json out.json] [--root <a checkout>]
// Two samples are independent when their seeds differ (the plan: 4242 and 1717).
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..'))); const SEED = +opt('seed', 4242), MATCHES = +opt('matches', 12), WINDOWS = +opt('windows', 20), JSONOUT = opt('json', '');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
for (const f of ['sprites.js', 'renderers/iso-projection.js', 'iso-sprites.js', 'iso-moves.js', 'iso-assets.js', 'renderers/iso-pitch.js', 'renderers/iso-stadium.js', 'renderers/iso-actors.js']) if (fs.existsSync(path.join(ROOT, 'src/matchday', f))) require(path.join(ROOT, 'src/matchday', f));
const MD = globalThis.Matchday; const ACT = MD.iso.actors, PR = MD.iso.projection, GAIT = ACT.GAIT; const L = 105, W = 68;
const LIB = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/matchday/isometric/D/blender-24.json'), 'utf8')); MD.isoAssets.library = () => LIB;
globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
const FPS = 15, DT = 1/FPS, WIN = 30;
const LOCO = { walk: 1, stride: 1, sprint: 1, accel: 1, carrywalk: 1 };
const feetCache = {}; const feet = (pose, frame) => { const k = pose + ':' + frame; if (!feetCache[k]){ const j = MD.isoMoves.pose(pose, frame % (LIB.poses[pose] || 1)); feetCache[k] = { L: j.footL, R: j.footR }; } return feetCache[k]; };
const AIMED = new Set(['pass', 'shoot', 'volley', 'header', 'dive', 'catch', 'tackle', 'block', 'receive', 'chest', 'thigh', 'throw', 'placed', 'chip', 'glance', 'divehead', 'bicycle', 'punch', 'tip', 'smother', 'highfive']);
const HYST = ACT.HYST || 0.2, FACE_SPEED = 1.2;
const angleTo = (pl, pt) => Math.atan2((pt.y - pl.y)*W, (pt.x - pl.x)*L);
// the heading the man is drawn with, exactly as iso-actors.js actorItem chooses it
function drawnDir(pl, a){ const act = pl.action || 'none';
  if (pl.aim && AIMED.has(act) && Math.hypot((pl.aim.x - pl.x)*L, (pl.aim.y - pl.y)*W) > 0.4){ a.dir = PR.dir8(angleTo(pl, pl.aim) + (act === 'bicycle'? Math.PI : 0), a.dir, 0.05); return 'aim'; }
  if (pl.facingAngle !== undefined && (pl.speedMs > 0.2 || act !== 'none')) a.dir = PR.dir8(pl.facingAngle, a.dir, HYST);
  return 'move'; }
const steps = (d1, d2) => { const i = PR.DIRS.indexOf(d1), j = PR.DIRS.indexOf(d2); const k = Math.abs(i - j) % 8; return Math.min(k, 8 - k); };
const openPlay = s => !s.setPiece && s.ball && (s.ball.state === 'travelling' || s.ball.state === 'controlled' || s.ball.state === 'loose');
const R = { seed: SEED, matches: 0, minutes: 0,
  facing: { movingFrames: 0, aligned: 0, oneOff: 0, causes: { deliberate: 0, drifting: 0, turning: 0, other: 0 }, episodes: { deliberate: [], drifting: [], turning: [], other: [] }, snaps: 0, byIntent: {} },
  carry: { withBall: { dist: 0, held: 0, steps: 0, time: 0 }, without: { dist: 0, held: 0, steps: 0, time: 0 } },
  idle: { episodes: [], pressured: 0, teammateRunning: 0 }, still: { episodes: [] }, stoppages: {} };
const st = E.newGame({ seed: SEED, userClub: 3 }); const seen = new Set();
outer: for (let w = 0; w < 8; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (let i = 0; i < res.length; i += 5){ if (R.matches >= MATCHES) break outer;
    let p; try { p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); } catch (e){ continue; }
    const scene = MD.createScene(p); const end = p.events[p.events.length - 1].matchSecond; R.matches++;
    // ---- open play, in windows, frame by frame
    for (let k = 0; k < WINDOWS; k++){
      const t0 = 15 + (end - 25 - WIN)*k/(WINDOWS - 1); const A = {}; let still = 0, idleRun = {};
      const WARM = 5*FPS;   // five seconds drawn first and not counted: the game keeps each man's heading and stride from the play before
      for (let f = -WARM; f <= WIN*FPS; f++){
        const t = t0 + f*DT; const s = scene.getSceneAt(t); const open = openPlay(s) && f > 0; if (open) R.minutes += DT/60;
        const carrier = s.players.find(q => q.hasBall && !q.sentOff); let movers = 0;
        for (const pl of s.players){ if (pl.sentOff) continue; const out = pl.role !== 'GK';
          let a = A[pl.id]; if (!a) a = A[pl.id] = { dir: 'S', dist: 0, lx: pl.x, ly: pl.y, ep: null, held: 0, sig: null };
          const moved = Math.hypot((pl.x - a.lx)*L, (pl.y - a.ly)*W); const cut = moved >= 12 || s.lastCut === t;
          if (!cut){ a.dist += moved; GAIT.advance(a, moved, pl.movement, pl.speedMs); } a.lx = pl.x; a.ly = pl.y;
          const was = a.dir, wasHow = a.how; const how = drawnDir(pl, a); a.how = how; const pf = ACT.poseFor(pl, a, t); a.lastPose = pf.pose + (pl.action && pl.action !== 'none'? ' (' + pl.action + ')' : '');
          if (!out || !open || cut){ a.ep = null; continue; }
          if (pl.speedMs >= 0.5) movers++;
          // V01
          if (pl.speedMs >= 0.5){ R.facing.movingFrames++;
            const go = PR.dir8(Math.atan2(pl.vy*W, pl.vx*L), null, 0); const off = steps(a.dir, go);
            let cause = null;
            if (off <= 0) R.facing.aligned++; else if (off === 1) R.facing.oneOff++;
            else { cause = (how === 'aim' || pf.pose === 'jockey')? 'deliberate' : pl.speedMs < FACE_SPEED? 'drifting' : (pl.action && pl.action !== 'none')? 'other' : 'turning';
              R.facing.causes[cause]++; const ik = (pl.intent || '?') + (pl.hasBall? ' (with the ball)' : ''); R.facing.byIntent[ik] = (R.facing.byIntent[ik] || 0) + 1; }
            if (cause){ if (a.ep && a.ep.cause === cause) a.ep.n++; else { if (a.ep) R.facing.episodes[a.ep.cause].push(a.ep.n*DT); a.ep = { cause, n: 1 }; } }
            else if (a.ep){ R.facing.episodes[a.ep.cause].push(a.ep.n*DT); a.ep = null; }
            if (steps(was, a.dir) >= 3 && how !== 'aim' && (!pl.action || pl.action === 'none')){ R.facing.snaps++; const sc = wasHow === 'aim'? 'as an action facing the ball ends' : 'other'; R.facing.snapCause = R.facing.snapCause || {}; R.facing.snapCause[sc] = (R.facing.snapCause[sc] || 0) + 1; if (sc === 'other' && (R.facing.snapEx || (R.facing.snapEx = [])).length < 12) R.facing.snapEx.push({ match: p.matchId, t: +t.toFixed(2), id: pl.id, from: was, to: a.dir, go: PR.dir8(Math.atan2(pl.vy*W, pl.vx*L), null, 0), speed: +pl.speedMs.toFixed(2), pose: pf.pose, intent: pl.intent, action: pl.action }); }
          } else if (a.ep){ R.facing.episodes[a.ep.cause].push(a.ep.n*DT); a.ep = null; }
          // V02 (foot slide, the method of tools/foot-slip.js): over one stance, from the frame a foot takes the weight to the frame
          // the other does, how far that foot slides over the grass, per metre travelled, on the walking and running pictures
          if (LOCO[pf.pose] && pl.speedMs >= 0.5){ const g = feet(pf.pose, pf.frame); const c = pl.hasBall? R.carry.withBall : R.carry.without; a.s = (a.s || 0) + moved;
            const lowL = g.L[2] < g.R[2] - 0.01, lowR = g.R[2] < g.L[2] - 0.01; const planted = lowL? 'L' : lowR? 'R' : (a.planted || 'L'); const fw = a.s + g[planted][0];
            if (a.planted !== planted){ if (a.planted && a.stance > 0){ c.slide = (c.slide || 0) + Math.abs(a.footLast - a.footFirst); c.slideDist = (c.slideDist || 0) + a.stance; } a.footFirst = fw; a.stance = 0; } else a.stance += moved;
            a.planted = planted; a.footLast = fw; } else { a.planted = null; a.stance = 0; }
          // V02: the distance covered while the picture does not change (any picture: a man dribbling is often drawn touching the
          // ball, not striding), with the ball and without, and by picture
          if (pl.speedMs >= 1.0){
            const c = pl.hasBall? R.carry.withBall : R.carry.without; const sig = pf.pose + ':' + pf.frame; c.dist += moved; c.time += DT;
            if (sig === a.sig){ a.held += moved; a.heldPose = pf.pose; } else { if (a.held > 0.6){ c.held += a.held; const b = c.byPose || (c.byPose = {}); b[a.heldPose] = (b[a.heldPose] || 0) + a.held; } a.held = 0; c.steps++; a.sig = sig; }
          } else { if (a.held > 0.6){ const c = pl.hasBall? R.carry.withBall : R.carry.without; c.held += a.held; const b = c.byPose || (c.byPose = {}); b[a.heldPose] = (b[a.heldPose] || 0) + a.held; } a.sig = null; a.held = 0; }
        }
        // V03: the man with the ball standing
        if (open && carrier && carrier.role !== 'GK' && s.ball.state === 'controlled'){
          const r = idleRun[carrier.id] || (idleRun[carrier.id] = { n: 0, press: false, mate: false, recv: false });
          if (carrier.speedMs < 0.3){ r.n++; const cp = A[carrier.id] && A[carrier.id].lastPose; if (cp){ R.idle.poses = R.idle.poses || {}; R.idle.poses[cp] = (R.idle.poses[cp] || 0) + 1; }
            if (s.players.some(q => q.teamId === carrier.teamId && q.intent === 'receiver' && q.speedMs > 2)) r.recv = true;
            if (s.players.some(q => q.teamId !== carrier.teamId && !q.sentOff && Math.hypot((q.x - carrier.x)*L, (q.y - carrier.y)*W) < 3)) r.press = true;
            if (s.players.some(q => q.teamId === carrier.teamId && q.id !== carrier.id && q.role !== 'GK' && q.speedMs > 3.5)) r.mate = true; }
          else { if (r.n*DT >= 1){ R.idle.episodes.push(r.n*DT); if (r.press) R.idle.pressured++; if (r.mate) R.idle.teammateRunning++; if (r.recv) R.idle.receiverRunning = (R.idle.receiverRunning || 0) + 1; } idleRun[carrier.id] = null; }
          for (const id of Object.keys(idleRun)) if (id !== carrier.id && idleRun[id]){ const r2 = idleRun[id]; if (r2.n*DT >= 1){ R.idle.episodes.push(r2.n*DT); if (r2.press) R.idle.pressured++; if (r2.mate) R.idle.teammateRunning++; if (r2.recv) R.idle.receiverRunning = (R.idle.receiverRunning || 0) + 1; } idleRun[id] = null; }
        } else { for (const id of Object.keys(idleRun)){ const r2 = idleRun[id]; if (r2 && r2.n*DT >= 1){ R.idle.episodes.push(r2.n*DT); if (r2.press) R.idle.pressured++; if (r2.mate) R.idle.teammateRunning++; } idleRun[id] = null; } }
        // V14: almost nobody moving in open play
        if (open && movers <= 2){ still++; const bk = s.ball.state + (s.ball.inFlight? ' in the air' : ''); R.still.ball = R.still.ball || {}; R.still.ball[bk] = (R.still.ball[bk] || 0) + 1; } else { if (still*DT >= 1) R.still.episodes.push(still*DT); still = 0; }
      }
    }
    // ---- every stoppage, the whole match at 5 pictures a second
    let stop = null; const SD = 0.2;
    for (let t = 5; t < end - 2; t += SD){ const s = scene.getSceneAt(t); const dead = !openPlay(s);
      if (dead && !stop) stop = { from: t, kind: s.setPiece || 'other', men: {}, frames: 0 };
      if (dead && stop){ if (s.setPiece && stop.kind === 'other') stop.kind = s.setPiece; stop.frames++;
        if (t - stop.from >= 1.0){ stop.frames2 = (stop.frames2 || 0) + 1;   // (the first second is men still pulling up from the play before)
          for (const pl of s.players){ if (pl.sentOff || pl.role === 'GK') continue; const m = stop.men[pl.id] || (stop.men[pl.id] = { sprint: false, standing: 0 });
            if (pl.speedMs > 5.5) m.sprint = true; if (pl.speedMs < 0.3) m.standing++; } } }
      if (!dead && stop){ const dur = t - stop.from;
        if (dur >= 2 && !['celebration', 'finish', 'nogoal'].includes(stop.kind)){
          const K = R.stoppages[stop.kind] || (R.stoppages[stop.kind] = { n: 0, seconds: 0, men: 0, sprinted: 0, standingShare: 0, runningAtRestart: 0, catchingUp: 0, farMen: 0 });
          K.n++; K.seconds += dur; const men = Object.values(stop.men); K.men += men.length; K.sprinted += men.filter(m => m.sprint).length;
          K.standingShare += men.reduce((x, m) => x + m.standing/Math.max(1, stop.frames2 || 1), 0);
          // the men just before the restart (0.4 s before the ball is put back in play, so nobody has yet reacted to it)
          const b4 = scene.getSceneAt(t - 0.4); const at = b4.players.filter(q => !q.sentOff && q.role !== 'GK'); K.runningAtRestart += at.filter(q => q.speedMs > 2.2).length;
          for (const q of at){ const d = Math.hypot((q.x - b4.ball.x)*L, (q.y - b4.ball.y)*W); if (d < 20) continue; K.farMen++; if (q.speedMs > 4) K.catchingUp++; } }
        stop = null; }
    }
  } }
// ---- report
const sum = a => a.reduce((x, y) => x + y, 0), med = a => { const b = a.slice().sort((x, y) => x - y); return b.length? b[b.length >> 1] : 0; }, pct = (x, n) => n? (100*x/n).toFixed(2) + '%' : '-';
const F = R.facing, mins = R.minutes, perMatch = x => (x/R.matches).toFixed(1);
const out = { seed: SEED, matches: R.matches, openPlayMinutes: +mins.toFixed(1), facing: {}, carry: {}, idle: {}, still: {}, stoppages: {} };
console.log(`Q-b1 audit: seed ${SEED}, ${R.matches} matches, ${WINDOWS} windows of ${WIN} s each, ${FPS} pictures a second; ${mins.toFixed(0)} minutes of open play measured`);
console.log(`V01 facing: ${F.movingFrames} moving pictures of outfield men; facing the way he goes ${pct(F.aligned, F.movingFrames)}, one heading off ${pct(F.oneOff, F.movingFrames)}; two or more off:`);
for (const c of ['deliberate', 'drifting', 'turning', 'other']){ const ep = F.episodes[c], long = ep.filter(x => x >= 0.3);
  out.facing[c] = { share: F.causes[c]/F.movingFrames, episodes03PerMatch: long.length/R.matches, medianEpisode: med(long), longest: Math.max(0, ...ep) };
  console.log(`  ${c.padEnd(11)} ${pct(F.causes[c], F.movingFrames).padStart(7)} of moving pictures; episodes of 0.3 s or more: ${perMatch(long.length)} a match (half the ones seen last ${med(long).toFixed(2)} s or less, the longest ${Math.max(0, ...ep).toFixed(1)} s)`); }
out.facing.snapsPerMatch = F.snaps/R.matches; out.facing.byIntent = F.byIntent; out.facing.aligned = F.aligned/F.movingFrames; out.facing.oneOff = F.oneOff/F.movingFrames;
console.log(`  snaps (three or more headings at once, no action, no cut): ${perMatch(F.snaps)} a match (${Object.entries(F.snapCause || {}).map(([k, n]) => k + ' ' + perMatch(n)).join(', ')})`); out.facing.snapExamples = F.snapEx || []; out.facing.snapCause = F.snapCause || {};
if (args.includes('--examples')) for (const x of (F.snapEx || [])) console.log('    ' + JSON.stringify(x));
console.log(`  two or more off, by what the man was doing: ${Object.entries(F.byIntent).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, n]) => k + ' ' + pct(n, F.movingFrames)).join(', ')}`);
for (const k of ['withBall', 'without']){ const c = R.carry[k]; out.carry[k] = { metres: c.dist, glidedShare: c.held/Math.max(1e-9, c.dist), stepsPerMetre: c.steps/Math.max(1e-9, c.dist) };
  out.carry[k].byPose = c.byPose || {};
  out.carry[k].footSlidePerMetre = c.slideDist? c.slide/c.slideDist : 0;
  console.log(`V02 ${k === 'withBall'? 'with the ball   ' : 'without the ball'}: foot slide on walking and running pictures ${(c.slideDist? c.slide/c.slideDist : 0).toFixed(3)} m a metre; ${c.dist.toFixed(0)} m moving; covered while the picture did not change (over 0.6 m at a time) ${pct(c.held, c.dist)}; pictures changed ${(c.steps/Math.max(1e-9, c.dist)).toFixed(2)} a metre` + (c.byPose? '; gliding by picture: ' + Object.entries(c.byPose).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([q, m]) => q + ' ' + m.toFixed(0) + ' m').join(', ') : '')); }
const ie = R.idle.episodes; out.idle = { perMatch: ie.length/R.matches, median: med(ie), over2s: ie.filter(x => x >= 2).length/R.matches, pressured: R.idle.pressured/Math.max(1, ie.length), teammateRunning: R.idle.teammateRunning/Math.max(1, ie.length) };
out.idle.receiverRunning = (R.idle.receiverRunning || 0)/Math.max(1, ie.length); out.idle.poses = R.idle.poses || {};
console.log(`V03 the man with the ball standing for a second or more in open play: ${perMatch(ie.length)} a match (median ${med(ie).toFixed(1)} s; ${perMatch(ie.filter(x => x >= 2).length)} a match of 2 s or more); an opponent within 3 m in ${pct(R.idle.pressured, ie.length)}; the man to receive his pass running into place meanwhile in ${pct(R.idle.receiverRunning || 0, ie.length)}; his picture meanwhile: ${Object.entries(R.idle.poses || {}).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, n]) => k + ' ' + (n*DT).toFixed(0) + ' s').join(', ')}`);
const se = R.still.episodes; out.still = { perMatch: se.length/R.matches, median: med(se), seconds: sum(se)/R.matches };
out.still.ball = R.still.ball || {};
console.log(`V14 open play with almost nobody moving, a second or more: ${perMatch(se.length)} a match, ${(sum(se)/R.matches).toFixed(1)} s a match (median ${med(se).toFixed(1)} s); the ball meanwhile: ${Object.entries(R.still.ball || {}).sort((x, y) => y[1] - x[1]).map(([k, n]) => k + ' ' + (n*DT/R.matches).toFixed(1) + ' s a match').join(', ')}`);
console.log('stoppages (ball dead two seconds or more; from its second second): count  mean length   men sprinting   standing   running just before the restart   far men (20 m+) still running back (4 m/s+) then');
for (const [k, K] of Object.entries(R.stoppages).sort((x, y) => y[1].n - x[1].n)){ out.stoppages[k] = { n: K.n, meanSeconds: K.seconds/K.n, sprintedShare: K.sprinted/K.men, standingShare: K.standingShare/K.men, runningAtRestartPerStop: K.runningAtRestart/K.n, catchingUpShare: K.catchingUp/Math.max(1, K.farMen) };
  console.log(`  ${k.padEnd(12)} ${String(K.n).padStart(5)}   ${(K.seconds/K.n).toFixed(1).padStart(6)} s      ${pct(K.sprinted, K.men).padStart(7)}     ${pct(K.standingShare, K.men).padStart(7)}       ${(K.runningAtRestart/K.n).toFixed(2).padStart(5)} men              ${pct(K.catchingUp, K.farMen).padStart(7)}`); }
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(out, null, 1));
