# Stage Q, Q-b5a: interface cleanup, information and navigation (16 December 2026)

**Built and ready for your review.** The customer game no longer carries the development tools, and the screen changes you agreed for Q-b5a are in: build `1.8.0-matchday-qb5a`, commit `a8c6b09` on `milestone-4-matchday`. Screens only: no rule, no result and no saved game is touched, and the engine file is not changed.

**Not yet approved, and three things wait for you:** a yes or no on the picture of the consolidated scout report (UI08, section 4), whether you want the Home crowds view (section 5), and the ground safety figures (UI18, section 6).

* **Regression:** 76 suites on the final code, 72 passed on the run. The three known exceptions stand, with their limits as they were. The fourth, `test-hof.js`, stopped in its first second because the new machine lacked a file that suite reads; with the file in place it passed. That was my setup and not the game (section 3.9).
* **The development build (UI04)** went first, as its own commit (`284019c`) with its own full regression (`f3e9ca5`), as you asked.
* **The ground safety balance run is done.** At today's price, never spending on safety is the cheapest policy for a small club for good. At 20p a point it stops being so, but only once the ground has run down, which takes four to five seasons. Section 6 has the figures and three choices.
* **One thing went wrong on the way.** The machine I work on was replaced at about 16:06 and the unpushed work was lost. It was made again from the record of the session. Nothing you had approved was affected (section 3.1).

Nothing is merged into main, deployed or tagged. Every earlier checkpoint is kept as it was.

---

## 1. Your instruction

Your list of 16 December is kept word for word in `MATCHDAY-STAGE-Q-B5-BRIEF.md`, and your decisions of 13:42 the same day in `MATCHDAY-STAGE-Q-B5-DECISIONS.md` (new with this checkpoint). The words this checkpoint answers:

> You have my approval to commence Q-b5a, starting with the development build separation and its independent regression.
>
> Please then proceed with the agreed Q-b5a interface amendments and provide the UI18 balance investigation alongside the checkpoint.

## 2. What changed

Pictures of every screen below, before and after at phone width, are in `Q-b5a before and after.html` (sent with this note; pictures are not kept in the repository).

| Item | What you will see | Notes |
|---|---|---|
| **UI04** Development build | The customer game has no Development build card, no review screens, no frame-rate measure and no test ping. They are in a separate development file, `soccer-manager-91-dev.html`, which has everything Q-c needs. | Its own commit and regression. `test-dev-split.js` (29 checks) holds both files to it. |
| **UI01** Startup | No blue page. From the first thing the browser draws the page is dark, with the game's name and line where the menu will put them. | There never was a startup screen: it was the bare page showing while the 16 MB file was read. Nothing waits and no delay is added. Checked in a browser before and after the script runs (`tools/reference/qb5a-first-paint.txt`). |
| **UI02** Menu footer | The line under the title screen's buttons has gone. | Version, acknowledgement and the note on club names are under **About the game**, the last section of How to play, after Usage counts. |
| **UI03** Home | No update notice and no What's new button in This week. | The title screen's What's new button keeps its "(updated)" mark. |
| **UI05** Fixtures | **AET** and **Pens** beside a score; a final reads **Neutral**; no asterisk and no footnote. | The same marks on the Results screen and the week's results list. See 3.5. |
| **UI06** Attendances | Results shows each match's crowd on the right, with comma separators, in every division and competition. | The match's own recorded figure. Only the latest week's results are kept by the game, which is the week this screen shows. Nothing is made up; a match with no recorded crowd shows none. |
| **UI07** Clickable results | Your own result opens its match report. Back returns to Results on the same division. | It keeps its amber highlight and can be reached from the keyboard. |
| **UI11** Skill and potential | **SK / POT** over every table of players (eight of them), the skill first and the increase after it: **38 ▲15**. Under each table: "▲ Potential skill increase." | Who may see a potential is unchanged. Where your scout's grade shows it for nobody in the table, the line reads "Potential skill increase is not shown for these players. It depends on your scout's grade (yours is Average)." See 3.4. |
| **UI12** Custom budget | The scout's brief has **Custom** beside its four prices. It opens a box for any figure. | The four prices stay. The search goes by a player's valuation, as it always has; the screen says so. See 3.7. |
| **UI15** Top scorers | A top scorer opens the game's own player page, with its offer. Back returns to the same division's table. | Scouting and transfer rules apply as on any player page. |
| **UI19** Ticket price | No advice and no suggested price. Three figures: the typical gate at your price, the gate receipts at your price, and the division's going rate. The four price steps stay. | The pricing model is not touched. |
| **UI20** Crowds | No verdict and no word on what to build. Projected support is a row of its own, and the percentage sits beside the bar. | Every figure is one the screen showed before. |
| **UI23** Match report | No Penalties and free kicks card. | The record is untouched. The score header still marks a goal "pen" or "free kick" and has its row for a penalty not scored; a shoot-out keeps its own card. |
| **Q14** Historical reports | Where a man played out of his own line, the note beside him gives his own position ("own position DEF"). | See 3.3: this was smaller than the backlog row said. |
| **Advice lines 1 to 7** | Bids: the valuation and plain steps from it (at it, +25%, +50%, +100%). Sales: the same three prices, named -20%, Valuation, +30%. The lines about the new stand, the FA, hard training, hiring a scout and "Back yourselves" are gone. Safety and season tickets are explained by how they work, with the game's own figures. | No control was removed. Line 8 (How to play) is for the closeout, as agreed. |

