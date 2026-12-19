# Stage Q, Q-c1: the controlled baseline and the profile

**APPROVED BY JOHN AND CLOSED, 19 December 2026, 10:17** (`MATCHDAY-STAGE-Q-C1-APPROVAL.md`): checkpoint `a2f1042`, with the Galaxy
record and report update at `67b069c`; the acceptance criteria of section 8 agreed; Q-c2 authorised; Option 10 deferred to the end
of Q-c2. (Originally: CHECKPOINT, 18 December 2026, completed and awaiting John's review and approval.) Q-c1 only, as John authorised on 18 December
2026, 19:01 (`MATCHDAY-STAGE-Q-C-DECISIONS.md`, section 10). **No game file has been changed and no optimisation has started.**
The build measured is the Q-b5f reference, `1.8.0-matchday-qb5f` (tested code `7a8fd38`; the game files at this checkpoint are
identical to it). Everything stays on `milestone-4-matchday`; nothing merged, deployed or tagged.

## 1. In short

* **The benchmark runner is built** (`tools/qc-bench.js`) and covers every measure you listed, on a fixed set of matches that no
  rule change can move, with builds alternating, calibration and machine load recorded on every run, cold and warm apart, and
  the customer build kept apart from the rules-on preview. The regression's own stopwatch and its 400 ms limit are kept beside it.
* **The controlled baseline is recorded:** five rounds of the reference against itself (an "A against A" run), which also shows
  how much the test machine wanders: about 5 to 15% on most measures. A change has to beat that to count.
* **Where setup time goes is now clear, and it is concentrated, not spread thinly** (the main risk named in the plan did not
  happen). Once the code is settled, 93% of building a match is two pieces of code: stepping every man along his path every
  quarter second (`trajectories.js`), and the planner that decides where each wants to be (`behaviour.js`).
* **The biggest finding is new:** in real play the match code is rarely settled. The browser's engine keeps throwing away its
  fastest compiled code for those two pieces (193 times in 24 builds, almost always because objects of different shapes reach
  them), so it takes about ten matches to settle. A player who opens the game and watches two or three matches pays 1.5 to 3
  times the settled cost every time. On the test machine the first picture of a watched match takes **1.9 s for the first match
  after opening and 1.6 s for the next**, of which the match's build is 1.6 s and 1.4 s.
* **One expectation in the plan is not supported by the profile:** preparing the stadium, kits and art ahead on the Pre-match
  screen is worth only about 0.1 s of that (the first frame drawn); the build itself cannot be prepared ahead. It is still worth
  doing for the pictures, but it is not the largest gain.
* **Freezes during play:** the longest one on the phone stand-in (0.53 s) was mostly the memory clean-up; others come from making
  new player pictures during play.
* **The management side is already quick** (Play to Pre-match 21 ms, Instant result 64 ms, text first line 113 ms, Money views at
  the two-frame floor of 31 ms on the test machine).
* **Memory does not grow:** over 20 matches in a row the page settles at about 14 MB after clean-up, with the picture cache holding
  steady at about 910 pictures (6.6 MB). That is a full cache, not a leak.
* **Revised estimate:** 5.5 to 6.5 working days for Q-c in all (was 5 to 6), Q-c2 longer and Q-c4 shorter. One optional item
  outside the approved plan (building the match off the main screen) is set out for your decision in section 9.
* **Your first Galaxy session:** two bench copies are ready, checked safe (section 10).

## 2. What was built in Q-c1 (tools only; nothing in the game)

| Tool | What it does |
|---|---|
| `tools/qc-bench.js` | The runner. Two or more builds, the first the reference; rounds in rotating order (five or more); for each measure the median, the slowest tenth, lowest and highest, and the difference from the reference. Every measure in its own process. Writes JSON and a table, outside the repository. Refuses an output folder inside the repository. |
| `tools/qc-fixture.js` | The fixed set: 40 whole matches under the customer rules (6 red cards, 6 penalties in play, 4 shoot-outs, 4 more with extra time, 4 with six goals or more, then ordinary league matches; a match of several kinds counts once: in fact 11 have a red card and 13 a penalty), and 16 rules-on matches in halves. Made once from the reference; the same build always gives the same matches (hash printed). |
| `tools/qc-node.js` | Setup of the fixed set with the build's own code: the first match of a fresh process (cold), then the set built again (warm), timeline and scene apart, by kind of match; the halves. With `--stopwatch`, the regression's own stopwatch in a fresh process, method unchanged. |
| `tools/qc-page.js` | The customer game in a browser at your Galaxy's size: start-up, Play to Pre-match and a check that the screen changes nothing (the game state and the whole store compared), Watch chosen at once cold and warm with the time split into its parts, the longest frames in the transitions, text first line, instant result, the taps after the match, the Money views, and memory over 20 matches in a row with the caches beside it. |
| `tools/qc-device-bench.js` | The Q-c bench copy for your Galaxy (section 10). The Q-a bench stays as it was, so its figures stay comparable. |
| `tools/qc-device-bench-check.js` | Proves a bench copy finishes, leaves a saved game and slot untouched, writes nothing outside its own keys and sends nothing. |
| `tools/qc-scene-profile.js`, `tools/qc-deopt.js`, `tools/qc-frame-profile.js`, `tools/qc-page-fixture.js` | The profiling of sections 4 to 6. |

**Reused unchanged,** so their earlier figures stay comparable: `phone-probe` (the six-times-slowed stand-in and its 1% gate),
`subs-phone-probe` and `subs-perf-page` (the preview's halves and half-time), `menu-probe`, `qa-baseline-node` (the week, saving and
loading), `scene-profile`. The existing camera and paint-ahead checks (`test-camera`, `test-ahead`) are as recorded in the Q-b5f
regression (153 frames over the pan cap against 150; 1 and 2 of 2,950 frames painting more than one tile): Q-c1 changes nothing
that they measure.

**Safeguards kept:** every browser runs in a fresh profile of its own on the test machine and refuses every host but 127.0.0.1;
usage events and the leaderboard are switched off before the page starts and the beacon is disabled; every run counts requests
beyond 127.0.0.1 (0 in every run). The benchmark ran alone, with nothing else on the machine.

**How the three builds are kept apart:** the customer game (`soccer-manager-91.html`, substitution rules off) for setup, the page
measures and the menus; the development file only where a tool needs the game's measuring screen (the stand-in's frames); the
rules-on preview only for the halves and half-time. Each line of the baseline says which.

