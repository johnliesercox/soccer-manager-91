# Stage Q, Q-c: performance closeout (Q-c4 checkpoint report, 22 December 2026)

**For John's review and approval.** Q-c4 as he authorised it on 22 December 2026 at 10:40 (`MATCHDAY-STAGE-Q-C3-APPROVAL.md`,
section 9): the final Q-c results consolidated, the screens' responsiveness confirmed, the tidy-up, the final regression and
integrity checks, the backlog brought up to date with his decisions, and this closeout. The proposed Q-d plan is a separate
document, `MATCHDAY-STAGE-Q-D-PLAN.md`. **No game code changed in Q-c4**, and no optimisation was attempted.

## 1. In short

* **Q-c is complete** over four checkpoints (section 2). Its largest gains for players: playback freezes gone on the slower-phone
  stand-in (worst frame in play from over a second to under 0.3 s), canvases made from about 11,000 a minute of play to about 500,
  the second half's preparation in the rules-on preview 47% shorter, warm setup 12% and cold setup 19% shorter, memory stable. Every picture is
  identical to the build before Q-c.
* **The screens stay quick.** Text to its first line 97 ms, Instant result 64 ms, the three Money views 31 ms, Play to the
  Pre-match screen 19 ms, all within the noise of the Q-b5f reference measured in the same rounds; the bottom bar, the season's
  statistics, saving and loading, and half-time are no slower on the six-times-slowed stand-in (section 4).
* **Three kinds of result, kept apart as he asked** (section 3): what was achieved; what he has explicitly accepted as an exception
  for the current release scope (the setup and first-picture targets, the setup stopwatch, Q25 on large desktop screens, Q30); and
  what still needs final acceptance testing in Q-d (above all, the Q-c3 build on his Galaxy in normal play).
* **One thing to tell plainly (section 6):** today the test machine ran slower and less steadily than on 21 December (its
  calibration 58 to 104 ms, outside the agreed 75 to 90). Re-measured under those conditions, the Q-c3 build's slow frames on the
  stand-in were 0.95 to 2.4% (Q-c2b 3.9 to 5.6% in the same rounds), and one second-half frame in play was 260 ms. So the
  stand-in smoothness criterion, met on 21 December, has less margin than those figures suggested. Nothing is reported as met
  that was not met under the agreed conditions, and it is listed for confirmation in Q-d.
* **Final regression:** 87 suites, 84 passed; only the three accepted exceptions failed, limits unchanged. Scene fingerprint
  identical; whole-frame checksums identical in all three runs (section 9).
* **Q23 was not dealt with in Q-c** (a picture fault he placed there on 13 December). I should have raised it when the Q-c plan
  was written. It is in the Q-d plan for his decision.
* **Estimate:** about half a working day, slightly over because of the re-measuring in section 6.

## 2. Q-c as a whole

| Checkpoint | What it did | Build; tested code; record | Approved |
|---|---|---|---|
| Q-c1 | The controlled benchmark, the fixed set of matches, the baseline, the profile, the acceptance criteria | no game change; `a2f1042`, `67b069c` | 19 December, 10:17 |
| Q-c2 | Setup and first picture: stable shapes in the match code, cheaper lookups, the second half from the first half's carry-over (step 4 withdrawn) | `1.8.0-matchday-qc2b`; `126d6c5`; `1c5f7e7` | 21 December, 13:57 |
| Q-c3 | Smoothness and memory: player pictures on shared pages; Q25's tile choice | `1.8.0-matchday-qc3`; `494b2d5`; `3e24621` | 22 December, 10:40 |
| Q-c4 | This closeout | `1.8.0-matchday-qc3` unchanged; this commit | awaiting his review |

Options 10A and 10B are **parked** by his decision of 22 December: not on the current roadmap and not outstanding requirements. The
technical assessment (`MATCHDAY-STAGE-Q-C2.md`, section 13) and the Galaxy worker results (8 of 8 runs, `tools/reference/qc2/`) are
kept for reference after launch.

## 3. Results against the agreed criteria

The criteria are those of `MATCHDAY-STAGE-Q-C1.md`, section 8, agreed on 19 December. **None has been changed.** "Agreed
conditions" means the test machine at a calibration of 75 to 90 ms with nothing else running, as Q-c1 set.

### 3.1 Achieved

