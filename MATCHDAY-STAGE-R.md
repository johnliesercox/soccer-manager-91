# Milestone 4, Stage R: the Blender and Floyo visual R&D checkpoint

**Status, 3 December 2026, evening: round 4 is done and the stage is stopped at its checkpoint, waiting for John. The two corrections he approved are in the branch as two separate commits (striped and hooped shirts whole, `2f2afad`; the head guard on the painted players, `0784d3c`; build label `1.8.0-matchday2d`), each with all 40 suites passing. Option D, the enhanced Blender figure, is in a four-way preview beside A, B and C, with example sheets across the kinds of pose, measurements, an assessment of replacing the painted library, and a recommendation: the sections headed "Round 4" near the end. No library replacement and no Stage B work is begun. What follows on this line is the state before that.** **Status, 3 December 2026, 13:22: John has reviewed round 3 and approved round 4 (his words are the last section of this document): Blender only is the preferred way to make new player animations; the 12-frame run and the sprint start are adopted, to be drawn by whichever Blender approach is approved next; an enhanced Blender figure is to be shown as option D beside A, B and C; the head guard and the shirt-pattern fix are approved as separate corrections. Round 4 is in hand. What follows on this line is the state before that.** **Rounds 0 to 3 are done. Round 3 (approved by him on 3 December at 11:27; his words are near the end of this document) is reported in the last section: the playable preview with three options and the sprint start, the measurements, the head guard's dry run on the existing library, thoughts on Blender only, and a recommendation.** Branch `milestone-4-matchday`. No game change is made at this stage and no experimental artwork goes into the game's asset library (`assets/matchday/isometric/`) before John has agreed an approach. The stage stops at its checkpoint. No full animation library and no Stage B until he has approved the results.

## John's brief (2 December 2026, 14:36), in his words

> Stage R: Approved to begin
>
> I'm happy for you to proceed with Stage R, the Blender + Floyo visual R&D checkpoint, using the previously agreed scope.
>
> Please retain our existing Option E workflow as the benchmark and investigate the expanded shortlist we previously approved.
>
> I'm particularly interested in:
>
> * Improving the visual quality and consistency of the players.
> * Improving head direction, hairstyles and anatomical accuracy.
> * Maintaining consistent player proportions across animation frames.
> * Producing more natural running, acceleration and changes of direction.
> * Investigating additional intermediate running frames to reduce foot slip further.
> * Maintaining accurate foot, head and ball-contact positions.
> * Testing difficult poses, including bicycle kicks and diving headers.
> * Establishing a reliable workflow for producing the new animations required in Stages B, C1, C2 and D.
>
> Please judge the results primarily by how they look in the actual game, rather than solely by how impressive individual generated images appear when enlarged.
>
> I'm open to adopting a new model, improving the existing workflow or using different workflows for particular types of animation if the results justify it. There is no requirement to replace Option E if it remains the best approach.
>
> **Visual review.** I'd like to continue the approach we've used successfully during the stadium improvements:
>
> * Controlled rounds of trials.
> * Clearly labelled contact sheets for me to download and review.
> * Side-by-side comparisons against the existing artwork.
> * Comparisons at actual match size.
> * Playable previews of the strongest candidates.
>
> The most important deliverable will be seeing the strongest candidate working as a complete animation within the game on my Galaxy.
>
> Please don't commit experimental artwork to the approved production asset library before we've agreed which approach to adopt.
>
> **Licensing and commercial release.** Please continue the artwork production manifest and verify the commercial suitability of every proposed model, adapter and workflow.
>
> Any unresolved licensing concerns should be clearly identified before we consider adopting a workflow for production.
>
> Please also retain the original Blender rigs, source animations and reference renders so that this work can potentially be reused when we eventually investigate a true 3D match engine.
>
> **Floyo budget.** The previously agreed Stage R spending caps remain:
>
> * 60 minutes of FloTime.
> * $10 of paid Partner Nodes.
> * All work through my Personal Team.
>
> These are limits, not spending targets. Please record actual generation time, balance deductions, Partner Node expenditure, rerolls and the cost per accepted animation.
>
> If additional spending would materially improve the research, please bring me a recommendation before exceeding the caps.
>
> **Stage R checkpoint.** At the checkpoint, I'd like to see:
>
> * A comparison of the workflows tested.
> * Visual examples and measured results.
> * Complete animation-sequence comparisons.
> * Anatomy, pose, contact and consistency audit results.
> * Generation costs and reroll requirements.
> * Commercial licensing findings.
> * Mobile performance and estimated asset-size implications.
> * Your recommendation for the production animation workflow.
> * Whether the selected approach offers a practical way to improve any of our existing player artwork.
>
> Please distinguish between improvements to our new animations and any recommendation to repaint existing artwork. A broader repaint of the existing animation library would require my separate approval.
>
> Please stop at the Stage R checkpoint for my review. No full animation-library generation or Stage B implementation until I have approved the results.
>
> As always, all work must remain on `milestone-4-matchday`. Live 1.7.0, main, the frozen 1.8.0 candidate and all completed milestone checkpoints must remain untouched.
>
> Nothing is to be merged, deployed or tagged without my explicit approval.

## The agreed scope, gathered in one place

From `MATCHDAY-PROPOSAL.md`, section 5, his decision 8 of 30 November, his message of 1 December (13:40) and the brief above.

**The benchmark:** Option E as it is in the game: Qwen Image 2512 with the Fun ControlNet Union, painted from Blender's depth map alone.

**The shortlist.**

| # | Candidate | Standing |
|---|---|---|
| 0 | Option E, unchanged | the benchmark |
| 1 | A Blender-only render, no painter | the independent control he asked for |
| 2 | The same model with a second guide beside the depth map: Blender's line render or its flat-colour render | the one he is "particularly interested in" |
| 3 | Z-Image Turbo with its Fun ControlNet Union 2.1 | added by him, "if the workflow is available" |
| 4 | An edit model given Blender's flat-colour render to repaint (Qwen Image Edit; MiniMax H3 edit) | from the proposal |
| 5 | Qwen Image 2.1 character pose transfer | from the proposal. His own research raised a possible licence problem: to be settled before any use |
| 6 | MOSS-Image depth-guided restyling | from the proposal |
| 7 | Qwen Image 3 character pose transfer | **added by John on 2 December (15:06), after the stage began.** A closed model, hosted and paid for by the picture: its cost comes from the $10 |

**John's addition, in his words (2 December 2026, 15:06):** "Can we also add the "Qwen Image 3" pose-transfer workflow to the R&D? I'm intrigued to see what this model produces. The input images have been uploaded to the sm91-stage-a2 folder". This is a change of scope he asked for; it was not inferred. Round 0 had left the workflow out, as a model outside the agreed list.

Models charged per picture through an outside service are left out unless a result justifies one; any such spend comes from the $10.

**The test set.** Three paintings that exist, laid beside what is in the game: a run facing the camera, the parry whose head was cut off, a cropped-hair run. Three the later stages need: a dribbling touch, a jump in a defensive wall, a throw-in. Hard poses: a bicycle kick and a diving header. And for movement: a running cycle with extra frames between the present ones, an acceleration and a change of direction.

**The judgement.** First, how it looks in the game at match size on his Galaxy. Then the measures: anatomy and limbs complete; the pose against the game's skeleton; head direction and hair; foot, head and ball contact; the same player through a whole sequence; fit with the art in the game; FloTime, rerolls, hand correction, and the cost of an accepted animation and not of a picture; the licence of every model, adapter and workflow.

**The deliverable he calls the most important:** the strongest candidate as a complete animation in the game, in a playable preview.

## How the stage is run

In rounds, as the stadium was: every trial of a round in one Floyo run with a labelled contact sheet; John brings the sheet down; each trial is converted and shown beside the art in the game at match size; a round's results decide the next.

| Round | What | Needs Floyo |
|---|---|---|
| 0 | The licence of every candidate read at its publisher. What Floyo can run. The test poses and the extra running frames authored on the Blender figure. The measuring tools made ready. The Blender-only control, in the game | no |
| 1 | The still test set through every candidate that passed round 0. One contact sheet a candidate. Measures and a side by side at match size | yes |
| 2 | The best two or three on whole sequences: the running cycle with its extra frames, an acceleration, a change of direction, a bicycle kick, a diving header. Consistency through the sequence and foot slip measured in the game | yes |
| 3 | The strongest candidate as one complete new animation in a playable preview. Built from a copy of the game with the trial art beside the approved library, never inside it | perhaps a reroll |
| Checkpoint | The report John listed, with the recommendation. Stop | no |

**Where things are kept.** Scripts, pose definitions, run records, prompts and measures: `tools/visual-rnd/stage-r/`, in the repository. Trial paintings and trial sheets: outside the asset library; what is worth keeping is listed in the manifest. The Blender figure is built by script from the game's own skeleton (`blender_figure.py`, `joints.json`), so the rig, every new pose and every animation authored here are kept as source in the repository and can be rendered again for a 3D engine; the bulk reference renders are zipped as before.

**The ledger** is kept from the first run: FloTime by each run's own clock, the balance before and after, Partner Nodes, rerolls, and the cost of each accepted animation. Starting balance on 2 December 2026: 263.5 minutes and $19.69 of Partner Nodes. Caps: 60 minutes and $10.

## Round 0 (2 December 2026): licences, what Floyo can run, the test set. No Floyo time used

**What Floyo offers today** (its catalogue, read through the connector): the benchmark's own workflow; Z-Image Turbo with its ControlNet; Qwen Image Edit 2511; MOSS-Image with a depth control adapter; Qwen Image 2.1 character pose transfer; and, new since the proposal, a Qwen Image 3 pose transfer.

**Licences, read on 2 December 2026** (detail and sources: `ARTWORK-MANIFEST.md`, section 10).

| # | Candidate | Licence as its publisher states it | Standing |
|---|---|---|---|
| 0 | Option E: Qwen Image 2512, Lightning, Fun ControlNet Union 2602 | Apache 2.0 (read 1 December) | benchmark; clear |
| 1 | Blender only | our own renders; Blender's licence leaves an artist's output his own | clear |
| 2 | Option E with a second guide (our own line picture), or started from Blender's colour render | as 0: no new model | clear |
| 3 | Z-Image Turbo, Fun ControlNet Union 2.1 | Apache 2.0 (read 1 December) | clear |
| 4 | Qwen Image Edit 2511, with its Lightning adapter | Apache 2.0 on the model's card. The adapter's own page was read later the same day: Apache 2.0 | clear |
| 4 | MiniMax H3 edit | a paid outside service | left out unless a result justifies it |
| 5 | **Qwen Image 2.1 pose transfer** | **Qwen Research License: no commercial use without a separate licence from Alibaba** | **ruled out. Not run.** John's own research was right |
| 6 | MOSS-Image | Apache 2.0, weights and code | the model is clear |
| 6 | The depth control adapter Floyo's MOSS workflow uses | a community adapter, published as Apache 2.0, whose author says its training depth maps were made with Depth Anything V2 Large, a non-commercial model | **an unresolved concern.** Tested for information only; not to be adopted unless this is settled |
| 7 | Qwen Image 3 pose transfer | a closed model, hosted only, paid per picture. Round 0 left it out; John added it the same afternoon. No licence is published; what may be done with its pictures rests on the service's terms, and on Floyo's as the route to it | **tested at John's request. An unresolved concern** (Round 1, below) |

**No estimator in any route.** Every control picture is Blender's own: its depth map, its colour render, and a line picture made by our own script from Blender's material map (`stage-r/prep_inputs_r.py`). Floyo's MOSS workflow estimates depth with a model of its own; that step is taken out and our depth map goes straight in.

