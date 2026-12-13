#!/usr/bin/env node
'use strict';
// Stage Q, Q-b2: the present state of the highlights, measured before any proposal is acted on (John, 13 December 2026:
// "Please prepare the Q-b2 proposal for my approval. No Q-b2 implementation is authorised yet."). It reads the game and changes
// nothing: for a sample of matches it takes the programme the viewer would show (playback.js, the time map) and says
//
//   the programme     how many highlights a match has, how much match time they show, how long the match takes to watch, at
//                     what pace the football inside a highlight is played (match seconds a real second), the replays
//   what is shown     each highlight by its main reason (a goal, a penalty, a red card, a goal disallowed, a consultation, a
//                     shot, a free kick, a booking, an offside, a tackle or interception with no shot, a long throw with no
//                     shot, a whistle, ...), with the real seconds it takes
//   bookings          each yellow card's highlight: where the foul was, whether a shot, a free kick at goal or a penalty came
//                     of it, and the real seconds it takes
//   passages          for each highlight with a goal attempt: how the attempt came about (open play, a cross, a corner, a free
//                     kick, a throw-in, a rebound), how many attempts it holds, how long it runs before the first and after
//                     the last, and how it ends
//   left out          the goal attempts a match had that no highlight shows, by kind
//   corners (Q2)      how each corner of the match came about: what the last contact before the ball went behind was, whether
//                     a player made it, how far the ball then travelled to go out, and where it crossed the line
//
//   node tools/qb2-baseline.js [--seed 4242] [--matches 40] [--subs on|off] [--json out.json] [--root <a checkout>] [--list]
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..'))); const SEED = +opt('seed', 4242), MATCHES = +opt('matches', 40), SUBS = opt('subs', 'off') === 'on', JSONOUT = opt('json', ''), LIST = args.includes('--list');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT; globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
const L = 105, W = 68; const SHOTS = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_BLOCKED, EV.SHOT_POST]); const isShot = e => SHOTS.has(e.type) || e.type === EV.GOAL;
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length? b[b.length >> 1] : 0; }, sum = a => a.reduce((x, y) => x + y, 0), mean = a => a.length? sum(a)/a.length : 0;
const f1 = x => (+x).toFixed(1), pct = (x, n) => n? (100*x/n).toFixed(0) + '%' : '-';

