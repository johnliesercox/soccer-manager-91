// Milestone 4, stage B4 (5 December 2026), and the two animations that closed B3: the penalty shoot-out in the match viewer, the
// goalkeeper's full-length dive and a man carrying the ball in his hands.
//
//   node test-shootout.js
//
// What John asked for (5 December 2026, 18:43), checked against the match record the engine wrote (B1's, not changed here):
//   1. Every kick of the record is shown in its order, by its taker (nobody sent off), with its outcome and the goalkeeper's dive;
//      it ends with the record's last kick; the result, the official winner's, comes after it, and nothing names the winner
//      before then. A shoot-out kick is never a goal or a shot of the match.
//   2. The laws of 1991: everyone but the taker and the two goalkeepers in the centre circle; the goalkeeper facing the kick on
//      his line until it is struck; the other on the goal line outside the area; the goalkeepers take turns.
//   3. The taker walks forward, picks up the ball, carries it in his hands to the spot and places it.
//   4. Tension: the wait grows as the shoot-out goes on, longest at a kick that can decide it.
//   5. The highlights show the whole shoot-out; the camera keeps the taker, the ball, the goalkeeper and the goal in view.
//   6. The scoreboard and the commentary carry the shoot-out's own score, kick by kick.
//   7. The full-length dive: chosen by where, how high and from how far the ball comes; the shorter dives kept; the painted
//      style unchanged. The carrying pictures. Both from the locked model.
//   8. The developer-only shoot-out review is in a development build and nowhere else, and changes nothing in the game.
//   9. With B4 off the viewer is as it was at B3.
'use strict';
const path = require('path'), fs = require('fs');
const A = require('./tools/ball-audit.js');
const { checkMatch, shootOuts } = require('./tools/shootout-check.js');
const MD = globalThis.Matchday, EV = MD.EVENT;
let passes = 0, fails = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const PX = 105, PY = 68, d = (q, b) => Math.hypot((q.x - b.x)*PX, (q.y - b.y)*PY);

const pres = shootOuts(1991, 24).concat(A.matches(1991, 300).filter(p => p.official.extra === 'pens'));
console.log('1. the record');
{ const errors = [], infos = []; let kicks = 0;
  for (const p of pres){ const r = checkMatch(p); errors.push(...r.errors); kicks += r.kicks.length; if (r.info) infos.push(r.info); }
  ok(pres.length >= 25 && errors.length === 0, `${pres.length} shoot-outs, ${kicks} kicks: each shown once in the record's order, by its taker, with its outcome and dive; the result after the last kick and the official winner's; nothing names the winner before; no goal or shot of the match after the final whistle (${errors.length} errors${errors.length? ': ' + errors.slice(0, 3).join(' | ') : ''})`);
  ok(infos.some(x => x.n < 10) && infos.some(x => x.n === 10) && infos.some(x => x.n > 10), 'the sample has shoot-outs decided before ten kicks, on the tenth and in sudden death');
  ok(['goal', 'saved'].every(o => infos.some(x => x.last === o)) && infos.some(x => x.last === 'wide' || x.last === 'woodwork'), 'and ones ended by a goal, a save and a miss');
  const p = pres[0]; const sc = MD.createScene(p); const end = MD.PERIODS.extraTime.end, last = p.events[p.events.length - 1].matchSecond;
  const s0 = sc.getSceneAt(end - 1).score, s1 = sc.getSceneAt(last).score;
  ok(s0.home === s1.home && s0.away === s1.away && s1.home + s1.away === p.official.scorers.length, `the match's score is the record's, the same after the shoot-out as before it (${s1.home}-${s1.away})`);
}

