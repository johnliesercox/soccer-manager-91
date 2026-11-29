#!/usr/bin/env node
'use strict';
// The measuring bench for match statistics, ratings and player records (milestone 3, stage 1; RATINGS-STAGE-1.md).
// It plays whole seasons through the engine and reads the record the engine writes. It changes nothing in the game.
//
//   node tools/records-balance.js                     6 worlds of 2 seasons (about a minute)
//   node tools/records-balance.js --worlds 20 --seasons 3
//   node tools/records-balance.js --examples          also print the records of some real matches
//   node tools/records-balance.js --assists           the comparison of what an assist is worth in the rating
//   node tools/records-balance.js --follow            the comparison of how far the rating follows the play or the result
//   node tools/records-balance.js --cost              the size of a saved game, against the game as it was before the record (and the
//                                                     heaviest save in ten seasons with one, four and eight managers: about a minute more)
//
// What is measured against what. Shots, shots on target and assists are supplementary statistics drawn from the match's chances
// and goals (see CFG.RECORDS in engine.js); part 1 holds them to football benchmarks. Where the benchmark is a published one it is
// the Premier League's own count since 2003/04 (premierleague.com, "Shot conversion rates and accuracy", 2024; The Analyst): 25 to
// 29 shots a match, so about 12.5 to 14.5 a side; 10.3% of shots scored on average, 11.9% in the best season; 45% of unblocked
// shots on target, which is about a third of all shots once blocked ones are counted. The rest (home against away, assists by
// line, a season's leaders) are round figures from general knowledge of the game and are marked "about". Part 2 holds the rating
// to its targets. A line marked MISSED is outside its range; nothing is "approved" by this tool, it only measures.
{ const E0 = require(require('path').join(__dirname, '..', 'engine.js')); if (process.env.SM91_FREE_AGENTS === 'old' && E0.CFG.FIXES) E0.CFG.FIXES.FREE_AGENT_COUNTERS = false; }   // SM91_FREE_AGENTS=old: play as the engine did before the free-agent correction of 29 November 2026 (a free agent kept last season's counters), so that a record made before it can be reproduced line for line. This process and every child it starts.
const path = require('path'), zlib = require('zlib');
const E = require(path.join(__dirname, '..', 'engine.js'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--')? process.argv[i + 1] : true); };
const WORLDS = +arg('worlds', 6), SEASONS = +arg('seasons', 2), U = 20, SEED = +arg('seed', 81000);
const mean = a => a.length? a.reduce((x, y) => x + y, 0)/a.length : NaN, sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m)*(x - m)))); };
const share = (a, f) => a.length? 100*a.filter(f).length/a.length : NaN, f = (x, n = 1) => x === x? x.toFixed(n) : 'n/a';
const corr = (x, y) => { const mx = mean(x), my = mean(y); let a = 0, b = 0, c = 0; for (let i = 0; i < x.length; i++){ a += (x[i] - mx)*(y[i] - my); b += (x[i] - mx)*(x[i] - mx); c += (y[i] - my)*(y[i] - my); } return a/Math.sqrt(b*c); };
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p*s.length))]; };
let missed = 0; const hold = (name, v, lo, hi, n = 1, unit = '') => { const ok = v >= lo && v <= hi; if (!ok) missed++; console.log(`   ${ok? 'ok    ' : 'MISSED'} ${name}: ${f(v, n)}${unit}  (range ${lo} to ${hi}${unit})`); };

