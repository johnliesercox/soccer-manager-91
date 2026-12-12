// Stage C2c, for the targeted optimisation of the scene build (John, 6 December 2026, 22:17: "verify that the existing match
// presentation and movement remain unchanged"). A strict fingerprint of what a set of matches draws: every player's place,
// speed, facing, action and its phase, and the ball, every quarter second of every match, to six decimal places, with stage C2
// on (the game) and off (C1's viewer). An optimisation that changes nothing changes no fingerprint.
//
//   node tools/scene-fingerprint.js <site> [--matches 8] [--seed 77] [--json out.json]
//   node tools/scene-fingerprint.js <site> --compare reference.json
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0? process.argv[i + 1] : d; };
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday;
// Stage D, D-a: --no-d draws the matches with Stage D off (MD.STYLE.d, its development switch): no offside or goal disallowed
// staged, no linesmen, so the scenes are those of the viewer before Stage D
if (process.argv.includes('--no-d')) MD.STYLE.d = false;
// Stage D, D-b: --no-db draws them with D-b off (MD.STYLE.db): no appeal, consultation or confrontation, so the scenes are D-a's
if (process.argv.includes('--no-db')) MD.STYLE.db = false;
// Stage Q, Q-b1: --no-qb1 draws them with Q-b1 off (MD.STYLE.qb1, its development switch), so the scenes are the Q-a closing build's
if (process.argv.includes('--no-qb1')) MD.STYLE.qb1 = false;
const h = s => { let a = 2166136261; for (let i = 0; i < s.length; i++){ a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return a.toString(16); };
const N = +arg('matches', 8), seed = +arg('seed', 77);
const caps = []; const st = E.newGame({ seed, userClub: 3 });
for (let w = 0; caps.length < N && w < 6; w++){ const res = E.advanceWeek(st); for (let i = 0; i < res.length && caps.length < N; i += 7) caps.push(MD.capture(st, res[i], st.lastWeekInfo)); }
const f6 = v => (typeof v === 'number' && isFinite(v))? +v.toFixed(6) : v;
const out = [];
for (const c2 of [true, false]){
  MD.STYLE.c2 = c2;
  for (const cap of caps){ const p = MD.withTimeline(cap); const sc = MD.createScene(p); const rows = [];
    for (let t = 0; t <= sc.duration; t += 0.25){ const s = sc.getSceneAt(t);
      rows.push(s.players.map(q => [f6(q.x), f6(q.y), f6(q.speedMs), f6(q.facingAngle), q.action, f6(q.actionPhase), q.hasBall? 1 : 0]), [f6(s.ball.x), f6(s.ball.y), f6(s.ball.z), s.ball.state, s.ball.carrierId || null]); }
    out.push({ id: p.matchId, c2, scene: h(JSON.stringify(rows)) }); } }
MD.STYLE.c2 = true;
const cmp = arg('compare', '');
if (cmp){ const ref = JSON.parse(fs.readFileSync(cmp, 'utf8')); const diff = out.filter((o, i) => !ref[i] || ref[i].scene !== o.scene || ref[i].id !== o.id);
  console.log(diff.length? 'DIFFERENT: ' + diff.map(d => d.id + (d.c2? '' : ' (C2 off)')).join(', ') : `the same: ${out.length} scenes (${caps.length} matches, C2 on and off), every quarter second`); process.exit(diff.length? 1 : 0); }
const js = arg('json', ''); if (js) fs.writeFileSync(js, JSON.stringify(out)); console.log(JSON.stringify(out));
