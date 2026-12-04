# Soccer Manager '91: Milestone 4, Stage R. Final report

Prepared 4 December 2026 at John's request and brought up to date the same day for the closeout. **Stage R is closed.** John approved checkpoint 3, the larger goalkeeper's gloves and the closeout at 14:30 on 4 December 2026, and made Blender D2 the default player style of every development build from then on. Everything is on `milestone-4-matchday`. Nothing is merged into main, deployed or tagged. Stage B is approved to begin and has not been started.

The full record, with John's decisions in his own words and every measurement, is `MATCHDAY-STAGE-R.md`. This report is the summary.

## 1. In short

* Stage R set out to find a better way of making the players' pictures and animations than the painted library the game shipped with, within fixed limits of Floyo time and money.
* Eight routes were compared. The answer was the one that uses no image model at all: one figure, built in Blender on the game's own skeleton, rendered and turned into the game's pixels by script. John chose it on 3 December 2026 and approved the figure called D2 as the definitive player model the same day.
* The whole player library has since been made again that way, in three checkpoints: 13,248 pictures. With the Blender style selected, no player, goalkeeper or referee is drawn from a painted picture.
* Measured against the painted library in the game: the planted foot slides half as far, an action is twice as smooth inside, a player never changes appearance between actions, every head faces the right way, and a phone runs it as fast.
* The Blender players are now the default of every development build, and the build carries them alone. The painted library is untouched and stays in the repository as a historical reference and a fallback that can be built at any time. Live 1.7.0 is the painted game and has not been touched. For a commercial release John's preference is the Blender player library alone.
* Floyo spend for the stage: 23.2 minutes of the 60 allowed and $0.32 of the $10 allowed, all of it in the first two rounds of research. Making the library used none.

## 2. The research

| Round | Date | What was done | What it showed |
|---|---|---|---|
| 0 | 2 December | Licences read for every candidate; what Floyo can run; the test set. No Floyo time | One candidate (Qwen Image 2.1 pose transfer) is not licensed for commercial use and was ruled out without being run, as John's own research had suggested |
| 1 | 2 December | A still test set of eight grids through the painted benchmark (Option E), two variants of it, Z-Image Turbo, Qwen Image Edit 2511, Qwen Image 3, and three grids through MOSS-Image; and Blender alone | The game's own converter levels the candidates: at match size what survives is the silhouette, the shading and whether a head has a face on the right side. The painted benchmark put a face on 17 of 21 back views. Blender alone was unexpectedly a serious candidate: exact poses, exact heads, no cost |
| 2 | 2 and 3 December | A tuning step, then whole 12-frame sequences through three: Blender alone, the benchmark, Qwen Image Edit | Qwen Image Edit did not hold over a sequence and was dropped. The benchmark held its poses but flickered and turned runners round. Blender alone flagged nothing in 232 figures and was the steadiest. A "head guard" was found that cures the painted library's wrong-way heads without repainting |
| 3 | 3 December | A playable three-way preview (the game as it was; the benchmark with the head guard; Blender alone), a new 12-frame run and a 6-frame sprint start | John could not see a meaningful difference between the three in normal play, and preferred Blender alone for its consistency and control. The new run and sprint start were approved |
| 4 | 3 December | An enhanced Blender figure (option D): a face that follows the head, three hairstyles, stepped lighting, clothing; a four-way preview. Also two corrections to the painted library: striped and hooped shirts made whole, and the head guard applied | John adopted option D for all player, goalkeeper and referee artwork, and approved recreating the library |
| Proportions | 3 December | D measured against the painted figure; a slimmer variant, D2, shown beside it | John approved D2 as the definitive model and asked for it to be locked |

## 3. Why Blender D2

1. **It is exact.** The figure is built on the game's own skeleton, so every hand, foot and head is where the game's ball contact expects it, in every picture.
2. **It is the same man in every picture.** One figure, one light, eight headings by turning him. The painted library's defects that came from painting each picture separately cannot occur: heads facing the wrong way, faces on the backs of heads, hairstyles changing shape, appearance changing between poses.
3. **It is controllable.** A new animation is a set of joint positions and a render. Nothing has to be painted again, checked for luck, or repaired by hand.
4. **It costs nothing to run and raises no licence question.** No image model touches a player picture.
5. **In play it was not distinguishable from the painted look at match size** (round 3), so nothing was given up to get the above.
6. **It is reusable.** The skeleton, poses and figure are data and script, and could feed a future 3D match engine.

D2 rather than D: D stood a fifth wider in the shoulders than the painted figure; D2 brings that to within a tenth. John made two later changes to the locked model, each shown to him first: a heel on the boot, so that boots show from behind, and a larger goalkeeper's glove with a wrist cuff. With the second he closed the model: "No further changes to the underlying player model are required."

