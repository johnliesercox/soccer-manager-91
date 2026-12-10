# Milestone 4, Stage D, checkpoint D-a: the officials, offsides and goals disallowed

Prepared 9 December 2026 for John's review, answering his message of 14:43 (recorded in his words at the end of `MATCHDAY-STAGE-D-PLAN.md`). **D-a is built and stops here.** D-b is not started. The substitution rules stay switched off in the game; they are on only in the separate preview file.

* **Build:** `1.8.0-matchday4a`, on `milestone-4-matchday`, in the commit that adds this report.
* **Preview:** `soccer-manager-91-d-a-preview.html` (the game as it plays, rules off: `soccer-manager-91.html` as built) and `soccer-manager-91-d-a-subs-preview.html` (the rules on: `PREVIEW=subs python3 build.py`). Files to open from disk on the Galaxy, not deployed and not committed (section 8).
* **Preserved checkpoints:** Stage S closed `20a40d6` (`1.8.0-matchday3r`); the original S-d `cc32e91` (`1.8.0-matchday3q`); S-c `3c8668e`; S-b `5517b6a` and `39c103a`; S-a `d1ad24f`; C2 `b53c081`. Frozen branches untouched.

## 0. John's decision (10 December 2026)

**D-a is approved as complete,** preserved at `83ede8f` (build `1.8.0-matchday4a`) with the report correction `bfdd8cf`. His message is recorded in his words at the end of `MATCHDAY-STAGE-D-PLAN.md`. In short:

* **The movement test:** C1's own check keeps its threshold with Stage D off; for the game with everything on he asked for a stronger safeguard than "still beats Stage B", proposed from a larger sample, and for running with the ball to be measured against the open play there is. Done at the D-b checkpoint (`MATCHDAY-STAGE-D-B.md`, section 1): the larger sample finds no regression, and a minimum is proposed for his approval.
* **Approved as built:** the short OFFSIDE note, the goalkeeper fetching the ball after a goal disallowed, the throw-in signal in D-a, the waved flag left for D-b, and the frequencies as measured (no further tuning). The camera may look at keeping the linesman in view at D-c.
* **Kept for Stage Q:** Q8 (with its exact example, the game state confirmed correct, and release-blocking), Q9 (to tell an offside position as the ball is played from a man merely beyond the line when he receives it), Q1 and Q2, and the thin flag pole at the smaller sizes (Q10, the artwork review).
* **Regression:** the full regression again on the final D-a build, with the final test revisions (the D-b report, section 7.1); the isolated tests of earlier stages and the integrated tests of the whole game both kept.

## 1. In short

* **The engine now keeps the officials' record.** Every match has its offsides and its goals disallowed, each with its minute, the player, the kind of play and (for a goal disallowed) the reason. It is made after everything else in the match is settled, from numbers of its own, so it changes no result, scorer, goal, assist, shot, card, injury, substitution, finance or later week. Watched, skipped and unwatched matches have the same record (section 3).
* **The match viewer draws that record:**
  * **an offside:** the pass, the man caught beyond the second-last defender and the ball as it is played, the linesman's flag up, the referee's whistle and his arm raised for the indirect free kick, the linesman's flag held out to show where, and the free kick taken from where he stood;
  * **the offside trap:** the back line steps up together in the second and a half before the ball is played, leaving him stranded; more often against a side playing a High line;
  * **from five kinds of play:** a through ball, a long ball, a cross, a flick-on, and a free kick knocked long;
  * **a goal disallowed:** the ball in the net, never a goal, for offside (the flag up as he takes part, the whistle as the ball goes in) or, about a quarter of the time, for a foul on the goalkeeper (he comes to claim a cross or a corner, is bundled over as it is headed in, and the referee blows). A prominent "NO GOAL" badge says why, the attackers protest, the defenders are relieved, and the goalkeeper carries the ball out to take the free kick. The scoreboard never moves.
* **Two linesmen** run the touchlines in the traditional diagonal, each covering one half, level with the second-last defender or the ball. They are the locked Blender D2 figure in the referee's colours, with a yellow flag: held down, raised, held out across the pitch, side-stepping and running. They also hold the flag up along the line for a throw-in on their own touchline.
* **The report and The match in figures** have offsides for each side, and a line for each goal disallowed with its minute, the player and the reason. No season totals.
* **Measured on independent samples** (section 5): about 5.1 offsides a match recorded; a goal disallowed in one match in 11.7; 29% of those for a foul on the goalkeeper; the trap in 28% of incidents. Every goal disallowed is shown in the highlights; about 0.3 offsides a match are shown, mostly traps. A match takes about one second longer to watch.
* **Developer review options:** "Review actions" (development builds) now offers an ordinary offside, the offside trap, a goal disallowed for offside and one for a foul on the goalkeeper (section 8).
* **All the safeguards hold** (section 6), rules on and off, including `test-subs-reload`. The full regression on the final build is in section 7.

