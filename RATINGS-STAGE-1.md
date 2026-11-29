# Milestone 3, Stage 1: match statistics, player ratings and records

## Checkpoint report

> **John's decisions on this report (29 November 2026, 08:42). Stage 1 is approved, and Stage 2 is approved to begin.**
>
> 1. **Player ratings: approved.** "I'm happy with the rating formula as built... Please retain the existing formula."
> 2. **Play versus result: keep the middle setting.** "I'm comfortable with the occasional losing team receiving higher average ratings than the winners. That can happen in football when one side dominates the match but loses. No further adjustments are necessary at this stage."
> 3. **Assists: keep 0.70** beside a goal's 0.75. "Please retain the existing values."
> 4. **Shots, shots on target and assists: approved.** "Please retain the existing generation rules." They "remain supplementary records generated from the match simulation. They must never change match results or influence the underlying gameplay."
> 5. **Save size: accepted, with one safeguard.** "I don't want to remove useful statistics or season history simply to reduce storage requirements." A failed save must be clearly reported and never presented as successful; ideally with a practical way to preserve or export the game when browser storage is unavailable; verified under simulated storage failures and, where possible, on the relevant mobile browsers; confirmed behaviour distinguished from assumptions (the iPhone limit is not a measured figure). Narrowly scoped: no wider rewrite of the save system; anything larger needs a separate proposal.
> 6. **The extra-time goal defect: a targeted correction is approved**, with its own commit and regression tests, verifying that each extra-time goal is credited once to the correct player; that results, scorers, minutes and league or cup outcomes are unchanged; that only the affected season-goals counter changes; that existing saves work; and that nothing unrelated changes. To be documented "as a deliberate exception to the usual requirement for identical player statistics against the previous engine". "I don't want the new match reports displaying inconsistent goal totals."
> 7. **The limits of the rating system: accepted.** "I'd rather keep those honest limitations than introduce arbitrary randomness purely to create more varied numbers." The Stage 2 interface must treat average rating as one piece of performance information alongside goals, assists and appearances.
> 8. **Stage 2 approved to begin:** ratings and player of the match; shots, shots on target and assists; possession, chances worth and the pre-match expectation; both teams' ratings and relevant match events; form over the last five appearances; current-season statistics and the previous-season summary; reopening the manager's own earlier reports. Premium Dark, clear and compact, no clutter on mobile. The recorded assists are the authoritative statistical record; the matchday renderer is not to be changed in this stage, and any visible inconsistency is to be documented with a recommendation. Older saved games show no historical ratings or statistics.
> 9. **Testing and checkpoint:** all existing regression checks kept, with tests for the two corrections; a playable preview and a checkpoint report; he will review the presentation on his Galaxy.
> 10. **Production and branches unchanged:** live 1.7.0 untouched, `main` unchanged, the 1.8.0 candidate at `6baa8d0`, the training milestone at `37e642f`, milestone 3 on `milestone-3-ratings`; no merge to `main`, deployment or release tag without his explicit approval.
>
> Stage 2 is reported in `RATINGS-STAGE-2.md`.

28 November 2026. **Work has stopped here for your review. No new screen has been built, and nothing in this stage is approved until you say so.** Branch `milestone-3-ratings`, build label `1.8.0-ratings1`. Live 1.7.0, `main`, the 1.8.0 candidate at `6baa8d0` and the completed training milestone are all untouched.

## The outcome

**The engine now keeps a record of every match, and the game plays exactly as it did before.** After the week's matches are settled it writes down, once, for every match in the game: a rating from 1 to 10 for each of the twenty-two starters, the player of the match, shots and shots on target for each side and each player, and who made each goal. It keeps each first-team player's season in all four divisions (and one line for last season), and it keeps each manager's own match reports so they can be reopened during the season. There is nothing new to see on screen yet: that is Stage 2.

**Nothing that was there has changed.** Against the game as it stood at the end of the training milestone, 10,728 matches over 368 weeks in four worlds are identical: every score, scorer, minute, card, injury, ban and gate, every eleven, every plan, every player's development, every club's money and every selection, and the whole saved game week by week apart from the new records themselves. The record has its own source of luck and never draws on the game's. With the record switched off, and under both rules switches, the saved game is byte for byte the old one.

**The statistics sit inside football's own ranges.** Over 72,300 simulated matches a side has 12.9 shots (the Premier League has averaged 25 to 29 a match between the two sides since 2003), 34.8% of them on target, and scores with 10.8% of them (the Premier League's long-run figure is 10.3%). 71.9% of goals have an assist; midfielders make 53% of them, forwards 31%, defenders 16%. In all 72,300 matches there is not one impossible figure.

**The rating is not the player's skill and not the result.** Inside a division a match rating and the player's skill are all but unrelated (0.03). The result alone explains 31% of a rating. A goalscorer is player of the match in 59.5% of matches (the trial rule in the proposal gave 72%). All four lines average the same.

**Five things need your attention**, and they are set out in full below:

1. **How far a rating should follow the play or the result** is a choice, and I have measured three settings (section 7). I have built the middle one.
2. **What an assist is worth in a rating**, which you asked me to investigate (section 6). I have built it at just under a goal, and measured four alternatives.
3. **A saved game is larger**: about 30 K more once packed, which is 22% to 36% depending on the season and the number of managers (section 9). In the heaviest case I could construct it comes close to the smallest storage limit among phone browsers.
4. **I found a defect in the existing game and have not touched it.** Since 1.5.0 a goal scored in extra time of a cup tie has been added twice to the scorer's season total. The new record counts it once (section 10).
5. **The honest limits of the data** (section 8): team-mates in the same line often rate alike, and a season's average rating does not spread players far apart, because the simulation holds little that tells one player's day from another's.

---

## 1. What was built

All of it is in the engine. The only change to the screens file is the build label.

| Piece | What it does |
|---|---|
| The record of a match | Made once, when the week's matches are settled: what each side's play was worth before luck, shots and shots on target for each side, who made each goal, and for each starter his rating, shots and shots on target. The player of the match. |
| A player's season | Kept on every first-team player of the four divisions who has started a match: matches, goals, assists, shots, shots on target, the sum of his ratings (so an average), his best, player-of-the-match awards, clean sheets (goalkeepers and defenders) and his last five ratings. One line for last season: matches, goals, assists, average. Nothing older. |
| A manager's match reports | Each manager's own matches of the season in hand (league, cups and Europe), with their scorers and cards, kept so that Stage 2 can reopen them. Begun again each season. One copy for each manager. |
| A switch | `CFG.RECORDS.on`. Off writes nothing at all. Both rules switches (`?rules=1.7`, `?rules=1.8`) turn it off with the other rules. |
| A measuring bench | `tools/records-balance.js`. Its full output for this report is kept as `tools/reference/records-balance-stage-1.txt`. |
| Tests | `test-match-records.js` (the 30th suite, 123 checks) and `tools/records-probe.js` (a phone-size browser). |

**Older saved games are given nothing.** A game saved before this stage opens with no ratings, shots or assists for the matches already played. Its records begin with the next match. This is tested for saves from the training milestone, 1.8.0 and 1.7.1.

## 2. What is the simulation's own and what is generated

You asked for this distinction to be documented clearly. It is stated here, in the engine beside the numbers (`CFG.RECORDS` in `engine.js`), in the README and in the handover note.

**The simulation decides a match between two teams.** It works out what each side's play is worth in goals, moves that by the day's luck, draws the goals from the result, and then decides who scored, who was booked and who was hurt. **It does not play out a shot, a pass or a tackle.**

| Figure | Where it comes from |
|---|---|
| The score, scorers and minutes, bookings and dismissals, injuries, the gate | **The simulation's own.** Unchanged. |
| The two elevens and who played where; each side's plan; possession | **The simulation's own.** Unchanged. |
| What each side's play was worth before luck | **The simulation's own**, worked out in every match and until now thrown away. Now written down. |
| What each side's chances were worth on the day | **The simulation's own.** Already shown after a match since 1.8.0. |
| The rating | **Worked out from the simulation's own figures by a fixed rule, with no luck in it.** The same match always rates the same. One part of it, assists, rests on a generated statistic (below). |
| **Shots and shots on target** | **Generated.** Drawn once, after the match is settled, from each side's chances and goals by fixed rules, using a separate source of luck. They are supplementary statistics and not a count of simulated shots. |
| **Assists** | **Generated.** For each goal the simulation already produced, a team-mate is drawn (or nobody) by fixed rules, from the same separate source. |
| Distance covered, tackles, pass completion | **Not recorded.** Nothing in the simulation supports them. |

The match pictures are untouched and remain illustration: nothing in the record is taken from them, and a generated shot is not required to appear on screen. One thing follows that Stage 2 will have to handle: the pictures may show a different player laying on a goal from the one the record credits. I have not changed either.

## 3. Shots and shots on target

**The rule.** A side's shots are its goals plus the shots that were not goals.

* The shots that were not goals are drawn so that a side's total averages **5.6 plus 5.5 for every goal its chances were worth on the day**. A side whose chances were worth 1.3 goals averages about 12.8 shots.
* Chances worth more than 2.5 goals add shots at only 40% of that rate. A one-sided cup tie brings better chances more than it brings many more of them. Without this an 8 to 0 cup tie produced 70 shots.
* A side told to shoot on sight has 15% more shots and fewer of them on target; a side told to work the ball in has 15% fewer and more on target.
* 27% of the shots that were not goals are on target. Every goal is a shot on target.
* A tie that goes to extra time has 30% more. A penalty shoot-out adds none.
* Each shot goes to a player by the same weights the game already uses to decide who scores (forwards most, then midfielders, then defenders, goalkeepers almost never). Each scorer is first given a shot on target for each of his goals. A player sent off shoots only for the minutes he was on.

**Why this can never give an impossible figure.** The goals are counted first and the rest are added to them, so shots on target can never be fewer than goals or more than shots, for a side or for a player, and the players always add up to their side.

**Measured against benchmarks** (20 worlds of 3 seasons, 72,300 matches; matches of ninety minutes):

