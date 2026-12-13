# Stage Q, checkpoint Q-b2: the corrections, the pace, the highlights and the six passages, in one build

13 December 2026. Build `1.8.0-matchday-qb2`, checkpoint commit `1fd2643` on branch `milestone-4-matchday`. For John's visual assessment. Q-b3 is not started. Nothing is merged, deployed or tagged. Every earlier checkpoint is kept as it was, and so is the archived artwork.

John's brief for this checkpoint (13 December 2026, 15:32) is recorded in his words in `MATCHDAY-STAGE-Q-B2-BRIEF.md`. The proposal it answers is `MATCHDAY-STAGE-Q-B2-PROPOSAL.md`.

Every figure here was measured on the final code. Where a figure is from a sample, the sample is named. "The four samples" are the baseline's own: 60 matches each from worlds 4242, 1717 and 2468 with substitution rules off, and world 4242 with them on. "The independent sample" is world 9090, 60 matches with rules off and 60 with them on, which nothing in this stage was tuned on.

## 0. In short

* **The five corrections are made, each with a permanent safeguard.**

| | Before Q-b2 | Now |
|---|---|---|
| Q1. A shot that missed, drawn in the net | 87 of 604 missed shots drawn inside the goal; 62 dropped to the ground in one frame | **0 of 632**, and none drops (section 2.1) |
| Q2. Corners | Every ball that went behind for a corner went to the corner flag itself; 13 to 19% from 20 m out or more | **None goes to the flag; none from 20 m.** The ball crosses the goal line where the save, block or clearance sends it, and the man who touched it last is named and seen (2.2) |
| Q18. Kicks drawn away from the ball | One kick 4.46 m from the ball in the audit | **No contact of any kind outside its distance tolerance in the audit** (65,574 kicks, the furthest 0.56 m of the 0.60 m allowed; tolerances unchanged). The independent samples still hold a few, of kinds that were there before (2.3) |
| Q19. The free kick after an offside | Passed to the taker's feet; he stood over it 4.0 s on average | **Placed and taken.** He walks or jogs to it, puts it down and plays it; 1.3 s standing by it on average (2.4) |
| V10. A goal disallowed for offside | The reason came after the fact | **Flag, then decision, then NO GOAL with the reason**, in that order, every time (2.5) |

