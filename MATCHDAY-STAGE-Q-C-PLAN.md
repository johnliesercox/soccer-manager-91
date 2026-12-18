# Stage Q, Q-c: proposed performance optimisation plan

**APPROVED BY JOHN, 18 December 2026, 19:01, with all five decisions and his clarifications (`MATCHDAY-STAGE-Q-C-DECISIONS.md`); Q-c1 only authorised.** Before that: **18 December 2026. A proposal for John's agreement. No optimisation work starts until he has agreed it** (his message of
18 December 2026, 17:06, section 10, `MATCHDAY-STAGE-Q-B5E-APPROVAL.md`). It covers every measure he listed, the benchmarking
method, the order of work, the acceptance criteria, the checkpoints and a timeline. Nothing in this note has been changed in the
game.

## 1. In short

* **First establish the baseline, then optimise** (as you asked). Q-c1 builds one benchmark runner covering every measure on
  your list, records a controlled baseline on the test machine and on your Galaxy, profiles where the time goes, and proposes
  final acceptance figures from what it finds. No optimisation happens in Q-c1.
* **The biggest known gains** are in match setup and the first picture: preparing what does not depend on the result while you
  are still on the Pre-match screen (the stadium, both sides' kits, the art), not rebuilding the first half to show the second,
  and the hot spots the profile finds. That is Q-c2.
* **Then** smoothness (slow frames, worst frames and occasional freezes, the camera and paint-ahead exceptions, memory) in Q-c3,
  and the management side (the week, instant result, the text match's first line, half-time, the screens) in Q-c4.
* **Targets as agreed:** match setup towards 300 ms, 250 ms as a stretch, subject to the Q-c1 profile; every existing limit
  unchanged.
* **Safeguards:**
  * no reduction in graphical quality, animation, gameplay or engine integrity;
  * the pictures are proved unchanged frame by frame, and the engine is held to its file;
  * each change is in its own commit with its own before and after figures.
* **Estimate:** 5 to 6 working days in four checkpoints, plus your three Galaxy sessions. Five decisions are in section 9.

## 2. Where we start

The latest figures, each from the stage named. They are not yet a controlled baseline: that is Q-c1's first job.

| Measure | Latest figure | Where from |
|---|---|---|
| Match setup (`test-phase25`, 40 matches) | 430 ms at Q-b5d; 812 ms in the Q-b5e regression; 840 ms in the Q-b5f regression; 623 and 652 ms alone today (the Q-b5d build 625 and 644 back to back) | regressions; this week |
| Match setup on your Galaxy (whole match) | 273 ms | Q-a, 11 December |
| Tap to first picture on your Galaxy (first half; second half, rules-on preview) | 443; 726 ms | Q-a |
| Worst frame on your Galaxy (first half; second half) | 400; 425 ms | Q-a |
| Frames slower than 30 a second, your Galaxy | 0.1% | Q-a |
| The same on the phone stand-in (six times slowed) | 1.3 to 2.5% (limit 1%) | Q-b5c |
| Play the match to the Pre-match screen (stand-in) | 76 ms | Q-b5c |
| Play to the result with Instant result (stand-in, one run) | 378 ms | Q-b5c |
| A week in the engine on your Galaxy (rules on) | 121 ms | Q-a |
| Half-time transitions (desktop; phone stand-in) | 92 and 90 ms; 369 and 346 ms | Q-b5c |
| Text match, tap to first line | not yet measured | new in Q-c |
| Camera panning (Q30) | 153 frames over the cap against 150 allowed, at 360 by 640 | known exception |
| Paint-ahead (Q25) | 1 and 2 of 2,950 frames paint more than one tile | known exception |
| Memory | not yet measured in the game | new in Q-c |

**Two warnings about these figures:**
* **The test machine's speed moves from day to day.** The same Q-b5d build measured 430 ms one day and 625 to 644 ms today.
  Absolute figures from different days cannot be compared. Q-c judges a change only by builds run alternately in the same sitting,
  and records the machine's speed (the calibration task of Q-a) with every sitting.
* **The setup stopwatch picks its 40 matches from a game played under the current rules.** Q-b5e changed which matches those
  are. Q-c fixes the match set, so a rule change can never move the benchmark.

## 3. The measures, and how each is taken

One runner (`tools/qc-bench.js`, built in Q-c1) takes them all in one sitting:
* fixed seeds and the page's random numbers fixed;
* five runs or more of each, reporting the median and the slowest tenth, never a single run;
* builds measured alternately, the Q-b5f build always among them as the reference.

It runs alone, never beside the regression. Where a tool already exists it is reused unchanged, so its earlier figures stay
comparable.

| Your item | Measured as | Tool |
|---|---|---|
| Match setup time | Time to build a match's picture (capture, timeline and scene) for a fixed set of 40 matches covering red cards, penalties, shoot-outs, extra time and high scores; whole match, and each half in the rules-on preview | `test-phase25` stopwatch, `subs-viewer-perf`, `scene-profile` (where the time goes) |
| Tap-to-first-picture | From the tap on Watch the match to the first frame of the match drawn, in the page | `phone-probe`, device bench |
| Opening the Pre-match screen | Play the match to the screen painted | `menu-probe` |
| Weekly game processing | The week played after a choice is made (all matches, the week's close, the save), and the engine's week alone | `menu-probe`, device bench |
| Time to an instant result | Tap on Instant result to the result screen painted | `menu-probe` |
| Text match tap-to-first-line | Tap on Text match to the first line shown | new probe, in the runner |
| Frame rates and slow frames | A minute of play: frames a second, share slower than 30 a second, the typical and slowest 5% and 1% frames | `phone-probe` (stand-in), the game's own measuring screen (development build and Galaxy) |
| Worst frames and freezes | The longest single frame outside a planned cut, and any frame over 250 ms, with what the page was doing in it | `phone-probe` frame log; long-task observer in the runner |
| Camera panning; paint-ahead | The existing checks, unchanged | `test-camera`, `test-ahead` |
| Memory | Page memory after start-up, after building a match, at its peak during a match, and after 20 matches in a row (a leak shows as growth) | new, in the runner (Chromium's own memory figures) |
| Caching and rebuilding | How much is built twice: the first half rebuilt for the second, the scene rebuilt after half-time, sprites recoloured again | `scene-profile`, counts in the runner |
| Half-time transitions | Play to the half-time screen, and Keep the team to the second half | `subs-perf-page` |
| General interface responsiveness | Tap to painted for each screen of the bottom bar, the Money views (the forecast is the heaviest), the Squad and Market screens, saving and loading | `menu-probe`, extended |

**Your Galaxy S23 Ultra:** the device protocol of Q-a (`DEVICE-PROTOCOL.md`), with the bench copy extended to the measures on
your list that it does not yet take (instant result, the text match's first line, the Money views). Three sessions:
* at the end of Q-c1 (the baseline);
* after Q-c2;
* at the end of Q-c.

Each session is three alternating runs of the reference and the new build, phone charged and battery saver off, as before. Bench
copies cannot touch your games and send nothing.

## 4. What is protected

* **Pictures:** `tools/frame-reference.js` hashes whole frames at fixed moments on a phone and a desktop window, with each
  camera. Every optimisation must give the same checksums, unless a change of picture is proposed to you first. The scene
  fingerprints of the existing suites hold the animation.
* **Engine:** Q-c changes no game rule. The engine is held to its file by the presentation-only safeguard, with no Q-c layer
  added. Every whole-game fingerprint stays identical, under the customer rules and the Q-b5d setting alike.
* **Gameplay and saves:** results, statistics, money and saved games identical. The four ways of following a match still give
  the same game.
* **Limits:** every existing regression and performance limit stays as it is. The three known exceptions close only by genuinely
  passing on the agreed conditions.
* **Quality:** nothing is drawn at a lower resolution, with fewer frames, fewer animations or simpler art to make a figure look
  better. Any trade of that kind would come to you as a question.

## 5. Priorities, in the order expected to pay most

1. **Profile first (Q-c1).** Where the setup time now goes, after everything added since the last profile in Stage C: officials,
   free kicks, penalties, offside, the second-half stitching.
2. **Prepare ahead what does not depend on the result.** The match itself cannot be built before it is played, and the
   Pre-match screen must never play it. But the stadium, the two sides' kits recoloured onto the player sheets, the officials
   and the art can all be prepared while the Pre-match screen is shown, since the fixture is already known. Then the tap on
   Watch the match has only the match to build. The screen stays free of side effects: nothing played, no random number used,
   nothing saved. This is the largest likely gain in tap-to-first-picture.
3. **Do not rebuild the first half** to show the second (the largest known cost, measured at S-d: 446 ms for the second half
   against 228 ms for the first on your Galaxy). Keep what was built at half-time.
4. **The setup hot spots** the profile finds, with the scene and timeline rewritten only where the frame checksums stay identical.
5. **Fewer allocations and shorter clean-up pauses,** the likely cause of the worst frames and freezes (400 ms on your Galaxy).
6. **Phone frame pacing:** the stand-in's slow frames under its 1% line.
7. **The camera (Q30) and paint-ahead (Q25) exceptions,** without changing the picture.
8. **Memory:** the three sizes of player sheets loaded only when a size is used; no growth over a long session.
9. **The management side:** the week's processing, instant result, the text match's first line, half-time, the Money views and
   saving. These are already quick on your Galaxy; the aim is that none feels slow on a slower phone.

## 6. Proposed acceptance criteria

Provisional. The final figures are proposed at the end of Q-c1 from the controlled baseline, for you to agree before Q-c2.

| Measure | Proposed criterion |
|---|---|
| Match setup | Median of the fixed 40 matches 300 ms or less on the test machine, at the Q-a calibration speed (stretch 250 ms); the existing 400 ms check passes in the regression; no slower than the baseline on your Galaxy, aiming at 250 ms or less there |
| Tap to first picture (Galaxy) | First half 350 ms or less; second half 450 ms or less (Q-a: 443 and 726) |
| Worst frame (Galaxy) | No frame over 250 ms outside a planned cut (Q-a: 400 and 425) |
| Slow frames | Your Galaxy 0.5% or less slower than 30 a second; the stand-in under its existing 1% line |
| Camera, paint-ahead | `test-camera` and `test-ahead` pass unchanged |
| Pre-match screen, instant result, week, text first line, half-time, screens | Each no slower than its baseline, and on your Galaxy each under 300 ms from tap to painted (the screens of the bottom bar under 100 ms) |
| Memory | No growth over 20 matches in a row; a peak figure agreed from the baseline |
| Integrity | Frame checksums, scene and game fingerprints identical; full regression with only exceptions that you have agreed |

## 7. Checkpoints and timeline

| Checkpoint | What it delivers | Working days |
|---|---|---|
| **Q-c1** baseline and profile | The benchmark runner; the controlled baseline on the test machine; the profile of setup; memory measured for the first time; your first Galaxy session; the final acceptance figures proposed | 1 |
| **Q-c2** setup and first picture | Preparing ahead on the Pre-match screen; no rebuilt first half; setup hot spots; your second Galaxy session | 1.5 to 2 |
| **Q-c3** smoothness | Worst frames and freezes; phone frame pacing; the camera and paint-ahead exceptions; memory | 1.5 |
| **Q-c4** responsiveness and closeout | The week, instant result, text first line, half-time, the Money views and saving; your final Galaxy session; final regression and report | 1 |

**Total:** 5 to 6 working days. Each checkpoint stops for your review, with figures before and after. As before, work in progress
is pushed as it goes, marked as such.

**The main risk** is that the profile shows setup time spread thinly rather than in a few large parts. Reaching 300 ms would then
cost more, and I would tell you at Q-c1 with a revised estimate before going further.

## 8. What Q-c does not do

* No change to the rules, the match engine, the artwork, the matchday pace or the highlights.
* No work on Q-d items: the visual sweep, the text review, the youth coach's lowest grade (Q38), the release-configuration
  testing (Q39).
* No Mixpanel work.
* Nothing merged, deployed or tagged.

## 9. Decisions for you

* **C1. Benchmark method.** Judge each change by alternating runs in one sitting, calibration recorded, median of five or more,
  on a fixed set of matches; your Galaxy as the final judge of how the game runs on a phone. (Recommended.)
* **C2. Acceptance criteria.** The provisional criteria of section 6, with the final figures proposed at the end of Q-c1 for your
  agreement. Or other figures now.
* **C3. Checkpoints.** The four of section 7, each stopping for your review; or Q-c2 and Q-c3 together.
* **C4. Galaxy sessions.** Three, as in section 3, each three alternating runs. Or more often, if you prefer.
* **C5. Preparing ahead on the Pre-match screen.** While the Pre-match screen is shown, prepare what does not depend on the
  result (the stadium, both kits on the player sheets, the art), held to the rule that the screen plays nothing, uses no random
  number and saves nothing, so Back to club still leaves the game exactly as it was. The match itself is still built only after
  you choose how to follow it. It changes nothing you see, except that the match starts sooner.
