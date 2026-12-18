'use strict';
// The free-agent counters correction (CFG.FIXES.FREE_AGENT_COUNTERS; approved by John on 29 November 2026).
//
// THE DEFECT. When a season turned, the old game set every player's appearances, goals, bookings and dismissals for the season back to
// nought by going through the clubs' squads. A player without a club at that moment (his contract had just run out, or he had been
// released) was missed and kept last season's. If a club then signed him he began the new season with them: "33 apps, 9 goals" in
// week 1, a place in the new season's top scorers, a ban after his first booking if he had carried four, and the standing of a regular
// in contract talks before he had played a match.
//
// THE CORRECTION. With the switch on, those four counters of a player without a club are set to nought when the season turns, like
// everyone else's. Nothing else.
//
// AN INTENTIONAL CHANGE FROM THE ENGINE BEFORE, AND A DIFFERENT KIND FROM THE EXTRA-TIME ONE. The extra-time correction changed a
// counter that nothing reads. This one changes two counters that the game does read: bookings decide bans (at 5, 10 and 15) and
// appearances decide whether a player counts as a regular. So from the first week in which a carried figure would have mattered, a
// game with the correction goes a different way from the same game without it: the same rules, a different run of events. John was
// told this before it was built (all twelve worlds measured first differed in their second or third season) and chose the full
// correction. This suite therefore cannot say "every result is identical to the engine before". It proves instead:
//
//   1. Switched off, the engine is the engine before (legacy/engine.ratings2.js, the engine as John approved it at stage 2), exactly:
//      every week of whole games, single manager and hot-seat. So nothing else in the engine moved.
//   2. Switched on, the engine is the engine before WITH THOSE FOUR COUNTERS OF THE PLAYERS WITHOUT A CLUB SET TO NOUGHT AT EACH TURN OF
//      THE SEASON, exactly: the old engine is played, the same reset is made to its game from outside each time the season turns, and
//      the two games are then the same in every field of every week for four seasons. So the correction is that reset and nothing
//      more: no rule of the match, of bans, of contracts, of development or of money is different, and no random number is drawn.
//   3. The first season of every game, before any season has turned, is identical to the engine before in every field.
//   4. When the season turns every player in the game starts from nought, those without a club included; in the engine before they
//      did not (so the test would notice the defect).
//   5. Nothing else of a free agent's is touched: his age, skill, potential, fitness, injury, ban, morale, wage and value are as the
//      engine before left them.
//   6. What is rightly last season's stays: his record of last season (matches, goals, assists, average rating) reads as it stood in
//      the last week, and clubs' all-time records and honours are untouched.
//   7. A free agent who signs begins the season correctly: nought at signing; then his appearances are the matches he started, his
//      goals the goals he scored and his bookings the cards he was shown; he is not a regular before he has played; he is not in the
//      top scorers without a goal. Every ban for bookings in the corrected game is for the bookings the player really has this season;
//      in the engine before some were not.
//   8. Saved games: a game saved by the engine before, with carried figures in it, opens with every figure as it was saved (nothing is
//      rewritten), plays on, and is put right at the next turn of the season. A game saved with the correction opens in the engine
//      before. No field is added and the format is unchanged.
//   9. Both rules switches turn the correction off, and the switch is used in one place in the engine.
const fs = require('fs'), path = require('path');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
// CHANGED AT Q-b5e (John, 18 December 2026, 11:22): this suite holds the engine to older engines or to references recorded before the
// approved Q-b5e rules, so it runs with those five rules off (tools/rules-qb5d.js), as it already does for earlier approved changes.
// test-qb5e.js part 0 proves that switched off the engine is the Q-b5d engine in every field; the rules are held by test-qb5e.js.
const fresh = f => { delete require.cache[require.resolve(f)]; const X = require('./tools/rules-qb5d.js')(require(f)); if (X.CFG && X.CFG.RECORDS && X.CFG.RECORDS.SETPIECE) X.CFG.RECORDS.SETPIECE.on = false; if (X.CFG && X.CFG.INCIDENTS) X.CFG.INCIDENTS.on = false; return X; };   // Milestone 4, stage B1 (4 December 2026) adds one more record that no older engine writes: penalties, direct free kicks and the shoot-out (CFG.RECORDS.SETPIECE). This suite compares the engine with engines from before it, so the engine is loaded with that record switched off. test-setpieces.js proves that switched off the engine is the Milestone 3 engine to the letter, and that switched on it adds that record and changes nothing else. (Stage D, D-a, 9 December 2026, a justified change in the same way: the officials' record, CFG.INCIDENTS, is switched off here too; test-incidents.js and test-subs-off.js prove it changes nothing else.)
const OLD = fresh('./legacy/engine.ratings2.js'), OLD2 = fresh('./legacy/engine.ratings2.js');   // two copies: an engine keeps one run of luck, so two games played side by side each need their own
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };
const whole = s => JSON.stringify(s, function(k, v){ return k === 'gameId'? 'x' : (k === 'form' && this === s)? undefined : v; });   // form: each club's latest results, kept since stage 4 for a scout's report. The stage 2 engine has no such record, so it is left out here by name and by place (the top of the game) and nothing else is
const FOUR = ['apps', 'goals', 'yellows', 'reds'];
const carries = p => FOUR.some(k => p[k]);
const loose = s => Object.values(s.players).filter(p => p.club === -2);
const reset = s => { let n = 0; for (const p of loose(s)){ if (carries(p)) n++; for (const k of FOUR) p[k] = 0; } return n; };   // the correction, made from outside
const WORLDS = [{ seed: 301, userClub: 20 }, { seed: 302, userClub: 5 }, { seed: 303, userClub: 77 }, { seed: 304, managers: ['Ann', 'Bob', 'Cy'] }];

