// Stage Q, Q8 (D-a, 9 December 2026; checked after John's message of 10 December 2026): the exact example of the match viewer, with
// the substitution rules on, failing to draw a match. A new game (seed 1994, gameId freq-1994, one manager) with CFG.SUBS.on; the 42nd
// week plays the last week of season 1 and turns the season, removing the players who leave the game; the week's match Arsenal v
// Manchester City is then captured. It prints who is missing, that they are in the match record with their minutes, and that the
// match is drawn when they are put back for the picture alone (the game itself is not changed: they are taken out again).
//   node tools/q8-repro.js
const R=require('path').join(__dirname, '..'); const E=require(R+'/engine.js'); globalThis.Engine=E; for (const f of ['schema','capture','trajectories','behaviour','interactions','timeline']) { try{ require(R+'/src/matchday/'+f+'.js'); }catch(e){} } const MD=globalThis.Matchday;
E.CFG.SUBS.on=true; const st=E.newGame({seed:1994,managers:['Probe'],gameId:'freq-1994'});
for (let w=0; w<42; w++){ const before = Object.assign({}, st.players); const ms=E.advanceWeek(st); if (st.gameOver){ st.gameOver=null; st.sackOffer=null; }
  if (w<41) continue;
  let bad=0, ok=0;
  for (const m of ms){ if (!m.stats) continue; try { MD.capture(st, m, st.lastWeekInfo); ok++; } catch(e){ bad++;
    const ids = new Set(); for (const log of m.S.slots) for (const e of log) for (const v of e[1]) ids.add(v[0]); for (const s of m.S.bench||[]) for (const id of s) ids.add(id);
    const gone = [...ids].filter(id => !st.players[id]);
    console.log('FAIL', m.home.name, 'v', m.away.name, 'season', st.season-1, 'week 42 of season', st.season-1, 'comp', m.comp||'league', 'missing ids', gone.map(id => id+':'+before[id].name+' age '+before[id].age+' club before '+before[id].club+' (now '+(before[id].club)+')'));
    const inRows = gone.map(id => m.stats.r.some(r => r[0]===id)), inSpans = gone.map(id => !!m.S.spans[id]);
    console.log('  in the match record rows:', inRows, 'with minutes on the pitch (spans):', gone.map(id=>m.S.spans[id]), 'result', m.gH+'-'+m.gA, 'scorers', m.scorers.length, 'sp/os events', (m.stats.sp||[]).length, (m.stats.os||[]).length);
    for (const id of gone) st.players[id] = before[id];
    try { const pr = MD.capture(st, m, st.lastWeekInfo); console.log('  with the departed player(s) restored only for the picture: capture OK,', pr.players.length, 'players'); } catch(e2){ console.log('  still fails', e2.message); }
    for (const id of gone) delete st.players[id];
  } }
  console.log('week 42 of season 1: matches captured', ok, 'failed', bad);
}