| | Benchmark | Measured |
|---|---|---|
| Shots a side | 12.5 to 14.5 (the Premier League's own count has stayed between 25 and 29 a match between the two sides since 2003/04) | **12.86** |
| Shots on target a side | about 4 to 5 | **4.48** |
| Share of all shots on target | about a third (the Premier League counts 45% of unblocked shots on target; with blocked shots counted as shots that is about a third) | **34.8%** |
| Goals for every 100 shots | 10.3 on average since 2003/04, 11.9 in the best season | **10.8** |
| Goals for every 100 shots on target | about 30 | **30.9** |
| Home side's shots for each of the away side's | about 1.2 | **1.23** (14.2 against 11.5) |
| The side with more shots wins | roughly half the time | **54.6%** (draws 25.1%, loses 20.3%) |
| A quiet day and a busy one | | one side in twenty has under 6 shots, one in twenty over 21 |
| By plan | | on sight 14.9 shots (30% on target), mixed 13.0 (35%), work it in 11.1 (40%) |
| By player in a match | | forward 2.93, midfielder 1.38, defender 0.39, goalkeeper 0.011 |
| A division's leading scorer | | scores with 17.5% of his shots; the most shots by one player in a league season averages 115 |

The published figures are from premierleague.com ("Shot conversion rates and accuracy", 2024) and The Analyst; I looked them up for this report. The rest are round figures from general knowledge of the game and are marked "about". The shot count was moved once, from 12.3 to 12.9 a side, after I looked the published figures up and found the first setting just under their range.

**Two things to know.** A side's shots follow its chances only loosely (a correlation of 0.57), as they do in football: the bench's own example of a goalless draw has 17 shots against 6 from chances worth about the same. And a side can, rarely, have no shots at all.

## 4. Assists

**The rule.** For each goal, in the order they were scored:

* **28% of goals have no assist** (a penalty, a rebound, a run on his own).
* Otherwise a team-mate is drawn from those **in the eleven, other than the scorer, who had not been sent off before the goal**.
* The draw is weighted by line (forwards 3.8, midfielders 3.0, defenders 0.85, goalkeepers 0.03, for each player) and by the square of the player's effective skill, so the better passers in a side make more. A direct passing game brings more from the back.

**Measured:**

| | Benchmark | Measured |
|---|---|---|
| Goals with an assist | about 70% | **71.9%** |
| From midfielders | about half | **52.7%** |
| From forwards | about three in ten | **30.9%** |
| From defenders | about one in six | **16.2%** |
| From goalkeepers | under one in a hundred | **0.16%** |
| A division's leading maker of goals in a league season | about 10 to 18 | **10.7** on average (range 8 to 20); its leading scorer averages 17.2 |
| A player's assists in a match | | forward 0.154, midfielder 0.131, defender 0.040 |
| A player assisting his own goal, an assist from the other side, or from a player already sent off | never | **none in 72,300 matches** |

These benchmarks are round figures from general knowledge; I did not find a published breakdown by position to hold them to.

## 5. The rating

**From 1 to 10, kept to one decimal place, for each of the twenty-two starters. No luck in it: the same match always rates the same. The player's skill is not in it.**

A rating starts at about 6 and is moved by nine things.

| Part | The rule | Whose figures |
|---|---|---|
| **Start** | Goalkeeper 6.04, defender 6.01, midfielder 6.01, forward 5.83. A forward starts lower because goals are expected of him: a blank day is a poorer day for a forward than for a defender. The starts are set so that all four lines average the same over a season. | |
| **Chances made** | Did the side make more chances than its play was worth? 4.0 for each step of the day's luck, limited to 2.0 either way. A forward takes 90% of it, a midfielder 50%, a defender 10%, the goalkeeper none. | The simulation's own |
| **Chances held** | Was the other side held to fewer chances than its play was worth? The same size. A defender takes 80% of it, a midfielder and the goalkeeper 50%, a forward 10%. | The simulation's own |
| **Goals let in against chances faced** | The worth of the chances faced, less the goals conceded, limited to 2.5 either way. The goalkeeper takes 35% of it, a defender 10%. | The simulation's own |
| **The result against what was expected** | 0.18 for each point taken above or below the points expected of this side in this match. The same for all eleven. Never more than 0.54 either way. A side that beats the odds gets a little; a side that wins as expected gets almost nothing. | The simulation's own |
| **Goals** | 0.75 for the first, 0.60 for each further, at most 2.55. | The simulation's own |
| **Assists** | 0.70 for the first, 0.40 for each further, at most 1.50. | Generated (section 4) |
| **A clean sheet** | Goalkeeper 0.45, defender 0.50. | The simulation's own |
| **Cards** | A booking costs 0.30, a dismissal 1.50. | The simulation's own |
| **Condition** | The share of his own skill he brought to the match (his fitness, his morale, and whether he knew the position), compared with the rest of his eleven. Limited to 0.5 either way. A tired, unhappy or misplaced player rates lower than a fresh team-mate. | The simulation's own |

**The player of the match** is the highest rating of the twenty-two. If two round to the same tenth, the higher before rounding; then the one on the winning side.

**Worked from a real match** (Division One, the bench's first example): Manchester United 3, Tottenham Hotspur 0. United's play was worth 1.66 goals and made chances worth 1.54 on the day; Tottenham's was worth 1.17 and made 1.44. So United won comfortably while making slightly fewer chances than expected and allowing more than expected. United's goalkeeper rates 6.9 and their defenders 6.2 (a clean sheet, but they gave up more than they should have); Alan Smith, with two goals, 7.0; Gerry Yates, a goal and an assist from midfield, 7.1 and player of the match. Tottenham's midfielders rate 6.3 to 6.4 in defeat: they made more than was expected of them and were not rewarded. Section 11 has six such matches in full.

**Measured against its targets** (the same 72,300 matches; 1,590,496 ratings):

| | Target | Measured |
|---|---|---|
| R1. Average | 6.0 to 6.4 | **6.15** |
| R2. Spread (standard deviation) | 0.6 to 0.95 | **0.77** |
| R3. Ratings of 8.0 and over | 1% to 5% | **1.50%** |
| R4. Ratings of 9.0 and over | 0.02% to 0.6% | **0.08%** |
| R5. Ratings under 5.0 | 2% to 8% | **4.40%** |
| R6. Stopped at 10.0 or at 1.0 | under 0.05% | **0.003%** |
| R7. Each line's average against everyone's | within 0.15 | **goalkeepers +0.01, defenders 0.00, midfielders 0.00, forwards -0.01** |
| R8. How much of a rating the result alone explains | under 35% | **31.2%** |
| R9. A match rating and the player's skill, inside a division | -0.1 to 0.2 | **0.03** |
| R10. A season's average and the player's skill, inside a division | under 0.4 (the trial rule gave 0.63) | **0.15** |
| R11. How much one player's rating moves from match to match | 0.5 to 0.95 | **0.75** |
| R12. Best to worst inside one eleven | 1.0 to 2.6 | **1.47** |
| R13. The player of the match scored | 30% to 62% (the trial rule gave 72%) | **59.5%** |
| R14. Player of the match by line, against an even share | goalkeeper 0.5 to 2.2, defender 0.45 to 1.5, midfielder 0.6 to 1.5, forward 0.8 to 2.2 | **1.67, 0.67, 0.84, 1.64** |
| R15. Decided matches in which the losing eleven out-rates the winning eleven | 3% to 12% | **11.1%** |

Half of all ratings fall between 5.6 and 6.6, and one in twenty is over 7.5. Averages: 6.68 on a winning side, 6.07 drawing, 5.69 losing. A player who scored averages 6.99; one who made a goal without scoring 6.81; one who did neither 5.99; booked 5.90; sent off 4.55. A goalkeeper with a clean sheet averages 7.10; one who let in four or more, 4.85. The twenty best season averages in a division split by position almost exactly as the players do (goalkeepers 10%, defenders 36%, midfielders 33%, forwards 21%).

**How the targets were set, so that you can judge them.** I wrote R1 to R14 down before measuring anything. The first rule I built missed four of them (the result explained 45% of a rating and a goalscorer was player of the match 83% of the time), and I changed the rule, not the targets, until it met them. R15 is the exception: I added it after seeing that the second version of the rule, which met R1 to R14, had the losing eleven out-rating the winners in one decided match in five. That looked wrong to me in the examples, so I added the measure and moved the rule to the middle setting. I then checked the final rule on a different set of worlds and every figure agreed to within 0.1.

## 6. What an assist is worth in the rating

You asked me to investigate this, particularly for midfielders, without weighting ratings unfairly towards goalscorers. Five values, each applied to the same 72,300 matches (a goal is worth 0.75):

| An assist is worth | Midfielder who made a goal and did not score | Forward who scored | Player of the match: he scored | He made a goal without scoring | Awards to midfielders, against an even share | Midfield average against forwards |
|---|---|---|---|---|---|---|
| Nothing | 6.09 | 6.84 | 70.1% | 0.4% | 0.78 | 6.07 against 6.04 |
| 0.40 (half a goal) | 6.51 | 6.90 | 68.7% | 5.7% | 0.79 | 6.12 against 6.10 |
| 0.55 (three quarters) | 6.67 | 6.93 | 65.4% | 10.3% | 0.81 | 6.14 against 6.12 |
| **0.70 (as built)** | **6.82** | **6.95** | **59.5%** | **17.7%** | **0.84** | **6.16 against 6.15** |
| 1.00 (more than a goal) | 7.13 | 7.00 | 44.1% | 37.2% | 0.98 | 6.20 against 6.19 |

**What it shows.** Without credit for assists a midfielder who lays on a goal rates almost exactly as one who did nothing (6.09 against 5.92), and seven awards in ten go to a scorer. An assist is the main thing in the data that separates one midfielder's day from another's. At 0.70 the maker of a goal rates a little below its scorer, a goalscorer takes the award six times in ten and the maker of a goal about one time in six. At 1.00 a midfielder's assist outranks a forward's goal, which I do not think is right.

**The caution.** An assist is a generated statistic. The more it is worth, the more of a rating rests on a draw and the less on the simulation's own figures. At 0.70 that is one of the nine parts, for the one or two players a match who made a goal.

**My recommendation is 0.70.** If you would prefer a goal to count clearly more than an assist, 0.55 is the alternative: it misses the target I set for goalscorers taking the award (65.4% against a ceiling of 62%), and that target was mine, not yours.

## 7. How far the rating follows the play or the result

This is the choice I would most like your view on. The simulation holds two kinds of figure about a side's day: **how the play went** (the chances it made and held against what was expected of it) and **how the match came out** (the goals, the clean sheet, the result). They often disagree, because a side can be second best and still win. Three settings, on the same matches:

| | The result alone explains | Winning side, losing side | The losing eleven out-rates the winners | When the margin was two or more | A defender who won with a clean sheet | Lost by two or more, rated 6.5 or over |
|---|---|---|---|---|---|---|
| Follows the play more | 18.2% | 6.54, 5.80 | 19.9% of decided matches | 15.0% | 6.78 (7.8% under 6.0) | 10.9% |
| **As built** | **31.2%** | **6.68, 5.69** | **11.1%** | **8.1%** | **6.98 (3.5% under 6.0)** | **7.0%** |
| Follows the result more | 50.6% | 6.89, 5.54 | 3.0% | 2.1% | 7.18 (1.2% under 6.0) | 3.3% |

**Reading it.** Your instruction was that a rating should not simply reflect whether the team won. "Follows the play more" honours that most completely, and it is the version I built first; but then one decided match in five has the losers rated above the winners, and under that setting Manchester United's back four (the match in section 5) rated 5.9 and below after winning 3 to 0 with a clean sheet. "Follows the result more" never looks odd, and half of every rating is then just the result. I have built the middle: the result explains under a third, and the winners out-rate the losers in eight decided matches out of nine.

The numbers behind the three: chances made and held count 4.5, 4.0 or 3.0; the result against expectation 0.08, 0.18 or 0.32; a defender's clean sheet 0.40, 0.50 or 0.55.

## 8. The honest limits

You asked that the ratings be honest about what the data can support. These are the places where the data is thin, and I would rather you saw them now than in Stage 2.

1. **Team-mates in the same line often rate alike.** The simulation works at the level of the team and its three lines. What separates one defender's day from another's is only a goal, an assist, a card and his condition. In a quarter of all lines (24.9%) every player rates within 0.1 of the others, and the average gap from best to worst inside a line is 0.55. The example of Stockport's cup win in section 11 shows it plainly: all eleven Brighton players rate between 5.6 and 5.8. I could spread them with a figure drawn for each player from the separate source of luck, as shots are, but that would be invented, and I have not done it.
2. **A season's average does not spread players far apart.** Nine players in ten finish a season between 5.89 and 6.43, and the best in a division is about 6.9. This follows directly from keeping skill out: a rating says how a player's days went against what could be expected, not how good he is. So in Stage 2 a season's average will show who has had a good season for a player of his level, and should sit beside goals and assists, not replace them. Skill and value stay where they are.
3. **One decided match in nine** still has the losing eleven rated above the winners (section 7).
4. **Shots follow the chances only loosely**, and a player's shots are drawn by position and skill, not by anything he did in the match.
5. **The goalkeeper's day is the finishing on the day.** The simulation draws goals from the worth of the chances. It does not know a good save from a bad miss. The record credits the gap to the goalkeeper and, a little, to his defenders, and it does not mark forwards down for it beyond the goals they did not get.
6. **Substitutes.** The game has none in a match, so only the eleven starters are rated.

## 9. What it costs

**Time.** Working out a week's records adds about one thousandth of a second on this machine. In a phone-size browser with the processor slowed six times a week's results took 17.3 thousandths of a second with the record and 6.9 without, once a week, when the results are worked out. A screen frame is 16.7, so it is well under two frames and is not something a player would notice.

**The size of a saved game.** This is the real cost.

| Game | Packed, before | Packed, with the record | More |
|---|---|---|---|
| One manager, first season, week 20 | 85 K | 104 K | 19 K (22%) |
| One manager, second season, week 40 | 103 K | 134 K | 30 K (29%) |
| Four managers, second season, week 40 | 110 K | 150 K | 40 K (36%) |
| The heaviest in ten seasons, one manager | 127 K | 157 K | 30 K |
| The heaviest in ten seasons, four managers | 134 K | 175 K | 41 K |
| The heaviest in ten seasons, eight managers | 143 K | 196 K | 53 K |

About 25 K of that is the players' seasons: some 1,000 players carry a record of about 45 to 65 characters each, and numbers do not pack well. The rest is the managers' reports, about 550 characters a match.

**This is more than the proposal led you to expect, and I should say so.** The proposal estimated about 7% of a save before it is packed. As text that was about right (8% to 11% for one manager). But a saved game is stored packed, the old content packs to about a seventh of its size, and the new numbers pack much less well, so the share of the packed save is three times the share of the text. Shots, shots on target and assists, which were not in that estimate, are a small part of it (about 2.4 K of the 25 K).

**Whether it fits.** The game keeps up to nine saves in the browser's storage (the autosave and eight named saves). I played the heaviest case I could construct, eight managers to the tenth season, and saved it to all nine through the game's own Saves screen in a phone-size browser:

* All nine were really stored: **2.38 million characters**. That browser (Chromium, which is what Chrome and Samsung Internet are built on) then had room for about 2.8 million more.
* Before this stage the same nine would have been about 1.76 million.
* The smallest limit I know of among phone browsers is about 2.6 million characters (Safari on an iPhone). **That figure is from general knowledge; I could not measure it here.** Against it, the heaviest case uses about 92% where it used 68%. One manager at the tenth season uses about 74% where it used 60%.

So on your own phone there is ample room. On an iPhone, someone with eight managers, ten seasons played and all nine saves full of such games would be close to the limit, and a game that goes on for many more seasons will reach it sooner than it would have.

**What I did to keep it down.** A player's record is stored as a short list of numbers, not named fields (half the size as text). Each manager's reports are kept once, in one place, and not inside the fields the game copies when it changes manager (which would have stored the current manager's twice).

**If you want it smaller**, what each part of a player's record costs in a packed save: his last five ratings 6.8 K, last season's line 4.9 K, best rating, awards and clean sheets together 2.5 K, shots and shots on target 2.4 K. The core (matches, goals, assists, average) is about 8.5 K. My recommendation is to accept it as it is; every part there is one you asked for or one Stage 2 will show.

**Something I noticed and did not change.** When the browser's storage is full, the existing game keeps the save in memory without telling the player, and it is lost when the page closes. That has always been so. A warning would be a small piece of work for a later slice if you want it.

## 10. A defect found in the existing game, not changed

**Since 1.5.0, a goal scored in extra time of a cup tie has been added twice to the scorer's season goals.** One function adds the extra-time scorers' goals, and the match then adds a goal for every scorer again. It applies to any tie settled in a single match: the two domestic cups and a European final. Two-legged European ties are not affected, and a club's all-time scorers list counts correctly. It is in live 1.7.0 and in the 1.8.0 candidate. (Before 1.5.0 extra-time goals were not credited to any scorer; 1.5.0 began crediting them and counted them twice.)

* **How much.** About 22 goals a season across the whole game (130 goals for 117 players in six simulated seasons). For any one player it is rarely more than one.
* **What it touches.** The goals shown on the squad list and on a player's page, and anything read from them.
* **What it does not touch.** Results, tables, or the new record.
* **The new record counts each goal once.** So for a player who has scored in extra time of a cup tie, the record's goals are one fewer than the old counter. The tests hold the difference to exactly that: in 253,771 player-weeks the two agree in every case once those goals are allowed for.

**I have left it exactly as it is**, because correcting it changes a figure in the existing game and you have not asked for that. It matters for Stage 2, where the old counter and the new record would be shown near each other and would disagree for those players. **My recommendation is to correct the old counter (a one-line change) as its own small approved change before Stage 2**, with the regression tests updated to expect exactly that difference. It is your decision.

## 11. Six real matches, as the engine recorded them

From the first world of the bench (seed 81000), first season. An asterisk marks the player of the match. "Worth" is what each side's play was worth before luck; "chances" is what they were worth on the day.

**A league match.** Division One, week 1. **Manchester United 3, Tottenham Hotspur 0.** Worth 1.66 : 1.17. Chances 1.54 : 1.44. Shots 14 : 12. On target 5 : 5. Possession 50% : 50%.
Goals: 6' Alan Smith (no assist); 60' Gerry Yates (no assist); 71' Alan Smith (made by Gerry Yates). Booked: Reid, Hodges, Jones.

| Manchester United | | Rating | Shots (on target) | | Tottenham Hotspur | | Rating | Shots (on target) |
|---|---|---|---|---|---|---|---|---|
| GK | Billy Burrows | 6.9 | 0 | | GK | Simon Gibson | 5.5 | 0 |
| DEF | Geoff Morgan | 6.2 | 0 | | DEF | Rhys Dwyer | 6.0 | 2 (0) |
| DEF | Matt Kerr | 6.2 | 2 (0) | | DEF | Ian Hanlon | 5.9 | 0 |
| DEF | Stuart Davies | 6.2 | 1 (1) | | DEF | Kenny Hughes | 6.1 | 0 |
| DEF | Dave Jones (booked) | 5.9 | 0 | | DEF | Owen Murphy | 6.0 | 1 (1) |
| MID | Iain Hodges (booked) | 5.3 | 1 (1) | | MID | Paul Slater | 6.4 | 2 (1) |
| MID | Graham Parker | 5.8 | 1 (0) | | MID | Kerry Stevens | 6.3 | 1 (1) |
| MID | Gerry Yates, goal, assist | 7.1 * | 1 (1) | | MID | Chris Harrison | 6.4 | 2 (1) |
| MID | Scott McDonald | 5.6 | 0 | | MID | Ray Fox | 6.4 | 1 (0) |
| FWD | Alan Smith, 2 goals | 7.0 | 5 (2) | | FWD | Gerry McDonald | 6.4 | 2 (0) |
| FWD | Fraser Thomas | 5.7 | 3 (0) | | FWD | Trevor Reid (booked) | 6.2 | 1 (1) |

This is the kind of match section 7 is about: a clear win in which the losers had the better of the play against what was expected.

**A goalless draw.** Division Two, week 1. **Ipswich Town 0, Port Vale 0.** Worth 1.40 : 1.28. Chances 1.13 : 1.24. Shots 17 : 6. On target 6 : 2. Port Vale's goalkeeper Jon Whitworth 7.2 (player of the match) and their defenders 6.9 to 7.2; Ipswich's goalkeeper 6.9 and defenders 6.5 to 6.6; midfielders 5.5 to 5.6 and 6.2 to 6.4; Ipswich's forwards 4.9 and 5.0 after seven shots between them and no goal from chances below what was expected.

**A cup tie decided in extra time.** League Cup, week 3. **Northampton Town 3, Blackpool 2.** Worth 1.44 : 1.39. Chances 1.68 : 1.53. Shots 17 : 23. On target 10 : 10. Goals: 1' Paul Turner (made by Matt Fletcher); 57' Steve Miller (no assist); 65' Dennis Anderson (no assist); 68' Simon Knight (no assist); 106' Dennis Hill (made by Frank Adams). Northampton: Turner 7.3 (player of the match), Hill 7.2, Adams 7.1 with an assist from midfield, Miller 7.0, Fletcher 6.7 with an assist from defence, the other defenders 5.9 to 6.1, goalkeeper 6.0. Blackpool: Knight 6.6, Anderson 6.4, Rhys Whelan 5.9 from seven shots, defenders 5.1 to 5.2, goalkeeper 5.0.

**A heavy defeat.** Division One, week 2. **Queens Park Rangers 8, Coventry City 2.** Worth 1.75 : 0.92. Chances 2.16 : 1.02. Shots 24 : 19. On target 12 : 5. Barry Taylor three goals and an assist, 9.1 (player of the match); Les Stevens two goals and an assist, 8.2; Fraser Williams three assists and no goal, 7.9; Paul Pearson a goal and an assist, 7.9; Carl Foster booked and then sent off, 4.0. Coventry's goalkeeper 4.6, defenders 4.6 to 5.0, their two scorers 6.3 and 6.4.

**A win against the run of play.** League Cup, week 3. **Stockport County 1, Brighton & Hove Albion 0.** Worth 0.80 : 2.25. Chances 0.76 : 2.31. Shots 11 : 13. On target 3 : 2. Possession 34% : 66%. Stockport's Craig Baker, a defender who made the only goal, 7.8 (player of the match); goalkeeper Malcolm Whelan 7.7; the other defenders 7.0 to 7.2; the scorer Billy Wilson 6.9. All eleven Brighton players rate between 5.6 and 5.8: nothing in the data tells one from another.

**A match with a dismissal.** Division Two, week 1. **Newcastle United 2, Sheffield Wednesday 1.** Worth 1.25 : 1.08. Chances 1.26 : 1.13. Colin Mitchell, a midfielder who made the equaliser and did not score, 7.0 (player of the match), ahead of the two scorers at 6.9 and 6.7. Perry Parker, booked and sent off, 4.1.

The full record of each, player by player, is in `tools/reference/records-balance-stage-1.txt`.

## 12. Proof that nothing existing has changed

**The new suite, `test-match-records.js`: 123 checks, all passing.**

| What it holds the engine to | How |
|---|---|
| **Results** | 10,728 matches in four worlds (two with tactics, a focus, a priority player and a retraining course chosen; one hot-seat) against the engine as it stood at the end of the training milestone: score, scorers, minutes, cards, injuries, bans, gate, chances and possession identical in every one. |
| **Team selection and approved tactics** | The same eleven in the same places, and the same plan, in every one of those matches. Every manager's own selection identical every week. |
| **Player development** | Every player's skill, potential, age, value, wage, fitness, morale, injury, ban, goals, appearances, cards, club, position and contract identical in all 368 weeks. |
| **Finances** | Every field of every club identical in all 368 weeks. |
| **The whole saved game** | Identical every week apart from the three records, and identical to 1.8.0 when nothing is chosen. |
| **That the comparison is honest** | It leaves out the three records by name and by place and nothing else: a point of skill or fitness, a goal, a balance, a league table, a selection, a result, or a field of the same name anywhere else is each noticed (18 checks). |
| **The game's luck is not drawn on** | Working out 1,280 match records between two weeks leaves the next week exactly as it would have been. Read from the source: the record's functions never call the game's random numbers, and outside its own functions the engine touches the record in five places, each of them writing it. Nothing reads it back. |
| **Switched off** | No statistics, ratings, record or report is written, and the saved game is byte for byte the old one. Both rules switches turn it off. |
| **Nothing impossible** | 7,230 matches, among them cup ties, European matches, and ties decided in extra time and on penalties: every check in your list, and that a shoot-out adds no shots. The bench repeats the same checks over its 72,300 matches. |
| **Recorded once** | The record written at the match is the same object for the rest of the week; a manager's stored report is read back unchanged in every later week of the season (over 1,000 readings in each world); reading every record changes nothing. |
| **One set of figures** | Every player's season record is exactly the sum of his match records, in every field. A manager's stored report is the match's own record. |
| **The rating rule** | Every recorded rating is exactly what the rule gives. Each part moves it as written. Skill is not in it: the same day from players half as good again gives the same ratings. |
| **Seasons** | This season, one line for last season, nothing older. Reports begin again each season. |
| **Older saved games** | Saves from the training milestone, 1.8.0 and 1.7.1 open with nothing invented; records begin with the next match; a save with records opens in each of those older engines, plays on, and comes back. The save format is still 4. |
| **Hot-seat** | Four managers: each reads his own club's reports, kept once under his own number; they survive a save. |
| **Cost** | Time and size inside limits. |
| **The bench** | Every line inside its range on a smaller sample. |

**The older suites.** All 29 still pass. Four of them compare a whole saved game with an older engine (`test-equivalence.js`, `test-tactics.js`, `test-training.js`, `test-retraining.js`). As you asked, they now leave out only the new records, by name and by place, and still notice any unintended change; the new suite proves that.

**The full regression on this build** (`index.html` md5 `2f04c1a4c41d1a07203162807ef0c338`):

| Check | Result |
|---|---|
| All 30 test suites | Pass |
| The tactics balance bench against its 1.8.0 record | Identical, line for line |
| The training balance bench (200 worlds of 10 seasons) against its approved record | Identical, line for line |
| The retraining balance bench against its approved record | Identical, line for line (the two accepted exceptions as recorded) |
| The records bench (20 worlds of 3 seasons) | Every line inside its range; run twice, the same both times |
| Match pictures: 198 frames, 61,248 player pictures, 1,717 ground tiles, 36 whole matches event by event | Pixel for pixel and event for event the references |
| Every screen at 378 stops, on a phone and on a desktop, against the approved training build | **No differences.** The saved games at the end of the six journeys differ only by the records: with the records left out they have the same fingerprint and the same length as the training build's |
| The same under `?rules=1.8`, against the 1.8.0 candidate | Only the four Help stops differ, as they have since training was added. The saved games are identical |
| Keyboard (8,169 controls), layout at every stop and size, the match screen's boxes, the viewport audit | Pass |
| Saved games across a real update, both ways, with the training milestone, 1.8.0, 1.7.0 and 1.6.0 | All eight pass |
| Soak (ten matches, memory, offline, hot-seat), hair audit | Pass |
| Phone frame pacing (your phone's size, processor slowed six times) | Pass: no more than 1% of frames slower than 30 a second |
| The records in a phone-size browser (`tools/records-probe.js`) | 18 checks pass: time, offline, hot-seat, nine heavy saves |

**Three things about that run, for completeness.** (1) The first time through, the screen comparison reported six differences, all of them "the saved game after the journey differs". That was correct and expected: a saved game now holds the records. The comparison tool could not tell a record from a real difference, so I taught it to take a second fingerprint without the records (left out by name and by place, as in the engine tests), recorded the screens again and compared: no differences, and the fingerprints without the records equal the training build's exactly. (2) After the suites had run I changed three files that are tools or tests and not the game: that comparison tool; the bench (I removed two timing lines that were unreliable while other work was running); and one line of the new suite (to allow for the double-counted goal in a European final as well as a domestic cup tie). I re-ran the new suite and the bench afterwards. The game's own files did not change during or after the run. (3) In the phone-size browser the hot-seat check played its three weeks through the page's engine and not by walking the hand-over screens; the hand-over screens themselves are covered by the soak audit and by the hot-seat journey in the screen comparison.

## 13. What Stage 1 does not do

* **No screen shows any of this.** That is Stage 2, and it is not started.
* **Nothing reads the record to decide anything**: not morale, value, wages, transfers, selection, the computer managers or the board. If you ever want form to matter, that would be a new mechanic and a separate decision.
* **No scouting.** Stages 3 and 4.
* **The in-game note** about shots and assists being generated will be written with the screens that show them. The existing note under a result ("Estimates from the match simulation, not counted from individual passes and shots") is unchanged.

## 14. Decisions for you

1. **The rating rule** (section 5). Approve it, or tell me which way to move it.
2. **Play or result** (section 7). The middle setting as built, or one of the other two.
3. **What an assist is worth** (section 6). 0.70 as built, or 0.55.
4. **Shots, shots on target and assists** (sections 3 and 4). Approve the rules as measured, or ask for a change.
5. **The size of a saved game** (section 9). Accept it, or tell me which part to leave out.
6. **The extra-time goals counted twice** (section 10). Correct the old counter as its own small change before Stage 2, or leave it.
7. **Whether to begin Stage 2**, the screens. I will not start it without your word.

## 15. Where it is and how to check it

* **Branch** `milestone-3-ratings`, made from the completed training milestone (`milestone-2-training` at `37e642f`, which has not moved). Pushed. Not merged, not deployed, not tagged.
* **The game:** `soccer-manager-91.html` opens from disk and plays exactly as the training milestone build does. There is nothing new to look at in it.
* **The engine:** one block of functions above `pickScorer` in `engine.js`, five wiring lines elsewhere, and `CFG.RECORDS`.
* **To run:** `python3 build.py`, then `node test-match-records.js`; `node tools/records-balance.js --worlds 20 --seasons 3 --assists --follow --examples --cost` for the measurements in this report; `node tools/records-probe.js .` for the phone-size browser (needs Playwright).
* **Kept for the proof:** `legacy/engine.training5.js`, the engine exactly as it stood when you approved the training milestone.
