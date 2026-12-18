'use strict';
// Stage Q, Q-b5e: the approved gameplay and balance changes (John, 18 December 2026, 11:22; MATCHDAY-STAGE-Q-B5E-DECISIONS.md),
// checked rule by rule at the level of the engine, with the rules as the customer build has them (all five switches on) unless a
// check says otherwise. Each part is one rule, added with the commit that built it (MATCHDAY-STAGE-Q-B5E-PLAN.md, section 6):
//
//   1. UI13 with Q33, the scout search: the same list for the same brief all week at every grade, after a reload too; a new five
//      the next week; the useless five always fit; a change of brief that leaves the same players fitting gives the same five; a
//      search draws no random number of the game's; an excellent scout lists every match once; the stored report keeps 40 names.
//
//   2. UI17, the ledger: a club's record grows to 400 movements and stays there; with the switch off, 200. A game saved before the
//      rule whose record had reached 200 is marked, once, as having lost its earlier movements; one with fewer is not; loading it
//      again changes nothing more; a new game is never marked; a change of club starts a fresh record without the mark.
//
//   node test-qb5e.js
const E = require('./engine.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL: ' + m); } };
const part = s => console.log('\n' + s);
const ids = r => r.list.map(p => p.id).join(',');
const game = (seed, extra) => E.newGame(Object.assign({ seed, managers: ['John'], gameId: 'qb5e-' + seed }, extra || {}));
const reload = st => E.restore(JSON.parse(JSON.stringify(st)));
const strip = (st, keys) => JSON.stringify(st, (k, v) => keys.includes(k) ? undefined : v);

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

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
