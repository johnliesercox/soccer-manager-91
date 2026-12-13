'use strict';
// Stage Q, Q-b2, Q2 (John, 7, 11 and 13 December 2026): "Please ensure corners result from a believable save, block, deflection or
// clearance, with the relevant player visibly making the final contact. The ball should cross the goal line where the contact
// actually sends it, rather than automatically travelling towards the corner flag."
//
//   node test-corners.js
//
// At the Q-b1 closeout (tools/qb2-baseline.js) nine corners in ten followed a "deflection" that no player made, the ball then ran
// thirty metres by itself to the corner flag, and some corners were given after a clearance that had first gone thirty or forty
// metres upfield. This suite follows every corner in a sample of drawn matches (substitution rules off and on) and holds that:
//   1. every corner's last contact is a named man of the defending side: its goalkeeper (a save pushed behind, a hand to a rebound,
//      a tip over the bar) or a defender (a block, a header, a clearance off the line), and he is there, at the ball, as he makes it;
//   2. the ball goes out over the goal line where that contact sends it: within 20 m of where the contact was made, wide of the post
//      (or over the bar, tipped over), and never at the flag;
//   3. it does not travel to the flag by itself: from going out until the picture cuts to the corner it lies behind the goal line;
//   4. the corner is a cut to the flag with the ball in the taker's hands; he puts it down in the quadrant and takes it from there;
//      at that cut the men with a place at the corner are in it (the box filled, the keeper on his line), nobody else is moved, nobody
//      is put on a kick-off spot, and whoever the corner is played to is there to meet it (found by the highlights suite's header
//      check on 13 December 2026: the first version used the kick-off's cut, which lines both sides up in their own halves);
//   5. no corner is given after a ball that went out more than 20 m from the goal line it crossed;
//   6. with Q-b2 off the Q-b1 picture is there (the ball runs to the flag), so the switch still gives it.
const path = require('path'), ROOT = __dirname;
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, PX = 105, PY = 68, POST = 3.66;
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else fails++; console.log((c? 'ok   ' : 'FAIL ') + m); };

