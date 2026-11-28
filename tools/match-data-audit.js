#!/usr/bin/env node
'use strict';
// What the match simulation really knows about a match, measured on the game as it stands. Written for the scope proposal for
// player ratings, match reports and opposition scouting (MILESTONE-3-PROPOSAL.md). It plays seasons through the engine and reads
// what each match returns. It changes nothing and nothing in the game uses it.
//
//   node tools/match-data-audit.js              6 worlds of 2 seasons (about half a minute)
//   WORLDS=12 SEASONS=3 node tools/match-data-audit.js
//
// Part 4 is a TRIAL of a rating made only from what the engine holds. It is there to show whether such a rating has enough
// spread to be worth looking at. It is not a proposed rule: the rule would be designed, measured and approved in its own slice.
// (The trial works the "before luck" figures out again after the week has been played, when fitness has moved a little, so they
// are close and not exact. A real rule would take them at the moment of the match, where they are exact.)
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js'));
const WORLDS = +(process.env.WORLDS || 6), SEASONS = +(process.env.SEASONS || 2), U = 20;
const mean = a => a.length? a.reduce((x, y) => x + y, 0)/a.length : NaN, sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m)*(x - m)))); };
const pct = (a, f) => a.length? 100*a.filter(f).length/a.length : NaN, f = (x, n = 1) => x === x? x.toFixed(n) : 'n/a';
const corr = (x, y) => { const mx = mean(x), my = mean(y); let a = 0, b = 0, c = 0; for (let i = 0; i < x.length; i++){ a += (x[i] - mx)*(y[i] - my); b += (x[i] - mx)*(x[i] - mx); c += (y[i] - my)*(y[i] - my); } return a/Math.sqrt(b*c); };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

let matches = 0, goals = 0, cards = 0, reds = 0, injuries = 0, starters = 0, withEvent = 0, extra = 0, cupTies = 0;
const poss = [], xg = [], luck = [], finishing = [], ratings = [], motmScored = [], motmWon = [], twins = [];
const byPlayer = {}, sizes = [], perWeek = [];
function trial(m){
  // the trial rating: 6.0, moved by what the engine holds about the match and about him
  let M; try { M = E.matchModel ? E.matchModel(m.state, m.home, m.away, m.xiH, m.xiA, m.opts || {}) : null; } catch (e) { M = null; }
  const out = [];
  for (const side of ['H', 'A']){ const xi = side === 'H'? m.xiH : m.xiA, gF = side === 'H'? m.gH : m.gA, gA = side === 'H'? m.gA : m.gH, xF = side === 'H'? m.xgH : m.xgA, xA = side === 'H'? m.xgA : m.xgH;
    const muF = M? (side === 'H'? M.muH : M.muA) : xF, muA = M? (side === 'H'? M.muA : M.muH) : xA;
    const make = clamp(Math.log(xF/muF), -1, 1), keepOut = clamp(-Math.log(xA/muA), -1, 1), saved = clamp(xA - gA, -2, 2), res = gF > gA? 0.3 : gF < gA? -0.3 : 0;
    if (M){ luck.push(Math.log(xF/muF)); finishing.push(gF - xF); }
    const line = {}; for (const x of xi) (line[x.slot] = line[x.slot] || []).push(E.effSkill(x.p, x.slot));
    for (const x of xi){ const s = x.slot, n = m.scorers.filter(k => k.p === x.p && k.side === side).length, y = m.cards.filter(k => k.p === x.p && k.type === 'Y').length, r = m.cards.filter(k => k.p === x.p && k.type === 'R').length;
      let v = 6 + res + (s === 'FWD'? 1.1*make : s === 'MID'? 0.6*make + 0.6*keepOut : s === 'DEF'? 1.1*keepOut + 0.25*saved : 0.8*keepOut + 0.8*saved);
      v += n? 1.2 + 0.8*(n - 1) : 0; v += gA === 0? (s === 'GK'? 0.5 : s === 'DEF'? 0.3 : 0) : 0; v -= 0.4*y + 1.5*r;
      v += clamp(1.5*(E.effSkill(x.p, s)/mean(line[s]) - 1), -0.5, 0.5);
      v = Math.round(10*clamp(v, 1, 10))/10; out.push({ p: x.p, side, slot: s, v, scored: n > 0, won: gF > gA }); } }
  return out; }

for (let w0 = 0; w0 < WORLDS; w0++){ const st = E.newGame({ seed: 70000 + w0, userClub: U });
  for (let s = 0; s < SEASONS; s++){ const season = st.season; let weekMatches = 0, weeks = 0;
    while (st.season === season){ const rs = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } weeks++; weekMatches += rs.length;
      for (const m of rs){ matches++; goals += m.gH + m.gA; cards += m.cards.length; reds += m.cards.filter(c => c.type === 'R').length; injuries += m.injuries.length; if (m.extra) extra++; if (m.cup || m.cupKey) cupTies++;
        if (m.poss !== undefined) poss.push(100*m.poss); xg.push(m.xgH, m.xgA);
        const ev = new Set([...m.scorers.map(k => k.p.id), ...m.cards.map(k => k.p.id), ...m.injuries.map(p => p.id)]); for (const x of [...m.xiH, ...m.xiA]){ starters++; if (ev.has(x.p.id)) withEvent++; }
        m.state = st; const R = trial(m); delete m.state;
        for (const side of ['H', 'A']){ const mine = R.filter(r => r.side === side); const by = {}; for (const r of mine) (by[r.slot] = by[r.slot] || []).push(r.v); for (const k of ['DEF', 'MID', 'FWD']) if (by[k] && by[k].length > 1) twins.push(Math.max(...by[k]) - Math.min(...by[k])); }
        const top = R.slice().sort((a, b) => b.v - a.v)[0]; if (top){ motmScored.push(top.scored? 1 : 0); motmWon.push(top.won? 1 : 0); }
        for (const r of R){ ratings.push(r.v); const k = w0 + ':' + r.p.id; (byPlayer[k] = byPlayer[k] || { v: [], skill: r.p.skill, div: (st.clubs[r.p.club] || {}).div }).v.push(r.v); } } }
    perWeek.push(weekMatches/weeks); }
  sizes.push([JSON.stringify(st).length, Object.keys(st.players).length, JSON.stringify(st.players).length]); }

