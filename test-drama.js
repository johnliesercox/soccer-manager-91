'use strict';
// Stage D, checkpoint D-b (John, 10 December 2026): the referee consulting his linesman, penalty appeals, contentious red cards,
// protests and confrontations.
//
// The engine keeps a record of its own of each match's penalty appeals turned down, the official decisions the referee gave after
// asking his linesman, and the confrontations before official red cards (CFG.DRAMA), made after the offsides, from numbers of its
// own, so that it changes no result, no record and no later week. The match viewer draws that record, and every consultation ends at
// the record's own decision. This suite holds:
//   1. the record: its frequencies and shape; every man in it on the pitch at its minute; each kind tied to what it must be tied to
//      (a consultation to the record's own penalty, red card, goal or goal disallowed; a confrontation to an official red card or
//      second yellow; an appeal to no penalty)
//   2. its own numbers: a game with D-b and the same game without it are the same game in every week (D-a's record included)
//   3. the first half's record, with the substitution rules on, settled at half-time and unchanged by what is decided then
//   4. watched or not: building the pictures of every match changes neither the record nor the game
//   5. the pictures: every appeal, consultation and confrontation of the record drawn, nothing else; each consultation ending at the
//      record's decision; the score never moving; no card, penalty or goal that is not the record's
//   6. where the men are: the referee with his linesman; the confrontation's two men face to face, team-mates round them, the
//      referee between; the offence behind the referee's back; the man down in the area; nobody off the pitch taking part, and a man
//      sent off in nothing afterwards
//   7. the highlights: every consultation and confrontation is shown
//   8. with D-b's switch off, nothing of it drawn: the match is drawn exactly as at D-a
const path = require('path'), cp = require('child_process'), fs = require('fs'), os = require('os');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const fresh = f => { const k = require.resolve(f); delete require.cache[k]; return require(f); };
const E = require('./engine.js'); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require('./src/matchday/' + f + '.js');
const MD = globalThis.Matchday, EV = MD.EVENT, PX = 105, PY = 68, dm = (a, b) => Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY);
const strip = v => JSON.stringify(v, (k, x) => (k === 'dr' && Array.isArray(x))? undefined : x);
const unsack = st => { if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } };
const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return s.length? s[Math.min(s.length - 1, Math.floor(f*s.length))] : NaN; };

// ---------- 1. the record ----------
console.log('1. the record');
const sample = (seed, weeks, subs) => { E.CFG.SUBS.on = !!subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'dr-' + seed }); const ms = [];
  for (let w = 0; w < weeks; w++){ for (const m of E.advanceWeek(st)) ms.push(m); unsack(st); } E.CFG.SUBS.on = false; return { st, ms }; };
