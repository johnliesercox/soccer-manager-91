'use strict';
// Stage Q, Q-d1: what the corrected build does with a game already harmed by Q42 (John, 23 December 2026, MATCHDAY-STAGE-Q-D1-REVIEW.md,
// "Existing affected saved games"). NOT PART OF THE GAME. It only looks: nothing here repairs or changes a customer's record.
//
// The engine before the correction (legacy/engine.qc3.js) makes three harmed games: (A) two managers at one club, (B) one club offered
// to two managers, (C) a player sold twice, by the two managers of one club, to two different clubs and twice to the same one. Each is saved, loaded by the corrected engine, examined
// by detect() and played on for three seasons.
//   node tools/qd1-affected-saves.js
const path = require('path'); const E = require(path.join(__dirname, '..', 'engine.js')), O = require(path.join(__dirname, '..', 'legacy', 'engine.qc3.js'));
// every sign of the defect in a saved game, read only
function detect(st){
  const live = st.managers.filter(m => !m.retired), out = { sharedClubs: [], doubleOffers: [], offersFromHeldClubs: [], playersInTwoSquads: [], listedByWrongClub: [], twiceInOneSquad: [] };
  const by = {}; for (const m of live) (by[m.userClub] = by[m.userClub] || []).push(m.managerName); for (const id in by) if (by[id].length > 1) out.sharedClubs.push(`${st.clubs[id].name}: ${by[id].join(' and ')}`);
  const of = {}; for (const m of live) for (const id of new Set([m.sackOffer, m.jobOffer])) if (id !== null && id !== undefined){ (of[id] = of[id] || []).push(m.managerName); if (live.some(x => x !== m && x.userClub === id)) out.offersFromHeldClubs.push(`${st.clubs[id].name} to ${m.managerName}`); }
  for (const id in of) if (of[id].length > 1) out.doubleOffers.push(`${st.clubs[id].name}: ${of[id].join(' and ')}`);
  const at = {}; for (const c of st.clubs) for (const id of c.players.concat(c.reserves || [])){ (at[id] = at[id] || []).push(c.id); if (st.players[id] && st.players[id].club !== c.id) out.listedByWrongClub.push(`${st.players[id].name}: in ${c.name}'s list, belongs to ${st.clubs[st.players[id].club] ? st.clubs[st.players[id].club].name : st.players[id].club}`); }
  for (const id in at) if (at[id].length > 1){ const s = new Set(at[id]); (s.size > 1 ? out.playersInTwoSquads : out.twiceInOneSquad).push(`${st.players[id] ? st.players[id].name : id}: ${at[id].map(c => st.clubs[c].name).join(' and ')}`); }
  return out;
}
module.exports = { detect };
if (require.main === module){
  const show = d => Object.entries(d).filter(([, v]) => v.length).map(([k, v]) => `${k} [${v.slice(0, 3).join('; ')}${v.length > 3 ? '; ...' : ''}]`).join(', ') || 'nothing';
  const each = (X, st, f) => st.managers.map((m, i) => m.retired ? null : X.withManager(st, i, f));
  const ready = (X, st) => each(X, st, s => { const c = s.clubs[s.userClub]; s.managers[s.cur].pendingReview = false; if (s.preseason && s.preseason.pending){ if (!s.preseason.sponsorDone) X.chooseSponsor(s, 0); if (!s.preseason.ticketsDone) X.setSeasonTickets(s, 12); } s.userSel = X.autoSelect(s, c, c.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); });
  const sackAll = (n, seed) => { const st = O.newGame({ seed, managers: ['Ann', 'Bob', 'Cat'].slice(0, n), gameId: 'aff-' + seed, startYouth: true }); for (let w = 0; w < 10; w++){ ready(O, st); O.advanceWeek(st); } for (const i of [0, 1]){ const c = st.clubs[st.managers[i].userClub]; c.balance = -5000000; c.overdraftWeeks = O.CFG.OVERDRAFT_SACK_WEEKS; } ready(O, st); O.advanceWeek(st); return st; };
  const load = st => { const a = JSON.stringify(st), re = E.restore(JSON.parse(a)); return re; };
  const money = l => '£' + Math.round(l).toLocaleString('en-GB');
  // three seasons on: errors, how long the harm lasts, what the shared club is charged and paid each week
  function on(st, label){ const log = []; let err = null, weeks = 0; const labels = {}; const last = { shared: null, dup: null };
    try { for (; weeks < 126; weeks++){ each(E, st, s => { if (s.gameOver){ if (E.takeSackOffer(s)) E.takeSackOffer(s); } s.jobOffer = null; }); ready(E, st); const sh = Object.entries(st.managers.filter(m => !m.retired).reduce((a, m) => { a[m.userClub] = (a[m.userClub] || 0) + 1; return a; }, {})).filter(([, n]) => n > 1).map(([id]) => +id);
        const n0 = sh.length ? st.clubs[sh[0]].ledger.length : 0, b0 = sh.length ? st.clubs[sh[0]].balance : 0; const key = `s${st.season}w${st.week}`; E.advanceWeek(st);
        if (sh.length){ const c = st.clubs[sh[0]], gained = c.ledger.slice(n0); const count = {}; for (const l of gained) count[l.label] = (count[l.label] || 0) + 1; for (const k in count) if (count[k] > 1) labels[k] = Math.max(labels[k] || 0, count[k]); if (n0 < 380 && c.balance - b0 !== gained.reduce((a, l) => a + l.amount, 0)) log.push(`${key}: balance does not match the statement`); }
        const d = detect(st); if (d.sharedClubs.length) last.shared = key; if (d.playersInTwoSquads.length || d.listedByWrongClub.length || d.twiceInOneSquad.length) last.dup = key; if (d.doubleOffers.length || d.offersFromHeldClubs.length) last.off = key; } } catch (e){ err = `after ${weeks} weeks: ` + e.stack.split('\n').slice(0, 3).join(' | '); }
    console.log(`   played on ${weeks} weeks: ${err ? 'ERROR ' + err : 'no error'}; last week with two managers at one club: ${last.shared || 'none'}; with a player in the wrong list or two lists: ${last.dup || 'none'}; with a double offer: ${last.off || 'none'}`);
    if (Object.keys(labels).length) console.log(`   movements entered more than once in a week at the shared club: ${JSON.stringify(labels)}`); if (log.length) console.log(`   ${log.length} weeks where the balance did not match: ${log.slice(0, 3).join('; ')}`); }
  for (const seed of [11, 12, 13]){
    console.log(`\n== seed ${seed}`);
    const b = sackAll(3, seed), b2 = load(b); console.log('B. one club offered to two managers. Found:', show(detect(b2))); const rr = [0, 1].map(i => E.withManager(b2, i, s => E.takeSackOffer(s))); console.log(`   the first takes it (${rr[0]}); the second: "${rr[1]}"; found afterwards: ${show(detect(b2))}`);
    for (const i of [0, 1]) O.withManager(b, i, s => O.takeSackOffer(s)); const a = load(b); console.log('A. two managers at one club. Found:', show(detect(a))); on(a);
    // C: both managers of the one club are bid for the same players, and both accept
    const c0 = O.restore(JSON.parse(JSON.stringify(b))), club = c0.clubs[c0.managers[0].userClub], ps = O.squadOf(c0, club).slice(0, 2), buyers = c0.clubs.filter(c => c.div === 3 && c.players.length < 19).slice(0, 3); const bal = club.balance;
    const put = (i, p, buyer) => O.withManager(c0, i, s => { s.offers = [{ pid: p.id, club: buyer.id, name: buyer.name, amount: 50000 }]; const r = O.acceptOffer(s, 0); if (r) console.log('   (not sold: ' + r + ')'); });
    put(0, ps[0], buyers[0]); put(1, ps[0], buyers[1]); put(0, ps[1], buyers[2]); put(1, ps[1], buyers[2]);
    const c = load(c0); console.log(`C. two players each sold twice; the club was paid ${money(club.balance - bal)} for ${money(100000)} of players. Found:`, show(detect(c))); on(c);
  }
}
