# Stage Q, Q-c3: smoothness and memory (checkpoint report, 21 December 2026)

**CHECKPOINT: completed, awaiting John's review and approval.** Build `1.8.0-matchday-qc3`, tested code `494b2d5`. Compared with
the Q-c2 final build (`1.8.0-matchday-qc2b`, `126d6c5`) and the fixed Q-b5f reference (`1.8.0-matchday-qb5f`, `7a8fd38`).
Everything is on `milestone-4-matchday`; nothing merged, deployed or tagged; the substitution rules stay off in the customer and
production builds. Authorised by John on 21 December 2026, 13:57 (`MATCHDAY-STAGE-Q-C2-APPROVAL.md`).

## 1. In short

* **The freezes during play were memory clean-ups, and they grew with the number of canvases the game made.** Every one of the
  player pictures (about 14,000 different ones in a match) had a canvas of its own, and a minute of play made and threw away about
  11,000 of them. The second half's long pause, just after its clock starts, was the same clean-up at its worst.
* **The fix: the pictures now share small canvases.** About 500 canvases a minute of play instead of about 11,000, the pictures'
  pixels exactly the same, memory the same.
* **Result on the slower-phone stand-in** (the test machine slowed six times, three rounds alternating with Q-c2b): the worst
  frame in play fell from **1,191 to 1,301 ms to 49 to 167 ms** in the second half, from 566 to 741 ms to 51 to 72 ms in the first
  half, and from 135 to 481 ms to 55 to 73 ms in a whole match. **Frames over 250 ms in play: none**, where every half had two or
  three. Frames over 100 ms: none in a whole match or a first half, at most one in a second half. Frame rate 59.5 to 59.8 a second;
  slow frames 0.17 to 0.42%, under 1% in every round.
* **Customer wait:** at full speed the next match now starts moving 8% sooner (1,507 to 1,387 ms, tap to moving play), because the
  opening's pictures are cheaper to make; the first picture is unchanged.
* **Every picture is identical:** the strict scene fingerprint (72 scenes) is unchanged; the whole-frame checksums matched Q-c2b in
  six of seven runs (one run differed in two desktop frames and the difference did not come back in six repeats; section 10); the
  new suite shows every picture's pixels and drawing identical; the full regression is in section 10.
* **Q25** (paint-ahead): fixed on the phone stage, still failing on the large desktop stage. **Q30** (camera pan cap): unchanged;
  it needs a change to the camera, which would change what is seen, so it is for your decision (section 8).
* **Your next Galaxy session:** four checked copies of Q-c2b and Q-c3 (section 13).
* **Estimate:** about 1.25 working days of the 1.5.

## 2. What caused the pauses

`tools/qc3-pauses.js` (new) watches a match as your Galaxy bench reaches it and puts every long frame in its place: preparation
(to the first picture and the still opening), a planned cut, or play. For each it gives the view's own drawing time, the pictures
and canvases made in it, and what the V8 profiler saw. On Q-c2b, slowed six times:

* Every frame over 250 ms in play was a memory clean-up: 150 to 350 ms in a first half or whole match, and 790 to 1,815 ms in the
  second half's first moments of play (just after its clock starts, at the restart).
* V8's own log of those clean-ups (`--gctrace`) showed them taking 250 to 1,330 ms with only 20 to 46 MB of live memory, where the
  early clean-ups at the same sizes took 5 to 37 ms: the time grew with what the browser has to visit and free beside the
  JavaScript, and the canvases were by far the largest number of those.