| Criterion | Target | Result | Measured |
|---|---|---|---|
| Rules on, first half (test machine) | 250 ms or less | 229 ms (Q-b5f 296) | Q-c2, agreed conditions |
| Rules on, second half's build (test machine) | 400 ms or less | 305 ms (Q-b5f 580), no first half rebuilt | Q-c2, agreed conditions |
| Stand-in: slow frames under 1% in every round | | 0.17 to 0.42% in all 18 measured periods | Q-c3, 21 December (see 3.3) |
| Stand-in: no frame over 250 ms outside the hold before the first picture | | none in play or at a cut in 9 runs | Q-c3, 21 December (see 3.3) |
| Galaxy: slow frames | 0.5% or less | 0.1 to 0.2% | Q-c2 test build on his Galaxy |
| Galaxy: bottom bar under 100 ms, key transitions under 300 | | yes | his Galaxy sessions |
| Pre-match, Instant result, text first line, half-time, the week, screens | no slower than the reference beyond the noise | confirmed again on the final build (section 4) | Q-c4 |
| Memory: after 20 matches within 2 MB of match 5; picture cache 1,000 pictures and 8 MB; peak in a match 45 MB | | 14.3 MB; 922 pictures, 7.3 MB really held; 28 MB peak | Q-c3, confirmed in Q-c4 (section 7) |
| Integrity: identical pictures; regression with only agreed exceptions | | scene fingerprint identical; frame checksums identical 3 of 3; 84 of 87 with only the accepted exceptions | Q-c4 |

### 3.2 Explicitly accepted by John for the current release scope (not passed)

His words, 22 December 2026, 10:40: "I accept that several of our original match setup and first-picture targets have not been
achieved." "Do not retrospectively change the targets or report unmet targets as passed. Instead, record my explicit decision to
accept the remaining setup and first-picture shortfalls for the current release development scope." Each target below is kept as it
was, with its measured result, and is **not met**.

| Criterion | Target | Best final result | Status |
|---|---|---|---|
| Setup, warm median (test machine) | 300 (stretch 250) | 457 ms (Q-c2, agreed conditions; Q-b5f 520) | not met; accepted |
| Setup, warm slowest tenth | 400 | 581 ms | not met; accepted |
| Setup, cold first match | 800 | 1,295 ms | not met; accepted |
| Watch to first picture, first match after opening (test machine) | 1,000 | 1,748 ms (Q-c2); 1,390 by the Q-c3 tap measure | not met; accepted |
| Watch to first picture, the next match | 700 | 1,242 ms (Q-c2); 1,278 by the Q-c3 tap measure | not met; accepted |
| Galaxy: first match after opening; the next match | 600; 500 | 928; 788 ms (Q-c2 test build) | not met; accepted |
| Galaxy: rules-on first half; second half | 350; 450 | 786; 716 ms (Q-c2 test build) | not met; accepted |
| **The regression's setup stopwatch** (`test-phase25.js`, Q5) | under 400 ms | 427 ms in the final regression (538 at Q-c3) | **an accepted performance exception**, its 400 ms limit unchanged, the suite still failing it |
| **Q25, paint-ahead on large desktop screens** | at most 3 tiles a frame | 4 tiles in 3 of 2,950 frames (the phone stage passes since Q-c3) | **accepted exception**, cache and limit unchanged; Q-d visual sweep |
| **Q30, the camera's pan cap on the 360-point phone** | 150 frames | 153 frames | **accepted exception** (Option B): no change to camera speed, framing or pace; Q-d visual sweep |

His proviso stands with them: "This does not mean that we should ignore genuine performance regressions or noticeable freezes
discovered during final acceptance."

### 3.3 Still to be confirmed in final acceptance testing (Q-d)

| Item | Why it is open | Where in Q-d |
|---|---|---|
| **The Q-c3 build on his Galaxy** (worst frame in play, slow frames, the halves) | Not measured on the phone, by his decision of 22 December; to be assessed in normal gameplay, with a targeted measurement only if something is noticeable | Q-d3 (plan, 5.15) |
| **Stand-in smoothness, margin** | Met on 21 December; today, with the machine outside the agreed conditions, 0.95 to 2.4% slow frames and one 260 ms frame (section 6) | Q-d3, as part of the normal-play performance check |
| Galaxy: worst frame outside planned transitions, none over 250 ms | Last measured on the Q-c2 test build (342; 342; 567 ms, not met); the stand-in suggests Q-c3 meets it | Q-d3, his Galaxy sessions |
| Memory over long careers | The criteria are met over 20 matches; he asked for no more memory work unless extended careers find a problem | Q-d1 (plan, 5.1) |
| Frame checksums, repeated three times | Identical in 3 of 3 runs today; his decision keeps the repeats in Q-d, with investigation if a difference recurs consistently | Q-d3 and Q-d6 (plan, 5.15) |
| Q4, the penalty sequence's share of slow frames | Not measured separately in Q-c | Q-d3 normal play |

