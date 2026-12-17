'use strict';
// Stage Q, Q-b5d (UI14): THE LAYOUT PROPOSAL of 17 December 2026. NOT PART OF THE GAME. Makes the proposal's pictures at phone width
// from real games, each made and played in the page by the engine's own functions (the team picked each week by the game's own
// selector; what was set for a picture is written beside it). The text match's lines are the watched match's own (text.js) and the
// moment pictured is placed by its proposed timing. Any request to another host is refused. Also measures that nothing of a proposed
// screen is wider than the screen or cut off.
//   node tools/qb5d-proposal/pictures.js <out dir> [<width, 384>]      (after python3 build.py and PREVIEW=subs python3 build.py)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'qb5d-pictures'), WIDTH = +(process.argv[3] || 384), SITE = path.join(__dirname, '..', '..');
const sleep = ms => new Promise(r => setTimeout(r, ms)); const report = [];
async function open(file){ const server = await new Promise(d => { const s = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(path.join(SITE, file)).pipe(r); }); s.listen(0, '127.0.0.1', () => d(s)); });
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 824 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await sleep(800); await page.click('[data-a="setup"]'); await sleep(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(500);
  for (const f of ['text.js', 'layouts.js']) await page.addScriptTag({ path: path.join(__dirname, f) });
  const game = o => page.evaluate(o => { const A = window.__sm91, E = A.E; const g = E.newGame(Object.assign({ seed: o.seed, userClub: o.club, gameId: 'qb5c' }, o.managers? { managers: o.managers } : {})); if (!o.managers) g.managers[0].managerName = 'John'; E.setCurrent(g, 0); A.S.state = g;
    const pickAll = () => { for (let i = 0; i < g.managers.length; i++) E.withManager(g, i, s => { const u = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, u, u.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); }); };
    for (let w = 0, stop = false; w < o.weeks && !stop; w++){ pickAll(); if (o.each) stop = !!(new Function('g', 'E', 'w', o.each))(g, E, g.week); if (stop) break; E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } }
    pickAll(); if (o.after) (new Function('g', 'E', o.after))(g, E); A.S.oppo = null; A.S.pm = null; A.S.md = null; A.go('home'); const u = g.clubs[g.userClub]; return { club: u.name, season: g.season, week: g.week }; }, o);
  // the whole screen in one picture, and whether anything is wider than the screen
  const shot = async (name, maxH = 4200) => { const tall = await page.evaluate(() => { const m = document.getElementById('main'), a = document.getElementById('act'), n = document.getElementById('nav'), h = document.getElementById('hdr'); return Math.max(360, m.scrollHeight + a.offsetHeight + (n.offsetParent? n.offsetHeight : 0) + (h.offsetParent? h.offsetHeight : 0) + 6); }); await page.setViewportSize({ width: WIDTH, height: Math.min(tall, maxH) }); await sleep(220);
    const bad = await page.evaluate(() => { const W = window.innerWidth, out = []; for (const e of document.querySelectorAll('#app *')){ const r = e.getBoundingClientRect(); if (r.width > 0 && r.right > W + 1) out.push((e.className || e.tagName) + ' ' + Math.round(r.right)); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && e.clientWidth > 0) out.push('cut: ' + (e.className || e.tagName)); } return out.slice(0, 4); });
    const small = await page.evaluate(() => Array.from(document.querySelectorAll('#app .b')).filter(b => b.offsetParent && b.getBoundingClientRect().height < 44).map(b => b.textContent.trim().slice(0, 20)));
    await page.screenshot({ path: path.join(OUT, `${name}-${WIDTH}.png`) }); await page.setViewportSize({ width: WIDTH, height: 824 }); await sleep(60);
    report.push(`${WIDTH}  ${name.padEnd(30)} ${bad.length || small.length? 'FAULT: ' + bad.concat(small.map(s => 'button under 44: ' + s)).join(' | ') : 'fits, every button 44 points or more'}`); };
  const arrive = async (name, h) => { await page.setViewportSize({ width: WIDTH, height: h }); await sleep(200); await page.screenshot({ path: path.join(OUT, `${name}-${WIDTH}x${h}.png`) }); await page.setViewportSize({ width: WIDTH, height: 824 }); await sleep(60); };
  return { page, game, shot, arrive, ev: (f, a) => page.evaluate(f, a), close: async () => { await ctx.close(); await browser.close(); server.close(); } }; }
