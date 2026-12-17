# Stage Q, Q-b5c: the Pre-match screen is built, for your visual review (17 December 2026)

**Status: completed checkpoint, waiting for your review and approval. Build `1.8.0-matchday-qb5c`, tested code at commit `5f65e19`.**

* **Built as you approved.** Play the match on Home opens the Pre-match screen and plays nothing. It has the team comparison (UI09), what your scout gives, your team, and a clear Back to club (UI10). The week is played only by the choice at the foot.
* **Both decisions are Option A,** and every requirement in your message of 11:27 is in. Section 3 takes them one by one.
* **Screens only.** The engine file is not touched, nothing new is saved, and no saved game needs converting.
* **The same game gives the same results.** Three games, played through the screens with the same decisions in the previous build and in this one, are identical after every week: 26 weeks in all, compared on the whole saved game.
* **Scouting balance: no issue found.** All six limits hold with the figures on the screen. Section 4 has the numbers.
* **Regression:** 80 suites, 77 passed. The three that did not are the three known exceptions and nothing else, with their limits unchanged. Every prerequisite was prepared automatically.
* **Eight things I should tell you plainly** are in section 6. One of them is a fault in an older test tool that tried to reach the usage-count service; nothing was sent, and it is repaired.

The pictures are in `Q-b5c completed - before and after.html`: Home and the step after it, before and after, with every case at phone width.

---

## 1. Your instruction

Your message of 17 December 2026, 11:27, is kept word for word in `MATCHDAY-STAGE-Q-B5C-DECISIONS.md`.

> I approve the proposed Pre-match layout and authorise implementation of Q-b5c

> Both outstanding design decisions are settled as Option A.

> Please complete the implementation, scouting balance assessment and full regression, then provide the customer build, development build, rules-on preview, before-and-after screenshots and checkpoint report for my review.

> Please do not commence Q-b5d until Q-b5c has been reviewed and formally approved.

Q-b5d has not been started.

## 2. What is in the build

**The step.** Home's button reads Play the match, as before. It now opens the Pre-match screen. Nothing is played, saved or drawn from the game's random numbers by opening it, reading it or leaving it. The main menu stays on the screen, so you can go straight to Squad or anywhere else, and Back to club returns to Home.

**The comparison (UI09).** Overall, Defence, Midfield and Attack. Your eleven in amber, theirs in blue, every bar on one scale of 0 to 100, whole numbers. Your figures are the Squad screen's figures for the eleven you have picked now. Theirs are for the eleven they would field today, and appear only where your scout's report already gives the matching words:

| Your scout | Their figures |
|---|---|
| Useless | None. The screen says why. |
| Average | Overall. |
| Good | Overall, Defence, Midfield, Attack. |
| Excellent | The same four, with what the report already gave this grade: their mentality on the day and who is in form. |

Another manager's club never has a figure, a bar, a formation or a tactic shown, at any grade.

**Your match plan (decision 1, Option A).** The bars stay like for like. When your plan moves a line, one sentence beneath says where it puts your lines, for example "With Attacking, High press in your match plan, your lines play at defence 34, midfield 48, attack 48 in the match." Those are the match's own figures.

**From your scout.** The lines of the existing report that bear on the match, each only at the grade that already gave it, and a Full scout report button. Back from the report returns to the Pre-match screen with nothing played.

**Your team.** Selection and match plan in Home's own words, a warning if you have fewer than eleven fit players, and the Goal replays switch.

**At the foot.** "Nothing has been played yet.", then Watch the match and Instant result, then Back to club. There is no Text button: it takes the middle place at Q-b5d, as you asked.

**A week with no match** has no Pre-match screen. Home offers Skip to next week, as before.

**A week with two matches** shows both comparisons on the one screen. The choice at the foot is for the first match. The European tie is then offered on the Matchday screen as before, with its own Goal replays switch.

**Hot-seat.** Home's button reads Play the match. Ready for kick-off is on the Pre-match screen, with "Nothing is played until every manager is ready." Each manager sees only his own screen, and the hand-over and confirmation are as they were.

**Rules-on preview (decision 2, Option A).** The three first-half choices are on the Pre-match screen: Watch the first half, Straight to the team talk, Keep the team. There is no extra Kick off step. Your team shows the bench as the match will have it, any stand-in, and planned changes. Half-time, preferred substitutes, stand-ins and planned substitutions work as before. The substitution rules stay off in the customer build.

## 3. Your requirements, one by one

