# Milestone 4, Stage B: penalties, free kicks and penalty shoot-outs

The record of Stage B, kept as the stage goes: John's decisions in his own words, what was built on them, and what was measured. Stage B was approved in the roadmap (`MATCHDAY-PROPOSAL.md`, section 6) on 30 November 2026 and approved to begin on 4 December 2026, when Stage R closed (`MATCHDAY-STAGE-R.md`). It is taken in four checkpoints, each with its own approval:

| Checkpoint | Holds | State |
|---|---|---|
| B1 | Official match records: how each goal came, penalties missed, direct free kicks, the shoot-out | Approved complete by John, 5 December 2026 (commit `cd095fd`) |
| B2 | Fouls and direct free kicks in the match viewer, with the goalkeeper's low parry first | Approved complete by John, 5 December 2026, 17:13 (commit `0f864b0`, kept as the B2 checkpoint) |
| B3 | Penalties in the match viewer | Penalty sequences approved by John, 5 December 2026, 18:43 (commit `7c4a6b2`), subject to two animation additions (a full-length goalkeeper dive, carrying the ball in the hands). Both built and the regression passed, 5 December 2026: closed as John directed |
| B4 | Penalty shoot-outs and final integration | Approved by John, 5 December 2026, 21:00 (commit `8a3a37d`, kept as the B4 checkpoint), with the full-length dive and the ball carrying. Closed with the pacing of a long sudden death: the Stage B closeout, commit `649f32b` |

**Stage B is closed (5 December 2026) and formally approved complete by John (6 December 2026, 09:49): commit `649f32b` is the completed Stage B checkpoint.** The final report is `MATCHDAY-STAGE-B-FINAL-REPORT.md`. Next: Stage S, the substitutions feasibility study (`SUBSTITUTIONS-FEASIBILITY.md`); Stage C1 does not begin until John has reviewed it.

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

## B1: the official match records (built 4 December 2026; approved complete by John on 5 December 2026)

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

> **Correction, 5 December 2026 (B2). What follows in this section was wrong, and is kept as it was reported so the record is straight.** The game has drawn a low shot with the low parry picture (the second frame of the parry, the hand 0.42 m up) since 1.6.0 on 16 November: in `iso-actors.js`, a ball arriving below 0.9 m is parried low. The contact audit (`tools/ball-audit.js`) did not know this. It kept its own copy of the game's rule for choosing a picture, written by hand on 14 November, and that copy measured every parry against the high picture. So the "five exceptions" of checkpoint 3 and the low-shot rows of the table below were the audit's, not the game's. The audit now asks the game itself (`MD.iso.actors.poseFor`), so the two cannot drift apart again. The same 80 matches measured that way gave: parries 199 of 200 within the limit, catches 245 of 245; shots arriving between 0.4 and 0.75 m on average 0.22 m from the hand, between 0.75 and 0.9 m 0.42 m (worst 0.49), between 0.9 and 1.1 m 0.49 m (worst 0.58). The one parry outside the limit was a first-time shot struck a moment before the pass to the shooter had arrived (`s1-w1-21-22-league`, 52.1 s), a different fault, put in `MATCHDAY-BACKLOG.md`. The same corrected audit also showed 30 of 67,486 kicks (clearances) drawn with the wind-up picture as the ball leaves, also in the backlog. John was told on 5 December, and asked whether the third, waist-height parry picture should still be made: he said yes (09:57, below). The B2 section reports what was built.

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


## John's decisions of 5 December 2026, 09:48 (B1 formally approved; the figures kept; the low parry approved; which free kicks are shown; B2 approved to begin)

His message, in his words:

> Thanks for completing B1.
>
> I'm very pleased that you've managed to introduce the supplementary set-piece records without changing any existing results, assists, ratings, player statistics or the simulation's random-number sequence.
>
> The approach of using goals that already had no assist and working within the existing recorded shot totals makes perfect sense to me.
>
> **I formally approve B1 as complete.**
>
> ### 1. Penalty and free-kick frequencies: Approved
>
> I'd like to retain our original figures:
>
> - 8% of goals from penalties.
> - 20% of penalties missed or saved.
> - 3% of goals from direct free kicks.
>
> I appreciate the research into the early-1990s figures, but although the game is inspired by 1991 football, I don't think we need to reproduce every historical statistical distribution exactly.
>
> I think our original settings provide a good balance between realism, variety and entertainment.
>
> I'm also happy with the shoot-out record and your approach to generating it while preserving the official winning team.
>
> ### 2. Low goalkeeper parry: Approved
>
> Please proceed with the proposed low goalkeeper parry at the beginning of B2.
>
> I'm pleased that you've identified the exact cause of the contact issue and that it can be resolved without changing the existing artwork or the locked Blender D2 model.
>
> Please repeat the contact audit across the same 80 matches, ensuring that the low-shot contact errors are resolved without compromising higher parries or catches.
>
> Please ensure the low parry looks natural in motion, with an appropriate dive, hand contact and subsequent recovery.
>
> This new action should also be available for penalties and other relevant shots going forward.
>
> ### 3. Free-kick and penalty highlight selection
>
> I don't want every direct free kick at goal to be shown in the match highlights, as I think this could become repetitive.
>
> My preference is to show direct free kicks that result in:
>
> - A goal.
> - A goalkeeper save.
> - The ball hitting the post.
> - The ball hitting the crossbar.
>
> Free kicks that go wide, over the crossbar or straight into the defensive wall should be excluded from normal highlight selection.
>
> I'm happy for you to develop and test those outcomes so that they are available if we decide to introduce more variety later.
>
> Please retain every direct free kick in the official match record, irrespective of whether it is shown in the highlights.
>
> Omitted free-kick highlights must not cause any associated official bookings or dismissals to disappear from the match presentation. Please also ensure that the remaining open-play highlights respect the recorded player and team shot budgets.
>
> For penalties, I'd like every penalty to be shown, regardless of the outcome, as even a missed penalty can be a significant and dramatic moment in a match.
>
> ### 4. Observations from my Galaxy testing
>
> I've watched five matches on my Galaxy and noticed the following:
>
> 1. A cup tie went to penalties, but the individual penalty kicks weren't shown. I only saw which team won on penalties.
> 2. One of my attackers was fouled inside the opposition penalty area by the goalkeeper. The goalkeeper was booked, but instead of a penalty, my team took a free kick inside the box, passing the ball to another player. This looked very odd.
> 3. I didn't see any actual penalty-taking or direct free-kick shooting sequences across the five matches.
>
> I'm assuming these are all expected at B1 because the new match records have been implemented, but the match viewer hasn't yet been updated to illustrate them.
>
> Please confirm this is the case.
>
> I'd particularly like to ensure that the second observation is covered by our B2 and B3 testing. Fouls, disciplinary decisions and subsequent restarts must be consistent.
>
> These observations do not change my approval of B1.
>
> ### 5. B2: Fouls and direct free kicks: Approved to begin
>
> I'm happy for you to proceed with B2.
>
> I'm particularly looking forward to seeing:
>
> - Natural fouls and referee decisions.
> - The ball being positioned correctly for the free kick.
> - Players gathering around the penalty area.
> - Defensive walls assembling at the correct distance.
> - Goalkeepers positioning themselves.
> - Free-kick takers preparing and running up to the ball.
> - Curling, rising, dipping and driven shots.
> - Defensive walls jumping and reacting.
> - Convincing goalkeeper saves and reactions.
> - Shots hitting the post or crossbar.
> - Goals, player celebrations and crowd reactions.
>
> I'd like to see variety in the distances, angles, trajectories and run-ups, rather than every free kick following the same choreography.
>
> Please pay particular attention to camera positioning. Ideally, I want to see the taker, the wall, the goalkeeper and the goal during the important moments of the sequence.
>
> I'd also like there to be a natural sense of anticipation before the kick is taken, without making the preparation unnecessarily long or repetitive.
>
> As previously agreed, the objective is to make the football genuinely exciting and enjoyable to watch.
>
> ### 6. Remaining limitations
>
> I'm comfortable accepting the current limitations of the supplementary match record, including the absence of set-piece rebound goals.
>
> However, please ensure saved and woodwork outcomes end naturally in the viewer, rather than the ball suddenly disappearing or play stopping without explanation.
>
> There is no need to expand the official match record or introduce additional gameplay changes at this stage.
>
> ### 7. B2 checkpoint
>
> Please provide a playable offline preview for my Galaxy, together with the relevant measurements and regression results.
>
> I'd also appreciate a developer-only way of accessing representative free-kick sequences, so I can review the different outcomes without having to play through numerous matches waiting for them to occur naturally.
>
> I think this will become increasingly useful as we introduce more complex and rarer football actions throughout the remaining stages.
>
> There is no need to produce video recordings.
>
> Please retain our agreed Blender D2 workflow, model lock, performance safeguards, historical rules compatibility and official match-record integrity.
>
> **Please stop at the B2 checkpoint for my review before beginning B3.**
>
> As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm very pleased with the B1 results. We now have a solid foundation for the new football actions, and I'm particularly looking forward to seeing the first proper direct free-kick sequences in the game.
>
> Please proceed with B2.

## John's message of 5 December 2026, 09:57 (the third parry picture)

After he was told that the B1 parry finding was the audit's and not the game's, and asked whether a third parry picture, at waist height, should still be made beside the low one:

> Yes please, add in the thrid waist-height parry picture

He sent the same words again at 11:16, and was told the picture was already made and in use.


## B2: fouls and direct free kicks in the match viewer (built 5 December 2026; waiting for John's review; B3 not started)

**In short.** Every direct free kick in a match's record is now played in the viewer, from the foul to what came of the kick. The foul, the man fouled, the place, the card, the taker, how it was struck, where it went and which way the goalkeeper went are all the record's (B1). The viewer adds only how it looks: the wall, the run-up, the gathering, the flight and the reactions. Free kicks that end in a goal, a save, the post or the bar are always in the highlights. Wide, over and into the wall are played in the timeline but never picked as highlights; a card shown for one of their fouls is still shown. The goalkeeper has two new parry pictures, at the waist and on the way down to a low save. A developer-only review screen plays any kind of free kick on its own. The engine, the record and the saved game are not touched. Nothing is merged, deployed or tagged.

### What is seen, in order

1. **The foul.** The side the record names has the ball and works it to the man who was fouled, at the place the record gives (in metres from the goal), and the man the record names brings him down there. For handball, the ball is played forward and strikes the arm of the man named. The referee goes to the spot. If the record ties a card to the foul, it is shown two seconds later, in its own official minute, as part of the same incident.
2. **The free kick given.** The ball lies loose on its spot. The taker walks to it, goes down on one knee to place it, and steps back for his run-up. Nobody has the ball from metres away.
3. **The wall** forms ten yards (9.15 m) from the ball, on the line from the ball to just inside the near post, so the goalkeeper has the far side. It has five men from up to 22 m, four to 27 m, three beyond, and one fewer from a wide angle (never fewer than two). The men stand shoulder to shoulder, in the order they stood across the pitch, so nobody crosses over to his place. The man being shown a card is never in it.
4. **The others.** The goalkeeper takes his place a stride off his line on the side the wall leaves him. Four attackers gather level with the wall, across the side it does not cover and one beyond its far end, each with a marker goal-side. On some kicks a second man stands over the ball.
5. **The wait and the run-up.** The taker waits with his hands on his hips. The referee whistles. The run-up depends on how the kick is struck: a long, straight run of about 5 to 6 m for a driven kick, and a shorter run from a wider angle for a curler. It is taken at a run or a jog.
6. **The kick.** A curled kick bends round the end of the wall. A kick that goes up and over the wall dips under the bar. A driven kick goes low and hard, or rises all the way. None passes through a man of the wall, whatever the angle. The wall jumps as the ball reaches it, except for a low drive.
7. **What came of it.** A goal, with the goalkeeper diving the way the record says, or standing; then the celebration. A save, caught at the chest or above the head, or parried low, at the waist or high. The post or the bar: the ball comes back and is cleared. Wide or over: the ball runs on behind for a goal kick. Into the wall: it drops at the feet of the man it struck, and he clears it. After a free kick the players are given three seconds to get back to their places before play goes on.
8. **The sound.** The referee's whistle for the foul and for the kick. The crowd goes quiet while the wall is set and the ball placed, and the noise builds over the last moments before the kick. The goal, save or woodwork sound takes over from there.

