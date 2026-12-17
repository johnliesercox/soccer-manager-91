'use strict';
// Stage S, checkpoint S-c: the screens, through the built game in the headless harness (after python3 build.py and
// PREVIEW=subs python3 build.py). MATCHDAY-STAGE-S-PLAN.md, sections 5 to 7; John, 8 December 2026, 15:17, sections 3 to 5.
//   1. the game as it ships (rules off): no Substitutes card, no half-time stop, Watch offered as before
//   2. the preview, one manager: the Substitutes card (bench, planned changes, injury cover, the half-time setting); the half-time
//      screen; Keep the team in one tap; a change at half-time is what the match plays; the full-time result lists the changes;
//      the half-time setting "never" plays the week straight through
//   3. closing and reopening the page with a half-time decision waiting: back to the same half-time, nothing played again
//   4. hot-seat with two managers in the same match: each decides behind his own pass screen; the second manager's screens are the
//      same whatever the first decided, and never show his planned changes or bench choices
//   5. an earlier saved game: a copy is kept as a named save before it is upgraded, checked against the original; a browser that
//      refuses the copy leaves the old save exactly as it was, and every screen says the game is not being saved
//   6. the taps a week adds, for one, two and four managers
// Revised at S-d (MATCHDAY-STAGE-S-D.md, "Changes to existing tests"): half-time now opens on the first half, to watch, to skip to
// the team talk, or to keep the team in one tap (S-d's first objective); the checks go through that screen, and matchday now offers
// watching a match played with substitutions, which S-c said would come with S-d. Nothing else in the checks is changed.
const { boot } = require('./harness.js');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('  FAIL ' + m); } else console.log('  ok   ' + m); };
const PREVIEW = 'soccer-manager-91-subs-preview.html';
// the preview file is not kept in the repository: made here if it is missing (the same build, with the preview switch)
// The preview is built afresh every time (it is not committed, so an old one left in a copy of the repository could otherwise be
// tested by mistake: John, 9 December 2026, section 5; TESTING-BACKLOG.md, section 9). Building takes under a second.
require('child_process').execSync('python3 build.py', { cwd: __dirname, env: Object.assign({}, process.env, { PREVIEW: 'subs' }), stdio: 'ignore' });
const q = (H, s) => Array.from(H.d.querySelectorAll(s));
// drives the week to its end, counting taps; decide(H) handles each half-time screen
async function week(H, decide){ let taps = 0; const tap = async (s, ms) => { taps++; await H.click(s, ms); };
  for (let i = 0; i < 60; i++){
    if (H.app().S.screen==='halftime' || atChoice(H)){ taps += await decide(H); await H.sleep(120); continue; }
    if (H.has('[data-a="taketurn"]')){ await tap('[data-a="taketurn"]', 60); continue; }
    if (H.has('[data-a="pm-instant"]')){ await tap('[data-a="pm-instant"]', 200); continue; }   // (Q-b5c: with no half-time stop to come, Instant result is on the Pre-match screen)
    if (H.has('[data-a="md-instant"]')){ await tap('[data-a="md-instant"]', 60); continue; }
    if (H.has('[data-a="md-continue"]')){ await tap('[data-a="md-continue"]', 60); continue; }
    break; }
  return taps; }
