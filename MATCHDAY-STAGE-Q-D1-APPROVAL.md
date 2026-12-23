# Stage Q, Q-d1: John's formal closure, and Q-d2 authorised (23 December 2026, 12:08)

**Received 23 December 2026, 12:08, as an attached text. Kept here word for word.**

It formally approves and closes Q-d1 (build `1.8.0-matchday-qd1b`, tested commit `20ab39d`, checkpoint `3ee1c19` and the test and
documentation commits after it). Q42 is closed as to new occurrences; affected saves stay open as Q49. **Q45 and Q44 are approved,**
about 0.1 day each from the defect allowance, to be done at the start of Q-d2 without a checkpoint of their own. **Q49: a recovery
proposal only,** in Q-d2; nothing is to be built before he agrees it. **Q-d2 is authorised.** Q-d3 is not to start until Q-d2 is
reviewed and approved.

---

Thanks for the comprehensive Q-d1 closeout.

I'm very pleased with the Q42 correction, the repeated career testing and the additional save integrity checks.

## 1. Formal Q-d1 approval

I formally approve and close Q-d1:

- Final build: `1.8.0-matchday-qd1b`
- Tested commit: `20ab39d`
- Checkpoint: `3ee1c19`, including the subsequent test and documentation commits.

I'm particularly pleased that all 31 hot-seat careers now pass and that the 41 single-player careers and 19 previously unaffected hot-seat careers retain their recorded results.

Please retain all the new safeguards, including the final ownership check within `moveManager`, the outstanding-offer checks and the career runner's invariants.

I accept the clarification regarding the duplicate-player issue and appreciate you correcting the earlier finding.

Q42 can now be closed in relation to preventing new occurrences. The recovery of previously affected saved games remains a separate item under Q49.

## 2. Regression and integrity

I accept the reported result of 85 out of 88 suites passing across the combined regression runs, with the three previously accepted exceptions and their limits unchanged.

Please retain the distinction between the 84 suites that passed during the full run and `test-qb5b.js`, which subsequently passed all 254 checks on three independent runs.

I'm happy for `test-qb5b.js` to run independently within the regression process from now on.

There is no need to repeat the entire regression solely for Q-d1 closure. The updated runner should be used at the next checkpoint.

I'm also satisfied with the identical scene fingerprints and all three successful whole-frame checksum comparisons.

## 3. Extended career and save testing

Thank you for completing the additional 25-season careers without the starting youth players and clarifying the difference between the season-end save checks and continuation checks.

I'm particularly pleased that the save verification now compares every saved field directly against the original game state rather than only comparing successive reloads.

Please retain this stronger verification permanently.

The distinction between the standard game's random-number behaviour and the rules-on preview remains as previously agreed.

## 4. Q45 – Bids for departed players

Approved.

Please implement the proposed ownership and eligibility check at the point of accepting a bid.

The player must:

- Still exist.
- Belong to the selling club.
- Still be listed in that club's squad.

If any of these conditions is not met, please reject the transaction using the existing "Offer gone." message and remove the invalid offer as proposed.

No player movement, payment, financial record or other transaction should occur when an invalid bid is rejected.

Please test released players, previously sold players, repeated acceptance attempts and valid offers.

The existing behaviour of legitimate transfers must remain unchanged.

I approve the estimated 0.1 working day from the defect allowance.

No wider transfer-system changes are authorised.

## 5. Q44 – Youth teams left behind

Approved.

Given the relatively small implementation effort, I would prefer youth players to age normally when their club no longer has a human manager.

Please implement only the proposed correction:

- Youth players at computer-managed clubs age normally at the end of each season.
- They leave the youth team at the existing maximum age, following the game's normal departure rules.
- No development or additional intake occurs while the club is computer-managed.
- Normal youth development and intake resume if a human manager subsequently takes over the club.
- Existing youth wages and financial rules remain unchanged.

For existing saves, previously frozen youth players should begin ageing normally from the next season transition.

No retrospective age adjustments, refunds or rewriting of historical records are authorised.

Please test departure from a club, returning several seasons later, normal ageing, departure at the age limit and the resulting financial treatment.

I approve the estimated 0.1 working day from the defect allowance.

No new computer-managed youth development system is authorised.

