'use strict';
// Stage Q, Q-b2 (John, 13 December 2026, 15:32; MATCHDAY-STAGE-Q-B2-BRIEF.md, sections 6 and 7): the connected passages.
//
//   node test-passages.js
//
// "1. Free kicks delivered into the penalty area, leading to headers, volleys, saves or clearances. 2. Ordinary attacking throw-ins
// leading to crosses or shots. 3. Rebounds, deflections, second attempts and goalmouth scrambles. 4. Players beating defenders and
// then creating or taking a chance. 5. Counterattacks following tackles or interceptions. 6. Varied corner sequences, including
// near-post flick-ons, far-post deliveries and second balls." "I want these passages to develop naturally rather than become a new
// collection of repetitive scripted sequences. Please ensure there is sufficient variation in the build-up, player movement,
// delivery, finish and outcome." "The connected passages must not manufacture additional shots, goals, assists, cards, injuries
// or substitutions." "the sequence remains consistent with the official score, recorded events, player eligibility and
// chronological order." "no events should be moved across half-time, substitutions, dismissals or other significant changes in
// the match state."
//
// Over a sample of drawn matches (substitution rules off and on) this suite holds that:
//   1. each of the six passages happens, and the record's goals are given them too (a break, a defender beaten, a free kick
//      delivered, a corner with a shape);
//   2. no attempt is manufactured: every attempt drawn that is not a goal is one of its taker's recorded shots, on target or off
//      as the record has them (none overdrawn); every goal is one of the record's, by its scorer, in its minute; the cards,
//      substitutions and injuries are the record's and no others;
//   3. nothing crosses a change in the state of the match: a passage lies within one half, with no substitution, injury, dismissal
//      or stoppage inside it, and no card but the booking for the foul its own free kick is given for;
//   4. everyone who takes part in a passage is on the pitch at the time: not sent off, not taken off or carried off, not yet to come on;
//   5. the events are in the order they happen: nothing in a passage is dated before what leads to it;
//   6. they vary: each kind comes out in several ways, no one way most of the time, and their attempts are struck and end in
//      every way an attempt can;
//   7. they are played by men who are there: every kick, header, volley, block and save inside a passage is within its contact
//      tolerance (the ball-contact audit's own measure and tolerances, unchanged);
//   8. a record without the players' shots (a build before stage B2) is given none of them, and with Q-b2 off there are none.
const path = require('path'), ROOT = __dirname;
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, P = MD.PERIODS;
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else fails++; console.log((c? 'ok   ' : 'FAIL ') + m); };
const SHOTS = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_BLOCKED, EV.SHOT_POST]);
const KIND = k => k.replace(/^corner-.*/, 'corner');
const NAMES = { freekick: 'a free kick delivered', throwin: 'a throw-in worked', second: 'a block dropping loose', takeon: 'a defender beaten', counter: 'a break', corner: 'a corner with a shape' };

function sample(n){ const caps = [];
  for (const [subs, seed, share] of [[false, 6161, 2/3], [true, 6162, 1/3]]){ E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'ps-' + seed }); let k = 0;
    for (let w = 0; w < 30 && k < n*share; w++){ const ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of ms){ if (k >= n*share) break; let c; try { c = MD.capture(st, m, st.lastWeekInfo); } catch (e){ continue; } caps.push(c); k++; } } }
  E.CFG.SUBS.on = false; return caps; }