// the main reason a highlight is shown, by what it holds (the first that applies)
function reasonOf(evs){
  const has = t => evs.some(e => e.type === t), card = c => evs.some(e => e.type === EV.CARD && e.card === c);
  if (has(EV.GOAL)) return 'a goal';
  if (has(EV.PENALTY)) return 'a penalty not scored';
  if (has(EV.NO_GOAL)) return 'a goal disallowed';
  if (card('red') || has(EV.SENT_OFF)) return 'a red card';
  if (EV.CONSULT && has(EV.CONSULT)) return 'the referee asks his linesman';
  if (EV.CONFRONTATION && has(EV.CONFRONTATION)) return 'a confrontation';
  const shots = evs.filter(e => SHOTS.has(e.type));
  if (shots.some(e => e.setPiece === 'fk')) return 'a direct free kick at goal';
  if (shots.some(e => e.type === EV.SHOT_POST)) return 'a shot against the woodwork';
  if (shots.some(e => e.type === EV.SHOT_SAVED)) return 'a shot saved';
  if (shots.some(e => e.type === EV.SHOT_BLOCKED)) return 'a shot blocked';
  if (shots.length) return 'a shot wide or over';
  if (card('yellow')) return 'a booking';
  if (EV.SUBSTITUTION && has(EV.SUBSTITUTION)) return 'a substitution';
  if (EV.INJURY && has(EV.INJURY)) return 'an injury';
  if (EV.OFFSIDE && has(EV.OFFSIDE)) return 'an offside';
  if (EV.APPEAL && has(EV.APPEAL)) return 'a penalty appeal turned down';
  if (EV.OFF_BALL && has(EV.OFF_BALL)) return 'an offence off the ball';
  if (evs.some(e => e.type === EV.THROW_IN && e.long)) return 'a long throw, no shot';
  if (has(EV.KICK_OFF) || has(EV.SECOND_HALF) || has(EV.HALF_TIME) || has(EV.FULL_TIME) || (EV.ET_START && has(EV.ET_START)) || (EV.ET_END && has(EV.ET_END))) return 'a whistle (kick-off, half-time, full time)';
  if (evs.some(e => e.type === EV.INTERCEPTION || e.type === EV.TACKLE)) return 'a tackle or an interception, no shot';
  return 'open play, nothing else';
}
// how a goal attempt came about: the last thing before it in its own passage
function sourceOf(evs, shot, prevShot){
  if (shot.setPiece === 'pen') return 'a penalty'; if (shot.setPiece === 'fk') return 'a direct free kick';
  if (prevShot && shot.matchSecond - prevShot.matchSecond < 6) return 'a rebound or second attempt';
  const before = evs.filter(e => e.matchSecond < shot.matchSecond - 0.01 && e.matchSecond > shot.matchSecond - 14).reverse();
  // (a corner or a long throw is swung in as a cross: the restart behind the cross is what the attempt came from)
  let cross = false;
  for (const e of before){ if (e.type === EV.CORNER) return 'a corner'; if (e.type === EV.THROW_IN) return e.long? 'a long throw' : 'a throw-in'; if (e.type === EV.FREE_KICK || e.type === EV.FOUL) return 'a free kick played in'; if (e.type === EV.CROSS){ if (e.technique === 'throw') return 'a long throw'; cross = true; continue; } if (cross && e.matchSecond < shot.matchSecond - 9) break; if (e.type === EV.TAKE_ON && !cross) return 'a man taken on'; if (isShot(e)) break; }
  return cross? 'a cross from open play' : 'open play, passes';
}
const zoneOf = (e, p) => { if (!e || !e.at) return 'unknown'; const x = e.at.x; const third = x < 1/3 || x > 2/3; const d = Math.min(x, 1 - x)*L; return d < 18? 'within 18 m of a goal line' : third? 'an end third' : 'the middle third'; };

