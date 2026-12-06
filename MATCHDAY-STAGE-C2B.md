# Milestone 4, Stage C2b: throw-ins and long throws

Prepared 6 December 2026 for John's review. **This is the C2b checkpoint: C2c does not begin until John has reviewed it.** No substitution work is authorised. Nothing is merged into `main`, deployed or tagged. The work is on `milestone-4-matchday`, after the completed C2a checkpoint `5434415`, which stays where it is. John's message approving C2a and C2b (6 December 2026, 18:55) is recorded in his words at the end of `MATCHDAY-STAGE-C2A.md`. Build `1.8.0-matchday3j`.

## 1. In short

* **The ball goes out over the touchline and play restarts with a throw-in.** About 19 a match over 240 matches (16.6 routine, 2.5 long), every match with some, at most 36 in one match. Each one follows a pass, interception or clearance that genuinely crosses the line, and the throw always goes to the side that did not put it out.
* **The thrower fetches the ball and carries it** with the existing carrying animation, takes his place with both feet behind the line, and throws from above his head with both hands, both feet on the ground. A routine throw is quick (the ball out to the throw in 5.5 s typically) and short, to a team-mate who comes to meet it, with a second man showing for it.
* **Long throws** come only in the attacking third: the thrower steps back along the line, runs up with the ball above his head and plants his feet before he throws, while the box fills (his side's tall men in, each picked up by a marker, the keeper on his line). The defence heads it clear (82%) or the keeper claims it (17%). Only 3 of 597 long throws ended in a chance, each one a chance the match was already making: **long throws add no goals and no chances to the record.**
* **Not every routine throw-in is shown.** Routine throws carry the play on; none is a highlight of its own. A long throw into the box is a modest attacking moment the programme can show, level with a shot wide: about one match in three shows one. The programme is the same size as at C2a (11.77 highlights a match against 11.72).
* **Opponents stand at least two metres from the thrower**, as the law asks.
* **Review actions** has four new kinds: a routine throw-in, a long throw of any kind, a long throw headed clear or claimed, and a long throw that makes a chance.
* **A correction to the C2a figures:** C2a's ball contacts were measured with the painted pictures' rules. The game draws the Blender pictures, and under those the chest control met the ball 0.49 m off, over its 0.45 m tolerance. That is fixed (0.29 m), and the contact checks now measure both styles.
* **Two decisions for John** (section 7): the camera on the largest desktop screen, which now misses one of its checks by a tenth of a percent, and whether to raise the number of throw-ins towards the "few dozen" of the proposal.
* **Presentation only.** Every official result, scorer, time and statistic is where it was. With C2 switched off (`Matchday.STYLE.c2 = false`) the viewer is exactly C1's.

## 2. What was built

**The illustrative play (`timeline.js`).** Three ways for the ball to go out of play, each only with C2 on, each drawn from C2's own random numbers so the rest of the play is not disturbed: a pass near the flank cut out by a defender who puts it over the line; a clearance towards the flank that goes out; and, when a cross is being made, the cross blocked out for a throw that is then taken long into the box. The thrower is the man of the side nearest the ball, judged by where the last ten seconds of play put him, and he is given the time to get to it at a run. A routine throw goes 6 to 12 m to the nearest team-mate, who comes short. A long throw goes into the box; what comes of it is the defence's (a header clear, or the keeper's catch), except where the match was making a chance anyway.

**The pictures of it (`scene.js`, `behaviour.js`, `interactions.js`).** The ball runs on over the line and stops about 0.6 m beyond it. The thrower runs to it, bends to pick it up, carries it to his place (the existing carry), raises it above and behind his head and brings it over as he lets it go, so the ball is in his hands throughout. He stands behind the touchline: men were never allowed off the pitch before, and the thrower now may be, by up to 0.8 m, from setting off for the ball until he has stepped back on. While he holds it the ball is out of play: dead, and nobody's at his feet; the scene still names him. The opponent nearest the ball stands 3.2 m off him, on the pitch.

**Long throws.** The run-up starts 2.4 s before the throw from 4 m back along the line, and ends with his feet planted before he throws (he moves 0.13 m during the throw itself, against 2.2 m before this was fixed). The box fills from the moment the ball goes out.

**The highlights (`playback.js`).** A long throw into the box, with what came of it, is now a candidate for the programme with the drama of a shot wide or over. Routine throws are never candidates. A long throw that leads to a chance is part of that chance and is shown with it.

**The pictures (Blender D2, checkpoint 8).** Two poses under the lock `58a929fcc820`, scripts and reference pictures unchanged: `throw` (three frames: the ball behind the head, brought over, the follow-through; both feet down in all three) and `throwrun` (six frames: the run-up with the ball above the head). The library is now 876 rows and 21,024 pictures; the three sheets are 4.65 MB (2.88, 1.16 and 0.61 MB) against 4.32 MB at C2a. The library audit has 207 new findings, all in the two throw poses and all of one cause: the arms and the ball are over the head, so the head shows fewer pixels than a standing man's (165, at all three sizes), the eyes are hidden behind an arm from some headings (36), and in the goalkeeper's copy of the pose the gloves are behind his head (4; a goalkeeper never takes a throw-in, but every pose is rendered for him). The first frame of each pose was checked in all eight headings in the reference renders before the sheets were built.

**Review actions.** Four new kinds: `A routine throw-in`, `A long throw: any`, `A long throw headed clear or claimed`, `A long throw that makes a chance`. It still plays a friendly in a copy of the game, never the save, and exists only in a development build.

## 3. Measured

**How often** (240 matches, seed 2026; John asked for 200 or more):

| | A match | Matches with none | Most in a match |
|---|---|---|---|
| The ball over the touchline | 19.1 | 0 | 36 |
| Routine throw-ins | 16.6 | 0 | 33 |
| Long throws | 2.5 | 30 | 9 |
| Long throws headed clear | 2.0 (491 in all) | | |
| Long throws claimed by the keeper | 0.43 (103 in all) | | |
| Long throws making a chance | 0.01 (3 in all) | 237 | 1 |
| Long throws shown in the highlights | 0.31 (75 in all) | | |
| Routine throws shown as a highlight | 0 | | |

The proposal's starting point for throw-ins was "a few dozen a match, as in real matches"; 19 is fewer (section 7). For long throws it was 0 to 3 a match with many matches having none: 2.5 a match, and one match in eight has none.

**The highlights:** 11.77 a match against 11.72 at C2a over the same 240 matches, and the programme's length as the playback measures it 95.4 s against 95.2 s. Throw-ins do not lengthen the programme or interrupt it.

**Ball contacts** (`tools/ball-audit.js --matches 80`, tolerances unchanged), **with the Blender pictures, as the game draws them:**

| | Contacts | Median | 95th percentile | Worst | Tolerance |
|---|---|---|---|---|---|
| Kicks | 66,083 | 0.21 m | 0.27 m | 2.44 m (two over) | 0.60 m |
| Headers, volleys, catches, parries, blocks | 758 | | | all within | as before |
| Chest | 336 | 0.29 m | 0.29 m | 0.34 m (0.49 m at C2a, measured now) | 0.45 m |
| Thigh | 312 | 0.21 m | 0.22 m | 0.25 m | 0.45 m |
| Deflection off a leg | 777 | 0.22 m | 0.41 m | 0.48 m | 0.60 m |
| Throw (new) | 1,505 | 0.20 m | 0.21 m | 0.22 m | 0.50 m |

With the painted pictures' rules every class is within its tolerance except the same two kicks (the throw 0.42 m median, 0.46 m worst).

**The correction to C2a.** At C2a I ran the audit with its default, the painted pictures' rules, and reported every contact within tolerance. Run again with the Blender pictures, C2a's own build has 338 of its 346 chest controls at 0.49 to 0.52 m, over the 0.45 m tolerance: the Blender chest picture meets the ball further from the body than the painted one. C2b moves the man's stance for a chest control (0.12 m), and every chest control is now within (0.29 m). `test-ball.js` and `test-throw.js` now audit both styles, so this cannot slip by again.

**The two kicks over tolerance, and a second sample.** Both are old patterns, not throw-ins: a clearance made 1.8 s after the other side's clearance landed, by a man who was 14 m away (2.44 m), and a man meeting a 38 m pass a second late and playing it on (0.85 m). To see whether they are new, I ran both builds on a second sample of 80 matches (seed 1992): C2a's build has five kicks and one deflection over tolerance there (besides its 308 chest controls), and C2b's seven kicks and one deflection. So a contact of this kind, about one kick in ten thousand, was already there at C2a; the C2a sample happened to have none. I have not changed anything for them. Curing them means changing when the illustrative play lets a man reach the ball after a quick turnover or a long pass, which is outside C2b; I suggest they go to the C2 closeout (C2d), with the tolerances unchanged.

**Tactics as drawn:** a pass 16.9 / 19.5 / 24.5 m (Short / Mixed / Direct) over 2,410 matches (`test-style.js`), a difference of 7.6 m against the 7.5 m minimum, as at C2a. A throw-in is not counted as a pass: the passing style is how a side plays the ball with its feet. Counted as passes, the short throws would pull the figures to 16.8 / 19.4 / 24.3 m, a difference of 7.4 m.

**Performance and memory**, with the thresholds unchanged:

| | C2a | C2b | Limit |
|---|---|---|---|
| Building a match's scene (`test-phase25.js`, clean copy, quiet machine) | 371 ms when measured; 397 and 398 ms this evening, on a slower machine | 379, 387, 389 and 389 ms this evening | under 400 ms |
| The same, warmed up, 20 matches (`tools/scene-profile.js`) | 362 ms | 380 ms | |
| Frames slower than 30 a second, phone stand-in slowed six times (two runs) | 0.2% and 0.1% | 0.23% and 0.14% | under 1% |
| Drawing a frame, 95th percentile | | 9 ms | |
| Player pictures kept ready | 20.8 MB | 23.3 MB | |
| The sheets' copies held in memory | 20.5 MB | 22.4 MB | |
| The page | 10.48 MB | 10.95 MB | |

Slowed six times: a 20-kick shoot-out has no frame slower than 30 a second (worst 67 ms); a penalty none (worst 34 ms). Review actions opens its moment in about 3 s; a routine throw then plays with no slow frame, a long throw with three frames of 50 ms as the run-up pictures are first drawn. The default build plays offline, saves and continues, and continues a painted build's game unaltered in format 4 (`verify-build.js`).

The scene build is within the limit, with little room: run against C2a's own build in the same session it is no slower by `test-phase25.js` and about 5% slower by the warmed-up measure.

## 4. Where the scene-build time goes

John asked (18:55) for the main contributors to the animation setup time, without a large optimisation now. `tools/scene-profile.js` (new) builds 20 matches under the profiler. A match, warmed up, about 380 ms:

| Part | Time a match | Share |
|---|---|---|
| The planner: where every man wants to be, every quarter second (`behaviour.js` plan) | about 200 ms | 55% |
| Moving every man towards his target within his pace, keeping men apart (`trajectories.js`, not counting the planner) | about 110 ms | 30% |
| Working out the ball wherever it is asked for (`interactions.js` ballAt) | about 22 ms | 6% |
| The scene's own work (keys, set-piece windows, take-ons, the C2 ball) | about 25 ms | 7% |
| Actions and control times | about 2 ms | under 1% |
| Garbage collection | about 11 ms | 3% |

Inside those, the single largest pieces of work are the path builder's own loop (92 ms, mostly keeping every pair of men apart, every tick), the planner's own loop (86 ms), each man's place in his side's shape (`shapeFor`, 33 ms), and the steering (24 ms). Where improvements could be made if they are needed, in order of likely gain:

1. **Keeping men apart** compares every pair of the 22 every tick; comparing only men near each other (a coarse grid) would cut most of it: perhaps 40 to 60 ms.
2. **The shape** is worked out for each man separately, though a side's shape changes only with the ball and possession; worked out once a side a tick it would save perhaps 20 to 30 ms.
3. **The planner's quarter-second step** could be longer for men far from the ball, who change their minds slowly.
4. **Small lookups** (a man's role at a moment, the ball's place) are repeated and could be remembered within a tick: perhaps 10 ms.

None of these changes what is drawn, if done carefully, but each would need the full regression and the fingerprints. Nothing has been changed for speed in C2b.

## 5. The visual audit

Three strips from Review actions on a phone-sized page: `c2b-throw-strip.png` (a routine throw: the ball over the line, the thrower bending for it, carrying it, the ball above his head behind the line, the throw to a team-mate who came short, him receiving it), `c2b-longclear-strip.png` (a long throw: the walk back with the ball, the run-up with it overhead, the throw, the ball dropping into a box full of men) and `c2b-longchance-strip.png` (a long throw into the box that makes a chance); `c2b-review-sheet.png` holds all three at half size. The thrower's feet are behind the line, the nearest opponent stands off him, and the label names him while he holds the ball.

## 6. Regression

From a clean copy of the branch after the last change (6 December 2026), **46 of the 48 suites pass, and a 47th passes on a quiet machine**: `test-phase25.js` failed only its timing check (412 ms) while the 80-match audits were running beside it, and passes alone (387 ms). **`test-camera.js` fails one check:** on the largest desktop screen the ball is in view in 99.4% of frames, against 99.5%. Section 7.

* **New:** `test-throw.js` (22 checks): presentation only; the law and the pitch (the ball over the line first, the right side throwing, the ball in his hands from pick-up to throw, from the line, both feet down, from above his head, no opponent within two metres); the play (quick short routine throws to a man who has it, long throws with a run-up into a filled box, ending as the record allows); how often over 200 matches, and that routine throws are never a highlight while a long throw is shown now and then; contacts in both picture styles, the pictures and Review actions. `tools/scene-profile.js`.
* **Changed, because the ball and the thrower can now legitimately be over a touchline** (no limit was loosened): `test-deadball.js` (a ball thrown in from over the line is play restarted, and a ball in the thrower's hands is still out of play while he walks to his place), `test-matchday.js` and `test-phase25.js` (a dead ball, the camera's interest and the thrower may be just over the touchline), `test-highlights.js` (a ball played out for a throw-in is not "a live ball beyond the lines"), `test-names.js` (the thrower is named while he holds the ball), `test-phase25.js` (a throw is a way of striking the ball; the run-up and the throw are allowed actions, as the chest and thigh were at C2a), `test-locomotion.js` (the run-up has legs).
* **Changed, where a check measured less than it said:** `test-highlights.js` asked that no programme be made only of routine incidents, but counted only the chances picked for their drama, not those shown inside a goal or card window; one match in the sample now has its post and its save inside its goal windows. It now counts every chance shown. `test-names.js` counted a name cut short by the end of its sample as a name shown too briefly. `tools/highlight-style.js` (the Short and Direct measure) leaves throw-ins out, as above.
* **Changed to measure more:** `test-ball.js` and `test-throw.js` audit the contacts with the Blender pictures as well as the painted ones.
* **Found and fixed on the way:** a long-throw header clearance going up to 40 m in 1.2 s, which put the ball where nobody could reach it (a header now carries 16 to 25 m, only with C2 on, so the C2-off viewer is unchanged); a presser standing 1.3 to 1.9 m from the thrower (now 3.2 m: 73 of 123 throw-ins had someone within two metres before the fix, none after); the thrower held on the pitch by the touchline and stopping dead against it as he ran for the ball (he may now be behind the line, so he slows naturally and his feet are behind it); the thrower still moving 2.2 m through the throw at the end of his run-up; a tackler shown on the ball from 3 m away (with C2 on, the ball won with a stretch now lies loose until he is on it); the commentary under a routine throw naming the side that put the ball out (it now says "Throw-in to" the side throwing).

## 7. For John's decision

**1. The camera on the largest desktop screen (1920 x 1080).** The camera audit watches a fixed dozen matches. C2b's throw-ins change the illustrative play in them, so the highlights it watches are not quite the ones it watched at C2a, and four of them now end with the ball near the right-hand goal line on the near side (two shots out behind the goal, one off the post, a run to the corner flag) while the camera is at its wider scale. At that scale on that screen the view cannot go far enough into that corner without leaving the painted ground, so the ball is just below the bottom edge for a few seconds: 99.4% of frames against the 99.5% limit. It is the camera's, not the throw-ins': on three other samples of a dozen matches C2a's build and C2b's measure alike (100.0, 100.0 and 99.9% against 100.0, 99.9 and 99.9%). I have not changed the limit. A fix is ready (`tools/proposals/c2b-camera-option.patch`, not applied): where the wider scale cannot hold the ball in that corner but the close scale can, the highlight keeps the close scale. Measured on the audit's dozen: the ball in view 100% on the large screen (and 99.8% in phone landscape, from 99.2%), but the striker and both posts in view through a shot drop from 97.3% to 94.3% on the large screen, and in phone landscape both posts at the shot's arrival from 98.2% to 96.5% and the striker and both posts through a shot from 40.9% to 37.0%. The other screens are unchanged. It changes the camera, so it is outside C2b and would change the C2-off pictures unless kept to C2. **Would you like it applied (for C2 only), or left for the camera work at Stage D?**

**2. How many throw-ins.** 19 a match against the proposal's starting point of "a few dozen". More would mean the ball going out more often in the illustrative play between the recorded moments, and so fewer passes; it would not change what is shown, as routine throws are not highlights. **Keep 19, or raise towards 30 to 40?**

## 8. Limits and what is a little worse

* **The page is bigger:** 10.95 MB against 10.48 MB at C2a, the new pictures; the pictures kept ready 23.3 MB against 20.8 MB.
* **Routine throw-ins are seen in the play behind the fast-forward and in Review actions, not in the highlights,** as John asked; long throws are shown about one match in three.
* **Long throws seldom make a chance** (3 in 240 matches): only where the match was already making one, as John asked.
* **The two rare kick contacts** (above), also present at C2a, are left with the tolerances unchanged.
* **Stopping from a walk** is unchanged, in the backlog as John agreed.

## 9. Next

C2c (finishes, volleys, headers, diving headers and bicycle kicks, with the rare-incident trigger) waits for John's review of this checkpoint. Then C2d (goalkeeping, the knee slide and high fives, and the C2 closeout), the detailed Stage S plan, and Stage D.
