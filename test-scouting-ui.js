'use strict';
// The scout's report on the screens (Milestone 3, stage 4).
//
// The screen only READS Engine.scoutReport as the page is drawn; test-scouting.js holds that report to the game. This suite holds the
// screen to the report, and to what John asked of it (30 November 2026):
//   1. It is reached from the next fixture on the Home screen, with nothing to do each week; Back returns there.
//   2. It tells the truth, at each grade of scout (his "Option B"): through a season of one club's league matches and cup ties every
//      line on the screen is the engine's report for that moment, a grade shows exactly the lines it is given and none of a better
//      scout's, and the mentality and passing the screen says a club will play are what it then plays.
//   3. What depends on the manager's own eleven or formation is marked, says which formation it was worked out against, and changes
//      when he changes them; what does not depend on them does not move.
//   4. A European opponent has a report too, against the European eleven, and it forecasts nothing about the day.
//   5. Hot-seat: of another human manager's club the screen shows only what is public, says so, and does not change whatever he does.
//   6. The last five results are the genuine ones with their competitions; a game saved before they were kept shows none it did not
//      play, and says why.
//   7. It describes and never advises: no line of any report says what the manager should do.
//   8. Reading changes nothing in the game.
//   9. Under the rules switches there is no report, no button and no Help section.
// Since Stage Q, Q-b5a (UI08, 16 December 2026) the report is one card with its sections under subject headings and no grade on them: the
// grade of scout is said once, at the top. One check was changed for that, with the reason beside it (checkScout); the rest is as it was.
const { boot } = require('./harness.js');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const T = e => (e? e.textContent : '').replace(/\s+/g, ' ').trim();
const q = (H, s) => Array.from(H.d.querySelectorAll(s));
const J = x => JSON.stringify(x);
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };
const ordinal = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const seeded = async (H, opts) => { const A = H.app(); const g = A.E.newGame(opts); g.managers.forEach((m, i) => { m.managerName = ['John', 'Ann', 'Bob', 'Cy'][i]; }); A.S.state = g; if (g.managers.length > 1){ A.E.saveCurrent(g); A.E.setCurrent(g, 0); } A.go('home'); await H.sleep(40); return g; };
const pickAll = (E, st) => { for (let i = 0; i < st.managers.length; i++) E.withManager(st, i, s => { const u = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, u, u.formation).map(x => x.p.id); s.euroSel = E.autoSelect(s, u, u.euroFormation || u.formation).map(x => x.p.id); }); };
const TIERS = ['Useless', 'Average', 'Good', 'Excellent'], MENT = ['Defensive', 'Balanced', 'Attacking'], PASS = ['Short', 'Mixed', 'Direct'], PRESS = ['Low', 'Normal', 'High'], SHOOT = ['Work it in', 'Balanced', 'On sight'], CMP = ['Weaker than', 'Level with', 'Stronger than'];
const REPUTE = { p: ['Keeping the ball', '', 'Playing it long'], r: ['Sitting deep', '', 'Pressing high'], s: ['Patience in front of goal', '', 'Shooting on sight'] };
const COMPS = { L: 'league', C: 'League Cup', F: 'FA Cup', E: 'European cups' }, WDL = { W: 'won', D: 'drew', L: 'lost' };
const TAGGED = ['whole', 'def', 'mid', 'att', 'passing', 'mentality'];
// the report as the page shows it
const readScout = H => { const h = H.d.querySelector('.sct-h'); if (!h) return null; const rows = {}, order = [];
  for (const r of q(H, '.sct-r')){ const k = r.dataset.k, v = r.children[1], w = v.querySelector('.wdl'); order.push(k);
    rows[k] = { card: r.closest('section').dataset.k, label: T(r.children[0]), text: T(v), html: v.innerHTML, tag: !!v.querySelector('.xitag'), cmp: v.querySelector('.cmp3')? +v.querySelector('.cmp3').dataset.v : null, wdl: w? Array.from(w.querySelectorAll('span[data-r]')).map(e => ({ r: e.dataset.r, c: e.dataset.c })) : null, aria: w? w.getAttribute('aria-label') : null }; }
  const dep = H.d.querySelector('.sct-dep');
  return { club: +h.dataset.club, grade: +h.dataset.grade, euro: h.dataset.e === '1', name: T(h.querySelector('.o')), where: T(h.querySelector('.w')), scout: T(h.querySelector('.g')), dep: dep? { form: dep.dataset.form, text: T(dep) } : null,
    cards: q(H, '.sct[data-k]').map(s => ({ k: s.dataset.k, title: T(s.querySelector('h2 span')), who: T(s.querySelector('h2 small')), head: T(s.querySelector('h2')), inOne: !!(s.parentElement && s.parentElement.matches('section.card.sct-all')) })), ones: q(H, 'section.card.sct-all').length, rows, order, notes: q(H, '#main p.note[data-k]').map(p => ({ k: p.dataset.k, text: T(p) })), all: H.text() }; };