const out = { meta: { seed: SEED, subs: SUBS, matches: 0 }, programme: [], reasons: {}, bookings: [], passages: [], leftOut: {}, sources: {}, shown: {}, all: {}, corners: [] };
E.CFG.SUBS.on = SUBS; const st = E.newGame({ seed: SEED, userClub: 3 });
outer: for (let w = 0; w < 30; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (let i = 0; i < res.length; i += 3){ if (out.meta.matches >= MATCHES) break outer;
    let p; try { p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); } catch (e){ continue; }
    let map; try { map = MD.createPlayback(p, { replays: true }).timeMap(); } catch (e){ continue; } out.meta.matches++;
    const wins = map.segs.filter(g => !g.ff && !g.so), goals = p.events.filter(e => e.type === EV.GOAL && !e.so).length;
    const shownMatch = sum(wins.map(g => g.b - g.a)), shownReal = sum(wins.map(g => (g.b - g.a)/g.rate));
    out.programme.push({ match: p.matchId, goals, highlights: wins.length, shownMatchSeconds: shownMatch, watchSeconds: map.realDuration, highlightWatchSeconds: shownReal, pace: map.highlightRate, replays: (map.replays || []).length, replaySeconds: map.replaySeconds || 0, extra: !!p.official.extra });
    const inAny = e => wins.some(g => e.matchSecond >= g.a && e.matchSecond <= g.b);
    // every goal attempt of the match, shown or not
    for (const e of p.events){ if (!SHOTS.has(e.type) || e.so) continue; const k = e.type === EV.SHOT_POST? 'against the woodwork' : e.type === EV.SHOT_SAVED? 'saved' : e.type === EV.SHOT_BLOCKED? 'blocked' : 'wide or over';
      out.all[k] = (out.all[k] || 0) + 1; if (inAny(e)) out.shown[k] = (out.shown[k] || 0) + 1; else out.leftOut[k] = (out.leftOut[k] || 0) + 1;
      // where it was struck from: metres from the middle of the goal it was aimed at
      if (e.from){ const gx = e.from.x > 0.5? 1 : 0, d = Math.hypot((e.from.x - gx)*L, (e.from.y - 0.5)*W); (out.dist || (out.dist = [])).push({ d, shown: inAny(e), kind: k, fk: e.setPiece === 'fk', pen: e.setPiece === 'pen', head: e.technique === 'header' }); } }
    // corners (Q2): the last leg of the ball before each corner is given
    p.events.forEach((e, i) => { if (e.type !== EV.CORNER || e.so) return; let k = i - 1; while (k >= 0 && !(p.events[k].from && p.events[k].to) && e.matchSecond - p.events[k].matchSecond < 12) k--; const last = k >= 0? p.events[k] : null; if (!last || !last.from || e.matchSecond - last.matchSecond > 12){ out.corners.push({ match: p.matchId, t: e.matchSecond, last: 'unknown' }); return; }
      let b = k - 1; while (b >= 0 && !(p.events[b].from && p.events[b].to)) b--; const before = b >= 0 && last.matchSecond - p.events[b].matchSecond < 8? p.events[b] : null;
      const leg = Math.hypot((last.to.x - last.from.x)*L, (last.to.y - last.from.y)*W), fromLine = Math.min(last.from.x, 1 - last.from.x)*L, atFlag = (last.to.y < 0.03 || last.to.y > 0.97) && (last.to.x < 0.03 || last.to.x > 0.97);
      out.corners.push({ match: p.matchId, t: e.matchSecond, last: last.type + (last.playerId? '' : ', no player'), before: before? before.type : null, leg, fromLine, atFlag, shown: inAny(e) }); });
    for (const g of wins){ const evs = p.events.filter(e => e.matchSecond >= g.a - 0.01 && e.matchSecond <= g.b + 0.01 && !e.so); const reason = reasonOf(evs), real = (g.b - g.a)/g.rate;
      const R = out.reasons[reason] || (out.reasons[reason] = { n: 0, real: 0, match: 0 }); R.n++; R.real += real; R.match += g.b - g.a;
      if (LIST) console.log(p.matchId, g.a.toFixed(0) + '-' + g.b.toFixed(0), real.toFixed(1) + ' s', reason, '|', evs.filter(e => e.type !== EV.PASS).map(e => e.type + (e.card? ':' + e.card : '')).join(' ').slice(0, 200));
      // bookings: every yellow card shown, whatever else its highlight holds
      for (const c of evs.filter(e => e.type === EV.CARD && e.card === 'yellow')){ const after = evs.filter(e => e.matchSecond > c.matchSecond - 8 && e.matchSecond < c.matchSecond + 30);
        const own = (c.matchSecond - 7 >= g.a - 0.6 && c.matchSecond + 4 <= g.b + 0.6 && (g.b - g.a) <= 12.5);   // a highlight that is the card's own eleven seconds and no more
        out.bookings.push({ match: p.matchId, t: c.matchSecond, zone: zoneOf(c, p), own, real: own? real : null, cameOf: after.some(e => e.type === EV.PENALTY)? 'a penalty' : after.some(e => e.type === EV.FREE_KICK)? 'a direct free kick at goal' : after.some(e => isShot(e) && e.matchSecond > c.matchSecond)? 'a goal attempt' : 'nothing', reason }); }
      // passages: a highlight with a goal attempt
      const shots = evs.filter(isShot);
      if (shots.length){ const first = shots[0], last = shots[shots.length - 1]; let prev = null; const srcs = [];
        for (const sh of shots){ const src = sourceOf(evs, sh, prev); srcs.push(src); out.sources[src] = (out.sources[src] || 0) + 1; prev = sh; }
        const tail = evs.filter(e => e.matchSecond > last.matchSecond + 0.01 && e.type !== EV.PASS); const ending = last.type === EV.GOAL? 'a goal' : tail.some(e => e.type === EV.CORNER)? 'a corner given' : tail.some(e => e.type === EV.GOAL_KICK)? 'a goal kick' : last.type === EV.SHOT_SAVED && (last.save === 'catch' || last.save === 'smother')? 'the keeper holds it' : tail.some(e => e.type === EV.CLEARANCE)? 'cleared' : 'play goes on';
        out.passages.push({ match: p.matchId, reason, attempts: shots.length, sources: srcs, leadIn: (first.matchSecond - (first.duration || 0)) - g.a, tail: g.b - last.matchSecond, leadInReal: ((first.matchSecond - (first.duration || 0)) - g.a)/g.rate, tailReal: (g.b - last.matchSecond)/g.rate, ending, restarts: evs.filter(e => e.type === EV.CORNER || e.type === EV.THROW_IN || e.type === EV.FREE_KICK || e.type === EV.FOUL).length }); } } } }

