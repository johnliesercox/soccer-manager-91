# Stage Q, checkpoint Q-b1: football movement and natural player behaviour

12 December 2026. Build `1.8.0-matchday-qb1`, checkpoint commit `b363312` on branch `milestone-4-matchday` (this line added by the documents-only commit after it). For John's review on his Galaxy. Q-b2 is not started. Nothing is merged, deployed or tagged.

John's instructions of 12 December 2026 (about 11:05) are recorded in his words in `MATCHDAY-STAGE-Q-B1-MEASURES.md`, section 5. That document also holds the first measurements and the definitions he agreed.

**After John's review (12 December 2026, 18:18).** John played this build on his Galaxy, found "a very noticeable visual improvement", kept this checkpoint (`b363312`, with `23dff04`), and asked for one further focused iteration before Q-b1 is closed: the repeating shielding he saw in a couple of scenes, a prototype of the longer strides (option B of section 4), and the walk coming to a stand. His message is in `MATCHDAY-STAGE-Q-B1-MEASURES.md`, section 6; the second iteration is reported in `MATCHDAY-STAGE-Q-B1-2.md`.

**Two figures in this report were taken one step before the final code, and are corrected here.** The last change before the commit (keeping the eight seconds that build up to an offside as they were, so that the offside margin test passed) was made after the contact audit and the movement measures had been run, and I did not run those two again on the committed code. Run again on `b363312` itself (`MATCHDAY-STAGE-Q-B1-2.md`, section 10):

* **The header.** There is no header drawn off its line at the commit: all 182 headers pass, the one in question (`s1-w2-31-18-league`, 3385.2 s) 0 degrees off at 0 m. The "one header drawn 33 degrees off" of sections 0 and 5 belonged to the code as it stood before that last change.
* **Collective inactivity over whole matches.** At the commit it is 1.5, 0.8, 0.8 and 0.8 a match on the four samples, not the 0.0, 0.0, 0.0 and 0.8 of section 2.2 (a reduction of 97 to 99% against before Q-b1, where the report said 99 to 100%). By time it is 4.5, 2.8, 1.5 and 1.4 seconds a match, where the recorded files have 0.0, 0.0, 0.0 and 1.4. In the highlights, inactivity on the first sample is 0.5 a match (1.1 seconds) where the report has 0.4 (0.9 seconds); the other three samples are as reported. The other headline figures of this report (facing, turning, the carrier, stationary possession, sliding and every stoppage figure) agree with the re-run to the digits shown. Beyond those digits about a fifth of the recorded numbers differ in the third or fourth significant figure (for example foot slide over whole matches 0.3077 recorded against 0.3080 re-run), for the same reason.

**The facing figures of this report are as my tool read them, which was not as drawn.** The tool did not read three gestures the game turns to the camera (a man shown a card, a man in dismay, a celebration with the arms aloft or in the hug), and the game drew a man in one of them facing the camera while he walked or ran. As drawn, at this checkpoint genuine wrong facing in the highlights was down 75 to 80% (2.8 to 4.1 spells a match, up to 2.7 s), not the 96 to 100% of sections 0 and 2.2, with 1.5 to 3.1 sudden changes a match where this report has none. The figures below are left as they were written. The second iteration corrects the game and the tool and gives both readings (`MATCHDAY-STAGE-Q-B1-2.md`, section 5; `MATCHDAY-STAGE-Q-B1-MEASURES.md`, section 7.2).

## 0. In short