## 3. The controlled baseline (test machine, five rounds, alternating)

The reference measured against itself: `tools/qc-bench.js --build ref=<Q-b5f> --build ref-again=<Q-b5f> --rounds 5`, 18 December
2026, 19:45 to 21:19 UTC; calibration 76.9 to 136.8 ms (78 median; round 1 ran on a slow moment for both). Full table:
`tools/reference/qc1-baseline.md`. Times in ms; median of five, slowest tenth in brackets.

| Measure | Baseline | Same build again | Noise |
|---|---|---|---|
| **Setup, fixed 40, warm** (timeline and scene) | **549** (745) | 585 (753) | 7% |
| of which the timeline; the scene | 23; 524 | 26; 562 | |
| Setup by kind: shoot-out; extra time; red card | 767; 733; 556 | 796; 738; 614 | |
| **Setup, cold** (first match of a fresh process) | **1,539** (1,884) | 1,793 (1,808) | 16% |
| Regression stopwatch (test-phase25 method; limit 400, unchanged) | 654 (742) | 644 (737) | 2% |
| Rules on: first half; whole match built for the second half | 297; 652 | 330; 688 | 11%; 6% |
| **Customer page: Watch to first picture, cold** | **1,922** (2,234) | 1,929 | 0% |
| = the week played 46, timeline 69, **scene 1,596**, first frame 163 | | | |
| **Customer page: Watch to first picture, warm** (next week) | **1,617** (1,777) | 1,789 | 11% |
| = the week played 35, timeline 35, **scene 1,435**, first frame 85 | | | |
| Longest frame before the first picture (the screen frozen), cold; warm | 2,067; 1,683 | 2,150; 1,883 | |
| The scene of matches 11 to 20 watched in a row | 1,320 | 1,252 | 5% |
| Play to Pre-match; Back to club; Pre-match changes nothing | 21; 23; yes | 17; 27; yes | |
| Text to first line; Instant result | 113; 64 | 110; 64 | |
| Money: Summary, Forecast, Statement | 32, 31, 31 | 32, 31, 32 | |
| After the match: Skip; Full time; Continue; the week's close | 109; 21; 31; 31 | 119; 26; 31; 31 | |
| Start-up to the title screen; the match art ready | 983; 3,224 | 990; 3,220 | |
| A week in the engine: rules off; rules on | 14.5; 156 | 16.3; 151 | |
| Saving; loading (before kick-off) | 16.6; 6.1 | 16.5; 5.8 | |
| **Memory:** start-up; after the first match built; peak in the first match | 4.9; 15.5; 29.3 MB | 4.9; 15.6; 25.0 MB | |
| Memory after 20 matches; trend over the last 10 | 13.9 MB; +17 KB a match | 13.9 MB; +20 KB | |
| Pictures held after 20 matches; page elements | 912 (6.6 MB); 2,121 | 913; 2,122 | |
| **Stand-in (six times slowed):** frames a second; slower than 30 a second | 55.7; 0.47% (0.37 to 1.66) | 57.5; 0.38% | |
| Stand-in worst frame; frames over 250 ms in the minute | 483; 3 | 450; 2 | |
| Preview stand-in: first picture, first half; second half | 3,148; 5,233 | 2,633; 4,603 | 16%; 12% |
| Half-time, desktop; phone four times slowed (Play to half-time, Keep the team) | 99, 99; 396, 380 | 103, 97; 377, 385 | |
| Menus, stand-in: bottom bar; save to a slot; load; Instant result | 37 to 68; 241; 252; 358 | 35 to 76; 232; 287; 436 | up to 40% |

