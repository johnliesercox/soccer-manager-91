# Stage Q, the artwork review: the linesman's flag sample (15 December 2026)

**The sample is ready and nothing in the game has changed.** It shows the flag as it is now beside three candidate poles at all three picture sizes, the flag down and on the move at actual phone size, and the raised flag in the disallowed-goal cut before and after, taken from the game itself. Everything is on `milestone-4-matchday`; the game's sheets, source and builds are as they were at the closeout (`1.8.0-matchday-qb4b`).

**Decided (John, 15 December 2026, 11:41):** "Please go ahead with the 6.3 cm pole at all three sizes, pointing from the linesman's hand to the tip as designed. The raised flag should still be upright, as shown in the sample." **Done the same day: `ARTWORK-FLAG-CLOSEOUT.md`, build `1.8.0-matchday-qb4c`.** One figure in this note is corrected there: the middle column of section 3's audit table ("no pole joins his hand to the cloth") asked whether any of the cloth was joined. Asked of every piece of cloth, the 6.3 cm pole leaves 3, 8 and 2 pictures, not 0, 0 and 0, where a dot of cloth seen edge on sits beyond the pole's end (the game's sheets before: 18, 73 and 84); the other candidates read 4, 11 and 32 (4.2 cm) and 4, 8 and 2 (8.3 cm), so the choice between them is unchanged. The rest of this note is as it was written.

**Two things for you to decide, both in section 8:**

1. **The pole.** I recommend the **6.3 cm pole at every size**. It is the only candidate with a clean audit at all three sizes: a pole in every picture, the pole joining his hand to the cloth in every picture, and no cloth cut.
2. **Which way the pole points.** Making the sample I found that the pole has never pointed the way it was designed to. It has stood upright in every picture since Stage D. With the flag raised that is how it should be, so the raised flag you approved is right. With the flag held out across the pitch (after every offside flag, and at throw-ins) it is plainly wrong: an upright stick floats beyond his hand. The candidates in the sample are shown with that put right, and one sheet shows the two ways side by side. I recommend putting it right; it is your decision, and every candidate can be made either way.

---

## 1. What you asked for

John, 15 December 2026, 09:35:

> Do the linesman's flag now, with the sample first. Please show the current flag alongside the candidate poles at all three sizes. I particularly want to see the flag down and on the move at actual phone size, plus a before-and-after of the raised flag in the disallowed-goal cut. Once I've chosen the pole, replace the 35 rows, archive the originals, and rerun the flag audit and regression. The aim is a visible pole and complete cloth at every size, with the raised flag keeping the look we already approved.

> The next thing I'd like to see is the flag sample.

This note is the sample. It stops for your choice; nothing has been replaced.

## 2. What is in the sample

| File | What it shows |
|---|---|
| `flag-sample-size-24.png`, `-16.png`, `-12.png` | The current flag and the three candidate poles at one size each: ten pictures across (standing far side, near side and side on; jogging; running; side-stepping; raised far side and near side; held out far side and near side), a row for each pole. Each picture is enlarged, with its actual size beside it. 24 is a desktop's close view, 16 a phone's close view and a desktop's wide view, 12 a phone's wide view |
| `flag-sample-phone-actual-size.png` | The flag down, standing and on the move (four frames of the jog and of the run each way, and the side-step), at the two sizes a phone draws: at actual size, and enlarged three times |
| `flag-sample-on-the-move-16.gif`, `-12.gif` | The jog and the run playing, each way, at actual size and enlarged, the four poles side by side |
| `flag-sample-in-play-phone.png` | Thirteen moments from real matches on a phone stage, taken from the game built with each pole: the linesman standing, side-stepping, jogging and running with the flag down, then with it raised and held out. Part of the stage at actual size, and the linesman enlarged four times |
| `flag-sample-cut-phone.png` | **The before-and-after of the raised flag in the disallowed-goal cut on a phone** (Arsenal v Man Utd, the first goal disallowed for offside in the known world): the whole stage at actual size, now and with each pole |
| `flag-sample-cut-desktop.png` | The same cut on a desktop stage: now, and with the 6.3 cm pole |
| `flag-sample-in-play-desktop.png` | The cut with all four poles, and eleven moments in play on a desktop stage |
| `flag-sample-pole-direction.png` | Section 4's finding: the pole upright as it is drawn now, and from his hand to its tip as designed, in the poses where it shows, at all three sizes |

The size sheets, the phone sheet, the GIFs and the direction sheet are made from the sheets themselves, coloured by the game's own rule. The stills are screenshots of the game's stage, one picture pixel to one screen pixel, from builds made in a scratch copy with each candidate's sheets. The scratch copy built with the game's own sheets is the same file as the game's rules-on preview, byte for byte, so the "now" stills are the game as it is.

## 3. The candidates

The pole in the game is 2.6 cm across, about what a real flag stick is. That is 0.6 of a pixel at the largest size and 0.3 at the smallest, so it mostly leaves nothing. A line needs to be about a pixel wide to survive at a given size, so each candidate is the pole that is one pixel wide at one of the three sizes. All three have the whole cloth (every flag picture is now rendered in a wide cell, and the raised flag in a taller one).

| | Across at 24 | Across at 16 | Across at 12 |
|---|---|---|---|
| Now: 2.6 cm | 0.6 px | 0.4 px | 0.3 px |
| Pole 4.2 cm | 1.0 px | 0.7 px | 0.5 px |
| **Pole 6.3 cm** | 1.5 px | 1.0 px | 0.8 px |
| Pole 8.3 cm | 2.0 px | 1.3 px | 1.0 px |

**The flag audit** (`tools/flag-audit.py`; 35 rows, 8 headings, so 280 pictures at each size; the figures are for sizes 24 / 16 / 12; the record is `tools/reference/flag-sample-audit.txt`):

| | Pictures with no pole at all | Pictures where no pole joins his hand to the cloth | Pictures with the cloth cut |
|---|---|---|---|
| Now, in the game | 1 / 10 / 67 | 16 / 58 / 80 | 69 / 69 / 69 |
| Pole 4.2 cm | 0 / 0 / 1 | 0 / 2 / 30 | 0 / 0 / 0 |
| **Pole 6.3 cm** | **0 / 0 / 0** | **0 / 0 / 0** | **0 / 0 / 0** |
| Pole 8.3 cm | 0 / 0 / 0 | 0 / 2 / 0 | 0 / 0 / 0 |

The middle column is a new and sharper measure than the one I used at Q-b4. It leaves out the dark outline and asks whether pole pixels actually bridge from the man to the cloth. A cloth held on by the outline alone is what the eye reads as a flag with no pole.

**How they look.**

* **4.2 cm** is a fine, clean pole on a desktop's close view. On a phone it is too thin: at size 16 it breaks into dashes when held out, and at size 12 the raised flag still has no pole in one heading and the cloth floats in 30 pictures.
* **6.3 cm** is a pixel and a half on a desktop's close view (one or two pixels, never broken), exactly a pixel at a phone's close view, and still a whole one-pixel line at a phone's wide view.
* **8.3 cm** is the boldest. At a phone's wide view it reads much as 6.3 cm does. At the larger sizes it is two pixels wide in places and takes more of the cloth's edge, so the raised flag looks a little heavier than the one you approved.

**The raised flag keeps its look.** The pole runs up the edge of the cloth, so a thicker pole takes a little of that edge and nothing else. Over the eight raised-flag pictures at each size, with the 6.3 cm pole:

| Size | Cloth pixels as approved | Now pole | Lost | The man: pixels identical |
|---|---|---|---|---|
| 24 | 517 of 567 | 50 | 0 | 4,968 of 5,005 |
| 16 | 225 of 248 | 23 | 0 | 2,238 of 2,256 |
| 12 | 121 of 137 | 16 | 0 | 1,237 of 1,250 |

(4.2 cm keeps 545, 234 and 127 cloth pixels; 8.3 cm keeps 508, 211 and 117.)

## 4. What I found: the pole has been standing upright

**What it should do.** The flag was designed with the pole running from his hand to its tip: along his forearm when the flag is raised, waved or held out, and leaning a little forward of his hand when it is down. The cloth is fixed along the last 30 cm of that line.

**What it did.** The pole was drawn upright in every picture, with its middle at the middle of that line. The cloth was in the designed place, so pole and cloth did not always meet.

| Pose | Rows | Designed | As drawn since Stage D | Seen? |
|---|---|---|---|---|
| Raised | 1 | Upright (1.4 degrees off) | Upright | No difference: under a third of a pixel at the largest size |
| Down (standing, side-stepping, jogging, running) | 29 | Leaning 19 degrees forward from his hand | Upright, 9 cm in front of his hand at the top (2 px at 24, 1 px at 12) | Slightly: the pole does not start in his hand |
| Waved | 2 | Leaning about 22 degrees with his arm | Upright | Yes at 24 and 16: the pole stands beside his hand |
| Held out across the pitch | 3 | Along his arm, level, high or low | Upright, 28 cm beyond his hand, the cloth hanging off its middle | **Yes: a stick floating off his hand** |

**Where the game shows it.** The flag is held out for 2.7 match seconds after every offside flag, and at throw-ins. Over 40 matches' highlights on a desktop stage a linesman was well inside the picture holding his flag out in 88 of 33,222 frames looked at; on a phone stage, over 110 matches, in 16 of 94,750. `flag-sample-in-play-desktop.png` and `-phone.png` have real examples.

**The cause.** It is in my own wrapper, `tools/blender-library/officials_figure.py`, not in any locked script. The wrapper makes the pole upright, turns it to point from hand to tip, and hands it to the locked script's step that turns the whole figure to each heading. That step reads each object's position before Blender has worked the turn in, so the turn was lost. The cure is one line in the wrapper, behind an option (`SM91_FLAG_AIM=1`); without the option the script renders exactly as it did at Stage D, so the game's present pictures can still be made again.

**What it does to the audit.** With the pole upright, even a thick one leaves pictures where nothing joins his hand to the cloth: 9 / 16 / 12 with the 6.3 cm pole. Pointing from his hand, 0 / 0 / 0. So your aim, a visible pole at every size, is only fully met with the direction put right.

**This is mine to own.** I made the flag at Stage D and did not catch it, and the Q-b4 flag audit counted missing poles and cut cloth without asking whether the pole reached his hand. The sharper measure in section 3 would have found it, and is now part of the audit.

## 5. My recommendation

**The 6.3 cm pole at every size, pointing from his hand.**

* It is the only candidate that passes all three checks at all three sizes.
* It is one pole, rendered once and made into the three sizes like every other picture in the library.
* At phone size the raised flag keeps 225 of its 248 cloth pixels exactly as approved, and the rest are the pole.
* It is thicker than a real flag stick, as anything this small has to be to be seen at 12 pixels a metre.

If you would rather mix: each size can take its own pole. The sensible mixes are a finer pole on a desktop's close view (4.2 cm at size 24, also clean there) or a bolder one on a phone's wide view (8.3 cm at size 12, also clean there). I would not use 4.2 cm at the phone sizes or 8.3 cm at size 16.

## 6. How the man is kept

Replacing a picture wholesale with a new render would change the man slightly: a render made in a wider cell is sampled differently, and about one point in twenty of him comes out a shade different. So the replacement tool (`tools/blender-library/flag_sheets.py`) builds each new picture from three things: the picture in the game, the new render, and a yardstick render in the same cells with the flag exactly as it was at Stage D.

1. Beyond the old picture's cell, which is where the cloth was cut: the new render.
2. Inside it, wherever the new render is the same as the yardstick to the pixel (the change to the flag touched nothing there): **the old picture, untouched**.
3. Inside it, wherever the two renders differ (the new pole, the place the old pole stood, the pole's shadow): the new render.

The dark outline is then drawn round the result by the converter's own function.

With the 6.3 cm pole, of the man's 173,407 picture points over the 280 pictures at size 24, **171,806 (99.1%) are the approved pixels exactly**, counted from the sheets themselves; 554 are now under the pole, 959 changed, nearly all by a shade where the pole's shadow moved, and 88 at the old pole's edge went with it. At size 16 it is 77,028 of 77,665 (99.2%); at size 12, 43,287 of 43,801 (98.8%). The tool checks that no pixel changed that the rule does not account for (none did) and that no scrap of the old flag is left standing alone (none is). The other 11,488 pictures at each size are kept pixel for pixel and checked.

Two renders of the same thing are the same to within one picture point in ten thousand, which I checked by rendering two poses twice.

## 7. How often you will see the linesman at all

You asked particularly for the flag down and on the move at actual phone size, so I counted how often that is on screen. I looked through the highlights of the first 110 matches of the known world on a phone stage (366 by 411), every fifth of a match second outside the camera's cuts, and counted the frames with a linesman well inside the picture (30 pixels from the sides, 50 from the top, 10 from the bottom).

| | Phone, 110 matches, 94,750 frames | Desktop, 40 matches, 33,222 frames |
|---|---|---|
| Standing, flag down | 859 | 455 |
| Side-stepping | 76 | 77 |
| Jogging or running | **12** | 22 |
| Flag raised (outside the cut) | 32 | 45 |
| Flag held out | 16 | 88 |
| Flag waved | 3 | 3 |
| Any | 998 (1.1%) | 690 (2.1%) |

So on a phone the linesman is in the picture about one frame in a hundred, nearly always standing; jogging or running he was in view for 12 frames in 110 matches. The on-the-move pictures in the sample are therefore mostly from the sheets and the GIFs, with the five real moments I found shown in `flag-sample-in-play-phone.png`. Where he is on the move, the flag is largely hidden by his body or the boards and the candidates are hard to tell apart; the pole matters most standing, raised and held out. The cut is where the raised flag is really seen.

## 8. For your decision

1. **The pole:** 6.3 cm at every size (my recommendation), or 4.2 cm, or 8.3 cm, or a mix by size.
2. **The pole's direction:** from his hand to its tip as designed (my recommendation), or upright as it is drawn now.

## 9. What happens once you have chosen

The renders are made, so this is short work plus the regression:

1. Replace the 35 rows in the game's sheets with the chosen pole, and write the originals, unchanged, to an archive of their own.
2. Rerun the flag audit, the library audit and the lock check, and renew the library's checksum record.
3. Before-and-after pictures from the built game, including the cut.
4. A full regression with `test-style.js` among the timed suites, and the performance readings, with nothing else running.
5. A new build name, the commit and push to `milestone-4-matchday`, and the three playable files.

About two hours, most of it the regression.

## 10. Also done today

* **Q30, the camera suite.** `test-camera.js` now measures with the football at the game's default pace, as you decided. No limit is changed. One check fails in the open on the 360 px phone and is recorded as the known exception: 153 frames over the pan cap. **A correction to the figure I gave you:** the allowance is 0.2% of 75,294 frames, which is 150.6, so 150 whole frames pass. I rounded it up to 151 yesterday and you quoted that. The check itself is unchanged; it is 153 against 150. `CAM_PACE=1 node test-camera.js` is the suite as it was, and passes. The next full regression will therefore read 71 of 74, with three known exceptions: the setup stopwatch, Q25 and Q30.
* **Your other decisions of this morning** are recorded in `STAGE-Q-BACKLOG.md` (the closeout accepted; 2.0 kept, shoot-outs included; the cut timings kept; stripes, smallest-size boots and the main stand figures to the Q-d sweep; the hoops check, the painted-library issues and the audit readings closed; camera approach B parked; the landscape goalpost framing and a fresh portrait goalpost measurement with the final-sweep camera cases; the slower first minute on the stand-in under Q-c phone frame pacing; the Galaxy S23 Ultra baseline at the start of Q-c; `test-style.js` with the timed suites; the road ahead).
* **Not done:** the fresh measurement of the portrait goalpost figure. It is listed with the final-sweep camera cases, to be taken before they are looked at, as I read your message. Say if you want it sooner.

## 11. Tools and records

* `tools/blender-library/render-flag.sh`, `frames-officials-flag.json`, and the options in `officials_figure.py` (`SM91_FLAG_POLE`, `SM91_FLAG_AIM`): the 35 rows rendered again through the locked D2 model and settings. The four locked scripts are untouched and the lock is unchanged (`58a929fcc820`); `test-blender-library.js` passes, 37 checks.
* `tools/blender-library/flag_sheets.py`: the replacement, with the rule of section 6 and its checks. Used so far only to write candidate sheets to a scratch folder.
* `tools/flag-audit.py`: the audit of section 3. `tools/flag-sample.py`, `tools/flag-shots.js`, `tools/flag-stills-sheet.py`: the sample's pictures and stills.
* Records: `tools/reference/flag-sample-audit.txt`; `tools/reference/flag-sample-sheets-a0.0208.json`, `-a0.0313.json`, `-a0.0417.json` (the three candidates) and `-r0.0313.json` (the 6.3 cm pole upright, for the direction sheet); `tools/reference/q30-camera-suite-at-the-game-pace.txt`.
