'use strict';
// Stage Q, Q-b5d: the text match (UI14). John's decisions of 17 December 2026, 18:51 (MATCHDAY-STAGE-Q-B5D-DECISIONS.md): Option A for
// all five, on the approved proposal (MATCHDAY-STAGE-Q-B5D-PROPOSAL.md). The screens only: the engine file is not changed and nothing
// new is stored. In the customer game as built and in the rules-on preview:
//   1  where it is chosen: the middle of the choices on the Pre-match screen, the Matchday screen (a second match, hot-seat), the
//      rules-on preview's four first-half choices in two rows of two, The first half screen, the second half after the team talk;
//      the durations stated for each way as approved (D5)
//   2  what it tells, over a season of one club's matches, extra time and a shoot-out included: every goal with its scorer and the
//      score, every card, injury and substitution of the record; every chance of the planned match (D1) at the same minute and with
//      the same outcome as the watched match's timeline, and no player given more shots, or more on target, than the record; every
//      line an event of the match; the shoot-out kick by kick, its winner only at the end
//   3  how long: every ordinary match of the season inside 60 seconds; extra time and a shoot-out told in full (D4)
//   4  the controls: Pause and Resume, 2x and Skip, pressed at random through whole matches: every line told once, in order, none
//      left out (his requirement); the board and the commentary never ahead of the clock: no goal, card or result shown early
//   5  the same match whichever way it is followed: watched, watched and skipped, told as text, told and skipped, instant: the saved
//      game the same text after every week, through fourteen weeks with a League Cup shoot-out; no random number drawn, and no
//      scene or picture prepared, by the text match
//   6  a week with two matches; a hot-seat game
//   7  the rules-on preview: the first half as text to the team talk; Skip to half-time lands on the team talk with its decision still
//      waiting; a change made at half-time told in the second half; the same game whichever first-half choice is pressed
//   8  a screen reader hears each new line; the board stays at the top and the controls at the foot while earlier lines are read
// The text match's clock is made to run fast in this suite (twenty times), so that whole matches are told in a few seconds: what is
// told and in what order does not depend on the clock. The phone layouts are held by test-qb5d-layout.js.
const fs = require('fs'), path = require('path');
const { boot } = require('./harness.js');
let passes = 0, fails = 0; const ok = (c, m) => { if (c){ passes++; if (process.env.SM91_VERBOSE) console.log('ok   ', m); } else { fails++; console.log('FAIL', m); } };
const PREVIEW = 'soccer-manager-91-subs-preview.html';
require('child_process').execSync('python3 build.py', { cwd: __dirname, env: Object.assign({}, process.env, { PREVIEW: 'subs' }), stdio: 'ignore' });
const T = e => e? e.textContent.replace(/\s+/g, ' ').trim() : '';
const q = (H, s) => Array.from(H.d.querySelectorAll(s));
// seeded random numbers for the page (as every suite), and the text match's clock running FAST times as fast
const page = (seed, FAST) => w => { let s = seed >>> 0; w.Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (FAST){ const p = w.performance, real = p.now.bind(p), t0 = real(); w.performance.now = () => t0 + (real() - t0)*FAST; } };
let collect = null; try { require('v8').setFlagsFromString('--expose-gc'); collect = require('vm').runInNewContext('gc'); } catch (e){}
const PAGES = [], done = () => { for (const H of PAGES.splice(0)){ try { H.w.close(); } catch (e){} } if (collect){ try { collect(); } catch (e){} } };
const game = async (o = {}) => { const H = boot(Object.assign({ pre: page(o.page || 1, o.fast === undefined? 20 : o.fast) }, o.file? { file: o.file } : {}, o.reduced? { reduced: true } : {})); PAGES.push(H); await H.start(o.names || ['John']); const A = H.app(), S = A.S, E = A.E;
  const g = E.newGame(Object.assign({ seed: o.seed || 19911216, userClub: o.club === undefined? 52 : o.club, gameId: 'qb5c' }, o.names? { managers: o.names } : {})); if (!o.names) g.managers[0].managerName = 'John'; S.state = g; S.hasSave = true;
  const pickAll = () => { const st = S.state; for (let i = 0; i < st.managers.length; i++) E.withManager(st, i, s => { const c = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, c, c.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); }); };
  const X = { H, A, S, E, pickAll, u: () => S.state.clubs[S.state.userClub],
    weeks(n, until){ const st = S.state; for (let w = 0; w < n; w++){ pickAll(); if (until && until(st)) break; if (o.each) o.each(X, st); E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } E.setCurrent(st, 0); } pickAll(); },
    async home(){ await A.save(); S.pm = null; A.go('home'); await H.sleep(15); },
    text(){ E.saveCurrent(S.state); return JSON.stringify(S.state); },
    feed(){ return q(H, '#mt-feed .mt-l').map(e => e.textContent.replace(/\s+/g, '')).reverse(); },   // oldest first, without spaces
    // through to the end of a text match (the button at its foot), and on to the result
    async toEnd(ms = 30000){ await H.waitFor(() => H.has('#mt-end'), 'the end of the text match', ms); } };
  return X; };
