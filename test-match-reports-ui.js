'use strict';
// Match reports, player form and season statistics on the screens (Milestone 3, stage 2).
//
// The screens only READ the record the engine wrote when each match was settled. This suite holds every figure a screen shows to that
// record, and the record to the match itself:
//   1. After a match: the result gains the shots, the player of the match and the way to the report; the report can be opened and left.
//   2. The report tells the truth: over a season of one club's matches (league, both cups, ties decided in extra time and on penalties)
//      the score, every goal and who made it, every card, possession, shots, shots on target, chances worth, what was expected, and
//      all twenty-two ratings, shots and marks are exactly what the engine recorded for that match. European matches the same.
//   3. Fixtures opens the report of every match played this season that has one, and of no other.
//   4. A player's page shows his season as the record holds it, beside the game's own count of appearances and goals; last season's
//      line the season after; nothing for a player with no record.
//   5. Season statistics sets the squad side by side, this season and last, in the order asked for.
//   6. One set of figures: a player's goals, assists, shots and average on his page and in Season statistics are the sum of what the
//      match reports of the season show for him, and his goals there are the goals the game counts.
//   7. An older saved game shows no ratings or statistics for the matches it had played; they begin with the next match, and the
//      screens say so.
//   8. Under the rules switches none of it is shown.
//   9. Hot-seat: each manager opens his own reports and only his own.
//  10. Reading changes nothing: opening every one of these screens leaves the game exactly as it was.
const { boot } = require('./harness.js');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const T = e => (e? e.textContent : '').replace(/\s+/g, ' ').trim();
const q = (H, s) => Array.from(H.d.querySelectorAll(s));
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };
const seeded = async (H, opts) => { const A = H.app(); const g = A.E.newGame(opts); g.managers.forEach((m, i) => { m.managerName = ['John', 'Ann', 'Bob', 'Cy'][i]; }); A.S.state = g; if (g.managers.length > 1) A.E.withManager(g, 0, () => {}); A.go('home'); await H.sleep(60); return g; };
const f1 = x => (Math.round(10*x)/10).toFixed(1), r1 = v => (v/10).toFixed(1);
// what the report screen says, read from the page
const readReport = H => { const main = H.d.querySelector('#main'); const score = T(main.querySelector('.rscore'));
  const evs = q(H, 'table.evs tr').map(tr => ({ min: parseInt(T(tr.children[0]), 10), text: T(tr.children[1]) }));
  const figs = {}; q(H, 'table.figs3 tr').slice(1).forEach(tr => { figs[T(tr.children[1])] = [T(tr.children[0]), T(tr.children[2])]; });
  const heads = q(H, 'table.figs3 tr')[0]? [T(q(H, 'table.figs3 tr')[0].children[0]), T(q(H, 'table.figs3 tr')[0].children[2])] : [];
  const tables = q(H, 'table.rtab').map(t => ({ club: T(t.parentNode.querySelector('h2')), rows: Array.from(t.querySelectorAll('tr')).slice(1).map(tr => ({ id: tr.dataset.id? +tr.dataset.id : null, slot: T(tr.children[0]), cell: T(tr.children[1]), potm: !!tr.querySelector('.pill.potm'), sh: +T(tr.children[2]), ot: +T(tr.children[3]), rating: T(tr.children[4]) })) }));
  return { title: T(main.querySelector('.rep .ttl')), score, potm: T(main.querySelector('.potmline')), evs, figs, heads, tables, text: T(main) }; };
