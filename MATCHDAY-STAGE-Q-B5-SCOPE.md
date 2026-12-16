# Stage Q, Q-b5: scope review of John's interface list

**16 December 2026. For John to agree before any implementation. Nothing in the game has been changed.**

John's list (16 December 2026, 12:29; kept word for word in `MATCHDAY-STAGE-Q-B5-BRIEF.md`) asks us to "review the requirements, agree the scope, identify technical dependencies and establish realistic timelines before implementation begins." This is that review.

Every item was checked against the game as it stands at commit `036e7e3`, build `1.8.0-matchday-qb4c`. Where the list asked a question, the answer was found by running the game, not only by reading the code. The figures are printed by two read-only tools added with this note, `tools/qb5-scope-probe.js` and `tools/first-paint.js`; their output is kept in `tools/reference/qb5-scope-probe.txt` and `tools/reference/qb5-first-paint.txt`.

## 1. In short

* **The list arrived cut short.** It says 23 items. The text stops part of the way through UI22 (the youth team), and UI23 and anything after it did not arrive. Please send the rest; nothing below depends on it, but the timeline does not yet include it.
* **Of the 22 items that arrived, 14 change screens only**, with no change to a rule, a result or a saved game: UI01, UI02, UI03, UI05, UI06, UI07, UI08, UI11, UI12, UI15, UI16, UI17, UI19, UI20.
* **Three change the matchday flow** without changing any result: UI09, UI10 and UI14. They are the largest piece of work.
* **Four change the rules of the game** and so need the feature freeze lifted for them by name: UI18 (safety), UI21 (staff), UI22 (youth), and UI13 if the limit is changed. UI09 as written reopens the scouting levels you closed in Milestone 3.
* **One changes how the game is built**: UI04, the separate development build.
* **Six findings change the scope** from what the list assumes. They are in section 2.
* **Proposed plan: four checkpoints, about eight working days of mine**, plus your review at each. Section 7.
* **Twelve decisions are needed from you.** Section 3, each with my recommendation.

## 2. What I found that changes the scope

**2.1 The match is committed earlier than the list assumes (UI09, UI10).** Today the week is played and saved the moment you press **Play the match** on Home (**Ready for kick-off** in a hot-seat game, once the last manager is ready). The Matchday screen with **Watch the match** and **Instant result** comes after that: the result already exists and only the way of seeing it is left to choose. A Back to Club button on that screen could undo nothing. So the pre-match comparison and Back to Club need a new step between Home and the week being played. That is a change to the flow, not a button. It is sound to do: reading a scout report and the team figures changes nothing in the game (the saved game is the same text before and after five readings, and the week then played is the same week).

**2.2 The 40-player limit is a scout benefit, not a display limit (UI13).** The number of names a search brings back is set by the scout's grade: 5 for Useless, 10 for Average, 20 for Good, 40 for Excellent. His reach is set the same way (his own division only; one division either side; the whole league; the whole league and Europe). You saw "the best 40" because you had an Excellent scout. Paging through everything for every grade would remove that ladder. A Good scout also shows potential only for the players in his latest search, so paging would hand him the Excellent scout's knowledge as well.

**2.3 The staff exploit is real, and there is a second one (UI21).** Tested in a Division 4 game: with the scout left at Average, the week's staff wages are £830. With an Excellent scout all week they are £1,780. Hiring an Excellent scout, reading his full report and a 40-name search, then making him Useless before playing the week costs **£660**: less than doing nothing, with the same results. Staff can be changed any number of times, at once, for nothing ("Paid weekly, no notice needed"), and the wage charged is for whoever is employed at the moment the week is played.
* **Scout:** exploit confirmed, as above. His work is information read on the spot; his wage is charged later.
* **Youth coach:** a second exploit. The summer intake reads his grade once, as the season ends. Over 12 test seasons, an Excellent youth coach hired for the last week only produced exactly the intake of one employed all season (2.00 prospects with 27.2 points of room to grow, against 1.00 and 14.5 with none), for £35,980 in staff wages over the season against £81,900.
* **Coach and physio:** no gap found. Training, injuries and recovery are all worked out in the same weekly settlement that charges the wage, so the grade paid for is the grade that did the work. This is from reading the code; each would get its own test when the rule is built.
* **A one-change-a-week limit would not close it.** A manager could read his Excellent scout's reports at the start of a week, then make that week's one change to Useless, and hire again the next week: full reports every week at half the wage. It does nothing for the youth coach either.
* **Reloading cannot be stopped by any rule.** The game saves after every action, but a named save or an exported file made before hiring can be loaded again afterwards. That costs the manager everything else done since, and is true of every decision in the game.
* Recorded in the backlog as Q32.

