# Milestone 4: the matchday experience

## Feasibility and implementation proposal

30 November 2026. **When written this was a proposal only: nothing was built, no branch existed and no code had been written.** It answers John's brief of the same day (`MATCHDAY-BRIEF.md`) and his two pictures. It was written from the approved Milestone 3 build (`milestone-3-ratings` at `747543d`, label `1.8.0-scouting2`), read and measured but not changed. It is kept as written, apart from this paragraph and the record of his decisions that follows.

> **John's decisions on this proposal (30 November 2026, 14:23). The roadmap is approved with the amendments below. Stage A1 only is authorised to begin; every other stage is approved in principle, subject to its own checkpoint.** "I'm happy with the overall approach and the proposed development stages." He is now considering a commercial release once the matchday experience is substantially improved.
>
> 1. **The stages: approved,** A1, A2, R, B, C1, C2, D and the study S, each with its own approval checkpoint. The three suggestions of section 10 are approved too: the development-only way to trigger rare incidents, the scorer's name held on the scoreboard, and sound for set pieces.
> 2. **Interface wording: approved.** "Expected goals (xG)" and "Pre-match projection"; the lengthy technical explanations off the gameplay screens and into How to play; the short "Rated in 11 of 12 appearances" only where the record is incomplete. "I want the game to use natural football terminology throughout, without changing any underlying calculations." The feedback function removed from all three places with its link and usage counter; the old version-history entry may stay.
> 3. **Menu defaults and hot-seat privacy: approved,** as section 3.3. Returning from a player's page keeps the tab. On the scout search seen by the next manager: "Please ensure this correction covers all manager-specific temporary interface data, rather than just changing which tab opens." To be tested with different scout searches, transfer filters, selected players, menu tabs and in-progress actions. "No manager should inadvertently inherit private information from another."
> 4. **Stadium corners and existing defects: approved.** All four corners rebuilt: "one coherent structure, with properly connected terraces, convincing crowd alignment, no visible holes or exposed undersides, and improved floodlight structures", in the existing style and with the existing cameras. The three code defects and the goalkeeper's cut-off head: yes. The foot-slip measure: yes. "Please don't reopen previously corrected defects unnecessarily." The stadium art uses the existing Option E workflow first; if R&D later finds a materially better route, repainting is a decision then, not automatic.
> 5. **The name over the ball: approved for Stage A2,** with the Names on and off setting, on by default. Manual identification stays. The label must not obstruct the football, flicker excessively or leave the edge of the screen. The penalty taker, free-kick taker and goalscorer are identified at the right moments.
> 6. **Penalties and free kicks: Option 2, the engine records them.** The match report identifies penalty and free-kick goals; watched and unwatched matches have the same record. Provisional rates: about 8% of goals from penalties, 3% from direct free kicks, 20% of penalties missed or saved, "provisional", with the measured distributions and historical benchmarks brought to him before final approval. His conditions: no change to official results, scorers, cards or injuries; no change to the random-number sequence; no assist for a penalty or direct free-kick goal; missed and saved penalties inside the recorded player and team shots; shots and shots on target shown never more than recorded (not every recorded shot need be shown); the viewer uses the official assist-maker; no dismissed player takes part in a later incident; a recorded penalty or free-kick goal is never shown as an open-play goal; a shoot-out always ends with the official winner and does not inflate match or season statistics. "The existing result remains authoritative."
> 7. **VAR: deferred. The referee consults his linesman instead,** with real tension: players protesting, the consultation, a short pause, the decision. Disallowed goals, disputed penalties and contentious disciplinary incidents are occasional. The simplified confrontations after serious fouls and official dismissals are approved.
> 8. **Visual R&D: approved with a longer shortlist.** Add Z-Image Turbo with Fun ControlNet Union 2.1 2602, if the workflow is available, and a Blender-only render as an independent control. Option E on Qwen Image 2512 stays the benchmark. He is particularly interested in depth combined with edge or flat-colour guidance on the existing model. Add a particularly difficult pose to the test set, such as a bicycle kick or a diving header. Judge on: anatomy and limb completeness; pose accuracy and silhouette overlap; head direction and hairstyle; foot, head and ball contact; consistency across a whole animation sequence; appearance at match size; fit with the existing art; FloTime, reroll rates and manual correction time; and the cost per accepted animation, not per generated image. **Check the commercial licence of every model, adapter and workflow considered;** his own research raised a possible licensing issue with Qwen Image 2.1, to be resolved before commercial use. **Cap for Stage R: 60 minutes of FloTime on his Personal Team and $10 of paid Partner Nodes;** more needs a recommendation and his approval. Keep the Blender source animations and rigs reusable for the longer-term 3D ambition. No full library until he has approved the R&D results.
> 9. **Stages C1 and C2: approved, with finishes named.** Bicycle and overhead kicks, diving headers, first-time volleys, chips over the goalkeeper, placed and powerful finishes, spectacular saves and reactions, building on what exists and not recreating it. The spectacular ones "relatively rare, so they remain exciting when they happen", with care for frequency, transitions and how they fit normal build-up. He wants moments that will be useful for trailers and marketing clips.
> 10. **Replays, cameras and sound: approved.** Replays skippable and not time-consuming. "A replay must never advance the match clock, alter the score or duplicate a recorded event." Existing speed controls and camera options stay. Good use of crowd noise, particularly at penalties, free kicks, near misses, disputed decisions and important goals.
> 11. **The rules switches: approved.** `?rules=1.7` and `?rules=1.8` keep their results and rules, not the old pictures; one match viewer only. Keep the previous reference measurements for comparison and document which visual baselines each stage updates and why. "The existing regression tests must continue to detect unintended changes. We shouldn't simply replace the expected results whenever something fails."
> 12. **Substitutions: a feasibility study only, after Stage B,** of all three models (planned changes, a half-time decision, changes during a match). No cosmetic substitutions; no commitment to a match-engine rewrite before the implications are understood. "No substitution implementation is authorised."
> 13. **A commercial release is being considered** on Steam, the Apple App Store and Google Play, with the browser version kept. To be preserved: one shared codebase; offline play; phone and desktop; exportable, portable saved games; efficient asset loading and rendering; compatibility with a possible Capacitor or Electron application. **Keep an artwork production manifest** recording the AI models, workflows and licences used. Advance notice only: no packaging or store preparation in this milestone.
> 14. **Branch and production: approved.** `milestone-4-matchday` from `747543d`. Preserved: live 1.7.0, `main`, the 1.8.0 candidate at `6baa8d0`, training at `37e642f`, Milestone 3 at `747543d`. No merge into `main`, deployment or release tag without his explicit approval. Regression safeguards, phone testing, offline previews and save compatibility as before; playable previews on his Galaxy, not recordings.
> 15. **Stage A1 is to begin, and only Stage A1:** the wording, the feedback removal, the menu defaults and the hot-seat privacy correction, with a playable preview and a regression report, stopping there for his review before Stage A2.
>
> What was built from these is in `MATCHDAY-STAGE-A1.md`. His brief is `MATCHDAY-BRIEF.md`.
>
> **Where the roadmap stands (4 December 2026).** Stage A1: approved 30 November. Stage A2: approved complete 2 December. **Stage R: closed 4 December.** It went further than section 5 proposed: the whole player library was made again from one Blender figure (D2), with no image model, and John made it the default player style for all development builds from that day, with the painted library kept in the repository as a historical reference and a fallback that can be built at any time. All new player, goalkeeper and referee animations in the stages that follow use Blender D2; Floyo stays in use for the stadium, the stands, the crowd and the boards. His preference for a commercial release is to carry the Blender player library alone (`COMMERCIAL-RELEASE-CHECKLIST.md`). The summary is `MATCHDAY-STAGE-R-FINAL-REPORT.md`; the workflow is `BLENDER-LIBRARY.md`. **Stage B: approved to begin after the closeout (4 December, 14:30),** and, on 4 December at 18:42, in four checkpoints each with its own approval: B1 the official match records (built 4 December; awaiting his review), B2 fouls and direct free kicks, B3 penalties, B4 penalty shoot-outs and final integration. Its record is `MATCHDAY-STAGE-B.md`. Section 6.2's Option 2 is what B1 built (the engine notes how each goal came), with one difference from that table: nothing is stored "one letter a goal"; each penalty and free kick is an event of its own, so that B2 to B4 need not extend it. There is a stop before Stage C1; the artwork section 6.4 names is now made in Blender, not painted. Stages C1, C2 and D follow as approved. The substitutions study stays after Stage B: "No substitution implementation is authorised."
>
> **Where the roadmap stands (9 December 2026, 14:43).** Stage S formally closed at `20a40d6` (`1.8.0-matchday3r`), S-d kept at `cc32e91`. The Stage D plan approved; D-a authorised and in hand. Remaining order: Stage D (D-a, D-b, D-c, each approved separately), Stage Q (a functional feature freeze), Milestone 5 (commercial release preparation), Milestone 6 (marketing and launch). S3 deferred; nothing beyond the agreed Stage D scope before release.
>
> **Earlier, 9 December 2026, 09:06.** Stage S functionality approved by John at 09:06; S-d preserved at `cc32e91`. The reload point corrected for his review (`MATCHDAY-STAGE-S-D-RELOAD.md`); the detailed Stage D plan written for his review (`MATCHDAY-STAGE-D-PLAN.md`). The order: close Stage S, Stage D, Stage Q, Milestone 5 (commercial release preparation), Milestone 6 (marketing and launch).
>
> **Earlier, 8 December 2026, night.** S-d built for John's review (`MATCHDAY-STAGE-S-D.md`, build `1.8.0-matchday3q`, with a playable preview file), and the final Stage S report (`MATCHDAY-STAGE-S-FINAL-REPORT.md`). Stage D and Stage Q are not started.
>
> **Earlier, 8 December 2026, 20:37.** S-c approved and closed by John (`3c8668e`, build `1.8.0-matchday3p`); S-d authorised. Stage D and Stage Q are not authorised.
>
> **Earlier that evening.** S-c, authorised by John at 15:17, was built for his review (`MATCHDAY-STAGE-S-C.md`, build `1.8.0-matchday3p`, with a playable preview file).
>
> **Where the roadmap stands (8 December 2026, afternoon).** S-b closed by John at 13:44: no late equaliser with the rules on, match fatigue 0.15, and the approved provisional balance baseline for the rules-on engine (`MATCHDAY-STAGE-S-B-CLOSEOUT.md`, section 9). Closing build `1.8.0-matchday3o`; the original S-b checkpoint `39c103a` is preserved. **S-c is not authorised;** no Stage D or Stage Q work.
>
> **Where the roadmap stands (8 December 2026).** S-b reviewed by John at 09:34 (checkpoint `39c103a`); a focused closeout on the late equaliser and match fatigue is measured and waits for his decision (`MATCHDAY-STAGE-S-B-CLOSEOUT.md`). S-c follows once he closes S-b. The order is unchanged: Stage S, Stage D, Stage Q, Milestone 5, Milestone 6.

