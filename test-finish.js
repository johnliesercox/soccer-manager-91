// Milestone 4, stage C2c (John, 6 December 2026, 22:17): finishes and headers.
//
//   node test-finish.js
//
// What it holds:
//   1. Presentation only: with C2c the events are the same events, at the same seconds, by the same men, with the same technique
//      and outcome (only how each shot is struck is added, and the height a diving header or an overhead kick is met at); every
//      goal where it was; with C2c switched off (and its one correction to the play, c2fix), exactly C2b's viewer
//      (tools/reference/c2c-off-fingerprint.json).
//   2. The circumstances make the finish: a diving header is met low within 13 m from a cross or a pass; an overhead kick is a
//      volley within 16 m, the ball coming across him (70 degrees or more) at 1.45 m or more, a bicycle kick from the goal side
//      (115 or more); a flick turns the ball under 25 degrees, a glance under 60; a chip is struck by a man through on goal 11 to
//      20 m out with the keeper come 4 m or more off his line to meet him; a powerful shot is struck from 16 m or more; a bicycle kick only for a recorded volley, a diving
//      header only for a recorded header, a chip, a placed or a powerful shot only for a recorded kick.
//   3. How often, over 1,000 matches (the natural frequencies, without the trigger). With Q-b3 off, as since C2c: diving headers
//      about one match in eight to ten, overhead and bicycle kicks about one in twenty, an overhead goal one in a hundred or
//      rarer; never more than one overhead kick or two spectacular moments in a match. With Q-b3 on, what John approved on 14
//      December 2026: about 8 diving headers and 4 to 5 overhead or bicycle kicks in a season of 34 matches, never more than
//      two overhead kicks or two spectacular moments in a match. Either way: placed finishes most often, powerful next, a
//      chip now and then.
//   4. Into the strike and out of it: the take-off, the contact picture at the contact, the landing and getting up (the diving
//      header and the overhead kick), no sliding while down, his back to the goal for an overhead kick; a scorer who is down
//      celebrates once he is up.
//   5. Contacts (Blender D2, the primary reference, and the painted style where it has pictures), the pictures, the review and
//      the development trigger (a review friendly's own, development builds only).
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
const { matches } = require('./tools/movement-audit.js');
const MD = globalThis.Matchday, EV = MD.EVENT, E = globalThis.Engine;
let passes = 0, fails = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const PX = 105, PY = 68, dm = (a, b) => Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY);
const isShot = e => /^SHOT_(SAVED|WIDE|BLOCKED|POST)$|^GOAL$/.test(e.type);

console.log('1. presentation only');
{ const st = E.newGame({ seed: 1991, userClub: 3 }); const res = E.advanceWeek(st); let same = 0, n = 0, goals = 0, onlyHow = 0;
  const sig = e => [e.type, e.matchSecond, e.provenance, e.playerId||null, e.toPlayerId||null, e.technique||null, e.save||e.miss||e.woodwork||null, e.from? +e.from.x.toFixed(5) : null, e.from? +e.from.y.toFixed(5) : null, e.to? +e.to.x.toFixed(5) : null, e.to? +e.to.y.toFixed(5) : null].join('|');
  // (Stage D, D-a, a justified change: C2c's own changes are compared, so Stage D, built on C2c, is off in both)
  for (const m of res.slice(0, 12)){ n++; MD.STYLE.d = false; const on = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); MD.STYLE.c2c = false; const was = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); MD.STYLE.c2c = true; MD.STYLE.d = true;
    if (on.events.length===was.events.length && on.events.every((e, i) => sig(e)===sig(was.events[i]))) same++;
    if (JSON.stringify(on.events.filter(e => e.type==='GOAL').map(e => [e.matchSecond, e.playerId, e.technique]))===JSON.stringify(was.events.filter(e => e.type==='GOAL').map(e => [e.matchSecond, e.playerId, e.technique]))) goals++;
    // what C2c adds: the finish on a shot; and for a diving header or an overhead kick, the height (the shot's from.z and its delivery's to.z) and a cross driven low
    const changed = on.events.every((e, i) => { const w = was.events[i]; const a = Object.assign({}, e), b = Object.assign({}, w); delete a.finish; delete a.low; if (a.from && b.from){ a.from = Object.assign({}, a.from); b.from = Object.assign({}, b.from); delete a.from.z; delete b.from.z; } if (a.to && b.to){ a.to = Object.assign({}, a.to); b.to = Object.assign({}, b.to); delete a.to.z; delete b.to.z; } return JSON.stringify(a)===JSON.stringify(b); });
    if (changed) onlyHow++; }
  ok(same===n, `every event the same, at the same second, by the same man, with the same technique and outcome (${same} of ${n} matches)`);
  ok(goals===n, `every goal at the same second by the same scorer with the same technique (${goals} of ${n})`);
  ok(onlyHow===n, `nothing else changes but how a shot is struck and the height a diving header or an overhead kick is met at (${onlyHow} of ${n})`);
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/c2c-off-fingerprint.json'), 'utf8'));
  const out = cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/c1-off-fingerprint.js'), __dirname, 'c2coff'], { encoding: 'utf8', maxBuffer: 1 << 24 }).trim().split('\n').pop();
  ok(JSON.stringify(JSON.parse(out))===JSON.stringify(ref), `with C2c switched off (and its correction to clearances) the viewer is exactly C2b's (the closeout, commit 7b9136d), events and pictures, ${ref.length} matches`);
}

