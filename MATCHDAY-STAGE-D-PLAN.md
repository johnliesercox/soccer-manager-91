# Milestone 4, Stage D: matchday drama and camera improvements. Detailed implementation plan

**Approved by John on 9 December 2026 at 14:43** (his message is at the end, in his words): the three checkpoints and their order, the record-only incident records, both reasons for a disallowed goal (about a quarter for a foul on the goalkeeper), the provisional frequencies (not quotas), offsides in the report and The match in figures (no season totals), replays on by default and skippable. **D-a is authorised; D-b and D-c wait for their own approval.** Each checkpoint stops for his review with a playable offline preview.

**D-a is approved and complete (John, 10 December 2026): preserved at `83ede8f` (build `1.8.0-matchday4a`) with the report correction `bfdd8cf`** (`MATCHDAY-STAGE-D-A.md`, section 0). Both departures approved: the linesman's throw-in signal in D-a, and the flag waved for a foul the referee did not see in D-b with the consultations. **D-b was authorised and built** (`MATCHDAY-STAGE-D-B.md`, build `1.8.0-matchday4b`).

**D-b is approved (John, 10 December 2026, 16:22): preserved at `4d5ae58` (build `1.8.0-matchday4b`)**, with his closeout points (the movement safeguards, the second yellow shown yellow then red, the goal that stands kept off the scoreboard until the decision, the keeper during an appeal consultation; `MATCHDAY-STAGE-D-B.md`, section 0). D-c was authorised and built (`MATCHDAY-STAGE-D-C.md`, build `1.8.0-matchday4c`, `dcfd264`).

**D-c is approved (John, 11 December 2026, 09:29) and Stage D is closed** at commit `7099096`, build `1.8.0-matchday4c1` (D-c with its closeout correction: the extra fade at cuts removed). The final Stage D report is `MATCHDAY-STAGE-D-REPORT.md`; the Stage Q plan, `MATCHDAY-STAGE-Q-PLAN.md`, waits for his approval (his message of 11 December is recorded there in his words).

Prepared 9 December 2026 for John's review, answering his message of 09:06 (section 6). It follows the scope agreed in the Milestone 4 proposal (section 8) and John's decisions of 30 November 2026 (decision 7: VAR deferred; the referee consults his linesman instead), and it keeps the traditional 1991 game: no VAR, no monitor, no modern signals.

## 0. The short version

* **Three checkpoints,** each stopping for John's review with a playable preview:
  * **D-a, the officials and the record:** two assistant referees running the lines with flags; offside decisions and the offside trap; disallowed goals; the engine records them, so watched and unwatched matches agree and the score can never move.
  * **D-b, the drama:** the referee consulting his linesman, disputed penalties waved away or given, contentious red cards, players' reactions and confrontations after serious fouls.
  * **D-c, the camera and the big moments:** the desktop camera exception cured, goal replays, big chances marked, better cuts between highlights, players walking back at stoppages, and the final Stage D report.
* **Every incident ends at what is official.** A disallowed goal was never a goal. A penalty is given only if the record has one. A red card is shown only if the record has one. A consultation can confirm the official decision or turn down something that was never official. Nothing is ever invented that changes a result, a scorer, a card, an injury or a statistic of the game.
* **Rare and natural.** Offsides happen in most matches but are shown only when they are part of a highlight; a disallowed goal about one match in twelve; a consultation about one match in fifteen; a confrontation only with an official red card or second yellow. These are provisional rates, measured and brought to John with benchmarks before he approves them, as with penalties at Stage B.
* **No change to the game.** The new incidents are recorded by the same kind of record-only pass that settles shots and set pieces: its own numbers for each match, never the game's random numbers. With the Stage D switch off, every match is drawn exactly as today, and the engine fingerprints, with the rules on and off, do not move.

## 1. Scope

### 1.1 In Stage D (functionality to complete)

| | What | Checkpoint |
|---|---|---|
| 1 | Two assistant referees, running the touchlines level with the second-last defender, with a flag: raised for offside, held out for a throw, waved for a foul the referee did not see | D-a |
| 2 | Offside decisions: a pass to a man beyond the last defender, the flag, the referee's whistle and the indirect free kick | D-a |
| 3 | The offside trap: the back line stepping up together as the pass is played; more often for a side that plays a High line | D-a |
| 4 | Disallowed goals: the ball in the net, the flag up, the referee's signal, the reactions, and the score unchanged | D-a |
| 5 | The record: offsides by side, and each disallowed goal with its minute, the player and the reason, in the match report and in "The match in figures"; the same whether watched or not | D-a |
| 6 | The referee consulting his linesman: players surround the referee, he jogs to the line, a word, the decision | D-b |
| 7 | Disputed penalties: an appeal waved away (never a penalty), or a penalty given after a consultation (only an official penalty) | D-b |
| 8 | Contentious red cards: an official red card shown after the referee consults his linesman about something behind his back | D-b |
| 9 | Reactions and confrontations: protests at a decision; after a serious foul with an official red card or second yellow, players square up, team-mates arrive, the referee steps in, the official card follows | D-b |
| 10 | The desktop camera exception: the ball kept in view in at least 99.5% of frames on the largest desktop screen, as on every other screen | D-c |
| 11 | Goal replays: the build-up again, slower, from the close camera, marked "Replay", skippable, with a setting (on by default) | D-c |
| 12 | Significant incidents presented: big chances marked by a crowd swell, a line of commentary and a slight tightening of the camera; better cuts between highlights; players walking back to their places at stoppages | D-c |
| 13 | Commentary, the match log and the badges for all of the above | D-a to D-c |
| 14 | All of it with the substitution rules on (the preview) and off (the game), including halves watched separately: an incident of the first half is settled at half-time with the rest of the first half | D-a to D-c |

