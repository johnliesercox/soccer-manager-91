# Stage Q, Q-b2: John's approval and decisions (13 December 2026, 15:32)

John approved Q-b2 as one phase on 13 December 2026 at 15:32, after the Q-b1 closeout (`MATCHDAY-STAGE-Q-B1-CLOSEOUT.md`) and the proposal (`MATCHDAY-STAGE-Q-B2-PROPOSAL.md`). His message is recorded here in full, in his words, so that every decision can be checked against it. The work it authorises is reported in `MATCHDAY-STAGE-Q-B2.md`.

In short, what it decides:

* **Q-b1** is formally closed at commit `557a20d`, build `1.8.0-matchday-qb1c`, subject to his short final visual check. Every earlier checkpoint and the archived artwork are kept. Both foot measures are kept. The sprint start is left as it is unless it proves repetitive in play. Q17 and the other performance observations stay for Q-c.
* **Pace:** selectable in the preview (the existing pace, 2.0, 1.7, 1.5); 1x, 2x and 4x kept; the football is no longer played faster to fit a set length; a busy match takes longer to watch than a quiet one.
* **Routine bookings:** shortened to the foul and the card; one in the middle third that leads to nothing is not a highlight of its own, but the manager is still told (commentary, card indicator, match log, player information). Straight reds and second yellows are always shown. Routine fouls without a booking or anything following are not highlights.
* **Quiet matches:** fewer highlights, never a minimum to fill a programme; an entertaining passage is not dropped for not ending in a goal; the quality of the whole passage comes first.
* **Offsides:** only as part of a meaningful incident; every goal disallowed is shown and its reason made clear at once. The cut to the linesman stays with Q-b4.
* **Connected passages:** all six together, no prototype round; existing animations only; no new artwork; varied, not a new set of scripts; camera and commentary follow the passage.
* **The record:** nothing manufactured; nothing moved across half-time, a substitution, a dismissal or another change in the match's state; the first half immutable once settled; watched, skipped and unwatched matches identical.
* **Replays:** kept as they are for the first preview.
* **Order:** the corrections first (Q1, Q2, Q18, Q19, V10), then pace, selection and the six passages, then the integrated measures, safeguards and full regression. One integrated playable checkpoint with the pace options and a comparison with Q-b1. Stop there, before Q-b3.
* **Unchanged:** every performance threshold, movement safeguard, contact tolerance, camera safeguard, replay integrity and saved-game safeguard; no optimisation; the feature freeze and the production controls; everything on `milestone-4-matchday`; nothing merged, deployed or tagged; no video recordings.

## His message, in full

