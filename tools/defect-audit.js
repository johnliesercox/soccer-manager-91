#!/usr/bin/env node
'use strict';
// How often the three rare blemishes of the play between the official moments are drawn (MATCHDAY-BACKLOG.md, section 1,
// cured in Milestone 4 Stage A2), counted over many matches so that "rare" and "gone" are numbers:
//   A  a corner given and never taken: the whistle (or a booking) comes first
//   B  a goal kick placed and, in the same second, the keeper drawn off his spot losing the ball
//   C  a corner taker who is not at the ball when he kicks it (he was named for a flag he could not reach in time)
// A and B are read from the match's script alone; C needs the drawn scene and is measured on every corner of the matches
// given to --scene (fewer, because a scene takes longer to make).
//   node tools/defect-audit.js [--root <a checkout>] [--seeds 40] [--weeks 6] [--scene 60] [--plan default|game] [--json out.json]
// --plan default forces the default plan on both sides (the pictures with no lean); game plays the plans the game picks.
const path = require('path'), fs = require('fs');
const ROOT = path.resolve((i => i >= 0? process.argv[i + 1] : path.join(__dirname, '..'))(process.argv.indexOf('--root'))); const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;   // --root <a checkout>: count in another checkout (the Milestone 3 one, for the figures before the cure)
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT; const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const SEEDS = +opt('seeds', 40), WEEKS = +opt('weeks', 6), SCENE = +opt('scene', 60), PLAN = opt('plan', 'default'), JSONOUT = opt('json', '');
const PX = 105, PY = 68; const dm = (a, b) => Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY);
if (PLAN === 'default') globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
const T = { matches: 0, corners: 0, untaken: 0, cornerFouled: 0, goalKicks: 0, rushed: 0, sceneMatches: 0, sceneCorners: 0, takerFar: 0, takerMax: 0, givenFar: 0, givenMax: 0, cases: { A: [], B: [], C: [] } };
const ballEv = e => e.from || e.to || e.at; const isKO = e => e.type === EV.KICK_OFF || e.type === EV.SECOND_HALF || e.type === EV.ET_START;
for (let s = 0; s < SEEDS; s++){
  const st = E.newGame({ seed: 7000 + s*13, userClub: 3 });
  for (let w = 0; w < WEEKS; w++){
    const res = E.advanceWeek(st);
    for (let i = 0; i < res.length; i++){
      let p; try { p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); } catch (e) { continue; }
      T.matches++; const evs = p.events.filter(ballEv);
      for (let j = 0; j < evs.length; j++){
        const e = evs[j], nx = evs[j + 1];
        if (e.type === EV.CORNER){ T.corners++;
          if (!nx || isKO(nx)){ T.untaken++; T.cases.A.push(p.matchId + ' @' + e.matchSecond); }
          else if (nx.type === EV.FOUL || nx.type === EV.TACKLE){ T.cornerFouled++; T.cases.A.push(p.matchId + ' @' + e.matchSecond + ' then ' + nx.type); } }
        if (e.type === EV.GOAL_KICK){ T.goalKicks++;
          if (nx){ const startT = nx.from? nx.matchSecond - (nx.duration || 0) : nx.matchSecond; const dt = Math.max(0, startT - e.matchSecond); const d = dm(nx.from || nx.at, e.at);
            if (dt < 0.01 && (nx.type === EV.TACKLE || nx.type === EV.CLEARANCE || nx.type === EV.INTERCEPTION) && d > 2.5){ T.rushed++; T.cases.B.push(p.matchId + ' @' + e.matchSecond + ' ' + nx.type + ' ' + d.toFixed(1) + ' m'); } } }
      }
      if (T.sceneMatches < SCENE && evs.some(e => e.type === EV.CORNER)){
        T.sceneMatches++; const scene = MD.createScene(p); const keys = scene.keyframes;
        for (const k of keys){ if (!(k.kind === 'restart' && k.corner)) continue; const next = keys[k.idx + 1]; if (!next || next.kind !== 'launch') continue;
          T.sceneCorners++; const sK = scene.getSceneAt(next.t - 0.02); const taker = sK.players.find(q => q.id === next.carrier); if (!taker) continue;
          const d = dm(taker, sK.ball); T.takerMax = Math.max(T.takerMax, d); if (d > 1.0){ T.takerFar++; T.cases.C.push(p.matchId + ' @' + k.t + ' ' + d.toFixed(1) + ' m at the kick'); }
          // and at the moment the corner is given (the restart, when the picture cuts to the flag): the man named for it should be at the ball or a few strides off
          const sG = scene.getSceneAt(k.t); const named = sG.players.find(q => q.id === (k.carrier || next.carrier));
          if (named){ const g = dm(named, sG.ball); T.givenMax = Math.max(T.givenMax, g); if (g > 3.0){ T.givenFar++; T.cases.C.push(p.matchId + ' @' + k.t + ' ' + g.toFixed(1) + ' m when given'); } } }
      }
    }
  }
}
const per = (a, b) => a? '1 in ' + Math.round(b/a) : 'none';
console.log(`${T.matches} matches (${PLAN === 'default'? 'the default plan on both sides' : 'the plans the game picks'})`);
console.log(`A  corners given ${T.corners}: never taken (the whistle first) ${T.untaken} (${per(T.untaken, T.corners)}); followed at once by a tackle or a foul at the flag ${T.cornerFouled} (${per(T.cornerFouled, T.corners)})`);
console.log(`B  goal kicks ${T.goalKicks}: lost in the second they were placed ${T.rushed} (${per(T.rushed, T.matches)} matches)`);
console.log(`C  corners drawn ${T.sceneCorners} in ${T.sceneMatches} matches: taker more than three metres from the ball when the corner is given ${T.givenFar} (${per(T.givenFar, T.sceneCorners)}), furthest ${T.givenMax.toFixed(2)} m; more than a metre from it at the kick ${T.takerFar} (${per(T.takerFar, T.sceneCorners)}), furthest ${T.takerMax.toFixed(2)} m`);
for (const k of 'ABC') if (T.cases[k].length) console.log('  ' + k + ':', T.cases[k].slice(0, 6).join('; '));
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(T, null, 1));
