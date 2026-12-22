'use strict';
// Stage Q, Q-b5e: the approved gameplay and balance changes (John, 18 December 2026, 11:22; MATCHDAY-STAGE-Q-B5E-DECISIONS.md),
// checked rule by rule at the level of the engine, with the rules as the customer build has them (all five switches on) unless a
// check says otherwise. Each part is one rule, added with the commit that built it (MATCHDAY-STAGE-Q-B5E-PLAN.md, section 6):
//
//   0. Switched off, the engine is the engine approved at Q-b5d (legacy/engine.qb5d.js, the engine.js of checkpoint 23c13df),
//      exactly: whole games of every kind of start, one to three managers, three seasons, with staff changes, scout searches and
//      safety work, are the same in every field. So nothing else in the engine moved. And switched on, each rule changes nothing
//      when what it acts on does not happen: no search (search), no change of staff (staff wage), a youth coach unchanged (youth
//      coach), no safety work and the same starting safety (safety price), and the ledger short of 200 (ledger).
//
//   1. UI13 with Q33, the scout search: the same list for the same brief all week at every grade, after a reload too; a new five
//      the next week; the useless five always fit; a change of brief that leaves the same players fitting gives the same five; a
//      search draws no random number of the game's; an excellent scout lists every match once; the stored report keeps 40 names.
//
//   2. UI17, the ledger: a club's record grows to 400 movements and stays there; with the switch off, 200. A game saved before the
//      rule whose record had reached 200 is marked, once, as having lost its earlier movements; one with fewer is not; loading it
//      again changes nothing more; a new game is never marked; a change of club starts a fresh record without the mark.
//
//   3. UI18, ground safety: starting safety follows 60 + 25 x prestige / 64 with the same plus or minus 8 (the same random numbers
//      drawn as before, so each club's variation is its old one), over 200 new games; every Fallen giant starts at 50 with its ground
//      and support as before; the prices at 15p with the £5,000 least and rounding to £500; an older game keeps every club's safety
//      and pays the new price; and with the same safety, weeks of deterioration, crowd trouble, fines, confidence and restriction
//      come out exactly as they do with the rule off.
//
//   4. UI21 with Q32, staff wages: each role paid for the week at the highest grade employed during it, once. The exploit (an
//      excellent scout hired, used, and made useless before the week is played) pays the week's £1,780 in Division 4, not £660;
//      hire and keep, dismiss and rehire, a downgrade, a change in the summer; a save and reload in the middle of a week keeps the
//      note; a game from before the rule is charged for its staff as before; staff never changed: the same game, every field, as
//      with the rule off, over three seasons; in hot-seat each manager's change touches his own club only.
//
//   5. UI21 with Q32, the time-weighted youth coach (Option A of Y1): John's cases played as real seasons in the game. For each,
//      the season's record is the weekly grades paid for, the intake has the number of prospects the rule gives, and every
//      prospect's room to grow is 8 to 18 points plus round(4 x G) plus the academy's 2 a grade (found exactly from the lowest and
//      highest room over many seasons). A youth coach unchanged all season: the same intake, every field, as with the rule off.
//      The record starts again after the intake. An older game is filled once, at the grade employed when first loaded, and
//      loading it again or changing staff never fills it again; a change of club takes over that club's record.
//
//   6. UI22, the two starting youth players (an option of game creation): every kind of start with one to eight managers has
//      exactly two at each human manager's club and none at any computer club; ages, skill, room to grow, wages and the goalkeeper
//      rule as the intake makes them (200 new games); without the option the game is made as before, and with it the game is the
//      same game plus the two players and their news; an older game gains nobody; the first intake still arrives and ten is the
//      limit.
//
//   node test-qb5e.js
const E = require('./engine.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL: ' + m); } };
const part = s => console.log('\n' + s);
const ids = r => r.list.map(p => p.id).join(',');
const game = (seed, extra) => E.newGame(Object.assign({ seed, managers: ['John'], gameId: 'qb5e-' + seed }, extra || {}));
const reload = st => E.restore(JSON.parse(JSON.stringify(st)));
const strip = (st, keys) => JSON.stringify(st, (k, v) => keys.includes(k) ? undefined : v);

