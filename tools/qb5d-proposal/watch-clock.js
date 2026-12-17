'use strict';
// Stage Q, Q-b5d: THE DURATION CHECK of 17 December 2026. NOT PART OF THE GAME. John, 17 December 2026: "please check whether the stated
// viewing durations are still accurate". measure.js works the watched match's length out from the playback's own time map; this
// watches whole matches in a real browser, at 1x, with goal replays on (as the game starts), and times them by the clock on the wall,
// from the first picture to the Full time button, beside what the time map said. Nothing is saved outside the page; any request to
// another host is refused.
//   node tools/qb5d-proposal/watch-clock.js [<built file, index.html>] [<matches, 3>]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'index.html')), N = +(process.argv[3] || 3); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const server = await new Promise(d => { const s = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(FILE).pipe(r); }); s.listen(0, '127.0.0.1', () => d(s)); });
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
  const page = await ctx.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/`); await sleep(800); await page.click('[data-a="setup"]'); await sleep(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(500);
  for (let k = 0; k < N; k++){
    const g = await page.evaluate(k => { const A = window.__sm91, E = A.E; const g = E.newGame({ seed: 19911216, userClub: 52, gameId: 'qb5c' }); g.managers[0].managerName = 'John'; A.S.state = g; for (let w = 0; w < 10 + k; w++){ const u = g.clubs[52]; g.userSel = E.autoSelect(g, u, u.formation).map(x => x.p.id); E.advanceWeek(g); g.managers[0].pendingReview = false; } const u = g.clubs[52]; g.userSel = E.autoSelect(g, u, u.formation).map(x => x.p.id); A.S.pm = null; A.go('home'); return g.week; }, k);
    await page.click('[data-a="play"]'); await sleep(200); if (!(await page.$('[data-a="pm-watch"]'))){ console.log('week', g, 'no match'); continue; }
    await page.click('[data-a="pm-watch"]');
    await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.started; }, null, { timeout: 30000 }); const t0 = Date.now();
    const plan = await page.evaluate(() => { const v = window.__sm91.S.md.viewer, m = v.playback.timeMap(); return { real: m.realDuration, replays: m.replaySeconds, n: m.replays.length }; });
    await page.waitForSelector('[data-a="md-fulltime"]', { timeout: 400000 }); const wall = (Date.now() - t0)/1000;
    const r = await page.evaluate(() => { const v = window.__sm91.S.md.viewer, st = v.playback.state(); return { shown: st.replaysShown || 0, score: (document.getElementById('md-score') || {}).textContent }; });
    console.log(`week ${g}: ${r.score}; by the wall clock ${wall.toFixed(1)} s from the first picture to the Full time button; the time map said ${(plan.real + plan.replays + 2.5).toFixed(1)} s (${plan.real.toFixed(1)} s of match, ${plan.n} replays of ${plan.replays.toFixed(1)} s, 2.5 s on the final whistle); replays shown ${r.shown}`);
    await page.click('[data-a="md-fulltime"]'); await sleep(200); await page.click('[data-a="md-continue"]').catch(() => {}); await sleep(200);
  }
  await browser.close(); server.close(); })().catch(e => { console.error(e); process.exit(1); });
