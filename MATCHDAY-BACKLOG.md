# Soccer Manager '91: match-picture backlog

Opened 21 November 2026, at John's approval of Stage A of tactics slice 3. Things known about the match pictures that are **not being worked on**, kept here so that a later, deliberate piece of work can pick them up. Nothing here affects a result: the engine decides every score, scorer and card, and the pictures only illustrate them.

**John's decision, 26 November 2026, at his approval of Stage B and of the tactics milestone as complete:** everything on this list stays here. It goes out with 1.8.0 as it is, and is to be looked at again "as targeted improvements in a future maintenance milestone rather than reopening the matchday development now". He also asked that the approved pictures be kept as they are and not changed simply to improve a measured figure: the 4.7 m by which a pressing side's lines move, the 5 m from which a High press runs at the man on the ball, and the 38% of the pitch a Low press leaves alone all stay. No item here is authorised for work.

The artwork has its own list (`ARTWORK-BACKLOG.md`).

**7 December 2026: Stage C2 is complete** (John, 16:00; commit `b53c081` is the completed C2 visual checkpoint). C2's items below stay as recorded. From now on, minor visual issues found during Stages S and D go to the Stage Q backlog (`STAGE-Q-BACKLOG.md`) rather than interrupting the work, and Stage Q will sweep this list too. The save-variety measure approved by John to replace the shoot-out suite's general count of full-length dives is described in `MATCHDAY-STAGE-C2D.md`, sections 5 and 10.

## 1. Three old blemishes in the play between the official moments

> **Milestone 4, Stage A2 (30 November 2026), at John's instruction: items A and B below are cured, and so is the corner taker drawn metres from the ball** (the first of the "two more rarities" under the table). Counted over 8,320 matches with the default plan on both sides before and after: corners never taken 37 of 14,597 before, none of 14,560 after; goal kicks lost in the second they were placed 8 before, none after; corners with the taker more than three metres from the ball when given 5 of 2,652 before, none of 2,646 after. The cures are in `src/matchday/timeline.js` under one switch (`MD.STYLE.cures`), `tools/defect-audit.js` counts all three, and `test-restarts.js` and `test-highlights.js` now hold A and B at none. The baselines were handled as section 4 asks: see `MATCHDAY-STAGE-A2.md`. **Still open:** item C (a woodwork strike with no rebound) and the ball not quite at a kicker's feet before a kick. Neither was in the Stage A2 list.

All three are in the 1.7.0 and 1.7.1 pictures. They came to light on 20 November 2026 when Stage A drew almost every match differently and fixed test samples held them for the first time. John's decision, 21 November: **backlog for now.** They were not cured in the tactics milestone because curing them changes matches played with the default plan, which that milestone had to leave exactly as they were. Whoever cures them must expect the identity test (`test-style.js`, part 1) and the 1.7.1 reference frames to need a new, agreed baseline.

| | What is seen | How often (measured with no lean) | Where it comes from |
|---|---|---|---|
| A | A corner is given in the last few seconds of a half and never taken: the whistle goes first, and the next thing the ball does is the kick-off. | 8 of 3,651 corners, about 1 in 450 | `src/matchday/timeline.js`: a spell may award a corner up to its own end, and the scheduler starts no further spell with under 8 seconds left in the half. |
| B | A goal kick is placed, and in the same second the keeper is drawn a few metres off his spot losing the ball. It happens when a booking is due a few seconds later. | 16 of 30,712 matches, about 1 in 1,900 | The scheduler's card branch: a spell begun from a held goal kick with 4 to 4.5 seconds in hand plays no pass, "dribbles" and is tackled. |
| C | A shot hits the post or bar and no rebound is drawn: the keeper simply has the ball. It happens when there is no time left for the rebound before the next official moment. | 1 of 10,045 woodwork strikes | `shoot()`: "no time for that and the keeper gathers it". |

How the tests treat them today: `test-restarts.js` (A), `test-highlights.js` (B and C) count each apart from its rule and hold it rare. Each file has a note at the place.

Two more rarities of the same kind turned up in the Stage A style sweep and are also old: a man named to take a corner who has to cross the pitch to reach it and is drawn metres from the ball when it is given (once in 128 matches with no lean, by 13 m), and the ball not quite at a kicker's feet before a kick (one sample of seven with no lean). Both are the same root: a man is judged able to reach a spot at a flat 7 metres a second (`reachable` in `timeline.js`), which he cannot always do as drawn.

