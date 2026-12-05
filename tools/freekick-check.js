#!/usr/bin/env node
// Stage B2: are the direct free kicks the viewer shows the ones the match's record holds, and nothing else?
//
//   node tools/freekick-check.js [--matches 80] [--seed 1991] [--examples]
//
// For every match it builds the viewer's timeline and checks, against the official record (the engine's, untouched):
//   - every recorded direct free kick is staged once, in order: the foul, the free kick given, the kick;
//   - the foul is by the player the record names, against the side the record names, at the place the record gives;
//   - the taker is the record's, the kick's result is the record's, and a goal is the official goal on its own second;
//   - the card the record ties to the foul is shown between the foul and the kick, to the man who gave it away;
//   - nothing is played while the ball lies dead before the kick;
//   - no foul is drawn inside the offending side's own penalty area but a penalty's (stage B3: the record has every penalty);
//   - no player is shown taking more shots than the record gives him, on target or off, and so no side is either;
//   - every official goal and card is still shown, in its own minute.
// checkMatch(p) returns { errors: [...], kicks: [...] } and is what test-freekicks.js runs.
'use strict';
const path = require('path');
const A = require(path.join(__dirname, 'ball-audit.js'));
const MD = globalThis.Matchday, EV = MD.EVENT;
const PX = 105, PY = 68, AREA_X = 16.5/PX, AREA_HALF = 20.16/PY;
const SHOTS = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_BLOCKED, EV.SHOT_POST]);
const TYPE_OF = { goal: EV.GOAL, saved: EV.SHOT_SAVED, woodwork: EV.SHOT_POST, wide: EV.SHOT_WIDE, wall: EV.SHOT_BLOCKED };
const BALL = new Set([EV.PASS, EV.RUN, EV.TACKLE, EV.CROSS, EV.INTERCEPTION, EV.CLEARANCE, EV.CORNER, EV.GOAL_KICK, EV.DEFLECTION, EV.KICK_OFF]);

// which end a side defends at a second: the x of its own goal line (0 or 1)
function ownGoalX(p, teamId, second){ const dir = MD.attackDir(p, teamId, second); return dir===1? 0 : 1; }
function inOwnArea(p, teamId, at, second){ const gx = ownGoalX(p, teamId, second); return Math.abs(at.x - gx) < AREA_X - 1e-6 && Math.abs(at.y - 0.5) < AREA_HALF - 1e-6; }

