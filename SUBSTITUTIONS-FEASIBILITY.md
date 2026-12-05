# Stage S: substitutions, a feasibility study

5 December 2026. **A study only.** No substitution has been built and the match engine has not been changed. Written from the Stage B closeout (commit `649f32b`). The measurements below were made with throwaway scripts that read the engine and the match viewer, without changing them (section 9 says how to repeat them). It answers John's message of 5 December 2026, 21:00 (recorded in `MATCHDAY-STAGE-B.md`), and builds on the first findings in `MATCHDAY-PROPOSAL.md`, section 9.

## The answer in short

**Yes: substitutions that genuinely change the rest of a match can be added without rewriting the match engine.** The way a result is decided today (each side's expected goals from its eleven and its plan, then the goals drawn from them) can be applied to parts of a match as well as to the whole. When something changes at a given minute, only what comes after it is decided again. A match in which nothing changes comes out exactly as it does today, and no other match in the week is disturbed.

The real work is in three other places, and they decide which option is sensible:

1. **Today a substitution would barely matter.** Players do not tire during a match, injuries happen at no particular minute, and the bench is by definition weaker than the eleven. Measured with the present model, the best like-for-like change for the last half hour is worth +0.012 points a match on average. For substitutions to matter, players must tire during a match and injuries must happen at a moment that can be answered. This is needed by all three options.
2. **The week is settled in one step, before anyone watches.** This suits S1 (plans made beforehand). S2 and S3 need the week split so that a human manager's match can wait for his decisions, with a half-played match held in the saved game.
3. **The match viewer builds the whole match at once.** This suits S1, and S2 can be handled by building it a half at a time. S3 cannot be done without reworking how the viewer builds a match: when one late goal was removed from a record, the presentation changed from the opening minutes in 36 of 40 matches.

**My recommendation:** S1 and S2 together, as one gameplay milestone, before the commercial release; S3 later, as its own milestone, decided once S2 has been played. Section 7 gives the reasons and the order.

## 1. How a match is decided today

* **One draw per match, for every club at once.** `advanceWeek` plays every fixture of the week through `playMatch`. Each side's expected goals come from `matchModel`: the strength of its eleven (`teamStrength`, from each man's skill, fitness, morale and position), both sides' plans (the tactics of Milestone 1) and home advantage. A little luck is applied, the number of goals is drawn, then each scorer and his minute (any minute from 1 to 90, independently of the others), then cards, then injuries.
* **The game's luck is one shared sequence.** Every match of the week draws from it in turn, so a change to the number of draws in one match would change every match after it.
* **No time passes inside a match.** A player's fitness affects how well he plays from the first minute, and the match costs him 7 points of fitness afterwards. Injuries are decided after the match, with no minute, and the injured man plays the whole match.
* **No bench.** Each side is eleven men. A goalkeeper sent off is replaced in goal by a defender in the viewer, because there is no one to bring on.
* **The record, then the pictures.** The week is settled and saved first. Everything a manager then sees (the match viewer, the report) is built from that record, so watching and not watching give the same result.
* **The viewer builds the whole match in one go.** `timeline.js` turns the record into a match from kick-off to the final whistle, sharing out shots and build-up across all of it. On a desktop this takes about 11 ms; turning it into moving players (`createScene`) takes about 0.26 s, and the Galaxy several times longer (it already happens behind the wait before a match starts).

## 2. What would make a substitution matter (measured)

Measured with the engine's own match model (`matchModel`, `expectedPoints`) on the sides of a game after six weeks. A change made at a given minute affects the remaining share of the match.

| Change | Effect on the side's expected points a match |
|---|---|
| The best like-for-like change from the bench for the last half hour (the model as it is) | **+0.012** |
| The same from half-time | +0.018 |
| A starter lost at 30 minutes, the side playing on with ten (today a man injured simply plays on) | −0.178 |
| The same man replaced from the bench | −0.053 (the replacement recovers **+0.125**) |
| An all-out attacking plan for the last half hour | about 0.04 more goals scored and 0.04 more conceded: a gamble, worth about nothing on average |
| If players tired to 90% of themselves over the last half hour: two fresh forwards brought on at an hour | **+0.049** (an illustration, not a proposal for the figure) |

What this says:

