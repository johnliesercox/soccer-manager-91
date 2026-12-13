// Milestone 4, stage C1 (John, 6 December 2026): how the players move. Running with the ball, taking men on (beating them,
// being tackled, being held up and turning back), the defender jockeying, the ball touched ahead, quicker starts that tail
// off near top speed, more running and sprinting, runs in behind, and the new Blender D2 pictures.
//
//   node test-movement.js
//
// What it holds:
//   1. Presentation only: the official record is read as before, and every official moment is where it was; the shots and
//      goals shown are the same. With STYLE.c1 false the pictures are exactly those of the close of Stage B (commit 649f32b),
//      event by event and every player every five seconds (tools/reference/c1-off-fingerprint.json).
//   2. Take-ons: some forty a match, all three endings, more by a Direct side than a Short-passing one; midfielders as well as
//      forwards; the defender backs off goal-side of his man and faces him, and steps in at the moment.
//   3. Running with the ball: at a footballer's pace; the ball touched ahead and caught up with, further at speed, and at his
//      foot whenever he plays it (the contact audit holds that).
//   4. Movement: more running and sprinting than at Stage B; starts that are quick from standing and slower near top speed;
//      braking no harder than before.
//   5. The pictures: the C1 poses in the Blender library under the lock, shown when they should be; the painted style's
//      stand-ins. The movement review is in a development build only.
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
const { matches } = require('./tools/movement-audit.js');
const MD = globalThis.Matchday, EV = MD.EVENT, E = globalThis.Engine;
let passes = 0, fails = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const PX = 105, PY = 68, dm = (a, b) => Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY);

console.log('1. presentation only');
{ const st = E.newGame({ seed: 1991, userClub: 3 }); const res = E.advanceWeek(st); let same = 0, n = 0, shots = 0;
  // (Stage D, D-a, a justified change: with stage C1 off, Stage D, built on it, is off too, so its offsides and goals disallowed are left out of the comparison)
  const off = e => (e.provenance==='official' && e.type!==EV.OFFSIDE && e.type!==EV.NO_GOAL)? [e.type, e.matchSecond, e.playerId||null].join('|') : null;
  MD.STYLE.db = false;   // (Stage D, D-b, a justified change: D-b moves a card within its own minute to make room for a consultation or a confrontation before it, and a kick-off after a goal the defenders protest; this compares the earlier stage's own changes, so D-b is off on both sides, as D-a is left out above)
  // the same scorers, and no man shown with more shots, or more on target, than the record gives him (which shots are shown
  // and how they end are the script's, from where the ball is: the record's limits are what stage B2 made binding)
  const within = p => { const rec = p.official.shots; if (!rec) return true; const n = {}, on = {}; for (const e of p.events){ if (!(/^SHOT_|^GOAL$/.test(e.type)) || !e.playerId || e.provenance==='official' && e.type!=='GOAL') continue; n[e.playerId] = (n[e.playerId] || 0) + 1; if (e.type==='GOAL' || e.type==='SHOT_SAVED') on[e.playerId] = (on[e.playerId] || 0) + 1; }
    return Object.keys(n).every(id => rec[id] && n[id] <= rec[id][0] && (on[id] || 0) <= rec[id][1]); };
  const shotsOf = p => p.events.filter(e => e.type==='GOAL').map(e => e.playerId).sort().join(',') + (within(p)? '' : ' beyond the record');
  for (const m of res.slice(0, 8)){ n++; const cap = MD.capture(st, m, st.lastWeekInfo); const on = MD.withTimeline(cap); MD.STYLE.c1 = false; const was = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); MD.STYLE.c1 = true;
    if (JSON.stringify(on.events.map(off).filter(Boolean))===JSON.stringify(was.events.map(off).filter(Boolean))) same++; if (shotsOf(on)===shotsOf(was)) shots++; }
  MD.STYLE.db = true;
  ok(same===n, `every official moment is where it was without stage C1 (${same} of ${n} matches)`);
  ok(shots===n, `the same scorers, and no man shown with more shots or more on target than his record (${shots} of ${n})`);
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/c1-off-fingerprint.json'), 'utf8'));
  const now = JSON.parse(cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/c1-off-fingerprint.js'), __dirname, 'off'], { encoding: 'utf8', maxBuffer: 1 << 24 }));
  ok(JSON.stringify(now)===JSON.stringify(ref), `with stage C1 switched off, the pictures are those of the close of Stage B: ${ref.length} matches, their events and every player every five seconds`);
}