// ---- play ----
const sides = [], rows = [], goalsLog = [], seasonsLog = [], impossible = {}; let matches = 0, extraTime = 0;
const bad = k => { impossible[k] = (impossible[k] || 0) + 1; };
const LINES = ['GK', 'DEF', 'MID', 'FWD'];
// the kinds of match shown as examples: the first of each kind met in the first season of the first world (a week or two in, so the game has settled)
const WANT = [ ['a league match in Division One', m => !m.cupKey && !m.euro && m.home.div === 1 && m.gH + m.gA >= 2 && m.gH + m.gA <= 4 && m.gH !== m.gA], ['a goalless draw', m => m.gH + m.gA === 0 && !m.extra && !m.euro && !m.cupKey], ['a cup tie that went to extra time', m => m.extra === 'aet'], ['a heavy defeat', m => Math.abs(m.gH - m.gA) >= 4 && !m.euro], ['a win against the run of play', m => !m.extra && !m.euro && ((m.gH > m.gA && m.xgH < m.xgA - 0.8) || (m.gA > m.gH && m.xgA < m.xgH - 0.8))], ['a match with a dismissal', m => m.cards.some(c => c.type === 'R') && !m.extra && !m.euro] ], chosen = {};
const variants = arg('assists', false)? { 'no credit': [0, 0], 'half a goal': [0.4, 0.25], 'three quarters': [0.55, 0.35], 'as proposed': null, 'more than a goal': [1.0, 0.6] } : null, varRows = {}; if (variants) for (const k in variants) varRows[k] = [];
// how far the rating follows the play (chances against what was expected) or the outcome (the result, a clean sheet): three settings
const follows = arg('follow', false)? { 'the play more': { MAKE: 4.5, HOLD: 4.5, RESULT: 0.08, CLEAN: { GK: 0.35, DEF: 0.4, MID: 0, FWD: 0 }, base: [0.06, 0.04] }, 'as proposed': null, 'the result more': { MAKE: 3.0, HOLD: 3.0, RESULT: 0.32, CLEAN: { GK: 0.5, DEF: 0.55, MID: 0.1, FWD: 0 }, base: [0.02, 0.0] } } : null, folRows = {}, folMatch = {}; if (follows) for (const k in follows){ folRows[k] = []; folMatch[k] = { decided: 0, upside: 0, big: 0, bigUp: 0 }; }
const versus = { decided: 0, upside: 0, big: 0, bigUp: 0 }, avgOf = a => a.reduce((x, y) => x + y, 0)/a.length;
const t0 = Date.now();
for (let w0 = 0; w0 < WORLDS; w0++){ const st = E.newGame({ seed: SEED + w0, userClub: U });
  for (let s = 0; s < SEASONS; s++){ const season = st.season, tally = {};
    while (st.season === season){ const rs = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
      for (const m of rs){ const S = m.stats; if (!S){ bad('a match without a record'); continue; } matches++; if (m.extra) extraTime++;
        const league = !m.cup && !m.cupKey && !m.euro, div = m.home.div;
        // what must never happen
        for (let i = 0; i < 2; i++){ const g = i? m.gA : m.gH; if (S.so[i] > S.sh[i]) bad('more on target than shots (side)'); if (S.so[i] < g) bad('fewer on target than goals (side)'); if (S.sh[i] < g) bad('fewer shots than goals (side)'); }
        if (S.as.length !== m.scorers.length) bad('assists not one for each goal');
        const inXI = {}; for (const x of m.xiH) inXI[x.p.id] = 'H'; for (const x of m.xiA) inXI[x.p.id] = 'A';
        const redMin = {}; for (const c of m.cards) if (c.type === 'R') redMin[c.p.id] = c.min;
        m.scorers.forEach((k, i) => { const a = S.as[i]; if (a === k.p.id) bad('a player assisting his own goal'); if (a && inXI[a] !== k.side) bad('an assist from outside the scorer\'s eleven'); if (a && redMin[a] !== undefined && redMin[a] < k.min) bad('an assist from a player already sent off');
          const sl = id => { const x = [...m.xiH, ...m.xiA].find(x => x.p.id === id); return x? x.slot : '?'; }; goalsLog.push({ scorer: sl(k.p.id), by: a? sl(a) : 'none' }); });
        const sums = { H: [0, 0], A: [0, 0] };
        for (const r of E.statRows(S)){ const { id, side, slot, rating, shots: sh, onTarget: so } = r, p = st.players[id] || [...m.xiH, ...m.xiA].find(x => x.p.id === id).p;
          const g = m.scorers.filter(k => k.p.id === id).length, a = S.as.filter(x => x === id).length, gF = side === 'H'? m.gH : m.gA, gA = side === 'H'? m.gA : m.gH;
          if (so > sh) bad('more on target than shots (player)'); if (so < g) bad('fewer on target than goals (player)'); if (!(rating >= 10 && rating <= 100) || rating !== Math.round(rating)) bad('a rating outside 1 to 10');
          sums[side][0] += sh; sums[side][1] += so;
          const club = side === 'H'? m.home : m.away;
          const row = { w: w0, id, slot, pos: p.pos, skill: p.skill, v: rating/10, sh, so, g, a, pts: gF > gA? 3 : gF === gA? 1 : 0, div: club.div, league, motm: S.motm === id, y: m.cards.filter(c => c.p.id === id && c.type === 'Y').length, red: redMin[id] !== undefined, mid: matches, side, cs: gA === 0 };
          rows.push(row);
          if (league && club.div >= 1){ const t = tally[id] = tally[id] || { n: 0, g: 0, a: 0, sh: 0, so: 0, t: 0, div: club.div, pos: p.pos, skill: p.skill, name: p.name }; t.n++; t.g += g; t.a += a; t.sh += sh; t.so += so; t.t += rating; } }
        for (const [i, side] of [[0, 'H'], [1, 'A']]){ if (sums[side][0] !== S.sh[i]) bad('players\' shots do not add up to the side\'s'); if (sums[side][1] !== S.so[i]) bad('players\' shots on target do not add up to the side\'s');
          const g = i? m.gA : m.gH, og = i? m.gH : m.gA, plan = (i? m.tA : m.tH) || { s: 0, p: 0 };
          sides.push({ sh: S.sh[i], so: S.so[i], g, og, xg: i? m.xgA : m.xgH, mu: S.mu[i], home: i === 0 && !m.neutral, away: i === 1 && !m.neutral, extra: !!m.extra, s: plan.s, p: plan.p, osh: S.sh[1 - i], league, div }); }
        if (variants && m._pre) for (const k in variants){ const R = E.CFG.RECORDS.RATING, keep = R.ASSIST; if (variants[k]) R.ASSIST = variants[k]; const out = E.rateMatch(m, m._pre, S.as); R.ASSIST = keep;
          const RR = E.statRows(S), best = RR.slice().sort((a, b) => out[b.id] - out[a.id] || out.exact[b.id] - out.exact[a.id] || a.id - b.id)[0]; for (const r of RR) varRows[k].push({ slot: r.slot, v: out[r.id]/10, motm: r === best, g: m.scorers.filter(x => x.p.id === r.id).length, a: S.as.filter(x => x === r.id).length }); }
        // the two elevens against each other: does the losing side out-rate the winning side?
        const sideAvg = out => { const RR = E.statRows(S); return [avgOf(RR.filter(r => r.side === 'H').map(r => out? out[r.id] : r.rating)), avgOf(RR.filter(r => r.side === 'A').map(r => out? out[r.id] : r.rating))]; };
        const tallyVs = (T, out) => { if (m.gH === m.gA || m.extra) return; const [h, a] = sideAvg(out), w = m.gH > m.gA? h : a, l = m.gH > m.gA? a : h; T.decided++; if (l > w) T.upside++; if (Math.abs(m.gH - m.gA) >= 2){ T.big++; if (l > w) T.bigUp++; } };
        tallyVs(versus, null);
        if (follows && m._pre) for (const k in follows){ const R = E.CFG.RECORDS.RATING, F = follows[k], keep = JSON.stringify(R); if (F){ R.MAKE = F.MAKE; R.HOLD = F.HOLD; R.RESULT = F.RESULT; R.CLEAN = F.CLEAN; R.LINE.GK.base = F.base[0]; R.LINE.DEF.base = F.base[1]; } const out = E.rateMatch(m, m._pre, S.as); Object.assign(R, JSON.parse(keep));
          const RR = E.statRows(S), best = RR.slice().sort((a, b) => out[b.id] - out[a.id] || out.exact[b.id] - out.exact[a.id] || a.id - b.id)[0]; tallyVs(folMatch[k], out);
          for (const r of RR){ const gF = r.side === 'H'? m.gH : m.gA, gA = r.side === 'H'? m.gA : m.gH; folRows[k].push({ slot: r.slot, v: out[r.id]/10, motm: r === best, g: m.scorers.filter(x => x.p.id === r.id).length, pts: gF > gA? 3 : gF === gA? 1 : 0, d: gF - gA, cs: gA === 0 }); } }
        if (arg('examples', false) && w0 === 0 && s === 0) for (const [title, test] of WANT) if (!chosen[title] && test(m)) { chosen[title] = describe(m, st.lastWeekInfo || st, title); break; } } }
    // the record the engine kept against the tally made here from the match records (consistency)
    for (const id in tally){ const p = st.players[id]; if (!p) continue; const R0 = E.playerRecord(st, p), rec = R0.now && R0.now.season === season? R0.now : R0.last && R0.last.season === season? R0.last : null; if (!rec){ bad('a player with matches and no record'); continue; } if (rec.matches < tally[id].n) bad('a player\'s record with fewer matches than he played'); }
    seasonsLog.push(tally); } }
