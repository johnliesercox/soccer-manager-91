# Stage Q, Q-b5b: the Money views are built, for your visual review (17 December 2026)

**Approved and closed by John, 17 December 2026, 10:34:** "I formally approve and close Q-b5b at checkpoint commit `c759ef6`, build `1.8.0-matchday-qb5b`, with the tested code at `3da3fef`." His message is kept word for word in `MATCHDAY-STAGE-Q-B5B-APPROVAL.md`. He accepts the limits of the forecast set out in section 5 and asks for no further work on its method. The note below is as it was sent to him.

**Status: completed checkpoint, waiting for your review and approval. Build `1.8.0-matchday-qb5b`, tested code at commit `3da3fef`.**

* **Built as you approved:** Money has three views. Summary is the default, Forecast is UI16 and Statement is UI17.
* **Your clarifications of 17 December are all in.** Section 3 takes them one by one.
* **Screens only.** The engine file is not touched, nothing new is saved, and no saved game needs converting.
* **Tested against the game itself.** The cost lines match completed seasons to the pound. In a week that brings nothing unforeseen, the cash forecast lands on the game's balance to the pound. The bank's eight weeks are counted as the game counts them.
* **Regression:** 78 suites, 75 passed. The three that did not are the three known exceptions and nothing else, with their limits unchanged. Every prerequisite was prepared automatically.
* **Four things I should tell you plainly** are in section 5. None changes a rule or a result.

The pictures are in `Q-b5b completed - before and after.html`: the Money screen before and after, for five games, at phone width.

---

## 1. Your instruction

Your message of 17 December 2026, 08:34, is kept word for word in `MATCHDAY-STAGE-Q-B5B-DECISIONS.md`.

> I'm happy to approve the proposed layouts and authorise implementation of: UI16 – Financial forecasting. UI17 – Weekly financial statements.

> No changes to the underlying financial rules, match engine or save format are authorised as part of this checkpoint.

> Please provide the completed Q-b5b build, before-and-after screenshots and checkpoint report for my review before moving on to Q-b5c.

## 2. What is in the build

| View | What it shows |
|---|---|
| **Summary** | The screen as it was, with one new card, **This season as things stand**: the operating profit or loss, the forecast closing balance, and the overdraft limit in words. Recent has become the Statement, and the single turnover line has become the fuller figure on Forecast. |
| **Forecast** | **The season as the club stands:** turnover and its five sources, running costs and their lines, the operating profit or loss. **Cash from now to the summer:** week by week from today's balance to the forecast closing balance, with what the forecast says of the overdraft limit. **One-off movements this season.** **What the forecast counts.** |
| **Statement** | A row a week, newest first: the movement and the balance it left. This week is marked. The summer has a row of its own. Each week opens to its transactions. The latest ten weeks show first, with one button for the rest. |

* **Choosing a view:** three buttons under the heading. Money opens on Summary every time it is entered from the menu. While you stay in Club the view is kept, so you can change the ticket price on the Ground tab and come back to the Forecast you were reading.
* **Hot-seat:** nothing of one manager's view, opened weeks or figures is carried to the next.
* **The forecast moves at once.** It is worked out afresh each time the screen is drawn. A loan taken on Summary changes the closing balance on that same screen.
* **The classic look** has the same three views, plainly styled.

## 3. Your decisions and clarifications, one by one

