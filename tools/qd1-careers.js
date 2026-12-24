'use strict';
// Stage Q, Q-d1: the release game over long careers (MATCHDAY-STAGE-Q-D-PLAN.md, sections 5.1 to 5.4 and 5.9, approved by John on
// 22 December 2026, 17:04, with his sections 7 and 9). NOT PART OF THE GAME.
//
// It plays the game exactly as the customer build has it (every approved rule on, Q38 included, the substitution rules off) through
// the engine's own functions, week by week, with every human manager making decisions: the team each week, sponsor and season
// tickets, ticket prices, training and focus, staff (a youth coach hired and dismissed in a week among them), contracts, buying,
// bidding, selling and releasing, free agents, the youth team and the academy, ground safety and new stands, loans, job offers taken
// or refused, and after a sacking the job the game offers. Each decision comes from a random number of the tool's own, seeded from
// the career, so a career can be played again exactly and none of them draws on the game's random numbers.
//
// What it checks, and counts (a failed check is printed with the career, season and week, and the tool exits 1):
//   every week   no error; the game can go on; every player belongs to the club that lists him and to one list only; the youth
//                teams within ten; squads within 20; a human club's balance moves by exactly the movements its record gained that
//                week (the statement reconciles, to the pound); every balance a whole, finite number of pounds
//   each season  the league tables add up (played 30, won + drawn + lost, points 3 a win and 1 a draw, goals for and against,
//                wins and losses) and are in order; two up and two down between each pair of divisions and 16 clubs in each;
//                both cups and every European competition have a winner; the honours and every league club's history record the
//                season once, with its division, place and points; season numbers one apart; everyone still playing one year older;
//                no player left at a club out of contract; one youth intake at most a season; retired players gone; each manager's
//                career counts the season; the records and the Hall of Fame figures can be read
//   reloading    at the end of every season the game is saved as the page saves it, loaded as the page loads it, and the next
//                two weeks played from both with the same decisions: the two games must be the same in every field
//   storage      the saved game's size each season, as text and as the page stores it (gzip, then base64)
//
// Sets (each career's figures and every finding go to out-dir/<set>.json and .txt):
//   main     the five kinds of start, one manager and the most each allows (eight for Classic and Skint, four for the others),
//            three seeds, with and without the two starting youth players: 60 careers of 10 seasons
//   long     one single-player and one eight-manager career of 25 seasons
//   long-no-youth  the same two without the starting youth players
//   stress   one single-player career of 50 seasons
//   extreme  boundary states put into a game in season 2 and played on for 3 seasons (see EXTREME below)
//   smoke    two short careers, to try the tool
//   preview  two kinds of start, one and four managers, two seeds, 5 seasons (Q-d4: with QD1_SUBS=1, the rules-on preview)
//
//   node tools/qd1-careers.js <set> <out-dir> [--only n]
const path = require('path'), fs = require('fs'), zlib = require('zlib');
const E = require(path.join(__dirname, '..', 'engine.js'));
const [SET = 'smoke', OUT = 'qd1-careers-out'] = process.argv.slice(2);
const ONLY = process.argv.includes('--only') ? +process.argv[process.argv.indexOf('--only') + 1] : null;
fs.mkdirSync(OUT, { recursive: true });
for (const k of Object.keys(E.CFG.QB5E)) E.CFG.QB5E[k] = true;
// QD1_TRACE=1: for finding the cause of a failed list check. Every engine call is logged to a ring of the last 30, and after each
// one the player lists are checked; the first call that breaks them is printed with the calls before it, and the run stops.
if (process.env.QD1_TRACE){ const ring = []; const listsOk = st => { const own = new Map(); for (const c of st.clubs) for (const id of c.players.concat(c.reserves || [])){ const p = st.players[id]; if (!p || p.club !== c.id || own.has(id)) return `${p ? p.name : id} at ${c.name} (club ${p ? p.club : '?'}, already ${own.get(id)})`; own.set(id, c.id); } return null; };
  for (const k of Object.keys(E)){ const f = E[k]; if (typeof f !== 'function' || ['restore', 'seedRng', 'autoSelect', 'squadOf', 'reservesOf', 'freeAgentsList', 'contractAsk', 'safetyCost', 'overdraftLimit', 'loanMax', 'ticketOf', 'valueFor', 'isHuman', 'activeManagers', 'careerOf', 'careerSummary', 'clubRecords', 'topClubScorers', 'topScorers', 'saveVersion', 'saveCurrent'].includes(k)) continue;
    E[k] = function(){ const st = arguments[0]; const r = f.apply(this, arguments); if (st && st.clubs && st.players){ ring.push(`${k}(${[].slice.call(arguments, 1).map(x => JSON.stringify(x)).join(', ')}) cur=${st.cur} club=${st.userClub} s${st.season}w${st.week} -> ${JSON.stringify(r === undefined ? null : r).slice(0, 80)}`); if (ring.length > 30) ring.shift();
      const bad = listsOk(st); if (bad){ console.log('LISTS BROKEN after ' + k + ': ' + bad + '\n  ' + ring.join('\n  ')); process.exit(3); } } return r; }; } }
// QD1_SUBS=1 (Q-d4, plan 5.10): the same careers and the same checks with the substitution rules on, as the rules-on preview has them. Without it
// the tool is what it was, and still refuses to run with the rules on.
const SUBS = process.env.QD1_SUBS === '1'; if (SUBS) E.CFG.SUBS.on = true; const advance = st => SUBS ? E.subsAdvanceWeek(st) : E.advanceWeek(st);
if (!SUBS && E.CFG.SUBS && E.CFG.SUBS.on) throw new Error('the substitution rules are on: this is not the customer build');

