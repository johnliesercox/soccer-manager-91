// Milestone 4, stage B3 (5 December 2026): penalties in the match viewer.
//
//   node test-penalties.js
//
// What John asked for (5 December 2026, 17:13), checked against the match record the engine wrote (B1's, not changed here):
//   1. Every recorded penalty is shown, whatever came of it, as the record has it: the foul in the area by the man it names (the
//      goalkeeper, or a handball, when it says so), on the man it names, where it says; the card with it; the taker; where the
//      kick went and which way the goalkeeper went. A goal is the official goal, on its second, and is not shown again.
//   2. Fouls, cards and restarts are consistent (John's Galaxy observation of 5 December: a goalkeeper booked for a foul inside
//      his own area, and an ordinary free kick taken there). A foul inside the offending side's own area is always a penalty.
//   3. No penalty is shown as a shot or goal from open play, and the shot budgets hold.
//   4. The laws of 1991 (Law XIV): the ball on the spot; everyone but the taker and the goalkeeper outside the area and ten yards
//      from the spot until it is struck; the goalkeeper on his line. The taker places the ball and goes back to his run-up.
//   5. The highlights always hold every penalty, from the foul to what came of the kick.
//   6. The camera keeps the taker, the ball, the goalkeeper and the goal in view on a phone (the wider camera when it must).
//   7. Variety: how it is struck, the run-up, the wait (longer when it matters).
//   8. The developer-only penalty review is in a development build and nowhere else.
//   9. With B3 off the viewer is as it was at B2 (no penalty is staged).
'use strict';
const path = require('path'), fs = require('fs');
const A = require('./tools/ball-audit.js');
const { checkMatch } = require('./tools/penalty-check.js');
const MD = globalThis.Matchday, EV = MD.EVENT;
let passes = 0, fails = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const PX = 105, PY = 68, d = (q, b) => Math.hypot((q.x - b.x)*PX, (q.y - b.y)*PY);

