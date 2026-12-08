// Stage S: the balance measurements (MATCHDAY-STAGE-S-PLAN.md, section 0.6; John, 7 December 2026, 20:40, section 7).
// Plays whole seasons from fixed seeds, the same seeds for every setting, and reports goals, results, scorers by position, goals by
// minute, cards, injuries and weeks lost, substitutions, extra time, the late equaliser, and points by the strength of the sides.
//
// Settings (every rules-on setting keeps today's late equaliser unless it ends "-nolate"):
//   off           the rules off: today's engine
//   neutral       the rules on with every mechanism off: the minute-by-minute engine itself
//   fatigue       + match fatigue
//   injuries      + injuries and knocks during the match, with the engine's own injury and keeper cover
//   reds          + red cards weakening the side
//   planned       + the computer managers' planned changes (set before kick-off and again at half-time)
//   htsubs        + the computer managers' half-time substitutions
//   httactics     + the computer managers' half-time changes of formation and plan
//   all           every mechanism and every kind of decision
//   all-nolate, neutral-nolate   the same without the late equaliser
//   all-latestr   the late equaliser's chance tied to the side behind's own chance in the 90th minute (S-b closeout)
//   all-gamestate the late game in the ordinary minutes: a side one behind attacks and a side one ahead defends in the last ten (S-b closeout)
//   --nolate      every rules-on setting without the late equaliser (S-b closeout)
//   --effect X    the match-fatigue effect (CFG.SUBS.FATIGUE.EFFECT) for the whole run
//   all-chase, neutral-chase   an S-b experiment: no late equaliser; instead a side one goal behind in the last ten minutes attacks
//   all-every1    everything, with strengths worked out every minute rather than every five
//   passive-odd, passive-even    everything, with the managers of odd (even) numbered clubs taking no action at all; paired, the two
//                 give what sensible decisions are worth against none. planned-odd/-even and ht-odd/-even: the same for planned changes
//                 alone and for half-time decisions alone.
//   node tools/subs-balance.js [--seasons 2] [--games 100] [--first 0] [--settings off,neutral,all] [--json out.json] [--fitness]
// With "off" and "neutral" both run, each measure fixed for the neutral engine is compared within three standard errors.
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const E = require(path.join(__dirname, '..', 'engine.js'));
const EFFECT = arg('effect', null); if (EFFECT !== null) E.CFG.SUBS.FATIGUE.EFFECT = +EFFECT;
const SEASONS = +arg('seasons', 2), GAMES = +arg('games', 10), FIRST = +arg('first', 0), SETTINGS = arg('settings', 'off,neutral,all').split(','), JSON_OUT = arg('json', null);
const MECHS = ['fatigue', 'injuries', 'reds', 'subs', 'halftime', 'late', 'chase'], AIS = ['planned', 'halftimeSubs', 'halftimeTactics'];
const KEEP = { MECH: Object.assign({}, E.CFG.SUBS.MECH), AI: Object.assign({}, E.CFG.SUBS.AI), EVERY: E.CFG.SUBS.FATIGUE.EVERY };
function configure(setting){
  const S = E.CFG.SUBS; S.on = setting !== 'off'; S.FATIGUE.EVERY = /every1$/.test(setting)? 1 : 5; S.AI.passive = null; S.AI.on = true;
  const base = setting.replace(/-(odd|even|nolate|every1|chase|latestr|gamestate)$/, ''), mech = {}, ai = {};
  for (const k of MECHS) mech[k] = false; for (const k of AIS) ai[k] = false; mech.late = true;
  const allMech = () => { for (const k of MECHS) mech[k] = k !== 'chase'; };
  if (base === 'fatigue') mech.fatigue = true;
  else if (base === 'injuries'){ mech.injuries = true; mech.subs = true; }
  else if (base === 'reds') mech.reds = true;
  else if (base === 'planned' && !/-(odd|even)$/.test(setting)){ mech.subs = true; ai.planned = true; }
  else if (base === 'htsubs'){ mech.subs = true; ai.halftimeSubs = true; }
  else if (base === 'httactics'){ mech.halftime = true; ai.halftimeTactics = true; }
  else if (base === 'all' || base === 'passive'){ allMech(); for (const k of AIS) ai[k] = true; }
  else if (base === 'planned'){ allMech(); ai.planned = true; }
  else if (base === 'ht'){ allMech(); ai.halftimeSubs = true; ai.halftimeTactics = true; }
  if (/nolate$/.test(setting) || args.includes('--nolate')) mech.late = false;   // (--nolate: every rules-on setting without the late equaliser)
  if (/chase$/.test(setting)){ mech.late = false; mech.chase = true; }
  if (/latestr$/.test(setting)) mech.late = 'strength';                 // S-b closeout: the late equaliser tied to the side behind's chance
  if (/gamestate$/.test(setting)){ mech.late = false; mech.chase = 'both'; }   // S-b closeout: the late game in the ordinary minutes, both sides
  Object.assign(S.MECH, mech); Object.assign(S.AI, ai);
  return /-(odd|even)$/.test(setting)? (setting.endsWith('odd')? 1 : 0) : null; }