const NAMES = ['Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Fay', 'Gus', 'Hal'];
const MAXM = { classic: 8, skint: 8, relegation: 4, giant: 4, big: 4 };
const MODES = ['classic', 'skint', 'relegation', 'giant', 'big'];
const rngOf = seed => { let a = seed >>> 0; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.get = () => a; r.set = v => { a = v >>> 0; }; return r; };

// ---------------------------------------------------------------- the managers' decisions
function decide(s, R, i, w, C){
  const u = s.clubs[s.userClub]; const pick = a => a[Math.floor(R() * a.length)];
  if (s.gameOver){ C.sacked++; if (s.sackOffer !== null && s.sackOffer !== undefined){ let to = s.sackOffer; if (E.takeSackOffer(s)){ C.refused = (C.refused || 0) + 1; to = s.sackOffer; E.takeSackOffer(s); } C.sackOffersTaken++; if (C.lastMove) C.lastMove[s.managerName] = `took the job offered after a sacking, at ${s.clubs[to].name}, season ${s.season} week ${s.week}`; } else { C.finding(`manager ${i}: game over with no job offered (${s.gameOver})`); s.gameOver = null; } return; }
  const m = s.managers[s.cur]; m.pendingReview = false;
  if (s.jobOffer !== null && s.jobOffer !== undefined){ if (R() < 0.4){ const to = s.jobOffer; if (E.acceptJob(s)) C.refused = (C.refused || 0) + 1; else C.jobsTaken++; if (C.lastMove) C.lastMove[s.managerName] = `accepted a job offer from ${s.clubs[to].name}, season ${s.season} week ${s.week}`; } else E.declineJob(s); }
  const c = s.clubs[s.userClub];
  if (s.preseason && s.preseason.pending){ if (!s.preseason.sponsorDone) E.chooseSponsor(s, Math.floor(R() * s.preseason.offers.length)); if (!s.preseason.ticketsDone) E.setSeasonTickets(s, pick([8, 10, 12, 14, 16])); }
  if (R() < 0.04) E.setTicketPrice(s, Math.max(1, Math.round(E.ticketOf(c) * (0.85 + 0.3 * R()))));
  if (w % 9 === i % 9) E.setTraining(s, pick(['light', 'normal', 'hard']));
  if (w % 11 === (i + 3) % 11) E.setFocus(s, pick(E.FOCUS_KEYS.concat([null])));
  if (R() < 0.12){ const role = pick(['coach', 'physio', 'scout', 'youth']); E.setStaff(s, role, Math.floor(R() * 4)); if (R() < 0.25){ E.setStaff(s, role, 3); E.setStaff(s, role, Math.floor(R() * 4)); } }
  // contracts: most who are running out are offered about what they ask
  for (const p of E.squadOf(s, c)) if (p.years <= 1 && R() < 0.3){ if (R() < 0.1) E.letGo(s, p.id, true); else E.offerContract(s, p.id, Math.round(E.contractAsk(s, p) * (0.85 + 0.3 * R())), 1 + Math.floor(R() * 4)); }
  // incoming bids
  // (only the offers the Transfers screen shows: an offer for a player no longer at the club is not shown there, ui.html, and so
  // cannot be accepted by a customer; the engine itself does not check, which is noted in the Q-d1 report)
  for (let k = (s.offers || []).length - 1; k >= 0; k--){ if (!s.offers[k]) continue; const p = s.players[s.offers[k].pid]; if (!p || p.club !== c.id) continue; const r = R(); if (r < 0.25) E.acceptOffer(s, k); else if (r < 0.6) E.rejectOffer(s, k); }
  // buying, bidding, selling, releasing, free agents
  const room = 20 - c.players.length, rich = c.balance > 300000;
  if (room > 0 && R() < (rich ? 0.3 : 0.08) && (s.transferList || []).length){ const t = pick(s.transferList); if (t) E.buyFromList(s, t.pid !== undefined ? t.pid : t.id !== undefined ? t.id : t); C.buys++; }
  if (room > 0 && rich && R() < 0.06){ const other = pick(s.clubs.filter(x => x.div >= 1 && x.id !== c.id && x.players.length > 14)); if (other){ const p = s.players[pick(other.players)]; if (p) E.bidForPlayer(s, p.id, Math.round((p.value || E.valueFor(p)) * (0.9 + 0.4 * R()))); } }
  if (R() < 0.05){ const sq = E.squadOf(s, c).sort((a, b) => a.skill - b.skill); if (sq[0]) E.listPlayer(s, sq[0].id, Math.round((sq[0].value || 10000) * (0.8 + 0.6 * R()))); }
  if (c.players.length > 18 && R() < 0.1){ const sq = E.squadOf(s, c).sort((a, b) => a.skill - b.skill); if (sq[0]) E.releasePlayer(s, sq[0].id); }
  if (c.players.length < 17 && R() < 0.2){ const fa = E.freeAgentsList(s)[0]; if (fa) E.signFreeAgent(s, fa.id, E.contractAsk(s, fa), 1 + Math.floor(R() * 3)); }
  // the youth team and the academy
  const rs = E.reservesOf(s, c); const yr = R(), yr2 = R(); if (!C.keepYouth){ if (rs.length && c.players.length < 17 && yr < 0.3) E.promoteReserve(s, rs[0].id);
  if (rs.length > 7 && yr2 < 0.1) E.releaseReserve(s, rs[rs.length - 1].id); }
  if (rich && R() < 0.03) E.upgradeAcademy(s);
  // the ground and the bank
  if (c.safety < 50 && c.balance > E.safetyCost(c, 10)) E.improveSafety(s, 10);
  if (rich && c.balance > 1500000 && !c.build && R() < 0.05) E.startBuild(s, pick([1000, 2500, 5000]));
  if (!s.loan && c.balance < -0.7 * E.overdraftLimit(s, c) && R() < 0.5){ E.takeLoan(s, Math.min(E.loanMax(s, c), 100000)); C.loans++; }
  if (s.loan && c.balance > 600000 && R() < 0.2) E.repayLoan(s);
  s.userSel = E.autoSelect(s, c, c.formation).map(x => x.p.id); s.euroSel = s.userSel.slice();
}