* A minute of play made about 11,000 canvases (one per new player picture); a whole match asks for about 14,000 different
  pictures (85 MB of pixels at the Galaxy's screen), more than the cache keeps (5,600), so most are made, dropped and made again.

**What was tried.** Reusing dropped canvases of the same size cut the canvases made by only 13% and changed nothing measurable.
Putting the pictures on large shared canvases (1,024 x 1,024) removed the clean-up freezes but slowed every frame (the browser
treats a canvas that large as a graphics-card picture and copies it again whenever a picture is written into it). Small shared
canvases (248 x 248, under that size) kept both gains: that is what was built.

## 3. What was done (all pushed)

| Step | Commit | What it does |
|---|---|---|
| Tool | `efaffb1` | `tools/qc3-pauses.js`: each long frame of a watched match, put in its place and explained |
| 1. Pictures on shared pages | `df626d2` | The library's pictures share pages of 248 x 248, cut into cells by size class; a freed cell is used again and the picture given up is marked dead; at full size a picture is drawn straight from its cell; drawn smaller with smoothing (the zoomed-out camera) it is first copied to a canvas of its size, one kept per size, because a browser blends the edge of part of a page differently; a man's held-over picture is never a dead one. Version `1.8.0-matchday-qc3`. New suite `test-qc3-atlas.js` |
| 2. Pages grown to fit | `494b2d5` | A size class's first page holds four pictures, then sixteen, sixty-four, up to the full page; the pages are limited to about 39 MB, what the pictures held before; when that is used a class gives up its own picture longest unused |
| 3. Q25 | `494b2d5` | When the ground tile cache is full, the tile given up is the one farthest from the view, not simply the least recently drawn (which was often a tile just off the edge) |

Pictures drawn from the sheet image rather than the one-byte copy (rare) keep a canvas of their own, as before. A first version of
step 2 overflowed the page size for a class's sixteenth page and quietly fell back to canvases of their own; the suite caught it and
it is corrected.

## 4. The controlled comparison: the slower-phone stand-in

`tools/qc3-pauses.js`, the test machine slowed six times at the Galaxy's screen size, 60 seconds of play from Watch at once, the
bench's game (seed 19911129, club 20, nine weeks on). Q-c2b and Q-c3 alternating, three rounds; the Q-b5f reference two rounds
right after. Each run's figure; "in play" leaves out the preparation and planned cuts.

| Measure | Q-b5f | Q-c2b | Q-c3 |
|---|---|---|---|
| **Second half (rules on): worst frame in play, ms** | 1,138; 421 | 1,191; 1,301; 1,238 | **49; 167; 160** |
| Second half: frames over 250 ms in play | 3; 2 | 3; 3; 2 | **0; 0; 0** |
| Second half: frames over 100 ms in play | 5; 3 | 4; 4; 2 | 0; 1; 1 |
| Second half: frames a second; slow frames | 57.7, 0.26%; 58.3, 0.46% | 57.2, 0.52%; 57.4, 0.35%; 57.4, 0.38% | 59.7, 0.22%; 59.5, 0.25%; 59.6, 0.17% |
| **First half (rules on): worst frame in play** | 551; 517 | 597; 566; 741 | **53; 72; 51** |
| First half: frames over 250 ms; over 100 ms | 3, 3; 3, 3 | 3, 4; 3, 3; 3, 3 | **0, 0** in every run |
| First half: frames a second; slow frames | 58.0, 0.46%; 58.2, 0.40% | 52.6, 2.30%; 58.1, 0.43%; 56.8, 0.75% | 59.8, 0.17%; 59.6, 0.28%; 59.7, 0.25% |
| **Whole match: worst frame in play** | 400; 419 | 481; 135; 410 | **68; 73; 55** |
| Whole match: frames over 250 ms; over 100 ms | 2, 3; 2, 3 | 2, 3; 0, 1; 3, 4 | **0, 0** in every run |
| Whole match: frames a second; slow frames | 58.4, 0.42%; 58.5, 0.37% | 58.2, 0.40%; 59.2, 0.42%; 57.8, 0.52% | 59.5, 0.25%; 59.5, 0.42%; 59.6, 0.36% |
| Slowest 1% of frames (all periods) | 23.8 to 27.5 ms | 24.8 to 40.9 ms | 23.0 to 26.1 ms |
| Canvases made in a minute of play | 8,600 to 11,600 | 8,600 to 11,500 | **490 to 520** |
| Worst frame at a planned cut | 40 to 88 ms | 26 to 88 ms | 25 to 88 ms |

The remaining long frames in play (160 and 167 ms, slowed six times, so about 30 ms at full speed) are the second half's first
frames after its clock starts, making the restart's pictures; no memory clean-up is among them. An earlier set of three rounds,
before step 2, gave the same picture (`tools/reference/qc3/bench1`).

On Q-c2b the second half's freeze on the stand-in was longer than on Q-b5f in these runs (about 1.2 to 1.3 s against 0.4 to
1.1 s); on your Galaxy the Q-c2 test build's was shorter (567 against 867 ms). Either way Q-c3 removes it.

