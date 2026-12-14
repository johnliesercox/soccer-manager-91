# Stage Q, checkpoint Q-b3: spectacular moments at the frequencies John approved

**Closed by John on 14 December 2026, 16:56** (`MATCHDAY-STAGE-Q-B3-B4-CLOSEOUT.md`): option B kept at the current frequencies, every diving header, overhead kick, bicycle kick and chip shown, a second overhead kick allowed within the limit of two moments. The report below is as it was written for his review.

14 December 2026. Build `1.8.0-matchday-qb3`, checkpoint commit `5bab9b8` on branch `milestone-4-matchday`. For John's visual assessment, together with Q-b4, which follows it behind its own switch. Nothing is merged, deployed or tagged. Every earlier checkpoint is kept as it was. No artwork was made.

The measurements John asked to see before any change, the three choices put to him and his answers are in `MATCHDAY-STAGE-Q-B3-MEASURES.md`. This report is what was built on that approval, and what it measures on the finished build.

Every figure here was measured on the final code. "A club's season" is every match one club plays in one season, league and cups, about 34 matches. "The five worlds" are whole seasons of worlds 4242, 1717, 2468, 3131 and 9090 with substitution rules off: 320 club seasons, 6,025 matches. "Rules on" is whole seasons of worlds 4242 and 1717 with substitution rules on: 128 club seasons, 2,410 matches.

## 0. In short

* **The frequencies are the ones you chose** ("B: about 8 and 4 to 5"), with rules off, in the game as it is played:

| In one club's season | Before Q-b3 | You approved (as measured for the choice) | Built |
|---|---|---|---|
| Diving headers: attempts | 3.6 | 7.9 | **8.0** (middle season 8; from 0 to 18; a tenth of seasons 5 or fewer, a tenth 12 or more) |
| Diving headers: goals | 1.7 | 3.5 | **3.5** |
| Overhead and bicycle kicks: attempts | 1.5 | 4.4 | **4.5** (middle season 4; from 0 to 13; a tenth 2 or fewer, a tenth 7 or more) |
| Seasons with no overhead or bicycle kick | 19% | 1% | **under 1%** (2 of 320) |
| Overhead and bicycle kicks: goals | 0.1 | 0.6 | **0.7** |
| Seasons with no such goal | 86% | 52% | **51%** |
| Chips over the goalkeeper: attempts | 7.1 | 7.1 (not changed) | **7.1** |
| The goalkeeper's spectacular saves | 10.1 | 9.0 | **9.2** |
| Matches with one of these finishes | 13% | 26% | **25%** |
| Matches with two | 1% | 5% | **6%** |

* **Every one of them is shown,** whatever came of it ("Yes, always show them"): all 1,403 diving headers, all 796 overhead and bicycle kicks and all 1,244 chips in the five worlds, and all 1,144 with rules on. Before, 3.8 of a season's 7.1 chips were shown; now all of them are.
* **The limits are as you set them** ("Allow a second overhead kick"): at most two spectacular moments in a match, and both may be overhead or bicycle kicks. In 8,435 matches measured, no match has a third moment or a third overhead kick. With substitution rules on, the limit now holds for the whole match; before, it was kept for each half and one match in two hundred had three or four.
* **The record is untouched.** No attempt, goal, scorer, save or statistic changes. The same match gives the same record with the switch on and off, and a permanent test holds it.
* **With the Q-b3 switch off the build is the Q-b2 build exactly:** every event, every picture, the programme and every commentary line, held by a fingerprint taken before any change.
* **A match takes the same time to watch:** 0.0 to 0.6 seconds longer on average over the six baseline samples (130.2 s against 130.1 s in the first of them).
* **Full regression:** 72 suites on the final code, 69 pass. Two are the known exceptions: the setup-time stopwatch kept for Q-c, and one paint-ahead check on its one sample match (Q25). The third is a stopwatch in `test-style.js` that read slow while I had other work running on the same machine; run alone on the same code it passes, and read in turn against the Q-b2 build it is the same (section 5).
* **Performance and memory:** monitored, not optimised. Scene construction is the Q-b2 build's to within the machine's spread (733 ms against 719 ms, on a machine about a third slower today than last night). Frame pacing unslowed is as it was; six times slowed it read just inside the provisional limit, as did Q-b2 in the same hour, and I have recorded that for Q-c. No pictures were added and the game file is 5 KB larger (section 7).
* **Four things I want you to know** (section 6): a claim in my Q-b2 report was too strong, and the gap behind it is closed here; a naming mistake of mine in Q-b2 is corrected here; two existing tests were changed, each for something you approved; and with substitution rules on the frequencies run lower than with them off, as they did when you chose.