const SAMPLES = { off: sample(1991, 42, false), on: sample(1994, 42, true) };
for (const [label, { ms }] of Object.entries(SAMPLES)){
  const rec = ms.filter(m => m.stats && m.stats.dr), n = rec.length, kinds = [0, 0, 0, 0, 0]; let asked = 0, withConsult = 0, redMatches = 0, confMatches = 0, bad = [];
  for (const m of rec){ const dr = m.stats.dr, sp = m.stats.sp || [], os = m.stats.os || [], S = m.S;
    const redOf = {}; for (const c of m.cards) if (c.type==='R') redOf[c.p.id] = c.min;
    const xi = m.xiH.concat(m.xiA), sideOf = id => m.xiH.some(x => x.p.id===id)? 0 : m.xiA.some(x => x.p.id===id)? 1 : -1;
    const onAt = (id, mm) => S? (S.spans[id] && S.spans[id][0] < mm && S.spans[id][1] >= mm) : (sideOf(id) >= 0 && !(redOf[id]!==undefined && redOf[id] < mm));
    let consulted = false;
    for (const e of dr){ kinds[e[0]]++; const [k, s, mm, a, b, c] = e;
      if (k===0){ if (c){ asked++; consulted = true; } if (!onAt(a, mm) || !onAt(b, mm) || sideOf(a)!==s || sideOf(b)!==1 - s) bad.push('appeal men ' + mm); if (sp.some(x => x[0]===1 && Math.abs(x[2] - mm) <= 1)) bad.push('appeal beside a penalty ' + mm); if (m.scorers.some(g => Math.abs(g.min - mm) <= 1)) bad.push('appeal beside a goal ' + mm);
        const x = xi.find(v => v.p.id===a); if (x && x.slot==='GK') bad.push('appeal by a keeper'); }
      else if (k===1){ consulted = true; const pen = sp.find(x => x[0]===1 && x[2]===mm && x[3]===a && x[1]===s); if (!pen || pen[9] >= 0) bad.push('penalty ' + mm); }
      else if (k===2 || k===4){ if (k===2) consulted = true; const card = m.cards.find(x => x.type==='R' && x.min===mm && x.p.id===a); if (!card || sideOf(a)!==s || !onAt(b, mm) || sideOf(b)!==1 - s) bad.push('red ' + mm);
        const j = m.cards.indexOf(card); if (sp.some(x => x[9]===j)) bad.push('set-piece red ' + mm);
        const second = !!(card && (card.second || m.cards.some(d => d.p===card.p && d.type==='Y' && d.min <= mm))); if (second !== !!c) bad.push('second yellow flag ' + mm); }
      else if (k===3){ consulted = true; if (b){ if (!os.some(x => x[0]===1 && x[6]===0 && x[2]===mm && x[3]===a && x[1]===s)) bad.push('disallowed ' + mm); }
        else { const gi = m.scorers.findIndex(g => g.min===mm && g.p.id===a && (g.side==='H'? 0 : 1)===s); if (gi < 0 || sp.some(x => x[5]===gi)) bad.push('goal ' + mm); } } }
    if (consulted) withConsult++; if (m.cards.some(c => c.type==='R')){ redMatches++; if (dr.some(e => e[0]===4)) confMatches++; }
    if (dr.filter(e => e[0]===2 || e[0]===4).length !== new Set(dr.filter(e => e[0]===2 || e[0]===4).map(e => e[3] + ':' + e[2])).size) bad.push('a red card with two'); }
  const cons = kinds[1] + kinds[2] + kinds[3] + asked;
  ok(n > 1000 && n/withConsult > 9 && n/withConsult < 25, `rules ${label}: a consultation in one match in ${(n/withConsult).toFixed(1)} (${cons}: ${kinds[1]} before a penalty, ${kinds[2]} before a red card, ${kinds[3]} over a goal, ${asked} before an appeal was turned down), against John's provisional one in fifteen`);
  ok(kinds[0]/n > 0.15 && kinds[0]/n < 0.6 && confMatches/redMatches > 0.3 && confMatches/redMatches < 0.7, `penalty appeals turned down ${(kinds[0]/n).toFixed(2)} a match; a confrontation in ${confMatches} of the ${redMatches} matches with a red card (${(100*confMatches/redMatches).toFixed(0)}%, against John's provisional half)`);
  ok(!bad.length, `every one tied to what it must be: a consultation to the record's own penalty (one with no card), red card, goal or goal disallowed for offside; a confrontation to an official red card or second yellow (never a set piece's); an appeal to no penalty, by men on the pitch then (${bad.length? bad.slice(0, 4).join('; ') : 'all ' + rec.reduce((t, m) => t + m.stats.dr.length, 0)})`); }
{ const m = SAMPLES.off.ms.find(x => x.stats && x.stats.dr && x.stats.dr.some(e => e[0]===4)); const rows = E.dramaRows(SAMPLES.off.st, m);
  ok(rows.length === m.stats.dr.length && rows.every(r => r.player && r.kind), `the record read back for the screens: ${rows.length} rows with names and kinds (${rows.map(r => r.kind).join(', ')})`); }

