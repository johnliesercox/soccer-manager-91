# Milestone 4, Stage A2: the corners, three matchday defects, the goalkeeper's head, foot slip and names

## Checkpoint report

**Stage A2 is complete. John formally approved it on 2 December 2026 at 14:36, after its closeout: section 15 has his words and identifies the approved build.** What follows is the checkpoint report of 1 December as it was written, then the closeout (section 14).

1 December 2026. **Work has stopped here for your review on your Galaxy. Stage R and Stage B are not started.** Branch `milestone-4-matchday`, build label `1.8.0-matchday2`. Live 1.7.0, `main`, the 1.8.0 candidate at `6baa8d0`, training at `37e642f` and Milestone 3 at `747543d` are all untouched. Nothing is merged, deployed or tagged.

Your answers of 30 November, 16:59, which approved Stage A1 and authorised this stage, are recorded at the head of `MATCHDAY-STAGE-A1.md`.

## The outcome

**Stage A2 is built and tested. The engine is byte for byte what it was; every official result, scorer, card and saved game is unchanged.**

| You asked | Done |
|---|---|
| All four corners rebuilt as one coherent structure: connected terraces, convincing crowd, no holes or exposed undersides, better floodlights | Done. Each corner is now a curved fan of terrace joining the rows of the two stands beside it, with a back wall that runs on from theirs. The two far corners have lattice floodlight pylons. Checked at all three sizes, with the crowd still and risen, for goals by either side. Section 1 |
| The crowd's rise for a goal working across the join | Done. A corner's own people rise with the side they stand with, in step with the stands beside them. Section 1 |
| A corner given and never taken | Cured. 37 of 14,597 corners before, none of 14,560 after. Section 3 |
| A goal kick and a tackle in the same second | Cured. 8 in 8,320 matches before, none after. Section 3 |
| A corner taker drawn metres from the ball | Cured. 5 of 2,652 corners before (the worst by 8 metres), none of 2,646 after (the worst by under half a metre). Section 3 |
| The goalkeeper's cut-off head | Cured. The 24 pictures a size were repainted with the whole figure in them, and no other picture was touched. Section 4 |
| A foot-slip measure, and a cure by matching the legs to the speed | Done, in code, with no new art. At a jog a foot slid 1.15 m a step before and slides 0.62 m now. Section 5 |
| The name of the man on the ball over him, a Names setting on by default, tapping kept, the label never over the ball, never flickering, never off the screen; the scorer named | Done. Section 6 |
| Old reference measurements kept, each updated baseline documented, tests still able to detect unintended change | Done. No old reference was replaced. Section 7 |
| An artwork production manifest | Started: `ARTWORK-MANIFEST.md`. Section 10 |
| (1 December) The crowd of the left-hand end terrace has its back to the camera | Repainted facing the camera; you chose the painting. Section 2 |

**Testing.** All 39 test suites pass on the final build, one of them new (`test-names.js`). One, a timing check, failed by nine milliseconds while two other test runs were sharing the machine and passed when run on its own. The engine is byte for byte the Milestone 3 engine. Drawn the old way with the old art, this stage's code reproduces every old reference exactly (section 7). Every screen was compared with the Stage A1 build: nothing changed except the Names button, and the saved games at the end of the three test journeys are identical to the character.

**Five things you should know:**

1. **The left-hand end terrace was repainted, at your request, with its crowd facing the camera.** You noticed on 1 December that its people had their backs to us although that stand faces the camera. Nine trial paintings were made in two rounds and you chose one ("g5"). The same work gave the stand back its top two rows and its back wall, which its first painting had lost. Section 2.
2. **One corner had to be painted twice.** The first painting of the corner beside the left-hand goal, on the near side, turned the standing crowd into people sitting on grey seats. I painted it three more ways this morning and took the one closest to the terraces. That is the fourth file you downloaded. Section 1.
3. **I found an old blemish in the rising crowd and left it alone.** While the crowd rises for a goal, a dark block can flash for an instant at a seam inside a stand. It is exactly the same on the Milestone 3 build and was not on your list, so it is recorded in the backlog and not cured. The cure is small. Section 11.
4. **The game file has grown by 0.36 MB, to 7.62 MB.** The proposal said the corners would not add to it. They do: a corner is now a full piece of terrace and not a narrow tower, and the two pylons and two end walls are new. Section 1.
5. **A licence point for Stage R.** The advertising boards were painted in November with a depth tool whose larger versions carry a non-commercial licence, and I do not know which version Floyo's node loads. It is the first item in the manifest's list for Stage R. Section 10.

**Decisions for you** are in section 12.

---

## 1. The four corners

**What was wrong.** Each corner was a narrow tower drawn on its own: it did not meet the rows of the stands beside it, the generated crowd of the stands ran on past their ends into it, undersides and holes showed, and the floodlight was a single thin line.

**What is there now.** Each corner is a fan of terrace: curved rows that start as the last rows of one stand and end as the last rows of the next, at the same heights, with a curved back wall that carries on from the stands' walls. The main stand ends in a proper gable wall, and the left-hand end terrace ends in a raked side wall, so no stand is left open at its end. The two far corners carry lattice floodlight pylons with a bank of lamps turned towards the pitch.

**How it was made.** By the existing Option E route and nothing else: the geometry was modelled in Blender by script, in the game's own projection, and the crowd was painted on Floyo with the same models, settings and seed as the stands. Only the people are taken from the painting; every wall, step and barrier is Blender's own, as in the stands. The end walls and the pylons are not painted at all.

**One corner was painted twice.** The first painting of the near left-hand corner (denoise 0.6, the production seed) redrew the standing crowd as people on grey seats. Three more were made in one run on 1 December: one with a new seed at the same strength and two at a lower strength, which keeps closer to the Blender figures. The low-strength one with the new seed was taken. Its crowd is a little bluer than its neighbours'. The run record says which is which.

