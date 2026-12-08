# Milestone 4, Stage S: the S-b closeout (the late equaliser and match fatigue)

Prepared 8 December 2026 for John's review, answering his message of 09:34 (recorded in his words at the end of this report). It covers the two open decisions only: what replaces today's fixed-chance late equaliser in the rules-on engine, and how much match fatigue counts. Nothing else in the engine is reopened.

**The S-b checkpoint stays commit `39c103a`, build `1.8.0-matchday3n`.** S-c is not started. The substitution rules stay off in the game. Nothing is merged, deployed or tagged.

**S-b is closed (section 9).** John approved both recommendations on 8 December 2026 at 13:44 (his message is at the end). The rules-on engine now has no late equaliser and a match fatigue effect of 0.15, the alternatives that were measured but not chosen have been taken out, and the closing build is `1.8.0-matchday3o`. Its results match the approved findings number for number. The original S-b checkpoint, commit `39c103a` and build `1.8.0-matchday3n`, is preserved. Sections 1 to 8 are the closeout report as John reviewed it.

## 1. In short

* **Late equaliser: remove it, with no replacement.**
  * Without it, goals come only from the minute-by-minute play: the score, the time left, the two sides' strengths, fatigue, substitutions and tactics.
  * A lead of one goal at 75 minutes is then held to a win 85.8% of the time instead of 79.2%, and protecting it works: a defender for a forward at 75 lifts that to 87.1%.
  * Draws fall from 25.9% to 22.3%.
  * The strength-dependent version keeps most of the draws, but it is still a goal awarded after the play.
  * Building the late push into the ordinary minutes adds nothing worth having: about the same draws, slower, and it takes decisions away from the managers.
* **Match fatigue: 0.15.**
  * It nearly doubles what a fresh like-for-like substitute is worth, and lowers the ability a substitute needs to make the change pay from about 92% to about 89% of the tired man.
  * It costs 0.9% of goals and leaves weekly fitness, training and injuries untouched.
  * 0.20 would make a fresh substitute worth three to four times as much as now, but leaves a midfielder at 80% of himself at full time and 73% after extra time, and costs another 0.9% of goals.
* **The two together** (main sample of 200 seasons, and an independent sample to check it):
  * goals 3.8% below today's (3.5% on the independent sample);
  * draws 22.5% (22.7%), home wins 49.0%, away wins 28.5%;
  * injuries level;
  * sensible decisions worth +0.039 points a match against none.
  * This is outside the bands we set for goals and draws, for the reasons in section 4, and I have not adjusted anything else to bring it back.

## 2. The late equaliser (John's section 3)

Five ways of handling the end of a match, each measured over 220,000 matches with everything else on (fatigue at 0.11), the same seeds for each:

* **Fixed:** today's rule (a side one behind at 90 equalises in stoppage time one time in ten).
* **None:** the rule removed.
* **Strength:** the rule's chance tied to the side behind's own chance of scoring in the 90th minute, as its strength, fatigue, men, changes and the leader's defending make it then.
* **Chase:** no rule; in the last ten minutes a side one behind attacks.
* **Game state:** no rule; in the last ten minutes a side one behind attacks and a side one ahead defends.

The last two put the late game into the ordinary minutes.

| | Today's engine | Fixed | None | Strength | Chase | Game state |
|---|---|---|---|---|---|---|
| Goals a match | 2.771 | 2.732 | 2.691 | 2.726 | 2.700 | 2.689 |
| Home / draw / away | 47.3 / 26.0 / 26.8 | 47.0 / 25.9 / 27.1 | 49.1 / **22.3** / 28.6 | 47.5 / 25.4 / 27.1 | 49.0 / 22.5 / 28.5 | 49.3 / 22.1 / 28.6 |
| Goals in the 90th minute (share of all goals; any other minute about 1.1%) | | **2.48%** | 1.09% | 2.28% | 1.13% | 1.07% |
| Goals in minutes 76-80 / 81-85 / 86-89 | | 5.5 / 5.5 / 4.4% | 5.6 / 5.5 / 4.4% | 5.5 / 5.5 / 4.3% | 5.5 / 5.7 / 4.5% | 5.6 / 5.4 / 4.4% |
| Late equalisers a match (after 75 minutes) | | 0.115 | 0.078 | 0.111 | 0.080 | 0.076 |
| Late winning goals a match (after 75, never pegged back) | | 0.090 | 0.099 | 0.092 | 0.099 | 0.099 |
| A one-goal lead at 75 held to a win | | 79.2% | **85.8%** | 80.1% | 85.4% | 86.0% |
| ... when the side behind is the stronger / the weaker | | 74.8 / 82.0% | 81.4 / 88.6% | 73.9 / 84.0% | 81.1 / 88.1% | 81.7 / 88.8% |
| ... when the leader is down to ten | | 77.1% | 83.0% | 76.2% | 82.9% | 83.2% |
| Engine time a season | 0.21 s | 2.10 s | 2.14 s | 2.29 s | 2.48 s | 3.03 s |

