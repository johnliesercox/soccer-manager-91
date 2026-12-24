# Stage Q, Q-d2: formally closed; Q-d3 authorised (John, 24 December 2026, 10:56)

His message about the Q-d2 closeout (`MATCHDAY-STAGE-Q-D2-CLOSEOUT.md`), kept word for word.

---

Thanks for the comprehensive Q-d2 closeout.

I'm very pleased with the corrections and the extent of the testing. These improvements provide meaningful protection for our customers and their saved careers.

## 1. Formal Q-d2 approval

I formally approve and close Q-d2:

- Final build: `1.8.0-matchday-qd2b`
- Tested commit: `5f06468`
- Including the subsequent documentation and test-tool commits.

I approve all eight completed corrections, Q50 to Q57, and both Q49 recovery mechanisms.

I'm particularly pleased with:

- The destructive-action confirmation safeguards.
- The prevention of unintended duplicate transfers and financial transactions.
- The simultaneous-window saving protection.
- Immediate saving of managerial decisions.
- Preservation of damaged saved games.
- Import validation without altering the existing career.
- Poor-network offline fallback.
- Protection against accidentally replacing an existing career.
- The completed Q49 recovery mechanisms.

Please retain all the new regression tests, historical save comparisons, interruption tests and fault checks permanently.

## 2. Q49 – Recovery of affected careers

I'm particularly pleased that the migration testing identified a genuinely affected career created through the original 1.7.0 engine.

This reinforces the importance of implementing the recovery mechanism before commercial release.

I'm happy with the completed implementation, including:

- Three or more managers at the same club.
- Multiple affected clubs within one saved game.
- Preservation of managerial careers and historical financial records.
- Preservation of the staying manager's arrangements.
- The existing loan rule for the departing manager.
- Hot-seat privacy.
- Verified backup before recovery.
- No partial recovery.
- Protection against failed or interrupted recovery.
- No further gameplay while multiple managers control the same club.

Please retain the distinction between unambiguous ownership corrections and saved games that cannot safely be repaired.

Please also ensure that the isolated recovery validation cannot alter the active game's player ID counters or other global engine state, in addition to the random-number safeguards already confirmed.

The recovery screens and their wording should remain included in my Q-d5 text catalogue.

## 3. Q51 – Multiple-window protection

I'm very pleased with the simultaneous saving tests, including the comparison without the protection.

I accept the current implementation for the supported browser environment.

However, please explicitly retain the limitations concerning:

- Very old browsers without the full locking protection.
- An older window still running version 1.7.0.
- The installed home-screen game and browser tab combination, which has not yet been directly tested on a real device.

Please make the safe transition from 1.7.0 to the commercial version a mandatory Milestone 5 requirement.

I want the migration and update proposal to address how stale old-version windows are identified or retired, and how the risk of overwriting newer progress is minimised.

A warning alone should not be assumed sufficient without assessing the practical customer experience.

Please also establish the supported browser requirements during Milestone 5.

No additional Q51 implementation is authorised now unless further testing identifies a genuine defect in the corrected build.

## 4. Q59 – Hall of Fame and rollback

I accept the change to the Hall of Fame write order as necessary for Q51.

One clarification: if an interruption leaves the Hall of Fame one season behind, please confirm that the missing season's historical information is recovered correctly, rather than permanently omitted when the next season ends.

If it is reliably recovered, I'm happy to leave the existing implementation alone.

Please retain the observation and associated tests.

Regarding rollback to 1.7.0, please explicitly retain the additional recovery-backup issue in the Milestone 5 checklist.

Any rollback procedure must preserve the customer's original named saves and recovery backups, rather than allowing the older eight-save limit to discard a career.

This must be considered alongside the previously agreed migration recovery and rollback requirements.

## 5. Remaining double-tap observation

I'm happy to leave the minor List him / priority player observation unchanged for now.

Please record it in the backlog and include it in the Q-d4 interface review.

Given that it does not create an unintended transfer, financial transaction or loss of progress, and can be undone with one tap, I don't think further development is justified at this stage unless it proves noticeable during normal gameplay.

