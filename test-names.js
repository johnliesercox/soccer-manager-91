'use strict';
// The name of the man on the ball (Milestone 4, Stage A2). John's conditions, 30 November 2026: on by default with a
// Names on and off setting; manual identification (a tap) stays; the label must not obstruct the football, flicker
// excessively or leave the edge of the screen; the goalscorer is identified.
//
//   1  the scene says who may be named: the man with the ball at his feet, nobody while it flies or lies loose, and the
//      scorer for five seconds from his goal
//   2  the picture names him: over a stretch of ordinary play the label is on the man the scene names, at phone size
//   3  it never leaves the picture, and never lies over the ball
//   4  it does not flicker: a name once shown stays at least a third of a second, a pass in flight does not blink it off
//      and on again, and it changes about as often as the ball changes feet and no more
//   5  the scorer is named from the moment of his goal
//   6  Names off draws none; a fast-forward draws none; a tapped player's own tag is not doubled
//   7  the setting: on by default, the button turns it off and on, and it is remembered
//   node test-names.js   (after python3 build.py)
const E = require('./engine.js'); globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback','sprites','renderers/canvas2d','renderers/pixelart','renderers/wireframe','renderers/iso-projection','iso-sprites','iso-assets','renderers/iso-pitch','renderers/iso-stadium','renderers/iso-camera','renderers/iso-actors','renderers/isometric']) require('./src/matchday/'+f+'.js');
const MD = globalThis.Matchday, EV = MD.EVENT; const def = MD.renderers.isometric;
const { createCanvas } = require('@napi-rs/canvas'); MD.sprites.setCanvasFactory(createCanvas); MD.isoSprites.setCanvasFactory(createCanvas); MD.isoAssets.setCanvasFactory(createCanvas); MD.isoAssets.setStyle('zz');   // the generated figures: the label does not depend on the art
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };

const st = E.newGame({ seed: 1991, userClub: 3 }); const res = E.advanceWeek(st);
const pres = [0, 3, 7].map(i => MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo))); const scenes = pres.map(p => MD.createScene(p));

// ---- 1. the scene ----
{
  let carrier = 0, flight = 0, wrong = 0, scorer = 0, scorerWrong = 0, n = 0;
  for (const [i, sc] of scenes.entries()){ const p = pres[i]; const goals = p.events.filter(e => e.type===EV.GOAL); const end = p.events[p.events.length - 1].matchSecond;
    for (let t = 1; t < end; t += 0.5){ const s = sc.getSceneAt(t); n++; const g = goals.filter(g => g.matchSecond <= t).pop(); const inGoal = g && g.playerId && t - g.matchSecond < 5;
      if (inGoal){ scorer++; if (!s.named || s.named.kind!=='scorer' || s.named.id!==g.playerId) scorerWrong++; continue; }
      const th = p.events.find(e => e.type===EV.THROW_IN && t >= e.collect - 0.3 && t <= e.release + 0.1);   // (stage C2b: the thrower, ball in hands, is named)
      if (th && t < th.collect) continue;   /* (as he bends for it: either) */
      if (th && s.ball.carried){ carrier++; if (!s.named || s.named.id!==th.playerId) wrong++; continue; }
      // (Stage Q, Q-b2, 13 December 2026, a justified addition for Q2: a corner now opens with a cut to its taker, the ball in his
      // hands as he puts it down in the arc. Like the thrower with the ball in his hands, he is the man named.)
      const ck = p.events.find(e => e.type===EV.CORNER && e.behind && t >= e.matchSecond - 1.3 && t <= e.matchSecond + 0.1);
      if (ck && s.ball.carried){ carrier++; if (!s.named || s.named.id!==ck.playerId) wrong++; continue; }
      if (s.ball.state==='controlled' && s.ball.carrierId && !s.ball.inFlight){ carrier++; if (!s.named || s.named.id!==s.ball.carrierId || s.named.kind!=='carrier') wrong++; }
      else { flight++; if (s.named) wrong++; } } }
  ok(carrier > 1000 && flight > 300, '1 enough moments sampled ('+carrier+' with a man on the ball, '+flight+' with the ball in flight, loose or dead)');
  ok(wrong===0, '1 the scene names the man on the ball and nobody while it flies or lies loose ('+wrong+' wrong)');
  ok(scorer > 0 && scorerWrong===0, '1 the scene names the scorer for five seconds from his goal ('+scorerWrong+' wrong of '+scorer+')');
}

