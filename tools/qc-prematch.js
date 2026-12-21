'use strict';
// Stage Q, Q-c2, step 4 (John, 19 December 2026, 12:01: "Please measure the benefit both when Watch is selected immediately and
// when the manager spends some time on the Pre-match screen", and the safeguards: "Text match, Instant result and Back to Club are
// not delayed"). The page half of step 4's measure, on the build John's customers get, in the same browser set-up as
// tools/qc-page.js (John's Galaxy S23 Ultra's screen, the processor slowed RATE times, fixed seeds):
//   for the FIRST match after the page was opened and the NEXT week's match: Play to the Pre-match screen, then Watch either at
//   once or after WAIT ms on the Pre-match screen; from the tap to the first picture and to moving playback (21 December), with the pictures' warm-up before the first
//   frame (and the crowd's part of it) and the first frame itself; how much of the preparation was done when Watch was tapped;
//   and the longest frame while the Pre-match screen was shown (the preparation must never hold up a frame noticeably)
//   then, with the preparation running (each tapped 60 ms after the Pre-match screen was painted): Back to club, Text to the
//   first line, and Instant result to the result screen
// The Q-b5f build (which prepares nothing on the Pre-match screen) is measured the same way for the comparison.
// SAFEGUARDS as tools/qc-page.js: a fresh browser profile of its own, usage events and the leaderboard off, no beacon, and every
// request to a host other than 127.0.0.1 refused and counted.
//   node tools/qc-prematch.js <site dir> [--wait 0] [--rate 6] [--seed 91] [--json out.json]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const SITE = path.resolve(argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--'))) || '.');
const FILE = 'soccer-manager-91.html', WAIT = +opt('wait', 0), RATE = +opt('rate', 6), SEED = +opt('seed', 91), JSON_OUT = opt('json', '');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/' + FILE; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r1 = x => x === null || x === undefined? null : Math.round(x*10)/10;
// (John, 21 December 2026, section 7: the time to moving playback as well as to the first picture.) Moving playback is taken
// as the first frame on which the match view's clock has started and the match time shown differs from the time it started at;
// a frame-loop watcher started just before Watch is tapped records it (performance.now(), so within one frame of the true start).
const MOVING_WATCH = () => { const Q = window.__qp; Q.moving = undefined; let base = null; const t1 = performance.now();
  const tick = () => { const A = window.__sm91, v = A && A.S.md && A.S.md.viewer;
    if (v && v.started && v.playback){ const st = v.playback.state(), sec = st.sceneSecond === undefined? st.matchSecond : st.sceneSecond;
      if (base === null) base = sec; else if (st.playing && sec !== base){ Q.moving = performance.now(); return; } }
    if (performance.now() - t1 > 60000){ Q.moving = null; return; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick); };
const INIT = seed => {
  let a = seed >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); localStorage.setItem('sm91-nick-skipped', '1'); } catch (e) {}
  try { if (navigator.sendBeacon) navigator.sendBeacon = () => false; } catch (e) {}
  const Q = window.__qp = { ev: [], beats: [], beating: false, idle: 0, timers: 0, counting: false };
  // (21 December 2026: with step 4 withdrawn, nothing should be scheduled while the Pre-match screen is up; counted here)
  if (window.requestIdleCallback){ const ric = window.requestIdleCallback.bind(window); window.requestIdleCallback = function(f, o){ if (Q.counting) Q.idle++; return ric(f, o); }; }
  { const st = window.setTimeout.bind(window); window.setTimeout = function(f, ms){ if (Q.counting) Q.timers++; return st.apply(null, arguments); }; }
  Q.beat = on => { Q.beating = on; if (!on) return; const raf = window.requestAnimationFrame.bind(window); const tick = ts => { if (!Q.beating) return; Q.beats.push(ts); raf(tick); }; raf(tick); };
};
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  const outside = []; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => { outside.push(route.request().url().split('?')[0]); route.abort(); });
  await ctx.addInitScript(INIT, SEED);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  const cdp = await ctx.newCDPSession(page);
  const fails = [], out = { build: null, wait: WAIT, rate: RATE, seed: SEED };
  const tap = (sel, doneSrc, timeout = 120000) => page.evaluate(async ({ sel, doneSrc, timeout }) => {
    const A = window.__sm91, done = new Function('S', 'return (' + doneSrc + ')'); const el = document.querySelector(sel); if (!el) return { err: 'no ' + sel + ' on ' + A.S.screen };
    const t0 = performance.now(); el.click();
    for (;;){ if (done(A.S)) break; if (performance.now() - t0 > timeout) return { err: 'timed out: ' + sel }; await new Promise(r => setTimeout(r, 1)); }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return { ms: +(performance.now() - t0).toFixed(1), t0 };
  }, { sel, doneSrc, timeout });
  const take = (k, r) => { if (!r || r.err){ fails.push(k + ': ' + (r? r.err : 'no answer')); return null; } return r.ms; };
  const home = async () => { for (let i = 0; i < 60; i++){ const s = await page.evaluate(() => window.__sm91.S.screen); if (s === 'home') return true;
      const sel = await page.evaluate(() => { for (const k of ['md-skip', 'mt-skip', 'md-fulltime', 'md-continue', 'continue-week', 'home']){ const el = document.querySelector(`[data-a="${k}"]`); if (el && !el.disabled) return `[data-a="${k}"]`; } return null; });
      if (sel) await page.click(sel).catch(() => {}); await sleep(sel === '[data-a="md-skip"]' || sel === '[data-a="mt-skip"]'? 600 : 250); }
    fails.push('could not get back to Home'); return false; };
  await page.goto(URL);
  await page.waitForSelector('[data-a="setup"]', { timeout: 60000 });
  out.build = await page.evaluate(() => window.__sm91.version);
  await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('Bench'); await page.click('[data-a="start"]'); await sleep(500);
  if (await page.$('[data-a="preseason"]')){ for (const s of ['[data-a="preseason"]', '[data-a="sponsor"]', '[data-a="tickets"][data-m="12"]', '[data-a="home"]']){ if (await page.$(s)) await page.click(s); await sleep(150); } }
  await page.waitForFunction(() => { const A = window.Matchday.isoAssets; const st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false;
    return !A.planeState || [16, 12].every(s => ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0); }, null, { timeout: 120000 });
  // the counters: the pictures' warm-up (and the crowd's part of it), the first frame, and each piece the Pre-match screen prepares
  await page.evaluate(() => { const MD = window.Matchday, Q = window.__qp;
    for (const [k, name] of [['capture', 'capture'], ['withTimeline', 'timeline'], ['createScene', 'scene']]){ const f = MD[k]; if (f) MD[k] = function(){ const t0 = performance.now(); const r = f.apply(this, arguments); Q.ev.push({ k: name, t: t0, d: performance.now() - t0 }); return r; }; }
    const ST = MD.iso.stadium; const wc = ST.warmCrowd; ST.warmCrowd = function(){ const t0 = performance.now(); const r = wc.apply(this, arguments); Q.ev.push({ k: 'crowd', t: t0, d: performance.now() - t0 }); return r; };
    if (ST.crowdJobs){ const cj = ST.crowdJobs; ST.crowdJobs = function(){ const jobs = cj.apply(this, arguments); if (Q.inWarm) return jobs; return jobs.map((j, i) => function(){ const t0 = performance.now(); const r = j.apply(this, arguments); Q.ev.push({ k: "piece", i, t: t0, d: performance.now() - t0 }); return r; }); }; }
    const def = MD.renderers.isometric, make = def.create; def.create = function(o){ const r = make.apply(this, arguments);
      if (r.warm){ const w = r.warm; r.warm = function(){ const t0 = performance.now(); Q.inWarm = true; try { return w.apply(this, arguments); } finally { Q.inWarm = false; Q.ev.push({ k: 'warm', t: t0, d: performance.now() - t0 }); } }; }
      const orig = r.render.bind(r); let first = true; r.render = (s, h) => { if (!first) return orig(s, h); first = false; const t1 = performance.now(); const x = orig(s, h); Q.ev.push({ k: 'first frame', t: t1, d: performance.now() - t1 }); return x; }; return r; }; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE > 1? RATE : 1 });
  const prepared = () => page.evaluate(() => { const P = window.Matchday.ui && window.Matchday.ui.prepareAhead; return P && P.look? { done: P.done || 0 } : null; });
  const watch = async label => {
    await page.evaluate(() => { window.__qp.ev.length = 0; });
    const pmPlay = take(label + ': Play to the Pre-match screen', await tap('[data-a="play"]', "S.screen==='prematch'"));
    await page.evaluate(() => { const Q = window.__qp; Q.beats.length = 0; Q.idle = 0; Q.timers = 0; Q.counting = true; Q.beat(true); });   // (frames from the Pre-match screen painted)
    if (WAIT) await sleep(WAIT);
    const prep = await prepared();
    const pm = await page.evaluate(() => { const Q = window.__qp; Q.counting = false; const B = Q.beats; let g = 0; for (let i = 1; i < B.length; i++) g = Math.max(g, B[i] - B[i - 1]); Q.beat(false); return { worstFrame: g, pieces: Q.ev.filter(e => e.k === "piece").map(e => e.d), pieceList: Q.ev.filter(e => e.k === "piece").map(e => [e.i, Math.round(e.d)]), idle: Q.idle, timers: Q.timers }; });
    await page.evaluate(MOVING_WATCH);
    const r = await tap('[data-a="pm-watch"]', "S.md && S.md.viewer && S.md.viewer.renderer && !S.md.viewer.building");
    await page.waitForFunction(() => window.__qp.ev.some(e => e.k === 'first frame'), null, { timeout: 120000 }).catch(() => fails.push(label + ': no first picture'));
    await page.waitForFunction(() => window.__qp.moving !== undefined, null, { timeout: 60000 }).catch(() => fails.push(label + ': no moving playback'));
    const moving = await page.evaluate(t0 => { const m = window.__qp.moving; return m? m - t0 : null; }, r && r.t0);
    const W = await page.evaluate(t0 => { const ev = window.__qp.ev.filter(e => e.t >= t0); const g = k => { const e = ev.find(x => x.k === k); return e? e : null; };
      const ff = g('first frame'), w = g('warm'), c = ev.find(x => x.k === 'crowd' && w && x.t >= w.t);
      return { firstPicture: ff? ff.t + ff.d - t0 : null, warm: w? w.d : null, crowd: c? c.d : null, firstFrame: ff? ff.d : null, events: ev.filter(e => e.k !== 'piece').map(e => [e.k, Math.round(e.t - t0), Math.round(e.d)]) }; }, r && r.t0);
    await home();
    return { playToPrematch: pmPlay, idleCallbacksOnPrematch: pm.idle, timersOnPrematch: pm.timers, tapToFirstPicture: r1(W.firstPicture), tapToMovingPlay: r1(moving), stillOpening: r1(moving !== null && W.firstPicture !== null? moving - W.firstPicture : null), warmUp: r1(W.warm), crowdInWarmUp: r1(W.crowd), firstFrame: r1(W.firstFrame), warmUpAndFirstFrame: r1((W.warm || 0) + (W.firstFrame || 0)),
      preparedPiecesWhenTapped: prep? prep.done : null, piecesRunOnPrematch: pm.pieces.length, longestPiece: r1(pm.pieces.length? Math.max(...pm.pieces) : null), worstFrameOnPrematch: r1(pm.worstFrame), pieceList: pm.pieceList, events: W.events }; };
  out.first = await watch('the first match');
  out.next = await watch("the next week's match");
  // the taps the preparation must not delay, each 60 ms after the Pre-match screen was painted (the preparation, where a build has it, then running)
  const during = async (label, sel, doneSrc) => { take(label + ': Play to the Pre-match screen', await tap('[data-a="play"]', "S.screen==='prematch'")); await sleep(60); const ms = take(label, await tap(sel, doneSrc)); await home(); return ms; };
  out.backToClub = await during('Back to club', '[data-a="pm-back"]', "S.screen==='home'");
  out.textFirstLine = await during('Text to the first line', '[data-a="pm-text"]', "!!document.querySelector('#mt-feed .mt-l')");
  out.instant = await during('Instant result', '[data-a="pm-instant"]', "S.screen==='matchresult'");
  out.outsideRequests = outside.length; out.errors = errors; out.fails = fails;
  await browser.close(); server.close();
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out, null, 1));
  const f = x => x === null || x === undefined? '-' : x;
  console.log(`qc-prematch: ${out.build}, Watch ${WAIT? 'after ' + WAIT + ' ms on the Pre-match screen' : 'at once'}, processor slowed ${RATE}x`);
  for (const k of ['first', 'next']){ const w = out[k]; console.log(`  ${k === 'first'? 'first match' : 'next match '}: Play to Pre-match ${f(w.playToPrematch)} ms (idle callbacks ${f(w.idleCallbacksOnPrematch)}, timers ${f(w.timersOnPrematch)} while it was up); tap to first picture ${f(w.tapToFirstPicture)} ms, to moving play ${f(w.tapToMovingPlay)} ms (opening held still ${f(w.stillOpening)} ms); warm-up ${f(w.warmUp)} (crowd ${f(w.crowdInWarmUp)}) + first frame ${f(w.firstFrame)} = ${f(w.warmUpAndFirstFrame)} ms; pieces prepared when tapped ${f(w.preparedPiecesWhenTapped)}, longest piece ${f(w.longestPiece)} ms, worst frame on the Pre-match screen ${f(w.worstFrameOnPrematch)} ms`); }
  console.log(`  tapped 60 ms after the Pre-match screen appeared: Back to club ${f(out.backToClub)}, Text to the first line ${f(out.textFirstLine)}, Instant result ${f(out.instant)} ms`);
  console.log(`  requests beyond 127.0.0.1: ${outside.length}; page errors ${errors.length}; failed steps ${fails.length}${fails.length? ': ' + fails.join('; ') : ''}`);
  process.exit(errors.length || fails.length || outside.length? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
