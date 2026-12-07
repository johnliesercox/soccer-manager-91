# Milestone 4, Stage C2d: goalkeeping, two celebrations and the C2 closeout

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