## 1. What to look at

Three playable offline files come with this report:

* `sm91-1.8.0-matchday-qb3.html`: the standard game, substitution rules off.
* `sm91-1.8.0-matchday-qb3-rules-on-preview.html`: the same with substitution rules on.
* `sm91-1.8.0-matchday-qb3-comparison.html`: the comparison build, which also carries the earlier stride pictures.

On Home, the **Development build** card has a new button in the Q-b2 row: **Q-b3 spectacular moments on / off (show Q-b2)**. Off gives the Q-b2 build: its frequencies, its limit of one overhead kick a match, and its choice of what to show. It applies to matches not yet played to the screen. The pace buttons and the Q-b2 switch are as they were.

One of these finishes now comes about once in three matches, so a handful of matches should show you a diving header or two and, with a little luck, an overhead kick. They use the existing pictures.

## 2. What was built

All of it is behind one development switch (`MD.STYLE.qb3`).

1. **The shares.** Of headers within 13 m of goal that come from a cross or a pass, 40% are met diving (17% before). Of volleys within 16 m with the ball coming across the man, 50% are met overhead (20% before); when the record makes the attempt a goal, 60% of that (35% before). The conditions for each finish are unchanged, and so is the chip's share (22%).
2. **The limits.** Two spectacular moments a match, shared with the goalkeeper's spectacular saves, as before. Both may now be overhead or bicycle kicks. With substitution rules on, a match is built a half at a time; the second half is now told what the first half held, so the limits are the match's.
3. **What is shown.** A chance that holds a diving header, an overhead kick, a bicycle kick or a chip is marked as one that must not be missed, and the reason given for the highlight says "a spectacular attempt".
4. **Nothing else.** The engine's result, every official statistic and every attempt are as they were. Which picture an attempt is drawn in is the only thing that changes.

## 3. The frequencies, measured on the build

The measuring tool is `tools/qb3-spectacular.js`. It plays whole seasons and counts, for every club, what its matches hold. Its outputs for this build are `tools/reference/qb3-built-*.txt`; the baseline tool's are `tools/reference/qb3-baseline-*.txt`.

### 3.1 Rules off: the five worlds

The table in section 0 is the average of 320 club seasons. World by world:

| World | Diving headers a season | Overhead and bicycle kicks a season | Most moments in any match | Most overhead or bicycle kicks in any match |
|---|---|---|---|---|
| 4242 | 7.8 | 5.0 | 2 | 2 |
| 1717 | 7.8 | 4.7 | 2 | 2 |
| 2468 | 8.1 | 4.4 | 2 | 2 |
| 3131 | 8.9 | 4.4 | 2 | 2 |
| 9090 (independent) | 7.5 | 4.1 | 2 | 2 |
| All five | 8.0 | 4.5 | 2 | 2 |

What became of them, over the 6,025 matches:

| | Attempts | Goals | Saved | Missed | Woodwork | Blocked | Shown |
|---|---|---|---|---|---|---|---|
| Diving headers | 1,403 | 621 (44%) | 172 | 427 | 110 | 73 | 1,403 |
| Overhead kicks | 563 | 109 (19%) | 108 | 216 | 59 | 71 | 563 |
| Bicycle kicks | 233 | 15 (6%) | 64 | 108 | 33 | 13 | 233 |
| Chips over the goalkeeper | 1,244 | 598 (48%) | 0 | 596 | 50 | 0 | 1,244 |
| Ordinary volleys, for comparison | 3,533 | 822 (23%) | 585 | 1,382 | 354 | 390 | 3,170 (90%) |