console.log('2. the circumstances make the finish (200 matches)');
{ const st = E.newGame({ seed: 2026, userClub: 3 }); let n = 0; const bad = {}, seen = {}; const note = (k, okk) => { seen[k] = (seen[k] || 0) + 1; if (!okk) bad[k] = (bad[k] || 0) + 1; };
  while (n < 200){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; st.clubs[st.userClub].confidence = E.CFG.CONF_START; st.clubs[st.userClub].overdraftWeeks = 0; }
    for (const m of res){ if (n >= 200) break; n++; const p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); const ev = p.events;
      ev.forEach((S, i) => { if (!S.finish) return; const launch = S.matchSecond - (S.duration||0);
        let D = null; for (let j = i - 1; j >= 0; j--){ const e = ev[j]; if (e.matchSecond < launch - 1.5) break; if (e.to && e.matchSecond <= launch + 0.05 && dm(e.to, S.from) < 1.5){ D = e; break; } }
        const dir = MD.attackDir(p, S.teamId, launch), dist = dm(S.from, { x: dir===1? 1 : 0, y: 0.5 });
        const ang = (D && D.from)? (() => { const u = { x: (S.from.x - D.from.x)*PX, y: (S.from.y - D.from.y)*PY }, v = { x: (S.to.x - S.from.x)*PX, y: (S.to.y - S.from.y)*PY }; return Math.acos(Math.max(-1, Math.min(1, (u.x*v.x + u.y*v.y)/(Math.hypot(u.x, u.y)*Math.hypot(v.x, v.y)))))*180/Math.PI; })() : null;
        const zm = (S.from.z||0)*3;
        if (S.finish==='diving') note('diving', S.technique==='header' && D && (D.type===EV.CROSS || D.type===EV.PASS) && dist <= 13.01 && zm >= 0.5 && zm <= 0.76 && Math.abs((D.to.z||0) - S.from.z) < 1e-9);
        else if (S.finish==='overhead' || S.finish==='bicycle') note('overhead', S.technique==='volley' && D && dist <= 16.01 && ang!==null && ang >= 70 && zm >= 1.44 && zm <= 1.76 && (S.finish==='bicycle')===(ang >= 115));
        else if (S.finish==='flick') note('flick', S.technique==='header' && ang!==null && ang < 25);
        else if (S.finish==='glance') note('glance', S.technique==='header' && ang!==null && ang >= 25 && ang < 60);
        else if (S.finish==='header') note('header', S.technique==='header');
        else if (S.finish==='volley') note('volley', S.technique==='volley');
        else if (S.finish==='chip') note('chip', (S.technique==='kick' || S.technique==='first-time') && D && D.type===EV.PASS && dist >= 10.99 && dist <= 20.01 && Math.abs(S.from.y - 0.5)*PY < 12 && (S.type===EV.GOAL || (S.type===EV.SHOT_WIDE && (S.miss==='over' || S.miss==='wide')) || (S.type===EV.SHOT_POST && S.woodwork==='bar')));
        else if (S.finish==='powerful') note('powerful', (S.technique==='kick' || S.technique==='first-time') && dist >= 12);
        else if (S.finish==='placed') note('placed', S.technique==='kick' || S.technique==='first-time');
        else note('unknown ' + S.finish, false); });
      ev.forEach(e => { if (isShot(e) && e.from && !e.fk && !e.setPiece && !e.pen && /^(kick|first-time|volley|header)$/.test(e.technique||'')) note('every shot of open play has a finish', !!e.finish); }); } }
  for (const k of Object.keys(seen)) ok(!bad[k], `${k}: ${seen[k] - (bad[k]||0)} of ${seen[k]} as its circumstances allow`);
  const pres = matches(1991, 40); let chips = 0, chipBad = 0;
  for (const p of pres){ const sc = MD.createScene(p), ks = sc.keyframes;
    ks.forEach((k, i) => { if (k.fin!=='chip') return; chips++; const nk = ks[i + 1], gx = nk.x > 0.5? 1 : 0, d = Math.hypot((gx - k.x)*PX, (0.5 - k.y)*PY);
      const s = sc.getSceneAt(k.t), g = s.players.find(q => q.role==='GK' && q.teamId!==k.team), off = Math.abs(g.x - gx)*PX;
      if (!(d >= 10.9 && d <= 20.1 && off >= 4 && /^(kick|first-time)$/.test(k.technique) && k.apex > 0.8 && (nk.kind==='goal' || nk.out || (nk.post && nk.woodwork==='bar')))) chipBad++; }); }
  ok(chips > 0 && chipBad===0, `a chip only for a man through on goal 11 to 20 m out, the keeper come out 4 m or more to meet him, lifted some three metres, and only one that goes in, over, wide or onto the bar (${chips - chipBad} of ${chips} in 40 matches)`);
}

