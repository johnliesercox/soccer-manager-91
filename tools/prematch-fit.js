'use strict';
// Stage Q, Q-b5c (UI09, UI10): the Pre-match screen on a phone, measured in a real browser. READ ONLY: it opens a built game, makes
// known games in it by the engine's own functions, opens the Pre-match screen by pressing Play the match on Home, and measures it; it
// plays no week through the screen and saves nothing. The page is served from this computer and any request to another host is refused.
//   node tools/prematch-fit.js [<built file, soccer-manager-91.html>] [--widths 360,375,384,412] [--preview <rules-on preview file>] [--shots <dir>]
// The cases (each eleven picked by the game's own selector; what is set for a case is said beside it):
//   useless, average, good, excellent   Blackpool, week 13, away to Darlington: the scout's grade, four ways
//   a plan                              the same week, an Excellent scout, the plan Attacking with a High press
//   two matches                         Arsenal, week 5: Manchester City at home, then Ajax away (an Excellent scout)
//   hot-seat                            two managers, week 13: the first manager's turn against a computer club
//   hot-seat, managers meet             the week the two managers meet (the first manager's scout made Excellent)
//   longest names                       Wolverhampton Wanderers away to Brighton & Hove Albion (an Excellent scout, a full plan)
//   three digits                        Arsenal, week 1, in 5-3-2 with every player of both clubs at skill 99: figures above 100.
//                                       NOT a state the game reaches by itself; made for the measurement alone
//   short-handed                        Blackpool, week 13, with all but nine of the squad given an injury for the measurement alone
//   rules-on preview (with --preview)   Blackpool, the two substitutes named in week 1: the first week with a match in which one of
//                                       them is not available for the bench
// For every width and case it holds that: nothing is wider than the screen; nothing sticks out of its card; nothing is wider than its
// own box (so cut off, or spilling over its neighbour); no figure runs into its bar; every bar's length is its figure on the one
// scale of 0 to 100 (a figure above 100 fills the bar); every button is at least 44 points high. At the first width it also holds
// that, on a phone 700 points high, the whole comparison, what plays the week and Back to club are on the screen on arrival.
// It prints a line for each and exits 1 if any fails. test-qb5c-layout.js runs it in the regression.
// Stage Q, Q-b5d (John, 17 December 2026, 18:51): the bar at the foot now has the Text button in its middle place, and the rules-on
// preview four first-half choices in two rows of two; the two checks of what is at the foot follow them. Nothing else is changed.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf('--' + n); return i >= 0? args[i + 1] : null; }, taken = new Set(['widths', 'preview', 'shots'].map(n => args.indexOf('--' + n)).filter(i => i >= 0).map(i => i + 1));
const WIDTHS = (opt('widths') || '360,375,384,412').split(',').map(Number), PREVIEW = opt('preview')? path.resolve(opt('preview')) : null, SHOTS = opt('shots')? path.resolve(opt('shots')) : null;
const FILE = path.resolve(args.find((a, i) => !a.startsWith('--') && !taken.has(i)) || path.join(__dirname, '..', 'soccer-manager-91.html'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const scout = n => `g.clubs[g.userClub].staff.scout = ${n};`;
const CASES = [
  ...[['useless', 0], ['average', 1], ['good', 2], ['excellent', 3]].map(([name, n]) => ({ name, o: { seed: 19911216, club: 52, weeks: 12, after: scout(n) }, grade: n })),
  { name: 'a plan', o: { seed: 19911216, club: 52, weeks: 12, after: scout(3) + `E.setTactics(g, 'm', 1); E.setTactics(g, 'r', 1);` }, plan: true },
  { name: 'two matches', o: { seed: 19911216, club: 0, weeks: 4, after: scout(3) }, two: true },
  { name: 'hot-seat', o: { seed: 19911216, club: 52, weeks: 12, managers: ['John', 'Alex'] }, hot: true },
  { name: 'hot-seat, managers meet', o: { seed: 19911216, club: 52, weeks: 42, managers: ['John', 'Alex'], each: `const f = E.scoutFixture(g); if (f && f.opp && E.isHuman(g, f.opp.id)) return true;`, after: scout(3) }, hot: true, human: true },
  { name: 'longest names', o: { seed: 19911216, club: 27, weeks: 42, each: `const f = E.scoutFixture(g); if (f && f.opp && f.opp.id === 21) return true;`, after: scout(3) + `E.setTactics(g, 'm', -1); E.setTactics(g, 'r', -1); E.setTactics(g, 'p', 1); E.setTactics(g, 's', 1);` }, plan: true },
  { name: 'three digits', o: { seed: 19911216, club: 0, weeks: 0, after: scout(3) + `const u = g.clubs[g.userClub], f = E.scoutFixture(g); for (const id of Object.keys(g.players)){ const p = g.players[id]; if (p.club === u.id || p.club === f.opp.id) p.skill = 99; } u.formation = '5-3-2'; g.userSel = E.autoSelect(g, u, u.formation).map(x => x.p.id);` }, digits: true },
  { name: 'short-handed', o: { seed: 19911216, club: 52, weeks: 12, after: scout(2) + `const u = g.clubs[g.userClub]; E.squadOf(g, u).slice(9).forEach(p => { p.injury = 3; }); g.userSel = E.autoSelect(g, u, u.formation).map(x => x.p.id);` }, short: true },
];
const RULES = { name: 'rules-on preview', rules: true, o: { seed: 19911216, club: 52, weeks: 42, after: scout(2),
  each: `const u = g.clubs[g.userClub], xi = E.buildXI(g, u, g.userSel, u.formation); if (w === 1 && g.season === 1){ u.subsPlan = { bench: E.autoBench(g, u, xi).map(p => p.id), planned: [], cover: null }; return false; } const b = E.subsBenchFor(g, u, xi, u.subsPlan.bench); if (b.fill.length && E.scoutFixture(g)) return true;` } };
// a known game: made and played in the page by the engine itself, each manager's team picked by the game's own selector each week
const makeGame = o => { const A = window.__sm91, E = A.E; const g = E.newGame(Object.assign({ seed: o.seed, userClub: o.club, gameId: 'qb5c' }, o.managers? { managers: o.managers } : {})); if (!o.managers) g.managers[0].managerName = 'John'; E.setCurrent(g, 0); A.S.state = g;
  const pickAll = () => { for (let i = 0; i < g.managers.length; i++) E.withManager(g, i, s => { const u = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, u, u.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); }); };
  for (let w = 0, stop = false; w < o.weeks && !stop; w++){ pickAll(); if (o.each) stop = !!(new Function('g', 'E', 'w', o.each))(g, E, g.week); if (stop) break; E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ if (m.pendingReview) m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } }
  pickAll(); if (o.after) (new Function('g', 'E', o.after))(g, E); A.S.oppo = null; A.S.pm = null; A.go('home'); const u = g.clubs[g.userClub]; return { club: u.name, season: g.season, week: g.week, version: A.version }; };