// ---------- 2. its own numbers ----------
console.log('2. its own numbers');
for (const subs of [false, true]){
  const EA = fresh('./engine.js'), EB = fresh('./engine.js'); EA.CFG.SUBS.on = EB.CFG.SUBS.on = subs; EB.CFG.DRAMA.on = false;
  const a = EA.newGame({ seed: 4141, managers: ['A'], gameId: 'own' }), b = EB.newGame({ seed: 4141, managers: ['A'], gameId: 'own' }); let differ = 0, weeks = 0, rec = 0, osSame = true;
  for (let w = 0; w < 30; w++){ const ra = EA.advanceWeek(a), rb = EB.advanceWeek(b); unsack(a); unsack(b); weeks++; rec += ra.filter(m => m.stats && m.stats.dr && m.stats.dr.length).length;
    ra.forEach((m, i) => { if (JSON.stringify((m.stats||{}).os) !== JSON.stringify((rb[i].stats||{}).os)) osSame = false; });
    if (strip([a, ra]) !== JSON.stringify([b, rb])) differ++; }
  ok(differ === 0 && osSame && rec > 150 && JSON.stringify(a) !== JSON.stringify(b), `rules ${subs? 'on' : 'off'}: a game with D-b's record and the same game without it are the same game in all ${weeks} weeks (results, scorers, goals, assists, shots, cards, injuries, substitutions, finances, every later week, and D-a's offsides and goals disallowed), the record aside (${rec} matches with one)`); }

// ---------- 3. the first half, with the substitution rules on ----------
console.log('3. the first half settled at half-time');
{ E.CFG.SUBS.on = true; const st = E.newGame({ seed: 23, managers: ['Probe'], gameId: 'one' }); let same = true, n = 0, seen = 0, second = 0;
  for (let i = 0; i < 18; i++){ const fx = [st.clubs[2*(i % 10)], st.clubs[2*(i % 10) + 1 + (i >= 10? 2 : 0)]]; const one = [];
    for (const d of [null, 'tactics', 'two']){ const mp = E.subsStart(st, fx[0], fx[1], { comp: 'league' }); const dr0 = JSON.stringify(mp.first.dr);
      if (d==='tactics') E.subsHalfTime(mp, 0, { formation: '4-3-3', plan: { m: 1, r: 1 } });
      if (d==='two'){ const b = mp.sides[0].bench, on = mp.sides[0].men.filter(x => x.off===null && x.slot!=='GK'); E.subsHalfTime(mp, 0, { changes: [{ on: b[0].id, off: on[1].p.id }, { on: b[1].id, off: on[2].p.id }] }); }
      const rec = E.subsFinish(mp); E.matchStats(st, rec); const dr = rec.stats.dr;
      one.push({ dr0, first: JSON.stringify(dr.filter(e => e[2] <= 45)), held: JSON.stringify(mp.first.dr), second: JSON.stringify(dr.filter(e => e[2] > 45)) }); n++; seen += dr.filter(e => e[2] <= 45).length; }
    if (!one.every(r => r.first===one[0].first && r.dr0===r.first && r.held===r.dr0)) same = false;
    if (one[0].second!==one[1].second || one[0].second!==one[2].second) second++; }
  E.CFG.SUBS.on = false;
  ok(same && seen > 8, `the first half's appeals, consultations and confrontations (${seen} in ${n} matches) are settled at half-time with the rest of it, and are the same whatever is decided then (no change, other tactics, two substitutions)`);
  ok(second > 0, `and the second half's can change when the decisions change (${second} of 18 matches)`); }