// the same from the engine's own record of that match (m is the match as advanceWeek returned it)
const check = (H, E, st, m, seen, mine) => { const S = m.stats, R = E.statRows(S); let bad = [];
  const name = id => st.players[id]? st.players[id].name : null, want = `${m.home.name} ${m.gH} - ${m.gA} ${m.away.name}`;
  if (!seen.score.startsWith(want)) bad.push('score: ' + seen.score + ' / ' + want);
  if (m.extra === 'aet' && !/after extra time/.test(seen.score)) bad.push('extra time not said'); if (m.extra && m.extra !== 'aet' && !new RegExp((m.extra === 'pens-H'? m.home.short : m.away.short).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' won on penalties').test(seen.score)) bad.push('penalties not said'); if (!m.extra && /extra time|penalties/.test(seen.score)) bad.push('extra time said of a match without it');
  // goals and cards, in order of minute
  const goals = seen.evs.filter(e => /^Goal /.test(e.text)), cards = seen.evs.filter(e => /^(booked|sent off):/.test(e.text));
  if (goals.length !== m.scorers.length || cards.length !== m.cards.length || seen.evs.length !== m.scorers.length + m.cards.length) bad.push('events: ' + goals.length + ' goals ' + cards.length + ' cards');
  m.scorers.forEach((k, i) => { const made = S.as[i], side = k.side === 'H'? m.home.short : m.away.short; const line = goals.find(e => e.min === k.min && e.text.startsWith('Goal ' + name(k.p.id) + ' (' + side + ')') && !e.used);
    if (!line){ bad.push('goal not shown: ' + k.min + ' ' + name(k.p.id)); return; } line.used = true; const says = / made by (.+)$/.exec(line.text); if (made? !(says && says[1] === name(made)) : !!says) bad.push('assist: "' + line.text + '" record ' + (made? name(made) : 'none')); });
  m.cards.forEach(c => { const side = c.side === 'H'? m.home.short : m.away.short; const line = cards.find(e => e.min === c.min && e.text === (c.type === 'R'? 'sent off' : 'booked') + ': ' + name(c.p.id) + ' (' + side + ')' && !e.used); if (!line) bad.push('card not shown: ' + c.min + c.type + name(c.p.id)); else line.used = true; });
  if (seen.evs.some((e, i) => i && seen.evs[i - 1].min > e.min)) bad.push('events out of order');
  // figures, home side first
  const F = seen.figs; if (seen.heads[0] !== m.home.short || seen.heads[1] !== m.away.short) bad.push('figure heads');
  if (m.poss !== undefined){ const ph = Math.round(100*m.poss); if (!F.Possession || F.Possession[0] !== ph + '%' || F.Possession[1] !== (100 - ph) + '%') bad.push('possession'); } else if (F.Possession) bad.push('possession shown without one');
  if (!F.Shots || +F.Shots[0] !== S.sh[0] || +F.Shots[1] !== S.sh[1]) bad.push('shots'); if (!F['On target'] || +F['On target'][0] !== S.so[0] || +F['On target'][1] !== S.so[1]) bad.push('on target');
  if (!F['Chances worth'] || F['Chances worth'][0] !== f1(Math.round(100*m.xgH)/100) || F['Chances worth'][1] !== f1(Math.round(100*m.xgA)/100)) bad.push('chances worth ' + JSON.stringify(F['Chances worth']) + ' ' + m.xgH + ' ' + m.xgA);
  if (!F.Expected || F.Expected[0] !== f1(S.mu[0]) || F.Expected[1] !== f1(S.mu[1])) bad.push('expected');
  // the two elevens: the manager's own club first; every row as recorded
  if (seen.tables.length !== 2) bad.push('two tables'); else {
    const ownHome = m.home.id === mine; if (seen.tables[0].club !== (ownHome? m.home.name : m.away.name) || seen.tables[1].club !== (ownHome? m.away.name : m.home.name)) bad.push('own club first: ' + seen.tables[0].club);
    for (const [tb, side] of [[seen.tables[0], ownHome? 'H' : 'A'], [seen.tables[1], ownHome? 'A' : 'H']]){ const rec = R.filter(r => r.side === side); if (tb.rows.length !== rec.length){ bad.push('rows ' + tb.rows.length + '/' + rec.length); continue; }
      const order = { GK: 0, DEF: 1, MID: 2, FWD: 3 }; if (tb.rows.some((r, i) => i && order[tb.rows[i - 1].slot] > order[r.slot])) bad.push('not in line order');
      for (const r of rec){ const row = tb.rows.find(x => x.id === r.id) || tb.rows.find(x => x.cell.startsWith(name(r.id))); if (!row){ bad.push('player missing ' + name(r.id)); continue; }
        const g = m.scorers.filter(k => k.p.id === r.id).length, a = S.as.filter(x => x === r.id).length, cs = m.cards.filter(c => c.p.id === r.id);
        if (row.slot !== r.slot || row.sh !== r.shots || row.ot !== r.onTarget || row.rating !== r1(r.rating)) bad.push('row ' + name(r.id) + ' ' + JSON.stringify(row) + ' / ' + JSON.stringify(r));
        if (row.potm !== (S.motm === r.id)) bad.push('player of the match mark on ' + name(r.id));
        const tag = t => new RegExp('(^|, |\\b)' + t + '(,|$)').test(row.cell.slice(name(r.id).length).replace('player of the match', '').trim());
        if ((g === 1) !== tag('goal') || (g > 1) !== tag(g + ' goals') || (a === 1) !== tag('assist') || (a > 1) !== tag(a + ' assists')) bad.push('goal and assist marks on ' + name(r.id) + ': "' + row.cell + '" g' + g + ' a' + a);
        if (cs.some(c => c.type === 'R') !== tag('sent off') || (cs.length > 0 && !cs.some(c => c.type === 'R')) !== tag('booked')) bad.push('card mark on ' + name(r.id) + ': ' + row.cell); } } }
  const best = R.find(r => r.id === S.motm); if (!best || !seen.potm.startsWith('Player of the match: ' + name(best.id)) || !seen.potm.endsWith(r1(best.rating))) bad.push('player of the match line: ' + seen.potm);
  return bad; };
