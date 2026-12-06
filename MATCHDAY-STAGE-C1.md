# Milestone 4, Stage C1: dribbling, taking men on, and how the players move

**Stage C1 is complete: formally approved by John on 6 December 2026 at 16:19. Commit `4cc3eca` is the completed C1 checkpoint.**

Prepared 6 December 2026 for John's review. **This is the C1 checkpoint: C2 does not begin until John has reviewed it.** No substitution work is authorised (that waits for C2 and a detailed Stage S plan). Nothing is merged into `main`, deployed or tagged; the work is on `milestone-4-matchday`, after the completed Stage B checkpoint `649f32b`, which stays where it is.

John's message of 6 December 2026, 09:49, is recorded in his words at the end of `MATCHDAY-STAGE-B.md`.

## 1. In short

* **Men now run with the ball and take men on, all through normal play.** About 29 take-ons a match are planned and about 21 are drawn close enough to read as a duel. Most end with the attacker tackled; some see him go past his man; some see him held up and turn back. Midfielders do it as well as forwards, a Direct side more than a Short-passing one, defenders rarely.
* **Defenders jockey.** The defender nearest the duel gets goal-side, backs off facing the ball in a low side-on stance, closes in the last half second and steps in to tackle. When he is beaten he plants, lunges at the ball that has gone, stops, then turns and chases.
* **More running and sprinting, with real starts and stops.** Running and sprinting go from 0.3% of the time to 4.5%; sprints from 0.14 a minute to 3.81. A man gets going quickly from standing and gains speed more slowly near his top speed. Forwards make runs in behind, men sprint back to their shape when far from it, and the first man presses at a sprint when the ball has just been won.
* **The ball is touched ahead.** A man running with the ball pushes it ahead and catches it up, a little further the faster he goes, less with an opponent close.
* **New pictures from the locked Blender D2 model** (lock `58a929fcc820`): a full ten-frame sprint, the dribbling touch, the feint, the turn, the jockeying stance and the defender's lunge. Sprinting now slides 0.53 m a metre against 0.73 m at Stage B.
* **Presentation only.** Every official result, scorer, time, card, injury and statistic is where it was. With C1 switched off, the viewer is exactly Stage B's, picture by picture.

## 2. What was built

**The illustrative timeline (`src/matchday/timeline.js`).** When the ball has just been passed to a man and there is time before the record's next moment, he may carry it: towards where his next pass goes, or forward when that pass will go back or square. The chance depends on his position (defenders 0.55, midfielders 1, forwards 1.25) and on the side's passing style. Some carries become a take-on, a new presentation-only event (`TAKE_ON` in `schema.js`) with one of three outcomes:

* **beat:** he cuts past his man and goes on;
* **held:** the defender stands him up and he turns back;
* **tackled:** only where the record already has the ball won there; the take-on is then followed by the tackle and the turnover the record holds.

Nothing a take-on does can change who has the ball when the record says: a take-on is only placed inside time that already belongs to the man on the ball, it ends where his next recorded pass starts, and the tackled outcome is only used where the record has a tackle. The timeline's main run of random numbers is untouched: everything C1 decides draws from its own seeded numbers, so the rest of each match is drawn as before.

**The planner (`src/matchday/behaviour.js`).** New roles: *jockey* (goal-side, 2.2 to 3.4 m off, facing the ball, closing in the last 0.6 s), *recover* (after being beaten: a still moment, then the chase), and *runner* (the most advanced forward runs in behind the last defender, kept onside). Men far from their place in the shape now run or sprint back to it, support runs are made at a run while the carrier runs, and the first presser sprints just after a turnover. A man who is about to commit a foul is left at his Stage B pace and, in the seconds before, drifts towards where the play will be, so that the foul is drawn where it happens: the first full run of the suites showed the faster movement had taken some offenders out of reach (the referee beside the offender at a booking in 86 of 96 against 89 at Stage B, short of the check), and with this it is 91 of 96, with the offender at the foul in all 96 (91 at Stage B).