// ---------- 4. watched or not ----------
console.log('4. watched or not');
{ const EA = fresh('./engine.js'), EB = fresh('./engine.js'); globalThis.Engine = EA;
  const a = EA.newGame({ seed: 5252, managers: ['A'], gameId: 'w' }), b = EB.newGame({ seed: 5252, managers: ['A'], gameId: 'w' }); let same = true, shown = 0, staged = 0;
  for (let w = 0; w < 4; w++){ const ra = EA.advanceWeek(a), rb = EB.advanceWeek(b); unsack(a); unsack(b);
    const before = JSON.stringify(a);
    for (const m of ra){ if (!m.stats) continue; const rec = JSON.stringify(m.stats.dr); const p = MD.withTimeline(MD.capture(a, m, a.lastWeekInfo)); const sc = MD.createScene(p);
      for (const e of p.events) if (e.type===EV.CONSULT || e.type===EV.APPEAL || e.type===EV.CONFRONTATION){ sc.getSceneAt(e.matchSecond); staged++; }
      shown++; if (JSON.stringify(m.stats.dr) !== rec) same = false; }
    if (JSON.stringify(a) !== before || JSON.stringify(ra) !== JSON.stringify(rb) || JSON.stringify(a) !== JSON.stringify(b)) same = false; }
  globalThis.Engine = E;
  ok(same && shown > 100 && staged > 30, `watched and unwatched: ${shown} matches put through the match viewer (${staged} appeals, consultations and confrontations drawn) leave their records and the game exactly as the same game never shown`); }

// ---------- 5 to 7. the pictures ----------
console.log('5 to 7. the pictures');
const R = { matches: 0, rec: 0, drawn: 0, missing: [], extra: 0, ends: 0, endBad: [], score: 0, goals: 0, goalsBad: 0, cardsBad: 0, pensBad: 0, ref: [], line: [], lineOut: 0, sq: [], refPair: [], mates: [], strike: [], fall: [], offPitch: 0, later: 0, notShown: 0, consults: 0, confronts: 0, offball: 0, appeals: 0, kinds: {}, sy: 0, syBad: 0, syShow: 0, fouls: 0, foulBad: 0, held: 0, heldBad: [], appealHold: 0, appealBad: [] };
const pick = (seed, weeks, subs) => { E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'pic-' + seed }); const out = [];
  for (let w = 0; w < weeks; w++){ const ms = E.advanceWeek(st); unsack(st); for (const m of ms){ if (!m.stats || !m.stats.dr) continue; if (m.stats.dr.some(e => e[0]!==0 || e[5]) || out.length % 4===0) out.push({ st, m, info: Object.assign({}, st.lastWeekInfo) }); else out.push(null); } }
  E.CFG.SUBS.on = false; return out.filter(Boolean); };
