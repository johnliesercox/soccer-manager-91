# Soccer Manager '91: the matchday experience. John's current thinking, 30 November 2026

> **Status.** This is John's own text, received on 30 November 2026 at 12:19 as a Word document ("Matchday Improvements Message") with his message closing Milestone 3. **He confirmed at 13:26 the same day that this document is the brief** ("The brief was the word document"), that it deliberately reopens the animation library and the matchday backlog, which had both been marked closed, and that the proposal should start from this version: "No code at present until we agree the full scope." He sent the two screenshots it mentions then: a booking for a foul inside the penalty area with no penalty given, and the top-left corner of the stadium. **When it arrived nothing in it was built or approved.** The proposal written from it is `MATCHDAY-PROPOSAL.md`, which has his decisions of 14:23 at its head. Copied word for word, except that long dashes are written as colons or commas.

---

Now that the Player Ratings, Match Reports and Opposition Scouting milestone is complete, I'd like us to turn our attention to the next major phase of Soccer Manager '91.

**My priority for this phase is to significantly improve the experience of watching the football matches.**

We've invested considerable effort in the management systems, tactics, training and match statistics. I think the next opportunity is to make the matchday presentation feel much more polished, varied, realistic and exciting.

I've divided my thoughts into interface improvements, existing graphical issues, new match actions and some larger features that may require changes to the underlying engine.

I'd like you to review everything below and prepare a proposed development plan, with technical feasibility, dependencies and sensible implementation stages, before we begin building it.

**1. Interface and wording improvements**

I'd like to remove some of the technical explanations currently displayed on gameplay screens. They're useful for development documentation, but I don't think players need to see them during normal gameplay.

**A. Match report and result screens**

Please make the following changes:

1.  Remove: "Estimates from the match simulation, not counted from individual passes and shots."

2.  Replace **"Chances worth"** with terminology that football fans understand. My preference would be **"Expected goals (xG)"**, provided that accurately represents the underlying figure. If it doesn't, please recommend a better football-friendly label. We should also find a clearer name for the separate "Expected" figure, perhaps "Pre-match projection", so the two aren't confused.

3.  Remove the paragraph beginning "Chances worth and Expected are in goals..." from the full match report.

4.  Remove the lengthy paragraph beginning "Ratings run from 1 to 10 and are worked out from the match's own figures..." from the match report.

I don't want to change any of the underlying calculations. These are presentation and terminology improvements.

Please keep any necessary explanations of how the statistics are calculated in How to Play, rather than displaying them underneath the match information.

**B. Player information**

Remove the lengthy message:

"Ratings, shots and assists are recorded for 11 of his 12 appearances this season. They are kept from the first match played in this version of the game."

I understand why this was added for compatibility with older saves, but it looks like a development note.

Please retain correct handling of incomplete historical data. If necessary, show a compact number of rated appearances rather than a paragraph.

**C. Season statistics**

Remove the explanatory paragraph beginning:

"Under each name, his ratings in the last five matches he started..."

Including the subsequent explanations about ratings being records rather than forecasts, historical statistics and generated assists.

The season statistics screen should be clean and self-explanatory.

Again, any necessary technical explanation can remain in How to Play.

**D. Remove prototype feedback functionality**

Please remove the **Send Feedback** button from the Home screen and its associated Google Form link.

This was useful during early development, but I don't think it belongs in the finished game.

**E. Menu navigation and default screens**

I'd like to change how the game remembers which screen was last viewed within a menu.

For example, when I open the Transfer Market, I want it to start on **For Sale** every time, rather than returning to whichever section I last visited.

This is particularly important for hot-seat multiplayer, where one manager should not inherit another manager's last-viewed screen.

Please review the navigation behaviour across all the main menus and propose sensible default landing screens.

My preference is:

- Entering a main menu from elsewhere opens its default screen.

- The Transfer Market always initially opens on For Sale.

- Moving between tabs while remaining inside a menu works normally.

- Returning to a menu later starts from its default again.

- One hot-seat manager's navigation state does not carry over to another manager.

Please check that this doesn't interfere with legitimate in-progress actions or navigation back from player details.

These interface changes should be treated as a small, separate piece of work, with regression checks.

**2. Existing stadium and matchday graphics**

I've attached screenshots illustrating some of the current problems.

**A. Stadium stand and crowd: High priority**

The stand in the top-left corner of the isometric view looks noticeably wrong.

There are large exposed grey structures, awkwardly connected sections and crowds that don't look like part of one continuous stadium.

I'd like us to improve this substantially.

Please investigate:

- Correcting the geometry and alignment of the corner stand.

- Improving how the stands connect around the pitch.

- Removing the unnatural grey structures and visible gaps.

- Making the crowd look more convincing, with appropriate scale, depth and perspective.

- Improving the appearance of the corners without breaking our existing isometric camera.

We should retain our current visual style, but aim for a much more finished stadium.

**B. Other matchday issues**

Please also review our existing matchday and artwork backlogs, especially:

- Players appearing to glide or float instead of running.

- Animation transitions and foot contact with the ground.

- Corners being taken from the correct corner arc.