function describe(m, st, title){ const S = m.stats, name = id => { const x = [...m.xiH, ...m.xiA].find(x => x.p.id === id); return x? x.p.name : '?'; }, out = [];
  const comp = m.euro? 'Europe' : m.cupKey? E.CFG.CUPS[m.cupKey].name : 'Division ' + m.home.div;
  out.push(`   ${title} (${comp}, season ${st.season}, week ${st.week})`);
  out.push(`   ${m.home.name} ${m.gH}  ${m.away.name} ${m.gA}${m.extra === 'aet'? '  (after extra time)' : m.extra? '  (decided on penalties)' : ''}`);
  out.push(`     worth before luck ${f(S.mu[0], 2)} : ${f(S.mu[1], 2)}    chances on the day ${f(m.xgH, 2)} : ${f(m.xgA, 2)}    shots ${S.sh[0]} : ${S.sh[1]}    on target ${S.so[0]} : ${S.so[1]}${m.poss !== undefined? '    possession ' + Math.round(100*m.poss) + '% : ' + (100 - Math.round(100*m.poss)) + '%' : ''}`);
  m.scorers.forEach((k, i) => out.push(`     ${String(k.min).padStart(3)}'  ${k.side === 'H'? m.home.name : m.away.name}: ${k.p.name}${S.as[i]? '  (made by ' + name(S.as[i]) + ')' : '  (no assist)'}`));
  for (const c of m.cards) out.push(`     ${String(c.min).padStart(3)}'  ${c.type === 'R'? 'sent off' : 'booked'}: ${c.p.name}`);
  for (const side of ['H', 'A']){ out.push(`     ${side === 'H'? m.home.name : m.away.name}`); for (const r of E.statRows(S).filter(r => r.side === side)) out.push(`       ${r.slot.padEnd(3)} ${name(r.id).padEnd(20)} ${f(r.rating/10)}${S.motm === r.id? ' *' : '  '}  shots ${r.shots}, on target ${r.onTarget}${m.scorers.filter(k => k.p.id === r.id).length? ', goals ' + m.scorers.filter(k => k.p.id === r.id).length : ''}${S.as.filter(a => a === r.id).length? ', assists ' + S.as.filter(a => a === r.id).length : ''}`); }
  out.push('     * player of the match'); return out.join('\n'); }
