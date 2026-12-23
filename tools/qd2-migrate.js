'use strict';
// Stage Q, Q-d2: games saved by earlier builds, loaded by this one (MATCHDAY-STAGE-Q-D-PLAN.md, 5.6; John, 23 December 2026, 12:08,
// section 9). NOT PART OF THE GAME.
//
// Each earlier engine plays its own games (every kind of start with one manager, and Classic with 2, 4 and 8, the starts the New game
// screen offers), with its managers buying, selling, building, borrowing, changing staff, resigning and changing club. At chosen
// moments (new, before the season's choices are made, mid-season, the last week, the season's end with its review waiting, sacked
// with an offer, a job on offer, a loan running, several seasons on) the game is written as that build's page wrote it and:
//   1. loaded here: every field it held is there with the same value; what loading adds is listed; the few it changes are listed;
//   2. loaded twice, and loaded, saved and loaded again: the same game, so nothing is migrated twice;
//   3. an old record of money that had reached its old limit is marked incomplete, one that had not is not;
//   4. what the old build shows of the past (results, history, honours, records, money movements, careers) reads the same here;
//   5. played on for two seasons: no error, every player at one club, every human club's balance matching its movements.
//   node tools/qd2-migrate.js [out.json] [--only v170,v171] [--quick]
const path = require('path'), fs = require('fs'); const R = path.join(__dirname, '..'); const N = require(path.join(R, 'engine.js'));
const BUILDS = [['1.7.0, the live game', 'v170'], ['1.7.1', 'v171'], ['1.8.0 release candidate', 'v180'], ['Milestone 3', 'milestone3'], ['before Stage D', 'pre-stage-d'], ['before Stage Q', 'pre-stage-q'], ['Q-b5d', 'qb5d'], ['Q-c3', 'qc3'], ['Q-d1', 'qd1b']];
const rngOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const NAMES = ['Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Fay', 'Gus', 'Hal'];
const ser = (X, st) => { X.saveCurrent(st); const copy = Object.assign({}, st, { lastResults: null, lastWeek: null, v: X.saveVersion ? X.saveVersion() : X.SAVE_VERSION, app: 'qd2-migrate' }); copy.clubs = st.clubs.map(c => Object.assign({}, c, { xi: null })); return JSON.stringify(copy); };
const each = (X, st, f) => st.managers.forEach((m, i) => { if (!m.retired) X.withManager(st, i, s => f(s, i)); });
const pick = (r, a) => a[Math.floor(r() * a.length)];
function decide(X, s, r){ if (s.gameOver){ if (s.sackOffer !== null && s.sackOffer !== undefined) X.takeSackOffer(s); else s.gameOver = null; return; }
  s.managers[s.cur].pendingReview = false; if (s.jobOffer !== null && s.jobOffer !== undefined && r() < 0.5) X.acceptJob(s); const c = s.clubs[s.userClub];
  if (s.preseason && s.preseason.pending){ if (!s.preseason.sponsorDone) X.chooseSponsor(s, Math.floor(r() * s.preseason.offers.length)); if (!s.preseason.ticketsDone) X.setSeasonTickets(s, pick(r, [8, 10, 12, 14])); }
  if (r() < 0.15) X.setStaff(s, pick(r, ['coach', 'physio', 'scout', 'youth']), Math.floor(r() * 4)); if (r() < 0.1) X.setTraining(s, pick(r, ['light', 'normal', 'hard']));
  for (const p of X.squadOf(s, c)) if (p.years <= 1 && r() < 0.4) X.offerContract(s, p.id, X.contractAsk(s, p), 2);
  for (let k = (s.offers || []).length - 1; k >= 0; k--){ const o = s.offers[k], p = o && s.players[o.pid]; if (p && p.club === s.userClub && c.players.length > 13 && r() < 0.3) X.acceptOffer(s, k); }
  if (c.players.length < 19 && (s.transferList || []).length && r() < 0.25) X.buyFromList(s, pick(r, s.transferList).pid); if (r() < 0.08){ const sq = X.squadOf(s, c); X.listPlayer(s, pick(r, sq).id, 20000); }
  if (c.balance > 200000 && !c.build && r() < 0.1) X.startBuild(s, 1000); if (!s.loan && r() < 0.03) X.takeLoan(s, 20000); if (c.safety < 50 && c.balance > X.safetyCost(c, 10)) X.improveSafety(s, 10); if (r() < 0.004) X.resign(s); }
