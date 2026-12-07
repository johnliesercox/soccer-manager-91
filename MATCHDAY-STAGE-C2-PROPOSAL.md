# Milestone 4, Stage C2: the checkpoints (approved by John, 6 December 2026)

**All four checkpoints are complete (C2a, C2b, C2c, and C2d with the closeout), and Stage C2 was approved complete by John on 7 December 2026 at 16:00. The completed C2 visual checkpoint is commit `b53c081`, build `1.8.0-matchday3l`.** The final report is `MATCHDAY-STAGE-C2-REPORT.md`.

**Approved by John on 6 December 2026 at 16:19** (his message is recorded in his words at the end of `MATCHDAY-STAGE-C1.md`): the four checkpoints and their order, each with its own approval; **C2a approved to begin, and only C2a**. His decisions, besides the proposal below:

* **Frequencies:** the starting points in section 4 are approved, subject to the measured results at each checkpoint; at most one bicycle kick and two spectacular moments a match; spectacular actions stay rare, so that they feel special.
* **Throw-ins:** how often they happen in a match is not how often they need to be shown. Routine throw-ins should not be watched by the dozen: they should carry the play on naturally, with the emphasis on long throws and throw-ins that lead to something in attack. The authoritative record and the existing shot budgets are kept throughout.
* **Two more goal celebrations, added to C2,** as variations alongside the existing ones, not replacing them: a **knee slide towards the crowd** (the scorer runs to the supporters and slides on his knees, arms out or raised, team-mates following), and **high fives** between the scorer and nearby team-mates. The celebration should fit the goal where it can: a routine goal a high five or team-mates congratulating him; a spectacular goal something more expressive; a late equaliser or winner the run to the crowd, the knee slide and the team-mates joining; a consolation when losing heavily something subdued. Team-mates should not all come the same way. The camera should frame it naturally and the crowd should fit what is happening. The knee slide must stay grounded (no floating or gliding); the high fives must have hands and timing that meet. The locked Blender D2 model and the same workflow. **They go in C2d**, with the goalkeepers' spectacular reactions: how a celebration fits a goal depends on the finishes of C2c, so it comes after them.
* **Review actions** is approved, with the development-only trigger for rare incidents. It must stay independent of the saved game, and the trigger must not be able to appear in a release build. The trigger is built when the rare actions are (C2c); C2a's actions are common enough to find in a friendly or two.
* Monitoring of the scene build time and of the Short and Direct pass difference continues, with the thresholds unchanged. No substitution work is authorised; the order after C2 is the detailed Stage S plan, then Stage D.

**John's decisions of 6 December 2026, 18:55** (C2a approved complete at commit `5434415`; his message is at the end of `MATCHDAY-STAGE-C2A.md`):

* **C2b approved to begin**, in the agreed scope, stopping at the C2b checkpoint for his review before C2c. He asked to see the ball genuinely crossing the touchline, the right side throwing, natural positions, the thrower collecting and carrying the ball with the existing carry, correct technique and feet, team-mates moving to receive, quick routine throws, long throws into the area with a run-up, and players competing for the ball, with headers, clearances and chances only where the record supports them; direction, possession and the next restart consistent with the pitch. "I don't want every routine throw-in to become a separate highlight"; long throws must not become an artificial source of goals or chances.
* **C2a's open points:** the six small artwork imperfections at the smallest size accepted; chest and thigh control only for players ready for the ball, with no running control animations; stopping from a walk kept in the backlog.
* **Performance:** identify the main contributors to the animation setup time during C2b, without a substantial optimisation now; the thresholds and the 7.5 m Short and Direct minimum kept and monitored at every checkpoint.
* **Frequencies:** the agreed larger samples (200 matches or more) from now on, above all for the rare actions of C2c and C2d, and a large enough sample for very rare incidents to show whether they match the targets.
* **Celebrations:** the knee slide towards the crowd (with the existing animation where possible) and high fives, in C2d, with simple context-sensitive selection; no complex new celebration system. The developer-only rare-incident trigger comes in C2c.
* Review actions extended with routine and long throws, with attacking and defensive outcomes; an offline preview for the Galaxy; no videos. The roadmap unchanged; no substitution work; nothing merged, deployed or tagged without his approval.

