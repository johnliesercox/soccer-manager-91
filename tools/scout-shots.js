const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
// Pictures of the scout's report at the width of a phone, for a checkpoint report (milestone 3, stage 4). Known games, played by the
// page's own engine: a league opponent at each of the four grades of scout; the same report after the manager changes his formation;
// a week with a European tie; a cup tie; another human manager's club in a hot-seat game; a game saved before results were kept; and
// the Home screen with its button. It also says whether anything on each screen is wider than the screen. Nothing in the game uses it.
//   node tools/scout-shots.js <site dir> <out dir> [widths, such as 360,384]     (after python3 build.py; needs playwright)
const SITE = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || 'shots'), WIDTHS = (process.argv[4] || '360,384').split(',').map(Number); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`; const browser = await chromium.launch(); let wide = 0;
  for (const width of WIDTHS){ const ctx = await browser.newContext({ viewport: { width, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
    const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); const click = async (s, ms = 200) => { await page.click(s); await sleep(ms); };
    await page.goto(URL); await sleep(600); await click('[data-a="setup"]'); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await click('[data-a="start"]', 500);
    const full = async name => { const tall = await page.evaluate(() => { const m = document.getElementById('main'); return Math.max(760, m.scrollHeight + 340); }); await page.setViewportSize({ width, height: Math.min(tall, 3000) }); await sleep(250); await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`) }); await page.setViewportSize({ width, height: 760 }); await sleep(120);
      const o = await page.evaluate(() => { const w = window.innerWidth; const bad = Array.from(document.querySelectorAll('#app *')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > w + 1 && !e.closest('.sr,.vh'); }); return bad.length? bad.slice(0, 3).map(e => e.className || e.tagName).join(' | ') : ''; }); if (o){ wide++; console.log(`WIDER THAN THE SCREEN ${name} at ${width}: ${o}`); } else console.log(`${name}-${width}.png`); };
    // a game: seed, club (or managers), weeks played, and what to do to it before it is shown
    const game = (o) => page.evaluate(o => { const A = window.__sm91, E = A.E; const g = E.newGame(o.managers? { seed: o.seed, managers: o.managers } : { seed: o.seed, userClub: o.club }); g.managers[0].managerName = 'John'; A.S.state = g;
      const pickAll = () => { for (let i = 0; i < g.managers.length; i++) E.withManager(g, i, s => { const u = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, u, u.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); }); };
      for (let w = 0; w < o.weeks; w++){ pickAll(); E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } } pickAll(); if (g.managers.length > 1) E.setCurrent(g, 0);
      if (o.forget) delete g.form; if (o.scout !== undefined) g.clubs[g.userClub].staff.scout = o.scout; if (o.formation){ const u = g.clubs[g.userClub]; u.formation = o.formation; g.userSel = E.autoSelect(g, u, o.formation).map(x => x.p.id); }
      A.S.oppo = null; A.go('home'); }, o);
    const report = async (name, euro) => { await sleep(150); await click(euro? '[data-a="oppo"][data-e="1"]' : '[data-a="oppo"]:not([data-e])', 250); await full(name); await click('[data-a="oppoback"]'); };
    const L = { seed: 19911129, club: 20, weeks: 13 };
    await game(Object.assign({ scout: 1 }, L)); await full('1-home-with-the-scout-report-button');
    for (const [t, n] of [[0, 'useless'], [1, 'average'], [2, 'good'], [3, 'excellent']]){ await game(Object.assign({ scout: t }, L)); await report(`${2 + t}-league-${n}-scout`); }
    await game(Object.assign({ scout: 3, formation: '4-5-1' }, L)); await report('6-the-same-report-after-changing-to-4-5-1');
    await game({ seed: 19911129, club: 0, weeks: 4, scout: 3 }); await full('7-home-in-a-european-week'); await report('8-european-tie-excellent-scout', true);
    await game({ seed: 19911129, club: 0, weeks: 4, scout: 2 }); await report('9-european-tie-good-scout', true);
    await game({ seed: 19911129, club: 20, weeks: 2, scout: 2 }); await report('10-league-cup-tie-good-scout');
    await game({ seed: 19911133, managers: ['John', 'Sam'], weeks: 7, scout: 3 }); await report('11-another-managers-club-excellent-scout');
    await game(Object.assign({ scout: 1, forget: true }, L)); await report('12-a-game-saved-before-results-were-kept');
    await ctx.close(); }
  await browser.close(); server.close(); if (wide) process.exit(1); })().catch(e => { console.error(e); process.exit(1); });