// ---------------------------------------------------------------- the checks
const serialize = st => { E.saveCurrent(st); const copy = Object.assign({}, st, { lastResults: null, lastWeek: null, v: E.saveVersion(), app: 'qd1-careers' }); copy.clubs = st.clubs.map(c => Object.assign({}, c, { xi: null })); return JSON.stringify(copy); };
// every field of the saved game comes back from loading with the same value (John, 23 December 2026: "Complete preservation of the saved
// game state"). The loader may add a field an old save lacks; what it adds, and the value, is counted, never passed over.
function preserved(a, b, at, C, season){
  if (a === null || typeof a !== 'object' || b === null || typeof b !== 'object'){ if (a !== b) C.fail(`season ${season}, loaded: ${at} was ${JSON.stringify(a)}, is ${JSON.stringify(b)}`); return; }
  if (Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length)){ C.fail(`season ${season}, loaded: ${at} is not the same list`); return; }
  for (const k in a) if (!(k in b)) C.fail(`season ${season}, loaded: ${at}.${k} is lost`); else preserved(a[k], b[k], at + '.' + (/^\d+$/.test(k) ? '#' : k), C, season);
  for (const k in b) if (!(k in a)){ const n = `${at}.${k} = ${JSON.stringify(b[k])}`; C.added[n] = (C.added[n] || 0) + 1; }
}
const humanIds = st => new Set(E.activeManagers(st).map(m => m.userClub));
function weekChecks(st, pre, C){
  { const at = new Map(); for (const m of E.activeManagers(st)){ if (at.has(m.userClub)) C.fail(`two managers at one club: ${at.get(m.userClub)} and ${m.managerName} at ${st.clubs[m.userClub].name} (${C.lastMove[m.managerName] || '?'}; ${C.lastMove[at.get(m.userClub)] || '?'})`); at.set(m.userClub, m.managerName); } }
  { E.saveCurrent(st); const by = new Map(), hold = new Map(E.activeManagers(st).map(m => [m.userClub, m])); for (const m of E.activeManagers(st)) for (const id of new Set([m.sackOffer, m.jobOffer])) if (id !== null && id !== undefined){
      if (by.has(id)) C.fail(`one club offered to two managers: ${st.clubs[id].name}, to ${by.get(id)} and ${m.managerName}`); by.set(id, m.managerName);
      if (hold.has(id) && hold.get(id) !== m) C.fail(`a club with a human manager on offer: ${st.clubs[id].name}`); } }
  const owner = new Map();
  for (const c of st.clubs){
    for (const id of c.players){ const p = st.players[id]; if (!p){ C.fail(`${c.name}: listed player ${id} does not exist`); continue; } if (p.club !== c.id) C.fail(`${p.name} is listed by ${c.name} but belongs to ${p.club}`); if (owner.has(id)) C.fail(`${p.name} is in two lists`); owner.set(id, c.id); }
    for (const id of (c.reserves || [])){ const p = st.players[id]; if (!p){ C.fail(`${c.name}: youth player ${id} does not exist`); continue; } if (p.club !== c.id) C.fail(`youth player ${p.name} at ${c.name} belongs to ${p.club}`); if (owner.has(id)) C.fail(`${p.name} is in two lists`); owner.set(id, c.id); }
    if ((c.reserves || []).length > E.CFG.RESERVES_CAP) C.fail(`${c.name}: youth team of ${c.reserves.length}`);
    if (c.players.length > 20) C.fail(`${c.name}: squad of ${c.players.length}`);
    if (!Number.isSafeInteger(c.balance)) C.fail(`${c.name}: balance ${c.balance} is not a whole number of pounds`);
  }
  for (const id in st.players){ const p = st.players[id]; if (p.club >= 0 && owner.get(+id) !== p.club) C.fail(`${p.name} belongs to club ${p.club} but no list holds him there`); }
  // the statement: each human club's balance moves by exactly what its record gained
  for (const [id, b] of pre){ const c = st.clubs[id]; if (!humanIds(st).has(id)){ C.counts.moneySkipped++; continue; }
    const L = c.ledger; const i = b.last ? L.lastIndexOf(b.last) : -1;
    if (b.last && i < 0 && L.length){ C.counts.moneySkipped++; continue; }   // (the record was cleared: the manager arrived this week)
    const gained = L.slice(i + 1).reduce((a, l) => a + l.amount, 0);
    if (c.balance !== b.balance + gained) C.fail(`${c.name}: balance ${b.balance} + record ${gained} = ${b.balance + gained}, but the balance is ${c.balance}`); else C.counts.moneyWeeks++; }
}
function preMoney(st){ const m = new Map(); for (const id of humanIds(st)){ const c = st.clubs[id]; m.set(id, { balance: c.balance, last: c.ledger[c.ledger.length - 1] || null }); } return m; }
function seasonChecks(st, before, C, ended){
  const sm = E.withManager(st, 0, s => s.seasonSummary);
  if (!sm || sm.season !== ended){ C.fail(`no season summary for season ${ended}`); return; }
  for (const d of [1, 2, 3, 4]){
    const tb = sm.tables[d]; if (!tb || tb.length !== 16){ C.fail(`season ${ended}, division ${d}: ${tb ? tb.length : 0} clubs in the table`); continue; }
    let gf = 0, ga = 0, w = 0, l = 0, dr = 0;
    tb.forEach((c, k) => { const t = c.st; gf += t.gf; ga += t.ga; w += t.w; l += t.l; dr += t.d;
      if (t.p !== 30 || t.w + t.d + t.l !== t.p || t.pts !== 3 * t.w + t.d) C.fail(`season ${ended}, division ${d}, ${c.name}: played ${t.p}, ${t.w}-${t.d}-${t.l}, ${t.pts} points`);
      if (k && tb[k - 1].st.pts < t.pts) C.fail(`season ${ended}, division ${d}: ${c.name} above ${tb[k - 1].name} on points`); });
    if (gf !== ga || w !== l || dr % 2) C.fail(`season ${ended}, division ${d}: goals ${gf} for and ${ga} against, ${w} wins and ${l} losses, ${dr} draws`);
    C.counts.tables++;
  }
  // up and down
  for (const d of [1, 2, 3, 4]){
    const tb = sm.tables[d]; tb.forEach((c, k) => { const now = st.clubs[c.id].div, pos = k + 1;
      const want = pos <= 2 && d > 1 ? d - 1 : pos >= 15 && d < 4 ? d + 1 : d; if (now !== want) C.fail(`season ${ended}: ${c.name}, ${pos} in division ${d}, is now in division ${now} (should be ${want})`); });
    if (st.clubs.filter(c => c.div === d).length !== 16) C.fail(`season ${ended + 1}: division ${d} has ${st.clubs.filter(c => c.div === d).length} clubs`);
  }
  const h = st.honours.filter(x => x.season === ended);
  if (h.length !== 1) C.fail(`season ${ended}: ${h.length} entries in the honours`);
  else { const x = h[0]; for (const d of [1, 2, 3, 4]) if (x.champions[d] !== sm.tables[d][0].id) C.fail(`season ${ended}: honours name the wrong champions of division ${d}`);
    for (const k of ['lc', 'fa']) if (x[k] === null || x[k] === undefined || !st.clubs[x[k]]) C.fail(`season ${ended}: no ${k} winner`);
    for (const k of Object.keys(x).filter(k => !['season', 'champions', 'lc', 'fa'].includes(k))) if (x[k] === null || x[k] === undefined) C.fail(`season ${ended}: no winner of ${k}`);
    C.comps.lc++; C.comps.fa++; for (const k of Object.keys(x).filter(k => !['season', 'champions', 'lc', 'fa'].includes(k))) C.comps[k] = (C.comps[k] || 0) + 1; }
  for (const d of [1, 2, 3, 4]) sm.tables[d].forEach((c, k) => { const hs = st.clubs[c.id].history.filter(x => x.season === ended);
    if (hs.length !== 1 || hs[0].div !== d || hs[0].pos !== k + 1 || hs[0].pts !== c.st.pts) C.fail(`season ${ended}: ${c.name}'s history holds ${JSON.stringify(hs)}`); });
  if (st.season !== ended + 1 || st.week !== 1) C.fail(`after season ${ended} the game is at season ${st.season}, week ${st.week}`);
  // ages: a player at a club (first team or youth team) when the season ends is a year older for the next; the record says where
  // each player was before and after, so that a player out of work at the end of the season is reported apart
  let aged = 0; const kinds = {};
  for (const [id, [age, club0, res0, hum0]] of before.ages){ const p = st.players[id]; if (!p) continue; if (p.age === age + 1){ aged++; continue; }
    const k = `${club0 >= 0 ? (res0 ? (hum0 ? 'in a human club\'s youth team' : 'in a computer club\'s youth team') : 'at a club') : club0 === -2 ? 'a free agent' : 'club ' + club0} before, ${p.club >= 0 ? (p.club === club0 ? 'the same club' : 'another club') : p.club === -2 ? 'a free agent' : 'club ' + p.club} after, ${p.age - age >= 0 ? '+' : ''}${p.age - age}`;
    kinds[k] = (kinds[k] || 0) + 1; }
  C.counts.aged += aged; for (const k in kinds){ C.ageKinds[k] = (C.ageKinds[k] || 0) + kinds[k]; if (/^(a free agent|at a club) before, (a free agent|another club) after, \+0$/.test(k)) continue;   // finding F1: a player out of work over the summer is not a year older
    C.fail(`season ${ended}: ${kinds[k]} players not one year older: ${k}`); }
  for (const c of st.clubs) if (c.div >= 1) for (const p of E.squadOf(st, c)) if (!(p.years >= 1)) C.fail(`season ${ended + 1}: ${p.name} at ${c.name} has ${p.years} years left`);
  for (const id in st.players) if (st.players[id].club === -1) C.fail(`season ${ended + 1}: retired player ${st.players[id].name} still in the game`);
  st.managers.forEach((m, i) => { if (m.retired) return; const n = (E.withManager(st, i, s => s.news) || []).filter(x => x.s === ended && /^Youth intake/.test(x.text)).length; C.counts.intakes += n; if (n > 1) C.fail(`season ${ended}: ${n} youth intakes for ${m.managerName}`); });
  for (const m of E.activeManagers(st)){ const sum = E.careerSummary(st, m); if (!sum) C.fail('no career summary'); const cr = E.careerOf(m); if (cr.seasons !== before.careers.get(m) + 1) C.fail(`season ${ended}: ${m.managerName}'s career counts ${cr.seasons} seasons, was ${before.careers.get(m)}`); }
  for (const c of st.clubs.filter(c => c.div >= 1).slice(0, 8)){ E.clubRecords(st, c); E.topClubScorers(st, c); }
  E.topScorers(st, 1);
}

