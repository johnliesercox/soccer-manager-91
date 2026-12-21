'use strict';
// Stage Q, Q-c1 (John, 18 December 2026, 19:01, decision C4): the Q-c BENCH COPY for John's Galaxy S23 Ultra. It extends the device
// bench of Q-a (tools/device-bench.js, which stays as it is so that its figures remain comparable) with the measures of the Q-c
// plan, and keeps its safeguards exactly: the same fenced-off store (everything the game writes goes under keys beginning
// "sm91-qa-bench:", so the copy sees an empty store and can never read, change or remove a game or saved slot of John's), the
// leaderboard and usage events off, the browser's beacon disabled, and every request beyond the file itself refused. It is made
// from a DEVELOPMENT file (it uses the game's own measuring screen): soccer-manager-91-dev.html for the customer rules, or the
// rules-on preview for the two halves.
// What it does on the phone after "Run the bench" (unattended, about four minutes; keep the screen on and the phone still):
//   1. calibration: the fixed piece of plain JavaScript of Q-a, best of three (it does not touch the match code)
//   2. the same game as the Q-a bench (seed 19911129, played to week 10); the match art made ready
//   3. Play the match to the Pre-match screen; Back to club; and a check that this changed nothing (the game and the store)
//   4. COLD: Play, then Watch the match (the first half, in the preview) chosen at once: from the tap to the first picture (and,
//      since 21 December 2026, to moving playback),
//      split into its parts (the week played, the match's presentation, its scene, the view, the first frame), then the game's
//      own measuring screen over a minute of play; then Skip, Full time, Continue and the week's close, each tap to painted
//      (in the preview: Keep the team, then the second half from its tap to the first picture and its minute measured)
//   5. WARM (customer rules only): the next week's match the same way, to the first picture
//   6. (customer rules only) Text: the tap to the first line; Instant result: the tap to the result screen
//   7. the screens: the bottom bar (three rounds), Club Money (Summary, Forecast, Statement; three rounds), the season's
//      statistics, Saves, saving to a named slot and loading it back
//   8. the viewer setup and a week in the engine, as the Q-a bench measured them (after everything above, so it is warm)
//   9. memory where Chrome reports it (the page's JavaScript heap) at the start, after the first match was built, and at the end
//  10. (from Q-c2) whether a background worker can be started from the file, for the Option 10 assessment
// The results appear as one block of text with a Copy button, to paste back into the chat.
//   node tools/qc-device-bench.js <built development file .html> <label> [out.html]
const fs = require('fs'), path = require('path');
const { HEAD } = require('./device-bench.js');
function benchMain(LABEL){
  const out = document.getElementById('qa-out'); let lines = []; const say = s => { lines.push(s); out.textContent = lines.join('\n'); };
  const sleep = ms => new Promise(r => setTimeout(r, ms)), frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const med = a => { const b = a.filter(x => typeof x === 'number').sort((x, y) => x - y); return b.length? b[b.length >> 1] : null; }, R = x => x === null || x === undefined? '-' : Math.round(x);
  const until = async (fn, ms, what) => { const t0 = performance.now(); while (!fn()){ if (performance.now() - t0 > ms) throw new Error('timed out waiting for ' + what); await sleep(5); } };
  const tap = async (sel, done, what) => { const A = window.__sm91, el = document.querySelector(sel); if (!el) throw new Error('no ' + sel + ' on ' + A.S.screen); const t0 = performance.now(); el.click(); await until(() => done(A.S), 120000, what || sel); await frames(); return performance.now() - t0; };
  const heap = () => { const m = performance.memory; return m && m.usedJSHeapSize? Math.round(m.usedJSHeapSize/1048576) + ' MB' : 'not reported'; };
  const ready = () => { const A = window.Matchday.isoAssets, st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false; return !A.planeState || [16, 12].every(s => ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0); };
  const home = async () => { for (let i = 0; i < 60; i++){ const A = window.__sm91; if (A.S.screen === 'home') return;
      let hit = null; for (const k of ['md-measure-close', 'md-skip', 'mt-skip', 'md-fulltime', 'sb-htkeep', 'sb-htseal', 'md-instant', 'md-continue', 'continue-week', 'home']){ const el = document.querySelector('[data-a="' + k + '"]'); if (el && !el.disabled){ hit = k; el.click(); break; } }
      await sleep(hit === 'md-skip' || hit === 'mt-skip'? 800 : 300); } throw new Error('could not get back to Home'); };
  const hook = () => { const MD = window.Matchday, Q = window.__qcb = { ev: [] };
    const wrap = (obj, k, name) => { const f = obj[k]; if (!f) return; obj[k] = function(){ const t0 = performance.now(); const r = f.apply(this, arguments); Q.ev.push({ k: name, t: t0, d: performance.now() - t0 }); return r; }; };
    wrap(MD, 'capture', 'capture'); wrap(MD, 'captureFirstHalf', 'capture'); wrap(MD, 'withTimeline', 'timeline'); wrap(MD, 'createScene', 'scene');
    const def = MD.renderers.isometric, make = def.create; def.create = function(o){ const t0 = performance.now(); const r = make.apply(this, arguments); Q.ev.push({ k: 'view', t: t0, d: performance.now() - t0 });
      const orig = r.render.bind(r); let first = true; r.render = (s, h) => { if (!first) return orig(s, h); first = false; const t1 = performance.now(); const x = orig(s, h); Q.ev.push({ k: 'first frame', t: t1, d: performance.now() - t1 }); return x; }; return r; }; };
  // from the tap to the first picture, split into its parts; then, if asked, the measuring screen over a minute of play
  const watch = async (sel, label, measure) => { const MD = window.Matchday, Q = window.__qcb; await until(ready, 120000, 'the match art'); Q.ev.length = 0; MD.ui.measuring = !!measure; MD.ui.lastMeasure = null;
    // (21 December 2026, John's section 7: also the time to moving playback: the first frame on which the view's clock has started and
    // the match time shown has moved from where it started; within one frame of the true start)
    Q.moving = undefined; { let base = null; const tw = performance.now(); const tick = () => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer;
      if (v && v.started && v.playback){ const st = v.playback.state(), sec = st.sceneSecond === undefined? st.matchSecond : st.sceneSecond; if (base === null) base = sec; else if (st.playing && sec !== base){ Q.moving = performance.now(); return; } }
      if (performance.now() - tw > 60000){ Q.moving = null; return; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    const t0 = performance.now(); document.querySelector(sel).click(); await until(() => Q.ev.some(e => e.k === 'first frame'), 120000, 'the first picture');
    const ev = Q.ev.map(e => ({ k: e.k, t: e.t - t0, d: e.d })), part = k => { const e = ev.find(x => x.k === k); return e? e.d : null; }, ff = ev.find(e => e.k === 'first frame'), cap = ev.find(e => e.k === 'capture');
    say(label + ': tap to first picture ' + R(ff.t + ff.d) + ' ms = the week played ' + R(cap? cap.t : null) + ', capture ' + R(part('capture')) + ', timeline ' + R(part('timeline')) + ', scene ' + R(part('scene')) + ', view ' + R(part('view')) + ', first frame ' + R(part('first frame')) + ' (scenes built ' + ev.filter(e => e.k === 'scene').length + '); heap ' + heap());
    await until(() => Q.moving !== undefined, 60000, 'moving playback'); say('   moving play ' + (Q.moving? R(Q.moving - t0) + ' ms after the tap (the opening held still ' + R(Q.moving - t0 - ff.t - ff.d) + ' ms after the first picture)' : 'not seen within a minute'));
    if (!measure) return; await until(() => MD.ui.lastMeasure, 400000, 'the measuring screen'); const m = MD.ui.lastMeasure;
    say('   a minute of play: ' + m.fps + ' frames a second, typical ' + m.typicalMs + ' ms, slowest 5% ' + m.p95Ms + ', slowest 1% ' + m.p99Ms + ', worst ' + m.worstMs + ' ms; slower than 30 a second ' + m.slow30 + ' of ' + m.frames + ' frames (' + (100*m.slow30/Math.max(1, m.frames)).toFixed(1) + '%); heap ' + heap());
    const c = document.querySelector('[data-a="md-measure-close"]'); if (c) c.click(); await sleep(300); };
  const snap = () => { const A = window.__sm91, h = s => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return (x >>> 0).toString(16) + ':' + s.length; };
    const st = []; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); st.push(k + '=' + localStorage.getItem(k)); } st.sort(); return h(JSON.stringify(A.S.state)) + '/' + h(st.join('\n')); };
  async function run(){
    document.getElementById('qa-run').disabled = true; lines = [];
    // (19 December 2026: opened inside the Claude app's file viewer, a sandboxed view with no storage, the fence could not be set
    // up and the bench stopped at its first look at the store. Nothing was touched or sent there. It now says so plainly at once.)
    if (!window.__benchRealStore){ say('This copy cannot run here: this viewer gives it no storage of its own (it is not Chrome). Nothing was measured, changed or sent. Please save the file, then open it from the Files app in Chrome.'); return; }
    const A = window.__sm91, E = A.E, MD = window.Matchday, now = () => performance.now();
    if (/; wv\)/.test(navigator.userAgent) || innerHeight < 600) say('NOTE: this looks like an app\'s built-in viewer rather than Chrome (' + innerWidth + 'x' + innerHeight + '); the figures will not be comparable with Chrome.');
    say('Q-c bench ' + A.version + ' (' + LABEL + '), ' + new Date().toISOString().slice(0, 16) + ', screen ' + innerWidth + 'x' + innerHeight + ' at ' + devicePixelRatio + ', cores ' + (navigator.hardwareConcurrency || '?'));
    say(navigator.userAgent); say('heap at the start ' + heap());
    const cal = []; for (let k = 0; k < 3; k++){ const t0 = now(); let h = 0x811c9dc5; const arr = new Float64Array(1 << 16); for (let i = 0; i < 3e7; i++){ const j = i & 0xffff; arr[j] = arr[j]*0.5 + Math.sqrt(i); h = Math.imul(h ^ (arr[j] | 0), 16777619); } if (h === 42) console.log(''); cal.push(now() - t0); await sleep(50); }
    say('calibration ' + (Math.round(Math.min(...cal)*10)/10) + ' ms (best of three)');
    const g = E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'Bench'; A.S.state = g; for (let w = 0; w < 9; w++) E.advanceWeek(g); A.go('home'); await until(ready, 120000, 'the match art'); await sleep(1500);
    hook(); const rules = !!(E.subsOn && E.subsOn(A.S.state));
    const s0 = snap(); const pm = await tap('[data-a="play"]', S => S.screen === 'prematch'); const back = await tap('[data-a="pm-back"]', S => S.screen === 'home');
    say('Play to the Pre-match screen ' + R(pm) + ' ms; Back to club ' + R(back) + ' ms; the game and the store unchanged by it: ' + (snap() === s0? 'yes' : 'NO'));
    const pm2 = await tap('[data-a="play"]', S => S.screen === 'prematch');
    if (rules){
      await watch('[data-a="pm-htwatch"]', 'COLD first half', true);
      const toEnd = async () => { const sk = document.querySelector('[data-a="md-skip"]'); if (sk) sk.click(); await until(() => document.querySelector('[data-a="md-fulltime"]'), 180000, 'the end of the viewing'); await sleep(300); };   // (as the Q-a bench: skip to the end of the half)
      await toEnd(); document.querySelector('[data-a="md-fulltime"]').click(); await sleep(800);
      const keep = () => document.querySelector('[data-a="sb-htkeep"]') || document.querySelector('[data-a="sb-htseal"]'); await until(keep, 60000, 'Keep the team'); const t0 = now(); keep().click();
      await until(() => document.querySelector('[data-a="md-watch2"]'), 60000, 'Watch the second half'); await frames(); say('Keep the team to the second half\'s choices ' + R(now() - t0) + ' ms');
      await watch('[data-a="md-watch2"]', 'second half', true); await home();
    } else {
      await watch('[data-a="pm-watch"]', 'COLD the match', true);
      const sk = await tap('[data-a="md-skip"]', () => !!document.querySelector('[data-a="md-fulltime"]')), ft = await tap('[data-a="md-fulltime"]', S => S.screen === 'matchresult'),
        co = await tap('[data-a="md-continue"]', S => S.screen === 'weekdone'), cw = await tap('[data-a="continue-week"]', S => S.screen === 'home');
      say('after the match: Skip ' + R(sk) + ', Full time ' + R(ft) + ', Continue ' + R(co) + ", the week's close " + R(cw) + ' ms');
      await home(); const pm3 = await tap('[data-a="play"]', S => S.screen === 'prematch'); await watch('[data-a="pm-watch"]', 'WARM the next match', false); await home();
      const pm4 = await tap('[data-a="play"]', S => S.screen === 'prematch'); const tx = await tap('[data-a="pm-text"]', () => !!document.querySelector('#mt-feed .mt-l')); await home();
      const pm5 = await tap('[data-a="play"]', S => S.screen === 'prematch'); const ir = await tap('[data-a="pm-instant"]', S => S.screen === 'matchresult'); await home();
      say('Text to the first line ' + R(tx) + ' ms; Instant result ' + R(ir) + ' ms; Play to the Pre-match screen (median of five) ' + R(med([pm, pm2, pm3, pm4, pm5])) + ' ms');
    }
    const times = {}, rec = (k, ms) => (times[k] = times[k] || []).push(ms);
    for (let round = 0; round < 3; round++) for (const b of ['squad', 'transfers', 'table', 'club', 'home']) rec('bar: ' + b, await tap('#nav [data-nav="' + b + '"]', S => S.screen === b));
    for (let round = 0; round < 3; round++){ await tap('#nav [data-nav="club"]', S => S.screen === 'club');
      for (const v of ['forecast', 'statement', 'summary']) rec('Money ' + v, await tap('[data-a="mview"][data-v="' + v + '"]', S => v === 'summary'? !S.tab.mview : S.tab.mview === v)); await tap('#nav [data-nav="home"]', S => S.screen === 'home'); }
    await tap('#nav [data-nav="squad"]', S => S.screen === 'squad');
    for (let r2 = 0; r2 < 3 && document.querySelector('[data-a="stats"]'); r2++){ rec("season's statistics", await tap('[data-a="stats"]', S => S.screen === 'stats')); await tap('[data-a="back"]', S => S.screen !== 'stats'); }
    A.go('home'); await sleep(300); rec('Saves screen', await tap('[data-a="saves"]', S => S.screen === 'saves'));
    const n0 = (A.S.slots || []).length; rec('save to a named slot', await tap('[data-a="saveslot"]', S => (S.slots || []).length > n0, 'the slot')); rec('load it back', await tap('[data-a="loadslot"]', S => S.screen !== 'saves', 'the load'));
    A.go('home'); await sleep(300);
    say('screens (median ms): ' + Object.keys(times).map(k => k + ' ' + R(med(times[k]))).join('; '));
    // the viewer setup and the week, as the Q-a bench measured them
    const wasOn = E.CFG.SUBS.on, N = 6;
    const games = on => { E.CFG.SUBS.on = on; const st = E.newGame({ seed: 5, managers: ['A'], gameId: 'bench' }), list = [];
      for (let w = 0; list.length < N && w < 8; w++){
        if (!on){ E.advanceWeek(st).forEach(m => { if (list.length < N) list.push({ m, info: st.lastWeekInfo, st }); }); continue; }
        const ws = E.subsWeekStart(st), info = { season: ws.season, week: ws.week }, views = [];
        for (let i = 0; i < ws.matches.length; i++){ const v = E.subsWeekView(st, i, 0); if (v) views.push(v); }
        for (let p = E.subsWeekPending(st); p.length; p = E.subsWeekPending(st)) E.subsWeekDecide(st, p[0].mgr, [{ i: p[0].i, s: p[0].s, d: null }]);
        (E.subsWeekContinue(st, true) || []).forEach(m => { if (list.length >= N) return; const f = views.filter(v => v.home === m.home.id && v.away === m.away.id)[0]; list.push({ m, info, st, first: f }); }); }
      return list; };
    const time = fn => { fn(); const t0 = now(); fn(); return now() - t0; };
    const off = games(false).map(x => time(() => MD.createScene(MD.withTimeline(MD.capture(x.st, x.m, x.info))))); await sleep(50);
    const on = games(true); E.CFG.SUBS.on = true;
    const fh = on.filter(x => x.first).map(x => time(() => MD.createScene(MD.withTimeline(MD.captureFirstHalf(x.st, x.first, x.info))))), wh = on.map(x => time(() => MD.createScene(MD.withTimeline(MD.capture(x.st, x.m, x.info)))));
    const wo = []; E.CFG.SUBS.on = false; const s1 = E.newGame({ seed: 11, managers: ['John'], gameId: 'bench' }); for (let w = 0; w < 6; w++){ const t1 = now(); E.advanceWeek(s1); wo.push(now() - t1); }
    E.CFG.SUBS.on = wasOn;
    say('viewer setup (median, warm): rules off, whole match ' + R(med(off)) + ' ms; rules on, first half ' + R(med(fh)) + ' ms; rules on, whole match for the second half ' + R(med(wh)) + ' ms; a week in the engine, rules off ' + R(med(wo)) + ' ms');
    // (Q-c2, for the Option 10 assessment John asked for: can this page, opened from a file, start a background worker? A worker
    // made from text held in the page, doing a fixed piece of arithmetic and answering; nothing of the game runs in it)
    await new Promise(res => { let w = null, url = null; const t0 = now(), fin = s2 => { say('background worker: ' + s2); try { if (w) w.terminate(); if (url) URL.revokeObjectURL(url); } catch (e) {} res(); };
      try { url = URL.createObjectURL(new Blob(['onmessage = e => { let h = 0; for (let i = 0; i < e.data; i++) h = (h + Math.sqrt(i)) % 1e9; postMessage(h); };'], { type: 'text/javascript' }));
        w = new Worker(url); const to = setTimeout(() => fin('no answer within 5 s'), 5000);
        w.onmessage = () => { clearTimeout(to); fin('started from this file and answered in ' + Math.round(now() - t0) + ' ms'); };
        w.onerror = e => { clearTimeout(to); fin('could not run (' + ((e && e.message) || 'error') + ')'); }; w.postMessage(2e6);
      } catch (e) { fin('could not be started (' + e.message + ')'); } });
    say('heap at the end ' + heap()); say('done');
  }
  document.getElementById('qa-run').onclick = () => { run().catch(e => say('STOPPED: ' + e.message)).then(() => { const c = document.getElementById('qa-copy'); c.style.display = 'inline-block';
    c.onclick = () => { (navigator.clipboard? navigator.clipboard.writeText(out.textContent) : Promise.reject()).then(() => { c.textContent = 'Copied'; }, () => { const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); c.textContent = 'Selected: copy it'; }); };
    document.getElementById('qa-run').disabled = false; }); };
}
if (require.main === module){
  const [IN, LABEL, OUTARG] = process.argv.slice(2);
  if (!IN || !LABEL){ console.error('usage: node tools/qc-device-bench.js <built development file .html> <label> [out.html]'); process.exit(2); }
  const OUT = OUTARG || path.join(path.dirname(IN), `sm91-qc-bench-${LABEL.replace(/[^A-Za-z0-9._-]/g, '')}.html`);
  let html = fs.readFileSync(IN, 'utf8');
  if (!html.includes('function meterStart')){ console.error('This file has no measuring screen: it is the customer game. Make the bench from a development file (soccer-manager-91-dev.html, or the rules-on preview).'); process.exit(2); }
  if (html.indexOf('<head>') < 0 || html.lastIndexOf('</body>') < 0){ console.error('not a built game page'); process.exit(1); }
  const safe = String(LABEL).replace(/[<>&"]/g, '');
  const BODY = `<div id="qa-bench" style="position:fixed;left:6px;right:6px;bottom:6px;z-index:99999;background:#101810;color:#e8f0e8;border:2px solid #f0b030;border-radius:8px;padding:8px;font:12px/1.35 monospace;max-height:70vh;overflow:auto">
<b>SM91 Q-c BENCH (${safe})</b>: a copy for measuring; it keeps its own store and cannot touch your games. <button id="qa-run" style="font:inherit;padding:6px 10px">Run the bench</button>
<pre id="qa-out" style="white-space:pre-wrap;margin:6px 0 0"></pre><button id="qa-copy" style="display:none;font:inherit;padding:6px 10px">Copy the results</button></div>
<script>(${benchMain.toString()})(${JSON.stringify(safe)});</script>`;
  html = html.replace('<head>', '<head>' + HEAD);
  const at = html.lastIndexOf('</body>'); html = html.slice(0, at) + BODY + html.slice(at);
  fs.writeFileSync(OUT, html); console.log('wrote ' + OUT + ' (' + (html.length/1e6).toFixed(2) + ' MB)');
}
module.exports = { benchMain };