// a stretch of play drawn at thirty pictures a second in real time, at a phone's stage size
function play(sc, p, from, to, opts){
  const w = (opts && opts.w) || 360, h = (opts && opts.h) || 465; const cv = createCanvas(w, h); const ctx = cv.getContext('2d'); const world = def.buildWorld(createCanvas, (opts && opts.P) || 16, p.seed);
  const state = { anim: {}, cx: undefined }; const out = [];
  for (let t = from, k = 0; t < to; t += 1/30, k++){ const s = sc.getSceneAt(t);
    const info = Object.assign({ teams: p.teams, seed: p.seed, world, state, dtReal: 1/30, nowMs: 100000 + (t - from)*1000, cameraMode: (opts && opts.camera) || 'follow', followP: (opts && opts.P) || 16, snap: k===0 }, (opts && opts.info) || {});
    if (opts && opts.select) info.selected = opts.select(s, info.nowMs);
    const f = def.drawFrame(ctx, w, h, s, info); const ball = f.items.find(x => x.kind==='ball');
    const who = s.named? f.items.find(x => x.kind==='player' && x.pl.id===s.named.id) : null;
    out.push({ t, ms: info.nowMs, named: s.named, on: !!(who && who.sy >= 0 && who.sy <= h), name: f.name, ball: ball? { x: ball.sx, y: ball.sy } : null, w, h, P: f.cam.P }); }
  return out;
}
const live = (sc, a, b) => { for (let t = a; t < b; t += 1) if (!sc.getSceneAt(t).live) return false; return true; };
const windows = []; for (const [i, sc] of scenes.entries()) for (const a of [120, 700, 1500, 3200, 4300]) if (live(sc, a, a + 40)) windows.push([i, a, a + 40]);

// ---- 2, 3, 4. ordinary play ----
{
  let frames = 0, shown = 0, onTarget = 0, off = 0, overBall = 0, changes = 0, possChanges = 0, shortest = 1e9, blinks = 0; const runs = [];
  for (const [i, a, b] of windows.slice(0, 9)){
    const fr = play(scenes[i], pres[i], a, b); let run = null, lastNamed = null, lastShownId = null, lastHideMs = -1e9;
    for (const f of fr){ frames++;
      const tid = f.named? f.named.id : null; if (tid && tid!==lastNamed) possChanges++; if (tid) lastNamed = tid;
      if (f.name){ shown++; if (tid===f.name.id) onTarget++;
        if (f.name.x < 0 || f.name.y < 0 || f.name.x + f.name.w > f.w || f.name.y + f.name.h > f.h) off++;
        if (f.ball){ const r = Math.max(3, Math.round(f.P*0.3)); if (f.ball.x + r > f.name.x && f.ball.x - r < f.name.x + f.name.w && f.ball.y + r > f.name.y && f.ball.y - r < f.name.y + f.name.h) overBall++; }
        if (!run || run.id!==f.name.id){ if (run) runs.push(run); if (!run && lastShownId===f.name.id && f.ms - lastHideMs < 400) blinks++; run = { id: f.name.id, from: f.ms, to: f.ms }; changes++; } else run.to = f.ms;
        lastShownId = f.name.id; }
      else if (run){ runs.push(run); lastHideMs = f.ms; run = null; } }
    if (run) runs.push(Object.assign(run, { cut: true })); }   // (a name still showing as the sample ends is cut short by the sample, not the game)
  for (const r of runs.slice(0, -1)) if (!r.cut) shortest = Math.min(shortest, r.to - r.from);
  console.log(`names: ${frames} pictures, a name on ${shown} (${(100*shown/frames).toFixed(0)}%), on the man the scene names in ${(100*onTarget/Math.max(1, shown)).toFixed(0)}% of them; ${changes} names shown for ${possChanges} changes of the man on the ball; shortest showing ${shortest.toFixed(0)} ms; off the picture ${off}, over the ball ${overBall}, blinked ${blinks}`);
  ok(frames > 8000, '2 enough pictures drawn ('+frames+')');
  ok(shown/frames > 0.35, '2 a name is on the picture for a good part of ordinary play ('+(100*shown/frames).toFixed(0)+'%)');
  ok(onTarget/Math.max(1, shown) > 0.85, '2 the name shown is the man on the ball (the rest is the third of a second it lingers) ('+(100*onTarget/Math.max(1, shown)).toFixed(0)+'%)');
  ok(off===0, '3 the label never leaves the picture ('+off+' pictures)');
  ok(overBall===0, '3 the label never lies over the ball ('+overBall+' pictures)');
  ok(shortest >= 300, '4 a name once shown stays at least three tenths of a second (shortest '+shortest.toFixed(0)+' ms)');
  ok(blinks===0, '4 a name never blinks off and straight back on ('+blinks+')');
  // (a name that has gone because the ball lay loose for a while and comes back on the same man counts as a change here, so a few more than the changes of feet is right)
  ok(changes <= possChanges*1.2 + 2, '4 the label changes about as often as the ball changes feet and no more ('+changes+' against '+possChanges+')');
}

