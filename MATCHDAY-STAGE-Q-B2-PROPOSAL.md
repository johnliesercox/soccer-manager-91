# Stage Q, Q-b2: highlights that are football worth watching (proposal)

**For John's approval. Nothing in this document is implemented.** John, 13 December 2026: "Please prepare the Q-b2 proposal for my approval. No Q-b2 implementation is authorised yet." The only thing made for it is a tool that reads the game and changes nothing (`tools/qb2-baseline.js`), so that the proposal starts from measurements.

It follows the approach you approved in the Stage Q plan of 11 December (`MATCHDAY-STAGE-Q-PLAN.md`, section 5: "passages, not moments"), and adds what measuring the present highlights has shown, above all the pace.

His brief: improving highlight selection; removing uninteresting and unnecessary highlights; shortening routine bookings; prioritising meaningful attacking passages; connecting fouls, free kicks, throw-ins, crosses, shots, saves and rebounds into natural football sequences; correcting the apparent goals not awarded (Q1) and unrealistic corners (Q2); investigating the outstanding ball-contact defect (Q18); reviewing the presentation of offside restarts (Q19); reviewing overall match viewing duration, including goal replays. "The objective is not simply to improve the statistical selection of highlights. It is to make the football genuinely entertaining to watch." "I will judge the success of Q-b2 primarily by playing the game and watching matches myself, alongside the technical measurements and regression safeguards."

## 1. In short

1. **The biggest finding: the football in a highlight is played at almost three times life speed.** Across 240 matches the pace is 2.8 match seconds a real second on average (2.0 to 3.5); not one match is at the 1.7 the viewer was first built for. The cause is simple: each stage since has added highlights that are always shown, the match time shown has grown to about 250 seconds, and the viewer squeezes it into about 88. Everything Q-b1 did for natural movement is being watched at that pace. I propose we show less and show it slower (part A). This is the first decision, because it shapes the rest.
2. **A quarter to a third of the highlights' time has no attempt on goal and no major decision in it:** whistles, bookings that lead to nothing (85 to 93% of bookings), an offside, a tackle. I propose shortening or dropping these by rule (part B).
3. **Which chances are shown depends on how they ended, hardly at all on how good they were.** A shot from 25 metres is shown one time in four; a chance from inside 11 metres is left out three to five times in ten. I propose choosing by the quality of the chance, the passage it belongs to and the state of the match, with a floor: a quiet match shows fewer highlights, not weak ones (part B).
4. **Passages are thin:** 77 to 87% of the highlights with an attempt hold exactly one; not one attempt in 1,736 comes from a free kick played into the box, an ordinary throw-in or a man beaten just before it. I propose new passages built from the animations we already have (part C), prototyped first, as the strides were.
5. **Q1, Q2, Q18, Q19:** each has a located cause and a proposed correction with its own safeguard (parts D to G). Q18's cause was found while preparing this.
6. **No new artwork is needed for any of it**, the engine and the record are not touched, and with Q-b2 switched off the game would draw exactly the Q-b1 closing build, as each stage before.

Section 6 lists the decisions I need from you.

## 2. What a match's highlights are today

`node tools/qb2-baseline.js --seed <s> --matches 60 [--subs on]`, 60 matches of each of our four samples (seeds 4242, 1717 and 2468 with the rules off, 4242 with them on): 240 matches, 2.7 to 3.0 goals a match. Each figure is the range over the four samples. The outputs are in `tools/reference/qb2-baseline-*.txt`.

**The programme**

| | Today |
|---|---|
| Highlights in a match | 12.0 to 14.3 (from 8 to 19) |
| Match time they show | 244 to 260 seconds |
| Time to watch a league match at normal speed | 96 to 101 seconds, and 15 to 17 seconds of goal replays: 111 to 117 in all |
| Pace of the football inside a highlight (1.0 would be life speed) | 2.77 to 2.82 on average; slowest match 2.0, fastest 3.5; over 2.5 in 92 to 98% of matches; at the designed 1.7 in none |
| Pace of a goal replay | 0.8 (so a replay is the only time a goal is seen at about life speed) |

