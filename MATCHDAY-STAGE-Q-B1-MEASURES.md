# Stage Q, Q-b1: the movement measures before any change

12 December 2026. For John's agreement before any behaviour changes. Nothing in the game has changed: this is the measuring tool (`tools/qb1-audit.js`) and what it finds in the current build (`1.8.0-qa3`, the Q-a closing build, with substitution rules off).

## 1. In short

* **Facing (V01).** Men face where they are going about two thirds of the time and are one heading out of eight off most of the rest, which looks natural. The visible fault is not long spells of running backwards. It is **sudden flips**: about 79 a match where the drawn man swings three or more headings in one picture with nothing to explain it. About 34 of those come the moment a pass, shot or other aimed action ends; the other 45 come when a man who has been standing sets off and his drawn facing is still the one he had before he stopped. A smaller, real fault is **slow drifting** (under 1.2 m/s) while facing the wrong way: about 27 spells a match, half a second to a second each, the longest 5.5 seconds.
* **Sliding (V02).** Without the ball there is almost none. With the ball, about 2% of the distance a carrier covers is covered while his picture does not change, nearly all of it on the "touch" and "feint" pictures. The walking and running pictures slide about 0.3 m for every metre travelled, the same with and without the ball.
* **The man on the ball standing (V03).** 3.6 to 5.8 times a match he stands still on the ball for a second or more (median about 2 seconds). Nearly always (88 to 94%) an opponent is within 3 m, but the man he will pass to is running into place in only 13 to 28% of them. While he stands he is mostly drawn in his pass wind-up or plain idle.
* **Everyone still (V14, the football kind).** 5 to 6 times a match, about 10 seconds a match in all, nearly everyone stops in open play. Almost all of it is while a man holds the ball (the V03 moments seen from the whole pitch).
* **Stoppages.** The clearest finding. At a throw-in nearly every outfield man jogs at exactly the same speed, 3.6 m/s, through the stoppage and still at the moment of the throw (16.5 of 20 men above a jog of 2.2 m/s 0.4 s before it). That speed is the game's standard "jog" for a man heading to his place, and with his place moving all the time he never arrives. At some other restarts the reverse happens: everyone stands frozen, then all set off together when the ball is played.

Two independent samples (seeds 4242 and 1717, 12 matches each, 20 thirty-second windows of open play a match, about 115 minutes of open play each) agree closely on every figure.

## 2. The figures

### 2.1 Facing (V01)

A "moving picture" is one outfield man, in open play, moving at 0.5 m/s or more, in one of 15 pictures a second. I compare the heading he is drawn facing (one of eight) with the heading he is travelling in. "Two or more off" means 90 degrees or more.

| | Seed 4242 | Seed 1717 |
|---|---|---|
| Facing the way he goes | 66.9% | 66.4% |
| One heading off (45 degrees) | 27.8% | 28.4% |
| Two or more off, **deliberate** (facing the ball for an action, or jockeying) | 0.55% | 0.56% |
| Two or more off, **turning** (moving at 1.2 m/s or more, already turning towards where he goes) | 3.54% | 3.58% |
| Two or more off, **drifting** (under 1.2 m/s, facing held from before) | 1.18% | 1.12% |
| Drifting spells of 0.3 s or more, a match | 28.3 | 25.9 |
| Drifting spells: median, longest | 0.93 s, 5.5 s | 1.00 s, 5.5 s |
| Turning spells: median, longest | 0.33 s, 1.2 s | 0.33 s, 1.1 s |
| **Sudden flips** (three or more headings in one picture, no action, no camera cut), a match | 79.0 | 79.4 |
| of which as an aimed action ends | 33.9 | 33.1 |
| of which other (nearly all a man setting off from standing) | 45.1 | 46.3 |

How I looked at the flips: I traced examples picture by picture. After a pass, the man's drawn facing is held towards where he passed; when the pass picture ends, the facing jumps back to the one the movement rules had kept for him (in one example from 139 to minus 15 degrees in a single picture). In the setting-off cases, a standing man's drawn facing is not updated while he stands, then his speed steps from 0 to 1.8 m/s in one picture and his facing swings round at once. Both are presentation, not the match.

By what the man was doing, two or more off is highest for men keeping their shape (1.6%) and the carrier (1.0%), lowest for a man covering (0.1%).

### 2.2 Sliding (V02)

| | With the ball, 4242 | 1717 | Without the ball, 4242 | 1717 |
|---|---|---|---|---|
| Distance measured | 4,376 m | 4,419 m | 249,075 m | 245,505 m |
| Covered while the picture did not change (over 0.6 m at a time) | 1.83% | 2.25% | 0.01% | 0.01% |
| Of that, on "touch" / "feint" pictures | 52 m / 18 m | 62 m / 21 m | | |
| Foot slide on the walking and running pictures, per metre | 0.31 m | 0.31 m | 0.35 m | 0.35 m |

The existing foot-slip tool (`tools/foot-slip.js --style D`) gives the same picture by gait: per metre, walk 0.43 m, jog 0.33 m, run 0.57 m, sprint 0.54 m; stopping from a walk the feet jump 0.16 m in one picture (backlog item 3b: 0.17 m before).

### 2.3 The man on the ball standing (V03) and everyone still (V14)