// ---- 1. switched off: the engine before, exactly ----
{ const E = fresh('./engine.js'); ok(E.CFG.FIXES.FREE_AGENT_COUNTERS === true, 'the correction is on when nothing is chosen'); E.CFG.FIXES.FREE_AGENT_COUNTERS = false;
  let weeks = 0, bad = 0, turns = 0;
  for (const opts of [WORLDS[0], WORLDS[3], { seed: 305, userClub: 44 }]){ const a = E.newGame(opts), b = OLD.newGame(opts);
    for (let s = 0; s < 3; s++){ const season = a.season; while (a.season === season){ E.advanceWeek(a); OLD.advanceWeek(b); unsack(a); unsack(b); weeks++; if (whole(a) !== whole(b)) bad++; } turns++; } }
  ok(bad === 0, `switched off, the engine is the engine before in every field of every week: ${weeks} weeks of three games (one of them three managers at one machine), through ${turns} turns of the season (${bad} weeks differ)`);
  // and for as long as the long balance benches play: ten seasons, one manager and four, every field compared at every turn of the
  // season and in the last week (the benches that measure training and retraining over ten seasons are functions of exactly this)
  let long = 0, longBad = 0, longTurns = 0;
  for (const opts of [{ seed: 306, userClub: 20 }, { seed: 307, managers: ['Ann', 'Bob', 'Cy', 'Di'] }]){ const a = E.newGame(opts), b = OLD.newGame(opts);
    for (let s = 0; s < 10; s++){ const season = a.season; while (a.season === season){ E.advanceWeek(a); OLD.advanceWeek(b); unsack(a); unsack(b); long++; } longTurns++; if (whole(a) !== whole(b)) longBad++; } }
  ok(longBad === 0 && longTurns === 20, `and it stays so for ten seasons, one manager and four at one machine: ${long} weeks, the whole game the same at each of ${longTurns} turns of the season`); }

