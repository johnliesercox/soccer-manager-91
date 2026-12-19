# Stage Q, Q-c2: interim report (19 December 2026, afternoon)

**WORK IN PROGRESS, not a checkpoint.** John asked (19 December 2026, 10:17): "Please let me know early during Q-c2 if the
profiling-based improvements are not producing the anticipated results." This note does that, with the figures so far. Nothing
here changes the agreed criteria.

## 1. Done so far (pushed as work in progress)

* **Step 1, stable object shapes** (`134277c`): the shared context, the planner's memory, the positions, the hold records and the
  ball objects each keep one shape; the tick loop runs in a function of its own. Deoptimisations over 24 builds: 180 to 112.
* **Step 2, first part** (`abbe4a4`): two lookups made once instead of at every tick (the Node-only trace switch, and the number
  for a run in behind).
* **Identical pictures:** `tools/qc-fingerprint.js` gives the same fingerprint for all 72 scenes of the fixed set, every quarter
  second, after each change.
* **A probe artefact corrected** (`134277c`, reported to John on 19 December): the forced memory clean-ups slowed the timed builds.

## 2. Interim comparison (three alternating rounds; test machine calibration 58 to 75 ms, a fast day)

The reference is Q-b5f (`7a8fd38`); "now" is the working tree at `abbe4a4`. Medians of three; the page with the corrected probe.

| Measure | Reference | Now | Change | Agreed target |
|---|---|---|---|---|
| Setup, fixed 40, warm (median) | 488 | 395 | -19% | 300 (stretch 250) |
| Setup, warm, slowest tenth | 638 | 557 | -13% | 400 |
| Setup, cold (first match of a fresh process) | 1,307 | 1,205 | -8% | 800 |
| Setup, first 40 builds (mean) | 589 | 507 | -14% | |
| Rules on: first half; whole match for the second half | 252; 559 | 212; 463 | -16%; -17% | 250; 400 |
| Page: Watch to first picture, cold (scene) | 1,613 (1,329) | 1,467 (1,176) | -9% | 1,000 |
| Page: Watch to first picture, warm (scene) | 1,417 (1,224) | 1,247 (1,112) | -12% | 700 |
| Page: the scene once settled (last 8 of a run of 12) | 522 | 388 | -26% | |

## 3. What this shows

* The settled build is down by a fifth to a quarter, and the first-half target is met on the test machine. The cold and warm first
  pictures have moved much less (-9% and -12%): **the first two builds after opening the game are slow mainly because the browser
  is still compiling the match code**, and that cost does not depend on deoptimisations. In the page the first build takes about
  three times as long as a settled one, the second about two and a half times.
* **Warming the code up ahead was tried and rejected:** building a whole match first costs 1.1 to 1.5 s and only makes the next
  build about a quarter faster; a match shortened by its minutes is not possible (the scene ignores it).
* **The remaining setup is spread thinly:** after step 1, no single line of the planner or the paths takes more than about 3% of a
  build. Further gains there are a few per cent each, and every change has to leave the pictures identical.
* **Step 3 (no first half rebuilt) is feasible but harder than planned.** The whole match's build reproduces the first half
  exactly up to about nine seconds before half-time, so its state there can in principle be carried over. But the two builds
  list the players in a different order (the substitutes), the key moments are recomputed, and the planner's memory refers to
  players by position in the list, so the carry-over needs a careful mapping. About one to one and a half days, with the
  fingerprints as the proof; the second half's preparation would then roughly halve.
* **Step 4 (resources on the Pre-match screen) is worth about 60 to 100 ms on the first frame** (the stands, terraces and crowd at
  the opening scale), and to avoid delaying Back to club, Text or Instant result it has to be done in small pieces between taps.

## 4. Where this is heading against the targets (an estimate, not a result)

With steps 3 and 4 done: the settled setup about 370 to 400 ms (target 300), cold setup about 1,100 to 1,150 ms (target 800),
first pictures in real use about 1,350 (cold) and 1,150 (warm) on the test machine (targets 1,000 and 700), the second half's
preparation about 250 to 300 ms (target 400, met). On the Galaxy, roughly 900 to 1,000 ms for the first match after opening
(target 600). **Under the rule that every picture stays identical, I do not see a route to the setup and first-picture targets by
making the build itself cheaper.** The one approach I can see that shortens the wait for the first picture without changing any
picture is to build the opening of the match first and the rest while play has started (the progressive form of Option 10),
which John has deferred and not authorised.

## 5. Proposed next steps (no change to the criteria proposed)

1. Continue with step 3 (no first half rebuilt), time-boxed to one and a half days, with the fingerprints as the proof.
2. Then step 4 in its light form (the stands at the opening scale, prepared in small pieces), or leave it out if John prefers.
3. At the Q-c2 checkpoint: the full alternating benchmark, the Galaxy session, and the recommendation on Option 10 in the light
   of these findings.
