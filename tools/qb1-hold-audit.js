'use strict';
// Stage Q, Q-b1 (John, 12 December 2026, after playing the checkpoint: "a player appeared to become stuck in a repeating loop
// whilst shielding the ball ... Please investigate the longest and most repetitive shielding sequences across a representative
// sample of highlights. I'd like to distinguish between legitimate prolonged shielding and a player appearing to be stuck in an
// animation or behaviour loop."). Measured from what the viewer draws, with the game's own code, as tools/qb1-audit.js does.
//
//   A prolonged possession    one outfield man with the ball under control in open play for two seconds or more, keeping within
//                             three metres of where that began (further than that and he is running with it: a new one begins).
//   A shielding sequence      his unbroken pictures drawn shielding (the side-on, low picture, his back to the challenger).
//   A change of direction     in a prolonged possession, his movement reversing (by 120 degrees or more) between one step and
//                             the next, each at 0.15 m/s or more. A shuffle is two of them: across and back.
//   Going over the same ground  he passes within 0.15 m of a place he was at 0.8 s or more earlier in the same possession, going the
//                             same way (within 40 degrees). Each pass over old ground is counted once.
//   The same pictures again   the pictures he is drawn with (picture, frame and heading), with each unbroken repeat taken as one:
//                             the most times the same run of three or more different pictures comes round again without anything
//                             else between, on the same spot (each time starting within 0.6 m of the first: a man walking on with
//                             the ball shows his walk again and again and is not stuck).
//   A loop                    a prolonged possession in which he goes over the same ground three or more times, or the same
//                             run of pictures comes round three or more times, or one shielding sequence holds two shuffles or
//                             more (four changes of direction). This is the thing that looks stuck.
//   Legitimate prolonged shielding   a shielding sequence of two seconds or more that is not a loop, with a man of the other side
//                             within 2.5 m for at least two thirds of it.
// Three views, kept apart: the highlights (every passage the match screen shows at the highlights pace, whole: actual figures); the
// sample (20 thirty-second windows of each match: actual figures for those windows); and the whole-match estimate (the sample's
// counts scaled by each match's open-play time).
//
//   node tools/qb1-hold-audit.js [--seed 4242] [--matches 12] [--windows 20] [--subs on|off] [--qb1 on|off] [--json out.json]
//                                [--examples N] [--no-sample] [--root <a checkout>]
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..'))); const SEED = +opt('seed', 4242), MATCHES = +opt('matches', 12), WINDOWS = +opt('windows', 20), JSONOUT = opt('json', '');
const SUBS = opt('subs', 'off') === 'on', SAMPLE = !args.includes('--no-sample'), EXAMPLES = +opt('examples', 0);
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
for (const f of ['sprites.js', 'renderers/iso-projection.js', 'iso-sprites.js', 'iso-moves.js', 'iso-assets.js', 'renderers/iso-pitch.js', 'renderers/iso-stadium.js', 'renderers/iso-actors.js']) if (fs.existsSync(path.join(ROOT, 'src/matchday', f))) require(path.join(ROOT, 'src/matchday', f));
const MD = globalThis.Matchday, EV = MD.EVENT; const ACT = MD.iso.actors, PR = MD.iso.projection, GAIT = ACT.GAIT; const L = 105, W = 68;
if (opt('qb1')) MD.STYLE.qb1 = opt('qb1') === 'on'; if (opt('hold')) MD.STYLE.qb1Hold = opt('hold') === 'on';
const LIB = (f => f === 'compare'? require(path.join(ROOT, 'tools/blender-library/compare-index.js'))(ROOT, 24) : JSON.parse(fs.readFileSync(f, 'utf8')))(opt('library', path.join(ROOT, 'assets/matchday/isometric/D/blender-24.json')));   // (--library compare: the comparison library, tools/blender-library/compare-index.js) MD.isoAssets.library = () => LIB;
globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
const FPS = 15, DT = 1/FPS, WIN = 30, WARM = 5, MIN = 2.0, REACH = 3.0;
const dm = (a, b) => Math.hypot((a.x - b.x)*L, (a.y - b.y)*W);
const ballLive = s => s.ball && (s.ball.state === 'travelling' || s.ball.state === 'controlled' || s.ball.state === 'loose');
function deadWindows(p, scene){ const w = [];
  for (const e of p.events){ if (e.type === EV.STOPPAGE && e.until) w.push([e.matchSecond, e.until]);
    if (e.type === EV.KICK_OFF || e.type === EV.SECOND_HALF || e.type === EV.ET_START){ let t = e.matchSecond; for (; t < e.matchSecond + 6; t += 0.1){ const s = scene.getSceneAt(t); if (s.ball && s.ball.state === 'travelling') break; } w.push([e.matchSecond - 0.01, t]); } }
  return w; }
