# Milestone 4, Stage S, checkpoint S-b: the computer managers and the balance

**S-b was closed on 8 December 2026 at 13:44** (`MATCHDAY-STAGE-S-B-CLOSEOUT.md`, section 9). John removed the late equaliser from the rules-on engine and set match fatigue to 0.15, so the figures in this report that include the late equaliser or use 0.11 are superseded by the closeout's. The closed build is `1.8.0-matchday3o`. This report and its checkpoint, `39c103a` / `1.8.0-matchday3n`, are kept as they were.

**John reviewed S-b on 8 December 2026 at 09:34:** the computer managers, red cards, the five-minute strength step and yellow cards approved; goalkeeping closed. **Commit `39c103a` and build `1.8.0-matchday3n` are kept as the S-b checkpoint.** He asked for a focused closeout on the late equaliser and match fatigue before S-c: `MATCHDAY-STAGE-S-B-CLOSEOUT.md`, with his message in his words. S-c is not authorised yet.

Prepared 7 December 2026 for John's review, answering his message of 20:40 (recorded in his words at the end of `MATCHDAY-STAGE-S-A.md`). **S-b is built and stops here: S-c (the half-time screen, the week in two steps, the saved game and hot-seat) is not started and needs his approval.** The substitution rules stay switched off in the game. Nothing is merged, deployed or tagged. Everything is on `milestone-4-matchday`.

**The completed S-a checkpoint, as John asked to have it recorded:** commit `d1ad24f` (the fingerprints first at `a15c4fe`). The page committed there is still build `1.8.0-matchday3m`, from `d33e8c0`, because S-a changed `engine.js` behind a switch that is off and did not rebuild the page. The S-b build, `1.8.0-matchday3n`, is the first page with the Stage S engine inlined; with the rules off it plays exactly as before (`test-subs-off.js`).

## 1. In short

* **Computer managers** now name their bench, plan up to two changes before kick-off (a like-for-like change when a man tires, an attacking change if behind, a defensive one if ahead), and at half-time weigh their options: replacing a man with a knock or a booking, relieving a tired man only if the fresh one will be worth more, and choosing their shape and plan for the second half by the points expected from each. They use only what a human manager could see at the time, never the match ratings, and the same decisions get the same treatment from the engine whoever makes them (tested).
* **Behaviour over 220,000 matches:** 0.96 changes a side a match, injury cover included; 24.5% of sides make none; 59% of all changes come after the hour. That is a little under John's reference of one to one and a half. Nothing forces a change to reach it.
* **Balance, 200 seasons a setting, against today's engine:** with everything on, goals are 1.4% lower, home wins, draws and away wins within half a point, and injuries level. The neutral engine agrees with today's within the agreed tolerances on everything except yellow cards, which are 0.8% higher for two reasons I can name (section 5.2).
* **Decisions are worth something, but not too much.** A club whose manager makes these decisions gains 0.030 points a match over one who makes none (about 1.4 points a season), most of it from the half-time decisions.
* **The late equaliser** fires in 3.8% of matches whatever either manager does, and makes 3.6 points' worth of the draws. Without it the new engine gives 22.3% draws, and a late push by the side behind does not bring them back. My recommendation is in section 6.
* **Three decisions for John** (section 10): what to do with the late equaliser; whether match fatigue should count for more; and a few smaller points.

## 2. The nine save categories after the correction (John's section 1)

The figures are from the corrected build (the dive measured from the keeper, `d33e8c0`), two samples of 400 matches, Blender D2. Each save is classified from what is drawn: the pose the player library shows at the moment of contact, and the height of the keeper's hands in that pose. Circumstances come from the ball's own path. In Blender D2 a full-length dive is counted only when the full-length dive picture is the one drawn. The figures in brackets are from `b53c081`, before the correction.

| Kind of save | Seed 1991 (1,391 saves) | Seed 2027 (1,441 saves) |
|---|---|---|
| Catch high | 468, 33.6% (468) | 496, 34.4% (496) |
| Parry at the waist | 306, 22.0% (175) | 289, 20.1% (168) |
| Short dive high | 217, 15.6% (132) | 225, 15.6% (128) |
| Catch at the chest | 149, 10.7% (149) | 141, 9.8% (141) |
| Short dive low | 101, 7.3% (89) | 106, 7.4% (89) |
| Full-length dive | 90, 6.5% (318) | 95, 6.6% (330) |
| Fingertips over | 26, 1.9% (26) | 34, 2.4% (34) |
| Smother | 26, 1.9% (26) | 43, 3.0% (43) |
| Fists | 8, 0.6% (8) | 12, 0.8% (12) |
| **Thresholds** | all fit; 9 kinds; commonest 33.6%; effective 5.9 | all fit; 9 kinds; commonest 34.4%; effective 6.1 |