const caps = sample(90), pres = caps.map(c => MD.withTimeline(JSON.parse(JSON.stringify(c))));
// the passages of a match: each with its kind, its events and whether the record's goal ends it
function passagesOf(p){ const out = [], ev = p.events, seen = new Set();
  for (let i = 0; i < ev.length; i++){ const e = ev[i]; if (!e.psg) continue; const k = KIND(e.psg);
    if (e.type===EV.GOAL){ if (k!=='counter') continue; // a goal on the break: from the tackle it started from (tagged too, with no chance of its own) to the goal
      let j = i - 1; while (j >= 0 && !(ev[j].psg==='counter' && ev[j].type!==EV.GOAL) && e.matchSecond - ev[j].matchSecond < 20) j--; const from = (j >= 0 && ev[j].psg==='counter' && e.matchSecond - ev[j].matchSecond < 20)? j : i;
      out.push({ kind: k, goal: true, events: ev.slice(from, i + 1).filter(x => x.teamId===e.teamId || x===ev[from] || x.chanceId===e.chanceId) }); continue; }
    if (k==='counter' && !e.chanceId) continue;   // (the tackle a goal on the break starts from: counted at the goal)
    const id = e.chanceId + ':' + k; if (seen.has(id)) continue; seen.add(id);
    const evs = ev.filter(x => x.chanceId===e.chanceId && x.matchSecond >= e.matchSecond - (e.duration || 0) - 1e-6);
    out.push({ kind: k, goal: evs.some(x => x.type===EV.GOAL), events: evs }); }
  return out; }
const ALL = pres.map(p => ({ p, list: passagesOf(p) }));
console.log(`(${pres.length} matches, substitution rules off and on)`);

// ---------- 1. each of the six happens ----------
{ const T = {}, G = {}; for (const { list } of ALL) for (const q of list){ T[q.kind] = (T[q.kind] || 0) + 1; if (q.goal) G[q.kind] = (G[q.kind] || 0) + 1; }
  const n = pres.length, per = k => (T[k] || 0)/n, NEED = { freekick: 0.4, throwin: 0.5, second: 0.1, takeon: 0.25, counter: 0.5, corner: 0.2 };
  ok(Object.keys(NEED).every(k => per(k) >= NEED[k]), `1. each of the six passages happens (a match): ${Object.keys(NEED).map(k => NAMES[k] + ' ' + per(k).toFixed(2)).join(', ')}`);
  ok((G.counter || 0) >= 3 && (G.takeon || 0) >= 2 && (G.freekick || 0) >= 2 && (G.corner || 0) >= 1, `   and the record's goals are given them too: ${Object.keys(NEED).map(k => NAMES[k] + ' ' + (G[k] || 0)).join(', ')} (of ${pres.reduce((t, p) => t + p.events.filter(e => e.type===EV.GOAL && !e.so).length, 0)} goals)`);
  const shapes = pres.reduce((t, p) => { const x = p.events.passages || {}; t.near += x.cornerNear || 0; t.far += x.cornerFar || 0; t.second += x.cornerSecond || 0; return t; }, { near: 0, far: 0, second: 0 });
  ok(shapes.near >= 3 && shapes.far >= 3 && shapes.second >= 3, `   corners: to the near post ${shapes.near}, beyond the far post ${shapes.far}, the second ball ${shapes.second}`);
}

