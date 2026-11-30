# Milestone 3: player ratings, match reports and opposition scouting

## Scope and feasibility proposal

> **Milestone 3 is complete (30 November 2026).** John approved all four stages and formally closed the milestone on 30 November 2026 at 12:19. Stage 1 (the rating rules, shots, shots on target, assists and their records): `RATINGS-STAGE-1.md`. Stage 2 (match reports, player form and season statistics screens, with the extra-time goals correction and the failed-save safeguard): `RATINGS-STAGE-2.md`. Stage 3 (the free agents' counters correction, and the scouting rules and their balance): `RATINGS-STAGE-3.md`. Stage 4 (the scout report screen, the grades of his Option B, the last five results): `RATINGS-STAGE-4.md`, which has his closing decisions at its head and identifies the final approved checkpoint. Approved, not released: nothing is merged to `main`, deployed or tagged.

> **John's decisions on this proposal (28 November 2026, 17:16). Approved, in four stages, with one change to what was recommended.**
>
> 1. **Ratings: approved as a record of the existing simulation, not a new mechanic.** "I don't want to disturb the match engine, tactics balance or training systems we've already approved." They must be "informative and not simply a reflection of the player's existing skill, or whether his team won", and "honest about what the underlying data can support".
> 2. **Shots, shots on target and assists: included from Stage 1** (the proposal had recommended leaving shots out or deciding later). His conditions: generated consistently from the simulation's existing chances and results; assists from eligible team-mates, with sensible rules for goals that would have none; never an impossible figure (more on target than shots, fewer on target than goals, a player assisting his own goal); recorded once at match completion and never recalculated when a report is opened; a separate deterministic random source, so that the new statistics cannot alter existing results or the random-number sequence; the same figures in match reports, player records and season summaries; the matchday highlights stay illustrative, with no need for every generated shot to appear on screen. "I understand that these will be supplementary statistics generated from the existing simulation, rather than individually simulated passes and shots. Please document that distinction clearly."
> 3. **Also asked for:** an investigation of how assists might contribute to ratings, particularly for midfielders, without unfairly weighting ratings towards goalscorers; and the realism and distribution of the generated statistics measured against sensible football benchmarks "before we consider the mechanics approved".
> 4. **Distance covered, tackles, pass completion and the like: out of scope.** "I don't want to invent unnecessary data."
> 5. **As recommended:** ratings from 1 to 10 shown to one decimal place; recorded for first-team players in all four divisions; this season's records and a summary of the previous season; a manager's own earlier match reports can be reopened during the season; scouting through the scout already employed, with no weekly administration; scouting reports describe and do not tell the manager which tactics to choose.
> 6. **Four stages, each stopping for his approval.** Stage 1: rating rules, shots, shots on target, assists and the underlying records, with a full measurement and balancing report; no new screens. Stage 2: match reports, player ratings, form and season statistics screens. Stage 3: opposition-scouting mechanics and balancing. Stage 4: scouting screens.
> 7. **Testing:** proof that the new records and statistics cannot change existing match results, player development, finances, team selection or approved tactics; statistical consistency; save compatibility; hot-seat; offline operation; mobile performance. "Existing saved games must remain compatible. Older matches should not be given invented historical statistics."
> 8. **Branch and production:** a new development branch from the completed training milestone (`milestone-3-ratings`). Live 1.7.0 untouched, `main` unchanged, the 1.8.0 candidate frozen at `6baa8d0`, the training milestone preserved. No merge to `main`, no public deployment and no release tag without his explicit approval.
>
> **Stage 1 is reported in `RATINGS-STAGE-1.md`.** Where that report and this proposal differ (the rating rule as measured, shots and assists in Stage 1), the report is the later word.

28 November 2026. **A proposal only. Nothing is built, and nothing will be until you have approved a scope.** It follows your approval of the Training and Player Development milestone and your request for "the proposed scope, mechanics and development plan for review before any coding begins".

## The outcome

**It is feasible, and it can be done without changing a single result.** Most of what a rating and a match report need is already worked out inside the match simulation and then thrown away or not shown. Recording it and reading it back is safe, small, and provable in the way "nothing chosen is 1.8.0" has been proved for tactics and training.

**There is one limit you should know before anything else.** The simulation decides a match between two teams. It works out each side's strength line by line, the share of the ball, and what each side's chances are worth, and draws the goals from that. It then decides who scored, who was booked and who was hurt. It does not simulate a pass, a shot, a tackle or a run. So:

* **A player rating can be genuine.** It can be built entirely from what decided the match and what happened to the player in it.
* **Possession and the worth of each side's chances are genuine** and are already shown after every match.
* **Shots, shots on target and distance covered do not exist in the simulation.** The only place a shot or a run appears today is the match pictures, which are illustration and are exactly what you have ruled out as a source. Section 2 says what could be done about each. My recommendation is to leave distance covered out, and to make shots your decision with the facts in front of you.

**What I recommend:**

1. **Ratings are a record of the simulation, not a new mechanic.** The engine works out each player's rating at the moment of the match, from the match's own figures, for every match in the game. It draws no random number and nothing reads it to decide anything, so every result stays exactly as it is today.
2. **Four stages, each stopping for your approval,** as tactics and training did: the rating rule and its measurements; the screens for ratings, reports and records; the scouting rules and their balance; the scouting screens.
3. **Scouting tells the truth and is tiered by the scout you already employ.** No new weekly task. It never reveals another human manager's plan.
4. **Scouting is the only part that can move the balance, and its ceiling is already known:** a manager who knew every opponent's whole plan and answered it perfectly would gain about one league point a season over setting his best plan once. Section 6.

Ten decisions for you are in section 12.

## 1. What the simulation knows today

Measured on the game as it stands: 6 worlds of 2 seasons, 14,460 matches. The tool is `tools/match-data-audit.js`. It changes nothing.

**What a match is, in the engine.** In order:

1. The two elevens, and the position each man is played in. Each man counts for his skill, his fitness, his morale and whether he is in a position he knows.
2. Each side's plan (mentality, passing, pressing, shooting).
3. From those: the home side's share of the ball, and what each side's play is worth in goals **before luck**.
4. The day's luck in making chances, which gives the figure the game already shows as "chances worth".
5. The goals, drawn from that figure.
6. Who scored each goal, and in which minute. Then bookings, dismissals and injuries. Then the gate.

**What is not in it:** passes, shots, saves, tackles, assists, corners, substitutions, or where anybody ran. No player has a performance of his own beyond a goal, a card or an injury.

**How much happens.**

| | |
|---|---|
| Matches | 29 a week across the whole game, about 1,200 a season |
| A match has | 2.76 goals, 2.60 cards, 0.55 injuries |
| Starters with any event of their own in a match | **23%.** The other 77% have none. |
| Possession | from 11% to 89%; within about 8 points of 50% in two matches in three |
| Chances worth | 1.36 goals a side on average |
| The day's luck in making chances | small: about 15% either way |
| The luck of finishing (goals against chances) | large: about 1.2 goals a side either way |

Two things follow. A rating built only from a player's own events would be blank for three players in four. And most of what makes one match different from another is finishing: whether the chances went in.

**What is kept today.** Of your own matches: the opponent, the score, possession, chances and both sides' plans, for each week of the season. (The opponent's plan is recorded and never shown.) Of every player: appearances, goals, bookings and dismissals this season. A saved game is about 740 thousand characters before it is compressed, with 2,082 players at about 248 characters each.