## 6. Regression and graphical integrity

I accept the final regression result of 89 out of 92 suites passing, with the three previously agreed exceptions and all original limits unchanged.

I'm particularly pleased that all 407 checks across the four dedicated Q-d2 suites passed.

I also accept the documented changes to the existing save and navigation tests, provided their original safeguards have been retained.

I'm pleased that all 72 scene fingerprints remain identical and all 48 frame checksums matched in six consecutive runs.

However, Q60 remains scheduled for investigation during Q-d3, since these successful runs do not establish that the previously observed intermittent difference has been resolved.

Please retain all the previous checksum results.

## 7. Galaxy session 1

I will undertake the corrected Galaxy session using `sm91-galaxy-test-qd2b.html` and the existing eight-manager sample.

There is no need to delay Q-d3 while I complete this testing. Please proceed with development in parallel.

Please retain the session as outstanding real-device acceptance evidence until I provide my results.

If I identify a genuine issue, we can assess it separately.

The existing safeguards isolating the test copy from my real careers remain essential.

## 8. Authorisation to proceed with Q-d3

Please proceed with Q-d3 – Matchday final acceptance, within the existing estimate of 1.25 working days.

Please retain the full agreed Q-d3 scope, including:

- Four-way match viewing equivalence.
- The outstanding artwork observations.
- Portrait and landscape camera framing.
- The remaining offside cases.
- Q23, the free kick following a sending-off.
- Q60, the intermittent frame checksum difference.
- Penalty shoot-out performance.
- Normal graphical matchday playback.
- Match preparation and moving playback observations.
- Graphical integrity and full regression testing.

### Q23

Please reproduce the defect, confirm its cause and frequency, and present the proposed correction and estimated effort before implementation.

My preference remains to resolve this before commercial release, provided the correction is proportionate.

The authoritative match results and statistics must remain unchanged.

### Q60

Please establish precisely what differs in the two intermittent reference frames.

I would like to know whether the difference is caused by:

- Test timing or capture timing.
- The picture preparation process.
- A genuine visible graphical defect.

Please do not alter the game purely to make a checksum test pass.

Any genuine visual correction requires separate approval.

### Remaining visual sweep

Please concentrate on issues that are noticeable during normal gameplay.

I don't want us to reopen approved animations, artwork, camera mechanics, matchday pace or performance optimisation solely to address minor numerical differences.

The previous decisions concerning Q25, Q30 and the accepted performance exceptions remain unchanged.

Please provide the consolidated visual review pack and normal-gameplay Galaxy instructions at the Q-d3 checkpoint.

## 9. Remaining estimate

I'm happy with the remaining defect allowance of approximately 0.30 working day.

There is no further increase authorised at this stage.

Please flag any genuine defects requiring additional effort before implementing corrections.

One clarification regarding the planned work: the previous Q-d1 closeout allowed 1.25 days for Q-d4, including the additional first-time customer experience testing. The latest report allows one day.

Please confirm that the previously agreed additional acceptance coverage remains included and that the revised estimate is appropriate.

I don't want previously agreed requirements inadvertently removed to meet the estimate.

## 10. Remaining roadmap and safeguards

Our roadmap remains:

- Q-d3 – Matchday final acceptance.
- Q-d4 – Interface layouts and rules-on preview.
- Q-d5 – My comprehensive text review.
- Q-d6 – Release candidate.
- Milestone 5 – Commercial preparation.
- Milestone 6 – Marketing and launch.

The release candidate remains provisionally named `1.8.0-rc.1`.

All previously agreed Milestone 5 requirements remain in place, including real-device migration, rollback protection, the commercial web address, Safari compatibility, offline cache isolation and Mixpanel validation.

No new functionality, speculative improvements or further dedicated performance optimisation is authorised.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Please do not commence Q-d4 until Q-d3 has been reviewed and formally approved.

Thanks again. I'm very pleased with the thoroughness of the acceptance testing and the improvements to saved-game protection.

I formally close Q-d2 and authorise Q-d3.

Please proceed.
