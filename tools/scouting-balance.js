'use strict';
// The balance bench for opposition scouting (milestone 3, stage 3; rerun at stage 4). The grades it measures are the game's own, which
// since 30 November 2026 are John's "Option B": the line-by-line comparison comes with a Good scout. The run kept for stage 3, with
// that comparison at an Average scout, is tools/reference/scouting-balance-stage-3.txt; --grades '{"lines":1}' measures it again.
// It measures the game's own code: Engine.scoutReport (what each grade
// of scout says) and Engine.matchModel (everything a match is drawn from before any random number).
//
// THE QUESTION. A scout's report changes no match. It can only change what the manager chooses. So what is it worth, in league points
// over a season, to a manager who uses it as well as it can be used; and is a better scout worth disproportionately more?
//
// THE METHOD.
//   * Real games are played: a club in each division and of each standing, its manager leaving the plan all-Balanced and picking his
//     best eleven each week, so that the season runs the same whatever is being measured.
//   * Before each league match the bench works out EXACTLY, for each of the 81 plans the manager could choose, the points that plan is
//     worth in that match against that opponent as it will really line up and play (the same working as tools/tactics-balance.js: the
//     chances of a win, a draw and a defeat from the two sides' expected goals and the width of their luck).
//   * It asks the engine for the report each grade of scout would give on that opponent, and keeps only what in it bears on the choice
//     of a plan: where the match is, the one thing they are known for, their lines beside yours, their style, their passing against
//     your eleven, their mentality.
//   * A "manager who follows the report" is one who has learned, for every report he can be handed, the plan that does best against the
//     clubs that report describes. The bench learns that from half the games and scores it on the other half, then the other way
//     round, so that no manager is marked on matches he was taught from. He knows nothing the report does not say.
//   * Beside them, what a manager can do with no scout at all: all-Balanced all season; the one best plan for every club, set once
//     and left; the best plan for a side of his own standing in its division (he knows whether his club is among the best, the
//     middle or the weakest); and the same with one plan for home and one for away. That last is the fair comparison: a report is
//     worth what it adds to a manager who already knows his own side and where he is playing. Every manager who follows a report
//     knows those two things as well. And the ceiling: the best plan for each match, chosen with everything known.
//   * A HIGH PRESS IS LEFT OUT OF THE MANAGER'S CHOICES unless --press is given. A high press costs legs over a season (2.2 points
//     left on all season at a club with an ordinary physio: TACTICS-SLICE-1.md, B6), and that cost falls on LATER matches, which a
//     match worked out on its own cannot count. Worked out match by match a high press therefore looks better than it is, and a
//     manager taught that way presses in most matches and pays for it. Without it the working is fair: a low press saves no legs.
//   * --play then plays whole seasons with a manager following each grade's reports week by week, legs and all, to check that the
//     gains are real. Each of his matches is counted twice: by the points its play was worth as it kicked off (which leaves out the
//     luck of the afternoon, so that a few hundred seasons are enough to see a difference of a quarter of a point), and by the
//     points he really took.
//
//   node tools/scouting-balance.js                          48 games of 2 seasons, in 4-4-2 (about a minute)
//   node tools/scouting-balance.js --worlds 240 --seasons 2 the full measurement
//   node tools/scouting-balance.js --formation 4-5-1        the manager lines up 4-5-1 (the computer clubs answer a different midfield)
//   node tools/scouting-balance.js --play 200               also plays 200 seasons a policy, following the reports
//   node tools/scouting-balance.js --press                  let the manager choose a high press too (see above)
//   node tools/scouting-balance.js --set '{"LINE":0.06}'    try other values of Engine.CFG.SCOUTING (nothing is saved)
//   node tools/scouting-balance.js --grades '{"style":1}'   try a rule that gives a thing at another grade (nothing is saved)
//   node tools/scouting-balance.js --figures                also a manager who reads the Pre-match screen's figures (Stage Q, Q-b5c)
//
// --figures (Stage Q, Q-b5c, 17 December 2026). The Pre-match screen shows, beside the report's words, the figures the words are drawn
// from: his own eleven's Overall, Defence, Midfield and Attack always (the Squad screen's figures), their Overall with an Average
// scout, and their three lines as well with a Good or an Excellent one; whole numbers, and none against another manager's club. A
// word says more, level or less; a figure says by how much. So three more managers are measured, each following the same report as
// before AND reading the figures his grade is shown: he has learned the plan that does best for each margin in points between the
// two sides (their figure less his, as the screen shows them), and where he has met too few matches with exactly that margin he
// reads it more broadly, and at the last as the words alone. He is taught and marked exactly as the others are. How many matches
// he must have met with a margin before he trusts it over the words is his own to settle, and he settles it from the games he is
// taught on and never from those he is marked on: he teaches himself on half of them, tries each threshold on the other half, and
// keeps the one that did best; "never" is one of the thresholds, and with it he is the manager who goes by the words. So he uses
// the figures as well as a manager who learns from experience can, and is not marked down for chasing margins he has met too
// seldom. A Useless scout's manager is shown no figure of theirs, so his line does not change. Without --figures the tool measures
// and prints exactly what it always has. The limits S1 to S6 are then held for the managers who read the figures (section 8).
// A manager who knew the engine's arithmetic could do more with the figures than one who learns from experience; whatever he
// does, he cannot do better than the ceiling, the best plan for each match with everything known, and section 8 holds the limits
// for the ceiling as well.
// Nothing in the game uses this tool.
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js')); const S = E.CFG.SCOUTING, T = E.CFG.TACTICS;
const args = process.argv.slice(2); const flag = n => { const i = args.indexOf(n); return i < 0? null : (args[i + 1] && !/^--/.test(args[i + 1])? args[i + 1] : true); };
if (flag('--set')) Object.assign(S, JSON.parse(flag('--set'))); if (flag('--grades')) Object.assign(S.GRADE, JSON.parse(flag('--grades')));
const WORLDS = +(flag('--worlds') || 48), SEASONS = +(flag('--seasons') || 2), FORM = flag('--formation') || '4-4-2', PLAY = flag('--play')? +flag('--play') : 0, QUIET = !!flag('--quiet'), PRESS = !!flag('--press'), FIG = !!flag('--figures');
const f2 = x => (x >= 0? '+' : '') + x.toFixed(2), f1 = x => x.toFixed(1);
let bad = 0; const say = (ok, id, text) => { console.log((ok? 'ok   ' : 'LOOK ') + id + '  ' + text); if (!ok) bad++; };

