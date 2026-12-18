'use strict';
// Stage Q, Q-c1: a check of a Q-c bench copy (tools/qc-device-bench.js) before it goes to John's Galaxy. In a stand-in browser at
// the Galaxy's size it puts a saved game and a saved slot in the browser's store first (as John's own would be), runs the bench to
// the end, and then proves: the bench finished ("done", nothing STOPPED); the saved game and slot are byte for byte as they were
// and no other key outside the bench's own was written; no request went beyond the file itself (any is refused and counted).
//   node tools/qc-device-bench-check.js <bench copy .html>          exit code 1 if any of these fails
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const FILE = path.resolve(process.argv[2] || ''); if (!fs.existsSync(FILE)){ console.error('usage: node tools/qc-device-bench-check.js <bench copy .html>'); process.exit(2); }
const server = http.createServer((req, res) => { if (req.url.split('?')[0] !== '/'){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(FILE).pipe(res); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  const outside = []; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => { outside.push(r.request().url()); r.abort(); });
  // John's own store, put there before the bench copy is first opened
  const MINE = { 'sm91-save': '{"john":"a saved game that must not change"}', 'sm91-slots': '[{"name":"John slot","data":"must not change"}]', 'sm91-analytics': 'on' };
  await ctx.addInitScript(m => { if (!sessionStorage.getItem('seeded')){ for (const k in m) localStorage.setItem(k, m[k]); sessionStorage.setItem('seeded', '1'); } }, MINE);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL); await page.waitForSelector('#qa-run'); await new Promise(r => setTimeout(r, 1500));
  const t0 = Date.now(); await page.click('#qa-run');
  await page.waitForFunction(() => /\ndone$|STOPPED/.test(document.getElementById('qa-out').textContent), null, { timeout: 900000 });
  const text = await page.evaluate(() => document.getElementById('qa-out').textContent);
  const store = await page.evaluate(() => { const real = window.__benchRealStore, o = {}; for (let i = 0; i < real.length; i++){ const k = real.key(i); o[k] = real.getItem(k); } return o; });
  await browser.close(); server.close();
  const mineOk = Object.entries(MINE).every(([k, v]) => store[k] === v), others = Object.keys(store).filter(k => !(k in MINE) && !k.startsWith('sm91-qa-bench:'));
  console.log(text); console.log('----');
  console.log(`ran ${Math.round((Date.now() - t0)/1000)} s; finished: ${/\ndone$/.test(text)}; your saved game and slot unchanged: ${mineOk}; keys written outside the bench's own: ${others.length? others.join(', ') : 'none'}; requests beyond the file: ${outside.length}; page errors: ${errors.length}`);
  process.exit(/\ndone$/.test(text) && mineOk && !others.length && !outside.length && !errors.length? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
