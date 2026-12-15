# Stage Q: the artwork review (14 December 2026)

John brought the artwork review forward on 14 December 2026 (16:56): "Once the closeout is recorded, bring forward the artwork review so we can finish the graphics first. Please set out what's still open in the artwork backlog, what you recommend fixing now, and what can wait for the final sweep. Include the linesman sprites in that list."

This is that list. **Nothing here has been made or changed, and nothing will be until you have agreed its scope.** The model, the proportions, the style and the render settings of the Blender player library are locked (`58a929fcc820`) and no proposal here touches them.

**Closed by John on 15 December 2026 (14:21):** "I'm happy to formally close the artwork review. The striped shirt, smallest-size boots and main stand figures remain scheduled for the Q-d final sweep, as previously agreed. There is no further artwork work required at this stage." The flag correction (item 1) is approved at commit `39797fd`, build `1.8.0-matchday-qb4c`; the thirteen edge-on pictures it leaves are recorded in `ARTWORK-FLAG-CLOSEOUT.md`, section 4, and stay as they are. No further flag artwork is authorised.

**John's decisions (15 December 2026, 09:35).** "Do the linesman's flag now, with the sample first. Please show the current flag alongside the candidate poles at all three sizes. I particularly want to see the flag down and on the move at actual phone size, plus a before-and-after of the raised flag in the disallowed-goal cut. Once I've chosen the pole, replace the 35 rows, archive the originals, and rerun the flag audit and regression. The aim is a visible pole and complete cloth at every size, with the raised flag keeping the look we already approved." "Leave the striped shirt, smallest-size boots and main stand figures for the Q-d visual sweep. I'll watch a striped team from both flanks on the Galaxy and decide whether the difference is noticeable enough in motion to justify reopening the locked pattern layer. Close the hoops check, the old painted-library issues and the audit readings as proposed. Camera approach B stays parked."

| Item | Decision |
|---|---|
| 1. The linesman's flag | **Replaced on 15 December 2026** on John's choice of 11:41 (the 6.3 cm pole at all three sizes, from his hand to its tip; the raised flag upright): build `1.8.0-matchday-qb4c`, `ARTWORK-FLAG-CLOSEOUT.md`. Before that: **now, sample first.** The sample is `ARTWORK-FLAG-SAMPLE.md`, delivered 15 December; it waits for his choice of pole. It also reports something this review missed: the pole has stood upright in every picture since Stage D instead of running from his hand, which shows when the flag is held out |
| 2. Boots that do not show at the smallest size | The Q-d visual sweep |
| 3. The striped shirt seen side on | The Q-d visual sweep. John will watch a striped team from both flanks on the Galaxy and decide whether the difference is noticeable enough in motion to justify reopening the locked pattern layer |
| 5. The main stand's people a little larger | The Q-d visual sweep |
| 4. Hoops along a body laid out (the check) | Closed |
| 6. The painted library's faults | Closed |
| 7. The library audit's recorded readings | Closed |
| 8. The surroundings that camera approach B would need | Approach B stays parked |

## 0. In short

* **One piece of work I recommend doing now: the linesman's flag pictures** (item 1, V13 / Q10; all 35 rows, as you asked). It is the only open artwork fault that is seen in ordinary play on every device, its cure is known and small, and the linesman is now the subject of a camera cut. I propose it in two steps: a sample of the flag for your eye first, then the 35 rows.
* **Three things to leave for the final sweep** (items 2, 3 and 5): boots that do not show from behind at the smallest picture size, a striped shirt's two flanks not matching, and the main stand's people being a little larger than their neighbours. Each is small on the screen, each has been in the game since the artwork it belongs to was approved, and each would cost far more to cure than the linesman. They are best judged on your Galaxy during the sweep. **One of them is more than the backlog said:** the striped shirt is lopsided at every size, not only the smallest (item 3). I still recommend leaving it, but it is yours to weigh.
* **Three things to close** (items 4, 6 and 7): hoops running along a body that is laid out (checked: it does not happen in the Blender pictures), the painted library's old faults (those pictures are no longer in the game), and the library audit's recorded readings (they are not faults).
* **Parked, by your decision of today:** camera approach B and the artwork it would need (item 8, V18 / Q11).
* **Something I missed, and say plainly:** the Q-a triage sent three of these items (2, 3 and 4) and one camera figure to Q-b4, and my Q-b4 report did not cover them. They are covered here; the camera figure is recorded for the final sweep (section 6).

