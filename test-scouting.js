'use strict';
// Opposition scouting: the rules (Milestone 3, stages 3 and 4). Engine only; the screen is proved by test-scouting-ui.js.
//
// A scout's report is INFORMATION. It changes no match; it can only change what the manager chooses. This suite proves that the
// reports are what John asked for (28 and 29 November 2026):
//   1. Truthful, and based on the actual opposition. Every figure in a report is checked against the game itself, and what a report
//      says a club will do is what that club then does in the match: its style, its passing against the manager's eleven and its
//      mentality, for every league match and cup tie of whole seasons.
//   2. Different levels by the quality of the scout. Each grade reports exactly what the rule gives it, a better scout's report
//      contains everything a worse one's does, word for word, and the manager's own scout decides which he gets.
//   3. Never another human manager's plan. Of a club with a human manager a report gives only what is public, and it does not change
//      when that manager changes his plan, his formation or his eleven.
//   4. It describes; it never says which plan to choose. A report holds only facts about the other club.
//   5. No weekly administration: asking for a report writes nothing and draws no random number. A game in which every report is read
//      every week is, in every field, the game in which none is. The one thing scouting keeps (stage 4, John's of 30 November) is each
//      club's last five results of the season, and with scouting off the game is the same game without that one record.
//   6. Both rules switches turn scouting off; what a club is "known for" (since 1.8.0) is as it was.
//   7. The last five results are genuine: they are the club's own completed matches, with the competition of each; they begin again
//      each season; and a game saved before they were kept is given none that it did not play.
//   8. A European opponent is reported too, against the manager's European eleven, and the report forecasts nothing about a tie that
//      is played after the week's league or cup match (a forecast of mentality made beforehand was wrong in 20 of 232 ties measured).
// The grades are John's "Option B" of 30 November 2026: the line-by-line comparison comes with a Good scout.
// What following a report is WORTH is measured by tools/scouting-balance.js.
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const fresh = f => { delete require.cache[require.resolve(f)]; return require(f); };
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };
const whole = s => JSON.stringify(s, (k, v) => k === 'gameId'? 'x' : v);
const J = x => JSON.stringify(x);
const pick = (E, st, form) => { const U = st.clubs[st.userClub]; if (form && form !== '4-4-2') U.formation = form; else delete U.formation; st.userSel = E.autoSelect(st, U, form).map(x => x.p.id); return U; };
const KEYS = [['club', 'grade', 'human', 'meet', 'known', 'table', 'last', 'scorer'], ['results', 'missing', 'whole'], ['lines', 'style', 'passing'], ['mentality', 'form']];   // what each grade adds (Option B)
const letter = (gf, ga) => gf > ga? 'W' : gf < ga? 'L' : 'D', compOf = m => m.euro? 'E' : m.cupKey === 'lc'? 'C' : m.cupKey === 'fa'? 'F' : 'L';
const tally = (T, rs) => { for (const m of rs){ (T[m.home.id] = T[m.home.id] || []).push({ r: letter(m.gH, m.gA), c: compOf(m) }); (T[m.away.id] = T[m.away.id] || []).push({ r: letter(m.gA, m.gH), c: compOf(m) }); } };   // this suite's own count of every club's results, from the matches themselves
const upTo = g => KEYS.slice(0, g + 1).reduce((a, b) => a.concat(b), []);