**2.4 Your safety figures are the Fallen giant's (UI18).** A balance of £20,000, upkeep of £2,598 a week, +10 safety at £173,000 and support drifting towards 3,420 are that start with Liverpool's ground of 43,300 seats. It is built to be hard: safety is set to 40 ("poor") and a Division 1 ground is filled by Division 4 crowds. In a Classic start a Division 4 ground holds 4,000 to 10,000, and +10 safety costs £16,000 to £40,000 (£29,000 at the median ground of 7,200). The complaint still holds in general, though, and the figures say more than the list does:

| | Starting safety | Reads as | Median ground | +10 safety | Holding safety level for a season | Share of a season's turnover |
|---|---|---|---:|---:|---:|---:|
| Division 1 | 67 to 92, median 80 | sound or excellent | 33,300 | £133,000 | £139,860 | 5.1% |
| Division 2 | 57 to 82, median 70 | 97% sound or better | 21,600 | £86,500 | £90,720 | 6.2% |
| Division 3 | 47 to 72, median 60 | 52% sound, 48% tired | 11,800 | £47,000 | £49,560 | 6.9% |
| Division 4 | 37 to 62, median 50 | 4% sound, 75% tired, 20% poor | 7,200 | £29,000 | £30,240 | 9.7% |
| Fallen giant (Liverpool) | 40 | poor | 43,300 | £173,000 | £181,860 | 28.1% |

* Safety work costs 40p a seat a point, so the price follows the size of the ground, not the size of the club. A seat in a new stand costs £120. So +10 safety costs more than 1,000 new seats at any ground over 30,000, which is more than half of Division 1.
* Safety falls 0.25 a week (10.5 a season), **for a club with a human manager only**. Computer clubs' grounds never age, are never fined and never spend on safety.
* Crowd trouble can happen only below 45, at a home match, with a chance of 5% at 35 and 10% at 25. The fine is £2 a head of that day's crowd; safety falls 3 more and the board's confidence 3. Below 25 the ground holds 60% of its capacity.
* **As the figures stand, a small club is better off letting safety go.** A Division 4 club that never spends pays about £2,200 in fines in its first season, £6,900 in its second and £10,900 in its third, against about £30,000 a season to hold safety level. The restriction to 60% of capacity begins in the second season, and at a ground that is usually less than half full it costs little. So the present price does not make safety matter; it makes ignoring it the sensible choice. A lower price would make the decision a real one.

**2.5 The wage bill is for 52 weeks, not 42 (UI16).** Player wages are paid for 42 weeks and then for ten more in one sum in the summer; staff and upkeep are paid for 42. By the engine's rules the costs in your illustration are £1,227,656 a season, not £1,029,756, and the loss against £647,000 is **£580,656**, not £382,756. The £197,900 between them is the summer wage bill. How to play mentions it and the season review shows it, but the Money screen does not, and it is charged all at once. That alone would explain a manager being caught out.

**2.6 Numbers for the opposition's strength go beyond what you approved for scouts (UI09).** On 30 November you chose what each grade of scout reveals (your "Option B") and closed Milestone 3 on the footing, as the handover records it, that its approved mechanics and screens are not to be reopened unless a genuine defect is found. Under it a scout never gives the opposition's strength as a number: an Average scout says their side is stronger than yours, level or weaker, and a Good scout says the same line by line, within bands of 3% and 4%. Exact figures for defence, midfield and attack are more than that. It is your decision to make and it can be done; it is flagged because it changes an approved information level and the season-long worth of each scout would need measuring again against the six limits you set.