const pres = A.matches(1991, 160).concat(A.matches(7, 60));
console.log('1-3. the record, the fouls, the shots');
const kicks = [], errors = [];
for (const p of pres){ const r = checkMatch(p); errors.push(...r.errors); kicks.push(...r.kicks); }
const recorded = pres.reduce((n, p) => n + (p.official.setPieces || []).filter(e => e.kind === 'pen').length, 0);
ok(errors.length === 0, `${pres.length} matches, ${kicks.length} penalties: each staged once as the record has it (the foul, the man, the place, the card, the taker, where it went, the goalkeeper's dive), a goal only as its official goal, the shot budgets kept, no foul in an area without a penalty (${errors.length} errors${errors.length? ': ' + errors.slice(0, 3).join(' | ') : ''})`);
ok(recorded === kicks.length && kicks.length > 40, `every recorded penalty is staged (${kicks.length} of ${recorded})`);
const outs = new Set(kicks.map(k => k.outcome)), whys = new Set(kicks.map(k => k.why));
ok(['goal', 'saved', 'wide'].every(k => outs.has(k)) && ['foul', 'handball'].every(k => whys.has(k)), 'the sample has goals, saves and misses, given for fouls and for handball: ' + [...outs].join(', ') + '; ' + [...whys].join(', '));
ok(kicks.some(k => k.card) && kicks.filter(k => k.card).every(k => k.cardGap > 0 && k.cardGap <= 4), `a card the record ties to a penalty is shown with the foul, before the kick (${kicks.filter(k => k.card).length} cards)`);
{ // the goalkeeper's foul (rare: about one penalty in fifty), from a longer search of the record alone
  const big = A.matches(1991, 700); const dinks = big.reduce((n, p) => n + p.events.filter(e => e.type === EV.PENALTY && e.pen && e.pen.style === 'dink').length, 0);
  ok(dinks >= 3, `now and then one is chipped softly down the middle as the goalkeeper dives (${dinks} in 700 matches)`);
  const more = big.filter(p => (p.official.setPieces || []).some(e => e.kind === 'pen' && e.why === 'keeper'));
  let n = 0, bad = []; for (const p of more){ const r = checkMatch(p); bad.push(...r.errors); n += r.kicks.filter(k => k.why === 'keeper').length; }
  ok(n >= 2 && bad.length === 0, `a penalty given for the goalkeeper's foul is shown with the goalkeeper bringing his man down in the area (${n} in ${more.length} matches${bad.length? ': ' + bad[0] : ''})`);
}
{ // John's observation: a goalkeeper booked inside his own area and an ordinary free kick. Every booked goalkeeper's foul is either
  // a penalty's or drawn outside his area, and every foul inside an area is followed by a penalty
  let gkCards = 0, gkBad = 0, inArea = 0, inAreaPen = 0;
  for (const p of pres){ for (const c of p.events.filter(e => e.type === EV.CARD)){ const pl = p.players.find(z => z.id === c.playerId); if (!pl || pl.role !== 'GK') continue; gkCards++;
      const f = p.events.filter(e => e.type === EV.FOUL && e.playerId === c.playerId && e.matchSecond <= c.matchSecond && c.matchSecond - e.matchSecond < 8).pop(); if (!f) continue;
      const gx = MD.attackDir(p, c.teamId, f.matchSecond) === 1? 0 : 1; const inside = Math.abs(f.at.x - gx)*PX < 16.5 && Math.abs(f.at.y - 0.5)*PY < 20.16;
      if (inside && f.setPiece !== 'pen') gkBad++; }
    for (const f of p.events.filter(e => e.type === EV.FOUL && e.at)){ const gx = MD.attackDir(p, f.teamId, f.matchSecond) === 1? 0 : 1; if (Math.abs(f.at.x - gx)*PX < 16.5 && Math.abs(f.at.y - 0.5)*PY < 20.16){ inArea++;
      const cons = p.events.find(e => e.type === EV.CONSULT && e.subject === 'penalty' && e.startAt > f.matchSecond && e.startAt < f.matchSecond + 12);   // (Stage D, D-b, a justified change: a penalty given after the referee consulted his linesman follows the consultation's decision)
      const pk = p.events.find(e => e.type === EV.PENALTY && e.matchSecond > (cons? cons.decideAt : f.matchSecond) && e.matchSecond < (cons? cons.decideAt : f.matchSecond) + 3); if (pk && f.setPiece === 'pen') inAreaPen++; } } }
  ok(gkBad === 0 && inArea === inAreaPen && inArea > 40, `John's Galaxy observation is resolved: every foul inside a penalty area (${inArea}) is followed by the penalty, and no booked goalkeeper (${gkCards}) is shown fouling inside his area without one`);
  const after = []; for (const p of pres) for (const g of p.events.filter(e => e.type === EV.PENALTY)){ const nx = p.events.find(e => e.matchSecond > g.matchSecond && (e.type === EV.FREE_KICK || e.type === EV.PASS || e.type === EV.CROSS) && e.matchSecond < g.kickAt); if (nx) after.push(nx.type); }
  ok(after.length === 0, `no free kick or pass is played between a penalty being given and its kick (${after.length})`);
}