**Not in this build: UI08, the scout report.** It waits for your yes on the picture (section 4), as agreed.

## 3. Things to tell you plainly

### 3.1 The machine was replaced part of the way through

At about 16:06 the machine this work is done on was replaced with a fresh one. Everything not yet pushed was lost: the Q-b5a screen changes, the new suite, the first balance run and the first set of pictures. About an hour and a half of work.

* **Nothing you had approved was affected.** UI04 and its regression record were already pushed.
* **The work was made again from the record of the session,** and it is the same work: the same changes, the same 114 checks, and the balance run gave the same figures to the pound the second time.
* **I pushed the Q-b5a work before its full regression,** so it could not be lost twice: first `38f3ef5`, then `a8c6b09` with the correction in 3.8. Both commits say so. The regression in section 7 was run on `a8c6b09`, taken from the commit itself.

### 3.2 The UI04 regression had one extra stopwatch failure

75 suites, 71 passed on the run. The three known exceptions stand, with their limits as they were. One more check failed on the run: in `test-style.js` a match timeline took 30.0 ms to build against a limit of 25. Run again alone on the same code it passed at 22.2 ms, with all 91 checks.

I did not change the limit. UI04 does not touch the code that check times, and that machine ran slow throughout (the same 74 suites took 8,606 seconds against 5,897 at the last accepted regression). The full record is `tools/reference/qb5a0-regression.txt`.

### 3.3 Q14 was smaller than the backlog said

The backlog row said the report "shows a current man's present position rather than the line he played". Looked at closely:

* **The position in each cell always was the line he played.** It comes from the match's own record.
* **What read from the man as he is today was the small note beside his name:** "second position" or "out of position". A second position can be learned, or replaced, after the match, and the game does not record when. So a report read later could describe a later week.
* **The note now gives the one thing that cannot have changed:** his own position, where he played in another line. A man's own position never changes in this game.
* **"A player since gone" cannot appear in a report at present.** A report can only be opened in the season it was played, and the game keeps every player until that season ends. The safe wording stays in the code in case that ever changes.

No storage was added and nothing is invented. The cost: a report no longer says whether a man out of his own line was in his learned second position. If you want that back exactly, it needs one small mark stored with each report row; I have not done that.

### 3.4 UI11 changed one rule of the Premium Dark look

The look drew the increase before the skill ("▲15 38"). Your format is "38 ▲15", so the look now draws the skill first. The skills still stand in a column. This is the only place the approved look was changed, and it is on your instruction.

Where no potential is shown at all (a Useless scout looking at his own squad, say), the line under the table has no triangle in it. That keeps true the existing check that such a screen shows nothing of anybody's potential.

### 3.5 A played final now reads Neutral too

Before, an unplayed final read "N" on Fixtures, but once played it read "H" or "A". Both now read Neutral.

