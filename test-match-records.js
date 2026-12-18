'use strict';
// Match statistics, player ratings and records (Milestone 3, stage 1: the rules and the records, no screens).
//
// What this suite holds the engine to:
//   1. The record changes nothing that was there: against the game as it stood at the end of the training milestone, every match
//      (result, scorers, minutes, cards, injuries, gate, elevens, plans), every player's development, every club's money, every
//      selection and the whole saved game are identical, week by week, apart from the three records themselves.
//   2. The comparison leaves out those records and nothing else.
//   3. The record draws nothing from the game's own run of luck, and nothing in the engine reads it to decide anything.
//   4. With the record switched off (and under both rules switches) nothing is written and the saved game is byte for byte the old one.
//   5. Nothing impossible: shots on target never more than shots nor fewer than goals, for a side and for a player; nobody makes his
//      own goal; nobody makes a goal from outside the eleven or after he was sent off; a shoot-out adds no shots.
//   6. Recorded once: the same match always gives the same record, reading a record never changes it, and the record written at
//      the match is the one read back all season.
//   7. One set of figures: a player's season record is exactly the sum of his match records, his goals are the game's own count,
//      and a manager's stored report is the match's record.
//   8. The rating rule: exactly what the rule gives; no luck in it; skill is not in it; a goal, an assist, a card, a clean sheet,
//      condition and an upset each move it as written; never outside 1 to 10.
//   9. Seasons: this season's record, one line for last season, nothing older; reports begun again each season.
//  10. Older saved games: no history is invented; records begin with the next match; saves in format 4 go both ways with the
//      training-milestone, 1.8.0 and 1.7.1 engines.
//  11. Hot-seat: each manager's reports are his own; the same seed gives the same records.
//  12. What it costs: the time of a week and the size of a saved game.
//  13. The measuring bench (tools/records-balance.js): every line inside its range.
const path = require('path'), fs = require('fs'), cp = require('child_process'), zlib = require('zlib');
// (Since 29 November 2026 the free-agent correction, CFG.FIXES.FREE_AGENT_COUNTERS, is switched off here too, for the same reason:
// test-free-agent-counters.js proves what that one changes.)
// This suite compares the engine with engines from before the extra-time goal correction (CFG.FIXES.ET_GOALS_ONCE, 29 November 2026),
// so it loads the engine with that correction switched off. test-extra-time-goals.js proves that switching it on changes one counter,
// a player's season goals, by exactly the goals that were counted twice, and nothing else.
// CHANGED AT Q-b5e (John, 18 December 2026, 11:22): this suite holds the engine to older engines or to references recorded before the
// approved Q-b5e rules, so it runs with those five rules off (tools/rules-qb5d.js), as it already does for earlier approved changes.
// test-qb5e.js part 0 proves that switched off the engine is the Q-b5d engine in every field; the rules are held by test-qb5e.js.
const fresh = f => { delete require.cache[require.resolve(f)]; const X = require('./tools/rules-qb5d.js')(require(f)); if (X.CFG && X.CFG.FIXES){ X.CFG.FIXES.ET_GOALS_ONCE = false; X.CFG.FIXES.FREE_AGENT_COUNTERS = false; } return X; };
const EB = require('./legacy/engine.training5.js'), E180 = require('./legacy/engine.v180.js'), E171 = require('./legacy/engine.v171.js');   // the game before this stage, 1.8.0, 1.7.1
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };
const sig = m => [m.home.id, m.away.id, m.gH, m.gA, m.extra, m.att, m.xgH, m.xgA, m.poss, m.scorers.map(s => s.side + s.p.id + '@' + s.min + (s.et? 'e' : '')).join(','), m.cards.map(c => c.side + c.p.id + c.type + c.min).join(','), m.injuries.map(p => p.id + ':' + p.injury).join(','), m.bans.map(b => b.p.id + ':' + b.n).join(',')].join('|');
const elevens = m => m.xiH.map(x => x.p.id + x.slot).join(',') + '/' + m.xiA.map(x => x.p.id + x.slot).join(',');
const plans = m => JSON.stringify([m.tH || null, m.tA || null]);
// The whole game as text, leaving out the three records of this stage and nothing else, each by its name AND its place:
// a player's season record (perf on a player), the managers' stored reports (reports at the top), a settled match's statistics.
const whole = s => JSON.stringify(s, function(k, v){ return ((k === 'reports' || k === 'form') && this === s) || (k === 'perf' && this && this.pos !== undefined && this.skill !== undefined) || (k === 'stats' && this && this.xiH !== undefined && this.scorers !== undefined)? undefined : k === 'gameId'? 'x' : v; });
const exact = s => JSON.stringify(s, function(k, v){ return k === 'gameId'? 'x' : (k === 'form' && this === s)? undefined : v; });   // form: each club's latest results, kept since stage 4 for a scout's report. It is not one of this stage's records and the engine before this stage has none, so it is left out here by name and by place (the top of the game); every other field is compared
const development = s => Object.values(s.players).map(p => [p.id, p.skill, p.pot, p.age, p.value, p.wage, p.fitness, p.morale, p.injury, p.ban, p.goals, p.apps, p.yellows, p.reds, p.club, p.pos, p.pos2, p.contract].join(':')).join(',');
const money = s => JSON.stringify(s.clubs.map(c => Object.assign({}, c, { players: null })));
const tallyOf = (E, weeks) => { const t = {}; for (const { season, rs } of weeks) for (const m of rs){ const S = m.stats; if (!S) continue; for (const r of E.statRows(S)){ const k = season + ':' + r.id, x = t[k] = t[k] || { n: 0, g: 0, a: 0, sh: 0, so: 0, t: 0, b: 0, m: 0, cs: 0, f: [] }; x.n++; x.g += m.scorers.filter(s => s.p.id === r.id).length; x.a += S.as.filter(a => a === r.id).length; x.sh += r.shots; x.so += r.onTarget; x.t += r.rating; x.b = Math.max(x.b, r.rating); if (S.motm === r.id) x.m++; if ((r.side === 'H'? m.gA : m.gH) === 0 && (r.slot === 'GK' || r.slot === 'DEF')) x.cs++; x.f.push(r.rating); } } return t; };