| | Seed 4242 | Seed 1717 |
|---|---|---|
| Carrier still a second or more in open play, a match | 3.6 | 5.8 |
| Median length | 2.0 s | 1.9 s |
| An opponent within 3 m | 88% | 94% |
| A team-mate running meanwhile | 100% | 100% |
| **The man he passes to** running into place meanwhile | 28% | 13% |
| His picture meanwhile (largest) | pass wind-up, idle | pass wind-up, idle |
| Open play with at most two men moving, a second or more, a match | 6.3 (10.7 s) | 5.4 (10.3 s) |
| The ball meanwhile | held, 18 s a match | held, 17 s a match |

### 2.4 Stoppages

Every dead ball of two seconds or more, measured from its second second (the first second is the play running out). "Running just before the restart" is men above 2.2 m/s 0.4 s before the ball is played again. Seed 4242 first, 1717 second.

| | Count | Mean length | Men sprinting (over 5.5 m/s) | Men standing | Running just before the restart | Far men (20 m or more away) still running back at 4 m/s or more then |
|---|---|---|---|---|---|---|
| Throw-in | 243 / 237 | 6.4 s | 25% / 27% | 16% / 17% | 16.5 / 16.6 men | 1.0% / 1.0% |
| Offside | 109 / 146 | 4.9 s | 24% / 21% | 33% / 34% | 6.2 / 5.5 | 1.4% / 1.7% |
| Corner | 17 / 14 | 7.7 / 7.1 s | 66% / 68% | 33% / 32% | 7.7 / 8.1 | 15% / 16% |
| Free kick | 15 / 18 | 17.3 / 17.9 s | 30% / 35% | 58% / 57% | 5.3 / 6.3 | 13% / 17% |
| Penalty | 3 / 6 | 33.5 / 31.2 s | 85% / 80% | 56% / 56% | 0.7 / 5.0 | 0% / 16% |
| Other (goal kicks and the rest) | 47 / 50 | 3.0 s | 15% / 20% | 8% / 9% | 11.6 / 10.2 | 3.6% / 5.1% |

Looking at throw-ins speed by speed confirms it: in most, almost every man is at 3.6 m/s from three seconds before the throw to a second after it. In one, all but one man stood at 0.0 until the throw and then all set off together.

### 2.5 The related items

* Acceleration (`tools/movement-audit.js`, two seeds): the hardest tenth of speeding up from standing or walking is 6.7 m/s each second, braking 5.6. Those are believable, but the per-picture traces show some starts stepping from 0 to 1.8 m/s in one picture, which the per-second figure hides. I will add a per-picture measure.
* The ball at the kicker's feet: on the ball it sits 0.33 m from his feet (0.30 to 0.41 m); he moves at 0.13 m/s as he passes or shoots.
* The first-time shot struck early (3e.1), the clearance wind-up (3e.2), the running block (3e.4) and the penalty taker carrying at a run (3g.2) are too rare for these samples (the clearance one is about 30 in 67,000 kicks). I will count them with the existing contact audit over a larger sample at the checkpoint, before and after.

## 3. What I propose to agree

### 3.1 The measure of "wrong facing"

**Wrong facing** is an outfield man in open play, moving at 0.5 m/s or more, drawn two or more headings (90 degrees or more) from where he is going, for 0.3 s or more, **unless** he has a football reason:

* he is facing the ball for an action (a pass, shot, header, tackle and so on);
* he is jockeying or backing off a man on the ball, facing that man;
* he is a defender stepping back or sideways in line while watching the ball (newly recognised: today these count as "drifting");
* he is already turning towards where he goes and completes the turn within 0.5 s.

A **sudden flip** is a change of three or more headings in one picture with no action and no camera cut, counted separately because it is the most visible fault even when it lasts no time at all.

### 3.2 Proposed targets (for agreement, not adjusted later to fit)

| Measure | Now | Proposed target |
|---|---|---|
| Sudden flips, a match | about 79 | fewer than 10 |
| Wrong-facing spells of 0.3 s or more, a match | about 27 (all of "drifting") | at least halved, and none over 1.5 s |
| Deliberate facing (jockeying, facing the ball) | 0.55% | kept (not removed) |
| Turning spells | median 0.33 s, longest 1.2 s | no longer than now |
| Carrier distance covered on an unchanging picture | about 2% | under 0.5% |
| Foot slide per metre on walking and running pictures | 0.31 m with the ball, 0.35 m without | no worse; with the ball no worse than without |
| Carrier still a second or more with **nobody** moving to receive or a reason to hold (shielding from a man within 3 m) | to be counted on the agreed definition | reduced; a held ball shows him shielding or looking up |
| Throw-ins: men above 2.2 m/s just before the throw | about 16.5 of 20 | 6 or fewer, the ones with a reason (showing for the throw, marking) |
| Throw-ins and offsides: share of men sprinting | about 25% | under 10% |
| Free kicks and corners: far men still running back at the restart | 13 to 17% | under 5% where the stoppage gives them time |
| Everyone still in open play, a second or more | about 10 s a match | reduced, with the remaining stillness having a reason (a man shielding, men holding shape) |

### 3.3 How I propose to do it (presentation only)

* **Facing.** When an aimed action ends, the man starts from the way he faced for it and turns at the normal rate, rather than jumping back. A standing man keeps turning gently to face the play, so he sets off already facing about the right way. A slow-moving man turns to where he is going after half a second, unless he is a defender stepping back or across while watching the ball, who keeps facing it.
* **Sliding.** The "touch" and "feint" pictures are cycled with the distance covered, as the running pictures are, so a carrier's legs keep moving while he moves.
* **The man on the ball.** When the record has him hold the ball for a second or more, he is drawn shielding (back to the nearest opponent) when one is close, and otherwise taking a small touch or looking up, and the man he will pass to is moved so that he arrives as the pass is played. The pass happens at exactly the same moment as now.
* **Stoppages.** A man heading back to his place walks when there is time to walk there before the restart, and stands when he arrives; only men with a reason (the taker, men showing for the ball or marking) move at the restart. No restart moves, and the taker, anyone in the first moves after it, and anyone substituted, injured or sent off are left alone, as in D-c.
* All behind a Q-b1 switch, so the before and after can be measured on the same matches and the old behaviour remains for comparison. The match engine, balance and official records are not touched; `test-presentation-only.js` will show this.

