// Stage Q, Q-b5b (UI16, UI17): the before-and-after pictures for John's review. NOT PART OF THE GAME. READ ONLY: it opens two built
// games (the build before Q-b5b and this one), makes the same known games in each by the engine's own functions, and takes pictures
// of the Money screen at phone width. Any request to another host is refused.
//   node tools/qb5b-review/pictures.js <folder with the build before as index.html> <folder with this build as index.html> <out dir> [<width, 384>]
//   (the build before: git show c71d1ee:index.html)
// The games, and what was decided in each (nothing else was): A Blackpool, week 13: the cheapest listed player bought in week 5, five
// points of ground safety work in week 9. B the Skint scenario, week 6: a bank loan of £100,000 in week 2. C the Fallen giant
// scenario, week 23: nothing. D game A played on into its second season. E Arsenal in the Big job scenario, week 42: a bank loan of
// £900,000 in week 3.
const B = require('../qb5b-proposal/base.js'); const path = require('path'), fs = require('fs');
const BEFORE = path.resolve(process.argv[2]), AFTER = path.resolve(process.argv[3]), OUT = path.resolve(process.argv[4]), WIDTH = +(process.argv[5] || 384);
const eachA = `const u = g.clubs[g.userClub]; if (w === 5){ const c = g.transferList.map(t => ({ t, p: g.players[t.pid] })).filter(x => x.p && x.p.club >= 0 && x.p.club !== u.id).sort((a, b) => a.t.price - b.t.price)[0]; if (c) E.buyFromList(g, c.t.pid); } if (w === 9) E.improveSafety(g, 5);`;
const GAMES = { A: { seed: 19911216, club: 52, weeks: 12, each: eachA }, B: { seed: 19911216, club: 52, mode: 'skint', weeks: 5, each: `if (w === 2) E.takeLoan(g, 100000);` }, C: { seed: 19911216, club: 1, mode: 'giant', weeks: 22 },
  D3: { seed: 19911216, club: 52, weeks: 44, each: eachA }, D5: { seed: 19911216, club: 52, weeks: 46, each: eachA }, E: { seed: 19911216, club: 5, mode: 'big', weeks: 41, each: `if (w === 3) E.takeLoan(g, 900000);` } };
(async () => {
  { const b = await B.open(BEFORE, OUT, WIDTH); for (const k of ['A', 'B', 'C', 'D5', 'E']){ console.log('before', k, JSON.stringify(await b.game(GAMES[k]))); await b.full(`before-${k}-money`); } await b.close(); }
  { const b = await B.open(AFTER, OUT, WIDTH);
    const view = async (v, name, pre) => { await b.page.evaluate(() => { const A = window.__sm91; A.S.tab.club = 'money'; delete A.S.tab.mview; delete A.S.tab.stopen; delete A.S.tab.stall; A.go('club'); }); await b.sleep(80); if (v !== 'summary') await b.click(`[data-a="mview"][data-v="${v}"]`, 120); if (pre) await pre(); await b.full(name, 6400); };
    const open = keys => async () => { for (const k of keys) await b.click(`[data-a="stwk"][data-k="${k}"]`, 100); };
    console.log('after A', JSON.stringify(await b.game(GAMES.A))); await view('summary', 'after-A1-summary'); await view('forecast', 'after-A2-forecast'); await view('statement', 'after-A3-statement', open(['1-9-week', '1-5-week']));
    console.log('after B', JSON.stringify(await b.game(GAMES.B))); await view('summary', 'after-B1-summary'); await view('forecast', 'after-B2-forecast'); await view('statement', 'after-B3-statement', open(['1-2-week']));
    console.log('after C', JSON.stringify(await b.game(GAMES.C))); await view('summary', 'after-C1-summary'); await view('forecast', 'after-C2-forecast');
    console.log('after D3', JSON.stringify(await b.game(GAMES.D3))); await view('statement', 'after-D1-statement-latest', open(['1-42-summer', '2-1-week']));
    console.log('after D5', JSON.stringify(await b.game(GAMES.D5))); await view('statement', 'after-D2-statement-all', async () => { await b.click('[data-a="stall"]', 150); const k = await b.page.evaluate(() => { const r = document.querySelectorAll('.stm[data-k]'); return r[r.length - 1].dataset.k; }); await b.click(`[data-a="stwk"][data-k="${k}"]`, 120);
      await b.page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; }); }); await b.sleep(80);   // the tap scrolled the list: measure from the top
      const marks = await b.page.evaluate(() => { const rows = Array.from(document.querySelectorAll('#main .stm[data-k]')), card = document.querySelector('#main section.card'); const y = e => e.getBoundingClientRect(); return { afterSecond: y(rows[2]).bottom + window.scrollY, fromRow: y(rows[rows.length - 9]).top + window.scrollY, end: y(card).bottom + window.scrollY }; }); fs.writeFileSync(path.join(OUT, 'after-D2-marks.json'), JSON.stringify(marks)); });
    console.log('after E', JSON.stringify(await b.game(GAMES.E))); await view('summary', 'after-E1-summary'); await view('forecast', 'after-E2-forecast'); await view('statement', 'after-E3-statement');
    await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