The saves that stopped being full-length dives became parries at the waist and short dives. The catches, tips, smothers and fists did not move. The 1.7 m distance from the keeper is kept, as John asked.

## 3. The computer managers (John's section 6)

**What they decide from.** Before kick-off: their own squad and bench. At half-time: the half-time view a human gets (the score, the first half's public events, each of their own men's condition, knocks, bookings and position), their own players' ability, and the other side's men on the pitch (a team sheet, which anyone can see). They do not see the other side's fitness, plan or planned changes (decision 6), and they never read the match ratings (milestone 3's rule that the engine decides nothing from the record).

**Nothing still to come.** At half-time no number of the second half has been drawn. Changing every number the second half would use leaves every half-time decision the same (120 of 120 sides tested). The test also checks the source: the managers' functions read neither the match's numbers nor its ratings, statistics or the game's own luck.

**Equal treatment.** A human manager making the computer's decisions, with the same team and plan, gets the same match to the minute (12 of 12).

**What they do:**

* **Before kick-off,** up to two planned changes:
  * a like-for-like change once a man's condition falls below 66, from the hour, but only if the fresh substitute is then worth at least as much as the tired man (the freshest man is not automatically the better one);
  * an attacking change if losing (a forward on for the weakest defender), set between the 62nd and 74th minute (earlier for a more adventurous manager);
  * a defensive change if winning (a defender on for a forward), set between the 72nd and 82nd minute (earlier for a more cautious one).
  Each manager leans a little one way or the other, drawn once for the club and season. A change whose condition is not met lapses, so changes are often kept in hand.
* **At half-time:**
  * a man with a knock is replaced if a substitute is a fair match for him (85%);
  * a booked defender or midfielder only if the side presses high or the manager is cautious, and the substitute is nearly as good;
  * a man already tired (condition under 68) only if the fresh man will be worth more over the second half;
  * one change is kept in hand for injuries unless two men carry knocks;
  * **the shape and plan for the second half are weighed:** every combination of mentality and pressing, and a more attacking or defensive formation where the score suggests one, is worked out on the game's own match rules (strengths as the manager can judge them, no luck of the day). The one with the most points expected from the score now is chosen, if it is worth at least 0.005 points more than playing on;
  * the planned changes are written again for the second half.
* **What that produces** (two seasons, 4,755 sides): ahead at half-time, they mostly sit deeper, press less and go to five at the back; behind, they attack and press; level, it depends on the two sides. Two or more goals behind, they go forward in 68% of matches and never go back. A man down before half-time, they reorganise in 82% of matches.

**How many changes, and when** (220,186 matches, everything on):

| | |
|---|---|
| Changes a side a match (injury cover included) | 0.96 |
| Sides making no change | 24.5% |
| Planned / injury cover / at half-time | 62.7% / 27.3% / 10.0% |
| First half / at half-time / 46-60 / 61-75 / 76-90 / extra time | 12.6% / 10.0% / 18.7% / 34.0% / 24.3% / 0.4% |

## 4. Fatigue, fitness and substitutions (John's section 4)

**A. By the rules** (fatigue 0 at kick-off; what a man is then worth; his shown condition), at a starting fitness of 90:

| Position | Pressing | Fatigue at 45 / 90 / 120 | Worth at 45 / 90 / 120 | Condition at 45 / 90 / 120 |
|---|---|---|---|---|
| Goalkeeper | balanced | 0.17 / 0.35 / 0.47 | 98.1% / 96.2% / 94.9% | 85 / 80 / 76 |
| Defender | high / balanced / low | 0.49 / 0.98 / 1.30; 0.42 / 0.85 / 1.13; 0.36 / 0.72 / 0.96 | 89.2%, 90.6%, 92.1% at 90 | 61, 65, 68 at 90 |
| Midfielder | high / balanced / low | 0.57 / 1.15 / 1.53; 0.50 / 1.00 / 1.33; 0.42 / 0.85 / 1.13 | 87.3%, 89.0%, 90.6% at 90 | 56, 60, 65 at 90 |
| Forward | high / balanced / low | 0.53 / 1.06 / 1.41; 0.46 / 0.92 / 1.23; 0.39 / 0.78 / 1.04 | 88.4%, 89.9%, 91.4% at 90 | 58, 62, 67 at 90 |

