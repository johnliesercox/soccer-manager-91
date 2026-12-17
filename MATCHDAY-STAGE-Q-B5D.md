# Stage Q, Q-b5d: the text match is built, for your visual review (17 December 2026)

**Status: completed checkpoint, waiting for your review and approval. Build `1.8.0-matchday-qb5d`, tested code at commit `16bd3c2`.**

* **Built as you approved:** all five decisions are Option A, on the proposal you saw this afternoon. Section 2 has what changed and section 3 takes your requirements one by one.
* **Screens only.** The engine file is not touched, nothing new is saved, and no saved game needs converting.
* **The same match whichever way it is followed.** Fourteen weeks were followed four ways, and the saved game was the same text after every week. The four ways were: watched and skipped, told as text, told and skipped, and instant. The weeks included a League Cup tie decided on penalties. The previous build and this one also still give the same three games week by week.
* **Timing**, measured on 1,308 matches with the game's own code:
  * ordinary match: 48.3 seconds median, never more than 58;
  * after extra time: 67 seconds;
  * with a shoot-out: 78 seconds;
  * at 2x: an ordinary match in about 24 seconds.
* **Regression:** 82 suites, 79 passed. The three that did not are the three known exceptions and nothing else, with their limits unchanged. Every prerequisite was prepared automatically. The first run found one thing first; see section 6, item 7.
* **Seven things I should tell you plainly** are in section 6. None changes a rule or a result.

The pictures are in `Q-b5d completed - before and after.html`. They show the screens where you choose, before and after, and the text match itself on a phone.

---

## 1. Your instruction

Your message of 17 December 2026, 18:51, is kept word for word in `MATCHDAY-STAGE-Q-B5D-DECISIONS.md`.

> I approve the proposed layouts and all five Option A decisions.

> Once completed, please provide: Updated customer build. Development build. Rules-on preview. Before-and-after screenshots. Playback timing measurements. Equivalence testing results. Full regression results. Checkpoint report.

> Please do not commence implementation of Q-b5e until Q-b5d has been reviewed and formally approved.

Q-b5e has not been started.

## 2. What is in the build

**Where you choose it.**

| Where | What you see |
|---|---|
| Pre-match screen, one manager | Watch the match, **Text match**, Instant result |
| Pre-match screen, rules-on preview | Two rows of two: Watch the first half and **Text the first half**; Straight to the team talk and Keep the team |
| Matchday screen (a second match in the week, and every hot-seat match) | Watch the match, **Text match**, Instant result |
| The first half screen (rules on, when the first-half choice is made off the Pre-match screen: a second match in the week, or hot-seat) | Watch the first half, **Text the first half**, Straight to the team talk, Keep the team |
| After the half-time team talk (rules on) | Watch the second half, **Text match: the second half**, Watch the whole match, Instant result |

**The text match.**

* **The board** stays at the top while the commentary below it is scrolled. It shows "Text match" and the competition, the two clubs (yours in amber), the score, the minute and the half, and a thin bar for the match with a mark at each goal as it is told. In a shoot-out it shows the tally, kick by kick. While the clock stands on a big moment it says "Paused for the moment".
* **The commentary** runs newest first:
  * goals stand out, with the score after them;
  * a booking has a yellow card and a sending-off a red one;
  * a disallowed goal says NO GOAL;
  * the whistles are centred lines;
  * routine offsides and smaller chances are dimmed.
* **At the foot:** Pause (it then reads Resume), 2x (it then reads 1x), and Skip to result (Skip to half-time for a first half on its own). At the end there is one button, Full time or Half-time team talk. It goes where it goes after a watched match.
* **Silent,** as you asked.

**The durations (your D5).**

| Screen | Wording now |
|---|---|
| Watch the match | "About two minutes, a little less with goal replays off. Skip to the result at any time." |
| Watch the first half | "About a minute. Skip to half-time at any time." |
| Text match | "About 50 seconds. Skip to the result at any time." |
| Text the first half | "About 20 seconds. Skip to half-time at any time." |
| Text match: the second half | "About 25 seconds, from the restart, with the changes made at half-time." |

