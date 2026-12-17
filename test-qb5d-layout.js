'use strict';
// Stage Q, Q-b5d (UI14): the text match on a phone. John, 17 December 2026, 18:51, asked for "mobile layouts and accessibility" to be
// tested, and that "The manager should be able to review earlier commentary without losing access to the scoreboard or playback
// controls". jsdom has no layout, so this is measured in a real browser by tools/textmatch-fit.js, on the customer game as built and
// on the rules-on preview: early in a match, mid-match (paused), at full time, a shoot-out, the longest club names, and the rules-on
// first half told to half-time; at 360, 375, 384 and 412 points, on a phone 700 points high.
// Nothing may be wider than the screen or than its own box (a club's name may not be broken inside a word); every button at least 44
// points high; the score, the clock and every control on the screen; and with the oldest line of the commentary scrolled into view,
// the board still at the top and the controls still at the foot. The Pre-match screen's own layout is held by test-qb5c-layout.js.
//   node test-qb5d-layout.js        (needs playwright; it builds the rules-on preview itself, as test-subs-ui.js does)
const { spawnSync, execSync } = require('child_process'); const path = require('path');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const WIDTHS = [360, 375, 384, 412], PREVIEW = path.join(__dirname, 'soccer-manager-91-subs-preview.html');
const CASES = ['early', 'mid-match', 'full time', 'a shoot-out', 'longest names', 'rules-on first half'];
execSync('python3 build.py', { cwd: __dirname, env: Object.assign({}, process.env, { PREVIEW: 'subs' }), stdio: 'ignore' });
const r = spawnSync(process.execPath, [path.join(__dirname, 'tools/textmatch-fit.js'), path.join(__dirname, 'soccer-manager-91.html'), '--widths', WIDTHS.join(','), '--preview', PREVIEW], { encoding: 'utf8', timeout: 900000 });
const out = (r.stdout || '') + (r.stderr || ''), lines = out.split('\n').filter(l => /^\d+ points, /.test(l)), faults = out.split('\n').filter(l => /FAULT/.test(l));
ok(r.status === 0 && lines.length === WIDTHS.length*CASES.length && faults.length === 0, `the text match fits a phone at ${WIDTHS.join(', ')} points: ${lines.length} screens measured, ${faults.length} with a fault` + (faults.length? ' | ' + faults.slice(0, 3).join(' | ') : r.status !== 0? ' | ' + out.slice(-300) : ''));
for (const w of WIDTHS){ const mine = lines.filter(l => l.startsWith(w + ' points, ')), of = name => mine.find(l => l.startsWith(`${w} points, ${name} (`)) || '';
  ok(mine.length === CASES.length && CASES.every(c => / fits \(/.test(of(c)) && /with the oldest line in view the score, the clock and the controls are on the screen/.test(of(c))), `${w} points: all ${CASES.length} cases fit, and with the oldest line in view the score, the clock and the controls are on the screen`);
  ok(/tally of \d+ kicks/.test(of('a shoot-out')) && /Wolverhampton/.test(of('longest names')) && /\(5 lines/.test(of('early')) && /\(20 lines/.test(of('mid-match')), `${w} points: what was measured is what the case is for: 5 lines told, 20 told, the shoot-out with its tally, the longest names`); }
ok(/^build \S+: \d+ screens measured/m.test(out) && /every one fits/.test(out), 'measured on the game as built: ' + (out.match(/^build .*$/m) || [''])[0]);
console.log(`\n${checks - fails}/${checks} checks passed`); process.exit(fails? 1 : 0);
