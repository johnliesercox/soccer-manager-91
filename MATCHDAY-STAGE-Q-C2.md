# Stage Q, Q-c2: setup and first picture (checkpoint report, 19 December 2026)

**CHECKPOINT: completed, awaiting John's review and approval.** Build `1.8.0-matchday-qc2`, tested code `dc69b03` (the game code
is that of `00dea67`; `dc69b03` adds two measuring tools only). The fixed reference is Q-b5f: build `1.8.0-matchday-qb5f`, tested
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