## 5. First picture and moving playback (full speed)

`tools/qc-prematch.js`, test machine at full speed, Watch at once, five rounds alternating the three builds, medians.

| | Q-b5f | Q-c2b | Q-c3 |
|---|---|---|---|
| First match after opening: tap to first picture | 1,569 | 1,456 | 1,390 |
| First match: tap to moving play (held still) | 1,890 (308) | 1,766 (310) | 1,692 (289) |
| Next match: tap to first picture | 1,289 | 1,234 | 1,278 |
| **Next match: tap to moving play (held still)** | 1,534 (193) | 1,507 (304) | **1,387 (140)** |
| Play to the Pre-match screen; Back to club | 18; 18 | 19; 21 | 18; 21 |
| Text to the first line; Instant result | 87; 53 | 88; 53 | 88; 54 |

The first picture does not move (none of Q-c3 is in the build); the still opening of the next match is about half as long, because
the opening's pictures no longer each need a canvas.

## 6. The pause just after the first picture (Q41)

`tools/qc-after-first.js`, slowed six times, six runs per build alternating, the worst frame in the ten seconds after the first
picture: the first match Q-c2b 383, 150, 183, 100, 83, 100 ms, Q-c3 83, 167, 83, 83, 133, 117 ms; the next match Q-c2b 50, 67,
**283**, 33, 50, 50 ms, Q-c3 50, 67, 50, 67, 50, 50 ms. Over 100 ms: first match 4 of 6 against 4 of 6 (but none over 167 against
up to 383), next match 0 of 6 against 1 of 6. What remains is the first seconds' picture making (115 to 150 ms slowed, about 20 to
25 ms at full speed), not a clean-up. As you asked, the earlier finding (more frequent in the Q-c2 sample) stays on record; on these
runs Q-c3 shows it neither more often nor as long.

## 7. Memory

| | Q-c2b | Q-c3 | Criterion |
|---|---|---|---|
| After 20 matches in a row (clean-ups forced) | 14.3 MB | 14.3 MB | within 2 MB of match 5 (13.9 to 14.3): **met** |
| Picture cache after 20 matches | 917 to 941 pictures, 6.3 to 6.5 MB of their pixels | 921 pictures, **7.3 MB really held** | 1,000 pictures and 8 MB: **met** |
| Peak in the first match | 26 to 28 MB | 24.7 to 26.3 MB | 45 MB: **met** |
| Pictures held during play (5,600 pictures) | about 38 MB of their pixels | 37.6 MB held (31.8 MB of their pixels) | |
| Early in a match (about 1,400 pictures) | | 11.3 MB held for 9.9 MB of pixels | |

