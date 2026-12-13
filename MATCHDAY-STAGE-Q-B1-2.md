# Stage Q, checkpoint Q-b1, second iteration: the shielding loop, longer strides (a prototype), coming to a stand, and a correction to the facing measure

12 December 2026 (finished and committed in the first hour of 13 December). Build `1.8.0-matchday-qb1b`, checkpoint commit `d2b2f89` on branch `milestone-4-matchday` (this line added by the documents-only commit after it). For John's review on his Galaxy. Q-b1 is not closed and Q-b2 is not started. Nothing is merged, deployed or tagged. The first checkpoint (`b363312`, build `1.8.0-matchday-qb1`, with `23dff04`) is kept as it was.

John's instructions for this iteration (12 December 2026, 18:18) are recorded in his words in `MATCHDAY-STAGE-Q-B1-MEASURES.md`, section 6. Section 7 of that document records what is kept, what is added, and a correction to my tool.

Three kinds of figure are kept apart throughout, as you asked: **actual highlights** (every passage shown at the highlights pace, measured whole), **sampled windows** (20 thirty-second windows of each match, measured whole), and **whole-match estimates** (the sampled windows scaled by each match's open-play time). Where a whole match was measured picture by picture it says "actual whole matches".

## 0. In short

* **The shielding loop is found and cured.** It was what you suspected. Every 1.6 seconds the man chose again, from circumstances that had not changed and by a draw that hardly varied, so he chose to shield again and again, in one unchanging shuffle, while the man closing him down stood two metres off. In the highlights the longest unbroken shielding was 5.7 to 8.4 seconds, and about two possessions a match looked stuck. Now a long spell on the ball develops: he shields once (never over 1.8 seconds, never twice running), then rolls away from the challenge, takes a touch in a new direction or looks up at a different option, and the man on him jockeys, gets tight to his back when shielded from, and goes with the ball. Possessions that look stuck: 0, 2, 2 and 2 in the highlights of twelve matches, from 24, 28, 23 and 25 (section 2).
* **Longer strides, as a prototype of your Option B.** New walking, jogging, running and sprinting pictures with a footballer's stride, rendered through the locked Blender D2 pipeline: the same model, proportions, kits, style and settings, with only the movement poses changed. By the agreed measure, foot slide is 39.7 to 41.2% lower than before Q-b1 in the highlights and 43.6 to 44.8% lower in the sampled windows (the first checkpoint was 12 to 15%). The steps are now taken at a natural rate: about 2.0 a second walking (2.3 before), 2.9 jogging (3.4), 3.3 running (3.8), 3.9 sprinting (5.1). This is less than the 60 to 80% I estimated, and section 3 says why. It is a prototype: four kinds of picture are not redone yet, and the full set needs your approval.
* **Coming to a stand.** A walking man now stops on the step he was taking: both feet on the grass a short pace apart, then the back foot drawn up, then standing (four new pictures). The feet move 0.09 m, 0.09 m and 0.07 m through those three changes, where they jumped 0.15 m in one (section 4).
* **A fault in my facing measure, and the fault in the game it was hiding. Please read section 5.** The measure you agreed is about how a man is drawn. My tool did not read three gestures as they are drawn: a man shown a card, a man in dismay, and a celebration with the arms aloft or in the hug. The game turned those men to the camera whatever they were doing, so the beaten side walking back after a goal, and team-mates running to the scorer, were drawn walking or running while facing the camera, whichever way they went. That is 30 to 40 player-seconds in every match's highlights, and it was the same before Q-b1 and at the first checkpoint. The first report's facing figures were therefore too good: as drawn, wrong facing in the highlights was down 75 to 80% at the first checkpoint, not 96 to 100%. I have corrected the game (a man drawn walking or running faces where he goes; he turns to the camera when he stands for the gesture) and the tool. As drawn, wrong facing in the highlights is now 0.0 to 0.1 spells a match, and the camera gestures on a moving man are down 93%.
* **Your targets** (section 6 has every figure):

| Target | Highlights (actual) | Whole matches |
|---|---|---|
| Sudden direction changes: fewer than 3 a match | 0.0 in every sample | 0.0 in every sample (estimate) |
| Genuine wrong-facing spells: 90% fewer | 99.3 to 100% fewer, as drawn | 99.4 to 100% fewer (estimate) |
| Longest wrong-facing spell: 0.5 s or less | 0.00, 0.00, 0.00 and 0.33 s | 0.40, 0.53, 0.60 and 0.00 s. The two over are the drag-back, measured as agreed and kept |
| Carrying the ball on an unchanging picture: below 0.1% | 0.00 to 0.06% | 0.00% |
| Foot slide: investigate 40 to 50% less | 39.7 to 41.2% less | 43.6 to 44.8% less (sampled windows) |
| Unnatural stationary possession: 90% fewer | 95.3 to 98.1% fewer | **Not met as measured.** Actual whole matches: 85.6 to 87.4% fewer (estimate: 83.6 to 95.0%). Apart from the free-kick taker waiting after an offside, which Q-b1 does not touch: 96.0 to 97.0% fewer (section 6) |
| Unexplained collective inactivity: 90% fewer | 94.8 to 98.0% fewer | 95.0 to 96.0% fewer (estimate) |
| Jogging without a reason as a throw-in is taken: four or fewer | 3.1 to 3.4 (actual, every throw-in) | |
| Unnecessary sprinting in stoppages: below 5% | 1.5 to 2.1% (actual, every stoppage) | |
| Distant players rushing back: below 2% | 0.0 to 0.1% (actual, every stoppage) | |

* **Safeguards.** The engine, balance, records, saves, results and statistics are unchanged. With natural movement switched off, every scene is exactly the Q-a closing build's. Ball contact passes in every class across 69,338 contacts, all 182 headers included. Pass timing, the identity of every player and the offside margin are as they were (section 8).
* **Full regression on the final code and artwork.** 66 suites, run after the last change to either: 65 pass. The one that does not is the known setup-time stopwatch kept for Q-c. Two earlier full runs each found something, which was cured in the behaviour, and after the second I ran every measure and the whole regression again from the start. One existing check was changed, with its reason (section 9).
* **Performance.** No optimisation was done. Viewer setup is 6 to 7% slower than the first checkpoint and 35 to 39% slower than the Q-a closing build. On your Galaxy that would be about 370 to 380 ms: under the 400 ms limit but close to it. The frame rate is unchanged unslowed; in the six-times-slowed stand-in it is about a frame and a half a second lower, within the limit. All of it is recorded for Q-c (section 7).
* **Decisions for you** are in section 11: whether to approve rendering the full set of longer-stride pictures, and two smaller ones.

## 1. How to review it on your Galaxy

Two playable offline builds are sent with this report:

* `sm91-1.8.0-matchday-qb1b.html`: the standard game, substitution rules off.
* `sm91-1.8.0-matchday-qb1b-rules-on-preview.html`: the separate preview, substitution rules on.

Both are development builds. On the Home screen the "Development build" card has these, each taking effect from the next match you watch:

* **Natural movement off / on**: the whole of Q-b1 off (the Q-a pictures exactly) or on.
* **Longer strides off / on**: off shows this build's movement on the first checkpoint's walking and running pictures, so the strides can be compared alone.
* **Change stride timing**: shown only while longer strides are off. It is Option A (quicker feet) kept as a development comparison, as you asked.
* **Review actions**, then **A long spell on the ball**: plays the long spells on the ball of the match in hand one after another, so the shielding can be judged without waiting for one to turn up.

These settings are kept in that browser only. A release build never shows or reads them.

What to look for:

* A man kept on the ball for several seconds: does it read as football (a shield, a turn away, a touch, a look), and do the men round him react?
* Walking and running, with and without the ball: the length of stride, the feet on the grass, the changes of pace, and a walking man coming to a stand.
* After a goal: the beaten side walking back and team-mates running to the scorer now face the way they go. This is a visible change to goal celebrations you have already approved, so please look at it as well (section 5).

## 2. The shielding loop

### 2.1 What I found

I measured prolonged possession (a man with the ball for two seconds or more within three metres) in the highlights of twelve matches of each sample at the first checkpoint, with a new tool (`tools/qb1-hold-audit.js`). For every such possession it follows the pictures he is drawn in and counts his shielding, his changes of direction, how often he passes back over the same ground, and how often the same run of pictures comes round again on the same spot. A possession "looks stuck" when he goes over the same ground three times or more, when the same run of pictures comes round three times or more, or when one shielding sequence changes direction four times.

At the first checkpoint:

* The longest unbroken shielding in the highlights was 8.40, 6.47, 5.73 and 8.27 seconds in the four samples. There were 40 to 51 shielding sequences of two seconds or more in each. To tell legitimate prolonged shielding from a loop, as you asked, the tool calls a long shield legitimate when it is not a loop and a man of the other side is within 2.5 metres for at least two thirds of it: 30, 45, 34 and 34 of them were. So most long shields were fair football in themselves. The trouble was the ones that were not, and the sameness of all of them.
* 24, 28, 23 and 25 possessions looked stuck (about two a match), all but one of them while shielding.
* The nearest opponent, when within four metres, was standing still 52 to 53% of the time.

Four causes, all in the presentation:

1. **The same choice, again and again.** Every 1.6 seconds the man chose what to do next. The draw behind the choice was made from numbers that differed only in their last digit from one spell to the next, and that gave results a fixed step apart rather than independent ones, so the same choice came up several spells running. With a challenger close, that meant shield, shield, shield. This is your suspicion exactly: the circumstances had not changed, so neither did the choice.
2. **One unchanging shuffle.** The shield itself was a single side-to-side movement of fixed size and rhythm, so a long shield repeated the same few pictures.
3. **The challenger stood and watched.** The man closing down kept two metres from where the record had the ball. While the man on the ball moved it about within a metre of that spot, the challenger had no reason to move and did not.
4. **The record holds the ball a long time in some highlights.** 32 to 49 possessions of six seconds or more in each sample's highlights. That is the match record and is not changed.

A fifth thing came out of the same look. In the eight seconds that build up to an offside (about 14% of highlight time), my first checkpoint had switched all natural movement off, to protect the offside margin. So in those passages the men round the ball were statues.

### 2.2 What changed

* **A long spell on the ball now develops as a short story**, kept from one moment to the next. Each thing he does is chosen when the last ends, from where he is, where the ball must be played from, where the nearest challenger is, and what he has just done:
  * a **shield**: back to the challenger, one slow step across, 1.1 to 1.7 seconds. Once in a possession, twice only in one of seven seconds or more, never twice running, and always followed by a turn away;
  * a **roll away** from the challenger, 1.2 to 2.0 metres;
  * a **touch** of 0.8 to 1.5 metres, each later one turning 80 to 130 degrees from his last movement, so he does not go back and forth along one line;
  * a **look up**, a third of a second to a second, facing a different option each time;
  * and a walk **back** to where the record has him play it, in time.
* **Team-mates showing for it** no longer swing across and back to one rhythm. Each check is to a new place, of its own size, held for its own time.
* **The man closing him down** now jockeys him: side-on, facing him, at about two metres; he works round towards his own goal's side of the ball, gets tight (1.5 m) to his back when the ball is shielded from him, and goes with the ball when it is moved. This applies only while the man on the ball is in one of these spells, so ordinary pressing is as it was.
* **A man about to lose the ball** keeps moving until 0.3 seconds before the tackle. He used to stand for the last 1.1 seconds waiting for it.
* **Before an offside**, only the defending line and the man it catches are left exactly as they were. Everyone else moves naturally again. The offside margin test is unchanged and passes.

The safeguards you named are kept. He is always within 2.4 metres of where the record plays the ball and able to walk back in time. The last 1.1 seconds before his pass, the strike spot, the receiver's arrival and every contact picture are the game's own. Nobody's identity changes. Nothing in the engine is touched.

### 2.3 The measured effect

**Table 1. Prolonged possession and shielding in the highlights: actual, 12 matches a sample.** Each cell: first checkpoint → now.

| | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Prolonged possessions (2 s or more within 3 m) | 218 → **225** | 268 → **273** | 253 → **258** | 271 → **273** |
| of them, 6 s or more | 32 → **27** | 49 → **45** | 40 → **34** | 46 → **41** |
| with shielding in them | 108 → **62** | 137 → **92** | 106 → **65** | 128 → **64** |
| Seconds drawn shielding | 216 → **91** | 270 → **139** | 223 → **93** | 253 → **85** |
| Longest unbroken shielding sequence | 8.40 s → **1.80 s** | 6.47 s → **1.80 s** | 5.73 s → **1.80 s** | 8.27 s → **1.80 s** |
| Shielding sequences of 2 s or more | 40 → **0** | 51 → **0** | 45 → **0** | 48 → **0** |
| Most changes of direction in one shielding sequence | 7 → **1** | 6 → **1** | 6 → **1** | 7 → **1** |
| Most passes over the same ground in one possession | 6 → **2** | 7 → **3** | 7 → **3** | 8 → **3** |
| Most times the same run of pictures comes round | 3 → **2** | 3 → **2** | 3 → **1** | 5 → **1** |
| Loops (looks stuck) | 24 → **0** | 28 → **2** | 23 → **2** | 25 → **2** |
| of them, while shielding | 24 → **0** | 28 → **2** | 22 → **2** | 25 → **1** |
| Nearest opponent within 4 m and standing, share of the time | 53% → **22%** | 53% → **22%** | 53% → **24%** | 52% → **22%** |

**Table 2. Prolonged possession and shielding in the sampled windows: actual for the windows (20 thirty-second windows of each of 12 matches).** Each cell: first checkpoint → now.

| | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Prolonged possessions (2 s or more within 3 m) | 909 → **907** | 896 → **889** | 860 → **861** | 914 → **913** |
| of them, 6 s or more | 6 → **7** | 11 → **12** | 7 → **7** | 43 → **42** |
| with shielding in them | 173 → **84** | 177 → **85** | 181 → **81** | 169 → **67** |
| Seconds drawn shielding | 187 → **96** | 203 → **94** | 193 → **94** | 189 → **76** |
| Longest unbroken shielding sequence | 4.00 s → **1.80 s** | 5.47 s → **1.80 s** | 3.80 s → **1.80 s** | 4.27 s → **1.80 s** |
| Shielding sequences of 2 s or more | 24 → **0** | 24 → **0** | 27 → **0** | 21 → **0** |
| Most changes of direction in one shielding sequence | 3 → **1** | 6 → **1** | 4 → **1** | 4 → **1** |
| Most passes over the same ground in one possession | 4 → **3** | 7 → **3** | 2 → **2** | 6 → **2** |
| Most times the same run of pictures comes round | 1 → **1** | 3 → **1** | 2 → **2** | 2 → **1** |
| Loops (looks stuck) | 3 → **1** | 6 → **2** | 1 → **0** | 8 → **0** |
| of them, while shielding | 3 → **1** | 6 → **1** | 1 → **0** | 8 → **0** |
| Nearest opponent within 4 m and standing, share of the time | 31% → **23%** | 33% → **24%** | 32% → **24%** | 35% → **27%** |
| Whole-match estimate: loops a match (the windows scaled by open-play time) | 2.24 → **0.75** | 4.50 → **1.50** | 0.76 → **0.00** | 6.03 → **0.00** |

* **Longest shielding** is 1.80 seconds in every sample, highlights and windows alike, and he is drawn shielding for less than half the time he was (85 to 139 seconds in each sample's highlights, from 216 to 270). I have erred on the side of variety: there is now no shielding sequence of two seconds or more at all, legitimate or not. A man kept on the ball a long time with a challenger on his back could fairly shield for longer than that. If on your Galaxy the shields look too brief, how long one may last, and how many there may be in a long spell, are two numbers, not a rebuild.
* **Possessions that look stuck in the highlights**: 0, 2, 2 and 2 in twelve matches. I looked at each. They are possessions of five and a half to eleven seconds in which the record keeps the man in one place, and he goes over the same ground three times while taking touches and looking up. None repeats a run of pictures three times, and none has a shield that changes direction more than once. They are the limit of what can be done without moving where the record has the ball.
* **The challenger standing**: 22 to 24% of the time in the highlights, from 52 to 53%.
* **Unnatural stationary possession** in the highlights is lower again: 0.2 to 0.3 a match, from 0.4 to 0.6 at the first checkpoint. **Collective inactivity** in the highlights is about where it was, at 0.1 to 0.3 a match (table 7, section 6).

## 3. Longer strides: the prototype of Option B

### 3.1 What was made

The library's walk takes steps of 0.50 m and its run steps of 1.03 m. Footballers at the speeds the game moves them take steps of about 0.8 m walking and 1.2 to 2.0 m jogging to sprinting. That mismatch is why the feet slid. The prototype adds four cycles with a footballer's stride, and the game chooses between them and the library's own by speed:

| Picture | Speed | Step length | Frames |
|---|---|---|---|
| The short walk (the library's walk, kept) | under 1.15 m/s | 0.50 m | 8 |
| The long walk (new) | 1.15 to 2.05 m/s | 0.78 m | 12 |
| The trot (the library's run, kept, now used only where its stride fits) | 2.05 to 3.1 m/s | 1.03 m | 12 |
| The jog (new) | 3.1 to 4.5 m/s | 1.17 m | 12 |
| The run (new) | 4.5 to 6.6 m/s | 1.71 m | 12 |
| The sprint (new) | over 6.6 m/s | 1.95 m | 10 |
| Coming to a stand (new, section 4) | | | 4 |

* **The same figure.** Every limb in the new poses keeps its own length to within 2.5 mm, checked by the library suite. The library's old walk and run reached their strides by stretching and squashing the legs between 0.59 and 1.03 m; the new ones do not.
* **The approved pipeline, unchanged.** Rendered by `tools/blender-library/render.sh` under lock `58a929fcc820`. None of the locked files changed. The five reference rows rendered again match the library (one pixel of 6,403 differs at one size, the sampling noise recorded at Stage D-a).
* **Only movement poses are added.** 2,400 pictures at each of the three sizes (50 poses; three hairstyles for an outfield player and for a goalkeeper; eight directions). The 8,600 pictures already in the library are kept pixel for pixel, which the tool that adds the new ones checks.
* **Nothing is taken away yet.** The superseded pictures stay so that "Longer strides off" can show the comparison. The picture sheets are 7.45 MB against 6.05 MB, and the game file 15.1 MB against 13.1 MB. If you approve the full set, the pictures no longer used can go and most of that comes back.
* **Changes of pace keep the same foot forward.** The cycles are lined up so that a change from one to another never swaps the leading foot at the same point of the stride (21 pairs checked, no clash), and a small margin stops a man at a boundary speed flicking between two.

### 3.2 The measured effect

**Table 3. The feet: foot slide in metres for each metre travelled (the agreed measure), and its two parts.** Highlights are actual; the sampled windows are actual for the windows.

| | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Highlights: before Q-b1 → first checkpoint → now | 0.356 → 0.308 → **0.211** (40.7% less) | 0.360 → 0.305 → **0.217** (39.7% less) | 0.360 → 0.309 → **0.212** (41.2% less) | 0.356 → 0.304 → **0.210** (41.1% less) |
| Highlights: now, on the grass / in the air | 0.179 / 0.048 | 0.183 / 0.051 | 0.180 / 0.049 | 0.179 / 0.048 |
| Highlights: this build with the longer strides switched off | 0.306 | 0.304 | 0.309 | 0.303 |
| Highlights: with the ball, before → checkpoint → now | 0.323 → 0.267 → **0.180** | 0.316 → 0.267 → **0.177** | 0.331 → 0.264 → **0.169** | 0.321 → 0.263 → **0.162** |
| Sampled windows: before Q-b1 → first checkpoint → now | 0.351 → 0.308 → **0.194** (44.8% less) | 0.350 → 0.307 → **0.194** (44.6% less) | 0.351 → 0.307 → **0.196** (44.1% less) | 0.352 → 0.303 → **0.198** (43.6% less) |
| Sampled windows: now, on the grass / in the air | 0.169 / 0.039 | 0.169 / 0.040 | 0.170 / 0.041 | 0.172 / 0.042 |
| Sampled windows: this build with the longer strides switched off | 0.309 | 0.308 | 0.308 | 0.304 |
| Sampled windows: with the ball, before → checkpoint → now | 0.305 → 0.252 → **0.161** | 0.310 → 0.254 → **0.164** | 0.310 → 0.252 → **0.164** | 0.308 → 0.253 → **0.163** |

**Table 4. The feet by picture, in the highlights (actual), seed 4242 and the independent seed 2468.** Slide a metre; in brackets the share of the distance covered in that picture.

| Picture | Speed it is used at | Before Q-b1 | First checkpoint | Now | Now: on the grass / in the air |
|---|---|---|---|---|---|
| The short walk (the library's walk) | under 1.15 m/s | 0.439 (11%), 0.447 (11%) | 0.372 (39%), 0.375 (39%) | **0.350 (3%), 0.352 (3%)** | 0.344 / 0.007, 0.347 / 0.006 |
| The long walk (new) | 1.15 to 2.05 m/s | (the short walk: 0.439 (11%), 0.447 (11%)) | (0.372 (39%), 0.375 (39%)) | **0.078 (29%), 0.077 (28%)** | 0.075 / 0.005, 0.075 / 0.005 |
| The trot (the library's run) | 2.05 to 3.1 m/s | 0.333 (83%), 0.336 (83%) | 0.246 (54%), 0.247 (54%) | **0.251 (25%), 0.250 (24%)** | 0.222 / 0.035, 0.221 / 0.035 |
| The jog (new) | 3.1 to 4.5 m/s | (the trot: 0.333 (83%), 0.336 (83%)) | (0.246 (54%), 0.247 (54%)) | **0.187 (27%), 0.185 (27%)** | 0.157 / 0.062, 0.156 / 0.063 |
| The run (new) | 4.5 to 6.6 m/s | (the trot: 0.333 (83%), 0.336 (83%)) | (0.246 (54%), 0.247 (54%)) | **0.305 (9%), 0.307 (9%)** | 0.172 / 0.179, 0.177 / 0.176 |
| The sprint (new) | over 6.6 m/s | (the sprint: 0.419 (2%), 0.415 (2%)) | (0.243 (2%), 0.239 (2%)) | **0.333 (2%), 0.331 (2%)** | 0.193 / 0.180, 0.190 / 0.183 |
| The sprint start (not redone) | the first strides of a sprint | 0.555 (4%), 0.563 (4%) | 0.485 (5%), 0.483 (5%) | **0.533 (6%), 0.533 (6%)** | 0.506 / 0.042, 0.503 / 0.045 |

(the library's sprint, used before: 0.419 before, 0.243 at the checkpoint; 0.415 before, 0.239 at the checkpoint)

The separate foot-slip tool (`tools/foot-slip.js`, 8 matches, 60 three-second windows each, 30 pictures a second), first checkpoint against now:

| | Share of moving time | Steps a second | Foot slide a metre |
|---|---|---|---|
| Walking | 64% | 2.30 → **1.97** | 0.41 → **0.17** |
| Jogging | 31% | 3.40 → **2.94** | 0.21 → **0.25** |
| Running | 4% | 3.77 → **3.26** | 0.50 → **0.43** |
| Sprinting | under 1% | 5.11 → **3.94** | 0.42 → **0.46** |

It finds no picture asked for that the library does not hold (960,960 pictures asked for, 218 different).

What this says, plainly:

* **The walk is the gain.** Walking is about two thirds of the time men spend moving and about a third of the distance. Its slide falls from 0.37 at the first checkpoint (0.44 before Q-b1) to 0.08 with the long walk. Nearly all of the gain since the first checkpoint is there. The trot, jog, run and sprint together read about the same as the library's run and sprint did.
* **With the longer strides switched off, this build measures 0.303 to 0.309**, the first checkpoint's figure. So the improvement is the pictures, not anything else in this iteration.
* **Your caution about my estimate was right.** I estimated 60 to 80%. Measured, it is 40 to 45%. Three reasons:
  1. The agreed measure takes the lower foot as planted in every picture. A running stride has a moment with both feet off the ground, and the measure counts that flight as slide. I have not changed the measure. Beside it I report the two parts: on the grass and in the air. For the new run they are 0.17 and 0.18; for the sprint 0.19 and 0.18. So the jog, run and sprint read no better, or slightly worse, than the library's own pictures did, although their feet now hold the grass better while they are on it and their steps come at a natural rate.
  2. A quarter of the distance is still covered in the trot, which is the library's own picture and reads 0.25 as before.
  3. The sprint start is not redone, and now reads 0.53 against 0.48: it is the old picture timed to the longer run it leads into.
* **No exaggerated strides.** The stride lengths were set from the speeds, and the steps come at about 2.0, 2.9, 3.3 and 3.9 a second, which is how people walk, jog, run and sprint. I did not lengthen anything to reach the number.

### 3.3 What is not done, and the limits

* **Still on the old pictures:** the sprint start, a man walking with the ball in his hands, the run-up to a long throw, the linesman's run with his flag, and the short walk under 1.15 m/s.
* **Between the jog and the run** (about 4.2 to 4.5 m/s) the jog is held at its top step rate and its stride stretched to keep up, so the feet slip slightly more there.
* **From the long walk to the trot**, the most common change of pace, the feet move 0.21 m at the change, against 0.16 m for the old walk to the old run. At the same point of the stride the two never show opposite feet leading, which is what the suite checks. But the trot's feet pass each other a little earlier in the stride than the long walk's, so when the change falls just there one picture has one foot just ahead and the next has the other: the foot-slip tool counts that in 25% of these changes, against none for the old walk to the old run and up to 11% between the other new cycles. A trot drawn to match the new walk, in the full set, would cure it.
* **The sprint start can show just after the sprint** when a man eases and goes again. That rule is as it was.
* **Braking** is unchanged (6.5 m/s each second). A man slowing from a run steps down through the run, the jog, the trot and the walk, and then the new stop.
* **With and without the ball.** The same strides are used with the ball; table 3 has both. The dribbling touch and the other ball pictures are unchanged.
* **Performance:** section 7.

### 3.4 What approval of the full set would mean

A second render through the same locked pipeline, of this order: a sprint start to match the new sprint; the walk with the ball in the hands, the throw's run-up and the linesman's run on the new strides; a trot to match the long walk; a short walk in the new proportions if you want the very slow walk redone too; then the superseded walking and running pictures removed. About an hour of rendering here, then the same measures and the full regression again. None of the wider animation library is reopened.

## 4. Coming to a stand

At the first checkpoint a walking man went from his walking picture straight to standing: the feet jumped 0.15 m on average, because the walk has no picture with both feet together on the ground.

Now, when a walking man stops and has nothing else to do:

1. he is drawn on the step he was taking, both feet on the grass, a short pace apart (whichever foot was leading stays leading);
2. the back foot is drawn up;
3. he stands.

It takes about a third of a second (0.37 s on average). Measured over 8 matches of sampled windows, the feet move 0.09 m into the first picture, 0.09 m into the second and 0.07 m into standing. A man who sets off again before he has stood (778 of 4,878 stops) goes straight back into his walk. A man with an action to make (a pass, a first touch) goes to that action as before.

Stopping from a run is not a separate picture: he slows through the jog, the trot and the walk, and then stops as above.

## 5. A correction to the facing measure, and what it uncovered

### 5.1 What was wrong with my tool

The definition you agreed on 12 December is about how a man is **drawn**: "an outfield man in open play, moving at 0.5 m/s or more, drawn two or more headings (90 degrees or more) from where he is going".

Since 14 November the game has drawn three gestures facing the camera, so that they can be seen: a man shown a card, a man in dismay, and a celebration with the arms aloft or in the group hug. It applied that after choosing which way the man faces, and it applied it whatever he was doing. My tool took the facing from the step before. So for those men the tool did not read what was drawn.

It mattered because the game, quite separately, draws a man walking or running if he is moving while in one of these gestures. The two rules together meant:

* the beaten side walking back to their half after a goal were drawn walking, facing the camera, whichever way they walked;
* team-mates running to the scorer with their arms up were drawn running, facing the camera, whichever way they ran;
* a man who had missed and was jogging back, or a man fouled and getting on with it, the same.

This has been in the game since November. It was not caused by Q-b1, and Q-b1's first checkpoint did not change it. I found it while checking the final measures of this iteration, when one sample showed a wrong-facing spell on a man being shown a card.

### 5.2 What it means for the figures I gave you

**Table 5. The facing figures as my tool read them until this iteration, beside the same builds as drawn.** Each cell: as read / as drawn.

| | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Before Q-b1, highlights (actual): wrong-facing spells a match | 10.4 / 13.2 | 14.5 / 17.5 | 14.3 / 17.9 | 11.3 / 13.8 |
| First checkpoint, highlights (actual): wrong-facing spells a match | 0.2 / 3.3 | 0.3 / 3.5 | 0.2 / 4.1 | 0.0 / 2.8 |
| Before Q-b1, highlights (actual): longest spell | 1.27 s / 2.60 s | 5.07 s / 5.07 s | 5.27 s / 5.27 s | 5.27 s / 5.27 s |
| First checkpoint, highlights (actual): longest spell | 0.47 s / 2.67 s | 0.40 s / 2.60 s | 0.40 s / 2.60 s | 0.00 s / 2.60 s |
| Before Q-b1, highlights (actual): sudden changes a match | 56.8 / 61.0 | 66.2 / 70.8 | 61.0 / 65.5 | 60.0 / 64.7 |
| First checkpoint, highlights (actual): sudden changes a match | 0.0 / 1.5 | 0.0 / 3.1 | 0.0 / 2.3 | 0.0 / 2.2 |
| Before Q-b1, whole match (estimate): wrong-facing spells a match | 466.5 / 470.3 | 418.0 / 421.0 | 441.5 / 448.3 | 437.0 / 443.0 |
| First checkpoint, whole match (estimate): wrong-facing spells a match | 0.7 / 5.2 | 0.8 / 5.3 | 3.0 / 9.9 | 0.0 / 7.5 |
| Before Q-b1, whole match (estimate): longest spell | 5.53 s / 5.53 s | 5.47 s / 5.47 s | 8.20 s / 8.20 s | 6.00 s / 6.00 s |
| First checkpoint, whole match (estimate): longest spell | 0.40 s / 1.60 s | 0.53 s / 1.93 s | 0.60 s / 1.93 s | 0.00 s / 2.00 s |
| Before Q-b1, whole match (estimate): sudden changes a match | 807.8 / 816.8 | 829.5 / 837.0 | 867.8 / 879.0 | 904.5 / 915.8 |
| First checkpoint, whole match (estimate): sudden changes a match | 0.0 / 3.0 | 0.0 / 3.0 | 0.0 / 4.5 | 0.0 / 4.5 |

* **Highlights, first checkpoint.** I reported genuine wrong facing down 96 to 100%, the longest spell 0.47 s or less, and no sudden changes. As drawn it was down 75 to 80% (2.8 to 4.1 spells a match), with spells of up to 2.7 seconds and 1.5 to 3.1 sudden changes a match.
* **Whole-match estimate, first checkpoint.** As drawn, 3.0 to 4.5 sudden changes a match (the target is fewer than 3) and a longest spell of 1.6 to 2.0 seconds, where I reported none and 0.60 s or less.
* **The comparisons were like for like**, since the tool misread before and after in the same way, but the levels were wrong, and the facing targets I reported as met at the first checkpoint were not met as drawn.
* **Most of it lay outside the agreed measure altogether.** The measure counts open play, and most of these pictures come after a goal, when the ball is dead. A new tool (`tools/qb1-front-audit.js`) counts them over the whole of every highlight:

**Table 6. The camera gestures on a moving man, over the whole of every highlight, open play or not: actual, as drawn.** Each cell: before Q-b1 → first checkpoint → now.

| | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Player-seconds a match drawn a quarter turn or more off the way he goes | 30.6 → 30.6 → **2.1** (93.2% less) | 40.5 → 40.0 → **2.7** (93.4% less) | 40.5 → 39.9 → **2.8** (93.1% less) | 38.8 → 37.6 → **2.5** (93.4% less) |
| Spells of 0.3 s or more, a match | 16.8 → 17.3 → **0.9** (94.5% less) | 21.9 → 21.8 → **0.8** (96.1% less) | 20.2 → 20.4 → **1.3** (93.3% less) | 19.2 → 18.9 → **1.2** (93.9% less) |
| Longest spell | 6.00 → 6.00 → **0.60** s | 6.00 → 6.00 → **0.53** s | 10.40 → 10.40 → **0.73** s | 8.53 → 8.53 → **0.53** s |
| (Highlights shown, seconds a match) | 216 | 258 | 227 | 243 |

### 5.3 What I changed

* **The game.** The gestures made to the camera are now made standing. A man who is drawn walking or running faces the way he goes. When he comes to stand in the gesture he turns to the camera, and he turns rather than jumps: never the sudden change of the agreed measure.
* **A man standing for his card, or down** (on his knees after being fouled or brought down, or hurt) now keeps his ground. A man walking past goes round him, and the man on the ball goes by him. Before, either could push him along the grass in his gesture, by most of a metre. Goalkeepers down after a save are left as they were.
* **The tool.** The camera rule now sits inside the game's own facing function, so the tool reads this build as it is drawn. For earlier builds an option (`--as-drawn`) applies the old rule as the game did. The definition is not changed, and the figures already reported are kept and labelled "as read".
* **A new suite**, `test-natural-movement.js`, holds the rule: a man in a camera gesture who walks faces where he walks; one who stands is turned to the camera without a jump; no man in a camera gesture is drawn walking or running a quarter turn off his way for more than half a second in the highlights of six matches (it was up to six seconds); a man shown a card is not moved while it is shown; and with natural movement off, all of it is as it was.

All of it is presentation only, and all of it is off with "Natural movement off".

### 5.4 What is left, and why I did it now

* **What is left:** 2.1 to 2.8 player-seconds a match, spells of 0.73 s at most. It is men in the arms-aloft or hug picture who are still drifting slowly as they arrive in the huddle or are jostled in it, and the turn to the camera itself.
* **A man who misses and keeps running** now simply runs back, facing where he goes. His dismay shows only if he stands. Having him pull up to show it would be a change to what the players do, so I have left it as an option for Q-b2 (`STAGE-Q-BACKLOG.md`, Q20).
* **This was not on your list for this iteration.** I did it because it is the fault your V01 describes, it belongs to Q-b1's own facing rule, and the alternative was to hand you a facing figure I knew to be wrong. It is a small change, and it is easily taken out if you would rather it had waited. Because it changes how goal celebrations you have already approved look, I have listed it for your eye in section 1.

## 6. The targets: every figure

**Table 7. The highlights: actual (every passage shown at the highlights pace, measured whole).** Each cell: before Q-b1 → first checkpoint → now.

| Measure and target | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Unexplained sudden direction changes, a match (fewer than 3) | 61.0 → 1.5 → **0.0** | 70.8 → 3.1 → **0.0** | 65.5 → 2.3 → **0.0** | 64.7 → 2.2 → **0.0** |
| Genuine wrong-facing spells, a match (90% fewer) | 13.2 → 3.3 → **0.0** (100% less) | 17.5 → 3.5 → **0.0** (100% less) | 17.9 → 4.1 → **0.0** (100% less) | 13.8 → 2.8 → **0.1** (99.3% less) |
| Longest genuine wrong-facing spell (0.5 s or less) | 2.60 s → 2.67 s → **0.00 s** | 5.07 s → 2.60 s → **0.00 s** | 5.27 s → 2.60 s → **0.00 s** | 5.27 s → 2.60 s → **0.33 s** |
| Ball-carrying distance on an unchanging picture (below 0.1%) | 1.68% → 0.00% → **0.00%** | 1.37% → 0.06% → **0.06%** | 1.27% → 0.00% → **0.00%** | 0.65% → 0.00% → **0.00%** |
| General foot slide, metres a metre (40 to 50% less, to investigate) | 0.356 → 0.308 → **0.211** (40.7% less) | 0.360 → 0.305 → **0.217** (39.7% less) | 0.360 → 0.309 → **0.212** (41.2% less) | 0.356 → 0.304 → **0.210** (41.1% less) |
| Unnatural stationary possession, a match (90% fewer) | 6.8 → 0.4 → **0.2** (97.5% less) | 8.8 → 0.4 → **0.2** (98.1% less) | 7.2 → 0.6 → **0.3** (95.3% less) | 7.6 → 0.4 → **0.2** (97.8% less) |
| Unexplained collective inactivity, a match (90% fewer) | 4.3 → 0.5 → **0.1** (98.0% less) | 5.5 → 0.2 → **0.2** (96.9% less) | 4.8 → 0.1 → **0.3** (94.8% less) | 7.3 → 0.2 → **0.3** (96.5% less) |

**Table 8. Whole matches: an estimate (20 thirty-second sampled windows of each match, scaled by its open-play time).** Each cell: before Q-b1 → first checkpoint → now.

| Measure and target | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Unexplained sudden direction changes, a match (fewer than 3) | 816.8 → 3.0 → **0.0** | 837.0 → 3.0 → **0.0** | 879.0 → 4.5 → **0.0** | 915.8 → 4.5 → **0.0** |
| Genuine wrong-facing spells, a match (90% fewer) | 470.3 → 5.2 → **2.2** (99.5% less) | 421.0 → 5.3 → **0.8** (99.8% less) | 448.3 → 9.9 → **2.3** (99.4% less) | 443.0 → 7.5 → **0.0** (100% less) |
| Longest genuine wrong-facing spell (0.5 s or less) | 5.53 s → 1.60 s → **0.40 s** | 5.47 s → 1.93 s → **0.53 s** | 8.20 s → 1.93 s → **0.60 s** | 6.00 s → 2.00 s → **0.00 s** |
| Ball-carrying distance on an unchanging picture (below 0.1%) | 1.83% → 0.00% → **0.00%** | 2.24% → 0.00% → **0.00%** | 1.76% → 0.00% → **0.00%** | 1.86% → 0.00% → **0.00%** |
| General foot slide, metres a metre (40 to 50% less, to investigate) | 0.351 → 0.308 → **0.194** (44.8% less) | 0.350 → 0.307 → **0.194** (44.6% less) | 0.351 → 0.307 → **0.196** (44.1% less) | 0.352 → 0.303 → **0.198** (43.6% less) |
| Unnatural stationary possession, a match (90% fewer) | 29.9 → 3.7 → **1.5** (95.0% less) | 45.8 → 6.8 → **7.5** (83.6% less) | 47.2 → 7.6 → **3.8** (91.9% less) | 41.4 → 3.0 → **3.8** (90.9% less) |
| Unexplained collective inactivity, a match (90% fewer) | 54.5 → 1.5 → **2.2** (95.8% less) | 47.3 → 0.8 → **2.3** (95.2% less) | 45.7 → 0.8 → **2.3** (95.0% less) | 76.8 → 0.8 → **3.0** (96.0% less) |

**Table 9. Stoppages: actual, every stoppage of the matches, all kinds together.** Each cell: before Q-b1 → first checkpoint → now.

| Measure and target | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Unnecessary sprinting (below 5%) | 19.4% → 1.4% → **1.5%** | 19.9% → 1.8% → **1.8%** | 18.7% → 1.9% → **1.9%** | 20.2% → 2.1% → **2.1%** |
| Distant men rushing back, time allowing (below 2%) | 0.2% → 0.0% → **0.0%** | 0.1% → 0.0% → **0.0%** | 0.1% → 0.0% → **0.0%** | 0.2% → 0.1% → **0.1%** |
| Men jogging without a reason as a throw-in is taken (four or fewer) | 16.4 → 3.3 → **3.3** | 16.6 → 3.5 → **3.4** | 15.7 → 3.1 → **3.1** | 16.0 → 3.3 → **3.3** |

Notes:

* **The longest wrong-facing spell over whole matches** is 0.53 s (seed 1717) and 0.60 s (seed 2468). Both are the drag-back you have accepted: the man pulls the ball back with his sole while still facing forward. The measurement is the original one and still reports them; the reason is documented in `MATCHDAY-STAGE-Q-B1-MEASURES.md`, section 7.1.
* **Unnatural stationary possession over whole matches** is the one target not met by the measure as agreed, and you asked whether the shielding work would help with it. It did, but not enough to reach 90% as measured, and the reason is one thing.
  * The estimate from the sampled windows (table 8) is 83.6 to 95.0% fewer. Twenty windows a match find only a handful of cases, so it moves about from sample to sample.
  * So I counted every picture of twelve whole matches of each sample. These are **actual whole matches**:

| Unnatural stationary possession, a match (actual whole matches) | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Before Q-b1 → first checkpoint → now | 39.3 → 6.8 → **4.9** (87.4% less) | 44.6 → 7.4 → **6.4** (85.6% less) | 40.9 → 7.3 → **5.7** (86.1% less) | 46.7 → 9.0 → **6.5** (86.0% less) |
| Of which the free-kick taker waiting over the ball after an offside (the same before, at the checkpoint and now) | 3.8 | 4.8 | 4.6 | 4.8 |
| The rest: before Q-b1 → first checkpoint → now | 35.5 → 3.1 → **1.2** (96.7% less) | 39.8 → 2.6 → **1.6** (96.0% less) | 36.3 → 2.7 → **1.1** (97.0% less) | 41.8 → 4.2 → **1.7** (96.0% less) |

  * **What the shielding work did:** the rest fell from 2.6 to 4.2 a match at the first checkpoint to 1.1 to 1.7. Most of that is the man about to be tackled, who no longer stands waiting for it.
  * **What is left is mostly one thing:** after an offside the ball is played back to the man who will take the free kick, and he waits over it until the kick. It happens four or five times a match, it is the same before Q-b1 and now, and Q-b1 cannot change it without changing Stage D's offside scene. The measure counts it because the ball is under his control and the wait reads as open play. I think it is the kind of legitimate pause you described, but I have not reclassified it: the measure is as agreed, and the figures in the first row include it. It is decision 2 in section 11.
  * **The rest**, 1.1 to 1.7 a match, is a man who has just received the ball and stands over it for a second or so before the record has him do anything.
  * **A related figure you should have.** The man on the ball is still (moving under half a metre a second) for a second or more about 36 to 54 times a match over whole matches (estimate). That is about as often as before Q-b1 (35 to 57) and more often than at the first checkpoint (11 to 20), because a shield is now one slow step with his back to the challenger rather than a constant shuffle. Almost all of it is drawn as football: shielding, receiving, winding up a pass. In the highlights it is 3.1 to 3.8 a match (8.8 to 11.2 before Q-b1). If on your Galaxy he looks too static while he shields, the pace of that step is one number.
* **Collective inactivity over whole matches** is 2.2 to 3.0 episodes a match in the estimate, from 46 to 77, and 2 to 4 seconds a match in all, from 85 to 151. The first report gave 0.0 to 0.8 episodes for the first checkpoint; run again on that commit it is 0.8 to 1.5 (section 10). Now it is three or four episodes found in each sample's windows where the first checkpoint had one or two, each a second to a second and a third long, just over the one-second line. That is a small rise on the first checkpoint and I do not want to hide it: it goes with the man on the ball standing in his shield or looking up.
* **Stoppages** are unchanged by this iteration, as intended.

## 7. Performance

No optimisation was done, as instructed. Thresholds and provisional targets are unchanged.

Three builds were measured in turn tonight with nothing else running: the Q-a closing build (`1.8.0-qa3`), the first checkpoint (`1.8.0-matchday-qb1`) and this build.

| Measure | Q-a closing build | First checkpoint | Second iteration |
|---|---|---|---|
| Scene build, `test-phase25.js` on this machine (three rounds each, in turn) | 414, 414, 425 ms | 537, 537, 542 ms | 576, 569, 573 ms |
| Stand-in, unslowed: whole-match setup, rules off | 408 ms | 556 ms | 521 ms |
| Stand-in, unslowed: first half / second half setup, rules on | 334 / 406 ms | 491 / 524 ms | 370 / 519 ms |
| Stand-in, unslowed: frames a second (first / second half) | 60 / 59.8 | 60 / 59.8 | 59.8 / 59.5 |
| Stand-in, unslowed: frames slower than 30 a second | 0.0% / 0.0% | 0.0% / 0.0% | 0.1% / 0.1% |
| Stand-in, six times slowed: whole-match setup, rules off | 2,214 ms | 2,780 ms | 2,759 ms |
| Stand-in, six times slowed: first half / second half setup, rules on | 1,260 / 2,634 ms | 1,641 / 3,478 ms | 1,699 / 3,446 ms |
| Stand-in, six times slowed: frames a second | 59.6 / 58.3 | 59.4 / 58.1 | 57.7 / 56.8 |
| Stand-in, six times slowed: the slowest 1% of frames | 16.8 / 16.8 ms | 16.8 / 16.8 ms | 33.3 / 33.3 ms |
| Stand-in, six times slowed: frames slower than 30 a second | 0.2% / 0.2% | 0.2% / 0.2% | 0.3% / 0.3% |
| Memory as Chrome reports it (unslowed / slowed) | 104 / 110.6 MB | 98.2 / 98.2 MB | 117.3 / 110.6 MB |
| Stand-in calibration (unslowed / slowed) | 70.9 / 448.3 ms | 72.0 / 437.6 ms | 70.6 / 446.2 ms |

What it says:

* **Setup.** The steadiest measure is the scene build. This build is 6 to 7% slower than the first checkpoint, and 35 to 39% slower than the Q-a closing build (the first checkpoint: 28 to 30%). The stand-in's setup readings move by a tenth or more between runs of the same build (the first checkpoint's rules-off figure read 492 ms this afternoon and 556 ms tonight), so they cannot tell the two Q-b1 builds apart. Against Q-a they put this build 11 to 28% slower unslowed and 25 to 35% slower six times slowed.
* **On your Galaxy** the Q-a setup read 273 ms. At the scene build's proportions this build would read about 370 to 380 ms, and the first checkpoint about 350 to 355. That is still under the 400 ms limit, but it is getting close to it, and it is well above the 300 ms target. A run of your device bench on this build would settle it; that is for you to choose.
* **Frame rate.** Unslowed it is the same to within a third of a frame a second. Six times slowed it is about a frame and a half a second lower than the first checkpoint, with the slowest 1% of frames at 33 ms where they were 17 ms, and 0.3% of frames slower than 30 a second where there were 0.2% (the limit is 1%). I think this is the extra pictures: the game makes each picture the first time it is needed, and the men are now drawn in 218 different pictures where they were drawn in 151. I have not confirmed that, and I have not tried to cure it.
* **Memory** as Chrome reports it moves by ten megabytes between runs of the same build, so I draw no conclusion from it. The picture sheets are 7.45 MB against 6.05 MB and the game file 15.1 MB against 13.1 MB while both sets of walking and running pictures are kept.
* **For Q-c.** The measured increase and the planner work behind it are in the optimisation backlog (`STAGE-Q-BACKLOG.md`, Q17), with this iteration's readings added. `test-phase25.js`'s stopwatch stays the known exception.

## 8. Integrity

* **The engine** is byte for byte the Q-a closing build's. `test-presentation-only.js` passes, so the match record, results, statistics, balance and saves are unchanged.
* **With the switch off** (`MD.STYLE.qb1 = false`, or "Natural movement off"), the scenes are exactly the Q-a closing build's: `tools/scene-fingerprint.js --no-qb1` compares 16 scenes (8 matches, C2 on and off) every quarter second, and they are the same.
* **Ball contact** (`tools/ball-audit.js`, 80 matches, 69,338 contacts): every class passes at 100%, and the typical distances are as they were before Q-b1 (a kick 0.21 m, a header 0.00 m).
  * **The header.** All 182 headers pass. The first report said one header was drawn 33 degrees off. That header does not exist at the first checkpoint's commit, nor now (section 10).
  * **The worst kick** is the one known before Q-b1: 4.46 m from the ball (4.50 m before Q-b1), one kick in 65,728 (`s1-w2-36-33-league`, 1468.6 s, Peter Hodges). It had not been recorded in the backlog, so it is now, for Q-b2 (`STAGE-Q-BACKLOG.md`, Q18).
* **Pass timing and identity** are unchanged (section 2.2).
* **The offside margin.** The original requirement is kept and `test-incidents.js` passes on the final code.
* **The camera.** On the phone size, frames with no player in view are 135 in 178,559 (0.76 in a thousand, against the suite's limit of 1.0; the first checkpoint read 134).
* **Substitution rules** stay off in the standard game and on only in the separate preview.

## 9. Full regression

The full regression, 66 suites, was run on the final code and artwork, after the last change to either. 65 passed.

* **`test-phase25.js`** (scene build under 400 ms) is the known setup-time exception, kept for Q-c (`TESTING-BACKLOG.md`, section 3). Its readings on a quiet machine are in section 7.

You asked for a complete result on the final code rather than suites re-run one by one after the last corrections, so this is how that run came about:

1. **A first full run** was stopped at `test-camera.js`: on the smaller phone size, 184 frames in 178,559 with no player in view, against a limit of one in a thousand. The challenger's new jockeying had been applied to any slow man on the ball, and moved the presser about a metre after a kick-off sequence. It now applies only during a long spell on the ball (135 frames; the first checkpoint 134).
2. **The final measures** then found the camera gestures (section 5), which were corrected.
3. **A second full run** found two more, each cured in the behaviour:
   * `test-movement.js`: a check that a man flat out "is drawn in the sprint" asked for the library's sprint picture by name, and the prototype's sprint has another name. Looking at why also showed a real gap: on the first frame after a cut a man could be shown for one frame in the picture of the pace he was last at. The picture is now chosen by his speed whenever it is asked for. **This is the one change to an existing check**: it is kept word for word and made with the longer strides off, and a second check asks the same of the longer strides (`TESTING-BACKLOG.md`, section 19).
   * `test-locomotion.js`: one man gliding 0.8 m in his first-touch picture, having brought the ball down on his thigh while still moving. It is the same movement as at the first checkpoint, where it passed by a hair. Once the ball has dropped, his legs now go from 0.7 m/s, the pace at which every other standing picture gives way to his legs, instead of 1.2. The picture at the contact itself is untouched.
4. **Because the code had changed, everything was run again from the start**: every measure in this report, and the whole regression. The figures in this report and the files in `tools/reference/qb1b-*` are from that last run.

No other existing test was changed. Added: the new suite `test-natural-movement.js` (15 checks), and two checks in `test-blender-library.js` for the new pictures (the same foot forward across all 21 pairs of cycles; every limb its own length).

## 10. Corrections to my first report

Three, all mine:

1. **The facing figures** (section 5): as drawn, the first checkpoint's wrong facing was worse than I reported.
2. **The header.** The first report said one header of 182 was drawn 33 degrees off its line. Run again on the first checkpoint's own commit, all 182 pass and that header is 0 degrees off. The figure came from the code one step before the commit.
3. **Collective inactivity over whole matches at the first checkpoint** was 1.5, 0.8, 0.8 and 0.8 episodes a match, not 0.0, 0.0, 0.0 and 0.8.

The second and third have the same cause: I made the last change before the first checkpoint's commit after those two measures had been run, and did not run them again. For this checkpoint every measure and the full regression were run after the last change to the code and artwork. The first report now carries a note of all three corrections at its head; its figures are left as they were written.

**The screenshots.** The two Galaxy screenshots that were committed by mistake at `d103107` and removed at the first checkpoint hold nothing sensitive: the time, the battery level, part of a file address ("content://com.google"), and the game's own check screen. So, as you said, the history is left as it is.

## 11. Decisions for you

1. **The longer strides.** If you are satisfied with the prototype on your Galaxy, approve rendering the full set (section 3.4). If the stride looks wrong at any pace, say which, and I will adjust the prototype first.
2. **The free-kick taker after an offside** (section 6; `STAGE-Q-BACKLOG.md`, Q19). He waits over the ball four or five times a match, and the agreed measure of unnatural stationary possession counts it. Either leave it counted, in which case the whole-match figure stays at about 86% fewer; or tell me to treat the wait as the stoppage it is, in which case it is about 96%. A third course, for Q-b2 if you want it, is to draw the wait as other free kicks are drawn, with the ball placed. I have changed nothing.
3. **The camera gestures** (section 5). Keep the correction, or take it out until you have looked at it separately.

Q-b2 is not started and will not be until you have completed this review.

## 12. Reproducing

```
node tools/qb1-audit.js --seed 4242 --matches 12 [--subs on] [--stride old] [--json out.json] [--examples]
node tools/qb1-audit.js --seed 4242 --matches 12 --qb1 off --as-drawn            (before Q-b1, as drawn)
node tools/qb1-audit.js --seed 4242 --matches 12 --root <a checkout of b363312> --as-drawn
node tools/qb1-hold-audit.js --seed 4242 --matches 12 [--subs on] [--root <a checkout>] [--examples 12]
node tools/qb1-front-audit.js --seed 4242 --matches 12 [--subs on] [--qb1 off] [--root <a checkout>]
node tools/foot-slip.js --style D --matches 8 --windows 60 [--root <a checkout>]
node tools/ball-audit.js --matches 80 --seed 1991
node tools/scene-fingerprint.js . --matches 8 --seed 77 --no-qb1 --compare <the Q-a closing build's fingerprint>
node test-natural-movement.js
tools/blender-library/render.sh <out> --only <poses>        (the locked pipeline; frames-strides.json lists the new grids)
```

The seeds are 4242 and 1717 (the samples used since the first measures), 2468 (independent, not used while the work was done) and 4242 with the substitution rules on. The results are recorded in `tools/reference/qb1b-*`.
