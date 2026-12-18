'use strict';
// Stage D, checkpoint D-a (John, 9 December 2026, 14:43): offsides, the offside trap, the linesmen and goals disallowed.
//
// The engine keeps a record of its own of each match's offsides and goals disallowed (CFG.INCIDENTS, the Stage D development
// switch), made after everything else is settled, from numbers of its own, so that it changes no result, no scorer, no
// statistic and no later week. The match viewer draws that record: a man caught offside beyond the line as the ball is played
// (and the line stepping up together for a trap), the linesman's flag, the referee's whistle and the indirect free kick from
// where he stood; a goal disallowed (for offside, or now and then for a foul on the goalkeeper) as a ball in the net that is
// never a goal. This suite holds:
//   1. the record: its frequencies and its shape; its men on the pitch at its minutes; a minute of its own each
//   2. its own numbers: a game with the record and one without are the same game, week by week, with the rules off and on
//   3. the first half's record, with the substitution rules on, settled at half-time and unchanged by what is decided then
//   4. watched or not: building the pictures of every match changes neither the record nor the game
//   5. the pictures: every incident of the record drawn, nothing drawn that is not in it, the score untouched, no shot spent
//   6. the offside line as the ball is played; the linesmen on their touchlines, level with the line, the right one flagging; the
//      flag for a throw-in on a linesman's own touchline
//   7. the restart: the free kick to the other side from where he stood; a goal disallowed: the ball in the net, the whistle,
//      the indirect free kick signal, a goalkeeper fouled down and getting up
//   8. with Stage D's switch off, nothing staged and no linesmen (the viewer as before; test-subs-viewer.js holds it to S-c)
const path = require('path');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
// CHANGED AT Q-b5e (John, 18 December 2026, 11:22): this suite holds the engine to older engines or to references recorded before the
// approved Q-b5e rules, so it runs with those five rules off (tools/rules-qb5d.js), as it already does for earlier approved changes.
// test-qb5e.js part 0 proves that switched off the engine is the Q-b5d engine in every field; the rules are held by test-qb5e.js.
const fresh = f => { const k = require.resolve(f); delete require.cache[k]; return require('./tools/rules-qb5d.js')(require(f)); };
const E = require('./tools/rules-qb5d.js')(require('./engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require('./src/matchday/' + f + '.js');
const MD = globalThis.Matchday, EV = MD.EVENT, PX = 105, PY = 68;
// (Stage D, D-b, a justified change: D-b's record of appeals, consultations and confrontations, `dr`, is left out wherever D-a's `os` is: the older references have neither)
const strip = v => JSON.stringify(v, (k, x) => ((k === 'os' || k === 'inc' || k === 'dr') && Array.isArray(x))? undefined : x);
const unsack = st => { if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } };

// ---------- 1. the record ----------
console.log('1. the record');
const sample = (seed, weeks, subs) => { E.CFG.SUBS.on = !!subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'inc-' + seed }); const ms = [];
  for (let w = 0; w < weeks; w++){ for (const m of E.advanceWeek(st)) ms.push(m); unsack(st); } E.CFG.SUBS.on = false; return { st, ms }; };
