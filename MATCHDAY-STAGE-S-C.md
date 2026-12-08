# Milestone 4, Stage S, checkpoint S-c: the week in two steps, the screens and the saved game

**S-c was approved and closed by John on 8 December 2026 at 20:37** (his message is at the end): commit `3c8668e`, build `1.8.0-matchday3p`, on `milestone-4-matchday`, preserved as the approved S-c checkpoint. He asked for two small things, neither to delay S-d: the players above the first-half events on the half-time screen (done at the start of S-d), and the reload point of section 10 kept in the Stage Q backlog (Q7). S-d is authorised; Stage D and Stage Q are not.

Prepared 8 December 2026 for John's review, answering his message of 15:17 (recorded in his words at the end of this report). **S-c was built and stopped here.** S-d, Stage D and Stage Q are not started. The substitution rules stay switched off in the game; they are on only in a separate preview file. Nothing is merged, deployed or tagged.

* **Build:** `1.8.0-matchday3p`, on `milestone-4-matchday`, in the commit that adds this report.
* **Preview:** `soccer-manager-91-subs-preview.html`, made by `PREVIEW=subs python3 build.py`. It is a file to open from disk, not deployed and not committed (section 8).
* **Preserved checkpoints:**
  * S-b closed: `5517b6a`, build `1.8.0-matchday3o`;
  * the original S-b checkpoint: `39c103a` (`1.8.0-matchday3n`);
  * S-a: `d1ad24f`;
  * the C2 visual checkpoint: `b53c081` (`1.8.0-matchday3l`).

## 1. In short

* **The week is played in two steps** when the rules are on.
  * **Step 1:** every first half of the round is played. The computer managers then decide at half-time.
  * **Half-time:** each human manager reviews his own match and seals his decisions. In hot-seat, each does this behind his own pass screen.
  * **Step 2:** the second halves, extra time and penalties are played, then everything that has always followed the matches, once.
  * **Weeks with a domestic and a European round** run through both steps twice, then close once.
* **On the Squad screen,** the manager can:
  * name his two substitutes, or leave them to his assistant;
  * plan up to two changes, each read back as a sentence ("70': Evans for McCarthy, if we are losing. If not, the change is not made.");
  * choose injury cover;
  * choose when the half-time review appears: every match, only when something needs him, or never.
* **The half-time screen** shows:
  * the score and the first half's goals, cards, injuries and changes;
  * each man's condition, first-half rating, bookings, knocks and whether he is out of position;
  * the bench and the changes left;
  * the planned second-half changes;
  * of the opponent, only what the crowd can see.
  * **"Keep the team" is one tap.** "Make changes" opens substitutions, the shape, the match plan and the planned changes, on the same screen.
* **Saved games:**
  * Format 5 is written only when the rules are on; the game as it ships still saves format 4.
  * A game can be saved and reopened before kick-off, at a pending half-time, or after full time, and nothing already played is played again.
  * An earlier save is upgraded with the rules starting from its next season. A checked copy of the old save is kept first, and if the copy cannot be made, the old save is not touched.
* **Tests:** four new suites, plus the rules-on fingerprints (section 6). The full regression is in section 7.
* **Two defects found and fixed** on the way (section 4). One is the half-time fairness point I flagged at the start. Its effect on the balance is within a tenth of a point (section 5).

## 2. The week in two steps (plan section 7.1)

* **Step 1** (`subsWeekStart`) plays the first half of every match in the round, from numbers that belong to each match.
  * The computer managers decide from their half-time view.
  * Each human manager's decision is left pending, unless his setting says otherwise.
  * Nothing that lasts is touched: no money, statistic, record, fitness, injury or ban.
* **Holding the round:** between the steps the round is held in the saved game (`state.weekStep`) in plain form: each match part-played, and each decision as it is sealed.
  * Step 2 always works from that form, whether or not the game was saved in between, so there is one way through the week.
* **Sealing a decision** (`subsWeekDecide`):
  * The decision is first tried on a copy of the match. If any part of it is not allowed, nothing is sealed.
  * Once sealed, it cannot be changed, and it cannot be made by another manager.
