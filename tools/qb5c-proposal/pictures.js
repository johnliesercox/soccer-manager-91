// Stage Q, Q-b5c: THE LAYOUT PROPOSAL of 17 December 2026. NOT PART OF THE GAME. Makes the proposal's pictures at phone width, and
// measures that nothing of the proposed screen is wider than the screen, outside its card or cut off.
//   node tools/qb5c-proposal/pictures.js <out dir> [<width, 384>] [fit]
//     the game is built first:                 python3 build.py
//     and, for the rules-on picture (D):       PREVIEW=subs python3 build.py
//     fit: no pictures, only the measurements at that width (every case below, and the longest club names in the game)
// Real games, each made and played by the engine, the team picked each week by the game's own selector. What was set for a picture is
// written beside it below (a scout's grade, a match plan); nothing else was.
const B = require('./base.js'); const path = require('path'), fs = require('fs');
const OUT = path.resolve(process.argv[2] || 'qb5c-pictures'), WIDTH = +(process.argv[3] || 384), FIT = process.argv[4] === 'fit', SITE = path.join(__dirname, '..', '..');
const report = []; let unfit = 0;
(async () => {
  const run = async (index, body) => { const b = await B.open(SITE, OUT, WIDTH, index); await b.page.addScriptTag({ path: path.join(__dirname, 'layouts.js') });
    const show = async (o, name, also) => { const r = await b.page.evaluate(o => window.QB5CL.show(o), o || {}); await b.sleep(150); const f = await b.page.evaluate(() => window.QB5CL.fit()); if (f.bad.length) unfit++;
      report.push(`${String(WIDTH).padStart(3)}  ${name.padEnd(34)} ${f.bad.length? 'DOES NOT FIT: ' + f.bad.join(' | ') : 'fits'}; the bar at the foot ${f.bar} points, the menu ${f.nav}`); if (!FIT){ await b.full(name); if (also) for (const h of also) await b.arrive(name, h); } return r; };
    await body(b, show); await b.close(); };
  const scout = n => `g.clubs[g.userClub].staff.scout = ${n};`;

  await run('index.html', async (b, show) => {
    // T. Today, for comparison: Home, and the Matchday screen that follows Play the match (by which time the week has been played)
    if (!FIT){ console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 12 }))); await b.full('T1-today-home'); await b.click('[data-a="play"]', 900); await b.full('T2-today-matchday'); }
    // A. Blackpool, Division 4, season 1, week 13, away to Darlington. Nothing decided. Set for the pictures: the scout's grade.
    for (const [n, name] of [[0, 'useless'], [1, 'average'], [2, 'good'], [3, 'excellent']]){ console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 12, after: scout(n) })));
      console.log(JSON.stringify(await show({}, `A${n}-${name}`, n === 3? [700, 640] : null))); }
    //    the same week with a match plan set (Attacking, High press), an Excellent scout: the plan's line; and the alternative, the bars as the plan leaves them
    const planned = { seed: 19911216, club: 52, weeks: 12, after: scout(3) + `E.setTactics(g, 'm', 1); E.setTactics(g, 'r', 1);` };
    console.log(JSON.stringify(await b.game(planned))); console.log(JSON.stringify(await show({}, 'A4-excellent-with-a-plan'))); await show({ withPlan: true }, 'A5-alternative-bars-with-the-plan');
    //    and the bar as the Q-b5c build would have it, before the text match exists (Q-b5d)
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 12, after: scout(2) }))); await show({ text: false }, 'A6-the-bar-before-the-text-match');
    // B. Two matches in a week: Arsenal, Division 1, week 5: Manchester City at home in the league, then Ajax away in the European Cup. Set: an Excellent scout.
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 0, weeks: 4, after: scout(3) }))); console.log(JSON.stringify(await show({}, 'B1-two-matches-arsenal')));
    // C. A hot-seat game of two managers. C1: John's turn before a match against a computer club (his scout is Average, as every club's is at the start).
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 12, managers: ['John', 'Alex'] }))); console.log(JSON.stringify(await show({ mode: 'hot' }, 'C1-hot-seat-ready')));
    //    C2: the week the two managers meet. Set: John's scout made Excellent, to show that no grade reports another manager's side.
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 42, managers: ['John', 'Alex'], each: `const f = E.scoutFixture(g); if (f && f.opp && E.isHuman(g, f.opp.id)){ log.push('they meet in week ' + g.week); return true; }`, after: scout(3) }))); console.log(JSON.stringify(await show({ mode: 'hot' }, 'C2-hot-seat-two-managers-meet')));
    // E. The longest club names in the game, meeting each other: Wolverhampton Wanderers and Brighton & Hove Albion (Division 2). Set: an Excellent scout and a plan.
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 27, weeks: 42, each: `const f = E.scoutFixture(g); if (f && f.opp && f.opp.id === 21){ log.push('they meet in week ' + g.week); return true; }`, after: scout(3) + `E.setTactics(g, 'm', -1); E.setTactics(g, 'r', -1); E.setTactics(g, 'p', 1); E.setTactics(g, 's', 1);` }))); console.log(JSON.stringify(await show({}, 'E1-longest-names')));
    //    and a figure of three digits, which no club has at the start of a game: the same screen with the figures of the model raised for the measurement only
    if (FIT){ await b.page.evaluate(() => { const m0 = window.QB5C.model; window.QB5C.model = (E, st, o) => { const m = m0(E, st, o); if (m){ for (const k of Object.keys(m.mine)) m.mine[k] = 104 + k.length; if (m.theirs) for (const k of Object.keys(m.theirs)) m.theirs[k] = 101 + k.length; } return m; }; }); await show({}, 'E2-three-digit-figures'); }
  });
  // D. The rules-on preview (its own build): Blackpool, the two substitutes named in week 1 (the assistant's own choice, named by the manager), the eleven picked afresh each
  //    week by the game's selector. The picture is the first week with a match in which a named substitute is not available for the bench.
  const prev = path.join(SITE, 'soccer-manager-91-subs-preview.html');
  if (fs.existsSync(prev)) await run('soccer-manager-91-subs-preview.html', async (b, show) => {
    const each = `const u = g.clubs[g.userClub], xi = E.buildXI(g, u, g.userSel, u.formation); if (w === 1 && g.season === 1){ u.subsPlan = { bench: E.autoBench(g, u, xi).map(p => p.id), planned: [], cover: null }; log.push('named: ' + u.subsPlan.bench.map(id => g.players[id].name).join(', ')); return false; } const b = E.subsBenchFor(g, u, xi, u.subsPlan.bench); if (b.fill.length && E.scoutFixture(g)){ log.push('week ' + g.week + ': ' + b.fill.map(f => f.p.name + ' for ' + f.forName + ' (' + f.why + ')').join('; ')); return true; }`;
    console.log(JSON.stringify(await b.game({ seed: 19911216, club: 52, weeks: 42, each, after: scout(2) }))); console.log(JSON.stringify(await show({ mode: 'rules' }, 'D1-rules-on-preview'))); });
  else console.log('NO RULES-ON PREVIEW BUILD: run PREVIEW=subs python3 build.py for picture D');
  console.log('\n' + report.join('\n')); console.log(unfit? `\n${unfit} SCREENS DO NOT FIT` : '\nevery screen fits');
  if (FIT) fs.appendFileSync(path.join(OUT, 'fit.txt'), report.join('\n') + '\n');
  process.exit(unfit? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
