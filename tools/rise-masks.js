// Who may rise for a goal, section by section: the rise masks of the four stands and the four corner fans.
//
// When a goal goes in, the game lifts each stand's PEOPLE a few pixels in a wave over the still ground (iso-stadium.js
// drawCrowdReaction). A stand's texture knows where its people are (crowdMask, from Blender's crowd pass), but not what
// stands in front of them once the ground is put together: a dugout, the end wall at a corner, the hoardings, the stand
// across the corner, the next section of the same stand. People hidden behind such a thing must not rise (they are not
// in the picture), and people just under its edge must not rise over it. This tool works that out from the game itself.
//
// For every placing of a rising piece (each section of each stand along its run, each corner fan) it paints the ground
// twice over: as it is the moment that section has been drawn (A), and finished (F). Anything painted later lies in front,
// so a pixel where F differs from A is covered. A person may rise there when he is seen (F = A where he stands) and so
// are the pixels above him as high as the tallest wave can lift him, with two pixels to spare each side. It is done for the
// sitting and the standing generated crowd and for several crowd seeds, and a person must pass in all of them.
//
// The result goes into the piece's metadata at each size as `riseMasks`: a one-bit PNG at half size for each section in
// order along the run (the same picture is shared by sections that come out alike), and `riseMaskScale`. The texture
// pictures are not touched. Run it again whenever the ground's layout or any stand's art changes; tools/crowd-rise-audit.js
// then checks the result over the whole ground.
//
//   node tools/rise-masks.js <site dir> [--style E] [--check] [--out <dir for pictures of each mask>]
// (after python3 build.py; needs playwright. --check measures and reports without writing.) Build again afterwards.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const SITE = path.resolve(process.argv[2] || '.'); const args = process.argv.slice(3); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const STYLE = opt('style', 'E'), CHECK = args.includes('--check'), OUT = opt('out', '');
const ART = path.join(SITE, 'assets/matchday/isometric', STYLE);
const FILES = { far: 'stand-%d.json', near: 'piece-near-%d.json', left: 'piece-left-%d.json', right: 'piece-right-%d.json', cornerA: 'piece-cornerA-%d.json', cornerB: 'piece-cornerB-%d.json', cornerC: 'piece-cornerC-%d.json', cornerD: 'piece-cornerD-%d.json' };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
// a one-bit PNG: index 0 transparent, index 1 opaque white (as tools/visual-rnd/corner_paint.py crowd_mask_uri writes)
const CRC = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return buf => { let c = -1; for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }; })();
function png1(bits, w, h){
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'ascii'), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(CRC(td)); return Buffer.concat([len, td, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 1; ihdr[9] = 3;
  const stride = Math.ceil(w/8), raw = Buffer.alloc((stride + 1)*h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (bits[y*w + x]) raw[y*(stride + 1) + 1 + (x >> 3)] |= 0x80 >> (x & 7);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', Buffer.from([0, 0, 0, 255, 255, 255])), chunk('tRNS', Buffer.from([0, 255])), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
(async () => {
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort());
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  const click = async (sel, ms = 150) => { await page.click(sel); await sleep(ms); }; const has = sel => page.$(sel).then(x => !!x);
  await page.goto(URL); await sleep(600); await click('[data-a="setup"]', 200); await click('[data-a="start"]', 500);
  if (await has('[data-a="preseason"]')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); }
  await click('[data-a="play"]', 400); await click('[data-a="pm-watch"]', 300);   // (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen, and Watch the match is pressed there; before, Play played the week and Watch was on the Matchday screen. The match watched is the same.)
  await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.playback && v.playback.state().playing && v.renderer && v.renderer.isReady && v.renderer.isReady(); }, null, { timeout: 60000 });
  await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); });
  await page.evaluate(async () => { const AS = window.Matchday.isoAssets; if (AS.ensure) await AS.ensure(24); }).catch(() => {});
  await sleep(1000);
  // every placing of a rising piece, found by painting the whole ground once and noting where each texture is drawn
  const places = await page.evaluate(() => {
    const MD = window.Matchday, ISO = MD.iso, AS = MD.isoAssets, P = 24; const cam = { P, ox: 0, oy: 0 };
    const names = ['far', 'left', 'right', 'near', 'cornerA', 'cornerB', 'cornerC', 'cornerD']; const tex = {}; for (const n of names){ const t = AS.pieceTexture(P, n); if (t) tex[n] = t; }
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; const g = cv.getContext('2d'); const found = []; const real = g.drawImage.bind(g);
    g.drawImage = (img, ...a) => { for (const n in tex) if (tex[n].image === img && a.length === 4) found.push({ name: n, x: a[0], y: a[1], w: a[2], h: a[3], tw: img.width, th: img.height, masked: !!AS.pieceCrowd(tex[n]) }); return real(img, ...a); };
    ISO.stadium.drawGround(g, cam, 7, false, null, { colours: ['#C8102E', '#1D5BA4'] });
    const count = {}; for (const f of found){ f.k = count[f.name] = (count[f.name] === undefined? 0 : count[f.name] + 1); }
    return found;
  });
  const byName = {}; for (const p of places) (byName[p.name] = byName[p.name] || []).push(p);
  console.log('placings: ' + Object.keys(byName).map(n => `${n} ${byName[n].length}`).join(', '));
  const result = {}; let total = 0;
  for (const name of Object.keys(byName)){
    const list = byName[name]; if (!list[0].masked){ console.log(`${name}: no crowd mask, left alone`); continue; }
    const masks = [];
    for (const pl of list){
      const r = await page.evaluate(({ pl }) => {
        const MD = window.Matchday, ISO = MD.iso, AS = MD.isoAssets, P = 24, WAVE = ISO.stadium.WAVE;
        const UP = Math.ceil(P*WAVE.amp*1.5) + 2, M = UP + 2;                // the tallest wave (a big goal lifts half as high again), and a little over
        const tex = AS.pieceTexture(P, pl.name), people = AS.pieceCrowd(tex); const W = pl.w + 2, H = pl.h + M;
        const cam = { P, ox: -pl.x + 1, oy: -pl.y + M }, clip = { x: 0, y: 0, w: W, h: H };
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
        const covered = new Uint8Array(W*H); let hit = 0, drewAgain = false; const again = pl.name === 'near'? AS.pieceTexture(P, 'boards') : null;
        for (const seed of [7, 1991, 31337]) for (const jump of [false, true]){
          g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2B3036'; g.fillRect(0, 0, W, H);
          let A = null; const real = g.drawImage.bind(g);
          g.drawImage = (img, ...a) => { if (again && img === again.image) drewAgain = true; const out = real(img, ...a); if (img === tex.image && a.length === 4 && a[0] === 1 && a[1] === M && !A){ A = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer.slice(0)); hit++; } return out; };
          // the ground a layer at a time. The hoardings' layer is left out for the near terrace: they stand behind its
          // front row now and cover none of it (drawn the old way, ?pictures=m3, they are painted again over the risen row)
          for (const step of ISO.stadium.groundSteps(g, cam, seed, jump, clip, { colours: ['#C8102E', '#1D5BA4'] })){
            if (!again){ step(); continue; }
            const before = g.getImageData(0, 0, W, H); drewAgain = false; step(); if (drewAgain) g.putImageData(before, 0, 0);
          }
          delete g.drawImage; if (!A) continue;
          const F = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer);
          for (let i = 0; i < F.length; i++) if (F[i] !== A[i]) covered[i] = 1;
        }
        if (!hit) return { missing: true };
        // the people, on the screen as the section is drawn
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(people, 1, M, pl.w, pl.h); const pd = g.getImageData(0, 0, W, H).data;
        // not allowed: covered himself, or anything covered within UP pixels above him, two pixels either side
        const wide = new Uint8Array(W*H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (covered[i] || (x > 0 && covered[i - 1]) || (x < W - 1 && covered[i + 1]) || (x > 1 && covered[i - 2]) || (x < W - 2 && covered[i + 2])) wide[i] = 1; }
        const barred = new Uint8Array(W*H); for (let x = 0; x < W; x++){ let last = -1e9; for (let y = 0; y < H; y++){ const i = y*W + x; if (wide[i]) last = y; if (y - last <= UP) barred[i] = 1; } }
        // into the texture's frame at half size: a cell is on when it holds people and none of them is barred
        const mw = Math.max(1, Math.round(pl.tw*0.5)), mh = Math.max(1, Math.round(pl.th*0.5)); const bits = new Array(mw*mh).fill(0); let on = 0, people0 = 0, hidden = 0;
        for (let my = 0; my < mh; my++) for (let mx = 0; mx < mw; mx++){
          const x0 = Math.floor(mx*pl.w/mw), x1 = Math.max(x0 + 1, Math.ceil((mx + 1)*pl.w/mw)), y0 = Math.floor(my*pl.h/mh), y1 = Math.max(y0 + 1, Math.ceil((my + 1)*pl.h/mh));
          let any = false, bad = false; for (let y = y0; y < y1 && y < pl.h; y++) for (let x = x0; x < x1 && x < pl.w; x++){ const i = (y + M)*W + x + 1; if (pd[i*4 + 3] > 0){ any = true; if (barred[i]) bad = true; } }
          if (any) people0++; if (any && bad) hidden++; if (any && !bad){ bits[my*mw + mx] = 1; on++; }
        }
        return { mw, mh, bits: bits.join(''), on, people0, hidden };
      }, { pl });
      if (r.missing){ console.log(`${name} section ${pl.k}: its drawing was not found (off the canvas?)`); masks.push(null); continue; }
      const bits = Uint8Array.from(r.bits, c => +c); const png = png1(bits, r.mw, r.mh); const uri = 'data:image/png;base64,' + png.toString('base64');
      masks.push(uri); console.log(`${name} section ${pl.k}: ${r.people0 - r.hidden} of ${r.people0} cells of people may rise (${(100*r.hidden/Math.max(1, r.people0)).toFixed(1)}% held still), mask ${png.length} bytes`);
      if (OUT) fs.writeFileSync(path.join(OUT, `rise-${name}-${pl.k}.png`), png);
    }
    result[name] = masks; const uniq = new Set(masks.filter(Boolean)); let bytes = 0; for (const u of uniq) bytes += u.length; total += bytes;
    console.log(`${name}: ${masks.length} sections, ${uniq.size} different masks, ${bytes} characters`);
  }
  // the metadata files are written by the Python art tools; Python writes them here too, so their form does not change
  if (!CHECK){
    const todo = []; for (const name of Object.keys(result)) for (const spr of [24, 16, 12]){ const f = path.join(ART, FILES[name].replace('%d', spr)); if (fs.existsSync(f)) todo.push({ file: f, masks: result[name] }); }
    const tmp = path.join(require('os').tmpdir(), `rise-masks-${process.pid}.json`); fs.writeFileSync(tmp, JSON.stringify(todo));
    require('child_process').execFileSync('python3', ['-c', 'import json,sys\nfor t in json.load(open(sys.argv[1])):\n    m = json.load(open(t["file"])); m["riseMasks"] = t["masks"]; m["riseMaskScale"] = 0.5; json.dump(m, open(t["file"], "w"))', tmp], { stdio: 'inherit' }); fs.unlinkSync(tmp);
  }
  console.log(`${CHECK? 'measured' : 'written to the metadata at 24, 16 and 12'}: ${total} characters of masks a size`);
  console.log(errors.length? 'page errors: ' + errors.slice(0, 3).join(' | ') : 'no page errors');
  await browser.close(); server.close(); process.exit(errors.length? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
