'use strict';
// Stage Q, Q-b5e: the screens of the approved gameplay and balance changes (John, 18 December 2026, 11:22), in the customer build
// with the rules as it has them. Each part is one rule, added with the commit that built it:
//
//   1. UI13: the scout's words at each grade; an excellent scout's list 40 to a page with Previous and Next, every match once across
//      the pages; once the scout is no longer excellent only the first 40 stay (the names the stored report holds), so the further
//      pages cannot be reached after a downgrade.
//
//   2. UI17: the statement with 400 movements kept, over three seasons of a busy club: every row is a week of the record, each close
//      is the previous close plus its movement, the top row ends on the balance; once the record is full the oldest week is partial
//      and the statement says the game keeps 400. A game saved under the old limit with a full record of 200, loaded now: it says
//      earlier weeks are not on record and why, its oldest week is partial, and the record then grows past 200. A game whose record
//      had not reached 200 shows its whole history from the opening balance.
//
//   3. UI18: the Ground screen prices safety work at 15p a seat a point, with the £5,000 least, and the work charges that price.
//
//   node test-qb5e-ui.js
const { boot } = require('./harness.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c){ pass++; if (process.env.SM91_VERBOSE) console.log('ok   ', m); } else { fail++; console.log('FAIL', m); } };
require('child_process').execSync('python3 build.py', { cwd: __dirname, stdio: 'ignore' });
const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
const q = (H, s) => Array.from(H.d.querySelectorAll(s));
let collect = null; try { require('v8').setFlagsFromString('--expose-gc'); collect = require('vm').runInNewContext('gc'); } catch (e){}
const PAGES = [], done = () => { for (const H of PAGES.splice(0)){ try { H.w.close(); } catch (e){} } if (collect){ try { collect(); } catch (e){} } };
const page = async (o = {}) => {
  const H = boot(o.file ? { file: o.file } : {}); PAGES.push(H); await H.start(o.names || ['John']);
  const A = H.app(), S = A.S, E = A.E; const u = () => S.state.clubs[S.state.userClub];
  return { H, A, S, E, u };
};

(async () => {
  // ---------------- 1. scout search
  { const X = await page(), { H, S, E, A, u } = X; const st = S.state;
    const search = async () => { A.go('transfers'); S.tab.transfers = 'scout'; A.go('transfers'); await H.sleep(10); await H.click('[data-a="scoutgo"]', 30); };
    const rows = () => q(H, '#main table tr[data-a="player"]').map(r => r.dataset.id);
    u().staff.scout = 0; await search();
    ok(/comes back with five names of his own choosing\. Ask again this week and you get the same five\./.test(H.text()), 'Useless: the new words');
    const a = rows().join(','); await search(); ok(rows().length === 5 && rows().join(',') === a, 'Useless: five names, the same five when asked again');
    u().staff.scout = 3; await search(); const line = T(H.d.querySelector('#rline'));
    ok(/brings back every match, forty to a page/.test(H.text()), 'Excellent: the new words');
    const m = line.match(/^(\d+) matches\. Showing 1 to 40 of (\d+), page 1 of (\d+)\.$/); ok(!!m, 'Excellent: ' + line);
    const total = m ? +m[2] : 0, pages = m ? +m[3] : 0; ok(pages === Math.ceil(total / 40) && pages > 1, `${total} matches on ${pages} pages`);
    ok(H.has('[data-a="rpage"][data-v="-1"][disabled]') && H.has('[data-a="rpage"][data-v="1"]:not([disabled])'), 'page 1: Previous is off, Next is on');
    const seen = rows(); for (let p = 1; p < pages; p++){ await H.click('[data-a="rpage"][data-v="1"]', 20); seen.push(...rows()); }
    ok(seen.length === total && new Set(seen).size === total, `every match once across the pages (${seen.length} rows, ${new Set(seen).size} different)`);
    ok(H.has('[data-a="rpage"][data-v="1"][disabled]') && new RegExp(`page ${pages} of ${pages}\\.$`).test(T(H.d.querySelector('#rline'))), 'the last page: Next is off');
    const btn = H.d.querySelector('[data-a="rpage"]'); ok(btn && /min-height:\s*44px/.test(btn.getAttribute('style')), 'the page buttons are 44 points high');
    ok(st.scoutReport.length === 40 && st.scoutReport.join(',') === seen.slice(0, 40).join(','), 'the stored report holds the first 40 names only');
    // downgrade to Good: only the first 40 stay, with no pages
    u().staff.scout = 2; A.go('transfers'); await H.sleep(10);
    ok(rows().length === 40 && rows().join(',') === seen.slice(0, 40).join(',') && !H.has('[data-a="rpage"]'), 'after dropping to a Good scout: the first 40 only and no page buttons');
    S.tab.rpage = 3; A.go('transfers'); await H.sleep(10); ok(rows().join(',') === seen.slice(0, 40).join(','), 'a page number left over cannot bring back a later page');
    u().staff.scout = 3; A.go('transfers'); await H.sleep(10); ok(rows().length === 40 && H.has('[data-a="rpage"]'), 'excellent again: the pages are back for the list he paid for');
    done(); }

  // ---------------- 2. the statement with 400 movements
  { const X = await page(), { H, S, E, A } = X;
    const draw = async () => { S.tab.club = 'money'; S.tab.mview = 'statement'; S.tab.stall = true; A.go('club'); await H.sleep(5); };
    const rowsOf = () => q(H, '#main .stm[data-k]').map(e => ({ k: e.dataset.k, net: e.dataset.net === '' ? null : +e.dataset.net, close: +e.dataset.close, open: e.dataset.open === '' ? null : +e.dataset.open, part: e.dataset.partial === '1' }));
    const make = (o, weeks) => { const g = E.newGame(Object.assign({ gameId: 'qb5e-ui' }, o)); E.setCurrent(g, 0); S.state = g;
      for (let w = 0; w < weeks; w++){ for (let i = 0; i < g.managers.length; i++) E.withManager(g, i, s => { const c = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, c, c.formation).map(x => x.p.id); });
        if (w % 7 === 3) E.withManager(g, 0, s => E.improveSafety(s, 10)); E.advanceWeek(g); if (g.gameOver){ g.gameOver = null; g.sackOffer = null; } for (const m of g.managers){ m.pendingReview = false; if (m.gameOver){ m.gameOver = null; m.sackOffer = null; } } }
      E.setCurrent(g, 0); return g; };
    const recon = (label, expectFull) => { const R = rowsOf().slice().reverse(), u = S.state.clubs[S.state.userClub];
      let good = R.length > 1 && R[R.length - 1].close === u.balance; for (let i = 1; i < R.length; i++) if (R[i].net !== null && R[i].close !== R[i - 1].close + R[i].net) good = false;
      ok(good, `${label}: each close is the previous close plus its movement, and the top row ends on the balance (${R.length} rows)`);
      ok(R.filter(r => r.part).length === (expectFull ? 1 : 0) && (!expectFull || R[0].part), `${label}: ${expectFull ? 'only the oldest week is marked partial' : 'no week is marked partial'}`); return R; };
    // three seasons of a busy club, the rules as the customer build has them
    { const g = make({ seed: 61, mode: 'big' }, 130), u = g.clubs[g.userClub]; await draw();
      ok(u.ledger.length === 400, 'a busy club after three seasons keeps 400 movements (' + u.ledger.length + ')');
      recon('three seasons, 400 kept', true);
      const ends = H.d.querySelector('[data-f="record-ends"]'); ok(ends && /The game keeps the latest 400 movements\./.test(T(ends)), 'it says the game keeps the latest 400 movements'); }
    // a game from before, saved with a full record of 200
    { const Q = E.CFG.QB5E; for (const k of Object.keys(Q)) Q[k] = false; const g = make({ seed: 62, mode: 'big' }, 80); const json = JSON.stringify(g); for (const k of Object.keys(Q)) Q[k] = true;
      S.state = E.restore(JSON.parse(json)); const u = S.state.clubs[S.state.userClub]; await draw();
      ok(u.ledger.length === 200 && u.ledgerCut === 1, 'an old game with a full record of 200, loaded: marked as having lost earlier movements');
      recon('old save, 200 kept', true);
      const ends = H.d.querySelector('[data-f="record-ends"]'); ok(ends && /Earlier weeks are no longer on record\./.test(T(ends)) && /now keeps the latest 400 movements, but this game had already reached the earlier limit of 200/.test(T(ends)), 'it says earlier weeks are not on record, and why: ' + T(ends).slice(0, 140));
      ok(!H.d.querySelector('[data-opening]'), 'no opening balance is offered as if the record were complete');
      for (let w = 0; w < 8; w++){ E.advanceWeek(S.state); if (S.state.gameOver){ S.state.gameOver = null; S.state.sackOffer = null; } } await draw();
      ok(u.ledger.length > 200, 'it then keeps more than 200 (' + u.ledger.length + ')'); recon('old save, eight weeks on', true); }
    // a game from before whose record had not reached 200
    { const Q = E.CFG.QB5E; for (const k of Object.keys(Q)) Q[k] = false; const g = make({ seed: 63 }, 20); const json = JSON.stringify(g); for (const k of Object.keys(Q)) Q[k] = true;
      S.state = E.restore(JSON.parse(json)); const u = S.state.clubs[S.state.userClub]; await draw();
      ok(u.ledger.length < 200 && !u.ledgerCut && !!H.d.querySelector('[data-opening]') && !H.d.querySelector('[data-f="record-ends"]'), `an old game with ${u.ledger.length} movements: its whole history from the opening balance`);
      recon('old save, complete', false); }
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')');
    done(); }

  // ---------------- 3. the Ground screen
  { const X = await page(), { H, S, E, A, u } = X; const tab = async t => { S.tab.club = t; A.go('club'); await H.sleep(5); };
    await tab('ground'); const c = u(), p10 = Math.max(5000, Math.round(c.capacity * 0.15 * 10 / 500) * 500), p25 = Math.max(5000, Math.round(c.capacity * 0.15 * 25 / 500) * 500);
    const b10 = T(H.d.querySelector('[data-a="safety"][data-p="10"]')), b25 = T(H.d.querySelector('[data-a="safety"][data-p="25"]'));
    const m = n => '£' + n.toLocaleString('en-GB');
    ok(b10.includes(m(p10)) && b25.includes(m(p25)), `${c.capacity.toLocaleString('en-GB')} seats: +10 safety ${m(p10)}, +25 safety ${m(p25)} (${b10} | ${b25})`);
    const bal = c.balance, s0 = c.safety; await H.click('[data-a="safety"][data-p="10"]', 30); if (H.has('[data-a="confirm"], [data-a="yes"]')) await H.click('[data-a="confirm"], [data-a="yes"]', 30);
    ok(c.balance === bal - p10 && c.safety === Math.min(100, s0 + 10), `the work charges ${m(p10)} and raises safety from ${s0} to ${c.safety}`);
    ok(H.errors.length === 0, 'no page errors'); done(); }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL', e && e.stack || e); process.exit(1); });
