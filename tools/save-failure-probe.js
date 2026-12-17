// The failed-save safeguard in a real browser at the size of a phone (29 November 2026).
// test-save-safeguard.js makes storage refuse by rigging it; this tool makes a real browser's storage really full and really
// unavailable, and uses the real download and the real file chooser.
//   quota     how many characters this browser's storage really takes before it refuses (measured, for this engine only);
//   full      the storage is filled for real, a week is played through the game's screens: the warning shows, a named save says
//             "Not saved.", the page opened again has the game as it was last really saved; the game is exported (a real download),
//             room is made, the file is loaded back through the real file chooser, and the game goes on, saved;
//   off       a browser that refuses every write (as some private windows do): the title says so, the game plays and warns;
//   layout    the warning and the Saved games screen at 360 and 384 pixels wide: nothing wider than the screen, buttons big enough.
//   node tools/save-failure-probe.js <site dir> [out dir for pictures] [quota|full|off|layout|all]     (needs playwright)
// Only Chromium is installed here. It is the engine of Chrome and of Samsung Internet. Safari (WebKit) and Firefox are NOT
// exercised by this tool: what it confirms is confirmed for Chromium only.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const SITE = path.resolve(process.argv[2] || '.'), OUT = process.argv[3] && !/^(quota|full|off|layout|all)$/.test(process.argv[3])? path.resolve(process.argv[3]) : null, PART = process.argv[4] || (OUT? 'all' : process.argv[3] || 'all');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, checks = 0; const ok = (c, msg) => { checks++; if (!c){ fails++; console.log('FAIL', msg); } else console.log('ok  ', msg); return !!c; };
const note = msg => console.log('    ', msg);
if (OUT) fs.mkdirSync(OUT, { recursive: true });

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); note('browser: Chromium ' + browser.version());
  const open = async (width = 384, init) => {
    const ctx = await browser.newContext({ viewport: { width, height: 692 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true });
    await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort());
    if (init) await ctx.addInitScript(init);
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
    const has = sel => page.$(sel).then(x => !!x); const click = async (sel, ms = 150) => { await page.click(sel); await sleep(ms); };
    const text = () => page.evaluate(() => document.querySelector('#main').innerText.replace(/\s+/g, ' ').trim());
    const warn = () => page.evaluate(() => { const e = document.querySelector('.savewarn'); return e? e.innerText.replace(/\s+/g, ' ').trim() : ''; });
    const toast = () => page.evaluate(() => document.querySelector('#toast').textContent);
    const preseason = async () => { if (await has('[data-a="preseason"]') && (await page.evaluate(() => document.body.innerText)).includes('Pre-season')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); } };
    const start = async () => { await page.goto(URL); await sleep(600); await click('[data-a="setup"]', 200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('John'); await click('[data-a="start"]', 500); };
    const finish = async () => { for (let i = 0; i < 10; i++){ if (await has('[data-a="md-instant"]')) await click('[data-a="md-instant"]', 250); else if (await has('[data-a="md-skip"]')) await click('[data-a="md-skip"]', 500); else if (await has('[data-a="md-fulltime"]')) await click('[data-a="md-fulltime"]', 250); else if (await has('[data-a="md-continue"]')) await click('[data-a="md-continue"]', 250); else if (await has('[data-a="continue-week"]')) await click('[data-a="continue-week"]', 250); else break; } };
    const week = async () => { await preseason(); await click('[data-a="play"]', 400); if (await has('[data-a="pm-instant"]')) await click('[data-a="pm-instant"]', 400);   /* (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen; Instant result there plays the week, as Play did) */ await finish(); await page.evaluate(() => window.__sm91.go('home')); await sleep(200); };
    const wk = () => page.evaluate(() => window.__sm91.S.state? window.__sm91.S.state.week : null);
    const shot = async name => { if (OUT) await page.screenshot({ path: path.join(OUT, name) }); };
    const fits = () => page.evaluate(() => { const w = window.innerWidth; const wide = Array.from(document.querySelectorAll('#app *')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > w + 0.5 || r.left < -0.5); }).length; const b = Array.from(document.querySelectorAll('.savewarn .b, [data-a="exportgame"], [data-a="importgame"]')).map(e => Math.round(e.getBoundingClientRect().height)); return { page: document.documentElement.scrollWidth, w, wide, buttons: b }; });
    return { ctx, page, errors, has, click, text, warn, toast, start, week, wk, shot, fits, preseason };
  };
  // fill the storage for real: big blocks first, then smaller, until nothing more of that size fits
  const fill = `(leave) => { let n = 0, total = 0; for (const size of [500000, 50000, 5000]){ const block = 'x'.repeat(size); for (;;){ try { localStorage.setItem('zz-fill-' + n, block); n++; total += size; } catch (e) { break; } } } for (let i = 0; i < leave && n > 0; i++){ n--; localStorage.removeItem('zz-fill-' + n); } return { n, total }; }`;
  const unfill = `() => { const ks = []; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k.startsWith('zz-fill-')) ks.push(k); } ks.forEach(k => localStorage.removeItem(k)); return ks.length; }`;

  if (PART === 'all' || PART === 'quota'){
    console.log('\n=== quota: what this browser\'s storage really takes');
    const b = await open(); try { await b.page.goto(URL); await sleep(400);
      const q = await b.page.evaluate(`(${fill})(0)`); const used = await b.page.evaluate(() => { let t = 0; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); t += k.length + localStorage.getItem(k).length; } return t; }); await b.page.evaluate(`(${unfill})()`);
      ok(used > 2000000, `measured: this browser (Chromium ${browser.version()}) takes ${(used/1e6).toFixed(2)} million characters for one site before it refuses`);
      note('NOT measured here: Safari on an iPhone or iPad, and Firefox. Their limits are commonly given as about half of this (Safari) and about the same (Firefox); those are figures from general knowledge, not from this tool.');
    } finally { await b.ctx.close(); } }

  if (PART === 'all' || PART === 'full'){
    console.log('\n=== full: the storage is really full during a game');
    const b = await open(); try { await b.start(); await b.week(); const w0 = await b.wk();
      ok(!(await b.warn()) && await b.page.evaluate(() => localStorage.getItem('sm91-save') !== null), `a game started and a week played with storage working: no warning, and the game (week ${w0}) is in storage`);
      await b.page.evaluate(() => window.__sm91.go('home')); await sleep(150); await b.click('[data-a="saves"]', 300); await b.page.fill('#slotname', 'Before it filled'); await b.click('[data-a="saveslot"]', 900);
      ok(await b.toast() === 'Saved.', 'a named save made: "Saved."'); await b.click('[data-a="back"]', 200);
      const f = await b.page.evaluate(`(${fill})(0)`); note(`storage filled for real with ${(f.total/1e6).toFixed(2)} million characters of padding`);
      await b.week(); const w1 = await b.wk(), words = await b.warn();
      ok(w1 === w0 + 1 && /This game is not being saved\./.test(words) && /lost when this page closes/.test(words), `the next week is played (week ${w1}) and Home says: "${words.slice(0, 110)}..."`);
      await b.shot('save-warning-home-384.png');
      for (const nav of ['squad', 'club', 'table']){ await b.click(`[data-nav="${nav}"]`, 200); }
      ok(/not being saved/.test(await b.warn()), 'the warning is still there on other screens');
      await b.click('[data-nav="home"]', 200); await b.click('.savewarn [data-a="saves"]', 300); await b.page.fill('#slotname', 'While full'); await b.click('[data-a="saveslot"]', 900);
      const t = await b.toast(), body = await b.text(); ok(t === 'Not saved.' && /Not saved\./.test(body) && !/While full/.test(body.replace(/value="[^"]*"/g, '')), 'a named save while full says "Not saved." and is not listed');
      const listed = await b.page.evaluate(() => JSON.parse(localStorage.getItem('sm91-slots') || '[]').map(s => s.name)); ok(listed.length === 1 && listed[0] === 'Before it filled', 'the list in storage still holds only the save that really exists');
      await b.shot('save-failed-saves-384.png');
      // really not saved: a second page on the same storage
      const p2 = await b.ctx.newPage(); await p2.goto(URL); await sleep(700); const stored = await p2.evaluate(() => window.__sm91.S.state && window.__sm91.S.state.week); await p2.close();
      ok(stored === w0, `the page opened again finds the game at week ${stored}: the week played while storage was full really was not kept`);
      // export: a real download
      const [dl] = await Promise.all([b.page.waitForEvent('download', { timeout: 15000 }), b.page.click('[data-a="exportgame"]')]); const file = path.join(OUT || require('os').tmpdir(), dl.suggestedFilename()); await dl.saveAs(file); await sleep(200);
      const raw = fs.readFileSync(file, 'utf8'); let game = null; try { game = JSON.parse(raw.startsWith('gz:')? zlib.gunzipSync(Buffer.from(raw.slice(3), 'base64')).toString('utf8') : raw); } catch (e) {}
      ok(/^soccer-manager-91-.*-season-1-week-\d+\.sm91$/.test(dl.suggestedFilename()) && game && game.week === w1 && game.v === 4, `export downloads a real file (${dl.suggestedFilename()}, ${Math.round(raw.length/1000)} thousand characters) holding the game at week ${game && game.week}, the week that storage refused`);
      ok(/Exported as soccer-manager-91-/.test(await b.text()), 'and the screen says what it was called and where to look');
      // room is made; the file is loaded back through the real file chooser in a page that has lost the unsaved week
      await b.page.evaluate(`(${unfill})()`); await b.page.reload(); await sleep(700); ok(await b.wk() === w0, `after a reload the page is back at week ${w0}`);
      await b.click('[data-a="saves"]', 300); const [fc] = await Promise.all([b.page.waitForEvent('filechooser', { timeout: 10000 }), b.page.click('[data-a="importgame"]')]); await fc.setFiles(file); await sleep(900);
      ok(await b.wk() === w1 && await b.toast() === 'Loaded from the file.' && !(await b.warn()), `the exported file is chosen in the browser's own file chooser and the game is back at week ${w1}, with no warning`);
      const p3 = await b.ctx.newPage(); await p3.goto(URL); await sleep(700); const again = await p3.evaluate(() => window.__sm91.S.state && window.__sm91.S.state.week); await p3.close(); ok(again === w1, 'and this time it really is saved: the page opened again finds week ' + again);
      await b.week(); ok(await b.wk() === w1 + 1 && !(await b.warn()), 'the game goes on, saving as usual');
      ok(b.errors.length === 0, 'no page errors (' + b.errors.slice(0, 2).join(' | ') + ')');
    } finally { await b.ctx.close(); } }

  if (PART === 'all' || PART === 'off'){
    console.log('\n=== off: a browser that refuses every write');
    const b = await open(384, () => { const P = Storage.prototype; P.setItem = function(){ throw new DOMException('The operation is insecure.', 'SecurityError'); }; }); try {
      await b.page.goto(URL); await sleep(600); const title = await b.text();
      ok(/This browser is not keeping saved games\./.test(title) && /Load a game from a file/.test(title), 'the title screen says this browser is not keeping saved games, and offers to load a game from a file'); await b.shot('storage-off-title-384.png');
      await b.click('[data-a="setup"]', 200); const ins = await b.page.$$('.mgrname'); if (ins[0]) await ins[0].fill('John'); await b.click('[data-a="start"]', 500);
      ok(/This game is not being saved\./.test(await b.warn()), 'a game starts and says at once that it is not being saved');
      await b.week(); ok(await b.wk() === 2 && /not being saved/.test(await b.warn()), 'a week is played and the warning stands');
      const [dl] = await Promise.all([b.page.waitForEvent('download', { timeout: 15000 }), b.page.click('.savewarn [data-a="exportgame"]')]); ok(/\.sm91$/.test(dl.suggestedFilename()), 'the game can be exported to a file from the warning itself (' + dl.suggestedFilename() + ')');
      ok(b.errors.length === 0, 'no page errors (' + b.errors.slice(0, 2).join(' | ') + ')');
    } finally { await b.ctx.close(); } }

  if (PART === 'all' || PART === 'layout'){
    console.log('\n=== layout: the warning and the Saved games screen on a narrow phone');
    for (const width of [360, 384]){ const b = await open(width, () => { const P = Storage.prototype; const real = P.setItem; P.setItem = function(k, v){ if (window.__refuse) throw new DOMException('full', 'QuotaExceededError'); return real.call(this, k, v); }; }); try {
        await b.start(); await b.page.evaluate(() => { window.__refuse = true; }); await b.week();
        const f1 = await b.fits(); ok(f1.page <= f1.w && f1.wide === 0 && f1.buttons.every(h => h >= 40), `${width} pixels, Home with the warning: nothing wider than the screen, buttons ${f1.buttons.join(' and ')} pixels high`); await b.shot(`save-warning-home-${width}.png`);
        await b.click('[data-nav="squad"]', 200); const f2 = await b.fits(); ok(f2.page <= f2.w && f2.wide === 0, `${width} pixels, Squad with the warning: nothing wider than the screen`);
        await b.click('[data-nav="home"]', 200); await b.click('.savewarn [data-a="saves"]', 300); await b.click('[data-a="saveslot"]', 700); const f3 = await b.fits(); ok(f3.page <= f3.w && f3.wide === 0 && f3.buttons.every(h => h >= 40), `${width} pixels, Saved games after a failed save: nothing wider than the screen, buttons at least ${Math.min(...f3.buttons)} pixels high`); await b.page.evaluate(() => window.scrollTo(0, 0)); await b.shot(`save-failed-saves-${width}.png`);
        if (OUT){ await b.page.evaluate(() => { const e = document.querySelector('[data-a="exportgame"]:not(.small)'); if (e) e.scrollIntoView({ block: 'center' }); }); await sleep(150); await b.shot(`saves-export-import-${width}.png`); }
      } finally { await b.ctx.close(); } } }

  await browser.close(); server.close();
  console.log(`\n${checks} checks, ${fails} failures`); process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
