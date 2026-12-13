// Milestone 4, stage C2b (John, 6 December 2026): throw-ins and long throws.
//
//   node test-throw.js
//
// What it holds:
//   1. Presentation only: every official moment where it was, the same scorers, no man shown with more shots than his record,
//      and the long throws make no chance the match did not have (a long throw that makes one is a cross the match was making).
//   2. The law and the pitch: the ball is over the touchline before the throw is given; the throw goes to the side that did not
//      put it out; the thrower has it in his hands from picking it up to letting it go, and throws from the line with both feet
//      on the ground, from above his head.
//   3. The play: a routine throw is quick and short, to a team-mate who comes for it; a long throw has a run-up and a box with
//      men in it, and ends headed clear, claimed or (where the match was making a cross) in a chance.
//   4. How often, over 200 matches: routine throws some fifteen a match, long throws a few, long throws making a chance rare;
//      none of them a highlight of its own.
//   5. Contacts, the pictures and the review.
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
const { matches } = require('./tools/movement-audit.js');
const MD = globalThis.Matchday, EV = MD.EVENT, E = globalThis.Engine;
let passes = 0, fails = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const PX = 105, PY = 68, dm = (a, b) => Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY);

console.log('1. presentation only');
{ const st = E.newGame({ seed: 1991, userClub: 3 }); const res = E.advanceWeek(st); let same = 0, n = 0, goals = 0, within = 0;
  // (Stage D, D-a, a justified change: with stage C2 off, Stage D, built on it, is off too, so its offsides and goals disallowed are left out of the comparison)
  const off = e => (e.provenance==='official' && e.type!==EV.OFFSIDE && e.type!==EV.NO_GOAL)? [e.type, e.matchSecond, e.playerId||null].join('|') : null;
  MD.STYLE.db = false;   // (Stage D, D-b, a justified change: D-b moves a card within its own minute to make room for a consultation or a confrontation before it, and a kick-off after a goal the defenders protest; this compares the earlier stage's own changes, so D-b is off on both sides, as D-a is left out above)
  const inRecord = p => { const rec = p.official.shots; if (!rec) return true; const k = {}; for (const e of p.events){ if (!(/^SHOT_|^GOAL$/.test(e.type)) || !e.playerId || (e.provenance==='official' && e.type!=='GOAL')) continue; k[e.playerId] = (k[e.playerId] || 0) + 1; } return Object.keys(k).every(id => rec[id] && k[id] <= rec[id][0]); };
  for (const m of res.slice(0, 10)){ n++; const on = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); MD.STYLE.c2 = false; const was = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); MD.STYLE.c2 = true;
    if (JSON.stringify(on.events.map(off).filter(Boolean))===JSON.stringify(was.events.map(off).filter(Boolean))) same++;
    if (JSON.stringify(on.events.filter(e => e.type==='GOAL').map(e => [e.matchSecond, e.playerId]))===JSON.stringify(was.events.filter(e => e.type==='GOAL').map(e => [e.matchSecond, e.playerId]))) goals++;
    if (inRecord(on)) within++; }
  MD.STYLE.db = true;
  ok(same===n, `every official moment is where it was (${same} of ${n} matches)`);
  ok(goals===n, `every goal at the same second by the same scorer (${goals} of ${n})`);
  ok(within===n, `no man shown with more shots than the record gives him (${within} of ${n})`);
}

const pres = matches(1991, 6);
const scenes = pres.map(p => MD.createScene(p));

