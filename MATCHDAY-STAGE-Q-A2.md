# Milestone 4, Stage Q, checkpoint Q-a, continued: after John's review of 11 December 2026 (17:00)

For John's review, 11 December 2026. Branch `milestone-4-matchday`; build **`1.8.0-qa2`**; commit **`5dc65cc`**. Q-a's own report is `MATCHDAY-STAGE-Q-A.md` (commit `16eb625`, build `1.8.0-qa1`, report commit `0274f28`, all preserved). Q-a stays open until Q8 is verified and Q13 is settled; **Q-b1 is not authorised.**

## 0. In short

* **Your Galaxy figures are recorded** as the initial real-device baseline, with viewports and calibration (`MATCHDAY-STAGE-Q-A.md`, section 7).
* **The six-times stand-in is not your phone.** Unslowed, the test machine is about as fast as your Galaxy for the game's scripts (calibration 81.6 against 80.1 ms). Slowed six times, it models a phone about six times slower than yours: setup and loading read about 5 to 9 times slower than on your phone. It remains useful, as a stand-in for a less powerful phone, but it should not be read as yours (section 2).
* **Q8 on your Galaxy, without playing a season:** two check copies. One tap builds the exact Q8 game in a few seconds; a second opens the affected match. The Stage D copy shows the defect; the Q-a copy draws the four departed men by name and shirt number (section 3).
* **Q13 is built as you specified, behind a switch that is off**, and measured:
  * It cannot move the approved rules-on baseline, which is played by computer managers on the assistant's bench (proved identical with the switch on).
  * For managers who name their bench, both substitutes are available in 92 to 93% of matches instead of 57 to 58%, and injuries left uncovered fall by about 80%.
  * Points and goals are unchanged within the noise (two samples of about 10,000 matches each).
  * **It waits for your decision to adopt** (section 4).
* **One more defect found and covered by Q13 (Q16):** a named substitute who is sold could still sit on his old club's bench and come on for them. This is preview only, as the rules are off in the game.
* **Further Galaxy runs:** these are enough for the working baseline now; I suggest one alternating set at the start of Q-c (section 6).

## 1. Your Galaxy results

Recorded in full, run by run, in `MATCHDAY-STAGE-Q-A.md`, section 7. They are also in `STAGE-Q-BACKLOG.md` (Q5, Q6) and in `DEVICE-PROTOCOL.md` ("Results so far"). Single runs, so no conclusions about differences between builds.

## 2. Is the six-times-slowed stand-in representative of your Galaxy?

**How tested.** The exact bench copy you ran (Q-a, substitution preview) was run in the stand-in at its usual size (384x692 at a pixel ratio of 3.75). It ran at four processor speeds: unslowed, and slowed two, four and six times, with nothing else running. The figures can then be set beside yours line by line. Outputs are kept in `tools/reference/qa2-standin-galaxy-bench-rate*.txt`.

| Measure | **Your Galaxy** | Stand-in 1x | 2x | 4x | **6x** | 6x against Galaxy |
|---|---|---|---|---|---|---|
| Calibration | **80.1 ms** | 81.6 | 178.9 | 358.6 | 463.9 | 5.8 times |
| Setup, whole match, rules off | **273 ms** | 467 | 856 | 1,604 | 2,429 | 8.9 times |
| Setup, rules on: first half | **228 ms** | 341 | 645 | 1,030 | 1,290 | 5.7 times |
| Setup, rules on: whole match for the second half | **446 ms** | 488 | 1,044 | 1,958 | 2,907 | 6.5 times |
| A week in the engine, rules on | **121 ms** | 175 | 267 | 473 | 716 | 5.9 times |
| Save a slot; load it | **71; 62 ms** | 65; 85 | 81; 102 | 286; 279 | 248; 299 | 3.5 to 4.8 times |
| Play to the next screen | **144 ms** | 117 | 385 | 721 | 705 | 4.9 times |
| Tap to first picture: first half; second half | **443; 726 ms** | 624; 850 | 963; 1,231 | 2,118; 2,061 | 2,032; 3,238 | 4.6; 4.5 times |
| Worst frame: first half; second half | **400; 425 ms** | 883; 900 | 1,350; 1,317 | 3,150; 2,500 | 3,083; 4,000 | 7.7; 9.4 times |
| Frames slower than 30 a second: first half; second half | **0.1%; 0.1%** | 0.0%; 0.1% | 0.1%; 0.1% | 0.1%; 0.2% | 0.2%; 0.4% | |
| Bottom bar | **33 to 34 ms** | 33 to 34 | 31 to 37 | 42 to 87 | 35 to 83 | |

