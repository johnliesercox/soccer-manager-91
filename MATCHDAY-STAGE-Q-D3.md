# Stage Q, Q-d3: matchday final acceptance

**24 December 2026. For John's review and approval.** The game is unchanged: this is the approved build `1.8.0-matchday-qd2b`. Everything
below was measured on it, in the customer release configuration. Q-d4 has not been started.

## 1. Summary

* **The matchday is sound.** A match leaves exactly the same game behind whichever way it is followed. Nothing in the match graphics or
  their speed has changed since you approved them.
* **Three visible faults need your decision** (section 3). Each has a correction already tried on a separate copy, and none changes a
  result or a statistic:
  1. **Q23:** after an off-the-ball sending-off, the ball can be carried off across the pitch, or snap from one man to another.
  2. **Q62, new:** a match opened within seconds of loading the game can start with the old generated figures.
  3. **Q63, new:** a man sent off in extra time can be shown going off in the 90th minute, and then "score" without being there.
* **Estimate for all three: 0.30 day, which is all of the allowance left.** I recommend correcting all three. Nothing has been changed.
* **Q60 is explained:** the checksum difference was the test's timing, but it led to Q62.
* **Your three questions from the closeout are answered** in section 2. One of them corrects a figure of mine: Q-d4 is 1.25 days.
* **Regression:** 93 suites, 90 passed. Only the three accepted exceptions failed, with their limits unchanged.

## 2. Your questions from the Q-d2 closeout

**Hall of Fame (Q59): the missing season is recovered.** I lost the Hall of Fame's write at the end of a first season, as an interruption
would, then played the next season to its end. The entry was complete: two seasons, the first season's cup, and the same points as the
career in the game. This works because the whole career is worked out afresh each time.

There is one gap. If that career is **given up before another season ends**, its last completed season is never written. That needs an
interruption in the instant between two writes, followed by abandoning the career. I would leave it alone.

**The recovery checks cannot touch the active game.** I played a game for three seasons, checking, repairing and trying out another,
harmed game between every two weeks, bad files included. 583 new players were given the same numbers in the same order, and the finished
game was identical to the last character to one played without. The engine keeps four variables between calls (three for random numbers,
one for player numbers), and all four are put back. The test reads that list from the engine itself, so a fifth could not be missed.

Both are held permanently by `test-qd3.js`.

**Q-d4 is 1.25 days, not 1.** The first-time customer journey you added is included and has not been dropped. My closeout quoted the
plan's original figure, from before you added it. The plan is corrected. The remaining planned work after Q-d3 is 2.5 days:

| | |
|---|---|
| Q-d4 layouts, first-time customer journey, rules-on preview | 1.25 days |
| Q-d5 text catalogue and review | 0.75 day, plus your corrections |
| Q-d6 release candidate | 0.5 day |

## 3. Three visible faults, for your decision

Clips of all three, before and after, are at the top of the review pack.

### Q23. The ball wandering after an off-the-ball sending-off

**What you see.** A player is struck away from the ball, the linesman flags, and the referee goes over to him. The fault takes two forms:

* **The ball is carried off.** Two team-mates run over to protest. If one of them is the man with the ball, he takes it with him, up to
  72 m from its place. Then a free kick is taken, sometimes with nobody there. That last part is what I first recorded as Q23.
* **The ball snaps.** The man who was struck, or the man who struck him, has also just been given the ball. He is busy with the incident,
  so the ball jumps between him and where it really is, by up to 28 m.

**Cause.** The picture picks men for the incident without checking who has the ball.

**How often.** In 10,400 matches, with 1,679 sendings-off:

| | Now | With the correction |
|---|---|---|
| Ball carried more than 5 m from its place | 50 | **0** |
| Ball visibly jumps in the highlights | 23 | **0** |

The two overlap. Together it is about one match in 200, or one sending-off in 34.

**Correction.** The man with the ball stays with it, and the next nearest man goes to protest. If the ball had gone to a man in the
incident, his nearest team-mate has it instead. The commentary line about winning that ball then names the man who is seen with it.
My first version cured only the first form. I found the second when checking it.