## 2. What was built

### 2.1 The record (engine)

* `CFG.INCIDENTS`, the Stage D development switch, with the provisional rates. `incidentsOf` makes a match's incidents: offsides by a Poisson number at the side's rate (higher against a High line, lower against a Low one, a little higher for a Direct or attacking side), and goals disallowed at a share of the side's chances on the day. Each in a minute of its own, never a minute with a goal, a card or a set piece; by a man on the pitch then (never the goalkeeper); a foul on the goalkeeper names the other side's goalkeeper. No offside from a corner (law XI); the corner appears only as the play for a foul on the goalkeeper.
* Its own numbers: a seed from the match itself, never the game's random numbers.
* With the substitution rules on, the first half's incidents are settled at half-time with the rest of the first half (stored in the half-time snapshot as `inc`), and the second half's are settled at the end; what is decided at half-time cannot change the first half's.
* Stored in the match record (`m.stats.os`) and the manager's stored report (`os`); read back for the screens by `incidentRows` and `offsidesOf`. Nothing in the engine reads it to decide anything.
* Every Stage D change to `engine.js` is listed in `tools/reference/stage-d-engine-edits.json` (two blocks and four lines); taking them out leaves the engine as Stage S closed it, byte for byte (`legacy/engine.pre-stage-d.js`, from `20a40d6`).

### 2.2 The pictures