console.log('4. the laws of 1991');
{ let n = 0, placeFar = 0, runFar = 0, keeperOff = 0, inArea = 0, near = 0, ballOff = 0, samples = 0;
  for (const p of pres.slice(0, 100)){ if (!p.events.some(e => e.type === EV.PENALTY)) continue; const sc = MD.createScene(p);
    for (const g of p.events.filter(e => e.type === EV.PENALTY)){ const ws = sc.windows.filter(w => w.kind === 'penalty' && w.fk.eventId === g.id); if (!ws.length) continue; n++;
      const f = ws[0].fk, place = ws.find(w => w.phase === 'place'), wait = ws.find(w => w.phase === 'wait');
      { const s = sc.getSceneAt(place.from + 0.4); if (d(s.players.find(q => q.id === f.taker), f.ball) > 1.3) placeFar++; }
      { const s = sc.getSceneAt(wait.to - 0.05); if (d(s.players.find(q => q.id === f.taker), wait.targets[f.taker]) > 0.3) runFar++; }
      for (let t = place.from; t <= f.kickAt; t += 0.25){ const s = sc.getSceneAt(t); samples++;
        if (f.keeper && Math.abs(s.players.find(q => q.id === f.keeper).x - f.gx)*PX > 0.6) keeperOff++;
        for (const q of s.players){ if (q.id === f.taker || q.id === f.keeper || q.sentOff) continue; if (Math.abs(q.x - f.gx)*PX < 16.5 && Math.abs(q.y - 0.5)*PY < 20.16) inArea++; if (d(q, f.ball) < 9.15) near++; }
        if (t >= place.to + 0.05 && d(s.ball, f.ball) > 0.05) ballOff++; } } }
  ok(n > 15 && inArea === 0 && near === 0, `from the ball being placed to the kick, nobody but the taker and the goalkeeper is in the area or within ten yards of the spot (${n} penalties, ${samples} moments)`);
  ok(keeperOff === 0, `the goalkeeper is on his line until it is struck (${keeperOff} moments off it)`);
  ok(ballOff === 0, `once placed, the ball stays on the spot until it is struck (${ballOff})`);
  ok(placeFar === 0 && runFar === 0, `the taker is at the spot as he places the ball, and at the end of his run-up when the whistle goes (${placeFar} and ${runFar} not)`);
}

console.log('5. the highlights');
{ let n = 0, shown = 0;
  for (const p of pres.slice(0, 120)) for (const g of p.events.filter(e => e.type === EV.PENALTY)){ n++; const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS);
    const f = p.events.filter(e => e.type === EV.FOUL && e.setPiece === 'pen' && e.matchSecond < g.matchSecond && g.matchSecond - e.matchSecond < 20).pop(), k = p.events.find(e => e.setPiece === 'pen' && e.matchSecond > g.matchSecond && e.duration);
    if (f && k && map.segs.some(s => !s.ff && s.a <= f.matchSecond - 1 && s.b >= k.matchSecond + 1)) shown++; }
  // (Stage D, D-b, a justified change: a penalty given after the referee consulted his linesman is given some fourteen seconds after its foul, so the foul is the latest penalty foul before it, within twenty seconds, rather than within three)
  ok(n > 20 && shown === n, `every penalty is in the highlights, from before the foul to after the kick, whatever came of it (${shown} of ${n})`);
}

console.log('6. the camera');
{ require('./src/matchday/renderers/iso-camera.js'); const PR = MD.iso.projection, CAM = MD.iso.camera;
  const vis = (pt, cam, w, h) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, pt.z||0, cam); return s.sx >= 0 && s.sx <= w && s.sy >= 0 && s.sy <= h; };
  for (const [W, H, cp, wp, name] of [[366, 411, 16, 12, 'a 390 x 664 phone'], [820, 203, 24, 16, 'a phone on its side']]){ let wait = 0, all = 0;
    for (const p of pres.slice(0, 80)){ if (!p.events.some(e => e.type === EV.PENALTY)) continue; const sc = MD.createScene(p);
      for (const g of p.events.filter(e => e.type === EV.PENALTY)){ const ws = sc.windows.filter(w => w.kind === 'penalty' && w.fk.eventId === g.id); if (!ws.length) continue; const f = ws[0].fk; const st = { anim: {} }; let first = true; const seg = { a: ws[0].from - 1, b: f.arriveAt + 2 };
        for (let t = ws[0].from - 1; t <= f.kickAt; t += 1/15){ const s = sc.getSceneAt(t); const base = CAM.chooseP(st, s, seg, W, H, cp, wp, first); const z = CAM.fkZoom(s, base, W, H); const cam = CAM.update(st, s, W, H, 'follow', 1/15, first, z? z.P : base, true); first = false;
          if (t < f.kickAt - 4) continue; wait++; const at = id => s.players.find(q => q.id === id); const posts = [0.5 - 3.66/68, 0.5 + 3.66/68].map(y => ({ x: f.gx, y, z: 2.44 }));
          if (vis(at(f.taker), cam, W, H) && vis(s.ball, cam, W, H) && (!f.keeper || vis(at(f.keeper), cam, W, H)) && posts.every(q => vis(q, cam, W, H))) all++; } } }
    ok(wait > 0 && all/wait >= 0.95, `on ${name}, the taker, the ball, the goalkeeper and both posts are in view through the last four seconds before the kick (${(100*all/Math.max(1, wait)).toFixed(1)}%)`); }
}

