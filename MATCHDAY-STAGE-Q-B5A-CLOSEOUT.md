# Stage Q, Q-b5a: completed, for your visual review (16 December 2026)

**Approved and closed by John, 16 December 2026, 22:04:** "I formally approve and close Q-b5a at checkpoint commit `c71d1ee`, build `1.8.0-matchday-qb5a2`, with the tested code at `1befb25`." His message is kept word for word in `MATCHDAY-STAGE-Q-B5A-APPROVAL.md`. The one extreme case at 360 points (section 4) is left as it is and kept as an observation for Q-d. The note below is as it was sent to him.

**The five things you asked for before closing Q-b5a are done.** Build `1.8.0-matchday-qb5a2`, code as at commit `1befb25` on `milestone-4-matchday`. It waits for your visual review and formal approval; Q-b5b is not started.

* **UI08, the scout report:** one consolidated report, as in the picture you agreed in principle.
* **UI24, Home crowds:** a second view on League tables. The league table is the default and is as it was.
* **Q34, the For sale table:** it now fits between 380 and 400 points with an Excellent scout, and with the longest name the game can make.
* **The two lines of the Scout tab** are reworded as statements of how it works.
* **Regression:** 76 suites, 73 passed. The three that did not are the three known exceptions and nothing else, with their limits unchanged. Every prerequisite was prepared automatically before the first suite.
* **One correction to something I told you about Q34** (section 3.1): at 384 points the Buy button was not cut. It was cut at 380.

Screens only, as before: no rule, no result and no saved game is touched, and the engine file is not changed. Nothing is merged into main, deployed or tagged.

---

## 1. Your instruction

Your message of 16 December 2026, 18:32, is kept word for word in `MATCHDAY-STAGE-Q-B5A-DECISIONS.md`. The words this answers:

> Before formally closing Q-b5a, please complete:
>
> - UI08 – Consolidated scout report, subject to visual approval.
> - UI24 – Home Crowds view.
> - Q34 – For Sale table width correction.
> - The two minor scouting wording changes above.
> - Final regression with all test prerequisites in place.
>
> Please provide the updated customer build, development build, rules-on preview and checkpoint report.

The checkpoint you reviewed is `MATCHDAY-STAGE-Q-B5A.md` (build `1.8.0-matchday-qb5a`, commit `a8c6b09`). It is kept as it was. This note covers what was added to it.

## 2. What was added

Pictures of each, before and after at phone width, are in `Q-b5a completed - before and after.html` (sent with this note). The four new items are framed in amber; every screen of the earlier checkpoint is retaken on this build below them.

| Item | What you will see | Notes |
|---|---|---|
| **UI08** Scout report | One card. The grade is said once, at the top, where it already was. The sections keep their subject headings (What anyone can see, Form and strength, Lines and style, On the day) and carry no grade. A better scout's report is simply longer. | The line under the report that says what the next grade would add is as it was. What each grade may see is not touched. The scouting screens suite reads the report at every grade through a season, as before. |
| **UI24** Home crowds | League tables has two buttons under the divisions: **League table** and **Home crowds**. Home crowds shows each club in league order with its capacity, its average home crowd and how full that is. | League table is the default every time the screen is entered. Changing division keeps the view you chose. The period is labelled as it is, for example "or fewer where a club has played fewer (in this division: 4 to 7 so far)". From a second season on it adds that the figures can include matches from the previous season. A club with no home crowd on record shows "none yet" and no percentage. Nothing is stored for it and no rule reads it. |
| **Q34** For sale table | Where the table would be wider than its card, the Buy button goes under the price, exactly as it already does on phones narrower than 380 points. | It acts only on a table that really does not fit, measured as it is drawn. A table that fits is not touched, at any width. See 3.1 and section 4. |
| **Scout tab, first line** | "You can make offers for players who are not currently listed for transfer. Their clubs may demand more than their valuation." | Your wording, with "listed valuation" as "valuation": these players are not listed, and the figure is the one their club puts on them. The rule is unchanged: a bid at the valuation is rarely accepted, and the chance rises with the bid. |
| **Scout tab, Europe** | "European scouting is unavailable at your current scout grade (Average)." | Your wording, with the grade added as a fact. It is shown exactly where the old line was: below Good, neither browsing European clubs nor the scout's own search reaches Europe. |

