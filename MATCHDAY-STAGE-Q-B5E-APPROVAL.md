# Stage Q, Q-b5e: John's approval and closure, and his requirements for Q-b5f and the Q-c plan (18 December 2026, 17:06)

**Received 18 December 2026, 17:06, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5E.md`. Kept here word for word.**

It formally approves and closes Q-b5e at checkpoint commit `edd06fc`, build `1.8.0-matchday-qb5e`, tested code `f5f84e3`, with
every rule as implemented and no further work on the mechanics. It accepts 81 of 84 with the three known exceptions, all limits
unchanged. It asks for one correction to the report (the Fallen giant's restricted weeks fell from 23.8 to 0.2, not by half);
keeps the balance measurements for Q-d; records the £80 for no youth coach and the Useless heading as a minor decision for Q-d,
with no change to the wage calculation authorised; keeps longer-career storage, export and import, save migration and maximum
hot-seat testing, on real phones, for Q-d; and asks that the release configuration, with every Q-b5e rule on, be tested
extensively before final acceptance, beside the compatibility testing. It authorises Q-b5f (documentation and the Q-b5 closeout)
and asks, alongside it, for a proposed Q-c plan to agree before any optimisation work. Nothing below this line is mine.

---

Thanks for the comprehensive update.

I've reviewed the new screens and they look great. I've also reviewed the checkpoint report, balance comparisons, youth coach results and storage measurements.

I'm very happy with the progress and pleased that we've now implemented all 24 of our agreed Q-b5 requirements.

## 1. Approval of the gameplay changes

I'm happy to approve all the Q-b5e changes as implemented:

- UI13 / Q33 – Scout search pagination and the repeated search exploit correction.
- UI17 – Expansion of the financial ledger to 400 entries.
- UI18 – Revised ground safety starting levels and improvement costs.
- UI21 / Q32 – Highest-grade weekly staff wages.
- UI21 / Q32 – Time-weighted youth coach calculation.
- UI22 – Two starting youth players.

I'm particularly pleased that the two staff-related exploits have been closed without unnecessarily restricting the manager's ability to change staff.

The deterministic scout search also sounds like a considerable improvement, particularly now that searching for players no longer affects subsequent match results through the shared random numbers.

## 2. Ground safety and gameplay balance

I'm happy with the balance results and the previously agreed ground safety figures.

The reduction in safety improvement costs, crowd trouble, fines and capacity restrictions is exactly what I wanted to achieve.

The Fallen Giant scenario appears more manageable while remaining a substantial financial challenge.

I'm also pleased that neglecting stadium safety continues to have consequences over a longer career.

I don't think any further adjustments to ground safety, deterioration, fines or other associated mechanics are required at this stage.

Please retain the complete balance measurements for comparison during Q-d.

One minor correction to the checkpoint report: the Fallen Giant's restricted weeks have fallen from approximately 23.8 to 0.2, rather than halving. Please ensure the summary reflects the measured figures.

## 3. Youth coach calculation

I'm happy with the implemented calculation and the revised worked examples.

It makes sense that the week in which a member of staff is dismissed still counts towards their wages and, consequently, their contribution to the annual youth intake.

I'm satisfied that the calculation now rewards the manager appropriately for their investment throughout the season.

I'm also happy with the displayed average being truncated to two decimal places rather than rounded up.

Please retain:

- The whole-season average.
- Four potential points per average coaching grade, rounded as agreed.
- The additional prospect threshold of 1.5.
- The existing weekly development mechanics.
- The one-time migration assumption for older saves.
- The club-specific coaching record.

No further amendments are required.

## 4. Youth coach minimum wage

Thank you for explaining the £80 weekly charge when selecting None.

Now that I understand this is a consequence of the shared staff wage table rather than a deliberate academy cost, I think we should eventually resolve the inconsistency.

A manager selecting None would reasonably expect not to pay a youth coach.

However, I don't want to reopen the gameplay balancing work at this stage.

Please retain this as a minor decision for Q-d, alongside the existing inconsistency between the Useless heading and the None button.

We can then decide whether the lowest grade should consistently be called Useless or whether a genuine no-coach option should be available without a wage.

No change to the wage calculation is authorised by this message.

## 5. Financial ledger and save compatibility

I'm happy with the storage measurements.

The additional compressed storage requirements are very modest, even for an eight-manager game.

I'm particularly pleased that the active game and all eight named save slots were retained successfully.

Please retain the existing-save migration safeguards and the identification of incomplete financial history.

Longer-career storage, export/import, save migration and maximum hot-seat testing should remain part of Q-d, including testing on actual mobile devices.

## 6. Regression and expected changes

I accept the final regression result of 81 out of 84 suites passing, with only the three known exceptions remaining:

- Match setup: 812 ms against 400 ms.
- Q25 – Paint-ahead.
- Q30 – Camera panning: 153 against 150.

All existing limits remain unchanged.

I'm happy with the documented changes to the older reference-based suites where they need to run under the Q-b5d compatibility setting.

I'm particularly pleased that the five complete three-season games remain identical to Q-b5d when the new rules are switched off.

However, please continue to distinguish between historical compatibility testing and testing of the actual customer rules.

As we approach final acceptance, the full release-equivalent game must also be tested extensively with all the approved Q-b5e mechanics enabled.

This includes the relevant training, tactics, match records, substitutions, injuries, contracts and financial functionality.

Passing the old fingerprints is an important safeguard, but should not replace functional testing of the intended release configuration.

Please retain both regression records and all the documented explanations for the expected differences.

## 7. Performance measurements

The latest setup measurement of 812 ms is obviously higher than we would like, but the back-to-back comparison with Q-b5d is reassuring.

Please retain all the measurements for Q-c.

I don't think any separate performance investigation is necessary during Q-b5f.

Once we reach Q-c, I would like us to establish controlled, repeatable performance baselines before making optimisation changes.

The previously agreed real-device benchmarking on my Galaxy S23 Ultra remains particularly important.

## 8. Formal Q-b5e approval

I formally approve and close Q-b5e at checkpoint commit `edd06fc`, build `1.8.0-matchday-qb5e`, with the tested code at `f5f84e3`.

Please record this approval and retain all previous checkpoints, individual rule switches, regression records, comparison builds and approved functionality.

No further work on the Q-b5e gameplay mechanics is required at this stage.

## 9. Next checkpoint – Q-b5f

Please proceed with Q-b5f, covering documentation and the formal Q-b5 closeout.

I would like this to include:

- Updating How to Play to reflect the completed functionality.
- Updating What's New.
- Updating the relevant About information.
- Documenting the new financial management views.
- Documenting the Pre-match screen and the three match viewing options.
- Explaining the revised scouting, staff wage, youth development and ground safety mechanics.
- Applying our agreed principle of explaining how the game works without telling managers which decisions to make.
- Updating the consolidated Q-b5 backlog to show the final status of all 24 requirements and the related fixes.
- Confirming that all agreed Q-b5 requirements have been completed.
- Completing the final regression and checkpoint report.

I'm not looking for another comprehensive wording review at this stage.

As previously discussed, I will undertake my own detailed sweep of the game's text towards the end of Q-d, before commercial preparation.

I'm happy to retain the planned half-day estimate for Q-b5f.

## 10. Preparing for Q-c

Alongside the Q-b5f closeout, please provide a proposed Q-c performance optimisation plan for us to agree before any optimisation work begins.

I would like the plan to cover:

- Match setup time.
- Tap-to-first-picture time.
- Opening the Pre-match screen.
- Weekly game processing.
- Time to receive an instant result.
- Text match tap-to-first-line time.
- Frame rates and slow frames.
- Worst-frame performance and occasional freezes.
- Camera panning and painting-ahead exceptions.
- Memory usage.
- Caching and unnecessary graphical rebuilding.
- Half-time transitions.
- General interface responsiveness.

Please retain the previously discussed setup-time improvement target of approximately 300 ms, with 250 ms as a stretch target, subject to the findings of the initial profiling work.

I would like to agree the benchmarking methodology, proposed optimisation priorities, acceptance criteria, checkpoints and realistic timelines before beginning Q-c.

No reduction in graphical quality, animation quality, gameplay functionality or engine integrity should be introduced simply to improve performance figures.

## 11. Remaining roadmap

Following Q-b5f, our roadmap remains:

- Q-c – Performance optimisation.
- Q-d – Final acceptance and release-candidate testing.
- My comprehensive final text and wording review during Q-d.
- Milestone 5 – Commercial release preparation, including Mixpanel validation.
- Milestone 6 – Marketing and commercial launch.

The correction to test-contracts.js remains required before final acceptance.

The Mixpanel review remains scheduled for Milestone 5, with no investigation or correction of historical usage figures.

We must also retain the outstanding artwork, camera and mobile presentation observations for their previously agreed review stages.

All existing development safeguards remain in place.

Everything remains on milestone-4-matchday.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very happy with the progress and the new screens.

I feel we have now reached our initial feature-complete version of Soccer Manager '91. Let's complete Q-b5f and then concentrate on making the game as fast, reliable and polished as possible before commercial preparation.
