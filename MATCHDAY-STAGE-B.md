# Milestone 4, Stage B: penalties, free kicks and penalty shoot-outs

The record of Stage B, kept as the stage goes: John's decisions in his own words, what was built on them, and what was measured. Stage B was approved in the roadmap (`MATCHDAY-PROPOSAL.md`, section 6) on 30 November 2026 and approved to begin on 4 December 2026, when Stage R closed (`MATCHDAY-STAGE-R.md`). It is taken in four checkpoints, each with its own approval:

| Checkpoint | Holds | State |
|---|---|---|
| B1 | Official match records: how each goal came, penalties missed, direct free kicks, the shoot-out | In hand |
| B2 | Fouls and direct free kicks in the match viewer | Not started; needs John's approval of B1 |
| B3 | Penalties in the match viewer | Not started |
| B4 | Penalty shoot-outs and final integration | Not started |

Everything is on `milestone-4-matchday`. Nothing is merged into main, deployed or tagged without John's explicit approval.

## John's decisions of 4 December 2026, 18:42 (Stage R formally complete; Stage B approved in four checkpoints; begin B1 only)

His message, in his words:

> Thanks for completing the Stage R closeout.
>
> I'm very happy with the final Blender D2 library, the goalkeeper glove correction and the performance measurements.
>
> Stage R has achieved considerably more than we originally anticipated, and I'm pleased that we now have a consistent, reusable animation workflow that requires no AI painting for players.
>
> **I formally approve Stage R as complete.**
>
> Please preserve commit `42addc7` as our completed Stage R checkpoint. There is no need to create a tag at present.
>
> ## 1. Stage B: Approved
>
> I agree with your proposed four checkpoints and their order:
>
> - **B1:** Official match records.
> - **B2:** Fouls and direct free kicks.
> - **B3:** Penalties.
> - **B4:** Penalty shoot-outs and final integration.
>
> Please retain separate approval checkpoints for each.
>
> For now, please begin B1 only.
>
> ## 2. B1: Match records and engine integrity
>
> I agree that we need to establish the underlying match records before developing the new visual sequences.
>
> My main concern is ensuring that penalties, free kicks and shoot-outs fit naturally within our existing match-engine architecture, rather than being added as disconnected visual events.
>
> Please ensure:
>
> - Existing official results, scorers, goal timings, cards and injuries remain unchanged.
> - The existing simulation's random-number sequence remains unchanged, with any supplementary events generated deterministically and independently.
> - Watched and unwatched matches produce identical official records.
> - Penalty and direct free-kick goals are identified in the match report and do not receive assists.
> - Missed and saved penalties fit within the recorded player and team shot statistics.
> - The subsequent match viewer can illustrate these events without exceeding the recorded shot and shot-on-target totals.
> - Players cannot participate in events after being dismissed.
> - The new event records remain consistent with the chronological order of goals, cards and other official incidents.
>
> Please explicitly measure any resulting changes to assists, player ratings and supplementary match statistics.
>
> I recognise that removing assists from penalty and direct free-kick goals may legitimately change some of these figures. That's fine, provided the changes are intentional, measured and documented.
>
> Please also preserve the historical rules switches, save compatibility and the integrity of previously completed matches. No retrospective set-piece records should be invented for older saves.
>
> ## 3. Fouls and set-piece consistency
>
> One of my original concerns was seeing an attacking player fouled inside the penalty area without a penalty being awarded.
>
> I want to eliminate these obvious inconsistencies.
>
> Please ensure the supplementary event records provide sufficient information for the eventual match viewer to show:
>
> - A foul in the appropriate location.
> - The correct team and players involved.
> - The referee's decision.
> - Any associated booking or dismissal.
> - The resulting restart.
> - The correct outcome.
>
> A defensive foul resulting in a penalty must occur inside the penalty area, while a direct free kick at goal must originate outside it.
>
> Equally, not every booking or foul needs to lead to a dangerous attacking set piece.
>
> Please consider what information B2 and B3 will require before finalising the B1 record structure. I'd rather get this right now than repeatedly extend it during the later stages.
>
> ## 4. Frequency and variety
>
> Please retain our previously agreed provisional starting figures:
>
> - Approximately 8% of goals from penalties.
> - Approximately 3% of goals from direct free kicks.
> - Approximately 20% of penalties missed or saved.
>
> These are starting points, not fixed requirements.
>
> Please benchmark the resulting frequencies against suitable historical football data where available, bearing in mind the game's 1991 setting.
>
> I'd also like to understand the frequency of unsuccessful direct free kicks, matches containing penalties, matches containing multiple penalties and the distribution of different outcomes.
>
> The aim is to create believable football matches, not simply achieve three statistical targets.
>
> I don't want penalties and free kicks appearing so frequently that they become repetitive, nor so rarely that players hardly ever see the new animations.
>
> ## 5. Penalty shoot-outs
>
> Please ensure the shoot-out record contains everything needed to produce a convincing and legally valid sequence under the appropriate rules for the game's era.
>
> This should include:
>
> - Eligible players and kick takers.
> - The order of kicks.
> - Successful and unsuccessful penalties.
> - Early completion when the result is mathematically decided.
> - Sudden death where required.
> - The correct winning team.
> - The official shoot-out score, where one is already recorded.
>
> Where the existing engine records only the winner, please explain how the supplementary shoot-out sequence and score will be generated without changing that outcome.
>
> Shoot-out kicks must not inflate ordinary match goals, shots, assists or player season-goal totals.
>
> ## 6. Goalkeeper ball-contact accuracy
>
> I noticed the reported parry contact result of 33 out of 38, which represents approximately 87% accuracy.
>
> Although this is unchanged from Checkpoint 3, I'd like to understand the five exceptions before we begin developing new goalkeeper animations for penalties and free kicks.
>
> Please investigate whether these are genuine visual contact errors, limitations of the measurement or something else.
>
> If they are genuine defects, please recommend an appropriate correction and when it should be undertaken.
>
> I don't want to reopen the entire goalkeeper animation library unnecessarily, but equally I don't want to build new actions on top of an unresolved contact problem.
>
> ## 7. The matchday experience
>
> I want to reiterate the overall objective of this milestone.
>
> We've invested considerable effort in establishing accurate measurements, consistent artwork, deterministic behaviour and extensive regression testing. That's all important, and I want those safeguards maintained.
>
> However, **the ultimate objective is to make the football significantly more exciting and enjoyable to watch.**
>
> When we reach B2, B3 and B4, I want particular attention paid to:
>
> - Natural player movement and positioning.
> - Convincing run-ups and striking animations.
> - Realistic ball trajectories.
> - Defensive walls assembling, jumping and reacting.
> - Goalkeeper anticipation and reactions.
> - Referee gestures and player reactions.
> - Appropriate camera positioning.
> - Crowd noise and celebrations.
> - Tension before important kicks.
> - Variety in how incidents unfold.
>
> I want a last-minute free kick or a decisive penalty to feel like a genuinely exciting moment in a football match.
>
> The measurements should support that experience, rather than become the objective themselves.
>
> These sequences will also be important when we eventually create trailers and marketing material for the commercial release.
>
> ## 8. Artwork and performance
>
> Blender D2 is now our definitive player model.
>
> Please use it for all subsequent player, goalkeeper and referee animations. There is no need to create equivalent animations for the historical painted library.
>
> Please maintain our agreed model lock, production workflow, contact audits and mobile performance safeguards.
>
> Continue monitoring memory consumption and picture cache usage as we introduce additional animations.
>
> The existing commercial release checklist should also be retained, but no additional commercial release work is required during Stage B.
>
> ## 9. B1 checkpoint
>
> Please provide the following at the B1 checkpoint:
>
> - A clear description of the supplementary match-event records.
> - Measured penalty, free-kick and shoot-out distributions.
> - Historical benchmarks where available.
> - Confirmation that the records can support the planned B2, B3 and B4 sequences.
> - An assessment of any changes to assists, ratings and supplementary statistics.
> - The goalkeeper parry investigation.
> - Full regression results.
> - A playable offline preview for my Galaxy.
>
> I understand that the new visual sequences will not yet be present in B1.
>
> **Please stop at the B1 checkpoint for my review before beginning B2.**
>
> The separate substitutions feasibility study remains scheduled after Stage B. No substitution implementation is authorised.
>
> ## 10. Production controls
>
> As always, everything remains on `milestone-4-matchday`.
>
> Live 1.7.0, main, the frozen 1.8.0 candidate and all previous milestone checkpoints must remain untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm really pleased with what we've achieved so far. We now have a much stronger foundation for developing the football presentation, and I'm looking forward to seeing what we can achieve with penalties, free kicks and shoot-outs.
>
> Please proceed with B1.