Performance is measured at the checkpoint against the Q-a figures; no optimisation is done.

## 4. Reproducing

```
node tools/qb1-audit.js --seed 4242 --matches 12 --windows 20 --examples --json out.json
node tools/qb1-audit.js --seed 1717 --matches 12 --windows 20 --examples --json out.json
node tools/foot-slip.js --style D --matches 8 --windows 60
node tools/movement-audit.js --matches 12 --seed 1991
```

The outputs are in `tools/reference/qb1-before-*.txt` and `.json`, `footslip-D-qa3.txt` and `movement-audit-qa3-*.txt`. Each sample takes about 25 minutes.

## 5. John's decision, 12 December 2026, about 11:05

John agreed the direction with considerably more ambitious targets and two acceptance requirements (technical and visual). His message, in his words:

> Thanks for completing the Q-b1 baseline measurements before making any changes.
>
> I've reviewed the report, and the findings are consistent with several of the issues I've observed whilst playing the game.
>
> I'm happy with the overall proposed direction, but I would like us to be considerably more ambitious with our targets.
>
> We're now in the final visual polish stage before commercial release, and natural player movement is a particularly important part of the overall quality of the game.
>
> I don't simply want to reduce the frequency of visibly unnatural behaviour. Wherever practical, I want to eliminate it.
>
> ### 1. Revised movement targets
>
> I'd like us to work towards the following targets:
>
> | Measurement | Revised target |
> |---|---|
> | Unexplained sudden direction changes | Fewer than 3 per match |
> | Genuine wrong-facing spells | At least a 90% reduction |
> | Longest genuine wrong-facing spell | No longer than 0.5 seconds |
> | Ball-carrying distance covered by an unchanging picture | Below 0.1% |
> | General foot sliding | Investigate a 40–50% reduction |
> | Unnatural stationary possession | At least a 90% reduction |
> | Unexplained collective inactivity | At least a 90% reduction |
> | Players jogging immediately before a throw-in | Four or fewer, unless they have a legitimate reason |
> | Unnecessary sprinting during stoppages | Below 5% |
> | Distant players unnecessarily rushing back before restarts | Below 2%, where sufficient time is available |
>
> Please recalculate the baseline using the newly agreed measurement definitions before making any changes.
>
> These are deliberately ambitious objectives.
>
> I appreciate that some may prove difficult to achieve within the existing animation architecture. If so, please explain the limitations, what has been attempted and what alternatives are available.
>
> I don't want the targets relaxed simply because an initial implementation falls short.
>
> Equally, I don't want artificial behaviour introduced purely to satisfy a numerical measurement.
>
> ### 2. Facing and turning
>
> Please proceed with correcting sudden direction changes following football actions and when players start moving from a stationary position.
>
> Please retain legitimate football movements, including:
>
> - Defenders jockeying or backing away.
> - Players moving sideways whilst watching the ball.
> - Players turning towards an intended pass or shot.
> - Players adjusting their body position before receiving the ball.
>
> As the proposed definition recognises additional legitimate defensive movements, please recalculate the existing baseline before making behaviour changes.
>
> I want measured improvements to reflect actual changes to the game rather than changes in how incidents are classified.
>
> Natural turns should remain responsive without snapping between directions or interfering with the timing of football actions.
>
> ### 3. Sliding and foot movement
>
> Sliding remains one of the most noticeable visual issues when watching the game.
>
> I want us to aim for a substantial improvement, rather than simply ensuring the current foot-sliding measurements don't deteriorate.
>
> Please investigate:
>
> - Synchronisation between animation cycles and distance travelled.
> - Walking, jogging, running and sprinting stride timing.
> - Acceleration and deceleration.
> - Transitions between movement speeds.
> - Players coming to a natural stop.
> - Movement whilst controlling the ball.
> - The touch and feint animation cycles.
>
> I'd like us to investigate whether a 40–50% reduction in general foot sliding is achievable.
>
> Please use the existing Blender D2 artwork wherever possible.
>
> However, if there is a fundamentally better approach to the animation timing or movement system, I'd like to understand it rather than automatically accepting the limitations of our current implementation.
>
> If further improvements require additional artwork or more substantial architectural changes, please present the options and expected benefits before proceeding.
>
> ### 4. Stationary possession and natural football behaviour
>
> I want the ball carrier to behave according to the actual football circumstances.
>
> Having an opponent within three metres doesn't necessarily mean shielding the ball is always the appropriate response.
>
> Depending on the circumstances, I'd like to see the player:
>
> - Shielding possession.
> - Turning away from pressure.
> - Taking a small controlled touch into available space.
> - Looking up for a passing opportunity.
> - Adjusting his body position before passing.
> - Briefly holding possession for a believable football reason.
>
> Please avoid replacing repetitive idle animations with repetitive shielding animations.
>
> I'd also like nearby teammates and opponents to react naturally.
>
> Players should make themselves available for the ball where appropriate, whilst defenders close down, mark opponents or maintain their defensive shape.
>
> The football needs to look like a collective interaction between players rather than individual players waiting for their next predetermined instruction.
>
> Please establish a measurable baseline for genuinely unnatural stationary possession and collective inactivity before making changes.
>
> I would like to aim for at least a 90% reduction in both.
>
> Legitimate stationary positions should remain. I don't want players moving unnecessarily simply to improve the figures.
>
> Please ensure that repositioning intended receivers doesn't introduce unrealistic acceleration, teleporting, offside inconsistencies or changes to the intended football action.
>
> The timing and identity of the existing pass must remain unchanged.
>
> ### 5. Stoppages and restarts
>
> I'd like players to:
>
> - Return to position at different, appropriate speeds.
> - Slow down naturally as they approach their intended position.
> - Stop moving when they have arrived.
> - Turn towards the ball where appropriate.
> - Continue marking opponents or making themselves available for the restart.
>
> Please avoid situations where most players jog at exactly the same speed for several seconds, or everyone stands still and then starts moving simultaneously.
>
> Please review all types of stoppages, including goal kicks, goals, substitutions, injuries, bookings, dismissals and half-time restarts.
>
> Players who have a legitimate reason to continue moving should still do so.
>
> I don't want to delay restarts unnecessarily or prevent quick restarts simply to ensure everyone has reached a particular position.
>
> Please retain the existing restart timing and player-eligibility safeguards.
>
> ### 6. Related movement and contact issues
>
> Please retain the proposed larger contact audit for the rarer issues, including:
>
> - First-time shots struck before the pass arrives.
> - The ball not being correctly positioned before a kick.
> - Clearance wind-up animations.
> - Running blocks.
> - Penalty takers carrying the ball whilst running.
> - The foot movement when a player stops walking.
>
> Please retain all existing contact tolerances and integrated C1 movement safeguards.
>
> I don't want smoother animation transitions to compromise the accuracy of ball contact or reduce the natural frequency of dribbling, running and attacking movement.
>
> ### 7. Technical and visual acceptance
>
> This is particularly important.
>
> Whilst I appreciate the value of the numerical measurements and regression tests, ultimately I need to judge the improvements by watching the football myself.
>
> I want Q-b1 to have two separate acceptance requirements:
>
> **Technical acceptance:** substantial measured improvements against the agreed baseline, with all existing integrity and regression safeguards retained.
>
> **Visual acceptance:** I watch several matches on my Galaxy and am satisfied that the players move, turn, react and interact naturally.
>
> Achieving the numerical targets alone does not mean Q-b1 is complete.
>
> If I'm still regularly seeing players sliding, facing the wrong direction or standing around unnaturally, then we need to investigate further, even if the automated measurements pass.
>
> Equally, if a particular measurement falls slightly short but the football looks excellent, we can review whether the measurement is appropriately reflecting the visual experience.
>
> I'm comfortable with further iterations within Q-b1 if necessary.
>
> Natural player movement is a fundamental part of the game, and I'd rather spend the additional effort getting it right than move prematurely into Q-b2.
>
> ### 8. Measurement and safeguards
>
> Please use the same matches and measurement definitions for the before-and-after comparisons.
>
> I'd also like an additional independent sample after the changes to ensure the improvements are not specific to the matches used during development.
>
> Please include testing with the substitution rules enabled and disabled, particularly around injuries, substitutions, half-time formation changes and restarts.
>
> Where sample counts are small, particularly for penalties and other relatively uncommon stoppages, please avoid drawing conclusions from insufficient examples.
>
> Please ensure the measurements also reflect the passages that actually appear in the highlights, as these represent the football that I and our eventual customers will see.
>
> Please proceed with Q-b1 behind its development switch.
>
> The underlying match engine, gameplay balance, official match records, saved games, results and statistics must remain unchanged.
>
> Please retain the existing movement, contact, camera, replay, first-half integrity and player-eligibility safeguards.
>
> Please continue measuring performance against the Q-a baseline, including both the unslowed and six-times-slowed environments.
>
> No dedicated optimisation is authorised at this stage.
>
> ### 9. Q-b1 checkpoint
>
> Please provide:
>
> - Playable offline previews with substitution rules on and off.
> - Developer-only review options for the corrected movement behaviour where useful.
> - Before-and-after movement measurements.
> - The additional independent sample.
> - Separate measurements of the behaviour shown in highlights.
> - Contact and stoppage audits.
> - Performance comparisons.
> - Full regression results.
> - The exact checkpoint commit and build reference.
>
> Please preserve the Q-a closing build and all previous checkpoints.
>
> There is no need to produce video recordings.
>
> I will undertake the visual review myself.
>
> Please stop at the Q-b1 checkpoint and allow me to play several games before deciding whether further improvements are required.
>
> Q-b2 is not authorised until I am satisfied with Q-b1.
>
> The functional feature freeze and existing production controls remain in force.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> Please proceed with Q-b1 on this basis.

