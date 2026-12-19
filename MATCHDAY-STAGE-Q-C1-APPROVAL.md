# Stage Q: John's approval of Q-c1, the agreed acceptance criteria, and his authorisation of Q-c2 (19 December 2026, 10:17)

**Received 19 December 2026, 10:17, as an attached text, in answer to `MATCHDAY-STAGE-Q-C1.md` (updated with his Galaxy session).
Kept here word for word.**

It formally approves and closes Q-c1 at checkpoint commit `a2f1042`, with the Galaxy benchmarking record and report update at
`67b069c`; the fixed reference stays build `1.8.0-matchday-qb5f`, tested code `7a8fd38`. It accepts the six Galaxy runs and their
medians as the Galaxy reference measurements (all six individual results kept). It approves the acceptance criteria of section 8
(listed again in his section 2), with the first-half and second-half targets applying cold as well as warm, and the 250 ms warm
setup stretch target desirable rather than mandatory; any target proving too hard is reported with findings and alternatives
before any change to the criteria is proposed. It makes the second-half playback pauses the first priority of Q-c3, with their
cause confirmed by profiling, and asks for the reliability of the Galaxy's heap figures to be established before they are used.
It defers Option 10 (background match preparation) to the end of Q-c2, with no implementation authorised. It authorises Q-c2 in
the order: object structures for the deoptimised code; the path calculations and planner; no first half rebuilt for the second;
result-independent graphical resources prepared on the Pre-match screen, without a complicated cache. Each optimisation's benefit
is measured separately where practical, with the cumulative improvement and the effect of the deoptimisation work on cold and
warm performance. Q-c3 does not start until Q-c2 is reviewed and formally approved. Everything stays on `milestone-4-matchday`;
no merge, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build.

---

Thanks for the updated report and for consolidating all six Galaxy benchmark runs.

I'm very happy with the work completed during Q-c1. The profiling has given us a much clearer understanding of where the performance bottlenecks are, and I'm particularly pleased that we now have a reliable real-device baseline.

## 1. Galaxy benchmark results

I'm happy to accept the recorded medians as our Galaxy S23 Ultra reference measurements.

Please retain all six individual results, alongside the consolidated medians, for comparison during the remaining Galaxy benchmarking sessions.

I'm particularly pleased that all six runs confirmed that entering and leaving the Pre-match screen does not alter the game or its stored data.

The management screens, financial views, text match and instant result already appear to be performing very well.

Our main priorities should therefore be graphical match preparation, the transition into matches and eliminating noticeable freezes during playback.

## 2. Final performance acceptance criteria

I approve the acceptance criteria in section 8 of the updated Q-c1 report.

For clarity, the agreed development machine targets are:

- Warm match setup: median of 300 ms or less.
- Warm match setup stretch target: 250 ms.
- Slowest tenth of warm setup measurements: 400 ms or less.
- Cold match setup: 800 ms or less.
- Existing regression stopwatch: under 400 ms, with its methodology unchanged.
- Cold tap-to-first-picture: 1,000 ms or less.
- Warm tap-to-first-picture: 700 ms or less.
- Rules-on first-half preparation: 250 ms or less.
- Rules-on second-half preparation: 400 ms or less.

The agreed Galaxy targets are:

| Measurement | Baseline | Target |
|---|---:|---:|
| Cold full match – first picture | 1,102 ms | 600 ms or less |
| Next full match – first picture | 866 ms | 500 ms or less |
| First half – first picture | 785 ms | 350 ms or less |
| Second half – first picture | 1,096 ms | 450 ms or less |
| Worst frame outside planned transitions | Up to 1,034 ms observed | 250 ms or less |
| Slow frames | 0.1–0.2% | 0.5% or less |

I'm happy for the first-half and second-half targets to apply to cold as well as warm performance.

Please also retain:

- The existing slower-phone stand-in limit of below 1% slow frames in every round.
- Bottom-bar navigation under 100 ms on my Galaxy.
- Other agreed key transitions under 300 ms on my Galaxy.
- No meaningful regression in the already responsive management screens.
- The unchanged camera and paint-ahead acceptance checks.
- The memory acceptance criteria in section 8.

These are challenging targets, and I appreciate that the profiling makes them plausible rather than guaranteed.

If any target proves particularly difficult to achieve without compromising quality or requiring disproportionate development effort, please report the findings and alternatives before proposing any changes to the agreed criteria.

The 250 ms warm setup stretch target is desirable rather than mandatory.

## 3. Playback freezes and smoothness

The second-half playback pauses are particularly concerning.

Although the overall frame rates are very good, pauses of between 750 and 1,034 ms during the second half are clearly worth addressing.

I'm happy for this to be the first priority during Q-c3.

Please continue to distinguish between:

- Match preparation before the first picture.
- Planned transitions.
- Genuine pauses during playback.
- Memory clean-up pauses.
- Player picture creation during playback.

Please retain the individual worst-frame measurements as well as the average frame rates and slow-frame percentages.

I would also like the causes of the particularly long second-half pauses confirmed through profiling, rather than assuming they have the same cause as the freezes already identified on the simulated slower phone.

Regarding memory, the Galaxy's reported heap measurements varied considerably between runs while remaining unchanged within individual runs.

Please establish whether those measurements are sufficiently reliable before using them to draw conclusions about mobile memory usage. The controlled Chromium memory measurements remain useful.

## 4. Option 10 – Background match preparation

I would prefer to defer this decision until the end of Q-c2.

I'm not rejecting the background-worker approach, and I'm happy to consider the additional 1.5 to 2 working days if it delivers a worthwhile improvement to the customer experience.

