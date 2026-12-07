# Milestone 4, Stage C2: the final report

**Stage C2 is complete: approved by John on 7 December 2026 at 16:00. Commit `b53c081` and build `1.8.0-matchday3l` are the completed C2 visual checkpoint.** His message is at the end of `MATCHDAY-STAGE-C2D.md`, with the closeout in its section 10. The report below is as it was put to him.

Prepared 7 December 2026 with the C2d checkpoint (`MATCHDAY-STAGE-C2D.md`), for John's review before C2 is formally closed. Each sub-stage has its own report: `MATCHDAY-STAGE-C2A.md`, `MATCHDAY-STAGE-C2B.md`, `MATCHDAY-STAGE-C2C.md` and `MATCHDAY-STAGE-C2D.md`. The plan is `MATCHDAY-STAGE-C2-PROPOSAL.md`.

## 1. What C2 set out to do

Make the football look like football between the moments the engine decides: the ball, the restarts, the finishing and the goalkeeping, and the celebrations. All of it is presentation only.

## 2. What was done

| | What | Approved complete |
|---|---|---|
| **C2a. The ball and the first touch** | Passes along the ground lose pace; long balls land, bounce and skid on; chest and thigh control on a dropping ball (about four of each a match); passes cut out by a leg; Review actions | 6 December, 18:55 (`5434415`) |
| **C2b. Throw-ins and long throws** | The ball goes out over the touchline and the throw is taken correctly (fetched, both feet behind the line, both hands from above the head), about 19 a match; long throws in the attacking third with a run-up and a crowded box, at most three a match and adding no goals or chances; opponents two metres off | 6 December, 22:17 (`f75d910`), with the closeout `9b6e690` |
| **Optimisation** | Each man's role and place in the shape worked out once a planning step: the scene build about 25 ms quicker, the pictures identical | With C2c (`7b9136d`) |
| **C2c. Finishes and headers** | Placed, powerful and chipped finishes; glancing and flicked headers; diving headers (one match in 8.5); overhead and bicycle kicks (one match in 24); each chosen from the circumstances of the recorded shot, with take-off, contact, landing and getting up | 7 December, 10:08 (`359cba9`) |
| **C2d. Goalkeeping, celebrations, closeout** | Punched clearances, fingertips over the bar and round the post, smothers, punched shots, the scramble for a second save; spectacular saves in about one match in four; the knee slide to the crowd and high fives, chosen by the goal; the kick contacts resolved across three samples; a proposed measure of save variety | At this checkpoint |

**The pictures:** 15 new poses for the locked Blender D2 model (`58a929fcc820`), from checkpoint 7 to checkpoint 10. All of them are our own work, with no outside model, picture or Floyo use.

**Review actions** (development builds only) shows every new action, with what came of a finish and a rare-incident trigger for the rare ones. The trigger is set only by a review friendly's own match id, never in a real match or the save.

## 3. What did not change

These all held through C2:

* Every official result, scorer, goal time and assist.
* Every statistic and every man's shots and shots on target.
* The tactics as drawn (Short and Direct 7.6 m apart, against the 7.5 m minimum).
* Saved games (format 4, continued unaltered by `verify-build.js`).
* Offline play and hot-seat play.

Each stage has its own switch (`Matchday.STYLE.c2`, `c2c`, `c2fix`, `c2d`). With it off, the viewer is exactly the one before, checked picture by picture against a recorded fingerprint.

## 4. The measures at the end of C2

| | End of C1 | End of C2 | Limit |
|---|---|---|---|
| Ball contacts over tolerance, 80 matches, Blender D2 | 3 | 0 on each of three samples (seeds 1991, 1992, 1993), and 0 in the painted style | 0 |
| Spectacular moments a match (finishes and saves) | none | 0.45, never more than 2 | at most 2 |
| Highlights a match | 11.7 | 11.7 | |
| Scene build | | 382 to 396 ms on today's slower machine (C2c 389 to 410 ms on it) | under 400 ms |
| Slow frames on the phone stand-in | | 0.3 to 0.7% (C2c 0.4 to 0.8% on the same machine) | under 1% |
| The page | 10.27 MB | 12.49 MB | |
| Suites | | 50, of which 49 pass (the accepted camera exception) | |

## 5. What remains, by where it goes

* **Stage D, accepted by John:** the camera on the largest desktop screen keeps the ball in view 99.3% of the time against 99.5% (the same corner, monitored, not worse). The option prepared at C2b is kept unapplied in `tools/proposals/`.
* **For John's decision now:** the proposed measure of goalkeeper-save variety (`MATCHDAY-STAGE-C2D.md` section 5), in place of the shoot-out suite's count of full-length dives.
* **For John's decision now:** whether he wants more punches, tips and smothers than the 0.67 a match the circumstances give (section 3 of the C2d report).
* **Known limits, accepted:**
  * stopping from a walk (in the backlog);
  * a diving header starts from where the planner has put him, often nearly still;
  * overhead and bicycle kicks share one set of pictures;
  * the fingertips save has one way of being drawn;
  * a ball turned behind runs on by itself to the flag;
  * the painted style (the comparison style) has no pictures of its own for the diving header and the overhead kick.
* **The page and memory:** 2.2 MB more page and about 6 MB more of the sheets' copies in memory than at the end of C1, all of it the new pictures.

## 6. Next

On John's approval C2 closes. The detailed Stage S implementation plan (pre-planned and half-time substitutions, with fatigue) then comes to him before anything is built; no substitution work is authorised until then. After it, Stage D (with the camera), then the commercial release preparation.