By starting fitness, for a midfielder under a balanced plan at 90 minutes: at 100 fitness he is worth 89.0% (condition 70), at 90 also 89.0% (60), at 80 87.9% (47), at 70 86.8% (34). Low fitness also lowers his worth through the weekly fitness term, as it always has.

**B. In the matches** (20,000 league matches, starters), average fatigue at 45 and 90 minutes: goalkeepers 0.18 and 0.34, defenders 0.43 and 0.82, midfielders 0.50 and 0.96, forwards 0.46 and 0.89. That is worth 94.5% to 98% of himself at half-time and 89% to 96% at full time. Extra time takes a midfielder to about 85% (table A).

**C. Injuries and knocks.** Injuries per 1,000 minutes played are 0.23 for fresh men, 0.29 for tiring men and 0.36 for tired ones. After a knock the rate is 0.82, so a knock is a real concern at half-time. There are 0.44 knocks a match. Injuries a match stay at today's level (0.573 against 0.571 with everything on).

**D. The trade-off John asked about: a fresh substitute against the better man he replaces, tired.** The same match is played with and without a like-for-like midfield change, with the substitute drawn at random from the squad. The gain is in points expected from the minute of the change.

| Substitute's ability against the man replaced | Change at 60, fatigue on | Change at 75, fatigue on | Change at 60, fatigue off |
|---|---|---|---|
| Under 85% | -0.029 | -0.013 | -0.036 |
| 85% to 92% | -0.006 | -0.002 | -0.013 |
| 92% to 100% | +0.001 | +0.003 | -0.009 |
| 100% or more | +0.002 | +0.003 | -0.002 |

(Standard errors 0.0001 to 0.0002; 33,000 matches each.)

So with match fatigue as it is, a fresh man has to be at least about **92%** as good as the tired one before the change pays at the hour, and only a little less at 75 minutes. The freshest man is not automatically the best option. **But what a fresh man gains is small:** about +0.002 points for a change of equals, about a tenth of a point over a season. That is John's concern of 17:22 coming true: unless he is replacing an injured man, a substitute has little influence. With the fatigue effect nearly doubled (0.2 instead of 0.11, measured as a sensitivity only, not adopted), the break-even falls to about 87%, and a change of equals at the hour is worth about +0.007 to +0.010 points. This is decision 2 in section 10.

**Weekly fitness, recovery and training over five seasons** (20 games, five seasons each): first-team fitness averages 93.1 a week with the rules off and 93.8 with them on, a little fresher because substituted men spend less. Average player skill at the end is 54.06 against 54.12, and injuries a match 0.573 against 0.576. The weekly balance is preserved.

**Playing time and fatigue at the exact minute.** S-b found and corrected one thing in the S-a engine. A man taken off at the end of a minute had not been tiring through that minute, which he had played. Now every man on the pitch during a minute tires by it; the substitute starts tiring the minute after. Tested for changes, injuries and dismissals: the man going off at 60 is credited with 60 minutes and 60 minutes of fatigue, his substitute with 30 of each.

**Strength every five minutes.** Changes of men, red cards and injuries take effect at once (from the next minute); only fatigue's gradual effect is updated every five minutes. Working everything out every minute instead gives the same results (goals 2.724 against 2.723 a match, each result share within a tenth of a point, 110,000 matches) at 24% more engine time. I propose to keep five.

## 5. Gameplay balance (John's section 7)

200 seasons a setting (about 220,000 matches), the same seeds for every setting; 100 seasons for the paired comparisons.

### 5.1 Each mechanism on its own and together

