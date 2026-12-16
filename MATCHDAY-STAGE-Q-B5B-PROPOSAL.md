# Stage Q, Q-b5b: proposed layouts for the forecast (UI16) and the weekly statement (UI17) (16 December 2026)

**Nothing is built. These are layouts for your decision, as you asked.** The game is unchanged: build `1.8.0-matchday-qb5a2`, code as at commit `1befb25`.

* **The proposal:** Money gets three views, chosen by three buttons like the two on League tables. **Summary** is today's screen with one new card. **Forecast** is new (UI16). **Statement** is new and replaces Recent (UI17).
* **The pictures** are in `Q-b5b proposed layouts.html`: ten pictures at phone width, from three real games.
* **Every figure in them is real.** Each game was made and played by the game itself, and the figures were worked out from it by the game's own rules.
* **I checked the sums against what then happened.** The cost lines came out the same as the season charged, to the pound, in twelve seasons of twelve. In the Skint game the forecast in week 6 named the week the limit would be reached and the week the bank would call it in, and both happened in those weeks.
* **The cash forecast is cautious on purpose,** and you should know how cautious before you agree it (section 5).
* **I need four decisions from you** (section 6). Nothing is built until you have agreed the layouts.

No rule, no result and no saved game is touched by this proposal, and the engine file would not be changed by building it.

---

## 1. Your instruction

Your message of 16 December 2026, 22:04, is kept word for word in `MATCHDAY-STAGE-Q-B5A-APPROVAL.md`. The words this answers:

> As agreed, I would like to see both proposed layouts at phone size before implementation begins.

> I would particularly like the financial information to be easy to understand on a mobile phone, without requiring the manager to work through unnecessarily complicated tables.

Your ten requirements for the forecast and your eight for the statement are answered one by one in sections 3.4 and 4.2.

## 2. The layout: three views of Money

Money keeps its place under Club. Under the heading it gets three buttons:

| View | What it is |
|---|---|
| **Summary** | The screen as it is today, with one new card, **This season as things stand**: the operating profit or loss, the forecast closing balance, and whether the overdraft limit is expected to be reached. Three lines. It opens on this view every time. |
| **Forecast** | The workings behind those three lines (UI16). Four cards, in section 3. |
| **Statement** | The bank statement (UI17). It replaces Recent. Section 4. |

Two rows leave the Summary, and both go somewhere better. "Turnover, about £354,000 a season" becomes the fuller turnover figure on Forecast. Recent becomes Statement. Everything else on today's screen stays where it is, including the bank loan and Past seasons.

**Why three views and not one long page:** each view then answers one question and fits a phone. The manager who only wants to know whether the money is all right reads three lines on Summary and goes no further.

## 3. The Forecast (UI16)

### 3.1 The season as the club stands

A whole season at today's wages, prices and support. It is worked out afresh every time the screen is drawn, so it changes the moment you sign or sell a player, change your staff, your ticket price or your ground.

| Line | How it is worked out |
|---|---|
| **League gate receipts** | Each of your 15 home league matches on the fixture list, at today's ticket price and support, your place in the table today and each opponent's standing. It is the game's own sum for a crowd, without its element of chance. Season-ticket holders who would have paid on the day are taken off, by the game's own rule. |
| **Season tickets** | What you actually sold. |
| **Sponsorship** | The deal you signed. A sponsor who pays by the win is counted at two league wins in five, which is the rate that offer is built on. |
| **Television money** | Fixed for your division. Paid when the season ends. |
| **League prize money** | As if you finish where you are today. Paid when the season ends. |
| **Player wages, 52 weeks** | Today's wage bill for 42 weeks, and for 10 more. |
| **Summer, 10 weeks in one sum** | Those 10 weeks, shown on their own line in amber. |
| **Staff, youth team, ground upkeep** | Today's weekly rates for 42 weeks. |

Turnover less running costs is the **operating profit or loss**. Transfers, building work, loans and bank interest are not in it.

Before you have signed a sponsor and put season tickets on sale, the forecast uses what the game itself would choose if you pressed on without choosing (the first offer, and season tickets at the usual price), and says so on those lines.

In the first example your illustration's question is answered directly: wages are counted for 52 weeks, so the cost figure includes the £58,550 that the 42-week sum leaves out.

### 3.2 Cash from now to the summer

This starts from today's balance and steps through every remaining week in the order the game settles a week.

| Line | What is counted |
|---|---|
| **To come in** | Every home league match still on the fixture list. Cup ties that are already drawn. In pre-season, the sponsor and season-ticket money about to arrive. |
| **Wages, staff and upkeep** | Today's weekly rates for the weeks that are left. If a stand is being built, upkeep rises in the week it opens. |
| **Loan repayments** | Each payment that falls before the season ends, with how many fall after it. |
| **Bank or overdraft interest** | Worked out week by week on the balance as it is forecast to stand, by the game's own rates. |
| **Balance after week 42** | The balance when the last match has been settled. |
| **Television and prize money** | Paid when the season ends. |
| **Summer wages** | The ten weeks, in amber again. |
| **Forecast closing balance** | The balance once the summer wages are paid. This is where the forecast stops: next season's sponsor and season-ticket money are your decisions and are not guessed. |

