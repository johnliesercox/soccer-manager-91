// Milestone 4, stage B2 (5 December 2026): direct free kicks in the match viewer.
//
//   node test-freekicks.js
//
// What John asked for, checked against the match record the engine wrote (the record itself is B1's and is not changed here):
//   1. Every direct free kick in the record is played, once, as the record has it: the foul by the man it names, at the place it
//      gives, the card it ties to the foul, the taker, and what came of the kick. A goal is the official goal, on its second.
//   2. Fouls, cards and restarts are consistent (John's Galaxy observation of 5 December: a goalkeeper booked for a foul inside his
//      own area, and a free kick given there). No foul is ever drawn inside the offending side's own penalty area: that would be
//      a penalty, and the record has every penalty. A booked goalkeeper is shown fouling outside his area.
//   3. The highlights: a free kick that ends in a goal, a save, the post or the bar is always shown, from the foul to what came of
//      it; one that goes wide, over or into the wall never is, but the card for its foul still is. Every open-play shot shown is
//      one of its taker's recorded shots, so no player and no side is shown with more shots than the record gives them.
//   4. The sequence: the wall stands ten yards from the ball and is formed before the kick, the taker is at the ball when he
//      strikes it, a kick that does not strike the wall never passes through a man of it, and the ball is never left hanging after
//      a save or the woodwork. Distances, angles, strikes and run-ups vary.
//   5. The goalkeeper's parry by the ball's height in the Blender style (low, waist, high), and the painted style unchanged.
//   6. The developer-only free-kick review is there in a development build and absent from a release.
//   7. The same match always gives the same timeline, and a record from before B1 (no set pieces) gives no free kick.
'use strict';
const path = require('path'), fs = require('fs');
const A = require('./tools/ball-audit.js');
const { checkMatch } = require('./tools/freekick-check.js');
const MD = globalThis.Matchday, EV = MD.EVENT, E = globalThis.Engine;
let fails = 0, passes = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const PX = 105, PY = 68, dm = (a, b) => Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY);

console.log('1. every recorded direct free kick, as the record has it (and 2. fouls, cards and restarts consistent)');
const pres = A.matches(1991, 60).concat(A.matches(7, 30));
const kicks = [], errors = [];
for (const p of pres){ const r = checkMatch(p); errors.push(...r.errors); for (const k of r.kicks) if (!k.loose) kicks.push(Object.assign({ p }, k)); }
ok(errors.length === 0, `${pres.length} matches, ${kicks.length} direct free kicks: each staged once as the record has it, no foul inside the offender's own area, no shot beyond the record (${errors.length} errors${errors.length? ': ' + errors.slice(0, 3).join(' | ') : ''})`);
const recorded = pres.reduce((n, p) => n + (p.official.setPieces || []).filter(e => e.kind === 'fk').length, 0);
ok(recorded === kicks.length && kicks.length > 80, `the record's ${recorded} direct free kicks are all staged (${kicks.length})`);
const kinds = new Set(kicks.map(k => k.outcome));
ok(['goal', 'saved', 'woodwork', 'wide', 'wall'].every(k => kinds.has(k)), 'every outcome is in the sample: ' + [...kinds].join(', '));
ok(kicks.some(k => k.card), 'free kicks with a card for the foul are in the sample (' + kicks.filter(k => k.card).length + ')');

// John's case: a goalkeeper booked. The booking's foul is made outside his area (he has come out for it).
{
  const st = E.newGame({ seed: 4242, userClub: 3 }); let found = 0, inArea = 0, n = 0;
  for (let w = 0; w < 8 && found < 6; w++){ const res = E.advanceWeek(st);
    for (const m of res){ if (found >= 6) break; const raw = JSON.parse(JSON.stringify(MD.capture(st, m, st.lastWeekInfo)));
      for (const side of ['home', 'away']){ const team = raw.teams[side].id, gk = raw.players.find(q => q.teamId === team && q.role === 'GK'); const c = raw.official.cards.find(c => c.teamId === team);
        if (!gk || !c) continue; c.playerId = gk.id; c.playerName = gk.name; for (const e of raw.official.setPieces || []) if (e.card >= 0 && raw.official.cards[e.card] === c) e.card = -1;   // his booking, not tied to a free kick
        let p; try { p = MD.withTimeline(raw); } catch (err){ continue; } n++;
        const foul = p.events.filter(e => e.type === EV.FOUL && e.playerId === gk.id).pop();
        if (foul){ found++; const gx = MD.attackDir(p, team, foul.matchSecond) === 1? 0 : 1; if (Math.abs(foul.at.x - gx) < 16.5/PX && Math.abs(foul.at.y - 0.5) < 20.16/PY) inArea++; }
        const r = checkMatch(p); if (r.errors.length) inArea += 100; break; } } }
  ok(found >= 4 && inArea === 0, `a booked goalkeeper is shown fouling outside his own penalty area (${found} bookings given to goalkeepers in ${n} matches, ${inArea} inside it)`);
}