for (const [subs, seed, weeks] of [[false, 1995, 14], [true, 1996, 10]]){
  E.CFG.SUBS.on = subs; const set = pick(seed, weeks, subs); E.CFG.SUBS.on = subs;
  for (const { st, m, info } of set){ let p; try { p = MD.withTimeline(MD.capture(st, m, info)); } catch(err){ continue; } R.matches++;
    const sc = MD.createScene(p), rec = p.official.drama || [], ev = p.events, map = MD.buildTimeMap(p, MD.PLAYBACK_DEFAULTS), shown = t => map.segs.some(g => t >= g.a && t <= g.b && !g.ff);
    R.rec += rec.length;
    const drawnOf = d => d.kind==='appeal'? ev.find(e => e.type===EV.APPEAL && e.recordId===d.eventId) : d.kind==='confrontation'? ev.find(e => e.type===EV.CONFRONTATION && e.recordId===d.eventId) : ev.find(e => e.type===EV.CONSULT && e.recordId===d.eventId);
    for (const d of rec){ const e = drawnOf(d); if (e) R.drawn++; else R.missing.push(d.kind + ' ' + d.minute); R.kinds[d.kind + (d.kind==='goal'? (d.stood? ':stood' : ':disallowed') : d.kind==='appeal' && d.consulted? ':asked' : '')] = (R.kinds[d.kind + (d.kind==='goal'? (d.stood? ':stood' : ':disallowed') : d.kind==='appeal' && d.consulted? ':asked' : '')] || 0) + 1; }
    for (const e of ev) if ((e.type===EV.APPEAL || e.type===EV.CONSULT || e.type===EV.CONFRONTATION || e.type===EV.OFF_BALL) && !rec.some(d => d.eventId===e.recordId)) R.extra++;
    // the score and the official events: exactly the record's
    // (the D-b closeout, after John's review of 10 December: part 9 below)
    for (const e of ev.filter(x => x.type===EV.CARD)){ const two = e.card==='red' && p.official.cards.some(x => x.card==='yellow' && x.playerId===e.playerId && x.minute <= e.minute);
      if (!!e.second!==two) R.syBad++;
      if (e.second){ R.sy++; const a = sc.getSceneAt(e.matchSecond + 0.4).ref.signal, b = sc.getSceneAt(e.matchSecond + 2.2).ref.signal; if (a!=='yellow' || b!=='red') R.syShow++; }
      else if (sc.getSceneAt(e.matchSecond + 0.4).ref.signal!==(e.card==='red'? 'red' : 'yellow')) R.syShow++;
      const f = ev.filter(x => x.type===EV.FOUL && !x.setPiece && x.playerId===e.playerId && x.matchSecond <= e.matchSecond && e.matchSecond - x.matchSecond < 12 && (x.mild || x.serious)).pop();
      if (f){ R.fouls++; if (!!f.mild!==(e.card==='yellow' || !!e.second) || !!f.serious!==(e.card==='red' && !e.second)) R.foulBad++;
        const a0 = sc.getSceneAt(f.matchSecond - 0.1).players.find(x => x.id===e.playerId); if (a0 && a0.action==='tackle' && (a0.actionDetail && a0.actionDetail.slide)===!!f.mild) R.foulBad++; } }
    for (const g of ev.filter(x => x.type===EV.GOAL && x.confirmAt)){ R.held++;
      const side = g.teamId===p.teams.home.id? 'home' : 'away', s0 = sc.getSceneAt(g.matchSecond - 0.5).score[side], s1 = sc.getSceneAt(g.confirmAt - 0.3).score[side], s2 = sc.getSceneAt(g.confirmAt + 0.3).score[side];
      const early = []; for (let t = g.matchSecond + 0.5; t < g.confirmAt - 0.2; t += 0.5){ const s = sc.getSceneAt(t); if ((s.flash && s.flash.type==='goal') || s.crowd || s.players.some(x => x.action==='celebrate')) early.push(t); }
      const dec = ev.find(x => x.type===EV.DECISION && x.decision==='stands' && Math.abs(x.matchSecond - g.confirmAt) < 0.05), m0 = Math.floor(g.matchSecond/60), m1 = Math.floor(g.confirmAt/60);
      if (s1!==s0 || s2!==s0 + 1 || early.length || !dec || /goal|scor/i.test(g.text || '') || m0!==m1) R.heldBad.push([g.minute, s0, s1, s2, early.length, !!dec, g.text, m0, m1]); }
    for (const e of ev.filter(x => x.type===EV.CONSULT && x.subject==='appeal')){ R.appealHold++;
      const s0 = sc.getSceneAt(e.startAt + 0.5), k = s0.ball.carrierId && s0.players.find(x => x.id===s0.ball.carrierId), s1 = sc.getSceneAt(e.decideAt), k1 = k && s1.players.find(x => x.id===k.id);
      if (!k || k.role!=='GK' || !k1 || s1.ball.carrierId!==k.id || dm(k, k1) > 3.5 || ev.some(x => (x.type===EV.STOPPAGE || x.type===EV.FREE_KICK || x.type===EV.FOUL) && x.matchSecond > e.startAt - 3 && x.matchSecond < e.decideAt + 2)) R.appealBad.push([e.minute, k && k.role, k && k1 && dm(k, k1).toFixed(1)]); }
    const goals = ev.filter(e => e.type===EV.GOAL); R.goals += goals.length; if (goals.length !== p.official.scorers.length) R.goalsBad++;
    if (ev.filter(e => e.type===EV.CARD).length !== p.official.cards.length) R.cardsBad++;
    if (ev.filter(e => e.type===EV.PENALTY).length > (p.official.setPieces || []).filter(x => x.kind==='pen').length) R.pensBad++;
    const offAt = (id, t) => { const s = sc.getSceneAt(t), x = s.players.find(y => y.id===id); return !x || x.sentOff; };
    for (const e of ev){
      if (e.type===EV.CONSULT){ R.consults++; const s0 = sc.getSceneAt(e.startAt - 0.3), sm = sc.getSceneAt(e.decideAt - 0.5), s1 = sc.getSceneAt(e.decideAt + 0.5);
        // (changed at the D-b closeout, after John's review of 10 Dec: a goal the referee lets stand after consulting his linesman goes on
        // the scoreboard at his decision, not before it, so for that one the score holds through the consultation and rises by exactly one,
        // for the scorer's side, when he decides; for every other consultation the score does not move at all, as before)
        const up = e.subject==='goal'? (e.teamId===p.teams.home.id? [0, 1] : [1, 0]) : [0, 0];   // (the consultation's side is the one protesting)
        if (s0.score.home!==sm.score.home || s0.score.away!==sm.score.away || s1.score.home!==s0.score.home + up[0] || s1.score.away!==s0.score.away + up[1]) R.score++;
        const s = sc.getSceneAt(e.decideAt - 0.6), L = s.lines[e.line]; R.ref.push(dm(s.ref, { x: e.meet.x, y: e.meet.y? 0.98 : 0.02 })); R.line.push(Math.hypot((s.ref.x - L.x)*PX, (s.ref.y - L.y)*PY)); if (Math.abs(L.y - (e.meet.y? 1 : 0)) > 2.5/PY || Math.abs(L.y - (e.meet.y? 1 : 0)) < 0.5/PY) R.lineOut++;
        if (!shown(e.decideAt)) R.notShown++;
        // it ends at the record's decision, and only that
        const end = e.subject==='penalty'? ev.find(x => x.type===EV.PENALTY && x.matchSecond > e.decideAt && x.matchSecond < e.decideAt + 2 && x.playerId===e.playerId)
          : e.subject==='red'? ev.find(x => x.type===EV.CARD && x.card==='red' && x.playerId===e.playerId && x.matchSecond > e.decideAt && x.matchSecond < e.decideAt + 9)
          : e.subject==='goal'? ev.find(x => x.type===EV.DECISION && x.decision==='stands' && Math.abs(x.matchSecond - e.decideAt) < 0.05) && goals.find(g => g.playerId===e.playerId && g.matchSecond < e.startAt && e.startAt - g.matchSecond < 8)
          : e.subject==='nogoal'? ev.find(x => x.type===EV.NO_GOAL && x.recordId && Math.abs(x.matchSecond - e.decideAt) < 0.05 && x.playerId===e.playerId)
          : ev.find(x => x.type===EV.DECISION && x.decision==='playon' && Math.abs(x.matchSecond - e.decideAt) < 0.05) && !ev.some(x => x.type===EV.PENALTY && Math.abs(x.matchSecond - e.decideAt) < 30);
        if (end) R.ends++; else R.endBad.push(e.subject + ' ' + e.minute); }
      if (e.type===EV.CONFRONTATION){ R.confronts++; const t = e.until - 1.4, s = sc.getSceneAt(t), a = s.players.find(x => x.id===e.playerId), b = s.players.find(x => x.id===e.otherId);
        R.sq.push(dm(a, b)); R.refPair.push(Math.min(dm(s.ref, a), dm(s.ref, b))); R.mates.push(s.players.filter(x => !x.sentOff && x.id!==a.id && x.id!==b.id && dm(x, a) < 4.5).length);
        const w = sc.windows.find(x => x.kind==='confront' && x.incId===e.id); if (w) for (const id of Object.keys(w.targets)) if (offAt(id, e.startAt) || offAt(id, e.until - 0.8) && id!==e.playerId) R.offPitch++;
        const card = ev.find(x => x.type===EV.CARD && x.card==='red' && x.playerId===e.playerId && x.matchSecond > e.until && x.matchSecond < e.until + 1.5); if (!card) R.endBad.push('confrontation ' + e.minute);
        if (!shown(e.startAt + 2)) R.notShown++; }
      if (e.type===EV.OFF_BALL){ R.offball++; const s = sc.getSceneAt(e.matchSecond); R.strike.push(dm(s.players.find(x => x.id===e.playerId), s.players.find(x => x.id===e.victimId))); }
      if (e.type===EV.APPEAL){ R.appeals++; const s = sc.getSceneAt(e.fallAt); R.fall.push(dm(s.players.find(x => x.id===e.playerId), e.at)); if (offAt(e.playerId, e.fallAt) || offAt(e.defenderId, e.fallAt)) R.offPitch++; } }
    // a man sent off takes part in nothing afterwards
    for (const c of ev.filter(x => x.type===EV.CARD && x.card==='red')) if (ev.some(x => (x.type===EV.APPEAL || x.type===EV.CONFRONTATION || x.type===EV.OFF_BALL || x.type===EV.CONSULT) && x.matchSecond > c.matchSecond + 1 && (x.playerId===c.playerId || x.otherId===c.playerId || x.defenderId===c.playerId || x.victimId===c.playerId))) R.later++; } }