| What you asked | Where it stands | How it is held |
|---|---|---|
| Overall, Defence, Midfield, Attack; amber and blue; 0 to 100; whole numbers consistent with the Squad screen | Done | `test-qb5c.js` part 3: your figures equal the Squad screen's and the engine's; every bar's length is its figure |
| The existing scout restrictions | Done | Part 3: at each of the four grades, and over twenty weeks of fixtures, a figure is shown exactly where the report gives its words and nowhere else |
| "The comparison should refresh whenever I change my starting XI, formation or match plan." | Done | Part 4: each is changed on the Squad screen, reached from the Pre-match screen's own menu, and the comparison is the Squad screen's again |
| Figures above 100 keep the number and fill the bar | Done | Part 3 and the layout suite, with a side made for the check alone |
| The three first-half choices on the Pre-match screen; no Kick off step | Done | Part 8, in the rules-on preview |
| Retain half-time, preferred substitutes, stand-ins, planned substitutions | Done | Part 8, and the existing `test-subs-ui.js` and `test-subs-viewer.js` |
| "The substitution rules must remain off in the standard customer build" | Done | Part 1 finds the standard two buttons in the customer build; `test-dev-split.js` and the rules-off suites are unchanged |
| Entering, reading and leaving must not advance the week, simulate matches, consume random numbers, process money, change selections or tactics, or alter the saved game | Done | Part 2: entered and left ten times by every way out. The whole game is the same text, to the last of about a million characters, each time with the screen open and after leaving. The week then played is the week the engine plays with no screen at all |
| "Any deliberate managerial changes should continue to work and save as normal." | Done | Part 4: a formation, an eleven and a plan changed on the way are saved and played |
| "repeated or rapid taps on the match options cannot accidentally commit the same week twice" | Done | Part 5 and part 7: two and three taps with no pause play one week and leave the same game as one tap. See section 6, item 4 |
| Weeks without matches; weeks with two matches | Done | Part 6 |
| Keep the Scout Report and a button to it; returning must not commit the match | Done | Part 6 |
| Never reveal another manager's strength, selection or tactics | Done | Part 7: the week the two managers meet, at all four grades |
| Scouting balance against the six limits | Done, no issue | Section 4 |
| No Text button until the text match works; two options now | Done | Part 1 |
| Goal replays switch on the Pre-match screen, retained for a second match | Done | Part 1 and part 6; the existing `test-replays.js` |
| Identical outcomes whichever viewing option is chosen | Done | Part 5: watched or not, the game is the same to the last character. Part 8: the same for the three first-half choices when no change is made |
| Hot-seat: Play the match on Home, Ready for kick-off on Pre-match; privacy, confirmation and hand-over kept; no way round another manager's confirmation | Done | Part 7 |
| Changes to existing tests documented, and not weakened | Done | Section 5 |
| "the same game, played from the same starting state with the same decisions, produces identical underlying results in the previous and new builds" | Done | Section 5, "The previous build and this one" |
| "The engine file and save format should remain unchanged as proposed." | Done | The engine file is the same file, byte for byte, as at `c759ef6`; `test-presentation-only.js` holds it |
| Text review | Not touched | Yours, towards the end of Q-d. No approved screen was reopened for wording |

## 4. The scouting balance

**The finding: no balance issue.** Showing the figures gives a manager nothing he can turn into points beyond what the report's words already gave him, and all six limits hold.

**How it was measured.** The balance bench of Milestone 3 (`tools/scouting-balance.js`) was run at its full size: 240 games of two seasons, 14,400 league matches, each worked out exactly for all 81 plans, and then 240 whole seasons played for each kind of manager. Three managers were added who follow the same report as before and also read the figures their grade is shown. Each has learned, from half the games, the plan that does best for each margin in points between the two sides, and is marked on the other half. He settles for himself, from the games he is taught on, how often he must have met a margin before he trusts it over the words.

| The manager | By the words alone | With the figures | What the figures add |
|---|---|---|---|
| Useless scout (no figure of theirs is shown) | +0.20 | +0.20 | nothing |
| Average scout (their Overall) | +0.59 | +0.58 | -0.00 (give or take 0.01) |
| Good scout (all four) | +0.71 | +0.71 | +0.00 |
| Excellent scout (the same four) | +0.71 | +0.71 | +0.00 |

Points over a 30-match league season, over what a manager can do with no scout. A season's luck is about 7 points either way.