console.log('3. the highlights');
{
  let shown = 0, hiddenOk = 0, hidden = 0, cardsShown = 0, cardsTold = 0, cards = 0, seen = 0;
  for (const p of pres.slice(0, 50)){
    const map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS); const hl = s => map.segs.some(g => !g.ff && s >= g.a - 0.01 && s <= g.b + 0.01);
    for (const g of p.events.filter(e => e.type === EV.FREE_KICK)){
      const foul = p.events.filter(e => e.type === EV.FOUL && e.matchSecond <= g.matchSecond).pop(), kick = p.events.find(e => e.setPiece === 'fk' && e.matchSecond > g.matchSecond && e.type !== EV.FOUL);
      if (g.shown !== false){ seen++; if (hl(foul.matchSecond) && hl(kick.matchSecond - kick.duration) && hl(kick.matchSecond) && hl(kick.matchSecond + 2.5)) shown++; }
      else { hidden++; const inGoalOrCard = p.events.some(e => (e.type === EV.GOAL || e.type === EV.CARD) && Math.abs(e.matchSecond - kick.matchSecond) < 45);
        if (!map.chances.some(c => c.id === kick.chanceId) && (inGoalOrCard || !hl(kick.matchSecond))) hiddenOk++; } }
    // (Stage Q, Q-b2, 13 December 2026, a justified change. John: "I'd also like routine bookings in the middle third that lead to
    // nothing meaningful to be omitted as standalone highlights. However, please ensure the manager is still clearly informed of the
    // booking" and "Straight red cards and second yellow cards resulting in a dismissal must always be shown." A card is shown, or
    // it is a booking the programme tells: a yellow card that sends nobody off, listed as told, with a notice of its own in the
    // fast-forward. The card for a free kick's foul is in that free kick's highlight when the free kick is shown.)
    for (const c of p.events.filter(e => e.type === EV.CARD)){ cards++; if (hl(c.matchSecond)) cardsShown++;
      else if (map.qb2 && c.card !== 'red' && !c.second && map.qb2.told.some(x => x.at === c.matchSecond && x.playerId === c.playerId) && map.segs.some(g => g.ff && g.notice && c.matchSecond >= g.a && c.matchSecond <= g.b)) cardsTold++; }
  }
  ok(seen > 15 && shown === seen, `every free kick that ends in a goal, a save, the post or the bar is shown from the foul to after the kick (${shown} of ${seen})`);
  ok(hidden > 20 && hiddenOk === hidden, `none that goes wide, over or into the wall is picked as a highlight (${hiddenOk} of ${hidden}; one is seen only where a goal or a card nearby is being shown anyway)`);
  ok(cards > 50 && cardsShown + cardsTold === cards, `every card is shown, the cards for those free kicks' fouls included (${cardsShown} of ${cards}${cardsTold? '; ' + cardsTold + ' more are routine bookings told in a notice of their own, Q-b2' : ''})`);
}
{
  let drawn = 0, rec = 0, over = 0; for (const p of pres){ over += p.events.overdrawn || 0; }
  for (const k of kicks) if (k.p && k.p.events){}
  for (const p of pres){ const r = checkMatch(p); if (r.kicks.shots){ drawn += r.kicks.shots.drawn; rec += r.kicks.shots.recorded; } }
  ok(over === 0 && drawn <= rec, `no shot is drawn that the record has no shot for (${over}); ${drawn} shots shown of the ${rec} recorded`);
}