## 1. Everything still open, in one table

"Size" is the picture size in pixels a metre: 24 is a desktop's close view; 16 is a phone's close view and a desktop's wide view; 12 is a phone's wide view only.

| # | What | Recorded in | What you see | How much of it | The cure, and its size | My recommendation |
|---|---|---|---|---|---|---|
| 1 | **The linesman's flag.** The pole is missing in some pictures, so the cloth sits beside his hand; and the far edge of the cloth is cut straight in others | `STAGE-Q-BACKLOG.md` Q10 / V13; `MATCHDAY-STAGE-Q-B4.md`, section 5; `tools/reference/qb4-flag-audit.txt` | A linesman standing with his flag down, facing the pitch, has the cloth's far edge cut: every time he is in view standing. The pole is missing mostly on a phone's wide view. The raised flag of the new cut is whole | Of 280 flag pictures a size: no pole in 1 at 24, 10 at 16 and 67 at 12; cloth cut in 69 at every size | Render the 35 flag rows again through the locked pipeline with a pole that survives at the small sizes and a cell that holds the whole cloth. Small: the linesman's pictures only, no new poses | **Do now** (section 2) |
| 2 | **Boots that do not show at the smallest size.** A boot that is under a pixel leaves the leg ending in sock | The Blender library's audit (`tools/reference/blender-library-audit.json`); the Q-a triage | Nothing I can make out, even enlarged nine times (the picture sheet, part A): the leg ends in the dark outline whether or not a boot pixel survives. A boot at this size is one or two pixels | 310 of 11,768 pictures at 12 (2.6%), 30 at 16, 9 at 24. At 12, three quarters are a man seen from behind (166 from directly behind) | It would mean making the smallest pictures differently (a larger boot at that size), which is every picture at 12 rendered again: large, and a change to an approved look | **Final sweep:** look for it on the Galaxy; I expect you will not find it |
| 3 | **A striped shirt seen side on.** The two flanks differ: from the man's left the shirt is mostly its second colour, from his right it is about half and half | The same audit; the Q-a triage | From in front and from behind the stripes are even. From his left, about seven tenths of the shirt is the second colour; from his right, about half (the picture sheet, part B, and `artwork-review-stripes.png`). **It is so at every size, not only the smallest:** the triage's wording undersold it | The audit records 15 pictures at 12, where the share passes its band of a fifth to four fifths (in the run, the walk, the scramble and one volley), and 2 at 24. The lopsidedness itself is in the side-on pictures generally: two headings of the eight | The stripes are laid across the trunk by the locked model's pattern pass. To make the flanks match, that pass would change and the pattern layer of every picture would be rendered again: a change to the locked model, for your approval, and the whole library's patterns. Large | **Final sweep:** look at a striped side from the flank on the Galaxy. I would leave it unless it bothers you; it has been so since you approved the library on 4 December |
| 4 | **Hoops running along a body laid out** (a slide, a dive). A fault of the painted library, sent by the triage to be checked in the Blender pictures | `ARTWORK-BACKLOG.md` (3 December); the Q-a triage | Nothing wrong. In the Blender pictures the hoops run round the body whichever way it lies (the picture sheet, part C, and `artwork-review-hoops-check.png`) | Checked by eye in every laid-out pose of an outfield player, from three sides at size 24: the slide, getting up, the diving header, the overhead kick, the knee slide, the lunge and the scramble (36 pictures). The audit's 18 "hoops" readings are a diving or scrambling man seen from the head end, where the trunk is hidden | None needed | **Close** |
| 5 | **The main stand's people are a little larger** than the people of the corners and the other three stands | `ARTWORK-BACKLOG.md`, E; `MATCHDAY-STAGE-A2.md`, section 14.3 | At the join of the main stand and a corner, the heads are a little bigger on the stand's side. You saw this join before you chose the painting (2 December) | One painting, the largest in the ground | Paint the main stand again from its Blender render, several trials a round, your choice from them, as on 2 December. Medium, through Floyo, and the result is a matter of taste | **Final sweep.** I would not reopen it unless it catches your eye in the release candidate |
| 6 | **The painted library's faults** (heads facing the wrong way, hairstyle shapes, the goalkeepers' one hairstyle: A, B and D of `ARTWORK-BACKLOG.md`) | `ARTWORK-BACKLOG.md` | Nothing: the game draws the Blender pictures, and a build of them alone carries no painted player | 0 pictures in the game | None. Your decision of 3 December: no further corrections to the painted library where the Blender library resolves the issue | **Close** |
| 7 | **The library audit's recorded readings.** The audit holds 3,335 readings against 35,304 pictures, each of a kind recorded and accepted when its pictures were approved | `tools/reference/blender-library-audit.json`; `BLENDER-LIBRARY.md` | Nothing wrong. They are the audit comparing a man lying, diving, airborne or with his arms over his head with a standing man: less shirt showing, a hand hidden behind the body, the flag's pole read as a glove, eyes hidden by an arm | Each kind was looked at and accepted as understood when its pictures were approved. Apart from items 1, 2 and 3, I know of none that shows as a fault | None. The baseline exists so that anything new is caught: the audit fails on any reading not already in it | **Close** as a review item; the audit stays |
| 8 | **The surroundings behind the near terrace and the right-hand end,** which camera approach B would need | Q11 / V18; `MATCHDAY-STAGE-Q-B4.md`, section 6 | Nothing today: approach B is not used | About a thousand square metres of surroundings at three sizes, if it were ever wanted | New painted artwork | **Parked** (your decision of 14 December) |