## 6. John's review of the checkpoint, 12 December 2026, 18:18

John played the checkpoint build (`b363312`, `1.8.0-matchday-qb1`) on his Galaxy, comparing natural movement on and off, and read the checkpoint report. His message in full, as he wrote it. It is the instruction for the second iteration of Q-b1, reported in `MATCHDAY-STAGE-Q-B1-2.md`.

> Firstly, I want to sincerely thank you for the eight hours you've spent on this.
>
> I've been playing the game on my Galaxy and comparing Natural movement on and off, and there is a very noticeable visual improvement.
>
> The players look considerably more natural, and the football itself feels much more believable.
>
> I appreciate the amount of effort that has gone into achieving these improvements, particularly given the ambitious targets we set. I'm really pleased with the progress.
>
> I've also reviewed the detailed checkpoint report and have the following feedback and decisions.
>
> ### 1. Q-b1: Overall progress
>
> I'm very happy with the improvements achieved so far.
>
> The reductions in sudden direction changes, incorrect facing, stationary possession, collective inactivity and unnecessary movement during stoppages are particularly encouraging.
>
> I'm glad we set ourselves the more ambitious targets rather than settling for a 50% improvement.
>
> More importantly, I can see a substantial difference when watching the game myself.
>
> I'd like to preserve commit `b363312`, build `1.8.0-matchday-qb1`, together with the report-only commit `23dff04`.
>
> However, I'd like to undertake one further focused iteration before formally closing Q-b1.
>
> ### 2. My visual feedback: Shielding the ball
>
> My only noticeable issue whilst playing was that, in a couple of scenes, a player appeared to become stuck in a repeating loop whilst shielding the ball.
>
> I'm guessing this may have been because another player was taking a while to get into position to receive the pass, although I appreciate that may not be the actual cause.
>
> Please investigate whether the player is repeatedly selecting the same shielding behaviour because the surrounding circumstances remain unchanged.
>
> I'd like prolonged possession to develop naturally, with the player potentially shielding, turning, adjusting his position, taking a controlled touch or looking for a passing opportunity.
>
> Nearby teammates and opponents should also react appropriately.
>
> I don't want us to replace unnatural stationary possession with repetitive shielding behaviour that looks equally unnatural.
>
> Please investigate the longest and most repetitive shielding sequences across a representative sample of highlights.
>
> I'd like to distinguish between legitimate prolonged shielding and a player appearing to be stuck in an animation or behaviour loop.
>
> Please retain the existing pass timing, player identity, ball contact and match-record safeguards.
>
> There is no need to change the underlying match engine to achieve this.
>
> ### 3. Foot sliding: Option B approved
>
> I'd like to pursue Option B: longer-stride walking and running pictures through our approved Blender D2 pipeline.
>
> I appreciate the improvement achievable through quicker feet, but I would prefer to address the underlying mismatch between stride length and player movement speed rather than compensate by making the players' legs move unnaturally quickly.
>
> Please retain Option A as a development comparison for now.
>
> I'd like you to produce a limited prototype of the longer-stride walking and running animations before rendering the complete library.
>
> Please also investigate whether we can improve the transition from walking to standing, including a suitable frame with both feet grounded where appropriate.
>
> My preference is for:
>
> - Natural walking, jogging and running cadence.
> - Appropriate stride lengths.
> - Reduced foot sliding.
> - Smooth transitions between movement speeds.
> - Natural acceleration and deceleration.
> - Players coming to a believable stop.
> - Consistency when moving with and without the ball.
>
> Please retain the existing Blender D2 model, proportions, kits, graphical style and approved rendering settings.
>
> Only the relevant movement poses should change.
>
> The estimated 60–80% reduction in foot sliding is encouraging, but please treat this as an estimate until it has been measured and visually assessed.
>
> I don't want the players taking exaggerated strides simply to achieve the numerical target.
>
> Once we are satisfied with the prototype, we can approve rendering the full set of applicable pictures.
>
> There is no need to reopen the wider animation library.
>
> ### 4. Remaining movement measurements
>
> I'm comfortable with the reported 0.6-second wrong-facing spell where the player is legitimately performing a drag-back.
>
> That is an example of a numerical exception which may represent correct football behaviour.
>
> Please retain the original measurement and document the reason, rather than changing the definition to make the test pass.
>
> The reduction in stationary possession across whole matches is slightly below our target in some samples.
>
> Please see whether the shielding-loop investigation also helps address these remaining cases.
>
> I'm comfortable with legitimate pauses when controlling the ball or preparing to pass.
>
> I don't want unnatural movement introduced solely to achieve a numerical target.
>
> Please also retain the existing contact safeguards and check the isolated header regression.
>
> The pre-existing worst kick identified in the contact audit should remain in the visual backlog for investigation during Q-b2 if it hasn't already been recorded.
>
> ### 5. Performance
>
> I accept the additional setup-time cost for the time being because the visual improvement is significant.
>
> However, please record the measured 15–35% increase explicitly in the Q-c optimisation backlog, together with the additional planner work you have identified.
>
> Please continue monitoring the performance cost of the new movement behaviour and any revised artwork.
>
> Our existing performance thresholds and provisional optimisation targets remain unchanged.
>
> There is no dedicated optimisation work authorised at this stage.
>
> ### 6. Regression
>
> I'm pleased that the existing regression safeguards identified the side effects during development and that you corrected the behaviour rather than weakening the tests.
>
> Please retain the original offside margin requirement and all existing contact and movement safeguards.
>
> Following the remaining Q-b1 corrections, please complete a full regression run against the final code and artwork.
>
> I'd like the final checkpoint to have a complete regression result rather than relying solely on individual suites rerun following the last corrections.
>
> Please retain the known setup-time exception for Q-c.
>
> ### 7. Repository screenshots and measurement correction
>
> Thank you for highlighting both issues transparently.
>
> I'm comfortable with the screenshots having been removed from the current repository.
>
> Assuming they contain no sensitive information, there is no need to rewrite the repository history or force-push simply to remove them from the earlier commit.
>
> Please retain the corrected movement measurements and clearly distinguish between sampled windows, estimated whole-match figures and actual highlights.
>
> ### 8. Q-b1 further iteration
>
> Please keep this next iteration focused on:
>
> - Investigating and correcting the repetitive shielding behaviour.
> - Prototyping the longer-stride walking and running animations.
> - Improving the walking-to-standing transition where practical.
> - Retaining the existing movement improvements and contact accuracy.
>
> Please provide a playable offline preview so I can assess the revised movement on my Galaxy before approving the full artwork update and final Q-b1 closeout.
>
> As previously agreed, the numerical measurements are important, but my own visual assessment remains an essential part of the acceptance process.
>
> I'm extremely encouraged by what I've seen so far.
>
> Q-b2 is not authorised until we have completed this further Q-b1 review.
>
> The functional feature freeze and existing production controls remain in force.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> There is no need to produce video recordings.
>
> Once again, thank you sincerely for the time and effort you've put into this. The difference is very noticeable when watching the football, and I really appreciate the work that has gone into achieving it.

