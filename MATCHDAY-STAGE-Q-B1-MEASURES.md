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