// the lines a report of this content must show, and no others
const wantRows = R => { const out = ['table']; if (R.last || R.table) out.push('last'); if (R.scorer || R.table) out.push('scorer'); out.push('known');
  if (R.grade >= 1){ out.push('results', 'missing'); if (R.whole !== undefined) out.push('whole'); }
  if (R.grade >= 2 && !R.human){ if (R.lines) out.push('def', 'mid', 'att'); if (R.style) out.push('style'); if (R.passing) out.push('passing'); else if (R.later && R.style) out.push('later-p'); }
  if (R.grade >= 3){ if (R.mentality !== undefined) out.push('mentality'); else if (R.later && !R.human && R.style) out.push('later-m'); if (R.form) out.push('form'); }
  return out; };
// the screen against the engine's report
const checkScout = (seen, st, E, R, fx, form) => { const bad = []; if (!seen) return ['no report on the screen']; const O = st.clubs[R.club], u = st.clubs[st.userClub], name = id => st.players[id].name, row = seen.rows;
  const comp = fx.type === 'euro'? `${E.CFG.EURO.comps[fx.comp].name} ${fx.final? 'final' : `${E.euroRoundName(fx.comp, fx.round)}, ${fx.leg === 1? 'first' : 'second'} leg`}` : fx.type === 'cup'? `${E.CFG.CUPS[fx.cup].name} ${E.CUP_ROUND_NAMES[fx.round]}` : `League, Division ${u.div}`;
  const where = fx.neutral? 'at a neutral ground' : fx.home? 'at home' : 'away';
  if (seen.club !== O.id || seen.name !== O.name || seen.grade !== R.grade || seen.scout !== 'Your scout: ' + TIERS[R.grade] || seen.where !== `${comp}, ${where}` || seen.euro !== (fx.type === 'euro')) bad.push(`heading: ${seen.name} | ${seen.where} | ${seen.scout}`);
  const want = wantRows(R); if (J(seen.order) !== J(want)) bad.push(`lines shown ${seen.order.join()} / wanted ${want.join()}`);
  const cards = ['public'].concat(R.grade >= 1? ['average'] : [], want.some(k => ['def', 'style', 'passing', 'later-p'].includes(k))? ['good'] : [], want.some(k => ['mentality', 'later-m', 'form'].includes(k))? ['excellent'] : []); if (J(seen.cards.map(c => c.k)) !== J(cards)) bad.push('cards ' + seen.cards.map(c => c.k).join());
  // CHANGED at Stage Q, Q-b5a (UI08; John, 16 December 2026: "Rather than separating the Scout Report into sections labelled Average, Good and Excellent, I would
  // prefer one consolidated report ... The scout's grade can be displayed once at the top"; and on its picture: "Please retain the relevant subject headings, remove
  // the individual grade headings and maintain all existing restrictions on what each scout can reveal"). This check used to require that each card named the grade
  // of scout it belonged to ("Average scout", "Good scout", "Excellent scout"). On his instruction the report is now one card whose sections carry their subject
  // headings and no grade, so the check requires exactly that: one card, every section inside it, each with its subject heading and nothing else in the heading,
  // and the grade said once, in the heading of the screen. Which sections and which lines a grade is given is checked just above and below, unchanged.
  if (seen.ones !== 1 || seen.cards.some(c => !c.inOne)) bad.push('the report is not one card with its sections inside it');
  if (seen.cards.some(c => c.who !== '' || c.head !== ({ public: 'What anyone can see', average: 'Form and strength', good: 'Lines and style', excellent: 'On the day' })[c.k])) bad.push('a section has the wrong heading, or names a grade of scout: ' + seen.cards.map(c => c.head).join(' | '));
  if ((seen.all.match(/\b(Useless|Average|Good|Excellent) scout\b/g) || []).some(x => !seen.notes.some(n => n.text.includes(x))) || (seen.all.match(/Your scout:/g) || []).length !== 1) bad.push('a grade of scout is named in the report itself, or the grade is not said exactly once at the top');
  if (R.table){ const t = R.table; if (!row.table.text.startsWith(`${ordinal(t.pos)} of ${t.of} in Division ${t.div}`) || !row.table.text.includes(`Played ${t.p}: won ${t.w}, drawn ${t.d}, lost ${t.l}. Goals ${t.gf}-${t.ga}, ${t.pts} point`)) bad.push('table: ' + row.table.text); } else if (row.table.text !== 'Plays abroad') bad.push('table abroad');
  if (R.last){ const L = R.last; if (!row.last.text.startsWith(`${L.gf > L.ga? 'Beat' : L.gf < L.ga? 'Lost to' : 'Drew with'} ${st.clubs[L.opp].name} ${L.gf}-${L.ga}`) || !row.last.text.includes(({ L: 'League', C: 'League Cup', F: 'FA Cup', E: 'Europe' })[L.comp] + ', ' + (L.neutral? 'on neutral ground' : L.home? 'at home' : 'away')) || (L.extra === 'aet') !== /after extra time/.test(row.last.text) || (!!L.extra && L.extra !== 'aet') !== /on penalties/.test(row.last.text)) bad.push('last week: ' + row.last.text); } else if (row.last && row.last.text !== 'No match') bad.push('last week, none');
  if (R.scorer){ if (!row.scorer.text.startsWith(name(R.scorer.id)) || !row.scorer.text.includes(`${R.scorer.goals} goal`)) bad.push('top scorer: ' + row.scorer.text); } else if (row.scorer && row.scorer.text !== 'Nobody has scored yet') bad.push('top scorer, none');
  { const k = row.known.text; if (R.human){ if (!/^Managed by /.test(k) || !/No telling how they will play/.test(k)) bad.push('known, human: ' + k); } else if (k !== (R.known? REPUTE[R.known.k][R.known.v + 1] : 'No one way of playing')) bad.push('known for: ' + k); }
  if (R.grade >= 1 && row.results && row.missing){ const F = R.results;
    if (F.length){ if (J(row.results.wdl) !== J(F) || row.results.label !== (F.length === 1? 'Last result' : 'Last ' + F.length) || row.results.aria !== F.map(x => `${WDL[x.r]} in the ${COMPS[x.c]}`).join(', ') || !/This season only/.test(row.results.text) || [...new Set(F.map(x => x.c))].some(c => !row.results.text.includes(COMPS[c]))) bad.push('last five: ' + row.results.text + ' ' + J(row.results.wdl)); }
    else if (!/^None on record yet/.test(row.results.text) || row.results.wdl) bad.push('last five, none: ' + row.results.text);
    if (R.missing.length){ if (R.missing.some(x => !row.missing.text.includes(name(x.id))) || (row.missing.text.match(/Injured, \d+ week/g) || []).length !== R.missing.filter(x => x.why === 'injured').length || (row.missing.text.match(/Suspended, \d+ match/g) || []).length !== R.missing.filter(x => x.why === 'suspended').length || R.missing.some(x => !row.missing.text.includes(`${x.why === 'injured'? 'Injured' : 'Suspended'}, ${x.weeks} `))) bad.push('missing: ' + row.missing.text); } else if (!/^Nobody/.test(row.missing.text)) bad.push('missing, none'); }
  const cmp = (k, v) => { if (!row[k] || row[k].cmp !== v || !row[k].text.startsWith(CMP[v + 1]) || !/your XI$/.test(row[k].text)) bad.push(`${k}: ${row[k] && row[k].text} (${v})`); };
  if (R.whole !== undefined) cmp('whole', R.whole); if (R.lines && row.def){ cmp('def', R.lines.def); cmp('mid', R.lines.mid); cmp('att', R.lines.att); }
  if (R.style && row.style && row.style.text !== `Passing: ${PASS[R.style.p + 1]}Pressing: ${PRESS[R.style.r + 1]}Shooting: ${SHOOT[R.style.s + 1]}`) bad.push('style: ' + row.style.text);
  if (R.passing && row.passing && (!row.passing.text.startsWith(PASS[R.passing.v + 1] + ' passing') || R.passing.answer !== !/Their usual way/.test(row.passing.text) || (R.passing.answer && (R.passing.v < 0) !== /They have more men in midfield than your formation/.test(row.passing.text)))) bad.push('passing: ' + row.passing.text);
  if (R.mentality !== undefined && row.mentality && !row.mentality.text.startsWith(MENT[R.mentality + 1])) bad.push('mentality: ' + row.mentality.text);
  if (R.form && row.form){ if (R.form.length? R.form.some(x => !row.form.text.includes(`${name(x.id)} ${st.players[x.id].pos} Average rating ${x.avg.toFixed(1)} over his last ${x.n}`)) || (row.form.text.match(/Average rating/g) || []).length !== R.form.length : !/^Nobody yet/.test(row.form.text)) bad.push('in form: ' + row.form.text); }
  for (const k of seen.order) if (row[k].tag !== TAGGED.includes(k)) bad.push(`"your XI" mark on ${k}: ${row[k].tag}`);
  const depends = TAGGED.some(k => seen.order.includes(k)); if (depends !== !!seen.dep || (seen.dep && (seen.dep.form !== form || !seen.dep.text.includes(`as picked now, in ${form}`) || (fx.type === 'euro') !== /your European eleven/.test(seen.dep.text)))) bad.push('the note of what depends on the eleven: ' + J(seen.dep));
  const notes = seen.notes.map(n => n.k), wantNotes = (R.human? ['private'] : []).concat(R.grade < 3? ['more'] : []); if (J(notes) !== J(wantNotes)) bad.push('notes ' + notes.join());
  return bad; };