## 7. The second iteration (12 December 2026): what is kept, what is added, and a correction to my tool

Nothing in the agreed definitions or targets has changed. This section records three things for the second iteration (`MATCHDAY-STAGE-Q-B1-2.md`).

### 7.1 Kept as agreed: the drag-back spell

Over whole matches the longest genuine wrong-facing spell is 0.53 s on one sample and 0.60 s on another, against the target of 0.5 s. Both are a man pulling the ball back with his sole while still facing forward: correct football, counted because the drag-back has no aim for the definition to excuse. John (12 December 2026, 18:18): "Please retain the original measurement and document the reason, rather than changing the definition to make the test pass." The measurement is unchanged and still reports them. In the highlights every sample is within 0.5 s.

### 7.2 A correction to my tool: three gestures were not read as they are drawn

The agreed definition (section 3.1) is about how a man is **drawn**. Since 14 November 2026 the viewer has drawn three gestures facing the camera whichever way the man was facing: a man shown a card, a man in dismay, and a celebration with the arms aloft or in the group hug. It did so after choosing his heading, and whatever he was doing. `tools/qb1-audit.js` took the heading from the step before that. So a man in one of these gestures who was walking or running, and was drawn walking or running facing the camera whichever way he went, was read by the tool as facing the way he went. That was my error in writing the tool, not a property of the definition, and it affected every facing figure reported up to the first checkpoint, before and after alike.

