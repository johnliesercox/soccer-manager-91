// The C2 closeout (John, 7 December 2026, 16:00): goalkeeper-save variety, fitted to each shot. Replaces the general count of
// full-length dives against other saves that test-shootout.js held over 60 matches; every penalty and shoot-out check stays there.
//
//   node test-save-variety.js
//
// Over 400 matches (seed 1991), every save of open play and every direct free kick saved, as the game draws it (tools/save-variety.js):
// the circumstances are read from the scene (the ball's height where he meets it, how far it is from where he stood as it was
// struck, how far out it was struck from, what became of it), and the save from what the viewer shows at the contact (the keeper's
// action and the picture drawn, its hands' height measured from that picture's skeleton), not from the rules that chose it. The
// thresholds John approved are regression safeguards, not targets the keeper is steered towards:
//   - every save one its circumstances allow (100%)
//   - at least seven kinds of save
//   - no kind more than 45% of all saves
//   - an effective number of kinds (the exponential of the entropy of the mix) of at least 4.5
// The measure was checked on a second, independent sample (seed 2027) before it was made this check. That sample found one
// full-length dive for a ball straight at the keeper; with John's option A (17:22) the dive is measured from the keeper (commit
// d33e8c0), and both samples then met every threshold: seed 1991 1,391 of 1,391 saves fit, seed 2027 1,441 of 1,441
// (MATCHDAY-STAGE-C2D.md, section 10).
'use strict';
const SV = require('./tools/save-variety.js');
let passes = 0, fails = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const R = SV.measure(1991, 400), T = SV.THRESHOLDS;
console.log(`save variety, ${R.styleName}: ${R.matches} matches (seed ${R.seed}), ${R.saves} saves`);
ok(R.saves >= 1000, `a large sample: ${R.saves} saves`);
ok(R.fit >= T.fit, `every save one its circumstances allow: ${R.saves - R.misfits.length} of ${R.saves}` + (R.misfits.length? ' (' + R.misfits.slice(0, 4).map(r => `${r.matchId} t=${r.t} ${r.kind} for a ball ${r.c.became}, ${r.c.reach}, ${r.c.height}`).join('; ') + ')' : ''));
ok(R.kinds >= T.kinds, `at least ${T.kinds} kinds of save: ${R.kinds} (${R.kindNames.join(', ')})`);
ok(R.commonestShare <= T.commonestShare, `no kind more than ${100*T.commonestShare}% of saves: the commonest (${R.kindNames[0]}) ${(100*R.commonestShare).toFixed(1)}%`);
ok(R.effectiveKinds >= T.effectiveKinds, `an effective number of kinds of at least ${T.effectiveKinds}: ${R.effectiveKinds.toFixed(2)}`);
console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails? 1 : 0);
