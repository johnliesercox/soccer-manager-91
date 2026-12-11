# Milestone 4, Stage Q, checkpoint Q-a: technical reliability

For John's review, 11 December 2026. Branch `milestone-4-matchday`; build **`1.8.0-qa1`**; checkpoint commit **`16eb625`**. Q-a was authorised by John's message of 11 December 2026, 11:27 (recorded in his words at the end of `MATCHDAY-STAGE-Q-PLAN.md`). **Work stops here for his review before Q-b1.**

## 0. In short

* **Q8 is corrected** (the viewer could not draw a season's last match after men in it had left the game). The viewer now takes the men from the match itself. Nothing is added to the saved game. Verified by a new suite. It stays release-blocking until you have verified it.
* **The intermittent `test-subs-ui.js` was not a timing problem.** The suite plays a new random game each run, and three things real matches do broke its assumptions. One of them was **a genuine screen defect, now corrected**: at half-time with changes left but nobody on the bench, the screen offered every man to take off and then asked for a substitute who did not exist. Verification: **50 of 50 runs passed** after the correction.
* **Q1 is the picture, not the record.** The record is consistent with itself over three whole seasons. In the picture, most shots recorded as "over the bar" are drawn passing through the goal afterwards, a third of them crossing the line under the bar. The cause is one rule in how a missed shot's ball runs on. For Q-b2, as you directed; it stays an essential release requirement.
* **Q2 (a corner conceded from near halfway) is also the picture only**, and located.
* **Every backlog is triaged** (section 4). Three new items, one corrected (section 5).
* **The baseline** on the test machine (five alternating runs of Stage D's closing build and this one) is in section 6. **The device protocol** for your Galaxy, with bench copies that cannot touch your games, is in section 7 and `DEVICE-PROTOCOL.md`; your phone figures are the one part of the baseline that needs you.
* **Full regression:** 63 of 64 suites pass. The one failure is the open stopwatch exception (478 ms against 400), unchanged in kind.
* **The engine is unchanged** (byte for byte Stage D's), and so are balance, results, statistics, finances and saves.

## 1. Q8: the historical match viewer

**What was wrong.** With the substitution rules on, the viewer looked up each man of a match in the game's current list of players. A season's last week is played and then the season turns, and men released or retired at the turn leave that list. Their last match could then not be drawn. Exact example kept as `tools/q8-repro.js`: seed 1994, Arsenal v Manchester City, week 42 of season 1, four men gone (Jason Wood, Nigel Heywood, Adrian McAllister, Micky Dwyer).

**The correction** (`src/matchday/capture.js`). The viewer takes the men from the match record itself: both elevens, everyone who appeared with the rules on, the scorers, the booked and sent off, and the injured. Only a man in none of those is looked up in the game's list. A man in no list at all (which no game produces, but an old or damaged record might) is drawn by his shirt number, "No. 6", so the viewer never fails. The first half at half-time is drawn as before (at half-time everyone is still in the game).

**What a historical match shows.** Everything the viewer draws of a man comes from the match: his name, the place he played, his shirt number (from the order of the side at that match), and his minutes. His current skill, age, position and club are not drawn. So a match shows the men as they were at the time, whatever has happened to them since. Proven with 276 changes made to the men after the matches: released, retired, transferred, retrained, skill and age changed. Every match was drawn exactly as before.

**Which matches can be viewed.** Only the week in hand. The game does not keep older matches in the saved game (the week's results are left out of every save), so there are no older matches to draw. A player cannot be renamed between a match and its viewing, because the matchday screens hold the manager until the week's matches are done.

**Storage.** **No data is added.** The saved game is the same size, byte for byte, as Stage D's (before kick-off 679 KB, 104 KB packed; at half-time 1,093 KB, 156 KB packed). Long careers, browser storage limits and the save safeguards are therefore unaffected. Since nothing is stored, the fingerprint comparisons need no allowance for new data.

**Older saves.** Nothing in the save format changes, so every existing save loads and plays as before. A game saved at half-time and reloaded draws all the week's matches. Its first half is the same as the one captured before saving.

**The new suite `test-history.js`, 8 checks, all passing.**
* The exact repro.
* The last match of a season drawn after the season turned: rules on and off, two seeds, 4 of 4 matches with departed men.
* The 276 changes after the match: 12 of 12 drawn exactly as before, rules on and off.
* A man in no list drawn as his shirt number.
* A rules-on game saved at half-time, restored in a fresh engine, all 32 of the week's matches drawn, the first half unchanged.
* `engine.js` byte for byte Stage D's.

## 2. The intermittent `test-subs-ui.js`

**Not timing.** Polled every millisecond, each screen was complete and ready for the next tap within a millisecond. The failures came from the suite playing a new random game every run.

1. **"and the result says so."** The check expected the half-time change to be listed first. After a first-half injury change, the result correctly lists the injury first ("changes: 9' Kenny Palmer for Keith Yates (injury), half-time ..."). The check now finds the half-time change by the men's names.
2. **No changes left.** If the first half used both changes on injuries, half-time rightly offers no one to take off. The suite now plays on to a half-time where a change can be made, and checks that each one on the way says "No changes left." and offers no one.
3. **Nobody on the bench: a genuine defect, corrected.** A side can reach half-time with changes left but an empty bench. The screen offered all eleven men to take off, accepted the tap, then said "Now tap the substitute to bring on for Brian Lloyd" with no one to tap. It was caught with its state: both changes left, bench empty. **Corrected in `ui.html`:** with nobody on the bench, no one is offered to take off, and the screen says "Nobody left on the bench, so no change can be made." The shape and plan can still be changed. A new check makes such a half-time on purpose: it fails on the old screen and passes on the corrected one. Why the bench can be empty is a rules question for you (section 5, Q13).

**The waiting.** `harness.js` now has `waitFor`, which waits for the screen state a check needs and fails clearly if it never comes, naming what it waited for and what was on the screen. A new section checks the waiting itself:
* it fails for a screen that never comes;
* it fails for a screen showing the wrong thing;
* it returns at once when the state is there.

**Checks: 42 before, 46 now.** Every original functional assertion is kept. The two that changed are explained above.

**Verification: 50 of 50 runs passed** (46 checks each), on the final suite and build. They ran as two copies of the repository side by side, each with its own built preview, 25 consecutive runs in each, 76 to 90 seconds a run. Because the games are random, these runs also exercised the cases that used to fail:
* a half-time with the changes used up, once;
* a half-time with nobody on the bench, four times (in three runs).

Each was shown and handled correctly. The deliberate empty-bench check passed in all 50.

How it was found matters for confidence. 25 consecutive runs of the suite with only causes 1 and 2 cured passed; the 26th failed with an empty bench. An instrumented copy of the old suite then failed the same way (run 10 of 11). That is why I did not report the cause as established after the first two.

## 3. Q1 / V09: picture or record

**The record is right.** `tools/q1-audit.js`, part A: three whole seasons, rules off twice and on once, 3,804 matches, checked week by week.
* Every score matches its scorers.
* All 16,512 weekly changes in the league table are explained by that week's matches.
* All 264,342 weekly changes in a man's goals are explained by the scorers.

**The picture is wrong.** Part B followed every shot in 80 drawn matches frame by frame, rules off and on, and classified it at the goal line.

| What the record says | How it is drawn | Count |
|---|---|---|
| Goal | crosses between the posts, under the bar | 194 of 194 |
| Goal disallowed, ball in the net (D-a) | crosses between the posts, under the bar, as intended | 11 of 11 |
| Saved | never reaches the line | 212 of 212 |
| Blocked | never reaches the line | 202 of 202 |
| Off the post or bar | back into play 87, out wide of a post 8 | 95 |
| Wide | crosses wide of a post | 180 of 180 (one then rolls into the goal's space behind the line) |
| **Over the bar** | crosses over the bar 72, wide of a post 11, **between the posts under the bar 33** | 116 |
| **Over the bar, then** | **drawn passing through the goal behind the line** | **106 of 116**, 6 coming to rest in the net |

**The cause.** After a miss, the ball runs on: `src/matchday/interactions.js`, the dead-ball `out` key.
* It drops the ball from its height to the ground in a single frame. For a shot over the bar, that is from about 2.8 m.
* It then rolls the ball at least a metre beyond the goal line along its line of flight.
* For a shot over the bar, that line is through the goal, so the ball lands and rolls inside the net.
* Where the flight ends just short of the line, the drop happens first, and the ball visibly rolls in under the bar.

This fits what you saw: a shot that looks as if it went in, with "Over the bar!" in the commentary and no goal.

**Distinctions you asked for.**
* **Legitimate disallowed goals:** all are drawn in the net, as intended.
* **Side netting:** no shot is drawn into it.
* **Saves:** never cross the line.
* **Ball passing behind the goal:** every wide shot.
* **Fully over the line between the posts and under the bar without a goal:** only the over-the-bar run-on (33 at the line itself, 106 passing through the goal's space) and one wide shot.

**Proposed for Q-b2.** A shot over the bar keeps its arc, carries over the net and lands beyond it. No missed ball ever rests in or passes through the goal's space. A new permanent check, built from the audit, asserts both:
* no shot that is not a goal ever enters the goal (behind the line, between the posts, under the bar, within the net's depth);
* every goal crosses between the posts under the bar.

Nothing in the record changes.

## 4. The triage of every backlog

**Stage Q backlog (technical).**

| Item | Finding at Q-a | Where |
|---|---|---|
| Q1 / V09 | The picture only; cause found (section 3) | Q-b2, release-essential |
| Q2 / V11 | The picture only (corners are not in the record): in 120 matches, 7 of 151 corners (4.6%) were conceded from over 40 m out. Every one followed a "deflection" with no player that carries the ball from where a clearance landed back over the goal line by the flag | Q-b2 |
| Q3, Q7 | Resolved earlier | none |
| Q4 | Penalty slow frames on the probe | Q-c (baseline kept measuring through Q-b) |
| Q5 | The 400 ms setup exception, open; measured in section 6 | Q-c |
| Q6 | Week time and phone pacing, including the hold of about a second at the start of a viewing (seen again on the bench, section 7) | Q-c |
| Q8 | Corrected (section 1) | your verification |
| Q9 / V12, Q10 / V13, Q11 / V18, Q12 / V19 | Unchanged | Q-b4 |
| Q13, Q14, Q15 | New (section 5) | see there |

**Your visual and interface backlog.**

| Item | Where |
|---|---|
| V01 to V03 | Q-b1 |
| V04 to V07 | Q-b2 |
| V08 | Q-b3 |
| V09, V11 | as Q1, Q2 |
| V10 | Q-b2 (message and commentary), Q-b4 (the cut to the linesman) |
| V12, V13, V18, V19 | Q-b4 |
| V14 | Q-b1 (players standing still), Q-c (performance) |
| V15 to V17 | Q-b5 |

**Match-picture backlog (`MATCHDAY-BACKLOG.md`).**

| Item | Finding | Where |
|---|---|---|
| 1A, 1B; the corner taker far from the ball | Cured at Stage A2 | none |
| 1C, a woodwork strike with no rebound (1 in 10,045) | Open, rare | Q-b2, with the connected passages |
| The ball not quite at a kicker's feet before a kick | Open, rare | Q-b1 |
| Section 2: Direct pass length, Shoot on sight share | Your decisions of 21 and 26 November | stay |
| Section 2: phone portrait camera with Work it in (94.0% against 95%) | Open | Q-b4 assessment |
| Section 2: acceleration bursts | Changed since, at C1 | re-measured in Q-b1 |
| Section 3: what the pictures do not do (high line, pressing shape, mentality) | Limits you approved | stay |
| 3b: stopping from a walk (the feet jump 0.17 m) | Accepted for now | Q-b1, with V02 |
| 3d.3 and 3d.4: no rebounds from penalties; few penalty cards | By design | stay unless you want them |
| 3d.5: the set-piece figures marked provisional | To confirm whether you still regard them as provisional | your decision, Q-d at the latest |
| 3e.1: a first-time shot struck before the pass arrives | Rare; cause not cured | Q-b1 |
| 3e.2: clearances drawn with the wind-up picture (a tenth of a second) | Cosmetic | Q-b1 |
| 3e.4: a running block | Q-b1 | |
| 3g.2: a penalty taker carrying the ball at a run | Rare | Q-b1 |
| Everything else in that file | Done or cured as recorded | none |

**Artwork backlog (`ARTWORK-BACKLOG.md`).**

| Item | Finding | Where |
|---|---|---|
| A, B, D (heads facing the wrong way, hairstyle shapes, the keepers' one hairstyle) | Belong to the painted library (style E). The game draws the Blender library (style D), where the audit finds none of them. Your decision of 3 December: no further corrections to the painted library where the Blender library resolves the issue | none |
| C, E, stripes and hoops, the head guard | Cured | none |
| Hoops running along a body laid out | Check whether it shows in the Blender library | Q-b4 |
| Blender library: boots not showing from behind at the smallest size (102 pictures); two striped shirts at the smallest size | Open | Q-b4 artwork review |

**Testing backlog (`TESTING-BACKLOG.md`).**

| Item | Where |
|---|---|
| 1 and 2: the viewport and soak audits play a different match each run | To be given fixed seeds before Q-d |
| 3: the stopwatch | The 400 ms exception, Q-c |
| 4: two colour-counting rules of thumb | Reviewed in Q-d |
| 5: the pinned headless canvas | Stays pinned; after release |
| 9 to 14: the intermittent check | Explained and cured (section 2) |

**Balance backlog.** Both items deferred to the post-release balance backlog by your decision, with their measurements and decisions kept (`BALANCE-BACKLOG.md`).

## 5. Additional defects found

* **Q15, corrected:** the half-time screen with nobody on the bench (section 2).
* **Q13, for your decision:** a manager's named substitutes are not replaced when unavailable. With the substitution rules on, a manager who has named his two substitutes keeps exactly those names. One who is injured, banned or picked in the side is dropped from the bench and not replaced (`engine.js`, `subsSide`). A match can then start with one substitute or none, although fit players are spare. The assistant's automatic bench always fills. In the engine about 1% of sides reach half-time with nobody on the bench.
  * Leave it: the manager's choice stands.
  * Fill a missing place from the squad as the assistant would. This changes rules-on matches, so it would first be measured against your approved rules-on baseline.
  * Nothing is changed meanwhile.
* **Q14, for Q-b5:** the match report screen names a man who has since left the game as "a player since gone". It also shows a current man's present position rather than the line he played.
  * Each report row already holds the line he played, so the position needs no new data.
  * The week in hand has the names in its records.
  * Only a report reopened from a saved game after the season's turn would need names stored.

## 6. The repeatable baseline (test machine)

How it was measured: `node tools/qa-baseline.js <Stage D site> <Q-a site> --runs 5 --labels D,Qa`.
* Five rounds, the two builds in alternating order (D first in odd rounds, Q-a first in even ones).
* Every measure in its own process, on fixed seeds and matches.
* Nothing else running on the machine.
* Phone figures in a stand-in for your Galaxy S23 Ultra (its screen size, the processor slowed six times, the setting that matched your phone's own figures on 17 November).
* The full output, every run included, is kept as `tools/reference/qa-baseline-1.8.0-qa1.txt` and `.json`.

**The machine is not steady.** The calibration (a fixed piece of work, best of three, before every run) ranged from 77 to 137 ms over the hour. So the test machine's speed varied by up to 1.8 times, and the spreads below are wide for that reason. That is why the runs alternate and why the baseline is reported as medians with their ranges. It is also why your phone figures matter.

**Stage D against Q-a.** No measure differs by more than the spread between runs, as expected: Q-a changes nothing that is timed. The saved game is the same size byte for byte.

| Measure (median of 5; lowest to highest) | Stage D `7099096` | Q-a `1.8.0-qa1` |
|---|---|---|
| Calibration | 100.5 ms (77 to 137) | 86.8 ms (82 to 115) |
| **Setup, whole match, rules off** (the 400 ms limit; targets 300, stretch 250) | 548 ms (425 to 608) | 505 ms (426 to 556) |
| Setup, rules on: the first half at half-time | 298 ms (246 to 372) | 295 ms (260 to 347) |
| Setup, rules on: the whole match for the second half | 558 ms (516 to 732) | 583 ms (527 to 746) |
| A week in the engine, rules off | 15 ms (13 to 23) | 18 ms (14 to 23) |
| A week in the engine, rules on, both steps | 175 ms (152 to 198) | 162 ms (125 to 204) |
| Saving: before kick-off; at half-time (text and packing) | 18 ms; 27 ms | 19 ms; 29 ms |
| Loading: before kick-off; at half-time | 6.5 ms; 11.6 ms | 8.0 ms; 10.6 ms |
| Saved game: before kick-off; at half-time (packed) | 679 KB (104); 1,093 KB (156) | the same |
| **Phone, standard game, a minute of play:** frames a second; slowest 1% | 57.0; 33.4 ms | 56.2; 33.4 ms |
| Phone, standard game: frames slower than 30 a second (the 1% limit) | 0.58% (0.35 to 0.88) | 0.56% (0.41 to 0.90) |
| Phone, standard game: worst frame | 200 ms (150 to 283) | 200 ms (133 to 200) |
| **Phone, preview: tap to first picture,** first half; second half | 2.57 s; 4.30 s | 2.58 s; 4.69 s |
| Phone, preview: frames a second, first half; second half | 55.5; 50.1 | 53.8; 50.7 |
| Phone, preview: frames slower than 30 a second, first half; second half | 0.6%; 0.5% | 0.5%; 0.4% |
| **Phone, preview: worst frame,** first half; second half | 3.15 s; 5.48 s | 3.45 s; 4.97 s |
| Phone memory: at the first tap; after the second half | 76 MB; 98 MB | 78 MB; 95 MB |
| Phone, bottom bar (Squad, Market, Table, Club, Home) | 42 to 109 ms | 36 to 78 ms |
| Phone, the season's statistics; the Saves screen | 50 ms; 60 ms | 56 ms; 69 ms |
| **Phone, saving to a named slot; loading it back** | 329 ms; 303 ms | 296 ms; 313 ms |
| **Phone, Play to the matchday screen** (the week, its close, the autosave, the screen) | 328 ms | 298 ms |

**What stands out, for Q-c (not optimised now, as you instructed).**
* **The whole-match setup** is over its 400 ms limit on this machine: 505 to 548 ms median, and 425 ms even on its best runs. The limit is not relaxed and the test is not altered.
* **The holds at the start of each half's viewing** are the largest single cost a player feels. On the phone stand-in, the worst frame of the first half is about 3 seconds and of the second half about 5. Both come at the very start of the viewing: the memory clean-up after building the match and the first player pictures (found at S-d, Q6). Over the minute this stays under the 1% slow-frame limit, but it is what V14's "appears to freeze" may partly be.
* **Tap to first picture** on the phone stand-in: about 2.6 s for the first half and 4.3 to 4.7 s for the second.
* **Everything on the management side answers within about a third of a second** on the phone stand-in, saving and loading included.

## 7. The real-device protocol

Full text in `DEVICE-PROTOCOL.md`. In short:
* For each build I make a **bench copy**: the game exactly as built, with a measuring script added (`tools/device-bench.js`). You open it from the Files app in Chrome, as with earlier previews.
* **It cannot touch your games.** Everything it writes goes under its own keys, so it never reads, changes or removes a game or a saved slot. Proven in a stand-in browser: a saved game and a slot put there first were untouched.
* **It sends nothing.** No request beyond the file was made.
* One tap runs a fixed-seed sequence, unattended (about three to five minutes):
  * calibration;
  * viewer setup for the whole match and both halves;
  * a week in the engine;
  * the bottom bar, statistics, Saves, saving and loading a slot, and Play;
  * tap to first picture and sixty seconds of the game's own measuring screen (in the substitution preview, for each half).
* It shows the results as one block with a Copy button for pasting back.
* Builds alternate: reference, new, three times each.

Tried in the stand-in at desktop speed, both versions completed. The standard game showed a worst frame of 1.0 to 1.3 seconds at the start of a viewing: the hold found at S-d (Q6).

**Your Galaxy S23 Ultra: the initial real-device baseline (John, 11 December 2026, 16:18 to 16:25).** Three single runs, recorded as you sent them. As you asked, no conclusions are drawn about differences between the builds from single runs. Chrome 158 on Android, 8 cores, pixel ratio 3.75.

| Measure | Stage D `1.8.0-matchday4c1`, substitution preview | Q-a `1.8.0-qa1`, substitution preview | Q-a `1.8.0-qa1`, standard game |
|---|---|---|---|
| Run at; viewport | 16:21; 384x692 | 16:18; 384x748 | 16:24; 384x692 |
| Calibration (best of three) | 76.1 ms | 80.1 ms | 94.9 ms |
| Setup, whole match, rules off | 280 ms | 273 ms | 358 ms |
| Setup, rules on: first half; whole match for the second half | 237 ms; 459 ms | 228 ms; 446 ms | 229 ms; 457 ms |
| A week in the engine: rules off; rules on, both steps | 11 ms; 122 ms | 10 ms; 121 ms | 10 ms; 126 ms |
| Bottom bar; season's statistics; Saves screen | 33 to 34 ms; 33 ms; 45 ms | 33 to 34 ms; 33 ms; 46 ms | 33 to 34 ms; 34 ms; 44 ms |
| Save to a named slot; load it back | 57 ms; 59 ms | 71 ms; 62 ms | 63 ms; 71 ms |
| Play to the next screen | 145 ms (to half-time) | 144 ms (to half-time) | 76 ms (to matchday) |
| First half (or the match): tap to first picture | 417 ms | 443 ms | 571 ms |
| First half (or the match): frames a second; typical, slowest 5%, slowest 1% | 59.3; 16.7, 16.7, 16.8 ms | 60.5; 16.7, 16.7, 16.8 ms | 59.4; 16.7, 16.7, 16.8 ms |
| First half (or the match): worst frame; slower than 30 a second | 283.4 ms; 4 of 3,561 (0.1%) | 400.1 ms; 3 of 3,631 (0.1%) | 350.2 ms; 3 of 3,563 (0.1%) |
| Second half: tap to first picture | 699 ms | 726 ms | |
| Second half: frames a second; typical, slowest 5%, slowest 1% | 58.8; 16.7, 16.7, 16.8 ms | 59.5; 16.7, 16.8, 16.8 ms | |
| Second half: worst frame; slower than 30 a second | 533.7 ms; 4 of 3,527 (0.1%) | 424.9 ms; 4 of 3,569 (0.1%) | |
| Memory reported | 77.6 MB | 82.4 MB | 82.4 MB |

What it shows (for the working baseline, not a comparison of builds):
* **On your phone the game is well inside both limits:** about 60 frames a second, 0.1% of frames slower than 30 a second against the 1% limit, and setup well under 400 ms (273 to 358 ms for the whole match).
* **Tap to first picture is under a second:** 0.4 to 0.6 s for the first half or the match, 0.7 s for the second half.
* **The pauses remain:** each viewing has a worst single frame of 283 to 534 ms. For Q-c, with your other priorities (no individual freezes; not rebuilding the first half; setup and loading; memory and artwork caching; smooth running on less powerful phones).
* The thresholds stay as they are: 400 ms setup, 1% slow frames; targets 300 ms, stretch 250 ms.

Why the stand-in reads so much slower than your phone: `MATCHDAY-STAGE-Q-A2.md`, section 2.

## 8. Full regression

All 64 suites in one run from a fresh copy of the repository: Stage D's 63 plus the new `test-history.js`. The copy was installed with `npm ci` and built afresh (game, then preview, then game).

* **63 pass.**
* **`test-phase25.js` fails on the stopwatch only:** 478 ms against its 400 ms limit (564 at the Stage D closeout). This is the open setup exception, Q5. The limit is not relaxed and the test is not altered.
* `test-subs-ui.js`: 46 of 46 in this run too (on top of the 50 in section 2).
* `test-history.js`: 8 of 8.
* `test-camera.js` passes, with the three phone landscape checks reported OPEN exactly as before: the ball in view 99.1%, 1.83 frames in a thousand with no player in view, the man on the ball 98.2%.
* No suite other than `test-subs-ui.js` was changed. The phone 1% slow-frame exception is measured in section 6 (0.56% for the standard game on the stand-in in the baseline) and stays open as you directed, not described as resolved.

## 9. Commit and build

* **The checkpoint: commit `16eb625`** (`16eb62598ee5`), build **`1.8.0-qa1`**, on `milestone-4-matchday`, pushed. This report's own hash line was added afterwards in a documentation-only commit.
* Stage D's closing commit `7099096` (`1.8.0-matchday4c1`) is preserved, with every earlier checkpoint.
* Untouched, checked before the push: `main` `cde3c8f`, `release-1.8.0-rc1` `6baa8d0`, `milestone-2-training` `37e642f`, `milestone-3-ratings` `747543d`, `milestone-4` `6634e93`.
* Nothing merged, deployed or tagged.

## 10. What changed, and what did not

* **Changed:**
  * `src/matchday/capture.js` (Q8).
  * `ui.html`: the half-time empty-bench correction, and the version `1.8.0-qa1`.
  * `sw.js`: the version.
  * The rebuilt pages.
  * `harness.js`: `waitFor`.
  * `test-subs-ui.js`: section 2 as described, and the new section 7.
* **New:**
  * `test-history.js`.
  * Tools: `tools/q1-audit.js`, `tools/qa-baseline.js`, `tools/qa-baseline-node.js`, `tools/menu-probe.js`, `tools/device-bench.js`.
  * `DEVICE-PROTOCOL.md` and this report.
* **Not changed:**
  * `engine.js` (byte for byte Stage D's: sha256 `b9a97fe9...89b3`).
  * Balance, results, statistics, finances, the save format and every save and migration safeguard.
  * The first-half records; eligibility and contact safeguards; movement thresholds; replay integrity; camera safeguards; watched, skipped and unwatched equivalence.
  * No threshold moved.
  * No dedicated optimisation.
  * The substitution rules stay off in the standard game and on only in the preview.
* **The rules-off and rules-on engines:** Q8 needed no change to either engine, so no legacy behaviour moved to satisfy a new-engine safeguard. The half-time save-and-reload check in `test-history.js` is rules-on only, as half-time exists only there. The rules-off reload behaviour is untouched and keeps its existing checks.
* **Preserved:** Stage D's closing commit `7099096` and every earlier checkpoint and branch.

## 11. For your decision or action

1. Verify Q8 (section 1). It stays release-blocking until you have.
2. Q13: leave a manager's named bench as it is, or fill missing places from the squad (section 5).
3. Run the device bench on your Galaxy and paste the results (section 7).
4. Confirm whether the set-piece figures in `MATCHDAY-BACKLOG.md` 3d.5 are still provisional.
5. Approval to begin Q-b1.