const team = (X, s) => { const c = s.clubs[s.userClub]; s.userSel = X.autoSelect(s, c, c.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); };
const week = (X, st, r) => { each(X, st, s => { decide(X, s, r); team(X, s); }); X.advanceWeek(st); };
const T = { games: 0, saves: 0, fields: 0, fails: [], added: {}, changed: {}, cut: 0, notCut: 0, weeks: 0, money: 0, moments: {}, stops: 0, sharedBefore: 0 };
let where = ''; const fail = m => { T.fails.push(where + ': ' + m); };
function same(a, b, at){ if (a === null || typeof a !== 'object' || b === null || typeof b !== 'object'){ T.fields++; if (a !== b){ const k = `${at}: ${JSON.stringify(a)} became ${JSON.stringify(b)}`.slice(0, 160); T.changed[k] = (T.changed[k] || 0) + 1; } return; }
  if (Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length)){ const k = `${at}: a list of ${a.length} became ${b.length}`; T.changed[k] = (T.changed[k] || 0) + 1; return; }
  for (const k in a) if (!(k in b)){ const n = `${at}.${k} lost`; T.changed[n] = (T.changed[n] || 0) + 1; } else same(a[k], b[k], at + '.' + (/^\d+$/.test(k) ? '#' : k));
  for (const k in b) if (!(k in a)){ const n = `${at}.${/^\d+$/.test(k) ? '#' : k}`; T.added[n] = (T.added[n] || 0) + 1; } }
