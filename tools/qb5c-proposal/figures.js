'use strict';
// Stage Q, Q-b5c: THE LAYOUT PROPOSAL of 17 December 2026. NOT PART OF THE GAME. READ ONLY: it plays games in memory and prints.
//   node tools/qb5c-proposal/figures.js            (about half a minute)
// What the proposed pre-match screen would show, checked against the game itself:
//   1. the example of the pictures, at each grade of scout;
//   2. the range of the figures, division by division, for the one fixed scale of the bars;
//   3. the figures beside the words the scout's report already gives (stronger, level, weaker): do they ever point opposite ways?
//   4. a club with a human manager: no figure at any grade;
//   5. your plan's lines: the same arithmetic as the match's own (Engine.matchModel);
//   6. reading the screen changes nothing: the game is the same text before and after, and the week that follows is the same week,
//      in the standard game and with the substitution rules on (where the game carries its own random numbers).
const path = require('path'); const E = require(path.join(__dirname, '..', '..', 'engine.js')); require('./model.js'); const Q = globalThis.QB5C;
const GR = ['Useless', 'Average', 'Good', 'Excellent'], r = Math.round, f1 = v => v.toFixed(1);
const pick = g => { const u = g.clubs[g.userClub]; g.userSel = E.autoSelect(g, u, u.formation).map(x => x.p.id); g.euroSel = g.userSel.slice(); };
const play = (g, weeks) => { for (let w = 0; w < weeks; w++){ pick(g); E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers) if (m.pendingReview) m.pendingReview = false; } pick(g); };
let bad = 0; const must = (c, m) => { if (!c){ bad++; console.log('  NOT AS EXPECTED:', m); } };

console.log('==== 1. The example of the pictures: Blackpool, season 1, week 13, away to their next opponents, nothing decided ====');
{ const g = E.newGame({ seed: 19911216, userClub: 52, gameId: 'qb5c' }); play(g, 12); const u = g.clubs[g.userClub];
  for (let gr = 0; gr <= 3; gr++){ u.staff.scout = gr; const m = Q.model(E, g); const t = m.theirs;
    console.log(`  ${GR[gr].padEnd(9)} ${u.name} (${m.form}): overall ${r(m.mine.all)}, defence ${r(m.mine.def)}, midfield ${r(m.mine.mid)}, attack ${r(m.mine.att)}  |  ${m.O.name}: ` + (!t? 'no figures' : `overall ${t.all !== undefined? r(t.all) : 'not shown'}, defence ${t.def !== undefined? r(t.def) : 'not shown'}, midfield ${t.mid !== undefined? r(t.mid) : 'not shown'}, attack ${t.att !== undefined? r(t.att) : 'not shown'}`));
    must(gr === 0? !t : gr === 1? (t && t.all !== undefined && t.def === undefined) : (t && t.all !== undefined && t.def !== undefined && t.mid !== undefined && t.att !== undefined), 'the figures shown at grade ' + GR[gr]); }
  u.staff.scout = 3; E.setTactics(g, 'm', 1); E.setTactics(g, 'r', 1); const m = Q.model(E, g);
  console.log(`  with the plan Attacking and High press, the lines as the match will use them: defence ${r(m.played.def)}, midfield ${r(m.played.mid)}, attack ${r(m.played.att)} (the eleven itself: ${r(m.mine.def)}, ${r(m.mine.mid)}, ${r(m.mine.att)})`);
  E.resetTactics(g); for (const f of Object.keys(E.FORMATIONS)){ u.formation = f; pick(g); const x = Q.model(E, g); console.log(`  in ${f}: overall ${r(x.mine.all)}, defence ${r(x.mine.def)}, midfield ${r(x.mine.mid)}, attack ${r(x.mine.att)}`); } }

console.log('\n==== 2. The range of the figures (every club at the start of three games): one scale for every bar ====');
{ const by = {}; let over = 0, n = 0, top = 0;
  for (const seed of [19911216, 7, 99]){ const g = E.newGame({ seed, userClub: 52, gameId: 'qb5c' });
    for (const c of g.clubs){ if (!c) continue; const s = E.teamStrength(E.autoSelect(g, c)); const v = [s.defEff, s.mid, s.att, E.sidePower(s)]; (by[c.div] = by[c.div] || []).push(...v); for (const x of v){ n++; if (x > 100) over++; top = Math.max(top, x); } } }
  for (const d of ['4', '3', '2', '1', '0']){ const a = by[d].slice().sort((x, y) => x - y); console.log(`  ${d === '0'? 'Clubs abroad' : 'Division ' + d}: ${f1(a[0])} to ${f1(a[a.length - 1])}, middle ${f1(a[a.length >> 1])}`); }
  console.log(`  above 100: ${over} of ${n} figures; the highest ${f1(top)}`);
  // the most a manager can make of a line: the strongest side at the start, in each formation
  const g = E.newGame({ seed: 19911216, userClub: 0, gameId: 'qb5c' }); const best = g.clubs.filter(c => c && c.div === 1).map(c => ({ c, p: E.sidePower(E.teamStrength(E.autoSelect(g, c))) })).sort((a, b) => b.p - a.p)[0].c; let hi = 0, hiIn = '';
  for (const f of Object.keys(E.FORMATIONS)){ const s = E.teamStrength(E.autoSelect(g, best, f)); const m = Math.max(s.defEff, s.mid, s.att); if (m > hi){ hi = m; hiIn = f; } }
  console.log(`  the strongest Division 1 side at the start (${best.name}): its highest line in any formation ${f1(hi)} (${hiIn})`); }