// ---- 2 to 7. switched on, against the engine before with the same reset made from outside ----
{ const E = fresh('./engine.js');
  let weeks = 0, bad = 0, turns = 0, firstSeasonBad = 0, firstSeasonWeeks = 0, resetCount = 0, looseSeen = 0, nonzeroNew = 0, playersAtTurn = 0, nonzeroOldPlain = 0, otherFieldsBad = 0, otherFieldsChecked = 0;
  let lastBad = 0, lastChecked = 0, recordsBad = 0, signed = 0, signedBad = [], apBad = 0, apChecked = 0, banBad = 0, banChecked = 0, topBad = 0, topChecked = 0;
  for (const opts of WORLDS){ const a = E.newGame(opts), b = OLD.newGame(opts); const plain = OLD2.newGame(opts);   // plain: the engine before, left alone, for as long as it keeps step
    let plainInStep = true, tally = {}, formerLoose = new Set(), rec = {};
    for (let s = 0; s < 4; s++){ const season = a.season;
      while (a.season === season){
        const ra = E.advanceWeek(a); OLD.advanceWeek(b); unsack(a); unsack(b); weeks++; if (plainInStep){ OLD2.advanceWeek(plain); unsack(plain); }
        const turned = a.season !== season;
        // each player's season added up from the matches themselves (the week in which the season turns still holds the old season's
        // last matches), to hold next season's "last season" line to
        for (const m of ra){ if (!m.stats) continue; for (const r of E.statRows(m.stats)){ if (!((r.side === 'H'? m.home : m.away).div >= 1)) continue;   /* a record is kept for players of the four divisions, not of clubs abroad */ const t = rec[r.id] = rec[r.id] || { n: 0, g: 0, a: 0, t: 0 }; t.n++; t.t += r.rating; } m.scorers.forEach((k, i) => { if (rec[k.p.id]) rec[k.p.id].g++; const mk = m.stats.as[i]; if (mk && rec[mk]) rec[mk].a++; }); }
        if (turned){ turns++; signed += [...formerLoose].filter(id => a.players[id] && a.players[id].club >= 0).length;
          // 4. in the engine before, left alone, players without a club carried figures; note them, and what else they hold
          const oldLoose = loose(b); looseSeen += oldLoose.length; nonzeroOldPlain += oldLoose.filter(carries).length;
          // 5. nothing else of theirs differs between the two games at this moment
          for (const q of oldLoose){ const p = a.players[q.id]; otherFieldsChecked++; const strip = x => JSON.stringify(x, (k, v) => FOUR.indexOf(k) >= 0? undefined : v); if (!p || strip(p) !== strip(q)) otherFieldsBad++; }
          resetCount += reset(b);                                                       // the same reset, made from outside
          // 4. with the correction, every player in the game starts the season from nought
          for (const id in a.players){ playersAtTurn++; if (carries(a.players[id])) nonzeroNew++; }
          // 6. what is rightly last season's stays
          for (const p of loose(a)){ const was = rec[p.id]; if (!was) continue; lastChecked++; const r = E.playerRecord(a, p); if (!r.last || r.last.matches !== was.n || r.last.goals !== was.g || r.last.assists !== was.a || r.last.average !== Math.round(was.t/was.n)/10 || (r.now && r.now.matches)){ lastBad++; if (lastBad < 3) console.log('   ', p.name, JSON.stringify(r), JSON.stringify(was)); } }
          rec = {};
          if (JSON.stringify([a.records, a.honours]) !== JSON.stringify([b.records, b.honours])) recordsBad++;
          tally = {}; formerLoose = new Set(loose(a).map(p => p.id)); }
        else {
          // 7. this season's true counts, from the matches themselves
          for (const m of ra){ for (const x of m.xiH.concat(m.xiA)){ const t = tally[x.p.id] = tally[x.p.id] || { ap: 0, g: 0, y: 0, r: 0 }; t.ap++; }
            for (const k of m.scorers){ (tally[k.p.id] = tally[k.p.id] || { ap: 0, g: 0, y: 0, r: 0 }).g++; }
            for (const c of m.cards){ const t = tally[c.p.id] = tally[c.p.id] || { ap: 0, g: 0, y: 0, r: 0 }; if (c.type === 'Y') t.y++; else t.r++; }
            for (const bn of (m.bans || [])){ const mt = /^(\d+) bookings$/.exec(bn.why || ''); if (!mt) continue; banChecked++; if (+mt[1] !== (tally[bn.p.id] || {}).y) banBad++; } }
          if (a.season > 1) for (const id of formerLoose){ const p = a.players[id]; if (!p || p.club < 0) continue; const t = tally[id] || { ap: 0, g: 0, y: 0, r: 0 }; apChecked++;
            if (p.apps !== t.ap || p.goals !== t.g || p.yellows !== t.y || p.reds !== t.r){ apBad++; if (signedBad.length < 3) signedBad.push(`${p.name}: ${p.apps} apps ${p.goals} goals ${p.yellows} bookings, played ${t.ap}, scored ${t.g}, booked ${t.y}`); } }
          if (a.season > 1 && a.week % 7 === 0) for (const d of [1, 2, 3, 4]){ topChecked++; if (E.topScorers(a, d, 10).some(p => p.goals !== ((tally[p.id] || {}).g || 0))) topBad++; } }
        // 2. the two games are the same in every field
        if (whole(a) !== whole(b)) bad++;
        // 3. and until the first turn the engine before, left alone, is the same too
        if (plainInStep){ if (a.season === 1){ firstSeasonWeeks++; if (whole(a) !== whole(plain)) firstSeasonBad++; } else plainInStep = false; } }
      } }
  ok(bad === 0, `switched on, the engine is the engine before with those four counters of the players without a club set to nought at each turn of the season, and nothing else: the two games are the same in every field of every one of ${weeks} weeks, four games of four seasons, one of them hot-seat (${bad} weeks differ)`);
  ok(firstSeasonBad === 0 && firstSeasonWeeks >= 160, `a first season, before any season has turned, is the engine before in every field (${firstSeasonWeeks} weeks)`);
  ok(nonzeroNew === 0 && playersAtTurn > 20000, `when the season turns every player in the game starts from nought, those without a club included (${playersAtTurn} players looked at over ${turns} turns; ${nonzeroNew} with a figure left)`);
  ok(nonzeroOldPlain > 30 && resetCount === nonzeroOldPlain, `in the engine before they did not: ${nonzeroOldPlain} of ${looseSeen} players without a club at those turns kept last season's figures, so this suite would notice the defect`);
  ok(otherFieldsBad === 0 && otherFieldsChecked === looseSeen, `nothing else of theirs is touched: age, skill, potential, fitness, injury, ban, morale, wage, value and every other field of ${otherFieldsChecked} such players are as the engine before left them`);
  ok(lastBad === 0 && lastChecked > 30, `what is rightly last season's stays: ${lastChecked} of them had a record of the season just ended, and its line for last season (matches, goals, assists, average rating) is exactly that season added up from its matches`);
  ok(recordsBad === 0, 'and the clubs\' all-time records and the honours are the same at every turn');
  ok(signed > 10 && apChecked > 200 && apBad === 0, `a free agent who signs begins correctly: ${signed} of them joined clubs, and in every one of ${apChecked} player-weeks afterwards his appearances are the matches he started, his goals the goals he scored and his bookings and dismissals the cards he was shown` + (signedBad.length? ' | ' + signedBad.join(' || ') : ''));
  ok(banChecked > 150 && banBad === 0, `every ban for bookings is for the bookings the player really has this season (${banChecked} such bans)`);
  ok(topChecked > 40 && topBad === 0, `and after the first season the top scorers lists are the goals really scored that season (${topChecked} lists)`); }