**Checks.**

* Each corner looked at, at 24, 16 and 12 pixels a metre, with the crowd still and with it risen, and at the largest size for a goal by either side, against the same pictures of the Stage A1 build. `tools/ground-shots.js` takes them.
* The crowd's rise: a corner's people rise with the side they stand with (the two left-hand corners with the home support, the two right-hand ones with the away support) and in step with the stands beside them. While I was checking this I found that a rising corner's lower rows showed over the end of the stand in front of it; the stand in front is now drawn again where the corner is. This was a defect of the new corners, found and cured before you saw it.
* The ground is still painted once and kept, as before; the corners add no work to a frame of play.
* `test-isometric.js`, `test-smooth.js` and the ground-tile reference cover the corners (section 7).

**What I chose, so that you know.**

* **The corners' outer walls are trimmed to match the stands.** The stands' paintings show the top of the back wall and little of its outer face, so a corner with a full wall down to the ground looked heavier than its neighbours. The corner walls are cut to the same look. Giving the whole ground full outer walls is possible later and would need no new painting.
* **No pylons at the two near corners,** as before. One there would stand across the picture.
* **Size.** The corner art was 0.28 MB and is 0.49 MB with the end walls and pylons; the game file is 7.62 MB against 7.26 MB at Stage A1. The pieces are already stored at their smallest (256 colours).

## 2. The left-hand end terrace: repainted facing the camera, and its top rows restored

Two things were wrong with this stand, and neither was on the Stage A2 list.

**Its top was missing.** When the stands were first painted, each painting was cut out with the outline of the game's own generated stand. For three stands that outline was right. For this one it was too low: the painted people of the top two rows, and the back wall behind them, stood above it and were cut off, and the game's generated crowd showed through in their place as a row of crude bright figures along the top edge. I found this while joining the two left-hand corners to that edge, and cured it by cutting the painting out by the Blender render's own outline. The generated figures are no longer drawn under a stand whose painting is whole.

**Its crowd had its back to us.** You saw this on 1 December in a picture of the new corner beside it. The stand faces the camera, so its people should show their faces; they were painted from behind. The cause is the wording used in November, which asked for people "seen from behind their shoulders" for every stand. That is right for the near terrace and the right-hand end, whose people we do see from behind, and wrong for this one.

**What was done, with your agreement at each step.** The stand was painted again from the same Blender render with wording that asks for faces. Round one, three paintings: one faced the camera but was grey and had lost its barriers. You asked for more rounds. Round two, six paintings with more seeds and wording asking for colour and for the white crush barriers: three faced the camera. I showed you the stand in the game with each of the three beside the old one, and you chose "g5": faces to the camera, the white barriers across the rows as in the other stands. The six rejected ones had backs to the camera or a muddled crowd.

**The main stand has the same fault and I have not touched it.** Its crowd is also painted from behind, and it also faces the camera. It is the biggest painting in the ground and has the roof and pillars in it, so it deserves its own trials and your eye on them. It is decision 2 in section 12.

## 3. The three matchday defects

All three are in the pictures between the official moments. None touches a result.

| | What was seen | Before (Milestone 3 build) | After |
|---|---|---|---|
| A | A corner is given in the last seconds of a half and never taken | 37 of 14,597 corners, 1 in 395 | 0 of 14,560 |
| B | A goal kick is placed and in the same second the keeper is drawn off his spot losing the ball | 8 in 8,320 matches, 1 match in 1,040 | 0 |
| C | The man named to take a corner is drawn metres from the ball when it is given | 5 of 2,652 corners more than 3 m away, the worst 8.0 m | 0 of 2,646; the worst 0.45 m |

Counted by a new tool, `tools/defect-audit.js`, over 8,320 matches with the default plan on both sides (the corner taker over 1,200 of them). With the plans the game itself picks, over another 8,320 matches: A was 24 of 13,935 and B was 4; both are now none.

**How.**

* **A.** A corner is no longer given when there is not time to take it before the half ends or the next official moment falls due. The keeper holds the save, or the header is cleared, where the old script sent the ball behind.
* **B.** A keeper restarting from a placed goal kick always plays it: he passes, and the tackle the old script drew on him in that second is gone.
* **C.** The taker is chosen from the men who can run to the flag in the time the picture gives them. Where the old choice could reach it, the old choice stands. Where the man chosen still needs a moment to get there, the corner is given a second or two later so that he arrives as it is given.

**What this changes in a match you watch.** About one match in five is drawn differently somewhere (80 of 376 in the test sample), nearly always from a corner on. The official events are the same in every fact in all 376: the same goals, scorers, cards, minutes and words. Section 7 says how the references were handled.

The cures sit under one switch in `src/matchday/timeline.js`, so each can be shown on and off.

**Not in this stage:** a shot off the woodwork with no rebound drawn, and the ball not quite at a kicker's feet. Both stay in `MATCHDAY-BACKLOG.md`.

## 4. The goalkeeper's cut-off head

The parry (two pictures) and the first picture of getting up, facing east and west, had the head and the reaching arm cut off: lying full length, the figure was longer than the two-metre cell it was painted in. That is 6 pictures for each of the three hairstyles and for the keepers, 24 a size, and nearly half of all parries.

They were painted again in a wider cell, the same size as the dives, by the same route and seed. Twelve paintings were made where the proposal said eight: one for each of the three frames, for each hairstyle and for the keepers. Only the east and west cells were taken from them.

**Evidence.**

