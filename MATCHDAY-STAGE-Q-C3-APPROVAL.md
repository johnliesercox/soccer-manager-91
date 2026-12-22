# Stage Q, Q-c3: John's formal approval and closure (22 December 2026, 10:40)

**Received 22 December 2026, 10:40, as an attached text. Kept here word for word.**

It formally approves and closes Q-c3 at build `1.8.0-matchday-qc3`, tested code `494b2d5`, checkpoint `3e24621`. Q25: the phone
fix kept, the desktop exception recorded for the Q-d visual sweep, the tile cache limit unchanged. Q30: option B, the camera
unchanged and the exception open for Q-d; no change to camera speed, framing or the 2.0x pace. The regression result is accepted
with the limits unchanged; the isolated frame-checksum difference is kept on record, with repeats in Q-d. The new memory measure is
accepted, the old pixel-only measure kept beside it. Q40: the setup and first-picture shortfalls, and the setup stopwatch exception,
are **explicitly accepted for the current release scope**, the targets and results kept unchanged and never reported as passed.
Options 10A and 10B are parked, not part of the current roadmap. No further Galaxy benchmarking session before Q-d. **Q-c4 is
authorised within half a working day**, with no further optimisation; a consolidated Q-d plan is asked for alongside the Q-c
closeout, and no Q-d implementation before Q-c4 is closed and the plan agreed.

---

Thanks for the comprehensive Q-c3 report.

I'm very pleased with the results, particularly the substantial reduction in playback freezes and unnecessary canvas creation.

I think we've now pushed performance sufficiently and achieved some very worthwhile improvements. I don't think there is any benefit in continuing to pursue increasingly small improvements in speed.

I'd now like us to finish the performance optimisation stage and concentrate on final acceptance and commercial preparation.

## 1. Formal Q-c3 approval

I formally approve and close Q-c3:

- Build: `1.8.0-matchday-qc3`
- Tested code: `494b2d5`
- Checkpoint commit: `3e24621`

I'm happy with the shared canvas implementation and the associated resource management improvements.

I'm particularly pleased with:

- The reduction from approximately 11,000 canvases per minute to approximately 500.
- The substantial reduction in the worst playback frames.
- No playback frames exceeding 250 ms in the measured Q-c3 stand-in tests.
- Slow frames remaining below 1% in every measured round.
- Playback frame rates approaching 60 FPS.
- Stable memory usage.
- Identical scene fingerprints and player picture pixels.

These are meaningful improvements to the customer experience.

## 2. Q25 – Ground tile painting

I'm happy to retain the improvement that has resolved the phone-stage exception.

Regarding the large desktop stage, I don't think increasing the tile cache by approximately 6 MB is justified simply to address three frames out of 2,950.

Please retain the existing cache limit and the current implementation.

Record the remaining desktop exception for the Q-d visual sweep.

Unless it creates a noticeable visual or performance problem during normal gameplay, I don't intend to pursue it further.

## 3. Q30 – Camera pan speed

Option B.

Please retain the current camera behaviour and leave the exception open for Q-d.

We have spent considerable time getting the camera movement and matchday presentation right.

I don't want to compromise the camera's ability to follow the ball simply to bring 153 frames within an allowance of 150.

No change to the camera speed, framing or approved 2.0x matchday pace is authorised.

We can assess the camera during the final visual sweep, but I don't want further work undertaken solely to satisfy this numerical threshold.

## 4. Frame checksums and regression

I accept the reported regression result of 84 out of 87 suites passing, with the three known exceptions.

Please retain the original test limits.

Regarding the two desktop frames that differed in the first checksum run, I'm reassured that the difference did not recur in the following six runs.

Please retain the original result and the subsequent successful comparisons.

I'm happy for the agreed frame-reference repeats to be included in Q-d.

However, if the difference recurs consistently or reveals a genuine graphical defect, please investigate it before final acceptance.

There is no need to reopen Q-c3 solely because of the isolated result.

## 5. Memory measurements

I'm happy with the revised method of reporting the memory actually held by the shared canvas pages.

Please retain the distinction between the previous pixel-only measurement and the new measurement.

The results demonstrate stable memory usage and compliance with the agreed controlled memory criteria.

No further memory optimisation is required unless extended career testing identifies a genuine problem.

## 6. Q40 – Outstanding performance targets

I accept that several of our original match setup and first-picture targets have not been achieved.