// ---- 1. the record changes nothing that was there ----
{
  const E = fresh('./engine.js'); let matches = 0, differ = 0, xi = 0, pl = 0, weeks = 0, dev = 0, cash = 0, sel = 0, states = 0, worlds = 0, withRecord = 0;
  const set = (X, st, kind) => {   // the same choices made in both games, through each engine's own doors
    if (kind === 'busy'){ const c = st.clubs[st.userClub], sq = X.squadOf(st, c); X.setTraining(st, 'hard'); X.setStaff(st, 'coach', 3); X.setFocus(st, 'MID'); const y = sq.filter(p => X.canImprove(p))[0]; if (y) X.setPriority(st, y.id); c.tactics = { m: 1, p: -1, r: 1, s: 1 }; const o = sq.filter(p => p.pos === 'DEF')[1]; if (o) X.setRetrain(st, o.id, 'MID'); } };
  for (const [opts, kind] of [[{ seed: 11, userClub: 20 }, 'plain'], [{ seed: 22, userClub: 3 }, 'busy'], [{ seed: 33, userClub: 60 }, 'busy'], [{ seed: 5, managers: ['Ann', 'Bob', 'Cy'] }, 'plain']]){
    const a = E.newGame(opts), b = EB.newGame(opts); worlds++; set(E, a, kind); set(EB, b, kind); let same = true;
    for (let w = 0; w < 92; w++){ const ra = E.advanceWeek(a), rb = EB.advanceWeek(b); unsack(a); unsack(b); weeks++;
      for (let i = 0; i < Math.max(ra.length, rb.length); i++){ matches++; const x = ra[i], y = rb[i]; if (!x || !y || sig(x) !== sig(y)) differ++; if (!x || !y || elevens(x) !== elevens(y)) xi++; if (!x || !y || plans(x) !== plans(y)) pl++; if (x && x.stats) withRecord++; }
      if (development(a) !== development(b)) dev++; if (money(a) !== money(b)) cash++; if (JSON.stringify([a.userSel, a.euroSel, a.managers && a.managers.map(m => m.userSel)]) !== JSON.stringify([b.userSel, b.euroSel, b.managers && b.managers.map(m => m.userSel)])) sel++;
      if (whole(a) !== whole(b)) same = false; }
    if (same) states++; ok(exact(a) !== exact(b), 'the two games do differ by the record (so the comparison is of something)'); }
  ok(differ === 0, `results: ${differ} of ${matches} matches differ from the game before this stage (score, scorers, minutes, cards, injuries, bans, gate, chances, possession)`);
  ok(xi === 0, `team selection: ${xi} of ${matches} matches have a different eleven or a player in a different place`);
  ok(pl === 0, `tactics: ${pl} of ${matches} matches were played to a different plan`);
  ok(dev === 0, `player development: in ${dev} of ${weeks} weeks some player's skill, potential, age, value, wage, fitness, morale, injury, ban, goals, appearances, cards, club, position or contract differs`);
  ok(cash === 0, `finances: in ${cash} of ${weeks} weeks some club's money, ground, staff, sponsor, table or any other field of a club differs`);
  ok(sel === 0, `the managers' own selections differ in ${sel} of ${weeks} weeks`);
  ok(states === worlds, `the whole saved game is identical every week, apart from the records, in ${states} of ${worlds} worlds`);
  ok(withRecord === matches, `every one of the ${matches} matches has its record (${withRecord})`);
  console.log(`nothing that was there changes: ${matches} matches over ${weeks} weeks in ${worlds} worlds (two with tactics, a focus, a priority player and a course chosen; one hot-seat), identical to the game before this stage`);
  // nothing chosen at all: the 1.8.0 engine
  { const a = E.newGame({ seed: 44, userClub: 20 }), b = E180.newGame({ seed: 44, userClub: 20 }); let d = 0, n = 0; for (let w = 0; w < 84; w++){ const ra = E.advanceWeek(a), rb = E180.advanceWeek(b); unsack(a); unsack(b); for (let i = 0; i < Math.max(ra.length, rb.length); i++){ n++; if (!ra[i] || !rb[i] || sig(ra[i]) !== sig(rb[i])) d++; } }
    const noLog = s => JSON.stringify(JSON.parse(whole(s)), (k, v) => k === 'trainLog'? undefined : v); ok(d === 0 && noLog(a) === noLog(b), `nothing chosen at all: ${n} matches and the saved game identical to 1.8.0 (apart from the records of training and of matches)`); }
}

// ---- 2. the comparison leaves out the records and nothing else ----
{
  const E = fresh('./engine.js'); const a = E.newGame({ seed: 51, userClub: 20 }), b = EB.newGame({ seed: 51, userClub: 20 });
  for (let w = 0; w < 20; w++){ E.advanceWeek(a); EB.advanceWeek(b); unsack(a); unsack(b); }
  const some = Object.values(a.players).find(p => p.perf && p.perf[1] > 5);
  ok(some && a.reports && a.lastResults[0].stats && whole(a) === whole(b) && exact(a).length > exact(b).length, 'after 20 weeks the two games differ by the records and compare as the same without them');
  const alter = (what, f, expectSame) => { const c = JSON.parse(JSON.stringify(a)), d = JSON.parse(JSON.stringify(b)); f(c); ok((whole(c) === whole(d)) === expectSame, what + (expectSame? ' is not noticed (it is the record)' : ' is noticed')); };
  alter('one point on one player\'s skill', c => { c.players[c.clubs[20].players[4]].skill++; }, false);
  alter('a player\'s fitness', c => { c.players[c.clubs[33].players[2]].fitness--; }, false);
  alter('a player\'s goals for the season', c => { c.players[some.id].goals++; }, false);
  alter('a club\'s balance', c => { c.clubs[20].balance++; }, false);
  alter('a league table', c => { c.clubs[5].st.pts++; }, false);
  alter('the manager\'s selection', c => { c.userSel = (c.userSel || []).concat([1]); }, false);
  alter('a result in the manager\'s own list', c => { const k = Object.keys(c.userResults)[0]; c.userResults[k].gF++; }, false);
  alter('a goal in last week\'s results', c => { c.lastResults[0].gH++; }, false);
  alter('the week', c => { c.week++; }, false);
  alter('a field called perf on a club', c => { c.clubs[20].perf = [1]; }, false);
  alter('a field called reports on a club', c => { c.clubs[20].reports = {}; }, false);
  alter('a field called stats on a club', c => { c.clubs[20].stats = {}; }, false);
  alter('a field called stats in the manager\'s own list', c => { const k = Object.keys(c.userResults)[0]; c.userResults[k].stats = {}; }, false);
  alter('a field with a similar name on a player', c => { c.players[some.id].perf2 = [1]; }, false);
  alter('a different figure in a player\'s record', c => { c.players[some.id].perf[2] += 3; }, true);
  alter('every player\'s record taken away', c => { for (const id in c.players) delete c.players[id].perf; }, true);
  alter('the stored reports taken away', c => { delete c.reports; }, true);
  alter('a different figure in a match\'s statistics', c => { c.lastResults[0].stats.sh[0] += 9; }, true);
  console.log('the comparison leaves out the three records and nothing else: a point of skill or fitness, a goal, a balance, a table, a selection, a result or a field of the same name in another place is each noticed');
}