**The overdraft limit.** The panel at the foot of the card says one of four things, in words and never as an artificial number of weeks:

1. **Not expected to be reached,** with the lowest point the balance comes to and when.
2. **Reached in week N,** with how many weeks away that is. It also gives the week the bank would call in the overdraft, which is the game's existing rule of eight weeks in a row beyond the limit.
3. **Reached at the summer wage payment,** when the balance holds through week 42 and fails there.
4. **Beyond the limit now,** with which of the eight weeks this is.

### 3.3 One-off movements this season

What has actually happened, from the statement: players bought and sold, signing-on fees, contracts paid up, a new stand, safety work, the academy, a loan taken and its repayments, fines and repairs. With a loan it also shows the repayments still to come and how much of them is interest. These are facts, so the card carries no ESTIMATE mark.

### 3.4 Your ten requirements

| You asked for | Where it is |
|---|---|
| Estimated annual turnover | First card, first line, with its five sources beneath |
| Estimated annual operating costs | First card, Running costs, with its lines beneath |
| Estimated annual operating profit or loss | First card, the highlighted line. Also the first line of the new card on Summary |
| Player wages calculated over 52 weeks | First card, "Player wages, 52 weeks" |
| The ten-week summer wage payment clearly identified | In amber in both cards, and named on Summary |
| Forecast closing cash balance | Second card, the highlighted line. Also on Summary |
| Estimated time until the overdraft limit is reached | Second card, the panel at its foot. Also on Summary |
| Known scheduled receipts and payments | Section 3.2: the fixture list, cup ties already drawn, loan repayments, the end-of-season payments, a stand due to open |
| Operating performance kept apart from cash movements | Two separate cards, and one-off movements in a third |
| Estimates and assumptions labelled | The ESTIMATE mark on each forecast card, the small line under each figure saying what it rests on, and the last card, which lists what is counted and what is not |

## 4. The Statement (UI17)

### 4.1 How it reads

One row a week: the week, its movement and the balance it left. Money in is green with a plus sign, money out is red with a minus sign, so the two are told apart by sign as well as colour. Tapping a week opens its transactions beneath it, with the balance it opened and closed at.

* **This week** is the top row, marked in amber as "this week so far". Anything you have spent or received since the last match is in it.
* **The summer** has a row of its own between week 42 and the next week 1: prize money, television money, the summer wages, and a promotion bonus or a sponsor's clawback if there was one.
* **The list opens with the latest ten weeks.** A button shows the rest.
* **Newest first.** Your example ran from the opening balance down to the current week. On a phone that puts today at the bottom of a list of up to forty rows, so I have turned it over. This is decision 2.

### 4.2 Your eight requirements

| You asked for | Where it is |
|---|---|
| Opening balance | The last row of the full list, "Opening balance, when you took charge" |
| Weekly net movement | The Movement column |
| Weekly closing balance | The Balance column |
| Expandable individual transactions | Tap a week |
| The current incomplete week clearly identified | The top row, in amber, "this week so far" |
| Summer transactions separately identifiable | The Summer row |
| Exact reconciliation to the current cash balance | Every balance is worked back from today's balance through each movement, so the statement cannot disagree with it. The line at the foot says so with the figures |
| Incomplete or unavailable history clearly identified | Next paragraph |

**Where the record runs out.** The game keeps the latest 200 movements, which is about one season. When the list reaches the end of that record, the oldest week is usually only part of a week. It is shown as exactly that: "part of the week only", with the transactions still on record, a closing balance, and no total. Under it the screen says that earlier weeks are no longer on record. Nothing is filled in. A game saved before this change shows as far back as its record goes and no further, and nothing in it needs converting. The record grows to 400 in Q-b5e, as agreed.

## 5. How far the forecast can be trusted

The figures are kept in `tools/reference/qb5b-proposal-figures.txt` and can be made again with `node tools/qb5b-proposal/figures.js`.

**Twelve seasons played through with nothing decided, against the forecast made in week 1:**

| | Result |
|---|---|
| Running costs | The same as the season charged, to the pound, in 12 of 12 |
| Turnover | Within 5% of the season in all eight clubs outside Division 1. In Division 1 between 8.2% under and 9.2% over |
| Closing balance | The season closed **above** the forecast in 11 of 12 |

**The closing balance is cautious, and by a wide margin for big clubs.** The forecast counts what is known or scheduled. It leaves out what depends on a draw, on results or on chance: cup ties not yet drawn, cup prize money, matches shown live on television, European ties, the promotion bonus. In those twelve seasons that money came to:

| Division | The season closed above the week-1 forecast by |
|---|---|
| 4 | £64,198, £91,422 and £47,140. One club closed £17,855 below it |
| 3 | £217,747 and £9,497 |
| 2 | £188,446 and £657,779 |
| 1 | £822,759, £1,031,470, £1,635,334 and £3,052,143 |