const secs = (Date.now() - t0)/1000;

console.log(`Soccer Manager '91: match statistics, ratings and records, measured (${WORLDS} worlds of ${SEASONS} seasons from seed ${SEED}; ${matches} matches, ${rows.length} ratings; ${f(secs, 0)} s)`);
// ---- 0. what must never happen ----
console.log('\n0. What must never happen');
const kinds = ['more on target than shots (side)', 'fewer on target than goals (side)', 'fewer shots than goals (side)', 'more on target than shots (player)', 'fewer on target than goals (player)', 'a player assisting his own goal', 'an assist from outside the scorer\'s eleven', 'an assist from a player already sent off', 'assists not one for each goal', 'players\' shots do not add up to the side\'s', 'players\' shots on target do not add up to the side\'s', 'a rating outside 1 to 10', 'a match without a record', 'a player with matches and no record', 'a player\'s record with fewer matches than he played'];
for (const k of kinds){ const n = impossible[k] || 0; if (n) missed++; console.log(`   ${n? 'MISSED' : 'ok    '} ${k}: ${n}`); }
for (const k in impossible) if (!kinds.includes(k)){ missed++; console.log(`   MISSED ${k}: ${impossible[k]}`); }

// ---- 1. the supplementary statistics against football benchmarks ----
const reg = sides.filter(x => !x.extra), lg = reg.filter(x => x.league);
console.log('\n1. Shots, shots on target and assists against football benchmarks (matches of ninety minutes)');
const shots = reg.map(x => x.sh), on = reg.map(x => x.so), G = reg.reduce((a, x) => a + x.g, 0), SH = reg.reduce((a, x) => a + x.sh, 0), SO = reg.reduce((a, x) => a + x.so, 0);
hold('S1  shots a side in a match (benchmark 12.5 to 14.5: the Premier League\'s 25 to 29 a match)', mean(shots), 12, 14.5, 2);
hold('S2  shots on target a side (benchmark about 4 to 5)', mean(on), 3.9, 5, 2);
hold('S3  share of all shots on target (benchmark about a third; 45% of unblocked shots)', 100*SO/SH, 30, 38, 1, '%');
hold('S4  goals for every 100 shots (benchmark 10.3 on average, 11.9 at most in a season)', 100*G/SH, 9.5, 12, 1);
hold('S5  goals for every 100 shots on target (benchmark about 30)', 100*G/SO, 27, 36, 1);
const hs = mean(reg.filter(x => x.home).map(x => x.sh)), as_ = mean(reg.filter(x => x.away).map(x => x.sh));
hold('S6  home side\'s shots for each of the away side\'s (benchmark about 1.2)', hs/as_, 1.08, 1.4, 2);
console.log(`          home ${f(hs, 2)}, away ${f(as_, 2)}`);
const more = reg.filter(x => x.sh > x.osh);
hold('S7  the side with more shots wins (benchmark roughly half the time)', share(more, x => x.g > x.og), 40, 58, 1, '%');
console.log(`          draws ${f(share(more, x => x.g === x.og))}%, loses ${f(share(more, x => x.g < x.og))}%`);
hold('S8  the quietest one side in twenty has at least this many shots', q(shots, 0.05), 4, 9, 0);
hold('S9  the busiest one side in twenty has at most this many shots', q(shots, 0.95), 16, 24, 0);
console.log(`          spread of a side's shots: fewest ${Math.min(...[q(shots, 0)])}, one in twenty under ${q(shots, 0.05)}, middle ${q(shots, 0.5)}, one in twenty over ${q(shots, 0.95)}, most ${shots.reduce((a, b) => Math.max(a, b), 0)}; on target: middle ${q(on, 0.5)}, most ${on.reduce((a, b) => Math.max(a, b), 0)}`);
console.log(`          shots follow the chances, not only the goals: correlation of a side's shots with the worth of its chances ${f(corr(reg.map(x => x.sh), reg.map(x => x.xg)), 2)}, with its goals ${f(corr(reg.map(x => x.sh), reg.map(x => x.g)), 2)}`);
console.log(`          by shooting plan: on sight ${f(mean(reg.filter(x => x.s === 1).map(x => x.sh)), 2)} shots (${f(100*reg.filter(x => x.s === 1).reduce((a, x) => a + x.so, 0)/reg.filter(x => x.s === 1).reduce((a, x) => a + x.sh, 0))}% on target), mixed ${f(mean(reg.filter(x => x.s === 0).map(x => x.sh)), 2)} (${f(100*reg.filter(x => x.s === 0).reduce((a, x) => a + x.so, 0)/reg.filter(x => x.s === 0).reduce((a, x) => a + x.sh, 0))}%), work it in ${f(mean(reg.filter(x => x.s === -1).map(x => x.sh)), 2)} (${f(100*reg.filter(x => x.s === -1).reduce((a, x) => a + x.so, 0)/reg.filter(x => x.s === -1).reduce((a, x) => a + x.sh, 0))}%)`);
console.log(`          by division: ${[1, 2, 3, 4].map(d => 'Division ' + d + ' ' + f(mean(lg.filter(x => x.div === d).map(x => x.sh)), 2)).join(', ')}; ties that went to extra time: ${f(mean(sides.filter(x => x.extra).map(x => x.sh)), 2)} (${extraTime} ties)`);
const regRows = rows, perHead = l => mean(regRows.filter(r => r.slot === l).map(r => r.sh));
console.log(`          a player's shots in a match: ${LINES.map(l => l + ' ' + f(perHead(l), l === 'GK'? 3 : 2)).join(', ')}; share of all shots: ${LINES.map(l => l + ' ' + f(100*regRows.filter(r => r.slot === l).reduce((a, r) => a + r.sh, 0)/regRows.reduce((a, r) => a + r.sh, 0)) + '%').join(', ')}`);
hold('S10 goalkeepers\' shots in 100 matches each (they almost never shoot)', 100*perHead('GK'), 0, 2, 2);
hold('S11 goals with an assist (benchmark about 70%)', share(goalsLog, x => x.by !== 'none'), 65, 76, 1, '%');
const made = goalsLog.filter(x => x.by !== 'none'), by = l => share(made, x => x.by === l);
hold('S12 assists from midfielders (benchmark about half)', by('MID'), 42, 60, 1, '%');
hold('S13 assists from forwards (benchmark about three in ten)', by('FWD'), 20, 36, 1, '%');
hold('S14 assists from defenders (benchmark about one in six)', by('DEF'), 10, 24, 1, '%');
hold('S15 assists from goalkeepers (benchmark under one in a hundred)', by('GK'), 0, 1.5, 2, '%');
console.log(`          who makes whose goals: ${['FWD', 'MID', 'DEF'].map(s => 'a ' + s + '\'s goal: ' + ['MID', 'FWD', 'DEF', 'GK', 'none'].map(b => b + ' ' + f(share(goalsLog.filter(x => x.scorer === s), x => x.by === b), 0) + '%').join(' ')).join('; ')}`);
console.log(`          a player's assists in a match: ${LINES.map(l => l + ' ' + f(mean(rows.filter(r => r.slot === l).map(r => r.a)), 3)).join(', ')}; goals: ${LINES.map(l => l + ' ' + f(mean(rows.filter(r => r.slot === l).map(r => r.g)), 3)).join(', ')}`);
// the leaders of a league season
const lead = { g: [], a: [], sh: [], ratio: [], both: [] }; for (const tally of seasonsLog) for (const d of [1, 2, 3, 4]){ const L = Object.values(tally).filter(t => t.div === d); if (!L.length) continue; const top = k => L.reduce((a, t) => Math.max(a, t[k]), 0); lead.g.push(top('g')); lead.a.push(top('a')); lead.sh.push(top('sh')); lead.ratio.push(top('a')/top('g')); const tg = L.slice().sort((a, b) => b.g - a.g)[0]; lead.both.push(tg.sh? 100*tg.g/tg.sh : 0); }
hold('S16 a division\'s leading maker of goals in a league season (benchmark about 10 to 18)', mean(lead.a), 9, 18, 1);
console.log(`          range ${Math.min(...lead.a)} to ${Math.max(...lead.a)}; its leading scorer ${f(mean(lead.g))} (range ${Math.min(...lead.g)} to ${Math.max(...lead.g)}; the scoring is the game's own and is not changed); most shots by one player ${f(mean(lead.sh), 0)} (range ${Math.min(...lead.sh)} to ${Math.max(...lead.sh)}); the leading scorer scores with ${f(mean(lead.both))}% of his shots`);

