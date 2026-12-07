// Stage S: the balance measurements (MATCHDAY-STAGE-S-PLAN.md, section 0.6). Plays whole seasons from fixed seeds, the same seeds
// for each setting, and reports goals, results, scorers by position, goals by quarter of an hour, cards, injuries and weeks lost,
// substitutions and extra time. Settings:
//   off       the rules off: today's engine
//   neutral   the rules on with every mechanism off: the minute-by-minute engine itself
//   fatigue, injuries, reds, subs, halftime   the rules on with that one mechanism (with the substitutions mechanism, injury cover)
//   all       the rules on, every mechanism
//   node tools/subs-balance.js [--seasons 2] [--games 10] [--settings off,neutral,all] [--json out.json]
// With "off" and "neutral" both run, each measure is compared: the difference, its standard error, and whether it is within three
// standard errors (the tolerance fixed in section 0.6 for the neutral engine against rules off).
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const E = require(path.join(__dirname, '..', 'engine.js'));
const SEASONS = +arg('seasons', 2), GAMES = +arg('games', 10), SETTINGS = arg('settings', 'off,neutral,all').split(','), JSON_OUT = arg('json', null);
const MECHS = ['fatigue', 'injuries', 'reds', 'subs', 'halftime'];
function run(setting){
  const on = setting!=='off'; E.CFG.SUBS.on = on;
  const keep = Object.assign({}, E.CFG.SUBS.MECH);
  if (on) for (const k of MECHS) E.CFG.SUBS.MECH[k] = setting==='all' || setting===k;
  const A = { matches: 0, goals: [], home: 0, draw: 0, away: 0, byPos: { GK: 0, DEF: 0, MID: 0, FWD: 0 }, byQuarter: [0, 0, 0, 0, 0, 0, 0], yellows: [], reds: [], injuries: [], weeks: 0, subs: [], et: 0, late: 0, clubSeasons: 0, injClub: [] };
  for (let g = 0; g < GAMES; g++){
    const st = E.newGame({ seed: 7000 + g, managers: ['Probe'], gameId: 'bal-' + g });
    const injByClub = {};
    while (st.season <= SEASONS){ const res = E.advanceWeek(st);
      for (const m of res){ if (m.home.div===0 && m.away.div===0) continue; A.matches++; const tg = m.gH + m.gA; A.goals.push(tg);
        if (m.gH>m.gA) A.home++; else if (m.gH<m.gA) A.away++; else A.draw++;
        for (const s of m.scorers){ const p = s.p; A.byPos[p.pos] = (A.byPos[p.pos]||0) + 1; A.byQuarter[Math.min(6, Math.floor((s.min - 1)/15))]++; if (s.late) A.late++; }
        A.yellows.push(m.cards.filter(c => c.type==='Y').length); A.reds.push(m.cards.filter(c => c.type==='R').length);
        const inj = m.S? m.S.injuries : m.injuries.map(p => ({ id: p.id, weeks: p.injury })); A.injuries.push(inj.length);
        for (const i of inj){ A.weeks += i.weeks; const club = (st.players[i.id]||{}).club; injByClub[club] = (injByClub[club]||0) + 1; }
        A.subs.push(m.S? m.S.changes[0].length + m.S.changes[1].length : 0); if (m.extra) A.et++; }
    }
    for (const c of st.clubs) if (c.div>=1){ A.clubSeasons += SEASONS; A.injClub.push((injByClub[c.id]||0)/SEASONS); }
  }
  Object.assign(E.CFG.SUBS.MECH, keep); E.CFG.SUBS.on = false;
  return A;
}
const mean = a => a.reduce((x, y) => x + y, 0)/a.length, sd = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m)*(y - m), 0)/(a.length - 1)); };
function summary(A){ const n = A.matches, gs = A.byPos.GK + A.byPos.DEF + A.byPos.MID + A.byPos.FWD;
  return { matches: n, goals: mean(A.goals), goalsSe: sd(A.goals)/Math.sqrt(n), home: A.home/n, draw: A.draw/n, away: A.away/n,
    byPos: { GK: A.byPos.GK/gs, DEF: A.byPos.DEF/gs, MID: A.byPos.MID/gs, FWD: A.byPos.FWD/gs }, byQuarter: A.byQuarter.map(v => v/gs),
    yellows: mean(A.yellows), yellowsSe: sd(A.yellows)/Math.sqrt(n), reds: mean(A.reds), redsSe: sd(A.reds)/Math.sqrt(n), injuries: mean(A.injuries), injuriesSe: sd(A.injuries)/Math.sqrt(n),
    injuriesPerClubSeason: mean(A.injClub), weeksPerInjury: A.weeks/Math.max(1, A.injuries.reduce((x, y) => x + y, 0)), subs: mean(A.subs), extraTime: A.et/n, lateEqualisers: A.late/n }; }