* **Facing and turning.** The sudden swings are gone: in every sample, 0 a match, against about 60 a match in the highlights and about 800 over a whole match before. Genuine wrong facing is down 96 to 100%. The longest spell is 0.47 s or less in the highlights. Over a whole match it reaches 0.53 to 0.60 s in two samples (section 2.2).
* **The man on the ball.** He no longer glides on a still picture. When the record has him hold the ball, he shields it, turns away into space, takes touches or looks up, depending on the circumstances. Team-mates show for it and opponents go with them. Unnatural stationary possession is down 92 to 95% in the highlights and 84 to 93% over whole matches. Collective standing around is down 90 to 98% in the highlights (by time, 92 to 99%) and 99 to 100% over whole matches.
* **Stoppages.** Men walk back when there is time, stop when they arrive and turn to the ball. Most no longer jog at exactly 3.6 m/s: men moving at exactly that speed are down from 55% to 9%. Needless sprinting in stoppages is down from about 20% to about 2% (1.4 to 2.1%). At throw-ins, 3.1 to 3.5 men a throw are jogging without a reason as it is taken, against about 16 before (target four or fewer). Far men rushing back when there was time: 0.0 to 0.1% (0.1 to 0.2% before).
* **Sliding.** The carrier on an unchanging picture is down from about 2% to under 0.1%. General foot slide is down 12 to 15% over all walking and running pictures. By picture: running 27%, sprinting 42%, walking 18%. **This is short of the 40 to 50% you asked me to investigate.** The library's walking and running pictures take shorter steps than a footballer does at these speeds. Section 4 explains why, what I tried, and two options for you to choose between: quicker feet, or longer-stride artwork rendered through the approved Blender pipeline. Both need your decision before I go further.
* **Safeguards.** The engine, balance, records, saves, results and statistics are unchanged (`test-presentation-only.js`). With the Q-b1 switch off, every scene is exactly the Q-a closing build's (section 7). The full regression passes apart from the known stopwatch (section 8). Ball contact is as before across 69,000 contacts, apart from one header drawn 33 degrees off.
* **Performance.** The frame rate is unchanged. Viewer setup is about 15 to 35% slower (section 6). On your Galaxy that would mean roughly 320 to 370 ms against 273 ms: still under the 400 ms limit, but above the 300 ms target. No optimisation has been done, as instructed.

**One correction to my first report.** In `MATCHDAY-STAGE-Q-B1-MEASURES.md`, the figures for facing, the man on the ball and standing still were labelled "a match". They were actually counts for the 20 sampled windows, which cover about a tenth of a match. Every figure here is scaled to a whole match from the open-play time each match has, and the highlights are measured whole. That is why the "before" figures here are larger than in that report: same behaviour, correct scale.

## 1. How to review it on your Galaxy

Two playable offline builds, sent with this report:

* `soccer-manager-91.html`: the standard game, substitution rules off.
* `soccer-manager-91-subs-preview.html`: the separate preview, substitution rules on.

Both are development builds (`1.8.0-matchday-qb1`). On the Home screen, the "Development build" card now has two Q-b1 buttons. They take effect from the next match you watch:

* **Natural movement off / on**: the whole of Q-b1 off (the Q-a pictures exactly) or on, for side-by-side comparison.
* **Change stride timing**: cycles between Q-b1's timing, quicker feet (section 4, option A), and the timing before Q-b1.

These settings are kept in that browser only. A release build never shows or reads them.

## 2. What changed, and the measured effect

Everything is presentation only and sits behind one switch, `MD.STYLE.qb1`. It is on in this build; off gives the Q-a closing build's scenes exactly.

### 2.1 What the players now do

