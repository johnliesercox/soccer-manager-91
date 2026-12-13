'use strict';
// Stage Q, Q-b2 (John, 13 December 2026, 15:32; MATCHDAY-STAGE-Q-B2-BRIEF.md, section 9): the corrections that have no suite of
// their own. (Q1, the goal line, is test-goal-line.js; Q2, corners, is test-corners.js.)
//
//   node test-qb2-corrections.js
//
// Q18 "Please correct the discontinuity following a penalty appeal being turned down, together with the other identified contact
//      exception. I'm happy with the proposed target of no kicks outside the existing contact tolerances in the audit. Please
//      retain those tolerances unchanged."
// Q19 "Please revise the offside restart so that the ball is placed and the free kick taken naturally."
// V10 "Please ensure the flag, referee's decision, NO GOAL message and commentary appear in the appropriate sequence. The viewer
//      should never be left wondering why an apparent goal hasn't counted."
//
// This suite holds that:
//   Q18 1. over a sample of drawn matches (substitution rules off and on) no kick is outside its contact tolerance, nor any header,
//          volley, block, catch, parry or other contact: the ball-contact audit's own measure (tools/ball-audit.js) and its own
//          tolerances, unchanged;
//       2. after a penalty appeal is turned down play goes on from where the challenge left the ball: every contact in the six
//          seconds after it is within tolerance (it was there that the audit's worst kick, 4.46 m from the ball, was drawn);
//   Q19 3. at an offside the ball is knocked back to where the free kick is taken and lies there, nobody's; the man who takes it
//          comes to it at a walk or a jog, as the time allows, puts it down and plays it: he is seen to place it, he plays it
//          within two and a half seconds of placing it, and he does not stand over it waiting: under two seconds standing by it
//          on average, the placing apart; more than three seconds for no more than one in ten; four for nobody (with Q-b2 off he
//          does: the ball is passed to his feet and he stands over it four seconds on average, more than three every time);
//   V10 4. a goal disallowed for offside is told in order: the linesman's flag as it goes up (a line, and a note over the picture),
//          before the ball is in the net; the referee's decision and the NO GOAL line after it, which says why; never a goal;
//          and the players react only after the whistle.
const path = require('path'), ROOT = __dirname;
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, PX = 105, PY = 68, BA = require(path.join(ROOT, 'tools/ball-audit.js'));
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else fails++; console.log((c? 'ok   ' : 'FAIL ') + m); };
const dist = (a, b) => Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY);
function worlds(list, each, want){ const out = [];
  for (const [subs, seed, n] of list){ E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'qc-' + seed }); let k = 0;
    for (let w = 0; w < 40 && k < n; w++){ const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of ms){ if (k >= n) break; let c; try { c = MD.capture(st, m, st.lastWeekInfo); } catch (e){ continue; } const r = each(c); if (r){ out.push(r); k++; } if (want && out.length >= want) break; } if (want && out.length >= want) break; } }
  E.CFG.SUBS.on = false; return out; }

// ---------- Q18 ----------
console.log('Q18. contacts');
const pres = worlds([[false, 7171, 16], [true, 7172, 8]], c => MD.withTimeline(c));
{ let n = 0, out = 0, kicks = 0, kickOut = 0; const worst = {}, ex = [];
  for (const p of pres){ for (const r of BA.auditMatch(p)){ n++; const lim = BA.CLASSES[r.cls].maxDist; worst[r.cls] = Math.max(worst[r.cls] || 0, r.dist); if (r.cls==='kick') kicks++;
      if (r.dist > lim + 1e-9){ out++; if (r.cls==='kick') kickOut++; if (ex.length < 5) ex.push(`${p.matchId} t=${r.t} ${r.player} ${r.event} ${r.cls} ${r.dist} m`); } } }
  ok(kicks > 15000 && kickOut===0, `1. no kick is outside its contact tolerance (${kicks} kicks in ${pres.length} matches, rules off and on; the furthest ${worst.kick.toFixed(2)} m, the tolerance ${BA.CLASSES.kick.maxDist} m as it always was)`);
  ok(out===0, `   nor any other contact (${n} contacts: ${Object.entries(worst).filter(([k]) => k!=='kick').map(([k, v]) => k + ' ' + v.toFixed(2) + ' of ' + BA.CLASSES[k].maxDist).join(', ')})${ex.length? ': ' + ex.join('; ') : ''}`);
}
{ // penalty appeals turned down: found in a larger run of matches (the timeline only), then drawn and measured
  const withAppeal = worlds([[false, 7173, 400]], c => { const p = MD.withTimeline(c); return p.events.some(e => e.type===EV.APPEAL && !e.consulted)? p : null; }, 8);
  let appeals = 0, n = 0, out = 0, worst = 0; const ex = [];
  for (const p of withAppeal){ const rows = BA.auditMatch(p); for (const a of p.events.filter(e => e.type===EV.APPEAL && !e.consulted)){ appeals++; const t0 = a.fallAt!==undefined? a.fallAt : a.matchSecond;
      for (const r of rows){ if (r.t < t0 - 0.5 || r.t > t0 + 6) continue; n++; worst = Math.max(worst, r.dist); if (r.dist > BA.CLASSES[r.cls].maxDist + 1e-9){ out++; if (ex.length < 3) ex.push(`${p.matchId} t=${r.t} ${r.player} ${r.event} ${r.dist} m`); } } } }
  ok(appeals >= 5 && n >= appeals && out===0, `2. after a penalty appeal is turned down every contact in the next six seconds is within tolerance (${appeals} appeals, ${n} contacts, the furthest ${worst.toFixed(2)} m)${ex.length? ': ' + ex.join('; ') : ''}`);
}