**A change in what is measured, told plainly:** the picture cache figure used to be the pictures' own pixels; it is now what is
really held (the pages), and the pictures' own pixels are given beside it. Before Q-c3 the real figure was the pixels plus each
canvas's own overhead, which the tools could not see. The cache criterion was set on the figure after 20 matches; during play the
cache holds about 38 MB, before and after Q-c3 (it always has: the criterion's measure did not include play).

**The rules-on preview and the kept first half:** the carry-over holds about 3 MB from the first half's build until the second half
is built, and is dropped once used; the heap at the end of a half (no clean-up forced) moves between 24 and 47 MB from run to run
for every build, and shows no growth over a match. Nothing else is held for the preview.

## 8. Q25 and Q30

**Q25 (painting the ground ahead).** The cause, found with a diagnostic copy of the suite: when the tile cache was full the tile
given up was the least recently drawn, often a tile just off the screen's edge, so a camera move of a few pixels then painted a
whole column again. The tile now given up is the one farthest from the view. **The phone stage passes** (it painted four tiles in
one frame once in 2,950). **The large desktop stage still fails:** 3 frames of 2,950 paint four tiles (it was 2), against a limit of
three. There the cache is full with the view on screen and the view the next cut opens on, and the frame right after a cut uncovers
a column. Painting the ring round the planned cut was tried and made it worse (five tiles). The remaining fixes would mean a larger
tile cache on large desktop screens (about 6 MB more there) or a change to how far ahead a cut is prepared; the first changes a
limit the suite checks and so is for your decision. The tiles look the same however they are kept.

**Q30 (the camera's pan cap on the 360-point phone).** Unchanged: 153 frames of 75,294 over the cap against 150 allowed at the
game's pace of 2.0; 147 of them are the camera panning faster than its cap to follow the ball. Bringing it under means limiting the
camera's speed on small phones, which changes what is seen (the ball could be left nearer the edge in a fast break), so it needs
your decision; I have not changed it. Options: (a) cap the phone camera's pan per frame at the suite's cap, its effect on how
well the ball is framed to be measured and shown to you before anything is kept; (b) leave the camera and keep the exception open
for Q-d's sweep.

## 9. Frame pacing on weaker phones (Q31)

The measured minute is the first minute of play. On the stand-in Q-c3 gives 59.5 to 59.8 frames a second, slowest 1% 23 to 26 ms,
and slow frames 0.17 to 0.42% in every period of every round (Q-c2b 0.35 to 2.30%, Q-b5f 0.26 to 0.46%): the stand-in criterion of
under 1% in every round is now met in all eighteen measured periods.

## 10. Integrity

* **Strict scene fingerprint:** 72 scenes identical to Q-b5f.
* **Whole-frame checksums** (`tools/frame-reference.js`, 48 frames, phone and desktop, every camera): identical to Q-c2b in six of
  seven runs. In one run (the first, right after the fingerprint) two desktop frames at the second half's restart differed; the
  same build repeated six times gave all 48 identical, and Q-c2b repeated three times was identical too. The difference is likely
  in the frames a paused view draws before its pictures are all made, which depends on timing; I report it rather than leave it
  out, and the next frame-reference run will be repeated three times as a matter of course. (The tool's own sanity line, "too few
  frames, or too many of them alike", prints for every build including Q-c2b: 44 different frames of 48 in a goalless match.)
* **New suite `test-qc3-atlas.js`** (9 checks): every picture a match asks for (7,373 in forty seconds, 34 sizes) has exactly the
  same pixels in its cell as on a canvas of its own and draws exactly the same pixels at full size and at 0.85, 0.7, 0.62 and 0.5
  with smoothing; a picture given up is dead and its cell reused; a man's held-over picture is never dead; about 600 canvases in
  forty seconds instead of about 7,500.
* **Full regression of `494b2d5`** (alone, clean tree, 1 hour 24 minutes): 87 suites (the new one included), 84 passed. The three
  that did not are the three known exceptions: the paint-ahead (Q25, now only the large desktop stage: 3 frames of 2,950 paint four
  tiles; the phone stage passes), the camera (Q30: 153 frames) and the setup stopwatch (538 ms against 400; Q-c3 does not touch the
  build). Frame checksums, game fingerprints, the four-way viewing equivalence, historical compatibility, the smoothness suite and
  the save checks all passed; the carry-over suite again 266 checks.
* Usage events and the leaderboard off throughout; no request beyond the test machine in any run.

## 11. Progress against the acceptance criteria

Unchanged criteria; unmet targets reported as not met (Q40).

| Criterion | Target | Q-c2b | Q-c3 | |
|---|---|---|---|---|
| Stand-in: slow frames under 1% in every round | | 0.35 to 2.30% | 0.17 to 0.42% | **met** |
| Stand-in: no frame over 250 ms outside the hold before the first picture | | 2 to 3 a half | none in play, none at a cut | **met** |
| Galaxy: worst frame outside planned transitions | none over 250 ms | 342; 342; 567 ms (Q-c2 test build) | to be measured | stand-in suggests met |
| Galaxy: slow frames | 0.5% or less | 0.1 to 0.2% | to be measured | |
| Memory: after 20 matches; picture cache; peak | 2 MB; 1,000 and 8 MB; 45 MB | met | met (cache 7.3 MB really held) | **met** |
| Camera and paint-ahead checks | unchanged or better | | Q25 phone now passes; desktop and Q30 open | partly |
| Setup and first-picture targets (Q40) | as agreed | not met | unchanged (Q-c3 does not touch the build) | not met |
| Integrity | identical pictures; agreed exceptions only | | see section 10 | |

## 12. Options 10A and 10B: updated recommendation

The playback freezes, your first priority, are dealt with without either option. What is left of the customer's wait is the
preparation before the first picture (on the test machine about 1.4 s for the first match after opening and 1.3 s for the next;
on your Galaxy about 0.9 and 0.8 s) and the still opening after it (now about 0.15 to 0.3 s). **My recommendation stands: neither
now.** Run the Galaxy session first; if the wait still feels too long on your phone, 10A (the game stays responsive while the
match is prepared) is the one to consider first, with your safeguard that returning, cancelling or falling back can never replay a
match, advance the week twice or undo a committed one; 10B only after 10A's results, and never on the main thread.

## 13. Your next Galaxy session

Four bench copies, each checked in the stand-in browser with a saved game and slot put there first (all four finished, left them byte for byte as they were, wrote nothing outside their own keys, sent nothing,
had no page errors, and started the background worker). They record the
time to moving playback as well as the first picture.

* `sm91-qc3-bench-1-qc2b.html`: Q-c2 final, customer rules
* `sm91-qc3-bench-2-qc3.html`: Q-c3, customer rules
* `sm91-qc3-bench-3-qc2b-halves.html`: Q-c2 final, rules-on preview
* `sm91-qc3-bench-4-qc3-halves.html`: Q-c3, rules-on preview

**Steps:** phone above 50% or charging (please say which), battery saver off, other apps closed; open each from the **Files app
in Chrome**; order **1, 2, 1, 2, then 3, 4, 3, 4**; for each, Run the bench, leave the phone still until "done", Copy the results
(or screenshot as before), close the tab, wait a minute. About 30 minutes in all. Q-b5f is left out: your two sessions already
measured it twice on this phone; tell me if you would like it included.

## 14. Outstanding issues, and what they mean for Q-c4 and Q-d

* **For your decision:** Q30 (section 8, a and b); Q25 on large desktop screens (a larger tile cache there, a limit change).
* **Q40:** the setup and first-picture targets remain unmet (Q-c3 does not touch the build).
* **Q-c4** (half a day, not started): the existing plan's tidy-up and the final Q-c measurements, with your Galaxy results folded
  in. Nothing in Q-c3 adds to it.
* **Q-d:** Q36, Q38, Q39, your text review, the artwork, camera, offside and mobile observations, as before; and the frame-reference
  repeat noted in section 10.
* **Estimate:** Q-c3 about 1.25 working days of 1.5. I will not start Q-c4 until you have reviewed and approved Q-c3.

## 15. Records

`tools/reference/qc3/`: both stand-in benchmarks (`bench1`, before step 2; `bench2`, the final code), the Q-b5f runs (`bench3`),
the first-picture and moving-play runs (`prem3`), the after-first-picture runs (`af`), the experiments (canvas reuse, large and small
pages), V8's clean-up log, and the regression summary.
