// Stage Q, Q-b5b: THE LAYOUT PROPOSAL of 16 December 2026. NOT PART OF THE GAME. Makes the proposal's pictures at phone width.
//   node tools/qb5b-proposal/pictures.js <out dir> [<width, 384>] [<A|B|C|D>]      (the game is built first: python3 build.py)
// Three real games, each made and played by the engine (the first is also played on into its second season). What was decided in
// each is written beside it below; nothing else was.
const B = require('./base.js'); const path = require('path'), fs = require('fs');
const OUT = path.resolve(process.argv[2] || 'qb5b-pictures'), WIDTH = +(process.argv[3] || 384), ONLY = process.argv[4] || '', SITE = path.join(__dirname, '..', '..');
(async () => { const b = await B.open(SITE, OUT, WIDTH); await b.page.addScriptTag({ path: path.join(__dirname, 'layouts.js') });
  const show = async (view, o, name) => { const r = await b.page.evaluate(([v, o]) => window.QB5BL.show(v, o), [view, o || null]); await b.sleep(150); await b.full(name); };
  const reset = async () => { await b.page.evaluate(() => { const A = window.__sm91; A.S.tab.club = 'money'; A.go('club'); }); await b.sleep(120); };
  // A. Blackpool, the standard known game. Two real decisions made through the game's own actions so that the example has one-off movements:
  //    in week 5 the cheapest listed player the bank will fund is bought; in week 9 five points of ground safety work are ordered.
  const eachA = `const u = g.clubs[g.userClub]; if (w === 5){ const c = g.transferList.map(t => ({ t, p: g.players[t.pid] })).filter(x => x.p && x.p.club >= 0 && x.p.club !== u.id).sort((a, b) => a.t.price - b.t.price)[0]; if (c) window.__bought = [c.p.name, c.t.price, E.buyFromList(g, c.t.pid)]; } if (w === 9) window.__safety = E.improveSafety(g, 5);`;
  if (!ONLY || ONLY === 'A'){ console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 12, each: eachA })), JSON.stringify(await b.page.evaluate(() => [window.__bought, window.__safety])));
    await show('summary', null, 'A1-summary-blackpool-s1w13'); await reset(); await show('forecast', null, 'A2-forecast-blackpool-s1w13'); await reset(); await show('statement', { open: ['1-9-week', '1-5-week'] }, 'A3-statement-blackpool-s1w13'); }
  // B. Skint: the game's own scenario. One real decision: a bank loan of £100,000 taken in week 2.
  if (!ONLY || ONLY === 'B'){ console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, mode: 'skint', weeks: 5, each: `if (w === 2) window.__loan = E.takeLoan(g, 100000);` })), JSON.stringify(await b.page.evaluate(() => window.__loan)));
    await show('summary', null, 'B1-summary-skint-s1w6'); await reset(); await show('forecast', null, 'B2-forecast-skint-s1w6'); await reset(); await show('statement', { open: ['1-2-week'] }, 'B3-statement-skint-s1w6'); }
  // C. Fallen giant: the game's own scenario, nothing decided.
  if (!ONLY || ONLY === 'C'){ console.log(JSON.stringify(await b.game({ seed: 19911216, club: 1, mode: 'giant', weeks: 22 }))); await show('forecast', null, 'C2-forecast-giant-s1w23'); await reset(); await show('summary', null, 'C1-summary-giant-s1w23'); }
  // D. Blackpool again (game A), played on into its second season: the summer, and a record that no longer reaches the start.
  if (!ONLY || ONLY === 'D'){ console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 44, each: eachA }))); await show('statement', { open: ['1-42-summer', '2-1-week'], limit: 10 }, 'D1-statement-blackpool-s2w3-latest');
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 46, each: eachA }))); const keys = await b.page.evaluate(() => window.QB5BL.keys()); console.log('rows', keys.length, 'first', keys[0]); await b.page.evaluate(k => window.QB5BL.show('statement', { open: [k] }), keys[0]); await b.sleep(150);
    const marks = await b.page.evaluate(() => { const rows = Array.from(document.querySelectorAll('.q5b .q5-st')), card = document.querySelector('.q5b section.card'); const y = e => e.getBoundingClientRect(); return { afterSecond: y(rows[2]).bottom + window.scrollY, fromRow: y(rows[rows.length - 9]).top + window.scrollY, end: y(card).bottom + window.scrollY }; });
    fs.writeFileSync(path.join(OUT, 'D3-marks.json'), JSON.stringify(marks)); console.log(JSON.stringify(marks)); await b.full('D3-statement-blackpool-s2w5-record-incomplete', 6400); }
  await b.close(); })().catch(e => { console.error(e); process.exit(1); });