// ---------------------------------------------------------------- one career
function career(cfg){
  const t0 = Date.now(); const names = NAMES.slice(0, cfg.managers);
  const st = E.newGame({ seed: cfg.seed, managers: names, mode: cfg.mode, startYouth: cfg.youth, gameId: cfg.id });
  const R = rngOf(cfg.seed * 7919 + cfg.managers * 104729 + (cfg.youth ? 1 : 0));
  const C = { failures: [], findings: [], sacked: 0, sackOffersTaken: 0, jobsTaken: 0, buys: 0, loans: 0, comps: { lc: 0, fa: 0 }, weeks: { league: 0, cup: 0, other: 0 }, extra: { aet: 0, pens: 0 },
    counts: { moneyWeeks: 0, moneySkipped: 0, tables: 0, aged: 0, reloads: 0, intakes: 0 }, sizes: [], added: {}, ageKinds: {}, lastMove: {}, notes: [], short: {}, shortEx: [] };
  C.kinds = {}; C.fail = m => { const k = m.replace(/\d+/g, 'n').replace(/: .*$/, '').slice(0, 60); C.kinds[k] = (C.kinds[k] || 0) + 1; if (C.failures.length < 40) C.failures.push(`season ${st.season} week ${st.week}: ${m}`); else C.failures.more = (C.failures.more || 0) + 1; };
  C.finding = m => { if (C.findings.length < 40) C.findings.push(`season ${st.season} week ${st.week}: ${m}`); };
  // (a case that needs its manager kept at his club: never sacked or tempted away from season 2 on; applied the same way to the
  // game and to its reloaded copy)
  const stay = g => { if (cfg.event && cfg.event.stay && g.season >= 2){ const c = g.clubs[g.managers[0].userClub]; c.confidence = 100; if (c.balance < 0) c.balance = 0; E.withManager(g, 0, x => { x.jobOffer = null; }); } };
  C.keepYouth = !!(cfg.event && cfg.event.keepYouth); const end = cfg.seasons + 1; let w = 0, guard = 0, ages = null;
  const playWeek = () => {
    stay(st);
    if (cfg.event && cfg.event.at(st)){ const note = cfg.event.run(st, C, R); if (note && C.notes.length < 16) C.notes.push(`season ${st.season} week ${st.week}: ${note}`); }   // (a boundary state is put in before the week's money is taken)
    const pre = preMoney(st);
    for (let i = 0; i < st.managers.length; i++) if (!st.managers[i].retired) E.withManager(st, i, s => decide(s, R, i, w, C));
    const pre2 = preMoney(st); for (const [id, b] of pre2) if (!pre.has(id)) pre.set(id, b);
    // (the money check runs from before the managers' decisions, so everything they did that week is in it; a club a manager has
    // just arrived at is checked from its balance on arrival)
    for (const [id, b] of pre) if (!pre2.has(id)) pre.delete(id); else if (st.clubs[id].ledger.length === 0 && b.last) pre.set(id, pre2.get(id));
    if (st.week === E.CFG.WEEKS && ages){ ages.clear(); for (const id in st.players){ const p = st.players[id]; ages.set(+id, [p.age, p.club, !!p.reserve, p.club >= 0 && E.isHuman(st, p.club)]); } }   // (as the season ends)
    const res = advance(st) || []; w++;
    const lw = st.lastWeek; if (lw){ if (lw.type === 'league') C.weeks.league++; else if (lw.type === 'cup') C.weeks.cup++; else C.weeks.other++; }
    const hum = humanIds(st);
    for (const m of res){ if (m.extra === 'aet') C.extra.aet++; else if (m.extra && /^pens/.test(m.extra)) C.extra.pens++;
      for (const [club, xi] of [[m.home, m.xiH], [m.away, m.xiA]]) if (xi && xi.length < 11){ const k = hum.has(club.id) ? 'human' : 'computer'; C.short[k] = (C.short[k] || 0) + 1; if (C.shortEx.length < 5) C.shortEx.push(`season ${st.season} week ${st.week - 1}: ${club.name} (${k}) fielded ${xi.length}`); } }
    weekChecks(st, pre, C);
  };
  try {
    while (st.season < end && guard++ < (cfg.seasons + 1) * 60){
      const season0 = st.season, before = { ages: new Map(), careers: new Map() }; ages = before.ages;
      for (const m of E.activeManagers(st)) before.careers.set(m, E.careerOf(m).seasons);
      // a season's weeks
      while (st.season === season0 && guard++ < (cfg.seasons + 1) * 60) playWeek();
      if (st.season === season0 + 1){
        // (the money check of the last week is done; the season's own checks are taken before any decision of the new season)
        seasonChecks(st, before, C, season0);
        const text = serialize(st), gz = zlib.gzipSync(Buffer.from(text));
        const hum = humanIds(st), cpuYouth = st.clubs.filter(c => !hum.has(c.id)).reduce((a2, c) => a2 + (c.reserves || []).length, 0);
        C.sizes.push({ season: season0, text: text.length, stored: 3 + Math.ceil(gz.length / 3) * 4, players: Object.keys(st.players).length, freeAgents: (st.freeAgents || []).length, cpuYouth,
          divs: [1, 2, 3, 4].map(d => { const ps = st.clubs.filter(c => c.div === d).flatMap(c => E.squadOf(st, c)); return { age: +(ps.reduce((a2, p) => a2 + p.age, 0) / ps.length).toFixed(1), skill: +(ps.reduce((a2, p) => a2 + p.skill, 0) / ps.length).toFixed(1), squad: +(ps.length / 16).toFixed(1) }; }),
          balances: [1, 2, 3, 4].map(d => Math.round(st.clubs.filter(c => c.div === d).reduce((a2, c) => a2 + c.balance, 0) / 16)),
          honours: st.honours.length, maxHistory: Math.max(...st.clubs.map(c => c.history.length)), ledger: Math.max(...[...hum].map(id => st.clubs[id].ledger.length)), news: Math.max(...st.managers.map((m, i) => (E.withManager(st, i, x => x.news) || []).length)) });
        // reload: the game saved and loaded as the page does, the next two weeks played from both with the same decisions
        { const once = serialize(E.restore(JSON.parse(text))), twice = serialize(E.restore(JSON.parse(once))); C.counts.loads = (C.counts.loads || 0) + 1; preserved(JSON.parse(text), JSON.parse(once), '', C, season0); if (once !== twice) C.fail(`the game loaded and saved twice is not the game loaded and saved once (season ${season0})`); }
        if (st.season < end){
          const rs = R.get(), w0 = w, keep = JSON.parse(text);
          // (with the substitution rules off the game's random numbers are, by design, the page's and not kept in a saved game
          // (engine.js, the RNG notes; only the rules-on preview keeps its own): both games are given the same numbers from here, so
          // that any difference is something the save lost. Both are then put through the loader's own tidying before comparing.)
          const seedHere = (cfg.seed * 31 + season0) | 0; E.seedRng(seedHere);
          const keepAges = ages; ages = null; playWeek(); playWeek(); ages = keepAges; const aRaw = serialize(st);
          const re = E.restore(keep); E.seedRng(seedHere); const R2 = rngOf(0); R2.set(rs); let w2 = w0;
          const C2 = { fail(){}, finding(){}, counts: {}, sacked: 0, sackOffersTaken: 0, jobsTaken: 0, buys: 0, loans: 0, keepYouth: C.keepYouth, notes: [] };
          for (let k = 0; k < 2; k++){ stay(re); if (cfg.event && cfg.event.at(re)) cfg.event.run(re, C2, R2); for (let i = 0; i < re.managers.length; i++) if (!re.managers[i].retired) E.withManager(re, i, s => decide(s, R2, i, w2, C2)); advance(re); w2++; }
          const bRaw = serialize(re), a = serialize(E.restore(JSON.parse(aRaw))), b = serialize(E.restore(JSON.parse(bRaw))); C.counts.reloads++;
          if (a !== b){ let k = 0; while (k < a.length && a[k] === b[k]) k++; C.fail(`saved and loaded at the end of season ${season0}: the next two weeks differ (first at character ${k}: ${a.slice(Math.max(0, k - 80), k + 60)} | ${b.slice(Math.max(0, k - 80), k + 60)})`); }
          if (R.get() !== R2.get()) C.fail('the decisions after a reload were not the same');
        }
      }
    }
  } catch (e){ C.error = `season ${st.season} week ${st.week}: ` + (e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : e); C.fail('ERROR ' + C.error); }
  const u = E.withManager(st, 0, s => s.clubs[s.userClub]);
  return { id: cfg.id, mode: cfg.mode, managers: cfg.managers, youth: cfg.youth, seed: cfg.seed, seasons: cfg.seasons, event: cfg.event ? cfg.event.name : null,
    reached: { season: st.season, week: st.week }, error: C.error || null, secs: +((Date.now() - t0) / 1000).toFixed(1), failures: C.failures, more: C.failures.more || 0, failureKinds: C.kinds, notes: C.notes, short: C.short, shortEx: C.shortEx, findings: C.findings,
    sacked: C.sacked, sackOffersTaken: C.sackOffersTaken, refused: C.refused || 0, jobsTaken: C.jobsTaken, loans: C.loans, comps: C.comps, weeks: C.weeks, extra: C.extra, counts: C.counts,
    sizes: C.sizes, ageKinds: C.ageKinds, added: C.added, players: Object.keys(st.players).length, honours: st.honours.length, firstClub: { name: u.name, div: u.div, balance: u.balance }, ledger: u.ledger.length };
}

