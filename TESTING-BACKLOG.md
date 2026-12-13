# Soccer Manager '91: testing backlog

Opened 27 November 2026 at John's request, so that intermittent test failures are written down and not lost. These are things known about the **tests**, kept for a later, deliberate look. Nothing here is authorised for work, and none of it is a reason to change the approved game. The match pictures have their own list (`MATCHDAY-BACKLOG.md`, closed during training development), the balance its own (`BALANCE-BACKLOG.md`) and the artwork its own (`ARTWORK-BACKLOG.md`).

A rule for this list: an entry says what was seen, on which build, how often, what is known about the cause, and what an investigation would do first. "Passed on a rerun" is recorded as exactly that and not as "fixed".

## 1. Viewport audit: one player of 22 did not take a tap, once

**John's decision, 27 November 2026:** record it here for future investigation. It does not warrant reopening the matchday development, as the match code is unchanged and the test passed on reruns.

| | |
|---|---|
| Seen | 27 November 2026, on the training build `1.8.0-training2` (`830492e`), in the full regression run. |
| The check | `tools/viewport-audit.js` pauses a watched match and taps on the body of every player in the picture, in each camera, at five screen sizes. Every player should be picked by a tap on his own body. |
| What happened | On the 360x640 phone with the whole-pitch camera, 21 of 22 players took the tap and one did not. Every other camera and size passed. |
| How often | Once in three runs on that build (the two reruns gave 22 of 22). It passed on the 1.8.0 candidate on 26 November and on the first training build. |
| What is known | The match code (`src/`) is byte for byte the frozen 1.8.0 candidate's, so this is not something the training work introduced. The audit does not fix its match: every run watches a different one. In the whole-pitch camera on that phone a player is about 20 by 22 pixels, so two players standing together overlap. |
| What is not known | Which player it was, and what took the tap instead. The likeliest cause is another player drawn over him, with the tap going to the nearer one, which may be the right behaviour. That is a guess and has not been confirmed. |
| First step for an investigation | Give the audit a fixed match (a seed), so a failure can be replayed. Then have it record, for a missed tap, the two players' positions and which one was picked. That shows whether the rule for choosing between overlapping players is wrong or the test is asking for the impossible. |

## 2. Soak audit: "painted art never arrives: the match is still shown" failed once

| | |
|---|---|
| Seen | 26 November 2026, on the 1.8.0 release candidate, in the full regression run. |
| What happened | The check stops the painted art from loading on purpose and counts colours at 192 points of the match picture. One look landed on the darkest instant of the fade that follows a jump to the next highlight, when every point is black. The screenshot a moment later shows the match drawn. |
| How often | Once in five runs on the candidate. |
| Status | **Improved on the training branch** (`tools/soak-audit.js`): a look that sees too few colours looks again, up to three times; a truly blank stage still fails. It has passed on every run since (two full regressions). The frozen 1.8.0 candidate keeps the tool as it was. John, 26 November: a limitation of the test, not a release blocker. |
| Still open | The audit plays a different match each run, like the viewport audit. A fixed match would make both repeatable. |

## 3. The match-picture stopwatch fails on a busy machine

| | |
|---|---|
| The check | `test-phase25.js` times the building of a match's pictures against a limit of 400 ms. |
| What happens | It fails when the machine is doing other work at the same moment, and passes run alone (257 ms on average, 287 at the slowest, on the 1.8.0 candidate). Known since 1.7.0. |
| Status | Handled by rerunning it on a quiet machine and reporting both. The code it times has not changed since the tactics milestone. |
| A better measure | Count the work done instead of the time taken, or take the best of several timings. |
| Since Stage S | On a slower test machine it has also failed run alone: 431 to 457 ms at the S-b closeout, while the C2 checkpoint `b53c081` read 426 and 474 ms on the same machine. **John (8 December 2026, 13:44): an outstanding performance exception.** The 400 ms limit is not relaxed and the test is not altered to pass (`STAGE-Q-BACKLOG.md`, Q5). |

## 4. Two colour-counting rules of thumb in the suites

Recorded in `MATCHDAY-BACKLOG.md`, section 3, and noted here only so that this list is complete: `test-touch.js` judges "the picture after a paused tap is complete" by counting colours at 120 points and wants more than four, which a lone man on open grass can fail without anything being wrong. It is the same kind of measure as entry 2.

## 5. The headless canvas used by the suites: newer versions need more memory than the test machine has

