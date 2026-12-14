'use strict';
// Stage Q, Q-b4 (V12 / Q9): passes in open play that reach a man in an offside position with nothing given, measured.
//
//   node tools/qb4-offside-positions.js [--seed N] [--weeks N] [--subs] [--list N] [--json file]
//
// John (11 December 2026): "Investigate the potential unflagged offsides in open play, Q9. Distinguish between the player's
// position when the ball is played and when he receives it." Only the first is an offence. Q9 as found at D-a counted the
// second: a man drawn beyond the second-last defender as the ball reaches him.
//
// For every pass and cross in the timeline that names the man it is for, and that he then has at his feet, the scene is
// read at the moment the ball is played and at the moment it reaches him. He is in an offside position when he is in the
// opponents' half, nearer their goal line than the ball and nearer it than the second-last opponent. A pass straight from
// a throw-in, a goal kick or a corner cannot be offside and is left out; so is a pass the record already gives as offside.
// Margins: a man within 0.3 m of the line is level (the tolerance test-incidents.js asks of the offsides that are given).
// Nothing is changed and nothing is written but the optional JSON.
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, PX = 105, PY = 68; const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0? d : process.argv[i + 1]; };
for (const k of ['qb2', 'qb3', 'qb4']) if (process.argv.includes('--no-' + k)) MD.STYLE[k] = false;
const SEED = +arg('--seed', 4242), WEEKS = +arg('--weeks', 3), SUBS = process.argv.includes('--subs'), LIST = +arg('--list', 0), LEVEL = 0.3;
const geom = (s, team, id) => { const dir = s.attackDir[team], ax = x => dir===1? x : 1 - x;
  const def = s.players.filter(q => q.teamId!==team && !q.sentOff && q.x > -0.02 && q.x < 1.02 && q.y > -0.02 && q.y < 1.02).map(q => ax(q.x)).sort((x, y) => y - x);
  const a = s.players.find(q => q.id===id); if (!a || def.length < 2) return null; return { second: def[1], att: ax(a.x), ball: ax(s.ball.x) }; };
// his margin beyond the offside line, in metres (the line: the second-last opponent, the ball or halfway, whichever is nearest their goal); over 0: an offside position
const beyond = g => (g.att - Math.max(g.second, g.ball, 0.5))*PX;
E.CFG.SUBS.on = SUBS; const st = E.newGame({ seed: SEED, userClub: 3 });
const R = { matches: 0, passes: 0, received: 0, receivedShown: 0, played: [], playedShown: [], arrived: [], arrivedShown: [], both: 0, playedOnly: 0, arrivedOnly: 0, given: 0, shots: 0, goals: 0, shotsShown: 0, goalsShown: 0, matchesWith: 0, cases: [] };
for (let w = 0; w < WEEKS; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (const m of res){ let p; try { p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); } catch (e){ continue; } const sc = MD.createScene(p), ev = p.events; R.matches++; let inMatch = 0;
    // (what the manager watches: the highlights, not the fast-forwards between them)
    const segs = MD.createPlayback(p, { replays: true }).timeMap().segs.filter(g => !g.ff && !g.so), shownAt = t => segs.some(g => t >= g.a && t <= g.b);
    const given = ev.filter(e => e.type===EV.OFFSIDE || (e.type===EV.NO_GOAL && e.reason==='offside'));
    for (let i = 0; i < ev.length; i++){ const e = ev[i]; if ((e.type!==EV.PASS && e.type!==EV.CROSS) || !e.toPlayerId || !e.from || !e.to || e.setPiece) continue;
      const tL = e.matchSecond - (e.duration || 0), tA = e.matchSecond; R.passes++;
      // (straight from a throw-in, a goal kick or a corner: no offence is possible)
      const prev = ev[i - 1]; if (prev && (prev.type===EV.THROW_IN || prev.type===EV.GOAL_KICK || prev.type===EV.CORNER) && prev.playerId===e.playerId && prev.teamId===e.teamId){ R.free = (R.free || 0) + 1; continue; }
      if (given.some(g => g.teamId===e.teamId && tA >= (g.playedAt || g.matchSecond) - 0.5 && tL <= (g.whistleAt || g.matchSecond) + 0.5)){ R.given++; continue; }
      // (he has it: the scene has the ball at his feet within a second of its arriving)
      let has = false; for (let t = tA; t <= tA + 1.0; t += 0.2){ const s = sc.getSceneAt(t); if (s.ball.carrierId===e.toPlayerId){ has = true; break; } } if (!has) continue; R.received++; const shown = shownAt(tL) && shownAt(tA); if (shown) R.receivedShown++;
      const sL = sc.getSceneAt(tL), sA = sc.getSceneAt(tA), gL = geom(sL, e.teamId, e.toPlayerId), gA = geom(sA, e.teamId, e.toPlayerId); if (!gL || !gA) continue;
      // (as it reaches him the ball is at his feet, so only the opponents and halfway make the line then: Q9's reading)
      const mL = beyond(gL), mA = (gA.att - Math.max(gA.second, 0.5))*PX, offL = mL > LEVEL, offA = mA > LEVEL;
      if (offL){ R.played.push(mL); if (shown){ R.playedShown.push(mL); inMatch++; } } if (offA){ R.arrived.push(mA); if (shown) R.arrivedShown.push(mA); } if (offL && offA) R.both++; else if (offL) R.playedOnly++; else if (offA) R.arrivedOnly++;
      if (offL){ const nx = ev.slice(i + 1, i + 6).find(x => /^SHOT_|^GOAL$/.test(x.type) && x.teamId===e.teamId && x.matchSecond - tA < 8); if (nx){ R.shots++; if (nx.type===EV.GOAL) R.goals++; if (shown){ R.shotsShown++; if (nx.type===EV.GOAL) R.goalsShown++; } }
        R.cases.push({ match: p.matchId, minute: Math.floor(tA/60), t: +tL.toFixed(1), type: e.type, by: e.playerId, to: e.toPlayerId, margin: +mL.toFixed(2), atArrival: +mA.toFixed(2), len: +(Math.hypot((e.to.x - e.from.x)*PX, (e.to.y - e.from.y)*PY)).toFixed(1), psg: e.psg || null, led: nx? nx.type : null, shown }); } }
    if (inMatch) R.matchesWith++; } }
