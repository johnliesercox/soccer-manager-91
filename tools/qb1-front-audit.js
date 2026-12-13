#!/usr/bin/env node
// Stage Q, Q-b1, second iteration (12 December 2026). The gestures made to the camera, on a man who is moving.
//
// Three gestures are drawn facing the camera whichever way the man was facing (iso-actors.js, since 14 November 2026): a man
// shown a card, a man in dismay, and a celebration with the arms aloft or in the group hug. Until the second iteration the
// rule was applied to the man whatever he was doing, so one who was walking or running (the beaten side walking back after a
// goal, team-mates running to the huddle, a man who has missed running back) was drawn walking or running facing the camera,
// whichever way he went. The agreed wrong-facing measure (tools/qb1-audit.js) did not see it: it counts open play only, and
// it took the heading from before the rule was applied (its --as-drawn option now does). This tool counts it over the whole
// of every highlight, open play or not, exactly as the viewer draws it:
//
//   a picture counts when the man is in one of the three gestures, is moving at 0.5 m/s or more, and is drawn two headings
//   (90 degrees) or more off the way he goes. Spells are runs of such pictures of 0.3 s or more.
//
//   node tools/qb1-front-audit.js [--seed 4242] [--matches 12] [--subs on|off] [--qb1 on|off] [--root <a checkout>] [--json out.json]
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..'))); const SEED = +opt('seed', 4242), MATCHES = +opt('matches', 12), JSONOUT = opt('json', ''), SUBS = opt('subs', 'off') === 'on';
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
for (const f of ['sprites.js', 'renderers/iso-projection.js', 'iso-sprites.js', 'iso-moves.js', 'iso-assets.js', 'renderers/iso-pitch.js', 'renderers/iso-stadium.js', 'renderers/iso-actors.js']) if (fs.existsSync(path.join(ROOT, 'src/matchday', f))) require(path.join(ROOT, 'src/matchday', f));
const MD = globalThis.Matchday, ACT = MD.iso.actors, GAIT = ACT.GAIT, PR = MD.iso.projection; const L = 105, W = 68, DT = 1/15, WARM = 3;
if (opt('qb1')) MD.STYLE.qb1 = opt('qb1') === 'on';
const LIB = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/matchday/isometric/D/blender-24.json'), 'utf8')); MD.isoAssets.library = () => LIB;
globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
const AFTER = !(ACT.frontInHeading && MD.STYLE.qb1 !== false);   // (a build that turns the gesture to the camera after heading(): done here as its viewer does)
const steps = (d1, d2) => { const i = PR.DIRS.indexOf(d1), j = PR.DIRS.indexOf(d2); const k = Math.abs(i - j) % 8; return Math.min(k, 8 - k); };
const front = (act, dv) => act === 'booked' || act === 'dismay' || (act === 'celebrate' && (dv === 0 || dv === 3));
E.CFG.SUBS.on = SUBS; const st = E.newGame({ seed: SEED, userClub: 3 }); let done = 0;
const tot = { pictures: 0, wrong: 0, byKind: {}, spells: [], seconds: 0, ex: [] };
const close = (a, match) => { if (!a.sp) return; const d = a.sp.n*DT; tot.spells.push(d); if (d >= 1.5 && tot.ex.length < 12) tot.ex.push({ match, t: +a.sp.t.toFixed(2), seconds: +d.toFixed(2), what: a.sp.k }); a.sp = null; };
outer: for (let w = 0; w < 40; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (let i = 0; i < res.length; i += 5){ let p; try { p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); } catch (e){ continue; }
    const scene = MD.createScene(p); let segs = []; try { segs = MD.createPlayback(p).timeMap().segs.filter(g => !g.ff); } catch (e){ segs = []; }
    for (const g of segs){ const A = {};
      for (let t = Math.max(0, g.a - WARM); t <= g.b; t += DT){ const s = scene.getSceneAt(t); const c = s.players.find(q => q.hasBall); const ctx = { ball: s.ball, poss: c? c.teamId : null }; const counted = t >= g.a; if (counted) tot.seconds += DT;
        for (const pl of s.players){ if (pl.sentOff) continue; let a = A[pl.id]; if (!a) a = A[pl.id] = { dir: 'S', dist: 0, lx: pl.x, ly: pl.y };
          const moved = Math.hypot((pl.x - a.lx)*L, (pl.y - a.ly)*W); const cut = moved >= 12 || s.lastCut === t; if (!cut){ a.dist += moved; GAIT.advance(a, moved, pl.movement, pl.speedMs); } a.lx = pl.x; a.ly = pl.y;
          if (ACT.heading) ACT.heading(pl, a, t, ctx, cut); else if (pl.facingAngle !== undefined && (pl.speedMs > 0.2 || (pl.action && pl.action !== 'none'))) a.dir = PR.dir8(pl.facingAngle, a.dir, ACT.HYST || 0.2);
          const act = pl.action || 'none', dv = (pl.actionDetail && pl.actionDetail.variant) || 0, fr = front(act, dv);
          if (fr && AFTER){ a.dir = 'S'; if (MD.STYLE.qb1 !== false) a.ang = MD.isoSprites.HEADING.S; }
          if (!(fr && counted && !cut && pl.speedMs >= 0.5)){ close(a, p.matchId); continue; }
          tot.pictures++; const go = PR.dir8(Math.atan2(pl.vy*W, pl.vx*L), null, 0);
          if (steps(a.dir, go) < 2){ close(a, p.matchId); continue; }
          tot.wrong++; const k = (act === 'booked'? 'shown a card' : act === 'dismay'? 'in dismay' : 'celebrating') + (pl.speedMs >= 0.7? ', drawn walking or running' : ', in the gesture') + (s.setPiece === 'celebration'? ' (after a goal)' : s.setPiece? ' (a stoppage)' : ' (in play)');
          tot.byKind[k] = (tot.byKind[k] || 0) + 1; if (!a.sp) a.sp = { n: 0, t, k }; a.sp.n++; } }
      for (const id in A) close(A[id], p.matchId); }
    if (++done >= MATCHES) break outer; } }
