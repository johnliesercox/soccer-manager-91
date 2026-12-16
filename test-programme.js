'use strict';
// Stage Q, Q-b2 (John, 13 December 2026, 15:32; MATCHDAY-STAGE-Q-B2-BRIEF.md): the pace of the football and what a match's
// highlights are.
//
//   node test-programme.js
//
// "the football should no longer be played faster simply to squeeze more highlights into a predetermined viewing duration. A
// particularly entertaining match with several goals and significant chances should naturally take longer to watch than a quiet
// goalless draw." "Please retain the existing 1x, 2x and 4x playback controls." "I'd also like routine bookings in the middle
// third that lead to nothing meaningful to be omitted as standalone highlights. However, please ensure the manager is still
// clearly informed of the booking through the commentary, appropriate card indicator, match log and player information."
// "Straight red cards and second yellow cards resulting in a dismissal must always be shown." "Please don't introduce a minimum
// number of optional highlights simply to fill a match programme. Equally, don't remove an entertaining passage simply because it
// doesn't result in a goal." "Routine offsides... should remain in the match record and commentary without requiring a standalone
// highlight. All disallowed goals must continue to be shown." "Watched, skipped and unwatched matches must continue to produce
// identical official records."
//
// Over a sample of matches (substitution rules off and on) this suite holds that:
//   A. the pace    1. the football is played at the pace chosen (2.0, 1.7 or 1.5 times real-life speed; 2.0 unless another is
//                     chosen), in every highlight of every match, however much the match shows: never faster to fit
//                  2. the programme is the same at every pace, and a match takes what it shows divided by the pace, plus its
//                     fast-forwards: so a match that shows more takes longer, and a busy match longer than a quiet one
//                  3. "the existing pace" plays the same programme by the rule there was (1.7 to 3.5, to fit a set length)
//                  4. the 1x, 2x and 4x controls work on top of the pace: at 2x a match takes half as long
//   B. shown       5. every goal from where its passage begins to its celebration; every penalty, dismissal, goal disallowed,
//                     consultation, confrontation, offence off the ball, substitution and injury; the whistles
//   C. bookings    6. every booking is shown, or told: told only in the middle third with nothing coming of it; a booking told has
//                     its official event and its commentary line at its second, and a notice in the fast-forward that opens on
//                     the referee as the card comes out and lasts long enough to read; a routine booking shown is the foul and
//                     the card and no more
//   D. quality     7. no chance worth less than the floor is shown, in any match (no minimum to fill a programme), and what a match
//                     shows goes with what it had: some matches show two optional chances or fewer, others six or more
//                  8. no chance that must not be missed is left out (short of a match with more than the most that are shown)
//                  9. an offside with no attempt is shown only when the man was through on goal, a dangerous attack was stopped
//                     or the trap worked; every goal disallowed is shown
//   E. integrity  10. played through, skipped or not watched at all, the official events are the same, each once and in order,
//                     the bookings told among them; the official record is not touched by building the picture or the programme;
//                     and the official events are the same with Q-b2 on and off: every goal, card, dismissal, substitution,
//                     injury, penalty and whistle at the same second by the same man, and every offside, goal disallowed,
//                     consultation and confrontation of the record in the same minute by the same man (the second within its
//                     minute at which the picture stages one of those is the picture's, and always was)
//                 11. with Q-b2 off the programme is the Q-b1 closing build's (tools/qb2-fingerprint.js)
//   F. the closeout of Q-b3 and Q-b4 (14 December 2026): the pace is its only change
//                 12. at 1.7 the game is the Q-b4 checkpoint exactly (d95ee6e): every event, the scene every quarter second, the
//                     programme, every commentary line, the officials, the camera's frame and who is off the pitch
//                 13. at its own pace, 2.0, it is the closing build's reference, which differs from the Q-b4 one in the programme
//                     part alone (the pace and the time a match takes to watch)
//                 14. the game opens at 2.0 on the Development card, also over a pace saved by an earlier build (made when the
//                     game began at 1.7); another pace chosen on the card is played, and is kept for the next visit
const path = require('path'), ROOT = __dirname, cp = require('child_process');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, O = MD.PLAYBACK_DEFAULTS, Q = MD.QB2_PROGRAMME;
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else fails++; console.log((c? 'ok   ' : 'FAIL ') + m); };
const SHOTS = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_BLOCKED, EV.SHOT_POST]);
const mean = a => a.length? a.reduce((x, y) => x + y, 0)/a.length : 0;