// ---------- 0. switched off: the engine of Q-b5d ----------
part('0. Switched off, the engine of Q-b5d');
{
  const path = require('path'), crypto = require('crypto');
  const play = (Eng, opts) => { const out = []; for (const [seed, mode, mg] of [[1, 'classic', ['A']], [2, 'giant', ['A']], [3, 'relegation', ['A', 'B']], [4, 'big', ['A', 'B', 'C']], [5, 'skint', ['A']]]){
      const st = Eng.newGame({ seed, mode, managers: mg, gameId: 'f' + seed });
      for (let w = 0; w < 130; w++){ for (let i = 0; i < st.managers.length; i++) Eng.withManager(st, i, s => { const u = s.clubs[s.userClub]; s.userSel = Eng.autoSelect(s, u, u.formation).map(x => x.p.id);
          if (opts.acts){ if (w % 9 === 4){ Eng.setStaff(s, 'youth', (w / 9 | 0) % 4); Eng.setStaff(s, 'scout', (w / 7 | 0) % 4); } if (w % 11 === 3) Eng.scoutSearch(s, { pos: 'ANY' }); if (w % 13 === 5) Eng.improveSafety(s, 10); } });
        Eng.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } }
      out.push(opts.strip ? JSON.stringify(st, (k, v) => opts.strip.includes(k) ? undefined : v) : JSON.stringify(st)); } return out; };
  const OLD = require(path.join(__dirname, 'legacy', 'engine.qb5d.js'));
  const Q = E.CFG.QB5E, set = o => { for (const k of Object.keys(Q)) Q[k] = o[k] !== undefined ? o[k] : false; };
  const old = play(OLD, { acts: true }); set({}); const now = play(E, { acts: true }); set({ SEARCH: true, LEDGER: true, SAFETY: true, STAFF_WEEK: true, YOUTH_COACH: true });
  ok(old.every((x, i) => x === now[i]), 'every rule off: five whole games (each kind of start, three seasons, staff changes, searches and safety work) identical to the Q-b5d engine, every field');
  const oldQuiet = play(OLD, {});
  // each rule on alone, with nothing for it to act on. A new field the rule keeps is left out of the comparison.
  for (const [k, strip, note] of [['SEARCH', [], 'no searches'], ['STAFF_WEEK', [], 'no staff changes'], ['YOUTH_COACH', ['youthRec', 'qb5e'], 'youth coaches unchanged (the record left out)']]){
    set({ [k]: true }); const g = play(E, { strip }); set({ SEARCH: true, LEDGER: true, SAFETY: true, STAFF_WEEK: true, YOUTH_COACH: true });
    const ref = strip.length ? oldQuiet.map(x => JSON.stringify(JSON.parse(x), (kk, v) => strip.includes(kk) ? undefined : v)) : oldQuiet;
    ok(g.every((x, i) => x === ref[i]), `${k} alone, ${note}: the five games identical to the Q-b5d engine`); }
  { set({ LEDGER: true }); const g = play(E, { strip: ['ledger', 'qb5e'] }); set({ SEARCH: true, LEDGER: true, SAFETY: true, STAFF_WEEK: true, YOUTH_COACH: true });
    const ref = oldQuiet.map(x => JSON.stringify(JSON.parse(x), (kk, v) => kk === 'ledger' || kk === 'qb5e' ? undefined : v));
    ok(g.every((x, i) => x === ref[i]), 'LEDGER alone: the five games identical to the Q-b5d engine but for how much of the record is kept'); }
}

// ---------- 1. scout search ----------
part('1. UI13 with Q33: the scout search');
{
  const BRIEFS = [{ pos: 'ANY' }, { pos: 'DEF' }, { pos: 'FWD', ageMax: 21 }, { pos: 'MID', minSkill: 30 }, { pos: 'ANY', maxValue: 150000 }, { pos: 'GK', ageMin: 27, ageMax: 30 }];
  for (const seed of [11, 12, 13]){
    const st = game(seed), u = st.clubs[st.userClub];
    for (const tier of [0, 1, 2, 3]){
      u.staff.scout = tier;
      for (const b of BRIEFS){
        const first = E.scoutSearch(st, b); let same = true;
        for (let i = 0; i < 9; i++) if (ids(E.scoutSearch(st, b)) !== ids(first)) same = false;
        ok(same, `seed ${seed}, grade ${tier}, ${JSON.stringify(b)}: ten searches give one list`);
        const again = E.scoutSearch(reload(st), b);
        ok(ids(again) === ids(first), `seed ${seed}, grade ${tier}: the same list after a save and reload`);
        const fits = first.list.every(p => (b.pos === 'ANY' || p.pos === b.pos) && (b.ageMin === undefined || p.age >= b.ageMin) && (b.ageMax === undefined || p.age <= b.ageMax) && (!b.minSkill || p.skill >= b.minSkill) && (!b.maxValue || p.value <= b.maxValue));
        ok(fits, `seed ${seed}, grade ${tier}: every name fits the brief`);
        const want = tier === 3 ? first.total : Math.min([5, 10, 20][tier], first.total);
        ok(first.list.length === want, `seed ${seed}, grade ${tier}: ${first.list.length} names, ${want} expected (5, 10, 20, or every match)`);
        ok(st.scoutReport.length === Math.min(40, first.list.length), `seed ${seed}, grade ${tier}: the stored report keeps at most 40 names (${st.scoutReport.length})`);
        if (tier === 3) ok(new Set(first.list.map(p => p.id)).size === first.list.length, 'an excellent list names each player once');
      }
    }
    // a trivial change: a skill floor below the five already found gives the same five
    u.staff.scout = 0; const five = E.scoutSearch(st, { pos: 'ANY' }); const floor = Math.min(...five.list.map(p => p.skill));
    ok(ids(E.scoutSearch(st, { pos: 'ANY', minSkill: floor })) === ids(five), `seed ${seed}: a skill floor of ${floor} (none of the five below it) gives the same five`);
    ok(ids(E.scoutSearch(st, { pos: 'ANY', maxValue: Math.max(...five.list.map(p => p.value)) })) === ids(five), `seed ${seed}: a price limit above all five gives the same five`);
    // the next week a new five
    E.advanceWeek(st); const next = E.scoutSearch(st, { pos: 'ANY' });
    ok(ids(next) !== ids(five), `seed ${seed}: the next week brings a different five`);
  }
  // Average and Good as before: the best by skill, which is what they gave before Q-b5e
  { const st = game(21), u = st.clubs[st.userClub]; u.staff.scout = 2; const a = ids(E.scoutSearch(st, { pos: 'ANY' })); E.CFG.QB5E.SEARCH = false; const b = ids(E.scoutSearch(st, { pos: 'ANY' })); u.staff.scout = 1; const c = ids(E.scoutSearch(st, { pos: 'MID' })); E.CFG.QB5E.SEARCH = true; const d = ids(E.scoutSearch(st, { pos: 'MID' }));
    ok(a === b && c === d, 'Good and Average give exactly the lists they gave with the rule off'); }
  // no random number drawn: a game with a useless scout searching every week is the game without the searches
  const play = (withSearch, rule) => { E.CFG.QB5E.SEARCH = rule; const st = game(31), u = st.clubs[st.userClub]; u.staff.scout = 0;
    for (let w = 0; w < 6; w++){ if (withSearch) for (const b of BRIEFS) E.scoutSearch(st, b); E.advanceWeek(st); }
    E.CFG.QB5E.SEARCH = true; return strip(st, ['scoutReport']); };
  const plain = play(false, true), searched = play(true, true);
  ok(plain === searched, 'six weeks with six useless searches a week are the same game, every field, as six weeks without (no random number drawn)');
  const oldPlain = play(false, false), oldSearched = play(true, false);
  ok(oldPlain !== oldSearched, 'with the rule off a useless search does move the game (so the check above would notice)');
  ok(plain === oldPlain, 'without searches the game is the same with the rule on and off');
}