(async () => { fs.mkdirSync(OUT, { recursive: true }); const log = (k, v) => console.log(k, JSON.stringify(v));
  // ---- the customer game ----
  { const b = await open('index.html');
    // A. Blackpool, Division 4, season 1, week 13, away to Darlington, a Good scout (as in the Q-b5c pictures). The Pre-match screen.
    log('A', await b.game({ seed: 19911216, club: 52, weeks: 12, after: 'g.clubs[g.userClub].staff.scout = 2;' }));
    await b.page.click('[data-a="play"]'); await sleep(250); log('A foot', await b.ev(() => window.QB5DL.prematchFoot({}))); await b.shot('A-prematch'); await b.arrive('A-prematch-arrival', 700);
    // B. the same week played (as the choice would play it) and told as text: four moments, then the end
    await b.ev(() => { window.__x = window.QB5DL.playWeek(); const A = window.__sm91; A.S.md = { round: [0], ri: 0, queue: window.__x.matches.map(q => ({ m: q.m })), passing: false, viewer: null, current: null }; A.go('matchpick'); });
    for (const [name, at] of [['B1-text-early', 6], ['B2-text-red-card', 11.2], ['B3-text-equaliser', 35], ['B4-text-full-time', Infinity]]){ log(name, await b.ev(([at, max]) => window.QB5DL.textMatch({ x: window.__x.matches[0], at, maxLines: max }), [at, 0])); await b.shot(name); if (name === 'B3-text-equaliser') await b.arrive('B3-text-equaliser-arrival', 700); }
    fs.writeFileSync(path.join(OUT, 'B-timing.json'), JSON.stringify(await b.ev(() => { const x = window.__x.matches[0], L = window.QB5DT.linesOf(x.pres), t = window.QB5DT.timing(x.pres, L); return { lines: L.map((l, i) => ({ min: l.min, kind: l.kind, text: l.text, at: t.at[i] })), total: t.total, clock: t.clock, pauses: t.pauses, home: x.pres.teams.home.name, away: x.pres.teams.away.name }; })));
    // C. Blackpool, week 3: the League Cup tie with Bolton Wanderers, 1-1 after extra time, Blackpool win on penalties. Nothing set.
    log('C', await b.game({ seed: 19911216, club: 52, weeks: 2 }));
    await b.ev(() => { window.__x = window.QB5DL.playWeek(); const A = window.__sm91; A.S.md = { round: [0], ri: 0, queue: [{ m: window.__x.matches[0].m }], passing: false, viewer: null, current: null }; A.go('matchpick'); });
    const cl = await b.ev(() => { const x = window.__x.matches[0], L = window.QB5DT.linesOf(x.pres), t = window.QB5DT.timing(x.pres, L); const i = L.findIndex(l => l.so), so = L.filter(l => l.so).length; return { first: t.at[i], fourth: t.at[i + 5], total: t.total, kicks: so, score: x.m.gH + '-' + x.m.gA, extra: x.m.extra }; }); log('C timing', cl);
    for (const [name, at] of [['C1-text-extra-time', cl.first - 3], ['C2-text-shoot-out', cl.fourth + 0.2], ['C3-text-shoot-out-won', Infinity]]){ log(name, await b.ev(([at]) => window.QB5DL.textMatch({ x: window.__x.matches[0], at, maxLines: 14 }), [at])); await b.shot(name); }
    // D. Arsenal, week 5: Manchester City in the league, then Ajax in Europe (as in the Q-b5c pictures). An Excellent scout. The
    //    first match by the text match; the European tie then offered on the Matchday screen, with the text match among its choices.
    log('D', await b.game({ seed: 19911216, club: 0, weeks: 4, after: 'g.clubs[g.userClub].staff.scout = 3;' }));
    await b.page.click('[data-a="play"]'); await sleep(250); await b.ev(() => window.QB5DL.prematchFoot({})); await b.shot('D1-prematch-two-matches');
    await b.ev(() => { window.__x = window.QB5DL.playWeek(); const A = window.__sm91; A.S.md = { round: [0], ri: 0, queue: [{ m: window.__x.matches[1].m }], passing: false, viewer: null, current: null }; A.go('matchpick'); });
    log('D2', await b.ev(() => window.QB5DL.matchpickText({}))); await b.shot('D2-matchday-second-match');
    // E. Hot-seat, two managers (John at Blackpool, Alex at Hartlepool United), week 13. When both are ready the week is played and the
    //    phone goes round; each chooses how to follow his match on the Matchday screen, as now, with the text match among the choices.
    log('E', await b.game({ seed: 19911216, club: 52, weeks: 12, managers: ['John', 'Alex'] }));
    await b.ev(() => { window.__x = window.QB5DL.playWeek(); const A = window.__sm91; A.S.md = { round: [0, 1], ri: 0, queue: window.__x.matches.map(q => ({ m: q.m })), passing: false, viewer: null, current: null }; A.go('matchpick'); });
    log('E1', await b.ev(() => window.QB5DL.matchpickText({}))); await b.shot('E1-hot-seat-matchday');
    await b.close(); }
  // ---- the rules-on preview ----
  { const b = await open('soccer-manager-91-subs-preview.html');
    // F. Blackpool, week 20 (as in the Q-b5c pictures): the two substitutes named in week 1, a Good scout. The Pre-match screen, then the
    //    first half told as text up to half-time, then the Matchday screen for the second half after the team talk.
    const each = `const u = g.clubs[g.userClub], xi = E.buildXI(g, u, g.userSel, u.formation); if (w === 1 && g.season === 1){ u.subsPlan = { bench: E.autoBench(g, u, xi).map(p => p.id), planned: [], cover: null }; return false; } const b = E.subsBenchFor(g, u, xi, u.subsPlan.bench); if (b.fill.length && E.scoutFixture(g)) return true;`;
    log('F', await b.game({ seed: 19911216, club: 52, weeks: 42, after: 'g.clubs[g.userClub].staff.scout = 2;', each }));
    await b.page.click('[data-a="play"]'); await sleep(250); log('F foot', await b.ev(() => window.QB5DL.prematchFoot({ rules: true }))); await b.shot('F1-prematch-rules-on'); await b.arrive('F1-prematch-rules-on-arrival', 700);
    log('F2', await b.ev(() => { const A = window.__sm91, E = A.E, g = A.S.state; E.subsWeekStart(g); const it = E.subsWeekPending(g, 0)[0], v = E.subsWeekView(g, it.i, it.s);
      const pres = window.Matchday.withTimeline(window.Matchday.captureFirstHalf(g, v, { season: g.weekStep.season, week: g.weekStep.week })); window.__h = { m: { home: g.clubs[v.home], away: g.clubs[v.away] }, pres };
      A.S.results = { results: [], week: g.weekStep.week }; A.S.md = { round: [], ri: 0, queue: [{ m: window.__h.m }], passing: false, viewer: null, current: null }; A.go('matchpick');
      return window.QB5DL.textMatch({ x: window.__h, at: Infinity, comp: 'League, week ' + g.weekStep.week }); })); await b.shot('F2-text-first-half-done');
    log('F3', await b.ev(() => { const A = window.__sm91, E = A.E, g = A.S.state; for (;;){ const pd = E.subsWeekPending(g); if (!pd.length) break; E.subsWeekDecide(g, pd[0].mgr, [{ i: pd[0].i, s: pd[0].s, d: null }]); } const res = E.subsWeekContinue(g, false) || g.lastResults || [];
      const list = Array.isArray(res)? res : (res.results || []); const m = list.find(x => x.home.id === g.userClub || x.away.id === g.userClub); if (!m) return { error: 'no match', keys: Object.keys(res || {}) };
      A.S.results = { results: list, week: g.week - 1 }; A.S.htSeen = { [m.home.id + '-' + m.away.id]: 'watched' }; A.S.md = { round: [0], ri: 0, queue: [{ m }], passing: false, viewer: null, current: null }; A.go('matchpick'); return window.QB5DL.matchpickText({}); })); await b.shot('F3-matchday-second-half');
    await b.close(); }
  fs.writeFileSync(path.join(OUT, 'fit.txt'), report.join('\n') + '\n'); console.log(report.join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