function sample(n){ const caps = [];
  for (const [subs, seed, share] of [[false, 5151, 2/3], [true, 5152, 1/3]]){ E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'pg-' + seed }); let k = 0;
    for (let w = 0; w < 30 && k < n*share; w++){ const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of ms){ if (k >= n*share) break; let c; try { c = MD.capture(st, m, st.lastWeekInfo); } catch (e){ continue; } caps.push(c); k++; } } }
  E.CFG.SUBS.on = false; return caps; }
const caps = sample(60);
const before = caps.map(c => JSON.stringify(c.official));
const pres = caps.map(c => MD.withTimeline(JSON.parse(JSON.stringify(c))));
const mapAt = (p, pace) => { const keep = MD.STYLE.qb2Pace; MD.STYLE.qb2Pace = pace; const m = MD.buildTimeMap(p, O); MD.STYLE.qb2Pace = keep; return m; };
const hl = m => m.segs.filter(s => !s.ff && !s.so), shown = m => hl(m).reduce((t, s) => t + s.b - s.a, 0), soReal = m => m.segs.filter(s => s.so).reduce((t, s) => t + (s.b - s.a)/s.rate, 0);
const inHl = (m, t) => m.segs.some(s => !s.ff && t >= s.a - 1e-6 && t <= s.b + 1e-6), covers = (m, a, b) => m.segs.some(s => !s.ff && s.a <= a + 1e-6 && s.b >= b - 1e-6);
console.log(`(${pres.length} matches, substitution rules off and on; ${mean(pres.map(p => p.events.filter(e => e.type===EV.GOAL && !e.so).length)).toFixed(1)} goals a match)`);