// (Stage Q, Q-b3. John, 11 December 2026: "I don't want to play an entire season and see only one bicycle kick or three diving
// headers." The frequencies were measured over 448 club seasons and put to him with what each choice would give; on 14
// December he approved "B: about 8 and 4 to 5" in a club's season of about 34 matches, and "Allow a second overhead kick" in a
// match (MATCHDAY-STAGE-Q-B3-MEASURES.md). So this part is asked twice. With Q-b3 off, its development switch, the four checks
// are exactly the ones this suite has made since C2c, on the same thousand matches. With Q-b3 on, the same thousand matches
// are asked for what he approved: a diving header in about one match in four (8 in 34), an overhead or bicycle kick in about
// one in seven or eight (4 to 5 in 34), a goal from one still much rarer than an attempt, never more than two overhead kicks
// and never more than two spectacular moments in a match.)
for (const qb3 of [false, true]){
MD.STYLE.qb3 = qb3? undefined : false;
console.log(`3. how often (1,000 matches, without the trigger), Q-b3 ${qb3? 'on: the frequencies John approved on 14 December 2026' : 'off: as since C2c'}`);
{ const st = E.newGame({ seed: 2026, userClub: 3 }); let n = 0; const c = {}, g = {}; let mostBike = 0, mostSpec = 0, matchesDive = 0, matchesBike = 0, headers = 0;
  while (n < 1000){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; st.clubs[st.userClub].confidence = E.CFG.CONF_START; st.clubs[st.userClub].overdraftWeeks = 0; }
    for (const m of res){ if (n >= 1000) break; n++; const p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); let d = 0, b = 0;
      for (const e of p.events){ if (!e.finish) continue; c[e.finish] = (c[e.finish] || 0) + 1; if (e.type===EV.GOAL) g[e.finish] = (g[e.finish] || 0) + 1; if (e.technique==='header') headers++; if (e.finish==='diving') d++; if (e.finish==='overhead' || e.finish==='bicycle') b++; }
      if (d) matchesDive++; if (b) matchesBike++; mostBike = Math.max(mostBike, b); mostSpec = Math.max(mostSpec, d + b); } }
  const bikes = (c.overhead || 0) + (c.bicycle || 0), bikeGoals = (g.overhead || 0) + (g.bicycle || 0);
  if (!qb3){
  ok(c.diving/n >= 1/14 && c.diving/n <= 1/7, `diving headers ${(c.diving/n).toFixed(3)} a match, one in ${(n/c.diving).toFixed(1)} matches (about one in eight to ten), in ${matchesDive} of ${n} matches`);
  ok(bikes/n >= 1/35 && bikes/n <= 1/12, `overhead and bicycle kicks ${(bikes/n).toFixed(3)} a match, one in ${(n/bikes).toFixed(1)} (about one in twenty; ${c.bicycle||0} of them bicycle kicks), in ${matchesBike} of ${n} matches`);
  ok(bikeGoals/n <= 1/90, `an overhead or bicycle kick goal ${bikeGoals} in ${n} matches (one in a hundred or rarer)`);
  ok(mostBike <= 1 && mostSpec <= 2, `never more than one overhead kick (${mostBike}) or two spectacular moments (${mostSpec}) in a match`);
  } else {
  ok(c.diving/n >= 6.5/34 && c.diving/n <= 9.5/34, `diving headers ${(c.diving/n).toFixed(3)} a match, ${(34*c.diving/n).toFixed(1)} in a season of 34 matches (about 8 approved: 6.5 to 9.5), in ${matchesDive} of ${n} matches`);
  ok(bikes/n >= 3.5/34 && bikes/n <= 5.5/34, `overhead and bicycle kicks ${(bikes/n).toFixed(3)} a match, ${(34*bikes/n).toFixed(1)} in a season of 34 matches (4 to 5 approved: 3.5 to 5.5; ${c.bicycle||0} of them bicycle kicks), in ${matchesBike} of ${n} matches`);
  ok(bikeGoals/n <= 1/30 && bikeGoals <= bikes/4, `an overhead or bicycle kick goal ${bikeGoals} in ${n} matches (${(34*bikeGoals/n).toFixed(1)} in a season; one match in thirty or rarer, and no more than a quarter of the attempts)`);
  ok(mostBike <= 2 && mostSpec <= 2, `never more than two overhead kicks (${mostBike}) or two spectacular moments (${mostSpec}) in a match`);
  ok(matchesDive + matchesBike <= 0.4*n, `and they do not flood: a diving header in ${matchesDive} matches of ${n} and an overhead or bicycle kick in ${matchesBike} (together no more than four matches in ten)`);
  }
  ok(c.placed > c.powerful, `placed finishes ${(c.placed/n).toFixed(1)} a match, more than powerful ones ${(c.powerful/n).toFixed(1)}`);
  const share = ((c.glance || 0) + (c.flick || 0))/headers;
  ok(share >= 0.1 && share <= 0.45, `glancing and flicked headers a share of the headers: ${(100*share).toFixed(0)}% (${c.glance||0} glances, ${c.flick||0} flicks)`);
  if (qb3){   // (the chip's share is not Q-b3's: asked once, of the game as it is)
  let chips = 0, kicks = 0; const pres = matches(2026, 60); for (const p of pres){ const sc = MD.createScene(p); for (const k of sc.keyframes){ if (k.kind==='launch' && k.shot && /^(placed|powerful|chip)$/.test(k.fin||'')){ kicks++; if (k.fin==='chip') chips++; } } }
  ok(chips > 0 && chips/pres.length <= 0.6 && chips/kicks < 0.06, `a chip now and then: ${(chips/pres.length).toFixed(2)} a match (${chips} in ${pres.length}), ${(100*chips/kicks).toFixed(1)}% of the kicks at goal`);
  }
}
}
MD.STYLE.qb3 = undefined;