Recorded as you asked: **UI24** is in the consolidated list in `STAGE-Q-BACKLOG.md`, which now has every item of Q-b5 (UI01 to UI24) with its checkpoint and where it stands.

## 3. Things to tell you plainly

### 3.1 A correction: at 384 points the Buy button was not cut

In the checkpoint note I wrote that at 384 points with an Excellent scout the For sale table was 6 points too wide, "so the edge of the Buy button is cut". The first half was right and the second was not. Measured in the browser:

| Width | Before | Now |
|---|---|---|
| **380 points** | Table 369 in a card of 360. The Buy button's edge is cut by about 3 points, and so is the Price heading. | Table 358 in 360. The button sits 8 points inside the card. |
| **384 points** | Table 369 in a card of 364. The button is not cut: its edge is about 1 point inside the card, hard against the border, and the table can be slid sideways by 6 points. | Table 362 in 364. The button sits 8 points inside the card. |

So the fault was real at both widths, and you were right to want it fixed, but what I described at your phone's width was what happens at 380. The fix covers both.

It also depends on the names in the list. The table is only too wide when no name in it can wrap short enough. In the standard picture set the same screen fits in both builds, which is why it went unnoticed.

### 3.2 My first version of UI24 failed an existing suite, and the suite was right

I first added the Home crowds choice to the set of menus every manager starts with. The navigation suite, which holds that nothing is carried from one manager to the next in a hot-seat game, failed eight checks: it compares that set with the one it expects.

I changed my code and not the suite. The choice is now held only while Home crowds is chosen. The suite passes as it stood, and it would now catch the choice being carried over. That first version had been pushed, marked as work in progress, before I ran that suite; the correction followed it at once.

### 3.3 The build now writes each file whole

Three suites rebuild the rules-on preview while they run. That writes the customer game again in the middle of a regression that runs two suites at a time. In principle a suite in the other lane could have read a file half written. I have no evidence it ever happened, but it was a real gap of the kind that produces a failure nobody can explain.

`build.py` now writes each file beside its place and swaps it in, in one step. The files it produces are, byte for byte, what they were.

### 3.4 One existing check changed, with its reason written beside it

`test-scouting-ui.js` required that each card of the scout report named its grade of scout. On your instruction the report is one card with no grade on its sections, so that check now requires exactly that: one card, every section inside it under its subject heading, and the grade said once at the top. Which sections and lines each grade is given is checked as before, unchanged.

## 4. The regression, and what now prepares it

**The runner is in the repository:** `tools/run-regression.sh`. It tests a commit on a copy made from the commit itself, and before any suite runs it prepares and checks seven things. It stops if any of them fails.

1. The test tools load and the test browser starts.
2. A copy of the commit.
3. The customer game and the development file.
4. The rules-on preview.
5. The comparison library and the comparison preview.
6. The customer game it built is, byte for byte, the one in the commit.
7. The copy of the game that `test-hof.js` boots, made from this build.

It then names each suite that did not pass as one of the three known exceptions or as not known. It changes no limit.

**The result on this build:** 76 suites on commit `1befb25`, with nothing else running. 73 passed. Record: `tools/reference/qb5a2-regression.txt`.

| | This run | Limit | The run on the build you reviewed |
|---|---|---|---|
| `test-phase25.js`, the setup stopwatch | 468 ms | 400 ms, unchanged | 524 ms |
| `test-ahead.js` (Q25), frames that painted more than one tile | 1 and 2 of 2,950 | unchanged | 1 and 2 of 2,950 |
| `test-camera.js` (Q30), frames over the pan cap at 360 points | 153 | 150, unchanged | 153 |

* **The three known exceptions and nothing else.** No acceptance limit was changed.
* **`test-hof.js` passed on the run,** from the copy the runner made.
* **`test-dev-split.js` ran all 29 of its checks on the run,** with both previews present.
* **`test-style.js` passed** at 12.4 ms against its limit of 25.
* **The customer game the suites ran on is, byte for byte, the one in the commit.** The runner checks that itself now.

**The table measurements** (`tools/table-fit.js`, new; output kept in `tools/reference/qb5a2-table-fit.txt`): three builds side by side (before Q-b5a, the build you reviewed, and this one), with an Excellent scout at nine widths from 360 to 430 points, on seven screens.

