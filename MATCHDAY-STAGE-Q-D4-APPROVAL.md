# Stage Q, Q-d4: the five corrections approved; Q-d5's text catalogue authorised (John, 25 December 2026, 09:12)

His message about the Q-d3 closeout (`MATCHDAY-STAGE-Q-D3-CLOSEOUT.md`) and the Q-d4 checkpoint (`MATCHDAY-STAGE-Q-D4.md`), kept word for word.

---

Thanks for the comprehensive Q-d3 closeout and Q-d4 checkpoint.

Merry Christmas!

I'm very pleased with the progress. I will be able to begin my personal testing from tomorrow, but I'm happy for development to continue in the meantime.

## 1. Q-d3 technical closure

I formally accept the technical closeout of Q-d3:

- Build: `1.8.0-matchday-qd3`
- Tested commit: `fd03f89`

I approve the completed Q23, Q62 and Q63 corrections and the specifically authorised graphical reference updates.

I'm satisfied with the six-second artwork preparation limit and the documented fallback behaviour. I would rather retain the ability to watch or skip the match than risk the game becoming stuck if artwork fails to load.

I'm particularly pleased that:

- Both forms of Q23 have been corrected.
- Q63 now follows the authoritative extra-time match record.
- Q62 preserves the approved player artwork when changing orientation under the tested conditions.
- Match viewing equivalence remains intact.
- All underlying match records and career results remain unchanged.
- Only the specifically authorised graphical references have been replaced.

I accept the combined regression result of 92 out of 95 suites passing, with the three previously agreed exceptions and all original limits unchanged. Please retain the distinction between the initial regression and the two successful suite reruns.

My personal visual review and Galaxy testing remain outstanding acceptance requirements.

## 2. Q-d4 review

I'm very pleased that the automated Q-d4 testing has identified no serious defects affecting saved games, progression, financial integrity or match results.

I'm particularly pleased with the first-time customer journey testing, the extensive layout coverage and the rules-on preview's save and viewing equivalence.

I accept the decision not to repeat the full regression at this checkpoint, given that the game files are unchanged.

Please retain all the new permanent tests and the corrected layout measurement safeguards.

## 3. Approval of the five proposed corrections

I approve all five corrections:

- Q67 – Landscape Pre-match layout and match controls.
- Q65 – Overlapping header text on smaller phones.
- Q68 – Card occasionally shown before the foul.
- Q61 – Double tap unintentionally selecting the priority player.
- Q69 – Outstanding artwork preparation timer after leaving a match.

I approve an additional 0.30 working day specifically for these corrections, their tests, full regression and closeout.

This increases the total approved defect expenditure allowance from 2.00 to 2.30 working days.

### Q67

This is the most important of the five corrections from my perspective.

Please implement the proposed landscape layout changes while retaining the existing match picture size, approved camera behaviour and all match controls.

Please ensure that the changes work in both the standard game and the rules-on preview.

No broader interface redesign is authorised.

### Q65

Please correct the overlapping header text on smaller phones as proposed.

All financial figures and relevant club information must remain visible and readable, including unusually large balances and debts.

### Q68

Please correct the timing of the card so that it appears after the relevant foul.

Please ensure that this also works correctly in the rules-on preview and does not introduce problems near the end of a half or during extra time.

No authoritative match event, result, statistic or disciplinary record should change.

### Q61

I'm happy to approve the small defensive correction.

Please retain the existing double-tap protection without introducing unnecessary delays to ordinary team selection or navigation.

### Q69

Please implement the proposed timer safeguards.

Please confirm that leaving a match during artwork preparation cannot subsequently start that match, alter another game or interfere with a newly opened match.

## 4. Q66 – Smaller buttons

I'm happy to retain the current button sizes.

I don't want to increase every button's height purely to satisfy the numerical threshold, particularly where this would unnecessarily extend screens we have already approved.

Please retain the original 44-point target and record the smaller buttons as an explicitly accepted exception rather than reporting the target as met throughout the game.

I will assess usability during my Galaxy testing.

If I identify a particular button that is difficult to use, we can consider a targeted correction.

No general button resizing is authorised.

## 5. Remaining observations

Please retain Q70 as a recorded observation without further development, provided every manager still receives his turn, hot-seat privacy is maintained and no week can be committed twice.

Please retain Q71 and the previously agreed substitution-related observations in the rules-on preview backlog.

No further development of the substitution mechanics is authorised.

The substitution rules must remain off in the standard customer release.

## 6. Q-d4 technical closeout

Following the five approved corrections, please complete:

- Permanent regression tests for each correction.
- Updated landscape and narrow-screen layout checks.
- Full regression testing.
- Scene and frame integrity checks.
- Verification that authoritative match results, statistics, finances and saved games remain unaffected.
- Updated backlog and closeout report.

Please confirm that all 72 approved scene references and 48 approved frame references remain identical.

No additional reference replacements are authorised.

Please provide the final build and tested commit.

Subject to successful completion of these checks, I am happy for the technical development portion of Q-d4 to be closed.

My personal acceptance testing remains outstanding.

## 7. Authorisation to prepare Q-d5

Provided the Q-d4 corrections and closing checks are successful, please proceed directly into preparation of the comprehensive customer-facing text catalogue.

There is no need to wait for my Galaxy testing before preparing this.

Please retain our previously agreed Excel workbook format, including:

- Unique text reference.
- Screen or area.
- Context in which the wording appears.
- Existing wording.
- Proposed replacement wording, initially blank.
- Notes and dynamic variables.

Please cover all customer-facing wording, including management screens, match commentary, reports, news, scouting, financial information, instructions, warnings, error messages, save and recovery screens, How to Play, What's New and About.

Please include dynamic wording variations and representative examples.

My aim remains consistent British English, authentic football terminology and wording appropriate to the game's 1991 setting.

Please include Q48 and all the other previously recorded wording observations.

Do not rewrite the game's text before my review.

I would like to receive the completed catalogue so that I can undertake my review and return a consolidated set of amendments.

This authorisation covers preparation of the catalogue only. No Q-d6 work or implementation of wording amendments is authorised yet.

## 8. My testing

I will begin my personal testing from tomorrow.

Please retain the following as outstanding:

- Galaxy session 1 – Saves, imports, exports and offline gameplay.
- Galaxy session 2 – Normal matchday gameplay.
- The updated visual review pack.
- Galaxy session 3 – Interface layouts and rules-on preview.
- My comprehensive text review.

Please provide the updated Galaxy session 3 instructions and test copy after the Q-d4 corrections.

If the final Q-d4 customer test copy can also be used for sessions 1 and 2 without compromising their coverage, please confirm this so that I can minimise the number of different builds I need to use.

Please retain the existing sample saved games wherever compatible.

I would prefer to test the corrected customer experience rather than spend time reproducing faults already identified and corrected.

## 9. Remaining development and safeguards

I acknowledge that the previous defect allowance has been exhausted and approve the additional 0.30 day specifically for the five Q-d4 corrections.

Any further defects requiring development must be presented separately for approval.

All outstanding personal testing and acceptance requirements must be completed or explicitly agreed before final acceptance.

The release candidate remains provisionally named `1.8.0-rc.1`.

All previous Milestone 5 requirements remain unchanged.

No new functionality, speculative improvements or further dedicated performance optimisation is authorised.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Please proceed with the five approved corrections, complete the Q-d4 technical closeout and then prepare the Q-d5 text catalogue, subject to successful closing checks.

Thanks again. I'm very pleased with how close we are now to completing Soccer Manager '91.