| Setting | Goals a match | Home / draw / away | Yellow cards | Injuries | Changes a side |
|---|---|---|---|---|---|
| Rules off (today) | 2.771 | 47.3% / 26.0% / 26.8% | 2.421 | 0.571 | 0 |
| The minute-by-minute engine itself (neutral) | 2.767 | 47.2% / 25.9% / 26.9% | 2.441 | 0.573 | 0 |
| + fatigue | 2.727 | 47.0% / 26.1% / 26.9% | 2.440 | 0.572 | 0 |
| + injuries and knocks (with injury cover) | 2.773 | 47.2% / 25.9% / 26.9% | 2.440 | 0.589 | 0.28 |
| + red cards weakening the side | 2.772 | 47.2% / 26.0% / 26.9% | 2.440 | 0.573 | 0 |
| + planned substitutions | 2.822 | 47.3% / 25.8% / 26.9% | 2.432 | 0.572 | 0.82 |
| + half-time substitutions | 2.768 | 47.2% / 25.9% / 26.9% | 2.452 | 0.571 | 0.09 |
| + half-time tactical changes | 2.702 | 47.4% / 25.6% / 27.0% | 2.319 | 0.574 | 0 |
| Without the late equaliser (everything else on) | 2.691 | 49.1% / 22.3% / 28.6% | 2.314 | 0.573 | 0.96 |
| **All together** | **2.732** | **47.0% / 25.9% / 27.1%** | 2.317 | 0.573 | 0.96 |

**Against the bands proposed for everything together:** goals 1.4% below today's (band 2%), each result share within 0.3 points (band 1.5), injuries 0.4% above (band 5%). All within.

**What each one does:**
* **Fatigue** takes 1.4% off goals. Keepers tire least, and a side's defence counts its keeper.
* **Injuries and knocks** keep injuries at today's level overall. With cover but no other changes, they are 2.8% higher because nobody relieves tired men; with everything on they are level.
* **Red cards** move nothing measurable in the totals, because they are rare. Their effect on the side concerned is in 5.3.
* **Planned substitutions** add 2.0% to goals: attacking changes when behind open both ends.
* **Half-time substitutions** add almost nothing.
* **Half-time tactical changes** take 2.4% off goals and 5% off yellow cards, because the weighing often chooses to press less and, when ahead, to sit deeper.
* **The late equaliser** is in section 6.

### 5.2 The neutral engine against today's (tolerances fixed in the plan, section 0.6)

| Measure | Today | Neutral | Difference | Standard errors | Verdict |
|---|---|---|---|---|---|
| Goals a match | 2.7712 | 2.7669 | -0.0043 (-0.2%) | -0.82 | within |
| Home wins | 47.28% | 47.17% | -0.12 points | -0.77 | within |
| Draws | 25.95% | 25.94% | -0.01 points | -0.11 | within |
| Away wins | 26.77% | 26.90% | +0.13 points | +0.97 | within |
| Yellow cards a match | 2.4213 | 2.4415 | +0.020 (+0.8%) | +4.52 | **outside** |
| Red cards a match | 0.1636 | 0.1668 | +0.003 | +2.61 | within |
| Injuries a match | 0.5712 | 0.5726 | +0.001 | +0.59 | within |
| Forwards' share of goals | 46.37% | 46.56% | +0.20 points | +2.16 | within |

**Yellow cards, outside, and why.** I have not tuned anything. There are two causes:
1. Cards can now be shown in extra time, where today's engine shows none: about +0.007 a match.
2. Today's engine checks for a straight red first and, if a man is sent off, never books him in the same match; minute by minute, a man can be booked and later sent off. That is 0.4% more bookings, about +0.010 a match.

Together they account for the difference within its noise. Both are what playing a match minute by minute means; neither changes a result. If John prefers, the second can be undone (a man due a straight red is not booked first), at the cost of a rule that only makes sense when drawn all at once.

**The forwards' share (John asked whether it is variation or a real difference).** Over 220,000 matches it is 0.20 points higher in the neutral engine, 2.2 standard errors: within the tolerance, and much smaller than the 0.6 points seen at S-a's size, so that was largely variation. To check the rule itself, today's scorer rule and the new engine's were each asked for 2,000,000 scorers from the same 64 elevens (`tools/subs-scorers.js`). Forwards came out at 45.63% and 45.64%, 0.28 standard errors apart: the rule is the same. The small difference that remains has one cause I can name: a man sent off can no longer score after his dismissal (today the record moves his goal earlier instead). Dismissals are mostly defenders and midfielders, which shifts about 0.1 to 0.2 points of goals to forwards.

### 5.3 Red cards: what a dismissal costs the side concerned (John's section 5)

Matches where one side alone has a man sent off in the window, each played three ways from the same numbers (`tools/subs-redcard.js`, 150,000 matches, 7,793 dismissals). The figures are for the side with ten men, from the dismissal to the end of 90 minutes.