## 2. Left as they are, from Stage A (John, 21 November 2026; confirmed for 1.8.0 on 26 November)

These are decisions, not faults. They were looked at again when 1.8.0 was prepared, and John confirmed on 26 November that they go out as they are.

* **Two objectives missed by a little, accepted for now:** the pass of a Direct side is 7.8 m longer than a Short side's (objective 8), and a Shoot on sight side takes 19 points more of its shots from outside the area than a Work it in side (objective 20). Reasons in `TACTICS-SLICE-3-STAGE-A.md`, section 6.
* **The phone camera, left for now.** On the 360 px phone, both posts are in view at 94.0% of shots when both sides Work it in, against 96.7% for the default plan (limit 95%). The options were: leave, turn Work it in down a little, or the separate camera work of `TACTICS-SLICE-3-PROPOSAL.md`, section 7.
* **Two things measurably a little worse with the lean:** a player's sharpest burst of acceleration (up to 14.2 m/s2 on some samples against a limit of 13.0), and about one more player picture to make in the first frames after a cut (5.1 against 4.3).

## 3. From Stage B (the side without the ball), left as they are (John, 26 November 2026)

What the pictures do not do. These are limits of what was built, not faults:

* **A high line leaves space behind it, and the pictures do not punish it.** The engine does, in the result. John watched it and approved it as it is.
* **The side with the ball does not change shape for the other side's pressing.** A team facing a High press does not, for instance, drop a midfielder to help.
* **Mentality does not lean in the pictures.** Passing, pressing and shooting do. Mentality acts in the result only.

What the fixed test samples object to when every match is forced to one pressing pair. The 25 suites pass as the game plays; these appear only when a suite's own sample matches are forced to High or Low pressing on both sides, which the game does not do. The last row is the exception: it is a check of the soak audit, and it can object as the game plays:

| Objection | Forced to | What it is |
|---|---|---|
| A corner not followed to its outcome | High against Low | Item A above. The same on the Stage A code. |
| A woodwork strike with no rebound, and a shooter who does not react to one | Low against High, Low against Low | Item C above. The same on the Stage A code. |
| A burst of acceleration of 13.3 m/s2 against a limit of 13.0 | High against High | The same on the Stage A code, in the same match. It is the acceleration item of section 2. |
| Fewer player pictures ready at a cut than the test wants | High against Low, Low against High, Low against Low | The same on the Stage A code for the first two. For Low against Low it is the suite's one sample match: over eight matches Stage B makes slightly fewer pictures after a cut than Stage A did (4.1 against 4.4). |
| "The picture after a paused tap is complete" | Low against Low | The test's rule of thumb, not the picture. It counts colours at 120 points and wants more than four; its one paused moment under Low against Low shows a lone man on open grass and the count is exactly four. The picture is complete. If the touch test is ever reworked, this rule wants a better measure. |
| "Painted art never arrives: the match is still shown" (the soak audit, not a suite) | As the game plays, once in five runs on the 1.8.0 candidate | The same rule of thumb. This check stops the painted art from loading on purpose, then counts colours at 192 points of the picture. One run looked at the darkest instant of the fade that follows a jump to the next highlight, when every point is black; the screenshot a moment later shows the match drawn. The check plays a different match each run. John, 26 November: a limitation of the test and not of the game; improve the test when convenient and do not change the approved game for it. **Done on the training branch (`tools/soak-audit.js`): a look that sees too few colours looks again, up to three times; a truly blank stage still fails.** The frozen 1.8.0 candidate keeps the tool as it was. |

The phone camera after Stage B is no worse than after Stage A on any figure (`TACTICS-SLICE-3-STAGE-B.md`, section 4), so the camera item of section 2 is unchanged: both posts are in view at 94.7 to 95.4% of shots under forced pressing on the 360 px phone, against a limit of 95%.

## 3a. Found at Milestone 4, Stage A2, and cured at its closeout (1 December 2026)

**Cured.** John asked for it on 1 December, for all four stands and their joins with the corners. Only a stand's people rise now, and never over what stands in front of them; `tools/crowd-rise-audit.js` and `test-crowd-rise.js` check the whole ground. `MATCHDAY-STAGE-A2.md`, section 14. The entry is kept below as it was written.

