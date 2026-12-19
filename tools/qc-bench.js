'use strict';
// Stage Q, Q-c1 (John, 18 December 2026, 19:01, MATCHDAY-STAGE-Q-C-DECISIONS.md, decision C1): THE CONTROLLED BENCHMARK for Q-c.
// One runner takes every measure of the Q-c plan (MATCHDAY-STAGE-Q-C-PLAN.md, section 3) in one sitting, for two builds or more,
// alternately, so that a machine growing busier or quieter cannot favour either:
//   - each build is a built site directory (python3 build.py, then PREVIEW=subs python3 build.py, then python3 build.py again, so
//     that it holds the customer game, the development file and the rules-on preview);
//   - the first build named is the REFERENCE (in Q-c, the Q-b5f build); every other build is compared with it;
//   - rounds: in each round every build is measured once, in a rotating order; five rounds or more, reporting for each measure the
//     median and the slowest tenth of the rounds, the lowest and highest, and the difference from the reference in per cent;
//   - every measure runs in a process of its own, on fixed seeds; the machine's speed (the calibration of Q-a) is recorded with
//     every run, and the machine's load before it, so a run on a slow moment can be seen for what it is;
//   - the set of matches built is FIXED (tools/qc-fixture.js, made once from the reference build), so a rule change can never move
//     the benchmark.
// What each part measures, and on which file:
//   node   tools/qc-node.js (the customer rules, the fixed 40 matches: the first match of a fresh process (COLD) and the set built
//          again (WARM), the timeline and the scene apart; the rules-on halves), tools/qc-node.js --stopwatch (the regression's own
//          setup stopwatch, its method unchanged, beside the controlled figures), tools/qa-baseline-node.js (unchanged: a week in
//          the engine, saving and loading, the saved game's size)
//   page   tools/qc-page.js on the CUSTOMER game at the Galaxy's size, the processor at full speed (the machine's calibration is
//          close to the Galaxy's: 81.6 against 80.1 ms at Q-a): start-up, Play to the Pre-match screen and its check that nothing
//          changes, Watch chosen at once COLD and WARM to the first picture (split into its parts), the text match's first line,
//          instant result, the taps after the match, the Money views, memory over 20 matches in a row
//   phone  tools/phone-probe.js (unchanged; the six-times-slowed phone stand-in and its 1% gate) on the DEVELOPMENT file, which it
//          needs for the game's own measuring screen
//   subs   tools/subs-phone-probe.js and tools/subs-perf-page.js (unchanged) on the RULES-ON PREVIEW: tap to first picture for each
//          half, frames, memory; Play to half-time and Keep the team to matchday
//   menu   tools/menu-probe.js (unchanged, six times slowed, as its earlier figures) on the customer game: the bottom bar, the
//          season's statistics, Saves, saving and loading a slot, Play to the Pre-match screen, Instant result
// SAFEGUARDS: every browser runs in a fresh profile of its own on this machine and refuses any host but 127.0.0.1; nothing is
// sent anywhere and no saved game outside the benchmark's own browser profile can be reached. RUN IT ALONE: never beside the
// regression or another heavy job (the machine has two cores).
//   node tools/qc-bench.js --build ref=<site> [--build new=<site> ...] [--rounds 5] [--parts node,page,phone,subs,menu]
//                          [--fixture <file>] --out <directory outside the repository>
const { spawnSync } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const BUILDS = []; argv.forEach((a, i) => { if (a === '--build'){ const [label, dir] = argv[i + 1].split('='); BUILDS.push({ label, dir: path.resolve(dir) }); } });
const ROUNDS = +opt('rounds', 5), PARTS = opt('parts', 'node,page,phone,subs,menu').split(','), OUT = opt('out', null);
if (!BUILDS.length || !OUT){ console.error('usage: node tools/qc-bench.js --build ref=<site> [--build new=<site>] [--rounds 5] [--parts ...] --out <dir>'); process.exit(2); }
const REPO = path.resolve(__dirname, '..'); if (path.resolve(OUT).startsWith(REPO + path.sep)){ console.error('the output directory must be outside the repository'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
for (const b of BUILDS) for (const f of ['soccer-manager-91.html', 'soccer-manager-91-dev.html', 'soccer-manager-91-subs-preview.html', 'engine.js'])
  if (PARTS.some(p => p !== 'node') || f === 'engine.js') if (!fs.existsSync(path.join(b.dir, f))){ console.error(`${b.label}: ${f} is missing in ${b.dir} (build it first)`); process.exit(2); }
const T = __dirname, ENV = Object.assign({}, process.env, { PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers' });
const run = (args, timeout = 1200000) => { const t0 = Date.now(); const r = spawnSync(process.execPath, args, { encoding: 'utf8', timeout, maxBuffer: 64 << 20, env: ENV }); return { code: r.status, out: (r.stdout || '') + (r.stderr || ''), s: Math.round((Date.now() - t0)/1000) }; };
const lastJson = s => { const l = s.trim().split('\n').reverse().find(x => x.trim().startsWith('{')); return l? JSON.parse(l) : null; };
const num = (re, s) => { const m = re.exec(s); return m? +m[1] : null; };
// ---- the fixed set of matches, made once from the reference
const FIXTURE = opt('fixture', path.join(OUT, 'fixture.json'));
if (PARTS.includes('node') && !fs.existsSync(FIXTURE)){ const r = run([path.join(T, 'qc-fixture.js'), BUILDS[0].dir, FIXTURE]); console.error(r.out.trim()); if (r.code){ process.exit(1); } }
// the development file served as index.html, as tools/phone-probe.js asks
const stage = b => { const d = path.join(OUT, 'stage', b.label); fs.mkdirSync(d, { recursive: true }); const l = path.join(d, 'index.html'); try { fs.unlinkSync(l); } catch (e) {} fs.symlinkSync(path.join(b.dir, 'soccer-manager-91-dev.html'), l); return d; };
function measure(b, round){
  const m = {}, notes = [];
  const add = (prefix, o) => { for (const [k, v] of Object.entries(o || {})) if (typeof v === 'number') m[prefix + k] = v; };
  if (PARTS.includes('node')){
    let r = run([path.join(T, 'qc-node.js'), b.dir, '--stopwatch']); try { m['stopwatch (test-phase25 method)'] = lastJson(r.out).stopwatch; } catch (e) { notes.push('stopwatch: ' + r.out.slice(-200)); }
    r = run([path.join(T, 'qc-node.js'), b.dir, FIXTURE]);
    try { const j = lastJson(r.out); m.calib = j.calib; m['setup cold: first match, total'] = j.coldFirst.total; m['setup cold: first match, scene'] = j.coldFirst.scene;
      m['setup: 40 matches, first pass mean'] = j.firstPassMean; m['setup warm: median'] = j.warm.total.median; m['setup warm: slowest tenth'] = j.warm.total.slowestTenth;
      m['setup warm: timeline median'] = j.warm.timeline.median; m['setup warm: scene median'] = j.warm.scene.median;
      for (const [k, v] of Object.entries(j.byKind)) m['setup warm: ' + k] = v;
      m['rules on: first half median'] = j.firstHalf.median; m['rules on: first half slowest tenth'] = j.firstHalf.slowestTenth;
      m['rules on: whole match for the second half median'] = j.wholeForSecondHalf.median; m['rules on: whole for second half slowest tenth'] = j.wholeForSecondHalf.slowestTenth;
    } catch (e) { notes.push('qc-node: ' + r.out.slice(-300)); }
    r = run([path.join(T, 'qa-baseline-node.js'), b.dir]);
    try { const j = lastJson(r.out); m['calib (second)'] = j.calib; for (const k of ['weekOff', 'weekOn', 'saveBefore', 'loadBefore', 'saveHalf', 'loadHalf', 'sizeBeforeKb', 'sizeHalfKb', 'sizeBeforePackedKb', 'sizeHalfPackedKb']) m['engine: ' + k] = j[k]; }
    catch (e) { notes.push('qa-baseline-node: ' + r.out.slice(-300)); }
  }
  if (PARTS.includes('page')){
    const file = path.join(OUT, `page-${b.label}-${round}.json`); const r = run([path.join(T, 'qc-page.js'), b.dir, '--rate', '1', '--json', file]);
    try { const j = JSON.parse(fs.readFileSync(file, 'utf8'));
      Object.assign(m, { 'page: start-up to the title': j.startupMs, 'page: art ready': j.artReadyMs, 'page: Play to Pre-match (median)': j.playToPrematchMedian, 'page: Back to club': j.prematchBack,
        'page: Pre-match changes nothing (1 = yes)': j.prematchChangesNothing? 1 : 0, 'page: Text to first line': j.textFirstLine, 'page: Instant result': j.instant,
        'page: Money summary': j.money.summary, 'page: Money forecast': j.money.forecast, 'page: Money statement': j.money.statement,
        'page: after match, Skip': j.afterMatch.skip, 'page: after match, Full time': j.afterMatch.fullTime, 'page: after match, Continue': j.afterMatch.continue, "page: after match, the week's close": j.afterMatch.closeWeek, 'page: after match, worst frame': j.afterMatch.worstFrame,
        'memory: start-up heap MB': j.memStartup.heapMB, 'memory: after first match built MB (no clean-up forced from Q-c2)': j.memAfterFirstBuild.heapMB, 'memory: peak in first match MB': j.memPeakFirstMatch.heapMB,
        'memory: after 20 matches MB': j.memSeries.length? j.memSeries[j.memSeries.length - 1].heapMB : null, 'memory: trend last 10, KB a match': j.memSlopeKBPerMatchLast10,
        'memory: pictures held after 20 matches': j.memSeries.length? j.memSeries[j.memSeries.length - 1].pictures : null, 'memory: picture MB after 20 matches': j.memSeries.length? j.memSeries[j.memSeries.length - 1].pictureMB : null,
        'memory: elements after 20 matches': j.memSeries.length? j.memSeries[j.memSeries.length - 1].nodes : null, 'page: requests beyond 127.0.0.1': j.outsideRequests });
      { const sc = (j.sceneSeries || j.memSeries).map(x => x.sceneMs).filter(x => typeof x === 'number').slice(j.sceneSeries? -8 : -10).sort((a, b) => a - b); m['page: scene, matches 11 to 20 at full speed (median)'] = sc.length? sc[sc.length >> 1] : null; }   // (from Q-c2: the last ten weeks of the run of 12 with no clean-up forced; in Q-c1 it was the memory run, with clean-ups forced)
      for (const k of ['cold', 'warm']){ const w = j[k]; for (const f of ['tapToFirstPicture', 'weekPlayedUntilScreen', 'timeline', 'scene', 'firstFrame', 'scenesBuilt', 'worstFrameNext10s', 'peakHeapMB']) m[`watch ${k}: ${f}`] = w[f];
        m[`watch ${k}: longest frame before first picture`] = w.longestFramesBeforeFirstPicture[0]; }
      if (j.fails.length || j.errors.length) notes.push('page: ' + j.fails.concat(j.errors).join('; '));
    } catch (e) { notes.push('qc-page: ' + r.out.slice(-300)); }
  }
  if (PARTS.includes('phone')){
    const file = path.join(OUT, `phone-${b.label}-${round}.json`); const r = run([path.join(T, 'phone-probe.js'), stage(b), '6', file]);
    try { const j = JSON.parse(fs.readFileSync(file, 'utf8')), D = j.deltas || [], s = j.stats || {};
      Object.assign(m, { 'stand-in: frames a second': s.fps, 'stand-in: slowest 1% ms': s.p99Ms, 'stand-in: worst frame ms': s.worstMs, 'stand-in: share slower than 30 a second %': +(100*D.filter(x => x > 34).length/Math.max(1, D.length)).toFixed(2),
        'stand-in: frames over 250 ms': D.filter(x => x > 250).length }); if (!j.done) notes.push('phone-probe did not finish'); }
    catch (e) { notes.push('phone-probe: ' + r.out.slice(-300)); }
  }
  if (PARTS.includes('subs')){
    const r = run([path.join(T, 'subs-phone-probe.js'), b.dir, '6']), so = r.out, lines = so.split('\n');
    const half = name => { const i = lines.findIndex(l => l.trim().startsWith(name + ':')), line = lines[i] || '', next = lines[i + 1] || '';
      return { tap: num(/first frame (\d+) ms/, line), fps: num(/(\d+(?:\.\d+)?) frames a second/, line), worst: num(/worst (\d+(?:\.\d+)?) ms/, line), slowPct: num(/\((\d+(?:\.\d+)?)%\)/, next), heap: num(/(\d+(?:\.\d+)?) MB after the minute/, line) }; };
    const h1 = half('first half'), h2 = half('second half');
    Object.assign(m, { 'preview stand-in: tap to first picture, first half': h1.tap, 'preview stand-in: tap to first picture, second half': h2.tap, 'preview stand-in: worst frame, first half': h1.worst, 'preview stand-in: worst frame, second half': h2.worst,
      'preview stand-in: slower than 30 a second %, first half': h1.slowPct, 'preview stand-in: slower than 30 a second %, second half': h2.slowPct, 'preview stand-in: heap at the end MB': num(/heap at the end: (\d+(?:\.\d+)?) MB/, so) });
    if (h1.tap === null) notes.push('subs-phone-probe: ' + so.slice(-300));
    const p = run([path.join(T, 'subs-perf-page.js'), b.dir]), po = p.out;
    const ln = k => po.split('\n').find(l => l.startsWith(k)) || '';
    m['half-time, desktop: Play to half-time'] = num(/half-time screen (\d+) ms/, ln('desktop')); m['half-time, desktop: Keep the team to matchday'] = num(/to matchday (\d+) ms/, ln('desktop'));
    m['half-time, phone 4x: Play to half-time'] = num(/half-time screen (\d+) ms/, ln('phone')); m['half-time, phone 4x: Keep the team to matchday'] = num(/to matchday (\d+) ms/, ln('phone'));
    if (m['half-time, desktop: Play to half-time'] === null) notes.push('subs-perf-page: ' + po.slice(-300));
  }
  if (PARTS.includes('menu')){
    const r = run([path.join(T, 'menu-probe.js'), b.dir, '6', '--json']);
    try { const j = lastJson(r.out); for (const [k, v] of Object.entries(j.median)) m['menu stand-in: ' + k] = v; if (j.fails && j.fails.length) notes.push('menu: ' + j.fails.join('; ')); }
    catch (e) { notes.push('menu-probe: ' + r.out.slice(-300)); }
  }
  return { m, notes };
}
const started = new Date().toISOString(), results = Object.fromEntries(BUILDS.map(b => [b.label, []]));
const save = extra => fs.writeFileSync(path.join(OUT, 'qc-bench.json'), JSON.stringify(Object.assign({ started, builds: BUILDS, rounds: ROUNDS, parts: PARTS, fixture: FIXTURE, machine: { cores: os.cpus().length, model: (os.cpus()[0] || {}).model }, results }, extra || {}), null, 1));
for (let r = 1; r <= ROUNDS; r++){
  const order = BUILDS.map((_, i) => (i + r - 1) % BUILDS.length);
  for (const i of order){ const b = BUILDS[i], t0 = Date.now(), load = os.loadavg()[0];
    const { m, notes } = measure(b, r); m.round = r; m.seconds = Math.round((Date.now() - t0)/1000); m['machine load before'] = +load.toFixed(2);
    results[b.label].push({ m, notes }); save();
    console.error(`round ${r} ${b.label}: calibration ${m.calib} ms, load ${m['machine load before']}, ${m.seconds} s${notes.length? '; NOTES: ' + notes.join(' | ') : ''}`); }
}
// ---- the summary
const q = (a, p) => { const b = a.filter(x => typeof x === 'number').sort((x, y) => x - y); return b.length? b[Math.min(b.length - 1, Math.floor(b.length*p))] : null; };
const keys = [...new Set(Object.values(results).flatMap(rs => rs.flatMap(x => Object.keys(x.m))))].filter(k => !['round', 'seconds'].includes(k));
const summary = {};
for (const k of keys){ summary[k] = {}; for (const b of BUILDS){ const a = results[b.label].map(x => x.m[k]).filter(x => typeof x === 'number');
    summary[k][b.label] = { median: q(a, 0.5), slowestTenth: q(a, 0.9), low: a.length? Math.min(...a) : null, high: a.length? Math.max(...a) : null, n: a.length }; }
  const ref = summary[k][BUILDS[0].label].median; for (const b of BUILDS.slice(1)){ const v = summary[k][b.label].median; summary[k][b.label].diffPct = ref && v !== null? +((v - ref)/ref*100).toFixed(1) : null; } }
save({ finished: new Date().toISOString(), summary });
const f = x => x === null || x === undefined? '-' : String(x);
const lines = [`# Q-c benchmark, ${started.slice(0, 16)} to ${new Date().toISOString().slice(0, 16)} (UTC)`, '', `Builds: ${BUILDS.map(b => `${b.label} = ${b.dir}`).join('; ')}. ${ROUNDS} rounds, alternating. Parts: ${PARTS.join(', ')}. Times in ms unless named.`, '',
  `| Measure | ${BUILDS.map(b => `${b.label}: median (slowest tenth; low to high)`).join(' | ')} |${BUILDS.slice(1).map(b => ` ${b.label} against ${BUILDS[0].label} |`).join('')}`,
  `|---|${BUILDS.map(() => '---|').join('')}${BUILDS.slice(1).map(() => '---|').join('')}`];
for (const k of keys){ const s = summary[k]; lines.push(`| ${k} | ${BUILDS.map(b => `${f(s[b.label].median)} (${f(s[b.label].slowestTenth)}; ${f(s[b.label].low)} to ${f(s[b.label].high)})`).join(' | ')} |${BUILDS.slice(1).map(b => ` ${s[b.label].diffPct === null? '-' : (s[b.label].diffPct > 0? '+' : '') + s[b.label].diffPct + '%'} |`).join('')}`); }
const notes = Object.entries(results).flatMap(([l, rs]) => rs.flatMap(x => x.notes.map(n => `${l} round ${x.m.round}: ${n}`)));
if (notes.length) lines.push('', 'Notes:', ...notes.map(n => '* ' + n));
fs.writeFileSync(path.join(OUT, 'qc-bench.md'), lines.join('\n') + '\n'); console.log(lines.join('\n'));
