# Stage Q backlog: quality assurance, optimisation and final polish

Opened 7 December 2026, at John's instruction of 16:00 that day (his message is recorded in his words at the end of `MATCHDAY-STAGE-C2D.md`).

**No Stage Q work is authorised at present** (Stage D's D-a is in hand from 9 December 2026; John keeps the optimisation and performance investigations here for Stage Q) (John, 7 December 2026, 17:22: "No S3, Stage D or Stage Q implementation is authorised at this stage"). This list collects what Stage Q will look at, so that Stages S and D are not interrupted for minor visual issues. Defects that affect results, statistics, saved games or progression are not held here: they are investigated when found.

## Where Stage Q sits

The roadmap from 7 December 2026:

1. Stage S: planned and half-time substitutions, with fatigue and injuries during the match
2. Stage D: drama and presentation
3. **Stage Q: quality assurance, optimisation and final polish**
4. Milestone 5: commercial release preparation
5. Milestone 6: marketing and commercial launch

Stage Q is a functional feature freeze: no new features, only fixes, optimisation and polish.

## Its three objectives (John, 7 December 2026)

1. **Performance.** Match setup time towards 300 ms, with 250 ms as a stretch target; the final targets are set after Stages S and D. Also frame rate, memory and caching, phone and desktop, long sessions, saving and loading, and how quickly the menus respond. Never at the expense of intelligence, quality, function or the integrity of the records.
2. **A visual bug sweep,** from this backlog and a full review of: goals and the net, restarts, contacts, positioning, transitions, the camera, the commentary and the scoreboard, the record against what is shown, and the management side of the game.
3. **Release-candidate testing:** long careers, season transitions, hot-seat, saved games, playing offline, substitutions, fatigue, every competition, and John's own playtesting.

## The backlog

| # | Found | What | Area | Status |
|---|---|---|---|---|
| Q1 | John, 7 December 2026 | "A player sometimes shoots and the ball appears to enter the net, but no goal is awarded." | Goals and the net; the record against the view | To investigate in Stage Q. The record decides every goal, so as far as is known this is the picture only; if it turned out the record itself were wrong, it would be investigated at once. |
| Q2 | John, 7 December 2026 | "A player can sometimes concede a corner from near his own halfway line." | Restarts; positioning | To investigate in Stage Q |
| Q3 | Save-variety measure, 7 December 2026 | One save in 1,441 on the second independent sample (seed 2027) was a full-length dive for a ball arriving almost straight at the keeper: the dive rule measured from the middle of the goal, not from him. | Goalkeeping; positioning | **Resolved, 7 December 2026.** Option A (John, 17:22): the dive is measured from where the keeper stands (commit `d33e8c0`). Both samples then met every threshold (1,391 of 1,391 and 1,441 of 1,441 saves fit), with no new contact, movement or presentation defects (`MATCHDAY-STAGE-C2D.md`, section 10.5). |
| Q4 | C2d review, 7 December 2026 (kept by John, 17:22) | The penalty sequence's share of slow frames on the review probe (`pk-perf.js`, not a suite limit) moves between about 0.9% and 3.4% on the test machine, for C2d and C2c alike. | Performance | Look at with the phone and penalty probes in Stage Q |
| Q5 | Stage C2 (kept by John, 17:22) | Match setup time: 382 to 396 ms on the test machine at C2d (C2c 389 to 410 ms). Target towards 300 ms, stretch 250 ms. | Performance | Stage Q objective 1; monitored through Stage S (setup time into half-time substitutions, building in halves). On the C2 closeout run `test-phase25.js` read 439 ms against its 400 ms limit on a busy machine, and 390 ms on two reruns: close to its limit. **Outstanding performance exception (John, 8 December 2026, 13:44):** at the S-b closeout it read 431 to 457 ms, with the C2 checkpoint `b53c081` reading 426 and 474 ms on the same machine, which points to the test machine rather than a regression. Kept open: the threshold is not relaxed and the test is not altered to pass. Results at the S-b closing build: 595 ms in the full run; 563 and 587 ms run alone, against 599 and 639 ms for `b53c081` alternately on the same, slower machine. |
| Q6 | S-a review (John, 7 December 2026, 20:40) | Engine time for a season with the substitution rules on: about 2.3 seconds at S-a against about 0.6 with them off; to be monitored as the computer managers (S-b) and the week in two steps (S-c) come in. No optimisation now unless it becomes a genuine obstacle. | Performance | Monitored: each Stage S checkpoint reports it. S-b (`MATCHDAY-STAGE-S-B.md`, section 7): 0.21 seconds a season rules off, 2.17 with everything on including the computer managers (the weeks only, the same measure for each). S-b closeout: 2.4 to 2.6 with the recommended configuration. John (8 December, 09:34): keep monitoring through S-c and S-d, particularly on phones and in weeks with several competitions and human managers. **S-b closed (8 December, 13:44):** 2.55 to 2.58 seconds a season on the closing build; acceptable for now, existing thresholds kept. John's monitoring list: mobile performance; week processing and progression; weeks with several competitions; several human managers and hot-seat; half-time processing and transitions; saved-game size, loading and responsiveness. **S-c (8 December):** a week with the rules on 100 to 120 ms in the engine (S-b closing engine 62 to 88 ms; the two steps add 25 to 45 ms), 158 to 188 ms with a European round; in the page, Play to half-time 115 ms and Keep the team to matchday 173 ms on a desktop, 349 and 579 ms on an emulated phone (processor four times slower); the saved game about a third larger while a half-time waits (148 to 162 KB packed against 118 to 132 KB); writing or reading it at half-time 9 to 11 ms (`MATCHDAY-STAGE-S-C.md`, section 9). No obstacle; nothing optimised. **S-d (8 December):** a week with the rules on 94 to 114 ms (S-c in the same sitting 82 to 86 ms), 158 to 181 ms with a European round; saved game at half-time 141 to 153 KB packed. Viewer setup on the test machine: the first half 235 ms, the whole match for the second half 509 ms (rules off in the same run 417 ms). Phone stand-in (six times slower): frame pacing within the limit (0.1% to 0.6% slower than 30 a second); tap to first picture 1.7 to 2.7 s for the first half, 2.5 to 4.2 s for the second. **Found:** a hold of about a second at the start of the first half's viewing and up to two seconds just after the second-half restart (a normal kick-off: 0.2 s), from the memory clean-up after building the whole match and player pictures made on the first frames. Ways to remove it: build only the second half for "Watch the second half", or build it in the background while matchday is on screen (`MATCHDAY-STAGE-S-D.md`, section 9). Not optimised, as instructed; for John's decision. **John (9 December, 09:06):** deferred to Stage Q, kept in the optimisation backlog with the increased setup times; to investigate in particular not rebuilding the first half when only the second is watched, and preparing or caching finished work. All existing thresholds kept; no optimisation work authorised now. |
| Q7 | S-c review (John, 8 December 2026, 20:37) | Reloading a game saved at half-time cannot change how the football goes (each match's second half comes from that match's own numbers), but the crowd figure, the money that follows from it and the week's later random events can come out differently after a reload, as they always could when a game was reloaded mid-week (`MATCHDAY-STAGE-S-C.md`, section 10). John: "I don't want this to become a distraction at this stage, but equally I don't want us to forget about it before release." | Saved games; integrity | **Explained and corrected for John's review (9 December 2026):** `MATCHDAY-STAGE-S-D-RELOAD.md`, build `1.8.0-matchday3r`. With the rules on, a game keeps its own random numbers, so a game saved and loaded (half-time, a European half-time or before Play, any page) goes on exactly as it would have done; proven by `test-subs-reload.js`. **Resolved (John, 9 December 2026, 14:43):** approved, Stage S closed at `20a40d6` / `1.8.0-matchday3r`. |

## Lists that Stage Q will also sweep

* `MATCHDAY-BACKLOG.md`: the match-picture items held since Stage A of tactics slice 3.
* `ARTWORK-BACKLOG.md`: the artwork items.
* `TESTING-BACKLOG.md`: the suites' own known issues.
* `BALANCE-BACKLOG.md`: the balance items.

The camera exception on a 1920 desktop (`test-camera.js`, 99.3% of frames against its limit) is already accepted by John for Stage D, not Stage Q.

**Interface and visual proposals (John, 9 December 2026, 09:06):** John has screen changes in mind from playing the game; kept for Stage Q, with the current interface and visuals retained until then. Stage Q will review the management screens, the half-time interface, the matchday flow, visual inconsistencies and the overall experience together.