## B1: the official match records (built 4 December 2026; awaiting John's review)

**In short.** The engine now writes down, for every match, which goals were penalties and which were direct free kicks, any penalty that was not scored, the direct free kicks at goal that were not scored, and, where a tie went to penalties, the shoot-out kick by kick. The match report shows all of it. Nothing that was there before has changed by a single figure: results, scorers, minutes, cards, injuries, shots, assists, ratings, players of the match, the saved game and the game's own run of luck are identical to the Milestone 3 engine, proved by playing whole games on both. The match viewer does not draw any of it yet: that is B2, B3 and B4.

One thing to know when trying the preview: because the viewer is untouched in B1, a goal the report calls a penalty is still drawn as a goal from open play. That is expected at this checkpoint and is what B2 and B3 put right.

### What the record holds

For each match, a list of events in the order of their minutes. Each event says:

| | |
|---|---|
| What it was | A penalty, or a direct free kick at goal |
| Which side had it, and the minute | 1 to 90, or 91 to 120 in extra time |
| Who took it | For a goal, the official scorer |
| What became of it | A goal, saved, off the post or bar, wide or over, or (a free kick) into the wall |
| Which goal it was | Its place among the match's official goals, when it was scored |
| Why it was given | A foul, handball, or the goalkeeper bringing a man down |
| Who was fouled and who gave it away | Both on the pitch at that moment |
| The card shown for it, if one was | One of the match's official bookings or dismissals: none is ever added |
| Where it was given | In metres from the goal attacked. A penalty's foul is inside the penalty area; a free kick's is outside it, 18 to 30 metres from goal |
| Where the kick went and what the goalkeeper did | Low or high, left, middle or right; which post, or the bar; wide left, over, wide right; the goalkeeper went left, stayed, or went right |
| How a free kick was struck | Curled, up and over the wall and down, or driven |