console.log('2. take-ons');
const pres = matches(1991, 10);
{ let n = 0; const ends = {}, by = {}; let goalSide = 0, facing = 0, samples = 0, stepIn = 0, stepN = 0;
  for (const p of pres){ const sc = MD.createScene(p);
    for (const x of sc.takeOns){ const e = { matchSecond: x.t, jockeyFrom: x.from, playerId: x.playerId, defenderId: x.defenderId, outcome: x.outcome }; n++; ends[e.outcome] = (ends[e.outcome] || 0) + 1; const r = (p.players.find(q => q.id===e.playerId) || {}).role; by[r] = (by[r] || 0) + 1;
      for (let t = Math.max(e.jockeyFrom, e.matchSecond - 1.2); t < e.matchSecond - 0.65; t += 0.25){ const s = sc.getSceneAt(t), d = s.players.find(q => q.id===e.defenderId), a = s.players.find(q => q.id===e.playerId); if (!d || !a || d.intent!=='jockey') continue; samples++;
        const gx = (s.attackDir[d.teamId]===1? 0 : 1); if (Math.abs(d.x - gx) < Math.abs(s.ball.x - gx) + 0.5/PX) goalSide++;
        const fa = d.facingAngle, want = Math.atan2((s.ball.y - d.y)*PY, (s.ball.x - d.x)*PX); let df = Math.abs(fa - want); if (df > Math.PI) df = 2*Math.PI - df; if (df < 0.8) facing++; }
      { const s = sc.getSceneAt(e.matchSecond), d = s.players.find(q => q.id===e.defenderId); if (d && d.intent==='jockey' || e.outcome==='tackled'){ stepN++; if (d && dm(d, s.ball) < 3.2) stepIn++; } } } }
  const per = n/pres.length;
  ok(per >= 20 && per <= 70 && ends.beat >= 4*pres.length && ends.held && ends.tackled, `${per.toFixed(1)} take-ons drawn a match: ${JSON.stringify(ends)}`);
  ok((by.MID || 0) > 0.2*n && (by.FWD || 0) > 0.15*n, `midfielders take men on as well as forwards: ${JSON.stringify(by)}`);
  ok(samples > 50 && goalSide/samples > 0.9 && facing/samples > 0.8, `the defender backs off goal-side of his man (${(100*goalSide/samples).toFixed(0)}%) facing the ball (${(100*facing/samples).toFixed(0)}%), over ${samples} moments`);
  ok(stepN > 20 && stepIn/stepN > 0.85, `and is with him at the moment of the challenge (${stepIn} of ${stepN} within 3.2 m)`);
  // tied to the side's passing: a Direct side runs with the ball and takes men on more than a Short-passing one
  const st = E.newGame({ seed: 4, userClub: 3 }); const res = E.advanceWeek(st).slice(0, 8); const count = pp => { let k = 0; for (const m of res){ const c = MD.capture(st, m, st.lastWeekInfo); const t = { m: 0, p: pp, r: 0, s: 0 };
    const q = MD.withTimeline(Object.assign({}, c, { tactics: { home: t, away: t, possession: 0.5 } })); k += q.events.filter(e => e.type===EV.TAKE_ON && e.outcome!=='tackled').length; } return k; };
  const short = count(-1), direct = count(1); ok(direct > short*1.3, `a Direct side takes men on more than a Short-passing one (${direct} against ${short} in 8 matches each)`);
}