const inW = (w, t) => w.some(x => t >= x[0] && t < x[1]);
const angDiff = (a, b) => { let d = Math.abs(a - b) % (2*Math.PI); return d > Math.PI? 2*Math.PI - d : d; };

function newView(){ return { minutes: 0, openMinutes: 0, holds: [] }; }
const V = { highlights: newView(), sample: newView() };
const META = { seed: SEED, subs: SUBS, qb1: MD.STYLE.qb1 !== false, matches: 0, openMinutes: 0, matchMinutes: 0 };

// one picture: every man's drawn heading and picture kept going (as the viewer does), and the man on the ball followed
function picture(v, s, t, A, counted, open, ex){
  const carrier = s.players.find(q => q.hasBall && !q.sentOff); const ctx = { ball: s.ball, poss: carrier? carrier.teamId : null };
  if (counted){ v.minutes += DT/60; if (open) v.openMinutes += DT/60; }
  let ca = null, cpf = null;
  for (const pl of s.players){ if (pl.sentOff) continue;
    let a = A[pl.id]; if (!a) a = A[pl.id] = { dir: 'S', dist: 0, lx: pl.x, ly: pl.y };
    const moved = Math.hypot((pl.x - a.lx)*L, (pl.y - a.ly)*W); const cut = moved >= 12 || s.lastCut === t;
    if (!cut){ a.dist += moved; GAIT.advance(a, moved, pl.movement, pl.speedMs); } a.lx = pl.x; a.ly = pl.y;
    if (ACT.heading) ACT.heading(pl, a, t, ctx, cut); const pf = ACT.poseFor(pl, a, t);
    if (carrier && pl.id === carrier.id){ ca = a; cpf = pf; } }
  const holding = open && carrier && carrier.role !== 'GK' && s.ball.state === 'controlled';
  let h = A.__hold;
  if (h && (!holding || h.id !== carrier.id || dm(carrier, h.at) > REACH)){ endHold(v, h, ex); h = A.__hold = null; }
  if (!holding) return;
  if (!h) h = A.__hold = { id: carrier.id, at: { x: carrier.x, y: carrier.y }, t0: t, f: [], counted: false };
  if (counted) h.counted = true;
  let near = 99, nv = 0; for (const q of s.players){ if (q.teamId === carrier.teamId || q.sentOff || q.role === 'GK') continue; const d = dm(q, carrier); if (d < near){ near = d; nv = q.speedMs; } }
  let mates = 0; for (const q of s.players){ if (q.teamId !== carrier.teamId || q.sentOff || q.role === 'GK' || q.id === carrier.id) continue; if (dm(q, carrier) < 18 && q.speedMs >= 0.5) mates++; }
  h.f.push({ t, x: carrier.x*L, y: carrier.y*W, v: carrier.speedMs, vx: carrier.vx*L, vy: carrier.vy*W, pose: cpf.pose, frame: cpf.frame, dir: ca.dir, shield: carrier.intent === 'shield', act: carrier.action || 'none', near, nv, mates }); }

