# Milestone 4, Stage C2d: goalkeeping, two celebrations and the C2 closeout

**Stage C2d and Stage C2 are complete: formally approved by John on 7 December 2026 at 16:00. Commit `b53c081` and build `1.8.0-matchday3l` are the completed C2 visual checkpoint.** He kept the keeper frequencies (0.67 new saves and claims a match; spectacular saves about one match in four) and asked for no more keeper actions or animations; approved the save-variety measure and its thresholds, to replace only the old general save-distribution assertion after a second independent sample (the second sample found one save that does not fit: see section 10, "The C2 closeout", which waits for his decision); accepted the contact work, the bicycle-kick finding and the celebrations; asked for setup time to be monitored into Stage S; and asked for the detailed Stage S plan before any development. In the same message pair he added Stage Q (quality assurance, optimisation and final polish) after Stage S and Stage D. His messages are at the end of this report.

Prepared 7 December 2026 for John's review. **This is the C2d checkpoint, the last of C2: C2 is not closed until John has reviewed it.** No substitution work is authorised. Nothing is merged into `main`, deployed or tagged. The work is on `milestone-4-matchday`, after the completed C2c checkpoint `359cba9`, which stays where it is. John's message approving C2c and C2d (7 December 2026, 10:08) is recorded in his words at the end of `MATCHDAY-STAGE-C2C.md`. Build `1.8.0-matchday3l`. The report on the whole of C2 is `MATCHDAY-STAGE-C2-REPORT.md`.

## 1. In short

* **The kick contacts are resolved.** On the three samples of 80 matches (seeds 1991 and 1992, and 1993 as the new, independent one), with the Blender D2 players and with the painted players, no contact of any kind is over its tolerance. The worst kick is now 0.44 to 0.54 m against the 0.60 m tolerance (it was 1.99, 5.43 and 6.08 m). The tolerances are unchanged.
* **Goalkeepers now punch, tip and smother,** chosen by the ball and what is around him: a cross into a crowded box, driven in or met well off his line is punched clear; a shot turned behind for a corner is pushed over the bar with his fingertips when it was coming in high, or round the post with the dives he already had; a man through on goal close in is smothered at his feet; a high shot straight at him is punched away with both fists; a second save straight after a parry has him scrambling up and across to it.
* **How often** (2,000 matches): the new saves and claims together 0.67 a match, in about half of all matches; most saves are still catches and parries (89%). Spectacular saves (fingertips over the bar, round the post at full stretch from close in, the scramble for a second save) in about one match in four (26% of matches). Never more than two spectacular moments in a match with the C2c finishes counted.
* **Celebrations:** a simple choice by the goal: a routine goal mostly high fives, arms aloft or a huddle; a goal that matters more often the run to the crowd or the knee slide; a late equaliser or winner mostly the knee slide in front of the supporters with the team-mates piling in; a spectacular finish something expressive; a consolation for a side still well behind a quick high five on the way back. The knee slide stays on the ground and slows all the way to its spot; the high fives meet palm to palm with both men still.
* **Bicycle-kick goals:** not a fault in the selection. Section 4.
* **Save variety:** a proposed measure, for John's approval, in section 5. It is not yet the test.
* **Regression:** 49 of the 50 suites pass. The one that does not is the accepted camera exception on the largest desktop screen: 99.3%, the same as at C2c.

## 2. The kick contacts (John: "must be addressed during C2d before we formally close C2")

**What they were.** Every case over tolerance on the three samples at the start of C2d (12 kicks in all), traced moment by moment, was one of two things, both of them a man asked to kick a ball he could not reach in time:

1. **A long ball to a man still far from where it was aimed,** and he has to play it on within a few seconds. The worst was a 40 m pass from the kick-off to a forward still in his own half: the ball arrived 17 m from him, he was slowed to a run as soon as it was "his", and he was 5.4 m short when he passed it. Two cases on the new sample followed a long throw, which brings everyone back into the box.
2. **A challenge by a man of the other side who cannot get there:** a clearance lands, is collected, and a man 10 to 14 m away is drawn winning it and clearing it back 1.8 seconds later (the worst, 6.1 m short, just after the half-time kick-off).

Three smaller ones were the same in miniature: a first-time shot from a square pass met a step late; a kick made 0.27 s after winning a tackle, too quick for its contact picture; a man running in to shoot carried past the spot.

**The 7 against 5 on the second sample** (John asked for it to be found). I ran the same sample on the C2a, C2b checkpoint and C2b closeout builds. Every one of the extra cases is one of the same two kinds. The throw-ins of C2b changed the order of the illustrative play, and so which moments of the 80 matches fall into those two situations. There was no new cause.

**What changed** (all under `STYLE.c2d`, in the drawing of the play, never in the record):

