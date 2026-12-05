#!/usr/bin/env node
// Stage B4: is the shoot-out the viewer shows the one the match's record holds, and nothing else?
//
//   node tools/shootout-check.js [--matches 800] [--ties 60] [--seed 1991]
//
// For every match settled on penalties it builds the viewer's timeline and checks, against the official record:
//   - every kick of the record is shown once, in its order, by its taker, with its outcome, where it went and the goalkeeper's
//     dive; the takers are men on the pitch at the end (nobody sent off), each side in turn, as the record has them;
//   - the kick that ends it is the record's last, the result is given after it, and the side named is the official winner;
//   - nothing before the last kick names the winner (the commentary carries the shoot-out's own score only);
//   - a shoot-out kick is never a goal or a shot of the match: the goals and the score are the record's, before and after;
//   - the goalkeepers take turns: the one facing a kick is the other side's.
// checkMatch(p) returns { errors, kicks, info } and is what test-shootout.js runs.
'use strict';
const path = require('path');
const A = require(path.join(__dirname, 'ball-audit.js'));
const MD = globalThis.Matchday, EV = MD.EVENT;
const SHOTS = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_BLOCKED, EV.SHOT_POST]);

// Matches settled on penalties, n of them: knockout ties between the clubs of a new game (seed), played one after another as
// the developer's review plays them (extra time, then the shoot-out if level), each captured as a week's match is.
function shootOuts(seed, n){
  const E = globalThis.Engine, st = E.newGame({ seed, userClub: 3 }), out = []; const clubs = st.clubs.filter(c => c.div===1);
  for (let i = 0; out.length < n && i < n*40; i++){
    const h = clubs[i % clubs.length], a = clubs[(i*7 + 3) % clubs.length]; if (h===a) continue;
    const m = E.playMatch(st, h, a, { xiH: E.autoSelect(st, h, h.formation||'4-4-2'), xiA: E.autoSelect(st, a, a.formation||'4-4-2'), knockout: true });
    for (const pl of Object.values(st.players)) if (pl && (pl.club===h.id || pl.club===a.id)){ pl.injury = 0; pl.ban = 0; pl.fitness = 100; }   // each tie with both sides fit, as a week's ties are
    if (!m.extra || !String(m.extra).startsWith('pens')) continue;
    E.matchStats(st, m); st.lastWeekInfo = { season: st.season, week: st.week, competition: 'so-' + i };
    out.push(MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)));
  }
  return out;
}
function checkMatch(p){
  const ev = p.events, errors = [], err = m => errors.push(p.matchId + ': ' + m);
  const so = p.official.shootOut; if (!so || p.official.extra!=='pens') return { errors, kicks: [], info: null };
  const walk = ev.filter(e => e.type===EV.SHOOTOUT_KICK), shot = ev.filter(e => e.type===EV.SHOOTOUT_SHOT), res = ev.find(e => e.type===EV.SHOOTOUT_RESULT), start = ev.find(e => e.type===EV.PENALTIES);
  if (walk.length!==so.kicks.length || shot.length!==so.kicks.length) err(`the record has ${so.kicks.length} kicks; the view has ${walk.length} takers and ${shot.length} kicks`);
  const end = MD.PERIODS.extraTime.end; let h = 0, a = 0; const kicks = [];
  for (let i = 0; i < Math.min(so.kicks.length, walk.length, shot.length); i++){
    const k = so.kicks[i], w = walk[i], s = shot[i], tag = `kick ${i+1}`;
    if (w.playerId!==k.takerId || s.playerId!==k.takerId || w.teamId!==k.teamId) err(`${tag}: the taker is ${s.playerId}, the record says ${k.takerId}`);
    if (s.outcome!==k.outcome || !s.fk || s.fk.dive!==k.dive) err(`${tag}: shown as ${s.outcome}, the record says ${k.outcome}`);
    if (i > 0 && so.kicks[i-1].teamId===k.teamId) err(`${tag}: the same side twice running`);
    if (p.official.cards.some(c => c.card==='red' && c.playerId===k.takerId)) err(`${tag}: taken by a man sent off`);
    const keeper = p.players.find(z => z.id===s.keeperId); if (!keeper || keeper.teamId===k.teamId) err(`${tag}: faced by ${s.keeperId}, not the other side's goalkeeper`);
    if (!(w.matchSecond < s.matchSecond && (i===0 || s.matchSecond > shot[i-1].matchSecond) && w.matchSecond >= end)) err(`${tag}: out of order`);
    if (k.outcome==='goal'){ if (k.teamId===p.teams.home.id) h++; else a++; }
    if (!s.fk || s.fk.score[0]!==h || s.fk.score[1]!==a) err(`${tag}: the shoot-out's score is shown as ${s.fk && s.fk.score}, it is ${h}-${a}`);
    kicks.push({ n: i + 1, outcome: k.outcome, style: s.fk && s.fk.style, pause: s.fk && s.fk.pause, can: !!(s.fk && s.fk.can), sudden: !!(s.fk && s.fk.sudden), walk: w.matchSecond, kick: s.matchSecond - s.duration, arrive: s.matchSecond });
  }
  if (h!==so.score[0] || a!==so.score[1]) err(`the shoot-out ends ${h}-${a}, the record says ${so.score.join('-')}`);
  if (!res || res.teamId!==p.official.penaltiesWinnerTeamId) err('the result is not the official winner');
  else if (shot.length && res.matchSecond <= shot[shot.length-1].matchSecond) err('the result is given before the last kick');
  const winner = res && (res.teamId===p.teams.home.id? p.teams.home : p.teams.away);
  for (const e of ev) if (res && e.matchSecond < res.matchSecond && e!==res && e.text && winner && /\bwin\b|\bwon\b|through/i.test(e.text) && e.matchSecond >= end) err(`"${e.text}" names the winner before the end`);
  // never a goal or a shot of the match
  if (ev.some(e => (e.type===EV.GOAL || SHOTS.has(e.type)) && e.matchSecond > end)) err('a goal or a shot of the match after the final whistle');
  if (ev.filter(e => e.type===EV.GOAL).length!==p.official.scorers.length) err('the goals shown are not the record\'s');
  if (!start || start.matchSecond!==end) err('the shoot-out does not follow the final whistle');
  return { errors, kicks, info: { n: so.kicks.length, last: so.kicks[so.kicks.length-1].outcome, score: so.score, length: res && start? res.matchSecond - start.matchSecond : null } };
}