function endHold(v, h, ex){ const f = h.f; const T = f.length*DT; if (!h.counted || T < MIN) return;
  // shielding sequences, and the changes of direction in each
  const seqs = []; let cur = null; let lastDir = null, lastAt = -1; const rev = [];
  for (let i = 0; i < f.length; i++){ const q = f[i];
    if (q.v >= 0.15){ const a = Math.atan2(q.vy, q.vx); if (lastDir !== null && angDiff(a, lastDir) >= 2*Math.PI/3 && i - lastAt <= 12) rev.push(i); lastDir = a; lastAt = i; }
    if (q.shield){ if (!cur){ cur = { from: i, n: 0, close: 0 }; seqs.push(cur); } cur.n++; if (q.near < 2.5) cur.close++; cur.to = i; } else cur = null; }
  for (const sq of seqs){ sq.seconds = sq.n*DT; sq.changes = rev.filter(i => i >= sq.from && i <= sq.to).length; }
  // going over the same ground
  let passes = 0, inPass = false; const GAP = Math.round(0.8*FPS);
  for (let i = GAP; i < f.length; i++){ const q = f[i]; let hit = false;
    if (q.v >= 0.15){ const a = Math.atan2(q.vy, q.vx); for (let j = 0; j <= i - GAP; j++){ const o = f[j]; if (o.v < 0.15) continue; if (Math.hypot(q.x - o.x, q.y - o.y) < 0.15 && angDiff(a, Math.atan2(o.vy, o.vx)) < 0.7){ hit = true; break; } } }
    if (hit && !inPass) passes++; inPass = hit; }
  // the same pictures again
  const pics = [], at = []; for (const q of f){ const k = q.pose + ':' + q.frame + ':' + q.dir; if (pics[pics.length - 1] !== k){ pics.push(k); at.push(q); } }
  let again = 0, againK = 0; for (let k = 3; k <= 12; k++) for (let i = 0; i + 2*k <= pics.length; i++){ if (new Set(pics.slice(i, i + k)).size < 3) continue; let r = 1;
    while (i + (r + 1)*k <= pics.length && pics.slice(i + r*k, i + (r + 1)*k).every((x, m) => x === pics[i + m]) && Math.hypot(at[i + r*k].x - at[i].x, at[i + r*k].y - at[i].y) < 0.6) r++;   // (on the same spot: a man walking on is not going round again)
    if (r > again){ again = r; againK = k; } }
  const longestSeq = seqs.reduce((m, x) => Math.max(m, x.seconds), 0), mostChanges = seqs.reduce((m, x) => Math.max(m, x.changes), 0);
  const loop = passes >= 3 || again >= 3 || mostChanges >= 4;
  const why = []; if (passes >= 3) why.push('over the same ground ' + passes + ' times'); if (again >= 3) why.push('the same ' + againK + ' pictures ' + again + ' times'); if (mostChanges >= 4) why.push(mostChanges + ' changes of direction in one shielding sequence');
  const legit = seqs.filter(sq => sq.seconds >= 2 && sq.changes < 4 && sq.close >= sq.n*2/3).length;
  const shown = {}; for (const q of f){ const k = q.shield? 'shielding' : q.act !== 'none'? q.act : q.pose; shown[k] = (shown[k] || 0) + DT; }
  // what he is drawn doing, a letter a third of a second, for the examples: S shielding, w walking with it, i standing, a an action
  let line = ''; for (let i = 0; i < f.length; i += 5){ const q = f[i]; line += q.shield? 'S' : q.act !== 'none'? 'a' : q.pose === 'idle'? 'i' : q.pose === 'walk' || q.pose === 'qwalk'? 'w' : q.pose === 'stride' || q.pose === 'accel' || q.pose === 'sprint' || q.pose === 'qjog' || q.pose === 'qrun' || q.pose === 'qsprint'? 'r' : q.pose[0]; }
  const still = f.filter(q => q.v < 0.3).length*DT, nearMean = f.reduce((x, q) => x + q.near, 0)/f.length, oppStill = f.filter(q => q.near < 4 && q.nv < 0.3).length*DT, matesMean = f.reduce((x, q) => x + q.mates, 0)/f.length;
  v.holds.push({ match: ex.match, t: +h.t0.toFixed(2), id: h.id, seconds: +T.toFixed(2), shielding: +(seqs.reduce((x, sq) => x + sq.seconds, 0)).toFixed(2), longestShield: +longestSeq.toFixed(2), sequences: seqs.length, changes: rev.length, mostChanges, passes, again, loop, why: why.join('; '), legit,
    still: +still.toFixed(2), nearMean: +nearMean.toFixed(1), oppStill: +oppStill.toFixed(2), matesMoving: +matesMean.toFixed(1), shown: Object.fromEntries(Object.entries(shown).map(([k, x]) => [k, +x.toFixed(2)])), line }); }