> **Where the roadmap stands (7 December 2026, late).** S-a approved complete by John at 20:40 (checkpoint `d1ad24f`). **S-b, the computer managers and the balance, is built and waits for his review** (`MATCHDAY-STAGE-S-B.md`); S-c and S-d each need his approval. The order is unchanged: Stage S, Stage D, Stage Q, Milestone 5, Milestone 6.

> **Where the roadmap stands (7 December 2026, night).** John reviewed the Stage S plan at 17:22, took his ten decisions, approved option A for the C2 closeout (done: commits `d33e8c0` and `0b64efb`) and authorised S-a only. **S-a, the match engine underneath, is built and waits for his review** (`MATCHDAY-STAGE-S-A.md`); S-b, S-c and S-d each need his approval. The order is unchanged: Stage S, Stage D, Stage Q, Milestone 5, Milestone 6.

> **Where the roadmap stands (7 December 2026, evening). Stage C2: complete (approved by John at 16:00; commit `b53c081` and build `1.8.0-matchday3l` are the completed C2 visual checkpoint).** The detailed Stage S plan is written (`MATCHDAY-STAGE-S-PLAN.md`) and waits for his review; no substitution work is authorised until he approves it. At the same time John added **Stage Q: quality assurance, optimisation and final polish**, after Stage S and Stage D: performance (setup time towards 300 ms, 250 ms as a stretch, final targets set after S and D; frame rate, memory and caching, phone and desktop, long sessions, saving and loading, menus), a visual bug sweep from a dedicated backlog (`STAGE-Q-BACKLOG.md`), and release-candidate testing including his own playtesting. Stage Q is a functional feature freeze, and no Stage Q work is authorised at present. **The roadmap is now: 1. Stage S; 2. Stage D; 3. Stage Q; 4. Milestone 5, commercial release preparation; 5. Milestone 6, marketing and commercial launch.**

