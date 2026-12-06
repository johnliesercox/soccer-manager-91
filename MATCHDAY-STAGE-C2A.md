# Milestone 4, Stage C2a: the ball and the first touch

**Stage C2a is complete: formally approved by John on 6 December 2026 at 18:55. Commit `5434415` is the completed C2a checkpoint.**

Prepared 6 December 2026 for John's review. **This is the C2a checkpoint: C2b does not begin until John has reviewed it.** No substitution work is authorised. Nothing is merged into `main`, deployed or tagged. The work is on `milestone-4-matchday`, after the completed C1 checkpoint `4cc3eca`, which stays where it is. John's message approving C1 and C2a (6 December 2026, 16:19) is recorded in his words at the end of `MATCHDAY-STAGE-C1.md`; the C2 checkpoints and his decisions on them are in `MATCHDAY-STAGE-C2-PROPOSAL.md`.

## 1. In short

* **Passes along the ground lose pace as they roll.** Under 24 m, and most of 24 to 30 m, a pass is played along the ground and arrives at a little over half the speed it left at. About 80% of passes, some 740 a match.
* **Long balls land, bounce and skid on.** A longer pass or a clearance of 18 m or more comes down short of the man it is for, hops once or twice (each hop only as high as its time in the air allows), and runs on slower. About 180 a match.
* **Chest and thigh control.** About four a match of each (3.6 and 3.9 over 40 matches), on a long ball to a man who is there, set and has time: the ball is met at chest height (about 1.3 m) or thigh height (about 1 m), drops to his feet as a ball falls, bounces once, low, and he plays it on. At most seven of each in a match.
* **Deflections off a leg.** About one interception in nine (some ten a match) is a pass cut out by a leg: it comes off him a metre or two (or, when he plays it from where he won it, pops up off his shin and drops beside him) and he goes with it.
* **The three ball contacts left over from C1 are fixed**, with the tolerances unchanged: 80 matches and some 70,000 contacts, every one within its tolerance.
* **Review actions** replaces Review movement in the development build, with the four new kinds.
* **Presentation only.** Every official result, scorer, time and statistic is where it was. With C2 switched off (`Matchday.STYLE.c2 = false`) the viewer is exactly C1's, picture by picture.

## 2. What was built

**The ball (`scene.js`, `interactions.js`).** The match record and the illustrative timeline say where every pass, clearance and interception starts and ends, and when. C2a changes only how the ball travels between those points, never the points or the times:

* *Along the ground:* the ball slows steadily, so it arrives at 55% of the speed it left at. It leaves and arrives exactly where and when it did.
* *In the air:* it lands 62 to 80% of the way along, at a point where it has covered the ground at its flying speed, then runs on at a little over half that speed on average, slowing. The first hop lasts 45% of the time it has left, the second 25%; each rises g t^2/8, the height a ball off the ground for t seconds reaches, so a hop is never higher than its time allows.
* *Chest and thigh:* only on a pass of 28 m or more, to a man who is not the goalkeeper, who has at least 1.1 seconds before he plays it, who is within half a metre of where it comes down, on time, and all but still (under 1.5 m/s). Otherwise it is a long ball that bounces to him. The ball falls from the height it was met at under gravity, then bounces once, 12 cm high.
* *Deflections:* on an interception of a pass under 24 m, when the man has 1.4 seconds or more before he plays it.

**The players.** The chest and thigh have their own action (`chest`, `thigh`), from a quarter of a second before the ball arrives to 0.4 s after, facing the ball as it comes. A deflection is drawn with the existing block (a leg out). In the painted style the chest and the thigh show its first touch. Two changes to how a man moves, only with C2 on: a man running in fast to strike the ball starts for the spot he strikes from half a second earlier, so that he has room to slow to it; and he comes on to it at a run, not flat out.

**The contacts left over from C1.** The two blocks were blocks of shots from corner crosses: the man who blocked the shot was marking at the start and ran in as it was struck. He now takes his place goal-side of where the shot will be struck from, during the corner. The shot was a man arriving at speed and carried past the spot he strikes from; he now starts slowing to it earlier (above).