**Protecting a lead.** The same matches are played twice from the same numbers, with the leading side's manager otherwise taking no action (30,000 matches, `tools/subs-late.js`).

| | Fixed | None | Strength | Chase | Game state |
|---|---|---|---|---|---|
| **One up at 75: a defender on for a forward** (4,622 matches) | | | | | |
| Lead won, without / with the change | 79.4 / 80.8% | 85.4 / **87.1%** | 80.0 / 82.1% | 85.0 / 86.7% | 86.4 / 87.9% |
| Equaliser conceded, without / with | 22.4 / 20.8% | 16.6 / **14.7%** | 21.9 / 19.5% | 17.0 / 15.1% | 15.5 / 13.8% |
| Actual points, without / with | 2.574 / 2.605 | 2.691 / 2.730 | 2.585 / 2.632 | 2.684 / 2.722 | 2.712 / 2.746 |
| **One up at half-time: sit deeper** (7,588 matches) | | | | | |
| Lead won, without / with | 72.0 / 73.0% | 75.2 / **76.5%** | 72.0 / 73.7% | 75.3 / 76.5% | 75.9 / 76.5% |

Expected points from the moment of the decision rise by +0.027 at 75 minutes and +0.032 at half-time in every version (+0.029 with game state). Those figures come from each match's own minute-by-minute chances, which leave out the fixed rule's extra draw; the actual points include it.

**What the measurements say:**

* **Removing the rule** makes goals depend only on the play. The 90th minute falls back to an ordinary minute's share, leads are held more often, and a defensive change works against everything that happens after it (it lowers the chance of an equaliser from 16.6% to 14.7%). Team strength and dismissals carry through: a lead is held less often against a stronger side (81.4% against 88.6%) and by a side down to ten (83.0%). The cost is 3.6 points of draws (25.9% to 22.3%), turned mostly into wins for the side ahead at 90, which is more often the home side. Goals fall 1.5%, the rule's own goals.
* **The strength-dependent version** responds to the match, so protecting a lead now lowers its chance too (equalisers conceded 21.9% to 19.5%), and it keeps most of the draws (25.4%). But it is still a goal awarded after the minute's play, it still heaps goals on the 90th minute (2.28%), and a leader holds on less often than with no rule at all. That is what John said he does not want.
* **The late game in the ordinary minutes.** A side behind pushing on (chase) and a side ahead sitting back (game state) do not bring the draws back: 22.5% and 22.1%, because attacking also lets the leader score and defending also protects the lead. Game state also costs 40% more engine time, because strengths are worked out every minute at the end. And it makes the defending automatic, when it should be the manager's choice. The managers already do both: the computer managers' attacking changes when behind, their defensive changes when ahead and their weighed half-time plans are all part of the "none" figures.

**My recommendation: remove the fixed-chance late equaliser from the rules-on engine, with no replacement.** It is what John asked for: goals arise from the match, and the late game is shaped by the managers' decisions, the score, the time and the teams. A replacement is only needed to hold the draw rate at the old engine's figure, which John has said is not the aim. Today's engine (rules off) keeps its rule, untouched.

## 3. Match fatigue: 0.11, 0.15 and 0.20 (John's section 4)

Everything else on, with today's late equaliser so that only fatigue moves. 220,000 matches a setting, and 33,000 for the substitution trade-off.

