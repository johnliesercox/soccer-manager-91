'use strict';
// Stage Q, Q-c1 (John, 18 December 2026, 19:01: "initial setup profiling; an explanation of where most setup time goes ... identify
// which potential improvements are supported by the profiling results rather than simply assumed"). Where the time to build a
// match's picture goes, on the FIXED SET OF MATCHES (tools/qc-fixture.js), under the V8 profiler, with the parts of
// tools/scene-profile.js (which stays as it is) and the time the profiler sees outside the match code: the memory clean-up
// ("(garbage collector)") and the engine's own work of compiling and running code ("(program)").
//   node tools/qc-scene-profile.js <site dir> <fixture.json> [--cold] [--json out.json]
//   --cold   profile ONLY the first match built in a fresh process (the first match after the game is opened), to compare with
//            the warm profile: if every part is slower by about the same factor, the difference is the browser's engine still
//            compiling the match code at its fastest, not one part of the work
//   (warm)   one pass over the 40 matches first, then the profile of a second pass
const path = require('path'), inspector = require('inspector'), fs = require('fs');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const [SITE, FXF] = argv.filter(a => !a.startsWith('--') && a !== opt('json', '\0')).map((x, i) => i === 0? path.resolve(x) : x);
const COLD = argv.includes('--cold');
const E = require(SITE + '/engine.js'); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene']) require(SITE + '/src/matchday/' + f + '.js');
const MD = globalThis.Matchday, FX = JSON.parse(fs.readFileSync(FXF, 'utf8'));
const list = COLD? [FX.whole[0].pres] : FX.whole.map(x => x.pres); const copies = n => list.map(p => JSON.parse(JSON.stringify(p)));
const session = new inspector.Session(); session.connect();
const post = (m, prm) => new Promise((res, rej) => session.post(m, prm || {}, (e, r) => e? rej(e) : res(r)));
(async () => {
  if (!COLD) for (const p of copies()) MD.createScene(MD.withTimeline(p));
  const work = copies();
  await post('Profiler.enable'); await post('Profiler.setSamplingInterval', { interval: 200 }); await post('Profiler.start');
  const t0 = process.hrtime.bigint(); for (const p of work) MD.createScene(MD.withTimeline(p)); const plain = Number(process.hrtime.bigint() - t0)/1e6/work.length;
  const { profile } = await post('Profiler.stop');
  const nodes = new Map(profile.nodes.map(n => [n.id, n])); const self = new Map(); const dt = profile.timeDeltas;
  profile.samples.forEach((s, i) => self.set(s, (self.get(s) || 0) + (dt[i] || 0)));
  const parent = new Map(); for (const n of profile.nodes) for (const c of (n.children || [])) parent.set(c, n.id);
  const file = n => (n.callFrame.url || '').split('/').pop(), fn = n => n.callFrame.functionName || '(anonymous)';
  const parts = [
    ['the timeline (timeline.js withTimeline)', n => file(n) === 'timeline.js' && fn(n) === 'withTimeline'],
    ['the scene (scene.js createScene)', n => file(n) === 'scene.js' && fn(n) === 'createScene'],
    ['  the paths (trajectories.js build, the planner included)', n => file(n) === 'trajectories.js' && fn(n) === 'build'],
    ['    the planner (behaviour.js plan)', n => file(n) === 'behaviour.js' && fn(n) === 'plan'],
    ['  the ball (interactions.js ballAt)', n => file(n) === 'interactions.js' && fn(n) === 'ballAt'],
    ['  the cues and control times (interactions.js actions, controlTimes)', n => file(n) === 'interactions.js' && (fn(n) === 'actions' || fn(n) === 'controlTimes')],
  ];
  const incl = parts.map(() => 0); let total = 0; const selfBy = new Map(), byFile = new Map();
  for (const [id, t] of self){ total += t; let k = id; const seen = new Set(); while (k !== undefined){ const n = nodes.get(k); parts.forEach(([, f], i) => { if (!seen.has(i) && f(n)){ seen.add(i); incl[i] += t; } }); k = parent.get(k); }
    const n = nodes.get(id), key = fn(n) + (file(n)? ' (' + file(n) + ':' + (n.callFrame.lineNumber + 1) + ')' : ''); selfBy.set(key, (selfBy.get(key) || 0) + t);
    const fk = file(n) || fn(n); byFile.set(fk, (byFile.get(fk) || 0) + t); }
  const N = work.length, ms = us => +(us/1000/N).toFixed(1);
  const res = { cold: COLD, matches: N, plainMs: +plain.toFixed(1), profiledMs: ms(total), parts: Object.fromEntries(parts.map(([n], i) => [n.trim(), ms(incl[i])])),
    files: Object.fromEntries([...byFile].sort((a, b) => b[1] - a[1]).map(([k, t]) => [k, ms(t)])),
    functions: [...selfBy].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, t]) => ({ fn: k, ms: ms(t), pct: +(100*t/total).toFixed(1) })) };
  console.log(`${COLD? 'COLD (the first match of a fresh process)' : 'WARM (the second pass over ' + N + ' matches)'}: ${res.plainMs} ms a match under the profiler's clock; profiled ${res.profiledMs} ms`);
  console.log('time in each part and everything it calls (a match):'); parts.forEach(([n], i) => console.log('  ' + String(ms(incl[i])).padStart(7) + ' ms  ' + n));
  console.log('self time by file (a match): ' + Object.entries(res.files).slice(0, 10).map(([k, v]) => `${k} ${v}`).join('; '));
  console.log('the functions that take most time themselves (a match):'); res.functions.slice(0, 18).forEach(x => console.log('  ' + String(x.ms).padStart(7) + ' ms ' + String(x.pct).padStart(5) + '%  ' + x.fn));
  const out = opt('json', ''); if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
  session.disconnect();
})();