const f = x => x.toFixed(2), band = (a, lo, hi) => a.filter(x => x > lo && x <= hi).length, per = n => (n/R.matches).toFixed(2);
console.log(`Stage Q, Q-b4, V12 / Q9: offside positions in open play with nothing given (world ${SEED}, ${WEEKS} weeks, rules ${SUBS? 'on' : 'off'}; ${R.matches} matches)`);
console.log(`passes and crosses to a named man: ${R.passes} (${per(R.passes)} a match); straight from a throw-in, a goal kick or a corner and left out: ${R.free || 0}; he then has the ball: ${R.received}; already given offside by the record and left out: ${R.given}`);
console.log(`in an offside position AS THE BALL IS PLAYED (the offence), by more than ${LEVEL} m: ${R.played.length} (${per(R.played.length)} a match; one pass in ${R.played.length? Math.round(R.received/R.played.length) : 'none'})`);
console.log(`   by 0.3 to 1 m: ${band(R.played, 0.3, 1)}; 1 to 2 m: ${band(R.played, 1, 2)}; 2 to 5 m: ${band(R.played, 2, 5)}; over 5 m: ${band(R.played, 5, 999)}; the most ${R.played.length? f(Math.max(...R.played)) : '0'} m`);
console.log(`   of them followed by an attempt on goal within eight seconds: ${R.shots} (${R.goals} goals)`);
console.log(`IN THE HIGHLIGHTS THE MANAGER WATCHES: passes received ${R.receivedShown} (${per(R.receivedShown)} a match); to a man in an offside position as the ball is played: ${R.playedShown.length} (${per(R.playedShown.length)} a match, one match in ${R.matchesWith? (R.matches/R.matchesWith).toFixed(1) : 'none'} has one)`);
console.log(`   by 0.3 to 1 m: ${band(R.playedShown, 0.3, 1)}; 1 to 2 m: ${band(R.playedShown, 1, 2)}; 2 to 5 m: ${band(R.playedShown, 2, 5)}; over 5 m: ${band(R.playedShown, 5, 999)}; followed by an attempt: ${R.shotsShown} (${R.goalsShown} goals)`);
console.log(`beyond the second-last opponent AS IT REACHES HIM (Q9 as first counted; no offence in itself), by more than ${LEVEL} m: ${R.arrived.length} (${per(R.arrived.length)} a match; one pass in ${R.arrived.length? Math.round(R.received/R.arrived.length) : 'none'})`);
console.log(`   in the highlights: ${R.arrivedShown.length} (${per(R.arrivedShown.length)} a match)`);
console.log(`   both: ${R.both}; offside when played but not beyond the line when it reaches him: ${R.playedOnly}; onside when played and beyond the line when it reaches him (no offence): ${R.arrivedOnly}`);
if (LIST) for (const c of R.cases.sort((a, b) => b.margin - a.margin).slice(0, LIST)) console.log(`   ${c.match} ${c.minute}' t ${c.t}: ${c.type} ${c.by} to ${c.to}, ${c.len} m; ${f(c.margin)} m offside when played, ${f(c.atArrival)} m beyond the line at arrival${c.psg? '; passage ' + c.psg : ''}${c.led? '; then ' + c.led : ''}${c.shown? '; SHOWN' : ''}`);
if (arg('--json', null)) fs.writeFileSync(arg('--json', null), JSON.stringify(R));