* **The football is played at one pace, and a match is as long as its football.** The Development card offers the existing pace, 2.0, 1.7 and 1.5. At 1.7 a match takes **2 min 10 s to watch on average, 2 min 28 s with goal replays** (1 min 37 s and 1 min 54 s before). A match with one goal or none takes about 1 min 35 s; one with six or more about 4 min 10 s. The 1x, 2x and 4x controls are kept (section 3).
* **Highlights are chosen by what the chance was worth,** not by how it ended. Of attempts from inside 11 m, 92 to 100% are now shown (54 to 73% before); from 25 m or more, 17 to 23% (20 to 29%). No chance worth showing is left out in any of the 360 matches measured. Football with no attempt on goal is down to about 5 seconds a match (section 4).
* **Routine bookings:** 1.2 to 1.3 a match are shown short (the foul and the card, about 3 seconds); 0.8 to 1.1 a match in the middle third that lead to nothing are told, not shown; every dismissal is shown (4.2).
* **All six connected passages are in,** in every match: a free kick delivered 1.1 to 1.6 times a match, a throw-in worked 1.3 to 2.0, a loose ball from a block 0.3 to 0.6, a defender beaten 0.6, a break 1.0 to 1.6, a corner with a shape 0.7 to 1.1. They use the existing pictures. No attempt, goal, card, injury or substitution is added by them (sections 5 and 6).
* **The record is untouched.** Watched, skipped and unwatched matches give identical records. With the Q-b2 switch off the build is the Q-b1 closing build exactly: every event, every picture, the programme and every commentary line (section 6).
* **Full regression:** 71 suites on the final code, 69 pass. The two that do not are the setup-time stopwatch (the known exception kept for Q-c) and one paint-ahead check on its one sample match (sections 8 and 10.3).
* **Performance and memory:** monitored, not optimised. Scene construction is within 1% of the Q-b1 closeout (531 ms against 525 ms on tonight's machine, both about 37% over the Q-a closing build); frame pacing is as it was; no pictures were added; the game file is 0.11 MB larger (section 9).
* **Five things I want you to know** (section 10): a dull goalless match can now be over in under half a minute; eleven existing tests were changed, each for something you asked for, and each change is written into the test; one existing performance check fails on its one sample match, and I have not optimised; I changed the camera in two small places so that the existing camera limits still hold; and the independent samples show a few rare contact faults that were already there.

## 1. What to look at

Three playable offline files come with this report:

* `sm91-1.8.0-matchday-qb2.html`: the standard game, substitution rules off.
* `sm91-1.8.0-matchday-qb2-rules-on-preview.html`: the same with substitution rules on.
* `sm91-1.8.0-matchday-qb2-comparison.html`: the comparison build, which also carries the earlier stride pictures, as at the Q-b1 closeout.

On Home, the **Development build** card has a new row, **Q-b2 football**:

* Four pace buttons: **Existing**, **2.0**, **1.7**, **1.5**. The choice applies from the next match you watch. 1.7 is selected to begin with. "Existing" plays the new highlights by the old rule, as fast as it takes to fit, so you can feel the difference in pace alone.
* **Q-b2 on / off.** Off gives the Q-b1 closing build: its corners, its missed shots, its offside free kick, its programme, its pace. This is the comparison with Q-b1 you asked for. It applies to matches not yet played to the screen.

The 1x, 2x and 4x buttons in the match are as they were and multiply whichever pace is chosen.

Things worth looking for while you watch: a shot going over the bar and on to the terrace; a save or block sending the ball behind and the cut to the corner; an offside free kick being put down; a booking flashing past in the fast-forward with the referee holding the card; a goal on the break; a near-post flick-on from a corner.

## 2. The corrections

### 2.1 Q1: a missed shot no longer looks like a goal

The cause was the picture, as Q-a found: a shot that missed was flown to a point on the goal line and dropped there, so a shot over the bar came down inside the goal, and some wide ones rolled along the side netting.

A missed shot now keeps flying along the line it was struck on: over the bar and on to the foot of the terrace, or wide of the post and on past the net. It falls as a ball falls.

| The goal-line audit (`tools/q1-audit.js`, 60 matches drawn) | Before | Now |
|---|---|---|
| Shots that are not goals | 604 | 632 |
| Drawn inside the goal | 87 | **0** |
| Coming to rest in the goal | 5 | **0** |
| Dropping to the ground in one frame | 62 | **0** |
| Shots over the bar that crossed the line under the bar | 27 | **0** |
| Goals crossing between the posts and under the bar | 139 of 139 | 139 of 139 |
| Goals disallowed, drawn in the net (the legitimate exception) | 9 of 9 | 9 of 9 |

The record itself, checked over three whole seasons in the same run: no score that differs from its scorers, in 3,804 matches.

**The permanent safeguard** is `test-goal-line.js`, ten checks over 40 matches with rules off and on: every goal crosses between the posts and under the bar; every disallowed goal does too and is told apart by the record; no other shot is ever drawn inside the goal; a shot over crosses above the bar or wide; a shot wide stays wide until it is past the back of the net; the ball never falls faster than a ball can; and with Q-b2 off the old picture, fault and all, is still there, so the suite is shown to tell the two apart.

### 2.2 Q2: corners come from a believable last touch

Before, whatever put the ball behind sent it to the corner flag, sometimes from near halfway, and often nobody was named as touching it.

Now a corner follows a save, a block, a deflection or a clearance by a named man who is at the ball when he touches it. The ball crosses the goal line where that touch sends it and lies there. The picture then cuts to the corner being taken, with the taker putting the ball in the arc.

| Corners (the baseline's four samples before; all six now) | Before | Now |
|---|---|---|
| Ball goes out at the corner flag itself | 100% | **0%** |
| Last touch from 20 m from the goal line or more | 13 to 19% | **0%** |
| Last touch from 40 m or more | 1 to 10% | **0%** |
| Where the last touch is made, typically | 5 to 9 m from the goal line | 1.6 to 4.8 m |
| How far the ball then travels | about 31 m | about 8 m |

**The permanent safeguard** is `test-corners.js`, nine checks over the 62 corners of 60 matches, rules off and on: the last touch is a save, block, deflection or clearance by a man of the defending side who is within reach of the ball; the ball crosses the goal line and not the touchline; it lies still where it went until the cut; at the cut every man with a place in the corner is in it and nobody else is moved; the corner is taken from the side the ball went out on.

### 2.3 Q18: contacts

Two faults were behind the audit's exceptions. After a penalty appeal was turned down, play went on from where the ball had been before the challenge and not from where the challenge left it. And a man could be asked to play a ball that he had no time to reach. Both are corrected: play resumes where the ball is, and a man is only given a ball he can get to.

Several more of the same kind came up while the passages were being built, and each was corrected at its cause before it was accepted: a man asked to block or clear twice within a second or two; a man who had dived asked to follow up; a goalkeeper "gathering" a ball off the woodwork that had gone behind.

**The audit** (`node tools/ball-audit.js --matches 80 --seed 1991`, tolerances unchanged): 69,294 contacts, **none outside its distance tolerance in any class.** Kicks: 65,574, the furthest 0.56 m against 0.60 m allowed (4.46 m at the Q-b1 closeout, with a second kick at 0.76 m). The table is `tools/reference/qb2-contact.txt`.

**The audit's table rounds to a whole per cent, so I counted exactly** (`tools/qb2-contact-samples.js`, the audit's own measure and tolerances), in the audit's sample and in two worlds the stage was not tuned on:

| Sample | Contacts | Outside distance tolerance, Q-b1 closeout | Now | Leaving on another line, Q-b1 closeout | Now |
|---|---|---|---|---|---|
| The audit's own: world 1991, rules off, 80 matches | 69,300 | 2 | **0** | 41 | 30 |
| World 2468, rules off, 60 matches | 51,500 | 5 | **1** | 32 | 29 |
| World 1717, rules on, 50 matches | 44,000 | 4 | 4 | 30 | 23 |

**The independent samples are not perfect, and I want to be exact about that.** The contacts still outside their distance are about one in ten to fifty thousand, no more than before and fewer with the rules off. They are of two kinds, both there before Q-b2 and neither made by it:

* **The free kick after a sending-off, taken by a man who is not there** (the one with rules off: 48.7 m; the Q-b1 closing build has the same thing in another match, 37.1 m). The ball is played on a second and a half after the red card by a man who has not arrived. Because a dismissal is always shown, this can be seen when it happens. It is recorded as **Q23**; I have not corrected it, because it is outside the list you gave me and I would rather ask (section 11).
* **With substitution rules on, a pass or a throw by a man who is out of position around a stoppage** (1.8 to 11 m). The rules-on preview only. Recorded as Q26.

**"Leaving on another line"** is the audit's last column: the foot is at the ball, but the ball sets off more than 25 degrees from the line recorded for the pass, because the picture sends a ball to where its man actually is. About one kick in two thousand, in every build since the audit was written, and fewer now than at the Q-b1 closeout. It is not a contact fault and I have changed nothing for it. One case of it was mine and is corrected: at a delivered free kick, the defender a headed clearance was meant for was drawn marking in the area, so the header went to him there, up to 68 degrees from its recorded line (three headers of 227 in the audit's sample). He now waits out for the clearance where it will drop, and all 227 headers pass.