Why the pace is what it is (`src/matchday/playback.js`): a match is given 30 seconds and 7 more for each highlight, between 50 and 112, and the highlights get 85% of that. The football is then played as fast as it takes to fit, between 1.7 and 2.8 (3.5 in a glut of goals). When that rule was written a match showed far less; since then a goal's highlight has become 35 seconds of match time, and penalties, free kicks at goal, goals disallowed, consultations and confrontations are always shown. So the rule now runs at its ceiling in nearly every match.

**What the time goes on**

| Main reason for the highlight | A match | Seconds each to watch | Share of the highlights' time |
|---|---|---|---|
| A goal | 2.6 to 3.0 | 12.4 to 13.4 | 37 to 43% |
| A booking (yellow card) | 2.3 to 2.7 | 4.0 to 4.3 | 10 to 12% |
| A whistle (kick-off, half-time, full time) | 2.9 to 3.0 | 3.2 to 3.3 | 10 to 11% |
| A shot saved | 0.9 to 1.2 | 6.8 to 7.5 | 8 to 10% |
| A shot against the woodwork | 0.6 to 0.9 | 6.1 to 7.0 | 4 to 7% |
| A direct free kick at goal | 0.3 to 0.4 | 13.9 to 15.4 | 5 to 7% |
| A shot blocked | 0.6 to 0.8 | 6.0 to 7.0 | 4 to 6% |
| A shot wide or over | 0.2 to 0.4 | 6.1 to 7.6 | 2 to 3% |
| An offside, nothing else | 0.2 to 0.3 | 6.2 to 6.9 | 2% |
| A substitution (rules on) | 1.8 | 4.2 | 8% |
| A long throw with no shot, a penalty appeal turned down, a tackle with no shot | 0.2 to 0.3 together | 4 to 9 | 2% |
| **No attempt on goal and no major decision** (bookings, whistles, offsides, tackles, long throws, appeals, substitutions, injuries) | **5.6 to 8.1** | | **25 to 34%** |

**Bookings.** 2.4 to 2.9 a match are shown. 85 to 93% have a highlight of their own: the card's eleven seconds of match time and nothing else, 3.9 to 4.0 seconds to watch each, 8 to 10 seconds a match. 85 to 93% lead to nothing (no free kick at goal, no penalty, no attempt). 32 to 39% of the fouls are in the middle third.

**Passages** (the 5.8 to 6.2 highlights a match that hold an attempt on goal)

