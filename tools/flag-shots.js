// Stage Q, the artwork review (15 December 2026): stills of the linesman drawn by the built game itself, for the flag sample.
// John: "I particularly want to see the flag down and on the move at actual phone size, plus a before-and-after of the raised
// flag in the disallowed-goal cut."
//   node tools/flag-shots.js find  <site dir> <moments.json> [width,height]      looks through the highlights of the first
//        matches of a known game (seed 19911213; FLAG_MATCHES of them, 24 unless said) for the moments at which a linesman is
//        best inside the picture standing, side-stepping, jogging or running with his flag down, or holding it out across the
//        pitch, at each of the stage's two scales, and counts how often each is in view at all; and finds the cut to the
//        raised flag in the game's first match with a goal disallowed for offside
//   node tools/flag-shots.js shoot <site dir> <moments.json> <out dir> [width,height]   draws each of those moments and saves the
//        stage as it is on the screen (one picture pixel to one screen pixel), with where the linesman is in it
// SM91_FILE names the page in the site folder (a preview build: no analytics). Nothing outside this machine is asked for; the
// camera is put where it settles for each moment (as with reduced motion), so that two builds are drawn from the same place.
const { chromium } = require(process.env.SM91_PLAYWRIGHT || 'playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const MODE = process.argv[2], SITE = path.resolve(process.argv[3]), MOM = path.resolve(process.argv[4]), OUT = MODE==='shoot'? path.resolve(process.argv[5]) : null, [W, H] = (process.argv[MODE==='shoot'? 6 : 5] || '390,664').split(',').map(Number);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/' + (process.env.SM91_FILE || 'soccer-manager-91.html'); const f = path.join(SITE, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`; const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort()); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(URL); await sleep(700); await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(500);
  await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911213, userClub: 20 }); g.managers[0].managerName = 'John'; A.S.state = g; A.go('home'); });
  const found = await page.evaluate(async () => { const A = window.__sm91, E = A.E, st = A.S.state, MD = window.Matchday; const copy = E.restore(JSON.parse(JSON.stringify(st)));
    for (let w = 0; w < 10; w++){ const res = E.advanceWeek(copy); if (copy.gameOver){ copy.gameOver = null; copy.sackOffer = null; }
      for (const m of res){ let pres; try { pres = MD.withTimeline(MD.capture(copy, m, copy.lastWeekInfo)); } catch (err){ continue; }
        const e = pres.events.find(e => e.type==='NO_GOAL' && e.reason!=='foul' && e.flagAt && e.intoNet && e.flagAt < e.intoNet); if (!e) continue;
        const v = MD.ui.previewMatch(copy, m, { kind: 'move', at: Math.max(1, e.matchSecond - 6), back: 'home', span: 30 }); if (!v) continue;
        return { id: e.id, intoNet: e.intoNet, teams: m.home.short + ' - ' + m.away.short }; } } return null; });
  if (!found) throw new Error('no match with a goal disallowed for offside');
  await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.renderer && v.renderer.isReady && v.renderer.isReady(); }, null, { timeout: 90000 });
  await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); }); await sleep(300); await page.evaluate(() => window.__sm91.S.md.viewer.renderer.ready()); await sleep(300);
  // the picture at a moment, the camera settled on it: what was drawn of the linesmen, and the scale
  const draw = t => page.evaluate(t => { const v = window.__sm91.S.md.viewer; v.renderer.render(v.scene.getSceneAt(t - 0.25), { sinceCut: 5, reducedMotion: true }); v.renderer.render(v.scene.getSceneAt(t), { sinceCut: 5, reducedMotion: true });
    const lf = v.renderer.lastFrame(), cv = document.querySelector('#md-stage canvas'); return { P: lf.cam.P, w: cv.width, h: cv.height, lines: (lf.items||[]).filter(it => it.kind==='line').map(it => ({ key: it.key, sx: Math.round(it.sx), sy: Math.round(it.sy), box: it.box||null, dir: it.dir, pose: it.pose })) }; }, t);
  if (MODE==='find'){
    const res = await page.evaluate(async ([cutT, cutId, MAXM]) => { const A = window.__sm91, E = A.E, MD = window.Matchday; const copy = E.restore(JSON.parse(JSON.stringify(A.S.state)));
      try { MD.ui.closeViewer(); } catch(e){} A.S.md = null;
      const best = {}, seen = {}, drawn = {}; let frames = 0, all = 0, looked = 0, cutAt = null;
      for (let w = 0; w < 6 && looked < MAXM; w++){ const res = E.advanceWeek(copy); if (copy.gameOver){ copy.gameOver = null; copy.sackOffer = null; }
        for (let mi = 0; mi < res.length && looked < MAXM; mi++){ const m = res[mi]; let v; try { v = MD.ui.previewMatch(copy, m, { kind: 'move', at: 60, back: 'home', span: 30 }); } catch (err){ continue; } if (!v) continue; looked++;
          for (let k = 0; k < 600 && !(A.S.md && A.S.md.viewer && A.S.md.viewer.playback && A.S.md.viewer.renderer && A.S.md.viewer.scene); k++) await new Promise(r => setTimeout(r, 50));
          v = A.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); await v.renderer.ready();
          const map = MD.buildTimeMap(v.pres, MD.PLAYBACK_DEFAULTS); const pace = map.qb2? map.qb2.pace : 0; const cv = document.querySelector('#md-stage canvas'), W = cv.width, H = cv.height;
          if (cutAt===null && (m.home.short + ' - ' + m.away.short)===cutId) cutAt = { w, mi };
          for (const seg of map.segs){ if (seg.cut || seg.so || !(seg.rate===pace)) continue;
            for (let t = seg.a + 0.5; t <= seg.b - 0.5; t += 0.2){ const s = v.scene.getSceneAt(t); if (!s || s.shot) continue; v.renderer.render(s, { sinceCut: 5, reducedMotion: true }); frames++; const lf = v.renderer.lastFrame();
              for (const it of (lf.items||[])){ if (it.kind!=='line' || !it.pose) continue; const p = it.pose; const kind = p==='flagidle'? 'standing' : p==='flagjog'? 'jogging' : p==='flagqrun'? 'running' : p==='flagside'? 'side-stepping' : p==='flagpoint'? 'held-out' : p==='flagup'? 'raised' : p==='flagwave'? 'waved' : null; if (!kind) continue;
                const mg = Math.min(it.sx - 30, W - 30 - it.sx, it.sy - 50, H - 10 - it.sy); all++; if (mg < 0) continue; drawn[`${p} ${it.dir} ${it.key.replace('line:', '')}`] = (drawn[`${p} ${it.dir} ${it.key.replace('line:', '')}`]||0) + 1; const name = `${kind}-${lf.cam.P}-${it.key.replace('line:', '')}`; seen[name] = (seen[name]||0) + 1;
                if (!best[name] || mg > best[name].m) best[name] = { m: Math.round(mg), w, mi, teams: m.home.short + ' - ' + m.away.short, t: +t.toFixed(2), kind, P: lf.cam.P, line: it.key, dir: it.dir, pose: p, sx: Math.round(it.sx), sy: Math.round(it.sy) }; } } }
          try { MD.ui.closeViewer(); } catch(e){} A.S.md = null; } }
      return { frames, best, cut: cutT, cutAt, seen, drawn, all, looked }; }, [found.intoNet + 1.2, found.teams, +(process.env.FLAG_MATCHES || 24)]);
    const moments = Object.entries(res.best).map(([name, b]) => Object.assign({ name }, b)).sort((a, b) => a.name < b.name? -1 : 1); moments.push(Object.assign({ name: 'cut', t: res.cut, kind: 'the cut to the raised flag', cut: true, teams: found.teams }, res.cutAt));
    fs.writeFileSync(MOM, JSON.stringify({ seed: 19911213, viewport: [W, H], matchesLooked: res.looked, framesLooked: res.frames, linesmanFramesOnStage: res.seen, picturesDrawn: res.drawn, moments }, null, 1)); console.log('matches', res.looked, 'frames looked at', res.frames, 'frames with a linesman well inside the stage, by kind, scale and linesman:', JSON.stringify(res.seen)); for (const m of moments) console.log(JSON.stringify(m));
  } else {
    fs.mkdirSync(OUT, { recursive: true }); const doc = JSON.parse(fs.readFileSync(MOM, 'utf8')); const said = [];
    // the matches of the world, week by week, kept in the page so that each moment's match can be opened
    await page.evaluate(() => { const A = window.__sm91, E = A.E; try { window.Matchday.ui.closeViewer(); } catch(e){} A.S.md = null; const copy = E.restore(JSON.parse(JSON.stringify(A.S.state))); window.__flag = { copy, weeks: [] }; });
    const order = doc.moments.slice().sort((a, b) => (a.w - b.w) || (a.mi - b.mi)); let wk = -1;
    for (const m of order){
      // (a week's matches can only be drawn while it is the game's last week: go forward to the moment's week, then open its match)
      while (wk < m.w){ await page.evaluate(() => { const F = window.__flag, E = window.__sm91.E; const res = E.advanceWeek(F.copy); if (F.copy.gameOver){ F.copy.gameOver = null; F.copy.sackOffer = null; } F.res = res; }); wk++; }
      await page.evaluate(async mi => { const A = window.__sm91, MD = window.Matchday, F = window.__flag; try { MD.ui.closeViewer(); } catch(e){} A.S.md = null; MD.ui.previewMatch(F.copy, F.res[mi], { kind: 'move', at: 60, back: 'home', span: 30 }); for (let k = 0; k < 600 && !(A.S.md && A.S.md.viewer && A.S.md.viewer.playback && A.S.md.viewer.renderer && A.S.md.viewer.scene); k++) await new Promise(r => setTimeout(r, 50)); const v = A.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); await v.renderer.ready(); }, m.mi); await sleep(250);
      let info;
      if (m.cut){ await page.evaluate(t => { const v = window.__sm91.S.md.viewer; for (let k = 12; k >= 0; k--) v.renderer.render(v.scene.getSceneAt(t - k*0.12), { sinceCut: k===12? 0 : 5 - k*0.1 }); }, m.t); await sleep(420);
        info = await page.evaluate(t => { const v = window.__sm91.S.md.viewer; v.renderer.render(v.scene.getSceneAt(t), { sinceCut: 5 }); const lf = v.renderer.lastFrame(); return { P: lf.cam.P, lines: (lf.items||[]).filter(it => it.kind==='line').map(it => ({ key: it.key, sx: Math.round(it.sx), sy: Math.round(it.sy), dir: it.dir, pose: it.pose })) }; }, m.t); }
      else { await draw(m.t); await sleep(160); info = await draw(m.t); }
      await sleep(140);
      const stage = await page.$('#md-stage canvas'); await stage.screenshot({ path: path.join(OUT, m.name + '.png') }); said.push(Object.assign({ name: m.name, t: m.t, teams: m.teams }, info)); }
    fs.writeFileSync(path.join(OUT, 'drawn.json'), JSON.stringify({ viewport: [W, H], moments: said }, null, 1)); for (const s of said) console.log(JSON.stringify(s));
  }
  if (errs.length) console.log('page errors:', errs.slice(0, 5)); await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