const sp = tot.spells.filter(x => x >= 0.3).sort((a, b) => a - b);
const out = { meta: { root: ROOT, seed: SEED, subs: SUBS, qb1: MD.STYLE.qb1 !== false, matches: done, ruleInHeading: !AFTER, highlightSecondsPerMatch: tot.seconds/done },
  movingInAGesturePlayerSecondsPerMatch: tot.pictures*DT/done, wrongPlayerSecondsPerMatch: tot.wrong*DT/done, spellsPerMatch: sp.length/done, spellsOver05PerMatch: sp.filter(x => x > 0.5).length/done,
  median: sp.length? sp[sp.length >> 1] : 0, longest: sp.length? sp[sp.length - 1] : 0, byKindPlayerSecondsPerMatch: Object.fromEntries(Object.entries(tot.byKind).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, n*DT/done])), examples: tot.ex };
console.log(`Gestures made to the camera on a moving man, as drawn: seed ${SEED}, ${done} matches, rules ${SUBS? 'on' : 'off'}, Q-b1 ${MD.STYLE.qb1 !== false? 'on' : 'off'}${AFTER? '' : ' (the rule inside heading())'}; highlights ${(tot.seconds/done).toFixed(0)} s a match`);
console.log(`  moving in a gesture: ${out.movingInAGesturePlayerSecondsPerMatch.toFixed(1)} player-seconds a match; of them drawn 90 degrees or more off the way he goes: ${out.wrongPlayerSecondsPerMatch.toFixed(1)}`);
console.log(`  spells of 0.3 s or more: ${out.spellsPerMatch.toFixed(1)} a match (median ${out.median.toFixed(2)} s, longest ${out.longest.toFixed(2)} s; over 0.5 s ${out.spellsOver05PerMatch.toFixed(1)} a match)`);
for (const [k, v] of Object.entries(out.byKindPlayerSecondsPerMatch)) console.log(`    ${k}: ${v.toFixed(1)} player-seconds a match`);
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(out, null, 1));
