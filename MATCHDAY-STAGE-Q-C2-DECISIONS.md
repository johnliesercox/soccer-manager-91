# Stage Q: John's decisions on the Q-c2 interim report (19 December 2026, 12:01)

**Received 19 December 2026, 12:01, as an attached text, in answer to `MATCHDAY-STAGE-Q-C2-INTERIM.md`. Kept here word for word.**

It accepts the correction to the Q-c1 probe (the original findings, the explanation and the corrected measurements all kept on
record) and asks for the reference and the optimised build to be measured with the same corrected probe. It keeps the gains of
steps 1 and 2 and moves on from further planner work unless a clear and substantial opportunity appears. It authorises step 3
(no first half rebuilt), time-boxed to one and a half working days, with care for first-half immutability, the mapping of players
and substitutes, the planner's state, half-time decisions, the moments either side of half-time and the match record; tests to
cover changed and unchanged teams, substitutions, tactical changes, injuries, red cards and extra time; and a stop and report
rather than a fragile solution if the carry-over cannot be made reliable in the time-box. It authorises a light step 4 under the
listed safeguards, measured with Watch chosen at once and after time spent on the Pre-match screen, and to be omitted with reasons
if the benefit is negligible. It asks for a technical comparison of Option 10A (the whole match prepared in a background worker)
and Option 10B (progressive preparation) at the Q-c2 checkpoint, on the listed points, without authorising either. The criteria
are unchanged. No Q-c3 work is authorised; the second-half pauses stay a high priority there. It asks whether the remaining work
fits the Q-c2 estimate. Everything stays on `milestone-4-matchday`; no merge, deployment, tag, history rewrite or activation of
the substitution rules in the standard or production build.

---

Thanks for the interim report and for stopping to discuss the findings before committing further development time.

This is exactly why I wanted us to establish the profiling and benchmarking process and retain the separate review checkpoints.

## 1. Correction to the Q-c1 findings

Thank you for identifying the issue with the forced memory clean-up affecting the subsequent match preparation measurements.

I'm happy with the correction to the benchmark probe and the separation of performance and memory testing.

Please retain the original findings, the explanation of the measurement issue and the corrected measurements, so that we have a transparent record.

I'm satisfied that the Galaxy baseline is unaffected.

Please continue to measure the Q-b5f reference and the optimised build using the same corrected probe under equivalent conditions.

## 2. Progress so far

I'm pleased with the improvements achieved during Steps 1 and 2, particularly:

- The reduction in browser deoptimisations from 180 to 112.
- The reduction in warm match setup time.
- The improvement in settled scene preparation.
- The improvement in first-half and second-half preparation.
- All 72 test scene fingerprints remaining identical.

Although the improvements in cold and warm first-picture times are smaller than we anticipated, the work has still delivered worthwhile benefits.

I appreciate that the current measurements are interim results.

Please retain the final benchmarking requirement of at least five alternating rounds, with the agreed calibration conditions.

Where improvements are within the established benchmark variation, please take sufficient measurements before treating them as established gains.

## 3. Step 2 – Further movement code optimisation

Given your findings that the remaining costs are spread across many smaller operations, I don't want us to spend disproportionate development time pursuing increasingly small improvements.

I'm happy for you to retain the improvements already made.

Unless you identify another clear and substantial optimisation opportunity, please move on to Step 3 rather than undertaking an extensive further review of individual movement planner operations.

## 4. Step 3 – Avoid rebuilding the first half

Agreed.

Please proceed with Step 3, time-boxed to a maximum of one and a half working days.

I still consider this a worthwhile improvement because we are removing unnecessary computation rather than simply moving it elsewhere.

However, given the complexity you've identified, please retain particular care around:

- First-half immutability.
- Correct mapping of players and substitutes.
- Correct preservation of planner state.
- Correct application of half-time managerial decisions.
- The transition immediately before and after half-time.
- The existing match timeline and authoritative match record.

Please ensure that the testing covers changed and unchanged teams, substitutions, tactical changes, injuries, red cards and relevant extra-time scenarios.

The existing scene fingerprints and graphical frame checksums must remain intact.

If the proposed state carry-over cannot be implemented reliably within the time-box, please stop and report the findings rather than introduce a fragile solution or compromise the existing safeguards.

The existing working approach remains our fallback.

## 5. Step 4 – Pre-match graphical preparation

Agreed to the light implementation.

I'm happy for you to prepare appropriate graphical resources in small pieces while the manager reviews the Pre-match screen.

