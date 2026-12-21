# Stage Q, Q-c2: setup and first picture (checkpoint report, 19 December 2026; updated 21 December 2026)

**Updated 21 December 2026 (section 17 onwards): John reviewed this checkpoint and approved it in principle; step 4 has been
withdrawn as he agreed; his second Galaxy session is consolidated. The final build is `1.8.0-matchday-qc2b`, tested code
`126d6c5`. CHECKPOINT: completed, awaiting John's formal closure of Q-c2.** Sections 1 to 16 are the report of 19 December as
reviewed, unchanged; where they describe step 4 they describe the Q-c2 test build.

The checkpoint of 19 December: build `1.8.0-matchday-qc2`, tested code `dc69b03` (the game code is that of `00dea67`; `dc69b03`
adds two measuring tools only). The fixed reference is Q-b5f: build `1.8.0-matchday-qb5f`, tested
code `7a8fd38`. Everything is on `milestone-4-matchday`; nothing merged, deployed or tagged; the substitution rules stay off in the
customer and production builds.

## 1. In short

* **Every picture is identical.** The strict fingerprint of all 72 scenes of the fixed set, every quarter second, is unchanged;
  the full regression passed with only the three known exceptions, each failing exactly as it did at Q-b5f; the new carry-over
  suite passed 266 checks over 85 matches.
* **What got faster (test machine, five alternating rounds against Q-b5f):**
  * the second half's preparation, as the match view now makes it: **580 to 305 ms (-47%), within the 400 ms target**
  * the rules-on first half: **296 to 229 ms (-23%), within the 250 ms target**
  * the cold first build: 1,606 to 1,295 ms (-19%); the warm median 520 to 457 ms (-12%); the slowest tenth 782 to 581 ms (-26%)
  * in the page, Watch to the first picture for the next week's match: 1,739 to 1,242 ms (-29%)
  * the preview's second half from the tap to the first picture (the slower-phone stand-in): 5,592 to 3,330 ms (-40%)
  * the engine's deoptimisations over 24 builds: about 236 to about 152; "wrong map" about 142 to 51
* **What did not move:** Watch to the first picture for the **first match after opening the game** (1,756 against 1,748 ms). That
  build is slow because the browser is still compiling the match code, which none of the four steps changes.
* **Against the agreed targets:** the two rules-on targets are met. **The setup and first-picture targets are not met and, under
  the rule that every picture stays identical, I do not see a route to them by making the build cheaper** (section 12). This is
  the material scope point of this checkpoint: I recommend going on to Q-c3 (smoothness, your first priority) and deciding on
  Option 10 with the Galaxy figures in hand (section 13).
* **Step 4 does not fully meet its safeguard.** It shortens the still picture before play starts by about a fifth when you stay on
  the Pre-match screen for a few seconds, but it can delay Back to club and Instant result by a few milliseconds if tapped while a
  piece is being prepared. **I recommend withdrawing it** (a one-line change, on your say-so); details in section 8.
* **Your second Galaxy session:** four bench copies are ready and checked safe (section 14).
* **Estimate:** Q-c2 has taken about 2.5 working days, within its 2.5 to 3.5. Q-c3 and Q-c4 are unchanged; Option 10 stays outside.

## 2. What was done (all pushed; each step measured with the fingerprint)

| Step | Commit | What it does |
|---|---|---|
| Probe correction | `134277c` | The page probe no longer forces memory clean-ups where time is measured (they slowed the next builds; reported 19 December and accepted at 12:01). Memory is measured in a run of its own. |
| 1. Stable shapes | `134277c` | The shared context, the planner's memory, the positions, the hold records and the ball's answers each keep one shape; the tick loop runs in a function of its own, so the fast code is not thrown away at the end of the loop. |
| 2. Planner lookups | `abbe4a4` | Two lookups made once instead of at every tick (the trace switch, and the number for a run in behind). |
| 3. No first half rebuilt | `7ee116f` | The first half's build keeps its state 60 seconds of match time before half-time (every man by his id, the planner's memory, the key moments, the lists consumed so far, the referee). The second half's build checks that the first half it would reproduce is exactly the one kept, restores the state and carries on from there. If anything does not fit, it builds from the kick-off as before. |
| 4. Pre-match preparation | `00dea67` | The stands' crowd for the coming match made in small pieces while the Pre-match screen is shown, only while it is shown. |
| Tools | `dc69b03` and this checkpoint | `qc-node-carry.js` (the second half as the view builds it), the worker check in the Galaxy bench, `qc-prematch.js` (step 4), `qc-after-first.js` (diagnosis). |