**John's decision, 3 December 2026:** document the issue and pin the working version, so that the full regression suite can be reproduced reliably.

| | |
|---|---|
| Seen | 3 December 2026, in Stage R, on the matchday build. `test-ahead.js`, `test-isometric.js` and `test-names.js` were stopped by the machine for using too much memory (exit code 137, on a machine that allows about 6 GB). |
| The cause | Not the game and not the suites. The suites draw the match with a headless canvas, the package `@napi-rs/canvas`. From its version 1.0, and already in 0.1.100, every small canvas keeps the list of drawing commands made on it (about 370 KB each, measured), and these suites make many thousands of small canvases. With 0.1.80 the same suites need a small fraction of the memory and pass. `package.json` had asked for "any 0.1 version or later", so a fresh install picked the newest. |
| What was done | `package.json` and `package-lock.json` now name exact versions: `@napi-rs/canvas` 0.1.80, `jsdom` 24.1.3 (the newest jsdom asks for canvas 1.0 or later, so it is held at the version this project has always been locked to) and `playwright` 1.63.0 (the headless browser that `test-crowd-rise.js` and the tools under `tools/` use; it was not listed at all before). Install with `npm ci`, which installs exactly what the lock file says. The whole suite was run from a clean copy installed that way, with nothing else on the machine's search path. `README.md`, "To run the tests", says the same. |
| Still open | Staying on an old canvas version is a holding position. A later, deliberate look would either have the suites reuse a few canvases instead of making thousands, or test a newer canvas version once it frees those commands. Until then the pins should not be raised without rerunning the three suites named above and watching their memory. |

## 6. The save-variety measure: adopted (7 December 2026)

John approved `tools/save-variety.js` and its thresholds (every save appropriate to its circumstances; at least 7 kinds; the commonest at most 45%; an effective number of kinds of at least 4.5) to replace only the general count of full-length dives in `test-shootout.js`, once checked on a second independent sample. The second sample (seed 2027) found one full-length dive for a ball straight at the keeper; John chose to correct the dive rule (option A, commit `d33e8c0`), after which both samples met every threshold. `test-save-variety.js` is now the regression check (seed 1991, 400 matches), and every penalty and shoot-out check in `test-shootout.js` is unchanged. The figures are regression safeguards, not targets.

## 7. One existing check changed at the S-b closeout (8 December 2026)

| | |
|---|---|
| The check | Section 1 of `test-subs-engine.js` (S-a) checked that, with the substitution rules on, the late equaliser came at 90 minutes by a man then on the pitch, and that at least one was seen. |
| Why it changed | John removed the late equaliser from the rules-on engine (8 December 2026, 13:44). Keeping the old check would have required a goal the engine no longer awards. |
| What it checks now | That no goal is awarded by the late equaliser with the rules on (none seen in its sample), so every goal comes from the minutes. The goal-integrity checks around it (each scorer on the pitch at the minute of his goal) are unchanged. |
| What still covers the old rule | The rules-off engine keeps its late equaliser; `test-subs-off.js` holds that engine's whole-season fingerprints, unchanged. |
| Recorded in | The test itself, and `MATCHDAY-STAGE-S-B-CLOSEOUT.md`, section 9.2. |

## 8. Stage S, S-c: new suites and one tool made stricter (8 December 2026)

| | |
|---|---|
| New suites | `test-subs-save.js` (the week in two steps against saving, reloading and failing part way), `test-subs-migrate.js` (saves from seven earlier builds), `test-subs-ui.js` (the screens, hot-seat privacy, reopening at half-time, the copy kept before an upgrade, the taps a week), `test-subs-on.js` (the rules-on fingerprints, from S-c). |
| The preview file | `test-subs-ui.js` needs `soccer-manager-91-subs-preview.html`, which is not committed; the suite makes it (`PREVIEW=subs python3 build.py`) when it is missing. |
| Comparing whole games | Two saves of the same game can list an object's fields in a different order. The save tests compare the games' content in a fixed order, which is what matters, and also fill in the defaults that loading adds (E.migrate) at the same points in the run that is not reloaded. |
| The list of Stage S engine changes | `tools/stage-s-edits.py` now lists nearby changes together, each with enough unchanged lines around it to be found in one place only, and checks that taking them out in order gives back the engine before Stage S. The S-c reorganisation of the week made the old one-line pairs ambiguous. `test-presentation-only.js` itself is unchanged. |
| No existing test changed | |