const SAMPLES = { off: sample(1991, 24, false), on: sample(1992, 24, true) };
for (const [label, { ms }] of Object.entries(SAMPLES)){
  const os = ms.filter(m => m.stats && m.stats.os), n = os.length; let off = 0, dis = 0, foul = 0, trap = 0, gk = 0, bad = [];
  for (const m of os){ const S = m.S;
    const onAt = (id, mm) => S? (S.spans[id] && S.spans[id][0] < mm && S.spans[id][1] >= mm) : !m.cards.some(c => c.type==='R' && c.p.id===id && c.min <= mm);
    const busy = new Set([...m.scorers.map(s => s.min), ...m.cards.map(c => c.min), ...(m.stats.sp || []).map(e => e[2])]);
    const mins = new Set();
    for (const e of m.stats.os){ if (e[0]===0) off++; else { dis++; if (e[6]) foul++; } if (e[5]) trap++;
      const side = e[1]? m.away : m.home, other = e[1]? m.home : m.away, xi = e[1]? m.xiA : m.xiH, oxi = e[1]? m.xiH : m.xiA;
      const me = xi.find(x => x.p.id===e[3]); if (!me) bad.push('not in the side'); else if (me.slot==='GK') { gk++; bad.push('a goalkeeper'); }
      if (!onAt(e[3], e[2])) bad.push(`not on the pitch at ${e[2]}`);
      if (busy.has(e[2])) bad.push(`in a minute with a goal, a card or a set piece (${e[2]})`);
      if (mins.has(e[2])) bad.push('two in one minute'); mins.add(e[2]);
      if (e[0]===1 && e[6] && !oxi.some(x => x.p.id===e[7])) bad.push('the goalkeeper fouled is not the other side\'s');
      if (e[0]===1 && !e[6] && e[4]===5) bad.push('offside from a corner'); if (e[0]===0 && e[4]===5) bad.push('offside from a corner'); } }
  ok(n === ms.filter(m => m.stats).length && n > 600, `rules ${label}: every match has its record (${n} matches)`);
  ok(off/n > 3.8 && off/n < 6.4, `rules ${label}: about 4 to 6 offsides a match (${(off/n).toFixed(2)})`);
  ok(dis > 0 && n/dis > 7 && n/dis < 20, `rules ${label}: a goal disallowed in about one match in twelve (one in ${(n/dis).toFixed(1)}; a provisional guide, not a quota)`);
  ok(dis > 0 && foul/dis > 0.08 && foul/dis < 0.45, `rules ${label}: about a quarter of them for a foul on the goalkeeper (${foul} of ${dis})`);
  ok(trap/(off + dis) > 0.12 && trap/(off + dis) < 0.45, `rules ${label}: the offside trap in ${(100*trap/(off + dis)).toFixed(0)}% of them`);
  ok(bad.length === 0, `rules ${label}: each by a man of the side on the pitch at its minute, never a goalkeeper, never in a minute with a goal, a card or a set piece, never from a corner, the keeper fouled the other side's` + (bad.length? ': ' + bad.slice(0, 5).join('; ') : '')); }
// High-line sides show the trap more often (John: "High-line sides should show the offside trap more often, but this should not
// create a new tactical advantage"): against a high line a side is caught more often; nothing else of the match depends on it
{ const all = SAMPLES.off.ms.concat(SAMPLES.on.ms).filter(m => m.stats && m.stats.os); let hi = [0, 0], lo = [0, 0];
  for (const m of all) for (const s of [0, 1]){ const opp = s? m.tH : m.tA, r = (opp && opp.r) || 0; const c = m.stats.os.filter(e => e[1]===s && (e[0]===0 || !e[6])).length; if (r > 0){ hi[0] += c; hi[1]++; } else if (r < 0){ lo[0] += c; lo[1]++; } }
  ok(hi[1] > 20 && lo[1] > 20 && hi[0]/hi[1] > lo[0]/lo[1], `against a high line a side is caught offside more often (${(hi[0]/hi[1]).toFixed(2)} a match, ${hi[1]} sides) than against a deep one (${(lo[0]/lo[1]).toFixed(2)}, ${lo[1]} sides)`); }
// the report and the match in figures
{ const m = SAMPLES.off.ms.find(x => x.stats && x.stats.os.length > 2); const rows = E.incidentRows(SAMPLES.off.st, m); const n = E.offsidesOf(m.stats.os);
  ok(rows.length === m.stats.os.length && rows.every(r => r.player && (r.kind==='offside' || r.kind==='disallowed')) && n[0] + n[1] === m.stats.os.filter(e => e[0]===0 || !e[6]).length, `the record read back for the screens: ${rows.length} rows with names; offsides counted for each side (${n.join(' and ')}), a goal disallowed for offside counted among them`); }