For a tie settled on penalties, the shoot-out: which side kicked first, every kick in order (the side, the taker, scored or saved or the woodwork or wide, where it went, what the goalkeeper did) and the score.

`Engine.setPieceRows(record)` and `Engine.shootOutRows(record)` read them back with names on. In the engine the settings are `CFG.RECORDS.SETPIECE`; the work is done by `setPieces()` and `shootOut()`.

### How it fits the engine (John: "fit naturally within our existing match-engine architecture, rather than being added as disconnected visual events")

It is written in the same place, at the same moment and in the same way as the Milestone 3 record of shots, assists and ratings: once, when the week's matches are settled, for every match, watched or not. The viewer will read it; it does not make it.

* **The simulation's run of luck is not touched.** The game has its own source of random numbers. Milestone 3 gave shots and assists a second one, seeded by the match itself. This record has a third, seeded by the match and separate from both, and it is drawn last, after the shots, assists and ratings have been written.
* **A penalty or free-kick goal is one of the official goals, noted.** The engine already leaves 28 goals in 100 without an assist ("a penalty, a rebound, a run on his own", in the words of the Milestone 3 settings). Only those goals can be noted as a penalty or a free kick. So no assist is taken away from anybody, and nothing in the ratings moves.
* **A penalty or free kick that was not scored is one of its taker's recorded shots.** A saved one is one of his shots on target that were not goals; one off the woodwork, wide, over or into the wall is one of his other shots. If nobody on the side has such a shot to spare, it does not happen. So shots never grow, for a player or for a side.
* **Time.** Every event has its own minute. A penalty or free-kick goal keeps its official minute and is noted only where there is room: no other goal in that minute or the minute before. One that was not scored is given a minute with no goal in it. No two events are within a minute of each other.
* **Cards.** No card is invented and none is moved. Where the other side has an official booking or dismissal in a goal's minute or the minute before, that goal is much more likely to be noted, and the card is the card for its foul. One that was not scored is tied to an official card about three times in ten, by being placed in that card's minute.
* **Dismissals.** Nobody takes, wins or gives away anything after he has been sent off. A player sent off for the foul itself gave it away as he went.
* **Never more than three penalties in one match.** A fourth would be left as the plain goal, or the plain shot, it was.
* **Who takes them.** The game has no chosen penalty taker. A side's best forward or midfielder on the pitch is favoured, so one man tends to take a side's penalties, and a midfielder its free kicks. A club's leading penalty scorer has 54% of its penalty goals in a season; the most by one player in a season is 6 on average across the whole game and 9 at most.

