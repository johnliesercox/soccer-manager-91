'use strict';
// Stage Q, Q-a: Q8, the match viewer rebuilds a match from the match's own record (release-blocking; John, 10 and 11 December 2026).
// With the substitution rules on the viewer used to look the men up in the game's current list of players, so a match could not be
// drawn once a man who played in it had left the game. It now takes them from the record (the men of each side, scorers, cards, the
// injured, the men on the pitch at the end), with the current list as a fallback and the shirt number if neither has a man.
//   1. Q8's exact example (tools/q8-repro.js) is drawn, with every man named as in the record
//   2. a season's last match, rules on and off, two more seeds, drawn after the season has turned
//   3. after the match, men released, retired, transferred, retrained, their skill changed: the match is drawn exactly as before
//      (the same men, names, places, shirt numbers and every scene), rules on and off
//   4. a man in no list at all (an older save's worst case): the match is still drawn, the man shown by his shirt number
//   5. a rules-on game saved at half-time and loaded into a new engine: its match is drawn the same after the season-free reload,
//      and the first half drawn at half-time is the first half of the whole match
//   6. nothing is stored: a saved game is byte for byte what it was (the record already holds the men)
//   node test-history.js
const path = require('path'), { execFileSync } = require('child_process');
// CHANGED AT Q-b5e (John, 18 December 2026, 11:22): this suite holds the engine to older engines or to references recorded before the
// approved Q-b5e rules, so it runs with those five rules off (tools/rules-qb5d.js), as it already does for earlier approved changes.
// test-qb5e.js part 0 proves that switched off the engine is the Q-b5d engine in every field; the rules are held by test-qb5e.js.
const fresh = () => { const p = require.resolve('./engine.js'); delete require.cache[p]; return require('./tools/rules-qb5d.js')(require('./engine.js')); };
let E = fresh(); globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback']) require('./src/matchday/' + f + '.js');
const MD = globalThis.Matchday;
let passes = 0, fails = 0; const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const view = p => p.players.map(x => [x.id, x.teamId, x.name, x.role, x.shirtNo, !!x.sub].join('|')).sort().join(';');
const sceneFp = p => { const sc = MD.createScene(p); let h = 0; const end = p.events.length? p.events[p.events.length - 1].matchSecond : 0;
  for (let t = 0; t <= end; t += 2){ const s = sc.getSceneAt(t); for (const q of s.players){ h = (h*31 + Math.round(q.x*1e4) + 7*Math.round(q.y*1e4) + (q.id.length*13)) >>> 0; } h = (h*31 + Math.round(s.ball.x*1e4)) >>> 0; }
  return h + ':' + p.events.length; };
const draw = (st, m, info) => MD.withTimeline(MD.capture(st, m, info || st.lastWeekInfo));

console.log('1. Q8\'s exact example');
{ const out = execFileSync(process.execPath, [path.join(__dirname, 'tools/q8-repro.js')], { encoding: 'utf8' });
  ok(/matches captured 1 failed 0/.test(out), 'tools/q8-repro.js (unchanged): Arsenal v Manchester City, the last week of season 1, drawn after the season has turned (' + out.trim().split('\n').pop() + ')');
  E.CFG.SUBS.on = true; const st = E.newGame({ seed: 1994, managers: ['Probe'], gameId: 'freq-1994' }); let ms;
  for (let w = 0; w < 42; w++){ ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } }
  const m = ms.find(x => x.stats), gone = new Set(['2', '8', '66', '77']); const p = draw(st, m);
  const rec = {}; for (const x of m.xiH.concat(m.xiA)) rec[x.p.id] = x.p.name;
  const named = p.players.filter(x => gone.has(x.id)); E.CFG.SUBS.on = false;
  ok(named.length===4 && named.every(x => x.name===rec[x.id] && x.name && !/^No\. /.test(x.name)) && p.players.every(x => !st.players[x.id] || x.name===st.players[x.id].name),
    'the four men who left the game at the season\'s end are in it, named as the record has them (' + named.map(x => x.name).join(', ') + ')'); }

console.log('2. a season\'s last match, drawn after the season has turned');
{ let n = 0, departed = 0, drawn = 0;
  for (const subs of [true, false]) for (const seed of [1995, 1996]){
    E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'h' + seed }); let ms;
    for (let w = 0; w < 42; w++){ ms = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } }
    for (const m of ms){ n++; if ([...MD.menOf ? Object.keys(MD.menOf(m)) : []].some(id => !st.players[id])) departed++; try { const p = draw(st, m); MD.createScene(p); if (p.players.every(x => x.name)) drawn++; } catch(e){ console.log('   ', e.message.slice(0, 120)); } } }
  E.CFG.SUBS.on = false;
  ok(n >= 4 && drawn===n && departed >= 2, `${drawn} of ${n} drawn, rules on and off, ${departed} of them with men who had left the game`); }