// ---------------------------------------------------------------- boundary states (John, 22 December 2026, section 9)
const S2W5 = st => st.season === 2 && st.week === 5;
const me = st => st.clubs[st.userClub];
const EXTREME = [
  { name: 'many injuries and suspensions', at: S2W5, run(st){ const c = me(st), sq = E.squadOf(st, c); sq.slice(0, 9).forEach(p => { p.injury = 6; }); sq.slice(9, 13).forEach(p => { p.ban = 3; }); const xi = E.autoSelect(st, c, c.formation); return `9 injured and 4 suspended of ${sq.length}; ${E.squadOf(st, c).filter(E.available).length} available; the selector picks ${xi.length}`; } },
  { name: 'too few players', at: S2W5, run(st){ const c = me(st); const msgs = new Set(); for (const p of E.squadOf(st, c).sort((a, b) => a.skill - b.skill)) if (c.players.length > 9){ const m = E.releasePlayer(st, p.id); if (m) msgs.add(m); } return `released down to ${c.players.length} (refused: ${[...msgs].join(' / ')})`; } },
  { name: 'severe financial difficulty', at: S2W5, run(st){ const c = me(st); c.balance = -Math.round(E.overdraftLimit(st, c) * 1.5); return `balance set to £${c.balance}`; } },
  { name: 'a very large bank balance', at: S2W5, run(st){ me(st).balance = 2000000000; return 'balance set to £2,000,000,000'; } },
  { name: 'stadium built up to the limit of the purse', stay: true, at: st => st.season >= 2 && st.week % 3 === 0, run(st){ const c = me(st); if (st.season === 2 && st.week === 3) c.balance += 50000000; if (!c.build) E.startBuild(st, 5000); return st.week === 39 ? `capacity ${c.capacity}, balance £${c.balance}` : null; } },
  { name: 'a full youth team', keepYouth: true, at: st => st.season >= 2, run(st){ const c = me(st);
      // (the manager is kept at his club, so the cap is met by the club's own intakes: academy grade 4 and an Excellent youth coach
      // bring five a season, and the youth team is first filled from the squad as far as the squad allows)
      c.confidence = 100; if (c.balance < 500000) c.balance = 500000; st.jobOffer = null;
      if (S2W5(st)){ c.academy = 4; E.setStaff(st, 'youth', 3); for (let k = 0; c.reserves.length < E.CFG.RESERVES_CAP && k < 20; k++){ const p = E.squadOf(st, c).sort((a, b) => a.age - b.age)[0]; if (!p || c.players.length <= 14) break; c.players = c.players.filter(id => id !== p.id); p.reserve = true; c.reserves.push(p.id); }
        return `youth team ${c.reserves.length} of ${E.CFG.RESERVES_CAP}, academy grade 4, Excellent youth coach`; }
      if (st.week === E.CFG.WEEKS || st.week === 2) return `youth team ${(c.reserves || []).length} of ${E.CFG.RESERVES_CAP} (academy ${c.academy}, youth coach ${c.staff.youth})`; return null; } },
  { name: 'the largest squad', stay: true, at: S2W5, run(st, C){ const c = me(st); c.balance += 5000000;
      // (filled to 20 by the engine's own signings where there are players to sign, otherwise from the weakest computer club of the
      // division, moved directly; the 21st is then tried through the engine, both ways a customer could)
      let signed = 0, moved = 0; for (const fa of E.freeAgentsList(st)){ if (c.players.length >= 20) break; if (!E.signFreeAgent(st, fa.id, E.contractAsk(st, fa), 2).ok === false) signed++; }
      for (const t of (st.transferList || []).slice()){ if (c.players.length >= 20) break; if (!E.buyFromList(st, t.pid)) signed++; }
      const donor = st.clubs.filter(x => x.div === c.div && !E.isHuman(st, x.id)).sort((a, b) => b.players.length - a.players.length)[0];
      while (c.players.length < 20 && donor.players.length > 11){ const p = st.players[donor.players[donor.players.length - 1]]; donor.players.pop(); p.club = c.id; p.listed = null; c.players.push(p.id); moved++; }
      const fa = E.freeAgentsList(st)[0], tl = (st.transferList || [])[0]; const tries = [];
      if (fa){ const r = E.signFreeAgent(st, fa.id, E.contractAsk(st, fa), 2); tries.push('free agent: ' + (r && r.msg)); if (!r || r.ok !== false || c.players.length > 20) C.fail(`a 21st player was not refused (${JSON.stringify(r)})`); }
      if (tl){ const r = E.buyFromList(st, tl.pid); tries.push('transfer list: ' + r); if (!r || c.players.length > 20) C.fail(`a 21st player was bought (${r})`); }
      return `squad ${c.players.length} (${signed} signed, ${moved} moved); a 21st: ${tries.join('; ') || 'nobody to try'}`; } },
  { name: 'resignation and a change of club', at: S2W5, run(st){ const from = me(st).name; E.resign(st); return `resigned from ${from}; offered ${st.clubs[st.sackOffer].name}`; } },
  { name: 'a job taken in the middle of a season', at: S2W5, run(st){ const from = me(st).name, c = st.clubs.find(x => x.div === 2 && !E.isHuman(st, x.id)); st.jobOffer = c.id; st.jobOfferExpires = 2; E.acceptJob(st); return `moved from ${from} to ${me(st).name}`; } },
];