**Step 3 in detail, because it is the riskiest change.** The carry-over is refused, and the match built from the kick-off, when:
a man who played in the first half is missing; a man who came on or went off in the first half stands somewhere else off the pitch
in the new build; the key moments, events or windows before the kept point differ; a list item was already due; or anything
cannot be restored. Refusals are counted. Over the 85 matches of the new suite, 76 were built from the carry-over and 9 refused
(all for the same reason: a substitute's spot off the pitch differs between the two builds), and **every one of the 85 second halves
is identical to the second half built from the kick-off.** The suite covers unchanged teams (76), one substitution (3), tactics
changed (3), two substitutions and a formation (3), injuries in the first half (22) and second half (26), red cards in the first half
(5) and second half (11), extra time (1) and cup matches (13). The kept state costs about 3 MB from the first half's build until the
second half is built; at most two are kept (two managers' matches in a week) and each is dropped once used.

## 3. The controlled comparison (test machine)

Five rounds, the three builds alternating in every round: the Q-b5f reference, steps 1 and 2 alone (`abbe4a4`), and Q-c2
(`00dea67`). Calibration 60.8 to 85.5 ms (medians 71, 74 and 71), machine load 1.0 to 2.8. Medians of five, slowest round in
brackets. Full table: `qc-bench.md` (89 measures).

| Measure (ms) | Q-b5f | Steps 1 and 2 | Q-c2 | Q-c2 against Q-b5f |
|---|---|---|---|---|
| Setup, cold first match | 1,606 (1,821) | 1,345 (1,621) | 1,295 (1,323) | -19% |
| Setup, fixed 40, first pass mean | 640 (758) | 522 (643) | 508 (554) | -21% |
| Setup, warm median | 520 (670) | 485 (580) | 457 (494) | -12% |
| Setup, warm slowest tenth | 782 (946) | 604 (681) | 581 (790) | -26% |
| Regression stopwatch method | 631 (706) | 525 (624) | 496 (545) | -21% |
| Rules on, first half | 296 (380) | 239 (320) | 229 (243) | -23% |
| Second half as the view builds it (16 halves, `qc-node-carry`; brackets: the slowest tenth) | 580 (644) | 488 (543) | **305 (404)** | **-47%** |
| Page, the scene once settled (matches 11 to 20) | 637 (787) | 570 (614) | 490 (514) | -23% |
| Page, Watch to first picture, first match after opening | 1,756 (2,209) | 1,669 (2,471) | 1,748 (1,803) | 0% |
| Page, Watch to first picture, the next match | 1,739 (1,960) | 1,527 (1,791) | 1,242 (1,432) | -29% |
| Preview stand-in, second half to first picture | 5,592 (6,482) | 4,740 (5,612) | 3,330 (3,955) | -40% |
| Preview stand-in, first half to first picture | 3,123 (3,282) | 2,649 (2,841) | 3,194 (4,422) | +2% |

**How to read the middle column.** Steps 3 and 4 do no work on a whole match (only on halves and on the Pre-match screen), so for
whole-match measures the difference between "steps 1 and 2" and "Q-c2" shows the spread of the measure rather than a gain: for
instance the next match's first picture (1,527 against 1,242) and the settled scene (570 against 490). The honest reading is
the Q-c2 column against Q-b5f, with the middle column as an indication of the spread.

**Exclusion.** Early in the run, by my mistake, two benchmark runners were started at once. Both were stopped and their results
discarded before any was used; the benchmark was restarted alone on a fresh output directory. No other run was left out; slow
rounds are kept in the figures above.

## 4. Individual and cumulative benefits

| Change | Its own benefit | Evidence |
|---|---|---|
| Steps 1 and 2 (shapes, lookups) | Whole-match setup about 12 to 20% faster cold, warm and settled; the first half 19% | Middle column against Q-b5f, and the interim three rounds (warm 488 to 395, -19%) |
| Step 3 (carry-over) | The second half's preparation 37% faster on top of steps 1 and 2 (488 to 305 ms); 47% cumulatively | `qc-node-carry`, five rounds; the new suite: 642 to 420 ms mean over 85 matches |
| Step 4 (Pre-match) | Nothing on the first picture; the still picture before play shorter by about a fifth, only after a few seconds on the Pre-match screen | Section 8 |
| All together | Section 3, last column | |

**The deoptimisation fix, cold and warm** (your request of 10:17). Cold first build 1,606 to 1,345 ms (-16%), warm median 520 to
485 ms (-7%; -19% in the interim rounds), slowest tenth 782 to 604 ms (-23%), settled page scene 637 to 570 ms (-11%). In the page,
the first match after opening hardly changed (1,756 to 1,669, then 1,748 with all steps): there the browser compiles the match code
for the first time, and that cost does not depend on the deoptimisations.

## 5. Deoptimisations (24 matches built twice, `tools/qc-deopt.js`)

| | Q-b5f | Steps 1 and 2 | Q-c2 |
|---|---|---|---|
| All deoptimisations (two runs) | 239; 233 | 154 | 150; 155 |
| "Wrong map" (an object of a changed shape) | 141; 143 | 51 | 51; 52 |
| Most affected | build 46, plan 30, natural 26 | runTicks 21, plan 19, natural 14 | runTicks 20, plan 19, natural 14 |

The remainder are mostly the first calls of a function before it has seen enough to be compiled well, which every program has.

## 6. Cold, warm and settled

The pattern of Q-c1 holds. The settled build (the match code fully compiled) is now about 490 ms in the page and about 410 to 450 ms
in Node; the second and later builds of a session move towards it; the first build after opening the game is still about three
times the settled figure, because of compiling. Warming the code up by a throwaway build was tried in the interim and rejected (it
costs 1.1 to 1.5 seconds to save about a quarter of one build).

## 7. The halves (rules-on preview)

The first half: 296 to 229 ms on the test machine (target 250, met). The second half, as the match view now builds it: 580 to
305 ms (target 400, met; slowest tenth 404). In the slower-phone stand-in the second half's first picture comes 40% sooner; the
first half's is unchanged there (3,123 against 3,194 ms, inside its spread), since that measure is dominated by the first build of
the session.

## 8. Step 4: measured at once and after waiting, and why I recommend withdrawing it

A finding first, which changes what step 4 can do: **the pictures' warm-up runs after the first picture**, while the opening
picture is held still and before the clock starts. So preparing the crowd ahead cannot bring the first picture sooner; it can only
shorten that still moment before play.

Measured with `tools/qc-prematch.js` (the page, processor slowed 6 times as for the stand-in, five alternating rounds each; a
second set of five rounds of Watch at once to settle a doubt in the first). Warm-up plus first frame, the median:

| | Q-b5f, at once | Q-c2, at once | Q-b5f, after 3 s | Q-c2, after 3 s |
|---|---|---|---|---|
| First match after opening | 952 (first set 954) | 945 (first set 1,207) | 1,269 | **920 (-28%)** |
| The crowd's part of it | 183 | 186 | 202 | **0.5** |
| The next match | 729 (712) | 670 (765) | 654 | **573 (-12%)** |

At once, nothing is gained (the first set suggested a loss; the second, alternating three builds, shows none). After a few seconds
on the Pre-match screen, the crowd is ready and the still moment before play is about 0.08 to 0.35 seconds shorter at the
slowed speed, so roughly 15 to 60 ms on the test machine at full speed.

**The safeguard.** Each piece is short, but a piece cannot be interrupted, and on the first match after opening the first piece takes
45 to 97 ms at the slowed speed (the browser makes its first crowd canvas), with the screen's worst frame 117 to 183 ms. Tapped
60 ms after the Pre-match screen appeared, over 15 runs each: Back to club 36 against 44 ms, Instant result 215 against 233 ms, Text
428 against 435 ms (medians, slowed speed). The differences are small and partly inside the spread, but they point the same way, and
you asked that preparing must not delay these taps at all.

**Recommendation: withdraw step 4** (remove the one call on the Pre-match screen; the preparation code then never runs, and the
Pre-match screen behaves exactly as at Q-b5f). Its benefit is small, it does not touch the first picture, and it cannot guarantee no
delay. The alternative is to keep it and start the preparation only after a second on the screen, which removes the delay for a
manager who taps straight through but not for one who taps just as a piece runs. Either is under half an hour plus its checks; I
have not made either change without your decision. (The code's own comment says a tap is never kept waiting; that is not quite
true and will be corrected with whichever you choose.)

## 9. The frames just after the first picture

The benchmark showed a higher worst frame in the ten seconds after the next match's first picture for Q-c2 (median 133 against
33 ms; five runs each). I checked whether Q-c2 caused it, with `tools/qc-after-first.js` (14 more runs of the two builds, plus runs
with steps 1 and 2 only and with step 4 switched off). **It is not caused by Q-c2:** every build, the reference included, sometimes
has one long frame of 200 to 400 ms about one to one and a half seconds after the first picture (the reference 367 and 217 ms,
steps 1 and 2 400 ms, Q-c2 267, 367 and 400 ms, step 4 off 200 ms). Over all runs: the reference over 100 ms in 3 of 14, Q-c2 in 6 of
14; the medians 50 and 84 ms. A sampling profile of that moment shows the same work in both builds (putting image data on canvases,
making canvases, drawing). It is one of the pauses Q-c3 is for, and I will start Q-c3's profiling there and in the second halves.

## 10. Memory

After 20 matches in a row (clean-ups forced): 14.3 MB against 14.2 MB; 922 pictures (6.3 MB) both; trend about 20 KB a match both;
peak in the first match 27.7 against 26.4 MB. **All within the memory criteria** (within 2 MB of match 5: 13.9 to 14.2 MB; the
picture cache under 1,000 pictures and 8 MB; the peak under 45 MB). The carry-over adds about 3 MB during a first half in the
preview (section 2). The preview stand-in's heap at its end (no clean-up forced) read higher for Q-c2 in the benchmark (109 against
130 MB) but lower in the Galaxy copy check (104 against 93 MB): it depends on when the browser happens to clean up, and Q-c3 will
look at it with the profile.