console.log('\n==== 3. The figures beside the words of the scout\'s report (an Excellent scout; four clubs, a season each) ====');
{ const tally = { all: { same: 0, levelDiffer: 0, equalNotLevel: 0, opposite: 0 }, line: { same: 0, levelDiffer: 0, equalNotLevel: 0, opposite: 0 } }; let fixtures = 0; const eg = [];
  for (const club of [52, 33, 17, 5]){ const g = E.newGame({ seed: 19911216 + club, userClub: club, gameId: 'qb5c' }), u = g.clubs[g.userClub]; u.staff.scout = 3;
    for (let w = 0; w < 42 && g.season === 1; w++){ pick(g); const m = Q.model(E, g);
      if (m && m.theirs && m.R.lines){ fixtures++; const one = (k, word, T) => { const d = Math.sign(r(m.theirs[k]) - r(m.mine[k])); if (d === word) T.same++; else if (word === 0) T.levelDiffer++; else if (d === 0){ T.equalNotLevel++; eg.push(`${u.name} v ${m.O.name}, ${k}: ${f1(m.mine[k])} and ${f1(m.theirs[k])}, both shown as ${r(m.mine[k])}, the report says ${word > 0? 'stronger' : 'weaker'}`); } else T.opposite++; };
        one('all', m.R.whole, tally.all); one('def', m.R.lines.def, tally.line); one('mid', m.R.lines.mid, tally.line); one('att', m.R.lines.att, tally.line); }
      E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } if (g.managers[0].pendingReview) g.managers[0].pendingReview = false; } }
  const say = (n, T) => console.log(`  ${n}: figures and words agree ${T.same}; the report says level and the whole figures differ ${T.levelDiffer}; the whole figures are equal and the report says stronger or weaker ${T.equalNotLevel}; pointing opposite ways ${T.opposite}`);
  console.log(`  ${fixtures} fixtures`); say('overall', tally.all); say('the three lines', tally.line); for (const e of eg.slice(0, 4)) console.log('    for example: ' + e);
  must(tally.all.opposite === 0 && tally.line.opposite === 0, 'a figure and a word pointing opposite ways'); }

console.log('\n==== 4. A club with a human manager: nothing of his side at any grade ====');
{ const g = E.newGame({ seed: 19911216, userClub: 52, managers: ['John', 'A second manager'], gameId: 'qb5c' }); let met = 0;
  const other = g.managers.map(m => m.userClub).filter(id => id !== g.userClub)[0]; console.log(`  managers at ${g.managers.map(m => g.clubs[m.userClub].name).join(' and ')}`);
  for (let w = 0; w < 42 && !met && g.season === 1; w++){ for (let i = 0; i < g.managers.length; i++) E.withManager(g, i, s => pick(s));
    const fx = E.scoutFixture(g); if (fx && fx.opp && fx.opp.id === other){ met = g.week; const u = g.clubs[g.userClub];
      for (let gr = 0; gr <= 3; gr++){ u.staff.scout = gr; const m = Q.model(E, g); must(m.theirs === null && m.R.human === true, 'no figure for a human manager at grade ' + GR[gr]); console.log(`  week ${g.week}, ${GR[gr].padEnd(9)}: ${m.O.name}: ${m.theirs? 'FIGURES SHOWN' : 'no figures'}; your own: overall ${r(m.mine.all)}, defence ${r(m.mine.def)}, midfield ${r(m.mine.mid)}, attack ${r(m.mine.att)}`); } u.staff.scout = 1; }
    E.advanceWeek(g); for (const m of g.managers) if (m.pendingReview) m.pendingReview = false; if (g.gameOver){ g.gameOver = null; } }
  must(met > 0, 'the two managers met in the season'); }

