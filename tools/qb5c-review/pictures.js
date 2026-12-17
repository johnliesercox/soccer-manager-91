// Stage Q, Q-b5c (UI09, UI10): the pictures of the build BEFORE, and of Home in both builds, for John's review. NOT PART OF THE GAME.
// It opens a built game, makes the known games of tools/prematch-fit.js in it by the engine's own functions, and takes pictures at
// phone width: Home, and what Play the match then shows. In the build before Q-b5c that tap plays the week, in the page only: nothing
// is saved outside it, and any request to another host is refused. The pictures of the Pre-match screen itself come from
// tools/prematch-fit.js --shots.
//   node tools/qb5c-review/pictures.js <label: before|after> <built customer file> <built rules-on preview file> <out dir> [<width, 384>]
//   (the build before: git archive c759ef6, then python3 build.py with PREVIEW=subs for its preview)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [LABEL, FILE, PREVIEW, OUT] = [process.argv[2], path.resolve(process.argv[3]), path.resolve(process.argv[4]), path.resolve(process.argv[5])], WIDTH = +(process.argv[6] || 384);
const sleep = ms => new Promise(r => setTimeout(r, ms));
// the same games as tools/prematch-fit.js (its makeGame, word for word but for the last line, which leaves the manager on Home)
const makeGame = o => { const A = window.__sm91, E = A.E; const g = E.newGame(Object.assign({ seed: o.seed, userClub: o.club, gameId: 'qb5c' }, o.managers? { managers: o.managers } : {})); if (!o.managers) g.managers[0].managerName = 'John'; E.setCurrent(g, 0); A.S.state = g;
  const pickAll = () => { for (let i = 0; i < g.managers.length; i++) E.withManager(g, i, s => { const u = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, u, u.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); }); };
  for (let w = 0, stop = false; w < o.weeks && !stop; w++){ pickAll(); if (o.each) stop = !!(new Function('g', 'E', 'w', o.each))(g, E, g.week); if (stop) break; E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ if (m.pendingReview) m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } }
  pickAll(); if (o.after) (new Function('g', 'E', o.after))(g, E); A.S.oppo = null; A.S.pm = null; A.S.results = null; A.S.md = null; A.go('home'); const u = g.clubs[g.userClub]; return { club: u.name, season: g.season, week: g.week, version: A.version }; };
const scout = n => `g.clubs[g.userClub].staff.scout = ${n};`;
const ONE = { seed: 19911216, club: 52, weeks: 12, after: scout(2) }, HOT = { seed: 19911216, club: 52, weeks: 12, managers: ['John', 'Alex'] }, TWO = { seed: 19911216, club: 0, weeks: 4, after: scout(3) };
const RULES = { seed: 19911216, club: 52, weeks: 42, after: scout(2), each: `const u = g.clubs[g.userClub], xi = E.buildXI(g, u, g.userSel, u.formation); if (w === 1 && g.season === 1){ u.subsPlan = { bench: E.autoBench(g, u, xi).map(p => p.id), planned: [], cover: null }; return false; } const b = E.subsBenchFor(g, u, xi, u.subsPlan.bench); if (b.fill.length && E.scoutFixture(g)) return true;` };
(async () => { fs.mkdirSync(OUT, { recursive: true }); const browser = await chromium.launch();
  const open = async file => { const server = await new Promise(done => { const s = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(file).pipe(res); }); s.listen(0, '127.0.0.1', () => done(s)); });
    const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 824 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
    const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); await page.goto(`http://127.0.0.1:${server.address().port}/`); await sleep(700); await page.click('[data-a="setup"]'); await sleep(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(400);
    const shot = async name => { const tall = await page.evaluate(() => document.getElementById('main').scrollHeight + document.getElementById('act').offsetHeight + document.getElementById('nav').offsetHeight + document.getElementById('hdr').offsetHeight + 4); await page.setViewportSize({ width: WIDTH, height: Math.max(360, Math.min(tall, 5200)) }); await sleep(250);
      const s = await page.evaluate(() => ({ screen: window.__sm91.S.screen, week: window.__sm91.S.state.week, act: Array.from(document.querySelectorAll('#act [data-a]')).map(b => b.textContent.replace(/\s+/g, ' ').trim()).join(' | ') })); await page.screenshot({ path: path.join(OUT, `${LABEL}-${name}-${WIDTH}.png`) }); await page.setViewportSize({ width: WIDTH, height: 824 }); await sleep(80); console.log(LABEL, name, JSON.stringify(s)); };
    return { page, shot, game: o => page.evaluate(makeGame, o), tap: async (s, ms = 600) => { await page.click(s); await sleep(ms); }, close: async () => { await ctx.close(); server.close(); } }; };
  { const b = await open(FILE);
    console.log(JSON.stringify(await b.game(ONE))); await b.shot('one-home'); await b.tap('[data-a="play"]'); await b.shot('one-after-play');
    console.log(JSON.stringify(await b.game(TWO))); await b.tap('[data-a="play"]'); await b.shot('two-after-play');
    await b.tap('[data-a="pm-instant"], [data-a="md-instant"]', 900); await b.tap('[data-a="md-continue"]', 500); await b.shot('two-second-match');   // the European tie: offered on the Matchday screen in both builds
    console.log(JSON.stringify(await b.game(HOT))); await b.shot('hot-home'); await b.tap('[data-a="play"], [data-a="ready"]'); await b.shot('hot-after-first-tap'); await b.close(); }
  { const b = await open(PREVIEW); console.log(JSON.stringify(await b.game(RULES))); await b.shot('rules-home'); await b.tap('[data-a="play"]', 900); await b.shot('rules-after-play'); await b.close(); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
