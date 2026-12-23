# Stage Q, Q-d1: the release game over long careers (checkpoint report, 22 December 2026)

**For John's review and approval.** Q-d1 as he authorised it on 22 December 2026 at 17:04 (`MATCHDAY-STAGE-Q-C4-APPROVAL.md`,
section 13) under the approved plan (`MATCHDAY-STAGE-Q-D-PLAN.md`, sections 5.1 to 5.4, 5.9, 5.13 and 5.14). Build
`1.8.0-matchday-qd1`. Q-d2 does not start until he has reviewed and approved this checkpoint.

## 1. In short

* **Q38 is built** as he chose (Option 2): a club with no youth coach pays nothing for one. Every other grade and role, the
  highest-grade-in-the-week rule and youth development are unchanged, and it applies to existing saves from the next week settled.
  69 new checks pass. At the 42 weeks a season that staff are paid, it saves a club with no youth coach £10,080 a season in
  Division 1, £6,720 in Division 2, £4,704 in Division 3 and £3,360 in Division 4. In 270 test games nothing else changed beyond
  chance (section 3).
* **Q36 is corrected:** `test-contracts.js` now plays the 42 weeks it was written for, where it played one, and fails if it does
  not (section 4).
* **The career runs:** 72 careers and 736 seasons of the customer game, played week by week with every human manager making
  decisions: all five starts, one manager and the most each allows, with and without the starting youth players, 10 seasons each,
  two careers of 25 seasons and the 50-season test he asked for. Every week and every season is checked: the money reconciled to
  the pound 94,059 times, the tables, promotion and relegation, the cups and Europe, the honours and history, ages, contracts,
  youth intakes, careers, and a save and reload at the end of every season (section 5).
* **One class A finding, reported to him at once (section 6, Q42):** in hot-seat, managers sacked together are all offered the
  same club and can all take it. A proposed correction of about a quarter of a day is waiting for his approval. Nothing has
  been changed.
* **Everything else passed.** Five class C observations are recorded and left alone (Q43 to Q47). Apart from Q42, no check failed
  in any career.
* **Saves:** the largest game (eight managers, 25 seasons) stores about 391 KB; a single-player game about 150 KB in its first
  season and 320 KB after 50 (section 8). Whether nine of the largest fit in a phone's storage is measured in the browser in Q-d2.
* **Final regression:** 88 suites, 85 passed. Only the three accepted exceptions failed, with their limits unchanged, and every
  matchday scene is identical to the reference (section 10).
* **Estimate:** Q-d1 used about three quarters of a day of its 1.5. The remaining Q-d estimate is in section 11.

## 2. What Q-d1 covered

| Requirement (plan section; his message) | Where it is |
|---|---|
| Q38, the youth coach wage, first (5.14; his section 4) | Section 3 |
| Q36, `test-contracts.js` (5.13) | Section 4 |
| Extended careers and season transitions; all starts and competitions; single-player and the largest hot-seat games (5.1, 5.2, 5.4; his section 7) | Section 5 |
| The customer release configuration, checked rather than assumed (5.3; his section 8) | Sections 3 and 5 |
| Financial accuracy and historical records (5.9) | Section 5 |
| The 50-season single-player stress test: regeneration, ageing, retirements, finances, records, season numbering, storage growth (his section 7) | Sections 5, 8 and 9 |
| Extreme game states (his section 9) | Section 7 |
| Findings by severity, proposed corrections and estimates (his section 13) | Sections 6 and 11 |

The starting youth players are on by default for new customer games (confirmed to him on 22 December): the New game screen always
gives them to every human manager's club, in all five starts and in hot-seat, and in Relegation scrap to the club taken over at
Christmas. No customer choice turns them off; only the test switches do. Nothing was changed.

## 3. Q38: no youth coach, no youth coach wage

**What changed.** In the engine, `CFG.QB5E.NO_YOUTH_WAGE` and one small function, `staffRoleWage`, which gives every role and grade
its wage from the table, except that no youth coach costs £0. It sits with the Q-b5e rules so that the compatibility switches still
give the Q-b5d game. On the Staff screen, the lowest youth coach grade is now headed "None", as its button and the Youth tab already
called it, with its £0. The Money screens needed no change: they take the wages from the engine.

**What did not change:** the wages of Average, Good and Excellent youth coaches; every grade of coach, physio and scout (Useless
still £80 times the division's rate); the highest-grade-in-the-week rule (an Excellent youth coach hired and dismissed in a week is
paid for that week at his wage, and the weeks after cost nothing); the youth coaching record and the intake's reckoning (the same
week by week with the rule on and off); the starting youth players.

