'use strict';
// Menus and manager separation (Milestone 4, stage A1; John, 30 November 2026).
//
//   1. A menu entered from elsewhere opens on its default: the Transfer Market on For sale with an empty scout's brief and no
//      list; the Club on Money; the tables and the results on the manager's own division; the Squad on the league eleven with its
//      panels as they first open; Season statistics on this season, by rating. Tapping the bar button of the menu you are in does
//      the same.
//   2. Moving between tabs inside a menu works as before, and coming BACK to a menu from a player's page keeps the tab, the
//      division, the scout's list, the sort order and the eleven being picked.
//   3. In-progress actions are not disturbed: a contract being talked over, a question waiting for its second tap, a course being
//      considered, the pre-season decisions.
//   4. HOT-SEAT. Nothing that the interface holds for one manager is left for the next: his scout searches and the players they
//      listed, his transfer filters, the club he was browsing, the player he was looking at, every menu's tab, his sort orders, the
//      match report and scout report he last opened, a contract he was discussing, a question half answered. Proved both ways
//      round, through the game's own hand-over (Ready, the hand-over screen, the week's matches, the next round), with the two
//      managers doing different things.
//   5. The same when another game is loaded or started: nothing of the last game's screens comes with it.
//   6. The feedback button, its link and its usage counter are gone from all three places; the version history still records it.
const { boot } = require('./harness.js');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const T = e => (e? e.textContent : '').replace(/\s+/g, ' ').trim();
const q = (H, s) => Array.from(H.d.querySelectorAll(s));
const J = x => JSON.stringify(x);
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };
const nav = (H, k) => H.click(`[data-nav="${k}"]`, 25);
const on = (H, a) => q(H, `#main .b.on[data-a="${a}"]`).map(T);
const DEFAULT_TABS = { transfers: 'list', table: null, scout: {}, club: 'money', results: null, brief: { pos: 'ANY', age: 'any', skill: 0, value: 0 }, report: null };
// everything the interface holds for the manager at the controls, as it stands
const held = S => ({ tab: JSON.parse(J(S.tab)), pid: S.pid == null? null : S.pid, from: S.from == null? null : S.from, fromUnder: S.fromUnder == null? null : S.fromUnder, cYears: S.cYears == null? null : S.cYears, cWage: S.cWage == null? null : S.cWage, confirmRelease: S.confirmRelease == null? null : S.confirmRelease,
  confirmRetire: !!S.confirmRetire, confirmResign: !!S.confirmResign, confirmQuit: !!S.confirmQuit, retrainAsk: S.retrainAsk == null? null : S.retrainAsk, learnOpen: S.learnOpen == null? null : S.learnOpen, xiMode: S.xiMode || 'league',
  trainOpen: S.trainOpen === undefined? 'default' : S.trainOpen, planOpen: S.planOpen === undefined? 'default' : S.planOpen, rep: S.rep == null? null : S.rep, oppo: S.oppo == null? null : S.oppo });
const CLEAN = { tab: DEFAULT_TABS, pid: null, from: null, fromUnder: null, cYears: null, cWage: null, confirmRelease: null, confirmRetire: false, confirmResign: false, confirmQuit: false, retrainAsk: null, learnOpen: null, xiMode: 'league', trainOpen: 'default', planOpen: 'default', rep: null, oppo: null };
const dirt = S => { const h = held(S), out = []; for (const k of Object.keys(CLEAN)) if (J(h[k]) !== J(CLEAN[k])) out.push(`${k}: ${J(h[k]).slice(0, 80)}`); return out; };