// ---- 2. the rating ----
console.log('\n2. The rating against its targets');
const V = rows.map(r => r.v), M = mean(V);
hold('R1  average rating', M, 6.0, 6.4, 2);
hold('R2  spread (standard deviation)', sd(V), 0.6, 0.95, 2);
hold('R3  ratings of 8.0 and over', share(V, v => v >= 8), 1, 5, 2, '%');
hold('R4  ratings of 9.0 and over', share(V, v => v >= 9), 0.02, 0.6, 2, '%');
hold('R5  ratings under 5.0', share(V, v => v < 5), 2, 8, 2, '%');
hold('R6  ratings stopped at 10.0 or at 1.0', share(V, v => v >= 10 || v <= 1), 0, 0.05, 3, '%');
console.log(`          one in twenty under ${f(q(V, 0.05))}, one in four under ${f(q(V, 0.25))}, middle ${f(q(V, 0.5))}, one in four over ${f(q(V, 0.75))}, one in twenty over ${f(q(V, 0.95))}; lowest ${f(V.reduce((a, b) => Math.min(a, b), 10))}, highest ${f(V.reduce((a, b) => Math.max(a, b), 0))}; between 5.5 and 7.5: ${f(share(V, v => v >= 5.5 && v <= 7.5))}%`);
for (const l of LINES) hold(`R7  ${l}: average within 0.15 of everyone's`, mean(rows.filter(r => r.slot === l).map(r => r.v)) - M, -0.15, 0.15, 2);
console.log(`          spread by line: ${LINES.map(l => l + ' ' + f(sd(rows.filter(r => r.slot === l).map(r => r.v)), 2)).join(', ')}`);
const r2res = Math.pow(corr(V, rows.map(r => r.pts)), 2);
hold('R8  how much of a rating the result alone explains', 100*r2res, 0, 35, 1, '%');
console.log(`          average on a winning side ${f(mean(rows.filter(r => r.pts === 3).map(r => r.v)), 2)}, drawing ${f(mean(rows.filter(r => r.pts === 1).map(r => r.v)), 2)}, losing ${f(mean(rows.filter(r => r.pts === 0).map(r => r.v)), 2)}; players on a losing side rated 6.5 or more: ${f(share(rows.filter(r => r.pts === 0), r => r.v >= 6.5))}%; on a winning side rated under 6.0: ${f(share(rows.filter(r => r.pts === 3), r => r.v < 6))}%`);
// skill: inside a division, does a better player simply rate higher?
const lgRows = rows.filter(r => r.league && r.div >= 1), dm = {}; for (const r of lgRows){ const k = r.div; (dm[k] = dm[k] || []).push(r); }
const xs = [], ys = []; for (const k in dm){ const ms = mean(dm[k].map(r => r.skill)), mv = mean(dm[k].map(r => r.v)); for (const r of dm[k]){ xs.push(r.skill - ms); ys.push(r.v - mv); } }
hold('R9  a match rating and the player\'s skill, inside a division (correlation)', corr(xs, ys), -0.1, 0.2, 2);
const sx = [], sy = [], avgs = [], perSd = []; seasonsLog.forEach(tally => { const byDiv = {}; for (const id in tally){ const t = tally[id]; if (t.n >= 15) (byDiv[t.div] = byDiv[t.div] || []).push(t); } for (const d in byDiv){ const ms = mean(byDiv[d].map(t => t.skill)), mv = mean(byDiv[d].map(t => t.t/t.n/10)); for (const t of byDiv[d]){ sx.push(t.skill - ms); sy.push(t.t/t.n/10 - mv); avgs.push(t.t/t.n/10); } } });
hold('R10 a season\'s average rating and the player\'s skill, inside a division (correlation; the trial rule gave 0.63)', corr(sx, sy), -0.1, 0.4, 2);
console.log(`          season averages (15 league matches or more): lowest ${f(Math.min(...avgs), 2)}, one in twenty under ${f(q(avgs, 0.05), 2)}, middle ${f(q(avgs, 0.5), 2)}, one in twenty over ${f(q(avgs, 0.95), 2)}, highest ${f(Math.max(...avgs), 2)}`);
const byP = {}; for (const r of rows){ const k = r.w + ':' + r.id; (byP[k] = byP[k] || []).push(r.v); } for (const k in byP) if (byP[k].length >= 20) perSd.push(sd(byP[k]));
hold('R11 how much one player\'s rating moves from match to match (standard deviation)', mean(perSd), 0.5, 0.95, 2);
// inside an eleven
const byM = {}; for (const r of rows){ const k = r.mid + r.side; (byM[k] = byM[k] || []).push(r); } const spreadXI = [], same = [], lineGap = [];
for (const k in byM){ const a = byM[k], v = a.map(r => r.v); spreadXI.push(Math.max(...v) - Math.min(...v)); for (const l of ['DEF', 'MID', 'FWD']){ const lv = a.filter(r => r.slot === l).map(r => r.v); if (lv.length > 1){ lineGap.push(Math.max(...lv) - Math.min(...lv)); same.push(Math.max(...lv) - Math.min(...lv) < 0.15? 1 : 0); } } }
hold('R12 best to worst inside one eleven, on average', mean(spreadXI), 1.0, 2.6, 2);
console.log(`          best to worst inside one line of an eleven ${f(mean(lineGap), 2)}; lines whose players all rate within 0.1 of each other: ${f(100*mean(same))}%`);
// the player of the match
const best = rows.filter(r => r.motm);
hold('R13 the player of the match scored (the trial rule gave 72%)', share(best, r => r.g > 0), 30, 62, 1, '%');
console.log(`          he scored or made a goal ${f(share(best, r => r.g > 0 || r.a > 0))}%; he was on the winning side ${f(share(best, r => r.pts === 3))}%, drew ${f(share(best, r => r.pts === 1))}%, lost ${f(share(best, r => r.pts === 0))}%`);
const headShare = l => 100*rows.filter(r => r.slot === l).length/rows.length;
for (const [l, lo, hi] of [['GK', 0.5, 2.2], ['DEF', 0.45, 1.5], ['MID', 0.6, 1.5], ['FWD', 0.8, 2.2]]) hold(`R14 ${l}: player of the match, for each of its share of the players (1 is an even share)`, share(best, r => r.slot === l)/headShare(l), lo, hi, 2);
console.log(`          awards: ${LINES.map(l => l + ' ' + f(share(best, r => r.slot === l)) + '% (of players ' + f(headShare(l)) + '%)').join(', ')}`);
// the two elevens: how often the rating runs against the score
hold('R15 decided matches in which the losing eleven out-rates the winning eleven on average', 100*versus.upside/versus.decided, 3, 12, 1, '%');
console.log(`          when the margin was two goals or more: ${f(100*versus.bigUp/versus.big)}%; a defender on a side that won with a clean sheet averages ${f(mean(rows.filter(r => r.slot === 'DEF' && r.cs && r.pts === 3).map(r => r.v)), 2)}, and ${f(share(rows.filter(r => r.slot === 'DEF' && r.cs && r.pts === 3), r => r.v < 6))}% of them rate under 6.0`);
// scorers and makers
console.log(`          average rating: scored ${f(mean(rows.filter(r => r.g > 0).map(r => r.v)), 2)}, made a goal and did not score ${f(mean(rows.filter(r => r.a > 0 && !r.g).map(r => r.v)), 2)}, neither ${f(mean(rows.filter(r => !r.a && !r.g).map(r => r.v)), 2)}; booked ${f(mean(rows.filter(r => r.y && !r.red).map(r => r.v)), 2)}, sent off ${f(mean(rows.filter(r => r.red).map(r => r.v)), 2)}; goalkeeper with a clean sheet ${f(mean(rows.filter(r => r.slot === 'GK' && r.cs).map(r => r.v)), 2)}, who let in four or more ${f(mean(rows.filter(r => r.slot === 'GK' && !r.cs && r.v < 99 && sides.length && r.pts === 0 && r.v < 5.2).map(r => r.v)), 2)}`);
// the best season averages by line
const topAvg = { GK: 0, DEF: 0, MID: 0, FWD: 0 }; let topN = 0; seasonsLog.forEach(tally => { for (const d of [1, 2, 3, 4]){ const L = Object.values(tally).filter(t => t.div === d && t.n >= 20).sort((a, b) => b.t/b.n - a.t/a.n).slice(0, 20); for (const t of L){ topAvg[t.pos]++; topN++; } } });
console.log(`          the twenty best season averages in a division, by natural position: ${LINES.map(l => l + ' ' + f(100*topAvg[l]/topN) + '%').join(', ')} (of players ${LINES.map(l => f(headShare(l), 0) + '%').join(', ')})`);