// ---- 3 again, where it is hardest: the close camera, and the corners of the pitch at phone size ----
{
  let off = 0, over = 0, shown = 0;
  // (the three matches above had corners until stage B2 drew their play again: the corners are now taken from the first three of
  // the week's matches that have any)
  const cp = []; for (const m of res){ if (cp.length >= 3) break; const q = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); if (q.events.some(e => e.type===EV.CORNER)) cp.push(q); }
  for (const [i, sc] of cp.map(q => MD.createScene(q)).entries()){ const p = cp[i]; const corners = p.events.filter(e => e.type===EV.CORNER).slice(0, 3);
    for (const c of corners) for (const P of [24, 12]){ const fr = play(sc, p, c.matchSecond - 2, c.matchSecond + 5, { P });
      for (const f of fr) if (f.name){ shown++; if (f.name.x < 0 || f.name.y < 0 || f.name.x + f.name.w > f.w || f.name.y + f.name.h > f.h) off++; if (f.ball){ const r = Math.max(3, Math.round(f.P*0.3)); if (f.ball.x + r > f.name.x && f.ball.x - r < f.name.x + f.name.w && f.ball.y + r > f.name.y && f.ball.y - r < f.name.y + f.name.h) over++; } } } }
  ok(shown > 100, '3 corners drawn close and wide, with a name on '+shown+' pictures');
  ok(off===0 && over===0, '3 at a corner flag the label stays in the picture and clear of the ball (off '+off+', over the ball '+over+')');
}

// ---- 5. the scorer ----
{
  let goals = 0, named = 0, late = 0;
  for (const [i, sc] of scenes.entries()){ const p = pres[i];
    for (const g of p.events.filter(e => e.type===EV.GOAL && e.playerId).slice(0, 2)){ goals++; const fr = play(sc, p, g.matchSecond - 1, g.matchSecond + 2.4);
      // (Stage Q, Q-b2, 13 December 2026, a justified change: "from the moment of his goal" is counted from the first picture he is
      // in. A man who scores from range is below the bottom of a phone's picture as the ball goes in, the camera being at the goal,
      // and a label cannot be drawn on a man who is not there: it was 0.43 s late on such a goal, which the sample had not held
      // before the Q-b2 timelines. Counted from when his feet are within the picture's height, as the label is drawn, the two
      // tenths of a second stand as they were.)
      const first = fr.find(f => f.t >= g.matchSecond && f.name && f.name.id===g.playerId && f.name.kind==='scorer'), seen = fr.find(f => f.t >= g.matchSecond && f.on); if (first){ named++; if (first.t - Math.max(g.matchSecond, seen? seen.t : g.matchSecond) > 0.2) late++; } } }
  ok(goals > 0, '5 goals to look at ('+goals+')');
  ok(named===goals && late===0, '5 the scorer is named from the moment of his goal ('+named+' of '+goals+', '+late+' late)');
}