* A new check, `tools/visual-rnd/cells_changed.py`, compares the picture sheets cell by cell: exactly those 24 cells changed at each size and no other pixel anywhere.
* Of the 61,248 pictures the game can draw (every kit, hair, skin and size), 792 differ from the Milestone 3 build and every one of them is one of those cells. The other 60,456 are identical.
* The hair audit passes with nothing new, and its list of pictures with a head missing has gone from 72 to none.
* I looked at all 24, old beside new, in kit colours at each size.

## 5. Foot slip

**The measure.** A new tool, `tools/foot-slip.js`, follows every player through whole matches and records how far he travels while one picture of his legs is held, how many steps he takes a second, and how far a planted foot is carried along the grass.

**What it found.** Jogging is two thirds of all movement and was the worst. The run cycle has six pictures but only three different poses, and the stride was fixed at about four metres whatever the speed. A jogging player took two steps a second and each planted foot slid more than a metre.

**The cure.** The legs now keep a cadence that rises with speed, as a runner's does, so the stride shortens at a jog and lengthens at a sprint. It is code only; no picture was repainted.

| Over 10 matches | Share of moving time | Steps a second, before to after | Distance one picture is held | A planted foot slides, a step |
|---|---|---|---|---|
| Jog | 67% | 1.99 to 3.45 | 0.85 m to 0.51 m | 1.15 m to 0.62 m |
| Walk | 32% | 1.59 to 2.16 | | 0.56 m to 0.39 m |
| Run and sprint | under 1% | little changed | | little changed |

The slide is not gone, and cannot be with three poses: halving it again needs in-between pictures, which would be new art. That is a possible later item, not part of this stage.

The older locomotion test (no gliding, no frozen legs, no running on the spot) passes on 5.6 million frames with the new legs.

## 6. Names

* **On the ball.** The name of the man in possession appears above his head, in a small tag with a bar in his team's colour. It follows him. It appears after he has had the ball for a fifth of a second and lingers a third of a second after he parts with it, so a first-time pass does not make it blink.
* **The scorer.** When a goal goes in, the scorer is named at once and stays named for five seconds. The penalty and free-kick takers come with Stage B, as agreed.
* **Never in the way.** The tag sits above the head. If that would put it over the ball or off the edge of the picture, it goes under his feet; if that is no better, it is not drawn for that instant.
* **The setting.** A fourth button under the picture, beside Cam, View and Sound: "Names: on". One tap turns it off and the game remembers. It is on by default. The four buttons fit on a 360-pixel phone.
* **Tapping a player** works exactly as before. If you have tapped the man who is on the ball, only your tag shows.
* **Fast-forward** shows no names.

**Measured** over 10,808 pictures of play: a name was showing in 66% of them; in 92% of those it was on the man the picture has in possession (the rest is the linger); the shortest any name showed was half a second; it was never off the picture, never over the ball, and never blinked. `test-names.js`, 29 checks.

How to play has no section on the match screen, so I have added no sentence about Names; the button says what it does. If you would like one, say so.

## 7. The reference measurements

You asked that the old references be kept, that each updated baseline be documented, and that the tests go on detecting unintended change. This is how each was handled. **No old reference file was changed or removed.**