## 2. Recommended now: the linesman's flag pictures

### 2.1 What is wrong, exactly

Both faults are in how the flag is rendered, not in the game and not in the model of the man.

* **The pole** is modelled 2.6 cm thick. That is 0.6 of a pixel at size 24, 0.4 at 16 and 0.3 at 12, so the smaller the picture the more often no pixel of it survives.
* **The cloth.** Each picture's cell is grown to hold one far corner of the cloth and not the other. In four headings the cloth reaches the edge of its cell and is cut straight there: all the pictures with the flag held down (standing, side-stepping, jogging) in those headings, and the raised flag in one heading he is never drawn in.

### 2.2 The scope: 35 rows, and nothing else

Every picture of the linesman with his flag, at the three sizes: 280 pictures a size, 840 in all.

| Pose | Frames | What it is |
|---|---|---|
| `flagidle` | 1 | standing, flag down |
| `flagup` | 1 | flag raised (the picture of the new cut) |
| `flagpoint` | 3 | flag held out across the pitch, high, level or low |
| `flagside` | 4 | side-stepping along the line |
| `flagwave` | 2 | flag raised and waved to call the referee |
| `flagjog` | 12 | jogging along the line, flag down |
| `flagqrun` | 12 | running along the line, flag down |

**What changes:** the pole's thickness in the render, and the size of the cell each of these pictures is rendered into. **What does not:** the man (the referee's figure of the locked model), his poses, his colours, the flag's size and shape, every other picture in the library (checked pixel for pixel when the sheets are written, as at every addition), the four locked scripts, and the game's code, none of which changes: the game reads each picture's size from the sheet's index, as it does today for the pictures rendered in wide cells.

The raised flag you approved in the cut ("The raised flag in the new cut looks right") would be rendered again with the rest, so that every flag has the same pole. Its cloth and its pose would be the same; I would show it before and after.

### 2.3 Two steps, so that you choose the look before anything is replaced

1. **A sample for your eye.** Three or four of the flag pictures (standing flag down, flag raised, one frame of the run, the flag held out), rendered with two or three candidate poles, shown at the three sizes, actual size and enlarged, beside what is there now. The question is how thick the pole should be at each size: thick enough to survive at 12, without looking like a broom handle at 24. One way is the same slightly thicker pole at every size; another is a pole that is thicker only at the two smaller sizes. Nothing in the game changes at this step.
2. **The 35 rows,** rendered with the pole you choose and the grown cell, and put into the three sheets in place of the present ones. The present flag pictures go to the archive folder outside every build (`assets/matchday/archive/D`), as the superseded strides did at the Q-b1 closeout, so that the earlier builds can still be made. Then:
   * the flag audit again (`tools/qb4-flag-audit.py`): the aim is no missing pole and no cut cloth, at every size;
   * the library audit against its baseline, and the lock check;
   * the camera cut's own checks (`test-cuts.js`), which look for the top of the flag in the picture;
   * before-and-after pictures of all seven poses and of the cut on a phone and a desktop;
   * a full regression, with `test-style.js` among the timed suites, and the performance readings.