**Existing saves.** Staff wages are paid when a week is settled. A game saved under the old wage keeps every recorded movement and
its balance exactly; the week in progress is settled at the new wage, except that a higher grade noted for that week is still paid;
nothing is refunded or rewritten. Checked in `test-qd1.js`, part 4.

**`test-qd1.js`** (new, 69 checks, with every rule on as the customer build has them):
1. the wages in each division, the other roles unchanged, and the old wages with the rule off;
2. the week at the highest grade, with the Q-b5e cases at the new wages;
3. youth development untouched;
4. existing saves;
5. hot-seat and computer clubs;
6. the screens: the Staff screen's "Youth coach: None" and £0; Summary, Forecast and Statement show what the game charges; with a
   change of youth coach in the middle of a week the forecast's balance for the end of the week is the game's, to the pound.

`test-qb5e.js` and `test-qb5e-ui.js` keep holding the Q-b5e wages as he approved them: Q38 is switched off for their staff wage
parts only, documented in each. No check of either was changed. A fault check (the weekly charge ignoring Q38) is caught by the
new suite.

**The money (his question).** Staff are paid in each of the 42 weeks of a season (counted from the record of a four-season game).

| | A week | A season |
|---|---|---|
| Division 1 | £240 | £10,080 |
| Division 2 | £160 | £6,720 |
| Division 3 | £112 | £4,704 |
| Division 4 | £80 | £3,360 |

**It reaches every computer club.** Every club starts with no youth coach and only a human manager can hire one, so every computer
club (and every European club, at the Division 1 rate) now saves the same each season. I took this to be his intention ("A club
employing no youth coach should pay no youth coach wage"). If he would rather it applied to human clubs only, that is a small change.

**Balance consequences** (`tools/qd1-youth-wage-balance.js`, `tools/reference/qd1/q38-balance.txt`): 90 games for each rule set, 3
seasons each, across Classic, Fallen giant and Skint, the same automated manager and seeds, against a third set measuring chance:
* league points, sackings, promotions, relegations and the whole league's points are unchanged beyond chance (Classic and Skint
  identical to the point; Fallen giant 0.21 points a season lower, against 1.5 points of chance);
* the manager's staff wages fall by the expected £10,000 or so over three seasons, and his balance rises by about the same;
* computer clubs' balances rise by about the expected amounts; their squad wages are unchanged.

**Nothing unexpected.** One thing found along the way that is not Q38's doing is Q47 (section 6).

## 4. Q36: `test-contracts.js`

**The cause:** after each week the game stops on the week's results screen. The suite's loop never pressed Continue there, so
every later turn found no Play button and did nothing. Since Q-b5c, a week played by Instant result has also shown its cards on the
result screen, not after the old animation.

**The correction:** each turn now presses Continue on the week's results first, and reads the cards on whichever screen shows the
match. The suite now fails if it plays fewer than 40 weeks or never sees a card or a suspension. All of this is documented in the
suite.

**Result:** 42 weeks played (to season 2, week 1), cards seen in 28 and a suspension in 6. Contract renewals, expiries and the
season's end ran with no page errors. The suite with its old loop is now caught: "the loop played 1 weeks; it is written for about
45".

The career runs also check contracts throughout: after every season, no player at any club is left out of contract.

## 5. The career runs

**The runner** (`tools/qd1-careers.js`) plays the customer game through its own engine functions. Every approved rule is on, Q38
included; the substitution rules are off (the runner refuses to start otherwise). Every human manager makes decisions each week:
* the team, sponsor and season tickets, ticket prices;
* training and focus, staff (a youth coach hired and dismissed in a week among them);
* contracts, buying, bidding, selling and releasing, free agents;
* the youth team and academy, ground safety and new stands, loans;
* job offers taken or refused, and after a sacking the job the game offers.

The decisions come from the runner's own seeded random numbers, so each career can be played again exactly. They are deliberately
restless: the 72 careers had 738 sackings and 299 jobs taken, far more than people would.

**Coverage:**

| Set | Careers | Seasons each | Seasons in all |
|---|---|---|---|
| main: five starts, 1 manager and the most allowed (8 for Classic and Skint, 4 for the others), 3 seeds, with and without the starting youth players | 60 | 10 | 600 |
| long: one single-player, one eight-manager | 2 | 25 | 50 |
| stress: single-player | 1 | 50 | 50 |
| extreme: boundary states (section 7) | 9 | 4 | 36 |
| **In all** | **72** | | **736** |