### 3.6 Three lines I saw and left alone

You asked me not to widen this into another review, so these are as they were. Say if you want any of them changed:

* Scout tab: "Bid for any player in the game. You'll pay over the odds."
* Scout tab, with a scout below Good: "Your scout doesn't have the contacts abroad. Hire a good one."
* How to play still has its old wording in places ("Cheap season tickets bring cash now but most of those fans would have paid on the gate anyway", and "the ▲ is how far he could go"). That is line 8, for the closeout.

### 3.7 Where Custom applies

The scout's brief is the only place in the game with price filters, so that is where Custom is. The For sale list and the Free transfers list have no filters to add it to.

### 3.8 A fault of my own, found in the pictures and put right, and one that was already there

* **Mine.** My first version of SK / POT gave every cell a box of one width. At the width of a phone that made the For sale table too wide for its card, and the Buy button was cut at the card's edge. I found it in the pictures, stopped the regression, and corrected it: the increase now has its own place after the skill, and only in a table that shows an increase for anybody. I then measured every table of players against the build before Q-b5a, at 360 and 384 points, with an Average and an Excellent scout: none is wider against its card than it was.
* **Already there.** That measurement found one table that was too wide before Q-b5a and still is: the For sale list at 384 points with an Excellent scout is 6 points wider than its card, so the edge of the Buy button is cut. It is in the build you approved, so I have left it alone and recorded it as Q34. It is a small fix if you want it.

### 3.9 One suite needed a file the new machine did not have

`test-hof.js` reads a copy of the built game from a temporary place on the machine. The README says so. The old machine had such a copy; the new one did not, and my runner did not make one, so the suite stopped in its first second. With a copy of this build in place it passed (19 seconds, no errors).

Two things follow, and you should have both:

* **From now on the runner makes that copy itself, from the build under test.** It can then be neither missing nor out of date.
* **In the UI04 run this one suite passed against the copy that was already on the old machine.** That copy was made at an earlier build and I can no longer say which. Run here on the Q-b5a build, which contains UI04, the suite passes. I do not think anything is hidden by it, but the UI04 record claimed more for this suite than it had shown.

## 4. For your decision: the scout report (UI08)

The picture is `Q-b5a proposal - scout report (UI08).png`: the report as it is now, and as proposed at each of the four grades.

**Proposed:** one report in one card. The grade is shown once, at the top, where it already is. The sections keep their subject headings (What anyone can see, Form and strength, Lines and style, On the day) and lose their grade labels. A better scout's report is simply longer. Below it, one line says what the next grade would add, without revealing it, as now.

Every word and figure in the proposed picture is the game's own from the present screen. Nothing about what each grade may see is changed.

**I need:** yes, or what you would change. I build it on your yes and it joins this checkpoint.

## 5. For your decision: a Home crowds view

The picture is `Q-b5a proposal - home crowds view.png`.

**Proposed:** on League tables, under the division buttons, a second pair of buttons: **League table** and **Home crowds**. The league table is untouched and stays the default. Home crowds shows the same clubs in the same order with three figures: ground capacity, average home crowd, and how full that is.

* **The figure is real.** The game already keeps each club's last ten home crowds, in all competitions, for every club.
* **The period is labelled as it is:** "Average of each club's last ten home matches, in all competitions (fewer where a club has played fewer)." Early in a season that includes matches from the end of the season before; the screen would say so.
* **Nothing is stored and no rule changes.** It is a screen and nothing else.

**I need:** yes, no, or later. It is about half a day with its checks.

## 6. UI18: the ground safety balance run

You asked for three things: try the two candidates, compare the Fallen giant at 40, 50 and 55, and make sure maintaining safety is a meaningful decision. The tool is `tools/qb5-safety-balance.js`. It reads the game and changes nothing. Its output is kept in `tools/reference/` (four files named `qb5-safety-balance-...`).

**How it was run.** A manager who does nothing except follow a policy on safety: never spend; hold the level the ground started at; or keep it just out of trouble (above 50). 40 games of six seasons for each row in Division 4, 24 in Division 1, 24 of three seasons for the Fallen giant. Deterioration, fines and the restriction are as they are today.