| | Today |
|---|---|
| Attempts in one highlight | one in 77 to 87%; two in 12 to 21%; three or more in 1 to 2% |
| How each attempt shown came about | open play, passes 58 to 68%; a rebound or second attempt 8 to 11%; a cross from open play 7 to 9%; a corner 4 to 8%; a direct free kick 6 to 7%; a penalty 4 to 6%; a long throw 1% |
| From a free kick played into the box, an ordinary throw-in, or a man taken on just before | none in 1,736 attempts |
| Before the first attempt | 17 seconds of match time (a goal's 23 to 24; the others 11 to 13) |
| After the last attempt | 9.6 seconds (a goal's 11) |
| Highlights with a restart in them | 23 to 34% |

**Which attempts are shown.** A match has 9.3 to 12.2 attempts that are not goals; 36 to 43% are shown.

| By how it ended | A match | Shown | | By where it was struck from | A match | Shown |
|---|---|---|---|---|---|---|
| Against the woodwork | 1.1 to 1.6 | 79 to 89% | | Inside 11 m | 0.4 to 0.9 | 54 to 73% |
| Saved | 2.6 to 3.2 | 50 to 66% | | 11 to 18 m | 2.8 to 3.5 | 39 to 50% |
| Blocked | 2.0 to 3.3 | 29 to 36% | | 18 to 25 m | 4.0 to 5.5 | 35 to 41% |
| Wide or over | 3.6 to 4.6 | 14 to 21% | | 25 m or more | 2.0 to 2.8 | 20 to 28% |

The present choice (`playback.js`, the "drama" score) is by outcome and technique: woodwork 10, cleared off the line 9, a parry 8, a header 7, a volley 6, a catch 5 and so on, less for a kind already seen and for one close to another highlight. Where the shot was struck from, how the chance was made, the score and the minute do not enter it. A match is given up to two of these on top of its goals (five when it has no goals) even when the best that is left is a tackle or a blocked shot from distance.

**Corners (Q2).** 0.8 to 1.4 a match. In 90 to 97% the last thing before the corner is a "deflection" that no player makes; the ball then travels 30 to 32 metres on average to go out; 13 to 19% start 20 metres or more from the goal line and 1 to 10% from 40 metres or more; and in every case the ball leaves the pitch at the corner flag itself.

**Q1, Q18, Q19** are in parts D, F and G with their figures.

## 3. The proposal

### Part A. The pace: show less, and show it slower

The match time shown comes down through part B (my estimate, from the table above: from about 250 seconds to about 165 to 185: a goal's build-up cut to its own passage, whistles and routine bookings shortened, tails ended when the passage ends, weak highlights left out). What we do with that saving is your choice:

| | Pace of the football | A league match takes, with replays |
|---|---|---|
| Today | 2.8 | about 1 min 55 |
| Option 1: the same length as today | about 2.0 | about 1 min 55 |
| Option 2: the pace the viewer was designed for | 1.7 | about 2 min 10 |
| Option 3 | 1.5 | about 2 min 25 |
| For reference: life speed | 1.0 | about 3 min 25 |

* The programme would be planned to the chosen pace: highlights are added in order of priority until the match is full, and **the football is never played faster to fit more in**. A match with eight goals drops its lesser highlights first; only beyond that would it run longer.
* The 1x, 2x and 4x buttons stay, for anyone who wants it quicker.
* **My recommendation:** build the first Q-b2 checkpoint with the pace selectable on the Development build card (as now, 2.0, 1.7, 1.5), so that you choose by watching; I expect 1.5 to 1.7 to be right, because that is where a jog looks like a jog. A slower pace costs nothing in performance: it is fewer match seconds a real second.

### Part B. What is shown

1. **Always shown, as now:** every goal, penalty, red card, goal disallowed, consultation and confrontation; a direct free kick that scores, is saved or hits the woodwork.
2. **Whistles.** The kick-off's ten seconds become about four (the tap and the first pass); half-time's twelve become about six; full time stays. About 13 seconds of match time saved.
3. **Bookings.**
   * One that matters is shown inside the passage it belongs to, as now: a penalty, a free kick at goal, a second yellow, a confrontation, and (new) a foul that stops a promising attack, which becomes the start of a free-kick passage (part C).
   * A **routine booking** is shortened to the foul and the card: about five seconds of match time in place of eleven, the referee's whistle, the card, the commentary line, then on.
   * For you to decide: whether a routine booking in the middle third that leads to nothing is shown at all, or only named in the commentary with the card against his name. You asked for shortening, so shortening is what I propose; the Development card could let you try the other.
4. **Chances: a new score.** Each chance would be scored on four things, and the programme filled from the top:
   * **the chance itself:** where it was struck from, whether he was through on goal, a free header from a cross or a corner, how many defenders were between ball and goal;
   * **how it ended:** the woodwork, a clearance off the line, a full-length save or a tip over, a block, a rebound;
   * **the passage:** how many connected actions led to it (a cross, a header, a save and a rebound is worth more than a lone shot from distance);
   * **the match:** the score and the minute. A chance to equalise late on counts for more than a fifth goal's worth of pressure at 4-0.
   * Variety and spread through the match count as they do now.
   * **A floor.** Nothing below it is shown to fill a programme: a tackle with no shot, a long throw headed clear, a blocked shot from 30 metres. A quiet 0-0 would show the kick-off, half-time, full time and the three or four real chances it had.
5. **Offsides (V06).** Shown only when they are worth it: the man was through on goal, the flag stops a goal (already always shown), or a trap catches a runner in a real attack. An offside in a build-up of no consequence is not picked.
6. **Where a highlight starts and ends.** It opens where its passage begins (the tackle that won the ball, the restart, the first pass of the move) and ends where the passage ends (the keeper holds it, the ball is dead, it is cleared to halfway), in place of a fixed 24 or 6 seconds before and 11 or 3.5 after. A goal keeps its celebration, and its replay.

### Part C. Connected passages (V07)

What the picture can do today: an approach (passes, a cross, a man taken on), a finish, an outcome (a save, a block, the woodwork, wide), sometimes a corner and what comes of it; a direct free kick at goal and a penalty from the record, each staged whole; a long throw into the box. A foul that brings a booking is an island: nothing follows it.

What I propose, all in the picture's own choreography between the record's moments (`src/matchday/timeline.js`), all from animations we already have:

1. **A free kick from wide or deep, played into the box:** the foul, the ball placed, the delivery, a header or volley, the save or the clearance, perhaps the second ball. (Today: none.)
2. **A throw-in in the attacking third worked into a cross or a shot.** (Today: only the long throw.)
3. **Rebounds and scrambles:** a parry and the follow-up (exists in part); a block and the loose ball struck again; the woodwork, the rebound and a clearance off the line.
4. **A man beaten and what he does with it:** the take-on from Stage C1 leading straight to a shot or a cut-back. (Today a take-on is followed by a pass, never by the attempt.)
5. **The break:** a tackle or interception deep, two or three passes at pace, a through ball, a man clear on goal.
6. **Corners with a shape:** to the near post and flicked on, to the far post, cleared to the edge of the area and struck back.

The rule that keeps this honest: **the record's shots are the only shots.** The record holds how many attempts each man had, on and off target, and every goal, card, offside and set piece with its minute. The picture already draws exactly those attempts; what changes is how each one comes about and that two of them may be joined into one passage (the saved shot and the rebound) instead of standing minutes apart. No attempt, goal, card or foul that matters to the record is added or taken away. A recorded goal can be given any of these build-ups.

**The commentary follows the passage**, as the plan said: a line that names how it began ("Won back in midfield...", "From the throw...") where the passage has a clear start.

Because this is the largest part and the one you will judge by eye, I propose a **prototype first**, as we did for the strides: passages 1 and 3 only, in a development build, for you to watch before the rest are made.

### Part D. Q1: a ball that looks like a goal and is not (release-essential)

Found at Q-a: the record is right; the picture is wrong. Of the shots recorded as over the bar, 106 of 116 were drawn passing through the goal: after a miss the ball is dropped to the ground in one frame and rolled on at least a metre along its line of flight, which for a shot over the bar is inside the goal (`src/matchday/interactions.js`). Measured again on the Q-b1 closing build (`node tools/q1-audit.js --matches 60`; `tools/reference/qb2-baseline-q1.txt`): the record agrees with itself in all 3,804 matches of three seasons, and in the picture 86 of the 92 shots recorded as over the bar are drawn entering the goal (27 of them crossing the line under the bar, 62 dropping to the ground in one frame, 5 coming to rest in the net), and 1 of the 128 recorded as wide. All 139 goals and all 9 goals disallowed cross the line as they should. So Q-b1 has not changed it, and it is about one shot in seven that is not a goal.

Proposed, as you directed on 11 December:
* **A goal-line rule in the picture:** no ball crosses the line between the posts and under the bar unless the record has a goal or a goal disallowed at that moment. A shot over the bar stays over it and comes down behind the goal on a believable path; a shot wide passes outside the post; a save, a block and the woodwork never reach the line, as now.
* **A disallowed goal is the one exception**, and is told apart by the record, not by the picture.
* **Its safeguard:** the Q-a audit (`tools/q1-audit.js`) becomes a suite: over the sample, no ball that is not a goal is drawn inside the goal, and no ball changes height abruptly after a miss.

### Part E. Q2: corners from a believable last contact

Proposed, as you directed: a corner arises from a save pushed behind (the keeper's contact), a shot or cross blocked behind (the blocker's), or a defender's header or sliced clearance behind (his), and **the ball crosses the goal line where that contact sends it**, between the post and the flag, not at the flag. It is then fetched and placed, and the taker carries it to the quadrant (the new carrying pictures). No corner follows a deflection that no player makes, and none starts further out than a clearance can be sliced.

Its safeguard, from the baseline's own figures: every corner's last contact is a named defender or the keeper with the ball at his foot, head or hands; none from 40 metres; none going out at the flag itself.

### Part F. Q18: the worst ball contact, cause found

The kick drawn 4.46 m from the ball (`s1-w2-36-33-league`, Peter Hodges) follows a penalty appeal that is turned down (Stage D-b). The challenge is drawn where the man went down, but play then carries on from where the ball would have been without the appeal: the next pass starts 6.9 m away, 0.8 seconds after the referee waves play on. The ball slides to that place at over 8 m/s and its man cannot keep up, so he kicks at nothing. It is the only kick in 65,728 over a metre out (one more is over the 0.6 m tolerance, at 0.76 m, to be traced the same way).

Proposed: after an appeal is turned down, play goes on from where the challenge left the ball, with the time a man needs to move it; and the contact audit is widened so that every pass that follows a Stage D incident is in it. Target: no kick outside its tolerance, with the tolerances unchanged.

### Part G. Q19 and V10: offside restarts, and a goal disallowed made clear

* **Q19.** Today the ball is passed back to the man who takes the free kick and he waits over it (3.8 to 4.8 times a match over the whole match; in the highlights only when a goal was disallowed, since an ordinary offside's highlight ends before the restart). Proposed, as you suggested: the ball is left or rolled to where the offence was, a defender places it as at any other free kick, and takes it. The measure's revised definition from the Q-b1 closeout stays as it is.
* **V10 (the message and commentary; the cut to the linesman is Q-b4).** When a goal is disallowed: the flag first, then "NO GOAL: OFFSIDE" on the screen and the commentary line, before the players react, so that it is never read as a goal that was not given.

### Part H. Goal replays, and the length of a match

* Today a replay is 5.8 seconds on average at 0.8, about 16 seconds a match. With the live football slowed (part A) the replay's job changes from "see it properly" to "see it again".
* **My recommendation:** keep replays as they are for the first checkpoint, and decide once you have watched matches at the new pace. Two options to try on the Development card: the replay only for goals whose passage scored highly (a routine tap-in at 4-0 gets none), and a shorter replay (the finish alone) when a match has five goals or more.
* Q20 (a man who misses showing his dismay as he runs back, and the last drift in the huddle) would be looked at with the passages, as a minor observation, not a requirement.

## 4. What does not change

* The engine, the official record, results, statistics and saved games. The engine decides every result; the picture only reflects it.
* The substitution rules: off in the standard game, on only in the separate preview.
* The artwork and its lock: no new pictures are needed. If a passage turns out to want one, I will ask before making it.
* Everything approved in Q-b1: the movement, the strides, shielding, the celebrations, and their safeguards; every contact tolerance; the camera, replay and first-half safeguards; the performance thresholds and targets.
* With Q-b2 switched off the scenes are the Q-b1 closing build's, checked by fingerprint, and the Development card keeps a before and after.
* Nothing is merged, deployed or tagged without your approval; everything stays on `milestone-4-matchday`.

## 5. How it would be measured, and the order of work

**Measures** (the baseline above, run again on the same 240 matches after each checkpoint): the pace and the time to watch; highlights by reason; the share with no attempt and no major decision; seconds on routine bookings; attempts in a highlight and where they come from (the three kinds that are none today); what precedes and follows the attempt; which chances are shown, by where they were struck from; corners; Q1's goal-line count; the contact audit. Every official event must still be shown and announced in order. The targets are yours to set once you have seen the first checkpoint; I would rather propose them from what looks right than promise figures now.

**Performance.** Part C gives the timeline more to do. Setup time is already over its target (Q17), so each checkpoint will carry the same measurements as the Q-b1 closeout, and nothing in the thresholds changes.

**Checkpoints, each for you to play:**

1. **Q-b2a: pace and selection** (parts A, B and H). The Development card offers the pace and the old programme against the new. This is the checkpoint where you settle the pace, the routine bookings and the floor.
2. **Q-b2b: the corrections** (parts D to G): Q1, Q2, Q18, Q19 and V10's message, each with its suite.
3. **Q-b2c: connected passages** (part C): the prototype of two passages, then the rest on your approval.
4. **Q-b2 closeout:** every measure and the full regression on the final code, the report, the previews.

## 6. Decisions I need from you

1. **Pace and length** (part A): option 1, 2 or 3, or leave it selectable in the first checkpoint and choose by watching (my recommendation).
2. **Routine bookings:** shortened to the foul and the card (as you asked), or also left out when they are in the middle third and lead to nothing.
3. **Quiet matches:** fewer highlights, not weak ones (the floor in part B). A dull 0-0 would be over in well under a minute.
4. **Offsides:** shown only when meaningful, as in part B.
5. **Passages:** prototype two first (the free kick into the box, and rebounds), then the rest.
6. **Replays:** keep them as they are for the first checkpoint.
7. **The order of the checkpoints** in section 5, or the corrections (Q1 is release-essential) before pace and selection.
