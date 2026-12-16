'use strict';
// Stage Q, Q-b5a, UI04: the customer game and the development file.
//
// John, 16 December 2026: "Remove the entire Development Build section from the customer-facing game. However, please retain the
// development and testing functionality in a separate development-only build, as we will still need these tools for Q-c, Q-d and
// potentially future development." And, approving it the same day: "Please ensure the customer game does not contain any accessible
// development tools and that the development build retains everything needed for Q-c."
//
// build.py makes both from one source. What lies between a pair of DEV marks in ui.html and in the match viewer is taken out of the
// customer game (soccer-manager-91.html and index.html) and kept in a development file (soccer-manager-91-dev.html, and the two
// previews when they are built). This suite holds the built files to that:
//   1. the customer game holds none of the ways in to a development tool: no card, no screen, no button, no action, no function
//      that finds or plays a review, no measuring screen, no test ping; and names nothing that was taken out
//   2. the development file holds every one of them
//   3. in the customer game, played: nothing of them on any screen, a development action asked for by name does nothing, and
//      options a development file may have left in the browser (a pace, natural movement off) are not read
//   4. in the development file, played: the card, the measure and a review screen are there, its saved games are its own, and it
//      sends nothing
// The tools themselves are tested where they always were (the suites that use them open the development file: harness.js, dev).
const fs = require('fs'), path = require('path');
const { boot } = require('./harness.js');
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL', m); } };
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const OPEN = '/*DEV<' + '*/', CLOSE = '/*>DEV' + '*/';

// every way in to a development tool, as it is written in the built page
const WAYS = [
  '>Development build</p>', 'In this development build only',
  'data-a="fkreview">', 'data-a="penreview">', 'data-a="soreview">', 'data-a="mvreview">', '<button class="b" data-a="stylepreview">',
  'data-a="qb1toggle"', 'data-a="qb2toggle"', 'data-a="qb3toggle"', 'data-a="qb4toggle"', 'data-a="qb4otoggle"', 'data-a="qb2pace"', 'data-a="qb1stride"', 'data-a="qb1cad"',
  "case 'fkreview'", "case 'fk-want'", "case 'fk-how'", "case 'fk-find'", "case 'fk-zoom'", "case 'penreview'", "case 'pk-want'", "case 'pk-why'", "case 'pk-find'",
  "case 'soreview'", "case 'so-want'", "case 'so-find'", "case 'mvreview'", "case 'mv-want'", "case 'mv-out'", "case 'mv-trig'", "case 'mv-find'",
  "case 'stylepreview'", "case 'sp-set'", "case 'sp-swap'", "case 'sp-watch'",
  "case 'qb1toggle'", "case 'qb2toggle'", "case 'qb3toggle'", "case 'qb4toggle'", "case 'qb4otoggle'", "case 'qb2pace'", "case 'qb1stride'", "case 'qb1cad'",
  '  fkreview(){', '  penreview(){', '  soreview(){', '  mvreview(){', '  stylepreview(){',
  'function findFreeKick', 'function findPenalty', 'function findShootOut', 'function findMovement', 'function findSetPiece', 'function playPreview', 'function qb1Apply', 'function qb1Opt', 'sm91-qb1-review',
  'Measure the match frame rate', 'data-a="md-measure"', "case 'md-measure'", "case 'md-measure-close'", 'function meterStart', 'function meterFinish', 'Measuring is on',
  'Send a test ping', 'data-a="pingtest"', "case 'pingtest'",
];