function checkMatch(p){
  const ev = p.events, errors = [], kicks = []; const err = m => errors.push(p.matchId + ': ' + m);
  const rec = (p.official.setPieces || []).filter(e => e.kind==='fk');
  const given = ev.filter(e => e.type===EV.FREE_KICK), fouls = ev.filter(e => e.type===EV.FOUL && e.setPiece==='fk');
  const struck = ev.filter(e => e.setPiece==='fk' && (e.type===EV.GOAL || SHOTS.has(e.type)));
  if (given.length!==rec.length || fouls.length!==rec.length || struck.length!==rec.length) err(`the record has ${rec.length} direct free kicks; the view has ${fouls.length} fouls, ${given.length} given, ${struck.length} struck`);
  const n = Math.min(rec.length, given.length, fouls.length, struck.length);
  for (let i = 0; i < n; i++){
    const e = rec[i], f = fouls[i], g = given[i], k = struck[i], tag = `free kick ${i+1} (${e.minute}')`;
    const other = e.teamId===p.teams.home.id? p.teams.away.id : p.teams.home.id;
    if (!(f.matchSecond < g.matchSecond && g.matchSecond < k.matchSecond)) err(`${tag}: not in the order foul, given, struck`);
    if (f.playerId!==e.foulerId) err(`${tag}: the foul is by ${f.playerId}, the record says ${e.foulerId}`);
    if (f.teamId!==other || g.teamId!==e.teamId || k.teamId!==e.teamId) err(`${tag}: the wrong side`);
    if (e.why==='handball'? (f.victimId || !f.handball) : (e.fouledId && f.victimId!==e.fouledId && !p.official.cards.some(c => c.card!=='yellow' && c.playerId===e.fouledId))) err(`${tag}: the man fouled is ${f.victimId}, the record says ${e.fouledId} (${e.why})`);
    if (g.playerId!==e.takerId || k.playerId!==e.takerId) err(`${tag}: the taker is ${k.playerId}, the record says ${e.takerId}`);
    if (k.type!==TYPE_OF[e.outcome]) err(`${tag}: shown as ${k.type}, the record says ${e.outcome}`);
    if (e.outcome==='saved' && !k.save) err(`${tag}: a save without its kind`);
    if (e.outcome==='woodwork' && k.woodwork!==(e.aim===1? 'bar' : 'post')) err(`${tag}: the woodwork is ${k.woodwork}, the record's aim is ${e.aim}`);
    if (e.outcome==='wide' && k.miss!==(e.aim===1? 'over' : 'wide')) err(`${tag}: the miss is ${k.miss}, the record's aim is ${e.aim}`);
    if (e.outcome==='wall' && !k.wall) err(`${tag}: not marked as into the wall`);
    // the place: the record's, in metres from the middle of the goal attacked
    const dir = MD.attackDir(p, e.teamId, k.matchSecond), gx = dir===1? 1 : 0, sg = dir===1? 1 : -1;
    const x = Math.abs(gx - f.at.x)*PX, y = sg*(f.at.y - 0.5)*PY;
    if (Math.abs(x - e.x) > 0.6 || Math.abs(y - e.y) > 0.6) err(`${tag}: the foul is at ${x.toFixed(1)}, ${y.toFixed(1)} m; the record says ${e.x}, ${e.y}`);
    if (Math.hypot((g.at.x - f.at.x)*PX, (g.at.y - f.at.y)*PY) > 0.05 || Math.hypot((k.from.x - f.at.x)*PX, (k.from.y - f.at.y)*PY) > 0.05) err(`${tag}: the ball is not kicked from where the foul was`);
    if (inOwnArea(p, other, f.at, f.matchSecond)) err(`${tag}: the foul is inside the penalty area`);
    // the minute
    if (Math.ceil(k.matchSecond/60)!==e.minute && !(e.outcome!=='goal' && Math.abs(k.matchSecond/60 - e.minute) <= 1.2)) err(`${tag}: struck at ${(k.matchSecond/60).toFixed(2)} minutes`);
    // the goal is the official goal
    if (e.outcome==='goal'){ const s = p.official.scorers[e.goal]; if (!s || k.provenance!=='official' || k.eventRef!==s.eventId || k.playerId!==s.playerId) err(`${tag}: the goal is not the record's goal ${e.goal}`); }
    else if (k.provenance==='official') err(`${tag}: a kick that was not scored is marked official`);
    // the card tied to it
    if (e.card >= 0){ const c = p.official.cards[e.card]; const shown = ev.find(x => x.type===EV.CARD && x.provenance==='official' && x.playerId===c.playerId && x.minute===c.minute && x.card===c.card);
      if (!shown) err(`${tag}: its card is not shown`);
      else kicks.cardGap = Math.max(kicks.cardGap || 0, Math.abs(shown.matchSecond - f.matchSecond));
      if (shown && c.playerId!==e.foulerId) err(`${tag}: its card is another man's`);
      if (shown && !(shown.matchSecond > f.matchSecond && shown.matchSecond < k.matchSecond)) kicks.push({ loose: true, tag, foul: f.matchSecond, card: shown.matchSecond, kick: k.matchSecond }); }
    // the ball lies dead between the free kick being given and the kick
    const live = ev.filter(x => BALL.has(x.type) && x.matchSecond > g.matchSecond && x.matchSecond < k.matchSecond);
    if (live.length) err(`${tag}: ${live.length} ball events (${live[0].type}) while the ball lies dead`);
    // the wall
    const fk = g.fk || {}; if (!Array.isArray(g.wall) || g.wall.length < 2 || g.wall.length > 5) err(`${tag}: a wall of ${g.wall && g.wall.length}`);
    else { const d = Math.hypot((g.wallAt.x - g.at.x)*PX, (g.wallAt.y - g.at.y)*PY); if (Math.abs(d - 9.15) > 0.05) err(`${tag}: the wall is ${d.toFixed(2)} m from the ball`);
      for (const id of g.wall){ const pl = p.players.find(z => z.id===id); if (!pl || pl.teamId!==other) err(`${tag}: ${id} in the wall is not a defender`); } }
    kicks.push({ matchId: p.matchId, minute: e.minute, outcome: e.outcome, how: e.how, aim: e.aim, dive: e.dive, x: e.x, y: e.y, distance: fk.distance, wall: g.wall? g.wall.length : 0, wait: Math.round((k.matchSecond - f.matchSecond)*10)/10, flight: k.duration, shown: g.shown!==false, card: e.card >= 0, second: k.matchSecond, foulSecond: f.matchSecond, to: k.to });
  }
  // no foul at all inside the offending side's own penalty area
  for (const f of ev.filter(e => e.type===EV.FOUL)) if (f.at && f.setPiece!=='pen' && inOwnArea(p, f.teamId, f.at, f.matchSecond)) err(`a foul by ${f.playerId} at ${Math.floor(f.matchSecond/60)}' is inside his own penalty area, and no penalty is given`);
  // the shots: nobody takes more than the record gives him
  const SH = p.official.shots;
  if (SH){ const drawn = {}, goals = {}; for (const s of p.official.scorers) if (s.playerId && !s.ownGoal) goals[s.playerId] = (goals[s.playerId]||0) + 1;
    for (const e of ev) if (SHOTS.has(e.type) && e.playerId){ const d = drawn[e.playerId] || (drawn[e.playerId] = { on: 0, off: 0 }); if (e.type===EV.SHOT_SAVED || (e.type===EV.SHOT_BLOCKED && e.line)) d.on++; else d.off++; }
    const team = {}, teamRec = {};
    for (const pl of p.players){ const row = SH[pl.id] || [0, 0], d = drawn[pl.id] || { on: 0, off: 0 }; const on = Math.max(0, row[1] - (goals[pl.id]||0)), off = row[0] - row[1];
      if (d.on > on) err(`${pl.name} is shown with ${d.on} shots on target that were not goals; the record has ${on}`);
      if (d.off > off) err(`${pl.name} is shown with ${d.off} shots off target; the record has ${off}`);
      team[pl.teamId] = (team[pl.teamId]||0) + d.on + d.off + (goals[pl.id]||0); teamRec[pl.teamId] = (teamRec[pl.teamId]||0) + row[0]; }
    for (const t of Object.keys(team)) if (team[t] > teamRec[t]) err(`side ${t} is shown with ${team[t]} shots; the record has ${teamRec[t]}`);
    if (ev.overdrawn) err(`${ev.overdrawn} shots drawn that the record has no shot for`);
    kicks.shots = { drawn: Object.values(team).reduce((a, b) => a + b, 0), recorded: Object.values(teamRec).reduce((a, b) => a + b, 0) }; }
  // every official goal and card is still shown, in its own minute
  for (const s of p.official.scorers){ const g = ev.find(e => e.type===EV.GOAL && e.eventRef===s.eventId); if (!g) err(`goal ${s.eventId} is not shown`); else if (Math.ceil(g.matchSecond/60)!==s.minute) err(`goal ${s.eventId} is in the wrong minute`); }
  for (const c of p.official.cards){ const g = ev.filter(e => e.type===EV.CARD && e.provenance==='official' && e.playerId===c.playerId && e.card===c.card && e.minute===c.minute); if (g.length!==1) err(`card ${c.eventId} is shown ${g.length} times`); else if (Math.ceil(g[0].matchSecond/60)!==c.minute) err(`card ${c.eventId} (${c.minute}') is shown at ${(g[0].matchSecond/60).toFixed(2)} minutes`); }
  if (ev.filter(e => e.type===EV.CARD).length!==p.official.cards.length) err('the cards shown are not the cards of the record');
  if (ev.filter(e => e.type===EV.GOAL).length!==p.official.scorers.length) err('the goals shown are not the goals of the record');
  return { errors, kicks };
}