* **A substitution made only to change a name changes almost nothing,** because the computer already picks the best eleven and the bench is weaker. That is the cosmetic substitution John does not want.
* **Answering an injury matters** (worth about an eighth of a point a match), and injuries are common: each player has a 2.5% chance in each match (twice that when tired, less with a good physio), and in the first 20 weeks of two new games 25% of sides had a man injured in a match.
* **Tiredness is what makes the ordinary substitution worth making,** together with the plan: holding a lead, chasing a game, protecting a booked man. How strong tiredness should be is a balance question for John's approval, measured like the set pieces of B1.
* **Lasting effects:** a man taken off early loses less fitness for next week; a squad player who comes on gets his minutes and his morale; a booked man taken off cannot be sent off.

## 3. The rules of 1990/91

* **The Football League and both domestic cups:** two named substitutes, both of whom may be used, for any reason, since 1987/88. From 1992/93 three could be named, one of them a goalkeeper, still with two used; three of any kind were used from 1995/96.
* **What follows for the game:** two substitutes on the team sheet; up to two changes a match, extra time included; a man taken off cannot come back; a change is made at a stoppage; a man sent off cannot be replaced. A goalkeeper on the bench is the manager's choice of one of the two places, as it was then.
* **European ties:** I have assumed the same two. I would check the European rules of 1990/91 before building.
* **The original game:** Multi-Player Soccer Manager showed results instantly, with no half-time reports, so it had no substitutions to copy. Half-time substitutions were a feature of other management games of the time, such as The Manager (1992).

## 4. What every option needs (the common foundations)

These are needed by S1, S2 and S3 alike, and are most of S1:

* **The bench.** Two named substitutes in team selection; the computer names its own (a forward and a midfielder or defender by default). Shown on the team sheet and in the match report.
* **A match decided in parts.** The result is first drawn exactly as today. When a change is made at a minute, only what follows it is decided again, from the match's own source of luck: goals that would have come later are kept or dropped, and extra ones added, in proportion to the new expected goals (the mathematics of the present draw, applied to the remaining minutes). A match with no change is identical to today's; a change in one match never disturbs another. The same is done for cards and for extra time and penalties.
* **Tiredness within a match** and **injuries at a minute,** with a replacement from the bench (or ten men if the bench is used up).
* **The records.** Minutes played, appearances from the start and from the bench, ratings for every man who played (weighted by his minutes), the player of the match, goals and cards credited only while on the pitch, fitness lost by minutes played, and the shoot-out takers only from the men on the pitch at the end (the rule of 1991).
* **The computer's substitutions.** One set of rules for every club the computer runs, and for a human manager who leaves it to his assistant: replace the injured; take off a tired man at about an hour; chase a game when losing late; protect a lead; take off a booked defender. They use only what has happened so far in the match, never what is to come.
* **The viewer.** A substitution shown at the next stoppage: the referee's signal, the man coming off and the man going on at the touchline, the commentary line, a mark on the scoreboard. This needs new Blender D2 pictures (a wave, a handshake, pointing to the bench) and the ball-carrying and walking pictures already made.
* **A rules switch,** like the earlier ones, and a plan for older saved games (section 6).

## 5. The three options

### S1: planned substitutions

Before kick-off the manager names his two substitutes and up to two orders: at a minute ("at 60, Smith for Jones"), on a condition ("if we are losing at 70, a forward for a midfielder"; "if Jones is booked, take him off at half-time"), and whether to replace anyone injured (on by default).

| Criterion | Assessment |
|---|---|
| **Changes to the engine** | `playMatch` decides the match in parts at the planned or triggered minutes; the bench, tiredness and injuries at a minute; records. The week's flow is unchanged. Contained. |
| **The predetermined result** | **Kept.** The week is settled in one step before anyone watches, as now. |
| **Genuine influence** | Yes, for the minutes after each change: the side's strength and plan change. Injury cover and fresher legs are worth something; a poor plan costs. |
| **Computer substitutions and fairness** | The computer's clubs use the same rules (section 4). A human who sets no plan gets the same rules from his assistant, so he is never worse off than a computer club. A human's plan can be better or worse than the default: that is management. |
| **Hot-seat** | **No change to the flow.** Each manager sets his plan in his own turn, in private, as he picks his team now. |
| **Watched and unwatched** | **Identical,** as now. |
| **Injuries, dismissals, fatigue, ratings, appearances, minutes** | As section 4. A sent-off man is never replaced; an injured man is replaced if a substitute is left. |
| **Tactics and formations** | The incoming man takes the outgoing man's place by default. A plan may also name a new position or a change of plan (the existing tactics), and any shape is valued by the existing rules. |
| **1991 rules** | Two named, two used, no return, at a stoppage. |
| **Saved games** | New fields only (the bench, the plans, minutes and appearances). The save format moves from 4 to 5 with an automatic upgrade. |
| **Phone performance** | No measurable cost: the extra arithmetic is a few milliseconds a week. The viewer's substitution scene is like a short set piece. |
| **Complexity, testing, risks** | Medium. About as large as Stage B, in four checkpoints (the records and the engine; the computer and balance; the screens; the viewer). Tests: whole games identical with substitutions switched off; identical when nothing is changed; balance measured as in B1; computer and human parity; old saves. The main risk is balance: every result changes once the computer's clubs replace injured men, so tactics, training and scouting balance must be measured again. |
| **The commercial release** | Adds one gameplay milestone. Nothing in the roadmap has to be redone. |