## 11. Integrity

* **Scene fingerprints:** `tools/qc-fingerprint.js`, 72 scenes (40 whole matches, 16 first halves, 16 whole matches for the second
  half), every quarter second, every number to six places and the scenes' own data: identical to Q-b5f after every step and on the
  final code.
* **Carry-over suite** (`test-qc2-carry.js`): 266 passed, 0 failed; 85 second halves identical, whether built from the carry-over or
  from the kick-off.
* **Full regression of `dc69b03`** (alone, clean tree, about 1 hour 35 minutes): 86 suites, 83 passed. The three that did not are
  the three known exceptions, each failing exactly as at Q-b5f: the paint-ahead (Q25: 1 and 2 frames of 2,950 painting more than one
  tile), the camera (Q30: 153 frames over the pan cap) and the setup stopwatch (453 ms against its 400 ms limit; it was 840 ms in
  the Q-b5f run on a slower day). Frame checksums, the game fingerprints, the four-way viewing equivalence, the historical
  compatibility checks, the smoothness suite (41 checks) and the save checks all passed.
* **The Pre-match screen changes nothing:** confirmed in every benchmark round (game, saved slot and store compared).
* **No request beyond the test machine** in any page run; usage events and the leaderboard off throughout.

## 12. Progress against every criterion

