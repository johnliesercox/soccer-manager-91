// Milestone 4, stage C2d (John, 7 December 2026, 10:08): goalkeeping, and two more celebrations.
//
//   node test-goalkeeping.js
//
// What it holds:
//   1. Presentation only: with C2d every goal is where it was (second, scorer, technique), every shot is the same shot (type,
//      second, man, keeper, technique, outcome, where it was struck from), each man's shots on target are what they were, and
//      the only changes are how a keeper makes his save or claim (the point he meets it, its height, a punched claim drawn as a
//      punch to the team-mate he would have rolled it to); with C2d switched off, exactly C2c's viewer
//      (tools/reference/c2d-off-fingerprint.json).
//   2. The circumstances make the save: fingertips over the bar only for a parry turned behind that was coming in at 1.5 m or more;
//      round the post only for a parry turned behind; the smother only for a held shot struck with the foot by a man through on
//      goal within 13 m; both fists only for a parry back out at head height straight at him; a punched claim only for a cross he
//      would have caught, into a crowded box, driven, or met off his line, and to a team-mate 9 m or more away; the scramble only
//      for a second save within four seconds of a parry by the same keeper; nothing changed for a penalty or a free kick.
//   3. How often, over 1,000 matches (the natural frequencies, without the trigger): the new saves and claims together about half
//      of one a match, in place of some catches and parries (most saves stay catches and parries); spectacular saves about one
//      match in four to six; never more than two spectacular moments in a match with the C2c finishes counted, never more than one
//      overhead kick; the C2c finishes exactly as they were.
//   4. Into the save and out of it: the contact picture at the contact for the punch, the fingertips and the smother; out to the
//      forward for the smother, and holding it; up again after the fingertips; the scramble between two saves.
//   5. Contacts (Blender D2, the primary reference, and the painted style), with the trigger.
//   6. The celebrations: chosen by the goal (a consolation subdued, a late equaliser or winner mostly the knee slide, high fives
//      among the routine ones); the knee slide on the ground, slowing all the way, to the spot near the supporters; the high fives
//      palm to palm, both men still.
//   7. The pictures (checkpoint 10, the locked model), Review actions and the development trigger.
'use strict';
const path = require('path'), fs = require('fs');
const A = require('./tools/ball-audit.js');
const MD = globalThis.Matchday, EV = MD.EVENT, E = globalThis.Engine;
let passes = 0, fails = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const PX = 105, PY = 68;
const timelines = (n, seed, opts) => { const st = E.newGame({ seed, userClub: 3 }); const out = []; while (out.length < n){ const res = E.advanceWeek(st);
  if (st.gameOver){ st.gameOver = null; st.sackOffer = null; st.clubs[st.userClub].confidence = E.CFG.CONF_START; st.clubs[st.userClub].overdraftWeeks = 0; }
  for (const m of res){ if (out.length >= n) break; const cap = MD.capture(st, m, st.lastWeekInfo); out.push(opts && opts.both? { on: (MD.STYLE.d = false, MD.withTimeline(cap)), off: (MD.STYLE.c2d = false, MD.withTimeline(cap)) } : MD.withTimeline(cap)); if (opts && opts.both){ MD.STYLE.c2d = true; MD.STYLE.d = true; } } }   // (Stage D, D-a, a justified change: C2d's own changes are compared, so Stage D, built on C2d, is off in both)
  return out; };