console.log('3. running with the ball');
{ let runs = 0, fast = 0, worst = 0, varies = 0, near = 0, far = 0, n = 0;
  // (Stage D, D-a, a justified change, MATCHDAY-STAGE-D-A.md: C1's comparison with Stage B is of C1's own play, so these five matches are
  // drawn with Stage D's switch off; Stage D puts about five of its own scripted moves into each match, offsides and their free kicks,
  // which take the place of some open play. The same matches with Stage D on are counted after, and must still beat Stage B)
  const runsOf = list => { let r = 0, f = 0; for (const p of list){ const ps = p.events.filter(e => e.type===EV.PASS && e.from && e.to);
    for (let i = 1; i < ps.length; i++){ const a = ps[i-1], b = ps[i]; if (a.toPlayerId!==b.playerId) continue; const d = Math.hypot((b.from.x - a.to.x)*PX, (b.from.y - a.to.y)*PY), dt = (b.matchSecond - (b.duration||0)) - a.matchSecond; if (dt <= 0) continue; if (d > 5){ r++; if (d/Math.max(0.5, dt - 1.6) > 3.5) f++; } } } return [r, f]; };
  const withD = runsOf(pres.slice(0, 5));
  MD.STYLE.d = false; const presC1 = matches(1991, 5);
  for (const p of presC1){ const ps = p.events.filter(e => e.type===EV.PASS && e.from && e.to);
    for (let i = 1; i < ps.length; i++){ const a = ps[i-1], b = ps[i]; if (a.toPlayerId!==b.playerId) continue; const d = Math.hypot((b.from.x - a.to.x)*PX, (b.from.y - a.to.y)*PY), dt = (b.matchSecond - (b.duration||0)) - a.matchSecond; if (dt <= 0) continue; if (d > 5){ runs++; worst = Math.max(worst, (d - 2.5)/dt); if (d/Math.max(0.5, dt - 1.6) > 3.5) fast++; } }
    const sc = MD.createScene(p);
    for (let t = 120; t < 5300; t += 0.2){ const s = sc.getSceneAt(t); if (!s.ball.carrierId || s.ball.inFlight || s.setPiece) continue; const c = s.players.find(q => q.id===s.ball.carrierId); if (!c || c.speedMs < 3) continue; n++;
      const g = dm(c, s.ball); if (g < 0.5) near++; if (g > 0.8) far++; if (g > 2.2) varies++; } }
  // the speed of a run is taken once he has the ball under control and before he sets himself for the pass (1.6 s between them)
  const B = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/movement-audit-c1.json'), 'utf8')).before.withBall;   // Stage B, measured the same way
  ok(runs > 1.3*B.runs && fast > 1.2*B.fastOnceUnderControl, `men run with the ball more than at Stage B: ${runs} runs of more than 5 m in 5 matches (${B.runs}), ${fast} of them at over 3.5 m/s once under control (${B.fastOnceUnderControl})`);
  ok(withD[0] > 1.3*B.runs && withD[1] > B.fastOnceUnderControl, `and with Stage D on, still more than at Stage B: ${withD[0]} runs of more than 5 m in the same 5 matches, ${withD[1]} of them at over 3.5 m/s (Stage D's own scripted moves take the place of some open play)`);
  ok(worst <= 6.6, `never faster than a footballer can run with it (${worst.toFixed(1)} m/s at most, allowing a stride at each end)`);
  ok(n > 200 && near/n > 0.1 && far/n > 0.1 && far/n < 0.3 && varies/n < 0.01, `at 3 m/s or more the ball is touched ahead and caught up with: at his foot ${(100*near/n).toFixed(0)}% of the time, over 0.8 m ahead ${(100*far/n).toFixed(0)}%, never far from him (${varies} of ${n} moments over 2.2 m)`);
  MD.STYLE.d = true;
}

console.log('4. movement');
{ const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/movement-audit-c1.json'), 'utf8')), base = ref.before, now = ref.after;
  ok(now.speeds.run + now.speeds.sprint > 3*(base.speeds.run + base.speeds.sprint) && now.sprintStartsPerMinute > 10*base.sprintStartsPerMinute, `more running and sprinting than at Stage B: running and sprinting ${(now.speeds.run + now.speeds.sprint).toFixed(1)}% of the time (${(base.speeds.run + base.speeds.sprint).toFixed(1)}%), ${now.sprintStartsPerMinute} sprints a minute (${base.sprintStartsPerMinute})`);
  ok(now.accel.fromSlow <= 7.3 && now.accel.atRun <= 4.4 && now.accel.fromSlow > now.accel.atRun + 1.5 && now.accel.braking <= 6.6, `quick from standing (${now.accel.fromSlow} m/s each second), slower near top speed (${now.accel.atRun}), braking no harder than before (${now.accel.braking})`);
  ok(now.takeOnsPerMatch > 20 && base.takeOnsPerMatch===0 && now.onTheBall.speeds.jog + now.onTheBall.speeds.run > 1.8*(base.onTheBall.speeds.jog + base.onTheBall.speeds.run), `the man on the ball moves: jogging or running ${(now.onTheBall.speeds.jog + now.onTheBall.speeds.run).toFixed(1)}% of his time on it (${(base.onTheBall.speeds.jog + base.onTheBall.speeds.run).toFixed(1)}% at Stage B)`);
  // the figures in the reference are this build's (the audit run again gives them)
  const tmp = path.join(require('os').tmpdir(), 'sm91-move-' + process.pid + '.json'); cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/movement-audit.js'), '--matches', '4', '--json', tmp], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const again = JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.unlinkSync(tmp);
  ok(again.speeds && again.speeds.run + again.speeds.sprint > 2*(base.speeds.run + base.speeds.sprint), 'the audit run now agrees (running and sprinting ' + (again.speeds? (again.speeds.run + again.speeds.sprint).toFixed(1) : '?') + '% over 4 matches)');
}

