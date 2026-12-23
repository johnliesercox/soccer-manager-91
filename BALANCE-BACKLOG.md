# Soccer Manager '91: gameplay-balancing backlog

Opened 27 November 2026 at John's request. Things known about the balance of the game that are **not being worked on**, kept here so that a later, deliberate piece of work can pick them up. Nothing here is authorised for work. The match pictures have their own list (`MATCHDAY-BACKLOG.md`) and so has the artwork (`ARTWORK-BACKLOG.md`).


**Deferred to after release (John, 11 December 2026, 11:27):** "I agree with your recommendation to defer both existing balance items ... Please retain both in the post-release balance backlog, together with the existing measurements and decisions. There is no need to reopen the gameplay balance or introduce further management functionality at this stage. If our final acceptance testing identifies a genuinely serious gameplay problem associated with either item, we can reconsider it separately." Items 1 and 2 below are therefore the **post-release balance backlog**, kept exactly as recorded. Section 0 stays the reference point for the rules-on engine.

## 0. The approved provisional baseline for the rules-on engine (John, 8 December 2026, 13:44)

Not a backlog item but a reference point. With the substitution rules on (they are still off in the game), John approved these as the provisional gameplay baseline:

| Measure | Rules on (approved) | Rules off (today's engine) |
|---|---|---|
| Goals a match | about 2.67 (2.667 main sample, 2.662 independent) | 2.771 (2.758 independent) |
| Home / draw / away | about 49 / 22.5 / 28.5% | 47.3 / 26.0 / 26.8% |
| Injuries a match | 0.569, level with today's | 0.569 |
| Sensible decisions against none | about +0.039 points a match, 1.8 points over a 46-match season | (no decisions) |

* The configuration behind it: no late equaliser with the rules on, and match fatigue 0.15.
* It sits outside the bands first proposed for goals and draws (`MATCHDAY-STAGE-S-PLAN.md`, section 0.6). The reasons are understood and an independent sample supports the findings (`MATCHDAY-STAGE-S-B-CLOSEOUT.md`, sections 2 to 4).
* **No compensatory adjustments:** nothing in attacking or defensive strength, home advantage, scoring chances or elsewhere in the engine is changed to bring back the earlier statistics.
* To be revisited only if actual playtesting identifies a genuine concern.
* **S-c (8 December 2026):** with both sides now deciding at half-time from the same moment (a fairness fix, `MATCHDAY-STAGE-S-C.md`, section 4.1), the same samples give 2.666 goals and 49.0 / 22.6 / 28.4% (independent sample 2.659, 49.0 / 22.7 / 28.3%), injuries 0.570: within a tenth of a point of the baseline. Nothing adjusted.

## 1. A manager's club develops its players faster than a computer club, and the gap grows every season

**John's decision, 27 November 2026:** the computer clubs' training behaviour is not to change in the training milestone. This is recorded "as a specific item for investigation". For now the existing behaviour is preserved.

**What is known.** It was measured for the training milestone (`TRAINING-SLICE-1.md`, section 5; `node tools/training-balance.js`, the line called "none").

* Only a manager's club trains during the season. The computer clubs' players change only in the summer. This has been so since before 1.8.0; the training milestone did not create it and does not add to it.
* On the settings every game starts with (Normal, an average coach), a manager's first eleven is 0.7 of a skill point a man better after one season than it would be with no weekly training, and 4.6 better after ten. With the best coach: 1.7 after one season and 7.9 after ten.
* For scale, one skill point on every man is worth about 1.4 league points a season between equal sides. In the league the effect is smaller than that arithmetic, because a club that improves is promoted and meets better sides: after ten seasons the club with no weekly training is on average in Division 2.2, the club on the starting settings in 1.9, and the club with the best coach in 1.7.
* The training focus and the priority player do not add to the gap. A manager using every lever for his first eleven was never more than 0.1 of a skill point a man ahead of the same manager on Balanced.
* A caution on the figures: the measured manager buys and sells nobody, so they are fair against each other and are not a forecast of a real career.

**The two honest routes, if it is ever to be narrowed.** Give the computer clubs weekly training, or lower what a manager's training gives. Either is a rebalancing of the whole league and not a training feature.

**What must be understood before anything is changed** (John's list):

* long careers: what twenty seasons look like for a manager and for the league;
* player development: the spread of skill and potential across the divisions, and whether the league's average skill drifts;
* transfers: values, wages and what the computer clubs can afford, since value rises steeply with skill;
* competition difficulty: promotion and relegation rates, and how hard each division is for a new manager;
* saved-game compatibility: a save made before the change must carry on sensibly after it, and the format should stay at 4.

**How it would start.** With a proposal and a measuring bench, as tactics and training did, and with a switch that plays the present rules so that "nothing else moved" can be proved.

## 2. Whether the game should place a retrained player in his learned position when that makes a stronger eleven

**John's decision, 28 November 2026:** the existing team-selection behaviour is kept for the training milestone. This is recorded "as a specific item" for the future gameplay backlog: "to investigate whether the game should preferentially place retrained players in their learned positions when that would produce a stronger eleven". It "should be investigated separately, with appropriate regression and balancing tests, rather than implemented now."

**What is known** (`TRAINING-SLICE-3B.md`, section 5; `TRAINING-SLICE-3A.md`, section 3).

* A manager picks eleven players and the game places them (`buildXI` in `engine.js`). It has always worked the same way: in each line the natural players who were picked take the places, the most skilful first; anyone left over fills the gaps, each gap going to whoever of those left over is worth most there.
* So a retrained player is played in his learned position only when he is left over, that is, when more players of his own position are picked than the formation has places and he is among the least skilful of them. A retrained player who is among the best of his own line stays in it, and it is a less skilful team-mate who is moved, whether or not he has learned the place.
* The manager cannot put a particular player in a particular position by hand.
* The automatic picker ("Pick the best XI", and every computer club) chooses natural players first and fills gaps with whoever is worth most there, so it already prefers a retrained player among the spare ones. It never leaves a weak natural player out for a stronger retrained one.
* The approved balance of retraining was measured on exactly this behaviour. The bench's "best pick" is a manager choosing, by hand each week, the eleven with the highest total that these placing rules allow. Its figures (0.83 of a league point a season at most on the ten-season average, in 5-4-1) are therefore the worth of retraining as the game now places players.

**What a change would be.** When more players are picked for a line than it has places, move the one whose move costs the team least (usually the one who has learned the place), instead of always the least skilful. Possibly also let the automatic picker leave out a weak natural player for a stronger retrained one.

**What must be shown before anything is changed.**

* With nobody retrained, every eleven, every match and every saved game is identical to the game before the change. (The change must not alter how today's games pick a team.)
* The retraining bench run again with the new placing: the worth of one retraining and of continuous retraining in all six formations, against the approved figures and the two accepted exceptions. A better placing makes retraining more useful, so the approved limits may no longer hold.
* The tactics bench: no formation gains an edge it did not have.
* Computer clubs: whether they should use the new placing too, and what that does to the league.
* Save compatibility and format 4; hot-seat.

**How it would start.** With a proposal and the two benches, and with the present placing kept behind a switch so that "nothing else moved" can be proved. Nothing here is authorised for work.

## 3. Computer clubs' bank balances grow without limit over long careers (Q47)

**John's decision, 23 December 2026** (`MATCHDAY-STAGE-Q-D1-REVIEW.md`, section 6): "Please retain this finding in the longer-term gameplay balance backlog. [...] We can reconsider this after launch if it becomes a material gameplay issue." Nothing here is authorised for work.

**What is known** (`MATCHDAY-STAGE-Q-D1.md`, sections 6 and 9): Division 1's mean balance is about £2 million in season 1, £10.7 million by season 10 and £25 to £31 million later. The clubs' squads do not change with it: every division's mean age and skill were the same at season 50 as at season 1.