**The pictures (Blender D2, checkpoint 7).** Two poses under the lock `58a929fcc820`, scripts and reference pictures unchanged: `chest` (two frames: meeting it leaning back with the arms out; the cushion as it drops) and `thigh` (two frames: the thigh raised level; the leg coming down). The library is now 822 rows and 19,728 pictures; the three sheets 4.32 MB (2.68, 1.08 and 0.56 MB), against 4.17 MB at C1. The library audit has six new findings, all the same and of a kind John accepted at C1: in the thigh pose, at 12 pixels and facing north, the boots of the raised leg are under a pixel (`no boots`).

**Review actions.** The development build's review is now called Review actions, with four new kinds: a long ball landing and bouncing, chest control, thigh control, and a pass deflected off a leg. It still plays a friendly in a copy of the game, never the save, and exists only in a development build (a label with `-matchday` or `-dev`); in a release build the button and the screen are not there. The trigger for rare incidents John approved comes with the rare actions, in C2c.

**The switch.** `Matchday.STYLE.c2 = false` (or C1's or B2's switch off) turns all of C2 off. `tools/c1-off-fingerprint.js <site> c2off` checks the viewer is then exactly C1's, against `tools/reference/c2-off-fingerprint.json`, recorded from commit `4cc3eca`.

## 3. Measured

**How often** (40 matches, seed 2026):

| | A match | Matches with none | Most in a match |
|---|---|---|---|
| Passes along the ground | 736 (81% of passes and interceptions) | | |
| Long balls and clearances landing and bouncing | about 178 | | |
| Chest control | 3.6 | 1 | 7 |
| Thigh control | 3.9 | 2 | 7 |
| Deflections off a leg | 10.6 (of 98 interceptions) | 0 | 18 |

**The ball** (`test-ball.js`, 6 matches): 4,318 ground passes, every one leaving and arriving where and when it did, every one arriving slower than it left; 1,110 long balls, every one coming down short of its man and running on slower, none hopping higher than its time off the ground allows.

**Ball contacts** (`tools/ball-audit.js --matches 80`, tolerances unchanged; the three new classes have tolerances of their own):

| | Contacts | Median | 95th percentile | Worst | Tolerance |
|---|---|---|---|---|---|
| Kicks | 67,489 | 0.21 m | 0.27 m | 0.58 m | 0.60 m |
| Blocks | 197 | 0.23 m | 0.35 m | 0.45 m (1.44 m at C1) | 0.80 m |
| Headers, volleys, catches, parries | 396 | | | all within | as before |
| Chest (new) | 404 | 0.27 m | 0.27 m | 0.31 m | 0.45 m |
| Thigh (new) | 382 | 0.33 m | 0.33 m | 0.37 m | 0.45 m |
| Deflection off a leg (new) | 872 | 0.34 m | 0.41 m | 0.48 m | 0.60 m |

None over its tolerance (three at the C1 closeout, four at the C1 checkpoint, two at Stage B).

*Correction recorded at C2b (6 December 2026): these figures were measured with the audit's default, the painted pictures' rules. With the Blender pictures, as the game draws them, 338 of this build's 346 chest controls met the ball 0.49 to 0.52 m off, over the 0.45 m tolerance. C2b fixes it (0.29 m) and the checks now measure both styles; see `MATCHDAY-STAGE-C2B.md`, section 3.*

**Movement and feet** (unchanged by C2a, as intended): running and sprinting 4.6% of the time (4.5% at C1), 3.9 sprints a minute (3.7), take-ons 28.8 a match (28.8), the man on the ball as at C1; foot slip as at C1 (sprint 0.53 m a metre, a stride into a ball action 0.36 m, walk to standing 0.17 m).

