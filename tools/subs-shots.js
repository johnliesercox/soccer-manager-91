const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
// Stage S, checkpoints S-c and S-d: pictures of the new screens of the substitutions preview, for the checkpoint report and to look
// for anything wider than the screen. The Squad screen's Substitutes card with a planned change; at half-time, the first half (to
// watch, or not) and watching it; the team talk with a change made; matchday; the second half from the restart; a change in play;
// full time; the match report's substitutes; the season statistics with substitute appearances. A known game
// (seed 19911129, club 20) with the rules on, through the page's own engine and screens. Nothing in the game uses it.
//   node tools/subs-shots.js <site dir> <out dir> [widths, such as 360,1280]   (after PREVIEW=subs python3 build.py; needs playwright)
const SITE = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || 'shots'), WIDTHS = (process.argv[4] || '360,1280').split(',').map(Number);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/soccer-manager-91-subs-preview.html'; const f = path.join(SITE, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`; const browser = await chromium.launch(); const wide = {};
  for (const width of WIDTHS){ const phone = width < 700; const ctx = await browser.newContext({ viewport: { width, height: phone? 760 : 900 }, deviceScaleFactor: phone? 2 : 1, isMobile: phone, hasTouch: phone }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());   // (Q-b5c: any request to another host is refused, as in every other browser tool)
   
    const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); const has = s => page.$(s).then(x => !!x); const click = async (s, ms = 200) => { await page.click(s); await sleep(ms); };
    const shot = async (name, viewer) => { if (viewer){ await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`) }); return; }   // (the match screen: as it is, the picture playing)
      const over = await page.evaluate(() => { const w = document.documentElement.clientWidth; return Array.from(document.querySelectorAll('#main *, #act *')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > w + 1 || r.left < -1); }).length; }); wide[`${name}-${width}`] = over;
      const h = await page.evaluate(() => Math.max(document.body.scrollHeight, (document.querySelector('#main')||document.body).scrollHeight + 300)); await page.setViewportSize({ width, height: Math.min(4000, Math.max(phone? 760 : 900, h)) }); await sleep(250); await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`) }); await page.setViewportSize({ width, height: phone? 760 : 900 }); await sleep(100); };
    await page.goto(URL); await sleep(600); await click('[data-a="setup"]'); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await click('[data-a="start"]', 500);
    await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'John'; A.S.state = g; for (let w = 0; w < 9; w++) A.E.advanceWeek(g); A.go('squad'); });
    await sleep(300);
    await click('[data-a="sb-pcadd"]'); const offs = await page.$$('[data-a="sb-pcoff"]'); await offs[offs.length - 1].click(); await sleep(150); await click('[data-a="sb-pcon"]'); await click('[data-a="sb-pcwhen"][data-v="70"]'); await click('[data-a="sb-pccond"][data-v="losing"]');
    await page.evaluate(() => { const c = document.querySelector('section.subs'); if (c) c.scrollIntoView(); }); await shot('1-squad-substitutes');
    await page.evaluate(() => window.__sm91.go('home')); await sleep(200);
    if (await has('[data-a="preseason"]')) { await click('[data-a="preseason"]'); }
    // (Stage Q, Q-b5c (UI10; John, 17 December 2026), his decision 2, Option A: the three first-half choices are on the Pre-match screen, which Play the match now opens; picture 2 is that screen)
    await click('[data-a="play"]', 700); await shot('2-first-half');
    // S-d: the first half, watched before the team talk
    await click('[data-a="pm-htwatch"]', 6000); await shot('3-watching-the-first-half', true);
    await click('[data-a="md-skip"]', 1500); await click('[data-a="md-fulltime"]', 500); await shot('4-half-time');
    await click('[data-a="sb-htopen"]');
    const offs2 = await page.$$('[data-a="sb-htoff"]'); if (offs2.length){ await offs2[offs2.length - 2].click(); await sleep(150); const ons = await page.$$('[data-a="sb-hton"]'); if (ons.length){ await ons[0].click(); await sleep(150); } }
    await shot('5-half-time-change-made');
    await click('[data-a="sb-htseal"]', 1200); await shot('6-matchday');
    await click('[data-a="md-watch2"]', 5000); await shot('7-second-half-restart', true);
    // a change in play: the moment the substitute comes on (the viewer's own seek, then a few seconds of play)
    const sub = await page.evaluate(() => { const v = window.__sm91.S.md.viewer; const e = v.pres.events.find(x => x.type==='SUBSTITUTION' && x.why!=='half-time') || v.pres.events.find(x => x.type==='INJURY'); if (!e) return null; v.playback.seek(e.matchSecond - 2); return e.matchSecond; });
    if (sub){ await sleep(3500); await shot('8-substitution', true); }
    await click('[data-a="md-skip"]', 2000); await shot('9-full-time', true);
    if (await has('[data-a="md-fulltime"]')){ await click('[data-a="md-fulltime"]', 600); }
    const wk = await page.evaluate(() => { const A = window.__sm91, g = A.S.state; for (let w = g.week; w >= 1; w--){ const R = A.E.matchReport(g, w); if (R && R.ch && R.ch.length){ A.S.rep = { w, e: false }; A.go('report'); return w; } } return null; });
    if (wk){ await sleep(400); await page.evaluate(() => { const c = document.querySelector('.subsrep'); if (c) c.scrollIntoView(); }); await shot('10-match-report'); }
    await page.evaluate(() => window.__sm91.go('stats')); await sleep(300); await shot('11-season-statistics');
    await ctx.close(); }
  await browser.close(); server.close(); console.log('elements wider than the screen:', JSON.stringify(wide)); })().catch(e => { console.error(e); process.exit(1); });