The line under Your team on the Pre-match screen reads: "Watching takes about two minutes, a little less with goal replays off; the text match about 50 seconds. Skip to the result at any time." The graphical pace, artwork, highlights and replays are not changed.

**The code.** One new module, `src/matchday/textmatch.js`: the lines, the timing and the playback, with the rules of the proposal you approved. The rest of the change is the screen and its buttons in `matchday-ui.js`, and the choices and wording in `ui.html`. The engine file is the file of `c759ef6`, byte for byte.

## 3. Your requirements, one by one

| What you asked | Where it stands | How it is held |
|---|---|---|
| "No additional chances are independently generated by the text viewer." | Done | Every line is an event of the match's presentation, the one the watched match is drawn from; the suite checks every line of a season against it |
| "Player shot and shots-on-target counts remain consistent with the authoritative match record." | Done | A season of one club's matches: no player told more shots, or more on target, than the record |
| "Chances appear at the same match minute and have the same outcome as their equivalent in the graphical match timeline." | Done | Every chance of the season: the same event, second and outcome |
| Goals, cards, injuries, substitutions consistent | Done | Every goal with its scorer and the score after it, every card, injury and substitution of the record |
| "The text viewer does not consume any additional game random numbers." | Done | While a match was told, the page's random numbers were counted: none drawn, in fourteen weeks |
| Newest first; earlier commentary reviewable with the board and controls in reach | Done | On a phone: with the oldest line scrolled into view, the score, the clock and the controls are still on the screen |
| Pause and Resume, 2x, Skip; "changing the playback speed or pausing and resuming cannot omit, duplicate or reorder commentary events" | Done | Pressed 101 times at random through a whole cup tie with extra time and penalties: all 42 lines told once and in order; Skip at four moments, likewise |
| "The text playback speed must remain independent of the approved graphical matchday pace." | Done | The text match runs on its own clock and touches nothing of the watched match |
| Silent for now | Done | No sound |
| Extra time and shoot-outs told in full; the outcome not revealed before the decisive kick unless skipped | Done | Checked at 159 moments through a shoot-out: the score was that of the goals told, there was no line ahead of the clock, and no winner appeared before its line |
| The durations (D5), with the note about goal replays | Done | Section 2; the suites check the words |
| Navigation everywhere you listed, two rows of two in the rules-on preview | Done | `test-qb5d.js` parts 1, 6 and 7; on a phone 360 by 700 the whole comparison and every button are still on the screen on arrival |
| "skipping the first half takes the manager to the appropriate half-time decision point rather than bypassing an outstanding managerial decision" | Done | Skip to half-time lands on the team talk with his decision still waiting |
| "Any changes made at half-time must be reflected correctly in the second-half text commentary." | Done | A change made at half-time is told in the second half by name |
| Hot-seat privacy and the commitment safeguards | Done | Unchanged; checked again with the text match chosen by each manager in turn |
| Identical results all four ways: scores, statistics, injuries and cards, substitutions, money, saved games, determinism | Done | Fourteen weeks, four ways, the whole saved game the same text after every week (section 5) |
| "the scoreboard and commentary do not reveal future goals or other incidents" | Done | As above, at 159 moments; the board counts only the goals told |
| "The text viewer should remain lightweight and should not require unnecessary graphical scene preparation." | Done | No scene was prepared for any text match in fourteen weeks (the watched match prepared 13) |
| No new analytics event; a candidate for Milestone 5 | Done | No event is sent; recorded in Q37 |
| The engine file and save format unchanged | Done | `test-presentation-only.js` holds the engine file to what it was |

## 4. Playback timing

Measured by `tools/qb5d-timing.js` on the game's own module, on 1,308 matches. These are four games of two seasons: every match that went to extra time, and one in nine of the rest. The record is `tools/reference/qb5d-timing.txt`.

| | Matches | Median | 90% | Longest |
|---|---|---|---|---|
| Ordinary match | 1,028 | 48.3 s | 57.0 s | 58.0 s, none over 60 |
| The same at 2x | | 24.1 s | | 29.0 s |
| After extra time | 142 | 67.0 s | | 72.0 s |
| With a shoot-out | 138 | 78.1 s | 87.4 s | 106.6 s (a long sudden death) |
| Rules-on: the first half on its own | 49 | 23.4 s | | 31.3 s |
| Rules-on: the second half from its restart | 49 | 26.4 s | 35.2 s | 71.5 s (with extra time and penalties after it) |

