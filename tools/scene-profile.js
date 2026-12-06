// Milestone 4, stage C2b (John, 6 December 2026): where the time to set up a match's animation (createScene) goes, so that we
// know where it could be made quicker if it is ever needed. Builds the scenes of a set of matches under the V8 profiler and
// reports, for the main parts of the work, the time spent in them and in everything they call.
//
//   node tools/scene-profile.js [--matches 20] [--seed 4242]
//
// The parts: the planner (behaviour.js plan: where every man wants to be, every quarter second), the paths (trajectories.js:
// moving every man towards his target within his pace), the ball (interactions.js ballAt, wherever it is asked for), the
// cues (interactions.js: actions, control times), and the scene's own work (keys, windows, the take-ons, the C2 ball). Times
// are per match, from a profile, so they add to a little more than the plain time: the profiler costs something itself.
'use strict';
const path = require('path'), inspector = require('inspector'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0? process.argv[i + 1] : d; };
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday;
const N = +arg('matches', 20), seed = +arg('seed', 4242);
const st = E.newGame({ seed, userClub: 3 }); const all = [];
while (all.length < N){ const res = E.advanceWeek(st); for (const m of res){ if (all.length < N) all.push(MD.withTimeline(MD.capture(st, m, st.lastWeekInfo))); } }
for (const p of all.slice(0, 3)) MD.createScene(p);                       // warm up, as a phone has after the first match
const t0 = process.hrtime.bigint(); for (const p of all) MD.createScene(p); const plain = Number(process.hrtime.bigint() - t0)/1e6/N;
const session = new inspector.Session(); session.connect();
const post = (m, prm) => new Promise((res, rej) => session.post(m, prm || {}, (e, r) => e? rej(e) : res(r)));
(async () => {
  await post('Profiler.enable'); await post('Profiler.setSamplingInterval', { interval: 200 }); await post('Profiler.start');
  for (const p of all) MD.createScene(p);
  const { profile } = await post('Profiler.stop');
  const nodes = new Map(profile.nodes.map(n => [n.id, n])); const self = new Map(); const dt = profile.timeDeltas;
  profile.samples.forEach((s, i) => self.set(s, (self.get(s) || 0) + (dt[i] || 0)));
  const parent = new Map(); for (const n of profile.nodes) for (const c of (n.children || [])) parent.set(c, n.id);
  const file = n => (n.callFrame.url || '').split('/').pop(), fn = n => n.callFrame.functionName || '(anonymous)';
  // inclusive time of a part: the self time of every sample whose stack has the part's function in it (counted once)
  const parts = [
    ['the planner (behaviour.js plan)', n => file(n)==='behaviour.js' && fn(n)==='plan'],
    ['the paths (trajectories.js build, the planner included)', n => file(n)==='trajectories.js' && fn(n)==='build'],
    ['the ball (interactions.js ballAt)', n => file(n)==='interactions.js' && fn(n)==='ballAt'],
    ['the cues and control times (interactions.js actions, controlTimes)', n => file(n)==='interactions.js' && (fn(n)==='actions' || fn(n)==='controlTimes')],
    ['the scene (scene.js createScene)', n => file(n)==='scene.js' && fn(n)==='createScene'],
  ];
  const incl = parts.map(() => 0); let total = 0; const selfBy = new Map();
  for (const [id, t] of self){ total += t; let k = id; const seen = new Set(); while (k!==undefined){ const n = nodes.get(k); parts.forEach(([, f], i) => { if (!seen.has(i) && f(n)){ seen.add(i); incl[i] += t; } }); k = parent.get(k); }
    const n = nodes.get(id), key = fn(n) + ' (' + file(n) + ')'; selfBy.set(key, (selfBy.get(key) || 0) + t); }
  const ms = us => (us/1000/N).toFixed(0).padStart(4) + ' ms';
  console.log(`scene build: ${plain.toFixed(0)} ms a match without the profiler (${N} matches, seed ${seed}); with it, ${(total/1000/N).toFixed(0)} ms`);
  console.log('time in each part and everything it calls (a match):');
  parts.forEach(([name], i) => console.log('  ' + ms(incl[i]) + '  ' + name));
  console.log('  (the paths include the planner; the scene includes the paths, the ball and the cues)');
  console.log('the functions that take most time themselves (a match):');
  [...selfBy].sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, t]) => console.log('  ' + ms(t) + '  ' + (100*t/total).toFixed(1).padStart(5) + '%  ' + k));
  const out = arg('json', ''); if (out) fs.writeFileSync(out, JSON.stringify({ plain, total: total/1000/N, parts: Object.fromEntries(parts.map(([name], i) => [name, incl[i]/1000/N])), self: Object.fromEntries([...selfBy].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, t]) => [k, t/1000/N])) }, null, 1));
  session.disconnect();
})();