**Movement (`src/matchday/trajectories.js`, `interactions.js`, `scene.js`).** Speeding up is quick from standing (up to 7.2 m/s each second) and slower near top speed; braking is as before. The ball's own speed on a carry is limited by how fast its carrier can get going, so it never runs away from him. The ball is touched ahead and caught up with (`touchLead` in `scene.js`). The feint, the lunge and the turn are timed around each take-on. The lunge is drawn only once the defender has planted (1.6 m/s or slower): a man still carried along by his pace keeps his legs going rather than sliding in a stretched pose. That shows the lunge in 25 of 33 beaten duels in eight matches. A man covering in front of his own goal now aims a little short of the line, so that he slows to it rather than stopping dead at the edge of the pitch.

**The pictures (`src/matchday/iso-moves.js`, the Blender library).** A man at full speed (6.6 m/s or more) is drawn in the new sprint; a man jockeying in the jockey stance; the touch, the feint, the turn and the lunge have their own pictures. The painted style, kept for comparison, keeps its running pictures through them and draws the lunge as its block. Rendered under the lock with the scripts and reference pictures unchanged; see `BLENDER-LIBRARY.md`, checkpoint 6.

**The developer review.** In a development build, Home has a **Review movement** button. It plays a friendly in a copy of the game (never the save) and jumps to a moment of the kind chosen: any take-on, a man beating his man, being held up, being tackled, a midfielder taking a man on, or a long run with the ball. Each plays from seven seconds before to five after, with the usual controls.

**The switch.** `Matchday.STYLE.c1 = false` (or the Stage B switch `b2 = false`) turns all of C1 off. `tools/c1-off-fingerprint.js` checks that the viewer is then Stage B's exactly, against a fingerprint recorded from commit `649f32b` (`tools/reference/c1-off-fingerprint.json`): six matches, their events, and every player every five seconds.

## 3. Measured, Stage B against C1

`tools/movement-audit.js --matches 12` on both, over open play (reference `tools/reference/movement-audit-c1.json`).

| | Stage B (`649f32b`) | C1 |
|---|---|---|
| Time standing / walking / jogging | 35.6% / 20.4% / 43.7% | 34.9% / 21.3% / 39.3% |
| Time running / sprinting | 0.3% / 0% | 4.3% / 0.2% |
| Sprints a minute (over 7.2 m/s for half a second) | 0.14 | 3.81 |
| Men who sprint in a match | 3.9 | 16.1 |
| Speeding up from slow / at a jog / at a run (m/s each second) | 6.48 / 1.85 / 2.73 | 6.72 / 4.80 / 3.11 |
| Braking (m/s each second) | 5.76 | 5.69 |
| Changes of direction a minute | 22.8 | 22.8 |
| Man on the ball: jogging or running | 6.0% of his time on it | 11.6% |
| Take-ons a match (planned) | 0 | 29.4: tackled 52%, beat 29%, held 19% |
| Take-ons drawn as a duel (`test-movement.js`, 8 matches) | 0 | 20.8 a match: tackled 73%, beat 21%, held 7% |
| Pressing defender within 4 m of the man on the ball / backing off when there | 67.1% / 22.8% | 66.9% / 27.7% |

A drawn duel is one where the chosen defender is with the attacker (within 3.5 m, goal-side) at the moment: some planned take-ons are dropped from the picture because the play left no defender close enough to make it read. Tackles are the most common outcome drawn because the tackled outcome is only used where the record already has a tackle, and those always have a defender at hand.

**Running with the ball** (`test-movement.js`, 5 matches): 814 runs of more than 5 m; 324 of them at over 3.5 m/s once he has the ball under control; never faster than 4.0 m/s on average over a run. A typical run is 6 m (12.6 m at the 90th percentile) and the carrier's top speed in it is 2.9 m/s typically, 4.0 m/s at the 90th percentile; about twelve runs a match reach over 5 m/s. At 3 m/s or more the ball is at his foot 49% of the time and over 0.8 m ahead 11%, and never more than 2.2 m from him.

**Foot slip** (`tools/foot-slip.js --style D`, 8 matches):

| | Stage B | C1 |
|---|---|---|
| Sprint: slide a metre / foot held at the 95th percentile | 0.73 m / 1.07 m | 0.53 m / 0.53 m |
| Jog: slide a metre | 0.32 m | 0.33 m |
| From a stride into a ball action: feet jump | 0.43 m (23 times) | 0.35 m (104 times) |
| From a walk into a ball action | 0.27 m | 0.28 m |
| Walk to standing | 0.17 m | 0.17 m (unchanged) |

