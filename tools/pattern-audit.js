// The shirt-pattern audit: striped, hooped, quartered and halved shirts, as the game draws them, on every painted and
// generated cell, in every heading, at every size the build carries, in several pairs of colours and three looks.
// Written 3 December 2026 with the fix to the pattern layer (the layer's value is three bits, written as value*scale in
// one channel; at the first scale, 60, the values 5 to 7 did not fit and stripes and hoops were lost on the quarters' half
// of every shirt). What it holds the game to, for every outfield cell:
//   1. a pattern changes shirt pixels to the trim's colours and nothing else (every pixel that differs from the plain
//      shirt is one of the kit's five trim tones);
//   2. the pattern is a matter of shape, not colour: the same pixels in every pair of colours;
//   3. halves and quarters are the same pixels (they share a bit);
//   4. stripes and hoops are present on BOTH sides of the quarters' line: of the striped pixels, and of the hooped ones,
//      between a quarter and three quarters lie in the quarters' half, in each heading at each size (it was none);
//   5. a goalkeeper's shirt is plain whatever pattern his kit names.
//   node tools/pattern-audit.js <site dir> [--out report.json]        (after python3 build.py; needs playwright)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(process.argv[2] || '.'); const OUTI = process.argv.indexOf('--out'); const OUT = OUTI > 0? process.argv[OUTI + 1] : '';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort());
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  const click = async (sel, ms = 150) => { await page.click(sel); await sleep(ms); }; const has = sel => page.$(sel).then(x => !!x);
  await page.goto(URL); await sleep(600); await click('[data-a="setup"]', 200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('Pictures'); await click('[data-a="start"]', 500);
  if (await has('[data-a="preseason"]')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); }
  await click('[data-a="play"]', 400); await click('[data-a="pm-watch"]', 300);   // (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen, and Watch the match is pressed there; before, Play played the week and Watch was on the Matchday screen. The match watched is the same.)
  await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.playback && v.playback.state().playing && v.renderer && v.renderer.isReady && v.renderer.isReady(); }, null, { timeout: 60000 });
  await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); });
  const res = await page.evaluate(async () => {
    const MD = window.Matchday, AS = MD.isoAssets; const scales = [12, 16, 24].filter(s => AS.has(s)); for (const s of scales) if (AS.prime) await AS.prime(s);
    const pairs = [['#C8102E', '#FFFFFF'], ['#111111', '#F2F2F2'], ['#1D5BA4', '#F2C200'], ['hsl(210,70%,40%)', 'hsl(40,90%,60%)']];
    const looks = [{ skin: 0, hair: 0, style: 0 }, { skin: 1, hair: 2, style: 1 }, { skin: 3, hair: 4, style: 2 }]; const PATS = ['stripes', 'hoops', 'quarters', 'halves'];
    const sheet = MD.isoAssetData || {}; const style = Object.keys(sheet).map(k => k.split('/')[0])[0];
    const px = cv => new Uint32Array(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data.buffer);
    const out = { style, scales, sizes: {}, pictures: 0, cells: 0, notTrim: 0, colourDependent: 0, halvesNotQuarters: 0, keeperPatterned: 0, examples: [], scale: {} };
    for (const spr of scales){
      const raw = sheet[style + '/' + spr].manifest; const man = typeof raw === 'string'? JSON.parse(raw) : raw; out.scale[spr] = man.patternScale || 60;
      const cells = new Set(); for (const r of man.rows) cells.add(r[0] + '|' + r[1]); const gcells = new Set(); for (const r of man.keepers.rows) gcells.add(r[0] + '|' + r[1]);
      const by = {}; for (const d of man.dirs) by[d] = { stripes: 0, stripesInQ: 0, hoops: 0, hoopsInQ: 0, quarters: 0, cells: 0 };
      for (const cell of cells){ const [pose, f] = cell.split('|'); const frame = +f;
        for (const dir of man.dirs) for (let li = 0; li < looks.length; li++){ const look = looks[li]; let first = null; out.cells++; by[dir].cells++;
          for (let pi = 0; pi < (li === 0? pairs.length : 1); pi++){ const kit = { primary: pairs[pi][0], secondary: pairs[pi][1] };
            const plain = AS.get(Object.assign({ pattern: 'plain' }, kit), look, dir, pose, frame, spr); if (!plain) continue; const P = px(plain); out.pictures++;
            const table = AS.paletteFor(Object.assign({ pattern: 'plain' }, kit), look, man.tones); const trim = new Set(); for (let k = 0; k < 8; k++){ const c = table[3*8 + k]; if (c) trim.add(((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0); }
            const masks = {};
            for (const pat of PATS){ const cv = AS.get(Object.assign({ pattern: pat }, kit), look, dir, pose, frame, spr); const Q = px(cv); out.pictures++; const m = new Uint8Array(P.length);
              for (let i = 0; i < P.length; i++) if (Q[i] !== P[i]){ m[i] = 1; if (!trim.has(Q[i] >>> 0)){ out.notTrim++; if (out.examples.length < 6) out.examples.push('not a trim colour: ' + [spr, pose, frame, dir, pat, pi].join('|')); } }
              masks[pat] = m; }
            for (let i = 0; i < P.length; i++) if (masks.halves[i] !== masks.quarters[i]){ out.halvesNotQuarters++; break; }
            if (pi === 0){ first = masks; const b = by[dir];
              for (let i = 0; i < P.length; i++){ const q = masks.quarters[i]; if (q) b.quarters++; if (masks.stripes[i]){ b.stripes++; if (q) b.stripesInQ++; } if (masks.hoops[i]){ b.hoops++; if (q) b.hoopsInQ++; } } }
            else for (const pat of PATS){ let same = true; for (let i = 0; i < P.length; i++) if (masks[pat][i] !== first[pat][i]){ same = false; break; } if (!same){ out.colourDependent++; if (out.examples.length < 6) out.examples.push('differs with the colours: ' + [spr, pose, frame, dir, pat, pi].join('|')); } }
          } } }
      for (const cell of gcells){ const [pose, f] = cell.split('|'); for (const dir of man.dirs){ const a = AS.get({ primary: '#F2C200', secondary: '#1A1A1A', pattern: 'plain', gk: true }, looks[0], dir, pose, +f, spr), b = AS.get({ primary: '#F2C200', secondary: '#1A1A1A', pattern: 'stripes', gk: true }, looks[0], dir, pose, +f, spr);
        if (!a || !b) continue; out.pictures += 2; const A = px(a), B = px(b); for (let i = 0; i < A.length; i++) if (A[i] !== B[i]){ out.keeperPatterned++; break; } } }
      out.sizes[spr] = by;
    }
    return out;
  });
  await browser.close(); server.close();
  let bad = 0; const say = (ok, text) => { console.log((ok? 'ok   ' : 'FAIL ') + text); if (!ok) bad++; };
  console.log(`shirt-pattern audit: style ${res.style}, sizes ${res.scales.join(', ')}; ${res.cells} cells and looks, ${res.pictures} pictures; the layer's scale by size: ${res.scales.map(s => s + ': ' + res.scale[s]).join(', ')}`);
  say(errors.length === 0, 'no page errors' + (errors.length? ': ' + errors.slice(0, 2).join(' / ') : ''));
  say(res.notTrim === 0, `a pattern changes shirt pixels to the trim's own tones and nothing else (${res.notTrim} pixels are another colour)`);
  say(res.colourDependent === 0, `the pattern is the same pixels in every pair of colours (${res.colourDependent} pictures differ)`);
  say(res.halvesNotQuarters === 0, `halves and quarters are the same pixels (${res.halvesNotQuarters} cells differ)`);
  say(res.keeperPatterned === 0, `a goalkeeper's shirt is plain whatever pattern his kit names (${res.keeperPatterned} cells are not)`);
  const worst = { stripes: [1, 0, ''], hoops: [1, 0, ''] }; let empty = 0;
  for (const s of res.scales){ const rows = [];
    for (const [d, b] of Object.entries(res.sizes[s])){ const ss = b.stripes? b.stripesInQ/b.stripes : 0, hs = b.hoops? b.hoopsInQ/b.hoops : 0; rows.push(`${d} ${(100*ss).toFixed(0)}%/${(100*hs).toFixed(0)}%`); if (!b.stripes || !b.hoops || !b.quarters) empty++;
      for (const [k, v] of [['stripes', ss], ['hoops', hs]]){ if (v < worst[k][0]){ worst[k][0] = v; worst[k][2] = s + ' ' + d; } if (v > worst[k][1]) worst[k][1] = v; } }
    console.log(`     size ${s}: of the striped / hooped pixels, the share in the quarters' half, by heading: ${rows.join(', ')}`); }
  say(empty === 0, `every heading at every size has striped, hooped and quartered pixels (${empty} have none of one)`);
  for (const k of ['stripes', 'hoops']) say(worst[k][0] >= 0.25 && worst[k][1] <= 0.75, `${k} lie on both sides of the quarters' line in every heading at every size (the share in the quarters' half runs from ${(100*worst[k][0]).toFixed(0)}% to ${(100*worst[k][1]).toFixed(0)}%; lowest at ${worst[k][2]})`);
  if (res.examples.length) console.log('     ' + res.examples.join(' | '));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(res));
  console.log(bad? `the shirt-pattern audit FAILS (${bad})` : 'the shirt-pattern audit passes'); process.exit(bad? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