### 6.1 Division 4: what each policy costs

| | Season 1 | 2 | 3 | 4 | 5 | 6 | Six seasons |
|---|---|---|---|---|---|---|---|
| **Never spend, start as now** (median 52): fines | £1,788 | £6,025 | £11,175 | £20,163 | £24,025 | £24,925 | **£88,101** |
| **Never spend, proposed start** (median 65 for these clubs): fines | £0 | £388 | £3,513 | £12,025 | £18,350 | £24,013 | **£58,289** |
| Keep out of trouble at **40p**, proposed start | £5,600 | £24,713 | £33,450 | £29,288 | £32,538 | £29,288 | **£154,877** |
| Keep out of trouble at **20p**, proposed start | £2,800 | £12,363 | £16,713 | £14,638 | £16,250 | £14,638 | **£77,402** |
| Keep out of trouble at **15p**, proposed start | £2,100 | £9,263 | £12,550 | £10,988 | £12,213 | £10,988 | **£58,102** |
| Keep out of trouble at **10p**, proposed start | £1,438 | £6,263 | £8,450 | £7,388 | £8,188 | £7,388 | **£39,115** |

For scale: a Division 4 club's balance grows by about £95,500 in a first season with nothing spent on the ground.

### 6.2 What the figures say

1. **At today's 40p, ignoring safety is the cheapest policy for a small club, for good.** A ground left to fall to nothing costs about £24,000 to £25,000 a season in fines. Keeping it up costs about £29,000 to £33,000 a season. You were right to suspect this.
2. **At 20p it stops being so, but slowly.** Keeping the ground just out of trouble costs about £15,500 a season against about £24,500 in fines once it has run down. That is about £9,000 a season in favour of looking after it.
3. **The ground takes four to five seasons to run down.** Until then, ignoring it costs little. With the proposed start and 20p, the manager who ignores it is still about £19,000 ahead after six seasons, and falls behind in about the ninth.
4. **The better start lengthens the free ride.** A ground that starts sounder needs no work for longer. With today's start and 20p the two policies are level after about seven seasons.
5. **The restriction to 60% of capacity does not bite a small club.** Division 4 crowds here are about 44% of capacity, so a restricted ground still holds everyone who comes.
6. **What the money does not show.** The manager who ignores safety has about four incidents a season once the ground has run down. Each also takes 3 points of board confidence. And bringing a ground back from nothing to 55 costs about £79,000 at 20p.

**The closing bank balance is not a fair guide here, so I have not used it.** The games part company at the first roll for crowd trouble, and after six seasons the luck of the matches alone moves the balance by about £48,000 either way. What is spent and what is fined are exact.

### 6.3 Division 1, for contrast

A Division 1 ground starts at about 82 to 84. Never spending costs nothing for three seasons, then £5,000 to £8,000, then about £54,000, then about £82,000 in the sixth season, with the ground restricted for 29 to 35 of its 42 weeks and still falling. Holding its level costs £69,438 a season at 20p and £138,875 at 40p. The same shape as Division 4, with one difference: a Division 1 club's balance grows by about £1.75 million a season, so none of this troubles it.

### 6.4 The Fallen giant at 40, 50 and 55

The giant starts in Division 4 with a ground of 45,000, crowds of about 7,500, £20,000 in the bank and £2,700 a week in upkeep. Ten points of safety cost it £180,000 at 40p and £90,000 at 20p.

| Never spend | Season 1 | Season 2 | Season 3 | Three seasons | Weeks restricted (of 126) |
|---|---|---|---|---|---|
| Start **40** (as now): fines | £11,417 | £19,583 | £31,563 | **£62,563** | 77 |
| Start **50**: fines | £3,167 | £14,542 | £17,938 | **£35,647** | 41 |
| Start **55**: fines | £0 | £3,979 | £12,771 | **£16,750** | 17 |

* **At 40 the giant is below the trouble line (45) from the first week.** From 50 it reaches the line after about half a season; from 55, after about a full one.
* **Starting at 50 saves about £27,000 in fines over three seasons; 55 saves about £46,000.** Against upkeep of £113,400 a year, that is modest. It softens the start without changing the nature of the challenge.
* **The giant often cannot afford to hold its safety at either price.** When the policy asked for the work the bank refused it in 974 of the 3,024 weeks played at 40p from a start of 40, and still in 354 at 20p from a start of 55.
* **The restriction does not bite the giant either.** 60% of 45,000 is 27,000, far above its crowds.

