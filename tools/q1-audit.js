'use strict';
// Stage Q, Q-a: Q1 / V09 (John, 7 and 11 December 2026): "a player sometimes shoots and the ball appears to enter the net, but no
// goal is awarded". Is it the record or the picture?
//   A. The record against itself, over whole seasons (rules off and on): each match's score against its scorers; the league table's
//      goals against the league matches; each man's recorded goals against the scorers; points against results.
//   B. The picture against the record: every shot in the drawn matches that is not a goal, followed in the scene from the strike until
//      play moves on, and classified by where the ball went at the goal line: between the posts and under the bar (a goal that is not
//      a goal), into the side netting (beyond a post, under the bar, inside the net's depth), over or wide behind the goal, held or
//      parried before the line; a goal disallowed (D-a) is counted on its own. Also, for every such ball, whether from the game's
//      camera it is drawn inside the net (its point on the screen inside the drawn net), which is what the eye reads as "in".
//   node tools/q1-audit.js [--seasons 1] [--matches 60] [--json]
const path = require('path'), ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback','renderers/iso-projection']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, PR = MD.iso.projection, D = PR.DIM;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0? +process.argv[i + 1] : d; };
const SEASONS = arg('seasons', 1), MATCHES = arg('matches', 60), out = { record: {}, picture: {} };

// ---------- A. the record ----------
// Week by week, so the season's resets do not get in the way: each club's change in the league table must be explained by its
// matches that week (none, or the one that counted for the table), and each man's change in goals by the scorers lists.
const pts = (f, a) => f > a? 3 : f===a? 1 : 0;
for (const [subs, seed] of [[false, 1991], [false, 1992], [true, 1994]]){
  E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'q1-' + seed });
  const R = { weeks: 0, matches: 0, scoreVsScorers: 0, tableUnexplained: 0, tableChecks: 0, playerGoalsUnexplained: 0, playerChecks: 0 };
  for (let w = 0; w < 42*SEASONS + 2; w++){
    const season = st.season, tb = {}, gb = {}; for (const c of st.clubs) tb[c.id] = c.st && { ...c.st }; for (const id in st.players) gb[id] = st.players[id].goals;
    const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
    if (st.season!==season) continue;   // the week the season turns resets the table and the goals: nothing to compare
    R.weeks++; const byClub = {}, scored = {};
    for (const m of ms){ R.matches++;
      const sc = (m.scorers || []).filter(s => !s.so), h = sc.filter(s => s.side==='H').length, a = sc.filter(s => s.side==='A').length;
      if (h!==m.gH || a!==m.gA) R.scoreVsScorers++;
      for (const s of (m.scorers || [])) if (!s.so) scored[s.p.id] = (scored[s.p.id] || 0) + 1;
      (byClub[m.home.id] = byClub[m.home.id] || []).push([m.gH, m.gA]); (byClub[m.away.id] = byClub[m.away.id] || []).push([m.gA, m.gH]); }
    for (const c of st.clubs){ const b = tb[c.id], n = c.st; if (!b || !n) continue; R.tableChecks++;
      const d = { p: n.p - b.p, gf: n.gf - b.gf, ga: n.ga - b.ga, pts: n.pts - b.pts }, list = byClub[c.id] || [];
      const ok = d.p===0? (d.gf===0 && d.ga===0 && d.pts===0) : d.p===1? list.some(([f, a]) => f===d.gf && a===d.ga && pts(f, a)===d.pts) : false;
      if (!ok) R.tableUnexplained++; }
    for (const id in st.players){ if (gb[id]===undefined) continue; R.playerChecks++; if (st.players[id].goals - gb[id] !== (scored[id] || 0)) R.playerGoalsUnexplained++; }
  }
  out.record[(subs? 'rules on, seed ' : 'rules off, seed ') + seed] = R;
}
E.CFG.SUBS.on = false;