console.log('2. the law and the pitch');
{ let n = 0, over = 0, right = 0, hands = 0, line = 0, feet = 0, high = 0, long = 0, apart = 0;
  require('./src/matchday/sprites.js'); require('./src/matchday/renderers/iso-projection.js'); require('./src/matchday/iso-sprites.js'); require('./src/matchday/iso-moves.js');
  for (let i = 0; i < pres.length; i++){ const p = pres[i], sc = scenes[i];
    for (const e of p.events){ if (e.type!==EV.THROW_IN) continue; n++;
      const outEv = p.events.filter(x => x.out==='touch' && x.matchSecond <= e.matchSecond).pop();
      const b = sc.getSceneAt(e.collect - 0.4).ball; if (b.y < 0 || b.y > 1) over++;
      if (outEv && outEv.teamId!==e.teamId) right++;
      let held = true; for (let t = e.collect + 0.2; t < e.release - 0.05; t += 0.25) if (!sc.getSceneAt(t).ball.carried) held = false; if (held) hands++;
      const s = sc.getSceneAt(e.release), th = s.players.find(q => q.id===e.playerId); const lineY = e.at.y < 0.5? 0 : 1;
      if (th && Math.abs(th.y - lineY)*PY < 0.5) line++;
      if (th && th.action==='throw'){ const fr = Math.min(2, Math.floor((th.actionPhase || 0)*3)), j = MD.isoMoves.source('throw', fr); if (j.footL[2] < 0.1 && j.footR[2] < 0.1) feet++; }
      const k = sc.keyframes.find(q => q.kind==='launch' && q.technique==='throw' && Math.abs(q.t - e.release) < 0.1); if (k && (k.z0||0)*3 > 1.9) high++;
      let near = 99; for (let t = e.matchSecond; t <= e.release + 0.01; t += 0.25){ const q = sc.getSceneAt(t), me = q.players.find(z => z.id===e.playerId); for (const o of q.players) if (o.teamId!==e.teamId && o.teamId && o.id!==e.playerId) near = Math.min(near, dm(o, me)); } if (near >= 2) apart++;
      if (e.long) long++; } }
  ok(n > 50 && over===n, `the ball is over the touchline before the throw is given (${over} of ${n})`);
  ok(right===n, `the throw goes to the side that did not put it out (${right} of ${n})`);
  ok(hands===n, `the thrower has it in his hands from picking it up to letting it go (${hands} of ${n})`);
  ok(line===n && feet===n, `he throws from the line (${line} of ${n}), both feet on the ground (${feet} of ${n})`);
  ok(high===n, `from above his head (${high} of ${n})`);
  ok(apart===n, `no opponent within the two metres the law asks of the thrower, from his being ready to the throw (${apart} of ${n})`);
}

console.log('3. the play');
{ const quick = [], longT = []; let shortOk = 0, shortN = 0, runUp = 0, boxed = 0, ends = {};
  for (let i = 0; i < pres.length; i++){ const p = pres[i], sc = scenes[i];
    for (const x of sc.throwIns){ const e = p.events.find(q => q.type===EV.THROW_IN && q.release===x.t && q.playerId===x.playerId); const outEv = p.events.filter(q => q.out==='touch' && q.matchSecond <= e.matchSecond).pop();
      const span = x.t - outEv.matchSecond;
      if (!x.long){ quick.push(span); shortN++; const th = p.events.find(q => q.technique==='throw' && Math.abs(q.matchSecond - (q.duration||0) - x.t) < 0.1); if (th && th.toPlayerId && dm(th.from, th.to) < 18){ const s = sc.getSceneAt(th.matchSecond), r = s.players.find(q => q.id===th.toPlayerId); if (r && dm(r, s.ball) < 1.5) shortOk++; } }
      else { longT.push(span); ends[x.outcome] = (ends[x.outcome] || 0) + 1;
        const a = sc.getSceneAt(x.t - 2.4).players.find(q => q.id===x.playerId), b = sc.getSceneAt(x.t).players.find(q => q.id===x.playerId); if (a && b && dm(a, b) > 3) runUp++;
        const s = sc.getSceneAt(x.t), gx = s.attackDir[x.teamId]===1? 1 : 0; const inBox = s.players.filter(q => q.teamId===x.teamId && Math.abs(q.x - gx)*PX < 16.5 && Math.abs(q.y - 0.5)*PY < 20.2).length; if (inBox >= 3) boxed++; } } }
  quick.sort((a, b) => a - b); const med = quick[quick.length >> 1];
  ok(shortN > 40 && med <= 6.5 && shortOk/shortN > 0.95, `a routine throw is quick (the ball out to the throw in ${med.toFixed(1)} s typically) and short, to a team-mate who has it (${shortOk} of ${shortN})`);
  ok(longT.length > 0 && runUp===longT.length && boxed===longT.length, `a long throw has a run-up (${runUp} of ${longT.length}) and men in the box (${boxed} of ${longT.length}); ended ${JSON.stringify(ends)}`);
}