**The control.** The build can be asked to draw a match as Milestone 3 drew it (`?pictures=m3`, a test aid that is not in the player's interface): the three cures off, the old legs, no names, the old stand ends. With that switch and the old art, this stage's code was compared with the Milestone 3 build:

| Reference | Result of the control |
|---|---|
| 186 match frames (two screen sizes, three cameras, 31 moments) | pixel for pixel identical |
| 61,248 player pictures | identical |
| 1,717 ground tiles, crowd still and risen | pixel for pixel identical |
| 36 match pictures of 1.8.0, every event and position (`scene-1.8.0.json`) | identical in all 36 |
| The identity of default-plan matches with the 1.7.1 builder (`test-style.js` part 1) | identical in 376 of 376 |

So everything that differs in this build differs because of something this stage was asked to do, and each difference is named:

| What now differs | Why | How it is held from now on |
|---|---|---|
| 6 of the 36 reference matches | The corner taker cure. In each, the same corner, in the same second, is taken by a team-mate who can reach the flag | `tools/reference/scene-changes-stage-a2.json` names the six with their reasons. The old reference is still checked: those six must differ from it and the other thirty must be identical. A new reference, `scene-stage-a2.json`, holds all 36 as now drawn |
| 80 of 376 default-plan matches in the style test | All three cures | `test-style.js` part 1 still runs the identity test, with the cures off. A new part 1b counts what the cures change and checks that the official events are the same in every fact |
| 792 of 61,248 player pictures | The 24 repainted cells a size, in every kit and look | `cells_changed.py` checks that exactly those cells changed. The hair audit's list of known cells lost the 72 that were cured; the old list is kept as `hair-shape-known-1.7.1.json` |
| 264 of the 1,717 ground tiles | The four corners, the stand ends beside them, the left-hand end | `tools/tiles-changed.py` places every changed tile on the ground: all 264 lie where a corner, an end wall, a pylon or the left-hand end stands or stood, and all 1,343 tiles that touch none of those are identical to the old reference. The old reference (`ground-tiles-before-smoothness-pass.json`) is still checked, with the 264 named in `ground-tiles-changed-stage-a2.json`. A new reference, `ground-tiles-stage-a2.json`, holds all of them as now painted |
| The match frames | Names, the new legs, the corners | 158 of the 186 frames differ from the Milestone 3 build's and 28 are identical. With `?pictures=m3` and the old art all 186 are identical (the control above), so the 158 are this stage's work and nothing else. A new reference, `frames-stage-a2.json`, holds the frames as now drawn, names included; it was recorded twice and was the same both times |
| Corners never taken, goal kicks lost | Cures A and B | `test-restarts.js` and `test-highlights.js` held these to "rare"; they now hold them to none |

**The safeguard.** `test-presentation-only.js` still holds the engine and every match-viewer module that this stage did not need to change, byte for byte, to the Milestone 3 checkpoint. It now holds the art file by file: every art file is either identical to Milestone 3's or matches a short list of the files this stage said it would change. At Stage A1 the art was held as one figure, which could not have told an intended change from an accident.

## 8. Testing and regression

All of this was run on the final build, with the final art, on 1 December.

| Safeguard | Check | Result |
|---|---|---|
| Results, scorers, cards, injuries, statistics, the random-number sequence | `test-presentation-only.js`: `engine.js` is byte for byte the Milestone 3 engine | Pass |
| The match viewer and the artwork | The same test: every viewer module this stage did not list is the Milestone 3 one; every art file is the Milestone 3 one or on the stage's list | Pass |
| The old matchday references | The control of section 7: 186 frames, 61,248 player pictures, 1,717 ground tiles, 36 reference matches, 376 default-plan matches | All identical |
| The new matchday references | Frames, tiles, player pictures and scenes recorded at this stage; the frames recorded twice | Repeatable; held from now on |
| The three defects | `tools/defect-audit.js`, 8,320 matches, twice (default plans and the game's own) | None of any of the three |
| Names | `test-names.js`, 29 checks over 10,808 pictures | Pass |
| The legs | `test-locomotion.js` (5.6 million frames), `tools/foot-slip.js` | Pass; slide roughly halved |
| The corners and the ground | `test-isometric.js`, `test-smooth.js`, `tools/tiles-changed.py`, pictures at three sizes still and risen | Pass; all 264 changed tiles where the art changed |
| The goalkeeper pictures | `cells_changed.py`, the hair audit, 61,248 pictures one by one | Exactly the 24 cells a size |
| All 39 suites | The whole set, including ratings, reports, scouting, training, tactics, navigation and saves | Pass (one timing check passed on its own, as above) |
| Every screen | 392 screen stops compared with the Stage A1 build, like for like | No differences, apart from the match screen's new Names button |
| The saved game after each journey | The same comparison | Identical to Stage A1's, to the character, in all three journeys |
| The match screen's layout | Every box on it, at eleven screen sizes | Where it was and the size it was |
| Phone and desktop layout | Layout audit at every stop and five sizes; viewport audit | Nothing wider than the screen, off it, cut short or too small |
| Keyboard | Every control at every stop reached by Tab, named, with a focus ring and in view | Pass (4,241 and 4,444 controls: one more each than at Stage A1, the Names button) |
| Saved-game compatibility | Games carried from Stage A1 and from Milestone 3 to this build, and from this build back to Stage A1 | All three pass |
| Offline | Soak audit, 44 checks, with the new cache label | Pass |
| Phone speed | Frame-rate probe at six times slowdown, this build and Stage A1 | Pass. The page's work in a frame: 6.3 ms on average against 5.9; 19.2 ms for the slowest 1% against 20.0 |

**Not run again, and why.** The balance runs (tactics, training, retraining, records, scouting), the save-capacity probes, the comparison under `?rules=1.8` with the frozen candidate, and compatibility with the five older builds before Milestone 3. All of them test the engine or the save code, and neither was touched: the engine is byte for byte the same and the saved games are identical to Stage A1's. The 39 suites, which were run, cover the same ground at smaller scale.

## 9. What I changed in older tests and tools, and why

* **`test-style.js`.** Part 1 runs with the cures off. Part 1b is new (above). Its comparison of official events now compares their facts; one booking in 376 matches is drawn at a different spot on the pitch because the play before it differs, and it is the same booking.
* **`test-shape.js`.** The three checks against the old scene references now name the six redrawn matches; two checks added (cures off: all 36 identical; cures on: the new reference).
* **`test-restarts.js`, `test-highlights.js`.** "Rare" became "none" for defects A and B.
* **`test-locomotion.js`.** It steps a player's legs itself; it now steps them the way the game does.
* **`test-smooth.js`.** It loads the end walls, pylons and the corners' crowd masks, as the game does.
* **`test-presentation-only.js`.** Seven viewer modules are listed as changed by this stage, each with its reason; the art is held file by file.
* **`tools/scene-reference.js`.** `--m3` (cures off), `--cures A|B|C` (one alone), `--changed <list>` (a named list of redrawn matches).
* **`tools/frame-reference.js`, `tools/tile-reference.js`.** They honour `?pictures=m3`.
* **`tools/sprite-reference.js`.** An option to keep one line a picture, to find which pictures differ.
* **`tools/ui-parity.js`.** Two precise kinds of intended change for a comparison: the build label, and a named control added to named screens.
* **`tools/hair-audit.js`.** Its recorded list says when it was recorded.
* **New:** `test-names.js`, `tools/defect-audit.js`, `tools/foot-slip.js`, `tools/ground-shots.js`, `tools/visual-rnd/blender_corners.py`, `corner_paint.py`, `cells_changed.py`.

## 10. The artwork manifest, and Floyo

`ARTWORK-MANIFEST.md` is new. It lists every tool and model used for the art, with the file names, the workflows and settings, what each picture in the game was made from, where the sources and run records are, and the Floyo use by stage. The licence column records what each publisher states, to the best of my knowledge, and is **not yet checked**; checking it is part of Stage R as agreed, and the file says so plainly.

**One thing it turned up.** The advertising boards are the only art in the game still from the November route, and that route estimated a depth map with a Depth Anything V2 node. The small version of that model is under an open licence and the larger ones are non-commercial; I do not know which Floyo's node loads. It may be nothing. If it is something, the cure is one painting by the current route, which needs no estimator.

**Floyo use for this stage.** Twenty-nine paintings (four corners, one corner three more ways, twelve figures, and the left-hand end ten times: once from the old wording and nine trials facing the camera), six contact sheets and one probe. By the runs' own clocks that is 11.7 minutes; your balance fell by 4.9 minutes, from 276.7 to 271.8 (205.1 of the plan's and 66.7 of flex). Partner Nodes: nothing spent, $19.69 as before. The 60 minutes you set aside for Stage R are untouched. Everything went through your Personal Team. No top-up is needed.

## 11. Found and left, and carried forward

* **A dark block at a seam in a rising crowd** (the third thing at the top). **Cured at the closeout, section 14.** It shows for an instant, during a goal celebration, at the join between two sections of the same stand: a small grey one in the left-hand end and a larger dark one in the main stand. Pictures of this build and of the Milestone 3 build at the same instant are pixel for pixel the same there. `MATCHDAY-BACKLOG.md`, section 3a.
* **The foot slide that remains** (section 5) needs in-between pictures.
* **Woodwork with no rebound; the ball not quite at a kicker's feet.** Still in the backlog.
* **The keepers' sheet has one hairstyle.** Unchanged; `ARTWORK-BACKLOG.md`, section D.
* **A mistake of mine.** On 30 November I committed a folder of test screenshots (12 MB) to this branch by accident and removed it in the next commit. The files are gone from the branch but remain in its history. Clearing them needs a forced push, which I will do only if you ask. **You asked on 1 December; it is done, section 14.**

## 12. Decisions for you

1. **Stage A2:** approve it, or tell me what to change after trying it on your Galaxy.
2. **The main stand's crowd** (section 2): it has its back to the camera too. Repaint it facing us, as was done for the left-hand end (a few rounds of trials, a sheet or two for you to download), now or at a later stage, or leave it.
3. **The dark block in a rising crowd** (section 11): cure it now as a small addition to this stage, leave it for a later stage, or leave it in the backlog.
4. **The branch history** (section 11): leave the 12 MB where it is, or let me clear it with a forced push.
5. **What comes next:** Stage R (the art research, under your cap of 60 minutes of FloTime and $10 of Partner Nodes) or Stage B. Neither is started.

**Your answers, 1 December 2026, 13:40.** Stage A2 approved, subject to the two stadium items and the history cleanup. The main stand: repaint now. The dark block: cure now, in all four stands and at their joins with the corners. The branch history: clear it, with a backup and `--force-with-lease`. Then Stage R. Section 14 is the record.

## 13. How to check it

* **To play:** open `soccer-manager-91-1.8.0-matchday2.html`. It runs offline.
* **The left-hand end:** on Whole pitch or Close, the terrace behind the left-hand goal now shows faces, and has its back wall.
* **The corners:** watch any match with the camera on Whole pitch, then on Close as play reaches each corner. A home goal lifts the two left-hand corners with the home support; an away goal lifts the two right-hand ones.
* **Names:** watch a minute of play. Tap "Names: on" under the picture to turn them off and on.
* **The goalkeeper:** a parried shot with the keeper diving along the goal line shows the repainted pictures. They pass quickly; pausing on a save shows them.
* **The legs:** watch a player jog back into position on the Close camera.
* **Tests:** `node test-names.js`, `node test-presentation-only.js`, `node tools/defect-audit.js --seeds 40`.
* **Branch:** `milestone-4-matchday` only. Nothing else has moved.

## 14. The closeout (from 1 December 2026, after your approval)

### 14.1 The dark block when the crowd rises: cured, and the whole ground checked

**What you asked.** Correct the dark block at the seams when the crowd rises for a goal; check all four stands and their joins with the new corners; no visible blocks, gaps or overlapping sections.

**What was wrong, in full.** The game lifted each stand's whole painting in bands, walls and roof and cut ends with it. Looking at every stand and corner turned up four kinds of fault, of which the dark block was the largest:

1. The cut end of one section rose over the next section (the dark block in the main stand, the grey one in the left-hand end).
2. People hidden behind something in front of them rose into view over it: over a dugout, over the end wall, over the stand across a corner, over the front row of the near terrace.
3. People just below the edge of such a thing rose over its edge (a head over a dugout roof).
4. Where two bands met there was a thin line of blended colour, because each band was a stretched slice of the painting.

**The cure.**

* Every stand's painting now knows where its people are (a crowd mask taken from Blender's own crowd pass, as the corners already had). Only people rise; walls, steps, roof, pillars, barriers and cut ends stay where they are.
* Every placing of a rising piece (the sixteen sections of the four stands and the four corner fans) has a rise mask worked out from the game itself: the ground is painted as it is the moment that section is drawn, and again finished, and anything painted later stands in front. A person rises only if he is in view and nothing in front of him lies within the height of the tallest wave above him. Between 1% and 9% of a stand's people are held still this way, and about a quarter of corners A and B, whose lower rows are behind the stands beside them. The near terrace's front row still rises behind the hoardings, which are drawn over it as before. (That was so on 1 December. On 2 December the hoardings were moved behind that row, which now rises in front of them: 14.5.)
* A lifted band is now whole rows of the still picture moved up a whole number of pixels, so nothing is blended.