**What the "same build again" column shows:** identical builds differ by up to about 15% on setup and the page, and by up to 40%
on the shortest menu timings on the slowed stand-in. So in Q-c a change is judged only on alternating rounds, and an improvement
smaller than about 15% on setup needs more than five rounds to be shown.

**Worst frames: an earlier reading withdrawn (19 December).** On the test machine, the worst frame of the game's own measuring
screen came out close to the hold before the first picture (1,150 against 1,083 ms; 1,883 against 1,773), and I read the Q-a phone
figures of 400 and 425 ms as mostly that hold. **Your Galaxy runs show that reading was wrong:** there the worst frames in the
minute (417, 384 and 884 ms) are well below the hold (1,102, 764 and 1,101 ms), so they are real pauses during play, and the 884 ms
one in the second half is the largest yet. They stay a Q-c3 target, and the worst frame on the test machine's measuring screen is
not used as a measure.

## 4. Where setup time goes (profile)

`tools/qc-scene-profile.js` on the fixed 40 matches (`tools/reference/qc1-profile.txt`):

| Part (time in it and everything it calls, a match) | Settled | Cold (first match) |
|---|---|---|
| Timeline (`timeline.js`) | 26 ms | 121 ms |
| Scene (`scene.js createScene`) | 637 ms | 1,930 ms |
| of which the paths (`trajectories.js build`, planner included) | **590 ms (93% of the scene)** | 1,589 ms |
| of which the planner (`behaviour.js plan`) | 353 ms | 875 ms |
| the ball; the cues | 31; 3 ms | 53; 3 ms |
| Memory clean-up | 22 ms (3%) | 106 ms |

The functions taking most time themselves, settled: `build` 27%, `plan` 25%, then `steer`, `natural`, `ballAt`, `around`,
`roleOf`, `onsideHold`. **The cost is the match stepped once at build time, every man, every quarter second, for the whole match
(about 23,000 ticks for 23 men).** Officials, free kicks, offside and the second-half stitching added since Stage C sit inside the
planner, not in separate large parts.

**Cold against settled:** every part is two to three times slower in the first match, and `createScene` itself almost ten times
(312 against 33 ms of its own time: it is one very large function, which the engine compiles late). So the cold cost is mostly the
engine still compiling, not one part of the work.

## 5. Cold, warm and settled: why real play is slower than the benchmark

| The same 40 fixed matches built | First match | First 40 (mean) | Built again (median) |
|---|---|---|---|
| In Node | 1,713 ms | 719 ms | 596 ms |
| In the customer page, at the Galaxy's size | 1,825 to 1,879 ms | 621 to 669 ms | 428 to 466 ms |