console.log('4. how often (200 matches)');
// Stage Q, Q-b2 (13 December 2026), two justified changes to this part, each for something John asked for:
//   * "Ordinary attacking throw-ins leading to crosses or shots" (his list of connected passages, 2). A routine throw in the last
//     third may now be worked into a cross or a shot (the event says so: psg 'throwin'), and is then part of that chance and may
//     be seen in its highlight. Every other routine throw is, as before, part of no chance and in no highlight.
//   * The floor he agreed to ("Nothing below it is shown to fill a programme: a tackle with no shot, a long throw headed clear...").
//     A long throw is now shown when something comes of it (an attempt follows in the same highlight), and not otherwise: fewer
//     than before, so the lower limit of "now and then" is one in fifty matches instead of one in ten. With Q-b2 off the old
//     programme, on the same matches, is still asked for one in ten to six in ten.
const QB2 = !!(MD.stageQb2On && MD.stageQb2On()), SHOT_T = new Set([EV.GOAL, EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_POST, EV.SHOT_BLOCKED, EV.NO_GOAL]);
{ const st = E.newGame({ seed: 2026, userClub: 3 }); let n = 0, rout = 0, lng = 0, mostLong = 0, noLong = 0, inAttack = 0, chance = 0, routineInChance = 0, extraChance = 0, none = 0, shownLong = 0, shownRoutine = 0, matchesShowing = 0, worked = 0, shownWorked = 0, shownLongBare = 0, shownLongOld = 0, shownRoutineOld = 0;
  while (n < 200){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; st.clubs[st.userClub].confidence = E.CFG.CONF_START; st.clubs[st.userClub].overdraftWeeks = 0; }
    for (const m of res){ if (n >= 200) break; n++; const p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); let k = 0; const lm = p.events.filter(e => e.type===EV.THROW_IN && e.long); mostLong = Math.max(mostLong, lm.length); if (!lm.length) noLong++; inAttack += lm.filter(e => e.inChance).length;
      for (const e of p.events){ if (e.type!==EV.THROW_IN) continue; k++; if (!e.long){ rout++; if (QB2 && e.psg==='throwin') worked++; else if (e.chanceId) routineInChance++; } else { lng++; if (e.outcome==='chance'){ chance++; if (!e.chanceId) extraChance++; } } }
      { const segs = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS).segs.filter(x => !x.ff); let any = false;
        for (const e of p.events) if (e.type===EV.THROW_IN){ const g = segs.find(x => e.release >= x.a && e.release < x.b); if (!g) continue; any = true;
          if (e.long){ shownLong++; if (QB2 && !p.events.some(x => SHOT_T.has(x.type) && x.matchSecond > e.release && x.matchSecond <= g.b + 0.01)) shownLongBare++; } else if (QB2 && e.psg==='throwin') shownWorked++; else shownRoutine++; } if (any) matchesShowing++;
        if (QB2){ MD.STYLE.qb2 = false; const old = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS).segs.filter(x => !x.ff); delete MD.STYLE.qb2; for (const e of p.events) if (e.type===EV.THROW_IN && old.some(x => e.release >= x.a && e.release < x.b)){ if (e.long) shownLongOld++; else if (e.psg!=='throwin') shownRoutineOld++; } } }
      if (!k) none++; } }
  ok(rout/n >= 8 && rout/n <= 25, `routine throws ${ (rout/n).toFixed(1) } a match (${none} matches with no throw-in at all)`);
  ok(lng/n >= 0.4 && lng/n <= 1.5 && mostLong <= 3 && noLong/n >= 0.25 && inAttack/lng >= 0.2, `long throws ${(lng/n).toFixed(2)} a match, at most ${mostLong} in one (no more than three, John 22:17), ${noLong} of ${n} matches with none, ${(100*inAttack/lng).toFixed(0)}% of them part of an attacking chance the match was making`);
  ok(chance/n > 0 && chance/n < 0.6 && extraChance===0, `long throws making a chance ${(chance/n).toFixed(2)} a match (${chance} in ${n}), each one a chance the match was making (${extraChance} not)`);
  ok(routineInChance===0, `no routine throw is part of a chance, so none is a highlight of its own (${routineInChance})${QB2? ', but one worked into a cross or a shot: ' + (worked/n).toFixed(2) + ' a match' : ''}`);
  if (QB2){
    ok(worked/n >= 0.8 && worked/n <= 3, `Q-b2: a throw-in in the last third is worked into a cross or a shot ${(worked/n).toFixed(2)} times a match (between 0.8 and 3), and is seen in ${(shownWorked/n).toFixed(2)} highlights a match`);
    ok(shownRoutine===0 && shownLongBare===0 && shownLong/n >= 0.02 && shownLong/n <= 0.6, `in the highlights: a long throw when something comes of it (${(shownLong/n).toFixed(2)} a match, ${shownLong - shownLongBare} of ${shownLong} with an attempt after it; in ${matchesShowing} of ${n} matches a throw of some kind is seen), a routine throw never as a highlight (${shownRoutine})`);
    ok(shownRoutineOld===0 && shownLongOld/n >= 0.1 && shownLongOld/n <= 0.6, `with Q-b2 off, the old programme on the same matches: a long throw now and then (${(shownLongOld/n).toFixed(2)} a match), a routine throw never as a highlight (${shownRoutineOld})`);
  } else
  ok(shownRoutine===0 && shownLong/n >= 0.1 && shownLong/n <= 0.6, `in the highlights: a long throw now and then (${(shownLong/n).toFixed(2)} a match, in ${matchesShowing} of ${n} matches), a routine throw never as a highlight (${shownRoutine})`);
}