// ---- 1 and 2. truthful, and by grade: whole seasons of one manager's fixtures ----
{ const E = fresh('./engine.js'), S = E.CFG.SCOUTING; ok(S.on === true, 'scouting is on when nothing is chosen');
  let fixturesSeen = 0, cup = 0, neutral = 0, bad = [], planChecked = 0, planBad = 0, answered = 0, tierBad = 0, nestBad = 0, missSeen = 0, formSeen = 0, mentSeen = { '-1': 0, 0: 0, 1: 0 }, wholeSeen = { '-1': 0, 0: 0, 1: 0 }, lastChecked = 0, lastNeutral = 0, fiveSeen = 0, compsSeen = new Set();
  const note = s => { if (bad.length < 6) bad.push(s); };
  for (const [seed, club, form] of [[411, 20, '4-4-2'], [412, 3, '4-5-1'], [413, 56, '4-3-3'], [414, 40, '4-4-2']]){ const st = E.newGame({ seed, userClub: club }); let lastResults = null;
    for (let s = 0; s < 2; s++){ const season = st.season, T = {};
      while (st.season === season){ const U = pick(E, st, form); const fx = E.nextFixture(st);
        if (fx.opp){ const O = fx.opp; fixturesSeen++; if (fx.type === 'cup') cup++; if (fx.neutral) neutral++;
          const R = [0, 1, 2, 3].map(g => E.scoutReport(st, undefined, { grade: g })); const r3 = R[3]; const where = fx.neutral? 'neutral' : fx.home? 'home' : 'away';
          // by grade: exactly the things that grade is given (a thing with nothing to say, such as no result last week, is left out)
          R.forEach((r, g) => { const allowed = upTo(g), must = allowed.filter(k => ['last', 'scorer'].indexOf(k) < 0 && !(k === 'table' && O.div < 1) && !(k === 'form' && false)); if (Object.keys(r).some(k => allowed.indexOf(k) < 0) || must.some(k => r[k] === undefined)){ tierBad++; note(`grade ${g}: holds ${Object.keys(r).join()}`); } if (r.grade !== g || r.club !== O.id || r.human !== false || !r.meet || r.meet.where !== where || r.meet.type !== fx.type){ tierBad++; note(`grade ${g}: the heading is wrong ${J(r.meet)}`); } });
          // a better scout says more, never something different
          for (let g = 0; g < 3; g++) for (const k of Object.keys(R[g])) if (k !== 'grade' && J(R[g][k]) !== J(R[g + 1][k])) nestBad++;
          // every figure, against the game itself
          const xiU = E.buildXI(st, U, st.userSel, U.formation), xiO = E.autoSelect(st, O), sU = E.teamStrength(xiU), sO = E.teamStrength(xiO), cmp = (a, b, by) => a >= b*(1 + by)? 1 : a <= b*(1 - by)? -1 : 0;
          if (J(r3.known) !== J(E.styleHint(st, O))) note('known for');
          if (O.div >= 1){ const t = E.tableFor(st, O.div), pos = t.findIndex(x => x.id === O.id) + 1; if (!r3.table || r3.table.pos !== pos || r3.table.of !== t.length || r3.table.div !== O.div || ['p', 'w', 'd', 'l', 'gf', 'ga', 'pts'].some(k => r3.table[k] !== O.st[k])) note('table ' + J(r3.table)); }
          if (lastResults){ const lm = lastResults.find(m => m.home.id === O.id || m.away.id === O.id); lastChecked++; if (!!lm !== !!r3.last) note('last result present'); else if (lm){ const h = lm.home.id === O.id; if (r3.last.opp !== (h? lm.away.id : lm.home.id) || r3.last.home !== h || r3.last.gf !== (h? lm.gH : lm.gA) || r3.last.ga !== (h? lm.gA : lm.gH) || r3.last.comp !== compOf(lm) || !!r3.last.neutral !== !!((lm.euro && lm.euro.final) || (lm.cupKey && lm.cup === 5)) || (r3.last.extra || null) !== (lm.extra || null)) note('last result ' + J(r3.last)); if (r3.last.neutral) lastNeutral++; } }
          { const sq = E.squadOf(st, O), top = Math.max(0, ...sq.map(p => p.goals)); if (top > 0? (!r3.scorer || st.players[r3.scorer.id].club !== O.id || r3.scorer.goals !== top || st.players[r3.scorer.id].goals !== top) : !!r3.scorer) note('top scorer ' + J(r3.scorer)); }
          { // who is missing: the men unavailable who would be in their best eleven were everyone fit and free. Worked out here on a copy of the game with that club's injuries and bans lifted.
            const copy = E.restore(JSON.parse(JSON.stringify(st))); const was = {}; for (const p of E.squadOf(copy, copy.clubs[O.id])){ was[p.id] = [p.injury, p.ban]; p.injury = 0; p.ban = 0; }
            const want = E.autoSelect(copy, copy.clubs[O.id]).filter(x => was[x.p.id][0] > 0 || was[x.p.id][1] > 0).map(x => ({ id: x.p.id, why: was[x.p.id][0] > 0? 'injured' : 'suspended', weeks: was[x.p.id][0] > 0? was[x.p.id][0] : was[x.p.id][1] }));
            if (J(r3.missing.slice().sort((a, b) => a.id - b.id)) !== J(want.sort((a, b) => a.id - b.id))) note('missing ' + J(r3.missing) + ' / ' + J(want)); missSeen += want.length;
            if (r3.missing.some(x => { const p = st.players[x.id]; return p.club !== O.id || !(p.injury > 0 || p.ban > 0); })) note('a man reported missing who is not'); }
          { const want = (T[O.id] || []).slice(-5); if (J(r3.results) !== J(want)) note('last five ' + J(r3.results) + ' / ' + J(want)); if (want.length === 5) fiveSeen++; want.forEach(x => compsSeen.add(x.c)); }
          if (r3.whole !== cmp(E.sidePower(sO), E.sidePower(sU), S.WHOLE)) note('the side as a whole'); wholeSeen[r3.whole]++;
          if (J(r3.lines) !== J({ def: cmp(sO.defEff, sU.defEff, S.LINE), mid: cmp(sO.mid, sU.mid, S.LINE), att: cmp(sO.att, sU.att, S.LINE) })) note('lines ' + J(r3.lines));
          if (J(r3.style) !== J(E.clubStyle(O))) note('style');
          { const rows = E.squadOf(st, O).map(p => { const rec = E.playerRecord(st, p), f = rec && rec.now? rec.now.form : []; return { id: p.id, n: f.length, avg: f.length? Math.round(10*f.reduce((a, b) => a + b, 0)/f.length)/10 : 0 }; }).filter(x => x.n >= S.FORM_MIN);
            const best = rows.slice().sort((a, b) => b.avg - a.avg || b.n - a.n || a.id - b.id).slice(0, S.FORM_N); if (J(r3.form) !== J(best)) note('form ' + J(r3.form) + ' / ' + J(best)); formSeen += r3.form.length; }
          // what the report says they will do is what they do
          const rs = E.advanceWeek(st); unsack(st); lastResults = rs; tally(T, rs); const m = rs.find(x => !x.euro && ((x.home.id === U.id && x.away.id === O.id) || (x.away.id === U.id && x.home.id === O.id)));
          if (m){ const t = m.home.id === O.id? m.tH : m.tA; planChecked++; mentSeen[t.m]++; if (r3.passing.answer) answered++;
            if (t.m !== r3.mentality || t.p !== r3.passing.v || t.r !== r3.style.r || t.s !== r3.style.s || (!r3.passing.answer && t.p !== r3.style.p)){ planBad++; note(`week ${st.week - 1}: said ${J([r3.mentality, r3.passing, r3.style])}, played ${J(t)}`); } } }
        else { const rs = E.advanceWeek(st); unsack(st); lastResults = rs; tally(T, rs); }
        if (st.userClub !== club) break; } } }
  ok(bad.length === 0 && fixturesSeen > 250, `${fixturesSeen} fixtures of four clubs over two seasons (${cup} cup ties, ${neutral} on neutral ground; lined up 4-4-2, 4-5-1 and 4-3-3): every figure in the report is the game's own: what they are known for, their line in the table, last week's result, their top scorer, their last five results, who is missing, their side and their three lines beside the manager's eleven, their style, and their players in form` + (bad.length? ' | ' + bad.join(' || ') : ''));
  ok(planBad === 0 && planChecked > 250, `and what a report says a club will do is what it does: in ${planChecked} matches the opponent's mentality, its passing against the manager's eleven, its pressing and its shooting were exactly as reported (${mentSeen['-1']} defensive, ${mentSeen[0]} balanced, ${mentSeen[1]} attacking; in ${answered} it was answering the manager's midfield and not passing its own way, and the report said so)`);
  ok(tierBad === 0, 'each grade of scout reports exactly the things the rule gives it and no others (Option B): Useless what is public; Average their last five results, who is missing and how their side compares as a whole; Good the comparison line by line, their style and their passing against you; Excellent their mentality and who is in form');
  ok(nestBad === 0, 'a better scout\'s report holds everything a worse one\'s does, the same in every figure: he says more, never something different');
  ok(missSeen > 20 && formSeen > 300 && wholeSeen['-1'] > 30 && wholeSeen[1] > 30 && wholeSeen[0] > 30 && lastChecked > 250 && fiveSeen > 200 && ['L', 'C', 'F'].every(c => compsSeen.has(c)), `the reports had something to say: ${missSeen} men missing, ${formSeen} players in form, sides stronger (${wholeSeen[1]}), level (${wholeSeen[0]}) and weaker (${wholeSeen['-1']}), a full last five in ${fiveSeen} of them (league, League Cup and FA Cup matches among them)`);
  // the manager's own scout decides what he gets
  { const st = E.newGame({ seed: 415, userClub: 20 }); for (let w = 0; w < 6; w++){ pick(E, st); E.advanceWeek(st); } pick(E, st); let good = 0; for (const t of [0, 1, 2, 3]){ E.setStaff(st, 'scout', t); const r = E.scoutReport(st); if (r && r.grade === t && E.scoutGrade(st) === t && J(r) === J(E.scoutReport(st, undefined, { grade: t }))) good++; } ok(good === 4, 'with nothing asked for, the report is the one the scout on the manager\'s own staff can give, at each of the four grades');
    ok(E.scoutReport(st, 20) === null && E.scoutReport(st, 99999) === null, 'there is no report on the manager\'s own club, or on no club');
    const other = st.clubs.find(c => c.div === 1 && c.id !== 20 && c.id !== E.nextFixture(st).opp.id), r = E.scoutReport(st, other.id, { grade: 3 }); ok(r && r.meet === null && r.style && r.lines && r.results && r.passing === undefined && r.mentality === undefined && r.later === undefined, 'a report on a club the manager is not about to play gives its style and how it compares, and nothing about a match that is not to be played');
    { // a match on neutral ground (a cup final): the report is for neutral ground, and their mentality is what the engine's rule gives there
      const O = E.nextFixture(st).opp, U = st.clubs[20], sO = E.teamStrength(E.autoSelect(st, O)), sU = E.teamStrength(E.buildXI(st, U, st.userSel, U.formation)); let good = 0, n = 0;
      for (const k of [0.8, 0.9, 1, 1.1, 1.25]){ const keep = E.squadOf(st, O).map(p => p.skill); E.squadOf(st, O).forEach(p => { p.skill = Math.round(p.skill*k); }); const r = E.scoutReport(st, O.id, { grade: 3, fixture: { type: 'cup', opp: O, home: false, neutral: true } }); const t = E.planFor(st, O, E.teamStrength(E.autoSelect(st, O)), sU, 'neutral'); n++; if (r.meet.where === 'neutral' && r.mentality === t.m && r.passing.v === t.p) good++; E.squadOf(st, O).forEach((p, i) => { p.skill = keep[i]; }); }
      ok(good === n, `on neutral ground the report says so and gives the mentality the engine's own rule gives there, for an opponent made weaker and stronger (${good} of ${n})`); }
    const abroad = st.clubs.find(c => c.div === 0); const ra = abroad && E.scoutReport(st, abroad.id, { grade: 3 }); ok(!abroad || (ra && ra.table === undefined && J(ra.style) === J(E.clubStyle(abroad))), 'a club abroad has no line in a table and is otherwise reported the same way'); } }

