#!/usr/bin/env node
// Stage D, D-b (John, 10 December 2026: "frequency measurements across independent samples"; his provisional starting figures, not
// quotas: a consultation about one match in fifteen, a confrontation in about half the matches with an official red card or second
// yellow). For each sample (a game from its own seed, a season of matches): the record's appeals, consultations (by what they were
// about) and confrontations a match; how many of them a viewer sees in the highlights (inside a highlight window of the match's time
// map); and what D-b adds to the time it takes to watch a match: each match's time map built with D-b on and with it off (D-a).
//   node tools/drama-frequency.js [--weeks 42] [--seeds 1991,1992,1993] [--subs] [--json out.json]
'use strict';
const path = require('path'), fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..'); const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT;
const WEEKS = +arg('weeks', 42), SEEDS = arg('seeds', '1991,1992,1993').split(',').map(Number), SUBS = process.argv.includes('--subs');
const inWin = (segs, t) => segs.some(s => t >= s.a && t <= s.b && !s.ff);
const out = [];
for (const seed of SEEDS){
  E.CFG.SUBS.on = SUBS; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'freq-' + seed });
  const R = { seed, matches: 0, appeals: 0, appealsAsked: 0, consults: { penalty: 0, red: 0, goal: 0, nogoal: 0, appeal: 0 }, matchesWithConsult: 0, confront: 0, confrontSecond: 0, redMatches: 0, confrontMatches: 0,
    reds: 0, redsSetPiece: 0, appealShown: 0, consultShown: 0, confrontShown: 0, viewOn: 0, viewOff: 0, uncaptured: 0 };
  for (let w = 0; w < WEEKS; w++){ const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
    for (const m of ms){ if (!m.stats || !m.stats.dr) continue; R.matches++; const dr = m.stats.dr;
      let consulted = false; for (const e of dr){ if (e[0]===0){ R.appeals++; if (e[5]){ R.appealsAsked++; R.consults.appeal++; consulted = true; } } else if (e[0]===1){ R.consults.penalty++; consulted = true; } else if (e[0]===2){ R.consults.red++; consulted = true; } else if (e[0]===3){ R.consults[e[4]? 'nogoal' : 'goal']++; consulted = true; } else if (e[0]===4){ R.confront++; if (e[5]) R.confrontSecond++; } }
      if (consulted) R.matchesWithConsult++;
      const reds = m.cards.filter(c => c.type==='R').length, tied = new Set((m.stats.sp || []).filter(e => e[9] >= 0).map(e => e[9])); R.reds += reds; m.cards.forEach((c, j) => { if (c.type==='R' && tied.has(j)) R.redsSetPiece++; });
      if (reds){ R.redMatches++; if (dr.some(e => e[0]===4)) R.confrontMatches++; }
      let cap; try { cap = MD.capture(st, m, st.lastWeekInfo); } catch(err){ R.uncaptured++; continue; }   // (a match the viewer cannot build: Stage Q, Q8)
      MD.STYLE.db = true; const p = MD.withTimeline(JSON.parse(JSON.stringify(cap))); const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS); R.viewOn += map.realDuration;
      for (const e of p.events){ if (e.type===EV.APPEAL && !e.consulted && inWin(map.segs, e.fallAt)) R.appealShown++; if (e.type===EV.CONSULT && inWin(map.segs, e.decideAt)) R.consultShown++; if (e.type===EV.CONFRONTATION && inWin(map.segs, e.startAt + 2)) R.confrontShown++; }
      MD.STYLE.db = false; const q = MD.withTimeline(JSON.parse(JSON.stringify(cap))); R.viewOff += MD.buildTimeMap(q, MD.PLAYBACK_DEFAULTS).realDuration; MD.STYLE.db = true; } }
  E.CFG.SUBS.on = false; out.push(R);
  const n = R.matches, f = x => x.toFixed(2), c = R.consults, cons = c.penalty + c.red + c.goal + c.nogoal + c.appeal;
  console.log(`seed ${seed} (${WEEKS} weeks, rules ${SUBS? 'on' : 'off'}): ${n} matches. Recorded: a consultation in one match in ${f(n/Math.max(1, R.matchesWithConsult))} (${cons}: ${c.penalty} before a penalty, ${c.red} before a red card, ${c.goal} a goal that stood, ${c.nogoal} a goal disallowed, ${c.appeal} an appeal turned down); penalty appeals turned down ${f(R.appeals/n)} a match; confrontations in ${R.confrontMatches} of the ${R.redMatches} matches with a red card (${(100*R.confrontMatches/Math.max(1, R.redMatches)).toFixed(0)}%; ${R.confrontSecond} of ${R.confront} before a second yellow; ${R.redsSetPiece} of ${R.reds} red cards were a set piece's, with neither).`);
  console.log(`   Shown in the highlights: appeals not asked about ${f(R.appealShown/n)} a match (${(100*R.appealShown/Math.max(1, R.appeals - R.appealsAsked)).toFixed(0)}%), consultations ${R.consultShown} of ${cons}, confrontations ${R.confrontShown} of ${R.confront}. Watching: ${f(R.viewOn/n)} s a match with D-b, ${f(R.viewOff/n)} s without (${f((R.viewOn - R.viewOff)/n)} s more, ${(100*(R.viewOn - R.viewOff)/R.viewOff).toFixed(1)}%).${R.uncaptured? ` (${R.uncaptured} match(es) the viewer could not build, left out of the shown and watching figures.)` : ''}`); }
const j = arg('json', ''); if (j) fs.writeFileSync(j, JSON.stringify(out, null, 1));