How many a match has: none of the three finishes in 69% of matches, one in 25%, two in 6%, never three. Counting the goalkeeper's spectacular saves as well: none in 52%, one in 32%, two in 16%, never three.

The limit of two now does a little more than it did: it turns away 122 of 5,397 opportunities (2.3%; 61 before). The share still decides nearly all of them.

**The goalkeeper's spectacular saves fall a little,** from 10.1 to 9.2 a club's season, because they share the limit of two and the finishes are placed first. That was in the figures you chose from (9.0).

### 3.2 Rules on

With substitution rules on there are fewer of each, as there were before the change and in the figures you chose from (6.8 and 3.6):

| In one club's season | Before Q-b3 | Built |
|---|---|---|
| Diving headers | 2.9 | **6.5** |
| Overhead and bicycle kicks | 1.2 | **3.5** |
| Chips | 6.0 (3.6 shown) | **6.0, all shown** |
| Matches with three or four spectacular moments | 13 of 2,410 | **none** |

All 1,144 of them are shown. I have not tuned rules-on separately: the standard game has the rules off, the conditions are the same, and matches with the rules on simply hold fewer suitable headers and volleys. If you want the rules-on figures brought up to the standard game's, that is a separate tuning and I would ask first.

### 3.3 The tool is checked against the game

The tool repeats the game's own conditions and reports how many finishes the game drew that the tool would not have called an opportunity. In the seven seasons that is 3 of 4,587, one each in three of the seasons, as it was before the tuning. The two looked at then were shots the goalkeeper tips round a post, whose line is re-drawn after the finish is chosen (recorded in the measures document).

## 4. The record, and the comparison with Q-b2

* **The same record on and off.** `test-spectacular.js` plays the same matches with the switch on and off and compares every official event and every attempt: who, when, from where, to where, and what came of it. They are identical. Only the picture an attempt is drawn in differs.
* **Off is Q-b2.** With the switch off, 12 matches give the fingerprint taken at the Q-b2 checkpoint before any Q-b3 change: every event, every player and the ball every quarter second, the programme, every commentary line. With the Q-b2 switch off as well, the build is still the Q-b1 closing build, by its own fingerprint.
* **Time to watch,** from the baseline tool on the same six samples as Q-b2:

| Sample (60 matches each) | Q-b2 | Q-b3 |
|---|---|---|
| World 4242, rules off | 130.1 s | 130.2 s |
| World 1717, rules off | 134.3 s | 134.3 s |
| World 2468, rules off | 139.2 s | 139.4 s |
| World 4242, rules on | 140.2 s | 140.8 s |
| World 9090, rules off (independent) | 135.9 s | 136.2 s |
| World 9090, rules on (independent) | 144.9 s | 145.0 s |

The number of highlights a match is unchanged to the first decimal place in four of the six samples, and a tenth of a highlight more in the other two (11.6 to 11.7, and 13.3 to 13.4).

## 5. Safeguards and the full regression

The full regression was run on the final Q-b3 code in a clean copy of the repository: **72 suites (the 71 there were and the new one), 69 pass.** The three that do not:

* `test-phase25.js`, the setup-time stopwatch: the known exception kept for Q-c, as at every checkpoint since Q-b1 (section 7 has the readings).
* `test-ahead.js`: the same one check on its one sample match as at Q-b2 (Q25 in the backlog). Two frames of 2,950 painted more than one ground tile and the worst painted four; the limit is three. Unchanged by Q-b3.
* `test-style.js`: one stopwatch check, which asks that a match's timeline builds in under 25 ms when a team's style of play is applied. In the regression it read 45.1 ms. That was my doing: I was running picture and measuring jobs for Q-b4 on the same two-core machine while that suite ran, and it took three times as long as usual (627 s against 199 s at Q-b2). Run alone on the same code afterwards, the suite passes all 91 checks (22.1 ms). Read in turn on a quiet machine, five times each, the Q-b2 build gave 23.5, 20.1, 21.4, 18.8 and 21.0 ms and this build 23.0, 18.8, 21.8, 22.2 and 22.6 ms: the same. The readings are `tools/reference/qb3-style-stopwatch.txt`. The check has little room on this machine (it read 22.0 ms in the Q-b2 regression), which I have added to the testing backlog; I have not changed it.