// ---- exact chances from what a match is drawn from (the working of tools/tactics-balance.js, unchanged) ----
const GH = [[-3.1909932018, 0.0000396069773], [-2.2665805845, 0.00494362428], [-1.4685532892, 0.0884745274], [-0.7235510188, 0.432651559], [0, 0.720235216], [0.7235510188, 0.432651559], [1.4685532892, 0.0884745274], [2.2665805845, 0.00494362428], [3.1909932018, 0.0000396069773]];
const NG = 16; const pois = lam => { const p = [Math.exp(-lam)]; for (let k = 1; k <= NG; k++) p.push(p[k-1]*lam/k); return p; };
function chances(M){ let w = 0, d = 0, l = 0; const LE = E.CFG.LATE_EQUALISER;
  for (const [za, wa] of GH) for (const [zb, wb] of GH){ const wgt = wa*wb/Math.PI; const pa = pois(M.muH*Math.exp(Math.SQRT2*M.sdH*za)), pb = pois(M.muA*Math.exp(Math.SQRT2*M.sdA*zb));
    for (let i = 0; i <= NG; i++) for (let j = 0; j <= NG; j++){ const p = wgt*pa[i]*pb[j]; if (i === j) d += p; else if (Math.abs(i - j) === 1){ d += p*LE; if (i > j) w += p*(1 - LE); else l += p*(1 - LE); } else if (i > j) w += p; else l += p; } }
  return { home: 3*w + d, away: 3*l + d }; }
const PLANS = []; for (const m of [-1, 0, 1]) for (const p of [-1, 0, 1]) for (const r of [-1, 0, 1]) for (const s of [-1, 0, 1]) PLANS.push({ m, p, r, s });
const ZI = PLANS.findIndex(t => !t.m && !t.p && !t.r && !t.s);
const OPEN = PLANS.map((t, i) => i).filter(i => PRESS || PLANS[i].r <= 0);   // the plans the manager may choose from
const NAMES = { m: ['Defensive', 'Balanced', 'Attacking'], p: ['Short', 'Mixed', 'Direct'], r: ['Low press', 'Normal', 'High press'], s: ['Work it in', 'Balanced', 'On sight'] };
const planName = t => E.PLAN_KEYS.map(k => NAMES[k][t[k] + 1]).join(' / ');
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };

// ---- what in a report bears on the choice of a plan ----
// Each key is built from the report the engine really gives at that grade and from nothing else. A manager does not need a separate
// answer for every report he could ever be handed: where he has met too few matches of exactly this kind to have learned one (fewer
// than MIN in the half he is taught on), he reads the report more broadly, in the order below, and uses the answer he has for that.
// Reading "their three lines beside yours" more broadly means the report's own verdict on the side as a whole.
const tri = v => v > 0? '+' : v < 0? '-' : '0', MIN = +(flag('--min') || 10);
function keys(st, opp, home, tier){ const V = home? 'H' : 'A', own = 't:' + tier; const out = { fixed: [''], self: [own, ''], selfvenue: [own + '|' + V, V, ''] };
  for (const g of [0, 1, 2, 3]){ const R = E.scoutReport(st, opp.id, { grade: g }); const v = R.meet? R.meet.where[0].toUpperCase() : '?', h = 'k:' + (R.known? R.known.k + tri(R.known.v) : 'none'); const list = [];
    const L = R.lines? 'l:' + tri(R.lines.def) + tri(R.lines.mid) + tri(R.lines.att) : null, o = R.whole !== undefined? 'o:' + tri(R.whole) : R.lines? 'o:' + tri(R.lines.def + R.lines.mid + R.lines.att) : null;
    const sty = R.style? 's:' + tri(R.passing? R.passing.v : R.style.p) + tri(R.style.r) + tri(R.style.s) : null, m = R.mentality !== undefined? 'm:' + tri(R.mentality) : null;
    const J = (...a) => a.filter(x => x !== null).join('|');
    if (m && sty){ if (L) list.push(J(v, L, sty, m)); list.push(J(v, o, sty, m)); }
    if (sty){ if (L) list.push(J(v, L, sty)); list.push(J(v, o, sty)); }
    if (L){ list.push(J(v, h, L), J(v, L)); }
    if (o){ list.push(J(v, h, o), J(v, o)); }
    list.push([v, h].join('|'), v);
    // he knows his own side too: each reading of the report is tried first with the standing of his own club and then without
    const full = []; for (const k of list) full.push(own + '|' + k, k); full.push('');
    out['g' + g] = full;
    // --figures: the same report read with the Pre-match screen's figures for that grade. The margins are their figure less his, in
    // the whole numbers the screen shows; `band` reads a margin more broadly (level within a point, then by a few points, then more).
    if (FIG && g >= 1){ const F = figures(st, opp), fig = [];
      if (R.whole === undefined && !R.lines){ out['n' + g] = full; continue; }   // (never: an Average scout's report has the whole; kept so that a figure is only ever read where the screen shows it)
      const O = 'O:' + F.all, Ob = 'B:' + band(F.all), Ln = R.lines? 'N:' + [F.def, F.mid, F.att].join(',') : null, Lb = R.lines? 'M:' + [F.def, F.mid, F.att].map(band).join(',') : null;
      if (m && sty){ if (Lb) fig.push(J(v, Lb, sty, m)); fig.push(J(v, Ob, sty, m)); }
      if (sty){ if (Lb) fig.push(J(v, Lb, sty)); fig.push(J(v, Ob, sty)); }
      if (Ln) fig.push(J(v, h, Ln), J(v, Ln)); if (Lb) fig.push(J(v, h, Lb), J(v, Lb));
      fig.push(J(v, h, O), J(v, O), J(v, h, Ob), J(v, Ob));
      const fullN = []; for (const k of fig) fullN.push('#' + own + '|' + k, '#' + k); out['n' + g] = fullN.concat(full); } }   // ('#' marks a reading of the figures: see MINFS)
  return out; }
// the figures of the Pre-match screen (ui.html, pmModel): his eleven as picked, theirs as they would field it today; whole numbers
const band = d => d <= -9? '-3' : d <= -5? '-2' : d <= -2? '-1' : d <= 1? '0' : d <= 4? '+1' : d <= 8? '+2' : '+3';
function figures(st, opp){ const U = st.clubs[st.userClub], a = E.teamStrength(E.buildXI(st, U, st.userSel, U.formation)), b = E.teamStrength(E.autoSelect(st, opp)), r = Math.round;
  return { all: r(E.sidePower(b)) - r(E.sidePower(a)), def: r(b.defEff) - r(a.defEff), mid: r(b.mid) - r(a.mid), att: r(b.att) - r(a.att) }; }
const POLICIES = ['fixed', 'self', 'selfvenue', 'g0', 'g1', 'g2', 'g3'].concat(FIG? ['n1', 'n2', 'n3'] : []);
const LABEL = { balanced: 'all-Balanced all season', fixed: 'the one best plan for every club, set once and left', self: 'the best plan for a side of his standing, set once', selfvenue: 'the same, a plan for home and a plan for away (no scout)', g0: 'following a Useless scout\'s report', g1: 'following an Average scout\'s report', g2: 'following a Good scout\'s report', g3: 'following an Excellent scout\'s report', oracle: 'the ceiling: the best plan for each match, everything known', n1: 'an Average scout\'s report, and its figure', n2: 'a Good scout\'s report, and its figures', n3: 'an Excellent scout\'s report, and its figures' };

