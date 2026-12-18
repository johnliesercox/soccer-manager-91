'use strict';
// Stage Q, Q-b5c: the Pre-match screen. UI09, the team comparison, and UI10, Back to club (John's list of 16 December 2026; the layout
// he approved, with his decisions, on 17 December at 11:27: MATCHDAY-STAGE-Q-B5C-PROPOSAL.md, MATCHDAY-STAGE-Q-B5C-DECISIONS.md).
// The screens only: the engine file is not changed (test-presentation-only.js holds that) and nothing new is stored. This suite holds
// the screen and the new step to what he approved, in the customer game as built and in the rules-on preview:
//   1  the step: Play the match opens the Pre-match screen and plays nothing; what is on it; the Text button in its middle place (Q-b5d)
//   2  entering, reading and leaving, ten times and by every way out, leaves the game exactly as it was: the week, the money, the
//      selection, the tactics, the saved game's text; and it draws no random number (the week then played is the week of a game
//      that was never read, and of the engine playing the same game with no screen at all)
//   3  the figures: his own are the Squad screen's; theirs appear exactly where the scout's report gives its words, at each of the
//      four grades, over twenty weeks of fixtures; whole numbers; every bar on the one scale of 0 to 100; a figure above 100
//   4  the comparison follows a change of eleven, formation and match plan made on the Squad screen; the plan's line is the match's
//      own arithmetic (Engine.matchModel); deliberate changes are kept, saved and played
//   5  what plays the week: Instant result and Watch the match give the same game, to the last character of its save; a repeated or
//      a rapid tap plays one week; a choice left over from another week plays none
//   6  the full Scout report and back; a week with no match; a week with two matches
//   7  a hot-seat game: Home's button, Ready for kick-off on the Pre-match screen, each manager's own screen, nothing of another
//      manager's side at any grade, no way round another manager's confirmation
//   8  the rules-on preview: the three first-half choices, the bench and its stand-ins, the half-time settings; the same game
//      whichever choice is pressed when no change is made; reading changes nothing there either (the game carries its own numbers)
//   9  a game closed on the Pre-match screen opens again on Home with nothing played
//  10  the previous build and this one: the same three games with the same decisions, played through the screens, give the same
//      game after every week (the previous build's fingerprints are kept by tools/qb5c-equivalence.js)
// The phone layouts are held in a browser by test-qb5c-layout.js.
// CHANGED AT Q-b5d (John, 17 December 2026, 18:51, MATCHDAY-STAGE-Q-B5D-DECISIONS.md), and only where he approved a change: the Text
// button now takes its middle place at the foot (part 1, and the half-time setting "never" in part 8); the rules-on preview has four
// first-half choices in two rows of two, Text the first half among them (part 8); and the stated durations follow his D5 (parts 1
// and 8, and the reduced-motion line). Each check below keeps what it held and checks the approved words and buttons instead of the
// old ones. The text match itself is held by test-qb5d.js.
const fs = require('fs'), path = require('path');
const { boot } = require('./harness.js');
let passes = 0, fails = 0; const ok = (c, m) => { if (c){ passes++; if (process.env.SM91_VERBOSE) console.log('ok   ', m); } else { fails++; console.log('FAIL', m); } };   // SM91_VERBOSE=1 prints what each check found
const PREVIEW = 'soccer-manager-91-subs-preview.html';
// the preview is built afresh, as test-subs-ui.js builds it: it is not kept in the repository, and an old one must not be tested by mistake
require('child_process').execSync('python3 build.py', { cwd: __dirname, env: Object.assign({}, process.env, { PREVIEW: 'subs' }), stdio: 'ignore' });
const seeded = seed => w => { let s = seed >>> 0; w.Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const T = e => e? e.textContent.replace(/\s+/g, ' ').trim() : '';
const q = (H, s) => Array.from(H.d.querySelectorAll(s));
const nav = (H, k) => H.click(`[data-nav="${k}"]`, 25);
const GR = ['Useless', 'Average', 'Good', 'Excellent'];
// a game of the engine's own making put in the page; each manager's eleven is picked by the game's own selector
// (each page holds a game of a megabyte and its own timers: a part closes its pages when it is done with them, so that the suite does not hold them all at once)
// (the pictures a page decodes are held outside the JavaScript heap, where node is in no hurry to free them: it is asked to, each time pages are closed)
let collect = null; try { require('v8').setFlagsFromString('--expose-gc'); collect = require('vm').runInNewContext('gc'); } catch (e){}
let closes = 0; const PAGES = [], done = () => { const n = PAGES.length; for (const H of PAGES.splice(0)){ try { H.w.close(); } catch (e){} } if (collect){ try { collect(); } catch (e){} } if (process.env.SM91_MEM) console.log(`   (pages closed, time ${++closes}: ${n}; memory in use ${Math.round(process.memoryUsage().rss/1048576)} MB)`); };   // SM91_MEM=1 prints the memory in use each time
const shut = X => { const i = PAGES.indexOf(X.H); if (i >= 0) PAGES.splice(i, 1); try { X.H.w.close(); } catch (e){} if (collect){ try { collect(); } catch (e){} } return X; };   // one page, as soon as what is wanted from it has been read
const game = async (o = {}) => { const H = boot(Object.assign({ pre: seeded(o.page || 1) }, o.file? { file: o.file } : {}, o.reduced? { reduced: true } : {})); PAGES.push(H); await H.start(o.names || ['John']); const A = H.app(), S = A.S, E = A.E;
  const g = E.newGame(Object.assign({ seed: o.seed || 19911216, userClub: o.club === undefined? 52 : o.club, gameId: 'qb5c' }, o.names? { managers: o.names } : {})); if (!o.names) g.managers[0].managerName = 'John'; S.state = g; S.hasSave = true;
  const KEY = o.file? 'sm91-subsprev-save' : 'sm91-save', u = () => S.state.clubs[S.state.userClub];
  const pickAll = () => { const st = S.state; for (let i = 0; i < st.managers.length; i++) E.withManager(st, i, s => { const c = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, c, c.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); }); };
  const X = { H, A, S, E, u, pickAll, KEY,
    weeks(n, until){ const st = S.state; for (let w = 0; w < n; w++){ pickAll(); if (until && until(st)) break; E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers){ if (m.pendingReview) m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } E.setCurrent(st, 0); } pickAll(); },
    async home(){ await A.save(); S.pm = null; A.go('home'); await H.sleep(15); },
    async open(){ await X.home(); await H.click('[data-a="play"]', 40); return S.screen; },
    text(){ E.saveCurrent(S.state); return JSON.stringify(S.state); },                    // the game as it would be saved
    stored(){ return H.w.localStorage.getItem(KEY); },
    // the comparison as the screen has it: for each block, its rows by name
    rows(i = 0){ const c = q(H, '#main .pm-cmp')[i], out = { grade: +c.dataset.grade, human: c.dataset.human === '1', euro: c.dataset.e === '1', club: +c.dataset.club }; for (const r of Array.from(c.querySelectorAll('.pm-row'))) out[r.dataset.k] = { me: +r.dataset.me, op: r.dataset.op === undefined? null : +r.dataset.op, shown: Array.from(r.querySelectorAll('.pm-n')).map(n => n.textContent.trim()), w: Array.from(r.querySelectorAll('.pm-t')).map(t => t.firstElementChild? parseFloat(t.firstElementChild.style.width) : null), none: Array.from(r.querySelectorAll('.pm-t.none')).length }; return out; },
    notes(i = 0){ const c = q(H, '#main .pm-int')[i]; return c? Array.from(c.querySelectorAll('.pm-r')).map(r => r.dataset.k) : []; },
    // the same figures from the engine: his eleven as the match builds it, theirs as they would field it today
    eng(fx){ const st = S.state, c = u(), euro = fx.type === 'euro', xi = euro? E.buildXI(st, c, st.euroSel || [], c.euroFormation || c.formation) : E.buildXI(st, c, st.userSel || [], c.formation), f = s => ({ all: Math.round(E.sidePower(s)), def: Math.round(s.defEff), mid: Math.round(s.mid), att: Math.round(s.att) });
      return { xi, sM: E.teamStrength(xi), mine: f(E.teamStrength(xi)), theirs: f(E.teamStrength(E.autoSelect(st, fx.opp))) }; } };
  return X; };
