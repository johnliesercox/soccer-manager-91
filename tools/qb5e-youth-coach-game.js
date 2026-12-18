// Stage Q, Q-b5e: the time-weighted youth coach (Option A of Y1, approved 18 December 2026, 11:22), measured in the game itself.
// NOT PART OF THE GAME. Each of John's cases is played as real seasons of the customer rules from a new Division 4 game (academy
// grade 1, as every club starts), the youth coach set before each week as the case says; the summer intake is the game's own.
// For each case: the season's average grade G as the game recorded it, the points of potential and extra prospect the rule gives,
// and what the intakes actually brought over many seasons (prospects, and the average room to grow above skill). Wages are the
// youth coach's for the season at Division 4 rates, at the grade paid for each week.
//
// A coach employed at any point in a week is paid for that week (the approved wage rule), so a dismissal counts from the next
// week: "dismissed in week 39" means weeks 1 to 39 are paid at Excellent.
//
//   node tools/qb5e-youth-coach-game.js [seasons per case, 40]
const path = require('path'); const E = require(path.join(__dirname, '..', 'engine.js'));
const N = +(process.argv[2] || 40), W = 42;
const run = (...parts) => { const w = []; for (const [n, g] of parts) for (let i = 0; i < n; i++) w.push(g); return w; };
const CASES = [
  ['1. No youth coach', run([42, 0])],
  ['2. Excellent all season', run([42, 3])],
  ['3. Average, then Excellent from week 22', run([21, 1], [21, 3])],
  ['3. None, then Excellent from week 22', run([21, 0], [21, 3])],
  ['4. Excellent, dismissed in week 39', run([38, 3], [4, 0])],
  ['4. Excellent, dismissed in week 36', run([35, 3], [7, 0])],
  ['4. One settled week without him (dismissed in week 30, back in week 32)', run([29, 3], [2, 0], [11, 3])],
  ['5. Excellent hired for the final week only', run([41, 0], [1, 3])],
  ['6. None 1-10, Good from 11, Excellent from 26, Average from 31', run([10, 0], [15, 2], [5, 3], [12, 1])],
  ['6. Good, Excellent from 13, Good from 35, and Excellent for a moment in week 6', run([12, 2], [22, 3], [8, 2]), [6]],
];
const names = ['none', 'Average', 'Good', 'Excellent'];
console.log(`The time-weighted youth coach in the game: ${N} seasons a case, Division 4, academy grade 1, the customer rules.\n`);
console.log('case | G as recorded | rule: potential, extra prospect | measured: prospects a season, average room to grow | youth coach wages');
for (const [label, weeks, moment] of CASES){
  let G = null, bonus = null, extra = null, prospects = 0, room = 0, rn = 0, wages = 0;
  for (let s = 0; s < N; s++){
    const st = E.newGame({ seed: 12000 + s, managers: ['John'], gameId: 'ycg-' + s }), u = st.clubs[st.userClub]; let paid = 0;
    for (let w = 1; w <= W; w++){ E.setStaff(st, 'youth', weeks[w - 1]); if (moment && moment.includes(w)){ E.setStaff(st, 'youth', 3); E.setStaff(st, 'youth', weeks[w - 1]); }
      paid += E.CFG.STAFF_WAGE[E.staffGradesThisWeek(u).youth] * E.CFG.STAFF_DIV_MULT[u.div];
      if (w === W){ const y = E.youthCoaching(u), g = E.staffGradesThisWeek(u).youth; const sum = y.sum + g, n = y.weeks + 1; G = sum / n; bonus = Math.round(4 * sum / n); extra = 2 * sum >= 3 * n; }
      let top = 0; for (const id in st.players) top = Math.max(top, +id);
      E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
      if (w === W){ const note = st.news.map(x => x.text).find(x => /^Youth intake: /.test(x)) || ''; const nm = (note.match(/([^:,]+?) \((GK|DEF|MID|FWD), \d+\)/g) || []).map(x => x.replace(/ \((GK|DEF|MID|FWD), \d+\)$/, '').trim());
        prospects += nm.length; for (const name of nm){ const p = Object.values(st.players).find(q => +q.id > top && q.name === name); if (p){ room += p.pot - p.skill; rn++; } } } }
    if (s === 0) wages = paid;
  }
  console.log(`${label} | ${G.toFixed(2)} | +${bonus}, ${extra ? 'yes' : 'no'} | ${(prospects / N).toFixed(2)}, ${(room / rn).toFixed(1)} | £${Math.round(wages).toLocaleString('en-GB')}`);
}