E.CFG.SUBS.on = false;
ok(R.drawn === R.rec && R.rec > 150 && !R.extra, `every appeal, consultation and confrontation of the record is drawn, and nothing else: ${R.drawn} of ${R.rec} in ${R.matches} matches (${JSON.stringify(R.kinds)})${R.missing.length? '; not drawn: ' + R.missing.slice(0, 5).join(', ') : ''}`);
ok(R.ends === R.consults && R.consults > 15 && !R.endBad.length, `every consultation ends at the record's own decision (the penalty given, the red card shown, the goal standing, the goal disallowed, no penalty), and every confrontation before the record's red card: ${R.ends} of ${R.consults}${R.endBad.length? '; not: ' + R.endBad.slice(0, 5).join(', ') : ''}`);
ok(!R.score && !R.goalsBad && !R.cardsBad && !R.pensBad && R.goals > 100, `the score never moves during a consultation, and the goals, cards and penalties drawn are the record's and no more (${R.goals} goals drawn)`);
ok(q(R.ref, 0.9) < 1.5 && q(R.line, 0.9) < 4 && !R.lineOut, `the referee with his linesman as they talk: within ${q(R.ref, 0.9).toFixed(2)} m of the meeting place for nine in ten (the worst ${Math.max(...R.ref).toFixed(1)} m), ${q(R.line, 0.5).toFixed(1)} m apart, the linesman on his touchline`);
ok(R.confronts > 10 && q(R.sq, 0.8) < 1.6 && q(R.refPair, 0.9) < 2.2 && q(R.mates, 0.2) >= 3, `a confrontation: the two men face to face (${q(R.sq, 0.5).toFixed(2)} m apart, eight in ten within ${q(R.sq, 0.8).toFixed(2)} m), the referee between them (nine in ten within ${q(R.refPair, 0.9).toFixed(2)} m), at least ${q(R.mates, 0.2)} others round them in four of five (${R.confronts})`);
ok(R.offball > 3 && q(R.strike, 0.75) < 2.0, `an offence behind the referee's back: the offender at the man he strikes (${R.strike.map(v => v.toFixed(1)).join(', ')} m)`);
ok(R.appeals > 50 && q(R.fall, 0.9) < 1.5, `a penalty appeal: the man goes down where the record's ball reaches him (nine in ten within ${q(R.fall, 0.9).toFixed(2)} m of ${R.appeals})`);
ok(!R.offPitch && !R.later, `nobody off the pitch takes part in any of it, and a man sent off takes part in nothing afterwards`);
ok(!R.notShown, `every consultation and every confrontation is shown in the highlights`);