| | 0.11 (now) | 0.15 | 0.20 |
|---|---|---|---|
| **A fresh substitute** | | | |
| Gain from a like-for-like change of equals at 60 minutes (expected points) | +0.002 | +0.004 | +0.007 to +0.010 |
| Ability a substitute needs, against the tired man, for the change at 60 to pay | about 92% | about 89% | about 87% |
| Substitute at 85-92% of the tired man, change at 60 | -0.006 | -0.004 | 0.000 |
| Substitute under 85%, change at 60 | -0.029 | -0.025 | -0.021 |
| Same at 75 minutes, substitute at 92-100% | +0.003 | +0.005 | +0.009 |
| **What a man is worth at full time** (starting fitness 90, balanced plan) | | | |
| Goalkeeper / defender / midfielder / forward | 96 / 91 / 89 / 90% | 95 / 87 / 85 / 86% | 93 / 83 / 80 / 82% |
| Midfielder pressing high / low | 87 / 91% | 83 / 87% | 77 / 83% |
| Midfielder who started at 70 fitness (on top of the weekly fitness effect) | 87% | 82% | 76% |
| Midfielder after extra time (120 minutes) | 85% | 80% | 73% |
| In the matches, starters at full time (average) | 89 to 96% | 86 to 95% | 81 to 93% |
| **Injuries and knocks** | | | |
| Injuries per 1,000 minutes: fresh / tiring / tired; after a knock | 0.23 / 0.29 / 0.36; 0.82 | 0.23 / 0.30 / 0.37; 0.82 | 0.22 / 0.30 / 0.37; 0.82 |
| Knocks a match; injuries a match | 0.44; 0.573 | 0.44; 0.573 | 0.44; 0.568 |
| **Goals and results** | | | |
| Goals a match, fatigue on its own (neutral engine 2.767) | 2.727 | 2.715 | 2.691 |
| Goals a match, everything on | 2.732 | 2.708 | 2.685 |
| Home / draw / away, everything on | 47.0 / 25.9 / 27.1 | 46.8 / 26.1 / 27.0 | 46.7 / 26.4 / 26.9 |
| **Computer managers** | | | |
| Changes a side a match; sides making none | 0.96; 24.5% | 0.98; 23.8% | 0.99; 23.1% |
| Changes at half-time (share) | 10.0% | 10.6% | 11.7% |
| Changes after the hour (share) | 58.7% | 58.4% | 57.8% |

**What does not change, by design:** the fatigue effect changes what a tired man is worth, not how tired he gets. So fatigue itself, the fitness he spends (in proportion to his minutes, a full match still costing what it always has), the weekly fitness, training and recovery, and the injury and knock rates (which follow fatigue, not its effect) are the same at every setting. The five-season check of S-b (first-team fitness 93.8 against 93.1 with the rules off; skill and injuries level) holds for each.

**What changes:** fresh men matter more; tired men, players who started unfit, high-pressing sides and extra time all cost more; computer managers make slightly more changes (more of them at half-time, as tired men become worth relieving); and goals fall a little, because the keeper, who tires least, is part of every defence.

**My recommendation: 0.15.** The value of fresh legs nearly doubles, and a substitute no longer needs to be almost as good as the man he replaces. Ability still comes first: below about 89% the change costs points, and below 85% it clearly does. Substitutions stay modest: the gain from sensible decisions against none is +0.039 points a match with 0.15 and the late equaliser removed, against +0.030 now. At 0.20, a midfielder is down to 80% of himself at full time and 73% after extra time; that seems more than a 1990s match would show, and it takes another 0.9% off goals.

## 4. The two together (John's section 4, last part)

**The recommended configuration: match fatigue 0.15, no late equaliser.** Main sample: 100 games of two seasons, the same seeds as every S-b figure. Independent sample: 100 further games of two seasons (seeds S-b never used), to check a configuration chosen by measurement, as John asked.

| | Today's engine | Recommended | Independent: today's engine | Independent: recommended | For comparison: 0.20, no late equaliser |
|---|---|---|---|---|---|
| Matches | 220,184 | 220,134 | 220,110 | 220,109 | 220,122 |
| Goals a match | 2.771 | **2.667 (-3.8%)** | 2.758 | **2.662 (-3.5%)** | 2.639 (-4.8%) |
| Home / draw / away | 47.3 / 26.0 / 26.8 | **49.0 / 22.5 / 28.5** | 47.1 / 26.2 / 26.6 | **49.0 / 22.7 / 28.3** | 48.7 / 22.9 / 28.4 |
| Injuries a match | 0.571 | 0.569 | 0.569 | 0.570 | 0.567 |
| Goals in the 90th minute (share) | 1.1% | 1.09% | 1.1% | 1.1% | 1.07% |
| Late equalisers / late winning goals a match | | 0.077 / 0.098 | | | 0.076 / 0.096 |
| One-goal lead at 75 held | | 85.9% (stronger opponent 81.6%, weaker 88.6%, down to ten 83.3%) | | | 85.9% |
| Changes a side; sides making none | 0 | 0.98; 23.8% | 0 | 0.97; 24.0% | 0.99; 23.2% |
| Engine time a season | 0.21 s | 2.42 s | 0.24 s | 2.63 s | 2.32 s |