console.log('1. presentation only');
{ let goals = 0, shots = 0, onTarget = 0, n = 0, onlyHow = 0;
  const shotSig = e => [e.type, e.matchSecond, e.playerId||null, e.keeperId||null, e.technique||null, e.save||e.miss||e.woodwork||null, +e.from.x.toFixed(5), +e.from.y.toFixed(5)].join('|');
  for (const { on, off } of timelines(40, 1991, { both: true })){ n++;
    const g = x => JSON.stringify(x.events.filter(e => e.type===EV.GOAL).map(e => [e.matchSecond, e.playerId, e.technique]));
    if (g(on)===g(off)) goals++;
    const s = x => x.events.filter(e => /^SHOT_|^GOAL$/.test(e.type) && e.from).map(shotSig).join(';'); if (s(on)===s(off)) shots++;
    const t = x => { const c = {}; for (const e of x.events) if (e.type===EV.SHOT_SAVED || e.type===EV.GOAL) c[e.playerId] = (c[e.playerId]||0) + 1; return JSON.stringify(Object.keys(c).sort().map(k => [k, c[k]])); }; if (t(on)===t(off)) onTarget++;
    // everything else is the same event, but for the keeper's own: his save point and height, a smother's flight, a punched claim
    const strip = e => { const a = Object.assign({}, e); for (const k of ['gk', 'full', 'scramble', 'spectacular', 'tip', 'punch', 'catch', 'to', 'from', 'duration', 'text', 'say', 'type', 'technique', 'matchSecond']) delete a[k]; return JSON.stringify(a); };
    const same = on.events.length===off.events.length && on.events.every(e => { const w = off.events.find(x => x.id===e.id); if (!w) return false; if (strip(e)!==strip(w)) return false;
      if (e.type===w.type && e.matchSecond===w.matchSecond && JSON.stringify(e.from)===JSON.stringify(w.from) && JSON.stringify(e.to)===JSON.stringify(w.to)) return true;
      return !!(e.gk || e.punch || w.catch || e.tip || (e.type===EV.CLEARANCE && w.type===EV.PASS && e.technique==='punch') || (e.type===EV.DEFLECTION && e.matchSecond===w.matchSecond && JSON.stringify(e.to)===JSON.stringify(w.to))); });   // (a ball coming off his hands or fists leaves from where he met it)
    if (same) onlyHow++; }
  ok(goals===n, `every goal where it was (second, scorer, technique) in ${goals} of ${n} matches`);
  ok(shots===n, `every shot the same shot (type, second, man, keeper, technique, outcome, from) in ${shots} of ${n}`);
  ok(onTarget===n, `each man's shots on target and goals as they were in ${onTarget} of ${n}`);
  ok(onlyHow===n, `nothing else changes but how the keeper makes his save or claim, in ${onlyHow} of ${n}`);
  const fp = require('child_process').execFileSync('node', [path.join(__dirname, 'tools/c1-off-fingerprint.js'), __dirname, 'c2doff'], { encoding: 'utf8' });
  ok(fp.trim()===fs.readFileSync(path.join(__dirname, 'tools/reference/c2d-off-fingerprint.json'), 'utf8').trim(), 'with C2d switched off the viewer is exactly C2c\'s (the closeout, ad7a206)');
}