## 9. Stage S, S-d: a new suite, three changed checks, and one intermittent result (8 December 2026)

| | |
|---|---|
| New suite | `test-subs-viewer.js` (25 checks): the first half from the first-half record alone, changes and injuries at their minute, nobody acting off the pitch, shirt numbers, shape changes, extra time and shoot-outs, the rules-off pictures exactly as at S-c, and the preview in a real browser (needs playwright and the preview file). |
| Changed: `test-subs-ui.js` | Half-time now opens on the first-half screen (watch it, go to the team talk, or Keep the team in one tap), so the checks go through it; matchday now offers watching a match with substitutions (the S-c check said that would come with S-d); the reopened half-time is that screen; one check added (the first half offered once to two managers who meet). Nothing else changed. |
| Changed: `test-subs-on.js` | The rules-on reference written again because S-d changes the match records (the report keeps the substitutes; shots, assists and set pieces settled a half at a time). S-c's reference kept as `subs-on-fingerprint-3p.json`; a new check shows that, records left out, every week is exactly S-c's. |
| Changed: the Stage S engine edits list | Written again by `tools/stage-s-edits.py` for `test-presentation-only.js`: 30 listed changes (25 at S-c). |
| Intermittent | `test-subs-ui.js`, section 2, "and the result says so" (the full-time screen names the half-time change): failed once in four runs on the S-d working build, passed on the three reruns. When it failed, the page showed the right screen on a later look. Likeliest cause, not confirmed: the check reads the screen 200 ms after Instant result, before it is drawn. First step: have the check wait for the full-time screen itself rather than a fixed time, and log the screen when it fails. Passed on a rerun; not fixed. |
| A stale preview file | `test-subs-ui.js` and `test-subs-viewer.js` use whatever `soccer-manager-91-subs-preview.html` is present (it is not committed). In the S-d regression the clean copy still held the S-c preview and both failed until it was replaced. First step: have both suites build the preview themselves, or check its version against `ui.html`, before they start. |

## 10. After S-d: the preview built by the suites, and the intermittent check kept (9 December 2026)

| | |
|---|---|
| John's request | "Please also retain the intermittent UI test issue in the testing backlog. Where practical, ensure the regression process builds the correct preview automatically so that an older preview file cannot produce misleading test failures." |
| Done | `test-subs-ui.js` and `test-subs-viewer.js` now build the preview afresh before they start (under a second); the regression run builds the game and the preview from its copy first. |
| Kept | The intermittent "and the result says so" check of section 9, unchanged and watched. |
| New suite | `test-subs-reload.js` (the reload correction): a rules-on game saved and loaded in a new page goes on exactly as without saving. |

## 11. Stage D, D-a: a new suite, changed checks and a new tool (9 December 2026)

| | |
|---|---|
| New suite | `test-incidents.js`: the officials' record (frequencies, shape, its own numbers, the first half, watched or not) and its pictures (every incident drawn and nothing else, the score, the offside line as the ball is played, the trap, the linesmen, the free kick, goals disallowed). |
| New tools | `tools/incident-frequency.js` (the natural frequencies, recorded and shown); `tools/incident-score-check.js` (2,000 matches each way: the goals drawn are the record's); `tools/stage-d-edits.py` (Stage D's list of engine changes for `test-presentation-only.js`); `--no-incidents` and `--strip-incidents` for the engine fingerprint tools, `--no-d` for `tools/scene-fingerprint.js` and `tools/subs-viewer-perf.js`. |
| Changed checks | Nineteen suites, each change justified in its file and listed in `MATCHDAY-STAGE-D-A.md`, section 6. One is a judgement put to John: `test-movement.js` counts C1's runs with the ball with Stage D off, and requires the same matches with Stage D on still to beat Stage B. |
| The library's lock check | Rendering the five reference rows again in this environment: four identical, the standing row one pixel different in eight pictures (the renderer's sampling noise at six samples; two renders of it differ from each other too). Worth knowing before reading a `lock.py --check --refs` failure as a change of model. |


## 12. Stage D, D-b: a new suite, changed checks, new tools, and the movement proposal (10 December 2026)