Test machine (median of five alternating rounds; target in brackets):

| Criterion | Q-b5f | Q-c2 | |
|---|---|---|---|
| Warm setup median (300; stretch 250) | 520 | 457 | not met |
| Warm setup slowest tenth (400) | 782 | 581 | not met |
| Cold setup (800) | 1,606 | 1,295 | not met |
| Stopwatch (under 400, method unchanged) | 631 | 496 (453 in the regression) | not met (known exception) |
| Cold tap to first picture (1,000) | 1,756 | 1,748 | not met |
| Warm tap to first picture (700) | 1,739 | 1,242 | not met |
| Rules-on first half (250) | 296 | 229 | **met** |
| Rules-on second half (400) | 580 | 305 | **met** |
| Stand-in slow frames under 1% in every round | 0.56 to 3.8% | 0.38 to 3.14% | not met by either build today (it was 0.47% at Q-c1, on a quieter machine); a Q-c3 item |
| Stand-in frames over 250 ms | 1 to 3 | 1 to 2 | unchanged; Q-c3 |
| Management screens no slower | | | **met** (bottom bar, Money, statistics, Saves, save and load all within the spread) |
| Pre-match, Text, Instant, half-time, week | | | **met**, except the small step 4 effect in section 8 |
| Camera and paint-ahead checks unchanged | | | **met** (identical results) |
| Memory | | | **met** (section 10) |
| Integrity | | | **met** (section 11) |

Galaxy targets: to be measured in your second session. **What I expect,** from the test machine: the first match after opening
about as before (about 1,100 ms; target 600); the next match perhaps 20 to 30% sooner (target 500); the first half a little sooner
when warm and about the same cold (target 350); the second half about 40% sooner, about 650 ms (target 450).

**Why the remaining targets are out of reach this way.** After steps 1 and 2, no single line of the build takes more than about 3% of
it; every change must leave every picture identical; and the first build after opening is mostly the browser compiling. Under those
rules I expect a few per cent more at most from further work on the build. The one approach that shortens the wait for the first
picture without changing any picture is to build the opening first and the rest while play has started (Option 10B). As you asked
(10:17), I am reporting this with the alternatives (section 13) rather than proposing any change to the criteria.

## 13. Option 10: background and progressive preparation (assessment; not authorised)

Neither form reduces the computation; both only move it. The Q-c2 steps are what reduced it. **Where the wait goes now**, the first
match after opening on the test machine: of about 1,750 ms, about 1,450 is building the match, about 70 the timeline, about 45 the
week played, and about 140 the first frame; the pictures' warm-up then holds the opening still for a further moment before play.

| Point | 10A: the whole match prepared in a background worker | 10B: progressive (the opening first, the rest while play runs) |
|---|---|---|
| 1. First picture | No sooner. The same build in another thread, plus sending the result across (tens of ms). | Sooner: only the opening part before the first picture; perhaps 300 to 400 ms on the Galaxy instead of about 1,100. |
| 2. Total preparation | The same, plus the transfer. | The same, plus the cost of building in pieces. |
| 3. Main screen blocked | Almost none: the screen stays responsive, an animated "Preparing the match" can play, Back works. | In a worker, almost none. On the main screen, a slice in every frame of play, which you do not want. |
| 4. Offline single file | A worker made from text inside the page. **Checked from the file in Chrome on the test machine: it starts and answers in about 100 to 150 ms.** The Galaxy session checks it on your phone. | The same, in a worker. |
| 5. Android Chrome, other browsers | Workers are supported by every current mobile browser; only the file case above was open. | The same. |
| 6. Memory and processing | A second copy of the match code in the worker (a few MB) and the match's paths sent across (2 to 3 MB). | The same, plus the pieces. |
| 7. Weaker phones | The screen stays responsive however slow the build; the wait is unchanged. | The first picture comes sooner; on a phone slower than the playback the build can fall behind it. |
| 8. Highlights, replays, skipping | Unchanged: the whole match exists before play. | Play cuts ahead to the next highlight, sometimes minutes of match time in a second or two; the build must already be past it. Skip and the goal replays need the whole match and would wait. |
| 9. Half-time, substitutions | Unchanged; the carry-over of step 3 works the same in a worker. | The second half built in pieces from the carry-over. |
| 10. Playback catching up | Not possible. | The main risk: a cut to a highlight not yet built means a wait during play, the pause you want to avoid. In a worker the build runs several times faster than play, so it would be rare, but it must be handled. |
| 11. Fallback | If the worker cannot start or fails, build on the main screen as now. | Hold the picture and finish on the main screen (a pause), or as now. |
| 12. Fingerprints | Kept: the same code doing the same arithmetic in the same order. | Kept only if the steps that today run over the whole match after the paths are built (who takes the ball when, the duels, the celebrations) are made to work piece by piece with the same results; the hardest part. |
| 13. Effort and testing | About 3 to 4 working days: the build split into what the worker does and what the view needs, the transfer, the fallback, tests. | About 3 to 5 days more on top of 10A (it needs 10A's worker), with the most risk. |

**Recommendation: neither now, and 10B never on the main screen.** Your priorities put smoothness first, and Q-c3 is where the
pauses during play are dealt with (the 750 to 1,034 ms second-half pauses on your phone are worse than any wait before the first
picture). After Q-c3, with both Galaxy sessions in hand: if the wait still feels too long on your phone, 10A first (the game stays
responsive while it waits, and it is the foundation 10B needs), then decide on 10B with 10A's measurements. If you would rather
keep the first-picture targets as they stand, 10A and 10B together (about 6 to 9 days) is the only route I can see; if not, the
alternative is to set those targets from what Q-c2 and Q-c3 achieve. That is your decision; I am not proposing either change yet.

## 14. Your second Galaxy session

Four bench copies, each checked in the stand-in browser with a saved game and slot put there first: all four finished, left them
byte for byte as they were, wrote nothing outside their own keys, sent nothing, and found that a background worker starts from the
file.

* `sm91-qc2-bench-1-reference-qb5f.html`: the reference, customer rules
* `sm91-qc2-bench-2-qc2.html`: Q-c2, customer rules
* `sm91-qc2-bench-3-reference-qb5f-halves.html`: the reference, the rules-on preview (first half, Keep the team, second half)
* `sm91-qc2-bench-4-qc2-halves.html`: Q-c2, the rules-on preview

**Steps** (as last time):
1. Phone on the charger or above 50% (please say which), battery saver off, other apps closed.
2. Save the four files, then open each from the **Files app in Chrome**, not in the Claude app's own viewer (that viewer gives a page
   no storage, and the copies will say so and stop). In the Claude app: tap the download arrow, then open the file from Files,
   choosing Chrome.
