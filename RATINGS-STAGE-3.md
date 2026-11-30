# Milestone 3, Stage 3: opposition scouting, its rules and its balance; and the free agents' counters corrected

## Checkpoint report

29 November 2026. **Work has stopped here for your review. There is no scouting screen yet, and Stage 4 (the scouting screens) is not started.** Branch `milestone-3-ratings`, build label `1.8.0-scouting1`. Live 1.7.0, `main`, the 1.8.0 candidate at `6baa8d0` and the training milestone at `37e642f` are all untouched. Nothing is merged, deployed or tagged.

> **John's decisions on this report (30 November 2026, 10:10). Stage 3 is approved, and Stage 4 (the scouting screens) is authorised.** What was built from them is in `RATINGS-STAGE-4.md`.
>
> 1. **The scout grades: Option B.** "A more meaningful progression between scouting grades." Useless: public information, league position, recent result and leading scorer. Average: missing players and an overall comparison of the opposition's strength against the selected eleven. Good: detailed defensive, midfield and attacking comparisons, plus opposition style and likely passing approach. Excellent: the opponent's expected mentality and individual players in form. He is comfortable with the measured advantages of about +0.59 league points for Average and +0.71 for Good and Excellent. "There is no need to modify the tactics system or introduce additional benefits simply to make every scouting grade produce a different number." In the engine this is `CFG.SCOUTING.GRADE.lines: 2`.
> 2. **The scouting balance limits: approved,** all six in section 6. To be preserved: better scouts never provide less information than weaker scouts; scouting offers a measurable but limited advantage; no single grade produces a disproportionate benefit; no particular type of club receives an excessive advantage; managers must still decide their own tactics. "I don't want the scouting system to become a tactical recommendation engine that identifies the statistically optimal plan."
> 3. **The last five results: include them in Stage 4.** Simple, a compact sequence such as W D L W W; clear about which competition or competitions it covers; from genuine completed fixtures; old saved games not given invented results. The small increase in saved-game size is accepted, with the save-capacity, compatibility and export and import checks retained.
> 4. **The retraining balance exception: accepted.** The 1.18 best-season figure in 5-4-1 is "an accepted variation of the previously documented exception. Keep the original balance targets intact and continue to report any future deviations." No change to the retraining values and no further long benchmarks now. Recorded in `tools/retraining-balance.js`.
> 5. **The free agents' counters correction: approved as implemented.** "No additional free-agent gameplay changes are required."
> 6. **Stage 4 authorised: the opposition scouting screens,** once Option B is applied. Premium Dark, compact, suited to a phone. Reached from the next fixture on the Home screen with no separate weekly scouting task. Factual and easy to understand. "Where the opponent's predicted tactics depend on our currently selected eleven or formation, the report should make that clear and update appropriately when our selection changes." Another human manager's private tactical information stays protected in hot-seat games. Scouting for cup and European opponents where the existing engine supports it, without new mechanics. Any significant presentation alternatives to be brought to the Stage 4 checkpoint and not chosen without his review.
> 7. **Testing and regression:** the safeguards stay for the approved tactics, training and retraining balance; ratings, shots, assists and match reports; the corrected extra-time and free-agent counters; save compatibility and format 4; hot-seat privacy and manager separation; phone and desktop layout, keyboard accessibility and offline operation; and no change to the matchday renderer, the artwork or official results.
> 8. **Production on hold.** Nothing deployed; live 1.7.0 untouched; `main` unchanged; the 1.8.0 candidate frozen at `6baa8d0`; the training milestone preserved at `37e642f`; Milestone 3 continues on `milestone-3-ratings`; no merge to `main`, public deployment or release tag without his explicit approval. Development commits and pushes to the Milestone 3 branch are fine.
> 9. **Next checkpoint: Stage 4,** with a playable offline preview and screenshots of the scouting reports at phone resolution, for his review on his Galaxy. "Assuming the presentation and testing are satisfactory, we should then be able to consider the Player Ratings, Match Reports and Opposition Scouting milestone complete."

