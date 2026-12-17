'use strict';
// Match reports, player form and season statistics on the screens (Milestone 3, stage 2).
//
// The screens only READ the record the engine wrote when each match was settled. This suite holds every figure a screen shows to that
// record, and the record to the match itself:
//   1. After a match: the full-time screen carries the score header (the score, the half-time score, each side's scorers with their
//      minutes, who made the goals, the cards, the attendance); the week summary shows possession as a ring and shots, shots on target
//      and chances worth as bars, the player of the match and the way to the report; the report can be opened and left.
//   2. The report tells the truth: over a season of one club's matches (league, both cups, ties decided in extra time and on penalties)
//      the score header, possession, shots, shots on target, chances worth, what was expected, and both elevens side by side with
//      their ratings, shots and marks are exactly what the engine recorded for that match. European matches the same.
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
const shortName = name => { const w = String(name || '').trim().split(/\s+/); return w.length < 2? (w[0] || '') : w[0].charAt(0) + '. ' + w.slice(1).join(' '); };
// the score header as the page shows it (the full-time screen and the match report draw the same one)
const readHead = root => { const sec = root.querySelector('.shd'); if (!sec) return null; const top = sec.querySelector('.shd-top');
  const row = k => { const r = sec.querySelector(`.shd-r[data-k="${k}"]`); if (!r) return null; const side = c => Array.from(r.querySelectorAll(`.${c} .shd-i`)).map(e => ({ id: +e.dataset.p, mins: e.dataset.m.split(',').map(Number), text: T(e) })); return { label: T(r.querySelector('.c')), H: side('h'), A: side('a') }; };
  return { top: T(sec.querySelector('.shd-c')), home: T(top.querySelector('.t.h')), away: T(top.querySelector('.t.a')), us: top.querySelector('.t.h').classList.contains('us')? 0 : top.querySelector('.t.a').classList.contains('us')? 1 : -1,
    goals: Array.from(top.querySelectorAll('.sc b')).map(b => +T(b)), state: T(sec.querySelector('.shd-ft')), rows: { goals: row('goals'), assists: row('assists'), pens: row('pens'), booked: row('booked'), off: row('off') }, foot: Array.from(sec.querySelectorAll('.shd-m')).map(T) }; };