## 4. The completed library

| | |
|---|---|
| Pictures | 552 rows of eight headings: 4,416 pictures at each of three sizes, 13,248 in all |
| Variants | Three hairstyles; outfield player and goalkeeper (a goalkeeper has all three hairstyles, which the painted library did not); the referee is the same figure in his own colours |
| Kits | Plain, stripes, hoops and quarters from the figure's own pattern pass; any club's colours put on by the game |
| Movement | Standing; an 8-frame walk with planted feet (new); a 12-frame run (new); a 6-frame sprint start (new) |
| Ball actions | Pass, shot, touch, poke, slide, block, getting up, header, volley: the game's own key pictures, with one new picture half way between each two |
| Goalkeeper | Ready stance, dive, parry, catch, with half-way pictures; gloves with a wrist cuff (the larger glove John approved on 4 December) |
| Referee and discipline | Whistle, pointing, the card (yellow or red), the booked player |
| Reactions and celebrations | Dismay, on his knees, appealing; arms up, the celebration run, the knee slide, the hug |
| Size | 2.84 MB in the file |
| Where | `assets/matchday/isometric/D/`, a style of its own beside the painted style E; the default style of the build |

Measured in the game against the painted library (the same eight matches):

| | Painted | Blender D2 |
|---|---|---|
| Walking: the planted foot slides, per metre | 0.82 m | 0.40 m |
| Jogging (two thirds of moving time) | 0.75 m | 0.32 m |
| Within an action, the feet's jump at each change of picture | 0.27 m | 0.14 m |
| After an action, the wrong foot leading | 23% | never |
| Heads turned away that show a face | 17 of 21 in round 1's paintings; 6 pictures left in the library after the head guard | none in 13,248 pictures |
| Pictures the Blender style takes from the painted library | | none (960,960 requests over eight matches) |

Ball contact is as it was: every key picture is the game's own pose at the game's own moment, held by a test.

## 5. The production workflow

Written up in full in `BLENDER-LIBRARY.md`, with exact software versions.

1. Pose it: joint positions on the game's skeleton (`tools/visual-rnd/stage-r/poses-r.js`).
2. List it (`tools/blender-library/frames-library.json`).
3. Render it with the one locked command (`tools/blender-library/render.sh`: model D2, one sun and a sky, Cycles).
4. Check the model has not moved (`lock.py`).
5. Build the sheets (`build_sheets.py`).
6. Audit them against the Blender library's own baseline (`audit.py`).
7. Look at it in the game beside the painted style (`preview.py`), measure it, run the regression suite, stop for John's review.

