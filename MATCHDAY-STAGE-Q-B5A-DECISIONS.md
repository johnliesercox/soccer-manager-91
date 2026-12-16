# Stage Q, Q-b5a: John's decisions on the checkpoint (16 December 2026, 18:32)

**Received 16 December 2026, 18:32, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5A.md`. Kept here word for word.**

It accepts the regression record, asks for five things before Q-b5a is closed (UI08, the Home crowds view as UI24, Q34, two lines of
wording, and a final regression with every prerequisite prepared automatically), settles the ground safety figures for Q-b5e (15p a
seat a point; the proposed starting levels; the Fallen giant at 50), closes Q14, and asks for regular work-in-progress pushes.
Nothing below this line is mine.

---

Thanks for the detailed update. I'm pleased with the progress on Q-b5a, particularly considering the disruption caused by the replacement of your development machine.

I've reviewed the checkpoint document, the updated backlog and the ground safety balance results.

## 1. Development machine and regression

I'm comfortable with how you handled the loss of the unpushed work, and I agree that pushing the recovered changes to the development branch before completing the regression was sensible under the circumstances.

Going forward, please make regular incremental commits and pushes to milestone-4-matchday so that we minimise the risk of losing work again. Clearly distinguish work-in-progress commits from completed and approved checkpoints.

Regarding the regression:

- I accept the three existing exceptions remaining open.
- I'm satisfied with the explanation of the temporary style stopwatch failure, particularly as the latest full regression passed that check at 15.8 ms against the 25 ms limit.
- I accept the explanation for the test-hof.js failure and its subsequent successful rerun.
- I'm pleased that the test runner will now automatically prepare the correct build for that suite.

Please ensure the comparison preview and any other required test dependencies are also prepared automatically before future full regressions.

Please retain an accurate record of the 72 out of 76 suites passing on the original run, with test-hof.js subsequently passing and the development split checks completed successfully.

I don't think another full regression is necessary immediately on the same code. However, please run the full regression again when completing the remaining Q-b5a changes, with all prerequisites in place.

All existing thresholds remain unchanged.

## 2. UI08 – Scout report

I'm happy with the proposed approach in principle.

One consolidated report, with the scout's grade shown once at the top and the amount of information increasing according to scout quality, is exactly what I had in mind.

Please retain the relevant subject headings, remove the individual grade headings and maintain all existing restrictions on what each scout can reveal.

A short factual explanation of the additional information available at higher scout grades is fine, provided it doesn't reveal that information.

Please retain the Premium Dark design and ensure the report remains easily readable on mobile.

Final visual approval will follow my review of the proposed layout and completed screen.

## 3. Home crowds view

Yes, I would like to include this.

I think it will be a useful addition, particularly when assessing other clubs, comparing their support and considering future managerial job opportunities.

I like the approach of having two separate buttons:

- League Table.
- Home Crowds.

Please keep the League Table as the default and retain its existing layout.

The Home Crowds view should show:

- Club name.
- Stadium capacity.
- Average home attendance.
- Average percentage of capacity filled.

Please use the existing recorded attendance information and clearly label the period as the last ten home matches, across all competitions, or fewer where applicable.

Please also retain the explanation that the figures may include matches from the previous season.

Where there is no recorded attendance history, display an appropriate indication rather than an invented average.

I'm happy to approve the additional half-day of work for this feature, subject to the usual visual review.

Please record this as UI24 so it is included in our consolidated interface backlog.

## 4. UI18 – Ground safety improvement costs

Thank you for the detailed balance investigation. The results confirm my original concern that the existing safety economics are not quite right.

I agree with your recommendation of **Option B – 15p per seat per safety point**, reduced from the current 40p.

I'm also happy to approve the previously proposed starting safety distribution:

60 + 25 × prestige / 64, with the existing variation of plus or minus 8.

The typical Division 4 starting safety of around 63 is in line with what I originally wanted.

The revised costs should make safety improvements considerably more manageable for smaller clubs while retaining the financial consequences of neglecting the ground.

I appreciate that, even at 15p, a manager may initially spend less by neglecting safety. However, there are also consequences through board confidence, crowd trouble, capacity restrictions and the eventual cost of restoring the ground.

I don't think we need to make maintaining safety the cheapest possible strategy in every individual season. It should be a meaningful managerial decision with both short-term and long-term consequences.

Please retain:

- Existing safety deterioration of 0.25 points per week.
- Existing crowd trouble calculations.
- Existing fines.
- Existing board confidence consequences.
- Existing capacity restrictions.

No further changes to these mechanics are authorised at this stage.

Please apply the revised safety improvement price to existing saves, but do not retrospectively change their existing safety levels.

I am happy to approve these specific changes for implementation during Q-b5e, with the previously agreed regression safeguards.

## 5. Fallen Giant starting safety

I agree with your recommendation of starting safety at **50**, rather than 40 or 55.

The Fallen Giant scenario should remain challenging, but I think starting immediately below the crowd trouble threshold is unnecessarily harsh, particularly given the financial challenges of maintaining an oversized stadium.

Starting at 50 gives the manager a short period of breathing space without removing the need to address the problem.

The existing stadium size, upkeep costs and other elements of the Fallen Giant scenario should remain unchanged.

## 6. Q14 – Historical match reports

I'm happy with your solution.

Showing the player's own position alongside the position they actually played is sufficient for now.

I don't think we need to introduce additional stored information simply to distinguish whether a player was playing in a learned second position at the time of a historical match.

Please retain the existing safe fallback for unavailable player information.

No further work is required on Q14 unless another genuine defect is identified.

## 7. UI11 – Skill and potential

I'm happy with the revised presentation:

**38 ▲15**

Current skill first, followed by the potential increase, is my preferred format.

Please retain the SK / POT heading, the explanation of the triangle and the existing scout-dependent information restrictions.

I'm also pleased that you identified and corrected the mobile table-width issue during your own visual review.

## 8. Q34 – For Sale table

Yes, please fix this.

Although the issue existed in the previously approved build, I don't want us to knowingly leave a partially clipped Buy button in the customer game.

This is exactly the type of small presentation defect that Q-b5 is intended to address.

Please make the smallest appropriate adjustment to ensure the table fits properly, without compromising readability or unnecessarily changing other tables.

Please verify the fix across the relevant mobile widths, particularly between 380 and 400 points, and with an Excellent scout.

Include Q34 in the Q-b5a closeout.

## 9. Remaining advice wording

Regarding the additional lines identified in section 3.6:

**Scout tab:**

“Bid for any player in the game. You'll pay over the odds.”

Please replace this with a more neutral explanation, such as:

“You can make offers for players who are not currently listed for transfer. Their clubs may demand more than their listed valuation.”

**Scout contacts abroad:**

“Your scout doesn't have the contacts abroad. Hire a good one.”

Please replace this with something factual, such as:

“European scouting is unavailable at your current scout grade.”

Please ensure the wording accurately reflects the existing scouting mechanics.

**How to Play:**

I'm happy for the remaining wording to be addressed at the Q-b5f closeout, as previously agreed.

We should continue to explain the mechanics without advising the manager which decisions to make.

There is no need to conduct another general search for interface wording at this stage.

## 10. Youth coach calculation

Please retain the outstanding requirement to propose a fairer calculation for youth coach benefits based on the period of employment.

As previously discussed, I would prefer a time-weighted approach rather than using the lowest grade employed during the second half of the season.

A manager who has invested in an Excellent youth coach for most of the season should receive a benefit reasonably proportionate to that investment.

This remains subject to agreement before implementation in Q-b5e.

The highest-grade weekly staff wage solution remains approved.

## 11. Completing Q-b5a

I'm happy with the reported technical progress at commit a8c6b09, build 1.8.0-matchday-qb5a.

Before formally closing Q-b5a, please complete:

- UI08 – Consolidated scout report, subject to visual approval.
- UI24 – Home Crowds view.
- Q34 – For Sale table width correction.
- The two minor scouting wording changes above.
- Final regression with all test prerequisites in place.

Please provide the updated customer build, development build, rules-on preview and checkpoint report.

I will complete my visual review before formally approving and closing Q-b5a.

## 12. Next checkpoint – Q-b5b

Once Q-b5a is approved and closed, our next checkpoint remains Q-b5b:

- UI16 – Financial forecasting.
- UI17 – Weekly financial statements.

I'm particularly looking forward to these improvements, as I think they will make a significant difference to the managerial experience.

Please provide the proposed layouts for both screens at phone size before implementation, as agreed.

Remember to include the 52-week player wage calculation, the summer wage bill, forecast closing cash balance, estimated time until the overdraft limit is reached and the distinction between operating performance and cash movements.

The 400-entry ledger expansion remains scheduled for Q-b5e.

## 13. Timeline and safeguards

I'm happy to retain the existing Q-b5 checkpoint structure and the twelve-working-day planning estimate, allowing for the additional half-day for the Home Crowds view.

Please continue to flag any material changes in scope or estimates.

All existing safeguards remain in place:

- Premium Dark design.
- Approved matchday artwork.
- 2.0x matchday pace.
- Existing engine integrity and authoritative results.
- Save compatibility.
- Deterministic behaviour.
- Existing regression and performance thresholds.
- Hot-seat and offline functionality.
- Functional feature freeze, except for the specifically approved changes.

All work remains on milestone-4-matchday.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again for the detailed work and the transparency regarding the development machine and regression issues.

Let's complete and close Q-b5a, then move on to the financial management screens.