3. Run them in the order **1, 2, 1, 2, then 3, 4, 3, 4** (eight runs, about 25 minutes). For each: open it, tap "Run the bench",
   leave the phone still until "done" (about four minutes), tap "Copy the results", paste them into the chat, close the tab, wait a
   minute.
4. If a run says STOPPED, paste it anyway.

The copies cannot touch your games and send nothing; nothing has to be timed by hand. The results now end with a line on the
background worker, which settles point 4 of the Option 10 table on your phone.

## 15. Estimate, timeline and outstanding points

* **Q-c2:** about 2.5 working days used of 2.5 to 3.5. What remains is your review, your decision on step 4 (under half an hour with
  its checks), the Galaxy session and its write-up (about an hour).
* **Q-c3** (1.5 days) and **Q-c4** (0.5 days): unchanged. Q-c3 starts, once approved, with the second-half pauses (profiled), then the
  pause just after the first picture (section 9), the stand-in's slow frames, and the preview's memory reading.
* **Material change to flag:** the setup and first-picture targets (section 12). Q-c3 as planned will not close them.
* **Still open from before:** Q36 (test-contracts.js correction, before final acceptance), Q37 (usage events in Milestone 5), Q38 and
  Q39 (Q-d), your text review, and the artwork, camera, offside and mobile observations.

## 16. Records kept

* Benchmark: `qc-bench.md` and `qc-bench.json` (five rounds, three builds, every run's files); second-half runs (`qc-node-carry`,
  five rounds); deoptimisation counts; step 4 runs (25 rounds at once and after waiting, 15 tap runs); the frame diagnosis runs and
  profiles; the regression summary and the carry-over suite's log; the Galaxy copy checks. All in `tools/reference/qc2/` (the
  per-frame files compressed). The reference and comparison builds are kept on the test machine.
* This checkpoint commit adds only this report, two tools and those records: the game code is exactly that of `dc69b03`, which
  the full regression ran on.
* Tools added in Q-c2: `tools/qc-fingerprint.js`, `tools/qc-node-carry.js`, `tools/qc-prematch.js`, `tools/qc-after-first.js`,
  `test-qc2-carry.js`, and the worker check in `tools/qc-device-bench.js`. All earlier tools, results, rule switches and reference
  builds are unchanged.

## 17. Since the checkpoint (21 December 2026)

John's review (`MATCHDAY-STAGE-Q-C2-REVIEW.md`, word for word) approved steps 1, 2 and 3 and the safe fallback, agreed to
withdraw step 4, and asked, before Q-c2 is formally closed, for: his Galaxy results consolidated; step 4 withdrawn with the
relevant checks; the updated checkpoint record; the final tested code and build confirmed; and progress against the original
criteria. What was done:

| | Commit | |
|---|---|---|
| Step 4 withdrawn; version `1.8.0-matchday-qc2b`; time to moving playback added to the measuring tools; John's review and Galaxy transcription recorded | `126d6c5` | work in progress |
| Full regression and strict fingerprint of `126d6c5`; measurements of the final build; this update | this checkpoint commit | the game code is that of `126d6c5` |

