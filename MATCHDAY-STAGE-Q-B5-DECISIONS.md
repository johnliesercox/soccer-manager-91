# Stage Q, Q-b5: John's decisions on the scope (16 December 2026, 13:42)

**Received 16 December 2026, 13:42, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5-SCOPE.md`. Kept here word for word.**

It settles decisions D2 to D15, agrees the six checkpoints (Q-b5a to Q-b5f) and authorises Q-b5a to begin, with the development build
separated first. The final ground safety figures (UI18) and the youth coach calculation (part of UI21) remain for him to agree.
His list itself is `MATCHDAY-STAGE-Q-B5-BRIEF.md`. Nothing below this line is mine.

---

Thanks for the comprehensive review. I've now reviewed the full scope document with ChatGPT.

There's quite a lot more work here than I originally anticipated when we started discussing the interface improvements, but the investigation has also uncovered several genuine issues that I think are worth addressing before launch.

I'm particularly pleased that we identified the staff exploits, the ground safety economics and the financial forecasting issues now, rather than after releasing the game.

## 1. Scope and timelines

I'm happy to retain all 23 items within Q-b5, together with the related backlog fixes you've identified.

I accept the revised estimate of twelve working days as our planning estimate, although hopefully we can complete the work more quickly if the checkpoints progress smoothly.

I don't think we need to allow a full day for each of my reviews. Where possible, I'll review the changes promptly so that we can maintain momentum.

I would prefer to retain the separate checkpoints rather than combine them simply to save approximately one day.

I agree with the following structure:

- Q-b5a – Interface cleanup, information and navigation.
- Q-b5b – Financial management.
- Q-b5c – Pre-match comparison and navigation.
- Q-b5d – Text-based match viewer.
- Q-b5e – Approved gameplay and balance adjustments.
- Q-b5f – Documentation, final regression and closeout.

Please keep me informed if the expected effort materially changes, rather than allowing additional work to accumulate without discussion.

## 2. Decisions D2–D15

### D2 – Exceptions to the feature freeze

I agree to the following specifically scoped exceptions:

- UI09 – Numerical opposition strength information based on scout quality.
- UI13 and Q33 – Scout search pagination and the repeated search exploit.
- UI17 – Increasing the financial ledger to 400 entries.
- UI18 – Ground safety starting values and improvement costs, subject to balance testing and final approval.
- UI21 and Q32 – Staff wage and youth coach exploits, subject to the comments below.
- UI22 – Starting youth team players.

These are the only exceptions to the feature freeze being considered.

Please retain the proposed switches or creation options and demonstrate that the established pinned results remain unchanged with the new rules switched off.

### D3 – Opposition strength figures

Option A.

I would like numerical values based on the quality of the employed scout:

- Useless – No opposition strength figures.
- Average – Overall opposition strength.
- Good – Defence, midfield and attack.
- Excellent – Defence, midfield and attack, together with the additional existing intelligence available at this grade.

Please retain the distinction between Good and Excellent scouts and the existing restrictions relating to other human managers.

Where an overall opposition strength figure is displayed, please provide an equivalent overall figure for my team so that I can make a meaningful comparison.

I'm happy for you to reassess the scouting balance before closing this checkpoint.

### D4 – Matchday options and navigation

Option A.

I'm happy for the three match options to be available directly on the pre-match screen in a single-player game.

The manager can review the comparison, return to the club if necessary, or proceed with their preferred match experience.

I also agree with your proposed hot-seat approach.

Please ensure that entering and leaving the pre-match screen does not commit the match, advance the week, consume game random numbers or alter any other aspect of the game.

### D5 – Text-based match viewer

Agreed as described.

Approximately 50 seconds for a normal 90-minute match sounds ideal, with a maximum target of around 60 seconds, excluding managerial decision time.

Please retain the appropriate significant match events, short pauses at important incidents, the progressing clock, Skip functionality and half-time management when substitutions are enabled.

I'm particularly keen to see the proposed interface for this before implementation.

All match viewing options must retain identical authoritative outcomes when the same managerial decisions are made.

### D6 – Scout search pagination and repeated searches

Option A.

I actually prefer your proposed approach now that I understand the existing restrictions are a benefit of employing better scouts.

Please retain:

- Useless – 5 players.
- Average – 10 players.
- Good – 20 players.
- Excellent – Pagination of all matching results, with 40 players per page.

Please also correct Q33 so that repeatedly performing the same search within the same week does not generate a different list of players.

Check whether trivial variations in the search criteria could undermine this restriction, and ensure the search process does not interfere with the match engine's random numbers.

I'm not looking for a significant redesign of the scouting system, just a sensible closure of the identified loophole.

### D7 – Financial forecast

Yes to both additional lines:

- Expected closing cash balance at the end of the season.
- Estimated time until the overdraft limit is reached.

The discovery that player wages are paid for 52 weeks, including a substantial summer payment, helps explain some of the financial difficulties I've encountered during testing.

Please make the summer wage bill particularly clear within the financial forecast.

I would also like the forecast closing balance and estimated time until the overdraft limit to account for known scheduled payments and receipts, rather than simply extrapolating the current weekly losses, wherever practical.

Please distinguish between the full-season operating forecast and the forecast cash movements from the current point in the season.

If the overdraft limit is not expected to be reached, the screen should communicate that clearly rather than display an artificial number of weeks.

These are forecasts, not guarantees, and should be labelled accordingly.

### D8 – Financial ledger

Agreed. Please increase the ledger from 200 to 400 entries as part of package E.

The additional save size sounds entirely reasonable.

Please ensure older saves continue to display only the history actually available, and that the statement clearly identifies where older history is unavailable or where the earliest recorded week is incomplete.

### D9 – Ground safety

I like your proposed starting safety distribution and the reduction in improvement costs from 40p to 20p per seat per safety point.

The proposed median Division 4 starting safety of 63 is very much in line with what I had in mind.

I'm happy for these to be the initial candidates for the balance run.

There are two points I would like to investigate:

**Fallen Giant**

I appreciate that this is designed to be a particularly challenging starting scenario.

However, the oversized stadium, associated upkeep costs and limited attendances already create a substantial financial challenge.

Could you compare starting safety of 40, 50 and 55 as part of the balance run? I'm not necessarily requesting that we change it, but I would like to understand the difference before deciding.

**Financial incentives**

Please ensure that the revised improvement costs make maintaining safety a meaningful decision.

We don't want the optimal long-term financial strategy for a small club simply to be ignoring stadium safety altogether.

For now, retain the existing deterioration rate, fines and capacity restrictions unless the balance run identifies a genuine issue that requires further discussion.

I'm happy for the new improvement price, once approved, to apply to existing games, without retrospectively changing their current safety levels.

Final implementation approval for UI18 will follow the balance run.

### D10 – Staff wages and youth coach

**Staff wages**

Option A.

I agree that charging the highest grade employed during the week is a better solution than restricting changes to once per week.

Please allow managers to change their staff freely, with the highest grade employed in each role determining the applicable wage for that week.

The Staff screen should clearly communicate the current week's committed wage and the ongoing weekly wage based on the staff currently employed.

No double charging or retrospective charges on existing saves.

**Youth coach**

I agree that the last-week hiring exploit needs to be closed.

However, I'm not entirely convinced by using the lowest grade employed from week 22 onwards.

For example, someone could employ an Excellent youth coach for almost the entire season, downgrade for one week due to financial difficulties, and consequently lose most or all of the benefit.

I would prefer a simple solution that reflects how long each grade of youth coach has been employed.

Could we consider an average or time-weighted grade over the second half of the season, or another straightforward mechanism that makes the intake benefit proportionate to the period of employment?

I don't want to overcomplicate the youth system, but I would like the solution to be fair to managers who have genuinely invested in their academy.

Please propose the simplest appropriate solution before implementing this part of UI21.

### D11 – Advice wording

I agree with removing the suggested ticket price row and the associated Use £X button.

Please retain the division's going rate as a factual figure, together with estimated attendance and gate receipts at my chosen ticket price.

On the Ground screen, retain projected support as a neutral figure and show the occupancy percentage on the existing bar.

Regarding the additional advice wording identified in section 12:

1. **Players at other clubs:** Remove the suggested bid amounts and wording advising the manager what a club might accept. Retain known valuation, relevant factual information and the ability to submit an offer. Retain convenient bid controls where these can be presented without revealing recommended successful offer amounts.

2. **Selling players:** Remove the “Cheaper sells faster” advice. Retain convenient pricing functionality, but use neutral labels rather than telling the manager which price is Quick, Fair or Dear.

3. **New stand:** Remove “Only worth it if you're turning people away.”

4. **Ground safety:** Remove “Spend on it before the FA notices.” Retain the factual explanations of safety deterioration, crowd trouble, fines and capacity restrictions.

5. **Home:** Remove “A good week for hard training.”

6. **Training:** Replace “Hire a scout to see who has room to improve” with a factual explanation that potential skill information depends on the employed scout's grade.

7. **Pre-season:** Remove “Back yourselves” from the sponsorship option. Replace the season ticket advice with a neutral explanation of the relevant mechanics and retain the useful financial information.

8. **How to Play:** Apply the same general principle when updating the documentation at closeout.

The overall principle remains that we should explain how the game works, provide the manager with meaningful information and warn them about genuine risks, without telling them how to play successfully.

Please do not remove useful controls or factual information unnecessarily, and don't expand this into another general interface review.

### D12 – Separate development build

Agreed to both recommendations.

Please implement UI04 first, as its own commit with its own full regression before proceeding with the interface changes.

Move both the frame-rate measurement tool and test ping functionality into the development build.

I'm happy for the customer build to become the primary version I review going forward, with the development build and rules-on preview remaining available separately.

Please ensure the customer game does not contain any accessible development tools and that the development build retains everything needed for Q-c.

### D13 – Starting youth team players

Agreed as described.

Two starting youth players at every human manager's club, generated using the existing youth intake rules, sounds ideal.

The tested skill levels, ages and potential sound appropriate.

Please retain:

- Existing youth wages.
- Existing development and promotion rules.
- Existing annual youth intake.
- Existing youth team capacity.
- No changes to existing saves.
- No expansion into computer-controlled youth academies.

I'm also happy with the proposed approach for the different starting scenarios and the New Game creation option.

Please ensure the two players feel like ordinary prospects rather than guaranteed first-team solutions.

### D14 – Penalties and Free Kicks section

Agreed.

Please remove the dedicated Penalties and Free Kicks card from the match report.

I'm happy that unscored direct free kicks, the player who committed the foul and the distance of the free kick will no longer be specifically listed in the report.

All underlying events, records and statistics should remain unchanged.

Please retain penalty goals, missed penalties, direct free-kick goals and relevant disciplinary information in their existing locations, together with the separate penalty shoot-out table.

### D15 – Checkpoints

Agreed to five build checkpoints and a closeout.

I would prefer to retain the separate financial, pre-match and text-match reviews rather than combine them to save a relatively small amount of time.

I'm also happy with your proposal to show the five new or substantially revised interfaces at phone size before building them.

## 3. Additional observations

**Average home attendance**

I like your suggestion of including average home attendances alongside the league table.

This would be particularly useful when comparing clubs and considering future job opportunities.

However, let's avoid cluttering the existing league table or creating additional scope. Please show me how this could work before including it. It could potentially be an optional statistics view rather than a permanent additional column.

Use the actual recorded home attendances already available and label the period accurately.

**Q14 – Historical match reports**

I'm happy with the proposed approach to correcting historical playing positions and recovering player names where the existing information allows.

No invented historical information or additional save storage is required at this stage.

**Existing backlog**

I'm pleased to hear that the half-time interface and preferred substitutes and stand-ins work are already complete.

Please retain the other outstanding items in their existing roadmap positions, including Q29, the Q-c performance work and the Q-d acceptance observations.

## 4. Safeguards and roadmap

All existing development safeguards remain in place.

Please retain the established regression thresholds and report results against the three known exceptions without weakening any acceptance criteria.

All work remains on milestone-4-matchday.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

The Premium Dark design, matchday artwork, 2.0x matchday pace and previously approved functionality remain locked.

Please also maintain the existing roadmap:

- Q-b5 – Management screens and interface polish.
- Q-c – Performance optimisation.
- Q-d – Final acceptance.
- Milestone 5 – Commercial preparation.
- Milestone 6 – Marketing and launch.

Once Q-b5 is complete, I would like us to have a version that feels close to the finished game from a customer perspective, before we concentrate on optimisation and acceptance testing.

As previously discussed, we can still consider further interface amendments if something becomes apparent during extended testing, but I don't want to introduce unnecessary scope or repeat the entire interface review.

## 5. Authorisation to proceed

You have my approval to commence Q-b5a, starting with the development build separation and its independent regression.

Please then proceed with the agreed Q-b5a interface amendments and provide the UI18 balance investigation alongside the checkpoint.

The remaining decisions above should allow us to progress through subsequent checkpoints without unnecessary delays, subject to the usual review and approval process.

The final ground safety figures and the youth coach calculation remain subject to further agreement.

Please flag any material changes in scope, technical findings or estimates as they arise.

Thanks again for the detailed investigation. I think the game will be considerably better for addressing these issues now.