**Protecting a lead** with the recommended configuration (30,000 matches): one up at 75, a defender for a forward lifts the chance of winning from 85.4% to 87.1% and cuts equalisers conceded from 16.5% to 14.6% (+0.028 expected points). Sitting deeper when one up at half-time: +0.033. **Sensible decisions against none:** +0.039 points a match (standard error 0.004), about 1.8 points a season.

**Against the acceptance bands, and why it falls outside.** Goals are 3.8% below today's (band 2%), draws 3.5 points lower (band 1.5), home and away wins each 1.7 points higher (band 1.5). Injuries are level (band 5%). The independent sample agrees within a few tenths. Where the goals go, step by step from today's 2.771:

| Step | Goals a match | Change |
|---|---|---|
| The minute-by-minute engine itself | 2.767 | -0.2% |
| + fatigue at 0.11, injuries and knocks, red cards, computer managers (S-b) | 2.732 | -1.3% |
| - the fixed late equaliser (its own goals: 3.8% of matches, one each) | 2.691 | -1.5% |
| fatigue 0.11 to 0.15 (tired attacks against a keeper who tires least) | 2.667 | -0.9% |

The draws are almost entirely the late equaliser: it made 3.6 points of them. Without it, those matches end as wins for the side ahead at 90 minutes, which is more often the home side. Nothing else in the engine has been changed to win any of this back, as John asked. If he wants more goals or draws, that would be a deliberate balance decision of its own (the strengths of attack against defence, or home advantage), not a side effect of these two.

## 5. The other approvals of 09:34

* **Goalkeeping closed;** the 1.7 m from the keeper is kept.
* **Computer managers approved** as they are (0.96 changes a side, about a quarter making none, most after the hour, no ratings, the modest advantage of sensible decisions). The safeguards stay: no knowledge of future events or private opposition information, and equal treatment of equivalent human and computer decisions (`test-subs-ai.js`).
* **Yellow cards approved:** a booking and then a straight red in the same match, and cards in extra time, both kept.
* **The forwards' share:** no change to the scorer rules.
* **Red cards and the five-minute strength calculation approved** as they are. Changes of men, dismissals, injuries and tactics take effect from the next minute; only fatigue's gradual effect waits for the five-minute step.
* **Performance:** engine time a season with the recommended configuration is 2.4 to 2.6 seconds on the test machine (rules off 0.2). Stage Q item Q6 stays open, to be watched through S-c and S-d, on the phone and in weeks with several competitions and human managers.

## 6. When John agrees: closing S-b

1. Set the rules-on defaults: `CFG.SUBS.FATIGUE.EFFECT` 0.15, and the late equaliser removed from the rules-on engine. Today's engine (rules off) keeps its own, untouched.
2. Take out the alternatives that were measured but not chosen (the strength-dependent equaliser and the two late-push experiments), so the engine holds only what plays.
3. Rebuild under a new label, run the rules-off fingerprints (identical), the Stage S suites and the full regression, and record the closed S-b checkpoint.

If John prefers another combination, it is the same two settings.

## 7. Regression

All 54 suites, from a clean copy installed with `npm ci`, with the rules off in the game and the new measurement switches off:

* **52 pass,** including `test-subs-off.js` (the rules-off fingerprints identical), `test-presentation-only.js`, `test-match-records.js`, `test-save-variety.js`, `test-subs-engine.js` and `test-subs-ai.js`.
* `test-camera.js`: the known 1920 desktop exception, scheduled for Stage D. Unchanged.
* `test-phase25.js`: its stopwatch read 446 ms a match against its 400 ms limit, and 431 to 457 ms on reruns alone. Today's machine is slower: the C2 visual checkpoint `b53c081`, run alternately on the same machine, gave 474 and 426 ms. Nothing in the match viewer has changed since S-b (Stage Q, Q5).

No existing test was changed. The page committed is still the S-b build, `1.8.0-matchday3n`. The closeout added only measurement switches, which are off, so the page is not rebuilt until the configuration is agreed (section 6).

## 8. Tools

`tools/subs-balance.js` gains the late-game variants (`all-latestr`, `all-chase`, `all-gamestate`), `--effect` and `--nolate`, and counts late equalisers, late winning goals and leads held. `tools/subs-late.js` (new) measures protecting a lead, two ways, under each variant. `tools/subs-fatigue.js` takes `--effect`. The engine gains two measurement switches inside the Stage S block, both off: `MECH.late = 'strength'` and `MECH.chase = 'both'`. The list of Stage S engine changes outside its blocks is unchanged, and the rules-off fingerprints are identical.