**What this shows.**
* **The test machine's processor, unslowed, is about as fast as your Galaxy's for this kind of work.** The calibration, a fixed piece of the game's sort of JavaScript, is 81.6 against 80.1 ms.
* **So the six-times stand-in is a phone about six times slower than yours.** Script-bound work (setup, the week, loading) reads about 5 to 9 times slower than on your phone. The six-times setting was chosen on 17 November to match your phone's frame figures on the build of that time. Those builds were heavier to draw, and the comparison was of frame pacing, not of setup.
* **Even unslowed, the stand-in is somewhat slower than your phone on setup and on the pauses:** whole-match setup 467 against 273 ms, worst frames about 0.9 against 0.4 s. Likely reasons:
  * the stand-in draws the canvas in software on the same processor, where your phone uses its graphics chip;
  * setup is heavy on memory, which a shared cloud machine handles less well than a phone.

  So the unslowed stand-in is a conservative stand-in for your phone, not an optimistic one.
* **Frame pacing holds up at every speed** (0.0% to 0.4% of frames slower than 30 a second). The current builds draw cheaply enough that pacing is no longer what separates a fast phone from a slow one. The **pauses** are, and so is **setup**.

**Recommendation, with every threshold and the optimisation plan unchanged as you asked.**
1. Keep **your Galaxy, measured by the protocol**, as the judge of how the game runs on your phone.
2. Keep the **six-times stand-in**, now named for what it is: a less powerful phone, about six times slower than yours for scripts. It is the right guard for your Q-c concern about smooth running on weaker devices, and for the cost of the coming visual changes. The 1% slow-frame limit continues to apply to it.
3. Add the **unslowed stand-in** as a quick, conservative proxy for your phone between device runs.
4. The 400 ms setup limit stays where it is measured today (`test-phase25.js`, in node on the test machine). That machine reads 505 to 548 ms against 273 to 358 ms on your phone, so the limit is harder there than on your phone. It is not relaxed.

## 3. Q8 on your Galaxy

Two check copies, made by `tools/q8-fixture.js` from the substitution preview:
* `sm91-q8-check-D-7099096.html`: Stage D's closing build, which has the defect.
* `sm91-q8-check-Qa2.html`: this build, which has the correction.

Like the bench copies, each keeps its own store (it cannot touch your games) and sends nothing. Open each from Files in Chrome. Each has a small panel:

1. **Prepare the Q8 match.** It builds, in the page, the exact game of `tools/q8-repro.js`: seed 1994, one manager, the substitution rules on. It plays the 42 weeks (about five seconds on the stand-in), so the last week of season 1 is played and the season turns. It finds Arsenal 0-3 Manchester City, lists the men of that match who have now left the game (Jason Wood, Nigel Heywood, Adrian McAllister, Micky Dwyer), and confirms each is gone from the game's list. Then it tries to build the match view.
2. **Watch it.** It opens the match viewer on that match, as matchday would. The panel comes back when you close the viewer.

What each shows (both tried in the stand-in; your saved game was untouched and nothing was sent):
* **Stage D copy:** "Building the match view: FAILS". "Watch it" says the match could not be opened. This is Q8.
* **Q-a copy:** "Building the match view: SUCCEEDS. 25 players drawn; the departed men are drawn as: Jason Wood No. 1, Nigel Heywood No. 7, Adrian McAllister No. 1, Micky Dwyer No. 9". "Watch it" opens the match in the viewer with all 25 players. (Two "No. 1"s is right: Wood is Arsenal's keeper and McAllister City's.)

All the new historical-player and half-time reload checks are kept (`test-history.js`). Its last check changed form, for the reason in section 7. Q8 stays release-blocking until you have verified it.

## 4. Q13: filling a manager's vacant substitute places

**What is built** (`engine.js`, `subsBenchFor`; the screens in `ui.html`), against your principles:

| Your principle | How it is met |
|---|---|
| A valid substitute the manager named stays selected | Kept, in his place in the order |
| Only unavailable selections are replaced | Only a named man who is injured, suspended, picked in the side, or no longer at the club |
| Replacements use the existing assistant bench logic | The stand-in is the assistant's own choice (`autoBench`) among the rest; a keeper for a keeper when one is fit |
| The replacement is clearly identifiable before the match | On Home, in the next-match card: "Substitutes: X stands in for Y (injured)". On the Squad screen: the stand-in marked on the bench, and the reason explained |
| The preferred bench is not permanently overwritten | The manager's names are never changed. When the man can play again his own choice comes back. Choosing someone else on the Squad screen never saves a stand-in as his choice |
| Fewer than two only if nobody eligible is left | Then the bench is short, and Home and the Squad screen say who is missing and that nobody fit is left |
| A planned change involving an unavailable man never becomes one about his replacement | Plans are matched to the man by player, so the plan lapses: "the substitute was not on the bench". The Squad screen says beforehand: "Will not happen: Y is injured, and the plan does not pass to anyone standing in for him". The manager's plans are left as he set them |
| The rules-off engine unchanged | The rules-off fingerprints are identical (`test-subs-off.js`). The bench only exists with the rules on |

**Q16, found on the way.** A substitute a manager has named stays named after he is sold, and the engine still put him on his old club's bench. The Squad screen hides him, so the manager could not see it. With the correction he is "no longer at the club": an unavailable selection, replaced. With the switch off (as today) the defect remains. The rules are on only in the preview, so no released game is affected.

**The switch.** `CFG.SUBS.FILL_BENCH` is **off**, so nothing is adopted. With it off:
* the engine and screens behave exactly as before;
* the rules-on and rules-off whole-season fingerprints are identical every week.

**Measured against the approved rules-on baseline.**
* **The baseline itself cannot move.** It is played by computer managers, who always use the assistant's bench. Shown both ways:
  * the three rules-on fingerprint games are identical every week with the switch on;
  * `tools/subs-balance.js` (every mechanism and decision, 13,210 matches) gives identical figures with the switch on and off (goals 2.642, home 49.0%, draw 22.4%, away 28.6%, injuries 0.569). Only the timing column differs.
* **Where it does change things: managers who name their bench.** `tools/q13-bench.js` plays games with four managers. Each names his two substitutes (the assistant's choice at that moment) at the start of every season, leaves them, and keeps his team at half-time. The same seeds are played with the switch off and on, for a main sample and an independent one, each of 40 games of two seasons (about 96,400 matches, 10,400 of them the managers'). Outputs: `tools/reference/q13-bench-*.txt`.

| Managers' clubs | Main: off | Main: on | Independent: off | Independent: on |
|---|---|---|---|---|
| Both substitutes at kick-off | 57.9% | **93.1%** | 56.5% | **92.2%** |
| One | 31.9% | 5.3% | 32.5% | 6.1% |
| None | 10.1% | **1.6%** | 11.0% | **1.7%** |
| Stand-ins named; of them came on | 0 | 4,492; 553 | 0 | 4,565; 636 |
| Substitutions a match (all for injuries) | 0.243 | 0.276 | 0.240 | 0.280 |
| Injuries left uncovered | 432 | **81** | 488 | **96** |
| Goals for; against a match | 1.272; 1.541 | 1.265; 1.540 | 1.256; 1.531 | 1.262; 1.520 |
| Points a match | 1.233 | 1.225 | 1.245 | 1.254 |
| **Whole league:** goals a match; home / draw / away; injuries | 2.665; 48.7 / 23.0 / 28.4%; 0.567 | 2.664; 48.7 / 23.0 / 28.3%; 0.567 | 2.656; 48.6 / 22.9 / 28.4%; 0.564 | 2.654; 48.5 / 23.0 / 28.4%; 0.562 |

**Reading it.**
* **A manager who names his bench and leaves it** is today without a full bench in about 42% of matches, and has nobody at all in about 1 in 10. With the correction, he has both in about 92 to 93%; the remaining 1.6% are matches with nobody fit left.
* **Injuries left without a substitute fall by about 80%.**
* **The effect on results is nil within the noise:** points move by -0.008 a match in one sample and +0.008 in the other. The standard error of each figure is about 0.013. Goals for and against likewise.
* **The whole league is unchanged** to the precision of the samples. Only four of 64 clubs are affected, by a few substitutions a season.

So the correction does what you intended (managers no longer start matches unintentionally short) without changing the balance. **To adopt it:** the switch is turned on (one line), its suite and the backlog updated, and the screens' stand-in wording goes live in the preview. Nothing else is needed. The existing fingerprints are unaffected, as shown.

**Tests:** `test-bench-fill.js`, 24 checks, all passing. They cover each principle above in the engine (including that the match takes exactly the bench the screens show), the stand-in on Home and the Squad screen, the planned-change wording, a stand-in never being saved, Q16 with the switch off and on, and the switch off behaving as before.

