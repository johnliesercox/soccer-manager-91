# Milestone 3, Stage 2: match reports, player form and season statistics

## Checkpoint report

29 November 2026. **Work has stopped here for your review on your Galaxy. Stage 3 (scouting) is not started.** Branch `milestone-3-ratings`, build label `1.8.0-ratings3`. Live 1.7.0, `main`, the 1.8.0 candidate at `6baa8d0` and the training milestone at `37e642f` are all untouched. Nothing is merged, deployed or tagged.

> **John's decisions on this report (29 November 2026, 15:49). Stage 2 is approved and complete.**
>
> 1. **The match report screens: approved.** "This is a much better look and feel."
> 2. **Export and Load: approved.** He exported a saved game to a file and loaded it back on his Galaxy, and both worked. He approves the warning for a save the browser refuses. "No further changes to the save system are required at this stage."
> 3. **The free agents' season counters: correct them.** "A narrowly scoped correction, with its own commit and regression tests, as we did with the extra-time goals defect." All the season's counters reset at the turn, players without clubs included; last season's statistics intact; a free agent who signs begins correctly; existing saves compatible and nothing rewritten; the rules switches and regression comparisons still working; documented as an intentional change from the previous engine; no broader gameplay change. Asked before it was built, because bookings decide bans and appearances decide who counts as a regular, so resetting them means a game no longer plays out match for match as the previous engine would from its second season, he chose **the full correction** (all four counters) over a goals-and-dismissals-only one that would have kept every result identical. It is reported in `RATINGS-STAGE-3.md`.
> 4. **The match pictures and the recorded assist: leave unchanged.** The match report remains the authoritative record. To be looked at again with the next matchday improvements, "particularly the richer isometric animations". "Please don't change the matchday renderer as part of this milestone."
> 5. **Stage 2 complete.** "There is no need to reopen the underlying ratings, shots or assists mechanics."
> 6. **Stage 3 approved to begin: opposition scouting rules and balancing.** The agreed principles stand: the scout the club already employs; different levels of information by scouting quality; truthful reports based on the actual opposition; never another human manager's private plan; never telling a manager which tactics to select; no additional weekly administration; the match simulation and tactical balance preserved. Rules and balance measurements before any scouting screen. "Please investigate the potential advantage scouting provides over a season, particularly whether better scouts give a disproportionate tactical advantage. The purpose should be to provide managers with useful information to make their own decisions, not to make tactical success automatic, but there should be an advantage of using the scouting system."
> 7. **Production unchanged.** Nothing deployed; live 1.7.0 untouched; `main` unchanged; the 1.8.0 candidate frozen at `6baa8d0`; the training milestone preserved at `37e642f`; Milestone 3 continues on `milestone-3-ratings`; no merge to `main`, public deployment or release tag without his explicit approval. Development commits and pushes to the Milestone 3 branch are fine.

## Update, 29 November, afternoon: the three after-match screens laid out to your screenshots

You asked for three adjustments before your full review, and we agreed the scope first. **They are done, in build `1.8.0-ratings3`, and the rest of this report has been brought up to date.**

1. **Full time** (the first screen after a match) now carries a score header in the manner of your first screenshot: the score large in the middle with the two clubs either side, "Full time" or "After extra time" under it, the half-time score, each side's scorers under its own name with their minutes together ("N. McCarthy (10', 30', 71')"), then who made the goals, who was booked, who was sent off, and the attendance. Your own club's name is in amber.
2. **The week summary** (the second screen) has one result line, then possession as a ring and shots, shots on target and chances worth as bars, the player of the match, and the Match report button. The condensed lines of figures are gone.
3. **The match report** has the same score header in place of the minute-by-minute list, the same ring and bars for the match in figures (with Expected as a fourth bar), and the two elevens side by side, home on the left.

**What you decided, and how it was applied.**