const openReport = async (H, w, euro) => { const A = H.app(); A.go('home'); await H.sleep(10); await H.click('[data-a="fixtures"]', 20); const row = H.d.querySelector(`tr[data-a="report"][data-w="${w}"]${euro? '[data-e="1"]' : ':not([data-e])'}`); if (!row) return null; row.click(); await H.sleep(25); return readReport(H); };
const toWeekdone = async H => { await H.preseason(); await H.click('[data-a="play"]', 150); await H.throughMatchday(); await H.sleep(30); };

(async () => {
  // ---- 1. after a match ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; await seeded(H, { seed: 19911129, userClub: 20 }); const st = S.state, u = st.clubs[20];
    await toWeekdone(H); ok(S.screen === 'weekdone' && S.results && S.results.userMatch && S.results.userMatch.stats, 'a week is played and the result is on screen');
    const m = S.results.userMatch, R = E.statRows(m.stats), best = R.find(r => r.id === m.stats.motm), text = H.text();
    ok(text.includes(`Shots: ${m.home.short} ${m.stats.sh[0]} (${m.stats.so[0]} on target), ${m.away.short} ${m.stats.sh[1]} (${m.stats.so[1]}).`), 'under the result: both sides\' shots and shots on target, as recorded');
    ok(text.includes(`Player of the match: ${st.players[best.id].name} (${(best.side === 'H'? m.home : m.away).short}), ${r1(best.rating)}.`), 'and the player of the match with his rating');
    ok(/Estimates from the match simulation, not counted from individual passes and shots\./.test(text), 'the note that these are estimates from the simulation is still there');
    ok(q(H, '[data-a="report"]').length === 1 && T(H.d.querySelector('[data-a="report"]')) === 'Match report', 'one button: Match report');
    await H.click('[data-a="report"]', 40); ok(S.screen === 'report', 'it opens the report');
    const bad = check(H, E, st, m, readReport(H), 20); ok(bad.length === 0, 'the report of the match just played is exactly the engine\'s record of it' + (bad.length? ': ' + bad.slice(0, 3).join(' | ') : ''));
    ok(/Shots and assists are statistics generated from the match simulation's chances and goals\. They are not a count of individual shots and passes, and the match pictures, which are illustrations, need not show them\./.test(H.text()), 'the report says in words that shots and assists are generated statistics and that the pictures are illustrations');
    ok(/A player's skill is not in them\./.test(H.text()), 'and that a rating is not the player\'s skill');
    const someone = q(H, 'tr[data-a="player"]')[3]; const pid = +someone.dataset.id; someone.click(); await H.sleep(30); ok(S.screen === 'player' && S.pid === pid, 'a player in the report opens his page');
    await H.click('[data-a="back"]', 30); ok(S.screen === 'report', 'Back returns to the report'); await H.click('[data-a="repback"]', 30); ok(S.screen === 'weekdone' && /Match report/.test(H.text()), 'and Back again returns to the result');
    await H.click('[data-a="continue-week"]', 60); await H.settle(); A.go('home'); await H.sleep(20); await H.click('[data-a="fixtures"]', 30); await H.click(`tr[data-a="report"][data-w="${m.stats && S.state.week - 1}"]`, 30); ok(S.screen === 'report', 'the same report opens from Fixtures afterwards');
    await H.click('[data-a="repback"]', 30); ok(S.screen === 'fixtures', 'and Back returns to Fixtures');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 2 and 3. a season of reports, each against the engine's record; fixtures ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 4711, userClub: 20 });
    const kept = {}, season = st.season; let bad = [], n = 0, aet = 0, pens = 0, cup = 0, noAssist = 0, withAssist = 0, reds = 0, marks = 0;
    while (st.season === season && st.week <= 41){ const w = st.week; const rs = E.advanceWeek(st); unsack(st); if (st.season !== season) break; const m = rs.find(x => !x.euro && (x.home.id === 20 || x.away.id === 20)); if (m) kept[w] = m; }
    for (const w of Object.keys(kept).map(Number)){ const m = kept[w]; const seen = await openReport(H, w, false); if (!seen){ bad.push('no report row for week ' + w); continue; } n++; const b = check(H, E, st, m, seen, st.userResults[w].club); if (b.length) bad.push('week ' + w + ': ' + b.slice(0, 2).join(' | '));
      if (m.extra === 'aet') aet++; if (m.extra && m.extra !== 'aet') pens++; if (m.cupKey) cup++; noAssist += m.stats.as.filter(a => !a).length; withAssist += m.stats.as.filter(a => a).length; reds += m.cards.filter(c => c.type === 'R').length;
      const comp = m.cupKey? E.CFG.CUPS[m.cupKey].name : 'League'; if (!seen.title.startsWith(comp) || !seen.title.endsWith('week ' + w)) bad.push('title week ' + w + ': ' + seen.title); marks += seen.tables.reduce((a, t) => a + t.rows.filter(r => r.potm).length, 0); }
    ok(n >= 30 && bad.length === 0, `${n} match reports of one season, each exactly the engine's record of that match: score, goals and who made them, cards, possession, shots, shots on target, chances worth, expected, and all twenty-two rows` + (bad.length? ' | ' + bad.slice(0, 3).join(' || ') : ''));
    ok(cup >= 2 && withAssist > 40 && noAssist > 10 && reds >= 1, `among them ${cup} cup ties; ${withAssist} goals with the maker named and ${noAssist} with none; ${reds} dismissal${reds === 1? '' : 's'}`);
    ok(marks === n, `exactly one player of the match is marked in each (${marks})`);
    A.go('home'); await H.sleep(10); await H.click('[data-a="fixtures"]', 30); const taps = q(H, 'tr.tap[data-a="report"]');
    ok(taps.length === Object.keys(st.reports[0].l).length + Object.keys(st.reports[0].e).length && taps.length === n, `Fixtures opens a report for each of the ${n} matches played, and for no other row (${taps.length} of ${q(H, 'table.tight tr').length - 1} rows)`);
    ok(/Tap a match you have played for its report\./.test(H.text()) && taps.every(t => t.tabIndex === 0), 'it says so, and each is reachable from the keyboard');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')');
    // ties decided in extra time and on penalties, from other worlds until both have been seen
    let seenAet = aet, seenPens = pens, tried = 0, bad2 = [];
    for (let seed = 4712; seed < 4760 && (seenAet < 2 || seenPens < 1); seed++){ const g = await seeded(H, { seed, userClub: 20 + (seed % 60) }); const club = g.userClub; let found = [];
      for (let w = 0; w < 30; w++){ const wk = g.week, rs = E.advanceWeek(g); unsack(g); const m = rs.find(x => !x.euro && x.extra && (x.home.id === club || x.away.id === club)); if (m) found.push([wk, m]); if (g.userClub !== club) break; }
      for (const [wk, m] of found){ const seen = await openReport(H, wk, false); tried++; if (!seen){ bad2.push('no row'); continue; } const b = check(H, E, g, m, seen, club); if (b.length) bad2.push(b[0]); if (m.extra === 'aet') seenAet++; else seenPens++; if (m.extra === 'aet' && !/ninety minutes/.test(seen.text)) bad2.push('the ninety-minute note'); } }
    ok(seenAet >= 2 && seenPens >= 1 && bad2.length === 0, `ties decided in extra time (${seenAet}) and on penalties (${seenPens}) are reported as such, extra-time goals and their makers included` + (bad2.length? ' | ' + bad2.slice(0, 3).join(' || ') : '')); }

  // ---- 2 again: European matches ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; let done = 0, bad = [], legs = 0;
    for (let seed = 610; seed < 640 && done < 4; seed++){ const probe = E.newGame({ seed, userClub: 1 }); const inEu = probe.clubs.filter(c => c.div === 1 && c.euro && c.euro.comp); if (!inEu.length) continue; const club = inEu[0].id; const g = await seeded(H, { seed, userClub: club });
      for (let w = 0; w < 30; w++){ const wk = g.week, rs = E.advanceWeek(g); unsack(g); if (g.userClub !== club) break; const m = rs.find(x => x.euro && (x.home.id === club || x.away.id === club)); if (!m) continue;
        const seen = await openReport(H, wk, true); if (!seen){ bad.push('no European row week ' + wk); continue; } done++; const b = check(H, E, g, m, seen, club); if (b.length) bad.push(b.slice(0, 2).join(' | ')); if (m.euro.leg) legs++;
        if (!/Cup/.test(seen.title) || !seen.title.endsWith('week ' + wk)) bad.push('title: ' + seen.title); if (m.poss !== undefined && !seen.figs.Possession) bad.push('no possession'); } }
    ok(done >= 4 && bad.length === 0, `${done} European match reports, each exactly the engine's record, with possession and chances worth (which a European match keeps nowhere else)` + (bad.length? ' | ' + bad.slice(0, 3).join(' || ') : ''));
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 4, 5, 6. the player's page, season statistics, and one set of figures ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 880, userClub: 20 }); const u = st.clubs[20], season = st.season;
    const sums = {}; const add = (id, k, v) => { (sums[id] = sums[id] || { n: 0, g: 0, a: 0, sh: 0, so: 0, t: 0, list: [] })[k] += v; };
    const startSquad = new Set(u.players); let et = 0;
    for (let w = 0; w < 30; w++){ const rs = E.advanceWeek(st); unsack(st); for (const m of rs.filter(x => x.home.id === 20 || x.away.id === 20)){ if (m.extra === 'aet') et += m.scorers.filter(k => k.et).length; } }
    // what the season's reports show for each player, added up from the stored reports themselves (league, cups and Europe)
    const reps = Object.values(st.reports[0].l).concat(Object.values(st.reports[0].e));
    for (const R of reps) for (const r of E.statRows(R)){ add(r.id, 'n', 1); add(r.id, 'sh', r.shots); add(r.id, 'so', r.onTarget); add(r.id, 't', r.rating); sums[r.id].list.push(r.rating); add(r.id, 'g', R.sc.filter(k => k[1] === r.id).length); add(r.id, 'a', R.as.filter(x => x === r.id).length); }
    const kvs = () => { const o = {}; q(H, '#main .kv').forEach(k => { o[T(k.children[0])] = T(k.children[1]); }); return o; };
    let pageBad = [], pages = 0, sumBad = [], sumChecked = 0;
    for (const p of E.squadOf(st, u)){ S.pid = p.id; S.from = 'squad'; A.go('player'); await H.sleep(8); const K = kvs(), R = E.playerRecord(st, p).now; pages++;
      if (!R){ if (K['This season'] !== `${p.apps} apps, ${p.goals} goals` || K['Average rating'] || Object.keys(K).some(k => /^Last /.test(k))) pageBad.push(p.name + ' (no record): ' + K['This season']); continue; }
      const formKey = Object.keys(K).find(k => /^Last (match|\d)$/.test(k));
      if (K['This season'] !== `${p.apps} apps, ${p.goals} goals, ${R.assists} assist${R.assists === 1? '' : 's'}`) pageBad.push(p.name + ' season: ' + K['This season']);
      if (K['Average rating'] !== `${R.average.toFixed(1)} from ${R.matches} match${R.matches === 1? '' : 'es'}, best ${R.best.toFixed(1)}`) pageBad.push(p.name + ' average: ' + K['Average rating']);
      if (!formKey || K[formKey].replace(/\s+/g, '') !== R.form.map(v => v.toFixed(1)).join('') || formKey !== (R.form.length === 1? 'Last match' : 'Last ' + R.form.length)) pageBad.push(p.name + ' form: ' + formKey + ' ' + K[formKey]);
      if (K.Shots !== `${R.shots}, ${R.onTarget} on target`) pageBad.push(p.name + ' shots'); if ((R.awards > 0) !== !!K['Player of the match'] || (R.awards && K['Player of the match'] !== `${R.awards} time${R.awards === 1? '' : 's'}`)) pageBad.push(p.name + ' awards');
      if ((p.pos === 'GK' || p.pos === 'DEF') !== (K['Clean sheets'] !== undefined) || (K['Clean sheets'] !== undefined && +K['Clean sheets'] !== R.cleanSheets)) pageBad.push(p.name + ' clean sheets');
      // one set of figures: a player who has been at the club all season is the sum of the season's match reports
      if (startSquad.has(p.id)){ const s = sums[p.id] || { n: 0, g: 0, a: 0, sh: 0, so: 0, t: 0, list: [] }; sumChecked++;
        if (s.n !== R.matches || s.n !== p.apps || s.g !== R.goals || s.g !== p.goals || s.a !== R.assists || s.sh !== R.shots || s.so !== R.onTarget || Math.round(s.t/s.n)/10 !== R.average || JSON.stringify(s.list.slice(-5).map(v => v/10)) !== JSON.stringify(R.form)) sumBad.push(p.name + ' ' + JSON.stringify(s) + ' / ' + JSON.stringify(R) + ' apps ' + p.apps + ' goals ' + p.goals);
        if (/recorded for/.test(H.text())) pageBad.push(p.name + ' has a coverage note he should not have'); } }
    ok(pages >= 16 && pageBad.length === 0, `${pages} player pages: appearances and goals as the game counts them, and assists, average rating, matches, best, last five, shots, awards and clean sheets exactly as the record holds them` + (pageBad.length? ' | ' + pageBad.slice(0, 3).join(' || ') : ''));
    ok(sumChecked >= 12 && sumBad.length === 0, `one set of figures: for ${sumChecked} players at the club all season, the page's matches, goals, assists, shots, shots on target, average and last five are the sum of what the season's ${reps.length} match reports show for him, and his goals there are the goals the game counts (${et} of the club's matches' goals came in extra time)` + (sumBad.length? ' | ' + sumBad.slice(0, 2).join(' || ') : ''));
    // a player at another club, and one abroad
    const other = Object.values(st.players).find(p => p.club !== 20 && st.clubs[p.club] && st.clubs[p.club].div === 3 && E.playerRecord(st, p).now && E.playerRecord(st, p).now.matches > 10); S.pid = other.id; A.go('player'); await H.sleep(10); const Ko = kvs(), Ro = E.playerRecord(st, other).now;
    ok(Ko['Average rating'] === `${Ro.average.toFixed(1)} from ${Ro.matches} matches, best ${Ro.best.toFixed(1)}` && Ko['This season'].endsWith(`${Ro.assists} assist${Ro.assists === 1? '' : 's'}`), 'a player at another club, in another division, shows his season the same way (a transfer target can be judged by it)');
    const abroad = Object.values(st.players).find(p => st.clubs[p.club] && st.clubs[p.club].div === 0); if (abroad){ S.pid = abroad.id; A.go('player'); await H.sleep(10); ok(!kvs()['Average rating'], 'a player at a club abroad has no record and shows none'); }
    // season statistics
    A.go('squad'); await H.sleep(20); ok(q(H, '[data-a="stats"]').length === 1 && T(H.d.querySelector('[data-a="stats"]')) === 'Season statistics', 'the Squad screen has one way in: Season statistics');
    await H.click('[data-a="stats"]', 30); const rowsOf = () => q(H, 'table.rtab tr').slice(1).map(tr => ({ id: +tr.dataset.id, pos: T(tr.children[0]), cell: T(tr.children[1]), ap: T(tr.children[2]), g: T(tr.children[3]), a: T(tr.children[4]), r: T(tr.children[5]), chips: Array.from(tr.querySelectorAll('.fchip')).map(T) }));
    let rows = rowsOf(), statBad = [];
    for (const row of rows){ const p = st.players[row.id], R = E.playerRecord(st, p).now; if (row.pos !== p.pos || !row.cell.startsWith(p.name) || +row.ap !== p.apps || +row.g !== p.goals) statBad.push(p.name + ' counts');
      if (R? (+row.a !== R.assists || row.r !== R.average.toFixed(1) || JSON.stringify(row.chips) !== JSON.stringify(R.form.map(v => v.toFixed(1)))) : (row.a !== '-' || row.r !== '-' || row.chips.length)) statBad.push(p.name + ' record ' + JSON.stringify(row)); }
    ok(rows.length === E.squadOf(st, u).length && statBad.length === 0, `Season statistics: every one of the ${rows.length} players, with appearances, goals, assists, average rating and last five as on his own page` + (statBad.length? ' | ' + statBad.slice(0, 2).join(' || ') : ''));
    const num = x => x === '-'? -1 : +x, sorted = (rs, k) => rs.every((r, i) => !i || num(rs[i - 1][k]) >= num(r[k]));
    ok(sorted(rows, 'r'), 'in order of average rating to begin with');
    await H.click('[data-a="statssort"][data-s="goals"]', 20); ok(sorted(rowsOf(), 'g'), 'or of goals'); await H.click('[data-a="statssort"][data-s="assists"]', 20); ok(sorted(rowsOf(), 'a'), 'or of assists'); await H.click('[data-a="statssort"][data-s="apps"]', 20); ok(sorted(rowsOf(), 'ap'), 'or of appearances');
    ok(/It says how his matches went, not how good he is: read it beside his appearances, goals and assists\. It is a record, not a forecast\./.test(H.text()), 'it says that an average rating is one measure, to be read beside appearances, goals and assists, and a record and not a forecast');
    await H.click('[data-a="statsseason"][data-s="last"]', 20); ok(/No records were kept last season/.test(H.text()) && rowsOf().length === 0, 'Last season, in a first season, says there is none');
    q(H, '[data-a="statsseason"][data-s="now"]')[0].click(); await H.sleep(20); const first = q(H, 'tr.tap[data-a="player"]')[0]; const fid = +first.dataset.id; first.click(); await H.sleep(20); ok(S.screen === 'player' && S.pid === fid, 'a row opens the player\'s page'); await H.click('[data-a="back"]', 20); ok(S.screen === 'stats', 'and Back returns');
    // the season after: last season's line
    while (st.season === season){ E.advanceWeek(st); unsack(st); } for (let w = 0; w < 5; w++){ E.advanceWeek(st); unsack(st); } let lastBad = [], lastSeen = 0;
    for (const p of E.squadOf(st, st.clubs[st.userClub])){ const R = E.playerRecord(st, p); S.pid = p.id; S.from = 'squad'; A.go('player'); await H.sleep(8); const K = kvs(); if (R.last){ lastSeen++; if (K['Last season'] !== `${R.last.matches} match${R.last.matches === 1? '' : 'es'}, ${R.last.goals} goal${R.last.goals === 1? '' : 's'}, ${R.last.assists} assist${R.last.assists === 1? '' : 's'}, average ${R.last.average.toFixed(1)}`) lastBad.push(p.name + ': ' + K['Last season']); } else if (K['Last season']) lastBad.push(p.name + ' has a line he should not'); }
    ok(lastSeen >= 8 && lastBad.length === 0, `the season after, ${lastSeen} players show last season's line: matches, goals, assists and average, as the record holds it` + (lastBad.length? ' | ' + lastBad.slice(0, 2).join(' || ') : ''));
    A.go('squad'); await H.sleep(10); await H.click('[data-a="stats"]', 20); await H.click('[data-a="statsseason"][data-s="last"]', 20); const lr = rowsOf(); let lsBad = 0; for (const row of lr){ const L = E.playerRecord(st, st.players[row.id]).last; if (!L || +row.ap !== L.matches || +row.g !== L.goals || +row.a !== L.assists || row.r !== L.average.toFixed(1)) lsBad++; }
    ok(lr.length === lastSeen && lsBad === 0, `and Season statistics, Last season, lists the same ${lr.length} players with the same figures`);
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 7. an older saved game ----
  { const Old = require('./legacy/engine.training5.js'); const g0 = Old.newGame({ seed: 2020, userClub: 20 }); for (let w = 0; w < 12; w++){ Old.advanceWeek(g0); unsack(g0); }
    const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; S.state = E.restore(JSON.parse(JSON.stringify(Object.assign({}, g0, { lastResults: null, lastWeek: null })))); const st = S.state; A.go('home'); await H.sleep(40);
    await H.click('[data-a="fixtures"]', 30); ok(q(H, 'tr[data-a="report"]').length === 0 && !/Tap a match you have played/.test(H.text()) && Object.keys(st.userResults).length >= 10, `a game saved before these records, with ${Object.keys(st.userResults).length} matches played: Fixtures offers no report for any of them`);
    S.rep = { w: 3, e: false, from: 'fixtures' }; A.go('report'); await H.sleep(20); ok(/No report was recorded for this match\./.test(H.text()) && q(H, 'table.rtab').length === 0, 'and a report asked for anyway says that none was recorded, and shows no figure');
    const p = E.squadOf(st, st.clubs[20]).filter(x => x.apps >= 8)[0]; S.pid = p.id; S.from = 'squad'; A.go('player'); await H.sleep(20); const t1 = H.text();
    ok(t1.includes(`${p.apps} apps, ${p.goals} goals`) && !/Average rating/.test(t1) && !/assist/.test(t1.split('This season')[1].split('Pick for')[0].replace(/No ratings.*$/, '')), 'a player\'s page shows his appearances and goals as before and no rating, form, shots or assists');
    ok(/No ratings are recorded for his appearances so far this season\. They are kept from the first match played in this version of the game\./.test(t1), 'and says why in a line');
    A.go('squad'); await H.sleep(10); await H.click('[data-a="stats"]', 20); const cells = q(H, 'table.rtab tr').slice(1).map(tr => [T(tr.children[4]), T(tr.children[5])]);
    ok(cells.length >= 14 && cells.every(c => c[0] === '-' && c[1] === '-') && q(H, '.fchip').length === 0 && /† ratings and assists are recorded for fewer matches than he has played/.test(H.text()), 'Season statistics shows appearances and goals, a dash for assists and rating, and the same explanation');
    // play one week: the records begin
    A.go('home'); await H.sleep(10); const wk = st.week; const apps0 = p.apps; await H.playWeek(); await H.settle(); A.go('home'); await H.sleep(10); await H.click('[data-a="fixtures"]', 30);
    const taps = q(H, 'tr[data-a="report"]'); ok(taps.length === 1 && +taps[0].dataset.w === wk, 'after the next match, Fixtures offers that match\'s report and still none of the earlier ones');
    const played = E.squadOf(st, st.clubs[20]).find(x => x.perf && x.perf[1] === 1 && x.apps > 3); S.pid = played.id; S.from = 'squad'; A.go('player'); await H.sleep(20);
    ok(new RegExp(`Ratings, shots and assists are recorded for 1 of his ${played.apps} appearances this season\\.`).test(H.text()) && /Average rating/.test(H.text()) && /from 1 match,/.test(H.text()), `a player who played in it shows one rated match, and the page says it covers 1 of his ${played.apps} appearances`);
    ok((H.text().match(new RegExp(played.goals + ' goals', 'g')) || []).length === 1, 'his season goals appear once on the page');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 8. the rules switches ----
  for (const sw of ['?rules=1.8', '?rules=1.7']){ const H = boot({ url: 'http://localhost/' + sw }); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; await seeded(H, { seed: 19911129, userClub: 20 }); const st = S.state;
    await toWeekdone(H); ok(S.screen === 'weekdone' && !H.has('[data-a="report"]') && !/Player of the match|Shots:/.test(H.text()), `${sw}: the result shows no shots, no player of the match and no report button`);
    await H.click('[data-a="continue-week"]', 60); await H.settle(); A.go('home'); await H.sleep(10); await H.click('[data-a="fixtures"]', 20); ok(q(H, 'tr[data-a="report"]').length === 0 && !/for its report/.test(H.text()), `${sw}: Fixtures opens no report`);
    A.go('squad'); await H.sleep(10); ok(!H.has('[data-a="stats"]'), `${sw}: the Squad screen has no Season statistics`); A.go('stats'); await H.sleep(10); ok(!/Season statistics/.test(H.text()), `${sw}: and the screen itself cannot be reached`);
    const p = E.squadOf(st, st.clubs[20])[3]; S.pid = p.id; A.go('player'); await H.sleep(10); ok(H.text().includes(`${p.apps} apps, ${p.goals} goals`) && !/Average rating|assist|Last match/.test(H.text().split('Pick for')[0]), `${sw}: a player's page is as it was`);
    A.go('help'); await H.sleep(10); ok(!/Ratings and match reports/.test(H.text()), `${sw}: How to play says nothing of ratings`); ok(H.errors.length === 0, `${sw}: no page errors`); }
  { const H = boot(); await H.start(['John']); H.app().go('help'); await H.sleep(10); const t = H.text();
    ok(/Ratings and match reports/.test(t) && /they may show a goal being made by a different player from the one the report credits\. The report is the record\./.test(t) && /Form is a record of what happened, not a forecast\./.test(t) && /An average rating is one measure among several/.test(t), 'How to play explains ratings and reports, says that form is a record and an average one measure among several, and that where the pictures and the report differ over who made a goal the report is the record'); }

  // ---- 9. hot-seat ----
  { const H = boot(); await H.start(['John', 'Ann', 'Bob']); const A = H.app(), S = A.S, E = A.E; const st = S.state; const kept = {};
    for (let w = 0; w < 8; w++){ const wk = st.week, rs = E.advanceWeek(st); unsack(st); st.managers.forEach((m, i) => { const mm = rs.find(x => !x.euro && (x.home.id === m.userClub || x.away.id === m.userClub)); if (mm) kept[i + ':' + wk] = mm; }); }
    let good = 0, n = 0, own = 0, bad = [];
    for (let i = 0; i < 3; i++){ E.withManager(st, i, () => {}); E.saveCurrent(st); st.cur = i; E.restore(st); A.go('home'); await H.sleep(15); const club = st.userClub;
      for (const k of Object.keys(kept).filter(k => +k.split(':')[0] === i)){ const wk = +k.split(':')[1]; const seen = await openReport(H, wk, false); n++; if (!seen){ bad.push('manager ' + i + ' week ' + wk + ' no row'); continue; } const b = check(H, E, st, kept[k], seen, club); if (!b.length) good++; else bad.push(b[0]); if (seen.tables[0].club === st.clubs[club].name) own++; } }
    ok(n >= 20 && good === n && own === n, `three managers at one machine: each opens the reports of his own club's matches, his own club first, each exactly the engine's record (${good} of ${n})` + (bad.length? ' | ' + bad.slice(0, 2).join(' || ') : ''));
    ok(Object.keys(st.reports).length === 3 && JSON.stringify(st.reports[0]) !== JSON.stringify(st.reports[1]), 'and they are three different sets of reports');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 10. reading changes nothing ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 31, userClub: 20 }); for (let w = 0; w < 14; w++){ E.advanceWeek(st); unsack(st); } A.go('home'); await H.sleep(20);
    const snap = () => JSON.stringify(st); const before = snap();
    await H.click('[data-a="fixtures"]', 20); for (const w of Object.keys(st.reports[0].l)){ S.rep = { w: +w, e: false, from: 'fixtures' }; A.go('report'); await H.sleep(4); }
    for (const p of E.squadOf(st, st.clubs[20])){ S.pid = p.id; A.go('player'); await H.sleep(3); } A.go('squad'); await H.sleep(10); await H.click('[data-a="stats"]', 15); for (const k of ['goals', 'assists', 'apps', 'avg']) await H.click(`[data-a="statssort"][data-s="${k}"]`, 8); await H.click('[data-a="statsseason"][data-s="last"]', 8); A.go('help'); await H.sleep(8);
    ok(snap() === before, 'every report of the season, every player\'s page, Season statistics in every order and How to play are opened, and the game is exactly as it was: the screens read the record and write nothing');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  console.log(`${checks} checks, ${fails} failures`);
  console.log(fails? 'MATCH REPORT SCREENS TESTS FAILED' : 'MATCH REPORT SCREENS TESTS OK');
  process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
