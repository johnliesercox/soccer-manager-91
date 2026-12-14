# Stage Q, checkpoint Q-b4: the camera's short cuts, substitutions on a phone, offside positions, and three assessments

**Closed by John on 14 December 2026, 16:56** (`MATCHDAY-STAGE-Q-B3-B4-CLOSEOUT.md`): the cuts and the timed run are kept as built; his four decisions are V13 into the artwork review, V18 parked, the rest of V12 for the final sweep, Q29 with the substitution rules' work. The report below is as it was written for his review.

14 December 2026. Build `1.8.0-matchday-qb4`, checkpoint commit `d95ee6e` on branch `milestone-4-matchday`. For John's visual assessment, together with Q-b3 (`MATCHDAY-STAGE-Q-B3.md`, commit `5bab9b8`), as he approved on 14 December ("Yes, run on into Q-b4"). Nothing is merged, deployed or tagged. Every earlier checkpoint is kept as it was. **No artwork was made or changed.**

The plan's row for this checkpoint (`MATCHDAY-STAGE-Q-PLAN.md`, section 7) has five items: V10 (the cut to the linesman's flag), V19 / Q12 (substitutions on a phone), V12 / Q9 (offside positions in open play), V13 / Q10 (the linesman's flag pole) and V18 / Q11 (camera approach B and the stadium artwork, an assessment). John also asked that the phone landscape camera exceptions be assessed here. All six are in this report. Three of them changed the build; three are assessments that need his decision before anything is done.

Every figure here was measured on the final code. Where a figure is from a sample, the sample is named.

## 0. In short

* **V10. A goal disallowed for offside now cuts to the linesman.** A quarter of a second after the ball is in the net the picture cuts to the linesman with his flag raised, holds him for about a second and a half, and cuts back to the goalmouth for the whistle and NO GOAL. On every stage size, at the close scale, never a zoom-out. His flag stays up until the cut is over (section 2).
* **V19. A substitution on a phone is two short cuts:** to the man going off as he leaves (about 2.3 seconds), then to the substitute coming on (about 3.3 seconds), each with his name. No zoom-out. A desktop frames the two men together as it always did (section 3).
* **The man going off is now drawn.** Until this checkpoint a man who was taken off stopped being drawn at the moment of the change, on every device, and the substitute appeared two seconds later. The first cut to "the man going off" showed empty grass, which is how I found it. He is now seen jogging or walking to the bench until he is off the pitch, and the substitute is seen waiting at the touchline before he comes on (section 3.2).
* **An offside on a phone** cuts to the linesman's flag for about a second when the linesman is not already in the picture (section 2.3).
* **V12. Passes to a man standing offside, with nothing given, are down by two thirds, and by three quarters in the highlights.** Measured as you asked, by where he is when the ball is played and not when it reaches him: before, about 2 a match, and in the highlights one match in three had one, usually by one to five metres; a goal followed in about one match in eight. Now the man a pass is for waits level with the last defender until it is played and then runs on to it. In 256 matches the goals that followed such a pass fell from 34 to 2. What is left is a ball played too far beyond the line for him to reach from an onside start (section 4).
* **V13, the flag pole: reviewed, not changed.** The pictures the new cuts show all have their pole. It is missing in 10 of 280 flag pictures at the middle size and 67 of 280 at the smallest, none of them the raised flag of the cut; and the flag's cloth is clipped at one edge in 69 pictures at every size when the flag is held down. Putting it right means rendering the flag pictures again, which is artwork, so I have stopped and ask (section 5).
* **V18, camera approach B: assessed.** B would show the dark backdrop in 13 to 32% of frames, by up to 169 pixels. It needs new painted artwork behind the near terrace and the right-hand end. Its gain today is almost all on a phone held sideways. My recommendation is to leave it (section 6).
* **Phone landscape: assessed, documented, still open.** Two checks are not met (the ball in view 99.1%, the man on the ball 97.8%), each now with its cause measured. A third (an empty picture) has read inside its limit since Q-b2 and stays listed (section 7).
* **The record is untouched,** and with the Q-b4 switch off the build is the Q-b3 build exactly: every event, every picture, the programme, every commentary line, and now also the officials and what the camera frames (section 8).
* **Full regression:** 74 suites on the final code with nothing else running on the machine; 71 pass. The three that do not are a stopwatch or a paint-ahead check each: the setup-time stopwatch kept for Q-c; the paint-ahead check of Q25, now on two stages of its sample; and the stopwatch in `test-style.js`, which read 27.0 ms against its 25 on a slow machine, passes when run alone, and reads the same as Q-b3 in turn (section 9).
* **Performance and memory:** monitored, not optimised. Scene construction is the Q-b3 build's (675 ms against 672 ms); frame pacing is as it was or a little better; no pictures were added or changed; the game file is 21 KB larger, all of it code (section 10).
* **One thing found that is not Q-b4's:** with substitution rules on, about one match in thirty has no half-time or no full-time whistle in its timeline. It was there before; it is recorded as Q29 and not changed (section 11.1).
* **Four decisions for you** are in section 12.

## 1. What to look at

Three playable offline files come with this report:

* `sm91-1.8.0-matchday-qb4.html`: the standard game, substitution rules off.
* `sm91-1.8.0-matchday-qb4-rules-on-preview.html`: the same with substitution rules on. **Substitutions only happen in this one.**
* `sm91-1.8.0-matchday-qb4-comparison.html`: the comparison build, which also carries the earlier stride pictures.

On Home, the **Development build** card has two new buttons under the Q-b3 one:

* **Q-b4 cuts and timed runs on / off (show Q-b3).** Off gives the Q-b3 build exactly.
* **Timed runs only: on / off.** Switches off the V12 change alone, leaving the cuts, so you can see what the timed run does to an attack.

Both apply to matches not yet played to the screen.

Where to see each thing:

* **The flag cut:** Development build, **Review actions**, choose **No goal: offside**. It finds one and plays it. Any device.
* **Substitutions on a phone:** open the rules-on preview on your phone and watch any match. Nearly every match has a change made in play (1.7 a match).
* **An offside on a phone:** Review actions, **Offside: an ordinary offside**, on your phone. The cut is taken only when the linesman is not already in the picture.
* **Timed runs:** any attack. Watch the forward a through ball or a cross is for: he now holds his run until it is played.

Pictures of each, taken from the build, come with this report (`qb4-pictures-*.png`).

## 2. V10: the cut to the linesman's flag

> "Rather than necessarily widening the camera to include everyone, I'd like to consider whether a short, deliberate camera cut to the relevant participant would provide a clearer and more engaging experience. In particular, when a goal is disallowed for offside, briefly showing the linesman with his flag clearly raised may be more effective than attempting to include both him and the attacking player in the same picture." (John, 11 December 2026)

### 2.1 What happens

1. The flag goes up as the offence is seen, before the shot, as at Q-b2 (the note over the picture says so).
2. The ball goes into the net.
3. A quarter of a second later the picture cuts to the linesman on that side, at the close scale, with the top of his raised flag inside the picture.
4. It holds him for 2.6 match seconds, which is about a second and a half on the screen at the pace you chose.
5. It cuts back to the goalmouth: the whistle, NO GOAL with the reason, the players' reactions, the free kick.

The score never moves. No name is shown during the cut (the man on the ball is out of the picture, and his name at the picture's edge would read as the linesman's).

### 2.2 What had to change besides the camera

* **The flag stays up through the cut.** It used to come down half a second after the whistle and point across the pitch. It now stays up until the cut is over, then points. This is true on every device, because the scene does not know what size of screen is watching.
* **The cut is prepared ahead,** like the cut to a scorer, so the ground and the figures it needs are painted before it comes.
* **Never in a fast-forward.** The cuts are for a highlight.

### 2.3 An offside on a phone

The plan: "Offsides in open play keep the man and the ball unless the offside is a highlight in its own right (then the flag)". On a phone, when an offside is being shown and the linesman is not in the picture as his flag goes up, the picture cuts to him from just before the whistle for 1.8 match seconds (about a second) and back. When he is already in the picture nothing changes. A desktop never takes this cut: it has room for both.

### 2.4 Held by `test-cuts.js`

Over 17 matches with rules on, on the five stage sizes (two phones, a phone held sideways, two desktops), driving the camera as the game does:

| | Result |
|---|---|
| Goals disallowed for offside that have their cut | 6 of 6, on all five stages (30 of 30) |
| Frames of those cuts with the linesman and the top of his flag in the picture, flag up | 2,340 of 2,340 |
| Cuts in and cuts back at the close scale | 30 and 30; no frame at another scale |
| Offsides shown on a phone: the cut taken when he is out of the picture | 30 of 30 (in this sample he was out of the picture every time); none on a desktop |
| The decision asked directly on every offside of the sample: not taken with the picture on him, taken with it away from him | 201 of 201, both ways |
| Cuts taken in a fast-forward | 0 of 5,130 frames in which one was on offer |
| Cuts got ready for ahead of time | 63 of 63 |

## 3. V19: substitutions on a phone

> "Improve the presentation of substitutions on mobile where practical, so the player coming off and the substitute entering the pitch are clearly identifiable without unnecessary wide zoom-outs." (John, 11 December 2026)

### 3.1 What happens on a phone

A phone here means a stage under 700 pixels wide or under 320 high, so it includes a phone held sideways.

1. Half a second before the change the picture cuts to **the man going off**, at the close scale, with his name over him. It stays with him for 3.9 match seconds (about 2.3 seconds on the screen) as he sets off for the bench.
2. It cuts to **the substitute**, with his name, as he comes on from the touchline and makes for his place: 5.6 match seconds (about 3.3 seconds).
3. It cuts back to play. The SUBSTITUTION notice with both numbers and names is over the picture throughout, as before.

At Stage D the two men were in the picture together under half the time on a phone (Q12). Now each is in the picture for every frame of his own cut (24,795 of 24,795 frames over three phone stages), at the close scale.

A change made at half-time has no cut: the new man is simply there when the teams come out.

### 3.2 The man going off is now drawn, on every device

This is the part I did not expect. Since Stage S a man taken off has been treated as off the pitch from the second of the change, and the renderer does not draw men who are off the pitch. He vanished where he stood. His walk to the bench was worked out but never seen. On a desktop the camera followed where he was reckoned to be, with nobody there.

With Q-b4:

* **He is drawn until he is off the pitch:** over the touchline by more than a metre, or at the bench.
* **He leaves at the pace that gets him off before play goes on:** a walk if he is near, a jog or a run from the far side. A man going off injured never goes faster than a quick jog.
* **The substitute is drawn waiting** at the touchline for two and a half seconds before the change, then comes on.
* As far as the football goes both are off the pitch all the while, as before: nobody passes to them and nothing else about the match changes.

Measured over 720 changes in play (worlds 7171 and 9090, six weeks each, rules on; `tools/qb4-leaving.js`):

| | Before Q-b4 (world 7171's 345) | Now (all 720) |
|---|---|---|
| The man going off is seen after the change for | 0 seconds, every time | 12 seconds in the middle case, up to 20 |
| Taken out of the picture while still on the pitch | 345 of 345 | **0 of 720** |
| Still on the pitch when play goes on | does not arise | **0 of 720** |
| How far he has to go | | 35 m in the middle case, 77 m at most |
| His greatest speed | | 2.7 m/s in the middle case (a brisk walk), 4.9 m/s at most |

Fifteen of the 720 were made so late that the half ended before play could go on; those men are seen until the half ends. That is the Q29 matter of section 11.1.

**One thing you will notice:** the men go off towards the near touchline, at the bottom of the picture, and the substitutes come on from there. The dugouts are drawn on the far side. That is where Stage S put the changes and I have not moved it; with the cut now showing the man leave, it is visible. If you would rather they used the far side, where the dugouts are, say so: it changes what the desktop camera has to frame, so I would measure it first.

### 3.3 Held by `test-cuts.js`

| | Result |
|---|---|
| On a phone, substitutions in a highlight that have both cuts | 87 and 87 over three phone stages |
| The man the cut is to in the picture, at the close scale | 24,795 of 24,795 frames; none wider |
| A desktop takes none | 0 of 116 on offer |
| The man going off drawn through his cut | 1,147 of 1,147 moments |
| Taken out of the picture while on the pitch; still on it when play goes on | 0 of 29; 0 of 29 |
| The substitute drawn waiting, and through his cut | 1,292 of 1,292; 1,641 of 1,641 |
| Drawn by the game's own renderer on a phone stage: he is one of the figures in the picture, and the name shown is his | 1,694 of 1,694 frames; 1,530 of 1,530 |
| No name in a cut to the linesman | 0 of 77 frames |

## 4. V12 / Q9: offside positions in open play

> "Investigate the potential unflagged offsides in open play, Q9. Distinguish between the player's position when the ball is played and when he receives it." (John, 11 December 2026)
>
> "Where a picture is genuinely inconsistent, correct the positions or the timing, never the official record, and invent no decision." (John, 10 December 2026, of Q9)

### 4.1 What the measurement found

The measuring tool is `tools/qb4-offside-positions.js`. For every pass and cross that names the man it is for, and that he then has at his feet, it reads the scene at the moment the ball is played and at the moment it reaches him. He is in an offside position when he is in the opponents' half, nearer their goal line than the ball and nearer it than the second-last opponent, by more than 0.3 m (the tolerance the offsides that are given are held to). A ball played straight from a throw-in, a goal kick or a corner is left out, and so is any pass the record gives as offside.

Q9 as it was first counted at Stage D was the second reading: a man beyond the line as the ball reaches him. That is no offence in itself and it is as common as ever (about 2 to 3 a match). The first reading is the offence, and it was there:

**Before Q-b4, four samples of 64 matches each:**

| Sample | Offside as the ball is played, whole match | The same in the highlights you watch | Followed by an attempt (goals), in the highlights |
|---|---|---|---|
| World 4242, rules off | 112 (1.75 a match) | 31 (one match in 2.4 has one) | 22 (12 goals) |
| World 9090, rules off (independent) | 100 (1.56) | 16 (one in 4.0) | 15 (7) |
| World 1717, rules on | 136 (2.13) | 17 (one in 4.3) | 11 (8) |
| World 9090, rules on (independent) | 160 (2.50) | 21 (one in 3.4) | 15 (7) |

Most are by one to five metres. So this was a genuine inconsistency a viewer could notice: about one match in eight had a goal that followed a pass to a man who was offside by the picture when it was played.

**Why.** The man a pass is for used to walk to where the ball would reach him up to nine seconds before it was played, and stand there. If that place was behind the defence, he stood behind the defence.

### 4.2 The correction: he times his run

Only his position as the ball is played is an offence, so the correction is in his timing and nowhere else. While a pass from a man of his own side that is for him has not yet been played, he comes no nearer the goal line than the offside line (the second-last opponent, the ball, or halfway, whichever is nearest the goal), less a stride. He waits where his own path to the ball crosses that line. The moment the ball is played he runs on to it.

* The pass, where it reaches him and when are untouched. The record is untouched. No decision is invented.
* He is restrained, never hurried: short of the line he comes on at the pace he always did.
* **The contact comes first.** Where the ball is to reach him further beyond the line than he can run while it is in the air, he is let that much nearer, so that he still meets it. A first version that trusted him to run faster than he can put one scorer in 19,751 kicks 0.75 m from his own shot, outside the 0.6 m tolerance. The tolerance was not moved; the run was made honest instead, using the planner's own reckoning of how far a man can go in a given time.
* Not for a throw-in, a goal kick or a corner, and not for the man the record catches offside, who must still be caught.

### 4.3 After

**The same four samples with Q-b4:**

| Sample | Whole match | In the highlights | Followed by an attempt (goals), in the highlights |
|---|---|---|---|
| World 4242, rules off | 24 (0.38 a match) | 9 (one match in 8) | 3 (0 goals) |
| World 9090, rules off (independent) | 28 (0.44) | 3 (one in 21) | 3 (1) |
| World 1717, rules on | 51 (0.80) | 3 (one in 21) | 1 (0) |
| World 9090, rules on (independent) | 66 (1.03) | 7 (one in 9) | 4 (1) |
| **All four, 256 matches** | **508 before, 169 now (down 67%)** | **85 before, 22 now (down 74%)** | **63 attempts and 34 goals before; 11 and 2 now** |

**What is left, and why.** The 169 are balls played so far beyond the line, with so little time in the air, that a man starting level cannot get there. He is let as near as he must be to meet the ball, and that is still offside by the picture. To remove those as well, something else would have to give: the defenders' line would have to be drawn deeper, or the man would have to be allowed to arrive a stride late. Either touches things the safeguards hold, so I have not done it without asking (section 12).

### 4.4 Held by `test-onside.js`, and what else was checked

On 48 matches of worlds nothing was measured or tuned on (8080 with rules off, 8181 with rules on), each drawn with the timed run on and off:

| | Result |
|---|---|
| With the timed run off, the fault is there to be found | 91 (1.90 a match; in the highlights of 14 of 48 matches) |
| With it on | 30 (0.63 a match); in the highlights of 5 of 48 matches |
| The ball is where it was as every pass is played | 0 of 35,108 differ |
| Every pass still reaches its man | 35,043 received, on and off |
| He is no further from the ball as it reaches him | more than 1.5 m in 22, the same 22 with it off |
| The goalkeepers are where they were | 0 of 466 differ |
| The offsides the record gives are untouched | 245 of 245 still beyond the line as the ball is played |
| Straight from a throw-in, a goal kick or a corner he is not held | 0 of 1,203 |
| With Q-b4 off, every player and the ball are where they are with the timed run off | 0 of 5,520 moments differ |

**Contacts**, by the contact audit's own measure and tolerances, with the timed run on and off in the same build:

| Sample | Outside tolerance, on | Outside tolerance, off | The furthest kick |
|---|---|---|---|
| The audit's own (world 1991, 80 matches, 69,287 contacts) | 0 | 0 | 0.56 m, both |
| World 2468, rules off, 60 matches | 1 | 1 (the same one: Q23) | |
| World 1717, rules on, 50 matches | 4 | 4 (the same four) | |

The audit counts seven fewer contacts of 69,294 in its own sample with the timed run on. The one I looked at was a ball a man used to stand and take on his chest; running on to it, he takes it in his stride.

**Movement.** `test-locomotion.js`, `test-movement.js`, `test-natural-movement.js` and `test-contact.js` pass with their thresholds as they were.

## 5. V13 / Q10: the linesman's flag pole (a review; nothing changed)

> "Review the linesman's flagpole visibility at smaller picture sizes, Q10." (John, 11 December 2026)
>
> "Unless this is particularly noticeable during normal play, please retain it for the Stage Q artwork review rather than reopening the graphics now." (John, of the same, at Stage D)

I counted every flag picture in the library (`tools/qb4-flag-audit.py`): 35 poses and frames, eight headings, three sizes.

| Size | Used for | Flag pictures | No pole at all | Cloth clipped at the edge of its cell |
|---|---|---|---|---|
| 24 pixels a metre | desktop, close | 280 | 1 | 69 |
| 16 pixels a metre | phone close; desktop wide | 280 | 10 | 69 |
| 12 pixels a metre | phone wide | 280 | 67 | 69 |

(At Stage D the count was 25 at the two smaller sizes. There are more now because Q-b1 gave the linesman a jog and a run of his own.)

What that means when you watch:

* **The raised flag of the new cuts is whole** at every size it is shown at (facing the pitch from either touchline, at 24 and 16 pixels a metre). The cut never shows a flag without its pole.
* **The pole is missing mostly at the smallest size** (67 of 280), where it is a third of a pixel wide and the whole flag is three pixels across. At the middle size it is missing in 10 pictures: 8 frames of the jog in four headings, one of the flag held out and one of the flag waved. Where it is missing the cloth sits beside his hand.
* **The cloth is clipped** in 69 pictures at every size: all those with the flag held down (standing, side-stepping and jogging) in four headings, and the raised flag in one heading he is never drawn in. The far edge of the cloth is cut straight where its picture ends. A linesman standing with his flag down facing the pitch is one of these, so this is the commoner of the two faults, and the subtler.

The enlarged pictures are in `qb4-pictures-v13-flag.png`: seven examples at the three sizes.

**What it would take to put right.** Both faults are in how the flag is rendered, not in the game: the pole is modelled 2.6 cm thick, and the picture's cell is grown to hold one far corner of the cloth and not the other. The cure is to thicken the pole for the two smaller sizes, grow the cell, and render the 35 flag rows again through the existing Blender pipeline, with the locked model unchanged; then replace those 840 pictures in the three sheets. No new poses. It would be artwork, it cannot sit behind a switch (the sheets are the sheets), and it needs the library's own checks and a full regression after it.

**My recommendation:** it is not particularly noticeable in normal play, and the one place the flag is now the centre of the picture is whole. I would leave it for the artwork review unless you want it done now. If you do, say so and I will do it as its own small checkpoint with before-and-after pictures.

## 6. V18 / Q11: camera approach B and the stadium artwork (an assessment; nothing changed)

> "Investigate whether extending the stadium artwork would allow us to adopt camera approach B without exposing the dark backdrop, Q11. This is an option to assess, not an instruction to create new artwork." (John, 11 December 2026)

Approach B lets the view go 7 m further past the right-hand end and 3 m further past the near side, so that a ball in the near right corner stays in the picture. It is in the code behind a development switch and was not adopted at Stage D because it shows the dark backdrop beyond the stands.

### 6.1 What B would show today

Measured on this build, the camera suite's twelve matches, every frame:

| Stage | Frames looking past the painted ground with B | By up to |
|---|---|---|
| Phone 360 wide | 24,447 of 150,476 (16%) | 84 px |
| Phone 390 wide | 25,401 (17%) | 85 px |
| Phone held sideways | 19,636 (13%) | 113 px |
| Desktop 1366 | 40,355 (27%) | 169 px |
| Desktop 1920 | 48,283 (32%) | 168 px |

The two pictures in `qb4-pictures-v18-approach-b.png` are the same corner kick on a large desktop with the camera as adopted and with B: with B the bottom quarter of the picture is the dark backdrop behind the terraces.

### 6.2 What B would gain today

| Stage | Measure | Camera as adopted | With B |
|---|---|---|---|
| Phone held sideways | the ball in view | 99.1% | **99.8%** |
| | both posts in view as a shot arrives | 96.4% | 98.8% |
| Desktop 1366 | striker and both posts through a shot | 95.6% | 97.1% |
| Desktop 1920 | striker and both posts through a shot | 98.6% | 98.9% |
| | the ball in view | 99.9% | 100.0% |
| Both phones upright | every measure | the same | the same |

The large desktop's ball figure, which was B's main gain at Stage D (99.3% then), was cured another way at Q-b2 and is 99.9% without B. **What B buys now is the phone held sideways:** it would close one of its two open exceptions (section 7).

### 6.3 What would need painting, and what it would cost

* **How much ground.** The view would reach 7 m further behind the right-hand end's terrace and 3 m further behind the near terrace, along the whole of each where play takes the camera, and round the corner where they meet. About a thousand square metres of the ground's surroundings in all: a strip behind the near terrace about 130 m long, a strip behind the right-hand end about 85 m long, and the corner.
* **What it is.** Both of those stands are painted pieces, and what is behind them has never been drawn: the back of a terrace, a wall, a walkway, whatever is beyond. That is new artwork in the painted style, for the near run, the right-hand run and the near right corner piece, at the three sizes. It is a design question as much as a drawing one: what is behind the terraces of this ground.
* **Memory.** Small. At the largest size a thousand square metres is about 0.3 megapixels of ground, a little over a megabyte if all of it were held at once, in a game that uses over a hundred.
* **Setup time.** Small. The ground is painted a tile at a time as the camera needs it; this is a handful more tiles in the highlights that go to that corner.
* **Risk.** The camera's limits are measured against the edges of the painted ground, so adopting B means its checks are run again at every size, and the phone figures that sit near their limits are looked at again.

**My recommendation:** leave B. The cost is new painted artwork and a design decision; the gain is one figure on a phone held sideways, which you decided on 16 November to leave as it is. If you want a phone held sideways brought up to the others, B with that artwork is the way to do it, and this is what it would take.

## 7. The phone landscape camera exceptions (assessed; documented; still open)

> "I noticed the plan refers to the 99.5% camera threshold at every screen size. Please retain and explicitly document the existing phone landscape exceptions rather than inadvertently treating them as resolved. They should be assessed during Q-b4." (John, 11 December 2026)

On a phone held sideways (844x390, a stage 820 pixels wide and 203 high) the camera's checks are measured and reported, not asserted, by your decision of 16 November 2026. They are not resolved. This is where they stand on this build (`test-camera.js`, its twelve fixed matches; `tools/qb4-landscape.js` for the causes):

| Check | The limit | Stage D | Now | Status |
|---|---|---|---|---|
| The ball in view | 99.5% of frames | 99.1% | **99.1%** | **Open** |
| The man on the ball in view | 99% | 98.2% | **97.8%** | **Open** |
| Frames with no player in view | at most 1 in a thousand | 1.83 | **0.61** | Inside its limit on the suite's sample since Q-b2. **Kept listed, and still reported not asserted,** until you say otherwise |

Q-b4 did not move any of the three: they read the same in the Q-b3 regression.

**Why the ball is out of the picture (1,148 of 125,846 frames).** In 956 of them (83%) the ball is below the bottom of the picture and the view is at the edge of the painted ground and cannot go further: play is near the near touchline or the near right corner. That is exactly what approach B is for, and with B the figure is 99.8% (section 6). The rest are short spells of the view still catching up (half of all spells are under a quarter of a second).

**Why the man on the ball is out of the picture (1,492 of 69,088 frames).** In 1,306 of them (88%) the picture is framed on the goal, for a shot or a ball into the box, and the man with the ball is below it. The stage is 203 pixels high, which at its scale is about 17 metres of pitch from top to bottom: it cannot hold the goal and a man out on the near side at once, and the camera keeps the goal.

**What was tried.** Smaller scales make the two open figures worse, as was found in November: at 20 and 14 pixels a metre the ball is in view 98.5% and the man on it 97.5%, and an empty picture comes 2.2 times in a thousand; at 16 and 12, 97.7% and 96.6% (with no empty picture at all). Approach B closes the first and leaves the second.

**Where that leaves it.** The first exception is the painted ground's edge and goes with V18. The second is the shape of the stage: closing it would mean choosing the man on the ball over the goal on a short stage, which is a framing decision and not a fault. Both stay open and reported. I recommend leaving them, as you decided, unless V18 goes ahead.

## 8. The record, and the comparison with Q-b3

* **The record is untouched.** Q-b4 changes what the camera looks at, whether a man who has been taken off is drawn, how long a flag is held up, and when a man sets off on his run. The timeline's events, the programme of highlights and every commentary line are the same with the switch on and off.
* **Off is Q-b3.** `tools/qb2-fingerprint.js --no-qb4` gives the fingerprint taken from the committed Q-b3 code for 12 matches, rules off and on. The fingerprint now has a fifth part, because the cuts change things it did not hold: the referee and both linesmen, the camera's frame points, the man named and who is off the pitch, every quarter second. All five parts are the same, and `test-cuts.js` now holds it.
* **The older switches still give their builds:** Q-b3 off is Q-b2, and Q-b2 off is the Q-b1 closing build, by their own fingerprints.
* **Nothing but the camera,** for the cuts: with the timed run switched off on both sides, no player on the pitch, no ball and not the referee is in a different place with the cuts on and off (0 of 3,637 moments), and the clock, the score and the scene's own cuts are the same.

## 9. Safeguards and the full regression

The full regression was run on the final Q-b4 code in a clean copy of the repository, with nothing else running on the machine: **74 suites (the 72 there were and the two new ones), 71 pass.** The three that do not:

* `test-phase25.js`, the setup-time stopwatch: the known exception kept for Q-c, as at every checkpoint since Q-b1 (section 10 has the readings).
* `test-ahead.js`: the paint-ahead check of Q25, which now fails on two stages of its one sample match: the large desktop as before (two frames of 2,950 painted more than one ground tile, the worst four) and the phone (one frame of four). The limit is three. Section 11.5 says why. Not changed, not optimised.
* `test-style.js`: the same stopwatch as at Q-b3, which asks that a match's timeline builds in under 25 ms when a team's style of play is applied. It read 27.0 ms in the run. This time nothing else of mine was running; the machine was simply slow (the same suite's plain build read 19.1 ms, against 10.6 ms in the Q-b2 regression). Run alone on the same code afterwards the suite passes all 91 checks (21.0 ms). Read in turn on a quiet machine, three times each, the Q-b3 build gave 23.3, 23.6 and 25.5 ms and this build 23.0, 25.5 and 24.1 ms: the same, and both at the limit today. Q-b4 does not touch how a timeline is built. The readings are `tools/reference/qb4-style-stopwatch.txt`. I have not changed the check. **I recommend it is run with the suites that time themselves alone at the end of the regression,** which is where a stopwatch belongs; that changes how I run the regression and not the check, and I will do it from the next run unless you say otherwise.

Everything else passes with its thresholds as they were: movement and natural movement, locomotion, contact, the Q-b2 corrections, camera, replays, saved games, match records, substitutions, set pieces, incidents, the programme, the passages, spectacular moments and the rest. The suites that time themselves were run alone at the end, as before.

### 9.1 Existing tests that were changed

Two, each with its reason and your words written into the test.

| Suite | What changed | Why |
|---|---|---|
| `test-camera.js` | Frames in one of the camera's short cuts are left out of the ball's count, the count for the man on the ball and the empty-picture count, as a celebration's and a card shown away from the ball are. They have their own check: whoever the cut is to is in the picture in every frame of it. The scale may change as a cut begins and ends | The cuts look away from the ball on purpose (V10, V19) |
| `test-incidents.js` | The linesman holding his flag out across the pitch is looked for half a second after the cut ends, where there is a cut, and it is checked that the flag is up through the cut | The flag stays up until the cut is over (V10) |

No threshold was relaxed to pass a feature.

### 9.2 New suites

`test-cuts.js` (18 checks) and `test-onside.js` (9 checks), described in sections 2.4, 3.3 and 4.4. The eighteenth check of `test-cuts.js`, which holds the comparison with Q-b3 of section 8, was added after the regression had run; the suite was then run again on its own on the same code and passes all eighteen. The game's code did not change between the two.

### 9.3 New tools

`tools/qb4-offside-positions.js`, `tools/qb4-leaving.js`, `tools/qb4-landscape.js`, `tools/qb4-flag-audit.py`. `tools/qb2-fingerprint.js` gained `--no-qb4` and the officials part; `tools/qb2-contact-samples.js` gained `--no-qb4` and `--no-onside`. The reference outputs are `tools/reference/qb4-*.txt` and `tools/reference/qb3-programme-fingerprint.json`.

## 10. Performance and memory

No optimisation was done, and no threshold or provisional target was changed.

Three builds were measured in turn after the full regression had finished, with nothing else running: the Q-a closing build (`1.8.0-qa3`), the Q-b3 checkpoint (`1.8.0-matchday-qb3`) and this build. The machine was about as slow as at midday (the Q-b3 build read 672 ms for a scene now and 733 ms then), so compare across a row.

| Measure | Q-a closing build | Q-b3 | Q-b4 |
|---|---|---|---|
| Scene build, `test-phase25.js` (two rounds in turn, then two in the opposite order) | 461, 481, 531, 524 ms | 664, 658, 655, 709 ms | 632, 701, 659, 706 ms |
| Stand-in, unslowed: whole-match setup, rules off | not run | 882 ms | 851 ms |
| Stand-in, unslowed: first half / second half setup, rules on | | 482 / 745 ms | 547 / 686 ms |
| Stand-in, unslowed: frames a second (first / second half) | | 59.9 / 59.6 | 59.8 / 59.5 |
| Stand-in, unslowed: frames slower than 30 a second | | 0.1% / 0.1% | 0.1% / 0.1% |
| Stand-in, six times slowed: whole-match setup, rules off | | 4,628 ms | 3,832 ms |
| Stand-in, six times slowed: first half / second half setup, rules on | | 2,383 / 5,290 ms | 2,284 / 4,418 ms |
| Stand-in, six times slowed: frames a second | | 51.7 / 53.1 | 53.7 / 53.4 |
| Stand-in, six times slowed: the slowest 1% of frames | | 33.5 / 33.4 ms | 33.4 / 33.4 ms |
| Stand-in, six times slowed: frames slower than 30 a second | | 1.0% / 0.7% (31 of 3,104; 23 of 3,189) | 0.8% / 0.7% (25 of 3,225; 23 of 3,205) |
| Memory as Chrome reports it (unslowed / slowed) | | 110.6 / 104 MB | 104 / 117.3 MB |
| Stand-in calibration (unslowed / slowed) | | 102.9 / 741.7 ms | 83.7 / 535.5 ms |
| Player pictures at each size | 8,600 | 11,768 | 11,768 |
| Picture sheets, three sizes together | 6.05 MB | 8.14 MB | 8.14 MB |
| The game file | 13.11 MB | 16.18 MB | 16.20 MB (21 KB more) |

What it says:

* **Scene construction is the Q-b3 build's.** On the four-round averages it is 499 ms for Q-a, 672 ms for Q-b3 and 675 ms for this build: under half a per cent between the last two. The cuts are a short list made once a match; the timed run is a few sums for one man at a time. The increase over Q-a that you called substantial stands as it was (35% today), recorded under Q17.
* **Frame pacing** is as it was. Unslowed: 60 frames a second to within half a frame, one frame in a thousand slower than 30 a second. Six times slowed: 0.8% and 0.7% of frames slower than 30 a second, against Q-b3's 1.0% and 0.7% in the same half hour; the provisional limit is 1%. The Q-b3 reading at the limit is the one I recorded at midday; it is there again, for Q-b3, and this build read under it. One run each, so I claim no improvement: Q17 stands as recorded.
* **The stand-in's setup figures** move with the machine (its calibration read 84 to 103 ms unslowed and 536 to 742 ms slowed); this build's are at or under Q-b3's in five of six.
* **Memory** as Chrome reports it read 104 and 117.3 MB for this build and 110.6 and 104 MB for Q-b3: the same steps of the measure as before. The two builds carry the same pictures.
* **Artwork:** none added, none changed. The same 11,768 pictures a size and the same sheets, byte for byte.
* **The game file** is 16.20 MB, 21 KB more than Q-b3: all of it code.
* **Paint-ahead:** section 11.5 (Q25).

The readings are `tools/reference/qb4-scene-build.txt` and `tools/reference/qb4-standin-*.txt`.

## 11. What I want you to know

### 11.1 With substitution rules on, about one match in thirty has no half-time or full-time whistle in its timeline (Q29; not changed)

Found while measuring the men going off, and there before Q-b4 (it is in the committed Q-b3 code, and comes from Stage S). When a stoppage for an injury or a change begins in the last twenty seconds of a half, it runs past the end of the half, and the timeline then skips the whistle that ends it. In 416 matches of two worlds with rules on, 9 have no full-time whistle (the match ends on the substitution) and 5 have no half-time whistle. With rules off: none in 208, so the standard game is not affected.

The result and every statistic are right: this is the picture and the commentary only. I have not changed it, because it is in the substitution rules' own timeline and outside this checkpoint. The cause is one line and the cure is small (end such a stoppage at the whistle). It is on the backlog as Q29 for your decision on when.

### 11.2 The flag is held up a little longer on every device

Section 2.2. In match time about a second longer at an offside and two at a goal disallowed, which on the screen is a little over half a second and about a second. I think it reads better everywhere, but it is a change you did not ask for on a desktop, so I am saying so.

### 11.3 The man going off is visible on a desktop too

Section 3.2. You asked about phones. The fault was on every device, and the cure is in the scene, so a desktop now shows him leave as well.

### 11.4 The timed run does not remove every case

Section 4.3. Two thirds, three quarters in the highlights, and all but two of 34 goals.

### 11.5 The paint-ahead check now fails on the phone stage as well (Q25)

`test-ahead.js` plays one half of one match and asks that no frame in play paints more than three ground tiles. On the large desktop stage it has failed that since Q-b2 (Q25, kept for Q-c). With Q-b4 the same match has one such frame on the phone stage too: four tiles in one frame, in the pan after a goal's cut to the scorer. None of Q-b4's cuts is near it. With the timed run switched off the same two frames paint two tiles and three, which is inside the limit; the timed run moves the camera by a pixel there and the same work falls in one frame. So it is the same weakness, showing in one more place. The limit and the test are unchanged and I have not optimised. It is recorded under Q25.

### 11.6 I ran other work beside the Q-b3 regression, and it cost a stopwatch check

It is in the Q-b3 report. For this regression nothing else was running on the machine, and the same check failed again by a smaller margin (section 9): the stopwatch has no room on a slow day, whatever else is running.

## 12. For your decision

1. **V13, the flag pictures:** leave them for the artwork review (my recommendation), or have the 35 flag rows rendered again now with a thicker pole and a whole cloth, as its own small checkpoint.
2. **V18, camera approach B:** leave it (my recommendation), or have the ground behind the near terrace and the right-hand end designed and painted so that B can be adopted.
3. **V12, the offside positions that are left:** leave them at a third of what they were (my recommendation for now), or let me look at drawing the defenders' line a little deeper for those passes, with the movement and contact measures run again.
4. **Q29, the missing whistle with rules on:** correct it now as a small fix of its own, or leave it with the substitution rules' own work.

And two smaller things to tell me when you have watched: whether the men going off and coming on should use the far side, where the dugouts are (section 3.2); and whether the cuts are the right length (the flag about a second and a half, the man going off about 2.3 seconds, the substitute about 3.3).