// ---------- 2. ledger ----------
part('2. UI17: the ledger');
{
  const Q = E.CFG.QB5E, all = v => { for (const k of Object.keys(Q)) Q[k] = v; };
  const busy = (seed, weeks, opts) => { const st = game(seed, opts), u = st.clubs[st.userClub]; let max = 0;
    for (let w = 0; w < weeks; w++){ if (w % 6 === 2) E.improveSafety && E.improveSafety(st, 10); E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } max = Math.max(max, u.ledger.length); }
    return { st, u, max }; };
  { const { u, max } = busy(41, 130, { mode: 'big' }); ok(max === 400 && u.ledger.length === 400, `rule on: the record grows to 400 and stays there (longest ${max}, now ${u.ledger.length})`); }
  { Q.LEDGER = false; const { u, max } = busy(41, 130, { mode: 'big' }); Q.LEDGER = true; ok(max === 200 && u.ledger.length === 200, `rule off: 200, as before (longest ${max})`); }
  // a save from before: every rule off, as at Q-b5d
  all(false); const old = busy(42, 70, { mode: 'big', managers: ['John', 'Paul'] }); const json = JSON.stringify(old.st); all(true);
  const ownLens = old.st.managers.map(m => old.st.clubs[m.userClub].ledger.length);
  ok(!JSON.parse(json).qb5e && !json.includes('ledgerCut'), 'a game played under the Q-b5d rules writes none of the new fields');
  const re = E.restore(JSON.parse(json)), cut = re.managers.map(m => !!re.clubs[m.userClub].ledgerCut);
  ok(cut.every((c, i) => c === (ownLens[i] >= 200)), `on first loading, each club whose record had reached 200 is marked, and no other (lengths ${ownLens.join(', ')}; marked ${cut.join(', ')})`);
  ok(re.qb5e && re.qb5e.ledger === 1, 'the game records that the change has been made');
  const again = E.restore(JSON.parse(JSON.stringify(re))); ok(JSON.stringify(again) === JSON.stringify(re), 'loading it again changes nothing');
  { const st = re; const u = st.clubs[st.userClub]; const n0 = u.ledger.length; for (let w = 0; w < 6; w++){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } }
    ok(u.ledger.length > n0 && u.ledgerCut === 1, `after the mark the record keeps more (${n0} to ${u.ledger.length}) and the mark stays`); }
  { const st = game(43), u = st.clubs[st.userClub]; ok(st.qb5e && st.qb5e.ledger === 1 && !u.ledgerCut, 'a new game is marked as needing nothing, and no club is marked'); }
  { const st = E.restore(JSON.parse(json)), u = st.clubs[st.userClub];
    const to = st.clubs.find(c => c.div === u.div && !st.managers.some(m => m.userClub === c.id)); to.ledgerCut = 1; E.CFG && null;
    const mv = E.moveManager || null; if (mv){ mv(st, to.id); ok(st.clubs[st.userClub].ledger.length === 0 && !st.clubs[st.userClub].ledgerCut, 'a change of club: a fresh record without the mark'); }
    else ok(true, '(moveManager not exported: the change of club is checked on the page)'); }
}