console.log('\n==== 5. Your plan\'s lines against the match\'s own arithmetic (Engine.matchModel), every plan of mentality and pressing ====');
{ const g = E.newGame({ seed: 19911216, userClub: 52, gameId: 'qb5c' }); play(g, 12); const u = g.clubs[g.userClub], T = E.CFG.TACTICS, C = E.CFG; let n = 0, worst = 0;
  const side = (s, t) => ({ mid: s.mid*(1 + T.PRESS_MID*t.r), att: s.att*(1 + (t.m > 0? T.ATT_UP : T.ATT_DOWN)*t.m), def: s.defEff*(1 - (t.m > 0? T.DEF_DOWN : T.DEF_UP)*t.m)*(1 - (t.r > 0? T.PRESS_DEF_HI : T.PRESS_DEF_LO)*t.r) });
  for (const mv of [-1, 0, 1]) for (const rv of [-1, 0, 1]){ E.setTactics(g, 'm', mv); E.setTactics(g, 'r', rv); const m = Q.model(E, g), fx = m.fx, home = fx.home? u : fx.opp, away = fx.home? fx.opp : u;
    const xiO = E.autoSelect(g, fx.opp), mm = E.matchModel(g, home, away, fx.home? m.xi : xiO, fx.home? xiO : m.xi, { neutral: !!fx.neutral });
    const eO = side(fx.home? mm.sA : mm.sH, fx.home? mm.tA : mm.tH), eU = m.played, k = C.MID_K;
    const pU = Math.pow(eU.mid, k)/(Math.pow(eU.mid, k) + Math.pow(eO.mid, k)), pEngine = fx.home? mm.pH : 1 - mm.pH; worst = Math.max(worst, Math.abs(pU - pEngine)); n++;
    // the goals each side's play is worth: the ratio of attack to the other defence, taken back out of the engine's own figure
    const muU = fx.home? mm.muH : mm.muA, tU = fx.home? mm.tH : mm.tA, tO = fx.home? mm.tA : mm.tH, adv = fx.neutral? 1 : fx.home? C.HOME_ADV : C.AWAY_ADV;
    const meet = (1 + T.PASS_PRESS*tU.p*tO.r)*(1 + T.SHOOT_BLOCK*tU.s*(-tO.m)), sd = C.MATCH_NOISE*(1 + T.SHOOT_SD*tU.s), level = Math.exp(-(sd*sd - C.MATCH_NOISE*C.MATCH_NOISE)/2);
    const mine = C.BASE_GOALS*adv*Math.pow(2*pU, C.POSS_POW*(1 - T.PASS_POSS*tU.p))*Math.pow(eU.att/eO.def, C.ATTDEF_POW)*meet*level; worst = Math.max(worst, Math.abs(mine - muU)); }
  E.resetTactics(g); console.log(`  ${n} plans: the share of the ball and the goals your play is worth, worked from the screen's lines, differ from the engine's by at most ${worst.toExponential(1)}`); must(worst < 1e-9, 'the plan lines are the match\'s own'); }

console.log('\n==== 6. Reading the screen changes nothing ====');
for (const subs of [false, true]){ const was = E.CFG.SUBS.on; E.CFG.SUBS.on = subs;
  const mk = () => { const g = E.newGame({ seed: 19911216, userClub: 52, gameId: 'qb5c' }); play(g, 6); g.clubs[g.userClub].staff.scout = 3; return g; };
  // one game is read ten times and then plays its week; a second, made the same way afterwards and never read, plays the same week.
  // (One after the other, not side by side: the standard game draws its random numbers from one sequence, so two games in step would
  // each take the other's. A reading that drew a number would therefore show here as a different week.)
  const a = mk(); const before = JSON.stringify(a); for (let i = 0; i < 10; i++){ Q.model(E, a); Q.model(E, a, { euro: true }); } const after = JSON.stringify(a); E.advanceWeek(a); const weekA = JSON.stringify(a);
  const b = mk(); must(JSON.stringify(b) === before, 'a game made the same way is the same text'); E.advanceWeek(b); const same = weekA === JSON.stringify(b);   // (with the rules on, advanceWeek plays the week's two steps itself)
  console.log(`  ${subs? 'substitution rules on ' : 'the standard game     '}: the game's text before and after ten readings ${before === after? 'the same' : 'DIFFERENT'} (${before.length.toLocaleString('en-GB')} characters); the week then played ${same? 'the same week as in a game never read' : 'DIFFERENT'}`);
  must(before === after && same, 'reading changes nothing, substitution rules ' + (subs? 'on' : 'off')); E.CFG.SUBS.on = was; }
console.log(bad? `\n${bad} NOT AS EXPECTED` : '\nall as expected');
process.exit(bad? 1 : 0);
