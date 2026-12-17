# Stage Q, Q-b5c: John's approval of the pre-match layout, his decisions and his authorisation to build (17 December 2026, 11:27)

**Received 17 December 2026, 11:27, as an attached text, in answer to `MATCHDAY-STAGE-Q-B5C-PROPOSAL.md`. Kept here word for word.**

It approves the proposed Pre-match layout and authorises the building of Q-b5c (UI09, UI10). Both decisions are Option A: the bars
compare the two elevens like for like and the effect of his match plan is stated beneath them; and in the rules-on preview the three
first-half choices sit on the Pre-match screen. It adds requirements: the comparison refreshes on a change of eleven, formation or
plan; entering, reading and leaving must also not change selections or tactics; repeated or rapid taps must not commit the same week
twice; returning from the full Scout report must not commit the match; the revised navigation must not bypass another manager's
confirmation or reveal private information; Q-b5c has two match options (Watch the match, Instant result), the Text button coming
at Q-b5d; the same game from the same starting state with the same decisions must be shown to give identical underlying results in
the previous and new builds; the scouting balance is measured against the six limits before the checkpoint closes, any unexpected
issue reported with a proposed solution before further changes; and a final text and wording review of the whole game is his own,
towards the end of Q-d, as a separate acceptance check. Nothing below this line is mine.

---

Thanks for the update and the proposed pre-match layouts.

I've reviewed the screens and I'm very happy with them. I think the comparison bars work particularly well, and the new Pre-match screen is consistent with the Premium Dark design.

I'm happy to approve the proposed layouts, with the following decisions.

## 1. Match plan comparison

Option A.

Please retain the like-for-like comparison of the two teams within the bars, using the underlying strength figures.

I prefer showing the effect of my match plan separately beneath the comparison.

This allows me to understand the relative strengths of the two teams and then assess how my tactical decisions affect my own team.

I agree that including my tactical adjustments in the amber bars, without equivalent adjustments to the opposition's blue bars, could create a misleading comparison.

Please retain:

- Overall, Defence, Midfield and Attack.
- My team in amber.
- The opposition in blue.
- A consistent scale of 0 to 100.
- Whole numbers consistent with the Squad screen.
- The existing scout-dependent information restrictions.
- The separate explanation of my match plan's effect, where applicable.

The comparison should refresh whenever I change my starting XI, formation or match plan.

I'm also happy with the proposed approach for figures above 100, retaining the actual numerical value while filling the bar.

## 2. Rules-on preview

Option A.

Please place the three existing first-half choices directly on the Pre-match screen:

- Watch the first half.
- Straight to the team talk.
- Keep the team.

I don't see any benefit in introducing an additional Kick off step.

Please retain the existing half-time management functionality, preferred substitutes, stand-ins and planned substitutions.

The substitution rules must remain off in the standard customer build, as previously agreed.

## 3. Pre-match navigation

I'm happy with the proposed flow.

Play the match on Home should open the new Pre-match screen without committing the match or advancing the week.

I particularly like retaining the main navigation menu on this screen, allowing me to move directly to Squad or other management screens if I want to make changes.

Please retain the clear Back to club option.

Simply entering, reading and leaving the Pre-match screen must not:

- Advance the week.
- Simulate matches.
- Consume game random numbers.
- Process financial transactions.
- Change team selections or tactics.
- Alter the saved game.

Any deliberate managerial changes should continue to work and save as normal.

Please also ensure that repeated or rapid taps on the match options cannot accidentally commit the same week twice.

I'm happy with your proposed treatment of weeks without matches and weeks containing two matches, including European fixtures.

## 4. Scouting information

I'm happy with the proposed information hierarchy:

- Useless – No opposition strength figures.
- Average – Overall opposition strength.
- Good – Overall, Defence, Midfield and Attack.
- Excellent – The same strength figures, together with the additional existing intelligence available at this grade.

Please retain the existing consolidated Scout Report and the button allowing me to access it from the Pre-match screen.

Returning from the full Scout Report should allow me to continue reviewing the fixture without committing the match.