| What is seen | How often | Where it comes from |
|---|---|---|
| While the crowd rises for a goal, a dark block can show for a moment in a stand, at the seam between two of its sections: a grey stepped one in the end terrace on the left of the picture, and a larger dark one in the main stand. It is the cut end of one section's painting, lifted with its crowd and drawn over the next section, which is not lifted at that instant. | In the celebration of a goal, for a fraction of a second at a time, wherever such a seam is in view. It is pixel for pixel the same on the Milestone 3 build (pictures of both builds were compared at the same instant). I saw it in those two stands; the other two are drawn the same way and I have not checked them. | `paintedRun` in `src/matchday/renderers/iso-stadium.js`: a section that is not lifted is not drawn again, so it cannot cover its neighbour's lifted end. The cure is small (draw the unlifted bands of the next section over it) and costs a little more drawing during a celebration, so it should be measured on a phone. |

It was not in the Stage A2 list, so it was recorded and not cured at the checkpoint.

**Also found and cured at the closeout (1 and 2 December 2026), each raised by John from the preview.** The join of corner A and the left-hand end did not meet: three stands were drawn a little squeezed, and every stand is now drawn at its true size. The crowd looked tucked under the advertising boards: the boards were drawn over the near terrace's front row, and now stand 1.2 m nearer the pitch, behind that row. `MATCHDAY-STAGE-A2.md`, sections 14.4 and 14.5.

## 3b. Recorded for Milestone 4, Stage C1 (player movement, acceleration and changes of direction), by John's decisions of 3 and 4 December 2026

These are about how the players move, in the Blender player library (style D). They are not defects to cure now: John has said each is for Stage C1.

| What | Measured | John's decision |
|---|---|---|
| Stopping from a walk is a little less smooth than in the painted library | The feet jump 0.17 m in the one frame, against 0.09 m painted (`tools/foot-slip.js --style D`, checkpoint 1). The new walk has a longer step and a man stops wherever he is in it | 4 December: "I'm comfortable with the slightly less smooth transitions when slowing to a walk or stopping for now. Please record these for consideration during Stage C1" |
| Slowing from a run to a walk, the same | 0.17 m against 0.11 m painted | The same |
| A man going into a ball action from a walk or a run | He takes the action's first picture wherever his stride is: 0.28 m from a walk and 0.40 m from a run in the Blender style, 0.24 m and 0.43 m painted (checkpoint 2). The action's own pictures are the game's and its ball contact is exact, so the way in cannot be chosen without touching when the ball is played | Recorded at checkpoint 2 for the same stage |
| Sprint starts are rare | About one a minute of play: players in these matches jog at about 3.4 m/s for two thirds of their moving time and are seldom faster | 3 December: revisit in Stage C1, no change to movement now. 4 December: "The frequency of sprinting and acceleration can remain as it is until Stage C1" |
| Sprinting slides more than jogging | 0.78 m a metre against 0.32 m jogging: the run's stride is cut for a jog, and a sprint covers more ground in each | For Stage C1 with the above |
| Acceleration and changes of direction | Not measured yet | 4 December, 12:24: to be retained in the Stage C1 backlog with the above. "I'd prefer to address these together when we're focusing on more sophisticated football movement and dribbling" |

**At the C1 checkpoint (6 December 2026)**, measured in `MATCHDAY-STAGE-C1.md`, section 3:

| What | Where it stands at C1 |
|---|---|
| Stopping from a walk; slowing from a run to a walk | Unchanged (the feet jump 0.17 m). Still open: a man stops wherever he is in his step, and choosing the step would move the moment he stops |
| Going into a ball action from a walk or a run | From a run (a stride) 0.35 m against 0.43 m at Stage B; from a walk 0.28 m, as before. Partly improved |
| Sprint starts are rare | Addressed: 3.8 sprints a minute against 0.14, running and sprinting 4.5% of the time against 0.3% |
| Sprinting slides more than jogging | Addressed: a new ten-frame sprint; 0.53 m a metre against 0.73 m |
| Acceleration and changes of direction | Measured (`tools/movement-audit.js`) and changed: quick from standing (6.7 m/s each second), slower at a run (3.1), braking as before (5.7); changes of direction as before (22.8 a minute), with the feint and the turn drawn at a take-on |
| C1 closeout (John, 6 December, 15:02) | Stopping from a walk accepted for now and kept here. The ball contacts over tolerance (three at the closeout: two blocks from corner crosses, one shot) go to C2a, with the tolerances unchanged and not taken into any baseline |
| C2a (6 December 2026) | The three contacts over tolerance at the C1 closeout are fixed (80 matches, none over, tolerances unchanged). Stopping from a walk is still open, kept here as John agreed (16:19). New in C2a: a chest or thigh control is drawn only for a man who is set for it; a running chest control would need a moving pose |
| C2b (6 December 2026) | C2a's chest contacts, measured again with the Blender pictures, were over tolerance (0.49 m); fixed (0.29 m), and the contact checks now measure both picture styles. Open, for the C2 closeout with the tolerances unchanged: a kick met late after a quick turnover or a long pass, about one in ten thousand (two in 80 matches on the usual sample, seven on a second; C2a's build has five there too). Open, for John's decision: the camera's wider scale on the largest desktop screen cannot reach the near corner behind the right-hand goal line (ball in view 99.4% against 99.5%; an option is in `tools/proposals/c2b-camera-option.patch`). Stopping from a walk still open, kept here as John agreed |
| C2b closed (John, 6 December, 22:17) and C2c (7 December 2026) | **Open defects, not a baseline, for C2d** (John: resolved across both existing samples and an additional independent one before C2 closes, tolerances unchanged): kicks met late after a quick turnover or a long pass, 2 in 80 matches on seed 1991 and 4 on seed 1992 at C2c (8 on seed 1992 at C2b against 6 at C2a: why C2b had more is to be found in the same work). **Accepted temporarily, for Stage D** (John, 22:17): the camera's wider scale on the largest desktop screen cannot reach the near corner behind the right-hand goal line (ball in view 99.3% at C2c, 99.4% at C2b, against 99.5%); the threshold and the test unchanged; the option kept unapplied in `tools/proposals/c2b-camera-option.patch`. **For John:** `test-shootout.js`'s count of save kinds in its 60 matches ties (56 and 56) since the C2c correction to clearances (`STYLE.c2fix`). New at C2c: a diving header takes off from where the planner has put him, often nearly still; an overhead kick and a bicycle kick share one set of pictures. Stopping from a walk still open, kept here as John agreed |
| C2c closed (John, 7 December, 10:08) and C2d (7 December 2026) | **Resolved at C2d:** the kick contacts, on three samples of 80 matches (seeds 1991, 1992 and the new 1993) in both styles, none over tolerance (worst 0.44 to 0.54 m against 0.60). **Still accepted for Stage D:** the camera on the largest desktop screen, 99.3% (the same as C2c, monitored). **For John:** the proposed measure of save variety (`tools/save-variety.js`, in place of the shoot-out suite's count); whether to widen the circumstances for punches, tips and smothers (0.67 a match against the starting point of one or two). New at C2d: the fingertips save has one way of being drawn; high fives are side by side across the screen only; arms aloft is now rare (5%) |
| New at C1 | Four ball contacts over their limit against two at Stage B (two shots a little off the foot, two blocks from corner crosses): for C2. The page is 10.26 MB against 9.28 MB |

## 3c. For checkpoint 3 of the Blender library (John, 4 December 2026)

"Please review the size and appearance of goalkeeper gloves during Checkpoint 3, particularly when we introduce the goalkeeper's catching, parrying and diving animations." At checkpoints 1 and 2 the gloves are the goalkeeper's hands and nothing more (6 to 16 pixels at the largest size). **Reviewed at checkpoint 3 (4 December 2026):** in the catch, the dive and the parry the gloves are in the right place but small (16 to 22 pixels at the largest size, 3 to 6 at the smallest). A larger glove with a cuff over the wrist was rendered from a scratch copy, outside the repository, and shown to John beside the present one (`sm91-blender-goalkeeper-gloves-proposal.png`); it is a change to the locked model and awaits his decision. John, 4 December, 12:24: "If any adjustment to the locked model is required, please show me the proposed change before committing to it." **Done (4 December 2026, 14:30):** John approved the larger glove with the cuff as his final adjustment to the locked model ("No further changes to the underlying player model are required"). The goalkeeper's pictures were rendered again and the lock taken again (`58a929fcc820`); hand positions and ball contact are as they were. `MATCHDAY-STAGE-R.md`, "The closeout of Stage R". Nothing is outstanding here.

## 3d. From Stage B, checkpoint B1 (4 December 2026): for John's decision with B2

1. **The goalkeeper's low parry.** Done in B2 (5 December 2026). The B1 finding was wrong: the game has drawn a low shot with the low parry picture since 1.6.0, and it was the audit (`tools/ball-audit.js`) that measured every parry against the high picture, from a hand copy of the game's rule. The audit now asks the game. John asked for the waist-height parry and the way down to a low save as well; both are made and in use for the Blender players (`MATCHDAY-STAGE-B.md`, B2). Kept here so the history reads straight.
2. **How many free kicks the viewer shows.** Decided by John on 5 December and done in B2: goals, saves, the post and the bar are always shown; wide, over and the wall are not picked as highlights, and can be seen in the developer review.
3. **Rebounds.** A penalty or free kick that is saved or hits the woodwork ends there in the record. A goal from a rebound would have to be one of the official goals and the record does not say that any is. Left out on purpose; raise it only if John wants it.
4. **A penalty rarely has a card** (10%), because cards are the simulation's own and are never invented or moved.
5. **The figures are provisional** until John has reviewed the measured distributions: his starting points (8%, 3%, 20%) or the alternative nearer the early 1990s (6%, 3%, 25%). **John (11 December 2026, 17:00):** keep them as provisional reference figures for now, without reopening the set-piece balance. Frequency, variety and presentation of set pieces are reviewed in Q-b2 and Q-b3 (with the connected passages and the spectacular moments), and these figures go into that report so he can decide whether any change is justified. They are not quotas the viewer must artificially satisfy.

## 4. How a maintenance milestone would start

Any cure for an item in section 1 changes matches played with the default plan, so it changes the baseline the tactics milestone was held to. Before work starts, agree which items, and expect to record new baselines for: the identity test against the 1.7.1 pictures (`test-style.js`, part 1), the 198 reference frames (`tools/reference/frames-1.7.1.json`), and the fingerprint of the approved 1.8.0 pictures (`tools/reference/scene-1.8.0.json`, checked by `test-shape.js`). That last file was recorded from the 1.8.0 release candidate on 26 November 2026: 36 matches, every event and every player's position once a second. It is how later work shows it has left the approved football alone, or shows exactly what it moved.

## 3e. From Stage B, checkpoint B2 (5 December 2026)

1. **A first-time shot struck before the pass to the shooter has arrived.** Found by the corrected contact audit at B1 (`s1-w1-21-22-league`, 52.1 s: the ball reaches the ground at the moment the shot's key says it is 1.15 m up). Rare; not seen in the B2 audit's 80 matches, but its cause is not cured.
2. **Clearances drawn with the wind-up picture as the ball leaves.** About 30 in 67,000 kicks: a clearance's cue puts the ball's departure at phase 0.5, before the contact frame at 0.55. Cosmetic, a tenth of a second.
3. **A card the record ties to a penalty** is still drawn as an ordinary foul outside the area. Cured at B3 (5 December 2026): the card is shown with the penalty's foul, in the area.
4. **A shot blocked by a man still running** is drawn with him in his stride (one in 207 blocks in the B2 audit, the hand 1.35 m from the ball). The standing block picture is only used when he has stopped.
5. **The free kick's camera on a phone held upright** and **the shooting style's measure**: decided by John on 5 December at 15:03 and done at the B2 closeout (`MATCHDAY-STAGE-B.md`, "The B2 closeout"): a wider phone camera for long free kicks, and work-it-in lay-offs played into the area (22.4 points, the 18-point threshold kept). Left: on a phone held on its side the wider camera holds all four for 75% of the wait before the kick (the stage is only about 200 pixels high), and on an upright phone for 90 to 92% of free kicks from 26 m and further, at the 8 pixels a metre the zoom stops at.

## 3f. From Stage B, checkpoint B3 (5 December 2026)

1. **A full-length dive for penalties.** A penalty gives the goalkeeper half a second, so his dive covers about a metre sideways and the dive and parry pictures' reach does the rest. A full-length penalty dive would be new art from the locked model: for John's decision. Done at the close of B3 (5 December 2026), John's decision of 18:43: the full-length dive, used for penalties, free kicks and open-play saves by where the ball goes.
2. **The taker carries the ball to the spot at his feet.** In real football he usually picks it up. There is no picture of a man carrying the ball in his hands. Done at the close of B3 (5 December 2026): he picks it up and carries it in his hands; the pictures can serve free kicks, corners and throw-ins.

## 3g. From Stage B, checkpoint B4 (5 December 2026)

1. **A long sudden death is long to watch** at 1x (each kick about 15 seconds; the longest measured shoot-out about nine minutes). Done at the Stage B closeout (5 December 2026), John's decision of 21:00: from the thirteenth kick more of each taker's walk and carrying is cut, kick by kick, the kicks themselves shown whole; the longest measured now takes 6.5 minutes.
2. **A penalty taker with far to go** carries the ball at a run, drawn with the walking-with-the-ball pictures played faster. Rare.
