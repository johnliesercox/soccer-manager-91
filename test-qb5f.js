'use strict';
// Stage Q, Q-b5f: the documentation of the completed Q-b5 functionality (John, 18 December 2026, 17:06, section 9;
// MATCHDAY-STAGE-Q-B5E-APPROVAL.md), in the customer build:
//   1. How to play explains the Pre-match screen and the three ways to follow a match, the three Money views, the scout's search
//      by grade, the staff wages, the youth coach over the season and the starting youth players, and ground safety, in figures
//      that match the engine's own; and the paragraphs written for Q-b5f tell the manager nothing to do.
//   2. What's new leads with this version and names the same changes; the tactics notes and the rest are kept.
//   3. About keeps the words approved at Q-b5a (UI02) and adds what the game contains.
//   4. Under the rules approved at Q-b5d (?rules=qb5d) How to play describes those rules, not the new ones.
//   node test-qb5f.js
const { boot } = require('./harness.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c){ pass++; if (process.env.SM91_VERBOSE) console.log('ok   ', m); } else { fail++; console.log('FAIL', m); } };
require('child_process').execSync('python3 build.py', { cwd: __dirname, stdio: 'ignore' });
const ADVICE = /\b(should|recommend|consider|advise|you need|you must|ought|it pays to|best to|worth it)\b/i;
(async () => {
  { const H = boot(); await H.start(['John']); const A = H.app(), E = A.E; A.go('help'); await H.sleep(30); const t = H.text();
    const heads = Array.from(H.d.querySelectorAll('#main h2')).map(h => h.textContent.trim());
    ok(heads.includes('The Pre-match screen'), 'How to play has a section on the Pre-match screen');
    ok(/Back to club takes you back without playing anything/.test(t) && /Watch the match \(about two minutes, a little less with goal replays off/.test(t) && /Text match \(the match told line by line in about 50 seconds\)/.test(t) && /Instant result/.test(t) && /all three give exactly the same result/.test(t), 'the three ways to follow a match, with the durations the game states, and that they give the same result');
    ok(/a Useless scout gives no figures for them, an Average one their overall strength, a Good one defence, midfield and attack, and an Excellent one the same/.test(t), 'what each scout grade shows on the Pre-match screen');
    ok(/Club, Money has three views\. Summary/.test(t) && /Forecast estimates a full season/.test(t) && /conservative forecast, not a guaranteed minimum/.test(t) && /Statement is the bank account/.test(t) && new RegExp(`keeps the latest ${E.CFG.LEDGER_KEEP[1]} movements`).test(t), 'the three Money views, the forecast called conservative, and the ledger figure from the engine');
    ok(/eight weeks in a row past it and the bank calls in the overdraft/.test(t) && E.CFG.OVERDRAFT_SACK_WEEKS === 8, 'the bank\'s eight weeks, as the engine counts them');
    ok(/a Useless scout covers your own division and brings back five names, the same five all week for the same brief; an Average scout the divisions either side, the best ten; a Good scout the whole league, the best twenty, with their potential; an Excellent scout the whole league and Europe, every match, forty to a page/.test(t), 'the scout\'s search by grade (5, 10, 20, every match at 40 a page)');
    ok(/each week's wages are based on the highest staff grade employed in each role during that week/.test(t), 'the staff wages, in John\'s words');
    ok(/A new game starts with two youth players/.test(t) && /an average of 1\.5 or more adds a prospect, and each grade of the average adds about 4 points/.test(t)&& /The youth team holds ten/.test(t) && E.CFG.RESERVES_CAP === 10, 'the starting youth players and the youth coach over the season');
    ok(new RegExp(`falls by a quarter of a point a week\\. Below ${E.CFG.CROWD_TROUBLE_BELOW} there is a growing risk of crowd trouble`).test(t) && new RegExp(`below ${E.CFG.SAFETY_RESTRICT_BELOW} the FA restricts your capacity`).test(t) && E.CFG.SAFETY_DECAY === 0.25, 'ground safety in the engine\'s figures (0.25 a week, 45, 25)');
    const fresh = Array.from(H.d.querySelectorAll('#main p')).map(p => p.textContent).filter(s => /Pre-match screen sets your team|Back to club takes you back|Club, Money has three views|youth coach counts over the whole season|Ground safety falls by a quarter|Staff are paid weekly/.test(s));
    ok(fresh.length === 6 && fresh.every(s => !ADVICE.test(s)), `the ${fresh.length} paragraphs written for Q-b5f explain how the game works and tell the manager nothing to do`);
    ok(!/Build a stand only when|a good week for hard training/i.test(t), 'the two pieces of advice that stood in those sections are gone');
    ok(t.includes(`Soccer Manager '91, version ${A.version}. A tribute to the 1991 Amiga original. Real club names belong to their clubs.`) && /Four divisions, two cups and Europe; up to eight managers on one phone/.test(t), 'About: the words approved at Q-b5a, and what the game contains');
    A.go('whatsnew'); await H.sleep(30); const w = H.text();
    ok(/^What's newVersion 1\.8\.0 \(this one\) December 2026Three ways to follow a match/.test(w), 'What\'s new leads with this version and the three ways to follow a match');
    for (const k of ['The Pre-match screen sets your team', 'Watching a match has been rebuilt', 'Money has three views', 'Training focus, the priority player and a second position', 'A report after every match', 'The scout\'s search', 'Staff wages:', 'Youth: a new game starts with two youth players', 'Ground safety work costs much less', 'Smaller things:', 'Tactics.', 'hair no longer changes colour'])
      ok(w.includes(k), 'What\'s new: ' + k);
    ok(H.errors.length === 0, 'no page errors'); }
  { const H = boot({ url: 'http://localhost/?rules=qb5d' }); await H.start(['John']); const A = H.app(); A.go('help'); await H.sleep(30); const t = H.text();
    ok(!/youth coach counts over the whole season/.test(t) && /A Good or Excellent youth coach adds a prospect/.test(t) && !/highest staff grade employed/.test(t) && !/same five all week/.test(t), 'under ?rules=qb5d How to play describes the rules of Q-b5d'); }
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL', e && e.stack || e); process.exit(1); });
