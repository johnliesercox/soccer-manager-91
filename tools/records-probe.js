// Match statistics, ratings and records in a real browser at the size of a phone (milestone 3, stage 1; RATINGS-STAGE-1.md).
// The engine tests (test-match-records.js) prove the record changes nothing; this tool looks at what only a browser can show:
//   phone     how long a week takes on a slowed processor with the record and without it (the same game, the same seed);
//   offline   after one visit the network is cut: the game loads, a week is played through its own screens, and the record is
//             written, saved, and there again after the page is closed and opened;
//   hotseat   three managers at one phone: each has his own reports, and they survive closing the page;
//   storage   the heaviest game measured (eight managers, ten seasons) saved to the autosave and to all eight named slots
//             through the game's own Saves screen: every one of the nine must really be in the browser's storage.
//   node tools/records-probe.js <site dir> [phone|offline|hotseat|storage|all] [rate=6]     (after python3 build.py; needs playwright)
// Exit code 1 if any check fails. It writes nothing but its report, and nothing in the game uses it.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(process.argv[2] || '.'), PART = process.argv[3] || 'all', RATE = +process.argv[4] || 6;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, checks = 0; const ok = (c, msg) => { checks++; if (!c){ fails++; console.log('FAIL', msg); } else console.log('ok  ', msg); return !!c; };
const note = msg => console.log('    ', msg);

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const open = async () => {
    const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });   // John's phone
    const asked = []; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => { asked.push(route.request().url()); route.abort(); });
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
    const has = sel => page.$(sel).then(x => !!x); const click = async (sel, ms = 150) => { await page.click(sel); await sleep(ms); };
    const text = () => page.evaluate(() => document.body.innerText);
    const preseason = async () => { if (await has('[data-a="preseason"]') && (await text()).includes('Pre-season')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); } };
    const startGame = async names => { await page.goto(URL); await sleep(600); await click('[data-a="setup"]', 200); if (names.length > 1) await click(`[data-a="setupcount"][data-n="${names.length}"]`, 150); const ins = await page.$$('.mgrname'); for (let i = 0; i < names.length; i++) if (ins[i]) await ins[i].fill(names[i]); await click('[data-a="start"]', 500); };
    const finish = async () => { for (let i = 0; i < 10; i++){ if (await has('[data-a="md-instant"]')) await click('[data-a="md-instant"]', 250); else if (await has('[data-a="md-skip"]')) await click('[data-a="md-skip"]', 500); else if (await has('[data-a="md-fulltime"]')) await click('[data-a="md-fulltime"]', 250); else if (await has('[data-a="md-continue"]')) await click('[data-a="md-continue"]', 250); else if (await has('[data-a="continue-week"]')) await click('[data-a="continue-week"]', 250); else break; } };
    const week = async () => { await preseason(); await click('[data-a="play"]', 400); if (await has('[data-a="pm-instant"]')) await click('[data-a="pm-instant"]', 400);   /* (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen; Instant result there plays the week, as Play did) */ await finish(); };
    return { ctx, page, errors, asked, has, click, text, preseason, startGame, finish, week };
  };
  const facts = () => { const A = window.__sm91, st = A.S.state, E = A.E; if (!st) return null; const withRec = Object.values(st.players).filter(p => p.perf && p.perf[1] > 0);
    return { season: st.season, week: st.week, on: E.CFG.RECORDS.on, players: withRec.length, matches: withRec.reduce((a, p) => a + p.perf[1], 0), reports: st.reports? Object.keys(st.reports).map(i => Object.keys(st.reports[i].l).length + Object.keys(st.reports[i].e).length) : [], text: JSON.stringify([st.reports, withRec.map(p => p.perf)]).length, version: A.version }; };

  // ---------------- phone: the time of a week on a slowed processor ----------------
  if (PART === 'all' || PART === 'phone'){
    console.log(`\n=== phone: a week on a processor slowed ${RATE} times, with the record and without it`);
    const b = await open();
    try {
      await b.page.goto(URL); await sleep(600); const cdp = await b.ctx.newCDPSession(b.page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
      const t = await b.page.evaluate(() => { const E = window.__sm91.E; const run = on => { E.CFG.RECORDS.on = on; const st = E.newGame({ seed: 4711, userClub: 20 }); for (let w = 0; w < 4; w++) E.advanceWeek(st); const ts = []; for (let w = 0; w < 30; w++){ const t0 = performance.now(); E.advanceWeek(st); ts.push(performance.now() - t0); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } } ts.sort((a, b) => a - b); return { mid: ts[15], slow: ts[28], sum: ts.reduce((a, b) => a + b, 0)/30, facts: JSON.stringify([st.week, st.clubs.map(c => c.balance)]) }; };
        const off1 = run(false), on1 = run(true), off2 = run(false), on2 = run(true); E.CFG.RECORDS.on = true; return { off: off1.mid < off2.mid? off1 : off2, on: on1.mid < on2.mid? on1 : on2, same: off1.facts === on1.facts }; });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      ok(t.same, 'the two games are the same game (week and every club\'s balance) with the record and without');
      ok(t.on.mid - t.off.mid < 25 && t.on.slow < 120, `a week's results take ${t.on.mid.toFixed(1)} ms with the record and ${t.off.mid.toFixed(1)} ms without (typical; the slowest ${t.on.slow.toFixed(1)} ms and ${t.off.slow.toFixed(1)} ms): ${(t.on.mid - t.off.mid).toFixed(1)} ms more, once a week, when the results are worked out (a screen frame is 16.7 ms)`);
      ok(b.errors.length === 0, 'no page errors (' + b.errors.slice(0, 2).join(' | ') + ')');
    } finally { await b.ctx.close(); }
  }

  // ---------------- offline: one visit, then no network ----------------
  if (PART === 'all' || PART === 'offline'){
    console.log('\n=== offline: one visit, then the network is cut');
    const b = await open();
    try {
      await b.page.goto(URL); await sleep(500);
      const sw = await b.page.evaluate(async () => { if (!navigator.serviceWorker) return { none: true }; const reg = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 8000))]); if (!reg) return { ready: false }; await new Promise(r => setTimeout(r, 1500)); return { ready: true, keys: await caches.keys() }; });
      ok(sw.ready && sw.keys.length === 1, 'the first visit installs the offline copy (cache ' + (sw.keys || []).join(',') + ')');
      await b.ctx.setOffline(true); const reload = await b.page.reload({ timeout: 15000 }).then(() => true, e => String(e.message).slice(0, 120)); await sleep(700);
      ok(reload === true && await b.has('[data-a="setup"]'), 'with no network the game loads again');
      await b.click('[data-a="setup"]', 200); const ins = await b.page.$$('.mgrname'); if (ins[0]) await ins[0].fill('Offline'); await b.click('[data-a="start"]', 500);
      for (let w = 0; w < 4; w++) await b.week();
      const f = await b.page.evaluate(facts);
      ok(f && f.on && f.week >= 4 && f.players > 500 && f.reports[0] >= 3, `four weeks played through the game's own screens with no network: ${f.players} players have a record of ${f.matches} appearances and the manager has ${f.reports[0]} match reports (build ${f.version})`);
      const rep = await b.page.evaluate(() => { const A = window.__sm91, st = A.S.state, E = A.E; const wk = Object.keys(st.userResults).map(Number).sort((a, b) => b - a)[0], r = st.userResults[wk], R = E.matchReport(st, wk); if (!R) return null; const rows = E.statRows(R), g = [R.sc.filter(k => k[0] === 0).length, R.sc.filter(k => k[0] === 1).length]; return { score: r.home? [r.gF, r.gA] : [r.gA, r.gF], goals: g, sh: R.sh, so: R.so, rows: rows.length, motm: rows.some(x => x.id === R.motm), named: rows.every(x => st.players[x.id]) }; });
      ok(rep && rep.rows === 22 && rep.motm && rep.goals[0] === rep.score[0] && rep.goals[1] === rep.score[1] && rep.so[0] >= rep.score[0] && rep.sh[0] >= rep.so[0], `the last match's stored report agrees with the result the game shows (${rep && rep.score.join('-')}; shots ${rep && rep.sh.join(' : ')}, on target ${rep && rep.so.join(' : ')}; twenty-two ratings)`);
      await b.page.reload({ timeout: 15000 }).catch(() => {}); await sleep(700); const cont = await b.has('[data-a="continue"]'); if (cont) await b.click('[data-a="continue"]', 400);
      const f2 = await b.page.evaluate(facts);
      ok(cont && f2 && f2.text === f.text && f2.matches === f.matches && f2.week === f.week, 'closed and opened again with no network, the records come back from the autosave exactly as they were');
      await b.week(); const f3 = await b.page.evaluate(facts); ok(f3.week === f.week + 1 && f3.matches > f.matches && f3.reports[0] >= f.reports[0], 'and the next week adds to them');
      const hosts = [...new Set(b.asked.map(u => u.split('/').slice(0, 3).join('/')))]; ok(hosts.every(h => h === 'https://api.mixpanel.com'), 'the page asked for nothing outside itself but the game\'s existing anonymous usage pings, which the cut network refuses; the record adds no request of its own (' + (hosts.join(' ') || 'none') + ')');
      ok(b.errors.length === 0, 'no page errors offline (' + b.errors.slice(0, 2).join(' | ') + ')');
    } finally { await b.ctx.close(); }
  }

  // ---------------- hot-seat ----------------
  if (PART === 'all' || PART === 'hotseat'){
    console.log('\n=== hot-seat: three managers at one phone');
    const b = await open();
    try {
      await b.startGame(['Ann', 'Bob', 'Cy']);
      const turn = async () => { for (let i = 0; i < 12; i++){ await b.preseason(); if (await b.has('[data-a="play"]')){ await b.click('[data-a="play"]', 400); if (await b.has('[data-a="pm-instant"]')) await b.click('[data-a="pm-instant"]', 400); /* (Q-b5c: one manager plays the week from the Pre-match screen; a hot-seat manager's Ready for kick-off there is pressed on the next turn of this loop) */ await b.finish(); } else if (await b.has('[data-a="pass"]')) await b.click('[data-a="pass"]', 250); else if (await b.has('[data-a="ready"]')) await b.click('[data-a="ready"]', 250); else if (await b.has('[data-a="continue-week"]')) await b.click('[data-a="continue-week"]', 250); else if (await b.has('[data-a="home"]')) await b.click('[data-a="home"]', 200); else break; const w = await b.page.evaluate(() => window.__sm91.S.state.week); if (w !== turn.week){ turn.week = w; break; } } };
      turn.week = await b.page.evaluate(() => window.__sm91.S.state.week); const start = turn.week;
      for (let n = 0; n < 60; n++){ await turn(); if (turn.week >= start + 3) break; }
      // if the screens could not be walked that far, play the remaining weeks through the page's own engine (the same code the Play button runs)
      const via = turn.week >= start + 3? 'screens' : await b.page.evaluate(n => { const A = window.__sm91; while (A.S.state.week < n) A.E.advanceWeek(A.S.state); return 'engine'; }, start + 3);
      const h = await b.page.evaluate(() => { const A = window.__sm91, st = A.S.state, E = A.E; return st.managers.map((m, i) => E.withManager(st, i, s2 => { const wks = Object.keys(s2.userResults).map(Number); return { club: s2.userClub, listed: wks.length, reports: wks.filter(w => E.matchReport(s2, w)).length, own: wks.every(w => { const R = E.matchReport(s2, w); return R && E.statRows(R).filter(x => s2.players[x.id] && s2.players[x.id].club === s2.userClub).length >= 9; }) }; })); });
      ok(h.length === 3 && h.every(x => x.listed >= 3 && x.reports === x.listed && x.own) && new Set(h.map(x => x.club)).size === 3, `after three weeks (${via}) each of the three managers has a report for every one of his own matches, with his own players in it (${h.map(x => x.reports).join(', ')})`);
      ok(b.errors.length === 0, 'no page errors (' + b.errors.slice(0, 2).join(' | ') + ')');
    } finally { await b.ctx.close(); }
  }

  // ---------------- storage: nine heavy saves ----------------
  if (PART === 'all' || PART === 'storage'){
    console.log('\n=== storage: the heaviest game measured, in the autosave and all eight named saves');
    const b = await open();
    try {
      await b.startGame(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
      const grown = await b.page.evaluate(() => { const A = window.__sm91, E = A.E, st = A.S.state; const t0 = performance.now(); let guard = 0; while (!(st.season >= 10 && st.week >= 30) && guard++ < 600){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } } return { season: st.season, week: st.week, ms: Math.round(performance.now() - t0), managers: st.managers.filter(m => !m.retired).length }; });
      note(`eight managers played to season ${grown.season}, week ${grown.week} through the page's engine (${grown.managers} still in work)`);
      await b.page.evaluate(() => { const A = window.__sm91; A.go('saves'); }); await sleep(400);
      let made = 0; for (let i = 0; i < 8; i++){ if (!await b.has('#slotname')) break; await b.page.fill('#slotname', 'Heavy ' + (i + 1)); await b.click('[data-a="saveslot"]', 900); made++; }
      if (await b.has('[data-a="loadslot"]')) await b.click('[data-a="loadslot"]', 1500);   // loading a named save writes it to the autosave too: the ninth heavy save
      const store = await b.page.evaluate(() => { const out = { keys: 0, chars: 0, slots: 0, packed: 0, biggest: 0, auto: 0 }; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i), v = localStorage.getItem(k) || ''; out.keys++; out.chars += k.length + v.length; if (k.startsWith('sm91-slot-')){ out.slots++; if (v.startsWith('gz:')) out.packed++; out.biggest = Math.max(out.biggest, v.length); } else if (v.startsWith('gz:') && v.length > 50000){ out.auto = Math.max(out.auto, v.length); out.packed++; } } let index = []; try { index = JSON.parse(localStorage.getItem('sm91-slots') || '[]'); } catch (e) {} out.index = index.length; return out; });
      ok(made === 8 && store.slots === 8 && store.index === 8 && store.auto > 0 && store.packed === 9, `all eight named saves and the autosave are really in the browser's storage, packed (${store.slots} slots, autosave ${Math.round(store.auto/1000)} thousand characters, the largest slot ${Math.round(store.biggest/1000)} thousand)`); ok(store.auto > 0.9*store.biggest, 'the autosave holds the heavy game too');
      const room = await b.page.evaluate(() => { let n = 0; try { const chunk = 'x'.repeat(100000); for (; n < 200; n++) localStorage.setItem('sm91-probe-' + n, chunk); } catch (e) {} for (let i = 0; i < 200; i++) localStorage.removeItem('sm91-probe-' + i); return n; });
      note(`the nine saves take ${(store.chars/1e6).toFixed(2)} million characters; this browser then had room for about ${(room/10).toFixed(1)} million more (Chromium; other browsers differ: see the report)`);
      ok(store.chars < 2600000, `nine of the heaviest saves measured come to ${(store.chars/1e6).toFixed(2)} million characters, under the 2.6 million taken as the smallest limit among phone browsers`);
      await b.page.reload({ timeout: 15000 }).catch(() => {}); await sleep(700); const cont = await b.has('[data-a="continue"]'); if (cont) await b.click('[data-a="continue"]', 600);
      const f = await b.page.evaluate(facts); ok(cont && f && f.season === grown.season && f.reports.length >= 8 && f.players > 500, `opened again, the heavy game carries on from its autosave with its records (season ${f && f.season}, ${f && f.players} players with a record)`);
      ok(b.errors.length === 0, 'no page errors (' + b.errors.slice(0, 2).join(' | ') + ')');
    } finally { await b.ctx.close(); }
  }

  await browser.close(); server.close();
  console.log(`\n${checks} checks, ${fails} failures`); process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