> **Where the roadmap stands (6 December 2026, night). Stage C1: complete (approved by John at 16:19; commit `4cc3eca`). Stage C2a: complete (approved by John at 18:55; commit `5434415`). Stage C2b: complete (approved at 22:17; commit `f75d910`). Stage C2c: complete (approved 7 December at 10:08; commit `359cba9`). Stage C2d: at its checkpoint, with the final C2 report, waiting for John's review.** John approved the four C2 checkpoints (C2a the ball and first touch; C2b throw-ins and long throws; C2c finishes, volleys, headers, diving headers and bicycle kicks; C2d goalkeeping, the two new goal celebrations and the C2 closeout), each with its own approval, and C2a only to begin; at 18:55 he approved C2a as complete and C2b to begin. C2a is in `MATCHDAY-STAGE-C2A.md`, C2b (throw-ins and long throws) in `MATCHDAY-STAGE-C2B.md`, C2c (finishes and headers) in `MATCHDAY-STAGE-C2C.md`, C2d (goalkeeping and celebrations) in `MATCHDAY-STAGE-C2D.md`, the whole of C2 in `MATCHDAY-STAGE-C2-REPORT.md`. Order after C2: the detailed Stage S plan, Stage S, Stage D, then commercial release preparation. No substitution work is authorised.
>
> **Where the roadmap stands (6 December 2026, evening). Stage C1: closeout done, waiting for John to close it.** At 15:02 John approved C1's visual direction subject to a focused closeout (more successful dribbles drawn, the movement-test thresholds explained, the limits kept). Done: `MATCHDAY-STAGE-C1.md`, section 8. The C2 checkpoints are proposed in `MATCHDAY-STAGE-C2-PROPOSAL.md`. Order unchanged: C1, C2, Stage S (planned and half-time substitutions, with fatigue), Stage D, then commercial release preparation.
>
> **Where the roadmap stands (6 December 2026). Stage C1: at its checkpoint, waiting for John's review.** On 6 December at 09:49 John approved Stage B as complete (commit `649f32b` is the completed Stage B checkpoint), approved planned and half-time substitutions (S1 and S2) as one milestone before the commercial release, deferred fully interactive substitutions (S3) indefinitely, set the order **C1, C2, Stage S (S1 and S2), Stage D**, and approved C1 to begin. C1 is built: men run with the ball and take men on, defenders jockey and step in, more running and sprinting with quicker starts, the ball touched ahead, six new Blender poses, and a movement review in the development build (`MATCHDAY-STAGE-C1.md`). **C2 does not begin until John has reviewed C1.** No substitution work is authorised until C2 is done and a detailed Stage S plan is approved. Nothing is merged, deployed or tagged.
>
> **Where the roadmap stands (5 December 2026, night). Stage B: closed.** B1 to B4 approved (B4 at 21:00, commit `8a3a37d`), with the goalkeeper's full-length dive and the ball carried in the hands added to the Blender library, and a closeout that paces a long sudden death (commit `649f32b`). The final report is `MATCHDAY-STAGE-B-FINAL-REPORT.md`. **Stage S, the substitutions feasibility study, is written** (`SUBSTITUTIONS-FEASIBILITY.md`) for John's review: it recommends planned and half-time substitutions (S1 and S2) as one gameplay milestone before the commercial release, after Stage C2, and fully interactive ones (S3) later. No substitution work is authorised. **Stage C1 does not begin** until John has reviewed the study and the next steps are agreed.
>
> **Stage A1 approved and Stage A2 authorised (30 November 2026, 16:59):** the extra-time line stays on those matches, the Squad panels keep returning to their default, and the Stage A2 art is paid for from his balance (he is told if a top-up is needed). His four answers are at the head of `MATCHDAY-STAGE-A1.md`; what was built is in `MATCHDAY-STAGE-A2.md`.

## The short version

**Everything in the brief can be done, with one exception that needs its own study.** Most of it is presentation only and cannot touch a result. Two parts need a small extra record from the engine if you want them to be honest everywhere. Genuine substitutions are a real change to how matches are decided and should be studied separately, as you said.

**What I recommend, in order:**

| Stage | What | Kind of change | Size |
|---|---|---|---|
| A1 | Interface wording, feedback button removed, menu defaults | Presentation only | Small |
| A2 | The stadium corners, the confirmed defects, and (my suggestion) the player's name over the ball | Presentation only | Medium |
| R | A limited visual R&D checkpoint: today's art route against newer ones, on six test paintings | No game change | Small |
| B | Fouls that lead somewhere: free kicks, penalties, the shoot-out shown, the referee | Presentation, plus one small record if you choose it | Large |
| C1 | Dribbling and beating a man | Presentation only | Large |
| C2 | Long throws, goalkeeping, first touch, ball movement, finishes, celebrations | Presentation only | Large |
| D | Offside and disallowed goals, linesmen, a referee's consultation, rare confrontations, camera and replays | Presentation only | Medium |
| S | Substitutions: a separate feasibility study, no code | Would be a gameplay change | Study only |

This is your order with three changes: Stage A is split so the quick interface work reaches you first; the art R&D runs before any new animation is painted; and the dribbling work, your highest priority in Stage C, gets a checkpoint of its own.

**Five things you should know before reading the detail:**

1. **Most of the defects in your list are already cured, and measured as cured today.** Gliding, kick-offs, corner arcs, the ball coming back off the boards and ball contact all pass on the approved build. The open ones are the stadium corners, the foul in the box, and the two backlogs. Section 1.4 has the table.
2. **The engine knows nothing about fouls, penalties, free kicks, offsides or throw-ins.** It decides the score, the scorers, the cards and the injuries, and the pictures invent the rest. That is why your picture shows a booking in the area and no penalty: the picture put the foul where the defender happened to stand.
3. **A penalty or free-kick goal must be one of the official goals.** The pictures can never add one. I recommend the engine notes, when the match is settled, which goals were penalties and free kicks, without changing any result. Section 6 gives both ways of doing it.
4. **VAR did not exist in 1991.** It began in 2018. I can build it, but a referee walking over to consult his linesman gives the same tension and belongs to the period. Your decision.
5. **The game would grow from about 7.3 MB to about 9 MB** if all the new animation is painted. Frame rate on the phone should not change.

The decisions I need from you are listed in section 15.

---

## 1. What I found in the build as it stands

### 1.1 How a match is decided and shown

The engine decides the whole match in one go, before anything is shown: the score, who scored and in which minute, who was booked or sent off and when, who was injured, the attendance, and for a level cup tie the extra-time goals or simply which side won on penalties. The result is saved. Only then does the match viewer build its pictures, from that record and from a seed of its own. It never reads the game's random numbers and cannot change a score. The viewer's own checks refuse to show a match whose goals do not equal the official score.

