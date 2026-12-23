# Stage Q, Q-d2: approved in principle; Q50 to Q57 and Q49 approved for correction (John, 23 December 2026, 17:09)

His message about the Q-d2 checkpoint (`MATCHDAY-STAGE-Q-D2.md`) and the Q49 proposal (`MATCHDAY-STAGE-Q-Q49-PROPOSAL.md`), kept word for
word. **Q-d2 is not yet formally closed:** that follows his review of the corrected build. Q-d3 does not start before then.

---

Thanks for the comprehensive Q-d2 checkpoint report, Q49 recovery proposal and Galaxy testing instructions.

I'm very pleased with the extent of the save, migration, interruption and offline testing.

Although several additional defects have been identified, these are exactly the types of issues I wanted us to discover before commercial release.

Unlike further performance optimisation, correcting these issues delivers meaningful protection for our customers.

## 1. Q-d2 approval in principle

I'm happy with the completed Q-d2 testing at build `1.8.0-matchday-qd2`, including:

- Migration from the live 1.7.0 build and earlier approved builds.
- Preservation of existing saved game values.
- Extended save and continuation testing.
- Financial reconciliation.
- Named saves, export and import.
- Large-career storage measurements.
- Interrupted gameplay testing.
- Offline gameplay and version updates.
- Separation of customer and rules-on preview saves.

I also approve the completed Q44 and Q45 corrections.

I'm satisfied that the approved changes have been implemented without unnecessarily expanding the youth or transfer mechanics.

Formal closure of Q-d2 remains subject to completing and reviewing the corrections authorised below.

## 2. Q50 to Q57 – Approval of all eight corrections

I approve all eight proposed corrections, at the estimated total of 0.85 working day.

### Q50 – Accidental confirmation of destructive actions

Approved.

Please implement the proposed 0.6-second protection for destructive confirmation actions, including:

- Abandoning the current game.
- Deleting a named save.
- Resigning.
- Releasing a player.
- Letting a youth player go.
- Any equivalent existing confirmation action affected by the same issue.

The confirmation must be visually clear, and a rapid double tap must never satisfy both the initial action and its confirmation.

Please ensure that deliberate confirmation remains straightforward and that cancelling or navigating away does not leave an armed confirmation behind.

### Q51 – Multiple browser windows

Approved.

An older window must never silently overwrite newer saved progress.

Please ensure the proposed safeguard covers:

- Two browser tabs.
- Separate browser windows.
- The installed home-screen game and a browser tab, where they share storage.
- Returning to an older backgrounded window.
- Closely timed saving attempts.
- Named saves and other relevant stored game data, where applicable.

Please verify that the check cannot be bypassed by two windows attempting to save at almost the same moment.

When a conflict is detected, the newer stored game must remain intact.

The player should receive a clear explanation and an opportunity to reload the latest saved progress.

Please prevent further game commitments in the stale session until the conflict has been resolved.

No wider multiplayer or cloud synchronisation system is requested.

### Q52 – Double taps on transaction buttons

Approved.

Please implement the proposed protection against unintentionally committing a second action when the screen changes underneath the player's finger.

This should cover Buy, Accept, Reject, season tickets, sponsors, ground safety and the other identified commitment actions.

Please avoid introducing an unnecessary delay to ordinary navigation, team selection or other non-destructive interactions.

Intentional subsequent transactions should remain possible.

### Q53 – Saving managerial decisions

Approved.

Please save the identified managerial decisions when they are made, including team selection, formation, match plan, training, priority player and rejected bids.

Please ensure that the additional saving works with the Q51 safeguards and does not introduce noticeable interface delays.

Where saving fails, the existing failed-save warning must remain effective.

### Q54 – Damaged and incompatible saves

Approved.

Please clearly distinguish between:

- No saved game.
- A damaged saved game.
- A damaged save index.
- A saved game from an incompatible newer version.

Damaged data should be preserved wherever possible and made available for export, rather than silently overwritten.

If storage is full and a backup cannot be created, the original data must remain protected.

Please ensure that rebuilding the save index cannot overwrite or delete existing valid saves.

Please also cover Q59's orphaned and missing named-save entries where this can be achieved through the same recovery mechanism.