* **The For sale table,** with the players the game listed: out by 10 points at 380 and 6 at 384 before; now it fits at every width.
* **With a made-up worst case** (the longest first name and surname in the game together, the longest club name, a seven-figure price): out by 10 to 42 points between 380 and 412 before; now it fits at 375 points and wider.
* **Every other table** fits at every width in all three builds, with an Excellent scout and with an Average one.
* **One extreme is left exactly as it was,** and I am telling you so that it is not a surprise: at 360 points, the narrow layout you already had. With the thirty longest real names in the game and a price of £2,369,500, the worst of them makes the table 2 points wider than its card. Nothing is cut: the button and the price end 5 points inside the card, and the table can slide sideways by 3 points. At 375 points and wider all thirty fit. It needs a second step (tighter cell padding where a table still does not fit) and I have not added it without asking.

**The earlier record is kept as it was,** as you asked. On the build you reviewed (`a8c6b09`): 76 suites, 72 passed on the original run; the three known exceptions; `test-hof.js` stopped for want of a file and passed when run again with it; `test-dev-split.js` ran 28 of its 29 checks on the run and all 29 once the comparison preview was built. That is `tools/reference/qb5a-regression.txt`, unchanged.

## 5. What your decisions settled for later checkpoints

Nothing here is built. It is recorded so that it is not lost.

| | Decided | Where it will be done |
|---|---|---|
| **Ground safety price (UI18)** | 15p a seat a point, down from 40p. Applied to existing games; their safety levels are not changed. | Q-b5e |
| **Starting safety (UI18)** | 60 + 25 × prestige / 64, with the existing variation of plus or minus 8. | Q-b5e |
| **Fallen giant** | Starts at 50. Its ground, upkeep and everything else unchanged. | Q-b5e |
| **Kept as they are** | Deterioration of 0.25 a week, the crowd trouble calculation, the fines, the board confidence consequence and the capacity restriction. "No further changes to these mechanics are authorised at this stage." | |
| **Safeguards for those changes** | As agreed on 16 December (13:42): the switch or creation option kept, and the pinned results shown unchanged with the new rules off. | Q-b5e |
| **Staff wages (UI21)** | The highest grade employed in the week sets that week's wage. Approved. | Q-b5e |
| **Youth coach (UI21)** | Still open. You want a time-weighted benefit, in proportion to how long each grade was employed. I owe you a proposal before that part is built. | Proposal before Q-b5e |
| **Q14** | Closed. No stored mark for a learned second position. The safe fallback stays. | Done |
| **UI11** | The format is agreed: 38 ▲15, under SK / POT, with the legend. | Done |
| **How to play** | Its remaining advice wording is for the closeout. No further search for wording. | Q-b5f |

## 6. Work in progress and checkpoints

As you asked, work is now pushed in small steps, and each step says which it is.

* **A work-in-progress commit** begins "WORK IN PROGRESS (not a checkpoint)". Six of them carry this work: `210794f`, `51c1b05`, `795237b`, `ea3ca58`, `e82b442`, `1befb25`.
* **A checkpoint** is named as one only when its full regression has run and is recorded. The commit that adds this note is the checkpoint for the completed Q-b5a. The code it describes is as at `1befb25`, which is the commit the regression ran on; nothing but documents and kept output was added after it.
* **Approved** is a third state, and yours to give.

## 7. The files

| File | What it is |
|---|---|
| `soccer-manager-91.html` | The customer game, `1.8.0-matchday-qb5a2`. The one to review. |
| `soccer-manager-91-dev.html` | The development file: the same game with the review and measuring tools. Its saved games are kept apart, and it sends nothing. |
| `soccer-manager-91-subs-preview.html` | The rules-on preview. |

All three are built from the commit the regression ran on.

## 8. What happens next

1. **Your visual review** of this build, and your formal approval of Q-b5a if you are content.
2. **Then Q-b5b,** financial management (UI16 and UI17). It starts with the proposed layouts of the forecast and the weekly statement at phone size, before anything is built. They will show the 52-week wage bill with the summer payment set out on its own, the forecast closing balance, the estimated time to the overdraft limit, and operating performance kept apart from cash movements.
3. **The youth coach proposal** comes to you before Q-b5e.

The estimate stands: twelve working days for Q-b5, and the half day you approved for Home crowds.