## 6. Q49 – Recovery of previously affected saved games

Yes, please include a recovery proposal within Q-d2.

I'm encouraged that all three affected-save conditions can be detected.

I'm satisfied that duplicate outstanding club offers are already handled safely by Q42.

For the other two cases, please prepare a detailed recovery proposal.

### Two managers controlling the same club

My preference is to inform the affected managers and allow an agreed reassignment through the existing club-offer mechanism.

The proposal should explain:

- How the affected managers are identified.
- How they decide which manager remains at the club.
- How the other manager receives and accepts a new club.
- How existing career records and outstanding commitments are preserved.
- How duplicated future sponsorship, season ticket income and other financial movements are prevented.

I do not want managers automatically reassigned without their agreement.

Previously recorded financial movements should remain untouched.

### A player appearing in two squads

Where the player's authoritative ownership record clearly identifies his correct club, I'm comfortable in principle with removing the stale reference from the other squad.

However, please establish how the recovery would behave if ownership is ambiguous or other inconsistencies are present.

No player should be deleted from the game, and no financial adjustments or historical record changes should be made.

### Recovery safeguards

Any recovery proposal must include:

- Preservation of the original saved game before any changes.
- Detection without altering unaffected saves.
- Clear customer notification and approval before recovery.
- Validation that the recovered game can continue correctly.
- Safe handling of failed or interrupted recovery.
- Prevention of repeated recovery changes.
- Coverage of active games, named save slots and imported saves.
- Appropriate regression tests.

If ownership or another aspect of the saved game cannot be determined reliably, the game must not attempt a speculative repair.

Please distinguish between recoverable inconsistencies and saves requiring further investigation.

The estimated quarter of a working day sounds reasonable, but this message authorises the proposal and assessment only.

Please present the proposed recovery process, any customer-facing wording, testing requirements and confirmed estimate before implementing it.

No customer's existing saved game is to be accessed or altered.

## 7. Other backlog items

Please retain the previously agreed decisions:

- Q36 – Closed.
- Q38 – Complete, subject to the final wording review.
- Q43 – Leave unchanged.
- Q46 – Retain existing behaviour.
- Q47 – Longer-term gameplay balance backlog.
- Q48 – Include the inaccurate "bottom of Division 4" wording in my Q-d5 text catalogue.

No further work on these items is authorised beyond their agreed scope.

## 8. Remaining estimate

I'm happy to retain the five working days of planned acceptance work.

Following the approved Q44 and Q45 corrections, the remaining defect allowance should be approximately 1.05 working days.

If the Q49 recovery implementation is subsequently approved at the estimated quarter of a day, this would reduce the remaining allowance to approximately 0.8 day.

Please continue to report material changes to the estimates before proceeding.

## 9. Authorisation to proceed with Q-d2

Please record my formal closure of Q-d1.

I authorise Q-d2 – Saves, migration, storage and offline gameplay.

Please complete the approved Q44 and Q45 corrections at the beginning of this checkpoint, so the subsequent save and migration testing covers the corrected configuration.

There is no need for a separate review checkpoint for these two small corrections. Their implementation and testing can be included in the Q-d2 report.

Please retain all the previously agreed Q-d2 requirements, particularly:

- Same-origin migration from the existing 1.7.0 build.
- Migration from approved earlier development builds.
- Active games and all eight named save slots.
- Export and import.
- Large, extended-career and maximum hot-seat saves.
- Actual browser storage limits and failed-save recovery.
- Interrupted gameplay and save protection.
- Offline gameplay and version updates.
- Separation of customer and rules-on preview saves.
- Preservation of all previously committed results and financial records.

Please also include the Q49 recovery proposal for my separate decision.

Real-device migration from the existing live game remains a mandatory Milestone 5 pre-launch requirement.

Please provide the planned Galaxy session instructions when the relevant test build is ready, using isolated test storage so that my existing saved careers are unaffected.

## 10. Remaining safeguards

All previously agreed safeguards remain unchanged.

No new functionality, speculative improvements or further dedicated performance optimisation is authorised.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Please do not commence Q-d3 until Q-d2 has been reviewed and formally approved.

Thanks again. I'm very pleased with the progress and the thoroughness of the acceptance testing.

Please proceed with Q-d2.