The full lists are in `tools/reference/qb2-contact-independent.txt`.

**The permanent safeguard** is `test-qb2-corrections.js`, part Q18: over 24 matches with rules off and on, no kick and no other contact outside tolerance; and after every penalty appeal turned down, every contact in the next six seconds within tolerance.

### 2.4 Q19: the free kick after an offside

The ball is now knocked back to where the free kick is to be taken and lies there, nobody's. The man who takes it makes his way to it at a walk or a jog, as the time allows, bends to put it down, stands up and plays it.

| The offside free kick (71 offsides in 14 matches) | Before | Now |
|---|---|---|
| Ball played to the taker's feet | every time | never |
| Seen to place the ball | 0 of 71 | **71 of 71** |
| Standing by the ball before he plays it, the placing apart | 4.0 s on average | **1.3 s** |
| Standing more than three seconds | 71 of 71 | 3 of 71 |
| The longest stand | over four seconds | 3.5 s |

The three who still wait more than three seconds are men who were already standing where the offence was: they have nowhere to walk from. The time from the whistle to the kick is the match's own, six to seven and a half seconds, and I did not change it.

I have not re-run the Q-b1 whole-match count of stationary possession for this checkpoint. The offside wait was most of what remained of it, so the original figure of 85.6 to 87.4% fewer should now be better; I will measure it at the closeout rather than claim it.

**The permanent safeguard** is `test-qb2-corrections.js`, part Q19.

### 2.5 V10: a goal disallowed for offside

The order is now: the linesman's flag goes up, with a line of commentary and a small flag note over the picture, before the ball is in the net; the referee's whistle; the NO GOAL message and a line that says why ("offside, the flag was up"); the players react only after the whistle. It is never told as a goal first.

Over 16 goals disallowed for offside in the safeguard's sample: 16 shown in full, 16 with the flag line before the ball is in, 16 with the reason in the NO GOAL line, none out of order.

Every disallowed goal is still always shown. The dedicated camera cut to the linesman is left for Q-b4, as you said.

**The permanent safeguard** is `test-qb2-corrections.js`, part V10.

### 2.6 Other faults found and corrected on the way

Each of these was found by an existing test once the new football changed which matches the test happened to look at. None is a change of scope; each is the smallest correction that removes the fault, and each applies only with Q-b2 on.