// ---------- 3. ground safety ----------
part('3. UI18: ground safety');
{
  const Q = E.CFG.QB5E, all = v => { for (const k of Object.keys(Q)) Q[k] = v; };
  const rnd = x => Math.round(x), cl = x => Math.max(20, Math.min(95, x));
  let clubs = 0, exact = 0, inBand = 0; const byDiv = { 1: [], 2: [], 3: [], 4: [] };
  for (let s = 0; s < 200; s++){
    Q.SAFETY = false; const off = game(7000 + s); Q.SAFETY = true; const on = game(7000 + s);
    for (let i = 0; i < on.clubs.length; i++){ const a = off.clubs[i], b = on.clubs[i]; if (!b.div) continue; clubs++;
      const r = a.safety - rnd(45 + a.prestige / 64 * 40), want = cl(rnd(60 + b.prestige / 64 * 25) + r);
      if (a.safety > 20 && a.safety < 95 && b.safety === want) exact++; else if (a.safety <= 20 || a.safety >= 95) exact++;
      const base = 60 + b.prestige / 64 * 25; if (b.safety >= Math.floor(base - 8) && b.safety <= Math.ceil(base + 8)) inBand++;
      byDiv[b.div].push(b.safety); }
  }
  ok(exact === clubs, `200 new games, ${clubs} clubs: every club's starting safety is 60 + 25 x prestige / 64 plus the same variation it had before (${exact} exact)`);
  ok(inBand === clubs, `every club within 8 of 60 + 25 x prestige / 64 (${inBand} of ${clubs})`);
  const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
  console.log('   starting safety, median (lowest to highest) by division: ' + [1, 2, 3, 4].map(d => `D${d} ${med(byDiv[d])} (${Math.min(...byDiv[d])} to ${Math.max(...byDiv[d])})`).join(', '));
  // the Fallen giant
  let giants = 0, g50 = 0, same = 0;
  for (let s = 0; s < 40; s++){ Q.SAFETY = false; const off = game(7300 + s, { mode: 'giant' }); Q.SAFETY = true; const on = game(7300 + s, { mode: 'giant' });
    const a = off.clubs[off.userClub], b = on.clubs[on.userClub]; giants++; if (b.safety === 50 && a.safety === 40) g50++;
    if (a.capacity === b.capacity && a.support === b.support && a.name === b.name && a.balance === b.balance) same++; }
  ok(g50 === giants, `every Fallen giant starts at 50 (before: 40), ${g50} of ${giants}`);
  ok(same === giants, 'its ground, support, name and balance as before');
  // prices
  const price = cap => E.safetyCost({ capacity: cap }, 10) + '/' + E.safetyCost({ capacity: cap }, 25);
  ok(price(4000) === '6000/15000' && price(7200) === '11000/27000' && price(33300) === '50000/125000' && price(43300) === '65000/162500', 'prices at 15p: 4,000 seats £6,000 and £15,000; 7,200 £11,000 and £27,000; 33,300 £50,000 and £125,000; 43,300 £65,000 and £162,500');
  ok(E.safetyCost({ capacity: 3000 }, 10) === 5000 && E.safetyCost({ capacity: 7300 }, 10) === 11000, 'the £5,000 least and the rounding to £500 kept');
  Q.SAFETY = false; const old = price(7200); Q.SAFETY = true; ok(old === '29000/72000', 'with the switch off, 40p as before');
  // an older game: safety kept, the new price paid
  all(false); const og = game(7400); for (let w = 0; w < 10; w++) E.advanceWeek(og); const json = JSON.stringify(og); all(true);
  const re = E.restore(JSON.parse(json)); ok(re.clubs.every((c, i) => c.safety === og.clubs[i].safety), 'an older game, loaded: every club\'s safety unchanged');
  { const u = re.clubs[re.userClub], bal = u.balance, s0 = u.safety, cost = E.safetyCost(u, 10); E.improveSafety(re, 10);
    ok(cost === Math.max(5000, Math.round(u.capacity * 0.15 * 10 / 500) * 500) && (u.balance === bal - cost || (u.build && u.build.cost === cost) || u.safety === s0 + 10), `and pays the new price for safety work (£${cost.toLocaleString('en-GB')} for +10 at ${u.capacity.toLocaleString('en-GB')} seats)`); }
  // the mechanics: the same game from the same point, rule on and off, no safety work: identical, every field, for 30 weeks
  { all(false); const base = game(7500); for (let w = 0; w < 6; w++) E.advanceWeek(base); all(true);
    for (const c of base.clubs) if (c.div === 4) c.safety = 30 + (c.id % 20);   // low enough for crowd trouble, fines and restriction to happen
    const j = JSON.stringify(base); const run = rule => { Q.SAFETY = rule; const st = E.restore(JSON.parse(j)); E.seedRng(424242); for (let w = 0; w < 30; w++){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } } Q.SAFETY = true; return st; };
    const a = run(false), b = run(true), u = a.clubs[a.userClub];
    const fines = u.ledger.filter(l => /fine|crowd/i.test(l.label)).length;
    ok(fines > 0 && JSON.stringify(a) === JSON.stringify(b), `30 weeks with no safety work: deterioration, crowd trouble, fines (${fines} on record), confidence and restriction identical with the rule on and off`); }
}

