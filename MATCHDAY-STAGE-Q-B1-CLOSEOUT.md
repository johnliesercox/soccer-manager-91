# Stage Q, checkpoint Q-b1, the closeout: the full set of longer strides, the archive, and the final figures

13 December 2026. Build `1.8.0-matchday-qb1c`, checkpoint commit `557a20d` on branch `milestone-4-matchday` (this line added by the documents-only commit after it). For John's short final visual check of the completed stride set. Q-b2 is not started: its proposal is `MATCHDAY-STAGE-Q-B2-PROPOSAL.md`, for approval. Nothing is merged, deployed or tagged. The earlier Q-b1 checkpoints are kept as they were: `b363312` with `23dff04` (build `1.8.0-matchday-qb1`), and `d2b2f89` with `6fd6571` and `ab37969` (build `1.8.0-matchday-qb1b`).

John's approval of the second iteration and his instructions for this closeout (13 December 2026, 08:48) are recorded in his words in `MATCHDAY-STAGE-Q-B1-MEASURES.md`, section 8. Section 9 of that document records the revised definition he approved and how it was applied.

As before, three kinds of figure are kept apart: **actual highlights** (every passage shown at the highlights pace, measured whole), **sampled windows** (20 thirty-second windows of each match, measured whole) and **whole-match estimates** (the sampled windows scaled by each match's open-play time). Where whole matches were measured picture by picture it says "actual whole matches". Every figure in this report was measured after the last change to the code or the artwork.

## 0. In short

* **The full set of longer strides is done**, through the locked Blender D2 pipeline, with the same model, proportions, style and render settings. Each item you approved:

| You approved | What it is now | Its feet, before and after (metres of slide for each metre travelled) |
|---|---|---|
| A matching trot | A new twelve-picture trot between the long walk and the jog (2.05 to 3.1 m/s, about a fifth of all the ground covered) | 0.251 → **0.134** in the highlights |
| The sprint start | A new eight-picture start, low and driving, for the first strides of a sprint | 0.533 → **0.273** in the highlights; 0.361 → **0.156** over whole matches |
| Walking with the ball in the hands | The long walk's legs, and the jog's when he hurries, with the ball held at the waist | 0.383 → **0.133** |
| The long throw-in run-up | The ball carried at the waist while the game draws it there, then above the head, on the jog's legs, a step for every step | 0.688 → **0.146**; his wrists from the ball 0.64 m → **0.15 m** on average |
| The linesman's run | The jog's legs with the flag down, and the run's legs from 4.5 m/s | 0.249 → **0.186** |
| Small adjustments for natural changes | The trot and the sprint start are cut to keep the same foot forward as every other cycle; a man who eases off a sprint leaves its crouch at once; the walk to trot change is smaller | Feet jump at walk to trot 0.21 m → **0.15 m** |
| The very slow walk kept | Unchanged, as you allowed. It is 4% of the ground covered | 0.33 (as it was) |

* **Foot slide by the agreed measure is now 54.6 to 55.5% lower than before Q-b1 in the highlights** (39.7 to 41.2% at the second checkpoint) and 57.5 to 58.3% lower in the sampled windows (43.6 to 44.8%). You said there was no need to chase the original 60 to 80%, and I did not: this is simply what completing the set gave.
* **Nothing else about the movement has changed since the build you approved.** Facing, shielding, stationary possession, standing around and stoppages are, figure for figure, the second checkpoint's (section 6).
* **The superseded pictures are out of the normal build and kept.** Six poses (2,112 pictures a size) moved, pixel for pixel, into an archive that no build reads. A separate **comparison build** puts them back beside the new ones, so the Development card can still show the movement on the earlier pictures (section 4).
* **The offside free kick.** With the taker's wait classified as a stoppage, as you approved, unnatural stationary possession over whole matches is **96.0 to 97.0% fewer** (actual), applied the same way to the before and the after. The original figure, 85.6 to 87.4%, is kept beside it everywhere (section 5).
* **Safeguards.** The engine, balance, records, saves, results and statistics are unchanged. With natural movement switched off, every scene is exactly the Q-a closing build's. Ball contact passes in every class across 69,338 contacts. First-half, camera, replay and player-eligibility safeguards pass (sections 7 and 9).
* **Full regression:** 66 suites on the final code and artwork, 65 passed. The one failure is `test-phase25.js`, the known setup-time stopwatch kept for Q-c (section 9).
* **Performance:** no optimisation, as instructed. Scene construction is unchanged from the second checkpoint and about a third slower than the Q-a closing build (32 to 36% on today's readings); frame pacing is as at the second checkpoint; the normal build carries 768 more pictures a size than the second checkpoint (the game file is 16.07 MB against 15.12). All of it is recorded under Q17 (section 10).
* **Three things I want you to know** (section 3.5):
  1. The linesman needed a second picture. Measured in play, the jog's legs alone were no better than the picture they replaced, because over half of his running is faster than a jog can keep up with. I rendered the same run with the run's legs, stopped the regression that was under way, and ran every measure and the whole regression again afterwards.
  2. The first strides of a sprint are drawn often: about a third of all the ground covered at 4.5 m/s or more is in the sprint start, exactly as with the old picture. The new one is a crouch, so it is more noticeable. If it looks too frequent to you, shortening it is a small rule change, which I have not made.
  3. By the second, stricter foot tool (30 pictures a second, slide for each step), jogging and flat-out sprinting show no gain per metre; walking and running do. Section 3.3 has both tools side by side.
* **Q-b2:** the proposal is ready for you. Its main finding is that the football inside a highlight is being played at almost three times life speed, which bears on everything Q-b1 achieved.

## 1. Your short visual check

Three playable offline files are sent with this report:

* `sm91-1.8.0-matchday-qb1c.html`: the standard game, substitution rules off.
* `sm91-1.8.0-matchday-qb1c-rules-on-preview.html`: the separate preview, substitution rules on.
* `sm91-1.8.0-matchday-qb1c-comparison.html`: the comparison build. It is the standard game carrying the superseded pictures as well, and says so on its title screen. Its saved games are kept apart from the game's and it sends nothing anywhere. You only need it if you want to see old against new.

What to look at, in the standard game:

1. **Any match, open play.** Men moving between a walk and a jog (the trot), and the first strides when a man bursts away (the sprint start).
2. **Home, Development build, Review actions:** "A long throw: any" (the run-up: the ball at his waist, then above his head), and "A routine throw-in" (a man walking to the line with the ball in his hands).
3. **A man carrying the ball to place it:** the taker of a direct free kick or a penalty walking to the spot (Development build, "Review free kicks" and "Review penalties").
4. **The linesman** on the far touchline as play moves along it. He is in view at a full run only rarely (three moments in one whole match I searched), so the jog is what you will mostly see.

In the comparison build, the Development card has two more lines, "Longer strides off / on" and, once the longer strides are off, "Change stride timing". They switch to the pictures of the first two checkpoints from the next match you watch. "Natural movement off / on" is in every development build, as before.

## 2. The stride artwork: what was made

Rendered under the same lock (`58a929fcc820`; the four locked scripts unchanged), for every figure: three hairstyles, outfield and goalkeeper, eight headings, three sizes.

| Pace | Until this closeout | Now | Pictures in the cycle | Metres a cycle |
|---|---|---|---|---|
| Under 1.15 m/s | `walk` (the library's first walk) | kept | 8 | 1.0 |
| 1.15 to 2.05 m/s | `qwalk` (second checkpoint) | unchanged | 12 | 1.56 |
| 2.05 to 3.1 m/s | `stride` (the library's first run) | **`qtrot`** | 12 | 2.05 |
| 3.1 to 4.5 m/s | `qjog` (second checkpoint) | unchanged | 12 | 2.34 |
| 4.5 to 6.6 m/s | `qrun` (second checkpoint) | unchanged | 12 | 3.42 |
| Over 6.6 m/s | `qsprint` (second checkpoint) | unchanged | 12 | 3.9 |
| The first strides of a sprint | `accel` | **`qaccel`** | 8 (were 6) | 2.8 |
| The ball in his hands, walking | `carrywalk` | **`qcarry`** | 12 (were 8) | 1.56 |
| The ball in his hands, hurrying | `carrywalk` | **`qcarryjog`** | 12 | 2.34 |
| A long throw's run-up | `throwrun` | `qcarry` or `qcarryjog`, then **`qthrowrun`** | 12 (were 6) | 2.34 |
| The linesman's run | `flagrun` | **`flagjog`**, and **`flagqrun`** from 4.5 m/s | 12 each | 2.34 and 3.42 |

* **Seven poses are new: 2,880 pictures at each size.** The trot and the sprint start are new cycles, cut as the first four were (every thigh, shin, upper arm and forearm keeps its own length: the largest difference is 1.6 mm). The other five are the long walk's, the jog's and the run's own legs with the arms of the pictures they replace.
* **The run-up.** I measured where the game draws the ball during a long throw's run-up before drawing the picture. The old picture held the arms above the head throughout, though the ball is at his waist for the first two fifths of the run-up; and when it was up, his hands were 0.44 m from it. The new run-up is in two halves to match the ball, and the raised arms go to where the ball is drawn: his wrists are 0.24 to 0.27 m from its middle at every step, as in the throw's own first picture (0.25 m).
* **Every picture already in the library is unchanged**, checked pixel for pixel on its feet line at the three sizes: the 8,888 that stay in the game's sheets and the 2,112 that moved to the archive.
* **The library's own audit** found nothing on an existing picture. On the new ones it found 1,104 things, each of a kind already recorded for the picture it replaces (raised arms read as a larger head, the flag read as a glove, a goalkeeper's hands hidden behind the ball, and so on: `BLENDER-LIBRARY.md`, the closeout's entry). No player's render touches the edge of its cell.
* **The lock check.** The reference rows were rendered again, twice. Four of the five are identical to the lock. The standing row differs by the same single pixel in 6,403 that was recorded at Stage D-a and again at the second iteration; its finished pictures are identical to those of 12 December. No script changed.
* **One small thing for the artwork review (Q10).** The far edge of the linesman's flag is cut by its render cell in four headings, as in every picture of him with the flag down since Stage D-a. A running linesman is only ever drawn in the two headings along his line (13,916 pictures counted in three matches, none in any other), where nothing is cut, so the new pictures match the old ones and each other.

## 3. The measured effect

### 3.1 The agreed measure

**E. The feet: foot slide in metres for each metre travelled (the agreed measure), and its two parts.** Highlights are actual; the sampled windows are actual for the windows.

| | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Highlights: before Q-b1 → first checkpoint → second → the closeout | 0.356 → 0.308 → 0.211 → **0.159** (55.4% less) | 0.360 → 0.305 → 0.217 → **0.163** (54.6% less) | 0.360 → 0.309 → 0.212 → **0.160** (55.5% less) | 0.356 → 0.304 → 0.210 → **0.159** (55.3% less) |
| Highlights: the closeout, on the grass / in the air | 0.127 / 0.059 | 0.129 / 0.063 | 0.128 / 0.060 | 0.128 / 0.059 |
| Highlights: the comparison library, the longer strides off | 0.306 | 0.304 | 0.309 | 0.303 |
| Highlights: with the ball | 0.323 → 0.267 → 0.180 → **0.147** | 0.316 → 0.267 → 0.177 → **0.150** | 0.331 → 0.264 → 0.169 → **0.144** | 0.321 → 0.263 → 0.162 → **0.139** |
| Sampled windows: before Q-b1 → first checkpoint → second → the closeout | 0.351 → 0.308 → 0.194 → **0.146** (58.3% less) | 0.350 → 0.307 → 0.194 → **0.147** (58.0% less) | 0.351 → 0.307 → 0.196 → **0.148** (57.7% less) | 0.352 → 0.303 → 0.198 → **0.149** (57.5% less) |
| Sampled windows: the closeout, on the grass / in the air | 0.121 / 0.051 | 0.122 / 0.051 | 0.122 / 0.053 | 0.122 / 0.054 |
| Sampled windows: the comparison library, the longer strides off | 0.309 | 0.308 | 0.308 | 0.304 |
| Sampled windows: with the ball | 0.305 → 0.252 → 0.161 → **0.141** | 0.310 → 0.254 → 0.164 → **0.140** | 0.310 → 0.252 → 0.164 → **0.142** | 0.308 → 0.253 → 0.163 → **0.142** |

The whole of the gain over the second checkpoint is in the pictures: the same movement, the same speeds, the same measure. The comparison library with the longer strides off (the third and seventh rows) is today's movement on the first checkpoint's pictures: 0.30 to 0.31, as the first checkpoint was.

### 3.2 By picture

**F. The feet by picture, in the highlights (actual), seed 4242 and the independent seed 2468.** Slide a metre; in brackets the share of the distance covered in that picture.

| Pace | Second checkpoint: picture, slide (share) | The closeout: picture, slide (share) | The closeout: on the grass / in the air |
|---|---|---|---|
| Under 1.15 m/s | `walk` 0.350 (3%), 0.352 (3%) | `walk` **0.330 (4%), 0.337 (4%)** | 0.325 / 0.033, 0.331 / 0.028 |
| 1.15 to 2.05 m/s | `qwalk` 0.078 (29%), 0.077 (28%) | `qwalk` **0.076 (30%), 0.076 (30%)** | 0.073 / 0.013, 0.072 / 0.013 |
| 2.05 to 3.1 m/s | `stride` 0.251 (25%), 0.250 (24%) | `qtrot` **0.134 (21%), 0.132 (20%)** | 0.118 / 0.041, 0.116 / 0.042 |
| 3.1 to 4.5 m/s | `qjog` 0.187 (27%), 0.185 (27%) | `qjog` **0.169 (30%), 0.169 (30%)** | 0.136 / 0.072, 0.137 / 0.072 |
| 4.5 to 6.6 m/s | `qrun` 0.305 (9%), 0.307 (9%) | `qrun` **0.292 (9%), 0.293 (9%)** | 0.161 / 0.177, 0.162 / 0.177 |
| Over 6.6 m/s | `qsprint` 0.333 (1.5%), 0.331 (1.6%) | `qsprint` **0.323 (1.6%), 0.330 (1.7%)** | 0.177 / 0.184, 0.188 / 0.179 |
| The first strides of a sprint | `accel` 0.533 (6%), 0.533 (6%) | `qaccel` **0.273 (6%), 0.271 (6%)** | 0.213 / 0.097, 0.215 / 0.096 |

* **The trot is where most of the gain is.** It covers about a fifth of the ground (the shares move by a point or two from the second checkpoint only because a step that spans a change of picture is counted with the picture it ends in; counted directly, the same picture is drawn at each speed as before: between 2.05 and 3.1 m/s the trot is 86.8% of the distance now, and the run it replaced was 86.8% then).
* **The sprint start** halves. By this measure it reads 0.273 because its flight counts as slide; on the grass it is 0.21.
* **The jog, run and sprint** improve a little (0.187 → 0.169, 0.305 → 0.292, 0.333 → 0.323) though their pictures are the same, because their neighbours now hand over to them in step.
* **The very slow walk** is as it was, as you allowed: 0.33, on 4% of the ground.

### 3.3 The steps, by the second foot tool

`tools/foot-slip.js` watches 30 pictures a second and counts steps and how far a foot slides in each. It groups by the game's four movement bands, not by picture, so "jog" here is the trot and the jog together.

| Band (share of the time moving) | Steps a second: before Q-b1 → second checkpoint → closeout | Slide for each metre, by this tool: before → second → closeout |
|---|---|---|
| Walk (64%) | 2.30 → 1.97 → **1.92** | 0.41 → 0.17 → **0.15** |
| Jog (31%) | 3.40 → 2.94 → **2.73** | 0.21 → 0.25 → **0.21** |
| Run (4%) | 3.77 → 3.26 → **3.49** | 0.50 → 0.43 → **0.33** |
| Sprint (under 1%) | 5.11 → 3.94 → **3.93** | 0.42 → 0.46 → **0.42** |

* The steps are now taken at a footballer's rate in every band. The jog band's rate came down again with the trot.
* **By this tool the jog band and the sprint are no better per metre than before Q-b1**, though they look very different: far fewer, longer steps, each sliding a little more. The second checkpoint had made the jog band slightly worse by this tool (0.25), and the trot has brought it back to where it began (0.21). The agreed measure, which follows the lower foot at the highlights' own pace, shows a gain in every picture (3.2). I give both so that neither is taken for more than it is: what you see on your Galaxy is the judge.
* The game asked the library for 960,960 pictures in this sample, 223 different ones; none was missing.

### 3.4 The pictures with legs of their own

Six whole matches, every picture at 15 a second (`tools/reference/qb1c-own-*.txt`). "Old" is the comparison library with the longer strides off: the pictures replaced, chosen exactly as they were.

| | Old picture: slide a metre (on the grass) | Now: slide a metre (on the grass) | Also |
|---|---|---|---|
| The sprint start (about 52,000 m) | `accel` 0.361 (0.361) | `qaccel` **0.156** (0.026) | The old start had no flight: both feet were on the grass throughout |
| The ball in his hands, moving (85 m) | `carrywalk` 0.383 (0.383) | `qcarry` 78%, `qcarryjog` 22%: **0.133** (0.089) | A small sample: it is rare |
| A long throw's run-up (18 m) | `throwrun` 0.688 (0.688) | `qthrowrun`, `qcarryjog`, `qcarry`: **0.146** (0.033) | Steps a second 1.07 → 2.40. Wrists to the ball: mean 0.64 → 0.15 m, median 0.42 → 0.19, worst 1.03 → 0.56. A small sample |
| The linesman's run (9,433 m) | `flagrun` 0.249 (0.143) | `flagjog` 56%, `flagqrun` 44%: **0.186** (0.066) | With `flagjog` alone it read 0.263 (0.142): see 3.5 |
| The referee (he runs on the players' pictures) | 0.303 (0.177) | **0.219** (0.085) | |

The worst wrist-to-ball reading in the run-up, 0.56 m, is the half second in which the game lifts the ball from his waist to above his head faster than an arm can follow. It was 1.03 m.

### 3.5 Changes between cycles, and the three things to know

How far the feet jump when a man changes from one cycle to another (`tools/foot-slip.js`, eight matches):

| Change | Second checkpoint | Closeout |
|---|---|---|
| Long walk to trot | 0.21 m | **0.15 m** |
| Trot to long walk | 0.13 m | 0.11 m |
| Trot to jog | 0.11 m | 0.13 m |
| Jog to trot | 0.17 m | **0.12 m** |
| Sprint start to jog, run, sprint | 0.18, 0.23, 0.32 m | 0.20, 0.25, 0.31 m |
| Jog, run, sprint to sprint start | 0.15, 0.27, 0.33 m | **0.11, 0.18, 0.26 m** |
| Coming to a stand (three changes) | 0.09, 0.09, 0.07 m | 0.09, 0.09, 0.07 m |

* **The adjustments made.** The trot and the sprint start were cut so that the same foot is forward at every point of the game's cycle as in every other cycle (twelve cycles, 66 pairs, no clash: a new check). A man in the sprint start who eases back under 4 m/s is now drawn at once in the stride of his pace; the old rule held the start for three metres or until he fell below 3 m/s, which was harmless with an upright picture and would not have been with a crouch. The old picture, in the comparison build, is chosen exactly as it was.
* **Changes out of the sprint start are as they were**, not better: 0.2 to 0.3 m as he rises into his running stride. Changes into it are smaller than they were.
* **"The leading foot changes sides" at walk to trot** still reads 25% in the tool, as at the second checkpoint. I traced it: the picture never moves on by more than one step at that change (2,935 times it stays, 3,726 times it moves one picture; never more). A man setting off from a stand reaches trotting pace just as his feet pass each other, so the stride's own crossing falls on the change. It is not a skip.

**The three things to know.**

1. **The linesman's second picture.** His new run on the jog's legs measured 0.263 against the old picture's 0.249: no better. The reason was his speed: of the ground he covers at a run, 58% is at 4.5 m/s or more and 23% at 6.6 m/s or more (three matches), and a jog's legs cannot keep up with that. I rendered the same pose on the run's legs (`flagqrun`, 96 pictures a size, the same lock), which is drawn from 4.5 m/s as a player's run is: 0.186 with both. Because this changed the code and the artwork, I stopped the regression that was running and ran every measure and the whole regression again from the start afterwards. Every figure for the players came out identical to the run before it, to the last digit, as it should: only the linesman changed.
2. **The sprint start is drawn often.** Of the ground covered at 4.5 to 6.6 m/s, 34% is drawn in it, and 35% above 6.6 m/s: the same shares as with the old picture (the rule that chooses it is unchanged). The old picture was upright and easy to miss; the new one is a low drive. I think it reads well, but you may find it too frequent. Shortening the start from three metres is a small rule change that I have not made, since it is a change to what the players do and you have not asked for it.
3. **The second foot tool's reading** for the jog band and the sprint, in 3.3.

**Also seen, not touched:** the linesman reaches 9 m/s for short spells keeping up with play. That is the scene's own pace for him since Stage D, not something Q-b1 changed, and he is seldom in view when he does it. It is noted with Q10.

## 4. The superseded pictures: the archive, and the comparison build

You asked for genuinely superseded and unused artwork to come out of the normal build, with the previous assets and checkpoints kept, and the comparison options kept where practical without the final build carrying duplicates.

* **Retired: six poses, 2,112 pictures at each size.** The first run (`stride`), the first sprint start (`accel`), the first sprint (`sprint`), `carrywalk`, `throwrun` and the linesman's `flagrun`. Each is replaced by a longer stride and is no longer drawn by the game.
* **Where they are.** `assets/matchday/archive/D`: three sheets and their indexes in the game's own layout, 1.38 MB. No build reads that folder. Every picture that left and every picture that stayed was checked pixel for pixel on its feet line. Their skeletons, their render lists and the lock's reference picture are kept too, so they can be rendered again; and the commits `b363312`, `d2b2f89` and `ab37969` hold the sheets as they were.
* **The game's sheets now:** 11,768 pictures a size, 8.14 MB (11,000 and 7.45 MB at the second checkpoint; 8,600 and 6.05 MB before Q-b1). The game file is 16.07 MB (15.12 MB; 13.1 MB before Q-b1).
* **The comparison build** (`PREVIEW=compare python3 build.py`) is the game with the archive put back beside the new pictures: 13,880 pictures a size, a 17.95 MB file. Like the rules-on preview it is a separate file with its own saved games, it sends nothing, and it is never deployed or committed. In it the Development card's "Longer strides off" and, once they are off, "Change stride timing" show the pictures of the first two checkpoints, chosen as they were then.
* **In the normal build** those two lines are gone from the Development card, since the pictures they switched to are no longer in it. "Natural movement off / on" stays in every development build: it needs no extra pictures.
* **The tools and tests** that were written for the retired pictures read the same comparison library, so each of those checks still holds the old pictures to what it always asked (section 8).

## 5. The free-kick taker's wait after an offside

You approved classifying the taker's wait over the ball as a legitimate stoppage, applied consistently to the before and the after, with the original figures kept (`MATCHDAY-STAGE-Q-B1-MEASURES.md`, section 9, has the definition).

**C. Unnatural stationary possession over whole matches: actual (12 matches a sample, every picture).** Each cell: before Q-b1 → first checkpoint → second → the closeout.

| A match | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Revised definition (the free-kick taker's wait after an offside is a stoppage) | 35.5 → 3.1 → 1.2 → **1.2** (96.7% fewer) | 39.8 → 2.6 → 1.6 → **1.6** (96.0% fewer) | 36.3 → 2.7 → 1.1 → **1.1** (97.0% fewer) | 41.8 → 4.2 → 1.7 → **1.7** (96.0% fewer) |
| Original definition (the wait counted) | 39.3 → 6.8 → 4.9 → **4.9** (87.4% fewer) | 44.6 → 7.4 → 6.4 → **6.4** (85.6% fewer) | 40.9 → 7.3 → 5.7 → **5.7** (86.1% fewer) | 46.7 → 9.0 → 6.5 → **6.5** (86.0% fewer) |
| The waits themselves | 3.8 → 3.8 → 3.8 → **3.8** | 4.8 → 4.8 → 4.8 → **4.8** | 4.6 → 4.6 → 4.6 → **4.6** | 4.8 → 4.8 → 4.8 → **4.8** |
| Counted in the 12 matches, revised: | 426 → 37 → 14 → 14 | 477 → 31 → 19 → 19 | 436 → 32 → 13 → 13 | 502 → 50 → 20 → 20 |

* The measuring tool now gives both definitions from one pass over the same pictures. Run on unchanged checkouts of each earlier state, it reproduces every original figure already reported exactly, so the two rows differ by the waits and nothing else.
* **By the revised definition the 90% target is met on every sample over whole matches** (96.0 to 97.0% fewer, actual). In the highlights the two definitions give the same figures, because an ordinary offside's highlight ends before the restart.
* The offside sequence itself is not changed. Whether the restart should be shown with the ball placed, as at other free kicks, is in the Q-b2 proposal (part G), as you asked.

## 6. Every target: the final figures

Each cell gives the state before Q-b1, the first checkpoint, the second and the closeout. Apart from foot slide, the closeout's figures are the second checkpoint's: nothing in the movement was changed.

**A. The highlights: actual (every passage shown at the highlights pace, measured whole).** Each cell: before Q-b1 → first checkpoint → second → the closeout.

| Measure and target | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Unexplained sudden direction changes, a match (fewer than 3) | 61.0 → 1.5 → 0.0 → **0.0** | 70.8 → 3.1 → 0.0 → **0.0** | 65.5 → 2.3 → 0.0 → **0.0** | 64.7 → 2.2 → 0.0 → **0.0** |
| Genuine wrong-facing spells, a match (90% fewer) | 13.2 → 3.3 → 0.0 → **0.0** (100% less) | 17.5 → 3.5 → 0.0 → **0.0** (100% less) | 17.9 → 4.1 → 0.0 → **0.0** (100% less) | 13.8 → 2.8 → 0.1 → **0.1** (99.3% less) |
| Longest genuine wrong-facing spell (0.5 s or less) | 2.60 s → 2.67 s → 0.00 s → **0.00 s** | 5.07 s → 2.60 s → 0.00 s → **0.00 s** | 5.27 s → 2.60 s → 0.00 s → **0.00 s** | 5.27 s → 2.60 s → 0.33 s → **0.33 s** |
| Ball-carrying distance on an unchanging picture (below 0.1%) | 1.68% → 0.00% → 0.00% → **0.00%** | 1.37% → 0.06% → 0.06% → **0.06%** | 1.27% → 0.00% → 0.00% → **0.00%** | 0.65% → 0.00% → 0.00% → **0.00%** |
| General foot slide, metres a metre (40 to 50% less, to investigate) | 0.356 → 0.308 → 0.211 → **0.159** (55.4% less) | 0.360 → 0.305 → 0.217 → **0.163** (54.6% less) | 0.360 → 0.309 → 0.212 → **0.160** (55.5% less) | 0.356 → 0.304 → 0.210 → **0.159** (55.3% less) |
| Unnatural stationary possession, a match (90% fewer), revised definition | 6.8 → 0.4 → 0.2 → **0.2** (97.5% less) | 8.8 → 0.4 → 0.2 → **0.2** (98.1% less) | 7.2 → 0.6 → 0.3 → **0.3** (95.3% less) | 7.6 → 0.4 → 0.2 → **0.2** (97.8% less) |
| The same, original definition (kept for transparency) | 6.8 → 0.4 → 0.2 → **0.2** (97.5% less) | 8.8 → 0.4 → 0.2 → **0.2** (98.1% less) | 7.2 → 0.6 → 0.3 → **0.3** (95.3% less) | 7.6 → 0.4 → 0.2 → **0.2** (97.8% less) |
| Unexplained collective inactivity, a match (90% fewer) | 4.3 → 0.5 → 0.1 → **0.1** (98.0% less) | 5.5 → 0.2 → 0.2 → **0.2** (96.9% less) | 4.8 → 0.1 → 0.3 → **0.3** (94.8% less) | 7.3 → 0.2 → 0.3 → **0.3** (96.5% less) |

**B. Whole matches: an estimate (20 thirty-second sampled windows of each match, scaled by its open-play time).** Each cell: before Q-b1 → first checkpoint → second → the closeout.

| Measure and target | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Unexplained sudden direction changes, a match (fewer than 3) | 816.8 → 3.0 → 0.0 → **0.0** | 837.0 → 3.0 → 0.0 → **0.0** | 879.0 → 4.5 → 0.0 → **0.0** | 915.8 → 4.5 → 0.0 → **0.0** |
| Genuine wrong-facing spells, a match (90% fewer) | 470.3 → 5.2 → 2.2 → **2.2** (99.5% less) | 421.0 → 5.3 → 0.8 → **0.8** (99.8% less) | 448.3 → 9.9 → 2.3 → **2.3** (99.4% less) | 443.0 → 7.5 → 0.0 → **0.0** (100% less) |
| Longest genuine wrong-facing spell (0.5 s or less) | 5.53 s → 1.60 s → 0.40 s → **0.40 s** | 5.47 s → 1.93 s → 0.53 s → **0.53 s** | 8.20 s → 1.93 s → 0.60 s → **0.60 s** | 6.00 s → 2.00 s → 0.00 s → **0.00 s** |
| Ball-carrying distance on an unchanging picture (below 0.1%) | 1.83% → 0.00% → 0.00% → **0.00%** | 2.24% → 0.00% → 0.00% → **0.00%** | 1.76% → 0.00% → 0.00% → **0.00%** | 1.86% → 0.00% → 0.00% → **0.00%** |
| General foot slide, metres a metre (40 to 50% less, to investigate) | 0.351 → 0.308 → 0.194 → **0.146** (58.3% less) | 0.350 → 0.307 → 0.194 → **0.147** (58.0% less) | 0.351 → 0.307 → 0.196 → **0.148** (57.7% less) | 0.352 → 0.303 → 0.198 → **0.149** (57.5% less) |
| Unnatural stationary possession, a match (90% fewer), revised definition | 29.1 → 3.0 → 0.7 → **0.7** (97.4% less) | 42.0 → 3.0 → 3.8 → **3.8** (91.0% less) | 44.1 → 4.6 → 0.8 → **0.8** (98.2% less) | 39.9 → 1.5 → 2.3 → **2.3** (94.3% less) |
| The same, original definition (kept for transparency) | 29.9 → 3.7 → 1.5 → **1.5** (95.0% less) | 45.8 → 6.8 → 7.5 → **7.5** (83.6% less) | 47.2 → 7.6 → 3.8 → **3.8** (91.9% less) | 41.4 → 3.0 → 3.8 → **3.8** (90.9% less) |
| Unexplained collective inactivity, a match (90% fewer) | 54.5 → 1.5 → 2.2 → **2.2** (95.8% less) | 47.3 → 0.8 → 2.3 → **2.3** (95.2% less) | 45.7 → 0.8 → 2.3 → **2.3** (95.0% less) | 76.8 → 0.8 → 3.0 → **3.0** (96.0% less) |

**D. The camera gestures on a moving man, over the whole of every highlight, open play or not: actual, as drawn.** Each cell: before Q-b1 → first checkpoint → second → the closeout.

| | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Player-seconds a match drawn a quarter turn or more off the way he goes | 30.6 → 30.6 → 2.1 → **2.1** (93.2% less) | 40.5 → 40.0 → 2.7 → **2.7** (93.4% less) | 40.5 → 39.9 → 2.8 → **2.8** (93.1% less) | 38.8 → 37.6 → 2.5 → **2.5** (93.4% less) |
| Spells of 0.3 s or more, a match | 16.8 → 17.3 → 0.9 → **0.9** (94.5% less) | 21.9 → 21.8 → 0.8 → **0.8** (96.1% less) | 20.2 → 20.4 → 1.3 → **1.3** (93.3% less) | 19.2 → 18.9 → 1.2 → **1.2** (93.9% less) |
| Longest spell | 6.00 → 6.00 → 0.60 → **0.60** s | 6.00 → 6.00 → 0.53 → **0.53** s | 10.40 → 10.40 → 0.73 → **0.73** s | 8.53 → 8.53 → 0.53 → **0.53** s |

**G. Stoppages: actual, every stoppage of the matches, all kinds together.** Each cell: before Q-b1 → first checkpoint → second → the closeout.

| Measure and target | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Unnecessary sprinting (below 5%) | 19.4% → 1.4% → 1.5% → **1.5%** | 19.9% → 1.8% → 1.8% → **1.8%** | 18.7% → 1.9% → 1.9% → **1.9%** | 20.2% → 2.1% → 2.1% → **2.1%** |
| Distant men rushing back, time allowing (below 2%) | 0.2% → 0.0% → 0.0% → **0.0%** | 0.1% → 0.0% → 0.0% → **0.0%** | 0.1% → 0.0% → 0.0% → **0.0%** | 0.2% → 0.1% → 0.1% → **0.1%** |
| Men jogging without a reason as a throw-in is taken (four or fewer) | 16.4 → 3.3 → 3.3 → **3.3** | 16.6 → 3.5 → 3.4 → **3.4** | 15.7 → 3.1 → 3.1 → **3.1** | 16.0 → 3.3 → 3.3 → **3.3** |

* **The one figure over its target** is the longest wrong-facing spell over whole matches on two samples (0.53 s and 0.60 s against 0.5 s). Both are the drag-back with the sole while facing forward, correct football, measured as agreed and kept at your instruction of 12 December.
* **Shielding and long spells on the ball** are as you approved them: the longest unbroken shielding 1.80 s on every sample, none over two seconds, and possessions that look stuck 0, 2, 2 and 2 in the highlights of twelve matches (from 24, 28, 23 and 25). The full tables are in `tools/reference/qb1c-tables.md` (H and I), unchanged from the second checkpoint except one count: the most times the same run of pictures comes round again on one spot reads 2 where it read 1 on four of the eight readings, because the trot's pictures are new. A loop is three, and the number of loops is the same.
* **Camera gestures and celebrations** are as you approved them (table D).

## 7. Integrity and safeguards

* **The engine** is byte for byte the Q-a closing build's. `test-presentation-only.js` passes: the match record, results, statistics, balance and saved games are unchanged. One line was added to that suite's list of art files, for the archive, as its own rules require (section 8).
* **With natural movement switched off** the scenes are exactly the Q-a closing build's: `tools/scene-fingerprint.js --no-qb1` compares 16 scenes (8 matches, C2 on and off) every quarter second, and they are the same.
* **Ball contact** (`tools/ball-audit.js`, 80 matches, 69,338 contacts): every class passes at 100%, all 182 headers included, with every tolerance as it was. The typical distances are unchanged (a kick 0.21 m, a header 0.00 m). The worst kick is still the one known before Q-b1 (4.46 m, Q18), and the next is 0.76 m. The cause of the first was found while preparing the Q-b2 proposal (its part F).
* **The integrated C1 movement safeguards** pass unchanged (`test-movement.js`, `test-locomotion.js`, `test-contact.js`).
* **First half, camera, replays and eligibility.** These pass on the final code: `test-subs-viewer.js` (the first half is built from the first-half record alone; a man not on the pitch never has the ball), `test-incidents.js` and `test-subs-engine.js` (every man of the record is on the pitch at its minute), `test-camera.js` and `test-replays.js`. On the phone size, frames with no player in view are 135 in 178,559 (0.76 in a thousand, against the limit of 1.0), as at the second checkpoint.
* **Coming to a stand** is as it was: the feet move 0.09 m, 0.09 m and 0.07 m through its three changes.
* **Stoppages** are as they were: unnecessary sprinting 1.5 to 2.1%, distant men rushing back 0.0 to 0.1%, men jogging without a reason at a throw-in 3.1 to 3.4.
* **Substitution rules** stay off in the standard game and on only in the separate preview.

## 8. Tests changed and added

`TESTING-BACKLOG.md`, section 20, has each one. In summary:

* **Checks that named a retired picture** (in `test-blender-library.js`, `test-movement.js`, `test-shootout.js` and `test-throw.js`) were all treated the same way. The check as written is kept, word for word, and is made on the comparison library, where the old picture now lives, with the longer strides off where the check is about which picture is chosen. Beside it a new check asks what the game's own sheets now hold or draw. Nothing a check protected has been given up.
* **One line added to a safeguard's list.** `test-presentation-only.js` holds every art file to the Milestone 3 one unless a stage has declared it. The archive is new files, so they are declared, with the reason. No other check of that suite is touched.
* **Checks added with what they check:** in `test-blender-library.js` (37 checks, from 31) the archive, the full set's foot order (66 pairs), limb lengths and the run-up's wrists; in `test-natural-movement.js` a new section of eight checks (23 in all, from 15) for the pictures with legs of their own, the sprint start's easing, the linesman's two runs and the change between them, and what each library draws.
* **No threshold, tolerance or target was changed.**

## 9. Full regression

The full regression, 66 suites, was run on the final code and artwork, after the last change to either. **65 passed.**

* **`test-phase25.js`** (scene build under 400 ms) is the known setup-time exception, kept for Q-c (`TESTING-BACKLOG.md`, section 3). It read 442 ms in this run; its readings on a quiet machine are in section 10. The threshold is unchanged and the test is not altered.

How the run came about:

1. **Before any full run** I ran the fourteen suites nearest the change. `test-presentation-only.js` failed, correctly: the archive's first home was beside the tools, and that suite allows no picture in the repository outside the art folders. The archive was moved under `assets/` and declared in the suite's list (section 8).
2. **A first full run** on the finished stride set was 24 suites in, all passing, when measuring the linesman's run showed that the jog's legs alone were no better than the picture they replaced (section 3.5). I stopped it and added his second picture.
3. **A second full run**, with every measure, passed 65 of 66 (the same stopwatch, 472 ms).
4. **Reading this report through, I found a wrong phrase in the comparison build's own title-screen note**: it sent you to Settings for the Development build card, which is on the Home screen. Correcting it changes one sentence that only the comparison build displays, but that sentence is part of every built file, so the files would no longer have been the ones tested. **Everything was therefore run a third time from the start:** every measure and the whole regression, on a clean copy that builds, byte for byte, the game and the rules-on preview sent with this report (the comparison build is the same sources with the archive's pictures added). This section and the files in `tools/reference/qb1c-*` are from that last run. Every measure came out identical to the second run's.

The performance readings of section 10 were taken between the second and third runs, on the build as it stood before that one sentence was corrected. No code they measure reads it.

The suites whose checks were changed or added ran first (`test-natural-movement.js`, `test-blender-library.js`, `test-movement.js`, `test-shootout.js`, `test-throw.js`, `test-presentation-only.js`), then the ones that draw the linesmen, then the rest.

## 10. Performance

No optimisation was done. Every threshold and provisional target is unchanged. The cost stays recorded under Q17 and will be measured again at Q-b2, Q-b3 and Q-b4, as you asked.

Three builds were measured in turn after the second regression run had finished, with nothing else running: the Q-a closing build (`1.8.0-qa3`), the second checkpoint (`1.8.0-matchday-qb1b`) and this build. The machine was quicker today than on the night of the second report, so compare across a row, not with that report's numbers.

| Measure | Q-a closing build | Second checkpoint | Closeout |
|---|---|---|---|
| Scene build, `test-phase25.js` (three rounds in turn, then three in the opposite order) | 322, 337, 331, 359, 334, 335 ms | 441, 432, 439, 460, 450, 442 ms | 459, 460, 455, 463, 443, 458 ms |
| Stand-in, unslowed: whole-match setup, rules off | 428 ms | 459 ms | 525 ms |
| Stand-in, unslowed: first half / second half setup, rules on | 350 / 344 ms | 333 / 443 ms | 386 / 497 ms |
| Stand-in, unslowed: frames a second (first / second half) | 60 / 59.8 | 59.9 / 59.6 | 59.9 / 59.7 |
| Stand-in, unslowed: frames slower than 30 a second | 0.0% / 0.0% | 0.1% / 0.1% | 0.0% / 0.1% |
| Stand-in, six times slowed: whole-match setup, rules off | 1,749 ms | 2,270 ms | 2,234 ms |
| Stand-in, six times slowed: first half / second half setup, rules on | 1,004 / 2,014 ms | 1,359 / 2,627 ms | 1,249 / 2,633 ms |
| Stand-in, six times slowed: frames a second | 59.4 / 58.0 | 58.6 / 56.7 | 58.4 / 56.3 |
| Stand-in, six times slowed: the slowest 1% of frames | 16.8 / 16.8 ms | 33.3 / 33.3 ms | 16.8 / 33.4 ms |
| Stand-in, six times slowed: frames slower than 30 a second | 0.2% / 0.3% | 0.2% / 0.4% | 0.2% / 0.4% |
| Memory as Chrome reports it (unslowed / slowed) | 104 / 104 MB | 117.3 / 98.2 MB | 124.9 / 124.9 MB |
| Stand-in calibration (unslowed / slowed) | 49.5 / 359.5 ms | 52.3 / 364.6 ms | 58.5 / 360.9 ms |
| Player pictures at each size | 8,600 | 11,000 | 11,768 |
| Picture sheets, three sizes together | 6.05 MB | 7.45 MB | 8.14 MB |
| The game file | 13.1 MB | 15.12 MB | 16.07 MB |

What it says:

* **Scene construction is unchanged from the second checkpoint, and about a third slower than the Q-a closing build.** On the six-round averages it is 336 ms for Q-a, 444 ms for the second checkpoint and 456 ms for the closeout: 32% and 36% over Q-a. The closeout did not touch the code that builds a scene (the two files it changed choose pictures, and this stopwatch does not load them), so the 3% between the two Q-b1 builds is this machine's spread: in the first three rounds the closeout ran last and read higher, in the opposite order the two read the same. The increase you called substantial stands as it was, and is recorded under Q17.
* **On your Galaxy** the Q-a setup read 273 ms. At these proportions this build would read about 360 to 375 ms: under the 400 ms limit, well above the 300 ms target. A run of your device bench on this build would settle it, if you want one.
* **Frame pacing** is as at the second checkpoint: unslowed, 60 frames a second to within a third of a frame; six times slowed, about a frame and a half a second below Q-a, with 0.2 to 0.4% of frames slower than 30 a second (the limit is 1%).
* **The stand-in's setup figures** move by a tenth or more between runs of one build (its calibration read 58.5 ms during the closeout's unslowed run and 52.3 ms during the second checkpoint's), so I do not read the unslowed 525 against 459 as a rise. Six times slowed, where it is steadier, the two Q-b1 builds are the same (2,234 and 2,270 ms).
* **Memory** as Chrome reports it read 124.9 MB in both runs of this build, higher than any earlier reading (98 to 117 MB for the second checkpoint, 104 MB for Q-a). That measure has moved by ten megabytes or more between runs of one build, so I cannot say how much is real; the library is 7% larger, so some rise is to be expected. Recorded under Q17, to be watched at Q-b2.
* **Artwork.** The retirement took 2,112 pictures a size out and the full set put 2,880 in, so the normal build carries 768 more than the second checkpoint: 0.69 MB more in the sheets and 0.95 MB more in the game file. Had the superseded pictures stayed, the file would be 17.95 MB (the comparison build).
* **Planner work** is the second checkpoint's, unchanged.
* **The built game was verified again** because the build script changed (`tools/blender-library/verify-build.js`, run on the final files): opened from the file with the network off it starts, plays a match with every player picture from the Blender library, saves, and continues after being closed; and it continues a game saved by a painted build without altering it.

## 11. The backlog after the closeout

`STAGE-Q-BACKLOG.md` is updated:

* **V01** (facing), **V03** (the man on the ball) and the repetitive shielding: visually approved by you on 13 December.
* **V02** (sliding): completed with the full stride set, subject to your short visual check of this build.
* **V14:** the football kind is done; its performance element stays with Q-c.
* **Q17** (the cost of natural movement): this closeout's readings added; monitored through Q-b2, Q-b3 and Q-b4; for Q-c.
* **Q18** (the worst ball contact): cause found; a correction is proposed in Q-b2.
* **Q19** (the offside restart): the measure's revised definition recorded as approved; how the restart is shown is in the Q-b2 proposal.
* **Q20** (dismay on the run, the last drift in the huddle): a minor observation for Q-b2, not a requirement.
* **Q10** (the linesman's flag): two notes added, the cut edge of the cloth and his top speed.
* **New for Q-b2:** the pace of the highlights (the proposal's part A).

## 12. Reproducing

```
python3 build.py                                  # the game (index.html, soccer-manager-91.html)
PREVIEW=subs python3 build.py                     # the rules-on preview
python3 tools/blender-library/retire_sheets.py --compare build/compare-library
PREVIEW=compare python3 build.py                  # the comparison build
python3 build.py                                  # always finish with the game itself

node tools/qb1-audit.js --seed 4242 --matches 12 [--subs on] [--stride old]      # the agreed measures; both definitions of 5
node tools/qb1-hold-audit.js --seed 4242 --matches 12                            # long spells on the ball, shielding
node tools/qb1-front-audit.js --seed 4242 --matches 12                           # camera gestures on a moving man
node tools/foot-slip.js --style D --matches 8 --windows 60 [--library compare --stride old]
node tools/ball-audit.js --matches 80 --seed 1991                                # ball contact
node tools/scene-fingerprint.js . --no-qb1 --compare <the Q-a fingerprint>       # the switch-off identity
python3 tools/blender-library/retire_sheets.py --check                           # the sheets and the archive
python3 tools/blender-library/audit.py --baseline tools/reference/blender-library-audit.json
python3 tools/blender-library/lock.py --check [--refs <a render of the reference rows>]
```

The outputs of this closeout are in `tools/reference/qb1c-*`. Seeds 4242 and 1717 are the samples the baseline was taken on, 2468 is the independent sample, and "rules on" is seed 4242 with the substitution rules.
