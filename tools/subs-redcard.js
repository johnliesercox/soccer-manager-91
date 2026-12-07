// Stage S, checkpoint S-b: what a dismissal costs the side concerned, by when it comes, and how much a manager wins back by
// reorganising at half-time (John, 7 December 2026, 20:40, section 5).
//
// Each match is played with every mechanism on. Where one side alone has a man sent off in a window (around 15, 45 or 75 minutes),
// the same match is played again from the same numbers in two other worlds (every minute meets the same luck, so the red card comes
// at the same moment in all three):
//   no weakening   the dismissal does not weaken the side (CFG.SUBS.MECH.reds off) and neither manager reacts at half-time
//   no response    the dismissal weakens the side; neither manager makes half-time changes
//   ten-man side responds   the dismissal weakens the side; only its manager makes his half-time decisions
//   both respond   the full game: both managers make their half-time decisions
// The cost of the dismissal is "no response" against "no weakening"; what reorganising wins back is "ten-man side responds" against
// "no response" (only for a dismissal before half-time), and "both respond" shows it when the other manager answers too. Reported for the side with ten men: its expected goals and those it concedes
// after the dismissal, its chance of winning, drawing and losing, and its points.
//   node tools/subs-redcard.js [--matches 120000] [--json out.json]
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const E = require(path.join(__dirname, '..', 'engine.js')); const S = E.CFG.SUBS;
const N = +arg('matches', 120000), JSON_OUT = arg('json', null);
S.on = true; for (const k of Object.keys(S.MECH)) S.MECH[k] = true; for (const k of ['planned', 'halftimeSubs', 'halftimeTactics']) S.AI[k] = true;
const WINDOWS = [['about 15 minutes', 10, 20], ['about 45 minutes', 40, 50], ['before half-time (40-45)', 40, 45], ['about 75 minutes', 70, 80]];
const st = E.newGame({ seed: 515, managers: ['Probe'], gameId: 'red' }); st.managers[0].userClub = -1;   // every club a computer's
const byDiv = [1, 2, 3, 4].map(d => st.clubs.filter(c => c.div === d));
function play(h, a, week, idx, world, tenSide){
  S.MECH.reds = world !== 'none';
  st.week = week; const mp = E.subsStart(st, h, a, { comp: 'red:' + idx });
  for (const s of [0, 1]){ const ht = world === 'full' || (world === 'own' && (s? 'A' : 'H') === tenSide); S.AI.halftimeSubs = ht; S.AI.halftimeTactics = ht;
    const d = E.subsAIFor(st, mp.sides[s].club, {})? E.subsAIHalfTime(mp, s) : null; if (d) E.subsHalfTime(mp, s, d); }
  S.AI.halftimeSubs = true; S.AI.halftimeTactics = true;
  return E.subsFinish(mp); }

// expected points (and the chances of winning and drawing) for a side from minute m to the end of 90: its goal lead then, and the
// goals each side can expect from there on the match's own minute-by-minute chances (no luck involved)
function xPoints(r, s, m){ const k = s? 'A' : 'H'; let d = 0; for (const g of r.scorers) if (g.min <= m && !g.late) d += g.side === k? 1 : -1;
  let lf = 0, la = 0; for (let t = m + 1; t <= 90; t++){ lf += r.S.rates[s][t] || 0; la += r.S.rates[1 - s][t] || 0; }
  const pois = (l, n) => { let p = Math.exp(-l); for (let i = 1; i <= n; i++) p *= l/i; return p; }; let w = 0, dr = 0;
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++){ const p = pois(lf, i)*pois(la, j), f = d + i - j; if (f > 0) w += p; else if (f === 0) dr += p; }
  return { xp: 3*w + dr, win: w, draw: dr, lf, la }; }
const out = {}; for (const w of WINDOWS) out[w[0]] = { cases: 0, none: [], noresp: [], own: [], full: [] };
const measure = (r, side, from) => { const s = side === 'H'? 0 : 1, gf = s? r.gA : r.gH, ga = s? r.gH : r.gA; let xf = 0, xa = 0; for (let m = from + 1; m <= 90; m++){ xf += r.S.rates[s][m] || 0; xa += r.S.rates[1 - s][m] || 0; }
  const x = xPoints(r, s, from); return { xf, xa, xwin: x.win, xdraw: x.draw, xp: x.xp, win: gf > ga? 1 : 0, draw: gf === ga? 1 : 0, loss: gf < ga? 1 : 0, pts: gf > ga? 3 : gf === ga? 1 : 0 }; };