### Q55 – Import validation

Approved.

I consider this particularly important because a rejected import must never damage the existing career.

Please validate imported files before changing the active game, stored data or any global engine state, including player ID counters.

If validation fails, the current game must remain completely unchanged and must continue to play normally.

Please retain appropriate checks for malformed, incomplete, incompatible and deliberately altered files.

Q49-recoverable saves should be distinguished from files that cannot safely be loaded or repaired.

Although this was classified as Class B, I would treat any import capable of corrupting an existing game as release-blocking until corrected.

### Q56 – Poor-network offline fallback

Approved.

Please implement the proposed fallback to the existing complete offline copy when the server fails, provides an incomplete response or takes too long to respond.

The proposed four-second timeout sounds reasonable.

Please ensure that an incomplete response cannot replace a working offline copy and that a late response cannot unexpectedly reload or interrupt a game already in progress.

The existing successful-update behaviour should remain unchanged.

### Q57 – Starting a new game

Approved.

In addition to explaining that a new game replaces the game in progress, please require an explicit confirmation before replacement.

The player should have the opportunity to save their existing career first.

Please ensure the existing active career is not overwritten if that save attempt fails or the player cancels.

There is no need to complicate the experience of customers who do not already have a game in progress.

## 3. Q49 – Recovery of previously affected saved games

Thank you for the detailed recovery proposal.

My answers to the three decisions are:

1. Approve both recovery mechanisms.
2. Retain the game's existing rule for the departing manager's bank loan.
3. Implement within Q-d2, before proceeding to Q-d3.

I approve the revised estimate of 0.4 working day.

### Multiple managers controlling the same club

I'm happy with the proposed approach of allowing the affected managers to decide who remains at the club and who moves elsewhere.

No manager should be automatically reassigned, and the reassignment must not be recorded as a sacking.

Please retain:

- Both managers' existing career records.
- Existing club finances and historical financial movements.
- Player contracts and ownership.
- Youth players, staff and ground development.
- The staying manager's sponsorship, season ticket arrangements, loan and transfer listings.

I'm happy for the departing manager's loan to follow the normal club-change rule.

Please make that consequence clear before the manager accepts the new club.

There should be no retrospective repayment or adjustment of money previously recorded.

Please ensure the normal hot-seat privacy safeguards also apply to the recovery screens.

One amendment to the proposal: if the managers select Not now, they should be able to preserve or export their original game and return to the title screen without making any changes.

However, I do not want them to continue advancing the game while two managers control one club and future duplicate financial movements remain possible.

Please also cover three or more managers at the same club, and saves containing more than one affected club.

### Player appearing in multiple squads

Approved, provided the player's authoritative ownership is unambiguous.

Please remove only the invalid or duplicate squad reference.

The player himself, his legitimate club ownership, contract, statistics, history and all existing financial movements must remain untouched.

If an invalid reference also exists in the affected club's selected team, please handle that safely and explain that the manager needs to review his selection.

Where ownership or any other relevant aspect is unclear, the game must not attempt a speculative repair.

### Recovery safeguards

I approve the proposed backup, notification, approval and validation process.

Please ensure:

- The original saved data is preserved and verified before any repair.
- None of the eight named saves is displaced.
- The original imported file or named save remains untouched.
- A repair cannot proceed if the backup cannot be kept.
- Declining a repair changes nothing.
- The repair is validated on an isolated copy before being committed.
- Validation cannot affect the live game's random numbers, player ID counters, storage, analytics or other state.
- Any interrupted or failed recovery leaves the original game recoverable.
- Reopening a repaired game does not apply the repair again.
- The Q51 multiple-window safeguards also protect recovery operations.

Where a save contains multiple inconsistencies, please avoid committing a partially repaired game if the remaining damage prevents safe continuation.

Please retain the proposed recovery wording for my Q-d5 review.

No existing customer's actual saved data is to be accessed or changed during development or testing.

## 4. Defect allowance

I approve increasing the overall defect allowance by half a working day, from 1.5 to 2 working days.

The current position is approximately:

- Remaining allowance before this decision: 1.05 days.
- Additional allowance: 0.50 day.
- Q50–Q57: 0.85 day.
- Q49: 0.40 day.
- Remaining allowance after these corrections: 0.30 day.

I'm comfortable with this increase.

These corrections are justified by genuine customer experience and saved-game integrity concerns, rather than speculative improvements.

Please retain Q23 and the remaining agreed final acceptance items.

If further approved defects require more than the remaining allowance, please report the estimated effort before proceeding.

## 5. Q58, Q59 and Q60

### Q58 – Offline cache isolation

Please retain this as a Milestone 5 commercial preparation requirement.

The commercial game's offline cache must be appropriately isolated from other applications sharing its web origin.

No deployment or hosting changes are authorised at this stage.

### Q59 – Interrupted save index and Hall of Fame writes

Please incorporate recovery of orphaned or missing named-save entries into Q54 where practical.

For the Hall of Fame observation, I'm happy to retain the existing behaviour provided the subsequent recovery remains reliable and does not duplicate or permanently alter historical records.

Please retain the observation and its associated test.

No wider storage architecture rewrite is requested.

### Q60 – Intermittent frame checksum difference

Agreed for Q-d3.

The evidence indicates that this issue predates Q-d2, but the fact that it has recurred means it should be investigated as previously agreed.

Please identify precisely what differs in those two frames and whether it is visible during normal gameplay.

I don't want graphical changes undertaken solely to satisfy the checksum if the underlying issue is in the measurement process.

Any genuine visual correction still requires separate approval.

## 6. Interruptions and save persistence

I'm encouraged by the interruption tests.

I acknowledge the limitation that an abrupt browser or device termination immediately after saving may lose the most recent progress.

The important safeguards remain that stored games are not left partially written or corrupted and that results or transactions retained in a save are never committed twice.

Please retain the distinction between an action that has been displayed and one that has actually been persisted.

## 7. Galaxy session 1

I would prefer to undertake the Galaxy testing after the approved Q-d2 corrections have been completed.

Please provide an updated isolated test copy and revised instructions at that point.

There is no need for me to test the current build and then repeat the same exercises with the corrected build.

Please retain the existing eight-manager season-26 sample if it remains suitable.

I would like the session to include a few straightforward checks of the corrected destructive-action and double-tap safeguards, without materially increasing the proposed hour of testing.

The test copy must continue to use separate storage and must not access or modify my real careers.

## 8. Milestone 5 – Commercial migration

Please retain the following as mandatory commercial preparation items:

- Real-device migration from the existing live game.
- Preservation of existing saved careers if the commercial release uses a different web address.
- An agreed export or transfer route from 1.7.0 if required.
- Migration recovery and rollback procedures.
- Compatibility of already migrated saves with any proposed rollback.
- Real-device Safari storage and offline testing.
- Broader mobile browser compatibility.
- Offline cache isolation.
- The existing Mixpanel validation requirements.

I agree that the commercial web address and save-transfer strategy should be addressed early in Milestone 5.

No live deployment or separate hosting change is authorised by this message.

## 9. Q-d2 closeout and authorisation

Please proceed with all eight Q50–Q57 corrections and both Q49 recovery mechanisms, as approved above.

At the completed closeout, please provide:

- Final build and tested commit.
- Results for each approved correction.
- Recovery tests through the actual browser screens, rather than only the engine trials.
- Confirmation that unaffected saves remain unchanged.
- Interruption, failed-save and multi-window results.
- The full regression and integrity results.
- Updated Galaxy test copy and instructions.
- Updated backlog.
- Remaining development and defect allowance.

Please retain all previous reference builds and regression records, with the three accepted numerical exceptions and their limits unchanged.

I'm happy with the completed Q-d2 work in principle, but formal closure will follow our review of the corrected build and the relevant acceptance evidence.

Please do not commence Q-d3 until Q-d2 has been formally closed and approved.

## 10. Remaining safeguards

All previously agreed safeguards remain unchanged.

No new functionality beyond the specifically approved corrections, speculative improvements or further dedicated performance optimisation is authorised.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very pleased that these issues have been discovered during our acceptance testing rather than after commercial release.

Please proceed with the approved corrections.