Smaller findings:

* **UI01:** there is no old startup screen as such. Before the game's script has been read (it is most of a 16 MB file) the page shows its bare background in the old blue, with nothing on it; the dark look is applied only when the script first runs. Measured: blue (0, 85, 170) before, dark (7, 19, 30) after.
* **UI06:** every match of the week already carries its real attendance: all 1,205 matches of a test season, cups and Europe included. Only the latest week is kept, which is the week the Results screen shows. Nothing would be made up.
* **UI11:** the format you ask for is already there. "38 ▲15" is drawn in amber wherever the scout's grade allows potential to be seen. What is missing is the column heading and a legend on the screen; today the triangle is explained only in How to play.
* **UI14:** the earlier text viewer was a five-second clock with a list of events, removed at version 1.2.0 in November; I could not find its code in the repository's history. A better base exists: the watched match's own events and commentary are ready in about 50 ms with no pictures built, and hold about 32 events of the kinds you list in a match. A text match built on them is the same match by construction.
* **UI17:** a weekly statement can reconcile to the pound. Every movement of money in the game goes through one function into a ledger; working back through a season's 190 entries from the closing balance gave the opening balance exactly.
* **UI13, a side finding:** a Useless scout's five names are drawn afresh at every search (ten searches of one brief showed 47 different players), so searching again and again defeats his limit. The draw also uses the game's own random numbers, which matters in the rules-on game, where a game keeps its own numbers so that nothing done before kick-off can change a result. Recorded in the backlog as Q33.

## 3. Decisions needed

