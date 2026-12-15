# Soccer Manager '91: artwork production manifest

Opened 30 November 2026 at Milestone 4, Stage A2, at John's request (decision 13 of his roadmap decisions that day): "an artwork production manifest recording the AI models, workflows and applicable licences used". It is kept up to date by every stage that makes or changes art, and it is the list a licence review works from.

**What this file is and is not.** It records how every picture in the game was made: the tool, the model files, the workflow, the settings, where the sources are, and the run that produced it. It records each model's licence as its publisher states it. **On 1 December 2026 every line of the licence column was read against the publisher's own page or licence file** (section 9 gives the page for each and how it was read). One line failed: row M8, the depth estimator behind the advertising boards, and those boards are to be replaced (section 9). Nothing here is legal advice. It is a record of what was used and what each publisher says, written so that a lawyer or a store's review can work from it.

## 1. The rule every picture follows

* **Original work only.** Every figure, stand, goal and crowd starts from geometry made for this game: the game's own skeleton and ground, drawn by the game's own code or modelled in Blender by script. No photograph, no third-party artwork, no asset pack and no reference image from anywhere else has been used as an input.
* **No names in prompts.** The prompts name no club, player, competition, sponsor, brand, artist or game. The advertising boards were asked for "made-up abstract logos and unreadable lettering".
* **One account.** Every Floyo run went through John's Personal Team. Inputs and outputs are in his Floyo files under `#inputs/soccer-manager/`.
* **What ships is mostly not the model's raw output.** A painted footballer is converted to a template (each pixel becomes a material and a tone, `tools/iso_paint.py`) and the game colours it for each kit and player, so the shipped player sheets hold codes, not the painted colours. The stands and corners keep Blender's own pixels for all the architecture; the painting is let in only where the spectators are. The goals, dugout, end walls and floodlight pylons are Blender renders with no painting at all.

## 2. The tools and models

| # | Tool or model | File or version used | What it does here | Publisher | Licence, as its publisher states it (read on 1 December 2026, section 9) |
|---|---|---|---|---|---|
| T1 | The game's own art generator | `tools/iso-art.js` (this repository) | Draws the fallback footballers, keepers, crowd strips and grass by code; made the reference grids for the first painted set | this project | this project's own code |
| T2 | Blender, as the `bpy` Python module | bpy 5.0 on Python 3.11 | Models and renders the figures, stands, corners, goals, dugout, end walls and pylons in the game's projection | Blender Foundation | GNU GPL v2 or later for the program. Pictures rendered with it are the author's own; the scripts are in this repository |
| T3 | ComfyUI, hosted by Floyo | Floyo's hosted version at the time of each run | Runs the painting graphs | Comfy Org; Floyo (Think Diffusion, Inc.) | GPL v3 for ComfyUI; Floyo's terms of service for the platform |
| M1 | Qwen Image 2512 | `qwen_image_2512_bf16.safetensors` | The painter for style E | Alibaba (Qwen) | Apache 2.0 |
| M2 | Qwen Image VAE | `qwen_image_vae.safetensors` | Part of M1 | Alibaba (Qwen) | Apache 2.0 |
| M3 | Qwen 2.5 VL 7B text encoder | `qwen_2.5_vl_7b.safetensors` | Reads the prompt for M1 | Alibaba (Qwen) | Apache 2.0 |
| M4 | Qwen Image 2512 Lightning, 8 steps | `Qwen-Image-2512-Lightning-8steps-V1.0-bf16.safetensors` | Speed adapter for M1 | lightx2v | Apache 2.0 |
| M5 | Qwen Image 2512 Fun ControlNet Union 2602 | `Qwen-Image-2512-Fun-Controlnet-Union-2602.safetensors` | Makes the painter follow the depth map | Alibaba PAI | Apache 2.0 |
| M6 | Z-Image Turbo | `z_image_turbo_bf16.safetensors`, with `ae.safetensors` and `qwen_3_4b.safetensors` | The painter for the older style B. Nothing in the game as built comes from it since 2 December 2026, when the advertising boards were replaced (section 9) | Alibaba (Tongyi) | Apache 2.0 |
| M7 | Z-Image Turbo Fun ControlNet Union 2.1 | `Z-Image-Turbo-Fun-Controlnet-Union-2.1.safetensors` | Depth control for M6 | Alibaba PAI | Apache 2.0 |
| M8 | Depth Anything V2, as the `DepthAnythingV2Preprocessor` of ComfyUI's ControlNet Auxiliary Preprocessors, called through the `AIO_Preprocessor` node | not named in our workflow, so the node's own default: `depth_anything_v2_vitl.pth`, the **Large** model | Estimated a depth map from the colour render of the advertising boards before M6 painted them | Depth Anything V2 authors | **Not suitable.** The Large model is under CC BY-NC 4.0, a non-commercial licence (only the Small model is Apache 2.0). The boards are to be replaced by the style E route, which uses no estimator (section 9) |

Not used for anything in the game: the Flux and Nano Banana routes tried on the visual R&D day (`PHASE-3-VISUAL-RND.md`). The file `assets/matchday/isometric/rnd-styles-CDF.zip` holds three trial styles from that work (C, D and F: Qwen and Blender only); the build does not read it.

