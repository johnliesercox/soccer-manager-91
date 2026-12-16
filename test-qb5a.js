'use strict';
// Stage Q, Q-b5a: the interface cleanup, information and navigation John asked for on 16 December 2026 (his list, kept word for word
// in MATCHDAY-STAGE-Q-B5-BRIEF.md, and his decisions of 13:42 the same day). Screens only: no rule, no result and no saved game is
// touched by any of it (the engine file is not changed; test-presentation-only.js holds that). This suite holds the screens to what
// he asked, item by item, in the customer game as built:
//   UI01  the page is dark, with the game's name on it, from the first thing the browser draws; nothing waits and nothing is delayed
//   UI02  no line under the title screen's buttons; the version, the acknowledgement and the club names are under About the game
//   UI03  no update notice on Home; What's new stays on the title screen
//   UI05  Fixtures and Results: how a match was settled is written beside its score (AET, Pens), a final is Neutral, no footnote
//   UI06  Results: every match of the week with its recorded attendance, with comma separators, in every division
//   UI07  Results: the manager's own result opens its report, and Back returns to Results on the same division
//   UI11  SK / POT over every table of players, the legend under it, and who may see a potential exactly as before
//   UI12  the scout's brief takes a maximum of the manager's own, and the four it had are still there
//   UI15  a top scorer opens his page, and Back returns to the same division's table
//   UI19  the ticket price: no advice and no suggested price; the going rate, the gate and the receipts as figures
//   UI20  the crowds: no verdict; projected support as a figure and the percentage beside the bar
//   UI23  the match report has no Penalties and free kicks card (test-match-reports-ui.js holds the report to its record)
//   Q14   the report's note beside a man who played out of his own line states his own position, which cannot have changed
//   D11   the lines of advice he listed are gone, and the controls and the facts beside them are still there
// And, from his review of the checkpoint (16 December, 18:32): the two reworded lines of the Scout tab and Q34 (a table of players
// with a Buy button that is wider than its card puts the button under the price); UI24, the Home crowds view on League tables.
// UI08, the consolidated scout report, is held by test-scouting-ui.js, which reads the report at every grade through a season.
const fs = require('fs'), path = require('path');
const { boot } = require('./harness.js');
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL', m); } };
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const seeded = seed => w => { let s = seed >>> 0; w.Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const T = e => e? e.textContent.replace(/\s+/g, ' ').trim() : '';

(async () => {
  try {
    // ---------------- UI01, in the files as built
    for (const f of ['soccer-manager-91.html', 'index.html']){ const html = read(f), i = html.indexOf('<body'), j = html.indexOf('<script>', i), big = html.indexOf('<script>', j + 10), first = html.slice(i, big);
      ok(/^<body class="pd">/.test(html.slice(i)), `${f}: the page is in the Premium Dark look before any script has run`);
      ok(/<script>if\(\/\[\?&\]classic\\b\/\.test\(location\.search\)\)document\.body\.className='';else document\.documentElement\.style\.background='#07131E';<\/script>/.test(first), `${f}: one line sets the page's own background dark (and takes the look off again for ?classic)`);
      ok(!/setTimeout|setInterval|requestAnimationFrame|animation|transition/.test(first.replace(/<!--[\s\S]*?-->/g, '')), `${f}: nothing in the first paint waits, counts or animates: no delay is introduced`);
      ok(first.includes(`<main id="main" tabindex="-1" data-s="title" data-w="n"><div class="title"><div class="logo">Soccer<br>Manager <span>'91</span></div><div class="sub">Four divisions. Sixteen players. One overdraft.</div></div></main>`), `${f}: the game's name and its line are on the page from the start, where the title screen has them`);
      ok(['<header id="hdr" style="display:none">', '<nav id="nav" style="display:none">', '<div class="action" id="act" style="display:none">'].every(x => first.includes(x)), `${f}: the header, the menu and the action bar are not drawn until a screen asks for them`);
      ok(/<meta name="theme-color" content="#07131E">/.test(html) && /"background_color": "#07131E"/.test(read('manifest.webmanifest')), `${f}: the browser's own colour and the installed game's opening colour are the same dark`); }

    const H = boot({ pre: seeded(19911216) }); await H.sleep(120); const A = H.app(), S = A.S, E = A.E, d = H.d;
    // ---------------- UI01 and UI02, on the title screen
    ok(d.body.classList.contains('pd') && S.screen === 'title' && T(d.querySelector('#main .title .logo')) === "SoccerManager '91" && T(d.querySelector('#main .title .sub')) === 'Four divisions. Sixteen players. One overdraft.', 'the title screen draws the same name and line the page started with');
    ok(d.querySelector('#hdr').style.display === 'none' && d.querySelector('#nav').style.display === 'none', 'and has no header or menu, as before');
    { const t = H.text(); ok(!/Version|tribute|Real club names|usage counts/i.test(t), 'UI02: the title screen has no line under its buttons (no version, acknowledgement, club names or usage counts): ' + t.slice(-90));
      ok(['setup', 'hof', 'whatsnew', 'help', 'saves'].every(a => H.has(`[data-a="${a}"]`)) && /What's new \(updated\)/.test(t), 'its buttons are all there, What\'s new with its mark'); }
    await H.click('[data-a="help"]', 60);
    { const t = H.text(), hs = Array.from(d.querySelectorAll('#main h2')).map(T);
      ok(hs.includes('About the game') && hs.includes('Usage counts') && hs.indexOf('About the game') > hs.indexOf('Usage counts'), 'UI02: How to play has an About the game section, after Usage counts');
      ok(t.includes(`Soccer Manager '91, version ${A.version}. A tribute to the 1991 Amiga original. Real club names belong to their clubs.`), 'it gives the version, the acknowledgement and the note on club names, in the words the title screen had');
      ok(/What the game sends, and how to switch it off, is under Usage counts/.test(t), 'and points to Usage counts for what the game sends'); }
    await H.click('[data-a="title"]', 60);

    // ---------------- a game: Division 4, a few weeks played by the page's own engine
    await H.start(['John']); await H.preseason(); const st = S.state, u = st.clubs[st.userClub];
    const pick = () => { st.userSel = E.autoSelect(st, u, u.formation).map(x => x.p.id); st.euroSel = st.userSel.slice(); };
    const week = () => { pick(); E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } };
    // ---------------- UI03 and D11.5, on Home
    A.go('home'); await H.sleep(30);
    { const t = H.text(); ok(!H.has('#main [data-a="whatsnew"]') && !/See what's new|has been updated|new version/i.test(t), 'UI03: Home has no update notice and no What\'s new button');
      ok(/This week/.test(t), 'its This week section is there'); }
    for (let i = 0; i < 3; i++) week(); pick(); A.go('home'); await H.sleep(30);

    // ---------------- UI05 and UI06 on a cup week's results: how each tie was settled, from its record, and its crowd
    { let guard = 0; while (!(st.lastWeekInfo && st.lastWeekInfo.type === 'cup' && st.lastSlim.some(m => m.extra)) && guard++ < 30) week(); pick(); A.go('home'); await H.sleep(30); await H.click('[data-a="results"]', 60);
      const want = st.lastSlim.filter(m => !m.euro), rows = Array.from(d.querySelectorAll('#main .kv.rs:not(.hd)')).slice(0, want.length); let n = 0, tags = 0, atts = 0, seen = {};
      want.forEach((m, i) => { const r = rows[i]; if (!r) return; n++; const score = T(r.children[1]), tag = !m.extra? '' : m.extra === 'aet'? ' AET' : ' Pens'; if (score === `${m.gH}-${m.gA}${tag}`){ tags++; seen[tag.trim() || 'none'] = 1; } if (T(r.querySelector('.att')) === (m.att > 0? E.fmt(m.att) : '')) atts++; });
      ok(st.lastWeekInfo.type === 'cup' && n === want.length && n > 8 && tags === n && seen.none && (seen.AET || seen.Pens), `UI05: a cup week's results say how each tie was settled, from its record (${n} ties: ${Object.keys(seen).join(', ')})`);
      ok(atts === n, `UI06: and each has its recorded attendance (${atts} of ${n})`);
      ok(!/\*/.test(H.text()) && !/after extra time or penalties/.test(H.text()), 'no asterisk and no footnote on the Results screen');
      guard = 0; while (st.lastWeekInfo.type !== 'league' && guard++ < 10) week(); pick(); A.go('home'); await H.sleep(30); }

    // ---------------- UI06 and UI07: the Results screen
    await H.click('[data-a="results"]', 60);
    { const info = st.lastWeekInfo; ok(S.screen === 'results' && info && info.type === 'league', 'the Results screen, on a league week');
      let all = 0, right = 0, own = 0;
      for (const dv of [1, 2, 3, 4]){ await H.click(`[data-a="rdiv"][data-d="${dv}"]`, 40); const want = st.lastSlim.filter(m => m.div === dv), rows = Array.from(d.querySelectorAll('#main .kv.rs:not(.hd)'));
        if (rows.length !== want.length){ ok(false, `Division ${dv}: ${rows.length} rows for ${want.length} matches`); continue; }
        want.forEach((m, i) => { all++; const r = rows[i], att = T(r.querySelector('.att')); if (att === E.fmt(m.att) && m.att > 0 && /^\d{1,3}(,\d{3})*$/.test(att) && r.lastElementChild.classList.contains('att')) right++;
          const mine = m.h === u.id || m.a === u.id; if (mine){ own++; ok(r.classList.contains('tap') && r.dataset.a === 'report' && +r.dataset.w === info.week && r.querySelector('.wrap').classList.contains('hot') && r.getAttribute('role') === 'button' && r.tabIndex === 0, 'UI07: the manager\'s own result can be opened, keeps its highlight, and can be reached from the keyboard'); }
          else if (r.classList.contains('tap') || r.dataset.a) ok(false, 'another club\'s result can be opened'); });
        ok(T(d.querySelector('#main .kv.rs.hd .att')) === 'Crowd', `Division ${dv}: the column says what it is`); }
      ok(all === st.lastSlim.filter(m => !m.euro).length && right === all && all === 32, `UI06: every match of the week has its own recorded attendance on the right, with comma separators (${right} of ${all}, in all four divisions)`);
      ok(own === 1, 'the manager\'s own match is in the list once');
      // UI07: open it from another division's tab chosen first, and come back to the same place
      await H.click(`[data-a="rdiv"][data-d="2"]`, 40); await H.click(`[data-a="rdiv"][data-d="${u.div}"]`, 40); await H.click('#main .kv.rs.tap', 60);
      const R = E.matchReport(st, info.week, false); ok(S.screen === 'report' && R && /Match report/.test(H.text()) && H.text().includes(`League, week ${info.week}`), 'UI07: it opens that week\'s match report');
      await H.click('[data-a="repback"]', 60); ok(S.screen === 'results' && S.tab.results === u.div && H.has('#main .kv.rs.tap'), 'Back returns to the Results screen, on the same division');
      await H.click(`[data-a="rdiv"][data-d="1"]`, 40); ok(!H.has('#main .kv.rs.tap') && !/Tap your match/.test(H.text()), 'a division the manager is not in has nothing to open and no hint');
      await H.click('[data-a="back"]', 60); ok(S.screen === 'home', 'and the screen\'s own Back still goes where it went'); }

    // ---------------- UI05: Fixtures. The marks are read from the record; each is shown here on a real result of this game
    { A.go('home'); await H.sleep(20); await H.click('[data-a="fixtures"]', 60); let t = H.text();
      ok(!/after extra time or penalties|N is a neutral ground/.test(t) && /Tap a match you have played for its report\./.test(t), 'UI05: Fixtures has no footnote about the asterisk or N, and keeps its line about reports');
      const w0 = +Object.keys(st.userResults)[0], r = st.userResults[w0], keep = Object.assign({}, r), cell = () => T(d.querySelector(`#main tr[data-w="${w0}"]:not([data-e]) td:last-child`)), where = () => T(d.querySelector(`#main tr[data-w="${w0}"]:not([data-e]) td:nth-child(4)`));
      const base = `${r.gF}-${r.gA}`; ok(cell() === base && /^[HA]$/.test(where()), `a match settled in ninety minutes has its score and nothing else (${cell()}), home or away as H or A`);
      r.extra = 'aet'; A.render(); ok(cell() === base + ' AET', `a match settled in extra time says so beside its score: "${cell()}"`);
      r.extra = 'pens-H'; A.render(); ok(cell() === base + ' Pens', `and one settled on penalties: "${cell()}"`);
      r.cup = 'fa'; r.round = 5; A.render(); ok(where() === 'Neutral' && /Final/.test(T(d.querySelector(`#main tr[data-w="${w0}"]:not([data-e]) td:nth-child(2)`))), 'a final is at a Neutral ground, in that word');
      ok(!/\d\*/.test(H.text()) && !d.querySelector('#main table').textContent.includes('*'), 'and no asterisk is left on the screen');
      Object.assign(r, keep); for (const k of Object.keys(r)) if (!(k in keep)) delete r[k]; A.render(); ok(cell() === base, 'the record is as it was'); }

    // ---------------- UI15: a top scorer opens his page, and Back returns to the same division's table
    { A.go('home'); await H.sleep(20); await H.click('[data-nav="table"]', 60); await H.click('[data-a="tdiv"][data-d="3"]', 40);
      const rows = Array.from(d.querySelectorAll('#main tr[data-a="player"]')); ok(rows.length >= 5 && rows.length <= 10 && rows.every(r => r.classList.contains('tap') && st.players[+r.dataset.id] && st.clubs[st.players[+r.dataset.id].club].div === 3), `UI15: each top scorer of the division shown can be opened (${rows.length} of them)`);
      const id = +rows[0].dataset.id, p = st.players[id]; rows[0].click(); await H.sleep(60);
      ok(S.screen === 'player' && S.pid === id && H.text().includes(p.name) && H.has('[data-a="bid"]'), 'it is the game\'s own player page, with its offer');
      ok(E.canSeePot(st, p) || !/▲/.test(H.text()), 'the scouting rule decides what is shown of him, as on every player page');
      await H.click('[data-a="back"]', 60); ok(S.screen === 'table' && S.tab.table === 3 && H.has('[data-a="tdiv"][data-d="3"].on'), 'Back returns to the league table, on the division that was being looked at'); }

    // ---------------- UI11: SK / POT, its legend, and who may see a potential
    { const weakest = E.squadOf(st, u).slice().sort((a, b) => a.skill - b.skill)[0]; if (!E.freeAgentsList(st).length){ const err = E.releasePlayer(st, weakest.id); ok(!err && E.freeAgentsList(st).length > 0, 'a player released by the game\'s own rule is on the free transfer list' + (err? ': ' + err : '')); } pick(); }
    { const heads = () => Array.from(d.querySelectorAll('#main th.skh')).map(T), legend = () => T(d.querySelector('#main .potl'));
      const marks = () => { let n = 0, bad = 0; for (const tr of d.querySelectorAll('#main tr[data-id], #main tr[data-a="toggle"]')){ const id = +(tr.dataset.id || tr.dataset.p), p = st.players[id]; if (!p) continue; const cell = tr.querySelector('.sk'); if (!cell) continue; n++; const want = E.canSeePot(st, p) && p.pot > p.skill? `${p.skill} ▲${p.pot - p.skill}` : String(p.skill); if (T(cell) !== want) bad++; else if (/▲/.test(want) && !cell.querySelector('.mark.up')) bad++; } return [n, bad]; };
      const look = async (name, open, min) => { await open(); await H.sleep(40); const h = heads(), [n, bad] = marks(), l = legend();
        ok(h.length === 1 && h[0] === 'SK / POT', `UI11, ${name}: the column is headed SK / POT`); ok(n >= (min || 1) && bad === 0, `UI11, ${name}: each player's skill, and his potential increase where the scout may see it, exactly as the rule allows (${n} players)`);
        return l; };
      for (const grade of [0, 1, 3]){ u.staff.scout = grade; A.go('home'); await H.sleep(20);
        const l1 = await look(`Squad (scout ${grade})`, () => H.click('[data-nav="squad"]', 40), 15);
        ok(grade === 0? l1 === "Potential skill increase is not shown for these players. It depends on your scout's grade (yours is Useless)." && !H.text().includes('▲') && !H.has('#main .mark.up') : l1 === '▲ Potential skill increase.', `UI11: the legend under the Squad (scout ${grade}): "${l1}"`);
        ok(!/Hire a scout to see/i.test(H.text()), 'D11: no advice to hire a scout');
        const l2 = await look(`Market, for sale (scout ${grade})`, async () => { await H.click('[data-nav="transfers"]', 40); await H.click('[data-a="ttab"][data-t="list"]', 40); });
        ok((grade >= 2) === (l2 === '▲ Potential skill increase.'), `UI11: the legend under the For sale list follows the scout's grade (scout ${grade}): "${l2}"`);
        await look(`Market, free transfers (scout ${grade})`, () => H.click('[data-a="ttab"][data-t="free"]', 40)); }
      u.staff.scout = 2; A.go('home'); await H.sleep(20); await H.click('[data-nav="transfers"]', 40); await H.click('[data-a="ttab"][data-t="scout"]', 40);
      // ---------------- UI12: the brief's own maximum
      { const vals = () => Array.from(d.querySelectorAll('#main [data-a="brief"][data-k="value"]')).map(b => [b.dataset.v, T(b), b.classList.contains('on')]);
        ok(JSON.stringify(vals().map(x => x[0])) === JSON.stringify(['0', '50000', '150000', '500000', 'custom']) && vals()[4][1] === 'Custom' && !H.has('#briefmax'), 'UI12: the brief keeps its four prices and adds Custom; no box until it is chosen');
        await H.click('[data-a="brief"][data-k="value"][data-v="custom"]', 40); ok(H.has('#briefmax') && vals()[4][2] && vals().filter(x => x[2]).length === 1 && /Enter your own maximum\. The search goes by a player's valuation\./.test(H.text()), 'choosing Custom opens a box for a figure, and says what the figure is measured against');
        d.querySelector('#briefmax').value = '250,000'; await H.click('[data-a="briefmax"]', 40); ok(S.tab.brief.value === 250000 && S.tab.brief.custom === true && /Players valued up to £250,000\./.test(H.text()), 'a figure typed with commas is taken as pounds: £250,000');
        const before = JSON.stringify([st.week, u.balance, Object.keys(st.players).length]); await H.click('[data-a="scoutgo"]', 80);
        const got = (st.scoutReport || []).map(id => st.players[id]).filter(Boolean);
        ok(got.length > 0 && got.every(p => p.value <= 250000), `the search returns only players valued at or under it (${got.length} found, dearest £${Math.max(0, ...got.map(p => p.value)).toLocaleString('en-GB')})`);
        ok(JSON.stringify([st.week, u.balance, Object.keys(st.players).length]) === before, 'and changes nothing else in the game');
        await look('Scout search results', async () => {});
        d.querySelector('#briefmax').value = '90000'; await H.click('[data-a="scoutgo"]', 80); ok(S.tab.brief.value === 90000 && (st.scoutReport || []).map(id => st.players[id]).filter(Boolean).every(p => p.value <= 90000), 'a figure typed and searched at once, without pressing Set, is the figure searched');
        await H.click('[data-a="brief"][data-k="value"][data-v="150000"]', 40); ok(!H.has('#briefmax') && S.tab.brief.value === 150000 && S.tab.brief.custom === false, 'one of the four prices chosen again closes the box and is the price');
        await H.click('[data-a="brief"][data-k="value"][data-v="custom"]', 40); d.querySelector('#briefmax').value = ''; await H.click('[data-a="briefmax"]', 40); ok(S.tab.brief.value === 0 && /Enter your own maximum/.test(H.text()), 'an empty box is no limit, and says so'); }
      // a club's squad browsed from the Scout tab
      const other = st.clubs.find(c => c.div === u.div && c.id !== u.id); S.tab.scout = Object.assign(S.tab.scout || {}, { club: other.id }); A.render(); await H.sleep(30);
      if (H.has('#main th.skh')) await look('a club\'s squad from the Scout tab', async () => {}, 14); else ok(false, 'could not open a club\'s squad from the Scout tab');
      ok(!/\.sk\{[^}]*row-reverse/.test(read('soccer-manager-91.html')) && /body\.pd \.sk\{display:inline-flex;flex-direction:row;/.test(read('soccer-manager-91.html')), 'UI11: the skill is drawn first and the potential increase after it, in the order of the heading (the look no longer turns the two round)');
      { u.staff.scout = 3; A.go('home'); await H.sleep(20); await H.click('[data-nav="transfers"]', 40); await H.click('[data-a="ttab"][data-t="list"]', 40); const cells = Array.from(d.querySelectorAll('#main table .sk')), withUp = cells.filter(c => c.querySelector('.up')), empty = cells.filter(c => c.querySelector('.upx'));
        ok(cells.length > 0 && withUp.length > 0 && withUp.length + empty.length === cells.length && cells.every(c => c.children.length === 1 && c.firstChild.nodeType === 3) && empty.every(c => T(c.querySelector('.upx')) === '' && c.querySelector('.upx').getAttribute('aria-hidden') === 'true'), `UI11: in a table that shows an increase, every player's skill comes first and a player without an increase has its place left empty, so the skills stand in a column (${withUp.length} with, ${empty.length} without)`);
        u.staff.scout = 0; A.render(); await H.sleep(20); ok(!H.has('#main .upx') && !H.has('#main .up'), 'and a table that shows no increase for anybody has no such place: it is as it was'); u.staff.scout = 2; }
      ok(read('soccer-manager-91.html').split('<th class="n skh">SK / POT</th>').length - 1 === 8 && !/<th class="n">Sk<\/th>/.test(read('soccer-manager-91.html')), 'all eight tables of players in the game carry the same heading, and none the old one'); }

    // ---------------- UI19, UI20 and D11.3, D11.4: the Ground screen
    { u.staff.scout = 1; for (let i = 0; i < 4; i++) week(); pick(); A.go('home'); await H.sleep(20); await H.click('[data-nav="club"]', 60); await H.click('[data-a="ctab"][data-t="ground"]', 60);
      const t = H.text(), a = E.ticketAdvice(st, u), g = E.gateSummary(st, u), fmtP = p => '£' + (Number.isInteger(p)? p : p.toFixed(2));
      const kv = {}; for (const r of d.querySelectorAll('#main .kv')) kv[T(r.children[0])] = T(r.children[1]);
      ok(/Ticket price: £/.test(t), 'the Ground screen, with its ticket price: ' + t.slice(0, 60));
      ok(!/\(suggested\)|Use £|Dearer tickets thin the crowd|You could charge|leaving money|pricing people out|about right|worth trying/i.test(t) && d.querySelectorAll('#main [data-a="ticket"]').length === 4, 'UI19: no advice on the price, no suggested price and no button to take one; the four price steps are there');
      ok(kv['Typical gate at this price'] === E.fmt(a.gateNow) && kv['Gate receipts at this price'] === `£${E.fmt(a.revenueNow)} a game`, `the gate and the receipts at the price chosen are given as figures (${kv['Typical gate at this price']}; ${kv['Gate receipts at this price']})`);
      ok(kv[`Division ${u.div} going rate`] === fmtP(a.going), `and the division's going rate as a figure (${fmtP(a.going)})`);
      ok(g.n > 0 && !/turning people away|heading|worth|should|Average fill|Last \d+:/i.test(t.replace(/Ground safety work|net worth/gi, '')), 'UI20: no verdict on the crowds and no word on what to build');
      ok(kv['Projected support'] === `about ${E.fmt(g.target)} a game` && kv['Support'] === `about ${E.fmt(g.support)} a game` && T(d.querySelector('#main .barl > span')) === `${Math.round(g.fill*100)}% of capacity` && H.has('#main .barl .bar i'), `projected support is a figure, and the bar has its percentage beside it (${Math.round(g.fill*100)}%)`);
      ok(!/before the FA notices|Only worth it/i.test(t) && /Safety falls every week, by about [\d.]+ points a season\. Below \d+ there is a risk of crowd trouble at home matches, with a fine each time\. Below \d+ the FA restricts the ground to 60% of its capacity\./.test(t), 'D11: safety is explained by what happens, with the game\'s own figures, and nothing is recommended');
      const price0 = E.ticketOf(u); await H.click('[data-a="ticket"][data-p="' + (a.current + 0.5) + '"]', 60); ok(E.ticketOf(u) === price0 + 0.5, 'the price steps still change the price'); E.setTicketPrice(st, price0); }

    // ---------------- D11.1 and D11.2: bids and sales
    { const other = st.clubs.find(c => c.div === u.div && c.id !== u.id && !E.managerOf(st, c.id)), p = E.squadOf(st, other)[3]; S.pid = p.id; S.from = 'transfers'; A.go('player'); await H.sleep(40); let t = H.text();
      ok(t.includes(`${other.name} value him at £${E.fmt(p.value)}.`) && !/rarely sell|hate selling|might work|hard to refuse/i.test(t), 'D11: a player at another club: his valuation, and no word on what his club might accept');
      const b = Array.from(d.querySelectorAll('#main [data-a="setamt"]')).map(x => [T(x), +x.dataset.amt]), r5 = f => Math.round(p.value*f/500)*500;
      ok(b.length === 4 && b[0][1] === r5(1) && b[1][1] === r5(1.25) && b[2][1] === r5(1.5) && b[3][1] === r5(2) && /^Valuation/.test(b[0][0]) && /^\+25%/.test(b[1][0]) && /^\+50%/.test(b[2][0]) && /^\+100%/.test(b[3][0]), 'the bid steps are plain steps from the valuation (at it, and 25%, 50% and 100% over), each with its amount');
      ok(+d.querySelector('#amt').value === p.value && H.has('[data-a="bid"]'), 'the box starts at the valuation, and the offer can be made');
      await H.click('[data-a="setamt"][data-amt="' + r5(1.5) + '"]', 30); ok(+d.querySelector('#amt').value === r5(1.5), 'a step fills the box');
      const mine = E.squadOf(st, u).find(q => q.listed === null || q.listed === undefined); S.pid = mine.id; S.from = 'squad'; A.go('player'); await H.sleep(40); t = H.text();
      const sb = Array.from(d.querySelectorAll('#main [data-a="setamt"]')).map(x => [T(x), +x.dataset.amt]), s5 = f => Math.round(mine.value*f/500)*500;
      ok(t.includes(`Valued at £${E.fmt(mine.value)}.`) && !/Cheaper sells faster|Quick|Fair|Dear\b/.test(t), 'D11: a player of one\'s own for sale: his valuation, no advice, and no Quick, Fair or Dear');
      ok(sb.length === 3 && sb[0][1] === s5(0.8) && sb[1][1] === mine.value && sb[2][1] === s5(1.3) && /^-20%/.test(sb[0][0]) && /^Valuation/.test(sb[1][0]) && /^\+30%/.test(sb[2][0]) && H.has('[data-a="list"]'), 'the three prices are the three it had, named by what they are, and he can still be listed'); }

    // ---------------- UI23 and Q14: the match report
    { A.go('home'); await H.sleep(20); await H.click('[data-a="fixtures"]', 60); const row = d.querySelector('#main tr[data-a="report"]'); row.click(); await H.sleep(60); const w = +row.dataset.w, R = E.matchReport(st, w, false);
      ok(S.screen === 'report' && !H.has('#main .spc') && !/Penalties and free kicks/.test(H.text()), 'UI23: the match report has no Penalties and free kicks card');
      const cells = Array.from(d.querySelectorAll('#main .xig > .xi:not(.none)')), rows = E.statRows(R); let n = 0, slotOk = 0, noteOk = 0, away = 0;
      for (const c of cells){ const x = rows.find(r => r.id === +c.dataset.id), p = st.players[+c.dataset.id]; if (!x || !p) continue; n++; if (T(c.querySelector('.ps')) === x.slot) slotOk++; const note = T(c.querySelector('.nm small:not(.wide)')); const out = p.pos !== x.slot; if (out) away++; if (out === note.includes('own position ' + p.pos) && !/second position|out of position/.test(note)) noteOk++; }
      ok(n >= 22 && slotOk === n, `Q14: each man is shown in the line he played in that match, from the match's own record (${slotOk} of ${n})`);
      ok(noteOk === n, `Q14: where he played out of his own line the note gives his own position, and nothing that could have changed since (${away} such in this match)`);
      // a second position learned after the match changes nothing in its report
      const cell0 = cells.find(c => st.players[+c.dataset.id]), p0 = st.players[+cell0.dataset.id], before = d.querySelector('#main .xig').innerHTML, had = p0.pos2; p0.pos2 = p0.pos === 'MID'? 'DEF' : 'MID'; A.render();
      ok(d.querySelector('#main .xig').innerHTML === before, 'Q14: a second position learned after the match changes nothing in its report'); if (had === undefined) delete p0.pos2; else p0.pos2 = had; A.render();
      ok(Object.keys(st.userResults).every(wk => { const Rw = E.matchReport(st, +wk, false); return !Rw || E.statRows(Rw).every(r => st.players[r.id]); }) && !/since gone/.test(H.text()), 'Q14: every man in every report of the season is still on the game\'s list, so each is named'); }

    // ---------------- D11.5 and D11.7: a week with no match, and pre-season
    { const src = read('soccer-manager-91.html');
      ok(!/A good week for hard training/.test(src) && /so the ground stays quiet\.<\/p>/.test(src), 'D11: a week with no match says so and recommends nothing');
      ok(!/Back yourselves/.test(src) && /Paid per league win, week by week\.'/.test(src), 'D11: the sponsor paid by the win is described and not urged');
      ok(src.split('most of those fans would have paid on the gate anyway').length - 1 === 1 && /<h2>Pre-season<\/h2><p>[^<]*most of those fans would have paid on the gate anyway/.test(src) && /Season tickets are paid for now and cover all 15 home league games\. At each of those games \$\{Math\.round\(100\*E\.CFG\.ST_HOLDER_WALKUP\)\}% of the season tickets sold are counted as part of the crowd and pay nothing at the gate\./.test(src), 'D11: on the pre-season screen season tickets are explained by how they work, with the game\'s own figure (the old sentence is left only in How to play, which is brought into line at the closeout, as agreed)');
      ok(!/Cheaper sells faster|hard to refuse|Spend on it before the FA notices|Only worth it if you're turning people away|Hire a scout to see who has room to improve|See what's new/.test(src), 'none of the lines he listed is left anywhere in the game'); }

    // ---------------- the two lines of the Scout tab John asked to be reworded on 16 December (18:32), and Q34
    { u.staff.scout = 1; A.go('home'); await H.sleep(20); await H.click('[data-nav="transfers"]', 40); await H.click('[data-a="ttab"][data-t="scout"]', 40); let t = H.text();
      ok(t.includes('You can make offers for players who are not currently listed for transfer. Their clubs may demand more than their valuation. A good scout can also browse Europe.') && !/pay over the odds/i.test(t), 'the Scout tab says that offers can be made for unlisted players and that their clubs may demand more than their valuation, and nothing about paying over the odds');
      await H.click('[data-a="scoutdiv"][data-d="0"]', 40); t = H.text();
      ok(t.includes('European scouting is unavailable at your current scout grade (Average).') && !/Hire a good one|contacts abroad/i.test(t) && !H.has('[data-a="scoutclub"]'), 'Europe, with an Average scout: unavailable at the current grade, stated as a fact, and no club is listed');
      u.staff.scout = 2; A.render(); await H.sleep(20); ok(!/European scouting is unavailable/.test(H.text()) && d.querySelectorAll('[data-a="scoutclub"]').length > 3, 'with a Good scout the European clubs are listed and the line is gone: the rule itself is as it was');
      await H.click('[data-a="scoutdiv"][data-d="' + u.div + '"]', 40);
      const src = read('soccer-manager-91.html'); ok(!/You'll pay over the odds|Hire a good one/.test(src), 'neither of the two old lines is left in the game');
      // Q34: a table with a Buy button that is wider than its card is marked, and only such a table. (A page in this harness has no layout, so the two widths
      // are given to it here; that the For sale list really fits at 380 to 400 points is measured in a browser by tools/table-fit.js, whose output is kept.)
      ok(/body\.pd table\.fit td\.pr br\{display:inline\}body\.pd table\.fit td\.pr \.b\{margin:3px 0 0;min-height:40px\}/.test(src), 'Q34: a table marked as not fitting puts its Buy button under the price, by the same rule the narrow layout uses');
      u.staff.scout = 3; await H.click('[data-a="ttab"][data-t="list"]', 40); const tb = () => d.querySelector('#main table'), P = H.w.HTMLElement.prototype; let tw = 369, cw = 364;
      Object.defineProperty(P, 'offsetWidth', { configurable: true, get(){ return this.tagName === 'TABLE'? tw : 0; } }); Object.defineProperty(P, 'clientWidth', { configurable: true, get(){ return this.tagName === 'SECTION'? cw : 0; } });
      A.render(); ok(tb().querySelector('td.pr') && tb().classList.contains('fit'), 'Q34: the For sale table, 369 points in a card of 364, is marked');
      tw = 362; A.render(); ok(!tb().classList.contains('fit'), 'the same table at 362 points in 364 is not: a table that fits is not touched');
      tw = 369; await H.click('[data-nav="squad"]', 40); ok(!tb().querySelector('td.pr') && !tb().classList.contains('fit'), 'and a table with no Buy button is never marked');
      delete P.offsetWidth; delete P.clientWidth; u.staff.scout = 2; }

    // ---------------- UI24: the Home crowds view on League tables (John, 16 December 2026, 18:32)
    { A.go('home'); await H.sleep(20); await H.click('[data-nav="table"]', 60); const heads = () => Array.from(d.querySelectorAll('#main section.card.tb table')[0].querySelectorAll('th')).map(T), snap = JSON.stringify(st);
      ok(H.has('[data-a="tview"][data-v="table"].on') && !H.has('[data-a="tview"][data-v="crowds"].on') && heads().join() === '#,Club,P,W,D,L,GD,Pts' && d.querySelectorAll('#main section.card.tb table')[0].querySelectorAll('tr').length === 17 && /Top two go up, bottom two go down\./.test(H.text()), 'UI24: League tables opens on the league table, with its layout as it was, and two buttons: League table and Home crowds');
      await H.click('[data-a="tview"][data-v="crowds"]', 40);
      const read1 = dv => { const tb = E.tableFor(st, dv), rows = Array.from(d.querySelectorAll('#main table.crowds tr')).slice(1); let okRows = 0; const ns = [];
        tb.forEach((c, i) => { const r = rows[i]; if (!r) return; const g = c.gates || [], avg = g.length? Math.round(g.reduce((t, x) => t + x.a, 0)/g.length) : null, cells = Array.from(r.children).map(T); ns.push(g.length);
          if (cells[0] === String(i + 1) && cells[1] === c.short && cells[2] === E.fmt(c.capacity) && cells[3] === (avg === null? 'none yet' : E.fmt(avg)) && cells[4] === (avg === null? '' : Math.round(100*avg/c.capacity) + '%') && r.classList.contains('me') === (c.id === u.id)) okRows++; });
        return { n: rows.length, okRows, lo: Math.min(...ns), hi: Math.max(...ns) }; };
      let r = read1(u.div);
      ok(H.has('[data-a="tview"][data-v="crowds"].on') && heads().join() === '#,Club,Capacity,Avg crowd,% full' && r.n === 16 && r.okRows === 16, `UI24: Home crowds shows each club of the division in league order with its capacity, its average home crowd from the crowds the game recorded, and how full that is (${r.okRows} of ${r.n} rows right)`);
      ok(H.text().includes(`Average home crowd over each club's last ten home matches, in all competitions${r.lo < 10? `, or fewer where a club has played fewer (in this division: ${r.lo === r.hi? r.lo : r.lo + ' to ' + r.hi} so far)` : ''}.`) && !/previous season/.test(H.text()), `the period is labelled as it is (here ${r.lo} to ${r.hi} home matches so far), and nothing is said of a previous season in a first season`);
      for (const dv of [1, 2, 3]){ await H.click(`[data-a="tdiv"][data-d="${dv}"]`, 40); r = read1(dv); ok(S.tab.tview === 'crowds' && r.n === 16 && r.okRows === 16, `UI24: Division ${dv}: the view is kept and every row is right`); }
      await H.click(`[data-a="tdiv"][data-d="${u.div}"]`, 40);
      // no history: an indication, never an invented average
      const other = E.tableFor(st, u.div).find(c => c.id !== u.id), keepG = other.gates; other.gates = []; A.render(); const row = d.querySelector(`#main table.crowds tr[data-c="${other.id}"]`);
      ok(T(row.children[3]) === 'none yet' && T(row.children[4]) === '' && T(row.children[2]) === E.fmt(other.capacity), 'UI24: a club with no home crowd on record shows "none yet" and no percentage'); other.gates = keepG;
      const all = E.tableFor(st, u.div), keepAll = all.map(c => c.gates); all.forEach(c => { c.gates = []; }); A.render(); ok(/No home matches have been recorded yet\./.test(H.text()) && Array.from(d.querySelectorAll('#main table.crowds tr')).slice(1).every(x => T(x.children[3]) === 'none yet'), 'and with none on record for anybody the screen says so'); all.forEach((c, i) => { c.gates = keepAll[i]; });
      const season = st.season; st.season = 2; A.render(); ok(/The figures can include matches from the previous season\./.test(H.text()), 'from a second season on it says the figures can include matches from the previous season'); st.season = season; A.render();
      ok(JSON.stringify(st) === snap, 'UI24: looking at it changes nothing in the game');
      const sc = d.querySelector('#main tr[data-a="player"]'); sc.click(); await H.sleep(50); await H.click('[data-a="back"]', 50); ok(S.screen === 'table' && S.tab.tview === 'crowds' && H.has('#main table.crowds'), 'the top scorers are still under it, and Back from a player returns to the same view');
      await H.click('[data-a="tview"][data-v="table"]', 40); ok(heads().join() === '#,Club,P,W,D,L,GD,Pts' && !H.has('#main table.crowds'), 'League table puts the league table back');
      await H.click('[data-a="tview"][data-v="crowds"]', 40); await H.click('[data-nav="home"]', 40); await H.click('[data-nav="table"]', 40); ok(H.has('[data-a="tview"][data-v="table"].on') && !H.has('#main table.crowds'), 'and the screen opens on the league table each time it is entered: the default'); }

    // ---------------- the old look still starts as the old look
    { const H2 = boot({ url: 'http://localhost/?classic', pre: seeded(7) }); await H2.sleep(120); ok(!H2.d.body.classList.contains('pd') && H2.app().S.screen === 'title' && H2.errors.length === 0, 'with ?classic the page starts and stays in the old look, for comparison'); H2.w.close(); }
    ok(H.errors.length === 0, 'no error on the way' + (H.errors.length? ': ' + H.errors.slice(0, 3).join(' | ') : ''));
    H.w.close();
  } catch (e){ ok(false, 'the suite stopped: ' + (e && e.stack || e)); }
  console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
})();