### 2.4 What it costs

* By the rate of the last renders (2,400 pictures in 58 minutes) the 35 rows take about seven minutes a pass. With the sample, and a pass for each pole if the sizes differ, that is well under an hour of rendering, plus the checks and one full regression.
* The game file changes very little (840 small pictures replaced by 840 slightly wider ones). Nothing is added to what a match builds or draws; I would report the readings all the same.
* It cannot sit behind a switch on the Development card: the sheets are the sheets. The comparison is the before-and-after pictures, and the Q-b4 closing build, which stays as it is.

### 2.5 Why now rather than at the final sweep

It is the one open artwork fault you can see in ordinary play without looking for it: a linesman standing in view with his flag down has a cut cloth on every device, and on a phone's wide view the pole is missing in a quarter of his pictures. You asked for the graphics to be finished first. And it is cheap. Left to Q-d it would reopen the sheets after the release candidate's testing had begun.

## 3. For the final sweep: items 2, 3 and 5

These three have the same shape: small on the screen, in the game since their artwork was approved, and expensive to cure because the cure is not a few pictures but a rule that every picture follows.

**Item 2, boots at the smallest size.** The smallest pictures (12 pixels a metre) are drawn only on a phone's wide view. A man there is about twenty pixels tall and his boot one or two. In 310 of the 11,768 pictures at that size no boot pixel survives, three quarters of them a man seen from behind: four of the twelve frames of the walk seen from directly behind, the frames of stopping, the strike of a kick, the diving header, and so on. Part A of the picture sheet shows the walk with and without its boot pixels, enlarged nine times: I cannot tell them apart, because the leg ends in the dark outline either way. The library has grown since the triage counted 102; each addition was approved with its readings.

**Item 3, a striped shirt seen side on.** This is the one I want you to look at properly, because the backlog called it "two striped shirts at the smallest size" and it is more general than that. The model lays the stripes across the trunk so that the man's right flank falls in a band of the shirt's colour and his left flank in a band of the second colour. From in front and behind that is invisible: the stripes are even. From the side it shows: from his left the shirt is about seven tenths second colour (73% standing and 66 to 72% running at size 24, by my count, which includes the collar and cuffs), and from his right about half (44 to 51%). At the smallest size a few pictures pass four fifths, and those are the 15 the audit records. `artwork-review-stripes.png` shows a striped man standing and running from four sides at the largest and smallest sizes.

How much it matters in play is a judgement for your eye: a striped side seen from one flank reads a little whiter than from the other. It has not come up in ten days of previews. Hoops and quarters are not affected.

The cure would be to move the bands so that a stripe sits on the centre line and the two flanks match. That is a change to the locked model's pattern pass, so it needs your approval as the heel and the gloves did, and then the pattern layer of every picture in the library is rendered again (only that layer: no outline, colour or shading would move, and that can be proved pixel by pixel). By the rate of the last renders (2,400 pictures in 58 minutes) the library's 11,768 pictures would take about five hours on this machine, and then a full round of the library's checks. I recommend leaving it for the final sweep, and deciding there with a striped side in front of you. If you would rather settle it now, I would first measure how long the render takes and show you one striped man both ways before anything is replaced.

**Item 5, the main stand's people.** As recorded on 2 December: the people of the painting you chose are a little larger than those of the corners and the other three stands, and of the three trials on that seed it had the smallest. A cure is another round of paintings through Floyo and another choice. I would only reopen it if it catches your eye in the release candidate.

## 4. To close: items 4, 6 and 7

