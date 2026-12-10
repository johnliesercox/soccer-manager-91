// Stage D, after D-a (John, 10 December 2026): running with the ball, measured against how much open play there is.
//
//   node tools/movement-open-play.js [--seed 1991] [--matches 30]
//
// test-movement.js counts runs with the ball of more than 5 m, and the fast ones (over 3.5 m/s once under control), in five
// matches, against Stage B. With Stage D on there are fewer, because its scripted moves (offsides, goals disallowed, their free
// kicks) take the place of some open play. This counts the same runs in the same matches three ways: at the close of Stage B
// (STYLE.c1 false: the C1 fingerprint shows those are Stage B's pictures exactly), with C1 alone (STYLE.d false) and with
// everything approved (the game as it is), and for each the amount of open play the runs could come from:
//   chances   the times a man received a pass and played the next one himself (the occasions a run with the ball can happen)
//   minutes   minutes of open play: the ball live, in a half being played, outside every scripted window of the scene
//             (set pieces, celebrations, offsides and goals disallowed, substitutions), sampled every half second
// A run is counted under "open play" when it starts outside those windows. Prints one JSON object.
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..');
const E0 = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E0;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, E = globalThis.Engine;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0? process.argv[i + 1] : d; };
const SEED = +arg('seed', 1991), N = +arg('matches', 30), PX = 105, PY = 68;
const st = E.newGame({ seed: SEED, userClub: 3 }), picked = [];
for (let w = 0; picked.length < N && w < 30; w++){ const res = E.advanceWeek(st), info = Object.assign({}, st.lastWeekInfo); for (let i = 0; i < res.length && picked.length < N; i += 5) picked.push(MD.capture(st, res[i], info)); }
const CONFIGS = { stageB: { c1: false }, c1: { d: false }, integrated: {} };
// --control: the game as it is, with the officials' record taken out of each match (Stage D's code on, its scripted moves absent):
// if running with the ball comes back to C1's figures there, a shortfall is the scripted moves taking open play's place, not a
// change in how the men move
if (process.argv.includes('--control')) CONFIGS.noIncidents = { _strip: true };
const out = { seed: SEED, matches: picked.length, configs: {} };
for (let [name, sw] of Object.entries(CONFIGS)){
  const keep = Object.assign({}, MD.STYLE), strip = !!sw._strip; sw = Object.assign({}, sw); delete sw._strip; Object.assign(MD.STYLE, sw);
  const R = { runs: 0, fast: 0, chances: 0, openRuns: 0, openFast: 0, openChances: 0, openMinutes: 0, perMatchFast: [] };
  for (const cap0 of picked){ const cap = strip? Object.assign({}, cap0, { official: Object.assign({}, cap0.official, { incidents: [], drama: [] }) }) : cap0; const p = MD.withTimeline(cap), sc = MD.createScene(p), ws = sc.windows || [];
    const inWin = t => ws.some(w => t >= w.from - 1 && t <= w.to + 1);
    const ps = p.events.filter(e => e.type===EV.PASS && e.from && e.to); let f0 = 0;
    for (let i = 1; i < ps.length; i++){ const a = ps[i-1], b = ps[i]; if (a.toPlayerId!==b.playerId) continue; const d = Math.hypot((b.from.x - a.to.x)*PX, (b.from.y - a.to.y)*PY), dt = (b.matchSecond - (b.duration||0)) - a.matchSecond; if (dt <= 0) continue;
      const open = !inWin(a.matchSecond); R.chances++; if (open) R.openChances++;
      if (d > 5){ R.runs++; if (open) R.openRuns++; if (d/Math.max(0.5, dt - 1.6) > 3.5){ R.fast++; f0++; if (open) R.openFast++; } } }
    R.perMatchFast.push(f0);
    const end = p.official.extra? MD.PERIODS.extraTime.end : MD.PERIODS.regulation.end; let live = 0;
    for (let t = 0; t < end; t += 0.5){ if (inWin(t)) continue; const s = sc.getSceneAt(t); if (s.live && s.ball.state!=='dead') live += 0.5; }
    R.openMinutes += live/60; }
  Object.assign(MD.STYLE, keep); for (const k of Object.keys(sw)) if (!(k in keep)) delete MD.STYLE[k];
  R.openMinutes = Math.round(R.openMinutes*10)/10;
  R.fastPerChance = +(R.fast/R.chances).toFixed(4); R.openFastPerOpenChance = +(R.openFast/R.openChances).toFixed(4); R.openFastPerOpenMinute = +(R.openFast/R.openMinutes).toFixed(3);
  out.configs[name] = R; }
const b = out.configs.stageB, c = out.configs.c1, d = out.configs.integrated, pc = (x, y) => +(100*(x/y - 1)).toFixed(1);
out.over = { c1: { fast: pc(c.fast, b.fast), perChance: pc(c.fastPerChance, b.fastPerChance), perOpenMinute: pc(c.openFastPerOpenMinute, b.openFastPerOpenMinute) },
  integrated: { fast: pc(d.fast, b.fast), perChance: pc(d.fastPerChance, b.fastPerChance), perOpenChance: pc(d.openFastPerOpenChance, b.openFastPerOpenChance), perOpenMinute: pc(d.openFastPerOpenMinute, b.openFastPerOpenMinute) },
  integratedOverC1: { fast: pc(d.fast, c.fast), perChance: pc(d.fastPerChance, c.fastPerChance), perOpenChance: pc(d.openFastPerOpenChance, c.openFastPerOpenChance), perOpenMinute: pc(d.openFastPerOpenMinute, c.openFastPerOpenMinute), openMinutes: pc(d.openMinutes, c.openMinutes), chances: pc(d.chances, c.chances) } };
if (out.configs.noIncidents){ const x = out.configs.noIncidents; out.over.noIncidentsOverC1 = { fast: pc(x.fast, c.fast), perChance: pc(x.fastPerChance, c.fastPerChance), perOpenMinute: pc(x.openFastPerOpenMinute, c.openFastPerOpenMinute) }; }
for (const R of Object.values(out.configs)) delete R.perMatchFast;
console.log(JSON.stringify(out, null, 1));