// ---- 3. never a human manager's plan ----
{ const E = fresh('./engine.js'); const st = E.newGame({ seed: 421, managers: ['Ann', 'Bob', 'Cy'] }); for (let w = 0; w < 9; w++){ E.advanceWeek(st); unsack(st); }
  const clubs = st.managers.map(m => m.userClub); E.withManager(st, 0, s => { pick(E, s); });
  const read = () => { let out = null; E.withManager(st, 0, s => { out = [0, 1, 2, 3].map(g => E.scoutReport(s, clubs[1], { grade: g })); }); return out; };
  const R = read(); const priv = ['known', 'whole', 'lines', 'style', 'passing', 'mentality'];
  ok(R.every(r => r && r.human === true && priv.every(k => r[k] === undefined || r[k] === null)), 'hot-seat: of another human manager\'s club a report at any grade gives nothing of how he plays or how his eleven compares: not what it is known for, not its lines, not its style, its passing or its mentality');
  ok(R[3].table && R[3].missing && R[3].form && R[1].missing && !R[0].missing && R[1].results.length === 5 && !R[0].results, 'it gives what is public: his club\'s line in the table and last result, and from a better scout its last five results, who is missing from the best of his squad and which of his players are in form');
  const before = J(R); E.withManager(st, 1, s => { E.setTactics(s, 'm', 1); E.setTactics(s, 'p', -1); E.setTactics(s, 'r', 1); s.clubs[s.userClub].formation = '3-5-2'; s.userSel = E.autoSelect(s, s.clubs[s.userClub], '3-5-2').map(x => x.p.id).reverse().slice(0, 9); });
  ok(J(read()) === before, 'and it is the same report whatever he does: he changes his plan, his formation and his eleven, and not one figure of it moves');
  let own = null; E.withManager(st, 0, s => { const fx = E.nextFixture(s); own = fx.opp && !E.isHuman(s, fx.opp.id)? E.scoutReport(s, undefined, { grade: 3 }) : 'human'; }); ok(own === 'human' || (own && own.human === false && own.style), 'while a computer club is reported in full to the same manager'); }