| | |
|---|---|
| John's request (10 December 2026) | "Please continue to distinguish between isolated tests of earlier functionality and integrated tests of the game with all approved features enabled. Both are important." And for the movement test: C1's own check with Stage D off at its original threshold, and a stronger safeguard for the integrated game, proposed from a larger sample, with running with the ball measured against the open play available. |
| New suite | `test-drama.js`: D-b's record (frequencies, shape, every man eligible, each kind tied to its official decision), its own numbers, the first half at half-time, watched or not, every incident drawn and nothing else, every consultation ending at the record's decision, the score untouched, where the men are, the highlights, and D-b off drawing D-a exactly. An integrated test: everything approved on. |
| New tools | `tools/drama-frequency.js` (D-b's frequencies, recorded and shown, and the watching time); `tools/movement-open-play.js` (running with the ball against the open play there is, three ways, with `--control`); `tools/drama-shots.js` (pictures of the new moments); `tools/q8-repro.js` (Q8's exact example); `--no-db` for `tools/scene-fingerprint.js` and `tools/subs-viewer-perf.js`; `tools/reference/scene-d-a.json` (D-a's scenes, from `bfdd8cf`) and `movement-open-play.json`. |
| Changed checks (isolated tests of earlier stages) | `test-ball.js`, `test-movement.js`, `test-throw.js`: the comparison of an earlier stage's own changes is made with D-b off on both sides (D-b moves a card within its minute, and a kick-off after a protested goal). `test-incidents.js`: a goal disallowed after a consultation is pointed to, and signalled, at the decision. `test-highlights.js`: a shot smothered at a forward's feet (a catch C2d draws as the smother) counts as held. `test-penalties.js` and `tools/penalty-check.js`: a penalty given after a consultation follows the consultation's decision, and its wait for the kick is counted from then. `test-match-records.js`: `dramaRows` allowed as the one reader of D-b's record, by name and place; the stored report's size measured without both Stage D lists. The record's `dr` is left out wherever D-a's `os` is (`tools/subs-off-fingerprint.js`, `tools/subs-on-fingerprint.js`, `test-setpieces.js`, `test-subs-migrate.js`, `test-incidents.js`). Each justified in its file and in `MATCHDAY-STAGE-D-B.md`, section 7. |
| Integrated tests | `test-drama.js`, `test-incidents.js` and the camera, highlights, contact and phone checks run with everything approved on; `test-movement.js`'s integrated check is to be strengthened when John approves the proposal (`MATCHDAY-STAGE-D-B.md`, section 1.1). |
| Intermittent (seen again) | `test-subs-ui.js` failed once in the first D-b regression run (a half-time button list read before the screen was drawn, on a busy machine: line 71 of the suite, the fourth "take off" button not yet there); passed run alone (42 of 42). The same kind as section 9's intermittent check. Passed on a rerun; not fixed. |

## 13. Stage D, D-c: a new suite, extended and changed checks, new tools, and the full regression (10 December 2026)

| | |
|---|---|
| John's request (10 December 2026, 16:22) | Adopt the movement safeguards; replay integrity and skipping tests; match-record, first-half and saved-game integrity; camera comparison across all screen sizes; performance, memory and viewing duration; "a full regression run against the final code and final test revisions, rather than relying solely on the individual suites that passed following their corrections"; keep the intermittent UI test here. |
| New suite | `test-replays.js` (19 checks): where replays go, the clock standing still, no event or commentary during one, nothing later shown, the same record with replays on, off, skipped and turned off part way, the game untouched, the first half with the rules on, D-c's switch, the switch on the match screen and before the match, not in a saved game. |
| Extended (integrated) | `test-movement.js` section 6: the safeguards (the Stage B and C1 samples equal to the stored references; integrated at least 15% above Stage B and within 10% of C1, 30 matches). `test-drama.js` part 9: the second yellow shown yellow then red, the foul fitting the card, the goal held until the decision, the keeper during an appeal consultation. |
| Changed checks | `test-drama.js` part 5 (a goal confirmed after a consultation rises the score by one at the decision; every other consultation leaves it alone); `test-names.js` check 7 (the row now ends with Replays, Names still fourth); `test-camera.js` (`CAM_VARIANT` for the comparison and a report of frames past the ground; thresholds unchanged). Each justified in its file. |
| New tools | `tools/camera-framing.js` (who is in view in each kind of moment, at five sizes, for any camera approach), `tools/walk-back.js` (the men after a stoppage, with `--off`), `tools/dc-cost.js` (camera planning, frames, replays). |
| Exceptions kept | The 400 ms setup line (`test-phase25.js`) and the 1% phone slow-frame line: both open, for Stage Q on real devices. |
| Intermittent (seen again, more often) | `test-subs-ui.js`: in the D-c full run it stopped at line 71 (the half-time list of men to take off read before the screen drew it, as in sections 9 and 12). Run alone on the same copy it passed 12 times in 16; one other failure was a second timing check of the same kind (line 75, "and the result says so", read 200 ms after the tap). The D-b build passed 9 in 9 in the same sitting. D-c changes nothing on the half-time screen or the instant result, so it is not tied to a D-c change, but it may be failing more often: for Stage Q, to wait for the screen rather than a fixed time. |
| Full regression (final code, final tests) | 63 suites in one run from a fresh copy: 61 pass; `test-phase25.js` the stopwatch exception only (484 ms); `test-subs-ui.js` the intermittent check above (`MATCHDAY-STAGE-D-C.md`, section 11). |

## 14. Stage D closeout (11 December 2026): the fade removed, the full regression, and what stays open

| | |
|---|---|
| The change | John (11 December 2026, 09:29): the extra fade D-c laid over the stage at each cut removed, as a separate commit (`7099096`, build `1.8.0-matchday4c1`); the match screen, playback, replay and full regression suites run again. No test changed. |
| Full regression | 63 suites in one run from a fresh copy: 62 pass; `test-phase25.js` the stopwatch exception only (564 ms against 400). |
| Still open (John: not to be described as resolved because a run passed) | **The 400 ms setup exception** (`test-phase25.js`, sections 3 and 12). **The phone 1% slow-frame exception** (section 12). **The intermittent `test-subs-ui.js` check** (sections 9, 12 and 13): it passed in this run (42 of 42), which is one run; at D-c it failed in the full run and passed 12 times in 16 alone, against 9 in 9 for D-b. For Q-a (`MATCHDAY-STAGE-Q-PLAN.md`, section 3.2): establish whether it is a test reading the screen too early or a real rendering, responsiveness or navigation problem; make the test wait for the expected screen state, without weakening it or simply lengthening its wait. |


## 15. Stage Q, Q-a (11 December 2026): the intermittent `test-subs-ui.js` explained and cured, a new suite, and new tools

| | |
|---|---|
| John's instruction (11 December 2026, 11:27) | "Please establish the actual cause rather than simply extending fixed waiting times. I approve the proposed acceptance criterion of at least 50 consecutive successful runs after the correction, with the original functional assertions retained. Please also test that the new waiting mechanism still fails appropriately if the expected screen never appears or displays incorrect information. Where a genuine interface or navigation defect is discovered, please correct the underlying issue." |
| The cause: not timing | The suite starts a new game with a new random seed every run, so its half-time match is a different match each time. Three things that real matches do broke assumptions the suite made. None was the screen being read too early: with the screen polled every millisecond, each screen was complete, and the dispatcher free, within a millisecond of the tap. |
| 1. "and the result says so" | The check looked for the words "changes: half-time" at the start of the side's changes. When the first half had an injury change, the result reads "changes: 9' X for Y (injury), half-time A for B": right, with the half-time change second. Caught in the act twice (an instrumented copy dumped the screen). The check now looks for the half-time change by the two men's names, wherever it comes. |
| 2. No changes left at half-time | When the first half used both changes on injuries, the half-time screen rightly offers no one to take off and says "No changes left."; the suite then had no man to tap. Measured in the engine: 11.1% of sides make a change in the first half, 0.55% use both. The suite now plays on to a half-time where a change can be made, and checks that each half-time on the way with none left says so and offers no one. |
| 3. Nobody on the bench: a genuine screen defect, corrected | A side can reach half-time with changes left and nobody on the bench: a manager's named substitutes who are injured, banned or picked in the side are not replaced (`engine.js`, `subsSide`; about 1% of sides at half-time in the engine, more for a manager who has named his two, as the suite does). The half-time screen still offered all eleven men to take off, accepted the tap, and then said "Now tap the substitute to bring on for ..." with no substitute to tap. Caught with its state: both changes left, bench empty, the prompt as quoted. **Corrected in `ui.html`:** with nobody on the bench, no one is offered to take off and the screen says "Nobody left on the bench, so no change can be made."; the shape and the plan can still be changed. The suite plays on past such a half-time, checks that it says so, and has a new check that makes one on purpose (the two named substitutes injured before the week): it fails on the screen as it was and passes as corrected. (Whether a manager's named bench should be topped up from the squad is a rules question for John, recorded in `STAGE-Q-BACKLOG.md`, Q13; nothing in the engine is changed.) |
| The waiting | `harness.js` has `waitFor(condition, what, ceiling)`: it polls every 10 ms and, if the state has not come within the ceiling (8 s by default), fails naming what it waited for and what was on the screen. The suite's taps now wait for the screen they need instead of a fixed time. New section 7 checks the waiting itself: it fails, with that message, for a screen that never comes and for one that shows the wrong thing, and returns at once when the state is there. A failed wait at the half-time change also reports the half-time state (whether a man was picked, changes and bench left, the prompt on screen); this is description only and changes no check. |
| Checks | 42 at Stage D; 46 now. Every original functional assertion is kept; the two changed ones are recorded above (the result's wording found by name; the half-time change made where a change is possible). New: the used-up half-time, the empty-bench half-time (played on past, and made on purpose), and the waiting. |
| Verification | 50 runs of the final suite after the correction, as two copies of the repository side by side, 25 consecutive runs in each: see `MATCHDAY-STAGE-Q-A.md`, section 2, for the result. (Before the empty-bench cause was found, 25 consecutive runs of the intermediate suite passed and the 26th failed on it; that run, and the old suite's own failures in an instrumented copy, are what found it.) |
| Full regression at Q-a | 64 suites in one run from a fresh copy (`npm ci`, built afresh): 63 pass; `test-phase25.js` the stopwatch exception only (478 ms against 400). `test-subs-ui.js` 46 of 46, `test-history.js` 8 of 8, the camera's three phone landscape checks reported OPEN as before. |
| New suite | `test-history.js` (8 checks): Q8. The exact repro (`tools/q8-repro.js`); the last match of a season, rules on and off, drawn after the season has turned; 276 changes to the men after the match (released, retired, transferred, retrained, skill and age) with every match drawn exactly as before; a man in no list drawn as his shirt number; a rules-on game saved at half-time and restored in a fresh engine, all 32 of the week's matches drawn and the first half unchanged; `engine.js` byte for byte Stage D's (by its hash, as the regression copy has no `.git`). |
| New tools | `tools/q1-audit.js` (Q1: the record against itself over whole seasons; every shot that is not a goal followed in the scene and classified at the goal line). `tools/qa-baseline.js` with `tools/qa-baseline-node.js` and `tools/menu-probe.js` (the repeatable baseline: alternating builds, calibration, medians and spread). `tools/device-bench.js` (a bench copy of a build for John's phone, `DEVICE-PROTOCOL.md`). |
| Still open | **The 400 ms setup exception** and **the phone 1% slow-frame exception**: unchanged, measured in the Q-a baseline, for Q-c. **The viewport and soak audits** (sections 1 and 2) still play a different match each run; to be given fixed seeds before Q-d. **Phone landscape's three camera checks**, reported and not asserted since 16 November 2026: the ball in view 99.1% (the check is 99.5%), a frame with no player in view 1.83 in a thousand (the check is one), the man on the ball in view 98.2%; for assessment in Q-b4 (John, 11 December 2026). |

## 16. Q-a continued (11 December 2026, after John's review at 17:00)

| | |
|---|---|
| New suite | `test-bench-fill.js` (24 checks): Q13 and Q16, the named-bench correction, with `CFG.SUBS.FILL_BENCH` switched on inside the suite only (it is off in the game until John adopts it). Every one of John's principles in the engine, the stand-in on Home and the Squad screen, the planned-change wording, a stand-in never saved as the manager's choice, a sold substitute (Q16) with the switch off and on, and the switch off behaving exactly as before. |
| Changed check, with the reason | `test-history.js`, section 6 ("nothing more is stored"): it compared `engine.js` with Stage D's closing build by sha256 (`b9a97fe9...89b3`), to show that the Q8 cure needed no engine change and stored nothing. The engine now holds Q13's switch, so the hash cannot match. The check now tests the point directly: drawing every match of a season's last week that the viewer can draw, rules off and on, leaves the game exactly as it would be saved. The other seven checks are unchanged. |
| Changed check, with the reason | `test-presentation-only.js`: it holds the engine to Stage S's and Stage D's listed changes and nothing else, and so failed on Q13's change (as it should: a change not listed fails it). Stage Q now follows the same method as Stage D did at D-a: the engine as Stage D closed it (`7099096`) is kept byte for byte as `legacy/engine.pre-stage-q.js`, Stage Q's changes are listed in `tools/reference/stage-q-engine-edits.json` (one function and four lines), and taken out again they must leave that file to the letter; the Stage D check then starts from what is left. 14 checks (two new). Shown still to fail on an unlisted engine change. |
| Unchanged, and run with the switch off | `test-subs-on.js` and `test-subs-off.js`: every week of the rules-on and rules-off fingerprint games exactly as recorded. With the switch on the rules-on games are also identical (no manager there names a bench), as is `tools/subs-balance.js`. |
| A defect of mine, caught by the regression | Making the Squad screen keep stand-ins out of the manager's own choice, I appended a comment to a line that carried more code, which commented the rest of the line out: tapping a player to name him as a substitute then did nothing. `test-subs-ui.js` ("the manager names his two substitutes") failed in the full regression and then every time; `test-bench-fill.js` had missed it, because its check only asserted that the stand-in was not saved, which a tap doing nothing also satisfies. Corrected (the comment on its own line); the `test-bench-fill.js` check now also requires the tapped man to be saved with the other named man, and was shown to fail on the broken line. `test-subs-ui.js` now reports, if that check ever fails, what each tap left in the manager's bench and what the card showed (description only; the check is unchanged). |
| New tools | `tools/q13-bench.js` (the named-bench measure). `tools/q8-fixture.js` (the Q8 check copy for John's phone; it shares the fenced store of `tools/device-bench.js`, which now exports it). |
| The stand-ins | Measured against John's Galaxy with the same bench copy at four speeds (`MATCHDAY-STAGE-Q-A2.md`, section 2): the six-times stand-in is about six times slower than his phone for setup and loading; the unslowed stand-in is close to, and somewhat slower than, his phone. No threshold changes. |

## 17. The Q-a closeout (11 December 2026, after John's approval at 22:21): Q13 adopted

| | |
|---|---|
| The change | `CFG.SUBS.FILL_BENCH` on in the engine from build `1.8.0-qa3` (John adopted Q13). Its line in `tools/reference/stage-q-engine-edits.json` updated to match, so `test-presentation-only.js` still takes Stage Q's changes out to Stage D's engine exactly. |
| Changed: `test-bench-fill.js` | It used to switch the correction on for itself and back off. Now two new checks confirm the game and the preview are built with it on; the checks of the switch turned off (the engine and screens exactly as before) set it off for themselves and restore the game's own setting. 26 checks (24 before); every earlier check unchanged. |
| Changed: `test-subs-ui.js`, the deliberate empty bench | It made an empty bench by injuring the manager's two named substitutes. With the correction on, they are now replaced by stand-ins, so that no longer empties the bench. It now injures every man outside the side, so nobody is fit to stand in, which is how a bench can still be empty. The check itself (half-time says "Nobody left on the bench, so no change can be made." and offers no one to take off) is unchanged. 46 checks. |
| Unchanged | Every other suite, including `test-subs-on.js` (the rules-on fingerprints: no manager there names a bench, and with the switch on they were shown identical every week) and `test-subs-off.js`. |

## 18. Checkpoint Q-b1 (12 December 2026): natural movement, and what the suites caught on the way

* **No existing test changed.** Five suites caught presentation side effects of the first Q-b1 drafts, each cured in the behaviour, not in the test: `test-freekicks.js` (a wall man not in his place a second before the kick: walls are now in place two seconds before), `test-penalties.js` (men inside the area after the ball is placed: penalties are not paced), `test-goalkeeping.js` (a knee slide speeding up as it stepped back to its spot, and a high five 0.36 to 0.39 m palm to palm against 0.35: celebrations keep their choreographed paths and paces; the sliding scorer stops where his slide ends) and `test-incidents.js` (an offside line short by 0.39 m, then 0.27 m: nobody is paced during any offside's scene or the eight seconds before it) and `test-throw.js` (a long throw's box not filled in time: the box filling may run when the throw comes quickly).
* **The Q-a closure's screenshots.** `test-presentation-only.js` caught two pictures committed outside the art and reference folders at `d103107`; removed in this checkpoint (they remain in that commit's history; rewriting it is John's decision).
* **`test-phase25.js`'s stopwatch** (scene build under 400 ms) is the outstanding performance exception of section 3; the Q-b1 build's reading is in `MATCHDAY-STAGE-Q-B1.md`, section 8.
* **New tool:** `tools/qb1-audit.js` (John's agreed definitions of 12 December 2026); `tools/scene-fingerprint.js` gained `--no-qb1`.

## 19. Checkpoint Q-b1, second iteration (12 December 2026): the shielding loop, the longer strides, the camera gestures

* **One existing check changed, justified; no other.** `test-movement.js`, section 5, "a man flat out is drawn in the sprint, a man running in the run", asked for the picture named `sprint`. The longer-stride prototype John asked for draws a man flat out in its own sprint (`qsprint`) and a man running in its own run (`qrun`), so the name no longer matches. The check as it was written is kept, word for word, and made with the longer strides switched off (the library's own pictures, which the prototype keeps beside the new ones); and a second check asks the same of the longer strides. Nothing the check protects is given up: either way a man flat out is drawn sprinting and a man running is not.
* **A new suite, `test-natural-movement.js`** (15 checks), so the regression is 66 suites. It holds the rule for the three gestures made to the camera (a man shown a card, a man in dismay, a celebration with the arms aloft or in the hug): a man in one who walks faces where he walks; one who stands is turned to the camera without the sudden change of the agreed measure; over the highlights of six matches no man in a camera gesture is drawn walking or running a quarter turn or more off his way for over half a second (it was up to six seconds); a man shown a card is not moved while it is shown; and with Q-b1 off all of it is as it was.
* **Two checks added to `test-blender-library.js`** with the pictures they check, none altered: the longer strides keep the same foot forward at every point of the cycle, with each other, with the library's walk and run and with the sprint start (21 pairs); and every limb in the new poses keeps its own length (largest difference 2.5 mm).
* **What the suites caught on the way, each cured in the behaviour.** `test-camera.js` on the 360 by 640 phone: 184 frames in 178,559 with no player in view (1.03 in a thousand against the limit of 1.0; the first checkpoint 134). The challenger's new jockeying had been applied to any slow man on the ball, and moved the presser about a metre after a kick-off sequence. It now applies only while the man on the ball is in a long spell on it: 135 frames (0.76).
* **What the first full run on the corrected code caught (two suites, each cured in the behaviour).**
  * `test-movement.js`, the check above. Besides the name, it showed a real gap: the picture for a man's pace was chosen when his legs were turned, not when his picture was asked for, so on the first frame after a cut (when the legs are not turned) a man could be shown for one frame in the picture of the pace he was last at, or a new man in the short walk whatever his speed. The picture is now chosen by his speed when it is asked for as well.
  * `test-locomotion.js`: one man gliding 0.8 m in 0.7 s in three windows of one cadence (the limit is 0.8 m in half a second or more): he brings the ball down on his thigh while still moving at about a metre a second and was drawn in the first-touch picture until he passed 1.2 m/s. It is the same movement as at the first checkpoint to within two hundredths of a metre a second, where it passed by a hair. Cured, not waived: once the ball has dropped, his legs go from 0.7 m/s (the pace at which every other standing picture gives way to his legs) instead of 1.2, with Q-b1 on. The picture at the contact itself is untouched (the contact audit holds).
  * Also from that run's follow-up: a man beside one who is standing for his card, or down, is nudged no harder than he was before (the first draft of that rule pushed him twice as hard, as beside the man on the ball).
* **What the measures caught.** The final measures showed one wrong-facing spell of 0.93 s on a man being shown a card. Following it up found that `tools/qb1-audit.js` had never read three gestures as they are drawn, and that the game drew a man in one of them facing the camera while he walked or ran (`MATCHDAY-STAGE-Q-B1-2.md`, section 5; `MATCHDAY-STAGE-Q-B1-MEASURES.md`, section 7.2). The game and the tool are corrected; the figures reported before are kept and labelled.
* **A rule for myself, from two stale figures in the first Q-b1 report** (the header "33 degrees off" and whole-match collective inactivity): every measure and the full regression are run after the last change to the code and the artwork, not before it.
* **New tools:** `tools/qb1-hold-audit.js` (prolonged possession, shielding and loops), `tools/qb1-front-audit.js` (the camera gestures on a moving man, over the whole of every highlight). `tools/qb1-audit.js` gained `--as-drawn`, `--stride old`, `--library`, and the foot slide's two parts (on the grass, in the air) beside the agreed figure.
* **The full regression on the final code and artwork** (66 suites, run after the last change to either, 80 minutes): 65 pass. `test-phase25.js`'s stopwatch (scene build under 400 ms) is the outstanding setup-time exception of section 3, kept for Q-c; its readings on a quiet machine are in `MATCHDAY-STAGE-Q-B1-2.md`, section 7. Two earlier full runs were stopped or found failures (above); after the second, every measure and the whole regression were run again from the start.