* **Step 2** (`subsWeekContinue`) starts only when every decision is sealed.
  * It plays the second halves and then runs the week's existing code, in the same order as before.
  * The week was split into pieces that both paths share (`weekOpen`, `weekFixtures`, `weekRound`, `euroFixtures`, `playEuroWeek`, `weekClose`), so the rules-off week is the same code in the same order. Its fingerprints are identical.
* **Played straight through, the same results as before.** With every human keeping his team, the two-step week was first checked against the S-b closing engine over two whole seasons of three games, with both sides deciding at half-time in turn as that engine had them. Every week was identical. Section 4.1 says why the order then changed.
* **Weeks with two rounds:**
  * The domestic round goes through both steps.
  * Then the European round goes through its own two steps, starting from the players' state after the domestic round (fitness spent, injuries, bans).
  * Then the week closes once.
  * A manager with both matches has two half-time reviews that week.

## 3. The screens (plan sections 5 and 6)

Pictures from a known game, on a 360-pixel phone and a 1280-pixel desktop: `tools/subs-shots.js`. On every one of these screens, nothing is wider than the screen.

* **Squad screen, Substitutes card** (only with the rules on):
  * **The bench.** The assistant's two by default; "Choose" lists the fit players outside the eleven, and the same two sit on the bench in Europe.
  * **Planned changes.** "Plan a change" is a few taps: who comes off, who comes on, when (55' to 85', or "as soon as something happens"), and on what condition (whatever the score, winning, level, losing, he is tired, he has been booked). A change that can no longer happen says so in red, for example when the man is no longer in the eleven.
  * **Injury cover.** The best substitute on, or play on a man short. An injured keeper is always covered.
  * **The half-time setting.** Every match (the default), when needed, or never.
  * **Before an upgraded game's rules start,** the card says from which season they apply.
* **Half-time.** One screen. On a phone the eleven sit under the score and the first half's events, so after an eventful first half they take a short scroll. The plan aimed at no scrolling for the eleven; moving them above the events is a one-line change if John prefers it.
  * The opponent shows only his named substitutes, in a fixed order so that the order reveals nothing. There is no fitness, tactics or plans for him (decision 6).
  * "Keep the team" seals no change.
  * With changes made, the button reads "Confirm and play on".
  * A shape or plan chosen at half-time is for that match only; the club's own formation and plan are untouched (tested).
* **Hot-seat.** The game's own pass screen, saying "Half-time. Pass the phone over for the half-time team talk", then that manager's screen. The hand-over is the turn's own, so the manager at the controls still changes in only the two places the navigation suite holds, each clearing the last manager's menus.
  * Two human managers in the same match decide one after the other, each in private.
  * The second manager's screen is exactly the same, character for character, whether the first kept his team or changed it.
  * The first manager's planned changes never appear on the second manager's screens (tested).
* **Full time.** The result screen lists each side's changes, for example "half-time Evans for Fletcher, 78' Smith for Lomax (injury)".
  * **Watching is not offered yet for matches with substitutions.** The viewer would draw them at kick-off as they stand, and drawing changes and injuries as they happen is S-d's work. Matchday says so and offers the full-time result instead.
* **Taps a week**, playing three weeks of the same game through the screens with every manager keeping his team:

| Managers | Rules off | Rules on | Added |
|---|---|---|---|
| One | 4 | 5 | +1 (Keep the team) |
| Two | 11 | 15 | +4 (each: the pass screen and Keep the team) |
| Four | 21 | 29 | +8 |

With the half-time setting on "never" the week adds nothing. With "when needed" it adds taps only when something needs the manager.

## 4. Defects found and fixed during S-c

### 4.1 Half-time decisions taken in turn (equal treatment)

* **What was wrong.** In the S-b engine, the home side's half-time decision was applied before the away side's computer manager looked at the match. So that manager could see the home side's half-time substitutions and new shape before deciding (in its weighing of the second half, through the men the other side had on the pitch).
  * A human manager could never see that, because his decisions are sealed.
