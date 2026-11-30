# Milestone 4, Stage A1: interface polish

## Checkpoint report

30 November 2026. **Work has stopped here for your review on your Galaxy. Stage A2 is not started.** Branch `milestone-4-matchday`, build label `1.8.0-matchday1`. Live 1.7.0, `main`, the 1.8.0 candidate at `6baa8d0`, training at `37e642f` and Milestone 3 at `747543d` are all untouched. Nothing is merged, deployed or tagged.

Your fifteen decisions of 14:23 today are recorded at the head of `MATCHDAY-PROPOSAL.md`.

> **John's answers to this report (30 November 2026, 16:59). Stage A1 is approved and Stage A2 is authorised.** "1. Approve 2. Keep on those matches 3. Keep 4. We can use whatever is in my balance. If I need to top up then please let me know. Please proceed to Stage A2".
>
> 1. **Stage A1: approved.**
> 2. **The extra-time line: it stays on the screen for those matches.**
> 3. **The Squad panels: kept as built,** returning to their default when the Squad is entered afresh.
> 4. **Stage A2: to begin. The art is paid for from his balance,** with no separate cap; he is to be told if a top-up is needed. The cap he set for Stage R (60 minutes of FloTime and $10 of Partner Nodes) is unchanged and is kept in reserve.
>
> What was built from these is in `MATCHDAY-STAGE-A2.md`.

## The outcome

**Stage A1 is built and tested, and it is presentation only.** The engine, every part of the match viewer and all the artwork are byte for byte what they were at the Milestone 3 checkpoint. A new test holds them to that.

| You asked | Done |
|---|---|
| Expected goals (xG) and Pre-match projection | Done, on every screen that showed the old words. The figures are the same figures |
| Technical explanations off the gameplay screens, into How to play | Done: the week's results, the full-time screen, the match report, the player page and Season statistics. How to play carries all of it |
| A short "Rated in 11 of 12 appearances" only where the record is incomplete | Done, on the player page and under the name in Season statistics |
| Feedback removed from all three places, with the link and the counter | Done: the title screen, Home and the season review, the sentence on What's new that pointed to it, the link and the usage counter. The old version-history entry stays |
| Menu defaults as section 3.3 | Done. The Transfer Market always opens on For sale |
| Returning from a player's page keeps the tab | Done, and proved for the Market, the Squad, Season statistics and a match report |
| Hot-seat: all manager-specific temporary interface data, not only the tab | Done. Sixteen kinds of thing are cleared wherever the manager at the controls changes. Tested through the game's own hand-over with two and with three managers |

**Testing.** All 38 test suites pass, two of them new, and the full regression chain is clean on the final build. Every screen was compared with the Milestone 3 build: nothing changed except the screens named in this report, and the saved games at the end of the three test journeys are identical to the character. Under `?rules=1.8` the saved games are identical to the frozen candidate's.

**Two things you should know:**

1. **I found and cured a second navigation defect.** After opening a player from Season statistics, the Back button on Season statistics did nothing. After opening a player from a match report reached from Fixtures, Back on Fixtures went round to the report again. Both were in the Milestone 3 build. Section 5.
2. **I kept one short line you did not ask for.** When a cup tie goes to extra time, the report says "Possession, xG and the projection are for the ninety minutes." It appears only on those matches. Without it the figures could mislead. Say the word and it goes to How to play with the rest. Section 6.

**Decisions for you** are in section 10.

---

## 1. Wording

No calculation was changed. The test that compares every figure on these screens with the engine's record still passes, figure for figure.

| Screen | Before | Now |
|---|---|---|
| After the match, the bars | "Chances worth" | "Expected goals (xG)" |
| The match report, the bars | "Chances worth", "Expected" | "Expected goals (xG)", "Pre-match projection" |
| The full-time screen | "Chances worth: Millwall 1.4 goals, Stoke 0.9" | "Expected goals (xG): Millwall 1.4, Stoke 0.9" |
| The week's results | "Possession and chances: home side first. Estimates from the match simulation..." | "Possession and expected goals (xG): home side first." |
| After the match | "Estimates from the match simulation, not counted from individual passes and shots." | Removed |
| The match report | "Chances worth and Expected are in goals..." | Removed |
| The match report | "Ratings run from 1 to 10 and are worked out from the match's own figures..." | Removed |
| A player's page | "Ratings, shots and assists are recorded for 11 of his 12 appearances this season. They are kept from the first match played in this version of the game." | "Rated in 11 of 12 appearances", only when the record is incomplete |
| Season statistics | "Under each name, his ratings in the last five matches he started..." and the sentences after it | Removed. A player with an incomplete record has "Rated in 1 of 7" under his name, in place of the dagger mark that the paragraph used to explain |