// ---------- 2. its own numbers ----------
console.log('2. its own numbers');
for (const subs of [false, true]){
  const EA = fresh('./engine.js'), EB = fresh('./engine.js'); EA.CFG.SUBS.on = EB.CFG.SUBS.on = subs; EB.CFG.INCIDENTS.on = false;
  const a = EA.newGame({ seed: 4040, managers: ['A'], gameId: 'own' }), b = EB.newGame({ seed: 4040, managers: ['A'], gameId: 'own' }); let differ = 0, weeks = 0, rec = 0;
  for (let w = 0; w < 30; w++){ const ra = EA.advanceWeek(a), rb = EB.advanceWeek(b); unsack(a); unsack(b); weeks++; rec += ra.filter(m => m.stats && m.stats.os).length;
    if (strip([a, ra]) !== JSON.stringify([b, rb])) differ++; }
  ok(differ === 0 && rec > 300 && JSON.stringify(a) !== JSON.stringify(b), `rules ${subs? 'on' : 'off'}: a game with the record and the same game without it are the same game in all ${weeks} weeks (results, scorers, goals, assists, shots, cards, injuries, substitutions, finances, every later week), the record aside (${rec} matches recorded)`); }

// ---------- 3. the first half, with the substitution rules on ----------
console.log('3. the first half settled at half-time');
{ E.CFG.SUBS.on = true; const st = E.newGame({ seed: 21, managers: ['Probe'], gameId: 'one' }); let same = true, n = 0, seen = 0, second = 0;
  for (let i = 0; i < 10; i++){ const fx = [st.clubs[2*i], st.clubs[2*i + 1]]; const one = [];
    for (const d of [null, 'tactics', 'two']){ const mp = E.subsStart(st, fx[0], fx[1], { comp: 'league' }); const inc0 = JSON.stringify(mp.first.inc);
      if (d==='tactics') E.subsHalfTime(mp, 0, { formation: '4-3-3', plan: { m: 1, r: 1 } });
      if (d==='two'){ const b = mp.sides[0].bench, on = mp.sides[0].men.filter(x => x.off===null && x.slot!=='GK'); E.subsHalfTime(mp, 0, { changes: [{ on: b[0].id, off: on[1].p.id }, { on: b[1].id, off: on[2].p.id }] }); }
      const rec = E.subsFinish(mp); E.matchStats(st, rec); const os = rec.stats.os;
      one.push({ inc0, first: JSON.stringify(os.filter(e => e[2] <= 45)), held: JSON.stringify(mp.first.inc), second: JSON.stringify(os.filter(e => e[2] > 45)) }); n++; seen += os.filter(e => e[2] <= 45).length; }
    if (!one.every(r => r.first===one[0].first && r.inc0===r.first && r.held===r.inc0)) same = false;
    if (one[0].second!==one[1].second || one[0].second!==one[2].second) second++; }
  E.CFG.SUBS.on = false;
  ok(same && seen > 20, `the first half's offsides and goals disallowed (${seen} in ${n} matches) are settled at half-time with the rest of it, and are the same whatever is decided then (no change, other tactics, two substitutions)`);
  ok(second > 0, `and the second half's can change when the decisions change (${second} of 10 matches)`); }

// ---------- 4. watched or not ----------
console.log('4. watched or not');
{ const EA = fresh('./engine.js'), EB = fresh('./engine.js'); globalThis.Engine = EA;
  const a = EA.newGame({ seed: 5151, managers: ['A'], gameId: 'w' }), b = EB.newGame({ seed: 5151, managers: ['A'], gameId: 'w' }); let same = true, shown = 0, staged = 0;
  for (let w = 0; w < 4; w++){ const ra = EA.advanceWeek(a), rb = EB.advanceWeek(b); unsack(a); unsack(b);
    const before = JSON.stringify(a);
    for (const m of ra){ if (!m.stats) continue; const rec = JSON.stringify(m.stats.os); const p = MD.withTimeline(MD.capture(a, m, a.lastWeekInfo)); const sc = MD.createScene(p);
      for (const e of p.events) if (e.type===EV.OFFSIDE || e.type===EV.NO_GOAL){ sc.getSceneAt(e.matchSecond); staged++; }
      shown++; if (JSON.stringify(m.stats.os) !== rec) same = false; }
    if (JSON.stringify(a) !== before || JSON.stringify(ra) !== JSON.stringify(rb) || JSON.stringify(a) !== JSON.stringify(b)) same = false; }
  globalThis.Engine = E;
  ok(same && shown > 100 && staged > 300, `watched and unwatched: ${shown} matches put through the match viewer (${staged} incidents drawn) leave their records and the game exactly as the same game never shown`); }