// ---------- Q19 ----------
console.log('Q19. the free kick after an offside');
function restarts(list){ const R = { n: 0, long: 0, noPlace: 0, late: 0, worstLate: 0, waits: 0, worstWait: 0, atFeet: 0, notAtSpot: 0, far: 0, worstFar: 0, waitSum: 0 };
  for (const p of list){ const sc = MD.createScene(p);
    for (const e of p.events){ if (e.type!==EV.OFFSIDE || !e.takerId || e.restartAt===undefined || !e.spot || !e.recv) continue;
      const kick = p.events.find(x => x.playerId===e.takerId && x.from && x.duration && x.matchSecond - x.duration >= e.restartAt - 0.05 && x.matchSecond - x.duration <= e.restartAt + 3); if (!kick) continue;
      const kt = kick.matchSecond - kick.duration; R.n++;
      let placed = null, lastPlace = null, wait = 0, feet = 0, off = 0; const back = e.whistleAt + 1.4 + Math.max(0.9, Math.min(2.0, dist(e.spot, e.recv)/9)) + 0.25;
      for (let t = e.whistleAt + 0.3; t < kt - 0.02; t += 0.1){ const s = sc.getSceneAt(t), q = s.players.find(x => x.id===e.takerId), d = q? dist(q, s.ball) : 99;
        if (q && q.action==='place'){ if (placed===null) placed = t; lastPlace = t; }
        else if (q && d < 1.5 && t > back && Math.hypot((q.vx || 0)*PX, (q.vy || 0)*PY) < 0.5){ wait += 0.1; }   // by the ball, standing, and not putting it down: standing over it
        if (t > back && s.ball.carrierId===e.takerId && placed===null && d < 1.5) feet += 0.1;   // the ball at his feet before he has placed it
        if (t > back + 0.3 && dist(s.ball, e.spot) > 0.8) off++; }
      if (placed===null) R.noPlace++;
      const gap = lastPlace===null? 99 : kt - lastPlace; if (gap > 2.5){ R.late++; } if (lastPlace!==null) R.worstLate = Math.max(R.worstLate, gap);
      R.waitSum += wait; R.worstWait = Math.max(R.worstWait, wait); if (wait > 3.0) R.waits++; if (wait > 4.0) R.long++; if (feet > 1.0) R.atFeet++; if (off > 2) R.notAtSpot++;
      const sk = sc.getSceneAt(kt), qk = sk.players.find(x => x.id===e.takerId), dk = qk? dist(qk, sk.ball) : 99; R.worstFar = Math.max(R.worstFar, dk); if (dk > 1.0) R.far++; } }
  return R; }
{ const list = pres.slice(0, 14), R = restarts(list);
  ok(R.n >= 30 && R.notAtSpot===0 && R.atFeet===0, `3. at an offside the ball is knocked back to where the free kick is taken and lies there, nobody's (${R.n} offsides in ${list.length} matches: away from the spot ${R.notAtSpot}, at the taker's feet before he places it ${R.atFeet})`);
  ok(R.noPlace===0 && R.late===0 && R.far===0, `   the man who takes it puts it down and plays it within two and a half seconds (not seen to place it ${R.noPlace}, later than that ${R.late}, the longest ${R.worstLate.toFixed(1)} s; at the kick he is at the ball, the furthest ${R.worstFar.toFixed(2)} m)`);
  // (the time from the whistle to the free kick is the match's own, six to seven and a half seconds; a man who was standing where
  // the offence was has nowhere to walk from, and waits there. He is the one in ten or so this allows; nobody waits four seconds)
  ok(R.waitSum/R.n < 2.0 && R.waits <= R.n*0.1 && R.long===0, `   and he does not stand over it waiting: ${(R.waitSum/R.n).toFixed(1)} s standing by the ball on average before he plays it, the placing apart (more than three seconds: ${R.waits} of ${R.n}; the most ${R.worstWait.toFixed(1)} s, and nobody four)`);
  MD.STYLE.qb2 = false; const off = restarts(caps3(list)); delete MD.STYLE.qb2;
  ok(off.n >= 30 && off.noPlace===off.n && off.waits > off.n*0.3, `   with Q-b2 off the Q-b1 picture is there: nobody places it (${off.noPlace} of ${off.n}), and he stands over it more than three seconds in ${off.waits} of them (${(off.waitSum/off.n).toFixed(1)} s on average)`);
}
function caps3(list){ return list.map(p => { const c = {}; for (const k of Object.keys(p)) if (k!=='events') c[k] = p[k]; return MD.withTimeline(JSON.parse(JSON.stringify(c))); }); }