// ---- the games: a club of each division and each standing ----
function pickClub(seed, i){ const probe = E.newGame({ seed }); const d = 1 + (i % 4); const cs = probe.clubs.filter(c => c.div === d).sort((a, b) => E.expectedPos(probe, a) - E.expectedPos(probe, b)); return cs[(Math.floor(i/4)*5 + i) % cs.length].id; }
function setUp(st){ const U = st.clubs[st.userClub]; if (FORM !== '4-4-2') U.formation = FORM; else delete U.formation; st.userSel = E.autoSelect(st, U, FORM).map(x => x.p.id); return U; }
const fixtures = [];   // one for each league match: { fold, cs (club-season), tier, pts[81], keys, truth }
function collect(){ let cs = 0;
  for (let i = 0; i < WORLDS; i++){ const seed = 9100 + i, club = pickClub(seed, i); const st = E.newGame({ seed, userClub: club });
    for (let s = 0; s < SEASONS; s++){ const season = st.season; const U0 = st.clubs[st.userClub]; const pos = E.expectedPos(st, U0), tier = pos <= 5? 'top' : pos <= 11? 'middle' : 'bottom'; cs++;
      while (st.season === season){ const U = setUp(st); const fx = E.nextFixture(st);
        if (fx.type === 'league' && fx.opp && !E.isHuman(st, fx.opp.id)){ const O = fx.opp, xiU = E.buildXI(st, U, st.userSel, U.formation), xiO = E.autoSelect(st, O); let truth = null;
          const pts = PLANS.map(a => { const M = fx.home? E.matchModel(st, U, O, xiU, xiO, { tH: a }) : E.matchModel(st, O, U, xiO, xiU, { tA: a }); truth = fx.home? M.tA : M.tH; const c = chances(M); return fx.home? c.home : c.away; });
          fixtures.push({ fold: i % 2, w: i, cs, tier, div: U.div, pts, keys: keys(st, O, fx.home, tier), truth }); }
        E.advanceWeek(st); unsack(st); if (st.userClub !== club) break; } }
    if (!QUIET && (i + 1) % 24 === 0) console.error(`   ${i + 1} of ${WORLDS} games played (${fixtures.length} league matches)`); }
  return cs; }

// ---- a manager who follows a report: for each report he can be handed, the plan that does best against the clubs it describes ----
function learnFold(list){ const sum = {}, n = {}; const seen = new Set();
  for (const f of list){ seen.clear(); for (const p of POLICIES) for (const k of f.keys[p]){ if (seen.has(k)) continue; seen.add(k); const a = sum[k] || (sum[k] = new Float64Array(PLANS.length)); n[k] = (n[k] || 0) + 1; for (let j = 0; j < PLANS.length; j++) a[j] += f.pts[j]; } }
  const best = {}; for (const k of Object.keys(sum)){ let bi = OPEN[0]; for (const j of OPEN) if (sum[k][j] > sum[k][bi]) bi = j; best[k] = { plan: bi, n: n[k] }; } return best; }
function choose(table, f, pol, minf){ const mf = minf === undefined? MIN : minf; for (const k of f.keys[pol]){ const b = table[k]; if (b && (b.n >= (k[0] === '#'? mf : MIN) || k === '')) return b.plan; } return ZI; }
// --figures: how often a margin must have been met before it is trusted over the words. Settled from the taught games alone: taught
// on half of them (A), each threshold is tried on the other half (B), and the other way round; the best is kept, and the words alone
// (Infinity) unless a threshold does better. The tables it is then used with are learned from twice as many games, so it is doubled.
const MINFS = [Infinity, 160, 80, 40, 20, 10], NPOL = ['n1', 'n2', 'n3'];
function settle(A, B){ const tA = learnFold(A), tB = learnFold(B), out = {};
  for (const p of NPOL){ let best = Infinity, bv = -Infinity; for (const c of MINFS){ let v = 0; for (const f of B) v += f.pts[choose(tA, f, p, c)]; for (const f of A) v += f.pts[choose(tB, f, p, c)]; if (v > bv + 1e-9){ bv = v; best = c; } } out[p] = 2*best; }
  return out; }
function score(){ // each match is given the plan a manager taught on the OTHER half of the games would choose
  const tabs = [learnFold(fixtures.filter(f => f.fold !== 0)), learnFold(fixtures.filter(f => f.fold !== 1))];
  const minf = FIG? [0, 1].map(fo => { const T = fixtures.filter(f => f.fold !== fo); return settle(T.filter(f => (f.w >> 1) % 2 === 0), T.filter(f => (f.w >> 1) % 2 === 1)); }) : [{}, {}];   // (each from the games that manager is taught on, never from those he is marked on)
  for (const f of fixtures){ f.got = { balanced: f.pts[ZI], oracle: Math.max(...OPEN.map(j => f.pts[j])) }; f.plan = {}; for (const p of POLICIES){ const b = choose(tabs[f.fold], f, p, minf[f.fold][p]); f.plan[p] = b; f.got[p] = f.pts[b]; } }
  return { whole: learnFold(fixtures), minf, minfWhole: FIG? settle(fixtures.filter(f => f.fold === 0), fixtures.filter(f => f.fold === 1)) : {} }; }