// ---------------------------------------------------------------- the sets
function careers(set){
  const L = []; let n = 0;
  if (set === 'main') for (const mode of MODES) for (const mg of [1, MAXM[mode]]) for (const k of [0, 1, 2]) for (const youth of [true, false]) L.push({ id: `main-${++n}`, mode, managers: mg, seed: 70001 + 97 * k + 13 * MODES.indexOf(mode) + mg, youth, seasons: 10 });
  if (set === 'long'){ L.push({ id: 'long-1', mode: 'classic', managers: 1, seed: 81001, youth: true, seasons: 25 }); L.push({ id: 'long-8', mode: 'classic', managers: 8, seed: 81002, youth: true, seasons: 25 }); }
  if (set === 'long-no-youth'){ L.push({ id: 'long-1n', mode: 'classic', managers: 1, seed: 81001, youth: false, seasons: 25 }); L.push({ id: 'long-8n', mode: 'classic', managers: 8, seed: 81002, youth: false, seasons: 25 }); }   // (John, 23 December 2026: the long careers without the starting youth players)
  if (set === 'stress') L.push({ id: 'stress-50', mode: 'classic', managers: 1, seed: 91001, youth: true, seasons: 50 });
  if (set === 'extreme') EXTREME.forEach((ev, k) => L.push({ id: `extreme-${k + 1}`, mode: k % 2 ? 'skint' : 'classic', managers: 1, seed: 61001 + k, youth: true, seasons: 4, event: ev }));
  if (set === 'preview') for (const mode of ['classic', 'relegation']) for (const mg of [1, 4]) for (const k of [0, 1]) L.push({ id: `preview-${++n}`, mode, managers: mg, seed: 80001 + 97 * k + mg, youth: true, seasons: 5 });   // (Q-d4; with QD1_SUBS=1)
  if (set === 'smoke'){ L.push({ id: 'smoke-1', mode: 'classic', managers: 1, seed: 5, youth: true, seasons: 2 }); L.push({ id: 'smoke-4', mode: 'big', managers: 4, seed: 6, youth: false, seasons: 2 }); }
  return ONLY ? L.filter((x, i) => i + 1 === ONLY) : L;
}