// ---------- A. the pace ----------
console.log('A. the pace');
// A change to this check, justified here (the closeout of Q-b3 and Q-b4, 14 December 2026). It held that the game's pace was 1.7,
// which was John's choice of 13 December. On 14 December, having played both, he replaced it: "2.0× is the sweet spot for me...
// Please make 2.0× the default highlight pace in the current build." So the check now holds that the pace is 2.0 unless another
// is chosen. Nothing else in this suite is changed: the checks that name 1.7 below pass that pace themselves and still do, and
// the comparison of a busy match with a quiet one is now made at the game's own pace as well, with the same margins.
{ ok(MD.stageQb2On() && MD.qb2Pace()===2, `Q-b2 is on, and the football is played at 2.0 times real-life speed unless another pace is chosen (${MD.qb2Pace()})`);
  let wrong = 0, n = 0, differ = 0, formula = 0, worst = 0;
  const D = {};
  for (const pace of [2, 1.7, 1.5]){ D[pace] = [];
    for (const p of pres){ const m = mapAt(p, pace), base = mapAt(p, 1.7); n++;
      if (!hl(m).every(s => s.rate===pace) || m.highlightRate!==pace) wrong++;
      if (JSON.stringify(m.segs.map(s => [s.a, s.b, !!s.ff])) !== JSON.stringify(base.segs.map(s => [s.a, s.b, !!s.ff]))) differ++;
      const want = m.segs.reduce((t, s) => t + (s.b - s.a)/s.rate, 0), gaps = m.segs.filter(s => s.ff).reduce((t, s) => t + (s.b - s.a)/s.rate, 0);
      if (Math.abs(m.realDuration - want) > 1e-6 || Math.abs(m.realDuration - soReal(m) - gaps - shown(m)/pace) > 1e-6) formula++;
      worst = Math.max(worst, shown(m)); D[pace].push({ goals: p.events.filter(e => e.type===EV.GOAL && !e.so).length, real: m.realDuration - soReal(m), shown: shown(m) }); } }
  ok(wrong===0, `1. at 2.0, 1.7 and 1.5 every highlight of every match is played at exactly that pace (${n} programmes, ${wrong} with a highlight at another; the most a match shows is ${worst.toFixed(0)} match seconds, and it is not played faster for it)`);
  ok(differ===0 && formula===0, `2. the programme is the same at every pace, and a match takes what it shows divided by the pace, plus its fast-forwards (${differ} programmes differ, ${formula} off the sum)`);
  const q = D[1.7].filter(x => x.goals <= 1), b = D[1.7].filter(x => x.goals >= 4), s2 = D[1.7].slice().sort((x, y) => x.shown - y.shown), lo = s2.slice(0, Math.floor(s2.length/3)), hi = s2.slice(-Math.floor(s2.length/3));
  ok(q.length >= 5 && b.length >= 5 && mean(b.map(x => x.real)) > mean(q.map(x => x.real)) + 30 && mean(hi.map(x => x.real)) > mean(lo.map(x => x.real)) + 40,
    `   a busy match takes longer than a quiet one: ${mean(q.map(x => x.real)).toFixed(0)} s for the ${q.length} with a goal or none, ${mean(b.map(x => x.real)).toFixed(0)} s for the ${b.length} with four or more (at 1.7, before replays); the third that show least ${mean(lo.map(x => x.real)).toFixed(0)} s, the third that show most ${mean(hi.map(x => x.real)).toFixed(0)} s`);
  { const q = D[2].filter(x => x.goals <= 1), b = D[2].filter(x => x.goals >= 4), s2 = D[2].slice().sort((x, y) => x.shown - y.shown), lo = s2.slice(0, Math.floor(s2.length/3)), hi = s2.slice(-Math.floor(s2.length/3));
    ok(q.length >= 5 && b.length >= 5 && mean(b.map(x => x.real)) > mean(q.map(x => x.real)) + 30 && mean(hi.map(x => x.real)) > mean(lo.map(x => x.real)) + 40,
      `   and at the game's own pace, 2.0, by the same margins: ${mean(q.map(x => x.real)).toFixed(0)} s for the ${q.length} with a goal or none, ${mean(b.map(x => x.real)).toFixed(0)} s for the ${b.length} with four or more (before replays); the third that show least ${mean(lo.map(x => x.real)).toFixed(0)} s, the third that show most ${mean(hi.map(x => x.real)).toFixed(0)} s`); }
  let oldBad = 0, oldSame = 0; const rates = [];
  for (const p of pres){ const m = mapAt(p, 'old'), base = mapAt(p, 1.7); rates.push(m.highlightRate); if (!(m.highlightRate >= 1.7 - 1e-9 && m.highlightRate <= O.ceilingRate + 1e-9) || !hl(m).every(s => s.rate===m.highlightRate)) oldBad++;
    if (JSON.stringify(hl(m).map(s => [s.a, s.b])) === JSON.stringify(hl(base).map(s => [s.a, s.b]))) oldSame++; }
  ok(oldBad===0 && oldSame===pres.length && mean(rates) > 1.9, `3. "the existing pace" plays the same highlights by the rule there was: as fast as it takes to fit (${mean(rates).toFixed(2)} on average, from ${Math.min(...rates).toFixed(2)} to ${Math.max(...rates).toFixed(2)})`);
}
// the 1x, 2x and 4x controls, on a match played through with a clock of our own
let rafQ = [], now = 0; globalThis.requestAnimationFrame = cb => { rafQ.push(cb); return rafQ.length; }; globalThis.cancelAnimationFrame = () => { rafQ = []; };
const runFrames = (stepMs, max) => { let n = 0; while (rafQ.length && n++ < max){ const cbs = rafQ; rafQ = []; now += stepMs; for (const cb of cbs) cb(now); } return n; };
function playThrough(p, speed, how){ const seen = [], lines = []; let ended = 0; rafQ = [];
  const pb = MD.createPlayback(p, { replays: false, onEvent: e => seen.push(e), onLine: l => lines.push(l), onEnd: () => ended++ }); pb.setSpeed(speed); const sp = pb.state().speed;
  if (how==='skip'){ pb.play(); runFrames(1000/60, 600); pb.skip(); } else pb.play();
  const frames = runFrames(1000/60, 200000); return { seen, lines, ended, real: frames/60, speed: sp, map: pb.timeMap() }; }
{ const p = pres.find(x => !x.official.extra && x.events.filter(e => e.type===EV.GOAL).length >= 2) || pres[0];
  const a = playThrough(p, 1), b = playThrough(p, 2), c = playThrough(p, 4), d = playThrough(p, 3);
  ok(a.speed===1 && b.speed===2 && c.speed===4 && d.speed===1 && a.ended===1 && b.ended===1 && c.ended===1 && Math.abs(a.real/b.real - 2) < 0.25 && Math.abs(a.real/c.real - 4) < 0.7,
    `4. the 1x, 2x and 4x controls work on top of the pace: the same match takes ${a.real.toFixed(0)} s at 1x, ${b.real.toFixed(0)} s at 2x and ${c.real.toFixed(0)} s at 4x (a speed that is not offered is 1x)`); }

