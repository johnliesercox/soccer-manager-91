// Stage Q, Q-b5e: pictures of the screens the approved rules change, in the build BEFORE (Q-b5d) and AFTER, for John's review.
// NOT PART OF THE GAME. It opens a built customer game served on 127.0.0.1 (any request to another host refused), makes the same
// games in both builds by the engine's own functions, and takes pictures at phone width. Nothing is kept outside the page.
//   node tools/qb5e-review/pictures.js <label: before|after> <built customer file> <out dir> [<width, 384>]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [LABEL, FILE, OUT] = [process.argv[2], path.resolve(process.argv[3]), path.resolve(process.argv[4])], WIDTH = +(process.argv[5] || 384);
const sleep = ms => new Promise(r => setTimeout(r, ms));
// a game of the engine's own making, put in the page; o.off plays it under the Q-b5d rules (in the build after) and then loads it
// back with the rules on, as an older saved game would be
const makeGame = o => { const A = window.__sm91, E = A.E, Q = E.CFG.QB5E, keep = Q ? Object.assign({}, Q) : null;
  if (o.off && Q) for (const k of Object.keys(Q)) Q[k] = false;
  let g = E.newGame(Object.assign({ seed: o.seed, gameId: 'qb5e-review', startYouth: !o.off }, o.club !== undefined ? { userClub: o.club } : {}, o.mode ? { mode: o.mode } : {})); g.managers[0].managerName = 'John'; E.setCurrent(g, 0);
  const u = () => g.clubs[g.userClub]; if (o.staff) Object.assign(u().staff, o.staff);
  for (let w = 0; w < (o.weeks || 0); w++){ g.userSel = E.autoSelect(g, u(), u().formation).map(x => x.p.id); if (o.each) (new Function('g', 'E', 'w', o.each))(g, E, g.week); E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } }
  if (o.off && Q){ const j = JSON.stringify(g); Object.assign(Q, keep); g = E.restore(JSON.parse(j)); }
  A.S.state = g; if (o.after) (new Function('g', 'E', o.after))(g, E); A.S.results = null; A.S.md = null; A.S.pm = null;
  const S = A.S; S.tab = S.tab || {}; if (o.club_tab){ S.tab.club = o.club_tab; delete S.tab.mview; if (o.mview){ S.tab.mview = o.mview; S.tab.stall = true; } A.go('club'); }
  if (o.scout){ A.go('transfers'); S.tab.transfers = 'scout'; A.go('transfers'); }
  return { club: u().name, div: u().div, season: g.season, week: g.week, version: A.version, scout: u().staff.scout }; };
const CASES = [
  ['staff', { seed: 501, weeks: 12, staff: { coach: 1, physio: 1, scout: 1, youth: 0 }, after: `E.setStaff(g, 'scout', 3); E.setStaff(g, 'scout', 0);`, club_tab: 'staff' }],
  ['youth', { seed: 502, weeks: 30, each: `if (w === 1) E.setStaff(g, 'youth', 2); if (w === 20) E.setStaff(g, 'youth', 3);`, club_tab: 'youth' }],
  ['ground', { seed: 503, weeks: 6, club_tab: 'ground' }],
  ['scout-useless', { seed: 504, weeks: 4, after: `g.clubs[g.userClub].staff.scout = 0;`, scout: true, search: true }],
  ['scout-excellent', { seed: 504, weeks: 4, after: `g.clubs[g.userClub].staff.scout = 3;`, scout: true, search: true, next: true }],
  ['statement-older-save', { seed: 505, mode: 'big', weeks: 80, off: true, club_tab: 'money', mview: 'statement', bottom: '[data-f="record-ends"]' }],
];
(async () => { fs.mkdirSync(OUT, { recursive: true }); const browser = await chromium.launch();
  const server = await new Promise(done => { const s = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(FILE).pipe(res); }); s.listen(0, '127.0.0.1', () => done(s)); });
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 824 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); let refused = 0;
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => { refused++; return r.abort(); });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); await page.goto(`http://127.0.0.1:${server.address().port}/`); await sleep(700);
  await page.click('[data-a="setup"]'); await sleep(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(400);
  const full = async name => { const tall = await page.evaluate(() => document.getElementById('main').scrollHeight + document.getElementById('act').offsetHeight + document.getElementById('nav').offsetHeight + document.getElementById('hdr').offsetHeight + 4); await page.setViewportSize({ width: WIDTH, height: Math.max(360, Math.min(tall, 3600)) }); await sleep(250); await page.screenshot({ path: path.join(OUT, `${LABEL}-${name}-${WIDTH}.png`) }); await page.setViewportSize({ width: WIDTH, height: 824 }); await sleep(80); };
  for (const [name, o] of CASES){
    const info = await page.evaluate(makeGame, o); await sleep(300);
    if (o.search){ await page.click('[data-a="scoutgo"]'); await sleep(400); }
    if (o.bottom){ await page.evaluate(sel => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: 'end' }); }, o.bottom); await sleep(250); await page.screenshot({ path: path.join(OUT, `${LABEL}-${name}-${WIDTH}.png`) }); }
    else await full(name);
    if (o.next && await page.$('.rpager')){ await page.evaluate(() => document.querySelector('.rpager').scrollIntoView({ block: 'center' })); await sleep(250); await page.screenshot({ path: path.join(OUT, `${LABEL}-${name}-pager-${WIDTH}.png`) }); }
    if (o.next && await page.$('[data-a="rpage"][data-v="1"]')){ await page.click('[data-a="rpage"][data-v="1"]'); await sleep(350); await full(name + '-page2'); }
    console.log(LABEL, name, JSON.stringify(info));
  }
  console.log(LABEL, 'requests to other hosts refused:', refused);
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
