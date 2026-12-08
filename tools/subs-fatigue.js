// Stage S, checkpoint S-b: the fatigue study (John, 7 December 2026, 17:22 section 3, and 20:40 section 4).
//   A. how tired a man gets, by position, pressing and starting fitness, at half-time, full time and the end of extra time (the
//      rules themselves: no luck involved)
//   B. how tired men really are at the end of each half and of extra time, from the matches (every mechanism on)
//   C. injuries and knocks by how tired a man is, and overall
//   D. the trade-off: a fresh substitute against the better man he replaces, tired. The same match is played twice from the same
//      numbers, once with a like-for-like change at the 60th (or 75th) minute and once without, with the substitute drawn at random
//      from the squad so that his quality varies; the gain in points is grouped by how good he is against the man he replaces.
//      With match fatigue on, and again with it off (what is left is the difference in ability alone).
//   node tools/subs-fatigue.js [--matches 40000] [--effect 0.11] [--json out.json]
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const E = require(path.join(__dirname, '..', 'engine.js')); const S = E.CFG.SUBS, F = S.FATIGUE;
const N = +arg('matches', 40000), JSON_OUT = arg('json', null), res = {};
if (arg('effect', null) !== null) F.EFFECT = +arg('effect');   // (S-b closeout: the match-fatigue effect compared at 0.11, 0.15 and 0.20)
S.on = true; for (const k of Object.keys(S.MECH)) S.MECH[k] = true; for (const k of ['planned', 'halftimeSubs', 'halftimeTactics']) S.AI[k] = true;
const pct = v => (100*v).toFixed(1) + '%';

// A. the rules
console.log(`(match-fatigue effect ${F.EFFECT})`); console.log('A. match fatigue by the rules: fatigue (0 at kick-off), what the man is then worth (his share of himself) and his shown condition');
res.A = [];
for (const slot of ['GK', 'DEF', 'MID', 'FWD']) for (const r of [1, 0, -1]) for (const fit of [100, 90, 80, 70]){
  const rate = E.CFG.SUBS.FATIGUE[slot]*(1 + F.PRESS*r)*(1 + F.FIT*Math.max(0, 90 - fit)/30), at = m => rate*m, mf = f => Math.max(F.FLOOR, 1 - F.EFFECT*f), cond = f => Math.round(fit - F.COND*f);
  res.A.push({ slot, press: r, fit, f45: at(45), f90: at(90), f120: at(120), w45: mf(at(45)), w90: mf(at(90)), w120: mf(at(120)), c45: cond(at(45)), c90: cond(at(90)), c120: cond(at(120)) }); }
console.log('  position  pressing  fitness   fatigue 45 / 90 / 120     worth 45 / 90 / 120         condition 45 / 90 / 120');
for (const x of res.A) if (x.fit === 90 || (x.slot === 'MID' && x.press === 0)) console.log(`  ${x.slot.padEnd(8)}  ${['low', 'balanced', 'high'][x.press + 1].padEnd(8)}  ${String(x.fit).padStart(4)}      ${x.f45.toFixed(2)} / ${x.f90.toFixed(2)} / ${x.f120.toFixed(2)}         ${pct(x.w45)} / ${pct(x.w90)} / ${pct(x.w120)}        ${x.c45} / ${x.c90} / ${x.c120}`);

