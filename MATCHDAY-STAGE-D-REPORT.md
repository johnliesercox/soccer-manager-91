# Milestone 4, Stage D: final report (matchday drama and camera improvements)

Prepared 10 December 2026 with checkpoint D-c, for John's review. **Stage D is not closed:** it closes when John approves D-c. Stage Q is not started and will be planned separately. Everything is on `milestone-4-matchday`; nothing is merged, deployed or tagged; production and the earlier milestone branches are untouched.

## 1. What Stage D set out to do, and what it delivered

Stage D was approved on 9 December 2026 (14:43) in three checkpoints, each stopping for John's review with a playable preview: the officials and their record (D-a), the drama (D-b), and the camera and the big moments (D-c). It keeps the traditional 1991 game: no VAR, no monitor, no modern signals; the referee consults his linesman instead (decision 7 of 30 November).

| Checkpoint | Build and commit | Status | What it added |
|---|---|---|---|
| D-a | `1.8.0-matchday4a`, `83ede8f` (+ report correction `bfdd8cf`) | Approved 10 December | Two linesmen with flags; offsides and the offside trap from five kinds of play; goals disallowed for offside or a foul on the goalkeeper; offsides and goals disallowed in the report and The match in figures |
| D-b | `1.8.0-matchday4b`, `4d5ae58` | Approved 10 December, with the closeout below | The referee consulting his linesman (a penalty given, a red card behind his back, a goal standing, a goal disallowed, an appeal turned down); penalty appeals waved away; contentious red cards; confrontations; four new pictures on the locked Blender model |
| D-c | `1.8.0-matchday4c`, this commit | Built, waits for review | The D-b closeout; the desktop camera exception cured; goal replays; big chances, crowd and commentary; cuts between highlights; players walking back after stoppages |

Everything in the Stage D scope table of `MATCHDAY-STAGE-D-PLAN.md` (section 1.1) is built. Nothing outside it was added.

## 2. The rules that held throughout

* **The engine decides every official result; the pictures only reflect it.** The officials' records (`os`, offsides and goals disallowed; `dr`, appeals, consultations and confrontations) are made after everything else in a match is settled, from numbers of their own, so they change no result, scorer, assist, shot, card, injury, substitution, finance or later week. Watched, skipped or never shown, a match is the same. The engine fingerprints with the substitution rules on and off do not move.
* **Nothing invented that is official.** A disallowed goal was never a goal; a penalty, a red card or a second yellow is shown only when the record has it; a consultation confirms the official decision or turns down something that never was. The score shown is the record's, once.
* **Switches.** Each checkpoint has its own development switch (`MD.STYLE.d`, `db`, `dc`); with one off, the pictures are exactly the previous checkpoint's (scene fingerprints for D-a and D-b kept in `tools/reference`).
* **Only original art,** on the locked Blender D2 model (lock `58a929fcc820`). D-c added no art.
* **Saves:** live saves are never reset; the new settings (replays, like names) live with the browser and never in a saved game.

## 3. D-c and the D-b closeout

See `MATCHDAY-STAGE-D-C.md` for the detail. In short:

* **D-b closeout:** the movement safeguards adopted in `test-movement.js` (integrated 20.0% above Stage B, 5.4% below C1; both pass); a second yellow shown as the yellow card and then the red, with fouls that fit the card; no whistle and the keeper holding legally during an appeal consultation; a goal that stands after a consultation kept off the scoreboard, out of the celebration and the commentary until the decision, and counted once.
* **Camera:** the large desktop's ball-in-view from 99.3% to 100% with the 99.5% threshold unchanged; two approaches compared at every size; the referee and linesman framed as they talk.
* **Goal replays:** on by default, short (5.8 s on average), clearly marked, skippable at once and switchable off; the clock, score, statistics, first half and record untouched; 17.0 s more viewing a match on average.
* **Significant moments:** crowd and commentary scaled to how big a chance was; the cut into and out of a replay faded like any other (an extra dip D-c also added is recommended for removal, as it doubles the existing fade); a jog back to places after stoppages (sprints back after a confrontation from 88 of 144 men to 1).

## 4. Frequencies (approved, not tuned further)

| Incident | Measured | Approved |
|---|---|---|
| Offsides recorded | about 5.1 a match; about 0.3 shown | D-a |
| Goal disallowed | one match in 11.7; 29% for a foul on the goalkeeper | D-a |
| Offside trap | 28% of incidents | D-a |
| A consultation | one match in 13.6 (one in 12.7 with the rules on) | D-b ("sufficiently close") |
| Confrontation | 49% of matches with a red card | D-b |
| Penalty appeal waved away | about 0.36 a match, about 0.08 shown | D-b |
| Second booking | 47 in the 293 matches of the drama test's sample (chosen for their incidents) | the record's, unchanged; D-c changes only how it is shown |
| Big chance (of the missed or saved shots) | about 2.7 of 11 a match; a commentary reaction to about 1.7 | D-c |
| Goal replay | one for every goal (none for a goal disallowed or a shoot-out kick) | D-c |

## 5. Viewing time

