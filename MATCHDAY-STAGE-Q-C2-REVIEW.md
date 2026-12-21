# Stage Q, Q-c2: John's review of the checkpoint (21 December 2026, 10:56)

**Received 21 December 2026, 10:56, as an attached text, with the screenshots of his second Galaxy session. Kept here word for word.**

It answers the Q-c2 checkpoint at `c27a268` (build `1.8.0-matchday-qc2`, tested code `dc69b03`). It keeps steps 1, 2 and 3 and the
safe fallback, withdraws step 4, asks for the Galaxy results in one before-and-after table, keeps the agreed targets unchanged,
defers Options 10A and 10B until after Q-c3, sets Q-c3's priorities, asks for the time to moving playback to be recorded alongside
the first picture, and lists what is needed before Q-c2 is formally closed. No Q-c3 implementation is authorised before then.

---

Thanks for the comprehensive Q-c2 report.

I've now completed the second Galaxy benchmarking session and will provide all the results.

I'm pleased with the improvements achieved during Q-c2, particularly the second-half preparation optimisation, although it's disappointing that several of our original setup and first-picture targets remain unmet.

## 1. Q-c2 improvements

I'm happy in principle with the implementation of Steps 1, 2 and 3.

Please retain:

- The browser deoptimisation improvements.
- The movement planner and lookup optimisations.
- The first-half state carry-over.
- The safe fallback to the original preparation method where carry-over cannot be used reliably.

I'm particularly pleased that all 72 test scenes remain identical, all 85 second-half comparisons passed and all 266 carry-over checks passed.

I accept that nine of the 85 matches reverted to the original preparation method.

I would rather retain a safe fallback than introduce additional complexity simply to make the optimisation work in every situation.

Please retain the carry-over success and fallback measurements for future acceptance testing.

## 2. Step 4 – Pre-match crowd preparation

I agree with your recommendation to withdraw Step 4.

Given that it does not improve the time to the first picture and can interfere with the responsiveness of other Pre-match options, I don't think the relatively small benefit justifies retaining it.

Please remove the preparation call, correct the associated code comment and complete the appropriate regression and integrity checks.

Please also ensure no unnecessary background preparation, timers or resources remain active as a consequence of this change.

Retain the measurements and explanation in the project records.

There is no need to pursue the alternative of delaying the preparation until the manager has spent a second on the Pre-match screen.

## 3. Galaxy benchmark results

Once you've received all my Galaxy reports, please consolidate the results into a single before-and-after table.

Please include:

- Cold full match tap-to-first-picture.
- Warm full match tap-to-first-picture.
- First-half tap-to-first-picture.
- Second-half tap-to-first-picture.
- Viewer preparation times.
- Worst frames during actual playback.
- Average frame rates and slow-frame percentages.
- Management screen responsiveness.
- Text match and instant result.
- Memory readings, with any measurement limitations explained.
- Calibration figures.
- Background-worker compatibility on my Galaxy.

Please include the individual measurements as well as the consolidated figures.

I would also like the percentage improvement against the reference build tested during this same session, together with progress against our agreed targets.

Please distinguish the current Q-c2 test build from the final build after Step 4 has been withdrawn.

If an additional targeted test is necessary following the withdrawal, please explain what is required. There is no need to repeat the entire Galaxy session unnecessarily.

## 4. Remaining performance targets

I'm not proposing any changes to the agreed targets at this stage.

I accept that several targets may not be achievable through further optimisation of the current preparation architecture alone.

However, I don't want to spend disproportionate development time pursuing increasingly small improvements in the movement planner.

Please retain the existing targets and report the actual results against them.

Any eventual changes to the acceptance criteria must be explicitly agreed and documented, rather than treating unmet targets as passed.

## 5. Option 10A and Option 10B

Thank you for the detailed comparison.

I agree that we should defer both options until we have completed Q-c3 and assessed the overall customer experience.

The revised estimate of six to nine additional working days is considerably more than we originally anticipated, particularly given the additional architectural and testing complexity.

I'm not ruling either option out.

However, my preference remains:

1. Complete Q-c3 and address the existing playback freezes.
2. Review the real-device performance results.
3. Determine whether the wait before a match starts remains a significant customer experience problem.
4. If justified, consider Option 10A first.
5. Consider Option 10B separately, based on the results of Option 10A.

I would not want progressive preparation running on the main thread.

Nor would I want to introduce new freezes during matches simply to improve the time to the first picture.

If we eventually pursue a background worker, please ensure that returning from the match preparation screen, cancelling playback or falling back to the existing preparation method cannot accidentally replay a match, advance the week twice or undo a committed match.

No implementation of Option 10A or 10B is authorised at this stage.

## 6. Q-c3 – Smoothness and memory

I'm happy with the proposed Q-c3 priorities.

In particular, I would like us to concentrate on:

- The significant second-half playback pauses identified on my Galaxy.
- The pause immediately after the first picture.
- Garbage collection pauses.
- Unnecessary player picture and canvas creation during playback.
- Frame pacing on less powerful phones.
- Q25 and Q30.
- Memory usage, particularly in the rules-on preview.

Please investigate the actual causes of the second-half pauses rather than assuming they are caused by the same issues identified elsewhere.

I accept that the pause after the first picture already exists in the reference build. However, please also retain the finding that it occurred more frequently in the Q-c2 sample, so that we can establish whether there has been any change in its frequency.

Our existing worst-frame, slow-frame and graphical quality targets remain unchanged.

## 7. Additional timing measurement

One thing I would like to distinguish following your findings is:

- Tap to the first picture.
- Tap to the start of actual moving match playback.

If the first picture appears but the opening remains still while the game prepares further graphical resources, that time is still part of the customer's wait.

Please retain the existing first-picture measurement, but also record the time until normal match playback begins where practical.

This should help us assess the overall customer experience rather than simply optimise the first visible frame.

## 8. Q-c2 closure and next steps

I'm happy in principle with the completed Q-c2 work at checkpoint commit `c27a268`, build `1.8.0-matchday-qc2`, tested code `dc69b03`.

Before formally closing Q-c2, please:

- Consolidate my Galaxy benchmark results.
- Withdraw Step 4 as agreed.
- Complete the relevant checks.
- Provide the updated checkpoint record.
- Confirm the final tested code and build.
- Confirm progress against the original acceptance criteria.

Once we've reviewed those results, I expect us to proceed directly to Q-c3.

I'm happy to retain the existing estimates of 1.5 working days for Q-c3 and half a working day for Q-c4.

Please do not commence Q-c3 implementation until Q-c2 has been formally closed and approved.

## 9. Remaining roadmap and safeguards

All previously agreed safeguards remain unchanged.

No reduction in graphical quality, animation quality, matchday pace, authoritative match results or simulation integrity is authorised.

The existing regression limits remain unchanged.

Please retain all previous checkpoints, benchmark records, scene fingerprints and comparison builds.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

I'm pleased with the progress overall. Although we haven't achieved all our original performance targets, we've made worthwhile improvements and established much more clearly where the remaining difficulties lie.

My priority now is to make the graphical matchday experience as smooth and reliable as possible before deciding whether any further architectural optimisation is commercially worthwhile.