// the header against the match as the engine settled it: the score, the half-time score (the goals timed at 45 minutes or before), each
// side's scorers with their minutes together, who made each goal as the record credits it, and the cards
const checkHead = (seen, st, m) => { const bad = [], S = m.stats, name = id => st.players[id]? st.players[id].name : null; if (!seen) return ['no score header'];
  if (seen.home !== m.home.short || seen.away !== m.away.short || seen.goals[0] !== m.gH || seen.goals[1] !== m.gA) bad.push('score: ' + seen.home + ' ' + seen.goals.join('-') + ' ' + seen.away);
  const pk = S.pk? Math.max(S.pk.s[0], S.pk.s[1]) + '-' + Math.min(S.pk.s[0], S.pk.s[1]) + ' ' : '';   // the shoot-out's score, where the match has its record (milestone 4, stage B1)
  const state = m.extra === 'aet'? 'After extra time' : m.extra? 'After extra time. ' + (m.extra === 'pens-H'? m.home : m.away).short + ' won ' + pk + 'on penalties' : 'Full time'; if (seen.state !== state) bad.push('under the score: "' + seen.state + '" / "' + state + '"');
  // a goal that was a penalty or a direct free kick says so after its minute; a penalty not scored has a row of its own (stage B1)
  const SPE = S.sp || [], how = {}; for (const e of SPE) if (e[4] === 0) how[e[5]] = e[0] === 1? ' pen' : ' free kick';
  const penWord = e => e[4] === 1? ' saved' : e[4] === 2? (e[12] === 1? ' hit the bar' : ' hit the post') : e[12] === 1? ' over the bar' : ' wide';
  const group = list => { const out = { H: [], A: [] }; for (const [side, id, min, more] of list){ let g = out[side].find(x => x.id === id); if (!g) out[side].push(g = { id, mins: [], more: [] }); g.mins.push(min); g.more.push(more || ''); } for (const k of ['H', 'A']) for (const g of out[k]) g.text = `${shortName(name(g.id))} (${g.mins.map((x, i) => x + "'" + g.more[i]).join(', ')})`; return out; };
  const same = (row, want, what) => { const empty = !want.H.length && !want.A.length; if (!row){ if (!empty) bad.push(what + ': not shown'); return; } if (empty && what !== 'goals'){ bad.push(what + ': shown with nothing in it'); return; }
    for (const k of ['H', 'A']) if (JSON.stringify(row[k].map(x => [x.id, x.mins, x.text])) !== JSON.stringify(want[k].map(x => [x.id, x.mins, x.text]))) bad.push(what + ' ' + k + ': ' + JSON.stringify(row[k].map(x => x.text)) + ' / ' + JSON.stringify(want[k].map(x => x.text))); };
  const ht = ['H', 'A'].map(k => m.scorers.filter(x => x.side === k && x.min <= 45).length); if (!seen.rows.goals || seen.rows.goals.label !== `HT ${ht[0]}-${ht[1]}`) bad.push('half time: ' + (seen.rows.goals && seen.rows.goals.label) + ' / ' + ht.join('-'));
  same(seen.rows.goals, group(m.scorers.map((k, i) => [k.side, k.p.id, k.min, how[i]])), 'goals');
  same(seen.rows.pens, group(SPE.filter(e => e[0] === 1 && e[4] !== 0).map(e => [e[1]? 'A' : 'H', e[3], e[2], penWord(e)])), 'penalties not scored'); if (seen.rows.pens && seen.rows.pens.label !== 'Pen missed') bad.push('penalty missed label');
  same(seen.rows.assists, group(m.scorers.map((k, i) => S.as[i]? [k.side, S.as[i], k.min] : null).filter(Boolean)), 'assists');
  same(seen.rows.booked, group(m.cards.filter(c => c.type !== 'R').map(c => [c.side, c.p.id, c.min])), 'booked'); same(seen.rows.off, group(m.cards.filter(c => c.type === 'R').map(c => [c.side, c.p.id, c.min])), 'sent off');
  if (seen.rows.assists && seen.rows.assists.label !== 'Assists') bad.push('assists label'); if (seen.rows.booked && seen.rows.booked.label !== 'Booked') bad.push('booked label'); if (seen.rows.off && seen.rows.off.label !== 'Sent off') bad.push('sent off label');
  return bad; };
// the ring and bars as the page shows them: each figure's two values as written, and how long each bar is
const readBars = root => { const o = { key: [T(root.querySelector('.sb-key .h')), T(root.querySelector('.sb-key .a'))] }; const ring = root.querySelector('.ring'); if (ring) o.ps = { v: Array.from(ring.querySelectorAll('b')).map(T), arc: ring.querySelector('circle.ra').getAttribute('stroke-dasharray'), said: ring.querySelector('svg').getAttribute('aria-label') };
  for (const e of root.querySelectorAll('.sb')){ const b = e.querySelectorAll('.sb-n b'), u = e.querySelectorAll('.sb-t u'); o[e.dataset.k] = { label: T(e.querySelector('.sb-n span')), v: [T(b[0]), T(b[1])], top: [b[0].classList.contains('top'), b[1].classList.contains('top')], w: [parseFloat(u[0].style.width), parseFloat(u[1].style.width)] }; } return o; };
