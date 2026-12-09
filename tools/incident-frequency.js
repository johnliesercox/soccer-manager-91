#!/usr/bin/env node
// Stage D, D-a (John, 9 December 2026, 14:43: "measure natural frequencies on the agreed independent samples, separating incidents
// recorded from incidents shown in highlights"). For each sample (a game from its own seed, a season of matches, rules off), the
// officials' record per match (offsides, goals disallowed, the foul on the goalkeeper's share, the trap's share), and how many of
// them a viewer sees in the highlights (inside a highlight window of the match's time map, at the moment the referee blows), and
// what the incidents add to the time it takes to watch a match: each match's time map built with Stage D on and off.
//   node tools/incident-frequency.js [--weeks 42] [--seeds 1991,1992,1993] [--subs] [--json out.json]
'use strict';
const path = require('path'), fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..'); const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT;
const WEEKS = +arg('weeks', 42), SEEDS = arg('seeds', '1991,1992,1993').split(',').map(Number), SUBS = process.argv.includes('--subs');
const inWin = (segs, t) => segs.some(s => t >= s.a && t <= s.b && !s.ff);   // a highlight window (the rest is fast-forwarded)
const out = [];
for (const seed of SEEDS){
  E.CFG.SUBS.on = SUBS; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'freq-' + seed });
  const R = { seed, matches: 0, offsides: 0, disallowed: 0, foul: 0, trap: 0, offShown: 0, trapShown: 0, ngShown: 0, viewOn: 0, viewOff: 0, matchesWithNg: 0, offsideRange: [99, 0] };
  for (let w = 0; w < WEEKS; w++){ const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
    for (const m of ms){ if (!m.stats || !m.stats.os) continue; R.matches++; const os = m.stats.os;
      const off = os.filter(e => e[0]===0).length, dis = os.filter(e => e[0]===1).length; R.offsides += off; R.disallowed += dis; R.foul += os.filter(e => e[0]===1 && e[6]).length; R.trap += os.filter(e => e[5]).length; if (dis) R.matchesWithNg++;
      R.offsideRange = [Math.min(R.offsideRange[0], off), Math.max(R.offsideRange[1], off)];
      let cap; try { cap = MD.capture(st, m, st.lastWeekInfo); } catch(err){ R.uncaptured = (R.uncaptured || 0) + 1; continue; }   // (a match the viewer cannot build: counted, see MATCHDAY-STAGE-D-A.md)
      MD.STYLE.d = true; const p = MD.withTimeline(JSON.parse(JSON.stringify(cap))); const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS); R.viewOn += map.realDuration;
      for (const e of p.events){ if (e.type===EV.OFFSIDE && inWin(map.segs, e.whistleAt)){ R.offShown++; if (e.trap) R.trapShown++; } if (e.type===EV.NO_GOAL && inWin(map.segs, e.whistleAt)) R.ngShown++; }
      MD.STYLE.d = false; const q = MD.withTimeline(JSON.parse(JSON.stringify(cap))); R.viewOff += MD.buildTimeMap(q, MD.PLAYBACK_DEFAULTS).realDuration; MD.STYLE.d = true; } }
  E.CFG.SUBS.on = false; out.push(R);
  const n = R.matches, f = x => x.toFixed(2); if (R.uncaptured) console.log(`   (${R.uncaptured} match(es) the viewer could not build, left out of the shown and watching figures)`);
  console.log(`seed ${seed} (${WEEKS} weeks, rules ${SUBS? 'on' : 'off'}): ${n} matches. Recorded: offsides ${f(R.offsides/n)} a match (${R.offsideRange[0]} to ${R.offsideRange[1]}), goals disallowed one match in ${f(n/Math.max(1, R.matchesWithNg))} (${R.disallowed}, of them ${R.foul} for a foul on the goalkeeper, ${(100*R.foul/Math.max(1, R.disallowed)).toFixed(0)}%), the trap ${(100*R.trap/Math.max(1, R.offsides + R.disallowed)).toFixed(0)}% of them.`);
  console.log(`   Shown in the highlights: offsides ${f(R.offShown/n)} a match (${(100*R.offShown/Math.max(1, R.offsides)).toFixed(0)}% of those recorded; traps ${R.trapShown}), goals disallowed ${R.ngShown} of ${R.disallowed}. Watching: ${f(R.viewOn/n)} s a match with Stage D, ${f(R.viewOff/n)} s without (${f((R.viewOn - R.viewOff)/n)} s more, ${(100*(R.viewOn - R.viewOff)/R.viewOff).toFixed(1)}%).`); }
const j = arg('json', ''); if (j) fs.writeFileSync(j, JSON.stringify(out, null, 1));
