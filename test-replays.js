'use strict';
// Stage D, D-c (John, 10 December 2026): goal replays. Short, on by default, a setting to turn them off and an immediate skip; the decisive
// part of the goal; clearly identified; the clock does not advance; the score and the statistics cannot change or be counted twice; a replay
// cannot show anything that has not yet happened; the first half stays as it was; skipping or turning them off changes nothing in the record.
//   node test-replays.js        (after python3 build.py for part 6)
const E = require('./engine.js'); globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback']) require('./src/matchday/' + f + '.js');
const MD = globalThis.Matchday, EV = MD.EVENT;
let passes = 0, fails = 0; const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
let rafQ = [], now = 0;
globalThis.requestAnimationFrame = cb => { rafQ.push(cb); return rafQ.length; };
globalThis.cancelAnimationFrame = () => { rafQ = []; };
const runFrames = (ms, max) => { let n = 0; while (rafQ.length && n++ < max){ const cbs = rafQ; rafQ = []; now += ms; for (const cb of cbs) cb(now); } return n; };
// watch a match through at 1x, 60 frames a second, and record what the viewer would be told
function watch(p, opt){
  opt = opt || {}; const sc = MD.createScene(p), out = { events: [], lines: [], frames: 0, real: 0, replays: [], frozenBad: 0, scoreBad: 0, ahead: 0, ended: 0, scores: [] };
  let cur = null, lastSec = -1;
  const pb = MD.createPlayback(p, { replays: opt.replays, onEvent: e => out.events.push(e.id + '@' + e.matchSecond), onLine: l => out.lines.push(l.t + ':' + l.text), onEnd: () => out.ended++,
    onReplay: (r, st, done) => { if (r){ cur = { r: Object.assign({}, r), at: st.matchSecond, score: JSON.stringify(sc.getSceneAt(st.matchSecond).score), events: out.events.length, real: 0 }; out.replays.push(cur); if (opt.skipAfter!==undefined) cur.skipAt = opt.skipAfter; } else if (cur){ cur.end = st.matchSecond; cur.events2 = out.events.length; cur = null; } },
    onFrame: (sec, st) => { out.frames++; out.real += 1/60;
      if (st.replay && cur){ cur.real += 1/60; if (sec!==cur.at) out.frozenBad++; if (JSON.stringify(sc.getSceneAt(sec).score)!==cur.score) out.scoreBad++; if (st.sceneSecond > cur.at + 1e-6) out.ahead++;
        if (cur.skipAt!==undefined && cur.real >= cur.skipAt) pb.skipReplay(); }
      if (!st.replay && sec < lastSec - 1e-9) out.frozenBad++; lastSec = sec; } });
  out.map = pb.timeMap(); pb.play(); runFrames(1000/60, 400000); out.final = JSON.stringify(sc.getSceneAt(out.map.end).score); return out;
}
// matches: a season of seed 1991, and from seed 1995 the matches with a goal that stood after the referee consulted his linesman
const st = E.newGame({ seed: 1991, managers: ['Probe'], gameId: 'rp' }); const pres = []; let seen = 0;
for (let w = 0; w < 30 && pres.length < 60; w++){ const ms = E.advanceWeek(st); for (const m of ms){ if (!m.stats || pres.length >= 60) continue; if (m.stats.dr && m.stats.dr.some(e => e[0]===3) || seen++ % 4===0) pres.push(MD.withTimeline(MD.capture(st, m, Object.assign({}, st.lastWeekInfo)))); } }

{ const s2 = E.newGame({ seed: 1995, managers: ['Probe'], gameId: 'rp2' }); let k = 0; for (let w = 0; w < 30 && k < 3; w++){ const ms = E.advanceWeek(s2); for (const m of ms){ if (k < 3 && m.stats && m.stats.dr && m.stats.dr.some(e => e[0]===3)){ try { const q = MD.withTimeline(MD.capture(s2, m, Object.assign({}, s2.lastWeekInfo))); if (q.events.some(e => e.type===EV.GOAL && e.confirmAt)){ pres.unshift(q); k++; } } catch(e){} } } } }
console.log('1. where the replays go');
{ let goals = 0, replays = 0, bad = [], held = 0, real = [], dis = 0;
  for (const p of pres){ const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS), ev = p.events, R = map.replays || [];
    const gs = ev.filter(e => e.type===EV.GOAL && !e.so); goals += gs.length; replays += R.length; dis += ev.filter(e => e.type===EV.NO_GOAL).length;
    for (const r of R){ const g = ev.find(e => e.id===r.goalId); if (!g){ bad.push('no goal'); continue; } real.push(r.real);
      const seg = map.segs.find(x => !x.ff && r.at >= x.a && r.at < x.b), next = ev.find(e => e.provenance==='official' && e.matchSecond > (g.confirmAt || g.matchSecond) + 0.05 && e.type!==EV.CARD && e.type!==EV.SUBSTITUTION);
      if (g.confirmAt) held++;
      if (!(r.a < g.matchSecond && r.b > g.matchSecond && r.b <= r.at && r.at >= (g.confirmAt || g.matchSecond) + 3.5 && seg && (!next || r.at < next.matchSecond) && g.matchSecond - r.a <= 4.21)) bad.push([g.minute, r]); }
    if (R.some(r => ev.find(e => e.id===r.goalId).type!==EV.GOAL)) bad.push('not a goal'); }
  ok(replays > 0.9*goals && held >= 2 && !bad.length, `a replay for ${replays} of ${goals} goals (none for the ${dis} goals disallowed or a shoot-out's kicks): each after the goal (after the referee's decision for the ${held} confirmed after a consultation), inside its highlight, before the next official moment, and showing at most the last ${Math.max(...real.map(x => x*0.8 - 0.8)).toFixed(1)} s before the ball goes in, and a moment after${bad.length? ' ' + JSON.stringify(bad.slice(0, 3)) : ''}`);
  ok(real.length && Math.max(...real) <= 6.3, `short: ${(real.reduce((a, b) => a + b, 0)/real.length).toFixed(1)} s each on average at 1x, ${Math.max(...real).toFixed(1)} s at most`); }