However, I would first like to see what we can achieve through the optimisation opportunities already identified.

If the agreed setup and first-picture targets are achieved, and the game feels sufficiently responsive, we may not need the additional architectural complexity.

If significant interface freezes remain, particularly on less powerful phones, we can reconsider Option 10.

At the Q-c2 checkpoint, please provide your updated recommendation based on the actual results.

If we decide to pursue it, my preference would be to investigate background preparation of the complete graphical match before considering progressive preparation during playback.

Any subsequent proposal must address offline standalone HTML compatibility, mobile browser support, memory overhead, match commitment, half-time decisions and safe fallback behaviour.

No implementation of Option 10 is authorised at this stage.

## 5. Q-c2 priorities

I'm happy with the revised optimisation priorities established by the profiling.

Please proceed in the following order:

1. Stabilise the object structures reaching the frequently deoptimised match presentation code.
2. Optimise the player path calculations and movement planner.
3. Avoid rebuilding the first half when preparing the second half.
4. Prepare appropriate result-independent graphical resources while the manager reviews the Pre-match screen.

I'm happy for the profiling evidence to determine the amount of effort allocated to each area.

Given that preparing the graphical resources ahead of time offers a smaller benefit than originally anticipated, I don't want disproportionate development time spent on a complicated caching system.

Please retain the safeguards we previously agreed:

- The Pre-match screen plays nothing and alters no game state.
- Preparing graphical resources must not delay Text match, Instant result or Back to Club.
- The first half remains immutable.
- Half-time managerial decisions are correctly applied to the second half.
- No unnecessary graphical rebuilding.
- No changes to the authoritative match results or statistics.
- No changes to the underlying simulation engine.
- No reduction in artwork, graphical quality or animation quality.

Please measure the benefits of each significant optimisation separately, where practical, and also report the cumulative improvement.

I would particularly like to see the effect of correcting the browser deoptimisation issues on both cold and warm performance.

## 6. Benchmarking and regression

Please retain Q-b5f as the fixed reference build throughout Q-c.

All performance comparisons should continue to use alternating runs under equivalent conditions, with machine calibration recorded.

Please retain slower or outlying runs in the records and explain any exclusions. Where an apparent improvement falls within the established benchmark variation, please take sufficient additional measurements to establish whether it is genuine.

The existing regression stopwatch and every previously agreed regression limit remain unchanged.

Please retain the separate measurements for:

- Cold match setup.
- Warm and settled match setup.
- Tap-to-first-picture.
- The complete transition from Home through Pre-match into the match.
- First-half and second-half preparation.
- Text match and instant result.
- Playback frame rates and pauses.
- Memory and graphical resource usage.

All graphical frame checksums, scene fingerprints and authoritative game fingerprints must remain identical, except for any specific visual defect correction that is separately presented to me and approved.

Please retain the existing approved graphical matchday pace of 2.0x, highlights, animations and goal replay behaviour.

The four-way match viewing equivalence testing and the historical compatibility safeguards must also remain intact.

## 7. Revised timeline

I'm happy with the revised estimate of 5.5 to 6.5 working days for Q-c:

- Q-c1 – Baseline and profiling: completed.
- Q-c2 – Setup and first picture: 2.5 to 3.5 working days.
- Q-c3 – Smoothness and memory: 1.5 working days.
- Q-c4 – Responsiveness and closeout: 0.5 working days.

The additional time for Q-c2 is justified by the newly identified browser deoptimisation issues.

Please let me know early during Q-c2 if the profiling-based improvements are not producing the anticipated results.

Option 10 remains outside this estimate and requires separate approval.

## 8. Formal Q-c1 approval

I formally approve and close Q-c1 at checkpoint commit `a2f1042`, including the completed Galaxy benchmarking record and report update at `67b069c`.

The fixed game reference remains build `1.8.0-matchday-qb5f`, tested code `7a8fd38`.

Please retain all benchmark tools, individual results, profiling records and reference builds.

I'm satisfied that Q-c1 has achieved its purpose and that we now have sufficient information to begin optimisation.

## 9. Authorisation to proceed with Q-c2

Please proceed with Q-c2 – Setup and first picture.

At the completed checkpoint, please provide:

- Updated customer build, development build and rules-on preview.
- Controlled before-and-after performance comparisons.
- Cold, warm and settled setup measurements.
- Browser deoptimisation measurements before and after the changes.
- Individual and cumulative optimisation benefits.
- First-half and second-half preparation measurements.
- Frame checksum and scene fingerprint comparisons.
- Game integrity and regression results.
- The second Galaxy benchmarking session, with straightforward instructions.
- Progress against every relevant acceptance criterion.
- Your updated recommendation on Option 10.
- Any outstanding issues or proposed changes to the remaining timeline.

Please do not commence Q-c3 until Q-c2 has been reviewed and formally approved.

## 10. Remaining roadmap and safeguards

Our roadmap remains unchanged:

- Q-c2 – Setup and first picture.
- Q-c3 – Smoothness and memory.
- Q-c4 – Responsiveness and closeout.
- Q-d – Final acceptance and release-candidate testing.
- Milestone 5 – Commercial release preparation.
- Milestone 6 – Marketing and commercial launch.

All outstanding Q-d items, my comprehensive text review, the correction to test-contracts.js and the Milestone 5 Mixpanel validation remain scheduled as previously agreed.

All existing development safeguards remain in place.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very pleased with the findings from Q-c1 and happy to proceed with Q-c2.

I'm looking forward to seeing how much faster we can make the game without compromising any of the functionality or graphical quality we've worked so hard to achieve.