const checkBars = (F, m, which) => { const bad = [], S = m.stats; if (F.key[0] !== m.home.short || F.key[1] !== m.away.short) bad.push('the key: ' + F.key.join(' / '));
  if (m.poss !== undefined){ const ph = Math.round(100*m.poss); if (!F.ps || F.ps.v[0] !== ph + '%' || F.ps.v[1] !== (100 - ph) + '%') bad.push('possession'); else { const C = 2*Math.PI*38, arc = parseFloat(F.ps.arc); if (Math.abs(arc - C*(100 - ph)/100) > 0.01) bad.push('the ring is not drawn to the figure'); if (F.ps.said !== `Possession: ${m.home.short} ${ph}%, ${m.away.short} ${100 - ph}%`) bad.push('the ring is not named: ' + F.ps.said); } } else if (F.ps) bad.push('possession shown without one');
  const want = { sh: ['Shots', S.sh[0], S.sh[1], String], so: ['On target', S.so[0], S.so[1], String], xg: ['Expected goals (xG)', Math.round(100*m.xgH)/100, Math.round(100*m.xgA)/100, f1], mu: ['Pre-match projection', S.mu[0], S.mu[1], f1] };
  if (S.os){ const n = [0, 1].map(sd => S.os.filter(e => e[1]===sd && (e[0]===0 || e[6]===0)).length); want.os = ['Offsides', n[0], n[1], String]; }   // (Stage D, D-a, a justified addition: the officials' record's offsides, a goal disallowed for offside counted among them)   // the names of Milestone 4, stage A1 (John, 30 November 2026): the figures are the same figures
  for (const k of Object.keys(want)){ const [label, a, b, fmt] = want[k], got = F[k]; if (which.indexOf(k) < 0){ if (got) bad.push(label + ' shown where it should not be'); continue; } if (!got){ bad.push(label + ' missing'); continue; }
    if (got.label !== label || got.v[0] !== fmt(a) || got.v[1] !== fmt(b)) bad.push(label + ': ' + got.v.join(' / ') + ' record ' + a + ' / ' + b);
    const t = a + b; if (Math.abs(got.w[0] - (t > 0? 100*a/t : 0)) > 0.06 || Math.abs(got.w[1] - (t > 0? 100*b/t : 0)) > 0.06) bad.push(label + ' bars are not each side\'s share: ' + got.w.join(' / '));
    if (got.top[0] !== (+fmt(a) > +fmt(b)) || got.top[1] !== (+fmt(b) > +fmt(a))) bad.push(label + ': the larger figure is not the one in bold'); }
  if (Object.keys(F).filter(k => k !== 'key' && k !== 'ps').join() !== which.filter(k => F[k]).join()) bad.push('the bars are not in the order asked: ' + Object.keys(F).join());
  return bad; };
// what the report screen says, read from the page
const readReport = H => { const main = H.d.querySelector('#main'); const cells = q(H, '.xig > .xi').map((e, i) => e.classList.contains('none')? { none: true, col: i % 2 } : { col: i % 2, id: +e.dataset.id, side: e.dataset.s, slot: T(e.querySelector('.ps')), tap: e.tagName === 'BUTTON' && e.dataset.a === 'player', said: e.getAttribute('aria-label') || '', potm: e.classList.contains('potm'),
    name: ((e.querySelector('.nm').childNodes[0] || {}).textContent || '').trim(), tags: T(e.querySelector('.nm small:not(.wide)') || null), wide: T(e.querySelector('small.wide')), sh: +e.dataset.sh, ot: +e.dataset.so, rating: T(e.querySelector('.rt')) });
  const head = readHead(main); return { head, title: head? head.top : '', potm: head? (head.foot.find(x => /^Player of the match/.test(x)) || '') : '', figs: main.querySelector('.sb-key')? readBars(main) : {}, cells, heads: q(H, '.xig-h span').map(T), text: T(main),
    sp: main.querySelector('.spc')? q(H, '.spc .spe').map(e => ({ kind: e.dataset.k, min: +e.dataset.m, outcome: e.dataset.o, taker: +e.dataset.t, text: T(e) })) : null,      // milestone 4, stage B1: the penalties and free kicks, and the shoot-out
    pk: main.querySelector('.pkc')? { first: main.querySelector('.pkc').dataset.f, score: main.querySelector('.pkc').dataset.s, kicks: q(H, '.pkc tr[data-s]').map(e => ({ side: e.dataset.s, outcome: e.dataset.o, taker: +e.dataset.p, run: T(e.lastElementChild) })) } : null }; };