if (variants){ console.log('\n3. What an assist is worth in the rating: five rules on the same matches');
  for (const k in variants){ const a = varRows[k], b = a.filter(r => r.motm), hs2 = l => 100*a.filter(r => r.slot === l).length/a.length;
    console.log(`   ${k.padEnd(16)} (first assist ${f((variants[k] || E.CFG.RECORDS.RATING.ASSIST)[0], 2)}, each further ${f((variants[k] || E.CFG.RECORDS.RATING.ASSIST)[1], 2)}; a goal is ${f(E.CFG.RECORDS.RATING.GOAL[0], 2)} and ${f(E.CFG.RECORDS.RATING.GOAL[1], 2)})`);
    console.log(`      average by line: ${LINES.map(l => l + ' ' + f(mean(a.filter(r => r.slot === l).map(r => r.v)), 2)).join(', ')}; spread ${f(sd(a.map(r => r.v)), 2)}; 8.0 and over: ${LINES.map(l => l + ' ' + f(share(a.filter(r => r.slot === l), r => r.v >= 8), 1) + '%').join(', ')}`);
    console.log(`      player of the match by line, against an even share: ${LINES.map(l => l + ' ' + f(share(b, r => r.slot === l)/hs2(l), 2)).join(', ')}; he scored ${f(share(b, r => r.g > 0))}%, made a goal without scoring ${f(share(b, r => r.a > 0 && !r.g))}%, neither ${f(share(b, r => !r.a && !r.g))}%`);
    console.log(`      a midfielder who made a goal and did not score rates ${f(mean(a.filter(r => r.slot === 'MID' && r.a > 0 && !r.g).map(r => r.v)), 2)}; a forward who scored ${f(mean(a.filter(r => r.slot === 'FWD' && r.g > 0).map(r => r.v)), 2)}; a midfielder with neither ${f(mean(a.filter(r => r.slot === 'MID' && !r.a && !r.g).map(r => r.v)), 2)}`); } }