// points over a 30-match league season, by club-season, so that "give or take" is of whole seasons
function seasonTable(sel){ const by = {}; for (const f of fixtures){ if (sel && !sel(f)) continue; const b = by[f.cs] || (by[f.cs] = { n: 0, got: {} }); b.n++; for (const k of Object.keys(f.got)) b.got[k] = (b.got[k] || 0) + f.got[k]; }
  const rows = Object.values(by).filter(b => b.n >= 20); const pols = ['balanced'].concat(POLICIES, ['oracle']); const out = { seasons: rows.length };
  for (const p of pols){ const v = rows.map(b => 30*b.got[p]/b.n), g = rows.map(b => 30*(b.got[p] - b.got.fixed)/b.n), gv = rows.map(b => 30*(b.got[p] - b.got.selfvenue)/b.n); const mean = a => a.reduce((x, y) => x + y, 0)/a.length, se = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m)*(y - m), 0)/(a.length - 1)/a.length); };
    out[p] = { points: mean(v), gain: mean(g), se: se(g), overVenue: mean(gv), seV: se(gv) }; }
  return out; }
function show(title, t){ console.log(`\n${title} (${t.seasons} club-seasons; points over a 30-match league season)`);
  console.log('   ' + 'the manager'.padEnd(62) + 'points'.padStart(7) + '   over the one best plan      ' + '   over what he can do with no scout');
  for (const p of ['balanced'].concat(POLICIES, ['oracle'])) console.log('   ' + LABEL[p].padEnd(62) + f1(t[p].points).padStart(7) + ('   ' + f2(t[p].gain) + ' (give or take ' + t[p].se.toFixed(2) + ')').padEnd(31) + (p === 'balanced' || p === 'fixed' || p === 'self' || p === 'selfvenue'? '' : '   ' + f2(t[p].overVenue) + ' (give or take ' + t[p].seV.toFixed(2) + ')')); }

// ---- run ----
console.log(`Opposition scouting: what a report is worth. ${WORLDS} games of ${SEASONS} seasons, the manager in ${FORM}. Engine.CFG.SCOUTING = ${JSON.stringify(S)}`);
const clubSeasons = collect(); const learned = score();
console.log(`${fixtures.length} league matches against computer clubs in ${clubSeasons} club-seasons; each worked out exactly for all ${PLANS.length} plans. The manager chooses among ${OPEN.length} of them${PRESS? '' : ' (no high press: its cost in legs falls on later matches)'}.`);

const all = seasonTable(); show('1. What following each grade of report is worth', all);
const step = (a, b) => all[a].gain - all[b].gain;
console.log(`\n   each step up: a Useless scout's report over no scout at all ${f2(step('g0', 'selfvenue'))}; Average over Useless ${f2(step('g1', 'g0'))}; Good over Average ${f2(step('g2', 'g1'))}; Excellent over Good ${f2(step('g3', 'g2'))}; the ceiling over Excellent ${f2(all.oracle.gain - all.g3.gain)}`);

console.log('\n2. By the standing of the manager\'s club in its division');
const tiers = {}; for (const tier of ['top', 'middle', 'bottom']){ const t = tiers[tier] = seasonTable(f => f.tier === tier); console.log(`   ${tier.padEnd(7)} (${String(t.seasons).padStart(3)} club-seasons): with no scout ${f1(t.selfvenue.points)} points | over that: Useless ${f2(t.g0.overVenue)} | Average ${f2(t.g1.overVenue)} | Good ${f2(t.g2.overVenue)} | Excellent ${f2(t.g3.overVenue)} (give or take ${t.g3.seV.toFixed(2)}) | ceiling ${f2(t.oracle.overVenue)}`); }
console.log('\n3. By division'); const divs = {}; for (const d of [1, 2, 3, 4]){ const t = divs[d] = seasonTable(f => f.div === d); if (t.seasons < 4) continue; console.log(`   Division ${d} (${String(t.seasons).padStart(3)} club-seasons): with no scout ${f1(t.selfvenue.points)} points | over that: Useless ${f2(t.g0.overVenue)} | Average ${f2(t.g1.overVenue)} | Good ${f2(t.g2.overVenue)} | Excellent ${f2(t.g3.overVenue)} (give or take ${t.g3.seV.toFixed(2)})`); }