console.log('4. the sequence on the pitch');
{
  const sample = pres.filter(p => p.events.some(e => e.type === EV.FREE_KICK)).slice(0, 14); let n = 0, wallOff = 0, takerOff = 0, through = 0, hang = 0, windows = 0; const runs = new Set(), how = new Set(), dist = [];
  for (const p of sample){ const sc = MD.createScene(p);
    for (const g of p.events.filter(e => e.type === EV.FREE_KICK)){ n++;
      const k = p.events.find(e => e.setPiece === 'fk' && e.matchSecond > g.matchSecond && (e.type === EV.GOAL || /^SHOT_/.test(e.type))); const L = k.matchSecond - k.duration, K = k.matchSecond;
      if (sc.windows.filter(w => w.kind === 'freekick' && w.fk.eventId === g.id).length === 4) windows++;
      const at = (id, t) => sc.getSceneAt(t).players.find(x => x.id === id);
      for (const sp of g.fk.wallSpots) if (dm(at(sp.id, L - 1), sp) > 0.5) wallOff++;
      const tk = at(g.playerId, L), b = sc.getSceneAt(L).ball; if (dm(tk, b) > 0.9) takerOff++;
      if (!k.wall) for (let t = L; t <= K; t += 0.04){ const s = sc.getSceneAt(t); for (const sp of g.fk.wallSpots){ const q = s.players.find(x => x.id === sp.id); const top = q.action === 'walljump'? 2.19 : 1.85; if (dm(q, s.ball) < 0.45 && s.ball.z*3 < top + 0.11){ through++; t = K + 1; break; } } }
      const s1 = sc.getSceneAt(K + 1.2); if (s1.ball.state === 'loose' && !s1.ball.inFlight && !(s1.ball.from && s1.ball.from.out) && k.type !== EV.GOAL && sc.getSceneAt(K + 3.5).ball.state === 'loose') hang++;
      const kl = sc.keyframes.find(x => x.kind === 'launch' && x.fkShot && Math.abs(x.t - L) < 0.01); how.add(g.fk.how + ':' + (kl && kl.bend? (kl.bend > 0? 'L' : 'R') : 'S')); runs.add(g.fk.run % 5); dist.push(g.fk.distance);
    } }
  ok(n > 10 && windows === n, `each free kick has its four stages: the wall forming and the ball placed, the wait, the run-up, the kick (${windows} of ${n})`);
  ok(wallOff === 0, `every man of the wall is in his place a second before the kick (${wallOff} out)`);
  ok(takerOff === 0, `the taker is at the ball as he strikes it (${takerOff} not)`);
  ok(through === 0, `no kick that misses the wall passes through a man of it (${through})`);
  ok(hang === 0, `after a save or the woodwork the ball is played on: it is never left lying in the box (${hang})`);
  ok(how.size >= 4 && runs.size >= 3 && Math.max(...dist) - Math.min(...dist) >= 8, `variety: ${how.size} kinds of strike and bend, ${runs.size} kinds of run-up, from ${Math.min(...dist)} to ${Math.max(...dist)} metres`);
}

console.log('5. the goalkeeper\'s parry by the height of the ball');
{
  const LIB = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets/matchday/isometric/D/blender-24.json'), 'utf8'));
  const ACT = MD.iso.actors, was = MD.isoAssets.library;
  const pick = (z, ph, lib) => { MD.isoAssets.library = () => lib; const o = ACT.poseFor({ action: 'dive', actionPhase: ph, actionDetail: { parry: true, z: z/3 }, movement: 'idle', speedMs: 0 }, { dir: 'S', cyc: 0 }, 0); MD.isoAssets.library = was; return o.pose + '/' + (o.frame || 0); };
  ok(['lowdive', 'parry', 'parrymid', 'wall', 'wallup', 'place', 'ready'].every(k => LIB.poses[k]) && LIB.lock === '58a929fcc820', 'the Blender library holds the new pictures, rendered from the locked model (' + LIB.lock + ')');
  ok(pick(0.42, 0.25, LIB) === 'lowdive/0' && pick(0.42, 0.4, LIB) === 'parry/1', 'a low shot (0.42 m): the way down, then the low parry (hand 0.42 m up)');
  ok(pick(0.95, 0.4, LIB) === 'parrymid/0' && pick(0.95, 0.7, LIB) === 'parry/1', 'a shot at the waist (0.95 m): the waist-height parry, then down to the ground');
  ok(pick(1.47, 0.4, LIB) === 'parry/0', 'a high shot (1.47 m): the high parry, as before');
  ok(pick(0.42, 0.4, null) === 'parry/1' && pick(1.47, 0.4, null) === 'parry/0', 'the painted style chooses as it always did');
  const pose = (action, lib) => { MD.isoAssets.library = () => lib; const o = ACT.poseFor({ action, actionPhase: 0.5, movement: 'idle', speedMs: 0 }, { dir: 'S', cyc: 0 }, 0); MD.isoAssets.library = was; return o; };
  ok(pose('wall', LIB).pose === 'wall' && pose('walljump', LIB).pose === 'wallup' && pose('place', LIB).pose === 'place' && pose('ready', LIB).pose === 'ready', 'a free kick\'s men are drawn in the Blender pictures made for them');
  ok(pose('wall', null).pose === 'block' && pose('walljump', null).lift > 0.2 && pose('place', null).pose === 'kneel', 'and in the painted style with the nearest pictures it has (the wall jumps by lifting)');
}

