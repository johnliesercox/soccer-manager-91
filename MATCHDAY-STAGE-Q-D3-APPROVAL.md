# Stage Q, Q-d3: the three corrections approved; Q-d4 authorised (John, 24 December 2026, 17:16)

His message about the Q-d3 report (`MATCHDAY-STAGE-Q-D3.md`), kept word for word.

---

Thanks for the comprehensive Q-d3 report.

I'm very pleased with the results, particularly the match viewing equivalence, playback performance and graphical integrity.

I won't have an opportunity to undertake my personal testing today, due to xmas, but I don't want that to delay further development.

## 1. Approval of Q23, Q62 and Q63

I approve all three proposed corrections:

- Q23 – Both forms of the ball wandering following an off-the-ball sending-off.
- Q62 – The old generated player figures temporarily appearing.
- Q63 – Incorrect timing of a sending-off during extra time.

I approve the total estimated effort of 0.30 working day, including the closing regression and integrity checks.

I appreciate that Q63 is particularly rare, but given the small effort required and the visible footballing inconsistency, I would prefer to correct it before commercial release.

### Q23

Please implement the complete correction covering both the ball being carried away and the ball snapping between players.

Please ensure that the revised possession and commentary remain consistent with what is shown, without changing authoritative match events, results or statistics.

### Q62

Please implement the proposed artwork-readiness safeguards for both a quick match start and changing the phone's orientation during playback.

I'm happy to accept a slightly longer initial wait when the artwork has not yet loaded.

I would rather see the approved player artwork from the beginning than temporarily display the old generated figures.

Please retain the existing preparation message and six-second limit.

Please confirm what happens if the artwork still isn't ready when that limit is reached, particularly on slower devices. The game must not hang indefinitely, and any remaining fallback behaviour should be documented.

Please ensure that normal match starts, where the artwork is already available, are not delayed unnecessarily.

### Q63

Please correct the timing of the red card so that the graphical presentation follows the authoritative match record throughout extra time.

The player should remain present for all legitimate events before his dismissal.

No change to the underlying match result, statistics or disciplinary record is authorised.

## 2. Graphical references and Q60

I'm satisfied with your explanation of Q60.

Please implement the appropriate artwork-readiness check in the frame comparison tool.

I also approve updating the specifically identified references affected by the approved corrections:

- The one scene reference affected by Q23.
- The five frame references affected by Q62.

Please retain the original references permanently, together with the reason for each replacement.

All unaffected references must remain identical.

Please present any additional differences separately rather than updating them automatically.

## 3. Other findings and clarifications

I'm satisfied with the Hall of Fame recovery explanation and the additional tests demonstrating that the recovery checks cannot affect the active game's random numbers or player ID counters.

I'm happy to leave the remaining extremely rare Hall of Fame interruption case unchanged.

Please retain Q64 as a recorded observation without further development unless it becomes noticeable during normal gameplay.

Thank you also for confirming the revised Q-d4 estimate of 1.25 working days and that the first-time customer experience testing remains included.

## 4. Visual review

I haven't yet undertaken my personal review of the visual pack.

For now, please retain the existing implementation of the remaining artwork, animation, offside and camera observations.

No further changes to those areas are authorised.

I will complete my visual review separately and confirm whether anything warrants further attention.

The previously agreed performance exceptions, camera settings, artwork and 2.0x matchday pace remain unchanged.

## 5. Q-d3 technical closeout

Once the three approved corrections are complete, please provide:

- Final build and tested commit.
- Results for each of the three corrections.
- Updated before-and-after evidence.
- Permanent regression tests.
- Full regression results.
- Scene and frame integrity results.
- Confirmation that match viewing equivalence is preserved.
- Confirmation that no match result, statistic or historical record has changed.
- Updated backlog and remaining estimate.

Please retain the three previously accepted regression exceptions and their original limits.

Subject to the successful completion of these checks, I'm happy for the technical development portion of Q-d3 to be closed.

My personal visual review and Galaxy testing must remain outstanding acceptance requirements.

## 6. Authorisation to proceed with Q-d4

Provided the Q-d3 corrections and closing checks are successful, I authorise you to proceed directly with the planned automated Q-d4 acceptance testing without waiting for my personal testing.

This is a specific exception to our usual checkpoint sequencing, so development can continue while I am unavailable.

Please retain the full agreed Q-d4 scope, including:

- Portrait and landscape layouts.
- Phone, tablet and desktop screen sizes.
- Interface responsiveness and navigation.
- The first-time customer journey.
- The complete rules-on preview testing.
- Half-time, substitutions, saves and reloads in the preview.
- The previously recorded rules-on observations.
- The List him / priority player double-tap observation.

Please retain the standard customer release configuration with substitution rules off.

No changes to the substitution mechanics or other approved gameplay rules are authorised.

Any genuine defects identified during Q-d4 should be presented with their severity, proposed correction and estimated effort before implementation.

If the Q-d3 closing checks identify an unexpected regression or a material concern, please stop and report it before proceeding to Q-d4.

## 7. My Galaxy testing

I will undertake both outstanding Galaxy sessions and the visual review when I have sufficient time.

Please retain Galaxy session 1 as outstanding.

For Galaxy session 2, please provide an updated isolated test copy following the Q23, Q62 and Q63 corrections, together with any necessary amendments to the instructions.

I would prefer to test the corrected experience rather than spend time reproducing faults we have already identified and agreed to correct.

Please retain the existing test samples wherever compatible.

There is no need to delay automated Q-d4 testing while I complete these sessions.

## 8. Remaining effort

I acknowledge that the remaining 0.30-day defect allowance will be exhausted by the three approved corrections.

I'm happy with this.

No further increase to the allowance is authorised at this stage. We can consider any additional genuine defects individually.

The remaining planned development is:

- Q-d4: 1.25 days.
- Q-d5: 0.75 day, plus my wording amendments.
- Q-d6: 0.50 day.

Please retain the existing milestone structure and provide the Q-d4 checkpoint for review before beginning Q-d5.

## 9. Remaining safeguards

All previously agreed safeguards remain unchanged.

No new functionality, speculative improvements or further dedicated performance optimisation is authorised.

All outstanding real-device testing and personal acceptance reviews must be completed or explicitly agreed before final acceptance.

Everything remains on `milestone-4-matchday`.

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Please proceed with the three approved Q-d3 corrections, complete the technical closeout and then move directly into Q-d4 automated acceptance testing, subject to the conditions above.

Thanks again. I'm very pleased with the progress.