**How to play** now explains, under "Ratings and match reports": what expected goals are and that the figure is worked out for the side as a whole; what the pre-match projection is; that both are in goals; that the figures are the simulation's estimates and not counts; the extra-time rule; how ratings are worked out and that a player's skill is not in them; what the last five under a name are; that form is a record and not a forecast; that shots and assists are generated; and what "Rated in 11 of 12 appearances" means. The tactics section of How to play uses the new term too.

The labels fit on a 360-pixel phone. The pictures with this report show them.

## 2. The feedback button

Removed from the title screen, Home and the end-of-season review, with:

* the sentence on What's new that said "The feedback button is on the home screen";
* the link to the form, which is no longer anywhere in the game;
* the usage counter that recorded a tap on it.

The entry for version 1.0.3 in the version history, which records that the button was added, is left as it was.

## 3. Menu defaults

| Menu | Opens on |
|---|---|
| Transfer Market | For sale. The scout's brief is empty, there is no list, and no club is being browsed |
| Club | Money |
| League tables | Your own division |
| All results | Your own division |
| Squad | Your league eleven, with the match plan and training panels as they first open |
| Season statistics | This season, by rating |
| Hall of fame | Its first tab |

**What counts as entering:** tapping a menu on the bar at the foot of the screen, or a button on another screen that opens one (Season statistics from the Squad, All results from Home, the Hall of fame). Tapping the bar button of the menu you are already in takes you to its default as well.

**What does not:** moving between tabs inside a menu, and coming Back from a player's page or a match report. Those leave everything as it was. Proved on screen: a scout search with its list, a club being browsed, a sort order in Season statistics, the European eleven on the Squad screen and an open match report all survive a visit to a player's page, row for row.

**In-progress actions are not disturbed:** a contract length chosen while talking terms, a question waiting for its second tap, and the week's own flow through to the next week were each tested.

## 4. Hot-seat: nothing of one manager's for the next

**What was wrong.** The interface kept one memory for whoever was at the controls and never cleared it. The scout search was the worst of it, but the same was true of everything below.

**What is cleared now,** every time the manager at the controls changes:

1. which tab each menu is on;
2. the scout's brief: position, age, skill and price;
3. the list of players the scout found;
4. the division and the club being browsed in the Market;
5. the division shown in the tables and in the results;
6. the sort order and season in Season statistics;
7. the club being renamed in the Club menu;
8. the Hall of fame tab and board;
9. the player being looked at;
10. where Back leads;
11. a contract being talked over: the length and the wage;
12. a question waiting for a second tap: release a player, resign, retire, abandon;
13. a retraining course being considered, and the open course panel;
14. which eleven the Squad screen shows, league or European;
15. whether the match plan and training panels were opened or closed by hand;
16. the match report and the scout report last opened.

**Where.** There are exactly two places in the game where the manager at the controls changes: the start of a turn, and the hand-over screen used when the week's matches are passed round. Both clear everything. So does loading a saved game or starting a new one. A test counts those places, so that a third could not be added later without the same care.

**What is not cleared, because it is shared:** the game itself, the week's results, and the list of saved games.

**How it was tested.** The hand-over itself always goes through the game's own screens: Ready, the hand-over screen, the week's matches passed round, the next round. What the first manager leaves behind is made by pressing the buttons where that is practical (the search, the player, the club browsed, the tabs, the table, the panels) and by setting the remembered item directly where it is not (a question awaiting its second tap, a course being considered, a report left open, a sort order).

