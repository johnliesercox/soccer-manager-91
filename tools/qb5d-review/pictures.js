// Stage Q, Q-b5d (UI14): the pictures of the build BEFORE and of this one, for John's review. NOT PART OF THE GAME. It opens a built
// game, makes known games in it by the engine's own functions, and takes pictures at phone width of the screens where the choice of how
// to follow a match is made. The week is played in the page only, as the screens would play it: nothing leaves the page, and any
// request to another host is refused. The text match's own pictures come from tools/textmatch-fit.js --shots.
//   node tools/qb5d-review/pictures.js <label: before|after> <built customer file> <built rules-on preview file> <out dir> [<width, 384>]
//   (the build before: git archive 5f65e19, the tested code of Q-b5c, then python3 build.py and PREVIEW=subs python3 build.py)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [LABEL, FILE, PREVIEW, OUT] = [process.argv[2], path.resolve(process.argv[3]), path.resolve(process.argv[4]), path.resolve(process.argv[5])], WIDTH = +(process.argv[6] || 384);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const makeGame = o => { const A = window.__sm91, E = A.E; const g = E.newGame({ seed: o.seed, userClub: o.club, gameId: 'qb5c' }); g.managers[0].managerName = 'John'; E.setCurrent(g, 0); A.S.state = g;
  const pick = () => { const u = g.clubs[g.userClub]; g.userSel = E.autoSelect(g, u, u.formation).map(x => x.p.id); g.euroSel = g.userSel.slice(); };
  for (let w = 0; w < o.weeks; w++){ pick(); if (o.each) (new Function('g', 'E', 'w', o.each))(g, E, g.week); E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } g.managers[0].pendingReview = false; }
  pick(); if (o.after) (new Function('g', 'E', o.after))(g, E); A.S.oppo = null; A.S.pm = null; A.S.results = null; A.S.md = null; A.go('home'); return { club: g.clubs[g.userClub].name, week: g.week, version: A.version }; };
(async () => { fs.mkdirSync(OUT, { recursive: true }); const browser = await chromium.launch();
  const open = async file => { const server = await new Promise(done => { const s = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(file).pipe(res); }); s.listen(0, '127.0.0.1', () => done(s)); });
    const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 824 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
    const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); await page.goto(`http://127.0.0.1:${server.address().port}/`); await sleep(700); await page.click('[data-a="setup"]'); await sleep(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(400);
    const shot = async name => { const tall = await page.evaluate(() => { const m = document.getElementById('main'), a = document.getElementById('act'), n = document.getElementById('nav'), h = document.getElementById('hdr'); return m.scrollHeight + a.offsetHeight + (n.offsetParent? n.offsetHeight : 0) + (h.offsetParent? h.offsetHeight : 0) + 6; }); await page.setViewportSize({ width: WIDTH, height: Math.max(360, Math.min(tall, 5200)) }); await sleep(250);
      const s = await page.evaluate(() => ({ screen: window.__sm91.S.screen, buttons: Array.from(document.querySelectorAll('#act [data-a], #main .b[data-a]')).map(b => b.dataset.a).join(' ') })); await page.screenshot({ path: path.join(OUT, `${LABEL}-${name}-${WIDTH}.png`) }); await page.setViewportSize({ width: WIDTH, height: 824 }); await sleep(80); console.log(LABEL, name, JSON.stringify(s)); };
    return { page, shot, game: o => page.evaluate(makeGame, o), tap: async (s, ms = 600) => { await page.click(s); await sleep(ms); }, ev: f => page.evaluate(f), close: async () => { await ctx.close(); server.close(); } }; };
  { const b = await open(FILE);
    // Blackpool, week 13, away to Darlington, a Good scout: the Pre-match screen
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 12, after: 'g.clubs[g.userClub].staff.scout = 2;' }))); await b.tap('[data-a="play"]', 300); await b.shot('one-prematch');
    // Arsenal, week 5: the league match by Instant result, then the European tie on the Matchday screen
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 0, weeks: 4, after: 'g.clubs[g.userClub].staff.scout = 3;' }))); await b.tap('[data-a="play"]', 300); await b.tap('[data-a="pm-instant"]', 900); await b.tap('[data-a="md-continue"]', 500); await b.shot('two-matchday');
    await b.close(); }
  { const b = await open(PREVIEW);
    // the rules-on preview, Blackpool, week 4: the Pre-match screen; The first half screen; and after the team talk, the Matchday screen
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 3 }))); await b.tap('[data-a="play"]', 300); await b.shot('rules-prematch');
    await b.tap('[data-a="pm-htskip"]', 900); await b.tap('[data-a="sb-htseal"]', 1500); await b.shot('rules-second-half');
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 3 }))); await b.ev(() => { const A = window.__sm91, E = A.E, g = A.S.state; E.subsWeekStart(g); const it = E.subsWeekPending(g, 0)[0]; A.S.ht = { mgr: 0, v: E.subsWeekView(g, it.i, it.s) }; A.go('htfirst'); }); await new Promise(r => setTimeout(r, 300)); await b.shot('rules-first-half-screen');
    await b.close(); }
  await browser.close(); })().catch(e => { console.error(e); process.exit(1); });
