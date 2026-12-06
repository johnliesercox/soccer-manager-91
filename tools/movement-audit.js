#!/usr/bin/env node
'use strict';
// The movement audit (Milestone 4, stage C1). How the players move in the match viewer, in numbers, for a before and after:
//   speeds        the share of an outfield player's time spent standing, walking, jogging, running and sprinting (the
//                 scene's own classes: under 0.5, 2.4, 4.8 and 7.2 m/s)
//   sprints       how often a man breaks into a sprint (over 7.2 m/s for half a second, from under 6) per minute of play, and how many
//                 different men do in a match
//   speeding up   the acceleration a man reaches from standing or a walk, at a jog, and at a run (m/s each second over
//                 half a second, the strongest tenth of the moments he is speeding up), and how hard men brake
//   turns         changes of direction of more than 45 degrees within a second by a man moving at a jog or faster, per
//                 minute of play
//   on the ball   the speed of the man with the ball while he has it, how far the ball is from his feet (and how much that
//                 distance varies: a ball touched ahead and caught up with varies; one fixed at his feet does not), and
//                 how fast he is going as he plays a pass or a shot
//   take-ons      how many times an attacker takes a man on in a match, and how each ends (once stage C1 adds them)
//   defenders     the share of the pressing defender's time spent within four metres of the man on the ball, and the
//                 share of that spent backing off (moving the way the carrier is going: jockeying)
// Measured over open play only (no set-piece window, no stoppage), every tenth of a second.
//   node tools/movement-audit.js [--root <a checkout>] [--matches 12] [--seed 1991] [--json out.json]
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..'))); const MATCHES = +opt('matches', 12), SEED = +opt('seed', 1991), JSONOUT = opt('json', '');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT; const PX = 105, PY = 68, DT = 0.1;

function matches(seed, n){ const st = E.newGame({ seed, userClub: 3 }); const out = [];
  for (let w = 0; out.length < n && w < 12; w++){ const res = E.advanceWeek(st); for (let i = 0; i < res.length && out.length < n; i += 5) out.push(MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo))); }
  return out; }

