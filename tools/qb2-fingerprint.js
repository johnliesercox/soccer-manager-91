// Stage Q, Q-b2 (John, 13 December 2026: "Please retain a comparison with Q-b1 so that I can see the overall difference"). With Q-b2
// switched off (MD.STYLE.qb2 = false, its development switch) the game must present every match exactly as the Q-b1 closing build
// did (commit 557a20d, build 1.8.0-matchday-qb1c). A strict fingerprint of what a set of matches is: every event of the timeline,
// every player and the ball every quarter second of the scene, the highlights programme (its segments, their pace, the goal
// replays) and every commentary line, with the substitution rules off and on.
//
//   node tools/qb2-fingerprint.js [--matches 6] [--seed 77] [--no-qb2] [--json out.json]
//   node tools/qb2-fingerprint.js --no-qb2 --compare tools/reference/qb1c-programme-fingerprint.json
//   node tools/qb2-fingerprint.js --no-qb3 --compare tools/reference/qb2-programme-fingerprint.json   (Q-b3 off is the Q-b2 build, 1fd2643)
//   node tools/qb2-fingerprint.js --no-qb4 --compare tools/reference/qb3-programme-fingerprint.json   (Q-b4 off is the Q-b3 build, 5bab9b8)
//
// Stage Q, Q-b4: the camera's cuts change what the officials do (a linesman's flag is held up through the cut to it) and what the
// camera is asked to frame, neither of which was in the fingerprint. A fifth part, "officials", now holds them: the referee and
// both linesmen, the camera's frame points, the man named, and who is off the pitch, every quarter second. It is compared only
// against a reference that has it (the Q-b3 one, made by this tool on the Q-b3 code); the older references are compared as before.
//
// The Q-b3 and Q-b4 closeout (14 December 2026): John made 2.0 the game's pace in place of 1.7. The programme part of a fingerprint
// holds the pace and the time a match takes to watch, so a build is compared with a reference at the pace the reference was made at:
//   node tools/qb2-fingerprint.js --pace 1.7 --compare tools/reference/qb4-programme-fingerprint.json            (the Q-b4 checkpoint, d95ee6e: the pace is the closeout's only change)
//   node tools/qb2-fingerprint.js --pace 1.7 --no-qb4 --compare tools/reference/qb3-programme-fingerprint.json   (and the same for --no-qb3 against the Q-b2 one)
//   node tools/qb2-fingerprint.js --compare tools/reference/qb4b-programme-fingerprint.json                      (the closing build itself, at its own pace)
// --no-qb2 needs no pace: with Q-b2 off the football is played by the rule there was before it. The Q-b4 reference was made by this
// tool on the committed Q-b4 code before the pace was touched; the qb4b one on the closing code.
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0? process.argv[i + 1] : d; };
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday;
if (process.argv.includes('--no-qb2')) MD.STYLE.qb2 = false;
if (process.argv.includes('--no-qb3')) MD.STYLE.qb3 = false;   // Stage Q, Q-b3: with it off, the Q-b2 build exactly
if (process.argv.includes('--no-qb4')) MD.STYLE.qb4 = false;   // Stage Q, Q-b4: with it off, the Q-b3 build exactly
{ const v = arg('pace', ''); if (v) MD.STYLE.qb2Pace = v==='old'? 'old' : +v; }   // the closeout of Q-b3 and Q-b4: the pace a reference was made at (see above); without it, the build's own
const h = s => { let a = 2166136261; for (let i = 0; i < s.length; i++){ a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return a.toString(16); };
const f6 = v => (typeof v === 'number' && isFinite(v))? +v.toFixed(6) : v;
const N = +arg('matches', 6), seed = +arg('seed', 77), out = [];
for (const subs of [false, true]){
  E.CFG.SUBS.on = subs; const st = E.newGame({ seed: seed + (subs? 1 : 0), userClub: 3 }); const caps = [];
  for (let w = 0; caps.length < N && w < 6; w++){ const res = E.advanceWeek(st); for (let i = 0; i < res.length && caps.length < N; i += 7) caps.push(MD.capture(st, res[i], st.lastWeekInfo)); }
  for (const cap of caps){ const p = MD.withTimeline(cap), sc = MD.createScene(p), rows = [], offs = []; const r6 = (k, v) => (typeof v === 'number' && isFinite(v))? +v.toFixed(6) : v;
    for (let t = 0; t <= sc.duration; t += 0.25){ const s = sc.getSceneAt(t);
      rows.push(s.players.map(q => [f6(q.x), f6(q.y), f6(q.speedMs), f6(q.facingAngle), q.action, f6(q.actionPhase), q.hasBall? 1 : 0]), [f6(s.ball.x), f6(s.ball.y), f6(s.ball.z), s.ball.state, s.ball.carrierId || null]);
      offs.push([s.ref || null, s.lines || null, s.frame? Array.from(s.frame) : null, (s.frame && s.frame.away) || null, (s.frame && s.frame.shot) || null, s.shot || null, s.named || null, s.players.map(q => [q.sentOff? 1 : 0, q.offShown || null])]); }
    const map = MD.buildTimeMap(p, Object.assign({}, MD.PLAYBACK_DEFAULTS)), lines = MD.linesOf(p, map);
    out.push({ id: p.matchId, subs, events: h(JSON.stringify(p.events)), scene: h(JSON.stringify(rows)),
      programme: h(JSON.stringify([map.segs.map(x => [f6(x.a), f6(x.b), f6(x.rate), !!x.ff]), map.replays, f6(map.realDuration), f6(map.highlightRate)])), lines: h(JSON.stringify(lines)), officials: h(JSON.stringify(offs, r6)) }); } }
E.CFG.SUBS.on = false;
const cmp = arg('compare', '');
if (cmp){ const ref = JSON.parse(fs.readFileSync(cmp, 'utf8')); const bad = [];
  const withOfficials = ref.length > 0 && ref.every(r => r.officials !== undefined);
  out.forEach((o, i) => { const r = ref[i]; for (const k of ['id', 'events', 'scene', 'programme', 'lines'].concat(withOfficials? ['officials'] : [])) if (!r || r[k] !== o[k]) bad.push(o.id + (o.subs? ' (rules on)' : '') + ': ' + k); });
  console.log(bad.length? 'DIFFERENT: ' + bad.join(', ') : `the same: ${out.length} matches (rules off and on): every event, the scene every quarter second, the highlights programme and every commentary line${withOfficials? ', and the officials, the camera\'s frame and who is off the pitch every quarter second' : ''}`); process.exit(bad.length? 1 : 0); }
const js = arg('json', ''); if (js) fs.writeFileSync(js, JSON.stringify(out, null, 1)); console.log(out.length + ' matches fingerprinted' + (js? ' -> ' + js : ''));