### John's conditions, one by one

| John asked | How it is held | Held by |
|---|---|---|
| "Existing official results, scorers, goal timings, cards and injuries remain unchanged." | Whole games played on this engine and on the kept Milestone 3 engine: in 0 of 210 weeks does anything but the new record differ (every club, player, result, scorer, minute, card, injury and the saved game itself) | `test-setpieces.js`, part 1 |
| "The existing simulation's random-number sequence remains unchanged, with any supplementary events generated deterministically and independently." | A source of its own, seeded by the match, drawn last. A game played on with the record and one without draw the same numbers ever after. The same game played twice writes the same record, event for event | Parts 1 and 2 |
| "Watched and unwatched matches produce identical official records." | The record is written when the week is settled, before anything is shown. 376 matches put through the match viewer have, to the letter, the records of the same matches never shown | Part 3 |
| "Penalty and direct free-kick goals are identified in the match report and do not receive assists." | "(pen)" and "(free kick)" after the minute beside the scorer; the report lists each one. None has an assist, because only a goal without one can be noted | Part 3; `test-match-reports-ui.js` |
| "Missed and saved penalties fit within the recorded player and team shot statistics." | Each is one of its taker's recorded shots of the right kind | Part 3; `tools/setpiece-check.js` |
| "The subsequent match viewer can illustrate these events without exceeding the recorded shot and shot-on-target totals." | Showing every goal and every one of these would never show more shots, or more on target, than a side is recorded with | Part 3 |
| "Players cannot participate in events after being dismissed." | Checked for the taker, the player fouled and the player who gave it away, in every event | Parts 2 and 3 |
| "The new event records remain consistent with the chronological order of goals, cards and other official incidents." | Events in the order of their minutes; none shares a minute with a goal that is not its own or with a card that is not its own | Parts 2 and 3 |
| "A defensive foul resulting in a penalty must occur inside the penalty area, while a direct free kick at goal must originate outside it." | Every penalty's foul is inside the area (16.5 metres deep, 20.16 either side); every free kick's is outside it | Parts 2 and 3 |
| "Equally, not every booking or foul needs to lead to a dangerous attacking set piece." | 11 cards in 100 are tied to a penalty or a free kick at goal; 89 lead to neither | Part 3; the bench |
| "Please also preserve the historical rules switches, save compatibility and the integrity of previously completed matches. No retrospective set-piece records should be invented for older saves." | The save format is still 4. A game saved by the Milestone 3 engine carries on exactly as it would have; its earlier reports are untouched letter for letter and read as having no such record (not an empty one); the first match played after it has one. Under the rules of 1.7 and 1.8 the whole record is off, as before | Part 5 |
| The shoot-out: "the correct winning team"; "must not inflate ordinary match goals, shots, assists or player season-goal totals" | Every shoot-out is won by the side the game itself said won. Every player's season goals, shots, assists and ratings are what they are without the record | Part 4 |