const measure = () => { const W = window.innerWidth, main = document.getElementById('main'), act = document.getElementById('act'), out = { wide: [], card: [], box: [], run: [], scale: [], small: [], rows: 0, theirs: 0, cards: 0, over: 0, buttons: 0, screen: window.__sm91.S.screen };
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, name = e => (e.className && typeof e.className === 'string'? '.' + e.className.trim().replace(/\s+/g, '.') : e.tagName.toLowerCase()) + ' "' + e.textContent.trim().slice(0, 28) + '"';
  if (document.scrollingElement.scrollWidth > W + 0.5) out.wide.push('the page scrolls sideways (' + document.scrollingElement.scrollWidth + ')');
  const all = Array.from(main.querySelectorAll('.pm *')).concat(Array.from(act.querySelectorAll('*')));
  all.forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.right > W + 0.5 || r.left < -0.5) out.wide.push(name(e) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
    if (e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && !e.classList.contains('pm-t')) out.box.push(name(e) + ' ' + e.scrollWidth + ' in ' + e.clientWidth); });   // (a box whose words spill out of it keeps its own size, so its edges alone would not show the fault)
  main.querySelectorAll('.pm section.card').forEach(c => { out.cards++; const cr = c.getBoundingClientRect(); c.querySelectorAll('*').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.right > cr.right + 0.5 || r.left < cr.left - 0.5) out.card.push(name(e) + ' by ' + Math.round(Math.max(r.right - cr.right, cr.left - r.left)*10)/10); }); });
  main.querySelectorAll('.pm-row').forEach(rw => { out.rows++; const ts = rw.querySelectorAll('.pm-t'), ns = rw.querySelectorAll('.pm-n'), vals = [rw.dataset.me, rw.dataset.op];
    for (let i = 0; i < 2; i++){ const t = ts[i], n = ns[i]; if (!t || !n) continue; const a = t.getBoundingClientRect(), b = n.getBoundingClientRect(); if (n.textContent.trim() && b.left < a.right + 2) out.run.push(name(rw));
      if (vals[i] === undefined){ if (i === 1 && (!t.classList.contains('none') || n.textContent.trim())) out.scale.push(name(rw) + ': a bar or a figure where none is to be shown'); continue; }
      if (i === 1) out.theirs++; const v = +vals[i], fill = t.firstElementChild, share = fill? fill.getBoundingClientRect().width/t.getBoundingClientRect().width : 0, want = Math.min(1, v/100); if (v > 100) out.over++;
      if (String(v) !== n.textContent.trim()) out.scale.push(name(rw) + ': the figure reads ' + n.textContent.trim() + ', not ' + v);
      if (Math.abs(share - want) > 0.0075) out.scale.push(name(rw) + ': a bar ' + Math.round(share*1000)/10 + '% long for ' + v); } });
  Array.from(act.querySelectorAll('.b')).concat(Array.from(main.querySelectorAll('.pm .b'))).forEach(b => { if (!vis(b)) return; out.buttons++; const h = b.getBoundingClientRect().height; if (h < 43.5) out.small.push(name(b) + ' ' + Math.round(h)); });
  out.bar = Math.round(act.getBoundingClientRect().height); out.act = Array.from(act.querySelectorAll('[data-a]')).map(b => b.dataset.a).join(' ');
  const c = main.querySelector('.pm-cmp'); out.grade = c? +c.dataset.grade : null; out.human = c? c.dataset.human === '1' : null; out.blocks = main.querySelectorAll('.pm-cmp').length; out.plan = !!main.querySelector('.pm-plan'); out.short = !!main.querySelector('.pm-kv[data-k="short"]'); out.stand = !!main.querySelector('.pm-kv[data-k="subs"] .pm-warn');
  return out; };