* **A man sliding along the ground while getting up.** A corner won off a diving header began to be set while the header's man was still down, and moved him. He now stays where he came down until he is up.
* **A chip over a goalkeeper who had not come out.** The rule for a chip allowed a man 12 m out but well to one side; the keeper came towards him and was only 3.9 m off his line. A chip is now only for a man in front of goal.
* **A booking after a save.** When the keeper had just held a shot and a booking was due seconds later, the other side "won" the ball in the keeper's own area and the foul was then drawn 15 m away a second and a half later. The ball is now kicked long and won in midfield, and the foul is there.
* **A sending-off away from the ball was not seen on a phone.** This is the one I think matters most, given your "Straight red cards and second yellow cards resulting in a dismissal must always be shown". When a man is sent off for something behind the referee's back, the ball is held 30 m away for the restart. A phone kept the ball in the picture and showed neither the referee nor the man sent off (7% of those frames at the Q-b1 closeout). The picture now pans to the two of them while the card is shown and back to the ball before play goes on.
* **Diving headers were becoming too common.** More crosses mean more headers. A free kick swung in, a deep corner and a flick-on are lofted balls that nobody dives at, so the diving header keeps to the low driven ball and to its frequency: one match in ten (one in eight to ten was agreed).

## 3. Pace, and how long a match takes

**What changed.** Before, every match was fitted to a set length by playing its football faster: 2.8 times life speed on average, up to 3.5. Now the football in every highlight is played at the one pace chosen, and nothing is speeded up to fit. A match with more in it takes longer.

**Time to watch a match, in seconds, at normal speed** (the standard sample, world 4242, rules off, 60 matches; the other samples are within a few seconds):

| | Football's pace | Mean, without replays | Mean, with goal replays | 0 or 1 goals | 2 or 3 | 4 or 5 | 6 or more |
|---|---|---|---|---|---|---|---|
| Q-b1 closing build | 2.82 (2.4 to 3.5) | 96.5 | 113.8 | 85 | 106 | 133 | 171 |
| Existing rule, new highlights | 2.48 | 87.6 | 105.2 | 77 | 97 | 126 | 162 |
| **2.0** | 2.00 | 113.0 | 130.6 | 83 | 117 | 165 | 224 |
| **1.7** | 1.70 | 130.1 | 147.7 | 94 | 133 | 186 | 252 |
| **1.5** | 1.50 | 145.3 | 162.9 | 104 | 147 | 205 | 277 |

(The four right-hand columns include replays.)

Across all six samples at 1.7: 148 to 162 s with replays on average. With substitution rules on a match takes about 8 to 11 s longer, which is the substitutions and injuries themselves.

**The range is now wide, as you asked.** Over 612 ninety-minute matches at 1.7, before replays: 3 take under 30 s, 17 take 30 to 60 s, 240 take one to two minutes, 284 two to three, 63 three to four, and 5 over four minutes. The longest is 4 min 40 s, an eight-goal match.

**The match time actually shown fell** from about 248 s to about 194 s a match, because routine incidents are out. So the viewer shows less football, more slowly: that is where the extra time to watch comes from.

**The shoot-out** is played at the pace chosen. **Goal replays** are unchanged, as you asked.

**The safeguard** is `test-programme.js`, part A: over 180 programmes the pace is exactly the one chosen in every highlight; a quiet match is shorter than a busy one; 1x, 2x and 4x give the full, half and quarter time; "Existing" reproduces the old rule.

## 4. What is shown

### 4.1 Mandatory information and football, kept apart

You asked me not to remove useful information simply to bring a percentage down. So the programme is counted in three parts (the standard sample, seconds to watch a match at 1.7):