## 9. S-b closed (John, 8 December 2026, 13:44)

### 9.1 What John decided

* **The late equaliser is removed from the rules-on engine, with no replacement.** Every goal, late equalisers and late winners included, comes from the minute-by-minute play. Protecting a lead stays a manager's decision. The rules-off engine keeps today's late equaliser, so its results stay identical.
* **Match fatigue 0.15.** Match fatigue stays separate from weekly fitness. Training, recovery and injuries are unchanged, and nothing pushes substitutions up artificially.
* **The approved provisional balance baseline for the rules-on engine:**
  * about 2.67 goals a match;
  * home wins 49%, draws 22.5%, away wins 28.5%;
  * injuries at their existing level;
  * sensible decisions worth about 1.8 points over a 46-match season.
  * No compensatory changes to attacking or defensive strength, home advantage, scoring chances or anything else. Balance can be revisited if playtesting finds a genuine concern.
* **Performance:** today's times are acceptable for now. The existing thresholds stay, and the monitoring list is in the Stage Q backlog (Q6).
* **Outstanding exceptions:** the desktop camera exception (Stage D), and the `test-phase25.js` stopwatch, which is kept as an outstanding performance exception with its threshold and test unchanged.

### 9.2 What was changed

**Engine (`engine.js`, inside the Stage S block only):**

* `CFG.SUBS.FATIGUE.EFFECT` is now 0.15 (it was 0.11).
* With the rules on, the late equaliser is gone:
  * the `MECH.late` switch, its 90th-minute draw and the scorer it made;
  * the `late` flag in the match's Stage S record;
  * the two codes it used in the luck hashing.
* The alternatives measured in the closeout and not chosen are gone:
  * the strength-dependent equaliser (`MECH.late = 'strength'`, `LATE_REF`);
  * the late-push experiments (`MECH.chase`).
  * The findings stay in sections 2 to 4 of this report.
* `MECH` now holds only what plays: fatigue, injuries, red cards, substitutions and half-time.
* The rules-off `playMatch` is not touched. It still has its own late equaliser (`LATE_EQUALISER` 0.10).
* The list of Stage S engine changes outside its two blocks is unchanged (19 pairs, `tools/stage-s-edits.py`).

**Tools:**

* `tools/subs-balance.js` loses the late-game variants and `--nolate`. It keeps `--effect` for measurement, and it still counts late equalisers, late winners and leads held. The "late eq" column now reads 0.0% with the rules on, as a check that none comes back.
* `tools/subs-late.js` now studies protecting a lead under the approved engine only.

**One existing test changed, with the reason recorded in the test and here:**

* Section 1 of `test-subs-engine.js` used to check that the rules-on late equaliser came at 90 by a man then on the pitch.
* With the equaliser removed by John's decision, it now checks the opposite: no goal is awarded by it with the rules on (none seen in the sample).
* The rules-off engine's equaliser is still covered by `test-subs-off.js`, whose fingerprints are unchanged.
* Nothing else in any test was changed, and no threshold was touched.

**Build:** `1.8.0-matchday3o` (`ui.html` and `sw.js`). Nothing else in the page changed. The substitution rules stay off in the game (`CFG.SUBS.on = false`).

### 9.3 Verification: the final configuration reproduces the approved findings

The closing engine was run with its own defaults on the same samples as the closeout. Nothing else changed: the luck is hashed from the match, so taking out code that was switched off cannot move a result.

| | approved (closeout) | final engine |
|---|---|---|
| Main sample, seeds 7000 to 7099, 100 games × 2 seasons: matches | 220,134 | 220,134 |
| goals a match | 2.667 | 2.667 |
| home / draw / away | 49.0 / 22.5 / 28.5% | 49.0 / 22.5 / 28.5% |
| injuries a match | 0.569 | 0.569 |
| changes a side (none) | 0.98 (23.8%) | 0.98 (23.8%) |
| late equalisers / late winners a match | 0.077 / 0.098 | 0.077 / 0.098 |
| one-goal lead at 75 held to a win | 85.9% | 85.9% |
| Independent sample (`--first 1000`): goals | 2.662 | 2.662 |
| home / draw / away | 49.0 / 22.7 / 28.3% | 49.0 / 22.7 / 28.3% |
| injuries a match | 0.570 | 0.570 |
| rules off on the same sample: goals, home / draw / away | 2.758, 47.1 / 26.2 / 26.6% | identical |