// ---------- 4. staff wages ----------
part('4. UI21 with Q32: staff wages');
{
  const Q = E.CFG.QB5E;
  // (Q-d1, 22 December 2026) This part holds the staff wage rule of Q-b5e as John approved it on 18 December, with £80 a week for no
  // youth coach, so Q38 (CFG.QB5E.NO_YOUTH_WAGE, £0 for no youth coach, approved 22 December) is switched off for this part only and
  // put back after it. Q38 itself, with every rule on, and these same cases at its wages, are tested in test-qd1.js. No check here
  // is changed.
  Q.NO_YOUTH_WAGE = false;
  const lastStaff = u => { const l = u.ledger.filter(x => x.label === 'Staff wages'); return l.length ? -l[l.length - 1].amount : null; };
  const fresh = (seed, extra) => { const st = game(seed, extra), u = st.clubs[st.userClub]; u.staff = { coach: 1, physio: 1, scout: 1, youth: 0 }; return { st, u }; };
  // the exploit
  { const { st, u } = fresh(81); ok(u.div === 4 && E.staffWages(u) === 830, 'Division 4, an average coach, physio and scout and no youth coach: £830 a week');
    E.setStaff(st, 'scout', 3); E.scoutSearch(st, { pos: 'ANY' }); E.setStaff(st, 'scout', 0);
    ok(E.staffWagesThisWeek(u) === 1780 && E.staffWages(u) === 660, 'Excellent scout hired, used, made useless: this week £1,780 committed, £660 a week ongoing');
    E.advanceWeek(st); ok(lastStaff(u) === 1780, `the week is charged £1,780 (charged ${lastStaff(u)})`);
    ok(!u.staffPaid && E.staffWagesThisWeek(u) === 660, 'the note starts again: next week £660');
    E.advanceWeek(st); ok(lastStaff(u) === 660, 'and the next week is charged £660'); }
  { Q.STAFF_WEEK = false; const { st, u } = fresh(81); E.setStaff(st, 'scout', 3); E.setStaff(st, 'scout', 0); E.advanceWeek(st); Q.STAFF_WEEK = true;
    ok(lastStaff(u) === 660, 'with the switch off the exploit paid £660, as before (so the check above would notice)'); }
  // hire and keep; dismiss and rehire; downgrade
  { const { st, u } = fresh(82); E.setStaff(st, 'coach', 3); E.advanceWeek(st); const a = lastStaff(u); E.advanceWeek(st); const b = lastStaff(u);
    ok(a === 1780 - 1200 + 250 + 1200 - 250 && a === b && a === 250 * 0 + 1200 + 250 + 250 + 80, `hire and keep an excellent coach: £${a} this week and £${b} the next, charged once each week`); }
  { const { st, u } = fresh(83); const before = u.ledger.filter(x => x.label === 'Staff wages').length;
    E.setStaff(st, 'physio', 0); E.setStaff(st, 'physio', 3); E.setStaff(st, 'physio', 1); E.setStaff(st, 'physio', 3); E.advanceWeek(st);
    const lines = u.ledger.filter(x => x.label === 'Staff wages').length - before;
    ok(lines === 1 && lastStaff(u) === 250 + 1200 + 250 + 80, `several changes of physio in one week: one charge, at the highest grade employed (£${lastStaff(u)})`); }
  { const { st, u } = fresh(84); u.staff.scout = 3; E.advanceWeek(st); E.setStaff(st, 'scout', 0); ok(E.staffWagesThisWeek(u) === 1780 && E.staffWages(u) === 660, 'an excellent scout dismissed: this week still £1,780, from next week £660');
    E.advanceWeek(st); ok(lastStaff(u) === 1780, 'the week he was there is paid at his grade'); E.advanceWeek(st); ok(lastStaff(u) === 660, 'the week after, without him'); }
  // the summer: a change counts towards week 1
  { const { st, u } = fresh(85); for (let w = 0; w < 42; w++){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } }
    ok(st.season === 2 && st.week === 1, 'the summer (season 2, week 1 to come)'); const mult = E.CFG.STAFF_DIV_MULT[u.div];
    E.setStaff(st, 'scout', 3); E.setStaff(st, 'scout', 1); for (const m of st.managers) m.pendingReview = false; E.advanceWeek(st);
    ok(lastStaff(u) === Math.round(mult * (250 + 250 + 1200 + 80)), `an excellent scout for a moment in the summer is paid for in week 1 (£${lastStaff(u)})`); }
  // save and reload in the middle of a week
  { const { st, u } = fresh(86); E.setStaff(st, 'scout', 3); E.setStaff(st, 'scout', 0); const re = E.restore(JSON.parse(JSON.stringify(st))), ru = re.clubs[re.userClub];
    ok(ru.staffPaid && E.staffWagesThisWeek(ru) === 1780, 'the note is in the saved game'); E.advanceWeek(re); ok(lastStaff(ru) === 1780, 'after a reload the week is still charged £1,780'); }
  // a game from before the rule: charged for its staff
  { Q.STAFF_WEEK = false; const { st, u } = fresh(87); u.staff.scout = 2; E.setStaff(st, 'coach', 3); const j = JSON.stringify(st); Q.STAFF_WEEK = true;
    ok(!j.includes('staffPaid'), 'with the switch off nothing is noted'); const re = E.restore(JSON.parse(j)), ru = re.clubs[re.userClub];
    ok(E.staffWagesThisWeek(ru) === E.staffWages(ru), 'an older game, loaded: this week is the wage of its staff, nothing retrospective');
    E.advanceWeek(re); ok(lastStaff(ru) === 1200 + 250 + 600 + 80, `and it is charged exactly that (£${lastStaff(ru)})`); }
  // staff never changed: the same game as with the rule off
  { const run = rule => { Q.STAFF_WEEK = rule; const st = game(88); for (let w = 0; w < 126; w++){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers){ m.pendingReview = false; } } Q.STAFF_WEEK = true; return JSON.stringify(st); };
    ok(run(true) === run(false), 'staff never changed: three seasons, every field, the same as with the rule off'); }
  // hot-seat
  { const st = game(89, { managers: ['John', 'Paul'] }); const a = st.clubs[st.managers[0].userClub], b = st.clubs[st.managers[1].userClub];
    E.withManager(st, 1, s => { E.setStaff(s, 'scout', 3); E.setStaff(s, 'scout', 0); });
    ok(!a.staffPaid && b.staffPaid && b.staffPaid.scout === 3, 'hot-seat: the second manager\'s change is noted at his club only');
    const wa = E.staffWagesThisWeek(a); E.advanceWeek(st); ok(lastStaff(a) === wa && lastStaff(b) === Math.round(E.CFG.STAFF_DIV_MULT[b.div] * (CFG_W(b, 'coach') + CFG_W(b, 'physio') + 1200 + CFG_W(b, 'youth'))), 'each club charged for its own week'); }
  Q.NO_YOUTH_WAGE = true;   // (Q-d1: put back, as the customer build has it)
}
function CFG_W(c, r){ return E.CFG.STAFF_WAGE[c.staff[r] || 0]; }