* The first manager uses everything: a forwards search with a price limit, a player opened and a contract discussed, a First Division club browsed, the Offers tab, the Staff tab, another division's table, the panels toggled, questions half answered, a match report and a scout report left open. Then he presses Ready.
* At the hand-over screen nothing at all is held.
* The second manager's Market opens on For sale. Her Scout tab has the empty brief and no list. **None of the players his scout found is on her screen.** The club he was browsing is not open. Her Club is on Money, her table on her own division, her Squad on the league eleven. No player of his is selected, no contract of his is on the table, no question of his is waiting for her tap.
* She runs a different search, defenders this time. The week is played and the matches handed round; at each hand-over nothing is held. On his next turn none of her search is on his screen.
* Three managers, three weeks, nine turns, each leaving a different tab, division and player behind: every turn starts clean.

## 5. A second defect found and cured: Back after a player's page

While testing "returning from a player's page" I found that the page borrowed the game's one note of where Back leads, and did not put it back.

| Path | Before | Now |
|---|---|---|
| Squad, Season statistics, a player, Back, then Back | Stuck on Season statistics | Returns to the Squad |
| Home, Fixtures, a match report, a player, Back, Back, then Back | Went round to the report again | Returns to Home |

It was in the Milestone 3 build; I confirmed it on a copy of that build before changing anything. The cure is three lines: the screen's own way back is kept underneath while a player's page is open and handed back with it. It is within what you asked me to check ("navigation back from player details"), and I am telling you because it touches screens you approved in Milestone 3.

## 6. Smaller things I chose, so that you know

1. **The extra-time line.** Described above. It appears on the match report and after the match only when extra time was played.
2. **"Rated in 1 of 7" in Season statistics.** The old paragraph explained a dagger mark beside players whose record was incomplete. With the paragraph gone the dagger meant nothing, so those players have the short line under their name. It only ever shows in a game begun before ratings were kept.
3. **Squad panels.** "As they open today" I took to mean as they first open: closed on a phone, open on a wide screen. A panel you open or close by hand stays that way while you are on the Squad screen and across a visit to a player's page, and returns to its default when you next enter the Squad from elsewhere.
4. **Hall of fame.** Entered in a game, it opens on its first tab each time, not on the tab last used from the title screen.
5. **A one-manager game.** Menus open on their defaults in the same way. The player last looked at is not forgotten between weeks, since there is nobody to keep it from.
6. **The version history** entry for 1.8.0 still says "what its chances were worth". It is history, like the feedback entry, and I left it.

## 7. Testing and regression

