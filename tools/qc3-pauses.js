'use strict';
// Stage Q, Q-c3 (John, 21 December 2026, 13:57: "Identify and address the actual causes of the second-half playback pauses";
// "distinguishing match preparation from genuine playback interruptions"; "the frequency and duration of genuine freezes"). What
// the page is doing in every LONG FRAME while a match is watched, with each frame put in its place:
//   preparation   from the tap to the first picture, and the still opening until the clock starts (the customer waits, but no
//                 football is interrupted; both times are reported)
//   transition    a frame in which the view cuts (a new highlight, a replay starting or ending): planned, though a long one is
//                 still worth knowing about
//   play          everything else while the clock runs: a long frame here is a genuine freeze
// For each long frame: its length, where it fell, the match time before and after, how long the view's own drawing took in it,
// how many new pictures and canvases were made in it, and what the V8 profiler saw running (memory clean-up shown as
// "(garbage collector)"). The same as John's Galaxy bench reaches its matches: a new game (seed 19911129, club 20) nine weeks on,
// Play, then Watch at once; in the rules-on preview the first half, Skip, Full time, Keep the team and the second half.
//   node tools/qc3-pauses.js <site dir> [--halves] [--rate 6] [--seconds 60] [--over 100] [--json out.json] [--noprofile]
// --halves uses soccer-manager-91-subs-preview.html (the rules-on preview), otherwise the customer file.
// SAFEGUARDS as the other Q-c tools: its own fresh browser profile, usage events and the leaderboard off, no beacon, and every
// request to a host other than 127.0.0.1 refused and counted.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const VALUED = ['--rate', '--seconds', '--over', '--json', '--file'];
const SITE = path.resolve(argv.find((a, i) => !a.startsWith('--') && !(i > 0 && VALUED.includes(argv[i - 1]))) || '.');
const HALVES = argv.includes('--halves'), PROFILE = !argv.includes('--noprofile');
const FILE = opt('file', HALVES? 'soccer-manager-91-subs-preview.html' : 'soccer-manager-91.html');
const RATE = +opt('rate', 6), SECONDS = +opt('seconds', 60), OVER = +opt('over', 100), OUT = opt('json', '');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/' + FILE; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const INIT = () => {
  let a = 91; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); localStorage.setItem('sm91-nick-skipped', '1'); } catch (e) {}
  try { if (navigator.sendBeacon) navigator.sendBeacon = () => false; } catch (e) {}
  const Q = window.__q3 = { frames: [], renders: [], canvases: 0, on: false };
  // every canvas the page makes (the pictures of the men are drawn on canvases of their own)
  const ce = Document.prototype.createElement; Document.prototype.createElement = function(tag){ if (String(tag).toLowerCase() === 'canvas') Q.canvases++; return ce.apply(this, arguments); };
  if (window.OffscreenCanvas){ const OC = window.OffscreenCanvas; window.OffscreenCanvas = function(w, h){ Q.canvases++; return new OC(w, h); }; window.OffscreenCanvas.prototype = OC.prototype; }
  // one record per animation frame: when, and the view's clock and cut state
  Q.start = () => { Q.frames.length = 0; Q.renders.length = 0; Q.on = true; const tick = ts => { if (!Q.on) return; const A = window.__sm91, v = A && A.S.md && A.S.md.viewer, MD = window.Matchday;
      let st = null; try { if (v && v.playback) st = v.playback.state(); } catch (e) {}
      Q.frames.push({ t: performance.now(), started: !!(v && v.started), playing: !!(st && st.playing), ms: st? st.matchSecond : null, ss: st? (st.sceneSecond === undefined? st.matchSecond : st.sceneSecond) : null,
        segA: st? st.segA : null, replay: !!(st && st.replay), sinceCut: st? st.sinceCut : null, ff: !!(st && (st.fastForward || st.segFF)),
        built: MD && MD.isoAssets && MD.isoAssets.built? MD.isoAssets.built() : null, cache: MD && MD.isoAssets && MD.isoAssets.cacheSize? MD.isoAssets.cacheSize() : null, canvases: Q.canvases });
      requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  Q.stop = () => { Q.on = false; };
};
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(argv.includes('--gctrace')? { args: ['--js-flags=--trace-gc'] } : {});   // (diagnosis: --gctrace with DEBUG=pw:browser prints V8's own log of each memory clean-up)
  const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  let outside = 0; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => { outside++; r.abort(); });
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  const cdp = await ctx.newCDPSession(page);
  await page.goto(URL); await page.waitForSelector('[data-a="setup"]', { timeout: 60000 });
  const build = await page.evaluate(() => window.__sm91.version);
  // the bench's game: seed 19911129, club 20, nine weeks on
  await page.evaluate(() => { const A = window.__sm91, E = A.E; const g = E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'Bench'; A.S.state = g; for (let w = 0; w < 9; w++) E.advanceWeek(g); A.go('home'); });
  await page.waitForFunction(() => { const A = window.Matchday.isoAssets; const st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false;
    return !A.planeState || [16, 12].every(s => ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0); }, null, { timeout: 120000 });
  await sleep(1500);
  // the view's drawing, each call: when and how long
  await page.evaluate(() => { const MD = window.Matchday, Q = window.__q3; const def = MD.renderers.isometric, make = def.create;
    def.create = function(){ const r = make.apply(this, arguments); const orig = r.render.bind(r); r.render = (s, h) => { const t1 = performance.now(); const x = orig(s, h); Q.renders.push({ t: t1, d: performance.now() - t1 }); return x; };
      if (r.warm){ const w = r.warm.bind(r); r.warm = function(){ const t1 = performance.now(); const x = w.apply(null, arguments); Q.renders.push({ t: t1, d: performance.now() - t1, warm: true }); return x; }; } return r; }; });
  // (diagnosis: --keys counts the different pictures asked for, and their pixels, to size the working set of the picture cache)
  if (argv.includes('--keys')) await page.evaluate(() => { const AS = window.Matchday.isoAssets, Q = window.__q3; Q.keys = new Map(); const g = AS.get;
    AS.get = function(kit, variant, dir, pose, frame, spr){ const r = g.apply(this, arguments); if (r){ const k = [kit.primary, kit.secondary, kit.pattern, kit.gk, kit.card, variant.skin, variant.hair, variant.style, dir, pose, frame, spr].join('|'); if (!Q.keys.has(k)){ Q.keys.set(k, r.width*r.height); (Q.sizes || (Q.sizes = {}))[spr + ':' + r.width + 'x' + r.height] = ((Q.sizes || {})[spr + ':' + r.width + 'x' + r.height] || 0) + 1; } } return r; }; });
  if (RATE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  const click = sel => page.evaluate(s => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
  const waitSel = (sel, ms = 180000) => page.waitForSelector(sel, { timeout: ms });
  await click('[data-a="play"]'); await page.waitForFunction(() => window.__sm91.S.screen === 'prematch', null, { timeout: 60000 }); await sleep(300);
  const periods = [];
  const watch = async (sel, label) => {
    if (PROFILE){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
    const at0 = await page.evaluate(() => performance.now());
    const tap = await page.evaluate(s => { window.__q3.start(); const t = performance.now(); document.querySelector(s).click(); return t; }, sel);
    // until SECONDS of the clock running have passed (pauses for goals and replays are not counted, as the game's own meter)
    const tEnd = Date.now() + (SECONDS*RATE + 240)*1000;
    for (;;){ await sleep(1000); const run = await page.evaluate(() => { const F = window.__q3.frames; let s = 0; for (let i = 1; i < F.length; i++) if (F[i].playing && F[i - 1].playing) s += F[i].t - F[i - 1].t; return s; });
      if (run >= SECONDS*1000 || Date.now() > tEnd) break; }
    const data = await page.evaluate(() => { window.__q3.stop(); const Q = window.__q3; let kp = 0; if (Q.keys) for (const v of Q.keys.values()) kp += v; return { frames: Q.frames.slice(), renders: Q.renders.slice(), heap: performance.memory? performance.memory.usedJSHeapSize : null, sizes: Q.sizes || null, held: (window.Matchday.isoAssets && window.Matchday.isoAssets.held)? window.Matchday.isoAssets.held() : null, keys: Q.keys? Q.keys.size : null, keyMB: Q.keys? +(kp*4/1048576).toFixed(1) : null }; });
    let samples = [], nodes = new Map(), parent = new Map();
    if (PROFILE){ const { profile } = await cdp.send('Profiler.stop'); nodes = new Map(profile.nodes.map(n => [n.id, n])); for (const n of profile.nodes) for (const c of (n.children || [])) parent.set(c, n.id);
      let t = profile.startTime; samples = profile.samples.map((s, i) => { t += profile.timeDeltas[i] || 0; return { id: s, t: (t - profile.startTime)/1000 + at0 }; }); }
    const heapUse = await cdp.send('Runtime.getHeapUsage').catch(() => null);
    const F = data.frames, R = data.renders;
    const firstPic = R.length? R[0].t + R[0].d : null; const movingIdx = F.findIndex((f, i) => i > 0 && f.playing && F[i - 1].started && f.ss !== null && F[i - 1].ss !== null && f.ss !== F[i - 1].ss);
    const moving = movingIdx >= 0? F[movingIdx].t : null;
    const dt = samples.length > 1? (samples[samples.length - 1].t - samples[0].t)/samples.length : 0.5;
    const label_ = n => { const fnm = n.callFrame.functionName || '(anonymous)'; return n.callFrame.url? fnm + ':' + (n.callFrame.lineNumber + 1) : fnm; };
    const stackOf = id => { const a = []; for (let k = id; k !== undefined; k = parent.get(k)){ const n = nodes.get(k); if (n && n.callFrame.functionName) a.push(n.callFrame.functionName); } return a; };
    const frames = []; let playMs = 0, playFrames = 0;
    for (let i = 1; i < F.length; i++){ const a = F[i - 1], b = F[i], d = b.t - a.t;
      const phase = (firstPic === null || b.t <= firstPic)? 'preparation' : (moving === null || b.t <= moving)? 'preparation' : (!a.playing || !b.playing)? 'paused' :
        (b.segA !== a.segA || b.replay !== a.replay || (b.sinceCut !== null && a.sinceCut !== null && b.sinceCut < a.sinceCut))? 'transition' : 'play';
      if (phase === 'play' || phase === 'transition'){ playMs += d; playFrames++; }
      frames.push({ a: a.t, b: b.t, d, phase, fromSec: a.ms, toSec: b.ms, sceneFrom: a.ss, sceneTo: b.ss, ff: b.ff, newPictures: (b.built !== null && a.built !== null)? b.built - a.built : null, newCanvases: b.canvases - a.canvases }); }
    const inPlay = frames.filter(f => f.phase === 'play' || f.phase === 'transition');
    const long = frames.filter(f => f.d > OVER && f.phase !== 'paused').map(f => { const by = new Map(), st = new Map(); let gc = 0;
      for (const s of samples) if (s.t >= f.a && s.t < f.b){ const n = nodes.get(s.id); const k = label_(n); by.set(k, (by.get(k) || 0) + dt); if (k === '(garbage collector)') gc += dt; const sk = stackOf(s.id).slice(0, 5).join(' < '); if (sk) st.set(sk, (st.get(sk) || 0) + dt); }
      const draw = R.filter(r => r.t >= f.a - 1 && r.t < f.b).reduce((x, r) => x + r.d, 0);
      return { at: Math.round(f.a - tap), afterMoving: moving !== null? Math.round(f.a - moving) : null, ms: Math.round(f.d), phase: f.phase, matchSecond: f.fromSec !== null? +f.fromSec.toFixed(1) : null, toSecond: f.toSec !== null? +f.toSec.toFixed(1) : null,
        draw: Math.round(draw), newPictures: f.newPictures, newCanvases: f.newCanvases, gc: Math.round(gc), top: [...by].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${Math.round(v)}`), stacks: [...st].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, v]) => `${Math.round(v)} ms: ${k}`) }; });
    const q = (arr, p) => { const s = arr.slice().sort((x, y) => x - y); return s.length? s[Math.min(s.length - 1, Math.floor(p*s.length))] : null; };
    const pd = inPlay.map(f => f.d), genuine = inPlay.filter(f => f.phase === 'play');
    const per = { label, tapToFirstPicture: firstPic !== null? Math.round(firstPic - tap) : null, tapToMovingPlay: moving !== null? Math.round(moving - tap) : null,
      playSeconds: +(playMs/1000).toFixed(1), frames: playFrames, fps: playMs? +(playFrames/(playMs/1000)).toFixed(1) : null, p99: q(pd, 0.99) !== null? +q(pd, 0.99).toFixed(1) : null,
      slowerThan30: pd.filter(x => x > 1000/30).length, slowShare: pd.length? +(100*pd.filter(x => x > 1000/30).length/pd.length).toFixed(2) : null,
      worstPlay: genuine.length? Math.round(Math.max(...genuine.map(f => f.d))) : null, worstTransition: inPlay.some(f => f.phase === 'transition')? Math.round(Math.max(...inPlay.filter(f => f.phase === 'transition').map(f => f.d))) : null,
      playOver100: genuine.filter(f => f.d > 100).length, playOver250: genuine.filter(f => f.d > 250).length, transitionsOver250: inPlay.filter(f => f.phase === 'transition' && f.d > 250).length,
      picturesMade: frames.reduce((x, f) => x + (f.newPictures || 0), 0), cacheMax: Math.max(...F.map(f => f.cache || 0)), cacheEnd: F.length? F[F.length - 1].cache : null, canvasesMade: frames.reduce((x, f) => x + (f.newCanvases || 0), 0),
      heapUsedMB: heapUse? +(heapUse.usedSize/1048576).toFixed(1) : null, held: data.held, distinctPictures: data.keys, distinctPicturesMB: data.keyMB, pictureSizes: data.sizes, long };
    periods.push(per); return per; };
  if (HALVES){
    await watch('[data-a="pm-htwatch"]', 'first half');
    await click('[data-a="md-skip"]'); await waitSel('[data-a="md-fulltime"]'); await sleep(500); await click('[data-a="md-fulltime"]'); await sleep(1500);
    await page.waitForFunction(() => document.querySelector('[data-a="sb-htkeep"]') || document.querySelector('[data-a="sb-htseal"]'), null, { timeout: 120000 });
    await page.evaluate(() => (document.querySelector('[data-a="sb-htkeep"]') || document.querySelector('[data-a="sb-htseal"]')).click());
    await waitSel('[data-a="md-watch2"]'); await sleep(500);
    await watch('[data-a="md-watch2"]', 'second half');
  } else {
    await watch('[data-a="pm-watch"]', 'whole match');
  }
  await browser.close(); server.close();
  const out = { build, file: FILE, rate: RATE, seconds: SECONDS, over: OVER, periods, outside, errors };
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(`qc3-pauses: ${build}, ${FILE}, processor slowed ${RATE}x, ${SECONDS} s of play each; requests beyond 127.0.0.1 ${outside}; page errors ${errors.length}`);
  for (const p of periods){
    console.log(`${p.label}: tap to first picture ${p.tapToFirstPicture} ms, to moving play ${p.tapToMovingPlay} ms; ${p.playSeconds} s of play, ${p.fps} frames a second, slowest 1% ${p.p99} ms, slower than 30 a second ${p.slowerThan30} (${p.slowShare}%); worst frame in play ${p.worstPlay} ms, at a cut ${p.worstTransition} ms; in play over 100 ms ${p.playOver100}, over 250 ms ${p.playOver250}; cuts over 250 ms ${p.transitionsOver250}; new pictures ${p.picturesMade} (picture cache up to ${p.cacheMax}, ${p.cacheEnd} at the end), new canvases ${p.canvasesMade}; heap ${p.heapUsedMB} MB; pictures held ${p.held? p.held.pictures + ' in ' + (p.held.bytes/1048576).toFixed(1) + ' MB (their own pixels ' + (p.held.pictureBytes !== undefined? (p.held.pictureBytes/1048576).toFixed(1) : '-') + ' MB' + (p.held.pages !== undefined? ', ' + p.held.pages + ' pages' : '') + ')' : '-'}${p.distinctPictures !== null? `; different pictures asked for so far ${p.distinctPictures} (${p.distinctPicturesMB} MB)` : ''}`);
    for (const f of p.long) console.log(`   ${f.ms} ms ${f.phase} at ${(f.at/1000).toFixed(1)} s (match ${f.matchSecond} to ${f.toSecond}); drawing ${f.draw}, new pictures ${f.newPictures}, new canvases ${f.newCanvases}, memory clean-up ${f.gc}; ${f.top.join('; ')}`);
  }
  process.exit(errors.length || outside? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
