'use strict';
// Stage D, D-c (John, 10 December 2026: "players returning to position after stoppages, without delaying restarts"): the men who were
// in a consultation or a confrontation, from its end to the restart, in matches of seed 1995 that have them: how many sprinted back
// (faster than 5.5 m/s at any moment), how many were still running (over 2.2 m/s) when play restarted, and the share of moments they
// stood still. The restart is never moved; tools/walk-back.js --off measures the same with D-c switched off (D-b's pictures).
//   node tools/walk-back.js [--off]
const path = require('path'), ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT; if (process.argv.includes('--off')) MD.STYLE.dc = false;
const RESTART = [EV.FREE_KICK, EV.PENALTY, EV.KICK_OFF, EV.GOAL_KICK, EV.THROW_IN, EV.CORNER, EV.PASS];
const st = E.newGame({ seed: 1995, managers: ['Probe'], gameId: 'wb' }), R = {};
for (let w = 0; w < 10; w++){ const ms = E.advanceWeek(st); for (const m of ms){ if (!m.stats || !m.stats.dr || !m.stats.dr.length) continue; let p; try { p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); } catch(e){ continue; }
  const sc = MD.createScene(p);
  for (const w0 of sc.windows.filter(x => x.kind==='consult' || x.kind==='confront')){ const next = p.events.find(x => x.matchSecond > w0.to + 0.1 && RESTART.includes(x.type)); if (!next) continue;
    const r = R[w0.kind] = R[w0.kind] || { stoppages: 0, men: 0, sprinted: 0, runningAtRestart: 0, still: 0, moments: 0 }; r.stoppages++;
    for (const id of Object.keys(w0.targets)){ r.men++; let top = 0;
      for (let t = w0.to; t < next.matchSecond; t += 0.25){ const q = sc.getSceneAt(t).players.find(x => x.id==id); if (!q) continue; top = Math.max(top, q.speedMs); r.moments++; if (q.speedMs < 0.3) r.still++; }
      if (top > 5.5) r.sprinted++; const q = sc.getSceneAt(next.matchSecond).players.find(x => x.id==id); if (q && q.speedMs > 2.2) r.runningAtRestart++; } } } }
for (const [k, r] of Object.entries(R)) console.log(`${k}: ${r.stoppages} stoppages, ${r.men} men: ${r.sprinted} sprinted back, ${r.runningAtRestart} still running at the restart, standing ${(100*r.still/r.moments).toFixed(0)}% of the time`);
