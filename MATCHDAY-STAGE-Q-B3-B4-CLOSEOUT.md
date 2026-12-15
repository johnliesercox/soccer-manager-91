# Stage Q, the closeout of Q-b3 and Q-b4 (14 December 2026)

John watched both previews on 14 December and closed both checkpoints at 16:56. This note records his decisions in his words, the one change they make to the build (the pace of the football in a highlight, 2.0 in place of 1.7), the regression and performance readings on the closing build, and the road from here. The artwork review he asked for next is its own document: `ARTWORK-REVIEW-STAGE-Q.md`.

**Accepted by John on 15 December 2026 (09:35):** "I'm happy with the Q-b3 and Q-b4 closeout. Keep 2.0× as the default, including for penalty shoot-outs, and keep the current cut timings. The match pace feels right to me, and I'm happy with the shorter linesman and substitution cuts." His decisions on the artwork review, on Q30 and on the performance readings are recorded in `STAGE-Q-BACKLOG.md`; the flag sample he asked for next is `ARTWORK-FLAG-SAMPLE.md`. One figure in section 6 is corrected below.

* **Q-b3** is closed at its checkpoint, commit `5bab9b8`, build `1.8.0-matchday-qb3` (`MATCHDAY-STAGE-Q-B3.md`).
* **Q-b4** is closed at its checkpoint, commit `d95ee6e`, build `1.8.0-matchday-qb4` (`MATCHDAY-STAGE-Q-B4.md`).
* **The closing build** is commit `6d7974d`, build `1.8.0-matchday-qb4b`: the Q-b4 checkpoint with the pace made 2.0, and nothing else. Both checkpoints and every earlier one are kept as they were.
* Everything is on `milestone-4-matchday`. Nothing is merged into main, deployed or tagged. The frozen branches and tags are unchanged.

## 1. John's message of 14 December 2026, 16:56, in his words

> Thanks. I’ve watched the previews and 2.0× is the sweet spot for me. I initially preferred 1.7×, but after playing both, 1.7× felt slightly too slow. At 2.0× the football still looks convincing and there’s enough time to see the animations properly. Please make 2.0× the default highlight pace in the current build. The rest of the animations look great.
>
> Q-b3 and Q-b4 closeout
>
> I’m happy to close both checkpoints on this basis.
>
> * Q-b3 spectacular moments. Keep Option B at the current frequencies. I’m happy with about eight diving headers and four or five overhead or bicycle kicks per club season in the standard game. Keep every diving header, overhead kick, bicycle kick and chip in the highlights. A second overhead kick can happen in the same match, within the overall limit of two spectacular moments.
> * Q-b4 camera cuts. Keep the new linesman cut for disallowed goals and the two phone cuts for substitutions in the rules-on preview. Keeping the outgoing player visible until he leaves is a worthwhile fix. I’m happy to keep the current cut timings for this checkpoint. Keep the dugout-side question in the rules-on review notes.
> * V13 linesman artwork. Carry the missing flag poles and clipped cloth into the artwork review. The raised flag in the new cut looks right. Include the 35 affected rows in the artwork review scope.
> * V18 camera approach B. Leave it parked. The improvement is mainly on phones in landscape, and it would require new artwork behind two stands. Keep the existing landscape camera exceptions documented for the final sweep.
> * Remaining offside positions. The change is a good step forward. In the 256-match sample, the visual inconsistencies went from 508 to 169, and the goals that followed them went from 34 to two. Leave the remaining cases as they are for now. I’ll look at them again during the final visual sweep, checking where the receiver is when the pass is played.
> * Q29 missing whistle. Keep it with the substitution-rules work. This is a rules-on timeline issue, so please keep it visible in that backlog for the next pass.
> * Q23 restart after a sending-off. Keep this in Q-c as already agreed.
>
> The Q-b2 decisions on quiet matches and booking notices still stand. 2.0× replaces my earlier 1.7× pace choice.
>
> Regression and next checkpoint
>
> Please run `test-style.js` with the isolated timed suites in the next regression, keeping its 25 ms limit. In the closeout, record both the Q-b4 full result of 71 out of 74 and the isolated pass for `test-style.js`. Keep the setup stopwatch and Q25 paint-ahead issue in Q-c, with Q25 now tracked for both the large desktop and phone stages.
>
> Once the closeout is recorded, bring forward the artwork review so we can finish the graphics first. Please set out what’s still open in the artwork backlog, what you recommend fixing now, and what can wait for the final sweep. Include the linesman sprites in that list. Keep the closeout and previews on `milestone-4-matchday` and preserve the earlier comparison builds. Any merge, deployment or tag still needs my approval.
>
> Roadmap from here
>
> 1. Finish the graphics. Record the Q-b3 and Q-b4 closeout, then review the remaining artwork.
> 2. Q-b5 — interface polish. Review half-time, matchday flow and the management screens. I’ll provide the specific changes I want before we agree the scope.
> 3. Q-c — performance. Work towards 300 ms match setup, with 250 ms as the stretch target. Prioritise visible freezes, phone performance, scene preparation and caching, and avoiding unnecessary first-half rebuilding. Use the Galaxy S23 Ultra as the primary real-device reference, as agreed.
> 4. Q-d — final sweep and release-candidate testing. Revisit the remaining offside and landscape cases, then test long careers, season transitions, competitions, hot-seat, saves and reloads, offline play, and the rules-on build.
> 5. Milestones 5 and 6. Commercial release preparation comes after acceptance, followed by marketing and launch. For now, the focus is finishing Milestone 4.