* A long pass (25 m or more) to a man who must play it on within about three seconds may land nearer him, by up to a third of its length (it was up to 7 m).
* A challenge by a man of the other side is made where the man with the ball carries it into him, when the challenger could not otherwise reach the spot. This is decided as the ball is collected, at no more than a run with the ball, and by at most 10 m.
* A man well short of a ball he has to reach keeps going flat out until he is near it (he used to be held to a run).
* A first-time striker's reach is worked out from the speed he has and the need to slow for the strike.
* A kick whose spot has been moved is re-stood. He used to keep the stance worked out for the way it was first meant to go, which could put him on the wrong side of the ball.
* A kick made straight after winning the ball is quicker all through, so that the foot still meets it in the contact picture.
* A man running in to shoot starts slowing for his spot in time.

**Measured** (`tools/ball-audit.js --matches 80`, tolerances unchanged):

| Sample | Players | Over tolerance before | After | Worst kick after (tolerance 0.60 m) |
|---|---|---|---|---|
| Seed 1991 | Blender D2 (primary) | 2 | 0 | 0.44 m |
| Seed 1992 | Blender D2 (primary) | 4 | 0 | 0.52 m |
| Seed 1993 (new) | Blender D2 (primary) | 6 | 0 | 0.54 m |
| Seed 1991 | Painted (comparison) | 2 | 0 | 0.44 m |
| Seed 1992 | Painted (comparison) | 4 | 0 | 0.52 m |
| Seed 1993 | Painted (comparison) | 6 | 0 | 0.54 m |

**No new problems.** Every other contact class on all six runs is within tolerance. The "wrong picture at the contact" flags went from 14 to 24 a sample to none.

The flags for a ball leaving at more than 25 degrees from the line the illustrative play first aimed it went from 45, 51 and 45 to 45, 44 and 42. They are a measure of the aim, not of the drawing: when the game re-aims a pass to reach its man, the audit still compares it with the first aim.

Movement, timing and foot-slip suites all pass (section 7). With `STYLE.c2d = false` the viewer is exactly C2c's.

## 3. Goalkeeping

**How each save or claim is made** (`timeline.js keepers`). This is presentation only: every save stays the same save, at the same second, by the same keeper, from the same shot. Whatever followed it (a corner, a rebound, the keeper with the ball) still follows it. Each choice draws on numbers of its own, so nothing else in the match moves.

| Circumstance | Drawn as |
|---|---|
| A parry turned behind for a corner, the ball coming in at 1.5 m or more | Fingertips over the bar (spectacular): a leap back, one arm at full stretch, the ball rising over the bar at once and dropping behind the goal |
| A parry turned behind, lower | Round the post, met at the post: the full-length dive from within 20 m (spectacular), the shorter dive from further out |
| A parry back out, at head height or above and straight at him | Punched away with both fists |
| A held shot struck with the foot by a man through on goal within 13 m | The smother: he comes out flat out, goes down sideways at the forward's feet, gets up with it |
| A cross he would have caught, into a crowded box (a corner or a long throw), driven in, or met well off his line | Punched clear to the team-mate he would have rolled it to (9 m or more away); otherwise caught, as before |
| A second save within four seconds of a parry, by the same keeper | He scrambles up off the ground and across to it (spectacular) |

Spectacular saves share the match's limit of two spectacular moments with the C2c finishes. The finishes come first, so they are exactly as they were. Penalties and free kicks are untouched.

**The pictures.** Five new Blender poses under the lock `58a929fcc820`: punch, tip, smother, scramble and highfive (checkpoint 10). Round the post uses the full-length and shorter dives already there, as John asked. The painted style reaches up as it catches for the punch and the fingertips, goes down as it dives for the smother and gets up for the scramble.

**How often** (2,000 matches, seed 2026, without the trigger):

| | A match | Matches with one |
|---|---|---|
| Round the post | 0.32 | |
| A cross punched clear | 0.17 | |
| A smother | 0.09 | |
| Fingertips over the bar | 0.07 | |
| A shot punched away | 0.03 | |
| The new saves and claims together | 0.67 | 971 of 2,000 |
| A double save, scrambling across | 0.06 | |
| Spectacular saves | 0.29 | 518 of 2,000 (one match in 3.9) |
| Spectacular moments with the finishes | 0.45 | most in a match: 2 |

Against the agreed starting points:

* **Spectacular saves:** about one match in four, as agreed.
* **Punches, tips and smothers:** 0.67 a match, against "one or two a match". The matches have only about three saves and one claimed cross between them. One or two of each kind a match would replace most ordinary catches, which John did not want. I have left the circumstances as they are; they can be widened if John wants more.
* **The C2c finishes:** the same counts as at C2c, to the match.

