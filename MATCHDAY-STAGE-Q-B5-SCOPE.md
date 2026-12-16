# Stage Q, Q-b5: response to John's consolidated interface review

**16 December 2026, revised for the whole list. For John to agree before any implementation. Nothing in the game has been changed.**

Your list arrived in full at 13:11 and is kept word for word in `MATCHDAY-STAGE-Q-B5-BRIEF.md`: 23 items, sections 1 to 17. A first copy at 12:29 was cut short at UI22, and a first version of this note answered that copy. This version replaces it. It answers your section 16 in the order you ask: each item on your seven questions, the three kinds of change, the relative complexity of the seven you name, then the plan, the estimates, what could be deferred, the decisions and the assumptions.

**What changed from the first version:** UI22 is answered in full and UI23 is new; the plan follows your work packages A to E; I now recommend the development build (UI04) first, not last; decisions D13 to D15 are added and D1 is settled.

Every item was checked against the game as it stands at commit `036e7e3`, build `1.8.0-matchday-qb4c`. Where the list asks a question, the answer was found by running the game, not only by reading the code. The figures are printed by two read-only tools, `tools/qb5-scope-probe.js` and `tools/first-paint.js`; their output is kept in `tools/reference/qb5-scope-probe.txt` and `tools/reference/qb5-first-paint.txt`.

## 1. In short

* **I agree with all 23 items.** For three I recommend something other than the way the list puts it: UI13 (the limit is a scout benefit), UI21 (a different cure for the exploit) and UI09 (figures for the opposition go beyond the scout levels you approved; your decision).
* **Three kinds of change** (section 2): 12 are straightforward interface changes, 7 are more substantial technical changes, and 4 touch the rules of the game and wait for your agreement.
* **Eight findings change the scope** from what the list assumes (section 3).
* **Recommended plan** (section 8): your packages A to E with three adjustments, in five build checkpoints and a closeout. **Plan on twelve working days of mine**, plus your review at each stop; at the pace of the last five checkpoints it could be nearer eight.
* **Nothing needs deferring to Q-c or Q-d.** Three follow-ups belong there (section 9).
* **Fourteen decisions are open** (section 7), each with my recommendation. Q-b5a can start on your word; only D11, D12, D14 and D15 bear on it.

## 2. The three kinds of change

| Kind | Items | What it means |
|---|---|---|
| Straightforward interface changes | UI01, UI02, UI03, UI05, UI06, UI07, UI11, UI12, UI15, UI19, UI20, UI23 (and Q14 from the backlog) | A screen changes. No rule, no result, no saved game. The engine file is not touched. |
| More substantial technical changes | UI04, UI08, UI09, UI10, UI14, UI16, UI17 | Still no rule or result changes, but a new step in the flow, a new way of watching, new screens, or the way the game is built and tested. |
| Rules of the game: investigated, waiting for your agreement | UI13, UI18, UI21, UI22 | The investigation you ask for is in this note. Nothing is built until you approve the solution, and for UI18 until you have seen a balance run. |

## 3. What I found that changes the scope

**3.1 The match is committed earlier than the list assumes (UI09, UI10).** Today the week is played and saved the moment you press **Play the match** on Home (**Ready for kick-off** in a hot-seat game, once the last manager is ready). The Matchday screen with **Watch the match** and **Instant result** comes after that: the result already exists and only the way of seeing it is left to choose. A Back to Club button on that screen could undo nothing. So the pre-match comparison and Back to Club need a new step between Home and the week being played. That is a change to the flow, not a button. It is sound to do: reading a scout report and the team figures changes nothing in the game (the saved game is the same text before and after five readings, and the week then played is the same week).

**3.2 The 40-player limit is a scout benefit, not a display limit (UI13).** The number of names a search brings back is set by the scout's grade: 5 for Useless, 10 for Average, 20 for Good, 40 for Excellent. His reach is set the same way (his own division only; one division either side; the whole league; the whole league and Europe). You saw "the best 40" because you had an Excellent scout. Paging through everything for every grade would remove that ladder. A Good scout also shows potential only for the players in his latest search, so paging would hand him the Excellent scout's knowledge as well.

**3.3 The staff exploit is real, and there is a second one (UI21).** Tested in a Division 4 game: with the scout left at Average, the week's staff wages are £830. With an Excellent scout all week they are £1,780. Hiring an Excellent scout, reading his full report and a 40-name search, then making him Useless before playing the week costs **£660**: less than doing nothing, with the same results. Staff can be changed any number of times, at once, for nothing ("Paid weekly, no notice needed"), and the wage charged is for whoever is employed at the moment the week is played.
* **Scout:** exploit confirmed, as above. His work is information read on the spot; his wage is charged later.
* **Youth coach:** a second exploit. The summer intake reads his grade once, as the season ends. Over 12 test seasons, an Excellent youth coach hired for the last week only produced exactly the intake of one employed all season (2.00 prospects with 27.2 points of room to grow, against 1.00 and 14.5 with none), for £35,980 in staff wages over the season against £81,900.
* **Coach and physio:** no gap found. Training, injuries and recovery are all worked out in the same weekly settlement that charges the wage, so the grade paid for is the grade that did the work. This is from reading the code; each would get its own test when the rule is built.
* **A one-change-a-week limit would not close it.** A manager could read his Excellent scout's reports at the start of a week, then make that week's one change to Useless, and hire again the next week: full reports every week at half the wage. It does nothing for the youth coach either.
* **Reloading cannot be stopped by any rule.** The game saves after every action, but a named save or an exported file made before hiring can be loaded again afterwards. That costs the manager everything else done since, and is true of every decision in the game.
* Recorded in the backlog as Q32.

**3.4 Your safety figures are the Fallen giant's (UI18).** A balance of £20,000, upkeep of £2,598 a week, +10 safety at £173,000 and support drifting towards 3,420 are that start with Liverpool's ground of 43,300 seats. It is built to be hard: safety is set to 40 ("poor") and a Division 1 ground is filled by Division 4 crowds. In a Classic start a Division 4 ground holds 4,000 to 10,000, and +10 safety costs £16,000 to £40,000 (£29,000 at the median ground of 7,200). The complaint still holds in general, though, and the figures say more than the list does:

| | Starting safety | Reads as | Median ground | +10 safety | Holding safety level for a season | Share of a season's turnover |
|---|---|---|---:|---:|---:|---:|
| Division 1 | 67 to 92, median 80 | sound or excellent | 33,300 | £133,000 | £139,860 | 5.1% |
| Division 2 | 57 to 82, median 70 | 97% sound or better | 21,600 | £86,500 | £90,720 | 6.2% |
| Division 3 | 47 to 72, median 60 | 52% sound, 48% tired | 11,800 | £47,000 | £49,560 | 6.9% |
| Division 4 | 37 to 62, median 50 | 4% sound, 75% tired, 20% poor | 7,200 | £29,000 | £30,240 | 9.7% |
| Fallen giant (Liverpool) | 40 | poor | 43,300 | £173,000 | £181,860 | 28.1% |

* Safety work costs 40p a seat a point, so the price follows the size of the ground, not the size of the club. A seat in a new stand costs £120. So +10 safety costs more than 1,000 new seats at any ground over 30,000, which is more than half of Division 1.
* Safety falls 0.25 a week (10.5 a season), **for a club with a human manager only**. Computer clubs' grounds never age, are never fined and never spend on safety. That is how they "manage" it: they do not.
* Crowd trouble can happen only below 45, at a home match, with a chance of 5% at 35 and 10% at 25. The fine is £2 a head of that day's crowd; safety falls 3 more and the board's confidence 3. Below 25 the ground holds 60% of its capacity.
* **As the figures stand, a small club is better off letting safety go.** A Division 4 club that never spends pays about £2,200 in fines in its first season, £6,900 in its second and £10,900 in its third, against about £30,000 a season to hold safety level. The restriction to 60% of capacity begins in the second season, and at a ground that is usually less than half full it costs little. So the present price does not make safety matter; it makes ignoring it the sensible choice. A lower price would make the decision a real one.

**3.5 The wage bill is for 52 weeks, not 42 (UI16).** Player wages are paid for 42 weeks and then for ten more in one sum in the summer; staff and upkeep are paid for 42. By the engine's rules the costs in your illustration are £1,227,656 a season, not £1,029,756, and the loss against £647,000 is **£580,656**, not £382,756. The £197,900 between them is the summer wage bill. How to play mentions it and the season review shows it, but the Money screen does not, and it is charged all at once. That alone would explain a manager being caught out.

**3.6 Numbers for the opposition's strength go beyond what you approved for scouts (UI09).** On 30 November you chose what each grade of scout reveals (your "Option B") and closed Milestone 3 on the footing, as the handover records it, that its approved mechanics and screens are not to be reopened unless a genuine defect is found. Under it a scout never gives the opposition's strength as a number: an Average scout says their side is stronger than yours, level or weaker, and a Good scout says the same line by line, within bands of 3% and 4%. Exact figures for defence, midfield and attack are more than that. It is your decision to make and it can be done; it is flagged because it changes an approved information level and the season-long worth of each scout would need measuring again against the six limits you set.

**3.7 Removing the Penalties and free kicks card takes one thing off the report that is shown nowhere else (UI23).** The score header at the top of the report already marks a goal "pen" or "free kick" and has a "Pen missed" row with the taker, the minute and what became of the kick, so every penalty stays on the report. What only the card shows: who gave each one away and how, how far out a free kick was, and the direct free kicks at goal that did not score. Over a test season that last group was 1,597 of 1,703 free kicks at goal, in 74% of matches. They stay in the match record and in the shot totals. The card also reads "No penalty and no direct free kick at goal in this match" in 18% of reports (213 of 1,205), which may be part of why it looks odd. The kick-by-kick table of a penalty shoot-out is a separate card drawn by the same code; I would keep it.

**3.8 Starting youth players can come from the existing maker, and computer clubs have no youth teams (UI22).** A youth team is kept only for a club with a human manager: after each of 40 test seasons none of the 127 other clubs had a youth player. So there is nothing to apply to computer clubs and no wider balance effect from them. The summer intake's own rule can make the two starting players. For a grade 1 academy with no youth coach in Division 4 it gave skill 15 to 33 (mean 23.2, at clubs whose first-team squad averaged 32.9), ages 16 to 18, and 10 to 20 points of room to grow (mean 15.3). That is a prospect, not a star. One care: youth players are trained on the game's random numbers every week, so with them a game unfolds differently from its first week. The established pinned results are kept by making the two players an option of game creation, which the New game screen turns on.

Smaller findings:

* **UI01:** there is no old startup screen as such. Before the game's script has been read (it is most of a 16 MB file) the page shows its bare background in the old blue, with nothing on it; the dark look is applied only when the script first runs. Measured: blue (0, 85, 170) before, dark (7, 19, 30) after.
* **UI06:** every match of the week already carries its real attendance: all 1,205 matches of a test season, cups and Europe included. Only the latest week is kept, which is the week the Results screen shows. Nothing would be made up.
* **UI11:** the format you ask for is already there. "38 ▲15" is drawn in amber wherever the scout's grade allows potential to be seen. What is missing is the column heading and a legend on the screen; today the triangle is explained only in How to play.
* **UI14:** the earlier text viewer was a five-second clock with a list of events, removed at version 1.2.0 in November; I could not find its code in the repository's history. A better base exists: the watched match's own events and commentary are ready in about 50 ms with no pictures built, and hold about 32 events of the kinds you list in a match. A text match built on them is the same match by construction.
* **UI17:** a weekly statement can reconcile to the pound. Every movement of money in the game goes through one function into a ledger; working back through a season's 190 entries from the closing balance gave the opening balance exactly.
* **UI13, a side finding:** a Useless scout's five names are drawn afresh at every search (ten searches of one brief showed 47 different players), so searching again and again defeats his limit. The draw also uses the game's own random numbers, which matters in the rules-on game, where a game keeps its own numbers so that nothing done before kick-off can change a result. Recorded in the backlog as Q33.

## 4. Each item on your seven questions

For each item: **1** whether I agree; **2** concerns or another recommendation; **3** what can be reused; **4** what it depends on; **5** effort, in my working time; **6** what it means for balance, saved games and performance; **7** how it is tested and accepted.

Every checkpoint is also held by the full regression of 74 suites (read against the three known exceptions, with every threshold as it is), by pictures of each changed screen at phone size and on a desktop, and by the standard game, the rules-on preview and a hot-seat game each played through the changed screens. That is not repeated under each item.

### Startup, main menu and Club Home