console.log('5. contacts, the pictures and the review');
{ const tmp = path.join(require('os').tmpdir(), 'sm91-throw-' + process.pid + '.json');
  // both styles: the painted pictures' rules and the Blender pictures' (the game's default), which C2a measured only with the former
  const audit = style => { cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/ball-audit.js'), '--matches', '12', '--json', tmp].concat(style? ['--style', style] : []), { encoding: 'utf8', maxBuffer: 1 << 24 }); const r = JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.unlinkSync(tmp); return r; };
  const j = audit('painted'), jD = audit('D'); j.rows = j.rows.concat(jD.rows);
  const lim = { kick: 0.6, header: 0.55, volley: 0.6, catch: 0.6, parry: 0.75, block: 0.8, chest: 0.45, thigh: 0.45, deflect: 0.6, throw: 0.5 };
  const thr = j.rows.filter(r => r.cls==='throw'), over = j.rows.filter(r => r.dist > lim[r.cls]);
  ok(thr.length > 100 && thr.every(r => r.actionOk && r.frameOk), `every throw is released from both hands above the head, in the throw's release picture (${thr.length} throws)`);
  ok(over.length===0, `every contact within its tolerance, the earlier classes' unchanged (${over.length} over: ${over.slice(0, 3).map(r => r.cls + ' ' + r.matchId + ' ' + r.t + ' ' + r.dist).join('; ')})`);
  const lib = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets/matchday/isometric/D/blender-24.json'), 'utf8'));
  // (Stage Q, Q-b1, the closeout, 13 December 2026, a justified change: TESTING-BACKLOG.md, section 20. A long throw's run-up is
  // now drawn on the longer strides, as John approved: with the ball in his hands at his waist until it goes up (qcarry,
  // qcarryjog), then above his head (qthrowrun). The six pictures it replaced (throwrun) are in the archive, not the game's
  // sheets. The checks that name throwrun are made, word for word, on the comparison library with the longer strides off; the
  // game's own sheets are checked beside them.)
  const libc = require('./tools/blender-library/compare-index.js')(__dirname, 24);
  ok(libc.poses.throw===3 && libc.poses.throwrun===6 && libc.lock==='58a929fcc820', `the throw (3 pictures) and the run-up (6) are in the Blender library, from the locked figure (${libc.lock})`);
  ok(lib.poses.throw===3 && lib.poses.qthrowrun===12 && !lib.poses.throwrun && lib.lock==='58a929fcc820', `and the game's own sheets hold the throw (3 pictures) and the longer strides' run-up (12), from the locked figure (${lib.lock})`);
  require('./src/matchday/iso-assets.js'); require('./src/matchday/renderers/iso-actors.js'); const ACT = MD.iso.actors, was = MD.isoAssets.library;
  const pose = (pl, L) => { MD.isoAssets.library = () => L; const o = ACT.poseFor(Object.assign({ action: 'none', actionPhase: 0, movement: 'idle', speedMs: 0 }, pl), { dir: 'S', cyc: 0.3, dist: 0 }, 0); MD.isoAssets.library = was; return o.pose; };
  MD.STYLE.qb1Stride = false;
  ok(pose({ action: 'throw', actionPhase: 0.6 }, libc)==='throw' && pose({ action: 'throwrun', actionPhase: 0.3, movement: 'run', speedMs: 4 }, libc)==='throwrun', 'the thrower is drawn throwing, and running up with the ball above his head');   // (the closeout: on the comparison library, the longer strides off)
  delete MD.STYLE.qb1Stride;
  ok(pose({ action: 'throw', actionPhase: 0.6 }, lib)==='throw' && pose({ action: 'throwrun', actionPhase: 0.3, movement: 'run', speedMs: 4 }, lib)==='qcarryjog' && pose({ action: 'throwrun', actionPhase: 0.7, movement: 'run', speedMs: 4 }, lib)==='qthrowrun' && pose({ action: 'throwrun', actionPhase: 0.1, movement: 'walk', speedMs: 1.8 }, lib)==='qcarry', 'and in the game\'s own sheets: throwing; running up with the ball in his hands at his waist while the game draws it there, and above his head once it has gone up');
  ok(pose({ action: 'throw', actionPhase: 0.6 }, null)==='celebrate' && pose({ action: 'throwrun', actionPhase: 0.3, movement: 'run', speedMs: 4 }, null)==='runcheer', 'the painted style raises its arms for both');
  const ui = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  ok(['throw', 'longthrow', 'longclear', 'longchance'].every(k => new RegExp(`\\['${k}', '`).test(ui)), 'Review actions has routine throws and long throws, cleared and making a chance');
}

console.log(`\n${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