This rule is what makes the brief safe. It also sets its limits.

### 1.2 What the engine records, and what it does not

| Recorded today | Not recorded at all |
|---|---|
| Goals, scorers, minutes | Fouls |
| Yellow and red cards, minutes | Penalties awarded, scored or missed |
| Injuries (no minute) | Free kicks |
| Shots, shots on target, assists, ratings (Milestone 3) | Offsides, disallowed goals |
| Expected goals and the pre-match figure for each side | Throw-ins, corners |
| Extra time; for a shoot-out, only the winner | The kicks of a shoot-out |
| The two elevens and their plans | Substitutions, or a bench |

Three consequences:

* **The pictures do not read the Milestone 3 record.** The man shown making the final pass is not the recorded assist-maker, and the number of shots shown comes from the goals and cards, not from the recorded shots. You accepted that in Stage 2 and asked for it to be looked at again with the matchday work. This is that moment.
* **A shoot-out is not shown.** Today it is two lines of text. Only the winner is official, so the kicks can be shown freely as long as the right side wins.
* **There are no throw-ins in the pictures.** The ball never crosses a touchline. Long throws therefore need the ordinary throw-in first.

### 1.3 The animation library

* 27 poses in 58 frames, each in eight directions, three hairstyles and a goalkeeper set: 124 paintings, 5,568 player pictures at three sizes.
* Made by the Option E route: a Blender figure on the game's own skeleton, painted through Floyo from a depth map.
* The whole of the painted art is 4.1 MB on disk, of which the players are 2.3 MB and the stands, corners, boards and dugouts 1.4 MB. The game file is 7.3 MB.
* A new frame of animation costs about 40 KB in the game file for an outfield player (three hairstyles, three sizes) and about 13 KB for a goalkeeper.
* The scripts that built the Blender figures, stands and corners are in the repository, so new poses and new stadium pieces can be made the same way.

### 1.4 The status of every defect you listed

You asked me to verify and not assume. Each of these was checked on the approved build today.

| Item from the brief | Status | Evidence |
|---|---|---|
| Players gliding or floating | **Cured, as measured** | Over every one-second window of the sample matches, at every playback speed: gliding 0, frozen legs 0, running on the spot 0. If you still see it, I need one example; see section 4.3 |
| Animation transitions and foot contact | **Held by tests** | Smoothness and locomotion suites pass. Foot slip against the ground is not measured today; I propose adding that measure |
| Corners from the correct arc | **Cured** | Every corner in the samples: ball inside the quarter circle at the right flag, taker beside it, all four flags used |
| Shots hitting the boards and coming back into play | **Cured** | 1,728,000 samples: 237 spells with the ball out, none came back without a proper restart |
| Kick-offs before players are in their halves | **Cured** | Every kick-off: all in their own half but the taker, the other side outside the circle, the celebration finished |
| Goalposts, nets, celebrations | **No open defect** | Modelled goals with a bulging net, four celebrations. Nothing on either backlog |
| Ball contact in headers, tackles, catches, shots | **Cured** | 38,660 contacts in 20 matches: right player, right frame, right moment in 99 to 100% of each kind |
| Crowd and stands at different camera positions | **Open** | Your picture 2. Section 4.1 |
| A foul in the area and no penalty | **Open** | Your picture 1. Section 6 |
| A corner given and never taken | **Open, rare** | Matchday backlog A: about 1 corner in 450 |
| A goal kick and a tackle in the same second | **Open, rare** | Matchday backlog B: about 1 match in 1,900 |
| A shot off the woodwork with no rebound drawn | **Open, very rare** | Matchday backlog C: 1 in 10,045 |
| A corner taker drawn metres from the ball | **Open, rare** | Matchday backlog: once in 128 matches |
| Heads painted facing the wrong way | **Open** | Artwork backlog A: 7.6% of pictures, hard to see at match size |
| A keeper's head cut off in a parry | **Open** | Artwork backlog C: nearly half of all parries, about a second a match |
| The cropped hairstyle changing shape | **Open, minor** | Artwork backlog B |
| Goalkeepers have one hairstyle | **Open, minor** | Artwork backlog D |

### 1.5 Your two pictures

**Picture 1, the booking in the area.** A foul is only ever shown when the record has a card: the viewer has the booked player foul whoever has the ball, at the place where that player stands in his team's shape. A defender often stands inside his own area. Nothing in the viewer knows that a foul there means a penalty, and after the card play simply carries on: no free kick is ever shown, anywhere on the pitch.

**Picture 2, the corner of the ground.** The four stands are long painted pieces. The four corners are separate painted blocks placed between them. Looking at the corner blocks on their own, the faults are in how they were modelled, not in how they are placed:

* the floodlight tower is a plain grey box;
* the stepped underside and side walls of the terrace are left open, which is the grey striped structure you see;
* there are black holes at the base where nothing was modelled;
* the people stand in straight rows that do not continue the rows of the stands on either side;
* the far stand ends in a flat cut, so its cross-section shows above the corner.

---

## 2. The three kinds of change, and how each is kept safe

You asked me to keep these apart. Every item in this proposal is marked with one of them.

| Kind | What it may touch | How it is proved safe |
|---|---|---|
| **1. Presentation only** | The viewer, the screens, the artwork. Never the engine | The engine file is byte for byte the Milestone 3 one, checked by its fingerprint in the tests. Results, scorers, cards, injuries, statistics, saved games and the random-number sequence then cannot change |
| **2. A supplementary record** | The engine may write one extra note about a match already decided | Drawn from the separate stream that Milestone 3 used for shots and assists, so no random number of the game is used. Proved as in Milestone 3: whole games compared field by field with the previous engine, identical in everything but the named record. Off under the rules switches |
| **3. A gameplay change** | How results are decided | Its own proposal, its own balance measurements, your approval of the figures. Only substitutions fall here, and they are not in any stage below |

Everything in Stages A, C and D is kind 1. Stage B is kind 1, with one optional piece of kind 2.

---

## 3. Stage A1: interface polish

**Kind 1. Small. One checkpoint.** These are your items 1A to 1E. I found each of them in the build.

### 3.1 Wording

