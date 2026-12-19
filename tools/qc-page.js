'use strict';
// Stage Q, Q-c1 (John, 18 December 2026, 19:01, MATCHDAY-STAGE-Q-C-DECISIONS.md): the page half of the controlled benchmark that
// tools/qc-bench.js runs. It measures, in a real browser at the size of John's Galaxy S23 Ultra (384x692 at a pixel ratio of 3.75)
// with the processor slowed RATE times, the measures of the Q-c plan that the existing probes do not take, on the build John's
// customers get (soccer-manager-91.html, the substitution rules off):
//   start-up    from opening the page to the title screen, and to the match art being ready
//   Pre-match   Play the match to the Pre-match screen painted; Back to club to Home painted; and a check that looking at the
//               Pre-match screen and going back changes nothing (the saved game, the store and the game state are compared)
//   watching    Watch the match, chosen at once, from the tap to the first picture of the match: COLD (the first match after
//               the page was opened) and WARM (the next week's match). Each is split into its parts (the week played, the
//               match's presentation, its scene, the view and its first frame), with the scenes and timelines built counted
//   transitions the longest frames and the tasks of 50 ms or more from the tap to ten seconds after the first picture, and in
//               the taps after the match (Skip, Full time, Continue, the week's close), which are planned transitions
//   text match  Text, from the tap to the first line of commentary shown
//   instant     Instant result, from the tap to the result screen painted
//   Money       Club, Money: Summary, Forecast and Statement, each from the tap to painted (three rounds, the median)
//   memory      the page's memory (the JavaScript heap after a full clean-up, and the page's elements) after start-up, after
//               the first match was built, at its highest while the first match played, and after each of 20 matches watched
//               in a row; with the caches' contents beside it (player pictures held and their bytes, the players' sheets),
//               so that a cache filling up can be told apart from a leak. Before it, a run of 12 weeks with no clean-up forced records
//               the scene of each match, which shows how the match code speeds up in the browser as it is used (from Q-c2: a
//               forced clean-up slows the next builds, so none is forced where time is measured)
// Everything is from fixed seeds (the page's random numbers seeded), so every run does the same work.
// SAFEGUARDS: the page runs in a fresh browser profile of its own on this machine (it can never see a saved game of John's);
// usage events and the leaderboard are switched off in that profile before the page starts, the browser's beacon is disabled,
// and every request to a host other than 127.0.0.1 is refused and counted (the report shows the count, which should be 0).
//   node tools/qc-page.js <site dir> [--file soccer-manager-91.html] [--rate 6] [--matches 20] [--scenes 12] [--seed 91] [--json out.json]
//                         [--browser-arg <a Chromium switch>]   (for diagnosis only; qc-bench never passes one)
// Exit code 1 if a step fails, the page has errors, or a request beyond 127.0.0.1 was attempted.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const SITE = path.resolve(argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--'))) || '.');
const ARGS = argv.filter((a, i) => argv[i - 1] === '--browser-arg');   // (for diagnosis only, never in qc-bench: for example --browser-arg --js-flags=--no-flush-bytecode)
const DUMP = opt('dump', '');   // (diagnosis only: --dump <file> keeps the matches captured in the run of 20, to build again elsewhere)
const FILE = opt('file', 'soccer-manager-91.html'), RATE = +opt('rate', 6), MATCHES = +opt('matches', 20), SCENES = +opt('scenes', 12), SEED = +opt('seed', 91), JSON_OUT = opt('json', '');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/' + FILE; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const med = a => { const b = a.filter(x => typeof x === 'number').sort((x, y) => x - y); return b.length? b[b.length >> 1] : null; };
const r1 = x => x === null || x === undefined? null : Math.round(x*10)/10;
// before any of the page's own code: seeded random numbers, usage events and the leaderboard off, no beacon, and the recorders
const INIT = seed => {
  let a = seed >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); localStorage.setItem('sm91-nick-skipped', '1'); } catch (e) {}
  try { if (navigator.sendBeacon) navigator.sendBeacon = () => false; } catch (e) {}
  const Q = window.__qc = { tasks: [], beats: [], beating: false, marks: [] };
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) Q.tasks.push({ t: +e.startTime.toFixed(1), d: +e.duration.toFixed(1) }); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
  // a heartbeat: one animation frame after another while a window is being measured, so a frame the page holds up (building a
  // match in a timer, say, when nothing else asks for frames) is seen as the gap it really is
  Q.beat = on => { Q.beating = on; if (!on) return; const raf = window.requestAnimationFrame.bind(window); const tick = ts => { if (!Q.beating) return; Q.beats.push(ts); raf(tick); }; raf(tick); };
  Q.mark = k => Q.marks.push({ k, t: performance.now() });
};
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  const outside = []; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => { outside.push(route.request().url().split('?')[0]); route.abort(); });
  await ctx.addInitScript(INIT, SEED);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  const cdp = await ctx.newCDPSession(page); await cdp.send('Performance.enable');
  const throttle = async on => cdp.send('Emulation.setCPUThrottlingRate', { rate: on && RATE > 1? RATE : 1 });
  const heap = async gc => { if (gc){ await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); }
    const h = await cdp.send('Runtime.getHeapUsage'); const d = await cdp.send('Memory.getDOMCounters').catch(() => ({}));
    const caches = await page.evaluate(() => { const A = window.Matchday && window.Matchday.isoAssets, P = window.Matchday && window.Matchday.isoSprites; const h = A && A.held? A.held() : null, s = A && A.sheetsHeld? A.sheetsHeld() : null;
      return { pictures: h? h.pictures : null, pictureMB: h? +(h.bytes/1048576).toFixed(1) : null, sheetImages: s? s.images : null, sheetMPixels: s? +(s.pixels/1e6).toFixed(1) : null, sheetCopiesMB: s? +(s.copies/1048576).toFixed(1) : null,
        textures: A && A.cacheSize? A.cacheSize() : null, sprites: P && P.cacheSize? P.cacheSize() : null }; });
    return Object.assign({ heapMB: +(h.usedSize/1048576).toFixed(1), heapTotalMB: +(h.totalSize/1048576).toFixed(1), nodes: d.nodes === undefined? null : d.nodes, listeners: d.jsEventListeners === undefined? null : d.jsEventListeners }, caches); };
  const fails = [], out = { build: null, rate: RATE, seed: SEED, file: FILE };
  // tap a control and wait until done(S) holds, then two frames (so the screen has been painted), as tools/menu-probe.js does
  const tap = (sel, doneSrc, timeout = 120000) => page.evaluate(async ({ sel, doneSrc, timeout }) => {
    const A = window.__sm91, done = new Function('S', 'return (' + doneSrc + ')'); const el = document.querySelector(sel); if (!el) return { err: 'no ' + sel + ' on ' + A.S.screen };
    const t0 = performance.now(); el.click();
    for (;;){ if (done(A.S)) break; if (performance.now() - t0 > timeout) return { err: 'timed out: ' + sel }; await new Promise(r => setTimeout(r, 1)); }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return { ms: +(performance.now() - t0).toFixed(1), t0 };
  }, { sel, doneSrc, timeout });
  const take = (k, r) => { if (!r || r.err){ fails.push(k + ': ' + (r? r.err : 'no answer')); return null; } return r.ms; };
  // back to Home through the game's own buttons, whatever screen the week has reached
  const home = async () => { for (let i = 0; i < 60; i++){ const s = await page.evaluate(() => window.__sm91.S.screen); if (s === 'home') return true;
      const sel = await page.evaluate(() => { for (const k of ['md-skip', 'mt-skip', 'md-fulltime', 'md-continue', 'continue-week', 'home']){ const el = document.querySelector(`[data-a="${k}"]`); if (el && !el.disabled) return `[data-a="${k}"]`; } return null; });
      if (sel) await page.click(sel).catch(() => {}); await sleep(sel === '[data-a="md-skip"]' || sel === '[data-a="mt-skip"]'? 600 : 250); }
    fails.push('could not get back to Home'); return false; };
  // ---- start-up
  await page.goto(URL);
  await page.waitForSelector('[data-a="setup"]', { timeout: 60000 });
  out.startupMs = r1(await page.evaluate(() => performance.now()));
  out.build = await page.evaluate(() => window.__sm91.version);
  await sleep(500); out.memStartup = await heap(true);
  await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('Bench'); await page.click('[data-a="start"]'); await sleep(500);
  if (await page.$('[data-a="preseason"]')){ for (const s of ['[data-a="preseason"]', '[data-a="sponsor"]', '[data-a="tickets"][data-m="12"]', '[data-a="home"]']){ if (await page.$(s)) await page.click(s); await sleep(150); } }
  out.artReadyMs = r1(await page.waitForFunction(() => { const A = window.Matchday.isoAssets; const st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false;
    return !A.planeState || [16, 12].every(s => ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0); }, null, { timeout: 120000 }).then(() => page.evaluate(() => performance.now())));
  // the counters around the match's building: capture, timeline, scene, the view and its first picture, the match screen opening
  await page.evaluate(() => { const MD = window.Matchday, Q = window.__qc; Q.ev = [];
    const wrap = (obj, k, name) => { const f = obj[k]; obj[k] = function(){ const t0 = performance.now(); const r = f.apply(this, arguments); Q.ev.push({ k: name, t: t0, d: performance.now() - t0 }); return r; }; };
    wrap(MD, 'capture', 'capture'); Q.caps = []; { const c0 = MD.capture; MD.capture = function(){ const r = c0.apply(this, arguments); if (Q.keepCaps) try { Q.caps.push(JSON.stringify(r)); } catch (e) {} return r; }; } if (MD.captureFirstHalf) wrap(MD, 'captureFirstHalf', 'capture first half'); wrap(MD, 'withTimeline', 'timeline'); wrap(MD, 'createScene', 'scene');
    const def = MD.renderers.isometric, make = def.create; def.create = function(o){ const t0 = performance.now(); const r = make.apply(this, arguments); Q.ev.push({ k: 'view', t: t0, d: performance.now() - t0 });
      const orig = r.render.bind(r); let first = true; r.render = (s, h) => { if (!first) return orig(s, h); first = false; const t1 = performance.now(); const x = orig(s, h); Q.ev.push({ k: 'first frame', t: t1, d: performance.now() - t1 }); return x; }; return r; };
    const mainEl = document.getElementById('main'); new MutationObserver(() => { if (mainEl.dataset.s) Q.ev.push({ k: 'screen ' + mainEl.dataset.s, t: performance.now(), d: 0 }); }).observe(mainEl, { attributes: true, attributeFilter: ['data-s'] }); });
  await throttle(true);
  // ---- the Pre-match screen, and the check that it changes nothing
  const snap = () => page.evaluate(() => { const A = window.__sm91, h = s => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return (x >>> 0).toString(16) + ':' + s.length; };
    const store = []; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); store.push(k + '=' + localStorage.getItem(k)); } store.sort();
    return { state: h(JSON.stringify(A.S.state)), store: h(store.join('\n')) }; });
  const before = await snap();
  out.playToPrematch = [take('Play to the Pre-match screen', await tap('[data-a="play"]', "S.screen==='prematch'"))];
  out.prematchBack = take('Back to club', await tap('[data-a="pm-back"]', "S.screen==='home'"));
  const after = await snap(); out.prematchChangesNothing = before.state === after.state && before.store === after.store; if (!out.prematchChangesNothing) fails.push('the Pre-match screen and Back to club changed the game or the store');
  // ---- watching, cold and warm
  const watch = async label => {
    out.playToPrematch.push(take('Play to the Pre-match screen', await tap('[data-a="play"]', "S.screen==='prematch'")));
    await page.evaluate(() => { const Q = window.__qc; Q.ev.length = 0; Q.beats.length = 0; Q.tasks.length = 0; Q.beat(true); });
    const peak = { heapMB: 0 }; let sampling = true; const sampler = (async () => { while (sampling){ const h = await cdp.send('Runtime.getHeapUsage').catch(() => null); if (h) peak.heapMB = Math.max(peak.heapMB, +(h.usedSize/1048576).toFixed(1)); await sleep(250); } })();
    const r = await tap('[data-a="pm-watch"]', "S.md && S.md.viewer && S.md.viewer.renderer && !S.md.viewer.building");
    await page.waitForFunction(() => window.__qc.ev.some(e => e.k === 'first frame'), null, { timeout: 120000 }).catch(() => fails.push(label + ': no first picture'));
    await sleep(10000);   // ten seconds of the match after the first picture: the opening of the match is part of the transition
    const W = await page.evaluate(t0 => { const Q = window.__qc; Q.beat(false); const ev = Q.ev.map(e => ({ k: e.k, t: +(e.t - t0).toFixed(1), d: +e.d.toFixed(1) }));
      const ff = ev.find(e => e.k === 'first frame'); const end = ff? ff.t + ff.d : null; const B = Q.beats.map(t => t - t0);
      const gaps = []; for (let i = 1; i < B.length; i++) gaps.push({ at: +B[i - 1].toFixed(0), d: +(B[i] - B[i - 1]).toFixed(1) });
      return { ev, firstPicture: end, gapsToFirst: gaps.filter(g => end === null || g.at < end).sort((a, b) => b.d - a.d).slice(0, 5), gapsAfter: gaps.filter(g => end !== null && g.at >= end).map(g => g.d),
        tasks: Q.tasks.filter(x => x.t >= t0).map(x => ({ at: +(x.t - t0).toFixed(0), d: x.d })) }; }, r && r.t0);
    sampling = false; await sampler;
    const part = k => { const e = W.ev.find(x => x.k === k); return e? e.d : null; }, at = k => { const e = W.ev.find(x => x.k === k); return e? e.t : null; };
    const after = W.gapsAfter.slice().sort((a, b) => b - a);
    const res = { tapToFirstPicture: r1(W.firstPicture), weekPlayedUntilScreen: r1(at('capture')), capture: r1(part('capture')), timeline: r1(part('timeline')), scene: r1(part('scene')), view: r1(part('view')), firstFrame: r1(part('first frame')),
      screenOpen: r1(at('screen matchview')), scenesBuilt: W.ev.filter(e => e.k === 'scene').length, timelinesBuilt: W.ev.filter(e => e.k === 'timeline').length,
      longestFramesBeforeFirstPicture: W.gapsToFirst.map(g => g.d), worstFrameNext10s: r1(after[0] || null), framesOver100msNext10s: after.filter(x => x > 100).length, framesOver250msNext10s: after.filter(x => x > 250).length,
      slowShareNext10s: after.length? +(100*after.filter(x => x > 34).length/after.length).toFixed(1) : null, tasks: W.tasks, peakHeapMB: peak.heapMB, events: W.ev };
    if (W.firstPicture === null) fails.push(label + ': the first picture was not seen');
    return res; };
  out.cold = await watch('cold');
  // (Q-c2, 19 December 2026: no clean-up is forced here any more. A clean-up forced through the browser's developer tools slows the
  // match code's next builds (shown in Q-c2: the run of 20 took about twice as long with one after each match), so from Q-c2
  // the timing measures are taken with none forced, and memory is measured with forced clean-ups in a run of its own)
  out.memAfterFirstBuild = await heap(false); out.memPeakFirstMatch = { heapMB: out.cold.peakHeapMB };
  // the taps after the match: planned transitions
  const trans = {};
  await page.evaluate(() => { const Q = window.__qc; Q.beats.length = 0; Q.tasks.length = 0; Q.beat(true); });
  trans.skip = take('Skip', await tap('[data-a="md-skip"]', "!!document.querySelector('[data-a=\"md-fulltime\"]')"));
  trans.fullTime = take('Full time', await tap('[data-a="md-fulltime"]', "S.screen==='matchresult'"));
  trans.continue = take('Continue', await tap('[data-a="md-continue"]', "S.screen==='weekdone'"));
  trans.closeWeek = take("the week's close", await tap('[data-a="continue-week"]', "S.screen==='home'"));
  Object.assign(trans, await page.evaluate(() => { const Q = window.__qc; Q.beat(false); const g = []; for (let i = 1; i < Q.beats.length; i++) g.push(Q.beats[i] - Q.beats[i - 1]); g.sort((a, b) => b - a);
    return { worstFrame: g.length? +g[0].toFixed(1) : null, tasks: Q.tasks.map(x => x.d) }; }));
  out.afterMatch = trans;
  if (!(await home())) throw new Error('lost');
  out.warm = await watch('warm');
  await home();
  // ---- the text match
  out.playToPrematch.push(take('Play to the Pre-match screen', await tap('[data-a="play"]', "S.screen==='prematch'")));
  out.textFirstLine = take('Text to the first line', await tap('[data-a="pm-text"]', "!!document.querySelector('#mt-feed .mt-l')"));
  await home();
  // ---- instant result
  out.playToPrematch.push(take('Play to the Pre-match screen', await tap('[data-a="play"]', "S.screen==='prematch'")));
  out.instant = take('Instant result', await tap('[data-a="pm-instant"]', "S.screen==='matchresult'"));
  await home();
  // ---- the Money views
  const money = { summary: [], forecast: [], statement: [] };
  for (let round = 0; round < 3; round++){
    take('Club', await tap('#nav [data-nav="club"]', "S.screen==='club'"));
    for (const v of ['forecast', 'statement', 'summary']) money[v].push(take('Money ' + v, await tap(`[data-a="mview"][data-v="${v}"]`, v === 'summary'? "!S.tab.mview" : `S.tab.mview==='${v}'`)));
    take('Home', await tap('#nav [data-nav="home"]', "S.screen==='home'")); }
  out.money = { summary: med(money.summary), forecast: med(money.forecast), statement: med(money.statement) };
  // ---- two runs of matches in a row (the processor at full speed). First the scene of each match, with no clean-up forced: how
  // the match code speeds up as it is used. Then memory: a clean-up forced after each match, the heap and the caches read.
  await throttle(false);
  const runOf = async (withMemory, count) => { const list = [];
    for (let i = 0; i < count; i++){
      if (take('Play', await tap('[data-a="play"]', "S.screen!=='home'")) === null) break;
      await page.evaluate(() => { window.__qc.ev.length = 0; });
      if (await page.$('[data-a="pm-watch"]')){
        take('Watch', await tap('[data-a="pm-watch"]', "S.md && S.md.viewer && S.md.viewer.renderer && !S.md.viewer.building")); await sleep(1500); }
      const sc = await page.evaluate(() => { const e = window.__qc.ev.find(x => x.k === 'scene'); return e? +e.d.toFixed(0) : null; });
      if (!(await home())) break;
      const m = withMemory? await heap(true) : {}; m.week = await page.evaluate(() => window.__sm91.S.state.season + '/' + window.__sm91.S.state.week); m.sceneMs = sc; list.push(m); }
    return list; };
  if (DUMP) await page.evaluate(() => { window.__qc.keepCaps = true; });
  out.sceneSeries = await runOf(false, SCENES);   // (12 weeks, so that the two runs fit in the season: 4 + 12 + 20 weeks of 42)
  if (DUMP) await page.evaluate(() => { window.__qc.keepCaps = false; });
  const series = await runOf(true, MATCHES);
  out.memSeries = series;
  if (DUMP){ const caps = await page.evaluate(() => window.__qc.caps); fs.writeFileSync(DUMP, '[' + caps.join(',') + ']'); }
  if (series.length >= 10){ const tail = series.slice(-10), xs = tail.map((_, i) => i), ys = tail.map(m => m.heapMB), mx = (xs.length - 1)/2, my = ys.reduce((a, b) => a + b, 0)/ys.length;
    out.memSlopeKBPerMatchLast10 = +(1024*xs.reduce((s, x, i) => s + (x - mx)*(ys[i] - my), 0)/xs.reduce((s, x) => s + (x - mx)*(x - mx), 0)).toFixed(0); }
  out.outsideRequests = outside.length; out.outsideHosts = [...new Set(outside.map(u => { try { return new globalThis.URL(u).host; } catch (e) { return u; } }))];
  out.errors = errors; out.fails = fails;
  out.playToPrematchMedian = med(out.playToPrematch);
  await browser.close(); server.close();
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out, null, 1));
  // ---- the report
  const f = x => x === null || x === undefined? '-' : x;
  console.log(`qc-page: ${out.build}, ${FILE}, processor slowed ${RATE}x, seed ${SEED}; start-up ${out.startupMs} ms to the title, art ready at ${out.artReadyMs} ms`);
  console.log(`  Play to the Pre-match screen ${out.playToPrematch.join(', ')} ms (median ${out.playToPrematchMedian}); Back to club ${out.prematchBack} ms; Pre-match changes nothing: ${out.prematchChangesNothing}`);
  for (const k of ['cold', 'warm']){ const w = out[k]; console.log(`  Watch, ${k}: tap to first picture ${f(w.tapToFirstPicture)} ms = the week played ${f(w.weekPlayedUntilScreen)}, capture ${f(w.capture)}, timeline ${f(w.timeline)}, scene ${f(w.scene)}, view ${f(w.view)}, first frame ${f(w.firstFrame)} (scenes built ${w.scenesBuilt}, timelines ${w.timelinesBuilt})`);
    console.log(`     longest frames before the first picture ${w.longestFramesBeforeFirstPicture.join(', ')} ms; next 10 s: worst ${f(w.worstFrameNext10s)} ms, over 100 ms ${w.framesOver100msNext10s}, over 250 ms ${w.framesOver250msNext10s}, slower than 30 a second ${f(w.slowShareNext10s)}%; peak heap ${w.peakHeapMB} MB`); }
  console.log(`  after the match: Skip ${f(trans.skip)}, Full time ${f(trans.fullTime)}, Continue ${f(trans.continue)}, the week's close ${f(trans.closeWeek)} ms; worst frame in them ${f(trans.worstFrame)} ms`);
  console.log(`  Text to the first line ${f(out.textFirstLine)} ms; Instant result ${f(out.instant)} ms; Money: Summary ${f(out.money.summary)}, Forecast ${f(out.money.forecast)}, Statement ${f(out.money.statement)} ms`);
  const m = x => `${x.heapMB} MB heap, ${x.nodes} elements, ${x.pictures} pictures (${x.pictureMB} MB), ${x.sheetImages} sheets`;
  console.log(`  memory: start-up ${m(out.memStartup)}; after the first match built (no clean-up forced) ${m(out.memAfterFirstBuild)}; peak in the first match ${out.memPeakFirstMatch.heapMB} MB`);
  if (out.sceneSeries.length) console.log(`  the scene of each of ${out.sceneSeries.length} matches in a row, no clean-up forced (full speed): ${out.sceneSeries.map(x => x.sceneMs === null? '-' : x.sceneMs).join(', ')} ms`);
  if (series.length) console.log(`  after ${series.length} matches watched in a row: ${series.map(x => x.heapMB).join(', ')} MB; ${m(series[series.length - 1])}; trend over the last 10: ${f(out.memSlopeKBPerMatchLast10)} KB a match`);
  console.log(`  requests beyond 127.0.0.1: ${out.outsideRequests}${out.outsideRequests? ' (' + out.outsideHosts.join(', ') + ', all refused)' : ''}; page errors ${errors.length}; failed steps ${fails.length}${fails.length? ': ' + fails.join('; ') : ''}`);
  process.exit(errors.length || fails.length || outside.length? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
