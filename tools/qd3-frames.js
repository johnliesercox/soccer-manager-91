// Stage Q, Q-d3 (Q60): tools/frame-reference.js, keeping the pictures of the frames that differ. NOT PART OF THE GAME.
//   node tools/qd3-frames.js <site dir> <out dir> <runs> <ref.json>        (READY=1: wait until the figures' sheets are read)
// Whole frames of a match as a list of checksums: the same seeded game, the same match, paused and moved to a spread of
// moments (kick-off, open play, goals and their celebrations, the second half), the stage's pixels hashed at each, on a
// phone-sized and a desktop-sized window and with each camera. Two builds that draw the same picture give the same
// file; it is the end-to-end check that work on speed has changed nothing that is seen.
//   node tools/frame-reference.js <site dir> out.json            write the checksums of this build
//   node tools/frame-reference.js <site dir> out.json ref.json   and compare them with an earlier file
// (after python3 build.py; needs playwright)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(process.argv[2] || '.'); const DIR = process.argv[3], RUNS = +process.argv[4] || 10, REF = process.argv[5]; fs.mkdirSync(DIR, { recursive: true });
const QUERY = process.env.SM91_QUERY || '';   // for example SM91_QUERY='?rules=1.7' plays the reference match by the match rules of 1.7.1 (no plans, the old formation values)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const INIT = seed => { let a = seed >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const ref = JSON.parse(fs.readFileSync(REF, 'utf8')); let odd = 0; for (let run = 1; run <= RUNS; run++){
  const browser = await chromium.launch(); const out = { frames: {}, count: 0, errors: [] };
  for (const V of [{ name: 'desktop', w: 1366, h: 768 }]){
    const ctx = await browser.newContext({ viewport: { width: V.w, height: V.h }, deviceScaleFactor: 1 });
    await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort()); await ctx.addInitScript(INIT, 91);
    const page = await ctx.newPage(); page.on('pageerror', e => out.errors.push(e.message));
    const click = async (sel, ms = 150) => { await page.click(sel); await sleep(ms); }; const has = sel => page.$(sel).then(x => !!x);
    await page.goto(URL + QUERY); await sleep(600); await click('[data-a="setup"]', 200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('Frames'); await click('[data-a="start"]', 500);
    if (await has('[data-a="preseason"]')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); }
    await click('[data-a="play"]', 400); await click('[data-a="pm-watch"]', 300);   // (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match opens the Pre-match screen, and Watch the match is pressed there; before, Play played the week and Watch was on the Matchday screen. The match watched is the same.)
    await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; const A = window.Matchday.isoAssets; return v && v.playback && v.playback.state().playing && v.renderer && v.renderer.isReady && v.renderer.isReady() && (!A.planeState || [12, 16, 24].every(s => ['ready', 'old way', 'no sheets', 'not read'].indexOf(A.planeState(s)) >= 0)); }, null, { timeout: 60000 });
    await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); }); await sleep(500); if (process.env.READY) await page.evaluate(() => window.__sm91.S.md.viewer.renderer.ready());   // READY=1: the sheets of both camera distances are read before the first picture (Q60)
    const res = await page.evaluate(async () => { const pics = {};
      const v = window.__sm91.S.md.viewer, MD = window.Matchday; const wait = ms => new Promise(r => setTimeout(r, ms)); const frames = {};
      const NAMES = /[?&]pictures=m3\b/.test(location.search)? false : undefined;   // Milestone 4 Stage A2: drawn as Milestone 3 drew it, no name stands over the man on the ball; otherwise the names are part of the picture, as in the game
      const hash = d => { let h = 0x811c9dc5; for (let i = 0; i < d.length; i++){ h ^= d[i]; h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); };
      const goals = v.pres.events.filter(e => e.type === MD.EVENT.GOAL).map(e => e.matchSecond); const segs = v.playback.timeMap().segs.filter(g => !g.ff);
      const times = new Set([0, 1.5, 4]); for (const g of goals) for (const d of [-3, -0.5, 0.3, 1.0, 1.6, 2.6, 4]) times.add(+(g + d).toFixed(2)); segs.forEach((g, i) => { if (i % 3 === 0){ times.add(+g.a.toFixed(2)); times.add(+((g.a + g.b)/2).toFixed(2)); } });
      for (const cam of ['close', 'follow', 'whole']){ v.renderer.setCamera(cam);
        // each moment is drawn as the first frame after a cut to it, and again a third of a second later when the fade
        // of the cut is over: the view's own drawing, with nothing depending on how fast this machine is
        for (const t of [...times].filter(t => t >= 0).sort((a, b) => a - b)){ const g = segs.find(x => t >= x.a && t <= x.b); const hud = g? { segment: { a: g.a, b: g.b } } : {}; const sc = v.scene.getSceneAt(t);
          v.renderer.render(sc, Object.assign({ sinceCut: 0, names: NAMES }, hud)); await wait(340); v.renderer.render(sc, Object.assign({ sinceCut: 5, names: NAMES }, hud));
          const c = document.querySelector('#md-stage canvas'); frames[cam + '|' + t] = c.width + 'x' + c.height + ':' + hash(c.getContext('2d').getImageData(0, 0, c.width, c.height).data); if (cam === 'close' && (t === 4 || t > 2690 && t < 2705)) pics[cam + '|' + t] = c.toDataURL('image/png'); } }
      return { pics, frames, teams: v.pres.teams.home.name + ' v ' + v.pres.teams.away.name, goals: goals.length };
    });
    for (const k of Object.keys(res.frames)){ out.frames[V.name + '|' + k] = res.frames[k]; out.count++; } out[V.name] = res.teams + ', ' + res.goals + ' goals';
    out.pics = res.pics; await ctx.close();
  }
  const diff = Object.keys(out.frames).filter(k => ref.frames[k] !== out.frames[k]); if (diff.length) odd++; for (const k in out.pics){ const f = path.join(DIR, `${k.replace(/[|.]/g, '_')}-${out.frames['desktop|' + k] === ref.frames['desktop|' + k] ? 'same' : 'odd'}.png`); if (!fs.existsSync(f)) fs.writeFileSync(f, Buffer.from(out.pics[k].split(',')[1], 'base64')); }
  console.log(`run ${run}: ${diff.length ? 'differs: ' + diff.join(', ') + ' ' + diff.map(k => out.frames[k]).join(' ') : 'the same'}`); await browser.close(); }
  console.log(`${odd} of ${RUNS} runs differed`); server.close();
})().catch(e => { console.error(e); process.exit(1); });