| You asked | What the build does |
|---|---|
| Three views, Summary the default, Premium Dark, no further design round | As the layouts you approved. |
| Statement newest first, with the latest ten weeks, earlier weeks, expandable transactions, this week marked, the summer separate, season headings, opening and closing balances | All as approved. Each opened week says what it opened and closed at. |
| Exact reconciliation to the current cash balance | Every balance is worked back from today's balance, movement by movement. The suite checks it in each of 89 weeks across two seasons. |
| Incomplete history identified, never reconstructed | Where the record has run out, the oldest week is "part of the week only", with a closing balance and no total, and the screen says earlier weeks are no longer on record. Nothing is filled in. |
| A conservative forecast, leaving out cup ties not yet drawn, future cup prize money, live television, European ties not yet determined and promotion bonuses | Left out, and listed on the screen as not counted. |
| Include already-drawn European home matches | Counted, each in its own week, with the tie named. A cup final already reached is counted at its fixed gate. |
| Describe it as conservative, not as a guaranteed minimum | It says so in three places. The Summary card: "It is a conservative forecast, not a guaranteed minimum." The overdraft panel: "On this conservative forecast..." The last card opens: "A conservative forecast, not a guaranteed minimum. It leaves out money that depends on a draw, a result or chance, so a season will often end above it. Lower crowds than estimated, a lower league place, repairs and fines can still leave the club below it." |
| No speculative allowances, extra scenarios or more modelling | None. |
| Show both the week the limit is exceeded and the week the bank would call in the overdraft | Both, in the panel at the foot of the cash card. Summary gives the first in a line. |
| Follow the rule of eight consecutive weeks exactly; reflect scheduled income that brings the club back within its limit | The forecast counts as the game counts: a week beyond the limit adds one, a week within it sets the count back to nothing. Section 4 shows it checked against the game. |
| Do not invent a date where the forecast does not reach far enough | Where the season ends first it says how many weeks in a row had passed, and that it cannot say which week the bank would act. Where the limit is passed at the summer payment it gives no date for the bank at all. |
| The four situations (not reached, reached in the season, reached at the summer wages, already beyond) | All four, each in words. |
| Warnings that inform and do not instruct | The suite checks that none of them tells the manager to do anything. |
| Figures to the nearest pound | Yes. Every card adds up exactly. |
| Unambiguous which figure is the loan limit and which the overdraft limit, with the lending unchanged | Two separate sentences, each starting with its own name. "Loan limit: £354,000, which is twice the overdraft limit. A loan is at 12%, repaid over 36 weeks, and is separate from the overdraft." "Overdraft limit: £177,000. The bank sets it at half of its own estimate of a season's gates, television and sponsorship (about £354,000), so it grows as the club does. Eight weeks in a row past the overdraft limit and the bank pulls the plug." The three loans offered are the three they were. |
| The summer wage payment highlighted in both forecasts, with the explanation on Summary | In amber in both cards, with the same figure. Summary says the closing balance is after it, "ten weeks paid in one sum". |
| The operating forecast described as a full season on the club's current structure, not year-to-date results | The card opens: "A full season at today's wages, prices and support: what the club as it is now set up earns and costs in a year. It is not this season's results so far." |
| Summer wages inside the 52-week total and not counted twice | "Player wages, 52 weeks" is one line. Under it are its two parts, each written as a part: "of which 42 weeks at £5,855" and "of which summer, 10 weeks". The suite checks that running costs contain the summer once. |
| Bank interest, overdraft interest and loan repayments properly in the cash forecast | Each has its own line. Section 4 shows them checked to the pound. |
| Operating performance and cash movements kept clearly apart | Separate cards, and each says which it is. A loan, a transfer fee and a new stand do not move the operating result; the suite checks each. |
| The one-off card identifies incomplete history | It says "since week 7", and "Earlier movements this season are no longer on record, so this list is not the whole season." Part 5 of the pictures shows it. |
| The forecast updates immediately on a decision | Checked for a loan, a signing, a ticket price, a change of staff and a new stand. |
| No change to the financial rules, the match engine or the save format | None. The engine file is unchanged and an existing suite holds it to that. |
| The ledger stays at 200 until Q-b5e | Unchanged. |

## 4. How it was tested

Two new suites, and no existing suite changed.

**`test-qb5b.js`, 127 checks, in the customer game as built:**

| What you asked to be tested | What the suite found |
|---|---|
| Financial calculations against completed seasons | Four clubs, one from each division, played through a season. The running costs forecast in week 1 were what the season then charged, to the pound, in all four (£403,388, £987,992, £1,717,404 and £2,879,224). Turnover was within 3.4% in all four. |
| The cash forecast, week by week | In every week that brought nothing unforeseen, the balance the forecast gave for the end of that week was the balance the game arrived at, to the pound: 25 such weeks for a club in credit (bank interest in each), and 16 for an overdrawn club with a loan (overdraft interest and a loan repayment in each). |
| Overdraft warning calculations | Five situations were forecast and then played on in the game itself. Each time the game did what the forecast said: the bank called in the overdraft after week 22, 37, 24 and 28 as forecast, and in the case with too few weeks left the season ended with four weeks counted and no date had been given. |
| Scheduled income bringing the club back within its limit | In the first of those (Blackpool, put just inside its limit in week 13) the club passed its limit in week 13 and came back within it in week 14. The game set its count back to nothing, and so had the forecast, so both arrived at week 22. Counting straight through would have given week 20. |
| Exact statement reconciliation | In each of 89 weeks: the top row ends on the balance the game holds, every balance follows from the one before, and every row is that week of the game's own ledger. |
| Season transitions and summer payments | The summer row sits between week 42 and the next week 1 and holds prize money, television money and the summer wages, and not that week's own wages. |
| Records that have reached their storage limit | From the week the ledger is full, the oldest week is marked as part of a week with no total, and the screen says so. A First Division club late in its season: the one-off card says its list starts at week 7. |
| Changes of club | The statement starts again from the day the manager took charge, with nothing of the old club's on it. |
| Existing save compatibility | A game made and played by the engine as it was before Stage Q, then opened in this build: its statement goes back to its opening balance and agrees with its balance. Nothing needed converting. |
| Hot-seat privacy | The second manager's Money opens on Summary with her own figures, and no view or opened week of the first manager's is held. |
| Nothing stored | After every view the game is the same to the letter, so no random number is used either. |
| Forecast responsiveness | A loan, a signing, a ticket price, a change of staff and a new stand each moved the right lines by the right amounts, at once. |

