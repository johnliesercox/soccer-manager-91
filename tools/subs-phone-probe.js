// Stage S, checkpoint S-d: the phone stand-in of tools/phone-probe.js (John's Galaxy S23 Ultra size, 384x692 at a pixel ratio of
// 3.75, the processor slowed six times, the page's random numbers seeded), on the preview, for a match played with substitutions:
//   - the first half at half-time: the time from "Watch the first half" to the first frame drawn, then the game's own measuring
//     screen over its minute of play
//   - a change made at half-time, then the second half: the time from "Watch the second half" to the first frame drawn, and the
//     measuring screen again (its minute starts at the restart, with the change made at half-time)
//   - the page's memory (the JavaScript heap) at the start of each half and at the end
//   node tools/subs-phone-probe.js <site dir> [rate=6]     (after PREVIEW=subs python3 build.py; needs playwright)
// Exit code 1 when more than 1% of frames are slower than 30 a second in either half, as tools/phone-probe.js.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(process.argv[2] || '.'), RATE = +process.argv[3] || 6;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/soccer-manager-91-subs-preview.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const INIT = seed => { let a = seed >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--enable-precise-memory-info'] });
  const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort()); await ctx.addInitScript(INIT, 91);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  const click = async (sel, ms = 150) => { await page.click(sel); await sleep(ms); };
  await page.goto(URL); await sleep(800);
  await click('[data-a="setup"]', 200); const ins = await page.$$('.mgrname'); await ins[0].fill('Probe'); await click('[data-a="start"]', 500);
  await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'Probe'; A.S.state = g; for (let w = 0; w < 9; w++) A.E.advanceWeek(g); A.go('home'); });
  await sleep(300); await click('[data-a="play"]', 800);
  await page.waitForFunction(() => { const A = window.Matchday.isoAssets; const st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false; return !A.planeState || [16, 12].every(s => ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0); }, null, { timeout: 120000 });
  const cdp = await ctx.newCDPSession(page); if (RATE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  const heap = () => page.evaluate(() => performance.memory? +(performance.memory.usedJSHeapSize/1e6).toFixed(1) : null);
  // the time from the tap to the first frame drawn
  const half = async sel => { await page.evaluate(() => { window.Matchday.ui.measuring = true; window.__first = null; const def = window.Matchday.renderers.isometric, make = def.create;
      def.create = o => { const r = make(o); const orig = r.render.bind(r); r.render = (s, h) => { if (window.__first === null) window.__first = performance.now(); return orig(s, h); }; def.create = make; return r; };
      // (Stage Q, Q-b5c (UI10; John, 17 December 2026)) Watch the first half on the Pre-match screen first plays the first halves, where the same button of the first-half
      // screen only opened the half. The time kept here is, as it has always been, from the match screen opening to the first frame; the
      // moment it opens is noted for that, and the tap is kept as before for a match opened from the Matchday screen.
      window.__open = null; const mainEl = document.getElementById('main'); window.__mo = new MutationObserver(() => { if (window.__open === null && mainEl.dataset.s === 'matchview') window.__open = performance.now(); }); window.__mo.observe(mainEl, { attributes: true, attributeFilter: ['data-s'] }); window.__tap = performance.now(); });
    const mem0 = await heap(); await page.click(sel);
    await page.waitForFunction(() => window.__first !== null, null, { timeout: 120000 }); const setup = await page.evaluate(() => { window.__mo.disconnect(); return +(window.__first - (window.__open !== null? window.__open : window.__tap)).toFixed(0); });
    const done = await page.waitForFunction(() => { const m = document.querySelector('#md-meter'); return m && /card/.test(m.className); }, null, { timeout: 400000 }).then(() => true, () => false);
    const st = await page.evaluate(() => window.Matchday.ui.lastMeasure || null); const mem1 = await heap();
    await page.evaluate(() => { const el = document.querySelector('#md-meter'); if (el && el.parentNode) el.parentNode.removeChild(el); });
    return { setup, done, st, mem0, mem1 }; };
  const h1 = await half('[data-a="pm-htwatch"]');   // (Q-b5c: the first-half choices are on the Pre-match screen that Play the match opens)
  const skip = async () => { if (await page.$('[data-a="md-skip"]')) await click('[data-a="md-skip"]', 2500); await page.waitForSelector('[data-a="md-fulltime"]', { timeout: 120000 }); };
  await skip(); await click('[data-a="md-fulltime"]', 800);
  await click('[data-a="sb-htopen"]'); const offs = await page.$$('[data-a="sb-htoff"]'); await offs[offs.length - 2].click(); await sleep(200); const ons = await page.$$('[data-a="sb-hton"]'); await ons[0].click(); await sleep(200);
  await click('[data-a="sb-htseal"]', 3000);
  const h2 = await half('[data-a="md-watch2"]');
  await skip(); const memEnd = await heap();
  await browser.close(); server.close();
  let pass = !errors.length;
  console.log(`subs phone probe: processor slowed ${RATE}x, page errors: ${errors.length}${errors.length? ' (' + errors[0] + ')' : ''}`);
  for (const [name, h] of [['first half', h1], ['second half', h2]]){ const s = h.st || {};
    console.log(`  ${name}: from the tap to the first frame ${h.setup} ms; measuring screen finished: ${h.done}; ${s.fps} frames a second, typical ${s.typicalMs} ms, slowest 5% ${s.p95Ms}, slowest 1% ${s.p99Ms}, worst ${s.worstMs} ms; heap ${h.mem0} MB at the tap, ${h.mem1} MB after the minute`);
    const share = s.frames? 100*s.slow30/s.frames : 100; console.log(`    frames ${s.frames}; slower than 30 a second: ${s.slow30} (${share.toFixed(1)}%)`);
    const okHalf = h.done && share <= 1; if (!okHalf) pass = false; }
  console.log(`  heap at the end: ${memEnd} MB`);
  console.log(pass? 'ok   both halves: no more than 1% of frames slower than 30 a second, no errors' : 'FAIL a half was slower than 30 a second for more than 1% of frames, did not finish, or the page had errors');
  process.exit(pass? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
