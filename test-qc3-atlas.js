'use strict';
// Stage Q, Q-c3 (John, 21 December 2026, 13:57: "Reduce unnecessary player picture and canvas creation during playback"; "All
// graphical frame checksums ... must remain identical"). The player pictures now share small canvases (pages) instead of each
// having a canvas of its own (src/matchday/iso-assets.js). In a real browser, on the customer game:
//   1. every picture a match asks for (collected while a match plays) has exactly the same pixels in its cell as on a canvas of
//      its own, for every size of picture the match uses;
//   2. drawn as the view draws it, at full size straight from its cell and smaller with smoothing (the zoomed-out camera: 0.85,
//      0.7, 0.62 and 0.5 of its size) from the canvas of its size that alone() fills, it puts exactly the same pixels on the screen
//      as from a canvas of its own;
//   3. when the cache gives a picture up its cell is used again, the picture given up is marked dead, and the view never draws
//      a dead picture as a man's held-over picture (iso-actors.js);
//   4. a minute of play makes a few hundred canvases at most, where it made over ten thousand;
//   5. nothing is asked of any host but 127.0.0.1.
//   node test-qc3-atlas.js
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
require('child_process').execSync('python3 build.py', { cwd: __dirname, stdio: 'ignore' });
let pass = 0, fail = 0; const ok = (c, m) => { if (c){ pass++; if (process.env.SM91_VERBOSE) console.log('ok   ', m); } else { fail++; console.log('FAIL', m); } };
const SITE = __dirname, FILE = 'soccer-manager-91.html';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/' + FILE; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const INIT = () => { try { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); localStorage.setItem('sm91-nick-skipped', '1'); } catch (e) {}
  try { if (navigator.sendBeacon) navigator.sendBeacon = () => false; } catch (e) {}
  window.__canvases = 0; const ce = Document.prototype.createElement; Document.prototype.createElement = function(tag){ if (String(tag).toLowerCase() === 'canvas') window.__canvases++; return ce.apply(this, arguments); }; };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  let outside = 0; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => { outside++; r.abort(); }); await ctx.addInitScript(INIT);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL); await page.waitForSelector('[data-a="setup"]', { timeout: 60000 });
  await page.evaluate(() => { const A = window.__sm91, E = A.E; const g = E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'Atlas'; A.S.state = g; for (let w = 0; w < 9; w++) E.advanceWeek(g); A.go('home'); });
  await page.waitForFunction(() => { const A = window.Matchday.isoAssets; const st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false;
    return !A.planeState || [16, 12].every(s => ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0); }, null, { timeout: 120000 });
  // collect what a match asks for: every picture's arguments, while forty seconds of a match play
  await page.evaluate(() => { const AS = window.Matchday.isoAssets; window.__asked = new Map(); const g = AS.get;
    AS.get = function(kit, variant, dir, pose, frame, spr){ const r = g.apply(this, arguments); const k = JSON.stringify([kit, variant, dir, pose, frame, spr]); if (r && !window.__asked.has(k)) window.__asked.set(k, [kit, variant, dir, pose, frame, spr]); return r; }; });
  await page.evaluate(() => document.querySelector('[data-a="play"]').click()); await page.waitForFunction(() => window.__sm91.S.screen === 'prematch');
  const c0 = await page.evaluate(() => window.__canvases);
  await page.evaluate(() => document.querySelector('[data-a="pm-watch"]').click());
  await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.started; }, null, { timeout: 120000 });
  await sleep(40000);
  const r = await page.evaluate(() => { const AS = window.Matchday.isoAssets; const asked = Array.from(window.__asked.values()); const v = window.__sm91.S.md.viewer;
    const playing = v && v.playback ? v.playback.state().playing : null; const held = AS.held(); return { n: asked.length, playing, held, canvases: window.__canvases }; });
  ok(r.n > 2000, `a match's pictures were collected (${r.n} different pictures asked for in forty seconds of play)`);
  ok(r.canvases - c0 < 1000, `forty seconds of play made ${r.canvases - c0} canvases in all (before Q-c3: about 7,500); the cache holds ${r.held.pictures} pictures on ${r.held.pages} pages`);
  await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v && v.playback) v.playback.pause && v.playback.pause(); });
  // 1 and 2: each picture with and without the pages
  const cmp = await page.evaluate(() => { const AS = window.Matchday.isoAssets, G = AS.get; const asked = Array.from(window.__asked.values()); const ZK = [1, 0.85, 0.7, 0.62, 0.5];
    const px = p => { const c = p.getContext('2d').getImageData(0, 0, p.width, p.height).data; return c; };
    const hashOf = d => { let h = 0x811c9dc5; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return (h >>> 0).toString(16); };
    const stage = document.createElement('canvas'); stage.width = 160; stage.height = 160; const sx = stage.getContext('2d');
    const draw = (p, zk) => { sx.clearRect(0, 0, 160, 160); sx.imageSmoothingEnabled = false; const sw = Math.max(1, Math.round(p.width*zk)), sh = Math.max(1, Math.round(p.height*zk)), bx = 80 - (sw>>1), by = 120 - Math.round(p.feet*zk);
      if (zk !== 1){ sx.imageSmoothingEnabled = true; sx.drawImage(p.canvas? AS.alone(p) : p, bx, by, sw, sh); sx.imageSmoothingEnabled = false; }
      else { const x = 80 - (p.width>>1), y = 120 - p.feet; if (p.canvas) sx.drawImage(p.canvas, p.sx, p.sy, p.width, p.height, x, y, p.width, p.height); else sx.drawImage(p, x, y); }
      return hashOf(sx.getImageData(0, 0, 160, 160).data); };
    const run = on => { AS.useAtlas(on); const out = []; let inCells = 0, fromSheet = 0; for (const a of asked){ const p = G.apply(AS, a); if (!p){ out.push(null); continue; } if (p.canvas) inCells++; else if (p.fromSheet) fromSheet++; else if (on && (window.__alone = window.__alone || []).length < 5) window.__alone.push(JSON.stringify([a[0].gk, a[0].card, a[2], a[3], a[4], a[5], p.width, p.height]));
        out.push({ w: p.width, h: p.height, feet: p.feet, own: hashOf(px(p)), drawn: ZK.map(z => draw(p, z)) }); } return { out, inCells, fromSheet }; };
    const byZ = ZK.map(() => 0); const off = run(false), on = run(true); let same = 0, sameDrawn = 0, sizes = new Set(), diffs = []; const sprs = new Set();
    for (let i = 0; i < asked.length; i++){ const a = off.out[i], b = on.out[i]; if (!a || !b){ if (a !== b) diffs.push('missing ' + JSON.stringify(asked[i].slice(2))); continue; }
      sizes.add(a.w + 'x' + a.h); sprs.add(asked[i][5]);
      if (a.w === b.w && a.h === b.h && a.feet === b.feet && a.own === b.own) same++; else diffs.push('pixels ' + JSON.stringify(asked[i].slice(2)));
      if (a.drawn.every((x, k) => x === b.drawn[k])) sameDrawn++; else diffs.push('drawn ' + JSON.stringify(asked[i].slice(2))); a.drawn.forEach((x, k) => { if (x !== b.drawn[k]) byZ[k]++; }); }
    return { n: asked.length, same, sameDrawn, inCells: on.inCells, fromSheet: on.fromSheet, offCells: off.inCells, sizes: sizes.size, sprs: Array.from(sprs), byZ, alone: window.__alone || [], diffs: diffs.slice(0, 5) }; });
  ok(cmp.offCells === 0 && cmp.inCells + cmp.fromSheet === cmp.n && cmp.fromSheet < cmp.n*0.01, `with the pages off every picture is a canvas of its own, with them on every picture made from the library's one-byte copy sits in a cell (${cmp.inCells} of ${cmp.n}; ${cmp.fromSheet} drawn from the sheet image keep a canvas of their own, as before)` + (cmp.alone.length? ': not in a cell ' + cmp.alone.join(' ') : ''));
  ok(cmp.same === cmp.n, `every picture has exactly the same pixels in its cell as on a canvas of its own (${cmp.same} of ${cmp.n}, ${cmp.sizes} sizes, picture scales ${cmp.sprs.join(', ')})` + (cmp.diffs.length? ': ' + cmp.diffs.join('; ') : ''));
  ok(cmp.sameDrawn === cmp.n, `drawn as the view draws it, full size and at 0.85, 0.7, 0.62 and 0.5 with smoothing, every picture puts the same pixels on the screen (${cmp.sameDrawn} of ${cmp.n}; differing at each scale ${cmp.byZ.join(', ')})`);
  // 3: a picture given up is marked dead and its cell is used again
  const ev = await page.evaluate(() => { const AS = window.Matchday.isoAssets; AS.useAtlas(true); const asked = Array.from(window.__asked.values()); const first = AS.get.apply(AS, asked[0]);
    const kit0 = asked[0][0]; let made = 0; const cells = new Set(); let reused = false;
    outer: for (let c = 0; c < 400; c++){ const kit = Object.assign({}, kit0, { primary: '#' + (0x100000 + c*2731).toString(16).slice(-6) }); for (const a of asked.slice(0, 40)){ const p = AS.get(kit, a[1], a[2], a[3], a[4], a[5]); if (!p) continue; made++;
        if (p.canvas === first.canvas && p.sx === first.sx && p.sy === first.sy && p !== first) { reused = true; } if (first.dead && reused) break outer; } }
    return { made, dead: first.dead, reused, size: AS.cacheSize() }; });
  ok(ev.dead && ev.reused, `a picture given up by the full cache is marked dead and its cell holds a new picture (after ${ev.made} more pictures; cache ${ev.size})`);
  const src = fs.readFileSync(path.join(__dirname, 'src/matchday/renderers/iso-actors.js'), 'utf8');
  ok(/a\.shown && a\.shownSpr===spr && !a\.shown\.dead/.test(src), 'a man\'s held-over picture is never a dead one (iso-actors.js)');
  ok(outside === 0, `nothing asked of any host but 127.0.0.1 (${outside})`);
  ok(errors.length === 0, 'no page errors' + (errors.length? ': ' + errors.slice(0, 3).join('; ') : ''));
  await browser.close(); server.close();
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL', e && e.stack || e); process.exit(1); });