Please maintain the existing restrictions relating to other human managers. Their private team strength, selection and tactical information must not be revealed through the Pre-match screen.

I'm happy for you to complete the agreed scouting balance investigation against the six existing limits before closing this checkpoint.

If the numerical information creates an unexpected balance issue, please report the findings and proposed solution before making further changes.

## 5. Match viewing options

I agree that the Text button should not appear until the text-based match viewer is functional.

For Q-b5c, please retain the two available options:

- Watch the match.
- Instant result.

Text match can take its intended middle position during Q-b5d.

I'm also happy with relocating the Goal replays switch to the Pre-match screen and retaining it for a second match.

Please continue to preserve identical authoritative match outcomes regardless of the viewing option selected, when the same managerial decisions are made.

## 6. Hot-seat functionality

I'm happy with changing the Home button to Play the match and retaining Ready for kick-off on the Pre-match screen.

This avoids presenting two consecutive buttons with the same wording.

Please retain all existing hot-seat privacy, confirmation and handover safeguards.

Each manager must be able to review their own fixture and make any necessary changes before confirming that they are ready.

Please ensure that the revised navigation cannot bypass another manager's confirmation or reveal their private information.

## 7. Text and wording review

I'm happy with the layouts and information presented at this stage.

However, once we have completed the remaining interface work, I intend to carry out a comprehensive sweep of the text information throughout the game.

This will include:

- Screen headings and labels.
- Explanatory text.
- Scouting information.
- Match commentary and reports.
- Financial explanations and warnings.
- Button wording.
- Consistency of terminology.
- How to Play and other customer-facing information.

I would like to do this towards the end of Q-d, before we move into Milestone 5 commercial preparation.

Please retain the existing Q-b5f documentation updates as planned. My final wording review will be a separate acceptance check once the game is substantially complete.

There is no need to delay Q-b5c or reopen previously approved screens for wording changes at this stage.

## 8. Testing and regression

I'm happy with the proposed testing approach.

I recognise that the change to the match commitment point requires amendments to approximately thirty existing test and tool files.

Please document those changes and ensure that they simply accommodate the revised navigation flow, without weakening the existing tests or acceptance criteria.

Please retain:

- Match outcome equivalence.
- Deterministic behaviour.
- Save and reload integrity.
- Hot-seat privacy.
- Rules-on and rules-off safeguards.
- Existing match records and statistics.
- Financial accuracy.
- Existing performance thresholds.
- Mobile layout testing.
- Full regression with all prerequisites prepared automatically.

Please demonstrate that the same game, played from the same starting state with the same decisions, produces identical underlying results in the previous and new builds.

The engine file and save format should remain unchanged as proposed.

## 9. Authorisation to proceed

I approve the proposed Pre-match layout and authorise implementation of Q-b5c:

- UI09 – Pre-match team comparison.
- UI10 – Back to Club from Matchday.

Both outstanding design decisions are settled as Option A.

I'm happy with the existing two-working-day estimate.

Please complete the implementation, scouting balance assessment and full regression, then provide the customer build, development build, rules-on preview, before-and-after screenshots and checkpoint report for my review.

Please do not commence Q-b5d until Q-b5c has been reviewed and formally approved.

## 10. Outstanding items and roadmap

The staff wage exploit remains scheduled for Q-b5e, together with the other previously approved gameplay and balance changes.

The time-weighted youth coach proposal remains outstanding and requires my approval before implementation.

Our remaining roadmap is unchanged:

- Q-b5c – Pre-match comparison and navigation.
- Q-b5d – Text-based match viewer.
- Q-b5e – Approved gameplay and balance adjustments.
- Q-b5f – Documentation and closeout.
- Q-c – Performance optimisation.
- Q-d – Final acceptance, including my final text review.
- Milestone 5 – Commercial release preparation.
- Milestone 6 – Marketing and commercial launch.

Please retain the previous performance measurements for Q-c, including the latest 563 ms setup measurement.

All existing development safeguards remain in place, including regular work-in-progress commits and preservation of approved checkpoints.

Everything remains on milestone-4-matchday.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Thanks again. I'm very happy with the proposed screens. Please proceed with Q-b5c.