### Changes to assists, ratings and supplementary statistics (John: "Please explicitly measure any resulting changes")

**There are none.** Measured over 6,228 matches in three games played on both engines: assists 12,367 and 12,367; shots and shots on target 216,563 and 216,563; the sum of every player's rating 8,430,577 tenths and 8,430,577; the player of the match different in 0 matches.

John allowed for a change here ("removing assists from penalty and direct free-kick goals may legitimately change some of these figures"). It was not needed: the goals noted are taken from the 28 in 100 that already had no assist, so no assist is removed. If he would rather a penalty could be any goal, with its assist taken away, that is a different design and would move assists and ratings by a measurable amount; it is not what was built.

### How often, measured (`tools/setpiece-balance.js`; 28,920 matches, 79,370 goals; the full output is `tools/reference/setpiece-balance-b1.txt`)

The settings are the provisional ones John set: "starting points, not fixed requirements."

| | Measured | John's starting point | Published football |
|---|---|---|---|
| Goals a match | 2.74 | | 2.76 in the First Division of 1990/91 |
| Goals that were penalties | 8.1% | about 8% | 4.8% to 7.7% in the Premier League, the most in the newest seasons |
| Penalties a match | 0.28 (one every 3.6 matches) | | 0.20 in the Premier League's first seven seasons; 0.24 since 2000; 0.28 in 2023/24 |
| Penalties not scored | 19.4% | about 20% | 26% in 1992 to 1999; between 10% and 34% in a season |
| Of those not scored | saved 63%, the woodwork 11%, wide or over 26% | | saved 66%, missed 34% in 1992 to 1999 |
| Matches with a penalty | 24% (one in 4.2) | | |
| Matches with two or more penalties | 3.2% (one in 31) | | |
| Matches with three penalties | 0.35% (about one in 290). Never more than three: a limit in the settings | | |
| Matches in which both sides had one | 1.5% | | |
| Goals that were direct free kicks | 2.9% | about 3% | 3.7% in 2013/14; fewer since |
| Direct free kicks at goal a match, scored or not | 1.36 | | a little under 1 now; about 2 in 2008/09 |
| Of them, scored | 5.8% | | 3.6% to 6.8% |
| Direct free kicks not scored | 1.28 a match: saved 27%, the woodwork 6%, wide or over 32%, into the wall 35% | | about a third into the wall, a third off target, a quarter saved (a round figure) |
| A direct free kick scored | one match in 13 | | |
| Matches with no penalty and no free kick at goal | 21% | | |
| A penalty with a card for its foul | 10% | | |
| A free kick at goal with a card for its foul | 19% | | |
| Penalties given for handball | 14% | | about one in seven before the newest handball laws |

The divisions and the cups do not differ by more than chance (8.0% to 8.5% penalty goals in each division). Penalties fall evenly through a match; 13% are in the last ten minutes of the ninety.

**What one manager sees in a season** (the club managed, its own matches, about 35 a season): 8.7 penalties (from 3 to 16), of which 1.4 not scored; 45 direct free kicks at goal, of which 2 scored; 8 matches with neither; 0.8 shoot-outs.

**On the benchmarks.** No count of penalties or free kicks for 1990/91 itself was found. The nearest published figures are the Premier League's own, from 1992/93. They say two things about John's starting points. Penalties at 8% of goals and one in five missed are the figures of today's game. In the early 1990s there were fewer penalties and more were missed: about 6 goals in 100, about one penalty in four not scored. The alternative was measured as well (`tools/reference/setpiece-balance-b1-alternative.txt`): 6.3% of goals, 0.23 penalties a match (one every 4.4), 25% not scored, a manager seeing about 7 a season. Either is a believable game. The choice is John's, and is one line of settings.

**On free kicks.** At 1.3 a match that are not scored, a direct free kick at goal is a common event, as it is in football: three matches in four have one. The record holds them all, because they are the match's shots. How many of them the viewer shows is a question for B2, not for the record: it need not show every one that goes into the wall.