**C2b was built on 6 December 2026 and is at its checkpoint** (`MATCHDAY-STAGE-C2B.md`), waiting for John's review, with two decisions for him: the camera on the largest desktop screen, and the number of throw-ins.

**John's decisions of 6 December 2026, 22:17** (C2b approved complete at commit `f75d910`; his message is at the end of `MATCHDAY-STAGE-C2B.md`): the camera correction not applied (the failed check on the largest desktop screen accepted temporarily, for Stage D, the patch kept unapplied and the test unchanged); about 19 throw-ins a match kept, long throws a little rarer (at most three a match) and where possible part of an attacking chance, with no invented shots, chances or goals; every contact report to name the player style measured, Blender D2 the primary reference; the kick contacts deferred to C2d as open defects, to be resolved across both samples and a third, independent one, with the difference between C2a and C2b on the second sample investigated; throw-ins left out of the Short and Direct measure, the 7.5 m threshold kept and the definition written down; targeted, low-risk optimisation of the scene build (each side's shape once a planning step, repeated lookups remembered), measured, with the pictures unchanged and the planning not made less frequent; **C2c approved to begin** (first-time shots and volleys, placed, powerful and chipped finishes, flicked and glancing headers, diving headers, bicycle and overhead kicks, chosen by the circumstances and never because one has not been seen lately; the agreed frequencies and limits; large samples for the rare ones, the development trigger for looking only), Review actions with all of them and the trigger; stop at the C2c checkpoint.

**C2c was built on 7 December 2026 and approved complete at 10:08 the same day** (commit `359cba9`; his message at the end of `MATCHDAY-STAGE-C2C.md`): the clearance correction kept and the shoot-out tie accepted until a larger-sample measure of save variety, fitted to each shot, is proposed at C2d; a brief look at bicycle-kick goals, with no frequency change unless justified; no more finishing animations; no more optimisation unless a performance problem appears; the camera exception kept for Stage D and monitored; the kick contacts resolved in C2d across three samples before C2 closes. **C2d approved to begin:** punches, fingertip saves over the bar and round the post, smothers at a forward's feet, scrambles and recovery, spectacular saves where appropriate, using the existing dives, catches and parries where possible and chosen by the ball's height, speed and direction, the keeper's position and the players around; ordinary catches not replaced unnecessarily; the spectacular limits across the whole match; the knee slide towards the crowd with team-mates joining and natural high fives, simply selected by the goal's circumstances and importance; Review actions with all of them; stop at the C2d checkpoint.

**C2d was built on 7 December 2026 and is at its checkpoint** (`MATCHDAY-STAGE-C2D.md`, with the final C2 report `MATCHDAY-STAGE-C2-REPORT.md`), waiting for John's review before C2 is closed.

The proposal as it was put to John follows.

## The proposal (6 December 2026)

Prepared 6 December 2026 with the C1 closeout, as John asked on 6 December at 15:02. **A proposal only: nothing in it is built, and C2 does not begin until John has closed C1 and approved these checkpoints.** No substitution work is authorised. Everything stays on `milestone-4-matchday`; nothing is merged, deployed or tagged.

## 1. What C2 is for

A greater variety of real football actions, seen in normal play, at about the frequency they happen, so that a bicycle kick or a great diving header feels special when it comes. John's list (6 December):

* ordinary throw-ins, and long throws into the penalty area;
* chest and thigh control;
* first-time shots and volleys;
* flicked and glancing headers; diving headers;
* bicycle kicks and overhead kicks;
* chipped, placed and powerful shots;
* more natural bounces and deflections;
* goalkeeper punches, tips, smothering saves and spectacular reactions.

## 2. The rules C2 keeps

* **The engine decides every official result.** Every new action is how a moment the record already holds is drawn. A goal's scorer, minute, kind (corner, header, volley, rebound, other) and the record's technique (kick, first-time, volley, header) never change: a bicycle kick is drawn only for a recorded volley, a diving header only for a recorded header, and a chip, a placed or a powerful shot only for a recorded kick. A throw-in fills time the record already gives to the side that has the ball.
* **Blender D2 only**, under the lock `58a929fcc820`: new poses from the same figure, scripts and reference pictures, with the contact, anatomy and kit audits.
* **The existing limits stay:**
  * the ball-contact tolerances, unchanged. The three contacts still over them at the C1 closeout (two blocks from corner crosses and one shot) are fixed in C2a, not added to a baseline;
  * the 400 ms limit on building a match's scene, measured at every checkpoint;
  * frames on the phone stand-in, the memory used by the player pictures and the picture cache, measured at every checkpoint;
  * the 7.5 m difference in pass length between Short and Direct, measured at every checkpoint;
  * offline play, save format 4, hot-seat and the `?rules=1.7` and `?rules=1.8` switches.
