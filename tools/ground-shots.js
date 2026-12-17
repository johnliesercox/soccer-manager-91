// Pictures of the painted ground with no match on it: the whole stadium, and each of its four corners at the three
// scales the game draws at, with the crowd still and risen. It is how a change to the stands or the corners is looked at
// (and shown) before and after.
//   node tools/ground-shots.js <site dir> <out dir> [--scales 12,16,24] [--only whole,A,B,C,D] [--side home|away]
// (after python3 build.py; needs playwright)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(process.argv[2] || '.'); const OUT = path.resolve(process.argv[3] || 'ground-shots');
const args = process.argv.slice(4); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const SCALES = opt('scales', '12,16,24').split(',').map(Number); const ONLY = opt('only', 'whole,A,B,C,D').split(','); const SIDE = opt('side', 'home');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort());
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  const click = async (sel, ms = 150) => { await page.click(sel); await sleep(ms); }; const has = sel => page.$(sel).then(x => !!x);
  await page.goto(URL); await sleep(600); await click('[data-a="setup"]', 200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('Ground'); await click('[data-a="start"]', 500);
  if (await has('[data-a="preseason"]')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); }
  await click('[data-a="play"]', 400); await click('[data-a="pm-watch"]', 300);   // (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen, and Watch the match is pressed there; before, Play played the week and Watch was on the Matchday screen. The match watched is the same.)
  await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.playback && v.playback.state().playing && v.renderer && v.renderer.isReady && v.renderer.isReady(); }, null, { timeout: 60000 });
  await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); });
  // every scale's art must be in before a still is taken
  await page.evaluate(async scales => { const AS = window.Matchday.isoAssets; for (const P of scales){ if (AS.ensure) await AS.ensure(P); } }, SCALES).catch(() => {});
  await sleep(1500);
  const shots = [];
  for (const P of SCALES){
    for (const what of ONLY){
      for (const jump of [false, true]){
        if (jump && what === 'whole') continue;
        const data = await page.evaluate(({ P, what, jump, SIDE }) => {
          const MD = window.Matchday, ISO = MD.iso, PR = ISO.projection, DIM = PR.DIM, L = DIM.L, W = DIM.W;
          // the world box the picture must hold
          const boxes = { whole: [-30, L + 30, -30, W + 22, 0, 30], A: [-26, 14, -26, 14, 0, 30], B: [L - 14, L + 26, -26, 14, 0, 30], C: [L - 16, L + 22, W - 16, W + 20, 0, 10], D: [-22, 16, W - 16, W + 20, 0, 14] };
          const b = boxes[what]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          for (const X of [b[0], b[1]]) for (const Y of [b[2], b[3]]) for (const Z of [b[4], b[5]]){ const p = PR.project(X, Y, Z, { P, ox: 0, oy: 0 }); x0 = Math.min(x0, p.sx); x1 = Math.max(x1, p.sx); y0 = Math.min(y0, p.sy); y1 = Math.max(y1, p.sy); }
          const w = Math.ceil(x1 - x0), h = Math.ceil(y1 - y0); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#2B3036'; ctx.fillRect(0, 0, w, h); const cam = { P, ox: -Math.floor(x0), oy: -Math.floor(y0) }, clip = { x: 0, y: 0, w, h };
          ISO.stadium.drawGround(ctx, cam, 7, false, clip, { colours: ['#C8102E', '#1D5BA4'] });
          if (jump) ISO.stadium.drawCrowdReaction(ctx, cam, SIDE, 0.45, 1, clip);
          for (const end of [0, 1]){ ISO.stadium.drawGoal(ctx, cam, end, 'back', ''); ISO.stadium.drawGoal(ctx, cam, end, 'front', ''); }
          return cv.toDataURL('image/png');
        }, { P, what, jump, SIDE });
        const name = `ground-${what}-${P}${jump? '-risen' : ''}.png`; fs.writeFileSync(path.join(OUT, name), Buffer.from(data.split(',')[1], 'base64')); shots.push(name);
      }
    }
  }
  console.log('wrote', shots.length, 'pictures to', OUT, '| page errors:', errors.length, errors.slice(0, 3));
  await browser.close(); server.close(); process.exit(errors.length? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