// ---------- 2. nothing is manufactured ----------
{ let over = 0, onOver = 0, offOver = 0, drawn = 0, goalsBad = 0, cardsBad = 0, subsBad = 0, injBad = 0, tagBad = 0; const ex = [];
  for (const p of pres){ over += p.events.overdrawn || 0; const SH = p.official.shots || {}; const goalsOf = {}; for (const s of p.official.scorers) if (s.playerId) goalsOf[s.playerId] = (goalsOf[s.playerId] || 0) + 1;
    const budget = {}; for (const pl of p.players){ const row = SH[pl.id] || [0, 0]; budget[pl.id] = { on: Math.max(0, row[1] - (goalsOf[pl.id] || 0)), off: Math.max(0, row[0] - row[1]) }; }
    for (const e of (p.official.setPieces || [])) if (e.outcome!=='goal' && budget[e.takerId]){ const b = budget[e.takerId]; if (e.outcome==='saved') b.on = Math.max(0, b.on - 1); else b.off = Math.max(0, b.off - 1); }
    const used = {};
    for (const e of p.events){ if (!SHOTS.has(e.type) || e.so || e.setPiece==='fk' || e.setPiece==='pen' || !e.playerId) continue; drawn++; const on = e.type===EV.SHOT_SAVED || (e.type===EV.SHOT_BLOCKED && e.line); const u = used[e.playerId] || (used[e.playerId] = { on: 0, off: 0 }); u[on? 'on' : 'off']++; }
    for (const id in used){ const b = budget[id] || { on: 0, off: 0 }; if (used[id].on > b.on){ onOver += used[id].on - b.on; if (ex.length < 3) ex.push(`${p.matchId} ${id} on target ${used[id].on} of ${b.on}`); } if (used[id].off > b.off){ offOver += used[id].off - b.off; if (ex.length < 3) ex.push(`${p.matchId} ${id} off target ${used[id].off} of ${b.off}`); } }
    // the goals, cards, substitutions and injuries: the record's and no others
    const G = p.events.filter(e => e.type===EV.GOAL && !e.so), rec = p.official.scorers;
    if (G.length !== rec.length || !G.every(g => rec.some(s => s.eventId===g.eventRef && (s.playerId || null)===(g.playerId || null) && s.minute===g.minute))) goalsBad++;
    for (const g of G) if (g.psg && !rec.some(s => s.eventId===g.eventRef)) tagBad++;
    const C = p.events.filter(e => e.type===EV.CARD); if (C.length !== p.official.cards.length || !C.every(c => p.official.cards.some(x => x.playerId===c.playerId && x.card===c.card && x.minute===c.minute))) cardsBad++;
    const subsRec = (p.subs && p.subs.changes)? p.subs.changes.length : 0; if (p.events.filter(e => e.type===EV.SUBSTITUTION).length !== subsRec) subsBad++;
    const injRec = (p.subs && p.subs.injuries)? p.subs.injuries.length : null; if (injRec!==null && p.events.filter(e => e.type===EV.INJURY).length > injRec) injBad++; }
  ok(over===0 && onOver===0 && offOver===0, `2. no attempt is manufactured: each of the ${drawn} attempts drawn that is not a goal is one of its taker's recorded shots, on target or off as the record has them (overdrawn ${over}; beyond a man's shots on target ${onOver}, off target ${offOver}${ex.length? ': ' + ex.join('; ') : ''})`);
  ok(goalsBad===0 && tagBad===0 && cardsBad===0 && subsBad===0 && injBad===0, `   every goal is one of the record's, by its scorer, in its minute (${goalsBad} matches otherwise); the cards (${cardsBad}), substitutions (${subsBad}) and injuries (${injBad}) are the record's and no others`);
}