// ---- 3. the record has its own luck, and nothing reads it ----
{
  const E = fresh('./engine.js'); const st = E.newGame({ seed: 71, userClub: 20 }); for (let w = 0; w < 12; w++){ E.advanceWeek(st); unsack(st); }
  const base = JSON.stringify(st), last = st.lastResults.slice(), kept = last.map(m => JSON.stringify(m.stats));
  const a = E.restore(JSON.parse(base)); E.seedRng(4242); E.advanceWeek(a);
  // (worked out again for the week each was played in, against a scratch game with no players in it, so that nobody's season record is added to)
  const b = E.restore(JSON.parse(base)); E.seedRng(4242); let again = 0; for (let n = 0; n < 40; n++) for (const m of last){ const keep = m.stats; delete m.stats; const scratch = { season: st.lastWeekInfo.season, week: st.lastWeekInfo.week, players: {}, clubs: st.clubs }; if (JSON.stringify(E.matchStats(scratch, m)) === kept[last.indexOf(m)]) again++; m.stats = keep; } E.advanceWeek(b);
  ok(exact(a) === exact(b), `working out ${40*last.length} match records between two weeks leaves the next week exactly as it would have been: the game's own luck is not drawn on`);
  ok(again === 40*last.length, `and every one of them comes out the same as the record first written (${again} of ${40*last.length})`);
  // the same from the source: the record's functions never call the game's random numbers, and nothing else reads the record
  const src = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8'), lines = src.split('\n');
  const from = lines.findIndex(l => l.startsWith('// ---------- Match statistics, ratings and records')), to = lines.findIndex(l => l.startsWith('function pickScorer('));
  ok(from > 0 && to > from, 'the record\'s functions are found in the engine');
  const block = lines.slice(from, to).filter(l => !l.trim().startsWith('//')).join('\n');
  ok(!/\brand\s*\(|\brInt\s*\(|\brNorm\s*\(|\bpoisson\s*\(|\bseedRng\s*\(|Math\.random/.test(block), 'none of them calls the game\'s random numbers (rand, rInt, rNorm, poisson) or the browser\'s');
  ok(/mulberry32\(matchSeed\(state, m\)\)/.test(block), 'the record has its own source of luck, seeded from the match itself');
  const outside = lines.map((l, i) => [l, i]).filter(([l, i]) => (i < from || i >= to) && !l.trim().startsWith('//') && /\.perf\b|\.stats\b|\.reports\b|_pre\b|matchStats\(|reportStore\(|matchPre\(|playerRecord\(|matchReport\(|statRows\(/.test(l)).map(([l]) => l.trim());
  const allowed = [/^const pre = CFG\.RECORDS\.on\? matchPre\(M, xiH, xiA\) : null;/, /^if \(pre\) Object\.defineProperty\(rec, '_pre'/, /^if \(CFG\.RECORDS\.on\) for \(const m of results\) matchStats\(state, m\);/, /^if \(CFG\.RECORDS\.on && userMatch\.stats\) reportStore\(st\)\.l\[st\.week\] = reportOf\(userMatch\);/, /^if \(CFG\.RECORDS\.on && euroMatch\.stats\) reportStore\(st\)\.e\[st\.week\] = reportOf\(euroMatch\);/];
  // Since milestone 3, stage 3 there is one reader: a scout's report names an opponent's players in form, from their last five ratings.
  // It is allowed here by name and by place (the one line, inside scoutReport), and scoutReport is itself read by nothing in the engine:
  // it is information for the manager, and the game decides nothing by it (test-scouting.js).
  // Stage S (John, 7 December 2026, 17:22): a match played minute by minute writes the same two things playMatch writes, in its own
  // function: what the record needs from before the match, and that carried on the match. Written, never read to decide anything.
  allowed.push(/^mp\.pre = CFG\.RECORDS\.on\? matchPre\(M, xiH, xiA\) : null;/, /^if \(mp\.pre\) Object\.defineProperty\(rec, '_pre'/);
  const reader = /^out\.form = squad\.map\(p=>\{ const r = playerRecord\(state, p\), f = r && r\.now\? r\.now\.form : \[\];/;
  const sFrom = lines.findIndex(l => l.startsWith('function scoutReport(')), sTo = lines.findIndex(l => l.startsWith('function scoutFixture('));
  const readers = lines.map((l, i) => [l.trim(), i]).filter(([l]) => reader.test(l));
  // Stage D, D-a (John, 9 December 2026, 14:43; a justified change, MATCHDAY-STAGE-D-A.md): the officials' record (offsides and goals
  // disallowed) is written in matchStats, after everything else, and read back by one function for the screens, incidentRows, which
  // names the men for the match report; allowed here by name and by place (inside incidentRows), and nothing in the engine calls it
  const dFrom = lines.findIndex(l => l.startsWith('function incidentRows(')), dTo = lines.findIndex(l => l.startsWith('function offsidesOf('));
  const dReader = /^const os = \(rec && rec\.os\) \|\| \(m && m\.stats && m\.stats\.os\) \|\| \[\], name = id =>/;
  const dLines = lines.map((l, i) => [l.trim(), i]).filter(([l]) => dReader.test(l));
  ok(dLines.length === 1 && dLines[0][1] > dFrom && dLines[0][1] < dTo && lines.filter(l => !l.trim().startsWith('//') && /incidentRows\(/.test(l)).length === 1, 'Stage D: the officials\' record is read back in one line only, inside incidentRows, for the screens; nothing in the engine calls it');
  // Stage D, D-b (John, 10 December 2026; a justified change, MATCHDAY-STAGE-D-B.md): the record of appeals, consultations and
  // confrontations is written in matchStats after the offsides and read back by one function for the screens, dramaRows; allowed by
  // name and by place (inside dramaRows), and nothing in the engine calls it
  const bFrom = lines.findIndex(l => l.startsWith('function dramaRows(')), bTo = lines.findIndex(l => l.startsWith('// ---------- Match statistics, ratings and records'));
  const bReader = /^const dr = \(rec && rec\.dr\) \|\| \(m && m\.stats && m\.stats\.dr\) \|\| \[\], name = id =>/;
  const bLines = lines.map((l, i) => [l.trim(), i]).filter(([l]) => bReader.test(l));
  ok(bLines.length === 1 && bLines[0][1] > bFrom && bLines[0][1] < bTo && lines.filter(l => !l.trim().startsWith('//') && /dramaRows\(/.test(l)).length === 1, 'Stage D, D-b: its record of appeals, consultations and confrontations is read back in one line only, inside dramaRows, for the screens; nothing in the engine calls it');
  const stray = outside.filter(l => !allowed.some(r => r.test(l)) && !reader.test(l) && !dReader.test(l) && !bReader.test(l));
  ok(stray.length === 0, 'outside its own functions the engine touches the record in five places only, each of them writing it: ' + (stray.length? stray.map(l => l.slice(0, 90)).join(' || ') : 'none other'));
  ok(outside.length === 8 + dLines.length + bLines.length && readers.length === 1 && sFrom > 0 && readers[0][1] > sFrom && readers[0][1] < sTo, `those lines (five, and Stage S's two), and the one line of a scout's report that reads a player's form, are all there is (${outside.length})`);
  const calls = lines.filter(l => !l.trim().startsWith('//') && /scoutReport\(/.test(l)).map(l => l.trim());
  ok(calls.length === 1 && calls[0].startsWith('function scoutReport('), `and nothing in the engine reads a scout's report: it is asked for only from outside (${calls.length} line)`);
  console.log('the record has its own source of luck, seeded from the match; the game\'s own random numbers are never drawn on; nothing in the engine reads the record back to decide anything');
}

// ---- 4. switched off: nothing is written ----
{
  const E = fresh('./engine.js'); E.CFG.RECORDS.on = false; let states = 0, clean = 0;
  for (const opts of [{ seed: 11, userClub: 20 }, { seed: 5, managers: ['Ann', 'Bob', 'Cy'] }]){ const a = E.newGame(opts), b = EB.newGame(opts); let same = true, none = true;
    for (let w = 0; w < 60; w++){ const ra = E.advanceWeek(a); EB.advanceWeek(b); unsack(a); unsack(b); if (exact(a) !== exact(b)) same = false; if (ra.some(m => m.stats || m._pre) || a.reports || Object.values(a.players).some(p => p.perf)) none = false; }
    if (same) states++; if (none) clean++; ok(E.playerRecord(a, Object.values(a.players)[5]).now === null && E.matchReport(a, 3) === null, 'switched off: the readers answer that there is nothing'); }
  ok(states === 2, `switched off: the saved game is byte for byte the game before this stage, every week, in ${states} of 2 worlds`); ok(clean === 2, 'switched off: no statistics, no ratings, no player record and no stored report is written');
  E.CFG.RECORDS.on = true;
  for (const q of ['?rules=1.8', '?rules=1.7', '?x=1&rules=1.8']){ global.location = { search: q }; const X = fresh('./engine.js'); ok(X.CFG.RECORDS.on === false, `under ${q} the record is switched off with the other rules`); }
  global.location = { search: '?rules=1.80' }; ok(fresh('./engine.js').CFG.RECORDS.on === true, 'anything else in the address leaves it on'); delete global.location; ok(fresh('./engine.js').CFG.RECORDS.on === true, 'and it is on when nothing is chosen');
  // switched off part of the way through a season: what is there stays, nothing more is written, nothing breaks
  const X = fresh('./engine.js'), st = X.newGame({ seed: 12, userClub: 20 }); for (let w = 0; w < 10; w++){ X.advanceWeek(st); unsack(st); } const before = JSON.stringify([st.reports, Object.values(st.players).map(p => p.perf)]);
  X.CFG.RECORDS.on = false; for (let w = 0; w < 10; w++){ X.advanceWeek(st); unsack(st); } ok(JSON.stringify([st.reports, Object.values(st.players).map(p => p.perf)]) === before, 'switched off part of the way through: what was written stays as it was and nothing is added'); X.CFG.RECORDS.on = true;
  console.log('switched off, and under both rules switches, nothing is written and the game is byte for byte the game before');
}

// ---- 5. nothing impossible; 6. recorded once; 7. one set of figures ----
{
  const E = fresh('./engine.js'); let own = 0, ownOk = 0, twiceSeen = 0, matches = 0, bad = 0, pens = 0, aet = 0, euro = 0, cup = 0, selfAssist = 0, strangers = 0, afterRed = 0, sums = 0, redGoals = 0, rule = 0, shape = 0; const why = {};
  const note = k => { bad++; why[k] = (why[k] || 0) + 1; };
  for (const opts of [{ seed: 101, userClub: 20 }, { seed: 102, userClub: 3 }, { seed: 103, managers: ['Ann', 'Bob'] }]){ const st = E.newGame(opts), weeks = []; let stored = 0, storedOk = 0, frozen = 0, frozenOk = 0; const keepReports = {};
    for (let s = 0; s < 2; s++){ const season = st.season; while (st.season === season){ const wk = st.week, clubsBefore = st.managers? st.managers.map(m => m.userClub) : [st.userClub];
        const was = {}; for (const p of Object.values(st.players)) was[p.id] = [p.apps, p.goals, p.perf && p.perf[0] === season? p.perf[1] : 0, p.perf && p.perf[0] === season? p.perf[2] : 0, (st.clubs[p.club] || {}).div];
        const rs = E.advanceWeek(st); unsack(st); weeks.push({ season, rs });
        if (st.season === season) for (const p of Object.values(st.players)){ const q = was[p.id]; if (!q || !(q[4] >= 1)) continue; const twice = rs.reduce((n, m) => n + (m.euro && !m.euro.final? 0 : m.scorers.filter(k => k.et && k.p.id === p.id).length), 0);   // see the note on extra-time goals below
          own++; if (p.apps - q[0] === (p.perf && p.perf[0] === season? p.perf[1] : 0) - q[2] && p.goals - q[1] === (p.perf && p.perf[0] === season? p.perf[2] : 0) - q[3] + twice) ownOk++; if (twice) twiceSeen += twice; }
        for (const m of rs){ const S = m.stats; matches++; if (!S){ note('no record'); continue; } const R = E.statRows(S); if (m.extra === 'aet') aet++; if (m.extra && m.extra !== 'aet') pens++; if (m.euro) euro++; if (m.cupKey) cup++;
          if (S.nh !== m.xiH.length || R.length !== m.xiH.length + m.xiA.length || S.as.length !== m.scorers.length || !R.some(r => r.id === S.motm)) shape++;
          for (let i = 0; i < 2; i++){ const g = i? m.gA : m.gH; if (S.so[i] > S.sh[i]) note('side: more on target than shots'); if (S.so[i] < g) note('side: fewer on target than goals'); if (S.sh[i] < g) note('side: fewer shots than goals'); if (!(S.sh[i] >= 0) || S.sh[i] !== Math.round(S.sh[i])) note('side: shots not a whole number'); if (S.sh[i] > 60) note('side: more than 60 shots'); }
          const red = {}; for (const c of m.cards) if (c.type === 'R') red[c.p.id] = c.min; const side = {}; for (const r of R) side[r.id] = r.side;
          m.scorers.forEach((k, i) => { const a = S.as[i]; if (a === k.p.id){ selfAssist++; note('own assist'); } if (a && side[a] !== k.side){ strangers++; note('assist from outside the eleven'); } if (a && red[a] !== undefined && red[a] < k.min){ afterRed++; note('assist after a dismissal'); } if (red[k.p.id] !== undefined && red[k.p.id] < k.min) redGoals++; });
          const tot = { H: [0, 0], A: [0, 0] }; for (const r of R){ const g = m.scorers.filter(k => k.p.id === r.id).length; if (r.onTarget > r.shots) note('player: more on target than shots'); if (r.onTarget < g) note('player: fewer on target than goals'); if (!(r.rating >= 10 && r.rating <= 100 && r.rating === Math.round(r.rating))) note('rating outside 1 to 10'); tot[r.side][0] += r.shots; tot[r.side][1] += r.onTarget; }
          if (tot.H[0] !== S.sh[0] || tot.A[0] !== S.sh[1] || tot.H[1] !== S.so[0] || tot.A[1] !== S.so[1]){ sums++; note('players do not add up to the side'); }
          const again = E.rateMatch(m, m._pre, S.as); if (R.some(r => again[r.id] !== r.rating)) rule++;
          const same = E.matchStats(st, m); if (same !== S) note('worked out a second time'); }
        // the manager's stored report is the match's record, and stays exactly as written for the rest of the season
        const mgrs = st.managers? st.managers.map((m, i) => i).filter(i => !st.managers[i].retired) : [0];
        for (const i of mgrs) E.withManager(st, i, s2 => { const mine = rs.find(m => !m.euro && (m.home.id === clubsBefore[i] || m.away.id === clubsBefore[i])), rep = s2.season === season? E.matchReport(s2, wk) : (mine? null : null);
          if (mine && s2.season === season){ stored++; const bare = Object.assign({}, rep); delete bare.sc; delete bare.cd; delete bare.hc; delete bare.ac; delete bare.xg; delete bare.ps; if (rep && JSON.stringify(bare) === JSON.stringify(mine.stats) && JSON.stringify(rep.sc) === JSON.stringify(mine.scorers.map(k => [k.side === 'H'? 0 : 1, k.p.id, k.min])) && rep.cd.length === mine.cards.length && rep.hc === mine.home.id && rep.ac === mine.away.id && Math.abs(rep.xg[0] - mine.xgH) < 0.006 && Math.abs(rep.xg[1] - mine.xgA) < 0.006 && (mine.poss === undefined || rep.ps === Math.round(100*mine.poss))) storedOk++; keepReports[season + ':' + i + ':' + wk] = JSON.stringify(rep); }
          for (const k in keepReports){ const [se, mi, w] = k.split(':').map(Number); if (se === s2.season && mi === i){ frozen++; if (JSON.stringify(E.matchReport(s2, w)) === keepReports[k]) frozenOk++; } } }); } }
    ok(stored > 60 && storedOk === stored, `a manager's stored report is the match's own record with its scorers and cards (${storedOk} of ${stored})`);
    ok(frozen > 1000 && frozenOk === frozen, `read back in every later week of the season it is exactly as it was written (${frozenOk} of ${frozen} readings)`);
    // one set of figures: every player's season record against the sum of his match records
    const t = tallyOf(E, weeks); let players = 0, agree = 0;
    for (const p of Object.values(st.players)){ const club = st.clubs[p.club]; const R = E.playerRecord(st, p); if (!R.now && !R.last) continue; players++;
      const now = t[st.season + ':' + p.id], last = t[(st.season - 1) + ':' + p.id]; let good = true;
      if (R.now){ if (!now || R.now.matches !== now.n || R.now.goals !== now.g || R.now.assists !== now.a || R.now.shots !== now.sh || R.now.onTarget !== now.so || R.now.average !== Math.round(now.t/now.n)/10 || R.now.best !== now.b/10 || R.now.awards !== now.m || R.now.cleanSheets !== now.cs || JSON.stringify(R.now.form) !== JSON.stringify(now.f.slice(-5).map(v => v/10))) good = false; }
      if (R.last){ if (!last || R.last.matches !== last.n || R.last.goals !== last.g || R.last.assists !== last.a || R.last.average !== Math.round(last.t/last.n)/10 || R.last.season !== st.season - 1) good = false; }
      if (good) agree++; }
    ok(players > 800 && agree === players, `each player's season record is exactly the sum of his match records: matches, goals, assists, shots, on target, average, best, awards, clean sheets and his last five (${agree} of ${players} players)`);
    const before = JSON.stringify(st); for (const p of Object.values(st.players)) E.playerRecord(st, p); for (let w = 0; w < 50; w++){ E.matchReport(st, w); E.matchReport(st, w, true); } for (const m of st.lastResults){ E.statRows(m.stats); E.matchStats(st, m); } ok(JSON.stringify(st) === before, 'reading every record changes nothing in the game'); }
  // The record's matches and goals against the game's own counters (apps and goals on the player), week by week. They agree, with one
  // exception that is the game's and not the record's: since 1.5.0 the game has added a goal scored in extra time of a tie settled in one
  // match (the two domestic cups and a European final; not a two-legged European tie) TWICE to the scorer's season total: creditExtraTime
  // adds it, and playMatch adds every scorer again. The record counts it once.
  // This stage changes no existing figure, so the old counter is left as it is and the difference is held to exactly that.
  ok(own > 100000 && ownOk === own, `week by week the record's matches and goals are the game's own count of them (${ownOk} of ${own} player-weeks), but for the ${twiceSeen} extra-time cup goals the game itself counts twice`); console.log(`the record's matches and goals against the game's own counters: ${ownOk} of ${own} player-weeks agree, once the ${twiceSeen} extra-time cup goals the game counts twice are allowed for`);
  ok(bad === 0, `nothing impossible in ${matches} matches` + (bad? ': ' + JSON.stringify(why) : ''));
  ok(selfAssist === 0 && strangers === 0 && afterRed === 0, 'nobody makes his own goal, nor a goal for the other side, nor a goal after he has been sent off');
  ok(sums === 0 && shape === 0, 'the players\' shots add up to their side\'s in every match; one assist entry for each goal; the player of the match is one of the twenty-two');
  ok(rule === 0, `every recorded rating is exactly what the rule gives for that match (${rule} matches otherwise)`);
  ok(aet > 20 && pens > 5 && euro > 50 && cup > 200, `the matches include ${cup} cup ties, ${euro} European matches, ${aet} decided in extra time and ${pens} on penalties`);
  // a shoot-out adds no goals to the record and no shots: the sides' goals are level and each side's goals are all in the scorers
  { const E2 = fresh('./engine.js'), st = E2.newGame({ seed: 104, userClub: 20 }); let seen = 0, good = 0; for (let w = 0; w < 92 && seen < 6; w++){ for (const m of E2.advanceWeek(st)) if (m.extra && m.extra !== 'aet' && !m.euro){ seen++; if (m.gH === m.gA && m.stats.as.length === m.gH + m.gA && m.stats.so[0] >= m.gH && m.stats.sh[0] < 45) good++; } unsack(st); } ok(seen > 0 && good === seen, `a tie decided on penalties: the kicks are not shots and nobody is credited with them (${good} of ${seen})`); }
  // the same seed, the same records
  { const run = () => { const X = fresh('./engine.js'), st = X.newGame({ seed: 77, userClub: 20 }); const out = []; for (let w = 0; w < 30; w++){ out.push(JSON.stringify(X.advanceWeek(st).map(m => m.stats))); unsack(st); } return out.join('|') + JSON.stringify(st.reports) + JSON.stringify(Object.values(st.players).map(p => p.perf)); }; ok(run() === run(), 'the same seed gives the same statistics, ratings and records'); }
  console.log(`nothing impossible in ${matches} matches; every record written once and read back unchanged; every player's season the sum of his matches`);
}

// ---- 8. the rating rule ----
{
  const E = fresh('./engine.js'), R = E.CFG.RECORDS.RATING; let id = 1;
  const man = (pos, skill = 60) => ({ id: id++, pos, skill, name: 'p' + id });
  const eleven = () => [['GK', 1], ['DEF', 4], ['MID', 4], ['FWD', 2]].flatMap(([slot, n]) => Array.from({ length: n }, () => ({ p: man(slot), slot })));
  const match = (o = {}) => { const xiH = eleven(), xiA = eleven(); const m = Object.assign({ xiH, xiA, gH: 0, gA: 0, xgH: 1.4, xgA: 1.1, scorers: [], cards: [] }, o.m || {}); const pre = { muH: 1.4, muA: 1.1, c: {}, e: {} }; for (const x of [...xiH, ...xiA]){ pre.c[x.p.id] = 0.95; pre.e[x.p.id] = 57; } Object.assign(pre, o.pre || {}); return { m, pre }; };
  const rate = (m, pre, as = []) => E.rateMatch(m, pre, as);
  // a level day: nothing happened but a goalless draw that went as expected
  { const { m, pre } = match({ m: { gH: 1, gA: 1, xgH: 1.4, xgA: 1.1 } }); m.scorers = [{ side: 'H', p: m.xiH[9].p, min: 10 }, { side: 'A', p: m.xiA[9].p, min: 20 }]; const out = rate(m, pre, [0, 0]);
    const quiet = m.xiH[5].p.id, scorer = m.xiH[9].p.id, mate = m.xiH[10].p.id;
    ok(Math.abs(out.exact[scorer] - out.exact[mate] - R.GOAL[0]) < 1e-9, `a goal is worth ${R.GOAL[0]} over the same day without one`);
    const out2 = rate(m, pre, [quiet, 0]); ok(Math.abs(out2.exact[quiet] - out.exact[quiet] - R.ASSIST[0]) < 1e-9 && out2.exact[scorer] === out.exact[scorer], `making a goal is worth ${R.ASSIST[0]}, and takes nothing from the scorer`);
    m.cards = [{ side: 'H', p: m.xiH[6].p, min: 30, type: 'Y' }]; const out3 = rate(m, pre, [0, 0]); ok(Math.abs(out.exact[m.xiH[6].p.id] - out3.exact[m.xiH[6].p.id] - R.YELLOW) < 1e-9, `a booking costs ${R.YELLOW}`);
    m.cards = [{ side: 'H', p: m.xiH[6].p, min: 30, type: 'R' }]; const out4 = rate(m, pre, [0, 0]); ok(Math.abs(out.exact[m.xiH[6].p.id] - out4.exact[m.xiH[6].p.id] - R.RED) < 1e-9, `a dismissal costs ${R.RED}`); m.cards = [];
    // skill is not in it: every player twice as good, the same day, the same ratings
    const m2 = JSON.parse(JSON.stringify(m)); for (const x of [...m2.xiH, ...m2.xiA]) x.p.skill *= 1.5; m2.scorers = [{ side: 'H', p: m2.xiH[9].p, min: 10 }, { side: 'A', p: m2.xiA[9].p, min: 20 }]; const pre2 = JSON.parse(JSON.stringify(pre)); for (const k in pre2.e) pre2.e[k] *= 1.5;
    ok(JSON.stringify(rate(m2, pre2, [0, 0])) === JSON.stringify(out), 'skill is not in it: the same day from players half as good again gives the same ratings');
    ok(JSON.stringify(rate(m, pre, [0, 0])) === JSON.stringify(out) && JSON.stringify(rate(m, pre, [0, 0]).exact) === JSON.stringify(out.exact), 'no luck in it: the same match rates the same every time'); }
  // goals: the second and later are worth less, and there is a most
  { const { m, pre } = match({ m: { gH: 5, gA: 0, xgH: 1.4, xgA: 1.1 } }); const f = m.xiH[9].p; const at = n => { m.scorers = Array.from({ length: n }, (x, i) => ({ side: 'H', p: f, min: 10 + i })).concat(Array.from({ length: 5 - n }, (x, i) => ({ side: 'H', p: m.xiH[8].p, min: 50 + i }))); return rate(m, pre, [0, 0, 0, 0, 0]).exact[f.id]; };
    const v = [0, 1, 2, 3, 4, 5].map(at); ok(Math.abs(v[2] - v[1] - R.GOAL[1]) < 1e-9 && Math.abs(v[3] - v[2] - R.GOAL[1]) < 1e-9 && Math.abs(v[5] - v[0] - R.GOAL_MAX) < 1e-9, `a second and a third goal are worth ${R.GOAL[1]} each, and goals are worth at most ${R.GOAL_MAX}`); }
  // a clean sheet, by line
  { const a = match({ m: { gH: 0, gA: 0, xgH: 1.4, xgA: 1.1 } }), b = match({ m: { gH: 0, gA: 0, xgH: 1.4, xgA: 1.1 } }); id -= 22; const c = match({ m: { gH: 0, gA: 1, xgH: 1.4, xgA: 2.1 } }); c.m.scorers = [{ side: 'A', p: c.m.xiA[9].p, min: 5 }];
    const o0 = rate(a.m, a.pre), by = s => o0.exact[a.m.xiH.find(x => x.slot === s).p.id]; const L = R.LINE, base = s => R.BASE + L[s].base, hold = -R.HOLD*Math.log(1.1/1.1), keep = s => L[s].keep*(1.1 - 0), res = R.RESULT*(1 - E.expectedPoints(1.4, 1.1));
    ok(['GK', 'DEF', 'MID', 'FWD'].every(s => Math.abs(by(s) - (base(s) + keep(s) + res + (R.CLEAN[s] || 0))) < 1e-9), 'a goalless draw that went as expected: each line is its start, the goals kept out against the chances faced, the result against what was expected, and its share of the clean sheet'); }
  // the team's day: chances made and chances held against what was expected, each line by its share
  { const up = match({ m: { gH: 1, gA: 1, xgH: 1.4*Math.exp(0.2), xgA: 1.1 } }), level = match({ m: { gH: 1, gA: 1, xgH: 1.4, xgA: 1.1 } }); for (const k of [up, level]) k.m.scorers = [{ side: 'H', p: k.m.xiH[5].p, min: 9 }, { side: 'A', p: k.m.xiA[5].p, min: 19 }];
    const a = rate(up.m, up.pre, [0, 0]), b = rate(level.m, level.pre, [0, 0]); const gain = s => a.exact[up.m.xiH.find((x, i) => x.slot === s && i !== 5).p.id] - b.exact[level.m.xiH.find((x, i) => x.slot === s && i !== 5).p.id];
    ok(['GK', 'DEF', 'MID', 'FWD'].every(s => Math.abs(gain(s) - R.LINE[s].make*R.MAKE*0.2) < 1e-9) && gain('FWD') > gain('MID') && gain('MID') > gain('DEF') && gain('GK') === 0, 'a day on which the side made more chances than its play was worth lifts the forwards most, the midfield next, the defenders a little and the goalkeeper not at all');
    const lossA = s => a.exact[up.m.xiA.find((x, i) => x.slot === s && i !== 5).p.id] - b.exact[level.m.xiA.find((x, i) => x.slot === s && i !== 5).p.id];
    ok(lossA('DEF') < lossA('MID') && lossA('MID') < lossA('FWD') && lossA('FWD') < 0, 'and counts against the other side\'s defenders most'); }
  // the goalkeeper's day: goals let in against the chances faced
  { const good = match({ m: { gH: 1, gA: 0, xgH: 1.4, xgA: 2.6 }, pre: { muH: 1.4, muA: 2.6 } }), poor = match({ m: { gH: 1, gA: 4, xgH: 1.4, xgA: 2.6 }, pre: { muH: 1.4, muA: 2.6 } }); const g1 = rate(good.m, good.pre, [0]).exact[good.m.xiH[0].p.id]; poor.m.scorers = []; const g2 = rate(poor.m, poor.pre, []).exact[poor.m.xiH[0].p.id];
    ok(g1 > 7.2 && g2 < 5.6 && g1 - g2 > 1.5, `a goalkeeper who faced chances worth 2.6 goals: ${g1.toFixed(1)} for letting in none, ${g2.toFixed(1)} for letting in four`); }
  // the result against what was expected: an upset is worth more than a win that was expected
  { const upset = match({ m: { gH: 1, gA: 0, xgH: 0.6, xgA: 2.2 }, pre: { muH: 0.6, muA: 2.2 } }), due = match({ m: { gH: 1, gA: 0, xgH: 2.2, xgA: 0.6 }, pre: { muH: 2.2, muA: 0.6 } }); const u = rate(upset.m, upset.pre, [0]).exact[upset.m.xiH[5].p.id], d = rate(due.m, due.pre, [0]).exact[due.m.xiH[5].p.id];
    ok(Math.abs((u - d) - R.RESULT*(E.expectedPoints(2.2, 0.6) - E.expectedPoints(0.6, 2.2))) < 1e-9 && u > d, `the same win is worth ${(u - d).toFixed(2)} more to a side that was expected to lose than to one expected to win; no more than ${(3*R.RESULT).toFixed(2)} ever comes from the result itself`);
    ok(Math.abs(E.expectedPoints(1.3, 1.3) - (3*0.362 + 0.276)) < 0.02 && E.expectedPoints(3, 0.3) > 2.6 && E.expectedPoints(0.3, 3) < 0.25, 'the points expected of a side are worked out from what the two sides\' play was worth'); }
  // condition: a tired, unhappy or misplaced player beside fit team-mates, within its limit
  { const k = match({ m: { gH: 0, gA: 0 } }); const tired = k.m.xiH[6].p.id, mate = k.m.xiH[7].p.id; k.pre.c[tired] = 0.89; const o = rate(k.m, k.pre); ok(o.exact[tired] < o.exact[mate] && Math.abs((o.exact[mate] - o.exact[tired]) - R.CONDITION*0.06) < 1e-9, `a player at 89% of himself beside team-mates at 95% rates ${(o.exact[mate] - o.exact[tired]).toFixed(2)} lower`);
    k.pre.c[tired] = 0.5; const o2 = rate(k.m, k.pre); ok(o2.exact[mate] - o2.exact[tired] <= 2*R.CONDITION_CLIP + 1e-9 && o2.exact[mate] - o2.exact[tired] > R.CONDITION_CLIP, `and condition never moves a rating by more than ${R.CONDITION_CLIP}`); }
  // never outside 1 to 10, and kept in tenths
  { const k = match({ m: { gH: 9, gA: 0, xgH: 9, xgA: 0.2 } }); const f = k.m.xiH[9].p; k.m.scorers = Array.from({ length: 9 }, (x, i) => ({ side: 'H', p: f, min: 5 + i })); const o = rate(k.m, k.pre, Array(9).fill(k.m.xiH[5].p.id)); const bad = match({ m: { gH: 0, gA: 9, xgH: 0.1, xgA: 3 } }); bad.m.cards = [{ side: 'H', p: bad.m.xiH[0].p, min: 3, type: 'R' }, { side: 'H', p: bad.m.xiH[0].p, min: 2, type: 'Y' }]; const o2 = rate(bad.m, bad.pre, []);
    ok(Object.values(o).every(v => v >= 10 && v <= 100 && v === Math.round(v)) && Object.values(o2).every(v => v >= 10 && v <= 100 && v === Math.round(v)) && o[f.id] <= 100 && o2[bad.m.xiH[0].p.id] >= 10, `the best and the worst days that can be made stay inside 1 to 10 (${o[f.id]/10} and ${o2[bad.m.xiH[0].p.id]/10})`); }
  console.log('the rating rule: a goal, an assist, a booking, a dismissal, a clean sheet, the team\'s day, the goalkeeper\'s day, an upset and condition each move it as written; skill and luck are not in it');
}

// ---- 9. seasons ----
{
  const E = fresh('./engine.js'), st = E.newGame({ seed: 81, userClub: 20 }); const first = st.season; while (st.season === first){ E.advanceWeek(st); unsack(st); }
  const played = Object.values(st.players).filter(p => p.perf); ok(played.length > 800, `after a season ${played.length} players have a record`);
  ok(played.every(p => { const R = E.playerRecord(st, p); return R.now === null && R.last && R.last.season === first && R.last.matches === p.perf[1]; }), 'at the start of the next season every one of them reads as last season\'s line and nothing yet for this one');
  ok(E.matchReport(st, 1) === null && E.matchReport(st, 5) === null && Object.keys(st.userResults).length === 0, 'and last season\'s match reports are not offered for this season\'s weeks');
  const idle = played.find(p => p.club === 20), last1 = JSON.stringify(E.playerRecord(st, idle).last); for (let w = 0; w < 6; w++){ idle.ban = 9; E.advanceWeek(st); unsack(st); }
  ok(st.reports[0].s === st.season && Object.keys(st.reports[0].l).length > 0 && Object.keys(st.reports[0].l).every(w => +w >= 1 && +w <= st.week), 'the manager\'s reports are begun again with the new season');
  const R1 = E.playerRecord(st, idle); ok(R1.now === null && JSON.stringify(R1.last) === last1, 'a player who has not played this season still shows last season\'s line');
  const busy = Object.values(st.players).find(p => p.perf && p.perf[0] === st.season && p.perf[11]); const R2 = E.playerRecord(st, busy); ok(R2.now && R2.now.season === st.season && R2.last && R2.last.season === first && R2.now.matches <= 6 + 4, 'a player who has played shows this season and last season\'s line beside it');
  while (st.season === first + 1){ idle.ban = 9; E.advanceWeek(st); unsack(st); } if (st.players[idle.id]){ const R3 = E.playerRecord(st, idle); ok(R3.now === null && R3.last === null, 'a record two seasons old is no longer shown'); }
  ok(Object.values(st.players).every(p => !p.perf || (p.perf.length <= 12 && p.perf[10].length <= E.CFG.RECORDS.FORM && (!p.perf[11] || p.perf[11].length === 4))), 'a record never holds more than this season, the last five ratings and one line for last season');
  console.log('seasons: this season\'s record, one line for last season, nothing older; the manager\'s reports begin again each season');
}

// ---- 10. older saved games ----
{
  const E = fresh('./engine.js'); ok(E.SAVE_VERSION === 4, 'saved games stay in format 4');
  for (const [name, Old] of [['the training milestone', EB], ['1.8.0', E180], ['1.7.1', E171]]){
    const old = Old.newGame({ seed: 61, userClub: 20 }); for (let w = 0; w < 14; w++){ Old.advanceWeek(old); unsack(old); } const text = JSON.stringify(Object.assign({}, old, { lastResults: null, lastWeek: null }));
    const st = E.restore(JSON.parse(text)); const apps = {}; for (const p of Object.values(st.players)) apps[p.id] = p.apps;
    ok(!st.reports && Object.values(st.players).every(p => !p.perf), `a save from ${name} opens with nothing added: no ratings, shots or assists are made up for the ${Object.keys(old.userResults).length} matches already played`);
    ok(Object.keys(old.userResults).every(w => E.matchReport(st, +w) === null) && Object.values(st.players).every(p => { const R = E.playerRecord(st, p); return R.now === null && R.last === null; }), 'its earlier matches have no report and its players no record');
    const wk0 = st.week; let mine = 0; for (let w = 0; w < 5; w++){ const rs = E.advanceWeek(st); unsack(st); if (rs.some(m => !m.euro && (m.home.id === 20 || m.away.id === 20))) mine++; }
    const withRec = Object.values(st.players).filter(p => p.perf); ok(withRec.length > 500 && withRec.every(p => p.perf[1] === p.apps - apps[p.id] && p.perf[1] <= 8), 'played on, the records begin with the next match and count only the matches played since');
    ok(Object.keys(st.reports[0].l).length === mine && Object.keys(st.reports[0].l).every(w => +w > wk0), `and only those matches have reports (${mine})`);
    // and back again
    const back = Old.restore(JSON.parse(JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null })))); let played = 0; for (let w = 0; w < 8; w++){ played += Old.advanceWeek(back).length; unsack(back); }
    ok(played > 0 && back.week === st.week + 8, `a save with records opens in the ${name} engine and plays on`);
    const again = E.restore(JSON.parse(JSON.stringify(Object.assign({}, back, { lastResults: null, lastWeek: null })))); const before = JSON.stringify(Object.values(again.players).map(p => p.perf)); E.advanceWeek(again); unsack(again);
    ok(again.week === st.week + 9 && Object.values(again.players).some(p => p.perf && p.perf[1] > 0) && before.length > 1000, 'and comes back and plays on here, its records carried through untouched and added to from the next match'); }
  // a save and a load part of the way through change nothing
  { const a = E.newGame({ seed: 62, userClub: 20 }); for (let w = 0; w < 9; w++){ E.advanceWeek(a); unsack(a); } const copy = JSON.stringify(Object.assign({}, a, { lastResults: null, lastWeek: null })); const b = E.restore(JSON.parse(copy));
    E.restore(a); E.seedRng(808); for (let w = 0; w < 6; w++){ E.advanceWeek(a); unsack(a); } const one = JSON.stringify(Object.assign({}, a, { lastResults: null, lastWeek: null }));
    E.restore(b); E.seedRng(808); for (let w = 0; w < 6; w++){ E.advanceWeek(b); unsack(b); } const two = JSON.stringify(Object.assign({}, b, { lastResults: null, lastWeek: null }));
    ok(one === two, 'a game saved and loaded part of the way through carries its records with it and goes on exactly as it would have'); }
  console.log('older saved games: nothing invented for matches already played; records begin with the next match; format 4 both ways with the training milestone, 1.8.0 and 1.7.1');
}

// ---- 11. hot-seat ----
{
  const E = fresh('./engine.js'), st = E.newGame({ seed: 5, managers: ['Ann', 'Bob', 'Cy', 'Di'] }); const clubs = st.managers.map(m => m.userClub); let own = 0, seen = 0;
  for (let w = 0; w < 30; w++){ const wk = st.week, rs = E.advanceWeek(st); unsack(st);
    st.managers.forEach((mg, i) => E.withManager(st, i, s2 => { const mine = rs.find(m => !m.euro && (m.home.id === s2.userClub || m.away.id === s2.userClub)), rep = E.matchReport(s2, wk); if (mine){ seen++; if (rep && E.statRows(rep).some(r => (s2.players[r.id] || {}).club === s2.userClub || true) && JSON.stringify(rep.sh) === JSON.stringify(mine.stats.sh) && rep.motm === mine.stats.motm) own++; } else if (rep) seen += 1000; })); }
  ok(seen > 80 && own === seen, `four managers at one machine: each reads the report of his own club's match (${own} of ${seen})`);
  ok(Object.keys(st.reports).length === 4 && [0, 1, 2, 3].every(i => st.reports[i].s === st.season), 'each manager\'s reports are kept under his own number, once');
  const a = JSON.stringify(st.reports[0]), b = JSON.stringify(st.reports[1]); ok(a !== b, 'and they are not each other\'s');
  ok(!st.managers.some(m => m.reports || m.stats) && !Object.values(st.userResults).some(r => r.stats), 'nothing is added to a manager\'s own fields or to his list of results');
  const text = JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null })); const back = E.restore(JSON.parse(text)); ok(JSON.stringify(back.reports) === JSON.stringify(st.reports) && [0, 1, 2, 3].every(i => E.withManager(back, i, s2 => Object.keys(s2.userResults).filter(w => !s2.userResults[w].cup || true).every(w => E.matchReport(s2, +w)))), 'saved and loaded, every manager still has a report for every match in his list');
  console.log('hot-seat: each manager\'s reports his own, kept once, and they survive a save');
}

// ---- 12. what it costs ----
{
  const E = fresh('./engine.js'); const time = X => { const st = X.newGame({ seed: 9, userClub: 20 }); for (let w = 0; w < 5; w++) X.advanceWeek(st); const t = process.hrtime.bigint(); for (let w = 0; w < 35; w++){ X.advanceWeek(st); unsack(st); } return Number(process.hrtime.bigint() - t)/35e6; };
  const tb = Math.min(time(EB), time(EB)), ta = Math.min(time(E), time(E)); ok(ta - tb < 12, `a week takes ${ta.toFixed(1)} ms with the record and ${tb.toFixed(1)} ms without, on this machine`);
  const pack = s => zlib.gzipSync(Buffer.from(s)).length, text = st => JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null }));
  const a = E.newGame({ seed: 9, userClub: 20 }), b = EB.newGame({ seed: 9, userClub: 20 }); for (let w = 0; w < 44; w++){ E.advanceWeek(a); EB.advanceWeek(b); unsack(a); unsack(b); }
  const sa = pack(text(a)), sb = pack(text(b)); ok(sa - sb < 40000 && (sa - sb)/sb < 0.40, `late in a first season a saved game is ${Math.round(sa/1024)} K packed with the record and ${Math.round(sb/1024)} K without: ${Math.round((sa - sb)/1024)} K more (${(100*(sa - sb)/sb).toFixed(0)}%)`);
  const one = JSON.stringify(Object.values(a.reports[0].l)[0], (k, v) => (k === 'os' || k === 'dr')? undefined : v).length, oneOs = JSON.stringify(Object.values(a.reports[0].l)[0].os || []).length + JSON.stringify(Object.values(a.reports[0].l)[0].dr || []).length, per = JSON.stringify(Object.values(a.players).find(p => p.perf && p.perf[1] > 20).perf).length; ok(one < 960 && oneOs < 240 && per < 90, `one stored match report is ${one} characters (and ${oneOs} more for Stage D's offsides and goals disallowed and D-b's appeals, consultations and confrontations: justified additions) and one player's record ${per}`);
  console.log(`cost: a week ${ta.toFixed(1)} ms against ${tb.toFixed(1)} ms; a saved game ${Math.round((sa - sb)/1024)} K larger packed`);
}

// ---- 13. the measuring bench ----
{
  const out = cp.execFileSync('node', [path.join(__dirname, 'tools', 'records-balance.js'), '--worlds', '4', '--seasons', '2'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = out.split('\n'), missed = lines.filter(l => /^\s+MISSED/.test(l)), held = lines.filter(l => /^\s+ok\s/.test(l));
  ok(missed.length === 0, 'the bench: every line inside its range' + (missed.length? ' (' + missed.map(l => l.trim().slice(0, 70)).join('; ') + ')' : ''));
  ok(held.length >= 45 && /every line inside its range/.test(out), `the bench held ${held.length} lines: nothing impossible, shots and assists against football benchmarks, the rating against its targets`);
  console.log(`the bench (4 worlds of 2 seasons): ${held.length} lines inside their ranges, ${missed.length} outside`);
}

console.log(`${checks} checks, ${fails} failures`);
console.log(fails? 'MATCH RECORDS TESTS FAILED' : 'MATCH RECORDS TESTS OK');
process.exit(fails? 1 : 0);
