'use strict';
// Stage Q, Q-a: the repeatable technical and performance baseline (John, 11 December 2026: "fixed matches and seeds; alternating
// builds, at least 5 runs each, medians and variation; machine calibration; setup times for the whole match and both halves;
// tap-to-first-picture; frame pacing and the longest individual frames; memory; week processing; saving, loading and menu
// responsiveness").
// Two builds, A and B, each a built site directory (python3 build.py, then PREVIEW=subs python3 build.py, then python3 build.py).
// Each round measures both, A then B in odd rounds and B then A in even ones, so that a machine growing busier or quieter
// does not favour either. Every measure runs in its own process, on fixed seeds, so each run does exactly the same work:
//   engine   tools/qa-baseline-node.js: calibration, viewer setup (whole match rules off; first half, and the whole match for
//            the second half, rules on), a week in the engine (rules off and on), saving and loading (before kick-off and at
//            half-time) and the saved game's size
//   phone    in a real browser at the size of John's Galaxy S23 Ultra with the processor slowed RATE times (6 by default, the
//            setting that matches his phone's own figures of 17 November):
//              tools/phone-probe.js       the standard game: a minute of play, frame pacing, longest frames
//              tools/subs-phone-probe.js  the preview: tap to first picture for each half, frame pacing, memory
//              tools/menu-probe.js        the bottom bar, statistics, Saves, saving and loading a slot, Play to matchday
// The report gives, for each measure and build, the median of the runs and their spread (lowest to highest), the difference
// B against A in per cent, and the calibration of every run, so a run on a slow moment can be seen for what it is.
//   node tools/qa-baseline.js <site A> <site B> [--runs 5] [--rate 6] [--labels A,B] [--engine-only] [--out report.json]
const { spawnSync } = require('child_process'), path = require('path'), fs = require('fs');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const VALUED = ['--runs', '--rate', '--labels', '--out'];
const SITES = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && VALUED.includes(argv[i - 1]))).slice(0, 2).map(s => path.resolve(s));
const RUNS = +opt('runs', 5), RATE = +opt('rate', 6), LABELS = (opt('labels', 'A,B')).split(','), ENGINE_ONLY = argv.includes('--engine-only'), OUT = opt('out', null);
if (SITES.length < 2) { console.error('two site directories are needed'); process.exit(2); }
const T = path.join(__dirname);
const run = (args, timeout = 900000) => { const r = spawnSync(process.execPath, args, { encoding: 'utf8', timeout, maxBuffer: 64 << 20 }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
const num = (re, s) => { const m = re.exec(s); return m? +m[1] : null; };
function measure(site){
  const m = {}, e = run([path.join(T, 'qa-baseline-node.js'), site]);
  try { Object.assign(m, JSON.parse(e.out.trim().split('\n').pop())); } catch (err) { m.engineError = e.out.slice(-300); }
  if (ENGINE_ONLY) return m;
  const tmp = path.join(require('os').tmpdir(), 'qa-phone-' + process.pid + '.json');
  const p = run([path.join(T, 'phone-probe.js'), site, String(RATE), tmp]);
  try { const r = JSON.parse(fs.readFileSync(tmp, 'utf8')); const D = r.deltas || [], s = r.stats || {}; const longest = D.slice().sort((a, b) => b - a);
    Object.assign(m, { phoneFps: s.fps, phoneP99: s.p99Ms, phoneWorst: s.worstMs, phoneSlowPct: +(100*D.filter(x => x > 34).length/Math.max(1, D.length)).toFixed(2), phoneLongest3: longest.slice(0, 3).join('/'), phoneDone: r.done }); }
  catch (err) { m.phoneError = p.out.slice(-300); }
  const s = run([path.join(T, 'subs-phone-probe.js'), site, String(RATE)]), so = s.out;
  const half = name => { const line = (so.split('\n').find(l => l.trim().startsWith(name + ':')) || ''), next = so.split('\n')[so.split('\n').indexOf(line) + 1] || '';
    return { tap: num(/first frame (\d+) ms/, line), fps: num(/(\d+(?:\.\d+)?) frames a second/, line), p99: num(/slowest 1% (\d+(?:\.\d+)?)/, line), worst: num(/worst (\d+(?:\.\d+)?) ms/, line),
      heap0: num(/heap (\d+(?:\.\d+)?) MB at the tap/, line), heap1: num(/(\d+(?:\.\d+)?) MB after the minute/, line), slowPct: num(/\((\d+(?:\.\d+)?)%\)/, next) }; };
  const h1 = half('first half'), h2 = half('second half');
  Object.assign(m, { tapFirstHalf: h1.tap, tapSecondHalf: h2.tap, h1Fps: h1.fps, h1P99: h1.p99, h1Worst: h1.worst, h1SlowPct: h1.slowPct, h2Fps: h2.fps, h2P99: h2.p99, h2Worst: h2.worst, h2SlowPct: h2.slowPct,
    heapAtFirstTap: h1.heap0, heapAfterFirst: h1.heap1, heapAfterSecond: h2.heap1, heapEnd: num(/heap at the end: (\d+(?:\.\d+)?) MB/, so) });
  if (h1.tap === null) m.subsPhoneError = so.slice(-300);
  const u = run([path.join(T, 'menu-probe.js'), site, String(RATE), '--json']);
  try { const r = JSON.parse(u.out.trim().split('\n').pop()); for (const [k, v] of Object.entries(r.median)) m['menu: ' + k] = v; if (r.fails.length) m.menuFails = r.fails.join('; '); }
  catch (err) { m.menuError = u.out.slice(-300); }
  return m;
}
const results = { [LABELS[0]]: [], [LABELS[1]]: [] }, started = new Date().toISOString();
for (let r = 1; r <= RUNS; r++){
  const order = r % 2? [0, 1] : [1, 0];
  for (const i of order){ const t0 = Date.now(); const m = measure(SITES[i]); m.round = r; m.seconds = Math.round((Date.now() - t0)/1000); results[LABELS[i]].push(m);
    console.error(`round ${r} ${LABELS[i]}: calibration ${m.calib} ms, ${m.seconds} s`); }
}
const med = a => { const b = a.filter(x => typeof x === 'number').sort((x, y) => x - y); return b.length? b[b.length >> 1] : null; };
const keys = [...new Set([...results[LABELS[0]], ...results[LABELS[1]]].flatMap(Object.keys))].filter(k => !['round', 'seconds'].includes(k));
const summary = {};
for (const k of keys){ const a = results[LABELS[0]].map(x => x[k]), b = results[LABELS[1]].map(x => x[k]);
  if (!a.concat(b).some(x => typeof x === 'number')){ summary[k] = { [LABELS[0]]: a, [LABELS[1]]: b }; continue; }
  const nums = v => v.filter(x => typeof x === 'number'); const ma = med(a), mb = med(b);
  summary[k] = { [LABELS[0]]: { median: ma, low: Math.min(...nums(a)), high: Math.max(...nums(a)) }, [LABELS[1]]: { median: mb, low: Math.min(...nums(b)), high: Math.max(...nums(b)) },
    diffPct: (ma && mb !== null)? +((mb - ma)/ma*100).toFixed(1) : null }; }
const report = { started, finished: new Date().toISOString(), sites: { [LABELS[0]]: SITES[0], [LABELS[1]]: SITES[1] }, runs: RUNS, rate: RATE, summary, results };
if (OUT) fs.writeFileSync(OUT, JSON.stringify(report, null, 1));
const f = x => x === null || x === undefined? '-' : String(x);
console.log(`baseline: ${LABELS[0]} = ${SITES[0]}, ${LABELS[1]} = ${SITES[1]}; ${RUNS} runs each, alternating; phone processor slowed ${RATE}x`);
console.log(`${'measure'.padEnd(34)} ${(LABELS[0] + ' median (low-high)').padEnd(26)} ${(LABELS[1] + ' median (low-high)').padEnd(26)} B against A`);
for (const [k, s] of Object.entries(summary)){ if (!s.diffPct && s.diffPct !== 0 && !(s[LABELS[0]] && s[LABELS[0]].median !== undefined)){ console.log(`${k.padEnd(34)} ${JSON.stringify(s).slice(0, 120)}`); continue; }
  const c = x => `${f(x.median)} (${f(x.low)}-${f(x.high)})`; console.log(`${k.padEnd(34)} ${c(s[LABELS[0]]).padEnd(26)} ${c(s[LABELS[1]]).padEnd(26)} ${s.diffPct === null? '-' : (s.diffPct > 0? '+' : '') + s.diffPct + '%'}`); }
