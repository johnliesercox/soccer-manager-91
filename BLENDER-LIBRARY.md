# Soccer Manager '91: the Blender player library, and how to add to it

Written 3 December 2026 at John's request, so that any later animation can be made with the same model, materials, lighting, proportions and conversion as the ones he approved.

**What it is.** From Milestone 4, Stage R, every picture of a player, a goalkeeper and the referee is to come from one Blender figure, rendered and turned into the game's pixels by script, with nothing painted by an image model. John adopted this route (it was called option D) and approved the figure called **D2** as the definitive player model on 3 December 2026. Floyo stays in use for the stadium, the stands, the crowd, the advertising boards and other scenery, and is not used for players.

**Where it lives in the game.** The library is a style of its own, **D**, in `assets/matchday/isometric/D/`. The painted library is style **E** and is not touched by any of this: D's folder adds files and replaces none of E's. **From 4 December 2026 D is the default player style of every development build** (John: "Blender D2 should become the default player style for all subsequent development builds"): `python3 build.py` carries the Blender players alone, with the ground, stands, crowd and boards taken from E as before. The library is complete, so no player picture comes from E. The painted players stay in the repository as a historical reference and a fallback (`ISO_STYLES=E python3 build.py`, in a copy); a review build can carry both and change between them during a match. All new player, goalkeeper and referee animations are made the way this note describes.

## The locked model

John's words: "Please lock in the proportions, materials, lighting, hairstyles and clothing so that all subsequent animations maintain a consistent appearance. There is no need for any further experimentation with the player model at this stage."