**Limitation:** the manager cannot react to what he sees. Orders on conditions cover the common cases.

### S2: half-time substitutions

S1, plus a decision at half-time: the score, the first-half statistics and (if watched) the first half's highlights, then changes of players, positions and plan for the second half.

| Criterion | Assessment |
|---|---|
| **Changes to the engine** | As S1, plus the week played in two steps: every first half, then each human manager's half-time decisions, then every second half. The computer's own matches are settled straight away. |
| **The predetermined result** | **Kept for each half.** The first half is settled before it is watched, and the second half once the decisions are made. A half-played week must be held in the saved game, so that closing the game at half-time loses nothing. |
| **Genuine influence** | Yes, for the whole second half: the largest effect of a single decision (+0.018 points for a like-for-like change in today's model, more with tiredness and a change of plan). |
| **Computer substitutions and fairness** | The computer's clubs apply the same half-time rules, from the same information (the score and the first half). A human's only advantage is his judgement. |
| **Hot-seat** | Each human manager gets his half-time decision in turn, in private (the pass screen already used for hot-seat). In a match between two human managers, both decide in private and both changes take effect at the restart. |
| **Watched and unwatched** | **Identical:** the half-time decision is made either way. A manager who chooses not to see it ("Instant result") gets his S1 orders or his assistant's rules. |
| **Injuries, dismissals, fatigue, ratings, appearances, minutes** | As S1. |
| **Tactics and formations** | Players, positions and plan may all change at half-time, within the existing formations and plans. |
| **1991 rules** | As S1; half-time is a stoppage. |
| **Saved games** | As S1, plus the half-played week (an extra part of the save, kept compatible with the export and import of saved games). |
| **Phone performance** | The viewer builds the second half after the decision: 0.26 s on a desktop, so by estimate about a second on the Galaxy, while the half-time screen is still showing. The viewer must build a match a half at a time: a contained change, since half-time is already a full restart. |
| **Complexity, testing, risks** | Medium on top of S1: two more checkpoints (the week in two steps with the half-time screens; the viewer by halves). Extra tests: a game closed and opened at half-time; hot-seat privacy at half-time; the two-human match. The main risk is the half-played week in the save, which needs the same care as the save format work of the past. |
| **The commercial release** | Recommended before it, with S1. |

### S3: fully interactive substitutions

While watching, the manager calls for a change at any moment; it is made at the next stoppage and the rest of the match is decided again from there.

| Criterion | Assessment |
|---|---|
| **Changes to the engine** | The result model is the same as S1 (decided again from the moment of the change), but the week must wait for each human manager's match to be watched to its end before the table, the cups, the money and the players are settled. A substantial change to the week, though not to the way goals are decided. |
| **The predetermined result** | **Not kept.** The result of a human manager's match is not known until he has finished watching it. |
| **Genuine influence** | Yes, the most: a decision at the moment it matters. |
| **Computer substitutions and fairness** | The computer's rules as S1, applied at stoppages. A human who watches gains reaction time over the computer; one who does not watch gets his assistant. |
| **Hot-seat** | Difficult. Each human manager must watch his own match through, one after another, before the week can end. A match between two human managers needs both at the screen at once, with no privacy; I would offer S2's half-time decision for that match instead. |
| **Watched and unwatched** | **No longer identical.** Watching becomes managing. This reverses the principle John set at B1 ("watched and unwatched matches produce identical official records") for human managers' matches. |
| **Injuries, dismissals, fatigue, ratings, appearances, minutes** | As S1, at any minute. |
| **Tactics and formations** | As S2, at any stoppage. |
| **1991 rules** | As S1. |
| **Saved games** | A match in progress at any minute must be held in the save, with what has already been shown. |
| **Phone performance** | By the same estimate, a pause of about a second at each change on the Galaxy, while the substitution board is shown. |
| **Complexity, testing, risks** | **Large.** The viewer must be able to continue a match from any moment with what has been shown kept exactly as it was. Today it cannot: removing one late goal changed the presentation from the opening minutes in 36 of 40 matches, because shots and build-up are shared out across the whole match. Reworking that touches every sequence approved in Stages A to B4, and all their tests. About the size of S1 and S2 together again. |
| **The commercial release** | Would delay it substantially. Better as a later milestone, if S2 leaves players wanting more. |

## 6. Saved games, switches and the existing safeguards

* **Engine integrity.** With substitutions switched off, every result is identical to today's, proved by whole games played on both, as at B1 (`test-setpieces.js`). With them on but no change made in a match, that match is identical too.
* **The official record** gains the substitutions (who, when, why) and minutes played; it stays the one source for the report and the viewer.
* **Older saved games.** Once the computer's clubs replace injured men, every result in a game changes. I suggest new games get substitutions, and an existing game is offered them at the start of its next season, so no season mixes two sets of rules. This is John's decision.
* **The `?rules=1.7` and `?rules=1.8` switches** keep their rules, with no substitutions.
* **Offline play, export and import** are unaffected in S1; S2 adds the half-played week to what is exported.
* **Blender D2:** the substitution pictures are made from the locked model like every other since Stage R.

## 7. Recommendation

1. **Build S1 and S2 together, as one gameplay milestone, before the commercial release.** Together they give the manager two real decisions each match (his plan before kick-off and his changes at half-time) that genuinely change the result, without giving up any of the safeguards: results settled before they are shown, watched and unwatched the same, hot-seat privacy, the save, the phone. Players of management games of the time expected at least half-time changes.
2. **Order:** Stage C1 and C2 next, as planned (presentation only, no change to results). Then the substitutions milestone, so that its viewer work (players leaving and joining the game at the touchline) uses the richer movement of Stage C, and so that its balance measurements are made once, on the final engine. Then Stage D. If John would rather have substitutions first, nothing prevents it; the only cost is that Stage C's measurements would be taken again afterwards.
3. **S3 later, as its own milestone,** decided after S2 has been played. It is possible without a new match engine, but it reverses the principle that watching does not change results, makes hot-seat play harder, and needs the viewer reworked to continue a match from any moment.

**The milestone in checkpoints** (each with its own approval, as in Stage B):

| Checkpoint | Holds |
|---|---|
| S-a | The bench, tiredness within a match, injuries at a minute, the match decided in parts, the records (minutes, appearances, ratings). Whole games identical with the switch off. |
| S-b | The computer's substitutions and the assistant; balance measured and benchmarked (results, goals, injuries, ratings, how often each kind of change happens), for John's approval of the figures. |
| S-c | The screens: the bench and the plan before the match; the half-time decision; the week in two steps; hot-seat. |
| S-d | The viewer: substitutions shown, the second half built after half-time; the report; the closeout and the saved-game upgrade. |

## 8. Decisions for John

1. **Which options, and when:** S1 and S2 before release, S3 later (my recommendation), or another choice.
2. **Where in the roadmap:** after Stage C2 (my recommendation) or before Stage C1.
3. **Tiredness within a match:** agreed in principle, with its strength to be measured and brought to him at S-b.
4. **Older saved games:** substitutions from the next season, on the manager's agreement (my suggestion), or new games only.
5. **European ties:** two substitutes, as at home, unless the rules of 1990/91 say otherwise when checked.

## 9. How the figures were measured

No code in the repository was changed for this study. From the B4 and closeout builds:

* **Section 2:** the sides of a new game (seed 11) after six weeks, each paired with a club from its own division; `Engine.matchModel` with the eleven as picked, and with the change described, blended over the share of the match after the change; the difference in `Engine.expectedPoints`.
* **The viewer's whole-match build:** 40 matches with a goal after 65 minutes; the last such goal removed from the record and the presentation built again; compared with the original for every moment up to 12 minutes before that goal. Identical in 4 of 40.
* **Timings:** `Matchday.withTimeline` and `Matchday.createScene` on a desktop, averaged over 60 and 30 matches.
* **The rules of 1990/91:** the histories of substitution in English football cited in the report to John.