**Why the figures add nothing.** The words already say which side is stronger in each line, and that is what the choice of a plan turns on. How much stronger changes the best plan very little: in any one match many plans are nearly as good as the best. Given the chance to tune his plan to the exact margins, the Good and the Excellent scout's managers chose not to, because it did no better in the games they learned from.

**The six limits, with the figures on the screen:**

| Limit | Result |
|---|---|
| S1. A better scout is never worth less than a worse one | Holds: +0.20, +0.58, +0.71, +0.71 |
| S2. There is an advantage in using the scouting system (at least 0.25) | Holds: Average +0.58, Excellent +0.71 |
| S3. It is not decisive (limit 1.5) | Holds: +0.71 |
| S4. No one step up is disproportionate (limit 1.0) | Holds: the largest step is +0.38 |
| S5. Nor for any kind of club (limit 2.0 each) | Holds: top +0.42, middle +1.10, bottom +0.56 |
| S6. Played through whole seasons, legs and all, it is still worth having | Holds: Useless +0.23, Average +0.60, Good +0.76, Excellent +0.80 |

**A stronger argument than the measurement.** A manager who knew the engine's arithmetic could do more with the figures than one who learns from experience. Whatever he does, he cannot do better than the best plan for each match with everything about the match known. The bench measures that ceiling: +0.95 points a season over no scout (limit 1.5), +0.75 from a Useless scout to the ceiling (limit 1.0 for one step), and +0.65, +1.37 and +0.79 for top, middle and bottom clubs (limit 2.0 each). So no use of any figures can break S3, S4 or S5.

**The record.** `tools/reference/scouting-balance-qb5c-figures.txt`. Every line that was in the Stage 4 record of Milestone 3 is the same in this one, which also shows the bench itself is unchanged: without its new option it prints exactly what it did, compared byte for byte.

## 5. How it was tested

**New: `test-qb5c.js`, 145 checks, all pass.** Ten parts: the step; entering, reading and leaving; the figures; following the Squad screen; what plays the week; the Scout report, no match and two matches; hot-seat; the rules-on preview; a game closed on the Pre-match screen; the previous build and this one.

**New: `test-qb5c-layout.js`, 15 checks, all pass.** A real browser measures 48 screens: twelve cases at 360, 375, 384 and 412 points. Nothing is wider than the screen, sticks out of its card or is wider than its own box; no figure runs into its bar; every bar's length is its figure; every button is at least 44 points high. On a phone 360 by 700, the whole comparison, every button that plays the week and Back to club are on the screen on arrival, for one manager, hot-seat and the rules-on preview.

**The checks were themselves checked.** 22 deliberate faults were put into a scratch copy, never the repository: 15 against the suite and 7 against the layout measurement. All 22 are reported. Four were not reported by name at the first attempt, and the suite was strengthened until they were. The record, with which lines come from which round, is `tools/reference/qb5c-fault-checks.txt`.

**The previous build and this one.** `tools/qb5c-equivalence.js` plays three games through the screens with the same decisions in both builds:

| Game | Weeks | Result |
|---|---|---|
| One manager, Instant result and Watch the match by turns, with a change of formation, plan, scout, loan and ticket price on the way | 14 | The whole saved game the same after every week |
| Two managers, hot-seat | 6 | The same after every week |
| The rules-on preview, each first-half choice in turn | 6 | The same after every week |

The previous build's 26 fingerprints are kept in `tools/reference/qb5c-equivalence.json`, and `test-qb5c.js` holds this build to them on every run.

**Existing tests that changed, and why.** Every one of these changes is for the new step and nothing else: where a test pressed Play and expected the week to be played, it now presses Play, meets the Pre-match screen, and presses the choice there. No check was dropped and no limit was changed. Each change is documented in the file.

* `harness.js`: one helper presses Play and then the right choice, for one manager, hot-seat and the rules-on preview.
* `test-contracts.js`, `test-match-reports-ui.js`, `test-names.js`, `test-qb5b.js`, `test-regression.js`, `test-tactics-ui.js`, `test-training-ui.js`: use the helper.
* `test-matchday-ui.js`: its checks of "after Play" are made on the Pre-match screen (nothing played, no score shown), and its checks of the match are made when the match opens. The reduced-motion line is checked where it now stands.
* `test-navigation.js`: also checks that nothing of a Pre-match screen is held at a hand-over.
* `test-replays.js`: the switch is checked on the Pre-match screen as well as on the Matchday screen. Two checks added.
* `test-subs-ui.js`, `test-subs-viewer.js`: the three first-half choices are pressed on the Pre-match screen.