// ---- 7 again: the engine before, to show what the correction puts right; and a signing through the manager's own hands ----
{ let banChecked = 0, banEarly = 0, top = 0, topCarried = 0;
  for (const opts of WORLDS){ const b = OLD.newGame(opts); let tally = {};
    for (let s = 0; s < 4; s++){ const season = b.season; while (b.season === season){ const rb = OLD.advanceWeek(b); unsack(b); if (b.season !== season){ tally = {}; continue; }
        for (const m of rb){ for (const c of m.cards) if (c.type === 'Y') tally[c.p.id] = (tally[c.p.id] || 0) + 1; for (const bn of (m.bans || [])){ const mt = /^(\d+) bookings$/.exec(bn.why || ''); if (!mt) continue; banChecked++; if (+mt[1] !== tally[bn.p.id]) banEarly++; } } } } }
  ok(banEarly > 0, `in the engine before, ${banEarly} of ${banChecked} bans for bookings in the same four games fell on a player who did not have that many bookings that season: he had carried the rest`);
  // the manager signs a free agent in the first week of a new season
  const E = fresh('./engine.js'); const play = (X, st) => { const season = st.season; while (st.season === season){ X.advanceWeek(st); unsack(st); } };
  const a = E.newGame({ seed: 311, userClub: 20 }), b = OLD.newGame({ seed: 311, userClub: 20 }); play(E, a); play(OLD, b);
  const cand = OLD.freeAgentsList(b).filter(p => p.apps >= 10 && a.players[p.id] && a.players[p.id].club === -2 && p.skill <= E.CFG.DIV_MEAN[a.clubs[20].div] + 16 && E.squadOf(a, a.clubs[20]).filter(x => x.skill > p.skill).length >= 5);   // not one of the club's best three, who count as stars whatever they have played
  ok(cand.length > 0, `a new season begins with ${cand.length} free agent(s) who played ten matches or more last season and can be signed`);
  if (cand.length){ const id = cand[0].id, q = b.players[id], p = a.players[id]; const sign = (X, st) => { const c = st.clubs[20]; c.balance = Math.max(c.balance, 2000000); while (c.players.length > 18){ const out = X.squadOf(st, c).sort((x, y) => x.skill - y.skill)[0]; c.players = c.players.filter(i => i !== out.id); out.club = -1; } let r; for (let i = 0; i < 6 && !(r && r.ok); i++) r = X.signFreeAgent(st, id, X.contractAsk(st, st.players[id]) * 2, 2); return r; };
    const rb = sign(OLD, b), ra = sign(E, a);
    ok(rb && rb.ok && q.club === 20 && q.apps >= 10 && OLD.playerStatus(b, q) === 'regular', `in the engine before he signs with ${q.apps} appearances, ${q.goals} goals and ${q.yellows} bookings to his name, and counts as a regular before he has played`);
    ok(ra && ra.ok && p.club === 20 && !carries(p) && E.playerStatus(a, p) !== 'regular', `with the correction he signs with none (${p.apps} appearances, ${p.goals} goals, ${p.yellows} bookings, ${p.reds} dismissals) and does not count as a regular (${E.playerStatus(a, p)})`);
    ok(E.topScorers(a, a.clubs[20].div, 50).every(x => x.id !== id || x.goals > 0) && !E.topScorers(a, a.clubs[20].div, 50).some(x => x.goals > 0), 'and nobody is among the top scorers before a match has been played');
    let started = 0, scored = 0, booked = 0; for (let w = 0; w < 10; w++){ const rs = E.advanceWeek(a); unsack(a); for (const m of rs){ if (m.xiH.concat(m.xiA).some(x => x.p.id === id)) started++; scored += m.scorers.filter(k => k.p.id === id).length; booked += m.cards.filter(c => c.p.id === id && c.type === 'Y').length; } }
    ok(p.apps === started && p.goals === scored && p.yellows === booked, `ten weeks on his page is the truth: ${p.apps} appearances for ${started} matches started, ${p.goals} goals for ${scored} scored, ${p.yellows} bookings for ${booked} shown`); } }