E.CFG.SUBS.on = SUBS;
const st = E.newGame({ seed: SEED, userClub: 3 });
outer: for (let w = 0; w < 8; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (let i = 0; i < res.length; i += 5){ if (META.matches >= MATCHES) break outer;
    let p; try { p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); } catch (e){ continue; }
    const scene = MD.createScene(p); const end = p.events[p.events.length - 1].matchSecond; META.matches++; const ex = { match: p.matchId };
    const dead = deadWindows(p, scene);
    const whistles = p.events.filter(e => e.type === EV.OFFSIDE).map(e => e.whistleAt || e.matchSecond); const beforeWhistle = t => whistles.some(w => t < w && w - t < 15);
    const isOpen = (s, t) => ballLive(s) && (!s.setPiece || (s.setPiece === 'offside' && beforeWhistle(t))) && !inW(dead, t);
    let segs = []; try { segs = MD.createPlayback(p).timeMap().segs.filter(g => !g.ff); } catch (e){ segs = []; }
    for (let t = 0; t < end; t += 0.2){ const s = scene.getSceneAt(t); META.matchMinutes += 0.2/60; if (isOpen(s, t)) META.openMinutes += 0.2/60; }
    for (const g of segs){ const A = {};
      for (let t = Math.max(0, g.a - WARM); t <= g.b; t += DT){ const s = scene.getSceneAt(t); picture(V.highlights, s, t, A, t >= g.a, isOpen(s, t), ex); } if (A.__hold) endHold(V.highlights, A.__hold, ex); }
    if (SAMPLE) for (let k = 0; k < WINDOWS; k++){ const t0 = 15 + (end - 25 - WIN)*k/(WINDOWS - 1); const A = {};
      for (let f = -WARM*FPS; f <= WIN*FPS; f++){ const t = t0 + f*DT; const s = scene.getSceneAt(t); picture(V.sample, s, t, A, f > 0, isOpen(s, t), ex); } if (A.__hold) endHold(V.sample, A.__hold, ex); }
    if (args.includes('--progress')) process.stderr.write(`match ${META.matches} ${p.matchId}\n`);
  } }