**The one line that failed, and its cure.** Row M8 was the only place where a model with a non-commercial licence touched something in the game: the advertising boards painted on 14 November 2026. They were replaced on 2 December 2026 by boards made with no estimator at all (section 9), so nothing in the game as built on the matchday branch now comes through M6, M7 or M8.

## 3. The workflows

| Route | Graph | Control | Settings | Made by |
|---|---|---|---|---|
| **q** (figures, style E) | M1 + M2 + M3 + M4 + M5 | the Blender depth map, with no preprocessor | 8 steps, cfg 1, euler, simple; control strength 0.85; one megapixel; seed 19910502 (re-rolls 19910509) | `tools/visual-rnd/make_runs_rnd.py` `graph_q` |
| **i** (stands and corners, style E) | the same models, image to image | the Blender colour render as the starting picture and its depth map as control | denoise 0.6; seed 19910502; then the painting is used only inside the crowd mask | `make_runs_rnd.py` `graph_qi`, `make_runs_pieces.py` |
| **z** (style B, 13 and 14 November) | M6 + M7 (Floyo's public workflow `workflow_LWNCLV1BQKD9kghK`) | generated depth map for figures; M8's estimate for stadium pieces | per `tools/floyo/jobs-*.json` | `tools/floyo/make_runs.py` |
| contact sheets | no model: pictures joined side by side | none | none | `tools/visual-rnd/sheet_runs.py` |

Prompts are in the scripts named, word for word, so a run can be made again to the seed.

## 4. What is in the game, and where it came from

`build.py` puts style E into the game. E takes from style B any file it does not have itself (`assets/matchday/isometric/E/inherit`).

| Art in the game | Files (three sizes each) | Made by | Sources | Run records |
|---|---|---|---|---|
| Footballers and referee, painted | `E/overrides-*.png`, `E/overrides-keepers-*.png` | T2 figure, route q, converted to template codes; hair repaired by `tools/hair_repair.py` (1.7.1) | `tools/visual-rnd/blender_figure.py`, `joints.json`, `stage1/frames.json` | `tools/visual-rnd/stage1/runs-stage1.json` |
| The parry and getting-up pictures facing E and W (24 pictures a size) | cells within the two sheets above | T2 figure in a wider cell, route q, converted | `tools/visual-rnd/stage-a2/frames.json` | `tools/visual-rnd/stage-a2/runs-stage-a2.json` |
| Footballers and keepers, the sheets under the painted cells | `E/players-*`, `E/patterns-*`, `B/keepers-*` | no model: T1, and for style E's own sheet the layout written by the converter | `tools/iso-art.js`, `tools/iso_paint.py` | none needed |
| Main stand | `E/stand-*` | T2, route i, crowd only. Repainted at the closeout of Stage A2 with the crowd facing the camera, from a Blender render with a clear stairway at each section's end (`blender_pieces.py --gangway 1.6`). John chose the painting ("p2") from two rounds of eight trials | `blender_pieces.py`, `stadium-geometry.json`, `refs-pieces/` | `stage-a2/runs-stage-a2-closeout.json`; the November painting is in `stage2b/runs-stage2b.json` |
| Near terrace, right end | `E/piece-near-*`, `E/piece-right-*` | T2, route i, crowd only | as above | `tools/visual-rnd/stage2b/runs-stage2b.json` (option 1) |
| Left end | `E/piece-left-*` | T2, route i, crowd only. Repainted at Stage A2 from the same Blender render with wording that asks for a crowd facing the camera (the November painting showed their backs), and cut by the Blender outline so that its top rows and back wall are kept. John chose the painting ("g5") from nine trials | as above, and `corner_paint.py left` | `stage-a2/runs-stage-a2.json`; the November painting is in `stage2b/runs-stage2b.json` |
| The four corners | `E/piece-cornerA..D-*` | T2 fans of terrace, route i, crowd only. All four repainted at the closeout of Stage A2 from the same Blender renders, each chosen by John from trials shown in the game: A "j6", B "k2", C "q2", D "n1" | `tools/visual-rnd/blender_corners.py`, `corner_paint.py` | `stage-a2/runs-stage-a2-closeout.json`; the first paintings are in `stage-a2/runs-stage-a2.json` |
| End walls and floodlight pylons | `E/piece-endB-*`, `E/piece-endD-*`, `E/piece-pylonA-*`, `E/piece-pylonB-*` | T2 only, no model | `blender_corners.py` | none needed |
| Goals and nets (18 pieces an end), dugout | `E/piece-goal*`, `E/piece-dugout-*` | T2 only, no model | `blender_pieces.py` | none needed |
| Crowd strips and grass, fallback and pitch | `B/crowd-*`, `B/grass-*` | T1 only, no model | `tools/iso-art.js` | none needed |
| Advertising boards | `B/piece-boards-*` | T2, route i, with no estimator. A Blender model of the boards carrying a made-up emblem and letter-like blocks drawn by our own seeded script (`blender_pieces.py --only boards --board-marks`), rendered twice and styled by the painter; two paintings laid end to end. John chose "pair 4" from four. Replaced the November boards on 2 December 2026 (section 9) | `blender_pieces.py`, `refs-pieces/piece-boards-*`, `tools/iso_paint.py --piece boards` | `stage-a2/runs-stage-a2-closeout.json`; the November boards, no longer in the game, are in `tools/floyo/jobs-2026-11-14.json` |
| Everything else on the match screen (pitch markings, scoreboard, tags, the ball, shadows, the marker and tactics views) | none: drawn by code | the game's own code | `src/matchday/` | none |
| Every other screen (menus, icons, badges) | none: drawn by code and CSS | the game's own code | `ui.html` | none |

Style B's own painted footballers and stands (`B/overrides-*`, `B/stand-*`, `B/piece-near|left|right|dugout-*`) are in the repository and are **not** in the game as built: style E has its own of each.

## 5. Where the sources are kept

* **Scripts, geometry, prompts, run records:** in this repository, under `tools/` and `tools/visual-rnd/`.
* **The Blender reference renders** (what the painter was given) for the first production set: nine zip files, described in `ART-PIPELINE-ARCHIVES.md`. They can be rendered again from the scripts.
* **Stage A2's reference renders** (the four corner fans, two end walls, two pylons, and the twelve wide figure grids): rendered by `blender_corners.py` and `blender_figure.py` from the files named above in about four minutes; the inputs as uploaded are in John's Floyo files at `#inputs/soccer-manager/sm91-stage-a2/sm91-stage-a2-floyo-inputs`.
* **The closeout's reference renders** (the main stand with its stairways, and the boards with their marks): rendered by `blender_pieces.py --only far --samples 24 --crowd 2 --gangway 1.6` and `--only boards --samples 24 --board-marks`; the inputs as uploaded are in the same Floyo folder (`sm91-a2-far2*.png`, `sm91-a2-boards3*.png`, `sm91-a2-boards4*.png`).
* **Stage R's reference renders, round 1** (colour, depth, mask, material map and layout for the eight grids of the still test set): `tools/visual-rnd/archives/stage-r-refs-round1.zip` (3.3 MB), in the repository. Rendered by `blender_figure.py` from `stage-r/joints-r.json` and `stage-r/frames-round1.json`; the 24 control pictures made from them by `stage-r/prep_inputs_r.py` are in John's Floyo files at `#inputs/soccer-manager/sm91-stage-a2` (names beginning `sm91-r1-`). The figure, every pose and every animation are kept as source (`stage-r/poses-r.js`), so they can be rendered again, or driven in a 3D engine.
* **Stage R's reference renders, round 2** (the same five files for the 18 grids of the sequences: the 12-frame stride, the 6-frame sprint start, the change of direction, the bicycle kick and the diving header): `tools/visual-rnd/archives/stage-r-refs-round2.zip` (7.5 MB), in the repository. Rendered by `blender_figure.py --fit` from `stage-r/joints-r.json` and `stage-r/frames-round2.json`.
* **Stage R's research sheets, round 3** (the stride and the sprint start at the three match sizes, painted and Blender only, and the cells of the library that the head guard's dry run changed): `tools/visual-rnd/archives/stage-r-round3-research-sheets.zip` (0.4 MB), in the repository, apart from the game's art library and read by nothing in the game. Made by `stage-r/preview_r3.py`.
* **Stage R, round 4: the enhanced Blender figure.** As code: `tools/visual-rnd/blender_figure.py --model d` (the first figure is `--model c`), every pose as joints in `stage-r/joints-r.json`, the frame list `stage-r/frames-round4.json`, the sheet builder `stage-r/blender_sheet_r.py`. As Blender files, one for each hairstyle and one for the goalkeeper, standing, with the camera and the light: `tools/visual-rnd/archives/stage-r-round4-figure-d-blend.zip` (0.7 MB). The sheets made from it for the preview, with those of options B and C: `tools/visual-rnd/archives/stage-r-round4-research-sheets.zip` (1.1 MB), read by nothing in the game. Its reference renders (50 grids, 28 MB) are not in the repository: `blender_figure.py --joints stage-r/joints-r.json --frames stage-r/frames-round4.json --model d --fit --sun 4.4 --sky 0.3 --samples 6` remakes them in about 20 minutes. Everything in it is the project's own work: no model, adapter or workflow of anyone else's is used, so there is no licence to check.
* **The player library before Stage R's two corrections** (3 December 2026): the nine pattern sheets as they were, `tools/visual-rnd/archives/patterns-before-2026-12-03.zip`; the six painted player sheets as they were before the head guard, `tools/visual-rnd/archives/overrides-before-head-guard-2026-12-03.zip`. What each correction changed, cell by cell, is in `MATCHDAY-STAGE-R.md` ("Round 4, correction 1" and "correction 2") and `tools/reference/head-guard-changes.json`.
* **The raw paintings:** in John's Floyo files (outputs), named in each run record. They are not in the repository.