// ---- 6. when no name is drawn ----
{
  const [i, a, b] = windows[0]; const sc = scenes[i], p = pres[i];
  const offF = play(sc, p, a, a + 12, { info: { names: false } }); ok(offF.every(f => !f.name), '6 Names off: no label');
  const ff = play(sc, p, a, a + 12, { info: { fastForward: true } }); ok(ff.every(f => !f.name), '6 a fast-forward: no label');
  const on = play(sc, p, a, a + 12); ok(on.some(f => f.name), '6 the same stretch with Names on has labels');
  // the tapped player is the man on the ball: his own tag names him and the label is not drawn as well
  const tapped = play(sc, p, a, a + 12, { select: (s, ms) => s.named? { id: s.named.id, until: ms + 3500 } : null });
  ok(tapped.every(f => !f.name || !f.named || f.name.id!==f.named.id), '6 a tapped player\'s own tag is not doubled by the label');
  // a still picture (paused) names the man at once
  const cv = createCanvas(360, 465); const s = sc.getSceneAt((() => { for (let t = a; t < b; t += 0.1){ const q = sc.getSceneAt(t); if (q.named && q.named.kind==='carrier') return t; } return a; })());
  const f = def.drawFrame(cv.getContext('2d'), 360, 465, s, { teams: p.teams, seed: p.seed, world: def.buildWorld(createCanvas, 16, p.seed), state: { anim: {} }, dtReal: 0, nowMs: 5, cameraMode: 'follow', followP: 16, still: true });
  ok(f.name && s.named && f.name.id===s.named.id, '6 a paused picture names the man on the ball at once');
}

// ---- 7. the setting, in the built game ----
(async () => {
  const fs = require('fs');
  if (!fs.existsSync('soccer-manager-91.html')){ ok(false, '7 the built game is missing: run python3 build.py'); }
  else {
    const H = require('./harness.js').boot({}); await H.start(['Names']); await H.preseason(); await H.kickOff('watch', 250);   // (Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match, then Watch the match on the Pre-match screen, opens the match; before, Play and then Watch on the Matchday screen)
    if (H.has('[data-a="md-watch"]')) await H.click('[data-a="md-watch"]', 200);
    const b = () => H.d.querySelector('#md-names');
    ok(!!b(), '7 the match screen has a Names button');
    if (b()){
      ok(/Names: on/.test(b().textContent) && b().getAttribute('aria-pressed')==='true', '7 Names is on by default ('+b().textContent+')');
      ok(H.w.Matchday.names.on===true, '7 the game reads it as on');
      await H.click('#md-names', 60);
      ok(/Names: off/.test(b().textContent) && b().getAttribute('aria-pressed')==='false' && H.w.Matchday.names.on===false, '7 a tap turns it off ('+b().textContent+')');
      ok(H.w.localStorage.getItem('sm91.matchday.names')==='off', '7 and it is remembered with the browser');
      await H.click('#md-names', 60);
      ok(/Names: on/.test(b().textContent) && H.w.Matchday.names.on===true && H.w.localStorage.getItem('sm91.matchday.names')==='on', '7 a second tap turns it back on');
      const row = [...H.d.querySelectorAll('.md-controls2 .b')].map(x => x.textContent.split(':')[0].trim()); // (changed at Stage D, D-c, John's brief of 10 December 2026: goal replays have their switch at the end of the row on a wider screen,
      // so the row reads Camera, View, Sound, Names, Replays; Names is still fourth, and on a phone the row keeps its four, see test-replays.js)
      ok(row.length===5 && row[3]==='Names' && row[4]==='Replays', '7 the row reads Camera, View, Sound, Names, Replays ('+row.join(', ')+')');
    }
    ok(!/sm91\.matchday\.names/.test(JSON.stringify(H.app().S.state||{})), '7 the setting is not part of a saved game');
    ok(H.errors.length===0, '7 no errors on the page ('+H.errors.slice(0, 2).join(' | ')+')');
  }
  console.log(`\n${checks - fails}/${checks} checks passed`); process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
