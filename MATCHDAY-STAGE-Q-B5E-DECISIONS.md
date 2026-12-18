# Stage Q, Q-b5e: John's decisions on the consolidated plan and the youth coach (18 December 2026, 11:22)

**Received 18 December 2026, 11:22, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5E-PLAN.md`. Kept here word for word.**

It approves the consolidated Q-b5e plan and Option A of decision Y1 (the whole-season average grade of youth coach, each week at
the grade paid for; potential 4 x the average rounded; an extra prospect at 1.5 or more), and authorises building Q-b5e in the
order of section 6 of the plan, with separate work-in-progress commits and pushes. It adds: the displayed average precise enough
that rounding cannot suggest 1.5 has been reached when it has not; the existing-save assumption made once only; no extra Excellent
pages after a downgrade beyond what the rules already allow; the compressed save sizes and the eight-manager, eight-slot test; the
staff wording to say the highest grade in each role is charged; the important functional checks also run under the new customer
rules; differences separated into approved changes, genuine regressions and changes from different use of random numbers; and an
explanation of the £80 a week for no youth coach (no change to it authorised). Estimate 2.5 working days, with the possible half
day acknowledged. "Please do not commence Q-b5f until Q-b5e has been reviewed and formally approved." Nothing below this line is
mine.

---

Thanks for the comprehensive implementation plan and the youth coach proposal.

I've reviewed the full document and I'm happy with the proposed approach. I think the whole-season average is a much fairer solution to the youth coach exploit and addresses the concerns I raised previously.

I'm happy to approve Q-b5e, subject to the following confirmations and minor clarifications.

## 1. Y1 – Time-weighted youth coach

Option A.

I approve the whole-season average calculation, with each week counted at the grade of youth coach paid for that week.

Please retain:

- None = 0.
- Average = 1.
- Good = 2.
- Excellent = 3.
- Potential increase of four points multiplied by the average grade, rounded to the nearest whole point.
- One additional prospect when the average grade is 1.5 or greater.

I prefer the 1.5 threshold to 2, as it avoids unnecessarily penalising managers who make relatively minor staff changes during the season.

The worked examples demonstrate that the system achieves what I wanted:

- Employing an Excellent youth coach throughout the season retains the existing benefits.
- Employing one for most of the season provides a proportionate benefit.
- Temporarily downgrading a youth coach does not result in an unfair loss of the investment already made.
- Employing an Excellent youth coach for the final week only no longer provides the full benefit.

I'm happy for the existing weekly development of youth players to remain unchanged.

Please ensure the season's youth coaching record resets appropriately following the summer intake.

I'm also happy with the proposed presentation on the Youth and Staff screens. Please ensure the displayed average is sufficiently precise that rounding cannot misleadingly suggest the manager has reached the 1.5 threshold when they haven't.

The explanations should remain factual, without advising the manager which youth coach to employ.

## 2. Existing saves and changing clubs

I accept your proposed approach to existing saves.

Where historical youth coaching records do not exist, I'm happy for the weeks already played to be treated as having been completed at the grade employed when the save is first loaded.

Please ensure this is a one-time migration assumption, rather than something that can be recalculated by repeatedly loading the game or changing staff.

There should be no retrospective financial charges.

I'm also happy for the youth coaching record to belong to the club rather than the manager.

When changing clubs, the manager should take over the relevant club's existing youth coaching record, with the full benefit of their own decisions becoming available over subsequent seasons.

Please retain the existing treatment of computer-controlled clubs. No expansion into AI youth academies is authorised.

## 3. UI13 and Q33 – Scout searches

I approve the proposed implementation.

Please retain:

- Useless – 5 players.
- Average – 10 players.
- Good – 20 players.
- Excellent – All matching players, with 40 per page.

The deterministic weekly ranking for Useless scouts sounds like a sensible solution.

I'm happy for genuinely different search criteria to produce different results where appropriate, provided repeating the same search or making changes that leave the same eligible players cannot generate another random selection.

I understand that the basic information revealed by a Useless scout can already be obtained by browsing club squads. There is therefore no need to introduce additional restrictions on legitimate searches.

I'm particularly pleased that the search process will no longer consume the match engine's random numbers.

Regarding Excellent scout pagination, I agree with retaining the existing maximum of 40 names in the stored scouting report.

Please ensure that additional pages cannot remain accessible after downgrading the scout, other than information the manager would already be entitled to see under the existing rules.

No wider changes to the scouting system are required.

## 4. UI17 – Financial ledger

Agreed.

Please increase the ledger from 200 to 400 entries and retain the approved Summary, Forecast and Statement layouts.

I'm happy with the proposed migration marker for older saves that have already reached the 200-entry limit.

It is important that increasing the storage limit does not give the impression that previously discarded financial history is complete.

Please retain exact reconciliation and clearly identify incomplete historical records.

The estimated additional storage requirement sounds reasonable.

Please complete the proposed compressed save-size measurements and the maximum eight-manager, eight-save-slot test.

## 5. UI18 – Ground safety

I confirm the previously agreed changes:

- Safety improvement cost reduced from 40p to 15p per seat per safety point.
- Starting safety calculated as 60 + 25 × prestige / 64, retaining the existing variation of plus or minus 8.
- Fallen Giant starting safety of 50.

I'm happy to retain the existing £5,000 minimum charge and rounding to £500.

The revised example costs look much more appropriate, particularly for smaller Division 4 clubs.

Please retain all existing safety deterioration, crowd trouble, fines, board confidence and capacity restriction mechanics.

The revised improvement prices should apply to existing games without retrospectively changing their current safety levels.

No wider safety changes are authorised.

## 6. UI21 and Q32 – Staff wages

I approve the proposed highest-grade weekly wage calculation.

Managers should remain free to change staff throughout the week, with each role charged once at the highest grade employed during that week.

Please retain the distinction between:

- The committed wage for the current week.
- The ongoing weekly wage based on the staff currently employed.

I would slightly amend the proposed explanatory wording so that it is clear we are charging the highest grade for each role, rather than charging separately for every individual employed during the week.

For example:

"This week's wages are based on the highest staff grade employed in each role during the week."

Please ensure the financial forecast and statement correctly reflect these charges, including mid-week staff changes and existing save migration.

One minor observation: you mentioned that selecting None for the youth coach still costs £80 per week in Division 4.

Does this represent basic youth academy staffing costs, or is it simply a consequence of the existing staff wage calculation?

I'm not authorising any additional changes to this at present, but would appreciate an explanation.

## 7. UI22 – Starting youth players

Agreed as proposed.

Please retain two starting youth players at every human manager's starting club, generated using the existing youth intake mechanics.

I'm happy with their proposed ages, skill levels, potential and wages.

Please retain the existing annual intake, youth team capacity, development and promotion rules.

I'm also happy with the treatment of the Relegation Scrap scenario and the existing game creation option.

No youth players should be retrospectively added to existing saves, and no computer-controlled youth academies should be introduced.

I understand that adding youth players from the beginning changes how the game's random numbers are subsequently consumed.

This is acceptable, provided the established fingerprints remain identical with the new rules switched off and the wider balance tests with the rules enabled demonstrate no unintended changes.

## 8. Switches, regression and balance testing

I'm happy with the proposed implementation order and the separation of each change into its own commit.

Please retain the individual rule switches and the Q-b5d compatibility setting.

I'm particularly keen to ensure that we distinguish between:

- Expected differences resulting from approved gameplay changes.
- Genuine regressions.
- Changes caused by different consumption of random numbers.

Where existing seeded tests need to run under the Q-b5d rules to reproduce their original reference results, I'm happy for this to be documented and implemented as proposed.

However, please ensure the important functional checks are also exercised under the new customer rules. Passing the previous fingerprints alone is not sufficient to establish that the revised game works correctly.

Please retain the proposed balance comparison covering league points, goals, finances, sackings, ground safety, crowd trouble, fines and the consequences of starting youth players.

I would like to see the actual differences at the checkpoint, including any unexpected findings.

All existing regression and performance thresholds remain unchanged.

Please complete the nine agreed acceptance checks and the full regression with every prerequisite prepared automatically.

The match engine's simulation mechanics, graphical matchday, text match and previously approved interfaces remain unchanged except for the specifically authorised Q-b5e amendments.

## 9. Timeline and authorisation

I approve the consolidated Q-b5e implementation plan and Option A for the youth coach calculation.

I'm happy with the confirmed estimate of 2.5 working days and acknowledge the possibility of an additional half-day if the existing seeded tests require more work than anticipated.

Please proceed in the order set out in section 6 of your plan, with separate work-in-progress commits and pushes.

At the completed checkpoint, please provide:

- Updated customer build.
- Development build.
- Rules-on preview.
- Before-and-after screenshots of the affected screens.
- Youth coach calculation results.
- Gameplay and economic balance comparison.
- Save compatibility and storage measurements.
- Expected changes versus genuine regressions.
- Full regression results.
- Checkpoint report.

Please do not commence Q-b5f until Q-b5e has been reviewed and formally approved.

## 10. Remaining roadmap

Once Q-b5e is complete, I would like us to concentrate on completing the game rather than introducing further functionality.

The roadmap remains:

- Q-b5e – Approved gameplay and balance adjustments.
- Q-b5f – Documentation and Q-b5 closeout.
- Q-c – Performance optimisation.
- Q-d – Final acceptance and release-candidate testing, including my comprehensive text review.
- Milestone 5 – Commercial release preparation, including Mixpanel validation.
- Milestone 6 – Marketing and commercial launch.

The correction to test-contracts.js remains required before final acceptance.

The Mixpanel review remains scheduled for Milestone 5, with no investigation or correction of historical usage figures.

All existing development safeguards remain in place.

Everything remains on milestone-4-matchday.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm happy with the plan and the youth coach solution. Please proceed with Q-b5e.
