'use strict';
// Stage Q, Q-a: the real-device baseline (John, 11 December 2026: "a baseline on my actual Galaxy, using the repeatable device
// protocol"). Makes a bench copy of a built game file: the game exactly as built, with two scripts added and nothing else changed.
//   node tools/device-bench.js <built game .html> <label> [out.html]
//   e.g. node tools/device-bench.js soccer-manager-91-dev.html qa1   ->   sm91-device-bench-qa1.html
// From Stage Q, Q-b5a (UI04, 16 December 2026) the bench is made from a DEVELOPMENT file (soccer-manager-91-dev.html, or the rules-on
// preview): the bench watches matches through the game's own measuring screen, and the customer game is built without it.
// What the bench copy does on the phone (opened from the Files app in Chrome, as earlier previews were):
//   - a fenced-off store: everything the game writes to the browser's storage goes under keys beginning "sm91-qa-bench:", so the
//     bench sees an empty store and can never read, change or remove an existing game or saved slot. The writes are real, so saving
//     costs on the phone what it really costs. Run again, the bench clears only its own keys first.
//   - nothing sent: the leaderboard and analytics are off in the fenced store, and any request beyond the file itself is refused.
//   - a "Run the bench" button. It then runs, unattended, the same fixed-seed sequence each time (about four minutes; keep the
//     screen on and the phone still). It waits for the match art to be ready before it times anything:
//       1. calibration: a fixed piece of plain JavaScript, best of three (the same as tools/qa-baseline-node.js)
//       2. viewer setup in the page: the whole match with the rules off (6 matches of seed 5), and with the rules on the first half
//          and the whole match for the second half (6 each); medians
//       3. a week in the engine: rules off (6 weeks of seed 11) and rules on (4 weeks, both steps); medians
//       4. the management screens: a game of seed 19911129 played to week 10, then the bottom bar (Squad, Market, Table, Club,
//          Home, three rounds), the season's statistics, the Saves screen, saving to a named slot and loading it back, then Play
//          to the matchday screen (each from the tap to the second frame after the screen is drawn); medians
//       5. watching that week's match: tap to first picture, then the game's own measuring screen over sixty seconds of play
//          (frame rate, slowest 5% and 1%, worst frame, frames slower than 30 a second, memory where the browser reports it)
//       6. in a preview with the substitution rules on, instead of 5: the first half at half-time (tap to first picture and sixty
//          seconds measured), Keep the team, then the second half the same way
//   - the results as one block of text with a Copy button, to paste back into the chat. They stay on the screen until it is closed.
const fs = require('fs'), path = require('path');
const HEAD = `<script>/* sm91 device bench (tools/device-bench.js): a fenced-off store and no requests beyond this file */
(function(){ var P = 'sm91-qa-bench:', real = window.localStorage, keys = function(){ var a = []; for (var i = 0; i < real.length; i++){ var k = real.key(i); if (k && k.indexOf(P) === 0) a.push(k.slice(P.length)); } return a; };
  if (!window.__benchCleared){ keys().forEach(function(k){ real.removeItem(P + k); }); window.__benchCleared = true; }
  var shim = { getItem: function(k){ return real.getItem(P + k); }, setItem: function(k, v){ real.setItem(P + k, String(v)); }, removeItem: function(k){ real.removeItem(P + k); },
    key: function(i){ var a = keys(); return i < a.length? a[i] : null; }, clear: function(){ keys().forEach(function(k){ real.removeItem(P + k); }); } };
  Object.defineProperty(shim, 'length', { get: function(){ return keys().length; } });
  Object.defineProperty(window, 'localStorage', { value: shim, configurable: true }); window.__benchRealStore = real;
  try { var io = window.indexedDB && window.indexedDB.open; if (io) window.indexedDB.open = function(n, v){ return io.call(window.indexedDB, P + n, v); }; } catch (e){}   /* the game's database of marks (Q-d2, Q51), fenced off by name as well */
  shim.setItem('sm91-analytics', 'off'); shim.setItem('sm91-ladder', 'off'); shim.setItem('sm91-nick-skipped', '1');
  var local = function(u){ try { var x = new URL(String(u && u.url || u), location.href); return x.protocol === 'file:' || x.origin === location.origin; } catch(e){ return false; } };
  var f = window.fetch; window.fetch = function(u, o){ return local(u)? f.apply(this, arguments) : Promise.reject(new Error('the bench sends nothing')); };
  if (navigator.sendBeacon) navigator.sendBeacon = function(){ return false; };
  var a = 91 >>> 0; Math.random = function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
})();</script>`;
module.exports = { HEAD };   // (the fenced store and the refusal of requests, shared with tools/q8-fixture.js)
if (require.main === module){
const [IN, LABEL, OUTARG] = process.argv.slice(2);
if (!IN || !LABEL){ console.error('usage: node tools/device-bench.js <built game .html> <label> [out.html]'); process.exit(2); }
const OUT = OUTARG || path.join(path.dirname(IN), `sm91-device-bench-${LABEL.replace(/[^A-Za-z0-9._-]/g, '')}.html`);
let html = fs.readFileSync(IN, 'utf8');
if (!html.includes('function meterStart')){ console.error('This file has no measuring screen: it is the customer game. Make the bench from a development file (soccer-manager-91-dev.html, or the rules-on preview).'); process.exit(2); }
const BODY = `<div id="qa-bench" style="position:fixed;left:6px;right:6px;bottom:6px;z-index:99999;background:#101810;color:#e8f0e8;border:2px solid #f0b030;border-radius:8px;padding:8px;font:12px/1.35 monospace;max-height:70vh;overflow:auto">
<b>SM91 DEVICE BENCH (${LABEL})</b>: a copy for measuring; it keeps its own store and cannot touch your games. <button id="qa-run" style="font:inherit;padding:6px 10px">Run the bench</button>
<pre id="qa-out" style="white-space:pre-wrap;margin:6px 0 0"></pre><button id="qa-copy" style="display:none;font:inherit;padding:6px 10px">Copy the results</button></div>
<script>(function(){
  var out = document.getElementById('qa-out'), lines = [], say = function(s){ lines.push(s); out.textContent = lines.join('\\n'); };
  var sleep = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, frames = function(){ return new Promise(function(r){ requestAnimationFrame(function(){ requestAnimationFrame(r); }); }); };
  var med = function(a){ var b = a.slice().sort(function(x, y){ return x - y; }); return b.length? b[b.length >> 1] : null; }, r1 = function(x){ return x === null? null : Math.round(x*10)/10; };
  var until = async function(fn, ms, what){ var t0 = performance.now(); while (!fn()){ if (performance.now() - t0 > ms) throw new Error('timed out waiting for ' + what); await sleep(5); } };
  var tap = async function(sel, done, what){ var A = window.__sm91, el = document.querySelector(sel); if (!el) throw new Error('no ' + sel); var t0 = performance.now(); el.click(); await until(function(){ return done(A.S); }, 120000, what || sel); await frames(); return performance.now() - t0; };
  var ready = function(){ var A = window.Matchday.isoAssets, st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false; return !A.planeState || [16, 12].every(function(s){ return ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0; }); };
  var firstFrame = function(){ var def = window.Matchday.renderers.isometric, make = def.create; window.__first = null; def.create = function(o){ var r = make(o), orig = r.render.bind(r); r.render = function(s, h){ if (window.__first === null) window.__first = performance.now(); return orig(s, h); }; def.create = make; return r; }; };
  var watch = async function(sel, label){ var MD = window.Matchday; await until(ready, 120000, 'the match art'); firstFrame(); MD.ui.measuring = true; MD.ui.lastMeasure = null;
    // (Stage Q, Q-b5c (UI10; John, 17 December 2026)) From Q-b5c the tap that opens a match from the Pre-match screen (Watch the match, or Watch the first half in the
    // rules-on preview) first plays the week, or its first halves. So that this benchmark can still be set beside the measurements taken
    // before Q-b5c, when the tap only opened the match, the moment the match screen opens is noted, and the time from there to the first
    // picture is reported as well: that is the figure to compare with the earlier 'tap to first picture'.
    var mainEl = document.getElementById('main'), openAt = null, mo = new MutationObserver(function(){ if (openAt === null && mainEl.dataset.s === 'matchview') openAt = performance.now(); }); mo.observe(mainEl, { attributes: true, attributeFilter: ['data-s'] });
    var t0 = performance.now(); document.querySelector(sel).click(); await until(function(){ return window.__first !== null; }, 120000, 'the first picture'); var tapMs = window.__first - t0; mo.disconnect(); var fromOpen = openAt === null? null : window.__first - openAt, before = openAt === null? null : openAt - t0;
    await until(function(){ return MD.ui.lastMeasure; }, 400000, 'the measuring screen'); var m = MD.ui.lastMeasure;
    say(label + ': tap to first picture ' + Math.round(tapMs) + ' ms' + (fromOpen === null? '' : ' (' + Math.round(before) + ' ms before the match screen opened, ' + Math.round(fromOpen) + ' ms from then to the first picture)') + '; ' + m.fps + ' frames a second, typical ' + m.typicalMs + ' ms, slowest 5% ' + m.p95Ms + ', slowest 1% ' + m.p99Ms + ', worst ' + m.worstMs + ' ms; slower than 30 a second ' + m.slow30 + ' of ' + m.frames + ' (' + (100*m.slow30/Math.max(1, m.frames)).toFixed(1) + '%)' + (m.heapMB !== null? '; memory ' + m.heapMB + ' MB' : ''));
    var c = document.querySelector('[data-a="md-measure-close"]'); if (c) c.click(); await sleep(300);
    if (document.querySelector('[data-a="md-skip"]')){ document.querySelector('[data-a="md-skip"]').click(); } await until(function(){ return document.querySelector('[data-a="md-fulltime"]'); }, 180000, 'the end of the viewing'); await sleep(300); };
  async function run(){
    document.getElementById('qa-run').disabled = true; lines = []; var A = window.__sm91, E = A.E, MD = window.Matchday, now = function(){ return performance.now(); };
    say('build ' + A.version + ' (' + '${LABEL}' + '), ' + new Date().toISOString().slice(0, 16) + ', screen ' + innerWidth + 'x' + innerHeight + ' at ' + devicePixelRatio + ', cores ' + (navigator.hardwareConcurrency || '?'));
    say(navigator.userAgent); await until(ready, 120000, 'the match art'); await sleep(1500);
    var cal = []; for (var k = 0; k < 3; k++){ var t0 = now(), h = 0x811c9dc5, arr = new Float64Array(1 << 16); for (var i = 0; i < 3e7; i++){ var j = i & 0xffff; arr[j] = arr[j]*0.5 + Math.sqrt(i); h = Math.imul(h ^ (arr[j] | 0), 16777619); } if (h === 42) console.log(''); cal.push(now() - t0); await sleep(50); }
    say('calibration ' + r1(Math.min.apply(null, cal)) + ' ms (best of three)');
    var wasOn = E.CFG.SUBS.on, N = 6;
    var games = function(on){ E.CFG.SUBS.on = on; var st = E.newGame({ seed: 5, managers: ['A'], gameId: 'bench' }), list = [];
      for (var w = 0; list.length < N && w < 8; w++){
        if (!on){ E.advanceWeek(st).forEach(function(m){ if (list.length < N) list.push({ m: m, info: st.lastWeekInfo, st: st }); }); continue; }
        var ws = E.subsWeekStart(st), info = { season: ws.season, week: ws.week }, views = [];
        for (var i = 0; i < ws.matches.length; i++){ var v = E.subsWeekView(st, i, 0); if (v) views.push(v); }
        for (var p = E.subsWeekPending(st); p.length; p = E.subsWeekPending(st)) E.subsWeekDecide(st, p[0].mgr, [{ i: p[0].i, s: p[0].s, d: null }]);
        (E.subsWeekContinue(st, true) || []).forEach(function(m){ if (list.length >= N) return; var f = views.filter(function(v){ return v.home === m.home.id && v.away === m.away.id; })[0]; list.push({ m: m, info: info, st: st, first: f }); }); }
      return list; };
    var time = function(fn){ fn(); var t0 = now(); fn(); return now() - t0; };
    var off = games(false).map(function(x){ return time(function(){ MD.createScene(MD.withTimeline(MD.capture(x.st, x.m, x.info))); }); }); await sleep(50);
    var on = games(true); E.CFG.SUBS.on = true;
    var fh = on.filter(function(x){ return x.first; }).map(function(x){ return time(function(){ MD.createScene(MD.withTimeline(MD.captureFirstHalf(x.st, x.first, x.info))); }); });
    var wh = on.map(function(x){ return time(function(){ MD.createScene(MD.withTimeline(MD.capture(x.st, x.m, x.info))); }); });
    say('viewer setup (median): rules off, whole match ' + Math.round(med(off)) + ' ms; rules on, first half ' + Math.round(med(fh)) + ' ms; rules on, whole match for the second half ' + Math.round(med(wh)) + ' ms');
    var wo = [], wn = []; E.CFG.SUBS.on = false; var s1 = E.newGame({ seed: 11, managers: ['John'], gameId: 'bench' }); for (var w = 0; w < 6; w++){ var t1 = now(); E.advanceWeek(s1); wo.push(now() - t1); }
    E.CFG.SUBS.on = true; var s2 = E.newGame({ seed: 11, managers: ['John'], gameId: 'bench' });
    for (var w2 = 0; w2 < 4; w2++){ var t2 = now(); E.subsWeekStart(s2); for (;;){ var pend = E.subsWeekPending(s2); pend.forEach(function(q){ E.subsWeekDecide(s2, q.mgr, [{ i: q.i, s: q.s, d: null }]); }); if (E.subsWeekContinue(s2, false)) break; } wn.push(now() - t2); }
    E.CFG.SUBS.on = wasOn;
    say('a week in the engine (median): rules off ' + Math.round(med(wo)) + ' ms; rules on, both steps ' + Math.round(med(wn)) + ' ms');
    var g = E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'Bench'; A.S.state = g; for (var w3 = 0; w3 < 9; w3++) E.advanceWeek(g); A.go('home'); await sleep(800);
    var times = {}, rec = function(k, ms){ (times[k] = times[k] || []).push(ms); };
    for (var round = 0; round < 3; round++) for (var b of ['squad', 'transfers', 'table', 'club', 'home']) rec('bar: ' + b, await tap('#nav [data-nav="' + b + '"]', (function(b){ return function(S){ return S.screen === b; }; })(b)));
    await tap('#nav [data-nav="squad"]', function(S){ return S.screen === 'squad'; });
    for (var r2 = 0; r2 < 3 && document.querySelector('[data-a="stats"]'); r2++){ rec("season's statistics", await tap('[data-a="stats"]', function(S){ return S.screen === 'stats'; })); await tap('[data-a="back"]', function(S){ return S.screen !== 'stats'; }); }
    A.go('home'); await sleep(300);
    rec('Saves screen', await tap('[data-a="saves"]', function(S){ return S.screen === 'saves'; }));
    var n0 = (A.S.slots || []).length; rec('save to a named slot', await tap('[data-a="saveslot"]', function(S){ return (S.slots || []).length > n0; }, 'the slot'));
    rec('load it back', await tap('[data-a="loadslot"]', function(S){ return S.screen !== 'saves'; }, 'the load'));
    A.go('home'); await sleep(500);
    rec('Play to the next screen', await tap('[data-a="play"]', function(S){ return S.screen !== 'home'; }, 'Play'));   // (from Q-b5c the next screen is the Pre-match screen, and the week is played by the tap that follows)
    say('screens (median ms): ' + Object.keys(times).map(function(k){ return k + ' ' + Math.round(med(times[k])); }).join('; '));
    await sleep(800);
    if (E.subsOn && E.subsOn(A.S.state)){
      await until(function(){ return document.querySelector('[data-a="pm-htwatch"]'); }, 60000, 'the Pre-match screen');   // (Q-b5c: the first-half choices are on the Pre-match screen)
      await watch('[data-a="pm-htwatch"]', 'first half'); document.querySelector('[data-a="md-fulltime"]').click(); await sleep(800);
      var keep = function(){ return document.querySelector('[data-a="sb-htkeep"]') || document.querySelector('[data-a="sb-htseal"]'); };   // Keep the team: on the first-half screen, or on the team talk
      await until(keep, 60000, 'Keep the team'); keep().click();
      await until(function(){ return document.querySelector('[data-a="md-watch2"]'); }, 60000, 'Watch the second half');
      await watch('[data-a="md-watch2"]', 'second half');
    } else {
      await until(function(){ return document.querySelector('[data-a="pm-watch"]'); }, 60000, 'the Watch button');   // (Q-b5c: on the Pre-match screen)
      await watch('[data-a="pm-watch"]', 'the match');
    }
    say('done');
  }
  document.getElementById('qa-run').onclick = function(){ run().catch(function(e){ say('STOPPED: ' + e.message); }).then(function(){ var c = document.getElementById('qa-copy'); c.style.display = 'inline-block'; c.onclick = function(){ (navigator.clipboard? navigator.clipboard.writeText(out.textContent) : Promise.reject()).then(function(){ c.textContent = 'Copied'; }, function(){ var r = document.createRange(); r.selectNodeContents(out); var s = getSelection(); s.removeAllRanges(); s.addRange(r); c.textContent = 'Selected: copy it'; }); }; }); };
})();</script>`;
if (html.indexOf('<head>') < 0 || html.lastIndexOf('</body>') < 0){ console.error('not a built game page'); process.exit(1); }
html = html.replace('<head>', '<head>' + HEAD);
const at = html.lastIndexOf('</body>'); html = html.slice(0, at) + BODY + html.slice(at);
fs.writeFileSync(OUT, html); console.log('wrote ' + OUT + ' (' + (html.length/1e6).toFixed(2) + ' MB)');
}