**Contacts** (with the trigger): the punch 0.12 to 0.19 m (tolerance 0.60, a catch's), the fingertips 0.12 to 0.14 m (0.75, a parry's), the smother 0.14 to 0.23 m (0.60). The painted style is within on all three.

## 4. Bicycle-kick goals (John: "briefly investigate")

Over 10,000 matches (2,000 on seed 2026, 8,000 on seed 3031), 138 bicycle kicks were drawn and 9 scored. 236 overhead kicks were drawn and 52 scored. The 2,000-match sample of C2c happened to have none of the 9 (about one chance in three, by the numbers below).

The selection treats them alike. It draws 20% of the eligible volleys, and a third of that for the volleys the record makes goals, whichever way the ball comes. The difference is in which volleys the record makes goals:

* **Ball across him (70 to 115 degrees):** 41% of the eligible volleys are goals (691 of 1,667).
* **Ball from the goal side (115 degrees or more):** 13% (116 of 889).

The way the game draws a scored volley, usually from a cross swung in from the wing, rarely brings the ball from the goal side. The expected number of bicycle-kick goals is then 116 × 0.2 × 0.35 = 8, against the 9 seen: about one match in 1,100. Nothing in the selection holds them back, so I have changed nothing.

## 5. Measuring save variety: proposed for approval (John, 10:08)

`test-shootout.js` asks for more saves of other kinds than full-length dives in 60 matches. That is a count with nothing to say whether a dive was right for the shot. With C2d it now passes again, 49 dives to 57 others, but for no better reason than before. I propose `tools/save-variety.js` in its place. It looks at every save of open play and every direct free kick saved over 400 matches. Penalties and shoot-outs have their own checks.

It classes each save by its circumstances:

* the ball's height where he meets it;
* how far it is from where he stood as it was struck: at him, a stretch, or a dive away;
* how far out it was struck from;
* what became of it: held, parried back out, or turned behind.

It compares the save drawn with the saves those circumstances allow (the table is in the tool), and reports:

1. **Fit:** the share of saves that are one their circumstances allow. Proposed: all of them.
2. **Variety:**
   * the number of kinds drawn (proposed: at least 7);
   * the share of the commonest kind (proposed: at most 45%);
   * the effective number of kinds, the exponential of the entropy of the mix, meaning the number of equally common kinds that would be as varied (proposed: at least 4.5).
3. **The mix within each circumstance,** reported only, so that variety is never bought with a save that does not fit.

**Measured** (400 matches, seed 1991, 1,391 saves):

* **Fit:** 100%.
* **Variety:** 9 kinds; the commonest (a high catch) 33.6%; effective number of kinds 5.9.
* **The mix:**

  | Kind | Share |
  |---|---|
  | High catch | 34% |
  | Full-length dive | 23% |
  | Parry at the waist | 13% |
  | Chest catch | 11% |
  | Short dive, high | 10% |
  | Short dive, low | 6% |
  | Fingertips over the bar | 2% |
  | Smother | 2% |
  | Fists | 0.6% |

* **Within circumstances:**
  * A ball held at him: high catch 460, chest 147, smother 26.
  * A ball parried at a stretch: full-length dive 182, parry at the waist 122, short dive high 95, short dive low 36.
  * A ball turned behind at a stretch, not high: full-length dive 81, parry at the waist 44, short dives 36.

**For John:** replace the shoot-out check with this measure and these thresholds, or keep both. Until he decides, the shoot-out check is unchanged.

## 6. Celebrations

**The choice** (`scene.js`, 200 matches, 523 goals):

| Style | Share | When |
|---|---|---|
| Knee slide to the crowd | 30% | mostly a late equaliser or winner (26 of 47), often a goal that matters or a spectacular finish |
| Run to the crowd | 26% | |
| High fives | 19% | mostly routine goals |
| Huddle | 17% | |
| Arms aloft | 5% | |
| Subdued (a consolation) | 2% | the scoring side two or more behind after the goal |

**The knee slide:**

* He runs to a spot some seven metres from the touchline near the supporters.
* He is on his knees for the last 5 m of the run, slowing all the way, never lifted off the ground.
* He stops on the spot, arms up, for a moment before the team-mates pile in. They set off one after another, one flat out and the next at a run, and come at him from different sides.
* The crowd on the scoring side is a little louder for it. The existing knee-slide pictures are used; what is new is when they are drawn (by where he is and how fast, not by the clock) and where he goes.

**The high fives:**

* The scorer comes a few steps and the nearest team-mate runs to him. They meet side by side as the camera sees them, a stride apart, facing each other.
* The moment of the high five is found from the runs: the first moment both are there and still. Then the palms meet in the high five's contact picture.
* A second team-mate comes to his other side a moment later. On 40 matches every high five met palm to palm (the hands no more than 0.35 m apart) with both men still.
* If two men never come to rest together, they celebrate without one rather than slap the air.