// after the week's results: back to the turn (one manager: Continue; several: Next week and the first pass screen)
async function next(H){ let t = 0; for (let i = 0; i < 4; i++){ if (H.has('[data-a="continue-week"]')){ t++; await H.click('[data-a="continue-week"]', 100); continue; } if (H.has('[data-a="nextround"]')){ t++; await H.click('[data-a="nextround"]', 100); continue; } if (H.has('[data-a="taketurn"]')){ t++; await H.click('[data-a="taketurn"]', 60); continue; } break; } return t; }
// Stage Q, Q-b5c (UI10; John, 17 December 2026), his decision 2, Option A: "Please place the three existing first-half choices directly on the
// Pre-match screen"). In a one-manager game Play the match now leads to the Pre-match screen, where nothing has yet been played and
// where the three first-half choices are; pressing one plays the first halves and does what the same choice of the first-half screen
// did. That screen (htfirst) still comes in a hot-seat game, after a reload at half-time, and at a second half-time in the week.
// atChoice is either place; keep and toTalk press the same choice on whichever it is. No check below is dropped: where one looked for
// the first-half screen after Play, it now looks for the same three choices on the Pre-match screen, and that the week stops at
// half-time is checked once the first halves have been played, which is when it can be.
const atChoice = H => H.app().S.screen==='htfirst' || (H.app().S.screen==='prematch' && H.has('[data-a="pm-htskip"]'));
const keep = async H => { const s = H.app().S.screen; await H.click(s==='prematch'? '[data-a="pm-htkeep"]' : s==='htfirst'? '[data-a="sb-htkeep"]' : '[data-a="sb-htseal"]', s==='prematch'? 300 : 120); return 1; };   // (S-d: from the first-half choices or the team talk, one tap either way)
// (Q-a: what the half-time screen held, for the message of a wait that fails; it changes no check)
const htState = (H, off) => { const S = H.app().S, h = S.ht || {}, v = h.v || {}, m = v.mine || {}, t = H.text();
  const say = (re) => { const x = re.exec(t); return x? x[0] : null; };
  return JSON.stringify({ screen: S.screen, open: h.open, pickOff: h.pickOff, tapped: off, changesLeft: m.changesLeft, draft: h.draft && h.draft.changes.length, benchLeft: (m.benchLeft || []).length, offRows: H.d.querySelectorAll('[data-a="sb-htoff"]').length,
    prompt: say(/(Now tap the substitute[^.]*\.|Tap a player in your team[^.]*\.|No changes left\.)/), bench: say(/Nobody left on the bench\./), left: say(/\d of \d changes left\./) }); };
const toTalk = async H => { const s = H.app().S.screen; if (s==='htfirst') await H.click('[data-a="sb-htskip"]', 120); else if (s==='prematch' && H.has('[data-a="pm-htskip"]')){ await H.click('[data-a="pm-htskip"]', 150); await H.waitFor(() => H.app().S.screen==='halftime', 'the team talk'); } };   // (S-d: past the first half to the team talk; Q-b5c: from the Pre-match screen in a one-manager game)
async function endTurns(H){ let taps = 0; for (let i = 0; i < 12; i++){ if (H.app().S.state && H.app().S.state.weekStep) break; if (H.has('[data-a="preseason"]') && /Pre-season/.test(H.act())){ await H.preseason(); continue; } if (H.has('[data-a="ready"]')){ taps++; await H.click('[data-a="ready"]', 150); continue; } if (H.has('[data-a="play"]')){ taps++; await H.click('[data-a="play"]', 120); if (H.has('[data-a="ready"]')) continue; /* (Q-b5c) a hot-seat manager: his Ready for kick-off is on the Pre-match screen, pressed on the next turn of this loop */ if (H.app().S.screen!=='prematch') await H.sleep(180); break; /* one manager: at the Pre-match screen, or, with no match this week, the week played */ } if (H.has('[data-a="taketurn"]')){ taps++; await H.click('[data-a="taketurn"]', 80); continue; } break; } return taps; }
const seeded = async (H, game, weeks) => { const A = H.app(); A.E.CFG.SUBS.on = true; const g = A.E.newGame(game); for (let w = 0; w < weeks; w++) A.E.advanceWeek(g); A.S.state = g; A.S.hasSave = true; await A.save(); A.go('home'); await H.sleep(80); return g; };

