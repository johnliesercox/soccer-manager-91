# Milestone 4, Stage D, checkpoint D-c: the camera, goal replays and the significant moments

Prepared 10 December 2026 for John's review, answering his message of 10 December, 16:22 (recorded in his words at the end of `MATCHDAY-STAGE-D-PLAN.md`). **D-c is built and stops here.** Stage D is not closed and Stage Q is not started. The substitution rules stay switched off in the game; they are on only in the separate preview file. The final Stage D report is `MATCHDAY-STAGE-D-REPORT.md`.

* **Build:** `1.8.0-matchday4c`, on `milestone-4-matchday`, in the commit that adds this report.
* **Preview:** `soccer-manager-91-d-c-preview.html` (the game as it plays, rules off) and `soccer-manager-91-d-c-subs-preview.html` (the rules on). Files to open from disk on the Galaxy, not deployed and not committed (section 9).
* **Preserved checkpoints:** D-b `4d5ae58` (`1.8.0-matchday4b`); D-a `83ede8f` with its report correction `bfdd8cf`; Stage S closed `20a40d6`; the earlier ones as before. Frozen branches untouched; nothing merged, deployed or tagged.

## 0. John's decision (11 December 2026, 09:29): D-c approved, Stage D closed

**D-c is approved, and preserved at `dcfd264` (build `1.8.0-matchday4c`).** John's message is recorded in his words at the end of `MATCHDAY-STAGE-Q-PLAN.md`. His decisions on section 6:

1. **The extra fade:** removed, as a separate closeout commit (`7099096`, build `1.8.0-matchday4c1`): "There is no benefit in duplicating it." Every view keeps its own fade between highlights, which also marks the start and end of each replay. The match screen, playback, replay and full regression suites were run again on that commit (section 13).
2. **Camera approach A retained;** approach B kept as an option for the Stage Q artwork and camera review (Q11, V18), no stadium artwork now.
3. **Goal replays:** duration, controls and the phone placement of the switch kept; on by default; viewing time, replay settings and highlight quality to be reviewed together in Stage Q.
4. **Offside and substitution framing:** kept in the Stage Q backlog (Q12, V10, V19), with John's idea of a short, deliberate cut to the relevant participant (for a goal disallowed for offside, the linesman with his flag clearly raised) rather than a wider view.
5. **Movement safeguards, second yellow, appeal consultations and held goals:** approved; the safeguards and the record's integrity kept.

**Stage D is closed** at `7099096` / `1.8.0-matchday4c1` (`MATCHDAY-STAGE-D-REPORT.md`, section 12).

## 1. D-b closed: what you asked for with your approval

### 1.1 The movement safeguards (your section 1)

Adopted as you set them, in `test-movement.js`, section 6, run in every regression:

* C1's own check and threshold are unchanged and still run with Stage D disabled.
* With everything enabled, fast runs with the ball per opportunity over the agreed 30 matches (seed 1991) must be at least 15% above Stage B, and within 10% of C1 on the same measure.
* Both independent sample references are kept (`tools/reference/movement-open-play.json`, seeds 1991 and 1992), and the test also checks that the Stage B and C1 samples it measures are still the reference's exactly, so the base cannot drift with the code. The definition of an opportunity (a man receives a pass and plays the next one himself) and of a fast run (more than 5 m at over 3.5 m/s once under control) are written at the head of the section and in `tools/movement-open-play.js`.