**The match pictures.** The viewer takes the goals and cards from the official record. Everything between them (the chances saved or missed, the corners, the tackles) is choreography from the viewer's own seed, written to illustrate the match and never to measure it. None of it can be a source for a statistic. That was already the game's stated rule: the note under the result reads "Estimates from the match simulation, not counted from individual passes and shots."

## 2. Which statistics can be genuine

| Statistic | In the simulation today? | What I propose |
|---|---|---|
| Score, scorers and minutes | Yes | Show, as now |
| Possession | Yes | Show, as now |
| Chances worth (in goals) | Yes | Show, as now |
| **What was expected before the match** (each side's play before luck) | Yes, but not recorded | **Record and show.** It turns the other figures into a story: "You were expected to lose by a goal and drew." |
| Both plans | Yes, recorded, the opponent's not shown | Show after the match |
| Bookings, dismissals, injuries, the gate | Yes | Show |
| Who played out of position, and at what share of his skill | Yes | Show |
| Clean sheets | Yes, from the score | Count for goalkeepers and defenders |
| Fitness used | Yes (every starter loses fitness; more under a high press) | Could stand in for "work rate" if you want something of the kind |
| **Player rating** | No | **Worked out from the above. Section 3.** |
| **Shots and shots on target** | **No** | Your decision. See below. |
| **Assists** | **No** | Your decision. See below. |
| **Distance covered** | **No** | **Leave out.** The engine has no movement at all. The only running is in the pictures. |
| Passes, pass completion, tackles, corners, fouls, offsides | No | Leave out, for the same reason |

**Shots and assists: what the choice really is.** The engine could draw them itself, the way it already draws who scored and in which minute: after the score is decided, by a fixed rule, from its own figures. Shots would follow from the worth of a side's chances and could never contradict the score (shots on target would never be fewer than goals). An assist would be drawn for each goal from the scorer's team-mates. They would be drawn once, kept in the record, and be the same wherever they are shown.

* **For:** managers read shots at a glance, and an assist gives midfielders something of their own.
* **Against:** they would be detail added after the result, not something the result depended on. "Chances worth 1.9 goals" is what the simulation really worked with; "14 shots, 6 on target" would be a picture of the same number. And the match pictures would not match them shot for shot, because the pictures are a selection of highlights from their own seed and the matchday is closed.

I recommend deciding this after the first stage, when you can see the reports with the genuine figures only. If you then want shots and assists, they are a small addition with the same safeguards. I recommend against ever taking them from the pictures.

## 3. Player match ratings

### 3.1 The principle

The engine gives every player who starts a match a rating from 1 to 10, at the moment the match is played, for every match in the game and not only yours. It uses only figures the match itself produced. It draws no random number. Nothing in the game reads it to decide anything: not morale, not value, not wages, not transfers, not team selection, not the computer managers. It is a record.

That is what makes it safe. With ratings switched on, every match, every player's skill and every saved game would be identical to the game without them, apart from the new record itself, and that would be proved match for match.

### 3.2 What goes into a rating

All of it is in the simulation already.

| Part | For whom | What it measures |
|---|---|---|
| **How his line's side of the match went, against what was expected** | Attackers and midfielders: the chances the side made, against what its play was worth before luck. Defenders, midfielders and the goalkeeper: the chances the other side was held to. | Whether the team's attack or defence did better or worse than it should have against this opponent. The opponent's strength is already inside "what was expected", so a draw away to a much better side scores well. |
| **Goalkeeping** | The goalkeeper, and a little for defenders | Goals conceded against the worth of the chances faced. A keeper who lets in one from chances worth 2.4 has had a good day by the simulation's own account. |
| **The result** | Everyone | Win, draw or loss, lightly. |
| **His own events** | The player | Goals, most of all. Bookings and dismissals against him. A clean sheet for the goalkeeper and defenders. |
| **His standing in his line that day** | The player | His effective skill beside his line-mates': fitness, morale and whether he was out of position all show here. |

Extra time counts as part of the match. A player sent off or injured is rated on the match as it was.

### 3.3 A trial, to see whether it is worth looking at

I tried a first rule of exactly this kind over the 14,460 matches (318,104 ratings). **It is not the proposed rule.** The rule would be designed, measured and approved in stage 1. The trial is only to show what the simulation's own figures can support.

| | Trial |
|---|---|
| Average rating | 6.1 |
| Between 5.5 and 7.5 | 80% |
| 8 or more | 1.8% |
| 9 or more | 0.1% |
| Under 5 | 3.4% |
| Lowest and highest | 2.2 and 10.0 |
| The best player of the match had scored | 72% of matches |
| The best player of the match was on the winning side | 73% |
| One player's rating from match to match | varies by about 0.7 |
| Season averages across players | 5.2 to 7.0 |

So the spread is there: an ordinary match is a 6, an 8 is an event, and the best player on the pitch is usually a scorer on the winning side but not always.

### 3.4 What a rating in this game can and cannot tell you

I would rather you knew this now than found it on your Galaxy.

* **It can tell you** who had the goals, which part of your side beat or fell short of what was expected of it, how your goalkeeper did against the chances he faced, and who was carrying tired legs or playing out of position. Over five matches it shows who has been in a side that is playing well.
* **It cannot tell you** which of two centre-backs played better in a match where neither scored nor was booked. The simulation never knew. In the trial, two players of the same line in the same side differed by 0.7 on average, but all of that came from goals, cards and their standing in the line.
* **Form is a record, not a forecast.** The engine has no hidden "form" that makes a player likelier to play well next week. What really carries forward is his fitness and his morale, which the game already shows. A run of good ratings means good things happened, and no more.
* **A season's average partly restates skill.** In the trial it agreed with skill, inside a division, about two thirds of the way (a correlation of 0.63). Stage 1 would aim to keep the rating informative beyond what the squad list already shows.

### 3.5 The alternative I am not recommending

Ratings could be made the cause of a result and not a summary of it: each player would have a good or a bad day, drawn before the match, and the team's strength would be built from those days. A rating would then say who really won you the match. But it would change every result in the game, need the whole balance of tactics and training measured again, and break the identity with 1.8.0. If it is ever wanted it is a milestone of its own. Decision 1.

### 3.6 Form and the season average

* **Form:** his last five ratings, newest last, for example 6.2, 7.4, 5.8, 6.6, 8.1. Shown on his own page, with a compact mark on the squad list if you want one (stage 2 would bring you options, as it did for second positions).
* **Season average,** with the number of matches behind it, and his best rating of the season.
* A match he did not start leaves his form as it was.

## 4. Match reports

**For your own match,** in place of today's two lines under the result:

1. The score, the scorers and minutes, as now.
2. **Player of the match,** from either side.
3. **The figures:** possession; chances worth; and new, what was expected before the match, so that the three can be read together. One plain sentence would read them for you, for example "You had less of the ball but made the better chances, and deserved more than a draw."
4. **Both elevens with their ratings,** your own first. A mark for anyone out of position, booked, sent off or injured.
5. **How they played:** the opponent's plan in this match, which the game already records and has never shown.
6. The gate, as now.

**For the other matches of your division:** the score as now, and the player of the match.

**Past reports.** The ratings from each of your own matches would be kept for the season, so that a report can be opened again from the results list. It is small: 22 numbers a match.

It stays one screen. Nothing in it needs a decision from the manager, and Instant results would still be instant.

## 5. Season-long player records

For each player, for the current season:

* appearances, goals, bookings, dismissals (already kept);
* **average rating, best rating, and matches rated;**
* **player-of-the-match awards;**
* **clean sheets,** for goalkeepers and defenders;
* assists, only if decision 2 goes that way.

And one line kept from last season (appearances, goals, average rating), so that a player's page can show "last season: 38 matches, 9 goals, 6.7".

From those, with nothing more stored: your player of the season in the season review; the best-rated players of your division; and a club record for the best season's average.

I propose this season and last, not a whole career, to keep saved games small. Decision 6.

## 6. Opposition scouting

### 6.1 What a manager can know today

The fixture on Home says one thing the next opponent is "known for", which is one of its three style settings and deliberately not the whole plan. He can browse any club's squad. After playing a club he has seen the result, possession and chances, but not how they set up.

### 6.2 What is truly knowable about a computer club

Its way of playing is not random, so a scout can report it truthfully.

* **Its style is fixed for the life of a game:** how it passes, how it presses and how it shoots.
* **Its mentality follows a rule:** it attacks at home against a weaker side, sits back away to a stronger one, and is balanced otherwise.
* **It answers your formation:** with more midfielders than you it keeps the ball, with fewer it goes long.
* **It always lines up 4-4-2.**
* **Its strengths:** the strength of its likely defence, midfield and attack, beside yours and beside its division's average.
* **Its players:** its best, its top scorer, and (once ratings exist) who is in form. Who is injured or suspended.
* **Its results:** the last five, home and away, goals for and against.

### 6.3 What a scout report would be

One card for the next opponent, reached from the fixture on Home. How much it says depends on the grade of the scout you already employ (the game's four grades), so there is nobody to send anywhere and nothing to do each week.

| Your scout | The report adds |
|---|---|
| Useless | What is public today: the one thing they are known for, the table, their results |
| Average | Their last five results set out, who is missing, and which of their three lines is strong or weak beside yours |
| Good | Their whole style: passing, pressing and shooting |
| Excellent | What they are likely to do against you this week (their mentality, and how they will answer your midfield), and their players in form |

Three rules:

* **A report is never wrong.** A better scout tells you more, not something more accurate. An unreliable report is harder to read and no more fun.
* **It never reveals another human manager's plan.** In hot-seat, a rival's club shows only what is public: squad, results, who is missing.
* **It describes; it does not choose your plan for you.** Whether it should also say "a direct game does well against a high press" in a line is decision 9.

### 6.4 Balance

Scouting is the one part of this milestone that can change results, because a manager who knows a plan can answer it. The ceiling was measured exactly in the tactics milestone (`tools/reference/tactics-balance-1.8.0.txt`, section 7), over a 30-match league season against the computer clubs as they play:

| Your players | The best plan left on all season | The best plan chosen match by match, knowing theirs |
|---|---|---|
| 4 points worse than theirs | +1.06 points | +2.03 |
| Equal | +0.84 | +1.81 |
| 4 points better | +1.83 | +2.26 |

So perfect knowledge of every opponent's plan, perfectly answered, is worth **between 0.4 and 1.0 league points a season** more than a good plan set once. For scale, one skill point on every player is worth 1.35. That is the most scouting could ever give, and an Excellent scout already costs a wage.

Two more facts keep it modest. A computer club's style never changes, so a manager who plays a club twice and remembers has most of the report already. And scouting adds nothing to what the simulation does; it only tells the manager sooner.

Stage 3 would measure what each scout grade is really worth, with a bench that plays a manager who follows the report, before any screen is built.

## 7. How it fits the simulation and saved games

* **Where a rating is made:** inside the match, after the result is settled, from figures the match has just worked out. Exact, with nothing approximated afterwards.
* **No random number** is drawn for ratings or records. If shots and assists are ever added, they would use a separate source of luck of their own, so that the game's own run of luck, and so every result, is untouched.
* **A record only.** The same discipline as the training record: a test that plays whole seasons with and without and finds every match and every saved game identical apart from the record.
* **The rules switches.** With `?rules=1.8` or `?rules=1.7` nothing is recorded and nothing is shown.
* **Saved games.** The format stays at 4. The new fields are optional and absent in every existing save. An older version ignores them. A game carried into the new version simply starts its records from that week. Saves would be checked both ways against the candidate, 1.7.0 and 1.6.0, as for every slice so far.
* **Size.** A form line and a season's totals are about 48 characters a player. For every first-team player of the four English divisions that is about 49 thousand characters, 7% of a save before compression. Stage 1 would confirm that eight saves still fit on a phone.
* **Hot-seat.** Records are kept on the players and on each manager's own results, so each manager's reports are his own.
* **The match pictures.** Untouched. They already take goals and cards from the official record.
* **The computer managers.** They do not read ratings or scouting. Their selection and plans stay as they are.
* **The 1.8.0 candidate and training.** Unaffected. This would be built on a new branch on top of the completed training work, and would be no part of 1.8.0. Decision 10.

## 8. What would need to be recorded

| Kept where | What | New? |
|---|---|---|
| Each match as it is played (used at once, not all kept) | What each side's play was worth before luck | New: worked out today and discarded |
| Each of your own matches, for the season | The 22 ratings, the player of the match, what was expected | New |
| Each first-team player | His last five ratings; this season's total, count and best; awards; clean sheets | New |
| Each first-team player | One line for last season | New |
| Each club | Nothing. A club's report is read from its players and results when it is asked for | |

Nothing else. No history of every match in the game is kept.

## 9. Proposed stages and testing

| Stage | What | You would see | Risk to the game |
|---|---|---|---|
| **1. The rating rule and the records** | The engine records what was expected, works out ratings, keeps form and season records. A bench measures the ratings. No screens. | A report: the rule in plain words, its measured spread against agreed targets, examples of real matches read by it, save size. | None to results, and proved so |
| **2. The screens for ratings, reports and records** | The match report, the player's form and season line, the season review's additions | A playable preview on your Galaxy, with options where the squad list is touched | Screens only |
| **3. Scouting: the rules and the balance** | What each scout grade reports; a bench that measures what following a report is worth | A report with the measured worth of each grade against a limit you set | The only stage that touches balance; measured before anything is shown |
| **4. The scouting screens** | The opponent card | A playable preview | Screens only |

Optional, between 1 and 2 or after 2: shots and assists drawn by the engine, if you want them (decision 2).

**Testing, for every stage,** as for tactics and training:

* identical play with the feature unused or switched off, match for match and saved game for saved game, against the game before and against 1.8.0;
* **truth tests:** everything a screen shows is checked against what the engine recorded, and what the engine recorded against the match itself (a scorer has a goal in his rating; a clean sheet was a clean sheet; a rating never uses a figure the match did not produce);
* a ratings bench with targets agreed beforehand: the average, the spread, how often the best player scored, how far a season's average restates skill;
* save compatibility both ways and format 4; hot-seat; save size;
* the approved tactics, training and matchday unchanged: the three existing benches reproduce their records, and the pictures are identical to the pixel;
* layout at every size including 360 pixels, keyboard and screen-reader names, and the phone speed check.

## 10. Risks

* **Ratings that say nothing new.** If a rating only restates skill and the score, it is clutter. Stage 1's targets are there to catch that before any screen exists.
* **Reading form as a forecast.** A manager may drop a player for "bad form" that predicts nothing. The wording has to be plain that form is a record.
* **False precision.** "6.37" would claim more than the simulation knows. One decimal place is the most I would show (decision 4).
* **The wish list.** Every statistic a real match report has is a temptation. The rule in section 2 (only what the simulation really produced) is the defence.
* **Tactics becoming a solved puzzle.** If scouting gives the whole plan every week, choosing a plan may stop being a decision. The ceiling is small and known, and stage 3 measures it grade by grade.
* **Saved-game size** on a phone with eight saves.
* **The pictures and the report.** If shots are ever added, the highlights will not show the same shots. That would need saying on the screen, or the matchday reopening, which is closed.

## 11. Out of scope

Any change to how a result is decided. A performance or a hidden form for individual players. Substitutions. Distance covered, passes, tackles, corners. Ratings affecting value, wages, morale, transfers or team selection. Computer managers scouting you or reading ratings. Any change to the match pictures. A career history beyond this season and last. Anything in the 1.8.0 candidate.

## 12. Decisions for you

1. **What a rating is:** a record of the simulation as it is (recommended), or a new mechanic that gives each player a good or bad day and changes results (section 3.5)?
2. **Shots, shots on target and assists:** leave out for now and decide after stage 1 (recommended); or have the engine draw them from the start; or leave them out for good?
3. **Distance covered, passes and the like:** leave out (recommended)?
4. **The scale:** 1 to 10 with one decimal place, such as 6.4 (recommended); or halves; or whole numbers?
5. **Whose ratings are kept:** every first-team player in the four divisions (recommended, and needed for scouting and for a division's best players), or your own squad only?
6. **How far back:** this season and one line for last (recommended), or a whole career?
7. **Past match reports:** keep the ratings of your own matches for the season so that a report can be reopened (recommended)?
8. **Scouting by the scout you already employ,** with no weekly task (recommended), or a scout sent to watch a named club?
9. **Should a scout report also suggest an answer** in a line of plain words, or only describe (recommended: only describe, at least at first)?
10. **Order and branch:** the four stages in section 9, starting with stage 1 on a new branch built on the completed training work (recommended)? And whether you want anything from this list done first or dropped.

## Appendix: the audit

`node tools/match-data-audit.js`. Six worlds of two seasons, one club managed and left alone, every match in the game read as the engine returned it. It counts what a match contains, how often a starter has an event of his own, the spread of possession and chances, the size of a saved game, and it tries one rating rule built only from those figures. For the trial, "what was expected before luck" is worked out again after the week has been played, when fitness has moved a little, so the trial's figures are close and not exact; a real rule would take them at the moment of the match. Nothing in the game uses the tool.
