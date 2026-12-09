# Milestone 4, Stage D: matchday drama and camera improvements. Detailed implementation plan

Prepared 9 December 2026 for John's review, answering his message of 09:06 (section 6). **This is a plan only. Nothing in it is built, and no Stage D work starts until John approves it.** It follows the scope agreed in the Milestone 4 proposal (section 8) and John's decisions of 30 November 2026 (decision 7: VAR deferred; the referee consults his linesman instead), and it keeps the traditional 1991 game: no VAR, no monitor, no modern signals.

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

**Nothing is built until John approves this plan.**