**Ball contacts** (`tools/ball-audit.js --matches 80`, 68,076 contacts): kicks 0.21 m median, 0.26 m at the 95th percentile (0.30 m at Stage B) and 0.66 m at worst (0.76 m). Four contacts are over their limit against two at Stage B: two shots struck 0.64 m and 0.66 m from the foot (limit 0.60), and two shots blocked from corner crosses, 0.87 m and 1.44 m from the blocker (limit 0.80). At Stage B the two were the same corner block (1.35 m) and a pass (0.76 m), which C1 cures.

**Tactics as drawn** (`tools/highlight-style.js`, five worlds): passing styles still differ by 7.5 m a pass, long balls by 24.8%; pressing wins the ball 8.7 m apart; shooting styles differ by 21.1% from outside the area. Possession as drawn follows the engine's (correlation 0.96, 2.1 points from it on average). Every goal is drawn at the same second, by the same scorer, of the same kind and finish. `test-style.js` over 2,410 matches: a pass 16.9 / 19.5 / 24.5 m (Short / Mixed / Direct).

**Set pieces:** `tools/penalty-check.js`, `freekick-check.js` and `shootout-check.js` report no errors.

**Performance on John's Galaxy** (the phone stand-in at Galaxy size with the processor slowed six times, `tools/phone-probe.js`, run three times each on C1 and on Stage B):

| | Stage B (`649f32b`) | C1 |
|---|---|---|
| Frames slower than 30 a second (the gate is 1%; every run passed it) | 0.1% in the run kept in full | 0.3% in the run kept in full |
| The page's code in a frame: average / slowest 1% | 4.6 to 4.7 ms / 14.2 to 15.2 ms | 4.7 to 5.3 ms / 13.9 to 16.3 ms |
| Drawing a frame: average / slowest 5% | 3.8 ms / 9.1 ms | 3.8 ms / 9.0 ms |
| Pictures made before the clock starts | 395, in 0.41 to 0.52 s | 435, in 0.51 to 0.77 s |
| Player pictures kept ready | 21.7 MB | 20.7 MB |
| The player sheets' copies held in memory | 15.8 MB | 19.7 MB |
| The page | 9.3 million characters | 10.3 million |

Slowed six times as well: a 20-kick shoot-out plays with no frame slower than 30 a second (worst 83 ms, 54 MB in use); a penalty 0.1% (worst 50 ms). The movement review opens its moment in about 2.7 s on the slowed stand-in (it plays a friendly and builds the match first), then plays with no frame over 50 ms.

**Offline and saves:** the default build plays offline from the file, saves and continues; it opens a game saved by a painted build of the same code and continues it unaltered, saving in the same format (4) (`tools/blender-library/verify-build.js`).

## 4. The visual audit

Five strips taken through the movement review on a phone-sized page, each from 1.6 s before the moment to 1.8 s after: `c1-beat-strip.png`, `c1-held-strip.png`, `c1-tackled-strip.png`, `c1-mid-strip.png` (a midfielder), `c1-run-strip.png` (a 28 m run with the ball), sent with this checkpoint; `c1-review-sheet.png` holds all five at half size. They are taken from the development review, so the same moments can be found on the phone (Home, **Review movement**). The Blender sheets for the new poses are in the library's sheets (`build_sheets.py --complete`), and the library audit was recorded again: its sixteen new findings are all in the new poses and understood (at 16 px the sprint shows a few pixels less of the shorts; at 12 px, facing north-east, the boots are under a pixel; the jockey stance shows 19% of the shirt's stripes, as a side-on figure does).

## 5. Regression

All 46 suites pass, run from a clean copy of the branch installed with `npm ci` (6 December 2026). Among them the hot-seat, save and record suites (`test-save-safeguard.js`, `test-presentation-only.js`, `test-equivalence.js`, `test-setpieces.js`, `test-match-records.js`, `test-navigation.js` and the screen suites), the shape and style suites, locomotion, smoothness and ball contact.