**Tools that changed.** 22 tools that press Play follow the new step, each with a note in the file. Section 6, items 5 and 7, covers what running them found.

**The full regression.** Run by `tools/run-regression.sh` on commit `5f65e19`, with all seven prerequisites prepared and checked first and nothing else running: 80 suites (the 78 of Q-b5b and the two new ones), 77 passed. The three that did not are the three known exceptions and nothing else, with their limits unchanged:

| Suite | What it found | Known as |
|---|---|---|
| `test-phase25.js` | Match setup 578 ms against the limit of 400 | The setup stopwatch (Q5); see section 6, item 8 |
| `test-ahead.js` | 1 and 2 of 2,950 frames painted more than one tile | Q25 |
| `test-camera.js` | The camera over its pan cap on 153 frames against 150 | Q30 |

The record is `tools/reference/qb5c-regression.txt`. The regression was run on the code as it stands; the two small changes made after the first round of suite runs (the carried line in the rules-on preview, and Play in a week already begun) were in before it.

## 6. Eight things to tell you plainly

**1. Three small differences from the layout you approved.**

* The Goal replays switch is 44 points high. In the layout it was 30. Every other button meets 44, and the layout measurement holds all of them to it.
* One line is added under Your team: "Watching takes about a minute and a half. Skip to the result at any time." It stood under Watch the match on the Matchday screen, and moved here with the choice. With reduced motion asked for, it says so, as before.
* In the rules-on preview the matching line is "Watching the first half takes about forty seconds. Skip to half-time at any time. Keep the team makes no changes: the match plays on, to watch or not on matchday." Those words stood under the three choices on The first half screen.

If you would rather not have the two carried lines, they come out without touching anything else.

**2. Three things about the rules-on preview that the layout did not show.**

* With half-time set to "never" there is no stop to choose for, so the screen offers the standard Watch the match and Instant result.
* With half-time set to "only when something needs attention", the three choices are offered because a stop may come. If none comes that week, Watch the first half opens the whole match.
* In a week with two matches, the three choices are for the first match. The second match's first-half choice is asked on The first half screen, as before.

**3. Hot-seat costs each manager one more tap a week:** Play the match, then Ready for kick-off. That follows from your decision and gives each manager the chance to read his fixture first. One manager's taps are unchanged: Play the match, then Watch or Instant, as before.

**4. Repeated taps: what protects the week.** The game already made every tap wait for the one before it, for every button. Q-b5c adds its own protection for the match options: a choice acts only on the Pre-match screen of the week and the manager it was opened for, and never while a week is being played. When I took my own protections out to test the test, nothing went wrong, because the game's existing rule stopped the second tap first. Only with that rule taken out as well did two weeks get played, and the suite then reports it by name. So the week is protected twice over, and you should know that the first layer was already there.

**5. An older test tool tried to reach the usage-count service. Nothing was sent.** `tools/save-compat.js` checks that games begun on the live release load and play on in the new build. It has been in the repository since 1.4.0, and unlike every other browser tool it did not refuse requests to other hosts. Run today for the first time in this stage, its pages made twenty attempts to reach `api.mixpanel.com`. The network this machine is on refused every one (the record shows "connect_rejected, HTTP 403" twenty times), so no event reached your Mixpanel project. The tool now refuses them itself, and a second run made no attempt. The rule that test pages must not reach outside hosts was yours, and this tool broke it until today.

I then checked every file that opens a browser, and added the same line to the four others that lacked it:

* `tools/subs-perf-page.js`, `tools/subs-shots.js` and part 8 of `test-subs-viewer.js` open the rules-on preview, which is built to send nothing. Nothing was being sent; the line makes every browser check the same.
* `tools/blender-library/verify-build.js` serves customer builds in its second part, so it would have tried too. I did not run it in this stage. It was written for the close of Stage R on 4 December.

What I cannot tell you is whether earlier runs of `save-compat.js` or `verify-build.js`, on other days, got through. Releases 1.5.0, 1.6.0 and 1.7.0 all carry the usage counts, and `save-compat.js` was changed at 1.6.0, at 1.7.0 and in the tactics milestone (16 and 19 November), so it was most likely run then. If the network was set as it is today, those runs were refused in the same way. Any that got through would look like ordinary play, a few games started and a few weeks played, so I do not think they can be picked out afterwards.

