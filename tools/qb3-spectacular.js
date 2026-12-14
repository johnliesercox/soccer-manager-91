#!/usr/bin/env node
'use strict';
// Stage Q, Q-b3 (V08): spectacular moments, measured before anything is tuned. John, 11 December 2026: "Please measure the
// experience of managing individual clubs over complete seasons, including league and cup matches. Alongside the averages, I'd
// like to see: the variation between clubs and seasons. The number of seasons where particular techniques never appear.
// Attempts, goals, saves, misses and blocks. How many attempts actually appear in the highlights. The opportunities that
// qualified for spectacular techniques but were presented as ordinary shots or headers. The effect of the existing per-match
// caps. Please distinguish between the frequency of spectacular attempts and spectacular goals."
//
// It changes nothing. It plays one whole season of a world (every league, cup and European match), builds each match as the
// viewer does (the timeline and the programme, no pictures) and counts, for every club, what its manager would have had in
// the matches of his own club: by either side, since he watches both.
//
//   A finish              how a recorded attempt is struck (timeline.js, finishes()): a diving header, an overhead kick, a
//                         bicycle kick, a chip, an ordinary volley. The attempt, its taker, its time and its outcome are the
//                         record's; only the way it is struck is the viewer's.
//   An opportunity        an attempt whose circumstances allow the finish (the same conditions finishes() asks, repeated here
//                         and checked against it: every finish drawn must be one this tool calls an opportunity), whether or
//                         not it was drawn so. One not drawn so was turned down by the share (the dice) or by the match's limit.
//                         (The check is not quite exact: the goalkeeper's pass, which comes after, re-draws the line of a shot
//                         he tips round a post, and this tool reads the line as it ends up. Two finishes of 2,149 in five worlds.)
//   Shown                 the attempt is inside a highlight of the programme the match screen would play (Q-b2, as built).
//   A spectacular save    the goalkeeper's (timeline.js, the C2d pass): a tip over, a save at full stretch, a second save
//                         after a parry. They share the match's limit of two with the diving header and the overhead kick.
//
//   node tools/qb3-spectacular.js [--seed 4242] [--subs on|off] [--no-qb3] [--json out.json]
//        [--dive 0.17] [--bike 0.2] [--bikegoal 0.35] [--chip 0.22] [--max 2] [--bikes 1]
// --no-qb3 measures the game as it was before Q-b3 (the Q-b2 build). The last six replace the shares and the limits for this
// run only (in memory), to show what other values would give; they replace whichever set is in force (Q-b3's, or the older).
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const ROOT = path.join(__dirname, '..'); const SEED = +opt('seed', 4242), SUBS = opt('subs', 'off') === 'on', JSONOUT = opt('json', '');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, STYLE = MD.STYLE; const PX = 105, PY = 68;
if (args.includes('--no-qb3')) STYLE.qb3 = false; const QB3ON = !!(MD.stageQb3On && MD.stageQb3On());
// the values in force: Q-b3's own set where it is on (timeline.js, STYLE.QB3), the older ones where it is not
const SET = QB3ON? STYLE.QB3 : STYLE;
const over = {}; for (const [k, key, on] of [['dive', 'DIVE_HEAD', SET], ['bike', 'BIKE', SET], ['bikegoal', 'BIKE_GOAL', SET], ['chip', 'CHIP', STYLE], ['max', 'SPECTACULAR_MAX', STYLE], ['bikes', 'BIKES_MAX', SET]]) if (opt(k) !== undefined){ if (key === 'BIKES_MAX' && !QB3ON){ console.error('--bikes needs Q-b3 on: before it the limit of one overhead kick a match was written into the code'); process.exit(2); } on[key] = +opt(k); over[key] = +opt(k); }
const BIKES_MAX = QB3ON? STYLE.QB3.BIKES_MAX : 1;
const SHOT = /^SHOT_(SAVED|WIDE|BLOCKED|POST)$|^GOAL$/;
const outcome = e => e.type === EV.GOAL? 'goal' : e.type === EV.SHOT_SAVED? 'saved' : e.type === EV.SHOT_BLOCKED? 'blocked' : e.type === EV.SHOT_POST? 'woodwork' : 'missed';
const KINDS = ['diving', 'overhead', 'bicycle', 'chip', 'volley'];   // 'volley' is the ordinary volley; every volley is volley + overhead + bicycle
const blank = () => ({ att: 0, goal: 0, saved: 0, missed: 0, woodwork: 0, blocked: 0, shown: 0, shownGoal: 0 });
const tallyOf = () => { const t = { matches: 0, league: 0, opp: {}, saves: { tipover: 0, full: 0, scramble: 0, shown: 0, all: 0 }, capped: 0, capMatches: 0, per: [0, 0, 0, 0], perAll: [0, 0, 0, 0, 0] }; for (const k of KINDS) t[k] = blank(); for (const k of ['diving', 'bike', 'chip']) t.opp[k] = { all: 0, drawn: 0, dice: 0, cap: 0, capOne: 0, shownOrdinary: 0 }; return t; };
const clubs = {}, all = tallyOf(); let bad = 0, checked = 0, errors = 0;
const ang = (u, v) => { const lu = Math.hypot(u.x, u.y), lv = Math.hypot(v.x, v.y); if (lu < 0.5 || lv < 0.5) return null; return Math.acos(Math.max(-1, Math.min(1, (u.x*v.x + u.y*v.y)/(lu*lv))))*180/Math.PI; };
const mm = (a, b) => ({ x: (b.x - a.x)*PX, y: (b.y - a.y)*PY });