| # | Question | My recommendation |
|---|---|---|
| D1 | The rest of the list: the end of UI22, UI23 and anything after it. | Please send it. I will add it to this review before anything starts. |
| D2 | Is the feature freeze lifted, by name, for UI18, UI21, UI22 and (if changed) UI13, and for the rule changes in D6 and D10? | Yes for those and nothing else. Each is built behind a switch, so that with the switch off the game is proved to play exactly as before. |
| D3 | UI09: how is the opposition's strength shown? **A:** figures by scout grade: Useless none; Average one overall figure; Good and Excellent defence, midfield and attack. **B:** today's stronger, level or weaker, drawn as bars, with figures for your own side only. | A, as you ask, never for a side with a human manager, and with the scouting balance measured again before the checkpoint closes. |
| D4 | UI10 and UI14: where do the three ways of following a match go? **A:** on the pre-match screen itself in a one-manager game (the same number of taps as now), with hot-seat managers confirming Ready there and choosing how to follow when the phone comes round. **B:** a separate Kick off step for everyone, then the choice. | A. |
| D5 | UI14: ninety minutes in about 50 seconds, pausing briefly at goals and sendings-off; goals, shots saved and off the woodwork, bookings, injuries, substitutions, disallowed goals and penalties shown; Skip at any time; the half-time stop as now when the substitution rules are on. | As described. |
| D6 | UI13: **A:** pages of 40 for an Excellent scout only, the other grades as now. **B:** pages for every grade. **C:** leave it. And: make a Useless scout's five names the same for the same brief in the same week. | A, and yes. |
| D7 | UI16: the forecast is for the whole season as the club stands today, with wages for 52 weeks. Add two more lines? The balance expected at the end of the season if nothing changes, and the number of weeks until the overdraft limit at the present rate. | Yes to both. They are forecasts, not advice, and they answer the question the list raises: will the money run out, and when. |
| D8 | UI17: the game keeps the latest 200 ledger entries: about a season for a quiet club, fewer weeks for a busy one. Raise it to 400? | Yes, with the rule changes. It adds about 10 KB to a saved game of 790 KB. |
| D9 | UI18: starting safety of 60 + 25 x prestige/64, plus or minus 8 (Division 4 then starts at 52 to 74, median 63, none poor; Division 1 at 71 to 93), and safety work at 20p a seat a point (Division 4 median: +10 for £14,500, £15,120 a season to hold level). Section 4 has the tables. Does the Fallen giant keep its 40? Does the new price apply to existing games? | These as first candidates, to be confirmed by a balance run before you agree them. The Fallen giant keeps 40; the price applies to every game; no existing game's safety is touched. |
| D10 | UI21: **A:** the week's wage for each role is the wage of the best grade employed at any time that week, with no limit on changes. **B:** one change a week for each role. And for the youth coach: the summer intake counts the lowest grade employed from week 22 on. | A, and yes. A closes the exploit without limiting anybody or charging twice; B leaves it half open (2.3). |
| D11 | Advice wording. UI19: remove the suggested price row and its "Use £X" button too? UI20: keep where support is heading as a plain figure? And the other advice lines in section 9. | Remove the suggested price and its button: it is the answer to the puzzle. Keep where support is heading as a plain row. Section 9: your call, line by line. |
| D12 | UI04: put "Measure the match frame rate" (What's new) and "Send a test ping" (How to play) in the development build as well? Nothing on the list touches the half-time screen: is that intended? | Yes to the first. Please confirm the second. |

## 4. Item by item

Sizes: **S** up to two hours, **M** about half a day, **L** a day or more. "Screen only" means no rule, no result and no saved game changes.

### Startup, main menu and Club Home

**UI01, the old startup screen. Screen only, S.**
* Found: section 2, smaller findings. It is the page's bare background before the script has been read, not a screen.
* Proposed: the page starts dark, with the game's name in the Premium Dark look, from the first thing the browser draws. No delay is added: it is there only for as long as the script takes to read.
* Depends on: nothing. Checked by the same first-paint reading, on the phone file and the site file.

**UI02, the main menu footer. Screen only, S.**
* Found: one line on the title screen. The usage counts already have a section in How to play; the version, the tribute line and the club names line are nowhere else.
* Proposed: remove the line; add an "About the game" section at the end of How to play holding the version, the acknowledgement, the club names disclaimer and the usage and privacy words.

**UI03, the update notice on Club Home. Screen only, S.**
* Found: a line and a button in the This week card, shown until What's new has been opened. The title screen's What's new button carries its own "(updated)" mark.
* Proposed: remove both from Home. This week then holds the pre-season line only, when there is one.

**UI04, the development build. Build, M.**
* Found: the Development build card shows because the version name contains "-matchday"; a version named as a release already hides it. The review tools are referred to on 33 lines of the game's code, and 9 test suites and 5 tools depend on them.
* Proposed: the development tools are switched by the build, not by the version name. `python3 build.py` makes the customer game with none of them. A separate development file, made the way the two previews are made now, carries all of them, with its own saved games, never deployed. The suites and tools that use the review tools run against the development file. The rules-on preview and the comparison build stay development files.
* Depends on: the test harness and those 14 files. Done last, so that every earlier checkpoint is tested exactly as now.
* Decision: D12.

### Fixtures, results and scouting

**UI05, the Fixtures footnote. Screen only, S.**
* Found: the asterisk is also used on the Results screen and on the week's results list, with the same footnote on cup weeks.
* Proposed: "aet" or "pens" written beside the score in all three places, and "Neutral" in place of "N" for a final. The footnote goes. The hint "Tap a match you have played for its report" stays, on its own.

**UI06, attendances on Results. Screen only, S.**
* Found: section 2. Real attendances for every match of the week shown, every division, both cups and Europe.
* Proposed: a right-hand column with comma separators, laid out to fit a 360 px phone. A final shows the neutral ground's crowd.
* Offered, not on the list: every club already keeps its last ten home crowds, so an average home crowd for every club could be shown beside the league table without new data. Say if you want it.

**UI07, clickable results. Screen only, S.**
* Found: the report exists for each of your matches this season and the Fixtures screen already opens it.
* Proposed: your club's line on Results opens the same report (the European one too), and Back returns to Results on the same division or competition. The amber stays.
* Depends on: the navigation suite gains the new path.

**UI08, one consolidated scout report. Screen only, M.**
* Found: four cards headed by grade ("What anyone can see", "Average scout", "Good scout", "Excellent scout"), and a note of what a better scout would add.
* Proposed: the grade once at the top; the same facts regrouped by subject (their season; form and team news; strength; how they play). A poorer scout's report is simply shorter, with the one-line note of what a better scout would add, which names kinds of information and never the information. No calculation, restriction or grade benefit changes.
* Depends on: the scouting screens suite, whose checks name the four cards and are rewritten with the reason given in the suite. The hot-seat privacy checks are kept as they are.

### Matchday

**UI09, pre-match comparison. Flow and information, L.**
* Found: sections 2.1 and 2.6. Your own figures for defence, midfield and attack are already on the Squad screen (for example 34, 39, 42); the same reading of an opponent gives figures on the same scale (41, 37, 38 for Doncaster Rovers in the test game).
* Proposed: a pre-match screen with the fixture, the two sides compared in amber and blue bars on one fixed scale, and beneath them what the scout's grade allows of the existing report: style, pressing and mentality, who is missing, who is in form. It is read fresh each time it opens, so it always matches the team, formation and plan picked at that moment.
* Depends on: D3. The grade rules live in one place, the engine's scout report, so the privacy rules cannot be got round. A European tie is compared against your European eleven and gives no forecast, as now.

**UI10, Back to Club. Flow, M.**
* Found: section 2.1.
* Proposed: **Play the match** on Home opens the pre-match screen. **Back to club** leaves it with nothing done. Only kicking off plays the week. In a hot-seat game **Ready for kick-off** opens it and the manager confirms there. Watch, Instant result and replays are untouched.
* Checked by: the saved game being the same text before and after entering and leaving, in the standard game, the rules-on game and a hot-seat game; in the rules-on game the game's own random numbers being untouched; no week advanced, no money moved.
* Depends on: the test harness, which presses Play in one place, and the 36 test and tool files that play weeks through these buttons; each change is written down in the file.

**UI14, the text match. New way of watching, no result changed, L.**
* Found: section 2, smaller findings.
* Proposed: a third choice beside Watch the match and Instant result. A clock, the score, the events as they happen and the commentary line, with no pitch. About 50 seconds for ninety minutes; extra time and a shoot-out follow at the same pace, kick by kick. Skip ends on the same final whistle. With the substitution rules on it stops at half-time for the same decisions as the watched match.
* All three ways only show what the engine has already settled (the whole match, or with the substitution rules on the half in hand), so they cannot differ. A test will hold that: the same match followed all three ways, and skipped, gives the same record.
* Depends on: D4 and D5. The weakest estimate in the plan: the half-time path, extra time, shoot-outs and two human managers in one match each need their own check.

### Player tables, transfer market and league tables

**UI11, skill and potential. Screen only, S.**
* Found: section 2. Who may see potential is unchanged: your own squad with an Average scout; players for sale and in the scout's latest search with a Good one; everybody with an Excellent one.
* Proposed: the heading "SK / POT" on every player table, and the line "▲ Potential skill increase" under each table where a triangle can appear. With a scout who cannot judge potential the line says so. If the heading does not fit the Squad table on a 360 px phone, you will see the alternatives at the checkpoint.

**UI12, custom budget. Screen only, S.**
* Found: the scout's brief offers Any price, To £50k, To £150k and To £500k. The search itself already takes any figure.
* Proposed: the four stay and Custom is added, with a box for your own maximum.
* To know: the filter compares a player's valuation, and a club asks more than the valuation for a player it has not listed. The label will say "valued up to".

**UI13, pages of results. Rule, if changed. S to M.**
* Found: section 2.2 and the side finding.
* Decision: D6.

**UI15, players from the top scorers. Screen only, S.**
* Found: the player screen and the bid already exist and already work for any player at any club.
* Proposed: each row of the top scorers opens that screen; Back returns to the same division's table. No new profile. Scouting and transfer rules apply exactly as they do when the same player is reached through the market.

### Club finances

**UI16, forecast profit or loss. Screen only, M.**
* Found: section 2.5. "Turnover" on the Money screen is 15 home league gates at the usual crowd and price, television money and a sponsor of the usual size. In a test season it read £244,200 where the season really brought in £274,222 (prize money, a cup gate, season tickets and interest are left out of it).
* Proposed, worked out from the engine's own rules and never stored:
  * Income for the season: league gates, season tickets sold, the sponsor actually signed, television money, league prize money at the place the board expects.
  * Running costs for the season: player wages for 52 weeks (the summer bill shown as its own line), staff, youth team, ground upkeep, overdraft interest at today's balance.
  * The difference: operating profit or loss.
  * Kept apart, below it: transfer fees paid and received, building and safety work, loans taken and repaid, with the repayments still to come.
  * It moves the moment a player is signed or sold, staff change or a stand is ordered, because it is read fresh each time.
* A line under it says what it cannot know: cup runs, results and crowds.
* Decision: D7.

**UI17, weekly statements. Screen only, M.**
* Found: section 2, smaller findings. Each entry already carries its season and week.
* Proposed: Recent becomes a statement: one row a week with the net movement and the closing balance, the week in hand marked as such, money in and out in different colours, and each week opening to its entries. The summer's entries (television money, prize money, summer wages) get a row of their own. Balances are worked back from today's balance, so they reconcile exactly; a check in the test suite holds that.
* A game saved before this shows as far back as its ledger goes and no further. Nothing is invented.
* Decision: D8.

### Ground and stadium

**UI18, starting safety and the cost of safety work. Rule, M to L.**
* Found: section 2.4.
* First candidates, counted exactly for the start and by arithmetic for the cost:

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

The largest ground in a new game holds 45,000, so at 20p safety work is never dearer than the same money's worth of seats unless a manager has built well beyond that.

* With the candidate start the median Division 4 ground is 72 weeks of play from the first risk of crowd trouble if nothing is spent (63 down to 45); today it is 20 weeks (50 down to 45). The fall of 10.5 a season, the fines and the restriction stay as they are, so safety still has to be paid for. At 20p, holding it level costs a small club about £15,000 a season, against fines that reach about £11,000 a season by the third year of neglect, with the restricted ground and the board's displeasure on top. That is a real choice; at £30,000 a season it is not.
* Computer clubs are not affected by any of this: their grounds do not age.
* Before you agree the figures: a balance run of several seasons, with and without, showing money by division, bank sackings and fines. That run is part of the checkpoint, before the rule is switched on.
* Existing games: no safety value is changed. Decision: D9.

**UI19, ticket pricing advice. Screen only, S.**
* Found: the sentence you quote is one of four the screen chooses between, each followed by the same closing line. There is also a row "At £X (suggested)" and a button "Use £X". The suggested price is worked out as the price at which a usual crowd just fills the ground.
* Proposed: all four sentences and the closing line go. The ticket price, the usual gate and takings at that price, the four price buttons and the division's going rate (as a plain figure) stay. Decision: D11 for the suggested price.

**UI20, stadium expansion advice. Screen only, S.**
* Found: the paragraph is built from three parts: the average fill, one of three sentences about where support is heading, and one of three verdicts ("Spend on players, not concrete" is one). The "Last 2" line prints crowds without separators.
* Proposed: the verdicts go, in all three versions, and so does the "Last 2" line. Capacity, upkeep, support, the big game figure, home crowds (average and best), sold-out matches and the safety warnings stay. The bar carries its percentage. Decision: D11 for where support is heading.

### Staff

**UI21, staff changes. Rule, M.**
* Found: section 2.3, role by role.
* Proposed (D10, option A): for each role the game notes the best grade employed during the week, and the week's wage is that grade's. Dismissing someone lowers the wage from the next week. Nobody is ever charged twice, and no change is refused. The Staff screen says what this week's wage will be and why. For the youth coach, the summer intake counts the lowest grade employed from week 22 on, and the Youth screen says so.
* The note is kept in the saved game with the club, so closing the game, a reload of the same save or passing the phone in a hot-seat game cannot shed it.
* Depends on: a small addition to the saved game, filled in for older saves when they are loaded (they start with no history, and nothing is charged for the past). How to play's line on staff is rewritten to match.

### Youth academy

**UI22, starting youth players. Rule, M. Incomplete: the item's text was cut off.**
* Found: a new game's youth team is empty; the first intake comes at the end of the first season. A grade 1 academy brings one prospect a summer (the grades bring 1, 2, 3 and 4), one more with a Good or Excellent youth coach. The team holds 10, nobody stays past 21, and each is paid £40 a week.
* Proposed: wait for the rest of your text. Whatever the number, the starting players would be made the way a summer intake is made, and from a separate stream of random numbers, so that the same new game is otherwise the same game as today.
* To know now: youth players are paid from the first week and are trained each week on the game's random numbers, so with them a game unfolds differently from the first week. That is expected, and it is why this sits with the rule changes.

### Already on the backlog for Q-b5

* **Q14:** the match report naming a man who has left as "a player since gone", and showing a player's present position where it should show the line he played. Screen only, S. Goes with the first checkpoint.
* **V15, V16, V17** (half-time, matchday, management screens) were placeholders for this list and are answered by it. Nothing on the list touches the half-time screen (D12).

## 5. Technical dependencies

* **One new matchday step carries three items.** UI09, UI10 and UI14 meet on the same screens and are built and tested together.
* **The test harness.** It presses Play in one place, and 36 test and tool files play weeks through the Play and Instant buttons. UI10 changes that path once. Every change to an existing test is justified in the test, as agreed.
* **The engine.** The first checkpoint does not touch `engine.js` at all, and proves it by the file's checksum. The scouting figures of UI09 are added to the engine's report as information only (no random number, nothing stored), proved as Milestone 3's were. The rule changes (UI13, UI18, UI21, UI22, the ledger's length) are each behind a switch.
* **Pinned results.** Several suites hold whole seasons to recorded results. A different starting safety changes when a crowd-trouble draw is made, and youth players change the weekly training draws, so with the new rules on those seasons unfold differently. The switches are how that stays honest: with them off, every pinned result must still match; with them on, new results are recorded once, with the reason. Nothing is re-recorded simply because it fails.
* **Saved games.** UI21 adds a few numbers to each club with a human manager; the longer ledger adds about 10 KB. Older saves load and carry on; the backup taken before an upgrade is kept as now. Export and import are checked both ways.
* **Hot-seat.** The pre-match screen shows nothing of another manager's side, by the existing rule. Each manager's staff, money and statement are his own club's.
* **The rules-on preview.** Everything is built for both paths; with the rules on, kicking off plays the first halves and the text match stops for half-time.
* **How to play.** Its Money, Staff and ground, Youth, Market and Scout reports sections describe rules and advice that change here. It is rewritten once, at the end, with the new About section.
* **The old look.** The classic look survives behind a hidden switch as a development aid. New screens are drawn for Premium Dark only.
* **Performance.** Nothing here is in the match picture. The setup stopwatch, Q25 and Q30 stay as they are, with their limits. The text match builds no pictures, so it does not meet them.