if (require.main === module){
  const arg = (k, d) => { const i = process.argv.indexOf('--'+k); return i>=0? (process.argv[i+1] || true) : d; };
  const N = +arg('matches', 800), seed = +arg('seed', 1991);
  const pres = A.matches(seed, N).filter(p => p.official.extra==='pens').concat(shootOuts(seed, +arg('ties', 60))); const errors = [], infos = [], kicks = [];
  for (const p of pres){ const r = checkMatch(p); errors.push(...r.errors); if (r.info) infos.push(r.info); kicks.push(...r.kicks); }
  const by = (a, f) => { const o = {}; for (const x of a){ const v = f(x); o[v] = (o[v]||0) + 1; } return o; };
  console.log(`shoot-out check: ${N} matches of a season (seed ${seed}) and knockout ties until ${+arg('ties', 60)} were settled on penalties: ${pres.length} shoot-outs, ${kicks.length} kicks`);
  console.log('  kicks in a shoot-out:', JSON.stringify(by(infos, x => x.n < 10? 'under 10' : x.n===10? '10' : 'sudden death')));
  console.log('  the last kick:', JSON.stringify(by(infos, x => x.last)));
  console.log('  kicks:', JSON.stringify(by(kicks, x => x.outcome)), 'struck', JSON.stringify(by(kicks, x => x.style)));
  const len = infos.map(x => x.length).sort((a, b) => a - b); if (len.length) console.log(`  from the final whistle to the end: ${len[0].toFixed(0)} to ${len[len.length-1].toFixed(0)} s of match time (median ${len[len.length>>1].toFixed(0)})`);
  const p1 = kicks.filter(k => k.n <= 2).map(k => k.pause), p9 = kicks.filter(k => k.n >= 9 && k.n <= 10).map(k => k.pause), pc = kicks.filter(k => k.can).map(k => k.pause), mean = a => a.length? (a.reduce((x, y) => x + y, 0)/a.length).toFixed(1) : '-';
  console.log(`  the wait at the end of the run-up: ${mean(p1)} s at the first two kicks, ${mean(p9)} s at the ninth and tenth, ${mean(pc)} s at a kick that can decide it`);
  console.log(errors.length? `\n${errors.length} ERRORS\n` + errors.slice(0, 30).join('\n') : '\nno errors');
  process.exit(errors.length? 1 : 0);
}
module.exports = { checkMatch, shootOuts };