Everything else passes with its thresholds as they were: movement and natural movement, contact, camera, replays, saved games, match records, substitutions, set pieces, incidents, the programme, the passages and the rest. The suites that time themselves were run alone at the end, as before.

### 5.1 Existing tests that were changed

Two, each with its reason and your words written into the test.

| Suite | What changed | Why |
|---|---|---|
| `test-finish.js` | Its "how often" section is now run twice over the same 1,000 matches. With Q-b3 off, the four original checks are asked exactly as they were. With Q-b3 on, the approved bands are asked instead: 6.5 to 9.5 diving headers and 3.5 to 5.5 overhead or bicycle kicks in 34 matches, goals from an overhead kick no more than one match in thirty and no more than a quarter of the attempts, never more than two overhead kicks or two moments in a match | "B: about 8 and 4 to 5"; "Allow a second overhead kick" |
| `test-goalkeeping.js` | Its check of the limit allows two overhead kicks in a match when Q-b3 is on, one when it is off | "Allow a second overhead kick" |

No threshold was relaxed to pass a feature.

### 5.2 New suite

`test-spectacular.js` (15 checks): the record identical with the switch on and off; the frequencies in a club's season within the approved bands in a world nothing was tuned on (6161); the limits in every match with rules off and with rules on; the first half of a rules-on match exactly as when it is built alone; every diving header, overhead kick, bicycle kick and chip in a highlight; the switch off giving the old frequencies; and the Q-b2 fingerprint.

## 6. What I want you to know

### 6.1 A claim in my Q-b2 report was too strong

I wrote that "no chance worth showing is left out in any of the 360 matches measured". That was measured over the chances the programme was choosing between. It did not count a chance that falls just before something that must be shown anyway, such as the last seconds before the final whistle: those were ruled out before the choosing began, on the reasoning that the mandatory moment's own highlight would cover them. It does not always. Looking for it in three whole seasons, a chance that should not be missed was left out 0, 3 and 1 times in 1,205 matches: about one match in a thousand. I found it because one chip in 1,281 spectacular attempts was not shown, at 89:47.

With Q-b3 on, such a chance is kept as a candidate unless the mandatory highlight really does contain it, and all of them are shown. With Q-b3 off the Q-b2 behaviour is left as it was, because the switch has to give the Q-b2 build exactly.

### 6.2 A naming mistake of mine in Q-b2

Q-b2 gave a chance a small bonus when it held a chip, a bicycle kick or a diving header. I wrote the diving header's name wrongly in that one place, so diving headers never received it. Nothing else was affected, and no test caught it because the bonus was small. It is corrected under Q-b3, where it no longer matters much (every such chance is now a must), and left alone with Q-b3 off for the same reason as above.

### 6.3 Rules on runs lower than rules off

Section 3.2. It did before, and the figures you chose from said so (6.8 and 3.6 a season). I have not tuned it separately.

### 6.4 Chips are seen twice as often, though no more are taken

The chip's share is unchanged at 22% and there are 7.1 in a club's season as before. But only 3.8 of them used to be shown, and now all are. If chips over the goalkeeper begin to feel too common when you watch, the share is the thing to turn down, and I would ask first.

## 7. Performance and memory

No optimisation was done, and no threshold or provisional target was changed.

Three builds were measured in turn after the full regression had finished, with nothing else running: the Q-a closing build (`1.8.0-qa3`), the Q-b2 checkpoint (`1.8.0-matchday-qb2`) and this build. **The machine was about a third slower today than last night** (the Q-b2 build read 503 to 563 ms for a scene then and 618 to 804 ms now; the Q-a build 357 to 424 ms then and 468 to 579 ms now), so compare across a row, not with the Q-b2 report's numbers.