// ---- 4. it describes; it never chooses ----
{ const E = fresh('./engine.js'); const st = E.newGame({ seed: 431, userClub: 20 }); let seen = new Set(), n = 0; const all = new Set(KEYS.reduce((a, b) => a.concat(b), []).concat('later'));
  for (let w = 0; w < 30; w++){ pick(E, st); for (const c of st.clubs){ if (c.id === 20) continue; const r = E.scoutReport(st, c.id, { grade: 3 }); n++; Object.keys(r).forEach(k => seen.add(k)); } E.advanceWeek(st); unsack(st); }
  ok([...seen].every(k => all.has(k)) && n > 3000, `a report holds facts about the other club and nothing else: ${n} reports, and the only things in any of them are ${[...seen].join(', ')}. There is no advice in it and no plan for the manager`);
  const r = E.scoutReport(st, undefined, { grade: 3 }), txt = J(r); ok(!/advice|suggest|recommend|should|best plan|answer"\s*:\s*"/.test(txt), 'nothing in it says what the manager should do'); }

// ---- 5. nothing is written, no random number is drawn, nothing is kept ----
{ const E = fresh('./engine.js'), E2 = fresh('./engine.js'); const a = E.newGame({ seed: 441, managers: ['Ann', 'Bob'] }), b = E2.newGame({ seed: 441, managers: ['Ann', 'Bob'] }); let asked = 0, wrote = 0, weeks = 0, differ = 0;
  for (let w = 0; w < 90; w++){ // in game a every manager reads every report on every club at every grade, every week; in game b nobody reads anything
    for (let i = 0; i < a.managers.length; i++) E.withManager(a, i, s => { const snap = J(s); for (const c of s.clubs) for (const g of [0, 1, 2, 3]){ E.scoutReport(s, c.id, { grade: g }); asked++; } E.scoutReport(s); if (J(s) !== snap) wrote++; });
    E.advanceWeek(a); E2.advanceWeek(b); unsack(a); unsack(b); weeks++; if (whole(a) !== whole(b)) differ++; }
  ok(wrote === 0 && asked > 80000, `asking for a report writes nothing: ${asked} reports asked for and the game the same before and after each manager's reading (${wrote} changed)`);
  ok(differ === 0 && a.season === 3, `and draws no random number: a game in which every report is read every week is, in every field of every one of ${weeks} weeks through two turns of the season, the game in which none is`);
  const keysOf = s => { const set = new Set(); JSON.stringify(s, function(k, v){ if (k && isNaN(+k)) set.add(k); return v; }); return [...set].sort().join(); };
  const E3 = fresh('./engine.js'); E3.CFG.SCOUTING.on = false; const c = E3.newGame({ seed: 441, managers: ['Ann', 'Bob'] }); for (let w = 0; w < 90; w++){ E3.advanceWeek(c); unsack(c); }
  const less = s => JSON.stringify(s, function(k, v){ return k === 'gameId'? 'x' : (k === 'form' && this === s)? undefined : v; });
  ok(c.form === undefined && a.form && less(a) === less(c) && whole(a) !== whole(c) && keysOf((() => { const x = Object.assign({}, a); delete x.form; return x; })()) === keysOf(c) && J(Object.keys(a).filter(k => !(k in c))) === '["form"]', 'with scouting switched off the game is the same game in every field but one: the record of each club\'s latest results, which is the only thing scouting adds to a saved game');
  ok(E3.scoutReport(c) === null, 'switched off, there is no report'); }