### 1.2 In Stage Q (visual defects and refinements, not Stage D)

* The look of screens and menus, the half-time interface and the matchday flow (John's own list, held for Stage Q).
* Q1 (a ball that appears to enter the net with no goal given) and Q2 (a corner conceded from near halfway). Stage D's disallowed goal is a different, deliberate moment, always flagged and signalled, and D-a's tests make sure the two cannot be confused; the defect itself stays in Q.
* Performance work: the hold at the start of each half, the setup times, avoiding rebuilding the first half when only the second is watched, preparing or caching finished work (Q5 and Q6). Stage D measures and reports its own cost against the existing thresholds and optimises nothing beyond what it needs.
* Art refinements of existing animations (heads, hair, poses) and any new animation not listed above.

### 1.3 Not in Milestone 4

* VAR, monitors and modern signals (John, 30 November and 9 December).
* Live substitutions during play (S3, deferred).
* Any new rule that changes results (offside does not change the engine's goals: section 2).

## 2. How it stays honest: the record

**Today the engine knows nothing about offside.** It decides the score, scorers, cards, injuries, and since Stage B the penalties and free kicks. Offsides, disallowed goals and appeals would otherwise be invented by the pictures, and a report and a watched match could disagree.

**Proposed: the engine records them in a record-only pass** (the same kind as the shots, assists and set pieces of Milestone 3 and Stage B):

* each match's own numbers, from the match's key, never the game's random numbers, so no result, balance or later week changes, and the rules-on and rules-off engine fingerprints stay exactly as they are (the stored match records gain the new lines, so their reference is written again, with a records-free check against today's, as at S-d);
* offsides by side, with minutes and players. More against a side playing a High line and for a side with quick forwards; only men on the pitch at that minute, never a dismissed or substituted man;
* a disallowed goal: the minute, the attacking player (a man on the pitch), the reason (offside; occasionally a foul on the goalkeeper, if John wants that second reason) and whether it was close enough for a consultation. It is not a goal, not a shot on target and not in any player's or team's goals;
* penalty appeals turned down, and which official penalties and red cards came after a consultation;
* with the substitution rules on, the first half's incidents are settled at half-time from the first-half record, like its shots and set pieces at S-d, so the first half watched never changes.

**What the pictures may and may not do,** proven by tests over thousands of matches:

* the score, the scoreboard, the goal flash, the commentary's score and the match log count official goals only; a disallowed goal never shows as a goal anywhere;
* every offside, disallowed goal, appeal and consultation drawn is one the record has; the pictures may show fewer (only those in a highlight), never more;
* every official goal, penalty and card stands as recorded; a consultation always ends at the record's decision;
* nobody acts off the pitch (the S-d rule carries over).

**What the match report gains:** "Offsides" in The match in figures; a line for each disallowed goal ("34' Disallowed: B. Jones, offside"); a note on a penalty or red card given after the referee consulted his linesman.

## 3. Checkpoints

### 3.1 D-a: the officials and the record

**Built:**

* the record-only pass and the report lines (section 2);
* the assistant referees in the Blender library: run, side-step, flag raised, flag across the chest, flag waved; about six new frames from the existing referee figure, built and checked with the library's own tools (no image model);
* their place on the touchlines, level with the second-last defender or the ball, whichever is nearer the goal line, in the traditional diagonal: one on each touchline, each covering one half;
* the offside sequence: a forward pass, the receiver beyond the line, the flag, the whistle, an indirect free kick to the defenders from where he stood;
* the offside trap, for a side playing a High line;
* the disallowed goal: the shot in, the flag up (or already up), the referee's signal, attackers' protests and defenders' relief, a free kick, the score unchanged.

**Acceptance:**

* over at least 2,000 matches with the rules off and 2,000 with them on: the scoreboard, the goal flash, the commentary and the log never count a disallowed goal; the shown score always equals the official score at every moment;
* everything drawn is in the record and nothing more; watched and unwatched matches have the same report;
* the offside line is right when the flag goes up: the receiver beyond the second-last defender and the ball at the moment of the pass, in his opponents' half (checked on every drawn offside);
* the assistant referees stay on their lines, never on the pitch, never in the way of a restart;
* the frequencies measured on two independent samples and brought to John for approval (provisional: 4 to 6 offsides a match on average; a disallowed goal about one match in twelve), with how often each is shown in the highlights;
* with the Stage D switch off, every match is drawn exactly as at the closing Stage S build (the scene fingerprints); the engine fingerprints, rules on and off, unchanged;
* the existing suites pass, the known camera exception apart (cured at D-c); the phone stays within the frame limits.

**Developer-only review:** the viewer's existing Review list (the C2d tool, behind its developer setting) gains offsides, disallowed goals and the officials, so each can be watched at once without waiting for one to happen.

### 3.2 D-b: the drama

**Built:**

* the consultation: players surround the referee, he waves them away, jogs to his linesman, a few words (a short pause, the crowd's murmur), then the decision: the goal stands or is disallowed, the penalty is given or the appeal turned down, the official card shown;
* a disputed penalty: a fall in the area, appeals, then either the official penalty after a consultation, or the appeal waved away (never a penalty that is not in the record);
* a contentious red card: an incident behind the referee's back, the linesman's flag waved, the consultation, the official red card;
* protests after decisions; and the confrontation after a serious foul with an official red card or second yellow: two players square up, three or four team-mates arrive, the referee steps between them, the official card; about two new frames (squaring up, a push) and the existing reactions;
* commentary, the log, crowd sound and badges for each.

**Acceptance:**

* every consultation ends at the record's decision; no card, penalty or goal is ever invented, removed or changed; a confrontation never produces a card that is not in the record;
* confrontations happen only in matches with an official red card or second yellow, and no dismissed man takes part in a later incident;
* frequencies measured and brought to John (provisional: a consultation about one match in fifteen, split between disputed goals, penalties and red cards; a confrontation in about half of the matches with a red card);
* the incidents fit the highlights without stretching a watched match beyond its usual length by more than a few seconds on average (measured);
* everything in D-a's acceptance still holds; regression and phone measures as above.

**Developer-only review:** consultations, appeals and confrontations added to the Review list.

### 3.3 D-c: the camera and the big moments

**Built:**

* **the desktop camera exception:** on the largest desktop screen the painted ground stops the wider view going far enough into one near corner to hold the ball. Two cures, to be measured and the better one proposed: keep the closer view when the wider one cannot hold the ball (the option prepared at C2b and kept unapplied in `tools/proposals/`), or paint further ground so the wider view can go there. The limit stays 99.5%;
* **goal replays:** after each goal, the last seconds again at about half speed from the close camera, marked "Replay", skippable with a tap; a setting (on by default); replays never count in the clock, the score or the statistics;
* **big chances marked:** a crowd swell, a line of commentary and a slight tightening of the camera for a real chance (from the record's shots), so it feels different from a routine pass;
* **better cuts between highlights:** a short scene-setting moment (the clock, the score, where the ball is) instead of a jump;
* **players walking back at stoppages:** after a goal, a foul, an offside or a substitution, players walk to their places instead of standing where the last move left them;
* the final Stage D report, the full regression, the performance measurements and a complete playable preview.

**Acceptance:**

* `test-camera.js` passes on every screen, the 1920 desktop included, with its threshold unchanged;
* replays: the score, the clock and the statistics are unchanged by a replay; a replay can always be skipped; with the setting off there are none;
* the existing camera options all stay and behave as before outside the new moments;
* setup time and phone frame pacing measured against the existing thresholds (no new optimisation beyond what Stage D needs; findings to Stage Q);
* everything in D-a and D-b still holds.

## 4. Decisions for John

1. **The three checkpoints and their order.**
2. **The record:** the engine records offsides, disallowed goals, appeals and consultations in a record-only pass, as section 2. *Recommended.* The alternative, the pictures inventing them, would let a report and a watched match disagree.
3. **Disallowed goals: offside only, or offside and occasionally a foul on the goalkeeper** (both belong to 1991). *Recommended: both, the foul about one in four.*
4. **Offsides in the match report and The match in figures.** *Recommended: yes.* Season totals: *not recommended,* to keep Stage D small.
5. **The provisional rates** in sections 3.1 and 3.2, to be measured and brought back with benchmarks before final approval.
6. **Confrontations: only with an official red card or second yellow** (as approved on 30 November), or also after some bookings. *Recommended: as approved.*
7. **Goal replays on by default, skippable,** with a setting.
8. **A Stage D switch,** so that with it off every match is drawn exactly as today (as for B, C1 and C2). *Recommended: yes,* for the fingerprints and safe comparison.

## 5. Risks

* **More happening in each highlight** could lengthen watched matches. Mitigation: measured at each checkpoint; offsides shown only inside highlights; replays skippable.
* **The officials crowd the touchline art.** Mitigation: the viewport audit and the camera tests run with them in; they never enter the pitch.
* **Phone performance** with two more figures and replays. Mitigation: the phone stand-in at each checkpoint against the existing limits.
* **The camera cure** could change framing elsewhere. Mitigation: only when the wider view cannot hold the ball; every screen's camera test and the C2 fingerprints with Stage D off.

## 6. Production controls

* All work on `milestone-4-matchday`; production and every earlier checkpoint untouched; the substitution rules stay off in the game and on only in the preview.
* Nothing merged, deployed or tagged without John's approval.
* Existing thresholds kept; any change to an existing test justified and recorded.
* No video recordings: pictures and the playable preview at each checkpoint.
* Stage Q stays a feature freeze after Stage D; S3 stays deferred.

**D-a is authorised (9 December 2026, 14:43); stop at its checkpoint before D-b.** D-a approved and D-b authorised on 10 December 2026; stop at the D-b checkpoint before D-c.

---

## John's message of 9 December 2026, 14:43 (Stage S closed; Stage D plan approved; D-a authorised), in his words

> Thanks for completing the saved-game reload investigation and correction, and for preparing the detailed Stage D implementation plan.
>
> I've reviewed the reports and I'm satisfied with the explanation of the reload issue and the reported test results.
>
> There is nothing further for me to visually inspect at this checkpoint, so I'm comfortable proceeding on the basis of the automated verification.
>
> ### 1. Stage S: Formally approved and complete
>
> I approve the saved-game correction.
>
> Please formally close Stage S at commit `20a40d6`, build `1.8.0-matchday3r`, whilst retaining `cc32e91` as the original S-d checkpoint.
>
> I'm satisfied that saving and reloading no longer changes financial outcomes, attendance figures, cup draws or subsequent weekly events when the manager makes identical decisions.
>
> I'm comfortable with the remaining limitation that different managerial actions can alter the subsequent random sequence.
>
> There is no need to introduce separate random streams for every individual type of game event.
>
> Please mark Q7 as resolved and update the Stage S final report, roadmap, handover documentation and regression references accordingly.
>
> I'm also happy that the preview tests now rebuild the appropriate preview automatically.
>
> Please retain the intermittent UI check and the existing performance investigations in their respective backlogs.
>
> No further Stage S development is required.
>
> ### 2. Stage D checkpoints: Approved
>
> I've reviewed the detailed Stage D plan and approve the proposed three checkpoints and their order:
>
> - **D-a:** Officials, offside decisions, offside traps, disallowed goals and the associated match records.
> - **D-b:** Referee consultations, disputed penalties, contentious red cards, reactions and confrontations.
> - **D-c:** Camera improvements, goal replays, significant chances, highlight transitions, movement at stoppages and the final Stage D closeout.
>
> Please retain separate approval checkpoints, with a playable offline preview for each.
>
> For now, please begin D-a only.
>
> ### 3. Authoritative match records: Approved
>
> I'm happy for the engine to record offsides, disallowed goals, appeals and consultations using a separate record-only process.
>
> Watched, skipped and unwatched matches must have identical official records.
>
> Please retain all the existing safeguards around match results, scorers, goals, assists, shots, cards, injuries, substitutions, finances and subsequent weekly events.
>
> The new incident records must not consume the game's general random numbers or alter the established gameplay balance.
>
> With the substitution rules enabled, the first half's incidents must be determined at half-time and remain unchanged regardless of the manager's subsequent decisions.
>
> Please retain a Stage D development switch and the original fingerprint references.
>
> ### 4. D-a: Assistant referees and offside decisions
>
> I'm looking forward to seeing assistant referees running the touchlines and participating naturally in the match.
>
> Please proceed with:
>
> - Two assistant referees with appropriate positioning and flag animations.
> - Offside decisions, including the flag, referee's whistle and correct restart.
> - Defenders stepping forward together to demonstrate an offside trap.
> - Offside decisions involving different types of attacking play.
> - Disallowed goals and appropriate player reactions.
>
> Please ensure the positioning, timing, flag signals and restarts are consistent with the relevant 1991 football rules.
>
> In particular, offside should be determined at the moment the ball is played, with the appropriate distinction between a player being in an offside position and committing an offside offence.
>
> I'm happy for teams playing a High defensive line to demonstrate the offside trap more frequently.
>
> However, please retain the existing tactical effects and gameplay balance. I don't want to introduce an additional tactical advantage or reopen the Stage S match engine as part of this visual representation.
>
> ### 5. Disallowed goals
>
> I approve both proposed reasons for disallowing a goal:
>
> - Offside.
> - An occasional foul on the goalkeeper.
>
> I'm comfortable with the provisional suggestion that approximately one quarter of disallowed goals result from a foul on the goalkeeper.
>
> Please ensure that the foul is visibly believable and does not introduce an additional card, injury or official statistic that isn't supported by the match record.
>
> There is one point I'd particularly like us to be careful about.
>
> I've previously identified occasions where the ball appears to enter the net but no goal is awarded, which is currently recorded as Q1 in the Stage Q backlog.
>
> We need to ensure that a deliberate disallowed-goal incident cannot be confused with that visual defect.
>
> I'd like every disallowed goal to have clear referee and assistant referee involvement where appropriate, a prominent message explaining the decision, suitable commentary and appropriate player reactions.
>
> The scoreboard must remain unchanged, and the goal must never appear in the official scoring statistics.
>
> Please also ensure that legitimate goals are never presented as being disallowed.
>
> There is no need to bring forward the wider Q1 investigation, but the new disallowed-goal sequences must be clearly distinguishable from ordinary misses and saves.
>
> ### 6. Frequencies and statistics: Approved
>
> I'm happy with the proposed starting frequencies:
>
> - Approximately four to six offsides per match.
> - A disallowed goal approximately once every twelve matches.
> - A referee consultation approximately once every fifteen matches.
> - Confrontations only in connection with an official red card or second yellow, with approximately half of matches containing such dismissals featuring a confrontation as a starting estimate.
>
> Please treat these as provisional figures rather than quotas.
>
> I don't want incidents introduced simply to meet a statistical target.
>
> Please measure the natural frequencies across the agreed independent samples and distinguish between incidents recorded by the engine and those actually shown in highlights.
>
> I'm happy to include offsides in the match report and The match in figures.
>
> There is no requirement to introduce season-long offside statistics.
>
> ### 7. D-b: Matchday drama
>
> I approve the proposed scope for D-b, subject to the separate checkpoint approval.
>
> I'd like referee consultations, disputed penalties, protests and confrontations to add emotion to the game without becoming repetitive.
>
> Confrontations should only arise in connection with an official straight red card or second yellow. There is no need to introduce them following routine bookings.
>
> Please ensure that the incidents occur before the associated official decision or dismissal is completed, and that dismissed or substituted players cannot participate in subsequent incidents.
>
> As previously agreed, there is no VAR, no modern referee monitor and no modern VAR signals.
>
> I'd like to retain the traditional 1991 football experience.
>
> ### 8. D-c: Goal replays and camera
>
> I approve the proposed scope for D-c, subject to the separate checkpoint approval.
>
> I'm happy for goal replays to be enabled by default, with a setting to disable them and the ability to skip each replay immediately.
>
> Please keep them relatively short and concentrate on the decisive part of the goal rather than replaying the entire attacking sequence.
>
> There is no need for a complex replay system or additional manual replay controls.
>
> Please ensure replays cannot advance the match clock, duplicate goals or statistics, repeat financial or gameplay processing, or reveal events that haven't happened yet.
>
> I'd also like the existing desktop camera exception resolved during D-c.
>
> Please compare the two proposed camera corrections and assess their impact across desktop, portrait mobile and landscape mobile.
>
> I don't want to improve ball visibility at the expense of losing sight of the striker, goalkeeper or goal during significant football actions.
>
> Please retain all existing camera options and thresholds.
>
> ### 9. Performance and viewing experience
>
> Please continue monitoring the existing performance limits, memory consumption, animation setup times and mobile frame pacing.
>
> I'd also like us to measure the overall viewing duration for matches as we introduce further incidents and replays.
>
> We've already added considerable variety to the matchday experience, and I don't want unnecessary stoppages or repeated sequences to interrupt the flow of the football.
>
> Please retain the existing optimisation backlog for Stage Q.
>
> No dedicated optimisation or wider visual sweep is authorised at this stage.
>
> ### 10. D-a checkpoint: Approved to begin
>
> Please proceed with D-a, using the existing locked Blender D2 model and reusable animation workflow.
>
> Please provide:
>
> - A playable offline preview for my Galaxy.
> - Developer-only review options for ordinary offsides, offside traps and both types of disallowed goal.
> - Measured incident frequencies across independent samples.
> - Visual and positioning audits.
> - Match-record and first-half integrity tests.
> - Performance measurements.
> - Full regression results from the final corrected build.
>
> Please retain the rules-on and rules-off safeguards, including the new saved-game reload test.
>
> The known desktop camera and performance exceptions should remain explicitly documented until resolved at their agreed stages.
>
> There is no need to produce video recordings.
>
> **Please stop at the D-a checkpoint for my review before beginning D-b.**
>
> ### 11. Remaining roadmap and production controls
>
> Our agreed remaining development order is:
>
> 1. Stage D: Matchday drama and camera improvements.
> 2. Stage Q: Quality assurance, optimisation and final polish.
> 3. Milestone 5: Commercial release preparation.
> 4. Milestone 6: Marketing and commercial launch.
>
> Stage Q remains a functional feature freeze.
>
> S3 remains deferred, and I don't want to introduce further functionality beyond the agreed Stage D scope before commercial release.
>
> The substitution rules should remain switched off in the standard game and enabled only in the separate development preview.
>
> Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> Please formally close Stage S and proceed with D-a.


---

## John's message of 10 December 2026 (D-a approved; D-b authorised), in his words

> Thanks for completing D-a and providing the detailed checkpoint report.
>
> I'm happy with the overall implementation, the incident frequencies and the reported match-record integrity checks.
>
> **I approve D-a as complete, subject to the following clarifications and safeguards.**
>
> Please preserve commit `83ede8f`, build `1.8.0-matchday4a`, and the subsequent report correction at `bfdd8cf` as our D-a checkpoint.
>
> ### 1. Movement regression test
>
> I understand why the introduction of scripted offside sequences has reduced the absolute number of fast runs with the ball.
>
> I don't want you to artificially introduce additional running into these sequences simply to satisfy a numerical test.
>
> I'm happy for the original C1 movement test to run with Stage D disabled, retaining its original threshold.
>
> However, I would prefer a stronger safeguard for the integrated game than simply requiring Stage D to outperform Stage B.
>
> The current five-match sample contains 293 fast runs compared with 252 at Stage B, representing a 16.3% improvement.
>
> Please propose a meaningful minimum improvement for the integrated game, supported by the larger sample, so that future development cannot gradually erode the movement improvements achieved during C1.
>
> I'd also like you to investigate measuring fast runs relative to the amount of open play available.
>
> This should help distinguish between a genuine deterioration in player movement and a reduction in opportunities caused by the new offside sequences.
>
> There is no need to reopen the player movement implementation unless the findings identify a genuine regression.
>
> ### 2. Offside presentation: Approved
>
> I'm happy to retain the short OFFSIDE message when the referee blows his whistle.
>
> This is particularly useful when the linesman is outside the visible area on a phone held upright.
>
> There is no need to introduce additional camera movement at this stage.
>
> During D-c, we can consider whether the camera can naturally include the linesman during significant offside decisions without losing sight of the important football action.
>
> I'm also happy with the goalkeeper retrieving the ball after a disallowed goal and carrying it out to take the free kick.
>
> This seems more natural than cutting away and returning everyone to their kick-off positions.
>
> ### 3. Departures from the plan: Approved
>
> I'm happy that linesmen now signal throw-ins as part of D-a.
>
> I'm also comfortable leaving the flag animation for a foul the referee hasn't seen until D-b, when it can be introduced alongside referee consultations.
>
> Please retain the traditional 1991 approach to officiating, signals and restarts.
>
> I noticed the documented limitation where the thin flagpole disappears in some of the smaller pictures. Unless this is particularly noticeable during normal play, please retain it for the Stage Q artwork review rather than reopening the graphics now.
>
> ### 4. Incident frequencies: Approved
>
> I'm happy with the current frequencies:
>
> - Approximately 5.1 offsides per match.
> - A disallowed goal approximately once every twelve matches.
> - The current proportion of disallowed goals resulting from fouls on the goalkeeper.
> - Approximately 0.3 offsides shown in highlights per match.
> - All disallowed goals shown in highlights.
>
> There is no need to increase the frequency of ordinary offsides or offside traps in the highlights.
>
> I'd rather retain the flow of the football and keep significant incidents relatively uncommon.
>
> Please retain the current settings without further tuning.
>
> ### 5. Newly identified Stage Q issues
>
> I'm happy to retain Q8 and Q9 for Stage Q, with the following clarifications.
>
> **Q8: Match viewer failing to build a match**
>
> Please retain the exact reproducible example, including the seed, season, fixture and relevant saved-game state.
>
> Please confirm that this is confined to the match viewer and does not indicate incorrect player availability, an incomplete match record or a saved-game integrity issue.
>
> If the underlying game state is correct, I'm happy to defer the correction to Stage Q.
>
> However, I consider a known reproducible failure to display a match a release-blocking issue that must be resolved before commercial release.
>
> **Q9: Potential unflagged offsides in open play**
>
> Please retain this for the Stage Q visual sweep.
>
> I'd like the investigation to distinguish between a player being offside when the ball is played and a player simply being beyond the defensive line when receiving the ball.
>
> Where genuine visual inconsistencies exist, I'd prefer to correct the player positioning or timing without changing the authoritative match record or inventing additional decisions.
>
> Please also retain Q1 and Q2 in the Stage Q backlog.
>
> ### 6. Regression and performance
>
> I'm comfortable with the reported performance figures at this stage.
>
> Please retain the existing desktop camera exception for D-c and the performance exception for Stage Q.
>
> I understand the reasons for updating earlier tests to accommodate the Stage D switch and the additional incident records.
>
> However, please continue to distinguish between isolated tests of earlier functionality and integrated tests of the game with all approved features enabled.
>
> Both are important.
>
> Please ensure the full regression results reflect the final test revisions, including the updated throw-in test, and retain the original references.
>
> All existing saved-game, match-record, substitution, player-eligibility and first-half integrity safeguards must remain in place.
>
> There is no dedicated optimisation work authorised at this stage.
>
> ### 7. D-b: Matchday drama: Approved to begin
>
> Please proceed with D-b, following our previously approved scope.
>
> I'd particularly like to see:
>
> - The referee consulting his linesman before making a difficult decision.
> - Disputed penalty appeals being waved away.
> - Official penalties awarded following a consultation.
> - Contentious red cards and second yellow cards.
> - Appropriate player protests and reactions.
> - Brief confrontations following serious incidents.
> - Teammates becoming involved and the referee intervening.
>
> Please keep the sequences believable and varied, with appropriate commentary, crowd reactions and camera positioning.
>
> I don't want every disputed decision to result in players surrounding the referee, or every dismissal to result in a confrontation.
>
> Confrontations should only occur in connection with an official red card or second yellow, as previously agreed.
>
> Please retain the provisional frequency of approximately one referee consultation every fifteen matches and the agreed starting frequency for confrontations.
>
> These remain starting estimates rather than quotas.
>
> A consultation must always arrive at the official decision in the match record.
>
> No goal, penalty, card, injury, substitution or other official outcome should be invented or changed simply to create additional drama.
>
> Please ensure that the timing of confrontations and consultations remains consistent with dismissals, injuries and substitutions, and that no player participates in an incident after leaving the pitch.
>
> As agreed, there is no VAR or modern officiating technology.
>
> Please reuse our existing Blender D2 animation library wherever possible and limit any new animations to those strictly necessary for the agreed D-b scope.
>
> ### 8. D-b checkpoint
>
> Please provide:
>
> - A playable offline preview for my Galaxy, with substitution rules enabled, alongside the standard preview.
> - Developer-only review options for consultations, disputed penalties, contentious red cards and confrontations.
> - Frequency measurements across independent samples.
> - Match-record and player-eligibility audits.
> - First-half integrity and saved-game regression results.
> - Performance, memory and viewing-duration measurements.
> - Full regression results.
>
> There is no need to produce video recordings.
>
> **Please stop at the D-b checkpoint for my review before beginning D-c.**
>
> ### 9. Remaining roadmap and production controls
>
> Our agreed remaining development order is:
>
> 1. D-b: Matchday drama.
> 2. D-c: Camera, replays and significant moments.
> 3. Stage Q: Quality assurance, optimisation and final polish.
> 4. Milestone 5: Commercial release preparation.
> 5. Milestone 6: Marketing and commercial launch.
>
> Stage Q remains a functional feature freeze.
>
> No wider visual sweep, optimisation exercise or additional functionality is authorised at this stage.
>
> The substitution rules should remain switched off in the standard game and available in the separate development preview.
>
> Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> Please proceed with D-b.

## John's message of 10 December 2026, 16:22 (D-b approved; D-c authorised), in his words

Thanks for completing D-b and providing the detailed checkpoint report and updated documentation.

I'm happy with the overall implementation, the incident frequencies and the additional depth being introduced into the matchday experience.

**I approve D-b, subject to the following points, and am happy to proceed to D-c.**

Please preserve commit `4d5ae58` and build `1.8.0-matchday4b` as our D-b checkpoint.

### 1. Movement regression test: Approved

Thank you for completing the larger movement investigation.

I'm satisfied that the introduction of the additional Stage D incidents has not materially compromised the movement improvements achieved during C1.

Please adopt your proposed safeguards:

- C1's original regression check and threshold remain unchanged, with Stage D disabled.
- With all approved functionality enabled, fast runs with the ball per opportunity must remain at least 15% above Stage B over the agreed 30-match sample.
- The integrated game must remain within 10% of C1's performance for the same measurement.

Please retain both independent sample references and the definition of a movement opportunity.

There is no need to reopen the player movement implementation.

### 2. Referee consultations and incident frequencies: Approved

I'm happy with the current frequency and distribution of referee consultations.

The measured frequency of approximately one consultation every 13.6 matches is sufficiently close to our original starting estimate.

I'm also happy with:

- Confrontations occurring in approximately half of matches containing a red card.
- The current distribution between the different types of referee consultation.
- All consultations and confrontations appearing in the highlights.
- Approximately 0.08 waved-away penalty appeals appearing in highlights per match.

Please retain the current settings without further tuning.

I want these incidents to remain relatively uncommon so that they continue to add something memorable to the viewing experience.

### 3. Red cards and set pieces

I'm comfortable with red cards associated with penalties or free kicks retaining their existing presentation, without an additional consultation or confrontation.

I don't see sufficient benefit in developing more complicated sequences for these at this stage.

However, I noticed that a second yellow card is currently presented visually as a red card, with the commentary explaining that it was a second booking.

I'd prefer the referee to actually show the second yellow card followed by the red card.

We already have the relevant animations, so please investigate this as a small presentation correction rather than introducing new artwork.

Please also ensure that the nature of the incident is appropriate to the disciplinary decision, particularly distinguishing a straight red for serious misconduct from a second bookable offence.

No changes to official cards, dismissals or match outcomes are authorised.

### 4. Goalkeeper holding the ball during consultations

I'm happy to retain the goalkeeper holding the ball whilst the referee consults his linesman over a penalty appeal, provided the sequence and subsequent continuation of play are consistent with the relevant 1991 rules.

If the referee has formally stopped play with his whistle, the appropriate restart must be used.

I don't want to introduce unnecessary stoppages, but equally I want the football to remain believable.

For consultations where a goal subsequently stands, please ensure that the scoreboard, commentary and celebrations don't prematurely reveal the referee's decision or count the goal twice.

### 5. Stage Q backlog

Thank you for investigating Q8 and confirming that the underlying game state, player availability and match record are correct.

I'm happy to defer the viewer correction to Stage Q.

Please retain its release-blocking status and exact reproduction script.

I agree that the viewer should ultimately be capable of reconstructing a match from its own historical player information rather than depending on those players still being present in the current game database.

Please retain Q1, Q2, Q9 and Q10 alongside the other outstanding visual and artwork issues.

There is no wider visual sweep authorised at this stage.

### 6. Performance and regression

I'm comfortable deferring dedicated optimisation until Stage Q, but the latest performance measurements reinforce the importance of that stage.

Please retain the failed mobile performance measurements as an explicit outstanding exception, alongside the existing 400 ms setup-time exception.

Although the side-by-side D-a measurements suggest the test environment is contributing to the problem, I don't want us to assume that mobile performance is satisfactory without demonstrating it.

During D-c, please continue monitoring:

- Match setup times.
- First-half and second-half loading times.
- Mobile frame pacing.
- Memory consumption.
- Overall match viewing duration.
- The performance cost of goal replays and additional camera behaviour.

Please retain the existing performance thresholds.

During Stage Q, I want us to undertake proper testing on actual devices as well as the simulated phone environment.

Please also complete a full regression run against the final code and final test revisions, rather than relying solely on the individual suites that passed following their corrections.

Retain the intermittent UI test in the testing backlog.

### 7. D-c: Approved to begin

Please proceed with D-c, following our previously approved scope.

This is our final planned functional development checkpoint before Stage Q.

**Camera improvements**

Please resolve the existing desktop camera exception without relaxing the 99.5% threshold.

As previously agreed, compare the proposed approaches across desktop, portrait mobile and landscape mobile.

I don't want improved ball visibility to come at the expense of losing sight of the striker, goalkeeper or goal during significant football actions.

Where practical, I'd also like the camera to frame the important participants during offside decisions, referee consultations, confrontations and substitutions.

However, I don't want unnecessary zooming, panning or camera movement.

Please retain all existing camera options.

**Goal replays**

Please introduce the agreed short goal replays, enabled by default, with a setting to disable them and the ability to skip each replay immediately.

I'd like the replay to concentrate on the decisive part of the goal, rather than repeating the entire attacking sequence.

Please ensure that:

- The replay is clearly identified.
- The match clock does not advance.
- The score and statistics cannot be changed or duplicated.
- A replay cannot reveal subsequent events.
- The first-half presentation remains immutable.
- Skipping or disabling replays has no impact on the match record or subsequent game events.

There is no need for a sophisticated replay system with multiple angles or manual controls.

Please measure the additional viewing duration with replays enabled and disabled.

**Significant moments**

I'm happy to proceed with the agreed improvements to:

- The presentation of genuine big chances.
- Crowd reactions and commentary.
- Camera framing during important moments.
- Transitions between highlights.
- Players naturally returning to their positions following stoppages.

Please ensure that players returning to their positions do not unnecessarily delay restarts or create inconsistencies with substitutions, dismissals, injuries or the official match clock.

I'd like these improvements to enhance the flow and atmosphere of the match rather than make it feel excessively scripted.

### 8. D-c checkpoint and final Stage D report

Please provide:

- Playable offline previews with substitution rules on and off.
- Developer-only review options for the new functionality.
- Camera comparison measurements across all supported screen sizes.
- Replay integrity and skipping tests.
- Integrated movement regression results using the approved thresholds.
- Match-record, first-half and saved-game integrity tests.
- Performance, memory and viewing-duration measurements.
- Full regression results.
- The final Stage D report.

There is no need to produce video recordings.

**Please stop at the D-c checkpoint for my review before formally closing Stage D or beginning Stage Q.**

### 9. Remaining roadmap and production controls

Once Stage D is complete and approved, I intend to introduce our functional feature freeze.

Our remaining development order is:

1. D-c: Camera, replays and significant moments.
2. Stage Q: Quality assurance, optimisation and final polish.
3. Milestone 5: Commercial release preparation.
4. Milestone 6: Marketing and commercial launch.

I have several interface changes and visual improvements in mind, but I deliberately want to leave these until Stage Q.

Stage Q should be planned and approved separately. No wider optimisation, artwork refinement or visual sweep is authorised at present.

S3 remains deferred.

The substitution rules should remain switched off in the standard game and available in the separate development preview.

Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

Please proceed with D-c.