**The measure.** A new check paints every tile of the ground still and risen, for both sides' goals, at fifteen moments of the tallest wave (a big goal's), with the small generated crowd both sitting and standing, at all three sizes: 5,520 pictures. Every changed pixel must be a piece of the still crowd lifted a little. The crowd seed it uses is one the masks were not made with.

| Size | Pixels that were not lifted crowd, Stage A2 checkpoint | Now | Largest block, checkpoint | Now |
|---|---|---|---|---|
| 24 px a metre (Close) | 13.4% | 0.02% | 42,495 px | 51 px |
| 16 px a metre | 14.0% | 0.02% | 19,372 px | 23 px |
| 12 px a metre (Whole pitch) | 15.3% | 0.05% | 11,587 px | 21 px |

What is left is single pixels along the edges of the masks and one sliver of 51 pixels at a section's foot at the close size, smaller than a spectator's head. The check fails on anything over 64 pixels.

**What did not change.** The still ground: all 1,716 tiles are pixel for pixel the Stage A2 tiles. Of the 186 reference match frames, 41 differ from the Stage A2 reference and every one of them is a moment of a goal celebration (0.3 to 4 seconds after each of the three goals); the other 145 are identical. The control (this code with the Milestone 3 art, drawn the Milestone 3 way) is still pixel for pixel Milestone 3: 186 frames, 61,248 player pictures, 1,717 tiles. A painting with no mask rises exactly as before, which is why.

