const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
// Stage S, checkpoint S-c: the half-time transitions in the page (John, 8 December 2026, 15:17, section 6). In the preview, with a
// desktop and with a phone (the processor slowed four times, as Chrome's own phone emulation does): the time from Play to the
// half-time screen (the first halves, the save, the screen), and from Keep the team to the matchday screen (the second halves,
// the week's close, the save, the screen), over several weeks; and the size of the saved game the page writes at half-time.
//   node tools/subs-perf-page.js <site dir> [weeks]   (after PREVIEW=subs python3 build.py; needs playwright)
const SITE = path.resolve(process.argv[2] || '.'), WEEKS = +(process.argv[3] || 6);
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/soccer-manager-91-subs-preview.html'; const f = path.join(SITE, p); if (!fs.existsSync(f)){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms)); const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`; const browser = await chromium.launch();
  for (const [name, phone] of [['desktop', false], ['phone (4x slower processor)', true]]){
    const ctx = await browser.newContext({ viewport: phone? { width: 390, height: 844 } : { width: 1280, height: 900 }, isMobile: phone, hasTouch: phone }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort()); const page = await ctx.newPage();   // (Q-b5c: any request to another host is refused, as in every other browser tool)
    if (phone){ const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
    await page.goto(URL); await sleep(800); await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(600);
    await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 4242, managers: ['John'], mode: 'big' }); A.S.state = g; for (let w = 0; w < 4; w++) A.E.advanceWeek(g); A.go('home'); });
    const toHalf = [], toMatch = [], size = [];
    for (let w = 0, tries = 0; w < WEEKS && tries < WEEKS + 8; w++, tries++){
      if (await page.$('[data-a="preseason"]') && /Pre-season/.test(await page.evaluate(() => document.querySelector('#act').textContent))) { await page.click('[data-a="preseason"]'); await sleep(300); }
      // (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen and plays nothing; Straight to the team talk there plays the first halves, which is the time this line has always meant to take. Before Q-b5c the first halves were played by Play.)
      await page.click('[data-a="play"]'); await sleep(300);
      // (a week with no match has no Pre-match screen, and a week with two matches has two half-times, which the two times below were
      // never meant to take in: such a week is played on with Keep the team, and another week is measured in its place)
      if (!(await page.$('[data-a="pm-htskip"]')) || (await page.$$('.pm-cmp')).length !== 1){ for (let i = 0; i < 14; i++){ const a = await page.$('[data-a="pm-htkeep"]') || await page.$('[data-a="sb-htkeep"]') || await page.$('[data-a="sb-htseal"]') || await page.$('[data-a="md-instant"]') || await page.$('[data-a="md-continue"]') || await page.$('[data-a="continue-week"]'); if (!a) break; await a.click(); await sleep(250); } await page.evaluate(() => window.__sm91.go('home')); await sleep(150); w--; continue; }
      const t1 = await page.evaluate(() => new Promise(res => { const t = performance.now(); document.querySelector('[data-a="pm-htskip"]').click(); let n = 0; const chk = () => window.__sm91.S.screen==='halftime' || n++ > 4000? res(performance.now() - t) : setTimeout(chk, 5); chk(); }));
      toHalf.push(t1); await sleep(400);   // (the page finishes its own work on the tap before it takes the next one)
      size.push(await page.evaluate(() => (localStorage.getItem('sm91-subsprev-save')||'').length));
      const t2 = await page.evaluate(() => new Promise(res => { const t = performance.now(); document.querySelector('[data-a="sb-htseal"]').click(); let n = 0; const chk = () => window.__sm91.S.screen==='matchpick' || n++ > 4000? res(performance.now() - t) : setTimeout(chk, 5); chk(); }));
      toMatch.push(t2);
      for (let i = 0; i < 8; i++){ const a = await page.$('[data-a="md-instant"]') || await page.$('[data-a="md-continue"]') || await page.$('[data-a="continue-week"]'); if (!a) break; await a.click(); await sleep(120); }
      await page.evaluate(() => window.__sm91.go('home')); await sleep(100);
    }
    console.log(`${name}: Play to the half-time screen ${med(toHalf).toFixed(0)} ms (slowest ${Math.max(...toHalf).toFixed(0)}); Keep the team to matchday ${med(toMatch).toFixed(0)} ms (slowest ${Math.max(...toMatch).toFixed(0)}); saved game at half-time ${(med(size)/1024).toFixed(0)} KB as stored`);
    await ctx.close(); }
  await browser.close(); server.close(); })().catch(e => { console.error(e); process.exit(1); });
