// Stage S, S-b closeout: how well a manager can protect a lead under each way of handling the late game (John, 8 December 2026,
// 09:34, section 3). For each variant the same matches are played twice from the same numbers, the home side's manager otherwise
// taking no action and the away side's managed as usual:
//   at half-time   the home side one goal up at the break: sitting deeper for the second half (mentality at defending) against not
//   at 75 minutes  the home side one goal up at 75: a defender on for its weakest forward at the end of the 75th minute against not
// Reported: how often the lead becomes a win, how often an equaliser is conceded, the points expected from the moment of the decision
// (from the match's own minute-by-minute chances; these leave out today's fixed late equaliser, which the points actually won include)
// and the points actually won.
//   variants: fixed (today's late equaliser), none (removed), strength (tied to the side behind's chance), gamestate (the late game in
//   the ordinary minutes, both sides), chase (the side behind only)
//   node tools/subs-late.js [--matches 30000] [--effect 0.11] [--variants fixed,none,strength,gamestate] [--json out.json]
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const E = require(path.join(__dirname, '..', 'engine.js')); const S = E.CFG.SUBS;
const N = +arg('matches', 30000), VARIANTS = arg('variants', 'fixed,none,strength,gamestate').split(','), JSON_OUT = arg('json', null);
if (arg('effect', null) !== null) S.FATIGUE.EFFECT = +arg('effect');
S.on = true; for (const k of Object.keys(S.MECH)) S.MECH[k] = k !== 'chase'; for (const k of ['planned', 'halftimeSubs', 'halftimeTactics']) S.AI[k] = true;
const st = E.newGame({ seed: 919, managers: ['Probe'], gameId: 'late' }); st.managers[0].userClub = -1;
const byDiv = [1, 2, 3, 4].map(d => st.clubs.filter(c => c.div === d));
function xPoints(r, s, m){ const k = s? 'A' : 'H'; let d = 0; for (const g of r.scorers) if (g.min <= m && !g.late) d += g.side === k? 1 : -1;
  let lf = 0, la = 0; for (let t = m + 1; t <= 90; t++){ lf += r.S.rates[s][t] || 0; la += r.S.rates[1 - s][t] || 0; }
  const pois = (l, n) => { let p = Math.exp(-l); for (let i = 1; i <= n; i++) p *= l/i; return p; }; let w = 0, dr = 0;
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++){ const p = pois(lf, i)*pois(la, j), f = d + i - j; if (f > 0) w += p; else if (f === 0) dr += p; }
  return 3*w + dr; }
const lead = (r, m) => r.scorers.filter(g => g.min <= m && !g.late).reduce((d, g) => d + (g.side === 'H'? 1 : -1), 0);
function play(h, a, i, ht, planned){
  S.AI.passive = new Set([h.id]); st.week = 1 + (i % 40);
  const mp = E.subsStart(st, h, a, { comp: 'late:' + i, plannedH: planned || [] });
  if (ht) E.subsHalfTime(mp, 0, ht); const d = E.subsAIHalfTime(mp, 1); if (d) E.subsHalfTime(mp, 1, d);
  const r = E.subsFinish(mp); S.AI.passive = null; return r; }
const out = {};
for (const v of VARIANTS){
  S.MECH.late = v === 'fixed'? true : v === 'strength'? 'strength' : false; S.MECH.chase = v === 'gamestate'? 'both' : v === 'chase'? true : false;
  const R = { ht: { n: 0, win: [0, 0], conceded: [0, 0], xp: [0, 0], pts: [0, 0] }, m75: { n: 0, win: [0, 0], conceded: [0, 0], xp: [0, 0], pts: [0, 0] } };
  const t0 = Date.now();
  for (let i = 0; i < N; i++){ const div = byDiv[i % 4], h = div[(i*7) % div.length], a = div[(i*13 + 5) % div.length]; if (h === a) continue;
    const r0 = play(h, a, i, null, []);
    const add = (B, rr, k, m) => { const fin = rr.gH - rr.gA; B.win[k] += fin > 0? 1 : 0; B.pts[k] += fin > 0? 3 : fin === 0? 1 : 0; B.conceded[k] += rr.scorers.some((g, j) => g.side === 'A' && g.min > m && rr.scorers.slice(0, j + 1).reduce((d, z) => d + (z.side === 'H'? 1 : -1), 0) === 0)? 1 : 0; B.xp[k] += xPoints(rr, 0, m); };
    if (lead(r0, 45) === 1){ const r1 = play(h, a, i, { plan: { m: -1 } }, []); R.ht.n++; add(R.ht, r0, 0, 45); add(R.ht, r1, 1, 45); }
    if (lead(r0, 75) === 1){ const xi = r0.xiH.filter(x => r0.S.spans[x.p.id][0] === 0 && r0.S.spans[x.p.id][1] > 75 && x.slot === 'FWD'), mp0 = r0._mp, bench = mp0.sides[0].bench.filter(p => !mp0.sides[0].men.some(x => x.p === p && x.on <= 75));
      const def = bench.filter(p => p.pos === 'DEF' || p.pos === 'MID').sort((p, q) => q.skill - p.skill)[0], fw = xi.sort((p, q) => p.p.skill - q.p.skill)[0];
      if (def && fw && mp0.sides[0].changes.filter(c => c.min <= 75).length < 2){ const r1 = play(h, a, i, null, [{ on: def.id, off: fw.p.id, minute: 75, slot: 'DEF' }]);
        if (r1.S.changes[0].some(c => c.min === 75 && c.on === def.id)){ R.m75.n++; add(R.m75, r0, 0, 75); add(R.m75, r1, 1, 75); } } } }
  out[v] = R; const f = (B, k) => B.n? { win: B.win[k]/B.n, conceded: B.conceded[k]/B.n, xp: B.xp[k]/B.n, pts: B.pts[k]/B.n } : null;
  console.log(`${v} (${Math.round((Date.now() - t0)/1000)} s)`);
  for (const [k, label] of [['ht', 'one up at half-time: sit deeper'], ['m75', 'one up at 75 minutes: a defender for a forward']]){ const B = R[k], a0 = f(B, 0), a1 = f(B, 1); if (!a0) continue;
    console.log(`  ${label} (${B.n} matches): lead won ${(100*a0.win).toFixed(1)}% -> ${(100*a1.win).toFixed(1)}%; equaliser conceded ${(100*a0.conceded).toFixed(1)}% -> ${(100*a1.conceded).toFixed(1)}%; expected points ${a0.xp.toFixed(3)} -> ${a1.xp.toFixed(3)} (${(a1.xp - a0.xp >= 0? '+' : '')}${(a1.xp - a0.xp).toFixed(3)}); actual points ${a0.pts.toFixed(3)} -> ${a1.pts.toFixed(3)}`); } }
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out));