if (follows){ console.log('\n4. How far the rating follows the play or the result: three rules on the same matches');
  for (const k in follows){ const a = folRows[k], b = a.filter(r => r.motm), T = folMatch[k], V2 = a.map(r => r.v), F = follows[k] || E.CFG.RECORDS.RATING;
    console.log(`   ${k.padEnd(16)} (chances made and held count ${f(F.MAKE, 2)}, the result ${f(F.RESULT, 2)}, a clean sheet ${f(F.CLEAN.DEF, 2)} to a defender)`);
    console.log(`      the result alone explains ${f(100*Math.pow(corr(V2, a.map(r => r.pts)), 2))}% of a rating; average on a winning side ${f(mean(a.filter(r => r.pts === 3).map(r => r.v)), 2)}, drawing ${f(mean(a.filter(r => r.pts === 1).map(r => r.v)), 2)}, losing ${f(mean(a.filter(r => r.pts === 0).map(r => r.v)), 2)}; spread ${f(sd(V2), 2)}`);
    console.log(`      the losing eleven out-rates the winning eleven in ${f(100*T.upside/T.decided)}% of decided matches (${f(100*T.bigUp/T.big)}% when the margin was two or more); a defender who won with a clean sheet averages ${f(mean(a.filter(r => r.slot === 'DEF' && r.cs && r.pts === 3).map(r => r.v)), 2)}, under 6.0 in ${f(share(a.filter(r => r.slot === 'DEF' && r.cs && r.pts === 3), r => r.v < 6))}%`);
    console.log(`      players on a side that lost by two or more rated 6.5 or over: ${f(share(a.filter(r => r.d <= -2), r => r.v >= 6.5))}%; on a side that won by two or more rated under 6.0: ${f(share(a.filter(r => r.d >= 2), r => r.v < 6))}%; the player of the match scored ${f(share(b, r => r.g > 0))}%, was on the winning side ${f(share(b, r => r.pts === 3))}%`); } }