## The outcome

Two pieces, each its own commit with its own tests.

**1. The free agents' season counters are corrected.** A player without a club when the season turns now starts the new season from nought, like everyone else: appearances, goals, bookings and dismissals. This is the full correction you chose. It is an intentional change from the previous engine, and unlike the extra-time one it changes how a game unfolds from its second season, because bookings decide bans and appearances decide who counts as a regular. The long-run balance was measured again with it and has not shifted; one retraining figure that you had already accepted as an exception came out a tenth higher in the new run, and is decision 5. Section 1.

**2. The scouting rules are built in the engine and measured.** A report is read from the game as it stands. It uses the scout the club already employs, says more as the scout gets better, is never wrong, never gives away another human manager's plan, never says which plan to pick, needs nothing done each week and keeps nothing in the saved game. All of that is proved by test. Sections 2 and 3.

**What the measurements say, in four lines.**

* **There is an advantage in using it.** A manager who reads each report and answers it well gains about **0.7 points a season** over a manager with no scout who already knows his own side and sets one plan for home and one for away. Played through whole seasons, tired legs and all, it is 0.7 to 0.8.
* **It is not automatic and not decisive.** For scale, one more point of skill on every player is worth about 1.35 points a season, and a season's luck moves a club by about 7 points either way. The report never names a plan; in the measurement the best answer was one of 25 different plans depending on the opponent.
* **A better scout does not give a disproportionate advantage. It is the other way round.** Nearly all of the gain arrives with an **Average** scout. A Good or an Excellent scout tells you more, and what they add is true and interesting, but it is worth almost nothing more in points (nothing measurable from a Good scout and nothing from an Excellent one).
* **Why.** What decides the best plan is mostly how strong they are beside you, and where. Their style adds a little. Their mentality adds nothing once you know how strong they are, because it follows from it.

**Five decisions for you** are in section 8. The main one: whether to keep the grades as you approved them in the proposal, or hold the line-by-line comparison back for a Good scout so that a Good scout is worth a little more than an Average one.

---

## 1. The free agents' season counters

### What changed

One line in the engine, behind a named switch (`CFG.FIXES.FREE_AGENT_COUNTERS`). When a season turned, the old game set every player's appearances, goals, bookings and dismissals back to nought by going through the clubs' squads. A player whose contract had just run out, or who had been released, was in no squad at that moment and kept last season's figures. Now his four counters are set to nought as well.

Nothing else of his is touched: his age, skill, fitness, injury and any ban still to serve are as the old game left them. No random number is drawn. No rule of the match, of bans, of contracts, of development or of money is different.

### What I asked you before building it, and what you chose

Two of the four counters feed the game. A player is banned at 5, 10 and 15 bookings, and his appearances decide whether he counts as a regular when he talks about a contract. So a free agent who carried four bookings into a new club was banned after his first, and counted as a regular before he had played. Resetting the counters puts that right, and it follows that **from the first week a carried figure would have mattered, a game no longer plays out match for match as the previous engine would have played it.** In all twelve worlds I measured, that first week came in the second or third season.

You chose the full correction over one that would have reset only goals and dismissals and kept every result identical.

### How large the defect was

Over four games of four seasons in the previous engine:

* **451 of 523** players without a club at a turn of the season kept last season's figures. 259 of them went on to join clubs.
* **85 of 3,343 bans for bookings** fell on a player who did not have that many bookings that season. He had carried the rest.
* A free agent with 33 appearances and 6 goals behind him signed for my test club in week 1 as a "regular" with "33 apps, 6 goals". With the correction he signs with none and counts as a fringe player until he has played.

### What you asked me to ensure

