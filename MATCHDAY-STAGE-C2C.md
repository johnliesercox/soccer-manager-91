# Milestone 4, Stage C2c: finishes and headers

**Stage C2c is complete: formally approved by John on 7 December 2026 at 10:08. Commit `359cba9` is the completed C2c checkpoint.** He kept the clearance correction and accepted the 56/56 shoot-out tie temporarily, asking for a larger-sample measure of save variety, fitted to the circumstances of each shot, to be proposed at C2d; asked for a brief look at why no bicycle kick scored in 2,000 matches, with no frequency change unless the findings justify one; kept the camera exception for Stage D, to be monitored; kept the kick contacts as defects to be resolved in C2d across three samples before C2 closes; and approved C2d to begin (goalkeeping, the knee slide and high fives, Review actions, then the final C2 checkpoint). His message is at the end of this report.

Prepared 7 December 2026 for John's review. **This is the C2c checkpoint: C2d does not begin until John has reviewed it.** No substitution work is authorised. Nothing is merged into `main`, deployed or tagged. The work is on `milestone-4-matchday`, after the completed C2b checkpoint `f75d910`, which stays where it is. John's message approving C2b and C2c (6 December 2026, 22:17) is recorded in his words at the end of `MATCHDAY-STAGE-C2B.md`. Build `1.8.0-matchday3k`.

## 1. In short

* **Every shot of open play is now struck in a way that fits what is around it**: where the ball comes from and at what height, where the shooter is, which way it goes and where the keeper is. Placed side-foot finishes most often (6.5 a match), powerful strikes from range next (4.8), a chip now and then (0.28 a match).
* **Headers:** a flick on when the ball's line turns under 25 degrees, a glancing header off the side of the head under 60, a header proper otherwise; about a quarter of headers are glanced or flicked. **Diving headers** where a cross or pass comes in low within 13 m: one match in 8.5.
* **Overhead and bicycle kicks** on a recorded volley within 16 m from a ball coming across the shooter at chest-to-head height: about one match in 24; as a goal, about one match in 170. Never more than one in a match, and never more than two spectacular moments in a match.
* **Into the strike and out of it:** the diving header and the overhead kick have their own take-off, contact, landing and getting up; the man stays down for a moment and gets up before play, or a celebration, takes him on. The chip has a keeper who has come out to meet a man through on goal.
* **The record is untouched:** every event is the same, at the same second, by the same man, with the same technique and outcome. Only how a shot is struck is added (and the height a diving header or an overhead kick is met at). A bicycle kick is drawn only for a recorded volley, a diving header only for a recorded header, a chip, placed or powerful shot only for a recorded kick.
* **Review actions** has all nine finishes, each with a goal, a save or a miss to choose, and the **development-only rare-incident trigger** for the chip, the diving header and the overhead kick.
* **The C2b closeout points are done:** long throws are fewer (0.83 a match, never more than three, 45% of matches with none, a third of them part of an attacking chance); the contact audit measures the Blender D2 players by default and names its style in every report; the definition of a pass in the Short and Direct measure is written down.
* **The targeted optimisation is in:** the scene build is about 25 ms quicker, with the pictures identical, so C2c's extra work still leaves the build quicker than at the C2b checkpoint (360 to 366 ms against 383 to 394 ms, alternating runs).
* **Open, as agreed or for John:** the camera exception on the largest desktop screen (now 99.3%, the same corner); the rare kick contacts (for C2d); and one shoot-out sample check that now ties (section 6).

## 2. What was built

**How each shot is struck (`timeline.js`, `finishes`).** After the timeline is built, each shot of open play (not a free kick, a penalty or a shoot-out kick) is looked at with the ball that came to the shooter (the delivery: the event ending where the shot starts, within a second and a half). From the delivery and the shot it is decided how the shot is struck:

