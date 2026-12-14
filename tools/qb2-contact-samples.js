#!/usr/bin/env node
'use strict';
// Stage Q, Q-b2 (John, 13 December 2026: "Please repeat the existing baseline measurements and include an independent sample, with
// substitution rules enabled and disabled"). Every contact of every match of a sample, by the contact audit's own measure and its
// own tolerances (tools/ball-audit.js, unchanged), listing each one that is outside its distance tolerance and, separately, each
// one that is within it but does not pass the audit for another of its reasons (the action, the picture, the ball's height, or
// the line the ball leaves on, more than 25 degrees from the one recorded). The audit itself looks at eighty matches of one
// world; this looks at any world, with the substitution rules off or on, and with Q-b2 off for comparison.
//
//   node tools/qb2-contact-samples.js <seed> <matches> <rules: 0|1> [--no-qb2] [--no-qb4] [--no-onside] [--audit-sample]
// (Stage Q, Q-b4: --no-qb4 gives the Q-b3 build; --no-onside leaves Q-b4 on but for the timed run of the man a pass is for, V12)
const path = require('path');
const BA = require(path.join(__dirname, 'ball-audit.js')); const E = globalThis.Engine, MD = globalThis.Matchday;
const seed = +process.argv[2] || 1991, N = +process.argv[3] || 40, subs = process.argv[4]==='1'; if (process.argv.includes('--no-qb2')) MD.STYLE.qb2 = false; if (process.argv.includes('--no-qb4')) MD.STYLE.qb4 = false; if (process.argv.includes('--no-onside')) MD.STYLE.qb4Onside = false;
// --audit-sample: the audit's own sample (the matches tools/ball-audit.js looks at for this world), counted the same exact way;
// its table rounds each column to a whole per cent
const OWN = process.argv.includes('--audit-sample');
E.CFG.SUBS.on = subs; let n = 0, contacts = 0; const out = [], other = [], worst = {}, byClass = {};
function* sample(){
  if (OWN){ for (const p of BA.matches(seed, N)) yield p; return; }
  const st = E.newGame({ seed, managers: ['Probe'], gameId: 'am-' + seed });
  for (let w = 0, k = 0; w < 40 && k < N; w++){ const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
    for (const m of ms){ if (k >= N) break; let c; try { c = MD.capture(st, m, st.lastWeekInfo); } catch (e){ continue; } k++; yield MD.withTimeline(c); } }
}
for (const p of sample()){ n++;
    for (const r of BA.auditMatch(p)){ contacts++; const lim = BA.CLASSES[r.cls].maxDist; worst[r.cls] = Math.max(worst[r.cls] || 0, r.dist); const why = [!r.actionOk && 'the action', !r.frameOk && 'the picture', !r.zOk && 'the ball\'s height ' + r.ballZ + ' m', (r.headingErr!==null && r.headingErr > 25) && 'the line it leaves on, ' + r.headingErr + ' degrees off'].filter(Boolean);
      // (the audit prints the distance to the centimetre and the angle to the degree: a contact that fails for no reason that can
      // be read from those is over one of the two by less than that; which one is told by how near its distance is to the limit)
      if (!r.pass && !why.length) why.push(r.dist >= lim - 0.006? 'the distance, over the ' + lim + ' m by under a centimetre' : 'the line it leaves on, just over 25 degrees off');
      if (r.dist > lim + 1e-9 || (!r.pass && /^the distance/.test(why[0]))) out.push(`${p.matchId} t=${r.t} ${r.player} ${r.event} ${r.cls} ${r.dist} m`);
      else if (!r.pass){ byClass[r.cls] = (byClass[r.cls] || 0) + 1; other.push(`${p.matchId} t=${r.t} ${r.player} ${r.event} ${r.cls}: ${why.join(', ')}`); } } }
E.CFG.SUBS.on = false;
console.log(`world ${seed}${OWN? ' (the audit\'s own sample)' : ''}, substitution rules ${subs? 'on' : 'off'}${process.argv.includes('--no-qb2')? ', Q-b2 off (the Q-b1 closing build)' : ''}: ${n} matches, ${contacts} contacts, outside tolerance ${out.length}; the furthest kick ${(worst.kick || 0).toFixed(2)} m; within tolerance but not passing for another reason ${other.length}${other.length? ' (' + Object.keys(byClass).map(k => k + ' ' + byClass[k]).join(', ') + ')' : ''}`);
for (const o of out) console.log('   ' + o);
for (const o of other) console.log('   (other) ' + o);