function measure(p, map){
  const ev = p.events, wins = map.segs.filter(g => !g.ff && !g.so), shown = e => wins.some(g => e.matchSecond >= g.a && e.matchSecond <= g.b);
  const M = tallyOf(); M.matches = 1; M.league = /-league$/.test(p.matchId)? 1 : 0; const qb2 = !!(MD.stageQb2On && MD.stageQb2On());
  let spectacular = 0, bikes = 0;
  for (let i = 0; i < ev.length; i++){ const S = ev[i];
    if (!SHOT.test(S.type) || !S.from || !S.to || S.fk || S.setPiece || S.pen) continue;
    const tech = S.technique; if (tech !== 'header' && tech !== 'volley' && tech !== 'kick' && tech !== 'first-time') continue;
    const launch = S.matchSecond - (S.duration || 0);
    let D = null; for (let j = i - 1; j >= 0; j--){ const e = ev[j]; if (e.matchSecond < launch - 1.5) break; if (e.to && e.matchSecond <= launch + 0.05 && Math.hypot((e.to.x - S.from.x)*PX, (e.to.y - S.from.y)*PY) < 1.5){ D = e; break; } }
    const gx = MD.attackDir(p, S.teamId, launch) === 1? 1 : 0, goal = { x: gx, y: 0.5 }, dist = Math.hypot((goal.x - S.from.x)*PX, (goal.y - S.from.y)*PY);
    const turn = D && D.from? ang(mm(D.from, S.from), mm(S.from, S.to)) : null;
    const aerial = D && (D.type === EV.CROSS || D.type === EV.PASS || D.type === EV.CLEARANCE || D.type === EV.DEFLECTION);
    const room = spectacular < STYLE.SPECTACULAR_MAX, fin = S.finish, out = outcome(S), isShown = shown(S);
    const count = k => { const t = M[k]; t.att++; t[out]++; if (isShown){ t.shown++; if (out === 'goal') t.shownGoal++; } };
    const opp = (k, can, drawn, capOne) => { if (!can && !drawn) return; const o = M.opp[k]; o.all++; if (drawn){ o.drawn++; if (!can) bad++; checked++; return; } if (capOne && room) o.capOne++; else if (!room) o.cap++; else o.dice++; if (isShown) o.shownOrdinary++; };
    if (tech === 'header'){
      const can = aerial && (D.type === EV.CROSS || D.type === EV.PASS) && dist <= 13 && !(qb2 && (D.setPiece === 'fkd' || D.flick || D.psg === 'corner-far'));
      opp('diving', can, fin === 'diving'); if (fin === 'diving'){ count('diving'); spectacular++; }
      continue; }
    if (tech === 'volley'){
      const can = aerial && dist <= 16 && turn !== null && turn >= 70; const isBike = fin === 'bicycle' || fin === 'overhead';
      opp('bike', can, isBike, bikes >= BIKES_MAX); if (isBike){ count(fin); spectacular++; bikes++; } else count('volley');
      continue; }
    const through = !!(D && D.type === EV.PASS && dist >= 11 && dist <= 20 && Math.abs(S.from.y - 0.5)*PY < 12 && (S.type === EV.GOAL || (S.type === EV.SHOT_WIDE && (S.miss === 'over' || S.miss === 'wide')) || (S.type === EV.SHOT_POST && S.woodwork === 'bar'))
      && (!qb2 || Math.min(6, dist - 5)*Math.abs(goal.x - S.from.x)*PX/dist >= 4.6));
    // (a chip is not counted against the match's limit, so nothing but the share turns one down)
    if (through || fin === 'chip'){ const o = M.opp.chip; o.all++; if (fin === 'chip'){ o.drawn++; if (!through) bad++; checked++; count('chip'); } else { o.dice++; if (isShown) o.shownOrdinary++; } }
  }
  // the goalkeeper's spectacular saves: counted, and whether shown; they come after the finishes in the match's limit
  for (const S of ev){ if (S.type !== EV.SHOT_SAVED && S.type !== EV.SHOT_POST) continue; const k = S.scramble? 'scramble' : S.gk === 'tipover'? 'tipover' : S.full? 'full' : null; if (!k || !S.spectacular) continue; M.saves[k]++; M.saves.all++; if (shown(S)) M.saves.shown++; }
  const total = (ev.spectacular || 0); if (total >= STYLE.SPECTACULAR_MAX) M.capMatches = 1;
  // how many a match has: the three finishes under the limit (a diving header, an overhead or bicycle kick); and with the keeper's saves
  const fins = M.diving.att + M.overhead.att + M.bicycle.att; M.per[Math.min(3, fins)] = 1; M.perAll[Math.min(4, fins + M.saves.all)] = 1;
  M.most = fins + M.saves.all; M.mostBikes = M.overhead.att + M.bicycle.att;
  return M;
}
function add(T, M){ T.matches += M.matches; T.league += M.league; T.capMatches += M.capMatches; for (const k of KINDS) for (const f in M[k]) T[k][f] += M[k][f]; for (const k in M.opp) for (const f in M.opp[k]) T.opp[k][f] += M.opp[k][f]; for (const f in M.saves) T.saves[f] += M.saves[f]; for (let i = 0; i < M.per.length; i++) T.per[i] += M.per[i]; for (let i = 0; i < M.perAll.length; i++) T.perAll[i] += M.perAll[i]; T.most = Math.max(T.most || 0, M.most || 0); T.mostBikes = Math.max(T.mostBikes || 0, M.mostBikes || 0); }