## 4. Responsiveness of the screens (Q-c4)

`tools/qc-bench.js`, parts `page`, `subs` and `menu`, three rounds alternating Q-b5f (`ref`), Q-c2b and Q-c3, nothing else running;
medians in ms, the slowest run in brackets (`tools/reference/qc4/responsiveness.md`). The page part runs at full speed at the
Galaxy's screen size; the menu part on the stand-in slowed six times.

| Screen or action | Q-b5f | Q-c2b | Q-c3 |
|---|---|---|---|
| Play to the Pre-match screen | 17.7 (19.1) | 18.1 (21.1) | 19.4 (19.9) |
| Back to club from Pre-match | 17.8 (27.1) | 21.8 (32.1) | 19.5 (20.2) |
| **Text match to its first line** | 95.3 (113.9) | 117 (130.3) | **96.9 (97.7)** |
| **Instant result** | 63.8 (81.1) | 61.5 (63.8) | **63.8 (64.1)** |
| Money: Summary; Forecast; Statement | 31.0; 31.1; 31.2 | 30.6; 30.7; 31.1 | 30.5; 30.8; 31.2 |
| After the match: Skip; Full time; Continue; the week's close | 125; 28; 30; 31 | 109; 37; 30; 31 | 109; 29; 30; 31 |
| Half-time, desktop: Play to half-time; Keep the team | 115; 101 | 106; 97 | 101; 88 |
| Half-time, phone slowed 4x: Play to half-time; Keep the team | 520; 452 | 477; 466 | 488; 430 |
| Stand-in 6x, bottom bar: Squad; Transfers; Table; Club; Home | 119; 69; 95; 67; 61 | 108; 63; 73; 61; 67 | 114; 66; 94; 60; 50 |
| Stand-in 6x: the season's statistics; Saves screen | 91; 80 | 63; 76 | 62; 81 |
| Stand-in 6x: save to a named slot; load it back | 344; 340 | 276; 313 | 315; 357 |
| Stand-in 6x: Play to the Pre-match screen; to the matchday screen | 119; 555 | 116; 557 | 80; 491 |
| Pre-match changes nothing (game and store compared) | yes | yes | yes |
| Requests beyond 127.0.0.1 | 0 | 0 | 0 |

**Reading it:** every action is within the noise of the reference measured in the same rounds; none is slower in a way that repeats.
The Q-c2b Text figure (117) is one slower round of three and was 87 to 88 ms in the five-round runs of Q-c2 and Q-c3. The stand-in
figures are six times slowed; on the Galaxy his sessions found the bottom bar under 100 ms and the key transitions under 300.
**As he asked, these areas already perform well and are left alone.**

## 5. First picture and moving playback (kept)

Both are kept, side by side, as he asked.

**The tap measure** (`tools/qc-prematch.js`, full speed, five rounds alternating, Q-c3 report section 5):

| | Q-b5f | Q-c2b | Q-c3 |
|---|---|---|---|
| First match after opening: tap to first picture | 1,569 | 1,456 | 1,390 |
| First match: tap to moving play (held still) | 1,890 (308) | 1,766 (310) | 1,692 (289) |
| Next match: tap to first picture | 1,289 | 1,234 | 1,278 |
| Next match: tap to moving play (held still) | 1,534 (193) | 1,507 (304) | 1,387 (140) |

**The benchmark's Watch measure** (`qc-page.js` in the Q-c4 bench, three rounds today, conditions as section 6): the first match
after opening 2,003 / 1,878 / 2,052 ms (Q-b5f / Q-c2b / Q-c3), the next match 1,812 / 1,795 / 1,332 ms. The first is within the noise
of three rounds (Q-c3 changes nothing before the first picture; its range 1,453 to 2,075); the second shows the cheaper picture
making of the opening.