| Dismissal at | Matches | Its goals expected | Goals expected against it | Chance of winning | Expected points |
|---|---|---|---|---|---|
| About 15 minutes | 1,868 | -0.143 | +0.159 | -6.2 points | **-0.189** |
| About 45 minutes | 2,626 | -0.076 | +0.099 | -3.5 points | **-0.105** |
| About 75 minutes | 3,299 | -0.030 | +0.032 | -1.3 points | **-0.035** |

(Standard errors 0.001 to 0.004. Actual results agree: for a 15-minute dismissal, 5.9 points fewer wins and 0.18 fewer points.)

**Reorganising at half-time,** with only the ten-man side's manager responding:
* for a dismissal between 40 and 45 minutes, he wins back +0.026 expected points (+0.8 points on his chance of winning), about a quarter of what the dismissal cost;
* for a dismissal at 15 minutes, +0.010.

When the other manager responds as well (pressing on against ten), the two cancel out. Before S-b's weighing, the first version of the computer managers sat deep and stopped pressing after a dismissal. Measured this way (with both managers responding), that cost the side with ten men a further 0.037 points, so I replaced it with the weighing. The measurement caught a decision that sounded sensible and was not.

### 5.4 Sensible decisions against taking no action

Each club is managed once with decisions and once without (no planned or half-time changes; injury and keeper cover still apply), the same seeds, 100 seasons:

| Decisions | Points a match | Over a 46-match season |
|---|---|---|
| All of them | **+0.030** (standard error 0.004) | about +1.4 |
| Half-time decisions only | +0.022 (0.004) | about +1.0 |
| Planned changes only | +0.007 (0.004) | about +0.3 |

So the decisions add real but modest value. A manager who ignores the feature loses about a point and a half over a season, and one who uses it well cannot buy a title with it. The planned changes are worth least, mostly because their fatigue part is small (section 4D).

### 5.5 Extra-time goals (John's section 3)

Goals in extra time count when the tie is still level and goes to penalties. A test over two seasons of ties checks that:
* the score is always its scorers;
* in ties that went to penalties with goals in extra time, those goals stand;
* every shoot-out is recorded;
* penalties only follow a level score, or a level aggregate in a European second leg, where extra time and the winner are now settled inside the match (aggregate, then away goals in normal time, then penalties).

Player statistics count every goal once. The match viewer's commentary for extra time comes with S-d.

## 6. The late equaliser (John's section 2)

Measured over 220,000 matches with everything on, and again without the rule:

| | With the rule | Without |
|---|---|---|
| Matches one goal apart at the end of 90 minutes | 37.9% | 38.0% |
| The rule fires | 10.1% of those; **3.8% of all matches** | |
| Draws it produces | 3.8% of matches (every firing ends level, or goes to extra time in a cup tie) | |
| Draws overall | 25.9% | **22.3%** |
| Home wins | 47.0% | 49.1% |
| Share of goals in the 90th minute | **2.48%** | 1.09% (any other minute about 1.1%) |
| Goals a match | 2.732 | 2.691 |

**Does anything a manager does change it? No.**
* It fires 10.05% of the time when the leading side has made a defensive change or sat deeper at half-time, and 10.12% when it has not.
* It fires 10.15% of the time when the side behind is the stronger one, and 10.03% when it is the weaker.

Neither the remaining strength of either side nor any substitution or tactical change touches it, because it is a fixed 10% draw made after everything else.

**Would a late push by the side behind do the same job?** I measured that as an experiment, switched off in the game: in the last ten minutes a side one goal behind attacks. It gives 22.5% draws, barely more than no rule at all, because throwing men forward also lets the leader score.

**My recommendation.** The rule is not a football event the new engine needs. The minute-by-minute engine produces its own late goals (the 76-90 quarter-hour already has its share without it). What the rule really does is hold the draw rate at about 26% instead of 22%. As it stands it undermines exactly what John is worried about: a manager who protects a lead gains nothing against it, and it doubles the goals in the 90th minute.

I recommend replacing it, rather than simply keeping or dropping it:
* tie the late equaliser to the match: its chance in the closing minutes rises and falls with the side behind's attacking strength against the leader's defence, as the engine values them then;
* set it so that over the season it gives the same overall draw rate as today.