const results = [], lines = [];
const say = s => { console.log(s); lines.push(s); };
const list = careers(SET); if (!list.length) throw new Error('no careers in set ' + SET);
say(`Q-d1 careers, set "${SET}": ${list.length} careers, the customer rules (every approved rule on, Q38 included; substitution rules ${SUBS ? 'on: the preview' : 'off'}).`);
for (const cfg of list){
  const r = career(cfg); results.push(r);
  const sz = r.sizes.length ? r.sizes[r.sizes.length - 1] : null;
  say(`${r.id.padEnd(11)} ${r.mode.padEnd(10)} ${String(r.managers).padStart(2)} mgr ${r.youth ? 'youth ' : 'no-yth'} ${String(r.seasons).padStart(2)} seasons${r.event ? ' [' + r.event + ']' : ''}: reached ${r.reached.season}/${r.reached.week}, ${r.secs}s, ` +
    `${r.failures.length + r.more} failed checks, ${r.findings.length} findings, sacked ${r.sacked}, jobs ${r.jobsTaken}, money weeks ${r.counts.moneyWeeks}, tables ${r.counts.tables}, reloads ${r.counts.reloads}` +
    (sz ? `, save ${(sz.text / 1024).toFixed(0)} KB text, ${(sz.stored / 1024).toFixed(0)} KB stored` : ''));
  for (const f of r.failures.slice(0, 6)) say('   FAIL ' + f.slice(0, 400));
  for (const f of r.findings.slice(0, 4)) say('   finding ' + f.slice(0, 300));
  for (const f of (r.notes || []).slice(0, 4)) say('   state: ' + f.slice(0, 300));
}
const bad = results.reduce((a, r) => a + r.failures.length + r.more, 0);
const tot = k => results.reduce((a, r) => a + (k(r) || 0), 0);
say(`\nIn all: ${results.length} careers, ${tot(r => r.counts.tables) / 4} seasons checked, ${tot(r => r.counts.moneyWeeks)} club-weeks reconciled to the pound (${tot(r => r.counts.moneySkipped)} skipped on a change of club), ` +
  `${tot(r => r.counts.reloads)} reloads compared, ${tot(r => r.counts.aged)} player-seasons aged, league weeks ${tot(r => r.weeks.league)}, cup weeks ${tot(r => r.weeks.cup)}, ` +
  `League Cups ${tot(r => r.comps.lc)}, FA Cups ${tot(r => r.comps.fa)}, European finals ${Object.entries(results.reduce((a, r) => { for (const k in r.comps) if (!['lc', 'fa'].includes(k)) a[k] = (a[k] || 0) + r.comps[k]; return a; }, {})).map(([k, v]) => k + ' ' + v).join(', ')}, ` +
  `extra time ${tot(r => r.extra.aet)}, shoot-outs ${tot(r => r.extra.pens)}, sackings ${tot(r => r.sacked)}, jobs taken ${tot(r => r.jobsTaken)}.`);
const kinds = {}; for (const r of results) for (const k in r.failureKinds) kinds[k] = (kinds[k] || 0) + r.failureKinds[k];
say(bad ? `FAILED CHECKS: ${bad}, by kind: ${JSON.stringify(kinds)}` : 'Every check passed.');
fs.writeFileSync(path.join(OUT, SET + '.json'), JSON.stringify(results, null, 1));
fs.writeFileSync(path.join(OUT, SET + '.txt'), lines.join('\n') + '\n');
process.exit(bad ? 1 : 0);