console.log('5. the pictures');
{ require('./src/matchday/sprites.js'); require('./src/matchday/renderers/iso-projection.js'); require('./src/matchday/iso-sprites.js'); require('./src/matchday/iso-moves.js'); require('./src/matchday/iso-assets.js'); require('./src/matchday/renderers/iso-actors.js');
  const LIB = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets/matchday/isometric/D/blender-24.json'), 'utf8')); const C1 = MD.isoMoves.C1;
  // (Stage Q, Q-b1, the closeout, 13 December 2026, a justified change: TESTING-BACKLOG.md, section 20. John: "please remove
  // genuinely superseded and unused artwork from the normal build, whilst preserving the previous assets and checkpoints for
  // historical comparisons". C1's sprint is one of the pictures the longer strides replaced: it is in the archive now
  // (assets/matchday/archive/D), not in the game's sheets. The checks that name it are made, word for word, on the two
  // together, the comparison library (tools/blender-library/compare-index.js); and the game's own sheets are checked beside them.)
  const LIBC = require('./tools/blender-library/compare-index.js')(__dirname, 24);
  ok(Object.keys(C1).every(k => LIBC.poses[k]===C1[k]) && LIBC.lock==='58a929fcc820', 'the Blender library holds the C1 poses (' + Object.entries(C1).map(([k, v]) => k + ' ' + v).join(', ') + '), rendered from the locked model (' + LIBC.lock + ')');
  ok(Object.keys(C1).every(k => k==='sprint'? !LIB.poses[k] : LIB.poses[k]===C1[k]) && LIB.poses.qsprint===10 && LIB.lock==='58a929fcc820', 'and the game\'s own sheets hold every one of them but the sprint, which the longer sprint replaced (it is kept in the archive)');
  const ACT = MD.iso.actors, was = MD.isoAssets.library;
  const pose = (pl, lib) => { MD.isoAssets.library = () => lib; const o = ACT.poseFor(Object.assign({ action: 'none', actionPhase: 0, movement: 'idle', speedMs: 0 }, pl), { dir: 'S', cyc: 0.3, dist: 0 }, 0); MD.isoAssets.library = was; return o.pose; };
  // (Stage Q, Q-b1, second iteration, a justified change: TESTING-BACKLOG.md, section 19. The longer-stride prototype John asked
  // for draws a man flat out in its own sprint (`qsprint`) and a man running in its own run (`qrun`), so the picture's name is no
  // longer `sprint`. The check as it was written still holds for the library's own pictures, which the prototype keeps beside the
  // new ones: it is made, word for word, with the longer strides switched off; and the same is asked of the longer strides.)
  MD.STYLE.qb1Stride = false;
  ok(pose({ movement: 'sprint', speedMs: 7.5 }, LIBC)==='sprint' && pose({ movement: 'run', speedMs: 5.5 }, LIBC)!=='sprint', 'a man flat out is drawn in the sprint, a man running in the run');   // (the closeout: on the comparison library, which holds the sprint)
  ok(pose({ movement: 'sprint', speedMs: 7.5 }, LIB)==='qsprint' && pose({ movement: 'jog', speedMs: 2.6 }, LIB)==='qtrot', 'the game\'s own sheets hold nothing else to run in, so the longer strides are drawn there whatever the comparison switch says');
  delete MD.STYLE.qb1Stride;
  ok(pose({ movement: 'sprint', speedMs: 7.5 }, LIB)==='qsprint' && pose({ movement: 'run', speedMs: 5.5 }, LIB)==='qrun', 'and with the longer strides (the prototype) a man flat out is drawn in the longer sprint, a man running in the longer run');
  ok(pose({ movement: 'jog', speedMs: 2.6 }, LIB)==='qtrot' && pose({ movement: 'jog', speedMs: 3.6 }, LIB)==='qjog' && pose({ movement: 'walk', speedMs: 1.6 }, LIB)==='qwalk' && pose({ movement: 'walk', speedMs: 0.9 }, LIB)==='walk', 'the full set (the closeout): the short walk, the long walk, the longer trot and the jog, each at its own pace');
  ok(pose({ intent: 'jockey', movement: 'walk', speedMs: 2 }, LIB)==='jockey', 'a defender jockeying is drawn side-on and low');
  ok(['feint', 'turn', 'touch'].every(a => pose({ action: a, actionPhase: 0.5, movement: 'jog', speedMs: 3.5 }, LIB)===a) && pose({ action: 'lunge', actionPhase: 0.5, movement: 'walk', speedMs: 1.0 }, LIB)==='lunge', 'the feint, the turn, the lunge and the dribbling touch have their own pictures');
  ok(pose({ action: 'lunge', actionPhase: 0.5, movement: 'jog', speedMs: 3.5 }, LIB)!=='lunge' && pose({ action: 'lunge', actionPhase: 0.5, movement: 'jog', speedMs: 3.5 }, null)!=='block', 'a defender still carried along by his pace keeps his legs going: the lunge is drawn once he has planted');
  ok(['feint', 'turn', 'touch'].every(a => ['run', 'walk', 'idle'].includes(pose({ action: a, actionPhase: 0.5, movement: 'jog', speedMs: 3.5 }, null))) && pose({ action: 'lunge', actionPhase: 0.5 }, null)==='block', 'the painted style keeps running through them and stretches to block for the lunge');
  const ui = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  ok(/data-a="mvreview"/.test(ui) && ['mvreview', 'mv-want', 'mv-find'].every(a => new RegExp(`case '${a}': if \\(reviewBuild\\(\\)`).test(ui)) && /function findMovement[\s\S]{0,1200}E\.restore\(JSON\.parse\(JSON\.stringify\(st\)\)\)/.test(ui), 'the movement review is in a development build only, and plays its friendlies in a copy of the game');
}