**Played:**
* 21,912 league weeks and 8,772 cup weeks;
* every League Cup, FA Cup and European final of every season (736 of each, all three European competitions);
* 11,731 matches to extra time and 12,132 shoot-outs.

**Checked, every week:**
* no error, and the game could always go on;
* every player belongs to the one club that lists him;
* youth teams within ten and squads within twenty;
* every balance a whole number of pounds;
* **each human club's balance moved by exactly what its statement gained (94,059 club-weeks, to the pound).**

**Checked, every season:**
* the league tables add up and are in order;
* two up and two down between each pair of divisions, and sixteen clubs in each;
* both cups and all three European competitions have a winner;
* the honours and every league club's history record the season once, with its place and points;
* season numbers one apart;
* everyone at a club is a year older (1.37 million player-seasons; see Q43 and Q44);
* nobody at a club out of contract;
* at most one youth intake a manager (2,259 intakes);
* every manager's career counts the season;
* the records and the Hall of Fame figures can be read.

**Save and reload, at the end of every season (664 times).** The game is saved as the page saves it and loaded as the page loads it,
then two weeks are played from both copies with the same decisions and the same random numbers. The two must be the same in every
field, and they were. A game loaded and saved twice is also the same as one loaded and saved once.

**A correction to my own plan (told to him on 22 December):** section 5.5 of the plan said a reloaded game must play on identically.
In the customer build that cannot hold, by design, since long before Stage Q: the game's random numbers are not kept in the save
(only the rules-on preview keeps its own). Giving both copies the same numbers is what proves the save loses nothing.

**Result:** apart from Q42, every check passed in every career, with no error and nothing that stopped a game going on.

## 6. Findings, by severity

| # | Class | What | Status |
|---|---|---|---|
| **Q42** | **A** | **Hot-seat: managers sacked together are all offered the same club and can all take it.** The game offers each sacked manager the bottom computer-run club in Division 4 and does not check when he takes it. Two or more managers then run one club; each has his own bids for its players, so a player can be sold twice and stand in two squads. Seen in 12 of the 31 hot-seat careers; reproduced directly (two managers sacked in one week, both offered Gillingham, both at Gillingham). The same weakness exists, by reading the code, for two managers offered one job in the same week. It is in the live 1.7.0 game too. Single-player games cannot meet it. | **Reported to John at once.** Correction proposed (section 11), waiting for his approval. Not changed |
| Q43 | C | A player out of work over the summer is not a year older for the next season. At most one summer each, since unsigned players leave the game after a season. Pre-existing | Recorded |
| Q44 | C | A youth team left at a club a human manager has left never ages, develops or leaves (about 50 players after 50 seasons; 104 after 25 seasons with eight managers). No effect on the football; seen only by a manager who returns to that club. Pre-existing | Recorded |
| Q45 | C | The engine would accept a bid for a player since released; the Transfers screen shows only bids for players still at the club, so a customer cannot | Recorded |
| Q46 | C | A side with fewer than eleven available plays with what it has. Computer clubs do so about twice a season across the whole game (1,364 times in 736 seasons, almost always with ten); a human club only if its manager leaves it short. Pre-existing | Recorded |
| Q47 | C | Over long careers the computer clubs' bank balances grow without limit (Division 1's mean about £2 million in season 1, £10.7 million by season 10, £25 to £31 million later). Their squads do not change: every division's mean age and skill were the same at season 50 as at season 1. Pre-existing; Q38 is a small part of it | For his information |

No class B finding in Q-d1. Q23 (class B, in Q-d3) is untouched until Q-d3.

## 7. Extreme game states

Each was put into a game in season 2 and played on for three seasons with every check running. Existing suites cover the screens
for most of these (`test-save-safeguard.js` for a failed save, `test-qb5b.js` for money in difficulty, `test-youth.js` for the
youth team); these runs add the long view.

| State | What happened | Checks |
|---|---|---|
| 9 injured and 4 suspended of 17 | The selector picked the 4 available; the side played and lost; injuries and bans ran their course; the season finished normally | All passed (see Q46) |
| Too few players | Release refused below 14 ("You cannot go below 14 players.") | All passed |
| Severe financial difficulty (one and a half times the overdraft limit) | The bank's warning, then the sacking and the offer of the bottom club, taken | All passed |
| A bank balance of £2,000,000,000 | Everything reconciled to the pound; no sum lost its precision | All passed |
| Stands built every three weeks with £50 million, the manager kept at his club | Capacity from 5,200 to 20,200, 35,200 and 55,200 at the end of each season; gates, upkeep and safety at that size | All passed |
| A full youth team (academy grade 4, an Excellent youth coach, the manager kept at his club) | 5, then 9, then 10 of 10 after the intakes; never more than ten | All passed |
| The largest squad | 20, and a 21st refused through the engine ("Squad is full (20 max).") | All passed |
| Resignation in mid-season | Offered and took the bottom club | All passed |
| A job taken in mid-season | Moved from Gillingham to Manchester City; the old club's record kept | All passed |