| You asked | What the tests show |
|---|---|
| All the season's counters reset when the season turns, players without clubs included | Over 16 turns of the season, 33,437 players looked at, none with a figure left. In the previous engine there were 451. |
| Legitimate previous-season statistics intact | 436 of those players had a record of the season just ended. Its "last season" line (matches, goals, assists, average rating) is exactly that season added up from its matches. Clubs' all-time records and honours are the same at every turn. |
| A free agent who signs begins with the correct figures | 259 joined clubs. In every one of 11,143 player-weeks afterwards his appearances are the matches he started, his goals the goals he scored and his bookings the cards he was shown. Every one of 3,260 bans for bookings is for bookings the player really has that season. The top scorers lists are the goals really scored (288 lists). |
| The match simulation, results, tactics, development and finances unchanged | **Switched off, the engine is the Stage 2 engine in every field of every week**, for three seasons of three games and at every turn of ten seasons, one manager and four. **Switched on, it is that engine with those four counters set to nought from outside at each turn, and nothing else**: the two games are the same in every field of every one of 672 weeks, four games of four seasons. So the correction is that reset and no more. A first season, before any turn, is identical to the previous engine. |
| Existing saved games compatible | A game saved by the previous engine with carried figures in it opens, plays on to the end of its season, and is put right at the next turn. A game saved with the correction opens in the previous engine. No field is added; format 4. |
| Previously saved statistics not rewritten | That save opens with every figure exactly as it was saved. Nothing is changed when a game is opened. |
| The rules switches and regression comparisons still work | Both `?rules=1.7` and `?rules=1.8` turn the correction off, and under `?rules=1.8` the engine is the previous engine under `?rules=1.8` in every field through a turn of the season. The suites that compare with older engines run with it off, and the benches can be asked to play as before it (`SM91_FREE_AGENTS=old`). |

### The balance

Because a game goes its own way from the second season, a measurement that plays several seasons cannot give the same figures to the last decimal with the correction on. So the benches were run both ways: playing as before the correction, to show that nothing else has moved, and with it, to show that the balance has not shifted.

| Measurement | Playing as before the correction | With the correction |
|---|---|---|
| **Tactics balance** (the approved 1.8.0 record; one part of it plays three seasons) | Identical, all 89 lines | Every target met. The league's shape moves in the second decimal: goals a match 2.70 to 2.71, draws 27.6% to 27.5%, home wins 46.9% both. |
| **Ratings, shots and assists** (72,300 matches over three seasons) | Identical in every line | Every Stage 1 target met. Average rating 6.15 and spread 0.77 as before; shots on target a side 4.48 to 4.47; goals for every 100 shots 10.8 to 10.7; assists from midfielders 52.7% to 52.5%. |
| **Training over ten seasons** (200 worlds) | Not run again: see below | Its figures move by about a tenth, which is inside their own give or take. A squad's training gain in a season is 9.9 skill points in the record and 10.0 now (good to 0.13); with the best coach and hard training 19.7 and 19.9 (good to 0.26). No target that was met is now missed. Two that the record missed by a hair now fall just inside. |
| **Retraining over ten seasons** | Not run again: see below | Its figures move by a few hundredths. **One of them needs your eye**: see just below. |

**The retraining figure that needs your eye.** On 27 November you accepted an exception: a manager who retrains somebody continuously for ten seasons in 5-4-1 gains more than a point in his best single season (1.08 then), while his average stays inside the limit of 1. In this run the best single season came out at **1.18**, and the average at 0.89 (0.83 then). The bench marks it as a miss, because it is more than a rounding over the figure you accepted.

The retraining rules are untouched. This is a different run of seasons, and a best-of-ten figure wobbles from run to run: the same formation's season-by-season gains moved by up to 0.17 between the two runs, some up and some down. I read it as the same exception a tenth higher, not as a change in the balance, and I have not altered the figure the bench holds as accepted. It is decision 5.