**Subdued:** one quick high five on the way back, the crowd quieter.

## 7. Performance, memory and regression

**Performance.** This machine is slower today than at the C2c checkpoint, so each measure was taken on both builds in turn here.

| | C2c, today, same machine | C2d | Limit |
|---|---|---|---|
| Building a match's scene (`test-phase25.js`, alternating runs) | 389, 401, 410 ms | 382, 391, 396 ms | under 400 ms |
| The same, warmed up, 20 matches (`tools/scene-profile.js`) | 394 ms | 381 ms | |
| Frames slower than 30 a second, phone stand-in slowed six times | 0.8% and 0.4% | 0.7% and 0.3% | under 1% |
| Drawing a frame, 95th percentile | 13.3 and 12.3 ms | 12.8 and 12.3 ms | |
| A penalty, slowed six times | 0.8% slow, worst 50 ms | 1.0% slow, worst 50 ms | |
| A 20-kick shoot-out, slowed six times | | 0.1% slow, worst 83 ms | |
| Player pictures kept ready | 24.5 MB | 24.5 MB | |
| The sheets' copies held in memory | 25.1 MB | 28.0 MB | |
| The page | 11.73 MB | 12.49 MB | |

The scene build is within the limit here but close to it on this slower machine. C2c measured 360 to 366 ms on the faster one.

Review actions, slowed six times, plays the new keeper actions and the high fives with 2 to 4% of frames between 50 and 150 ms as the new pictures are first drawn (a development screen only).

The default build plays offline, saves and continues, and continues a painted build's game unaltered in format 4 (`verify-build.js`).

**One change to the drawing of the ground.** `test-ahead.js` found a single frame on the large desktop screen painting 6 tiles at once (limit 3). The cause was a slanting pan at the end of a celebration: the renderer only ever painted the columns ahead of a sideways pan, so it uncovered a whole row in one frame. It now paints first whichever edge the camera will reach first. `test-ahead.js` passes again on every screen.

**Regression**, from a clean copy of the branch: **49 of the 50 suites pass.**

* **`test-camera.js`: the accepted camera exception** (John, for Stage D), monitored as asked. On the largest desktop screen the ball is in view in 99.3% of frames against 99.5%: the same as at C2c (99.3%) and C2b (99.4%), the same corner pattern, not worse. Every other screen passes. A ball tipped round the post or over the bar used to fly to the corner flag in a second and a half, which left the phone picture empty of players for a moment. It now leaves the keeper's fingertips at once but reaches the flag when it always did. The phone screens are back within their limit (0.33 and 0.02 empty frames in a thousand, against 1).

**New:**

* `test-goalkeeping.js` (30 checks): presentation only; every keeper action only in its circumstances; the frequencies over 1,000 matches; the contact pictures; the smother, the fingertips and the scramble in and out; the contacts in both styles; the celebration choice; the grounded knee slide; the high fives palm to palm; Review actions and the trigger.
* `tools/save-variety.js`.
* `tools/reference/c2d-off-fingerprint.json`.

**Changed to know the new actions** (no limit loosened):

* `test-phase25.js`: the new actions; a punch is a strike.
* `test-highlights.js`: a consolation is one high five and a quieter crowd.

## 8. Limits and what is a little worse

* **The page is bigger:** 12.49 MB against 11.73 MB. The sheets' copies are 28.0 MB against 25.1 MB.
* **Fewer new keeper actions than the starting point** of one or two a match (0.67): section 3.
* **The fingertips save is drawn the same way whatever the heading of the ball,** a leap back with one arm up; round the post uses the existing dives.
* **High fives are drawn side by side across the screen only** (the two headings the camera sees side on), so they never stand one in front of the other. A pair that never comes to rest together skips the high five.
* **A ball turned behind still runs on by itself to the corner flag** after it lands, as every parried corner always has.
* **Arms aloft is now rare** (5%), as the new choices take its place.

## 9. Next

C2 is complete in its scope and waits for John's review to close it (`MATCHDAY-STAGE-C2-REPORT.md`). Then the detailed Stage S plan (pre-planned and half-time substitutions, with fatigue) comes to John before any of it is built; then Stage D, with the camera.

## 10. The C2 closeout (7 December 2026, after John's approval)

### 10.1 The save-variety measure on two independent samples

**What the measure looks at, so that it does not repeat the selection logic.** It judges each save from what is drawn, not from the rules that chose it. The circumstances come from the ball's own path in the scene (its height where he meets it, how far it is from where the keeper is standing as it is struck, how far out it was struck, and what became of it). The save comes from the keeper's drawn picture: the pose the player library shows at the moment of contact and the height of his hands in that pose. Neither side reads the choice the keeper pass made, so a choice that is wrong for the ball shows up as a misfit.