That keeps the game's established results balance, makes protecting a lead worth something, and spreads the late goals over the last minutes rather than heaping them on the 90th.

The alternative is to drop it and accept about 22% draws and 49% home wins, a deliberate change to the game's balance. Keeping it unchanged is the third option. Nothing has been changed: the rule is on, exactly as at S-a, until John decides (decision 1).

## 7. Performance (John's section 8)

Engine time for a season (the weeks only, the same measure for every setting, on the test machine):

| Setting | Seconds a season |
|---|---|
| Rules off | 0.21 |
| Neutral engine (S-a's engine itself) | 1.38 |
| Everything on, S-b's first version of the managers (fixed half-time rules) | 1.80 |
| Everything on, S-b (with the weighing at half-time) | 2.17 |
| Everything on, strengths worked out every minute | 2.65 |

Everything together costs about 0.8 seconds a season more than the neutral engine, about 0.4 of it the weighing at half-time. Recorded in the Stage Q backlog (Q6), with the advice to keep watching it through the week in two steps.

## 8. What changed in the engine at S-b

All inside the Stage S blocks and behind `CFG.SUBS`, off in the game.

* **The computer managers** (`CFG.SUBS.AI`; `subsAIPlan`, `subsAIHalfTime`, `subsAIWeigh`).
* **A switch for the late equaliser** (on), so it can be measured with and without; and an experiment switch for a late push (off; not part of the game unless John chooses it).
* **The fatigue correction** at the exact minute (section 4).
* **The other side's men on the pitch in the half-time view** (public: a team sheet), and the shape worked out without being applied (`subsAssign`), so a manager can weigh it.
* **The half-time decisions and the kick-off plans kept in the match's record,** for the reports and the viewer.

The list of Stage S changes outside the two blocks is regenerated (still 19 listed lines, `tools/stage-s-edits.py`), and `test-presentation-only.js` still holds the rest of the file to the engine before Stage S. The rules-off fingerprints are identical.

## 9. Tests and regression

* `test-subs-ai.js` (new, 13 checks): nothing still to come (the second half's numbers changed, no decision changes; the source reads no match numbers, ratings, statistics or luck); equal treatment of human and computer decisions; behaviour over two seasons.
* `test-subs-engine.js` (26 checks; four new): playing time and fatigue at the exact minute of a change, an injury and a dismissal; extra time consistent everywhere.
* `test-subs-off.js`: the whole-season fingerprints, identical.
* The tools: `tools/subs-balance.js`, `tools/subs-redcard.js`, `tools/subs-fatigue.js`, `tools/subs-scorers.js`, and `tools/stage-s-edits.py` to keep the list of engine changes.

Full regression: section 11.

## 10. Decisions for John

1. **The late equaliser** (section 6). Replace it with one tied to the match and set to today's overall draw rate (recommended); drop it (about 22% draws); or keep it as it is.
2. **How much match fatigue counts** (section 4D). As it is (0.11), a fresh substitute only pays if he is at least about 92% as good, and gains little even then. At about 0.2, the break-even is about 87%, and fresh legs are worth roughly three to four times as much without making substitutions decisive. I recommend trying 0.2 at the start of S-c and re-measuring the balance, which would cost goals: fatigue on its own already takes 1.4% off them. Or keep 0.11.
3. **Yellow cards** (section 5.2). Accept the two named causes (recommended), or undo the second one.
4. **Strength worked out every five minutes** rather than every minute (section 4): keep it (recommended).

## 11. Regression

All 54 suites (the 53 of S-a and `test-subs-ai.js`), from a clean copy installed with `npm ci`, with the rules off in the game:

* **52 pass,** including `test-subs-off.js` (the three whole-season fingerprints identical), `test-presentation-only.js` (the engine is the engine before Stage S plus the listed Stage S changes), `test-match-records.js`, `test-save-variety.js`, `test-subs-engine.js` and `test-subs-ai.js`.
* `test-camera.js`: the known 1920 desktop exception (99.3%), accepted by John for Stage D. Unchanged.
* `test-phase25.js`: its stopwatch read 406 ms a match against its 400 ms limit; run again alone, 410 and 392 ms. S-b changes no module of the match viewer; this is the stopwatch on this machine, as at the C2 closeout (`MATCHDAY-STAGE-C2D.md`, 10.6; Stage Q, Q5).

No existing test was changed at S-b. One test of S-a's own (`test-subs-engine.js`) gained four checks.