**Still to come:** the largest hot-seat game near the storage limits is measured in the browser in Q-d2, and so are failed and
interrupted saves.

## 8. Save and storage measurements

Measured on the saved game exactly as the page writes it. "Stored" is what the page puts in storage (gzip, then base64); the
text is before packing.

| Game | After season 1 | After 10 | After 25 | After 50 |
|---|---|---|---|---|
| Single-player | 152 KB (764 KB text) | 208 KB | 246 KB | 322 KB (1,545 KB text) |
| Eight managers | 233 KB (1,112 KB text) | 353 KB | 391 KB (1,826 KB text) | |

* The largest single-player saves after 10 seasons were 215 to 218 KB in every start.
* The largest hot-seat saves after 10 seasons: 357 to 361 KB with eight managers, 284 to 288 KB with four.
* Growth is steady: about 3 KB a season single-player, after the first season's 150 KB, and no part of the game grows without
  limit. The statement is capped at 400 movements, the news at 40 items and the free agents at their cap; each club's history and
  the honours grow by one entry a season.
* **For Q-d2:** the active game and eight named slots, all of the largest size, would be about 3.5 MB stored. Q-d2 measures in the
  browser whether that fits, and what a customer sees if it does not.

## 9. The long view (his section 7)

From the 50-season single-player career and the two of 25 seasons:

* **Regeneration and ageing:**
  * each division's mean age stayed between 25.6 and 26.5 for 50 seasons, and its mean skill within a point (Division 1 71.6 at
    season 1 and 71.6 at season 50; Division 4 36.4 and 36.1);
  * squads stay at 16;
  * the number of players in the game rose only from 2,074 to 2,158, the frozen youth teams of Q44 and the free agents included.
* **Retirements:** players leave as the game intends (no retired player is ever left in it; checked every season).
* **Finances:** every human club week reconciled to the pound for 50 seasons. Computer clubs' balances grow without limit (Q47).
* **Historical records and season numbering:**
  * 50 honours entries for 50 seasons, each with every champion and cup winner;
  * every club's history one entry a season;
  * season numbers 1 to 51 with no gap;
  * the records and Hall of Fame figures readable throughout.
* **Storage growth:** section 8.

## 10. Regression and checks of the checks

**Fault checks** (`tools/qd1-fault-checks.sh`, `tools/reference/qd1/fault-checks.txt`). Each fault was put into a scratch copy,
never the repository, and each was caught by the career runner or the suite:
* gate receipts left out of the statement;
* three promoted from each division;
* players not ageing;
* the honours missing a season;
* a player kept without a contract;
* a save that loses each club's training when loaded;
* a league table's points not matching the history;
* `test-contracts.js` with its old loop;
* Q38 ignored by the weekly charge.

**Changes to existing suites, each documented in the suite, no check removed or loosened:**
* `test-presentation-only.js`: the same method as at D-a, Q-a and Q-b5e. The engine of the approved Q-c3 build is kept byte for
  byte as `legacy/engine.qc3.js`, and Q-d1's four listed engine changes, taken out again, must leave it to the letter. The Q-b5e
  check then starts from what is left.
* `test-record.js`: it holds every club's balance to the 1.5.0 engine, and Q38 changes every club's balance by design, so it
  compares with Q38 off, as it already does with the two earlier corrections.
* `test-qb5e.js` and `test-qb5e-ui.js`: section 3.
* `test-contracts.js`: section 4.

**Full regression** (`tools/run-regression.sh` on `239c780`, whose game files are those of `0a28254`; clean tree, all seven
prerequisites prepared and checked; 19:50 to 21:13; `tools/reference/qd1/regression.txt`): **88 suites, 85 passed** (one more suite
than at Q-c4, `test-qd1.js`). The three that did not are the accepted exceptions, failing as before with their limits unchanged:
* Q25 on large desktop screens, 3 of 2,950 frames;
* Q30, 153 frames against 150;
* the setup stopwatch, 421 ms against 400.