// ---------- V10 ----------
console.log('V10. a goal disallowed for offside');
{ const found = worlds([[false, 7174, 500], [true, 7175, 200]], c => { const p = MD.withTimeline(c); return p.events.some(e => e.type===EV.NO_GOAL && e.reason!=='foul' && e.intoNet)? p : null; }, 14);
  let n = 0, flagLine = 0, order = 0, why = 0, asGoal = 0, early = 0, noBadge = 0, shown = 0, flagged = 0; const ex = [];
  for (const p of found){ const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS), lines = MD.linesOf(p, map); let sc = null;
    for (const e of p.events.filter(x => x.type===EV.NO_GOAL && x.reason!=='foul' && x.intoNet)){ n++;
      const off = lines.find(l => l.eventId===e.id && l.official), fl = lines.find(l => l.eventId===e.id && l.flag);
      if (map.segs.some(s => !s.ff && e.intoNet >= s.a && (e.decideAt || e.whistleAt) + 2 <= s.b)) shown++;
      if (e.flagAt!==null && e.flagAt!==undefined && e.flagAt < e.intoNet){ flagged++;
        if (!fl || Math.abs(fl.t - e.flagAt) > 0.01) flagLine++; else if (fl.badge!=='flag') noBadge++;
        if (!(fl && off && fl.t < e.intoNet && e.intoNet <= off.t + 1e-6 && off.t >= e.whistleAt - 1e-6)){ order++; if (ex.length < 3) ex.push(`${p.matchId} flag ${fl && fl.t} in ${e.intoNet} whistle ${e.whistleAt} line ${off && off.t}`); } }
      if (!off || !/no goal/i.test(off.text) || !/offside/i.test(off.text)) why++;
      if (p.events.some(g => g.type===EV.GOAL && Math.abs(g.matchSecond - e.intoNet) < 3) || lines.some(l => l.t >= e.intoNet - 1 && l.t <= (off? off.t : e.intoNet) && /scores for|GOAL!/.test(l.text))) asGoal++;
      if (n <= 8){ sc = sc || MD.createScene(p); const w = sc.windows.find(x => x.incId===e.id && x.phase==='protest'); if (!w || w.from < (e.decideAt || e.whistleAt) - 1e-6) early++; } } }
  ok(n >= 10 && shown===n, `4. every goal disallowed for offside is shown, from the ball going in to the decision and after (${shown} of ${n})`);
  ok(flagged >= 5 && flagLine===0 && noBadge===0 && order===0, `   told in order: the linesman's flag as it goes up, with a note over the picture, before the ball is in the net; the referee's decision and its line after (${flagged} with the flag up first; no flag line ${flagLine}, no note ${noBadge}, out of order ${order})${ex.length? ': ' + ex.join('; ') : ''}`);
  ok(why===0 && asGoal===0, `   the NO GOAL line says why (${why} that do not), and it is never told as a goal (${asGoal})`);
  ok(early===0, `   and the players react only after the whistle (${early} before it)`);
}
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
