# Stage Q, Q-d1: John's review and the Q42 authorisation (23 December 2026, 09:46)

**Received 23 December 2026, 09:46, as an attached text. Kept here word for word.**

It approves Q-d1 in principle (checkpoint `4a0648c`, build `1.8.0-matchday-qd1`, tested revision `239c780`, game code `0a28254`),
with formal closure subject to the correction and verification of Q42. **Q42 is authorised** with all three safeguards, extended to
outstanding offers across different weeks, within a quarter of a day of the defect allowance; the 31 hot-seat careers are to be run
again with their original seeds. Affected existing saves are to be investigated, and nothing in them changed without a separately
agreed recovery proposal. Q38 is complete, for human and computer clubs alike, subject to the final wording review. Q36 is closed.
The acceptance criterion for reloading is to be restated in four parts. Q43 and Q46 stay as they are; Q44 and Q45 are to be assessed
and reported with estimates, not changed; Q47 goes to the longer-term balance backlog. Two clarifications are asked of the report.
Q-d2 is not to start until Q42 is reviewed and Q-d1 formally closed.

---

Thanks for the comprehensive Q-d1 report.

I'm very pleased with the extent of the acceptance testing, particularly the 736 seasons simulated and the successful 50-season stress test.

The discovery of Q42 demonstrates exactly why I wanted us to undertake this stage before commercial release.

## 1. Q-d1 review

I'm happy with the completed Q-d1 work at:

- Checkpoint: `4a0648c`
- Build: `1.8.0-matchday-qd1`
- Tested revision: `239c780`
- Game code: `0a28254`

I approve the completed work in principle, with formal closure subject to the correction and verification of Q42.

I'm particularly pleased with:

- Extended career and season-transition testing.
- Financial reconciliation.
- Competition and historical record integrity.
- The successful 50-season career.
- The extreme game-state testing.
- The Q36 contracts-test correction.
- Confirmation that the starting youth players are enabled by default.
- Confirmation that `1.8.0-rc.1` is compatible with the existing version and update mechanisms.

I'm also happy with the additional half-day of acceptance coverage, given that it still fits within the overall six-working-day estimate.

## 2. Q42 – Hot-seat club clash

I approve the proposed correction.

This is clearly a Class A release-blocking defect, and I want it resolved before we proceed to Q-d2.

Please implement all three proposed safeguards:

- Managers sacked together receive offers for different eligible clubs.
- Accepting a sacking or job offer checks that the destination club is still available.
- Job offers do not allocate the same club to multiple managers.

Please preserve the existing club-selection rules wherever possible, including the preference for offering a sacked manager the lowest eligible computer-managed club.

Please also ensure that the safeguards apply to outstanding offers across different weeks, rather than only offers generated in the same week.

Under no circumstances should two human managers be permitted to control the same club.

Please retain the existing game behaviour for single-player games and hot-seat games unaffected by the defect.

I'm happy to authorise the estimated quarter of a working day from the defect allowance.

### Q42 testing

Please include your proposed tests and ensure coverage of:

- Two, four and eight managers sacked together.
- Simultaneous sackings during a season.
- Simultaneous sackings at the end of a season.
- Job offers and sacking offers competing for the same club.
- Accepting an offer that is no longer available.
- Saving and reloading with outstanding offers.
- Repeated acceptance attempts.
- Correct ownership of players following managerial changes.
- No duplicated transfers or financial receipts.
- Single-player equivalence.

Please rerun all 31 hot-seat careers using the original seeds and confirm that the duplicate-club defect no longer occurs.

Please retain the new career-runner invariant preventing more than one human manager from controlling the same club.

### Existing affected saved games

As this defect also exists in the live 1.7.0 game, it is possible that an existing customer's saved career is already affected.

Please investigate how the corrected build behaves when loading a save containing:

- Two managers assigned to the same club.
- Outstanding offers for the same club.
- Players duplicated between squads as a consequence of the defect.

I would like to understand whether such games can be detected and safely recovered.

Please include this in the Q-d2 migration assessment if necessary.

No automatic reassignment of managers, deletion of players, financial adjustments or rewriting of existing customer records is authorised without a separately agreed recovery proposal.

## 3. Q38 – Youth coach wages

I'm happy with the implementation and the financial results.

Please retain the correction for both human-managed and computer-managed clubs.

A club that does not employ a youth coach should not pay a youth coach wage, regardless of who manages it.