**UI01. Remove the old startup screen.** Straightforward. Package A.
1. Agree.
2. It is not a screen but the page's bare background before the script has been read (section 3). The cure is that the page starts dark with the game's name on it from the first thing the browser draws. Nothing is delayed: it shows only for as long as the script takes to read.
3. The Premium Dark colours and the title's wordmark.
4. Nothing.
5. 1 hour.
6. None on any of the three. The script is read exactly as now.
7. The first-paint reading gives the dark colour before the script runs, on the phone file and the site file; a before and after picture.

**UI02. Main menu footer.** Straightforward. Package A.
1. Agree.
2. The line goes from the title screen. An "About the game" section at the end of How to play holds the version, the acknowledgement, the club names line and the usage and privacy words.
3. How to play and its existing Usage counts section.
4. The closeout's rewrite of How to play.
5. 1 hour.
6. None.
7. No footer on the title screen; all four things readable under About; the usage switch still works.

**UI03. Club Home update notification.** Straightforward. Package A.
1. Agree.
2. The title screen's What's new button keeps its own "(updated)" mark, so an update is still announced once, in the right place.
3. Nothing new.
4. Nothing.
5. Half an hour.
6. None.
7. Home shows no notice in a new browser or after an update; This week holds the pre-season line only, when there is one.