(async () => { const serve = file => new Promise(done => { const s = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(file).pipe(res); }); s.listen(0, '127.0.0.1', () => done(s)); });
  const browser = await chromium.launch(); let bad = 0, lines = 0, version = ''; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const runs = [[FILE, CASES]].concat(PREVIEW? [[PREVIEW, [RULES]]] : []);
  for (const width of WIDTHS) for (const [file, cases] of runs){ const server = await serve(file), URL = `http://127.0.0.1:${server.address().port}/`;
    const ctx = await browser.newContext({ viewport: { width, height: 824 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(URL); await sleep(700); await page.click('[data-a="setup"]'); await sleep(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(400);
    for (const C of cases){ const made = await page.evaluate(makeGame, C.o); if (file === FILE) version = made.version; await sleep(80); await page.click('[data-a="play"]'); await sleep(120);
      const m = await page.evaluate(measure);
      const faults = [].concat(m.screen !== 'prematch'? ['Play the match did not open the Pre-match screen (' + m.screen + ')'] : [], m.wide.length? ['wider than the screen: ' + m.wide.slice(0, 2).join(' | ')] : [], m.card.length? ['out of its card: ' + m.card.slice(0, 2).join(' | ')] : [], m.box.length? ['wider than its own box: ' + m.box.slice(0, 2).join(' | ')] : [],
        m.run.length? ['a figure runs into its bar: ' + m.run.slice(0, 2).join(' | ')] : [], m.scale.length? ['not on the one scale: ' + m.scale.slice(0, 2).join(' | ')] : [], m.small.length? ['a button under 44 points: ' + m.small.slice(0, 2).join(' | ')] : [], !m.cards || !m.rows? ['no comparison was drawn'] : [],
        // each case must be the case it says it is, or it was not tried
        C.grade !== undefined && (m.grade !== C.grade || m.theirs !== [0, 1, 4, 4][C.grade])? [`not the case it should be: grade ${m.grade} with ${m.theirs} of their figures`] : [], C.plan && !m.plan? ['no line for the match plan, so the case was not tried'] : [], C.two && m.blocks !== 2? ['not two comparisons'] : [],
        C.hot && !/\bready\b/.test(m.act)? ['no Ready for kick-off'] : [], C.human && (!m.human || m.theirs)? ['another manager\'s figures are shown'] : [], C.digits && !m.over? ['no figure above 100 was on the screen, so the case was not tried'] : [], C.short && !m.short? ['no short-handed line, so the case was not tried'] : [],
        C.rules && (!m.stand || !/pm-htwatch pm-httext pm-htskip pm-htkeep/.test(m.act))? ['not the rules-on screen with a stand-in'] : [], !C.hot && !C.rules && !/^pm-watch pm-text pm-instant pm-back$/.test(m.act)? ['the bar at the foot is not Watch, Text, Instant, Back to club: ' + m.act] : []);
      // on arrival, on a phone 700 points high: the comparison, what plays the week and Back to club, with nothing scrolled
      let arrive = '';
      if (width === WIDTHS[0] && (C.name === 'excellent' || C.rules || C.name === 'hot-seat')){ await page.setViewportSize({ width, height: 700 }); await page.evaluate(() => { document.getElementById('main').scrollTop = 0; }); await sleep(150);
        const a = await page.evaluate(() => { const mb = document.getElementById('main').getBoundingClientRect(), H = window.innerHeight; return { rows: Array.from(document.querySelectorAll('.pm-cmp')).slice(0, 1).map(c => Array.from(c.querySelectorAll('.pm-row')).filter(r => { const b = r.getBoundingClientRect(); return b.top >= mb.top - 0.5 && b.bottom <= mb.bottom + 0.5; }).length)[0], buttons: Array.from(document.querySelectorAll('#act .b')).every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= H + 0.5; }) }; });
        if (a.rows !== 4 || !a.buttons) faults.push(`on arrival at ${width} by 700 only ${a.rows} of the 4 rows are on the screen` + (a.buttons? '' : ', and a button is off it')); else arrive = '; on arrival at ' + width + ' by 700 all four rows and every button are on the screen';
        if (SHOTS){ await page.screenshot({ path: path.join(SHOTS, `${C.name.replace(/[^a-z]+/g, '-')}-arrival-${width}x700.png`) }); } await page.setViewportSize({ width, height: 824 }); await sleep(80); }
      if (SHOTS){ const tall = await page.evaluate(() => document.getElementById('main').scrollHeight + document.getElementById('act').offsetHeight + document.getElementById('nav').offsetHeight + document.getElementById('hdr').offsetHeight + 4); await page.setViewportSize({ width, height: Math.max(360, Math.min(tall, 5200)) }); await sleep(200);
        const marks = await page.evaluate(() => { const c = document.querySelector('.pm-cmp'), n = document.getElementById('nav'); return { cmp: c? c.getBoundingClientRect().bottom : null, nav: n.getBoundingClientRect().top }; }); const base = path.join(SHOTS, `${C.name.replace(/[^a-z]+/g, '-')}-${width}`); await page.screenshot({ path: base + '.png' }); fs.writeFileSync(base + '.json', JSON.stringify(marks)); await page.setViewportSize({ width, height: 824 }); await sleep(80); }
      lines++; if (faults.length) bad++; console.log(`${width} points, ${C.name} (${made.club}, week ${made.week}): ${faults.length? 'FAULT: ' + faults.join('; ') : `fits (${m.cards} cards, ${m.rows} rows with ${m.theirs} of their figures${m.over? ', ' + m.over + ' above 100' : ''}, ${m.buttons} buttons, the bar at the foot ${m.bar} points${arrive})`}`);
      await page.click('[data-a="pm-back"]'); await sleep(60); }
    if (errors.length){ bad++; console.log(`${width} points: FAULT: the page reported an error: ${errors[0]}`); } await ctx.close(); server.close(); }
  await browser.close(); console.log(`\nbuild ${version}: ${lines} screens measured at ${WIDTHS.join(', ')} points; ${bad? bad + ' with a fault' : 'every one fits'}`); process.exit(bad? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