// ---- 6. the rules switches ----
{ for (const q of ['?rules=1.8', '?rules=1.7']){ global.location = { search: q }; const X = fresh('./engine.js'); const st = X.newGame({ seed: 451, userClub: 20 }); for (let w = 0; w < 4; w++) X.advanceWeek(st); pick(X, st);
    ok(X.CFG.SCOUTING.on === false && X.scoutReport(st) === null && X.scoutReport(st, 30, { grade: 3 }) === null && st.form === undefined && X.clubForm(st, 30).length === 0, `under ${q} scouting is off: there is no report and no record of latest results is kept`);
    if (q === '?rules=1.8'){ const o = X.nextFixture(st).opp; const Y = (() => { delete global.location; const Z = fresh('./engine.js'); global.location = { search: q }; return Z; })(); ok(J(X.styleHint(st, o)) === J(Y.styleHint(st, o)), 'and what a club is known for, which 1.8.0 already shows, is as it was'); } }
  delete global.location; ok(fresh('./engine.js').CFG.SCOUTING.on === true, 'and it is on again when nothing is chosen'); }

// ---- 7. the last five results: genuine, the season's own, and never invented ----
{ const E = fresh('./engine.js'), K = E.CFG.SCOUTING.KEEP; ok(K === 5, 'five results are kept');
  const st = E.newGame({ seed: 461, userClub: 20 }); ok(st.form === undefined && E.clubForm(st, 30).length === 0 && E.scoutReport(st, 30, { grade: 1 }).results.length === 0, 'a new game has no results and reports none');
  let T = {}, bad = 0, n = 0, most = 0, euroSeen = 0, pens = 0; const season = st.season;
  while (st.season === season){ pick(E, st); const rs = E.advanceWeek(st); unsack(st); if (st.season !== season) break; tally(T, rs); for (const m of rs) if (m.extra && m.extra.startsWith('pens') && m.gH === m.gA){ pens++; const f = E.clubForm(st, m.home.id), g = E.clubForm(st, m.away.id); if (f[f.length - 1].r !== 'D' || g[g.length - 1].r !== 'D') bad++; }
    for (const c of st.clubs){ const got = E.clubForm(st, c.id), want = (T[c.id] || []).slice(-K); n++; if (J(got) !== J(want)) bad++; if (got.some(x => x.c === 'E')) euroSeen++; } most = Math.max(most, J(st.form).length); }
  ok(bad === 0 && n > 3000 && euroSeen > 0 && pens > 0, `through a whole season every club's record is its own last five completed matches, in order, each with its competition: ${n} readings, none wrong, European ties and ${pens} matches level at the end and settled on penalties (recorded as draws for both clubs) among them`);
  ok(most < 3000, `the whole record is small: at most ${most} characters for every club in the game`);
  ok(st.season === season + 1 && st.clubs.every(c => E.clubForm(st, c.id).length === 0) && E.scoutReport(st, 30, { grade: 3 }).results.length === 0, 'at the turn of the season it begins again: no result of last season is reported as this season\'s');
  pick(E, st); const rs = E.advanceWeek(st), played = new Set(); rs.forEach(m => { played.add(m.home.id); played.add(m.away.id); });
  ok(st.clubs.every(c => E.clubForm(st, c.id).length === (played.has(c.id)? 1 : 0)), 'and after the first week of the new season each club that played has exactly one');
  // a game saved before the record was kept: nothing is invented for it
  const X = fresh('./engine.js'); X.CFG.SCOUTING.on = false; const old = X.newGame({ seed: 462, userClub: 20 }); for (let w = 0; w < 12; w++){ pick(X, old); X.advanceWeek(old); }
  const E2 = fresh('./engine.js'); const got = E2.restore(JSON.parse(JSON.stringify(old)));
  ok(got.form === undefined && got.clubs.every(c => E2.clubForm(got, c.id).length === 0) && E2.scoutReport(got, undefined, { grade: 1 }).results.length === 0, 'an older saved game, twelve weeks into its season, is given no results it has no record of: loading it invents nothing, and the report says nothing where it knows nothing');
  pick(E2, got); const r2 = E2.advanceWeek(got), T2 = {}; tally(T2, r2);
  ok(got.clubs.every(c => J(E2.clubForm(got, c.id)) === J(T2[c.id] || [])), 'its record begins with the next match it plays, and holds that match only');
  const back = E2.restore(JSON.parse(JSON.stringify(got))); ok(J(back.form) === J(got.form) && E2.SAVE_VERSION === 4, 'the record goes into a saved game and comes back the same, and the save format is still 4'); }