**UI04. Development build section.** More substantial. Package A, done first.
1. Agree.
2. The card shows today because the version name contains "-matchday". I would switch the development tools by the build, not by the name: `python3 build.py` makes the customer game with none of them, and a separate development file carries all of them, with its own saved games, never deployed. I would also move two other testing aids out of the customer game: "Measure the match frame rate" (What's new) and "Send a test ping" (How to play). Decision D12.
3. The way the rules-on preview and the comparison build are made now.
4. The review tools are referred to on 33 lines of the game's code, and 9 test suites and 5 tools use them; they run against the development file afterwards. Q-c needs the development file for its measurements. **Recommended first, as its own commit with its own full regression,** before any screen changes: the test plumbing then changes while nothing else does, so any failure is the split's and nothing else's, and every build you review from then on is the customer game as it will be.
5. Half a day to a day, including its regression.
6. None for balance. The development file keeps its own saved games, as the previews do, so no real save is touched. No measurable effect on performance.
7. The customer file is searched for every development tool and holds none; the development file holds all of them; every suite passes against the right file; the rules-on preview and the comparison build still build.

### Fixtures, results and scouting

**UI05. Fixtures screen.** Straightforward. Package A.
1. Agree.
2. The asterisk is also used on the Results screen and on the week's results list, with the same footnote on cup weeks. I would change all three: "aet" or "pens" beside the score, and "Neutral" in place of "N" for a final. The hint "Tap a match you have played for its report" stays, on its own.
3. The match records already say how each match was settled.
4. UI06 and UI07 (the same result rows).
5. 1 to 2 hours.
6. None.
7. A tie settled in extra time, one on penalties and a final read correctly on Fixtures, Results and the week's results at 360 px wide; no footnote anywhere.

**UI06. Results screen attendances.** Straightforward. Package B.
1. Agree.
2. Only the latest week's results are kept, which is the week the screen shows; there is no earlier history to show and none would be made up. Offered, not on the list: every club already keeps its last ten home crowds, so an average home crowd could be shown beside the league table without new data. Say if you want it.
3. The attendance already carried by every result of the week.
4. UI05 and UI07.
5. 1 to 2 hours.
6. None. It only reads.
7. Every row of every division, both cups and Europe shows the recorded figure, with separators, equal to the match record's (checked over a season of weeks); the longest club names still fit at 360 px; a final shows the neutral ground's crowd.

**UI07. Clickable results.** Straightforward. Package B.
1. Agree.
2. In a week with a European tie as well, each of your two results opens its own report. In a hot-seat game a manager opens only his own club's, as now.
3. The report screen, and the Fixtures screen's way into it.
4. UI05 and UI06.
5. 1 hour.
6. None.
7. Results on a chosen division, into the report and Back: the same division is showing; the same from a cup week and from the week's own results screen; the amber is kept; another manager's report cannot be opened.

**UI08. Scout report presentation.** More substantial. Package B.
1. Agree.
2. Presentation only. The grade is shown once at the top; the same facts are regrouped by subject (their season; form and team news; strength; how they play). A poorer scout's report is simply shorter, with one line saying what kinds of information a better scout would add, never the information.
3. All of the engine's scout report and the present rows.
4. UI09, which shows a digest of the same report; UI08 is built first so that the two share their rows.
5. Half a day.
6. None. The engine's report is not touched.
7. For each of the four grades and each kind of opponent (a computer club, a club with a human manager, a European tie) the new report holds exactly the facts the present one holds, no more and no fewer: a test compares the two sets. The hot-seat privacy checks are kept as they are. The scouting screens suite names the four present cards and is rewritten, with the reason in the suite.

### Matchday

**UI09. Pre-match team comparison.** More substantial. Package C.
1. Agree, with one decision for you (D3): figures for the opposition, or today's stronger, level or weaker.
2. Section 3.6. If figures: none from a Useless scout, one overall figure from an Average scout, defence, midfield and attack from a Good or Excellent one, and never for a side with a human manager. Both sides on one fixed scale, the scale of the figures already on your Squad screen (34, 39, 42 for the test club, against 41, 37, 38 for its next opponent). A European tie is compared against your European eleven and gives no forecast, as now. Beneath the bars, only what the grade allows of the existing report: style, pressing and mentality, who is missing, who is in form.
3. The Squad screen's figures and the scout report's facts. Nothing new is worked out.
4. UI10 (it is the same new step), UI08, D3. The line that says who stands in for an unavailable substitute, on Home today in the rules-on game, is carried onto this screen.
5. 1 day.
6. Information only. If D3 is figures, the worth of each scout over a season is measured again against the six limits before the checkpoint closes. Nothing is stored. It is read fresh each time it opens, which costs nothing a player would notice.
7. Your own figures equal the Squad screen's; the opponent's appear only as the grade allows, at each of the four grades, and never for a human manager's side; change the eleven, the formation or the plan, come back, and the screen has followed; the saved game is the same before and after.

**UI10. Back to Club from Matchday.** More substantial. Package C.
1. Agree.
2. Section 3.1: it needs a new step. **Play the match** on Home opens the pre-match screen; **Back to club** leaves it with nothing done; only kicking off plays the week. In a hot-seat game **Ready for kick-off** opens it and the manager confirms there. Where the three ways of following the match are offered is D4.
3. Home's Play action and the present matchday screens. Watch, Instant result and replays are untouched.
4. UI09 and UI14. The test harness presses Play in one place, and 36 test and tool files play weeks through the Play and Instant buttons; each change is written down in the file.
5. Half a day to a day.
6. No effect on balance. Nothing is written by entering or leaving. No effect on performance.
7. Entering and leaving ten times leaves the saved game the same text, the week not advanced and no money moved, in the standard game, the rules-on game (where the game's own random numbers must also be untouched) and a hot-seat game for each manager; closing the game on that screen and opening it again returns to Home with nothing played.

**UI14. Restore the text-based match viewer.** More substantial. Package C, its own checkpoint.
1. Agree.
2. The earlier viewer cannot be reused (section 3), but most of this one already exists: the watched match's own clock, score, commentary line and event log, shown without the pitch. Proposed: ninety minutes in about 50 seconds, pausing briefly at goals and sendings-off; extra time and a shoot-out follow at the same pace, kick by kick; Skip at any time; with the substitution rules on it stops at half-time for the same decisions as the watched match (D5). Nothing is shown before the clock reaches it.
3. The match's events and commentary, the event log's lines, the scoreboard and clock, Skip, and the half-time screens. No new engine code.
4. UI10 (where the choice is made), D4, D5.
5. 2 days. The weakest estimate in the plan: the half-time path, extra time, shoot-outs and two human managers in one match each need their own check.
6. No effect on balance; nothing about a viewing is saved, as now. Performance: lighter than the watched match, since no pictures are built.
7. One match followed all three ways, and skipped, gives the same record, score, scorers and cards, held by a test over a season of one club's matches including extra time and a shoot-out; ninety minutes measured at 60 seconds or under; the half-time stop works and its decisions are applied; hot-seat; reduced motion and screen readers.

### Player tables, transfer market and league tables

**UI11. Skill and potential presentation.** Straightforward. Package B.
1. Agree.
2. "38 ▲15" in amber is already how potential is drawn, in eleven places. What is added: the heading "SK / POT" and the line "▲ Potential skill increase" under each table where a triangle can appear. With a scout who cannot judge potential, the line says so. If the heading does not fit the Squad table at 360 px you will see the alternatives at the checkpoint.
3. The one function that draws the triangle everywhere, and the one rule that decides who may see it.
4. UI15 (the same player page).
5. 2 hours.
6. None. The scouting restrictions are the same rule as today.
7. Squad, training, For sale, Free, scout results, a browsed club, rival managers' players and Youth all carry the heading and the line; at each scout grade the triangles shown are exactly those shown today (a test compares); nothing depends on hovering.

**UI12. Custom transfer budget.** Straightforward. Package B.
1. Agree.
2. The price filter is in the scout's brief (Any price, To £50k, To £150k, To £500k); the For sale list is 6 to 12 names and has none, and I would leave it so. All four stay and Custom is added, with a box for your own maximum. To know: the filter compares a player's valuation, and a club asks more than that for a player it has not listed, so the label will say "valued up to".
3. The search already takes any figure.
4. UI13.
5. 1 to 2 hours.
6. None.
7. A custom £250,000 brings back only players valued at or under it; the four present choices work as before; the box takes a phone's number keyboard; the brief does not pass to the next manager in a hot-seat game.

**UI13. Transfer market pagination.** Rules: waiting for your agreement. Package E (moved from B).
1. Agree in part. The limit is a scout benefit (section 3.2), so I would not page for every grade.
2. Recommended (D6): pages of 40 for an Excellent scout only, who already knows every player's potential; the other grades keep 5, 10 and 20, and their line says how many the scout brought back of how many fitted. And make a Useless scout's five names the same for the same brief in the same week (Q33).
3. The present search and its table.
4. D6, UI12. It needs a small change in the engine's search, which is why it sits with package E.
5. Half a day with Q33.
6. Balance: the recommended form leaves the ladder of scouts as it is; paging for every grade would flatten it. No effect on saves or performance.
7. An Excellent scout: every match appears once across the pages, with Previous and Next and a line such as "Showing 1 to 40 of 123, page 1 of 4"; the other grades return exactly what they return today; ten searches of one brief by a Useless scout give the same five.

**UI15. Clickable players from league statistics.** Straightforward. Package B.
1. Agree.
2. No new profile is needed: the player screen and its bid already work for any player at any club.
3. The player screen, the bid and the Back path.
4. UI11.
5. 1 hour.
6. None.
7. Each top scorer opens his page; Back returns to the same division's table; the page reached this way is the same page reached through the market, restrictions included (a test compares); your own players open their own page.

### Club finances

**UI16. Forecast annual operating profit or loss.** More substantial. Package D.
1. Agree.
2. Section 3.5: the forecast must count wages for 52 weeks. Proposed, worked out from the engine's own rules and never stored:
   * Income for the season: league gates, season tickets sold, the sponsor actually signed, television money, league prize money at the place the board expects.
   * Running costs for the season: player wages for 52 weeks (the summer bill shown as its own line), staff, youth team, ground upkeep, overdraft interest at today's balance.
   * The difference: operating profit or loss.
   * Kept apart, below it: transfer fees paid and received, building and safety work, loans taken and repaid, with the repayments still to come.
   * A line saying what it cannot know: cup runs, results and crowds.
   * Offered (D7): the balance expected at the end of the season if nothing changes, and the number of weeks until the overdraft limit at the present rate.
3. The engine's own figures for crowds, prices, prize money, the sponsor and wages. "Turnover" on the Money screen today is 15 home league gates, television money and a sponsor of the usual size; in a test season it read £244,200 where the season really brought in £274,222.
4. UI17 (the same screen); UI21, which changes what a week's staff wage is.
5. 1 day.
6. No effect on the rules; it is information, though it will change how people play, which is its purpose. Nothing is saved. No effect on performance.
7. For seasons played without decisions, the forecast's cost lines at week 1 equal what the season then charges, to the pound; its income lines are compared with what the season brought in and the spread reported; the forecast moves at once when a player is signed or sold, staff change or a stand is ordered; one-off movements never appear in the operating result.

**UI17. Weekly financial statements.** More substantial. Package D.
1. Agree.
2. Recent becomes a statement: one row a week with the net movement and the closing balance, the week in hand marked as such, money in and out told apart by sign as well as colour, each week opening to its entries. The summer's entries (television money, prize money, summer wages) get a row of their own. The game keeps the latest 200 entries: about a season for a quiet club, fewer weeks for a busy one. I would raise that to 400 (D8).
3. The ledger, whose entries already carry their season and week.
4. UI16. The ledger's length is a figure in the engine, so that part waits for package E.
5. 1 day.
6. No effect on balance. Saves: none at first; the longer ledger adds about 10 KB to a saved game of 790 KB, in the same shape, so nothing needs converting. A game saved before this shows as far back as its ledger goes and no further. No effect on performance.
7. Over whole seasons with transfers, loans and building: every week's closing balance is the one before plus its net movement, the last equals the balance, and each opened week's entries add up to its net; an older save's statement equals its ledger; readable at 360 px.

### Ground and stadium

**UI18. Starting safety levels and improvement costs.** Rules: waiting for your agreement. Package E.
1. Agree that both the starting level and the price need changing.
2. Section 3.4 answers your six questions. First candidates, counted exactly for the start and by arithmetic for the price:

| Starting rule | Division 4 | Division 3 | Division 2 | Division 1 |
|---|---|---|---|---|
| Now: 45 + 40 x prestige/64, plus or minus 8 | 37 to 62, median 50; 20% poor | 47 to 72, median 60 | 57 to 82, median 70 | 67 to 92, median 80 |
| Candidate: 60 + 25 x prestige/64, plus or minus 8 | 52 to 74, median 63; 70% sound, 30% tired, none poor | 58 to 80, median 69 | 65 to 86, median 75 | 71 to 93, median 82 |

Prestige is a club's standing when the game starts: 0 for the smallest club of Division 4, up to 63 for the biggest of Division 1. Safety reads as excellent from 80, sound from 60, tired from 45, poor from 25 and dangerous below that.

| Price of safety work | Division 4 median (7,200) | Division 1 median (33,300) | Liverpool as Fallen giant (43,300) | +10 dearer than 1,000 seats above |
|---|---|---|---|---:|
| Now: 40p a seat a point | +10 £29,000; £30,240 a season to hold level (9.7% of turnover) | +10 £133,000; £139,860 (5.1%) | +10 £173,000; £181,860 (28.1%) | 30,000 seats |
| 25p | +10 £18,000; £18,900 (6.0%) | +10 £83,500; £87,413 (3.2%) | +10 £108,500; £113,663 (17.6%) | 48,000 seats |
| Candidate: 20p | +10 £14,500; £15,120 (4.8%) | +10 £66,500; £69,930 (2.6%) | +10 £86,500; £90,930 (14.0%) | 60,000 seats |

   * The largest ground in a new game holds 45,000, so at 20p safety work is never dearer than the same money's worth of seats unless a manager has built well beyond that.
   * With the candidate start the median Division 4 ground is 72 weeks of play from the first risk of crowd trouble if nothing is spent (63 down to 45); today it is 20 weeks (50 down to 45). The fall of 10.5 a season, the fines and the restriction stay as they are, so safety still has to be paid for. At 20p, holding it level costs a small club about £15,000 a season, against fines that reach about £11,000 a season by the third year of neglect, with the restricted ground and the board's displeasure on top. That is a real choice; at £30,000 a season it is not.
3. The present rules, with two figures changed. No new mechanism.
4. D9. A different starting safety changes when a crowd-trouble draw is made, so seasons with the new start unfold differently; the change is made behind a switch so the established pinned results still hold with it off.
5. Half a day for the balance run and its note, half a day to build once agreed.
6. Balance: this is a balance change, for clubs with a human manager only; computer clubs are not affected. Saves: no existing game's safety is changed; the new price would apply to every game (D9). No effect on performance.
7. Before you agree: a balance run of several seasons with and without, showing money by division, sackings by the bank and fines. After: the starting levels counted over 200 new games match the agreed rule; sample grounds are priced as agreed; with the switch off every pinned result is as before; an existing save loads with its safety as it was.

**UI19. Remove ticket pricing advice.** Straightforward. Package A.
1. Agree.
2. The sentence you quote is one of four the screen chooses between, each followed by the same closing line; all go. On the suggested price (you ask for a view): I would remove the row "At £X (suggested)" and its "Use £X" button as well, because that price is worked out as the one at which a usual crowd just fills the ground, which is the answer to the puzzle (D11). The ticket price, the usual gate and takings at that price, the four price buttons and the division's going rate, as a plain figure, stay.
3. The figures already on the screen.
4. UI20 (the same screen).
5. 1 hour.
6. The pricing model is not touched. None otherwise.
7. None of the four sentences or the closing line appears in any of the four states (selling out, dear, cheap, about right); the facts remain; the price buttons work.

**UI20. Remove stadium expansion advice.** Straightforward. Package A.
1. Agree.
2. The paragraph is built from the average fill, one of three sentences about where support is heading, and one of three verdicts ("Spend on players, not concrete" is one). The verdicts go, all three, and so does the "Last 2" line. I would keep where support is heading as a plain figure, since it is a forecast and not advice (D11). The bar carries its percentage.
3. The figures already on the screen.
4. UI19.
5. 1 hour.
6. None.
7. In each state (plenty of room; big games sell out; demand has outgrown the ground) no verdict appears; capacity, upkeep, support, the big game figure, home crowds, sold-out matches and the safety warnings are all there; the percentage on the bar equals average crowd over capacity.

### Staff

**UI21. Staff changes and potential wage exploit.** Rules: waiting for your agreement. Package E.
1. Agree that there is an exploit. I recommend a different cure from one change a week.
2. Section 3.3 gives the findings role by role. Proposed (D10): for each role the game notes the best grade employed during the week, and the week's wage is that grade's. Dismissing someone lowers the wage from the next week. Nobody is charged twice and no change is refused, so there is nothing to tell the manager about when he may next change. The Staff screen says what this week's wage will be and why. For the youth coach, the summer intake counts the lowest grade employed from week 22 on, and the Youth screen says so.
3. The weekly settlement and the Staff screen.
4. D10; UI16, whose forecast shows the staff wage; How to play's line on staff.
5. The investigation is done. Half a day to a day to build.
6. Balance: a manager who does not change his staff pays to the pound what he pays today; only the exploit costs more. Computer clubs never change staff. Saves: a few numbers are added to each club with a human manager, filled in for older saves as they load, with nothing charged for the past. The note travels with the saved game, so closing the game, reloading the same save or passing the phone cannot shed it. No effect on performance.
7. The two exploits run again and shown closed: an Excellent scout used and dismissed is charged at £1,780 for that week, and a youth coach hired for the last week gives the intake of the grade held since week 22. Hire and keep: charged once. Dismiss and hire again in one week: charged once, at the best grade. An unchanged staff: the same wages as today over a pinned season. A save and reload in the middle of a week keeps the note.

### Youth academy

**UI22. Starting youth team players.** Rules: waiting for your agreement. Package E.
1. Agree: two players at the start.
2. Section 3.8. Proposed (D13): the two are made by the summer intake's own rule for the club's academy and youth coach as they stand at the start (grade 1, no coach), so they are ordinary prospects; one is a goalkeeper if the club has fewer than two. Every club with a human manager gets two, at every kind of start; in Relegation scrap they are at the club taken over at Christmas. Computer clubs get none, because they have no youth teams. An existing save gets none. The Youth screen says "Next intake: the end of this season" whether or not the team is empty. Not changed: a manager who later moves to another club finds its youth team as it is.
3. Yes: the existing maker, asked for two players at game creation.
4. D13; UI21's rule for the youth coach; How to play.
5. Half a day.
6. Balance: two prospects about ten points of skill below a Division 4 first team, for clubs with a human manager only. They are paid £40 a week each from the first week (£3,360 a season for the pair). If the squad is short at the season's end the existing rule promotes them first. Saves: new games only. No effect on performance. They are made as an option of game creation which the New game screen turns on, so every established pinned result is untouched; new pinned results are recorded for games made with it.
7. A new game of each kind of start, with one to eight managers, has exactly two youth players at each human manager's club, aged 16 to 18, with skill and potential inside the intake's range (counted over 200 new games); none at any computer club; a save made before this loads with its youth team as it was; the first summer intake still arrives and the limit of ten holds; a game made without the option is the same game as today.

### Match reports

**UI23. Remove Penalties and Free Kicks section.** Straightforward. Package A.
1. Agree.
2. Section 3.7. The card goes, with its "No penalty and no direct free kick at goal in this match" line. Penalty goals, direct free-kick goals, missed penalties and cards stay in the score header. No longer listed on the report: who gave a penalty or free kick away, how far out a free kick was, and direct free kicks that did not score. I would keep the separate Penalty shoot-out card (D14).
3. The score header, which already marks them.
4. Q14 (the same screen). The match reports suite reads the card and is changed to read the header and the record, with the reason in the suite.
5. 1 hour.
6. None. The match record, the engine and every statistic are untouched; the card is a view of the record, not the record.
7. No report shows the card, with or without set pieces, old record or new; the header still shows penalty goals, free-kick goals and missed penalties; the shoot-out card is as it was; the stored record of a season's matches is identical before and after.

## 5. The relative complexity of the seven you name

From most to least. "Risk" is the chance of the estimate moving, not of anything going wrong in the game.

| | Item | Effort | Why it is where it is | Risk |
|---|---|---|---|---|
| 1 | The text match (UI14) | 2 days | Little new code, but many paths to prove: half-time with the rules on, extra time, shoot-outs, two managers in one match, Skip, and equivalence with the other two ways | Highest |
| 2 | The pre-match navigation (UI09, UI10) | 2 days together | A new step in the weekly flow, in three kinds of game; the harness and 36 test and tool files follow it; the scouting balance run if figures are shown | High |
| 3 | Ground safety economics (UI18) | 1 day | Two figures to change, but they have to be agreed from a balance run, and pinned results move with the new start | Medium: the rounds of agreement |
| 4 | Financial forecasts (UI16) | 1 day | The rules are known and nothing is stored; the work is in getting every line right and proving it against played seasons | Medium |
| 5 | Weekly statements (UI17) | 1 day | The data exists and reconciles to the pound; the work is the screen on a phone | Low |
| 6 | The staff exploit (UI21) | Half a day to a day | Investigated and confirmed; a small rule, a small addition to the saved game | Low |
| 7 | Starting youth players (UI22) | Half a day | The existing maker does it; the care is keeping established results as they are | Low |

## 6. The existing backlog

* **Q14, historical match reports.** Goes with package B. The line a man played is already in each report row, so the position is corrected outright. His name is in the game's list of players until the season he left in has ended, and in the week's own match records; where neither holds it the present words stay as the safe fallback. No new storage, as you asked on 11 December.
* **V15, the half-time interface.** Nothing is outstanding against it: the one defect found (Q15, a change offered that could not be made) was corrected at Q-a, and nothing on this list touches the half-time screen. The text match stops at the same half-time screen as the watched match. Q29 (no whistle when a stoppage runs past the end of a half) is a matter for the rules-on match timeline and stays with the substitution-rules work.
* **V16, matchday options, navigation and transitions.** Answered by UI09, UI10 and UI14.
* **V17, the management screens.** Answered by the rest of this list.
* **Preferred substitutes and stand-ins.** Built and verified at Q-a (Q13 and Q16, `test-bench-fill.js`): a manager's named substitutes are never overwritten, and a stand-in for an unavailable one is named on Home and marked on the Squad screen. Nothing is outstanding. The one link to this list is under UI09: the stand-in line moves with the fixture onto the new pre-match screen.
* **Q32 and Q33**, recorded by this review: the staff wage gap (UI21) and the Useless scout's redrawn names (UI13).
* **Q-c and Q-d items** are untouched and stay on the road: the setup stopwatch, Q17, Q23, Q25, Q30, Q31, the Galaxy baseline, the landscape camera cases, the portrait goalpost measurement, the striped shirt, the smallest-size boots, the main stand figures, the 13 edge-on flag pictures.

## 7. Decisions I need from you

| # | Question | My recommendation |
|---|---|---|
| D1 | The rest of the list. | Settled: the whole list arrived at 13:11. |
| D2 | Which exceptions to the feature freeze do you agree, by name? The candidates: UI18, UI21, UI22, UI13 with Q33 (D6), the ledger's length (D8) and the scouting figures (D3). | Those and nothing else. Each is built behind a switch or an option, so that with it off the game is proved to play exactly as before. |
| D3 | UI09: how is the opposition's strength shown? **A:** figures by scout grade: Useless none; Average one overall figure; Good and Excellent defence, midfield and attack. **B:** today's stronger, level or weaker, drawn as bars, with figures for your own side only. | A, as you ask, never for a side with a human manager, and with the scouting balance measured again before the checkpoint closes. |
| D4 | UI10 and UI14: where do the three ways of following a match go? **A:** on the pre-match screen itself in a one-manager game (the same number of taps as now), with hot-seat managers confirming Ready there and choosing how to follow when the phone comes round. **B:** a separate Kick off step for everyone, then the choice. | A. |
| D5 | UI14: ninety minutes in about 50 seconds, pausing briefly at goals and sendings-off; goals, shots saved and off the woodwork, bookings, injuries, substitutions, disallowed goals and penalties shown; Skip at any time; the half-time stop as now when the substitution rules are on. | As described. |
| D6 | UI13: **A:** pages of 40 for an Excellent scout only, the other grades as now. **B:** pages for every grade. **C:** leave it. And: make a Useless scout's five names the same for the same brief in the same week. | A, and yes. |
| D7 | UI16: the forecast is for the whole season as the club stands today, with wages for 52 weeks. Add two more lines? The balance expected at the end of the season if nothing changes, and the number of weeks until the overdraft limit at the present rate. | Yes to both. They are forecasts, not advice, and they answer the question the list raises: will the money run out, and when. |
| D8 | UI17: raise the ledger from 200 entries to 400? | Yes, with package E. It adds about 10 KB to a saved game of 790 KB. |
| D9 | UI18: starting safety of 60 + 25 x prestige/64, plus or minus 8, and safety work at 20p a seat a point (the tables are under UI18). Does the Fallen giant keep its 40? Does the new price apply to existing games? | These as first candidates, to be confirmed by a balance run before you agree them. The Fallen giant keeps 40; the price applies to every game; no existing game's safety is touched. |
| D10 | UI21: **A:** the week's wage for each role is the wage of the best grade employed at any time that week, with no limit on changes. **B:** one change a week for each role. And for the youth coach: the summer intake counts the lowest grade employed from week 22 on. | A, and yes. A closes the exploit without limiting anybody or charging twice; B leaves it half open (3.3). |
| D11 | Advice wording. UI19: remove the suggested price row and its "Use £X" button too? UI20: keep where support is heading as a plain figure? And the other advice lines in section 12. | Remove the suggested price and its button. Keep where support is heading as a plain row. Section 12: your call, line by line. |
| D12 | UI04: done first, as its own commit and regression? And move "Measure the match frame rate" and "Send a test ping" into the development build as well? | Yes to both. |
| D13 | UI22: two players, made by the summer intake's rule, at every human manager's club at every kind of start; none for computer clubs or existing saves; made as an option the New game screen turns on. | As described. |
| D14 | UI23: remove the card and accept that unscored direct free kicks and who gave a penalty away are no longer listed on the report; keep the Penalty shoot-out card. | Yes. |
| D15 | The plan of section 8: your packages with three adjustments, five build checkpoints and a closeout. Or four stops, with D joined to A and B, and the text match to the pre-match step. | Five and a closeout, as you suggest for the text match and the money screens. Four stops would save about a day. |

## 8. Recommended plan, work packages, checkpoints and timeline

**Your packages, with three adjustments.**

1. **UI04 is done first, inside package A,** as its own commit with its own full regression (the reasons are under UI04).
2. **UI13 moves from B to E.** It is a rule question (D6) and needs a small change in the engine. With it moved, packages A, B and D do not touch `engine.js` at all, and prove it by the file's checksum.
3. **Q14 joins B.** How to play and the new About section are rewritten once, at the closeout, when the rules they describe are settled.

**Package E is investigation and proposals first, as you say.** This note is the investigation for UI21, UI22 and UI13. For UI18 the balance run comes to you with Q-b5a. Nothing in E is built until you have approved each solution.

| Stop | Build | Package | Items | The engine | My working time |
|---|---|---|---|---|---|
| **Q-b5a** | `1.8.0-matchday-qb5a` | A and B | UI04 first; then UI01, UI02, UI03, UI05, UI19, UI20, UI23; UI06, UI07, UI08, UI11, UI12, UI15; Q14. With it, on paper: the UI18 balance run | Not touched | 3 days |
| **Q-b5b** | `1.8.0-matchday-qb5b` | D | UI16, UI17 | Not touched | 2 days |
| **Q-b5c** | `1.8.0-matchday-qb5c` | C, first part | UI09, UI10 | Information added to the scout report only, if D3 is A | 2 days |
| **Q-b5d** | `1.8.0-matchday-qb5d` | C, second part | UI14 | Not touched | 2 days |
| **Q-b5e** | `1.8.0-matchday-qb5e` | E, as approved | UI18, UI21, UI22, UI13 with Q33, the ledger's length | Rule changes, each behind a switch or option | 2.5 days |
| **Closeout** | `1.8.0-matchday-qb5f` | | How to play and About; the closeout note; the final regression; the customer file, the development file and the rules-on preview | Not touched | 0.5 day |

* **By package:** A 1.5 days (UI04 with its regression is nearly half of it); B 1.5 days; C 4 days; D 2 days; E 2.5 days, the UI18 balance run included; closeout half a day. **Twelve working days of mine in all.**
* **How firm that is:** it is the sum of the efforts given item by item in section 4, and it is not an optimistic figure. Each of the last five checkpoints, from Q-b2 to the flag replacement, took about a day with its regression, so the six stops could come in nearer eight days. I would rather you planned on twelve.
* **Overall:** twelve working days and six reviews. If each review comes back within a day, that is about three and a half weeks from your go-ahead, not counting days neither of us works over Christmas. The elapsed time depends as much on the reviews as on the building.
* **Each stop** ends with the full regression (about an hour with nothing else running), pictures of every changed screen, a short note, and files to play on your Galaxy. From Q-b5a on that is the customer file as it will be, with the development file and the rules-on preview beside it.
* **A picture first.** For the five new or reshaped screens (the scout report, the pre-match screen, the text match, the forecast and the statement) you see the proposed layout at phone size before it is built, as the Stage Q plan promised. That is inside the estimates.

## 9. What could be deferred to Q-c or Q-d

**Nothing on the list is better deferred.** Each item stands on its own, Q-c needs the development build (UI04) for its measurements, and Q-c is better measured on a settled interface.

Three follow-ups belong in the later stages and are recorded there:

* **Q-c:** how quickly the new screens draw joins "general interface responsiveness"; a week's processing under the new rules joins "weekly game processing"; the text match gets a figure of its own (tap to first event) beside tap to first picture. Your controlled benchmark on the Galaxy S23 Ultra, with several alternating runs at the start and at the end of Q-c, is recorded as you describe it.
* **Q-d:** long careers on the final rules (safety, staff, youth); the forecast and the statement across seasons, changes of club and a hot-seat game of eight.
* **The substitution-rules work:** Q33's part that matters only with the rules on, if it is not taken in package E.

If you want Q-b5 shorter, two things can move without harm: package E can follow Q-c (nothing in Q-c depends on it, though Q-d's long playtests should be played on the final rules), and UI14 is the largest single item.

## 10. Assumptions and uncertainties

* **The estimates are my working time on the test machine.** Each stop includes one full regression. A regression that has to be run again adds about an hour and a half.
* **Elapsed time depends on your reviews,** which I have counted at a day each.
* **No new artwork is needed** and none is assumed: the new screens are words, figures and bars.
* **Every flow change is built for both the standard game and the rules-on preview.** The substitution rules stay off in the standard game.
* **Where the estimates are weakest:** the text match (its paths); the safety figures (how many rounds it takes to agree them); the pre-match figures, if the scouting balance run shows a limit passed, in which case I would come back to you with fewer figures or the bands; the harness change across 36 files, which is mechanical but wide; whether "SK / POT" fits the Squad table at 360 px.
* **If a regression shows a defect in what is already built,** it is investigated when found, as you have asked for anything touching results, statistics or saves, and reported; that can add time.
* **Not assumed:** any change to a match result, any reset of a saved game, any relaxing of a threshold.

## 11. The safeguards of your section 14, and what holds each

| You ask to preserve | What holds it |
|---|---|
| Existing authoritative match results | Packages A, B and D leave `engine.js` untouched, proved by its checksum. The matchday work only shows what the engine has settled. |
| Rules-off engine behaviour and established regression fingerprints | Every rule change is behind a switch or a creation option. With them off every pinned result must match as it does today. New results are recorded only for the new rules, once, with the reason. Nothing is re-recorded simply because it fails. |
| Rules-on engine integrity | The rules-on suites are kept as they are; the new screens are checked to leave a rules-on game's own random numbers untouched. |
| Watched, skipped and unwatched match equivalence | The equivalence suite is extended to the text match: one match, every way, one record. |
| Deterministic save and reload behaviour | The reload suites are kept, and a reload is checked at each point of the new flow. |
| First-half immutability | Not touched. The text match reads the settled first half as the watched match does. |
| Half-time management and substitutions | Not touched. The text match stops at the same half-time screen. |
| Financial accuracy and reconciliation | The statement's reconciliation is a test over whole seasons; the forecast's cost lines are checked against what seasons then charge. |
| Historical statistics | No record is changed. UI23 removes a view, not data. |
| Player eligibility and scouting restrictions | The same rules decide as today; tests compare what each grade sees before and after. |
| Hot-seat privacy and functionality | The existing privacy checks are kept, and each new screen is checked with several managers. |
| Offline play | Still one file that needs nothing from the network to play; it is played through with every outside request refused, as the test pages already are. |
| Existing save compatibility and migration | The save suites and the compatibility tool are run at every stop; older saves load and play on; the backup before an upgrade is kept. |

Also held: no made-up match events or history; every testing threshold as it is; all work on `milestone-4-matchday`; no merge to main, deployment, release tag, history rewrite, or switching on of the substitution rules in the standard or production build.

## 12. Advice wording not on the list

Under your principle (give the information, not the decision) these read as advice too. None is changed until you say.

1. A player at another club: "Clubs rarely sell for less than that, and they hate selling at all. Around £X might work; £Y is hard to refuse", with the three bid buttons it goes with.
2. Your own player for sale: "Cheaper sells faster", with the Quick, Fair and Dear price buttons.
3. Ground, new stand: "Only worth it if you're turning people away."
4. Ground, safety: "Spend on it before the FA notices." The facts beside it (it falls every week; below 45 there is a risk of crowd trouble and fines; below 25 capacity is restricted) are the risk warnings you want kept.
5. Home, in a week with no match: "A good week for hard training."
6. Squad, training: "Hire a scout to see who has room to improve."
7. Pre-season: "Back yourselves" on the per-win sponsor, and "Cheap tickets bring cash now but most of those fans would have paid on the gate anyway."
8. How to play repeats several of these ("Build a stand only when the Ground tab says you're turning people away") and is rewritten at the closeout in any case.

## 13. Recorded from the rest of your message

* **Already approved and not reopened** (your section 11): the Premium Dark design; the Saved Games screen as it stands, with its browser slots and export and import; the matchday artwork, the linesman's flag included; the locked Blender D2 and Floyo artwork; the pace of 2.0, shoot-outs included; the graphical matchday; the save functions and safeguards; no video recordings for routine reviews. The artwork observations held for Q-d stay there.
* **The road** (your section 15): Q-b5, then Q-c, then Q-d, then Milestone 5 and Milestone 6, with the Q-c and Q-d contents as you list them, the limits and the observations Q25, Q30 and Q31 as documented, and the setup targets of about 300 ms and 250 ms under consideration without cost to the picture or the game's integrity.
* **Later amendments** (your section 17): further interface changes may come once there is an initial final version, each weighed on its importance, its complexity and its effect on the launch. For now these 23 items are the Q-b5 review.
* **Nothing is implemented** until you have reviewed this response and agreed the scope, the timeline and the checkpoints.

## 14. Where the figures come from

* `tools/qb5-scope-probe.js`: staff wages and the scout; the youth coach over 12 seasons; the scout's search by grade; the readings that change nothing; starting safety over 200 new games; a Division 4 club that never spends on safety (60 games of three seasons); a season's money by kind and the ledger; the attendances of a season; the text match's events; the summer prospects of 40 seasons and the computer clubs' youth teams; a season's penalties and direct free kicks. Output: `tools/reference/qb5-scope-probe.txt`. Runs gave the same figures, the one timing apart.
* `tools/first-paint.js`: the page before and after its script has run. Output: `tools/reference/qb5-first-paint.txt`.
* The candidate figures under UI18 are counted over every club place and every equally likely offset for the starting rules, and are arithmetic on the median grounds for the prices. They are candidates, not results: the balance run comes first.
* Both tools read the game and write nothing. No file of the game was changed for this review.
