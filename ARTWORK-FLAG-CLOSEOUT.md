# Stage Q, the artwork review: the linesman's flag replaced (15 December 2026)

**Done.** The linesman's 35 flag rows now have the 6.3 cm pole at all three sizes, running from his hand to its tip, with the whole cloth. The raised flag is still upright. The originals are archived, pixel for pixel. The build is `1.8.0-matchday-qb4c`, commit `39797fd`, on `milestone-4-matchday`; nothing else in the game differs from the closing build of Q-b3 and Q-b4.

**Approved by John on 15 December 2026 (14:21).** "I formally approve the flag correction at commit `39797fd`, build `1.8.0-matchday-qb4c`." The thirteen edge-on pictures are left as they are; the regression result is accepted; the artwork review is closed. No further flag artwork is authorised. His words are in section 13.

* **The pole:** a pole pixel in every picture at every size (it was missing in 1, 10 and 67 of 280 at sizes 24, 16 and 12).
* **The cloth:** cut in none (it was cut in 69 at every size).
* **The pole joins his hand to the cloth** in every picture the game was seen to draw. One thing to tell you plainly: in the sample I gave "0 / 0 / 0" for pictures where no pole joins hand to cloth. That count asked whether *any* of the cloth was joined. Asked of *every piece* of cloth, 13 pictures of 840 still have a stray pixel or two of cloth beyond the pole's end, where the cloth is seen edge on; in one of them it stands apart. All 13 are in headings the game did not draw for those poses in 150 matches (section 4, with a picture). Before the replacement the same count was 175.
* **Regression:** 71 of 74 suites pass on the final code. The three that fail are the three known exceptions and nothing else: the setup stopwatch (574 ms against 400), Q25 (the paint-ahead check, on its two stages) and Q30 (the camera's pan cap on the 360 px phone, 153 frames against 150 allowed).
* **Q30:** recorded as you said: 153 frames against 150 allowed on the 360 px phone, the limit unchanged.

Nothing is merged into main, deployed or tagged. The closing build of Q-b3 and Q-b4 and every earlier checkpoint are kept as they were.

---

## 1. Your instruction

John, 15 December 2026, 11:41:

> Thanks. Please go ahead with the 6.3 cm pole at all three sizes, pointing from the linesman's hand to the tip as designed. The raised flag should still be upright, as shown in the sample.
>
> Please replace the 35 rows, archive the originals, and run the flag and artwork audits, camera-cut checks and full regression. In the closeout, please include a before-and-after at actual phone size for the flag down, held out and raised. I'd like to confirm that the pole joins the hand to the cloth and that the cloth is complete across all three sizes.
>
> For Q30, record the corrected baseline of 153 frames against 150 allowed at 360 px, with the existing limit. Please report the actual regression result alongside the three known exceptions. The fresh portrait goalpost measurement can stay with the Q-d final sweep as planned.
>
> Keep this on `milestone-4-matchday`. Once the flag work is checked and closed, we'll move to Q-b5 interface polish with my list of changes. Q-c performance and Q-d final acceptance follow in that order.

## 2. What was done

| | |
|---|---|
| The 35 rows replaced | `flagidle` (1), `flagup` (1), `flagpoint` (3), `flagside` (4), `flagwave` (2), `flagjog` (12), `flagqrun` (12): 280 pictures at each of the three sizes, in the game's sheets (`assets/matchday/isometric/D`). The three sheets are, byte for byte, the 6.3 cm sheets the sample was made from |
| The pole | 6.3 cm across (1.5 pixels at size 24, 1.0 at 16, 0.8 at 12), from his hand to its tip |
| The raised flag | Upright, as in the sample: its pole is 13 or 14 pixels tall and 2 or 3 wide at size 24, 9 or 10 tall and 1 or 2 wide at 16, 6 or 7 tall and 1 or 2 wide at 12, in every heading |
| The originals | Kept unchanged in an archive of their own, `assets/matchday/archive/D-flag` (they keep their pose names, so they cannot join the archive of retired poses). Checked against the committed sheets: all 280 pictures at each size, pixel for pixel. No build reads the folder |
| Every other picture | The other 11,488 pictures at each size are unchanged, checked twice: by the tool, and independently against the committed sheets |
| The man in the flag pictures | Kept from the pictures you approved wherever the change to the flag did not reach: 99.1%, 99.2% and 98.8% of his picture points are identical at the three sizes (171,806 of 173,407; 77,028 of 77,665; 43,287 of 43,801). The rest are under the new pole or changed by a shade where its shadow moved |
| Can it be made again? | Yes. I rendered two poses afresh from the committed tools and they match the pictures now in the game exactly (0 picture points differing at any size) |
| The lock | Unchanged, `58a929fcc820`; the four locked scripts are untouched |
| The build | `1.8.0-matchday-qb4c`. No source file differs from `1.8.0-matchday-qb4b` but the line that names the build. The game file is 16,207,572 bytes (1,841 more) |

## 3. The audits

**The flag audit** (`tools/flag-audit.py`; 280 pictures at each size; sizes 24 / 16 / 12; record `tools/reference/flag-replacement-audit.txt`):

| | Before | After |
|---|---|---|
| No pole pixel at all | 1 / 10 / 67 | **0 / 0 / 0** |
| The cloth cut by its cell | 69 / 69 / 69 | **0 / 0 / 0** |
| The cloth, or a piece of it, apart from the man altogether | 5 / 19 / 22 | 0 / 0 / 1 |
| The cloth, or a piece of it, joined to him by the dark outline alone | 18 / 73 / 84 | 3 / 8 / 2 |

The last two rows are the sharper count described at the top. Section 4 says what the 13 that remain are.

**The artwork audit** (the Blender library's own audit, `tools/blender-library/audit.py`, all 35,304 pictures against its baseline): 79 readings are new and 49 are gone. I looked at each kind before recording the new baseline:

* **Gone, 49: a flag picture in two pieces.** The audit had recorded 50 flag pictures as a figure in two pieces (8, 20 and 22 at the three sizes: the cloth floating beside his hand), accepted at Stage D. Forty-nine are now in one piece.
* **New, 78: "gloves on an outfield player".** That is how the audit reads the pole, which is drawn in the glove material. These are the 78 pictures (1, 10 and 67) that had no pole and now have one: the audit read the pole in 759 flag pictures before and reads it in 837 now, 279 at each size. The 280th at each size is a picture in which his body hides the whole flag.
* **New, 1: a small head.** With the flag waved and seen from the side (heading E) the flag is in front of his head, so the audit reads a small head. It read that at size 16 before; it now reads it at size 12 too. He is not drawn waving from that side.
* **Still there, 1:** the one picture of section 4 that is in two pieces.

The baseline now holds 3,365 readings (3,335 before); the audit passes against it.

**The lock and the library suite.** `lock.py --check` holds. `test-blender-library.js` passes, 38 checks: one is new, and holds the flag archive as the suite holds the other archive (the seven poses, 35 rows, whole at three sizes, made under the lock, the files the ones recorded). The library's checksum record (`tools/reference/blender-library-sheets.json`) is renewed with the new sheets and the archive. `test-presentation-only.js` lists the new archive folder with its reason; it failed until it did, which is what it is for.

## 4. What is left: thirteen pictures where the cloth is seen edge on

When the cloth is edge on to the camera it is a thin line, and at these sizes a thin line breaks into dots. In 13 of the 840 pictures a dot or two of cloth sits just beyond the pole's end, joined to the rest by the dark outline only:

| Size | Pictures | What the game would have to be doing |
|---|---|---|
| 24 | 3: jogging and running, heading E | A linesman running east. He runs along his line, which lies north-west to south-east |
| 16 | 8: jogging and running, heading E | The same |
| 12 | 1: the flag waved, heading W | Waving the flag seen from his left side |
| 12 | 1: the flag held out high, heading S. **Here the dot stands apart from him** | Holding the flag out high while facing the camera |

* **None of these was drawn** in the highlights of 150 matches I counted (110 on a phone stage, 40 on a desktop stage). Jogging and running were only ever drawn NW or SE; the flag held out NE, SW, SE or NW; waved NE or SW.
* **They were like this before.** The picture `flag-after-edge-on-cloth.png` shows all 13 before and after: the cloth was already a dotted line in these views. The thicker pole did not cause it and could not cure it.
* **Curing it** would mean changing how the cloth hangs in those poses, or making the cloth thicker than the 1.4 cm it is. Either is a change to the flag's design, so I have not done it.

My recommendation is to leave them, and to look at the held-out-high picture again in the Q-d sweep only if it is ever seen in play. It is your decision (section 10).

## 5. Before and after

| File | What it shows |
|---|---|
| `flag-before-after-size-16.png`, `-12.png` | **The two sizes a phone draws.** Every pose in the headings the game draws it in: the flag down (standing far side, near side and side on both ways; side-stepping; jogging; running), held out (level, high and low on each side, and high along the line as at a throw-in), raised (far side, near side, and from in front as in the cut) and waved. Before and after side by side, each enlarged with its **actual size** beside it |
| `flag-before-after-size-24.png` | The same at a desktop's close view |
| `flag-before-after-in-play-phone.png` | Thirteen moments from real matches on a phone stage, taken from the game before (`qb4b`) and after (`qb4c`): the flag down, raised and held out. Part of the stage at actual phone size, and the linesman enlarged |
| `flag-before-after-cut-phone.png` | The cut to the raised flag after a goal disallowed for offside, on a phone: the whole stage before and after |
| `flag-before-after-cut-desktop.png`, `flag-before-after-in-play-desktop.png` | The same on a desktop stage |
| `flag-after-edge-on-cloth.png` | The 13 pictures of section 4, before and after |

The stills from the new build are the same pictures as the sample's stills of the 6.3 cm pole: 22 of 26 are identical to the pixel, and the other four differ only in a player's name label, shown or faded at a slightly different moment.

## 6. The camera-cut checks

`test-cuts.js` passes, 18 checks, on the new build: the cut to the linesman's raised flag, the two phone cuts at a substitution, whoever a cut is to in the picture in every frame of it, and the build with Q-b4 off still the Q-b3 build exactly. The cut still is in the before-and-after: on a phone and on a desktop the raised flag now has its pole from fist to cloth, and nothing else in the frame differs.

## 7. The full regression

74 suites, on a clean copy of the final code with nothing else running: two lanes side by side, then the five suites that time themselves, alone, `test-style.js` among them. **71 pass.** The three that fail are the three known exceptions:

| Suite | What it read | Its limit | Known as |
|---|---|---|---|
| `test-phase25.js` | Scene build 574 ms a match | 400 ms | The setup stopwatch (Q5, Q17): for Q-c |
| `test-ahead.js` | One frame of 2,950 on the phone stage (366x411) and two of 2,950 on the large desktop stage (1164x756), none of more than four tiles | Three tiles | Q25: for Q-c. Exactly as on 14 December |
| `test-camera.js` | 153 of 75,294 frames over the pan cap on the 360 px phone, at the game's pace | 150 frames (0.2%) | Q30: until the camera's top speed on phones is looked at. Its three landscape figures are reported open, as before |

* The last full regression, on 14 December, read 72 of 74. The one more today is the camera suite, which now measures at the game's pace as you decided; nothing else that passed then fails now.
* `test-style.js` passes among the timed suites: 91 checks, a timeline built in 20.5 ms leaning against its 25 ms limit (8.5 ms with no lean).
* The suites that look at the linesman or his pictures all pass: `test-blender-library.js` (38 checks), `test-cuts.js` (18), `test-presentation-only.js` (14), `test-incidents.js`, `test-drama.js`, `test-replays.js`, `test-natural-movement.js`.
* The record is `tools/reference/qb4c-regression.txt`. The committed code is the regression's copy, file by file (checksum `ebd90e2ee8dfacb55615d9c6d251ba5c` over the source, the suites, the tools and the sheets), and the standard build and the rules-on preview delivered are the regression's own, byte for byte.

## 8. Performance

The change is to pictures only, so nothing was expected to move, and nothing did beyond the machine's own spread. Measured after the regression, the builds in turn, nothing else running. No optimisation was done.

| | `1.8.0-matchday-qb4b` | `1.8.0-matchday-qb4c` |
|---|---|---|
| Scene build, four readings in turn and reversed | 654, 649, 555, 553 ms (average 603) | 707, 642, 566, 532 ms (average 612) |
| Phone stand-in, unslowed, two runs | 59.6 to 59.9 frames a second; 0.1% of frames slow | 59.6 to 59.9; 0.1% |
| Stand-in slowed six times, three runs: slow frames in the first half | 26, 11 and 10 (47 of 10,154, 0.5%) | 26, 8 and 15 (49 of 10,124, 0.5%) |
| The same, second half | 21, 6 and 12 (39 of 10,183, 0.4%) | 10, 10 and 12 (32 of 10,113, 0.3%) |
| Memory, as Chrome reports it | 104 to 125 MB | 104 to 125 MB |

* The Q-a closing build read 459, 457, 368 and 442 ms (average 432) in the same rounds, so the machine was a little quicker than on the 14th and moved by up to a fifth between rounds.
* No stand-in reading was over the 1% line today, for either build. Q31 (the slower first minute at the pace of 2.0) stays as recorded, for the Galaxy baseline at the start of Q-c.
* The game file is 16,207,572 bytes, 1,841 more; the three sheets together are 8,141,769 bytes, 1,127 more.
* Records: `tools/reference/qb4c-scene-build.txt` and `qb4c-standin-*.txt`.

## 9. Q30, the corrected baseline

Recorded as you said: with the camera suite measuring at the game's pace of 2.0, the camera is over its pan cap in **153 of 75,294 frames on the 360 px phone, against 150 allowed** (0.2%, which is 150.6 frames). The limit is unchanged. `test-camera.js` fails that one check in the open and prints it as the known exception; `STAGE-Q-BACKLOG.md` (Q30), `TESTING-BACKLOG.md` (section 25) and the suite itself carry the corrected figure. It stays open until the camera's top speed on phones is looked at.

The fresh measurement of the portrait goalpost figure stays with the Q-d final sweep, as you confirmed.

## 10. For your decision

1. **The thirteen edge-on pictures** (section 4): leave them (my recommendation), or have me look at the cloth's design for those views. **Decided (John, 15 December 2026, 14:21):** "I'm happy to leave these as they are... We only need to revisit them during Q-d if they become noticeably visible during normal gameplay." Section 4 and `flag-after-edge-on-cloth.png` are kept as the record.
2. **Close the flag work?** If you are happy with the before-and-after, the artwork review is closed apart from the three items waiting for the Q-d sweep (the striped shirt, the smallest-size boots, the main stand figures), and Q-b5 waits for your list. **Decided (John, 15 December 2026, 14:21):** the flag correction approved and the artwork review closed.

## 11. The road from here

As you set it out: Q-b5 interface polish on your list of changes once the flag work is checked and closed; then Q-c performance; then Q-d final acceptance. Everything stays on `milestone-4-matchday`.

## 12. Tools and records

* `tools/blender-library/flag_sheets.py` (the replacement; `--reference` renews the library's checksum record), `render-flag.sh`, `frames-officials-flag.json`, `officials_figure.py` (`SM91_FLAG_POLE=0.0313`, `SM91_FLAG_AIM=1`). The command that made the replacement is written at the top of `flag_sheets.py`.
* `tools/flag-audit.py`, now asking its two questions of every piece of cloth. `tools/flag-sample.py --before-after`, `tools/flag-shots.js`, `tools/flag-stills-sheet.py`: the pictures.
* Records: `tools/reference/flag-replacement.json` (the tool's own report), `flag-replacement-audit.txt` (the audit before and after), `blender-library-sheets.json` and `blender-library-audit.json` (renewed), `q30-camera-suite-at-the-game-pace.txt`, and the performance readings named in section 8.

## 13. John's approval (15 December 2026, 14:21)

> Thanks for completing the flag replacement and providing the detailed closeout report and before-and-after pictures.
>
> I'm happy with the improvement. The flagpole is much clearer, particularly on mobile, whilst retaining the graphical style and appearance of the raised flag that we previously approved.
>
> **1. Flag artwork: Approved**
>
> I formally approve the flag correction at commit `39797fd`, build `1.8.0-matchday-qb4c`.
>
> Please retain the 6.3 cm pole at all three sizes, running from the linesman's hand to its tip, with the raised flag upright.
>
> I'm satisfied that the original objectives have been achieved:
>
> * No missing flagpoles.
> * No clipped flag cloth.
> * Correct pole direction.
> * Clearer presentation at mobile resolutions.
> * Preservation of the approved linesman artwork.
> * No changes to unrelated artwork.
>
> Please retain the archived originals, the locked Blender D2 pipeline and the updated artwork safeguards.
>
> **2. Remaining 13 edge-on pictures**
>
> I'm happy to leave these as they are.
>
> Given that none appeared in the highlights of the 150 matches examined, and that the issue existed before the flag replacement, I don't see sufficient benefit in changing the design of the cloth.
>
> Thank you for transparently correcting the original measurement and documenting the remaining exceptions.
>
> Please retain the details in the artwork report for reference. We only need to revisit them during Q-d if they become noticeably visible during normal gameplay.
>
> There is no further flag artwork authorised.
>
> **3. Regression and performance**
>
> I accept the reported regression result of 71 out of 74 suites passing, with the three known exceptions remaining open.
>
> Please retain:
>
> * The 400 ms setup-time threshold.
> * The existing Q25 paint-ahead limit.
> * Q30 at 153 frames against the existing allowance of 150.
> * The outstanding landscape camera measurements.
> * The fresh portrait goalpost measurement for the Q-d sweep.
>
> I'm comfortable that the flag replacement has not introduced a meaningful performance regression.
>
> However, the accumulated increase in scene construction time since Q-a reinforces the importance of our dedicated optimisation stage.
>
> Please retain all existing performance measurements, thresholds and outstanding optimisation items.
>
> **4. Artwork review: Closed**
>
> I'm happy to formally close the artwork review.
>
> The striped shirt, smallest-size boots and main stand figures remain scheduled for the Q-d final sweep, as previously agreed.
>
> There is no further artwork work required at this stage.
>
> **5. Q-b5: Management screens and interface polish**
>
> Our next checkpoint is Q-b5.
>
> I will provide my consolidated list of interface and management screen changes separately.
>
> I'd like us to review those requirements together before beginning implementation.
>
> Please don't start any speculative interface changes in the meantime.
>
> Our remaining development order is:
>
> 1. Q-b5: Management screens and interface polish.
> 2. Q-c: Performance optimisation.
> 3. Q-d: Final acceptance and release-candidate testing.
> 4. Milestone 5: Commercial release preparation.
> 5. Milestone 6: Marketing and commercial launch.
>
> The functional feature freeze remains in force.
>
> Everything remains on `milestone-4-matchday`, with production and all previous checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> Thank you again for the attention to detail throughout the artwork review. I'm happy to draw a line under this now and move our attention to the management experience.

**What follows from it.**

* The flag artwork stands as built: the 6.3 cm pole at all three sizes, from his hand to its tip, the raised flag upright. No further flag artwork is authorised.
* Kept: the archived originals (`assets/matchday/archive/D-flag`), the locked Blender D2 pipeline (`58a929fcc820`), and the safeguards (the archive check in `test-blender-library.js`, the archive listed in `test-presentation-only.js`, the flag audit asking of every piece of cloth, the renewed library audit baseline).
* The thirteen edge-on pictures stay as they are, recorded in section 4 and in `flag-after-edge-on-cloth.png`; looked at again in Q-d only if they become noticeably visible in normal play.
* Kept unchanged: the 400 ms setup-time threshold; the Q25 paint-ahead limit; Q30 at 153 frames against the allowance of 150; the open landscape camera measurements; the fresh portrait goalpost measurement for the Q-d sweep; every performance measurement, threshold and outstanding optimisation item.
* The artwork review is closed. The striped shirt, the smallest-size boots and the main stand figures wait for the Q-d final sweep.
* Next is Q-b5, on John's consolidated list, reviewed together before any implementation. No speculative interface changes are made in the meantime.