| Recorded | Finish | When |
|---|---|---|
| Header | Diving header | Within 13 m, from a cross or a pass; then the ball comes in low (0.5 to 0.75 m) and he is met diving. 17% of such headers |
| Header | Flick on | The ball's line turns under 25 degrees (it carries on past him) |
| Header | Glancing header | It turns 25 to 60 degrees (off the side of the head) |
| Header | Header | Otherwise |
| Volley | Overhead kick | Within 16 m, the ball coming across him (70 degrees or more): it is met at 1.45 to 1.75 m. 20% of such volleys; for a volley the record makes a goal, a third of that, as an overhead kick goes in less often |
| Volley | Bicycle kick | The same, when the ball comes from the goal side of him (115 degrees or more) |
| Volley | Volley | Otherwise |
| Kick, first-time | Chip | A man through on goal (a pass to him, 11 to 20 m out, in front of the goal), for a shot that goes in, over, wide or onto the bar: 22% of them |
| Kick, first-time | Powerful | From 24 m or more; four in ten from 16 to 24 m; a quarter of first-time shots from 12 to 16 m |
| Kick, first-time | Placed | Otherwise: side-foot, as most finishes are |

Each choice draws from numbers of its own (seeded by the match and the event), so nothing else in the match moves. A spectacular finish needs its circumstances; the share of them that become one is fixed. It is never chosen because none has been seen lately. At most two spectacular moments a match (a diving header or an overhead kick), and one overhead kick.

**The pictures of it (`scene.js`, `interactions.js`, `iso-actors.js`).** Each finish has its own action, stance and timing, set from its contact picture so that the striking part meets the ball:

* *Placed:* the side-foot kicking pictures. *Powerful:* the shooting pictures, as before.
* *Chip:* its own three pictures (the plant, the foot under the ball leaning back, a short high follow-through); the ball rises some three metres and drops. The keeper comes out to meet the man through on goal (about six metres off his line by the strike) and, when it goes in or onto the bar, knows it.
* *Glance and flick:* the header's pictures with the head turned, facing the ball as it comes, standing on the far side of it from where it was played.
* *Diving header:* the take-off (0.4 s before), flat out in the air at the contact, down on his chest (he goes on 0.8 m), then up (the game's getting-up pictures), 1.5 s in all. A low cross is driven in flatter.
* *Overhead kick:* facing away from where the ball goes; the take-off, on his back in the air with the kicking leg up at the contact, coming down, landed, then up, 2.1 s in all.
* A scorer who is down celebrates once he is up; a shooter who missed shows his dismay once he is up.

**The pictures (Blender D2, checkpoint 9).** Four poses under the lock `58a929fcc820`, scripts and reference pictures unchanged: `chip` (3 frames), `glance` (3), `divehead` (3), `bicycle` (4). The library is now 954 rows and 22,896 pictures; the three sheets 5.09 MB (3.10, 1.29 and 0.69 MB) against 4.65 MB at C2b. The library audit has 300 new findings, all in the diving header, the overhead kick and the glancing header, all of the same cause: a body lying or upside down shows less shirt and more sock than a standing man, the face is hidden from some headings, and the lowest pixel of a man flat on the ground is lower on the screen than a standing man's feet ("he sinks", 12 to 14 pixels against 11 at 16 px). None is a fault in the figure.

**Review actions.** Nine new kinds: a first-time shot, a volley, a placed finish, a powerful shot, a chip, a glancing header, a flicked header, a diving header, an overhead or bicycle kick, each with "What came of it": any, a goal, saved, or missed or blocked. For the chip, the diving header and the overhead kick, the **rare-incident trigger** (on by default, can be switched off to leave it to chance): every shot in the friendly whose circumstances allow that finish is struck that way, so a bicycle kick that scores, is saved or misses can be found in a few friendlies. It works only in a development build, and only for the review friendly itself (its own match id carries the request); it can never touch a real match or the save, and a release build has neither the screen nor the trigger. The natural frequencies below are measured without it.

**The switch.** `Matchday.STYLE.c2c = false` draws the shots as at C2b. `tools/c1-off-fingerprint.js <site> c2coff` checks that the viewer is then exactly C2b's closeout (`tools/reference/c2c-off-fingerprint.json`, from commit `7b9136d`). One correction made at C2c to the play between the recorded moments has its own switch, `c2fix` (section 6).

## 3. The C2b closeout points (John, 22:17)

* **Long throws** (commit `9b6e690`): 0.83 a match over 240 matches (2.5 at C2b), never more than three (nine at C2b), 107 of 240 matches with none, 31% of them part of a cross chance the match was already making; long throws making a chance 0.08 a match, each one a chance the match had. No shot, chance or goal is added. Throw-ins in all still about 19 a match.
* **Contact reports name their style.** `tools/ball-audit.js` now measures the Blender D2 players by default ("the primary reference") and the painted players only on request; every report and its file say which. The tests audit both.
* **The Short and Direct measure** has its definition written in `tools/highlight-style.js`: a pass is a PASS or CROSS of the illustrative play played with the feet, from where it is struck to where it is aimed, averaged over the sides that played the style; a throw-in is not a pass.
* **The kick contacts** stay open defects, not a baseline (section 4).
* **The camera** is unchanged, its threshold and test unchanged, the patch kept in `tools/proposals/` unapplied.

## 4. Measured

**How often** (2,000 matches, seed 2026, without the trigger):

| | A match | One match in | Goals | Matches with one |
|---|---|---|---|---|
| Placed finishes | 6.5 | | 2,187 | |
| Powerful shots | 4.8 | | 1,092 | |
| Chips | 0.28 | 3.6 | 253 (one match in 8) | |
| Glancing headers | 0.13 | | 156 | |
| Flicked headers | 0.05 | | 71 | |
| Diving headers | 0.118 | 8.5 | 150 | 221 of 2,000 |
| Overhead and bicycle kicks | 0.042 | 24 | 12 (one in 167) | 84 of 2,000; most in a match 1 |
| (of which bicycle kicks) | 0.014 | 71 | 0 | |
| Spectacular moments | 0.16 | | | most in a match 2 |

Against the agreed starting points: placed most often, powerful next, a chip now and then and mostly when the keeper is off his line (here, always: he has come out to meet the man); glancing and flicked headers a share of the headers (23%); diving headers about one in 8 to 10 matches (8.5); overhead kicks attempted about one in 20 (24), a goal one in 100 or rarer (167). First-time shots and volleys are as the record has them, drawn with the new finishes.

**The highlights:** 11.73 a match against 11.73 at C2b, and the programme's length 95.5 s against 95.5 s, over the same 240 matches. C2c changes how moments are drawn, not which are shown.

**Ball contacts**, `tools/ball-audit.js --matches 80`, tolerances unchanged. **Players measured: Blender D2, the primary reference** (seed 1991):

| | Contacts | Median | 95th percentile | Worst | Tolerance |
|---|---|---|---|---|---|
| Kicks (with placed finishes) | 66,115 | 0.21 m | 0.26 m | 1.99 m (two over) | 0.60 m |
| Chip (new) | 15 | 0.18 m | 0.19 m | 0.19 m | 0.60 m (a kick's) |
| Glancing and flicked headers (new) | 16 | 0.09 m | 0.17 m | 0.17 m | 0.55 m (a header's) |
| Diving header (new) | 15 | 0.01 m | 0.20 m | 0.20 m | 0.55 m (a header's) |
| Headers, volleys, catches, parries, blocks, chest, thigh, deflections, throws | 3,600 | | | all within | as before |

The overhead kick is too rare to appear in 80 matches; with the trigger (12 matches, Blender D2) every one is within (0.17 m median, 0.24 m worst, against a volley's 0.60 m), as are the diving header and the chip. **Players measured: painted (the comparison style):** every class within its tolerance except the same two kicks; the painted library has no pictures for the diving header and the overhead kick, which are measured with the Blender players only.

**The kick contacts over tolerance (open defects, for C2d):** on seed 1991, 2 of 66,115 kicks (0.64 m and 1.99 m); on seed 1992, 4 of 66,198 (0.73 to 5.43 m), against 8 at C2b on that sample. They are the late touches after a quick turnover or a long pass found at C2b; the samples moved as the long throws changed, so the particular ones differ. John asked for them to be resolved across both samples and a third, independent one before C2 closes; that is in C2d, with the reason C2b had more of them than C2a on the second sample.

**Tactics as drawn:** a pass 16.9 / 19.5 / 24.5 m (Short / Mixed / Direct) over 2,410 matches, a difference of 7.6 m against the 7.5 m minimum (`test-style.js`), as at C2b.

**Performance and memory**, the thresholds unchanged:

| | C2b checkpoint | C2c | Limit |
|---|---|---|---|
| Building a match's scene (`test-phase25.js`, clean copy, alternating runs on a quiet machine) | 383, 392, 394 ms | 360, 363, 366 ms | under 400 ms |
| The same, warmed up, 20 matches (`tools/scene-profile.js`) | 380 ms | 346 ms | |
| Frames slower than 30 a second, phone stand-in slowed six times (two runs) | 0.23% and 0.14% | 0.20% and 0.14% | under 1% |
| Drawing a frame, 95th percentile | 9 ms | 9.1 to 9.2 ms | |
| Player pictures kept ready | 23.3 MB | 24.4 MB | |
| The sheets' copies held in memory | 22.4 MB | 25.1 MB | |
| The page | 10.95 MB | 11.73 MB | |

Slowed six times: a 20-kick shoot-out has no frame slower than 30 a second (worst 67 ms); a penalty two frames of 50 ms in a thousand (none at C2b); Review actions plays an overhead kick, a diving header and a chip with one or two frames of 50 to 67 ms each, as the new pictures are first drawn. The default build plays offline, saves and continues, and continues a painted build's game unaltered in format 4 (`verify-build.js`).

## 5. The targeted optimisation (John, 22:17)

Commit `7b9136d`, on its own. Within one step of the planner (a quarter second of match time), each man's role and his place in his side's shape were worked out several times over; each is now worked out once a step and remembered, stamped with the step's time so that nothing from another step is used, and the step's role table is looked up once rather than for each man. The planner's frequency is unchanged and nothing it decides is changed. Not done: a remembered answer for where the ball is within a step was tried and taken out again, as the path builder can move a pass's target during a step and an older answer could then be wrong.

* **The pictures are identical:** `tools/scene-fingerprint.js` (new) records every player's place, speed, facing, action and its phase, and the ball, every quarter second of every match, to six decimals, with C2 on and off. Before and after are the same on 20 matches (two sets, 40 scenes).
* **The saving**, warmed up, 20 matches, best of three, three alternating runs each: 333, 333 and 330 ms before; 310, 320 and 303 ms after: about 25 ms (7%). The planner: 199 ms a match before, 171 to 175 ms after.
* The player-separation saving (a grid instead of every pair) is still available if more is needed; it is not done.

## 6. The visual audit and regression

**Pictures.** Review actions on a phone-sized page: `c2c-bicycle-strip.png` (the take-off, on his back in the air at the contact, landed, the keeper diving), `c2c-diving-strip.png` (the take-off, flat out at the contact, down on his chest, getting up), `c2c-chip-strip.png` (the keeper out, the ball lifted over him), `c2c-glance-strip.png`, `c2c-flick-strip.png`, `c2c-placed-strip.png` and `c2c-powerful-strip.png`. The first frame of each new pose was checked in all eight headings in the reference renders before the sheets were built.

**Regression**, from a clean copy of the branch: **47 of the 49 suites pass. Two do not:**

* **`test-camera.js`: the accepted camera exception** (John, 22:17, for Stage D): on the largest desktop screen the ball is in view in 99.3% of frames against 99.5% (99.4% at C2b). The frames are the same kind: the ball near the right-hand goal line on the near side at the wider scale. One more highlight of the audit's dozen ends there, as the play in it has moved. The limit and the test are unchanged.
* **`test-shootout.js`: one sample check now ties.** "Saves are not all alike" asks for more saves of other kinds than full-length dives in 60 matches: 56 and 56 (56 and 57 at the C2b closeout). It moved because of the correction to clearances below, which changes the play in two of those matches (one full-length dive goes, another save becomes one). The saves are as varied as before; the check is a fixed sample's count, and I have not changed it. **For John: keep the correction (and accept the tie), or take the correction out.**

**The correction (`STYLE.c2fix`).** The highlight suite found, in a match of its sample, a clearance from midfield landing on the other side's byline, the man it reached then drawn shooting from the line itself, blocked at no distance. It had been there all along; the long-throw change moved it into the sample. A clearance from midfield now lands short of the goal line (at least 10% of the pitch's length from it). It is on with C2 and off with `c2c` for the comparison with C2b.

* **New:** `test-finish.js` (35 checks: presentation only; every finish as its circumstances allow, and each only for its recorded technique; the frequencies over 1,000 matches without the trigger; the take-off, contact, landing and getting up, with no sliding while down and the overhead kick with his back to goal; the contacts in both styles with and without the trigger; the pictures; Review actions and the trigger). `tools/scene-fingerprint.js`, `tools/reference/c2c-off-fingerprint.json`.
* **Changed, to know the new finishes** (no limit was loosened): `test-phase25.js` (the new actions; a strike can be one of them), `test-locomotion.js` (a diving header carries him on as he lands; the chip and the glance are strikes), `test-highlights.js` (a diving header is met low and an overhead kick high; a glance, a flick, a placed finish and a chip are the header's and the shot's actions), `test-throw.js` (the long-throw limits of 22:17), `test-ball.js` (both styles named).

## 7. Limits and what is a little worse

* **The page is bigger:** 11.73 MB against 10.95 MB at C2b, the new pictures; pictures kept ready 24.4 MB against 23.3 MB, the sheets' copies 25.1 MB against 22.4 MB.
* **A diving header starts from where the planner has put him,** often nearly still: he takes off rather than running in at speed. A run-in was tried and taken out, as it made him late to the ball (contacts 0.5 to 1 m off).
* **An overhead kick and a bicycle kick share one set of pictures,** drawn with his back to where the ball goes.
* **No bicycle kick scored** in 2,000 matches (12 overhead kicks did); at about one in 71 matches for an attempt and one in three of those on target, a scored bicycle kick is one in several hundred matches. Review actions with the trigger finds them.
* **Stopping from a walk** is unchanged, in the backlog as John agreed.

## 8. Next

C2d (goalkeeping: punches, tips, smothering saves and spectacular reactions; the knee slide towards the crowd and high fives; the C2 closeout, including the kick contacts across three samples) waits for John's review of this checkpoint. Then the detailed Stage S plan, Stage S and Stage D.

## John's message of 7 December 2026, 10:08 (C2c approved complete; C2d approved to begin), in his words

Thanks for completing C2c.

I've reviewed the new animations and the graphics look great!

I'm very pleased with the additional finishing techniques, particularly the variety we're introducing through chips, headers, volleys and spectacular finishes.

**I formally approve C2c as complete, with the agreed outstanding issues retained for C2d and Stage D.**

Please preserve commit `359cba9` as our completed C2c checkpoint.

### 1. C2b corrections and optimisation: Approved

I'm happy with the revised long-throw frequency and the improved balance between routine defensive outcomes and genuine attacking opportunities.

Please retain the current overall throw-in frequency and maximum of three long throws per match.

I'm also pleased with the targeted performance optimisation, particularly that you've achieved measurable savings without changing player movement or reducing the frequency of player intelligence calculations.

There is no need to undertake further optimisation at this stage unless we encounter another performance issue.

Please retain all existing performance and tactical thresholds.

### 2. Clearance correction and goalkeeper-save test

Please retain the clearance correction.

I don't want to reintroduce an unrealistic football sequence simply to satisfy a test that previously passed by a single save.

I'm comfortable accepting the 56/56 tie temporarily.

However, as C2d specifically focuses on goalkeeper actions, I'd like you to reassess this test during that checkpoint.

Please use a larger sample and recommend a meaningful way of measuring goalkeeper-save variety, ensuring the type of save is appropriate to the circumstances of the shot.

I don't want the test simply changed from requiring a majority to allowing a tie.

Please bring me the proposed revised measurement and results for approval.

### 3. Finishing frequencies

I'm happy with the overall frequencies of the new finishing techniques.

I particularly agree that spectacular finishes should only occur when the circumstances make them believable.

I did notice that no bicycle kick specifically resulted in a goal across the 2,000-match sample, although 12 overhead kicks did.

Please briefly investigate whether this is simply a consequence of the small number of eligible bicycle kick attempts or whether there is something in the selection logic making bicycle kick goals disproportionately unlikely.

There is no need to change the frequencies unless the findings justify it.

I don't want artificial goals or spectacular incidents introduced simply to meet a statistical target.

I'm comfortable accepting the shared overhead and bicycle kick animation and the current limitation with diving headers starting from a relatively stationary position.

There is no need to create further finishing animations at this stage.

### 4. Remaining camera and contact issues

Please retain the existing desktop camera exception for Stage D, with the threshold and test unchanged.

However, please continue monitoring it to ensure the issue does not deteriorate substantially.

The remaining kick-contact defects must be addressed during C2d before we formally close C2.

Although they are extremely rare, I noticed that one of the exceptions involved the ball being 5.43 metres from the player, which would be quite noticeable if it occurred during a highlight.

Please complete the previously agreed investigation across both existing samples and a third independent sample.

Retain the existing contact tolerances, with Blender D2 as the primary reference, and ensure the corrections don't introduce new movement, timing or contact problems.

### 5. C2d: Goalkeeping improvements: Approved to begin

Please proceed with C2d, following our previously agreed scope.

I'm particularly looking forward to seeing:

- Goalkeepers punching crosses clear.
- Fingertip saves over the crossbar and around the post.
- Goalkeepers smothering the ball at an attacker's feet.
- Natural scrambling and recovery movements.
- Spectacular saves where appropriate.

Please make use of our existing full-length dive, shorter dives, catches and parries wherever possible.

I'd like the goalkeeper's choice of action to reflect the height, speed and direction of the ball, his positioning and the surrounding players.

I don't want spectacular saves to become routine or ordinary catches replaced unnecessarily.

Please retain the agreed frequencies and limits on spectacular moments across the entire match, including the finishes introduced in C2c.

All outcomes must remain consistent with the authoritative match record, without inventing additional goals, shots or scoring opportunities.

### 6. Goal celebrations

Please include our two previously agreed celebration improvements:

- The goalscorer running towards the crowd and sliding on his knees, with teammates joining him.
- Natural high fives between teammates.

Please reuse and enhance our existing knee-slide animation where possible.

I'd like these additions to provide greater variety alongside the existing celebrations, with relatively simple selection based on the circumstances and importance of the goal.

Please pay attention to player coordination, hand contact, grounded knee slides, camera positioning and crowd reactions.

I don't want to introduce an unnecessarily complicated celebration system or expand the scope beyond the agreed additions.

### 7. Developer-only review

Please extend Review actions to include the new goalkeeper actions and both additional celebrations.

I'm happy with how the rare-incident trigger has been implemented and would like it retained for reviewing spectacular saves where appropriate.

Please continue measuring natural frequencies independently of the trigger.

There is no need to produce video recordings.

### 8. Final C2 checkpoint

Please provide a playable offline preview for my Galaxy, together with:

- Frequency measurements for the new goalkeeper actions and celebrations.
- Visual and ball-contact audits.
- The resolution of the outstanding kick-contact defects.
- The proposed goalkeeper-save variety measurement.
- Performance and memory measurements.
- Full regression results.
- A final C2 report documenting the completed scope and remaining limitations.

Please retain our existing locked Blender D2 model and all safeguards around official results, statistics, tactical presentation, performance, saved games, offline functionality and hot-seat play.

**Please stop at the C2d checkpoint for my review before formally closing C2.**

Following C2, our next step is the detailed Stage S implementation plan for pre-planned and half-time substitutions, including player fatigue.

No substitution implementation is authorised at this stage.

Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

I'm very pleased with the new animations and the greater variety we're now seeing in the football.

Please proceed with C2d.