* **Only figures the game already stores. No engine change.** The engine file is byte for byte the one the Stage 2 checks were run on. The half-time score is the goals timed at 45 minutes or before, which the match already records. Saves, fouls, corners, aerial duels and distance are not shown, because the game does not have them.
* **The full-time screen only.** It belongs to the matchday code. I changed that one screen's layout and nothing else there: the match pictures, commentary and highlights are untouched, and their picture references still match pixel for pixel.
* **Side by side elevens.** On a phone each player shows position, name and rating, with goal, assist, booked and the like in small type under the name. On a wide screen there is room for each player's shots as well. Tapping a player still opens his page.
* **Dark theme throughout.** Home is amber and away is sky blue in the ring and bars, with the two clubs named above them, so colour is never the only guide.

**Three things to know.**

* **No club crests and no venue.** The game has only original art and no ground names, so the header has neither.
* **The match report has no attendance.** It is shown at full time, but the stored report does not keep it, and keeping it would be an engine change.
* **Under both rules switches the three screens are exactly as they were**, since the header and the bars are part of the match record, which those switches turn off.

**Checked again in full on this build.** The one thing not run again is the balance benches (section 9), which read only the engine file; that file has not changed by a byte since they were run.

| What was checked | Result |
|---|---|
| **All 33 test suites** | All pass. The report screens' suite now has 77 checks and holds the score header, the ring and bars and both elevens to the engine's record on all three screens. Two checks in the tactics screens' suite read the old sentence of figures on the week summary; they now read the ring and bars, and still read the sentence when the record is off. |
| **The match pictures** | 198 frames, 61,248 player pictures and 1,717 ground tiles pixel for pixel; 36 recorded matches the same in every event and position; every box on the match screen where it was. |
| **Every screen against the Stage 2 build**, 195 stops at two sizes | 364 of 390 identical in every word and control. The other 26 are the three screens laid out afresh (13 stops at two sizes). The saved games after all three journeys are identical. |
| **Under `?rules=1.8` against the frozen candidate** | As in section 9: the full-time screen and the week summary are word for word the candidate's. |
| **Keyboard** | Every control at every stop is reached by Tab, has a name and shows a focus ring, the 22 players on the report included. |
| **Layout at five sizes**, 360 pixels to 1920 | Nothing wider than the screen, off it, cut short or too small. |
| **Saved games, both directions**, now against the Stage 2 build as well | All twelve runs pass. Format 4. |
| **Long play, hair, speed on a slowed phone, the records and failed saves in a real browser** | All pass. |
| **The three screens at 360 and 384 pixels**, a quiet match and a busy one | Nothing wider than the screen. |

**One thing I caught and corrected on the way.** In my first build the bars carried an attribute name that the game keeps for buttons. Nothing was wrong on screen, but the screen comparison rightly listed the bars as controls. I renamed it and ran everything again from the start; the results above are from that second run.

---

## The outcome

**The records from Stage 1 are now on screen, and the two corrections you approved are in.** Three pieces, each its own commit with its own tests:

1. **The extra-time goal counter is corrected.** A goal in extra time of a cup tie now counts once towards the scorer's season goals. Over 9,640 matches in four worlds every result, scorer, minute, card, eleven, plan, league table and cup draw is identical to the engine before; the only thing that differs is that one counter, by exactly the 136 goals that were being counted twice.
2. **A save the browser refuses is now said so, and never shown as saved.** A warning sits on every screen until a save works again. A named save that fails says "Not saved." and is not listed. The whole game can be exported to a file and loaded back, on the same device or another. Confirmed in a real browser with its storage really full.
3. **The screens.** After each of your matches there is a match report; Fixtures reopens any report of the season; every player's page shows his season and his last five; and Season statistics sets your squad side by side.

**The match simulation and the approved balance are unchanged**, apart from the goal counter. The tactics, training and retraining benches reproduce their approved records line for line, and the Stage 1 measurements of ratings, shots and assists reproduce exactly.

**Four things for your attention**, set out below:

1. **What is confirmed and what is assumed about saving** (section 3). Everything is confirmed in Chromium, the engine of Chrome and of Samsung Internet. Safari and Firefox could not be run here.
2. **A second counter quirk in the old game, found and not changed** (section 6): a free agent keeps last season's appearances and goals when the season turns.
3. **The match pictures and the recorded assist** (section 5): where they differ, the report is the record. I have a recommendation for later and have changed nothing.
4. **Three small things I chose and you may want otherwise** (section 8).

---

## 1. What you will see

The pictures sent with this report are of a real game (Millwall) at 360 and 384 pixels wide.

**Full time.** The first screen after a match: the verdict (Win, Draw, Defeat), then the score header described in the update above, then Continue.

**The week summary.** The second screen: one result line; possession as a ring; shots, shots on target and chances worth as bars, each bar as long as its side's share and the larger figure in bold; the player of the match with his rating; and **Match report**. Below it, the division's other results as before.

**The match report.** One screen:

* the competition and week, and the score header: the score, full time or after extra time or who won on penalties, the half-time score, each side's scorers with their minutes, who made the goals, the cards, and the player of the match;
* **the match in figures**, home side on the left: possession as a ring, then bars for shots, on target, chances worth, and Expected (what each side's play was worth before the match, before the day's luck);
* **both elevens side by side**, home on the left, in order of goalkeeper, defence, midfield, attack: position played, name, rating. Under a name, in small type, only what applies: player of the match, goal, 2 goals, assist, booked, sent off, out of position, second position. Tapping a player opens his page;
* a short note saying what the ratings are made from, that skill is not in them, and that shots and assists are generated statistics.

**Fixtures.** Every match you have played this season that has a report opens it with a tap. The screen says so in one line. Matches without a report (in an older saved game) stay as plain rows.

**A player's page.** The "This season" line now reads appearances, goals and assists together. Under it: average rating with the number of matches and his best; his last five ratings, newest last; shots and shots on target; player-of-the-match awards if he has any; clean sheets for goalkeepers and defenders; and one line for last season. This is the same for any first-team player in the four divisions, so a transfer target can be judged by it.

**Season statistics.** A new screen, reached by one button at the foot of the Squad screen. Your squad in one table: position, name with his last five underneath, appearances, goals, assists, rating. It can be put in order of rating, goals, assists or appearances, and switched between this season and last. As you asked, the average rating is one column among four, and the screen says in words that it shows how a player's matches went and not how good he is, and that it is a record and not a forecast.

**How to play** has a new section, Ratings and match reports, and two more sentences under Saves.

**What is not there.** With the record switched off, and under both rules switches, none of this is shown and every screen is as it was. In hot-seat each manager opens his own reports from his own Fixtures; the shared results screen that all the managers see together is unchanged.

**It is all read-only.** The screens read what the engine wrote when the match was settled. Nothing is worked out again when a report is opened, and nothing is written: opening every report of a season, every player's page and Season statistics in every order leaves the game exactly as it was (tested).

## 2. The extra-time goal correction

**What changed.** One line in the match, behind a named switch (`CFG.FIXES.ET_GOALS_ONCE`). Since 1.5.0 one function added an extra-time goal to the scorer's season goals and the match then added a goal for every scorer again. Now it is added once.

**This is a deliberate exception** to the usual rule that every player statistic is identical to the engine before, as you asked it to be documented. It is written down as such in the engine beside the switch, in the test suite's own heading, in the README and in the handover note.

**What you asked me to verify:**

