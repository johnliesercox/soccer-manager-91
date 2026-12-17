'use strict';
// Stage Q, Q-b5d (UI14): the text match on a phone, measured in a real browser. It opens a built game, makes known games in it by the
// engine's own functions, plays the week by pressing the choice on the Pre-match screen (in the page only: nothing leaves it, and any
// request to another host is refused), and measures the text match at chosen moments. The text match's clock is made to run fast
// (twelve times) so that a moment is reached in a few seconds; what is shown at a moment does not depend on the clock's speed.
//   node tools/textmatch-fit.js [<built file, soccer-manager-91.html>] [--widths 360,375,384,412] [--preview <rules-on preview>] [--shots <dir>]
// The cases:
//   early, mid-match, full time   Blackpool, week 13, away to Darlington (1-1, a sending-off): 5 lines told, 20 lines told, the end
//   a shoot-out                   Blackpool, week 3: the League Cup tie with Bolton Wanderers (1-1 aet, Blackpool win on penalties),
//                                 at the end, with the tally of every kick
//   longest names                 Wolverhampton Wanderers away to Brighton & Hove Albion, at the end
//   rules-on first half           Blackpool, week 4, rules-on preview: the first half told to its end (with --preview)
// For every width and case it holds that: nothing is wider than the screen, sticks out of its card or is wider than its own box; every
// button is at least 44 points high; the score, the clock and every control are on the screen; and, with the commentary scrolled to
// its oldest line, the board is still at the top and the controls still at the foot (John, 17 December 2026, 18:51: "The manager
// should be able to review earlier commentary without losing access to the scoreboard or playback controls").
// It prints a line for each and exits 1 if any fails. test-qb5d-layout.js runs it in the regression.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf('--' + n); return i >= 0? args[i + 1] : null; }, taken = new Set(['widths', 'preview', 'shots'].map(n => args.indexOf('--' + n)).filter(i => i >= 0).map(i => i + 1));
const WIDTHS = (opt('widths') || '360,375,384,412').split(',').map(Number), PREVIEW = opt('preview')? path.resolve(opt('preview')) : null, SHOTS = opt('shots')? path.resolve(opt('shots')) : null;
const FILE = path.resolve(args.find((a, i) => !a.startsWith('--') && !taken.has(i)) || path.join(__dirname, '..', 'soccer-manager-91.html'));
const sleep = ms => new Promise(r => setTimeout(r, ms)), FAST = 12;
const CASES = [
  { name: 'early', o: { seed: 19911216, club: 52, weeks: 12 }, told: 5 },
  { name: 'mid-match', o: { seed: 19911216, club: 52, weeks: 12 }, told: 20 },
  { name: 'full time', o: { seed: 19911216, club: 52, weeks: 12 }, end: true },
  { name: 'a shoot-out', o: { seed: 19911216, club: 52, weeks: 2 }, end: true, so: true },
  { name: 'longest names', o: { seed: 19911216, club: 27, weeks: 42, each: `const f = E.scoutFixture(g); if (f && f.opp && f.opp.id === 21) return true;` }, end: true },
];
const RULES = { name: 'rules-on first half', o: { seed: 19911216, club: 52, weeks: 3 }, end: true, rules: true };
const makeGame = o => { const A = window.__sm91, E = A.E; const g = E.newGame({ seed: o.seed, userClub: o.club, gameId: 'qb5c' }); g.managers[0].managerName = 'John'; E.setCurrent(g, 0); A.S.state = g;
  const pick = () => { const u = g.clubs[g.userClub]; g.userSel = E.autoSelect(g, u, u.formation).map(x => x.p.id); g.euroSel = g.userSel.slice(); };
  for (let w = 0, stop = false; w < o.weeks && !stop; w++){ pick(); if (o.each) stop = !!(new Function('g', 'E', 'w', o.each))(g, E, g.week); if (stop) break; E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } g.managers[0].pendingReview = false; }
  pick(); A.S.pm = null; A.S.md = null; A.go('home'); return { club: g.clubs[g.userClub].name, week: g.week, version: A.version }; };
const measure = () => { const W = window.innerWidth, H = window.innerHeight, out = { wide: [], box: [], small: [], seen: [] };
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, name = e => (e.className && typeof e.className === 'string'? '.' + e.className.trim().replace(/\s+/g, '.') : e.tagName.toLowerCase()) + ' "' + e.textContent.trim().slice(0, 24) + '"';
  for (const e of document.querySelectorAll('#app *')){ if (!vis(e) || e.closest('.sr')) continue; const r = e.getBoundingClientRect(); if (r.right > W + 1 || r.left < -1) out.wide.push(name(e) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && getComputedStyle(e).overflowX !== 'visible' && !/^(MAIN)$/.test(e.tagName)) out.box.push(name(e) + ' ' + e.scrollWidth + ' in ' + e.clientWidth);
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && getComputedStyle(e).overflowX === 'visible' && e.children.length === 0) out.box.push(name(e) + ' spills ' + e.scrollWidth + ' in ' + e.clientWidth); }
  for (const b of document.querySelectorAll('#app .b')) if (vis(b) && b.getBoundingClientRect().height < 43.5) out.small.push(name(b) + ' ' + Math.round(b.getBoundingClientRect().height));
  const on = s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= -0.5 && r.bottom <= H + 0.5 && r.width > 0; };
  out.seen = ['#mt-score', '#mt-clock'].concat(document.querySelector('#mt-end')? ['#mt-end'] : ['#mt-play', '#mt-speed', '[data-a="mt-skip"]']).filter(s => !on(s));
  out.lines = document.querySelectorAll('#mt-feed .mt-l').length; out.screen = window.__sm91.S.screen; out.sticky = getComputedStyle(document.querySelector('.mt-board')).position;
  return out; };
