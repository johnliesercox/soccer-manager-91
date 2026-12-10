#!/usr/bin/env node
// Stage B3: are the penalties the viewer shows the ones the match's record holds, and nothing else?
//
//   node tools/penalty-check.js [--matches 200] [--seed 1991] [--examples]
//
// For every match it builds the viewer's timeline and checks, against the official record (the engine's, untouched):
//   - every recorded penalty is staged once, in order: the foul in the area, the penalty given, the kick;
//   - the foul is by the player the record names (a goalkeeper for 'keeper', a handball for 'handball'), against the side
//     the record names, on the man the record names, at the place in the area the record gives;
//   - the ball is struck from the penalty spot by the record's taker, and the kick's result is the record's (where it went
//     and which way the goalkeeper went with it); a goal is the official goal on its own second, and nothing else;
//   - the card the record ties to the foul is shown with it, to the man who gave it away, before the kick;
//   - nothing is played while the ball waits on the spot;
//   - the wait from the foul to the kick is between 15 and 32 seconds;
//   - no foul is drawn inside the offending side's own area without a penalty (John's observation of 5 December 2026);
//   - a penalty is never also shown as a shot or goal from open play, and the shot budgets hold (tools/freekick-check.js).
// checkMatch(p) returns { errors: [...], kicks: [...] } and is what test-penalties.js runs.
'use strict';
const path = require('path');
const A = require(path.join(__dirname, 'ball-audit.js'));
const FK = require(path.join(__dirname, 'freekick-check.js'));
const MD = globalThis.Matchday, EV = MD.EVENT;
const PX = 105, PY = 68, AREA_X = 16.5/PX, AREA_HALF = 20.16/PY;
const SHOTS = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_BLOCKED, EV.SHOT_POST]);
const TYPE_OF = { goal: EV.GOAL, saved: EV.SHOT_SAVED, woodwork: EV.SHOT_POST, wide: EV.SHOT_WIDE };
const BALL = new Set([EV.PASS, EV.RUN, EV.TACKLE, EV.CROSS, EV.INTERCEPTION, EV.CLEARANCE, EV.CORNER, EV.GOAL_KICK, EV.DEFLECTION, EV.KICK_OFF]);
const ownGoalX = (p, teamId, second) => MD.attackDir(p, teamId, second)===1? 0 : 1;
const inOwnArea = (p, teamId, at, second) => { const gx = ownGoalX(p, teamId, second); return Math.abs(at.x - gx) < AREA_X - 1e-6 && Math.abs(at.y - 0.5) < AREA_HALF - 1e-6; };