### Q62 (new). The old figures at the start of a quick match

**What you see.** For the first second or two the players are the plain generated figures, not the approved ones.

**Cause.** The match clock is meant to wait until the players' pictures for the close camera have been read. The check that decides
leaves that part out.

**When.** Two cases, both on the test machine:

| | At normal speed | Slowed four times |
|---|---|---|
| Watch pressed as soon as possible: desktop, or phone sideways | 1.8 to 2.0 s | 3.6 to 11.5 s |
| The same, phone upright | none | 4.6 s |
| Watch pressed after 5 seconds or more on the club screen (20 s or more, slowed) | none | none |
| **An upright phone turned sideways during a match, at any time** | 1.2 s | 3.1 to 4.2 s |

It was the same in the approved Q-c2 build, so it is not new. A returning customer who taps Continue, Play and Watch could meet it.

**Correction.** The match waits for the pictures, with the "Preparing the ground..." message already used and its six-second limit
kept. A turned phone keeps the size it has until the new one is ready. On the copy, none appeared in any case. The cost is up to about
2 seconds more on a very quick start here, and nothing otherwise.

### Q63 (new). Sent off too early in extra time

**What you see.** A man is sent off in the 90th minute, then "scores" in extra time. The ball goes in by itself and he is missing from
the celebration.

**Cause.** The match record is right: it has his goal, then his red card, both in extra time. The picture always places a card within
the 90 minutes.

**How often.** 3 in 10,400 matches, all cup ties. **Correction:** one line. On the copy he scores, celebrates, and then goes off.

### What the corrections change

I compared 704 matches with and without the Q23 and Q63 corrections. **Every match record was identical, and so were the careers they
belong to.** Nine matches were drawn differently, and every one has such an incident or an extra-time red card. The related test suites
all pass on the copy: incidents, off-the-ball drama, extra-time goals, goal line, corners, highlights, ball contact and playback.

| | Estimate |
|---|---|
| Q23, both forms, with a permanent test | 0.10 day |
| Q63, with a permanent test | 0.05 day |
| Q62, with a permanent test in a browser | 0.10 day |
| The closing regression and integrity checks | 0.05 day |
| **Total** | **0.30 day** (0.30 day left) |

**That leaves nothing for faults found in Q-d4 to Q-d6.** If you would rather keep a reserve, Q63 is the one to leave: it is the rarest.

**Two references would need setting again, with your approval.** Both hold the faults themselves:

* Q62: five of the 48 reference frames, taken while the old figures were showing. The other 43 stay the same.
* Q23: one of the 72 reference scenes, a match in which the ball is carried off. The other 71 stay the same.

The old references are kept either way.

## 4. Q60: what differs in the two reference frames

**Only the players differ.** The pitch, lines, stands and positions are identical. In each frame, one to seven men were drawn as the
old generated figure in one picture and the approved figure in the other.

**It is the test's timing.** The tool takes its first pictures while the players' pictures are still being read, so how many frames
catch the old figures depends on the moment. When I made it wait, 12 runs of 12 were identical. The first five frames, the reference
included, show old figures every time.

So it is not a fault in how pictures are drawn, and the game was not altered to suit the test. But a customer can meet the same thing,
which is Q62.

## 5. The same match, whichever way it is followed

Twelve careers were played through the screens five ways: result at once, text match told to the end, text match skipped, watched to the
final whistle, and watched then skipped. **After every week the whole saved game was the same to the last character.**

| | |
|---|---|
| Weeks, each played five ways | 118 |
| The manager's own matches | 139 |
| Won in extra time | 8 |
| Penalty shoot-outs | 12 |
| Against European clubs | 13 |
| Injuries and cards | 82 and 375 |
| Hot-seat | one career with three managers |

Half-time saves belong to the substitution rules, which are off in the release game. They are tested with the preview in Q-d4.