* **The timeline** stages each incident in its minute from the record. The side caught offside has the ball; the pass comes from a depth that suits the kind of play; the man caught offside is in his own channel and is given time to get there; the ball is played; the flag goes up as he takes part; the whistle; the free kick to the other side from where he stood, played short. A goal disallowed has its own build-up and goes into the net as an event that is never a goal and spends none of the record's shots.
* **The scene** stands the back four on the line as the ball is played, and keeps everyone else of theirs ahead of it. If the man's run is short, the line steps up to him rather than leaving him level, and he keeps beyond the deepest of them as they are. The line is never behind the ball (so a flick-on is beyond nobody). Then the protests, the referee's whistle and raised arm, and for a goal disallowed the goalkeeper carrying the ball out to take the free kick.
* **The linesmen** are worked out a quarter of a second at a time, as far as the viewer asks: level with the second-last defender of the side defending their half, or the ball when it is nearer the goal line, at no more than nine metres a second, never past halfway, standing still from the moment the ball is played until they have signalled.
* **The camera** keeps the man caught offside and the nearest defender on the line in view as the ball is played, the linesman once his flag is up, and the referee after a foul on the goalkeeper, wherever they fit.
* **The commentary, the log and the badges:** "The flag is up: X is offside. Free kick to Y." in the commentary and a short "OFFSIDE" note over the picture as the referee blows (the linesman who flags may be on the far touchline, out of a phone's close picture: section 4); "NO GOAL / OFFSIDE" or "NO GOAL / FOUL ON THE GOALKEEPER" over the picture for nearly five seconds; a dim "Offside" line and a marked "NO GOAL" line in the match log; the whistle and the crowd's groan when sound is on.
* **The highlights:** every goal disallowed is shown, from its build-up to the free kick. Offsides are now and then picked as a highlight: a trap scores as highly as a shot wide, an ordinary offside a little lower, and the usual variety rule applies.

### 2.3 The art (the locked Blender D2 model)

* Six new poses, 22 frames, 176 pictures a size: the referee's raised arm (`armup`), and the linesman's flag held down (`flagidle`), raised (`flagup`), held out across the pitch high, level or low (`flagpoint`), side-stepping (`flagside`, four frames) and running (`flagrun`, the library's own twelve-frame stride). Drawn for the referee's figure only.
* Made with the library's own workflow, under the lock `58a929fcc820`: the four locked scripts are unchanged. The one new thing, the flag, is added by a wrapper (`tools/blender-library/officials_figure.py`); the officials are rendered with the settings of `render.sh` (`render-officials.sh`) and added to the sheets by `add_sheets.py`, which checks that all 8,256 existing pictures a size are kept pixel for pixel. Full detail in `BLENDER-LIBRARY.md`.
* The sheets grow by about 2% (the 24-pixel sheet from 3.47 to 3.55 MB).
* Two points to know (also in `BLENDER-LIBRARY.md`): rendering the lock's five reference rows again here, four came out identical and the standing row differed by one pixel in eight pictures, which is the renderer's sampling noise, not a change; and at the two smaller sizes the thin pole drops out in 25 pictures, so the flag shows as a separate piece beside the hand.

## 3. The record and the safeguards

| Safeguard | How it is held |
|---|---|
| The record uses its own numbers and changes nothing else | A game with the record and the same game without it are the same game in every week (results, scorers, goals, assists, shots, cards, injuries, substitutions, finances, every later week), rules off and on, 30 weeks each (`test-incidents.js`, part 2); and over whole seasons against the original fingerprint references (`test-subs-off.js`, `test-subs-on.js`, both with the record switched off and with it on and left out of the hash) |
| Watched, skipped and unwatched matches are the same | 128 matches put through the viewer leave their records and the game exactly as the same game never shown (`test-incidents.js`, part 4); the rules-on half-time reloads still pass (`test-subs-reload.js`) |
| The first half is settled at half-time | 81 first-half incidents in 30 matches are the same under three different half-time decisions, and equal to what was stored at half-time (`test-incidents.js`, part 3) |
| The development switch and the original references | `MD.STYLE.d` off (or any earlier stage switched off) draws no incident and no linesmen; with it off every scene is S-c's, every quarter second (`test-subs-viewer.js` part 7); `CFG.INCIDENTS.on` off gives the engine the references were written from |
| The score never moves | Every goal drawn is the record's and no goal disallowed is a goal or shares a move with a shot, over 2,000 matches with the rules off and 2,000 with them on (`tools/incident-score-check.js`, section 5); the scoreboard counts goals only and is sampled before and after every incident (`test-incidents.js`) |
| Everything drawn is in the record | Every incident of the record drawn and nothing else, 1,205 in 224 matches pictured (`test-incidents.js`) and over the 4,000 matches above |

## 4. Decisions I took that you may want to change

1. **The linesman on the far touchline.** In the diagonal system half the offsides are flagged by the linesman across the pitch. The camera keeps him in view when it can, and on a desktop or a phone on its sideways or wider camera it usually can; on a phone held upright with the close camera he is often out of the picture. So the decision is also said by a short "OFFSIDE" note over the picture as the referee blows (about three seconds), as well as the commentary. If you prefer, the note can go, or the flagging linesman could be kept in view by widening the camera for that moment.
2. **After a goal disallowed the goalkeeper fetches the ball.** Once the protests are over he takes it out of the net in his hands, carries it to where the free kick is taken and puts it down (a ball in his hands is out of play, as a thrower's is); then he takes the free kick: from his six-yard area for a foul, or from where the man was caught for offside. A cut, as after a goal, was the other choice; I did not take it because a cut puts every man back in his kick-off position.
3. **The foul on the goalkeeper** is drawn as a charge in his goal area as he comes for a cross or a corner (in the laws of 1990/91 charging the goalkeeper in his goal area is an indirect free kick), and he goes down and gets up. It is never a card, an injury or a statistic.
4. **Throw-ins.** The plan listed the flag "held out for a throw"; the linesman now holds it up along the line, the way the throw goes, for a throw-in on his own touchline in his own half (the referee gives the others). The flag "waved for a foul the referee did not see" belongs with the referee consulting his linesman, so I have left it for D-b.
5. **How often offsides are shown:** about 0.3 a match, mostly traps, so the trap is seen in most matches' highlights while ordinary offsides are mostly in the fast-forward and the log. This is easy to raise or lower.
6. **A test I changed by judgement** (section 6, `test-movement.js`): the check that C1 makes men run with the ball more than at Stage B now counts C1's own matches (Stage D off) and, separately, requires the same matches with Stage D on to still beat Stage B. With Stage D on, the fast runs in that five-match sample are 293 against Stage B's 252 (the check asked for 302 or more): Stage D's own scripted moves take the place of some open play. Over 30 matches the difference is between 1% and 9%. I would like your agreement to this change; the alternative is to give the build-ups to offsides more running with the ball.

## 5. Measured frequencies

`tools/incident-frequency.js`, a whole season (42 weeks, 1,205 matches) from each of three independent seeds with the rules off, and one with them on. "Shown" means inside a highlight window of the match's time map at the moment the referee blows.

| Sample | Offsides a match (range) | Goal disallowed | For a foul on the keeper | Trap | Offsides shown a match | Goals disallowed shown | Watching time a match |
|---|---|---|---|---|---|---|---|
| Seed 1991, rules off | 5.06 (0 to 15) | 1 match in 11.9 (103) | 34% | 29% | 0.28 (6%) | 103 of 103 | 97.9 s (+1.0 s) |
| Seed 1992, rules off | 5.11 (0 to 15) | 1 match in 13.1 (97) | 24% | 28% | 0.26 (5%) | 97 of 97 | 96.6 s (+1.0 s) |
| Seed 1993, rules off | 5.18 (0 to 15) | 1 match in 10.5 (119) | 29% | 28% | 0.26 (5%) | 119 of 119 | 97.4 s (+1.2 s) |
| Seed 1994, rules on | 5.19 (0 to 14) | 1 match in 11.7 (107) | 30% | 27% | 0.36 (7%) | 107 of 107 | 102.1 s (+1.2 s) |

Against your provisional guides (not quotas): offsides 4 to 6 a match, met; a goal disallowed about one match in twelve, met (one in 11.7 over the four samples); about a quarter for a foul on the goalkeeper, measured 29% (126 of 426; the setting is 25%, and the difference is within what four samples of about a hundred give, so I have not tuned it). Against a High line a side is caught offside more often than against a deep one, and nothing else of the match depends on it.

The acceptance check of the plan: `tools/incident-score-check.js` over 2,000 matches with the rules off and 2,000 with them on found every goal drawn to be the record's, no goal disallowed counted, and every incident of the record drawn and nothing else (figures in section 7).

## 6. Tests

New: **`test-incidents.js`** (33 checks): the record's frequencies and shape, rules off and on; its own numbers; the first half; watched or not; every incident drawn and nothing else; the score; no shot spent; the offside line as the ball is played on every drawn offside (1,200: median 2.65 m beyond the second-last defender, the least 0.44 m, all beyond the ball, all in the opponents' half); the trap stepping up (320 of 320); the linesman level with the line as the ball is played (median 0, 90% within 0.2 m, the worst 1.2 m); the right linesman flagging; the linesmen on their touchlines and in their halves all match; the throw-in flag (2,171 of 2,171); the free kick from where he stood; a goal disallowed in the net, the whistle, the indirect signal, the goalkeeper down and up; and Stage D off drawing nothing.

Changed, each justified in the file and here (none to make room for a feature; each because an older comparison now meets Stage D's record or pictures):

| Suite | Change | Why |
|---|---|---|
| `test-subs-off.js`, `test-subs-on.js` | Compare the original references with the record switched off, and with it on and left out of the hash | The saved game's reports now carry the record; both comparisons must hold, and do |
| `test-presentation-only.js` | Take Stage D's listed changes out first, then the Stage S check runs on what is left; `pixelart.js` named as changed by Stage D (it draws the linesmen) | The same three-way safeguard as Stage S, for Stage D |
| `test-setpieces.js`, `test-extra-time-goals.js`, `test-free-agent-counters.js` | The comparisons with older engines leave the record out, or load the engine with it switched off | As stage B1 did for its own record |
| `test-match-records.js` | `incidentRows` allowed as the one reader of the record, by name and place; the stored report's size measured without the record, and the record's own size limited | The one new reader is for the screens and decides nothing |
| `test-match-reports-ui.js` | Expects the Offsides bar after shots on target | New in the report |
| `test-subs-viewer.js` | Part 7 compares with S-c with Stage D off | The development switch; Stage D adds pictures |
| `test-ball.js`, `test-throw.js`, `test-movement.js`, `test-finish.js`, `test-goalkeeping.js` | With an earlier stage switched off, Stage D (built on it) is off too; comparisons of a stage's own changes are made with Stage D off on both sides; `test-movement.js` as in section 4 | The earlier stages' viewers are as they were |
| `test-deadball.js` | The free kick after a goal disallowed is a restart | A new restart |
| `test-subs-migrate.js`, `test-style.js` | The comparison with the S-b closing build leaves the record out; the 1.7.1 comparison, made with stage B2 off, has Stage D off with it (the presentation's record included) | Older builds have neither |
| `test-highlights.js` | A goal disallowed ends in the net as a goal does; a woodwork shot from a diving header is looked at once the shooter is up | Stage D changes which shots the sample holds, and it now holds one the old timing could not see |
| `test-blender-library.js` | The officials' poses are whole for the referee's figure; players' poses still for every figure | The officials are not players |

References updated with the art: `tools/reference/blender-library-sheets.json` and `blender-library-audit.json`; `tools/visual-rnd/stage-r/joints-r.json` gained the officials' poses (every existing pose unchanged, checked).

One cure under Stage D's switch: a shot from within three and a half metres of the goal line could be blocked less than half a metre out, which the highlights rules do not allow; it turned up in Stage D's matches, so with Stage D on the block is at least 0.6 m out (with it off the viewer is unchanged).

## 7. Regression

The full regression on the final build (`1.8.0-matchday4a`), 61 suites, from a fresh copy that builds the game and the preview first:

* **59 pass.**
* **`test-camera.js`:** the known desktop exception, unchanged: at 1920 by 1080 the ball is in view in 99.3% of frames against 99.5% (every other screen 100%). For D-c.
* **`test-phase25.js`:** the known stopwatch exception: the scene build measured 516 ms against its 400 ms line on this machine (Stage Q; `TESTING-BACKLOG.md`, section 3).
* **`test-throw.js`** failed once in that run for a reason of the same kind as `test-ball.js` (its comparison with stage C2 switched off met Stage D's own moments); its check was changed in the same way (section 6) and it passes (22 of 22). Nothing in the build changed.

`test-subs-reload.js` and every rules-on and rules-off safeguard pass. `tools/incident-score-check.js`: 2,000 matches with the rules off (5,551 goals drawn, each the record's; 10,303 incidents recorded and drawn, 168 goals disallowed, none a goal) and 2,000 with them on (5,441 goals; 10,503 incidents; 174 goals disallowed, none a goal): no problems.

## 8. The playable preview

* `soccer-manager-91-d-a-preview.html`: the game as it plays, the substitution rules off, Stage D on. Open it from disk on the Galaxy.
* `soccer-manager-91-d-a-subs-preview.html`: the same with the substitution rules on (its saved games kept apart), for the first half settled at half-time.
* **Developer review:** Home, "Review actions" (a development build only; this build is one). At the end of the list: **Offside: an ordinary offside**, **Offside: the offside trap**, **No goal: offside**, **No goal: a foul on the goalkeeper**. "Show one" plays friendlies in a copy of your game until one has it (a foul on the goalkeeper is in about one friendly in forty, so it can take a minute on the phone), then shows the seconds around it. Nothing counts and nothing is saved.

## 9. Performance

Measured after the regression, on a quiet machine (which runs slower today than at S-d: S-d measured 417 ms for the first line).

**Setting up the viewer** (`tools/subs-viewer-perf.js`, 24 matches, medians of two runs each way, Stage D on against the same build with `--no-d`):

| | Stage D on | Stage D off |
|---|---|---|
| Rules off, the whole match | 413 to 486 ms | 504 to 523 ms |
| Rules on, the first half at half-time | 254 to 285 ms | 262 to 320 ms |
| Rules on, the whole match, for the second half | 511 to 592 ms | 523 to 561 ms |

The difference is inside the machine's run-to-run noise: Stage D adds no measurable setup time. The linesmen are worked out only as far as the viewer asks (about 23,000 numbers for a whole match, some 0.4 MB); the trajectories are the same size.

**The phone stand-in** (John's Galaxy size, processor slowed six times):

* `tools/phone-probe.js`, the game (rules off): 58.2 frames a second, 0.4% of frames slower than 30 a second (the limit is 1%).
* `tools/subs-phone-probe.js`, the preview (rules on): first half 58.7 frames a second, 0.3% slow, 2.0 s from the tap to the first picture; second half 52.7 frames a second, 0.4% slow, 3.3 s to the first picture (with the known hold at the start of a half, Q6). Memory 75 to 94 MB, back to 85 MB at the end. Within S-d's figures.

**Watching:** a match takes about one second longer to watch with Stage D (97 s against 96 s, about 1%; section 5).

## 10. Outstanding and found

* **Known exceptions, unchanged:** the desktop camera at 1920 by 1080 keeps the ball in view in 99.3% of frames against 99.5% (cured at D-c, as planned); the `test-phase25.js` stopwatch (Stage Q).
* **Found, not changed (it was there before Stage D):** in open play about one pass in 1,500 reaches a man drawn beyond the second-last defender with nothing given (about half a match in the sample; the same with Stage D off). Stage D does not touch open play's positions; it could be looked at in Stage Q.
* **Found, not changed (it was there at the Stage S close):** with the substitution rules on, the viewer could not build one match in about 1,200 (the first match of the second season in one sample: a man missing from the side in the first half's picture). In the preview the viewer falls back to the result, as it does for any match it cannot build; the game, with the rules off, is not affected. For the Stage Q backlog.
* **D-b and D-c** are not started.

## John's message of 9 December 2026, 14:43

Recorded in his words at the end of `MATCHDAY-STAGE-D-PLAN.md`.