module.exports = { matches };
if (require.main === module){
const CLS = ['idle', 'walk', 'jog', 'run', 'sprint']; const cls = s => s < 0.5? 0 : s < 2.4? 1 : s < 4.8? 2 : s < 7.2? 3 : 4;
const R = { minutes: 0, time: [0, 0, 0, 0, 0], sprints: 0, sprinters: 0, men: 0, acc: { slow: [], jog: [], run: [] }, brake: [], turns: 0, moving: 0,
  carrier: { time: [0, 0, 0, 0, 0], gap: [], strikeSpeed: [] }, press: { near: 0, all: 0, back: 0 }, takeOns: 0, takeOnEnds: {}, matches: 0 };
const pct = (a, q) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q*s.length))]; };
const mean = a => a.length? a.reduce((x, y) => x + y, 0)/a.length : 0;
for (const p of matches(SEED, MATCHES)){
  const sc = MD.createScene(p); R.matches++;
  const end = p.official.extra? MD.PERIODS.extraTime.end : MD.PERIODS.regulation.end;
  const live = t => !sc.windows.some(w => t >= w.from - 1 && t <= w.to + 1) && !p.events.some(e => (e.type === EV.FOUL || e.type === EV.GOAL || e.type === EV.HALF_TIME || e.type === EV.CARD) && t >= e.matchSecond - 0.5 && t <= e.matchSecond + 12);
  const prev = {}, hist = {}, sprinted = new Set(), armed = {}, fast = {}; let lastCarrier = null;
  for (const e of p.events) if (e.type === 'TAKE_ON'){ R.takeOns++; R.takeOnEnds[e.outcome || '?'] = (R.takeOnEnds[e.outcome || '?'] || 0) + 1; }
  for (let t = 30; t < end - 5; t += DT){
    if (!live(t)){ for (const k in prev) delete prev[k]; continue; }
    const s = sc.getSceneAt(t); R.minutes += DT/60/2;   // a side's minute: both sides are counted
    const ball = s.ball; const car = ball.carrierId && s.players.find(q => q.id === ball.carrierId);
    for (const q of s.players){ if (q.role === 'GK' || q.sentOff) continue;
      const c = cls(q.speedMs); R.time[c] += DT;
      const pv = prev[q.id]; const vx = q.vx*PX, vy = q.vy*PY;
      if (pv){ const h0 = hist[q.id], back = h0 && h0.find(x => t - x.t >= 0.49 && t - x.t <= 0.51);   // over half a second (the paths are steps of a quarter)
        if (back){ const a = (q.speedMs - back.s)/0.5; if (a > 0.3){ (back.s < 2.4? R.acc.slow : back.s < 4.8? R.acc.jog : R.acc.run).push(a); } else if (a < -0.3) R.brake.push(-a); }
        if (q.speedMs > 7.2){ fast[q.id] = (fast[q.id] || 0) + DT; if (fast[q.id] >= 0.5 && !armed[q.id]){ armed[q.id] = true; R.sprints++; sprinted.add(q.id); } } else { fast[q.id] = 0; if (q.speedMs < 6) armed[q.id] = false; }   // a sprint: over 7.2 m/s for half a second, having been under 6 since his last
        const h = hist[q.id] || (hist[q.id] = []); h.push({ t, vx, vy, s: q.speedMs }); while (h.length && t - h[0].t > 1.0) h.shift();
        if (q.speedMs > 3.6 && h.length > 5 && h[0].s > 3.6){ const c0 = Math.atan2(h[0].vy, h[0].vx), c1 = Math.atan2(vy, vx); let d = Math.abs(c1 - c0); if (d > Math.PI) d = 2*Math.PI - d;
          if (d > Math.PI/4 && !(pv.turnAt && t - pv.turnAt < 1.0)){ R.turns++; prev[q.id] = { s: q.speedMs, turnAt: t }; continue; } }
        if (q.speedMs > 3.6) R.moving += DT; }
      prev[q.id] = { s: q.speedMs, turnAt: pv? pv.turnAt : undefined };
    }
    if (car && !ball.inFlight && ball.state !== 'loose' && ball.state !== 'dead'){ R.carrier.time[cls(car.speedMs)] += DT; R.carrier.gap.push(Math.hypot((ball.x - car.x)*PX, (ball.y - car.y)*PY));
      const pr = s.players.filter(q => q.teamId !== car.teamId && q.intent === 'press')[0];
      if (pr){ R.press.all += DT; const d = Math.hypot((pr.x - car.x)*PX, (pr.y - car.y)*PY); if (d < 4){ R.press.near += DT; const dot = pr.vx*car.vx*PX*PX + pr.vy*car.vy*PY*PY; if (dot > 0.5 && pr.speedMs > 0.8) R.press.back += DT; } } }
    if (car && ball.inFlight && lastCarrier && ball.carrierId !== lastCarrier.id){ }
    lastCarrier = car || null;
  }
  for (const e of p.events){ if (!(e.type === EV.PASS || e.type === EV.CROSS || /^SHOT_|GOAL/.test(e.type)) || !e.playerId || e.setPiece) continue; const t0 = e.matchSecond - (e.duration || 0);
    if (!live(t0)) continue; const s = sc.getSceneAt(t0 - 0.05); const q = s.players.find(x => x.id === e.playerId); if (q) R.carrier.strikeSpeed.push(q.speedMs); }
  R.sprinters += sprinted.size; R.men += 20;
}
const tot = R.time.reduce((a, b) => a + b, 0), ctot = R.carrier.time.reduce((a, b) => a + b, 0);
const out = {
  matches: R.matches, minutes: Math.round(R.minutes),
  speeds: Object.fromEntries(CLS.map((c, i) => [c, +(100*R.time[i]/tot).toFixed(1)])),
  sprintStartsPerMinute: +(R.sprints/R.minutes).toFixed(2), menWhoSprintPerMatch: +(R.sprinters/R.matches).toFixed(1),
  accel: { fromSlow: +pct(R.acc.slow, 0.9).toFixed(2), atJog: +pct(R.acc.jog, 0.9).toFixed(2), atRun: +pct(R.acc.run, 0.9).toFixed(2), braking: +pct(R.brake, 0.9).toFixed(2) },
  turnsPerMinute: +(R.turns/R.minutes).toFixed(2),
  onTheBall: { speeds: Object.fromEntries(CLS.map((c, i) => [c, +(100*R.carrier.time[i]/Math.max(1e-9, ctot)).toFixed(1)])), ballFromFeet: { mean: +mean(R.carrier.gap).toFixed(2), p10: +pct(R.carrier.gap, 0.1).toFixed(2), p90: +pct(R.carrier.gap, 0.9).toFixed(2) }, speedAsHeStrikes: { mean: +mean(R.carrier.strikeSpeed).toFixed(2), p90: +pct(R.carrier.strikeSpeed, 0.9).toFixed(2) } },
  takeOnsPerMatch: +(R.takeOns/R.matches).toFixed(1), takeOnEnds: R.takeOnEnds,
  pressingDefender: { within4mShare: +(100*R.press.near/Math.max(1e-9, R.press.all)).toFixed(1), backingOffShareOfThat: +(100*R.press.back/Math.max(1e-9, R.press.near)).toFixed(1) },
};
console.log(`movement audit: ${out.matches} matches, ${out.minutes} minutes of open play a side`);
console.log(`  speeds (outfield, % of time): ${CLS.map(c => c + ' ' + out.speeds[c]).join(', ')}`);
console.log(`  sprint starts: ${out.sprintStartsPerMinute} a minute; ${out.menWhoSprintPerMatch} of 20 outfield men sprint in a match`);
console.log(`  speeding up (strongest tenth, m/s each second): from a standstill or walk ${out.accel.fromSlow}, at a jog ${out.accel.atJog}, at a run ${out.accel.atRun}; braking ${out.accel.braking}`);
console.log(`  changes of direction over 45 degrees at a jog or faster: ${out.turnsPerMinute} a minute`);
console.log(`  on the ball: ${CLS.map(c => c + ' ' + out.onTheBall.speeds[c]).join(', ')}; the ball ${out.onTheBall.ballFromFeet.mean} m from his feet (from ${out.onTheBall.ballFromFeet.p10} to ${out.onTheBall.ballFromFeet.p90}); ${out.onTheBall.speedAsHeStrikes.mean} m/s as he passes or shoots`);
console.log(`  take-ons: ${out.takeOnsPerMatch} a match ${JSON.stringify(out.takeOnEnds)}`);
console.log(`  the pressing defender: within 4 m of the man on the ball ${out.pressingDefender.within4mShare}% of the time, backing off (jockeying) ${out.pressingDefender.backingOffShareOfThat}% of that`);
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(out, null, 1));
}