const KEYS = ['all', 'def', 'mid', 'att'];
const ref = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/qb5c-equivalence.json'), 'utf8')); } catch (e){ return null; } })();

(async () => {
  // ---------------- 1. the step
  { const X = await game(), { H, S, E } = X; X.weeks(12); const st = S.state, wk = st.week, bal = X.u().balance; await X.home();
    ok(/Play the match/.test(H.act()) && H.has('[data-a="play"]') && !H.has('[data-a="ready"]'), 'Home offers Play the match');
    const before = X.text(), stored = X.stored(); await H.click('[data-a="play"]', 40);
    ok(S.screen === 'prematch' && st.week === wk && X.u().balance === bal && !S.md && !S.results && !st.weekStep, 'Play the match opens the Pre-match screen, and nothing has been played');
    ok(X.text() === before && X.stored() === stored, 'the game is exactly as it was, and so is its save');
    ok(/^Pre-match/.test(H.text()) && /League, Division 4\. Away to Darlington\./.test(H.text()), 'the screen names the fixture: ' + H.text().slice(0, 60));
    ok(!!H.d.querySelector('#hdr .club, #hdr .clubbar') && q(H, '#nav [data-nav]').length === 5 && H.d.querySelector('#nav').style.display !== 'none', 'the club header and the menu stay on the screen');
    const acts = q(H, '#act [data-a]').map(b => b.dataset.a).join(' ');
    ok(acts === 'pm-watch pm-text pm-instant pm-back', 'at the foot: Watch the match, Text match, Instant result and Back to club (' + acts + ')');
    ok(T(H.d.querySelector('[data-a="pm-text"]')) === 'Text match' && q(H, '#act .pm-go [data-a]').map(b => b.dataset.a).indexOf('pm-text') === 1, 'the Text button takes its middle place (Q-b5d; before it, this check held that there was none)');
    ok(/Nothing has been played yet\./.test(H.act()) && /Watch the match/.test(T(H.d.querySelector('[data-a="pm-watch"]'))) && /Instant result/.test(T(H.d.querySelector('[data-a="pm-instant"]'))) && /Back to club/.test(T(H.d.querySelector('[data-a="pm-back"]'))), 'each says what it is, and the bar says that nothing has been played yet');
    const cards = q(H, '#main .pm > section.card').map(c => c.className.replace('card ', ''));
    ok(cards.join() === 'pm-cmp,pm-int,pm-team', 'three cards: the comparison, the scout, the team (' + cards.join() + ')');
    ok(/Team comparison/.test(H.text()) && /Your scout: Average/.test(H.text()) && /Blackpool/.test(T(H.d.querySelector('.pm-leg'))) && /Darlington/.test(T(H.d.querySelector('.pm-leg'))) && !!H.d.querySelector('.pm-leg i.pm-me') && !!H.d.querySelector('.pm-leg i.pm-op'), 'the comparison names both sides, each with its colour, and the scout\'s grade once');
    ok(q(H, '.pm-row').map(r => T(r.querySelector('.pm-l'))).join() === 'Overall,Defence,Midfield,Attack', 'Overall, Defence, Midfield, Attack');
    ok(/Watching takes about two minutes, a little less with goal replays off; the text match about 50 seconds\. Skip to the result at any time\./.test(H.text()) && !/reduced motion/.test(H.text()), 'the line saying how long each way takes is here, with the durations measured at Q-b5d');
    const rp = H.d.querySelector('#md-replays-pm'); ok(!!rp && T(rp) === 'On' && /Goal replays/.test(T(rp.closest('.pm-kv'))), 'the Goal replays switch is here');
    ok(/Selected/.test(T(H.d.querySelector('.pm-team'))) && /4-4-2, XI set/.test(T(H.d.querySelector('.pm-kv[data-k="selected"]'))) && /Default plan/.test(T(H.d.querySelector('.pm-kv[data-k="plan"]'))), 'Your team: the selection and the plan, in Home\'s own words');
    ok(H.errors.length === 0, 'no error on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  done();
  // ---------------- 2. entering, reading and leaving change nothing
  { const X = await game(), { H, A, S, E } = X; X.weeks(12); const st = S.state; X.u().staff.scout = 3; await X.home();
    const before = X.text(), stored = X.stored(), facts = () => JSON.stringify([st.season, st.week, X.u().balance, X.u().ledger.length, st.userSel, st.euroSel, X.u().formation, X.u().tactics || null, st.managers.map(m => m.ready)]), f0 = facts();
    let ways = 0, open = 0;
    for (let i = 0; i < 10; i++){ await H.click('[data-a="play"]', 15); if (S.screen !== 'prematch') break; H.text(); if (X.text() === before && facts() === f0) open++;   // (checked with the screen open, each time: a change that undid itself on the next visit would otherwise pass)
      if (i % 5 === 0){ await H.click('[data-a="pm-back"]', 15); ways |= 1; }
      else if (i % 5 === 1){ await H.click('#main [data-a="oppo"]', 15); await H.click('[data-a="oppoback"]', 15); await H.click('[data-a="pm-back"]', 15); ways |= 2; }
      else if (i % 5 === 2){ await nav(H, 'squad'); await nav(H, 'table'); await nav(H, 'club'); await nav(H, 'home'); ways |= 4; }
      else if (i % 5 === 3){ await H.click('#md-replays-pm', 10); await H.click('#md-replays-pm', 10); await nav(H, 'home'); ways |= 8; }
      else { await nav(H, 'transfers'); await nav(H, 'home'); ways |= 16; } }
    ok(S.screen === 'home' && ways === 31, 'entered and left ten times: by Back to club, by the full Scout report and back, by each menu, and with the replays switch tapped');
    ok(open === 10, 'each of the ten times, with the screen open, the game was the same text as before it was first opened (' + open + ' of 10)');
    ok(facts() === f0, 'the week is not advanced, no money has moved, and the selection, the formation and the plan are as they were');
    ok(X.text() === before, 'the game is the same text, to the last character (' + before.length.toLocaleString('en-GB') + ' characters)');
    await A.save(); ok(X.stored() === stored, 'and saved again it is the same save');
    ok(!/sm91\.matchday\.replays|"pm"|pmGo/.test(X.text()), 'nothing of the screen is in the game');
    // the week then played is the week of a game never read, and of the engine with no screen at all
    await H.click('[data-a="play"]', 15); await H.click('[data-a="pm-instant"]', 250); await H.waitFor(() => S.screen === 'matchresult', 'the result'); const read = X.text();
    const Y = await game(); Y.weeks(12); Y.u().staff.scout = 3; await Y.home(); await Y.H.click('[data-a="play"]', 15); await Y.H.click('[data-a="pm-instant"]', 250); await Y.H.waitFor(() => Y.S.screen === 'matchresult', 'the result');
    ok(Y.text() === read, 'the week then played is the same week as in a game whose Pre-match screen was opened once and left alone');
    // (the engine on its own, in this process: the same game made the same way, its week played with no screen ever drawn)
    const E0 = require('./engine.js'); const g = E0.newGame({ seed: 19911216, userClub: 52, gameId: 'qb5c' }); g.managers[0].managerName = 'John'; const pk = () => { const c = g.clubs[g.userClub]; g.userSel = E0.autoSelect(g, c, c.formation).map(x => x.p.id); g.euroSel = g.userSel.slice(); };
    for (let w = 0; w < 12; w++){ pk(); E0.advanceWeek(g); } pk(); g.clubs[g.userClub].staff.scout = 3; const r0 = E0.advanceWeek(g);
    const slim = rs => rs.map(m => [m.home.id, m.away.id, m.gH, m.gA, m.scorers.map(s => s.p.id + ':' + s.min).join(), (m.cards || []).map(c => c.p.id + c.type + c.min).join(), m.att].join('|')).join(';');
    ok(slim(S.results.results) === slim(r0) && S.state.clubs[52].balance === g.clubs[52].balance && JSON.stringify(E.tableFor(S.state, 4).map(c => [c.id, c.st.pts, c.st.gf, c.st.ga])) === JSON.stringify(E0.tableFor(g, 4).map(c => [c.id, c.st.pts, c.st.gf, c.st.ga])),
      'and the same week as the engine plays with no screen at all: every result, scorer, card and crowd, the balance and the table (so no random number was drawn by any of the reading)');
    ok(H.errors.length === 0 && Y.H.errors.length === 0, 'no error on the page'); }

  done();
  // ---------------- 3. the figures
  { const X = await game(), { H, A, S, E } = X; X.weeks(12); const st = S.state; await X.home();
    // his own: the Squad screen's
    await nav(H, 'squad'); const sq = H.text().match(/defence (\d+), midfield (\d+), attack (\d+)/).slice(1).map(Number); await X.open(); let R = X.rows(), fx = E.scoutFixture(st), e = X.eng(fx);
    ok(R.def.me === sq[0] && R.mid.me === sq[1] && R.att.me === sq[2], `his defence, midfield and attack are the Squad screen's own figures (${sq.join(', ')})`);
    ok(R.all.me === e.mine.all && R.all.me === Math.round(Math.pow(e.sM.mid, 0.4)*Math.pow(e.sM.att, 0.3)*Math.pow(e.sM.defEff, 0.3)), `his overall figure is the engine's one figure for an eleven (${R.all.me}): midfield for 40%, attack and defence for 30% each`);
    // theirs, at each grade
    const want = [[], ['all'], KEYS, KEYS], wantNotes = [['known'], ['known', 'missing'], ['missing', 'style', 'passing'], ['missing', 'style', 'passing', 'mentality', 'form']];
    for (let g = 0; g <= 3; g++){ E.setStaff(st, 'scout', g); await X.open(); R = X.rows(); const rep = E.scoutReport(st, undefined, { fixture: fx }), shown = KEYS.filter(k => R[k].op !== null);
      ok(R.grade === g && shown.join() === want[g].join() && shown.every(k => R[k].op === e.theirs[k]) && KEYS.every(k => R[k].me === e.mine[k]), `${GR[g]}: ${shown.length? 'their ' + shown.map(k => k + ' ' + R[k].op).join(', ') : 'no figure of theirs'}; his own four always (${KEYS.map(k => R[k].me).join(', ')})`);
      ok(KEYS.every(k => (R[k].op === null) === (R[k].none === 1) && R[k].shown[0] === String(R[k].me) && R[k].shown[1] === (R[k].op === null? '' : String(R[k].op))), `${GR[g]}: a figure not shown has an empty outlined bar and no number; every figure is a whole number`);
      ok((rep.whole !== undefined) === (R.all.op !== null) && (rep.lines !== undefined) === (R.def.op !== null && R.mid.op !== null && R.att.op !== null), `${GR[g]}: a figure is shown exactly where the scout's report gives its words`);
      ok(X.notes().join() === wantNotes[g].join(), `${GR[g]}: from the scout: ${X.notes().join(', ')}`);
      const miss = H.d.querySelector('.pm-miss'); ok(g >= 2? !miss : (/depend on your scout's grade \(yours is/.test(T(miss)) && T(miss).includes(GR[g])), g >= 2? `${GR[g]}: nothing is said to be missing` : `${GR[g]}: the screen says why: "${T(miss)}"`);
      ok(new RegExp('Your scout: ' + GR[g]).test(H.text()), `${GR[g]}: the grade is named`); }
    // the scout's lines are the report's own
    { const rep = E.scoutReport(st, undefined, { fixture: fx }), t = H.text(), M = ['Defensive', 'Balanced', 'Attacking'], P = ['Short', 'Mixed', 'Direct'];
      ok(T(H.d.querySelector('.pm-r[data-k="mentality"]')).includes(M[rep.mentality + 1]) && T(H.d.querySelector('.pm-r[data-k="passing"]')).includes(P[rep.passing.v + 1] + ' passing') && T(H.d.querySelector('.pm-r[data-k="style"]')).includes('Passing: ' + P[rep.style.p + 1]), 'their mentality, their passing against him and their style are the report\'s own');
      ok(rep.missing.every(x => t.includes(st.players[x.id].name)) && rep.form.every(x => t.includes(st.players[x.id].name) && t.includes('Average rating ' + x.avg.toFixed(1))), 'who is missing and who is in form are the report\'s own (' + rep.missing.length + ' and ' + rep.form.length + ')');
      const more = H.d.querySelector('#main .pm-int [data-a="oppo"]'); ok(!!more && /Full scout report/.test(T(more)), 'with a button to the full report'); }
    // one scale for every bar
    { const R3 = X.rows(), all = []; for (const k of KEYS){ all.push([R3[k].me, R3[k].w[0]]); all.push([R3[k].op, R3[k].w[1]]); }
      ok(all.every(([v, w]) => Math.abs(w - v) <= 0.55) && /Every bar is on one scale, 0 to 100\./.test(H.text()), 'every bar, his and theirs, is its figure on the one scale of 0 to 100 (' + all.map(([v, w]) => v + ' at ' + w + '%').join(', ') + ')'); }
    // twenty weeks of fixtures, every grade
    { const Z = await game({ seed: 7 }), { H: h, S: s, E: e2 } = Z; let n = 0, off = 0, wrong = 0, none = 0;
      for (let w = 0; w < 20; w++){ Z.weeks(1); const f = e2.scoutFixture(s.state); if (!f){ none++; continue; } const g = w % 4; e2.setStaff(s.state, 'scout', g); if ((await Z.open()) !== 'prematch'){ off++; continue; } const r = Z.rows(), rep = e2.scoutReport(s.state, undefined, { fixture: f }), en = Z.eng(f); n++;
        if ((rep.whole !== undefined) !== (r.all.op !== null) || (rep.lines !== undefined) !== (r.def.op !== null) || (r.def.op !== null) !== (r.mid.op !== null) || (r.mid.op !== null) !== (r.att.op !== null)) off++;
        if (KEYS.some(k => r[k].me !== en.mine[k] || (r[k].op !== null && r[k].op !== en.theirs[k]))) wrong++; }
      ok(n >= 15 && off === 0 && wrong === 0, `over twenty weeks, the grade changing each week: ${n} fixtures, each figure where the report's words are and nowhere else, and each the engine's figure (${none} weeks with no match)`); ok(h.errors.length === 0, 'no error on the page'); }
    // a figure above 100: the bar is full and the figure is still shown
    { const W = await game({ club: 0 }), { H: h, S: s, E: e3 } = W; const g = s.state, c = W.u(), f = e3.scoutFixture(g); for (const id of Object.keys(g.players)){ const p = g.players[id]; if (p.club === c.id || p.club === f.opp.id) p.skill = 99; } c.formation = '5-3-2'; c.staff.scout = 3; W.pickAll(); await W.open(); const r = W.rows();
      ok(r.def.me > 100 && r.def.shown[0] === String(r.def.me) && r.def.w[0] === 100 && r.all.w[1] <= 100, `a figure above 100 (made for the check: ${r.def.me}) fills its bar and is still shown as its number`); }
    ok(H.errors.length === 0, 'no error on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  done();
  // ---------------- 4. it follows the Squad screen; the plan's line; deliberate changes are kept
  { const X = await game(), { H, A, S, E } = X; X.weeks(12); const st = S.state, u = X.u(); u.staff.scout = 3; await X.open(); const r0 = X.rows(), fx = E.scoutFixture(st);
    ok(!H.d.querySelector('.pm-plan'), 'with the plan in the middle there is no line for it');
    const squadFig = async () => { await nav(H, 'squad'); return H.text().match(/defence (\d+), midfield (\d+), attack (\d+)/).slice(1).map(Number); };
    // the formation, on the Squad screen, reached from the Pre-match screen's own menu
    await nav(H, 'squad'); await H.click('[data-a="formation"][data-f="5-3-2"]', 20); let sq = await squadFig(); await nav(H, 'home'); await H.click('[data-a="play"]', 30); let r = X.rows();
    ok(u.formation === '5-3-2' && r.def.me === sq[0] && r.mid.me === sq[1] && r.att.me === sq[2] && (r.def.me !== r0.def.me || r.mid.me !== r0.mid.me) && H.d.querySelector('.pm-cmp').dataset.form === '5-3-2' && /in 5-3-2/.test(T(H.d.querySelector('.pm-note'))), `a change of formation: the comparison is the Squad screen's again (${sq.join(', ')}; it was ${r0.def.me}, ${r0.mid.me}, ${r0.att.me})`);
    ok(KEYS.every(k => r[k].op === r0[k].op), 'their figures do not move with his formation');
    // the eleven: his three best outfield players taken out and his three weakest fit reserves put in, on the Squad screen. (Taking a man
    // out is not enough: the engine fills an empty place with the best man left, and the figures need not move.)
    await nav(H, 'squad'); const before11 = X.eng(fx).mine, inXI = st.userSel.map(id => st.players[id]).filter(p => p.pos !== 'GK').sort((a, b) => b.skill - a.skill).slice(0, 3), reserves = E.squadOf(st, u).filter(p => !st.userSel.includes(p.id) && p.pos !== 'GK' && E.available(p)).sort((a, b) => a.skill - b.skill).slice(0, 3);
    for (const pl of inXI) await H.click(`[data-a="toggle"][data-id="${pl.id}"]`, 20); for (const pl of reserves) await H.click(`[data-a="toggle"][data-id="${pl.id}"]`, 20);
    const out = inXI.map(pl => pl.id), brought = reserves.map(pl => pl.id), best = (() => { const s2 = E.teamStrength(E.autoSelect(st, u, u.formation)); return [Math.round(s2.defEff), Math.round(s2.mid), Math.round(s2.att)]; })();
    sq = await squadFig(); await nav(H, 'home'); await H.click('[data-a="play"]', 30); r = X.rows();
    ok(reserves.length === 3 && out.every(id => !st.userSel.includes(id)) && brought.every(id => st.userSel.includes(id)) && r.def.me === sq[0] && r.mid.me === sq[1] && r.att.me === sq[2] && r.all.me === X.eng(fx).mine.all, `a change of eleven (his three best outfield players out, his three weakest fit reserves in): the comparison is the Squad screen's again (${sq.join(', ')})`);
    ok(sq.join() !== best.join() && (r.def.me !== before11.def || r.mid.me !== before11.mid || r.att.me !== before11.att), `and it is the eleven he has picked, not his best eleven (which would be ${best.join(', ')})`);
    // the plan
    await nav(H, 'squad'); await H.click('[data-a="tactic"][data-k="m"][data-v="1"]', 20); await H.click('[data-a="tactic"][data-k="r"][data-v="1"]', 20); await H.click('[data-a="tactic"][data-k="p"][data-v="1"]', 20); sq = await squadFig(); await nav(H, 'home'); await H.click('[data-a="play"]', 30); r = X.rows();
    const pl = H.d.querySelector('.pm-plan'), e = X.eng(fx), Tc = E.CFG.TACTICS, played = { def: e.sM.defEff*(1 - Tc.DEF_DOWN)*(1 - Tc.PRESS_DEF_HI), mid: e.sM.mid*(1 + Tc.PRESS_MID), att: e.sM.att*(1 + Tc.ATT_UP) };
    ok(r.def.me === sq[0] && r.mid.me === sq[1] && r.att.me === sq[2], 'a change of plan: the bars stay like for like, the eleven itself (his decision 1, Option A)');
    ok(!!pl && +pl.dataset.def === Math.round(played.def) && +pl.dataset.mid === Math.round(played.mid) && +pl.dataset.att === Math.round(played.att) && /With Attacking, High press in your match plan, your lines play at defence \d+, midfield \d+, attack \d+ in the match\./.test(T(pl)), 'and a line beneath says where his plan puts his lines: "' + T(pl) + '"');
    ok(!/Direct/.test(T(pl)) && /Attacking, Direct passing, High press/.test(T(H.d.querySelector('.pm-kv[data-k="plan"]'))), 'the line names mentality and pressing, which move the lines, and not passing, which does not; Your team has the whole plan');
    // the line against the match's own arithmetic, for all nine plans of mentality and pressing
    { let worst = 0, n = 0; const C = E.CFG, side = (s, t) => ({ mid: s.mid*(1 + Tc.PRESS_MID*t.r), att: s.att*(1 + (t.m > 0? Tc.ATT_UP : Tc.ATT_DOWN)*t.m), def: s.defEff*(1 - (t.m > 0? Tc.DEF_DOWN : Tc.DEF_UP)*t.m)*(1 - (t.r > 0? Tc.PRESS_DEF_HI : Tc.PRESS_DEF_LO)*t.r) }); let shownOk = 0;
      for (const mv of [-1, 0, 1]) for (const rv of [-1, 0, 1]){ E.setTactics(st, 'm', mv); E.setTactics(st, 'r', rv); A.render(); const en = X.eng(fx), xiO = E.autoSelect(st, fx.opp), home = fx.home? u : fx.opp, away = fx.home? fx.opp : u, mm = E.matchModel(st, home, away, fx.home? en.xi : xiO, fx.home? xiO : en.xi, { neutral: !!fx.neutral });
        const mine = side(en.sM, E.planOf(u)), eO = side(fx.home? mm.sA : mm.sH, fx.home? mm.tA : mm.tH), k = C.MID_K, pU = Math.pow(mine.mid, k)/(Math.pow(mine.mid, k) + Math.pow(eO.mid, k)); worst = Math.max(worst, Math.abs(pU - (fx.home? mm.pH : 1 - mm.pH))); n++;
        const tU = fx.home? mm.tH : mm.tA, tO = fx.home? mm.tA : mm.tH, adv = fx.neutral? 1 : fx.home? C.HOME_ADV : C.AWAY_ADV, meet = (1 + Tc.PASS_PRESS*tU.p*tO.r)*(1 + Tc.SHOOT_BLOCK*tU.s*(-tO.m)), sd = C.MATCH_NOISE*(1 + Tc.SHOOT_SD*tU.s), level = Math.exp(-(sd*sd - C.MATCH_NOISE*C.MATCH_NOISE)/2);
        worst = Math.max(worst, Math.abs(C.BASE_GOALS*adv*Math.pow(2*pU, C.POSS_POW*(1 - Tc.PASS_POSS*tU.p))*Math.pow(mine.att/eO.def, C.ATTDEF_POW)*meet*level - (fx.home? mm.muH : mm.muA)));
        const p = H.d.querySelector('.pm-plan'), moved = ['def', 'mid', 'att'].some(x => Math.round(mine[x]) !== Math.round(x === 'def'? en.sM.defEff : en.sM[x])); if (moved? (p && +p.dataset.def === Math.round(mine.def) && +p.dataset.mid === Math.round(mine.mid) && +p.dataset.att === Math.round(mine.att)) : !p) shownOk++; }
      ok(n === 9 && worst < 1e-9 && shownOk === 9, `the plan's lines are the match's own arithmetic (Engine.matchModel) for all nine plans of mentality and pressing (largest difference ${worst.toExponential(1)}); the line shows them, and is absent when no line moves`); }
    // deliberate changes work, are saved and are played
    E.setTactics(st, 'm', 1); E.setTactics(st, 'r', 1); A.render(); const wk = st.week; await H.click('[data-a="pm-instant"]', 250); await H.waitFor(() => S.screen === 'matchresult', 'the result');
    const m = S.results.results.find(x => x.home.id === u.id || x.away.id === u.id), mine = m.home.id === u.id? m.tH : m.tA, saved = JSON.parse(X.stored()), su = saved.clubs.find(c => c && c.id === u.id);
    ok(st.week === wk + 1 && mine.m === 1 && mine.r === 1 && mine.p === 1 && su.formation === '5-3-2' && su.tactics && su.tactics.m === 1 && out.every(id => !(saved.userSel || saved.managers[0].userSel).includes(id)) && brought.every(id => (m.home.id === u.id? m.xiH : m.xiA).some(x => x.p.id === id)) && out.every(id => !(m.home.id === u.id? m.xiH : m.xiA).some(x => x.p.id === id)), 'the changes he made on the way are kept: the match was played to his plan and with his eleven, and the saved game has his formation, his plan and his selection');
    ok(H.errors.length === 0, 'no error on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  done();
  // ---------------- 5. what plays the week
  { const play = async how => { const X = await game(); X.weeks(12); await X.open(); const { H, S } = X, wk = S.state.week;
      if (how === 'watch'){ await H.click('[data-a="pm-watch"]', 150); try { await H.waitFor(() => S.md && S.md.viewer && S.md.viewer.playback, 'the match to open'); } catch (e){ X.seen = S.screen; X.moved = S.state.week - wk; X.end = null; return shut(X); }   // (not opened: reported below by name)
        X.seen = S.screen; await H.click('[data-a="md-skip"]', 150); await H.waitFor(() => H.has('[data-a="md-fulltime"]'), 'full time'); await H.click('[data-a="md-fulltime"]', 60); }
      else { await H.click('[data-a="pm-instant"]', 250); await H.waitFor(() => S.screen === 'matchresult', 'the result'); X.seen = S.screen; }
      X.at = S.screen; X.moved = S.state.week - wk; await H.click('[data-a="md-continue"]', 60); X.then = S.screen; X.end = X.text(); return shut(X); };
    const a = await play('instant'), b = await play('watch');
    ok(a.seen === 'matchresult' && a.moved === 1 && a.then === 'weekdone', 'Instant result plays the week and shows the result, with no Matchday screen between');
    ok(b.seen === 'matchview' && b.at === 'matchresult' && b.moved === 1 && b.then === 'weekdone', 'Watch the match plays the week and opens the match, with no Matchday screen between' + (b.seen === 'matchview'? '' : ' | it showed ' + b.seen));
    ok(!!b.end && a.end === b.end, 'watched or not, the game is the same to the last character of its save (' + a.end.length.toLocaleString('en-GB') + ' characters)');
    ok(a.H.errors.length === 0 && b.H.errors.length === 0, 'no error on the page');
    // a repeated or a rapid tap
    for (const [name, taps] of [['Instant result twice', ['pm-instant', 'pm-instant']], ['Instant result, then Watch the match', ['pm-instant', 'pm-watch']], ['Watch the match three times', ['pm-watch', 'pm-watch', 'pm-watch']], ['Instant result, then Back to club', ['pm-instant', 'pm-back']]]){
      const X = await game(); X.weeks(12); await X.open(); const { H, S } = X, wk = S.state.week, bs = taps.map(t => H.d.querySelector(`[data-a="${t}"]`)); for (const el of bs) el.click();   // one after another with no wait: the second arrives while the first is being answered
      await H.waitFor(() => S.state.week > wk, 'the week to be played', 15000); await H.sleep(700); const one = S.state.week === wk + 1 && !!S.results && S.results.week === wk;
      ok(one, `${name}, tapped without a pause: one week is played (week ${wk} to ${S.state.week})`);
      if (taps[0] === 'pm-instant'){ if (one && S.screen === 'matchresult') await H.click('[data-a="md-continue"]', 60); ok(one && X.text() === a.end, `   and it is the same game as one tap leaves`); }
      else { let open = false; if (one){ try { await H.waitFor(() => S.md && S.md.viewer && S.md.viewer.playback, 'the match to open', 15000); open = S.screen === 'matchview'; } catch (e){} } ok(open, '   and the match is open, once'); }
      done(); }
    // a choice left over from another week, or from another manager, plays nothing
    { const X = await game(); X.weeks(12); await X.open(); const { H, A, S } = X, wk = S.state.week; S.pm = { s: S.state.season, w: wk - 1, cur: 0 }; const t = X.text(); await H.click('[data-a="pm-instant"]', 200);
      ok(S.state.week === wk && X.text() === t && !S.results, 'a Pre-match screen left over from another week plays nothing');
      S.pm = { s: S.state.season, w: wk, cur: 1 }; await H.click('[data-a="pm-watch"]', 200); ok(S.state.week === wk && X.text() === t, 'nor one opened for another manager');
      S.pm = null; await H.click('[data-a="pm-instant"]', 200); ok(S.state.week === wk && X.text() === t, 'nor one that was never opened by Play the match');
      await H.click('[data-a="pm-back"]', 30); await H.click('[data-a="play"]', 30); await H.click('[data-a="pm-instant"]', 250); await H.waitFor(() => S.screen === 'matchresult', 'the result'); ok(S.state.week === wk + 1, 'opened by Play the match, it plays the week'); }
    // fewer than eleven fit players: said before kick-off
    { const X = await game(); X.weeks(12); const { H, S, E } = X; E.squadOf(S.state, X.u()).slice(9).forEach(p => { p.injury = 3; }); X.pickAll(); await X.open();
      const row = H.d.querySelector('.pm-kv[data-k="short"]'); ok(!!row && /Only 9 fit players: you will play 2 men short/.test(T(row)) && H.d.querySelector('.pm-cmp').dataset.picked === '9' && /9 men/.test(T(H.d.querySelector('.pm-note'))), 'with fewer than eleven fit players the screen says so before kick-off: "' + T(row) + '"'); } }

  done();
  // ---------------- 6. the full Scout report and back; no match; two matches
  { const X = await game(), { H, S, E } = X; X.weeks(12); X.u().staff.scout = 2; await X.open(); const t = X.text(), opp = +H.d.querySelector('.pm-cmp').dataset.club;
    await H.click('#main .pm-int [data-a="oppo"]', 30); ok(S.screen === 'oppo' && +H.d.querySelector('.sct-h').dataset.club === opp && /Scout report/.test(H.text()), 'Full scout report opens the report on the same opponent');
    await H.click('[data-a="oppoback"]', 30); ok(S.screen === 'prematch' && X.text() === t && !S.results, 'Back returns to the Pre-match screen, with nothing played');
    const wk = S.state.week; await H.click('[data-a="pm-instant"]', 250); await H.waitFor(() => S.screen === 'matchresult', 'the result'); ok(S.state.week === wk + 1, 'and the week can then be played from it');
    // a week with no match
    const Y = await game(); Y.weeks(40, st => Y.E.nextFixture(st).type === 'none'); const s2 = Y.S.state; await Y.home();
    ok(Y.E.nextFixture(s2).type === 'none' && /Skip to next week/.test(Y.H.act()), `a week with no match (week ${s2.week}): Home offers Skip to next week, as before`);
    const w2 = s2.week; await Y.H.click('[data-a="play"]', 250); ok(Y.S.screen !== 'prematch' && s2.week === w2 + 1, 'and it plays the week at once: there is no Pre-match screen');
    // two matches in a week: Arsenal, week 5
    const Z = await game({ club: 0 }), { H: h, S: s, E: e } = Z; Z.weeks(4); Z.u().staff.scout = 3;
    Z.u().euroFormation = '5-3-2'; s.state.euroSel = e.autoSelect(s.state, Z.u(), '5-3-2').map(x => x.p.id);   // (his European eleven is made a different one from his league eleven, so that the check below shows which is compared)
    await Z.open(); const blocks = q(h, '#main .pm-cmp'), a = Z.rows(0), b = Z.rows(1), ef = e.scoutEuroFixture(s.state), lf = e.scoutFixture(s.state);
    ok(blocks.length === 2 && !a.euro && b.euro && a.club === lf.opp.id && b.club === ef.opp.id && /Also this week/.test(h.text()) && /Played after the match above\./.test(h.text()), `two matches in a week: both comparisons on the one screen (${lf.opp.name}, then ${ef.opp.name})`);
    ok(KEYS.every(k => a[k].me === Z.eng(lf).mine[k]) && KEYS.every(k => b[k].me === Z.eng(ef).mine[k] && b[k].op === Z.eng(ef).theirs[k]) && KEYS.some(k => a[k].me !== b[k].me) && q(h, '.pm-cmp')[1].dataset.form === '5-3-2' && /your European eleven as picked now, in 5-3-2/.test(T(q(h, '.pm-note')[1])), `the European tie is compared against his European eleven and formation, which here differ from his league eleven (${KEYS.map(k => a[k].me).join(', ')} in the league; ${KEYS.map(k => b[k].me).join(', ')} in Europe)`);
    ok(Z.notes(0).includes('mentality') && !Z.notes(1).includes('mentality') && !Z.notes(1).includes('passing') && Z.notes(1).includes('later') && /Not forecast/.test(T(q(h, '.pm-int')[1])), 'and gives no forecast of their mentality or passing, as in the report: it is played after the other match');
    ok(/Europe:/.test(T(h.d.querySelector('.pm-kv[data-k="selected"]'))) && q(h, '#main .pm-int [data-a="oppo"]').length === 2 && q(h, '#main .pm-int [data-a="oppo"]')[1].dataset.e === '1', 'Your team names the European eleven, and each fixture has its own report');
    const w5 = s.state.week; await h.click('[data-a="pm-instant"]', 250); await h.waitFor(() => s.screen === 'matchresult', 'the result'); const first = s.md.current;
    ok(!first.euro && s.state.week === w5 + 1, 'the choice at the foot is for the first match'); await h.click('[data-a="md-continue"]', 80);
    ok(s.screen === 'matchpick' && s.md.queue[0].m.euro && h.has('[data-a="md-watch"]') && h.has('[data-a="md-instant"]') && !!h.d.querySelector('#md-replays-pre'), 'the European tie is then offered on the Matchday screen, as before, with its own Goal replays switch');
    await h.click('[data-a="md-instant"]', 80); await h.click('[data-a="md-continue"]', 80); ok(s.screen === 'weekdone', 'and the week ends as before');
    ok(H.errors.length === 0 && Y.H.errors.length === 0 && h.errors.length === 0, 'no error on any of these pages'); }

  done();
  // ---------------- 7. a hot-seat game
  { const X = await game({ names: ['John', 'Alex'] }), { H, A, S, E } = X; X.weeks(12); const st = S.state, clubs = st.managers.map(m => m.userClub), names = clubs.map(id => st.clubs[id].name); await X.home();
    ok(st.cur === 0 && /Play the match/.test(H.act()) && H.has('[data-a="play"]') && !H.has('[data-a="ready"]'), 'hot-seat: Home\'s button reads Play the match, so that Ready for kick-off is not on two buttons in a row');
    const before = X.text(), wk = st.week; await H.click('[data-a="play"]', 40); const acts = q(H, '#act [data-a]').map(b => b.dataset.a).join(' ');
    ok(S.screen === 'prematch' && acts === 'ready pm-back' && /Ready for kick-off/.test(H.act()) && /Nothing is played until every manager is ready\./.test(H.act()) && !H.has('[data-a="pm-watch"]') && !H.has('[data-a="pm-instant"]'), 'his Pre-match screen has Ready for kick-off and Back to club, and no way of playing the week himself (' + acts + ')');
    ok(/You choose how to follow your match when the phone comes back to you\./.test(H.text()) && !H.d.querySelector('#md-replays-pm'), 'and says that he chooses how to follow his match when the phone comes back to him');
    ok(X.rows().club !== clubs[1]? !H.text().includes(names[1]) : true, 'nothing of the other manager\'s club is on it');
    await H.click('[data-a="pm-back"]', 30); await H.click('[data-a="play"]', 30); await H.click('[data-a="pm-back"]', 30); ok(S.screen === 'home' && X.text() === before && !st.managers[0].ready, 'he can go back to the club as often as he likes: nothing is changed and he is not yet ready');
    await H.click('[data-a="play"]', 30); await H.click('[data-a="ready"]', 150);
    ok(S.screen === 'pass' && st.cur === 1 && st.managers[0].ready && !st.managers[1].ready && st.week === wk && !S.pm && !S.results, 'Ready for kick-off: the phone passes to the second manager, nothing is played, and nothing of his Pre-match screen is held');
    await H.click('[data-a="taketurn"]', 40); ok(S.screen === 'home' && st.userClub === clubs[1] && /Play the match/.test(H.act()), 'the second manager takes the turn at Home');
    // no way round her confirmation: a choice left from the first manager's screen does nothing, and nothing but her own Ready plays the week
    S.pm = { s: st.season, w: st.week, cur: 0 }; S.screen = 'prematch'; A.render(); await H.click('[data-a="ready"]', 150); ok(st.week === wk && !st.managers[1].ready && !S.results, 'a Pre-match screen opened for the first manager cannot confirm for the second');
    S.pm = null; A.go('home'); await H.sleep(10); await H.click('[data-a="play"]', 30); const mine = X.rows(), e = X.eng(E.scoutFixture(st));
    ok(S.screen === 'prematch' && KEYS.every(k => mine[k].me === e.mine[k]) && T(H.d.querySelector('.pm-leg')).includes(names[1]) && (mine.club === clubs[0] || !H.text().includes(names[0])), 'her Pre-match screen is her own club\'s');
    await H.click('[data-a="ready"]', 300); await H.waitFor(() => st.week === wk + 1, 'the week to be played'); ok(st.week === wk + 1 && S.screen === 'pass', 'when the last manager is ready the week is played, once, and the matchday hand-over follows as before');
    await H.click('[data-a="taketurn"]', 60); ok(S.screen === 'matchpick' && H.has('[data-a="md-watch"]') && H.has('[data-a="md-instant"]'), 'each then chooses how to follow the match on the Matchday screen, as before');
    // a tap repeated on Ready for kick-off plays one week and leaves the game as one tap leaves it: by the first manager, and by the last
    { const run = async (n1, n2) => { const Y = await game({ names: ['John', 'Alex'] }), { H: h, S: s } = Y; Y.weeks(12); await Y.home(); await h.click('[data-a="play"]', 30); const w0 = s.state.week;
        let b = h.d.querySelector('[data-a="ready"]'); for (let i = 0; i < n1; i++) b.click(); await h.waitFor(() => s.screen === 'pass', 'the hand-over'); await h.sleep(150); Y.mid = [s.state.cur, s.state.week, s.state.managers.map(m => !!m.ready).join()].join(' ');
        await h.click('[data-a="taketurn"]', 40); await h.click('[data-a="play"]', 30); b = h.d.querySelector('[data-a="ready"]'); for (let i = 0; i < n2; i++) b.click(); await h.waitFor(() => s.state.week > w0, 'the week to be played'); await h.sleep(300);
        Y.at = [s.screen, s.state.cur, s.state.week - w0, s.results.week - w0, s.state.managers.map(m => !!m.ready).join(), !!s.pm].join(' '); Y.end = Y.text(); Y.errs = h.errors.length; return shut(Y); };
      const one = await run(1, 1), many = await run(3, 3);
      ok(one.mid === '1 13 true,false' && many.mid === one.mid, 'the first manager\'s Ready for kick-off tapped three times without a pause: the phone passes once, to the second manager, who is not made ready (' + many.mid + ')');
      ok(one.at === 'pass 0 1 0 false,false false' && many.at === one.at, 'the last manager\'s Ready for kick-off tapped three times without a pause plays one week (' + many.at + ')');
      ok(many.end === one.end && one.errs + many.errs === 0, '   and the game is the same as one tap each leaves, to the last character of its save'); }
    // the week the two managers meet: nothing of the other side at any grade
    { const Y = await game({ names: ['John', 'Alex'] }), { H: h, S: s, E: e2 } = Y; Y.weeks(42, g => { const f = e2.scoutFixture(g); return !!(f && f.opp && e2.isHuman(g, f.opp.id)); }); const g = s.state, f = e2.scoutFixture(g), other = g.clubs[g.managers[1].userClub]; let bad = 0, said = 0;
      e2.withManager(g, 1, sx => { e2.setTactics(sx, 'm', 1); e2.setTactics(sx, 'p', -1); sx.clubs[sx.userClub].formation = '3-5-2'; });   // the other manager's own choices, which must not be seen
      for (let gr = 0; gr <= 3; gr++){ e2.setStaff(g, 'scout', gr); await Y.open(); const r = Y.rows(), t = h.text(), notes = Y.notes();
        if (!r.human || KEYS.some(k => r[k].op !== null || r[k].none !== 1) || notes.some(n => ['style', 'passing', 'mentality', 'later'].includes(n)) || /3-5-2|Short passing|Attacking/.test(t)) bad++;
        if (/have a manager of their own\. His team, his tactics and how his eleven compares with yours are never reported, whatever your scout's grade\./.test(T(h.d.querySelector('.pm-miss[data-k="private"]'))) && /Managed by Alex/.test(T(h.d.querySelector('.pm-r[data-k="known"]')))) said++; }
      ok(f.opp.id === other.id && bad === 0 && said === 4, `the week the two managers meet (week ${g.week}): at every grade no figure, no bar, no formation and no tactic of the other manager's side is on the screen, and the screen says why in the scout report's own words`); ok(h.errors.length === 0, 'no error on the page'); }
    // a manager with no game this week keeps Home's Ready
    { const Y = await game({ names: ['John', 'Alex'] }), { H: h, S: s, E: e2 } = Y; Y.weeks(40, g => e2.nextFixture(g).type === 'none'); await Y.home();
      ok(e2.nextFixture(s.state).type === 'none' && /Ready \(no game this week\)/.test(h.act()) && h.has('[data-a="ready"]') && !h.has('[data-a="play"]'), 'a manager with no game this week has Ready (no game this week) on Home, as before'); }
    ok(H.errors.length === 0, 'no error on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  done();
  // ---------------- 8. the rules-on preview
  { const mk = async () => { const X = await game({ file: PREVIEW }); X.weeks(3); const st = X.S.state, u = X.u(), xi = X.E.buildXI(st, u, st.userSel, u.formation), res = X.E.squadOf(st, u).filter(p => !xi.some(x => x.p.id === p.id) && p.pos !== 'GK' && X.E.available(p)); u.subsPlan = { bench: [xi[9].p.id, res[0].id], planned: [], cover: null }; X.inSide = xi[9].p; return X; };
    const X = await mk(), { H, A, S, E } = X, st = S.state; ok(E.CFG.SUBS.on && E.subsOn(st), 'the preview has the substitution rules on (the customer game does not: part 1 found Watch the match and Instant result there)');
    await X.home(); const before = X.text(), stored = X.stored(); await H.click('[data-a="play"]', 40); const acts = q(H, '#act [data-a]').map(b => b.dataset.a).join(' ');
    ok(S.screen === 'prematch' && !st.weekStep && acts === 'pm-htwatch pm-httext pm-htskip pm-htkeep pm-back' && H.d.querySelector('#act .pm-go').classList.contains('n4'), 'the first-half choices are on the Pre-match screen, in two rows of two with Text the first half (Q-b5d), with Back to club, and nothing is played (' + acts + ')');
    ok(/Watch the first half/.test(T(H.d.querySelector('[data-a="pm-htwatch"]'))) && /Straight to the team talk/.test(T(H.d.querySelector('[data-a="pm-htskip"]'))) && /Keep the team/.test(T(H.d.querySelector('[data-a="pm-htkeep"]'))), 'in their own words: Watch the first half, Straight to the team talk, Keep the team');
    ok(/Watching the first half takes about a minute; the text first half about 20 seconds\. Skip to half-time at any time\. Keep the team makes no changes: the match plays on, to follow on matchday\./.test(T(H.d.querySelector('.pm-note[data-k="first-half"]'))) && !H.d.querySelector('.pm-note[data-k="watching"]') && !H.d.querySelector('#md-replays-pm'), 'the words that stood under the choices on The first half screen are here with them (and the Goal replays switch stays with the choice of how to follow the match, on the Matchday screen)');
    const subs = H.d.querySelector('.pm-kv[data-k="subs"]'), b = E.subsBenchFor(st, X.u(), E.buildXI(st, X.u(), st.userSel, X.u().formation), X.u().subsPlan.bench);
    ok(!!subs && b.list.every(p => T(subs).includes(p.name)) && b.fill.length === 1 && T(subs).includes(`${b.fill[0].p.name} stands in for ${X.inSide.name} (in the side)`) && /None planned/.test(T(H.d.querySelector('.pm-kv[data-k="planned"]'))), 'Your team has the bench as the match will have it, with the stand-in for a named substitute who is in the side: "' + T(subs) + '"');
    for (let i = 0; i < 10; i++){ await H.click(i % 2? '[data-a="pm-back"]' : '[data-nav="squad"]', 15); if (S.screen !== 'home') await nav(H, 'home'); await H.click('[data-a="play"]', 15); }
    ok(S.screen === 'prematch' && X.text() === before && !st.weekStep, 'entered and left ten times: the game is the same text, and with it the game\'s own random numbers'); await A.save(); ok(X.stored() === stored, 'and the same save');
    // the three choices, with no change made at half-time, give the same game
    const run = async how => { const Y = await mk(), { H: h, S: s } = Y; await Y.open();
      if (how === 'keep') await h.click('[data-a="pm-htkeep"]', 300);
      else { if (how === 'talk') await h.click('[data-a="pm-htskip"]', 200); else { await h.click('[data-a="pm-htwatch"]', 200); await h.waitFor(() => s.md && s.md.viewer && s.md.viewer.playback, 'the first half to open', 20000); Y.watched = s.screen === 'matchview' && !!s.state.weekStep; await h.click('[data-a="md-skip"]', 200); await h.waitFor(() => h.has('[data-a="md-fulltime"]'), 'the end of the first half', 20000); await h.click('[data-a="md-fulltime"]', 150); }
        await h.waitFor(() => s.screen === 'halftime', 'the team talk', 20000); Y.talk = !!s.state.weekStep && s.state.weekStep.step === 'half'; await h.click('[data-a="sb-htseal"]', 300); }
      await h.waitFor(() => !s.state.weekStep && s.screen === 'matchpick', 'matchday', 20000); Y.pick = q(h, '#main [data-a]').map(x => x.dataset.a).join(' '); await h.click('[data-a="md-instant"]', 80); await h.click('[data-a="md-continue"]', 80); Y.end = Y.text(); Y.errs = h.errors.length; return shut(Y); };
    const k = await run('keep'), t = await run('talk'), w = await run('watch');
    ok(t.talk && w.talk && w.watched, 'Straight to the team talk plays the first halves and stops at the team talk; Watch the first half plays them and opens the first half, and the team talk follows');
    ok(/md-watch/.test(k.pick) && /md-instant/.test(k.pick), 'Keep the team plays the match on, to watch or not on the Matchday screen, as before (' + k.pick + ')');
    ok(k.end === t.end && t.end === w.end, 'whichever is pressed, with no change made at half-time, the game is the same to the last character of its save');
    ok(k.errs + t.errs + w.errs === 0, 'no error on those pages');
    // a week already begun has no Pre-match screen. (The screens do not lead from a week in play back to Home; if a page is put there by
    // other means, Play carries the week on from where it stands, as it did before Q-b5c, and does not strand the manager.)
    { const Y = await mk(), { H: h, A: a, S: s } = Y; await Y.open(); const w0 = s.state.week; await h.click('[data-a="pm-htskip"]', 200); await h.waitFor(() => s.screen === 'halftime', 'the team talk', 20000); const mid = Y.text();
      a.go('home'); await h.sleep(30); await h.click('[data-a="play"]', 300);
      ok(s.screen !== 'prematch' && s.screen !== 'home' && !!s.state.weekStep && s.state.week === w0 && Y.text() === mid && /sb-ht/.test(q(h, '#main [data-a]').map(x => x.dataset.a).join(' ')), `in a week already begun, Play carries the week on from where it stands and shows no Pre-match screen (it shows ${s.screen}), and the game is the same text`);
      for (let i = 0; i < 6 && s.state.weekStep; i++){ const b = h.d.querySelector('[data-a="sb-htkeep"]') || h.d.querySelector('[data-a="sb-htseal"]'); if (!b) break; b.click(); await h.sleep(400); }
      await h.waitFor(() => !s.state.weekStep, 'the week to finish', 20000); ok(s.state.week === w0 + 1 && h.errors.length === 0, 'and the week is then finished, once'); }
    // the half-time settings
    await H.click('[data-a="pm-back"]', 20); st.managers[0].halfTime = 'never'; E.setCurrent(st, 0); await X.open(); const a2 = q(H, '#act [data-a]').map(x => x.dataset.a).join(' ');
    ok(a2 === 'pm-watch pm-text pm-instant pm-back' && !!H.d.querySelector('#md-replays-pm') && !!H.d.querySelector('.pm-note[data-k="watching"]') && !H.d.querySelector('.pm-note[data-k="first-half"]'), 'with half-time set to "never" there is no stop to choose for: the screen offers Watch the match and Instant result, with their own line and the Goal replays switch (' + a2 + ')');
    const wk = st.week; await H.click('[data-a="pm-instant"]', 300); await H.waitFor(() => S.screen === 'matchresult', 'the result'); ok(st.week === wk + 1 && !st.weekStep, 'and the week plays straight through');
    { const Y = await mk(); Y.S.state.managers[0].halfTime = 'attention'; Y.E.setCurrent(Y.S.state, 0); await Y.open(); ok(q(Y.H, '#act [data-a]').map(x => x.dataset.a).join(' ') === 'pm-htwatch pm-httext pm-htskip pm-htkeep pm-back', 'with half-time set to "only when something needs attention" the three choices are offered, since a stop may come');
      const w0 = Y.S.state.week; await Y.H.click('[data-a="pm-htwatch"]', 200); await Y.H.waitFor(() => Y.S.md && Y.S.md.viewer && Y.S.md.viewer.playback, 'a match to open', 20000); ok(Y.S.screen === 'matchview' && (!!Y.S.state.weekStep || Y.S.state.week === w0 + 1), 'and Watch the first half then opens the first half if the week stops, or the whole match if it does not (' + (Y.S.state.weekStep? 'it stopped' : 'it did not stop') + ')'); }
    ok(H.errors.length === 0, 'no error on the page' + (H.errors.length? ': ' + H.errors[0] : '')); }

  done();
  // ---------------- 9. a game closed on the Pre-match screen
  { const X = await game(), { H, S } = X; X.weeks(12); await X.open(); const wk = S.state.week, store = {}; for (let i = 0; i < H.w.localStorage.length; i++){ const k = H.w.localStorage.key(i); store[k] = H.w.localStorage.getItem(k); }
    const H2 = boot({ pre: w => { for (const k in store) w.localStorage.setItem(k, store[k]); } }); await H2.sleep(200); const B = H2.app(); await H2.click('[data-a="continue"]', 200);
    ok(S.screen === 'prematch' && B.S.screen === 'home' && B.S.state.week === wk && !B.S.results && /Play the match/.test(H2.act()), 'a game closed on the Pre-match screen opens again on Home, with the week not played');
    ok(H2.errors.length === 0, 'no error on the reopened page'); }

  done();
  // ---------------- a screen-reader's words, the reduced-motion line, the old look
  { const X = await game({ reduced: true }), { H, S } = X; X.weeks(12); X.u().staff.scout = 2; await X.open();
    const row = H.d.querySelector('.pm-row[data-k="def"]'); ok(row.getAttribute('role') === 'group' && /^Defence: Blackpool \d+, Darlington \d+$/.test(row.getAttribute('aria-label')) && q(H, '.pm-t').every(t => t.getAttribute('aria-hidden') === 'true'), 'each row is read out as one phrase ("' + row.getAttribute('aria-label') + '"), and the bars are for the eye only');
    ok(/Watching takes about two minutes, with reduced motion, a little less with goal replays off/.test(H.text()), 'with reduced motion asked for, the screen says the match will be shown that way');
    ok(T(H.d.querySelector('[data-a="pm-watch"]')) === 'Watch the match' && T(H.d.querySelector('[data-a="pm-instant"]')) === 'Instant result', 'the two-line buttons read as one phrase each');
    const C = boot({ url: 'http://localhost/?classic' }); await C.start(['John']); await C.kickOff(undefined, 250); ok(C.app().S.screen === 'matchresult' && C.errors.length === 0 && !C.d.body.classList.contains('pd'), 'the screen works in the old look too (?classic)'); }

  done();
  // ---------------- 10. the previous build and this one
  { const EQ = require('./tools/qb5c-equivalence.js');
    if (!ref) ok(false, 'the previous build\'s fingerprints are missing: tools/reference/qb5c-equivalence.json (made by tools/qb5c-equivalence.js --write)');
    else { // CHANGED AT Q-b5e: the previous build plays the rules approved before Q-b5e, so this build is compared with it under those rules
      // (?rules=qb5d). That the viewing options give the same game under the customer rules is held by test-qb5d.js and test-qb5e.js.
      const now = await EQ.play({ game: path.join(__dirname, 'soccer-manager-91.html'), preview: path.join(__dirname, PREVIEW), url: 'http://localhost/?rules=qb5d' }), all = [];
      for (const [k, what] of [['one', 'one manager, 14 weeks, Instant result and Watch the match by turns, with a change of formation, plan, scout, loan and ticket price on the way'], ['hot', 'two managers, 6 weeks'], ['rules', 'the rules-on preview, 6 weeks, each first-half choice in turn']]){ const a = ref.games[k], b = now[k], off = a.findIndex((x, i) => !EQ.same(x, b[i])); for (const x of a) all.push(x.fp);
        ok(a.length === b.length && off < 0, `the same game with the same decisions (${what}): after every one of its ${a.length} weeks the whole game is the same in this build as in the previous one, ${ref.previous.version} (${ref.previous.commit})` + (off >= 0? ` | they part in week ${off + 1}: ${JSON.stringify(a[off])} against ${JSON.stringify(b[off])}` : '')); }
      ok(new Set(all).size === all.length && all.length === 26, `(the fingerprint is of the whole game as it would be saved: all ${all.length} kept are different from one another)`); } }

  done();
  console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
