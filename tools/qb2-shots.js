const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
// Stage Q, Q-b2: pictures of the corrections and the connected passages, drawn by the built game itself (the Blender library, the
// close camera), for checking them by eye and for the checkpoint report. For each kind a friendly is played in a copy of a known
// game (seed 19911213) until its timeline has such a moment; the viewer is opened on it as the developer review opens one,
// paused, and the moment drawn at a few seconds of it. Nothing is saved, and nothing leaves the machine.
//   node tools/qb2-shots.js <site dir> <out dir> [width,height] [only]   (after python3 build.py; needs playwright)
const SITE = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || 'shots'), [W, H] = (process.argv[4] || '1100,760').split(',').map(Number), ONLY = process.argv[5] || '';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/soccer-manager-91.html'; const f = path.join(SITE, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
// [file name, the event to find (a test on a timeline event `e`, with all events `ev`), the moments: [label, the field its time is taken from, seconds after]]
const KINDS = [
  ['q2-corner', 'e.type==="CORNER" && e.behind', [['the last contact', 'prev', 0.05], ['behind the goal line', 'matchSecond', -1.5], ['the cut: in his hands', 'matchSecond', -1.0], ['put down', 'matchSecond', -0.2], ['taken', 'matchSecond', 1.3]]],
  ['q1-over', 'e.type==="SHOT_WIDE" && e.miss==="over" && !e.fk', [['over the bar', 'matchSecond', 0.05], ['behind the goal', 'matchSecond', 0.45], ['at the terrace', 'matchSecond', 1.4]]],
  ['q19-offside', 'e.type==="OFFSIDE" && e.takerId && e.restartAt', [['the whistle', 'whistleAt', 0.4], ['the ball knocked back', 'whistleAt', 2.6], ['placing it', 'restartAt', -1.6], ['taken', 'restartAt', 0.5]]],
  ['v10-nogoal', 'e.type==="NO_GOAL" && e.reason!=="foul" && e.flagAt && e.intoNet && e.flagAt < e.intoNet', [['the flag', 'flagAt', 0.3], ['in the net', 'intoNet', 0.1], ['no goal', 'whistleAt', 0.8]]],
  ['p1-freekick', 'e.type==="FOUL" && e.fkd', [['the foul', 'matchSecond', 0.4], ['placing it', 'fkd.kickAt', -2.2], ['the box', 'fkd.kickAt', -0.2], ['in the air', 'fkd.kickAt', 1.2], ['met', 'fkd.kickAt', 2.1]]],
  ['p2-throw', 'e.type==="THROW_IN" && e.psg==="throwin"', [['the throw', 'release', 0.3], ['worked', 'release', 3.5], ['the cross or shot', 'release', 6.5]]],
  ['p3-loose', 'e.type==="DEFLECTION" && e.psg==="second"', [['the block', 'start', 0.02], ['loose', 'matchSecond', -0.3], ['what comes of it', 'matchSecond', 1.5]]],
  ['p4-takeon', 'e.type==="TAKE_ON" && e.psg==="takeon"', [['running at him', 'matchSecond', -0.6], ['past him', 'matchSecond', 0.5], ['what he does with it', 'matchSecond', 2.4]]],
  ['p5-break', '(e.type==="TACKLE" || e.type==="INTERCEPTION") && e.psg==="counter" && e.chanceId', [['won', 'matchSecond', 0.1], ['brought out', 'matchSecond', 2.4], ['the ball forward', 'matchSecond', 4.6], ['running on', 'matchSecond', 7.0], ['the shot', 'matchSecond', 9.0]]],
  ['p6-flick', 'e.type==="CROSS" && e.flick', [['the corner coming in', 'start', -0.5], ['flicked on', 'start', 0.05], ['the finish', 'matchSecond', 0.2]]],
  ['p6-second', 'e.type==="CLEARANCE" && e.second', [['headed out', 'start', 0.05], ['to the edge', 'matchSecond', 0.0], ['struck back', 'matchSecond', 0.5]]],
];
fs.mkdirSync(OUT, { recursive: true });
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`; const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), route => route.abort()); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(URL); await sleep(700); await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(500);
  await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911213, userClub: 20 }); g.managers[0].managerName = 'John'; A.S.state = g; A.go('home'); });
  const done = [];
  for (const [name, want, moments] of KINDS){ if (ONLY && !name.includes(ONLY)) continue;
    const found = await page.evaluate(async ([want]) => { const A = window.__sm91, E = A.E, st = A.S.state, u = st.clubs[st.userClub], MD = window.Matchday; const test = new Function('e', 'ev', 'return ' + want);
      const opps = st.clubs.filter(c => c.div===u.div && c.id!==u.id);
      for (let i = 0; i < 400; i++){ const copy = E.restore(JSON.parse(JSON.stringify(st))); const opp = opps[i % opps.length], home = i % 2===0;
        const h = home? copy.clubs[u.id] : copy.clubs[opp.id], a = home? copy.clubs[opp.id] : copy.clubs[u.id];
        const m = E.playMatch(copy, h, a, { xiH: E.autoSelect(copy, h, h.formation || '4-4-2'), xiA: E.autoSelect(copy, a, a.formation || '4-4-2') }); E.matchStats(copy, m);
        copy.lastWeekInfo = { season: copy.season, week: copy.week, competition: 'qb2shots-' + i };
        const pres = MD.withTimeline(MD.capture(copy, m, copy.lastWeekInfo)); const idx = pres.events.findIndex(e => test(e, pres.events)); if (idx < 0) continue; const e = pres.events[idx];
        const v = MD.ui.previewMatch(copy, m, { kind: 'move', at: Math.max(1, e.matchSecond - 6), back: 'home', span: 30 }); if (!v) continue;
        return { i, id: e.id, t: e.matchSecond, teams: m.home.short + ' - ' + m.away.short }; } return null; }, [want]);
    if (!found){ console.log(name, 'none found'); continue; }
    await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.renderer && v.renderer.isReady && v.renderer.isReady(); }, null, { timeout: 90000 });
    await page.evaluate(() => { const v = window.__sm91.S.md.viewer; if (v.playback.state().playing) v.playback.pause(); v.renderer.setCamera('close'); }); await sleep(600);
    for (const [label, field, dt] of moments){
      const t = await page.evaluate(([id, field, dt]) => { const v = window.__sm91.S.md.viewer; const i = v.pres.events.findIndex(x => x.id===id), e = v.pres.events[i]; if (!e) return null;
        let base; if (field==='prev'){ let j = i - 1; while (j >= 0 && !(v.pres.events[j].from && v.pres.events[j].duration)) j--; const o = v.pres.events[j]; base = o? o.matchSecond - o.duration : e.matchSecond; }
        else if (field==='start') base = e.matchSecond - (e.duration || 0); else base = field.split('.').reduce((o, k) => (o===undefined || o===null)? undefined : o[k], e);
        if (base===undefined || base===null) return null; const t = base + dt;
        // (the camera is brought to the moment as play brings it: a few frames before it, then the moment itself)
        for (let k = 12; k >= 0; k--) v.renderer.render(v.scene.getSceneAt(t - k*0.12), { sinceCut: k===12? 0 : 5 - k*0.1 }); return t; }, [found.id, field, dt]);
      if (t===null){ console.log(name, label, 'no such moment'); continue; }
      await sleep(420); await page.evaluate(t => { const v = window.__sm91.S.md.viewer; v.renderer.render(v.scene.getSceneAt(t), { sinceCut: 5 }); }, t); await sleep(150);
      const file = path.join(OUT, `${name}-${String(moments.findIndex(m => m[0]===label) + 1)}-${label.replace(/[^a-z]+/g, '-')}.png`); const stage = await page.$('#md-stage canvas'); await stage.screenshot({ path: file }); done.push([name, label, path.basename(file), found.teams, t.toFixed(1)]); }
    await page.evaluate(() => { try { window.Matchday.ui.closeViewer(); } catch(e){} window.__sm91.S.md = null; window.__sm91.go('home'); }); await sleep(300); }
  for (const d of done) console.log(d.join(' | '));
  if (errs.length) console.log('page errors:', errs.slice(0, 5));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