### 6.5 Three choices

You asked that the price make maintaining safety a meaningful decision, and that deterioration, fines and the restriction stay as they are unless the run found a genuine issue. It found the one in 6.2: the fine is small beside the work, and the restriction does not touch a half-empty ground. Whether that needs more than a lower price is your call.

| | What it does | Division 4: keeping out of trouble | Catches up with ignoring it |
|---|---|---|---|
| **A. The candidates as they stand:** proposed start, 20p | Looking after the ground is cheaper in the long run, in every division. | About £15,500 a season | In about the ninth season |
| **B. Proposed start, 15p** | The same, sooner. One figure changed, no rule. | About £11,700 a season | At the end of the sixth season |
| **C. Proposed start, 10p** | Sooner still. Safety becomes a small cost. | About £7,800 a season | In the fifth season |

**My recommendation is B.** It passes your test within a span a manager will actually play, and it changes one number. A is defensible if you are content that the bill arrives late. If you would rather make neglect bite harder than make upkeep cheaper, that means changing the fine or the restriction, which the run cannot try without touching the rules; I would cost that separately on your word.

For the Fallen giant I would start it at **50**: a short grace, the same challenge.

Nothing of UI18 is built. It waits for your decision, as agreed.

## 7. Tests and regression

* **New suite, `test-qb5a.js`: 116 checks, all passing.** It holds each item in section 2 to what you asked, in the customer game as built.
* **One existing suite changed, with the reason written in it:** `test-match-reports-ui.js` used to require the Penalties and free kicks card. It now requires that the card is not drawn and that the record behind it is still whole. The header's marks and the shoot-out card are checked where they always were.
* **No other suite was changed.** One of my own changes was altered to fit an existing check and not the other way round (3.4).
* **The full regression on the final code:** 76 suites, run on commit `a8c6b09` taken from the commit itself, with nothing else running. 72 passed on the run. The record is `tools/reference/qb5a-regression.txt`.

| | On the run | Limit | Last accepted |
|---|---|---|---|
| `test-phase25.js`, the setup stopwatch | 524 ms | 400 ms, unchanged | 574 ms |
| `test-ahead.js` (Q25), frames that painted more than one tile | 1 and 2 of 2,950 | unchanged | 1 and 2 of 2,950 |
| `test-camera.js` (Q30), frames over the pan cap at 360 points | 153 | 150, unchanged | 153 |
| `test-hof.js` | Stopped: a file it reads was missing | | Passed |

* **The three known exceptions and nothing else in the game.** No acceptance limit was changed.
* **`test-hof.js` passed when run again with its file in place** (section 3.9).
* **`test-style.js` passed** (15.8 ms against its limit of 25). It is the suite whose stopwatch check failed once in the UI04 run.
* **`test-dev-split.js` ran 28 of its 29 checks on the run.** The last reads the comparison preview, which the new machine had not built. Built afterwards and run again: 29 of 29.
* **The customer file the suites ran on is, byte for byte, the one in the commit.**

## 8. The files

| File | What it is |
|---|---|
| `soccer-manager-91.html` | The customer game, `1.8.0-matchday-qb5a`. The one to review from now on. |
| `soccer-manager-91-dev.html` | The development file: the same game with the review and measuring tools. Its saved games are kept apart, and it sends nothing. |
| `soccer-manager-91-subs-preview.html` | The rules-on preview, as before. |

## 9. What happens next

1. **You review this build,** and answer sections 4, 5 and 6.
2. **On your yes to the scout report** I build UI08 and add it to this checkpoint.
3. **Q-b5b, financial management** (UI16 and UI17), starts with pictures of the forecast and the statement at phone size, before anything is built.
4. **The youth coach proposal** you asked for comes before that part of UI21 is built, with Q-b5e.

The estimate is unchanged: twelve working days for Q-b5, three of them for Q-b5a.
