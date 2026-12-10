const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
// Stage D, D-b: pictures of the new moments for the checkpoint report, drawn by the built game itself (the Blender library, the
// close camera). For each kind a friendly is played in a copy of a known game (seed 19911210) until its record has one; the viewer
// is opened on it as the developer review opens one, paused, and the moment drawn at a few seconds of it. Nothing is saved.
//   node tools/drama-shots.js <site dir> <out dir> [width,height]   (after python3 build.py; needs playwright)
const SITE = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || 'shots'), [W, H] = (process.argv[4] || '1100,760').split(',').map(Number);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/soccer-manager-91.html'; const f = path.join(SITE, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
// [file name, the record's kind to find (a test on m.stats.dr entries), the moments: [label, the event type, its field, seconds after]]
const KINDS = [
  ['1-appeal', 'e => e[0]===0 && !e[5]', [['down in the area', 'APPEAL', 'fallAt', 0.4], ['play on', 'APPEAL', 'fallAt', 1.2]]],
  ['2-penalty', 'e => e[0]===1', [['the flag waved', 'CONSULT', 'startAt', -0.6], ['to the linesman', 'CONSULT', 'talkAt', 0.8], ['the penalty', 'CONSULT', 'decideAt', 1.6]]],
  ['3-red', 'e => e[0]===2', [['behind his back', 'OFF_BALL', 'matchSecond', 0.05], ['the flag waved', 'OFF_BALL', 'flagFrom', 1.2], ['to the linesman', 'CONSULT', 'talkAt', 0.8], ['the red card', 'CARD', 'matchSecond', 0.6]]],
  ['4-confrontation', 'e => e[0]===4', [['squaring up', 'CONFRONTATION', 'startAt', 1.7], ['team-mates pile in', 'CONFRONTATION', 'startAt', 3.4], ['the referee between them', 'CONFRONTATION', 'until', -4.2], ['the card', 'CARD', 'matchSecond', 0.6]]],
  ['5-goal-stands', 'e => e[0]===3 && !e[4]', [['the defenders protest', 'CONSULT', 'startAt', 3], ['to the linesman', 'CONSULT', 'talkAt', 0.8], ['the goal stands', 'CONSULT', 'decideAt', 0.8]]],
  ['6-appeal-asked', 'e => e[0]===0 && e[5]', [['to the linesman', 'CONSULT', 'talkAt', 0.8], ['no penalty', 'CONSULT', 'decideAt', 0.8]]],
  // Stage D, D-c: a second yellow card (after a confrontation, the D-b kind that always has one): the yellow card, then the red
  ['7-second-yellow', 'e => e[0]===4 && e[5]', [['squaring up', 'CONFRONTATION', 'startAt', 2.0], ['the yellow card', 'CARD', 'matchSecond', 0.6], ['then the red', 'CARD', 'matchSecond', 2.2]]],
];
fs.mkdirSync(OUT, { recursive: true });
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`; const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort()); const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL); await sleep(700); await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(500);
  await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911210, userClub: 20 }); g.managers[0].managerName = 'John'; A.S.state = g; A.go('home'); });
  const done = [];
  for (const [name, want, moments] of KINDS){
    const found = await page.evaluate(async ([want, moments]) => { const A = window.__sm91, E = A.E, st = A.S.state, u = st.clubs[st.userClub], MD = window.Matchday; const test = eval(want);
      const opps = st.clubs.filter(c => c.div===u.div && c.id!==u.id);
      for (let i = 0; i < 1500; i++){ const copy = E.restore(JSON.parse(JSON.stringify(st))); const opp = opps[i % opps.length], home = i % 2===0;
        const h = home? copy.clubs[u.id] : copy.clubs[opp.id], a = home? copy.clubs[opp.id] : copy.clubs[u.id];
        const m = E.playMatch(copy, h, a, { xiH: E.autoSelect(copy, h, h.formation || '4-4-2'), xiA: E.autoSelect(copy, a, a.formation || '4-4-2') }); E.matchStats(copy, m);
        const d = ((m.stats && m.stats.dr) || []).find(test); if (!d) continue;
        copy.lastWeekInfo = { season: copy.season, week: copy.week, competition: 'shots-' + i };
        const pres = MD.withTimeline(MD.capture(copy, m, copy.lastWeekInfo)); const minute = d[2];
        const t0 = (moments[0][1]==='CARD'? null : pres.events.find(e => e.type===moments[0][1] && e.minute===minute)); if (!t0) continue;
        const v = MD.ui.previewMatch(copy, m, { kind: 'move', at: t0.matchSecond, back: 'home' }); if (!v) continue;
        return { i, minute, teams: m.home.short + ' - ' + m.away.short };
      } return null; }, [want, moments]);
    if (!found){ console.log(name, 'none found'); continue; }
    await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.renderer && v.renderer.isReady && v.renderer.isReady(); }, null, { timeout: 60000 });
    await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); v.renderer.setCamera('close'); }); await sleep(600);
    for (const [label, type, field, dt] of moments){
      const t = await page.evaluate(([type, field, dt, minute]) => { const v = window.__sm91.S.md.viewer, MD = window.Matchday; const e = v.pres.events.find(x => x.type===type && (x.minute===minute || (type==='CARD' && Math.floor(x.matchSecond/60) + 1===minute) || type==='OFF_BALL')); if (!e) return null;
        const t = (e[field]!==undefined? e[field] : e.matchSecond) + dt, sc = v.scene.getSceneAt(t); v.renderer.render(sc, { sinceCut: 0 }); return t; }, [type, field, dt, found.minute]);
      if (t===null){ console.log(name, label, 'no such moment'); continue; }
      await sleep(380); await page.evaluate(t => { const v = window.__sm91.S.md.viewer; v.renderer.render(v.scene.getSceneAt(t), { sinceCut: 5 }); }, t); await sleep(120);
      const file = path.join(OUT, `${name}-${label.replace(/[^a-z]+/g, '-')}.png`); const stage = await page.$('#md-stage canvas'); await stage.screenshot({ path: file }); done.push([name, label, file, found.teams, found.minute]); }
    await page.evaluate(() => { try { window.Matchday.ui.closeViewer(); } catch(e){} window.__sm91.S.md = null; window.__sm91.go('home'); }); await sleep(300); }
  // Stage D, D-c: a goal replay as the match screen shows it (the stage with its REPLAY label): a friendly with a goal, the review
  // window that runs on to its replay, played until the replay starts and paused a second and a half into it
  { const found = await page.evaluate(() => { const A = window.__sm91, E = A.E, st = A.S.state, u = st.clubs[st.userClub], MD = window.Matchday; const opps = st.clubs.filter(c => c.div===u.div && c.id!==u.id);
      for (let i = 0; i < 60; i++){ const copy = E.restore(JSON.parse(JSON.stringify(st))); const opp = opps[i % opps.length], h = copy.clubs[u.id], a = copy.clubs[opp.id];
        const m = E.playMatch(copy, h, a, { xiH: E.autoSelect(copy, h, h.formation || '4-4-2'), xiA: E.autoSelect(copy, a, a.formation || '4-4-2') }); E.matchStats(copy, m);
        copy.lastWeekInfo = { season: copy.season, week: copy.week, competition: 'shots-r' + i }; const pres = MD.withTimeline(MD.capture(copy, m, copy.lastWeekInfo));
        const r = (MD.buildTimeMap(pres, MD.PLAYBACK_DEFAULTS).replays || [])[0]; if (!r) continue; const g = pres.events.find(e => e.id===r.goalId);
        const v = MD.ui.previewMatch(copy, m, { kind: 'move', at: g.matchSecond - 3, back: 'home', span: r.at - g.matchSecond + 6, replays: true }); if (!v) continue;
        return { teams: m.home.short + ' - ' + m.away.short, minute: g.minute }; } return null; });
    if (found){ await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.playback && v.playback.state().replay && v.playback.state().replay.t > v.playback.state().replay.a + 1.2; }, null, { timeout: 120000 }).catch(() => {});
      await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); }); await sleep(500);
      const file = path.join(OUT, '8-goal-replay-the-replay-label.png'); const stage = await page.$('#md-stage'); await stage.screenshot({ path: file }); done.push(['8-goal-replay', 'the replay label', file, found.teams, found.minute]);
      await page.evaluate(() => { try { window.Matchday.ui.closeViewer(); } catch(e){} window.__sm91.S.md = null; window.__sm91.go('home'); }); await sleep(300); }
    else console.log('8-goal-replay none found'); }
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ done, errors }, null, 1));
  console.log('pictures', done.length, '| page errors', errors.length, errors.slice(0, 3)); await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
