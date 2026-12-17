'use strict';
// Stage Q, Q-b5b (UI16, UI17): the Money views on a phone. John, 17 December 2026: "Mobile layouts, including seven-figure financial
// amounts." jsdom has no layout, so this is measured in a real browser by tools/money-fit.js: Summary, Forecast and Statement (its
// latest ten weeks, and every week with two of them opened), for a First Division club with a loan (seven figures on every line) and
// for a club in its second season (a summer in the statement, and a record that has run out), at 360, 375, 384 and 412 points.
// Nothing may be wider than the screen or stick out of its card, no amount may be broken over two lines, no label may run into its
// amount, the statement's balances must stand in one column, and the buttons must be at least 44 points high.
//   node test-qb5b-layout.js        (after python3 build.py; needs playwright)
const { spawnSync } = require('child_process'); const path = require('path');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const WIDTHS = [360, 375, 384, 412];
const r = spawnSync(process.execPath, [path.join(__dirname, 'tools/money-fit.js'), path.join(__dirname, 'soccer-manager-91.html'), '--widths', WIDTHS.join(',')], { encoding: 'utf8', timeout: 540000 });
const out = (r.stdout || '') + (r.stderr || ''), lines = out.split('\n').filter(l => /^\d+ points, /.test(l)), faults = lines.filter(l => /FAULT/.test(l));
ok(r.status === 0 && lines.length === WIDTHS.length*8 && faults.length === 0, `the three Money views fit a phone at ${WIDTHS.join(', ')} points: ${lines.length} screens measured, ${faults.length} with a fault` + (faults.length? ' | ' + faults.slice(0, 3).join(' | ') : r.status !== 0? ' | ' + out.slice(-300) : ''));
for (const w of WIDTHS){ const mine = lines.filter(l => l.startsWith(w + ' points, ')), big = mine.filter(l => /Arsenal/.test(l) && /of seven figures/.test(l));
  ok(mine.length === 8 && mine.every(l => / fits \(/.test(l)), `${w} points: Summary, Forecast and both states of the Statement fit, for both clubs`);
  ok(big.length === 4, `${w} points: the First Division club's seven-figure sums were on the screen in all four (${big.map(l => (l.match(/(\d+) of seven figures/) || [])[1]).join(', ')} of them), each on one line`);
  ok(mine.filter(l => /Statement/.test(l)).every(l => /balances in one column/.test(l)), `${w} points: the statement's balances stand in one column`); }
ok(/^build \S+: \d+ screens measured/m.test(out), 'measured on the game as built: ' + (out.match(/^build .*$/m) || [''])[0]);
console.log(`\n${checks - fails}/${checks} checks passed`); process.exit(fails? 1 : 0);