## 6. Floyo usage, by stage

| When | What | FloTime by the runs' clocks | Partner Nodes |
|---|---|---|---|
| 13 and 14 November 2026 | Style B: trial and four batches (route z) | not totalled at the time | none recorded |
| Visual R&D day | Four routes compared on 13 grids | about 32 min | $0.31 (the Nano Banana runs; nothing from them ships) |
| Option E, stages 0 to 2 | Look test, 124 figure grids, stands and corners, re-rolls, sheets | 35.7 min | none |
| Option E, crowd pass | Second-generation crowd, two options; a goal test | 6.4 min | none |
| **Milestone 4, Stage A2, 30 November and 1 December 2026** | Four corner fans, corner D three more ways, twelve wide figure grids, the left end ten times, six contact sheets, one probe | 11.7 min (the balance fell by 4.9 min) | none |
| **Milestone 4, the closeout of Stage A2, 1 and 2 December 2026** | The main stand sixteen times in two rounds, corner A eight times, corners B and D eight times each (B twice over: its first eight never reached storage), corner C twenty-four times in two rounds, the boards sixteen times in two rounds, their contact sheets, one probe | 16.7 min (the balance fell by 10.0 min, 273.5 to 263.5) | none |

| **Milestone 4, Stage R, round 1, 2 December 2026** | The still test set of eight grids through the benchmark, two variants of it, Z-Image Turbo, Qwen Image Edit 2511 and Qwen Image 3; three grids through MOSS-Image; seven contact sheets. 51 paintings in 8 runs, none failed, none run twice. Nothing from it is in the game | 15.2 min (the balance fell by 11.4 min, 263.5 to 252.2) | $0.3168: eight Qwen Image 3 pictures at $0.0396 |
| **Milestone 4, Stage R, round 2, 2 and 3 December 2026** | The tuning step (the colour start at three strengths, Qwen Image Edit 2511 with new words at four steps: one run), then 18 sequence grids each through Qwen Image Edit 2511 and through the benchmark. 41 paintings in 3 runs, none failed, none run twice; one run that never started was stopped by John and sent again, and was not charged. Nothing from it is in the game | 7.9 min (Stage R so far: 23.2 min by the runs' clocks; the balance has fallen by 16.8 min, 263.5 to 246.7) | none |
| **Milestone 4, Stage R, round 3, 3 December 2026** | The playable three-way preview, the sprint start and the head guard's dry run, made from round 2's paintings and Blender renders | none | none |
| **Milestone 4, Stage R, round 4, 3 December 2026** | The enhanced Blender figure (option D) and its four-way preview; the shirt-pattern layer made again by `tools/iso-art.js`; the head guard applied to the painted players. All of it made on this machine | none | none |

## 7. Stage A2 in detail

All of it by the routes in section 3, through John's Personal Team, on 30 November and 1 December 2026. Run ids and outputs are in `tools/visual-rnd/stage-a2/runs-stage-a2.json`.

| What | Route and settings | Paintings | In the game |
|---|---|---|---|
| The four corner fans | route i, denoise 0.6, seed 19910502, the fans' own prompts (`make_runs_pieces.py --fans`), references padded to 0.6 megapixel | 4 | corners A, B and C. Only the crowd is taken from a painting |
| Corner D again | route i; three tries in one run: seed 19910509 at denoise 0.6, seed 19910502 at 0.45, seed 19910509 at 0.45 | 3 | corner D, from the third. The first painting of D, and the other two tries, are not used |
| The left end, old wording | the stage 2b graph, inputs and seed, unchanged | 1 | not used (it was the November painting again, backs to the camera) |
| The left end facing the camera, round one | route i, the same render; new wording (faces to the viewer); seeds 19910502 at denoise 0.6 and 0.5, 19910509 at 0.6 | 3 | not used |
| The left end facing the camera, round two | the same, with wording asking for colour and crush barriers; seeds 19910509, 19910516, 19910523, 19910530 at 0.6, 19910509 at 0.5, 19910537 at 0.65 | 6 | `piece-left-*` from the fifth ("g5": seed 19910509, denoise 0.5), John's choice, cut by the Blender outline |
| Parry 0, parry 1 and getting up 0 in wide cells, for hairstyles 0, 1 and 2 and the keepers | route q, seed 19910502 | 12 | the E and W cells only: 24 cells a size |
| End walls (`endB`, `endD`) and pylons (`pylonA`, `pylonB`) | Blender only | none | as rendered |
| Contact sheets and one probe | no model | none | not art |

**The closeout, 1 and 2 December 2026.** Run ids, every trial's seed and strength, the prompts word for word and John's choices are in `tools/visual-rnd/stage-a2/runs-stage-a2-closeout.json`. All by route i, every trial of a run in one graph with its contact sheet, each trial put into the game for John to choose from.

| What | Trials | In the game |
|---|---|---|
| The main stand facing the camera, round one | 8 | not used (the model had no stairway and each painting invented one) |
| The main stand, round two, from the render with a stairway | 8 | `stand-*` from "p2": seed 19910558, denoise 0.5 |
| Corner A | 8 | `piece-cornerA-*` from "j6": seed 19910551, denoise 0.45 |
| Corners B, C and D, round one | 24 (B's eight never reached storage) | `piece-cornerD-*` from "n1": seed 19910509, denoise 0.5 |
| Corner B again | 8 | `piece-cornerB-*` from "k2": seed 19910509, denoise 0.4 |
| Corner C, round two, wording against fences and bare concrete | 16 | `piece-cornerC-*` from "q2": seed 19910551, denoise 0.4 |
| The boards, round one: plain boards for the painter to letter | 8 (four pairs) | not used (left almost plain) |
| The boards, round two: marks of our own drawing, styled by the painter | 8 (four pairs) | `B/piece-boards-*` from "pair 4": seed 19910530, denoise 0.35 |

No name of a club, player, brand or artist is in any prompt. The boards' prompt asks for made-up emblems and letter shapes that spell nothing and names "real words, brand names, trademarks" as unwanted; the painter nonetheless turned some of our blocks into letters, so that some panels read like abbreviations and two read as words: "BARRE", which is in the pair John chose, and "EHRE", which is not. John was told this, looked at every pair in the game, and chose pair 4: he prefers the look of abbreviations and none of them looks like a real company. If a panel is ever to be changed, the boards can be drawn again from the script with other marks.

Inputs: `#inputs/soccer-manager/sm91-stage-a2/sm91-stage-a2-floyo-inputs` in John's Floyo files; the left end was painted from the November render already there (`#inputs/soccer-manager/sm91-stage2b/sm91-left.png` and `sm91-left-c.png`). Prompts: `make_runs_pieces.py` (`PROMPTS_FAN`, `CROWD`, `STYLE`) and `make_runs_rnd.py`, word for word; the left end's facing-the-camera wording is recorded in full in the run record. No name of a club, player, brand or artist is in any of them.

Nothing from the November route (row M6 to M8) was added or changed at this stage.

## 8. Open points

1. ~~Replace the advertising boards~~ **Done on 2 December 2026** (section 9).
2. Floyo's own terms for commercial use of outputs. John is best placed to answer this one. Floyo publishes a guide to licensing for commercial work and a list of models marked for commercial use (`https://trust.floyo.ai/verified-models`); the models in this file should be looked up there as a second check.
3. John's question about Qwen Image 2.1, carried from Stage A1 (Stage R).
4. Every model, adapter and node that Stage R tries is to be added to section 2 with its licence read the same way **before** anything made with it is proposed for the game.
5. Anything a store asks about AI-made art. As I understand it Steam asks a developer to describe it when a game is submitted; that needs checking at the time, and this file is written so that the answer can be taken from it.

## 9. The licence check of 1 December 2026

John asked for it on 1 December: which Depth Anything V2 model was used and on what terms, and the licences of every model and adapter in the existing and proposed workflows. Each line of section 2 was read against the publisher's own page that day.

**The depth estimator (row M8): not suitable, and the boards are to be replaced.**

* Our November workflow (`tools/floyo/z-image-turbo-controlnet.template.json`, node `73:70`) called the estimator through the `AIO_Preprocessor` node with the name `DepthAnythingV2Preprocessor`, a resolution, and nothing else. It did not name a model file.
* The published code of that node (ComfyUI's ControlNet Auxiliary Preprocessors, `node_wrappers/depth_anything_v2.py`) offers four files and takes `depth_anything_v2_vitl.pth`, the Large model, when none is named.
* The Depth Anything V2 authors state that the Small model is under Apache 2.0 and that the Base, Large and Giant models are under CC BY-NC 4.0, which does not allow commercial use.
* I could not ask Floyo's own system which file its copy of the node loaded: the Floyo connection was not available on 1 December. Nothing I found suggests it differs from the published default.
* Floyo's own guide to licensing says that a non-commercial model anywhere in a workflow makes the whole output unsafe to use commercially.
* So the exact model is not established beyond doubt, the likely one is non-commercial, and by John's instruction of 1 December the boards were **replaced**: painted again by the style E route (M1 to M5) from our own Blender colour render and depth map, with no estimator at all.
* **Done on 2 December 2026.** Two rounds of trials (sections 4 and 7). The marks on the boards are our own drawing, made by a seeded script, and the painter only styled them. John chose the pair that is in the game.
* The November boards are still in live 1.7.0, the frozen 1.8.0 candidate and the Milestone 3 branch, none of which John has allowed to change. Nothing has been released with them commercially: live 1.7.0 is the free hobby game. They leave with whichever release next takes the matchday branch's art.
* Nothing else in the game came through that estimator. Style E's figures, stands and corners were painted from Blender's own depth maps with no preprocessor (`graph_q` and `graph_qi` take the depth picture as it is). Style B's own stands and dugout did use it, and they are not in the game as built (section 4).

**Every other line: a permissive licence, as each publisher states it.**

| Row | Licence found | Where it was read on 1 December 2026 |
|---|---|---|
| M1 Qwen Image 2512 | Apache 2.0 | The publisher's card for the Qwen Image family (`huggingface.co/Qwen/Qwen-Image`, "License Agreement") and NVIDIA's model card for Qwen Image and Qwen Image 2512, which names Apache 2.0; mirrors of the 2512 card carry `license: apache-2.0`. The 2512 card itself (`huggingface.co/Qwen/Qwen-Image-2512`) could not be opened from this session and should be looked at once by hand |
| M2 Qwen Image VAE | Apache 2.0 | Part of M1's release, under the same card |
| M3 Qwen 2.5 VL 7B | Apache 2.0 | `huggingface.co/Qwen/Qwen2.5-VL-7B-Instruct`, the card's own header. (The 3B and 72B models of that family are under a different, Qwen licence; ours is the 7B) |
| M4 Qwen Image 2512 Lightning, 8 steps | Apache 2.0 | `huggingface.co/lightx2v/Qwen-Image-2512-Lightning`, the licence tag on the model's pages |
| M5 Qwen Image 2512 Fun ControlNet Union 2602 | Apache 2.0 | `huggingface.co/alibaba-pai/Qwen-Image-2512-Fun-Controlnet-Union`, the licence tag; the page lists the 2602 file by name |
| M6 Z-Image Turbo | Apache 2.0 | `huggingface.co/Tongyi-MAI/Z-Image-Turbo`, the card's own header |
| M6's text encoder, Qwen3 4B | Apache 2.0 | `huggingface.co/Qwen/Qwen3-4B`, the card's own header and its LICENSE file |
| M7 Z-Image Turbo Fun ControlNet Union 2.1 | Apache 2.0 | `huggingface.co/alibaba-pai/Z-Image-Turbo-Fun-Controlnet-Union-2.1`, the licence tag |
| M8 Depth Anything V2 | Small: Apache 2.0. Base, Large, Giant: CC BY-NC 4.0 | `github.com/DepthAnything/Depth-Anything-V2`, the README's licence section; `huggingface.co/depth-anything/Depth-Anything-V2-Base`, the card's header |
| T2 Blender | GNU GPL for the program; what an artist makes with it is the artist's own | Blender Foundation's own statement of its licence (not read again on 1 December; it is long settled) |
| T3 ComfyUI and Floyo | GPL v3 for ComfyUI; Floyo's terms of service for the platform | `floyo.ai/policies/terms` (last updated 7 May 2026). What they mean for commercial use of outputs is John's to confirm (section 8, point 2) |

Two cautions. A licence on a model's weights says what may be done with the model; it is general practice, and the Apache 2.0 text does not say otherwise, that pictures made with such a model may be used commercially, but that is a reading and not legal advice. And a publisher can change a card: the date above is the date these were read.

## 10. Stage R: the licence of every candidate (read on 2 December 2026)

For Milestone 4, Stage R (`MATCHDAY-STAGE-R.md`). Nothing below is in the game. A candidate is adopted for production only with John's word, and not while a concern in this table is open.

| Candidate | Model or adapter | Licence found | Where it was read | Standing |
|---|---|---|---|---|
| Benchmark and its variants | rows M1 to M5 of section 2 | Apache 2.0 | section 9 | clear |
| Blender only | T2 | the artist's own output | section 9 | clear |
| Z-Image Turbo route | M6, M7 | Apache 2.0 | section 9 | clear |
| Qwen Image Edit 2511 | `qwen_image_edit_2511_bf16.safetensors` | Apache 2.0 | `huggingface.co/Qwen/Qwen-Image-Edit-2511`: the card's header and its licence section | clear |
| | `Qwen-Image-Edit-2511-Lightning-4steps-V1.0-bf16.safetensors` (lightx2v) | Apache 2.0 | `huggingface.co/lightx2v/Qwen-Image-Edit-2511-Lightning`: the licence tag on the page, read 2 December | clear |
| Qwen Image 2.1 pose transfer | Qwen-Image-2.1 | **Qwen Research License Agreement: commercial use needs a separate licence** (its section 2(b), as quoted by several reports of the release of 20 September 2026) | reports of the model card and licence; the card itself was not opened from this session | **ruled out; not run** |
| MOSS-Image | `moss_image_sft` (OpenMOSS), its text encoder and the FLUX.2 VAE it uses | Apache 2.0 for the model's weights and code, by its card and repository. The FLUX.2 VAE's own licence is to be read before adoption | `github.com/OpenMOSS/MOSS-Image`; `huggingface.co/OpenMOSS-Team/MOSS-Image-Base` | the model clear; the VAE to be read |
| | the colour and depth control adapter in Floyo's MOSS workflow (`moss_image_color_depth_control-...`) | a community adapter (author "darask0"), published as Apache 2.0. A page that shares it again states that its training depth maps came from Depth Anything V2 Large, which is CC BY-NC 4.0. Whether Floyo's file is that adapter is an inference from its name | a re-share of the adapter (`civitai.com/models/3010285`); the author's own page was not opened | **unresolved: tested for information only** |
| Qwen Image 3 pose transfer | Qwen-Image-3.0, reached through Floyo's Partner Node `QwenImage3Unified_floyo` | closed: no weights and no licence published; a hosted service paid for by the picture. Floyo's own page for the workflow says commercial use is governed by Alibaba's terms of service. Alibaba's service-specific terms for the platform that serves it give no warranty on generated content, leave the user solely answerable for its use, and do not say who owns a picture made outside a trial | several reports of its release of 21 July 2026; Floyo's page for `workflow_YDox8jRMAZ6AE5C8`; `help.aliyun.com/en/model-studio/bailian-service-notes`, read 2 December. The full service agreement, and Floyo's terms for Partner Nodes, were not read | **added by John on 2 December and tested at his request. Unresolved: not to be adopted unless the terms are read in full and found to allow it** |
| MiniMax H3 edit | an outside service | its provider's terms | not read | left out unless a result justifies it |

The two cautions of section 9 apply here as well: a licence on weights says what may be done with the model, and a publisher can change a card.

## 11. The Blender player library (style D), from 3 December 2026

John adopted the Blender-only route for all player, goalkeeper and referee artwork on 3 December 2026 and approved the figure D2 as the definitive player model the same day. Floyo is not part of this route: no image model touches a player picture, so there is no model licence to carry for them. Floyo stays in use for the stadium, the stands, the crowd and the advertising boards.

| | |
|---|---|
| Where it is in the game | `assets/matchday/isometric/D/`: `blender-24.png`, `blender-16.png`, `blender-12.png`, their `.json` indexes, and `inherit` (naming style E, from which the Blender style takes everything that is not a player: the ground, the stands, the crowd, the boards). Style E, the painted library, is not changed by it |
| Made by | Our own Blender figure, built by script on the game's skeleton (`tools/visual-rnd/blender_figure.py --model d2`), rendered with Cycles, and converted by `tools/visual-rnd/stage-r/blender_sheet_r.py`. All of it is our own work: no outside model, texture, mesh or picture |
| Software | Blender as a Python module (`bpy` 5.0.1; tool T2 of section 2, whose licence note applies: GPL for the program, pictures rendered with it the author's own), Python 3.11.18; numpy 2.5.3, Pillow 12.3.0, scipy 1.18.1 for conversion |
| The lock | `tools/blender-library/model-d2.lock.json`, lock `58a929fcc820` (4 December 2026: the goalkeeper's larger glove with a wrist cuff, John's final adjustment to the locked model; the outfield figure unchanged); before it `2500c5a44a16` (room in a render cell for the referee's card; the figure unchanged), `38634bd836ac` (the heel on the boot, approved by John that day) and `4a2a9fc2f4b2` (the first), all in the lock's history; held by `test-blender-library.js` |
| How to make more | `BLENDER-LIBRARY.md` |
| What it holds | Checkpoint 1 (3 December 2026, rendered again with the heel on 4 December): standing, an eight-frame walk, the twelve-frame run, the six-frame sprint start. Checkpoint 2 (4 December 2026): every ball action in the game's own key pictures (pass, shot, touch, poke, slide, block, getting up, header, volley) and one picture half way between each two. Checkpoint 3 (4 December 2026): a goalkeeper's ready stance, dive, parry and catch; the referee's whistle, pointing and card; the booked player, dismay, on his knees, appealing; the celebrations. The library is complete: with style D selected no player, goalkeeper or referee picture comes from the painted library. Three hairstyles; outfield and goalkeeper; eight headings; three sizes. 13,248 pictures, 2,838,828 bytes (with the larger gloves of 4 December). Stage D, D-a (9 December 2026): the match officials, the referee's raised arm and the linesmen with their flags (22 frames for the referee's figure, 176 pictures a size), the flag added by `tools/blender-library/officials_figure.py` around the locked figure (BLENDER-LIBRARY.md). Stage D, D-b (10 December 2026): squaring up and the push for every figure, the linesman's flag waved and the referee's play on for the referee's figure (168 pictures a size), same lock and settings |
| Sources kept | The scripts, the joints and their source (`tools/visual-rnd/stage-r/poses-r.js`, `joints-r.json`), the frame list, the render command, the audit and its baseline, in the repository. Blender scene files of the figure are in `tools/visual-rnd/archives/stage-r-round4-figure-d-blend.zip`. The renders are not kept in the repository: they are the exact output of the render command |
| Audit | `tools/blender-library/audit.py`, baseline `tools/reference/blender-library-audit.json`: separate from the painted library's audits and backlog |
| In the game | **The default player style of every development build from 4 December 2026** (John, 14:30: "Blender D2 should become the default player style for all subsequent development builds"). `python3 build.py` carries the Blender players alone; the painted players are left out of that build and stay in the repository as a historical reference and a fallback (`ISO_STYLES=E python3 build.py`). Live 1.7.0 is the painted game and is untouched. For a commercial release John's preference is the Blender player library alone: `COMMERCIAL-RELEASE-CHECKLIST.md` |
| Stage B, checkpoint B1 (4 December 2026) | No artwork was made or changed: B1 is the match record. The library is as it was at the close of Stage R (commit `42addc7`, lock `58a929fcc820`). (The low parry it recommended rested on a wrong measurement: see `MATCHDAY-STAGE-B.md`, the correction at the head of B1's parry section) |
| Stage B, checkpoint B2 (5 December 2026) | Six new poses, rendered under the same lock `58a929fcc820` (scripts and reference pictures unchanged), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes: `lowdive` (the way down to a low save), `parrymid` (the parry at the waist, the hand 0.95 m up; John, 09:57: "add in the third waist-height parry picture"), `place` (down on one knee placing the ball), `ready` (waiting to take a free kick), `wall` (standing in a wall), `wallup` (two frames: the wall's crouch and its jump). 36 render groups, checkpoint 4 in `frames-library.json`; their skeletons are defined once, in `src/matchday/iso-moves.js` (`B2`), and written to `joints-r.json` from there. The library is 594 rows, 14,256 pictures, 3.00 MB. No painted picture was made; the painted style draws these moments with its nearest pictures |
| Stage B, the close of B3 (5 December 2026) | Four new poses, John's two additions of 18:43, rendered under the same lock `58a929fcc820` (scripts and reference pictures unchanged), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes: `fulldive` (five frames: the goalkeeper's full-length dive, take-off, rising, full length, landing, gathering himself), `pickup` (bending to pick the ball up), `carry` (holding the ball at the chest) and `carrywalk` (eight frames: walking with it). 54 render groups, checkpoint 5 in `frames-library.json`; their skeletons are defined once, in `src/matchday/iso-moves.js` (`B3`). The library is 684 rows, 16,416 pictures, 3.47 MB. No painted picture was made. Approved by John on 5 December 2026 at 21:00 and kept in the reusable library; Stage B closed the same day with no further artwork |
| Stage C1 (6 December 2026) | Six new poses, rendered under the same lock `58a929fcc820` (scripts and reference pictures unchanged), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes: `sprint` (ten frames), `touch` (one), `feint` (two), `turn` (one), `jockey` (four) and `lunge` (one). Checkpoint 6 in `frames-library.json`; 798 rows, 19,152 pictures, 4.17 MB. All our own work, from our own figure; no outside model, picture or Floyo use. Details in `BLENDER-LIBRARY.md` |
| Stage C2a (6 December 2026) | Two new poses, rendered under the same lock `58a929fcc820` (scripts and reference pictures unchanged), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes: `chest` (two frames) and `thigh` (two). Checkpoint 7 in `frames-library.json`; 822 rows, 19,728 pictures, 4.32 MB. All our own work, from our own figure; no outside model, picture or Floyo use. Details in `BLENDER-LIBRARY.md` |
| Stage C2b (6 December 2026) | Two new poses, rendered under the same lock `58a929fcc820` (scripts and reference pictures unchanged), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes: `throw` (three frames) and `throwrun` (six). Checkpoint 8 in `frames-library.json`; 876 rows, 21,024 pictures, 4.65 MB. All our own work, from our own figure; no outside model, picture or Floyo use. Details in `BLENDER-LIBRARY.md` |
| Stage C2c (7 December 2026) | Four new poses, rendered under the same lock `58a929fcc820` (scripts and reference pictures unchanged), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes: `chip` (three frames), `glance` (three), `divehead` (three) and `bicycle` (four). Checkpoint 9 in `frames-library.json`; 954 rows, 22,896 pictures, 5.09 MB. All our own work, from our own figure; no outside model, picture or Floyo use. Details in `BLENDER-LIBRARY.md` |
| Stage C2d (7 December 2026) | Five new poses, rendered under the same lock `58a929fcc820` (scripts and reference pictures unchanged), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes: `punch` (three frames), `tip` (three), `smother` (three), `scramble` (two) and `highfive` (two). Checkpoint 10 in `frames-library.json`; 1,032 rows, 8,256 pictures a size, 5.62 MB. All our own work, from our own figure; no outside model, picture or Floyo use. Details in `BLENDER-LIBRARY.md` |
| Stage Q, Q-b1's second iteration (12 December 2026) | A prototype of five new poses, the longer strides John chose (option B) and the stop from a walk: `qwalk`, `qjog`, `qrun` (twelve frames each), `qsprint` (ten) and `qstop` (four), rendered under the same lock `58a929fcc820` (scripts unchanged; the reference rows identical but for one pixel of sampling noise in the standing row, as at D-a), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes: 2,400 pictures a size, added beside the existing ones, which are kept pixel for pixel. 11,000 pictures a size, 7.45 MB. Made entirely by our own Blender figure and scripts; no image model, no outside artwork. `BLENDER-LIBRARY.md` |
| Stage Q, the closeout of Q-b1 (13 December 2026) | The full set of longer strides John approved, rendered under the same lock `58a929fcc820` (scripts unchanged; the reference rows identical but for the one pixel of the standing row recorded at D-a): the longer trot `qtrot` (twelve frames), the longer sprint start `qaccel` (eight), walking and jogging with the ball in the hands `qcarry` and `qcarryjog` (twelve each) and a long throw's run-up `qthrowrun` (twelve), in the three hairstyles, outfield and goalkeeper, eight headings, three sizes, and the linesman's run at a jog and at a run, `flagjog` and `flagqrun` (twelve each, the referee's figure): 2,880 pictures a size. Six poses they replace were moved out of the game's sheets, pixel for pixel, into an archive that no build reads (`assets/matchday/archive/D`: `stride`, `accel`, `sprint`, `carrywalk`, `throwrun`, `flagrun`; 2,112 pictures a size, 1.38 MB). The game's sheets: 11,768 pictures a size, 8.14 MB (from 11,000 and 7.45 MB). A comparison library (the two together, 13,880 pictures a size) is made on demand for a separate comparison build and is not committed. Made entirely by our own Blender figure and scripts; no image model, no outside asset, no licence to note. `BLENDER-LIBRARY.md`, the closeout's entry. |
| Stage Q, the artwork review (15 December 2026) | The linesman's 35 flag rows (`flagidle`, `flagup`, `flagpoint`, `flagside`, `flagwave`, `flagjog`, `flagqrun`; 280 pictures a size) made again under the same lock `58a929fcc820` (scripts unchanged) with a pole 6.3 cm across running from his hand to its tip and the whole cloth, on John's choice of 15 December 2026, 11:41. The man is kept from the pictures replaced wherever the change to the flag did not reach; every other picture is unchanged. The rows as they were are kept pixel for pixel in `assets/matchday/archive/D-flag` (three sheets, 35 rows each; no build reads it). Still 1,471 rows, 11,768 pictures a size; the sheets are 8.14 MB. All our own work, from our own figure; no outside model, picture or Floyo use. Details in `BLENDER-LIBRARY.md` and `ARTWORK-FLAG-CLOSEOUT.md` **Approved by John, 15 December 2026, 14:21**, at commit `39797fd`. |
| From here on | Every new player, goalkeeper and referee animation (Stage B onwards) is made this way and is added to this section at its checkpoint, with the lock it was rendered under. Environmental artwork made through Floyo continues to be recorded in sections 4 to 7 |

