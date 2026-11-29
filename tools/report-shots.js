const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
// Pictures of the match report, a player's page, Fixtures and Season statistics at the width of a narrow phone, for a checkpoint report
// (milestone 3, stage 2). A known game (seed 19911129, club 20), eleven weeks played by the page's own engine and the twelfth through
// the screens. It also says whether anything on each screen is wider than the screen. Nothing in the game uses it.
//   node tools/report-shots.js <site dir> <out dir> [widths, such as 360,384]     (after python3 build.py; needs playwright)
const SITE = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || 'shots'), WIDTHS = (process.argv[4] || '360,384').split(',').map(Number); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`; const browser = await chromium.launch();
  for (const width of WIDTHS){ const ctx = await browser.newContext({ viewport: { width, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
    const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); const has = s => page.$(s).then(x => !!x); const click = async (s, ms = 180) => { await page.click(s); await sleep(ms); };
    await page.goto(URL); await sleep(600); await click('[data-a="setup"]'); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await click('[data-a="start"]', 500);
    // a known game: seed and club fixed, eleven weeks played through the page's engine, then one through the screens
    await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'John'; A.S.state = g; for (let w = 0; w < 11; w++) A.E.advanceWeek(g); A.go('home'); }); await sleep(300);
    const pre = async () => { if (await has('[data-a="preseason"]') && (await page.evaluate(() => document.body.innerText)).includes('Pre-season')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); } };
    await pre(); await click('[data-a="play"]', 500); for (let i = 0; i < 6; i++){ if (await has('[data-a="md-instant"]')) await click('[data-a="md-instant"]', 300); else if (await has('[data-a="md-skip"]')) await click('[data-a="md-skip"]', 500); else if (await has('[data-a="md-fulltime"]')) await click('[data-a="md-fulltime"]', 300); else if (await has('[data-a="md-continue"]')) await click('[data-a="md-continue"]', 300); else break; }
    const full = async (name, tall = 2300) => { await page.setViewportSize({ width, height: tall }); await sleep(250); await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`) }); await page.setViewportSize({ width, height: 760 }); await sleep(120); const o = await page.evaluate(() => { const w = window.innerWidth; const bad = Array.from(document.querySelectorAll('#app *')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > w + 0.5 || r.left < -0.5); }).map(e => e.tagName + '.' + e.className).slice(0, 4); return { sw: document.documentElement.scrollWidth, w, bad }; }); console.log(width, name, JSON.stringify(o)); };
    await full('1-after-the-match', 1500);
    if (await has('[data-a="report"]')){ await click('[data-a="report"]', 300); await full('2-match-report'); await click('tr[data-a="player"]', 300); await full('3-player-page', 1900); await click('[data-a="back"]', 250); await click('[data-a="repback"]', 250); }
    await page.evaluate(() => window.__sm91.go('home')); await sleep(200); await click('[data-a="fixtures"]', 300); await full('4-fixtures', 1900);
    await page.evaluate(() => window.__sm91.go('squad')); await sleep(200); await click('[data-a="stats"]', 300); await full('5-season-statistics', 1700);
    await ctx.close(); }
  await browser.close(); server.close(); })().catch(e => { console.error(e); process.exit(1); });