console.log(`Soccer Manager '91: what the match simulation knows (${WORLDS} worlds of ${SEASONS} seasons, ${matches} matches, club ${U} managed and left alone)`);
console.log('\n1. What a match is, in the engine');
console.log('   the two elevens and where each man plays; each side\'s plan; the home side\'s share of the ball; what each side\'s play was worth in goals before luck,');
console.log('   and after the day\'s luck ("chances worth"); the goals, drawn from that; who scored each and in which minute; bookings and dismissals; injuries; the gate.');
console.log('   Not in it: passes, shots, saves, tackles, assists, substitutions, who ran where. No player has a performance of his own beyond those events.');
console.log(`\n2. How much happens: ${f(matches/perWeek.length/1, 0)} matches a season in the whole game (${f(mean(perWeek))} a week); a match has ${f(goals/matches, 2)} goals, ${f(cards/matches, 2)} cards (${f(100*reds/matches, 1)} dismissals in 100 matches) and ${f(injuries/matches, 2)} injuries`);
console.log(`   of the 22 starters, ${f(100*withEvent/starters)}% have any event of their own in a match (a goal, a card or an injury); the other ${f(100 - 100*withEvent/starters)}% have none`);
console.log(`   possession: home side ${f(mean(poss))}% on average, from ${f(poss.reduce((a, b) => Math.min(a, b), 999), 0)}% to ${f(poss.reduce((a, b) => Math.max(a, b), 0), 0)}%, standard deviation ${f(sd(poss))}; chances worth ${f(mean(xg), 2)} goals a side on average (sd ${f(sd(xg), 2)})`);
console.log(`   the day's luck in making chances (after-luck over before-luck, as a log): sd ${f(sd(luck), 2)} (the engine's setting is ${E.CFG.MATCH_NOISE}); goals less chances for a side: sd ${f(sd(finishing), 2)}`);
const nP = mean(sizes.map(x => x[1])), total = mean(sizes.map(x => x[0])), line = ',"form":[6.5,7.1,6.0,5.8,6.4],"rt":153.2,"rn":24'.length;
console.log(`\n3. What a saved game holds: ${f(total/1000, 0)} thousand characters, ${f(nP, 0)} players (about ${f(mean(sizes.map(x => x[2]/x[1])), 0)} characters a player)`);
console.log('   kept of a manager\'s own matches: opponent, score, possession, chances, both plans, for each week of the season. Kept of every player: appearances, goals, bookings, dismissals (this season).');
console.log(`   a form line of five ratings and a season's total is about ${line} characters a player: for every player in the game ${f(nP*line/1000, 0)} thousand (${f(100*nP*line/total, 0)}% more); for the first-team players of the ${E.CFG.DIVISIONS || 4} English divisions about ${f(64*16*line/1000, 0)} thousand; for a manager's own squad under ${f(20*line/1000, 0)} thousand`);
const P = Object.values(byPlayer).filter(x => x.v.length >= 15), avg = P.map(x => mean(x.v));
console.log(`\n4. A TRIAL rating from those figures only (${ratings.length} ratings; not a proposed rule)`);
console.log(`   average ${f(mean(ratings), 2)}, standard deviation ${f(sd(ratings), 2)}; ${f(pct(ratings, v => v >= 5.5 && v <= 7.5), 0)}% between 5.5 and 7.5; ${f(pct(ratings, v => v >= 8), 1)}% of 8 or more; ${f(pct(ratings, v => v >= 9), 1)}% of 9 or more; ${f(pct(ratings, v => v < 5), 1)}% under 5; lowest ${f(ratings.reduce((a, b) => Math.min(a, b), 99))}, highest ${f(ratings.reduce((a, b) => Math.max(a, b), 0))}`);
console.log(`   the best player of a match scored in ${f(100*mean(motmScored), 0)}% of matches and was on the winning side in ${f(100*mean(motmWon), 0)}%`);
console.log(`   two players of the same line in the same side differ by ${f(mean(twins), 2)} on average (${f(pct(twins, v => v <= 0.2), 0)}% of lines within 0.2): with no events of their own the engine cannot tell them apart`);
console.log(`   a player's rating from match to match: standard deviation ${f(mean(P.map(x => sd(x.v))), 2)}; season averages across players (${P.length} with 15 or more matches): from ${f(Math.min(...avg), 2)} to ${f(Math.max(...avg), 2)}, sd ${f(sd(avg), 2)}`);
const byDiv = {}; for (const x of P) (byDiv[x.div] = byDiv[x.div] || []).push(x); const cs = Object.keys(byDiv).filter(d => byDiv[d].length > 30).map(d => corr(byDiv[d].map(x => x.skill), byDiv[d].map(x => mean(x.v))));
console.log(`   how far a season's average simply restates skill: correlation with skill inside a division ${f(mean(cs), 2)} (1 would mean the rating tells a manager nothing he cannot already see)`);