The text first half comes to 23 seconds rather than the proposal's 21. The reason is that it now holds half-time on the screen for 2 seconds before the button, as a match holds full time. "About 20 seconds" stays a fair guide. Everything else is as proposed.

## 5. How it was tested

**New: `test-qb5d.js`, 51 checks, all pass.** It runs in the customer game and in the rules-on preview. The text match's clock is made to run fast there, so that whole matches are told in seconds; what is told, and in what order, does not depend on the clock.

| Part | What it checks |
|---|---|
| 1 | Where the text match is chosen, and the words of each choice |
| 2 and 3 | A season of Blackpool's matches against the record, and every ordinary match inside 60 seconds |
| 4 | The controls pressed at random through extra time and a shoot-out, with nothing told early; and Skip at four moments |
| 5 | The same match four ways for fourteen weeks; no scene prepared and no random number drawn by the text match |
| 6 | A week with two matches, and hot-seat |
| 7 | The rules-on preview: the first half to the team talk, Skip to half-time, a change at half-time told in the second half, and the same game whichever first-half choice is pressed |
| 8 | A screen reader, earlier commentary, and reduced motion |

**New: `test-qb5d-layout.js`, 10 checks, all pass.** A real browser measures 24 screens: six cases at 360, 375, 384 and 412 points, on a phone 700 high. The cases are early, mid-match, full time, a shoot-out, the longest club names, and the rules-on first half.

**The checks were themselves checked.** Twelve deliberate faults were put into a scratch copy, never the repository: nine against the suite and three against the layout measurement. All twelve are reported. `tools/reference/qb5d-fault-checks.txt` has each one and what was reported.

**The same match, four ways.** In the customer game, the same fourteen weeks were played four times from the same start, followed:
* watched and skipped,
* told as text to the end,
* told as text and skipped,
* by instant result.

The whole saved game was the same text after every one of the fourteen weeks. Week 3 is the League Cup tie Blackpool win on penalties. In the rules-on preview, the four first-half choices give the same game to the last character when no change is made at half-time. The previous build and this one still give the same three games after every week: `test-qb5c.js` part 10 holds this build to the fingerprints kept at Q-b5c.

**Existing tests that changed, and why.** Only where you approved a change at Q-b5d, each documented in the file. No check was dropped and no limit was changed.
* `test-qb5c.js`: the Text button now has its middle place where the check held there was none. The rules-on preview now has its four choices, and the words of the durations are as you approved. Each check keeps what it held.
* `test-qb5c-layout.js` and `tools/prematch-fit.js`: the bar at the foot has one more button in each case that has the choice, and the measurement counts it.

**Also changed in the Pre-match screen's layout.** In the rules-on preview, the four first-half choices are 44 points high (the two choices of the standard game stay 54). Without that, on a phone 360 by 700 the Attack row was 22 points below the bottom edge on arrival, and the existing limit failed. With it, the whole comparison and every button are on the screen, 3 points to spare.

**The full regression.** Run by `tools/run-regression.sh` on commit `16bd3c2`, with all seven prerequisites prepared and checked first and nothing else running: 82 suites (the 80 of Q-b5c and the two new ones), 79 passed. The three that did not are the three known exceptions and nothing else, with their limits unchanged:

| Suite | What it found | Known as |
|---|---|---|
| `test-phase25.js` | Match setup 430 ms against the limit of 400 | The setup stopwatch (Q5) |
| `test-ahead.js` | 1 and 2 of 2,950 frames painted more than one tile | Q25 |
| `test-camera.js` | The camera over its pan cap on 153 frames against 150 | Q30 |

In the run: `test-qb5d.js` 51 of 51, `test-qb5d-layout.js` 10 of 10, `test-qb5c.js` 145 of 145, `test-qb5c-layout.js` 15 of 15, `test-presentation-only.js` passed. The record is `tools/reference/qb5d-regression.txt`.