**The two ten-season benches were not run a second time playing as before the correction.** Each takes between one and two hours here. In their place, the test plays ten seasons with the correction off, with one manager and with four, and finds the whole game identical to the Stage 2 engine at every turn of the season; those benches are worked out from nothing but such games. If you would like them run for completeness, I will add the result.

### One thing found on the way

The suite that compares today's engine with the 1.5.0 engine plays through a turn of the season and includes free agents' goals. It should have been switched to the old extra-time counter when that correction went in, and had been passing only because no extra-time scorer happened to become a free agent in its four games. It now runs with both corrections off, as the other older comparisons do.

---

## 2. The scouting rules, as built

`Engine.scoutReport` gives the report for the manager's next opponent, or for any club asked for. It is worked out at the moment it is asked for, from the game as it stands. There is no screen for it yet.

### What each grade of scout reports

Each grade includes everything before it. These are the grades and the contents you approved in the proposal, with two small additions marked.

| Your scout | The report adds |
|---|---|
| **Useless** | What anyone can see: the one thing they are known for (as on Home since 1.8.0), their line in the table, their result last week, their top scorer |
| **Average** | Who is missing from their best eleven, injured or suspended, and for how long. Their side as a whole beside the eleven you have picked: stronger, level or weaker (added). Each of their three lines beside the same line of yours. |
| **Good** | Their whole style: passing, pressing and shooting. And the passing they will use against the eleven you have picked (added: see below). |
| **Excellent** | Their mentality against you this week, as you are picked now: attacking, balanced or defensive. And their players in form, from their last five ratings. |

### The rules, and how each is kept

* **The scout the club already employs, and nothing to do each week.** The grade of the scout on the staff decides what is in the report. Nobody is sent anywhere. Tested at all four grades.
* **Truthful, and based on the actual opposition.** Every figure in a report was checked against the game itself over **269 fixtures** of four clubs in two seasons (29 of them cup ties; lined up 4-4-2, 4-5-1 and 4-3-3). And what a report says a club will do is what it then did: in all 269 matches the opponent's mentality, its passing, its pressing and its shooting were exactly as reported.
* **A better scout says more, never something different.** A better scout's report holds everything a worse one's does, the same in every figure.
* **Never another human manager's plan.** Of a club with a human manager a report at any grade gives nothing of how he plays or how his eleven compares: not what it is known for, not its lines, not its style, its passing or its mentality. It gives what is public: his line in the table, his last result, who is missing from the best of his squad, and which of his players are in form. And it is the same report whatever he does: in the test he changes his plan, his formation and his eleven, and not one figure of it moves.
* **It describes; it never chooses.** A report holds facts about the other club and nothing else. Over 3,000 reports the only things in any of them were the items in the table above.
* **Nothing is kept and nothing is changed.** Asking for a report writes nothing and draws no random number. A game in which every manager reads every report on every club every week is, in every field of every one of 90 weeks, the game in which none is read. Scouting adds no field to a saved game.
* **Both rules switches turn it off.** What a club is known for, which 1.8.0 already shows, is as it was.

### Three things to know

**"As you are picked now."** A computer club decides its mentality from how strong it is beside you, and its passing from how many you have in midfield. So the Good and Excellent reports are about the eleven and the formation you have picked at that moment. Change your eleven and the report changes with it, truthfully. That is how a report can say what they will do and never be wrong.

**Their passing against you, at Good.** The proposal gave a Good scout "their whole style". But a computer club with more men in midfield than you keeps the ball, and with fewer goes long, whatever its own style (How to play has said so since 1.8.0). A report of its own passing alone would then mislead. So the Good report gives both: their own style, and the passing they will use against your eleven, and says when it is your midfield they are answering. In the test that was 133 of the 269 matches.

**The last five results are not in it.** The proposal promised "their last five results set out" from an Average scout, and said nothing would need to be stored for it. That was my mistake: the game keeps only last week's results. The report gives their line in the table and last week's result, which need nothing new. A row of five results (W D L W W) would need a small new record on each club, about 1 thousand characters in a saved game. It is decision 3.

