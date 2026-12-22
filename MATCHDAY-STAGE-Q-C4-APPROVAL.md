# Stage Q, Q-c4 and the Q-d plan: John's formal approval (22 December 2026, 17:04)

**Received 22 December 2026, 17:04, as an attached text. Kept here word for word.**

It formally approves and closes Q-c4 and the whole Q-c performance stage at checkpoint `2ac4424`, build `1.8.0-matchday-qc3`,
tested code `494b2d5`, with the regression of 84 of 87 and the three agreed exceptions and limits unchanged. The less consistent
machine conditions are acknowledged; the remaining smoothness observations are assessed in normal gameplay in Q-d. No further
performance optimisation; options 10A and 10B stay parked. **The Q-d plan is approved**: six checkpoints, six working days, up to
1.5 days for approved defect corrections only, and the class A, B and C classification with his conditions. Q23 moves to Q-d3 as a
class B defect, to be reproduced and presented before any correction. **Q38: Option 2** (a youth coach of "None" costs £0 a week,
"None" used consistently, the other grades and roles and the youth development unchanged, the highest-grade-in-the-week rule kept,
prospective for existing saves), implemented and tested **at the start of Q-d1**, as a specifically authorised exception to the
feature freeze. Real-device migration: **Option A**, with real-device migration a mandatory Milestone 5 pre-launch requirement and
a migration recovery and rollback proposal before commercial deployment. The career lengths are approved, with a 50-season
single-player stress test if it fits the estimate. The customer release configuration is approved; he asks to confirm that the two
starting youth players are on by default for new games. Further acceptance coverage (first-time experience, interrupted play,
extreme states) within the existing checkpoints. The text catalogue as an Excel workbook. The release candidate provisionally
`1.8.0-rc.1`. **Q-d1 is authorised**; Q-d2 is not to start until Q-d1 is reviewed and approved.

---

Thanks for the comprehensive Q-c4 closeout and the proposed Q-d final acceptance plan.

I'm very pleased with the progress we've made throughout the performance optimisation stage.

I think we've achieved some substantial improvements, and I'm now ready to concentrate on final acceptance and getting the game ready for commercial release.

## 1. Formal Q-c4 and Q-c closure

I formally approve and close Q-c4 and the overall Q-c performance optimisation stage.

- Checkpoint commit: `2ac4424`
- Final build: `1.8.0-matchday-qc3`
- Tested game code: `494b2d5`

I accept the final regression result of 84 out of 87 suites passing, with the three previously agreed exceptions and all original limits unchanged.

I'm particularly pleased that the scene fingerprints remain identical and the whole-frame checksums matched in all three final runs.

I acknowledge the less consistent test-machine conditions during the final measurements.

Please retain those results and assess the remaining smoothness observations during normal gameplay in Q-d.

No additional dedicated performance optimisation is authorised.

Options 10A and 10B remain parked outside the current release roadmap.

## 2. Approval of the Q-d plan

I approve the proposed six-checkpoint structure and the estimated six working days, with a separate allowance of up to 1.5 working days for approved defect corrections.

Please retain the six individual review checkpoints.

I also approve the Class A, B and C defect classifications.

Please ensure:

- Class A findings are reported immediately.
- No Class A findings remain unresolved at final acceptance.
- Class B findings are presented with proposed corrections and estimates.
- Class C observations are recorded without unnecessary intervention.
- Every defect correction requires my approval before implementation.
- Each correction includes appropriate regression coverage.
- Any material increase in the estimated effort is reported before proceeding.

The contingency is an allowance for approved corrections, not blanket authorisation for additional development.

Q-d should be a genuine final acceptance stage, rather than another open-ended development cycle.

## 3. Q23 – Free kick after a sending-off

Please move Q23 into Q-d3 as a Class B visible defect.

I appreciate you identifying that this wasn't addressed during Q-c.

Given that the issue occurs approximately once every 60 matches, I would prefer to resolve it before commercial release, provided the correction is proportionate.

Please reproduce the issue and provide:

- Its underlying cause.
- Its frequency in the current release configuration.
- A representative short clip.
- The proposed correction.
- The estimated effort.
- Confirmation that the authoritative match result and statistics would remain unchanged.

Please present the proposed correction for approval before implementation.

## 4. Q38 – Youth coach

Option 2.

A club employing no youth coach should pay no youth coach wage.

Please implement:

- Consistent use of "None" for the lowest youth coach selection.
- An ongoing weekly wage of £0 when no youth coach is employed.
- Correct presentation in the Staff screen, Money Summary, Forecast and Statement.
- Existing wages retained for Average, Good and Excellent youth coaches.
- No changes to any other staff role.
- No changes to the previously approved youth development and intake calculations.

Please preserve the highest-grade-employed-during-the-week rule.

A manager who employs an Excellent youth coach and dismisses him during the same week must still pay the Excellent wage for that week.

Subsequent weeks with no youth coach should cost nothing.

Existing saves should receive the correction prospectively, without retrospective refunds or changes to historical financial records.

Please confirm how any already committed weekly wage is handled during migration.

As this changes a financial calculation, I would prefer the Q38 wage correction to be implemented and tested at the beginning of Q-d1, before the extended career and financial acceptance testing.

The final terminology can also be reviewed during Q-d5.

Please confirm the annual financial effect in each division, using the actual number of weeks for which staff are paid, and report any unexpected balance consequences.

This is a specifically authorised exception to the feature freeze. No other staff or youth development changes are authorised.

## 5. Real-device save migration

Option A.

Please complete the proposed same-origin browser migration testing during Q-d2.

Real-device migration from the existing live game must become a mandatory Milestone 5 pre-launch requirement.

Please add this explicitly to the Milestone 5 backlog and release checklist.

Before commercial deployment, I would also like a migration recovery and rollback proposal covering:

- Preservation of existing saved careers.
- Active games and named save slots.
- Failed or interrupted migration.
- Prevention of repeated migration.
- Recovery from an unsuccessful deployment, including compatibility with saves already migrated.

Please ensure the migration verification is completed before exposing existing customers' saves to any irreversible changes.

No separate test address or live deployment is authorised at this stage.

## 6. Testing on a cheaper phone

Please retain the six-times-slowed phone stand-in.

I will assess whether another older or lower-specification phone is available for a normal gameplay session.

This should be desirable where practical, rather than a dependency for completing Q-d.

If an additional device isn't available, retain broader real-device and browser compatibility testing for commercial preparation.

## 7. Extended career testing

I approve the proposed career lengths and configurations:

- Thirty ten-season careers.
- Two twenty-five-season careers.
- All five starting scenarios.
- Single-player and maximum hot-seat configurations.
- Testing with and without the starting youth players.

If it can be accommodated within the existing estimate without material additional effort, please also complete one fifty-season single-player stress test.

I would particularly like long-term checks covering player regeneration, ageing, retirements, finances, historical records, season numbering and storage growth.

Please advise before proceeding if the additional test requires significant extra effort.

## 8. Customer release configuration

I approve the proposed standard customer release configuration with all approved customer rules and the substitution rules off.

Please continue to test the rules-on preview separately.

One clarification regarding the two starting youth players: our original intention was for new customers to experience the youth team immediately.

Please confirm that this feature is enabled by default for new customer games and applies to the relevant starting scenarios and human managers, as previously approved.

No further change is authorised unless the implementation differs from the original approved requirement.

## 9. Additional final acceptance coverage

Please ensure the following areas are covered within the existing checkpoints, reusing existing tests wherever appropriate.

### First-time customer experience

Verify the journey from a clean first launch, with no saved game or preferences, through to:

- Creating a new game.
- Selecting a scenario and club.
- Navigating the management screens.
- Completing the first match.
- Saving, closing and reopening the game.

Please record genuine defects or circumstances in which a new customer could become stuck.

No new onboarding functionality is requested.

### Interrupted gameplay

Check the game's recovery when:

- The browser is moved into the background.
- The phone is locked and unlocked.
- The customer returns after an extended absence.
- The browser is refreshed or closed during a match week.
- Match commitment or continuation buttons are pressed repeatedly.
- A season transition is interrupted.