const open = async (H, euro) => { const A = H.app(); A.S.oppo = null; A.go('home'); await H.sleep(8); await H.click(euro? '[data-a="oppo"][data-e="1"]' : '[data-a="oppo"]:not([data-e])', 10); return readScout(H); };
const ADVICE = /\b(should|recommend|suggest|advise|best plan|we would|you ought|try playing|play (short|direct|defensive|attacking|a high press))\b/i;

(async () => {
  // ---- 1. reached from Home, and back ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 19911129, userClub: 20 }); for (let w = 0; w < 13; w++){ pickAll(E, st); E.advanceWeek(st); unsack(st); } pickAll(E, st); st.clubs[20].staff.scout = 1; A.go('home'); await H.sleep(20);
    const b = q(H, '.card.fx [data-a="oppo"]'); ok(b.length === 1 && b[0].tagName === 'BUTTON' && T(b[0]) === 'Scout report' && !b[0].dataset.e, 'the Home screen has one Scout report button, a real button, in the next fixture\'s card');
    ok(/Known for pressing high\./.test(T(H.d.querySelector('.card.fx'))), 'beside what the fixture card has said since 1.8.0');
    b[0].click(); await H.sleep(20); const seen = readScout(H); ok(S.screen === 'oppo' && seen && seen.name === E.nextFixture(st).opp.name && /Scout report/.test(T(H.d.querySelector('h1'))), 'it opens the report on the next opponent');
    ok(T(H.d.querySelector('#act')) === 'Back', 'with Back the only button under it'); await H.click('[data-a="oppoback"]', 20); ok(S.screen === 'home', 'and Back returns to Home');
    A.go('squad'); await H.sleep(15); ok(q(H, '[data-a="oppo"]').length === 0, 'no other screen was given a way in: the Squad screen is as it was');
    S.oppo = { e: false, from: 'home' }; A.go('oppo'); await H.sleep(10); H.d.querySelector('[data-a="tab"][data-s="squad"],[data-a="nav"][data-s="squad"],#nav [data-s="squad"],#nav button:nth-child(2)').click(); await H.sleep(15); ok(S.screen !== 'oppo', 'the bar at the foot of the screen still leaves it');
    // a week with no match has no report to offer
    for (let w = 0; w < 1; w++){ pickAll(E, st); E.advanceWeek(st); unsack(st); } A.go('home'); await H.sleep(15); ok(E.nextFixture(st).type === 'none' && q(H, '[data-a="oppo"]').length === 0, 'in a week with no match there is no button'); S.oppo = { e: false, from: 'home' }; A.go('oppo'); await H.sleep(10); ok(/There is no match to report on/.test(H.text()), 'and nothing to report');
    A.go('help'); await H.sleep(15); const help = H.text(); ok(/Scout reports/.test(help) && /A report is never wrong, and a better scout says more, not something more accurate/.test(help) && /It does not say which plan to choose; that is yours to decide/.test(help) && /does not forecast how they will set up on the day/.test(help) && /His team and tactics are never reported/.test(help), 'How to play explains the reports: what each grade gives, that they are never wrong, that they do not choose for you, hot-seat and Europe'); ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 2. it tells the truth, at each grade, through a season ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 4712, userClub: 20 }); const u = st.clubs[20], season = st.season;
    let bad = [], reports = 0, cup = 0, neutral = 0, played = 0, planBad = 0, advice = 0, lower = 0, seenRows = new Set(), five = 0, comps = new Set(), missing = 0, answered = 0;
    while (st.season === season && st.userClub === 20){ pickAll(E, st); const fx = E.scoutFixture(st);
      if (fx){ if (fx.type === 'cup') cup++; if (fx.neutral) neutral++; let top = null;
        for (const g of [0, 1, 2, 3]){ u.staff.scout = g; const seen = g === (st.week % 4)? await open(H) : (S.oppo = { e: false, from: 'home' }, A.go('oppo'), await H.sleep(4), readScout(H)); const R = E.scoutReport(st, undefined, { fixture: fx }); reports++;
          const b = checkScout(seen, st, E, R, fx, u.formation || '4-4-2'); if (b.length && bad.length < 5) bad.push(`week ${st.week} grade ${g}: ${b.join('; ')}`); if (seen){ seen.order.forEach(k => seenRows.add(k)); if (ADVICE.test(seen.all)) advice++; if (g === 3) top = { seen, R }; }
          // nothing of a better scout's on a worse scout's screen
          if (seen && ((g < 1 && /Last \d|Missing|Weaker than|Stronger than|Level with/.test(seen.all)) || (g < 2 && /Defence|Midfield|Their style|Against you|Pressing:/.test(seen.all)) || (g < 3 && /Mentality|In form|Average rating/.test(seen.all)))) lower++; }
        if (top){ if (top.R.results.length === 5) five++; top.R.results.forEach(x => comps.add(x.c)); missing += top.R.missing.length; }
        const rs = E.advanceWeek(st); unsack(st); const m = rs.find(x => !x.euro && (x.home.id === 20 || x.away.id === 20));
        if (m && top && top.seen.rows.mentality){ played++; const t = m.home.id === 20? m.tA : m.tH; if (!top.seen.rows.mentality.text.startsWith(MENT[t.m + 1]) || !top.seen.rows.passing.text.startsWith(PASS[t.p + 1] + ' passing') || top.seen.rows.style.text.indexOf(`Pressing: ${PRESS[t.r + 1]}Shooting: ${SHOOT[t.s + 1]}`) < 0) planBad++; if (!/Their usual way/.test(top.seen.rows.passing.text)) answered++; } }
      else { E.advanceWeek(st); unsack(st); } }
    ok(bad.length === 0 && reports > 120, `${reports} reports through a season (${cup} cup ties, ${neutral} on neutral ground), at each of the four grades of scout: every line on the screen is the engine's report for that moment, and each grade shows exactly the lines it is given` + (bad.length? ' | ' + bad.join(' || ') : ''));
    ok(lower === 0, 'a worse scout\'s screen shows nothing of a better scout\'s: no results, absentees or comparison from a Useless scout, no lines or style from an Average one, no mentality or form from a Good one');
    ok(planBad === 0 && played > 30, `what the screen says a club will do is what it does: in ${played} matches the mentality, the passing, the pressing and the shooting it showed were the ones the club then played`);
    ok(['table', 'last', 'scorer', 'known', 'results', 'missing', 'whole', 'def', 'mid', 'att', 'style', 'passing', 'mentality', 'form'].every(k => seenRows.has(k)) && five > 25 && comps.size >= 2 && missing > 0, `every kind of line was seen, with a full last five in ${five} of them over ${comps.size} competitions and ${missing} players reported missing`);
    ok(advice === 0, 'it describes and never advises: no report of the season says what the manager should do or names a plan for him');
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 3. what depends on the manager's own eleven says so, and changes with it ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 19911129, userClub: 20 }); const u = st.clubs[20]; for (let w = 0; w < 13; w++){ pickAll(E, st); E.advanceWeek(st); unsack(st); } pickAll(E, st); u.staff.scout = 3;
    const a = await open(H), fx = E.scoutFixture(st); ok(a.dep && a.dep.form === '4-4-2' && /marks what is worked out against your eleven as picked now, in 4-4-2\. Change your team or formation and those lines change with it\./.test(a.dep.text), 'the report says what its marked lines were worked out against: the eleven picked now, in 4-4-2, and that they change with it');
    ok(TAGGED.every(k => a.rows[k] && a.rows[k].tag) && a.order.filter(k => !TAGGED.includes(k)).every(k => !a.rows[k].tag), 'the mark is on the six lines that depend on the manager\'s eleven (the side as a whole, the three lines, the passing against him, the mentality) and on no other');
    // through the screens: a different formation on the Squad screen, then back to the report
    await H.click('[data-a="oppoback"]', 10); A.go('squad'); await H.sleep(20); await H.click('[data-a="formation"][data-f="4-5-1"]', 20); await H.click('[data-a="autopick"]', 20); ok(u.formation === '4-5-1', 'the manager changes to 4-5-1 on the Squad screen');
    const b = await open(H), Rb = E.scoutReport(st, undefined, { fixture: fx }); ok(checkScout(b, st, E, Rb, fx, '4-5-1').length === 0 && b.dep.form === '4-5-1' && /in 4-5-1\./.test(b.dep.text), 'the report is now the engine\'s report against the new eleven, and names 4-5-1');
    ok(a.rows.passing.text !== b.rows.passing.text && /Their usual way/.test(a.rows.passing.text) && /Your formation has more men in midfield than theirs, and they will go over the top/.test(b.rows.passing.text) && /^Direct passing/.test(b.rows.passing.text), `the passing they will use against him has changed with his midfield ("${a.rows.passing.text}" became "${b.rows.passing.text}")`);
    // a much weaker eleven: the comparisons move
    const weakest = E.squadOf(st, u).filter(p => p.injury <= 0 && p.ban <= 0).sort((x, y) => x.skill - y.skill).slice(0, 11).map(p => p.id); st.userSel = weakest; const c = await open(H), Rc = E.scoutReport(st, undefined, { fixture: fx });
    ok(checkScout(c, st, E, Rc, fx, '4-5-1').length === 0 && (c.rows.whole.cmp !== b.rows.whole.cmp || ['def', 'mid', 'att'].some(k => c.rows[k].cmp !== b.rows[k].cmp)), `picking his weakest eleven moves the comparisons (their eleven was "${b.rows.whole.text}", now "${c.rows.whole.text}")`);
    const still = ['table', 'last', 'scorer', 'known', 'results', 'missing', 'style', 'form']; ok(still.every(k => a.rows[k].html === b.rows[k].html && b.rows[k].html === c.rows[k].html), 'and nothing that is not marked has moved: the table, last week, the top scorer, what they are known for, their results, who is missing, their style and their players in form are the same through all three');
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 4. a European opponent ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 19911129, userClub: 0 }); const u = st.clubs[0]; for (let w = 0; w < 4; w++){ pickAll(E, st); E.advanceWeek(st); unsack(st); } pickAll(E, st); u.staff.scout = 3; A.go('home'); await H.sleep(20);
    const fe = E.scoutEuroFixture(st), fl = E.scoutFixture(st); const bs = q(H, '.card.fx [data-a="oppo"]'); ok(fe && bs.length === 2 && !bs[0].dataset.e && bs[1].dataset.e === '1' && T(bs[1]) === 'Scout report: ' + fe.opp.short, 'in a week with a European tie the Home screen offers two reports, one for each opponent, the second named');
    let bad = []; for (const g of [0, 1, 2, 3]){ u.staff.scout = g; const seen = await open(H, true), R = E.scoutReport(st, undefined, { fixture: fe }); bad = bad.concat(checkScout(seen, st, E, R, fe, u.euroFormation || u.formation || '4-4-2')); if (seen.rows.mentality || seen.rows.passing) bad.push('a forecast at grade ' + g); }
    ok(bad.length === 0, 'the European report is the engine\'s at each grade, and at none does it forecast their passing or mentality' + (bad.length? ' | ' + bad.slice(0, 3).join(' || ') : ''));
    u.staff.scout = 3; const e1 = await open(H, true); ok(/^European Cup|^UEFA Cup|^Cup Winners/.test(e1.where) && /leg, (at home|away)$/.test(e1.where) && /your European eleven as picked now/.test(e1.dep.text), `it is headed as a European tie (${e1.where}) and says its comparisons are against the European eleven`);
    ok(e1.rows['later-p'] && /^Not forecast/.test(e1.rows['later-p'].text) && /played after your (league|cup) match this week/.test(e1.rows['later-p'].text) && e1.rows['later-m'] && /^Not forecast/.test(e1.rows['later-m'].text), 'where the two forecasts would be it says they are not made, and why: the tie is played after the week\'s other match');
    const l1 = await open(H); ok(l1.name === fl.opp.name && l1.rows.mentality && l1.rows.passing && !l1.rows['later-m'], 'while the league opponent of the same week is forecast as usual');
    // the European eleven is its own: changing it moves the European report and not the league one, and the other way round
    const weakest = E.squadOf(st, u).filter(p => p.injury <= 0 && p.ban <= 0).sort((x, y) => x.skill - y.skill).slice(0, 11).map(p => p.id), keepE = st.euroSel.slice(), keepL = st.userSel.slice();
    st.euroSel = weakest; const e2 = await open(H, true), l2 = await open(H); ok(TAGGED.slice(0, 4).some(k => e2.rows[k].cmp !== e1.rows[k].cmp) && J(l2.rows) === J(l1.rows), 'a weaker European eleven moves the European report\'s comparisons and leaves the league report alone');
    st.euroSel = keepE; st.userSel = weakest; const e3 = await open(H, true), l3 = await open(H); ok(J(e3.rows) === J(e1.rows) && TAGGED.slice(0, 4).some(k => l3.rows[k].cmp !== l1.rows[k].cmp), 'and a weaker league eleven moves the league report and leaves the European one alone'); st.userSel = keepL;
    u.euroFormation = '4-3-3'; st.euroSel = E.autoSelect(st, u, '4-3-3').map(x => x.p.id); const e4 = await open(H, true); ok(e4.dep.form === '4-3-3' && /in 4-3-3\./.test(e4.dep.text) && (await open(H)).dep.form === '4-4-2', 'each report names the formation of its own eleven');
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 5. hot-seat: another manager's club ----
  { const H = boot(); await H.start(['John', 'Ann']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 19911133, managers: ['John', 'Ann'] }); const clubs = st.managers.map(m => m.userClub); for (let w = 0; w < 7; w++){ pickAll(E, st); E.advanceWeek(st); unsack(st); } pickAll(E, st); E.saveCurrent(st); E.setCurrent(st, 0);
    const fx = E.scoutFixture(st); ok(fx && fx.opp.id === clubs[1], 'two managers meet in the league');
    let bad = [], shown = []; for (const g of [0, 1, 2, 3]){ st.clubs[clubs[0]].staff.scout = g; const seen = await open(H), R = E.scoutReport(st, undefined, { fixture: fx }); bad = bad.concat(checkScout(seen, st, E, R, fx, '4-4-2')); shown.push(seen);
      if (seen.order.some(k => !['table', 'last', 'scorer', 'known', 'results', 'missing', 'form'].includes(k)) || seen.dep || /your XI|Weaker than|Stronger than|Level with|Their style|Passing:|Pressing:|Shooting:|Mentality|Defensive|Attacking|Against you/.test(seen.all)) bad.push('something private at grade ' + g); }
    ok(bad.length === 0, 'of another human manager\'s club the screen shows, at every grade, only what is public: no comparison with his eleven, no style, no passing, no mentality, and no mark of anything worked out against yours' + (bad.length? ' | ' + bad.slice(0, 3).join(' || ') : ''));
    ok(shown.every(s => s.notes.some(n => n.k === 'private' && /have a manager of their own\. His team, his tactics and how his eleven compares with yours are never reported, whatever your scout's grade\./.test(n.text))) && /^Managed by Ann/.test(shown[3].rows.known.text), 'and it says so in words, naming his manager');
    ok(shown[1].notes.some(n => n.k === 'more' && n.text === 'An Excellent scout would add their players in form.') && shown[0].notes.some(n => n.k === 'more' && n.text === 'An Average scout would add their last five results and who is missing.') && !shown[3].notes.some(n => n.k === 'more'), 'what a better scout would add is stated truthfully for such a club: public things only');
    // whatever he does, the report is the same
    st.clubs[clubs[0]].staff.scout = 3; const before = (await open(H)).all, htmlBefore = H.d.querySelector('#main').innerHTML;
    E.withManager(st, 1, s => { E.setTactics(s, 'm', 1); E.setTactics(s, 'p', -1); E.setTactics(s, 'r', 1); E.setTactics(s, 's', 1); s.clubs[s.userClub].formation = '3-5-2'; s.userSel = E.autoSelect(s, s.clubs[s.userClub], '3-5-2').map(x => x.p.id).reverse().slice(0, 9); });
    const after = await open(H); ok(after.all === before && H.d.querySelector('#main').innerHTML === htmlBefore, 'he changes his plan, his formation and his eleven, and not a character of the report moves');
    // and from his side it is the same
    E.saveCurrent(st); E.setCurrent(st, 1); st.clubs[clubs[1]].staff.scout = 3; const his = await open(H), fx2 = E.scoutFixture(st); ok(fx2.opp.id === clubs[0] && his.name === st.clubs[clubs[0]].name && !his.dep && his.notes.some(n => n.k === 'private') && checkScout(his, st, E, E.scoutReport(st, undefined, { fixture: fx2 }), fx2, '3-5-2').length === 0, 'the other manager\'s report on the first is as closed');
    // a computer club is reported in full to the same managers
    E.saveCurrent(st); E.setCurrent(st, 0); pickAll(E, st); E.advanceWeek(st); unsack(st); pickAll(E, st); E.saveCurrent(st); E.setCurrent(st, 0); st.clubs[clubs[0]].staff.scout = 3; let full = null; for (let w = 0; w < 6 && !full; w++){ const f = E.scoutFixture(st); if (f && !E.isHuman(st, f.opp.id)) full = await open(H); else { pickAll(E, st); E.advanceWeek(st); unsack(st); pickAll(E, st); E.saveCurrent(st); E.setCurrent(st, 0); } }
    ok(full && full.rows.style && full.rows.mentality && full.dep && !full.notes.some(n => n.k === 'private'), 'while a computer club is reported in full to the same manager');
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 6. the last five results, and a game saved before they were kept ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 19911129, userClub: 20 }); const u = st.clubs[20]; for (let w = 0; w < 13; w++){ pickAll(E, st); E.advanceWeek(st); unsack(st); } pickAll(E, st); u.staff.scout = 1;
    const a = await open(H), fx = E.scoutFixture(st); ok(a.rows.results.wdl.length === 5 && a.rows.results.label === 'Last 5' && /^W ?Lge|^[WDL]/.test(a.rows.results.text) && /Oldest first\./.test(a.rows.results.text) && /This season only\./.test(a.rows.results.text), `the last five are shown as five letters, oldest first, each with its competition under it, and the line says which competitions and that it is this season only ("${a.rows.results.text}")`);
    ok(a.rows.results.aria && a.rows.results.aria.split(', ').length === 5 && /^(won|drew|lost) in the (league|League Cup|FA Cup|European cups)/.test(a.rows.results.aria), 'and are worded in full for a screen reader: ' + a.rows.results.aria);
    // an older saved game: no record of what it played before
    const old = JSON.parse(JSON.stringify(st)); delete old.form; const back = E.restore(old); A.S.state = back; back.clubs[20].staff.scout = 1; pickAll(E, back); const b = await open(H);
    ok(back.form === undefined && !b.rows.results.wdl && /^None on record yet/.test(b.rows.results.text) && /Their matches so far were played before results were kept\. They are recorded from this week on\./.test(b.rows.results.text), 'a game saved before results were kept shows none, and says that the matches so far were played before they were kept: nothing is invented');
    ok(checkScout(b, back, E, E.scoutReport(back, undefined, { fixture: E.scoutFixture(back) }), E.scoutFixture(back), '4-4-2').length === 0, 'the rest of its report is whole');
    E.advanceWeek(back); unsack(back); let c = null; for (let w = 0; w < 4 && !c; w++){ pickAll(E, back); if (E.scoutFixture(back)) c = await open(H); else { E.advanceWeek(back); unsack(back); } }
    ok(c && c.rows.results.wdl && c.rows.results.wdl.length >= 1 && c.rows.results.wdl.length < 5 && J(c.rows.results.wdl) === J(E.clubForm(back, c.club)) && /their earlier matches were played before results were kept/.test(c.rows.results.text), `and from the next week it shows the results really played since (${c && c.rows.results.wdl && c.rows.results.wdl.length}), saying that the earlier ones were before the record`);
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 8. reading changes nothing ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 19911129, userClub: 0 }); const u = st.clubs[0]; for (let w = 0; w < 4; w++){ pickAll(E, st); E.advanceWeek(st); unsack(st); } pickAll(E, st); u.staff.scout = 3; A.go('home'); await H.sleep(10);
    const before = J(st); for (let i = 0; i < 6; i++){ await open(H); await open(H, true); await H.click('[data-a="oppoback"]', 5); } ok(J(st) === before, 'opening both reports, six times over, and going back leaves the saved game exactly as it was'); }

  // ---- 9. the rules switches ----
  for (const sw of ['?rules=1.8', '?rules=1.7']){ const H = boot({ url: 'http://localhost/' + sw }); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const st = await seeded(H, { seed: 19911129, userClub: 0 }); for (let w = 0; w < 4; w++){ pickAll(E, st); E.advanceWeek(st); unsack(st); } pickAll(E, st); A.go('home'); await H.sleep(20);
    ok(q(H, '[data-a="oppo"]').length === 0 && !/Scout report/.test(H.text()) && st.form === undefined, `under ${sw} the Home screen has no Scout report button, in a week with two matches, and no results are kept`);
    S.oppo = { e: false, from: 'home' }; A.go('oppo'); await H.sleep(10); ok(/There is no match to report on/.test(H.text()) && !H.d.querySelector('.sct-h'), 'and the screen, if reached, reports nothing');
    A.go('help'); await H.sleep(15); ok(!/Scout reports/.test(H.text()), 'and How to play does not mention it'); ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  console.log(`${checks} checks, ${fails} failures`);
  console.log(fails? 'SCOUTING SCREEN TESTS FAILED' : 'SCOUTING SCREEN TESTS OK');
  process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