Number for number, the two result files agree on all of their roughly 7,800 measurements (main sample 7,795; independent sample 7,775). The only differences are the timings. The rules-off results on the independent sample are identical in every measurement.

Protecting a lead, rerun on the final engine (`tools/subs-late.js`, 3,000 matches): a defender for a forward at 75 minutes is still worth about +0.028 expected points, and sitting deeper at half-time about +0.033.

Engine time a season with the rules on: 2.55 and 2.58 seconds in these runs (2.42 and 2.63 in the closeout); rules off 0.25.

### 9.4 Regression

All 54 suites, run on the closing build in a clean copy installed with `npm ci`, with the substitution rules off in the game:

* **52 pass.** These include:
  * `test-subs-off.js`: the rules-off whole-season fingerprints are identical;
  * `test-subs-engine.js` (26 checks, one changed as recorded in 9.2) and `test-subs-ai.js` (13 checks);
  * `test-presentation-only.js` and `test-match-records.js`: the safeguards, unchanged;
  * `test-save-variety.js` and every other suite.
* **`test-camera.js`:** the known 1920 desktop exception, scheduled for Stage D. Unchanged.
* **`test-phase25.js`, the outstanding performance exception:**
  * In the run it read 595 ms a match against its 400 ms limit.
  * Run alone, alternating with the C2 checkpoint `b53c081` on the same machine, the closing build read 563 and 587 ms; `b53c081` read 599 and 639 ms.
  * The test machine was slower this afternoon than in the morning (426 to 474 ms for `b53c081` then). The closing build is no slower than the checkpoint before any Stage S work.
  * As John decided, the threshold stays at 400 ms, the test is unchanged, and the exception stays open (Stage Q, Q5; `TESTING-BACKLOG.md`, section 3).

### 9.5 The closed S-b checkpoint

* **Closed S-b checkpoint:** build `1.8.0-matchday3o`, on the `milestone-4-matchday` branch, in the commit that adds this section.
* **Original S-b checkpoint, preserved:** commit `39c103a`, build `1.8.0-matchday3n`.
* Earlier preserved checkpoints: S-a `d1ad24f`; the C2 visual checkpoint `b53c081` (`1.8.0-matchday3l`).
* S-c is not started and not authorised. No Stage D or Stage Q work has started.
* The substitution rules stay off in the game. Nothing is merged, deployed or tagged.

---

## John's message of 8 December 2026, 09:34 (a focused S-b closeout on the late equaliser and match fatigue), in his words

Thanks for completing S-b and providing the detailed balance report.

I've reviewed the S-b checkpoint, updated S-a report and Stage Q backlog.

I'm happy with the progress, particularly the computer managers' decision-making, the red-card analysis and the separation of match fatigue from weekly fitness.

However, I'd like to settle the remaining balance decisions through a focused S-b closeout before beginning S-c.

### 1. Goalkeeping: Closed

Thank you for providing the revised distribution of goalkeeper saves following the dive correction.

I'm satisfied that the figures reflect the animations actually drawn.

Please retain the existing 1.7 m threshold.

I consider the goalkeeper development and C2 closeout complete. No further work is required in this area.

### 2. Computer managers: Approved

I'm happy with the computer managers' approach to substitutions and tactical decisions.

The fact that the initial approach to reorganising after a dismissal actually made the team's prospects worse demonstrates the value of the balance investigations.

I prefer the new approach of weighing the available tactical options rather than applying rigid assumptions about what a manager should do in particular circumstances.

I'm also comfortable with:

- An average of 0.96 substitutions per team per match.
- Approximately a quarter of teams making no substitutions.
- Most substitutions occurring after the hour.
- Computer managers not directly using player ratings.
- The modest advantage gained by managers who make sensible decisions.

There is no need to increase substitution frequency artificially.

Please retain the safeguards ensuring that computer managers have no knowledge of future events or private opposition information, and that equivalent human and computer decisions receive equivalent treatment.

### 3. Late equaliser rule

The findings confirm my concerns about the existing late equaliser rule.

A manager making sensible defensive substitutions and tactical changes should be able to reduce the likelihood of conceding a late equaliser.

I don't want a fixed probability of conceding a goal after the normal match simulation has finished, regardless of those decisions.

I therefore want to remove the existing fixed-chance mechanism from the new rules-on engine, subject to establishing the most appropriate replacement or accepting the balance implications of removing it altogether.