## 6. The feature freeze

The feature freeze, in force since Stage D closed on 11 December, was confirmed in your message of 15 December. Against it:

* **Rules of the game change:** UI18, UI21, UI22; UI13 if the limit changes; the Useless scout's draw; the ledger's length.
* **An approved information level changes:** UI09, if figures are shown for the opposition.
* **New but changing no rule or result:** UI14 (a way of watching), UI09 and UI10 (a step in the flow), UI16 and UI17 (information), UI04 (the build).
* **Presentation only:** the rest.

Nothing in the first two groups is started until you lift the freeze for it by name (D2).

## 7. Checkpoints and timeline

| Checkpoint | Build | What | Kind | My working time |
|---|---|---|---|---|
| **Q-b5a** Screens and money | `1.8.0-matchday-qb5a` | UI01, UI02, UI03, UI05, UI06, UI07, UI08, UI11, UI12, UI15, UI16, UI17, UI19, UI20, Q14 | Screens only. The engine file is not touched. | 2 days |
| **Q-b5b** Matchday | `1.8.0-matchday-qb5b` | UI09, UI10, UI14 | The flow and a new way of watching. No result changes. | 3 days |
| **Q-b5c** Rules | `1.8.0-matchday-qb5c` | UI13, UI18, UI21, UI22, UI23 if it belongs here, the ledger's length | Rule changes, each behind a switch, on figures you have agreed. | 2 days |
| **Q-b5d** Customer build and closeout | `1.8.0-matchday-qb5d` | UI04, How to play and About, the closeout note | The build, the words, the final regression. | 1 day |