**The poses and animations authored** (`tools/visual-rnd/stage-r/poses-r.js`, on the game's own skeleton; exported to `joints-r.json`, which holds every pose of the game unchanged and these):

| Name | Frames | What |
|---|---|---|
| `run12` | 12 | the game's own run sampled twice as finely: the in-between frames, nothing else changed |
| `stride` | 12 | a fuller run: plant, mid-stance, toe-off, the heel folding up, the knee driving through, reach; the planted foot travels back at an even rate, which is what lets the game move the figure over it without slip |
| `accel` | 6 | the first steps of a sprint: low, far forward, a short driving stride |
| `cut` | 3 | a change of direction: the outside foot planted wide, the push across, the first step away |
| `dribble` | 3 | a touch with the right foot, the head over the ball |
| `walljump` | 2 | set in a wall, and the jump |
| `throwin` | 3 | back behind the head, the release, the follow-through |
| `bicycle` | 4 | take-off, laid back in the air, the strike with the body level, the landing |
| `diveheader` | 3 | the launch, the level flight, the landing |

**Round 1's still test set** (`stage-r/frames-round1.json`): eight paintings. In the game already: a run (its eight headings include the one towards the camera), the parry whose head was once cut off, a cropped-hair run. New: the dribbling touch, the wall set and jumping, the throw-in, the strike of the bicycle kick, the flight of the diving header.

**Round 1's candidates** (`stage-r/make_runs_r.py`): e0 the benchmark; e1 the benchmark with our line picture as a second guide; e2 the benchmark started from Blender's colour render; z Z-Image Turbo; qe Qwen Image Edit 2511 redrawing Blender's colour render; m MOSS-Image (for information). One Floyo run a candidate: all eight paintings and their contact sheet. The Blender-only control needs no run. A seventh, q3 (Qwen Image 3 pose transfer), was added by John that afternoon and is described under Round 1.

## Round 1 (2 December 2026): the still test set through every candidate

**Where the pictures went in.** John uploaded the 24 control pictures to `inputs/soccer-manager/sm91-stage-a2/` in his Floyo files (the folder itself, not the `sm91-stage-a2-floyo-inputs` folder inside it). The runs read them from there.

**The runs.** All through the Personal Team, the same seed (19910502) throughout, eight paintings and a contact sheet a candidate. None failed and none was run twice. Record: `tools/visual-rnd/stage-r/runs-round1.json`.

| | Candidate | Run | Paintings | FloTime by its clock | Partner Nodes |
|---|---|---|---|---|---|
| e0 | The benchmark: Option E, depth only | `run_kbLmDrXRRWBSjjiJ` | 8 | 187.6 s | none |
| e1 | The benchmark with our line picture as a second guide (strength 0.6, for the first 80 per cent of the painting) | `run_61z5DGUrKMDXD2Gp` | 8 | 107.5 s | none |
| e2 | The benchmark started from Blender's colour render (0.75) | `run_jca6Ce3fBvwaNEZF` | 8 | 38.6 s | none |
| z | Z-Image Turbo, Fun ControlNet Union 2.1, our depth | `run_76tYEskyWw3E41pj` | 8 | 79.2 s | none |
| qe | Qwen Image Edit 2511 redrawing Blender's colour render | `run_1xXWK5kzfdpQCEpN` | 8 | 107.0 s | none |
| q3 | Qwen Image 3 pose transfer: one grid first, to learn the price | `run_kh8Y3JMRoF1h3bEP` | 1 | 39.3 s | $0.0396 |
| q3 | Qwen Image 3 pose transfer: the other seven, and the sheet of all eight | `run_hPHr3dWNPTdwVyKQ` | 7 | 296.3 s | $0.2772 |
| m | MOSS-Image with our depth, for information only: three grids (the run, the dribble, the bicycle kick) | `run_Cki1ZGwBcjj5nSV2` | 3 | 57.4 s | none |

The first run of a model pays for loading it, so the benchmark's 187.6 s is not what a painting costs: e2, on the same model once loaded, painted eight in 38.6 s. The clock also runs while Floyo waits on an outside service, which is why Qwen Image 3 took 5.6 minutes for its eight.

**How Qwen Image 3 was asked.** It takes two pictures and words, and no control picture. Picture 1, the character, is the benchmark's own painting of the runner (the cropped-hair runner for the two cropped-hair grids). Picture 2, the pose, is Blender's colour render of the grid wanted. The words ask for picture 2 redrawn exactly, cell for cell, as the footballer of picture 1. The long-haired wall grid has no painting of its own to borrow, so it borrows the short-haired runner and asks for the hair in words. Size 864 by 1144, as the others. Its price was $0.0396 a picture.

**MOSS was cut to three grids** to save time: its depth adapter has an open licence question, so it could not be adopted as it stands, and three pictures are enough to see what it does.

**The ledger after round 1.**

| | Before | After | Used | Cap |
|---|---|---|---|---|
| FloTime, by the runs' clocks | | | 15.2 min (912,904 ms) | 60 min |
| FloTime, by the balance | 263.5 min | 252.2 min | 11.4 min | |
| Partner Nodes | $19.6893 | $19.3725 | $0.3168 (eight pictures at $0.0396) | $10 |
| Paintings | | | 51 | |
| Rerolls, failed runs | | | 0, 0 | |

The cap is counted against the clocks, the larger of the two figures.

**Licences read during the round.** The Lightning adapter for Qwen Image Edit 2511: Apache 2.0 on its own page. Qwen Image 3: no licence is published, because no weights are; Alibaba's service terms for the platform that serves it, as read on 2 December, give no warranty on what is generated, leave the user answerable for its use, and do not say who owns a picture made outside a trial; and we reach the model through Floyo, whose own terms then also apply. **That is an unresolved concern**: nothing from this route goes into the game unless it is settled. Detail: `ARTWORK-MANIFEST.md`, section 10.

**Kept.** Blender's reference renders for the round (colour, depth, mask, material map and layout for the eight grids): `tools/visual-rnd/archives/stage-r-refs-round1.zip`, 3.3 MB. They are our own renders, not paintings, and they sit with the tools, outside the asset library. The paintings are in John's Floyo files (outputs), named in the run record; none is in the repository.

### Round 1: what came back (2 December 2026, 16:23)

John brought the seven sheets down and sent them at 16:23; each matched Floyo's file to the byte. They were cut into their paintings (`split_grid.py`), brought back to each grid's own size, and put through three things. Results: `tools/visual-rnd/stage-r/results-round1.json`.

**1. The production defect audit** (`audit_cells.py`, the thresholds used for the art in the game): the painted figure against Blender's silhouette, paint outside it, limbs left out.

**2. Head direction.** Of the round's 104 figures, 21 have their back to the camera. `measure_r.py --heads` cuts out the head of each, a row a candidate, and the heads painted with a face are counted by eye. (Reading the head by colour was tried first and is too weak to count with: a painted face is a few shaded pixels.)

**3. As the game would draw it** (`match_size_r.py`). A painting is not what the game shows: the converter files each painted pixel under a material and one of five tones, shrinks the cell to 24 pixels a metre and outlines it, and the game colours it from the kit. The tool runs the converter's own steps on every painting and lays the candidates one under another at match size, with the art in the game today where the pose exists, and with Blender's own render put through the same steps as the control.

| | Candidate | Cells the audit flags | Mean match to Blender's silhouette | Back views painted with a face | What it looks like |
|---|---|---|---|---|---|
| | Blender only | 0 of 104 | 0.99 | 0 of 21 | exact by construction; plain, with flat shading and a doll's face. At match size it holds up far better than it does enlarged |
| e0 | The benchmark | 1 of 104 | 0.94 | **17 of 21** | the best-looking painting. Its fault is the one John named: the head faces the camera whichever way the body goes |
| e1 | Benchmark + line guide | 6 of 104 | 0.95 | 0 of 21 | as set up, a failure: no faces at all, flat, socks painted dark brown |
| e2 | Benchmark from the colour render | **0 of 104** | 0.94 | 7 of 21 | follows Blender most closely of the benchmark family; softer, less detail in the face; one front view lost its face |
| z | Z-Image Turbo | 4 of 104 | 0.91 | 10 of 21 | not the game's style; sleeves and forearms discoloured; the parry lost in two cells |
| qe | Qwen Image Edit 2511 | 92 of 104 | 0.72 | **2 of 21** | the most faithful to pose and head direction, but it paints a black shadow under every figure and a heavy outline, which is what the audit is flagging |
| q3 | Qwen Image 3 | 46 of 104 | 0.73 | about 10 of 18 | crisp, because it copies the benchmark's runner; but it follows a pose only when the pose is near the runner's. The bicycle kick failed outright, the dribble came out as an upright run, and figures change size |
| m | MOSS-Image (3 grids) | 12 of 40 | 0.87 | 4 of 15 | a different style: illustration, muscled arms; shadows on the ground |

**What the round says.**

* **The converter levels the candidates.** Because the game redraws every figure in its own colours and five tones, most of what separates the paintings when enlarged is gone at match size. What survives is the silhouette, the shading, and whether there is a face, and on which side of the head.
* **The benchmark's weakness is measured for the first time:** 17 of 21 back views carry a face, and the faces survive into the game's drawing.
* **Starting from Blender's colour render (e2) is the cheapest cure found:** the same model and licence, no more Floyo time, no audit flags, and the wrong heads fall from 17 to 7. It costs some crispness at the strength tried (0.75), which is one setting of several.
* **Blender alone is a serious candidate at match size,** which was not expected: exact poses, exact heads, no cost, no licence question, and the same figure in every frame by construction.
* **Qwen Image 3 does not do what this job needs.** It keeps a character well and a pose badly, and the job is the reverse. With its unresolved terms and its slowness on Floyo's clock, it is not recommended for round 2.

**Sent to John:** eight match-size sheets and the sheet of back-view heads (`sm91-stage-r-round1-results.zip`).

**Proposed for round 2, for John's word before any more Floyo time:** a short tuning step first (one grid, about a minute: the colour-render start at three strengths, and Qwen Image Edit asked again without its shadow and outline), then whole sequences for three: Blender only, the benchmark, and the better of the tuned two. Dropped: e1, Z-Image Turbo, Qwen Image 3, MOSS.

## Round 2 (2 December 2026): the tuning step, then whole sequences

John approved the proposal above at 17:17: "Round 2 approved".

**The tuning step** (`stage-r/make_tune_r2.py`, record `stage-r/tune-round2.json`): one grid, the run, five ways, in one run with its sheet (`sm91-sheet-r2-tune_00001_.png`, five across).

| | What | Setting |
|---|---|---|
| t60, t85, t92 | The benchmark started from Blender's colour render | strength 0.60, 0.85, 0.92 (round 1 tried 0.75) |
| qa | Qwen Image Edit 2511, asked for a thin outline and for nothing at all on the ground | eight steps, as round 1 |
| qb | the same | four steps, the number its adapter is made for |

Run `run_1qH6T4raKiWVLwGD`: 137.8 s by its clock, no Partner Nodes. **Ledger: 17.5 minutes of the 60 by the runs' clocks; $0.3168 of the $10.**

**The sequences** (`stage-r/frames-round2.json`): 28 frames in 18 grids, one hair style. The fuller running cycle (12 frames), the first steps of a sprint (6), a change of direction (3), the bicycle kick (4), the diving header (3). The change of direction's second grid repeats frame 0 beside frame 2, so that no painting is half empty and so that one frame is painted twice, which shows how far a painter repeats itself.

**A fault found in the renders, and cured before anything was painted.** The first render of the sequences cut figures off at the edge of their cells: the bicycle kick's head at the top, the landings at the bottom, and parts of the sprint and the change of direction. A cell had room above the feet for an upright figure only. `blender_figure.py` now has `--fit`, which works out how far each pose reaches up and down the picture in any heading and gives the cell that room; without the option every grid is sized as before, so nothing of the game's is touched. All 18 grids were rendered again with it and every one of the 224 cells was checked: none touches an edge.

The same check on round 1's renders found that **the game's own run loses about five pixels off the top of the hair in the three headings that face away**, at the reference size (about one pixel at match size): the figure leans forward, which carries the head up the picture and past the top of the cell. The production references were rendered the same way, so the art in the game probably has it too. It is small. It is noted here as a possible improvement to existing art, which is John's separate decision, and nothing has been done about it.

### Round 2: the tuning step judged (3 December 2026, 10:01)

John sent the tuning sheet (byte for byte Floyo's) and uploaded the control pictures as a folder, `inputs/soccer-manager/sm91-stage-a2/sm91-stage-r-round2-inputs/` (all 36 checked there). The five paintings were audited and shown as the game would draw them (`sm91-stage-r-round2-tuning-match-size.png`, sent to John).

| | Audit, of 16 | Heads, as the game would draw them |
|---|---|---|
| Colour start 0.60 | 0 flagged | backs right; **the figure facing the camera has lost its face** |
| Colour start 0.75 (round 1) | 0 | one back view with a face; the camera-facing face lost |
| Colour start 0.85 | 0 | two back views with a face, as the benchmark |
| Colour start 0.92 | 0 | two back views with a face, as the benchmark |
| Qwen Image Edit, new words, 8 steps | 16 flagged | every head right; a grey shadow still under the figures |
| Qwen Image Edit, new words, 4 steps | 15 flagged, **0 once its outline is taken off** | **every head right; no shadow** |

**The colour start cannot do it.** Weak enough to keep the head the right way round, it loses faces and goes soft; strong enough to be crisp, it turns heads to the camera like the benchmark. There is no setting between.

**Qwen Image Edit at four steps goes forward** (candidate `qb`). The new words removed the shadow at four steps and not at eight. What the audit was flagging turned out to be its outline: it draws in fat pixels (about five of ours to one of its own) and puts a black line one fat pixel wide round the outside of every figure, which makes the figure a third bigger in area than Blender's. The game draws its own outline, so the painted one is simply taken off before conversion: `stage-r/prep_painted_r.py --strip` turns near-black and grey-edge pixels reached from the open background into background, never inside Blender's own silhouette, so a black boot stays. After that the tuning painting passes the audit on all 16 figures (mean match to the silhouette 0.90).

### Round 2: the sequences

Built by `stage-r/make_runs_r.py` from round 2's control pictures; record `stage-r/runs-round2.json`. Sheets six across, three down.

| | Candidate | Run | State |
|---|---|---|---|
| e0 | The benchmark on the 18 grids | `run_7teE5hDHF9H4BPGK` | accepted 10:04:46 and never started. John stopped it at about 10:18. Its clock read 13.5 minutes; the balance did not move, so it was not charged |
| e0 | the same, sent again on John's word ("I stopped the stuck run so you can submit it again") | `run_uceikv6bBWGGMsL3` | complete: 18 paintings, 198.3 s, sheet `sm91-sheet-r2-e0_00001_.png` (15.7 MB) |
| qb | Qwen Image Edit 2511, new words, four steps, on the 18 grids | `run_BWJJD8gvvzNypCct` | complete: 18 paintings, 140.5 s, sheet `sm91-sheet-r2-qb_00001_.png` (16.9 MB) |
| | Blender only | needs no run | |

**Ledger after round 2: 23.2 minutes of the 60 by the clocks of the runs that finished** (the balance has fallen 16.8 minutes since the stage began: 263.5 to 246.7); $0.3168 of the $10. 92 paintings; no rerolls; one run stopped without charge.

**Foot slip** (`stage-r/foot_slip_r.py`, results `stage-r/foot-slip-round2.json`). It belongs to the poses, not to who paints them. The game moves a runner smoothly and shows his legs as held pictures: while a picture is held the planted foot is carried along the grass, and at the next picture it jumps. At the game's largest drawing size, flat out (4.05 m a cycle):

| Cycle | Foot carried while a frame is held | Planted foot's jump between frames |
|---|---|---|
| The game's run, 6 frames | 16.2 px | 16.2 px on average, up to 0.97 m |
| The game's run sampled twice as often, 12 frames | 8.1 px | 8.1 px, up to 0.51 m |
| The fuller stride, 12 frames | 8.1 px | **4.0 px, up to 0.17 m** |

At a jog (2.7 m a cycle) the fuller stride's jump is 1.3 px against the game's 10.8. Twice the frames halves the slide; a stride whose planted foot really travels back under the body takes most of the jump away as well.

### Round 2: what the sequences say (3 December 2026, 10:37)

John sent both sheets (each byte for byte Floyo's). Every painting was cut, audited, counted for heads and laid out frame by frame as the game would draw it (`stage-r/seq_strip_r.py`; sheets sent to John in `sm91-stage-r-round2-results.zip`). Results: `stage-r/results-round2.json`.

| | Blender only | The benchmark | Qwen Image Edit (qb) |
|---|---|---|---|
| Figures the audit flags, of 232 | 0 | 3 | 147 |
| Paintings with nothing flagged, of 18 | 18 | 15 | 5 |
| Back views painted with a face, of 76 (by eye) | 0 | about 35 | about 14 |
| Pixels that change from frame to frame in the stride | 44% | 58% | 61% |
| The same in the sprint | 50% | 65% | 67% |
| Floyo time for a 12-frame cycle, one hair style | none | about 1.1 minutes, one painting in six painted again | not usable |

* **Qwen Image Edit does not hold over a sequence.** The one tuning painting was clean; over eighteen, the shadows came back in most, sprinting figures were drawn upright, the bicycle kick became a standing figure in some frames, and the frame painted twice came out clean once and shadowed on all sixteen figures the other time. It is dropped.
* **The benchmark holds its poses** (3 flags in 232) and has the most character, but in the stride it turns the runner who is going away into one who is coming towards the camera in most frames, and it flickers: a third more of the figure changes from frame to frame than the movement itself accounts for.
* **Blender only is exact and the steadiest,** at no cost. It is plainer: a simpler face, flatter shading.

**A head guard, tried in the converter.** The benchmark's head fault can be cured without any painter: in a cell where Blender's figure is turned away, anything the painting filed as skin or eye within the head's reach is filed as hair instead (`guard_heads` in `stage-r/match_size_r.py`; a trial, not in the production converter). It changed 83 of the 232 cells, and on the stride's away-facing frames the faces are gone. It costs nothing, needs no new painting, and would apply to the existing library's paintings as well as new ones, which makes it the first practical way found to improve existing artwork. Whether to apply it to existing art is John's separate decision.

**Proposed for round 3, for John's word before it is built:** a playable preview, in a scratch copy with nothing added to the asset library, in which the outfield players' run is the fuller 12-frame stride, with a switch between three: the game as it is today; the benchmark's paintings with the head guard; Blender only. One hair style has been painted, so the preview would use that one figure for every outfield player while the switch is on. No more Floyo time is needed for it.

## Round 3: John's approval, in his words (3 December 2026, 11:27)

> Thanks for the Round 2 results.
>
> I'm very encouraged by the findings, particularly the improvement from the 12-frame running cycle, the consistency of Blender-only rendering and the discovery of the head guard.
>
> I agree with dropping Qwen Image Edit. The results clearly don't justify further experimentation with that workflow for our player animations.
>
> **1. Round 3: Approved**
>
> Please proceed with the playable preview containing all three options:
>
> * A - The existing game and current running animation.
> * B - The new 12-frame running animation using Option E with the head guard.
> * C - The new 12-frame running animation using Blender-only rendering.
>
> Please make it easy to switch between all three during the same match, so I can compare identical passages of play.
>
> I'm happy for every outfield player to temporarily share the same hairstyle for this research preview.
>
> **2. Include the sprint-start animation**
>
> I'd also like to include the new sprint-start animation in Round 3, provided this can be achieved using the artwork and Blender references already produced.
>
> Acceleration and changes of pace will be particularly important when we reach Stage C1 and introduce dribbling and players beating opponents.
>
> I'd like to see how naturally a player transitions from standing or jogging into a sprint, rather than simply judging the running cycle in isolation.
>
> Please compare the same movements under Option E and Blender-only.
>
> **3. Head guard**
>
> This looks like a particularly useful discovery. Please include it in the experimental Option E preview. I'd also like you to investigate its potential application to the existing artwork library through a dry-run audit.
>
> Please establish:
>
> * How many existing player pictures it would correct.
> * Whether it works across all three hairstyles and the goalkeeper artwork.
> * Whether it unintentionally changes legitimate skin, ears or neck areas.
> * Whether the existing hair, limb and contact audits continue to pass.
>
> Please provide some before-and-after examples. Do not permanently modify the existing artwork library yet. I'll approve that separately once we've reviewed the results.
>
> **4. Blender-only rendering**
>
> I'm more interested in Blender-only rendering than I was at the beginning of this research. Although Option E has additional visual character, the advantages of Blender in terms of consistency, accuracy, cost and future animation development are considerable.
>
> I don't want us to assume that AI-painted artwork is necessarily the better option.
>
> If Blender-only looks sufficiently good in motion and at actual match size, I would seriously consider it. If the primary difference is simpler shading and facial detail, I'd also be interested in whether we could improve those aspects directly within Blender, without compromising consistency.
>
> Please bring me your thoughts on this after Round 3, rather than beginning another large artwork experiment now.
>
> **5. Comparison requirements**
>
> The most important things for me to assess in the playable preview are:
>
> * Natural running and acceleration.
> * Reduced foot slip and gliding.
> * Smooth transitions between animations.
> * Consistency of player appearance.
> * Head direction and facial appearance.
> * Flickering between frames.
> * Overall visual quality within our stadium.
> * Appearance on both the phone and desktop cameras.
>
> Please retain identical match events and camera conditions when switching between options, wherever possible. I'd also like your measured comparison of rendering performance, memory usage and estimated asset sizes.
>
> **6. Budget and scope**
>
> I'm pleased that Round 3 can be completed without additional Floyo expenditure.
> The existing Stage R caps remain at 60 minutes of FloTime and $10 of Partner Nodes, using my Personal Team.
>
> Please keep all experimental assets separate from the approved artwork library.
> No full library generation, permanent artwork replacement or Stage B implementation is authorised yet.
>
> **7. Next checkpoint**
>
> Please provide the offline playable Round 3 preview for my Galaxy, together with your findings and recommendation. I'll make a decision based primarily on what I see in motion within the game.
>
> As always, keep all work on the development branch, with production and the previous milestone checkpoints untouched. Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> Please proceed with Round 3 and stop at the checkpoint for my review.

## Round 3 (3 December 2026): the playable preview, the sprint start, the head guard's dry run

No Floyo time was used. Nothing in the game, in its art library or on `main` is changed: the preview is built in a scratch copy, the guard's dry run reads the library and writes its results elsewhere. The record is `tools/visual-rnd/stage-r/results-round3.json`.

### The preview

`soccer-manager-91-1.8.0-stage-r3.html` (8.4 MB), built by `tools/visual-rnd/stage-r/preview_r3.py` from this branch. It is the whole game with one addition: a row of four buttons above the pitch on the match screen (and the keys 1, 2 and 3).

| | What it shows |
|---|---|
| **A today** | The game as it is: the 6-frame run from the approved library. The hair audit run on the preview in A passes exactly as on the branch, so A is the approved pictures and nothing else |
| **B painted** | The new 12-frame run and the 6-frame sprint start, painted by the benchmark (Qwen Image 2512 with the pose and depth control) and put through the game's converter with the head guard on |
| **C Blender** | The same two animations from the Blender figure alone, put through the same converter. Nothing painted |
| **Mark** | Draws a small yellow bar over a player while he is shown making a sprint start, so that they can be found. Off to begin with |

Switching changes the pictures and nothing else. The match, its events, the clock and the camera are the same whichever is shown; a paused match is drawn again where it stands (checked: the same paused moment in A, B and C differs only where players are drawn, on the phone and on the desktop camera). Nothing is stored.

**What is the same in B and C, so that only the run is being compared.** Every picture that is not the run or the sprint start is the approved library's, with the head guard's corrections from the dry run below laid over it. Every outfield player and the referee wear hairstyle 0 (John agreed to one hairstyle for this preview; hair colour and skin still vary). Goalkeepers keep today's run, because the new frames have no gloves. Stripes, hoops and quarters on the new frames are the library's own layer for the matching frame of today's run, laid at the same place over the feet, so a shirt looks the same running as standing.

**When the sprint start shows.** The matches as the engine plays them have very little sprinting: over three matches, outfield players stood for 36.5% of the time, walked for 21.4%, jogged for 41.7% (almost always at 3.6 m/s), ran for 0.4% and sprinted for less than 0.05%. So "into a sprint" is read as: a player now moving at 4 m/s or more who is at least 2 m/s faster than he was half a second of match time before. The sprint start is then shown for his next three metres, or until he slows, and hands over to the stride at the same point of the leg cycle, so the legs do not jump. Watching one match at normal speed it was drawn 31 times in 75 seconds (the viewer shows the passages with most happening in them). The rule reads match time, never a clock.

### What was measured

**Foot slip, in the game** (`tools/foot-slip.js` on the preview, the same four matches; B and C share one skeleton, so one figure serves both):

| | Travelled while one picture is held, mean (95%) | Foot slide for each metre travelled |
|---|---|---|
| Jog, today (A) | 0.51 m (0.84 m) | 0.75 m |
| Jog, new run (B, C) | 0.18 m (0.24 m) | 0.34 m |
| Run, today (A) | 0.83 m (1.20 m) | 0.82 m |
| Run, new run (B, C) | 0.30 m (0.54 m) | 0.56 m |

Jogging is two thirds of all the time players spend moving, and there the planted foot slides less than half as far. The cadence (steps a second) is the game's own and is not changed.

**Speed on the phone stand-in** (`tools/phone-probe.js`, processor slowed six times, one minute from kick-off, two runs each):

| | Frames a second | Frames slower than 30 a second | Drawing a frame, average (slowest 5%) | Player pictures made in the minute |
|---|---|---|---|---|
| A | 59.0, 58.5 | 0.2%, 0.2% | 3.8 ms (9.6), 3.9 ms (10.0) | 3,829, 3,782 |
| B | 58.6, 58.6 | 0.2%, 0.3% | 4.5 ms (10.4), 4.5 ms (10.4) | 5,603, 5,603 |
| C | 58.7, 58.7 | 0.3%, 0.3% | 4.4 ms (10.3), 4.7 ms (10.4) | 5,593, 5,564 |

All six runs pass the gate (no more than 1% of frames slower than 30 a second). Twelve frames instead of six means about 46% more pictures are coloured in the first minute, and a frame costs about 0.7 ms more to draw on average; the frame rate does not move. B and C cost the same.

**Size and memory.**

| | Bytes |
|---|---|
| The game as built on the branch | 7,847,447 |
| The preview (carries B and C, one hairstyle each, and the guard's patches) | 8,396,682 (549,235 more, 7.0%) |
| B's pictures as PNG, three sizes, one hairstyle (18 frames, 8 headings) | 175,420 |
| C's pictures as PNG, the same | 152,932 |
| For scale: the library's painted player sheets, three sizes, 58 frames in three hairstyles | 891,639 |

A new frame costs about 10 KB as PNG across the three sizes for one hairstyle when painted, about 8.5 KB from Blender alone; the library's own frames cost about 6.7 KB with their pattern layer. Adopting the run and the sprint start for three hairstyles would add roughly 0.5 MB of pictures (about 0.65 MB in the file, which stores them as text), less the 6-frame run it replaces: about 6 to 7% on the file. In memory the new frames take about 0.6 MB a hairstyle on the phone (it holds two sizes) beside about 8 MB for the library's player sheets.

**From round 2, still the measured difference between B and C.** Over the 232 figures of the sequences: Blender alone, none flagged, no face on any of 76 back views, steadiness 0.436 on the stride; the benchmark, 3 flagged, a face on about 35 of 76 back views before the head guard and none after it, steadiness 0.582. Looked at on the sheets at match size, B has more modelling in the shirt and shorts, and on several frames that face the camera its eyes come out as one dark band; C is plainer and its face has no marks at all.

### The head guard on the existing library: a dry run

`tools/visual-rnd/stage-r/guard_library_r.py` reads the six painted sheets and writes guarded copies to a scratch folder. The library is not written.

**The first attempt was wrong, and is worth knowing about.** Let at every picture whose head is turned away, the guard changed 360 pictures at the largest size and ran hair down over the necks of pictures that were right already. Most of the library's turned-away pictures are right: of 598 at each size, 480 show the back of a head. So the guard now asks first whether the painting shows a face (skin or eyes in the middle of where the back of the head should be), decides that once from the largest size, and only then acts; and what it turns to hair is kept inside the shape of the back of the head, so a neck, a shoulder or a hand at the mouth stays skin.

| | Hairstyle 0 | Hairstyle 1 | Hairstyle 2 | Goalkeepers | All |
|---|---|---|---|---|---|
| Painted pictures at each size | 464 | 464 | 464 | 464 | 1,856 |
| Head turned away | 148 | 148 | 148 | 154 | 598 |
| Already the back of a head: left alone | 124 | 107 | 117 | 132 | 480 |
| Show a face: the guard acts | 24 | 41 | 31 | 22 | 118 |

Of the 118: at size 24 all 118 are corrected; at size 16, 115 are corrected, 2 have a pixel or two tidied and 1 is not reached; at size 12, 93 are corrected, 16 tidied and 9 not reached or with nothing found (at that size a face is two or three pixels). 3,146 pixels change at size 24, 1,302 at 16 and 500 at 12. So the answer to "how many would it correct" is 118 pictures in each of three sizes, 354 cells in all, of which 326 are plainly corrected.

**John's four questions.**

1. *How many pictures it would correct:* as above.
2. *Whether it works across the three hairstyles and the goalkeepers:* yes, by one rule for all four. Hairstyle 1 has the most to correct.
3. *Whether it changes legitimate skin, ears or neck:* by construction it never touches a picture that already shows the back of a head, and in the pictures it does change, skin outside the back of the head stays skin. Looking at the before and after examples: every corrected head reads as the back of a head; in a few a little skin is left under the hairline where the chin was, and the head keeps the outline the painter gave it (a face's outline, slightly narrower than a true back of a head). No ear or arm was seen changed.
4. *Whether the existing audits still pass,* run on a scratch copy of the game with the guarded sheets in place:
   * **Outlines (the limb check):** every silhouette is identical, pixel for pixel; no pixel is added or removed. 90 line pixels inside heads (mouths drawn as a line) become hair across the six sheets; no outline pixel on a figure's edge is changed.
   * **Contact audit** (`test-contact.js`): passes.
   * **Hair audit** (`tools/hair-audit.js`): no hair drawn black, no hair colour away from the head, every head on the common lightness level, as today. One pixel in one cell at the smallest size is counted as a patch inside the hair. "Facing away, a face shown" falls from 79 cells to 6. The audit's last check compares against its recorded list of known oddities, and that list would have to be recorded again on adoption: 79 of its 618 entries no longer apply and 3 cells are new to it (dive pictures called "far less hair than the hairstyle has in this direction", because the average head of hair in those directions has grown).

Nothing is adopted. Before and after examples: `sm91-stage-r-round3-head-guard-before-after.png`.

### Thoughts on Blender only, as John asked (no new experiment has been started)

What the measurements say for Blender alone: it is the steadiest from frame to frame, it cannot put a face on the back of a head, nothing in it was flagged, every frame can be made again exactly, it uses no Floyo time, and it raises no licence question. What it lacks beside the painting is what John named: modelling in the cloth and a face.

Both could be given to the Blender figure itself, once, after which every animation inherits them:

* **A face that turns with the head.** Two eye marks and a brow shadow as part of the head. At match size a face is three to five pixels wide, so this is one dark pixel an eye, and it is all a face needs there. It would be on every frame that faces the camera and on none that faces away.
* **Three heads of hair.** The three hairstyles as three shapes on the figure, so that each hairstyle is rendered and not shared. This also removes the need for a head guard on anything new.
* **Shading in steps.** The game draws in five tones. The render can be lit to give stepped tones directly (a firm light from one side, a shadow under the arms, between the legs and under the shorts) in place of the smooth shading it has now, which the converter flattens.
* **Cloth.** Shorts that stand off the leg, a collar and sleeve ends on the figure, which is most of what the painting adds at this size.

The risk to weigh: in C the new run sits beside painted pictures for everything else, so a player changes look slightly as he stops running. The preview shows exactly that, and it is the thing to judge by eye. If it jars, the choice is between painting the run (B) and, later and separately approved, rendering more of the library from Blender.

### Recommendation

1. **Adopt the 12-frame run and the sprint start, whichever way they are drawn.** The planted foot slides less than half as far at a jog, and the phone's frame rate does not move.
2. **Between B and C, the measurements favour C** (steadier, no wrong faces, no reliance on a guard, no Floyo cost). B has more in the cloth and a face, with the dark eye band as its weak point. This is John's decision from what he sees in motion.
3. **If C, a short Blender look pass before any library is made** (the four points above), shown as one more option in this same preview. To be approved separately; not begun.
4. **The head guard is fit to adopt for the existing library** as its own approved step: 118 pictures a size, silhouettes untouched, the audits holding, the hair audit's list recorded again.
5. **Qwen Image Edit, Z-Image Turbo, MOSS-Image and Qwen Image 3 are not recommended** (rounds 1 and 2).

### A finding outside the stage, reported and not changed

While giving the new frames their stripes: the library's shirt-pattern layer loses stripes and hoops on half of every shirt. `tools/iso-art.js` writes the layer as the pattern value times 60 in one colour channel; values 5, 6 and 7 (stripes or hoops together with the quarters half) are too large for the channel, are stored as 255 and are read back as 4, which is quarters alone. 36% of the layer's pixels are affected. A striped or hooped shirt is therefore striped or hooped on one half only. The new frames copy the library's layer, so they match it. The cure is a small change to the tool and the reader and a rebuild of the three pattern sheets; it changes approved artwork, so it is for John to approve. Noted in `ARTWORK-BACKLOG.md`.

### Stage R so far, for the checkpoint

| | |
|---|---|
| Floyo time by the finished runs' clocks | 23.2 min of the 60 min cap (the balance fell by 16.8 min). Round 3: none |
| Partner Nodes | $0.3168 of the $10 cap. Round 3: none |
| Paintings made | 92, in 11 runs; no re-rolls; one run stopped by John before it started, not charged |
| Cost of an accepted animation by the benchmark | The 12-frame stride and the 6-frame sprint start are 9 paintings of the 18 in one run of 198 s: about 1.7 min of FloTime for the two animations, one hairstyle. By Blender alone: none |
| Licences | Qwen Image 2512 with its control adapter (the benchmark): as recorded in `ARTWORK-MANIFEST.md`. Blender alone: the project's own work. Unresolved and not recommended: Qwen Image 3 (closed), the MOSS depth adapter |
| Kept | The figure, every pose as joints (`joints-r.json`, `poses-r.js`), the frame lists, the reference renders of both rounds (`tools/visual-rnd/archives/`), the research sheets of this round (same folder), every run record |

## Round 4: John's decisions and approval, in his words (3 December 2026, 13:22)

Recorded as sent. His section headings are shown in bold, and the 6 long dashes in them are written as colons.

> Thanks for completing Round 3.
>
> I've tried all three options on my phone, and if I'm honest, I couldn't notice a meaningful visual difference between A, B and C during normal gameplay.
>
> Given that, I think the technical advantages of Blender-only rendering become particularly significant.
>
> My decisions are below.
>
> **1. Blender-only rendering: Preferred approach**
>
> I'd like us to move towards **Option C (Blender only)** as our preferred approach for producing new player animations.
>
> If the additional AI-painted detail isn't noticeable during normal gameplay, I don't think it justifies the additional generation time, costs, flickering, inconsistencies and manual corrections.
>
> The advantages of Blender-only rendering are particularly attractive given the number of new animations we still want to introduce.
>
> However, before making our final production workflow decision, I'd like to explore your suggestion of improving the Blender figure itself.
>
> **2. New running and acceleration animations: Approved**
>
> I'm happy to adopt the new 12-frame running cycle and the 6-frame sprint-start animation.
>
> Although the visual difference wasn't particularly noticeable on my phone, the measured improvements in foot slip are significant, and the performance impact appears acceptable.
>
> I'm also comfortable with the estimated increase in game size.
>
> Please ensure the eventual production implementation supports all three hairstyles, existing kit patterns and player colours, with appropriate goalkeeper and referee variants.
>
> The final artwork should use whichever Blender approach we approve following the next visual checkpoint.
>
> I also noted your findings about how infrequently players currently sprint.
>
> I'd like us to revisit this during Stage C1, particularly when introducing dribbling, acceleration, changes of pace and players beating opponents.
>
> There's no need to change the underlying movement behaviour at this stage.
>
> **3. Round 4: Improved Blender model**
>
> I'd like you to proceed with a short Blender visual improvement pass, creating a fourth option in the existing research preview.
>
> **Option D: Enhanced Blender.**
>
> Please investigate the four improvements you've proposed:
>
> - Facial details that correctly follow the direction of the head.
> - Three distinct hairstyles modelled directly in Blender.
> - Improved stepped lighting and shading.
> - Better clothing geometry, including shorts, collars and sleeve ends.
>
> Please also review the overall body proportions, shoulders and arms, retaining the natural player appearance we've established.
>
> I'm particularly interested in whether we can capture more of the character of our existing Option E artwork without sacrificing the consistency and accuracy of Blender-only rendering.
>
> Please keep A, B and C available in the preview so I can compare all four options during identical passages of play.
>
> As well as the run and sprint start, I'd like to see representative standing, passing, shooting and more difficult poses, such as a bicycle kick or diving header, using the improved model.
>
> These can be shown through controlled examples using the existing research poses rather than building new gameplay features.
>
> I want to understand whether the improved Blender figure works across our different animation types, not just running.
>
> Please keep this a focused visual R&D exercise rather than a full redesign of the players.
>
> **4. Potential replacement of the existing artwork library**
>
> If Option D is successful, I'd also be interested in understanding whether we should eventually replace the existing AI-painted player library with Blender-only renders.
>
> Potentially, this could:
>
> - Improve consistency across every animation.
> - Eliminate many of our existing artwork defects.
> - Improve facial and hairstyle consistency.
> - Simplify the production of new animations.
> - Reduce our dependency on AI painting.
> - Make the player assets more reusable for our eventual 3D ambitions.
>
> Please provide your assessment of the feasibility, workload and advantages of doing this.
>
> I am not authorising a full replacement of the library yet.
>
> If it is relatively straightforward to render our existing poses using an improved Blender model, it may be worth considering before we begin producing the substantial number of new animations required for Stages B, C1, C2 and D.
>
> **5. Head guard: Approved**
>
> I'm happy to approve the head guard correction for the existing painted artwork.
>
> The dry-run results are encouraging, and I'd like to correct these existing defects.
>
> Before permanently applying it, please investigate the remaining audit exceptions, including the three newly flagged hair-shape cells and the problematic pixel at the smallest size.
>
> Please retain the existing artwork and reference measurements so that we can verify exactly what changed.
>
> I don't expect every historical artwork defect to be eliminated by this correction, but I don't want us introducing new ones or simply re-recording the audit baseline without understanding the differences.
>
> Please keep this as a separate, identifiable correction, particularly as we may eventually decide to replace more of the painted library with Blender renders.
>
> **6. Striped and hooped shirts: Approved**
>
> Please fix the shirt-pattern issue now.
>
> Correctly displaying striped, hooped and quartered shirts is important, and this sounds like a relatively straightforward correction.
>
> Please test all existing kit patterns, colours and player directions, including at the three rendering sizes.
>
> I'd also like the new Blender animation workflow to produce correctly aligned kit patterns for its own frames rather than relying permanently on patterns copied from the old animation library.
>
> Please ensure the correction works consistently with both existing and new artwork.
>
> **7. Testing and performance**
>
> I noted that some of the test suites requiring jsdom could not run during this session.
>
> I'm comfortable with that limitation for an experimental preview, but please ensure the complete regression suite can run successfully before any of the approved changes are incorporated into our main development build.
>
> Please retain our existing safeguards around:
>
> - Official match results and statistics.
> - Ball contact and animation timing.
> - Player anatomy and silhouettes.
> - Kit colours and hairstyles.
> - Mobile performance.
> - Offline functionality.
> - Save compatibility and hot-seat multiplayer.
> - Existing camera options.
>
> Please keep the original visual references, documenting each intentional change separately.
>
> **8. Floyo budget**
>
> I'm pleased that we have completed this research while remaining comfortably within the agreed spending limits.
>
> The Stage R caps remain at 60 minutes of FloTime and $10 of Partner Nodes.
>
> As the next round is focused on improving Blender itself, I wouldn't expect any further Floyo expenditure unless there is a specific reason to use it.
>
> There is no need to spend the remaining budget simply because it is available.
>
> **9. Next checkpoint**
>
> Please proceed with Round 4 and the targeted artwork corrections approved above.
>
> I'd like:
>
> - A playable preview containing A, B, C and the enhanced Blender Option D.
> - Representative examples of the improved model across different poses and animations.
> - Updated visual and performance measurements.
> - Confirmation of the head guard and kit-pattern corrections.
> - Your assessment of whether replacing the existing player library with Blender-only renders would be worthwhile.
> - Your final recommendation for our production animation workflow.
>
> Please preserve all Blender rigs, source animations and rendering scripts in a reusable form.
>
> **Please stop at the Round 4 checkpoint for my review.**
>
> No full animation-library replacement or Stage B implementation until I've approved the final visual approach.
>
> As always, everything remains on `milestone-4-matchday`, with production, main and all previous milestone checkpoints untouched.
>
> Nothing is to be merged, deployed or tagged without my explicit approval.
>
> I'm increasingly encouraged by the possibilities of Blender-only rendering. If we can achieve the right visual quality while maintaining precise control over the animations, I think it could make the remainder of our matchday development considerably easier and put us in a stronger position for the future.

## Round 4, correction 1: striped and hooped shirts (3 December 2026, approved by John that day)

**What was wrong.** The shirt-pattern layer holds, for each shirt pixel, a value of three bits: 1 stripes, 2 hoops, 4 quarters. `tools/iso-art.js` wrote it into one colour channel as the value times 60. The values 5, 6 and 7 come to 300 and more, which a channel cannot hold; they were stored as 255 and read back as 4. So wherever a shirt pixel lay in the quarters' two opposite quarters and also in a stripe or a hoop, the stripe or hoop was lost. A striped or hooped shirt was patterned on half its area only.

**The fix.** The value is written times 36 (7 times 36 is 252), each sheet's manifest says so (`patternScale`), and the game reads a sheet at the scale its manifest gives, or at 60 if it gives none (`src/matchday/iso-assets.js`). The nine pattern sheets (styles A, B and E, three sizes each) were made again by the tool and packed with `tools/iso_pack.py`.

**What changed, exactly.**

* The tool, run before the fix with the arguments the library was made with, reproduces the library's generated player, keeper and pattern sheets pixel for pixel. So the new pattern sheets are the same geometry, written at the new scale.
* In the new sheets every pixel that held 0 to 4 holds the same value. Only the pixels that were 255 changed, and each of them is now 5, 6 or 7: 127,432 pixels at size 24, 57,014 at 16 and 31,330 at 12 in style E (36% of the layer).
* The generated player and keeper sheets, the painted sheets, the crowd and the grass are untouched.
* Of the 36 groups of the player-picture reference (`tools/sprite-reference.js`: 12 kits at 3 sizes, every cell, heading and look), the 9 striped and hooped groups differ from `tools/reference/player-pictures-stage-a2.json` and the other 27 (plain, halves, quarters, the white shirt, both goalkeepers, the referee with and without each card) are pixel for pixel the same.
* The built game is 22,685 bytes larger (7,870,132).

**The test.** `tools/pattern-audit.js` is new. It draws every outfield cell in every heading at the three sizes in three looks, plain and in each of the four patterns, in four pairs of colours (44,544 pictures), and holds the game to five things: a pattern changes shirt pixels to the trim's tones and nothing else; the pattern is the same pixels whatever the colours; halves and quarters are the same pixels; stripes and hoops lie on both sides of the quarters' line in every heading at every size; a goalkeeper's shirt is plain whatever his kit says. On the fixed build it passes (of the striped pixels, 38% to 57% lie in the quarters' half, by heading and size; of the hooped, 47% to 54%). On the build before the fix it fails on exactly the fourth (0% and 0%).

**References.** Kept: `tools/reference/player-pictures-stage-a2.json` (the pictures before) and the nine pattern sheets as they were, in `tools/visual-rnd/archives/patterns-before-2026-12-03.zip` (a zip, because the repository keeps no picture outside its art folders). New: `tools/reference/player-pictures-stage-r-patterns.json`, the pictures with the fix, which is the reference from here until the head guard's own (correction 2). Why it was updated: striped and hooped shirts are meant to differ; nothing else does.

**The regression suite.** All 40 suites pass on this change. `test-presentation-only.js`, the safeguard that holds the engine and every art file to the Milestone 3 checkpoint, failed first, as it is meant to when art changes: its lists now name this correction (the nine pattern sheets, their nine manifests, and `iso-assets.js`, which was already on its list), and the engine is still byte for byte the Milestone 3 engine. One thing about the machine, for whoever runs the suites next: three of them draw with the node canvas library, and from version 0.1.100 of `@napi-rs/canvas` each small canvas keeps its drawing commands and those suites run out of memory; with 0.1.80 they pass as before. That is the test tool, not the game.

**New frames.** The enhanced Blender figure of round 4 makes its own pattern layer (a pattern pass in `tools/visual-rnd/blender_figure.py --model d`) by the same three bits and the same band widths, measured on the trunk itself, so that stripes run down the body and hoops round it whichever way the body lies. Standing upright the two rules are the same. The first Blender figure's frames (options B and C of the preview) still borrow the library's layer, now the corrected one.

## Round 4, correction 2: the head guard on the painted players (3 December 2026, approved by John that day)

**What it does.** Where a painted player's head is turned away from the camera and the painting shows a face all the same, the face becomes the back of a head: painted skin and eyes lying where the generated figure has the hair on the back of its head become hair, shaded as that figure shades it and kept on the painting's own lightness. Nothing is added to or taken from any outline. The tool is `tools/visual-rnd/stage-r/guard_library_r.py`; round 3 describes its rule and its dry run.

**The exceptions John asked to have looked into before it was applied.**

1. *The one pixel at the smallest size* (walk 3, hairstyle 2, facing NW, size 12). The last pixel of a painted chin was left with the guard's new hair above it and the painting's own long hair on the other three sides, so the audit rightly called it a patch shut inside the hair. The guard looked for such patches only within the head's own reach, and the hair below it hangs past that. It now looks at all the hair in the picture for a patch that its own change has shut in, and fills it. That one pixel is the only difference this made (501 pixels change at size 12 where the dry run had 500); sizes 24 and 16 are as the dry run had them.
2. *The three newly listed cells* (dive 0, hairstyle 0, NE at size 24; dive 1, hairstyle 0, N at size 16; dive 0, hairstyle 2, NE at size 12, each called "far less hair than the hairstyle has in this direction"). The guard does not touch these three pictures: they are pixel for pixel what they were. The audit calls a head short of hair when it has under 55% of the middle head of hair for its size, hairstyle and heading. These three had 74, 33 and 21 pixels of hair where the line stood at 73.7, 33.0 and 20.9: within a pixel of it. Four to six other pictures in each of their groups gained hair from the guard, the middle rose by 1 to 3 pixels (134 to 137, 60 to 61, 38 to 40), the line rose to 75.4, 33.6 and 22.0, and the three fell under it. They are a diving figure whose head is partly behind his shoulder: an oddity of the same kind as the 61 others still listed, newly counted, not newly made.
3. *What still shows a face.* The audit's "facing away, a face shown" falls from 79 cells to 6. The 6 are pictures the guard does not touch (card, hairstyle 1, NW at sizes 24 and 12; celebrate 1, NW; the goalkeeper's parry 0, NW; parry 0, hairstyle 1, NW at size 12; volley 2, hairstyle 1, NE at size 16): the painted head stands away from where the generated figure has its head, so the guard's test does not find a face there. They stay on the list, as before. John did not expect every old defect to go; none is new.

**What changed, exactly.** `tools/reference/head-guard-changes.json` is the record, cell by cell.

| | Size 24 | Size 16 | Size 12 |
|---|---|---|---|
| Painted pictures | 1,856 | 1,856 | 1,856 |
| Head turned away | 598 | 598 | 598 |
| Already the back of a head, left alone | 480 | 480 | 480 |
| Show a face (decided once, at size 24) | 118 | 118 | 118 |
| Corrected | 118 | 115 | 93 |
| A pixel or two tidied | 0 | 2 | 16 |
| Nothing reached or found at that size | 0 | 1 | 9 |
| Pixels changed | 3,146 | 1,302 | 501 |

* 4,949 pixels in 344 cells of the six painted sheets; every silhouette identical.
* Every player picture was compared before and after, one by one (`tools/sprite-reference.js` in its full form: 12 kits, 4 looks, every cell and heading, 3 sizes, 61,248 pictures). 3,760 differ. Every one of them is a picture of one of the 344 cells, and all 344 are among them. Nothing else moved.
* The hair audit: no hair drawn black, no hair colour away from the head, no patch inside the hair, every head on the common lightness level: all at nought, as before. Its list of known oddities goes from 618 cells to 547: 79 off (73 faces on heads turned away, and 6 heads "with far less hair", which was the face), 3 on (above), each named in the record. The list is recorded again with that account written into it.
* The contact audit (`test-contact.js`) passes.

**Kept, so that the change can be checked or undone.** The six sheets as they were: `tools/visual-rnd/archives/overrides-before-head-guard-2026-12-03.zip`. The audit's list as it was: `tools/reference/hair-shape-known-stage-a2.json`. The pictures before: `tools/reference/player-pictures-stage-r-patterns.json`. New: `tools/reference/player-pictures-stage-r-head-guard.json`, the reference from here. Why it was updated: the 344 cells are meant to differ; nothing else does.

**The build.** Labelled `1.8.0-matchday2d` (it was `2c`): the two corrections of this round and nothing else. `test-presentation-only.js` names the change; the engine is byte for byte the Milestone 3 engine. All 40 suites pass on it. (One check of `test-phase25.js`, that a match's scene is built in under 400 ms, read 414 ms while other work was running on the machine, and passes when the suite is run alone.)

## Round 4 (3 December 2026): the enhanced Blender figure, option D

No Floyo time was used. Apart from the two corrections above, which John approved, nothing in the game or its art library is changed: the preview is built in a scratch copy. The record is `tools/visual-rnd/stage-r/results-round4.json`.

### What was done to the figure

The figure is the same skeleton and the same materials as before, so every pose the game or the research has (106 of them) can be rendered with it unchanged. It is `--model d` of `tools/visual-rnd/blender_figure.py`; the first figure is still there as `--model c`.

| John asked for | What was done |
|---|---|
| A face that follows the head | The eyes are part of the head, large and dark enough to be found in the render's material map. The sheet builder then places exactly one pixel for each eye that is in view, where its middle falls. Over the 216 frames of the run and the sprint start (three hairstyles and the goalkeeper), at each of the three sizes: every frame facing the camera (SE, S, SW) has two eyes, side on has one (two on a few facing W), and every frame facing away (NW, N, NE) has none |
| Three hairstyles modelled in Blender | Three heads of hair with their own outlines: 0 short with a quiff to one side, 1 cropped close with the temples and nape bare, 2 long over the ears and collar with a fringe. Each is rendered; none is shared |
| Stepped lighting and shading | A firmer light (the same direction as the game's) with less fill, so the lit and shadowed sides part clearly. Each material's lightness is then set once, for the figure and its light, so that its tones average what the library's do (a shirt 1.67 on the game's scale of 0 to 4, hair 1.44, skin 1.82, and so on), and never fitted frame by frame. Where one part of the body stands in front of another by 0.1 m or more (an arm across the chest, one leg before the other) the part behind is drawn two tones darker along the step, which is the line a painter puts there |
| Clothing | Shorts that widen to a hem and stand off the thigh; a shirt with a hem over the waistband; short sleeves that end in a cuff standing off the arm; a collar that shows from every side; sock tops turned over |
| Proportions, shoulders, arms | A chest wider than it is deep, real shoulders, fuller arms and hands. The first attempt had the shoulders of an American footballer and was taken back by about an eighth; the head is the size it was |
| Kit patterns from Blender | A pattern pass: for every shirt pixel the three bits of the game's own rule (0.1 m stripes, 0.11 m hoops, quarters), measured on the trunk itself, so stripes run down the body and hoops round it whichever way the body lies. Standing, it is the game's rule exactly. The generator behind the library measures height from the ground, so on a body laid out in a dive its hoops run along the body; these do not |

**How a frame is made now** (`tools/visual-rnd/stage-r/blender_sheet_r.py`): the material of each pixel is read from the render's material map, exactly, not judged from colours; the tone from the render's lightness in the game's five steps; the eyes and the pattern as above; the outline is the game's own. Nothing is painted and nothing is corrected afterwards. The same input gives the same sheet every time.

### The preview

`soccer-manager-91-1.8.0-stage-r4.html` (9.4 MB), built by `tools/visual-rnd/stage-r/preview_r4.py` from this branch after the two corrections. Above the pitch: **A**, **B**, **C**, **D** and **Mark** (keys 1 to 4).

| | |
|---|---|
| **A** | The game as it is on the branch now: the 6-frame run, with striped and hooped shirts whole and the head guard's corrections in the library |
| **B** | The 12-frame run and the sprint start, painted (as in round 3) |
| **C** | The same from the first Blender figure (as in round 3) |
| **D** | The same from the enhanced figure: each player in his own hairstyle, the goalkeepers too (with gloves), stripes, hoops and quarters from the figure itself |

As before the switch changes pictures only: the match, the clock, the events and the camera are the same in all four, checked on a paused moment. In B and C everybody still shares one hairstyle and the goalkeepers keep the old run; in D nothing is shared or borrowed. Every picture that is not the run or the sprint start is the library's painted one in all four, so D shows the enhanced figure running beside painted pictures of everything else.

**The other kinds of pose** are on sheets, not in play, as John asked:

* `sm91-stage-r-round4-option-D-standing-passing-shooting.png`: standing in the three hairstyles, the goalkeeper, a pass in four frames, a shot in four frames.
* `sm91-stage-r-round4-option-D-bicycle-kick-diving-header.png`: the bicycle kick in four frames and the diving header in three.
* `sm91-stage-r-round4-option-D-kit-patterns.png`: stripes, hoops and quarters standing, running and laid out.
* `sm91-stage-r-round4-option-D-three-sizes.png`: one frame of the run in the three hairstyles at the three match sizes.

All eight headings, at match size, three times enlarged, straight from the same converter the preview uses.

### What was measured

**Steadiness** (the share of the figure's pixels that change from one frame to the next at size 24; movement alone accounts for most of it):

| | The 12-frame run | The sprint start |
|---|---|---|
| C, the first Blender figure | 0.436 | 0.496 |
| D, the enhanced figure (hairstyles 0, 1, 2, goalkeeper) | 0.496, 0.510, 0.472, 0.503 | 0.540, 0.554, 0.515, 0.545 |
| B, painted | 0.582 | 0.652 |

D has more on it to move (cuffs, collar, creases, eyes) and sits between the two, nearer to C.

**Faces and heads.** By construction and by count: no face on any frame facing away, a face on every frame facing the camera, at every size. No head guard is needed and none is applied.

**Foot slip.** D uses the same skeleton as B and C, so round 3's figures stand: at a jog the planted foot slides 0.34 m for each metre against 0.75 m today.

**Speed on the phone stand-in** (`tools/phone-probe.js`, processor slowed six times, one minute from kick-off):

| | Frames a second | Frames slower than 30 a second | Drawing a frame, average (slowest 5%) | Player pictures made in the minute |
|---|---|---|---|---|
| A | 58.2, 58.6 | 0.3%, 0.2% | 4.3 ms (10.3), 4.4 ms (10.3) | 3,821, 3,808 |
| B | 58.5, 57.5 | 0.3%, 0.3% | 4.5 ms (10.7), 5.2 ms (11.6) | 5,210, 5,179 |
| C | 58.4, 57.4 | 0.2%, 0.4% | 4.7 ms (10.8), 5.3 ms (11.6) | 5,135, 5,154 |
| D | 57.2, 57.6 | 0.3%, 0.3% | 5.3 ms (11.8), 5.4 ms (12.1) | 7,253, 7,206 |

All eight runs pass the gate (no more than 1% of frames slower than 30 a second). D makes the most pictures, because every hairstyle and the goalkeepers have their own run in it: about 90% more than today in the first minute, and a frame costs about 1 ms more to draw on average. The frame rate moves by one frame a second at most. The preview's switch colours its pictures by a plainer route than the game's own, so production should cost a little less than this, not more.

**Size and memory.**

| | |
|---|---|
| The game as built on the branch, after the two corrections | 7,898,768 bytes |
| The preview (carries B, C and D) | 9,354,696 bytes |
| D's pictures, packed as the library is: the run and the sprint start in three hairstyles and for the goalkeeper, three sizes, with their pattern layer (72 rows of 8 headings) | 378,315 bytes, about 5.3 KB a row |
| For scale: a row of the library's painted players with its share of the pattern layer | about 6.7 KB |

Adopting D's run and sprint start whole would add about 0.5 MB to the file as stored, less the 6-frame run it replaces: about 4% on the file. In memory it is about 1.2 MB on the phone beside about 8 MB for the library's player sheets.

### What D still lacks, said plainly

* It is a clean figure, not a painted one. There are no folds in the cloth and no brush in the shading; the hair is three smooth shapes.
* At the smallest size (12) the cuffs and the collar are a pixel or less and come and go with the heading.
* The hands are simple.
* Beside the painted figure it stands a little larger and squarer (`sm91-stage-r-round4-option-D-beside-the-painted-library.png` sets the two side by side in the same poses).
* In the preview it runs beside painted pictures of everything else, so a player changes look slightly as he stops running. John could not tell A, B and C apart on his phone in round 3. D is nearer the painted look than C was, but in D every player and goalkeeper runs in his own hairstyle, so there is more of it on the pitch; this is the thing to look for.

### Should the painted player library be replaced with Blender renders? An assessment (not authorised, not begun)

**Feasibility: high.** Every one of the library's 58 pose frames exists as joints the figure can already be posed by, and so do the referee's card, the goalkeeper's gloves and the research poses. The game already holds its pictures in styles that can be switched (it is how B and E were compared in Phase 3), so a Blender style would sit beside the painted one, not over it: the painted library would stay in the repository and in the build's switch until John chose to retire it, and going back would be one setting.

**Workload.**

| Step | What it takes |
|---|---|
| Render the library with the enhanced figure: 58 frames in three hairstyles and for the goalkeeper, 8 headings (1,856 cells) | About three quarters of an hour of this machine's time, going by round 4 (its 720 cells took about 17 minutes on two cores). No Floyo |
| Build the three sheets a size, with their pattern layer, and pack them | Minutes; the tools exist |
| A Blender style in the build, with the style switch in a preview | Small: the picture store reads any style. The cell sizes differ from the painted sheets', which the manifest already carries |
| Audits re-based for the new style: hair, limb outlines, ball contact, picture and frame references, phone speed | A working session. The hair audit's list of 547 known oddities belongs to the painted style and would not carry over; the Blender style would start its own, expected to be short |
| John's review, pose group by pose group, and the changes that come out of it | The real cost, and not one to estimate for him. Three checkpoints would be sensible: standing and moving; the ball actions; goalkeepers, the referee and the celebrations |
| The figure itself, from this round's review | Open: whatever John wants changed in the look is changed once and every picture inherits it |

**Advantages**, taking John's list:

* *Consistency across every animation:* yes, measured. One figure, one light, one converter.
* *Existing artwork defects:* the hair audit's 547 known oddities are properties of painting (473 pictures facing the camera with no face shown, 72 heads with far more or far less hair than their hairstyle, 6 faces left on heads turned away; a few pictures are of two kinds). They cannot occur in a render: the head faces where the skeleton says, and its hair is the hairstyle's.
* *Faces and hairstyles:* decided by the figure, the same in every pose.
* *New animations:* a new animation is a set of joints and a render. The 12-frame run and the sprint start in three hairstyles and for a goalkeeper, 576 cells, were rendered in round 4 in about a quarter of an hour with no painting, no re-rolls and nothing to correct. Stages B, C1, C2 and D ask for many.
* *Dependency on AI painting:* none for players. The stadium, crowd and boards are another matter and are not touched by this.
* *Reuse for 3D:* the figure, its proportions, its three heads of hair and every pose are already three-dimensional data. A real-time 3D player would need a proper rig and mesh, but would start from these, not from paintings.

**What is given up:** the hand-made look of the painted players, which is why option E was chosen in Phase 3. On the phone, at match size, John's round 3 review says it is not seen.

**Timing.** If it is to be done, before the new animations of Stages B, C1, C2 and D is the time: otherwise those are made twice, or the library ends as two looks.

### Recommendation for the production workflow

1. **Blender only for every new player animation,** by the route of this round: joints, `blender_figure.py --model d`, `blender_sheet_r.py`, the game's packer. No painting, no Floyo, no head guard.
2. **Settle the look of the figure first,** from John's review of this checkpoint. Changes to the figure are cheap now and dear once a library has been rendered and reviewed.
3. **Then render the existing 58 pose frames with it as a second style behind the switch,** and review it against the painted style in play, in the three groups above. This is the "replace the library" question answered by looking, with the painted library untouched and one setting away throughout. It needs John's approval and is not begun.
4. **Bring the 12-frame run and the sprint start into the game with that style,** in the three hairstyles and for the goalkeeper and referee, with their own pattern layer, when the look is approved: as John decided, the production frames use whichever Blender approach is approved at this checkpoint.
5. **Keep Floyo for what Blender does not do well:** crowds, stands and boards, where painting earned its place.

### Stage R so far

| | |
|---|---|
| Floyo time by the finished runs' clocks | 23.2 min of the 60 min cap. Rounds 3 and 4: none |
| Partner Nodes | $0.3168 of the $10 cap. Rounds 3 and 4: none |
| Kept in a reusable form | The figure as code (`blender_figure.py`, both models) and as Blender files for each hairstyle and the goalkeeper (`tools/visual-rnd/archives/stage-r-round4-figure-d-blend.zip`); every pose as joints (`joints-r.json`, `poses-r.js`); the frame lists of every round; the converter; the research sheets of rounds 3 and 4. Round 4's reference renders are 28 MB and are not in the repository: they are remade exactly by `blender_figure.py --joints stage-r/joints-r.json --frames stage-r/frames-round4.json --model d --fit --sun 4.4 --sky 0.3 --samples 6` in about 20 minutes, and can be added if John wants them kept |

## After round 4: John adopts option D and approves the library's recreation, in his words (3 December 2026, 16:22)

Recorded as sent. His section headings are shown in bold, and the 7 long dashes in them are written as colons. (At 16:04 the round 4 message of 13:22 arrived a second time by mistake; nothing was done on it.)

> Thanks for completing Round 4.
>
> I'm pleased with the striped and hooped shirt correction and the head guard improvements. I'm also satisfied with your explanations of the remaining audit findings and how you've preserved the previous artwork and references.
>
> Having reviewed the options, **Option D is the direction I'd like us to take.**
>
> I think the advantages of producing our player animations directly in Blender are now sufficiently compelling, particularly given the number of new animations we want to introduce throughout the remainder of this milestone.
>
> **1. Option D: Preferred player model**
>
> I'd like to adopt the enhanced Blender figure as the basis for our future player artwork and animations.
>
> I'm particularly pleased that we now have:
>
> - Consistent facial details and correct head direction.
> - Three distinct hairstyles.
> - Improved clothing geometry and shading.
> - Proper goalkeeper variants.
> - Correctly aligned kit patterns.
> - Greater consistency between animation frames.
> - A repeatable production workflow without AI painting.
>
> The only thing I'd like you to review before rendering the full library is the observation that D stands slightly larger and squarer than the existing painted figure.
>
> Please ensure the players retain natural footballer proportions, particularly around the shoulders, chest and arms.
>
> I don't want another substantial visual redesign. If a minor refinement would improve the proportions, please show me the comparison before committing to it. Otherwise, I'm happy to proceed with D as it is.
>
> I don't think we need to spend time adding detailed cloth folds, fingers or other features that aren't meaningfully visible at normal match size.
>
> **2. Existing player library: Approved for recreation**
>
> I'm happy to authorise rendering the existing player animation library using Option D.
>
> I agree that now is the right time to do this, rather than developing all the new animations and subsequently having to recreate the older ones.
>
> I'd like the entire player library to have a consistent appearance, without players visibly changing style when transitioning from running to passing, shooting or other actions.
>
> Please include:
>
> - All existing player poses and animations.
> - All eight headings.
> - All three rendering sizes.
> - All three hairstyles.
> - Goalkeeper variants with gloves.
> - Referee animations and cards.
> - All existing kit patterns and player colours.
> - The new 12-frame running cycle.
> - The new 6-frame sprint-start animation.
>
> Please retain the original Option E painted library as a separate selectable style during development, so we can directly compare the same passages of play and revert if necessary.
>
> Do not delete or overwrite the approved painted assets.
>
> **3. Development checkpoints**
>
> I'm happy with your suggestion to divide the library review into three checkpoints:
>
> **Checkpoint 1: Standing and movement**
>
> Standing, walking, running, sprint starts and transitions between these movements.
>
> **Checkpoint 2: Football actions**
>
> Passing, shooting, receiving, tackling, heading, volleys and other existing ball actions.
>
> **Checkpoint 3: Remaining player artwork**
>
> Goalkeepers, referees, celebrations, disciplinary animations and any remaining poses.
>
> Please provide playable previews at each checkpoint, allowing me to compare Option D with the existing painted style during identical passages of play.
>
> As before, my primary consideration will be how the players look and move within the actual game, rather than how individual sprites look when substantially enlarged.
>
> **4. Existing artwork defects**
>
> I'd like the new Blender library to address the existing artwork limitations wherever they are naturally resolved by the new workflow.
>
> In particular:
>
> - Incorrect head-facing directions.
> - Missing facial details.
> - Inconsistent hairstyles.
> - Clipped anatomy.
> - Incorrect kit patterns during dives and sliding animations.
> - Changes in appearance between different poses.
> - Goalkeeper hairstyle limitations.
>
> Please retain the existing artwork backlog for the painted style, but create a separate audit baseline for the Blender style.
>
> I don't expect the new library to automatically be perfect simply because it comes directly from Blender. Please verify the results and report any remaining limitations.
>
> There is no need to undertake further substantial corrections to the old painted library where the new Blender workflow resolves the same issue.
>
> **5. Production animation workflow**
>
> Going forward, my preference is:
>
> **Blender-only rendering for all player, goalkeeper and referee animations.**
>
> Please retain Floyo for environmental artwork where it has demonstrated clear benefits, such as:
>
> - Stadiums and stands.
> - Crowds.
> - Advertising boards.
> - Other environmental graphics where appropriate.
>
> I think this gives us the best combination of visual quality, consistency, production efficiency and cost.
>
> Please document the new workflow so that future animations can be created using the same model, materials, lighting, proportions and conversion process.
>
> **6. Reference renders and repository size**
>
> I agree with leaving the 28 MB of Round 4 reference renders out of the Git branch.
>
> As they can be reproduced, there is no need to add unnecessary bulk to the repository.
>
> However, please ensure we retain everything necessary to reproduce them:
>
> - Blender source files.
> - Player models and hairstyles.
> - Skeleton and joint definitions.
> - Animation poses.
> - Materials and lighting settings.
> - Rendering and conversion scripts.
> - Exact software versions and rendering parameters.
> - Relevant audit results and approved reference images.
>
> Please keep the larger research renders in a separate project archive if they are useful for future reference.
>
> I'd also like these assets kept in a form that could eventually contribute towards our longer-term true 3D match engine ambitions.
>
> **7. Testing and performance**
>
> Please retain all our existing regression safeguards.
>
> In particular, I want to ensure:
>
> - Official match results and player statistics remain unchanged.
> - Ball contact remains accurate across every animation.
> - Feet are correctly positioned relative to the ground.
> - Player anatomy remains complete.
> - Hair, skin and kit colours are correct.
> - All hairstyles and kit patterns work across all directions and sizes.
> - Animation transitions are visually consistent.
> - Mobile performance remains within our agreed limits.
> - Offline functionality and save compatibility are unaffected.
>
> Please also ensure the test-tool dependency issue is documented and the working version is pinned so that the full regression suite can be reproduced reliably.
>
> Keep the existing visual references and document the intended differences introduced by the new library.
>
> **8. Stage R completion**
>
> Once the three library checkpoints have been completed and approved, I'd like us to formally close Stage R.
>
> At that point, we should have our definitive player model and animation production workflow ready for the remaining matchday stages.
>
> Please provide a final Stage R report covering:
>
> - The visual research undertaken.
> - The reasons for selecting Option D.
> - Final artwork and animation measurements.
> - Mobile performance and game-size implications.
> - Remaining limitations.
> - The final production workflow.
> - Floyo expenditure and commercial licensing findings.
>
> I'm pleased that the research has remained comfortably within our agreed Floyo budget and that we have established an approach which should require no further Floyo expenditure for player animations.
>
> **9. Next stages**
>
> Once Stage R is complete and approved, we'll move into Stage B: penalties, free kicks and penalty shoot-outs: using the new Blender workflow.
>
> I don't want Stage B implementation to begin until the new library has been reviewed and approved.
>
> **10. Production controls**
>
> As always, everything remains on `milestone-4-matchday`.
>
> Live 1.7.0, main, the frozen 1.8.0 candidate, Training and Milestone 3 must remain untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm happy for you to proceed with the first library checkpoint, subject to settling any minor refinements to the Option D figure.
>
> I'm really pleased with where this research has taken us. I think establishing a consistent, directly controlled Blender player model is going to make the remainder of our matchday development considerably easier.

## Before the library is rendered: option D's proportions, and a slimmer D2 for John to choose between (3 December 2026)

John asked that the observation "D stands slightly larger and squarer than the painted figure" be looked at before the library is rendered, and that any refinement be shown to him before it is committed to. Nothing is committed to: both figures are in the script (`blender_figure.py --model d` and `--model d2`) and the library waits on his choice.

**Measured** at match size 24 over the standing picture and the four frames of a pass, eight headings each (40 pictures a figure; `tools/visual-rnd/stage-r/proportions-d-d2.json`):

| | Painted library | D, as shown in round 4 | D2, slimmer |
|---|---|---|---|
| Height, pixels | 50.6 | 51.6 (2% more) | 51.6 (2% more) |
| Head, widest, pixels | 14.4 | 14.6 | 14.6 |
| Shoulder line, pixels | 16.4 | 19.9 (21% more) | 17.9 (9% more) |
| Shirt, pixels of it | 165 | 206 (24% more) | 178 (8% more) |
| The whole figure, pixels | 613 | 631 (3% more) | 609 (1% less) |

So D is not really larger: it is the same head and 2% taller. It is squarer: its shoulder line is about three and a half pixels wider at the largest size and there is a quarter more shirt.

**D2** changes four things and nothing else: the yoke, the shoulders, the sleeves and their cuffs are a sixth slimmer; the chest is 7% slimmer and the waist 3 to 4%; the sleeve ends a little higher up the arm; the upper arm is a touch slimmer. The skeleton, the head, the hair, the legs, the shorts, the light and the converter are the same, so every measurement of round 4 other than these stands. The painted figure cannot be matched exactly without moving the skeleton's shoulders, which the game's own contact points hang from, and that is not proposed.

**For John to look at:** `sm91-stage-r-option-D-proportions-D-and-D2.png` (the painted library, D and D2 in the same poses) and the preview `soccer-manager-91-1.8.0-stage-r-proportions.html`, which switches between A (the painted library), D and D2 during a match, the run and the sprint start only, as in round 4.

**My view:** D2. It brings the shoulders and shirt most of the way to the painted figure's measure and reads as a footballer rather than a man in a padded top; it costs nothing else. But it is a matter of the eye, and D as it stands is John's stated fallback.

**The test tools, pinned as John asked.** `package.json` and `package-lock.json` name exact versions (`@napi-rs/canvas` 0.1.80, `jsdom` 24.1.3, `playwright` 1.63.0); the cause and what remains open are in `TESTING-BACKLOG.md`, entry 5, and `README.md`, "To run the tests". All 40 suites pass from a clean copy of the branch installed with `npm ci` and nothing else on the search path (3 December 2026). The game itself is unchanged by this: the built file is byte for byte the one of the head guard commit.

## John approves D2 as the definitive player model and asks for checkpoint 1, in his words (3 December 2026, 18:09)

> D2 is definitely my preference.
>
> The slimmer shoulders and upper body look more natural, and I think we've now achieved a good balance between the appearance of the original painted players and the consistency and control of the enhanced Blender model.
>
> I'm happy to approve D2 as our definitive player model for the new Blender animation library.
>
> Please lock in the proportions, materials, lighting, hairstyles and clothing so that all subsequent animations maintain a consistent appearance.
>
> There is no need for any further experimentation with the player model at this stage.
>
> Please proceed with Checkpoint 1, Standing and Movement, including:
>
> * Standing and idle poses.
> * Walking.
> * The new 12-frame running cycle.
> * The new 6-frame sprint-start animation.
> * Natural transitions between these movements.
> * All three hairstyles.
> * Appropriate goalkeeper and referee variants.
> * All existing kit patterns and player colours.
> * All eight headings and three rendering sizes.
>
> Please retain the existing painted style alongside D2 so that I can compare identical passages of play.
>
> I'm also pleased that the test dependencies are now pinned and all 40 regression suites pass from a clean installation.
>
> Please continue with our agreed testing requirements, particularly foot contact, animation transitions, visual consistency and mobile performance.
>
> Stop at Checkpoint 1 with a playable offline preview for my Galaxy before proceeding to Checkpoint 2.
>
> As always, production and all previous milestone checkpoints remain untouched. Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm happy with the direction we've taken and am looking forward to seeing a complete, consistent Blender player library in action.

(The heading of his list read "Checkpoint 1" followed by a dash and "Standing and Movement"; the dash is written as a comma here, as this project's documents carry no long dashes.)

## Checkpoint 1 of the Blender library: standing and movement (3 December 2026)

**What was built.** The Blender library now exists as a style of its own, D, beside the painted style, E, which is untouched. It holds, for the approved figure D2: standing; an eight-frame walk; the twelve-frame run; the six-frame sprint start. Each is there for the three hairstyles, for an outfield player and for a goalkeeper with gloves (a goalkeeper in all three hairstyles, which the painted library never had), in eight headings and at the three sizes: 162 rows of eight, 1,296 pictures a size, 3,888 in all. The referee is the same figure in his own colours, as he is in the painted library; his whistle, cards and pointing come at checkpoint 3. Stripes, hoops and quarters come from the figure's own pattern pass, and any club's colours are put on by the game as before.

**The model is locked.** `tools/blender-library/model-d2.lock.json` (lock `4a2a9fc2f4b2`) holds a fingerprint of the four scripts that decide a player's look and of the finished pixels of five reference rows. `test-blender-library.js`, a new suite (the 41st), fails if a locked script changes. `BLENDER-LIBRARY.md` is the workflow John asked for: the model, materials, lighting, proportions, conversion, exact software versions, and the steps to add an animation.

**In the game.** A style may now bring its own library sheet (`blender-24.png`, `-16`, `-12` and their indexes in `assets/matchday/isometric/D/`), which is asked first; a picture it does not hold is drawn from the painted library. So at this checkpoint a man standing, walking, running or starting a sprint is the Blender figure, and a man passing, shooting, tackling, heading, celebrating or keeping goal is still painted. That mix is the checkpoint, not the destination. `src/matchday/iso-moves.js` is new: the three skeletons and which picture a moving man is shown in. The game as built for release (`python3 build.py`) carries style E alone and draws exactly as before: all 61,248 pictures of the painted library are pixel for pixel the reference of the head guard commit. The label is `1.8.0-matchday2e`.

**The preview.** `tools/blender-library/preview.py` builds a scratch copy carrying both styles, with two buttons above the pitch, Painted and Blender D2, that change the players' art while a match plays or is paused. Photographed at the same paused moment, the two differ only where players are, and going back to Painted gives the same picture as before.

**Two things done that John should know about, because they are choices.**

1. *The walk is a new walk.* The painted library's walk is a sine swing in four frames: a foot on the ground travels back and then forward again under the body, so it cannot stand still on the grass. Re-rendering that motion would have carried the fault into the new library, against "foot contact" and "natural transitions". The Blender walk is cut the way the approved run is: a foot lands ahead, stays down for six tenths of the cycle, lifts a little and swings through; eight frames; the step a little longer (0.30 m either side of the body against 0.16 m). The old motion can be rendered instead in about ten minutes if John prefers it.
2. *Two small rules for changes of movement*, in the Blender style only. The walk's cycle is turned so that the same foot leads in the walk, the run and the sprint start at every point of the game's cycle, so a man changing pace never changes feet in one frame. And a man who sets off from standing begins his walk with his feet passing, not half way through a step.

**Measured in the game** (`node tools/foot-slip.js` and `--style D`, the same eight matches, sixty three-second windows each, thirty pictures a second; `tools/blender-library/results-checkpoint-1.json`):

| | Painted | Blender D2 |
|---|---|---|
| Walking (32% of moving time, 1.56 m/s): the planted foot slides, per metre travelled | 0.82 m | 0.40 m |
| Jogging (67%, 3.42 m/s): the same | 0.75 m | 0.32 m |
| Running (under 1%, 5.6 m/s) | 0.82 m | 0.56 m |
| Sprinting (under 1%, 7.9 m/s) | 0.83 m | 0.78 m |
| A walking man is held in one picture for, on average | 0.29 m | 0.18 m |
| A jogging man is held in one picture for, on average | 0.51 m | 0.18 m |
| Standing to walking: the feet jump by | 0.04 m | 0.05 m |
| Walking to running | 0.21 m | 0.17 m |
| Running to walking | 0.11 m | 0.17 m |
| Walking to standing | 0.09 m | 0.17 m |
| Run to sprint start, and back | no such picture | 0.11 m, 0.16 m |
| The leading foot changes sides in that one frame | never | never |

The feet slide half as far. Three of the four common changes of movement are as smooth as the painted library's or smoother; stopping from a walk, and slowing from a run to a walk, are a little less smooth (0.17 m against 0.09 m and 0.11 m), because the new walk's step is longer and a man stops wherever he is in it. That lasts one frame. Before the two rules above were added the leading foot changed sides in 59% of changes from walk to run; after, in none.

**The audit, and the Blender style's own baseline** (`python3 tools/blender-library/audit.py`; baseline `tools/reference/blender-library-audit.json`; the painted style keeps `ARTWORK-BACKLOG.md` and its own audits). Every one of the 3,888 pictures was checked for: a whole figure in one piece with every part of its kit; a face when the head faces the camera and none when it does not; the hair of a hairstyle keeping its shape whatever the man does; a head of one size; the kit in its usual amounts; stripes, hoops and quarters covering a fair share of the shirt on both sides; no sinking into the grass; and no render cut by the edge of its cell.

| Class of defect John listed | Result |
|---|---|
| Head-facing directions, missing facial details | None. Two eyes on every picture facing SE, S or SW, none on any facing NW, N or NE, one or two from the side, at all three sizes |
| Inconsistent hairstyles | None. Hair area in every pose is within the band of the standing picture's for that hairstyle and heading |
| Clipped anatomy | None in the sheets. The first render had 40 pictures (the run and the sprint start facing away) whose crown touched the top of the render cell, by about a centimetre at render size: the room allowed for a head was the first figure's, and D2's head carries more hair. The allowance was corrected and the whole checkpoint rendered again; none of the 1,296 renders now reaches an edge |
| Kit patterns | Whole, on both sides of the shirt, in all but 2 pictures of 3,888: the sprint start, long hair, facing E, at the smallest size, where stripes cover 18 and 19% of a shirt of about twenty pixels (the long hair and the leading arm cover the rest) |
| Appearance changing between poses | None found: one figure, one light. The head's area stays within 0.84 to 1.13 of the standing picture's at size 24 |
| Goalkeeper hairstyle limitation | Gone: a goalkeeper has all three hairstyles |

**Remaining limitations, written into the baseline rather than hidden.**

* *Boots do not show from behind.* In every picture facing N, and some facing NW and NE (750 of 3,888), no pixel is boot: the figure's boot has almost no heel behind the sock, and at match size what there is loses to the sock. From the front and the side the boots are there. This is how D2 looked when John approved it, and the model is locked, so it has not been changed. A heel on the boot should cure it and change nothing else, but it is a change to the model and so is John's to approve; it would mean rendering this checkpoint again (about half an hour).
* *A goalkeeper's gloves are small.* They are his hands and nothing more (6 to 16 pixels at the largest size). At the smallest size, in 12 pictures of a goalkeeper running or starting a sprint with his back to the camera, no pixel is glove: his hands are in front of him.
* *The mix of styles* described above, until checkpoints 2 and 3.
* *Sprint starts are rare* in these matches (22 in the 24 minutes of play the measure looked at), as round 3 found. John has said this is for Stage C1.

**Size and memory.** The three library sheets are 771,105 bytes (431,737, 218,384 and 120,984). The review preview is 8,966,229 bytes against the game's 7,913,594: 1.05 MB more, for a quarter of the eventual library. A build that carries two styles used to carry two copies of everything they share; `build.py` now carries one (the release build, with one style, is byte for byte what it was before that change).

**Phone stand-in.** `tools/phone-probe.js` (John's Galaxy size, the processor slowed six times, one minute of play from kick-off, the same match). The painted style: 58.9 frames a second, 0.2% of frames slower than 30 a second, 4.1 ms to draw a frame, 4,059 player pictures made, longest frame 200 ms. The Blender style, measured as a build that starts in it would run (two runs): 59.0 and 59.1 frames a second, 0.2% and 0.2% slow frames, 4.6 and 4.5 ms a frame, about 5,870 pictures made, 95% of them from the library, longest frame 67 and 100 ms. The gate is 1%.

One thing was found and cured on the way. The first two runs of the Blender style gave 57.7 and 56.9 frames a second with four and six frames of 130 to 620 ms on the slowed stand-in, against two for the painted style. The cause: the game keeps the 2,400 player pictures most recently used, which holds a match's worth of the painted library; the Blender style's walk and run have twice the frames, so a match needs about 5,000, and pictures were being made, thrown away and made again all match (8,850 in the minute), which the browser paid for in long frames. A style with its own library is now given room for 5,600 (`LIB_CACHE_MAX` in `iso-assets.js`; the painted style keeps 2,400). The Blender pictures are smaller canvases, because their cells are cut to the figure: at a phone's close size 5,600 of them are at most 29 MB against 24 MB for 2,400 painted ones, at the largest size 66 MB against 53 MB. Changing style with the preview's switch during a match makes the new style's pictures afresh, so the first second after a switch is not a fair measure of either.

**Regression.** All 41 suites pass from a clean copy of the branch installed with `npm ci` (the 40 of before and the new `test-blender-library.js`). The safeguard `test-presentation-only.js` holds the engine byte for byte to the Milestone 3 checkpoint, so no result, statistic or saved game can have changed; its lists name the one new module, the three changed ones and the new style folder, and every file of the painted style is still held. Saves are format 4 and nothing clears storage.

**Renders.** The 1,296 renders at 108 pixels a metre (colour, depth, mask, material, pattern) are not in the repository; they are the exact output of `tools/blender-library/render.sh` and can be made again. No Floyo time was used: Floyo is not part of the player route. Ledger unchanged: 23.2 minutes of the 60 by the runs' clocks, $0.3168 of the $10.

**Stopped here for John's review.** Checkpoint 2 (passing, shooting, receiving, tackling, heading, volleys) has not been started. Nothing is merged, deployed or tagged.

## John approves checkpoint 1, the new walk and a heel on the boot, and asks for checkpoint 2, in his words (4 December 2026, 09:42)

> Thanks for completing Checkpoint 1. My preference is definitely Blender D2, and I'm happy with the direction we're taking.
>
> 1. New walking animation: Approved
>
> I'm happy to retain the new 8-frame walking animation.
> The measured improvements in foot slip during walking and jogging are significant, and I'd rather retain the improved motion than recreate the limitations of the original painted animation.
> I'm comfortable with the slightly less smooth transitions when slowing to a walk or stopping for now. Please record these for consideration during Stage C1, when we'll be focusing more extensively on player movement, acceleration and changes of direction.
>
> 2. Football boots: Add the heel
>
> Yes, please add a heel to the football boots so that they are visible when viewing players from behind. I'd rather make this small correction now, before we render the remainder of the animation library. Please ensure the boots look natural from all eight headings and at all three rendering sizes, without compromising foot positioning, ground contact or ball-contact accuracy.
> I'm happy to authorise the necessary modification to the locked D2 model and the re-rendering of Checkpoint 1. Once corrected, please update the model lock and its documentation so that all subsequent animations use the revised figure.
>
> No other changes to the player model are required.
>
> 3. Remaining limitations
>
> I'm comfortable with the two partially obscured shirt patterns, given that these result from the player's hair and arm covering the shirt.
>
> Please review the size and appearance of goalkeeper gloves during Checkpoint 3, particularly when we introduce the goalkeeper's catching, parrying and diving animations.
> The frequency of sprinting and acceleration can remain as it is until Stage C1.
>
> 4. Performance and testing
> I'm pleased that the performance issue has been identified and corrected, and that all 41 regression suites pass.
> Please continue monitoring memory usage as the Blender animation library grows, particularly following the increase in the picture cache.
> Please retain all our existing regression safeguards, including ball contact, foot positioning, anatomy, kit patterns, hairstyles, mobile performance and offline functionality.
> The original painted library and reference measurements should remain untouched.
>
> 5. Checkpoint 2: Approved to begin
> I'm happy to approve Checkpoint 1, subject to the heel correction and the relevant regression tests passing.
>
> Once that correction is complete, please proceed directly to Checkpoint 2: Football Actions, including:
>
> * Passing.
> * Shooting.
> * Receiving and controlling the ball.
> * Tackling.
> * Heading.
> * Volleys.
> * Existing ball-action animations and their transitions.
>
> Please use the revised D2 model consistently throughout, with all agreed hairstyles, headings, rendering sizes, kit patterns and player colours.
> I'd particularly like to ensure that the ball-contact animations look natural and that players transition smoothly between running, controlling the ball, passing and shooting.
> Please retain the Painted and Blender D2 comparison options in the playable preview.
> Stop at the Checkpoint 2 review before proceeding to Checkpoint 3.
>
> As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
> I'm pleased with the progress and am looking forward to seeing more of the football actions using the new Blender library.

## The heel on the boot, and checkpoint 2 of the Blender library: the football actions (4 December 2026)

### The heel (John's one change to the locked model)

A heel cup was added to D2's boot: behind the foot joint, up to the ankle, barely wider than the sock. Nothing else of the figure was touched. Checkpoint 1 was rendered again with it, and checkpoint 2 was rendered with it from the start, so every picture of the library is the revised figure.

| John asked that | Result |
|---|---|
| Boots are visible from behind | At the two larger sizes every picture of an upright player now has boot pixels, in every heading. At the smallest size (figures about twenty pixels tall, a boot is one or two pixels) 102 of 2,976 pictures facing away still have none; before the heel, none facing directly away had any at any size (750 of checkpoint 1's 3,888) |
| They look natural from all eight headings | The heel sits behind the sock, so from the front and the side the boot is as it was: standing and facing the camera it is the same 16, 9 and 3 pixels at the three sizes |
| Foot positioning and ground contact are not compromised | The heel's size was worked out so that, seen from behind and above as the game sees it, its lowest point is where the sock's already was. The standing pictures' feet line is unchanged in every heading at the two larger sizes; at the smallest size two headings (NW and NE) are one pixel lower, which brings them level with the other headings |
| Ball contact is not compromised | The foot joint, which the ball is struck with, has not moved: every key picture is rendered from the game's own skeleton (`test-blender-library.js` compares all 2,784 coordinates) |
| The lock and its documentation are updated | Lock `38634bd836ac`, taken on the revised figure; the first lock, `4a2a9fc2f4b2`, is kept in the lock's `history` with the reason for the change. `BLENDER-LIBRARY.md` describes the boot |

### What checkpoint 2 holds

Every ball action the game has, for the three hairstyles, an outfield player and a goalkeeper, eight headings, three sizes:

| Action | Key pictures (the game's own) | Half-way pictures (new) |
|---|---|---|
| Passing (and clearing, crossing) | 4 | 3 |
| Shooting | 4 | 3 |
| Receiving and controlling | 2 | 1 |
| Tackling: the poke | 1 | |
| Tackling: the slide | 2 | 1 |
| Blocking | 1 | |
| Getting up after a slide | 2 | 1 |
| Heading | 3 | 2 |
| Volleys | 3 | 2 |

With checkpoint 1 the library is now 372 rows of eight: 2,976 pictures a size, 8,928 in all, 1,943,188 bytes. Goalkeepers' saves, the referee's signals, celebrations and the disciplinary pictures are checkpoint 3 and are still painted.

### How the actions were made to look natural without moving the ball contact

*The key pictures are the game's own.* Each is rendered from the skeleton the game already uses for that picture, and appears at exactly the moment it always did. So the ball leaves the foot, the head or the hand where and when it did before. `test-blender-library.js` holds this: over 10,010 phases of ten actions the Blender style shows the same key picture as the painted style, and a pass's contact picture is the one showing as the ball leaves at phase 0.59.

*One picture half way between each two key pictures.* The painted library goes from the wind-up of a pass to the contact in one jump. The Blender library has a picture between them, and between every other pair, which is shown for the last instant of the earlier key picture (the last 0.05 of the action's phase before the next one is due). A swinging leg keeps its length in it: the foot is put half way round its arc about the hip and the knee is found from the thigh and the shin.

*The first stride after an action.* A man who has just played the ball sets off again on the stride nearest to how the action left his feet, as a man setting off from standing already did at checkpoint 1.

Measured in the game (`tools/foot-slip.js`, the same eight matches for both styles; "ball action" here counts every action picture, including the saves and celebrations that are still painted in both):

| | Painted | Blender D2 |
|---|---|---|
| Within an action, the feet's jump at each change of picture | 0.27 m (805 changes) | 0.14 m (1,589 changes) |
| Action to walking, the feet's jump | 0.24 m | 0.16 m |
| Action to walking, the leading foot changes sides in that frame | 23% | never |
| Action to standing | 0.10 m | 0.10 m |
| Standing into an action | 0.23 m | 0.23 m |
| Walking into an action | 0.25 m, wrong foot 20% | 0.27 m, wrong foot 28% |
| Running into an action (26 in the sample) | 0.34 m, 31% | 0.38 m, 38% |
| Walking, the planted foot slides, per metre | 0.82 m | 0.40 m |
| Jogging | 0.75 m | 0.32 m |

So an action is twice as smooth inside, and the way out of it is cleaner. The way in is not better than the painted library's and, from a walk or a run, a little worse: the action's first picture is fixed by the moment the ball is to be played, so it cannot be fitted to where the man's stride happens to be without moving the contact. That is recorded for Stage C1 in `MATCHDAY-BACKLOG.md`, section 3b, with the two transitions John asked to have recorded there.

Ball contact itself (`tools/ball-audit.js`, 20 matches; it measures the scene and the skeleton, which no style changes): 16,566 of 16,569 kicks, 28 of 28 headers, 5 of 5 volleys and 33 of 33 blocks have the ball at the striking part with the contact picture showing, as before.

### The audit (the Blender style's own baseline, recorded again)

All 8,928 pictures. No wrong face, no hairstyle changing shape, no head changing size (0.91 to 1.13 of the standing picture's at the largest size), no kit part missing or out of proportion on an upright player, nothing sinking, and no render cut by its cell.

* *Found and cured:* in the first render four actions were cut at the side of their render cell in the two side-on headings: the poke (badly: the lunging leg), the shot's follow-through, its half-way picture, and the volley's strike (a few rows of the toe). A cell is as wide as a standing figure needs unless a grid is marked wide; those four are now marked wide and were rendered again. None of the 2,976 renders reaches an edge.
* *Remaining, in the baseline:* boots at the smallest size as above (102); a goalkeeper's gloves not showing in a few pictures at the smallest size; 4 striped shirts covered to under a fifth or over three quarters by hair or an arm (John accepted the first two of these on 4 December).
* A man on the ground (the slide, getting up) is held to being whole and in one piece only: seen from above or along his length, the standing picture's face, head and kit amounts do not apply to him. The audit says so in its own notes.

### Performance and memory (John: "continue monitoring memory usage as the Blender animation library grows")

The machine these readings are taken on was slower and less steady on 4 December than on the 3rd (the painted style, unchanged, read 58.9 frames a second then and 54.9 to 57.4 now), so the two styles were run alternately and are compared with each other, not with yesterday.

| Phone stand-in, one minute from kick-off | Painted (4 runs) | Blender D2 (5 runs) |
|---|---|---|
| Frames a second | 54.9 to 57.4, mean 56.3 | 54.8 to 58.1, mean 56.4 |
| Frames slower than 30 a second (gate 1%) | 0.5 to 0.7% | 0.2 to 0.8% |
| Longest frame | 167 to 217 ms | 83 to 133 ms |
| Player pictures made in the minute | about 4,000 | about 5,650 |
| Player pictures kept ready at the end | 2,400, 16.3 MB | 5,600, 21.7 MB |

One thing was found and cured. With the actions added, the Blender style at first read 54.1 to 57.1 frames a second with 0.3 to 1.0% slow frames, and one run in four missed the gate. The cause was not the picture store (enlarging it changed nothing) but that early in a match the Blender style has more pictures to make for the first time, each about one and a quarter milliseconds on the slowed stand-in, and several could fall in one frame. A style with its own library is now allowed four new pictures in a drawn frame; a walking, running or standing man who would be the fifth is shown as he was for one more frame. A man in an action always has his picture made at once, so the picture showing as the ball is played is never late. The painted style is not limited and is drawn as before.

Memory, at a phone's two sizes:

| | Checkpoint 1 | Checkpoint 2 |
|---|---|---|
| Library sheets in the file | 0.77 MB | 1.94 MB |
| Library sheets held for drawing (a byte a pixel) | 2.7 MB | 7.6 MB |
| Picture store when full | not read then (its limit, 5,600 pictures, was set at checkpoint 1) | 21.7 MB, read in the game (the limit has not been raised) |
| Review preview against the game | 8.97 MB against 7.91 MB | 10.56 MB against 7.92 MB |

The sheet's rows are now packed two to a shelf, which took a third off what the first layout of checkpoint 2 would have held. For comparison, the painted players' sheets are 2.3 MB in the file and about 8 MB held the same way, and both are carried only while both styles are in a build. Checkpoint 3 adds about 25 more key pictures to the 62 pictures of movement and action there are now, so the finished library should be near 2.7 MB in the file and 10 to 11 MB held.

### Regression

All 41 suites pass from a clean copy of the branch installed with `npm ci`; `test-blender-library.js` now has 25 checks. The release build carries the painted style alone and all 61,248 of its pictures are pixel for pixel the reference; the painted library, its backlog and its reference measurements are untouched. The engine is byte for byte the Milestone 3 engine (`test-presentation-only.js`), so results, statistics and saves are as they were; nothing clears storage and the offline build is the single file it was. The label is `1.8.0-matchday2f`. No Floyo time was used.

### Stopped here for John's review

Checkpoint 3 (goalkeepers' saves, with the glove review John asked for; the referee and his cards; celebrations; the disciplinary pictures; the rest) has not been started. Nothing is merged, deployed or tagged.

## John approves checkpoint 2 and asks for checkpoint 3 and the final report, in his words (4 December 2026, 12:24)

> Thanks for completing Checkpoint 2.
>
> I'm happy with the heel correction and the progress we've made with the Blender D2 animation library.
>
> **I formally approve Checkpoint 2 as complete.**
>
> ### 1. Football boot heel: Approved
>
> I'm happy with the correction as implemented.
>
> I'm comfortable accepting the remaining instances where the boots aren't visible at the smallest rendering size, given that we're dealing with one or two pixels.
>
> There is no need to make any further changes to the locked D2 model for this.
>
> ### 2. Intermediate animation frames: Approved
>
> I'm happy to retain the additional half-way frames.
>
> The measured improvements in animation smoothness are significant, and I think this is a worthwhile enhancement over the original painted library.
>
> Please continue using this approach for other animations where it provides a genuine improvement without compromising contact accuracy or performance.
>
> ### 3. Movement transitions
>
> I'm pleased with the improved transitions from football actions back into movement, particularly the elimination of the wrong foot leading.
>
> I'm comfortable leaving the slightly less smooth transitions into actions for now.
>
> Please retain these in the Stage C1 backlog alongside:
>
> - Stopping from a walk.
> - Slowing from a run.
> - Sprint frequency.
> - Acceleration and changes of direction.
>
> I'd prefer to address these together when we're focusing on more sophisticated football movement and dribbling.
>
> ### 4. Performance and memory
>
> I'm happy with the current performance measurements and the estimated final library size.
>
> Please continue monitoring memory consumption as the library grows.
>
> I'd also like to ensure that the new limit on generating pictures per frame doesn't introduce visible animation delays or frozen poses during normal movement.
>
> I'm pleased that the ball-contact pictures are exempt from this limit.
>
> ### 5. Checkpoint 3: Approved to begin
>
> Please proceed with **Checkpoint 3: Goalkeepers, Referees, Celebrations and Remaining Animations.**
>
> Please include:
>
> - Goalkeeper catches, saves, dives and parries.
> - Goalkeeper recovery and getting-up animations.
> - Referee whistles, pointing and other existing signals.
> - Yellow and red-card animations.
> - Player appeals and disciplinary reactions.
> - Existing goalscoring celebrations.
> - All remaining poses and animations from the painted library.
>
> As previously agreed, please review the size and appearance of goalkeeper gloves. I'd like them to be clearly identifiable and naturally proportioned, particularly during catches, dives and parries.
>
> If any adjustment to the locked model is required, please show me the proposed change before committing to it.
>
> Please retain the improved animation approach, using intermediate frames where appropriate, while preserving accurate hand, foot, head and ball-contact positions.
>
> ### 6. Complete Blender library
>
> By the end of Checkpoint 3, I'd like the entire Blender D2 player library to be complete, without any remaining dependency on painted player animations when the Blender style is selected.
>
> Please verify this explicitly.
>
> The existing painted style should remain available for comparison during the final review.
>
> I'd particularly like to see how the complete Blender library looks during an entire match, without players changing appearance between different actions.
>
> ### 7. Testing and regression
>
> Please retain all our existing safeguards, including:
>
> - Official match results and player statistics.
> - Ball-contact accuracy.
> - Complete anatomy and consistent hairstyles.
> - Correct kit patterns and colours.
> - Animation transitions.
> - Mobile performance and memory consumption.
> - Offline functionality.
> - Save compatibility and hot-seat multiplayer.
>
> Please preserve the original painted artwork and reference measurements, with separate references for the completed Blender library.
>
> ### 8. Next checkpoint
>
> Please provide a playable offline preview of the completed Blender library and the relevant regression results.
>
> I'd also like the final Stage R report to be prepared, summarising the research, our reasons for selecting Blender D2, the completed artwork library, the production workflow, remaining limitations, performance, licensing and expenditure.
>
> Please stop at the Checkpoint 3 review before formally closing Stage R.
>
> No Stage B implementation until I've approved the complete Blender library and Stage R closeout.
>
> As always, everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> I'm very pleased with the progress. We're now close to having a complete, consistent and reusable player animation library, which should put us in a much stronger position for the remaining matchday development.

## Checkpoint 3 of the Blender library: goalkeepers, the referee, celebrations and the rest. The library is complete (4 December 2026)

### What checkpoint 3 adds

Everything else the painted library shows, for the three hairstyles, an outfield player and a goalkeeper, eight headings, three sizes:

| | Key pictures (the game's own) | Half-way pictures |
|---|---|---|
| Goalkeeper: the ready stance | 1 | |
| Goalkeeper: the dive (the save) | 3 | 2 |
| Goalkeeper: the parry | 2 | 1 |
| Goalkeeper: the catch (high, at the chest, low) | 2 | 1 |
| Goalkeeper's recovery and getting up | the getting-up pictures of checkpoint 2, which a goalkeeper has in his own rows | |
| Referee: the whistle, pointing, the card (yellow and red: one picture, the game colours the card) | 3 | |
| The booked player; dismay, on his knees, appealing | 4 | |
| Celebrations: arms up, the run with arms up, the knee slide, the hug | 2, 4, 2, 2 | 1 (the knee slide) |

The half-way pictures are used where the game moves through an action's pictures in order (the dive, the parry, the catch, the knee slide), as John asked on 4 December ("where it provides a genuine improvement without compromising contact accuracy or performance"). They are not used for the celebration gestures, which alternate between two pictures on purpose, nor for single pictures.

**The library is now complete: 552 rows of eight, 4,416 pictures a size, 13,248 in all, 2,798,436 bytes.**

### No dependency on the painted players, verified three ways (John: "Please verify this explicitly")

1. *By count, in the suite.* `test-blender-library.js` lists every pose the game can show (the 28 of the painted library, with the game's four-frame walk and six-frame run replaced by the library's own walk, run and sprint start) and finds every frame of each in the library, for each hairstyle, outfield and goalkeeper.
2. *By play, in the engine.* `node tools/foot-slip.js --style D` over eight matches: the game asked the Blender style for a player's picture 960,960 times, 97 different pictures by pose, frame and outfield or goalkeeper. Not in the library: none.
3. *By play, in the browser.* On the phone stand-in, with the Blender style drawing, 5,858 of the 5,858 player pictures made in the minute came from the library (at checkpoint 2 it was 5,500 of 5,646; the rest were painted). The referee is drawn from the outfield rows in his own colours.

So with the Blender style selected no player, goalkeeper or referee is drawn from a painted picture at any point, and a player does not change appearance between one action and the next. The painted style is still in the preview, on its own button, for comparison. (The stadium, the crowd and the boards are the same in both styles and are not part of this library.)

### The goalkeeper's gloves: reviewed, and a change proposed but not made

As the model stands (locked), a goalkeeper's glove is his hand and nothing more: a ball a little larger than an outfield player's hand, in the glove colour. In the catch, the dive and the parry the gloves are there and in the right place (the hands are where the game's own skeleton puts them, so the ball meets them as before), but they are small: 16 to 22 pixels at the largest size, 3 to 6 at the smallest. They read as white dots at the ends of bare forearms.

A proposal was rendered from a scratch copy of the figure, outside the repository, so the locked model is untouched: a slightly larger glove (a hand of 0.086 m against 0.078 m) with a cuff over the wrist. It roughly doubles the glove in every picture (the ready stance from 16 to about 36 pixels at the largest size and from 3 to about 8 at the smallest) and leaves everything else, the hands' positions included, as it is. `sm91-blender-goalkeeper-gloves-proposal.png` shows both. **It is for John to decide.** If he approves, only the goalkeeper rows need rendering again (about 45 minutes), and the lock is taken again with his approval recorded.

### The limit of four new pictures a frame: does it delay or freeze a pose? (John's question)

Measured in the game (the phone stand-in reports it now): under the limit a walking, running or standing man was shown his previous picture for one more frame about 1,030 times in the first minute of a match, which is about one in every eighty pictures drawn, and never for two frames running. That is by construction as well as by count: a man who waited in one frame has his picture made in the next whatever the allowance (added at this checkpoint), and a man in any action, a pass or a save or a celebration, never waits. So the longest a pose can lag is one frame, a thirtieth of a second, and only early in a match while pictures are still being made for the first time.

### The audit (the Blender style's own baseline, recorded again for the complete library)

All 13,248 pictures. No wrong face, no hairstyle changing shape, no kit part missing or out of proportion on an upright player, nothing sinking, nothing cut.

* *Found and cured:* the referee's card was cut at its top in two headings (the room allowed above a raised hand did not include the card). The room was added and the card rendered again. That edit changed the script's fingerprint, so the lock was taken again (`2500c5a44a16`); the check before it confirmed every reference picture is pixel for pixel what it was, so the figure itself has not changed. The lock's history lists all three locks and why.
* *Remaining, in the baseline:* boots at the smallest size in 138 of 4,416 pictures facing away (John accepted this on 4 December); a goalkeeper's gloves hidden in 60 pictures where his hands are in front of his body; 5 striped or hooped shirts covered to under a fifth or over three quarters by hair or an arm; one picture of the booking referee at the middle size whose head measures large because his raised arm stands beside it.
* A man on the ground (the slide, getting up, the dive, the parry, the knee slide, on his knees) is held to being whole and in one piece only, and a man with his hands at his head (the high catch, dismay) is not held to the face, hair and head checks: the audit says so in its own notes.

### Separate references for the Blender library

The painted library's references are untouched (`tools/reference/player-pictures-*.json`, `hair-shape-known*.json`). The Blender library has its own: `tools/reference/blender-library-sheets.json` (a fingerprint of each finished sheet; the suite fails if a sheet differs), `tools/reference/blender-library-audit.json` (the audit's baseline), and the lock.

### Contact accuracy

Every key picture is rendered from the game's own skeleton (the suite compares all 2,784 coordinates) and is shown at the game's own moment: over 17,017 phases of seventeen actions, the goalkeeper's dive, both parries and both catches among them, the Blender style shows the same key picture as the painted style. The ball-contact audit (20 matches) is as before: 16,566 of 16,569 kicks, 28 of 28 headers, 5 of 5 volleys, 60 of 60 catches, 33 of 38 parries and 33 of 33 blocks.

### Performance and memory

The two styles were run alternately, three times each (the machine is not steady from run to run).

| Phone stand-in, one minute from kick-off | Painted | Blender D2, complete |
|---|---|---|
| Frames a second | 57.0 to 57.9 | 55.5 to 58.0 |
| Frames slower than 30 a second (gate 1%) | 0.3 to 0.5% | 0.2 to 0.6% |
| Longest frame | 150 to 250 ms | 100 to 117 ms |
| Player pictures kept ready at the end | 2,400, 16.4 MB | 5,600, 21.2 MB |

| Memory at a phone's two sizes | Checkpoint 1 | Checkpoint 2 | Checkpoint 3 (complete) |
|---|---|---|---|
| Library sheets in the file | 0.77 MB | 1.94 MB | 2.80 MB |
| Library sheets held for drawing | 2.7 MB | 7.6 MB | 12.4 MB |
| Picture store | limit 5,600 | 21.7 MB | 21.2 MB (the limit has not been raised) |
| Review preview against the game | 8.97 against 7.91 MB | 10.56 against 7.92 MB | 11.72 against 7.92 MB |

The sheets held for drawing came out at 12.4 MB against the 10 to 11 estimated at checkpoint 2 (the dives and parries are wide pictures). The file size is as estimated. A build that carried the Blender style alone would leave out the painted players' sheets (2.3 MB in the file, about 8 MB held), so the game would be about half a megabyte larger than it is today and hold about 4 MB more for its players' sheets; that build is a decision for after Stage R and is not made here.

### Regression

All 41 suites pass from a clean copy of the branch installed with `npm ci`; `test-blender-library.js` now has 27 checks. The release build carries the painted style alone, and all 61,248 of its pictures are pixel for pixel the reference. The engine is byte for byte the Milestone 3 engine, so official results, statistics, saves and hot-seat play are as they were; nothing clears storage; the game is the single offline file it was. The label is `1.8.0-matchday2g`. No Floyo time was used at any checkpoint.

### Stopped here for John's review

The final report John asked for is prepared: `MATCHDAY-STAGE-R-FINAL-REPORT.md`. Stage R is not closed. Stage B has not been started. Nothing is merged, deployed or tagged.

## John approves checkpoint 3, the larger gloves, the closeout of Stage R and Blender D2 as the default style, in his words (4 December 2026, 14:30)

> Thanks for completing Checkpoint 3 and preparing the final Stage R report.
>
> I'm very happy with the progress and the direction we've taken with Blender D2.
>
> I think Stage R has achieved considerably more than we originally anticipated. We've established a complete, consistent and reusable player animation library, improved the existing animations and removed the need for AI painting when producing new player artwork.
>
> ### 1. Checkpoint 3: Approved
>
> I'm happy to approve the completed Blender D2 library.
>
> I'm particularly pleased that you've explicitly verified that no painted player pictures are required when the Blender style is selected.
>
> The consistency across player movements, football actions, goalkeepers, referees and celebrations is exactly what I wanted us to achieve.
>
> ### 2. Goalkeeper gloves: Approve the larger version
>
> Please proceed with the proposed larger goalkeeper gloves with the wrist cuff.
>
> I'd like the gloves to be clearly identifiable during normal gameplay, particularly when the goalkeeper catches, dives or parries the ball.
>
> Please ensure the correction preserves hand positions, ball-contact accuracy and natural proportions.
>
> I'm happy to authorise this final adjustment to the locked model and the necessary re-rendering of the goalkeeper pictures.
>
> Please update the model lock and documentation accordingly.
>
> No further changes to the underlying player model are required.
>
> ### 3. Performance and remaining limitations
>
> I'm comfortable with the reported performance and the increase in game size.
>
> I'm also happy to accept the remaining minor artwork limitations.
>
> Please continue monitoring mobile memory consumption as we introduce further animations during the remaining matchday stages.
>
> I'm satisfied with your explanation of the four-pictures-per-frame limit and the guarantee that a player cannot wait for two consecutive frames.
>
> Please retain the existing safeguards around contact animations.
>
> The movement transitions, sprint frequency, acceleration and changes of direction should remain recorded for Stage C1, as previously agreed.
>
> ### 4. Stage R: Approved for closeout
>
> Once the goalkeeper glove correction is complete and the relevant regression tests pass, I'm happy for you to formally close Stage R.
>
> Please update the final Stage R report, artwork production manifest, roadmap and relevant documentation.
>
> Please preserve the completed library, approved model lock, Blender source files, animation poses, rendering scripts and reference measurements.
>
> I'd like us to have a clearly identifiable final checkpoint for the completed Blender library before introducing new football actions.
>
> ### 5. Blender D2: Adopt as the default style
>
> I'd also like to make a decision now about which player style we use going forward.
>
> **Blender D2 should become the default player style for all subsequent development builds.**
>
> I don't think we need to continue developing new football actions for both the painted and Blender styles.
>
> Please retain the existing Option E painted library in the repository as a historical reference and recoverable fallback, but all new player, goalkeeper and referee animations should use Blender D2.
>
> For our eventual commercial release, my preference is to include only the Blender player library rather than unnecessarily carrying two complete sets of player artwork.
>
> We should continue using Floyo for environmental artwork where it has demonstrated clear benefits, including the stadium, crowds, stands and advertising boards.
>
> Please verify the default Blender-only development build before beginning Stage B, including its offline functionality, performance, memory consumption and save compatibility.
>
> ### 6. Commercial licensing
>
> I'm pleased that the new player artwork no longer depends on AI image models.
>
> Please retain the outstanding commercial licensing and store disclosure considerations for the environmental artwork in our commercial release checklist.
>
> The artwork production manifest should continue to be maintained throughout the remaining stages.
>
> ### 7. Stage B: Approved to begin after Stage R closeout
>
> Once the glove correction, Stage R closeout and adoption of Blender D2 are complete, I'm happy for you to proceed directly to **Stage B: Penalties, Free Kicks and Penalty Shoot-outs.**
>
> Please follow the scope and safeguards we previously agreed.
>
> I'm particularly looking forward to seeing:
>
> - Proper penalty awards and penalty-taking sequences.
> - Players gathering around the penalty area.
> - Convincing penalty-taker run-ups.
> - Goalkeeper reactions, saves and misses.
> - Direct free kicks from appropriate positions.
> - Defensive walls assembling and reacting.
> - Free-kick takers running up to the ball.
> - Realistic curling, rising and dipping ball trajectories.
> - Goals, saves, shots against the woodwork, shots hitting the wall and misses.
> - Penalty shoot-outs being shown in the match viewer.
> - Appropriate referee animations and crowd reactions.
>
> Please ensure all new animations use our definitive Blender D2 model.
>
> As previously agreed, penalties and direct free-kick goals should be recorded consistently in the official match records, with watched and unwatched matches agreeing.
>
> The existing match result remains authoritative.
>
> Please retain our previously agreed requirements regarding scorers, assists, shots, disciplinary events, penalty shoot-out statistics and the existing simulation's random-number sequence.
>
> The proposed penalty and free-kick frequencies remain provisional until we've reviewed the measured distributions.
>
> Given the size of Stage B, I'm happy for you to propose smaller implementation checkpoints if that would make testing and visual review easier.
>
> ### 8. Next checkpoint
>
> Please provide a playable offline preview for my Galaxy and the relevant testing and balancing results at the Stage B checkpoint.
>
> Please stop for my review before proceeding to Stage C1.
>
> The separate substitutions feasibility study remains scheduled after Stage B. No substitution implementation is authorised.
>
> ### 9. Production controls
>
> As always, nothing is to go to production.
>
> - Live 1.7.0 remains untouched.
> - Main remains unchanged.
> - The frozen 1.8.0 candidate remains at `6baa8d0`.
> - Training remains at `37e642f`.
> - Milestone 3 remains at `747543d`.
> - All new work remains on `milestone-4-matchday`.
>
> No merges into main, public deployments or release tags without my explicit approval.
>
> I'm really pleased with what we've achieved during Stage R.
>
> Now that we have established our definitive player model and animation workflow, I'm looking forward to concentrating on introducing new football actions and making the matches considerably more exciting to watch.

## The closeout of Stage R: the gloves, the Blender style as the default, and the default build verified (4 December 2026)

John's message of 14:30 is above, in his words. This section is what was done on it. **Stage R is closed by the commit that carries this section.** Stage B has not been started; a breakdown of it into smaller checkpoints is put to John for his agreement first.

### The goalkeeper's gloves (John's final change to the locked model)

"I'm happy to authorise this final adjustment to the locked model and the necessary re-rendering of the goalkeeper pictures. Please update the model lock and documentation accordingly. No further changes to the underlying player model are required."

* The change is the one shown to him at checkpoint 3 and nothing else: the glove is a hand of 0.086 m against 0.078 m, with a cuff over the last third of the forearm. It applies to a goalkeeper only. An outfield player and the referee are the figure they were.
* **Hand positions.** The glove is centred on the same hand joint as before. The joints file the pictures are rendered from (`tools/visual-rnd/stage-r/joints-r.json`) is unchanged, and the suite still holds every key picture to the game's own pose at the game's own moment (17,017 moments over 17 actions).
* **Ball contact.** The ball audit over 20 matches reads as it did at checkpoint 3: catches 60 of 60 within the limit, parries 33 of 38 (the same five as before; they come from where the game puts the ball, not from the picture), kicks, headers, volleys and blocks unchanged.
* **Proportions.** The glove is a little under half the width of the head and about one and a half times an outfield player's hand. In the ready stance it covers 32 to 39 pixels at the largest size (16 to 18 before) and 8 to 11 at the smallest (3 to 6 before). `sm91-blender-goalkeeper-gloves-final.png` shows the same six rows before and now.
* All 171 goalkeeper grids were rendered again. Two pairs of the goalkeeper's sprint-start pictures were given a wider render cell, because the larger glove touched the side of the old one; nothing is clipped.
* **The lock** was taken again with his approval recorded: `58a929fcc820` (the earlier three are in its history). Before it was written, the check showed that of the five reference rows only the goalkeeper's had changed: the outfield figure is pixel for pixel what it was.
* The audit's baseline was recorded again: nothing clipped; 169 pictures marked as not showing some part, against 208 before (138 of them the boots at the smallest size, as John has accepted; a glove is hidden in 21, fewer than before because the glove is larger); three new notes, all the same thing (a goalkeeper facing east at the smallest size, where the larger glove now hides some of his shorts in the standing picture the others are measured against).
* The sheets: 2.84 MB in the file (2.80 before the gloves), 13,248 pictures as before.

### Blender D2 is the default player style

"Blender D2 should become the default player style for all subsequent development builds. Please retain the existing Option E painted library in the repository as a historical reference and recoverable fallback, but all new player, goalkeeper and referee animations should use Blender D2."

* `python3 build.py` now builds the game with the Blender players, and with them alone: because the Blender library is complete, the build leaves out the painted players' sheets. Everything else in the picture (the ground, the stands, the crowd, the boards) is what it was.
* The painted library is still in the repository, whole and untouched (`assets/matchday/isometric/E/` and `B/`), with its reference measurements. `ISO_STYLES=E python3 build.py` builds the painted game exactly as before: all 61,248 painted pictures in that build are pixel for pixel the reference. `tools/blender-library/preview.py` still builds a preview that switches between the two during a match.
* The suite holds both: the default build must carry the Blender style, complete, and no painted player sheet; and the painted library's files must still be in the repository.
* The build label is `1.8.0-matchday2h`.

### The default build, verified (John: "including its offline functionality, performance, memory consumption and save compatibility")

`tools/blender-library/verify-build.js` is new and repeatable. `tools/blender-library/results-closeout.json` holds the figures.

**Offline.** The build was opened from the file itself with the network switched off. A new game started and a match played with no error; every player picture in it came from the Blender library; the game was saved on the device; the file was closed and opened again, still offline, and offered to continue; the continued game was the one being played.

**Saves.** A game was started and saved by a painted build. The Blender build, opened on that saved game, offered to continue it and had not altered it (the same text to the byte). It continued the game with no error, played a match drawn from the Blender library alone, and what it then saved had the same format (format 4) and the same 42 parts as a save by the painted build after the same steps. The engine is byte for byte the Milestone 3 engine, so hot-seat play, results and statistics are as they were. Nothing clears storage.

**Performance.** The phone stand-in (processor slowed six times, one minute from kick-off), the two builds run alternately three times each:

| | Painted build | Blender build (the default) |
|---|---|---|
| Frames a second | 58.4, 58.7, 57.3 | 58.3, 58.8, 58.3 |
| Frames slower than 30 a second (the gate is 1%) | 0.3, 0.1, 0.5% | 0.3, 0.2, 0.2% |
| Longest frame | 383, 117, 133 ms | 117, 50, 67 ms |
| A man shown his last picture once more under the limit of four new pictures a frame | | about 1,030 times a minute, never two frames running |

**Memory.** Measured in the page (a new report, `Matchday.isoAssets.sheetsHeld()`, printed by the phone stand-in from now on):

| At a phone's two sizes | Painted build | Blender build (the default) |
|---|---|---|
| The game's file | 7.92 MB | 8.25 MB |
| Players' sheet images the page carries | 9 images, 45.1 million pixels | 3 images, 30.7 million pixels |
| The one-byte-a-pixel copies the pictures are made from | 10.6 MB | 12.6 MB |
| Player pictures kept ready | 2,400, 16.4 MB | 5,600, 21.2 MB |

So the Blender build is a third of a megabyte larger as a file (estimated at half a megabyte in the checkpoint 3 report), carries fewer sheet pixels than the painted build did, and keeps about 7 MB more ready for drawing (2 MB of sheet copies and 5 MB of pictures). The review previews, which carried both libraries, were heavier than either. The limit of 5,600 ready pictures has not been raised. John: "Please continue monitoring mobile memory consumption as we introduce further animations": the phone stand-in now prints these figures on every run, and each new set of animations in Stage B will be reported against this table.

**Pictures asked for.** Over eight matches the game asked the Blender style for 960,960 pictures of 97 kinds; none was missing from its library. Foot contact and the changes of movement read as at checkpoint 3 (walking, 0.40 m of slide for each metre; jogging, 0.32 m).

### Kept, as John asked

"Please preserve the completed library, approved model lock, Blender source files, animation poses, rendering scripts and reference measurements."

| | Where |
|---|---|
| The completed library | `assets/matchday/isometric/D/` (three sheets and their indexes) |
| The approved model lock | `tools/blender-library/model-d2.lock.json` (`58a929fcc820`, with its history) |
| The figure and the conversion | `tools/visual-rnd/blender_figure.py`, `tools/visual-rnd/stage-r/blender_sheet_r.py`, `tools/iso_paint.py` |
| Blender scene files | `tools/visual-rnd/archives/` (the figure posed, from round 4); any pose can be saved as a scene again with `blender_figure.py --blend` |
| The poses | `tools/visual-rnd/stage-r/poses-r.js` and `joints-r.json`; the game's side in `src/matchday/iso-moves.js` |
| The rendering scripts and the frame list | `tools/blender-library/render.sh`, `frames-library.json`, `build_sheets.py`, `audit.py`, `lock.py`, `preview.py`, `contact.py`, `verify-build.js` |
| The reference measurements | `tools/reference/blender-library-sheets.json`, `tools/reference/blender-library-audit.json`; the painted library's references beside them, untouched |
| The painted library | `assets/matchday/isometric/E/` and `B/`, as a historical reference and a fallback that can be built at any time |

### The commercial release checklist

`COMMERCIAL-RELEASE-CHECKLIST.md` is new. It holds John's preference that a commercial release carries the Blender player library alone, and the two open points he asked to be kept: Floyo's terms for commercial use of the scenery, and what a store asks a developer to declare about AI-made art. `ARTWORK-MANIFEST.md` continues to be kept at every stage.

### Regression

All 41 suites pass from a clean copy of the branch installed with `npm ci`, on the default Blender build. `test-blender-library.js` has 28 checks. No Floyo time was used.

### Closed

Stage R is closed. The final checkpoint of the completed Blender library is the commit that carries this section, on `milestone-4-matchday`; it is `42addc7` (recorded here, in `PHASE-4-HANDOVER.md` and in `BLENDER-LIBRARY.md` by the commit after it). Nothing is merged into main, deployed or tagged. Live 1.7.0, main (`cde3c8f`), the frozen 1.8.0 candidate (`6baa8d0`), Training (`37e642f`) and Milestone 3 (`747543d`) have not moved.

Stage B (penalties, free kicks and shoot-outs) is approved to begin. John: "Given the size of Stage B, I'm happy for you to propose smaller implementation checkpoints if that would make testing and visual review easier." A breakdown into four checkpoints is put to him with this closeout; no Stage B code is written until he has seen it.