The game must recover in accordance with its intended save and match commitment rules, without duplicated weeks, transactions, results or damaged saves.

### Extreme game states

Please confirm coverage of relevant boundary conditions, including:

- Minimum and maximum squad sizes.
- Multiple injuries and suspensions.
- Insufficient available players.
- Severe financial difficulties.
- Maximum stadium development.
- Unusually large bank balances.
- Full youth teams.
- Manager dismissals and changes of club.
- Maximum hot-seat games approaching storage limits.

Please reuse existing suites where they already provide sufficient coverage.

I don't want unnecessary duplication of testing or expansion of the development scope.

## 10. Matchday and performance acceptance

I'm happy with the proposed Q-d3 visual sweep.

Please retain all the previously recorded artwork, animation, camera, offside, penalty and matchday observations.

The existing decisions regarding Q25 and Q30 remain unchanged.

Please provide representative stills and short clips where appropriate, at the sizes and matchday pace customers will actually experience.

I would prefer to assess performance on my Galaxy through normal gameplay rather than another dedicated comparative benchmarking session.

If a noticeable freeze or slowdown is identified, we can undertake a targeted measurement.

The previously accepted performance exceptions remain in place.

## 11. Comprehensive text review

I'm happy with the proposed timing of my text review towards the end of Q-d.

Please prepare the complete customer-facing text catalogue in an editable format, preferably an Excel workbook.

Where practical, please include columns for:

- Unique text reference.
- Screen or area.
- Context.
- Existing wording.
- Proposed replacement wording, initially blank.
- Notes and dynamic variables.

Please group the catalogue into sensible sections covering all screens, instructions, messages, warnings, reports, commentary, news, financial information, scouting, How to Play, What's New and About.

Dynamically generated text should include its variations and representative examples.

My aim is to establish consistent British English, authentic football terminology and wording appropriate to the game's setting.

The game should explain its mechanics without unnecessarily advising managers which decisions to make.

Please do not undertake a general editorial rewrite before my review.

I will return a consolidated set of amendments.

## 12. Release candidate

I approve the proposed Q-d6 exit criteria.

Please provisionally name the first release candidate `1.8.0-rc.1`, provided this is compatible with the existing versioning and update mechanisms.

The release candidate must contain all approved corrections and final wording changes.

Please retain full regression, financial integrity, save compatibility, match viewing equivalence and graphical integrity testing.

Every outstanding finding must be either resolved or explicitly accepted, with no unresolved Class A defects.

My final acceptance remains required.

## 13. Authorisation to proceed with Q-d1

Please record my formal approval and closure of Q-c4 and the overall Q-c performance optimisation stage.

I approve the Q-d plan with the decisions and clarifications above.

Please proceed with Q-d1, including:

- The specifically authorised Q38 youth coach wage correction.
- The Q36 correction to `test-contracts.js`.
- Extended career and financial acceptance testing.
- All other agreed Q-d1 requirements.

Please confirm whether the additional acceptance coverage fits within the proposed estimate and flag any material increase before undertaking it.

At the completed Q-d1 checkpoint, please provide:

- The completed checkpoint report.
- Career testing results and coverage.
- Financial reconciliation results.
- Contract testing results.
- Save and storage measurements.
- Any findings classified by severity.
- Proposed corrections and estimated effort.
- The remaining Q-d estimate.

Please do not commence Q-d2 until Q-d1 has been reviewed and formally approved.

## 14. Remaining roadmap and safeguards

Our roadmap remains:

- Q-d – Final acceptance and release-candidate testing.
- Milestone 5 – Commercial release preparation, including Mixpanel validation and real-device save migration.
- Milestone 6 – Marketing and commercial launch.

No new functionality, speculative improvements or further dedicated performance optimisation is authorised.

All existing development safeguards remain unchanged.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very pleased with the progress.

I consider the main development of Soccer Manager '91 substantially complete. Our priority now is to confirm that the game is reliable, polished and ready for commercial preparation.

Please proceed with Q-d1.