const f1 = x => (+x).toFixed(1), f2 = x => (+x).toFixed(2); const sum = a => a.reduce((x, y) => x + y, 0), med = a => { const b = a.slice().sort((x, y) => x - y); return b.length? b[b.length >> 1] : 0; };
const out = { meta: META, views: {} };
console.log(`Q-b1 prolonged possession and shielding: seed ${SEED}, substitution rules ${SUBS? 'on' : 'off'}, Q-b1 ${META.qb1? 'on' : 'off'}; ${META.matches} matches`);
for (const [name, v] of Object.entries(V)){ if (name === 'sample' && !SAMPLE) continue; const H = v.holds, M = META.matches;
  const k = name === 'sample'? (META.openMinutes/Math.max(1e-9, v.openMinutes))/M : 1/M;
  const withShield = H.filter(h => h.shielding > 0), loops = H.filter(h => h.loop), shieldLoops = loops.filter(h => h.shielding > 0);
  const o = out.views[name] = { minutes: +v.minutes.toFixed(1), openMinutes: +v.openMinutes.toFixed(1), holds: H.length, perMatch: H.length*k, medianSeconds: med(H.map(h => h.seconds)), longestSeconds: Math.max(0, ...H.map(h => h.seconds)),
    over4: H.filter(h => h.seconds >= 4).length, over6: H.filter(h => h.seconds >= 6).length,
    withShielding: withShield.length, shieldingSeconds: +sum(H.map(h => h.shielding)).toFixed(1), longestShieldingSequence: Math.max(0, ...H.map(h => h.longestShield)), shieldSequencesOver2s: H.reduce((x, h) => x + (h.longestShield >= 2? 1 : 0), 0),
    mostChangesInOneSequence: Math.max(0, ...H.map(h => h.mostChanges)), mostPasses: Math.max(0, ...H.map(h => h.passes)), mostAgain: Math.max(0, ...H.map(h => h.again)),
    loops: loops.length, loopsPerMatch: loops.length*k, shieldingLoops: shieldLoops.length, legitimateProlongedShielding: sum(H.map(h => h.legit)),
    stillShare: sum(H.map(h => h.still))/Math.max(1e-9, sum(H.map(h => h.seconds))), oppStillShare: sum(H.map(h => h.oppStill))/Math.max(1e-9, sum(H.map(h => h.seconds))), matesMoving: sum(H.map(h => h.matesMoving*h.seconds))/Math.max(1e-9, sum(H.map(h => h.seconds))) };
  if (name === 'sample') o.wholeMatchEstimate = { holdsPerMatch: H.length*k, loopsPerMatch: loops.length*k, shieldingLoopsPerMatch: shieldLoops.length*k };
  console.log(`\n== ${name === 'highlights'? 'The highlights (actual: every passage shown at the highlights pace, whole)' : 'The sample (actual: ' + WINDOWS + ' thirty-second windows a match)'}: ${f1(v.minutes)} minutes, ${f1(v.openMinutes)} of open play`);
  console.log(`Prolonged possessions (2 s or more within 3 m): ${H.length} (${f1(H.length/M)} a match); median ${f1(o.medianSeconds)} s, longest ${f1(o.longestSeconds)} s; 4 s or more ${o.over4}, 6 s or more ${o.over6}`);
  console.log(`Shielding: in ${withShield.length} of them, ${o.shieldingSeconds} s in all; longest unbroken sequence ${f2(o.longestShieldingSequence)} s; sequences of 2 s or more ${o.shieldSequencesOver2s}; most changes of direction in one sequence ${o.mostChangesInOneSequence}`);
  console.log(`Repetition: most passes over the same ground in one possession ${o.mostPasses}; most times the same run of pictures comes round ${o.mostAgain}`);
  console.log(`Loops (looks stuck): ${loops.length} (${f2(loops.length/M)} a match), of which while shielding ${shieldLoops.length}; legitimate prolonged shielding sequences ${o.legitimateProlongedShielding}`);
  console.log(`Around him: he is under 0.3 m/s for ${(100*o.stillShare).toFixed(0)}% of it; the nearest man of the other side is within 4 m and standing for ${(100*o.oppStillShare).toFixed(0)}%; team-mates within 18 m on the move, on average ${f1(o.matesMoving)}`);
  if (name === 'sample') console.log(`Whole-match estimate (the sample scaled by open-play time): ${f1(o.wholeMatchEstimate.holdsPerMatch)} prolonged possessions a match, ${f2(o.wholeMatchEstimate.loopsPerMatch)} loops a match (${f2(o.wholeMatchEstimate.shieldingLoopsPerMatch)} while shielding)`);
  if (EXAMPLES){ const worst = H.slice().sort((a, b) => (b.loop - a.loop) || (b.mostChanges + b.passes + b.again) - (a.mostChanges + a.passes + a.again) || b.seconds - a.seconds).slice(0, EXAMPLES);
    for (const h of worst) console.log(`  ${h.loop? 'LOOP' : '    '} ${h.match} ${h.t} man ${h.id}: ${h.seconds} s, shielding ${h.shielding} s (longest ${h.longestShield}), changes ${h.changes} (most in a sequence ${h.mostChanges}), same ground ${h.passes}, same pictures ${h.again}; nearest opponent ${h.nearMean} m; ${h.line}${h.why? '   [' + h.why + ']' : ''}`);
    o.examples = worst; } }
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(out, null, 1));