### The shoot-out (John: "Where the existing engine records only the winner, please explain how the supplementary shoot-out sequence and score will be generated without changing that outcome.")

The engine records only the winner. It always has: when a tie is still level after extra time, the simulation draws one number, and that says who won. That number is the game's own and is not touched.

The shoot-out is made afterwards, to fit it. A whole shoot-out is drawn by the laws of the day, kick by kick, each kick scored or not by chance. If it comes out won by the side that officially won, it is the record. If not, it is thrown away and another is drawn, until one is. Nothing is forced or adjusted inside a shoot-out, so what is kept looks exactly like a real one in which that side happened to win: it takes two attempts on average. It is drawn from the record's own source of luck, so the same tie always has the same shoot-out.

The laws used are those of 1991:

* A toss decides who kicks first. Five kicks each, in turn.
* It stops as soon as one side cannot be caught.
* Level after five each: one kick each until one side scores and the other does not.
* Only players on the pitch at the end may kick: nobody who was sent off.
* Each side goes through its own men in its own order, its best first and the goalkeeper late. Nobody kicks a second time until all of his side have kicked, the goalkeeper included.
* A side with more men is not made to leave any out. That rule, "reduce to equate", was brought in in February 2000.

Its kicks are not goals of the match and not shots: no player's goals, shots, assists or rating include them, and the match's score stays level.

Measured over 401 shoot-outs: 77% of kicks scored (about three in four is usual); 10.6 kicks on average and 22 at most; 46% decided before the tenth kick, 25% on the tenth, 28% went to sudden death; the side kicking first won 49% (51% in a study of more than 2,000). The commonest scores: 5-4, 4-2, 5-3, 4-3.

A match settled on penalties now says so with its score: "After extra time. Bury won 4-3 on penalties."

### What B2, B3 and B4 will read (John: "Please consider what information B2 and B3 will require before finalising the B1 record structure.")

| The viewer must show | It reads |
|---|---|
| A foul in the appropriate location | Where it was given, in metres; inside the area for a penalty, outside for a free kick |
| The correct team and players involved | The side; the player fouled; the player who gave it away; the taker |
| The referee's decision | Penalty or direct free kick; a foul, handball, or the goalkeeper bringing a man down |
| Any associated booking or dismissal | The official card tied to it |
| The resulting restart | The kind, the place (the spot, or where the foul was), the minute |
| The correct outcome | Goal, saved, post or bar, wide or over, into the wall; where the kick went; what the goalkeeper did; how a free kick was struck |
| Walls (B2) | The free kick's distance and angle, from which the wall's size and place follow by the laws |
| The goalkeeper's dive (B2, B3) | Which way he went, and whether the ball was low or high: a save is always on the side he went |
| The shoot-out (B4) | Who kicked first; every kick in order with its taker, its outcome, where it went and what the goalkeeper did; the score |
| No foul in the area without a penalty | Every penalty is in the record. A foul the viewer draws for any other reason (a booking that led to nothing) is drawn outside the area: that rule is the viewer's, in B2 |