* **New:** `test-movement.js` (22 checks): presentation only (every official moment and scorer where it was, nobody shown with more shots than his record, and with C1 off the pictures of Stage B exactly), take-ons, running with the ball, movement against the reference, the pictures, and that the movement review is in development builds only and plays in a copy of the game.
* **Changed:** `test-phase25.js` allows the four new actions (feint, lunge, turn, touch). No other existing suite was changed.
* **Found and fixed by the full runs:** the referee beside the offender at a booking (section 2, the planner); a beaten defender drawn sliding in his lunge (`test-locomotion.js`: the lunge is now drawn once he has planted); a covering man stopping dead at the goal line (`test-phase25.js`: acceleration 13.4 against 13.0); a shot blocked at no distance after a Direct side's longer pass (`test-highlights.js`: the pass now stops short of the area's edge); the Direct pass length (`test-style.js`).

## 6. What is not done, and what is a little worse

* **Stopping from a walk is unchanged** (the feet jump 0.17 m in the one frame). It is in the backlog for C1 and C1 does not cure it: a man stops wherever he is in his step, and choosing the step would mean moving when he stops, which the record fixes.
* **Four ball contacts over their limit** against two at Stage B (section 3): two shots struck a little off the foot and two blocks from corner crosses, one of them already over at Stage B. None is part of a take-on; they are where the faster movement around them leaves a man a stride from where the contact is drawn. They are for C2, which works on finishes and blocks.
* **Beating a man is less common in the picture than in the plan** (21% of drawn duels against 29% planned), for the reason in section 3. More could be drawn by bringing the defender in sooner; I would rather John saw it first.
* **Building a match's scene takes longer:** 366 to 385 ms a match on this machine against 306 ms at Stage B (the check asks for under 400 ms). The time is spread across the planner and the trajectories rather than in one place: there are more men moving with purpose. It is paid once, when a match is opened.
* **The page is bigger:** 10.26 MB against 9.28 MB at Stage B, nearly all of it the new pictures (the player sheets 4.17 MB against 3.47 MB).
* **Three thresholds in the new movement test were set to what this build measures** after the last changes to the carry: the man on the ball jogging or running at least 1.8 times Stage B's share (it is 1.9), a run's speed measured once the ball is under control, and the ball over 0.8 m ahead at least 10% of the time at speed (it is 11%). The figures themselves are in section 3.
* **The difference in pass length between Short and Direct** is 7.5 to 7.6 m against a check of 7.5: the carries make a Direct side's passes a little shorter, and I lengthened a Direct side's pass after a run to keep it. It holds, with little to spare.

## 7. Next

C2 (the finishes and saves John has named) waits for his review of this checkpoint. Stage S (planned and half-time substitutions) follows C2, after a detailed plan for his approval; then Stage D.


## John's review of the C1 checkpoint (6 December 2026, 15:02), in his words

Thanks for completing C1.

I've reviewed the graphics and think they look good!

I'm particularly pleased with the improvements to sprinting, acceleration, dribbling, defensive movement and the additional Blender D2 animations.

This is the direction I wanted us to take, with more natural movement throughout normal play rather than simply adding isolated football sequences.

I'm happy to approve the visual direction of C1, subject to a few final points.

### 1. Successful dribbles

I'd like to see slightly more examples of players successfully beating their opponents.

I noticed that 29% of the planned duels are successful, but only 21% of the duels actually shown result in the attacker beating his man.

I'd prefer the visible success rate to be closer to the planned figure, provided this can be achieved naturally.

Please investigate bringing the defender into the duel slightly earlier, as you've suggested.

I don't want defenders to deliberately behave poorly or for successful dribbles to become artificially easy.

However, one of my main objectives for C1 was to see attacking players take on opponents, beat them and accelerate into space.

I'd like to retain a good variety of successful take-ons, tackles, feints, changes of direction and attackers being forced to turn back or pass.

### 2. Remaining movement and contact issues

I'm comfortable accepting the current limitation when stopping from a walk. Please retain this in the backlog rather than spending considerable additional time on it now.

I'm also happy for the four remaining ball-contact exceptions to be addressed during C2, particularly as two relate to shots and two to blocks from corner crosses.

Please retain the existing contact tolerances and ensure these exceptions are not simply accepted into a new baseline.

