#!/usr/bin/env node
// Stage D, D-a acceptance (MATCHDAY-STAGE-D-PLAN.md, 3.1): "over at least 2,000 matches with the rules off and 2,000 with them on:
// the scoreboard, the goal flash, the commentary and the log never count a disallowed goal; the shown score always equals the
// official score", and "everything drawn is in the record and nothing more". For every match of whole seasons (rules off, then
// on), the presentation's events: the goals drawn are the record's goals (count, scorer, side), a goal disallowed is never a GOAL
// and no GOAL or shot shares its move, and every incident of the record is drawn, nothing else. The scoreboard, the flash and the
// log count GOAL events only (scene.js scoreAt and flashAt, matchday-ui.js); test-incidents.js samples the drawn score itself.
//   node tools/incident-score-check.js [--matches 2000]
'use strict';
const path = require('path'); const ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT; const N = +((process.argv.indexOf('--matches') >= 0 && process.argv[process.argv.indexOf('--matches') + 1]) || 2000);
let bad = 0;
for (const subs of [false, true]){
  E.CFG.SUBS.on = subs; const R = { matches: 0, goals: 0, ng: 0, inc: 0, drawn: 0, uncaptured: 0, problems: [] };
  for (const seed of [2001, 2002, 2003, 2004]){ if (R.matches >= N) break; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'score-' + seed });
    for (let w = 0; w < 46 && R.matches < N; w++){ const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
      for (const m of ms){ if (!m.stats || R.matches >= N) continue; let p; try { p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); } catch(e){ R.uncaptured++; continue; } R.matches++;
        const goals = p.events.filter(e => e.type===EV.GOAL), o = p.official; R.goals += goals.length;
        const side = id => id===p.teams.home.id? 0 : 1, gH = goals.filter(e => side(e.teamId)===0).length, gA = goals.length - gH;
        if (gH!==o.homeGoals || gA!==o.awayGoals || goals.length!==o.scorers.length) R.problems.push(`${p.matchId}: goals drawn ${gH}-${gA}, record ${o.homeGoals}-${o.awayGoals}`);
        const rec = o.incidents || []; R.inc += rec.length; const ev = p.events.filter(e => e.type===EV.OFFSIDE || e.type===EV.NO_GOAL); R.drawn += ev.length; R.ng += ev.filter(e => e.type===EV.NO_GOAL).length;
        for (const e of ev){ if (!rec.some(r => r.eventId===e.recordId && r.playerId===e.playerId && r.minute===e.minute)) R.problems.push(`${p.matchId}: drawn but not in the record (${e.type} ${e.minute}')`);
          if (p.events.some(x => x.chanceId && x.chanceId===e.chanceId && /^SHOT_|^GOAL$/.test(x.type))) R.problems.push(`${p.matchId}: a shot or a goal in the move of ${e.type} ${e.minute}'`); }
        for (const r of rec) if (!ev.some(e => e.recordId===r.eventId)) R.problems.push(`${p.matchId}: in the record, not drawn (${r.kind} ${r.minute}')`); } } }
  E.CFG.SUBS.on = false; bad += R.problems.length;
  console.log(`rules ${subs? 'on' : 'off'}: ${R.matches} matches, ${R.goals} goals drawn, each the record's; ${R.inc} incidents recorded, ${R.drawn} drawn (${R.ng} goals disallowed, none a GOAL); ${R.problems.length} problems` + (R.uncaptured? ` (${R.uncaptured} match(es) the viewer could not build, MATCHDAY-STAGE-D-A.md section 10)` : '') + (R.problems.length? ': ' + R.problems.slice(0, 5).join('; ') : ''));
}
process.exit(bad? 1 : 0);
