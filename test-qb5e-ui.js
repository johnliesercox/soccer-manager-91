'use strict';
// Stage Q, Q-b5e: the screens of the approved gameplay and balance changes (John, 18 December 2026, 11:22), in the customer build
// with the rules as it has them. Each part is one rule, added with the commit that built it:
//
//   1. UI13: the scout's words at each grade; an excellent scout's list 40 to a page with Previous and Next, every match once across
//      the pages; once the scout is no longer excellent only the first 40 stay (the names the stored report holds), so the further
//      pages cannot be reached after a downgrade.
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

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL', e && e.stack || e); process.exit(1); });