**`test-qb5b-layout.js`, 14 checks, in a real browser:** Summary, Forecast and the Statement in two states, for a First Division club with a £900,000 loan and for a club in its second season, at 360, 375, 384 and 412 points. That is 32 screens. On every one: nothing is wider than the screen or sticks out of its card, no amount is broken over two lines, no label runs into its amount, the statement's balances stand in one column, and the buttons are at least 44 points high. The measuring tool was first shown to catch a fault. Its output is `tools/reference/qb5b-money-fit.txt`.

**The full regression.** Run by `tools/run-regression.sh` on commit `3da3fef`, with nothing else running and all seven prerequisites prepared and checked before the first suite. 78 suites (the 76 there were, and the two new ones). 75 passed. Record: `tools/reference/qb5b-regression.txt`.

| | This run | Limit | The run that closed Q-b5a |
|---|---|---|---|
| `test-phase25.js`, the setup stopwatch | 563 ms (524 ms run again on its own) | 400 ms, unchanged | 468 ms |
| `test-ahead.js` (Q25), frames that painted more than one tile | 1 and 2 of 2,950 | unchanged | 1 and 2 of 2,950 |
| `test-camera.js` (Q30), frames over the pan cap at 360 points | 153 | 150, unchanged | 153 |

* **The three known exceptions and nothing else.** No acceptance limit was changed.
* **The setup stopwatch** times the building of a match scene on this machine and moves from run to run: 468, 524 and 563 ms over the last three runs. Nothing in this checkpoint touches what it times.
* **`test-qb5b.js` (127 checks) and `test-qb5b-layout.js` (14 checks) passed on the run.**
* **`test-hof.js` passed, `test-dev-split.js` ran all 29 of its checks, and `test-style.js` passed** at 15.8 ms against its limit of 25.
* **The customer game the suites ran on is, byte for byte, the one in the commit.**

**The same games in both builds.** The five games of the pictures were made in the build before and in this one. They reached the same balances to the pound in both.

## 5. Four things to tell you plainly

1. **The forecast of the bank's week can be late as well as early.** In the Skint scenario from its first day, with nothing decided, the forecast said the limit would be passed in week 13 and the bank would call it in at the end of week 22. The limit was passed in week 13. The bank called it in after week 20. The forecast had the club back inside its limit in week 14, by £2,620, on a home gate estimated at £15,915. The gate was £12,915. The club stayed £2,671 beyond its limit, the count was not set back, and the eighth week in a row came two weeks sooner. The panel says "on this forecast" for that reason, and the last card says a club can finish below the forecast. I have left it as it is, because you asked for no further modelling, but you should know the date is an estimate and not a promise.
2. **A tie counted months ahead is a rough figure.** Liverpool's European home leg, counted in week 1 at £256,200, brought £206,500 when it was played in week 17. A crowd has chance in it and the club's place in the table had moved. A cup final already reached is exact, because its gate is fixed.
3. **Two small differences from the layouts you approved.** The three view buttons are 44 points high, where the layouts had 40, so they are easier to tap. And the summer line of the operating card now reads "of which summer, 10 weeks", with "paid in one sum when the season ends" under it, so that it cannot be read as an addition to the 52 weeks.
4. **How to play and What's new do not yet mention these views.** That belongs to Q-b5f, as agreed for the wording changes of Q-b5a. How to play still describes Money correctly as far as it goes.

One note for later, which changes nothing now: the screens and the engine each state that 200 movements are kept. When the ledger grows to 400 in Q-b5e both must change together, and the suite fails if they part.

## 6. Work in progress, checkpoint and approval

As you asked, the three are kept apart.

| Commit | What it is |
|---|---|
| `49a11bb` | Work in progress: your approval and decisions, word for word |
| `dafd291` | Work in progress: the three views built, untested |
| `2a67ab0` | Work in progress: the views with their suite |
| `d0379ca` | Work in progress: the phone-layout suite |
| `3da3fef` | Work in progress: code complete. **The full regression ran on this commit** |
| The commit that carries this note | **The completed checkpoint:** this note, the regression record and the documents. No code |

It is a completed checkpoint and not an approved one. Approval is yours to give.

Nothing is merged into main, deployed or tagged. The substitution rules are off in the standard build. All earlier checkpoints, regression records and comparison builds are kept.

## 7. Files

* **For you:** `soccer-manager-91.html` (the game to review), `soccer-manager-91-dev.html` (the development build), `soccer-manager-91-subs-preview.html` (the rules-on preview), `Q-b5b completed - before and after.html`, and this note.
* **Changed in the game:** `ui.html` (the screens) and `sw.js` (the version). Nothing else.
* **New suites:** `test-qb5b.js`, `test-qb5b-layout.js`.
* **New tools, not part of the game:** `tools/money-fit.js` (the phone measurements), `tools/qb5b-review/` (the before-and-after pictures and their page).
* **Records:** `tools/reference/qb5b-regression.txt`, `tools/reference/qb5b-money-fit.txt`.

## 8. Next

Your visual review, and your approval if you are content. Then Q-b5c, the pre-match comparison and navigation.

The estimate is unchanged: Q-b5b was planned at two working days and is within them, the proposal included. The time-weighted youth coach proposal is still owed to you before Q-b5e.
