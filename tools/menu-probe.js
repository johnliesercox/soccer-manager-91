'use strict';
// Stage Q, Q-a (John, 11 December 2026: "saving, loading and menu responsiveness"): how quickly the management side answers, in a
// real browser at the size of John's Galaxy S23 Ultra (384x692 at a pixel ratio of 3.75) with the processor slowed as in
// tools/phone-probe.js. The same game every run (the page's random numbers seeded, the game made from a fixed seed and played to
// week 10 of its first season). Each time is from the tap to the second frame after the new screen is drawn, so the screen has
// been painted:
//   - the bottom bar: Home, Squad, Market, Table, Club, each tapped in turn, three rounds (the median of the three is reported)
//   - the season's statistics (from the Squad screen)
//   - the Saves screen; saving to a named slot (the game's own Save button, through to the slot being listed again); loading it back
//   - Play: from the tap to the matchday screen (the week's matches, its close and the autosave, then the screen)
//   node tools/menu-probe.js <site dir> [rate=6] [--json]     (after python3 build.py; needs playwright)
// It writes nothing but its report; nothing in the game uses it. Exit code 1 if a screen never arrives or the page has errors.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(process.argv[2] || '.'), RATE = +process.argv[3] || 6, JSON_OUT = process.argv.includes('--json');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/soccer-manager-91.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const INIT = seed => { let a = seed >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length? b[b.length >> 1] : null; };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort()); await ctx.addInitScript(INIT, 91);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL); await sleep(800);
  await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); await ins[0].fill('Probe'); await page.click('[data-a="start"]'); await sleep(500);
  await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'Probe'; A.S.state = g; for (let w = 0; w < 9; w++) A.E.advanceWeek(g); A.go('home'); });
  await sleep(500);
  const cdp = await ctx.newCDPSession(page); if (RATE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  // tap a control and wait for the page to say it is done: done(S) true, then two frames
  const tap = (sel, doneSrc, timeout = 60000) => page.evaluate(async ({ sel, doneSrc, timeout }) => {
    const A = window.__sm91, done = new Function('S', 'return (' + doneSrc + ')'); const el = document.querySelector(sel); if (!el) return { err: 'no ' + sel };
    const t0 = performance.now(); el.click();
    for (;;){ if (done(A.S)) break; if (performance.now() - t0 > timeout) return { err: 'timed out: ' + sel }; await new Promise(r => setTimeout(r, 1)); }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return { ms: +(performance.now() - t0).toFixed(1) };
  }, { sel, doneSrc, timeout });
  const out = {}, fails = [];
  const rec = (k, r) => { if (r.err){ fails.push(k + ': ' + r.err); return; } (out[k] = out[k] || []).push(r.ms); };
  for (let round = 0; round < 3; round++) for (const k of ['squad', 'transfers', 'table', 'club', 'home']) rec('bar: ' + k, await tap(`#nav [data-nav="${k}"]`, `S.screen==='${k}'`));
  await tap('#nav [data-nav="squad"]', "S.screen==='squad'");
  for (let round = 0; round < 3; round++){ if (!(await page.$('[data-a="stats"]'))){ fails.push('no Season statistics button'); break; }
    rec("the season's statistics", await tap('[data-a="stats"]', "S.screen==='stats'")); await tap('[data-a="back"]', "S.screen!=='stats'"); }
  await tap('#nav [data-nav="home"]', "S.screen==='home'");
  rec('Saves screen', await tap('[data-a="saves"]', "S.screen==='saves'"));
  if (await page.$('[data-a="saveslot"]')){
    const n0 = await page.evaluate(() => (window.__sm91.S.slots || []).length);
    rec('save to a named slot', await tap('[data-a="saveslot"]', `(S.slots||[]).length > ${n0}`));
    if (await page.$('[data-a="loadslot"]')) rec('load it back', await tap('[data-a="loadslot"]', "S.screen!=='saves'"));
  } else fails.push('no Save button on the Saves screen');
  await page.evaluate(() => window.__sm91.go('home')); await sleep(300);
  // Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match now opens the Pre-match screen and plays nothing; the week is played by the choice made
  // there. So the measure this probe has always taken, the tap that plays the week ('Play to the matchday screen'), is now the tap on
  // Instant result, and it keeps its name so that it can be set beside the earlier measurements. The new tap before it, Play to the
  // Pre-match screen, is measured as well.
  if (await page.$('[data-a="play"]')){ rec('Play to the Pre-match screen', await tap('[data-a="play"]', "S.screen==='prematch'", 120000));
    if (await page.$('[data-a="pm-instant"]')) rec('Play to the matchday screen', await tap('[data-a="pm-instant"]', "S.screen!=='prematch'", 120000)); else fails.push('no Instant result on the Pre-match screen'); }
  else fails.push('no Play button');
  await browser.close(); server.close();
  const res = { rate: RATE, errors: errors.length, fails, median: Object.fromEntries(Object.entries(out).map(([k, a]) => [k, med(a)])), all: out };
  if (JSON_OUT) console.log(JSON.stringify(res));
  else { console.log(`menu probe: processor slowed ${RATE}x, page errors ${errors.length}${errors.length? ' (' + errors[0] + ')' : ''}`);
    for (const [k, a] of Object.entries(out)) console.log(`  ${k.padEnd(30)} median ${String(med(a)).padStart(7)} ms   (${a.join(', ')})`);
    for (const f of fails) console.log('  FAIL ' + f); }
  process.exit(errors.length || fails.length? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