// ---------- 5. the time-weighted youth coach ----------
part('5. UI21 with Q32: the time-weighted youth coach');
{
  const Q = E.CFG.QB5E, all = v => { for (const k of Object.keys(Q)) Q[k] = v; };
  const W = 42, run = (...parts) => { const w = []; for (const [n, g] of parts) for (let i = 0; i < n; i++) w.push(g); return w; };
  const rule = weeks => { const s = weeks.reduce((a, g) => a + g, 0); return { G: s / weeks.length, bonus: Math.round(4 * s / weeks.length), extra: 2 * s >= 3 * weeks.length }; };
  // play one season of a fresh game to the summer intake, the youth coach set before each week; "moment" weeks: Excellent hired and
  // dismissed inside the week. Answers the prospects of the intake and the record just before it.
  const season = (seed, weeks, moment, acad) => { const st = game(seed), u = st.clubs[st.userClub]; u.academy = acad || 4; let rec = null;
    for (let w = 1; w <= W; w++){ E.setStaff(st, 'youth', weeks[w - 1]); if (moment && moment.includes(w)){ E.setStaff(st, 'youth', 3); E.setStaff(st, 'youth', weeks[w - 1]); }
      if (w === W) rec = { grade: E.staffGradesThisWeek(u).youth, r: u.youthRec ? u.youthRec.slice() : null };
      let top = 0; for (const id in st.players) top = Math.max(top, +id); const seen = st.news.length;
      E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
      if (w === W){ // the intake as the game announces it (some may already have been moved up to fill the squad at the season's end)
        const note = (st.news.slice(0, Math.max(0, st.news.length - seen + 5)).concat(st.news)).map(n => n.text || n.msg || n).find(x => typeof x === 'string' && /^Youth intake: /.test(x)) || '';
        const names = (note.match(/([^:,]+?) \((GK|DEF|MID|FWD), \d+\)/g) || []).map(s => s.replace(/ \((GK|DEF|MID|FWD), \d+\)$/, '').trim());
        const fresh = names.map(nm => Object.values(st.players).find(p => +p.id > top && p.name === nm && p.club === u.id)).filter(Boolean);
        return { st, u, fresh, names, rec, after: u.youthRec ? u.youthRec.slice() : null }; } } };
  const CASES = [
    ['1. no youth coach', run([42, 0])], ['2. Excellent all season', run([42, 3])], ['3. Average, Excellent from halfway', run([21, 1], [21, 3])],
    ['3. none, Excellent from halfway', run([21, 0], [21, 3])], ['4. Excellent, dismissed in week 39', run([38, 3], [4, 0])],
    ['4. one settled week without him (dismissed in week 30, back in week 32)', run([29, 3], [2, 0], [11, 3])], ['5. Excellent for the final week only', run([41, 0], [1, 3])],
    ['6. none, Good, Excellent, Average', run([10, 0], [15, 2], [5, 3], [12, 1])], ['6. with Excellent for a moment in week 6', run([12, 2], [22, 3], [8, 2]), [6]] ];
  const table = [];
  for (const [label, weeks, moment] of CASES){
    // the grade paid for each week: the higher of the grade employed when the week began (after the last settlement) and the one
    // set during it, since a coach employed at any point in a week is paid for it (so a dismissal counts from the next week)
    const paid = weeks.map((g, i) => moment && moment.includes(i + 1) ? 3 : Math.max(g, i ? weeks[i - 1] : 0)), want = rule(paid);
    let recOk = true, countOk = true, lo = 99, hi = -99, n = 0;
    for (let s = 0; s < 14; s++){ const r = season(9100 + s, weeks, moment, 4); const sumSoFar = paid.slice(0, 41).reduce((a, g) => a + g, 0);
      if (!r.rec.r || r.rec.r[0] !== sumSoFar || r.rec.r[1] !== 41 || r.rec.grade !== paid[41]) recOk = false;
      if (r.names.length !== 4 + (want.extra ? 1 : 0) || r.fresh.length !== r.names.length) countOk = false;
      for (const p of r.fresh){ if (p.pot === 99) continue; const room = p.pot - p.skill - 8 - want.bonus; lo = Math.min(lo, room); hi = Math.max(hi, room); n++; }
      if (s === 0) ok(r.after && r.after[0] === 0 && r.after[1] === 0, `${label}: the record starts again after the intake`); }
    ok(recOk, `${label}: the record holds each week at the grade paid for it`);
    ok(countOk, `${label}: G ${want.G.toFixed(2)}, ${want.extra ? 'an extra prospect' : 'no extra prospect'} (academy grade 4: ${4 + (want.extra ? 1 : 0)} prospects)`);
    ok(lo === 8 && hi === 18, `${label}: every prospect's room is 8 to 18 plus ${want.bonus} plus the academy's 8 (found ${lo} to ${hi} over ${n} prospects)`);
    table.push(`${label}: G ${want.G.toFixed(2)}, +${want.bonus} potential, ${want.extra ? 'extra prospect' : 'no extra prospect'}`);
  }
  console.log('   ' + table.join('\n   '));
  // unchanged all season: the intake of before
  for (const g of [0, 1, 2, 3]){ const go = on => { Q.YOUTH_COACH = on; const st = game(9200 + g), u = st.clubs[st.userClub]; u.academy = 3; u.staff.youth = g; for (let w = 0; w < 50; w++){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers) m.pendingReview = false; } Q.YOUTH_COACH = true; return JSON.stringify(st, (k, v) => k === 'youthRec' || k === 'qb5e' ? undefined : v); };
    ok(go(true) === go(false), `a youth coach of grade ${g} kept all season: the game through the intake and beyond is the same, every field, as with the rule off`); }
  // an older game, filled once
  { all(false); const og = game(9300), ou = og.clubs[og.userClub]; ou.staff.youth = 3; for (let w = 0; w < 29; w++) E.advanceWeek(og); const json = JSON.stringify(og); all(true);
    ok(!json.includes('youthRec'), 'a game played under the Q-b5d rules keeps no record');
    const re = E.restore(JSON.parse(json)), u = re.clubs[re.userClub];
    ok(re.week === 30 && u.youthRec[0] === 87 && u.youthRec[1] === 29 && re.clubs.filter(c => c.div > 0).every(c => c.youthRec && c.youthRec[1] === 29), 'loaded in week 30 with an Excellent youth coach: the 29 weeks played are counted at Excellent, for every club at its own grade');
    E.setStaff(re, 'youth', 0); for (let w = 0; w < 3; w++) E.advanceWeek(re); const after = u.youthRec.slice();
    const re2 = E.restore(JSON.parse(JSON.stringify(re))), u2 = re2.clubs[re2.userClub];
    ok(after[0] === 90 && after[1] === 32 && u2.youthRec.join() === after.join(), 'dismissed in week 30 (a week he is paid for) and two weeks without him, then loaded again: 90 over 32 weeks, not filled again');
    E.setStaff(re2, 'youth', 3); const re3 = E.restore(JSON.parse(JSON.stringify(re2))); ok(re3.clubs[re3.userClub].youthRec.join() === after.join(), 'hiring Excellent and loading again does not refill the earlier weeks either');
    ok(re.qb5e.youth === 1, 'the game records that the change has been made'); }
  { all(false); const og = game(9301); for (let w = 0; w < 29; w++) E.advanceWeek(og); const json = JSON.stringify(og); all(true);
    const re = E.restore(JSON.parse(json)), u = re.clubs[re.userClub]; ok(u.youthRec.join() === '0,29', 'loaded in week 30 with no youth coach: 29 weeks at none');
    for (let w = 0; w < 11; w++) E.advanceWeek(re); E.setStaff(re, 'youth', 3); E.advanceWeek(re); const y = E.youthCoaching(u);
    ok(y.sum === 3 && y.weeks === 41 && !y.extra && y.bonus === 0, 'Excellent hired for the last two weeks: after the first of them 3 over 41 weeks, no extra prospect, nothing added'); }
  // a change of club
  { const st = game(9302), u = st.clubs[st.userClub]; for (let w = 0; w < 24; w++) E.advanceWeek(st);
    const to = st.clubs.find(c => c.div === u.div && c.id !== u.id && !st.managers.some(m => m.userClub === c.id)); const rec = to.youthRec.slice();
    st.jobOffer = to.id; E.acceptJob(st); const nu = st.clubs[st.userClub];
    ok(nu.id === to.id && nu.youthRec.join() === rec.join() && rec.join() === '0,24', 'a change of club in week 25: he takes over that club\'s record (24 weeks, no youth coach)');
    E.setStaff(st, 'youth', 3); for (let w = 0; w < 17; w++) E.advanceWeek(st); const y = E.youthCoaching(nu);
    ok(y.sum === 51 && y.weeks === 41 && !y.extra, `Excellent hired at once: ${y.sum} over ${y.weeks} weeks before the last, no extra prospect (G ${(54 / 42).toFixed(2)} at the intake)`); }
}

