// Stage Q, Q-b5e, UI17: what keeping 400 movements instead of 200 adds to a saved game, and whether eight named saves of the largest
// game (eight managers) still fit in a real browser's storage (John, 18 December 2026, 11:22: "Please complete the proposed
// compressed save-size measurements and the maximum eight-manager, eight-save-slot test."). NOT PART OF THE GAME.
//
// 1. In node: the same games played twice, once with the ledger rule off and once on (every other rule as the customer build has
//    it, so the two games differ only in how much of the record is kept). Sizes as the game stores them: the JSON, then gzipped and
//    written as base64 with "gz:" in front (Pack.pack in ui.html), so the stored figure is the one that counts against the quota.
// 2. In Chromium, the customer build served on 127.0.0.1 (any request to another host refused): an eight-manager game played for
//    three seasons in the page by the engine, then the game in progress and eight named saves of it, through the page's own save
//    functions. It reports what storage holds, checks every save was reported as kept, and loads the eighth back.
//
//   node tools/qb5e-save-size.js [<customer build, soccer-manager-91.html>]
const zlib = require('zlib'), path = require('path'), fs = require('fs'), http = require('http');
const ROOT = path.join(__dirname, '..'), FILE = path.resolve(process.argv[2] || path.join(ROOT, 'soccer-manager-91.html'));
const E = require(path.join(ROOT, 'engine.js'));
const stored = json => 3 + Math.ceil(zlib.gzipSync(Buffer.from(json, 'utf8')).length / 3) * 4;   // "gz:" + base64 of the gzip
const kb = n => (n / 1024).toFixed(1) + ' KB';
const play = (o, weeks, ledgerOn) => {
  E.CFG.QB5E.LEDGER = ledgerOn; const st = E.newGame({ seed: o.seed, managers: o.managers, gameId: 'size-' + o.seed, mode: o.mode });
  for (let w = 0; w < weeks; w++){ for (let i = 0; i < st.managers.length; i++) E.withManager(st, i, s => { const u = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, u, u.formation).map(x => x.p.id); });
    E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } }
  E.saveCurrent(st); E.CFG.QB5E.LEDGER = true; return st; };
const lines = [];
const say = s => { console.log(s); lines.push(s); };
say('UI17: a saved game with 200 and with 400 movements kept. The same game played twice; only the ledger rule differs.');
say('stored = what the game writes to storage (gzip, then base64, "gz:" in front).\n');
for (const o of [{ label: 'one manager, Division 4, 3 seasons', seed: 501, managers: ['John'], weeks: 126 }, { label: 'one manager, Big job (Division 1), 3 seasons', seed: 502, managers: ['John'], weeks: 126, mode: 'big' }, { label: 'eight managers, 3 seasons', seed: 503, managers: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], weeks: 126 }]){
  const a = play(o, o.weeks, false), b = play(o, o.weeks, true);
  const ja = JSON.stringify(a), jb = JSON.stringify(b), la = a.managers.map(m => a.clubs[m.userClub].ledger.length), lb = b.managers.map(m => b.clubs[m.userClub].ledger.length);
  say(`${o.label}: movements kept ${la.join('/')} -> ${lb.join('/')}`);
  say(`   JSON ${kb(ja.length)} -> ${kb(jb.length)} (+${kb(jb.length - ja.length)}, ${((jb.length / ja.length - 1) * 100).toFixed(1)}%); stored ${kb(stored(ja))} -> ${kb(stored(jb))} (+${kb(stored(jb) - stored(ja))}, ${((stored(jb) / stored(ja) - 1) * 100).toFixed(1)}%)`);
}

(async () => {
  let chromium; try { ({ chromium } = require('playwright')); } catch (e){ say('\n(playwright not found: the browser part is not run)'); return finish(); }
  const server = await new Promise(done => { const s = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(FILE).pipe(res); }); s.listen(0, '127.0.0.1', () => done(s)); });
  const browser = await chromium.launch(); const ctx = await browser.newContext({ serviceWorkers: 'block' });
  let refused = 0; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => { refused++; return r.abort(); });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForTimeout(700);
  await page.click('[data-a="setup"]'); await page.waitForTimeout(150); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await page.waitForTimeout(400);
  const r = await page.evaluate(async () => {
    const A = window.__sm91, E = A.E, S = A.S;
    const g = E.newGame({ seed: 503, managers: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], gameId: 'size-503' }); E.setCurrent(g, 0); S.state = g;
    for (let w = 0; w < 126; w++){ for (let i = 0; i < g.managers.length; i++) E.withManager(g, i, s => { const u = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, u, u.formation).map(x => x.p.id); });
      E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } }
    E.setCurrent(g, 0); const ledgers = g.managers.map(m => g.clubs[m.userClub].ledger.length);
    const kept = []; kept.push(await A.save());
    for (let i = 0; i < 8; i++){ const s = await A.saveSlot('Save ' + (i + 1)); kept.push(!!s); }
    let total = 0, n = 0, biggest = 0; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i), v = localStorage.getItem(k) || ''; total += k.length + v.length; n++; if (k.indexOf('slot-') >= 0) biggest = Math.max(biggest, v.length); }
    const slots = JSON.parse(localStorage.getItem('sm91-slots') || '[]');
    // what one more 1 MB costs: does storage still take it? (a measure of the room left, then taken out again)
    let room = 0; try { for (let mb = 1; mb <= 20; mb++){ localStorage.setItem('qb5e-room', 'x'.repeat(mb * 1024 * 512)); room = mb * 0.5; } } catch (e){} localStorage.removeItem('qb5e-room');
    // load the eighth back and compare with the game in hand
    const before = (E.saveCurrent(g), JSON.stringify(g)); const last = slots[0]; let same = null;
    // read back through the page's own storage (unpacked as Load would): the same text as the game in progress saved from the same
    // game, and the same game (week, every manager's record of movements)
    if (last){ const back = await A.Store.get('sm91-slot-' + last.id), auto = await A.Store.get('sm91-save'), b = JSON.parse(back);
      same = back === auto && b.week === g.week && b.season === g.season && b.managers.map(m => b.clubs[m.userClub].ledger.length).join() === ledgers.join(); }
    return { ledgers, kept, total, n, biggest, slots: slots.length, room, same, packed: (localStorage.getItem('sm91-save') || '').slice(0, 3) };
  });
  say(`\nIn Chromium, the customer build: an eight-manager game after 3 seasons (movements kept ${r.ledgers.join('/')}).`);
  say(`   the game in progress and eight named saves: ${r.kept.filter(Boolean).length} of 9 reported as kept; named saves listed: ${r.slots}; stored as "${r.packed}..."`);
  say(`   storage holds ${r.n} entries, ${(r.total / 1048576).toFixed(2)} million characters in all; one save ${(r.biggest / 1024).toFixed(0)} thousand characters`);
  say(`   room still left after all nine: at least ${r.room} million characters more were accepted`);
  say(`   the newest named save, read back through the page's storage: ${r.same === null ? 'not tried' : r.same ? 'identical to the game saved' : 'DIFFERENT'}`);
  say(`   page errors ${errors.length}; requests to other hosts refused ${refused}`);
  await browser.close(); server.close(); finish();
})().catch(e => { console.log('FAILED', e && e.stack || e); process.exit(1); });
function finish(){ const out = process.env.QB5E_SIZE_OUT; if (out) fs.writeFileSync(out, lines.join('\n') + '\n'); }