// ---------- 5 to 7. the pictures ----------
console.log('5 to 7. the pictures');
const geom = (s, team, id) => { const dir = s.attackDir[team], ax = x => dir===1? x : 1 - x;
  const def = s.players.filter(q => q.teamId!==team && !q.sentOff && q.x > -0.02 && q.x < 1.02 && q.y > -0.02 && q.y < 1.02).map(q => ax(q.x)).sort((x, y) => y - x);
  const a = s.players.find(q => q.id===id); return { second: def[1], att: ax(a.x), ball: ax(s.ball.x), ax, dir }; };
const R = { matches: 0, rec: 0, drawn: 0, missing: [], extra: 0, score: 0, shotsSpent: 0, line: [], margins: [], lineErr: [], flagWrong: 0, onLine: 0, halfway: 0, restart: [], ng: 0, ngNet: 0, ngWhistle: 0, ngSignal: 0, foulDown: 0, fouls: 0, kinds: {}, traps: 0, trapStep: 0 };
for (const [label, subs, seed, weeks] of [['off', false, 1993, 4], ['on', true, 1994, 3]]){
  E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'pic-' + seed });
  for (let w = 0; w < weeks; w++){ const ms = E.advanceWeek(st); unsack(st);
    for (const m of ms){ if (!m.stats) continue; R.matches++;
      const p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); const sc = MD.createScene(p); const rec = p.official.incidents || []; R.rec += rec.length;
      const ev = p.events.filter(e => e.type===EV.OFFSIDE || e.type===EV.NO_GOAL); R.drawn += ev.length;
      for (const r of rec){ const e = ev.find(x => x.recordId===r.eventId); if (!e) R.missing.push(p.matchId + ' ' + r.minute + ' ' + r.kind); else { if (e.playerId!==r.playerId || e.minute!==r.minute || (e.type===EV.NO_GOAL)!==(r.kind!=='offside')) R.extra++; } }
      R.extra += ev.filter(e => !rec.some(r => r.eventId===e.recordId)).length;
      // the score is the record's: goals counted from GOAL events only, a goal disallowed never one
      const end = sc.getSceneAt(sc.duration); if (end.score.home!==p.official.homeGoals || end.score.away!==p.official.awayGoals) R.score++;
      for (const e of ev){ R.kinds[(e.type===EV.NO_GOAL? 'no goal: ' + e.reason : 'offside') + ', ' + e.how] = (R.kinds[(e.type===EV.NO_GOAL? 'no goal: ' + e.reason : 'offside') + ', ' + e.how] || 0) + 1;
        if (p.events.some(x => x.chanceId && x.chanceId===e.chanceId && /^SHOT_|^GOAL$/.test(x.type))) R.shotsSpent++;
        const before = sc.getSceneAt(Math.max(0, (e.intoNet || e.flagAt) - 1)), after = sc.getSceneAt(e.whistleAt + 2.5); if (before.score.home!==after.score.home || before.score.away!==after.score.away) R.score++;
        if (e.flagAt!==null && e.flagAt!==undefined){
          // the offside line as the ball is played: beyond the second-last defender, beyond the ball, in the opponents' half
          const s = sc.getSceneAt(e.playedAt), g = geom(s, e.teamId, e.playerId), mg = (g.att - g.second)*PX; R.margins.push(mg);
          if (!(mg > 0.3 && g.att > g.ball && g.att > 0.5)) R.line.push(`${p.matchId} ${e.minute}' ${e.how}: ${mg.toFixed(2)} m`);
          const j = e.stood.x > 0.5? 0 : 1, L = s.lines[j]; R.lineErr.push(Math.abs((g.ax(L.x) - Math.max(g.second, g.ball))*PX));
          const up = sc.getSceneAt((e.flagAt + e.whistleAt)/2); if (up.lines[j].flag!=='up' || up.lines[1 - j].flag!=='down') R.flagWrong++;
          // (Stage Q, Q-b4, 14 December 2026, a justified change for V10, John, 11 December 2026: "when a goal is disallowed for offside,
          // briefly showing the linesman with his flag clearly raised may be more effective". The camera now cuts to the linesman, and
          // his flag stays up until that cut is over (2.6 seconds after the ball is in the net; 1.6 after the whistle for an offside)
          // before he holds it out across the pitch. So the pointing is looked for half a second after the cut ends, where there is
          // one, and a second and a half after the whistle as before where there is none: with Q-b4 off the scene has no cuts.)
          const cut = (sc.shots || []).find(x => x.eventId===e.id), ptAt = Math.max((e.decideAt || e.whistleAt) + 1.5, cut? cut.to + 0.5 : 0);
          const pt = sc.getSceneAt(ptAt); if (pt.lines[j].flag!=='point') R.flagWrong++;   // (Stage D, D-b, a justified change: a goal disallowed after the referee consults his linesman is pointed to at the decision, decideAt; test-drama.js holds the consultation)
          if (cut && cut.kind==='flag' && sc.getSceneAt(cut.to - 0.1).lines[j].flag!=='up') R.flagWrong++;   // (and through the cut it is up)
          if (e.trap){ R.traps++; const s0 = sc.getSceneAt(e.playedAt - 1.6), g0 = geom(s0, e.teamId, e.playerId); if (g0.second > g.second + 1.5/PX) R.trapStep++; } }
        // the free kick: to the other side, from where he stood when the ball was played (an offside) or by the goalkeeper
        if (e.type===EV.OFFSIDE){ const s = sc.getSceneAt(e.restartAt - 0.4); R.restart.push(Math.hypot((s.ball.x - e.spot.x)*PX, (s.ball.y - e.spot.y)*PY) < 1.0 && s.ball.carrierId===e.takerId && s.possession!==e.teamId); }
        else { R.ng++; const s = sc.getSceneAt(e.whistleAt + 0.5); const inNet = Math.abs(s.ball.x - 0.5) > 0.5 - 0.4/PX && Math.abs(s.ball.y - 0.5) < 3.8/PY; if (inNet) R.ngNet++;
          if (sc.getSceneAt(e.whistleAt + 0.3).ref.signal==='whistle') R.ngWhistle++; if (sc.getSceneAt(e.decideAt? e.decideAt + 0.6 : e.whistleAt + 2).ref.signal==='indirect') R.ngSignal++;   // (D-b: after a consultation, the signal at its decision)
          if (e.reason==='foul'){ R.fouls++; const k = sc.getSceneAt(e.strikeAt + 0.9).players.find(q => q.id===e.keeperId); if (k && (k.action==='getup' || k.speedMs < 0.3)) R.foulDown++; } } }
      // a throw-in on a linesman's own touchline, in his own half: his flag up along the line the way the throw goes
      for (const e of p.events){ if (e.type!==EV.THROW_IN || !e.at) continue; const j = e.at.y < 0.5? 0 : 1; if (j===0? e.at.x < 0.5 : e.at.x > 0.5) continue; R.throws = (R.throws || 0) + 1;
        const s = sc.getSceneAt((e.collect!==undefined? e.collect : e.matchSecond) - 0.6); const L = s.lines[j]; if (L.flag==='point' && Math.abs(Math.cos(L.facingAngle) - (s.attackDir[e.teamId]===1? 1 : -1)) < 0.01) R.throwFlag = (R.throwFlag || 0) + 1; }
      // the linesmen: just outside their own touchline, each in his own half, at every second of the match
      for (let t = 0; t < sc.duration; t += 7){ const s = sc.getSceneAt(t); if (!s.lines) continue; const [a, b] = s.lines;
        if (a.y < 0 && a.y > -2.5/PY && b.y > 1 && b.y < 1 + 2.5/PY) R.onLine++; else R.onLine -= 1e6;
        if (a.x < 0.5 - 1e-9 || b.x > 0.5 + 1e-9) R.halfway++; } } }
  E.CFG.SUBS.on = false; }