- Shots striking advertising boards and incorrectly rebounding into play.

- Kick-offs restarting before players have returned to their appropriate halves.

- Goalposts, nets and goal celebrations.

- Ball contact during headers, tackles, catches and shots.

- Crowd appearance and consistency at different camera positions.

Some of these may already have been corrected in previous milestones. Please verify their current status rather than assuming they are still defects.

**3. Fouls, penalties and free kicks**

This is an area I'd particularly like to improve.

**A. Penalty incidents**

When a defender fouls an attacker inside the penalty area, the highlight should not simply end with the foul or booking.

I'd like the game to show the subsequent penalty sequence where appropriate:

- Referee awarding the penalty.

- Players gathering around the penalty area.

- The ball being placed on the spot.

- The penalty taker's run-up.

- The goalkeeper preparing and reacting.

- A goal, save, miss or shot against the woodwork.

- An appropriate reaction afterwards.

Importantly, **the penalty must remain consistent with the official match result**.

If supporting proper penalties requires new underlying event information, please explain that before implementing it.

I don't want the visual presentation inventing an additional goal or contradicting the match record.

**B. Direct free kicks**

Similarly, when a player is fouled just outside the penalty area, I'd like us to show the resulting free kick.

I'd love to see more detailed sequences such as:

- The referee positioning the ball.

- Defenders assembling a wall.

- The goalkeeper adjusting his position.

- The taker standing over the ball.

- A proper run-up and kicking animation.

- The ball curling, rising or dipping over or around the wall.

- Defenders jumping or reacting.

- The goalkeeper attempting a save.

Possible outcomes should include:

- A direct free-kick goal.

- A goalkeeper save.

- A shot wide or over.

- A strike against the post or crossbar.

- The ball hitting the defensive wall.

- A rebound or follow-up opportunity where compatible with the official match.

Please examine whether these should be supported through the existing highlight choreography or whether we need a small additional event-recording mechanism.

I want the presentation to be convincing without accidentally changing the approved match results.

**4. New matchday animations and events**

I'd like to substantially expand the variety of football we see.

**A. Dribbling and beating opponents**

This is one of my highest priorities.

Currently the footballers can sometimes appear to be following predefined routes rather than genuinely taking on opponents.

I'd like to explore:

- Players accelerating with the ball.

- Dribbling towards defenders.

- Changes of direction and quick turns.

- Beating a defender with a burst of pace.

- Midfielders taking on other midfielders.

- Small feints, sidesteps and skill moves.

- Defenders trying to block or recover.

- Natural transitions from dribbling into passing or shooting.

The aim is to make the football feel less scripted and more fluid.

I'd like this to use our established Blender + Floyo pipeline, while testing whether newer image models or improved animation workflows can give us better consistency and movement.

**B. Long throw-ins**

I'd like to introduce long throw-ins, particularly from attacking positions near the opposition penalty area.

These could include:

- The player taking a proper run-up.

- The ball travelling a realistic distance and height.

- Players contesting it in the penalty area.

- Headers, clearances or follow-up opportunities.

**C. Offside traps and disallowed goals**

I'd like to explore sequences in which:

- A defence moves forward together to catch an attacker offside.

- An attacker makes a run behind the defence.

- The assistant referee raises the flag.

- A goal appears to have been scored but is disallowed.

- Players react to the decision.

Please establish whether this can be done convincingly as part of the presentation, or whether the underlying simulation needs to record additional events.

An offside incident must never incorrectly add a goal to the official score.

**D. VAR and referee consultations**

I'd like to explore occasional dramatic incidents involving referee consultations.

For example:

- A disputed goal.

- A possible penalty.

- A contentious red-card incident.

- The referee consulting the pitch-side monitor.

- Players waiting while the decision is reviewed.

- The referee confirming or overturning the decision.

These should be rare and used to build tension, not appear in every match.

Please investigate what would be required to make these sequences consistent with the official result and disciplinary record.

**E. Substitutions**

This is potentially the most significant feature on the list.

I'd eventually like managers to be able to make substitutions.

However, I recognise that our current match engine decides the outcome before displaying the highlights, so introducing actual substitutions may require much deeper changes.

Please investigate:

- Whether manual substitutions are feasible with our current architecture.

- How substituted players would affect team strength, fitness and tactics.

- What would happen to goals, cards, injuries, playing time and player ratings.

- Whether changes could be made at half-time or during match playback.

- How this would work in hot-seat multiplayer.

- Whether we would need to redesign part of the underlying match simulation.

I don't want substitutions implemented as a cosmetic feature that has no genuine gameplay effect.

Please treat this as a separate feasibility proposal rather than automatically including it in the initial graphics milestone.

**F. Touchline confrontations and mass incidents**

I'd also like some rare moments of heightened tension.

For example, after a particularly nasty foul:

- Players confront one another.

- Teammates rush over.

- Players push or argue.

- The referee intervenes.

- A booking or dismissal follows, where consistent with the official disciplinary record.

These should be occasional highlights rather than routine events.

**5. Player identification during matches**

Currently we can manually select a player to display his name.

I'd like the game to **automatically display the name of the player in possession above his head**.

