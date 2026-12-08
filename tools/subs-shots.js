const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
// Stage S, checkpoint S-c: pictures of the new screens of the substitutions preview, for the checkpoint report and to look for
// anything wider than the screen. The Squad screen's Substitutes card with a planned change, the half-time screen as it opens,
// with the changes open and with a change made, the matchday screen, and the full-time result with the changes. A known game
// (seed 19911129, club 20) with the rules on, through the page's own engine and screens. Nothing in the game uses it.
//   node tools/subs-shots.js <site dir> <out dir> [widths, such as 360,1280]   (after PREVIEW=subs python3 build.py; needs playwright)
const SITE = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || 'shots'), WIDTHS = (process.argv[4] || '360,1280').split(',').map(Number);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/soccer-manager-91-subs-preview.html'; const f = path.join(SITE, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`; const browser = await chromium.launch(); const wide = {};
  for (const width of WIDTHS){ const phone = width < 700; const ctx = await browser.newContext({ viewport: { width, height: phone? 760 : 900 }, deviceScaleFactor: phone? 2 : 1, isMobile: phone, hasTouch: phone });
    const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); const has = s => page.$(s).then(x => !!x); const click = async (s, ms = 200) => { await page.click(s); await sleep(ms); };
    const shot = async name => { const over = await page.evaluate(() => { const w = document.documentElement.clientWidth; return Array.from(document.querySelectorAll('#main *, #act *')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > w + 1 || r.left < -1); }).length; }); wide[`${name}-${width}`] = over;
      const h = await page.evaluate(() => Math.max(document.body.scrollHeight, (document.querySelector('#main')||document.body).scrollHeight + 300)); await page.setViewportSize({ width, height: Math.min(4000, Math.max(phone? 760 : 900, h)) }); await sleep(250); await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`) }); await page.setViewportSize({ width, height: phone? 760 : 900 }); await sleep(100); };
    await page.goto(URL); await sleep(600); await click('[data-a="setup"]'); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await click('[data-a="start"]', 500);
    await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'John'; A.S.state = g; for (let w = 0; w < 9; w++) A.E.advanceWeek(g); A.go('squad'); });
    await sleep(300);
    await click('[data-a="sb-pcadd"]'); const offs = await page.$$('[data-a="sb-pcoff"]'); await offs[offs.length - 1].click(); await sleep(150); await click('[data-a="sb-pcon"]'); await click('[data-a="sb-pcwhen"][data-v="70"]'); await click('[data-a="sb-pccond"][data-v="losing"]');
    await page.evaluate(() => { const c = document.querySelector('section.subs'); if (c) c.scrollIntoView(); }); await shot('1-squad-substitutes');
    await page.evaluate(() => window.__sm91.go('home')); await sleep(200);
    if (await has('[data-a="preseason"]')) { await click('[data-a="preseason"]'); }
    await click('[data-a="play"]', 700); await shot('2-half-time');
    await click('[data-a="sb-htopen"]'); await shot('3-half-time-changes');
    const offs2 = await page.$$('[data-a="sb-htoff"]'); if (offs2.length){ await offs2[offs2.length - 2].click(); await sleep(150); const ons = await page.$$('[data-a="sb-hton"]'); if (ons.length){ await ons[0].click(); await sleep(150); } }
    await shot('4-half-time-change-made');
    await click('[data-a="sb-htseal"]', 700); await shot('5-matchday');
    if (await has('[data-a="md-instant"]')) await click('[data-a="md-instant"]', 400); await shot('6-full-time');
    await ctx.close(); }
  await browser.close(); server.close(); console.log('elements wider than the screen:', JSON.stringify(wide)); })().catch(e => { console.error(e); process.exit(1); });