**Tactics as drawn:** the events are not changed by C2a, so the passing styles are as at C1: a pass 16.9 / 19.5 / 24.5 m (Short / Mixed / Direct) over 2,410 matches (`test-style.js`), a difference of 7.6 m against the 7.5 m minimum.

**Performance and memory**, with the thresholds unchanged:

| | C1 closeout | C2a | Limit |
|---|---|---|---|
| Building a match's scene (`test-phase25.js`, clean-copy run) | 378 ms | 371 ms (364 to 392 ms in five runs, and once 430 ms on a busy machine; C1's own code measured 397 ms in the same session) | under 400 ms |
| The same, best of three over 20 matches, warmed up | 321 to 330 ms | 334 ms | |
| Frames slower than 30 a second, phone stand-in slowed six times (two runs) | 0.1% and 0.1% | 0.2% and 0.1% | under 1% |
| The page's code in a frame, slowest 1% | 13.9 to 14.2 ms | 14.2 to 14.6 ms | |
| Player pictures kept ready | 20.8 MB | 20.8 MB | |
| The sheets' copies held in memory | 19.7 MB | 20.5 MB | |
| The page | 10.27 MB | 10.48 MB | |

Slowed six times: a 20-kick shoot-out has no frame slower than 30 a second (worst 100 ms, 58 MB in use); a penalty none (worst 33 ms); Review actions opens its moment in about 3 s and then plays with no frame over 34 ms. The scene build is noisy from run to run on this machine by about 30 ms, and C2a adds about 1 to 3% to it on a quiet measure; it stays under the limit, with little room. The default build plays offline, saves and continues, and continues a painted build's game unaltered in format 4 (`verify-build.js`).

## 4. The visual audit

Four strips from Review actions on a phone-sized page, from 1.6 s before the moment to 1.8 s after: `c2a-bounce-strip.png` (a long ball landing and skidding on to its man), `c2a-chest-strip.png`, `c2a-thigh-strip.png` and `c2a-deflect-strip.png`; `c2a-review-sheet.png` holds all four at half size. On the chest the ball is met at chest height with the arms out and drops to his feet; on the thigh, met on the raised thigh. The first frame of each new pose was checked in all eight headings in the Blender reference renders before the sheets were built.

## 5. Regression

All 47 suites pass from a clean copy of the branch (6 December 2026, after the last change), the hot-seat, save, record, tactics, contact, locomotion and smoothness suites among them.