* **About eight working days of mine, plus your review at each of the four stops.** Each checkpoint ends with the full regression (about an hour with nothing else running) and a file to play on your Galaxy. What is not yet counted: the end of UI22 and UI23.
* **The balance run for UI18 comes to you with Q-b5a**, so that its figures can be agreed before Q-b5c begins and that checkpoint does not wait on a second round.
* **Where the estimate is weakest:** the text match (the half-time path, extra time, shoot-outs, two managers in one match) and the safety figures (they depend on what the balance run shows and on how many rounds it takes to agree them). Either could add a day.
* **If you want it sooner:** UI14 is the largest single item, about a day and a half of Q-b5b. Q-b5c can also follow Q-c if you would rather reach the performance work first; nothing in Q-c or Q-d depends on it, but Q-d's long playtests should be played on the final rules.

## 8. How each checkpoint will be checked

* **Every checkpoint:** the full regression of 74 suites, read against the three known exceptions (the setup stopwatch, Q25, Q30), with every threshold as it is; before and after pictures of each changed screen at phone size and on a desktop; the standard game, the rules-on preview and a hot-seat game each played through the changed screens.
* **Q-b5a:** the engine file's checksum unchanged; the statement's balances reconciled against the ledger over whole seasons; the forecast's lines recomputed independently from the engine's rules; the navigation paths (Results to a report and back; top scorers to a player and back).
* **Q-b5b:** the saved game unchanged by entering and leaving the pre-match screen; one match followed three ways and skipped, giving one record; no manager shown another's side; a reload at each point of the flow; the scouting balance measured again if D3 is A.
* **Q-b5c:** each rule with its switch off gives every pinned result as before; with it on, the new results recorded with the reason; older saves loaded and played on; the staff exploit and the youth coach exploit run again and shown closed, with no double charge; the balance run before and after.
* **Q-b5d:** the customer file searched for every development tool and found to hold none; the development file found to hold all of them; every suite run against the right file.