| | Seconds a match | What it is |
|---|---|---|
| **Information the manager must have** | 16.4 | The kick-off and the two whistles 9.4; bookings shown 4.0; bookings told 1.4; red cards 1.4; the referee asking his linesman 0.2 |
| **Football with a goal or an attempt** | 94.3 (83% of the highlights' time) | |
| **Football with no attempt** | 4.7 | An offside that mattered 3.6 (0.5 a match); a penalty appeal turned down 1.1 |

At the Q-b1 closeout, highlights with no attempt and no major decision took 21.7 s a match, a quarter of the highlights' time. The comparable figure now is the 4.7 s in the last row, plus the information, which is all still there.

Across the samples: information 16 to 18 s with rules off (31 to 33 s with rules on, where substitutions and injuries are information too); football with no attempt 4.7 to 6.6 s.

### 4.2 Bookings and fouls

Of 2.4 yellow cards a match (the standard sample; the others within 0.2):

* **0.3 are seen inside a longer highlight** they belong to: a passage, a free kick, a penalty, a confrontation.
* **1.3 are shown short:** from 3.6 s before the card to 1.6 s after it, the foul and the card, about 3 seconds to watch. Before, each had a highlight of eleven match seconds.
* **0.8 are told and not shown:** in the middle third, with nothing coming of them. The fast-forward is cut in two there and its second part opens on the referee as the card comes out, for 1.7 s. The BOOKED badge, with the yellow card and the player's name, is up for about four seconds as it always was; the line of commentary is spoken; the match log and the player's information carry the booking as before. It is a notice, not a highlight: no foul, no football.
* **Every straight red card and every second yellow is shown**, with its foul, and so is the confrontation or consultation that goes with it.

A routine foul with no card and nothing following is not a highlight. It was not one before either; the fouls shown were all bookings.

**The safeguard** is `test-programme.js`, part B: in 60 matches every goal, penalty, direct free kick, dismissal, disallowed goal, substitution and injury is shown; every booking is either shown or told with its notice; none is lost.

### 4.3 Offsides

An offside is shown when it matters: a man through on goal (played in within 20 m, in front of goal), a dangerous attack stopped (caught from a cross within 12 m), or a trap that works (the line stepping up on a man within 24 m). **0.5 to 0.6 a match** are shown, of about five that a match has. The rest stay in the record and the commentary.

### 4.4 Choosing by quality

Each chance is given a worth from four things: how good the chance was (how close, and a header or a special finish), how it ended (woodwork, a clearance off the line, a save the keeper had to stretch for count most), the passage that led to it (a second attempt, a cross, a man beaten, a break, a flick-on), and the score and stage of the match. Variety and spread through the match then decide between chances of similar worth.

| Attempts that are not goals: share shown, by where struck (the six samples) | Before | Now |
|---|---|---|
| Inside 11 m | 54 to 73% | **92 to 100%** |
| 11 to 18 m | 39 to 50% | 46 to 55% |
| 18 to 25 m | 35 to 41% | 28 to 34% |
| 25 m or more | 20 to 34% | 17 to 23% |
| Average distance of the attempts shown | 18.4 to 20.2 m | 15.7 to 16.9 m |
| Against the woodwork | 79 to 89% | 91 to 96% |

**Are dangerous chances overlooked?** A chance worth 4.2 or more must not be missed: **all are shown, in all 360 matches** (1.6 to 2.6 a match). At first I had capped these at nine a match; the checkpoint's measures found one match with eleven that lost two, so the limit is now sixteen, and no match in the 360 leaves one out. The chances shown are worth 4.3 to 4.8 on average; those left out 1.4.

**How many are shown:** 3.3 to 4.0 chances a match beside the goals, of about 16 that a match has.

### 4.5 Quiet matches: the floor, and what it means in practice

Nothing worth less than the floor is shown to fill a programme, and there is no minimum number of highlights, as you instructed.

Over 612 matches: **3 show no chance at all** (0.5%), 17 show one, 56 show two, 338 show three or four, 198 show five or more. Of the 46 goalless matches, 1 shows no chance, 5 show one, 8 show two and 32 show three or more; they take 72 s to watch on average.

**The dullest goalless match takes 18 seconds:** the kick-off and the two whistles. It had several attempts drawn, none from close in; the best was a break ending in a comfortable catch from range. That is what "fewer highlights, not weak ones" gives, and it is what the proposal said a dull 0-0 would be. But eighteen seconds may surprise you when you meet one, so I am telling you now. If you would rather such a match showed its best moment or two, the simplest rule is a lower floor for a match's best chance in each half; I have not done that, because it is a minimum by another name.

## 5. The six connected passages

All six were built together, with no prototype round, and all use the pictures the game already has.

| | A match is given | A highlight shows | What came of those shown (60 matches) |
|---|---|---|---|
| 1. A free kick delivered into the area: headers, volleys, saves, clearances | 1.3 | 0.6 | 10 goals, 23 attempts |
| 2. A throw-in worked into a cross or a shot | 1.4 | 0.3 | 20 attempts |
| 3. A block dropping loose: a second attempt or a scramble | 0.4 | 0.1 | 3 attempts |
| 4. A defender beaten, then the chance | 0.6 | 0.2 | 8 goals, 6 attempts |
| 5. A break from a tackle or an interception | 1.6 | 0.7 | 18 goals, 24 attempts |
| 6. A corner with a shape: near-post flick-on, far post, second ball | 0.9 | 0.7 | 4 goals, 27 attempts |

(The standard sample. "Shows" means the whole passage is inside a highlight, from its first act to the end of its chance. The other five samples are within 0.6 a match on every line of the first column and 0.3 on the second.)

**They are in the goals too.** Of the record's goals, about one in ten is now scored on the break, and others come from a free kick swung in, a scorer beating his man, or a corner flicked on or sent deep. The goal is the record's goal: its scorer, its second, and the same kind of finish.

**Variety.** A match's highlights show 2.0 kinds of passage on average (1.7 to 2.2 across the samples); two or more kinds in about two matches out of three. In the safeguard's 90 matches a free kick delivered came out 20 different ways in 94, the commonest 23% of the time; a worked throw-in 53 ways in 149, the commonest 11%; a break 27 ways in 115, the commonest 29%. Corners: to the near post 24, beyond the far post 15, the second ball 10. The attempts are struck every way (kick 179, first time 80, header 60, volley 44) and end every way (wide 111, over 56, blocked 49, held 40, parried 30, the woodwork 30, off the line 4, goal 43).

**How each develops.** They are not scripts played back. Each is worked out from where the players are at that moment, who has a shot left in the record, who is free to be there, and how much time there is before the next recorded event; where there is no room, no time or no man, it does not happen. A break that is announced is a break that happens: all of it is worked out before any of it is drawn.

**The camera and the commentary follow the whole passage.** A highlight now opens where its move began, not a fixed time before the shot, and the lines name what happened in order ("wins it, and they break", "takes on his man and goes past him", "flicks it on").

**Established sequences are kept:** direct free kicks, penalties, long throws and the rest are as they were.

**The tactical plans still show in the passages.** A side that shoots on sight shoots from the edge of the area at the end of a break or a worked throw; a side that works it in takes it into the area. Without that, the new passages had flattened the difference between the two plans from 19.3 points to under 16 (the agreed limit is 18); with it, it is 20.6 in the safeguard's sample (33.5% of shots from outside the area for a side that works it in, 54.1% for one that shoots on sight).

**The safeguard** is `test-passages.js`, twelve checks over 90 matches with rules off and on.

## 6. The record

* **Nothing is manufactured.** Each of the 862 attempts drawn in the safeguard's 90 matches that is not a goal is one of its taker's recorded shots, on target or off as the record has it. Every goal is the record's, by its scorer, in its minute. The cards, substitutions and injuries are the record's and no others.
* **Nothing crosses a change in the match's state.** Of 516 passages, none runs across half-time, none has a substitution, an injury, a dismissal or a stoppage inside it, and none has a card but the booking its own free kick is given for.
* **Everyone in a passage is on the pitch** at the time, and the events are in the order they happen.
* **The first half is immutable once settled,** and watched, skipped and unwatched matches give identical official records: the existing suites for these pass unchanged (`test-subs-reload.js`, `test-presentation-only.js`, `test-match-records.js`, `test-record.js`).
* **A goal is the same goal whatever the tactics.** In 6,771 goals over 2,410 matches, every one has the same second, scorer, technique and moves with the tactical lean as without it. This needed work: a goal on the break or from a free kick has to be played the same way in both passes of a leaning match.
* **Q-b2 off is Q-b1.** `tools/qb2-fingerprint.js` compares 12 matches, rules off and on, with the Q-b1 closing build: every event, the scene every quarter second, the programme and every commentary line are the same.
* The engine, balance, saves, results and statistics are not touched by anything in this stage.

## 7. The measures you asked for, and where each is

| You asked for | Where |
|---|---|
| The actual viewing duration at each proposed pace | Section 3 |
| How much highlight time is spent on insignificant incidents | Section 4.1: 4.7 s a match of football with no attempt (21.7 s before) |
| The number and quality of chances shown | Section 4.4 |
| The variety of connected attacking passages | Section 5 |
| Whether dangerous chances are being overlooked | Section 4.4: none in 360 matches |
| The frequency of each new passage type | Section 5 |
| The results of the goal-line, corner and contact audits | Sections 2.1, 2.2, 2.3 |
| The impact on performance and memory | Section 9 |
| The baseline repeated, with an independent sample, rules on and off | Throughout; the full tables are `tools/reference/qb2-final-*.txt` (six samples) beside the Q-b1 baseline `qb2-baseline-*.txt` and `qb1c-compare-9090-*.txt` |
| Mandatory information kept apart from unnecessary football | Section 4.1 |

## 8. Safeguards and the full regression

The full regression was run on the final code in a clean copy of the repository, after the last correction: **71 suites (the 66 there were and the five new ones), 69 pass.** The two that do not:

* `test-phase25.js`, the setup-time stopwatch: the known exception kept for Q-c, as at every checkpoint since Q-b1 (section 9 has the readings).
* `test-ahead.js`: one of its checks fails on its one sample match (section 10.3). In the regression run two frames of 2,950 painted more than one ground tile and the worst painted four; the limit is three.

Everything else passes with its thresholds as they were: movement and natural movement, contact, camera, replays, saved games, match records, substitutions, set pieces, incidents and the rest. The suites that time themselves were run alone at the end, as before.

### 8.1 Existing tests that were changed

Eleven existing suites were changed. In every case the reason is written into the test itself, with your words where it is your instruction, and where the old behaviour still exists with Q-b2 off the old check is still run against it.

| Suite | What changed | Why |
|---|---|---|
| `test-highlights.js` | A card is in a highlight, or is a booking told with its notice. A clearance may go behind for a corner | Routine bookings (your section 3); Q2 |
| `test-freekicks.js` | The same for "every card is shown" | Routine bookings |
| `test-playback.js` | Length follows the football at the pace chosen; the old 50 to 128 s limits are still asked of the old rule | Your section 2 |
| `test-throw.js` | A throw-in worked into a chance is part of that chance; a long throw is shown when something comes of it | Passage 2; the floor |
| `test-deadball.js` | A missed shot flies on behind the goal instead of lying on the line; the dead ball ends at the cut to the corner | Q1; Q2 |
| `test-restarts.js` | The ball is in the corner arc from the cut, and lies still behind the line until then | Q2 |
| `test-matchday.js` | A dead ball may lie up to 4.1 m behind the goal line (the foot of the terrace) | Q1 |
| `test-names.js` | The corner taker with the ball in his hands at the cut is named, like a thrower; a scorer is named from the moment he is in the picture | Q2; a long-range goal the sample had not held |
| `test-camera.js` | While a card is shown away from the ball, the ball and its holder need not be in the picture | Dismissals must always be shown (2.6) |
| `test-drama.js` | Its like-for-like comparison is made with Q-b2 off on both sides | It compares two builds of the same match |
| `test-ahead.js` | Both runs start their clock at the same instant | A name tag's delay of exactly twelve frames fell either side of a rounding error |

One of the new suites was also made more exact after it was first written: `test-goal-line.js` now reads where the ball crosses the line between pictures a twentieth of a frame apart, because a hard shot from a narrow angle moves more than a metre in a frame.

No threshold was relaxed to pass a feature. Where a check could not be met honestly I have left it failing and said so (section 10.3).

### 8.2 New suites

`test-goal-line.js` (10 checks), `test-corners.js` (9), `test-qb2-corrections.js` (11), `test-programme.js` (20), `test-passages.js` (12).

## 9. Performance and memory

No optimisation was done, and no threshold or provisional target was changed. Q17 and the other performance observations stay for Q-c, as you asked.

Three builds were measured in turn after the full regression had finished, with nothing else running: the Q-a closing build (`1.8.0-qa3`), the Q-b1 closeout (`1.8.0-matchday-qb1c`) and this build. The machine was slower this evening than in the afternoon (the Q-b1 closeout read 443 to 463 ms then and 497 to 580 ms now), so compare across a row, not with the closeout report's numbers.

| Measure | Q-a closing build | Q-b1 closeout | Q-b2 |
|---|---|---|---|
| Scene build, `test-phase25.js` (three rounds in turn, then three in the opposite order) | 424, 357, 367, 409, 376, 375 ms | 505, 497, 506, 580, 535, 529 ms | 512, 535, 532, 503, 563, 539 ms |
| Stand-in, unslowed: whole-match setup, rules off | 399 ms | 742 ms | 666 ms |
| Stand-in, unslowed: first half / second half setup, rules on | 317 / 403 ms | 483 / 495 ms | 364 / 519 ms |
| Stand-in, unslowed: frames a second (first / second half) | 60 / 59.7 | 59.9 / 59.5 | 59.8 / 59.7 |
| Stand-in, unslowed: frames slower than 30 a second | 0.0% / 0.0% | 0.1% / 0.1% | 0.1% / 0.1% |
| Stand-in, six times slowed: whole-match setup, rules off | 1,736 ms | 2,416 ms | 2,359 ms |
| Stand-in, six times slowed: first half / second half setup, rules on | 1,125 / 2,288 ms | 1,585 / 3,170 ms | 1,467 / 2,953 ms |
| Stand-in, six times slowed: frames a second | 58.7 / 57.8 | 57.5 / 55.6 | 56.7 / 55.7 |
| Stand-in, six times slowed: the slowest 1% of frames | 33.3 / 33.3 ms | 33.3 / 33.4 ms | 33.4 / 33.4 ms |
| Stand-in, six times slowed: frames slower than 30 a second | 0.3% / 0.3% | 0.2% / 0.4% | 0.5% / 0.5% |
| Memory as Chrome reports it (unslowed / slowed) | 92.9 / 87.5 MB | 104 / 124.9 MB | 124.9 / 110.6 MB |
| Stand-in calibration (unslowed / slowed) | 63.9 / 409.9 ms | 76.2 / 402.4 ms | 107.1 / 383.6 ms |
| Player pictures at each size | 8,600 | 11,768 | 11,768 |
| Picture sheets, three sizes together | 6.05 MB | 8.14 MB | 8.14 MB |
| The game file | 13.11 MB | 16.07 MB | 16.18 MB |

What it says:

* **Scene construction is the Q-b1 closeout's.** On the six-round averages it is 385 ms for Q-a, 525 ms for the Q-b1 closeout and 531 ms for this build: 1% between the last two, inside the spread of a single build tonight (497 to 580 ms). The passages and corrections add a little work to building a match's timeline and none that shows here. The increase over Q-a that you called substantial stands as it was (36 to 38% tonight), recorded under Q17.
* **Frame pacing** is as at the closeout: unslowed, 60 frames a second to within a third of a frame; six times slowed, 56 to 57 frames a second. Six times slowed, 0.5% of frames were slower than 30 a second in both halves, against 0.2% and 0.4% for the closeout and 0.3% for Q-a (the limit is 1%). That is 16 or 17 frames in about 3,400 against 8 to 12, on one run each; I cannot tell a small rise from this machine's spread, so I record it under Q17 rather than claim either.
* **The stand-in's unslowed setup figures cannot be read against each other tonight:** its calibration read 63.9, 76.2 and 107.1 ms during the three runs, so the machine was at three different speeds. Six times slowed, where the calibration was steadier (384 to 410 ms), this build's setup is at or under the closeout's.
* **Memory** as Chrome reports it read 124.9 MB and 110.6 MB for this build and 104 MB and 124.9 MB for the closeout. The measure moves in steps of ten megabytes or more between runs of one build; the two builds carry the same pictures, and nothing here suggests a rise.
* **Artwork:** none added, as instructed. The same 11,768 pictures a size and the same sheets.
* **The game file** is 16.18 MB, 0.11 MB (110 KB) more than the closeout: all of it code.
* **Paint-ahead:** the one failing check is in section 10.3 (Q25).

The readings are `tools/reference/qb2-scene-build.txt` and `tools/reference/qb2-standin-*.txt`.

## 10. What I want you to know

### 10.1 A dull goalless match can be over in eighteen seconds

Section 4.5; recorded as Q27. It follows from your instruction and from the proposal, and it is rare (3 matches in 612 show no chance; 20 take under a minute). I raise it only so that it does not look like a fault when you meet one.

### 10.2 The time to watch is as proposed, and longer than now

The proposal said about 2 min 10 s at 1.7. That is what it is before replays; with goal replays it is 2 min 28 s, against 1 min 54 s at the Q-b1 closeout. At 2.0 it is 2 min 11 s with replays. The pace buttons are there for you to settle this by eye.

### 10.3 One existing performance check fails on its sample, and I have not optimised

`test-ahead.js` plays one half on a large desktop stage and asks that no frame during play paints more than three ground tiles. On its one sample match, the new football gives a frame of four tiles in the regression run and one of five in another run of the same code: a long cross makes the camera pan quickly while the cut to the scorer is being prepared. The same build with Q-b2 off shows the same thing on other matches (worst frames of 1, 3, 5, 4 and 1 over five matches, against 5, 1, 2, 4 and 4 with Q-b2 on), so it is how the tile painting has always behaved and the sample match had simply not shown it. Five tiles is about one dropped frame on a desktop. You said no dedicated optimisation, so I have left the limit and the test as they are and recorded it for Q-c as Q25.

`test-phase25.js`, the setup-time stopwatch, is the known exception kept for Q-c, as before.

### 10.4 I changed the camera in two small places

Both were needed for the existing camera limits to hold with the corrections, and both apply only with Q-b2 on:

* A ball lying behind the right-hand goal after a miss was left below the picture on a large screen, though a view a little to one side could have held it. The camera now takes that view. The ball is in view in 99.9% of frames on the large desktop stage (99.1% without the change; the limit is 99.5%).
* While the ball lies dead behind a goal line, the goalkeeper is kept in the picture with it where the two fit, so a phone does not show grass and a ball. Frames with no player in view on the small phone: 0.25 in a thousand (the limit is 1; it was 0.76 at the Q-b1 closeout, and 1.27 with the corrections before this change).

The sending-off away from the ball (2.6) is a third, in the scene rather than the camera.

### 10.5 Rare contact faults in the independent samples

Section 2.3. The audit you set as the target is clean. The independent samples are not, with Q-b2 or without it.

### 10.6 Smaller points

* **The booking notice lasts 1.7 s.** If it is too quick to read, it is one number.
* **A long throw is now shown only when something comes of it:** 0.08 a match in the highlights (0.12 before). Long throws themselves are as frequent as before (0.8 a match).
* **More headers.** Attempts at goal that are headers have gone from 0.7 to 1.2 a match, because more balls are delivered into the area. The number of attempts is the record's and has not changed.
* **Q20** (dismay while running; men drifting in the huddle) is not touched. Nothing in the passages needed it.
* **The referee can be left behind by a long ball.** In one booking of 41 in the camera sample he showed the card from 27 m away, having been at the other end when a long pass was played. I tried having him set off for where a long ball is going; it made no difference, because what limits him is turning round and his top speed. Recorded as Q24, not changed.

## 11. For your decision

1. **The pace:** Existing, 2.0, 1.7 or 1.5.
2. **The floor in a dull match** (4.5 and 10.1): leave it, or show a dull match's best moment.
3. **The booking notice:** long enough at 1.7 s?
4. **Q23, the free kick after a sending-off** (2.3): correct it in Q-b3, or leave it for Q-c?
5. Anything you see while watching.

I have stopped here, before Q-b3.