| | Result |
|---|---|
| Each extra-time goal is credited once to the correct player | In 688,363 player-weeks a player's season goals equal the number of times he appears among the scorers of that season's matches, in every competition. Played one tie at a time, 400 cup ties (32 decided in extra time): every scorer gains exactly the goals he scored and nobody else gains any. |
| Match results, scorers, goalscorers' minutes and league or cup outcomes unchanged | 9,640 matches over 336 weeks in four worlds (one of them hot-seat): score, scorers and minutes, cards, injuries, bans, gates, elevens, plans and match statistics identical in every match; league tables, cup draws, European draws and cup winners identical in every week. |
| Only the affected counter changes | The whole game is identical week by week apart from players' season goals; and a player's season goals are lower than the old counter by exactly his extra-time goals in single-match ties, and by nothing for everyone else (690,679 player-weeks). 136 such goals for 125 players in the sample. |
| Existing saves continue to work | A game saved by the engine before, with goals already counted twice in it, opens with every counter as it was saved: nothing already counted is rewritten. From the next match every goal counts once. From the next season the counter is exact. A save made with the correction opens in the engine before, plays on, and comes back. Format 4. |
| No unrelated gameplay or statistical behaviour changes | As above; and the comparison is itself tested to notice an appearance, a point of skill, a booking, a goal in a league table, a goal in a club's all-time scorers, or a field called "goals" anywhere else. Nothing in the engine reads a player's season goals to decide anything: they are shown on his page and in the top scorers list. |

**Two things to know.**

* **A game already under way keeps what it had counted.** I cannot tell, in a saved game, which of a player's goals were scored in extra time, so I have not tried to take the extra ones off. They clear when the season turns, as the counter always has.
* **Both rules switches turn the correction off**, so `?rules=1.7` and `?rules=1.8` still reproduce those versions exactly, old counter included. The older test suites, which compare today's engine with engines from before the correction, run with it off and say so at their head; the new suite proves that switching it on changes that one counter and nothing else.

**The goal totals in the new screens.** A player's season goals are shown once on his page and once in Season statistics, both from the game's counter. In a game begun with this build that counter, the goals in his Stage 1 record and the goals in the season's match reports are the same number (tested week by week, 36,666 player-weeks).

## 3. The failed-save safeguard

**What it does.**

* **The game in progress.** It is saved after every action, as before. If the browser will not take the save, every screen now carries a warning at the top: "This game is not being saved. Your browser's storage is full or switched off. It will be lost when this page closes unless you export it to a file, or delete a saved game you no longer need." with two buttons, **Export to a file** and **Saved games**. The warning goes when a save succeeds again.
* **A named save.** If the browser refuses it, the screen says "Not saved." and why. It is not added to the list, nothing of it is left behind, and the oldest of eight saves is not dropped to make room for a save that failed. Before, it said "Saved."
* **A browser that keeps nothing at all.** The title screen says so in a line, and the game can still be played and exported.
* **Export and import.** Saved games has a new block, "Keep a copy outside the browser": **Export this game to a file** and **Load a game from a file**. The file is exactly what a saved game holds, packed the same way, and is read back by the same code that loads a save, so there is one format and not two. When there are no saved games, the title screen's second button reads "Load a game from a file" so that a game can be brought to a new device.

**Narrow, as you asked.** The save format, the autosave, the eight named saves and how they are packed are as they were. What changed is that the code now knows whether a save reached storage and says so, and a file can be written and read. No wider change to saving is proposed.

**Confirmed, and how.**

| Confirmed | How |
|---|---|
| Every failure is reported and none is shown as a success: the autosave, a named save, a full storage with eight saves, a storage that takes the game but not the list of saves, a storage that refuses everything | `test-save-safeguard.js`, 49 checks, with the browser's storage rigged to refuse in each of those ways. |
| The warning is true | The page opened again on the same storage has the game as it was last really saved. |
| In a real browser at phone size, with its storage really filled: the warning shows; a named save says "Not saved." and is not listed; the game is exported as a real download; the file is chosen in the browser's own file chooser and the game comes back at the week that storage had refused; it is then really saved | `tools/save-failure-probe.js`, 26 checks, **Chromium 153**. |
| A browser that refuses every write | The same tool. |
| The warning and the Saved games screen at 360 and 384 pixels | Nothing wider than the screen; buttons 44 pixels high. |
| This browser's real limit | **5.24 million characters** for one site, measured. Nine of the heaviest saves I can construct now come to 2.44 million (section 7). |