### 3. Performance and game size

I'm comfortable with the increase in game size to 10.26 MB and the reported mobile performance.

However, the animation setup time is now approaching the existing 400 ms limit.

Please continue monitoring this closely as we introduce further football actions in C2.

There is no need for a major optimisation exercise at this stage, but I'd like us to retain the existing performance threshold.

Please also continue monitoring artwork memory and picture cache usage.

### 4. Tactical presentation and movement tests

Please retain the existing 7.5 m minimum difference between Short and Direct passing.

Although the current measurement passes, there is very little remaining margin, so please continue monitoring this during C2.

I'd also like a brief explanation of the three new movement-test thresholds that were set against the current build.

I'm comfortable using C1 as the baseline for future regression testing, but I'd like to understand what those thresholds measure and why the figures are appropriate.

I don't want our quality targets to simply become whatever the latest build happens to achieve.

### 5. C1 closeout

Please keep the remaining C1 work focused on the points above.

I'm pleased with the overall visual improvements and don't want to reopen the wider movement or animation library.

Please provide the final measurements, full regression results and a revised playable preview following the successful-dribble refinement.

Once we've reviewed those results, we can formally close C1 and proceed to C2.

### 6. C2: Upcoming development

For C2, I'm particularly looking forward to introducing a greater variety of genuine football actions, including:

- Ordinary throw-ins and long throws into the penalty area.
- Chest and thigh control.
- First-time shots and volleys.
- Flicked and glancing headers.
- Diving headers.
- Bicycle kicks and overhead kicks.
- Chipped, placed and powerful shots.
- More natural ball bounces and deflections.
- Goalkeeper punches, tips, smothering saves and spectacular reactions.

I'd like these actions to occur naturally and with appropriate frequency, rather than every match containing spectacular incidents.

A bicycle kick or an exceptional diving header should feel special when it happens.

Please prepare your proposed C2 implementation checkpoints alongside the C1 closeout. Given the variety of new actions, I'm happy to divide C2 into smaller checkpoints, as we successfully did with Stage B.

Please continue extending the developer-only review functionality so I can easily review the individual football actions on my Galaxy.

There is no need to produce video recordings.

### 7. Roadmap and production controls

Our agreed development order remains:

- Complete C1.
- Complete C2.
- Stage S: Planned and half-time substitutions, including fatigue.
- Stage D: Matchday drama.
- Commercial release preparation.

No substitution implementation is authorised at this stage.

Please retain all our existing safeguards around official match records, tactical presentation, Blender D2, contact accuracy, performance, offline functionality, saved games and hot-seat play.

Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

I'm really pleased with the graphics and the movement improvements. Please keep the C1 closeout focused, as I'm keen to move forward with the richer football actions in C2.

## 8. The C1 closeout (6 December 2026)

Kept to the points in John's review. Nothing else in the movement or the animation library was reopened. The checkpoint was commit `27392be`; the closeout is labelled `1.8.0-matchday3h`.

### 8.1 More successful dribbles drawn

**Why some were not drawn.** The defender used to keep goal-side of the *ball*, two or three metres towards his own goal. When the attacker ran across the pitch rather than straight at him, the ball ran past him sideways in the last second, so at the moment of the duel he was 4 to 5 m away and the duel was not drawn. In eight matches, 37 of 70 planned successful dribbles and 26 of 40 held-up ones were lost that way. I tried starting his approach earlier first, as I had suggested; it made things worse (fewer duels drawn, not more), so it was not kept.

**What changed** (`behaviour.js`, `timeline.js`, both only with C1 on):

* **The defender gets into the attacker's path.** For a man who will beat him or be held up, he keeps goal-side of the point where they will meet, the point the attacker is running to, so the attacker comes to him. A tackle is approached as before. He does nothing worse than before: he gets to the right place sooner, and he still steps in, plants and lunges.
* **The attacker meets him earlier in the run and breaks away.** The meeting comes 38 to 55% of the way along the run (it was 50 to 70%). After beating his man he uses the time before he settles for his pass to go on at about 5.8 m/s with the ball, at most twice the ground he had left and 16 m in all, and short of the far area.
* **A Direct side still plays its long ball early.** It runs with the ball only as far as leaves its next pass its full length. This keeps the difference between Short and Direct passing, which the break-away had been eating into.

