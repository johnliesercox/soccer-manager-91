// Stage Q, Q-b5e proposal (John, 17 December 2026, 22:21): the time-weighted youth coach, worked through his seven cases.
// NOTHING HERE IS IN THE GAME. The proposed calculation is written out below as a plain function, and the intake it would feed
// is the engine's own youthIntake, run from a copy of engine.js made in a scratch folder with the two places that read the youth
// coach's grade pointed at the proposed figure. The repository's engine.js is only read.
//
//   node tools/qb5e-proposal/youth-coach.js [--intakes 4000] [--academy 1]
//
// Grades: 0 none, 1 Average, 2 Good, 3 Excellent. A season has 42 weekly settlements (CFG.WEEKS); each week counts at the grade
// charged for it (under the approved wage rule, the highest grade employed during that week).
const fs = require('fs'), path = require('path'), os = require('os');
const args = process.argv.slice(2); const flag = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const N = +flag('--intakes', 4000), ACAD = +flag('--academy', 1);
const ROOT = path.join(__dirname, '..', '..');

// ---- the proposed calculation ----
// G, the youth coaching this season: the average of the grade charged for each week settled this season (0 to 3).
// Potential: every prospect of the intake gets round(4 x G) points of room to grow (today: 4 x the grade employed at the intake).
// Number: one extra prospect when G is 1.5 or more, that is when the season's average is nearer Good than Average (today: when
// the grade employed at the intake is Good or Excellent).
function proposal(weeks){
  const G = weeks.reduce((s, g) => s + g, 0) / weeks.length;
  return { G, bonus: Math.round(4 * G), extra: G >= 1.5 ? 1 : 0 };
}
function today(weeks){ const g = weeks[weeks.length - 1]; return { bonus: 4 * g, extra: g >= 2 ? 1 : 0 }; }
const W = 42, run = (...parts) => { const w = []; for (const [n, g] of parts) for (let i = 0; i < n; i++) w.push(g); if (w.length !== W) throw new Error('weeks ' + w.length); return w; };

// ---- the cases ----
const CASES = [
  ['1', 'No youth coach all season', run([42, 0])],
  ['2', 'Excellent all season', run([42, 3])],
  ['3a', 'Average to Excellent at halfway (weeks 1-21 Average, 22-42 Excellent)', run([21, 1], [21, 3])],
  ['3b', 'None to Excellent at halfway (weeks 1-21 none, 22-42 Excellent)', run([21, 0], [21, 3])],
  ['4a', 'Excellent, dismissed with four weeks left (weeks 1-38 Excellent, 39-42 none)', run([38, 3], [4, 0])],
  ['4b', 'Excellent all season but one week without him, in week 30 (his earlier example)', run([29, 3], [1, 0], [12, 3])],
  ['5', 'Excellent hired for the final week only (weeks 1-41 none)', run([41, 0], [1, 3])],
  ['6a', 'Several changes: none 1-10, Good 11-25, Excellent 26-30, Average 31-42', run([10, 0], [15, 2], [5, 3], [12, 1])],
  ['6b', 'Several changes: Good 1-12, Excellent 13-34, Good 35-42 (Excellent also for a moment in week 6: that week counts as Excellent)', run([5, 2], [1, 3], [6, 2], [22, 3], [8, 2])],
  ['7a', 'Old save opened in week 30 with Excellent employed, kept to the end (weeks 1-29 counted at the grade found: Excellent)', run([29, 3], [13, 3])],
  ['7b', 'Old save opened in week 30 with no youth coach, Excellent hired for the last two weeks', run([29, 0], [11, 0], [2, 3])],
  ['7c', 'Moves to a club in week 25 (a computer club: no youth coach before) and hires Excellent at once', run([24, 0], [18, 3])],
  ['7d', 'Relegation scrap: takes over in week 20 and hires Excellent at once', run([19, 0], [23, 3])],
];

// ---- the engine's own intake, from a scratch copy ----
let src = fs.readFileSync(path.join(ROOT, 'engine.js'), 'utf8');
const A = "const n = CFG.ACADEMY_INTAKE[lvl-1] + (coach>=2? 1 : 0);", B = "p.pot = clamp(p.skill + rInt(8,18) + coach*4 + lvl*2, p.skill+5, 99);";
if (!src.includes(A) || !src.includes(B)) throw new Error('youthIntake is not as expected');
src = src.replace(A, "const n = CFG.ACADEMY_INTAKE[lvl-1] + (club.__extra!==undefined? club.__extra : (coach>=2? 1 : 0));")
         .replace(B, "p.pot = clamp(p.skill + rInt(8,18) + (club.__bonus!==undefined? club.__bonus : coach*4) + lvl*2, p.skill+5, 99);");
const X = "if (typeof module!=='undefined') module.exports = Engine;";
if (!src.includes(X)) throw new Error('the export line is not as expected');
src = src.replace(X, "Engine.youthIntake = youthIntake;\n" + X);   // (the scratch copy only: the game does not export it)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qb5e-yc-')); fs.writeFileSync(path.join(tmp, 'engine.js'), src);
const E = require(path.join(tmp, 'engine.js'));
const st = E.newGame({ seed: 1991, managers: ['John'], gameId: 'qb5e-youth-coach' });
const u = st.clubs[st.userClub]; u.academy = ACAD;
const intakeOf = r => {
  u.__bonus = r.bonus; u.__extra = r.extra; let n = 0, room = 0, skill = 0;
  for (let i = 0; i < N; i++){
    for (const id of u.reserves) { const p = st.players[id]; if (p) p.club = -1; } u.reserves = [];
    E.youthIntake(st, u);
    for (const id of u.reserves){ const p = st.players[id]; n++; room += p.pot - p.skill; skill += p.skill; delete st.players[id]; }
  }
  st.news = []; return { prospects: n / N, room: room / n, skill: skill / n };
};
if (!E.youthIntake) throw new Error('youthIntake is not exported');
const f1 = x => x.toFixed(1), f2 = x => x.toFixed(2), money = x => '£' + Math.round(x).toLocaleString('en-GB');
const wageOf = weeks => weeks.reduce((s, g) => s + E.CFG.STAFF_WAGE[g] * E.CFG.STAFF_DIV_MULT[4], 0);
console.log(`Youth coach, proposed and today. Academy grade ${ACAD}, Division 4, ${N} intakes a line, from the engine's own intake (seed 1991).`);
console.log(`Prospects: how many arrive. Room: average points of potential above skill. Wages: the youth coach's wages for the 42 weeks, Division 4 rates.\n`);
for (const [id, label, weeks] of CASES){
  const p = proposal(weeks), t = today(weeks), mp = intakeOf(p), mt = intakeOf(t);
  console.log(`${id}. ${label}`);
  console.log(`   G = ${f2(p.G)}; proposed: +${p.bonus} potential, ${p.extra ? 'one extra prospect' : 'no extra prospect'}; measured ${f2(mp.prospects)} prospects, room ${f1(mp.room)}, skill ${f1(mp.skill)}`);
  console.log(`   today (grade at the intake ${weeks[W - 1]}): +${t.bonus}, ${t.extra ? 'one extra' : 'no extra'}; measured ${f2(mt.prospects)} prospects, room ${f1(mt.room)}; wages ${money(wageOf(weeks))}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