// ---------- B. what must be shown ----------
console.log('B. what is always shown');
{ const R = { goals: 0, goalBad: [], pens: 0, reds: 0, nogoals: 0, consults: 0, confr: 0, offball: 0, subs: 0, inj: 0, bad: [], whistles: 0 };
  for (const p of pres){ const m = mapAt(p, 1.7), end = m.end, note = (t, e) => R.bad.push(`${p.matchId} ${t} ${e.matchSecond}`);
    for (const e of p.events){ if (e.so) continue;
      if (e.type===EV.GOAL){ R.goals++; const seg = m.segs.find(s => !s.ff && e.matchSecond >= s.a && e.matchSecond <= s.b); if (!seg || seg.a > e.matchSecond - 8 + 1e-6 || seg.b < Math.min(end, e.matchSecond + 11) - 1e-6) R.goalBad.push(`${p.matchId} ${e.matchSecond}`); }
      else if (e.type===EV.PENALTY){ R.pens++; if (!inHl(m, e.matchSecond)) note('penalty', e); }
      else if (e.type===EV.CARD && e.card==='red'){ R.reds++; if (!covers(m, e.matchSecond - 7, Math.min(end, e.matchSecond + 4))) note('dismissal', e); }
      else if (e.type===EV.NO_GOAL && e.intoNet){ R.nogoals++; if (!covers(m, e.intoNet - 9, Math.min(end, (e.decideAt || e.whistleAt) + 8))) note('goal disallowed', e); }
      else if (e.type===EV.CONSULT){ R.consults++; if (!covers(m, e.matchSecond, Math.min(end, e.decideAt + 5))) note('consultation', e); }
      else if (e.type===EV.CONFRONTATION){ R.confr++; if (!covers(m, e.matchSecond, Math.min(end, e.until + 4))) note('confrontation', e); }
      else if (e.type===EV.OFF_BALL){ R.offball++; if (!inHl(m, e.matchSecond)) note('off the ball', e); }
      else if (e.type===EV.SUBSTITUTION && e.why!=='half-time'){ R.subs++; if (!covers(m, e.matchSecond - 1, Math.min(end, e.matchSecond + 11))) note('substitution', e); }
      else if (e.type===EV.INJURY){ R.inj++; if (!covers(m, e.matchSecond - 4, Math.min(end, e.matchSecond + 5))) note('injury', e); }
      else if (e.type===EV.HALF_TIME || e.type===EV.FULL_TIME || (e.type===EV.KICK_OFF && e.matchSecond===0) || e.type===EV.SECOND_HALF){ R.whistles++; if (!inHl(m, e.matchSecond)) note('whistle', e); } } }
  ok(R.goals > 100 && R.goalBad.length===0, `5. every goal is shown from eight seconds before it at the least to its celebration, eleven after (${R.goals} goals${R.goalBad.length? ': ' + R.goalBad.slice(0, 3).join('; ') : ''})`);
  ok(R.bad.length===0 && R.reds > 0 && R.subs > 0, `   and every penalty (${R.pens}), dismissal (${R.reds}), goal disallowed (${R.nogoals}), consultation (${R.consults}), confrontation (${R.confr}), offence off the ball (${R.offball}), substitution (${R.subs}), injury (${R.inj}) and whistle (${R.whistles})${R.bad.length? ': ' + R.bad.slice(0, 4).join('; ') : ''}`);
}