(async () => { const serve = file => new Promise(done => { const s = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(file).pipe(res); }); s.listen(0, '127.0.0.1', () => done(s)); });
  const browser = await chromium.launch(); let bad = 0, lines = 0, version = ''; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const runs = [[FILE, CASES]].concat(PREVIEW? [[PREVIEW, [RULES]]] : []);
  for (const width of WIDTHS) for (const [file, cases] of runs){ const server = await serve(file), URL = `http://127.0.0.1:${server.address().port}/`;
    const ctx = await browser.newContext({ viewport: { width, height: 700 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
    await ctx.addInitScript(F => { const p = window.performance, real = p.now.bind(p), t0 = real(); window.performance.now = () => t0 + (real() - t0)*F; }, FAST);
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(URL); await sleep(700); await page.click('[data-a="setup"]'); await sleep(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(400);
    for (const C of cases){ const made = await page.evaluate(makeGame, C.o); if (file === FILE) version = made.version; await sleep(60);
      await page.click('[data-a="play"]'); await sleep(150); await page.click(C.rules? '[data-a="pm-httext"]' : '[data-a="pm-text"]'); await sleep(200);
      if (C.end) await page.waitForSelector('#mt-end', { timeout: 30000 }); else await page.waitForFunction(n => { const t = window.__sm91.S.md && window.__sm91.S.md.text; return t && t.playback.state().told >= n; }, C.told, { timeout: 30000 });
      if (!C.end) await page.evaluate(() => window.__sm91.S.md.text.playback.pause()); await sleep(120);
      const m = await page.evaluate(measure);
      // the oldest line scrolled into view: the board and the controls must still be in reach
      await page.evaluate(() => { const l = document.querySelectorAll('#mt-feed .mt-l'); if (l.length) l[l.length - 1].scrollIntoView({ block: 'end' }); }); await sleep(120);
      const s = await page.evaluate(measure);
      const so = C.so? await page.evaluate(() => ({ kicks: document.querySelectorAll('#mt-so .k.g, #mt-so .k.x').length, shown: !document.querySelector('#mt-so').hidden })) : null;
      const faults = [].concat(m.screen !== 'matchtext'? ['not the text match (' + m.screen + ')'] : [], m.wide.length? ['wider than the screen: ' + m.wide.slice(0, 2).join(' | ')] : [], m.box.length? ['wider than its own box: ' + m.box.slice(0, 2).join(' | ')] : [], m.small.length? ['a button under 44 points: ' + m.small.slice(0, 2).join(' | ')] : [],
        m.seen.length? ['not on the screen: ' + m.seen.join(', ')] : [], s.seen.length? ['with the oldest line in view, not on the screen: ' + s.seen.join(', ')] : [], m.sticky !== 'sticky'? ['the board is not held at the top'] : [], so && (!so.shown || so.kicks < 6)? ['the shoot-out tally is not shown'] : []);
      lines++; if (faults.length) bad++; console.log(`${width} points, ${C.name} (${made.club}, week ${made.week}): ${faults.length? 'FAULT: ' + faults.join('; ') : `fits (${m.lines} lines; with the oldest line in view the score, the clock and the controls are on the screen${so? '; the shoot-out tally of ' + so.kicks + ' kicks' : ''})`}`);
      if (SHOTS){ await page.evaluate(() => { document.getElementById('main').scrollTop = 0; window.scrollTo(0, 0); }); await sleep(100); await page.screenshot({ path: path.join(SHOTS, `${C.name.replace(/[^a-z]+/g, '-')}-${width}x700.png`) }); }
      await page.evaluate(() => { const A = window.__sm91; if (A.S.md && A.S.md.text && A.S.md.text.playback) A.S.md.text.playback.dispose(); A.S.md = null; A.go('home'); }); await sleep(60); }
    if (errors.length){ bad++; console.log(`${width} points: FAULT: the page reported an error: ${errors[0]}`); } await ctx.close(); server.close(); }
  await browser.close(); console.log(`\nbuild ${version}: ${lines} screens measured at ${WIDTHS.join(', ')} points; ${bad? bad + ' with a fault' : 'every one fits'}`); process.exit(bad? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