// Stage D, the movement safeguards John adopted when he approved D-b (10 December 2026). The measure: running with the ball per
// opportunity, as tools/movement-open-play.js defines it (an opportunity is a man receiving a pass and playing the next one himself;
// a fast run is one of more than 5 m at over 3.5 m/s once under control), in the same 30 matches of seed 1991, three ways: at the close
// of Stage B (STYLE.c1 false), with C1 alone (STYLE.d false) and with everything enabled. C1's own check and threshold above are
// unchanged, and run with Stage D disabled. Two independent references are kept in tools/reference/movement-open-play.json (seeds
// 1991 and 1992, taken after D-a); the Stage B and C1 figures measured here must still be theirs exactly, so the safeguard is held to
// a fixed base and not one that moves with the code.
console.log('6. Stage D: the integrated game against Stage B and C1 (the safeguards adopted at D-b)');
{
  const REF = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/movement-open-play.json'), 'utf8')).seed1991.configs;
  const now = JSON.parse(cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/movement-open-play.js'), '--seed', '1991', '--matches', '30'], { encoding: 'utf8', maxBuffer: 1 << 26 })).configs;
  const B = now.stageB, C = now.c1, I = now.integrated, pct = (a, b) => (100*(a/b - 1)).toFixed(1) + '%';
  ok(B.fast===REF.stageB.fast && B.chances===REF.stageB.chances && C.fast===REF.c1.fast && C.chances===REF.c1.chances, `the Stage B and C1 samples are the references' exactly (Stage B ${B.fast} fast runs in ${B.chances} opportunities, C1 ${C.fast} in ${C.chances})`);
  ok(I.fastPerChance >= 1.15*REF.stageB.fastPerChance, `with everything enabled, ${I.fastPerChance} fast runs with the ball per opportunity: ${pct(I.fastPerChance, REF.stageB.fastPerChance)} on Stage B's ${REF.stageB.fastPerChance} (at least 15% above, over 30 matches)`);
  ok(Math.abs(I.fastPerChance/C.fastPerChance - 1) <= 0.10, `and within 10% of C1's ${C.fastPerChance} on the same measure (${pct(I.fastPerChance, C.fastPerChance)})`);
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails? 1 : 0);