console.log('4. into the strike and out of it');
{ const prev = MD.DEV_RARE, was = MD.DEV_BUILD; MD.DEV_BUILD = true; const seen = { divehead: 0, bicycle: 0 }, good = { divehead: 0, bicycle: 0 }; let slides = 0, back = 0, backN = 0, celebUp = 0, celebN = 0;
  for (const rare of ['diving', 'bicycle']){ MD.DEV_RARE = rare;
    for (const p of matches(1991, 16)){ const sc = MD.createScene(p);
      for (const k of sc.keyframes){ if (k.kind!=='launch' || !(k.fin==='diving' || k.fin==='bicycle' || k.fin==='overhead')) continue; const act = k.fin==='diving'? 'divehead' : 'bicycle'; seen[act]++;
        const at = dt => sc.getSceneAt(k.t + dt).players.find(q => q.id===k.carrier);
        const before = at(-0.3), contact = at(0), down = at(act==='divehead'? 0.35 : 0.9), up = at(act==='divehead'? 1.2 : 1.8);
        if (before.action===act && contact.action===act && down.action===act && up.action==='getup') good[act]++;
        // no sliding while he is down: once he has landed, still until he is up
        const a = at(act==='divehead'? 0.55 : 1.2), b = at(act==='divehead'? 1.45 : 2.05); if (dm(a, b) > 0.35) slides++;
        if (act==='bicycle'){ backN++; const fa = contact.facingAngle, sx = sc.keyframes[k.idx + 1]; const want = Math.atan2((sx.y - k.y)*PY, (sx.x - k.x)*PX); const dd = Math.abs(((fa - want) % (2*Math.PI) + 3*Math.PI) % (2*Math.PI) - Math.PI); if (dd > Math.PI*0.6) back++; }
        const nk = sc.keyframes[k.idx + 1]; if (nk && nk.kind==='goal'){ celebN++; const downEnd = k.t + (act==='divehead'? 1.5 : 2.1), early = at(nk.t - k.t + 0.3), later = at(downEnd - k.t + 1.0); if (early.action!=='celebrate' && (later.action==='celebrate' || later.speedMs > 1)) celebUp++; } } } }
  MD.DEV_RARE = prev; MD.DEV_BUILD = was;
  ok(seen.divehead > 0 && good.divehead===seen.divehead, `a diving header: the take-off, the contact, down on his chest, then up (${good.divehead} of ${seen.divehead}, with the trigger)`);
  ok(seen.bicycle > 0 && good.bicycle===seen.bicycle, `an overhead kick: the take-off, the contact, down on his back, then up (${good.bicycle} of ${seen.bicycle}, with the trigger)`);
  ok(slides===0, `no sliding along the ground while he is down (${slides})`);
  ok(backN > 0 && back===backN, `an overhead kick is struck with his back to where it goes (${back} of ${backN})`);
  ok(celebN===0 || celebUp===celebN, `a scorer who is down is still getting up when the others would be celebrating; he celebrates once he is up (${celebUp} of ${celebN})`);
}