const out = {}; for (const s of SETTINGS){ const t0 = Date.now(); out[s] = summary(run(s)); out[s].seconds = Math.round((Date.now() - t0)/1000); }
const pct = v => (100*v).toFixed(1) + '%', f3 = v => v.toFixed(3);
console.log(`${GAMES} games x ${SEASONS} seasons each, the same seeds for every setting`);
console.log('setting      matches  goals   home   draw   away   yellow  red    injuries  inj/club-season  wks/inj  subs   ET     late eq');
for (const s of SETTINGS){ const r = out[s]; console.log(`${s.padEnd(12)} ${String(r.matches).padStart(7)}  ${f3(r.goals)}  ${pct(r.home)}  ${pct(r.draw)}  ${pct(r.away)}  ${f3(r.yellows)}  ${f3(r.reds)}  ${f3(r.injuries)}     ${r.injuriesPerClubSeason.toFixed(2).padStart(6)}          ${r.weeksPerInjury.toFixed(2)}    ${f3(r.subs)}  ${pct(r.extraTime)}  ${pct(r.lateEqualisers)}`); }
console.log('\ngoals by quarter of an hour (1-15 ... 76-90, extra time)');
for (const s of SETTINGS) console.log(`${s.padEnd(12)} ${out[s].byQuarter.map(pct).join('  ')}`);
console.log('\ngoals by the scorer\'s position (GK, DEF, MID, FWD)');
for (const s of SETTINGS){ const b = out[s].byPos; console.log(`${s.padEnd(12)} ${pct(b.GK)}  ${pct(b.DEF)}  ${pct(b.MID)}  ${pct(b.FWD)}`); }
if (out.off && out.neutral){ const a = out.off, b = out.neutral, n1 = a.matches, n2 = b.matches; console.log('\nthe neutral engine against rules off (tolerance: within three standard errors)');
  const prop = (p, q) => Math.sqrt(p*(1-p)/n1 + q*(1-q)/n2);
  const rows = [['goals a match', a.goals, b.goals, Math.hypot(a.goalsSe, b.goalsSe)], ['home wins', a.home, b.home, prop(a.home, b.home)], ['draws', a.draw, b.draw, prop(a.draw, b.draw)], ['away wins', a.away, b.away, prop(a.away, b.away)],
    ['yellow cards a match', a.yellows, b.yellows, Math.hypot(a.yellowsSe, b.yellowsSe)], ['red cards a match', a.reds, b.reds, Math.hypot(a.redsSe, b.redsSe)], ['injuries a match', a.injuries, b.injuries, Math.hypot(a.injuriesSe, b.injuriesSe)]];
  out.compare = rows.map(([k, x, y, se]) => { const z = (y - x)/se; console.log(`  ${k.padEnd(22)} off ${x.toFixed(4)}  neutral ${y.toFixed(4)}  difference ${(y - x).toFixed(4)}  (${z.toFixed(2)} standard errors) ${Math.abs(z) <= 3? 'within' : 'OUTSIDE'}`); return { k, off: x, neutral: y, z }; }); }
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out, null, 1));