// ---------- C. bookings ----------
console.log('C. bookings');
{ const R = { cards: 0, shown: 0, told: 0, lost: [], toldBad: [], noLine: 0, noNotice: 0, shortNotice: 0, ownLong: 0, own: 0 };
  for (const p of pres){ const m = mapAt(p, 1.7), lines = MD.linesOf(p, m), told = m.qb2.told;
    for (const e of p.events.filter(x => x.type===EV.CARD && x.card!=='red')){ R.cards++; const isTold = told.some(t => t.at===e.matchSecond);
      if (inHl(m, e.matchSecond)){ R.shown++; if (isTold) R.lost.push(p.matchId + ' told and shown ' + e.matchSecond);
        const seg = m.segs.find(s => !s.ff && e.matchSecond >= s.a && e.matchSecond <= s.b); if (Math.abs(seg.a - (e.matchSecond - Q.bookBefore)) < 0.01){ R.own++; if (seg.b - seg.a > Q.bookBefore + Q.bookAfter + 0.01 && !p.events.some(x => x.matchSecond > e.matchSecond + Q.bookAfter && x.matchSecond <= seg.b && (SHOTS.has(x.type) || x.type===EV.GOAL || x.type===EV.CARD || x.type===EV.SUBSTITUTION || x.type===EV.INJURY))) R.ownLong++; } continue; }
      if (!isTold){ R.lost.push(p.matchId + ' neither shown nor told ' + e.matchSecond); continue; }
      R.told++;
      const x = e.at? e.at.x : 0.5; if (!(x > 1/3 && x < 2/3)) R.toldBad.push(p.matchId + ' not in the middle third ' + e.matchSecond);
      if (p.events.some(n => n.matchSecond > e.matchSecond && n.matchSecond <= e.matchSecond + 25 && (SHOTS.has(n.type) || n.type===EV.GOAL || n.type===EV.PENALTY || n.type===EV.FREE_KICK) && inHl(m, n.matchSecond))) R.toldBad.push(p.matchId + ' something came of it ' + e.matchSecond);
      if (e.provenance!=='official' || !lines.some(l => l.official && l.eventId===e.id && Math.abs(l.t - e.matchSecond) < 0.01)) R.noLine++;
      const piece = m.segs.find(s => s.ff && e.matchSecond >= s.a && e.matchSecond < s.b);
      if (!piece || !piece.notice || e.matchSecond - piece.a > Q.cardLead + 3.01){ R.noNotice++; continue; }
      // (the picture of a fast-forward runs from its start at the football's pace: the card comes out within the first second of it, and it stays up)
      if ((piece.b - piece.a)/piece.rate < 1.5 - 1e-6) R.shortNotice++; } }
  ok(R.cards > 60 && R.lost.length===0, `6. every booking is shown or told (${R.cards} bookings: ${R.shown} shown, ${R.told} told${R.lost.length? '; ' + R.lost.slice(0, 3).join('; ') : ''})`);
  ok(R.told >= 8 && R.toldBad.length===0, `   told only in the middle third, with nothing coming of it (${R.toldBad.slice(0, 3).join('; ') || 'none otherwise'})`);
  ok(R.noLine===0 && R.noNotice===0 && R.shortNotice===0, `   a booking told has its official event and its commentary line at its second, and a notice in the fast-forward that opens on the card and lasts a second and a half or more (no line ${R.noLine}, no notice ${R.noNotice}, too short ${R.shortNotice})`);
  ok(R.own >= 10 && R.ownLong===0, `   a routine booking shown is the foul and the card, ${(Q.bookBefore + Q.bookAfter).toFixed(1)} match seconds, and no more (${R.own} of them, ${R.ownLong} longer with nothing else in it)`);
}