**Speed.** The one-minute phone probe (your Galaxy's size, the processor slowed six times, the same match as before) gives 57.2 frames a second against 57.1 at the Stage A2 checkpoint, 11 frames slower than 30 a second against 12, and the page's own work 6.1 ms a frame against 6.3. The frames inside the three celebrations average 6.8 ms against 6.5, and none is slow. The people of each section are cut out before kick-off, with the crowd strips, so that the first goal does not have to make them in the middle of a frame (it cost one frame of 50 ms before I moved it).

**Size.** The masks add 0.14 MB to the game (7.62 to 7.77 MB).

**Files.** `src/matchday/renderers/iso-stadium.js`, `src/matchday/iso-assets.js`; the metadata of the four stands and four corners at three sizes (the pictures themselves are untouched); `tools/visual-rnd/crowd_masks.py`, `tools/rise-masks.js`, `tools/crowd-rise-audit.js`, `test-crowd-rise.js`. After any change to the ground's art or layout: `crowd_masks.py`, build, `rise-masks.js`, build, `test-crowd-rise.js`.

### 14.2 The branch history: cleared

The 12 MB of test screenshots are gone from the history of `milestone-4-matchday`, and from nowhere else.

* **Backup first.** The branch as it was is kept in three forms: a local branch `backup/milestone-4-matchday-before-history-cleanup` at `5932959`; a git bundle of it, `milestone-4-matchday-before-history-cleanup-5932959.bundle` (13.5 MB, verified); and a copy of the playable build. They are in the working copy this work is done in, not on GitHub. Say if you would like the bundle sent to you to keep.
* **No surprises on the remote.** Before the push the remote branch was at `5932959`, exactly where I had left it, and all twelve remote references were listed and saved.
* **`--force-with-lease`, naming that commit.** The push would have been refused had anyone moved the branch. It was accepted.
* **Nothing else moved.** The twelve references were listed again afterwards: the other eleven are identical, including `main` (`cde3c8f`), the frozen `release-1.8.0-rc1` and `milestone-1-tactics` (`6baa8d0`), `milestone-2-training` (`37e642f`), `milestone-3-ratings` (`747543d`) and the tag `v1.7.0`.
* **The content is unchanged.** The file tree at the new head is identical to the tree at the old head, object for object, so every source file, every piece of approved art and both built game files are byte for byte what they were. The playable build made from it has the same fingerprint (`ab4e5242...`).
* **Earlier checkpoints kept.** Every commit up to and including `084cd9e` is untouched, so Stage A1 is still `bc69b6a`.
* **The new references.** Only the commits after the mistake were made again, each with its message and content as before:

| Was | Is now | What it is |
|---|---|---|
| `18c4db7` | `1bc2be6` | the commit that had the screenshots in it, now without them |
| `a563e42` | (gone) | the commit that only removed the screenshots |
| `478dc36` | `813c8c8` | |
| `d6e5db4` | `94a2a4f` | |
| `6228817` | `a5d7d1d` | |
| `5932959` | `30527af` | the Stage A2 checkpoint as you approved it |

* **GitHub may keep the old commits for a while** where nothing points to them. They are not in the branch, and a fresh copy of the repository does not fetch them.
* **So that it cannot happen again.** Audit output folders are ignored by git, and `test-presentation-only.js` now fails if any picture or recording is tracked or staged outside the art folders (`assets/`, `legacy/`, the Blender reference measurements in `tools/visual-rnd/refs-pieces/`, and the two app icons). I also stopped adding files wholesale: each commit names its files.

### 14.3 The main stand's crowd: repainted facing the camera (your choice, p2)

**What you asked.** Repaint the main stand's crowd facing the camera, by the method that worked for the left-hand end: controlled trials and a contact sheet; keep the stand's geometry, roof, pillars and barriers; keep the crowd consistent with the stands and corners round it.

**What was done.**

* **Round one, 1 December: eight trials** (five seeds, two strengths) from the November render, shown to you in the game. You liked the people of the seventh ("h7") and saw something odd at the stairwell in every one. The cause was the model, not the painter: the Blender stand had no stairway, so each painting invented one where two sections met.
* **The model was given a stairway.** `blender_pieces.py --gangway 1.6` leaves a clear flight of pale steps at the end of each 24 m section and seats nobody on it. Nothing else of the stand changed.
* **Round two, 2 December: eight trials** round h7's recipe (its seed at three strengths, and five other seeds), shown in the game at two places along the stand and at the join with corner A. The stairway is a clean, empty flight of steps in the trials built on h7's seed. **You chose the second ("p2": seed 19910558, strength 0.5).**
* The painting is let in only where the Blender crowd is, so the roof, pillars, back wall, steps and section ends are the model's own pixels.

**What you should know about it.**

* The people of p2 are a little larger than the people of the corners and the other three stands. I showed you the join with corner A before you chose. Of the three trials on h7's seed, p2 has the smallest people.
* The painter added a low fence along the front of the terrace that was not asked for. It lies inside the crowd's area, so it is in the game.
* Floyo refused the second round four times on 1 December (its own fault that day, section 14.6) and took it at the first attempt on 2 December.

### 14.4 The corners: all four repainted, and the stands drawn at their true size

This was not in your message of 13:40. You raised it at 15:41 on 1 December with a picture of corner A, and I record here what you then asked for and chose.

**The join of corner A and the left-hand end** (your picture of 16:22, the two stands "do not join correctly"). The cause was in how the game placed the stands, not in the painting. Three of the four stands were squeezed a little so that a whole number of sections filled their length, which drew their back walls and rows a few pixels short of where the corners expect them. **Every stand is now drawn at its true size**, the last section laid over the one before it. You approved this at 16:33 ("Yes adopt it"). The ragged line of pale figures at the foot of corner A beside the main stand (the generated crowd's first strip showing past the painted corner) is also gone.

**The four corners, repainted** as the left-hand end was: controlled trials, each put into the game beside its neighbours, and you chose.

| Corner | Faces | Trials | Your choice |
|---|---|---|---|
| A | the camera | 8 | **j6** (1 December): "natural blend across the other stands and the continued railing". I had proposed j1; on a closer look its people were smaller and squarer than the stands' and you were right |
| B | side on, towards the pitch | 8 | **k2** (1 December) |
| C | away from the camera | 8, none good enough; then 16 more at your request, with wording against fences, steps and bare concrete | **q2** (2 December) |
| D | side on, towards the pitch | 8 | **n1** (1 December) |

Corner B's first eight paintings were made by Floyo and never reached its storage; the run was made again.

### 14.5 The advertising boards: replaced, and moved behind the front row

**The licence** (your instruction: if the depth model cannot be shown to be fit for commercial use, replace the boards from our own Blender depth maps by a verified route). `ARTWORK-MANIFEST.md`, section 9: the November boards came through a depth estimator whose default model is non-commercial, and our record does not show which model file ran. **They are gone from the game.**

**The new boards.**

* Round one (1 December): plain coloured Blender boards for the painter to letter. Not good enough: the painter left the panels almost plain.
* Round two (2 December): **the marks are our own drawing.** `blender_pieces.py --only boards --board-marks` puts a made-up emblem and a row of letter-like blocks on each panel, from a seeded script; they spell nothing. The boards are also a little taller and brighter than the first model's.
* You asked to see both ways: the boards as we drew them, with no painter at all, and the same boards styled by the painter (four pairs). The painter turned some of the blocks into letters, so some panels read like abbreviations and two like words ("BARRE", which is on a panel of pair 4, and "EHRE", which is not). I told you so. **You chose painter pair 4** (seed 19910530, strength 0.35, the gentlest of the four): you prefer the look of abbreviations, and none of them looks like a real company.
* The route is the style E route with **no depth estimator anywhere**: our own colour render is the starting picture and our own Blender depth map is the guide.

**The crowd under the boards** (your picture of 11:19 on 2 December: the crowd "sit under the advertising boards"). The game had always drawn the boards last, over the heads of the near terrace's front row, although the boards stand on the pitch side of that row. It was so with the November boards too; the new ones are bolder and showed it. Drawn in the true order where they stood, the front row's heads hide the boards almost completely, because the boards were only 1.2 m in front of the row. I showed you four ways. **You chose: the front row in front, the boards 1.2 m nearer the pitch** (2.3 m from the touchline, where they were 3.5 m). When the near terrace rises for a goal its people now rise in front of the boards.

The old place and order are kept for the Milestone 3 control (`?pictures=m3`), which still matches Milestone 3 pixel for pixel (14.8).

### 14.6 Floyo, for the closeout (kept apart from Stage R)

All through your Personal Team. Run ids, seeds, strengths, prompts and what went into the game are in `tools/visual-rnd/stage-a2/runs-stage-a2-closeout.json`.

| | Runs | FloTime by the runs' clocks | Balance | Partner Nodes |
|---|---|---|---|---|
| Stage A2 to the checkpoint | 29 paintings, 6 sheets, 1 probe | 11.7 min | 276.7 to 271.8 min | none; $19.69 |
| The closeout, 1 December | main stand round one (8), corner A (8), corners B, C and D (24), corner B again (8), boards round one (8), their sheets; one probe that failed and one run that failed in half a second | 12.2 min | 273.5 min at 15:42 to 266.5 min | none |
| The closeout, 2 December | main stand round two (8), corner C round two (16), boards round two (8), their sheets | 4.5 min | 266.5 to 263.5 min | none |
| **The closeout in all** | **88 paintings in 8 runs** | **16.7 min** | **273.5 to 263.5 min: 10.0 min deducted** | **none; $19.69 untouched** |

Three things about Floyo on these two days, plainly:

* On 1 December Floyo's own records of our earlier runs and the balance changed without anything of ours (the balance read 271.8 min at the checkpoint and 273.5 min when the connection came back). The closeout is counted from the 273.5.
* From 17:28 on 1 December Floyo refused every run (one failed after 0.4 seconds, the others were turned away before a run was made). I stopped after a last timed attempt and waited for you. Nothing was charged for the refusals beyond the 0.4 seconds.
* Its storage could not be read from here, as before, so you downloaded each contact sheet. Sheets wider than 8,000 pixels are shrunk by the chat when attached, so they are now laid out as grids, or zipped.

**Stage R has not started and nothing has been spent on it.** Its caps (60 minutes of FloTime, $10 of Partner Nodes) are untouched.

### 14.7 The reference measurements at the closeout

Your decision 11: keep the old references, say which are updated and why, and do not simply replace an expected result that fails. **No reference file was changed or removed.** Two new ones stand beside the Stage A2 ones.

| Reference | Against the Stage A2 reference | Why | Held from now on by |
|---|---|---|---|
| Ground tiles (1,716 at Stage A2) | 598 differ, 1,118 are identical. `tools/tiles-changed.py` places every one of the 598 where a stand, a corner, an end wall, a pylon or the boards stands or stood; none lies elsewhere | The main stand and corners repainted; every stand at its true size; the boards replaced and moved | `ground-tiles-stage-a2-closeout.json`; the 598 are named in `ground-tiles-changed-stage-a2-closeout.json` |
| One tile's risen picture (`24|7|0|-3|j`) is no longer in the set: 1,715 tiles | That tile no longer holds any of the small generated crowd (the strip at the foot of corner A was taken out), so it has no risen picture of its own | as above | the same file |
| Match frames (186) | 151 differ, 35 are identical. All 62 whole-pitch frames differ, as they must; the 35 are close and follow frames with no stand, corner or board in view | as above, and only the people rising for a goal | `frames-stage-a2-closeout.json`; the 35 are named in `frames-changed-stage-a2-closeout.json` |
| Player pictures (61,248) | identical | nothing of the players changed | `player-pictures-stage-a2.json`, unchanged |
| The 36 reference matches, every event and position | identical | nothing of the match changed | `scene-stage-a2.json`, unchanged |

The two new references were recorded twice on the final build and were the same both times.

`tools/tiles-changed.py` knew only the left-hand end as a whole stand. It now knows the other three as well (the near terrace's box takes in the boards, where they stood and where they stand). `test-presentation-only.js` names two more sets of art as changed on purpose: the main stand's picture, and the boards.

### 14.8 Tests on the final closeout build (`1.8.0-matchday2c`, commit `508263c`, 2 December 2026)

| Check | Result |
|---|---|
| All 40 suites | pass (run twice: with the main stand and corners in, and again on the final build with the boards) |
| The control: this code with the Milestone 3 art, drawn the Milestone 3 way, against Milestone 3 | 186 frames, 61,248 player pictures and 1,717 ground tiles, pixel for pixel |
| `tools/crowd-rise-audit.js`, three sizes, 5,520 pictures | pass. Not lifted crowd: 0.007%, 0.008%, 0.015% of the moved pixels; largest block 43, 23 and 16 pixels (the check fails over 64) |
| `test-presentation-only.js` | pass: engine byte for byte Milestone 3 (`cff65a75...`); every art file is Milestone 3's or one a stage said it would change |
| Screen parity against Stage A1 | 392 stops: no differences but the two that gained the Names button, as at the checkpoint |
| Match screen boxes, eleven sizes | every box where it was and the size it was |
| Layout, five sizes | nothing wider than the screen, off it, cut short or too small |
| Keyboard | every control reached, named, ringed and in view (4,241 and 4,444 controls) |
| Viewport audit | pass |
| Saved games: Stage A1 to this build, Milestone 3 to this build, this build back to Stage A1 | all three pass |
| Soak | pass (44 checks) |
| Hair audit | pass |
| Phone probe (your Galaxy's size, processor slowed six times, one minute) | 57.1 frames a second; 14 of 3,424 frames slower than 30 a second (0.4%; the check allows 1%); the page's own work 6.3 ms a frame. At the celebration cure: 57.2, 11 frames, 6.1 ms. I read the difference as noise |

`test-phase25.js`, whose time limit failed once under load at the celebration cure, passed in both full runs this time.

**Size.** The game is 7.85 MB (7.77 MB at the celebration cure; 7.62 MB at the Stage A2 checkpoint).

### 14.9 What is left of the closeout

Nothing. You played the revised preview and approved the stage (section 15).

## 15. Approved complete (John, 2 December 2026, 14:36)

> I've reviewed the revised build, and I'm very happy with the improvements.
>
> The ground, stands, corners and advertising boards are all significantly improved. I think the stadium now looks much more coherent and polished.
>
> I'm also pleased that we've resolved the crowd celebration issue, cleaned up the branch history and removed the licensing uncertainty associated with the previous advertising-board workflow.
>
> I formally approve Stage A2 as complete.
>
> Please update the relevant milestone documentation and preserve the final approved build and checkpoint.

**The final approved build, identified so that it can always be found again.**

| | |
|---|---|
| Branch | `milestone-4-matchday` |
| Build label | `1.8.0-matchday2c` |
| The commit that holds the approved build | `508263c` (the last commit to change the game) |
| The commit that holds the approved build with its full record | `baac73b` (documents, run record and references added; the game's files are byte for byte those of `508263c`) |
| `index.html` | md5 `37af538f91fbd92252df70a037e0bb68` |
| `soccer-manager-91.html` (the file John played) | md5 `4ebd8db2a98e668de487428da56e5c44`, 7,847,447 bytes |
| `sw.js` | md5 `77bea6dbb5103601d8872b84fa1b8a73` |
| Engine | md5 `cff65a7554ed60b6972577fdbe4e17b1`, byte for byte Milestone 3's |

**How it is preserved.** Stage R and the later stages go on along the same branch, as John requires, so the branch's head will move past this point. The approved build stays in the branch's history at the commits above, and the history of this branch is never rewritten without his word. Stage R adds no experimental artwork to the game's asset library until he has agreed an approach, so the game as built stays this build through Stage R. A tag is the permanent marker for a commit; only John can make one, on the GitHub page, and none is made without him.

**Unchanged throughout Stage A2 and its closeout:** live 1.7.0; `main` at `cde3c8f`; the frozen 1.8.0 candidate `release-1.8.0-rc1` at `6baa8d0`; `milestone-2-training` at `37e642f`; `milestone-3-ratings` at `747543d`. Nothing merged, deployed or tagged.

**Next:** Stage R, approved to begin in the same message. Its brief and record are `MATCHDAY-STAGE-R.md`.