| Your item | Where it is | What I propose |
|---|---|---|
| "Estimates from the match simulation, not counted from individual passes and shots." | The week's results, the full-time screen and the match report: four places | Remove from all four. How to play keeps the explanation |
| "Chances worth" | Bars and lines on three screens | **"Expected goals (xG)"**, shortened to "xG" on the narrow bars. It is accurate: the figure is the number of goals a side's chances were worth on the day, and the score was drawn from it. One caveat for How to play: it is worked out for the side as a whole, not shot by shot |
| "Expected" | Match report | **"Pre-match projection"**, as you suggested. It is accurate: what each side's play was worth before kick-off, from the two elevens, the plans and the ground |
| The paragraph "Chances worth and Expected are in goals..." | Match report | Remove. Moved to How to play |
| The paragraph "Ratings run from 1 to 10..." | Match report | Remove. How to play already has a section on ratings; it takes the detail |
| "Ratings, shots and assists are recorded for 11 of his 12 appearances..." | Player page | Replace with a short line, shown only when the record is incomplete: **"Rated in 11 of 12 appearances"**. Nothing at all when every appearance is rated. The handling of older saves does not change |
| "Under each name, his ratings in the last five matches..." and what follows | Season statistics | Remove. Column headings stay as they are. Moved to How to play |

No calculation changes.

### 3.2 The feedback button

It is in three places, not one: the title screen, the Home screen and the end-of-season review. There is also a sentence on the What's new page pointing to it, and a usage counter for it. I propose removing all of them and the link. The old entry in the version history that mentions the button is history and I would leave it.

### 3.3 Menu defaults

**What happens today.** The game keeps one memory of the last-viewed tab for each menu, and it is never cleared: not when you leave a menu, and not when a hot-seat turn passes to the next manager.

**Something I found while checking this, and confirmed on a two-manager game:** the same memory holds the Scout tab's search settings and its last list of players. After the first manager ran a scout search and the turn passed, the second manager opened the Transfer Market, landed on the Scout tab, and had the first manager's list of players on his screen. That is a small hot-seat privacy gap in the build as it stands, not only a navigation annoyance. It is in the transfer scout, which is older than Milestone 3, so I expect it is in the live game too, though I have not checked that. I have not changed anything. The rule below cures it.

**Proposed rule,** as you described it:

* Entering a menu from the bar at the foot of the screen, or from another menu, opens its default.
* Moving between tabs inside a menu works as now.
* Coming Back from a player's page returns you to the tab you were on. That is returning, not entering.
* When a turn passes to another manager, everything is cleared.

**Proposed defaults:**

| Menu | Opens on |
|---|---|
| Transfer Market | For sale |
| Club | Money |
| Squad | Your league eleven, with the match plan and training panels as they open today |
| League table | Your own division |
| Fixtures and results | Your own division |
| Scout search | Empty settings, no list |
| Season statistics | This season, sorted by rating |
| Hall of fame | Its first tab |

In-progress actions are not affected: a bid being typed, a retraining question and the match queue are held separately from this memory, and the stage would test each.

### 3.4 Testing

A new navigation test (every menu, entering, tabbing, returning, turn change, one-manager and hot-seat). The match report and statistics tests updated for the new words. All other screens compared with the Milestone 3 build and shown unchanged. The engine fingerprint unchanged.

---

## 4. Stage A2: the stadium, the confirmed defects, and names

**Kind 1. Medium. One checkpoint, with pictures at phone size and a playable preview.**

### 4.1 The stadium corners

**Recommended: rebuild all four corners,** starting with the top-left one in your picture.

* **Geometry, in Blender:** a terrace that turns the corner, its rows continuing the rows of the stands on both sides at the same height and pitch; end walls and a proper front wall so no underside shows; a lattice floodlight pylon in place of the grey box; no holes.
* **The far stand's end:** closed with a wall and joined to the corner, so no cross-section shows.
* **The crowd:** painted from the same reference and at the same size as the stands' crowd, so the corner reads as part of one ground.
* **Painted through Floyo** by whichever route the R&D checkpoint selects, or by today's route if you want the corners before R&D finishes.
* **Checked** at all three sizes and from every camera position, with the goal-celebration crowd rise working across the join.

**What changes in the game:** four painted pieces replaced, and the few lines that place them. The isometric camera is not touched.

**A cheaper fallback,** if the repaint disappoints: extend the two stands to meet in a simple mitred join with the generated crowd. Plainer, but no exposed structure.

**Risks.** The painter has a habit of painting the ends of a stand short, which is where seams come from; the pieces would be modelled with overlap to allow for it. Seams between two separately painted crowds can show; using one crowd reference for both is the cure.

**Size.** Replaces pieces of about the same size. No growth.

### 4.2 Confirmed defects I recommend curing here

| Defect | Cure | Kind |
|---|---|---|
| A corner given at the end of a half and never taken | Do not award a corner that cannot be taken before the whistle | Code |
| A goal kick and a tackle in the same second | Give the booking's lead-in a pass to play first | Code |
| A corner taker drawn metres from the ball | Choose a taker who can really reach it | Code |
| A keeper's head and arms cut off in a parry | Re-render two reference sheets with a wider cell and repaint 8 paintings | Art, small |

**I would leave for later:** the woodwork with no rebound (1 in 10,045), the heads facing the wrong way (most of the library: only worth doing if R&D finds a route that fixes it cheaply), the cropped hairstyle and the goalkeepers' hairstyles.

**Note on baselines.** Curing the three code defects changes how ordinary matches are drawn, by a little, which is why the tactics milestone left them alone. The picture references are recorded again at this point. Section 12 explains.

### 4.3 Gliding and floating

By every measure we have this is cured. If you still see it on your Galaxy, two things could explain it, and neither is measured today:

* **Foot slip:** the legs cycle at one pace while the player's speed varies, so a foot can slide a little on the grass.
* **Height:** a figure drawn a pixel or two above its shadow.

I propose adding a foot-slip measure in this stage and curing what it finds by matching the leg cycle to the speed. That is code, not new art. If you can tell me a moment where you saw it, I will start there.

### 4.4 The name over the ball (my suggestion: move it here from Stage D)

It needs no artwork, it helps at once, and the set-piece work in Stage B can then name the taker for free.

* The name of the player in possession appears above him, small, and follows the ball as possession changes.
* It hides while the ball is in flight or loose, so it does not flicker between two names.
* At a goal it stays on the scorer for a moment. In Stage B the same label marks the penalty or free-kick taker.
* Tapping a player still shows his name as now.
* I would add one setting on the match screen, Names: on or off, on by default.

**Risk:** clutter on a 360-pixel phone when several players stand together. The label is drawn for one player only, above everything else, and would be tested for staying inside the picture.