> Thanks for completing the Q-b1 closeout and preparing the detailed Q-b2 proposal.
>
> I'm very pleased with the progress we've made on natural movement. The completed stride set and the further reduction in foot sliding are particularly encouraging.
>
> I also appreciate the detailed investigation into our existing highlights, especially the finding concerning playback speed. I suspect that explains some of the issues I've experienced whilst watching matches.
>
> I've reviewed the proposal and am happy to approve Q-b2, with the following decisions and clarifications.
>
> ### 1. Q-b1: Final closeout
>
> I'm happy with the reported completion of the longer-stride artwork.
>
> Subject to my short final visual check, please formally close Q-b1 at commit `557a20d`, build `1.8.0-matchday-qb1c`.
>
> Please retain all previous checkpoints and the archived artwork.
>
> I'm satisfied with the overall reduction in foot sliding. There is no need to pursue further improvements simply because the second measurement tool shows no gain per metre in jogging or flat-out sprinting.
>
> Please retain both measurements for transparency.
>
> I'll assess the frequency of the new sprint-start animation whilst playing. I don't want to change it unless it becomes noticeably repetitive or unnatural.
>
> Please retain Q17 and the other performance observations for Q-c.
>
> ### 2. Pace and match length
>
> I'd like the playback pace to remain selectable in the Q-b2 preview, allowing me to choose by watching the football myself.
>
> Please provide the proposed options:
>
> - Existing pace, for comparison.
> - 2.0 times real-life speed.
> - 1.7 times real-life speed.
> - 1.5 times real-life speed.
>
> I'm particularly interested in seeing how the new natural movement looks at a slower pace.
>
> I agree that 1.5 to 1.7 may be the right speed, but I'd prefer to make that decision through visual assessment.
>
> Please retain the existing 1x, 2x and 4x playback controls.
>
> I also agree that the football should no longer be played faster simply to squeeze more highlights into a predetermined viewing duration.
>
> A particularly entertaining match with several goals and significant chances should naturally take longer to watch than a quiet goalless draw.
>
> ### 3. Routine bookings and fouls
>
> I agree with shortening routine bookings to the foul and the card.
>
> I'd also like routine bookings in the middle third that lead to nothing meaningful to be omitted as standalone highlights.
>
> However, please ensure the manager is still clearly informed of the booking through the commentary, appropriate card indicator, match log and player information.
>
> This is important because bookings can influence subsequent tactical and substitution decisions.
>
> Straight red cards and second yellow cards resulting in a dismissal must always be shown.
>
> Please also retain the full presentation of significant fouls, penalties, confrontations, consultations and bookings that form part of a meaningful attacking passage.
>
> Routine fouls without a booking or meaningful subsequent action should not normally warrant a highlight.
>
> ### 4. Quiet matches and highlight quality
>
> Agreed.
>
> I'd rather watch fewer highlights in a quiet match than have the game fill the available viewing time with uninteresting football.
>
> I'm happy with the proposed approach of assessing:
>
> - The quality of the chance itself.
> - How the chance ended.
> - The football passage leading to it.
> - The score and stage of the match.
> - Variety and distribution throughout the match.
>
> Please don't introduce a minimum number of optional highlights simply to fill a match programme.
>
> Equally, don't remove an entertaining passage simply because it doesn't result in a goal.
>
> A well-worked attack, an excellent save or a dramatic goalmouth clearance can be just as enjoyable to watch.
>
> Please ensure the quality of the complete passage takes priority over showcasing a particular animation or the length of the sequence.
>
> ### 5. Offsides
>
> Agreed.
>
> I'd like offsides shown only when they form part of a meaningful football incident.
>
> Examples include:
>
> - A striker through on goal.
> - A dangerous attack stopped by an offside decision.
> - A genuinely effective offside trap.
> - A goal subsequently disallowed.
>
> Routine offsides that interrupt an otherwise uninteresting passage should remain in the match record and commentary without requiring a standalone highlight.
>
> All disallowed goals must continue to be shown.
>
> Please also ensure the reason for disallowing the goal is immediately clear to the viewer.
>
> The dedicated camera cut to the linesman remains scheduled for Q-b4.
>
> ### 6. Connected passages of football
>
> I'd prefer to implement all six proposed types of connected football passage together during Q-b2, rather than producing two prototypes for my approval before proceeding with the rest.
>
> We're now happy with the animations and natural movement, and I think we're in a position to bring these components together.
>
> Please proceed with all six:
>
> 1. Free kicks delivered into the penalty area, leading to headers, volleys, saves or clearances.
> 2. Ordinary attacking throw-ins leading to crosses or shots.
> 3. Rebounds, deflections, second attempts and goalmouth scrambles.
> 4. Players beating defenders and then creating or taking a chance.
> 5. Counterattacks following tackles or interceptions.
> 6. Varied corner sequences, including near-post flick-ons, far-post deliveries and second balls.
>
> Please retain the existing direct free kicks, penalties, long throws and other established football sequences.
>
> I want these passages to develop naturally rather than become a new collection of repetitive scripted sequences.
>
> Please ensure there is sufficient variation in the build-up, player movement, delivery, finish and outcome.
>
> Where appropriate, I'd also like the camera and commentary to follow the complete passage rather than treating each action as an isolated incident.
>
> All of this must use the existing animation library wherever possible.
>
> No additional artwork is authorised at this stage.
>
> I appreciate that you may need to implement and test each type individually during development, which is absolutely fine. However, there is no need for separate milestones or approval checkpoints for each one.
>
> ### 7. Match-record integrity
>
> Please retain the established principle that the authoritative match record determines the outcome.
>
> The connected passages must not manufacture additional shots, goals, assists, cards, injuries or substitutions.
>
> When joining attempts together into a single passage, please ensure that the sequence remains consistent with the official score, recorded events, player eligibility and chronological order.
>
> In particular, no events should be moved across half-time, substitutions, dismissals or other significant changes in the match state.
>
> The first half must remain immutable once it has been settled.
>
> Watched, skipped and unwatched matches must continue to produce identical official records.
>
> ### 8. Goal replays
>
> Agreed.
>
> Please retain the existing goal replays for the first Q-b2 preview.
>
> Once I've watched the football at the new pace and with the improved highlight selection, we can assess whether the replay duration, frequency or default settings need changing.
>
> I don't want to make that decision in isolation before seeing the complete viewing experience.
>
> ### 9. Order of work: Corrections first
>
> I'd like the existing visual defects addressed first, followed by the pace, highlight selection and connected passages of football, all within the same Q-b2 phase.
>
> **Q1: Apparent goals not awarded**
>
> This remains release-essential.
>
> Please correct the trajectory of shots that go over or wide of the goal, ensuring the ball doesn't abruptly drop to the ground or roll through the net.
>
> Please retain a permanent goal-line and trajectory regression safeguard.
>
> Every ordinary missed, saved or blocked shot must remain consistent with its official outcome, with legitimate disallowed goals handled separately.
>
> **Q2: Unrealistic corners**
>
> Please ensure corners result from a believable save, block, deflection or clearance, with the relevant player visibly making the final contact.
>
> The ball should cross the goal line where the contact actually sends it, rather than automatically travelling towards the corner flag.
>
> **Q18: Ball-contact defect**
>
> Please correct the discontinuity following a penalty appeal being turned down, together with the other identified contact exception.
>
> I'm happy with the proposed target of no kicks outside the existing contact tolerances in the audit.
>
> Please retain those tolerances unchanged.
>
> **Q19: Offside restarts**
>
> Please proceed with the proposed correction, so that the ball is placed and the free kick taken naturally.
>
> **V10: Disallowed-goal clarity**
>
> Please ensure the flag, referee's decision, NO GOAL message and commentary appear in the appropriate sequence.
>
> The viewer should never be left wondering why an apparent goal hasn't counted.
>
> I'm happy for Q20 to be considered alongside the connected passages, but there is no requirement to reopen the celebration system.
>
> ### 10. Q-b2: Measurement and visual acceptance
>
> I'd like us to approach Q-b2 with the same ambition that we applied to Q-b1.
>
> Please repeat the existing baseline measurements and include an independent sample, with substitution rules enabled and disabled.
>
> I'd particularly like to understand:
>
> - The actual viewing duration at each proposed pace.
> - How much highlight time is spent on insignificant incidents.
> - The number and quality of chances shown.
> - The variety of connected attacking passages.
> - Whether dangerous chances are being overlooked.
> - The frequency of each new passage type.
> - The results of the goal-line, corner and contact audits.
> - The impact on performance and memory.
>
> Please distinguish mandatory managerial information from unnecessary football footage.
>
> I don't want to remove useful information simply to reduce the percentage of highlights without a shot.
>
> As with Q-b1, numerical improvements alone will not determine whether Q-b2 is complete.
>
> I will judge the quality of the football by watching several matches myself.
>
> My objective is to see exciting, believable football that flows naturally from one action to another.
>
> ### 11. Q-b2: Approved as one phase
>
> Please proceed with the complete Q-b2 implementation.
>
> The order should be:
>
> 1. Correct the existing visual defects.
> 2. Improve playback pace and match duration.
> 3. Improve highlight selection.
> 4. Implement all six connected football passages.
> 5. Complete the integrated measurements, safeguards and full regression.
>
> There is no need to split this into Q-b2a, Q-b2b and Q-b2c as separate approval milestones.
>
> Please provide one integrated playable checkpoint, with the pace comparison options available for my visual assessment.
>
> We can undertake further focused iterations if my playtesting identifies anything that needs improving.
>
> Please retain a comparison with Q-b1 so that I can see the overall difference.
>
> All existing performance thresholds, movement safeguards, contact tolerances, camera safeguards, replay integrity and saved-game safeguards remain unchanged.
>
> Please continue monitoring performance, but no dedicated optimisation is authorised.
>
> Please stop at the integrated Q-b2 checkpoint before beginning Q-b3.
>
> The functional feature freeze and existing production controls remain in force.
>
> Everything remains on `milestone-4-matchday`, with production and previous checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> There is no need to produce video recordings.
>
> I'm really looking forward to seeing how the football looks once all the improvements we've made to individual actions and natural movement are brought together into complete passages of play.
>
> Please proceed with Q-b2.