// ---- how much of a decision is left: does the report choose the plan for him? ----
console.log('\n4. What a manager following the reports actually does');
for (const p of POLICIES){ const used = {}; let moved = 0, fromVenue = 0; fixtures.forEach((f, i) => { used[f.plan[p]] = (used[f.plan[p]] || 0) + 1; if (f.plan[p] !== f.plan.selfvenue) fromVenue++; });
  const sorted = Object.entries(used).sort((a, b) => b[1] - a[1]); const top = sorted[0];
  console.log(`   ${LABEL[p].padEnd(60)} ${String(new Set(fixtures.map(f => f.keys[p][0])).size).padStart(4)} different reports | ${String(sorted.length).padStart(2)} different plans used | most used: ${planName(PLANS[+top[0]])} (${(100*top[1]/fixtures.length).toFixed(0)}% of matches) | differs from the plan he would use with no scout in ${(100*fromVenue/fixtures.length).toFixed(0)}%`); }
{ // the best answer to a known plan is not one plan: how many different best plans are there, match by match, with everything known?
  const used = {}; for (const f of fixtures){ let bi = OPEN[0]; for (const j of OPEN) if (f.pts[j] > f.pts[bi]) bi = j; used[bi] = (used[bi] || 0) + 1; } const sorted = Object.entries(used).sort((a, b) => b[1] - a[1]);
  console.log(`   with everything known, the best plan for a match is one of ${sorted.length} different plans; the commonest (${planName(PLANS[+sorted[0][0]])}) is best in ${(100*sorted[0][1]/fixtures.length).toFixed(0)}% of matches`);
  // how much is lost by a wrong guess: the spread of a match's 81 plans
  let spread = 0, second = 0; for (const f of fixtures){ const s = OPEN.map(j => f.pts[j]).sort((a, b) => b - a); spread += s[0] - s[s.length - 1]; second += s[0] - s[9]; } console.log(`   in one match the best plan is worth ${(spread/fixtures.length).toFixed(2)} points more than the worst, and ${(second/fixtures.length).toFixed(3)} more than the tenth best: many plans are nearly as good as the best`); }

// ---- for scale ----
console.log('\n5. For scale');
{ const rows = {}; for (const f of fixtures){ const b = rows[f.cs] || (rows[f.cs] = { n: 0, v: 0 }); b.n++; b.v += f.got.fixed; } const v = Object.values(rows).filter(b => b.n >= 20).map(b => 30*b.v/b.n); const m = v.reduce((a, b) => a + b, 0)/v.length;
  console.log(`   a season's luck: the points a club really takes in 30 matches vary by about 7 either way around what its play is worth (a match is worth 3, 1 or 0, which spreads 30 of them by about 7)`);
  console.log(`   one more point of skill on every player is worth about 1.35 points a season (tools/reference/tactics-balance-1.8.0.txt, section 7)`);
  const W = E.CFG.STAFF_WAGE, mult = E.CFG.STAFF_DIV_MULT; console.log('   a scout\'s wage a week, by grade (Useless, Average, Good, Excellent): ' + [1, 2, 3, 4].map(d => `Division ${d} £${W.map(w => Math.round(w*mult[d])).join(', £')}`).join(' | ')); }

// ---- the limits agreed for this stage ----
console.log('\n6. Against the limits');
say(all.g3.gain <= all.oracle.gain + 1e-9 && all.g0.gain <= all.g1.gain + 0.05 && all.g1.gain <= all.g2.gain + 0.05 && all.g2.gain <= all.g3.gain + 0.05, 'S1', `a better scout is never worth less than a worse one: ${[0, 1, 2, 3].map(g => f2(all['g' + g].overVenue)).join(', ')} over what a manager can do with no scout`);
say(all.g1.overVenue >= 0.25 && all.g3.overVenue >= 0.25, 'S2', `there is an advantage in using the scouting system: over what a manager can do with no scout, an Average scout's reports are worth ${f2(all.g1.overVenue)} points a season (give or take ${all.g1.seV.toFixed(2)}), a Good scout's ${f2(all.g2.overVenue)} and an Excellent scout's ${f2(all.g3.overVenue)}`);
say(all.g3.overVenue <= 1.5, 'S3', `it is not decisive: the best report is worth ${f2(all.g3.overVenue)} points a season over what a manager can do with no scout (limit 1.5, about one point of skill on every player), where a season's luck is about 7 either way`);
say(Math.max(step('g1', 'g0'), step('g2', 'g1'), step('g3', 'g2')) <= 1.0, 'S4', `no one step up is disproportionate: the largest is ${f2(Math.max(step('g1', 'g0'), step('g2', 'g1'), step('g3', 'g2')))} points a season (limit 1.0)`);
say(Object.values(tiers).every(t => t.g3.overVenue <= 2.0), 'S5', `nor for any kind of club: top ${f2(tiers.top.g3.overVenue)}, middle ${f2(tiers.middle.g3.overVenue)}, bottom ${f2(tiers.bottom.g3.overVenue)} over what each can do with no scout (limit 2.0 each)`);

