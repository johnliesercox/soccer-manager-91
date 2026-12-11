# Milestone 4, Stage D, checkpoint D-b: the referee, his linesmen, appeals and confrontations

Prepared 10 December 2026 for John's review, answering his message of 10 December (recorded in his words at the end of `MATCHDAY-STAGE-D-PLAN.md`). **D-b is built and stops here.** D-c is not started. The substitution rules stay switched off in the game; they are on only in the separate preview file.

* **Build:** `1.8.0-matchday4b`, on `milestone-4-matchday`, in the commit that adds this report.
* **Preview:** `soccer-manager-91-d-b-preview.html` (the game as it plays, rules off) and `soccer-manager-91-d-b-subs-preview.html` (the rules on). Files to open from disk on the Galaxy, not deployed and not committed (section 9).
* **Preserved checkpoints:** D-a `83ede8f` (`1.8.0-matchday4a`) with its report correction `bfdd8cf`; Stage S closed `20a40d6`; the earlier ones as before. Frozen branches untouched.

## 0. John's decision (10 December 2026, 16:22)

**D-b is approved and preserved at `4d5ae58` (build `1.8.0-matchday4b`).** His message is recorded in his words at the end of `MATCHDAY-STAGE-D-PLAN.md`. Approved without change: the movement investigation (no need to reopen the movement code), the consultation and confrontation frequencies and their distribution (kept without further tuning), set-piece red cards keeping their presentation. His closeout points, done at D-c (`MATCHDAY-STAGE-D-C.md`, section 1):

* the movement safeguards adopted in `test-movement.js`: C1's check unchanged with Stage D off; with everything on, fast runs with the ball per opportunity at least 15% above Stage B over the 30 matches and within 10% of C1; both references and the definition kept;
* a second yellow shown as the yellow card and then the red, with the foul fitting the decision (a booking's a trip, a straight red's a reckless lunge); no official card, dismissal or result changed;
* the goalkeeper holding the ball during an appeal consultation, consistent with the 1991 laws (no whistle, so no restart owed); a goal that stands after a consultation kept off the scoreboard, out of the commentary and the celebrations until the decision, and counted once;
* Q8 release-blocking with its script; Q1, Q2, Q9, Q10 kept; no wider sweep;
* the failed mobile measurements an explicit outstanding exception beside the 400 ms setup exception; monitoring through D-c; a full regression on the final code and final tests; the intermittent UI test kept in the testing backlog.

**Since then:** D-c was built (`dcfd264`), approved on 11 December 2026, and Stage D closed at `7099096`, build `1.8.0-matchday4c1` (`MATCHDAY-STAGE-D-REPORT.md`, section 12). The rest of this report is as it was at the D-b checkpoint ("D-c is not started" below refers to that moment).

## 1. D-a closed: what John asked for with his approval

### 1.1 The movement test (his section 1)