What follows from it:

* **The figures already reported stand as what the tool read**, and are kept, labelled "as read". Beside them the second report gives the same samples **as drawn**, for the build before Q-b1, for the first checkpoint and for the second iteration (`--as-drawn`). The comparisons before and after remain like for like in both readings.
* **The definition is not changed.** Reading the picture as it is drawn is what the definition always said. The correction makes the earlier builds' figures worse, not better.
* **The viewer is corrected** in the second iteration (the rule is now for a man standing in the gesture; a man drawn walking or running faces where he goes), and the rule now sits inside the viewer's own heading function, so the tool reads the new build as drawn without any option.
* Open play is only part of it: most of these pictures are after a goal, which the agreed measure does not count (the ball is dead). `tools/qb1-front-audit.js` counts them over the whole of every highlight, as an addition to the agreed measures.

### 7.3 Added beside the agreed measures (none replaces one)

| Addition | What it is | Why |
|---|---|---|
| `tools/qb1-hold-audit.js` | Prolonged possession (2 s or more within 3 m), shielding sequences, changes of direction, passes over the same ground, the same run of pictures coming round again on the same spot, loops, legitimate prolonged shielding | John's shielding-loop investigation (section 6, his part 2) |
| Foot slide "on the grass" and "in the air" | The agreed foot-slide figure takes the lower foot as planted in every picture, so a running stride's flight counts as slide. The two parts are reported beside the agreed figure, which is unchanged | To show what the longer strides change and what the figure cannot show |
| `tools/qb1-audit.js --as-drawn`, `--stride old`, `--library` | The correction of 7.2; the first checkpoint's pictures and timing in this build; another index of pictures | Like-for-like comparisons |
| `tools/qb1-front-audit.js` | The three camera gestures on a moving man, over the whole of every highlight, as drawn | 7.2 |