**Results, 400 matches each, Blender D2:**

| | Seed 1991 | Seed 2027 (independent) | Approved threshold |
|---|---|---|---|
| Saves measured (open play and direct free kicks) | 1,391 | 1,441 | |
| Appropriate to their circumstances | 1,391 (100%) | **1,440 (99.9%)** | 100% |
| Kinds of save | 9 | 9 | at least 7 |
| Commonest kind | catch high, 33.6% | catch high, 34.4% | at most 45% |
| Effective number of kinds | 5.9 | 6.1 | at least 4.5 |

**The one misfit.** Seed 2027, match `s1-w2-32-43-league`, at 28:25: Perry Dwyer makes a full-length dive for a ball that reaches him 0.6 m from where he stood, 0.9 m high, struck from 15 m. A few seconds earlier a shot had hit the post and been deflected, which drew him across his goal. The rule for the full-length dive (in place since the close of Stage B3, `interactions.js`) asks how far the ball is from the middle of the goal (here 2.2 m, enough), not how far it is from the keeper. It is the picture only: the save, its second and what followed are the engine's, as before.

**What this means.** The measure has done what John asked of it: judged independently, it found a case the selection gets wrong. The thresholds have not been touched, and the test is not adopted as the regression check while the second sample is outside them.

**For John's decision (one of):**

* **A. Fix it in the closeout (recommended).** The full-length dive would also need the ball to arrive well away from where the keeper is standing when it is struck; a ball nearer him keeps the ordinary dive or parry. It would change only that kind of picture, as a commit of its own after `b53c081`, which stays the completed C2 visual checkpoint. Then both samples are measured again, the finishes and keeper frequencies are checked unchanged, the full suite is run, and the test replaces the old assertion in the separate closeout commit as approved.
* **B. Hold it for Stage Q** (`STAGE-Q-BACKLOG.md`, Q3), keep the old general assertion in `test-shootout.js` until then, and adopt the new measure in Stage Q.

The test change is ready either way and is not committed: `tools/save-variety.js` (classifying from the drawn pose and the ball's path), `test-save-variety.js` (the approved thresholds, seed 1991, 400 matches) and `test-shootout.js` with only the old general count and its assertion removed. Every penalty and shoot-out check in `test-shootout.js` is unchanged.

### 10.2 The penalty figure: rounded, and not a limit

The 1.0% was a figure rounded to one decimal place, from a review probe (`pk-perf.js`, a script used for the review, not one of the suites), and that probe has no limit. The under-1% limit belongs to the phone probe of a whole match, which C2d passes (0.7% and 0.3%, against C2c's 0.8% and 0.4%).

Measured again, three runs of each build, alternating, on the same machine:

| Run | C2d (`b53c081`) | C2c (`359cba9`) |
|---|---|---|
| 1 | 20 slow frames of 935 (2.14%) | 20 of 931 (2.15%) |
| 2 | 30 of 896 (3.35%) | 22 of 912 (2.41%) |
| 3 | 9 of 966 (0.93%) | 11 of 932 (1.18%) |
| All three | 59 of 2,797 (2.11%) | 53 of 2,775 (1.91%) |

The machine was busier than when the 1.0% was measured, and the runs move a great deal from one to the next; across them the two builds are within noise of each other, and C2d's worst frame was shorter (83 ms against C2c's 117 ms). So it is not a failure against the existing threshold, and C2d has not made the penalties slower. It is on the Stage Q list (Q4) to look at with the other performance work.

### 10.4 The regression run

All 51 suites (the 50 of C2d and `test-save-variety.js`), run from a clean copy installed with `npm ci`, with the test change in place and no change to the game's code since `b53c081`:

* **49 pass,** including `test-save-variety.js` (seed 1991: every threshold met, 157 s) and `test-shootout.js` with every penalty and shoot-out check (14 s).
* `test-camera.js`: the known 1920 desktop exception (99.3%), accepted by John for Stage D. Unchanged.
* `test-phase25.js`: its stopwatch read 439 ms a match against its 400 ms limit on the full run, on a machine that was busy; run again twice alone it passed both times (390 ms). The game's code is the same as at `b53c081`, where it passed. This is the stopwatch behaviour already in `TESTING-BACKLOG.md`, section 3, and setup time is the first item of Stage Q (`STAGE-Q-BACKLOG.md`, Q5).

### 10.5 Option A: the dive corrected, and the measure adopted (John, 7 December 2026, 17:22)

John chose option A. His message is recorded in his words at the end of `MATCHDAY-STAGE-S-PLAN.md`.

**The correction** (commit `d33e8c0`, build `1.8.0-matchday3m`, after `b53c081`, which stays the completed C2 visual checkpoint). With stage C2d on, the full-length dive's "at least 1.7 m" is measured across the goal from where the keeper stands as the ball is struck, not from the middle of the goal (`interactions.js`; `scene.js` passes the players' runs to the cue builder). The 1.7 m is unchanged. With C2d off, the rule of the close of Stage B3 is as it was.