// ---- 8. a European opponent ----
{ const E = fresh('./engine.js'); let ties = 0, finals = 0, bad = [], wouldBeWrong = 0, quiet = 0; const note = s => { if (bad.length < 6) bad.push(s); };
  for (let seed = 471; seed < 479; seed++){ const probe = E.newGame({ seed, userClub: 0 }); const club = probe.clubs.filter(c => c.euro && c.div >= 1).map(c => c.id)[seed % 3]; if (club === undefined) continue;
    const st = E.newGame({ seed, userClub: club }), season = st.season;
    while (st.season === season && st.userClub === club){ const U = pick(E, st, seed % 2? '4-5-1' : '4-4-2'); U.euroFormation = seed % 2? '4-3-3' : '4-4-2'; st.euroSel = E.autoSelect(st, U, U.euroFormation).map(x => x.p.id);
      const f = E.scoutEuroFixture(st); let R = null, fc = null;
      if (f){ R = [0, 1, 2, 3].map(g => E.scoutReport(st, undefined, { grade: g, fixture: f })); const r = R[3], O = f.opp, xi = E.buildXI(st, U, st.euroSel, U.euroFormation), sU = E.teamStrength(xi), sO = E.teamStrength(E.autoSelect(st, O)), cmp = (a, b, by) => a >= b*(1 + by)? 1 : a <= b*(1 - by)? -1 : 0;
        if (r.club !== O.id || r.meet.type !== 'euro' || r.meet.where !== (f.neutral? 'neutral' : f.home? 'home' : 'away') || r.later !== true) note('heading ' + J(r.meet));
        if (R.some(x => x.passing !== undefined || x.mentality !== undefined)) note('a forecast was made');
        if (r.whole !== cmp(E.sidePower(sO), E.sidePower(sU), E.CFG.SCOUTING.WHOLE) || J(r.lines) !== J({ def: cmp(sO.defEff, sU.defEff, E.CFG.SCOUTING.LINE), mid: cmp(sO.mid, sU.mid, E.CFG.SCOUTING.LINE), att: cmp(sO.att, sU.att, E.CFG.SCOUTING.LINE) })) note('not compared with the European eleven');
        if (J(r.style) !== J(E.clubStyle(O)) || !r.missing || !r.results || !r.form) note('something left out');
        if (R[1].lines !== undefined || R[1].style !== undefined || R[1].whole === undefined || R[0].whole !== undefined) note('grades');
        fc = E.planFor(st, O, sO, sU, f.neutral? 'neutral' : f.home? 'away' : 'home'); }
      const rs = E.advanceWeek(st); unsack(st); const m = rs.find(x => x.euro && (x.home.id === club || x.away.id === club));
      if (!f){ if (m) note('a tie was played that no report was offered for'); else quiet++; continue; } if (!m){ note('a report was offered for a tie that was not played'); continue; }
      ties++; if (f.final) finals++; const oh = m.home.id !== club; if ((oh? m.home.id : m.away.id) !== f.opp.id) note('the wrong opponent'); if (!f.neutral && (m.home.id === club) !== f.home) note('the wrong ground');
      const t = oh? m.tH : m.tA; if (t.r !== R[3].style.r || t.s !== R[3].style.s) note('their style was not as reported'); if (t.m !== fc.m || t.p !== fc.p) wouldBeWrong++; } }
  ok(bad.length === 0 && ties >= 20, `${ties} European ties of managers' clubs (${finals} finals on neutral ground): a report was offered for each and for no other week, on the right club at the right ground; its comparisons are against the manager's European eleven and formation; each grade gives what it gives at home; and the pressing and shooting it reported are what the club played` + (bad.length? ' | ' + bad.join(' || ') : ''));
  ok(true, `it forecasts nothing about a European tie, which is played after the week's league or cup match: a forecast made beforehand would have been wrong in ${wouldBeWrong} of these ${ties}`);
  { const st = E.newGame({ seed: 480, userClub: 56 }); pick(E, st); let none = 0, wk = 0; for (let w = 0; w < 10; w++){ if (E.scoutEuroFixture(st) === null) none++; wk++; pick(E, st); E.advanceWeek(st); unsack(st); } ok(none === wk, 'a club that is not in Europe is offered no European report'); } }

console.log(`${checks} checks, ${fails} failures`);
console.log(fails? 'SCOUTING TESTS FAILED' : 'SCOUTING TESTS OK');
process.exit(fails? 1 : 0);