**The rules-on preview on the stand-in** (today, `tools/qc3-pauses.js --halves`, three runs of Q-c3 and two of Q-c2b alternating):
tap to first picture, first half 4.6 to 5.5 s and second half 4.1 to 4.5 s, against 4.7 to 5.6 and 4.4 to 4.5 s for Q-c2b; tap to
moving play 5.7 to 7.1 s and 5.0 to 5.5 s against 6.6 to 7.5 and 5.5 s. (Six times slowed: about a sixth of these at full speed.)

## 6. Smoothness: today's re-measure, told plainly

The bench's preview probe (`subs-phone-probe.js`) reports a "worst frame" for each half that includes the hold before the first
picture while the match is set to play: that is why it reads several seconds for every build (Q-b5f 0.75 and 6.1 s, Q-c2b 0.78
and 5.2 s, Q-c3 0.12 and 4.6 s today; at Q-c1 4.5 and 7.1 s for Q-b5f). It is not the in-play measure. To check, I ran the
classified measure of Q-c3 (`tools/qc3-pauses.js --halves`, which puts each long frame in its place) on the final build three times
and on Q-c2b twice, alternating (`tools/reference/qc4/pauses/`):

| Stand-in 6x, rules-on preview | Q-c2b (2 runs) | Q-c3 (3 runs) | On 21 December, Q-c3 |
|---|---|---|---|
| First half: worst frame in play | 749; 732 ms | 72; 91; 76 ms | 53; 72; 51 ms |
| Second half: worst frame in play | 134; 1,758 ms | 260; 117; 250 ms | 49; 167; 160 ms |
| Slow frames, first half | 5.55%; 5.02% | 2.40%; 2.23%; 1.46% | 0.17 to 0.28% |
| Slow frames, second half | 3.87%; 3.91% | 2.12%; 1.73%; 0.95% | 0.17 to 0.25% |
| Frames a second | 47.7 to 51.7 | 52.6 to 55.4 | 59.5 to 59.8 |

