// Stage C1: with STYLE.c1 false the viewer must be exactly as it was at the close of Stage B (commit 649f32b). This
// prints a fingerprint of the presentation (events) and the scene (positions every 5 s) for a few matches, from a checkout
const path = require('path'); const ROOT = path.resolve(process.argv[2]); const OFF = process.argv[3]==='off';
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday; if (OFF) MD.STYLE.c1 = false; if (process.argv[3]==='c2off') MD.STYLE.c2 = false; if (process.argv[3]==='c2coff'){ MD.STYLE.c2c = false; MD.STYLE.c2fix = false; MD.STYLE.c2d = false; } if (process.argv[3]==='c2doff') MD.STYLE.c2d = false;   /* (stage C2d: with STYLE.c2d false, exactly C2c's viewer: the closeout's commit ad7a206) */   /* (stage C2c: with STYLE.c2c false, exactly C2b's viewer: the closeout's commit 7b9136d) */   // (stage C2a: with STYLE.c2 false the viewer must be exactly as it was at the close of C1, commit 4cc3eca)
const h = s => { let a = 2166136261; for (let i = 0; i < s.length; i++){ a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return a.toString(16); };
const st = E.newGame({ seed: 77, userClub: 3 }); const out = [];
for (let w = 0; w < 2; w++){ const res = E.advanceWeek(st); for (let i = 0; i < res.length && out.length < 6; i += 9){ const p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo));
  const ev = h(JSON.stringify(p.events.map(e => [e.type, e.matchSecond, e.playerId||null, e.toPlayerId||null, e.from? [+e.from.x.toFixed(4), +e.from.y.toFixed(4)] : null, e.to? [+e.to.x.toFixed(4), +e.to.y.toFixed(4)] : null])));
  const sc = MD.createScene(p); const pos = []; for (let t = 0; t < 5400; t += 5){ const s = sc.getSceneAt(t); pos.push(s.players.map(q => [+q.x.toFixed(4), +q.y.toFixed(4), q.action]), [+s.ball.x.toFixed(4), +s.ball.y.toFixed(4)]); }
  out.push({ id: p.matchId, events: ev, scene: h(JSON.stringify(pos)) }); } }
console.log(JSON.stringify(out));