| Area | What changed (files) |
|---|---|
| Facing | The drawn heading turns at a footballer's rate rather than jumping. As an aimed action ends, the man turns from where he played the ball. A man standing turns gently to face the play, so he sets off already facing about the right way. A man of the side without the ball stepping back or across keeps facing it (moving off it above 1.6 m/s, back on to it below 1.2 m/s, so he does not flick between the two). A man walking away while drawn in a standing action (dismay, say) faces where he walks. Turning into a pass, shot, header or trap is still immediate, so every contact is unchanged (`iso-actors.js`, `heading`) |
| Speeds | Between the four planning steps a second, the path is a smooth curve through the same points rather than straight lines whose speed jumps four times a second. Starts, stops and changes of pace are continuous. A man about to play the ball keeps the straight path his contact was made to, and so does a celebration (`trajectories.js`) |
| Slow movement | A man moving slowly is drawn stepping from 0.25 m/s, not standing and creeping. Slow creep is down about 90% (`scene.js`) |
| Stopping | A man who stops walking finishes his step, his feet coming together, rather than jumping to the standing picture (`iso-actors.js`) |
| Stride timing | Slightly quicker feet: walking about 2.3 steps a second at 1.65 m/s, jogging about 3.4 at 3.2 m/s, flat out about 5. That is within a footballer's range (section 4) (`iso-actors.js`, `GAIT`) |
| The carrier's pictures | A ball action's still picture (the dribbling touch, the feint, the drag-back, a pass's wind-up and follow-through) is held for no more than 0.45 m of travel while he moves. Then his stride carries on. A pass's wind-up now comes at the end of his run to the ball, not the start. The picture he strikes the ball in is never touched (`iso-moves.js`) |
| The man on the ball | When the record has him hold the ball (until his pass, a challenge, a foul or a stoppage, within 2.5 m of where he took it, or into the half-time whistle), he does what the circumstances suggest. Each short spell of a hold makes its own choice, so a long hold is varied. Under pressure he shields it (back to the challenger, the ball on his far side, shuffling to stay between, drawn side-on) or turns away into space. Otherwise he takes a touch to a new spot, then looks up, turning to his options in turn. The last 1.1 s is unchanged, so the pass, its moment and its spot are exactly as before (`behaviour.js`, `hold`) |
| Around him | While he holds it or walks with it, his three nearest team-mates check across the pitch and back to stay available, each at his own size and rhythm, and only across so nobody strays offside. The nearest man of the other side goes with each of them, goal-side, and the man closing the ball down keeps with him. Nobody with a part in what comes next is touched (`behaviour.js`, `around`) |
| Pace off the ball | A man's pace rises with the distance he has to go, from a walk, and each man's pace differs a little. In a stoppage he goes at the pace that gets him there by the restart: walking when there is time, never more than a jog unless he is defending a set piece near his goal, and walking if he is 20 m or more from the ball. He stops when he is within 1.5 m. A free kick's men are in place a second before the kick, a wall two seconds before; at a corner or a throw they arrive as it is taken, and the box filling for a long throw may run when the throw comes quickly. Once the ball goes out, both sides take up the restart's shape at once, not when the taker picks it up. Nobody with a part in the restart is touched: the taker, the man it goes to, his marker, a man coming off or going on, a celebration, an offside's line. Restarts happen exactly when they did (`behaviour.js`, `natural`; `scene.js`) |

### 2.2 The measured effect: John's targets

Dev samples 4242 and 1717 were used while developing. Sample 2468 is independent: it was measured only once, before and after, at the end. The same matches and definitions are used before and after (`tools/qb1-audit.js`). Rules off unless marked.

**In the highlights (what you watch), a match:**

| Measure | Target | 4242 | 1717 | 2468 (independent) | 4242 rules on |
|---|---|---|---|---|---|
| Unexplained sudden direction changes | fewer than 3 | 56.8 → 0.0 | 66.2 → 0.0 | 61.0 → 0.0 | 60.0 → 0.0 |
| Genuine wrong-facing spells | 90% fewer | 10.4 → 0.2 (98%) | 14.5 → 0.3 (98%) | 14.3 → 0.2 (99%) | 11.3 → 0.0 (100%) |
| Longest genuine wrong-facing spell | 0.5 s at most | 1.27 → 0.47 s | 5.07 → 0.40 s | 5.27 → 0.40 s | 5.27 → 0 s |
| Carrier distance on an unchanging picture | under 0.1% | 1.68% → 0% | 1.37% → 0.06% | 1.27% → 0% | 0.65% → 0% |
| Foot slide per metre, all walking and running | 40 to 50% less (to investigate) | 0.356 → 0.308 m (13%) | 0.360 → 0.305 m (15%) | 0.360 → 0.310 m (14%) | 0.356 → 0.305 m (14%) |
| Unnatural stationary possession | 90% fewer | 6.8 → 0.4 (94%) | 8.8 → 0.4 (95%) | 7.2 → 0.6 (92%) | 7.6 → 0.4 (95%) |
| Collective inactivity | 90% fewer | 4.3 → 0.4 (90%) | 5.5 → 0.2 (97%) | 4.8 → 0.1 (98%) | 7.3 → 0.2 (98%) |
| Collective inactivity, seconds | | 11.0 → 0.9 | 15.9 → 0.2 | 14.4 → 0.1 | 23.1 → 0.2 |

**Over whole matches (scaled from the open-play sample), a match:**

| Measure | 4242 | 1717 | 2468 (independent) | 4242 rules on |
|---|---|---|---|---|
| Unexplained sudden direction changes | 807.8 → 0.0 | 829.5 → 0.0 | 867.8 → 0.0 | 904.5 → 0.0 |
| Genuine wrong-facing spells | 466.5 → 0.7 | 418.0 → 0.8 | 441.5 → 3.0 | 437.0 → 0.0 |
| Longest genuine wrong-facing spell | 5.53 → 0.40 s | 5.47 → 0.53 s | 8.20 → 0.60 s | 6.00 → 0 s |
| Carrier distance on an unchanging picture | 1.83% → 0% | 2.24% → 0% | 1.76% → 0% | 1.86% → 0% |
| Unnatural stationary possession | 29.9 → 3.7 (88%) | 45.8 → 6.8 (85%) | 47.2 → 7.6 (84%) | 41.4 → 3.0 (93%) |
| Collective inactivity | 54.5 → 0.0 | 47.3 → 0.0 | 45.7 → 0.0 | 76.8 → 0.8 |

Where a target is not met, here is what is left:

* **The longest wrong-facing spell over a whole match** is 0.53 s (1717) and 0.60 s (2468). The longest is a drag-back: the man pulls the ball back with his sole while still facing forward. That is correct football, but the agreed definition counts it because the drag-back has no aim. I have not changed the definition. In the highlights every sample is within 0.5 s.
* **Stationary possession over a whole match** is 84 to 93% lower. What remains are spells of 1.0 to 1.3 s. Most come as he settles the ball just after taking it, or in the second before he strikes it. That second is left exactly as before, so the pass is unchanged.
* **Foot slide**: see section 4.

The other related measures:

* Slow creep (under 1 m/s on an unchanging picture) is down from about 3% to 0.1 to 0.3%.
* By the foot-slip tool's own measure at 30 pictures a second: walk 0.43 → 0.42 m a metre, jog 0.33 → 0.21, run 0.57 → 0.50, sprint 0.54 → 0.42. Stopping from a walk, the feet jump 0.16 → 0.15 m. From one ball action to the next they jump 0.21 → 0.18 m (`tools/reference/qb1-footslip-*.txt`).

### 2.3 Stoppages

All stoppage kinds together, every one in the matches:

| Measure | Target | 4242 | 1717 | 2468 | 4242 rules on | 60 matches, rules on |
|---|---|---|---|---|---|---|
| Men sprinting | | 22.4% → 1.6% | 23.3% → 1.9% | 21.3% → 2.2% | 22.4% → 2.3% | 22.3% → 2.2% |
| Unnecessary sprinting | under 5% | 19.4% → 1.4% | 19.9% → 1.8% | 18.7% → 1.9% | 20.2% → 2.1% | 20.2% → 2.0% |
| Men moving at exactly 3.6 m/s, of all moving | | 56% → 10% | 55% → 10% | 54% → 9% | 56% → 9% | 55% → 9% |
| Far men rushing back, time allowing | under 2% | 0.2% → 0.0% | 0.1% → 0.0% | 0.1% → 0.0% | 0.2% → 0.1% | 0.2% → 0.1% |

Throw-ins, men jogging (over 2.2 m/s) 0.4 s before the throw (target: four or fewer, unless they have a reason):

| Sample | throws | jogging, all | jogging without a reason | sprinting |
|---|---|---|---|---|
| 4242 | 243 | 16.8 → 4.1 | 16.4 → 3.3 | 25.1% → 2.2% |
| 1717 | 237 | 16.9 → 4.1 | 16.6 → 3.5 | 26.5% → 2.2% |
| 2468 (independent) | 212 | 16.1 → 3.8 | 15.7 → 3.1 | 24.8% → 3.3% |
| 4242 rules on | 226 | 16.5 → 3.9 | 16.0 → 3.3 | 27.2% → 3.2% |
| 5151, 60 matches, rules on | 1,162 | 16.7 → 3.9 | 16.2 → 3.3 | 27.3% → 2.8% |

"A reason" is as agreed: the thrower, the man it goes to and his marker, a team-mate within 15 m showing for it, or a defender marking a man near the ball.

By kind, over 60 matches with the substitution rules on (seed 5151). Kinds seen fewer than 20 times are marked *, too few to judge:

| Kind | count | sprinting | unnecessary sprinting | standing | at exactly 3.6 m/s | far men rushing back |
|---|---|---|---|---|---|---|
| throw-in | 1,162 | 27.3% → 2.8% | 26.0% → 2.5% | 21% → 37% | 59% → 8% | 0.2% → 0.0% |
| goal kick | 232 | 14.5% → 0.0% | 5.3% → 0.0% | 10% → 7% | 59% → 2% | 0.1% → 0.1% |
| goal (celebration, then kick-off) | 179 | 0.8% → 0.8% | 0.6% → 0.6% | 72% → 72% | 28% → 29% | 0% → 0% |
| substitution | 73 | 12.1% → 0.1% | 12.1% → 0.0% | 88% → 78% | 39% → 0% | 0.2% → 0.2% |
| free kick | 69 | 19.3% → 0.1% | 19.0% → 0.1% | 57% → 32% | 69% → 9% | 0% → 0% |
| corner | 50 | 46.0% → 0.7% | 42.6% → 0.3% | 40% → 23% | 27% → 9% | 0.0% → 0.1% |
| injury | 32 | 13.8% → 1.8% | 13.0% → 1.6% | 94% → 86% | 39% → 0% | 1.3% → 0.7% |
| penalty * | 13 | 13.8% → 13.8% | 13.8% → 13.8% | 59% → 59% | 40% → 41% | 0% → 0% |
| booking * | 9 | 21.7% → 1.1% | 20.6% → 1.1% | 62% → 40% | 62% → 4% | 0% → 0% |
| offside * | 7 | 19.4% → 20.9% | 18.0% → 19.4% | 41% → 42% | 19% → 16% | 5.8% → 6.0% |
| goal disallowed * | 7 | 56.8% → 2.2% | 56.8% → 2.2% | 78% → 46% | 52% → 1% | 0% → 0% |
| dismissal * | 5 | 3.1% → 0.0% | 3.1% → 0.0% | 60% → 45% | 56% → 11% | 0% → 0% |
| confrontation * | 3 | 0% → 0% | 0% → 0% | 63% → 31% | 45% → 0% | 0% → 0% |

Notes:

* Every goal's restart is a kick-off, where everyone stands in place and sets off together on the kick. That is the law, so "setting off together" stays at 100% for goals.
* Half-time restarts are kick-offs too: everyone is placed, and nobody runs before them.
* **Penalties and offsides are left as they were.** A penalty's men must be out of the area once the ball is placed (`test-penalties.js`). An offside's line must step up in time. I have not paced either. Both are rare in these samples.
* "Standing" falls at free kicks and corners because men now walk to their places rather than running there and waiting.
* I left out a substitute's first picture after he comes on, because he appears in one jump in the S-d presentation. The man coming off and the man going on are, as planned, not moved by Q-b1.

### 2.4 Running and attacking movement are kept

From the movement audit (12 matches, seed 1991, before and after):

| Measure | before | after |
|---|---|---|
| Speeds: idle, walk, jog, run, sprint (% of time) | 36.1, 21.2, 38.4, 4.0, 0.2 | 22.7, 48.6, 24.5, 4.0, 0.2 |
| Sprint starts | 3.99 a minute | 3.39 a minute |
| Take-ons | 25.7 a match | 25.7 a match |
| On the ball: jogging and running | 11.4% | 11.5% |
| Speeding up from standing (strongest tenth) | 6.73 m/s each second | 4.56 |
| Changes of direction over 45 degrees at a jog or faster | 22.4 a minute | 12.5 |

* Running and sprinting time, take-ons and running with the ball are unchanged.
* There is more walking and less jogging, because men no longer jog a few metres to adjust.
* Sprint starts fall by 15%. These are the needless sprints in stoppages.
* Speeding up and changes of direction are lower partly because the smooth paths remove the jumps in speed and direction that the four-a-second steps used to make. A footballer's real first-second acceleration is about 3 to 5 m/s each second.
* The movement safeguards of C1 (`test-movement.js`) all pass.

## 3. The behaviour shown in highlights

The tables in 2.2 show the highlights separately: every passage the match screen shows at the highlights pace, measured whole (about 4 minutes of match time each match). Stoppages whose restart is shown in the highlights are in the audit outputs too: 38 of them in the 4242 sample (see `tools/reference/qb1-final-4242-off-*.txt`).

## 4. Sliding: what is possible with the current pictures, and the options

**Why the feet slide.** For a planted foot not to slide, the body must move exactly as far as the foot sweeps back while it is on the ground. The library's pictures sweep a short step: about 0.5 m a step walking and 0.7 m running.

At the game's speeds, a footballer's step is longer. Walking at 1.6 m/s takes about 0.8 m a step; jogging at 3.6 m/s about 1.1 m. With the pictures as drawn, there are only two ways to keep the foot still. Either the feet turn over much faster than a footballer's (walking about 4 steps a second, jogging about 5), or the foot slides. Before Q-b1 the game chose natural cadence and accepted the slide.

**What I tried.**

| Approach | Foot slide | Cadence | Outcome |
|---|---|---|---|
| Smooth speeds, natural stops, stepping at low speed | small gains at transitions | unchanged | kept |
| Quicker feet by 15% (Q-b1's timing) | about 12 to 15% less overall: running 27%, sprinting 42%, walking 18% | walking 2.3, jogging 3.4, sprint 5.1 steps a second, within a footballer's range | kept |
| Quicker feet by 30% | about 50% less (running about 60% less, walking about 35% less) | jogging about 4 steps a second: quick, short steps | offered as a setting (option A) |
| Cycle matched to the pictures exactly | almost none | walking about 4, jogging about 5 steps a second | rejected: scurrying |

One more thing about the mix: men now walk more of the time, and walking slides most in this library. That is why the overall figure (12 to 15%) is lower than running's own (27%).

**The options, for your decision:**

* **A. Quicker feet (no new artwork).** About 50% less sliding, with brisk, short steps. It is in this build as a development setting: choose "Change stride timing" until it says "quicker". Please judge it on the Galaxy alongside the Q-b1 timing.
* **B. Longer-stride pictures (new artwork through the approved pipeline).** Re-render the library's walk (8 pictures) and run (12 pictures) with longer steps, and the sprint start if needed. They would come from the same model D2 and the same `tools/blender-library/render.sh` settings you approved on 3 December 2026. Only the stride poses change.
  * Simulation from the skeletons: a walk step reaching 0.5 m instead of 0.3 m, and a run reaching 0.55 m instead of 0.36 m, takes most of the slide out at natural cadence. Expected 60 to 80% less, depending on speed.
  * It needs the Blender environment (bpy 5.0.1), a re-render of about 20 cells per kit row, and the library's checks (`test-blender-library.js`, lock check, contact audit) run again.
  * It changes artwork, so I have not started it.

A and B can be combined: B for the long-term fix, A until B is ready.

## 5. Contact and the rarer movement items

**Contact audit** (`tools/ball-audit.js`, 80 matches, 69,338 contacts):

* Every class passes as before, with the same median and 95th-percentile distances.
* The one exception is a single header of 182, drawn 33 degrees off its line, with the head 0.14 m from the ball. Before, it was 0 degrees off at 0 m. The man's path to the header differs a little. It is within `test-contact.js`'s tolerances, which pass.
* The pre-existing worst kick (4.5 m, `s1-w2-36-33-league`, 1468.6 s) is unchanged.

The rarer items from the Q-a backlog:

* **A first-time shot struck before the pass arrives (3e.1), and the clearance wind-up (3e.2).** Q-b1 does not touch a strike picture or its moment. The wind-up is now shown only in the last 0.45 m before the strike, so 3e.2's cosmetic tenth of a second is unchanged. Neither appears among the audit's failures.
* **The ball at the kicker's feet.** The ball is 0.33 m from his feet, from 0.30 to 0.41 m, before and after. He moves at 0.13 to 0.14 m/s as he passes or shoots.
* **A running block (3e.4), and the penalty taker carrying at a run (3g.2).** Not changed by Q-b1. Neither appears in the 80 matches as a failure.
* **Stopping from a walk (3b).** The feet now jump 0.15 m, against 0.16 m before (painted library 0.09 m). The walk has no picture with both feet together and down, so the step can only finish on the feet passing. This is another case for option B.

## 6. Performance

No optimisation was done. Everything below compares against the Q-a closing build (`1.8.0-qa3`, `c4c0a94`), measured with nothing else running.

**The frame rate is unchanged.**

**Viewer setup is slower: about 15 to 35%.** Q-b1's planner work (pacing, holds, the play around the man on the ball) runs at every planning step:

| Measure | Q-a closing build | Q-b1 | change |
|---|---|---|---|
| Scene build, `test-phase25.js` on this machine (three rounds each, alternating) | 415, 422, 435 ms | 541, 546, 556 ms | about +28% |
| Stand-in, unslowed: whole-match setup, rules off | 429 ms | 492 ms | +15% |
| Stand-in, unslowed: first half / second half setup, rules on | 336 / 387 ms | 384 / 522 ms | +14% / +35% |
| Stand-in, unslowed: frames slower than 30 a second | 0.0% / 0.0% | 0.0% / 0.0% | none |
| Stand-in, six times slowed: whole-match setup, rules off | 2,186 ms | 2,707 ms | +24% |
| Stand-in, six times slowed: frames slower than 30 a second | 0.2% / 0.2% | 0.2% / 0.3% | about the same |

Stand-in calibration was 70.9 / 71.6 ms unslowed and 449 / 445 ms slowed (`tools/reference/qb1-standin-*.txt`).

What this means:

* On your Galaxy the Q-a setup read 273 ms. At these proportions Q-b1 would read about 320 to 370 ms. That is still under the 400 ms limit, but above the 300 ms target and the 250 ms stretch target.
* Q-b1's own planner additions (pacing, holds, the play around the man on the ball) account for about 50 ms a match of build time on this machine. They are the first place to look in Q-c.
* A run of your device bench on the Q-b1 build would confirm this. It is optional, as you prefer to judge the football first.

## 7. Integrity

* **The engine** is byte for byte the Q-a closing build's. `test-presentation-only.js` passes, so the match record, results, statistics, balance and saves are unchanged.
* **With the switch off** (`MD.STYLE.qb1 = false`, or "Natural movement off" in the build), the scenes are exactly the Q-a closing build's. `tools/scene-fingerprint.js --no-qb1` compares 16 scenes (8 matches, C2 on and off) every quarter second to six decimal places: the same.
* **Pass timing and identity** are unchanged. A hold's last 1.1 s, the strike spot, the receiver's arrival at his stand spot and every contact picture are the game's own.
* **Offside consistency.** No man is moved during an offside's scene. A man showing for the ball moves only across the pitch. `test-incidents.js` (offside line, 1,200 checks) passes.

## 8. Full regression

The full regression of 65 suites ran on the Q-b1 code (`r20`). 63 passed.

* **`test-phase25.js`** (scene build under 400 ms): 556 ms. This is the known outstanding exception (`TESTING-BACKLOG.md`, section 3). The Q-a closing build also fails it on this machine (415 to 435 ms). See section 6.
* **`test-incidents.js`**: one offside drawn 0.27 m beyond the line against the 0.3 m the suite asks. That was before the last change, which keeps all pacing out of the eight seconds that build up to an offside's scene.

After that change, these were re-run alone on the final code, and all passed: `test-incidents.js`, `test-camera.js`, `test-highlights.js`, `test-drama.js`, `test-movement.js`, `test-contact.js`, `test-presentation-only.js`, `test-throw.js`, `test-restarts.js`, `test-replays.js`.

Along the way, five suites caught side effects of earlier drafts. Each was cured in the behaviour, and no test was changed (`TESTING-BACKLOG.md`, section 18):

* `test-freekicks.js`
* `test-penalties.js`
* `test-goalkeeping.js`
* `test-incidents.js`
* `test-throw.js`: a long throw's box filling too slowly, cured by letting it run when the throw comes quickly.

## 9. Two corrections and two notes

* **The Q-a closure's screenshots.** The documents-only commit `d103107` added John's two Galaxy screenshots under `tools/reference`. The repository holds pictures only in the art and reference folders that `test-presentation-only.js` allows, so that commit fails that one check. They are removed in this checkpoint, and that check passes. They remain in `d103107`'s history. I have not rewritten history; that is John's decision.
* **The "a match" figures in my first measures report** were for the sampled windows, not whole matches. They are corrected here (section 0).
* `test-phase25.js`'s stopwatch (scene build under 400 ms) is the known outstanding performance exception (`TESTING-BACKLOG.md`, section 3). Sections 6 and 8 give its readings.
* I added one option to `tools/scene-fingerprint.js` (`--no-qb1`). No existing test is changed.

## 10. Reproducing

```
node tools/qb1-audit.js --seed 4242 --matches 12 --windows 20 [--subs on] [--qb1 off|on] [--json out.json] [--examples]
node tools/qb1-audit.js --seed 5151 --subs on --matches 60 --windows 0 --no-highlights --qb1 off|on
node tools/scene-fingerprint.js <a built Q-a closing checkout> --matches 8 --seed 77 --json ref.json
node tools/scene-fingerprint.js . --matches 8 --seed 77 --no-qb1 --compare ref.json
node tools/foot-slip.js --style D --matches 8 --windows 60
node tools/ball-audit.js --matches 80 --seed 1991
```

The outputs are in `tools/reference/qb1-*.txt` and `.json`.
