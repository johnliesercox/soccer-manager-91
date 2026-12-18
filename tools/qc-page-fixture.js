'use strict';
// Stage Q, Q-c1 (diagnosis): the FIXED SET OF MATCHES (tools/qc-fixture.js) built inside the customer page at the Galaxy's size,
// exactly as tools/qc-node.js builds them in Node (the timeline and the scene of each match, a first pass and then a second, the
// second reported), so that the time to build the same matches can be compared between the browser and Node. It answers whether
// the longer builds seen in the page come from the matches watched there or from building in the browser itself.
//   node tools/qc-page-fixture.js <site dir> <fixture.json> [--rate 1] [--file soccer-manager-91.html]
// Nothing is sent (every host but 127.0.0.1 is refused); the page runs in a fresh browser profile of its own.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const SITE = path.resolve(argv[0]), FX = path.resolve(argv[1]), RATE = +opt('rate', 1), FILE = opt('file', 'soccer-manager-91.html');
const server = http.createServer((req, res) => { const p = req.url.split('?')[0]; const f = p === '/fixture.json'? FX : path.join(SITE, p === '/'? FILE : p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': f.endsWith('.json')? 'application/json' : 'text/html' }); fs.createReadStream(f).pipe(res); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  let outside = 0; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => { outside++; r.abort(); });
  await ctx.addInitScript(() => { try { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); } catch (e) {} });
  const page = await ctx.newPage(); await page.goto(URL); await page.waitForSelector('[data-a="setup"]'); await new Promise(r => setTimeout(r, 1500));
  const cdp = await ctx.newCDPSession(page); if (RATE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  const r = await page.evaluate(async () => { const FX = await (await fetch('/fixture.json')).json(), MD = window.Matchday; const now = () => performance.now();
    const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length*p))]; };
    const build = p => { const c = JSON.parse(JSON.stringify(p)); const t0 = now(); const tl = MD.withTimeline(c); const t1 = now(); MD.createScene(tl); return { tl: t1 - t0, total: now() - t0 }; };
    const first = build(FX.whole[0].pres); const p1 = FX.whole.map(x => build(x.pres)); const p2 = FX.whole.map(x => build(x.pres));
    return { cold: Math.round(first.total), firstPassMean: Math.round(p1.reduce((s, x) => s + x.total, 0)/p1.length), warmMedian: Math.round(q(p2.map(x => x.total), 0.5)), warmSlowestTenth: Math.round(q(p2.map(x => x.total), 0.9)), version: window.__sm91.version }; });
  await browser.close(); server.close();
  console.log(`the fixed matches built in the page (${r.version}, processor slowed ${RATE}x): first match ${r.cold} ms; first pass mean ${r.firstPassMean} ms; second pass median ${r.warmMedian} ms, slowest tenth ${r.warmSlowestTenth} ms; requests beyond 127.0.0.1 ${outside}`);
})().catch(e => { console.error(e); process.exit(1); });