**How step 4 was withdrawn.** The call on the Pre-match screen and its function are gone, and so is the code that existed only to
serve it: the match's look worked out ahead (`MD.openingLook`), the preparation itself (`Matchday.ui.prepareAhead`), the crowd
warm-up as a list of jobs, the remembered opening scale (`MD.openingP`), and the rule that kept this match's crowd pictures when a
match view opened. Leaving those in place would have kept a changed picture cache with no purpose, which John asked to avoid. The
game's sources are now exactly those of steps 1 to 3 (`7ee116f`) apart from the version, which tells the final build apart from
the Q-c2 test build (`1.8.0-matchday-qc2`). The misleading code comment ("a tap is never kept waiting") went with the code.

## 18. Checks on the final build (`126d6c5`, `1.8.0-matchday-qc2b`)

* **Strict scene fingerprint:** all 72 scenes identical to Q-b5f, every quarter second.
* **Full regression** (alone, clean tree, 1 hour 36 minutes): 86 suites, 83 passed; the three known exceptions fail exactly as
  before (paint-ahead 1 and 2 frames of 2,950; camera 153 frames; setup stopwatch 516 ms against its 400 ms limit). Frame
  checksums, game fingerprints, four-way viewing equivalence, historical compatibility, smoothness and save checks all passed.
* **Carry-over suite:** 266 passed, 0 failed; of 85 matches, 76 built from the carry-over and 9 fell back to building from the
  kick-off (all for the same reason as before), every second half identical; 655 ms from the kick-off against 424 ms from the
  carry-over (mean). The suite prints these counts on every run, so they are kept for future acceptance testing as John asked; I
  have not turned them into a pass mark, since that would be a new acceptance criterion for John to agree.