function sample(matches){
  const caps = [];
  for (const [subs, seed] of [[false, 3201], [true, 3202]]){
    E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'cn-' + seed }); let n = 0;
    for (let w = 0; w < 30 && n < matches/2; w++){ const ms = E.advanceWeek(st); for (const m of ms){ if (n >= matches/2) break; let c; try { c = MD.capture(st, m, st.lastWeekInfo); } catch (e){ continue; } caps.push(c); n++; } } }
  E.CFG.SUBS.on = false; return caps;
}
function follow(caps){
  const R = { corners: 0, noContact: 0, notDefender: 0, contactFar: 0, worstContact: 0, kinds: {}, atFlag: 0, insidePost: 0, legMax: 0, legOver: 0, farOut: 0, moved: 0, notBehind: 0, notCut: 0, notInHands: 0, notPlaced: 0, jumped: 0, worstJump: 0, offPlace: 0, placed: 0, met: 0, metFar: 0, worstMet: 0, overBar: 0, overUnder: 0, minFromFlag: 99 };
  for (const cap of caps){ const p = MD.withTimeline(JSON.parse(JSON.stringify(cap))), sc = MD.createScene(p), evs = p.events, byId = {}; for (const q of p.players) byId[q.id] = q;
    for (let i = 0; i < evs.length; i++){ const e = evs[i]; if (e.type!==EV.CORNER) continue; R.corners++;
      // the last ball event before it: the one that put the ball out
      let j = i - 1; while (j >= 0 && !(evs[j].from && evs[j].to && evs[j].duration)) j--; const o = evs[j]; if (!o){ R.noContact++; continue; }
      const gx = e.at.x > 0.5? 1 : 0, who = o.byId || o.keeperId || o.playerId || null, man = who? byId[who] : null;
      const kind = o.type + (o.over? ' (tipped over)' : o.technique==='header'? ' (header)' : o.type===EV.CLEARANCE? ' (kick)' : o.byId && man && man.role==='GK'? ' (the goalkeeper)' : o.byId? ' (a block)' : ''); R.kinds[kind] = (R.kinds[kind] || 0) + 1;
      if (!man) R.noContact++; else if (man.teamId===e.teamId) R.notDefender++;
      // he is at the ball as he makes the contact
      const t0 = o.matchSecond - o.duration;
      if (man){ const s0 = sc.getSceneAt(t0), q = s0.players.find(x => x.id===man.id), d = q? Math.hypot((q.x - o.from.x)*PX, (q.y - o.from.y)*PY) : 99; if (d > R.worstContact) R.worstContact = d; if (d > 2.5) R.contactFar++; }
      // where it goes out
      const leg = Math.hypot((o.to.x - o.from.x)*PX, (o.to.y - o.from.y)*PY), wide = Math.abs(o.to.y - 0.5)*PY - POST, fromFlag = Math.hypot((o.to.x - e.at.x)*PX, (o.to.y - e.at.y)*PY), out = Math.abs(o.from.x - gx)*PX;
      if (leg > R.legMax) R.legMax = leg; if (leg > 20) R.legOver++; if (out > 20) R.farOut++; if (fromFlag < R.minFromFlag) R.minFromFlag = fromFlag; if (fromFlag < 5) R.atFlag++;
      if (o.over){ R.overBar++; if (!((o.to.z || 0)*3 > 2.44)) R.overUnder++; } else if (wide < 1) R.insidePost++;
      // between going out and the cut it lies behind the line, and does not make for the flag
      const cutAt = sc.cutTimes.find(c => c > o.matchSecond && c <= e.matchSecond + 0.01);
      if (cutAt===undefined){ R.notCut++; continue; }
      const b1 = sc.getSceneAt(Math.min(cutAt - 0.2, o.matchSecond + 1.2)).ball, b2 = sc.getSceneAt(cutAt - 0.1).ball;
      if (Math.hypot((b1.x - b2.x)*PX, (b1.y - b2.y)*PY) > 0.5) R.moved++;
      if (!(gx? b2.x > 1 : b2.x < 0)) R.notBehind++;
      // after the cut: in his hands, then on its spot
      const b3 = sc.getSceneAt(cutAt + 0.15).ball, b4 = sc.getSceneAt(e.matchSecond + 0.3).ball;
      if (!b3.carried) R.notInHands++; if (b4.carried || Math.hypot((b4.x - e.at.x)*PX, (b4.y - e.at.y)*PY) > 0.6 || (b4.z || 0) > 0.02) R.notPlaced++;
      // at the cut: the men with a place at the corner are in it, and nobody else is moved
      const win = sc.windows.find(w => w.kind==='corner' && w.from <= cutAt && w.to >= cutAt), sA = sc.getSceneAt(cutAt - 0.15), sB = sc.getSceneAt(cutAt + 0.15);
      for (const q of sB.players){ const a = sA.players.find(x => x.id===q.id); if (!a) continue; const tg = win && win.targets[q.id];
        if (tg){ R.placed++; if (Math.hypot((q.x - tg.x)*PX, (q.y - tg.y)*PY) > 1.5) R.offPlace++; }
        else { const d = Math.hypot((q.x - a.x)*PX, (q.y - a.y)*PY); if (d > R.worstJump) R.worstJump = d; if (d > 3) R.jumped++; } }
      // and whoever it is played to is there to meet it
      const kick = evs.slice(i + 1, i + 3).find(x => x.from && x.duration && x.playerId===e.playerId);
      if (kick && kick.toPlayerId){ const sM = sc.getSceneAt(kick.matchSecond), q = sM.players.find(x => x.id===kick.toPlayerId), d = q? Math.hypot((q.x - sM.ball.x)*PX, (q.y - sM.ball.y)*PY) : 99; R.met++; if (d > R.worstMet) R.worstMet = d; if (d > 3) R.metFar++; }
    } }
  return R;
}
const caps = sample(60), R = follow(caps);
console.log(`(${caps.length} matches, rules off and on: ${R.corners} corners: ${Object.entries(R.kinds).map(([k, n]) => k + ' ' + n).join(', ')})`);
ok(R.corners > 40 && R.noContact===0 && R.notDefender===0, `1. every corner's last contact is a named man of the defending side (no man ${R.noContact}, a man of the side given the corner ${R.notDefender}, of ${R.corners})`);
ok(R.contactFar===0, `   and he is at the ball as he makes it (the furthest ${R.worstContact.toFixed(2)} m)`);
ok(R.legOver===0 && R.insidePost===0 && R.atFlag===0 && R.overUnder===0, `2. the ball goes out where his contact sends it: within 20 m (the longest ${R.legMax.toFixed(1)} m), wide of the post by a metre or more or tipped over the bar (${R.overBar}), never at the flag (the nearest to it ${R.minFromFlag.toFixed(1)} m)`);
ok(R.notCut===0 && R.moved===0 && R.notBehind===0, `3. it does not travel to the flag: until the picture cuts to the corner it lies behind the goal line (moved ${R.moved}, not behind the line ${R.notBehind}, no cut ${R.notCut})`);
ok(R.notInHands===0 && R.notPlaced===0, `4. at the cut the taker has it in his hands, and he puts it down in the quadrant before he takes it (not in his hands ${R.notInHands}, not on its spot ${R.notPlaced})`);
ok(R.placed > R.corners*8 && R.offPlace===0 && R.jumped===0, `   at that cut the men with a place at the corner are in it (${R.placed} places, ${R.offPlace} not taken) and nobody else is moved (the most ${R.worstJump.toFixed(2)} m in 0.3 seconds)`);
ok(R.met > 20 && R.metFar===0, `   and whoever the corner is played to is there to meet it (${R.met} corners, the furthest ${R.worstMet.toFixed(2)} m from the ball as it arrives)`);
ok(R.farOut===0, `5. no corner follows a contact more than 20 m from the goal line (${R.farOut})`);
{ MD.STYLE.qb2 = false; let run = 0, n = 0, noMan = 0; for (const cap of caps.slice(0, 20)){ const p = MD.withTimeline(JSON.parse(JSON.stringify(cap))), evs = p.events;
    for (let i = 0; i < evs.length; i++){ if (evs[i].type!==EV.CORNER) continue; let j = i - 1; while (j >= 0 && !(evs[j].from && evs[j].to && evs[j].duration)) j--; const o = evs[j]; if (!o) continue; n++;
      if (Math.hypot((o.to.x - evs[i].at.x)*PX, (o.to.y - evs[i].at.y)*PY) < 1) run++; if (!(o.byId || o.keeperId || o.playerId)) noMan++; } }
  delete MD.STYLE.qb2;
  ok(n > 10 && run===n && noMan > n/2, `6. with Q-b2 off the Q-b1 picture is there: the ball runs to the flag (${run} of ${n} corners), most after a deflection nobody makes (${noMan}); so the switch still gives it`); }
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