* **The fix.** Both sides now decide from the match as it stood at the end of the first half, before either decision is applied. This applies in the week and in the single-match function the tools use (`playMatchSubs`).
* **Its effect.** It changes rules-on results from the first weeks of a season, in matches where a computer side made a half-time change. The new rules-on fingerprints are `tools/reference/subs-on-fingerprint.json`; the S-b closing engine's are kept beside them as `subs-on-fingerprint-3o.json`. Section 5 has the balance.

### 4.2 Minutes played not reset at the end of a season (S-a)

* **What was wrong.** Season statistics reset a player's minutes only if he had ever come on as a substitute. A player who only ever started carried his minutes into the next season.
* **The fix.** They are now reset for every player who has any.
* With the rules off there are no minutes, so nothing changes there.

## 5. The balance after 4.1 (no other change)

Same samples as the S-b closeout: main sample seeds 7000 to 7099 and independent sample from 1000, each 100 games of two seasons.

| | Approved baseline (S-b closed) | S-c | Independent: S-b closed | Independent: S-c |
|---|---|---|---|---|
| Goals a match | 2.667 | 2.666 | 2.662 | 2.659 |
| Home / draw / away | 49.0 / 22.5 / 28.5% | 49.0 / 22.6 / 28.4% | 49.0 / 22.7 / 28.3% | 49.0 / 22.7 / 28.3% |
| Injuries a match | 0.569 | 0.570 | 0.570 | 0.571 |
| Changes a side (none) | 0.98 (23.8%) | 0.97 (23.8%) | 0.97 (24.0%) | 0.97 (24.0%) |
| One-goal lead at 75 held to a win | 85.9% | 85.7% | 85.8% | 85.8% |

Every figure is within a tenth of a point of the approved baseline. Nothing was adjusted.

## 6. Tests

**New suites:**

* `test-subs-save.js` (23 checks). Two careers are played three ways with the same human half-time decisions (a fixed rule that changes tired men, attacks when behind and plans a second-half change):
  * The two careers:
    * one manager at the biggest club over two seasons, with Europe;
    * four managers in Division 4 over a season, meeting each other.
  * The three ways:
    * straight through;
    * saved and reloaded after the first halves, after every decision, at every European half-time and at every full time;
    * with every second step failing part way through (an error thrown in the middle of the round, in a separate copy of the engine as a page failure would be), then run again from the save.
  * **All three games are the same after every week:** every result, balance, statistic, record and news item.
  * The runs covered:
    * 220 half-time decisions, 205 of them with a change;
    * 8 European half-times in weeks that also had a domestic round;
    * 14 matches between two human managers;
    * 45 ties settled in extra time and 45 on penalties;
    * a season ending and the next beginning.
  * It also checks:
    * starting a week again returns the same first halves;
    * the second step does not start while a decision is pending;
    * continuing a closed week does nothing;
    * one gate receipt for a home match;
    * a manager's half-time view is unchanged by the other manager's sealed decision;
    * a manager cannot make or change another's decision;
    * a change that is not allowed seals nothing;
    * the sealed decision is what the second half played;
    * the first half in the record is the one the managers saw.