const lists = st => { const own = new Set(); let bad = 0; for (const c of st.clubs) for (const id of c.players.concat(c.reserves || [])){ const p = st.players[id]; if (!p || p.club !== c.id || own.has(id)) bad++; own.add(id); } return bad; };
function check(X, st, moment, label){
  T.saves++; T.moments[moment] = (T.moments[moment] || 0) + 1; where = `${label}, ${moment}, season ${st.season} week ${st.week}`; const j = ser(X, st), old = JSON.parse(j);
  let re; try { re = N.restore(JSON.parse(j)); } catch (e){ fail('does not load: ' + e.message); return; } const one = ser(N, re); same(old, JSON.parse(one), '');
  const two = ser(N, N.restore(JSON.parse(one))), again = ser(N, N.restore(JSON.parse(j))); if (one !== two) fail('loading the saved game a second time changes it'); if (one !== again && X.SAVE_VERSION >= 4) fail('the old save loaded twice gives two different games');
  const hum = new Set(st.managers.filter(m => !m.retired).map(m => m.userClub)); const isNew = X.CFG.QB5E; for (const c of re.clubs) if (hum.has(c.id)){ const n = old.clubs[c.id].ledger.length, want = isNew ? !!old.clubs[c.id].ledgerCut : n >= N.CFG.LEDGER_KEEP[0]; if (!!c.ledgerCut !== want) fail(`money record of ${n} movements ${c.ledgerCut ? 'marked' : 'not marked'} incomplete`); else if (want) T.cut++; else T.notCut++; }
  try { const a = st.managers.map(m => X.careerSummary && !X.CFG.zz ? JSON.stringify(X.careerSummary(st, m)) : ''), b = re.managers.map((m, i) => a[i] ? JSON.stringify(N.careerSummary(re, m)) : ''); if (a.join() !== b.join()) fail('a career reads differently: ' + a[0].slice(0, 200) + ' | ' + b[0].slice(0, 200));
    for (const c of st.clubs.filter(x => x.div >= 1).slice(0, 6)) if (X.clubRecords && JSON.stringify(X.clubRecords(st, c)) !== JSON.stringify(N.clubRecords(re, re.clubs[c.id]))) fail(c.name + '\'s records read differently'); } catch (e){ fail('the past cannot be read: ' + e.message); }
  // the examination every saved game now has before it is opened (Q49, Q54, Q55): a healthy one is never called anything else, and looking leaves no mark
  if (N.examineSave){ const obj = JSON.parse(j), t0 = process.hrtime.bigint(), ex = N.examineSave(obj); T.lookMs = Math.max(T.lookMs || 0, Number(process.hrtime.bigint() - t0) / 1e6); if (JSON.stringify(obj) !== j) fail('looking at the save changed it'); const a = st.managers.filter(m => !m.retired && !m.gameOver).map(m => m.userClub), sh = new Set(a).size !== a.length; if (ex.bad) fail('a good save is called faulty: ' + ex.bad.join(', ')); else if (ex.found.unclear.length || ex.found.stale.length || !!ex.found.shared.length !== sh) fail('a good save is called damaged: ' + JSON.stringify(ex.found).slice(0, 250)); else T.looked = (T.looked || 0) + 1; }
  const at0 = N.activeManagers(re).map(m => m.userClub), shared0 = new Set(at0).size !== at0.length; if (shared0){ T.sharedBefore++; }
  // played on
  const r = rngOf(st.season * 100 + st.week); try { for (let w = 0; w < 84; w++){ const pre = N.activeManagers(re).map(m => { const c = re.clubs[m.userClub]; return { c, b: c.balance, last: c.ledger[c.ledger.length - 1] }; }); each(N, re, s => { decide(N, s, r); team(N, s); }); N.advanceWeek(re); T.weeks++; if (lists(re)){ fail('a player in no list, two lists or the wrong one, ' + w + ' weeks on'); break; }
      const at = N.activeManagers(re).map(m => m.userClub); if (!shared0 && new Set(at).size !== at.length){ fail('two managers at one club, which the save did not have: ' + JSON.stringify(st.managers.map(m => [m.userClub, m.jobOffer, m.sackOffer, !!m.gameOver]))); break; }
      for (const x of pre){ if (!at.includes(x.c.id)) continue; const i = x.last ? x.c.ledger.lastIndexOf(x.last) : -1; if (x.last && i < 0) continue; const g = x.c.ledger.slice(i + 1).reduce((a, l) => a + l.amount, 0); if (x.c.balance !== x.b + g){ fail(`the balance is ${x.c.balance}, not ${x.b} and ${g}`); } else T.money++; } } } catch (e){ T.stops++; fail('stopped while playing on: ' + e.stack.split('\n').slice(0, 3).join(' | ')); }
}
module.exports = { rngOf, ser, decide, team, week, each, NAMES, BUILDS };
if (require.main !== module) return;
const per = []; const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null, QUICK = process.argv.includes('--quick');
for (const [name, file] of BUILDS){ if (ONLY && !ONLY.includes(file)) continue;
  const X = require(path.join(R, 'legacy', `engine.${file}.js`)); const before = { g: T.games, s: T.saves, f: T.fails.length };
  const setups = [['classic', 1], ['skint', 1], ['relegation', 1], ['giant', 1], ['big', 1], ['classic', 2], ['classic', 4], ['classic', 8]];
  setups.forEach(([mode, n], k) => { if (QUICK && k > 0) return; for (const extra of [0, 1]){ T.games++; const seed = 40000 + k * 31 + extra * 977, r = rngOf(seed), st = X.newGame({ seed, managers: NAMES.slice(0, n), mode, gameId: `mig-${file}-${k}-${extra}`, startYouth: true }); const label = `${name}, ${mode}, ${n} manager${n > 1 ? 's' : ''}`; if (process.env.LOUD) console.error(new Date().toISOString().slice(11, 19), label, extra);
    const seen = {}; const once = (m, c) => { if (c && !seen[m]){ seen[m] = 1; check(X, st, m, label); } };
    once('a new game', true); const end = extra ? 6 : 3; let sum = 0;
    let turns = 0; while (st.season < end){ if (++turns > 45 * end){ where = label; fail(`the old build's own game does not move on: season ${st.season} week ${st.week}, ` + JSON.stringify(st.managers.map(m => ({ c: m.userClub, over: m.gameOver, offer: m.sackOffer, ret: m.retired })))); break; } const ms = st.managers.filter(m => !m.retired); each(X, st, s => { X.saveCurrent(s); });
      once('mid-season', st.week === 17); once('the last week of a season', st.week === X.CFG.WEEKS); once('sacked, with an offer', ms.some(m => m.gameOver)); once('a job on offer', ms.some(m => m.jobOffer !== null && m.jobOffer !== undefined)); once('a loan running', ms.some(m => m.loan)); once('a stand being built', ms.some(m => st.clubs[m.userClub].build)); once('bids waiting', ms.some(m => (m.offers || []).length));
      const s0 = st.season; week(X, st, r); X.saveCurrent(st); if (st.season > s0 && st.season === 2) once('the season\'s end, its review waiting and the next season\'s choices to make', true); }
    seen['x'] = 0; check(X, st, `${end - 1} seasons on`, label); } });
  per.push({ build: name, games: T.games - before.g, saves: T.saves - before.s, failures: T.fails.length - before.f }); console.log(`${name}: ${T.games - before.g} games, ${T.saves - before.s} saves, ${T.fails.length - before.f} failures`);
}
console.log(`\n${T.saves} saves from ${T.games} games; ${T.fields.toLocaleString('en-GB')} saved values compared; played on ${T.weeks.toLocaleString('en-GB')} weeks; ${T.money.toLocaleString('en-GB')} club-weeks of money matched; ${T.stops} stopped; money records marked incomplete ${T.cut}, complete ${T.notCut}`);
console.log(`examined before opening: ${T.looked || 0}, the longest ${Math.round(T.lookMs || 0)} ms`); console.log('saves that already had two managers at one club (Q42 in the old build; Q49):', T.sharedBefore); for (const k in T.changed) T.fails.push('a saved value is not what it was: ' + k + ' (' + T.changed[k] + ' times)');
console.log('moments:', JSON.stringify(T.moments)); console.log('values changed by loading:', JSON.stringify(T.changed, null, 1)); console.log('fields added by loading:', JSON.stringify(T.added, null, 1));
for (const f of T.fails.slice(0, 25)) console.log('FAIL ' + f.slice(0, 420)); console.log(T.fails.length ? `${T.fails.length} FAILURES` : 'EVERY SAVE LOADS, KEEPS WHAT IT HELD AND PLAYS ON');
if (process.argv[2] && !process.argv[2].startsWith('--')) fs.writeFileSync(process.argv[2], JSON.stringify({ per, T }, null, 1)); process.exit(T.fails.length ? 1 : 0);