console.log('6. the developer-only free-kick review');
{
  const ui = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  // Changed at Stage Q, Q-b5a (UI04; John, 16 December 2026: "Remove the entire Development Build section from the customer-facing game.
  // However, please retain the development and testing functionality in a separate development-only build"). This check used to read
  // the rule as it was, a version with "-dev" or "-matchday" in its name, and try it on version names. The rule is now the file, not
  // the name: the review is between the DEV marks, which build.py takes out of the customer game, and what is kept of it in a
  // development file asks that the file is one. So the check reads that in the source and in the two built files. What it is for has
  // not changed: the review is never in the game a customer plays. (test-dev-split.js holds every development tool to the same.)
  const built = f => { try { return fs.readFileSync(path.join(__dirname, f), 'utf8'); } catch (e){ return ''; } }, cust = built('soccer-manager-91.html'), devf = built('soccer-manager-91-dev.html');
  ok(/const reviewBuild = \(\) => PREVIEW_ANY;/.test(ui) && cust.length > 1e6 && !cust.includes('data-a="fkreview"') && !cust.includes("case 'fkreview'") && !cust.includes('function findFreeKick')
    && devf.includes('data-a="fkreview"') && devf.includes("case 'fkreview'") && devf.includes('function findFreeKick'), 'it is offered in a development file only: the customer game is built without its button, its actions and its functions');
  ok(/\$\{reviewBuild\(\) && !multi\(\)\? `[^`]*data-a="fkreview"/.test(ui) && ['fkreview', 'fk-want', 'fk-how', 'fk-find'].every(a => new RegExp(`case '${a}': if \\(reviewBuild\\(\\)`).test(ui)), 'its button and every one of its actions ask for a development build first');
  ok(/E\.restore\(JSON\.parse\(JSON\.stringify\(st\)\)\)/.test(ui.slice(ui.indexOf('function findFreeKick'), ui.indexOf('function findFreeKick') + 3000)) && !/save\(\)/.test(ui.slice(ui.indexOf('function findFreeKick'), ui.indexOf('function findFreeKick') + 3000)), 'its friendlies are played in a copy of the game, and nothing is saved');
  const p = pres.find(p => p.events.some(e => e.type === EV.FREE_KICK && e.shown === false)); const g = p.events.find(e => e.type === EV.FREE_KICK && e.shown === false);
  const map = MD.buildTimeMap(p, Object.assign({}, MD.PLAYBACK_DEFAULTS, { include: [{ a: g.matchSecond - 8, b: g.kickAt + 6 }] }));
  ok(map.segs.some(s => !s.ff && s.a <= g.matchSecond - 8 + 0.01 && s.b >= g.kickAt + 5.99), 'a free kick left out of the highlights can still be watched there (the review asks the playback to include it)');
}

console.log('7. the same every time, and older records');
{
  const p = pres[3]; const strip = q => JSON.stringify(q.events.map(e => [e.type, e.matchSecond, e.playerId, e.to && e.to.x]));
  const again = MD.withTimeline(Object.assign({}, p, { events: undefined }));
  ok(strip(again) === strip(p), 'a match builds the same timeline every time');
  const old = MD.withTimeline(Object.assign({}, p, { events: undefined, official: Object.assign({}, p.official, { setPieces: null, shots: null }) }));
  ok(!old.events.some(e => e.type === EV.FREE_KICK || e.setPiece) && (old.events.overdrawn || 0) === 0, 'a record from before B1 (no set pieces, no shots) gives no free kick, as before');
}