**Item 4, hoops on a body laid out.** In the painted library the hoops of a hooped shirt ran along a body lying on the ground or in the air, because they were measured from the ground. The Blender figure measures them on the trunk, and the triage asked for that to be checked in the pictures. It holds: in all seven laid-out poses of an outfield player, from three sides, the hoops go round the body (`artwork-review-hoops-check.png`; part C of the sheet shows the slide and the diving header at the three sizes). Goalkeepers' shirts are plain. Nothing to do.

**Item 6, the painted library's faults.** Heads facing the wrong way (A), hairstyle shapes (B) and the goalkeepers' single hairstyle (D) are faults of the painted players. The game has drawn the Blender players since 4 December, a build of them carries no painted player at all, and the library's audit finds none of the three in them. `ARTWORK-BACKLOG.md` stays as the painted library's record.

**Item 7, the audit's recorded readings.** The Blender library's audit compares every picture with a standing man and records what differs: 3,335 readings over the 35,304 pictures of the three sizes. They are what you would expect of a man diving, lying, airborne or with his arms raised (less shirt and more sock showing, 988; a head that reads larger or smaller with an arm beside it, 383; an eye count that differs because an arm or the ball is in front of the face, 314; a goalkeeper's glove hidden behind his body, 354), the linesman's pole read as a glove (759), the boots of item 2 (349), the patterns of items 3 and 4 (35), and a few smaller kinds (153). Each kind was explained when its pictures were approved, and the record exists so that the audit fails on anything new. It is not a list of faults, and I propose it is not carried as an open artwork item.

## 5. Not artwork faults: recorded for Milestone 5, not for now

These are in `ARTWORK-MANIFEST.md`, section 8, and belong to commercial release preparation, which you have said comes after acceptance. They are listed so that the artwork's open points are all in one place.

* Floyo's own terms for commercial use of outputs, and the second check of each model against Floyo's list of models verified for commercial use.
* What a store asks about art made with AI tools (the manifest is written so that the answer can be taken from it).
* Where the art archives are kept for good (`ART-PIPELINE-ARCHIVES.md`).

## 6. What I missed at Q-b4

The Q-a triage (`MATCHDAY-STAGE-Q-A.md`, section 4) gave Q-b4 four items that were not in the plan's own table for Q-b4, and my Q-b4 report covered only the plan's table:

* boots at the smallest size (item 2 here);
* striped shirts at the smallest size (item 3);
* hoops on a body laid out, to be checked in the Blender pictures (item 4);
* a camera figure: on a 360 px phone held upright, with both sides on Work it in, both posts were in view at 94.0% of shots against a limit of 95% when it was measured at tactics slice 3. It has not been measured since the Stage D camera. It is now recorded with the phone landscape exceptions for the final sweep (`STAGE-Q-BACKLOG.md`), with a fresh measurement to come first.

Nothing was lost by it, but you were told those items would be looked at in Q-b4 and they were not.

## 7. For your decision

1. **The linesman's flag (item 1):** do it now, in the two steps of section 2.3 (my recommendation); or leave it for the final sweep.
2. **If now, the pole:** I will bring you the sample first. Tell me if you would rather skip the sample and have me choose.
3. **The striped shirt (item 3):** leave it for the final sweep (my recommendation); or have me measure the render and show you one striped man both ways now.
4. **Items 2 and 5:** leave for the final sweep (my recommendation), or name either to look at now.
5. **Items 4, 6 and 7:** close them (my recommendation).

## 8. The pictures

* `artwork-review-pictures.png`: part A, boots from behind at the three sizes; part B, a striped shirt side on; part C, hoops on a body laid out. Each picture is as the game colours it, enlarged.
* `artwork-review-stripes.png`: a striped man standing and running from four sides, at the largest and smallest sizes.
* `artwork-review-hoops-check.png`: every laid-out pose in a hooped shirt, from three sides.
* `qb4-pictures-v13-flag.png` (sent with the Q-b4 report): the linesman's flag as it is now, seven examples at the three sizes.

The three new sheets are made straight from the game's own picture sheets by `tools/artwork-review-sheet.py`, in a kit's two colours with the pattern the sheet holds; the shading steps are the script's own approximation of the game's. They are not screenshots of a match.

Once you have decided, the artwork review is closed apart from whatever you authorise, and Q-b5 waits for your list of interface changes.