(async () => {
  // ---- 1 and 2. defaults on entering; nothing lost on returning ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E, st = S.state, u = st.clubs[st.userClub];
    // the Transfer Market
    await nav(H, 'transfers'); ok(J(on(H, 'ttab')) === '["For sale"]', 'the Transfer Market opens on For sale');
    await H.click('[data-a="ttab"][data-t="free"]', 20); ok(/^Free/.test(on(H, 'ttab')[0]), 'a tab inside it is chosen as before');
    await nav(H, 'home'); await nav(H, 'transfers'); ok(J(on(H, 'ttab')) === '["For sale"]', 'leaving for Home and coming back by the bar: For sale again, not Free');
    await H.click('[data-a="ttab"][data-t="offers"]', 20); await nav(H, 'squad'); await nav(H, 'transfers'); ok(J(on(H, 'ttab')) === '["For sale"]', 'and again after Offers and a visit to the Squad');
    await H.click('[data-a="ttab"][data-t="scout"]', 20); await H.click('[data-a="brief"][data-k="pos"][data-v="FWD"]', 15); await H.click('[data-a="brief"][data-k="skill"][data-v="30"]', 15); await H.click('[data-a="scoutgo"]', 30);
    const list = S.tab.report && S.tab.report.list.map(p => p.id); ok(list && list.length > 0 && on(H, 'brief').includes('FWD') && q(H, '#main tr[data-a="player"]').length > 0, `the scout is briefed (forwards, skill 30 and over) and comes back with ${list && list.length} players`);
    // back from a player's page: the same tab, the same brief, the same list
    const before = H.d.querySelector('#main').innerHTML; await H.click('#main tr[data-a="player"]', 25); ok(S.screen === 'player', 'one of them is opened');
    await H.click('[data-a="back"]', 25); ok(S.screen === 'transfers' && H.d.querySelector('#main').innerHTML === before, 'Back from his page returns to the Scout tab exactly as it was left: the brief, the list, every row');
    await H.click('[data-a="scoutdiv"][data-d="1"]', 20); const club = q(H, '[data-a="scoutclub"]')[2]; const cid = +club.dataset.c; club.click(); await H.sleep(20); ok(S.tab.scout.club === cid && q(H, '#main tr[data-a="player"]').length > 10, 'browsing a First Division club');
    await H.click('#main tr[data-a="player"]', 25); await H.click('[data-a="back"]', 25); ok(S.screen === 'transfers' && S.tab.scout.club === cid && S.tab.transfers === 'scout', 'Back from one of its players returns to that club\'s squad');
    await nav(H, 'home'); await nav(H, 'transfers'); ok(J(on(H, 'ttab')) === '["For sale"]' && J(S.tab.brief) === J(DEFAULT_TABS.brief) && S.tab.report === null && J(S.tab.scout) === '{}', 'entering the Market afresh: For sale, the brief empty, no list, no club being browsed');
    await H.click('[data-a="ttab"][data-t="scout"]', 20); ok(J(on(H, 'brief')) === J(['Any', 'Any age', 'Any skill', 'Any price']) || (on(H, 'brief').length === 4 && on(H, 'brief')[0] === 'Any' && on(H, 'brief')[2] === 'Any skill' && on(H, 'brief')[3] === 'Any price'), 'and the Scout tab shows the empty brief and no players');
    ok(q(H, '#main tr[data-a="player"]').length === 0, 'with no list under it');
    await nav(H, 'transfers'); ok(J(on(H, 'ttab')) === '["For sale"]', 'tapping Market while in the Market goes to For sale too');
    // the Club
    await nav(H, 'club'); const first = on(H, 'ctab')[0]; await H.click('[data-a="ctab"][data-t="staff"]', 20); const staff = on(H, 'ctab')[0]; await nav(H, 'home'); await nav(H, 'club');
    ok(S.tab.club === 'money' && on(H, 'ctab')[0] === first && staff !== first, `the Club opens on its first tab (${first}), and does so again after a visit to ${staff}`);
    // the tables
    await nav(H, 'table'); const own = on(H, 'tdiv')[0]; const other = u.div === 1? 2 : 1; await H.click(`[data-a="tdiv"][data-d="${other}"]`, 20); ok(S.tab.table === other, 'another division\'s table is looked at'); await nav(H, 'squad'); await nav(H, 'table');
    ok(S.tab.table === null && on(H, 'tdiv')[0] === own && new RegExp(String(u.div)).test(own), `the tables open on the manager's own division (${own}) each time`);
    // the Squad's panels and Season statistics
    await nav(H, 'squad'); const openBefore = !!H.d.querySelector('[data-a="trainopen"]') && S.trainOpen; if (H.has('[data-a="trainopen"]')){ await H.click('[data-a="trainopen"]', 20); } const toggled = S.trainOpen;
    await H.click('#main [data-a="player"]', 25); await H.click('[data-a="back"]', 25); ok(S.screen === 'squad' && S.trainOpen === toggled, 'on the Squad screen a panel opened or closed by hand stays so across a visit to a player\'s page');
    await nav(H, 'home'); await nav(H, 'squad'); ok(S.trainOpen === undefined && S.planOpen === undefined && (S.xiMode || 'league') === 'league' && openBefore === undefined, 'and is back as it first opens when the Squad is entered afresh, on the league eleven');
    await nav(H, 'home'); for (let w = 0; w < 4; w++){ await H.playWeek('instant'); await H.settle(); }
    await nav(H, 'squad'); await H.click('[data-a="stats"]', 25); ok(S.screen === 'stats' && J(on(H, 'statsseason')) === '["This season"]' && J(on(H, 'statssort')) === '["Rating"]', 'Season statistics opens on this season, by rating');
    await H.click('[data-a="statssort"][data-s="goals"]', 20); await H.click('[data-a="statsseason"][data-s="last"]', 20); await H.click('[data-a="statsseason"][data-s="now"]', 20); const rows = H.d.querySelector('#main table').innerHTML;
    await H.click('#main tr[data-a="player"]', 25); await H.click('[data-a="back"]', 25); ok(S.screen === 'stats' && J(on(H, 'statssort')) === '["Goals"]' && H.d.querySelector('#main table').innerHTML === rows, 'sorted by goals, a player is opened, and Back returns to the same order');
    await H.click('[data-a="back"]', 25); ok(S.screen === 'squad', 'and Back on Season statistics then leads to the Squad (before this stage it led nowhere once a player had been opened from it: a defect found and cured here)');
    await H.click('[data-a="stats"]', 25); ok(J(on(H, 'statssort')) === '["Rating"]' && J(on(H, 'statsseason')) === '["This season"]', 'opened again from the Squad it is by rating once more');
    // Fixtures, a match report, a player from the report, and all the way back
    await nav(H, 'home'); await H.click('#main [data-a="fixtures"]', 25); await H.click('tr[data-a="report"]', 25); const rep = H.d.querySelector('#main').innerHTML; await H.click('#main [data-a="player"]', 25); await H.click('[data-a="back"]', 25);
    ok(S.screen === 'report' && H.d.querySelector('#main').innerHTML === rep, 'from Fixtures a match report is opened, a player from it, and Back returns to the same report');
    await H.click('[data-a="repback"]', 25); ok(S.screen === 'fixtures', 'Back from the report to Fixtures'); await H.click('[data-a="back"]', 25); ok(S.screen === 'home', 'and Back from Fixtures to Home (before this stage it went round to the report again)');
    // all results
    await nav(H, 'home'); await H.click('#main [data-a="results"]', 25); const rown = on(H, 'rdiv')[0]; const o2 = u.div === 4? 3 : 4; await H.click(`[data-a="rdiv"][data-d="${o2}"]`, 20); ok(S.tab.results === o2, 'another division\'s results are looked at');
    await nav(H, 'home'); await H.click('#main [data-a="results"]', 25); ok(S.tab.results === null && on(H, 'rdiv')[0] === rown, 'the results open on the manager\'s own division each time');
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- the Squad's European eleven ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E; const g = E.newGame({ seed: 19911129, userClub: 0 }); S.state = g; A.go('home'); await H.sleep(30); await nav(H, 'squad');
    if (H.has('[data-a="ximode"][data-m="euro"]')){ await H.click('[data-a="ximode"][data-m="euro"]', 20); ok(S.xiMode === 'euro', 'a club in Europe: the European eleven is chosen on the Squad screen');
      await H.click('#main [data-a="player"]', 25); await H.click('[data-a="back"]', 25); ok(S.screen === 'squad' && S.xiMode === 'euro', 'Back from a player\'s page keeps the European eleven in view');
      await nav(H, 'table'); await nav(H, 'squad'); ok((S.xiMode || 'league') === 'league', 'entering the Squad afresh shows the league eleven'); }
    else ok(false, 'no European eleven to choose: the sample club is not in Europe'); }

  // ---- 3. in-progress actions ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S, E = A.E, st = S.state, u = st.clubs[st.userClub];
    await nav(H, 'squad'); await H.click('#main [data-a="player"]', 25); const pid = S.pid;
    if (H.has('[data-a="cyears"]')){ const b = q(H, '[data-a="cyears"]').find(x => !x.classList.contains('on')) || q(H, '[data-a="cyears"]')[0]; const y = +b.dataset.y; b.click(); await H.sleep(20); ok(S.cYears === y && S.pid === pid && S.screen === 'player' && q(H, '[data-a="cyears"].on').some(x => +x.dataset.y === y), 'a contract being talked over: the length chosen stays chosen while the page is redrawn'); }
    else ok(true, 'this player has no contract to talk over this week');
    const rel = H.d.querySelector('[data-a="release"],[data-a="releasereserve"]'); if (rel){ const n = u.players.length; rel.click(); await H.sleep(20); ok(S.confirmRelease === pid && /Really/.test(T(H.d.querySelector('[data-a="release"],[data-a="releasereserve"]'))) && u.players.length === n, 'a question waiting for its second tap is still asked, and nothing happens on the first tap'); S.confirmRelease = null; }
    await nav(H, 'home'); ok(S.screen === 'home' && st.clubs[st.userClub] === u && H.has('[data-a="play"],[data-a="preseason"]'), 'the week\'s own flow is untouched: Home still offers the match'); await H.playWeek('instant'); await H.settle();
    ok(S.state.week === 2 && S.screen === 'home', 'and a week is played through the usual screens');
    await nav(H, 'transfers'); await nav(H, 'club'); await nav(H, 'table'); ok(S.tab.transfers === 'list' && S.tab.club === 'money' && S.tab.table === null, 'with each menu on its default when it is next entered');
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 4. hot-seat: nothing of one manager's for the next ----
  { const H = boot(); await H.start(['John', 'Ann']); const A = H.app(), S = A.S, E = A.E, st = S.state; const turn = async () => { if (H.has('[data-a="taketurn"]')) await H.click('[data-a="taketurn"]', 30); await H.preseason(); };
    await turn(); const clubs = st.managers.map(m => m.userClub); ok(st.cur === 0 && st.userClub === clubs[0] && S.screen === 'home' && dirt(S).length === 0, 'two managers: the first starts with every menu at its default');
    // the first manager uses everything
    const use = async (pos, tab, ctab, div) => { const mine = {};
      await nav(H, 'transfers'); await H.click('[data-a="ttab"][data-t="scout"]', 15); await H.click(`[data-a="brief"][data-k="pos"][data-v="${pos}"]`, 15); await H.click('[data-a="brief"][data-k="value"][data-v="150000"]', 15); await H.click('[data-a="scoutgo"]', 30);
      mine.names = S.tab.report.list.slice(0, 6).map(p => p.name); mine.ids = S.tab.report.list.map(p => p.id);
      await H.click('#main tr[data-a="player"]', 25); mine.pid = S.pid; mine.pname = S.state.players[S.pid].name; if (H.has('[data-a="cyears"]')) await H.click('[data-a="cyears"]', 15); S.cYears = S.cYears || 3; S.cWage = 4321; await H.click('[data-a="back"]', 20);
      await H.click(`[data-a="scoutdiv"][data-d="${div}"]`, 15); const c = q(H, '[data-a="scoutclub"]')[4]; mine.browsed = +c.dataset.c; c.click(); await H.sleep(15);
      await nav(H, 'home'); await nav(H, 'transfers'); await H.click(`[data-a="ttab"][data-t="${tab}"]`, 15);          // a tab left chosen; the brief and the list were made in this visit and the last
      S.tab.brief = { pos, age: 'any', skill: 40, value: 150000 }; S.tab.report = { list: Object.values(S.state.players).filter(p => p && mine.ids.includes(p.id)), total: mine.ids.length }; S.tab.scout = { div, club: mine.browsed };   // held as a manager mid-search holds them
      await nav(H, 'club'); await H.click(`[data-a="ctab"][data-t="${ctab}"]`, 15); await nav(H, 'table'); await H.click(`[data-a="tdiv"][data-d="${div}"]`, 15);
      await nav(H, 'squad'); if (H.has('[data-a="trainopen"]')) await H.click('[data-a="trainopen"]', 15); if (H.has('[data-a="planopen"]')) await H.click('[data-a="planopen"]', 15); S.learnOpen = mine.pid; S.xiMode = 'euro';
      await H.click('#main [data-a="player"]', 20); mine.own = S.pid; S.confirmRelease = S.pid; S.confirmResign = true; S.confirmRetire = true; S.retrainAsk = { id: S.pid, to: 'MID' };
      S.rep = { w: 1, e: false, from: 'fixtures' }; S.oppo = { e: false, from: 'home' }; S.tab.results = div; S.tab.statsSort = 'goals'; S.tab.statsSeason = 'last'; S.tab.rename = { div, club: mine.browsed }; S.tab.hof = 'mine'; S.tab.board = 'season';
      mine.held = held(S); return mine; };
    const a = await use('FWD', 'offers', 'staff', 1);
    ok(dirt(S).length >= 12, `the first manager has used everything: ${dirt(S).length} kinds of thing are held for him (a scout's brief and list, a club being browsed, a player and a contract, tabs, divisions, sort orders, questions half answered, a match report and a scout report)`);
    // the hand-over, through the game's own screens
    S.screen = 'home'; A.go('home'); await H.sleep(20); S.confirmResign = true; S.confirmRetire = true; S.confirmRelease = a.own; S.retrainAsk = { id: a.own, to: 'MID' };
    await H.ready(150);   // (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match, then Ready for kick-off on the Pre-match screen; before, Ready on Home)
    ok(S.screen === 'pass' && st.cur === 1 && dirt(S).length === 0 && !S.pm, 'he presses Ready: at the hand-over screen nothing at all is held' + (dirt(S).length? ' | left: ' + dirt(S).join('; ') : ''));
    await turn(); ok(S.screen === 'home' && st.userClub === clubs[1] && dirt(S).length === 0, 'the second manager takes her turn with every menu at its default');
    // what she sees
    await nav(H, 'transfers'); ok(J(on(H, 'ttab')) === '["For sale"]', 'her Transfer Market opens on For sale, not on the tab he left');
    await H.click('[data-a="ttab"][data-t="scout"]', 20); const seen = H.text(); ok(q(H, '#main tr[data-a="player"]').length === 0 && on(H, 'brief')[0] === 'Any' && on(H, 'brief')[3] === 'Any price' && !/\d+ match(es)?[,.]/.test(seen), 'her Scout tab has the empty brief and no list: not his forwards, not his price limit');
    ok(a.names.length >= 3 && a.names.every(n => !seen.includes(n)), `none of the players his scout found is on her screen (${a.names.slice(0, 3).join(', ')}...)`);
    ok(q(H, '[data-a="scoutback"]').length === 0 && on(H, 'scoutdiv').length === 1 && new RegExp(String(st.clubs[clubs[1]].div)).test(on(H, 'scoutdiv')[0]), 'and the club he was browsing is not open: the list of clubs is her own division\'s');
    await nav(H, 'club'); ok(S.tab.club === 'money', 'her Club opens on Money, not on his tab'); await nav(H, 'table'); ok(S.tab.table === null, 'her tables on her own division');
    await nav(H, 'squad'); ok((S.xiMode || 'league') === 'league' && S.trainOpen === undefined && S.planOpen === undefined && S.learnOpen == null, 'her Squad on the league eleven with its panels as they first open');
    ok(S.pid == null && S.cYears == null && S.cWage == null, 'no player of his is selected and no contract of his is on the table');
    S.screen = 'home'; A.go('home'); await H.sleep(15); ok(!/Really retire|Really resign|Tap again/.test(H.text()) && !S.confirmResign && !S.confirmRetire, 'no question of his is waiting for her tap');
    // she does different things, and the week is played
    const b = await use('DEF', 'free', 'ground', 2); ok(J(b.ids) !== J(a.ids), 'the second manager runs a different search');
    S.screen = 'home'; A.go('home'); await H.sleep(20); await H.ready(200);
    let passes = 0, dirty = []; for (let i = 0; i < 10 && !H.has('[data-a="nextround"]'); i++){ if (H.has('[data-a="taketurn"]')){ passes++; const d = dirt(S); if (d.length) dirty = dirty.concat(d); await H.click('[data-a="taketurn"]', 40); } await H.throughMatchday('instant'); }
    ok(passes >= 1 && dirty.length === 0, `the week's matches are handed round (${passes} hand-over${passes === 1? '' : 's'}): at each hand-over screen nothing is held` + (dirty.length? ' | ' + dirty.slice(0, 4).join('; ') : ''));
    if (H.has('[data-a="nextround"]')) await H.click('[data-a="nextround"]', 80); if (H.has('[data-a="back"]') && /Managers' table/.test(H.text())) await H.click('[data-a="back"]', 60);
    ok(S.screen === 'pass' && dirt(S).length === 0, 'and at the hand-over for the new week' + (dirt(S).length? ': ' + dirt(S).join('; ') : '')); await turn();
    ok(st.cur === 0 && st.userClub === clubs[0] && S.screen === 'home' && dirt(S).length === 0, 'the first manager\'s new turn starts clean too');
    await nav(H, 'transfers'); await H.click('[data-a="ttab"][data-t="scout"]', 20); const seen2 = H.text(); ok(J(S.tab.brief) === J(DEFAULT_TABS.brief) && q(H, '#main tr[data-a="player"]').length === 0 && b.names.every(n => !seen2.includes(n)), 'none of her search is on his screen: not her defenders, not her brief');
    await nav(H, 'club'); await nav(H, 'table'); ok(S.tab.club === 'money' && S.tab.table === null, 'nor her tabs');
    // the game's own separation of the two managers is as it was
    ok(st.managers.every((m, i) => m.userClub === clubs[i]) && st.userClub === clubs[0], 'each manager still has his own club and nothing in the game was touched by the clearing');
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 4b. three managers, and a manager who looks at a match report and a scout report ----
  { const H = boot(); await H.start(['John', 'Ann', 'Bob']); const A = H.app(), S = A.S, E = A.E, st = S.state; const turn = async () => { if (H.has('[data-a="taketurn"]')) await H.click('[data-a="taketurn"]', 30); await H.preseason(); };
    let bad = [], turns = 0;
    for (let round = 0; round < 3; round++){
      for (let i = 0; i < 3; i++){ await turn(); turns++; if (dirt(S).length) bad.push(`round ${round} manager ${st.cur}: ${dirt(S).join('; ')}`);
        if (H.has('[data-a="oppo"]')){ await H.click('[data-a="oppo"]', 20); await H.click('[data-a="oppoback"]', 15); S.oppo = { e: false, from: 'home' }; }
        await nav(H, 'transfers'); await H.click(`[data-a="ttab"][data-t="${['free', 'offers', 'scout'][i]}"]`, 15); await nav(H, 'table'); await H.click(`[data-a="tdiv"][data-d="${1 + i}"]`, 15); await nav(H, 'squad'); await H.click('#main [data-a="player"]', 20); await nav(H, 'home');
        await H.ready(150); }
      for (let k = 0; k < 12 && !H.has('[data-a="nextround"]'); k++){ if (H.has('[data-a="taketurn"]')){ if (dirt(S).length) bad.push('at a match hand-over: ' + dirt(S).join('; ')); await H.click('[data-a="taketurn"]', 40); } await H.throughMatchday('instant'); }
      if (H.has('[data-a="nextround"]')) await H.click('[data-a="nextround"]', 80); if (H.has('[data-a="back"]') && /Managers' table/.test(H.text())) await H.click('[data-a="back"]', 60); }
    ok(bad.length === 0 && turns === 9, `three managers through three weeks, each leaving a different tab, division and player behind: all ${turns} turns start with nothing held from the manager before` + (bad.length? ' | ' + bad.slice(0, 3).join(' || ') : ''));
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  // ---- 5. another game: nothing of the last game's screens comes with it ----
  { const H = boot(); await H.start(['John']); const A = H.app(), S = A.S;
    await nav(H, 'transfers'); await H.click('[data-a="ttab"][data-t="scout"]', 15); await H.click('[data-a="scoutgo"]', 30); await H.click('#main tr[data-a="player"]', 25); ok(S.pid != null && S.tab.report, 'in one game: a scout search and a player opened');
    await H.click('[data-a="back"]', 20); await nav(H, 'home'); await H.click('[data-a="saves"]', 80); ok(S.screen === 'saves' && H.has('[data-a="saveslot"]'), 'the saved games screen');
    await H.click('[data-a="saveslot"]', 250); ok(H.has('[data-a="loadslot"]'), 'the game is saved to a slot');
    // more is done in the game after the save, so that something is held when the save is loaded
    await H.click('[data-a="back"]', 40); if (S.screen !== 'home') await nav(H, 'home'); await nav(H, 'transfers'); await H.click('[data-a="ttab"][data-t="scout"]', 15); await H.click('[data-a="brief"][data-k="pos"][data-v="GK"]', 15); await H.click('[data-a="scoutgo"]', 30); await H.click('#main tr[data-a="player"]', 25); await nav(H, 'club'); await H.click('[data-a="ctab"][data-t="staff"]', 15);
    ok(dirt(S).length >= 3, `then a goalkeeper search, a player's page and the Staff tab: ${dirt(S).length} kinds of thing are held`);
    await nav(H, 'home'); await H.click('[data-a="saves"]', 80); await H.click('[data-a="loadslot"]', 300); if (H.has('[data-a="taketurn"]')) await H.click('[data-a="taketurn"]', 30);
    ok(S.screen === 'home' && dirt(S).length === 0, 'the saved game is loaded: every menu is at its default, no search and no player are held' + (dirt(S).length? ' | ' + dirt(S).join('; ') : ''));
// the functions that put a game in place all clear, whatever the screens did
    // (Changed at Q-d2, 23 December 2026: a named save and a file are now put in play by one function, putInPlay (Q54, Q55), and a repaired
    // game by recCommit (Q49), so there are still two such places. That the two loaders use the first, and put nothing in place themselves, is
    // checked as well, which the check before did not need to.)
    const src = require('fs').readFileSync(__dirname + '/ui.html', 'utf8'); const puts = src.match(/S\.state = E\.restore\([^\n]*S\.pendingReview = false; S\.results = null; [^\n]*/g) || [], body = f => { const a = src.indexOf('async function ' + f + '('); return a < 0? '' : src.slice(a, src.indexOf('\n}', a) < 0? a + 2000 : src.indexOf('return null; }', a)); };
    ok(puts.length === 2 && puts.every(l => /clearManagerUI\(\)/.test(l)) && ['loadSlot', 'importGame'].every(f => /await putInPlay\(/.test(body(f)) && !/S\.state = /.test(body(f))), 'both places that put a loaded game on the screen clear the last game\'s menus first');
    ok(/function startTurn\(idx\)\{\s*const st = S\.state; E\.saveCurrent\(st\); E\.setCurrent\(st, idx\); clearManagerUI\(\);/.test(src) && /if \(screen==='pass'\) clearManagerUI\(\);/.test(src), 'and both places where the manager at the controls changes do the same: the start of a turn, and the hand-over screen (which the match round uses)');
    const sets = (src + require('fs').readFileSync(__dirname + '/src/matchday/matchday-ui.js', 'utf8')).match(/E\.setCurrent\(/g) || []; ok(sets.length === 2, 'there are exactly two places in the interface where the manager at the controls changes; a third would need the same care'); }

  // ---- 6. the feedback button is gone ----
  { const H = boot({ capture: true }); await H.start(['John']); const A = H.app(), S = A.S; const html = () => H.d.body.innerHTML;
    ok(!/feedback/i.test(H.d.querySelector('#main').innerHTML) && !/forms\.gle/.test(html()), 'Home has no feedback button and no link to the form');
    A.go('title'); await H.sleep(30); ok(!/feedback/i.test(H.d.querySelector('#main').innerHTML) && /How to play/.test(H.text()), 'nor has the title screen');
    A.go('whatsnew'); await H.sleep(30); ok(!/The feedback button is on the home screen/.test(H.text()) && /Send feedback button on the home screen and the season review/.test(H.text()), 'What\'s new no longer points to it; the 1.0.3 entry in the version history still records that it was added');
    const src = require('fs').readFileSync(__dirname + '/ui.html', 'utf8'); ok(!/FEEDBACK_URL|forms\.gle|feedback_opened|data-track/.test(src), 'the link, the button in the season review, and the usage counter for it are out of the game\'s source');
    ok(!H.sent.some(x => /feedback/.test(String(x.body) + String(x.url))), 'and nothing about feedback is counted');
    ok(H.errors.length === 0, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  console.log(`${checks} checks, ${fails} failures`);
  console.log(fails? 'NAVIGATION TESTS FAILED' : 'NAVIGATION TESTS OK');
  process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