**Both samples again, 400 matches each, Blender D2, thresholds unchanged:**

| | Seed 1991 | Seed 2027 | Approved threshold |
|---|---|---|---|
| Appropriate to their circumstances | 1,391 of 1,391 (100%) | 1,441 of 1,441 (100%) | 100% |
| Kinds of save | 9 | 9 | at least 7 |
| Commonest kind | catch high, 33.6% | catch high, 34.4% | at most 45% |
| Effective number of kinds | 5.9 | 6.1 | at least 4.5 |

**What else it changed.** Saves drawn as full-length dives fall from 318 to 90 (seed 1991) and from 330 to 95 (seed 2027), because a keeper usually stands towards the ball's side, so a ball 1.7 m from the middle of the goal is often much nearer him. Those saves now show the ordinary dive or parry. When the keeper is beaten for a goal it goes slightly the other way: over 200 matches, 82 dives became the ordinary one and 123 became full length. John was told of this before the commit, with the option of a shorter distance from the keeper if he wants more full-length dives; nothing was tuned towards a figure.

**No new contact, movement or presentation defects:**

* **Contacts:** the three samples of 80 matches (seeds 1991, 1992, 1993), Blender D2 and painted. Every class is as at `b53c081`, with one exception: parries, which meet the ball slightly more closely (Blender median 0.20 to 0.21 m before, 0.16 to 0.17 m after; worst 0.29 to 0.31 m, all within the 0.75 m tolerance). Painted: identical to `b53c081`.
* **Movement and events:** the cue builder runs after the players' runs are settled, so nothing moves. The match events and the scene positions of the six fingerprint matches are identical to `b53c081`.
* **The earlier stages:** the C2c and C2d-off fingerprints are identical.
* **Penalties and shoot-outs:** untouched. Their dives are chosen by their own rule, and every check in `test-shootout.js` stays.

**The approved test,** committed separately: `tools/save-variety.js`, `test-save-variety.js` (seed 1991, 400 matches, the approved thresholds) and `test-shootout.js` with only the old general count removed. The regression results are in 10.6.

### 10.6 The final regression run of the C2 closeout

All 51 suites of the closeout (the 50 of C2d and `test-save-variety.js`), from a clean copy installed with `npm ci`, with the dive correction and the test change in place:

* **49 pass,** including `test-save-variety.js` (seed 1991: every threshold met), `test-shootout.js` with every penalty and shoot-out check, `test-goalkeeping.js`, `test-contact.js` and `test-ball.js`.
* `test-camera.js`: the known 1920 desktop exception (99.3%), accepted by John for Stage D. Unchanged.
* `test-phase25.js`: its stopwatch read 470 ms a match against its 400 ms limit. The session moved to a slower machine during the afternoon, and on it the stopwatch is over the limit for `b53c081` as well: alternating runs gave `b53c081` 515 and 413 ms, and the corrected build 394 and 423 ms. So it is the machine, not the correction (`TESTING-BACKLOG.md`, section 3), and setup time is the first item of Stage Q (Q5).

**After John's approval of 20:40:** the nine save categories from the corrected build, with the figures before it, are in `MATCHDAY-STAGE-S-B.md`, section 2. The 1.7 m from the keeper is kept, as he asked.

### 10.3 Documents

Recorded as complete: `MATCHDAY-PROPOSAL.md` (with the revised roadmap: Stage S, Stage D, Stage Q, Milestone 5, Milestone 6), `PHASE-4-HANDOVER.md`, `README.md`, `MATCHDAY-BACKLOG.md`, `MATCHDAY-STAGE-C2-PROPOSAL.md`, `MATCHDAY-STAGE-C2-REPORT.md`, `TESTING-BACKLOG.md`. New: `STAGE-Q-BACKLOG.md` and the detailed Stage S plan, `MATCHDAY-STAGE-S-PLAN.md`, for John's review.

## John's messages of 7 December 2026, 16:00 (C2d and C2 approved complete; Stage S plan requested; Stage Q added), in his words

Thanks for completing C2d and providing the final C2 report.

I've reviewed the latest graphics and I'm very happy with them. The additional goalkeeper actions and celebrations have added more depth to the viewing experience.

I don't feel we need to introduce any further goalkeeper actions or player animations at this stage.

**I formally approve C2d and Stage C2 as complete.**

Please preserve commit `b53c081` and build `1.8.0-matchday3l` as our completed C2 visual checkpoint.

### 1. Goalkeeper actions and frequencies: Approved