A saving of 60 to 100 ms is still worthwhile, particularly if it also reduces player picture creation during match playback.

However, I don't want significant additional development time spent on a complicated caching system.

Please retain all the previously agreed safeguards:

- The Pre-match screen appears promptly.
- No matches are played before the manager commits.
- No game random numbers are consumed.
- No saved game state is altered.
- Text match, Instant result and Back to Club are not delayed.
- Changes to team selection, fixture or club cannot result in incorrect cached resources being used.

Please measure the benefit both when Watch is selected immediately and when the manager spends some time reviewing the Pre-match screen.

If the benefit is negligible or the implementation creates disproportionate complexity, I'm happy for this step to be omitted, with the reasons documented.

## 6. Option 10 – Background and progressive match preparation

I'm increasingly interested in this option following your latest findings.

However, I would still prefer to make the decision at the Q-c2 checkpoint, once we've completed Steps 3 and 4 and measured the actual improvements on my Galaxy.

At that point, I would like to see a comparison of two distinct approaches.

### Option 10A – Background preparation of the complete match

Prepare the entire graphical match in a background worker, allowing the main interface to remain responsive while the match is being built.

### Option 10B – Progressive match preparation

Prepare enough of the match to begin playback, then prepare the remaining scenes while the match is already playing.

For both approaches, please explain:

- Expected tap-to-first-picture improvement.
- Effect on total match preparation time.
- Expected main-thread blocking time.
- Compatibility with our standalone offline HTML game.
- Compatibility with Android Chrome and other relevant mobile browsers.
- Memory and processing overhead.
- Behaviour on less powerful phones.
- Effects on highlights, goal replays and match skipping.
- Half-time decisions and substitutions.
- Risks of playback catching up with unfinished preparation.
- Fallback behaviour if preparation fails or is interrupted.
- Whether all existing scene and graphical fingerprints can be preserved.
- Estimated development effort and testing requirements.

I'm particularly interested in whether the progressive approach can genuinely provide a faster first picture without introducing additional playback freezes.

I don't want to solve a one-second delay before a match by introducing several noticeable delays during the match itself.

Please also distinguish between reducing the total amount of computation and simply reducing the amount that must be completed before the first picture.

For now, this is a request for a technical assessment and recommendation at the Q-c2 checkpoint, not authorisation to implement Option 10.

## 7. Performance acceptance criteria

I'm not proposing any changes to our agreed acceptance criteria at this stage.

Please retain the original targets and report the actual results against them.

I appreciate that some of the targets may prove difficult to achieve while preserving every aspect of the approved graphical matchday experience.

If the completed Q-c2 results demonstrate that further improvements would require a substantially different architecture or disproportionate development effort, we can make an informed decision at that point.

My priorities remain:

- A responsive game.
- Smooth matchday playback.
- Elimination of noticeable freezes.
- Good performance on less powerful phones.
- Reasonably fast match preparation.
- Reliable gameplay and save integrity.

I would rather accept a slightly longer match preparation time than compromise smoothness, graphical quality or reliability.

## 8. Q-c3 remains particularly important

Please retain the agreed Q-c3 scope.

I'm particularly concerned about the second-half playback pauses identified during the Galaxy benchmark session.

Even if some of the first-picture targets prove difficult to achieve, eliminating those noticeable pauses during playback remains a high priority.

Please continue to distinguish between genuine playback freezes, planned transitions and match preparation delays.

No Q-c3 implementation is authorised yet.

## 9. Authorisation to continue Q-c2

Please continue on the basis you've recommended:

1. Complete Step 3, with a maximum of 1.5 working days.
2. Complete a light Step 4, provided it delivers a worthwhile benefit.
3. Complete the controlled benchmark comparisons against Q-b5f.
4. Complete the scene, graphical and game integrity checks.
5. Run the full regression.
6. Prepare the second Galaxy benchmarking session.
7. Provide the completed Q-c2 report and your recommendation on Option 10.

Please also confirm whether the remaining work still fits within the existing Q-c2 estimate.

I'm happy with the progress so far and appreciate your transparency about the difficulties in reaching the original targets.

All existing limits, approved graphical quality, matchday pace, authoritative match results, simulation engine and development safeguards remain unchanged.

Everything remains on milestone-4-matchday.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Please proceed with Steps 3 and 4. We will decide on any further architectural optimisation once we've reviewed the completed Q-c2 results.