So **the browser itself is not slower:** built back to back, the page is as fast as Node. But a match watched in real use builds in
1.0 to 1.6 s. Three checks found why:
* **Not the matches:** the match the page had just shown, rebuilt six times running in the page, took 1,365, 821, 535, 1,109,
  920 and 602 ms; the same pattern every run, with the view playing or paused.
* **Not compiled code being discarded between matches:** turning the browser's discarding of unused code off changed nothing
  (two runs each way).
* **It is deoptimisation:** `tools/qc-deopt.js` builds the first 12 fixed matches twice with the engine's own trace. Build times
  in order: 1,514, 939, 592, 710, 896, 987, 636, 534, 749, 749, 787, 712, then about 500 to 560. In those 24 builds the engine threw
  away its fastest code 193 times: `build` 39, `plan` 23, `natural` 19, `onsideHold` 10, `ballAt` 9 and others; the reason "wrong
  map" (an object of a shape it had not seen) 109 times.

**What this means for players:** someone who opens the game and watches a few matches is always in the slow, unsettled part of
that curve. The settled warm figure (549 ms) understates what they feel by 1.5 to 3 times. **Q-c therefore judges the customer's
experience by tap to first picture in real use, cold and warm** (section 3), with the fixed-set setup as the engineering measure.

## 6. Frames and freezes during play (profile)

`tools/qc-frame-profile.js`, the stand-in (six times slowed), 70 s from the tap on Watch the match, 3,427 frames, 6 over 150 ms:

| Frame | When | What ran in it |
|---|---|---|
| 487 ms | at the tap | the week played: saving the game (57 ms, with its packing 30 ms), the timeline (50 ms) |
| 7,657 ms | the hold before the first picture | the build: `build` 1,264, `plan` 828, `createScene` 362 ms |
| 338 ms | 24 s | the browser's own work 96, memory clean-up 33, making player pictures (new canvases, `putImageData`) |
| 183, 153 ms | 57 and 63 s | the browser's own work and idle: drawing |
| **531 ms** | **64 s** | **memory clean-up 282 ms**, the browser's own work 114, making pictures |

Over the 70 s, making and drawing pictures (`putImageData`, `getContext`, `drawImage`) took about 8 s of the slowed processor's
time, and memory clean-up 1.7 s.

## 7. Memory (first measurements)

The customer page, after a full clean-up each time: 4.9 MB at start-up, 15.5 MB after the first match is built (2,638 pictures, 14.2
MB of them), a peak of 25 to 35 MB while a match plays, and 13.9 MB after 20 matches in a row. The picture cache rises and then
holds at about 910 pictures (6.6 MB), the page's elements at about 2,120, and the heap moves by about 17 KB a match over the last
ten: a cache that is full, not a leak. The players' sheets take 103 million pixels as images and 40.5 MB of one-byte copies; those
are fixed, so loading the smaller sizes only when used (plan priority 8) would cut start-up memory, not growth.

## 8. Proposed final acceptance criteria (for your agreement before Q-c2)

Test machine: by `tools/qc-bench.js`, five rounds or more alternating with the Q-b5f reference, at a calibration of 75 to 90 ms.
Galaxy: by the Q-c bench copy, three alternating runs. All existing limits stay; the three known exceptions close only by passing.

| Measure | Baseline | Proposed criterion |
|---|---|---|
| Setup, fixed 40, warm (test machine) | 549 ms (slowest tenth 745) | **300 ms or less** median (stretch 250), slowest tenth 400 or less |
| Setup, cold first match (test machine) | 1,539 ms | 800 ms or less |
| Regression stopwatch | 654 ms | under its unchanged 400 ms limit in the full regression |
| Watch to first picture in real use, customer game (test machine) | cold 1,922; warm 1,617 ms | **cold 1,000 or less; warm 700 or less** |
| Rules on: first half; the second half's build | 297; 652 ms | 250 or less; 400 or less (no first half rebuilt) |
| Galaxy: first picture, first half; second half | **785; 1,096 ms** (session, cold first half); Q-a 443; 726 ms (warm) | 350 or less; 450 or less, as agreed, now required **cold as well as warm** |
| Galaxy: first picture, first match after opening; the next match | **1,102; 866 ms** (session) | **600 ms or less; 500 ms or less** |
| Worst frame outside planned transitions | Galaxy 417 (the match), 350 (first half), **884 ms (second half)**; stand-in 3 frames over 250 ms a minute | Galaxy none over 250 ms; stand-in none over 250 ms outside the hold before the first picture |
| Slow frames | Galaxy 0.1 to 0.2%; stand-in 0.47% (one round 1.66%) | Galaxy 0.5% or less; stand-in under 1% in every round |
| Pre-match, Instant result, text first line, half-time, week, screens | all quick (section 3) | no slower than baseline beyond the noise; Galaxy each under 300 ms, the bottom bar under 100 ms |
| Memory | 13.9 MB after 20 matches; +17 KB a match | within 2 MB of match 5 after 20 matches; picture cache 1,000 pictures and 8 MB at most; peak in a match 45 MB at most |
| Integrity | | frame checksums, scene and game fingerprints identical; Pre-match changes nothing; full regression with only agreed exceptions |