// ---- the report
const P = out.programme, n = P.length; const col = k => P.map(x => x[k]);
console.log(`Q-b2 baseline: seed ${SEED}, substitution rules ${SUBS? 'on' : 'off'}, ${n} matches (${f1(mean(col('goals')))} goals a match)`);
console.log(`\n== The programme`);
console.log(`  highlights a match: mean ${f1(mean(col('highlights')))}, median ${med(col('highlights'))}, from ${Math.min(...col('highlights'))} to ${Math.max(...col('highlights'))}`);
console.log(`  match time shown: mean ${f1(mean(col('shownMatchSeconds')))} s (median ${f1(med(col('shownMatchSeconds')))}, from ${f1(Math.min(...col('shownMatchSeconds')))} to ${f1(Math.max(...col('shownMatchSeconds')))})`);
console.log(`  time to watch a match at normal speed, without replays: mean ${f1(mean(col('watchSeconds')))} s (median ${f1(med(col('watchSeconds')))}, from ${f1(Math.min(...col('watchSeconds')))} to ${f1(Math.max(...col('watchSeconds')))}); of it in highlights ${f1(mean(col('highlightWatchSeconds')))} s`);
console.log(`  goal replays: ${f1(mean(col('replays')))} a match, ${f1(mean(col('replaySeconds')))} s a match (${f1(sum(col('replaySeconds'))/Math.max(1, sum(col('replays'))))} s each); with them a match takes ${f1(mean(P.map(x => x.watchSeconds + x.replaySeconds)))} s on average, ${f1(Math.max(...P.map(x => x.watchSeconds + x.replaySeconds)))} s at most`);
console.log(`  the pace of the football in a highlight (match seconds a real second; 1.0 would be life speed): mean ${mean(col('pace')).toFixed(2)}, median ${med(col('pace')).toFixed(2)}, from ${Math.min(...col('pace')).toFixed(2)} to ${Math.max(...col('pace')).toFixed(2)}; matches at 1.7: ${pct(P.filter(x => x.pace <= 1.701).length, n)}, over 2.0: ${pct(P.filter(x => x.pace > 2).length, n)}, over 2.5: ${pct(P.filter(x => x.pace > 2.5).length, n)}`);
console.log(`  by goals in the match:`); for (const [lab, lo, hi] of [['0 or 1', 0, 1], ['2 or 3', 2, 3], ['4 or 5', 4, 5], ['6 or more', 6, 99]]){ const q = P.filter(x => x.goals >= lo && x.goals <= hi); if (q.length) console.log(`    ${lab.padEnd(10)} ${String(q.length).padStart(3)} matches: ${f1(mean(q.map(x => x.highlights)))} highlights, ${f1(mean(q.map(x => x.watchSeconds)))} s to watch (+ ${f1(mean(q.map(x => x.replaySeconds)))} s of replays), pace ${mean(q.map(x => x.pace)).toFixed(2)}`); }
console.log(`\n== What is shown: each highlight by its main reason (a match)`);
const RT = Object.entries(out.reasons).sort((a, b) => b[1].real - a[1].real), allReal = sum(RT.map(([, r]) => r.real));
for (const [k, r] of RT) console.log(`  ${k.padEnd(44)} ${f1(r.n/n).padStart(5)} a match   ${f1(r.real/r.n).padStart(5)} s each to watch   ${f1(r.real/n).padStart(5)} s a match (${pct(r.real, allReal)} of the highlights' time)`);
const NOSHOT = ['a booking', 'an offside', 'a tackle or an interception, no shot', 'a long throw, no shot', 'a whistle (kick-off, half-time, full time)', 'open play, nothing else', 'an injury', 'a substitution', 'a penalty appeal turned down', 'an offence off the ball'];
const ns = RT.filter(([k]) => NOSHOT.includes(k)); console.log(`  highlights with no goal attempt and no major decision: ${f1(sum(ns.map(([, r]) => r.n))/n)} a match, ${f1(sum(ns.map(([, r]) => r.real))/n)} s a match (${pct(sum(ns.map(([, r]) => r.real)), allReal)} of the highlights' time)`);
console.log(`\n== Bookings (yellow cards shown): ${f1(out.bookings.length/n)} a match`);
{ const B = out.bookings; const by = (f) => { const t = {}; for (const b of B){ const k = f(b); t[k] = (t[k] || 0) + 1; } return Object.entries(t).sort((a, b) => b[1] - a[1]).map(([k, c]) => `${k} ${pct(c, B.length)}`).join(', '); };
  console.log(`  where the foul was: ${by(b => b.zone)}`); console.log(`  what came of it: ${by(b => b.cameOf)}`);
  const own = B.filter(b => b.own); console.log(`  a highlight of their own (the card's eleven seconds and nothing else): ${pct(own.length, B.length)} of them, ${f1(mean(own.map(b => b.real)))} s each to watch, ${f1(sum(own.map(b => b.real))/n)} s a match`);
  const routine = B.filter(b => b.cameOf === 'nothing'); console.log(`  routine (nothing came of it): ${f1(routine.length/n)} a match; of those in the middle third ${pct(routine.filter(b => b.zone === 'the middle third').length, routine.length)}`); }