* **New:** `test-ball.js` (19 checks): presentation only (every official moment and goal where it was; with C2 off, C1's pictures exactly), the ball (ground passes on time and slowing, long balls landing, hopping within their time and slowing), the first touch (chest and thigh a few times a match, at the right height, the ball down before he plays it; deflections, the man going with it), the contacts (a 12-match audit, all within tolerance), the pictures, and the review (development build only, in a copy of the game).
* **Changed:** `test-phase25.js` allows the two new actions (chest, thigh). No other existing suite was changed.
* **Found and fixed on the way:** a deflection that took the ball away from where its man played it next (it now goes his way, or pops up beside him); a chest or thigh control for a man not there or still moving (now drawn only for a man set for it); the chest and thigh pose held while he moved off (`test-locomotion.js`: now only until the ball drops, then his legs go).

## 6. Limits and what is a little worse

* **The page is bigger:** 10.48 MB against 10.27 MB at C1, the new pictures.
* **Chest and thigh control is drawn only for a man who is set for it.** A man still moving as a long ball comes is shown letting it bounce first; the most realistic version of a running chest control would need a moving pose, which is not in C2a.
* **The painted style** (kept for comparison) shows its ordinary first touch for the chest and the thigh.
* **Stopping from a walk** is unchanged (0.17 m), in the backlog as John agreed.

## 7. Next

C2b (throw-ins and long throws) waits for John's review of this checkpoint. Then C2c (finishes and headers, with the rare-incident trigger), C2d (goalkeeping, the two new goal celebrations and the C2 closeout), the detailed Stage S plan, and Stage D.


## John's message of 6 December 2026, 18:55 (C2a approved complete; C2b approved to begin), in his words

Thanks for completing C2a.

I've reviewed the latest build on my Galaxy and the graphics still look good.

I'm pleased with the improvements to ball movement, bounces, deflections and chest and thigh control, particularly that these improvements are visible throughout normal play.

I'm also pleased that the three outstanding ball-contact exceptions from C1 have been resolved without changing the existing tolerances.

**I formally approve C2a as complete.**

Please preserve commit `5434415` as our completed C2a checkpoint.

### 1. Remaining C2a points

I'm comfortable accepting the six minor artwork imperfections at the smallest player size.

I'm also comfortable with chest and thigh control currently being limited to players who are ready to receive the ball. There is no need to introduce additional running control animations at this stage.

Please retain stopping from a walk in the existing backlog.

### 2. Performance

The reported mobile frame rates, memory consumption and game size remain acceptable.

However, I'm increasingly conscious of the animation setup time approaching our existing 400 ms limit.

We still have several stages of development remaining, so I'd like you to identify the main contributors to animation setup time during C2b.

There is no need to undertake a substantial optimisation exercise now, but I'd like us to understand where potential improvements could be made if required.

Please retain the existing performance thresholds and continue monitoring them at every checkpoint, along with the 7.5 m minimum difference between Short and Direct passing.

### 3. Frequency measurements

I noticed that the C2a frequency measurements were taken across 40 matches, whereas the approved proposal specified at least 200 matches per checkpoint.

I'm comfortable accepting the C2a results, given that these are relatively common football actions.

However, please retain the agreed larger sample sizes going forward, particularly when measuring the rarer football actions in C2c and C2d.

For very rare incidents, please use a sufficiently large sample to establish whether their actual frequency is consistent with our intended targets.

### 4. C2b: Throw-ins and long throws: Approved to begin

Please proceed with C2b, following our previously agreed scope.

I'd particularly like to see:

- The ball genuinely crossing the touchline before a throw-in is awarded.
- The correct team receiving the throw-in.
- Players moving naturally into appropriate positions.
- The thrower collecting and carrying the ball where appropriate, using our existing ball-carrying animation.
- Correct throwing technique and foot positioning.
- Teammates moving to receive the ball.
- Quick, natural routine throw-ins.
- Long throws into the penalty area, including an appropriate run-up.
- Players competing for the ball, with headers, clearances and attacking opportunities where supported by the match record.

Please ensure the direction of play, possession and subsequent restart remain consistent with what has happened on the pitch.

I don't want every routine throw-in to become a separate highlight or unnecessarily interrupt the flow of the match.

The emphasis should remain on natural football, with routine throw-ins being relatively brief and long throws providing greater attacking interest.

Please also ensure that long throws do not become an artificial source of additional goals or scoring opportunities beyond the authoritative match record.

### 5. Goal celebrations and remaining C2 checkpoints

I'm happy with your decision to place the two additional goal celebrations in C2d, following the finishing improvements in C2c.

Please retain the agreed scope:

- A knee-slide celebration towards the crowd, making use of our existing animation where possible.
- High fives between teammates.

I'd like these to add variety to the existing celebrations, with relatively simple context-sensitive selection where appropriate.

There is no need to introduce a complex new celebration system or expand the scope beyond these additions.

I'm also happy for the developer-only rare-incident trigger to be introduced during C2c.

### 6. C2b checkpoint

Please extend Review actions to include ordinary throw-ins and long throws, including representative attacking and defensive outcomes.

There is no need to produce video recordings.

Please provide a playable offline preview for my Galaxy, together with the relevant frequency measurements, performance results, visual audit and full regression results.

Retain our existing safeguards around official match records, tactical presentation, ball contact, Blender D2, performance, memory consumption, offline functionality, saved games and hot-seat play.

**Please stop at the C2b checkpoint for my review before beginning C2c.**

Our agreed roadmap remains unchanged, and no substitution implementation is authorised at this stage.

Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

Please proceed with C2b.