| | |
|---|---|
| Figure | `tools/visual-rnd/blender_figure.py --model d2`. Built on the game's own skeleton, so every joint is where the game's contact points expect it. Head radius 0.19 m. Shoulders, sleeves and cuffs 0.84 of the first enhanced figure's, chest 0.93. Short sleeves, shorts, socks, boots. |
| Boots | A toe ahead of the foot joint and, from 4 December 2026, a heel cup behind it up to the ankle, so that the boots show when a player is seen from behind. John approved the heel as a change to the locked model on 4 December ("No other changes to the player model are required"). It is placed so that the front of the boot looks as it did and the figure stands on the same line; the foot joint, which the ball is struck with, has not moved |
| Hairstyles | Three, one for each of the game's three hairstyles: 0 short with a parting, 1 cropped close, 2 long to the collar. A goalkeeper has all three as well. |
| Goalkeeper | The same figure with gloves: a hand of 0.086 m (an outfield player's is 0.056 m) and a cuff over the last third of the forearm, so the gloves read at match size. John approved this on 4 December 2026 as his final adjustment to the locked model ("No further changes to the underlying player model are required"). The glove is centred on the same hand joint as before, so the hands and the ball's contact with them have not moved. |
| Referee | The same figure. The game dresses him in his own colours, as it always has. |
| Materials | One flat colour a material (skin, hair, shirt, trim, shorts, socks, boots, gloves, eyes, card). No textures. The club's colours are put on by the game when a picture is first needed, so one picture serves every club and every player. |
| Kit patterns | Stripes, hoops and quarters come from the figure itself: a pattern pass rendered with each picture, measured on the trunk so that a pattern follows the body when it is laid out in a dive or a slide. |
| Lighting | One sun of strength 4.4 and a sky of 0.3. Cycles, 6 samples. Rendered at 108 pixels a metre. |
| Conversion | `tools/visual-rnd/stage-r/blender_sheet_r.py`. The material of each pixel is read from the material pass (never guessed from colour). Five tones, through one fixed gain a material. One pixel an eye, and only when at least two fifths of the eye faces the camera. A crease two tones darker where one part of the body stands in front of another. The game's own one-pixel outline. |
| Sizes | 24, 16 and 12 pixels a metre, each converted from the same render. |
| Headings | Eight, by turning the figure, so every heading is the same man. |

The lock is `tools/blender-library/model-d2.lock.json`. It was first taken on 3 December 2026 and taken again on 4 December for the heel, with John's approval; `history` inside it lists every lock and why (a third was taken at checkpoint 3 when a render cell was given room for the referee's card: the figure and every reference picture unchanged; the fourth, `58a929fcc820`, on 4 December for the goalkeeper's larger glove, with John's approval: of the five reference rows only the goalkeeper's changed). **`58a929fcc820` is the lock at the close of Stage R, and the model is closed with it.** It holds a fingerprint of each script in the table and a fingerprint of the finished pixels of five reference rows (standing in each hairstyle, a goalkeeper standing, the first frame of the run). `test-blender-library.js`, part of the regression suite, fails if a locked script changes. A script may need a small edit for a later animation (a prop, an option). The rule is: render the reference rows again, run `python3 tools/blender-library/lock.py --check --refs <the renders>`, and only if the pictures are pixel for pixel the same may the lock be written again. If they differ, the model has changed, and that needs John's approval.

## Software, exactly

| | |
|---|---|
| Rendering | Blender as a Python module: `bpy` 5.0.1 under Python 3.11.18 |
| Conversion | Python 3 with `numpy` 2.5.3, `Pillow` 12.3.0, `scipy` 1.18.1 |
| The game's tools and tests | Node 22 (22.23.4 used), with the versions `package.json` pins: `@napi-rs/canvas` 0.1.80, `jsdom` 24.1.3, `playwright` 1.63.0. Install with `npm ci`. |

Rendering is repeatable: the same scripts and joints give the same pictures.

## Adding an animation, step by step

1. **Pose it.** Every pose is a set of joint positions on the game's skeleton, in metres. The source is `tools/visual-rnd/stage-r/poses-r.js`: the game's own poses, read from the game, and the new ones written there. Run `node tools/visual-rnd/stage-r/poses-r.js > tools/visual-rnd/stage-r/joints-r.json`. If the pose is one the game must also know the skeleton of (a movement whose feet are measured, a contact point), put the same function in `src/matchday/iso-moves.js`; the suite checks the two agree.
   *A ball action* keeps the game's own key pictures, on the game's own skeleton, so the ball is struck where and when it always was. The library adds one picture half way between each two key pictures (`name_b`; `BETWEEN` in `poses-r.js` and in `src/matchday/iso-moves.js`), which the game shows for the last instant of the earlier key picture. To give a new action its half-way pictures, add it to `BETWEEN` in both files.
2. **List it.** Add its grids to `tools/blender-library/frames-library.json`: two frames a grid, once for each hairstyle and once for a goalkeeper in each hairstyle, with the checkpoint it belongs to.
3. **Render it.** `BPY_PYTHON=<python with bpy> tools/blender-library/render.sh <a folder> --only <the new stems>`. The settings are inside that script and are the approved ones. About a second and a half a picture on one core.
4. **Check the model has not moved.** `python3 tools/blender-library/lock.py --check --refs <the folder>` (the folder must also hold the five reference rows).
5. **Build the sheets.** `python3 tools/blender-library/build_sheets.py --refs <the folder>` writes `blender-24.png`, `blender-16.png`, `blender-12.png` and their indexes into style D. The folder must hold the renders of the whole library, not just the new ones.
6. **Audit it.** `python3 tools/blender-library/audit.py --refs <the folder> --baseline tools/reference/blender-library-audit.json`. Any finding that is not in the baseline is looked at before anything else happens. The baseline is recorded again (`--record`) only once every new finding is understood and written down.
7. **Tell the game.** A pose the game already asks for by name needs nothing more: the style's library is asked first. A new kind of movement is named in the index's `moves` (in `build_sheets.py`) and drawn by `src/matchday/iso-moves.js`.
8. **Look at it in the game.** `python3 build.py` builds the game with the Blender players. Measure it there: `node tools/foot-slip.js --style D` for the feet, the changes of movement and any picture the game asks for that the library lacks; `node tools/phone-probe.js .` for a phone's frame rate and for what the players hold in memory (pictures kept ready, sheets held), which is reported at every checkpoint. `python3 tools/blender-library/preview.py --out <a new folder>` still builds a preview with a switch between Painted and Blender above the pitch, for a comparison.
9. **Run the regression suite**, all of it, and stop for John's review. Nothing is merged, deployed or tagged without his approval.

## What is kept, and where

| | |
|---|---|
| In the repository | The figure script, the conversion, the render command, the frame list, the joints and their source, the lock, the audit and its baseline, the sheets the game uses, the preview builder, and this note. Everything needed to make every picture again. |
| In `tools/visual-rnd/archives/` | Blender scene files of the figure posed (`.blend`, from round 4), and the research sheets of earlier rounds, zipped. |
| Not in the repository | The renders themselves (colour, depth, mask, material and pattern pictures at 108 pixels a metre, tens of megabytes). They are the output of step 3 and can be made again exactly. |

**For a future 3D match engine.** Nothing here is flattened beyond recovery: the skeleton and every pose are data (`joints-r.json`), the figure is built by script from that skeleton and can be saved as a Blender scene at any pose (`blender_figure.py --blend`), and the movement rules the game uses (which stride at which speed, when a sprint start is shown) are in `src/matchday/iso-moves.js` and `renderers/iso-actors.js`, separate from the pictures.

## The checkpoints

John approved recreating the library in three checkpoints, each stopping for his review with a playable preview that compares the two styles in the same passages of play.

| Checkpoint | Holds | State |
|---|---|---|
| 1. Standing and movement | Standing, walking, the 12-frame run, the 6-frame sprint start, and the changes between them | Approved by John on 4 December 2026, subject to the heel; rendered again with it the same day |
| 2. Football actions | Passing, shooting, receiving, tackling, heading, volleys and other ball actions: the game's own key pictures, and one picture half way between each two | Approved by John on 4 December 2026 |
| 3. Remaining player artwork | Goalkeepers' actions, the referee's signals and cards, celebrations, disciplinary pictures, the rest. The library is complete: the Blender style takes no player picture from the painted library | Approved by John on 4 December 2026, with the larger gloves |

**Stage B, checkpoint B2 (5 December 2026)** added six poses for the goalkeeper's parries and the free kick under the same lock (`lowdive`, `parrymid`, `place`, `ready`, `wall`, `wallup`; checkpoint 4 in `frames-library.json`). Their skeletons are written once, in `src/matchday/iso-moves.js` (`B2`), and `tools/visual-rnd/stage-r/poses-r.js` takes them from there, so the joints file and the game cannot differ. 594 rows, 14,256 pictures, 3.00 MB. `tools/reference/blender-library-sheets.json` and `blender-library-audit.json` were recorded again for them (the audit's new findings are all in these six poses: a crouched, kneeling or diving figure shows less shirt and sock than a standing one, and a goalkeeper in a wall, which never happens in a match, hides his gloves).