I'm satisfied with the treatment of existing saves, the preservation of historical payments and the continued application of the highest-grade-employed-during-the-week rule.

I'm also satisfied with the 270-game balance comparison.

No further changes to staff wages, youth development or the financial balance are authorised.

Q38 can be considered complete, subject to the normal final wording review.

## 4. Q36 – Contracts test

I'm happy with the correction to `test-contracts.js`.

The fact that the corrected suite now catches its previous defective loop is particularly reassuring.

Please retain the corrected coverage permanently.

Where practical, the test should explicitly verify the intended number of completed weeks, rather than merely relying on its loop count.

Q36 can be closed.

## 5. Saved game determinism

I accept your correction to the original Q-d plan regarding random numbers in the customer build.

Please update the acceptance criterion to distinguish between:

- Complete preservation of the saved game state.
- Equivalent continuation when both copies receive the same random numbers.
- The existing customer-build behaviour when random numbers are not preserved.
- The separate rules-on preview, which retains its random-number state.

I am not requesting a change to the customer game's random-number behaviour.

However, reloading must never alter results, transactions, injuries, records or other events that have already been committed.

Please retain that safeguard throughout Q-d2 and interrupted-play testing.

## 6. Minor findings

### Q43 – Free-agent ageing

Please record and leave unchanged.

I don't consider this sufficiently significant to justify further work at this stage.

### Q44 – Youth teams left behind

Please briefly assess the practical consequences.

In particular, I would like to understand what happens if a manager returns to a club several seasons later and discovers the same youth players still there.

Can those players still be promoted, and are there any unintended development, financial or gameplay consequences?

If there is a straightforward correction that preserves our existing youth mechanics, please report it with an estimate.

I am not authorising an AI youth development system or a wider rewrite of the youth mechanics.

### Q45 – Bids for departed players

Although the Transfers screen prevents customers from accepting these bids, I would prefer the engine itself to reject an invalid transaction.

Given the Q42 findings, please establish whether a simple player-ownership and eligibility check at the point of accepting a bid would resolve this.

If it is a small, isolated defensive safeguard, please provide a proposed correction and estimate for approval.

No wider transfer-system changes are authorised.

### Q46 – Teams with insufficient players

Please retain the existing behaviour.

I don't want us to introduce new emergency-player or squad-management mechanics at this stage.

The important thing is that the game continues correctly and that injuries and suspensions resolve as intended.

### Q47 – Computer club finances

Please retain this finding in the longer-term gameplay balance backlog.

I appreciate that computer clubs accumulating large cash balances is unrealistic, but I don't want to reopen the financial model or AI club-management mechanics immediately before commercial release.

We can reconsider this after launch if it becomes a material gameplay issue.

## 7. Career testing and regression

I'm satisfied with the extent of the completed career testing and the additional boundary-state coverage.

I accept the reported regression result of 85 out of 88 suites passing, with the three previously accepted exceptions and their limits unchanged.

I'm also happy with the documented changes to the historical comparison suites, provided the older approved behaviours continue to be tested under their appropriate configurations and the full release configuration remains independently covered.

Please retain all previous reference builds, regression results and fault-injection checks.

Two small clarifications for the final report:

- The original plan proposed running both 25-season careers with and without starting youth players. Please confirm the coverage of those longer careers. If the two completed careers provide sufficient coverage, there is no need to duplicate them unnecessarily.
- The report records 736 simulated seasons and 664 season-end save/reload checks. Please clarify the difference so that the report accurately describes which season ends were tested.

Please complete the regression and integrity checks again following Q42.

## 8. Q-d1 closure and remaining estimate

Please proceed with Q42 now.

Once the correction is complete, please provide a short Q-d1 closeout containing:

- The final build and tested commit.
- Q42 regression results.
- The repeated hot-seat career results.
- Confirmation of player ownership and financial integrity.
- The full regression result.
- The updated backlog.
- The remaining development and defect allowance.

I'm happy with the current estimate of five working days of remaining planned acceptance development, together with the remaining 1.25-day defect allowance after Q42.

Please do not commence Q-d2 until we've reviewed the Q42 correction and formally closed Q-d1.

## 9. Remaining safeguards

All previously agreed safeguards remain unchanged.

No new functionality, speculative improvements or further dedicated performance optimisation is authorised.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very pleased with the thoroughness of the acceptance testing and particularly glad that we've identified this hot-seat defect before commercial release.

Please proceed with Q42.