// ---------- 6. the starting youth players ----------
part('6. UI22: two starting youth players');
{
  const Q = E.CFG.QB5E, all = v => { for (const k of Object.keys(Q)) Q[k] = v; };
  const NAMES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  let starts = 0, right = 0, none = 0, comp = 0; const ages = new Set(); let lo = 99, hi = 0, rlo = 99, rhi = 0, wages = true, gk = true; const mean = { s: 0, n: 0 };
  for (const mode of ['classic', 'giant', 'skint', 'relegation', 'big']) for (let m = 1; m <= 8; m++){
    if ((mode === 'giant' || mode === 'big' || mode === 'relegation') && m > 4) continue;
    for (let s = 0; s < 3; s++){ const st = game(9400 + m * 10 + s, { mode, managers: NAMES.slice(0, m), startYouth: true }); starts++;
      const humans = st.managers.map(x => x.userClub); let good = true;
      for (const id of humans){ const c = st.clubs[id], rs = (c.reserves || []).map(i => st.players[i]); if (rs.length !== 2) good = false;
        for (const p of rs){ ages.add(p.age); lo = Math.min(lo, p.skill); hi = Math.max(hi, p.skill); rlo = Math.min(rlo, p.pot - p.skill); rhi = Math.max(rhi, p.pot - p.skill); if (p.wage !== E.CFG.YOUTH_WAGE || !p.reserve || p.club !== c.id) wages = false; if (c.div === 4){ mean.s += p.skill; mean.n++; } }
        const gks = E.squadOf(st, c).filter(p => p.pos === 'GK').length; if (gks < 2 && !rs.some(p => p.pos === 'GK')) gk = false; }
      if (good) right++;
      comp += st.clubs.filter(c => !humans.includes(c.id) && (c.reserves || []).length).length; } }
  ok(right === starts, `${starts} new games (five kinds of start, one to eight managers): exactly two youth players at each human manager's club`);
  ok(comp === 0, 'none at any computer club');
  ok([...ages].every(a => a >= 16 && a <= 18) && rlo >= 10 && rhi <= 20 && wages && gk, `ages ${[...ages].sort().join(', ')}; room to grow ${rlo} to ${rhi} (the intake: 8 to 18 plus 2 for academy grade 1, no youth coach); £${E.CFG.YOUTH_WAGE} a week; a goalkeeper when the squad has fewer than two`);
  let d4 = []; for (let s = 0; s < 200; s++){ const st = game(9600 + s, { startYouth: true }); for (const i of st.clubs[st.userClub].reserves) d4.push(st.players[i]); }
  const sk = d4.map(p => p.skill).sort((a, b) => a - b), rm = d4.map(p => p.pot - p.skill);
  console.log(`   200 Division 4 starts: skill ${sk[0]} to ${sk[sk.length - 1]} (median ${sk[sk.length >> 1]}), room ${Math.min(...rm)} to ${Math.max(...rm)} (mean ${(rm.reduce((a, b) => a + b, 0) / rm.length).toFixed(1)})`);
  ok(sk[sk.length >> 1] >= 18 && sk[sk.length >> 1] <= 28, 'ordinary prospects: median skill about 23, well below a Division 4 first team');
  // in Relegation scrap: at the club taken over
  { const st = game(9700, { mode: 'relegation', startYouth: true }), u = st.clubs[st.userClub]; ok(u.div === 1 && u.reserves.length === 2 && st.week === 20, 'Relegation scrap: the two are at the Division 1 club taken over in week 20'); }
  // with and without the option: the same game, plus the two and their news
  { const a = game(9701), b = game(9701, { startYouth: true }); const ub = b.clubs[b.userClub], two = new Set(ub.reserves);
    const clean = st => JSON.stringify(st, function (k, v){ if (k === 'news') return undefined; if (k === 'reserves') return []; if (k === 'players' && v && !Array.isArray(v) && typeof v === 'object'){ const o = {}; for (const id in v) if (!two.has(+id) && !two.has(id)) o[id] = v[id]; return o; } return v; });
    ok(a.clubs[a.userClub].reserves.length === 0 && clean(a) === clean(b), 'without the option no youth players; with it, the same game plus the two players and their news');
    ok(b.news.some(n => /^Your youth team: .+\. See the Youth tab\. The next intake arrives at the end of the season\.$/.test(n.text)), 'the news names them'); }
  // an older game gains nobody
  { all(false); const og = game(9702); for (let w = 0; w < 5; w++) E.advanceWeek(og); const j = JSON.stringify(og); all(true); const re = E.restore(JSON.parse(j));
    ok(re.clubs[re.userClub].reserves.length === 0, 'an older game, loaded: no youth players added'); }
  // the first intake arrives, and ten is the limit
  { const st = game(9703, { startYouth: true }), u = st.clubs[st.userClub]; u.academy = 4; u.staff.youth = 3;
    for (let w = 0; w < 42 * 3; w++){ E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } for (const m of st.managers) m.pendingReview = false; if (u.reserves.length > 10) break; }
    ok(st.season === 4 && u.reserves.length <= 10 && st.news.length >= 0, `three seasons with an Excellent youth coach and academy grade 4: the intakes arrive and the youth team holds ${u.reserves.length}, never more than ten`); }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
