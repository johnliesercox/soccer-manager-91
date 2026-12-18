# Stage Q: John's approval of Q-b5f (closing Q-b5), and his decisions on the Q-c plan (18 December 2026, 19:01)

**Received 18 December 2026, 19:01, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5F.md` and `MATCHDAY-STAGE-Q-C-PLAN.md`.
Kept here word for word.**

It formally approves and closes Q-b5f at checkpoint commit `8217528`, build `1.8.0-matchday-qb5f`, tested code `7a8fd38`, and
with it Q-b5 as a whole. It accepts 82 of 85 with the three known exceptions, all limits unchanged. It approves the Q-c plan and
all five decisions (C1 to C5) with clarifications: cold and warm performance kept apart; the customer build and the rules-on
preview kept apart; the regression stopwatch and its 400 ms limit kept beside the new benchmark; long frames in planned
transitions recorded; memory growth from filling caches told apart from a leak; preparing ahead on the Pre-match screen under the
listed integrity safeguards, measured both as separate transitions and from Play the match to the first picture; the first half
not rebuilt, with its immutability kept; any change to a frame reference shown to him first. It authorises Q-c1 only; no
optimisation work until the first Galaxy session and the final acceptance criteria have been reviewed. Nothing below this line
is mine.

---

Thanks for the update and the comprehensive Q-c performance optimisation proposal.

I'm very pleased that we've now completed all 24 of our agreed Q-b5 requirements and reached our initial feature-complete version of Soccer Manager '91.

We've made considerable progress, and I'm particularly looking forward to concentrating on performance and responsiveness now that the major gameplay and interface development is complete.

## 1. Formal Q-b5f approval and Q-b5 closeout

I'm happy with the reported documentation updates to How to Play, What's New and About.

I'm also happy with the removal of the two remaining pieces of prescriptive advice in the sections you updated.

Our principle remains that the game should explain its mechanics and provide managers with useful information, without telling them which decisions to make.

I will undertake my comprehensive review of the game's text towards the end of Q-d, before commercial preparation.

I accept the final regression result of 82 out of 85 suites passing, with only the three known exceptions remaining:

- Match setup: 840 ms against 400 ms.
- Q25 – Paint-ahead.
- Q30 – Camera panning: 153 against 150.

All existing limits remain unchanged.

I formally approve and close Q-b5f at checkpoint commit `8217528`, build `1.8.0-matchday-qb5f`, with the tested code at `7a8fd38`.

This also formally closes Q-b5 as a whole.

Please retain all previous approved checkpoints, regression records, comparison builds and the consolidated record of all 24 requirements and related fixes.

I'm happy with the outstanding items being carried forward to their agreed stages.

## 2. C1 – Benchmarking methodology

Agreed.

I'm happy with the proposed approach of:

- Establishing the baseline before undertaking optimisation.
- Using Q-b5f as the fixed reference build.
- Alternating reference and optimised builds within the same testing session.
- At least five runs of each build on the development machine.
- Using a fixed set of representative matches.
- Recording the median and slower performance measurements.
- Recording the machine calibration for each session.
- Running benchmarks separately from the full regression.
- Retaining my Galaxy S23 Ultra as the primary real-device reference.

Given the variation in the development machine's performance, I agree that measurements taken on different days should not be used in isolation to claim improvements.

Please retain the existing regression stopwatch and its original limit alongside the new controlled benchmark. The new benchmark should complement rather than replace the established check.

I would also like us to distinguish between:

**Cold performance**

The first match after launching the game, before the relevant matchday resources have been prepared or cached.

**Warm performance**

Subsequent matches where some resources may already have been prepared or cached.

Both are important to the customer experience.

Please ensure the reference and optimised builds are tested under equivalent conditions.

The benchmark should also distinguish between the standard customer build and the rules-on preview, particularly where their match setup and half-time requirements differ.

## 3. C2 – Provisional acceptance criteria

Agreed.

I'm happy with the proposed acceptance criteria in section 6, subject to reviewing the controlled baseline at the end of Q-c1.

In particular, I would like to retain:

- Match setup of approximately 300 ms on the calibrated development machine.
- 250 ms as the stretch target.
- The existing 400 ms regression limit.
- Galaxy match setup aiming towards 250 ms or less.
- First-half tap-to-first-picture of 350 ms or less.
- Second-half tap-to-first-picture of 450 ms or less.
- No individual frame exceeding 250 ms outside planned transitions.
- Galaxy slow frames of 0.5% or less, without unnecessarily regressing from its previous performance.
- Simulated slower-phone slow frames below the existing 1% limit.
- Camera and paint-ahead tests passing without changing their limits.
- Main navigation screens responding within approximately 100 ms.
- Other key transitions responding within approximately 300 ms on my Galaxy.
- No sustained memory growth over repeated matches.

Please establish the actual memory baseline before proposing the final memory acceptance criteria.

I would prefer to distinguish between legitimate memory growth caused by initial cache population and continuing memory growth that indicates a leak.

Please also record any unusually long frames during planned transitions. Although we may distinguish these from normal match playback for acceptance purposes, they are still part of the customer experience.

The final acceptance figures should be proposed at the end of Q-c1, before optimisation begins.

I'm keen to achieve meaningful improvements, but not at the expense of graphical quality, animation quality, gameplay functionality or engine integrity.

## 4. C3 – Checkpoints

Agreed to all four checkpoints separately:

- Q-c1 – Baseline and profiling.
- Q-c2 – Setup and first picture.
- Q-c3 – Smoothness and memory.
- Q-c4 – Responsiveness and closeout.

I would prefer to retain the separate review stages rather than combine Q-c2 and Q-c3.

Each checkpoint should provide the relevant before-and-after measurements, technical findings, any outstanding issues and regression results.

Please retain individual work-in-progress commits for each optimisation wherever practical, so that we can identify precisely which changes have delivered the improvements.

## 5. C4 – Galaxy testing sessions

Agreed.

I'm happy with the proposed three benchmarking sessions on my Galaxy S23 Ultra:

1. At the end of Q-c1, to establish the baseline.
2. After Q-c2, to assess setup and first-picture improvements.
3. At the end of Q-c4, for final performance acceptance.

Three alternating runs of the reference and new build per session sound reasonable.

Please provide straightforward instructions and appropriately labelled benchmark builds for each session.

I would like the testing to be reasonably easy to perform, without requiring me to undertake unnecessary manual measurements.

Please retain the safeguards ensuring that benchmark builds cannot interfere with my existing saved games or send usage events to Mixpanel.

Where practical, retain consistent phone conditions between runs, including browser, battery settings and device temperature.

## 6. C5 – Preparing ahead on the Pre-match screen

Agreed.

I like the idea of preparing the result-independent elements of the match while the manager is on the Pre-match screen.

I'm happy for this to include:

- Stadium artwork.
- Player kits.
- Relevant player sprite sheets.
- Officials.
- Other graphical resources that do not depend on the match outcome.

However, the following safeguards are particularly important.

### Pre-match integrity

The Pre-match screen must continue to:

- Play no matches.
- Advance no weeks.
- Consume no game random numbers.
- Process no financial transactions.
- Make no changes to the saved game merely through viewing the screen.
- Reveal no information that the manager is not entitled to see.

The match itself must only be simulated once the manager has committed to the appropriate match option.

Back to Club must continue to leave the game in the same underlying state.

### Overall responsiveness

Please ensure we don't simply move the performance delay from opening the match to opening the Pre-match screen.

Ideally, the Pre-match screen should appear promptly, with the result-independent preparation taking place without noticeably affecting its responsiveness.

Please measure both the individual transitions and the overall time from Play the match to the first picture, including cases where the manager selects Watch immediately.

It would be useful to understand how much benefit comes from genuinely reducing work and how much comes from completing useful work while the manager reviews the Pre-match screen.

### Text match and instant result

Please ensure graphical preparation does not unnecessarily delay:

- Text match.
- Instant result.
- Returning to the club.
- Moving to another management screen.

If the manager immediately chooses one of these options, any unnecessary graphical preparation should be avoided or safely stopped where practical.

### Changes to the match or club

Please ensure prepared resources remain valid if the manager returns to the club and makes changes before the match.

Any cached information that is no longer applicable must be safely refreshed.

This should also be covered for weeks containing two matches and hot-seat games, without compromising privacy or retaining unnecessary resources.

I don't want this to become an overly complicated caching system, but I do want to ensure the optimisation delivers a genuine customer benefit.

## 7. Graphical matchday and half-time

I'm particularly interested in the proposal to avoid rebuilding the first half when preparing the second.

The previous measurements suggest this could make a meaningful difference to the half-time experience.

Please retain:

- First-half immutability.
- Correct application of half-time managerial decisions.
- Existing substitutions and tactical functionality.
- Existing graphical matchday pace of 2.0x.
- Approved artwork and animation quality.
- Existing highlights and replay behaviour.
- The integrity of the match timeline.

The second-half optimisation must not change anything that occurred during the first half or prevent newly committed managerial decisions from being represented correctly.

Please also retain the existing text match functionality and its independent playback speed.

## 8. Camera, paint-ahead and smoothness

I'm happy for Q25 and Q30 to be addressed during Q-c3 as proposed.

Please retain all existing acceptance thresholds.

The three known regression exceptions should only be considered closed when the relevant checks genuinely pass.

Regarding the camera and painting-ahead work, I understand that correcting these issues could potentially produce a small difference in an affected frame.

If that proves necessary, please show me the specific visual difference before changing the approved frame references.

I don't want the frame checksum safeguard weakened simply to accommodate an optimisation, but equally I don't want it to prevent us correcting a genuine existing presentation defect.

Any such change should be explicitly identified and approved.

Please also retain the outstanding artwork observations for the Q-d visual sweep. Q-c is not an opportunity to reopen the approved artwork.

## 9. Timeline and optimisation priorities

I'm happy with the proposed estimate of five to six working days.

Please flag any material change to the expected effort following the Q-c1 profiling results.

I would like us to prioritise the improvements that provide the greatest noticeable benefit to the customer, rather than spending disproportionate time pursuing very small improvements in benchmark figures.

In particular, I'm interested in:

- Faster match setup.
- Faster transitions into matches.
- Faster second-half preparation.
- Elimination of noticeable freezes.
- Smooth and consistent matchday animation.
- Responsive management screens.
- Reliable performance during longer playing sessions.
- Reasonable performance on phones less powerful than my Galaxy S23 Ultra.

The 300 ms match setup target remains important, with 250 ms as the stretch target.

However, if the profiling demonstrates that reaching the stretch target would require significant additional work or compromise other aspects of the game, we can discuss that before proceeding.

## 10. Authorisation to proceed with Q-c1

I approve the proposed Q-c performance optimisation plan and all five decisions, subject to the clarifications above.

Please proceed with Q-c1 only at this stage.

I would like the Q-c1 checkpoint to provide:

- The completed benchmark runner.
- Controlled baseline measurements for every agreed performance metric.
- The initial match setup profiling results.
- An explanation of where the majority of setup time is being spent.
- Cold and warm performance measurements.
- Initial memory measurements.
- The Galaxy benchmarking build and instructions.
- The proposed final performance acceptance criteria.
- A prioritised list of optimisation opportunities.
- Any revised estimates or technical risks identified during profiling.

Please identify which potential improvements are supported by the profiling results rather than simply assumed.

Once we've completed the first Galaxy benchmarking session and agreed the final acceptance criteria, we can formally approve Q-c1 and authorise Q-c2.

No actual optimisation work should begin until that review is complete.

## 11. Remaining roadmap and safeguards

Our roadmap is unchanged:

- Q-c1 – Baseline and profiling.
- Q-c2 – Setup and first picture.
- Q-c3 – Smoothness and memory.
- Q-c4 – Responsiveness and closeout.
- Q-d – Final acceptance and release-candidate testing.
- Milestone 5 – Commercial release preparation.
- Milestone 6 – Marketing and commercial launch.

The following remain outstanding at their agreed stages:

- Q36 – Correction of test-contracts.js before final acceptance.
- Q38 – Youth coach minimum wage and terminology decision during Q-d.
- Q39 – Comprehensive testing of the full release configuration during Q-d.
- My final text and wording review during Q-d.
- Outstanding artwork, camera, offside and mobile presentation observations.
- Mixpanel validation during Milestone 5, with no investigation of historical figures required.

All existing development safeguards remain in place.

No changes to gameplay rules, engine simulation mechanics, graphical quality, approved artwork, matchday pace or save integrity are authorised as part of Q-c.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very happy with the progress we've made and pleased that Q-b5 is now complete.

Please proceed with Q-c1. I'm looking forward to seeing where the performance bottlenecks are and how much improvement we can realistically achieve.