Two corrections to my own record. The note on work-in-progress commit `a67e5fe` says the tool dates from before the usage counts; it does not. The same note says all four of the other files open pages that send nothing; that is wrong for `verify-build.js`, as above.

**6. A week already begun.** In the rules-on preview, the previous build carried a half-played week on if Play was pressed. The screens never lead there, but a timing tool that puts the page back on Home in mid-week showed that my first version opened a Pre-match screen whose choices rightly did nothing. Play now carries such a week on, as before, and a check holds it.

**7. What running the older tools found.**

* `tools/save-compat.js`: 21 of 21. Games begun on the live 1.7.0 release load and play on in this build. One of its checks read "Version x." from the title screen, which has not printed it since the Premium Dark design; it now reads the page's own version. That fault was there before Q-b5c.
* `tools/subs-perf-page.js` had two faults from before Q-b5c: it never read the saved size, and a week with two matches broke its timing. Both are repaired.
* `test-contracts.js` plays one week where its loop is written for more. It did so before Q-b5c too. Not changed; recorded in `TESTING-BACKLOG.md`.
* The phone stand-in (`tools/phone-probe.js`), two runs each in the same half hour: the previous build gave 52.7 and 50.1 frames a second with 1.3% and 2.5% of frames slower than 30 a second; this build gave 52.5 and 51.8 with 1.3% and 1.5%. No difference between the builds. The machine is noisier today than when the Q-b4 figures were taken (0.7 to 1.0%). For Q-c.

**8. Timings for Q-c: what a tap now means.** The tap on Play the match now opens a screen (76 ms on the six-times-slowed stand-in). The week is played by the tap on Watch the match or Instant result (378 ms to the result, one run). At Q-a, Play to the Matchday screen was 298 to 328 ms. The two are not quite the same measure, because Instant result now goes straight to the result. The tools keep their old headings so that the Q-c comparison can be made, and each says in its file what its tap now is. The setup stopwatch you asked me to keep for Q-c gave 578 ms in this regression. Timed again on its own afterwards: this build 643, 566 and 582 ms, and the previous build, turn about with the last two, 627 and 631 ms. This morning it gave 563 and 524 ms. Q-b5c does not touch match setup; the stopwatch times the machine, which is slower this afternoon. The limit of 400 ms is unchanged.

**Also still true.** The staff wage gap (Q32) applies until Q-b5e. How to play and What's new are not updated; that is Q-b5f. The old look (`?classic`) and a desktop window were looked at by eye; the old look was given a little room between the cards.

## 7. Work in progress, checkpoint and approval

Work-in-progress commits on `milestone-4-matchday`, each pushed as it was made and each marked "WORK IN PROGRESS (not a checkpoint)":

| Commit | What |
|---|---|
| `5cd25e3` | Your approval of the layout, word for word |
| `7ed611b` | The Pre-match screen built, not yet tested |
| `fb7441f` | The harness and twelve suites follow the new step |
| `0e199bd` | 22 tools follow the new step; the equivalence tool and its reference |
| `0c94a0a` | `test-qb5c.js` written; the scouting balance measured |
| `d23371c` | Both new suites pass; the fault checks kept |
| `a67e5fe` | The code as tested; browser tools refuse outside hosts |
| `5f65e19` | `test-qb5c.js` uses far less memory |
| The commit that carries this report | CHECKPOINT (completed; awaiting your visual review and approval): this report, the regression record, the review page's tool and the status lines. No game code; the tested code is `5f65e19` |

Approved checkpoints are all retained. Nothing here is approved until you say so.

Unchanged and verified after the push: `main`, `release-1.8.0-rc1`, `milestone-0-hair` to `milestone-5`, `premium-dark`, and the tags `v1.6.0` and `v1.7.0`. No merge to main, deployment, release tag or history rewrite has been made, and the substitution rules are not active in the standard build.

## 8. Files

* `soccer-manager-91.html`: the customer build, `1.8.0-matchday-qb5c`.
* `soccer-manager-91-dev.html`: the development build.
* `soccer-manager-91-subs-preview.html`: the rules-on preview.
* `Q-b5c completed - before and after.html`: the pictures.
* This report.

## 9. Next

Q-b5d (the text match) does not start until you have reviewed and formally approved Q-b5c. Still owed before Q-b5e: the proposal for time-weighting the youth coach. The roadmap is unchanged: Q-b5d, Q-b5e, Q-b5f, Q-c, Q-d with your final text review, Milestone 5, Milestone 6.