The model is locked: a fingerprint of the scripts that decide a player's look and of the finished pixels of five reference rows. The suite fails if either changes. The lock has been taken four times, each recorded with its reason: the first lock; the heel (John's change); room in a render cell for the referee's card (the figure unchanged); and the goalkeeper's larger glove (John's final change). The lock at the close of the stage is `58a929fcc820`.

Floyo is retained for the stadium, the stands, the crowd and the advertising boards, and is not used for players.

## 6. Performance, memory and the size of the game

Measured at the closeout on the two builds, run alternately three times each (a painted build, as the game was; the Blender build, the default now).

| Phone stand-in (processor slowed six times), one minute from kick-off | Painted build | Blender build |
|---|---|---|
| Frames a second | 57.3 to 58.7 | 58.3 to 58.8 |
| Frames slower than 30 a second (the gate is 1%) | 0.1 to 0.5% | 0.2 to 0.3% |
| Longest frame | 117 to 383 ms | 50 to 117 ms |

| At a phone's two sizes | Painted build | Blender build |
|---|---|---|
| The game's file | 7.92 MB | 8.25 MB |
| Players' sheet images the page carries | 9 images, 45.1 million pixels | 3 images, 30.7 million pixels |
| The one-byte-a-pixel copies the pictures are made from | 10.6 MB | 12.6 MB |
| Player pictures kept ready | 2,400 (16.4 MB) | 5,600 (21.2 MB) |

The Blender build is a third of a megabyte larger as a file, carries fewer sheet pixels than the painted build, and keeps about 7 MB more ready for drawing. The phone stand-in prints these figures on every run from now on, so memory is watched as Stage B adds animations.

Two things were found and cured during the checkpoints, both because the Blender style moves in twice as many frames: the store of ready pictures was too small for it (now 5,600), and too many new pictures could fall in one frame early in a match (now at most four, with a man in any action exempt and no man waiting more than one frame).

**The default build was verified before Stage B** (`tools/blender-library/verify-build.js`): opened from the file with the network off it starts a game, plays a match from the Blender library alone, saves, and continues after being closed and opened again; and a game saved by a painted build continues in it unaltered, in the same save format (format 4).

## 7. Testing and safeguards

* 41 regression suites, run from a clean install with pinned tool versions, on the default Blender build. `test-blender-library.js` (28 checks) is the suite for this library: the lock, completeness, key pictures at the game's own moments, the library's own reference, and that the default build carries the Blender players alone while the painted library is still in the repository.
* The engine is byte for byte the Milestone 3 engine (`test-presentation-only.js`), so official results, player statistics, saves and hot-seat play cannot have changed.
* The painted library and its reference measurements are untouched: built with `ISO_STYLES=E`, all 61,248 painted pictures are pixel for pixel the reference.
* The Blender library has separate references: its sheets' fingerprints, its audit baseline and its lock.
* The game remains a single offline file; nothing clears storage.

## 8. Remaining limitations

| | State |
|---|---|
| Goalkeeper's gloves were small (his hands only) | Cured. John approved the larger glove with a cuff on 4 December; the goalkeeper's pictures were rendered again; hand positions and ball contact are as they were |
| Boots do not show at the smallest size in 138 pictures facing away | Accepted by John (one or two pixels) |
| A few striped or hooped shirts are mostly covered by hair or an arm | Accepted by John |
| Stopping from a walk and slowing from a run are a little less smooth than painted; the way into an action is not improved | Recorded for Stage C1 with sprint frequency, acceleration and changes of direction (`MATCHDAY-BACKLOG.md`, 3b) |
| The celebration run and the celebration gestures keep the painted library's frame counts | By choice: half-way pictures are used only where the game moves through an action in order |
| Live 1.7.0 is the painted game | By John's production controls: nothing goes to production without his approval. Development builds are Blender from 4 December |

## 9. Licensing

I am not a lawyer; this is what the publishers' own pages said when read, recorded in `ARTWORK-MANIFEST.md` (sections 9 to 11).

* **The Blender player library** is our own work throughout: our figure, our scripts, our renders. No outside model, mesh, texture or picture. Blender itself is GPL software; pictures made with it belong to their maker.
* **The painted library** (Option E) was made with models published under Apache 2.0.
* **Ruled out on licence:** Qwen Image 2.1 pose transfer (a research licence that does not allow commercial use). It was never run.
* **Still open, for John:** Floyo's own terms for commercial use of outputs, which now matter only for the scenery (stadium, crowd, boards); and whatever a store asks a developer to declare about AI-made art at the time of a release. Moving the players to Blender removes them from both questions. Both are kept in `COMMERCIAL-RELEASE-CHECKLIST.md`, with his preference that a commercial release carries the Blender player library alone.

## 10. Expenditure

| | Allowed for Stage R | Used |
|---|---|---|
| Floyo FloTime | 60 minutes | 23.2 minutes by the runs' clocks |
| Floyo Partner Nodes | $10 | $0.3168 |

All of it was in rounds 1 and 2 (92 paintings in 11 runs, none failed, none run twice). Rounds 3 and 4, the corrections to the painted library, all three checkpoints of the Blender library, the gloves and the closeout used none. Everything went through John's Personal Team.

## 11. The closeout, and what comes next

John's decisions of 4 December 2026, 14:30 (in his words in `MATCHDAY-STAGE-R.md`):

1. Checkpoint 3 approved; the complete library approved.
2. The larger goalkeeper's glove with a wrist cuff approved, as the final adjustment to the locked model. Done; lock `58a929fcc820`.
3. Stage R approved for closeout once the glove correction was complete and the regression tests passed. Both are so: Stage R is closed.
4. Blender D2 is the default player style for all subsequent development builds; the painted library is retained as a historical reference and a recoverable fallback. Done and verified (section 6).
5. Floyo continues for environmental artwork; the artwork manifest continues to be kept; the commercial licensing and store disclosure points stay on the commercial release checklist.
6. Stage B (penalties, free kicks and penalty shoot-outs) is approved to begin, in smaller checkpoints if that makes testing and review easier, stopping before Stage C1. The substitutions study stays after Stage B; no substitution implementation is authorised.
7. Nothing goes to production. Live 1.7.0, main, the frozen 1.8.0 candidate (`6baa8d0`), Training (`37e642f`) and Milestone 3 (`747543d`) are unchanged. No merges into main, deployments or release tags without his explicit approval.

**The final checkpoint of the completed Blender library** is the closeout commit on `milestone-4-matchday`, recorded in `BLENDER-LIBRARY.md` and at the head of `PHASE-4-HANDOVER.md`. Everything needed to make every picture again is in the repository at that commit: the figure, the conversion, the poses, the frame list, the render command, the lock, the references and the sheets.