// the same from the engine's own record of that match (m is the match as advanceWeek returned it)
const check = (H, E, st, m, seen, mine) => { const S = m.stats, R = E.statRows(S); let bad = [];
  const name = id => st.players[id]? st.players[id].name : null;
  bad = bad.concat(checkHead(seen.head, st, m)); if (seen.head && seen.head.us !== (m.home.id === mine? 0 : m.away.id === mine? 1 : -1)) bad.push('the manager\'s own club is not the one picked out');
  bad = bad.concat(checkBars(seen.figs, m, m.stats && m.stats.os? ['sh', 'so', 'os', 'xg', 'mu'] : ['sh', 'so', 'xg', 'mu']));   // (Stage D: offsides after shots on target)
  // the two elevens side by side, home on the left; every player as recorded
  if (seen.heads[0] !== m.home.name || seen.heads[1] !== m.away.name) bad.push('the elevens\' heads: ' + seen.heads.join(' / '));
  const order = { GK: 0, DEF: 1, MID: 2, FWD: 3 };
  for (const [col, side] of [[0, 'H'], [1, 'A']]){ const got = seen.cells.filter(c => c.col === col && !c.none), rec = R.filter(r => r.side === side); if (got.length !== rec.length){ bad.push('players ' + side + ' ' + got.length + '/' + rec.length); continue; }
    if (got.some(c => c.side !== side)) bad.push('a player on the wrong side of the sheet'); if (got.some((c, i) => i && order[got[i - 1].slot] > order[c.slot])) bad.push('not in line order');
    for (const r of rec){ const c = got.find(x => x.id === r.id); if (!c){ bad.push('player missing ' + name(r.id)); continue; }
      const g = m.scorers.filter(k => k.p.id === r.id).length, a = S.as.filter(x => x === r.id).length, cs = m.cards.filter(k => k.p.id === r.id);
      if (c.slot !== r.slot || c.sh !== r.shots || c.ot !== r.onTarget || c.rating !== r1(r.rating) || c.name !== shortName(name(r.id))) bad.push('player ' + name(r.id) + ' ' + JSON.stringify(c) + ' / ' + JSON.stringify(r));
      if (c.wide !== `${r.shots} ${r.shots === 1? 'shot' : 'shots'}, ${r.onTarget} on target`) bad.push('shots line of ' + name(r.id) + ': ' + c.wide);
      if (c.potm !== (S.motm === r.id)) bad.push('player of the match mark on ' + name(r.id));
      const tag = t => c.tags.split(', ').indexOf(t) >= 0;
      if ((g === 1) !== tag('goal') || (g > 1) !== tag(g + ' goals') || (a === 1) !== tag('assist') || (a > 1) !== tag(a + ' assists') || (S.motm === r.id) !== tag('player of the match')) bad.push('marks on ' + name(r.id) + ': "' + c.tags + '" g' + g + ' a' + a);
      if (cs.some(k => k.type === 'R') !== tag('sent off') || (cs.length > 0 && !cs.some(k => k.type === 'R')) !== tag('booked')) bad.push('card mark on ' + name(r.id) + ': ' + c.tags);
      const p = st.players[r.id]; if (c.tap !== !!(p && p.club >= 0)) bad.push('whether ' + name(r.id) + ' opens a page'); if (c.tap && !c.said.startsWith(`${r.slot} ${name(r.id)}, rating ${r1(r.rating)}`)) bad.push('the name read out for ' + name(r.id) + ': ' + c.said); } }
  const best = R.find(r => r.id === S.motm); if (!best || !seen.potm.startsWith('Player of the match: ' + name(best.id)) || !seen.potm.endsWith(r1(best.rating))) bad.push('player of the match line: ' + seen.potm);
  // milestone 4, stage B1: a shoot-out is shown kick by kick, exactly as recorded.
  // CHANGED at Stage Q, Q-b5a (UI23; John, 16 December 2026: "Please remove the dedicated Penalties and Free Kicks section from the match
  // report", "This is purely a presentation change. We should not remove underlying match event data, change the match engine or affect
  // historical records and statistics"). This check used to require the card that listed each penalty and direct free kick, sentence by
  // sentence, against the record. The card is gone on his instruction, so the check now requires that it is NOT drawn, for any match,
  // and that the record it was drawn from is still there whenever the match had one (the record itself is tested in test-setpieces.js,
  // unchanged). What he asked to keep is checked where it always was: the score header's "pen" and "free kick" marks and its row for a
  // penalty not scored (checkHead, above, unchanged) and the shoot-out's own card (below, unchanged).
  { const ev = E.setPieceRows(S), pk = E.shootOutRows(S);
    if (seen.sp) bad.push('the Penalties and free kicks card is drawn (it was removed at Q-b5a, UI23)');
    if (/Penalties and free kicks/.test(seen.text)) bad.push('the report still has a Penalties and free kicks heading');
    if (ev && !ev.every(e => e && (e.kind === 'pen' || e.kind === 'fk') && e.min > 0)) bad.push('the record of the penalties and free kicks is not whole');
    if (!pk){ if (seen.pk) bad.push('a shoot-out shown for a match that had none recorded'); }
    else if (!seen.pk) bad.push('the shoot-out is not shown');
    else { if (seen.pk.first !== pk.first || seen.pk.score !== pk.score.join('-') || seen.pk.kicks.length !== pk.kicks.length) bad.push('the shoot-out: who kicked first, its score or its number of kicks');
      const sc = [0, 0]; pk.kicks.forEach((k, i) => { const c = seen.pk.kicks[i]; if (!c) return; if (k.outcome === 'goal') sc[k.side === 'H'? 0 : 1]++; if (c.side !== k.side || c.outcome !== k.outcome || c.taker !== k.taker || c.run !== sc.join('-')) bad.push('shoot-out kick ' + (i + 1) + ' is shown differently from its record'); }); } }
  return bad; };