// ---- 8. saved games ----
{ const E = fresh('./engine.js'); const b = OLD.newGame({ seed: 321, userClub: 20 }); const season = b.season; while (b.season === season || b.week < 9){ OLD.advanceWeek(b); unsack(b); }
  const carriedAtClubs = Object.values(b.players).filter(p => p.club >= 0 && p.apps > b.clubs[p.club].matches + 2);
  const saved = JSON.stringify(b); const a = E.restore(JSON.parse(saved)), again = OLD.restore(JSON.parse(saved));
  ok(carriedAtClubs.length > 0, `a game saved by the engine before in week ${b.week} of its second season holds ${carriedAtClubs.length} player(s) at clubs with last season's figures carried in`);
  ok(whole(a) === whole(again) && a.v === again.v, 'it opens with every figure as it was saved: nothing is rewritten, and the format is the same (' + a.v + ')');
  ok(carriedAtClubs.every(q => FOUR.every(k => a.players[q.id][k] === q[k])), 'those players\' figures are exactly what the save held');
  let err = null; try { const s2 = a.season; while (a.season === s2){ E.advanceWeek(a); unsack(a); } } catch (e){ err = e; }
  ok(!err && Object.values(a.players).every(p => !carries(p)), 'it plays on to the end of the season, and at the turn every player starts from nought' + (err? ' (' + err.message + ')' : ''));
  // the other way: a game saved with the correction, opened by the engine before
  const n = E.newGame({ seed: 322, userClub: 20 }); const s1 = n.season; while (n.season === s1 || n.week < 5){ E.advanceWeek(n); unsack(n); } const txt = JSON.stringify(n); let err2 = null, o = null; try { o = OLD.restore(JSON.parse(txt)); for (let w = 0; w < 6; w++){ OLD.advanceWeek(o); unsack(o); } } catch (e){ err2 = e; }
  ok(!err2 && o && o.week === n.week + 6, 'a game saved with the correction opens in the engine before and plays on' + (err2? ' (' + err2.message + ')' : ''));
  const keysOf = s => { const set = new Set(); JSON.stringify(Object.assign({}, s, { form: undefined }), function(k, v){ if (k && isNaN(+k)) set.add(k); return v; }); return [...set].sort().join(); };   // (the record of latest results apart: that is stage 4's, not this correction's)
  const x = E.newGame({ seed: 323, userClub: 20 }), y = OLD.newGame({ seed: 323, userClub: 20 }); for (let w = 0; w < 50; w++){ E.advanceWeek(x); OLD.advanceWeek(y); unsack(x); unsack(y); }
  ok(keysOf(x) === keysOf(y), 'the correction adds no field to a saved game'); }