console.log('1. the customer game holds no way in to a development tool');
{ const src = read('ui.html'), viewer = read('src/matchday/matchday-ui.js');
  const marks = s => (s.match(/\/\*DEV<\*\/|\/\*>DEV\*\//g) || []);
  const paired = s => { const m = marks(s); return m.length > 0 && m.length % 2 === 0 && m.every((x, i) => x === (i % 2 === 0? OPEN : CLOSE)); };
  ok(paired(src) && paired(viewer), `the marks come in pairs, opened then closed, in the page (${marks(src).length/2} pairs) and in the match viewer (${marks(viewer).length/2})`);
  for (const f of ['soccer-manager-91.html', 'index.html']){ const t = read(f);
    ok(!t.includes(OPEN) && !t.includes(CLOSE), `${f}: no mark is left in it`);
    const found = WAYS.filter(w => t.includes(w));
    ok(found.length === 0, `${f}: none of the ${WAYS.length} ways in is in it` + (found.length? ' (found: ' + found.join(' | ') + ')' : '')); }
  // what the marked parts of the page define, the customer game must not name: anything left that called one of them would fail when run
  const regions = src.match(/\/\*DEV<\*\/[\s\S]*?\/\*>DEV\*\//g) || []; const names = new Set();
  for (const r of regions){ for (const m of r.matchAll(/^(?:async )?function (\w+)/gm)) names.add(m[1]); for (const m of r.matchAll(/^const (\w+)/gm)) names.add(m[1]); }
  // (QB2_PACES is also the name of the match viewer's own table of paces, playback.js, which stays; and reviewBuild is named once, in the comment that explains the two kinds of file)
  const cust = read('soccer-manager-91.html'), code = cust.replace(/^\/\/.*$/gm, '');
  const still = [...names].filter(n => n !== 'QB2_PACES' && new RegExp('\\b' + n + '\\b').test(code));
  ok(names.size >= 40 && still.length === 0, `the ${names.size} functions and tables defined between the marks are named nowhere in the customer game's code` + (still.length? ' (still named: ' + still.join(', ') + ')' : ''));
  ok(/const QB2_PACES = \{ 2: 2\.0/.test(cust), 'the match viewer\'s own table of paces is still there');
}

console.log('2. the development file holds every one of them');
{ const t = read('soccer-manager-91-dev.html');
  const missing = WAYS.filter(w => !t.includes(w));
  ok(!t.includes(OPEN) && !t.includes(CLOSE) && missing.length === 0, `soccer-manager-91-dev.html: all ${WAYS.length} are in it, and no mark` + (missing.length? ' (missing: ' + missing.join(' | ') + ')' : ''));
  ok(t.includes("window.SM91_PREVIEW='dev'") && /const APP_VERSION = '[^']+ development build'/.test(t) && t.includes("<title>Soccer Manager '91 (development build)</title>"), 'it says it is the development build: in its title, in its version, and to the page');
  const cust = read('soccer-manager-91.html');
  ok(!cust.includes('<script>window.SM91_PREVIEW=') && !/const APP_VERSION = '[^']+ development build'/.test(cust), 'the customer game says no such thing');
  for (const f of ['soccer-manager-91-subs-preview.html', 'soccer-manager-91-compare-preview.html']) if (fs.existsSync(path.join(__dirname, f))){ const p = read(f), miss = WAYS.filter(w => !p.includes(w));
    ok(miss.length === 0 && !p.includes(OPEN), `${f} is a development file too: all of them are in it` + (miss.length? ' (missing: ' + miss.join(' | ') + ')' : '')); }
}

(async () => {
  try {
    console.log('3. the customer game, played');
    { const KEY = 'sm91-qb1-review';
      const H = boot({ pre: w => { w.localStorage.setItem(KEY, JSON.stringify({ on: false, qb2: false, qb3: false, qb4: false, pace2: '1.7' })); } });
      await H.sleep(150); const A = H.app(), S = A.S, MD = H.w.Matchday;
      ok(!/Development build|Not the real game/.test(H.text()), 'the title screen says nothing of a development build');
      await H.click('[data-a="whatsnew"]', 60); ok(S.screen === 'whatsnew' && !H.has('[data-a="md-measure"]') && !/For testing|frame rate/.test(H.text()), 'What\'s new has no measuring button and no words about one');
      await H.click('[data-a="title"]', 60); await H.click('[data-a="help"]', 60);
      ok(S.screen === 'help' && !H.has('[data-a="pingtest"]') && !/test ping/i.test(H.text()) && H.has('[data-a="analytics"]'), 'How to play has no test ping; the switch for the usage counts is still there');
      await H.click('[data-a="title"]', 60); await H.start(['John']);
      ok(S.screen === 'home' && !/Development build/.test(H.text()) && ['fkreview', 'penreview', 'soreview', 'mvreview', 'stylepreview', 'qb1toggle', 'qb2toggle', 'qb2pace', 'md-measure'].every(a => !H.has(`[data-a="${a}"]`)), 'Home has no Development build card and none of its buttons');
      ok(MD.STYLE.qb1 !== false && MD.STYLE.qb2 !== false && MD.STYLE.qb3 !== false && MD.STYLE.qb4 !== false && MD.qb2Pace() === 2, `options a development file left in the browser are not read: natural movement and the Q-b2, Q-b3 and Q-b4 football are on, and the pace is ${MD.qb2Pace()}`);
      // a development action asked for by name: a button with its name, put on the page and pressed
      const fire = async a => { const b = H.d.createElement('button'); b.dataset.a = a; b.dataset.v = '1.7'; H.d.querySelector('#main').appendChild(b); b.click(); await H.sleep(40); b.remove(); };
      let went = [];
      for (const a of ['fkreview', 'penreview', 'soreview', 'mvreview', 'stylepreview', 'fk-find', 'pk-find', 'so-find', 'mv-find', 'sp-watch', 'qb1toggle', 'qb2toggle', 'qb3toggle', 'qb4toggle', 'qb2pace', 'md-measure', 'pingtest']){ await fire(a); if (S.screen !== 'home' || S.md || MD.ui.measuring) went.push(a); }
      ok(went.length === 0 && MD.STYLE.qb1 !== false && MD.qb2Pace() === 2 && JSON.parse(H.w.localStorage.getItem(KEY)).pace2 === '1.7', 'asked for by name, no development action does anything: the screen stays Home, no match opens, nothing is measured, and nothing is written to the options' + (went.length? ' (did something: ' + went.join(', ') + ')' : ''));
      ok(H.errors.length === 0, 'no error on the way' + (H.errors.length? ': ' + H.errors.slice(0, 2).join(' | ') : ''));
      ok(H.w.localStorage.getItem('sm91-save') !== null && H.w.localStorage.getItem('sm91-devbuild-save') === null, 'its game is saved as the game\'s own');
      H.w.close(); }

    console.log('4. the development file, played');
    { const H = boot({ dev: true, capture: true }); await H.sleep(150); const A = H.app(), S = A.S, MD = H.w.Matchday;
      ok(/Development build\. Not the real game/.test(H.text()) && / development build$/.test(A.version), `the title screen says what it is (version: ${A.version})`);
      await H.click('[data-a="whatsnew"]', 60); ok(H.has('[data-a="md-measure"]'), 'What\'s new has the frame-rate measure');
      await H.click('[data-a="md-measure"]', 40); ok(MD.ui.measuring === true, 'and it switches the measuring on for the next match watched'); MD.ui.measuring = false;
      await H.click('[data-a="title"]', 60); await H.start(['John']);
      ok(S.screen === 'home' && /Development build/.test(H.text()) && ['fkreview', 'penreview', 'soreview', 'mvreview', 'qb1toggle', 'qb2toggle', 'qb2pace'].every(a => H.has(`[data-a="${a}"]`)), 'Home has the Development build card with its reviews and its switches');
      await H.click('[data-a="fkreview"]', 60); ok(S.screen === 'fkreview' && /In this development build only/.test(H.text()) && H.has('[data-a="fk-find"]'), 'the free-kick review opens');
      await H.click('[data-a="back"]', 60); await H.click('[data-a="qb2pace"][data-v="1.7"]', 60); ok(MD.qb2Pace() === 1.7, 'a pace chosen on the card is the pace played'); await H.click('[data-a="qb2pace"][data-v="2"]', 60);
      ok(H.w.localStorage.getItem('sm91-devbuild-save') !== null && H.w.localStorage.getItem('sm91-save') === null, 'its game is saved apart from the game\'s own');
      await H.click('[data-a="help"]', 60); ok(/Not active in this build/.test(H.text()) && H.sent.length === 0, `it sends nothing: the usage counts are not active in it (requests made: ${H.sent.length})`);
      ok(H.errors.length === 0, 'no error on the way' + (H.errors.length? ': ' + H.errors.slice(0, 2).join(' | ') : ''));
      H.w.close(); }
  } catch (e){ ok(false, 'the played checks: ' + (e && e.message)); }
  console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
})();