// ---------- 3, 4, 5. the state of the match, eligibility, order ----------
{ let n = 0, cross = 0, inside = 0, cardIn = 0, notOn = 0, order = 0; const ex = [];
  const half = t => t < P.regulation.half? 1 : t < P.regulation.end? 2 : t < P.extraTime.half? 3 : 4;
  for (const { p, list } of ALL){ const ev = p.events;
    // who is on the pitch, and until or from when, by the official events
    const offFrom = {}, onFrom = {}; for (const e of ev){ if (e.type===EV.SENT_OFF && e.playerId) offFrom[e.playerId] = Math.min(offFrom[e.playerId] || 1e9, e.matchSecond - 1.01);
      if (e.type===EV.SUBSTITUTION){ if (e.playerId) offFrom[e.playerId] = Math.min(offFrom[e.playerId] || 1e9, e.matchSecond); if (e.onId) onFrom[e.onId] = e.matchSecond; }
      if (e.type===EV.INJURY && e.leaves && e.playerId) offFrom[e.playerId] = Math.min(offFrom[e.playerId] || 1e9, e.matchSecond); }
    const starters = new Set(p.players.filter(x => !(p.subs && p.subs.spans && p.subs.spans[x.id] && p.subs.spans[x.id][0] > 0)).map(x => x.id));
    for (const q of list){ n++; const a = q.events[0], b = q.events[q.events.length - 1], t0 = a.matchSecond - (a.duration || 0), t1 = b.matchSecond;
      if (half(t0 + 0.01) !== half(t1 - 0.01)){ cross++; if (ex.length < 4) ex.push(`${p.matchId} ${q.kind} ${t0.toFixed(0)}-${t1.toFixed(0)} across a half`); }
      for (const e of ev){ if (e.matchSecond <= t0 + 1e-6 || e.matchSecond >= t1 - 1e-6) continue;
        if ((e.type===EV.SUBSTITUTION && e.why!=='half-time') || e.type===EV.INJURY || e.type===EV.SENT_OFF || e.type===EV.STOPPAGE || e.type===EV.HALF_TIME || e.type===EV.FULL_TIME){ inside++; if (ex.length < 4) ex.push(`${p.matchId} ${q.kind} ${e.type} inside at ${e.matchSecond}`); }
        if (e.type===EV.CARD){ const foul = q.events.find(x => x.type===EV.FOUL && x.fkd); if (!(foul && foul.playerId===e.playerId && e.card==='yellow' && e.matchSecond - foul.matchSecond <= 3)){ cardIn++; if (ex.length < 4) ex.push(`${p.matchId} ${q.kind} a card inside at ${e.matchSecond}`); } } }
      let last = -1;
      for (const e of q.events){ const t = e.matchSecond - (e.duration || 0);
        for (const id of [e.playerId, e.toPlayerId, e.blockerId, e.keeperId, e.defenderId, e.byId, e.fkd && e.fkd.takerId, e.victimId].filter(Boolean)){ if ((offFrom[id]!==undefined && e.matchSecond > offFrom[id] + 1e-6) || (!starters.has(id) && !(onFrom[id]!==undefined && t >= onFrom[id] - 1e-6))){ notOn++; if (ex.length < 4) ex.push(`${p.matchId} ${q.kind} ${id} not on the pitch at ${e.matchSecond}`); } }
        if (e.matchSecond < last - 1e-6) order++; last = e.matchSecond; }
      // (and nothing that is struck is dated before the ball that came to its man has arrived)
      for (let i = 1; i < q.events.length; i++){ const e = q.events[i], pv = q.events[i - 1]; if (e.type===EV.TACKLE && pv.to && pv.toPlayerId && e.at && Math.abs(e.at.x - pv.to.x) < 1e-6 && Math.abs(e.at.y - pv.to.y) < 1e-6 && e.matchSecond < pv.matchSecond - 1e-6) order++; } }
    for (let i = 1; i < ev.length; i++) if (ev[i].matchSecond < ev[i - 1].matchSecond - 1e-9) order++; }
  ok(n > 200 && cross===0 && inside===0 && cardIn===0, `3. nothing crosses a change in the state of the match: of ${n} passages none runs across a half (${cross}), none has a substitution, injury, dismissal or stoppage inside it (${inside}), and none a card but the booking its own free kick is given for (${cardIn})${ex.length? ': ' + ex.join('; ') : ''}`);
  ok(notOn===0, `4. everyone who takes part in a passage is on the pitch at the time (${notOn} otherwise)`);
  ok(order===0, `5. the events are in the order they happen (${order} out of it)`);
}