---

## 3. What a report is worth

### How it was measured

`tools/scouting-balance.js`. In plain words:

* **Real games are played**: 240 of them, two seasons each, a club of every division and every standing. That is **14,400 league matches** against computer clubs.
* Before each match the bench works out **exactly** what each plan the manager could choose is worth in points in that match, against that opponent as it will really line up and play. This is the same working as the tactics bench, with no luck in it.
* It asks the engine for the report each grade of scout would give, and keeps what bears on choosing a plan.
* **A manager who follows the reports** is one who has learned, for each report he can be handed, the plan that does best against the clubs that report describes. He is taught on half the games and marked on the other half. He knows nothing the report does not say, except his own side and where the match is.
* **The comparison is with a manager who has no scout but is no fool**: he knows whether his own side is among the best, the middle or the weakest of its division, and sets the best plan for such a side, one for home and one for away.
* **A high press is left out of his choices.** A high press costs legs over a season (2.2 points left on all season with an ordinary physio, by the tactics milestone's own measurement), and that cost falls on later matches, which a match worked out on its own cannot count. With it allowed the gains are much the same (Useless +0.20, Average +0.68, Good +0.77, Excellent +0.76).
* Then **240 whole seasons were really played** for each kind of manager, following the reports week by week, to check that the gains are real with tired legs included.

### The result

Points over a 30-match league season, in 4-4-2. "Give or take" is how far the figure could be out.

| The manager | Points | Over one plan for every club | Over a manager with no scout |
|---|---|---|---|
| Leaves everything Balanced all season | 42.3 | -0.64 | |
| The one best plan for every club, set once and left | 43.0 | | |
| The best plan for a side of his standing, set once | 43.4 | +0.46 | |
| The same, with one plan for home and one for away. **This is the manager with no scout.** | 43.8 | +0.80 | |
| Follows a **Useless** scout's report | 44.0 | +1.00 | **+0.20** (give or take 0.02) |
| Follows an **Average** scout's report | 44.5 | +1.51 | **+0.71** (give or take 0.03) |
| Follows a **Good** scout's report | 44.5 | +1.51 | **+0.71** (give or take 0.03) |
| Follows an **Excellent** scout's report | 44.5 | +1.51 | **+0.71** (give or take 0.03) |
| The ceiling: the best plan for each match, everything known | 44.7 | +1.75 | +0.95 (give or take 0.03) |

**Reading it.**

* **Knowing your own side is worth more than any scout**: 0.8 points over one plan for every club. That needs no report.
* **A Useless scout's report adds 0.20.** It is what Home already tells every manager: the one thing they are known for.
* **An Average scout's adds 0.71 in all**, half a point more than a Useless one's. This is the step that matters.
* **A Good scout's and an Excellent scout's add 0.71 and 0.71**: no more than an Average scout's, within what can be measured.
* **The ceiling**, a manager who knew everything about every opponent, is 0.95. So the reports give most of what there is to be had.

### Played through whole seasons

| The manager | By what his play was worth | Over no scout | By the points he took | Over no scout |
|---|---|---|---|---|
| Leaves everything Balanced | 42.51 | -1.51 (0.10) | 42.28 | -2.23 (0.54) |
| One best plan for every club | 43.28 | -0.75 (0.10) | 42.85 | -1.66 (0.50) |
| The best plan for a side of his standing | 43.74 | -0.29 (0.07) | 43.53 | -0.97 (0.51) |
| The same, home and away: **no scout** | 44.03 | | 44.51 | |
| Follows a Useless scout's report | 44.25 | **+0.23** (0.08) | 44.99 | +0.48 (0.49) |
| Follows an Average scout's report | 44.75 | **+0.73** (0.08) | 44.68 | +0.17 (0.56) |
| Follows a Good scout's report | 44.79 | **+0.76** (0.08) | 44.32 | -0.19 (0.56) |
| Follows an Excellent scout's report | 44.83 | **+0.80** (0.08) | 44.57 | +0.06 (0.57) |

The first column counts each match by what the manager's play was worth as it kicked off, which leaves out the luck of the afternoon and so can see a difference of a tenth of a point. The second counts the points he really took, where luck swamps differences this small: 240 seasons are good to about half a point. The first column agrees with the exact working. The second does not contradict it.

### By the standing of the club, and by division

Each figure is over what that club can do with no scout.

| The manager's club | With no scout | Useless | Average | Good | Excellent | Ceiling |
|---|---|---|---|---|---|---|
| Among the best five of its division | 52.3 points | +0.02 | +0.43 | +0.43 | +0.42 | +0.65 |
| In the middle | 43.5 | +0.47 | +1.10 | +1.10 | +1.10 | +1.37 |
| Among the weakest five | 36.0 | +0.09 | +0.55 | +0.56 | +0.56 | +0.79 |
| Division 1 | 42.9 | +0.24 | +0.49 | +0.58 | +0.58 | |
| Division 2 | 44.6 | +0.10 | +0.64 | +0.62 | +0.62 | |
| Division 3 | 43.3 | +0.16 | +0.76 | +0.75 | +0.75 | |
| Division 4 | 44.2 | +0.31 | +0.95 | +0.90 | +0.89 | |

**A club in the middle of its division gains most**, about a point. It meets sides stronger than itself and sides weaker, so knowing which it is facing matters most to it. A top club mostly knows already that it is the stronger side, and a bottom club that it is the weaker. No kind of club gains more than about a point.

### Does the report choose the plan for him?

No. A manager following an Average scout's reports used 15 different plans over the 14,400 matches, and his commonest (Defensive, Direct, Low press, Work it in) in only 22% of them. In about half of his matches the report led him to a different plan from the one he would have used with no scout. With everything known, the best plan was one of 25 different plans, and the commonest of those was the best in only 20% of matches. In one match the best plan is worth about 0.16 points more than the worst and 0.04 more than the tenth best, so many plans are nearly as good as the best. There is no one answer to find, and a manager who reads a report and uses his own judgement loses very little to the perfect answer.

### In another formation

The computer clubs answer a midfield of a different size, so I measured the manager in 4-5-1 and in 4-3-3 as well (120 games each). The picture is the same and a little smaller: in 4-5-1 the reports are worth +0.08, +0.50, +0.55 and +0.57 by grade; in 4-3-3, +0.11, +0.57, +0.65 and +0.65. With a midfield unlike theirs a Good scout adds a few hundredths, because he says which way they will pass against you.

---

## 4. Is a better scout disproportionate? Three ways of sharing it out

This is what you asked me to look at in particular. I measured the grades as you approved them, and two other ways of sharing the same items among the grades.

| | Useless | Average | Good | Excellent |
|---|---|---|---|---|
| **A. As approved in the proposal, and as built.** Average: the side as a whole and each line. Good: style. Excellent: mentality and form. | +0.20 | +0.71 | +0.71 | +0.71 |
| **B. The line-by-line comparison held back for a Good scout.** Average: the side as a whole only. Good: each line, and style. | +0.20 | +0.59 | +0.71 | +0.71 |
| **C. All comparison of strength held back for a Good scout.** Average: who is missing only. | +0.20 | +0.20 | +0.71 | +0.71 |

Each figure is points a season over a manager with no scout (14,400 matches each; good to 0.03).

**What this shows.** Wherever the comparison of strength goes, most of the gain goes with it. It is one lump, and it is worth about half of a point. Everything a Good or an Excellent scout can truthfully add beyond it is worth a tenth of a point at most.

**My recommendation is to keep the grades as you approved them (A).** The reasons:

* It keeps the main benefit cheap. An Average scout costs £250 to £750 a week by division. A small club is not shut out of it, and the clubs that gain most are those in the middle of a division and below, not those at the top.
* A better scout still tells you more: their style, how they will set up against you, who is in form. That is worth having as information, and it is what a manager uses to make his own decision. It is not worth points, and I would rather the game said so plainly than dressed it up.
* An Excellent scout is already worth his wage in the transfer market, where he finds more players and sees potential.

If you would rather a Good scout were worth a little more than an Average one, B is the smallest change that does it: one line of settings.

---

## 5. Why the gain is shaped like this

I took the reports apart to see what each piece of knowledge is worth on its own (8,640 matches). Over a manager who knows only where the match is:

| Knowing also | Worth |
|---|---|
| The one thing they are known for | +0.36 |
| Where they are in the table beside you (public) | +0.30 |
| Their whole style | +0.55 |
| Whether their side is stronger than yours, level or weaker | +0.91 |
| Each of their three lines beside yours | +1.00 |
| Their whole plan, mentality included | +1.07 |
| Their strength and their whole plan together | +1.19 |

Two things stand out.

* **How strong they are beside you is worth more than everything about how they play.** And how strong they are is not secret: any manager can read their squad. What the scout does is the reading, and puts it beside the eleven you have picked.
* **Their mentality tells you nothing their strength has not.** A computer club attacks at home against a weaker side and sits back away to a stronger one. Once you know which they are, you know what they will do. The Excellent report says it in words, which is a kindness and not an advantage.

(These figures are from the first working, with a high press allowed and against a manager who knows only the venue, so they are larger than the figures in section 3. The order is what matters.)

---

## 6. Limits

You asked for the worth of each grade against a limit. You have not set one, so these are proposed, and each is met.

| | Proposed limit | Measured |
|---|---|---|
| S1 | A better scout is never worth less than a worse one | +0.20, +0.71, +0.71, +0.71 |
| S2 | There is an advantage in using the scouting system: at least a quarter of a point a season from an Average scout upward | +0.71 |
| S3 | It is not decisive: the best report is worth no more than 1.5 points a season, about one point of skill on every player | +0.71 |
| S4 | No one step up a grade is worth more than 1 point | The largest is +0.50, Useless to Average |
| S5 | No kind of club gains more than 2 points | Top +0.42, middle +1.10, bottom +0.56 |
| S6 | Played through whole seasons, tired legs and all, the gains are still there | +0.23, +0.73, +0.76, +0.80 |

**One thing these limits cannot give you.** The ceiling is 0.95 of a point: that is all there is to be had from knowing everything about every opponent, over a manager who knows his own side. It is set by the tactics balance you approved in 1.8.0, where no plan was allowed to be worth much more than a point or two. Scouting cannot be worth more than knowledge is worth in this game, and making it worth more would mean changing that balance, which you have asked me to preserve. So the honest size of this feature is: real, small, and mostly a help to judgement.

---

## 7. Proof that nothing else moved

Run on this build. The game's own files did not change from the moment the run began: their checksums were taken at the start and checked at the end, and building again gives the same pages byte for byte.

| What was checked | Result |
|---|---|
| **All 35 test suites**, the 33 from before and the two new ones | All pass. Notes 1 and 2 below. |
| **The engine with scouting in it is the engine without** | The free agents' suite compares the whole game, every field of every week, with the Stage 2 engine, which has no scouting. It passes with the scouting rules in place, so nothing they added changes anything. The scouting suite shows the same from the other side: every report read every week, and the game identical. |
| **Tactics balance; ratings, shots and assists** | As in section 1. |
| **The match pictures** | 198 frames, 61,248 player pictures and 1,717 ground tiles pixel for pixel; 36 recorded matches the same in every event and position; every box on the match screen where it was. |
| **Every screen against the Stage 2 build**, 195 stops at two sizes | All 390 identical in every word and control: no screen has changed. The saved games after two of the three journeys differ from the Stage 2 build's, and only through the free agents' counters: with the correction switched off in the same build, all 390 screens and all three saved games are identical. |
| **Under `?rules=1.8` against the frozen candidate** | As at Stage 2: identical apart from the title screen, Saved games and How to play. |
| **Keyboard; layout at five sizes; the viewport audit** | Pass. |
| **Saved games, both directions**, against Stage 2, Stage 1, the training milestone, the 1.8.0 candidate, 1.7.0 and 1.6.0 | All twelve runs pass. Format 4. |
| **Long play, hair, speed on a slowed phone, the records and failed saves in a real browser** | Pass. |

**Three notes, so that nothing is hidden.**

1. **Two checks failed in the run for want of time, and pass on their own.** While this run was going the machine was also playing the ten-season benches. One suite has a check that a scene is built in under 400 milliseconds; it took 956. One of the twelve saved-game runs timed out on its last step. Run again with the benches paused, both pass. Neither is to do with the changes.
2. **One guard was brought up to date, and you should know what it guards.** Since Stage 1 a test has counted the places where the engine touches the ratings record: five, every one of them writing it, so that nothing could ever read a rating to decide anything. A scout's report now reads a player's last five ratings to name an opponent's players in form, as the proposal set out. That is a sixth place and the first reader, and the guard rightly failed. I changed it to allow that one line by name and by place, and added a check that nothing in the engine ever reads a scout's report. So the rule now stands as: the game decides nothing by a rating; the one thing that reads them is a report shown to the manager.
3. **One line of the bench's own wording** was corrected after the run began. It changes no figure.

---

## 8. Decisions for you

1. **The grades** (section 4): keep them as approved (A, recommended), or hold the line-by-line comparison back for a Good scout (B).
2. **The limits** in section 6: accept them, or set your own.
3. **The last five results** (section 2): leave them out as built (the table line and last week's result need nothing new), or add a row of five results at Stage 4 for about 1 thousand characters in a saved game. I would add it: it is what a manager expects on such a card.
4. **Whether to begin Stage 4**, the scouting screens: the opponent card reached from the fixture on Home. I will not start it without your word.
5. **The retraining exception** (section 1, the balance): in this run 5-4-1's best single season of continuous retraining was 1.18 points against the 1.08 you accepted on 27 November, with the ten-season average at 0.89 against a limit of 1. Accept it as the same exception, or ask me to look further. I would not change the retraining rules for it.

Two smaller things I would settle with you at Stage 4 and not before: how the report is laid out on a phone, and whether a European opponent gets a card too (the engine can already report on one).

## 9. Where it is and how to check it

* **Branch** `milestone-3-ratings`. Pushed. Not merged, not deployed, not tagged.
* **The commits:** your decisions recorded (`b0f589d`); the free agents' counters (`16f20c5`); the scouting rules and their bench (`3afafe4`).
* **To run:** `node test-free-agent-counters.js`, `node test-scouting.js`, `node tools/scouting-balance.js --worlds 240 --seasons 2 --play 240` (about a quarter of an hour).
* **The measurement itself** is kept as `tools/reference/scouting-balance-stage-3.txt`. The four older benches as they stand with the correction are kept beside it (`tactics-`, `records-`, `training-` and `retraining-balance-stage-3.txt`); their records from before it are kept too and are still reproduced by `SM91_FREE_AGENTS=old`.
* **Unmoved, checked on GitHub after the push:** `main` and tag `v1.7.0` at `cde3c8f`; `milestone-1-tactics` and `release-1.8.0-rc1` at `6baa8d0`; `milestone-2-training` at `37e642f`.
* **Kept for the proof:** `legacy/engine.ratings2.js`, the engine exactly as it stood when you approved Stage 2.
* **The preview file** is sent as at every checkpoint, but there is nothing new to see in it: no screen has changed in this stage except the build label. What differs in play is a free agent's page after a turn of the season.