function restore(){ const S = E.CFG.SUBS; Object.assign(S.MECH, KEEP.MECH); Object.assign(S.AI, KEEP.AI); S.FATIGUE.EVERY = KEEP.EVERY; S.on = false; S.AI.passive = null; }
function run(setting){
  const parity = configure(setting);
  const A = { matches: 0, goals: [], home: 0, draw: 0, away: 0, byPos: { GK: 0, DEF: 0, MID: 0, FWD: 0 }, byPosRegular: { GK: 0, DEF: 0, MID: 0, FWD: 0 }, byMinute: new Array(122).fill(0), yellows: [], reds: [], injuries: [], weeks: 0,
    injByHalf: [0, 0, 0], subs: [], subMin: { first: 0, ht: 0, '46-60': 0, '61-75': 0, '76-90': 0, et: 0 }, subWhy: {}, sidesNone: 0, sides: 0, et: 0, pens: 0, late: 0, lateDraws: 0, oneGoalAt90: 0,
    lateByLeaderDefended: [0, 0], lateByLeaderNot: [0, 0], lateTrailerStronger: [0, 0], lateTrailerWeaker: [0, 0], strength: {}, clubPts: {}, clubN: {}, knocks: 0, lateEq: 0, lateGoAhead: 0, lateWinner: 0, lateEq81: 0, lateWinner81: 0, held75: [0, 0], held75Stronger: [0, 0], held75Weaker: [0, 0], held75Red: [0, 0], held75Defended: [0, 0], held75Not: [0, 0], fitness: [], skill: [], ms: 0 };
  for (let g = 0; g < GAMES; g++){
    const st = E.newGame({ seed: 7000 + FIRST + g, managers: ['Probe'], gameId: 'bal-' + (FIRST + g) });
    if (parity !== null) E.CFG.SUBS.AI.passive = new Set(st.clubs.filter(c => c.id % 2 === parity).map(c => c.id));
    while (st.season <= SEASONS){ const t0 = Date.now(); const res = E.advanceWeek(st); A.ms += Date.now() - t0;
      if (args.includes('--fitness')){ const f = []; for (const c of st.clubs) if (c.div >= 1) for (const id of c.players){ const p = st.players[id]; if (p && p.apps > 0) f.push(p.fitness); } A.fitness.push([st.season, st.week, f.reduce((a, b) => a + b, 0)/Math.max(1, f.length)]); }
      for (const m of res){ if (m.home.div === 0 && m.away.div === 0) continue; A.matches++; A.goals.push(m.gH + m.gA);
        if (m.gH > m.gA) A.home++; else if (m.gH < m.gA) A.away++; else A.draw++;
        for (const s of m.scorers){ A.byPos[s.p.pos]++; if (!s.late && !s.et && s.min <= 90) A.byPosRegular[s.p.pos]++; A.byMinute[Math.min(121, s.min)]++; }
        A.yellows.push(m.cards.filter(c => c.type === 'Y').length); A.reds.push(m.cards.filter(c => c.type === 'R').length);
        const inj = m.S? m.S.injuries : m.injuries.map(p => ({ id: p.id, weeks: p.injury })); A.injuries.push(inj.length);
        for (const i of inj){ A.weeks += i.weeks; if (i.min) A.injByHalf[i.min <= 45? 0 : i.min <= 90? 1 : 2]++; }
        if (m.extra) A.et++; if (m.extra && m.extra.startsWith('pens')) A.pens++;
        // late equalisers and late winning goals (after the 75th minute), and leads of one goal at 75 minutes held to the end
        { let h = 0, a = 0, lead75 = null; const sc = m.scorers.slice().sort((x, y) => x.min - y.min);
          for (const g of sc){ if (g.min > 75 && lead75 === null){ lead75 = h - a; }
            const before = h - a; if (g.side === 'H') h++; else a++; const after = h - a;
            if (g.min > 75 && g.min <= 90){ if (after === 0) { A.lateEq++; if (g.min > 80) A.lateEq81++; } if (before === 0){ A.lateGoAhead++; const fin = m.gH - m.gA; if ((after > 0 && fin > 0 && !m.extra) || (after < 0 && fin < 0 && !m.extra)){ const later = sc.filter(z => z.min > g.min && z.min <= 90); let hh = h, aa = a, levelled = false; for (const z of later){ if (z.side === 'H') hh++; else aa++; if (hh === aa) levelled = true; } if (!levelled){ A.lateWinner++; if (g.min > 80) A.lateWinner81++; } } } } }
          if (lead75 === null) lead75 = h - a;
          if (Math.abs(lead75) === 1){ const ld = lead75 > 0? 0 : 1, fin = m.gH - m.gA, held = ld === 0? fin > 0 : fin < 0; A.held75[0]++; if (held) A.held75[1]++;
            if (m.S){ const stronger = m.S.mu0[1 - ld] > m.S.mu0[ld], red = m.cards.some(c => c.type === 'R' && c.side === (ld? 'A' : 'H') && c.min <= 75);
              const defended = m.S.changes[ld].some(c => c.min > 75 && (m.S.planned0[ld] || []).some(p => p.on === c.on && p.cond === 'winning')) || (((m.S.halfTime[ld] || {}).plan || {}).m < 0);
              for (const [cond, arr] of [[stronger, A.held75Stronger], [!stronger, A.held75Weaker], [red, A.held75Red], [defended, A.held75Defended], [!defended, A.held75Not]]) if (cond){ arr[0]++; if (held) arr[1]++; } } } }
        const mu = m.S? m.S.mu0 : (m._pre? [m._pre.muH, m._pre.muA] : null);
        if (mu){ const b = Math.max(-3, Math.min(3, Math.round(Math.log(mu[0]/mu[1])/0.25))), e = A.strength[b] || (A.strength[b] = { n: 0, ptsH: 0 }); e.n++; e.ptsH += m.gH > m.gA? 3 : m.gH === m.gA? 1 : 0; }
        for (const [c, pts] of [[m.home, m.gH > m.gA? 3 : m.gH === m.gA? 1 : 0], [m.away, m.gA > m.gH? 3 : m.gH === m.gA? 1 : 0]]){ const k = c.id + ':' + (FIRST + g); A.clubPts[k] = (A.clubPts[k] || 0) + pts; A.clubN[k] = (A.clubN[k] || 0) + 1; }
        if (m.S){ A.knocks += m.S.knocks.length;
          for (const s of [0, 1]){ A.sides++; const ch = m.S.changes[s]; if (!ch.length) A.sidesNone++; A.subs.push(ch.length);
            for (const c of ch){ A.subWhy[c.why] = (A.subWhy[c.why] || 0) + 1; A.subMin[c.why === 'half-time'? 'ht' : c.min <= 45? 'first' : c.min <= 60? '46-60' : c.min <= 75? '61-75' : c.min <= 90? '76-90' : 'et']++; } }
          // the late equaliser: matches one goal apart at the end of the 90th minute, before it is looked at
          const s90 = m.scorers.filter(s => s.min <= 90 && !s.late), h90 = s90.filter(s => s.side === 'H').length, a90 = s90.filter(s => s.side === 'A').length;
          if (Math.abs(h90 - a90) === 1){ A.oneGoalAt90++; const lead = h90 > a90? 0 : 1, fired = !!m.S.late; if (fired) A.late++;
            const defended = m.S.changes[lead].some(c => c.why === 'planned' && (m.S.planned0[lead] || []).some(p => p.on === c.on && p.cond === 'winning')) || (((m.S.halfTime[lead] || {}).plan || {}).m < 0);
            const b1 = defended? A.lateByLeaderDefended : A.lateByLeaderNot; b1[0]++; if (fired) b1[1]++;
            const b2 = m.S.mu0[1 - lead] > m.S.mu0[lead]? A.lateTrailerStronger : A.lateTrailerWeaker; b2[0]++; if (fired) b2[1]++;
            if (fired && (m.gH === m.gA || m.extra)) A.lateDraws++; } } } }
    for (const c of st.clubs) if (c.div >= 1) for (const id of c.players){ const p = st.players[id]; if (p) A.skill.push(p.skill); }
  }
  restore(); return A; }