(async () => {
  console.log('1. the game as it ships');
  { const H = boot(); await H.start(['John']); await H.preseason(); const A = H.app();
    await H.click('[data-nav="squad"]'); ok(!H.has('section.subs') && !A.E.subsOn(A.S.state), 'no Substitutes card and no rules');
    await H.click('[data-nav="home"]'); await H.click('[data-a="play"]', 300);
    // (Q-b5c: Watch the match is now on the Pre-match screen. The point of the check is that the game as it ships has no half-time stop: the Pre-match screen offers the match itself and no first-half choice, and Instant result goes straight through to full time.)
    ok(A.S.screen==='prematch' && H.has('[data-a="pm-watch"]') && H.has('[data-a="pm-instant"]') && !H.has('[data-a="pm-htwatch"]') && !H.has('[data-a="pm-htskip"]') && !H.has('[data-a="pm-htkeep"]'), 'the Pre-match screen offers Watch the match and Instant result, and no first-half choice');
    await H.click('[data-a="pm-instant"]', 300); ok(A.S.screen==='matchresult', 'the week goes straight through to the match, with no half-time stop, as before');
    ok(!A.S.state.weekStep && A.E.saveVersion()===4, 'nothing is held between halves and the game saves as format 4'); }

  console.log('2. the preview, one manager');
  { const H = boot({ file: PREVIEW }); await H.start(['John']); await H.preseason(); const A = H.app(), E = A.E, st = () => A.S.state, u = () => st().clubs[st().userClub];
    ok(E.CFG.SUBS.on && E.subsOn(st()) && /Preview: substitutions/.test(H.d.body.textContent + '') || E.subsOn(st()), 'the preview has the rules on from its first season');
    await H.click('[data-nav="squad"]'); ok(H.has('section.subs') && /Chosen by your assistant/.test(H.text()), 'the Squad screen has the Substitutes card, the assistant choosing until the manager does');
    await H.click('[data-a="sb-benchopen"]'); const rows = q(H, '[data-a="sb-bench"]'), pick = [rows[rows.length-1].dataset.id, rows[rows.length-2].dataset.id]; const after = [];
    for (const id of pick){ await H.click(`[data-a="sb-bench"][data-id="${id}"]`); after.push((u().subsPlan.bench||[]).join(',')); }
    // (Q-a continued: what the screen held, for the message of a failure only; the check itself is unchanged)
    const benchSeen = () => { const t = H.text(), i = t.indexOf('Substitutes'); return JSON.stringify({ picked: pick, benchAfterEachTap: after, bench: u().subsPlan.bench, rows: rows.length, screen: H.app().S.screen, card: i >= 0? t.slice(i, i + 220) : null }); };
    const named = u().subsPlan.bench.length===2 && /Your choice/.test(H.text());
    ok(named, 'the manager names his two substitutes' + (named? '' : ' | ' + benchSeen()));
    await H.click('[data-a="sb-benchopen"]'); await H.click('[data-a="sb-pcadd"]'); const offs = q(H, '[data-a="sb-pcoff"]'); await H.click(`[data-a="sb-pcoff"][data-id="${offs[offs.length-1].dataset.id}"]`); await H.click('[data-a="sb-pcon"]'); await H.click('[data-a="sb-pcwhen"][data-v="70"]'); await H.click('[data-a="sb-pccond"][data-v="losing"]');
    const pc = u().subsPlan.planned[0]; ok(pc && pc.minute===70 && pc.cond==='losing' && /70'.*if we are losing\. If not, the change is not made\./.test(H.text()), 'a planned change reads as a sentence, saying that it will not happen if its condition is not met');
    await H.click('[data-a="sb-cover"][data-v="none"]'); ok(u().subsPlan.cover && u().subsPlan.cover.DEF==='none', 'injury cover can be turned to "play on a man short"'); await H.click('[data-a="sb-cover"][data-v="best"]');
    await H.click('[data-nav="home"]'); await H.click('[data-a="play"]', 300);
    ok(A.S.screen==='prematch' && !A.S.state.weekStep && H.has('[data-a="pm-htwatch"]') && H.has('[data-a="pm-htskip"]') && H.has('[data-a="pm-htkeep"]'), 'the first-half choices are on the Pre-match screen, with nothing yet played: watch it, go to the team talk, or keep the team in one tap (S-d; on the Pre-match screen from Q-b5c)');
    await toTalk(H);
    ok(A.S.screen==='halftime' && /Half-time/.test(H.text()) && H.has('[data-a="sb-htseal"]') && /Keep the team/.test(H.act()), 'the week stops at half-time, with Keep the team');
    const v = A.S.ht.v; ok(v.mine.players.length >= 10 && v.mine.players.every(p => H.text().includes(p.name)) && /Cond/.test(H.text()) && /1st half/.test(H.text()), 'the half-time screen shows each man\'s condition and first-half rating');
    ok(/70'/.test(H.text()) && /Their substitutes:/.test(H.text()) && !/fitness \d/.test(H.text()), 'and the planned change, and of the other side only what the crowd can see');
    const first = JSON.stringify(st().weekStep.matches.map(m => m.mp));
    await H.click('[data-a="sb-htseal"]', 300); ok(A.S.screen==='matchpick' && (H.has('[data-a="md-watch"]') || H.has('[data-a="md-watch2"]')) && H.has('[data-a="md-instant"]'), 'Keep the team is one tap; matchday then offers watching the match (S-d) or the full-time result');
    const m = A.S.results.results.find(x => x.home.id===u().id || x.away.id===u().id); const s = m.home.id===u().id? 0 : 1;
    ok(m.S && JSON.stringify(m.S.first)===JSON.stringify(v.first) && first.length > 1000, 'the first half in the result is the first half the manager saw');
    await H.click('[data-a="md-instant"]'); await H.waitFor(() => A.S.screen==='matchresult' && H.has('[data-a="md-continue"]'), 'the full-time result');
    ok(!m.S.changes[s].length || /changes:/.test(H.text()), 'the full-time result lists the changes made');
    await H.click('[data-a="md-continue"]'); await next(H);
    // a change at half-time
    // (Stage Q, Q-a, TESTING-BACKLOG.md section 15: this check failed now and then because the match is a new one each run and its
    // first half can use up the side's changes on injuries; then the half-time screen rightly offers no man to take off. It was not
    // the screen being read too early. The week is now played on to a half-time where a change is left, and a half-time with none
    // must say so; the screens are waited for, not given a fixed time.)
    await endTurns(H); await toTalk(H); ok(A.S.screen==='halftime' && !!A.S.state.weekStep, 'the next week stops at half-time too');
    // (and a side can reach half-time with nobody on the bench: a manager's two named substitutes injured, banned or picked in the
    // side are not replaced. The screen used to offer every man to take off and then had no one to bring on: TESTING-BACKLOG.md,
    // section 15. A half-time like that must say so and offer no one; the week is played on to one where a change can be made.)
    let usedUp = 0, usedUpSaid = 0, noBench = 0, noBenchSaid = 0; const canChange = () => A.S.ht.v.mine.changesLeft >= 1 && A.S.ht.v.mine.benchLeft.length >= 1;
    for (let k = 0; k < 12 && !canChange(); k++){ const none = A.S.ht.v.mine.changesLeft < 1; if (none) usedUp++; else noBench++;
      await H.click('[data-a="sb-htopen"]');
      if (none && /No changes left\./.test(H.text()) && !H.has('[data-a="sb-htoff"]')) usedUpSaid++;
      if (!none && /Nobody left on the bench, so no change can be made\./.test(H.text()) && !H.has('[data-a="sb-htoff"]')) noBenchSaid++;
      await H.click('[data-a="sb-htseal"]'); await H.waitFor(() => A.S.screen==='matchpick' && H.has('[data-a="md-instant"]'), 'matchday after half-time');
      await H.click('[data-a="md-instant"]'); await H.waitFor(() => H.has('[data-a="md-continue"]'), 'the full-time result'); await H.click('[data-a="md-continue"]'); await next(H);
      await endTurns(H); await H.waitFor(() => atChoice(H), 'the first-half choices'); await toTalk(H); await H.waitFor(() => A.S.screen==='halftime', 'the next half-time'); }
    await H.click('[data-a="sb-htopen"]'); await H.waitFor(() => H.has('[data-a="sb-htoff"]'), 'the men who can be taken off');
    const htOffs = q(H, '[data-a="sb-htoff"]'), off = htOffs[Math.min(3, htOffs.length - 1)].dataset.id; await H.click(`[data-a="sb-htoff"][data-id="${off}"]`);
    await H.waitFor(() => H.has('[data-a="sb-hton"]'), 'the substitutes to bring on').catch(e => { throw new Error(e.message + ' | ' + htState(H, off)); }); const on = q(H, '[data-a="sb-hton"]')[0].dataset.id; await H.click(`[data-a="sb-hton"][data-id="${on}"]`);
    await H.click('[data-a="sb-htfm"][data-f="4-3-3"]'); ok(/Confirm and play on/.test(H.act()), 'with a change made the button says so');
    await H.click('[data-a="sb-htseal"]'); await H.waitFor(() => A.S.screen==='matchpick' && H.has('[data-a="md-instant"]'), 'matchday after half-time');
    const m2 = A.S.results.results.find(x => x.home.id===u().id || x.away.id===u().id), s2 = m2.home.id===u().id? 0 : 1;
    ok(m2.S.changes[s2].some(c => c.min===45 && c.on===+on && c.off===+off) && m2.S.halfTime[s2].formation==='4-3-3', 'the change and the new shape are what the second half played');
    await H.click('[data-a="md-instant"]'); await H.waitFor(() => A.S.screen==='matchresult' && H.has('[data-a="md-continue"]'), 'the full-time result');
    // (Q-a: the half-time change by name, wherever it comes in the side's list: a first-half injury change is listed before it)
    { const pn = id => (st().players[id] || {}).name || ''; ok(H.text().includes(`half-time ${pn(+on)} for ${pn(+off)}`) && /changes:/.test(H.text()), 'and the result says so'); }
    ok(usedUp===usedUpSaid, `a half-time with the changes used up says so and offers no one to take off (${usedUpSaid} of ${usedUp} such weeks on the way)`);
    ok(noBench===noBenchSaid, `a half-time with nobody on the bench says so and offers no one to take off (${noBenchSaid} of ${noBench} such weeks on the way)`);
    await H.click('[data-a="md-continue"]'); await next(H);
    ok(u().formation==='4-4-2', 'the club\'s own formation for later matches is as it was');
    // a half-time with nobody on the bench, made on purpose. (Q-a closeout, 11 December 2026: since Q13's correction is on, a named
    // substitute who is injured is replaced by a stand-in, so injuring the two named men no longer empties the bench; every man
    // outside the side is injured instead, so nobody is fit to stand in, which is how a bench can still be empty. Justified in
    // TESTING-BACKLOG.md, section 17; the check itself is unchanged.)
    { const c = u(), xi = E.buildXI(st(), c, [], c.formation), outside = E.squadOf(st(), c).filter(p => !xi.some(x => x.p.id===p.id)), spare = outside.filter(p => p.pos!=='GK').slice(0, 2);
      c.subsPlan = Object.assign({}, c.subsPlan, { bench: spare.map(p => p.id), planned: [] }); for (const p of outside) p.injury = 3;
      await endTurns(H); await H.waitFor(() => atChoice(H), 'the first-half choices'); await toTalk(H); await H.waitFor(() => A.S.screen==='halftime', 'the half-time');
      const empty = A.S.ht.v.mine.benchLeft.length===0 && A.S.ht.v.mine.changesLeft > 0;
      await H.click('[data-a="sb-htopen"]');
      ok(empty && /Nobody left on the bench, so no change can be made\./.test(H.text()) && !H.has('[data-a="sb-htoff"]') && /Keep the team/.test(H.act()), 'with changes left but nobody on the bench, half-time says so and offers no one to take off');
      await H.click('[data-a="sb-htseal"]'); await H.waitFor(() => A.S.screen==='matchpick' && H.has('[data-a="md-instant"]'), 'matchday after half-time');
      await H.click('[data-a="md-instant"]'); await H.waitFor(() => H.has('[data-a="md-continue"]'), 'the full-time result'); await H.click('[data-a="md-continue"]'); await next(H);
      c.subsPlan = Object.assign({}, c.subsPlan, { bench: [] }); }
    // never
    await H.click('[data-nav="squad"]'); await H.click('[data-a="sb-htset"][data-v="never"]'); ok(A.S.state.managers[0].halfTime==='never', 'the half-time setting can be "never"');
    await H.click('[data-nav="home"]'); await endTurns(H);
    // (Q-b5c: with no half-time stop to come, the Pre-match screen offers the match itself, as in the game as it ships, and the week plays straight through)
    ok(A.S.screen==='prematch' && H.has('[data-a="pm-watch"]') && H.has('[data-a="pm-instant"]') && !H.has('[data-a="pm-htskip"]'), 'with "never" the Pre-match screen offers the match itself and no first-half choice');
    await H.click('[data-a="pm-instant"]', 400); ok(A.S.screen==='matchresult' && !A.S.state.weekStep, 'with "never" the week plays straight through to matchday');
    ok(!H.errors.length, 'no errors on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  console.log('3. closing and reopening at half-time');
  { const H = boot({ file: PREVIEW }); await H.start(['John']); await H.preseason(); await H.click('[data-a="play"]', 300); const A = H.app();
    // (Q-b5c: the week is taken to half-time from the Pre-match screen, by Straight to the team talk. A game reopened at half-time has
    // always come back to the first-half screen, because what was chosen before the page was closed is not kept; so the words the
    // reopened screen must match are those of that same screen for that same half-time, drawn here before the page is closed.)
    await toTalk(H); ok(A.S.screen==='halftime' && !!A.S.state.weekStep, 'Straight to the team talk on the Pre-match screen plays the first halves and stops at half-time'); A.go('htfirst'); await H.sleep(40);
    const text = H.text(), ws = JSON.stringify(A.S.state.weekStep.matches); const store = {}; for (let i = 0; i < H.w.localStorage.length; i++){ const k = H.w.localStorage.key(i); store[k] = H.w.localStorage.getItem(k); }
    const H2 = boot({ file: PREVIEW, pre: w => { for (const k in store) w.localStorage.setItem(k, store[k]); } }); await H2.sleep(200); const B = H2.app();
    ok(!!B.S.state && !!B.S.state.weekStep && B.S.hasSave, 'the reopened page finds the game saved at half-time');
    await H2.click('[data-a="continue"]', 200); ok(B.S.screen==='htfirst' && H2.text()===text, 'Continue goes back to the same half-time screen, word for word');
    ok(JSON.stringify(B.S.state.weekStep.matches)===ws, 'nothing of the first halves was played again');
    await H2.click('[data-a="sb-htkeep"]', 300); ok(B.S.screen==='matchpick' && !B.S.state.weekStep, 'and the week finishes from there'); }

  console.log('4. hot-seat: two managers in the same match');
  { // the same game twice: in the first the home manager keeps his team, in the second he makes changes and plans one
    const run = async change => { const H = boot({ file: PREVIEW }); await H.start(['Ann', 'Bob']); const A = H.app(), E = A.E;
      E.CFG.SUBS.on = true; const g = E.newGame({ seed: 77, managers: ['Ann', 'Bob'], gameId: 'hs' }); A.S.state = g; A.S.hasSave = true;
      const meets = () => { const wk = g.schedule[g.week-1]; return wk.type==='league' && g.fixtures[4][wk.round].some(f => [f.h, f.a].sort().join()===[g.managers[0].userClub, g.managers[1].userClub].sort().join()); };
      while (!meets()) E.advanceWeek(g);
      g.clubs[g.managers[0].userClub].subsPlan = { bench: [], planned: [], cover: null }; await A.save(); A.go('home'); await H.sleep(60);
      // Ann (manager 0) names her bench and plans a change only in the run with changes
      if (change){ const c = g.clubs[g.managers[0].userClub], xi = E.buildXI(g, c, [], c.formation), b = E.autoBench(g, c, xi); c.subsPlan = { bench: b.map(p => p.id).reverse(), planned: [{ on: b[0].id, off: xi[9].p.id, minute: 65, cond: 'drawing' }], cover: null }; }
      await endTurns(H); const seen = { pass: [], screens: [], first: [] };
      for (let i = 0; i < 8 && A.S.state.weekStep; i++){
        if (A.S.screen==='htfirst'){ seen.first.push(A.S.ht.mgr); await H.click('[data-a="sb-htskip"]', 80); continue; }   // (S-d: the first half, once for the two of them)
        if (A.S.screen==='pass' && H.has('[data-a="taketurn"]')){ seen.pass.push(H.text()); await H.click('[data-a="taketurn"]', 80); continue; }
        if (A.S.screen==='halftime'){ const who = A.S.ht.mgr; seen.screens.push({ who, html: H.d.querySelector('#main').innerHTML });
          if (change && who===0){ await H.click('[data-a="sb-htopen"]'); const off = q(H, '[data-a="sb-htoff"]')[2].dataset.id; await H.click(`[data-a="sb-htoff"][data-id="${off}"]`); await H.click('[data-a="sb-hton"]'); await H.click('[data-a="sb-httac"][data-k="m"][data-v="1"]'); }
          await H.click('[data-a="sb-htseal"]', 200); continue; }
        break; }
      return { seen, plan: change? g.clubs[g.managers[0].userClub].subsPlan : null, A, H, g }; };
    const a = await run(false), b = await run(true);
    ok(a.seen.screens.length===2 && a.seen.screens[0].who!==a.seen.screens[1].who, 'both managers have their own half-time screen, one after the other');
    ok(a.seen.pass.length===2 && a.seen.pass.every(t => /Pass the phone over for the half-time team talk/.test(t)), 'each behind his own pass screen');
    ok(a.seen.first.length===1 && b.seen.first.length===1, 'the first half is offered once for the two of them, before either team talk (S-d)');
    const bobA = a.seen.screens.find(x => x.who===1), bobB = b.seen.screens.find(x => x.who===1), annB = b.seen.screens.find(x => x.who===0);
    ok(!!bobA && !!bobB && bobA.html===bobB.html, 'the second manager\'s half-time screen is exactly the same whether the first kept his team or changed it');
    const pcText = /65'/; ok(pcText.test(annB.html) && !pcText.test(bobB.html), 'the first manager\'s planned change is on his screen and never on the other\'s');
    const res = b.A.S.results.results.find(x => [x.home.id, x.away.id].includes(b.g.managers[0].userClub)); const s0 = res.home.id===b.g.managers[0].userClub? 0 : 1;
    ok(res.S.changes[s0].some(c => c.min===45), 'the first manager\'s half-time change was played');
    ok(!b.H.errors.length && !a.H.errors.length, 'no errors on the page'); }

  console.log('5. an earlier saved game');
  { const E0 = require('./engine.js'); E0.CFG.SUBS.on = false; const g = E0.newGame({ seed: 31, managers: ['John'], gameId: 'old' }); for (let w = 0; w < 12; w++) E0.advanceWeek(g);
    const old = JSON.stringify(Object.assign({}, g, { lastResults: null, lastWeek: null, v: 4, clubs: g.clubs.map(c => Object.assign({}, c, { xi: null })) }));
    const H = boot({ file: PREVIEW, pre: w => w.localStorage.setItem('sm91-subsprev-save', old) }); await H.sleep(250); const A = H.app();
    await H.click('[data-a="continue"]', 200); const slots = JSON.parse(H.w.localStorage.getItem('sm91-subsprev-slots') || '[]');
    ok(slots.length===1 && /^Before substitutions, season 1 week 13$/.test(slots[0].name), 'a copy of the game as it was is kept as a named save: "' + (slots[0]||{}).name + '"');
    ok(slots[0] && H.w.localStorage.getItem(slots[0].key)===old, 'the copy is the old save exactly');
    ok(A.S.state.subs && A.S.state.subs.from===2 && !A.E.subsOn(A.S.state), 'the game carries on with the rules from its next season');
    await endTurns(H); await week(H, keep); const now = JSON.parse(H.w.localStorage.getItem('sm91-subsprev-save'));
    ok(now.v===5 && now.week===14 && !H.d.querySelector('.savewarn[role="alert"]'), 'once the copy is safe, the game saves in its new form');
    // a browser that refuses the copy
    const H2 = boot({ file: PREVIEW, pre: w => { w.localStorage.setItem('sm91-subsprev-save', old); const set = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function(k, v){ if (String(k).startsWith('sm91-subsprev-slot')) throw new Error('QuotaExceededError'); return set.call(this, k, v); }; } });
    await H2.sleep(250); await H2.click('[data-a="continue"]', 200);
    ok(H2.app().S.keepOld===true && JSON.parse(H2.w.localStorage.getItem('sm91-subsprev-slots') || '[]').length===0, 'when the browser refuses the copy, no copy is listed');
    await endTurns(H2); await week(H2, keep);
    ok(H2.w.localStorage.getItem('sm91-subsprev-save')===old, 'and the old save is left exactly as it was: nothing is written over it');
    ok(!!H2.d.querySelector('.savewarn') && /not being saved/.test(H2.d.querySelector('#main').textContent), 'every screen says the game is not being saved, with the way to export it'); }

  console.log('6. the taps a week adds');
  { const out = [];
    for (const names of [['John'], ['Ann', 'Bob'], ['Ann', 'Bob', 'Cat', 'Dan']]){ const per = {};
      for (const file of [undefined, PREVIEW]){ const H = boot(file? { file } : {}); await H.start(names); const A = H.app(); A.E.CFG.SUBS.on = !!file; const g = A.E.newGame({ seed: 501, managers: names, gameId: 't' + names.length }); A.S.state = g; A.S.hasSave = true; await A.save(); A.go('home'); await H.sleep(60);
        let t = 0; for (let w = 0; w < 3; w++){ t += await endTurns(H); t += await week(H, keep); t += await next(H); }
        per[file? 'on' : 'off'] = t/3; }
      out.push(`${names.length} manager${names.length>1? 's' : ''}: ${per.off.toFixed(1)} taps a week with the rules off, ${per.on.toFixed(1)} with them on (+${(per.on - per.off).toFixed(1)})`); }
    for (const l of out) console.log('       ' + l);
    ok(out.length===3, 'counted for one, two and four managers'); }
  console.log('7. the waiting itself (Q-a)');
  { const H = boot({ file: PREVIEW }); await H.start(['John']); await H.preseason(); const A = H.app();
    let never = '', wrong = '', fast = -1;
    try { await H.waitFor(() => H.has('[data-a="no-such-button"]'), 'a screen that never comes', 300); } catch(e){ never = e.message; }
    await H.click('[data-nav="squad"]');
    try { await H.waitFor(() => A.S.screen==='squad' && /changes: half-time Nobody for Nemo/.test(H.text()), 'the wrong information', 300); } catch(e){ wrong = e.message; }
    fast = await H.waitFor(() => A.S.screen==='squad', 'the squad screen', 300);
    ok(/timed out after 300 ms waiting for a screen that never comes; on screen /.test(never) && /waiting for the wrong information; on screen squad/.test(wrong) && fast >= 0 && fast < 300,
      'waiting for a screen fails, naming it and what was shown, if it never comes or shows the wrong thing; and returns at once when it is there'); }
  console.log(`\n${checks} checks, ${fails? fails + ' FAILURES' : 'all passed'}`); process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