## 9. Opportunities, ranked by benefit to players, and what supports each

| # | Opportunity | Evidence | Expected effect |
|---|---|---|---|
| 1 | **Keep the match code settled:** give the objects reaching `build`, `plan`, `natural`, `onsideHold` and `ballAt` one consistent shape, so the engine stops throwing its fast code away | **Supported:** 193 deoptimisations in 24 builds, "wrong map" 109; builds take about ten matches to settle | The biggest gain in real use: real builds move towards the settled figure, cold and warm. The arithmetic is untouched, so the pictures stay identical |
| 2 | **Make the paths and the planner cheaper** (`build`, `plan`, `steer`, `natural`, `around`) | **Supported:** 93% of the settled setup | Assumed 25 to 45% off the settled setup; held to identical results, which limits what can change |
| 3 | **Do not rebuild the first half to show the second** (rules-on preview) | **Supported by measurement:** 652 against 297 ms; preview stand-in 5.2 against 3.1 s | Second-half first picture about halved; feasibility of keeping the first half assumed until designed |
| 4 | **Prepare ahead on Pre-match:** both kits' pictures and the art | **Partly supported:** first frame 163 ms cold, 85 warm; the view's setup 0.2 ms; the stadium and officials cost nothing measurable | About 0.1 s off the cold first picture, and fewer pictures made during play (item 6). **Smaller than the plan expected** |
| 5 | **Shorter memory clean-up pauses in play** (fewer objects made each frame) | **Supported:** the worst stand-in freeze, 531 ms, was 282 ms of clean-up | The worst freezes |
| 6 | **Make player pictures more cheaply during play** (reuse canvases rather than a new one for each picture) | **Supported:** part of the 338 ms frame; about 8 s of 70 on the stand-in in picture work | Slow frames on weaker phones |
| 7 | The camera (Q30) and paint-ahead (Q25) exceptions | Existing checks only; nothing new | Assumed as planned |
| 8 | The management side | **Supported that little is needed:** all well under the criteria | Light work only. The save at the tap on Watch (about 90 ms slowed) is left alone: save safety comes first |
| 9 | Loading the smaller player sheets only when used | Memory steady; sheets fixed | Start-up memory only: low priority |
| 10 | **OPTION, outside the approved plan: build the match off the main screen** (in a background worker), or from kick-off onwards while play starts | **Supported that it matters:** the screen is frozen for the whole build (2.1 s cold on the test machine, 7.7 s on the stand-in); **feasibility assumed** (workers from a file opened on the phone, keeping ahead of cuts to highlights) | The screen would stay responsive while the match is prepared. Not started without your decision |

## 10. Your first Galaxy session (end of Q-c1)

Two bench copies of the reference, each checked in the stand-in browser with a saved game and slot put there first: both finished,
left them byte for byte as they were, wrote nothing outside their own keys, and sent nothing.

* `sm91-qc-bench-1-reference-qb5f.html`: the customer rules (cold and warm first picture, Pre-match, text, instant, Money, screens)
* `sm91-qc-bench-2-reference-qb5f-halves.html`: the rules-on preview (first half cold, Keep the team, second half)

