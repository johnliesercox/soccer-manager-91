// Stage Q, Q-b5b (UI16 the forecast, UI17 the weekly statement): THE LAYOUT PROPOSAL of 16 December 2026. NOT PART OF THE GAME.
// The figures the proposed Forecast and Statement would show, worked out from a game's state by the engine's own rules and from the
// ledger the game already keeps. READ ONLY: nothing is stored and nothing in the game is changed. It is here so that the proposal's
// pictures and figures can be made again, and as the worked basis for the screens if John approves them. It loads in node (figures.js)
// and in the page (pictures.js). See MATCHDAY-STAGE-Q-B5B-PROPOSAL.md.
(function(root){
function forecast(E, st){
  const C = E.CFG, u = st.clubs[st.userClub], W = C.WEEKS, wk = st.week, d = u.div;
  const squad = E.squadOf(st, u), wage = squad.reduce((s, p) => s + p.wage, 0);
  const staff = Math.round(C.STAFF_DIV_MULT[d]*['coach', 'physio', 'scout', 'youth'].reduce((s, k) => s + C.STAFF_WAGE[u.staff[k] || 0], 0));
  const youth = (u.reserves || []).length*C.YOUTH_WAGE;
  const ticket = u.ticket || C.TICKET[d], pf = Math.pow(ticket/C.TICKET[d], -C.TICKET_ELASTICITY), support = E.supportOf(st, u);
  const ps = st.preseason && st.preseason.pending? st.preseason : null; const assumed = [];
  let sponsor = st.sponsor, stix = st.seasonTicket? { sold: st.seasonTicket.sold, price: st.seasonTicket.price, income: st.seasonTicket.sold*st.seasonTicket.price } : null; const pending = [];
  if (ps && !ps.sponsorDone){ sponsor = ps.offers[0]; assumed.push('sponsor'); if (sponsor.type !== 'perwin') pending.push({ label: sponsor.name + ' sponsorship', amount: sponsor.amount }); }
  if (ps && !ps.ticketsDone){ const f = E.seasonTicketForecast(st, u, 12); stix = { sold: f.sold, price: f.price, income: f.income }; assumed.push('tickets'); pending.push({ label: 'Season tickets', amount: f.income }); }
  const sold = stix? stix.sold : 0, holders = Math.round(sold*C.ST_HOLDER_WALKUP), pos = u.leaguePos || 8, played = (u.st && u.st.p) || 0;
  const capAt = (capacity, safety) => safety < C.SAFETY_RESTRICT_BELOW? Math.round(capacity*0.6) : capacity;
  const crowd = (away, capacity, safety) => { const raw = support*pf*(1 + 0.3*((8.5 - pos)/16))*(1 + 0.3*((away.prestige - u.prestige)/32)); return Math.min(capAt(capacity, safety), Math.max(500, sold, Math.round(raw/50)*50)); };
  const upkeep = cap => Math.round(cap*C.GROUND_COST_PER_SEAT);
  const WINRATE = 12/30, winBonus = sponsor && sponsor.type === 'perwin'? sponsor.perWin : 0;
  const limit = E.overdraftLimit(st, u), prize = E.prizeFor(d, pos), tv = C.TV[d];
  // ---- the whole season as the club stands today
  const homes = []; for (let w = 1; w <= W; w++){ const s = st.schedule[w - 1]; if (s.type !== 'league') continue; const f = st.fixtures[d][s.round].find(x => x.h === u.id || x.a === u.id); if (f && f.h === u.id) homes.push({ w, away: st.clubs[f.a] }); }
  const leagueWeeks = st.schedule.filter(s => s.type === 'league').length;
  const gateOf = (away, capacity, safety) => { const att = crowd(away, capacity, safety); return { att, gate: Math.round(Math.max(0, att - holders)*ticket) }; };
  const gates = homes.reduce((s, h) => s + gateOf(h.away, u.capacity, u.safety).gate, 0), avgCrowd = Math.round(homes.reduce((s, h) => s + gateOf(h.away, u.capacity, u.safety).att, 0)/Math.max(1, homes.length));
  const sponsorYear = !sponsor? 0 : sponsor.type === 'perwin'? Math.round(sponsor.perWin*WINRATE*leagueWeeks) : sponsor.amount;
  const income = [
    { k: 'gates', label: 'League gate receipts', amount: gates, note: `${homes.length} home matches, about ${E.fmt(avgCrowd)} a match at £${ticket}` + (holders? `, less season-ticket holders` : '') },
    { k: 'stix', label: 'Season tickets', amount: stix? stix.income : 0, note: stix? `${E.fmt(stix.sold)} sold at £${stix.price}` + (assumed.includes('tickets')? ' (not yet on sale: the usual offer assumed)' : '') : 'none sold' },
    { k: 'sponsor', label: 'Sponsorship', amount: sponsorYear, note: !sponsor? 'none signed' : sponsor.type === 'perwin'? `${sponsor.name}: £${E.fmt(sponsor.perWin)} a league win, counted at 2 wins in 5` : sponsor.name + (assumed.includes('sponsor')? ' (not yet signed: the first offer assumed)' : '') },
    { k: 'tv', label: 'Television money', amount: tv, note: 'paid at the end of the season' },
    { k: 'prize', label: 'League prize money', amount: prize, note: (played? `if you finish where you are now, ${ord(pos)}` : `at the place the table starts you, ${ord(pos)}`) + '; paid at the end of the season' } ];
  const turnover = income.reduce((s, x) => s + x.amount, 0);
  const costs = [
    { k: 'wages', label: 'Player wages, 42 weeks', amount: wage*W, note: `£${E.fmt(wage)} a week` },
    { k: 'summer', label: 'Player wages, summer', amount: wage*C.SUMMER_WEEKS, note: `${C.SUMMER_WEEKS} more weeks, paid in one sum at the end of the season` },
    { k: 'staff', label: 'Staff wages', amount: staff*W, note: `£${E.fmt(staff)} a week` },
    { k: 'youth', label: 'Youth team wages', amount: youth*W, note: youth? `£${E.fmt(youth)} a week` : 'no youth players' },
    { k: 'upkeep', label: 'Ground upkeep', amount: upkeep(u.capacity)*W, note: `£${E.fmt(upkeep(u.capacity))} a week` } ];
  const running = costs.reduce((s, x) => s + x.amount, 0);
  // ---- cash from today to the end of the summer, week by week, in the order the game settles a week
  let bal = u.balance, loanLeft = st.loan? st.loan.weeksLeft : 0, over = u.overdraftWeeks || 0, reach = null, sack = null; const weeks = []; let inGates = 0, inOther = 0, outRun = 0, outLoan = 0, interest = 0, nHome = 0, cupTies = [];
  for (const p of pending){ bal += p.amount; inOther += p.amount; }
  const nextCup = {}; for (let w = wk; w <= W; w++){ const s = st.schedule[w - 1]; if (s.type === 'cup' && nextCup[s.cup] === undefined) nextCup[s.cup] = w; }
  for (let w = wk; w <= W; w++){ const k = w - wk, s = st.schedule[w - 1]; const capacity = u.capacity + (u.build && k >= u.build.weeksLeft? u.build.seats : 0), safety = Math.max(0, u.safety - C.SAFETY_DECAY*k); let gate = 0, what = '';
    if (s.type === 'league'){ const f = st.fixtures[d][s.round].find(x => x.h === u.id || x.a === u.id); if (f && f.h === u.id){ gate = gateOf(st.clubs[f.a], capacity, safety).gate; nHome++; what = 'home to ' + st.clubs[f.a].short; } else if (f) what = 'away at ' + st.clubs[f.h].short; }
    else if (nextCup[s.cup] === w && st.cups && st.cups[s.cup]){ const def = C.CUPS[s.cup], t = (st.cups[s.cup].ties || []).find(x => x.h === u.id || x.a === u.id);
      if (t && s.round === 5){ gate = Math.round(def.finalAtt*def.finalTicket/2); what = def.name + ' final'; cupTies.push({ w, label: what, gate }); }
      else if (t && t.h === u.id){ gate = Math.round(crowd(st.clubs[t.a], capacity, safety)*ticket); what = def.short + ' home to ' + st.clubs[t.a].short; cupTies.push({ w, label: def.name + ', home to ' + st.clubs[t.a].short, gate }); }
      else if (t) what = def.short + ' away at ' + st.clubs[t.h].short; }
    bal += gate; inGates += gate;
    const run = wage + staff + youth + upkeep(capacity); bal -= run; outRun += run;
    const i = bal < 0? -Math.round(-bal*C.INTEREST_WEEKLY) : bal > 0? Math.round(bal*C.DEPOSIT_WEEKLY) : 0; bal += i; interest += i;
    if (loanLeft > 0){ bal -= st.loan.weekly; outLoan += st.loan.weekly; loanLeft--; }
    if (winBonus && s.type === 'league'){ const b = Math.round(winBonus*WINRATE); bal += b; inOther += b; }
    over = bal < -limit? over + 1 : 0; if (bal < -limit && reach === null) reach = w; if (over >= C.OVERDRAFT_SACK_WEEKS && sack === null) sack = w;
    weeks.push({ w, what, gate, run, interest: i, close: bal, beyond: bal < -limit }); }
  const clawPlace = sponsor && sponsor.type === 'bold' && (d === 4? pos >= 13 : pos >= 15), clawback = clawPlace? sponsor.clawback : 0;   // the sponsor's relegation clause, counted only if the club is in a place that triggers it today
  const afterLast = bal, summerWages = wage*C.SUMMER_WEEKS, closing = bal + prize + tv - summerWages - clawback;
  const lowest = weeks.reduce((m, x) => x.close < m.close? x : m, { w: 0, close: u.balance });
  return { season: st.season, week: wk, weeksLeft: W - wk + 1, wage, staff, youth, upkeep: upkeep(u.capacity), ticket, pos, played, limit, balance: u.balance, income, turnover, costs, running, operating: turnover - running,
    cash: { pending, inGates, nHome, inOther, cupTies, outRun, outLoan, interest, afterLast, prize, tv, summerWages, closing, clawback, lowest, reach, reachAtSummer: reach === null && closing < -limit, sack, over0: u.overdraftWeeks || 0, weeks },
    loan: st.loan? { weekly: st.loan.weekly, weeksLeft: st.loan.weeksLeft, afterSeason: loanLeft } : null, sponsor, assumed, build: u.build || null,
    notCounted: { liveTv: C.EVENT_TV[d], winBonus, promo: d > 1? C.PROMO_BONUS[d - 1] : 0, clawback: sponsor && sponsor.type === 'bold' && !clawPlace? sponsor.clawback : 0 } };
}
function ord(n){ const s = ['th', 'st', 'nd', 'rd'], v = n%100; return n + (s[(v - 20)%10] || s[v] || s[0]); }
// One-off movements of the present season, as far as the ledger still holds them.
const ONEOFF = [ [/^Bought /, 'Players bought'], [/^Sold /, 'Players sold'], [/^Signed .*\(free agent\)$/, 'Signing-on fees'], [/^Released /, 'Contracts paid up'], [/-seat stand$/, 'New stand'], [/^Ground safety work$/, 'Ground safety work'], [/^Academy grade/, 'Academy'],
  [/^Bank loan$/, 'Bank loan taken'], [/^Loan repayment$/, 'Loan repayments'], [/^Loan settled early$/, 'Loan settled early'], [/^Crowd trouble fine$/, 'Fines'], [/^(Floodlight repairs|Roof repairs|Drainage work|Turnstile repairs)$/, 'Repairs'] ];
const SUMMER = l => l.label === 'League prize money' || l.label === 'Television money' || l.label === 'Summer wages' || l.label === 'Promotion bonus' || / clawback$/.test(l.label);
function oneOffs(E, st, cap){ const u = st.clubs[st.userClub], L = u.ledger.filter(l => l.s === st.season), full = u.ledger.length < (cap || 200) || (u.ledger.length && u.ledger[0].s < st.season); const out = {}; let other = 0;
  for (const l of L){ const m = ONEOFF.find(x => x[0].test(l.label)); if (m){ const o = out[m[1]] || (out[m[1]] = { label: m[1], amount: 0, n: 0 }); o.amount += l.amount; o.n++; } }
  return { rows: ONEOFF.map(x => x[1]).filter((v, i, a) => a.indexOf(v) === i).map(k => out[k]).filter(Boolean), complete: full, since: L.length? L[0].w : st.week }; }
// The statement: the ledger gathered into weeks, worked back from today's balance so that it reconciles to the pound.
function statement(E, st, cap){ const u = st.clubs[st.userClub], L = u.ledger, CAP = cap || 200, W = E.CFG.WEEKS; const rows = [];
  for (const l of L){ const kind = l.w === W && SUMMER(l)? 'summer' : 'week'; const last = rows[rows.length - 1]; if (last && last.s === l.s && last.w === l.w && last.kind === kind) last.entries.push(l); else rows.push({ s: l.s, w: l.w, kind, entries: [l] }); }
  const lastRow = rows[rows.length - 1]; if (!lastRow || !(lastRow.s === st.season && lastRow.w === st.week && lastRow.kind === 'week')) rows.push({ s: st.season, w: st.week, kind: 'week', entries: [] });
  rows[rows.length - 1].current = true;
  let bal = u.balance; for (let i = rows.length - 1; i >= 0; i--){ const r = rows[i]; r.net = r.entries.reduce((s, l) => s + l.amount, 0); r.close = bal; r.open = bal - r.net; bal = r.open; }
  const truncated = L.length >= CAP; if (truncated && rows.length) rows[0].partial = true;
  return { rows, truncated, opening: rows.length? rows[0].open : u.balance, entries: L.length, cap: CAP, balance: u.balance }; }
root.QB5B = { forecast, statement, oneOffs, ord };
})(typeof window !== 'undefined'? window : globalThis);