console.log('2-4. the laws, the ball in the hands, the tension');
const sample = pres.slice(0, 8);
{ let n = 0, outCircle = 0, offLine = 0, otherIn = 0, notCarried = 0, ballOff = 0, samples = 0, turns = 0;
  for (const p of sample){ const sc = MD.createScene(p); const ws = sc.windows.filter(w => w.kind === 'shootout');
    let lastKeeper = null;
    for (const k of p.events.filter(e => e.type === EV.SHOOTOUT_KICK)){ n++; const place = ws.find(w => w.fk.eventId === k.id && w.phase === 'place'), strike = ws.find(w => w.fk.eventId === k.id && w.phase === 'strike'); if (!place || !strike) continue;
      const f = place.fk, other = sc.getSceneAt(place.from).players.find(q => q.role === 'GK' && q.id !== f.keeper && !q.sentOff);
      if (lastKeeper && lastKeeper === f.keeper) turns++; lastKeeper = f.keeper;
      { const s = sc.getSceneAt(k.so.collect + 0.6); if (!(s.ball.carried && s.ball.z*3 > 0.9 && d(s.ball, s.players.find(q => q.id === f.taker)) < 0.6)) notCarried++; }
      for (let t = place.to + 0.05; t <= f.kickAt; t += 0.25){ const s = sc.getSceneAt(t); samples++;
        for (const q of s.players){ if (q.id === f.taker || q.role === 'GK' || q.sentOff) continue; if (Math.hypot((q.x - 0.5)*PX, (q.y - 0.5)*PY) > 9.65) outCircle++; }
        const kp = s.players.find(q => q.id === f.keeper); if (kp && Math.abs(kp.x - f.gx)*PX > 0.6) offLine++;
        const ok2 = other && s.players.find(q => q.id === other.id); if (ok2 && Math.abs(ok2.x - f.gx)*PX < 16.5 && Math.abs(ok2.y - 0.5)*PY < 20.16) otherIn++;
        if (d(s.ball, f.ball) > 0.05) ballOff++; } } }
  ok(n > 40 && outCircle === 0, `from the ball being placed to the kick, everyone but the taker and the goalkeepers is in the centre circle (${n} kicks, ${samples} moments, ${outCircle} out)`);
  ok(offLine === 0 && otherIn === 0, `the goalkeeper facing the kick is on his line until it is struck, the other outside the area (${offLine}, ${otherIn})`);
  ok(turns === 0, `the goalkeepers take turns (${turns} kicks faced by the same goalkeeper twice running)`);
  ok(notCarried === 0, `the taker picks the ball up and carries it in his hands to the spot (${notCarried} not)`);
  ok(ballOff === 0, `once placed, the ball stays on the spot until it is struck (${ballOff})`);
  const ks = []; for (const p of pres) ks.push(...checkMatch(p).kicks); const mean = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length);
  const early = mean(ks.filter(k => k.n <= 2).map(k => k.pause)), late = mean(ks.filter(k => k.n >= 7 && !k.can).map(k => k.pause)), can = mean(ks.filter(k => k.can).map(k => k.pause));
  ok(late > early + 1 && can > early + 2, `the tension grows: ${early.toFixed(1)} s of waiting at the first kicks, ${late.toFixed(1)} s later on, ${can.toFixed(1)} s at a kick that can decide it`);
}