const MDof = H => H.w.Matchday;
const lineText = l => { const mn = l.min? `${l.min}'` : ''; return (mn + (l.kind === 'goal'? `GOAL! ${l.text}${l.score[0]}-${l.score[1]}` : l.kind === 'nogoal'? `NO GOAL ${l.text}` : l.text)).replace(/\s+/g, ''); };   // (compared without spaces: the screen's markup puts none between the minute and the words)

(async () => {
  // ---------------- 1. where it is chosen, and the durations stated
  { const X = await game(), { H, S } = X; X.weeks(12); await X.home(); await H.click('[data-a="play"]', 40);
    const go = q(H, '#act .pm-go [data-a]').map(b => b.dataset.a).join(' ');
    ok(go === 'pm-watch pm-text pm-instant' && T(H.d.querySelector('[data-a="pm-text"]')) === 'Text match' && H.d.querySelector('#act .pm-go').classList.contains('n3'), 'the Pre-match screen: Text match in the middle of the choices (' + go + ')');
    ok(/Watching takes about two minutes, a little less with goal replays off; the text match about 50 seconds\. Skip to the result at any time\./.test(H.text()), 'and the line under Your team gives the durations approved (D5)');
    await H.click('[data-a="pm-text"]', 80); ok(S.screen === 'matchtext' && !!S.md.text && !S.md.viewer && !H.has('canvas'), 'Text match opens the text match: no match viewer and no picture');
    ok(/^Text match/.test(T(H.d.querySelector('.mt-comp'))) && /League, week 13/.test(T(H.d.querySelector('.mt-comp'))) && T(H.d.querySelector('.mt-sc .t.us')) === 'Blackpool', 'its board names the competition, the clubs (his own in amber) and the score');
    ok(q(H, '#act [data-a]').map(b => b.dataset.a).join(' ') === 'mt-play mt-speed mt-skip' && /Pause/.test(T(H.d.querySelector('#mt-play'))) && /2x/.test(T(H.d.querySelector('#mt-speed'))) && /Skip to result/.test(H.act()), 'at its foot: Pause, 2x and Skip to result (D3)');
    await X.toEnd(); ok(/^Full time$/.test(T(H.d.querySelector('#mt-end'))) && /90'Full time/.test(T(H.d.querySelector('#mt-clock'))), 'at the end: Full time');
    await H.click('#mt-end', 80); ok(S.screen === 'matchresult', 'Full time goes to the result screen, as after a watched match');
    await H.click('[data-a="md-continue"]', 60); ok(S.screen === 'weekdone' && H.errors.length === 0, 'and on to the end of the week' + (H.errors.length? ': ' + H.errors[0] : '')); }
  { const X = await game({ club: 0 }), { H, S } = X; X.weeks(4); await X.home(); await H.click('[data-a="play"]', 40); await H.click('[data-a="pm-instant"]', 250); await H.waitFor(() => S.screen === 'matchresult', 'the result'); await H.click('[data-a="md-continue"]', 80);
    const b = q(H, '#main .b').map(x => x.dataset.a).filter(Boolean).join(' ');
    ok(S.screen === 'matchpick' && /^md-watch md-text md-instant/.test(b) && /About two minutes, a little less with goal replays off\. Skip to the result at any time\./.test(T(H.d.querySelector('[data-a="md-watch"]'))) && /About 50 seconds\. Skip to the result at any time\./.test(T(H.d.querySelector('[data-a="md-text"]'))), 'the Matchday screen (the European tie after the league match): Watch the match, Text match, Instant result, with the durations approved (' + b + ')'); }
  { const X = await game({ file: PREVIEW }), { H, S, E } = X; X.weeks(3); await X.home(); await H.click('[data-a="play"]', 40);
    const go = q(H, '#act .pm-go [data-a]').map(b => b.dataset.a).join(' ');
    ok(go === 'pm-htwatch pm-httext pm-htskip pm-htkeep' && H.d.querySelector('#act .pm-go').classList.contains('n4') && T(H.d.querySelector('[data-a="pm-httext"]')) === 'Text the first half', 'the rules-on preview: four first-half choices in two rows of two, Text the first half beside Watch (' + go + ')');
    ok(/Watching the first half takes about a minute; the text first half about 20 seconds\. Skip to half-time at any time\./.test(H.text()), 'and the durations approved (D5)');
    // The first half screen (reached when the half-time comes for a second match or in hot-seat): Text the first half among its choices
    await H.click('[data-a="pm-back"]', 20); E.subsWeekStart(S.state); await A2(X); const fb = q(H, '#main [data-a]').map(b => b.dataset.a).join(' ');
    ok(S.screen === 'htfirst' && fb === 'sb-htwatch sb-httext sb-htskip sb-htkeep' && /About a minute\. Skip to half-time at any time\./.test(T(H.d.querySelector('[data-a="sb-htwatch"]'))) && /About 20 seconds\. Skip to half-time at any time\./.test(T(H.d.querySelector('[data-a="sb-httext"]'))), 'The first half screen: Watch the first half, Text the first half, with the durations approved (' + fb + ')'); }
  done();
  async function A2(X){ X.S.ht = { mgr: 0 }; X.A.go('home'); await X.H.sleep(10); X.S.screen = 'home'; const items = X.E.subsWeekPending(X.S.state, 0); X.S.ht.v = X.E.subsWeekView(X.S.state, items[0].i, items[0].s); X.A.go('htfirst'); await X.H.sleep(20); }

  // ---------------- 2 and 3. what it tells, and how long: a season of one club's matches, read from the game's own module
  { const X = await game({ fast: 0 }), { H, S, E } = X, MD = MDof(H), st = S.state, us = st.userClub; let n = 0, ord = [], et = 0, so = 0, bad = { goals: 0, cards: 0, inj: 0, subs: 0, chances: 0, beyond: 0, onBeyond: 0, foreign: 0, soOrder: 0, soEarly: 0 };
    for (let w = 0; w < 42; w++){ X.pickAll(); const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } st.managers[0].pendingReview = false;
      for (const m of res.filter(x => x.home.id === us || x.away.id === us)){ const p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)), L = MD.text.linesOf(p), tm = MD.text.timing(p, L); n++;
        if (!m.extra) ord.push(tm.total); else if (m.extra === 'aet') et = Math.max(et, tm.total); else so = Math.max(so, tm.total);
        const ids = new Set(p.events.map(e => e.id)); if (L.some(l => !ids.has(l.eventId))) bad.foreign++;
        // goals: every one of the record, in order, with its scorer and the score after it
        const gl = L.filter(l => l.kind === 'goal'); if (gl.length !== m.gH + m.gA || gl.some((l, i) => l.score[0] + l.score[1] !== i + 1) || (gl.length && (gl[gl.length - 1].score[0] !== m.gH || gl[gl.length - 1].score[1] !== m.gA))) bad.goals++;
        const scorers = m.scorers.map(s => s.p.name).sort().join('|'), told = gl.map(l => { const e = p.events.find(x => x.id === l.eventId); const pl = p.players.find(x => x.id === e.playerId); return pl? pl.name : ''; }).sort().join('|'); if (scorers !== told) bad.goals++;
        // cards: every one of the record, by player and colour
        const rc = (m.cards || []).map(c => c.p.name + (c.type === 'R'? 'R' : 'Y')).sort().join('|'), tc = L.filter(l => l.kind === 'booking' || l.kind === 'red').map(l => { const e = p.events.find(x => x.id === l.eventId); const pl = p.players.find(x => x.id === e.playerId); return (pl? pl.name : '') + (l.kind === 'red'? 'R' : 'Y'); }).sort().join('|');
        if (rc.split('|').filter(Boolean).length !== tc.split('|').filter(Boolean).length) bad.cards++;
        if (p.events.filter(e => e.type === 'INJURY').length !== L.filter(l => l.kind === 'injury').length) bad.inj++;
        if (p.events.filter(e => e.type === 'SUBSTITUTION').length !== L.filter(l => l.kind === 'sub').length) bad.subs++;
        // chances: each at the minute and with the outcome of its event in the watched match's timeline; no more than the record
        for (const l of L.filter(l => l.shot)){ const e = p.events.find(x => x.id === l.eventId); if (!e || e.matchSecond !== l.t || !/^SHOT_/.test(e.type) || (e.type === 'SHOT_SAVED') !== (l.kind === 'save')) bad.chances++; }
        const rec = p.official.shots || {}, seen = {}; for (const e of p.events){ if (!/^SHOT_(SAVED|WIDE|POST|BLOCKED)$/.test(e.type) && !(e.type === 'GOAL' && !e.so)) continue; const s = seen[e.playerId] || (seen[e.playerId] = [0, 0]); s[0]++; if (e.type === 'SHOT_SAVED' || e.type === 'GOAL') s[1]++; }
        for (const id of Object.keys(seen)){ const r = rec[id] || [0, 0]; if (seen[id][0] > r[0]) bad.beyond++; if (seen[id][1] > r[1]) bad.onBeyond++; }
        // the shoot-out: kick by kick, the record's own; its winner told only in the last line
        if (m.extra && m.extra.startsWith('pens')){ const kicks = L.filter(l => l.kind === 'sokick'), recK = (p.official.shootOut || { kicks: [] }).kicks; if (kicks.length !== recK.length || kicks.some((k, i) => k.scored !== (recK[i].outcome === 'goal'))) bad.soOrder++;
          const last = L[L.length - 1]; if (last.kind !== 'soresult' || L.slice(0, -1).some(l => /win on penalties|wins? the shoot-out/i.test(l.text))) bad.soEarly++; }
      }
    }
    ok(n >= 30 && Object.values(bad).every(v => v === 0), `a season of Blackpool's matches (${n}): every goal (scorer and score), card, injury and substitution of the record; every chance at the minute and with the outcome of the watched match's timeline; no player told more shots or more on target than the record; every line an event of the match; the shoot-out the record's kick by kick with its winner only at the end ` + JSON.stringify(bad));
    ok(ord.length >= 28 && ord.every(t => t <= 60), `every ordinary match of the season is told inside 60 seconds (${ord.length}; the longest ${Math.max(...ord).toFixed(1)} s, the median ${ord.slice().sort((a, b) => a - b)[ord.length >> 1].toFixed(1)} s)`);
    ok(so > 60, `a match with a shoot-out is told in full, past 60 seconds (D4): ${so.toFixed(1)} s`); }
  done();

  // ---------------- 4. the controls, and nothing told early
  { const X = await game({ fast: 8 }), { H, S, E } = X; X.weeks(2); await X.home();   // week 3: the League Cup tie with Bolton Wanderers, 1-1 after extra time, Blackpool win on penalties
    const MD = MDof(H); await H.click('[data-a="play"]', 40); await H.click('[data-a="pm-text"]', 60); const t = S.md.text, L = t.playback.lines;
    let r = 7, early = 0, checks = 0, presses = 0; const rnd = () => { r = (r*1103515245 + 12345) & 0x7fffffff; return r/0x7fffffff; };
    while (!H.has('#mt-end') && presses < 400){ await H.sleep(40 + Math.floor(rnd()*120)); const x = rnd();
      if (x < 0.25){ H.d.querySelector('#mt-play') && H.d.querySelector('#mt-play').click(); presses++; } else if (x < 0.45){ H.d.querySelector('#mt-speed') && H.d.querySelector('#mt-speed').click(); presses++; }
      if (t.playback.state().playing === false && !t.done && rnd() < 0.5){ H.d.querySelector('#mt-play').click(); presses++; }
      // nothing ahead of the clock: the score is that of the goals told; no line beyond those told; the shoot-out's winner not before its line
      const s = t.playback.state(), told = L.slice(0, s.told), goals = told.filter(l => l.kind === 'goal'), sc = T(H.d.querySelector('#mt-score')), res = L.find(l => l.kind === 'soresult'); checks++;
      if (sc !== `${goals.filter(l => l.side === 'H').length} - ${goals.filter(l => l.side === 'A').length}` || q(H, '#mt-feed .mt-l').length !== s.told || (res && told.indexOf(res) < 0 && H.d.querySelector('#mt-feed').textContent.includes(res.text))) early++; }
    const f = X.feed(), want = L.map(lineText);
    ok(presses > 20 && f.length === want.length && f.every((x, i) => x === want[i]), `Pause, Resume and 2x pressed ${presses} times at random through extra time and a shoot-out: every one of the ${L.length} lines told once, in order, none left out or doubled`);
    ok(early === 0 && checks > 30, `at ${checks} moments the board and the commentary showed only what had been told: the score of the goals told, no line ahead of the clock, no shoot-out winner before its last kick`);
    ok(/Blackpoolwin/i.test(f[f.length - 1]) && /Penalties \d - \d/.test(T(H.d.querySelector('#mt-so'))) && q(H, '#mt-so .k').length >= 10, 'the shoot-out told kick by kick with its tally, and its winner in the last line: "' + f[f.length - 1] + '"');
    // Skip at random moments of a whole match: the rest told at once, in order, and the end
    for (const at of [0, 3, 17, 40]){ const Y = await game({ fast: 8 }); Y.weeks(12); await Y.home(); await Y.H.click('[data-a="play"]', 40); await Y.H.click('[data-a="pm-text"]', 40); const L2 = Y.S.md.text.playback.lines; await Y.H.sleep(at*1000/8);
      await Y.H.click('[data-a="mt-skip"]', 60); const f2 = Y.feed(); ok(Y.H.has('#mt-end') && f2.length === L2.length && f2.every((x, i) => x === L2.map(lineText)[i]) && T(Y.H.d.querySelector('#mt-score')) === '1 - 1', `Skip to result ${at} seconds in: every line told, in order, the score 1-1, and Full time`); done(); } }
  done();

  // ---------------- 5. the same match whichever way it is followed, and nothing drawn or prepared by the text match
  { const ways = ['instant', 'text', 'textskip', 'watchskip'], runs = {};
    for (const way of ways){ const X = await game({ fast: 25 }), { H, S, E } = X, MD = MDof(H); X.weeks(0); await X.home(); runs[way] = []; let scenes = 0, rnd = 0;
      const mk = MD.createScene; MD.createScene = function(){ scenes++; return mk.apply(this, arguments); };
      for (let w = 0; w < 14; w++){ X.pickAll(); await X.home(); await H.click('[data-a="play"]', 30);
        if (S.screen !== 'prematch'){ runs[way].push(X.text()); continue; }   // (a week with no match)
        const how = way === 'instant'? 'pm-instant' : way === 'watchskip'? 'pm-watch' : 'pm-text';
        await H.click(`[data-a="${how}"]`, 120);
        for (let k = 0; k < 3 && S.md; k++){   // the match (and a second one, from the Matchday screen)
          if (S.screen === 'matchpick') await H.click(way === 'instant'? '[data-a="md-instant"]' : way === 'watchskip'? '[data-a="md-watch"]' : '[data-a="md-text"]', 120);
          if (S.screen === 'matchtext'){ const real = H.w.Math.random; let c = 0; H.w.Math.random = function(){ c++; return real.apply(this, arguments); };
            if (way === 'textskip') await H.click('[data-a="mt-skip"]', 40); await X.toEnd(); rnd += c; H.w.Math.random = real; await H.click('#mt-end', 60); }
          else if (S.screen === 'matchview'){ await H.waitFor(() => S.md.viewer && S.md.viewer.playback, 'the match to open', 20000); await H.click('[data-a="md-skip"]', 120); await H.waitFor(() => H.has('[data-a="md-fulltime"]'), 'full time', 20000); await H.click('[data-a="md-fulltime"]', 60); }
          await H.waitFor(() => S.screen === 'matchresult' || S.screen === 'weekdone' || S.screen === 'matchpick', 'the result', 20000); if (S.screen === 'matchresult') await H.click('[data-a="md-continue"]', 60); if (S.screen === 'weekdone') break; }
        runs[way].push(X.text()); }
      MD.createScene = mk; runs[way + ':scenes'] = scenes; runs[way + ':rnd'] = rnd; runs[way + ':errors'] = H.errors.slice(0, 2); done(); }
    const off = w => runs[w].findIndex((x, i) => x !== runs.instant[i]);
    ok(runs.instant.length === 14 && ways.every(w => runs[w].length === 14 && off(w) < 0), `fourteen weeks (a League Cup shoot-out among them) followed four ways: watched and skipped, told as text, told and skipped, instant result: the whole saved game the same text after every week` + ways.filter(w => off(w) >= 0).map(w => ` | ${w} parts in week ${off(w) + 1}`).join(''));
    ok(runs['text:scenes'] === 0 && runs['textskip:scenes'] === 0 && runs['watchskip:scenes'] > 0, `the text match prepared no scene (${runs['text:scenes']} and ${runs['textskip:scenes']}; the watched match ${runs['watchskip:scenes']})`);
    ok(runs['text:rnd'] === 0 && runs['textskip:rnd'] === 0, `and drew no random number while it was told (${runs['text:rnd']}, ${runs['textskip:rnd']})`);
    ok(ways.every(w => runs[w + ':errors'].length === 0), 'no error on any of these pages ' + JSON.stringify(ways.map(w => runs[w + ':errors']))); }
  done();

  // ---------------- 6. two matches in a week; a hot-seat game
  { const X = await game({ club: 0 }), { H, S } = X; X.weeks(4); await X.home(); await H.click('[data-a="play"]', 40); await H.click('[data-a="pm-text"]', 60);
    ok(S.screen === 'matchtext' && /Manchester City/.test(T(H.d.querySelector('.mt-sc'))), 'two matches in a week: Text match tells the first (Arsenal v Manchester City)');
    await H.click('[data-a="mt-skip"]', 40); await H.click('#mt-end', 60); await H.click('[data-a="md-continue"]', 80);
    ok(S.screen === 'matchpick' && H.has('[data-a="md-text"]'), 'then the European tie is offered on the Matchday screen, with Text match among its choices');
    await H.click('[data-a="md-text"]', 60); ok(S.screen === 'matchtext' && /Ajax/.test(T(H.d.querySelector('.mt-sc'))) && /European Cup/.test(T(H.d.querySelector('.mt-comp'))), 'and is told as text too');
    await H.click('[data-a="mt-skip"]', 40); await H.click('#mt-end', 60); await H.click('[data-a="md-continue"]', 80); ok(S.screen === 'weekdone' && H.errors.length === 0, 'and the week ends'); }
  { const X = await game({ names: ['John', 'Alex'] }), { H, S } = X; X.weeks(12); await X.home(); const st = S.state, wk = st.week;
    await H.click('[data-a="play"]', 30); ok(!H.has('[data-a="pm-text"]') && H.has('[data-a="ready"]'), 'hot-seat: the Pre-match screen has Ready for kick-off and no way of following the match yet');
    await H.click('[data-a="ready"]', 80); await H.click('[data-a="taketurn"]', 40); await H.click('[data-a="play"]', 30); await H.click('[data-a="ready"]', 300); await H.waitFor(() => st.week === wk + 1, 'the week');
    ok(S.screen === 'pass', 'the week is played when the last manager is ready, and the phone goes round as before'); await H.click('[data-a="taketurn"]', 60);
    ok(S.screen === 'matchpick' && H.has('[data-a="md-text"]') && /Nobody else's result is shown until everyone has had their turn\./.test(H.text()), 'each manager chooses on his own Matchday screen, Text match among the choices, with the privacy line as before');
    const first = st.cur; await H.click('[data-a="md-text"]', 60); ok(S.screen === 'matchtext' && /Blackpool|Hartlepool/.test(T(H.d.querySelector('.mt-sc .t.us'))), 'his own match is told as text');
    await H.click('[data-a="mt-skip"]', 40); await H.click('#mt-end', 60); await H.click('[data-a="md-continue"]', 80);
    ok(S.screen === 'pass' && st.cur !== first, 'then the phone passes to the other manager, who has seen nothing of it yet'); await H.click('[data-a="taketurn"]', 60);
    ok(S.screen === 'matchpick' && H.has('[data-a="md-text"]'), 'and she chooses for her own match'); await H.click('[data-a="md-text"]', 60); await H.click('[data-a="mt-skip"]', 40); await H.click('#mt-end', 60); await H.click('[data-a="md-continue"]', 80);
    ok(S.screen === 'weekmulti' && H.errors.length === 0, 'and the week ends as before' + (H.errors.length? ': ' + H.errors[0] : '')); }
  done();

  // ---------------- 7. the rules-on preview
  { const mk = async () => { const X = await game({ file: PREVIEW }); X.weeks(3); return X; };
    // Text the first half: the first halves played, his told to half-time, then the same team talk, with its decision waiting
    { const X = await mk(), { H, S } = X; await X.home(); const w0 = S.state.week; await H.click('[data-a="play"]', 40); await H.click('[data-a="pm-httext"]', 200);
      ok(S.screen === 'matchtext' && !!S.state.weekStep && S.state.weekStep.step === 'half' && S.md.text.half && /Skip to half-time/.test(H.act()), 'Text the first half: the first halves are played and his is told as text, with Skip to half-time');
      await X.toEnd(); ok(/^Half-time team talk$/.test(T(H.d.querySelector('#mt-end'))) && /45'Half-time/.test(T(H.d.querySelector('#mt-clock'))) && X.feed().slice(-1)[0].startsWith('Half-time.'), 'it ends at half-time with Half-time team talk');
      await H.click('#mt-end', 80); ok(S.screen === 'halftime' && S.state.weekStep.step === 'half' && S.state.week === w0, 'which goes to the team talk, the week still waiting on his decision'); }
    // Skip to half-time: the same team talk, the decision not bypassed
    { const X = await mk(), { H, S } = X; await X.home(); await H.click('[data-a="play"]', 40); await H.click('[data-a="pm-httext"]', 200); await H.click('[data-a="mt-skip"]', 40); await H.click('#mt-end', 80);
      ok(S.screen === 'halftime' && S.state.weekStep && S.state.weekStep.step === 'half' && X.E.subsWeekPending(S.state, 0).length === 1, 'Skip to half-time lands on the team talk with his decision still waiting, not past it'); }
    // a change made at half-time is told in the second half; the second half from the restart in about 25 seconds
    { const X = await mk(), { H, S, E } = X; await X.home(); await H.click('[data-a="play"]', 40); await H.click('[data-a="pm-httext"]', 200); await H.click('[data-a="mt-skip"]', 40); await H.click('#mt-end', 80);
      // a change at half-time, made as test-subs-ui.js makes one: the fourth man who can be taken off, for the first substitute
      let made = false, onName = '', offName = ''; await H.click('[data-a="sb-htopen"]', 40);
      if (H.has('[data-a="sb-htoff"]')){ const offs = q(H, '[data-a="sb-htoff"]'), off = offs[Math.min(3, offs.length - 1)].dataset.id; await H.click(`[data-a="sb-htoff"][data-id="${off}"]`, 40);
        if (H.has('[data-a="sb-hton"]')){ const on = q(H, '[data-a="sb-hton"]')[0].dataset.id; await H.click(`[data-a="sb-hton"][data-id="${on}"]`, 40); made = true; onName = S.state.players[on].name; offName = S.state.players[off].name; } }
      await H.click('[data-a="sb-htseal"]', 300); await H.waitFor(() => !S.state.weekStep && S.screen === 'matchpick', 'the second half', 20000);
      ok(H.has('[data-a="md-text2"]') && /Text match: the second half/.test(T(H.d.querySelector('[data-a="md-text2"]'))) && /About 25 seconds, from the restart, with the changes made at half-time\./.test(T(H.d.querySelector('[data-a="md-text2"]'))), 'after the team talk the Matchday screen offers Text match: the second half');
      await H.click('[data-a="md-text2"]', 80); const t = S.md.text, tm = t.playback.timing, from = MDof(H).text.secondHalfFrom(t.pres);
      const now = q(H, '#mt-feed .mt-l:not(.now)').length; ok(S.screen === 'matchtext' && t.second && /Second half/.test(T(H.d.querySelector('.mt-comp'))) && X.feed().some(x => x.startsWith('Half-time.')), 'it opens at the restart, the first half below as earlier commentary');
      const half = (tm.total - from); ok(half > 15 && half < 35, `and takes about 25 seconds from there (${half.toFixed(1)} s)`);
      await H.click('[data-a="mt-skip"]', 40); const f = X.feed(), sub = f.find(x => /Achangeathalf-timeforBlackpool/.test(x));
      ok(made && !!sub && sub.includes(onName.replace(/\s+/g, '')) && sub.includes(offName.replace(/\s+/g, '')), `the change he made at half-time (${onName} for ${offName}) is told in the second half: "${sub}"`);
      await H.click('#mt-end', 60); await H.click('[data-a="md-continue"]', 60); ok(H.errors.length === 0, 'no error on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }
    // the same game whichever first-half choice is pressed, with no change made
    { const run = async how => { const X = await mk(), { H, S } = X; await X.home(); await H.click('[data-a="play"]', 40); await H.click(`[data-a="${how}"]`, 300);
        if (S.screen === 'matchtext'){ await H.click('[data-a="mt-skip"]', 40); await H.click('#mt-end', 80); }
        if (S.screen === 'matchview'){ await H.waitFor(() => S.md.viewer && S.md.viewer.playback, 'the first half', 20000); await H.click('[data-a="md-skip"]', 150); await H.waitFor(() => H.has('[data-a="md-fulltime"]'), 'half-time', 20000); await H.click('[data-a="md-fulltime"]', 80); }
        if (S.screen === 'halftime') await H.click('[data-a="sb-htseal"]', 300);
        await H.waitFor(() => !S.state.weekStep && S.screen === 'matchpick', 'matchday', 20000); await H.click(how === 'pm-httext'? '[data-a="md-text2"]' : '[data-a="md-instant"]', 80);
        if (S.screen === 'matchtext'){ await H.click('[data-a="mt-skip"]', 40); await H.click('#mt-end', 80); }
        await H.click('[data-a="md-continue"]', 80); const out = X.text(); done(); return out; };
      const a = await run('pm-htkeep'), b = await run('pm-httext'), c = await run('pm-htwatch'), d = await run('pm-htskip');
      ok(a === b && b === c && c === d, 'the rules-on preview: Keep the team, Text the first half (and the second half as text), Watch the first half and Straight to the team talk, with no change made, give the same game to the last character'); } }
  done();

  // ---------------- 8. a screen reader, and earlier commentary with the board and the controls in reach
  { const X = await game({ fast: 3 }), { H, S } = X; X.weeks(12); await X.home(); await H.click('[data-a="play"]', 40); await H.click('[data-a="pm-text"]', 60); await H.sleep(3000);
    const live = H.d.querySelector('#mt-live'), feed = H.d.querySelector('#mt-feed');
    ok(live && live.getAttribute('aria-live') === 'polite' && T(live).length > 0 && !feed.getAttribute('aria-live'), 'a screen reader hears each new line once, from a live region of its own: "' + T(live) + '"');
    ok(!!H.d.querySelector('.mt-l .cd') === H.d.querySelectorAll('.mt-l .cd').length > 0 && q(H, '.mt-l .cd').every(c => c.getAttribute('aria-label')), 'a card is named for a screen reader, not only coloured');
    const css = H.d.querySelector('style') && Array.from(H.d.querySelectorAll('style')).map(s => s.textContent).join('');
    ok(/\.mt-board\{position:sticky;top:0/.test(css) && H.d.querySelector('#act').contains(H.d.querySelector('#mt-play')), 'the board is held at the top while earlier commentary is scrolled, and the controls are at the foot, outside the scrolling page');
    await H.click('[data-a="mt-skip"]', 40); }
  { const X = await game({ reduced: true }), { H } = X; X.weeks(12); await X.home(); await H.click('[data-a="play"]', 40);
    ok(/Watching takes about two minutes, with reduced motion, a little less with goal replays off/.test(H.text()), 'with reduced motion asked for, the line says so, as before'); }
  done();

  console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