### John's instructions of 5 December, one by one

**2. The low parry (and, at 09:57, the waist-height parry).** The B1 finding was the audit's, not the game's; the correction is at the head of the B1 section above. Three goalkeeper pictures were made in Blender with the locked model (lock `58a929fcc820` holds: the scripts and the reference pictures are unchanged):

* **`lowdive`**, the way down. It sits half way between the ready stance and the full stretch along the ground.
* **`parrymid`**, the parry at the waist. It is the same dive as the high parry, 0.3 m lower, with the saving hand 0.95 m up.
* **The low parry**, the hand 0.42 m up. This is the existing second frame of the parry, which the game has used for low shots since 1.6.0.

The rule, in `iso-moves.js` (Blender players only):
* **A ball below 0.68 m:** the way down, then the low parry.
* **From 0.68 to 1.2 m:** the waist-height parry, then down on the ground.
* **Above 1.2 m:** the high parry, as before.

After each, he gets up as before. The painted players choose as they always did.

The same 80 matches (seed 1991) measured with the Blender players:

| The ball arrives at | Parries | Hand to ball, on average | Worst | Before B2 (the game's rule, painted pictures): average, worst |
|---|---|---|---|---|
| 0.4 to 0.75 m | 14 | 0.15 m | 0.29 m | 0.22 m, 0.33 m |
| 0.75 to 1.1 m | 39 | 0.15 m | 0.22 m | 0.46 m, 0.58 m |
| 1.1 to 1.5 m | 54 | 0.20 m | 0.29 m | 0.23 m, 0.39 m |
| Above 1.5 m | 18 | 0.17 m | 0.31 m | 0.17 m, 0.32 m |

* **Parries:** all 125 are within the limit, against 199 of 200 before B2.
* **Catches:** all 134 are within the limit, the worst at 0.37 m.
* **The 146 contacts in free kicks** (92 kicks, 30 men of the wall struck, and the saves) are all within their limits, the worst at 0.41 m.
* **Why the totals are lower:** fewer saves are shown now because the viewer keeps to the record's shots (instruction 3).

How the save looks in motion was checked frame by frame, for a low save and one at the waist: set, the way down, the hand on the ball, on the ground, getting up, standing. `sm91-b2-keeper.png` shows the frames.

One change came of that check. A goalkeeper who has dived for a parry, or been beaten by a shot, now stays down where he landed and gets up there before he moves again. Before, he was drawn running from the moment his getting up began, so he seemed to spring to his feet. This applies to every parry, in both styles. It does not move the moment of contact: the contact audit is the same, figure for figure.

The penalties of B3 will use the same pictures.

**3. Highlight selection.**
* **Free kicks:** one that ends in a goal, a save, the post or the bar is always shown, from the foul to what follows. Wide, over and into the wall are never picked. Every direct free kick stays in the record and in the timeline. A card for the foul of one left out is still shown: a card has its own window.
* **Shots in open play:** every open-play shot drawn is now one of its taker's recorded shots. A save or a clearance off the line uses one of his shots on target that were not goals; anything else uses one of his other shots. The free kicks and penalties that were not scored are set aside first. So no player, and no side, is shown with more shots than the record gives.

When the man on the ball has no recorded shot left, two things can happen:
* **A team-mate close by has one:** he lays the ball square and the team-mate shoots first time.
* **Nobody close by has one:** the chance is snuffed out, as when there is no time.

A cross is attacked by a man who has a shot left and can get there. Over 80 matches, 0 shots were drawn beyond the record.

**4. Your Galaxy observations.**
* **The goalkeeper's foul in his area:** a foul by the defending side inside its own penalty area would be a penalty, and the record has every penalty. So the foul a booking is shown for is never drawn inside the offender's own area. A goalkeeper is shown coming out of his area to make it, and setting off sooner to get there.
* **No foul inside the offender's own area:** checked in every match of every test. `test-freekicks.js` also books a goalkeeper deliberately in six matches.
* **Restarts:** fouls, cards and restarts are consistent in every match checked.
* **Still to come in B3:** penalties, and the shoot-out in B4. A card the record ties to a penalty is still drawn as an ordinary foul outside the area until then.

**5. Variety, camera and anticipation.**

Over 80 matches the free kicks are:

| | |
|---|---|
| Struck | 50 curled, 18 up and over the wall, 24 driven |
| Distance | 16 from under 20 m, 39 from 20 to 24 m, 33 from 25 to 29 m, 4 from 30 m or more |
| Angle | 54 central, 24 from the right, 14 from the left |
| Wall | 2 to 5 men |
| Run-up | Five kinds, by length, angle and pace |
| Foul to kick | 16.8 to 22.4 s of match time (about 10 to 13 seconds at normal speed in the viewer) |

The camera, from the free kick given to the kick, keeps these in view as far as the screen allows:
* **While he places the ball and waits:** the ball, the taker and both ends of the wall come first.
* **From the referee's whistle:** the ball, the wall, the goalkeeper and the goal come first, and the taker runs in from the edge of the picture.
* **Once it is struck:** the goal, as for any shot.

Measured over the free kicks of 40 matches, in the last four seconds before the kick:

| Screen | All four in view | By distance |
|---|---|---|
| Desktop | 100% of the time | |
| Your Galaxy's size, upright | 58% | 79% for kicks from under 22 m, 48% from 22 to 25 m, 27% beyond |
| A smaller phone | 40% | |

The taker and the wall are almost always in view; it is the goal side that is lost on a phone held upright. **This is the one place B2 does not fully meet your instruction, and it is a decision for you** (see "For John" below).

One change to the camera for every shot came out of this: once a shot is struck, the goal now comes before the man who struck it. Both posts are now in view when the ball arrives in every shot measured on both phone sizes (54 of 54), against 51 of 54 before the change.

**6. Saves and woodwork end naturally.** After a save the ball is held, or comes out and is cleared. After the woodwork it comes back and is cleared. After a free kick, nobody follows up (the record has no such shot), and a parry is not turned behind for a corner: everyone has been standing round the penalty area, and the ball would lie by an empty flag for seconds. In the tests, no free kick leaves the ball lying in the box.

**7. The developer-only review.** Home, in a development build (a version with "-dev" or "-matchday" in its name), has a card "Development build: Review free kicks".
* **Choose:** what comes of the kick (a goal, a save, off a post, off the crossbar, wide, over, into the wall, with a card for the foul, given for handball) and how it is struck (any, curled, up and over the wall, driven).
* **Find:** friendlies between your club and the clubs of its division are played, in a copy of the game, until one has such a free kick in its record. That free kick is then watched on its own, from the foul to what follows. The rarest kinds take a few hundred friendlies, about a second.
* **Then:** "Watch it again" or "Back to the list".
* **Nothing kept:** nothing of a friendly reaches the game in hand, and nothing is saved.
* **Releases:** the button and its actions are absent from a release (for example 1.8.0), held by `test-freekicks.js`.

Every one is a real match, so wide, over and into the wall can be seen here, although the highlights of a match leave them out. The same screen can take penalties and the shoot-out in B3 and B4.

### For John: decisions and points raised by B2

1. **The camera on a phone held upright** (instruction 5). Taker, wall, goalkeeper and goal fit the picture together for most free kicks from inside 22 m, but for about a third of those from further out. The phone's widest camera scale is 12 pixels a metre, the smallest size the player pictures are made at. Two ways to close it:
   * (a) **A wider scale for free kicks on a phone,** which means a fourth, smaller size of every player picture (Blender, the same lock), and more memory.
   * (b) **A cut at the referee's whistle** to a picture composed on the goal, with the taker coming into it.

   Or leave it as it is.
2. **One tactics measurement falls short.** `test-style.js` holds the shooting style's difference: a side that shoots on sight takes at least 18 points more of its shots from outside the area than one that works it in. With every shot now one of the record's, it measures 15.0 points (19.1 before B2). The record decides who shoots, and its shots are mostly the forwards'. That check is the only one of all the suites that fails. Its threshold has not been touched: it is yours to decide whether to accept the lower figure, or to have the viewer favour long shots by whoever has a shot left.
3. **Fewer saves and long shots on show.** Keeping to the record's shots means fewer saves and long shots than before. The same 80 matches now draw 1,129 shots, 92 of them free kicks, against 1,242 before B2. The highlights still pick the most dramatic chances, and no match is left with only routine ones.

### Measured

**Free kicks against the record** (`tools/freekick-check.js`, 80 matches, seed 1991; the output is `tools/reference/freekick-check-b2.txt`):
* **Staged:** all 92 direct free kicks in the record, each once, and nothing else.
* **The facts:** the foul is by the man the record names, at its place to within half a metre. The man fouled, the taker, the outcome, the post or bar, wide or over, and the card are all the record's. A goal is the official goal on its own second.
* **No ball in play** while the ball lies dead before the kick.
* **The wall** stands 9.15 m from the ball and is all defenders.
* **No foul** of any kind inside the offender's own area.
* **No player or side** is shown with more shots than the record gives.

Outcomes: 3 goals, 24 saved, 4 the woodwork, 31 wide or over, 30 into the wall. 31 are in the highlights and 61 are left out; 18 have a card for the foul.

**On the pitch** (`test-freekicks.js` and the same checks over 46 free kicks):
* **The wall:** every man is in his place a second before the kick, the farthest 0.04 m out.
* **The taker** is at the ball as he strikes it: 0.37 m from it typically, 0.53 m at most.
* **The flight:** no kick that misses the wall passes through a man of it.
* **After the kick:** the ball is never left lying in the box.
* **The ball's height:** its highest point is from about 1 m (a drive) to 3 m (over the wall).

**Contacts** (`tools/ball-audit.js`, the same 80 matches; `tools/reference/ball-audit-b2.txt`):

| | Before B2 (the game's own rule, the painted pictures) | B2, the Blender players |
|---|---|---|
| Contacts measured | 68,259 | 68,064 |
| Outside their limits | 48 (45 kicks, 2 headers, 1 parry at 1.20 m) | 54 (51 kicks, 2 headers, 1 block) |

* **The kicks and headers outside their limits** are the kinds already known: a clearance drawn with the wind-up picture as the ball leaves; a pass struck facing away from where it goes.
* **The block** is new: a man still running when the shot strikes him. It is in the backlog.
* **The painted players** (the fallback build) measure the same, the parries' worst at 0.58 m.

**Foot slip** (`tools/foot-slip.js --style D`, 8 matches): the planted foot slides 0.40 m a metre walking and 0.32 m jogging, the same as before B2. Every picture the game asked for is in the library.

**The camera** (`test-camera.js`, five viewport stages): every check passes, and both posts are in view when a shot arrives in every case on both phone stages. The free kick's own figures are under instruction 5 above (`tools/freekick-camera.js`; `tools/reference/freekick-camera-b2.txt`).

**Phone stand-in** (`tools/phone-probe.js`: your Galaxy's size, the processor slowed six times, one minute from kick-off, the same match; the build before B2 and B2 run alternately, twice each):

| | Before B2 | B2 |
|---|---|---|
| Frames a second | 59.3 and 59.4 | 59.1 and 59.3 |
| Frames slower than 30 a second | 0.2% and 0.1% | 0.2% and 0.1% |
| Player pictures made | 5,888 | 6,440 |
| Player pictures kept | 21.2 MB | 21.7 MB |
| The library's sheets | 30.7 M pixels | 33.0 M pixels (7.6% more, the six new poses) |
| The page | 8.28 MB | 8.57 MB |

**A free kick on the slowed phone, in the review** (a goal from 20 m; a kick into the wall from 29 m):
* **Frames slower than 30 a second:** 0.1% and 0.3%; the typical frame takes 16.7 ms.
* **Memory:** 57.5 MB in use.
* **The one exception:** the first frame, the jump into the friendly while its pictures are made, is held for 2.4 s on the slowed stand-in. That is about 0.4 s on the phone itself, and only in the developer review.

**The default build** (`tools/blender-library/verify-build.js`) plays offline from the file, saves and continues. It opens a game saved by the painted build and continues it unaltered, saving in the same format (4). The painted build plays free kicks with its nearest pictures and no errors.

### Regression

43 suites (42 before, and `test-freekicks.js`) were run from a clean copy of the branch installed with `npm ci`. 42 pass. `test-style.js` passes 90 of its 91 checks: the shooting style's measure, which is for John's decision (above, "For John", point 2). Its threshold is untouched.

Nine existing suites were changed, each for a reason that is the stage itself, and none by loosening what it holds the earlier work to:
* **`test-presentation-only.js`** names the eight viewer modules B2 changes, with what for. The engine, B1's, is held as before, and so is the painted art.
* **`test-shape.js`** and **`test-style.js`** (its parts 1 and 1b) hold the pictures of every earlier stage with B2 switched off (`MD.STYLE.b2 = false`). With it off, all 36 reference matches are the approved 1.8.0 pictures again, event for event and position for position. `test-freekicks.js` holds what B2 draws.
* **`tools/highlight-style.js`** leaves direct free kicks out of a side's shooting, and a handball out of the ball won: they are the record's set pieces, not the side's style.
* **`test-blender-library.js`** expects the two new parry pictures where the rule puts them, and the painted library's key pictures everywhere else.
* **`test-highlights.js`** counts a free-kick goal as scored by the man the free kick was given to. A wall struck at ten yards is a block on the ball's path. The four open-play techniques are counted without the free kicks.
* **`test-phase25.js`** and **`test-matchday.js`** know the four new actions (`wall`, `walljump`, `place`, `ready`), and that a taker steps up to six metres back from the ball for his run-up.
* **`test-names.js`** takes its corners from the first three matches of the week that have any: its three usual matches no longer have one.
* **`test-locomotion.js`** does not count a goalkeeper lying still where he landed after a parry as running on the spot: he now stays down there until he has got up.

The other checks are unchanged:
* **The frozen branches** have not moved: `main` at `cde3c8f`, `release-1.8.0-rc1` at `6baa8d0`, `milestone-2-training` at `37e642f`, `milestone-3-ratings` at `747543d`.
* **`42addc7`** is in the branch's history.
* **The save format** is 4.
* **Floyo:** no time was used.

### Files

| | |
|---|---|
| `src/matchday/timeline.js` | The free kick from the record: its foul, the card with it, the free kick given, the kick and what follows (`fkPlan`, `stageFkFoul`, `takeFk`, `fkGoal`); a booking's foul kept out of the offender's own area; the shots kept within the record's (`budget`, `canShoot`, `spend`, the lay-off, the cross to a man with a shot left; `events.overdrawn` is counted and held to nought); `MD.STYLE.b2` switches all of it off |
| `src/matchday/scene.js` | The free kick's four stages (`fkTiming`, the windows), the ball's flight past the wall (`fkShape`), the whistles, the camera's points |
| `src/matchday/interactions.js`, `behaviour.js`, `trajectories.js` | The ball's height and bend, the keeper's dive from the record, the wall struck where it stands; the wall shoulder to shoulder; a goalkeeper down after a dive gets up where he is |
| `src/matchday/playback.js` | Free kicks in the highlights; a window a caller asks to see |
| `src/matchday/iso-moves.js`, `renderers/iso-actors.js`, `renderers/iso-camera.js`, `audio.js`, `capture.js`, `schema.js`, `matchday-ui.js` | The new pictures and when they are used; the camera's tighter margins for a free kick; the sounds; the record read into the presentation; the event; the review mode |
| `ui.html` | The developer-only free-kick review (`fkreview`, `findFreeKick`), the label `1.8.0-matchday3b` |
| `assets/matchday/isometric/D/blender-*.{png,json}` | 42 new rows (`lowdive`, `parrymid`, `place`, `ready`, `wall`, `wallup`), 14,256 pictures, 3.00 MB in all (2.84 MB before) |
| `tools/freekick-check.js` | Every free kick against the record, the fouls, the cards and the shots |
| `tools/freekick-camera.js` | What the camera keeps in view through a free kick, by viewport |
| `tools/reference/freekick-check-b2.txt`, `ball-audit-b2.txt`, `freekick-camera-b2.txt`, `blender-library-sheets.json`, `blender-library-audit.json` | The measurements as taken, and the library's references recorded again for the new poses |
| `test-freekicks.js` | 28 checks |
| `tools/ball-audit.js` | Asks the game for its choice of picture; `--style D` measures the Blender players |
| `tools/scene-reference.js` | `--b1`: the fingerprints of the earlier stages taken with B2 switched off |
| `tools/highlight-style.js` | A side's shooting and the ball won leave out free kicks and handballs |

## John's decisions of 5 December 2026, 15:03 (B2 reviewed on his Galaxy)

His message, as he sent it:

> Thanks for completing B2.
>
> I've tested the free kicks on my Galaxy and I think they look great!
>
> This is exactly the sort of improvement I wanted from this milestone, and I'm very pleased with how the new football sequences are developing.
>
> I'm also particularly pleased with the developer-only free-kick review feature. Please retain this approach for future stages, as it makes reviewing individual animations and outcomes considerably easier.
>
> ### 1. Free kicks and goalkeeper animations: Approved
>
> I'm happy to approve the free-kick sequences, highlight selection, low and waist-height goalkeeper parries and the improved goalkeeper recovery animation.
>
> Thank you also for clarifying the original parry measurement error and correcting the documentation and audit tool.
>
> I'm pleased that the new measurements demonstrate improved contact accuracy.
>
> ### 2. Mobile camera
>
> My preference would be to introduce a wider camera setting for free kicks on phones, but only when necessary.
>
> For closer free kicks, please retain the existing camera where it can already accommodate the important elements of the sequence.
>
> For longer free kicks, I'd like the camera to automatically zoom out sufficiently to show the taker, defensive wall, goalkeeper and goal together.
>
> Ideally, the transition should be smooth and natural, with the normal camera returning once the sequence is complete.
>
> I'd prefer this to cutting directly to the goal, as I want to see the player running up and striking the ball as well as the subsequent ball trajectory and outcome.
>
> Please provide a comparison in the next preview so I can assess whether the wider camera makes the players too small on my Galaxy.
>
> There is no need to change the normal open-play camera or the desktop presentation.
>
> ### 3. Failing tactics test
>
> I'd prefer not to reduce the existing threshold at this point.
>
> We invested considerable effort in ensuring that managers' tactical instructions are reflected visually during matches, and I'd like to retain that distinction.
>
> Please investigate your suggestion of favouring long-shot opportunities among players who have appropriate recorded shots remaining.
>
> The objective should be to restore the existing tactical distinction without:
>
> - Inventing additional shots.
> - Exceeding player or team shot and shot-on-target budgets.
> - Changing official match statistics.
> - Changing the underlying simulation or tactical balance.
> - Introducing unnatural shooting decisions.
>
> Please retain the existing 18-percentage-point threshold for now and rerun the relevant tactical measurements and regression tests.
>
> If restoring the threshold introduces undesirable compromises, please report the findings and bring me a recommendation rather than simply changing the test to pass.
>
> ### 4. Reduction in shots shown
>
> I'm comfortable accepting the reduction in the number of shots shown.
>
> I'd rather the match presentation accurately reflects the official statistics than show additional shots that didn't officially occur.
>
> However, please continue to ensure the matches remain entertaining and varied, with all official goals and disciplinary incidents retained and the existing rules around recorded scorers and assists respected.
>
> There is no need to artificially increase the number of highlights to compensate.
>
> ### 5. B2 closeout and B3
>
> I'm happy with the visual implementation of B2.
>
> Please complete the mobile camera refinement and investigate the tactics test before formally closing B2.
>
> I'd like a revised playable preview for my Galaxy, together with the updated tactical measurements and full regression results.
>
> Once I've reviewed these final points, we can formally close B2 and proceed to B3.
>
> For B3, I'm particularly looking forward to seeing:
>
> - Natural fouls inside the penalty area and the referee pointing to the spot.
> - Appropriate player reactions.
> - Players gathering around the penalty area.
> - The penalty taker placing the ball and preparing for the kick.
> - Different run-ups and striking techniques.
> - Goalkeeper anticipation, diving and saves.
> - Goals, misses and shots against the woodwork.
> - Crowd anticipation and celebrations.
>
> As previously agreed, every recorded penalty should be shown, regardless of its outcome.
>
> I'd also like the developer-only review feature extended to penalties when we reach B3.
>
> Please continue using the locked Blender D2 model and our existing performance, contact, save compatibility and match-record safeguards.
>
> There is no need to produce video recordings.
>
> Please stop at the B2 closeout for my approval before beginning B3.
>
> As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm really pleased with how the free kicks look. It's exciting to finally see these new football actions taking shape in the game.


## The B2 closeout (built 5 December 2026; waiting for John's approval; B3 not started)

**In short.** On a phone, a long free kick is now shown with the camera zoomed out until the taker, the wall, the goalkeeper and the goal are in the picture together. The zoom happens only when the camera the highlight already has cannot hold them, eases out before the run-up and eases back after the kick. The free-kick review can show the same kick with either camera, for comparison. The shooting styles' difference is back above John's 18-point threshold (22.4 points), with the threshold untouched, no shot invented, every player's and side's recorded shots respected and the official statistics unchanged. All 43 suites pass.

### 1. The wider phone camera for long free kicks

John: "For closer free kicks, please retain the existing camera where it can already accommodate the important elements of the sequence. For longer free kicks, I'd like the camera to automatically zoom out sufficiently to show the taker, defensive wall, goalkeeper and goal together." And: "the transition should be smooth and natural, with the normal camera returning once the sequence is complete. I'd prefer this to cutting directly to the goal."

**How it behaves.**
* **When.** Only on a phone, and only for a free kick that needs it. For each free kick the camera works out, once, the largest scale at which the taker, both ends of the wall, the goalkeeper and both posts fit the picture from four seconds before the kick until the ball arrives. If the highlight's own scale already holds them, nothing changes.
* **How far.** As far as that free kick needs and no further, in quarter steps, but never below 8 pixels a metre: two thirds of the phone's normal scale (12), and half of its close one (16).
* **The movement.** The zoom starts five and a half seconds before the kick (or when the free kick is given, if that is later) and takes 1.6 seconds, eased in and out. It holds through the run-up, the strike and the flight of the ball, so you see the man run up and strike it and where it goes. A second after the ball arrives it eases back over 1.6 seconds. After a goal the picture cuts to the scorer as before, at the normal scale.
* **What is not changed.** Open play, the whole-pitch view and the desktop are exactly as before. The players are the Blender D2 pictures of the normal phone size, drawn smaller, and the ground is the one already painted, drawn smaller. No new player pictures, no new art and no new memory to speak of.
* **A phone on its side** (a stage under 320 pixels high) gets the same zoom, because it is a phone too. It helps less there (see the table). This is my reading of "on phones"; it can be limited to an upright phone with a one-line change if John prefers.

**Measured** (`tools/freekick-camera.js 40`: the 46 direct free kicks of 40 matches; the last four seconds before the kick, the taker, both ends of the wall, the goalkeeper and both posts all in view):

| Screen | Normal camera | Wider camera | Zoomed for | Back to normal afterwards |
|---|---|---|---|---|
| Phone 360 x 640 | 40% | 98% (under 22 m 100%, 22 to 25 m 100%, 26 m and over 90%) | 37 of 46 kicks | 100% |
| Phone 390 x 664 (your Galaxy's size in the probe) | 58% | 98% (under 22 m 100%, 22 to 25 m 100%, 26 m and over 92%) | 35 of 46 | 100% |
| Phone on its side, 844 x 390 | 17% | 75% | 46 of 46 | 100% |
| Desktop 1366 x 768 | 100% | unchanged (no zoom) | none | |

Both posts while the ball is in flight: 97% and 99% on the two upright phones with the wider camera, against 63% and 73% with the normal one.

Allowing the zoom to go to 7 pixels a metre would bring the upright phones to 98% and 100%, with the players a further eighth smaller. I kept 8, since your question is whether the players become too small.

**The comparison.** The free-kick review (development builds only) has a new choice, "Phone camera for long free kicks: Wider / Normal". At the end of each reviewed free kick on a phone there is also a button, "Again, normal camera" (or "Again, wider camera"), which plays the same kick again with the other camera. A closer free kick looks the same either way, because it is not zoomed.

**Speed** on the phone stand-in, the same kick both ways (a goal from 18 m that zooms to 8.75 pixels a metre):

| | Normal camera | Wider camera |
|---|---|---|
| Processor slowed six times: frames slower than 30 a second | 0.1% | 0.3% |
| Processor slowed four times: frames slower than 30 a second | 0% | 0.1% |
| Frames a second (slowed six times) | 59.4 | 58.9 |
| Memory in use | 57.5 MB | 61 MB |

The typical frame takes 16.7 ms either way.

### 2. The shooting styles' measure, kept at 18 points

John: "I'd prefer not to reduce the existing threshold... Please investigate your suggestion of favouring long-shot opportunities among players who have appropriate recorded shots remaining." And: "If restoring the threshold introduces undesirable compromises, please report the findings and bring me a recommendation rather than simply changing the test to pass."

**What the investigation found.** The difference had not shrunk because the shoot-on-sight sides were shooting less from range. It shrank mostly because the work-it-in sides were taking more of their shots from outside the area: 42.1% at the B2 checkpoint, against 35.8% before B2. Since B2, when the man on the ball has no recorded shot left, he lays it off to a team-mate who has one. That lay-off was always played square, so a work-it-in side's attack that had reached the edge of the area often ended with a shot from outside it.

**What was changed.** One thing, in how the lay-off is played, according to the side's own shooting style:
* **Work it in:** about a third of the lay-offs (35%) are now played into the area, to the team-mate with a recorded shot left, who shoots from there. This is what working it in means.
* **On sight and Balanced:** unchanged. Favouring long shots for the on-sight sides, as I had suggested, turned out not to be needed, and would have overshot (see below).

No shot is invented: the lay-off goes only to a man with a recorded shot of the right kind left, and the shots drawn are counted against each player's and each side's record as before (none over, in any sample). The engine, the official statistics and the tactical balance of results are untouched: this is in the viewer only. The lay-off happens only where it fits in the time before the next official moment.

**Measured** (`tools/highlight-style.js`: the share of each side's shots taken from outside the area, by its shooting style, with shots per side in brackets):

| | Work it in | Balanced | On sight | Difference |
|---|---|---|---|---|
| Before B2 (2 worlds) | 35.8% (7.58) | 47.5% (7.90) | 54.9% (8.08) | 19.1 points |
| B2 checkpoint (2 worlds) | 42.1% (6.16) | 51.2% (6.49) | 57.0% (6.51) | 15.0 points |
| **Closeout (2 worlds, as `test-style.js` measures)** | **36.9% (6.49)** | **51.8% (6.68)** | **58.3% (6.76)** | **21.4 points** |
| **Closeout (5 worlds)** | **36.4% (6.36)** | **52.3% (6.56)** | **58.8% (6.77)** | **22.4 points** |

**The alternatives tried, and why not:**
* **Favouring long shots for the on-sight sides as well** (their lay-offs played back to the edge of the area): the difference goes to 33.9 points, far past what the styles showed before B2, and an on-sight side would be seen playing the ball backwards to shoot. Rejected as unnatural.
* **Half of the work-it-in lay-offs into the area** (instead of 35%): 24.8 points. It works, but more than is needed, so I kept the smaller change.
* **Choosing the lay-off by how far the team-mate stands from his position:** it halved the number of lay-offs, so more shots were simply not drawn. Rejected.

**Recommendation.** Keep the 18-point threshold as it is. The change restores the distinction (21.4 points in the test, 22.4 over five worlds) without inventing shots, exceeding any shot budget, changing official statistics or the simulation, or making anyone shoot unnaturally. I found no compromise that I would call undesirable.

**A related cure.** The full regression found one parried shot (one in several hundred, `test-highlights.js`) with nothing after it: a parry late in a spell that the timeline had turned into a corner, when the corner could not be taken before the whistle, so the keeper simply had the ball where he had parried it. Now, when the corner could not be taken, the ball drops back into the box as after any other parry. This only applies with B2 on; with B2 off the pictures are the approved 1.8.0 ones, as before.

### 3. Fewer shots on show

As John accepted. The highlights are not padded. Every official goal and every card is shown, and the rules for recorded scorers and assists are unchanged. The same 80 matches now draw 1,151 of their 2,062 recorded shots (1,129 at the B2 checkpoint, 1,242 before B2; the few more now are the work-it-in sides' shots from inside the area).

### Measured again

* **The free kicks** (`tools/freekick-check.js --matches 80`): no errors. Each free kick is staged once as the record has it, no shot beyond the record, no foul inside the offender's own area.
* **Ball contact** (`tools/ball-audit.js --matches 80 --seed 1991`, Blender and painted players): the same few known exceptions as at the B2 checkpoint (two headers, one block by a man still running, one pass at 0.76 m); every catch and parry within its limit.
* **Feet** (`tools/foot-slip.js --style D --matches 8`): no picture missing from the library.
* **Phone stand-in** (`tools/phone-probe.js`: your Galaxy's size, the processor slowed six times, one minute from kick-off, the same match; the B2 checkpoint and the closeout run alternately, twice each): 58.1 and 59.0 frames a second at the B2 checkpoint, 57.5 and 58.9 now; frames slower than 30 a second 0.5% and 0.1% then, 0.3% and 0.2% now (the gate is 1%). Every player picture came from the Blender library.
* **The default build** (`tools/blender-library/verify-build.js`) plays offline from the file, saves and continues. It opens a game saved by the painted build and continues it unaltered, saving in the same format (4).

### Regression (the closeout)

All 43 suites were run from a clean copy of the branch installed with `npm ci`: **43 pass**, `test-style.js` with all 91 of its checks.

Changed for the closeout:
* **`test-freekicks.js`** has six new checks for the phone camera: it zooms for the free kicks that need it and not for the closer ones; with it, all four are in view through the last four seconds before the kick (97.2% of moments on the 390 x 664 phone, against a requirement of 95%); it eases a quarter step at a time and never below 8 pixels a metre; it is back at the normal scale afterwards; it never zooms in open play; and the renderer zooms only on a phone, never in the whole-pitch view, and not when the review turns it off.
* **`test-presentation-only.js`** notes what the closeout changes in the two camera modules (both already named for earlier stages). The engine is held as before.
* **`tools/freekick-camera.js`** measures the phones with both cameras.

The other checks are unchanged:
* **The frozen branches** have not moved: `main` at `cde3c8f`, `release-1.8.0-rc1` at `6baa8d0`, `milestone-2-training` at `37e642f`, `milestone-3-ratings` at `747543d`.
* **`42addc7`** is in the branch's history.
* **The save format** is 4.
* **Floyo:** no time was used.

### Files (the closeout)

* `src/matchday/renderers/iso-camera.js` (the scale a long free kick needs, and the zoom to it), `src/matchday/renderers/isometric.js` (the phone zoom drawn: the ground and the players drawn smaller), `src/matchday/scene.js` (each free kick's times, for the camera), `src/matchday/matchday-ui.js` and `ui.html` (the comparison), `src/matchday/timeline.js` (the work-it-in lay-offs; the parry that could not become a corner).
* `index.html` and `soccer-manager-91.html` built as `1.8.0-matchday3c`; `sw.js`.
* `test-freekicks.js`, `test-presentation-only.js`, `tools/freekick-camera.js`.
* References: `tools/reference/freekick-camera-b2-closeout.txt`, `tools/reference/highlight-style-b2-closeout.txt`.

## John's decisions of 5 December 2026, 17:13 (B2 formally approved complete; the wider camera kept in both orientations; B3 approved to begin)

His message, in his words:

> Thanks for completing the B2 closeout.
>
> I'm very happy with the free kicks and the additional improvements.
>
> **I formally approve B2 as complete.**
>
> ### 1. Wider mobile camera: Approved
>
> I'm happy with the adaptive wider camera and would like to retain it in both portrait and landscape mode.
>
> The measured improvements are significant in both orientations, and I like that it only activates when necessary rather than changing the normal match presentation.
>
> Please retain the smooth transitions and the existing minimum player scale.
>
> ### 2. Tactical shooting correction: Approved
>
> I'm very pleased that you've restored the tactical distinction without lowering the existing threshold, inventing shots or changing the official match statistics.
>
> The solution sounds much more natural than artificially encouraging additional long-range shots.
>
> Please retain the existing 18-percentage-point threshold and the correction as implemented.
>
> I'm also happy with the rare goalkeeper parry correction.
>
> ### 3. B3: Penalties: Approved to begin
>
> Please proceed with B3, following our previously agreed scope.
>
> I'm particularly looking forward to seeing:
>
> - Natural fouls inside the penalty area, including goalkeeper fouls and handball incidents.
> - The referee pointing to the penalty spot and any appropriate disciplinary action.
> - Realistic reactions from attacking and defending players.
> - Players gathering in the correct positions around the penalty area.
> - The penalty taker placing the ball and preparing for the kick.
> - Different run-ups and striking techniques.
> - Goalkeeper anticipation, diving and reactions.
> - Convincing goals, saves, misses and shots against the post or crossbar.
> - Crowd anticipation, disappointment and celebrations.
>
> I'd like the penalty sequences to build a natural sense of tension, particularly during important moments in a match, without becoming unnecessarily long or repetitive.
>
> Please ensure the goalkeeper's positioning and movements, the penalty taker's actions and the positioning of the other players are appropriate for the game's era.
>
> As previously agreed, **every recorded penalty should be shown, regardless of its outcome.**
>
> The match record must remain authoritative, including the penalty taker, minute, outcome, associated foul and any disciplinary action.
>
> Please ensure penalties are not also presented as separate open-play shots or goals, and that all existing player and team shot budgets remain respected.
>
> I'd also like you to verify explicitly that the issue I previously observed on my Galaxy, where a goalkeeper fouled an attacker inside the penalty area but an ordinary free kick followed, is now fully resolved.
>
> ### 4. Camera and presentation
>
> Please apply the same principles we've established with free kicks to the penalty sequences.
>
> I'd like to see the penalty taker, ball, goalkeeper and goal clearly during the important moments, with appropriate camera movement and player reactions.
>
> Please retain variety in the sequences so that penalties don't all look identical.
>
> ### 5. Developer-only penalty review
>
> The free-kick review feature has been particularly useful.
>
> Please extend this approach to penalties, allowing me to review representative outcomes directly without having to play through numerous matches.
>
> Ideally, I'd like to be able to select goals, different goalkeeper saves, wide or over, post or crossbar, and penalties awarded for different types of incidents.
>
> There is no need to produce video recordings.
>
> ### 6. B3 checkpoint
>
> Please retain all our existing safeguards around:
>
> - Official match records and engine integrity.
> - Blender D2 and the locked player model.
> - Ball-contact accuracy.
> - Tactical presentation.
> - Mobile performance and memory consumption.
> - Offline functionality and save compatibility.
>
> Please preserve commit `0f864b0` as our completed B2 checkpoint.
>
> Provide a playable offline preview for my Galaxy, together with the relevant measurements and regression results.
>
> **Please stop at the B3 checkpoint for my review before beginning B4, the penalty shoot-outs.**
>
> As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm really pleased with how the free kicks have turned out. They are exactly the sort of improvement I wanted from this milestone, and I'm looking forward to seeing what we can achieve with penalties.
>
> Please proceed with B3.

## B3: penalties in the match viewer (built 5 December 2026; approved by John at 18:43, subject to two animation additions)

**In short.** Every penalty in a match's record is now played in the viewer, whatever came of it, from the foul in the area to what followed the kick. The foul, the man fouled and the man who gave it away (the goalkeeper or a handball when the record says so), the place in the area, the card, the taker, where the kick went and which way the goalkeeper went are all the record's (B1). The viewer adds only how it looks: the run-up, how the ball is struck, the waiting, the reactions and the words. Penalties are always in the highlights. Nothing in the engine, the record or the art has changed: the players are the locked Blender D2 pictures, and no new picture was needed. A developer-only penalty review lets John watch any kind on its own. All 44 suites pass.

### What is seen, in order

1. **The foul in the area.** The side given the penalty has the ball and plays it in to the man who was fouled, at the place in the area the record gives, and the man the record names brings him down there. When the record says the goalkeeper gave it away, the goalkeeper comes off his line and brings him down. For handball, a ball played into the area strikes the arm of the man named. The man fouled goes down.
2. **The award.** The referee blows, runs in pointing to the spot, and comes to a stop beside it. Two or three defenders go to him with their arms out (the man who gave it away among them, unless he is being booked). One or two attackers raise their arms. A card the record ties to the penalty is shown 2.5 seconds after the foul, while the protests go on. Everyone else starts for the edge of the area.
3. **The gathering** (Law XIV, as in 1991). Everyone but the taker and the goalkeeper goes outside the area and at least ten yards from the spot, along the edge of the area each side of the D and round the arc. The side taking it leaves two defenders back near halfway; the other side leaves a forward up. The goalkeeper goes to the middle of his line. The referee takes his place on the edge of the area, on the side away from the run-up.
4. **The ball to the spot.** The taker collects the ball where the foul was (some 4 seconds after the foul, longer if he had far to come), takes it to the spot and goes down on one knee to place it.
5. **The wait.** He walks back to the end of his run-up and stands. The goalkeeper stays on his line, feet still, as the laws of 1991 required. The referee whistles.
6. **The run-up and the kick.** The run-up and the strike vary from penalty to penalty (see "Variety"). The goalkeeper stays on his line until the ball is struck, then goes the way the record says, or stands. As the ball is struck, the players on the edge of the area come in.
7. **What came of it.** A goal, then the celebration. A save, held, or pushed away diving (low, at the waist or high) and then cleared, since the record has no rebounds. The post or the bar. Wide or over, for a goal kick. After a miss or a save, the taker shows his dismay; the goalkeeper who saved it gets up and clenches his fists, and two team-mates raise their arms.
8. **The sound.** The referee's long blast for the foul and the crowd's roar at the decision, dying away to near silence while the ball is placed and the taker waits. The referee's whistle for the kick, and the noise rising through the run-up. The goal, save or woodwork sound takes over from there. A penalty that matters is waited for in a deeper hush.

### John's instructions of 17:13, one by one

* **Natural fouls inside the area, including goalkeeper fouls and handball.** As above. In 800 matches the record has 233 penalties: 190 for a foul, 38 for handball, 5 for the goalkeeper's foul. All are drawn as the record says.
* **The referee pointing to the spot and any disciplinary action.** As above. 28 of the 233 have a card for the foul, and every one is shown with the foul (2.5 seconds after it) and before the kick.
* **Reactions, players gathering in the correct positions.** As above. From the ball being placed to the kick, nobody but the taker and the goalkeeper is inside the area or within ten yards of the spot (measured every quarter of a second, no exceptions).
* **The taker placing the ball and preparing; different run-ups and techniques.** See "Variety".
* **Goalkeeper anticipation, diving and reactions.** He waits on his line, crouches as the run-up ends and dives the record's way. The dives use the approved parry and dive pictures, including the low and waist-height parries.
* **Convincing goals, saves, misses and the woodwork.** Each is the record's: a goal or save in the record's third of the goal (left, middle, right, as the taker sees it) and at the record's height, the post or the bar as the record says, wide left, over or wide right as the record says.
* **Crowd anticipation, disappointment and celebrations.** See "The sound", and the goal celebration as for any goal.
* **Tension at important moments, without being long or repetitive.** From the foul to the kick takes 20 to 22 seconds of match time (about 12 to 13 seconds to watch at the highlights' pace). In the last quarter of an hour of a match with a goal in it at most, or in extra time, the wait is about 5 seconds longer and the crowd quieter: 26 seconds on average, against 21.
* **Era-appropriate positions.** The goalkeeper on his line until the kick, feet still; players outside the area and ten yards from the spot; no stutter-step run-ups or goalkeeper movement along the line before the kick.
* **Every recorded penalty shown, whatever its outcome.** Every penalty is in the highlights, from before the foul to after the kick (all of them in the test's 120 matches).
* **The record authoritative.** The taker, minute, outcome, foul and card are the record's (`tools/penalty-check.js`: no errors in 800 matches).
* **Not also shown as open-play shots or goals; shot budgets respected.** A penalty goal is the official goal, shown once, from the spot. A penalty that was not scored is one of the taker's recorded shots, set aside for it. No player or side is shown with more shots than the record gives them.
* **The Galaxy issue (a goalkeeper booked for a foul inside his area, then an ordinary free kick).** Resolved. Every foul drawn inside a penalty area is followed by its penalty, and nothing else is played between the penalty being given and its kick. A booking that the record does not tie to a penalty is drawn outside the area (the B2 rule). In the test's 220 matches: 53 fouls inside an area, all followed by the penalty; 7 goalkeepers booked, none shown fouling inside his area without a penalty.

### Camera and presentation (John: "the same principles we've established with free kicks")

* While the referee gives it, the picture holds the place of the foul and the referee, with the goal when it fits. From then on it holds the taker, the ball, the goalkeeper and the goal, as for a free kick, and follows the kick as any shot.
* The wider phone camera applies to penalties too, only when needed. A penalty is close to goal, so it rarely needs it on an upright phone.

`tools/penalty-camera.js` (112 penalties in 104 matches; the last four seconds before the kick, the taker, the ball, the goalkeeper and both posts all in view):

| Screen | Normal camera | Wider camera | Zoomed for |
|---|---|---|---|
| Phone 360 x 640 | 100% | 100% | 10 of 112 (to 11 pixels a metre at most) |
| Phone 390 x 664 (your Galaxy's size) | 100% | 100% | none |
| Phone on its side, 844 x 390 | 85% | 100% | 62 of 112 (to 10.25) |
| Desktop 1366 x 768 | 100% | unchanged | |

Both posts are in view while the ball flies in every case.

### Variety

* **How it is struck:** placed with the side of the foot (about half), driven hard (most of the rest), and now and then a goal chipped softly down the middle as the goalkeeper dives (7 in 800 matches; Panenka's had been seen in 1976). How hard it is struck sets how long it takes to reach the goal (0.5 to 1.1 seconds).
* **The run-up:** from a short walk-in of 2 m to a long run of nearly 8 m, straight or from an angle, at a walk, a jog or a run. Mostly from the taker's left, as a right-footed man comes; sometimes from the right.
* **The wait:** how long he stands at the end of his run-up varies, and is longer at an important moment.
* **The goalkeeper:** left, right or standing, as the record says (in 800 matches: 94 left, 87 right, 52 stayed).

### The developer-only penalty review

On Home in a development build, under the free-kick review: "Review penalties". Choose what comes of it (any, a goal, saved low diving, saved high diving, saved and held, wide, over, off a post, off the crossbar) and what it was given for (any, a foul, handball, the goalkeeper, with a card). Friendlies are played in a copy of the game until one has such a penalty, and it is watched on its own, from before the foul to after the kick. Nothing counts and nothing is saved. The phone camera choice and the "Again" button work as for free kicks. The rarest kinds (off the post or the bar, the goalkeeper's foul) can take a few hundred friendlies to find.

### For John

1. **The goalkeeper's dive pictures.** For a penalty the keeper has half a second, so his dive covers about a metre sideways and his reach does the rest, using the dive and parry pictures you approved. A full-length penalty dive picture would be new art from the locked model, which I have not made without your approval.
2. **A phone on its side** zooms out for about half of all penalties (the stage is only about 200 pixels high). On an upright phone it is rare.
3. **The record's rates are unchanged from B1:** about one penalty in four matches, three in four scored, the goalkeeper's foul rare (5 in 233).

### Measured

* **The penalties** (`tools/penalty-check.js --matches 800`): 233 penalties, no errors. Outcomes 182 goals, 31 saved, 17 wide or over, 3 off the woodwork.
* **The free kicks** (`tools/freekick-check.js --matches 80`): no errors, as at B2; shots shown 1,148 of 2,062 recorded.
* **Ball contact** (`tools/ball-audit.js --matches 80 --seed 1991`, Blender and painted players): the same few known exceptions as at the B2 checkpoint (two headers, one block by a man still running, one pass at 0.76 m); every catch and parry within its limit, the penalties' included.
* **Feet** (`tools/foot-slip.js --style D --matches 8`): no picture missing from the library.
* **Tactical presentation** (`tools/highlight-style.js --worlds 5`): the shooting styles differ by 22.6 points (Work it in 36.6%, Balanced 52.7%, On sight 59.2%), above the 18-point threshold; passing and pressing as before; every goal the same as in the plain match. Penalties are left out of a side's shooting style, as free kicks are: they are the record's set pieces.
* **Phone stand-in** (`tools/phone-probe.js`: your Galaxy's size, the processor slowed six times, one minute from kick-off, the same match; the B2 checkpoint and B3 run alternately, twice each): 59.0 and 59.1 frames a second at the B2 checkpoint, 58.1 and 59.0 with B3; frames slower than 30 a second 0.2% and 0.2% then, 0.5% and 0.3% now (the gate is 1%). Every player picture came from the Blender library.
* **A penalty on the slowed stand-in, in the review** (slowed six times; a goal, and a save): 0.3% and 0.1% of frames slower than 30 a second, the typical frame 16.7 ms, 57.5 to 61 MB of memory in use (as for a free kick).
* **The page** is 8.61 MB, 37 KB more than at the B2 checkpoint (the code alone: no new pictures).
* **The default build** (`tools/blender-library/verify-build.js`) plays offline from the file, saves and continues. It opens a game saved by the painted build and continues it unaltered, saving in the same format (4).

### Regression

All 44 suites (43 before, and the new `test-penalties.js`) were run from a clean copy of the branch installed with `npm ci`: **44 pass**.

`test-penalties.js` (25 checks) holds what B3 draws: the record's penalties, the Galaxy issue, the laws, the highlights, the camera, the variety, the review, and the viewer with B3 switched off. Five existing suites were changed, each for a reason that is the stage itself:
* **`test-highlights.js`** counts a penalty goal as scored by the man the penalty was given to, leaves penalties out of the open-play techniques, treats the ball carried from the foul to the spot as a restart, and accepts the card for a penalty's foul where the foul was.
* **`test-phase25.js`** and **`test-matchday.js`** allow a penalty taker up to some eight metres from the placed ball for his run-up (a free kick's taker six).
* **`test-presentation-only.js`** notes what B3 changes in nine viewer modules already named for earlier stages. The engine is held as before.
* **`tools/freekick-check.js`** accepts a foul in the area when it is a penalty's; **`tools/highlight-style.js`** leaves penalties out of a side's shooting style.

* **The frozen branches** have not moved: `main` at `cde3c8f`, `release-1.8.0-rc1` at `6baa8d0`, `milestone-2-training` at `37e642f`, `milestone-3-ratings` at `747543d`.
* **`0f864b0`** (the B2 checkpoint) and **`42addc7`** (Stage R) are in the branch's history.
* **The save format** is 4.
* **Floyo:** no time was used.

### Files

* `src/matchday/timeline.js` (the record's penalties staged), `src/matchday/scene.js` (a penalty's windows, positions, timing and framing), `src/matchday/schema.js` (the PENALTY event), `src/matchday/behaviour.js` (the referee placed by a window), `src/matchday/renderers/iso-actors.js` (the referee pointing), `src/matchday/interactions.js` (the camera's interest), `src/matchday/playback.js` (every penalty in the highlights), `src/matchday/audio.js` (the sound), `src/matchday/matchday-ui.js` and `ui.html` (the sound's timing, the penalty review).
* `index.html` and `soccer-manager-91.html` built as `1.8.0-matchday3d`; `sw.js`.
* New: `test-penalties.js`, `tools/penalty-check.js`, `tools/penalty-camera.js`. Changed: `test-highlights.js`, `test-matchday.js`, `test-phase25.js`, `test-presentation-only.js`, `tools/freekick-check.js`, `tools/highlight-style.js`.
* References: `tools/reference/penalty-check-b3.txt`, `tools/reference/penalty-camera-b3.txt`.

## John's decisions of 5 December 2026, 18:43 (B3 approved subject to two animation additions; B4 approved to begin)

His message, in his words:

> Thanks for completing B3.
>
> I've reviewed the penalties and think they look good. I'm very pleased with the progression from the free kicks, particularly the variety, player reactions and sense of anticipation before the kick.
>
> I'm also pleased that my original observation regarding fouls inside the penalty area has been resolved.
>
> **I approve the B3 penalty sequences, subject to the two small animation additions below.**
>
> ### 1. Full-length goalkeeper dive: Approved
>
> I'd like you to create the full-length goalkeeper dive using our locked Blender D2 model.
>
> I think this would be particularly effective during penalties and penalty shoot-outs.
>
> Please retain the existing shorter dives and select the appropriate animation according to the position, height and trajectory of the ball.
>
> I don't want every goalkeeper save to look identical.
>
> Please ensure the full-length dive includes natural take-off, extension, hand contact, landing and recovery.
>
> I'd also like this animation to be reusable for free kicks and spectacular open-play saves where appropriate.
>
> ### 2. Carrying the ball: Approved
>
> I'd like to introduce an animation for players carrying the ball in their hands.
>
> Ideally, the penalty taker should be able to pick up the ball, carry it to the penalty spot and place it before preparing for the kick.
>
> Please make this a reusable animation that can subsequently support free kicks, corners and throw-ins where appropriate.
>
> I think these small details will contribute towards making the football look more authentic.
>
> Both additions should use the existing locked model without changing its proportions or appearance.
>
> Please keep these additions focused rather than reopening the wider animation library.
>
> ### 3. Existing penalty presentation
>
> I'm happy with the current penalty sequences, including:
>
> - Every recorded penalty being shown.
> - Different run-ups and striking techniques.
> - Player protests and reactions.
> - Crowd anticipation and celebrations.
> - Additional tension during important moments.
> - Camera positioning.
> - The current sequence duration.
>
> There is no need to make further changes to these areas.
>
> Please retain the developer-only penalty review feature and include the new goalkeeper dive among its reviewable examples.
>
> ### 4. B4: Penalty shoot-outs — Approved to begin
>
> Once the two animation additions are complete and the relevant regression tests pass, I'm happy for you to close B3 and proceed directly to B4.
>
> I'd particularly like penalty shoot-outs to feel like a special occasion rather than simply a succession of ordinary penalties.
>
> Please focus on:
>
> - Players gathering in the centre circle.
> - The goalkeeper and penalty taker preparing for each kick.
> - The correct kick order and eligible players.
> - A clear shoot-out scoreboard showing successful and unsuccessful kicks.
> - Players walking forward to take their penalties.
> - Varied run-ups, strikes and goalkeeper reactions.
> - Increasing tension as the shoot-out progresses.
> - Sudden death where required.
> - Appropriate player and crowd reactions after each kick.
> - Celebrations and disappointment when the result is decided.
>
> Please show every recorded shoot-out kick in order and end the sequence when the result is mathematically decided.
>
> I'd also like the scoreboard and match commentary to avoid revealing the winning team before the decisive penalty has been taken.
>
> The official shoot-out record and winning team must remain authoritative, and shoot-out kicks must not affect ordinary match goals, shots, assists, ratings or season-goal totals.
>
> Please retain the agreed rules appropriate to the game's 1991 setting.
>
> ### 5. Developer-only shoot-out review
>
> Please extend the development review feature to include representative shoot-outs.
>
> Ideally, I'd like to review examples of:
>
> - A shoot-out decided before all ten initial kicks.
> - A shoot-out decided on the tenth kick.
> - Sudden death.
> - A decisive goalkeeper save.
> - A decisive penalty miss.
> - A decisive penalty goal.
>
> Please ensure these reviews do not alter or save anything in my actual game.
>
> There is no need to produce video recordings.
>
> ### 6. Stage B closeout
>
> Please retain all our existing safeguards around official match records, tactical presentation, ball contact, Blender D2, mobile performance, memory consumption, offline functionality and save compatibility.
>
> Please provide a playable offline preview for my Galaxy, together with the full Stage B regression results and a final Stage B report.
>
> I'd like the report to confirm that the original set-piece requirements have been completed, identify any remaining limitations and document the new reusable animations.
>
> **Please stop at the B4 checkpoint for my review before formally closing Stage B.**
>
> The separate substitutions feasibility study remains scheduled after Stage B, before we proceed with Stage C1. No substitution implementation is authorised at this point.
>
> As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm really pleased with how the free kicks and penalties have turned out. These are exactly the sorts of improvements I wanted to see from this milestone.
>
> Please proceed with the two animation additions and B4.

## The B3 closeout: the full-length dive and carrying the ball (built 5 December 2026)

**In short.** Both animations John asked for at 18:43 are made from the locked Blender D2 model (lock `58a929fcc820`, its proportions and look unchanged), through the same workflow as every picture since Stage R, and are in the game. No other part of the animation library was reopened. The penalty review offers the full-length dive among its examples. With them done and the regression passing, B3 is closed as John directed, and B4 followed.

### 1. The full-length goalkeeper dive

Five pictures, each in the eight directions, from the locked model:

1. **The take-off:** the weight on the near leg, the body already leaning the way he is going.
2. **Rising:** both feet off the ground, the arms reaching.
3. **Full length:** stretched out level in the air, the hands together towards the ball. This is the picture at the moment of contact.
4. **The landing:** on his side, the arms still out.
5. **Gathering himself:** on the ground, drawing his knees in before he gets up (the existing getting-up pictures follow).

**When it is used, and when not** (John: "select the appropriate animation according to the position, height and trajectory of the ball. I don't want every goalkeeper save to look identical"). The game keeps every dive it had and chooses by the ball:

* **The full-length dive** when the ball goes at least 1.7 m to one side of the middle of the goal, between 0.5 m and 2.5 m up, from a shot struck within 25 m. A higher ball lifts him higher in the air (up to 1.25 m at full length); a ball at hand height keeps him low.
* **The waist-height parry, the low parry and the dive to the ground** for a ball nearer him or lower, as before.
* **The high parry** for a ball over him, as before.
* **The catch** for a ball he can hold, as before.

In 60 matches, 50 saves used the full-length dive and 58 the others. When a penalty beats him the way the record says he went, he goes full length too. It is used for penalties, free kicks and open-play saves alike: the rule is the ball's, not the set piece's.

**Ball contact.** In the contact audit's 80 matches 54 of the 134 parries are now full-length dives; the hands are at most 0.26 m from the ball at the moment of contact (the limit is 0.75 m), and every one shows the full-length picture at that moment.

### 2. Carrying the ball in his hands

Three pictures from the locked model, each in the eight directions: **bending to pick it up**, **standing with the ball held at the chest**, and **walking with it** (eight pictures, matching the walk). The ball is drawn in his hands, moving with them, and is put down where it is to be placed.

* **At a penalty** the taker picks the ball up where the foul was, carries it to the spot and places it.
* **In the shoot-out** each taker picks the ball up where it was left and carries it to the spot.
* **Reusable.** The pictures and the way the ball is drawn in the hands are general: the game is told who carries the ball, from when to when, and where it goes down. Free kicks, corners and throw-ins can use the same thing later; they are not changed now, as John asked ("keep these additions focused").

The painted style (the fallback) has no such pictures: there the man walks with the ball at his feet and goes down on one knee to pick it up, as before.

### 3. In the library

* 90 new rows in each sheet: 684 rows, 16,416 pictures in the three sizes, 3.47 MB (3.00 MB at B2). Checkpoint 5 in `frames-library.json`; the skeletons are written once in `src/matchday/iso-moves.js` (`B3`).
* `lock.py --check`: the model is the locked one. The library audit's new findings are understood and recorded (the gloves hidden behind the ball when carrying it seen from behind; the shorts hidden at full length seen end on).

## B4: the penalty shoot-out in the match viewer (built 5 December 2026; waiting for John's review)

**In short.** A match settled on penalties now goes on after the final whistle of extra time to the shoot-out itself: every kick in the record, in the record's order, from the players gathering in the centre circle to the winners round their hero. Each kick is a short sequence of its own: the walk forward, the ball picked up and carried to the spot, the wait, the whistle, the run-up, the kick, and the reactions on the pitch and in the crowd. A scoreboard of its own shows every kick as it is taken. The record decides everything that counts (who takes each kick, in what order, what came of it, the winner); the viewer adds only how it looks. Shoot-out kicks are not goals or shots of the match. A developer-only shoot-out review shows each kind John asked for. All 45 suites pass.

### What is seen, in order

1. **The gathering.** At the final whistle both teams walk to the centre circle and stand in two lines across it, each side together. The referee picks the end (as the laws of 1991 leave it to him). The goalkeeper who faces the first kick goes to his line; the other stands on the goal line where it meets the edge of the area, outside it, as Law XIV required.
2. **Each kick.** The taker walks forward from the circle alone, picks the ball up, carries it in his hands to the spot and places it. He walks back to the end of his run-up and waits. The goalkeeper stays on his line, feet still, until the ball is struck. The referee whistles. The run-up and the kick vary as at any penalty (placed, driven, now and then chipped; short or long run-ups, straight or from an angle), and the goalkeeper goes the record's way or stands.
3. **After each kick.** A goal: the taker celebrates and some of his team-mates in the circle raise their arms. A save: the goalkeeper gets up and clenches his fists, the taker shows his dismay. A miss or the woodwork: the taker's dismay, the other side's arms up. The crowd roars, groans or cheers with it. The taker jogs back to his place in the circle before the next ball is placed; the goalkeepers change over.
4. **Tension.** The wait before the whistle grows as the shoot-out goes on: 1.8 seconds at the first two kicks, about 5.3 seconds at the ninth and tenth, longer still (5.9 seconds) at a kick that could decide it. The crowd is quieter at those kicks, and the noise rises through the run-up. The commentary marks every kick of sudden death as such.
5. **The end.** As soon as the result is beyond doubt, the shoot-out stops: no kick is shown that the record does not have. The winners run to their hero (the man who scored the last kick, or the goalkeeper who made the last save) and celebrate round him; the losers show their dismay where they stand. Then the result.

### John's instructions of 18:43, one by one

* **Players gathering in the centre circle; the goalkeeper and taker preparing.** As above. Measured every quarter of a second from the ball being placed to the kick: everyone but the taker and the two goalkeepers is in the centre circle, the goalkeeper facing the kick is on his line, the other is outside the area (no exceptions in 88 kicks, 3,251 moments).
* **The correct kick order and eligible players.** Every kick is the record's (B1): its taker, its order, its outcome and where the goalkeeper went. The record allows only the players on the pitch at the end of extra time. The goalkeepers take turns, each facing the other side's kicks.
* **A clear scoreboard of successful and unsuccessful kicks.** Under the score: five marks for each side's first five kicks (green for a goal, red for a miss or a save, hollow for a kick still to come) and the shoot-out score between them. In sudden death the kicks after the fifth follow a bar (the last two, with "…" before them when there are more), in a slightly smaller size, so a 360-pixel-wide phone holds it all. Each mark appears only once the kick has been dealt with.
* **Players walking forward; varied run-ups, strikes and goalkeeper reactions.** As above and as at B3: in 652 kicks, 340 placed, 279 driven and 33 chipped.
* **Tension increasing; sudden death.** As above.
* **Player and crowd reactions after each kick; celebrations and disappointment at the end.** As above.
* **Every recorded kick shown in order, ending when the result is mathematically decided.** `tools/shootout-check.js`: 61 shoot-outs, 652 kicks, no errors. Each kick is shown once, in the record's order, by its taker, with its outcome; the last kick shown is the record's last; nothing comes after it but the celebrations and the result.
* **The scoreboard and commentary do not reveal the winner before the decisive penalty.** The scoreboard shows each kick only once it has been dealt with. The commentary names the taker and what came of each kick ("Saved by Dale Kerr!") with the shoot-out score; no line names a winner until the result.
* **The official record and winner stay authoritative.** The result is the record's, after the last kick.
* **Kicks do not affect goals, shots, assists, ratings or season goals.** Shoot-out kicks are events of their own kind in the viewer, not goals or shots, so nothing in the match's statistics, the ratings or a player's season can count them. The engine is untouched in this checkpoint (`test-presentation-only.js`). The match's score is the same after the shoot-out as before it.
* **The rules of 1991.** Five kicks each, then sudden death in pairs; the kicks alternate between the sides; the result decided as soon as one side cannot catch up; one end for all the kicks; the other players in the centre circle; the goalkeeper on his line, feet still, until the kick.

### Camera and presentation

* While the teams gather, the picture holds the centre circle. As each taker walks forward it follows him; from the ball being placed it holds the taker, the ball, the goalkeeper and the goal, as for any penalty (the wider phone camera when needed), and follows the kick.
* On a phone the size of John's Galaxy, the taker, the ball, the goalkeeper and both posts are all in view through the last four seconds before every kick (100%).
* **The pace.** The shoot-out is a programme of its own after the match: it is played whole at the plain highlights pace, whatever the match's own highlights needed, and it does not take time from the match's highlights. Ten kicks take about two and a half minutes to watch at 1x; 2x, 4x and Skip work as always.

### The developer-only shoot-out review

On Home in a development build, under the penalty review: "Review shoot-outs". Choose any, or one of John's six kinds: decided before ten kicks, decided on the tenth, sudden death, ended by a save, ended by a miss, ended by a goal. Knockout friendlies are played in a copy of the game until one goes to penalties of that kind, and the shoot-out is watched on its own. Nothing counts and nothing is saved. The penalty review now also offers "A full-length dive".

### For John

1. **A long sudden death is long to watch.** At the plain highlights pace each kick takes about 15 seconds to watch. Most shoot-outs are over in two to three minutes, but the longest in the 61 measured ran to 15 minutes of match time (about 9 minutes at 1x). 2x, 4x and Skip are there; if you would rather, the later sudden-death kicks could be played a little faster, or the walk from the circle shortened from the seventh pair on.
2. **The end chosen by the referee** is the same for both sides; the viewer chooses it from the match itself, so the same match always uses the same end.

### Measured

* **The shoot-outs** (`tools/shootout-check.js --matches 200 --ties 60`; the output is `tools/reference/shootout-check-b4.txt`): 61 shoot-outs, 652 kicks, no errors. 30 decided before ten kicks, 14 on the tenth, 17 in sudden death; the last kick a goal 41 times, a save 12, wide 6, the woodwork 2. Of all kicks 501 scored, 105 saved, 32 wide, 14 off the woodwork.
* **The penalties** (`tools/penalty-check.js --matches 800`): 233 penalties, no errors, as at B3.
* **The free kicks** (`tools/freekick-check.js --matches 80`): no errors, as at B3.
* **Cameras** (`tools/penalty-camera.js`, `tools/freekick-camera.js`): the same as at B3, figure for figure.
* **Ball contact** (`tools/ball-audit.js --matches 80 --seed 1991`, Blender and painted players): the same few known exceptions as at B2 and B3 (two headers, one block by a man still running, one pass at 0.76 m); every catch and parry within its limit, the full-length dives included.
* **Feet** (`tools/foot-slip.js --style D --matches 8`): as at B3; no picture missing from the library.
* **Tactical presentation** (`tools/highlight-style.js --worlds 5`): identical to B3: the shooting styles 22.6 points apart, passing and pressing as before, every goal the same as in the plain match.
* **Phone stand-in** (`tools/phone-probe.js`: John's Galaxy's size, the processor slowed six times, one minute from kick-off, the same match; the B3 checkpoint and B4 run alternately, twice each): 58.7 and 58.9 frames a second at B3, 58.7 and 58.8 with B4; frames slower than 30 a second 0.3% and 0.3% then, 0.3% and 0.2% now (the gate is 1%). Every player picture came from the Blender library. The new pictures add 2.2 MB to what the page holds for the player sheets (15.8 MB against 13.6 MB); the pictures kept ready are the same, 21.7 MB.
* **A shoot-out on the slowed stand-in, in the review** (slowed six times): one of 9 kicks decided early, watched whole (2.5 minutes), and one of 20 kicks in sudden death (5.5 minutes): no frame slower than 30 a second in either, the typical frame 16.7 ms, 40 and 69 MB of memory in use. A penalty with a full-length dive: no slow frame, 73 MB.
* **The page** is 9.28 MB, 0.66 MB more than at B3, almost all of it the new pictures.
* **The default build** (`tools/blender-library/verify-build.js`) plays offline from the file, saves and continues. It opens a game saved by the painted build and continues it unaltered, saving in the same format (4).

### Regression

All 45 suites (44 before, and the new `test-shootout.js`) were run from a clean copy of the branch installed with `npm ci`: **45 pass**.

`test-shootout.js` (28 checks) holds what B4 and the close of B3 draw: the record's kicks (27 shoot-outs, 272 kicks), the laws of 1991, the ball carried to the spot, the tension, the highlights and the camera, the scoreboard and commentary, the full-length dive and when it is chosen, the carrying pictures, the shoot-out review, and the viewer with B4 switched off. Five existing suites and two tools were changed, each for a reason that is the stage itself:
* **`test-highlights.js`** treats a shoot-out kick's place as the spot the ball will be carried to (not where the ball is as the taker sets off), and a shoot-out kick as ending at the goal, as a shot does.
* **`test-matchday.js`** and **`test-phase25.js`** allow a shoot-out taker the same distance from the placed ball for his run-up as a penalty taker; `test-phase25.js` also knows the two new actions (picking up and carrying the ball).
* **`test-playback.js`** measures a match's highlights without its shoot-out, which is a programme of its own at the plain highlights pace, and checks that pace.
* **`tools/penalty-check.js`** leaves shoot-out kicks out of a match's penalties; **`tools/ball-audit.js`** accepts the full-length dive, at full length, as a parry's contact picture.
* The full regression found one real fault, now cured: a penalty taker with far to go was late to the spot after picking the ball up (3 penalties in 100 matches). He now runs with it when the spot is far and time is short.

* **The frozen branches** have not moved: `main` at `cde3c8f`, `release-1.8.0-rc1` at `6baa8d0`, `milestone-2-training` at `37e642f`, `milestone-3-ratings` at `747543d`.
* **`7c4a6b2`** (B3), **`0f864b0`** (the B2 checkpoint) and **`42addc7`** (Stage R) are in the branch's history.
* **The save format** is 4.
* **Floyo:** no time was used.

### Files

* `src/matchday/timeline.js` (the shoot-out staged from the record; the penalty timing shared), `src/matchday/scene.js` (the shoot-out's windows, positions and timing; the ball carried in the hands), `src/matchday/schema.js` (the SHOOTOUT_KICK, SHOOTOUT_SHOT and SHOOTOUT_BALL events), `src/matchday/capture.js` (the record's shoot-out for the viewer), `src/matchday/interactions.js` (which dive), `src/matchday/iso-moves.js` (the new pictures' skeletons and when they are used), `src/matchday/renderers/iso-actors.js` (the painted style's fallback), `src/matchday/playback.js` (the shoot-out's own segment and its run-up lines), `src/matchday/audio.js` (the sound of each kick), `src/matchday/matchday-ui.js` and `ui.html` (the scoreboard, the commentary, the shoot-out review, the full-dive example).
* `assets/matchday/isometric/D/blender-{24,16,12}.{png,json}` (the new pictures); `tools/blender-library/frames-library.json`, `tools/blender-library/audit.py`, `tools/visual-rnd/stage-r/poses-r.js`, `tools/visual-rnd/stage-r/joints-r.json`, `tools/reference/blender-library-audit.json`, `tools/reference/blender-library-sheets.json`.
* `index.html` and `soccer-manager-91.html` built as `1.8.0-matchday3e`; `sw.js`.
* New: `test-shootout.js`, `tools/shootout-check.js`, `tools/reference/shootout-check-b4.txt`. Changed: `test-highlights.js`, `test-matchday.js`, `test-phase25.js`, `test-playback.js`, `tools/penalty-check.js`, `tools/ball-audit.js`.

## John's decisions of 5 December 2026, 21:00 (the animations and the shoot-outs approved; Stage B to close after the sudden-death pacing; Stage S, the substitutions feasibility study, next)

His message, in his words:

> Thanks for completing B4 and preparing the final Stage B report.
>
> I'm very pleased with what we've achieved throughout Stage B. The free kicks, penalties and shoot-outs represent a significant improvement to the matchday experience.
>
> ### 1. Additional animations: Approved
>
> I'm happy to approve the full-length goalkeeper dive and the ball-carrying animation.
>
> I'm particularly pleased that the full-length dive is already being used across penalties, free kicks and open-play saves, while retaining the existing shorter dives where appropriate.
>
> Please retain both animations as part of our reusable Blender D2 library.
>
> We can make further use of the ball-carrying animation for other football actions during the remaining stages where appropriate.
>
> ### 2. Penalty shoot-outs: Approved
>
> I'm happy with the approach you've taken to the shoot-outs, particularly:
>
> - Every recorded kick being shown in the correct order.
> - The players gathering in the centre circle.
> - Increasing tension as the shoot-out progresses.
> - The scoreboard updating after each kick.
> - The winner not being revealed prematurely.
> - Sudden death and the appropriate 1991 rules.
> - Player and crowd reactions.
> - The developer-only review feature.
>
> I'm pleased that the official shoot-out record remains authoritative and that none of the kicks affects ordinary match statistics.
>
> ### 3. Shoot-out duration
>
> I'm comfortable retaining the normal shoot-out duration of approximately two and a half minutes for ten kicks at 1x speed.
>
> However, I think an extended sudden-death shoot-out lasting nine minutes could become repetitive.
>
> My preference would be to gradually shorten the preparation during extended sudden death, particularly the walk from the centre circle and the time spent collecting and placing the ball.
>
> Please retain the natural speed of the actual run-up, strike, ball flight, goalkeeper dive and subsequent reactions.
>
> I don't want to lose the tension or excitement of sudden death simply to make the sequence shorter.
>
> Please retain the 2x, 4x and Skip controls and ensure that skipping always displays the correct final shoot-out score and winning team.
>
> ### 4. Stage B: Closeout
>
> Subject to the final shoot-out pacing adjustment and the relevant regression tests passing, I'm happy for you to formally close Stage B.
>
> Please preserve commit `8a3a37d` as our B4 checkpoint and record the final Stage B closeout commit separately.
>
> Please update the final report, roadmap, backlog, artwork manifest and relevant documentation.
>
> I'm comfortable with the previously agreed remaining limitations and don't want to expand Stage B further.
>
> ### 5. Stage S: Substitutions feasibility study
>
> Once Stage B is closed, please proceed with the previously agreed substitutions feasibility study.
>
> I'd like you to assess the following three options:
>
> **S1: Pre-planned substitutions**
>
> - Substitutions planned before kick-off.
> - Substitutions at specified match times or under agreed conditions.
> - Injury replacements.
>
> **S2: Half-time substitutions**
>
> - Allowing the manager to make changes at half-time.
> - Understanding how those changes would affect the second-half simulation.
>
> **S3: Fully interactive substitutions**
>
> - Allowing the manager to make substitutions during a match.
> - Changes taking effect at the next appropriate stoppage.
> - The remaining match being affected by those substitutions.
>
> For each option, please assess:
>
> - The changes required to our existing match-engine architecture.
> - Whether the current predetermined match-result approach can be retained.
> - How substitutions would genuinely influence match performance and results.
> - CPU-controlled substitutions and fairness between human and CPU managers.
> - Hot-seat multiplayer implications.
> - Watched versus unwatched matches.
> - Injuries, dismissals, fatigue, player ratings, appearances and minutes played.
> - Tactical changes and formation compatibility.
> - The substitution rules appropriate to our 1991 setting.
> - Saved-game compatibility.
> - Mobile performance.
> - Development complexity, testing requirements and risks.
> - The impact on our commercial release roadmap.
>
> I'm particularly interested in understanding whether we can introduce genuine interactive substitutions without having to undertake a substantial rewrite of the match engine.
>
> I don't want purely cosmetic substitutions that have no influence on the remaining match.
>
> Please provide your recommended approach, including whether substitutions should be introduced before commercial release or treated as a subsequent development milestone.
>
> **This is a feasibility study only. No substitution implementation or match-engine changes are authorised.**
>
> ### 6. Next checkpoint
>
> Please provide the final Stage B closeout build and the substitutions feasibility report for my review.
>
> Do not begin Stage C1 until we've reviewed the feasibility study and agreed our next steps.
>
> Please retain all our existing safeguards around engine integrity, official match records, Blender D2, performance, offline functionality, save compatibility and hot-seat play.
>
> There is no need to produce video recordings.
>
> As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm really pleased with the progress we've made. The game is becoming considerably more entertaining to watch, and I'm particularly looking forward to the dribbling, acceleration and richer football actions in the next stages.

## The Stage B closeout (built 5 December 2026; Stage B closed as John directed at 21:00)

**In short.** John approved the full-length dive, the ball-carrying animation and the shoot-outs at 21:00, and asked for one change before Stage B closes: a long sudden death should take less time to watch, without losing its tension. It is done. From the thirteenth kick (the second round of sudden death) the picture cuts, as television does, from the taker leaving the centre circle to him nearer the ball, a little more at each kick. The run-up, the strike, the flight, the dive and the reactions are never shortened. The regression passes (all 45 suites), so Stage B is closed as John directed. The B4 checkpoint is kept as commit `8a3a37d`; the closeout is commit `649f32b`.

### The pacing of a long sudden death

* **Kicks 1 to 12** (the ten kicks and the first round of sudden death) are exactly as John approved them at B4.
* **From the thirteenth kick** the picture cuts part of each taker's preparation, more at each kick:
  * kick 13: part of the walk from the centre circle (the first 9.6 seconds of it are shown);
  * kick 14: more of the walk (7.2 seconds shown);
  * kick 15: the walk (4.8 seconds shown) and half the carrying of the ball;
  * from kick 16: the start of the walk (2.4 seconds), then straight to the taker placing the ball;
  * from kick 17: also most of the walk back to his run-up (its last second and a half shown).
* **Never shortened:** the wait for the whistle before a kick that could decide the shoot-out, the run-up, the strike, the ball's flight, the goalkeeper's dive and the reactions of the players and the crowd. They are played at the plain pace, as before.
* **The wait before the first kick of each later round** (which cannot decide it) is shortened a little each round, from 6.5 seconds to no less than 3.6. The kick that can settle it keeps its full wait, so the tension still builds to it.
* **What it does:** a 20-kick shoot-out takes 4.7 minutes to watch at 1x instead of 5.5, and the longest measured (32 kicks) 6.5 minutes instead of nearly 9. Each later kick takes about 10 seconds to watch instead of 15. Shoot-outs of up to twelve kicks are unchanged (ten kicks: about 2.6 minutes).
* **The record, the events and their times are unchanged:** only what is shown between them is cut. Every kick is still shown, in order.
* **2x, 4x and Skip are kept.** Skip, pressed at any moment of a shoot-out, ends on the record's final shoot-out score and names the official winner: checked in the game itself (a 20-kick shoot-out skipped after its fourth kick showed "Penalties 8 - 7" and "Blackpool win 8-7 on penalties.") and for 12 shoot-outs in `test-shootout.js`.

### Measured

* **The shoot-outs** (`tools/shootout-check.js --matches 200 --ties 60`): 61 shoot-outs, 652 kicks, no errors.
* **The penalties** (`tools/penalty-check.js --matches 800`): no errors.
* **A 20-kick shoot-out on the slowed phone stand-in:** no frame slower than 30 a second, the typical frame 16.7 ms, 73 MB in use.
* **Phone stand-in** (one minute from kick-off; the B4 checkpoint and the closeout run alternately, twice each): 59.3 and 59.4 frames a second at B4, 59.3 and 59.3 now; 0.1% of frames slower than 30 a second in all four runs.
* **The default build** (`verify-build.js`): plays offline, saves and continues, and continues a game saved by the painted build unaltered, in format 4.

### Regression

All 45 suites pass, run from a clean copy of the branch installed with `npm ci`. `test-shootout.js` has three new checks (31 in all): the cuts come only from the thirteenth kick and grow kick by kick; no cut touches the wait before a kick that could decide it, the run-up, the kick, the dive or the reactions; Skip ends on the right score and winner. `test-playback.js` measures the shoot-out's pace without its cuts. The frozen branches have not moved; `8a3a37d` (B4), `7c4a6b2` (B3), `0f864b0` (B2) and `42addc7` (Stage R) are in the branch's history. The save format is 4. Floyo: no time was used.

### Files

* `src/matchday/playback.js` (the cuts in a long sudden death; a cut counts as a cut for the camera), `src/matchday/timeline.js` (the shorter wait before a sudden-death kick that cannot decide it, from the thirteenth kick).
* `index.html` and `soccer-manager-91.html` built as `1.8.0-matchday3f`; `sw.js`, `ui.html`.
* `test-shootout.js`, `test-playback.js`. The documents: this record, `MATCHDAY-STAGE-B-FINAL-REPORT.md`, `MATCHDAY-PROPOSAL.md` (where the roadmap stands), `MATCHDAY-BACKLOG.md`, `ARTWORK-MANIFEST.md`, `BLENDER-LIBRARY.md`, `README.md`, `PHASE-4-HANDOVER.md`.

## John's decisions of 6 December 2026, 09:49 (Stage B approved complete; S1 and S2 agreed for the roadmap; Stage C1 approved to begin)

His message, in his words:

> Thanks for completing the Stage B closeout and the substitutions feasibility study.
>
> The penalties look good on my phone, and I'm very happy with what we've achieved throughout Stage B.
>
> **I formally approve Stage B as complete.**
>
> Please preserve commit `649f32b` as our completed Stage B checkpoint.
>
> I'm also happy with the sudden-death pacing adjustments.
>
> ### 1. Substitutions: S1 and S2 approved for future development
>
> I agree with your recommendation to develop S1 and S2 together as one gameplay milestone before commercial release.
>
> I'd like us to include both pre-planned substitutions and the ability for managers to make substitutions at half-time.
>
> Please defer S3 indefinitely for now. We can reconsider fully interactive substitutions after commercial release, once we've had sufficient experience of S1 and S2.
>
> I don't want to introduce unnecessary complexity or compromise hot-seat multiplayer, saved-game integrity or the existing match presentation.
>
> ### 2. Development order
>
> I'd like to complete C1 and C2 before undertaking the substitutions milestone.
>
> My preference is:
>
> - C1: Dribbling, acceleration and movement improvements.
> - C2: Richer football actions and animations.
> - Stage S: Substitutions, combining S1 and S2.
> - Stage D: Matchday drama and remaining presentation improvements.
>
> I want us to concentrate on improving the football animations next, before returning to more fundamental gameplay and engine changes.
>
> ### 3. Player fatigue and injuries
>
> I agree that players should tire during a match and that injuries should occur at specific minutes.
>
> These are essential if substitutions are to have a genuine influence on the remaining match.
>
> At half-time, I'd like managers to see:
>
> - The current score and first-half statistics.
> - Each player's first-half rating.
> - Each player's current fitness.
> - Any injury or injury concern.
> - Yellow and red cards.
> - Available substitutes and their fitness.
> - The number of substitutions remaining.
>
> The manager should then be able to decide whether to make a substitution before starting the second half.
>
> For example, a player who is particularly fatigued, carrying an injury or performing poorly could be replaced.
>
> I don't want substitutions to be compulsory, and there should be a genuine management decision between retaining a more talented but tired player and introducing fresher legs from the bench.
>
> Please bring me the proposed fatigue model, injury frequencies and measured gameplay effects for approval when we reach Stage S.
>
> We should also distinguish intentional gameplay changes resulting from fatigue and substitutions from unintended engine regressions. Our historical rules switches should continue to reproduce the original behaviour.
>
> ### 4. Substitution rules
>
> I'd like to keep the rules consistent across all competitions.
>
> - Two named substitutes.
> - Both substitutes can be used.
> - Substitutions can be made for any reason.
> - A substituted player cannot return.
> - A dismissed player cannot be replaced.
> - The same two-substitute limit applies across normal time and extra time.
>
> Please apply these rules to European ties as well as domestic league and cup matches.
>
> For simplicity and consistency, I'm happy for our game to use the same substitution rules across all competitions, even if minor historical variations existed.
>
> ### 5. Existing saved games
>
> I'm happy for existing saved games to receive substitutions from the beginning of their next season.
>
> I agree that we shouldn't introduce a significant gameplay change halfway through an existing season.
>
> New games should have substitutions available from the outset once the milestone is completed.
>
> Please ensure that existing career history is preserved and that historical player appearances, ratings and statistics are not retrospectively altered.
>
> ### 6. Stage C1: Approved to begin
>
> I'd now like you to proceed with Stage C1, following our previously agreed scope.
>
> I'm particularly keen to improve:
>
> - Players genuinely dribbling with the ball.
> - Attacking players taking on and beating defenders.
> - Midfielders accelerating past opponents.
> - Changes of direction, feints and turns.
> - Defenders jockeying, closing down and attempting tackles.
> - Players pushing the ball ahead naturally when accelerating.
> - Transitions between standing, walking, jogging, running and sprinting.
> - Players slowing down, stopping and moving into football actions.
> - Natural foot movement and reduced sliding or gliding.
>
> Please also address the previously deferred movement issues from Stage R, including sprint frequency, acceleration, deceleration and transitions into actions.
>
> I want to see a noticeable improvement in how naturally players move around the pitch, rather than simply introducing a handful of additional scripted animations.
>
> I'd like dribbling to be visible throughout normal attacking play, not exclusively in rare highlights.
>
> Equally, not every dribble should be successful. Players should sometimes beat their opponent, sometimes be tackled and sometimes be forced to pass or change direction.
>
> Please ensure the visual presentation remains consistent with our existing tactical instructions and authoritative match records.
>
> Continue using our locked Blender D2 model and reusable animation workflow.
>
> ### 7. Stage C1 checkpoint
>
> Please extend the developer-only review feature where appropriate so I can easily review representative dribbling, acceleration and movement sequences.
>
> There is no need to produce video recordings.
>
> Please provide a playable offline preview for my Galaxy, together with the visual audit, performance measurements and regression results.
>
> Retain all our existing safeguards around official results, player statistics, tactical presentation, contact accuracy, mobile performance, memory consumption, saved games and hot-seat play.
>
> **Please stop at the C1 checkpoint for my review before beginning C2.**
>
> The substitutions direction is now agreed for the roadmap, but no substitution implementation is authorised until we've completed C2 and reviewed the detailed Stage S implementation plan.
>
> As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm really pleased with how the game is progressing. I'm particularly looking forward to C1 and C2, as I think these stages could make a significant difference to the overall quality and entertainment value of the football.
>
> Please proceed with C1.