const mean = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length), sd = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m)*(y - m), 0)/Math.max(1, a.length - 1)); };
function summary(A){ const n = A.matches, gs = Object.values(A.byPos).reduce((a, b) => a + b, 0), gr = Object.values(A.byPosRegular).reduce((a, b) => a + b, 0);
  const q = [0, 0, 0, 0, 0, 0, 0]; for (let m = 1; m <= 121; m++) q[Math.min(6, Math.floor((m - 1)/15))] += A.byMinute[m];
  const subsN = A.subs.reduce((a, b) => a + b, 0);
  return { matches: n, goals: mean(A.goals), goalsSe: sd(A.goals)/Math.sqrt(n), home: A.home/n, draw: A.draw/n, away: A.away/n,
    byPos: Object.fromEntries(Object.entries(A.byPos).map(([k, v]) => [k, v/gs])), byPosRegular: Object.fromEntries(Object.entries(A.byPosRegular).map(([k, v]) => [k, v/gr])), fwdN: A.byPos.FWD, goalsN: gs, fwdRegN: A.byPosRegular.FWD, goalsRegN: gr,
    byQuarter: q.map(v => v/gs), minute90: A.byMinute[90]/gs, minute89: A.byMinute[89]/gs, byMinute: A.byMinute.map(v => v/gs),
    yellows: mean(A.yellows), yellowsSe: sd(A.yellows)/Math.sqrt(n), reds: mean(A.reds), redsSe: sd(A.reds)/Math.sqrt(n), injuries: mean(A.injuries), injuriesSe: sd(A.injuries)/Math.sqrt(n), injByHalf: A.injByHalf, knocks: A.knocks/n,
    weeksPerInjury: A.weeks/Math.max(1, A.injuries.reduce((x, y) => x + y, 0)),
    subsPerSide: A.sides? subsN/A.sides : 0, sidesNone: A.sides? A.sidesNone/A.sides : 0, subMin: A.subMin, subWhy: A.subWhy, extraTime: A.et/n, pens: A.pens/n,
    late: { perMatch: A.late/n, oneGoalAt90: A.oneGoalAt90/n, fireRate: A.late/Math.max(1, A.oneGoalAt90), draws: A.lateDraws/n, leaderDefended: A.lateByLeaderDefended, leaderNot: A.lateByLeaderNot, trailerStronger: A.lateTrailerStronger, trailerWeaker: A.lateTrailerWeaker },
    lateGoals: { equalisers: A.lateEq/n, equalisers81: A.lateEq81/n, goAhead: A.lateGoAhead/n, winners: A.lateWinner/n, winners81: A.lateWinner81/n }, held75: { all: A.held75, trailerStronger: A.held75Stronger, trailerWeaker: A.held75Weaker, leaderDownToTen: A.held75Red, leaderDefended: A.held75Defended, leaderNot: A.held75Not },
    strength: A.strength, clubPts: Object.fromEntries(Object.keys(A.clubPts).map(k => [k, A.clubPts[k]/A.clubN[k]])), fitness: A.fitness, skill: mean(A.skill), msPerSeason: A.ms/(GAMES*SEASONS) }; }