// ---------- D. quality, and no filler ----------
console.log('D. quality');
{ let below = 0, shownN = 0, quiet = 0, miss = 0, missBig = 0, offShown = 0, offBad = 0, ng = 0, ngBad = 0, most = 0, fewest = 99; const least = [];
  for (const p of pres){ const m = mapAt(p, 1.7), C = m.qb2.candidates, sh = C.filter(c => c.shown);
    shownN += sh.length; most = Math.max(most, sh.length); fewest = Math.min(fewest, sh.length); if (sh.length <= 2) quiet++;
    for (const c of sh){ least.push(c.value); if (c.value < Q.floor - 1e-9) below++; }
    const big = C.filter(c => c.value >= Q.always); for (const c of big) if (!c.shown){ if (big.length > Q.hardMax) missBig++; else miss++; }
    for (const c of sh){ if (/offside/.test((c.parts.why || []).join(' ')) ){ offShown++; if (!/through on goal|dangerous attack|trap/.test(c.parts.why.join(' '))) offBad++; } }
    for (const e of p.events.filter(x => x.type===EV.NO_GOAL && x.intoNet)){ ng++; if (!inHl(m, e.intoNet)) ngBad++; } }
  ok(shownN > 100 && below===0, `7. no chance worth less than the floor (${Q.floor}) is shown, in any match (${shownN} shown, the least ${Math.min(...least).toFixed(2)}); no minimum to fill a programme`);
  ok(quiet >= 2 && fewest <= 2 && most - fewest >= 4, `   and what a match shows goes with what it had: from ${fewest} optional chances to ${most}; ${quiet} of ${pres.length} matches show two or fewer`);
  ok(miss===0, `8. no chance that must not be missed (${Q.always} or more) is left out (${miss}; ${missBig} more in matches that had over ${Q.hardMax} of them)`);
  ok(offBad===0 && offShown/pres.length <= 1.0 && ngBad===0, `9. an offside with no attempt is shown only when the man was through on goal, a dangerous attack was stopped or the trap worked (${offShown} shown, ${(offShown/pres.length).toFixed(2)} a match, ${offBad} otherwise); every goal disallowed is shown (${ng}, ${ngBad} not)`);
}