## 2. His decisions, one by one

| | What was asked | John's decision | What it does |
|---|---|---|---|
| Pace | (his own, from playing both) | "2.0× is the sweet spot for me... Please make 2.0× the default highlight pace in the current build." "2.0× replaces my earlier 1.7× pace choice." | 2.0 is the game's pace. Changed in the closing build (section 3). The other pace buttons stay on the Development card, in development builds only |
| Q-b3 | The frequencies; chips all shown; a second overhead kick | Option B kept at the current frequencies (about eight diving headers and four or five overhead or bicycle kicks a club season in the standard game); every diving header, overhead kick, bicycle kick and chip shown; a second overhead kick allowed within the limit of two moments | Nothing changes. V08 is closed |
| Q-b4, the cuts | The linesman cut, the phone cuts for substitutions, the cut lengths | All kept, at the current timings "for this checkpoint". "Keeping the outgoing player visible until he leaves is a worthwhile fix." | Nothing changes. V10 and V19 / Q12 are closed |
| The dugout side | Whether men going off and coming on should use the far side, where the dugouts are | "Keep the dugout-side question in the rules-on review notes." | Recorded in the rules-on review notes (`STAGE-Q-BACKLOG.md`); not changed |
| V13 / Q10 | Render the flag pictures again now, or leave for the artwork review | Carried into the artwork review, with all 35 affected rows in its scope. "The raised flag in the new cut looks right." | In `ARTWORK-REVIEW-STAGE-Q.md`. Nothing rendered |
| V18 / Q11 | Camera approach B and its artwork | "Leave it parked." | Parked. No artwork. The phone landscape camera exceptions stay documented, for the final sweep (Q-d) |
| V12 / Q9 | The 169 offside positions that remain | "Leave the remaining cases as they are for now. I'll look at them again during the final visual sweep, checking where the receiver is when the pass is played." | Left. For the final sweep (Q-d) |
| Q29 | The missing whistle with rules on: now, or with the substitution rules' work | "Keep it with the substitution-rules work... please keep it visible in that backlog for the next pass." | In the rules-on review notes. Not changed |
| Q23 | (confirmed) | "Keep this in Q-c as already agreed." | Stays for Q-c |
| Q-b2 | (confirmed) | "The Q-b2 decisions on quiet matches and booking notices still stand." | The dull-match floor and the booking notice are as decided on 13 December |
| The regression | `test-style.js` | Run with the isolated timed suites from the next regression, its 25 ms limit kept; record the Q-b4 result of 71 of 74 and the isolated pass | Done in this closeout's regression (section 4) |
| Q25, the setup stopwatch | | Both stay in Q-c; Q25 tracked for the large desktop and the phone stages | Recorded in `STAGE-Q-BACKLOG.md` |