console.log('5. contacts, the pictures, the review and the trigger');
{ const tmp = path.join(require('os').tmpdir(), 'sm91-fin-' + process.pid + '.json');
  const audit = (style, rare) => { cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/ball-audit.js'), '--matches', '12', '--style', style, '--json', tmp].concat(rare? ['--rare', rare] : []), { encoding: 'utf8', maxBuffer: 1 << 24 }); const r = JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.unlinkSync(tmp); return r; };
  const lim = { kick: 0.6, header: 0.55, volley: 0.6, catch: 0.6, parry: 0.75, block: 0.8, chest: 0.45, thigh: 0.45, deflect: 0.6, throw: 0.5, chip: 0.6, glance: 0.55, divehead: 0.55, bicycle: 0.6 };
  for (const [style, rare] of [['D', null], ['D', 'diving'], ['D', 'bicycle'], ['D', 'chip'], ['painted', null]]){ const j = audit(style, rare);
    const mine = j.rows.filter(r => /^(chip|glance|divehead|bicycle)$/.test(r.cls) || (r.cls==='kick' && r.action==='placed')), over = j.rows.filter(r => r.dist > lim[r.cls]);
    const by = {}; for (const r of mine) by[r.action] = (by[r.action] || 0) + 1;
    ok(j.style===(style==='D'? 'D' : 'painted') && mine.every(r => r.actionOk && r.frameOk) && over.length===0, `${j.styleName}${rare? ', the ' + rare + ' triggered' : ''}: the finishes in their contact pictures ${JSON.stringify(by)}, every contact within its tolerance (${over.length} over${over.length? ': ' + over.slice(0, 3).map(r => r.cls + ' ' + r.matchId + ' ' + r.t + ' ' + r.dist).join('; ') : ''})`); }
  const lib = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets/matchday/isometric/D/blender-24.json'), 'utf8'));
  ok(lib.poses.chip===3 && lib.poses.glance===3 && lib.poses.divehead===3 && lib.poses.bicycle===4 && lib.lock==='58a929fcc820', `the chip (3), the glancing header (3), the diving header (3) and the overhead kick (4) in the Blender library, from the locked figure (${lib.lock})`);
  const ui = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  ok(['firsttime', 'volleyshot', 'placed', 'powerful', 'chip', 'glance', 'flick', 'diving', 'bicycle'].every(k => ui.includes(`['${k}', `)) && /MV_OUT = \[\['any'.*\['goal'.*\['save'.*\['miss'/.test(ui), 'Review actions has every new finish, with a goal, a save or a miss to choose');
  const was = MD.DEV_BUILD, prev = MD.DEV_RARE; MD.DEV_RARE = undefined;
  MD.DEV_BUILD = false; const rel = MD.devRare({ matchId: 's1-w1-3-2-review-mv-4-rare-bicycle' });
  MD.DEV_BUILD = true; const dev = MD.devRare({ matchId: 's1-w1-3-2-review-mv-4-rare-bicycle' }), plain = MD.devRare({ matchId: 's1-w1-3-2-league' });
  MD.DEV_BUILD = was; MD.DEV_RARE = prev;
  ok(rel===null && dev==='bicycle' && plain===null && /reviewBuild\(\)/.test(ui) && /Matchday\.DEV_BUILD = reviewBuild\(\)/.test(ui), 'the trigger works only in a development build and only for a review friendly that asks for it (its own id), never for a real match');
}

console.log(`\n${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
