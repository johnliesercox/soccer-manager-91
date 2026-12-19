'use strict';
// Stage Q, Q-c2 (diagnosis only, 19 December 2026): the longest frames in the ten seconds after the first picture of the first
// and the next week's match, each with the renderer's draws and the browser's long tasks that overlap it, in the same browser
// set-up as tools/qc-page.js (Galaxy-sized screen, processor slowed 6 times, fixed seeds, usage events and the leaderboard off,
// requests beyond 127.0.0.1 refused). Made to check whether the higher "worst frame in the next 10 s" of the Q-c2 build in the
// benchmark came from Q-c2's changes. --noprep turns the Pre-match screen's preparation off; --profile adds a sampling profile
// of the next match's first 2.5 seconds (the profiler slows the page, so frames are not comparable with it on).
//   node tools/qc-after-first.js <site dir> [--noprep] [--profile] [--wait ms]       prints one line of JSON
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const SITE = path.resolve(argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--'))) || '.');
const NOPREP = argv.includes('--noprep'); const FILE = 'soccer-manager-91.html', WAIT = +opt('wait', 0), RATE = +opt('rate', 6), SEED = +opt('seed', 91), JSON_OUT = opt('json', '');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/' + FILE; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r1 = x => x === null || x === undefined? null : Math.round(x*10)/10;
const INIT = seed => {
  let a = seed >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); localStorage.setItem('sm91-nick-skipped', '1'); } catch (e) {}
  try { if (navigator.sendBeacon) navigator.sendBeacon = () => false; } catch (e) {}
  const Q = window.__qp = { ev: [], beats: [], beating: false, tasks: [], renders: [] };
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) Q.tasks.push({ t: e.startTime, d: e.duration }); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
  Q.beat = on => { Q.beating = on; if (!on) return; const raf = window.requestAnimationFrame.bind(window); const tick = ts => { if (!Q.beating) return; Q.beats.push(ts); raf(tick); }; raf(tick); };
};
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort());
  await ctx.addInitScript(INIT, SEED);
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  const tap = (sel, doneSrc, timeout = 120000) => page.evaluate(async ({ sel, doneSrc, timeout }) => {
    const A = window.__sm91, done = new Function('S', 'return (' + doneSrc + ')'); const el = document.querySelector(sel); if (!el) return { err: 'no ' + sel };
    const t0 = performance.now(); el.click(); for (;;){ if (done(A.S)) break; if (performance.now() - t0 > timeout) return { err: 'timeout' }; await new Promise(r => setTimeout(r, 1)); }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return { ms: performance.now() - t0, t0 }; }, { sel, doneSrc, timeout });
  const home = async () => { for (let i = 0; i < 60; i++){ const s = await page.evaluate(() => window.__sm91.S.screen); if (s === 'home') return;
      const sel = await page.evaluate(() => { for (const k of ['md-skip', 'mt-skip', 'md-fulltime', 'md-continue', 'continue-week', 'home']){ const el = document.querySelector(`[data-a="${k}"]`); if (el && !el.disabled) return `[data-a="${k}"]`; } return null; });
      if (sel) await page.click(sel).catch(() => {}); await sleep(sel && sel.indexOf('skip') >= 0? 600 : 250); } };
  await page.goto(URL); await page.waitForSelector('[data-a="setup"]', { timeout: 60000 });
  await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('Bench'); await page.click('[data-a="start"]'); await sleep(500);
  if (await page.$('[data-a="preseason"]')){ for (const s of ['[data-a="preseason"]', '[data-a="sponsor"]', '[data-a="tickets"][data-m="12"]', '[data-a="home"]']){ if (await page.$(s)) await page.click(s); await sleep(150); } }
  await page.waitForFunction(() => { const A = window.Matchday.isoAssets; const st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false;
    return !A.planeState || [16, 12].every(s => ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0); }, null, { timeout: 120000 });
  await page.evaluate(NOPREP => { const MD = window.Matchday, Q = window.__qp; if (NOPREP && MD.ui && MD.ui.prepareAhead) MD.ui.prepareAhead = () => 0;
    const def = MD.renderers.isometric, make = def.create; def.create = function(o){ const r = make.apply(this, arguments); const orig = r.render.bind(r);
      r.render = (s, h) => { const t1 = performance.now(); const x = orig(s, h); Q.renders.push({ t: t1, d: performance.now() - t1 }); return x; }; return r; }; }, NOPREP);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await tap('[data-a="play"]', "S.screen==='prematch'"); await tap('[data-a="pm-back"]', "S.screen==='home'");
  const res = {};
  for (const label of ['cold', 'warm']){
    await tap('[data-a="play"]', "S.screen==='prematch'"); if (WAIT) await sleep(WAIT);
    await page.evaluate(() => { const Q = window.__qp; Q.beats.length = 0; Q.renders.length = 0; Q.tasks.length = 0; Q.beat(true); });
    const r = await tap('[data-a="pm-watch"]', "S.md && S.md.viewer && S.md.viewer.renderer && !S.md.viewer.building");
    await page.waitForFunction(() => window.__qp.renders.length > 0, null, { timeout: 120000 });
    const first = await page.evaluate(() => { const r = window.__qp.renders[0]; return r.t + r.d; });
    if (label === 'warm' && argv.includes('--profile')){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start');
      await sleep(2500); const { profile } = await cdp.send('Profiler.stop'); const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n]));
      const cnt = new Map(); for (let i = 0; i < profile.samples.length; i++){ const id = profile.samples[i]; cnt.set(id, (cnt.get(id) || 0) + (profile.timeDeltas[i + 1] || 0)); }
      for (const [id, us] of cnt){ const n = byId.get(id), cf = n.callFrame; const k = (cf.functionName || '(anon)') + ' ' + (cf.url.split('/').pop() || '') + ':' + (cf.lineNumber + 1); self.set(k, (self.get(k) || 0) + us); }
      res.profile = [...self].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, us]) => k + ' ' + Math.round(us/1000)); await sleep(7500); }
    else await sleep(10000);
    res[label] = await page.evaluate(({ t0, first }) => { const Q = window.__qp; Q.beat(false); const B = Q.beats; const gaps = [];
      for (let i = 1; i < B.length; i++) if (B[i - 1] >= first) gaps.push({ at: B[i - 1], d: B[i] - B[i - 1] }); gaps.sort((a, b) => b.d - a.d);
      return gaps.slice(0, 4).map(g => ({ at: Math.round(g.at - first), d: Math.round(g.d),
        renders: Q.renders.filter(x => x.t >= g.at - 2 && x.t < g.at + g.d).map(x => Math.round(x.d)),
        tasks: Q.tasks.filter(x => x.t < g.at + g.d && x.t + x.d > g.at).map(x => [Math.round(x.t - first), Math.round(x.d)]) })); }, { t0: r.t0, first });
    if (label === 'cold'){ for (const s of ['md-skip', 'md-fulltime', 'md-continue', 'continue-week']){ const el = await page.$(`[data-a="${s}"]`); if (el){ await el.click(); await sleep(700); } } }
    await home(); }
  await browser.close(); server.close();
  console.log(JSON.stringify(res));
})().catch(e => { console.error(e); process.exit(1); });