// B and C from matches
const st = E.newGame({ seed: 616, managers: ['Probe'], gameId: 'fat' }); st.managers[0].userClub = -1;
const byDiv = [1, 2, 3, 4].map(d => st.clubs.filter(c => c.div === d)), fixture = i => { const div = byDiv[i % 4]; return [div[(i*7) % div.length], div[(i*13 + 5) % div.length], 1 + (i % 40)]; };
const B = { GK: [[], [], []], DEF: [[], [], []], MID: [[], [], []], FWD: [[], [], []] }, C = { minutes: [0, 0, 0], injuries: [0, 0, 0], knockMinutes: 0, knockInj: 0, matches: 0, knocks: 0, injuries90: 0 };
const playOnly = (stt, h, a, opts) => { const mp = E.subsStart(stt, h, a, opts); for (const s of [0, 1]){ const d = E.subsAIFor(stt, mp.sides[s].club, opts)? E.subsAIHalfTime(mp, s) : null; if (d) E.subsHalfTime(mp, s, d); } return E.subsFinish(mp); };   // (nothing applied to the players: every match starts from the same squads)
for (let i = 0; i < Math.min(N, 20000); i++){ const [h, a, w] = fixture(i); if (h === a) continue; st.week = w; const r = playOnly(st, h, a, { comp: 'fat:' + i }); C.matches++;
  C.knocks += r.S.knocks.length; C.injuries90 += r.S.injuries.filter(x => x.min <= 90).length;
  for (const s of [0, 1]){ const xi = s? r.xiA : r.xiH; for (const x of xi){ const sp = r.S.spans[x.p.id], fat = r.S.fatigue[s].find(y => y.id === x.p.id); if (sp[0] !== 0) continue;
      const f1 = (r.S.first.sides[s].men.find(y => y[0] === x.p.id) || [])[5]; if (sp[1] >= 45 && f1 !== undefined) B[x.slot][0].push(f1);
      if (sp[1] === r.S.total && r.S.total === 90) B[x.slot][1].push(fat.f); if (sp[1] === 120) B[x.slot][2].push(fat.f); } }
  // injuries by how tired the man was: his fatigue at the minute is estimated from his rate (the record keeps the end figure)
  for (const s of [0, 1]){ const xi = s? r.xiA : r.xiH; for (const x of xi){ const sp = r.S.spans[x.p.id], fat = r.S.fatigue[s].find(y => y.id === x.p.id), mins = sp[1] - sp[0]; if (mins <= 0) continue;
      const per = fat.f/mins, band = f => f < 0.33? 0 : f < 0.66? 1 : 2, knock = r.S.knocks.find(k => k.id === x.p.id), inj = r.S.injuries.find(k => k.id === x.p.id);
      for (let m = sp[0] + 1; m <= sp[1]; m++){ const b = band(per*(m - sp[0])); C.minutes[b]++; if (knock && m > knock.min) C.knockMinutes++; }
      if (inj){ C.injuries[band(per*(inj.min - sp[0]))]++; if (knock && inj.min > knock.min) C.knockInj++; } } } }
res.B = {}; console.log('\nB. how tired men are in the matches (starters, every mechanism on): average fatigue at the end of each half and of extra time');
const avg = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length);
for (const k of Object.keys(B)){ res.B[k] = B[k].map(avg); console.log(`  ${k.padEnd(4)}  45: ${res.B[k][0].toFixed(2)}   90: ${res.B[k][1].toFixed(2)}   120: ${res.B[k][2].toFixed(2)}   (worth then ${pct(1 - F.EFFECT*res.B[k][0])} / ${pct(1 - F.EFFECT*res.B[k][1])} / ${pct(1 - F.EFFECT*res.B[k][2])})`); }
const per1000 = (i, m) => (1000*i/Math.max(1, m)).toFixed(3);
res.C = { injuriesPerThousandMinutes: C.injuries.map((v, i) => 1000*v/Math.max(1, C.minutes[i])), afterKnock: 1000*C.knockInj/Math.max(1, C.knockMinutes), knocksPerMatch: C.knocks/C.matches, injuriesPerMatch: C.injuries90/C.matches };
console.log('\nC. injuries and knocks (every mechanism on)');
console.log(`  injuries per 1,000 minutes played: fresh (fatigue under 0.33) ${per1000(C.injuries[0], C.minutes[0])}, tiring (0.33 to 0.66) ${per1000(C.injuries[1], C.minutes[1])}, tired (over 0.66) ${per1000(C.injuries[2], C.minutes[2])}; after a knock ${per1000(C.knockInj, C.knockMinutes)}`);
console.log(`  knocks a match ${res.C.knocksPerMatch.toFixed(3)}; injuries a match (90 minutes) ${res.C.injuriesPerMatch.toFixed(3)}`);


// expected points (and the chances of winning and drawing) for a side from minute m to the end of 90: its goal lead then, and the
// goals each side can expect from there on the match's own minute-by-minute chances (no luck involved)
function xPoints(r, s, m){ const k = s? 'A' : 'H'; let d = 0; for (const g of r.scorers) if (g.min <= m && !g.late) d += g.side === k? 1 : -1;
  let lf = 0, la = 0; for (let t = m + 1; t <= 90; t++){ lf += r.S.rates[s][t] || 0; la += r.S.rates[1 - s][t] || 0; }
  const pois = (l, n) => { let p = Math.exp(-l); for (let i = 1; i <= n; i++) p *= l/i; return p; }; let w = 0, dr = 0;
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++){ const p = pois(lf, i)*pois(la, j), f = d + i - j; if (f > 0) w += p; else if (f === 0) dr += p; }
  return { xp: 3*w + dr, win: w, draw: dr, lf, la }; }