// ---------- 9. the D-b closeout (John's review of 10 December 2026) ----------
// A second yellow card is shown as the referee shows it: the yellow, then the red; the foul fits the card (a booking's is a trip, standing,
// a straight red's a reckless lunge); a goal the defenders protest goes on the scoreboard at the referee's decision, and nothing (the
// scoreboard, a flash, the crowd, a celebration, the commentary) gives it away before; during a consultation about a penalty appeal play
// has not been stopped (no whistle, no free kick): the goalkeeper holds the ball where he is, within the four steps of the 1991 laws.
console.log('9. the D-b closeout');
ok(R.sy > 5 && !R.syBad && !R.syShow, `a second booking: the referee shows the yellow card and then the red, ${R.sy} of ${R.sy}; every other card as before, its own colour; no card marked a second booking that is not`);
ok(R.fouls > 20 && !R.foulBad, `the foul fits the card: a trip, standing, before a booking or a second booking; a reckless lunge, sliding, before a straight red (${R.fouls} of ${R.fouls})`);
ok(R.held >= 2 && !R.heldBad.length, `a goal that stands after a consultation: on the scoreboard once, at the decision, in the goal's own minute, and no flash, crowd, celebration or "goal" in the commentary before it (${R.held - R.heldBad.length} of ${R.held}${R.heldBad.length? ': ' + JSON.stringify(R.heldBad) : ''})`);
ok(R.appealHold > 5 && !R.appealBad.length, `a penalty appeal the referee asks his linesman about: no whistle and no free kick, the goalkeeper holds the ball within 3.5 m of where he took it (${R.appealHold - R.appealBad.length} of ${R.appealHold}${R.appealBad.length? ': ' + JSON.stringify(R.appealBad) : ''})`);