if (require.main === module){
  const arg = (k, d) => { const i = process.argv.indexOf('--'+k); return i>=0? (process.argv[i+1] || true) : d; };
  const N = +arg('matches', 80), seed = +arg('seed', 1991);
  const pres = A.matches(seed, N); const all = [], errors = []; let shots = { drawn: 0, recorded: 0 }, loose = 0;
  for (const p of pres){ const r = checkMatch(p); errors.push(...r.errors); for (const k of r.kicks){ if (k.loose) loose++; else all.push(k); } if (r.kicks.shots){ shots.drawn += r.kicks.shots.drawn; shots.recorded += r.kicks.shots.recorded; } }
  const by = (f) => { const o = {}; for (const k of all){ const v = f(k); o[v] = (o[v]||0) + 1; } return o; };
  console.log(`free-kick check: ${pres.length} matches (seed ${seed}), ${all.length} direct free kicks in the record, ${all.length} staged`);
  console.log('  outcome:', JSON.stringify(by(k => k.outcome)));
  console.log('  shown in the highlights:', all.filter(k => k.shown).length, 'left out:', all.filter(k => !k.shown).length);
  console.log('  struck:', JSON.stringify(by(k => ({ 1: 'curled', 2: 'dipped over the wall', 3: 'driven' })[k.how])));
  console.log('  distance (m):', JSON.stringify(by(k => k.distance < 20? 'under 20' : k.distance < 25? '20 to 24' : k.distance < 30? '25 to 29' : '30 and over')));
  console.log('  side of the pitch:', JSON.stringify(by(k => k.y < -4? 'left' : k.y > 4? 'right' : 'central')));
  console.log('  men in the wall:', JSON.stringify(by(k => k.wall)));
  const waits = all.map(k => k.wait).sort((a, b) => a - b); if (waits.length) console.log(`  foul to kick: ${waits[0]} to ${waits[waits.length-1]} s (median ${waits[waits.length>>1]})`);
  const fl = all.map(k => k.flight).sort((a, b) => a - b); if (fl.length) console.log(`  flight: ${fl[0]} to ${fl[fl.length-1]} s`);
  console.log('  with a card for the foul:', all.filter(k => k.card).length, loose? `(${loose} whose card is not between the foul and the kick)` : '');
  console.log(`  shots shown ${shots.drawn} of ${shots.recorded} recorded`);
  if (arg('examples', false)) for (const k of all.slice(0, 40)) console.log('   ', JSON.stringify(k));
  console.log(errors.length? `\n${errors.length} ERRORS\n` + errors.slice(0, 40).join('\n') : '\nno errors');
  process.exit(errors.length? 1 : 0);
}
module.exports = { checkMatch };