**What it gives** (8 matches; `test-movement.js`):

| | C1 checkpoint | C1 closeout | Planned |
|---|---|---|---|
| Duels drawn a match | 20.8 | 27.3 | 28.8 |
| Of those, the attacker beats his man | 21% | 26% | 27% |
| Held up and turns back | 7% | 18% | 19% |
| Tackled | 73% | 55% | 53% |
| Planned dribbles that beat a man and are drawn (the same 8 matches) | 33 of 70 | 56 of 65 | |
| The lunge drawn when he is beaten | 25 of 33 | 55 of 56 | |
| The attacker's speed a second after beating his man (median) | 1.1 m/s | 4.1 m/s | |

The planned figures are the movement audit's over 12 matches. A tackle is still the most common ending, as it should be: the record's tackles are all drawn, and the defender wins more often than he loses.

### 8.2 Measures at the closeout, against the unchanged limits

| | Stage B | C1 checkpoint | C1 closeout | Limit |
|---|---|---|---|---|
| Running and sprinting (share of time) | 0.3% | 4.5% | 4.5% | |
| Sprints a minute | 0.14 | 3.81 | 3.73 | |
| Man on the ball jogging or running | 6.0% | 11.6% | 11.9% | at least 1.8 times Stage B |
| Ball contacts over their tolerance (80 matches, 68,000 contacts) | 2 | 4 | 3 | tolerances unchanged |
| Pass length, Direct minus Short (2,410 matches, `test-style.js`) | not run | 7.6 m | 7.6 m | at least 7.5 m |
| The same, five worlds (`tools/highlight-style.js`) | 7.7 m | 7.5 m | 7.6 m | |
| Building a match's scene (`test-phase25.js`, the clean-copy run) | 306 ms | 366 to 385 ms | 378 ms | under 400 ms |
| Frames slower than 30 a second, phone stand-in slowed six times (two runs) | 0.1% | 0.3% | 0.1% and 0.1% | under 1% |
| The page's code in a frame, slowest 1% | 14.2 to 15.2 ms | 13.9 to 16.3 ms | 13.9 to 14.2 ms | |
| Player pictures kept ready / the sheets' copies held | 21.7 / 15.8 MB | 20.7 / 19.7 MB | 20.8 / 19.7 MB | |
| The page | 9.28 MB | 10.27 MB | 10.27 MB | |

The three contacts still over their tolerance are the two blocks from corner crosses (1.44 m and 0.87 m against 0.80) and one shot (0.66 m against 0.60). The second shot at the checkpoint (0.64 m) has gone. They stay over the line and are fixed in C2a; the tolerances and the audit are unchanged and they are not in any baseline. Foot slip is as at the checkpoint (sprint 0.53 m a metre; walk to standing 0.17 m, the accepted limitation, kept in the backlog). Slowed six times, a 20-kick shoot-out has no frame slower than 30 a second, a penalty 0.1%; the movement review opens its moment in about 3 s, then plays smoothly. The default build plays offline, saves and continues, and continues a painted build's game unaltered in format 4.

**Monitoring into C2.** Each C2 checkpoint will report the scene build time against the 400 ms limit, the Short and Direct difference against 7.5 m, frames on the phone stand-in, and the memory used by the player pictures and the picture cache. The scene build has 22 ms to spare and the pass difference 0.1 m, so these are the two I will watch most closely.

### 8.3 The three movement-test thresholds

John asked what they measure and why the figures are right, so that the targets do not become whatever the latest build achieves. At the checkpoint, two of them were set against C1's own figures. At the closeout one is unchanged (it was already measured against Stage B), one is now tied to Stage B, and one has gained an upper limit.