console.log(`\n== Passages: the ${out.passages.length} highlights with a goal attempt (${f1(out.passages.length/n)} a match)`);
{ const Q = out.passages; console.log(`  attempts in one highlight: one ${pct(Q.filter(q => q.attempts === 1).length, Q.length)}, two ${pct(Q.filter(q => q.attempts === 2).length, Q.length)}, three or more ${pct(Q.filter(q => q.attempts >= 3).length, Q.length)}`);
  const S = Object.entries(out.sources).sort((a, b) => b[1] - a[1]), ts = sum(S.map(x => x[1])); console.log(`  how each attempt shown came about: ${S.map(([k, c]) => `${k} ${pct(c, ts)}`).join(', ')}`);
  console.log(`  before the first attempt: ${f1(mean(Q.map(q => q.leadIn)))} match seconds (${f1(mean(Q.map(q => q.leadInReal)))} s to watch; a goal's highlight ${f1(mean(Q.filter(q => q.reason === 'a goal').map(q => q.leadInReal)))} s, the others ${f1(mean(Q.filter(q => q.reason !== 'a goal').map(q => q.leadInReal)))} s)`);
  console.log(`  after the last attempt: ${f1(mean(Q.map(q => q.tail)))} match seconds (${f1(mean(Q.map(q => q.tailReal)))} s to watch; a goal's ${f1(mean(Q.filter(q => q.reason === 'a goal').map(q => q.tailReal)))} s, the others ${f1(mean(Q.filter(q => q.reason !== 'a goal').map(q => q.tailReal)))} s)`);
  const en = {}; for (const q of Q) en[q.ending] = (en[q.ending] || 0) + 1; console.log(`  how the highlight ends: ${Object.entries(en).sort((a, b) => b[1] - a[1]).map(([k, c]) => `${k} ${pct(c, Q.length)}`).join(', ')}`);
  console.log(`  highlights with a restart in them (a corner, a throw-in, a free kick or a foul): ${pct(Q.filter(q => q.restarts > 0).length, Q.length)}`); }