## 9. Advice wording not on the list

Under your principle (give the information, not the decision) these read as advice too. None is changed until you say.

1. A player at another club: "Clubs rarely sell for less than that, and they hate selling at all. Around £X might work; £Y is hard to refuse", with the three bid buttons it goes with.
2. Your own player for sale: "Cheaper sells faster", with the Quick, Fair and Dear price buttons.
3. Ground, new stand: "Only worth it if you're turning people away."
4. Ground, safety: "Spend on it before the FA notices." The facts beside it (it falls every week; below 45 there is a risk of crowd trouble and fines; below 25 capacity is restricted) are the risk warnings you want kept.
5. Home, in a week with no match: "A good week for hard training."
6. Squad, training: "Hire a scout to see who has room to improve."
7. Pre-season: "Back yourselves" on the per-win sponsor, and "Cheap tickets bring cash now but most of those fans would have paid on the gate anyway."
8. How to play repeats several of these ("Build a stand only when the Ground tab says you're turning people away") and is rewritten at the end in any case.

## 10. Where the figures come from

* `tools/qb5-scope-probe.js`: staff wages and the scout; the youth coach over 12 seasons; the scout's search by grade; the readings that change nothing; starting safety over 200 new games; a Division 4 club that never spends on safety (60 games of three seasons); a season's money by kind and the ledger; the attendances of a season; the text match's events. Output: `tools/reference/qb5-scope-probe.txt`. Two runs gave the same figures, the one timing apart.
* `tools/first-paint.js`: the page before and after its script has run. Output: `tools/reference/qb5-first-paint.txt`.
* The candidate figures in section 4 are counted over every club place and every equally likely offset for the starting rules, and are arithmetic on the median grounds for the prices. They are candidates, not results: the balance run comes first.
* Both tools read the game and write nothing. No file of the game was changed for this review.
