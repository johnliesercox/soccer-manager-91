// The crowd's rise for a goal shows nothing but crowd (Milestone 4, Stage A2 closeout).
//
// Runs tools/crowd-rise-audit.js on the built game at the middle size: every tile of the ground, both sides' goals, the
// tallest wave, the generated crowd sitting and standing. It fails if any risen picture holds a blob of more than 64
// pixels that is not a piece of the still crowd lifted a little: the dark block that used to show where two sections of a
// stand met, a head over a dugout, a corner's people over the stand in front of them. It also fails when a stand has
// lost its masks (tools/visual-rnd/crowd_masks.py and tools/rise-masks.js write them; run both again after any change to
// the ground's art or layout, then this).
//   node test-crowd-rise.js        (after python3 build.py; needs playwright)
const { spawnSync } = require('child_process'); const fs = require('fs'), path = require('path');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const ART = path.join(__dirname, 'assets/matchday/isometric/E');
for (const [stem, n] of [['stand', 5], ['piece-near', 4], ['piece-left', 3], ['piece-right', 3], ['piece-cornerA', 1], ['piece-cornerB', 1], ['piece-cornerC', 1], ['piece-cornerD', 1]]) for (const spr of [24, 16, 12]){
  const m = JSON.parse(fs.readFileSync(path.join(ART, `${stem}-${spr}.json`), 'utf8'));
  if (spr === 24) ok(typeof m.crowdMask === 'string' && Array.isArray(m.riseMasks) && m.riseMasks.length === n && m.riseMasks.every(u => typeof u === 'string' && u.indexOf('data:image/png;base64,') === 0), `${stem}: a crowd mask and a rise mask for each of its ${n} placing${n > 1? 's' : ''}`);
  else { const big = JSON.parse(fs.readFileSync(path.join(ART, `${stem}-24.json`), 'utf8')); ok(JSON.stringify(m.riseMasks) === JSON.stringify(big.riseMasks) && m.crowdMask === big.crowdMask, `${stem} at ${spr}: the same masks as at 24`); }
}
const r = spawnSync(process.execPath, [path.join(__dirname, 'tools/crowd-rise-audit.js'), __dirname, '--scales', '16'], { encoding: 'utf8', timeout: 540000 });
const out = (r.stdout || '') + (r.stderr || ''); const line = (out.match(/^16 px a metre:.*$/m) || [''])[0];
ok(r.status === 0 && /the rising crowd is crowd everywhere/.test(out), 'the rising crowd is crowd everywhere at 16 px a metre' + (line? ' | ' + line : ' | ' + out.slice(-300)));
const m = line.match(/(\d+) pixels moved, (\d+) of them/); ok(!!m && +m[1] > 5e6, 'and it does rise: ' + (m? m[1] : 0) + ' pixels moved over the pictures taken');
console.log(`\n${checks - fails}/${checks} checks passed`); process.exit(fails? 1 : 0);