## 5. Your other decisions, recorded

* **Q1 and Q2:** kept for Q-b2, with your requirements in `STAGE-Q-BACKLOG.md`:
  * the goal-line check tells legitimate disallowed goals apart from ordinary missed, saved and blocked shots;
  * no ordinary miss may appear to enter the goal;
  * the ball keeps a believable trajectory after going over the bar;
  * corners come from a believable clearance, save, block or deflection, with the right player making the last contact.
* **Set pieces (section 3d.5):** kept as provisional reference figures, not reopened. They go into the Q-b2/Q-b3 report, not as quotas (`MATCHDAY-BACKLOG.md`).
* **Q14:** for Q-b5. The report shows the man's name and the position he played in that match, from the match's own information, with no unnecessary storage.
* **The intermittent UI test:** approved as it stands. The deliberate empty-bench check and every functional assertion are kept.

## 6. Do I need more Galaxy runs now?

**No, these are enough for the working baseline.** They show the game well inside both limits on your phone, and the pauses are the thing to work on. Three single runs cannot separate the builds, but nothing in Q-a was meant to change timing, and the test machine's five alternating runs found no difference.

What I would ask for later:
* **One alternating set at the start of Q-c** (Stage D reference and the then-current build, three runs each, standard game and substitution preview). That is the "before" for the optimisation work.
* **The same after Q-c**, as the "after".
* **If you happen to have an older or cheaper Android phone,** one set on it would tell us how far the six-times stand-in is from a real weaker device. It is not needed.

## 7. Tests and regression

**Full regression, from a fresh copy** (`npm ci`, built afresh): all 65 suites, Stage D's 63 plus `test-history.js` and the new `test-bench-fill.js`.
* **64 pass.**
* **`test-phase25.js` fails on the stopwatch only** (464 ms against 400), the open setup exception, unchanged in kind.
* `test-subs-ui.js` 46 of 46, `test-bench-fill.js` 24 of 24, `test-history.js` 8 of 8, `test-presentation-only.js` 14 of 14.
* `test-subs-on.js` and `test-subs-off.js` pass: every week as recorded.
* `test-camera.js` passes, with the three phone landscape checks reported OPEN as before.

**A defect of mine, caught on the way.** Making the Squad screen keep stand-ins out of the manager's own choice, I put a comment at the end of a line that carried more code, which commented the rest of it out. Tapping a player to name him as a substitute then did nothing, switch or no switch. The first full regression caught it (`test-subs-ui.js`, "the manager names his two substitutes", failing every time). My own Q13 check had missed it: it only asserted that the stand-in was not saved, which a tap doing nothing also satisfies. Now:
* the line is corrected;
* the Q13 check requires the tapped man to be saved with the other named man, and was shown to fail on the broken line;
* that `test-subs-ui.js` check reports what each tap left if it ever fails (description only);
* the Q8 check copy for your phone was remade from the corrected build;
* the full regression above was run afresh after the correction.

**Changed tests, with the reason:** `test-history.js`, section 6. It compared `engine.js` with Stage D's closing build by its hash, which showed that the Q8 cure needed no engine change and stored nothing. The engine now holds the Q13 switch, so the hash no longer fits. What the check was for is now tested directly: drawing every match of a season's last week that the viewer can draw, rules off and on, leaves the game exactly as it would be saved. Every other check is unchanged. Recorded in `TESTING-BACKLOG.md`, section 16.

## 8. Commit and build

* **This continuation: commit `5dc65cc`**, build **`1.8.0-qa2`**, on `milestone-4-matchday`, pushed. This line was added afterwards in a documentation-only commit.
* Preserved: Q-a's `16eb625` (`1.8.0-qa1`) and its report commit `0274f28`, Stage D's closing `7099096`, and every earlier checkpoint.
* Untouched, checked before the push: `main` `cde3c8f`, `release-1.8.0-rc1` `6baa8d0`, `milestone-2-training` `37e642f`, `milestone-3-ratings` `747543d`, `milestone-4` `6634e93`.
* Nothing merged, deployed or tagged.

## 9. For your decision

1. **Q13:** adopt the bench correction (turn the switch on), or not.
2. **Q8:** verify with the two check copies on your Galaxy.
3. **Stand-ins:** agree to keep the six-times stand-in as "a less powerful phone" and add the unslowed one as a conservative proxy for yours (section 2).
4. Then, if you are content, close Q-a and authorise Q-b1.

## 10. The Q-a closeout (after John's approval of 11 December 2026, 22:21)

