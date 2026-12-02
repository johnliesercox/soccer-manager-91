# Milestone 4, Stage R: the Blender and Floyo visual R&D checkpoint

**Status, 2 December 2026: approved to begin; round 0 done (below); round 1 is built and waits for its input pictures to be uploaded to Floyo.** Branch `milestone-4-matchday`. No game change is made at this stage and no experimental artwork goes into the game's asset library (`assets/matchday/isometric/`) before John has agreed an approach. The stage stops at its checkpoint. No full animation library and no Stage B until he has approved the results.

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
| 4 | Qwen Image Edit 2511, with its Lightning adapter | Apache 2.0 on the model's card; the adapter is from the publisher of the 2512 one and its licence is to be read on its own page before any adoption | clear to test |
| 4 | MiniMax H3 edit | a paid outside service | left out unless a result justifies it |
| 5 | **Qwen Image 2.1 pose transfer** | **Qwen Research License: no commercial use without a separate licence from Alibaba** | **ruled out. Not run.** John's own research was right |
| 6 | MOSS-Image | Apache 2.0, weights and code | the model is clear |
| 6 | The depth control adapter Floyo's MOSS workflow uses | a community adapter, published as Apache 2.0, whose author says its training depth maps were made with Depth Anything V2 Large, a non-commercial model | **an unresolved concern.** Tested for information only; not to be adopted unless this is settled |
| | Qwen Image 3 pose transfer | a closed model, hosted only, paid per picture; not in the agreed list | left out unless John asks |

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

**Round 1's candidates** (`stage-r/make_runs_r.py`): e0 the benchmark; e1 the benchmark with our line picture as a second guide; e2 the benchmark started from Blender's colour render; z Z-Image Turbo; qe Qwen Image Edit 2511 redrawing Blender's colour render; m MOSS-Image (for information). One Floyo run a candidate: all eight paintings and their contact sheet. The Blender-only control needs no run.