// ---------- E. integrity ----------
console.log('E. integrity');
{ let diffRec = 0, diffOff = 0, order = 0, missing = 0, twice = 0, skipDiff = 0, toldSeen = 0, toldAll = 0, n = 0;
  const STRICT = new Set([EV.GOAL, EV.CARD, EV.SENT_OFF, EV.SUBSTITUTION, EV.INJURY, EV.HALF_TIME, EV.FULL_TIME, EV.SECOND_HALF, EV.PENALTY, EV.ET_HALF, EV.ET_END, EV.PENALTIES]);
  const offKey = p => { const O2 = p.events.filter(e => e.provenance==='official' && !e.so);
    return JSON.stringify([O2.filter(e => STRICT.has(e.type)).map(e => [e.type, e.matchSecond, e.playerId || null, e.teamId || null, e.card || null]),
      O2.filter(e => !STRICT.has(e.type)).map(e => [e.type, e.minute || null, e.playerId || null, e.type===EV.STOPPAGE? null : (e.teamId || null)].join('|')).sort()]); };   // (which side has the ball when play is stopped for a change is the picture's, not the record's)
  pres.forEach((p, i) => { MD.buildTimeMap(p, O); if (JSON.stringify(p.official) !== before[i] || JSON.stringify(caps[i].official) !== before[i]) diffRec++;
    MD.STYLE.qb2 = false; const q = MD.withTimeline(JSON.parse(JSON.stringify(caps[i]))); delete MD.STYLE.qb2; if (offKey(q) !== offKey(p)) diffOff++; });
  for (const p of pres.filter((x, i) => i % 8===0)){ n++; const want = p.events.filter(e => e.provenance==='official').map(e => e.id);
    const a = playThrough(p, 4), b = playThrough(p, 4, 'skip'); const got = a.seen.filter(e => e.provenance==='official').map(e => e.id), gotB = b.seen.filter(e => e.provenance==='official').map(e => e.id);
    if (got.length < want.length) missing++; if (new Set(got).size !== got.length) twice++; if (JSON.stringify(got) !== JSON.stringify(want)) order++; if (JSON.stringify(gotB) !== JSON.stringify(want)) skipDiff++;
    for (const t of a.map.qb2.told){ toldAll++; const e = p.events.find(x => x.type===EV.CARD && x.matchSecond===t.at); if (e && got.includes(e.id) && a.lines.some(l => l.eventId===e.id)) toldSeen++; } }
  ok(order===0 && missing===0 && twice===0 && skipDiff===0 && toldSeen===toldAll, `10. played through or skipped, the official events are the same, each once and in order (${n} matches played twice; out of order ${order}, missing ${missing}, twice ${twice}, different when skipped ${skipDiff}); the bookings told are announced with their line (${toldSeen} of ${toldAll})`);
  ok(diffRec===0, `    the official record is not touched by building the picture or the programme (${diffRec} of ${pres.length} changed); an unwatched match has that record and no other`);
  ok(diffOff===0, `    and the official events are the same with Q-b2 on and off: goals, cards, dismissals, substitutions, injuries, penalties and whistles to the second; offsides, goals disallowed, consultations and confrontations by minute and man (${diffOff} of ${pres.length} differ)`);
  let fp = ''; try { fp = cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/qb2-fingerprint.js'), '--no-qb2', '--compare', path.join(ROOT, 'tools/reference/qb1c-programme-fingerprint.json')], { encoding: 'utf8', timeout: 600000 }); } catch (e){ fp = String(e.stdout || e.message); }
  ok(/^the same/m.test(fp), `11. with Q-b2 off every event, scene, programme and commentary line is the Q-b1 closing build's (${fp.trim().split('\n').pop().slice(0, 110)})`);
}
// ---------- F. the closeout of Q-b3 and Q-b4: the pace is its only change ----------
console.log('F. the closeout of Q-b3 and Q-b4');
{ const fpRun = args => { try { return cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/qb2-fingerprint.js')].concat(args), { encoding: 'utf8', timeout: 600000 }); } catch (e){ return String((e.stdout || '') + (e.message || '')); } };
  const at17 = fpRun(['--pace', '1.7', '--compare', path.join(ROOT, 'tools/reference/qb4-programme-fingerprint.json')]);
  ok(/^the same: 12 matches/.test(at17.trim()) && /officials/.test(at17), `12. at 1.7 the game is the Q-b4 checkpoint exactly (${at17.trim().slice(0, 200)})`);
  const own = fpRun(['--compare', path.join(ROOT, 'tools/reference/qb4b-programme-fingerprint.json')]);
  const A = JSON.parse(require('fs').readFileSync(path.join(ROOT, 'tools/reference/qb4-programme-fingerprint.json'), 'utf8')), B = JSON.parse(require('fs').readFileSync(path.join(ROOT, 'tools/reference/qb4b-programme-fingerprint.json'), 'utf8'));
  const parts = {}; A.forEach((x, i) => { for (const k of Object.keys(x)) if (!B[i] || B[i][k] !== x[k]) parts[k] = (parts[k] || 0) + 1; });
  ok(/^the same: 12 matches/.test(own.trim()) && A.length === 12 && B.length === 12 && Object.keys(parts).join(',') === 'programme' && parts.programme === 12,
    `13. at its own pace, 2.0, it is the closing build's reference, which differs from the Q-b4 one in the programme part alone (parts that differ: ${JSON.stringify(parts)})`); }
// 14. the Development card, in the built development file (the harness; nothing is drawn)
// Changed at Stage Q, Q-b5a (UI04; John, 16 December 2026: "Remove the entire Development Build section from the customer-facing game.
// However, please retain the development and testing functionality in a separate development-only build"): the card is in the
// development file alone now, so this check opens that file (harness.js, dev) where it opened the game. What it asks of the card is
// unchanged. One check is added after it: the customer game plays at 2.0 whatever a development file has left in the browser.
(async () => {
  try { const { boot } = require('./harness.js'), KEY = 'sm91-qb1-review';
    const open = async saved => { const H = boot({ dev: true, pre: w => { if (saved) w.localStorage.setItem(KEY, JSON.stringify(saved)); } }); await H.start(['John']); return H; };
    const said = H => { const m = /the football is played at ([^.]*?\d\.\d times real-life speed)/.exec(H.text()); return m? m[1] : '(not said)'; };
    const H1 = await open(null), H2 = await open({ on: true, pace: '1.7' });
    const fresh = /^2\.0 times/.test(said(H1)) && H1.w.Matchday.qb2Pace()===2, over = /^2\.0 times/.test(said(H2)) && H2.w.Matchday.qb2Pace()===2;
    await H2.click('[data-a="qb2pace"][data-v="1.7"]', 60); const chosen = /^1\.7 times/.test(said(H2)) && H2.w.Matchday.qb2Pace()===1.7, kept = JSON.parse(H2.w.localStorage.getItem(KEY) || '{}');
    const H3 = await open(kept), again = /^1\.7 times/.test(said(H3)) && H3.w.Matchday.qb2Pace()===1.7;
    await H3.click('[data-a="qb2pace"][data-v="2"]', 60); const back = /^2\.0 times/.test(said(H3)) && H3.w.Matchday.qb2Pace()===2;
    ok(fresh && over && chosen && again && back && H1.errors.length + H2.errors.length + H3.errors.length === 0,
      `14. the game opens at 2.0 on the Development card (${said(H1)}), also over a pace saved by an earlier build (${over}); 1.7 chosen on the card is played (${chosen}), is kept for the next visit (${again}), and 2.0 is a press away again (${back})`);
    for (const H of [H1, H2, H3]) H.w.close();
    const Hc = boot({ pre: w => { w.localStorage.setItem(KEY, JSON.stringify(kept)); } }); await Hc.start(['John']);
    ok(kept.pace2 === '1.7' && Hc.w.Matchday.qb2Pace()===2 && !/Development build/.test(Hc.text()) && !Hc.has('[data-a="qb2pace"]') && Hc.errors.length === 0, `15. the customer game has no such card and plays at ${Hc.w.Matchday.qb2Pace()}, whatever pace a development file left in the browser (${kept.pace2})`);
    Hc.w.close();
  } catch (e){ ok(false, '14. the Development card: ' + (e && e.message)); }
  console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
})();