**What it means.** The machine was slower and less steady today: its calibration read 58 to 104 ms across the rounds (the agreed
window is 75 to 90), and the reference's setup median read 579 ms against 520 on 21 December. Under the same conditions, Q-c3 is
far smoother than Q-c2b in every run, and the freezes Q-c3 removed did not come back (the 260 and 250 ms frames are the second
half's restart pictures, with no memory clean-up in them, the same frames that were 160 to 167 ms on 21 December). But the stand-in
criterion (under 1% in every round; no frame over 250 ms) was met on 21 December and **would not be met on today's readings**.
Today's readings were not taken under the agreed conditions, so I do not report the criterion as failed either; I report both, and
list it for confirmation in Q-d (3.3), where his Galaxy in normal play is the deciding evidence he chose. **No optimisation was
attempted**, as he instructed.

## 7. Memory: both measures kept

As he asked, the earlier pixel-only measure and the measure of what is really held are kept apart:

| After 20 matches in a row (Q-c4 bench, three rounds) | Q-b5f | Q-c2b | Q-c3 |
|---|---|---|---|
| Heap after 20 matches | 14.3 MB | 14.2 MB | 14.3 MB |
| Trend over the last 10 matches | 19 KB a match | 19 | 19 |
| Pictures held | 921 | 928 | 922 |
| Picture cache, **as measured before Q-c3** (the pictures' own pixels) | 6.3 MB | 6.4 MB | not recorded separately after 20 matches |
| Picture cache, **as measured from Q-c3** (what the pages really hold) | | | 7.3 MB |
| Page elements after 20 matches | 2,389 | 2,396 | 1,522 |
| Peak in the first match | 28.4 MB | 26.2 MB | 28.0 MB |

The Q-c3 figure of 7.3 MB is the pages it really holds; before Q-c3 the real figure was the pixels plus each canvas's own overhead,
which the tools could not see. During play the cache holds about 38 MB, before and after Q-c3: 37.6 MB really held for 31.8 MB of
pixels on Q-c3 (Q-c3 report, section 7). All three
memory criteria are met.

## 8. Setup today, for the record

`qc-bench.js --parts node`, three rounds alternating (`tools/reference/qc4/setup.md`); conditions as section 6, so these are not
under the agreed calibration and are kept for the record only:

| | Q-b5f | Q-c2b | Q-c3 |
|---|---|---|---|
| Warm setup, median (slowest tenth) | 579 (926) | 538 (777) | 519 (691) |
| Cold first match | 1,791 | 1,569 | 1,571 |
| The stopwatch, test-phase25 method | 702 | 601 | 581 |
| Rules on, first half | 316 | 307 | 292 |

Q-c3 builds the same match as Q-c2b (the scene fingerprint is identical) and gives the same times within the noise. The final
figures of 3.2 are those measured under the agreed conditions at Q-c2.

## 9. Tidy-up, final regression and integrity

**Tidy-up.**
* `tools/QC-TOOLS.md`: an index of every Q-c measuring tool and the two new suites, so Q-d can use them without reading the reports.
* Game code checked for anything left over from the measuring: none. The one trace in the match code (`TRACE_ID`, read in Node
  only) dates from 1.6.0 and is a kept development aid, not a Q-c leftover; the test switches of the picture pages (`useAtlas`,
  `held`) are used by `test-qc3-atlas.js` and change nothing unless called. Nothing removed.
* All records kept: `tools/reference/qc1-*`, `qc2/`, `qc3/`, and now `qc4/`. The reference sites and the Q-c3 Galaxy bench copies
  and their instructions are kept outside the repository, as he asked.
* **A measurement run that was not used:** the first launch of today's benchmark failed (its output folder did not exist). After
  the folder was made, a second copy of the runner was started by mistake while the first was running; both were stopped, their
  partial results deleted, and one runner started again alone. Every figure in this report comes from runs with nothing else on the machine.

**Final regression** (`tools/run-regression.sh` on `04446c9`, whose game files are the tested code `494b2d5`; clean tree, all seven
prerequisites prepared and checked, nothing else running; 12:19 to 13:33; `tools/reference/qc4/regression.txt`): **87 suites, 84
passed.** The three that did not are the three accepted exceptions, each failing exactly as recorded and with its limit unchanged:
* `test-ahead.js` (Q25): on the large desktop stage 3 of 2,950 frames paint four tiles; the phone stage passes;
* `test-camera.js` (Q30): 153 frames over the pan cap against 150;
* `test-phase25.js` (the setup stopwatch, Q5): **427 ms** against its 400 ms limit in this run (538 in the Q-c3 regression; the
  stopwatch times the machine as much as the build).

Nothing else failed. Passing, as before: the frame checksums, the game fingerprints, the four-way viewing equivalence, historical
compatibility, the smoothness suite, the save checks, `test-qc3-atlas.js` (9 of 9) and the carry-over suite (266 checks; of 85
matches, 76 built from the carry-over and 9 fell back for the same reason as always, every second half identical).

**Integrity checks** (alone, after the regression):
* **Strict scene fingerprint** (`tools/qc-fingerprint.js`, the fixed set): all 72 scenes identical to the reference, every quarter
  second, and the scenes' data (`tools/reference/qc4/fingerprint.txt`).
* **Whole-frame checksums** (`tools/frame-reference.js`, 48 frames, phone and desktop, every camera), **run three times** as he
  agreed: **all 48 frames pixel for pixel the reference in 3 of 3 runs** (`tools/reference/qc4/frame-reference-1.txt` to `-3`). The
  one-off difference of the Q-c3 checkpoint's first run did not recur. (The tool's sanity line, "too few frames, or too many of them
  alike", prints for every build, the reference included: 44 different frames of 48 in a goalless match.)
* Usage events and the leaderboard off throughout; no request beyond 127.0.0.1 in any run.

## 10. Backlog

`STAGE-Q-BACKLOG.md` records his decisions of 22 December word for word where they apply: Q5 (the stopwatch, an accepted
exception), Q25 (desktop, accepted, Q-d sweep), Q30 (Option B, accepted, Q-d sweep), Q40 (the shortfalls accepted for the release
scope, targets unchanged, 10A and 10B parked, Galaxy in normal play), Q41 and Q31 (closed for Q-c with the Q-c3 findings), Q35
(closed), Q17 (closed for Q-c), Q4 and Q6 (to Q-d), Q23 (not addressed in Q-c, for his decision), and Q36, Q38 and Q39 (in the
Q-d plan).

## 11. Next

The proposed Q-d plan (`MATCHDAY-STAGE-Q-D-PLAN.md`) is for his agreement, with the decisions in its section 8. **No Q-d work
starts until he has formally closed Q-c4 and agreed the plan.**
