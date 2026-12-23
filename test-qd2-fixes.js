'use strict';
// Stage Q, Q-d2: the corrections Q50 to Q57 through the real screens, with a real finger's taps (John, 23 December 2026, 17:09, MATCHDAY-STAGE-Q-D2-REVIEW.md), kept for the regression.
// Each part of tools/qd2-fixes.js in a process of its own; it fails if a part fails, does not finish, checks nothing or asks another host.
const { spawnSync } = require('child_process'), path = require('path'); let pass = 0, fail = 0;
for (const part of ['T','W','C','D','I','N']){ const r = spawnSync(process.execPath, [path.join(__dirname, 'tools/qd2-fixes.js'), part], { encoding: 'utf8', timeout: 600000, env: process.env }), out = r.stdout || '', m = /: (\d+) passed, (\d+) failed; requests to other hosts refused: (\d+)/.exec(out);
  out.split('\n').filter(l => /^(FAIL|ERROR)/.test(l)).forEach(l => console.log('  ' + l.slice(0, 400))); if (!m || +m[1] === 0){ fail++; console.log(`  FAIL part ${part} did not finish ${(r.stderr || '').slice(0, 200)}`); continue; } pass += +m[1]; fail += +m[2]; if (+m[3] > 0){ fail++; console.log(`  FAIL part ${part}: ${m[3]} requests to other hosts`); } console.log(`part ${part}: ${m[1]} passed, ${m[2]} failed`); }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