| Measure | Q-a closing build | Q-b2 | Q-b3 |
|---|---|---|---|
| Scene build, `test-phase25.js` (two rounds in turn, then two in the opposite order) | 579, 554, 499, 468 ms | 788, 804, 664, 618 ms | 774, 788, 683, 686 ms |
| Stand-in, unslowed: whole-match setup, rules off | not run | 659 ms | 814 ms |
| Stand-in, unslowed: first half / second half setup, rules on | | 368 / 702 ms | 405 / 569 ms |
| Stand-in, unslowed: frames a second (first / second half) | | 59.9 / 59.7 | 59.9 / 59.7 |
| Stand-in, unslowed: frames slower than 30 a second | | 0.1% / 0.1% | 0.1% / 0.1% |
| Stand-in, six times slowed: whole-match setup, rules off | | 3,904 ms | 3,671 ms |
| Stand-in, six times slowed: first half / second half setup, rules on | | 2,275 / 5,382 ms | 2,424 / 4,416 ms |
| Stand-in, six times slowed: frames a second | | 53.2 / 55.1 | 54.3 / 53.6 |
| Stand-in, six times slowed: the slowest 1% of frames | | 33.4 / 33.4 ms | 33.5 / 33.4 ms |
| Stand-in, six times slowed: frames slower than 30 a second | | 0.8% / 0.5% (27 of 3,194; 17 of 3,309) | 1.0% / 0.8% (31 of 3,256; 26 of 3,219) |
| Memory as Chrome reports it (unslowed / slowed) | | 110.6 / 110.6 MB | 104 / 117.3 MB |
| Stand-in calibration (unslowed / slowed) | | 79.3 / 525.1 ms | 68.1 / 428.5 ms |
| Player pictures at each size | 8,600 | 11,768 | 11,768 |
| Picture sheets, three sizes together | 6.05 MB | 8.14 MB | 8.14 MB |
| The game file | 13.11 MB | 16.18 MB | 16.18 MB (5 KB more) |

What it says:

* **Scene construction is the Q-b2 build's.** On the four-round averages it is 525 ms for Q-a, 719 ms for Q-b2 and 733 ms for this build: 2% between the last two, inside the spread of a single build today (618 to 804 ms). Q-b3 changes which picture an attempt is drawn in and which chances are kept; it adds no work to building a scene. The increase over Q-a that you called substantial stands as it was (37 to 40% today), recorded under Q17.
* **Frame pacing, unslowed,** is as it was: 60 frames a second to within a third of a frame, one frame in a thousand slower than 30 a second.
* **Frame pacing, six times slowed, is close to the provisional limit, for both builds.** Frames slower than 30 a second read 1.0% and 0.8% of the two halves for this build (31 of 3,256 is 0.95%) and 0.8% and 0.5% for Q-b2 in the same hour; the limit is 1%. Last night the Q-b2 build read 0.5% and 0.5%. Nothing in Q-b3 runs while a frame is drawn (its changes are made before a match is shown), and the stand-in's own calibration moved between 429 and 525 ms during these runs, so I read the difference as the machine and not the build. But on one run each I cannot prove that, and it is near the limit, so it is recorded under Q17 for Q-c and not claimed either way.
* **The stand-in's setup figures** move with the machine as they did last night (its calibration read 68 to 79 ms unslowed). Six times slowed, this build's are at or under Q-b2's in two of three.
* **Memory** as Chrome reports it read 104 and 117.3 MB for this build and 110.6 MB twice for Q-b2. The measure moves in steps of several megabytes between runs of one build; the two builds carry the same pictures.
* **Artwork:** none added. The same 11,768 pictures a size and the same sheets.
* **The game file** is 16.18 MB, 5 KB more than Q-b2: all of it code.
* **Paint-ahead:** the one failing check is unchanged (Q25).

The readings are `tools/reference/qb3-scene-build.txt` and `tools/reference/qb3-standin-*.txt`.

## 8. For your decision

Nothing is needed to carry on: Q-b4 follows behind its own switch, as you approved, and is reported separately. When you have watched this build, the things you may want to change are:

1. **The frequencies**, if eight diving headers and four or five overhead kicks a season feel like too many or too few on the screen.
2. **Chips** (section 6.4), if all 7.1 a season being shown is too many.
3. **Rules on** (section 6.3), if you want it brought up to the standard game's frequencies.