Result on the final build: **0.1078 fast runs per opportunity, 20.0% above Stage B's 0.0898 and 5.4% below C1's 0.114.** Both safeguards pass. (At D-b it was 0.1092; the small fall is D-c's stoppages, the walk back and the held goal, taking a little open play.) The movement code was not reopened.

### 1.2 The second yellow card (your section 3)

* **The referee now shows the yellow card and then the red** for a second booking: the yellow held up for about a second and a half, then the red for two seconds, with the existing animations and no new art. The match screen's badge and log say "Second yellow: sent off", and the commentary "is shown a second yellow card, and he's off!".
* **The foul fits the decision.** Before a booking or a second booking it is a trip, a clipped heel or a pull, made standing; before a straight red it is a two-footed lunge or a scything tackle, made sliding. A set piece's red card keeps its existing presentation, as you agreed.
* Whether a red card is a second booking is read from the record's own list of cards (an earlier yellow for the same man in the same match), the same rule the engine uses. No card, dismissal or result is changed: the cards drawn are still the record's, one for one (`test-drama.js` part 9: 47 second bookings, every one shown yellow then red; 707 fouls, every one fitting its card).

### 1.3 The goalkeeper holding the ball, and goals that stand (your section 4)

* **No whistle is blown** when the referee goes to his linesman about a penalty appeal: play has not been stopped, so no restart is owed. The goalkeeper holds the ball where he took it (within 3.5 m, the four steps of the 1991 law) and plays on with a long kick once the referee waves play on. Checked for all 19 such consultations in the test sample: no whistle, no free kick, the keeper still holding at the decision.
* **A goal the defenders protest is not given away early.** The scoreboard, the goal flash, the crowd's roar, the scorer's celebration, the "GOAL" badge, the log line and the cheer all wait for the referee's decision; until then the commentary says only "It's in the net... but the defenders are appealing!". At the decision the badge reads "GOAL! ... THE GOAL STANDS", the log has one goal line, and the score rises once. The decision always falls in the goal's own minute. Checked in `test-drama.js` part 9 and in `test-replays.js`.

### 1.4 Kept as you asked

* Q8 stays release-blocking with its reproduction script; Q1, Q2, Q9 and Q10 kept; no wider visual sweep (`STAGE-Q-BACKLOG.md`).
* The failed mobile measurements are an explicit outstanding exception beside the 400 ms setup exception (section 10, and `TESTING-BACKLOG.md`, section 12). The intermittent UI test stays in the testing backlog.

## 2. D-c in short

* **Camera.** The desktop exception is cured without touching the 99.5% threshold: the large desktop now keeps the ball in view in 100% of frames (it was 99.3%). Two approaches were compared at all five stage sizes; the one adopted keeps the closer scale for a highlight when the wider one could not hold the ball in the near corner. It never shows anything past the painted ground. During a consultation's talk the camera now frames the referee and his linesman.
* **Goal replays.** On by default; a short replay of the decisive moment of each goal (at most 4.2 seconds before the ball goes in, slightly slowed), marked REPLAY, with Skip replay and Replays off on it; a Replays switch on the match screen (wider screens) and under Watch before every match. The clock stands still, nothing is counted, and nothing later is shown.
* **Significant moments.** The crowd's noise now follows how big a chance was; the commentator reacts to the big ones (about 1.7 lines a match); each cut into and out of a replay is marked by the fade every view already makes at a cut between highlights (and D-c lays a light dip over it, which I now recommend removing: section 6, item 6); and the men in a consultation or confrontation jog back to their places afterwards instead of sprinting.

## 3. The camera

### 3.1 The two approaches compared (your section 7)

The C2b proposal left two ways to cure the large desktop, where at the wider scale the view could not go far enough into the near corner behind the right-hand goal line to keep a ball there:

* **A, keep the closer scale**: a highlight that would take the wider scale keeps the closer one when the wider one cannot hold the ball and the closer one can.
* **B, look further past the end**: let the view go 7 m further past the right-hand end and 3 m past the near side.

Both were measured by `test-camera.js` (its twelve fixed matches, every frame at 60 a second) at every stage size, with `CAM_VARIANT=off|close|ground`, and by the new `tools/camera-framing.js` on 80 matches chosen for their incidents and substitutions:

| Stage | Measure | D-b camera | A, closer scale (adopted) | B, look further |
|---|---|---|---|---|
| Desktop 1920x1080 | ball in view | **99.3%** (fails) | **100.0%** | 100.0% |
| | striker and both posts through a shot | 99.0% | 97.0% | 99.0% |
| | striker and ball at the strike; both posts at the arrival | 100%; 100% | 100%; 100% | 100%; 100% |
| | frames looking past the painted ground | 0 | 0 | 41,335 of 178,559, up to 168 px |
| Desktop 1366x768 | ball in view; posts through a shot | 100.0%; 96.7% | unchanged | 100.0%; 96.7% |
| | frames past the painted ground | 0 | 0 | 30,773, up to 169 px |
| Phone portrait 360 and 390 | every measure | as D-b | unchanged | the same, but 16,845 and 18,104 frames past the ground |
| Phone landscape 844x390 | ball in view; empty pitch | 99.1%; 1.83 in 1000 | unchanged (A is not applied there) | 99.9%; 1.82 in 1000, 14,041 frames past the ground |

**Why A.** B gives the best figures but only by showing the dark backdrop beyond the stands in one frame in four to one in ten, by up to 168 pixels, which would need more ground painted round the near right corner: new artwork, which you have not authorised. A cures the exception and never shows anything past the ground; the price is the striker and both posts being in frame through a shot for 97.0% of frames rather than 99.0% on the large desktop (the strike itself and the arrival stay at 100%, so no shot is lost at its decisive moments). The goalkeeper and both posts at a shot's arrival are in view 99.5% of the time with A on the large desktop (98.3% at D-b) in the framing audit.

**Landscape.** Tried in landscape, A cut the frames without the ball but nearly doubled the frames with nobody in view (1.83 to 3.15 in 1000). Phone landscape is left as it is by your decision of 16 November 2026, so A is applied only on stages at least 0.4 as tall as they are wide; landscape is exactly as at D-b and stays an open, reported exception. B is kept in the code behind a development switch (`MD.STYLE.dcCam = 'ground'`) as an option for Stage Q, should you want more ground painted.

**No unnecessary movement.** The scale still changes only at a cut, never during play (0 elsewhere at every size); the pan cap is unchanged; ground covered per minute is within 0.4% of D-b. All camera options (Follow, Whole pitch) are unchanged.

### 3.2 Framing the people in an incident

From `tools/camera-framing.js` (80 matches; the share of frames in which everyone named is in view):

| Moment | Phone 360 | Phone 390 | Landscape | Desktop 1366 | Desktop 1920 |
|---|---|---|---|---|---|
| Consultation, as they talk (referee and linesman) | 50% (30% at D-b) | 53% (33%) | 50% (26%) | 77% (68%) | 85% (77%) |
| Confrontation (both men and the referee) | 88% | 89% | 86% | 97% | 99% |
| Offside (the man and the raised flag) | 34% | 40% | 20% | 63% | 75% |
| Substitution (the man going off and the man coming on) | 43% | 48% | 39% | 80% | 81% |
| Strike; arrival with keeper and posts | 100%; 100% | 100%; 100% | 100%; 97% | 100%; 100% | 100%; 99.5% |

The one change made: while the referee and his linesman talk, play is held, so the ball no longer outranks them and the camera frames the two officials. **Where it is not practical:** an offside's man is usually far infield from the linesman on the touchline, and a substitute waits at the halfway line while the man going off may be anywhere; on a phone both cannot be in one view without the wide zoom-out you asked me to avoid, so the camera keeps the man and the ball, as before.

## 4. Goal replays

**What you see.** After a goal, once the scorer's celebration has begun (about nine seconds after the ball goes in) and before the next official moment, the picture cuts (a quick dip) to a replay: from just before the last pass or cross that made the goal, at most 4.2 seconds before the ball goes in, to a moment after, at 0.8 of normal speed. It lasts 5.8 seconds on average at 1x and never more than 6.3. A yellow REPLAY label sits over the picture with **Skip replay** and **Replays off** on it; the picture is a little desaturated so it cannot be mistaken for live play; R or Escape skips on a keyboard. At its end the picture dips back to the celebration where it left off.

**The setting.** On by default. "Replays: on/off" sits at the end of the match screen's row of switches on a wider screen; on a phone that row keeps its four buttons (a fifth would not fit at 360 px), and the switch is on every replay itself and under Watch before every match ("Goal replays: on"). Remembered with the browser like Names, never in a saved game.

**Which goals.** Every goal of the match, including those confirmed after the referee consulted his linesman (replayed after his decision). No replay for a goal disallowed, for a shoot-out kick, or where the next whistle comes too soon. The developer review (section 8) can show a goal with its replay.

**The rules you set, and how each is checked** (`test-replays.js`, 19 checks, new):

* The clock does not advance: the match second stands still through every replay (41 replays, no frame where it moved).
* The score and statistics cannot change or be duplicated: no event and no line of commentary is sent while a replay plays; the scoreboard is read at the frozen second; the final score is the same with replays on, off or skipped.
* A replay cannot reveal later events: it ends before the point it is shown at (no frame later than it).
* The first half stays immutable: with the substitution rules on, the first half's events are the same with replays on and off.
* Skipping or turning off changes nothing: skipped half a second in, or turned off part way through a match, the events, their seconds, the commentary and the final score are exactly those with no replays; 16 matches watched with replays leave the game and their records exactly as they were.

**Viewing time** (measured, at 1x): **96.5 seconds a match without replays, 113.5 seconds with them**, 17.0 seconds more on average and 35.3 seconds for a six-goal match (the final run's figures; 14 matches). Each match is longer by exactly the time its replays take.

## 5. Significant moments

* **Genuine big chances.** How big a chance was is judged from what the picture shows (never the record's figures): a shot from close in, off the woodwork or cleared off the line, or a save that had to be made, is big; a shot from range that goes wide is small. Of about 11 missed or saved shots a match, about 2.7 are big. The crowd's swell follows it (a long rising roar for a big chance, a murmur for a speculative one, a little more late on in a close game), and the commentator reacts to the big ones with a line of their own ("What a save!", "How has that not gone in?", "Off the woodwork! So close!"), about 1.7 heard a match. Which line, and whether a borderline chance gets one, is drawn from the match and the moment, so the same chance always gets the same reaction and no two follow a fixed pattern.
* **Camera framing** during the important moments: section 3.2.
* **Transitions between highlights.** Every view already fades in from black over 0.3 s after a cut between highlights (since Milestone 3; I had not credited it when I built this). The playback now marks the start and end of each replay as cuts, so the same fade marks them too. D-c also lays a light dip of its own over the stage at each of these cuts (a third of a second, none with reduced motion). Checking the renderers after the regression, I found it doubles the existing fade rather than adding anything: I recommend taking it out (a few lines of the match screen and its style), which I have not done, so that the build you review is the build the full regression tested (section 6, item 6). The other parts of a transition are as before: the commentator's lead-in naming the side coming forward.
* **Returning to places after a stoppage.** When a consultation or confrontation is over, the men who were in it jog back towards their places, arriving by the restart where there is time. The restart is never moved; the man who takes it, anyone in the first moves after it, and anyone being substituted, injured, booked or sent off are left alone. Measured by the new `tools/walk-back.js` on seed 1995: after a confrontation, **1 of 144 men sprints back (88 at D-b)** and 47 are still running at the restart (120); after a consultation, 16 of 55 sprint (38) and 36 are still moving (40).

## 6. Decisions I took that you may want to change

1. The camera approach A, and not applying it in phone landscape (section 3.1).
2. Replays slightly slowed (0.8), 4.2 seconds at most before the ball goes in, shown about nine seconds after the goal; every goal replayed.
3. On a phone the Replays switch is on the replay itself and under Watch rather than in the row of switches.
4. The consultation about a penalty appeal stays without a whistle (no stoppage, so no restart owed; the keeper keeps the ball).
5. About one big chance in two that reaches the highlights gets a commentary line of its own.
6. **Recommended change:** remove D-c's extra dip at cuts (`.md-stage.cutin` and the few lines that set it in `matchday-ui.js`), since every view already fades at a cut; to do at your word, with the suites that touch the match screen run again.

## 7. Tests

* **New:** `test-replays.js` (19 checks: where replays go, the clock, the score, nothing later shown, on and off and skipped, turned off part way, the game and records, the first half, the switch on the match screen).
* **Extended:** `test-drama.js` part 9 (second yellow, the foul fitting the card, the held goal, the keeper during an appeal consultation; 26 checks); `test-movement.js` section 6 (the safeguards; 26 checks).
* **Changed, each justified in its file:**
  * `test-drama.js` part 5: the score during a consultation. A goal confirmed after a consultation now goes on the scoreboard at the decision, so for that one the score holds through the consultation and rises by exactly one at the decision; for every other consultation the score does not move, as before.
  * `test-names.js` check 7: the row now reads Camera, View, Sound, Names, Replays (Names still fourth).
  * `test-camera.js`: `CAM_VARIANT` picks an approach for the comparison, and it reports frames looking past the ground the D-b camera stopped at. Its thresholds and checks are unchanged.
* **New tools:** `tools/camera-framing.js`, `tools/walk-back.js`, `tools/dc-cost.js`.

## 8. Developer review options (development builds only)

In the movement review (`mvreview`): **Goal replay** (a goal and its replay), **Second yellow** (the yellow, then the red), **A big chance missed or saved**, **Walking back after a confrontation**. The D-b options (consultations, confrontations, the goal that stands) show the closeout corrections.

## 9. The playable preview

`soccer-manager-91-d-c-preview.html` (rules off) and `soccer-manager-91-d-c-subs-preview.html` (rules on): files to open from disk on the Galaxy, not deployed and not committed. To see a replay, watch any match with a goal; to see a second yellow or a goal that stands, use the review options above.

## 10. Performance and memory

Measured on this machine, D-b and D-c side by side in the same sitting (two runs each where the figures move between runs):

| Measure | D-b | D-c |
|---|---|---|
| Viewer setup, whole match, rules off (median; slowest tenth) | 441 ms; 539 | 445 ms; 630 |
| First half at half-time, rules on (median) | 258 ms | 261 ms |
| Whole match for the second half, rules on (median) | 539 ms | 527 ms |
| Phone probe, slow frames (two runs) | 2.3%, 1.5% | 1.8%, 1.7% |
| Phone probe, heap (two runs) | 87.5, 77.6 MB | 87.5, 77.6 MB |
| Halves probe: tap to first frame, first half (two runs) | 2308, 2232 ms | 2808, 2371 ms |
| Halves probe: tap to first frame, second half (two runs) | 3545, 5185 ms | 4822, 4118 ms |
| Halves probe: slow frames, first and second half (two runs) | 0.9/0.9%, 1.7/1.9% | 0.9/1.5%, 0.8/0.7% |
| Halves probe: heap at the end (two runs) | 88.1, 103.1 MB | 98.2, 84.2 MB |
| Camera planning per match | 8.9 ms | 16.6 ms |
| A frame (scene and camera), in play; in a replay | 0.016; 0.016 ms | 0.013; 0.013 ms |
| A replay's first frame (median; worst) | | 0.14; 0.26 ms |
| Viewing time a match at 1x | 96.5 s | 96.5 s without replays, 113.5 s with |

**Reading it.** Setup, memory and frame pacing are within the run-to-run spread of this machine; the D-c camera's extra planning is about 8 ms a match, and a replay costs nothing measurable per frame. Both builds are still over the 1% slow-frame limit in some phone runs, so **the mobile exception stays open**, beside the 400 ms setup exception, and nothing here demonstrates that phones are fine: that is for Stage Q on real devices, as you said. The thresholds are unchanged.

## 11. Regression

The full regression on the final code and final test revisions, as in section 11 of `MATCHDAY-STAGE-D-REPORT.md`. From a fresh copy of the final code and final tests (the pinned packages installed, the game and the substitution preview built first), all 63 suites (`test-replays.js` new), in one run on 10 December 2026:

* **61 pass.** Among them every suite changed or extended at D-c: `test-drama.js` 26 of 26 (part 9: 47 of 47 second bookings shown yellow then red, 707 of 707 fouls fitting their card, 4 of 4 goals held until the decision, 19 of 19 appeal consultations with no whistle and the keeper holding), `test-movement.js` 26 of 26 (the safeguards: 0.1078, 20.0% above Stage B and 5.4% below C1), `test-replays.js` 19 of 19, `test-camera.js` (every asserted check at every size, the large desktop's ball 100.0%), `test-names.js` 29 of 29, `test-playback.js`, `test-matchday.js`, `test-incidents.js`, `test-presentation-only.js`, `test-match-records.js`, the save suites and every substitution suite but one.
* **`test-phase25.js`: the known stopwatch exception only** (484 ms against its 400 ms line; D-b measured 478 to 505 ms). Kept open for Stage Q, threshold unchanged.
* **`test-subs-ui.js`: the known intermittent check.** In the full run it stopped at line 71 (the half-time list of men to take off read before the screen had drawn it, as in sections 9 and 12 of `TESTING-BACKLOG.md`). Run alone afterwards on the same copy it passed 12 times in 16; one of the other failures was a second timing check of the same kind ("and the result says so", read 200 ms after the tap), the others were not logged. The D-b build passed it 9 times in 9 in the same sitting. D-c changes nothing on the half-time screen or the instant result (it adds a button below Instant result on the matchday screen), so I cannot tie it to a D-c change, but it may be failing more often at D-c: it is kept in the testing backlog with these counts, for Stage Q.

No other suite failed. After the run no game code and no test changed: only two measuring tools were added or extended (`tools/walk-back.js`, and the second yellow and replay pictures in `tools/drama-shots.js`). The camera's open phone-landscape figures are reported, not asserted, as since 16 November.

## 12. Outstanding and found

* The mobile frame-pacing exception and the 400 ms setup exception (open, for Stage Q).
* Phone landscape's three camera figures (open, as since 16 November).
* Approach B as a Stage Q option if more ground is painted (`STAGE-Q-BACKLOG.md`, Q11).
* Offsides and substitutions framed on phones (section 3.2), for Stage Q to look at with your interface changes.

## 13. The closeout regression (11 December 2026)

On commit `7099096` (build `1.8.0-matchday4c1`, the extra fade removed), from a fresh copy (packages installed, both pages built), all 63 suites in one run:

* **62 pass,** among them every suite this correction could touch: the match screen (`test-matchday-ui.js`, `test-names.js` 29 of 29), playback (`test-playback.js`, `test-matchday.js`), replays (`test-replays.js` 19 of 19), `test-drama.js` 26 of 26, `test-movement.js` 26 of 26 (the safeguards), `test-camera.js` (every check at every size), the substitution suites, the save suites and the integrity suites.
* **`test-phase25.js`: the known stopwatch exception only** (564 ms against its 400 ms line; 484 ms in D-c's run on the same machine). **Open**, threshold unchanged, for Q-a's baseline and Q-c.
* **`test-subs-ui.js` passed in this run (42 of 42).** That is one run: the intermittent check is **not** resolved and stays open in `TESTING-BACKLOG.md` for Q-a to establish its cause.
* **The mobile frame-pacing exception stays open:** this correction removes a CSS overlay and its few lines, which cannot make phones slower, and nothing was claimed from it; the phones are for Q-c and Q-d on real devices.

No test was changed for the closeout.