// ---- 9. the rules switches, and where the switch is used ----
{ for (const q of ['?rules=1.8', '?rules=1.7']){ global.location = { search: q }; const X = fresh('./engine.js'); ok(X.CFG.FIXES.FREE_AGENT_COUNTERS === false && X.CFG.FIXES.ET_GOALS_ONCE === false, `under ${q} the correction is off, so the switch still reproduces that version exactly`); }
  // under a rules switch the engine is the engine before under the same switch, through a turn of the season
  { global.location = { search: '?rules=1.8' }; const X = fresh('./engine.js'), Y = fresh('./legacy/engine.ratings2.js'); const a = X.newGame({ seed: 331, userClub: 20 }), b = Y.newGame({ seed: 331, userClub: 20 }); let bad = 0, n = 0; for (let w = 0; w < 60; w++){ X.advanceWeek(a); Y.advanceWeek(b); unsack(a); unsack(b); n++; if (whole(a) !== whole(b)) bad++; }
    ok(bad === 0 && a.season === 2, `under ?rules=1.8 the engine is the engine before under ?rules=1.8 in every field, ${n} weeks through a turn of the season`); }
  delete global.location; ok(fresh('./engine.js').CFG.FIXES.FREE_AGENT_COUNTERS === true, 'and it is on again when nothing is chosen');
  const src = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8'); const uses = src.split('\n').filter(l => !l.trim().startsWith('//') && /FREE_AGENT_COUNTERS/.test(l));
  const acting = uses.filter(l => /if \(CFG\.FIXES\.FREE_AGENT_COUNTERS\)/.test(l));
  ok(uses.length === 4 && acting.length === 1 && /p\.goals = 0; p\.apps = 0; p\.yellows = 0; p\.reds = 0;/.test(acting[0]) && !/rand|rInt|rNorm/.test(acting[0]), `the switch is declared once, acted on in one line (which sets those four counters and draws no random number) and turned off by the two rules switches (${uses.length} lines)`); }

console.log(`${checks} checks, ${fails} failures`);
console.log(fails? 'FREE-AGENT COUNTERS TESTS FAILED' : 'FREE-AGENT COUNTERS TESTS OK');
process.exit(fails? 1 : 0);