I'm happy to retain the current frequency of 0.67 new saves and claims per match.

I agree that increasing the frequency simply to meet our original starting estimate would risk replacing too many ordinary catches and parries.

I'd much rather the goalkeeper's action reflects the circumstances than artificially introduce greater variety.

I'm also happy with spectacular saves occurring in approximately one match in four and the combined limit of two spectacular moments per match.

Please retain the current implementation. No additional goalkeeper actions are required.

### 2. Goalkeeper-save variety measurement: Approved

I prefer your proposed new measurement to the previous fixed-sample comparison between full-length dives and other saves.

Please adopt the proposed thresholds:

- 100% of saves appropriate to their circumstances.
- At least seven different save categories.
- No single category accounting for more than 45% of saves.
- An effective number of save categories of at least 4.5.

Please ensure the test independently assesses the circumstances and the action actually drawn, rather than simply repeating the selection logic.

I'd also like the measurement verified against a second independent sample before establishing it as our ongoing regression check.

Please replace only the old general save-distribution assertion. All existing penalty and shoot-out-specific safeguards must remain intact.

The distribution figures are regression safeguards, not targets that the goalkeeper should artificially attempt to satisfy.

### 3. Ball contacts: Approved

I'm satisfied with the investigation and resolution of the outstanding kick-contact defects.

Testing three separate samples of 80 matches in both player styles, with no contacts exceeding their tolerances, provides much greater confidence in the corrections.

Thank you also for investigating the differences between C2a and C2b.

Please retain all existing contact tolerances and continue using Blender D2 as the primary reference.

### 4. Bicycle kicks and celebrations: Approved

I'm satisfied with your investigation into bicycle-kick goals.

There is no need to change the selection logic or frequency. I'm happy for these goals to remain exceptionally rare.

I'm also happy with the additional knee-slide and high-five celebrations and the relatively simple context-sensitive selection.

These additions have given the game greater depth and personality, which was exactly what I wanted to achieve.

There is no need to expand the celebration library further at this stage.

### 5. Performance and remaining limitations

I'm comfortable with the current game size and memory consumption.

However, please continue monitoring animation setup time, particularly as we move towards half-time substitutions and potentially building matches in separate halves.

I also noticed the individual penalty performance measurement of 1.0% slow frames. Please clarify whether this is a rounded figure or an actual failure against our existing under-1% threshold.

There is no need to undertake another substantial optimisation exercise now, but please retain our existing performance limits.

I'm comfortable accepting the documented visual limitations in the final C2 report.

The existing desktop camera exception remains scheduled for Stage D, with its threshold unchanged.

### 6. Stage C2: Formal closeout

Please update the roadmap, handover documentation, regression references and outstanding backlog to record C2 as complete.

Please implement the approved save-variety test change as a separate closeout commit, preserving `b53c081` as the visual checkpoint, and confirm the final regression results.

I don't want to reopen the graphics or animation scope at this stage.

We can revisit further visual improvements after commercial release if there is sufficient demand or a clear benefit.

### 7. Stage S: Detailed implementation plan

Our next priority is now Stage S, combining S1 and S2: pre-planned substitutions, half-time substitutions, player fatigue and injuries during matches.

Please prepare the detailed Stage S implementation plan before beginning any development.

Our previously agreed requirements remain:

- S1 and S2 are to be developed together.
- S3, fully interactive substitutions during live play, is deferred.
- Two substitutes, with the same substitution rules across all competitions, including European ties.
- Players should tire during matches, with fatigue affecting their performance.
- Injuries should occur during the match and be reflected in the manager's decisions.
- At half-time, managers should be able to review each player's current fitness, match rating, injury concerns and bookings.
- Managers should be able to make substitutions at half-time or retain their existing team.
- Existing saved games should receive the new substitution functionality from the start of their next season.
- New games should receive the functionality from the outset.

I'd particularly like the implementation plan to address:

**Match engine**

How the first half is settled, how substitutions and fatigue affect the remaining match, and how the first half remains unchanged by decisions made at half-time.

**Pre-planned substitutions**

How managers define their plans, including timing and conditional substitutions, and how those plans operate when matches are not watched.

**Half-time management**

The proposed half-time interface, player ratings, current fitness, injury information, substitutes and any permitted tactical changes.

**Computer-controlled teams**

How the computer makes sensible substitution decisions without using information about events that haven't happened yet.

**Hot-seat multiplayer**

How each manager makes their decisions privately, particularly when two human-controlled teams are playing against each other.

**Saved games**

How partially completed matches or weeks are saved and resumed, how existing saves are migrated and how duplicate processing of results, finances and player statistics is prevented.

**Statistics and records**

How substitute appearances, minutes played, fitness, ratings, goals, assists, cards, injuries and penalty shoot-out eligibility are recorded.