## 3. The one change to the build: the pace is 2.0

### 3.1 What changed

* **The game.** `src/matchday/playback.js`: the pace the football in a highlight is played at, unless another is chosen, is 2.0 times real-life speed (`QB2_DEFAULT_PACE`; it was 1.7). One number. The programme is the same at every pace, so what a match shows, where each highlight begins and ends, the commentary and the record are exactly as they were.
* **The Development card** (development builds only). It opens at 2.0. The four pace buttons are still there (Existing, 2.0, 1.7, 1.5), so 1.7 is a press away for comparison. A pace chosen on the card by an earlier build is not carried into this one: it was a choice made when the game began at 1.7, and carrying it would have left the card at 1.7 for anyone who had last pressed that button. A pace chosen on this build's card is kept for the next visit as before.
* **The build's name.** `1.8.0-matchday-qb4b` (the service worker's cache name follows it), so that it can be told from the Q-b4 checkpoint.

### 3.2 It is the only change, and how that is held

A strict fingerprint of twelve matches (rules off and on: every event, every player and the ball every quarter second, the programme, every commentary line, the officials, the camera's frame and who is off the pitch) was taken of the Q-b4 checkpoint as committed, before the pace was touched (`tools/reference/qb4-programme-fingerprint.json`).

* **At 1.7 the closing build is the Q-b4 checkpoint exactly,** in every part.
* **At its own pace, 2.0, it differs in the programme part alone** (the pace and the time a match takes to watch), in all twelve matches, and in nothing else: the events, the scene, the commentary and the officials are the same. That fingerprint is kept as the closing build's reference (`tools/reference/qb4b-programme-fingerprint.json`).
* The older comparisons still hold, made at the pace their references were made at: with Q-b4 off the Q-b3 build, with Q-b3 off the Q-b2 build, with Q-b2 off the Q-b1 closing build.

`test-programme.js` now holds all of this (checks 12 to 14; section 4.3).

### 3.3 What it does to the time a match takes

Measured on the closing build with the baseline tool (`tools/qb2-baseline.js`, 60 matches a sample; the outputs are `tools/reference/qb4b-baseline-*.txt`). Time to watch a match at normal speed, with goal replays:

| Sample | At 1.7 | At 2.0 | Shorter by |
|---|---|---|---|
| World 4242, rules off | 147.8 s (2 min 28 s) | **130.7 s (2 min 11 s)** | 17.1 s |
| World 1717, rules off | 149.6 s | **132.0 s** | 17.6 s |
| World 2468, rules off (independent) | 156.1 s | **137.7 s** | 18.4 s |
| World 4242, rules on | 156.7 s | **138.4 s** | 18.3 s |

* Without replays, world 4242 with rules off: 113.1 s at 2.0 against 130.2 s at 1.7. Goal replays are unchanged, as they have been since Q-b2.
* By goals, at 2.0 with replays (world 4242, rules off): a match with one goal or none about 1 min 23 s; two or three, about 1 min 57 s; four or five, about 2 min 45 s; six or more, about 3 min 44 s. A busy match still takes longer than a quiet one by the same margins the safeguard asks at 1.7 (it now asks them at 2.0 as well).
* The 1x, 2x and 4x buttons work on top of the pace as before.

### 3.4 Three things that follow from it

* **A penalty shoot-out is played at 2.0 as well.** Since Q-b2 the shoot-out is "played at the pace chosen" (`MATCHDAY-STAGE-Q-B2.md`, section 3), so it follows the game's pace: each kick takes 15% less time to watch than it did at 1.7. It is what the build did whenever 2.0 was chosen on the card. If you would rather the shoot-out stayed at 1.7, say so: it is a small change, and it would be yours to approve.
* **The camera's cuts are a little shorter on the screen.** They are timed in match time, like everything in a highlight, so at 2.0 the cut to the linesman's flag is on the screen for 1.3 s (1.5 s at 1.7), the cut to the man going off for about 2.0 s (2.3 s) and the cut to the substitute for 2.8 s (3.3 s). In match time they are exactly as built, and they are what you watched whenever the card was at 2.0. You kept the timings "for this checkpoint"; if at 2.0 any of them now feels short, each is one number.
* **The booking notice in a fast-forward is not affected.** It is timed in real seconds (1.7 s, your decision of 13 December; the same digits as the old pace, by coincidence) and reads as it did.

## 4. Safeguards and the regression

### 4.1 The Q-b4 checkpoint's result, recorded as you asked

* **The Q-b4 full regression: 74 suites, 71 passed** (run with nothing else on the machine). The three that failed: `test-phase25.js` (the setup stopwatch, the known exception, for Q-c); `test-ahead.js` (Q25, the paint-ahead check, on two stages of its sample); `test-style.js` (its stopwatch read 27.0 ms against the 25 ms limit on a slow machine, in a lane beside another suite).
* **`test-style.js` run alone on the same code: it passes, 91 checks, the stopwatch at 21.0 ms.** Read in turn with the Q-b3 build it is the same (Q-b3 23.3, 23.6 and 25.5 ms; Q-b4 23.0, 25.5 and 24.1 ms).

### 4.2 This closeout's regression, with `test-style.js` among the timed suites

Run on a clean copy of the final code and final tests, both pages built, with nothing else running on the machine: two lanes side by side, then the suites that time themselves, alone and one at a time. From this run `test-style.js` is one of those, as you asked; its 25 ms limit is unchanged.

**74 suites, 72 passed.** The two that failed are the two known exceptions, both for Q-c:

| Suite | Result | What it is |
|---|---|---|
| `test-phase25.js` | Fails its stopwatch: 756 ms a match against the 400 ms limit | The setup stopwatch, the known exception (Q5, Q17). The machine was slow again; section 5 reads the builds in turn. The limit is unchanged |
| `test-ahead.js` | Fails its tile check on two stages of its sample, exactly as at Q-b4: one frame of 2,950 on the phone stage (366x411) and two of 2,950 on the large desktop stage (1164x756), none of more than four tiles | Q25, now tracked for both stages. The limit of three is unchanged; nothing optimised |

**`test-style.js` passes with the timed suites: its stopwatch read 19.8 ms against the 25 ms limit** (10.7 ms with no lean), all 91 checks. So the failures in the Q-b3 and Q-b4 runs came from what was running beside it, as the runs alone had shown.

Among the 72 that pass, with their thresholds unchanged: the movement, locomotion, natural-movement and contact suites; the camera suite (48 checks, the two phone landscape figures still open and reported); `test-cuts.js` (18), `test-onside.js` (9), `test-spectacular.js` (15), `test-programme.js` (24, with the three new checks), `test-shootout.js` (32), the playback, highlights, replays and names suites; the saved-game, reload and record suites; and the engine's fingerprints with rules off and on.

The code committed is the code the regression ran on: checked file by file before the commit. Every file of the game's source, the harness, the build script, the assets and all 74 tests is identical in the repository and in the regression's copy (checksum `db4c80b23065b7f2c28207b367e882f1` over the source and the tests in both), and the standard game and the rules-on preview built from the repository are byte for byte the files the regression built. What differs is the documents, the records of the readings, and two tools written after the run and used by no test (`tools/camera-at-pace.js`, `tools/artwork-review-sheet.py`).

### 4.3 Tests changed, and why (each reason is written in the test)

| Test | The change | Why |
|---|---|---|
| `test-programme.js`, the first check of part A | It held that the game's pace was 1.7; it now holds that it is 2.0 | Your decision of 14 December replaces your choice of 13 December. Nothing else in the suite is changed; the checks that name 1.7 pass that pace themselves |
| `test-programme.js`, added | The comparison of a busy match with a quiet one is asked at 2.0 as well as at 1.7, with the same margins (30 s and 40 s) | The game's own pace should be held, not only the old one. Stricter, not looser |
| `test-programme.js`, added (checks 12, 13, 14) | At 1.7 the game is the Q-b4 checkpoint exactly; at 2.0 it differs from it in the programme part alone; the built game opens at 2.0 on the Development card, also over a pace saved by an earlier build, and the other paces can still be chosen and are kept | New safeguards for this closeout |
| `test-playback.js` and `test-shootout.js`, "the shoot-out plays at the plain pace" | Each asked this by naming the old rule's constant, 1.7. They now ask that the shoot-out is at the one pace with Q-b2 on, and at the old rule's 1.7 with Q-b2 off (the second is asked as well, where before it was not) | The constant was the same number as the Q-b2 pace only until today. Since Q-b2 the shoot-out is played at the pace chosen. What may be cut from a long shoot-out, and what may not, is unchanged |
| `test-cuts.js` check 14, `test-spectacular.js` check 15 | The comparison with the earlier build's fingerprint is made at 1.7 | Those references were made when the game began at 1.7, and their programme part holds the pace. What is compared, and that every part must be the same, is unchanged |

No threshold was changed. No suite was added or removed: 74.

## 5. Performance

Read on a quiet machine after the regression had finished. Nothing was optimised and no threshold was moved. The records are `tools/reference/qb4b-scene-build.txt`, `qb4b-standin-*.txt` and `qb4b-style-stopwatch.txt`.

### 5.1 Building a scene: unchanged

`test-phase25.js`, the time to build a match's scene, two rounds in turn and two in the opposite order:

| Build | Readings (ms) | Average |
|---|---|---|
| Q-a closing build | 491, 500, 509, 473 | 493 |
| Q-b4 checkpoint | 673, 740, 721, 706 | 710 |
| The closing build | 707, 748, 707, 675 | 709 |

The pace has no part in building a scene, and the two builds read the same. Against the Q-a build that is 44% in this sitting; the same Q-b4 code read 35% this afternoon, so the difference between the two sittings is the machine. Q17 stands as recorded, for Q-c.

### 5.2 The phone stand-in, unslowed: unchanged

Two runs each. Both builds: 59.5 to 59.9 frames a second in both halves, and 1 to 3 frames in about 3,590 slower than 30 a second (0.0 to 0.1%). Setup read 630 to 957 ms for a whole match across the four runs, with each build both high and low: the stand-in's setup readings moved by half between runs of one build today, and nothing in them separates the builds.

### 5.3 The phone stand-in slowed six times: a small cost of the pace at the start of a match

Three runs each, the builds alternating. Frames slower than 30 a second, in the first minute of each half's viewing:

| | Q-b4 checkpoint (1.7) | The closing build (2.0) |
|---|---|---|
| First half, three runs | 16 of 3,389; 10 of 3,483; 12 of 3,482 | 32 of 3,143; 21 of 3,338; 17 of 3,374 |
| First half, together | 38 of 10,354 (0.4%) | **70 of 9,855 (0.7%)** |
| First half, frames a second | 56.5, 58.0, 58.0 | 52.4, 55.6, 56.2 |
| Second half, three runs | 31 of 3,179; 8 of 3,351; 11 of 3,423 | 10 of 3,269; 11 of 3,391; 10 of 3,390 |
| Second half, together | 50 of 9,953 (0.5%) | 31 of 10,050 (0.3%) |
| Second half, frames a second | 53.0, 55.8, 57.0 | 54.5, 56.5, 56.5 |

* **In the first half the closing build read more slow frames than the Q-b4 build in every one of the three runs,** about twice as many together, and two to three frames a second fewer. In the second half there is no such difference (the Q-b4 build's total holds one poor run).
* **It is what a faster pace would do.** At 2.0 more football passes in a minute, so more cuts and more pictures made for the first time fall inside it. The first minute of a match is where most pictures are made for the first time.
* **One reading of the closing build's six was 32 of 3,143, which is 1.02%: a shade over the provisional 1% line.** The Q-b4 build's worst today was 0.98%, and the Q-b3 build read 0.95% earlier today. The line itself is not moved.
* **It does not show unslowed,** which is the quick proxy for your Galaxy (5.2). The six-times stand-in is the stress test, not a real phone.

So the pace has a measurable cost in slow frames on a heavily slowed processor at the start of a match, and none that I can measure otherwise. I do not think it is a reason to change your choice, but you asked to be told of costs before going further, so here it is. It belongs with Q-c's phone frame pacing. If you want to know before then whether it shows on a real phone, a bench copy on the Galaxy at both paces would settle it; say so and I will make one.

### 5.4 Memory and size

Chrome's memory reading was 104 to 125 MB across the ten runs, for both builds alike, in the band it has moved in since Q-b1. The game file is 16.2 MB (1,110 bytes more than the Q-b4 checkpoint: the build's name and the comments). No picture changed.

## 6. Found while checking what the pace touches: the camera suite measures at life speed (Q30)

This is not something the pace broke. It is something the pace made me look at, and you should know it.

**What I found.** `test-camera.js` steps the football a sixtieth of a match second a frame: life speed. The game does not play a highlight at life speed. It plays it at the game's pace, while the camera's own speeds are in real time. So every camera figure the suite has reported, at every checkpoint since it was written, is for a camera following football at life speed. At the pace the game plays, the camera has less time to follow the same ball.

**What I measured.** The suite's own measures and checks, unchanged, with the football stepping at the pace (`tools/camera-at-pace.js`, new; the suite's twelve matches; the records are `tools/reference/qb4b-camera-at-pace-*.txt`).