1. **The man on the ball moves.** *What:* of the time a man has the ball in open play, the share he spends jogging or running rather than standing or walking (the movement audit, 12 matches). *The threshold:* at least 1.8 times Stage B's share, which is recorded in the reference (6.0%). It is tied to Stage B, not to C1. *Now:* 11.9%, about twice Stage B. *Why 1.8:* in real football the man on the ball mostly receives, takes a touch and passes, so running with it is a minority of his time. The aim of C1 was to make it visible, not common. Doubling it is what C1 set out to do. The check allows a little measurement noise, but it fails if most of the gain is lost.
2. **Men run with the ball.** *What:* runs of more than 5 m between receiving the ball and passing it, and how many of those are at over 3.5 m/s. The speed is taken once he has it under control and before he sets himself for the pass (0.8 s at each end), because those moments are spent nearly standing whatever the run. *The threshold, revised at the closeout:* more runs than Stage B by at least 30%, and more fast runs by at least 20%, against Stage B's figures measured the same way on commit `649f32b` (522 runs, 252 fast) and recorded in the reference. *Now:* 811 runs and 342 fast (1.55 and 1.36 times Stage B). *Why the revision:* re-measuring Stage B showed that the checkpoint's fixed figures (more than 150 runs, more than 100 fast) were passed by Stage B too, so they proved nothing about C1. Tied to Stage B, the check fails if the gain is lost.
3. **The ball is touched ahead.** *What:* at 3 m/s or more, how often the ball is at his foot (within 0.5 m), how often over 0.8 m ahead, and how often over 2.2 m (never). *The threshold:* at his foot at least 10% of the time, over 0.8 m ahead at least 10% and now at most 30%, over 2.2 m under 1%. *Stage B:* at his foot 99% and ahead 0% (the ball was held at a fixed distance). *Now:* 50% and 12%. *Why these figures:* a jogging or running dribble has the ball between the feet and about a stride ahead (0.5 to 1 m), pushed further when he is running into space and less with an opponent close. The lower limit catches a return to the fixed ball. The new upper limit catches a ball that runs away from him, which would also break the contact audit. To be plain about it: I lowered this from 15% to 10% at the checkpoint because the build measured 11%, which is the kind of change John is wary of. The 15% had been a guess made before the carries were slowed to what a player can do with the ball, and I know of no firm figure from real football for it. What 10% does reliably is separate a ball that is touched ahead from Stage B's fixed one (0%). With the new 30% ceiling, the check now has a floor and a ceiling, and neither is the build's own figure.

### 8.4 Regression

All 46 suites pass from a clean copy of the branch (6 December 2026, after the last change). `test-movement.js` has 22 checks, with the revised running-with-the-ball check and the touch's upper limit. No other suite was changed at the closeout.

### 8.5 Status

C1 is ready for John to close. C2 does not begin until he has closed C1 and approved the C2 checkpoints proposed in `MATCHDAY-STAGE-C2-PROPOSAL.md`. No substitution work is authorised. Nothing is merged, deployed or tagged.


## John's message of 6 December 2026, 16:19 (C1 approved complete; C2a approved to begin), in his words

Thanks for completing the C1 closeout.

I've reviewed the latest build and I'm very happy with the improvements. The midfielder dribbling past an opponent looks especially good!

This is exactly the sort of natural football movement I wanted to see from C1.

**I formally approve C1 as complete.**

Please preserve commit `4cc3eca` as our completed C1 checkpoint.

### 1. C1 remaining points

I'm happy with the successful-dribble refinements and the improved balance between attackers beating opponents, being held up and being tackled.

I'm also satisfied with your explanation of the three movement-test thresholds and approve the revised checks.

Please retain the existing performance, tactical and contact thresholds.

The three remaining ball-contact exceptions should be addressed during C2a, as proposed.

I'm comfortable leaving the stopping-from-a-walk limitation in the backlog.

### 2. C2 checkpoints: Approved

I've reviewed the C2 proposal and agree with the four checkpoints and their order:

- **C2a:** Ball bounces, skids, deflections, chest and thigh control, and the remaining contact corrections.
- **C2b:** Ordinary throw-ins and long throws.
- **C2c:** Finishing, volleys, headers, diving headers and bicycle kicks.
- **C2d:** Goalkeeper punches, tips, smothering saves, spectacular reactions and the final C2 closeout.

Please also include the two additional goal celebrations, as detailed below, within whichever C2 checkpoint you consider most appropriate.

Please retain separate approval checkpoints for each, as we did successfully during Stage B.

For now, please begin C2a only.

### 3. Frequencies and variety