**Stage B, the close of B3 (5 December 2026)** added John's two animations of 18:43 under the same lock: the goalkeeper's full-length dive (`fulldive`, five frames) and carrying the ball in the hands (`pickup`, `carry`, and `carrywalk` in eight frames); checkpoint 5 in `frames-library.json`, the skeletons in `src/matchday/iso-moves.js` (`B3`). 684 rows, 16,416 pictures, 3.47 MB. The audit's floor list holds `fulldive` and `pickup` (pictures on or near the ground, as the dives are). Build the sheets with `--complete`: without it the build falls back to carrying the painted sheets. John approved both animations at 21:00 that day and they stay in the reusable library; Stage B closed with them.

**Stage C2c (7 December 2026)** added four poses under the same lock `58a929fcc820` (scripts and reference pictures unchanged): the chip (`chip`, three frames: the plant, the foot under the ball leaning back, a short high follow-through), the glancing header (`glance`, three frames: the header's own with the head turned), the diving header (`divehead`, three frames: the take-off, flat out in the air at the contact, down on the chest) and the overhead kick (`bicycle`, four frames: the take-off leaning back, on his back in the air with the kicking leg up at the contact, coming down, landed). Checkpoint 9 in `frames-library.json`. 954 rows, 22,896 pictures, 5.09 MB (3.10 + 1.29 + 0.69). The audit has 300 new findings, all in the diving header, the overhead kick and the glancing header, and all because the body is lying, airborne or upside down: less shirt and more sock than a standing man, the face hidden from some headings, and the lowest pixel of a man flat on the ground lower on the screen than a standing man's feet ("he sinks", 12 to 14 pixels against 11 at 16 px).

**Stage C2b (6 December 2026)** added two poses under the same lock `58a929fcc820` (scripts and reference pictures unchanged): the throw-in (`throw`, three frames: the ball behind the head, brought over it, the follow-through, both feet down in all three) and the long-throw run-up (`throwrun`, six frames, running with the ball above the head). Checkpoint 8 in `frames-library.json`. Their skeletons are in `src/matchday/iso-moves.js` (`C2`). 876 rows, 21,024 pictures, 4.65 MB (2.88 + 1.16 + 0.61 for the three sizes). The audit has 207 new findings, all in these two poses and all because the arms and the ball are over the head: the head shows fewer pixels than a standing man's (165), the eyes are hidden by an arm from some headings (36), and the goalkeeper's copy has its gloves behind the head (4; a goalkeeper never takes a throw-in).

**Stage C2a (6 December 2026)** added two poses under the same lock `58a929fcc820` (scripts and reference pictures unchanged): the chest control (`chest`, two frames: meeting a dropping ball leaning back with the arms out, and the cushion as it drops) and the thigh control (`thigh`, two frames: the thigh raised level in front of him, and the leg coming down). Checkpoint 7 in `frames-library.json`, rendered wide. Their skeletons are in `src/matchday/iso-moves.js` (`C2`), which `poses-r.js` reads. 822 rows, 19,728 pictures, 4.32 MB (2.68 + 1.08 + 0.56 for the three sizes). The audit has six new findings, all `no boots` at 12 px facing north in the thigh pose (the raised leg's boot under a pixel), the kind John accepted at C1.

**Stage C1 (6 December 2026)** added six poses for movement and dribbling under the same lock `58a929fcc820` (scripts and reference pictures unchanged): a full ten-frame sprint (`sprint`, drawn for a man at 6.6 m/s or more), the dribbling touch (`touch`, one frame), the feint (`feint`, two frames), the turn with the ball (`turn`, one frame), the defender's jockeying stance (`jockey`, four frames, side-on and low) and his lunge to tackle (`lunge`, one frame). Checkpoint 6 in `frames-library.json`; the feint, the lunge, the jockey, the sprint and the turn are rendered in a wide cell, as they reach further than a standing man. Their skeletons are in `src/matchday/iso-moves.js` (`C1`), which `poses-r.js` reads. 798 rows, 19,152 pictures, 4.17 MB (2.58 + 1.04 + 0.54 for the three sizes). The audit was recorded again: its sixteen new findings are all in these poses and understood (a few pixels less of the shorts in the sprint at 16 px, the boots under a pixel at 12 px facing north-east, 19% of the stripes in the side-on jockey). Building the sheets needs `tools/iso_pack.py` as it now is (the same output, with the palette mapping done in numpy: the old way ran out of memory on the larger sheet).

**Stage R is closed (4 December 2026).** The final report is `MATCHDAY-STAGE-R-FINAL-REPORT.md`. The final checkpoint of the completed library is the closeout commit on `milestone-4-matchday`, **`42addc7`**: 13,248 pictures, 2.84 MB, lock `58a929fcc820`. Stage B's new animations are added from there, each set at its own checkpoint.

## The default build, verified

`node tools/blender-library/verify-build.js <the Blender build's index.html> <a painted build's index.html> [out.json]` opens the default build from the file with the network off (a new game, a match from the Blender library alone, a save, closing and continuing), and opens it on a game saved by a painted build (it must continue it unaltered and save in the same format). Run it whenever the way a build is put together changes. The closeout's figures are in `tools/blender-library/results-closeout.json`.

## The library's own references

Separate from the painted library's, which are untouched: `tools/reference/blender-library-sheets.json` (a fingerprint of each finished sheet, written by `build_sheets.py --reference`; the suite fails if a sheet differs), `tools/reference/blender-library-audit.json` (the audit's baseline) and the lock.