console.log('2. the clock, the score and the record');
{ const sample = pres.filter(p => p.events.some(e => e.type===EV.GOAL)).slice(0, 14); let same = 0, frozen = 0, score = 0, ahead = 0, shown = 0, finals = 0, skipped = 0, skipSame = 0, offSame = 0, counted = 0;
  const on = [], off = [];
  for (const p of sample){
    const A = watch(p, { replays: true }), B = watch(p, { replays: false }), C = watch(p, { replays: true, skipAfter: 0.5 });
    let n = 0; const D = watch(p, { replays: () => n++ < 1 });   // turned off after the first goal's
    shown += A.replays.length; frozen += A.frozenBad; score += A.scoreBad; ahead += A.ahead; on.push(A.real); off.push(B.real);
    if (JSON.stringify(A.events)===JSON.stringify(B.events) && JSON.stringify(A.lines)===JSON.stringify(B.lines)) same++;
    if (JSON.stringify(C.events)===JSON.stringify(B.events) && C.replays.every(r => r.real < 0.55)) skipSame++; skipped += C.replays.length;
    if (JSON.stringify(D.events)===JSON.stringify(B.events) && D.replays.length <= 1) offSame++;
    if (A.final===B.final && A.final===C.final && A.ended===1 && B.ended===1) finals++;
    if (A.replays.every(r => r.events===r.events2)) counted++; }
  ok(shown > 10 && !frozen, `the clock stands still through every replay (${shown} replays, ${frozen} frames where it moved)`);
  ok(!score && counted===sample.length, `the score never changes during a replay, and no event (a goal, a card, a line of commentary) is sent while one plays: ${counted} of ${sample.length} matches`);
  ok(!ahead, `a replay shows only what has happened: never a moment after the point it was shown at (${ahead} frames)`);
  ok(same===sample.length && finals===sample.length, `the same events, in the same order at the same seconds, the same commentary and the same final score with replays on and off (${same} of ${sample.length})`);
  ok(skipSame===sample.length && skipped > 10, `skipped at once (${skipped} replays skipped half a second in): the events and the score exactly as with none (${skipSame} of ${sample.length})`);
  ok(offSame===sample.length, `turned off part of the way through a match: no more replays, the record untouched (${offSame} of ${sample.length})`);
  const avg = a => a.reduce((x, y) => x + y, 0)/a.length;
  const rs = sample.map((p, i) => 0); // (the time the replays themselves take, from the time map)
  const extra = sample.map(p => (MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS).replaySeconds || 0));
  ok(on.every((x, i) => Math.abs(x - off[i] - extra[i]) < 1), `viewing time, measured: each match longer by exactly the time its replays take, and no more: ${avg(off).toFixed(1)} s a match without replays, ${avg(on).toFixed(1)} s with them ${(avg(on) - avg(off)).toFixed(1)} s more on average, the most ${Math.max(...on.map((x, i) => x - off[i])).toFixed(1)} s, for ${Math.max(...sample.map(p => p.events.filter(e => e.type===EV.GOAL).length))} goals)`); }