const q = (a, f) => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(f*(b.length - 1))]; };
ok(R.missing.length === 0 && R.extra === 0 && R.rec > 700, `every incident of the record is drawn, and nothing that is not (${R.rec} incidents in ${R.matches} matches)` + (R.missing.length? ': missing ' + R.missing.slice(0, 4).join('; ') : ''));
ok(Object.keys(R.kinds).length >= 8, `drawn from every kind of play: ${Object.entries(R.kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', ')}`);
ok(R.score === 0, 'the scoreboard is the record\'s throughout: a goal disallowed never changes it, and the final score is the official one');
ok(R.shotsSpent === 0, 'no offside and no goal disallowed is drawn as a shot or a goal of the match (no shot of the record spent on it)');
ok(R.line.length === 0, `the offside line as the ball is played: in all ${R.margins.length} he is in the opponents' half, nearer their goal line than the ball and beyond the second-last of them by more than 0.3 m (median ${q(R.margins, 0.5).toFixed(2)} m, least ${Math.min(...R.margins).toFixed(2)} m)` + (R.line.length? ': ' + R.line.slice(0, 4).join('; ') : ''));
ok(R.traps > 50 && R.trapStep > 0.9*R.traps, `the offside trap: in ${R.trapStep} of ${R.traps} the line steps up together in the second and a half before the ball is played`);
ok(q(R.lineErr, 0.9) < 0.6 && Math.max(...R.lineErr) < 1.5, `the linesman is level with the line as the ball is played (median ${q(R.lineErr, 0.5).toFixed(2)} m, 90% within ${q(R.lineErr, 0.9).toFixed(2)} m, worst ${Math.max(...R.lineErr).toFixed(2)} m)`);
ok(R.flagWrong === 0, 'the linesman of that half raises his flag as the offence is seen and holds it out across the pitch after the whistle; the other keeps his down');
ok(R.throws > 100 && R.throwFlag > 0.9*R.throws, `a throw-in on a linesman's own touchline in his own half: his flag held up along the line the way the throw goes (${R.throwFlag} of ${R.throws})`);
ok(R.onLine > 0 && R.halfway === 0, 'the linesmen keep to their own touchlines, just outside them, and to their own halves, all match');
ok(R.restart.length > 600 && R.restart.every(Boolean), `the free kick after each of ${R.restart.length} offsides: the other side's, placed within a metre of where he stood as the ball was played, by the man who takes it`);
ok(R.ng > 20 && R.ngNet === R.ng && R.ngWhistle === R.ng && R.ngSignal === R.ng, `each of ${R.ng} goals disallowed: the ball in the net as the referee blows, then his arm raised for the indirect free kick (in the net ${R.ngNet}, whistle ${R.ngWhistle}, signal ${R.ngSignal})`);
ok(R.fouls > 0 && R.foulDown === R.fouls, `a goalkeeper fouled is down as the ball goes in, and gets up (${R.foulDown} of ${R.fouls})`);

// ---------- 8. Stage D off ----------
console.log('8. with Stage D\'s switch off');
{ const st = E.newGame({ seed: 1995, managers: ['Probe'], gameId: 'doff' }); const ms = E.advanceWeek(st); MD.STYLE.d = false; let none = true, n = 0;
  for (const m of ms.slice(0, 8)){ const p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); const sc = MD.createScene(p); n++;
    if (p.events.some(e => e.type===EV.OFFSIDE || e.type===EV.NO_GOAL) || sc.getSceneAt(600).lines) none = false; }
  MD.STYLE.d = true;
  ok(none && n === 8, 'nothing of Stage D is drawn: no offside, no goal disallowed, no linesmen (test-subs-viewer.js holds such scenes to S-c\'s, every quarter second)'); }

console.log(`\n${checks} checks, ${fails} failures`); console.log(fails? 'STAGE D (D-a) TESTS FAILED' : 'ALL STAGE D (D-a) TESTS PASSED'); process.exit(fails? 1 : 0);