**Runs that did not count, and notes:**
* The first full regression, of `0a28254`, was stopped when the presentation-only safeguard failed for want of its Q-d1 layer.
* The second, of `c19518e` (`tools/reference/qd1/regression-first.txt`), found two suites failing outside the exceptions:
  `test-record.js`, corrected as above; and `test-qb5b.js`, stopped by the machine for lack of memory while it ran beside another
  suite (exit 137), which passed in the run that counts.
* While those runs were going I ran three things briefly: a check of the career runner's file (it played its two-season smoke set,
  about two seconds), the presentation-only suite and `test-record.js`. All three happened during the parallel part, not the timed
  suites, and neither of those runs is the one reported. The run that counts had nothing else beside it.
* The machine's session process restarted during the run that counts; the run carried on to the end undisturbed.

**Pictures unchanged:** the strict scene fingerprint, run alone afterwards, is identical to the reference in all 72 scenes
(`tools/reference/qd1/fingerprint.txt`). Q-d1 changes no picture, and the whole-frame checksum suites passed in the regression. The
three repeated whole-frame runs he asked for are in Q-d3 and Q-d6.

## 11. Proposed correction, estimate, and the rest of Q-d

**Q42, proposed correction (about a quarter of a day, from the defect allowance):**
1. A sacked manager is offered a club that no other manager has been offered, so managers sacked together get different clubs.
2. Taking a sacking offer or accepting a job checks the club still has no human manager. If another manager has taken it first,
   a sacking offer moves to the next bottom club, and a job offer is withdrawn with the game's own words ("have appointed someone
   else").
3. Job offers in the same week never name a club already offered to another manager.

Single-player games are unchanged, and so is any hot-seat game that never meets the fault.

Regression coverage:
* new checks in `test-qd1.js`: two, four and eight managers sacked together each get a different club; a job offer for a club
  another manager has just taken is withdrawn; single-player games identical with and without the correction;
* the career runner's "two managers at one club" check, run again on all 31 hot-seat careers.

**Waiting for his approval.**

**Effort:** Q-d1 used about three quarters of a day of its 1.5. The extra acceptance coverage he asked for (interrupted play, the
first-time journey) adds about half a day to Q-d2 and Q-d4, as I told him.

| | Development | Defect allowance |
|---|---|---|
| Q-d2 saves, migration, offline, interrupted play | 1.25 days | |
| Q-d3 the matchday, Q23 | 1.25 days | |
| Q-d4 layouts, the first-time journey, the rules-on preview | 1.25 days | |
| Q-d5 text catalogue and review | 0.75 day, plus his corrections | |
| Q-d6 the release candidate | 0.5 day | |
| Q42, if approved | | 0.25 day |
| **Remaining** | **5 days** | **1.25 days left after Q42** |

The six-day estimate stands. With Q-d1 finishing early, the extra coverage fits within it.

## 12. Commits

| Commit | What |
|---|---|
| `a3d72e8` | APPROVED BY JOHN: Q-c4 and Q-c closed, the Q-d plan approved; `MATCHDAY-STAGE-Q-C4-APPROVAL.md`; the release checklist's migration items (3.6 to 3.8) |
| `0a28254` | WORK IN PROGRESS: Q38, `test-qd1.js`, Q36, the career runner, the balance tool and the records |
| `c19518e` | WORK IN PROGRESS: the presentation-only safeguard's Q-d1 layer; the boundary cases; the draft report |
| `239c780` | WORK IN PROGRESS: `test-record.js` with Q38 off; the first regression record. The tested code (game files as `0a28254`) |
| This commit | CHECKPOINT: this report, the backlog, the final regression record |

## 13. Added 23 December 2026, after John's review

* **Q42 is corrected:** `MATCHDAY-STAGE-Q-D1-CLOSEOUT.md`.
* **A correction to section 6:** it says that with two managers at one club a player can be sold twice and stand in two squads. That is
  true of the engine called directly, but not of the game a customer plays: the Transfers screen, in 1.7.0 and since, hides a bid for
  a player who has gone, and a second tap is ignored. In the careers it was the runner that accepted such bids, before it was limited
  to what the screen shows. The harm a customer could meet is the shared club itself (closeout, section 5).
* **The 25-season careers:** the two reported above both had the starting youth players. The same two have now been run without them
  as well (closeout, section 3), so all four of the plan are covered.
* **736 seasons and 664 reloads:** the check that a loaded game is preserved was made at all 736 season ends, and has since been made
  stricter (closeout, section 4). The further check, playing two weeks on from both copies, needs a next season, so it was made at
  every season end except the last of each career: 736 less 72 careers is 664.