C1's own check keeps its original threshold, on C1's own matches (Stage D off), as approved. For the game with everything on he asked for a stronger safeguard, from a larger sample, and for running with the ball to be measured against the open play there is. `tools/movement-open-play.js` counts, in the same matches drawn three ways (at the close of Stage B; C1 alone; the game with everything approved), the runs with the ball of more than 5 m and the fast ones (over 3.5 m/s once under control, the test's own rule), and two measures of opportunity: the times a man received a pass and played the next one himself ("chances"), and the minutes of open play (the ball live, outside every scripted window). Thirty matches on each of two independent seeds:

| | Seed 1991 | Seed 1992 |
|---|---|---|
| Fast runs: Stage B / C1 / everything on | 1,362 / 1,789 / 1,695 | 1,458 / 1,801 / 1,832 |
| Fast runs a chance: C1 over Stage B | +26.9% | +19.6% |
| Fast runs a chance: everything on over Stage B | **+21.6%** | **+22.9%** |
| Everything on against C1 alone: fast runs a chance / a minute of open play | -4.2% / -3.9% | +2.7% / +2.7% |
| Open play, everything on against C1: minutes / chances | -1.6% / -1.1% | -1.1% / -1.0% |
| Control: Stage D's code on, its record taken out | exactly C1's figures (0.0%) | |

**Findings.** No genuine regression. Stage D's code changes nothing in open play: with its record taken out, every run is C1's to the last one. With the record in, the scripted offsides and their free kicks take about 1% of the open play, and the rest of the match is laid out round them differently, so the count moves by a few per cent either way from one sample to the next (-4% on one seed, +3% on the other). The five-match sample of the test (293 against Stage B's 252, +16.3%) is at the low end of that spread; over thirty matches the game is 21.6% and 22.9% above Stage B. The movement implementation is not reopened.

**Proposed for John's approval** (not applied: the test is as D-a left it until he agrees):

* the integrated check measured over **thirty matches** (seed 1991) as **fast runs a chance** (so fewer chances cannot pass for worse running), and required to be **at least 15% above Stage B** (Stage B's figure stored as a reference, its pictures being frozen; today 21.6%, the second sample 22.9%, so about seven points of room for the spread between samples);
* and, as an early warning, the same measure with everything on no more than **10% below C1 alone** on those matches (today 4.2% below on the weaker seed).

### 1.2 Q8 (his section 5)

Reproduced exactly and kept with the example in `STAGE-Q-BACKLOG.md` (Q8) and `tools/q8-repro.js`. It is the last match of a season (not the first of the next, as D-a said), drawn after the season has turned: with the rules on, the viewer looks for the men in the game's list of players, and four men of that match had left the game at the season's end (released). **The game state is correct:** they are in the match record with their ninety minutes, the record is complete, they left as such players always have, rules on or off, and with them put back for the picture alone the match is drawn. So it is the viewer only. Marked **release-blocking**, as John asked, and deferred to Stage Q.

### 1.3 Kept for Stage Q

Q9 with John's distinction (an offside position at the moment the ball is played, against a man merely beyond the line by the time he receives it; correct positions or timing, never the record, no invented decisions), Q1, Q2, and the thin flag pole at the smaller sizes (Q10, for the artwork review).

### 1.4 The full regression on the final D-a build

From a fresh copy of `bfdd8cf` with the final test revisions (the updated `test-throw.js` included), 61 suites: **59 pass**; the two known exceptions, unchanged and still documented: `test-camera.js` at 1920 by 1080 (99.3% against 99.5%, for D-c) and the `test-phase25.js` stopwatch (434 ms on a busy machine, Stage Q). `test-throw.js` 22 of 22. The original references are kept.

## 2. D-b in short

* **The engine keeps a second record of the officials' part,** made after the offsides from numbers of its own (`CFG.DRAMA`, the match record's `dr`): penalty appeals turned down; the official decisions the referee gave after asking his linesman (a penalty, a red card, a goal that stood, a goal disallowed for offside, an appeal turned down after all); and confrontations before official red cards and second yellows. It changes no result, scorer, goal, assist, shot, card, injury, substitution, finance, later week, nor D-a's offsides and goals disallowed. Watched, skipped and unwatched matches have the same record; with the rules on, the first half's is settled at half-time.
* **The match viewer draws it** (section 3):
  * **the referee consulting his linesman:** play stopped, the side that wants the decision going after the referee and stopping a few strides off appealing, the referee running to the linesman of that half (who walks along his line to meet him), a word of some three seconds with a murmur round the ground, then the record's decision: he points to the spot, shows the red card, points back to the centre circle ("GOAL STANDS"), raises his arm for the indirect free kick ("NO GOAL"), or waves play on ("NO PENALTY / PLAY ON"). A note over the picture says what is happening;
  * **disputed penalties:** a man goes down under a challenge in the area and appeals with his team-mates; the referee waves play on and the defender clears, or (now and then) he goes to ask his linesman while the goalkeeper holds the ball, and turns it down. Never a penalty that the record does not have. A penalty the record has is now and then given after the linesman waves his flag and the referee goes to him;
  * **contentious red cards:** play goes on while the man the record sends off strikes an opponent away from the ball; the linesman waves his flag; the referee stops play, sprints across to him, comes back and shows the record's red card (a straight red or a second yellow), at the card's own second; a direct free kick from where it happened;
  * **confrontations:** after the foul for an official red card or second yellow, the man the record names squares up to the offender, two of each side come in, there is pushing, the referee runs in and stands between them with his arms out, then shows the card. In about half the matches with a dismissal, never after a routine booking;
  * **protests and reactions:** the appeals, the side that wants a decision going after the referee, a man down and getting up.
* **Four new pictures** on the locked Blender D2 model, and nothing else: squaring up and the push (every figure), the linesman's flag waved and the referee's play on (section 3.3).
* **The report** lists, under "After the referee consulted his linesman", each such decision; a goal disallowed after one says so.
* **Measured** (section 6): a consultation in one match in 13.6 over three samples (16.7, 11.6 and 13.1; one in 12.7 with the rules on), against John's provisional one in fifteen; a confrontation in 49% of the matches with a red card; penalty appeals turned down about 0.36 a match, a quarter of them shown. Every consultation and confrontation is shown. A match takes about 0.6 s longer to watch.
* **Eight developer review options** (section 9). **All the safeguards hold** (section 4).

## 3. What was built

### 3.1 The record (engine)

* `CFG.DRAMA` (D-b's own switch, under Stage D's `CFG.INCIDENTS`), with the provisional rates, and `dramaOf`: appeals in minutes of their own (never beside a goal, card, set piece, offside, change or injury), by men on the pitch then (never a goalkeeper going down); consultations only on the record's own penalties (with no card for the foul), red cards (not a set piece's), goals (not a penalty's or a free kick's) and goals disallowed for offside; confrontations only on the record's red cards that are not a set piece's, more after a straight red (0.7) than a second yellow (0.45). The man struck, or the man who squares up, is an opponent on the pitch then, usually the one the offender was up against (a defender's forward, a midfielder's midfielder).
* Its own numbers (a seed from the match itself). With the rules on, the first half's list is settled at half-time with the rest of it (`inc` and now `dr` in the half-time snapshot).
* Stored in the match record and the manager's stored report (`dr`); read back by `dramaRows`. Nothing in the engine reads it to decide anything. Its settings are inside Stage D's settings block and its functions inside Stage D's functions block, so `tools/reference/stage-d-engine-edits.json` (written again) still takes the engine back to Stage S's close, byte for byte (`test-presentation-only.js`).

### 3.2 The pictures

* **The timeline** draws each from the record: an appeal in its own minute with its build-up; a consultation where its official decision is, the record's card or penalty still at its own second (the card is moved within its own minute to make room before it); after a goal the defenders protest, the kick-off is that much later.
* **The scene** sends the referee to the linesman of the half where it happened (the diagonal system) and keeps the linesman on his touchline, walking to meet him; it gathers the men of a confrontation and puts the referee between them; it brings the offender and the man he strikes together away from the ball; it keeps the man down after an appeal or an offence down until he gets up.
* **The camera** keeps the referee and his linesman in view through a consultation, the two men and the referee through a confrontation, the offender and the man struck (and the linesman once he waves) behind the referee's back, the man going down in an appeal.
* **The commentary, the log, the notes and the crowd:** a line for each; notes over the picture for the consultation and the decisions that have no note of their own; the crowd's murmur while they talk; the whistle when play is stopped for the linesman.
* **The highlights:** every consultation and confrontation is shown, with what led to it; an appeal waved away now and then, as a trap is.

### 3.3 The art

Four poses, 168 pictures a size: `squareup` and `push` for every figure (three hairstyles, outfield and goalkeeper), `flagwave` and `playon` for the referee's figure. The referee between two men uses the existing appealing pose. Made with the library's own workflow under the lock `58a929fcc820` (the locked scripts unchanged); `add_sheets.py` kept every existing picture pixel for pixel. The 24-pixel sheet grows from 3.55 to 3.63 MB. Detail in `BLENDER-LIBRARY.md`.

## 4. The record and the safeguards

| Safeguard | How it is held |
|---|---|
| Its own numbers; nothing else changes | A game with D-b's record and the same game without it are the same game in every week, D-a's record included, rules off and on, 30 weeks each (`test-drama.js` part 2); whole seasons against the original fingerprint references with the record off, and on and left out (`test-subs-off.js`, `test-subs-on.js`) |
| Watched, skipped, unwatched | 128 matches put through the viewer leave their records and the game exactly as the same game never shown (`test-drama.js` part 4); the rules-on reload test passes |
| The first half at half-time | The first half's list is the same under three different half-time decisions and equal to what was stored at half-time (`test-drama.js` part 3) |
| Every consultation ends at the record's decision | The penalty, the red card, the goal standing, the goal disallowed, or no penalty; every confrontation before the record's red card (63 of 63, `test-drama.js` part 5) |
| Nothing invented | The goals, cards and penalties drawn are the record's and no more; the score never moves during a consultation; every appeal, consultation and confrontation of the record drawn and nothing else (229 of 229) |
| Eligibility | Every man of the record on the pitch at its minute (all 608 of a season, rules off; every one rules on); nobody off the pitch takes part; a man sent off takes part in nothing afterwards |
| The switch and the references | `MD.STYLE.db` off: nothing of it drawn and every scene exactly D-a's, every quarter second (`tools/scene-fingerprint.js --no-db` against `tools/reference/scene-d-a.json`, written from `bfdd8cf`); `CFG.DRAMA.on` off gives the D-a engine |

## 5. Decisions I took that you may want to change

1. **The movement test** (section 1.1): the proposed minimum (15% above Stage B on thirty matches, fast runs a chance, and no more than 10% below C1 alone). Not applied until you agree.
2. **What a consultation is about.** I spread John's one in fifteen over the decisions where a linesman would be asked in 1991: penalties given (one in ten), red cards for something behind the referee's back (15% of red cards not a set piece's), appeals turned down after asking (6%), goals disallowed for offside (10%), and, rarely, a goal the defenders protest that stands (one goal in 400).
3. **Set pieces' cards have neither a consultation nor a confrontation**, and a penalty given with a card has no consultation: those are drawn as before, with the card shown with the penalty or free kick. About one red card in ten is a set piece's.
4. **The second yellow** is shown as the red card, as the viewer already did; the commentary and the review say it was a second yellow.
5. **A penalty appeal asked about:** the defender knocks the ball back to his goalkeeper, who holds it while the referee asks (the back pass could be picked up in 1991), and sends it long after. The alternative, a whistle and a dropped ball, stops the game more.
6. **The off-the-ball red card's free kick** is taken where it happened; the ball is knocked there once the card is shown.
7. **Appeals shown:** about a quarter of the appeals waved away are shown (0.08 a match), at the same weight as an offside trap; easy to raise or lower.

## 6. Measured frequencies

`tools/drama-frequency.js`, a whole season (42 weeks, 1,205 matches) from each of three independent seeds with the rules off, and one with them on. "Shown" means inside a highlight window of the match's time map.

| Sample | A consultation | Before a penalty / red card / goal stood / goal disallowed / appeal | Appeals turned down a match | Confrontation in matches with a red card | Shown: appeals / consultations / confrontations | Watching time a match |
|---|---|---|---|---|---|---|
| Seed 1991, rules off | 1 match in 16.7 | 17 / 24 / 9 / 6 / 21 | 0.39 | 81 of 171 (47%) | 0.09 a match / 77 of 77 / 85 of 85 | 98.6 s (+0.6 s) |
| Seed 1992, rules off | 1 match in 11.6 | 38 / 21 / 8 / 9 / 33 | 0.36 | 99 of 184 (54%) | 0.08 / 109 of 109 / 104 of 104 | 97.4 s (+0.6 s) |
| Seed 1993, rules off | 1 match in 13.1 | 24 / 28 / 8 / 8 / 26 | 0.33 | 86 of 193 (45%) | 0.06 / 94 of 94 / 88 of 88 | 98.0 s (+0.6 s) |
| Seed 1994, rules on | 1 match in 12.7 | 29 / 30 / 6 / 7 / 26 | 0.35 | 106 of 192 (55%) | 0.08 / 98 of 98 / 110 of 110 | 102.8 s (+0.7 s) |

Against John's provisional figures (starting estimates, not quotas): a consultation about one match in fifteen, measured one in 13.6 over the three rules-off samples (280 in 3,615); a confrontation in about half the matches with a dismissal, measured 49% (266 of 548). The spread between samples is what three samples of about a hundred give. Not tuned further.

## 7. Tests

New: **`test-drama.js`** (22 checks, an integrated test with everything approved on): the record's frequencies and shape, rules off and on, and every one of a season's entries tied to what it must be (a consultation to the record's own penalty, red card, goal or goal disallowed; a confrontation to an official red card or second yellow, never a set piece's; an appeal to no penalty), by men on the pitch then; its own numbers (D-a's record unchanged by it); the first half at half-time; watched or not; every incident of the record drawn and nothing else (229 of 229); every consultation ending at the record's decision (63 of 63); the score untouched and no card, penalty or goal that is not the record's; the referee with his linesman (nine in ten within 0.25 m of where they meet, 3.0 m apart, the linesman on his line); a confrontation's two men face to face (0.85 m), the referee between them (within 1.03 m in nine of ten), four or more round them; the offence behind the referee's back (the offender at the man, about 1 m); the man down in an appeal where the ball reached him; nobody off the pitch taking part and a man sent off in nothing after; every consultation and confrontation in the highlights; D-b off drawing nothing and each match exactly as without its list.

Changed, each justified in its file and here (none to make room for a feature; each because an older comparison meets D-b's record or moments):

| Suite | Change | Why |
|---|---|---|
| `test-ball.js`, `test-movement.js`, `test-throw.js` | The comparison of an earlier stage's own changes (with that stage off, so Stage D off) is made with D-b off on both sides | D-b moves a card within its own minute to make room for what comes before it, and the kick-off after a protested goal; the isolated tests of earlier stages compare those stages' own work |
| `test-incidents.js` | A goal disallowed after a consultation is pointed to and signalled at the consultation's decision | The decision comes after the consultation; `test-drama.js` holds it |
| `test-highlights.js` | A shot smothered at a forward's feet counts as held | D-b changes which shots the sample holds; it now holds a catch that stage C2d draws as the smother, the ball in the keeper's hands as the check asks |
| `test-penalties.js`, `tools/penalty-check.js` | A penalty given after a consultation follows the consultation's decision; its wait for the kick is counted from then; its foul is found up to twenty seconds before it | The award comes fourteen seconds after the foul; the wait after the award is unchanged |
| `test-match-records.js` | `dramaRows` allowed as the one reader of D-b's record, by name and place; the stored report's size measured without both Stage D lists | The one new reader is for the screens and decides nothing |
| `tools/subs-off-fingerprint.js`, `tools/subs-on-fingerprint.js`, `test-setpieces.js`, `test-subs-migrate.js`, `test-incidents.js` | D-b's list `dr` left out wherever D-a's `os` is | The older references have neither |

**Two cures under D-b's switch**, for defects of earlier stages that D-b's different sequences brought into the regression's samples (with the switch off the viewer is D-a's exactly):

* after a goal disallowed, the goalkeeper now has the time to carry the ball to a free kick far out (a man caught offside from a flick-on, some thirty metres out) before he puts it down; he could be seven metres short of it (`test-matchday.js`);
* a long throw now waits until the centre-backs coming up from deep can be in the box (some 75 m at a run): one was taken eleven seconds after the ball went out with two of them still twenty metres short (`test-throw.js`).

## 8. Regression

The full regression on the final build (`1.8.0-matchday4b`), 62 suites (`test-drama.js` new), from a fresh copy that installs the pinned test tools and builds the game and the preview first:

* **58 pass** in the full run.
* **`test-camera.js`:** the known desktop exception, unchanged: at 1920 by 1080 the ball is in view in 99.3% of frames against 99.5% (every other screen 100%). For D-c. The bookings, celebrations, shots and challenges checks all pass with D-b's moments in them.
* **`test-phase25.js`:** the known stopwatch exception: 478 to 505 ms against its 400 ms line on this machine today (the D-a build measures 514 and 526 ms in the same sitting, so nothing of D-b's). In the full run it also named D-b's two new actions as unknown: its list of actions now has squaring up and the push (a justified addition), and it passes but for the stopwatch.
* **`test-drama.js`** and **`test-goalkeeping.js`** failed in the full run and pass on the final code (22 of 22; 30 of 30), rerun on the same copy after: D-b's switch-off check found the long throw's cure working with no D-b list (the cure is now tied to D-b's list being there, as the other cure is), and the smother is now looked for over sixty matches (section 7).

An earlier full run on the build before its last corrections found the other changes of section 7 (`test-ball.js`, `test-highlights.js`, `test-match-records.js`, `test-penalties.js`, `test-matchday.js`, `test-throw.js`); each passes in the final run. In that earlier run `test-subs-ui.js` failed once and passed run alone (the intermittent kind, `TESTING-BACKLOG.md`). `test-subs-reload.js` and every rules-on and rules-off safeguard pass. With D-b's switch off every scene is D-a's, every quarter second (`tools/scene-fingerprint.js --no-db`).

## 9. The playable preview

* `soccer-manager-91-d-b-preview.html`: the game as it plays, the substitution rules off, Stage D on. Open it from disk on the Galaxy.
* `soccer-manager-91-d-b-subs-preview.html`: the same with the substitution rules on (its saved games kept apart).
* **Developer review:** Home, "Review actions" (this build is a development build). After D-a's four, eight more: **Appeal: a penalty appeal waved away**, **Appeal: asked about, then turned down**, **Referee consults: a penalty given**, **Referee consults: a red card behind his back**, **Referee consults: the goal stands**, **Referee consults: a goal disallowed**, **Confrontation: before a straight red**, **Confrontation: before a second yellow**. "Show one" plays friendlies in a copy of your game until one has it, then shows the seconds around it; a goal that stands after a consultation is in about one friendly in 200, so that one can take a few minutes on the phone. Nothing counts and nothing is saved.
* `d-b-screens.png`: pictures of each moment, drawn by the built game.

## 10. Performance

Measured after the regression, on a quiet machine.

**Setting up the viewer** (`tools/subs-viewer-perf.js`, 24 matches, two runs each way, D-b on against the same build with `--no-db`):

| | D-b on | D-b off (D-a) |
|---|---|---|
| Rules off, the whole match | 443 to 488 ms | 453 to 539 ms |
| Rules on, the first half at half-time | 263 to 328 ms | 251 to 294 ms |
| Rules on, the whole match, for the second half | 562 to 612 ms | 598 to 604 ms |

Inside the machine's run-to-run noise: D-b adds no measurable setup time.

**The phone stand-in** (John's Galaxy size, processor slowed six times), D-b and the D-a build side by side in the same sitting:

| | D-b | D-a (`bfdd8cf`) |
|---|---|---|
| `tools/phone-probe.js`, the game: frames slower than 30 a second | 2.9% (48 frames a second) | 3.4% (48 frames a second) |
| `tools/subs-phone-probe.js`, the preview: first half / second half | 5.3% and 3.2% / 2.5% and 1.4% (two runs) | 3.2% / 2.7% |
| Tap to first picture: first half / second half | 2.8 to 2.9 s / 3.9 to 5.0 s | 2.6 s / 4.1 s |
| Memory | 72 to 99 MB, 85 to 91 MB at the end | 74 to 108 MB, 84 MB at the end |

**A point for John:** both builds are over the 1% limit today, where D-a measured 0.4% yesterday on the same probe. Measured side by side, D-b is no worse than D-a, so this is the test machine running slower today (as the stopwatch also shows), not D-b's cost; but I cannot show the phone limit met today, and it should be watched. Kept with the performance items for Stage Q (Q5, Q6).

**Watching:** about 0.6 s longer a match with D-b (section 6); with D-a, about 1.6 s over Stage S.

## 11. Outstanding and found

* **Known exceptions, unchanged:** the desktop camera at 1920 by 1080 (99.3% against 99.5%; for D-c, as planned), the `test-phase25.js` stopwatch (Stage Q).
* **Intermittent, seen again:** `test-subs-ui.js` failed once in the first D-b run (a button list read before the screen was drawn, on a busy machine) and passed run alone; kept in `TESTING-BACKLOG.md`.
* **Stage Q, unchanged:** Q8 (release-blocking), Q9, Q1, Q2, Q10, Q5 and Q6.
* **D-c** is not started.

## John's message of 10 December 2026

Recorded in his words at the end of `MATCHDAY-STAGE-D-PLAN.md`.