// ---------- 6. they vary ----------
{ const S = {}, tech = {}, ends = {};
  for (const { list } of ALL) for (const q of list){ const sig = q.events.filter(e => e.type!==EV.CROWD).map(e => e.type + (e.technique && e.technique!=='kick'? ':' + e.technique : '') + (e.type===EV.SHOT_SAVED? ':' + e.save : e.type===EV.SHOT_WIDE? ':' + e.miss : e.type===EV.SHOT_POST? ':' + e.woodwork : e.type===EV.SHOT_BLOCKED? (e.line? ':line' : '') : '')).slice(0, 7).join('>');
      (S[q.kind] || (S[q.kind] = {}))[sig] = ((S[q.kind] || {})[sig] || 0) + 1;
      for (const e of q.events){ if (e.type===EV.GOAL){ ends.goal = (ends.goal || 0) + 1; tech[e.technique || 'kick'] = (tech[e.technique || 'kick'] || 0) + 1; }
        else if (SHOTS.has(e.type)){ const k = e.type===EV.SHOT_SAVED? 'saved (' + e.save + ')' : e.type===EV.SHOT_WIDE? e.miss : e.type===EV.SHOT_POST? 'the woodwork' : e.line? 'cleared off the line' : 'blocked'; ends[k] = (ends[k] || 0) + 1; tech[e.technique || 'kick'] = (tech[e.technique || 'kick'] || 0) + 1; } } }
  const rows = Object.keys(NAMES).map(k => { const t = S[k] || {}, n = Object.values(t).reduce((a, b) => a + b, 0), ways = Object.keys(t).length, top = n? Math.max(...Object.values(t))/n : 1; return { k, n, ways, top }; });
  ok(rows.every(r => r.n < 12 || (r.ways >= 4 && r.top <= 0.6)), `6. they vary: ${rows.map(r => `${NAMES[r.k]} comes out ${r.ways} ways in ${r.n} (the commonest ${(100*r.top).toFixed(0)}%)`).join('; ')}`);
  ok(['header', 'volley', 'first-time', 'kick'].every(t => (tech[t] || 0) >= 3) && Object.keys(ends).length >= 7, `   their attempts are struck every way (${Object.entries(tech).map(([k, v]) => k + ' ' + v).join(', ')}) and end every way (${Object.entries(ends).map(([k, v]) => k + ' ' + v).join(', ')})`);
}

// ---------- 7. played by men who are there ----------
{ const BA = require(path.join(ROOT, 'tools/ball-audit.js')); let n = 0, far = 0, inPsg = 0; const worst = {}, ex = [];
  const sub = ALL.filter((x, i) => i % 4===0 && x.list.length);
  for (const { p, list } of sub){ const rows = BA.auditMatch(p);
    for (const r of rows){ const q = list.find(x => { const a = x.events[0], b = x.events[x.events.length - 1]; return r.t >= a.matchSecond - (a.duration || 0) - 0.05 && r.t <= b.matchSecond + 2.5; }); if (!q) continue; inPsg++; n++;
      const lim = BA.CLASSES[r.cls].maxDist; worst[r.cls] = Math.max(worst[r.cls] || 0, r.dist); if (r.dist > lim + 1e-9){ far++; if (ex.length < 4) ex.push(`${p.matchId} t=${r.t} ${r.player} ${r.event} ${r.cls} ${r.dist} m (${q.kind})`); } } }
  ok(inPsg > 300 && far===0, `7. they are played by men who are there: of the ${inPsg} kicks, headers, volleys, blocks and saves inside the passages of ${sub.length} matches, ${far} are outside their contact tolerance (the furthest: ${Object.entries(worst).map(([k, v]) => k + ' ' + v.toFixed(2) + ' m of ' + BA.CLASSES[k].maxDist).join(', ')})${ex.length? ': ' + ex.join('; ') : ''}`);
}

// ---------- 8. only with the record's shots, and only with Q-b2 ----------
{ let oldPsg = 0, oldOk = 0, offPsg = 0;
  for (const c of caps.slice(0, 16)){ const old = JSON.parse(JSON.stringify(c)); delete old.official.shots; delete old.official.setPieces; const q = MD.withTimeline(old); oldOk++; if (q.events.some(e => e.psg) || q.events.passages) oldPsg++;
    MD.STYLE.qb2 = false; const r = MD.withTimeline(JSON.parse(JSON.stringify(c))); delete MD.STYLE.qb2; if (r.events.some(e => e.psg || e.fkd || e.flick) || r.events.passages) offPsg++; }
  ok(oldOk===16 && oldPsg===0 && offPsg===0, `8. a record without the players' shots (a build before stage B2) is given none of them (${oldPsg} of 16), and with Q-b2 off there are none (${offPsg} of 16)`);
}
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