console.log('2. the circumstances make the save, and 3. how often (1,000 matches, without the trigger)');
{ const N = 1000; const K = {}, perMatch = { routine: [], spect: [], all: [], bikes: [] }; let bad = [], setPiece = 0, saves = 0, plain = 0, claims = 0;
  const pres = timelines(N, 2026);
  for (const p of pres){ let r = 0, s = 0, b = 0;
    const ev = p.events;
    for (let i = 0; i < ev.length; i++){ const e = ev[i];
      if (e.type===EV.SHOT_SAVED){ saves++; if (!e.gk) plain++;
        if (e.gk && e.setPiece) setPiece++;
        if (e.gk){ K[e.gk] = (K[e.gk]||0) + 1; r++;
          const N2 = ev.slice(i + 1, i + 5).find(x => x.type===EV.DEFLECTION && x.from && Math.hypot((x.from.x - e.to.x)*PX, (x.from.y - e.to.y)*PY) < 1);
          const behind = !!(N2 && N2.to && (N2.to.x < 0.012 || N2.to.x > 0.988));
          const dist = Math.hypot(((e.to.x > 0.5? 1 : 0) - e.from.x)*PX, (0.5 - e.from.y)*PY);
          if (e.gk==='tipover' && !(e.save==='parry' && behind && N2.tip==='over')) bad.push(e.gk);
          if (e.gk==='tippost' && !(e.save==='parry' && behind && N2.tip==='post')) bad.push(e.gk);
          if (e.gk==='smother' && !(e.save==='catch' && (e.technique==='kick' || e.technique==='first-time') && dist <= 13.01)) bad.push(e.gk);
          if (e.gk==='fist' && !(e.save==='parry' && !behind && Math.abs(e.to.y - 0.5)*PY <= 1.31)) bad.push(e.gk); }
        if (e.scramble){ K.scramble = (K.scramble||0) + 1; const prev = ev.slice(0, i).reverse().find(x => x.type===EV.SHOT_SAVED && x.keeperId===e.keeperId && x.matchSecond >= e.matchSecond - 4 && x.save==='parry'); if (!prev) bad.push('scramble'); }
        if (e.spectacular) s++; }
      if (e.type===EV.CROSS && e.catch) claims++;
      if (e.type===EV.CROSS && e.punch){ const R = ev.slice(i + 1, i + 4).find(x => x.type===EV.CLEARANCE && x.technique==='punch' && x.playerId===e.toPlayerId); K.punch = (K.punch||0) + 1; r++;
        if (!R || Math.hypot((R.to.x - R.from.x)*PX, (R.to.y - R.from.y)*PY) < 9 || Math.abs(R.matchSecond - R.duration - e.matchSecond) > 0.05) bad.push('punch'); }
      if ((e.type===EV.SHOT_SAVED || e.type===EV.SHOT_WIDE || e.type===EV.SHOT_POST || e.type===EV.GOAL) && (e.finish==='bicycle' || e.finish==='overhead')) b++; }
    perMatch.routine.push(r - (K.scramble? 0 : 0)); perMatch.spect.push(s); perMatch.all.push(ev.spectacular||0); perMatch.bikes.push(b); }
  ok(bad.length===0, `every keeper action fits its circumstances (${bad.length} that do not${bad.length? ': ' + bad.slice(0, 6).join(', ') : ''})`);
  ok(setPiece===0, 'nothing changed for a penalty or a free kick');
  const pm = a => a.reduce((x, y) => x + y, 0)/a.length, w = a => a.filter(v => v > 0).length;
  const f = k => (K[k]||0)/N; console.log(`     a match: ${['punch', 'tippost', 'tipover', 'smother', 'fist', 'scramble'].map(k => k + ' ' + f(k).toFixed(3)).join(', ')}`);
  const routine = pm(perMatch.routine);
  ok(routine >= 0.35 && routine <= 2, `the new saves and claims together ${routine.toFixed(2)} a match (about half of one, in place of some catches and parries)`);
  ok(plain/saves >= 0.75, `most saves stay catches and parries: ${(100*plain/saves).toFixed(0)}% of ${saves}`);
  ok(f('tippost') > f('tipover') && f('punch') > f('fist') && f('tipover') > 0 && f('smother') > 0 && f('scramble') > 0, 'each kind seen; round the post more often than over the bar, punched crosses more often than punched shots');
  const sp = pm(perMatch.spect), spw = w(perMatch.spect)/N;
  ok(sp >= 0.12 && sp <= 0.35 && spw >= 1/7 && spw <= 1/3, `spectacular saves ${sp.toFixed(3)} a match, in ${(100*spw).toFixed(0)}% of matches (about one in ${(1/spw).toFixed(1)})`);
  // (Stage Q, Q-b3. John, 14 December 2026, asked what should happen to the two limits once their effect had been measured:
  // "Allow a second overhead kick" in a match; the limit of two spectacular moments stays. So with Q-b3 on, as the game is, two
  // overhead kicks may be seen in a match; with it off the check is the one made since C2d, and test-finish.js still makes it
  // on its own thousand matches.)
  const BIKES = (MD.stageQb3On && MD.stageQb3On())? 2 : 1;
  ok(Math.max(...perMatch.all) <= 2 && Math.max(...perMatch.bikes) <= BIKES, `never more than two spectacular moments in a match with the finishes counted (most ${Math.max(...perMatch.all)}), never more than ${BIKES===2? 'two overhead kicks' : 'one overhead kick'} (most ${Math.max(...perMatch.bikes)})`);
  // the C2c finishes exactly as they were: the keepers come after them and take only what room is left
  let sameFin = 0; for (const { on, off } of timelines(30, 77, { both: true })){ const fs2 = x => JSON.stringify(x.events.filter(e => e.finish).map(e => [e.id, e.finish])); if (fs2(on)===fs2(off)) sameFin++; }
  ok(sameFin===30, `the finishes exactly as at C2c in ${sameFin} of 30 matches`);
}