**Steps:** phone on the charger or above 50% (please say which), battery saver off, other apps closed, screen kept awake. Save both
files and open them from the Files app in Chrome. **Not in the Claude app's own file viewer:** that viewer gives a page no
storage, so on 19 December both copies stopped there at once, having measured, changed and sent nothing (the copies now say this
plainly if opened there). In the Claude app, tap the download arrow, then open the file from Files, choosing Chrome. Run them in the order 1, 2, 1, 2, 1, 2: open, tap "Run the bench", leave the
phone still for about four minutes until "done", tap "Copy the results", paste them into the chat, close the tab, wait a minute.
If a run says STOPPED, paste it anyway. The copies cannot touch your games and send nothing; nothing has to be timed by hand.

**The session (19 December 2026, 10:00 to 10:10, six runs in Chrome, battery 52 to 54%):** all six finished; the game and the
store were unchanged by the Pre-match screen in every run. Full transcription: `tools/reference/qc1-galaxy-session.md`. Medians: the
first match after opening 1,102 ms to the first picture, the next match 866 ms; rules on, first half 785 ms, second half 1,096 ms.
Your phone is about 1.7 to 1.9 times as fast as the test machine for these. Smoothness is already within the criteria (0.1 to 0.2%
slow frames), but every second half had a pause of 750 to 1,034 ms during play, and the whole match and first half pauses of 334 to
434 ms. The Galaxy targets in section 8 now carry your session's figures: they ask for the first picture to come in about half the
time, which is the scale of gain the profile points to, not a certainty.

## 11. Revised estimate and risks

| Checkpoint | Plan | Now |
|---|---|---|
| Q-c2 setup and first picture (items 1 to 4) | 1.5 to 2 days | **2.5 to 3.5 days** (item 1 is new; item 4 is smaller) |
| Q-c3 smoothness (items 5 to 7, 9) | 1.5 days | 1.5 days |
| Q-c4 responsiveness and closeout (item 8) | 1 day | 0.5 day |
| **Total** | 5 to 6 days | **5.5 to 6.5 days**, plus 1.5 to 2 days if you choose option 10 |

**Risks:**
* The 300 ms setup target needs the settled setup almost halved while every picture stays identical. The profile makes it
  plausible (two concentrated pieces of code), not certain. I will report at the end of Q-c2's first step if it looks out of reach.
* Item 1 is proved in Node; the browser uses the same engine, but the gain on your Galaxy has to be shown on your Galaxy.
* The test machine wanders by 5 to 15%; small changes need more rounds.
* Your Galaxy builds about twice as fast as the test machine for this work (Q-a: 273 against 505 ms) although the calibration is
  the same, so Galaxy figures cannot be inferred from the test machine; your sessions remain the final judge.

## 12. Not changed, and still open

Nothing in the game, its rules, engine, artwork, pace or saves. No limit changed. Outstanding as before: Q35 (Q-c timings, now with
this baseline), Q36 (test-contracts.js correction, before final acceptance), Q37 (Mixpanel, Milestone 5), Q38 and Q39 (Q-d), your
text review in Q-d, and the artwork, camera, offside and mobile observations.

**For your decision:** the acceptance criteria of section 8; whether option 10 is wanted; and then approval to start Q-c2.

## Correction, 19 December 2026 (after approval; the text above is left as approved)

**One Q-c1 finding was partly a measurement artefact.** Section 5 says that real play rarely reaches the settled speed and that a
player pays 1.5 to 3 times the settled cost for many matches, citing "the scene of matches 11 to 20 watched in a row" at 1,320 ms
(section 3). That run forced a memory clean-up through the browser's developer tools after every match, to measure memory, and
those forced clean-ups slow the match code's next builds. Run with and without them (twice each, 19 December): with them, the
builds took about 1,100 to 1,300 ms; without them, they settled to about 400 to 600 ms after the first few matches.

**What stands:** the deoptimisations (counted in Node, with no forced clean-up); the first builds after opening the game being the
slow ones; and every Galaxy figure (the phone bench never forced a clean-up). On the Galaxy the first match's build is about 1.5
times its settled time and the next match's about 1.2 times.

**What changed:** from Q-c2, `tools/qc-page.js` times matches with no clean-up forced and measures memory in a run of its own
(commit `134277c`). The reference and the optimised builds are measured with the corrected probe under the same conditions.
The corrected figures are in `MATCHDAY-STAGE-Q-C2-INTERIM.md` and will be in the Q-c2 report. John accepted this correction on
19 December 2026, 12:01 (`MATCHDAY-STAGE-Q-C2-DECISIONS.md`).