console.log('5. the highlights and the camera');
{ let whole = 0; for (const p of sample){ const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS); const a = p.events.find(e => e.type === EV.PENALTIES).matchSecond, b = p.events.find(e => e.type === EV.SHOOTOUT_RESULT).matchSecond; const over = map.segs.filter(s => s.b > a && s.a < b); if (over.length && over.every(s => !s.ff) && over[0].a <= a && over[over.length - 1].b >= b) whole++; }
  ok(whole === sample.length, `the highlights show the whole shoot-out, from the final whistle to the end (${whole} of ${sample.length})`);
  // the B4 closeout (John, 21:00): a long sudden death cuts more of each taker's walk and of the carrying, kick by kick from the
  // thirteenth; the wait for the whistle, the run-up, the kick and the reactions are always shown whole, at the plain pace
  const long = pres.filter(p => p.events.filter(e => e.type === EV.SHOOTOUT_KICK).length > 12);
  // A change to this check, justified here (the closeout of Q-b3 and Q-b4, 14 December 2026). "The plain pace" was asked by naming
  // the old rule's constant, 1.7, which was also the Q-b2 pace until John replaced that with 2.0 on 14 December. Since Q-b2 the
  // shoot-out is "played at the pace chosen" (MATCHDAY-STAGE-Q-B2.md, section 3): so what is shown is held to that one pace with
  // Q-b2 on, and to 1.7 with it off exactly as before (asked as well, below). The cuts and what they may touch are unchanged.
  let cutEarly = 0, cutAction = 0, cutsN = 0, grows = true, saved = 0, pace = true, paceWas = true, plain = MD.PLAYBACK_DEFAULTS.highlightRate;
  for (const p of long){ const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS); const cuts = map.segs.filter(s => s.cut); cutsN += cuts.length;
    plain = map.qb2? map.qb2.pace : MD.PLAYBACK_DEFAULTS.highlightRate; if (map.segs.some(s => s.so && !s.cut && s.rate !== plain)) pace = false;
    if (map.qb2){ MD.STYLE.qb2 = false; const was = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS); delete MD.STYLE.qb2; if (was.qb2 || !was.segs.some(s => s.so && !s.cut) || was.segs.some(s => s.so && !s.cut && s.rate !== MD.PLAYBACK_DEFAULTS.highlightRate)) paceWas = false; }
    const ks = p.events.filter(e => e.type === EV.SHOOTOUT_KICK), sh = p.events.filter(e => e.type === EV.SHOOTOUT_SHOT); let last = -1;
    ks.forEach((k, i) => { const T = MD.penTiming(k.so, k.matchSecond, k.kickAt), nx = ks[i+1]? ks[i+1].matchSecond : Infinity;
      const mine = cuts.filter(c => c.a >= k.matchSecond && c.b <= nx); const len = mine.reduce((n, c) => n + c.b - c.a, 0);
      if (k.so.n <= 12 && mine.length) cutEarly++;
      if (cuts.some(c => c.b > T.runFrom - Math.min(T.pause, 3.6) - 0.05 && c.a < sh[i].matchSecond + 2.5)) cutAction++;
      if (k.so.n > 12){ if (len + 0.01 < last) grows = false; last = len; saved += len; } }); }
  ok(long.length >= 3 && cutsN > 0 && cutEarly === 0 && grows, `in a long sudden death more of each taker's walk and carrying is cut, from the thirteenth kick on and never before (${long.length} shoot-outs of more than 12 kicks, ${cutsN} cuts, ${(saved/plain/60).toFixed(1)} minutes saved at the pace of ${plain})`);
  ok(cutAction === 0 && pace && paceWas, `no cut touches the wait for the whistle, the run-up, the kick, the dive or the reactions, and what is shown is at the plain pace (the one pace, ${plain}; with Q-b2 off the old rule's 1.7)`);
  // Skip (John: "ensure that skipping always displays the correct final shoot-out score and winning team"), pressed part-way through the shoot-out
  let skipBad = 0; if (!globalThis.requestAnimationFrame){ globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {}; }
  for (const p of sample.concat(long)){ const seen = []; const pb = MD.createPlayback(p, { onEvent: e => seen.push(e) }); pb.seek(p.events.find(e => e.type === EV.SHOOTOUT_KICK).kickAt + 30); pb.play(); pb.skip(); const st = pb.state(); const so = p.official.shootOut;
    const shots = p.events.filter(e => e.type === EV.SHOOTOUT_SHOT && e.matchSecond <= st.matchSecond); const sc = shots.length? shots[shots.length - 1].fk.score : null;
    const res = seen.find(e => e.type === EV.SHOOTOUT_RESULT); const win = p.official.penaltiesWinnerTeamId, winName = (win === p.teams.home.id? p.teams.home : p.teams.away).name;
    if (!st.ended || shots.length !== so.kicks.length || !sc || sc[0] !== so.score[0] || sc[1] !== so.score[1] || !res || res.teamId !== win || res.text.indexOf(winName) !== 0) skipBad++; pb.dispose(); }
  ok(skipBad === 0, `Skip, at any time, ends on the record's shoot-out score and names the official winner (${sample.length + long.length} shoot-outs, ${skipBad} wrong)`);
  require('./src/matchday/renderers/iso-camera.js'); const PR = MD.iso.projection, CAM = MD.iso.camera; const W = 366, H = 411;
  const vis = (pt, cam) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, pt.z||0, cam); return s.sx >= 0 && s.sx <= W && s.sy >= 0 && s.sy <= H; };
  let wait = 0, all = 0;
  for (const p of sample.slice(0, 4)){ const sc = MD.createScene(p);
    for (const w of sc.windows.filter(w => w.kind === 'shootout' && w.phase === 'place')){ const f = w.fk; const st = { anim: {} }; let first = true; const seg = { a: w.from, b: f.arriveAt + 2 };
      for (let t = w.from; t <= f.kickAt; t += 1/15){ const s = sc.getSceneAt(t); const base = CAM.chooseP(st, s, seg, W, H, 16, 12, first); const z = CAM.fkZoom(s, base, W, H); const cam = CAM.update(st, s, W, H, 'follow', 1/15, first, z? z.P : base, true); first = false;
        if (t < f.kickAt - 4) continue; wait++; const at = id => s.players.find(q => q.id === id); const posts = [0.5 - 3.66/68, 0.5 + 3.66/68].map(y => ({ x: f.gx, y, z: 2.44 }));
        if (vis(at(f.taker), cam) && vis(s.ball, cam) && vis(at(f.keeper), cam) && posts.every(q => vis(q, cam))) all++; } } }
  ok(wait > 0 && all/wait >= 0.95, `on a 390 x 664 phone the taker, the ball, the goalkeeper and both posts are in view through the last four seconds before each kick (${(100*all/Math.max(1, wait)).toFixed(1)}%)`);
}