**Decided by John:**
* Q13 adopted, with Q16.
* The three measuring environments as proposed, with the distinction that a slowed processor is not a lower-specification phone (`DEVICE-PROTOCOL.md`).
* Further Galaxy runs deferred to the start of Q-c and after it.
* Q8 to be marked resolved once he has run the two check copies on his Galaxy.
* Q-a to close after that; **then Q-b1 only is authorised.**

**Done:**
* **Q13 enabled:** `CFG.SUBS.FILL_BENCH` on, build **`1.8.0-qa3`**. Its listed engine change updated, two suites adjusted for it (`TESTING-BACKLOG.md`, section 17), the bench-selection safeguards and both balance samples kept.
* **Full regression with Q13 on, from a fresh copy** (`npm ci`, built afresh), all 65 suites:
  * **64 pass.**
  * `test-phase25.js` fails on the stopwatch only (413 ms against 400), the open setup exception.
  * Among those that pass: `test-bench-fill.js` 26 of 26, `test-subs-ui.js` 46 of 46, `test-subs-engine.js` 26 of 26, `test-subs-ai.js` 13 of 13, `test-history.js` 8 of 8, `test-presentation-only.js` 14 of 14.
  * `test-subs-on.js` and `test-subs-off.js` pass: every week as recorded.
  * `test-camera.js` passes, with the three phone landscape checks reported OPEN as before.
* **Q13 and Q16 marked resolved** in `STAGE-Q-BACKLOG.md`.
* The setup-time and phone performance exceptions stay open for Q-c. Every other backlog decision is unchanged.

**Waiting:** John's Q8 check on his Galaxy (`sm91-q8-check-D-7099096.html` should fail to draw the match; `sm91-q8-check-Qa2.html` should draw it with the four departed men). When he confirms:
* Q8 is marked resolved;
* Q-a is formally closed at **commit `c4c0a94`, build `1.8.0-qa3`** (the closeout, pushed; this line added afterwards in a report-only commit), unless his check finds a problem;
* Q-b1 begins.

**Preserved:** `16eb625` (`1.8.0-qa1`) with its report commit `0274f28`; `5dc65cc` (`1.8.0-qa2`) with its report commit `e158b94`.

## 11. Q-a closed (12 December 2026)

**Q8 verified on John's Galaxy** (12 December 2026, 09:21 and 09:22; his two screenshots are in the conversation; they are not kept in the repository, which holds pictures only in the art and reference folders that `test-presentation-only.js` allows. They were committed with the Q-a closure by mistake and taken out again at the next commit, recorded in `MATCHDAY-STAGE-Q-B1-MEASURES.md`):
* **Stage D copy** (`1.8.0-matchday4c1`): 42 weeks played in 2,557 ms; Arsenal 0-3 Manchester City found; the four departed men gone from the game's list. "Building the match view: FAILS (Cannot read properties of undefined (reading 'id'))": the defect.
* **Q-a copy** (`1.8.0-qa2`): 42 weeks in 2,503 ms; the same match and the same four men. "Building the match view: SUCCEEDS. 25 players drawn; the departed men are drawn as: Jason Wood No. 1, Nigel Heywood No. 7, Adrian McAllister No. 1, Micky Dwyer No. 9": the correction.

John: "Here are the 2 tests which work as you intended. Please continue with Q-b1." **Q8 is resolved**: no longer release-blocking.

