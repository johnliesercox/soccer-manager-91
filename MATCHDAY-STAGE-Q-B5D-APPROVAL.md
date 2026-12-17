# Stage Q, Q-b5d: John's approval and closure, and his requirements for the Q-b5e plan (17 December 2026, 22:21)

**Received 17 December 2026, 22:21, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5D.md`. Kept here word for word.**

It formally approves and closes Q-b5d at checkpoint commit `23c13df`, build `1.8.0-matchday-qb5d`, tested code `16bd3c2`;
approves the text match as built with all five Option A decisions, the 44-point first-half buttons in the rules-on preview, the
first half of about 23 seconds with the wording "about 20 seconds" kept, and longer shoot-outs; asks for no further amendments and
no further work on UI14; accepts the regression of 79 of 82 with the three known exceptions and their limits unchanged, and the new
module on the presentation safeguard's list; asks that both regression records and the 430 ms setup measurement be kept for Q-c,
with tap-to-first-line still part of Q-c. For Q-b5e it asks for a consolidated implementation plan confirming the agreed
requirements of UI13 with Q33, UI17, UI18, UI21 with Q32 and UI22, and for the time-weighted youth coach proposal with seven worked
cases, before any gameplay change is made; "Please do not implement this mechanic until we have agreed the proposal." Nothing below
this line is mine.

---

Thanks for the comprehensive update.

I'm very pleased with the progress on Q-b5d. The text-based match viewer appears to have delivered exactly what we wanted, and the playback timings are particularly encouraging.

## 1. Text match approval

I'm happy with the implementation of all five Option A decisions:

- Every chance from the planned match timeline.
- Newest commentary first.
- Pause, Resume, 2x and Skip.
- Extra time and penalty shoot-outs told in full.
- Revised viewing duration wording.

The three match viewing options now provide genuinely different experiences, which I think will be a considerable benefit to the finished game.

I'm particularly pleased with the equivalence testing and the fact that the text match doesn't prepare unnecessary graphical scenes or consume additional random numbers.

## 2. Minor changes and observations

I'm happy with all the changes and observations you've identified.

The four first-half buttons being 44 points high is perfectly acceptable, particularly given the benefit of keeping the entire comparison visible on smaller phones.

I'm also happy with the first-half playback taking approximately 23 seconds and retaining the existing "about 20 seconds" wording.

Longer penalty shoot-outs are entirely acceptable. I would much rather retain the excitement of following every penalty than unnecessarily shorten the playback.

I'm pleased that the playback control issues and long club name formatting were identified and corrected during testing.

No further amendments are required at this stage.

## 3. Regression and performance

I accept the reported regression result of 79 out of 82 suites passing, with only the three known exceptions remaining:

- Match setup: 430 ms against 400 ms.
- Q25 – Paint-ahead.
- Q30 – Camera panning: 153 against 150.

All existing limits remain unchanged.

I'm happy with the addition of the new text match module to the presentation safeguard's approved list, given that this was an explicitly authorised change and the underlying engine protection remains intact.

Please retain both regression records.

The latest setup measurement of 430 ms is encouraging, but please retain it alongside all the previous measurements for controlled comparison during Q-c.

The separate tap-to-first-line measurement for text matches also remains part of Q-c.

## 4. Formal Q-b5d approval

I formally approve and close Q-b5d at checkpoint commit `23c13df`, build `1.8.0-matchday-qb5d`, with the tested code at `16bd3c2`.

Please retain all previous checkpoints, regression records, comparison builds and approved functionality.

No further work on UI14 is required at this stage.

The graphical matchday artwork, pace, highlights and replay behaviour remain unchanged.

## 5. Next checkpoint – Q-b5e

Our next checkpoint is the previously agreed gameplay and balance adjustments.

Before implementation begins, please provide a consolidated implementation plan for Q-b5e, confirming the following agreed requirements.

### UI13 / Q33 – Scout search pagination

Retain the agreed scout-dependent limits:

- Useless – 5 players.
- Average – 10 players.
- Good – 20 players.
- Excellent – All matching players, with pagination of 40 players per page.

Please close the repeated search loophole, ensuring that repeatedly performing the same search within the same week does not generate a different list of players.

Please retain the existing scouting restrictions and ensure trivial changes to search criteria cannot simply bypass the intended limitations.

The search process must not interfere with the match engine's random numbers.

### UI17 – Financial ledger

Increase the financial ledger from 200 to 400 entries.

Please retain the approved Summary, Forecast and Statement layouts.

Older saves should continue to display only the historical information actually available. Previously discarded transactions must not be reconstructed or invented.

Please verify save compatibility, exact financial reconciliation and the additional storage requirements.

### UI18 – Ground safety

The previously approved figures are:

- Safety improvement cost reduced from 40p to 15p per seat per safety point.
- Starting safety calculated as 60 + 25 × prestige / 64, retaining the existing variation of plus or minus 8.
- Fallen Giant starting safety of 50.

Please retain the existing:

- Safety deterioration of 0.25 points per week.
- Crowd trouble calculations.
- Fines.
- Board confidence consequences.
- Capacity restrictions.
- Fallen Giant stadium size and upkeep costs.

The revised improvement costs should apply to existing games, but their existing safety levels should not be retrospectively changed.

No wider changes to the ground safety mechanics are authorised.

### UI21 / Q32 – Staff wages

As previously approved, the highest grade employed during the week should determine that week's wage for each staff role.

Managers should remain free to change staff without an arbitrary once-per-week restriction.

Please retain the requirement to clearly communicate:

- The wage committed for the current week.
- The ongoing weekly wage based on the staff currently employed.

There should be no double charging or retrospective charges on existing saves.

Please ensure the financial forecast and weekly statement correctly reflect the revised staff wage mechanics.

### UI21 / Q32 – Time-weighted youth coach benefits

This is the remaining decision requiring my approval.

As previously discussed, I would prefer a system that reflects how long each grade of youth coach has actually been employed, rather than using the lowest grade employed during the second half of the season.

A manager who employs an Excellent youth coach for most of the season should receive a benefit reasonably proportionate to their investment.

Equally, employing an Excellent youth coach immediately before the summer intake should not provide the full benefit of employing one throughout the season.

Please provide your recommended calculation, with examples covering:

- No youth coach throughout the season.
- An Excellent youth coach throughout the season.
- An upgrade halfway through the season.
- An Excellent youth coach dismissed shortly before the summer intake.
- An Excellent youth coach hired for the final week only.
- Multiple staff changes during the season.
- Existing saves and managers changing clubs.

Please explain how the calculation affects both the number of youth prospects and their potential, where applicable.

I'm looking for the simplest fair solution that closes the exploit without unnecessarily complicating the youth development system.

Please do not implement this mechanic until we have agreed the proposal.

### UI22 – Starting youth team players

Please retain the previously approved approach:

- Two youth team players available from Season 1, Week 1 at each human manager's starting club.
- Generated using the existing youth intake mechanics.
- Realistic ages, skills and potential.
- Existing youth wages, capacity, development and promotion rules retained.
- Existing annual youth intake retained.
- No additional youth players retrospectively added to existing saves.
- No expansion into computer-controlled youth academies.

The players should feel like ordinary youth prospects rather than guaranteed first-team solutions.

## 6. Q-b5e safeguards and testing

Unlike the previous interface checkpoints, Q-b5e includes specifically approved changes to the game's underlying rules.

Please keep these changes clearly separated and documented, with individual commits where practical, so any unexpected consequences can be traced to the relevant change.

Please retain the previously agreed switches or creation options and demonstrate that established regression fingerprints remain unchanged when the new mechanics are switched off.

With the approved mechanics enabled, please verify:

- The staff wage and repeated scout search exploits are closed.
- The revised ground safety economics behave as agreed.
- The financial forecast and statement remain accurate under the new rules.
- Existing saves continue to function correctly.
- New game creation behaves correctly across all starting scenarios.
- Hot-seat privacy and functionality are preserved.
- Save and reload cannot bypass the new restrictions.
- Match viewing options continue to produce identical outcomes when the same managerial decisions are made.
- No unrelated gameplay balance changes have been introduced.

Please distinguish expected changes resulting from the newly approved rules from genuine regressions.

All existing regression and performance thresholds remain unchanged.

## 7. Remaining roadmap

Following Q-b5e, our roadmap remains:

- Q-b5f – Documentation and Q-b5 closeout.
- Q-c – Performance optimisation.
- Q-d – Final acceptance and release-candidate testing, including my comprehensive text review.
- Milestone 5 – Commercial release preparation, including Mixpanel validation.
- Milestone 6 – Marketing and commercial launch.

The correction to test-contracts.js remains required before final acceptance.

The Mixpanel review remains scheduled for Milestone 5. No investigation of historical analytics figures or additional tracking work is required now.

Please retain all existing development safeguards, regular work-in-progress commits and preservation of approved checkpoints.

Everything remains on milestone-4-matchday.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

## 8. Next steps

Please formally record the closure of Q-b5d.

I'd now like to see your consolidated Q-b5e implementation plan and the outstanding time-weighted youth coach proposal before we proceed with the gameplay changes.

I'm happy with our progress and the existing estimate of 2.5 working days for Q-b5e, subject to your confirmation.

Thanks again. We're getting very close to completing the initial final version of the game.