console.log(`\n== Goal attempts that are not goals: ${f1(sum(Object.values(out.all))/n)} a match, shown ${f1(sum(Object.values(out.shown))/n)} (${pct(sum(Object.values(out.shown)), sum(Object.values(out.all)))})`);
for (const k of Object.keys(out.all)) console.log(`  ${k.padEnd(22)} ${f1(out.all[k]/n).padStart(5)} a match, shown ${pct(out.shown[k] || 0, out.all[k])}`);
{ const D = (out.dist || []).filter(x => !x.pen); const bands = [['inside 11 m (about the penalty spot)', 0, 11], ['11 to 18 m (the rest of the area\'s depth)', 11, 18], ['18 to 25 m', 18, 25], ['25 m or more', 25, 999]];
  console.log(`  by where it was struck from (the middle of the goal; penalties left out):`);
  for (const [lab, lo, hi] of bands){ const q = D.filter(x => x.d >= lo && x.d < hi); console.log(`    ${lab.padEnd(44)} ${f1(q.length/n).padStart(5)} a match, shown ${pct(q.filter(x => x.shown).length, q.length)}`); }
  const sh = D.filter(x => x.shown), no = D.filter(x => !x.shown); console.log(`    the attempts shown were struck from ${f1(mean(sh.map(x => x.d)))} m on average, those left out from ${f1(mean(no.map(x => x.d)))} m; left out though struck from inside 11 m: ${f1(no.filter(x => x.d < 11).length/n)} a match; shown though from 25 m or more and neither saved nor off the woodwork: ${f1(sh.filter(x => x.d >= 25 && (x.kind === 'wide or over' || x.kind === 'blocked')).length/n)} a match`); }
{ const C = out.corners, K = C.filter(c => c.leg !== undefined); console.log(`\n== Corners (Q2): ${f1(C.length/n)} a match, ${pct(C.filter(c => c.shown).length, C.length)} of them in a highlight`);
  const by = f => { const t = {}; for (const c of K){ const k = f(c); t[k] = (t[k] || 0) + 1; } return Object.entries(t).sort((a, b) => b[1] - a[1]).map(([k, c]) => `${k} ${pct(c, K.length)}`).join(', '); };
  console.log(`  the last leg of the ball before the corner: ${by(c => c.last)}`); console.log(`  what came before that: ${by(c => c.before || 'nothing in the eight seconds before')}`);
  console.log(`  that last leg starts ${f1(mean(K.map(c => c.fromLine)))} m from the goal line on average (median ${f1(med(K.map(c => c.fromLine)))}); from 20 m or more ${pct(K.filter(c => c.fromLine >= 20).length, K.length)}, from 40 m or more ${pct(K.filter(c => c.fromLine >= 40).length, K.length)} (${f1(K.filter(c => c.fromLine >= 40).length/n)} a match); its length ${f1(mean(K.map(c => c.leg)))} m on average, 30 m or more ${pct(K.filter(c => c.leg >= 30).length, K.length)}`);
  console.log(`  the ball goes out at the corner flag itself (within 3% of both lines): ${pct(K.filter(c => c.atFlag).length, K.length)}`); }
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(out));