However, I would challenge the assumption that we necessarily need to preserve the existing draw rate of approximately 26%.

That figure came from the previous engine and isn't automatically the ideal figure for the new engine.

I'd like you to compare:

- Removing the artificial late equaliser completely.
- Your proposed strength-dependent late equaliser mechanism.
- Where practical, incorporating late-match attacking and defensive probabilities into the ordinary minute-by-minute simulation rather than awarding an additional equaliser separately.

I appreciate that you've already investigated a late attacking push and that it only modestly increased the draw rate. I don't want this to become an extensive new development project.

My preference is for goals to arise naturally from the match simulation, with the score, remaining time, team strengths, fatigue, substitutions and tactical decisions influencing what happens.

I'd rather accept a slightly lower draw rate than retain an artificial mechanism purely to reproduce the previous engine's statistics.

Please compare the alternatives in terms of:

- Goals per match.
- Home wins, draws and away wins.
- Goals by minute.
- Late equalisers and winning goals.
- The effectiveness of protecting a lead.
- The impact of team strength and dismissals.

Please provide your recommendation based on the findings.

### 4. Match fatigue

The fatigue study confirms my earlier concern that like-for-like substitutions may have too little influence under the current setting.

I'm comfortable investigating an increase in the fatigue coefficient.

Rather than immediately committing to 0.20, please compare three settings:

- 0.11: Existing setting.
- 0.15: Intermediate setting.
- 0.20: Proposed stronger fatigue effect.

I'd like to understand the effect of each on:

- The value of fresh substitutes.
- The trade-off between player ability and fatigue.
- Different playing positions and pressing intensities.
- Low starting fitness.
- Extra time.
- Injuries and knocks.
- Goals and results.
- Computer substitution decisions.

Please retain the separation between immediate match fatigue and longer-term weekly fitness.

I don't want to change the established training and recovery economy.

My objective is for fatigue to create meaningful managerial decisions without making substitutions excessively powerful.

Please also measure the combined effect of the preferred fatigue setting and the proposed changes to the late equaliser rule.

Both could reduce average goals, so I'd like to assess their combined impact before approving the final configuration.

If the resulting balance falls outside our previous acceptance bands, please explain the difference rather than automatically adjusting other parts of the engine to compensate.

### 5. Yellow cards: Approved

I accept both identified causes of the increase in yellow cards within the neutral engine.

Players should be able to receive a yellow card and subsequently receive a straight red in the same match.

Cards should also be possible during extra time.

Please retain both changes.

I'm also satisfied with the investigation into the proportion of goals scored by forwards. There is no need to adjust the scorer-selection rules.

### 6. Red cards and strength calculations: Approved

I'm happy with the measured effects of red cards at different stages of a match and the ability of managers to mitigate some of the disadvantage through tactical changes.

Please retain the current implementation.

I'm also happy to retain the five-minute strength recalculation, with substitutions, dismissals, injuries and tactical changes taking effect at the appropriate time without waiting for the next five-minute interval.

The negligible difference in results doesn't justify the additional processing cost of recalculating every minute.

### 7. Performance and safeguards

I'm comfortable with the current engine processing times for the time being.

Please continue monitoring performance through S-c and S-d, particularly on mobile devices and during weeks involving multiple competitions and human managers.

The existing performance investigations should remain in the Stage Q backlog.

Please retain all established safeguards, including:

- Identical rules-off fingerprints.
- Immutable first-half records.
- Correct playing time, fatigue and player-event eligibility.
- No knowledge of future events.
- Equivalent treatment of human and computer decisions.
- Existing match records and statistics integrity.
- All existing performance thresholds.

Please use the agreed sample sizes for the final balance comparison, with an independent sample to verify any configuration selected through tuning.

The existing desktop camera exception remains scheduled for Stage D.

### 8. S-b closeout

Please preserve commit `39c103a` and build `1.8.0-matchday3n` as the existing S-b checkpoint.

I'm happy with the computer management implementation and the majority of the balance findings.

Please keep the remaining S-b work focused on the late equaliser and fatigue decisions.

I don't want to reopen other areas of the match engine or introduce additional functionality.

Please provide the final comparative measurements, your recommended configuration and regression results.

Once we've agreed those two remaining decisions, we can formally close S-b and proceed to S-c.

**S-c is not authorised to begin yet.**

I'm keen to move on to the half-time interface, saved-game migration and playable preview, but I think it's important that we settle the underlying match balance first.

### 9. Roadmap and production controls

Our agreed roadmap remains:

1. Complete Stage S.
2. Stage D.
3. Stage Q: Quality assurance, optimisation and final polish.
4. Milestone 5: Commercial release preparation.
5. Milestone 6: Marketing and commercial launch.

The substitution rules should remain switched off in the playable game for now.

Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

Please proceed with the focused S-b balance closeout.

---

## John's message of 8 December 2026, 13:44 (S-b closed: the late equaliser removed with the rules on, match fatigue 0.15, the provisional balance baseline), in his words

Thanks for completing the focused S-b closeout. I've reviewed the comparative measurements, independent verification, regression results and updated Stage Q backlog.

I'm happy with both recommendations and would like to proceed with the following.

### 1. Late equaliser – Approved for removal

Please remove the fixed late equaliser completely from the rules-on engine, with no replacement.

The findings confirm that we don't need an artificial mechanism to maintain the previous draw rate.

My preference remains for all goals, including late equalisers and winning goals, to arise naturally from the minute-by-minute simulation, influenced by team strengths, fatigue, substitutions, tactical decisions and the match situation.

I'm also happy that protecting a lead remains a managerial decision rather than an automatic engine behaviour.

Please retain the existing late equaliser in the rules-off engine to preserve backward compatibility and identical fingerprints.

### 2. Match fatigue – 0.15 approved

I agree that 0.15 represents the best compromise between player ability and the importance of fresh substitutes.

I want fatigue, squad depth, starting fitness, pressing intensity and substitution timing to create meaningful managerial decisions without making substitutions excessively powerful.

Please retain the separation between match fatigue and weekly fitness, with no changes to the established training, recovery or injury mechanics.

There is no need to artificially increase substitution frequency.

### 3. Gameplay balance – Approved

I accept the combined balance implications of both changes, including:

- Approximately 2.67 goals per match.
- Approximately 49% home wins.
- Approximately 22.5% draws.
- Approximately 28.5% away wins.
- Injuries remaining at their existing levels.
- Sensible managerial decisions being worth approximately 1.8 additional points over a 46-match season.

Although some of these figures fall outside our previous acceptance bands, the reasons are understood and the independent sample supports the findings.

Please record this as our approved provisional gameplay baseline for the rules-on engine.

I don't want any compensatory adjustments to attacking strength, defensive strength, home advantage, scoring probabilities or other areas of the match engine purely to reproduce the previous statistics.

We can revisit gameplay balance later if actual playtesting identifies a genuine concern.

### 4. Performance and regression

I'm comfortable with the current processing times for the time being, although the increase compared with the original engine should continue to be monitored.

Please retain the existing performance thresholds and keep the relevant investigations in the Stage Q backlog.

In particular, please continue monitoring:

- Mobile performance.
- Week processing and progression.
- Weeks involving multiple competitions.
- Multiple human managers and hot-seat gameplay.
- Half-time processing and transitions.
- Saved-game size, loading and responsiveness.

The existing desktop camera exception remains scheduled for Stage D.

I accept the evidence that the current `test-phase25.js` failure appears to be related to the test environment rather than a demonstrated regression, but please retain it as an outstanding performance exception. Do not relax the threshold or alter the test to obtain a pass.

### 5. Formally close S-b

Please now:

- Set match fatigue to 0.15.
- Remove the fixed late equaliser from the rules-on engine.
- Remove the unused experimental alternatives from the production engine, while retaining the documented findings.
- Preserve commit `39c103a` and build `1.8.0-matchday3n` as the original S-b checkpoint.
- Rebuild under a new version label.
- Verify that the final implemented configuration reproduces the approved balance findings.
- Rerun the rules-off fingerprints, Stage S tests and full regression suite.
- Retain all established safeguards and existing tests.
- Document the approved balance decisions and any outstanding exceptions.
- Commit and push the completed S-b closeout.

Please provide the final checkpoint, build, commit reference and regression results.

### 6. Next stage – S-c

I'm keen to move on to S-c, particularly the half-time management interface, saved-game migration, week progression and hot-seat functionality.

We have spent considerable time ensuring that the underlying engine is correct, and I'm looking forward to experiencing these improvements through actual gameplay.

However, please stop at the completed S-b checkpoint and provide the closeout confirmation before beginning S-c.

S-c is not yet authorised, and no Stage D or Stage Q implementation is authorised.

Please keep the substitution rules switched off in the game, with nothing merged, deployed or tagged at this stage.

Excellent progress. I think we've made the right decisions regarding the underlying match engine, and I'm happy to draw a line under this area once the final S-b checks are complete.