**Not confirmed. These are assumptions.**

| Assumption | Why it is only an assumption |
|---|---|
| Chrome and Samsung Internet on your Galaxy behave as Chromium does here | They are built on it, but I ran a desktop build at phone size, not your phone. **Please try Export and Load from a file on the Galaxy**: that is the one part of this I would most like a real phone to confirm. |
| Safari on an iPhone or iPad takes about 2.6 million characters | From general knowledge. Not measured. Only Chromium could be installed here; I tried to add the engine Safari is built on and could not. |
| Safari and Firefox refuse a write in the way the game now detects | That is what the web standard says they do. Not run. |
| A file can be downloaded and chosen again on an iPhone, including when the game has been added to the home screen | Not run. Home-screen web apps on an iPhone have a history of handling downloads poorly. |

**One limit that no code here can remove.** Most browsers now give a private window working storage that is thrown away when the window closes. The game is told the save succeeded, so it cannot warn. Export is the answer there too, but the player has to know to use it.

## 4. Consistency between match reports and season totals

You asked for this in particular.

* **A match report is the engine's record of that match, exactly.** 32 reports of one club's season, 7 European reports, 4 ties decided in extra time or on penalties, and 22 hot-seat reports: the score, each goal and who made it, each card, possession, shots, shots on target, chances worth, Expected, and all twenty-two rows with their marks are checked against what the engine recorded. No difference.
* **A player's season is the sum of his match reports.** For each of the 15 players who were at the club all season, the matches, goals, assists, shots, shots on target, average and last five on his page are what the season's stored reports add up to for him, and his goals there are the goals the game counts.
* **A player's page and Season statistics show the same figures**, checked for every player in the squad.
* **Goals appear once** on each of those screens.

**Where the two can differ, and what the screens do about it.** Appearances and goals come from the game's own counters, which cover the whole season. Ratings, shots and assists come from the record, which begins with the first match played in this version. In a game begun in this build they cover the same matches. In an older saved game they do not, and then the player's page says so in a line: "Ratings, shots and assists are recorded for 5 of his 17 appearances this season. They are kept from the first match played in this version of the game." Season statistics marks such players and says the same.

## 5. The match pictures and the recorded assist

**What can be seen.** The match pictures were not touched, as you instructed. Their commentary during a highlight can read "Smith finds Jones in the box" just before Jones scores, while the report credits the goal to a different maker, or to none. The pictures choose their build-up from their own seed; the record draws its assist separately; so they agree only by chance. I have not measured how often, because measuring it would mean reading the pictures' script, and nothing in the record may come from there.

**What the game says about it.** The match report and How to play both say that shots and assists are generated statistics, that the pictures are illustrations, and, in How to play, that "they may show a goal being made by a different player from the one the report credits. The report is the record."

**My recommendation, for later and only if it bothers you in play:** when the matchday is next opened for any reason, have the pictures take the maker of each goal from the record, so that the pass before a goal comes from the player the report credits and a goal recorded with no assist is shown as a run or a rebound. The pictures already take goals and cards from the official record, so this would follow the same rule. It would change the pictures and their reference recordings, so it is a piece of work of its own and I would bring it to you as a proposal. I do not recommend doing it the other way round.

## 6. Found in the old game, and not changed

**A player without a club when a season turns keeps last season's appearances and goals.** At the end of a season the game sets every player's appearances, goals and cards back to nought, but it goes through the clubs' squads to do it, so a free agent is missed. If he then signs for a club, his page reads, for example, "33 apps, 9 goals" in week 1, and he can appear in the new season's top scorers list.