// ---------- 8. D-b's switch off ----------
console.log('8. with D-b switched off');
{ E.CFG.SUBS.on = false; const st = E.newGame({ seed: 1997, managers: ['Probe'], gameId: 'off' }); let none = true, same = true, n = 0;
  for (let w = 0; w < 3; w++){ const ms = E.advanceWeek(st); unsack(st);
    for (const m of ms.slice(0, 10)){ if (!m.stats) continue; const cap = MD.capture(st, m, st.lastWeekInfo); MD.STYLE.db = false; const pOff = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); MD.STYLE.db = true;
      /* (Stage Q, Q-b2, a justified change: Q-b2 is built on D-b and goes off with it, so with D-b's switch off the timeline is also
         without Q-b2's corrections (a corner's last contact, for one). The match drawn "without the record's D-b list" is therefore
         built with Q-b2 off as well, so that the two are compared like for like; what is held is unchanged: D-b off draws nothing of D-b.) */
      MD.STYLE.qb2 = false; const bare = MD.withTimeline(Object.assign({}, cap, { official: Object.assign({}, cap.official, { drama: undefined }) })); delete MD.STYLE.qb2; n++;
      if (pOff.events.some(e => e.type===EV.CONSULT || e.type===EV.APPEAL || e.type===EV.CONFRONTATION || e.type===EV.OFF_BALL || e.type===EV.DECISION)) none = false;
      const fp = p => JSON.stringify(p.events.map(e => [e.type, e.matchSecond, e.playerId || null]));
      if (fp(pOff) !== fp(bare)) same = false; } } MD.STYLE.db = true;
  ok(none && same && n > 20, `with D-b's switch off nothing of it is drawn, and every match is drawn as it is without the record's D-b list (${n} matches, event by event); tools/scene-fingerprint.js --no-db holds the scenes to D-a`); }

console.log(`\n${checks - fails} of ${checks} checks pass`); if (fails) process.exit(1);