function checkMatch(p){
  const ev = p.events, errors = [], kicks = []; const err = m => errors.push(p.matchId + ': ' + m);
  const rec = (p.official.setPieces || []).filter(e => e.kind==='pen');
  const given = ev.filter(e => e.type===EV.PENALTY), fouls = ev.filter(e => e.type===EV.FOUL && e.setPiece==='pen');
  const struck = ev.filter(e => e.setPiece==='pen' && (e.type===EV.GOAL || SHOTS.has(e.type)));
  if (given.length!==rec.length || fouls.length!==rec.length || struck.length!==rec.length) err(`the record has ${rec.length} penalties; the view has ${fouls.length} fouls, ${given.length} given, ${struck.length} struck`);
  const n = Math.min(rec.length, given.length, fouls.length, struck.length);
  for (let i = 0; i < n; i++){
    const e = rec[i], f = fouls[i], g = given[i], k = struck[i], tag = `penalty ${i+1} (${e.minute}')`;
    const other = e.teamId===p.teams.home.id? p.teams.away.id : p.teams.home.id;
    const fouler = p.players.find(z => z.id===e.foulerId);
    if (!(f.matchSecond < g.matchSecond && g.matchSecond < k.matchSecond)) err(`${tag}: not in the order foul, given, struck`);
    if (f.playerId!==e.foulerId) err(`${tag}: the foul is by ${f.playerId}, the record says ${e.foulerId}`);
    if (f.teamId!==other || g.teamId!==e.teamId || k.teamId!==e.teamId) err(`${tag}: the wrong side`);
    if (e.why==='handball'){ if (f.victimId || !f.handball) err(`${tag}: the record says handball`); }
    else if (e.fouledId && f.victimId!==e.fouledId && !p.official.cards.some(c => c.card!=='yellow' && c.playerId===e.fouledId)) err(`${tag}: the man fouled is ${f.victimId}, the record says ${e.fouledId}`);
    if (e.why==='keeper' && !(f.keeper && fouler && fouler.role==='GK')) err(`${tag}: the record says the goalkeeper gave it away`);
    if (g.playerId!==e.takerId || k.playerId!==e.takerId) err(`${tag}: the taker is ${k.playerId}, the record says ${e.takerId}`);
    if (k.type!==TYPE_OF[e.outcome]) err(`${tag}: shown as ${k.type}, the record says ${e.outcome}`);
    if (k.technique!=='penalty') err(`${tag}: struck as ${k.technique}`);
    if (e.outcome==='saved' && !k.save) err(`${tag}: a save without its kind`);
    if (e.outcome==='woodwork' && k.woodwork!==(e.aim===1? 'bar' : 'post')) err(`${tag}: the woodwork is ${k.woodwork}, the record's aim is ${e.aim}`);
    if (e.outcome==='wide' && k.miss!==(e.aim===1? 'over' : 'wide')) err(`${tag}: the miss is ${k.miss}, the record's aim is ${e.aim}`);
    // where it went, as the taker sees it: left of the middle, the middle, right of it
    const dir = MD.attackDir(p, e.teamId, k.matchSecond), gx = dir===1? 1 : 0, sg = dir===1? 1 : -1;
    const across = sg*(k.to.y - 0.5)*PY;   // metres to the taker's right
    if ((e.outcome==='goal' || e.outcome==='saved') && !((e.aim % 3)===0? across < -0.5 : (e.aim % 3)===2? across > 0.5 : Math.abs(across) < 2.3)) err(`${tag}: it went ${across.toFixed(2)} m across, the record's aim is ${e.aim}`);
    if (!k.fk || k.fk.dive!==e.dive) err(`${tag}: the goalkeeper's dive is not the record's`);
    // the place of the foul, and the spot
    const x = Math.abs(gx - f.at.x)*PX, y = sg*(f.at.y - 0.5)*PY;
    if (Math.abs(x - Math.max(1.6, Math.min(15.5, e.x))) > 0.6 || Math.abs(y - Math.max(-19.5, Math.min(19.5, e.y))) > 0.6) err(`${tag}: the foul is at ${x.toFixed(1)}, ${y.toFixed(1)} m; the record says ${e.x}, ${e.y}`);
    if (!inOwnArea(p, other, f.at, f.matchSecond)) err(`${tag}: the foul is not inside the penalty area`);
    const sx = Math.abs(gx - k.from.x)*PX, sy = (k.from.y - 0.5)*PY;
    if (Math.abs(sx - 11) > 0.05 || Math.abs(sy) > 0.05 || Math.hypot((g.at.x - k.from.x)*PX, (g.at.y - k.from.y)*PY) > 0.05) err(`${tag}: not struck from the penalty spot (${sx.toFixed(2)} m out, ${sy.toFixed(2)} across)`);
    // the minute
    if (Math.ceil(k.matchSecond/60)!==e.minute && !(e.outcome!=='goal' && Math.abs(k.matchSecond/60 - e.minute) <= 1.2)) err(`${tag}: struck at ${(k.matchSecond/60).toFixed(2)} minutes`);
    // the goal is the official goal, and only that
    if (e.outcome==='goal'){ const s = p.official.scorers[e.goal]; if (!s || k.provenance!=='official' || k.eventRef!==s.eventId || k.playerId!==s.playerId) err(`${tag}: the goal is not the record's goal ${e.goal}`);
      if (ev.filter(x => x.type===EV.GOAL && x.eventRef===(s && s.eventId)).length!==1) err(`${tag}: its goal is shown more than once`); }
    else if (k.provenance==='official') err(`${tag}: a kick that was not scored is marked official`);
    // the card tied to it: the fouler's, shown with the foul (within four seconds), before the kick
    let cardGap = null;
    if (e.card >= 0){ const c = p.official.cards[e.card]; const shown = ev.find(x => x.type===EV.CARD && x.provenance==='official' && x.playerId===c.playerId && x.minute===c.minute && x.card===c.card);
      if (!shown) err(`${tag}: its card is not shown`);
      else { cardGap = Math.round((shown.matchSecond - f.matchSecond)*10)/10; if (c.playerId!==e.foulerId) err(`${tag}: its card is another man's`); if (!(cardGap > 0 && cardGap <= 4 && shown.matchSecond < k.matchSecond)) err(`${tag}: its card is shown ${cardGap} s after the foul`); } }
    // the ball waits on the spot
    const live = ev.filter(x => BALL.has(x.type) && x.matchSecond > g.matchSecond && x.matchSecond < k.matchSecond - (k.duration||0) + 0.01);
    if (live.length) err(`${tag}: ${live.length} ball events (${live[0].type}) while the ball waits on the spot`);
    // (Stage D, D-b: a penalty given after the referee consulted his linesman is awarded at the consultation's decision: the wait is from then)
    const cons = ev.find(x => x.type===EV.CONSULT && x.subject==='penalty' && x.startAt > f.matchSecond && x.startAt < f.matchSecond + 12 && x.decideAt < k.matchSecond);
    const kickAt = k.matchSecond - (k.duration||0), wait = Math.round((kickAt - (cons? cons.decideAt : f.matchSecond))*10)/10;
    if (wait < 15 || wait > 32) err(`${tag}: ${wait} s from the foul to the kick`);
    kicks.push({ matchId: p.matchId, minute: e.minute, outcome: e.outcome, why: e.why, aim: e.aim, dive: e.dive, x: e.x, y: e.y, style: (k.fk||{}).style, tense: !!(k.fk||{}).tense, card: e.card >= 0, cardGap, wait, flight: k.duration, second: k.matchSecond, foulSecond: f.matchSecond, kickAt });
  }
  // no foul inside the offending side's own penalty area without a penalty, and no penalty kick that is not the record's
  for (const f of ev.filter(e => e.type===EV.FOUL)) if (f.at && inOwnArea(p, f.teamId, f.at, f.matchSecond) && f.setPiece!=='pen') err(`a foul by ${f.playerId} at ${Math.floor(f.matchSecond/60)}' is inside his own penalty area, and no penalty is given`);
  if (ev.filter(e => e.technique==='penalty' && !/^SHOOTOUT_/.test(e.type)).length!==rec.length)   // (a shoot-out's kicks are its own, B4) err('a penalty kick is shown that the record does not have');
  // the free kicks, the shot budgets, and every official goal and card (the free-kick check covers them)
  for (const m of FK.checkMatch(p).errors) if (!/inside his own penalty area/.test(m)) errors.push(m);
  return { errors, kicks };
}