At 1x a match took about 1 s longer with D-a and 0.6 s longer with D-b. With D-c it takes the same without replays (96.5 s in the replay test's sample) and 17.0 s more with them on average (113.5 s), 35.3 s for six goals.

## 6. Tests added in Stage D

* `test-incidents.js` (D-a, the linesmen, offsides and goals disallowed), `test-drama.js` (D-b and the D-c closeout, 26 checks), `test-replays.js` (D-c, 19 checks), the safeguards in `test-movement.js` (section 6), and the camera comparison switch in `test-camera.js`. Every change to an existing test across the stage is justified in its file and in the checkpoint report that made it.
* Tools: `drama-frequency.js`, `drama-shots.js`, `movement-open-play.js`, `q8-repro.js` (D-b); `camera-framing.js`, `walk-back.js`, `dc-cost.js` (D-c); `incident-frequency.js`, `incident-score-check.js` and the scene fingerprint references (D-a).

## 7. Integrity: match record, first half, saved game

* **Match record:** watched with replays, skipped, or never shown, every match leaves the game and its record exactly as the same game never shown (`test-drama.js` part 4, `test-replays.js` part 3, `test-presentation-only.js`, `test-match-records.js`).
* **First half:** with the substitution rules on, the first half's events and the first half's record are fixed once played; the second half is rebuilt from them (`test-subs-on.js`, `test-subs-reload.js`, `test-replays.js` part 4).
* **Saved game:** old saves load and play (`test-save-variety.js`, `test-save-safeguard.js`, `test-subs-migrate.js`, `test-subs-save.js`); no viewer setting is saved in a game (`test-names.js`, `test-replays.js` part 6).

## 8. Performance (exceptions kept)

The 400 ms setup line (`test-phase25.js`) and the 1% phone slow-frame line stay as they are and stay **open exceptions**: on this machine both D-b and D-c are over them in some runs, D-a was too, and no change in Stage D moved them measurably (`MATCHDAY-STAGE-D-C.md`, section 10). Nothing here shows phones are fine. Stage Q is to test on real devices as well as the simulated phone.

## 9. Outstanding, for Stage Q (not started)

From `STAGE-Q-BACKLOG.md` and `TESTING-BACKLOG.md`:

* **Q8, release-blocking:** the viewer must rebuild a match from its own historical player data (a player released at the season's end breaks the viewer of a match he played in, rules on). Reproduction script `tools/q8-repro.js`.
* Q1, Q2 (visual issues kept), Q9 (an offside position as the ball is played against a man merely beyond the line when he receives it), Q10 (the thin flag pole at the smaller sizes), Q11 (camera approach B if more ground is painted).
* Performance: the mobile frame pacing and the 400 ms setup exceptions; real devices.
* Phone landscape's three open camera figures; framing offsides and substitutions on phones.
* The intermittent `test-subs-ui.js` run.
* John's interface changes and visual improvements, deliberately left for Stage Q. No wider sweep is authorised until Stage Q is planned and approved.

## 10. After Stage D

John's order: D-c, then Stage Q (quality assurance, optimisation and final polish), then Milestone 5 (commercial release preparation) and Milestone 6 (marketing and launch). The functional feature freeze begins when Stage D is approved. S3 stays deferred; the substitution rules stay off in the standard game and on in the separate preview.

## 11. The full regression on the final D-c build

From a fresh copy of the final code and final tests (the pinned packages installed, the game and the substitution preview built first), all 63 suites (`test-replays.js` new), in one run on 10 December 2026:

* **61 pass.** Among them every suite changed or extended at D-c: `test-drama.js` 26 of 26 (part 9: 47 of 47 second bookings shown yellow then red, 707 of 707 fouls fitting their card, 4 of 4 goals held until the decision, 19 of 19 appeal consultations with no whistle and the keeper holding), `test-movement.js` 26 of 26 (the safeguards: 0.1078, 20.0% above Stage B and 5.4% below C1), `test-replays.js` 19 of 19, `test-camera.js` (every asserted check at every size, the large desktop's ball 100.0%), `test-names.js` 29 of 29, `test-playback.js`, `test-matchday.js`, `test-incidents.js`, `test-presentation-only.js`, `test-match-records.js`, the save suites and every substitution suite but one.
* **`test-phase25.js`: the known stopwatch exception only** (484 ms against its 400 ms line; D-b measured 478 to 505 ms). Kept open for Stage Q, threshold unchanged.
* **`test-subs-ui.js`: the known intermittent check.** In the full run it stopped at line 71 (the half-time list of men to take off read before the screen had drawn it, as in sections 9 and 12 of `TESTING-BACKLOG.md`). Run alone afterwards on the same copy it passed 12 times in 16; one of the other failures was a second timing check of the same kind ("and the result says so", read 200 ms after the tap), the others were not logged. The D-b build passed it 9 times in 9 in the same sitting. D-c changes nothing on the half-time screen or the instant result (it adds a button below Instant result on the matchday screen), so I cannot tie it to a D-c change, but it may be failing more often at D-c: it is kept in the testing backlog with these counts, for Stage Q.

No other suite failed. After the run no game code and no test changed: only two measuring tools were added or extended (`tools/walk-back.js`, and the second yellow and replay pictures in `tools/drama-shots.js`). The camera's open phone-landscape figures are reported, not asserted, as since 16 November.
