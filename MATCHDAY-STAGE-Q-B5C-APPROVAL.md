# Stage Q, Q-b5c: John's approval and closure, and his requirements for Q-b5d (17 December 2026, 15:57)

**Received 17 December 2026, 15:57, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5C.md`. Kept here word for word.**

It formally approves and closes Q-b5c at checkpoint commit `19f87cf`, with the report correction at `b108283`, build
`1.8.0-matchday-qb5c`, tested code `5f65e19`; approves UI09 and UI10, both Option A decisions, the hot-seat navigation, the Goal
replays switch and the protection against repeated taps; accepts the scouting balance result with no further change; keeps the two
explanatory lines, asking that the stated viewing durations be checked during Q-b5d; asks for no work on past Mixpanel figures and
sets a formal review of the analytics for Milestone 5; asks that `test-contracts.js` be corrected before final acceptance; accepts
the regression of 77 of 80 with the three known exceptions and their limits unchanged; asks that Q-c's benchmarks keep five timings
apart; and moves on to Q-b5d (UI14, the text match), with the proposed interface, playback timing and navigation to be seen by him
at phone size before anything is built. Nothing below this line is mine.

---

Thanks for the comprehensive update.

I'm pleased with the progress on Q-b5c, particularly given the potential complexity of moving the match commitment point.

The testing results are encouraging, and I'm happy with the implementation as described.

## 1. Pre-match screen and navigation

I'm happy to approve:

- UI09 – Pre-match team comparison.
- UI10 – Back to Club from Matchday.
- Option A for the match plan comparison.
- Option A for the rules-on preview.
- The revised hot-seat navigation.
- The relocation of the Goal replays switch.
- The additional protection against repeated taps.

I'm particularly pleased that the three comparison games produced identical saved game states after every one of the 26 weeks tested.

Please retain the new regression safeguards and the existing engine and save format.

I'm also happy with the treatment of weeks without matches, weeks with two matches and the different half-time settings in the rules-on preview.

The additional tap in hot-seat games is acceptable given the benefit of allowing each manager to review their fixture before confirming that they are ready.

## 2. Scouting balance

I'm happy with the results of the scouting balance investigation.

All six existing limits remain satisfied, and the additional numerical information does not appear to introduce a meaningful gameplay advantage beyond the existing scouting information.

This is exactly what I was hoping to achieve.

Please retain the comparison figures and the existing scout-dependent information restrictions as implemented.

I don't think any further scouting balance changes are required as part of Q-b5c.

The previously agreed staff wage and scout search changes remain scheduled for Q-b5e.

## 3. Minor layout differences and explanatory text

I'm happy with the Goal replays switch being 44 points high.

Please retain the two explanatory lines for now.

However, I would like us to check whether the stated viewing durations are still accurate, particularly following the changes to the graphical matchday pace, highlights and replays.

We can address this during Q-b5d, when we introduce the text-based match viewer.

It would be useful for the manager to have an approximate understanding of how long each match viewing option takes.

There is no need to change the actual graphical matchday pace or replay behaviour to match the wording.

As previously discussed, I intend to carry out a comprehensive review of the game's text towards the end of Q-d, before commercial preparation.

There is no need to reopen previously approved screens for wording changes at this stage.

## 4. Mixpanel and usage statistics

I'm not concerned about whether previous development or testing activity has affected the historical Mixpanel statistics.

I used to regularly review the statistics in Mixpanel, including game_started, season_completed and the other events we previously introduced.

There is no need to investigate or correct historical figures.

What is important to me is that the statistics are accurate once we enter the commercial phase of Soccer Manager '91.

Please retain the safeguards preventing development builds and automated testing tools from sending customer usage events.

I would like to include a formal review of our Mixpanel integration during Milestone 5 – Commercial Release Preparation, before public launch.

This should include:

- A review of all existing analytics events and their definitions.
- Verification that each event fires correctly and at the appropriate time.
- Checks for duplicate events.
- Verification across the different match viewing options, saved games, season transitions and hot-seat functionality, where applicable.
- Verification of offline behaviour.
- Separation of development, testing and commercial customer statistics.
- A clean commercial reporting baseline, without necessarily deleting historical data.
- A review of whether any additional analytics events would be useful from a commercial perspective.
- Confirmation that usage tracking is consistent with our privacy policy and applicable consent requirements.

We can agree the precise analytics requirements when we reach Milestone 5.

For now, I'm happy with the corrections you've made. No further Mixpanel work is required during Q-b5, and this should not delay our existing roadmap.

## 5. Existing testing issues

I'm happy with the corrections to the save compatibility and substitution performance tools.

Regarding test-contracts.js, please retain the observation in the testing backlog.

I would like the test corrected so that it actually covers the intended number of weeks before we complete final acceptance.

There is no need to delay Q-b5c or undertake a wider review of the test suite at this stage.

Please also retain the successful fault-detection checks. I'm pleased that all 22 deliberately introduced faults were ultimately identified.

## 6. Regression and performance

I accept the full regression result of 77 out of 80 suites passing, with only the three known exceptions remaining:

- Match setup: 578 ms against 400 ms.
- Q25 – Paint-ahead.
- Q30 – Camera panning: 153 against 150.

All existing limits remain unchanged.

Please retain the latest setup-time and phone performance measurements for Q-c.

I'm satisfied with the explanation that the development machine conditions are affecting the measurements and that the back-to-back testing has not demonstrated a meaningful regression.

Please ensure the Q-c benchmark comparisons clearly distinguish between:

- Opening the Pre-match screen.
- Processing the week after selecting a match option.
- Tap-to-first-picture time.
- Graphical match setup time.
- Time to receive an instant result.

As the navigation has changed, we should ensure our future performance comparisons are genuinely like for like.

The controlled real-device benchmarking on my Galaxy S23 Ultra remains scheduled for Q-c.

## 7. Formal Q-b5c approval

I formally approve and close Q-b5c at checkpoint commit `19f87cf`, including the report correction at `b108283`, build `1.8.0-matchday-qb5c`, with the tested code at `5f65e19`.

Please retain all previous checkpoints, regression records, comparison builds and the updated testing safeguards.

No further work on UI09 or UI10 is required at this stage.

## 8. Next checkpoint – Q-b5d

Please move on to Q-b5d:

**UI14 – Text-based match viewer.**

As previously agreed, I would like to see the proposed interface at phone size before implementation begins.

The intention is to provide three distinct ways of experiencing a match:

1. Watch the graphical match.
2. Follow the text-based match.
3. Receive an instant result.

I would like the text-based option to retain the excitement of following a match as it unfolds, while allowing managers to progress through a season considerably faster than when watching every graphical match.

Please retain our previously agreed requirements:

- A progressing match clock.
- Written commentary based on the authoritative match events.
- Goals, significant chances, saves, bookings, injuries and substitutions where applicable.
- Short pauses for particularly important incidents.
- A target duration of approximately 50 seconds for a normal match, with a maximum target of around 60 seconds, excluding managerial decision time.
- The ability to skip to the result.
- Appropriate half-time management when the substitution rules are enabled.
- Consistency with the Premium Dark design.
- Clear presentation on mobile devices.

Please reuse the previous text-based match viewer and existing commentary functionality wherever appropriate.

The graphical matchday experience, approved artwork and 2.0x pace must remain unchanged.

All three viewing options must produce identical authoritative match outcomes, statistics, financial movements and saved game states when the same managerial decisions are made.

The text viewer must not generate fictional match incidents or independently simulate a different match.

Please also consider how the text-based option works in:

- Extra time and penalty shoot-outs.
- Weeks with two matches.
- Hot-seat games.
- The rules-on preview.
- Matches interrupted for half-time managerial decisions.

These should be supported through the existing game functionality rather than introducing new gameplay mechanics.

Please provide the proposed layouts, playback timing and navigation approach before building the text viewer.

## 9. Remaining roadmap

Our roadmap remains unchanged:

- Q-b5d – Text-based match viewer.
- Q-b5e – Approved gameplay and balance adjustments.
- Q-b5f – Documentation and closeout.
- Q-c – Performance optimisation.
- Q-d – Final acceptance, including my comprehensive text review.
- Milestone 5 – Commercial release preparation.
- Milestone 6 – Marketing and commercial launch.

The time-weighted youth coach proposal remains outstanding and requires my approval before implementation in Q-b5e.

I'm happy with our progress against the existing timeline.

Please continue with regular work-in-progress commits, the automated regression process and all existing development safeguards.

Everything remains on milestone-4-matchday.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm looking forward to seeing the proposed text-based match viewer, which I think will be an important addition to the finished game.