* **How much.** About 20 players in the whole game each time a season turns have figures to carry (160 in the test's eight season-ends); most of them never sign for anyone.
* **Where you would see it.** On the page of a free agent you sign in the summer or later, and in Season statistics: his appearances and goals would be last season's plus this, while his ratings and assists are this season's only. The line described in section 4 appears for him ("recorded for 1 of his 33 appearances"), which is true but not the real explanation.
* **It is not the extra-time defect** and the correction you approved does not touch it. The tests allow for it by name and count it.

**My recommendation is to correct it** in the same way: a narrow change with its own commit and tests, setting a free agent's counters to nought when the season turns. It is in live 1.7.0. It is your decision, and I have changed nothing.

## 7. Saved-game size

Stage 2 adds four small figures to each stored match report (the two clubs, chances worth and possession), so that a report can be read on its own; a European match kept its possession and chances nowhere else.

**It adds about 1 thousand characters to a packed save**: between nothing and 2 thousand in the cases measured.

| Packed size, thousands of characters | After Stage 1 | Now |
|---|---|---|
| One manager, season 1, week 20 | 104 | 104 |
| One manager, season 2, week 40 | 134 | 134 |
| Four managers, season 1, week 40 | 133 | 135 |
| Four managers, season 2, week 40 | 150 | 152 |
| The heaviest in ten seasons, one manager | 157 | 158 |
| The heaviest in ten seasons, four managers | 175 | 176 |
| The heaviest in ten seasons, eight managers | 196 | 198 |

**The worst case I can construct is a little nearer the smallest limit.** Nine of the heaviest saves (eight managers, tenth season, the autosave and all eight named saves in use), really stored in the browser, now take **2.44 million characters**; after Stage 1 it was 2.38 million. Chromium's measured limit is 5.24 million, so on your Galaxy there is room to spare. Against the 2.6 million I have assumed for Safari, which is not measured, it leaves 0.16 million. If that limit is real and a game reaches it, the safeguard in section 3 is what the player now sees: a clear warning and an export, not a silent loss. I am not proposing anything further here; if you want the margin widened, that would be the separate proposal you asked for.

An exported file is the same size as a save: about 110 thousand characters early in a first season.

## 8. Three things I chose

1. **Season statistics is reached from the foot of the Squad screen.** It is one button and the squad table is above it. If you would rather have it somewhere else (the Home screen's row of four, or the Table screen), it is a small move.
2. **Hot-seat managers open their reports from their own Fixtures**, not from the shared results screen that all the managers look at together after a week. That screen can hold up to eight managers' results and I did not want to add a button to each line without asking.
3. **The report puts the home side on the left throughout**, as the score does, and picks out your own club's name in amber. (Before the update it listed your own eleven first.)

## 9. Proof that the simulation and the approved balance are unchanged

Everything below was run on the Stage 2 build, `1.8.0-ratings2`. What was run again on the build you are now being sent, after the three screens were laid out afresh, is in the update at the head of this report. The game's own files (`engine.js`, `ui.html`, `sw.js` and the two built pages) did not change from the moment the run began: their checksums were taken at the start and checked at the end, and building again gives the same two pages byte for byte.

| What was checked | Result |
|---|---|
| **All 33 test suites**, the 30 from before and the three new ones | All pass. One needed a correction to the test itself: see the first note below. |
| **Tactics balance** against its approved record | Identical, all 89 lines. |
| **Retraining balance** against its approved record | Identical, all 105 lines. |
| **Training balance** (200 worlds, ten seasons) against its record | Identical, all 104 lines. |
| **Ratings, shots and assists** (the Stage 1 measurements, 72,300 matches) | Identical in every line. The only lines that differ are the eleven that give saved-game sizes (section 7). |
| **The match pictures** | 198 frames, 61,248 player pictures and 1,717 ground tiles pixel for pixel; 36 recorded matches the same in every event and every position; every box on the match screen where it was. |
| **Every screen against the Stage 1 build**, 195 stops at two sizes | 298 of 390 identical in every word and control. 82 were added to on purpose and lost nothing: the title screen, How to play, Saved games, the result screen, Fixtures, the player's page and every view of the Squad screen (one button). 10 are the new screens. |
| **The saved games after those journeys** | Identical apart from the match records, with one exception that is the correction you authorised: see the second note. |
| **Under `?rules=1.8` against the frozen candidate** | Every screen identical apart from the title screen and Saved games (the export and load controls, which are a safeguard and not a rule, so they work under both switches) and How to play (the new sentences about saving, and one sentence corrected during the training milestone and reported then). No ratings, reports or statistics appear. |
| **Keyboard** | Every control at every stop is reached by Tab, has a name and shows a focus ring. See the third note. |
| **Layout at five sizes**, 360 pixels to 1920 | Nothing wider than the screen, off it, cut short or too small. See the third note. |
| **Saved games, both directions**, against Stage 1, the training milestone, the 1.8.0 candidate, 1.7.0 and 1.6.0 | All ten runs pass. Format 4. |
| **Long play, hair, speed on a slowed phone** | Pass. No more than 1% of frames slower than 30 a second. |
| **The records in a real browser** | 18 checks pass. |
| **Failed saves in a real browser** | 26 checks pass. |
| **The new screens at 360 and 384 pixels** | Nothing wider than the screen on any of the five. |

**Three notes, so that nothing is hidden.**

1. **One test was corrected after the run began.** The extra-time suite compares this engine with the engine as you approved it at Stage 1. When the stored match reports gained their four figures (section 7), that comparison rightly noticed them and failed. I changed the test to leave those four figures out, by name and by place, and to check them against the match instead; it then passes, 39 checks. The engine was not changed to make it pass.
2. **One saved game differs by one goal, and it is the authorised correction.** In one of the three journeys the saved game at the end differs from the Stage 1 build's in a single figure: one player's season goals read 12 where they read 13. I played the same journey again with the correction switched off and the saved game is then identical to the Stage 1 build's, as are all 390 screens. The player happens to be a free agent whose figures were carried into the new season, which is the quirk in section 6; that is why last season's count was still there to be seen.
3. **Two audits were taught about the hidden file chooser.** "Load a game from a file" works through a file chooser that is invisible, takes no touch and is hidden from screen readers; the button is the control. The keyboard audit first listed it as a control Tab does not reach, and the layout audit as a target too small to tap. I changed both audits to pass over an element that is shown to nobody and takes no touch, and ran them again in full. I did not change the game to satisfy them.

**Not run here:** Safari and Firefox (section 3), and your Galaxy itself.

## 10. Decisions for you

1. **The screens**, on your Galaxy: approve, or tell me what to change.
2. **Export and Load from a file on the Galaxy**: does it work there?
3. **The free agent's counters** (section 6): correct them as a narrow change, or leave them.
4. **The pictures and the assist** (section 5): leave as documented, or ask for the proposal.
5. **Whether to begin Stage 3**, the scouting rules and their balance. I will not start it without your word.

## 11. Where it is and how to check it

* **Branch** `milestone-3-ratings`. Pushed. Not merged, not deployed, not tagged.
* **The game:** `soccer-manager-91.html` opens from disk. Play a match, then **Match report**; Home, **Fixtures**, tap a played match; Squad, a player; Squad, **Season statistics**; Home, **Saves** for export and import.
* **The three commits:** the extra-time correction (`84956ef`); the failed-save safeguard (`60512a2`); the screens (`b277e3c`).
* **The update of 29 November, afternoon** (the three after-match screens laid out to your screenshots) is the commit after those, on the same branch.
* **Unmoved, checked on GitHub after the push:** `main` and tag `v1.7.0` at `cde3c8f`; `milestone-1-tactics` and `release-1.8.0-rc1` at `6baa8d0`; `milestone-2-training` at `37e642f`.
* **To run:** `python3 build.py`, then `node test-extra-time-goals.js`, `node test-save-safeguard.js`, `node test-match-reports-ui.js`; `node tools/save-failure-probe.js . pictures` and `node tools/report-shots.js . pictures` need Playwright.
* **Kept for the proof:** `legacy/engine.ratings1.js`, the engine exactly as it stood when you approved Stage 1.