However, I now consider the performance improvements sufficient to conclude the dedicated optimisation stage, subject to final acceptance testing.

Please retain all the original targets and actual measured results in the project records.

Do not retrospectively change the targets or report unmet targets as passed.

Instead, record my explicit decision to accept the remaining setup and first-picture shortfalls for the current release development scope.

The outstanding setup stopwatch exception should also be documented as an accepted performance exception rather than artificially resolved by changing its threshold.

This does not mean that we should ignore genuine performance regressions or noticeable freezes discovered during final acceptance.

It simply means that I don't want further development time spent pursuing faster setup times without a clear customer benefit.

## 7. Options 10A and 10B

I have now decided not to pursue either option as part of the current release roadmap.

Please park:

- Option 10A – Background preparation of the complete graphical match.
- Option 10B – Progressive match preparation.

The additional six to nine working days, architectural complexity and potential testing requirements are not justified by the expected benefits at this stage.

Please retain your technical assessment and the successful Galaxy worker compatibility results for future reference.

We can reconsider these options after commercial launch if customer feedback or real-world performance data demonstrates a need.

Neither option should remain an outstanding requirement for completing the current development milestone.

No implementation of either option is authorised.

## 8. Galaxy testing

I don't think another dedicated 30-minute comparative Galaxy benchmarking session is necessary before we proceed.

We've already completed two substantial benchmarking sessions, and the controlled slower-phone results from Q-c3 are very encouraging.

Please retain the Q-c3 benchmark copies and their instructions.

I accept the current evidence for closing Q-c3, while acknowledging that the new build's playback improvements have not yet been directly measured on my Galaxy.

I would prefer to assess performance as part of normal gameplay during Q-d, rather than undertake repeated formal benchmark sessions.

If we identify a noticeable performance issue, we can then carry out a targeted measurement.

## 9. Authorisation to proceed with Q-c4

Please proceed with Q-c4 within the existing half-working-day estimate.

I would like Q-c4 to concentrate on:

- Consolidating the final Q-c performance results.
- Confirming the responsiveness of the management screens.
- Confirming that Text match and Instant result remain responsive.
- Retaining the measurements for first picture and moving playback.
- Completing the planned tidy-up.
- Running the final regression and integrity checks.
- Updating the backlog with my decisions.
- Preparing the formal Q-c closeout report.

I am not authorising another round of speculative performance optimisation.

If the existing measurements demonstrate that a particular area already performs well, leave it alone.

Please distinguish between achieved targets, explicitly accepted performance exceptions and issues that still require final acceptance testing.

## 10. Preparing for Q-d

Alongside the Q-c4 closeout, please provide a consolidated proposed Q-d final acceptance plan for us to agree.

This should include our previously agreed requirements for:

- Extended careers and multiple season transitions.
- All starting scenarios and competitions.
- The full intended customer release configuration.
- Single-player and maximum hot-seat multiplayer games.
- Saved games, named save slots, export and import.
- Existing save compatibility and migration.
- Offline gameplay.
- Match viewing equivalence.
- Financial accuracy and historical records.
- The rules-on preview, tested separately.
- Outstanding artwork and camera observations.
- Portrait and landscape layouts.
- The correction to test-contracts.js.
- The youth coach terminology and minimum wage decision.
- Final graphical matchday and performance checks.
- My comprehensive review of the game's text.

I would like the Q-d proposal to identify the checkpoints, testing approach, acceptance criteria, estimated development effort and the specific testing or review required from me.

My intention is for Q-d to be a genuine final acceptance stage, rather than another open-ended development cycle.

We should concentrate on identifying genuine defects, completing the outstanding agreed items and confirming that the game is ready for commercial preparation.

No new functionality or speculative improvements should be introduced.

Please do not commence Q-d implementation until Q-c4 has been formally closed and the Q-d plan agreed.

## 11. Remaining roadmap and safeguards

Our roadmap remains:

- Q-c4 – Performance closeout.
- Q-d – Final acceptance and release-candidate testing.
- Milestone 5 – Commercial release preparation, including Mixpanel validation.
- Milestone 6 – Marketing and commercial launch.

All existing development safeguards remain unchanged.

Please preserve all previous checkpoints, benchmark records, reference builds, approved artwork and regression limits.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very pleased with the performance improvements we've achieved.

I think it's time to draw a line under performance optimisation and concentrate on getting Soccer Manager '91 ready for commercial release.

Please proceed with Q-c4.