| Safeguard | Check | Result |
|---|---|---|
| Results, scorers, cards, injuries, statistics, the random-number sequence | `test-presentation-only.js`: `engine.js` is byte for byte the Milestone 3 engine | Pass |
| The match viewer and the artwork | The same test: all 22 viewer modules and all 257 art files are the Milestone 3 ones | Pass |
| Matchday pictures | 198 match frames, 61,248 player pictures and 1,717 ground tiles pixel for pixel; 36 reference matches event for event; every box on the match screen where it was | All identical |
| Menus and manager separation | `test-navigation.js`, 74 checks, with one, two and three managers | Pass |
| Ratings, shots, assists, match reports | `test-match-reports-ui.js` (80 checks, every figure against the engine's record), `test-match-records.js`, `tools/records-balance.js` | Pass; every line in range |
| Tactics, training and retraining balance | `tools/tactics-balance.js` full run; `test-training.js`, `test-retraining.js` | Every target met; pass |
| The two corrections | `test-extra-time-goals.js`, `test-free-agent-counters.js` | Pass |
| Scouting | `test-scouting.js`, `test-scouting-ui.js` | Pass |
| Every other screen | 392 screen stops compared with the Milestone 3 build, like for like | No differences, apart from 50 that lost only the feedback button and its sentences, 28 reworded on purpose with exactly the same buttons, and 18 where a menu now opens on its default |
| The saved game after each journey | The same comparison | Identical to the Milestone 3 build's, to the character, in all three journeys |
| The rules switches | Under `?rules=1.8`, against the frozen 1.8.0 candidate | The saved games after all three journeys are identical to the candidate's; screens differ only as above |
| Save format 4 and compatibility | Saved games carried both ways between this build and seven older ones: Milestone 3, Stage 2, Stage 1, training, the 1.8.0 candidate, 1.7.0 and 1.6.0 | All 14 directions pass |
| Save capacity, export and import | `tools/records-probe.js` (18 checks), `tools/save-failure-probe.js` (26 checks), `test-save-safeguard.js` | Pass |
| Phone and desktop layout | Layout audit at every stop and size; viewport audit | Nothing wider than the screen, off it, cut short or too small |
| Keyboard | Every control at every stop reached by Tab, named, with a focus ring and in view | Pass (4,240 and 4,443 controls visited) |
| Offline | Service worker update from the Milestone 3 label to this one; soak audit | Pass |
| Phone speed | Frame-rate probe | Pass |

## 8. What I changed in older tests and tools, and why

Nothing was re-recorded to make a test pass. Each change is listed.

1. **`test-match-reports-ui.js`:** the labels it expects are the new ones. Five checks that looked for the explanations on the match report, the player page and Season statistics now check that those screens no longer carry them, and a new section checks that How to play does. The figure-for-figure comparison with the engine's record is unchanged.
2. **`test-tactics-ui.js`:** three checks expected "Chances worth" and the estimates note, and one of them insisted the screen did not say "xG", which was the wording agreed in the tactics milestone. They now expect "Expected goals (xG)" and no note.
3. **The screen comparison, `tools/ui-parity.js`.** Its journey used to rely on the Market remembering the Scout tab; it now asks for the tab by name, and the Milestone 3 build was recorded again with the same journey so the comparison is like for like. Every screen changed on purpose is named in `tools/reference/screen-changes-stage-a1.json`, in three bounded kinds: screens that may lose only the feedback button and the sentences about it; screens reworded on purpose, which must still offer exactly the same buttons; and nine screens that now open on a menu's default where the journey used to arrive with a tab, a division, a panel or a scout's list left over. Anything else is a failure.
4. **New:** `test-navigation.js` (menus and manager separation) and `test-presentation-only.js` (the engine, the viewer and the art held to the Milestone 3 checkpoint, with its fingerprints in `tools/reference/milestone-3-fingerprints.json`).
5. **How the chain was run.** I stopped the first run part way to add one sentence to How to play (the tactics section's use of the new term), then ran the whole chain once on the final build. The figures above are from that run. The two screen comparisons were then run again with the list of intended changes completed, which is the result shown; the recordings they compare were not touched.
6. **No timing-sensitive check needed a second run.**

## 9. Carried forward, not done in this stage

* **The artwork production manifest** (models, workflows, licences) begins with the first art made in this milestone, in Stage A2 or R. It will start with what is known of the existing library. Stage A1 made no art.
* **Licence checks** of every model, adapter and workflow belong to Stage R, including the question you raised about Qwen Image 2.1.
* **Commercial release.** Nothing in Stage A1 bears on it: one codebase, offline play and saved games are as they were, and the engine is untouched.
* **The development-only way to trigger rare incidents** will need a development build label. The game already tells such builds apart, and players never see those screens.

## 10. Decisions for you

1. **Stage A1:** approve it, or tell me what to change after trying it on your Galaxy.
2. **The extra-time line:** keep it on the screen for those matches, or move it to How to play only.
3. **The Squad panels:** returning to their default when the Squad is entered afresh, as built, or staying as you last left them.
4. **Stage A2:** whether to begin it. It includes painting the four rebuilt corners, and repainting the eight paintings with the cut-off head, through the existing Option E workflow on your Personal Team. You set a spending cap for Stage R; please say what cap you want for the Stage A2 art.

## 11. How to check it

* **To play:** open `soccer-manager-91-1.8.0-matchday1.html`. It runs offline.
* **Wording:** play a week and look at the screen after the match, then Match report. Squad, Season statistics.
* **Menu defaults:** open the Market, choose Free or Scout, go to Home, open the Market again. It is on For sale.
* **Hot-seat:** start a two-manager game. As the first manager, open the Market, choose Scout, press Send him out, then go Home and press Ready. As the second manager, open the Market: For sale, and on the Scout tab an empty brief with no list.
* **Back:** Squad, Season statistics, tap a player, Back, Back. You are on the Squad screen.
* **Tests:** `node test-navigation.js` and `node test-presentation-only.js`.
* **Branch:** `milestone-4-matchday` only. Nothing else has moved.