E.CFG.SUBS.on = SUBS; const st = E.newGame({ seed: SEED, userClub: 3 }); const season0 = st.season; let weeks = 0; const comps = {};
while (st.season === season0 && weeks < 80){ const res = E.advanceWeek(st); weeks++; if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (const m of res){ let p, map; try { p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); map = MD.createPlayback(p, { replays: true }).timeMap(); } catch (e){ errors++; continue; }
    const M = measure(p, map); add(all, M); const kind = (/-(league|cup-[a-z]+|euro[a-z-]*|[a-z]+)$/.exec(p.matchId) || [])[1] || 'other'; comps[kind] = (comps[kind] || 0) + 1;
    for (const side of [m.home, m.away]){ if (!side || side.id === undefined) continue; const c = clubs[side.id] || (clubs[side.id] = Object.assign(tallyOf(), { id: side.id, name: side.name, div: side.div })); add(c, M); } } }

// ---- the report
const list = Object.values(clubs).filter(c => c.league >= 30); const n = list.length;
const stat = f => { const v = list.map(f).sort((a, b) => a - b); const mean = v.reduce((a, b) => a + b, 0)/Math.max(1, v.length); return { mean, median: v[Math.floor(v.length/2)] || 0, min: v[0] || 0, max: v[v.length - 1] || 0, p10: v[Math.floor(v.length*0.1)] || 0, p90: v[Math.floor(v.length*0.9)] || 0, zero: v.filter(x => x === 0).length, le1: v.filter(x => x <= 1).length }; };
const f1 = x => x.toFixed(1), f2 = x => x.toFixed(2), pc = (a, b) => b? Math.round(100*a/b) + '%' : 'n/a';
const row = (label, f) => { const s = stat(f); return `  ${label.padEnd(44)} mean ${f1(s.mean).padStart(5)}   median ${String(s.median).padStart(3)}   lowest ${String(s.min).padStart(3)}   a tenth of seasons have ${String(s.p10).padStart(3)} or fewer, a tenth ${String(s.p90).padStart(3)} or more   highest ${String(s.max).padStart(3)}   seasons with none ${String(s.zero).padStart(3)} of ${n} (${pc(s.zero, n)}); one or none ${pc(s.le1, n)}`; };
const NAME = { diving: 'Diving headers', overhead: 'Overhead kicks', bicycle: 'Bicycle kicks', chip: 'Chips over the keeper', volley: 'Ordinary volleys' };
console.log(`Q-b3, spectacular moments: world ${SEED}, substitution rules ${SUBS? 'on' : 'off'}, Q-b3 ${QB3ON? 'on' : 'off (the game as at Q-b2)'}; one whole season, ${weeks} weeks, ${all.matches} matches (${Object.keys(comps).sort().map(k => k + ' ' + comps[k]).join(', ')})${errors? '; ' + errors + ' matches could not be built' : ''}`);
if (Object.keys(over).length) console.log(`   WITH OTHER VALUES FOR THIS RUN ONLY: ${JSON.stringify(over)}`);
console.log(`   the shares and limits in force: a diving header ${SET.DIVE_HEAD}, an overhead or bicycle kick ${SET.BIKE} (times ${SET.BIKE_GOAL} when the record makes it a goal), a chip ${STYLE.CHIP}; at most ${STYLE.SPECTACULAR_MAX} spectacular moments a match, ${BIKES_MAX} of them an overhead or bicycle kick`);
console.log(`   check of this tool against the game: ${checked} finishes drawn, ${bad} of them not an opportunity by this tool's reading (must be 0)`);
console.log(`\n== One club's season: ${n} clubs, each with every match of its own (${f1(stat(c => c.matches).mean)} matches a season on average, ${stat(c => c.matches).min} to ${stat(c => c.matches).max}); by either side`);
console.log(' Attempts in the matches (whether shown or not):');
for (const k of KINDS) console.log(row(NAME[k], c => c[k].att));
console.log(row('Overhead and bicycle kicks together', c => c.overhead.att + c.bicycle.att));
console.log(row('All four spectacular finishes together', c => c.diving.att + c.overhead.att + c.bicycle.att + c.chip.att));
console.log(' Attempts SHOWN in the highlights the manager watches:');
for (const k of KINDS) console.log(row(NAME[k], c => c[k].shown));
console.log(row('Overhead and bicycle kicks together', c => c.overhead.shown + c.bicycle.shown));
console.log(row('All four spectacular finishes together', c => c.diving.shown + c.overhead.shown + c.bicycle.shown + c.chip.shown));
console.log(' GOALS (every goal is shown):');
for (const k of KINDS) console.log(row(NAME[k], c => c[k].goal));
console.log(row('Overhead and bicycle kicks together', c => c.overhead.goal + c.bicycle.goal));
console.log(row('All four spectacular finishes together', c => c.diving.goal + c.overhead.goal + c.bicycle.goal + c.chip.goal));
console.log(' The goalkeeper\'s spectacular saves:');
console.log(row('Made', c => c.saves.all)); console.log(row('Shown', c => c.saves.shown));
console.log(`\n== Every match of the season (${all.matches}): what became of each kind`);
for (const k of KINDS){ const t = all[k]; console.log(`  ${NAME[k].padEnd(24)} ${String(t.att).padStart(5)} attempts (one in ${t.att? f1(all.matches/t.att) : 'n/a'} matches): goals ${t.goal} (${pc(t.goal, t.att)}), saved ${t.saved}, missed ${t.missed}, woodwork ${t.woodwork}, blocked ${t.blocked}; shown ${t.shown} (${pc(t.shown, t.att)}); of those not goals, shown ${t.shown - t.shownGoal} of ${t.att - t.goal} (${pc(t.shown - t.shownGoal, t.att - t.goal)})`); }
console.log(`  The goalkeeper's spectacular saves: ${all.saves.all} (a tip over ${all.saves.tipover}, at full stretch ${all.saves.full}, a second save ${all.saves.scramble}); shown ${all.saves.shown} (${pc(all.saves.shown, all.saves.all)})`);
console.log(`\n== Opportunities: attempts whose circumstances allow the finish`);
const OPN = { diving: 'A diving header (a header within 13 m from a low cross or pass)', bike: 'An overhead or bicycle kick (a volley within 16 m, the ball coming across him)', chip: 'A chip (through on goal, 11 to 20 m, the keeper off his line)' };
for (const k of ['diving', 'bike', 'chip']){ const o = all.opp[k]; console.log(`  ${OPN[k]}: ${o.all} opportunities (one in ${o.all? f1(all.matches/o.all) : 'n/a'} matches, ${f1(o.all/Math.max(1, all.matches)*stat(c => c.matches).mean)} in a club's season); drawn so ${o.drawn} (${pc(o.drawn, o.all)}); drawn as an ordinary ${k === 'diving'? 'header' : k === 'bike'? 'volley' : 'shot'} ${o.all - o.drawn}: turned down by the share ${o.dice}, by the match's limit of ${STYLE.SPECTACULAR_MAX} ${o.cap}${k === 'bike'? ', by the limit of ' + BIKES_MAX + ' overhead kick' + (BIKES_MAX > 1? 's' : '') + ' a match ' + o.capOne : ''}; of those drawn ordinary, shown in the highlights ${o.shownOrdinary}`); }
console.log(`  Matches that reach the limit of ${STYLE.SPECTACULAR_MAX} spectacular moments: ${all.capMatches} of ${all.matches} (${pc(all.capMatches, all.matches)})`);
console.log(`\n== How many a match has`);
console.log(`  A diving header, an overhead or a bicycle kick: none in ${pc(all.per[0], all.matches)} of matches, one in ${pc(all.per[1], all.matches)}, two in ${pc(all.per[2], all.matches)}, three or more in ${pc(all.per[3], all.matches)}`);
console.log(`  Those and the goalkeeper's spectacular saves together: none in ${pc(all.perAll[0], all.matches)}, one in ${pc(all.perAll[1], all.matches)}, two in ${pc(all.perAll[2], all.matches)}, three in ${pc(all.perAll[3], all.matches)}, four or more in ${pc(all.perAll[4], all.matches)}`);
console.log(`  The most in any one match: ${all.most} spectacular moments (finishes and saves); ${all.mostBikes} overhead or bicycle kicks`);
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify({ meta: { seed: SEED, subs: SUBS, weeks, matches: all.matches, comps, over, qb3: QB3ON, most: all.most, mostBikes: all.mostBikes, shares: { DIVE_HEAD: SET.DIVE_HEAD, BIKE: SET.BIKE, BIKE_GOAL: SET.BIKE_GOAL, CHIP: STYLE.CHIP, SPECTACULAR_MAX: STYLE.SPECTACULAR_MAX, BIKES_MAX }, checked, bad, errors }, all, clubs: list.map(c => { const o = { id: c.id, name: c.name, div: c.div, matches: c.matches, league: c.league, saves: c.saves, opp: c.opp }; for (const k of KINDS) o[k] = c[k]; return o; }) }));
