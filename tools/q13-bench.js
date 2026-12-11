'use strict';
// Q13 (John, 11 December 2026, 17:00): measure the named-bench correction (CFG.SUBS.FILL_BENCH) against the approved rules-on
// baseline before it is adopted. The approved baseline is played by computer managers, who always use the assistant's bench, so
// the correction cannot move it (shown separately: the rules-on fingerprints and tools/subs-balance.js are identical with the
// switch on). What it does change is a manager who names his bench. This plays games with four managers, each naming his two
// substitutes (the assistant's choice at that moment) at the start of every season and then leaving them, and taking no action at
// half-time; the same seeds with the switch off and on. It reports, for the managers' clubs: the bench at kick-off (two, one,
// none), stand-ins, planned-change and record checks, substitutions and injury changes, goals, points; and for the whole league
// the approved baseline's measures (goals a match, home, draw and away, injuries a match).
//   node tools/q13-bench.js [--seeds 12] [--seasons 2] [--first 1]
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0? +process.argv[i + 1] : d; };
const SEEDS = arg('seeds', 12), SEASONS = arg('seasons', 2), FIRST = arg('first', 1);
function play(fill){
  E.CFG.SUBS.on = true; E.CFG.SUBS.FILL_BENCH = fill;
  const R = { matches: 0, home: 0, draw: 0, away: 0, goals: 0, injuries: 0,
    mine: { matches: 0, bench: [0, 0, 0], standIns: 0, standInsOn: 0, changes: 0, injuryChanges: 0, injuriesShort: 0, gf: 0, ga: 0, pts: 0, strangers: 0 } };
  for (let seed = FIRST; seed < FIRST + SEEDS; seed++){
    const st = E.newGame({ seed, managers: ['A', 'B', 'C', 'D'], gameId: 'q13-' + seed }); let season = null;
    const humans = () => st.managers.map(g => st.clubs[g.userClub]);
    for (let w = 0; w < 46*SEASONS + 4; w++){
      if (st.season !== season){ season = st.season; if (season > SEASONS) break;
        for (const c of humans()){ const xi = E.buildXI(st, c, [], c.formation); c.subsPlan = Object.assign({}, c.subsPlan || {}, { bench: E.autoBench(st, c, xi).map(p => p.id), planned: [] }); } }
      const mine = new Set(humans().map(c => c.id));
      // what each manager's club will take into the match, as the engine sees it now (for the stand-ins)
      const pre = {}; if (fill) for (const c of humans()){ const b = E.subsBenchFor(st, c, E.buildXI(st, c, [], c.formation), c.subsPlan.bench); pre[c.id] = b.fill.map(f => f.p.id); }
      E.subsWeekStart(st);
      for (let p = E.subsWeekPending(st); p.length; p = E.subsWeekPending(st)) for (const q of p) E.subsWeekDecide(st, q.mgr, [{ i: q.i, s: q.s, d: null }]);
      const ms = E.subsWeekContinue(st, true) || []; if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
      for (const m of ms){ R.matches++; R.goals += m.gH + m.gA; R[m.gH > m.gA? 'home' : m.gH === m.gA? 'draw' : 'away']++; R.injuries += (m.injuries || []).length;
        if (!m.S) continue;
        [[m.home, 0, m.gH, m.gA], [m.away, 1, m.gA, m.gH]].forEach(([c, s, f, a]) => { if (!mine.has(c.id)) return; const M = R.mine; M.matches++;
          const bench = (m.S.bench && m.S.bench[s]) || []; M.bench[Math.min(2, bench.length)]++; M.gf += f; M.ga += a; M.pts += f > a? 3 : f === a? 1 : 0;
          for (const id of bench){ const p = st.players[id]; if (p && p.club !== c.id) M.strangers++; }
          const st0 = pre[c.id] || []; M.standIns += bench.filter(id => st0.includes(id)).length;
          const ch = (m.S.changes && m.S.changes[s]) || []; M.changes += ch.length; M.injuryChanges += ch.filter(x => x.why === 'injury' || x.injury).length;
          M.standInsOn += ch.filter(x => st0.includes(x.on)).length;
          const inj = (m.injuries || []).filter(p => p && p.club === c.id).length; M.injuriesShort += Math.max(0, inj - ch.filter(x => x.why === 'injury' || x.injury).length); }); }
    }
  }
  E.CFG.SUBS.FILL_BENCH = false; return R;
}
const fmt = (R, label) => { const M = R.mine, n = M.matches || 1, pc = x => (100*x/n).toFixed(2) + '%';
  console.log(`${label}`);
  console.log(`  whole league: ${R.matches} matches; goals a match ${(R.goals/R.matches).toFixed(3)}; home / draw / away ${(100*R.home/R.matches).toFixed(1)} / ${(100*R.draw/R.matches).toFixed(1)} / ${(100*R.away/R.matches).toFixed(1)}%; injuries a match ${(R.injuries/R.matches).toFixed(3)}`);
  console.log(`  managers' clubs: ${M.matches} matches; bench at kick-off: two ${pc(M.bench[2])}, one ${pc(M.bench[1])}, none ${pc(M.bench[0])}; stand-ins named ${M.standIns}, of whom came on ${M.standInsOn}`);
  console.log(`    substitutions a match ${(M.changes/n).toFixed(3)} (for injuries ${(M.injuryChanges/n).toFixed(3)}); injuries left uncovered ${M.injuriesShort}; goals for ${(M.gf/n).toFixed(3)}, against ${(M.ga/n).toFixed(3)}; points a match ${(M.pts/n).toFixed(3)}`);
  console.log(`    a bench man belonging to another club: ${M.strangers}`); return M; };
const off = play(false), on = play(true);
fmt(off, 'switch OFF (as the engine is today)'); fmt(on, 'switch ON (the proposed correction)');
const n = on.mine.matches; console.log(`difference for the managers' clubs: points a match ${((on.mine.pts - off.mine.pts)/n).toFixed(3)} (${((on.mine.pts - off.mine.pts)/n*46).toFixed(2)} over a 46-match season); goals for ${((on.mine.gf - off.mine.gf)/n).toFixed(3)}, against ${((on.mine.ga - off.mine.ga)/n).toFixed(3)}`);