if (require.main === module){
  const arg = (k, d) => { const i = process.argv.indexOf('--'+k); return i>=0? (process.argv[i+1] || true) : d; };
  const N = +arg('matches', 200), seed = +arg('seed', 1991);
  const pres = A.matches(seed, N); const all = [], errors = [];
  for (const p of pres){ const r = checkMatch(p); errors.push(...r.errors); all.push(...r.kicks); }
  const by = f => { const o = {}; for (const k of all){ const v = f(k); o[v] = (o[v]||0) + 1; } return o; };
  console.log(`penalty check: ${pres.length} matches (seed ${seed}), ${all.length} penalties staged`);
  console.log('  outcome:', JSON.stringify(by(k => k.outcome)));
  console.log('  given for:', JSON.stringify(by(k => k.why)));
  console.log('  struck:', JSON.stringify(by(k => k.style)));
  console.log('  goalkeeper:', JSON.stringify(by(k => ['went left', 'stayed', 'went right'][k.dive])));
  console.log('  at an important moment (the last quarter of an hour, a goal in it at most):', all.filter(k => k.tense).length);
  const waits = all.map(k => k.wait).sort((a, b) => a - b); if (waits.length) console.log(`  foul to kick: ${waits[0]} to ${waits[waits.length-1]} s (median ${waits[waits.length>>1]})`);
  console.log('  with a card for the foul:', all.filter(k => k.card).length, all.some(k => k.card)? `(shown ${Math.min(...all.filter(k => k.card).map(k => k.cardGap))} to ${Math.max(...all.filter(k => k.card).map(k => k.cardGap))} s after the foul)` : '');
  if (arg('examples', false)) for (const k of all.slice(0, 40)) console.log('   ', JSON.stringify(k));
  console.log(errors.length? `\n${errors.length} ERRORS\n` + errors.slice(0, 40).join('\n') : '\nno errors');
  process.exit(errors.length? 1 : 0);
}
module.exports = { checkMatch };