// ---- 8. the managers who read the Pre-match screen's figures (--figures; Stage Q, Q-b5c) ----
if (FIG){ console.log('\n8. Managers who read the figures on the Pre-match screen as well as the report (Stage Q, Q-b5c)');
  const by = {}; for (const f of fixtures){ const b = by[f.cs] || (by[f.cs] = { n: 0, d: { 1: 0, 2: 0, 3: 0 } }); b.n++; for (const g of [1, 2, 3]) b.d[g] += f.got['n' + g] - f.got['g' + g]; }
  const rows = Object.values(by).filter(b => b.n >= 20), mean = a => a.reduce((x, y) => x + y, 0)/a.length, se = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m)*(y - m), 0)/(a.length - 1)/a.length); };
  const add = {}; for (const g of [1, 2, 3]){ const v = rows.map(b => 30*b.d[g]/b.n); add[g] = [mean(v), se(v)]; }
  console.log('   ' + 'the manager'.padEnd(46) + 'by the words alone'.padStart(20) + 'with the figures'.padStart(18) + '   what the figures add');
  console.log('   ' + 'a Useless scout (no figure of theirs is shown)'.padEnd(46) + f2(all.g0.overVenue).padStart(20) + f2(all.g0.overVenue).padStart(18) + '   nothing');
  for (const g of [1, 2, 3]) console.log('   ' + ['', 'an Average scout (their Overall)', 'a Good scout (Overall and three lines)', 'an Excellent scout (the same figures)'][g].padEnd(46) + f2(all['g' + g].overVenue).padStart(20) + f2(all['n' + g].overVenue).padStart(18) + `   ${f2(add[g][0])} (give or take ${add[g][1].toFixed(2)})`);
  console.log(`   (points over a 30-match league season, over what a manager can do with no scout; the ceiling, with everything about the match known, is ${f2(all.oracle.overVenue)})`);
  { const ch = g => { let c = 0; for (const f of fixtures) if (f.plan['n' + g] !== f.plan['g' + g]) c++; return (100*c/fixtures.length).toFixed(0) + '%'; }, th = v => v === Infinity? 'never (he goes by the words)' : 'after ' + v + ' matches';
    console.log(`   a different plan is chosen because of the figures in ${ch(1)} of matches by an Average scout's manager, ${ch(2)} by a Good scout's and ${ch(3)} by an Excellent scout's`);
    console.log(`   when he trusts a margin over the words, settled from the games he is taught on (the two halves): Average ${learned.minf.map(m => th(m.n1)).join(' and ')}; Good ${learned.minf.map(m => th(m.n2)).join(' and ')}; Excellent ${learned.minf.map(m => th(m.n3)).join(' and ')}`); }
  const stepN = [all.n1.gain - all.g0.gain, all.n2.gain - all.n1.gain, all.n3.gain - all.n2.gain];
  console.log('   The same limits, for the managers who read the figures:');
  say(all.n3.gain <= all.oracle.gain + 1e-9 && all.g0.gain <= all.n1.gain + 0.05 && all.n1.gain <= all.n2.gain + 0.05 && all.n2.gain <= all.n3.gain + 0.05, 'S1 with the figures', `a better scout is never worth less than a worse one: ${f2(all.g0.overVenue)}, ${[1, 2, 3].map(g => f2(all['n' + g].overVenue)).join(', ')} over what a manager can do with no scout`);
  say(all.n1.overVenue >= 0.25 && all.n3.overVenue >= 0.25, 'S2 with the figures', `there is an advantage in using the scouting system: Average ${f2(all.n1.overVenue)} (give or take ${all.n1.seV.toFixed(2)}), Good ${f2(all.n2.overVenue)}, Excellent ${f2(all.n3.overVenue)}`);
  say(all.n3.overVenue <= 1.5 && all.oracle.overVenue <= 1.5, 'S3 with the figures', `it is not decisive: the best report with its figures is worth ${f2(all.n3.overVenue)} points a season over what a manager can do with no scout (limit 1.5); and no reading of any figures can be worth more than the ceiling, ${f2(all.oracle.overVenue)}, which is inside the limit too`);
  say(Math.max(...stepN) <= 1.0 && all.oracle.gain - all.g0.gain <= 1.0, 'S4 with the figures', `no one step up is disproportionate: the largest is ${f2(Math.max(...stepN))} points a season (limit 1.0); and from a Useless scout to the ceiling is ${f2(all.oracle.gain - all.g0.gain)}, so no step could be`);
  say(Object.values(tiers).every(t => t.n3.overVenue <= 2.0 && t.oracle.overVenue <= 2.0), 'S5 with the figures', `nor for any kind of club: top ${f2(tiers.top.n3.overVenue)}, middle ${f2(tiers.middle.n3.overVenue)}, bottom ${f2(tiers.bottom.n3.overVenue)} (limit 2.0 each); the ceilings are ${f2(tiers.top.oracle.overVenue)}, ${f2(tiers.middle.oracle.overVenue)}, ${f2(tiers.bottom.oracle.overVenue)}`); }