Most of the camera's figures hold at the game's pace. At 2.0: the ball in view 99.8% on both phone sizes and 99.9% and 99.8% on the desktops (99.5% asked); the striker and the ball at the strike 100%; both posts as the shot arrives 100% on phones and desktops; the empty-picture counts inside their limit.

One does not hold as comfortably: **the camera's top speed.** The camera has a cap on how fast it pans, and the suite allows it to be over that cap in 0.2% of frames. Frames over the cap:

| The football stepping at | 360 px phone | 390 px phone (your Galaxy's class) | Phone sideways | Desktops |
|---|---|---|---|---|
| Life speed (the suite as it is) | 16 (0.01%) | 14 (0.01%) | 8 | 4 and 3 |
| 1.7 (the pace until today) | 87 (0.10%) | 75 (0.08%) | 10 | 14 and 6 |
| **2.0 (the pace now)** | **153 (0.203%; 150 allowed, see the correction below)** | 106 (0.14%) | 11 | 16 and 7 |
| 2.8 (the average before Q-b2) | 301 (0.56%) | 203 (0.38%) | 32 | 46 and 14 |

* Nearly all of them are a pan faster than the cap for a frame or a few, when a fast ball has to be kept in the picture: up to 54 pixels in a frame on a phone against a cap of 13.6. None is at a cut.
* **At 2.0, on the smallest phone, the camera is over its cap in two frames more than the suite would allow** if the suite measured at the game's pace. On your Galaxy's size it is inside (0.14%). On desktops it is far inside at any pace.
* At 1.7 every size was inside. At the 2.8 the game averaged before Q-b2 the phones were two to three times over the allowance, and the suite could not see it.
* On a phone held sideways one more figure falls below its line at the game's pace: both posts in view as a shot arrives, 71 of 81 at 2.0 (73 of 82 at 1.7; 81 of 84 at life speed). It goes with the landscape exceptions, for the final sweep.

**A correction (15 December 2026).** The allowance is 0.2% of that stage's 75,294 frames, which is 150.6: 150 whole frames pass, and I rounded it up to 151 in the table and wrote "two frames more". It is three: 153 against 150. The check itself is and was the same.

**What I have done about it: nothing but record it.** The suite is unchanged and passes as it is. The camera is unchanged. It is on the backlog as Q30.

**Decided and done (15 December 2026).** John: "For Q30, update the camera suite to measure at the default game pace from the next checkpoint. Keep the existing panning limit and record the 360 px exception openly." `test-camera.js` now steps the football at the game's pace, with no limit changed, and prints this check as the known exception Q30 (`STAGE-Q-BACKLOG.md`, Q30; `TESTING-BACKLOG.md`, section 25).

**For your decision** (section 10): leave the suite measuring at life speed, or have it measure at the game's pace from the next checkpoint. The second is the truer measure. It would make this one check fail on the 360 px phone by two frames, as an open exception like the paint-ahead check, until the camera's top speed on phones is looked at; no limit would be moved.

## 7. What changes on the backlog

All in `STAGE-Q-BACKLOG.md`:

* **Closed as decided:** V08 (Q-b3), V10, V19 / Q12 (the cuts).
* **For the artwork review:** V13 / Q10, all 35 flag rows (`ARTWORK-REVIEW-STAGE-Q.md`).
* **Parked:** V18 / Q11, camera approach B and its artwork.
* **For the final sweep (Q-d):** what is left of V12 / Q9 (where the receiver is when the pass is played); the phone landscape camera exceptions, which stay open and documented.
* **For Q-c:** the setup stopwatch (Q5, Q17); Q25, the paint-ahead check, now tracked for the large desktop stage and the phone stage; Q23, the restart after a sending-off.
* **The rules-on review notes** (a new section of the backlog, so that they are in one place for the next pass at the substitution rules): Q29, the missing whistle; the dugout side; Q26 and Q28; and the spectacular moments' frequencies with rules on, which were not tuned separately.
* **The pace:** Q21 records 2.0 in place of 1.7.
* **New, Q30:** the camera suite measures at life speed (section 6). For your decision.
* **Q17** has this closeout's performance readings, with the cost of the pace on the slowed stand-in (section 5.3).

## 8. The road from here, as John set it out

1. **Finish the graphics.** This closeout, then the artwork review (`ARTWORK-REVIEW-STAGE-Q.md`: what is open, what I recommend doing now, what can wait). No artwork is made until he has agreed its scope.
2. **Q-b5, interface polish.** Half-time, the matchday flow and the management screens. He will give the specific changes before the scope is agreed. Not started.
3. **Q-c, performance.** Towards 300 ms match setup, 250 ms the stretch target. His priorities: visible freezes, phone performance, scene preparation and caching, and not rebuilding the first half unnecessarily. The Galaxy S23 Ultra is the primary real-device reference. Not started; no optimisation is authorised before it.
4. **Q-d, the final sweep and release-candidate testing.** The remaining offside and landscape cases, then long careers, season transitions, competitions, hot-seat, saves and reloads, offline play, and the rules-on build.
5. **Milestones 5 and 6** after acceptance. For now the focus is finishing Milestone 4.

## 9. Where things stand

* Q-b1, Q-b2, Q-b3 and Q-b4 are closed. Their checkpoints and comparison builds are kept: every switch on the Development card still shows the build before it, and the separate comparison build still shows the stride pictures of the first two Q-b1 checkpoints.
* The closing build is `1.8.0-matchday-qb4b` at `6d7974d`.
* Next: John's decision on the scope of the artwork review. Then Q-b5 when his list is ready.
* Nothing is merged into main, deployed or tagged.

## 10. For your decision

1. **The artwork review's scope** (`ARTWORK-REVIEW-STAGE-Q.md`, section 7): whether the linesman's flag pictures are done now, and whether the striped shirt is left for the final sweep.
2. **Q30, the camera suite** (section 6): leave it measuring at life speed; or have it measure at the game's pace from the next checkpoint (my recommendation), with its one failing check on the smallest phone kept open, no limit moved.

And three things that need no answer unless you want a change:

* the shoot-out now plays at 2.0 with everything else (section 3.4);
* the camera's cuts are 15% shorter on the screen at 2.0 (section 3.4);
* the pace costs some slow frames on the six-times-slowed stand-in at the start of a match (section 5.3). A bench copy for your Galaxy would show whether it matters on a real phone.