**The picture against the record.** I checked where the man was at every touch of the ball in 1,080 ordinary matches (939,000 touches).
36 were out of place, most by a metre or two. Three were over 10 m: two were Q23, and the third was not in the highlights. After a
goalkeeper is sent off, the defender in goal is occasionally caught 10 m or more out, in about one match in 2,000. I have recorded both
as Q64 and recommend no action.

## 6. The visual sweep

Nothing here has changed since you approved it. Every item is in the review pack for your eye.

| Item | Measured now | My recommendation |
|---|---|---|
| Offside passes with nothing given (Q9) | In the highlights, about 1 match in 9; most under a metre; none led to a goal | Leave |
| Both posts in view, phone upright, both sides on Work it in | **191 of 191.** It was 94%. The old problem has gone | Close |
| Both posts in view, phone sideways | 71 of 81, as before | Leave |
| Ball in view: upright, sideways, desktop | 99.8%, 98.4%, 99.8% to 99.9%, as before | Leave |
| Camera pan (Q30) | 153 frames against 150, exactly as accepted | Accepted |
| Striped shirt, smallest boots, main stand figures | As recorded on 15 December | Leave, unless the Galaxy says otherwise |
| Linesman's flag; offside and substitution cuts (Q10, Q12) | Unchanged | Leave |
| Celebrations after a miss, sprint starts, the referee left behind (Q20, Q22, Q24) | Unchanged | Leave |

## 7. Playback, shoot-outs and memory

The match graphics code is **identical, line for line, to the Q-c3 build you approved.** I measured both builds.

* **At normal speed:** 14,400 frames of highlights and shoot-outs, upright and sideways. Not one was late.
* **Shoot-outs (Q4):** as smooth as ordinary play, now measured on their own for the first time since the old probe.
* **On the slowed test phone,** 60 seconds of play in each build:

| | This build | Approved Q-c3 build |
|---|---|---|
| Frames a second | 58.8 | 58.9 |
| Freezes over a tenth of a second during play | none | none |
| Longest frame in play | 72 ms | 63 ms |
| Tap to first picture | 5.8 s | 5.9 s |
| Tap to moving play | 7.3 s | 7.2 s |

* **Memory** after each match stayed between 12.6 and 13.4 MB. The long-career check was done in Q-d1.

## 8. Regression and integrity

**Full regression** on commit `85de516`, alone on the machine: **93 suites, 90 passed**, including the new `test-qd3.js`. The three failures are
the accepted exceptions, with their limits unchanged:

| Suite | Now | Accepted |
|---|---|---|
| `test-ahead.js` (Q25) | 3 of 2,950 frames | 3 of 2,950 |
| `test-camera.js` (Q30) | 153 frames against 150 | 153 |
| `test-phase25.js` (setup stopwatch) | 491 ms against 400 ms | 421 ms last time |

**The stopwatch reads slower today, and it is the machine.** I ran it alternately on the approved Q-c3 build and this one: 532 and 571 ms for
the approved build, 553 and 505 ms for this one. The code it times is the same.

**Integrity.** All 72 reference scenes are identical. The whole-frame check ran four times: identical twice, and twice with only the two
known Q60 frames different. No test, limit or reference has been changed.

## 9. Your part

1. **The visual review pack** (`sm91-visual-review-pack.html`, about 20 minutes). Eleven items, with your answers collected at the end to
   copy back. Items 1 to 3 are the decisions above.
2. **Galaxy session 2** (about one hour): `MATCHDAY-STAGE-Q-D3-GALAXY.md`, with its test copy and sample. Ordinary matches, a shoot-out,
   and both orientations. The three faults are still in this copy, and Part 1 looks for Q62.
3. **Galaxy session 1** is still outstanding, as agreed. The two can be done in either order.

## 10. Limits

* Only Chromium was available for these checks. Real phones are covered by your sessions, and other browsers by Milestone 5.
* The slowed test phone is a stand-in. It has always been a guide, not a measure of your Galaxy.
* The corrections have been tried on a copy, but have not been through the full regression. That is part of the estimate.