console.log('4. into the save and out of it, and 5. contacts (with the trigger)');
{ const LIB = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets/matchday/isometric/D/blender-24.json'), 'utf8'));
  ok(['punch', 'tip', 'smother', 'scramble', 'highfive'].every(k => LIB.poses[k]) && LIB.lock==='58a929fcc820', 'the Blender library holds the punch, the fingertips, the smother, the scramble and the high five (checkpoint 10, the locked model ' + LIB.lock + ')');
  const seen = {}; const fit = {};
  MD.DEV_BUILD = true;
  for (const rare of ['tipover', 'smother', 'punch', 'scramble']){
    MD.DEV_RARE = rare;
    // (Stage D, D-b, a justified change: D-b's moments change which shots these fourteen matches hold, and none of them is a held shot struck
    // by a man through on goal, the one a smother can be; the smother is looked for over sixty, as the scramble is over thirty)
    for (const p of A.matches(1991, rare==='smother'? 60 : rare==='scramble'? 30 : 14)){ const sc = MD.createScene(p);
      for (let i = 0; i < sc.keyframes.length; i++){ const k = sc.keyframes[i];
        const kind = (k.kind==='arrive' && k.save && k.gk) || (k.kind==='launch' && k.technique==='punch' && 'punch') || (k.kind==='arrive' && k.save && k.scramble && 'scramble'); if (!kind || !k.carrier) continue;
        const s = sc.getSceneAt(k.t), pl = s.players.find(q => q.id===k.carrier); if (!pl) continue; const pf = A.poseFor(pl);
        (seen[kind] = seen[kind] || []).push({ action: pl.action, pose: pf.pose, frame: pf.frame });
        if (kind==='smother'){ const gx = k.x > 0.5? 1 : 0; (fit.smotherOut = fit.smotherOut || []).push(Math.abs(pl.x - gx)*PX); const later = sc.getSceneAt(k.t + 2.5).ball; (fit.held = fit.held || []).push(later.carrier===k.carrier || later.state==='controlled'); }
        if (kind==='tipover'){ const up = sc.getSceneAt(k.t + 1.0).players.find(q => q.id===k.carrier); (fit.tipUp = fit.tipUp || []).push(up && (up.action==='getup' || up.action==='tip')); const b = sc.getSceneAt(k.t + 0.25).ball; (fit.over = fit.over || []).push((b.z||0)*3 > 2.44); }
        if (kind==='scramble'){ const pk = sc.keyframes.slice(0, i).reverse().find(x => x.kind==='arrive' && x.save && x.carrier===k.carrier); if (pk && pk.gk!=='fist'){ /* (after a punch he is still on his feet: nothing to scramble up from) */ let sawScr = false; for (let t = pk.t + 0.9; t < k.t - 0.5; t += 0.1){ const q = sc.getSceneAt(t).players.find(x => x.id===k.carrier); if (q && q.action==='scramble') sawScr = true; } (fit.scr = fit.scr || []).push(sawScr); } }
      } } }
  MD.DEV_RARE = null; MD.DEV_BUILD = false;
  const want = { tipover: ['tip', 'tip', 1], smother: ['smother', 'smother', 1], punch: ['punch', 'punch', 1], fist: ['punch', 'punch', 1] };
  for (const k of ['tipover', 'smother', 'punch']){ const l = seen[k] || []; const w2 = want[k]; ok(l.length > 0 && l.every(x => x.action===w2[0] && x.pose===w2[1] && x.frame===w2[2]), `${k}: ${l.length} with the trigger, each in its contact picture at the contact (${w2[1]}/${w2[2]})`); }
  ok((fit.smotherOut||[]).length && fit.smotherOut.every(d => d >= 3) && fit.held.every(Boolean), `the smother: out to the forward (${(fit.smotherOut||[]).map(d => d.toFixed(1)).join(', ')} m off his line) and the ball his`);
  ok((fit.tipUp||[]).length && fit.tipUp.every(Boolean) && fit.over.every(Boolean), 'the fingertips: the ball rises over the bar as it leaves his hand, and he comes down and gets up');
  ok((fit.scr||[]).length && fit.scr.every(Boolean), `the second save: he scrambles up and across between the two (${(fit.scr||[]).length} with the trigger)`);
  // contacts, both styles, with the trigger (the classes and their tolerances in tools/ball-audit.js)
  for (const style of ['D', 'painted']){
    const out = require('child_process').execFileSync('node', [path.join(__dirname, 'tools/ball-audit.js'), '--matches', '14', '--seed', '1991', '--rare', 'tipover', '--style', style, '--json', '/tmp/c2d-gk-' + style + '.json'], { encoding: 'utf8', maxBuffer: 1 << 26 });
    const j = JSON.parse(fs.readFileSync('/tmp/c2d-gk-' + style + '.json', 'utf8'));
    const cls = ['punch', 'tip', 'catch', 'parry'].filter(c => j.summary[c]);
    ok(cls.every(c => j.summary[c].pass===j.summary[c].n), `contacts, ${j.styleName}: ${cls.map(c => `${c} ${j.summary[c].pass}/${j.summary[c].n} (worst ${j.summary[c].max} m, limit ${j.summary[c].maxDist} m)`).join(', ')}`);
  }
}