console.log('3. the game and the saved record');
{ const fresh = f => { delete require.cache[require.resolve(f)]; return require(f); };
  const EA = fresh('./engine.js'); globalThis.Engine = EA; const g = EA.newGame({ seed: 4242, managers: ['A'], gameId: 'r3' }); let same = true, n = 0;
  for (let w = 0; w < 2; w++){ const ms = EA.advanceWeek(g); const before = JSON.stringify(g), rec = JSON.stringify(ms);
    for (const m of ms.slice(0, 8)){ if (!m.stats) continue; const p = MD.withTimeline(MD.capture(g, m, g.lastWeekInfo)); watch(p, { replays: true }); n++; }
    if (JSON.stringify(g)!==before || JSON.stringify(ms)!==rec) same = false; }
  globalThis.Engine = E;
  ok(same && n > 10, `${n} matches watched with replays leave the game and their records exactly as they were`); }

console.log('4. the first half');
{ E.CFG.SUBS.on = true; const g = E.newGame({ seed: 1996, managers: ['A'], gameId: 'r4' }); let halves = 0, same = 0;
  for (let w = 0; w < 3 && halves < 6; w++){ const ms = E.advanceWeek(g); for (const m of ms){ if (!m.stats || halves >= 6) continue; let whole; try { whole = MD.withTimeline(MD.capture(g, m, g.lastWeekInfo)); } catch(e){ continue; } if (!(whole.subs && whole.subs.halves)) continue;
    if (!whole.events.some(e => e.type===EV.GOAL && e.matchSecond < MD.PERIODS.regulation.half)) continue; halves++;
    const a = watch(whole, { replays: false }).events.filter(x => +x.split('@')[1] <= MD.PERIODS.regulation.half), b = watch(whole, { replays: true }).events.filter(x => +x.split('@')[1] <= MD.PERIODS.regulation.half);
    if (JSON.stringify(a)===JSON.stringify(b)) same++; } }
  E.CFG.SUBS.on = false;
  ok(halves >= 3 && same===halves, `with the substitution rules on, the first half's events are the same with replays on and off (${same} of ${halves} matches with a first-half goal)`); }

console.log('5. switched off');
{ MD.STYLE.dc = false; const p = pres.find(q => q.events.some(e => e.type===EV.GOAL)); const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS); MD.STYLE.dc = undefined;
  ok(map.replays.length===0, 'with D-c switched off there are no replays'); }

console.log('6. on the match screen (the built game)');
(async () => {
  const fs = require('fs');
  if (!fs.existsSync('soccer-manager-91.html')){ ok(false, '6 the built game is missing: run python3 build.py'); }
  else {
    const H = require('./harness.js').boot({}); await H.start(['Replays']); await H.preseason(); await H.click('[data-a="play"]', 200);
    // (Stage Q, Q-b5c (UI10; John, 17 December 2026): "I'm also happy with relocating the Goal replays switch to the Pre-match screen and
    // retaining it for a second match". Before the match the switch is now on the Pre-match screen, where Watch the match is; it reads
    // On beside the words Goal replays. The Matchday screen keeps its own for a second match. The check is the same check, there.)
    const pre = H.d.querySelector('#md-replays-pm'); ok(H.app().S.screen==='prematch' && !!pre && /^On$/.test(pre.textContent.trim()) && pre.getAttribute('aria-pressed')==='true' && /Goal replays/.test(pre.closest('.pm-kv').textContent), '6 before the match: Goal replays, On, on the Pre-match screen (' + (pre && pre.textContent) + ')');
    await H.click('#md-replays-pm', 60); ok(/^Off$/.test(pre.textContent.trim()) && pre.getAttribute('aria-pressed')==='false' && H.w.Matchday.replays.on===false && H.app().S.screen==='prematch', '6 a tap there turns them off, and plays nothing');
    await H.click('#md-replays-pm', 60); ok(/^On$/.test(pre.textContent.trim()) && H.w.Matchday.replays.on===true, '6 and a second tap turns them back on');
    await H.click('[data-a="pm-watch"]', 250);
    const b = H.d.querySelector('#md-replays'), ov = H.d.querySelector('#md-replay');
    ok(!!b && /Replays: on/.test(b.textContent) && b.getAttribute('aria-pressed')==='true', '6 on the match screen the switch reads Replays: on');
    ok(!!ov && ov.hidden && /REPLAY/.test(ov.textContent) && ov.querySelector('[data-a="md-skip-replay"]') && ov.querySelector('[data-a="md-replays-off"]'), '6 the replay is marked REPLAY, with Skip replay and Replays off on it');
    await H.click('#md-replays', 60); ok(/off/.test(b.textContent) && H.w.localStorage.getItem('sm91.matchday.replays')==='off' && H.w.Matchday.replays.on===false, '6 a tap turns them off, remembered with the browser');
    await H.click('#md-replays', 60); ok(/on/.test(b.textContent) && H.w.Matchday.replays.on===true, '6 a second tap turns them back on');
    ok(!/sm91\.matchday\.replays/.test(JSON.stringify(H.app().S.state||{})), '6 the setting is not part of a saved game');
    ok(H.errors.length===0, '6 no errors on the page (' + H.errors.slice(0, 2).join(' | ') + ')');
  }
  console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