const out = {}; for (const s of SETTINGS){ const t0 = Date.now(); out[s] = summary(run(s)); out[s].seconds = Math.round((Date.now() - t0)/1000); console.error(`${s}: ${out[s].matches} matches, ${out[s].seconds} s`); }
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out));
const pct = v => (100*v).toFixed(1) + '%', f3 = v => v.toFixed(3);
console.log(`${GAMES} games x ${SEASONS} seasons each, the same seeds for every setting`);
console.log('setting          matches  goals   home   draw   away   yellow  red    injuries  wks/inj  changes/side  none   90th min  late eq  s/season');
for (const s of SETTINGS){ const r = out[s]; console.log(`${s.padEnd(16)} ${String(r.matches).padStart(7)}  ${f3(r.goals)}  ${pct(r.home)}  ${pct(r.draw)}  ${pct(r.away)}  ${f3(r.yellows)}  ${f3(r.reds)}  ${f3(r.injuries)}     ${r.weeksPerInjury.toFixed(2)}    ${r.subsPerSide.toFixed(2)}          ${pct(r.sidesNone)}  ${pct(r.minute90)}    ${pct(r.late.perMatch)}   ${(r.msPerSeason/1000).toFixed(2)}`); }
console.log('\nlate goals a match (after 75 min: equalisers, of them after 80; go-ahead goals; winning goals, of them after 80) and leads of one at 75 held to a win: all | trailer stronger | trailer weaker | leader down to ten | leader defended | not');
const hr = x => x[0]? (100*x[1]/x[0]).toFixed(1) + '%' : '-';
for (const s of SETTINGS){ const L = out[s].lateGoals, H = out[s].held75; console.log(`${s.padEnd(16)} eq ${L.equalisers.toFixed(3)} (${L.equalisers81.toFixed(3)})  ahead ${L.goAhead.toFixed(3)}  winners ${L.winners.toFixed(3)} (${L.winners81.toFixed(3)})   held ${hr(H.all)} | ${hr(H.trailerStronger)} | ${hr(H.trailerWeaker)} | ${hr(H.leaderDownToTen)} | ${hr(H.leaderDefended)} | ${hr(H.leaderNot)}`); }
console.log('\ngoals by quarter of an hour (1-15 ... 76-90, extra time)');
for (const s of SETTINGS) console.log(`${s.padEnd(16)} ${out[s].byQuarter.map(pct).join('  ')}`);
console.log('\ngoals by the scorer\'s position (GK, DEF, MID, FWD): all goals | regular time without late equalisers or extra time');
for (const s of SETTINGS){ const b = out[s].byPos, c = out[s].byPosRegular; console.log(`${s.padEnd(16)} ${pct(b.GK)}  ${pct(b.DEF)}  ${pct(b.MID)}  ${pct(b.FWD)}   |  ${pct(c.GK)}  ${pct(c.DEF)}  ${pct(c.MID)}  ${pct(c.FWD)}`); }
if (out.off && out.neutral){ const a = out.off, b = out.neutral, n1 = a.matches, n2 = b.matches; console.log('\nthe neutral engine against rules off (tolerance: within three standard errors; goals also within 1%, each result share within 1 point)');
  const prop = (p, q) => Math.sqrt(p*(1-p)/n1 + q*(1-q)/n2), pp = (x, nx, y, ny) => Math.sqrt((x/nx)*(1-x/nx)/nx + (y/ny)*(1-y/ny)/ny);
  const rows = [['goals a match', a.goals, b.goals, Math.hypot(a.goalsSe, b.goalsSe), 0.01*a.goals], ['home wins', a.home, b.home, prop(a.home, b.home), 0.01], ['draws', a.draw, b.draw, prop(a.draw, b.draw), 0.01], ['away wins', a.away, b.away, prop(a.away, b.away), 0.01],
    ['yellow cards a match', a.yellows, b.yellows, Math.hypot(a.yellowsSe, b.yellowsSe), null], ['red cards a match', a.reds, b.reds, Math.hypot(a.redsSe, b.redsSe), null], ['injuries a match', a.injuries, b.injuries, Math.hypot(a.injuriesSe, b.injuriesSe), null],
    ['forwards\' share of goals', a.byPos.FWD, b.byPos.FWD, pp(a.fwdN, a.goalsN, b.fwdN, b.goalsN), null], ['forwards\' share, regular time', a.byPosRegular.FWD, b.byPosRegular.FWD, pp(a.fwdRegN, a.goalsRegN, b.fwdRegN, b.goalsRegN), null]];
  out.compare = rows.map(([k, x, y, se, abs]) => { const z = (y - x)/se, within = Math.abs(z) <= 3 && (abs === null || Math.abs(y - x) <= abs); console.log(`  ${k.padEnd(30)} off ${x.toFixed(4)}  neutral ${y.toFixed(4)}  difference ${(y - x).toFixed(4)}  (${z.toFixed(2)} standard errors) ${within? 'within' : 'OUTSIDE'}`); return { k, off: x, neutral: y, z, within }; }); }
for (const [a, b, label] of [['passive-odd', 'passive-even', 'every decision'], ['planned-odd', 'planned-even', 'planned changes only'], ['ht-odd', 'ht-even', 'half-time decisions only']]){
  if (!out[a] || !out[b]) continue; const diffs = [];
  for (const k of Object.keys(out[a].clubPts)){ if (!(k in out[b].clubPts)) continue; const id = +k.split(':')[0], activeInA = id % 2 !== 1; diffs.push(activeInA? out[a].clubPts[k] - out[b].clubPts[k] : out[b].clubPts[k] - out[a].clubPts[k]); }
  const m = mean(diffs), se = sd(diffs)/Math.sqrt(diffs.length); out['value: ' + label] = { pointsPerMatch: m, se, clubs: diffs.length };
  console.log(`\nsensible decisions against none (${label}): ${m >= 0? '+' : ''}${m.toFixed(3)} points a match (standard error ${se.toFixed(3)}, ${diffs.length} club-games), about ${(m*46).toFixed(1)} points over a 46-match season`); }
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out));