console.log('6. the celebrations');
{ const styles = {}; const slides = [], fives = []; let cons = 0, consOk = 0, late = 0, lateSlide = 0;
  for (const p of A.matches(1991, 40)){ const sc = MD.createScene(p);
    for (const w of sc.windows.filter(x => x.kind==='celebration')){ styles[w.style] = (styles[w.style]||0) + 1;
      if (w.big===2){ late++; if (w.style===2 || w.style===1 || w.style===3) lateSlide++; }
      if (w.style===5) cons++;
      if (w.style===2 && w.focusId){ const tg = w.targets[w.focusId]; let on = false, v0 = null, last = null, lifted = 0, rising = 0, endLeft = null;
        for (let t = w.from; t < Math.min(w.to, w.from + 6); t += 0.1){ const q = sc.getSceneAt(t).players.find(x => x.id===w.focusId); const pf = A.poseFor(q);
          if (pf.pose.startsWith('kneeslide') && pf.frame===0){ on = true; if (v0===null) v0 = q.speedMs; if (last!==null && q.speedMs > last + 0.3) rising++; last = q.speedMs; lifted = Math.max(lifted, pf.lift||0); }
          if (on && pf.pose==='kneeslide' && pf.frame===1 && endLeft===null) endLeft = Math.hypot((tg.x - q.x)*PX, (tg.y - q.y)*PY); }
        slides.push({ on, v0, rising, lifted, endLeft, nearCrowd: Math.min(tg.y, 1 - tg.y)*PY }); }
      if (w.hf && w.hf.at) for (const h of w.hf.at){ const s = sc.getSceneAt(h.t); const a = s.players.find(x => x.id===w.hf.a), b = s.players.find(x => x.id===h.id); const pa = A.poseFor(a), pb = A.poseFor(b);
        const ka = A.skeletonInWorld(a, pa.pose, pa.frame, pa.lift), kb = A.skeletonInWorld(b, pb.pose, pb.frame, pb.lift);
        fives.push({ hands: Math.hypot(ka.handR.X - kb.handR.X, ka.handR.Y - kb.handR.Y, ka.handR.Z - kb.handR.Z), still: (a.speedMs||0) < 0.6 && (b.speedMs||0) < 0.6, poses: pa.pose + '/' + pa.frame + ' ' + pb.pose + '/' + pb.frame }); } } }
  console.log('     styles: ' + JSON.stringify(styles));
  ok((styles[4]||0) > 0 && (styles[2]||0) > 0, 'high fives and the knee slide both among the celebrations');
  ok(late===0 || lateSlide===late, `a late equaliser or winner: the knee slide, the run to the crowd or the team-mates piling in (${lateSlide} of ${late})`);
  const sl = slides.filter(x => x.on);
  ok(sl.length > 0 && sl.every(x => x.lifted===0 && x.rising===0 && x.endLeft!==null && x.endLeft < 1.6 && x.nearCrowd <= 8), `the knee slide: ${sl.length}, on the ground (no lift), slowing all the way, to its spot (within 1.6 m) some seven metres from the touchline`);
  ok(fives.length > 0 && fives.every(x => x.hands < 0.35 && x.still), `the high fives: ${fives.length}, palm to palm (hands ${fives.length? Math.max(...fives.map(x => x.hands)).toFixed(2) : '-'} m apart at most), both men still`);
}

console.log('7. Review actions and the trigger');
{ const ui = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  ok(['punch', 'tipover', 'tippost', 'smother', 'fist', 'scramble', 'spectsave', 'kneeslide', 'highfive'].every(k => ui.includes(`['${k}', `)), 'Review actions lists the new saves and claims and both celebrations');
  ok(/const MV_RARE = \{[^}]*tipover: 'tipover'[^}]*smother: 'smother'[^}]*scramble: 'scramble'/.test(ui), 'the rare-incident trigger for the spectacular saves');
  MD.DEV_BUILD = false; MD.DEV_RARE = 'tipover'; ok(MD.devRare({ matchId: 'x-rare-tipover' })===null, 'the trigger does nothing outside a development build');
  MD.DEV_BUILD = true; ok(MD.devRare({ matchId: 's1-w1-1-2-league' })==='tipover' && (MD.DEV_RARE = null, MD.devRare({ matchId: 'review-mv-3-rare-smother' }))==='smother' && MD.devRare({ matchId: 's1-w1-1-2-league' })===null, 'in one it is set by the review friendly\'s own id (a real match has none)');
  MD.DEV_BUILD = false; MD.DEV_RARE = null;
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails? 1 : 0);