In every table of the second report, three kinds of figure are kept apart and labelled: **actual highlights** (every passage shown at the highlights pace, measured whole), **sampled windows** (20 thirty-second windows of each match, measured whole), and **whole-match estimates** (the sampled windows scaled by each match's open-play time).

## 8. John's approval of the second iteration, and his instructions for the closeout (13 December 2026, 08:48)

Recorded in his words, complete.

> Thank you once again for the considerable time and effort you've put into improving the natural movement of the players.
>
> I've been playing the latest build on my Galaxy and I'm extremely pleased with the results.
>
> The new natural movement looks excellent, shielding now looks natural, the longer strides look better, and I also approve the revised goal celebrations.
>
> There is a very noticeable improvement in the overall quality of the football compared with the game before Q-b1.
>
> ### 1. Q-b1: Visual approval
>
> I'm happy to formally approve the visual improvements delivered in this second iteration.
>
> Please preserve commit `d2b2f89`, build `1.8.0-matchday-qb1b`, and the subsequent documents-only commit `ab37969`, alongside the first Q-b1 checkpoint.
>
> I'm particularly pleased with:
>
> - Natural player movement and turning.
> - The correction to the repetitive shielding behaviour.
> - Longer, more natural strides.
> - Players coming to a natural stop.
> - Movement following stoppages.
> - The correction to player facing during goal celebrations and other gestures.
>
> Thank you also for identifying and transparently correcting the limitations in the original facing measurements.
>
> Please retain the corrected measurements and the improved audit tools.
>
> ### 2. Longer strides: Full set approved
>
> I approve completing the longer-stride artwork through our existing locked Blender D2 pipeline.
>
> Please proceed with:
>
> - The sprint start.
> - Walking with the ball in the hands.
> - The long throw-in run-up.
> - The linesman's run.
> - A matching trot animation.
> - Any small adjustments required to ensure natural transitions between the approved movement cycles.
>
> I'm comfortable retaining the existing very slow walk unless there is a specific visual or transition issue that justifies changing it.
>
> Please retain our existing player model, proportions, graphical style and rendering settings.
>
> I'm satisfied with the approximately 40–45% reduction in general foot sliding, particularly as the movement now looks considerably better when watching the game.
>
> There is no requirement to pursue your original 60–80% estimate simply to achieve a higher numerical improvement.
>
> I don't want to reopen the wider animation library.
>
> Once the full set is complete, please remove genuinely superseded and unused artwork from the normal build, whilst preserving the previous assets and checkpoints for historical comparisons.
>
> Please retain our development comparison options where practical, without requiring the final commercial build to carry unnecessary duplicate artwork.
>
> ### 3. Shielding: Approved
>
> I'm happy with the revised shielding behaviour.
>
> It now looks much more natural, and I haven't identified the previous repetitive loop during my latest playtesting.
>
> There is no need to make further changes simply because some legitimate shielding sequences could theoretically be longer.
>
> Please retain the current implementation and its regression safeguards.
>
> ### 4. Free-kick taker following an offside
>
> I'm happy for the free-kick taker waiting over the ball to be classified as a legitimate stoppage rather than unnatural stationary possession.
>
> A player waiting to restart the match is not the same as a player standing motionless during open play.
>
> Please apply the revised definition consistently to both the before and after measurements and retain the original figures for transparency.
>
> During Q-b2, I'd like us to consider whether presenting the restart with the ball placed, as with other free kicks, would look more natural.
>
> There is no need to change the offside sequence during the Q-b1 closeout.
>
> ### 5. Goal celebrations and camera gestures: Approved
>
> I'm happy with the correction to the players' facing during celebrations, dismay and bookings.
>
> Please retain it.
>
> There is no need to revert the correction or undertake a separate review.
>
> I'm also happy with the existing goal celebrations generally, so there is no requirement to develop further celebrations.
>
> Please retain Q20 as a minor presentation observation for Q-b2, rather than treating it as a requirement to reopen the celebration system.
>
> ### 6. Performance
>
> I accept the additional performance cost for now because the improvements in the football are significant.
>
> However, the 35–39% increase in scene construction time is substantial, and I want it to remain clearly documented in Q17.
>
> Please retain the measurements for the additional artwork, memory, frame pacing and planner work.
>
> Please continue monitoring these throughout Q-b2, Q-b3 and Q-b4.
>
> We will undertake dedicated optimisation once the visual and interface changes are complete, as previously agreed.
>
> All existing performance thresholds and provisional optimisation targets remain unchanged.
>
> ### 7. Q-b1: Final closeout
>
> Please complete the approved stride artwork and rerun the movement, contact, artwork and full regression checks against the final code and assets.
>
> Please retain the original match-engine, saved-game, first-half, camera, replay and player-eligibility safeguards.
>
> I'm happy for V01, V03 and the repetitive shielding issue to be marked as visually approved, with V02 completed following the final stride artwork verification.
>
> The technical performance element of V14 remains scheduled for Q-c.
>
> Please provide the final playable offline previews and closing report so I can undertake a short final visual check of the completed stride set.
>
> I don't anticipate requiring another substantial Q-b1 iteration unless the final artwork introduces a noticeable problem.
>
> ### 8. Q-b2: Preparation
>
> Following the Q-b1 closeout, I'm particularly keen to move into Q-b2.
>
> I'd like you to prepare the detailed implementation proposal for:
>
> - Improving highlight selection.
> - Removing uninteresting and unnecessary highlights.
> - Shortening routine bookings.
> - Prioritising meaningful attacking passages.
> - Connecting fouls, free kicks, throw-ins, crosses, shots, saves and rebounds into natural football sequences.
> - Correcting the apparent goals not awarded, Q1.
> - Correcting unrealistic corners, Q2.
> - Investigating the outstanding ball-contact defect, Q18.
> - Reviewing the presentation of offside restarts, Q19.
> - Reviewing overall match viewing duration, including goal replays.
>
> I want us to approach this with the same ambition that we applied to Q-b1.
>
> The objective is not simply to improve the statistical selection of highlights. It is to make the football genuinely entertaining to watch.
>
> I will judge the success of Q-b2 primarily by playing the game and watching matches myself, alongside the technical measurements and regression safeguards.
>
> Please prepare the Q-b2 proposal for my approval. No Q-b2 implementation is authorised yet.
>
> ### 9. Production controls
>
> The functional feature freeze and all existing production controls remain in force.
>
> Everything remains on `milestone-4-matchday`, with production and previous checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> There is no need to produce video recordings.
>
> Once again, thank you sincerely for the effort you've put into Q-b1. I'm delighted with the improvement in the natural movement of the players, and I believe the time we've invested in this checkpoint has been extremely worthwhile.


## 9. The closeout (13 December 2026): the revised definition applied to before and after, and the final figures

### 9.1 The free-kick taker's wait after an offside is a stoppage

John (section 8, his part 4): "I'm happy for the free-kick taker waiting over the ball to be classified as a legitimate stoppage rather than unnatural stationary possession. Please apply the revised definition consistently to both the before and after measurements and retain the original figures for transparency."

**The revised definition.** Everything in the definition of unnatural stationary possession the baseline was measured by (section 2.3, agreed on 12 December) stands. One thing is added: after an offside, from the referee's whistle until the ball is next travelling after the restart, the man who takes the free kick is in a stoppage, as the taker of any other free kick is. A still spell of his that lies mostly inside that wait is counted as a wait and not as an unnatural stationary possession. Nothing else is excused: a spell of any other man, or of the same man outside the wait, is counted as before.

**How it was applied.** `tools/qb1-audit.js` now finds each wait (`offsideWaits`) and reports both definitions from one pass over the same pictures: the original count, which is every figure reported so far, and the revised one. It was run on unchanged checkouts of each state with the same samples: before Q-b1 (the Q-a closing scenes), the first checkpoint (`b363312`), the second (`d2b2f89`) and the closeout. On every sample and every state the original figure it gives is exactly the one already reported, so the revised figures differ from them by the waits and by nothing else. The whole-match count below was made picture by picture over twelve whole matches of each sample (`tools/reference/qb1c-whole-match-stationary.txt` lists, for each state, what the spells that remain are).

**C. Unnatural stationary possession over whole matches: actual (12 matches a sample, every picture).** Each cell: before Q-b1 → first checkpoint → second → the closeout.

| A match | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Revised definition (the free-kick taker's wait after an offside is a stoppage) | 35.5 → 3.1 → 1.2 → **1.2** (96.7% fewer) | 39.8 → 2.6 → 1.6 → **1.6** (96.0% fewer) | 36.3 → 2.7 → 1.1 → **1.1** (97.0% fewer) | 41.8 → 4.2 → 1.7 → **1.7** (96.0% fewer) |
| Original definition (the wait counted) | 39.3 → 6.8 → 4.9 → **4.9** (87.4% fewer) | 44.6 → 7.4 → 6.4 → **6.4** (85.6% fewer) | 40.9 → 7.3 → 5.7 → **5.7** (86.1% fewer) | 46.7 → 9.0 → 6.5 → **6.5** (86.0% fewer) |
| The waits themselves | 3.8 → 3.8 → 3.8 → **3.8** | 4.8 → 4.8 → 4.8 → **4.8** | 4.6 → 4.6 → 4.6 → **4.6** | 4.8 → 4.8 → 4.8 → **4.8** |
| Counted in the 12 matches, revised: | 426 → 37 → 14 → 14 | 477 → 31 → 19 → 19 | 436 → 32 → 13 → 13 | 502 → 50 → 20 → 20 |

* **In the highlights the two definitions give the same figures** (95.3 to 98.1% fewer): an ordinary offside's highlight ends before the restart, so no wait is in them.
* **Over whole matches the target of 90% fewer is met by the revised definition on every sample** (96.0 to 97.0% fewer, actual; the sampled estimate 91.0 to 98.2%). By the original definition it is 85.6 to 87.4% fewer, as reported at the second iteration, and that figure is kept in every table beside the revised one.
* **The waits themselves are unchanged** by Q-b1: 3.8 to 4.8 a match before it, at both checkpoints and now. How the restart is shown (the ball placed, as at other free kicks) is for Q-b2 to consider (`STAGE-Q-BACKLOG.md`, Q19); nothing in the offside scene was changed at the closeout.
* **What remains by the revised definition** (13 to 20 spells in twelve matches): almost all a man who has just received the ball and stands a second or so before playing it, or before a long ball forward; that file gives the kinds and their counts.

### 9.2 The final figures

The closing report (`MATCHDAY-STAGE-Q-B1-CLOSEOUT.md`, section 6) has every table, each cell giving before Q-b1, the first checkpoint, the second and the closeout, with actual highlights, sampled windows and whole-match estimates kept apart as before. All of it was measured after the last change to the code or the artwork. In one line each:

| Target | Highlights (actual) | Whole matches |
|---|---|---|
| Sudden direction changes: fewer than 3 a match | 0.0 in every sample | 0.0 in every sample (estimate) |
| Genuine wrong-facing spells: 90% fewer | 99.3 to 100% fewer, as drawn | 99.4 to 100% fewer (estimate) |
| Longest wrong-facing spell: 0.5 s or less | 0.00, 0.00, 0.00 and 0.33 s | 0.40, 0.53, 0.60 and 0.00 s: the two over are the drag-back of 7.1, measured as agreed and kept |
| Carrying the ball on an unchanging picture: below 0.1% | 0.00 to 0.06% | 0.00% |
| Foot slide: investigate 40 to 50% less | 54.6 to 55.5% less | 57.5 to 58.3% less (sampled windows) |
| Unnatural stationary possession: 90% fewer | 95.3 to 98.1% fewer | Revised: 96.0 to 97.0% fewer (actual). Original: 85.6 to 87.4% |
| Unexplained collective inactivity: 90% fewer | 94.8 to 98.0% fewer | 95.0 to 96.0% fewer (estimate) |
| Jogging without a reason as a throw-in is taken: four or fewer | 3.1 to 3.4 (actual, every throw-in) | |
| Unnecessary sprinting in stoppages: below 5% | 1.5 to 2.1% (actual, every stoppage) | |
| Distant players rushing back: below 2% | 0.0 to 0.1% (actual, every stoppage) | |

### 9.3 What was not changed

No target, threshold or tolerance. No definition other than the one John revised in 9.1, and for that one the original is still measured and reported. The drag-back spell of 7.1 is still counted. The foot-slide measure is the agreed one; its two parts (on the grass, in the air) are still given beside it and replace nothing.
