'use strict';
// Stage Q, Q-b5c (UI09, UI10): the Pre-match screen on a phone. John, 17 December 2026, asks that mobile layout testing is retained.
// jsdom has no layout, so this is measured in a real browser by tools/prematch-fit.js, on the customer game as built and on the
// rules-on preview: the scout's four grades, a match plan, a week with two matches, a hot-seat turn, the week two managers meet, the
// longest club names, figures above 100 (made for the measurement alone), a side short of eleven, and the three first-half choices
// of the rules-on preview; at 360, 375, 384 and 412 points.
// Nothing may be wider than the screen, stick out of its card or be wider than its own box; no figure may run into its bar; every
// bar's length must be its figure on the one scale of 0 to 100; every button must be at least 44 points high; and on a phone 700
// points high the whole comparison, what plays the week and Back to club must be on the screen on arrival.
// Changed at Q-b5d (John, 17 December 2026, 18:51): one more button at the foot (Text match; Text the first half in the rules-on
// preview), so the count of buttons measured is one more in each case that has the choice. Every limit is as it was.
//   node test-qb5c-layout.js        (needs playwright; it builds the rules-on preview itself, as test-subs-ui.js does)
const { spawnSync, execSync } = require('child_process'); const path = require('path');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const WIDTHS = [360, 375, 384, 412], PREVIEW = path.join(__dirname, 'soccer-manager-91-subs-preview.html');
const CASES = ['useless', 'average', 'good', 'excellent', 'a plan', 'two matches', 'hot-seat', 'hot-seat, managers meet', 'longest names', 'three digits', 'short-handed', 'rules-on preview'];
// the preview is built afresh: it is not kept in the repository, and an old one must not be measured by mistake
execSync('python3 build.py', { cwd: __dirname, env: Object.assign({}, process.env, { PREVIEW: 'subs' }), stdio: 'ignore' });
const r = spawnSync(process.execPath, [path.join(__dirname, 'tools/prematch-fit.js'), path.join(__dirname, 'soccer-manager-91.html'), '--widths', WIDTHS.join(','), '--preview', PREVIEW], { encoding: 'utf8', timeout: 900000 });
const out = (r.stdout || '') + (r.stderr || ''), lines = out.split('\n').filter(l => /^\d+ points, /.test(l)), faults = out.split('\n').filter(l => /FAULT/.test(l));
ok(r.status === 0 && lines.length === WIDTHS.length*CASES.length && faults.length === 0, `the Pre-match screen fits a phone at ${WIDTHS.join(', ')} points: ${lines.length} screens measured, ${faults.length} with a fault` + (faults.length? ' | ' + faults.slice(0, 3).join(' | ') : r.status !== 0? ' | ' + out.slice(-300) : ''));
for (const w of WIDTHS){ const mine = lines.filter(l => l.startsWith(w + ' points, ')), of = name => mine.find(l => l.startsWith(`${w} points, ${name} (`)) || '';
  ok(mine.length === CASES.length && CASES.every(c => / fits \(/.test(of(c))), `${w} points: all ${CASES.length} cases fit (${CASES.join('; ')})`);
  ok(/8 rows with 8 of their figures/.test(of('two matches')) && /4 rows with 0 of their figures/.test(of('useless')) && /4 rows with 1 of their figures/.test(of('average')) && /4 rows with 4 of their figures/.test(of('good')) && /4 rows with 0 of their figures/.test(of('hot-seat, managers meet')),
    `${w} points: what was measured is what the case is for: no figure of theirs for a Useless scout or against another manager, one for an Average scout, four for a Good one, eight in a week of two matches`);
  // every button on the screen is measured: Full scout report (one for each fixture), the Goal replays switch where the way of following
  // the match is chosen on this screen, what plays the week, and Back to club. (The tool itself holds which buttons are at the foot.)
  ok(/ above 100/.test(of('three digits')) && / 6 buttons/.test(of('excellent')) && / 3 buttons/.test(of('hot-seat')) && / 6 buttons/.test(of('rules-on preview')) && / 7 buttons/.test(of('two matches')),
    `${w} points: a figure above 100 was on the screen, and every button was measured: six for one manager (Full scout report, Goal replays, Watch the match, Text match, Instant result, Back to club), three in a hot-seat turn (Full scout report, Ready for kick-off, Back to club), six in the rules-on preview (Full scout report, the four first-half choices, Back to club), seven in a week of two matches`); }
{ const first = lines.filter(l => l.startsWith(WIDTHS[0] + ' points, ')), arr = first.filter(l => /on arrival at \d+ by 700 all four rows and every button are on the screen/.test(l)).map(l => l.split(' (')[0].replace(/^\d+ points, /, ''));
  ok(['excellent', 'hot-seat', 'rules-on preview'].every(c => arr.includes(c)), `on arrival on a phone ${WIDTHS[0]} by 700 the whole comparison, what plays the week and Back to club are on the screen, with nothing to scroll for: ${arr.join('; ')}`); }
ok(/^build \S+: \d+ screens measured/m.test(out) && /every one fits/.test(out), 'measured on the game as built: ' + (out.match(/^build .*$/m) || [''])[0]);
console.log(`\n${checks - fails}/${checks} checks passed`); process.exit(fails? 1 : 0);