// D. the trade-off
console.log('\nD. a fresh substitute against the better man he replaces, tired: the gain from making the change (expected points from the minute of the change)');
const st2 = E.newGame({ seed: 717, managers: ['Probe'], gameId: 'fat2' }); st2.managers[0].userClub = -1;
const byDiv2 = [1, 2, 3, 4].map(d => st2.clubs.filter(c => c.div === d));
const groups = [[0, 0.85, 'under 85%'], [0.85, 0.92, '85% to 92%'], [0.92, 1.0, '92% to 100%'], [1.0, 9, '100% or more']];
res.D = {};
for (const [minute, fatigueOn] of [[60, true], [75, true], [60, false]]){
  S.MECH.fatigue = fatigueOn; const g = groups.map(() => ({ n: 0, d: [], dx: [] }));
  for (let i = 0; i < N; i++){ const div = byDiv2[i % 4], h = div[(i*7) % div.length], a = div[(i*13 + 5) % div.length]; if (h === a) continue; st2.week = 1 + (i % 40);
    const xiH = E.autoSelect(st2, h), xiA = E.autoSelect(st2, a), mids = xiH.filter(x => x.slot === 'MID'); if (!mids.length) continue;
    const off = mids[i % mids.length], pool = E.squadOf(st2, h).filter(p => p.pos === 'MID' && !xiH.some(x => x.p === p) && !p.injury && !p.ban); if (!pool.length) continue;
    const sub = pool[(i*31) % pool.length];
    const opts = (planned) => ({ comp: 'tr:' + i, xiH, xiA, benchH: [sub], plannedH: planned, noAI: false });
    const once = planned => { const mp = E.subsStart(st2, h, a, opts(planned)); for (const s of [1]){ const d = E.subsAIHalfTime(mp, s); if (d) E.subsHalfTime(mp, s, d); } return E.subsFinish(mp); };
    const r0 = once([]), r1 = once([{ on: sub.id, off: off.p.id, minute }]);
    if (!r1.S.changes[0].some(c => c.why === 'planned')) continue;                 // (he had already gone off, injured or sent off)
    const q = sub.skill/Math.max(1, off.p.skill), k = groups.findIndex(G => q >= G[0] && q < G[1]);
    const pts = r => r.gH > r.gA? 3 : r.gH === r.gA? 1 : 0, xg = r => { let t = 0; for (let m = minute + 1; m <= 90; m++) t += (r.S.rates[0][m] || 0) - (r.S.rates[1][m] || 0); return t; };
    g[k].n++; g[k].d.push(xPoints(r1, 0, minute).xp - xPoints(r0, 0, minute).xp); g[k].dx.push(xg(r1) - xg(r0)); g[k].real = (g[k].real || 0) + pts(r1) - pts(r0); }
  const label = `a change at ${minute} minutes, match fatigue ${fatigueOn? 'on' : 'off'}`; res.D[label] = {};
  console.log(`  ${label}:`);
  groups.forEach((G, i) => { const x = g[i], m = avg(x.d), sdv = Math.sqrt(x.d.reduce((p, v) => p + (v - m)*(v - m), 0)/Math.max(1, x.d.length - 1)/Math.max(1, x.d.length)); res.D[label][G[2]] = { n: x.n, points: m, se: sdv, xgMargin: avg(x.dx) };
    console.log(`    substitute's ability ${G[2].padEnd(12)} (${String(x.n).padStart(5)} matches): expected points ${m >= 0? '+' : ''}${m.toFixed(4)} (se ${sdv.toFixed(4)}), expected goal margin ${avg(x.dx) >= 0? '+' : ''}${avg(x.dx).toFixed(4)}; actual points ${((x.real||0)/Math.max(1, x.n) >= 0? '+' : '')}${((x.real||0)/Math.max(1, x.n)).toFixed(3)}`); }); }
S.MECH.fatigue = true;
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(res));