console.log('7. variety');
{ const styles = new Set(kicks.map(k => k.style)), waits = kicks.map(k => k.wait); const tense = kicks.filter(k => k.tense), calm = kicks.filter(k => !k.tense);
  const mean = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length);
  ok(styles.size >= 2, 'struck in different ways: ' + [...styles].join(', '));
  ok(Math.max(...waits) - Math.min(...waits) >= 4 && Math.max(...waits) <= 32 && Math.min(...waits) >= 15, `from the foul to the kick: ${Math.min(...waits)} to ${Math.max(...waits)} s, never drawn out`);
  ok(tense.length > 3 && mean(tense.map(k => k.wait)) > mean(calm.map(k => k.wait)) + 2, `a penalty that matters (the last quarter of an hour, a goal in it at most) is waited for longer: ${mean(tense.map(k => k.wait)).toFixed(1)} s against ${mean(calm.map(k => k.wait)).toFixed(1)} s`);
  let runs = new Set(); for (const p of pres.slice(0, 60)){ if (!p.events.some(e => e.type === EV.PENALTY)) continue; const sc = MD.createScene(p);
    for (const w of sc.windows.filter(w => w.kind === 'penalty' && w.phase === 'wait')) runs.add(Math.round(d(w.targets[w.fk.taker], w.fk.ball))); }
  ok(runs.size >= 4, 'run-ups of ' + [...runs].sort((a, b) => a - b).join(', ') + ' metres');
}

console.log('8. the developer-only penalty review');
{ const ui = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  ok(/data-a="penreview"/.test(ui) && /\$\{reviewBuild\(\) && !multi\(\)\? `[^`]*data-a="penreview"/.test(ui) && ['penreview', 'pk-want', 'pk-why', 'pk-find'].every(a => new RegExp(`case '${a}': if \\(reviewBuild\\(\\)`).test(ui)), 'its button and every one of its actions ask for a development build first');
  const fn = ui.slice(ui.indexOf('function findSetPiece'), ui.indexOf('function findSetPiece') + 2600);
  ok(/E\.restore\(JSON\.parse\(JSON\.stringify\(st\)\)\)/.test(fn) && !/save\(\)/.test(fn), 'its friendlies are played in a copy of the game, and nothing is saved');
  const PK = eval('(' + /const pkKindOf = ([^\n]+);/.exec(ui)[1] + ')');
  ok(PK({ outcome: 'saved', aim: 1, dive: 1 }) === 'held' && PK({ outcome: 'saved', aim: 0, dive: 0 }) === 'dive-low' && PK({ outcome: 'saved', aim: 5, dive: 2 }) === 'dive-high' && PK({ outcome: 'woodwork', aim: 1 }) === 'bar' && PK({ outcome: 'wide', aim: 1 }) === 'over', 'it tells saves apart (held, diving low, diving high), the post from the bar, and wide from over');
  const ui2 = fs.readFileSync(path.join(__dirname, 'src/matchday/matchday-ui.js'), 'utf8');
  ok(/review\.kind==='pen'\? EV\.PENALTY/.test(ui2), 'the match screen finds the penalty asked for, and watches it on its own');
}

console.log('9. with B3 off');
{ const was = MD.STYLE.b3; MD.STYLE.b3 = false;
  const p = A.matches(1991, 40).find(p => (p.official.setPieces || []).some(e => e.kind === 'pen'));
  MD.STYLE.b3 = was;
  ok(p && !p.events.some(e => e.type === EV.PENALTY || e.setPiece === 'pen'), 'no penalty is staged, as at B2');
  const q = A.matches(1991, 40).find(x => x.matchId === (p && p.matchId)); const q2 = A.matches(1991, 40).find(x => x.matchId === (p && p.matchId));
  ok(q && q2 && JSON.stringify(q.events) === JSON.stringify(q2.events), 'the same match always gives the same timeline');
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails? 1 : 0);