// The B2 closeout (John, 5 December 2026, 15:03): on a phone, a long free kick is shown with the camera zoomed out until the taker,
// the wall, the goalkeeper and the goal are seen together, eased in and out, and the camera it had returns afterwards; a closer
// free kick keeps its camera, and nothing changes in open play or on a desktop.
{
  require('./src/matchday/renderers/iso-camera.js'); const PR = MD.iso.projection, CAM = MD.iso.camera;
  const visible = (pt, cam, w, h) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, pt.z||0, cam); return s.sx >= 0 && s.sx <= w && s.sy >= 0 && s.sy <= h; };
  const W = 366, H = 411; let n = 0, zoomed = 0, kept = 0, wait = 0, all = 0, back = 0, backOf = 0, smooth = 0, steps = 0, floor = Infinity, openPlay = 0, openOk = 0;
  for (const p of pres.slice(0, 30)){ const sc = MD.createScene(p);
    for (const w of sc.windows.filter(x => x.kind === 'freekick' && x.fk)){ const f = w.fk; n++; const state = { anim: {} }; let first = true, was = null, wasBase = null, z0 = false; const seg = { a: w.from - 1, b: f.arriveAt + 2 };
      for (let t = w.from - 1; t <= f.arriveAt + 2.7; t += 1/30){ const s = sc.getSceneAt(t); const base = CAM.chooseP(state, s, seg, W, H, 16, 12, first); const z = CAM.fkZoom(s, base, W, H); const P = z? z.P : base;
        if (z && z.P < base){ z0 = true; floor = Math.min(floor, z.P); }
        if (was !== null && !first && base === wasBase){ steps++; if (Math.abs(P - was) <= 0.25 + 1e-9) smooth++; } was = P; wasBase = base;
        const cam = CAM.update(state, s, W, H, 'follow', 1/30, first, P, true); first = false;
        if (t > f.arriveAt + 2.6 && !s.celebration){ backOf++; if (P === base) back++; }
        if (t >= f.kickAt - 4 && t <= f.kickAt && z0){ wait++; const at = id => s.players.find(q => q.id === id); const inV = q => q && visible(q, cam, W, H); const posts = [0.5 - 3.66/68, 0.5 + 3.66/68].map(y => ({ x: f.gx, y, z: 2.44 }));
          if (inV(at(f.taker)) && inV(at(f.wall[0])) && inV(at(f.wall[f.wall.length - 1])) && (!f.keeper || inV(at(f.keeper))) && posts.every(q => inV(q))) all++; } }
      if (z0) zoomed++; else kept++; }
    for (const t of [3, 20, 47, 61, 80]){ const s = sc.getSceneAt(t*60*0.5); if (s.freeKick) continue; openPlay++; if (CAM.fkZoom(s, 12, W, H) === null) openOk++; } }
  ok(zoomed > 10 && kept > 3, `on a 390 x 664 phone the camera zooms out for the free kicks that need it (${zoomed}) and keeps its own for the closer ones (${kept})`);
  ok(wait > 0 && all/wait >= 0.95, `zoomed out, the taker, both ends of the wall, the goalkeeper and both posts are all in view through the last four seconds before the kick (${(100*all/Math.max(1, wait)).toFixed(1)}%)`);
  ok(floor >= CAM.ZOOM.floor && steps > 0 && smooth === steps, `the zoom eases a quarter step at a time (a cut, such as the one to a scorer, aside), never below ${CAM.ZOOM.floor} pixels a metre (lowest ${floor}; ${smooth} of ${steps} frames)`);
  ok(backOf > 0 && back === backOf, `the camera is back at the highlight's own scale after the sequence (${back} of ${backOf} frames)`);
  ok(openPlay > 20 && openOk === openPlay, `no zoom in open play (${openOk} of ${openPlay} moments)`);
  const src = fs.readFileSync(path.join(__dirname, 'src/matchday/renderers/isometric.js'), 'utf8');
  ok(/canvas\.width < 700 \|\| canvas\.height < 320/.test(src) && /MD\.iso\.fkZoom===false/.test(src) && /cameraMode==='whole'/.test(src.slice(src.indexOf('function zoomOf'), src.indexOf('function zoomOf') + 400)),
    'the renderer zooms only on a phone (under 700 pixels wide, or under 320 high), never in the whole-pitch view, and not when the review turns it off');
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails? 1 : 0);
