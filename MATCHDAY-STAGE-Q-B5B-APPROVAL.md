# Stage Q, Q-b5b: John's approval and closure, and his requirements for Q-b5c (17 December 2026, 10:34)

**Received 17 December 2026, 10:34, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5B.md`. Kept here word for word.**

It formally approves and closes Q-b5b at checkpoint commit `c759ef6`, build `1.8.0-matchday-qb5b`, tested code `3da3fef`; approves
UI16 and UI17 with the Summary, Forecast and Statement layouts kept as built; accepts the stated limits of the forecast and asks for
no further work on its method; accepts the two small differences from the approved layouts; accepts the regression of 75 of 78 with
the three known exceptions and their limits unchanged, and asks that the latest setup-time measurement be kept for comparison in
Q-c; and sets out what the pre-match comparison (UI09) and Back to Club (UI10) of Q-b5c must do, with the proposed layout to be seen
by him at phone size before anything is built. Nothing below this line is mine.

---

Thanks for the update.

I've reviewed the new financial management screens on my phone and I'm very happy with them. The layouts look great, and I think the three separate views work particularly well.

This is a significant improvement to the management side of the game.

## 1. Financial screens

I'm happy to approve both:

- UI16 – Financial forecasting.
- UI17 – Weekly financial statements.

Please retain the Summary, Forecast and Statement layouts as implemented.

I'm particularly pleased with the financial reconciliation results and the fact that the new functionality has been achieved without changing the underlying financial mechanics, match engine or save format.

## 2. Forecast accuracy

I accept the limitations you've identified.

The example of the bank calling in the overdraft two weeks earlier than forecast is understandable, given that actual gate receipts can differ from estimated receipts.

Similarly, I accept that European match income forecast several months in advance may differ substantially from the eventual receipts.

I'm not looking for further financial modelling or additional forecast scenarios.

The important thing is that the information is clearly presented as an estimate rather than a guarantee, and that managers understand the actual financial outcome may be better or worse than forecast.

Please retain the existing explanation of what is and is not included.

No further work on the forecasting methodology is required at this stage.

## 3. Minor layout amendments

I'm happy with both differences from the proposed layouts:

- The three view buttons being 44 points high rather than 40.
- The summer wage line reading "of which summer, 10 weeks".

The revised summer wording makes sense and avoids any confusion about whether this amount is included in the 52-week wage total.

I'm also happy for How to Play and What's New to be updated during Q-b5f, as planned.

## 4. Regression

I accept the reported regression result of 75 out of 78 suites passing, with only the three known exceptions remaining:

- Match setup: 563 ms against 400 ms.
- Q25 – Paint-ahead.
- Q30 – Camera panning: 153 against 150.

All existing limits remain unchanged.

Please retain the latest setup-time measurement for comparison during Q-c. Given the variability in the development machine measurements, I don't think we need to investigate this separately at this stage.

The controlled performance benchmarking and optimisation work remain scheduled for Q-c.

I'm pleased that no existing test suite needed to be changed and that the five comparison games produced identical financial balances in the old and new builds.

## 5. Formal Q-b5b approval

I formally approve and close Q-b5b at checkpoint commit `c759ef6`, build `1.8.0-matchday-qb5b`, with the tested code at `3da3fef`.

Please retain all previous checkpoints, regression records and comparison builds.

No further work on UI16 or UI17 is required at this stage, other than the previously agreed ledger expansion to 400 entries during Q-b5e.

## 6. Next checkpoint – Q-b5c

Please move on to Q-b5c, covering:

- UI09 – Pre-match team comparison.
- UI10 – Back to Club from Matchday.

As previously agreed, I would like to see the proposed pre-match layout at phone size before implementation begins.

Please retain our agreed requirements for the pre-match comparison:

- My own team's defence, midfield and attack strength.
- Opposition strength information based on the quality of my employed scout.
- Useless scout – no opposition strength figures.
- Average scout – overall opposition strength, with an equivalent overall figure for my team.
- Good scout – opposition defence, midfield and attack figures.
- Excellent scout – the same strength figures, together with the additional existing intelligence available at this grade.
- My team represented in amber and the opposition in blue.
- Consistent scales for the comparison bars.
- Existing tactical intelligence where permitted by scout quality.
- Existing privacy restrictions for other human managers in hot-seat games.

Please also ensure the comparison reflects my current team selection, formation and tactics.

The main purpose of this screen is to allow me to review the opposition and make any necessary managerial decisions before committing to playing the match.

The Back to Club option is therefore particularly important.

Entering and leaving the pre-match screen must not advance the week, simulate the match, consume game random numbers, process financial transactions or otherwise alter the game.

Please retain our agreed approach to the three match viewing options, including the text-based match viewer that will be implemented during Q-b5d.

I'm happy for the pre-match layout to show where all three options will eventually sit, but there is no need to bring forward the implementation of the text-based viewer.

Please also retain the existing rules-on preview functionality, preferred substitute and stand-in information, and hot-seat safeguards.

## 7. Remaining roadmap

The roadmap remains unchanged:

- Q-b5c – Pre-match comparison and navigation.
- Q-b5d – Text-based match viewer.
- Q-b5e – Approved gameplay and balance adjustments.
- Q-b5f – Documentation and closeout.
- Q-c – Performance optimisation.
- Q-d – Final acceptance and release-candidate testing.
- Milestone 5 – Commercial release preparation.
- Milestone 6 – Marketing and commercial launch.

The time-weighted youth coach proposal remains outstanding and requires my approval before implementation during Q-b5e.

I'm happy with the progress against our existing timeline.

Please continue with regular work-in-progress commits, the automated regression process and all existing development safeguards.

Everything remains on `milestone-4-matchday`. No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very happy with the financial management screens and look forward to seeing the proposed pre-match layout.