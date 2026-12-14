'use strict';
// Stage Q, Q-b4 (V19): how a man taken off leaves, measured.
//
//   node tools/qb4-leaving.js [--seed N] [--weeks N] [--no-qb4]
//
// Over matches with the substitution rules on: for every change made in play, how far the man going off has to go to the
// bench, how long he is seen for, how fast he goes, and where he is when play goes on. With --no-qb4 the same for the Q-b3
// build, in which he is not drawn from the moment of the change. Nothing is written; the figures are printed.
const path = require('path'), ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT; const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0? d : Number(process.argv[i + 1]); };
if (process.argv.includes('--no-qb4')) MD.STYLE.qb4 = false;
const SEED = arg('--seed', 7171), WEEKS = arg('--weeks', 6);
E.CFG.SUBS.on = true; const st = E.newGame({ seed: SEED, userClub: 3 }); const rows = [];
for (let w = 0; w < WEEKS; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (const m of res){ let p; try { p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); } catch (e){ continue; }
    const subs = p.events.filter(e => e.type===EV.SUBSTITUTION && e.why!=='half-time'); if (!subs.length) continue; const scene = MD.createScene(p);
    for (const e of subs){ const at = t => { const s = scene.getSceneAt(t); return s.players.find(x => x.id===e.playerId); };
      // (play goes on when the stoppage the change is made in ends: that is later than the change's own twelve seconds)
      const own = e.until!==undefined? e.until : e.matchSecond + 12, stop = p.events.find(x => x.type===EV.STOPPAGE && x.until!==undefined && x.matchSecond <= e.matchSecond && x.until >= e.matchSecond), until = Math.max(own, stop? stop.until : own);
      // (the end of the half he goes off in, by its whistle or the next kick-off, or the end of the match's own timeline: nothing after it is counted.
      // With the rules on, a stoppage that begins in the last seconds of a half runs past its end and the timeline has no whistle for it: Q29)
      const brk = Math.min(scene.duration, ...p.events.filter(x => (x.type===EV.HALF_TIME || x.type===EV.FULL_TIME || x.type===EV.ET_HALF || x.type===EV.ET_END || x.type===EV.SECOND_HALF || x.type===EV.ET_START) && x.matchSecond >= e.matchSecond).map(x => x.matchSecond));
      const a = at(e.matchSecond); let seenTo = null, top = 0, onPitchAtRestart = null, inside = null, gone = null;
      for (let t = e.matchSecond; t <= e.matchSecond + 40 && (brk===undefined || t <= brk); t += 0.25){ const q = at(t); if (!q) break; const drawn = !q.sentOff || !!q.offShown; if (drawn){ seenTo = t; if (t >= e.matchSecond + 1.5) top = Math.max(top, q.speedMs||0); }   // (his speed from a second and a half after the change: before that he may still be slowing from what he was doing)
        const onPitch = q.y > 0 && q.y < 1 && q.x > 0 && q.x < 1; if (t >= until && onPitchAtRestart===null && (brk===undefined || until < brk)) onPitchAtRestart = drawn && onPitch; if (drawn && onPitch) inside = t; if (!drawn && gone===null){ gone = { t, onPitch }; } }
      const end = scene.getSceneAt(e.matchSecond + 40).players.find(x => x.id===e.playerId), dist = Math.hypot((end.x - a.x)*105, (end.y - a.y)*68);
      rows.push({ cut: until >= brk, id: p.matchId || (p.match && p.match.id) || '', at: e.matchSecond, from: [a.x*105, a.y*68], to: [end.x*105, end.y*68], why: e.why, dist, seen: seenTo===null? 0 : seenTo - e.matchSecond, top, stoppage: until - e.matchSecond, onPitchAtRestart: !!onPitchAtRestart, vanishedOnPitch: !!(gone && gone.onPitch), lastOnPitch: inside===null? 0 : inside - e.matchSecond }); } } }
const mid = a => { const s = a.slice().sort((x, y) => x - y); return s.length? s[Math.floor(s.length/2)] : 0; }, max = a => a.reduce((m, x) => Math.max(m, x), 0), f = x => x.toFixed(1);
console.log(`Stage Q, Q-b4: the man going off (${MD.stageQb4On()? 'Q-b4 on' : 'Q-b4 off: the Q-b3 build'}; seed ${SEED}, ${WEEKS} weeks, rules on)`);
console.log(`changes made in play: ${rows.length} (${rows.filter(r => r.why==='injury').length} for an injury)`);
console.log(`how far he has to go to the bench: middle ${f(mid(rows.map(r => r.dist)))} m, the most ${f(max(rows.map(r => r.dist)))} m`);
if (process.argv.includes('--list')) for (const r of rows.filter(r => r.onPitchAtRestart || r.seen > 30)) console.log(`  ${r.id} at ${r.at} (${r.why}) from (${f(r.from[0])}, ${f(r.from[1])}) to (${f(r.to[0])}, ${f(r.to[1])}): ${f(r.dist)} m, play goes on after ${f(r.stoppage)} s, seen ${f(r.seen)} s, on the pitch until ${f(r.lastOnPitch)} s, top ${f(r.top)} m/s`);
console.log(`the time from the change until play goes on: middle ${f(mid(rows.map(r => r.stoppage)))} s`);
console.log(`how long he is seen for after the change: middle ${f(mid(rows.map(r => r.seen)))} s, the most ${f(max(rows.map(r => r.seen)))} s; not seen at all: ${rows.filter(r => r.seen < 0.3).length}`);
console.log(`his greatest speed as he leaves: middle ${f(mid(rows.map(r => r.top)))} m/s, the most ${f(max(rows.map(r => r.top)))} m/s; over a jog (3.6): ${rows.filter(r => r.top > 3.75).length}; hurt men over 2.6: ${rows.filter(r => r.why==='injury' && r.top > 2.6).length}`);
console.log(`no longer drawn while still on the pitch: ${rows.filter(r => r.vanishedOnPitch).length} of ${rows.length}`);
console.log(`changes made so late that the half ends before play could go on: ${rows.filter(r => r.cut).length} of ${rows.length} (he is seen until the half ends)`);
console.log(`still on the pitch, and drawn, when play goes on: ${rows.filter(r => r.onPitchAtRestart).length} of ${rows.length}; the latest any is still on the pitch: ${f(max(rows.map(r => r.lastOnPitch)))} s after the change`);