const openReport = async (H, w, euro) => { const A = H.app(); A.go('home'); await H.sleep(10); await H.click('[data-a="fixtures"]', 20); const row = H.d.querySelector(`tr[data-a="report"][data-w="${w}"]${euro? '[data-e="1"]' : ':not([data-e])'}`); if (!row) return null; row.click(); await H.sleep(25); return readReport(H); };
// (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen, and Instant result there plays the week and shows the full-time
// screen, as Play and then the Matchday screen's Instant result did. H.kickOff presses the two. The screens reached are the same.)
const toWeekdone = async H => { await H.preseason(); await H.kickOff(undefined, 150); await H.throughMatchday(); await H.sleep(30); };
const toFullTime = async H => { await H.preseason(); await H.kickOff(undefined, 150); if (H.has('[data-a="md-instant"]')) await H.click('[data-a="md-instant"]', 60); };

(async () => {
  // ---- 1. after a match ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; await seeded(H, { seed: 19911129, userClub: 20 }); const st = S.state, u = st.clubs[20];
    await toFullTime(H); ok(S.screen === 'matchresult' && S.md && S.md.current && S.md.current.stats, 'a week is played and the full-time screen is up');
    { const m0 = S.md.current, main = H.d.querySelector('#main'), head = readHead(main); const b = checkHead(head, st, m0);
      ok(b.length === 0, 'full time: the score header is exactly the match as settled: score, half-time score, each side\'s scorers with their minutes, who made the goals, the cards' + (b.length? ': ' + b.slice(0, 3).join(' | ') : ''));
      ok(head && head.us === (m0.home.id === 20? 0 : 1) && head.foot.indexOf('Attendance ' + E.fmt(m0.att)) >= 0, 'the manager\'s own club is picked out, and the attendance is under it');
      ok(/^(Win|Draw|Defeat)$/.test(T(main.querySelector('.clock'))) && !main.querySelector('.score') && !main.querySelector('.events') && q(H, '#app [data-a="md-continue"]').length === 1, 'the verdict stands above it, the old score line and list of events are gone, and Continue is the one thing to do'); }
    await H.click('[data-a="md-continue"]', 60); await H.sleep(30); ok(S.screen === 'weekdone' && S.results && S.results.userMatch && S.results.userMatch.stats, 'Continue goes to the week summary');
    const m = S.results.userMatch, R = E.statRows(m.stats), best = R.find(r => r.id === m.stats.motm), text = H.text();
    { const b = checkBars(readBars(H.d.querySelector('#main')), m, ['sh', 'so', 'xg']); ok(b.length === 0, 'the week summary: possession as a ring, and shots, shots on target and expected goals (xG) as bars, each figure as recorded and each bar as long as its side\'s share' + (b.length? ': ' + b.slice(0, 3).join(' | ') : '')); }
    ok(T(H.d.querySelector('#main h1')) === `${m.gH === m.gA? 'Draw' : (m.gH > m.gA) === (m.home.id === 20)? 'Win' : 'Defeat'}: ${m.home.short} ${m.gH} - ${m.gA} ${m.away.short}` && !/Possession:|Chances worth|Expected goals \(xG\):|Shots:/.test(text), 'one result line above them, and the condensed lines of figures are gone');
    ok(T(H.d.querySelector('#main .potmline')) === `Player of the match: ${st.players[best.id].name} (${(best.side === 'H'? m.home : m.away).short}) ${r1(best.rating)}`, 'and the player of the match with his rating');
    ok(!/Estimates from the match simulation|not counted from individual/.test(text), 'the technical note about estimates is no longer on this screen (Milestone 4, stage A1: it is in How to play, which section 10 of this suite checks)');
    ok(q(H, '[data-a="report"]').length === 1 && T(H.d.querySelector('[data-a="report"]')) === 'Match report', 'one button: Match report');
    await H.click('[data-a="report"]', 40); ok(S.screen === 'report', 'it opens the report');
    const bad = check(H, E, st, m, readReport(H), 20); ok(bad.length === 0, 'the report of the match just played is exactly the engine\'s record of it' + (bad.length? ': ' + bad.slice(0, 3).join(' | ') : ''));
    ok(!/Shots and assists are statistics generated|Ratings run from 1 to 10|Chances worth and Expected are in goals|On a narrow screen/.test(H.text()) && q(H, '#main p.note').length === 0, 'the report carries no paragraph of explanation (Milestone 4, stage A1): that shots and assists are generated statistics and the pictures illustrations is said in How to play, which section 10 checks');
    ok(!/A player's skill is not in them/.test(H.text()), 'nor the sentence that a rating is not the player\'s skill, which How to play also says');
    const someone = q(H, '.xig button[data-a="player"]')[3]; const pid = +someone.dataset.id; someone.click(); await H.sleep(30); ok(S.screen === 'player' && S.pid === pid, 'a player in the report opens his page');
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
      const comp = m.cupKey? E.CFG.CUPS[m.cupKey].name : 'League'; if (!seen.title.startsWith(comp) || !seen.title.endsWith('week ' + w)) bad.push('title week ' + w + ': ' + seen.title); marks += seen.cells.filter(c => c.potm).length; }
    ok(n >= 30 && bad.length === 0, `${n} match reports of one season, each exactly the engine's record of that match: the score header (score, half time, scorers, who made the goals, cards), possession, shots, shots on target, chances worth, expected, and both elevens side by side` + (bad.length? ' | ' + bad.slice(0, 3).join(' || ') : ''));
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
        if (!/Cup/.test(seen.title) || !seen.title.endsWith('week ' + wk)) bad.push('title: ' + seen.title); if (m.poss !== undefined && !seen.figs.ps) bad.push('no possession'); } }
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
        if (/recorded for|Rated in \d+ of/.test(H.text())) pageBad.push(p.name + ' has a coverage note he should not have'); } }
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
    ok(!/It says how his matches went|It is a record, not a forecast|Under each name|Assists are generated statistics/.test(H.text()) && q(H, '#main p.note').length === 0, 'Season statistics carries no paragraph of explanation (Milestone 4, stage A1): that an average is one measure and a record, not a forecast, is said in How to play, which section 10 checks');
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
    S.rep = { w: 3, e: false, from: 'fixtures' }; A.go('report'); await H.sleep(20); ok(/No report was recorded for this match\./.test(H.text()) && q(H, '.xig, .sb, .ring, .shd').length === 0, 'and a report asked for anyway says that none was recorded, and shows no figure');
    const p = E.squadOf(st, st.clubs[20]).filter(x => x.apps >= 8)[0]; S.pid = p.id; S.from = 'squad'; A.go('player'); await H.sleep(20); const t1 = H.text();
    ok(t1.includes(`${p.apps} apps, ${p.goals} goals`) && !/Average rating/.test(t1) && !/assist/.test(t1.split('This season')[1].split('Pick for')[0].replace(/No ratings.*$/, '')), 'a player\'s page shows his appearances and goals as before and no rating, form, shots or assists');
    ok(new RegExp(`Rated in 0 of ${p.apps} appearances`).test(t1) && !/They are kept from the first match played in this version/.test(t1), 'and says so in one short line: rated in none of his appearances');
    A.go('squad'); await H.sleep(10); await H.click('[data-a="stats"]', 20); const cells = q(H, 'table.rtab tr').slice(1).map(tr => [T(tr.children[4]), T(tr.children[5])]);
    ok(cells.length >= 14 && cells.every(c => c[0] === '-' && c[1] === '-') && q(H, '.fchip').length === 0 && q(H, '.ratedin').length >= 14 && q(H, '.ratedin').every(e => /^Rated in 0 of \d+$/.test(T(e))) && !/†|recorded for fewer matches|Under each name|It is a record, not a forecast/.test(H.text()), 'Season statistics shows appearances and goals, a dash for assists and rating, and under each name the short line: rated in none of his appearances. No paragraph of explanation');
    // play one week: the records begin
    A.go('home'); await H.sleep(10); const wk = st.week; const apps0 = p.apps; await H.playWeek(); await H.settle(); A.go('home'); await H.sleep(10); await H.click('[data-a="fixtures"]', 30);
    const taps = q(H, 'tr[data-a="report"]'); ok(taps.length === 1 && +taps[0].dataset.w === wk, 'after the next match, Fixtures offers that match\'s report and still none of the earlier ones');
    const played = E.squadOf(st, st.clubs[20]).find(x => x.perf && x.perf[1] === 1 && x.apps > 3); S.pid = played.id; S.from = 'squad'; A.go('player'); await H.sleep(20);
    ok(new RegExp(`Rated in 1 of ${played.apps} appearances`).test(H.text()) && /Average rating/.test(H.text()) && /from 1 match,/.test(H.text()), `a player who played in it shows one rated match, and the page says it covers 1 of his ${played.apps} appearances`);
    ok((H.text().match(new RegExp(played.goals + ' goals', 'g')) || []).length === 1, 'his season goals appear once on the page');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 8. the rules switches ----
  for (const sw of ['?rules=1.8', '?rules=1.7']){ const H = boot({ url: 'http://localhost/' + sw }); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; await seeded(H, { seed: 19911129, userClub: 20 }); const st = S.state;
    await toFullTime(H); ok(S.screen === 'matchresult' && !H.has('.shd') && H.has('#main .score') && H.has('#main .events'), `${sw}: the full-time screen is as it was, with no score header`);
    await H.click('[data-a="md-continue"]', 60); await H.sleep(30); ok(S.screen === 'weekdone' && !H.has('[data-a="report"]') && !H.has('.ring') && !H.has('.sb') && !/Player of the match|Shots/.test(H.text()), `${sw}: the week summary shows no ring, no bars, no shots, no player of the match and no report button`);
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
      for (const k of Object.keys(kept).filter(k => +k.split(':')[0] === i)){ const wk = +k.split(':')[1]; const seen = await openReport(H, wk, false); n++; if (!seen){ bad.push('manager ' + i + ' week ' + wk + ' no row'); continue; } const b = check(H, E, st, kept[k], seen, club); if (!b.length) good++; else bad.push(b[0]); if (seen.head && (seen.head.us === 0? kept[k].home.id : seen.head.us === 1? kept[k].away.id : -1) === club) own++; } }
    ok(n >= 20 && good === n && own === n, `three managers at one machine: each opens the reports of his own club's matches, his own club picked out, each exactly the engine's record (${good} of ${n})` + (bad.length? ' | ' + bad.slice(0, 2).join(' || ') : ''));
    ok(Object.keys(st.reports).length === 3 && JSON.stringify(st.reports[0]) !== JSON.stringify(st.reports[1]), 'and they are three different sets of reports');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 10. reading changes nothing ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 31, userClub: 20 }); for (let w = 0; w < 14; w++){ E.advanceWeek(st); unsack(st); } A.go('home'); await H.sleep(20);
    const snap = () => JSON.stringify(st); const before = snap();
    await H.click('[data-a="fixtures"]', 20); for (const w of Object.keys(st.reports[0].l)){ S.rep = { w: +w, e: false, from: 'fixtures' }; A.go('report'); await H.sleep(4); }
    for (const p of E.squadOf(st, st.clubs[20])){ S.pid = p.id; A.go('player'); await H.sleep(3); } A.go('squad'); await H.sleep(10); await H.click('[data-a="stats"]', 15); for (const k of ['goals', 'assists', 'apps', 'avg']) await H.click(`[data-a="statssort"][data-s="${k}"]`, 8); await H.click('[data-a="statsseason"][data-s="last"]', 8); A.go('help'); await H.sleep(8);
    ok(snap() === before, 'every report of the season, every player\'s page, Season statistics in every order and How to play are opened, and the game is exactly as it was: the screens read the record and write nothing');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 10. what the screens no longer explain, How to play does (Milestone 4, stage A1) ----
  { const H = boot(); await H.start(['John']); const A = H.app(); A.go('help'); await H.sleep(20); const t = H.text();
    ok(/Expected goals \(xG\) is how many goals a side's chances were worth on the day/.test(t) && /worked out for the side as a whole, not shot by shot/.test(t) && /The pre-match projection is what each side's play was worth before kick-off/.test(t) && /are estimates from the match simulation, not counts of individual passes and shots/.test(t) && /for the ninety minutes/.test(t), 'How to play explains expected goals, the pre-match projection, that the figures are the simulation\'s estimates, and the extra-time rule');
    ok(/A rating says how a player's match went/.test(t) && /His skill is not in it/.test(t) && /under each name are his ratings in the last five matches he started, newest last/.test(t) && /Form is a record of what happened, not a forecast/.test(t) && /Shots and assists are statistics generated from the match's chances and goals/.test(t) && /Rated in 11 of 12 appearances/.test(t), 'and how ratings are worked out, what the last five under a name are, that form is a record, that shots and assists are generated, and what "Rated in 11 of 12 appearances" means');
    ok(!/Chances worth|what was expected of each before the match/.test(t), 'in the new words throughout'); }

  console.log(`${checks} checks, ${fails} failures`);
  console.log(fails? 'MATCH REPORT SCREENS TESTS FAILED' : 'MATCH REPORT SCREENS TESTS OK');
  process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