## 6. Seven things to tell you plainly

**1. The text match tells more chances than the watched match shows,** as you chose (D1). About 13 a match. The watched match shows about 43% of them in its highlights and passes the rest in its fast-forwards. Every one is the planned match's own, at the same minute with the same outcome.

**2. Two faults were found and corrected while building.**
* At first, the text match's Pause, 2x and Skip did nothing in the game itself: the buttons were not handed to the matchday code, as the watched match's buttons are. The new suite found it.
* Long club names broke inside a word on the board ("Wolverham / pton", "Scarboroug / h"). The layout measurement found it. A name is now never broken inside a word: one with a word too long for its half of the board is drawn smaller until it fits.

**3. The rules-on preview's four first-half choices are 44 points high,** not the 54 of the standard game's choices, as section 5 says. They meet the 44-point minimum, and the whole screen fits a 360 by 700 phone on arrival.

**4. The text first half takes 23 seconds** rather than the proposal's 21, because half-time stays on the screen for 2 seconds before the button (section 4). "About 20 seconds" stays a fair guide. I have not changed the wording you approved.

**5. A shoot-out with a long sudden death takes longer,** as you accepted: the longest measured was 106.6 seconds.

**6. Nothing about usage counts.** The text match sends no event (Q37, Milestone 5).

**7. The first full regression found one thing, and it was run again.** `test-presentation-only.js` holds the engine to the approved file and the match viewer's modules to the list of those a stage has said it changed. The text match's new module was not yet on that list, so the suite failed. As the suite itself says, a stage that changes the viewer adds to that list and says why. The module was added with its stage, and the full regression was run again from the start on the next commit. The engine check is unchanged and passes. The first run is kept in `tools/reference/qb5d-regression-first.txt`.

**Also still true.** The staff wage gap (Q32) applies until Q-b5e. How to play and What's new do not yet mention the text match; that is Q-b5f. The old look (`?classic`) has the text match plainly styled. The setup stopwatch, kept for Q-c, gave 430 ms in this regression and 441 ms in the first run, against 578 ms at Q-b5c this afternoon. The text match does not touch match setup; the stopwatch times the machine.

## 7. Work in progress, checkpoint and approval

Work-in-progress commits on `milestone-4-matchday`, each pushed as it was made and each marked "WORK IN PROGRESS (not a checkpoint)":

| Commit | What |
|---|---|
| `96b14cb` | APPROVED BY JOHN: Q-b5c closed |
| `7cdff20` | The proposal |
| `254aab9` | Your decisions, word for word; the text match built, not yet tested |
| `defc210` | `test-qb5d.js` passes; two suites follow the approved buttons and words; the timing measured |
| `6a289d9` | The text match measured on a phone; names never broken inside a word |
| `5c3588d` | Twelve fault checks; the picture tool. The first full regression |
| `16bd3c2` | The new module on the safeguard's list. The code tested |
| The commit that carries this report | CHECKPOINT (completed; awaiting your visual review and approval): this report, the regression record, the review page's tool and the status lines. No game code; the tested code is `16bd3c2` |

Approved checkpoints are all retained. Nothing here is approved until you say so.

Unchanged and verified after the push: `main`, `release-1.8.0-rc1`, `milestone-0-hair` to `milestone-5`, `premium-dark`, and the tags `v1.6.0` and `v1.7.0`. No merge to main, deployment, release tag or history rewrite has been made, and the substitution rules are not active in the standard build.

## 8. Files

* `soccer-manager-91.html`: the customer build, `1.8.0-matchday-qb5d`.
* `soccer-manager-91-dev.html`: the development build.
* `soccer-manager-91-subs-preview.html`: the rules-on preview.
* `Q-b5d completed - before and after.html`: the pictures.
* This report. The timing record is `tools/reference/qb5d-timing.txt`; the equivalence results are in `test-qb5d.js` part 5 and in the regression record.

## 9. Next

Q-b5e (the approved gameplay and balance adjustments) does not start until you have reviewed and formally approved Q-b5d. Still owed before Q-b5e: the proposal for time-weighting the youth coach.