console.log('3. after the match: released, retired, transferred, retrained, skill changed');
{ let matches = 0, same = 0, moved = 0;
  for (const subs of [true, false]){
    E.CFG.SUBS.on = subs; const st = E.newGame({ seed: 2027, managers: ['Probe'], gameId: 'hist' + subs }); let ms;
    for (let w = 0; w < 6; w++) ms = E.advanceWeek(st);
    for (const m of ms.slice(0, 6)){
      const before = draw(st, m), v0 = view(before), f0 = sceneFp(before);
      const men = Object.keys(MD.menOf(m)), saved = {}; let k = 0;
      for (const id of men){ const q = st.players[id]; if (!q) continue; saved[id] = Object.assign({}, q);
        switch (k++ % 5){
          case 0: delete st.players[id]; break;                                     // released
          case 1: delete st.players[id]; break;                                     // retired
          case 2: q.club = (q.club + 7) % st.clubs.length; break;                   // transferred
          case 3: q.pos = q.pos==='DEF'? 'FWD' : 'DEF'; break;                       // retrained
          case 4: q.skill = Math.max(1, q.skill - 9); q.age += 3; break;             // older, weaker
        } moved++; }
      const after = draw(st, m); matches++;
      if (view(after)===v0 && sceneFp(after)===f0) same++;
      for (const id in saved) st.players[id] = Object.assign(st.players[id] || {}, saved[id]);   // the game put back as it was
    } }
  E.CFG.SUBS.on = false;
  ok(matches===12 && same===matches, `${same} of ${matches} matches (rules on and off) drawn exactly as before, men, names, places, shirt numbers and every scene, after ${moved} changes to the men who played`); }

console.log('4. a man in no list at all');
{ E.CFG.SUBS.on = true; const st = E.newGame({ seed: 31, managers: ['Probe'], gameId: 'nolist' }); let ms; for (let w = 0; w < 3; w++) ms = E.advanceWeek(st);
  const m = ms.find(x => x.S && x.S.changes.some(c => c.length)) || ms.find(x => x.S); const id = m.S.slots[0][0][1][3][0];
  const strip = JSON.parse(JSON.stringify(m, (k, v) => (v && typeof v==='object' && v.id===id && v.name)? { id: v.id, pos: v.pos } : v));   // an older save's worst case: the record keeps him by number only
  for (const k of ['home', 'away']) strip[k] = m[k];
  const keep = st.players[id]; delete st.players[id]; let p = null, err = '';
  try { p = draw(st, strip); MD.createScene(p); } catch(e){ err = e.message; }
  st.players[id] = keep; E.CFG.SUBS.on = false;
  const him = p && p.players.find(x => x.id===String(id));
  ok(!!p && !!him && /^No\. \d+$/.test(him.name), `the match is still drawn; the man is shown by his shirt number ("${him? him.name : err}")`); }

console.log('5. a rules-on game saved at half-time and loaded into a new engine');
{ E = fresh(); globalThis.Engine = E; E.CFG.SUBS.on = true;
  let A = E.newGame({ seed: 4242, managers: ['Ann'], gameId: 'hreload', userClub: 0 }); for (let w = 0; w < 3; w++) E.advanceWeek(A);
  E.subsWeekStart(A); const pend = E.subsWeekPending(A); let firstPics = null;
  if (pend.length){ const it = pend[0], v = E.subsWeekView(A, it.i, it.s); try { firstPics = view(MD.withTimeline(MD.captureFirstHalf(A, v, { season: A.season, week: A.week }))); } catch(e){} }
  E.migrate(A); const saved = JSON.stringify(Object.assign({}, A, { lastResults: null, lastWeek: null }));
  const F = fresh(); globalThis.Engine = F; F.CFG.SUBS.on = true; const B = F.restore(JSON.parse(saved));
  let res = null; for (let i = 0; i < 6 && !res; i++){ for (let p = F.subsWeekPending(B); p.length; p = F.subsWeekPending(B)){ const it = p[0]; F.subsWeekDecide(B, it.mgr, [{ i: it.i, s: it.s, d: { changes: [] } }]); } res = F.subsWeekContinue(B, false); }
  const ms = (res && (res.results || res)) || B.lastResults || []; let drawn = 0, n = 0, firstSame = null;
  for (const m of (Array.isArray(ms)? ms : [])){ if (!m.S) continue; n++; try { const p = draw(B, m, B.lastWeekInfo); MD.createScene(p); drawn++;
    if (firstPics && m.home.id===A.clubs[A.userClub].id || firstPics && m.away.id===A.clubs[A.userClub].id){ const h1 = p.subs.halves[0]; firstSame = firstPics===view(h1); } } catch(e){ console.log('   ', e.message.slice(0, 120)); } }
  E = fresh(); globalThis.Engine = E;
  ok(n > 0 && drawn===n, `after loading in a new engine, the week's ${n} matches are drawn (${drawn})`);
  ok(firstSame===true, 'the first half drawn at half-time, before saving, has the same men, names, places and shirt numbers as the first half of the whole match after loading'); }

console.log('6. nothing more is stored');
// (Q-a, 11 December 2026: this check compared engine.js with Stage D's closing build, sha256 b9a97fe9...89b3, which showed that the
// Q8 cure needed no engine change and stored nothing. The engine has since gained Q13's switchable bench correction, off unless
// John adopts it, so the hash no longer fits; what the check was for is now tested directly: drawing every match of a week,
// rules on and off, leaves the game exactly as it would be saved. TESTING-BACKLOG.md, section 16.)
{ const E = fresh(); globalThis.Engine = E; let same = 0, n = 0;
  for (const on of [false, true]){ E.CFG.SUBS.on = on; const st = E.newGame({ seed: 4242, managers: ['Probe'], gameId: 'h6-' + on });
    for (let w = 0; w < 41; w++){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } }
    const ms = E.advanceWeek(st); const before = JSON.stringify(Object.assign({}, st, { lastResults: null }));
    for (const m of ms){ try { draw(st, m); n++; } catch(e){} }
    if (JSON.stringify(Object.assign({}, st, { lastResults: null })) === before) same++; }
  E.CFG.SUBS.on = false;
  ok(same === 2 && n >= 2, `drawing every match of a season's last week that keeps a full record, the ones the viewer can draw (${n}, rules off and on), leaves the game exactly as it would be saved: the cure is in the viewer alone and stores nothing`); }

console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