Most of each gap is money the forecast leaves out. The rest is the ordinary error in estimating crowds and the final league place, which is the turnover line above. The one club that closed below its forecast took £11,750 less at the gate than estimated and £3,600 less in prize money, and had a repair bill of £12,000 and a fine of £6,500, which outweighed the £18,000 it was paid for live television.

So the forecast is close to a floor the club can plan on, and not a prediction of where it will finish. For the problem you described, running out of money without warning, that is the right way round. But a Division 1 manager will see a forecast well below what a normal season brings, and you should decide that knowingly. It is decision 3.

**The three example games, against what then happened:**

| Game | The forecast said | What happened |
|---|---|---|
| Blackpool, week 13 | Closing balance £83,170 | £91,299. Gates came to £6,500 more than estimated; one match was shown live (£12,000); a repair bill of £10,500 came by chance; interest was £129 more |
| Skint, week 6 | Limit reached in week 21; the bank calls it in at the end of week 28 | The balance first passed the limit in week 21. The bank called in the overdraft after week 28 |
| Fallen giant, week 23, with £40,335 in the bank | Balance after week 42 of -£204,979; limit passed at the summer wage payment | Balance after week 42 of -£206,332. After the summer -£288,782, inside the limit, because the club finished first and was paid the promotion bonus of £40,000, which the forecast does not count |

The Fallen giant shows both the strength and the limit of the approach. In week 23 the club had money in the bank, and the forecast put the balance after week 42 within £1,353 of what it turned out to be. It then gave a warning about the summer that the promotion bonus made unnecessary.

## 6. Decisions I need from you

| | Decision | My recommendation |
|---|---|---|
| **1** | Three views of Money (Summary, Forecast, Statement), or everything on one long page? | Three views. Summary carries the three lines that matter; the detail is one tap away. |
| **2** | The statement newest week first, or oldest first as in your example? | Newest first, with this week at the top. |
| **3** | Money that depends on a draw, a result or chance is left out of the forecast and listed as not counted. That includes the promotion bonus even when you are in a promotion place. Agree? | Yes. A forecast you can rely on as a minimum is worth more than a closer guess that is sometimes too high. The alternative is an allowance for a typical cup run and typical television fees. I do not recommend it: it would be my invention, and it would be wrong in most seasons. |
| **4** | Show the week the bank would call in the overdraft, as well as the week the limit is reached? | Yes. It is the game's existing rule, stated as a date, and it is the event that ends a game. |

Two smaller things I would do unless you say otherwise:

* **Figures are shown to the pound,** so that every card adds up exactly. The ESTIMATE mark, and not rounding, says which of them are estimates.
* **One sentence on the bank loan card changes,** because the screen would otherwise show two different figures called turnover. Today it says the limit is "half your turnover (gates, television and sponsorship)". The bank's figure is its own simpler estimate (£354,000 for Blackpool, against the forecast's £376,575). The sentence would read: "The limit is half of what the bank reckons a season's gates, television and sponsorship to be (£354,000), so it grows as the club does." The limit itself is not changed.

## 7. If you approve: what is built and how it is tested

* **Where:** the screens file only. The engine file is not touched, nothing new is saved, and no saved game needs converting. Build `1.8.0-matchday-qb5b`.
* **The forecast's sums** go into the game as they stand in `tools/qb5b-proposal/forecast.js`, with European home ties added to the ties already drawn.
* **A new suite** will hold, over played seasons: the cost lines equal to what the season charges, to the pound; the forecast moving at once when a player is signed or sold, staff change, the ticket price changes or a stand is ordered; one-off movements never reaching the operating result; each of the four overdraft messages; the statement reconciling to the balance in every week, across a summer, after a change of club, for each manager in a hot-seat game, with a record that has run out, and for a game saved before the change.
* **The existing suites are not changed.** The view chosen is held the way the Home crowds view is, so nothing is carried from one manager to the next.
* **The full regression** is run with the runner and all its prerequisites, as for Q-b5a.

## 8. The pictures

`Q-b5b proposed layouts.html`, in four parts:

1. **An ordinary game:** Blackpool, Division 4, week 13. Summary, Forecast, Statement.
2. **A club heading for trouble:** the game's Skint scenario, week 6. Summary, Forecast, Statement.
3. **A club in credit heading past its limit in the summer:** the game's Fallen giant scenario, week 23. Summary, Forecast.
4. **The statement over a summer, and where the record runs out:** the Blackpool game of part 1, played on into season 2.

What was decided in each game is written beside it, and nothing else was. The pictures are made by `node tools/qb5b-proposal/pictures.js <folder>` and the page by `python3 tools/qb5b-proposal/page.py <folder> <page>`. I also checked the three views at 360 points with a Division 1 club's seven-figure sums: everything stays inside its card.

## 9. Estimate

Unchanged. Q-b5b was planned at two working days and the layouts are within that. The twelve working days for Q-b5, and the half day for Home crowds, stand.

The time-weighted youth coach proposal is still owed to you before Q-b5e.
