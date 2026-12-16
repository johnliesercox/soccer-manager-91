'use strict';
// Stage Q, Q-b5a (Q34 and UI11): does any table of players stick out of its card? READ ONLY: it opens built games in the test browser,
// makes one known game in each, and measures every table on seven screens against the card it sits in.
//
// John, 16 December 2026: "Please verify the fix across the relevant mobile widths, particularly between 380 and 400 points, and with
// an Excellent scout." A table can be too wide for its card without being too wide for the screen, so the pictures' own check (which
// looks for anything wider than the screen) does not see it; this does.
//
//   node tools/table-fit.js <label>=<built game file> [<label>=<file> ...] [--widths 360,384,...] [--scouts 1,3] [--long]
//   --long also gives the first player on the For sale list the longest name the game can make, and reports that row separately.
// For each width, grade of scout and screen it prints, for each build, the widest table's width, its card's width and how far the
// table's last cell sticks out of the card (0 or less: it fits). It exits 1 if, in the LAST build named, any table sticks out.
// No request leaves the machine: the games are served from this machine and anything else is refused.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require(process.env.SM91_PLAYWRIGHT || 'playwright');
const args = process.argv.slice(2), builds = args.filter(a => /^[^-][^=]*=/.test(a)).map(a => { const i = a.indexOf('='); return [a.slice(0, i), path.resolve(a.slice(i + 1))]; });
const opt = (k, d) => { const i = args.indexOf(k); return i < 0? d : args[i + 1]; };
const WIDTHS = opt('--widths', '360,375,380,384,390,393,400,412,430').split(',').map(Number), SCOUTS = opt('--scouts', '1,3').split(',').map(Number), LONG = args.includes('--long');
if (!builds.length){ console.error('usage: node tools/table-fit.js <label>=<built game file> [...] [--widths ...] [--scouts ...] [--long]'); process.exit(2); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const browser = await chromium.launch(); let out = 0; const last = builds[builds.length - 1][0];
  const servers = {}; for (const [label, file] of builds){ const srv = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(file).pipe(res); }); await new Promise(r => srv.listen(0, '127.0.0.1', r)); servers[label] = srv; }
  for (const width of WIDTHS) for (const scout of SCOUTS){ const res = {};
    for (const [label] of builds){ const URL = `http://127.0.0.1:${servers[label].address().port}/`;
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
      await ctx.addInitScript(() => { let s = 19911216 >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__reseed = v => { s = v >>> 0; }; });
      const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', label, e.message)); await page.goto(URL); await sleep(700); await page.click('[data-a="setup"]'); await sleep(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(400);
      await page.evaluate(sc => { window.__reseed(19911216); const A = window.__sm91, E = A.E; const g = E.newGame({ seed: 19911216, userClub: 52 }); A.S.state = g; const u = () => g.clubs[g.userClub]; u().staff.scout = sc; const pick = () => { g.userSel = E.autoSelect(g, u(), u().formation).map(x => x.p.id); g.euroSel = g.userSel.slice(); };
        for (let w = 0; w < 12; w++){ pick(); E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } } pick(); E.releasePlayer(g, E.squadOf(g, u()).slice().sort((a, b) => a.skill - b.skill)[0].id); pick(); A.go('home'); }, scout);
      const fit = async name => { await sleep(220); const o = await page.evaluate(() => Array.from(document.querySelectorAll('#main table')).map(t => { const c = t.closest('section') || t.parentElement, tr = t.getBoundingClientRect(), cr = c.getBoundingClientRect(); const lastCells = Array.from(t.querySelectorAll('tr')).map(r => r.lastElementChild.getBoundingClientRect().right); return [Math.round(tr.width), Math.round(cr.width), Math.round(Math.max(...lastCells) - cr.right)]; })); (res[name] = res[name] || {})[label] = o; };
      await page.click('[data-nav="squad"]'); await fit('squad');
      await page.click('[data-nav="transfers"]'); await sleep(120); await page.click('[data-a="ttab"][data-t="list"]'); await fit('for sale');
      if (LONG){ const nm = await page.evaluate(() => { const A = window.__sm91, g = A.S.state, u = g.clubs[g.userClub]; const all = Object.values(g.players).map(p => p.name), w = n => n.split(' '); const first = all.map(n => w(n)[0]).sort((a, b) => b.length - a.length)[0], sur = all.map(n => w(n).slice(1).join(' ')).sort((a, b) => b.length - a.length)[0];
          const tl = g.transferList.find(t => { const p = g.players[t.pid]; return p && p.club >= 0 && p.club !== u.id; }); const p = g.players[tl.pid]; p.name = first + ' ' + sur; const longest = g.clubs.slice().sort((a, b) => b.short.length - a.short.length)[0]; g.clubs[p.club].short = longest.short; tl.price = 1250000; A.render(); return p.name + ' / ' + longest.short; }); res['for sale, longest name']= res['for sale, longest name'] || {}; res['for sale, longest name'].__name = nm; await fit('for sale, longest name'); }
      await page.click('[data-a="ttab"][data-t="free"]'); await fit('free transfers');
      await page.click('[data-a="ttab"][data-t="scout"]'); await sleep(120); await page.click('[data-a="scoutgo"]'); await fit('scout search');
      await page.evaluate(() => { const A = window.__sm91, g = A.S.state, u = g.clubs[g.userClub]; const o = g.clubs.find(c => c.div === u.div && c.id !== u.id); A.S.tab.scout = Object.assign(A.S.tab.scout || {}, { club: o.id }); A.render(); }); await fit('a club browsed');
      await page.click('[data-nav="squad"]'); await sleep(120); if (await page.$('[data-a="trainpick"]')){ await page.click('[data-a="trainpick"]'); await fit('priority player list'); }
      await page.click('[data-nav="table"]'); await fit('league table');
      await ctx.close(); }
    for (const k of Object.keys(res)){ const parts = builds.map(([label]) => { const o = res[k][label] || []; const worst = o.length? o.slice().sort((a, b) => b[2] - a[2])[0] : null; return `${label} ${worst? `${worst[0]} in ${worst[1]}, ${worst[2] > 0? 'OUT BY ' + worst[2] : 'fits'}` : 'no table'}`; });
      const o = res[k][last] || []; const bad = o.some(x => x[2] > 0); if (bad) out++;
      console.log(`${String(width).padStart(3)} points, scout ${scout}, ${k.padEnd(24)} ${parts.join(' | ')}${res[k].__name? '   (' + res[k].__name + ')' : ''}${bad? '   <-- STICKS OUT' : ''}`); } }
  await browser.close(); for (const k of Object.keys(servers)) servers[k].close();
  console.log(out? `${out} tables stick out of their cards in "${last}"` : `no table sticks out of its card in "${last}"`); process.exit(out? 1 : 0); })().catch(e => { console.error(e); process.exit(2); });