When possession changes, the name should update automatically.

Please keep the label compact and readable, without obscuring the action.

It would also be useful if the same approach could identify the penalty taker, free-kick taker or goalscorer at important moments.

The existing manual player-selection functionality should remain available.

**6. Additional improvements to investigate**

Please also suggest any other relatively achievable improvements that would make our matches more enjoyable to watch.

Some areas I'd be interested in include:

- More varied goalkeeper saves and reactions.

- Better first touches and ball control.

- Improved crossing and heading animations.

- Sliding challenges and interceptions.

- More realistic ball movement and bouncing.

- More varied goalscoring celebrations.

- Improved player positioning during stoppages.

- Better cinematic camera choices for important moments.

- More convincing transitions between different highlight sequences.

- The ability to distinguish exciting chances from routine passages of play.

Please prioritise improvements that are genuinely noticeable during normal gameplay rather than adding complexity for its own sake.

**7. Technical approach and development plan**

I appreciate that not everything above is the same size or complexity.

Some changes are straightforward UI refinements. Others are improvements to our existing isometric renderer, while substitutions and certain referee decisions might require substantial changes to the match engine.

**I don't want us to attempt all of this in one large development phase without a proper plan.**

Please prepare a proposed roadmap that separates the work into sensible, independently testable stages.

My suggested order is:

**Stage A: Interface polish and existing defects**

Clean up the wording, remove obsolete prototype elements, improve navigation defaults, fix the stadium corner and address confirmed existing matchday defects.

**Stage B: Set pieces and match continuity**

Investigate and implement convincing penalties, direct free kicks, referee reactions and related animations, with the necessary safeguards around official results.

**Stage C: Richer football movement**

Improve dribbling, acceleration, beating defenders, long throw-ins, goalkeeping, ball movement, finishing animations and general player movement.

**Stage D: Additional drama and presentation**

Explore offside decisions, disallowed goals, referee consultations, rare confrontations, player identification and further cinematic improvements.

**Separate feasibility study: Substitutions**

Investigate genuine substitutions and their effect on the underlying match simulation. Do not start implementation without a separately approved scope.

These are proposed groupings rather than fixed technical instructions. Please recommend a better sequence if you identify dependencies that make another order more practical.

**8. Blender and Floyo visual development**

For any substantial new player animation work, I'd like us to evaluate the best available workflow before committing to producing large numbers of new sprites.

We previously selected our Blender + Floyo Option E pipeline after comparing several approaches.

I'd like to retain that as our benchmark, but conduct a small, controlled comparison against newer suitable models and conditioning methods.

The priority is:

- Correct anatomy and poses.

- Consistent players between animation frames.

- Reliable foot, head and ball-contact positions.

- No missing limbs or inconsistent proportions.

- Compatibility with our existing visual style.

- Good performance on mobile.

- Reasonable production cost and minimal rerolling.

Please propose a limited visual R&D checkpoint before generating a full new animation library.

We should also keep our longer-term 3D ambitions in mind, without allowing them to complicate this isometric milestone unnecessarily.

**9. Gameplay and regression safeguards**

Our existing match simulation, tactics, training and player statistics have undergone substantial balancing and regression testing.

I don't want to undo that work.

Please distinguish clearly between:

1.  **Presentation-only improvements**, which should not change official results or statistics.

2.  **New supplementary match events**, which may require additional deterministic records but must remain consistent with the official match.

3.  **Genuine gameplay changes**, which affect match outcomes and require their own proposal and balancing approval.

For presentation-only changes, the existing match results, scorers, cards, injuries, statistics, saved-game outcomes and random-number sequence should remain unchanged.

Please preserve save compatibility, hot-seat multiplayer, offline functionality, mobile performance and existing camera options.

I'd also like to continue our approach of reviewing playable previews on my Galaxy, with visual checkpoints rather than lengthy video recordings.

**10. Production and branch controls**

**Nothing is to go to production.**

Please maintain the existing restrictions:

- Live 1.7.0 remains untouched.

- main remains unchanged.

- The frozen 1.8.0 candidate remains at 6baa8d0.

- The completed Training milestone remains preserved at 37e642f.

- Milestone 3 remains preserved once completed.

- No public deployments, merges into main or release tags without my explicit approval.

Please propose a separate development branch for this new milestone, based on the completed and approved work.

**11. What I'd like next**

**For now, please prepare a detailed feasibility and implementation proposal only. Do not begin coding this new milestone until I've reviewed and approved the scope.**

For each proposed stage, I'd like to understand:

- What would be delivered.

- Which existing systems would need changing.

- Which features are purely visual and which affect simulation.

- What new artwork and animations are required.

- Any limitations or technical risks.

- The expected impact on mobile performance and asset size.

- How we would test and validate the improvements.

- Which features you recommend including, simplifying or deferring.

Please bring me the proposed stages and your recommendations before starting implementation.

My overall goal is straightforward: **I want Soccer Manager '91 to remain a great football management game, but with a much more exciting, believable and visually polished experience when watching matches.**

We've invested heavily in the mechanics behind the football. I'd now like to invest in making the football itself significantly better to watch.
