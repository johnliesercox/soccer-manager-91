'use strict';
// Stage Q, Q-d3 (Q23): every contact after a sending-off, in the customer release configuration (substitution rules off), over whole
// careers' weeks: is the man who plays the ball there? Counts matches, sendings-off, and the contacts out of tolerance, by how soon after
// a red card they fall; the audit's own measure and tolerances (tools/ball-audit.js, unchanged). NOT PART OF THE GAME.
//   node tools/qd3-redcards.js <first world> <worlds> <matches a world>       (ALL=1 audits matches without a red card too;
//   "seen" is said of a contact inside the highlights as the game shows them)
const path = require('path'); const BA = require(path.join(__dirname, 'ball-audit.js')); const E = globalThis.Engine, MD = globalThis.Matchday; E.CFG.SUBS.on = false; const A = +process.argv[2] || 1, W = +process.argv[3] || 1, N = +process.argv[4] || 60, ALL = !!process.env.ALL;
let n = 0, reds = 0, redMatches = 0, contacts = 0; const out = [];
for (let seed = A; seed < A + W; seed++){ const st = E.newGame({ seed, managers: ['Probe'], gameId: 'am-' + seed }); let k = 0;
  for (let w = 0; w < 200 && k < N; w++){ const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
    for (const m of ms){ if (k >= N) break; let c; try { c = MD.capture(st, m, st.lastWeekInfo); } catch (e){ continue; } k++; n++; const red = c.official.cards.filter(x => x.card==='red'); if (red.length) redMatches++; reds += red.length; if (!red.length && !ALL) continue;
      const p = MD.withTimeline(c), segs = MD.buildTimeMap(p, {}).segs, so = p.events.filter(e => e.type===MD.EVENT.SENT_OFF).map(e => e.matchSecond);
      for (const r of BA.auditMatch(p)){ contacts++; const lim = BA.CLASSES[r.cls].maxDist; if (r.dist > lim + 0.006){ const after = Math.min(...so.map(s => r.t - s).filter(d => d > -3), Infinity); out.push(`world ${seed} week ${w} ${p.matchId} t=${r.t} ${r.player} ${r.event} ${r.cls} ${r.dist} m${after < 1e9 ? `, ${after.toFixed(1)} s after a sending-off` : ''}${segs.some(g => !g.ff && r.t >= g.a && r.t <= g.b) ? ', seen' : ''}`); } } } } }
console.log(`worlds ${A} to ${A + W - 1}: ${n} matches, ${redMatches} with a sending-off (${reds} cards); ${contacts} contacts audited; out of tolerance ${out.length}`); for (const o of out) console.log('   ' + o);