**Gameplay balance**

How we ensure fatigue and substitutions provide meaningful managerial decisions without creating unrealistic advantages or substantially distorting match results.

**Implementation checkpoints**

Please propose manageable checkpoints, each with clear acceptance criteria, testing requirements and a playable preview where appropriate.

I'd also like the plan to distinguish between deliberate gameplay changes arising from the new substitution and fatigue systems and unintended regressions.

With the new rules switched off, the existing engine should retain its established behaviour. With them enabled, any changes to outcomes must be explainable by the new systems.

### 8. Next steps and production controls

Please complete the C2 documentation and approved test closeout, then prepare the detailed Stage S implementation plan.

**No substitution implementation is authorised until I've reviewed and approved that plan.**

Following Stage S, we will move on to Stage D and then commercial release preparation.

There is no need to produce video recordings.

Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

I'm very pleased with the progress we've made throughout the graphics and matchday development.

It's now time to shift our attention towards improving the football management experience itself.

---

One additional point regarding our development roadmap before commercial release.

I'd like to introduce one final stage following the completion of Stage S and Stage D.

### Stage Q: Quality Assurance, Optimisation and Final Polish

Once Stage S and Stage D are complete, and I'm satisfied that the intended functionality of the game is complete, I'd like us to undertake a dedicated optimisation and quality assurance stage before moving into commercial release preparation.

There are three principal objectives.

### 1. Performance optimisation

We've repeatedly been close to our existing 400 ms animation setup limit, and I believe there is scope to improve this considerably.

I'd like us to revisit the optimisation opportunities previously identified, including player separation calculations, repeated lookups, ball calculations and unnecessary scene processing.

I'd also like us to review performance across the game as a whole, not just match animation setup.

This should include:

- Match loading and animation setup times.
- Frame-rate consistency.
- Memory consumption and artwork caching.
- Performance on mobile and desktop devices.
- Performance during extended playing sessions.
- Saving and loading games.
- Responsiveness when navigating the management screens.

A provisional ambition would be to reduce animation setup time towards 300 ms, with 250 ms as a stretch target if achievable without compromising quality.

We can establish the final targets once Stage S and Stage D are complete and we have profiled the completed game.

I don't want optimisation to come at the expense of player intelligence, animation quality, gameplay functionality or the integrity of our match records.

### 2. Final visual bug sweep

I'd also like to undertake a comprehensive review of the game once the functionality is complete.

There are still occasional visual inconsistencies that I notice when watching matches.

For example:

- A player sometimes shoots and the ball appears to enter the net, but no goal is awarded.
- A player can sometimes concede a corner from near his own halfway line, which looks unrealistic in the circumstances.

There are a few other similar examples that I will document as I continue playing.

I see these primarily as visual and presentation bugs rather than missing functionality.

Please create a dedicated Stage Q backlog where we can record these issues as they are identified.

There is no need to interrupt Stage S or Stage D to correct minor visual issues. However, any defects affecting actual match results, statistics, saved games or game progression should still be investigated when discovered.

During Stage Q, I'd like us to review:

- Goals, misses, saves and the ball's relationship with the goal and net.
- Corners, goal kicks, throw-ins and other restarts.
- Ball contact and physically believable football sequences.
- Player positioning and movement.
- Animation transitions.
- Camera positioning.
- Commentary and scoreboard consistency.
- Any obvious discrepancies between the authoritative match record and what the manager sees.

I'd like the review to cover the management side of the game as well, including navigation, transfers, training, tactics, substitutions, finances, competitions and season transitions.

The intention is to correct defects and inconsistencies, not introduce additional features.

### 3. Final release-candidate testing

Following the optimisation and bug corrections, I'd like a comprehensive regression and stability review of the completed game.

This should include long-term career testing, multiple season transitions, hot-seat multiplayer, existing and new saved games, offline functionality, substitutions, fatigue and all competition formats.

I'd also like to conduct extended hands-on playtesting myself before approving the game for commercial release preparation.

### Revised roadmap

Our remaining development order is therefore:

1. Stage S: Planned and half-time substitutions, fatigue and injuries.
2. Stage D: Matchday drama and camera improvements.
3. Stage Q: Quality assurance, optimisation and final polish.
4. Milestone 5: Commercial release preparation.
5. Milestone 6: Marketing and commercial launch.

Stage Q should represent a functional feature freeze. We will be improving, optimising and correcting what we have built, rather than continually expanding the game.

Please update the roadmap and backlog accordingly.

There is no Stage Q implementation authorised at present. Our immediate next step remains the detailed Stage S implementation plan for my review.

It feels like we are getting close to completing the intended functionality of the game, and I'd like to ensure that the final product is polished, reliable and performs well before we release it commercially.