* **With C2 switched off** (`Matchday.STYLE.c2 = false`) the viewer is exactly C1's, checked against a fingerprint of the C1 closeout, as C1 is checked against Stage B.

## 3. Proposed checkpoints

Four checkpoints, as Stage B was, each stopping for John's review with a playable preview for his Galaxy, the measures and the full regression.

| | What | New Blender poses (estimate) | Risk |
|---|---|---|---|
| **C2a. The ball and the first touch** | More natural bounces, skids and a ball that dies on landing; deflections off a body or a leg; chest and thigh control on a dropping ball; the three contact exceptions fixed | 2 (chest, thigh) | Low: mostly code |
| **C2b. Throw-ins and long throws** | The ball leaves play over the touchline in the illustrative play, and the throw is taken correctly (both hands, from behind the head, feet on or behind the line). Near the area, sometimes a long throw with a run-up into a crowd of players, leading to a header, a clearance or a chance only where the record has one | 3 (throw, long-throw run-up and release) | Medium: a new kind of restart in normal play |
| **C2c. Finishes and headers** | First-time shots and volleys; chipped, placed and powerful shots; flicked and glancing headers; diving headers; bicycle and overhead kicks | 4 (overhead kick, diving header, glancing header, chip) | Medium: rare actions need the frequency controls below |
| **C2d. Goalkeeping and closeout** | Punches, tips over the bar and round the post, smothers at a forward's feet, and spectacular reactions (a full stretch, a scramble back); then the whole of C2 measured together | 5 or 6 keeper poses | Medium: contact accuracy for hands and fists |

About 15 new poses in all, about 0.6 MB. The page would go from 10.27 MB to about 10.9 MB. Two more goal celebrations were in the original C2 plan; John's list does not have them, so I have left them out unless he wants them.

## 4. How often (proposed, for approval with measured figures)

Each action gets a target range, and each checkpoint reports what was measured over 200 matches or more: how often it happens a match, how many matches have none, and the most in any one match. The figures below are starting points for John to adjust, set so that the ordinary actions are common and the spectacular ones rare. At C2b and C2c I will set them against counts from league football of the era where I can find reliable figures, as was done for penalties in Stage B.

| Action | Proposed starting point |
|---|---|
| Throw-ins | Most stoppages over the touchline: a few dozen a match, as in real matches |
| Long throws into the area | 0 to 3 a match, from sides near the opposition area; many matches with none |
| Chest or thigh control | A few a match, on high balls that are controlled |
| First-time shots | A share of the shots the record already marks first-time; not more |
| Volleys | As recorded; drawn more naturally |
| Chips, placed and powerful shots | A mix within the recorded kicks: placed most often, powerful next, a chip now and then (a chip mostly when the goalkeeper is off his line) |
| Glancing and flicked headers | A share of the recorded headers |
| Diving headers | About 1 in 8 to 10 matches |
| Bicycle and overhead kicks | Attempts about 1 in 20 matches; as a goal, about 1 in 100 or more |
| Goalkeeper punches, tips and smothers | One or two of these a match, in place of some catches and parries |
| Spectacular saves and reactions | About 1 in 4 matches |

A limit stops any single match from having more than one bicycle kick or more than two spectacular moments, so a match cannot be a highlights reel.

## 5. Reviewing the actions on the Galaxy

The development review grows from **Review movement** into **Review actions**: a list of every new action, from throw-in and long throw to overhead kick and tip over the bar. Choose one, and it finds a real moment of that kind in a friendly (a copy of the game, never the save) and plays it from a few seconds before to a few after, with the usual controls. For the rare ones it uses the development-only way to trigger a rare incident that John approved on 30 November, so he does not have to wait a hundred matches to see a bicycle kick. That trigger exists only in development builds and never touches a saved game.

## 6. Order and what comes after

C2a, C2b, C2c, C2d, each approved before the next. Then Stage S (planned and half-time substitutions, with fatigue), for which a detailed plan comes to John first; then Stage D; then the commercial release preparation.