**Q-a is formally closed at commit `c4c0a94`, build `1.8.0-qa3`.** (The Q8 check copy was built from `1.8.0-qa2`. The viewer's Q8 code, `src/matchday/capture.js`, is identical in `1.8.0-qa3`: the closeout changed only the bench switch, two suites, the version and documents.)

**Preserved:**
* `16eb625` (`1.8.0-qa1`) with `0274f28`;
* `5dc65cc` (`1.8.0-qa2`) with `e158b94`;
* `c4c0a94` (`1.8.0-qa3`) with `cd422b9`.

**Still open, for Q-c:** the setup-time exception (Q5) and the phone performance exception (Q6). Every other backlog decision is unchanged.

**Next:** Q-b1 only, as John authorised on 11 December 2026, 22:21.

## John's message of 11 December 2026, 17:00, in his words

> Thanks for completing Q-a and providing the detailed checkpoint report and device benchmark files.
>
> I'm happy with the technical investigation and the identification of the genuine defects.
>
> I've now completed an initial set of benchmarks on my Galaxy S23 Ultra, and the results are considerably more encouraging than those from the simulated phone environment.
>
> ### 1. Galaxy benchmark results
>
> All three benchmark runs completed successfully.
>
> **Stage D: 1.8.0-matchday4c1 — substitutions enabled**
>
> - Calibration: 76.1 ms.
> - Whole-match setup: 280 ms.
> - First-half setup: 237 ms.
> - Whole-match setup for the second half: 459 ms.
> - Weekly engine processing: 11 ms rules off, 122 ms rules on.
> - Bottom navigation: 33–34 ms.
> - Save to named slot: 57 ms.
> - Load saved game: 59 ms.
> - Play to next screen: 145 ms.
> - First half, tap to first picture: 417 ms.
> - First-half frame rate: 59.3 FPS.
> - First-half worst frame: 283.4 ms.
> - First-half slow frames: 4 of 3,561 (0.1%).
> - Second half, tap to first picture: 699 ms.
> - Second-half frame rate: 58.8 FPS.
> - Second-half worst frame: 533.7 ms.
> - Second-half slow frames: 4 of 3,527 (0.1%).
> - Reported memory: 77.6 MB.
>
> **Q-a: 1.8.0-qa1 — substitutions enabled**
>
> - Calibration: 80.1 ms.
> - Whole-match setup: 273 ms.
> - First-half setup: 228 ms.
> - Whole-match setup for the second half: 446 ms.
> - Weekly engine processing: 10 ms rules off, 121 ms rules on.
> - Bottom navigation: 33–34 ms.
> - Save to named slot: 71 ms.
> - Load saved game: 62 ms.
> - Play to next screen: 144 ms.
> - First half, tap to first picture: 443 ms.
> - First-half frame rate: 60.5 FPS.
> - First-half worst frame: 400.1 ms.
> - First-half slow frames: 3 of 3,631 (0.1%).
> - Second half, tap to first picture: 726 ms.
> - Second-half frame rate: 59.5 FPS.
> - Second-half worst frame: 424.9 ms.
> - Second-half slow frames: 4 of 3,569 (0.1%).
> - Reported memory: 82.4 MB.
>
> **Q-a: 1.8.0-qa1 — standard game**
>
> - Calibration: 94.9 ms.
> - Whole-match setup: 358 ms.
> - First-half setup: 229 ms.
> - Whole-match setup for the second half: 457 ms.
> - Weekly engine processing: 10 ms rules off, 126 ms rules on.
> - Bottom navigation: 33–34 ms.
> - Save to named slot: 63 ms.
> - Load saved game: 71 ms.
> - Play to next screen: 76 ms.
> - Tap to first picture: 571 ms.
> - Frame rate: 59.4 FPS.
> - Worst frame: 350.2 ms.
> - Slow frames: 3 of 3,563 (0.1%).
> - Reported memory: 82.4 MB.
>
> The typical frame time across all three tests was 16.7 ms, with the slowest 1% figure reported at 16.8 ms.
>
> Please record these results in the Q-a checkpoint report and performance backlog as our initial real-device baseline.
>
> I appreciate that these are individual runs rather than the full three-run alternating sample, so please don't draw definitive conclusions about differences between the builds yet.
>
> The viewport was 384x748 for Q-a with substitutions, and 384x692 for the other two tests. Please retain these details alongside the calibration figures.
>
> ### 2. Performance observations
>
> The difference between my actual Galaxy and the simulated phone environment is substantial.
>
> In particular, Q-a's tap-to-first-picture times were:
>
> - First half: 443 ms on my Galaxy, compared with approximately 2.58 seconds on the simulated phone.
> - Second half: 726 ms on my Galaxy, compared with approximately 4.69 seconds on the simulated phone.
>
> The actual device also maintains approximately 60 FPS, with only 0.1% of frames below 30 FPS.
>
> This is considerably more encouraging than the simulated phone measurements.
>
> Please investigate whether the six-times-slowed phone environment remains a representative comparison for this device, particularly for match setup and loading.
>
> However, I don't want to relax any existing performance thresholds or abandon our planned optimisation work.
>
> We still need to account for less powerful devices and the potential performance cost of the forthcoming visual improvements.
>
> The worst individual frames, ranging from approximately 350 to 534 ms when considering each run's maximum, also suggest that there are noticeable pauses worth investigating.
>
> During Q-c, I'd particularly like us to concentrate on:
>
> - Eliminating individual freezes and noticeable interruptions.
> - Avoiding unnecessary reconstruction of the first half.
> - Improving match setup and loading.
> - Memory consumption and artwork caching.
> - Maintaining smooth performance on less powerful devices.
>
> Please retain the existing 400 ms setup threshold and 1% slow-frame threshold.
>
> Our provisional optimisation target remains towards 300 ms, with 250 ms as a stretch target.
>
> ### 3. Q8: Historical match viewer
>
> I'm happy with the proposed correction, particularly that you've achieved it without increasing the saved-game size or changing the save format.
>
> Please retain all the new historical player and half-time reload checks.
>
> Could you also provide a simple way for me to reproduce and verify the original Q8 defect and its correction on my Galaxy, ideally through a developer review option or prepared test fixture?
>
> I'd prefer not to have to play through an entire season to reproduce the specific circumstances.
>
> Q8 remains release-blocking until the verification is complete.
>
> ### 4. Intermittent UI test: Approved
>
> Thank you for establishing the actual causes of the failures rather than simply increasing the test's waiting times.
>
> I'm satisfied with the three identified causes, the genuine empty-bench interface correction and the improved waiting mechanism.
>
> I'm also happy to accept the 50 successful runs across two sequences of 25.
>
> There is no need to repeat the exercise solely to achieve 50 consecutive runs in a single sequence.
>
> Please retain the new deliberate empty-bench check and all existing functional assertions.
>
> ### 5. Q13: Bench selection
>
> My preference is to automatically fill vacant substitute places when a manager's previously named substitutes become unavailable through injury, suspension or selection in the starting XI.
>
> I don't want managers unintentionally starting matches with fewer substitutes when eligible players are available.
>
> Please retain the following principles:
>
> - Any valid substitute explicitly selected by the manager remains selected.
> - Only unavailable selections are replaced.
> - Replacements are selected using the existing assistant bench-selection logic.
> - The replacement is clearly identifiable before the match.
> - The manager's preferred bench is not permanently overwritten.
> - If insufficient eligible players are available, the bench can legitimately contain fewer than two substitutes.
>
> Please also ensure that any existing planned substitution involving an unavailable player cannot silently become an instruction involving the replacement player.
>
> I'm conscious that this affects the rules-on engine.
>
> Please measure the proposed correction against our approved rules-on balance baseline and present the findings before permanently adopting it.
>
> Please retain the rules-off engine unchanged.
>
> I consider this a correction to our existing substitution functionality rather than an expansion of the feature scope.
>
> ### 6. Q1 and Q2: Visual defects
>
> I'm pleased that you've identified the precise causes of both issues and established that neither affects the underlying match record.
>
> Please retain both for Q-b2.
>
> Q1 remains an essential release requirement.
>
> For the new goal-line regression check, please distinguish legitimate disallowed goals from ordinary missed, saved or blocked shots.
>
> The ball must never appear to enter the goal during an ordinary missed shot.
>
> Please also ensure that the ball maintains a believable trajectory after going over the bar, rather than abruptly changing height.
>
> For Q2, please ensure corners arise from a believable clearance, save, block or deflection, with the appropriate player making the final contact.
>
> ### 7. Set-piece figures
>
> Please retain the figures in section 3d.5 as provisional reference figures for now.
>
> I don't want to reopen the underlying set-piece balance unnecessarily.
>
> We will review the frequency, variety and presentation of set pieces as part of Q-b2 and Q-b3, particularly when assessing connected football sequences and spectacular moments.
>
> Please include the existing figures in the relevant report so we can decide whether any changes are actually justified.
>
> They should not be treated as quotas that the viewer must artificially satisfy.
>
> ### 8. Q14: Match report information
>
> I'm happy to retain this for Q-b5.
>
> The match report should show the player's name and the position he played in that particular match, rather than his current position.
>
> Please use the existing match information wherever possible and avoid introducing unnecessary saved-game storage requirements.
>
> ### 9. Q-a checkpoint
>
> Please preserve commit `16eb625`, build `1.8.0-qa1`, and the report-only commit `0274f28`.
>
> Please refresh the project copies of the testing backlog and Stage Q plan to match the repository.
>
> I'm broadly satisfied with Q-a, and the initial Galaxy benchmark results are encouraging.
>
> I'd like to complete the historical viewer verification and settle Q13 before formally closing the checkpoint.
>
> Please also confirm whether you require further Galaxy benchmark runs at this stage or whether these initial measurements are sufficient to establish our working baseline.
>
> Q-b1 is not yet authorised.
>
> Everything remains on `milestone-4-matchday`, with production and all previous checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> There is no need to produce video recordings.

## John's message of 11 December 2026, 22:21, in his words

> Thanks for completing the remaining Q-a investigations and recording my Galaxy benchmark results.
>
> I'm happy with the findings and the proposed corrections.
>
> ### 1. Q13 and Q16: Approved
>
> Please adopt Q13 by enabling `CFG.SUBS.FILL_BENCH`.
>
> The measurements demonstrate a substantial improvement in substitute availability without any material change to the established gameplay balance.
>
> I'm satisfied that the implementation meets our agreed principles, including retaining valid manager selections, identifying stand-ins, preserving preferred substitutes and preventing planned changes from silently transferring to another player.
>
> The discovery that a previously sold player could still appear for his former club makes this correction particularly important.
>
> Please ensure Q16 is also marked as resolved once the correction is enabled and verified.
>
> Please retain all the new bench-selection safeguards and both independent balance samples.
>
> I'm also happy with the correction to the Squad screen and the strengthened test that verifies the manager's selection is actually saved.
>
> Please rerun the full regression with Q13 enabled before formally closing Q-a.
>
> ### 2. Performance testing: Approved
>
> I'm happy to retain the six-times-slowed environment as a constrained-performance stress test and add the unslowed environment as an approximate, conservative proxy for my Galaxy.
>
> However, please distinguish between a simulated slower processor and an actual lower-specification mobile device.
>
> The simulation is useful for measuring relative performance and identifying bottlenecks, but it does not necessarily reproduce the graphics hardware, memory or browser behaviour of a cheaper phone.
>
> We can investigate actual lower-specification devices during Q-c or Q-d where practical.
>
> Please retain:
>
> - My actual Galaxy as the primary real-device reference.
> - The unslowed simulation for quick development comparisons.
> - The six-times-slowed simulation for constrained-performance testing.
> - All existing performance thresholds.
> - Our planned optimisation scope and provisional targets.
>
> I'm happy to defer further Galaxy benchmark runs until the beginning of Q-c, with another comparable set following optimisation.
>
> ### 3. Q8 verification
>
> I will run the two Q8 check copies on my Galaxy and confirm the results separately.
>
> Subject to successful verification, I'm happy for Q8 to be marked as resolved.
>
> There is no need for further development in this area.
>
> ### 4. Q-a: Final closeout
>
> Please preserve `16eb625` and `5dc65cc`, together with their respective report-only commits.
>
> Following the successful Q8 verification, activation of Q13 and final regression, please formally close Q-a and record the exact closing commit and build reference.
>
> Please retain the outstanding setup-time and mobile performance exceptions for Q-c.
>
> All other previously agreed backlog decisions remain unchanged.
>
> ### 5. Q-b1: Football movement and natural player behaviour
>
> Once the above closeout requirements are satisfied, I authorise Q-b1 only.
>
> Please follow the approved Stage Q plan, concentrating on:
>
> - V01: Players moving whilst facing the wrong direction.
> - V02: Players sliding across the pitch rather than running naturally, particularly whilst carrying the ball.
> - V03: Players standing idle whilst waiting for teammates to move into position.
> - Natural movement and players returning to position following all types of stoppages.
> - V14: Apparent hesitation caused by unnatural football behaviour rather than technical performance.
> - The related existing movement and contact backlog items identified during Q-a.
>
> I'd particularly like us to look at the football as a whole rather than simply improving isolated animation measurements.
>
> Players should move, turn, carry the ball, shield possession and interact with teammates in a believable manner.
>
> Please distinguish intentional backward or sideways movement, such as a defender jockeying, from genuinely incorrect facing.
>
> Equally, I don't want players moving unnecessarily simply to eliminate stationary frames. A player standing still should do so for a believable football reason.
>
> Please measure the existing behaviour before making changes and provide before-and-after comparisons across independent samples.
>
> Retain the existing animation library wherever possible.
>
> No changes to the underlying match engine, gameplay balance or official match records are authorised as part of Q-b1.
>
> Please continue monitoring performance throughout the work, without undertaking dedicated optimisation.
>
> ### 6. Q-b1 checkpoint
>
> Please provide playable offline previews with substitution rules on and off, developer-only review options where useful, the movement and contact audit results, performance comparisons and the full regression.
>
> I'd like to visually review the improvements on my Galaxy.
>
> Please stop at the Q-b1 checkpoint before beginning Q-b2.
>
> The feature freeze and all existing production controls remain in force.
>
> Everything remains on `milestone-4-matchday`, with production and previous checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> There is no need to produce video recordings.