* `test-subs-migrate.js` (43 checks). Saves from seven earlier builds: 1.0.4, 1.7.1 (the live game, 1.7.0 with the hair fix), 1.8.0, milestones 2 and 3, milestone 4 before Stage S, and the S-b closing build. Each is made by that build's own engine (kept in `legacy/`) at mid-season and loaded here with the rules on. For each save:
  * it becomes format 5 with the rules from its next season, and nothing else changes;
  * the rest of the season plays exactly as it does with the rules off;
  * the next season begins with the rules on, and every manager is told once;
  * its first three weeks are played under the rules.
  * **A save from the S-b closing build plays out its season exactly as that build itself does.**
  * (The rules-off game cannot play an older build's season exactly as that build did, since later milestones changed the game; what is checked is that the upgrade itself changes nothing.)
* `test-subs-ui.js` (40 checks). Through the built game:
  * the game as it ships shows nothing new;
  * the preview's card, half-time screen, Keep the team, a change and new shape played as sealed, the full-time changes, and "never";
  * closing and reopening the page with a half-time decision waiting goes back to the same screen, word for word, with nothing played again;
  * hot-seat privacy (section 3);
  * an earlier save: the copy kept and checked against the original. A browser that refuses the copy leaves the old save exactly as it was, and every screen says the game is not being saved;
  * the taps a week.
* `test-subs-on.js`: the rules-on fingerprints (three games, two seasons), held from S-c on.

**Existing suites and safeguards:**

* `test-subs-off.js`: the rules-off fingerprints are identical.
* `test-subs-engine.js`, `test-subs-ai.js`, `test-match-records.js`: unchanged and passing.
* `test-presentation-only.js`: unchanged. Its list of Stage S engine changes outside the two Stage S blocks is regenerated by `tools/stage-s-edits.py`, now 25 stretches for the week's reorganisation, the save format and the season reset.
  * The tool now lists nearby changes together, with enough unchanged lines around each to be found in one place only.
  * It checks that taking them out in order gives back the engine before Stage S to the letter.
* No existing test was changed.

## 7. Regression

All 58 suites (54 before S-c and the four new ones), run on the S-c build in a clean copy installed with `npm ci`, with the substitution rules off in the game:

* **56 pass.** These include:
  * `test-subs-off.js`: the rules-off fingerprints are identical;
  * `test-subs-on.js`, `test-subs-save.js` (23 checks), `test-subs-migrate.js` (43), `test-subs-ui.js` (40);
  * `test-subs-engine.js` (26) and `test-subs-ai.js` (13);
  * `test-presentation-only.js`, `test-match-records.js`, `test-navigation.js`, `test-save-safeguard.js`, and every other suite.
* **`test-camera.js`:** the known 1920 desktop exception, scheduled for Stage D. Unchanged.
* **`test-phase25.js`, the outstanding performance exception:**
  * In the run it read 423 ms against its 400 ms limit.
  * Run alone, alternating with the C2 checkpoint `b53c081` on the same machine: 423 and 432 ms for S-c, 430 and 436 ms for `b53c081`.
  * The threshold and the test are unchanged (Stage Q, Q5).

A first full run found one thing: `test-navigation.js` holds that the manager at the controls changes in only two places in the interface, each clearing the last manager's menus, and the first version of the half-time hand-over had added two more. The hand-over now goes through the turn's own (section 3), the suite passes unchanged, and the whole regression was run again on the corrected build. The figures above are from that second run.

## 8. The playable preview

**What it is.** The S-c build with the substitution rules on, in one file: `soccer-manager-91-subs-preview.html`.
* Its saved games are kept apart from the game's.
* It sends nothing anywhere: no usage counts and no ladder.
* It does not install as an app.
* The title screen says it is a preview.

**How to open it.**
* **Desktop:** download the file and open it in Chrome (double-click it, or drag it into a Chrome window).
* **Phone:** save it to the phone and open it from the Files app in Chrome, as with earlier previews.
* A tablet or desktop is easier for a first look; the screens are the same on a phone.

**What to try.**
1. **A new game** has the rules from the first match. On the Squad screen, look at the Substitutes card:
   * leave the assistant's two substitutes or choose your own;
   * plan a change ("Plan a change");
   * try the injury cover and half-time settings.
2. **Play a week.** It stops at half-time:
   * look at the screen, then "Keep the team";
   * the next week, use "Make changes": take a man off (tap him, then a substitute), change the shape or the plan, cancel or add a planned change, then "Confirm and play on";
   * the full-time result lists the changes.
3. **Close the page at half-time** and open it again: "Continue current game" goes back to the same half-time.
4. **Hot-seat:** start a game with two or more managers. At half-time each manager gets his own pass screen. Managers who start in Division 4 meet in the league during the season.
5. **An existing career:**
   * In the real game, go to Saved games and export your game to a file.
   * In the preview, choose "Load a game from a file". A copy of the game as it was appears in Saved games ("Before substitutions, season N week W").
   * The rest of the season plays as before. The rules start with the next season, and the news says so.
6. **A week with a European match** has two half-time reviews.

**Not in this preview (S-d):**
* watching a match played with substitutions (the full-time result is shown instead);
* watching the first half before the half-time screen;
* the substitution and injury moments in the pictures and commentary;
* the match report's changes and the season statistics' substitute appearances.

## 9. Performance (John's section 6)

All on the test machine. The page figures are in Chrome, with a phone emulated by slowing the processor four times.

| | One manager | Two | Four |
|---|---|---|---|
| A week, rules off (engine) | 13 ms | 7 ms | 6 ms |
| A week, rules on, S-b closing engine (one step) | 88 ms | 81 ms | 62 ms |
| A week, rules on, S-c (both steps) | 120 ms | 100 ms | 107 ms |
| ... step 1 / step 2 | 71 / 46 ms | 55 / 41 ms | 56 / 40 ms |
| A week with a European round, S-c | 188 ms | 180 ms | 158 ms |
| Saved game before kick-off (packed as stored) | 754 KB (118 KB) | 782 KB (123 KB) | 845 KB (132 KB) |
| Saved game at half-time (packed) | 1,001 KB (148 KB) | 1,029 KB (152 KB) | 1,092 KB (162 KB) |
| Writing / reading it at half-time | 10 / 10 ms | 10 / 9 ms | 11 / 11 ms |

* **In the page,** a typical week (medians):
  * desktop: Play to the half-time screen 115 ms, Keep the team to matchday 173 ms;
  * emulated phone: 349 ms and 579 ms.
  * (`tools/subs-perf.js`, `tools/subs-perf-page.js`.)
* **The two steps add about 25 to 45 ms a week** to the rules-on engine. That is mostly the cost of holding the round in saveable form and reading it back.
* **The saved game is about a third larger while a half-time is waiting** (about 30 KB more as stored). It is back to its usual size when the week closes.
* **None of this is an obstacle,** so nothing has been optimised, as John asked. The figures go to Stage Q item Q6 to be watched through S-d.

## 10. Outstanding

* **Exceptions:**
  * the desktop camera, scheduled for Stage D;
  * the `test-phase25.js` stopwatch, an outstanding performance exception with its threshold unchanged (Stage Q, Q5).
* **For S-d:** the match viewer for matches with substitutions, the first half watched before half-time, and the substitution and injury moments.
* **Not done:** the plan's alternative of each manager watching the first half in turn is not built, because decision 10 chose shared viewing and watching is S-d's.
* **Reloading at half-time:** the second half of each match is drawn from that match's own numbers, so reloading at half-time cannot change how the football goes. The crowd figure, and the money and weekly events that follow from the game's own random numbers, can still differ after a reload, as they always could when a game was reloaded.

---

## John's message of 8 December 2026, 15:17 (S-b approved and closed; S-c authorised), in his words

Thanks for completing the S-b closeout and providing the updated documentation.

I've reviewed the final measurements, regression results and Stage Q backlog, and I'm happy to formally approve S-b as complete.

### 1. S-b – Approved and closed

Please preserve the following as the approved S-b closing checkpoint:

- Commit: `5517b6a`
- Build: `1.8.0-matchday3o`
- Branch: `milestone-4-matchday`

I'm satisfied that the final implementation reproduces the approved balance findings and that the rules-off fingerprints remain identical.

I'm also happy with the documented amendment to `test-subs-engine.js`. This is a legitimate change to reflect an explicitly approved change in functionality, rather than a relaxation of an existing safeguard.

The two outstanding regression exceptions remain accepted for now, with the desktop camera exception scheduled for Stage D and the match setup performance exception retained in Stage Q.

Please retain all previous checkpoints.

I consider the underlying match engine and gameplay balance work complete for this stage. I don't want to reopen these areas unless subsequent development or actual playtesting identifies a genuine issue.

### 2. S-c – Authorised

Please proceed with S-c in accordance with the existing agreed development plan.

I'm particularly looking forward to experiencing the new functionality through actual gameplay rather than continuing to assess the engine primarily through statistical measurements.

The key objectives remain:

- The half-time management interface.
- Human substitution and tactical decisions.
- Management of planned substitutions.
- Processing the week in two steps.
- Saved-game migration and persistence.
- Multiple human managers and hot-seat functionality.

### 3. Half-time user experience

I want half-time to feel like a genuine managerial opportunity.

The manager should be able to understand the match situation, assess player condition, injuries, knocks and bookings, review the relevant match information, and make informed decisions about substitutions and tactics.

However, I don't want the interface to become unnecessarily complicated or slow down the natural flow of the game.

A manager who is happy with the way their team is performing should be able to continue without making any changes.

Please keep the interface clear, intuitive and consistent with the existing game, including on mobile devices.

There is no need to undertake a wider redesign of the management interface at this stage.

### 4. Safeguards and game integrity

Please retain all existing safeguards, with particular attention to:

- Immutable first-half records.
- No knowledge of future match events.
- Second-half simulation taking place only after the relevant managerial decisions have been confirmed.
- Equivalent treatment of human and computer decisions.
- Correct substitution eligibility and playing time.
- Correct handling of fatigue, injuries, dismissals and bookings.
- Accurate match records, player statistics and competition progression.
- Identical rules-off fingerprints.

Please ensure that processing a match in two halves cannot result in duplicated or missing statistics, results, injuries, financial transactions or other career progression events.

### 5. Saved games and hot-seat

This is an area where I would like particularly thorough testing.

Please cover:

- Migration of existing saved games.
- Saving and loading before kick-off, at half-time and after full-time.
- Closing and reopening the game during a pending half-time decision.
- Multiple human managers in different fixtures.
- Two human managers playing against one another.
- Weeks involving multiple competitions.
- Cup matches involving extra time and penalties.
- Correct progression across weeks and seasons.

Please ensure that one human manager cannot see another manager's private tactical decisions or planned changes.

Saving, loading or revisiting a screen must not cause completed parts of the match to be simulated again.

### 6. Performance

Please continue monitoring the existing performance measures throughout S-c, particularly:

- Half-time processing and transitions.
- Week processing.
- Mobile responsiveness.
- Multiple human managers.
- Weeks involving several competitions.
- Saved-game size, saving and loading.

Please retain the existing performance thresholds and Stage Q backlog.

I don't want to begin wider optimisation work now unless a genuine performance obstacle is identified.

### 7. Playable preview and checkpoint

At the end of S-c, I would like a controlled playable preview that allows me to experience the new management functionality with the substitution rules enabled.

This should be isolated from the normal game and production builds, with the default substitution rules remaining off.

I appreciate that the full matchday presentation integration is scheduled for S-d, so I don't expect the S-c preview to contain all of the final visual and commentary changes.

The objective is to allow me to assess the management experience and underlying functionality.

Please provide clear instructions for accessing and testing the preview, together with the checkpoint report, regression results, performance measurements and any outstanding issues.

### 8. Production controls

Everything should remain on `milestone-4-matchday`.

Please retain all previous checkpoints and existing safeguards.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

Please stop at the agreed S-c checkpoint for review.

**S-c is authorised. S-d, Stage D and Stage Q are not yet authorised.**

Excellent progress. I'm happy that we've now established a properly tested foundation for the new match engine, and I'm looking forward to experiencing the improvements through the game itself.

---

## John's message of 8 December 2026, 20:37 (S-c approved and closed; S-d authorised), in his words

Thanks for the detailed update and checkpoint report.

I've reviewed the report and had a look at the screens, which I think look good. I'm happy with the direction and the management experience we're creating.

### 1. S-c – Approved and closed

Please formally close S-c and preserve the following approved checkpoint:

- **Commit:** `3c8668e`
- **Build:** `1.8.0-matchday3p`
- **Branch:** `milestone-4-matchday`

Please retain all previous checkpoints.

I'm particularly pleased with the saved-game safeguards, hot-seat privacy, half-time flexibility and the thorough regression testing.

I'm happy with both defect corrections and the resulting gameplay balance. There is no need to reopen the balance work.

The two previously accepted regression exceptions remain outstanding for Stage D and Stage Q respectively.

### 2. Minor observations

On the mobile half-time screen, I would prefer the players to appear above the first-half events. Assessing player condition, ratings, bookings and injuries is central to the decisions a manager makes at half-time, so I would prioritise that information.

Please also add the existing behaviour concerning attendance, finances and subsequent weekly events potentially differing after a half-time reload to the Stage Q backlog for assessment. I don't want this to become a distraction at this stage, but equally I don't want us to forget about it before release.

Neither point should delay S-d.

### 3. S-d – Authorised

Please proceed with S-d in accordance with the existing agreed development plan.

I'm really looking forward to this stage because it brings together the match engine, graphics and management functionality that we've spent considerable time developing.

The key objectives remain:

- Watching the first half before making half-time decisions.
- Watching the second half with those decisions correctly reflected in the match.
- Visual and commentary integration of substitutions and injuries.
- Accurate representation of the players on the pitch throughout the match.
- Correct presentation of tactical and formation changes.
- Shared match viewing and private managerial decisions in multiplayer games.
- Match reports and season statistics reflecting substitute appearances and playing time.
- Correct handling of extra time and penalties.

### 4. Matchday experience

I want the entire experience to feel natural and connected.

A manager should be able to watch their team, identify where things are going wrong, make changes at half-time and then watch how the second half unfolds.

Similarly, a planned substitution should happen naturally at the appropriate moment, provided its conditions are met.

We should be able to follow a substitute coming onto the pitch and subsequently see that player involved in the action, whether that is scoring a goal, making a tackle, receiving a booking or simply participating in normal play.

The presentation should accurately reflect what happened in the engine, rather than introducing additional events or influencing the result.

Please retain our agreed shared viewing approach for multiplayer matches.

### 5. Visual quality and integrity

Please pay particular attention to:

- Correct player identity, shirt numbers and appearance.
- Players entering and leaving the pitch at appropriate moments.
- No substituted or dismissed players appearing in subsequent action.
- Accurate substitution timings and commentary.
- Correct player positioning following tactical changes.
- Consistency between the match record, highlights, commentary and final report.
- No knowledge of second-half events before the relevant managerial decisions have been confirmed.
- No replaying or resimulating completed portions of a match when saving, loading or changing viewing modes.

Please retain all existing contact, animation, match-record and engine integrity safeguards.

I don't want to reopen the wider graphics work during S-d. We have an established visual direction and should concentrate on integrating the new functionality into it.

### 6. Testing and performance

Please retain the existing regression tests, performance thresholds and both rules-on and rules-off fingerprints.

Continue monitoring performance and add any relevant findings to the Stage Q backlog.

There is no need for wider optimisation unless a genuine obstacle is identified.

Please particularly test matches involving substitutions, injuries, dismissals, tactical changes, multiple human managers and saving or loading at half-time.

### 7. Playable preview and checkpoint

At the end of S-d, I would like a complete playable preview that allows me to experience the new matchday flow from pre-match preparation through to full time.

I would prefer to assess this through actual gameplay rather than video recordings, so there is no need to produce recordings.

Please provide the usual checkpoint report, regression results, performance measurements and outstanding issues.

### 8. Production controls

Everything should remain on `milestone-4-matchday`.

The substitution rules must remain off in the normal game, and the preview should remain isolated.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

Please stop at the S-d checkpoint for review.

**S-c is approved and closed. S-d is authorised. Stage D and Stage Q are not yet authorised.**

Excellent progress. I'm looking forward to finally experiencing all of these improvements together through the game itself.