* **Nothing left running on the Pre-match screen** (`tools/qc-prematch.js`, ten runs per build alternating with Q-b5f and the test build, Watch at once and after three
  seconds, slowed six times): idle callbacks
  asked for while the screen is up, final build **0 in every run**, the same as Q-b5f (the Q-c2 test build: 26 to 33 when the
  screen stayed up for three seconds). Timers asked for are the same in all three builds (about 200 on the first Pre-match screen
  after opening while the game's art finishes loading, 0 or 1 afterwards), so none comes from Q-c2.
* **The Pre-match taps are back to the reference** (full speed, five rounds alternating): Play to the Pre-match screen 14 against
  17 ms (first match) and 18 against 19 ms (next); Back to club 20 against 21 ms; Text to the first line 87 against 87 ms; Instant
  result 51 against 54 ms (Q-b5f against final, medians).
* **The Pre-match screen changes nothing:** confirmed in every run (game and store compared before and after).

## 19. Your second Galaxy session, consolidated (21 December 2026, 10:25 to 10:54)

Eight runs in Chrome, in the order 1, 2, 1, 2, 3, 4, 3, 4, all finished, the game and store unchanged in every run. Battery 81%
falling to 76%. Full transcription: `tools/reference/qc2/galaxy-session.md`; the figures as data:
`tools/reference/qc2/galaxy-session-runs.json`. Each consolidated figure is the mean of the two runs of that copy (with two runs the
median is the mean); the individual runs are in brackets, reference runs first. "Change" is the Q-c2 test build against the reference
measured in this same session.

**Calibration:** reference 83.8, 78.7, 77.9, 76.4 ms; Q-c2 80.2, 82.8, 76.4, 76.7 ms (means 79.2 and 79.0). The phone ran as in your
first session: today's reference figures (cold 1,039, warm 897, first half 783, second half 1,098 ms) match the first session's
(1,102, 866, 785, 1,096 ms).

| Measure (ms unless stated) | Reference Q-b5f | Q-c2 test build | Change | Target | Met? |
|---|---|---|---|---|---|
| Cold whole match, tap to first picture | 1,039 (1,011; 1,066) | 928 (932; 924) | **-11%** | 600 | no |
| of which the scene | 799 (780; 817) | 720 (727; 712) | -10% | | |
| Warm next match, tap to first picture | 897 (897; **2,377**) | 788 (790; 785) | **-12%** | 500 | no |
| of which the scene | 693 (714; 672) | 622 (624; 619) | -10% | | |
| First half (rules on), tap to first picture | 783 (789; 776) | 786 (807; 764) | 0% | 350 | no |
| Second half (rules on), tap to first picture | 1,098 (1,095; 1,100) | 716 (717; 714) | **-35%** | 450 | no |
| of which the scene | 934 (931; 937) | 579 (582; 575) | -38% | | |
| Viewer preparation (the bench's own, warm): whole match | 553 (528; 538; 572; 573) | 457 (426; 424; 480; 498) | -17% | | |
| Viewer preparation: rules-on first half | 276 (274; 250; 300; 280) | 259 (253; 262; 259; 263) | -6% | | |
| Viewer preparation: whole match for the second half, from the kick-off | 565 (595; 416; 616; 631) | 570 (559; 574; 569; 579) | +1% | | (see note) |
| Worst frame, a minute of the whole match | 350 (350.3; 350.1) | 342 (316.8; 367) | -2% | 250 | no |
| Worst frame, a minute of the first half | 425 (417.1; 433.7) | 342 (350; 333) | -20% | 250 | no |
| Worst frame, a minute of the second half | **867** (800.9; 933.3) | **567** (550.3; 583.8) | -35% | 250 | no |
| Frames a second (whole match; first half; second half) | 59.2; 58.8; 58.2 | 59.1; 58.8; 58.4 | none | | |
| Slow frames, slower than 30 a second | 0.1 to 0.2% in every run | 0.1 to 0.2% in every run | none | 0.5% | **yes** |
| Text to the first line | 91 (100; 82) | 91 (98; 83) | none | 300 | **yes** |
| Instant result | 66 (49; 83) | 65 (45; 84) | none | 300 | **yes** |
| After the match: Skip; Full time; Continue; the week's close | 88; 28; 35; 32 | 73; 33; 34; 34 | within the spread | 300 | **yes** |
| Keep the team to the second half's choices | 157 (164; 149) | 162 (164; 159) | none | 300 | **yes** |
| Bottom bar (squad, transfers, table, club, home) | 33 to 34; squad 67 and 83 in the halves copies | 33 to 34; squad 90 and 56 in the halves copies | none | 100 | **yes** |
| Money, statistics, Saves screen | 33 to 34; Saves 43 to 45 | 33 to 34; Saves 41 to 45 | none | 300 | **yes** |
| Save to a named slot; load it back | 65 (58 to 81); 69 (59 to 73) | 63 (56 to 73); 62 (58 to 69) | none | 300 | **yes** |
| Play to the Pre-match screen | 26 (21; 24; 23; 34); median of five 22 and 33 | **44** (45; 49; 41; 40); median of five 38 and 49 | **+70%** | 300 | yes, but slower (step 4) |
| Back to club from the Pre-match screen | 35 (33; 34; 35; 36) | 19 (14; 18; 23; 19) | -46% | 300 | yes |
| Background worker started from the file | 4 of 4 (122 to 139 ms) | 4 of 4 (113 to 173 ms) | | | **yes, on your Galaxy** |
| Heap reading | 82 to 141 MB | 87 to 111 MB | | | see note |

Notes on the table:
* **The outlying reference run.** Run 3's warm match took 2,377 ms, almost all of it one first frame of 1,601 ms (its scene, 672 ms,
  was normal). It is kept in the record; the warm figure above leaves it out, and with it the reference mean would be 1,637 ms and
  the change -52%, which would overstate the gain. Nothing like it happened in the other seven runs.
* **The second half's preparation.** The bench's "whole match for the second half" always builds from the kick-off, so it cannot
  show step 3; the real second half, as you watch it, is the "second half, tap to first picture" row: 35% sooner, with its scene 38%
  shorter.
* **Step 4 on your phone.** Play to the Pre-match screen took about 20 ms longer in every Q-c2 run, because the test build started
  its preparation as the screen was drawn. That is the measurable cost you agreed to remove; Back to club was quicker in those runs.
  Nothing else in the table depends on step 4 (the bench taps Watch at once, before any preparation could help).
* **Worst frames.** The second half's pause is about a third shorter (867 to 567 ms), but every minute of play in both builds still
  has one frame of 330 to 930 ms, against the 250 ms target. Finding out why is Q-c3's first job.
* **Memory on the phone.** Chrome on Android reports the heap in coarse steps: each run shows the same figure from start to end, and
  the figure moves by 60 MB between runs of the same copy, so it tells us nothing about either build. Memory is measured on the test
  machine instead (section 10: within all memory criteria).

## 20. The Q-c2 test build and the final build

| | Q-c2 test build | Q-c2 final build |
|---|---|---|
| Version; tested code | `1.8.0-matchday-qc2`; `dc69b03` (game code `00dea67`) | `1.8.0-matchday-qc2b`; `126d6c5` |
| Steps | 1, 2, 3 and 4 | 1, 2 and 3 |
| Match building, halves, playback | as measured on the Galaxy (section 19) | identical code, so the same figures |
| Pre-match screen | starts the crowd preparation; about 20 ms slower to appear on the Galaxy | prepares nothing, as Q-b5f; test machine shows the reference's times |
| Still opening before play after waiting on Pre-match | about a fifth shorter (slowed test machine) | as Q-b5f |

**Is another Galaxy test needed?** Not for closing Q-c2, in my view: the only code that differs between the two builds runs on the
Pre-match screen, and the test machine shows it now behaves exactly as the reference there. If you would like it confirmed on your
phone, two checked copies are ready, `sm91-qc2b-bench-5-reference-qb5f.html` and `sm91-qc2b-bench-6-qc2-final.html`: run them
once each, 5 then 6 (about ten minutes), and paste the results. They also give the first phone figures for the time to moving
playback (section 21). Otherwise I will include the final build in Q-c3's first Galaxy session.

## 21. Time to moving playback (John, section 7)

The match view shows its first picture, then holds it still while it prepares the pictures for the opening seconds (the players
and the crowd at the opening scale), and only then starts the clock. The customer's wait is the time to moving playback, so both are
now recorded: `tools/qc-prematch.js` on the test machine and the Galaxy bench (one extra line per match: "moving play N ms after the
tap"). Moving playback is the first frame on which the clock has started and the match time shown has moved, so it is within one
frame of the true start.

Test machine, full speed, Watch at once, five rounds alternating, medians (`tools/reference/qc2/final-moving-full-speed/`):

| | Q-b5f: first picture | Q-b5f: moving play | Final: first picture | Final: moving play | Final: change in the wait to moving play |
|---|---|---|---|---|---|
| First match after opening | 1,714 | 2,055 (held still 341) | 1,500 | 1,753 (held still 275) | -15% |
| The next week's match | 1,291 | 1,543 (held still 235) | 1,252 | 1,561 (held still 309) | +1% |

On the test machine the still opening is about 0.25 to 0.35 seconds, a sixth to a fifth of the whole wait. Processor slowed six
times (the stand-in for a weaker phone) it is about 1 to 1.2 seconds on the first match and 0.6 to 0.8 seconds on the next. Most of
it is the pictures' warm-up (about half to two thirds; the crowd at the opening scale is a quarter to a third of the warm-up). None of the agreed targets covers it; I report
it alongside the first picture from now on, and it belongs with Q-c3's work on picture making, since making fewer pictures during
play and making them more cheaply would shorten it too. In these runs the final build's first picture for the first match came 13% sooner than the reference's; the
five-round benchmark of 19 December found no change there, and that is the figure I rely on.

## 22. Progress against the original acceptance criteria (final build)

None of the criteria has changed; unmet targets are reported as not met.

| Criterion | Target | Q-b5f | Final build | |
|---|---|---|---|---|
| Test machine: warm setup median | 300 (stretch 250) | 520 | 457 | not met |
| Test machine: warm setup slowest tenth | 400 | 782 | 581 | not met |
| Test machine: cold setup | 800 | 1,606 | 1,295 | not met |
| Regression stopwatch | under 400 | 631 | 496 (516 in the final regression) | not met (known exception) |
| Test machine: cold tap to first picture | 1,000 | 1,756 | 1,748 | not met |
| Test machine: warm tap to first picture | 700 | 1,739 | 1,242 | not met |
| Test machine: rules-on first half | 250 | 296 | 229 | **met** |
| Test machine: rules-on second half | 400 | 580 | 305 | **met** |
| Galaxy: first match after opening | 600 | 1,039 | 928 | not met |
| Galaxy: the next match | 500 | 897 | 788 | not met |
| Galaxy: first half | 350 | 783 | 786 | not met |
| Galaxy: second half | 450 | 1,098 | 716 | not met |
| Galaxy: worst frame outside planned transitions | none over 250 | 350; 425; 867 | 342; 342; 567 | not met (Q-c3) |
| Galaxy: slow frames | 0.5% or less | 0.1 to 0.2% | 0.1 to 0.2% | **met** |
| Stand-in: slow frames under 1% in every round | | 0.56 to 3.8% | 0.38 to 3.14% (19 December) | not met by either build (Q-c3) |
| Galaxy: bottom bar under 100, key transitions under 300 | | yes | yes | **met** |
| Management screens no slower | | | | **met** |
| Pre-match, Text, Instant, half-time, week | no slower than the reference | | Pre-match back to the reference's times | **met** |
| Camera and paint-ahead checks unchanged | | | identical results | **met** (still the known exceptions Q25 and Q30) |
| Memory | section 8 of Q-c1 | | within all three | **met** |
| Integrity | identical pictures; full regression with only agreed exceptions | | yes | **met** |

The Galaxy figures for the final build are the Q-c2 test build's, which runs the same match code (section 20).

## 23. Carried into Q-c3

* The second-half pauses on your phone (now 550 to 584 ms, from 801 to 933), with their actual cause found by profiling rather than
  assumed; then the pause just after the first picture, memory clean-up pauses, unnecessary picture and canvas making during play,
  frame pacing on weaker phones, Q25 and Q30, and memory in the rules-on preview.
* Kept on record as you asked: the pause just after the first picture exists in the reference too, but was more frequent in the
  Q-c2 sample (over 100 ms in 6 of 14 runs against 3 of 14), so Q-c3 will measure its frequency on the final build against the
  reference.
* The time to moving playback (section 21), measured alongside the first picture.
* Options 10A and 10B stay deferred; any future background worker must make it impossible for returning from the preparation
  screen, cancelling playback or falling back to the existing method to replay a match, advance the week twice or undo a committed
  match (your section 5).

## 24. Final build, tested code and estimate

* **Final build:** `1.8.0-matchday-qc2b`. **Tested code:** `126d6c5` (full regression, strict fingerprint and the final-build
  measurements all on it). This checkpoint commit adds only this update, the measuring tool's split of the wait into its parts,
  and the records; the game code is unchanged from `126d6c5`.
* **Records:** `tools/reference/qc2/` (benchmark, second-half runs, deoptimisations, step 4 and final-build Pre-match runs, moving
  playback runs, frame diagnosis, both regressions, the Galaxy session and copy checks).
* **Estimate:** Q-c2 has taken about 2.75 working days of its 2.5 to 3.5. Q-c3 (1.5 days) and Q-c4 (0.5 days) are unchanged. Q-c3
  will not start until you have formally closed Q-c2.