console.log('6. the scoreboard and the commentary');
{ const ui = fs.readFileSync(path.join(__dirname, 'src/matchday/matchday-ui.js'), 'utf8');
  ok(/id="md-so"/.test(ui) && /soShots\.filter\(x => x\.matchSecond <= s\.t/.test(ui), 'the scoreboard shows each kick once it has been dealt with, and no sooner');
  const before = []; for (const p of pres){ const res = p.events.find(e => e.type === EV.SHOOTOUT_RESULT); for (const e of p.events) if ((e.type === EV.SHOOTOUT_KICK || e.type === EV.SHOOTOUT_SHOT) && /win|won|through/i.test(e.text || '')) before.push(e.text); }
  ok(before.length === 0, 'no line of the shoot-out names the winner; the result does, at the end');
}

console.log('7. the full-length dive and carrying the ball');
{ const LIB = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets/matchday/isometric/D/blender-24.json'), 'utf8'));
  // (Stage Q, Q-b1, the closeout, 13 December 2026, a justified change: TESTING-BACKLOG.md, section 20. Walking with the ball in
  // the hands is now drawn on the longer strides (qcarry, and qcarryjog at a jog), as John approved, and the eight pictures it
  // replaced (carrywalk) are in the archive, not the game's sheets. The checks that name carrywalk are made, word for word, on
  // the comparison library with the longer strides off; the game's own sheets are checked beside them.)
  const LIBC = require('./tools/blender-library/compare-index.js')(__dirname, 24);
  ok(LIBC.poses.fulldive === 5 && LIBC.poses.pickup === 1 && LIBC.poses.carry === 1 && LIBC.poses.carrywalk === 8 && LIBC.lock === '58a929fcc820', 'the Blender library holds the full-length dive (five pictures) and the carrying pictures, rendered from the locked model (' + LIBC.lock + ')');
  ok(LIB.poses.fulldive === 5 && LIB.poses.pickup === 1 && LIB.poses.carry === 1 && LIB.poses.qcarry === 12 && LIB.poses.qcarryjog === 12 && !LIB.poses.carrywalk && LIB.lock === '58a929fcc820', 'and the game\'s own sheets hold them with the longer strides\' carrying pictures (twelve walking, twelve at a jog) in place of the eight they replaced');
  const ACT = MD.iso.actors, was = MD.isoAssets.library;
  const pick = (det, ph, lib) => { MD.isoAssets.library = () => lib; const o = ACT.poseFor({ action: 'dive', actionPhase: ph, actionDetail: det, movement: 'idle', speedMs: 0 }, { dir: 'S', cyc: 0 }, 0); MD.isoAssets.library = was; return o; };
  const seq = [0.08, 0.15, 0.27, 0.38, 0.6, 0.85].map(ph => { const o = pick({ parry: true, z: 1.6/3, full: true }, ph, LIB); return o.pose + '/' + o.frame; });
  ok(seq.join(' ') === 'set/0 fulldive/0 fulldive/1 fulldive/2 fulldive/3 fulldive/4', 'a full-length dive: set, the take-off, rising, full length at the contact, the landing, gathering himself: ' + seq.join(' '));
  ok(pick({ parry: true, z: 1.6/3, full: true }, 0.38, LIB).lift > 0.5 && pick({ parry: true, z: 0.9/3, full: true }, 0.38, LIB).lift === 0, 'he is lifted to meet a high ball, and not for one at his hands\' height');
  ok(pick({ parry: true, z: 0.95/3 }, 0.4, LIB).pose === 'parrymid' && pick({ parry: true, z: 0.42/3 }, 0.25, LIB).pose === 'lowdive', 'a ball nearer him keeps the dives there were (the waist-height and the low parry)');
  ok(pick({ parry: true, z: 1.6/3, full: true }, 0.38, null).pose !== 'fulldive', 'the painted style draws the dive as it always did');
  // (the C2 closeout, John, 7 December 2026, 16:00: the general count of full-length dives against other saves in 60 matches that stood
  // here is replaced by the measure of save variety fitted to each shot, test-save-variety.js; the checks of the dive itself above
  // and every penalty and shoot-out check below are unchanged)
  const move = (action, speed, lib) => { MD.isoAssets.library = () => lib; const o = ACT.poseFor({ action, actionPhase: 0.5, movement: speed > 0.7? 'walk' : 'idle', speedMs: speed }, { dir: 'S', cyc: 0.3 }, 0); MD.isoAssets.library = was; return o.pose; };
  MD.STYLE.qb1Stride = false;
  ok(move('carry', 0, LIBC) === 'carry' && move('carry', 1.5, LIBC) === 'carrywalk' && move('pickup', 0, LIBC) === 'pickup', 'a man with the ball in his hands: standing with it, walking with it, bending to pick it up');   // (the closeout: on the comparison library, the longer strides off)
  delete MD.STYLE.qb1Stride;
  ok(move('carry', 0, LIB) === 'carry' && move('carry', 1.5, LIB) === 'qcarry' && move('carry', 3.6, LIB) === 'qcarryjog' && move('pickup', 0, LIB) === 'pickup', 'and in the game\'s own sheets: standing with it, walking with it on the long walk\'s legs, jogging with it, bending to pick it up');
  ok(move('carry', 1.5, null) !== 'carrywalk' && move('carry', 1.5, null) !== 'qcarry' && move('pickup', 0, null) === 'kneel', 'the painted style: walking, and down on one knee to pick it up (its ball is drawn at his feet)');
}

console.log('8. the developer-only shoot-out review');
{ const ui = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  ok(/\$\{reviewBuild\(\) && !multi\(\)\? `[^`]*data-a="soreview"/.test(ui) && ['soreview', 'so-want', 'so-find'].every(a => new RegExp(`case '${a}': if \\(reviewBuild\\(\\)`).test(ui)), 'its button and every one of its actions ask for a development build first');
  const fn = ui.slice(ui.indexOf('function findSetPiece'), ui.indexOf('function findSetPiece') + 2800);
  ok(/E\.restore\(JSON\.parse\(JSON\.stringify\(st\)\)\)/.test(fn) && /knockout: !!shootOut/.test(fn) && !/save\(\)/.test(fn), 'its knockout friendlies are played in a copy of the game, and nothing is saved');
  const SOM = eval('(' + /const soMatches = ([^\n]+(?:\n[^\n]+)?);\nconst soWords/.exec(ui)[1] + ')');
  const so = (outs) => ({ kicks: outs.map(o => ({ outcome: o })), score: [0, 0] });
  ok(SOM(so(Array(8).fill('goal')), 'early') && SOM(so(Array(10).fill('goal')), 'ten') && SOM(so(Array(12).fill('goal')), 'sudden') && SOM(so(['goal', 'saved']), 'save') && SOM(so(['goal', 'wide']), 'miss') && SOM(so(['goal', 'woodwork']), 'miss') && SOM(so(['saved', 'goal']), 'goal') && !SOM(so(['goal', 'goal']), 'save'),
    'it tells the kinds apart: decided before ten kicks, on the tenth, in sudden death, by a save, a miss or a goal');
  ok(/review\.kind==='so'/.test(fs.readFileSync(path.join(__dirname, 'src/matchday/matchday-ui.js'), 'utf8')), 'the match screen watches the shoot-out on its own');
  ok(/'fulldive', 'A full-length dive'/.test(ui), 'the penalty review offers the full-length dive among its examples');
}

console.log('9. with B4 off');
{ const was = MD.STYLE.b4; MD.STYLE.b4 = false; const p = shootOuts(1991, 1)[0]; MD.STYLE.b4 = was;
  ok(p && !p.events.some(e => /^SHOOTOUT_(KICK|SHOT|BALL)$/.test(e.type)) && p.events.some(e => e.type === EV.SHOOTOUT_RESULT), 'no shoot-out is staged and the result is given at the final whistle, as at B3'); }

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails? 1 : 0);