I'm happy with your proposed starting frequencies, subject to reviewing the measured results at the relevant checkpoints.

I particularly agree that spectacular football actions should remain relatively rare.

A bicycle kick, exceptional diving header or spectacular goalkeeper save should feel special when it happens.

I'm comfortable with the proposed maximum of one bicycle kick and two spectacular moments per match.

For ordinary throw-ins, please distinguish between how frequently they occur in a football match and how frequently we need to show them in our highlights.

I don't want to watch dozens of routine throw-ins during every match. They should contribute naturally to the passage of play, with particular emphasis on long throws or throw-ins that lead to interesting attacking opportunities.

Please retain the authoritative match record and existing shot budgets throughout.

### 4. Additional goal celebrations: Approved

On reflection, I'd like to include the two additional goal celebrations within C2.

Having watched a number of matches, I feel that the current goal celebrations look very similar each time.

I'd particularly like to see:

- **Knee-slide celebration towards the crowd:** The goalscorer runs towards the supporters before sliding on his knees, celebrating with his arms outstretched or raised, with teammates following him.
- **High fives between players:** The goalscorer and nearby teammates approach each other and celebrate with natural high fives.

Please retain the existing celebrations and introduce these as additional variations rather than replacements.

I'd also like the celebrations to reflect the circumstances and importance of the goal where possible.

For example:

- A routine goal might result in a simple high five or teammates congratulating the scorer.
- A spectacular goal might result in a more expressive celebration.
- A late equaliser or winning goal might result in the scorer running towards the crowd, sliding on his knees and being joined by his teammates.
- A consolation goal when a team is losing heavily might result in a much more subdued reaction.

I'd like to see variation in how teammates approach the goalscorer, rather than everyone following exactly the same movements every time.

Please ensure the camera captures the celebration naturally and that the crowd reactions complement what's happening on the pitch.

For the knee slide, please ensure the player remains properly grounded and doesn't appear to float or glide unnaturally. For high fives, please ensure the players' hand movements and timing align convincingly.

Both celebrations should use our existing locked Blender D2 model and reusable animation workflow.

I think these additions will add greater depth, emotion and personality to the matchday experience without significantly expanding the scope of C2.

### 5. C2a: Approved to begin

I'm particularly looking forward to seeing more natural interaction between the players and the ball.

Please focus on:

- Natural ball bounces and skids.
- The ball losing speed naturally after landing.
- Convincing deflections off players.
- Players controlling dropping balls with their chest or thigh.
- Natural transitions from controlling the ball into passing, dribbling or shooting.
- Correct ball contact and the resolution of the three outstanding contact exceptions.

I'd like these improvements to enhance ordinary football throughout a match, rather than simply appear as isolated scripted sequences.

Please ensure the ball's movement and the player's reactions remain consistent with each other.

### 6. Developer-only action review

I approve the proposed Review actions feature, including the development-only rare-incident trigger.

This will be particularly useful when reviewing bicycle kicks, diving headers, spectacular saves and the additional goal celebrations later in C2.

Please ensure these reviews continue to operate independently of my actual saved game and that the rare-incident triggers cannot appear in release builds.

There is no need to produce video recordings.

### 7. Performance and safeguards

Please continue monitoring the animation setup time and the difference in pass length between Short and Direct teams, as both are relatively close to their existing limits.

Please retain the existing thresholds rather than adjusting them to accommodate new features.

Continue using our locked Blender D2 model and reusable animation workflow, together with all our existing safeguards around official results, statistics, tactical presentation, ball contact, mobile performance, memory consumption, offline functionality, saved games and hot-seat play.

### 8. Next checkpoint

Please provide a playable offline preview for my Galaxy, together with the relevant measurements, visual audit and full regression results.

**Please stop at the C2a checkpoint for my review before beginning C2b.**

Our agreed development order remains C2, followed by the detailed Stage S implementation plan for planned and half-time substitutions, then Stage D.

No substitution implementation is authorised at this stage.

As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

I'm really pleased with how the game is progressing, particularly the improvements to normal attacking play and dribbling.

I'm looking forward to seeing greater variety in the football actions, as well as more emotion and personality in the players' reactions and celebrations.

Please proceed with C2a.
