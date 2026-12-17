# Stage Q, Q-b5b: John's approval of the layouts, his decisions and his authorisation to build (17 December 2026, 08:34)

**Received 17 December 2026, 08:34, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5B-PROPOSAL.md` and its ten pictures. Kept here word for word.**

It approves the proposed layouts with no further design round; answers the four decisions (three views with Summary the default; the
statement newest week first; a conservative forecast that leaves out money depending on a draw, a result or chance, described as
conservative and not as a guaranteed minimum; both overdraft weeks shown, the eight-week rule followed exactly and no date invented);
adds clarifications on wording and on the sums (section 5); and authorises the building of UI16 and UI17 with no change to the
financial rules, the match engine or the save format. Nothing below this line is mine.

---

Thanks for the update and the proposed layouts.

I've reviewed all ten screenshots and the accompanying proposal, and I'm very happy with the direction you've taken.

The financial management screens are a considerable improvement over the existing Money screen, and I think they will make managing a football club much more intuitive.

I'm happy to approve the proposed layouts, subject to the following decisions and minor clarifications.

## 1. Three separate views

Agreed.

Please retain the three views:

- Summary.
- Forecast.
- Statement.

I much prefer this approach to one long page, particularly when playing on a mobile phone.

The Summary provides the key information immediately, while the other two views allow the manager to investigate the figures in more detail.

Please retain Summary as the default view and the existing Premium Dark styling.

I'm happy with the proposed visual layouts and don't think any further design iterations are necessary before implementation.

## 2. Statement order

Agreed – newest week first.

I prefer your suggestion to my original example, as it makes much more sense to have the current financial position immediately visible.

I'm also happy with:

- Showing the latest ten weeks by default.
- The ability to display earlier weeks.
- Expandable individual transactions.
- The current incomplete week being clearly identified.
- Separate summer transactions.
- Season headings.
- Opening and closing balances.
- The treatment of incomplete historical records.

Please retain exact reconciliation to the current cash balance.

Where historical information is incomplete, please continue to identify this clearly rather than reconstructing or inventing transactions.

## 3. Conservative financial forecast

Agreed.

I'm happy for the forecast to exclude income that depends on future draws, results or chance, including:

- Cup ties that have not yet been drawn.
- Future cup prize money.
- Live television appearances.
- European ties that have not yet been determined.
- Promotion bonuses.

Please include already-drawn European home matches as proposed.

I'd rather the forecast was cautious than encouraged managers to spend money they may never receive.

However, I would describe this as a conservative forecast rather than a guaranteed minimum balance.

As your testing demonstrated, unexpected repairs, fines, lower attendances and other factors can result in a club finishing below its forecast.

Please ensure the wording makes this clear and retains the explanation of what is and is not included.

I'm comfortable with the forecast potentially understating income significantly for successful Division 1 clubs. I don't think we need to introduce speculative income allowances, additional forecast scenarios or more complicated financial modelling at this stage.

## 4. Overdraft warnings

Yes, please show both:

- The estimated week in which the overdraft limit will be exceeded.
- The estimated week in which the bank would call in the overdraft.

The Skint example demonstrates how useful this information could be.

Please ensure that the calculation of when the bank calls in the overdraft correctly follows the existing rule of eight consecutive weeks beyond the limit.

If scheduled income brings the club back within its limit, this should be reflected in the forecast.

Where the forecast does not extend far enough to establish when the bank would call in the overdraft, please don't invent a date.

I'm also happy with the proposed treatment of situations where:

- The overdraft limit is not expected to be reached.
- The limit is expected to be exceeded during the season.
- The summer wage payment causes the limit to be exceeded.
- The club is already beyond its overdraft limit.

These should remain informative warnings rather than instructions telling the manager what action to take.

## 5. Presentation and financial calculations

I'm happy with the figures being shown to the nearest pound so that the detailed breakdowns reconcile.

I'm also happy with the revised wording explaining how the bank determines its lending limits.

Please make it unambiguous which figure relates to the bank loan limit and which relates to the overdraft limit, while retaining the existing lending mechanics.

The highlighted ten-week summer wage payment is particularly useful. Please retain this presentation in both the operating forecast and the cash forecast, together with the explanation on Summary.

Please ensure that:

- The annual operating forecast is clearly described as a full season based on the club's current financial structure, rather than actual year-to-date results.
- The summer wages are included in the 52-week wage total and are not counted twice.
- Bank interest, overdraft interest and loan repayments are properly reflected in the cash forecast.
- The distinction between operating performance and cash movements remains clear.
- The one-off movements card identifies any incomplete historical information where older ledger entries are no longer available.

The forecast should continue to update immediately when the manager makes a decision affecting the club's financial position.

## 6. Authorisation to implement Q-b5b

I'm happy to approve the proposed layouts and authorise implementation of:

- UI16 – Financial forecasting.
- UI17 – Weekly financial statements.

Please proceed with the approach described in your proposal, incorporating the minor clarifications above.

No changes to the underlying financial rules, match engine or save format are authorised as part of this checkpoint.

The expansion of the financial ledger from 200 to 400 entries remains scheduled for Q-b5e.

Please retain the proposed testing approach, including:

- Verification of financial calculations against completed seasons.
- Exact statement reconciliation.
- Forecast responsiveness to managerial decisions.
- Overdraft warning calculations.
- Season transitions and summer payments.
- Historical records that have reached their storage limit.
- Changes of club.
- Existing save compatibility.
- Hot-seat privacy.
- Mobile layouts, including seven-figure financial amounts.
- Full regression with all prerequisites prepared automatically.

All existing regression thresholds remain unchanged.

Please provide the completed Q-b5b build, before-and-after screenshots and checkpoint report for my review before moving on to Q-b5c.

## 7. Roadmap and outstanding decisions

I'm happy with the existing timeline and the two working days allocated to Q-b5b.

The remaining roadmap is unchanged:

- Q-b5b – Financial management.
- Q-b5c – Pre-match comparison and navigation.
- Q-b5d – Text-based match viewer.
- Q-b5e – Approved gameplay and balance adjustments.
- Q-b5f – Documentation and closeout.
- Q-c – Performance optimisation.
- Q-d – Final acceptance and release-candidate testing.
- Milestone 5 – Commercial release preparation.
- Milestone 6 – Marketing and commercial launch.

The time-weighted youth coach proposal remains outstanding and requires my approval before implementation in Q-b5e.

Please continue with regular work-in-progress commits and retain all previously approved checkpoints.

Everything remains on milestone-4-matchday. No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very happy with these proposed financial management screens and look forward to reviewing them in the game.