What the record deliberately does not hold, so that it need not be extended later: anything the viewer can decide for itself without changing a fact (the run-up, the wall's exact men, reactions, the camera). And three things it does not have at all, which John may want to know before B2:

1. **No rebounds.** A penalty or free kick that is saved or hits the woodwork ends there. A goal from a rebound would have to be one of the official goals, and the record does not say that any is.
2. **Indirect free kicks and free kicks crossed into the area** are not in the record. They are not shots at goal. The viewer may show them as ordinary play.
3. **A penalty rarely has a card** (10%). Cards cannot be invented or moved, so a penalty has one only when an official card happens to fall beside it.

### The goalkeeper's parries (John, section 6: "I'd like to understand the five exceptions")

**They are genuine, and they have one cause.** The goalkeeper has one parry picture. In it his reaching hand is 1.25 metres to his side and 1.47 metres up. The game puts him 1.25 metres from the ball's path every time, so the sideways distance is right. The height is fixed: the hand is at 1.47 metres whatever the height of the shot.

Measured over 80 matches (the audit's usual 20 hold 38 parries; 80 hold 200):

| The ball arrives at | Parries | Outside the limit of 0.75 m | Hand to ball, on average |
|---|---|---|---|
| Below 0.4 m | 1 | 1 | 1.20 m |
| 0.4 to 0.75 m | 10 | 10 | 0.89 m |
| 0.75 to 1.1 m | 84 | 0 | 0.57 m |
| 1.1 to 1.5 m | 71 | 0 | 0.23 m |
| Above 1.5 m | 34 | 0 | 0.17 m |

Every parry outside the limit is a low shot, and every low shot is outside it. It is not a fault of the measurement and not of the gloves or the Blender pictures: the painted library had the same picture and the same result. What is seen is a goalkeeper reaching at shoulder height while the ball goes past at knee height or below. A shot between knee and waist height passes the limit but is still half a metre from the hand.

Catches are not affected (245 of 245): a catch is only used for a ball at chest height or above.

**Recommended correction: a low parry.** One new action for the goalkeeper, a dive along the ground with the hand about 0.45 metres up, used when the ball arrives below about 0.95 metres; the present picture is kept for everything above. That brings the worst case from 1.2 metres to about half a metre and closes the gap for the knee-to-waist shots too. It is new pictures made the usual way (one pose and its half-way picture, in the three hairstyles), a small rule in the viewer for choosing between the two, and no change to any existing picture or to the model lock.

**When: at the start of B2,** before any new goalkeeper action is made. Free kicks saved low need it, and so do penalties saved low in B3 (the record already says whether a kick was low or high). It does not reopen the goalkeeper library. It is not part of B1 and has not been started: it needs John's approval with B2.

### Saved games

A saved game late in a first season is 1,138 bytes larger packed (122 K against 120 K: 0.9%). The format is 4. Nothing clears storage.

### Regression

42 suites pass from a clean copy of the branch installed with `npm ci` (41 before, and `test-setpieces.js`). Three existing suites were changed, each for a reason that is the stage itself:

* `test-presentation-only.js` held `engine.js` to the Milestone 3 file byte for byte. It now holds the kept copy to that fingerprint, and proves that `engine.js` with B1's additions taken out again is the Milestone 3 file to the letter.
* `test-extra-time-goals.js` and `test-free-agent-counters.js` compare the engine, statistics and all, with engines from before Milestone 3 closed. They failed on the first full run, as they should have: the new record was the difference. They now load the engine with the new record switched off, as they already do for the other corrections made since, and say so. `test-setpieces.js` proves what switching it on adds.
* `test-match-reports-ui.js` reads the score header and the report: it now expects "(pen)" and "(free kick)", the row for a penalty missed, the shoot-out's score, and checks the two new cards against the record line by line.

The default build was checked again with `tools/blender-library/verify-build.js`: it plays offline from the file, and a game saved by the previous build (which has no such record) continues in it unaltered. The Blender library, its lock and its audit are as they were at the close of Stage R. No Floyo time was used.

### Files

| | |
|---|---|
| `engine.js` | The settings (`CFG.RECORDS.SETPIECE`), `setPieces()`, `shootOut()`, `setPieceRows()`, `shootOutRows()`, and one line in `matchStats()` that calls them last. Taken out again, the file is the Milestone 3 engine to the letter (held by `test-presentation-only.js`) |
| `legacy/engine.milestone3.js` | The Milestone 3 engine, kept byte for byte for the comparison |
| `ui.html` | The score header ("(pen)", "(free kick)", a row for a penalty missed, the shoot-out's score), and two cards in the match report |
| `tools/setpiece-check.js` | What must never be true of a record, written apart from the engine, with a referee for the shoot-out |
| `tools/setpiece-balance.js` | The measuring bench |
| `test-setpieces.js` | 52 checks |
| No module of the match viewer and no artwork is changed | |