// ---- 7. whole seasons really played, following each grade's reports (legs and all) ----
if (PLAY){ console.log(`\n7. Whole seasons really played, the manager following each grade's reports week by week (${PLAY} seasons a policy from the same starts, at clubs of every division and standing; legs and all)`);
  const pols = ['balanced', 'fixed', 'self', 'selfvenue', 'g0', 'g1', 'g2', 'g3'].concat(FIG? ['n1', 'n2', 'n3'] : []); const res = {}, worth = {};
  for (const pol of pols){ const per = [], wv = [];
    for (let s = 0; s < PLAY; s++){ const seed = 7000 + s, club = pickClub(seed, s); const st = E.newGame({ seed, userClub: club }); let pts = 0, xp = 0, n = 0; const pos0 = E.expectedPos(st, st.clubs[club]), tier = pos0 <= 5? 'top' : pos0 <= 11? 'middle' : 'bottom';
      for (let w = 0; w < E.CFG.WEEKS; w++){ const c = setUp(st); const fx = E.nextFixture(st); let plan = PLANS[ZI]; const league = fx.type === 'league' && fx.opp && !E.isHuman(st, fx.opp.id);
        if (pol !== 'balanced' && fx.opp && !E.isHuman(st, fx.opp.id)){ const f = { keys: keys(st, fx.opp, fx.home, tier) }; plan = PLANS[choose(learned.whole, f, pol, learned.minfWhole[pol])]; }
        if (E.PLAN_KEYS.some(k => plan[k])) c.tactics = { m: plan.m, p: plan.p, r: plan.r, s: plan.s }; else delete c.tactics;
        if (league){ const O = fx.opp, xiU = E.buildXI(st, c, st.userSel, c.formation), xiO = E.autoSelect(st, O); const ch = chances(fx.home? E.matchModel(st, c, O, xiU, xiO, { tH: plan }) : E.matchModel(st, O, c, xiO, xiU, { tA: plan })); xp += fx.home? ch.home : ch.away; n++; }
        for (const m of E.advanceWeek(st)){ unsack(st); if (m.cup !== undefined || m.euro || (m.home.id !== club && m.away.id !== club)) continue; const mine = m.home.id === club? m.gH : m.gA, theirs = m.home.id === club? m.gA : m.gH; pts += mine > theirs? 3 : mine === theirs? 1 : 0; }
        if (st.userClub !== club) break; }
      per.push(pts); wv.push(n? 30*xp/n : 0); }
    res[pol] = per; worth[pol] = wv; }
  const mean = a => a.reduce((x, y) => x + y, 0)/a.length; const diff = (a, b) => { const d = a.map((v, i) => v - b[i]), md = mean(d); return [md, Math.sqrt(d.reduce((x, y) => x + (y - md)*(y - md), 0)/(d.length - 1)/d.length)]; };
  console.log('   ' + 'the manager'.padEnd(62) + 'by what his play was worth, and over no scout'.padEnd(56) + 'by the points he took, and over no scout');
  for (const pol of pols){ const [dw, sw] = diff(worth[pol], worth.selfvenue), [dp, sp] = diff(res[pol], res.selfvenue); console.log(`   ${LABEL[pol].padEnd(62)}${(mean(worth[pol]).toFixed(2) + (pol === 'selfvenue'? '' : `   ${f2(dw)} (give or take ${sw.toFixed(2)})`)).padEnd(56)}${mean(res[pol]).toFixed(2)}` + (pol === 'selfvenue'? '' : `   ${f2(dp)} (give or take ${sp.toFixed(2)})`)); }
  const [d3] = diff(worth.g3, worth.selfvenue), [d2] = diff(worth.g2, worth.selfvenue), [d1] = diff(worth.g1, worth.selfvenue), [d0] = diff(worth.g0, worth.selfvenue);
  say(d3 > 0 && d1 > d0 - 0.1, 'S6', `played through, legs and all, following the reports is still worth having: Useless ${f2(d0)}, Average ${f2(d1)}, Good ${f2(d2)}, Excellent ${f2(d3)} over what he can do with no scout, by what the play was worth`);
  if (FIG){ const [n3] = diff(worth.n3, worth.selfvenue), [n2] = diff(worth.n2, worth.selfvenue), [n1] = diff(worth.n1, worth.selfvenue), [p3, s3] = diff(res.n3, res.g3), [w3, sw3] = diff(worth.n3, worth.g3);
    say(n3 > 0 && n1 > d0 - 0.1, 'S6 with the figures', `played through, legs and all, by managers who read the figures: Useless ${f2(d0)} (no figure of theirs), Average ${f2(n1)}, Good ${f2(n2)}, Excellent ${f2(n3)} over what he can do with no scout, by what the play was worth`);
    console.log(`        reading the figures as well as the words, an Excellent scout's manager took ${f2(p3)} points a season (give or take ${s3.toFixed(2)}), and his play was worth ${f2(w3)} (give or take ${sw3.toFixed(2)})`); } }

console.log(bad? `\n${bad} line(s) to look at` : '\nevery line inside its limit'); process.exit(0);