// ---------- B. the picture ----------
const POST = (D.goalW/2)/D.W, BAR = D.goalH/PR.BALL_Z_M, DEPTH = D.goalD/D.L;
const SHOT = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_POST, EV.SHOT_BLOCKED]);
const P = { shots: 0, goals: 0, disallowed: 0, disallowedInNet: 0, crossing: {}, entersGoal: {}, restsInGoal: {}, snapDrop: {}, cases: [], goalCrossing: {} };
const add = (o, k) => { o[k] = (o[k] || 0) + 1; };
// inside the goal: behind the line, between the posts, under the bar, within the net's depth (all normalised)
const inGoal = (b, gx) => Math.abs(b.x - gx) > 0.0005 && (gx? b.x > gx : b.x < gx) && Math.abs(b.x - gx) < DEPTH && Math.abs(b.y - 0.5) < POST && Math.max(0, b.z || 0) < BAR;
for (const [subs, seed] of [[false, 2001], [true, 2002]]){
  E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'q1p-' + seed }); let n = 0;
  for (let w = 0; w < 30 && n < MATCHES/2; w++){ const ms = E.advanceWeek(st); for (const m of ms){ if (n >= MATCHES/2) break; let p; try { p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); } catch(e){ continue; } n++;
    const sc = MD.createScene(p), evs = p.events;
    P.goals += evs.filter(e => e.type===EV.GOAL).length;
    for (let i = 0; i < evs.length; i++){ const e = evs[i];
      if (e.type===EV.NO_GOAL){ P.disallowed++; if (e.intoNet) P.disallowedInNet++; }
      const isGoal = e.type===EV.GOAL || (e.type===EV.NO_GOAL && e.intoNet);
      if (!(SHOT.has(e.type) || isGoal) || !e.to) continue; if (!isGoal) P.shots++;
      const next = evs.slice(i + 1).find(x => x.matchSecond > e.matchSecond + 0.2 && x.type!==EV.CROWD), t1 = Math.min((next? next.matchSecond : e.matchSecond + 4), e.matchSecond + 4);
      const gx = e.to.x > 0.5? 1 : 0, k = e.type + (e.miss? ' (' + e.miss + ')' : '');
      let prev = null, cross = null, entered = false, last = null, snap = false;
      for (let t = e.matchSecond - (e.duration || 0); t <= t1 + 1e-9; t += 1/30){ const b = sc.getSceneAt(t).ball; last = b;
        if (prev && !cross){ const was = gx? prev.x < gx : prev.x > gx, now = gx? b.x >= gx : b.x <= gx;
          if (was && now){ // the crossing, on the flight: interpolate between two flight frames, or take the flight's last frame if the next is the run-on
            const flying = b.state==='travelling' || b.inFlight; const u = flying? (gx - prev.x)/((b.x - prev.x) || 1e-9) : 0;
            cross = { dy: Math.abs(prev.y + (b.y - prev.y)*u - 0.5), z: Math.max(0, (prev.z || 0) + ((b.z || 0) - (prev.z || 0))*u) };
            if (!flying && (prev.z || 0) - (b.z || 0) > 0.15) snap = true; } }
        if (inGoal(b, gx)) entered = true; prev = b; }
      const where = !cross? 'did not reach the line' : (cross.dy < POST && cross.z < BAR)? 'crossed between the posts, under the bar' : cross.dy < POST? 'crossed over the bar' : 'crossed wide of a post';
      if (isGoal){ add(P.goalCrossing, (e.type===EV.GOAL? 'goal' : 'disallowed goal') + ': ' + where); continue; }
      add(P.crossing, k + ': ' + where); if (entered) add(P.entersGoal, k); if (last && inGoal(last, gx)) add(P.restsInGoal, k); if (snap) add(P.snapDrop, k);
      if (entered || where.startsWith('crossed between')) P.cases.push({ match: p.matchId, second: e.matchSecond, type: k, where, entered, restsInGoal: !!(last && inGoal(last, gx)), snap });
    } } }
}
E.CFG.SUBS.on = false;
out.picture = P;
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else {
  console.log('A. the record against itself'); for (const [k, r] of Object.entries(out.record)) console.log(`  ${k}: ${r.weeks} weeks, ${r.matches} matches; score not matching its scorers ${r.scoreVsScorers}; a club's table change not explained by its matches ${r.tableUnexplained} of ${r.tableChecks}; a man's goals not explained by the scorers ${r.playerGoalsUnexplained} of ${r.playerChecks}`);
  console.log(`B. the picture: ${P.shots} shots that are not goals; ${P.goals} goals; ${P.disallowed} goals disallowed (${P.disallowedInNet} of them in the net)`);
  for (const [k, n] of Object.entries(P.crossing).sort()) console.log(`  ${k}: ${n}`);
  console.log('  goals, drawn:', JSON.stringify(P.goalCrossing));
  console.log('  the ball enters the goal (behind the line, between the posts, under the bar, inside the net):', JSON.stringify(P.entersGoal));
  console.log('  ... and comes to rest there:', JSON.stringify(P.restsInGoal));
  console.log('  the ball drops to the ground in one frame as the run-on begins:', JSON.stringify(P.snapDrop));
  console.log(`  cases to look at: ${P.cases.length}`); for (const c of P.cases.slice(0, 12)) console.log('   ', JSON.stringify(c));
}