---

## 5. Stage R: the visual R&D checkpoint

**No game change. Small. One checkpoint: a sheet of pictures, a table and a recommendation.**

**The benchmark** is Option E as shipped: Qwen Image 2512 with the Fun ControlNet Union, painted from a depth map only.

**The candidates.** I looked at Floyo's catalogue today. These are listed there now; I have not run any of them:

| Candidate | Why it might be better |
|---|---|
| The same model with a second control image beside the depth map (Blender's line or flat colour render), if the workflow allows it | A change of conditioning, not of model: the cheapest thing to try, and aimed at the head facing the wrong way |
| Qwen Image 2.1 character pose transfer | Takes a picture of the character as well as the pose, which goes at the two known weaknesses: the same player from frame to frame, and which way the head faces |
| MOSS-Image depth-guided restyling | A different model with the same depth control |
| An edit model given Blender's flat colour render to repaint (Qwen Image Edit, MiniMax H3 edit) | The render already shows the face and the hair, so the painter is not left to guess the head |

Models that are charged per picture through an outside service I would leave out unless you ask for one.

**The test set: six paintings.** Three that exist, so the result can be laid beside what is in the game: a run facing the camera, the parry with the cut-off head, and a cropped-hair run. Three new ones that the later stages need: a dribbling touch, a jump in a defensive wall, and a throw-in.

**Measured with the audits we already have,** against your priorities:

| Your priority | Measure |
|---|---|
| Correct anatomy and poses | Overlap with the game's skeleton (Option E: 0.85 on average) |
| The same player between frames | Colour and proportion drift between the two frames of a painting, and between paintings |
| Foot, head and ball contact | Feet against the feet line (Option E: 3.3 pixels), contact points |
| No missing limbs | The limb audit |
| Head the right way | The head-facing audit that produced the artwork backlog |
| Fits our style | Side by side at match size, for your eye |
| Phone performance | Unchanged by the route: the output is the same kind of sheet |
| Cost and rerolling | Rolls needed for an acceptable painting, seconds and Floyo credit for each |

**Then one new animation, in the game,** in a playable preview, so you judge it moving on your Galaxy and not as a sheet.

**Cost control.** Floyo only through your Personal Team, as always. I would work to a cap you set, and report what was spent. A full library is not generated at this checkpoint.

**The 3D ambition.** New poses are authored on the same Blender figure, so every animation made for this milestone is also a start on a 3D one. Nothing here commits us to it or is complicated by it.

---

## 6. Stage B: set pieces and continuity

**Large. Two checkpoints: free kicks first, then penalties and the shoot-out.**

### 6.1 What would be delivered

1. **A foul now leads to something.** Every foul is followed by its free kick. In midfield it is taken quickly. Near goal it is a set piece. Fouls that bring no card are shown for the first time; today a foul appears only with a booking.
2. **No foul in the area without a penalty.** A defender's foul inside his own area is drawn only when a penalty follows. Otherwise the foul is drawn outside it. That cures your picture 1.
3. **Direct free kicks:** the referee places the ball and paces out the wall, defenders line up, the keeper sets himself, the taker stands over it, runs up and strikes. The ball curls or dips; the wall jumps. Outcomes: goal, save, wide, over, post or bar, into the wall, and a rebound where there is time for one.
4. **Penalties:** the award, players leaving the area, the ball on the spot, the run-up, the keeper's dive, and a goal, a save, a miss or the woodwork, with a reaction after.
5. **The shoot-out, shown:** kick by kick, ending with the side the engine says won.
6. **The referee:** pointing to the spot, pacing the wall, the whistle before each kick.
7. **The pictures read the match record:** the recorded assist-maker plays the final pass, and the shots shown are taken by players who have a recorded shot.

### 6.2 Keeping it true to the result

The rules are simple and can be tested exhaustively:

* A penalty or free-kick **goal is one of the official goals**, scored by its official scorer in its official minute.
* A penalty or free kick that is **missed or saved changes nothing official**.
* **No card is invented.** A foul may be tied to an official booking when one falls close by. Most fouls, as in real football, bring no card.
* The score shown is counted from official goals only, as now.

**The one real choice: who decides which goals were penalties?**

| | Option 1: the viewer decides | Option 2: the engine notes it (recommended) |
|---|---|---|
| How | The viewer picks, from the match's own seed, which official goals to show as penalties and free kicks | When the match is settled the engine notes, for each goal, how it came: open play, penalty or direct free kick, and any penalty missed |
| Kind | 1, presentation only | 2, a supplementary record |
| Engine changed | No | Yes: one small note, no result changed, no game random number used |
| Saved game | Unchanged | One letter a goal in the stored match report |
| Match report | Cannot say "(pen)" | Says "(pen)" and "(free kick)" beside the scorer |
| A match you did not watch | Has no penalties anywhere | The same as a watched one |
| Consistency with assists | The viewer must avoid goals that have a recorded assist | The note is only ever given to goals with no assist |

I recommend Option 2 because a penalty that exists only if you happened to watch is not really part of the match. It follows exactly the pattern you approved for shots and assists in Milestone 3, and would come with the same kind of measurement report.

**The rates would be for your approval,** as the rating figures were. As a starting point from real football: about 8 goals in 100 from penalties, about 3 in 100 from direct free kicks, and about 1 penalty in 5 missed. That gives a penalty roughly one match in four. A missed penalty would be kept inside the side's recorded shots, so the report's figures still add up.

### 6.3 Which systems change

* **The viewer's script of the match:** new kinds of moment (free kick, wall, penalty award, penalty, shoot-out kick), and the booking code that places fouls.
* **Player positions at set pieces:** the wall at 9.15 metres, everyone outside the area and the arc at a penalty, the keeper on his line. These are the laws and each becomes a test.
* **Playback:** set pieces become highlights; the camera treats them as it treats corners.
* **Commentary lines and the event log.**
* **The engine and the match report,** only under Option 2.

### 6.4 Artwork

Small, because most of it exists: the run-up is the run, the strike is the shot, the dives and the referee's point are there. New: placing the ball, standing in a wall, jumping in a wall. About 5 frames, about 0.2 MB.

### 6.5 Risks and limits

* **Time.** A penalty needs about half a minute of match time before its goal. Where two official moments fall in the same minute there may be no room, and that goal would be shown from open play instead. The engine's note under Option 2 would be made with that in mind.
* **Twenty-two players in a small space** at a wall or a penalty. The crowding rules that work in open play need care here.
* **Matches get a little longer to watch,** by perhaps ten to fifteen seconds when there is a penalty. Skip and the speed buttons stay.
* **Baselines:** this stage redraws goal build-ups in many matches, on purpose.

### 6.6 Testing

A new set-piece test over thousands of matches: every penalty and free-kick goal on its official second with its official scorer; no foul in the area without a penalty; the laws' distances; the shoot-out won by the official winner; the score changing only at official goals. Under Option 2, the whole-game identity test against the Milestone 3 engine. The existing contact, restart, dead-ball and highlight suites extended to the new moments.

---

## 7. Stage C: richer football movement

**Kind 1. Large. Two checkpoints.** This is where the visual R&D matters most, because this is where most new animation is.

### 7.1 Stage C1: dribbling and beating a man

**Why it looks scripted today.** A player with the ball follows a planned path. The nearest defender closes to about a metre and a half and stays there. Nobody is ever "taken on": the ball changes hands only by a pass, a tackle or a shot.

**What would be delivered:**

* **The take-on,** a new kind of moment: the attacker runs at a defender, the defender backs off and jockeys, the attacker feints or cuts and bursts past, or is tackled, or is fouled (which now leads to a free kick).
* **The ball played ahead** while dribbling: touched forward and caught up with, not fixed to the feet.
* **Acceleration with the ball,** and sharper changes of direction for the man on it.
* **Midfielders taking on midfielders,** not only wingers against full-backs.
* **Natural ends:** the dribble flows into a pass, a cross or a shot.
* **Tied to how the side plays:** a side set to Short passing dribbles less than one set to Direct, in keeping with the tactics pictures you approved.

**Systems changed:** the script (the new moment and when it is chosen), the planner (the defender's jockeying and recovery run), the movement limits (a quicker cut for the carrier), and the ball's handling while controlled.

**Artwork:** a dribbling touch, a feint or sidestep, a turn, a defender's jockey, a beaten lunge. About 9 frames, about 0.4 MB.

**Risks.** "Less scripted" is a judgment of the eye, and the measures can only support it. That is why it has its own checkpoint. Sharper movement presses against the smoothness limits, which already have one accepted exception on acceleration.

### 7.2 Stage C2: the rest

| Item | What | New art |
|---|---|---|
| Throw-ins and long throws | The ball can now leave over the touchline. An ordinary throw, and near the area a long one with a run-up into a crowd of players: header, clearance or a chance | 3 frames |
| Goalkeeping | Tipping over the bar, a low smother at a forward's feet, a punch, and a reaction after a goal | 6 keeper frames |
| First touch | Chest and thigh control, a touch out of the feet | 2 frames |
| Ball movement | Bounces, skids and a ball that dies on landing. Code only | None |
| Finishes | A chip, a placed shot, a near-post flick. Mostly code and the existing strikes | 1 frame |
| Crossing and heading | A glancing header and a diving header, on the existing cross | 2 frames |
| Celebrations | Two more, so the same one is not seen every week | 4 frames |

About 18 frames, about 0.7 MB.

### 7.3 Testing for Stage C

The locomotion, smoothness and contact suites extended to every new pose; new measures for the take-on (the defender really is beaten: the attacker ends goal-side of him); the throw-in laws; the art audits on every new painting.

---

## 8. Stage D: drama and presentation

**Kind 1. Medium. One checkpoint, or two if you take the referee's consultation.**

### 8.1 Linesmen, offside and the disallowed goal

* **Two assistant referees,** who do not exist in the pictures today, running the lines with flags. They use the referee's figure with a flag: about 3 new frames.
* **The offside trap:** the back four step up together, a forward runs beyond them, the flag goes up, a free kick follows. Sides that press High would be shown doing it more often, which fits the tactics pictures.
* **The disallowed goal:** the ball goes in, the flag is up, the players react, and the score does not move.

**It can never add a goal.** The score is counted only from official goals. A disallowed goal is a different kind of moment with no goal in it, and the tests would prove over thousands of matches that the scoreboard, the goal flash and the commentary do not treat it as one.

### 8.2 VAR, or the referee consulting his linesman

I should be plain about this one. **The game is set in 1991 and VAR was first used in 2018.** It would be the one thing on the pitch that does not belong to the year on the box. Two ways to get the tension you are after:

| | The referee consults his linesman | VAR with a pitch-side monitor |
|---|---|---|
| Period | Belongs to 1991 | Does not |
| What is shown | Players surround the referee, he walks to the line, a word with the linesman, then the decision | The referee signals, walks to a monitor, players wait, then the decision |
| New art | Almost none beyond the linesmen | A monitor prop and a signal pose |
| Fits with | Offside and disallowed goals, which need the linesmen anyway | Stands alone |

**I recommend the first and deferring VAR.** Either way the rule is the same: a review can only end at what is official. A disputed goal stands if it is an official goal. A penalty is given only if the record has one. A red card stands if it is in the record. An "overturned" decision is always something that was never official: a disallowed goal, or a penalty appeal waved away. Rare by design: about one match in fifteen.

### 8.3 Confrontations

After a foul that brings an official red card or a second yellow: the two players square up, three or four team-mates arrive, the referee steps between them, and the official card is shown. No extra card is ever invented. About 2 new frames. Rare: it can only happen in a match that has such a card.

### 8.4 Camera and presentation

* **A goal replay:** the last few seconds again, slower, from the close camera. The match is already a recording that can be read at any moment, so this needs no new machinery and no art.
* **Big chances marked:** a crowd swell, a line of commentary, a slight tightening of the camera, so that a real chance feels different from a routine pass.
* **Better cuts between highlights.**
* **Positions at stoppages:** players walking back, not standing where the last move left them.

Your existing camera options all stay.

---

## 9. Substitutions: first findings, and a proposed study

**Kind 3. Not part of any stage above. No code.**

**What the architecture allows.** The match is decided in one draw, before it is watched, for every club at once. There is no bench and no passage of time inside a match. So a substitution made while watching cannot change anything, and you have ruled out a cosmetic one. Three models are possible:

| Model | How it works | What it costs |
|---|---|---|
| **S1. Planned changes** | Before the match you name substitutes and simple orders: "after an hour, bring on X for Y", "replace anyone injured". The engine plays the match in parts and applies them | Fits the present design: the result is still settled before viewing, and hot-seat works unchanged. The engine's match must be rewritten to run in parts |
| **S2. A half-time decision** | The match is played to half-time, shown, and you choose changes; then the second half is played | Breaks the rule that the viewer only shows a finished, saved result. A half-played match must live in the saved game. Two human managers in the same match must both decide. Every other club needs a rule |
| **S3. Changes at any moment** | A live match | A new match engine. Not recommended |

**Would a substitution have a genuine effect?** Yes, even though players do not tire within a match today:

* the eleven on the pitch changes, so the side's strength changes for the remaining minutes;
* fitness lost could follow minutes played, so resting a tired player for the last half-hour would matter the following week;
* a booked player taken off cannot be sent off;
* an injured player could be replaced, where today the side has no answer;
* appearances and mood: a squad player gets his minutes.

**What it would disturb.** Goals would be drawn in parts, so every result in the game would differ from today's for the same seed, even with no substitution made. Ratings, shots and assists would need minutes played. The tactics, training and scouting balance would all need measuring again. It would sit behind a rules switch like the others.

**Proposed study,** when you want it, and I would suggest after Stage B: a rules proposal for S1, an honest measurement of what it does to the approved balance, the screens it needs, how computer managers use it, the hot-seat flow, and what happens to old saved games. A report for your decision, no code.

---

## 10. Other improvements I would suggest

From your section 6, the ones I think are most noticeable for the least cost are already placed in the stages above: the goal replay, the marking of big chances, ball bounces, the keeper's variety, and the pictures reading the match record. Three more:

* **A way to see rare things on demand.** Development builds already have a screen that plays a friendly which does not count. I would extend it, in development builds only, to "show me a penalty", "a free kick", "a shoot-out", "an offside". Otherwise you could play twenty matches waiting to review one. Players would never see it.
* **The scorer's name held on the scoreboard** for a few seconds after a goal.
* **Sound for set pieces:** the hush and the roar. The game has a small sound module already.

---

## 11. Size, speed and the phone

| | Today | After all stages, estimated |
|---|---|---|
| The game file | 7.3 MB | About 8.8 to 9.2 MB |
| Of which new animation | | About 1.5 MB: Stage B 0.2, C1 0.4, C2 0.7, D 0.2 |
| Stadium corners | 4 pieces | 4 pieces of about the same size |
| Frame rate | Passes the phone speed probe | Unchanged: the work each frame is the same kind of drawing |
| Memory for player pictures | 2 to 4 MB a size | About a quarter more |
| Time to build a match before it plays | Under the existing limit | A little more script to build; held to the same limit |
| Length of a watched match | About a minute and a quarter at normal speed | Up to 15 seconds more when there is a penalty or a set free kick |

It is a one-off download, kept by the phone for offline play as now. If size ever mattered more than the close camera on a desktop, dropping the largest of the three picture sizes would save more than all of this adds. I do not recommend it.

---

## 12. Testing, and what happens to the picture baselines

**Results cannot move.** For every presentation-only stage the engine file is unchanged to the byte, and a test checks its fingerprint against the Milestone 3 one. That is stronger than any comparison of results.

**The pictures will move, on purpose.** The viewer draws a whole match from one script. Any new kind of moment changes what comes after it, so almost every match will look different after Stage A2. Three stored references then stop matching by design: the 198 reference frames, the fingerprint of the approved 1.8.0 pictures, and the identity test against the 1.7.1 pictures. I propose that each stage says in advance which references it will record again, and reports before and after on the standard measures, so a change is always a decision and never a surprise.

**One decision this forces.** The switches `?rules=1.7` and `?rules=1.8` would go on reproducing the old results exactly, but not the old pictures. Keeping the old pictures as well would mean carrying two copies of the viewer's script, which I do not recommend.

**Every stage keeps what has worked:** the 36 suites; the layout, keyboard and offline audits; saved games carried both ways across the older builds; the phone speed probe; the art audits for every new painting; a playable preview and pictures at phone size; no recordings or video.

---

## 13. Branch and production

* **A new branch, `milestone-4-matchday`,** made from `milestone-3-ratings` at its closing commit `747543d`. The name avoids the old `milestone-4` and `milestone-5` branches, which belong to the earlier isometric work and mean something else.
* **Build labels** `1.8.0-matchday1`, `-matchday2` and so on.
* **Nothing else moves:** live 1.7.0, `main`, the 1.8.0 candidate at `6baa8d0`, training at `37e642f` and Milestone 3 at `747543d`. No merge, deployment or tag without your word.
* The branch is not made until you approve a scope.

---

## 14. Include, simplify or defer

| | Recommendation |
|---|---|
| Interface wording, feedback, menu defaults | **Include,** first |
| Stadium corners, all four | **Include** |
| Three rare code defects, the keeper's cut-off head | **Include** |
| Name over the ball | **Include, early** |
| Visual R&D on six paintings | **Include,** before new animation |
| Free kicks, penalties, the shoot-out shown | **Include** |
| The engine noting penalties and free kicks | **Include** (Option 2) |
| The pictures reading assists and shots | **Include** |
| Dribbling and the take-on | **Include,** own checkpoint |
| Throw-ins and long throws | **Include** |
| Goalkeeping, first touch, bounces, finishes, celebrations | **Include** |
| Linesmen, offside, disallowed goals | **Include** |
| Referee consulting his linesman | **Include, as the simpler form of VAR** |
| VAR with a monitor | **Defer** |
| Confrontations | **Include, simplified:** only with an official red or second yellow |
| Goal replay, big chances marked | **Include** |
| Heads facing the wrong way, across the library | **Defer,** unless R&D finds a cheap cure |
| Goalkeepers' hairstyles, cropped hair | **Defer** |
| Substitutions | **Separate study** |

---

## 15. Decisions for you

1. **The stages and their order** (the table at the top), including the split of Stage A and the separate checkpoint for dribbling.
2. **The two labels:** "Expected goals (xG)" and "Pre-match projection".
3. **The menu defaults** in section 3.3.
4. **The corners:** rebuild all four, as recommended.
5. **The name over the ball:** move it forward to Stage A2, with an on and off setting.
6. **Penalties and free kicks:** Option 2, the engine notes them, or Option 1, the viewer decides. And whether the starting rates look right to you.
7. **VAR:** the referee consulting his linesman, VAR itself, or neither.
8. **The R&D checkpoint:** the four candidates, the six test paintings, and a Floyo spending cap.
9. **The rules switches:** that they keep the old results but not the old pictures.
10. **Substitutions:** whether you want the study, and when.
11. **The branch name,** `milestone-4-matchday`.

## 16. What happens next

Nothing, until you have read this. When you approve a scope I would make the branch and begin with Stage A1 alone, stopping at its checkpoint with a playable preview for your Galaxy, as before.
