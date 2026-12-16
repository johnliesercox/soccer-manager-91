# Stage Q, Q-b5a: John's approval and closure, and his requirements for Q-b5b (16 December 2026, 22:04)

**Received 16 December 2026, 22:04, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5A-CLOSEOUT.md`. Kept here word for word.**

It formally approves and closes Q-b5a at checkpoint commit `c71d1ee`, build `1.8.0-matchday-qb5a2`, tested code `1befb25`; leaves the
one extreme case of the For sale table at 360 points as it is, kept as an observation for Q-d; accepts the regression of 73 of 76 with
the three known exceptions and their limits unchanged; keeps the regression runner, its prerequisite checks, the whole-file build and
the practice of marked work-in-progress pushes for all future checkpoints; and sets out what the layouts of Q-b5b must show, to be
seen by him at phone size before anything is built. Nothing below this line is mine.

---

Thanks for the update. I'm pleased with the progress and how you've addressed the remaining Q-b5a requirements.

## 1. Q-b5a completion

I'm happy with the implementation as described for:

- UI08 – Consolidated scout report.
- UI24 – Home Crowds view.
- Q34 – For Sale table correction.
- The two revised scouting explanations.
- The automated regression prerequisites.

I'm also happy with the minor wording adjustments you made for accuracy.

## 2. Remaining 360-point table issue

Please leave this as it is.

Given that nothing is clipped, all the information remains visible and the issue only occurs in an extreme combination of player names and transfer prices, I don't think further work is justified at this stage.

Please retain the observation for Q-d, but only revisit it if it becomes noticeable during normal gameplay.

## 3. Regression and development safeguards

I accept the final regression result of 73 out of 76 suites passing, with only the three known exceptions remaining:

- Match setup: 468 ms against 400 ms.
- Q25 – Paint-ahead.
- Q30 – Camera panning: 153 against 150.

All existing limits remain unchanged.

I'm particularly pleased that test-hof.js and all 29 development split checks passed during the full regression itself.

Please retain the automated regression runner, prerequisite checks and atomic build-file writing process for all future checkpoints.

The approach of regularly pushing clearly identified work-in-progress commits is also approved. Please continue to distinguish between work in progress, completed checkpoints and formally approved checkpoints.

## 4. Formal Q-b5a approval

I formally approve and close Q-b5a at checkpoint commit `c71d1ee`, build `1.8.0-matchday-qb5a2`, with the tested code at `1befb25`.

Please retain all earlier checkpoints, regression records and comparison builds.

No further interface work relating to Q-b5a is required at this stage.

## 5. Next checkpoint – Q-b5b

Please move on to Q-b5b, covering:

- UI16 – Financial forecasting.
- UI17 – Weekly financial statements.

As agreed, I would like to see both proposed layouts at phone size before implementation begins.

For the financial forecast, please remember the following requirements:

- Estimated annual turnover.
- Estimated annual operating costs.
- Estimated annual operating profit or loss.
- Player wages calculated over 52 weeks.
- The ten-week summer wage payment clearly identified.
- Forecast closing cash balance.
- Estimated time until the overdraft limit is reached.
- Known scheduled receipts and payments included where practical.
- A clear distinction between operating performance and cash movements.
- Clear labelling of estimates and assumptions.

For the weekly financial statement, please retain our agreed bank statement-style approach:

- Opening balance.
- Weekly net movement.
- Weekly closing balance.
- Expandable individual transactions.
- The current incomplete week clearly identified.
- Summer transactions separately identifiable.
- Exact reconciliation to the current cash balance.
- Clear identification of incomplete or unavailable historical information.

The proposed expansion of the ledger from 200 to 400 entries remains scheduled for Q-b5e.

I would particularly like the financial information to be easy to understand on a mobile phone, without requiring the manager to work through unnecessarily complicated tables.

Please show me the proposed layouts before building the screens.

## 6. Outstanding decisions and roadmap

All previously agreed decisions remain in place, including the ground safety changes, Fallen Giant starting safety of 50, staff wage calculation, scout search changes and starting youth team players.

The time-weighted youth coach proposal remains outstanding and requires my approval before implementation in Q-b5e.

Our remaining roadmap is unchanged:

- Q-b5b – Financial management.
- Q-b5c – Pre-match comparison and navigation.
- Q-b5d – Text-based match viewer.
- Q-b5e – Approved gameplay and balance adjustments.
- Q-b5f – Documentation and closeout.
- Q-c – Performance optimisation.
- Q-d – Final acceptance and release-candidate testing.
- Milestone 5 – Commercial release preparation.
- Milestone 6 – Marketing and commercial launch.

The existing planning estimate remains twelve working days for Q-b5, plus the additional half-day approved for Home Crowds.

All existing safeguards remain in place. Everything remains on `milestone-4-matchday`, with no merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build authorised.

Thanks again. I'm looking forward to seeing the proposed financial management screens.