if (arg('examples', false)){ console.log('\n5. Records of real matches from the first world, as the engine wrote them'); for (const [title] of WANT) if (chosen[title]) console.log('\n' + chosen[title]); }

if (arg('cost', false)){ console.log('\n6. What the record costs in a saved game: the same game with the record and as it was before it');
  console.log('   (the time it takes is measured where it can be measured fairly: test-match-records.js, part 12, and tools/records-probe.js on a slowed processor)');
  const B = require(path.join(__dirname, '..', 'legacy', 'engine.training5.js'));
  const pack = st => { const copy = Object.assign({}, st, { lastResults: null, lastWeek: null }), raw = JSON.stringify(copy); return [raw.length, zlib.gzipSync(Buffer.from(raw)).length]; };
  const run = (X, hot) => { const st = X.newGame(hot? { seed: 5150, managers: [{ name: 'A', club: 20 }, { name: 'B', club: 33 }, { name: 'C', club: 61 }, { name: 'D', club: 85 }] } : { seed: 5150, userClub: 20 }); const out = []; for (let s = 0; s < 2; s++){ const season = st.season; while (st.season === season){ X.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } if (st.week === 20 || st.week === 40) out.push([st.season, st.week, ...pack(st)]); } } return { out }; };
  for (const hot of [false, true]){ let a, b; try { a = run(E, hot); b = run(B, hot); } catch (e) { console.log('   (' + (hot? 'hot-seat' : 'one manager') + ' could not be measured: ' + e.message + ')'); continue; }
    console.log(`   ${hot? 'four managers at one machine' : 'one manager'}:`);
    a.out.forEach((x, i) => { const y = b.out[i]; console.log(`      season ${x[0]} week ${x[1]}: saved game ${Math.round(x[2]/1024)} K as text, ${Math.round(x[3]/1024)} K packed; before the record ${Math.round(y[2]/1024)} K and ${Math.round(y[3]/1024)} K; the record adds ${Math.round((x[2] - y[2])/1024)} K as text (${f(100*(x[2] - y[2])/y[2])}%), ${Math.round((x[3] - y[3])/1024)} K packed (${f(100*(x[3] - y[3])/y[3])}%)`); }); } }

if (arg('cost', false)){ console.log('   the heaviest saved game in ten seasons (looked at in weeks 30 and 44 of each), and nine of them (the autosave and eight named saves) as the browser stores them:');
  const packed = st => { E.saveCurrent(st); const copy = Object.assign({}, st, { lastResults: null, lastWeek: null }); const full = JSON.stringify(copy), bare = JSON.stringify(copy, function(k, v){ return (k === 'reports' && this === copy) || (k === 'perf' && this && this.pos !== undefined && this.skill !== undefined)? undefined : v; }); return [zlib.gzipSync(Buffer.from(full)).length, zlib.gzipSync(Buffer.from(bare)).length]; };
  for (const n of [1, 4, 8]){ const st = E.newGame(n > 1? { seed: 5150, managers: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].slice(0, n) } : { seed: 5150, userClub: 20 }); let worst = [0, 0, 0, 0];
    for (let s = 0; s < 10; s++){ const season = st.season; while (st.season === season){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } if (st.week === 30 || st.week === 44){ const [a, b] = packed(st); if (a > worst[0]) worst = [a, b, st.season, st.week]; } } }
    const chars = x => 9*(Math.ceil(x/3)*4 + 3);
    console.log(`      ${n === 1? 'one manager' : n + ' managers'}: ${Math.round(worst[0]/1024)} K packed (season ${worst[2]}, week ${worst[3]}); without the records ${Math.round(worst[1]/1024)} K; nine saves ${(chars(worst[0])/1e6).toFixed(2)} million characters against ${(chars(worst[1])/1e6).toFixed(2)} million without`); } }

console.log(`\n${missed? missed + ' line' + (missed > 1? 's' : '') + ' outside range' : 'every line inside its range'}`);