const t0 = Date.now(); let candidates = 0;
for (let i = 0; i < N; i++){
  const div = byDiv[i % 4], h = div[(i*7) % div.length], a = div[(i*13 + 5) % div.length]; if (h === a) continue; const week = 1 + (i % 40);
  const r = play(h, a, week, i, 'noresp'); const reds = r.cards.filter(c => c.type === 'R'); if (reds.length !== 1) continue;
  const red = reds[0], hits = WINDOWS.filter(w => red.min >= w[1] && red.min <= w[2]); if (!hits.length) continue; candidates++;
  const rNone = play(h, a, week, i, 'none'), rOwn = play(h, a, week, i, 'own', red.side), rFull = play(h, a, week, i, 'full');
  for (const w of hits){ const o = out[w[0]]; o.cases++; o.noresp.push(measure(r, red.side, red.min)); o.none.push(measure(rNone, red.side, red.min)); o.own.push(measure(rOwn, red.side, red.min)); o.full.push(measure(rFull, red.side, red.min)); } }
const avg = (list, k) => list.reduce((a, x) => a + x[k], 0)/Math.max(1, list.length);
const se = (a, b, k) => { const d = a.map((x, i) => x[k] - b[i][k]), m = d.reduce((p, q) => p + q, 0)/d.length; return Math.sqrt(d.reduce((p, q) => p + (q - m)*(q - m), 0)/Math.max(1, d.length - 1)/d.length); };
console.log(`${N} matches played, ${candidates} with one side alone reduced to ten in a window (${Math.round((Date.now() - t0)/1000)} s)\n`);
const res = {};
for (const w of WINDOWS){ const o = out[w[0]], n = o.cases; if (!n) continue; const row = {};
  for (const k of ['xf', 'xa', 'xwin', 'xdraw', 'xp', 'win', 'draw', 'loss', 'pts']) row[k] = { none: avg(o.none, k), noresp: avg(o.noresp, k), own: avg(o.own, k), full: avg(o.full, k), cost: avg(o.noresp, k) - avg(o.none, k), costSe: se(o.noresp, o.none, k), back: avg(o.own, k) - avg(o.noresp, k), backSe: se(o.own, o.noresp, k), both: avg(o.full, k) - avg(o.noresp, k), bothSe: se(o.full, o.noresp, k) };
  res[w[0]] = { cases: n, row };
  console.log(`a man sent off at ${w[0]} (${n} matches): the side with ten men, from the dismissal to the end of 90 minutes`);
  console.log('                       no weakening   no response   ten-man side responds   both respond   cost of the dismissal     won back by reorganising   with both managers responding');
  const f = (v, k) => k === 'xf' || k === 'xa' || k === 'pts' || k === 'xp'? v.toFixed(3) : (100*v).toFixed(1) + '%';
  for (const [k, label] of [['xf', 'expected goals for'], ['xa', 'expected goals against'], ['xwin', 'chance of winning'], ['xdraw', 'chance of drawing'], ['xp', 'expected points'], ['win', 'actually won'], ['draw', 'actually drawn'], ['pts', 'actual points']]){ const x = row[k];
    const back = w[2] <= 45? `${(x.back >= 0? '+' : '') + f(x.back, k)} (se ${f(x.backSe, k)})` : 'n/a (no half-time after it)', both = w[2] <= 45? `${(x.both >= 0? '+' : '') + f(x.both, k)} (se ${f(x.bothSe, k)})` : 'n/a';
    console.log(`  ${label.padEnd(22)} ${f(x.none, k).padStart(10)}   ${f(x.noresp, k).padStart(10)}   ${f(x.own, k).padStart(14)}          ${f(x.full, k).padStart(10)}     ${(x.cost >= 0? '+' : '') + f(x.cost, k)} (se ${f(x.costSe, k)})      ${back}      ${both}`); }
  console.log(''); }
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(res));
