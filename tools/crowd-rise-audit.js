// The crowd's rise for a goal, checked over the whole ground: nothing may appear in a risen picture that is not a piece of
// the crowd lifted a little from where it stands.
//
// When a goal goes in the stands that hold the scoring side's support rise in a wave: the game draws lifted bands of each
// stand's people over the painted ground (iso-stadium.js drawCrowdReaction). Until Milestone 4 Stage A2 a stand's whole
// texture was lifted, and the cut end of one section could show over the next as a dark block; a corner's lifted people
// could show over the stand in front of it. This audit looks for anything of that kind, everywhere, at every phase.
//
// The rule. Paint the ground still (S) and risen (R). A pixel of R that differs from S must be a pixel of S from a little
// lower down: R(x, y) = S(x + dx, y + d) for some dx of -1, 0 or 1 and some d from -1 to the wave's height plus two. A
// lifted spectator passes (he is himself, a few pixels up); a wall, a roof, a cut end or a gap that was not there does not.
// (Drawn the old way, ?pictures=m3, the near terrace's front row stands behind the hoardings and rises behind them, so there
// the still ground without its hoardings is allowed as well: a shoulder coming up over a hoarding is that man's shoulder.
// From the closeout of Stage A2 the hoardings stand behind that row and are drawn before it, and no such allowance is made.)
// The pixels that fail are gathered into blobs, and a blob of more than a few pixels is reported with its place.
//
//   node tools/crowd-rise-audit.js <site dir> [--scales 24,16,12] [--out <dir for pictures of the worst places>] [--json out.json] [--limit 64]
// It runs both sides' goals, fifteen phases across one beat of the tallest wave (a big goal's, half as high again as an
// ordinary one; the camera flashes are kept out of it by looking late in the celebration and scaling the wave back up),
// with the generated crowd under the stands sitting and standing, over every tile of the ground at each size. The crowd's
// seed is one the rise masks were not made with.
// Exits 1 if any blob is larger than --limit pixels (default 64: less than one spectator's head and shoulders at the close size).
// (after python3 build.py; needs playwright)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(process.argv[2] || '.'); const args = process.argv.slice(3); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const SCALES = opt('scales', '24,16,12').split(',').map(Number); const OUT = opt('out', ''); const JSON_OUT = opt('json', ''); const LIMIT = +opt('limit', 64);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort());
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  const click = async (sel, ms = 150) => { await page.click(sel); await sleep(ms); }; const has = sel => page.$(sel).then(x => !!x);
  await page.goto(URL + (process.env.SM91_QUERY || '')); await sleep(600); await click('[data-a="setup"]', 200); await click('[data-a="start"]', 500);
  if (await has('[data-a="preseason"]')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); }
  await click('[data-a="play"]', 400); await click('[data-a="pm-watch"]', 300);   // (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen, and Watch the match is pressed there; before, Play played the week and Watch was on the Matchday screen. The match watched is the same.)
  await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.playback && v.playback.state().playing && v.renderer && v.renderer.isReady && v.renderer.isReady(); }, null, { timeout: 60000 });
  await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); });
  await page.evaluate(async scales => { const AS = window.Matchday.isoAssets; for (const P of scales){ if (AS.ensure) await AS.ensure(P); } }, SCALES).catch(() => {});
  await sleep(1500);
  const all = { scales: {}, worst: [] }; let bad = 0;
  for (const P of SCALES){
    const res = await page.evaluate(({ P, keep }) => {
      const MD = window.Matchday, ISO = MD.iso, PR = ISO.projection, DIM = PR.DIM, T = 512, WAVE = ISO.stadium.WAVE;
      const BIG = 1.5, D = Math.ceil(P*WAVE.amp*BIG) + 2, H = T + D + 2; const boardsTex = MD.isoAssets.pieceTexture(P, 'boards'); const nearTex = MD.isoAssets.pieceTexture(P, 'near');
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const X of [-34, DIM.L + 34]) for (const Y of [-34, DIM.W + 30]) for (const Z of [0, 32]){ const p = PR.project(X, Y, Z, { P, ox: 0, oy: 0 }); x0 = Math.min(x0, p.sx); x1 = Math.max(x1, p.sx); y0 = Math.min(y0, p.sy); y1 = Math.max(y1, p.sy); }
      const still = document.createElement('canvas'); still.width = T + 2; still.height = H; const sg = still.getContext('2d', { willReadFrequently: true }); sg.imageSmoothingEnabled = false;
      const risen = document.createElement('canvas'); risen.width = T + 2; risen.height = H; const rg = risen.getContext('2d', { willReadFrequently: true }); rg.imageSmoothingEnabled = false;
      const ages = []; for (let i = 0; i < 15; i++) ages.push(6.02 + i*0.06);
      const out = { tiles: 0, tilesRisen: 0, pictures: 0, changed: 0, failing: 0, blobs: 0, biggest: 0, over: [], shots: [], bySide: { home: 0, away: 0 } };
      const W2 = T + 2;
      for (let ty = Math.floor(y0/T); ty <= Math.floor(y1/T); ty++) for (let tx = Math.floor(x0/T); tx <= Math.floor(x1/T); tx++){
        out.tiles++;
        const cam = { P, ox: -tx*T + 1, oy: -ty*T + 1 }, clip = { x: 0, y: 0, w: W2, h: H };     // one pixel of margin left and above, D + 1 below
        let any = false, counted = false;
        for (const jump of [false, true]){
        // the still ground, and the still ground without its hoardings (the layer that draws the hoardings' texture undone)
        sg.setTransform(1, 0, 0, 1, 0, 0); sg.fillStyle = '#2B3036'; sg.fillRect(0, 0, W2, H); let crowd = false, S2 = null;
        { const real = sg.drawImage.bind(sg); let drewBoards = false, nearDrawn = false, nearNow = false; sg.drawImage = (img, ...a) => { if (boardsTex && img === boardsTex.image) drewBoards = true; if (nearTex && img === nearTex.image) nearNow = true; return real(img, ...a); };
          for (const step of ISO.stadium.groundSteps(sg, cam, 12345, jump, clip, { colours: ['#C8102E', '#1D5BA4'] })){ const before = sg.getImageData(0, 0, W2, H); drewBoards = false; crowd = step() || crowd; if (drewBoards && nearDrawn) S2 = new Uint32Array(before.data.buffer); nearDrawn = nearDrawn || nearNow; }
          delete sg.drawImage; }
        if (!crowd) break; if (!counted){ counted = true; }
        const S = new Uint32Array(sg.getImageData(0, 0, W2, H).data.buffer);
        for (const side of ['home', 'away']) for (const age of ages){
          rg.setTransform(1, 0, 0, 1, 0, 0); rg.drawImage(still, 0, 0);
          ISO.stadium.drawCrowdReaction(rg, cam, side, age, BIG/(1 - age/WAVE.span), clip);
          const R = new Uint32Array(rg.getImageData(0, 0, W2, H).data.buffer); out.pictures++;
          const fail = new Uint8Array(W2*H); let nf = 0, nc = 0;
          for (let y = 1; y <= T; y++) for (let x = 1; x <= T; x++){ const i = y*W2 + x, v = R[i]; if (v === S[i]) continue; nc++;
            let okay = false; for (let d = -1; d <= D && !okay; d++){ const j = i + d*W2; if (S[j - 1] === v || S[j] === v || S[j + 1] === v || (S2 && (S2[j - 1] === v || S2[j] === v || S2[j + 1] === v))) okay = true; }
            if (!okay){ fail[i] = 1; nf++; } }
          out.changed += nc; out.failing += nf; if (nc) any = true; if (!nf) continue;
          // blobs of failing pixels (eight neighbours)
          const stack = []; let big = 0, bigAt = null;
          for (let i0 = 0; i0 < fail.length; i0++){ if (fail[i0] !== 1) continue; let n = 0, sx = 0, sy = 0; stack.push(i0); fail[i0] = 2;
            while (stack.length){ const i = stack.pop(); n++; const y = (i/W2)|0, x = i - y*W2; sx += x; sy += y;
              for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const j = i + dy*W2 + dx; if (j >= 0 && j < fail.length && fail[j] === 1){ fail[j] = 2; stack.push(j); } } }
            out.blobs++; if (n > big){ big = n; bigAt = [Math.round(sx/n), Math.round(sy/n)]; } }
          if (big > out.biggest) out.biggest = big;
          if (big > keep.limit){ out.bySide[side]++;
            // where on the ground: the middle of the blob at pitch level
            const gx = tx*T + bigAt[0] - 1, gy = ty*T + bigAt[1] - 1; const X = (gx/P + 2*gy/P)/2, Y = (2*gy/P - gx/P)/2;
            out.over.push({ tile: tx + ',' + ty, side, age: +age.toFixed(2), pixels: big, about: [Math.round(X), Math.round(Y)] });
            if (keep.shots && out.shots.length < 12 && !out.shots.some(s => s.tile === tx + ',' + ty && s.side === side)){ const c = document.createElement('canvas'); c.width = W2*3 + 16; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#f00'; g.fillRect(0, 0, c.width, c.height); g.drawImage(still, 0, 0); g.drawImage(risen, W2 + 8, 0); g.drawImage(risen, 2*W2 + 16, 0); g.fillStyle = '#ff00ff'; for (let i = 0; i < fail.length; i++) if (fail[i]){ const y = (i/W2)|0; g.fillRect(2*W2 + 16 + i - y*W2, y, 1, 1); }   /* still | risen | risen with the failing pixels in magenta */ out.shots.push({ tile: tx + ',' + ty, side, url: c.toDataURL('image/png') }); } }
        }
        }
        if (any) out.tilesRisen++;
      }
      return out;
    }, { P, keep: { limit: LIMIT, shots: !!OUT } });
    for (const s of res.shots){ fs.writeFileSync(path.join(OUT, `rise-${P}-${s.tile.replace(',', '_')}-${s.side}.png`), Buffer.from(s.url.split(',')[1], 'base64')); } delete res.shots;
    const places = {}; for (const o of res.over){ const k = o.about.join(','); if (!places[k] || places[k].pixels < o.pixels) places[k] = o; }
    console.log(`${P} px a metre: ${res.tilesRisen} tiles with a rising crowd, ${res.pictures} pictures; ${res.changed} pixels moved, ${res.failing} of them not a lifted piece of the still crowd (${(100*res.failing/Math.max(1, res.changed)).toFixed(3)}%); biggest blob ${res.biggest} px; blobs over ${LIMIT} px in ${res.over.length} pictures`);
    for (const o of Object.values(places).sort((a, b) => b.pixels - a.pixels).slice(0, 8)) console.log(`     ${o.pixels} px near X ${o.about[0]}, Y ${o.about[1]} (a ${o.side} goal, tile ${o.tile})`);
    all.scales[P] = res; if (res.over.length) bad++;
  }
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(all));
  console.log(errors.length? 'page errors: ' + errors.slice(0, 3).join(' | ') : 'no page errors');
  console.log(bad || errors.length? 'THE RISING CROWD SHOWS SOMETHING THAT IS NOT CROWD' : 'the rising crowd is crowd everywhere, at every size and phase');
  await browser.close(); server.close(); process.exit(bad || errors.length? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
