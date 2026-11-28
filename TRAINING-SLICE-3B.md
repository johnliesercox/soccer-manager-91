# Training, slice 3b: the position-retraining screens

**Checkpoint for John, 28 November 2026.** Milestone 2 (training and player development), slice 3b, as you authorised it on 28 November: position retraining brought into the existing Premium Dark training screens. Slice 3a (the rules and the final values) is approved and unchanged.

> **Approved by John on 28 November 2026, and with it the whole Training and Player Development milestone: "With Slices 1, 2, 3a and 3b now approved, I'm happy to consider the Training and Player Development milestone complete."** His decisions:
>
> 1. **Squad display: Option A, final.** The natural position with the learned one in smaller text beneath. "I prefer the cleaner, quieter appearance, particularly on mobile." The mark "MID 95%" or "DEF 90%" when a player is used in his learned position stays. The development-only selector is to be removed. No further squad-display adjustment.
> 2. **Team selection: unchanged.** The game goes on placing the players picked by its existing rules. Whether it should prefer to place a retrained player in his learned position when that makes a stronger eleven is recorded for separate investigation, with its own regression and balancing tests: `BALANCE-BACKLOG.md`, item 2.
> 3. **Slice 3b approved as built.** "Please preserve the approved implementation without further feature changes."
> 4. **The milestone is complete.** The approved training mechanics and balancing decisions are not to be reopened "unless we discover a genuine defect".
> 5. **Production:** nothing deployed; live 1.7.0 and `main` untouched; the 1.8.0 candidate frozen at `6baa8d0`; training stays on `milestone-2-training`; no merges, deployment or tags without his explicit approval; no release preparation authorised.
> 6. **Next:** a scope and feasibility proposal for player ratings, match reports and opposition scouting (`MILESTONE-3-PROPOSAL.md`). A proposal only.
>
> Section 11 is what was done to close the milestone. Sections 1 to 10 are the report as he read it, when the preview still offered three ways of showing a second position.

**Status.** Complete and approved (28 November 2026). On the branch `milestone-2-training` only; nothing has gone to production. The final build calls itself `1.8.0-training5`.

## 1. In short

* **It is one more choice inside the card you already have.** The priority player has two uses, **Extra coaching** or **Learn a position**. There is one priority place, nothing new to manage and nothing to do week by week.
* **Progress is the engine's own count:** the position he is learning, the weeks done, the weeks to go, a bar, and a plain note when he is injured or rested and the week does not count.
* **Nothing is lost without a question.** Changing the position he is learning shows exactly how many completed weeks will be discarded and asks first. Starting a course that will replace a learned position names that position and asks first.
* **When a course finishes** it is in the club news, the position is his for good, and the priority place is empty. The game chooses nothing for you.
* **Three ways of showing a second position in the squad list are in the preview for you to choose between** (section 4). Scroll to the bottom of the Squad screen: there is an example of each and a button to try each on your own squad. I recommend one and have not settled it.
* **One thing I found that bears on the part you are most interested in** (section 5): you pick the eleven and the game places them, as it always has. So a retrained player is played in his learned position when his own line is full, and not otherwise. I have not changed that, as you asked, and the screen now explains it. It is a decision for you.
* **With nobody retrained the game is identical to the game before,** and with the 1.8.0 rules switch nothing of this appears. All 29 test suites pass, and the full regression is in section 8, with one item to look at: option B is 3 pixels too wide on a 360-pixel phone in one squad.

## 2. How to see it on your Galaxy

1. **Squad**, then under Light, Normal and Hard tap **Change** to open "Focus and priority player".
2. **Choose a player.** Pick any defender, midfielder or attacker.
3. Back on the Squad screen he now has two buttons: **Extra coaching** and **Learn a position**. Tap Learn a position. Each position he can learn shows how many weeks it will take and what he will be worth there.
4. Tap one. The card now shows "Learning midfield. 0 weeks done, 12 weeks to go." and a bar. Play some weeks and watch it count.
5. Try **Light** and **Hard**: the weeks to go change at once. Try **Change player** and choose someone else: the message says the first player's weeks are kept. Choose the first player again and Learn a position: his weeks are waiting.
6. With a few weeks done, tap **Change to** the other position: this is the confirmation, with the exact weeks to be lost.
7. **To see a finished second position without playing twelve weeks,** scroll to the bottom of the Squad screen. Under "Preview only" there is an example row in each of the three styles. A young player with an Excellent coach on Hard training finishes a neighbouring position in five weeks, if you would like to see the real thing.

## 3. What is built, against your nine points

| You asked for | What is built |
|---|---|
| **One priority place, used for either Extra coaching or learning a position; no weekly administration** | Two buttons under the priority player's name. Choosing one ends the other. A goalkeeper has extra coaching only, so no second button is shown for him. Nothing needs doing in any week. |
| **Which position he is learning** | "Learning midfield." on the card, in the card's one-line summary when it is shut, against his name in the list of players, and on his own page. |
| **Weeks completed and weeks remaining** | "5 weeks done, 7 weeks to go", with a bar. The weeks done are the weeks he really worked, which the engine now counts. The weeks to go are worked out by the engine at today's coach and intensity. They are counts, not estimates. |
| **When progress is paused by injury or fitness** | "Paused: he is injured. The weeks he has done are kept, and the course carries on when he is fit." The same for fitness under 70. The one-line summary says "paused" too. |
| **What happens when intensity or the selected player changes** | Light and Hard change the weeks to go at once on the card. Giving the place to another player shows a message: "Smith's course in midfield is paused, and the 7 weeks he has done are kept." The card says in plain words which changes pause and which discard. |
| **Pausing keeps work; changing position discards it** | Stated on the card whenever Learn a position is open: "Giving the place to another player or to extra coaching pauses the course and keeps the weeks done. Choosing a different position discards them." A paused player shows "7 weeks towards midfield kept" in the list, on the card and on his page. |
| **Confirmation, with the exact weeks, before work is lost** | "This discards work. Smith has done **7 weeks** towards midfield. They will be lost for good." The two answers are "Discard 7 weeks, learn attack" and "No, keep things as they are". Nothing changes until Yes. Leaving the screen drops the question and changes nothing. |
| **Confirmation, naming the position, before a learned one is replaced** | "This replaces a position. He can play in midfield now, at 95%. A player keeps one learned position, so when this course is finished **attack will replace midfield**. Until then midfield stays his." The card goes on saying so while the course runs, and the engine keeps midfield effective until the last week. |
| **Completion: in the news, permanent, place empty, nothing assigned** | "Smith can now play in midfield. His place with the coach is free." in the club news. The card then reads "No priority player". If a position was replaced the news says which. |
| **Second positions recognisable at team selection, with their practical effect, without redesigning the screen or changing the picker** | The learned position is shown with his own in the Pos column, and when the game plays him in it a mark gives the share of his skill, "MID 95%" or "DEF 90%". Three versions are offered: section 4. Nothing else on the Squad screen is moved, and the automatic picker is untouched. |

Help has a new section, "Learning a second position", in the same plain words.

## 4. For your decision: how a second position is shown in the squad list

All three keep the squad list as it is. They differ only in the Pos column. In all three, a player the game is playing in his learned position carries the same mark beside his name, in the calm blue of the screen and not the amber of the out-of-position mark: **MID 95%**. A player out of position who has not learned the place carries the old mark, **@MID**, exactly as today.

| | The Pos column shows | For | Against |
|---|---|---|---|
| **A** (what the preview opens on) | DEF, with MID in small type beneath | The quietest. The column keeps its width. | Says that he can play there, and not how good he would be until he is picked. |
| **B** | DEF/MID on one line | Your own example, and the most familiar. | To fit a 360-pixel phone the two have to be set in smaller type than the other rows' positions, and long names still wrap sooner. |
| **C** | DEF, with "MID 63" beneath: his skill in that position | Answers the practical question before you pick him. You can set 63 beside the skill of your natural midfielders. | One more number in the list. |

**I recommend C,** with A as the alternative if you find C too busy. The reason is the one you gave: a manager should see the benefit of playing him there, and not only that he can. With C, a defender of skill 66 who has learned midfield reads "MID 63", and a natural midfielder of skill 60 on the row below reads 60. With A or B that comparison takes a sum in the head.

A and C fit at 360 pixels wide in every squad tried, including one with every outfield player given a second position. B fitted in that test and is 3 pixels too wide in one of the audit's squads (section 8). The chooser is in development builds only. It is saved nowhere and goes when you have chosen. A build with a release name shows one way and has no chooser, and a test holds it to that.

## 5. For your decision: where the game plays a retrained player

**What I found.** On the Squad screen you choose eleven players and the game places them. It always has: natural players first, the most skilful keeping their own line, and anyone left over filling the gaps. This slice does not change that, as you asked.

**What it means for retraining.** A retrained player is played in his learned position when his own line is full. That is the common case and it works well: the spare defender you taught midfield is the one moved into midfield when you pick five defenders in a 4-5-1. But a retrained player who is among your best in his own line stays in his own line, and it is the least skilful of the extra players who is moved, whether he has learned the place or not. You cannot put a particular player in a particular position by hand.

**What I have done about it:** only words. When anyone in the squad has a second position, the line under the list explains the placing in a sentence, and Help does the same at more length. The mark "MID 95%" appears only when the game is really playing him there, so the screen never claims something that is not happening.

**The alternatives, neither built:**

1. **Leave it as it is** (what the preview does). It is simple, it is what the balance figures were measured on, and it suits the way retraining is mostly used, on spare players.
2. **Let the game prefer the retrained player when it has to move someone.** When more players are picked for a line than it has places, the game would move the one who costs the team least, which would usually be the one who has learned the place. This is a change to how your picked eleven is placed, not to the automatic picker's choice of who plays. It would need its own proof that nothing changes when nobody is retrained, and the balance bench run again, since it makes retraining a little more useful.

**I recommend leaving it for now** and seeing how it feels in play. If it feels wrong on your Galaxy, option 2 is a small, separate piece of work that I would propose properly before building.

## 6. Smaller choices I made, all easy to change

* **No question when there is nothing to lose.** Changing position before any week has been worked is not questioned.
* **The replacement question is asked when the course is begun,** not again each time the same course is resumed.
* **The question is on the card itself,** not the game's usual "tap again to confirm". A tap-again button could not show how many weeks will be lost. The safe answer, No, takes the keyboard focus.
* **Where second positions are shown:** the squad list, the list for choosing the priority player, and the player's own page ("DEF and MID, learned (95% of his skill there)"). I have left the market lists and other clubs' squads as they are; a player's own page shows it whoever he plays for.
* **Completion is a line in the news,** with no pop-up, like the other news of the week.
* **A player of 28 or over** chosen as priority player still gets the note that extra coaching does nothing for him, now followed by "He can still learn a second position."

## 7. What was changed underneath

* **The engine: one count and one summary, no rule.** A course now also records the number of weeks really worked, so that the screen can show weeks and not units of work. A new read-only function gives the screens everything they show. Neither decides anything. The balance bench gives its approved record line for line.
* **The test journey** used by the layout, keyboard and screen-comparison audits has eleven new stops for these screens (two of them for options B and C), so each is checked at every size, including 360 pixels wide.

## 8. Regression

Everything below was run on the build of this checkpoint (`index.html`, labelled 1.8.0-training4, md5 `70242d0ded8812ed798c91c371c1aec9`). "The candidate" is the frozen 1.8.0 release candidate.

**One item to look at.** The layout audit checks 191 screens at five sizes. Option B of the squad labels, at 360 by 640, in one of the audit's squads, makes the squad table 3 pixels wider than its card. Options A and C pass everywhere. If you choose B I will make it fit before it is final.

**One fault of mine, found and fixed during the run.** The new audit steps at first tried to set a priority player on the 1.8.0 candidate, which has no training, and the comparison against the candidate stopped. I made those steps do nothing on a build without retraining and ran the screen comparisons, the keyboard audit and the layout audit again from the start. The game was not involved.

| What you asked to be kept | Result |
|---|---|
| **Identical gameplay when nobody has been retrained** | 12,050 matches over five two-season worlds identical to the game before retraining, with the whole saved game; with nothing chosen at all, identical to 1.8.0. The three audit journeys end in the same saved games as they did before this slice. |
| **No unintended change to skills, potential, wages or transfer values** | The engine's rules are untouched. No course changes a player's skill, potential, value or wage (216 courses); 350 players are valued the same with and without a second position; a season's close is identical with 82 second positions written in. The retraining bench gives its approved record line for line, with the two accepted exceptions and every other target met. |
| **No change to the approved tactics or matchday presentation** | `src/` is not touched. With the 1.7.1 rules switch: all 198 match frames, all 61,248 player pictures and all 1,717 ground tiles identical to the pixel. The approved football: all 36 matches identical in every event and position. The match screen's boxes are where they were at every size. The tactics bench and the training bench give their recorded output line for line. |
| **Save compatibility and format 4** | Format 4. Games from the candidate, 1.7.0 and 1.6.0 resume and play on in this build, and games from this build in each (six runs, 21 or 22 checks each, no failures). A save with a second position and a course opens in the 1.8.0 and 1.7.1 engines, plays on, and comes back with both as they were. A course saved by the slice 3a build, which had no count of weeks, is read correctly. |
| **Hot-seat, each manager's choices separate** | One manager's course is on his own club, the other manager's card shows none and cannot change it. The soak's hot-seat run passes. |
| **Interrupted, resumed, cancelled and completed courses** | Through the screens and through real weeks of the game: paused by injury and by low fitness; paused by giving the place to another player, to extra coaching and to nobody, and resumed each time with the weeks kept; cancelled by a change of position, with and without work to lose; completed, twice, the second replacing the first. In each case what the screen says is checked against what the engine holds. |
| **Mobile and desktop layout, accessibility and keyboard** | Layout: 191 screens at five sizes, all pass except option B at 360 pixels, above. Keyboard: every control at every stop is reached by Tab, has a name, shows a focus ring and is in view (4,201 and 4,364 controls). The viewport audit passes. The groups, the progress bar and the confirmation are named for a screen reader, and the confirmation gives the keyboard focus to the safe answer. |
| **Confirmations, progress and labels at the narrowest phone size** | Each has its own stop in the audit and passes at 360 by 640: the choice of position, a course just started, five weeks in, paused, the confirmation that discards work, the confirmation that replaces a position, the squad list with labels (A and C), the list of players, and the player's page. |

| Other checks | Result |
|---|---|
| The 29 test suites (28 as before and the new `test-retraining-ui.js`, 87 checks) | All pass. `test-retraining.js` grew to 1,021 checks. No older test was changed. |
| The screens against slice 2 | Of 191 stops on each device, 176 are identical once the one new sentence on the training card is allowed for ("Or he can learn a second position instead."). The 15 that differ are the eleven new retraining stops, the list for choosing a priority player (twice) and Help (twice). Nothing else moved. |
| The screens against the candidate, with the 1.8.0 rules switch | 378 of 382 identical. The four are the Help sentence about age, as before. So with the switch, nothing of training or retraining is visible anywhere. |
| Soak (memory, forced failures, offline, hot-seat, measuring screen) | 44 checks, all pass. |
| The hair audit and the converter's test | Both pass. |
| Speed: the phone stand-in | 59.4 frames a second, under 1% of frames slow. |
| The style preview, the rules switches and the label chooser | The first two are as they were. The label chooser is absent from a build with a release name, and a test holds it to that. |

## 9. For you to decide

1. **How a second position is shown:** A, B or C (section 4). I recommend C.
2. **Where the game plays a retrained player:** leave it as it is, or ask me to propose the change in section 5. I recommend leaving it for now.
3. **Whether slice 3b is approved,** with any changes you want after trying it. With that, the Training and Player Development milestone would be complete.

Then, when you are ready: planning for player ratings, match reports and opposition scouting. I have not started it.

## 10. Where things are

* Branch `milestone-2-training`, development commits only. `main` is at `cde3c8f` (live 1.7.0). The 1.8.0 candidate is at `6baa8d0` on `milestone-1-tactics` and `release-1.8.0-rc1`, unmoved. No tag, no deployment, no merge.
* The build calls itself `1.8.0-training4`. Training is still not part of the 1.8.0 candidate, and there is no "What's new" entry for it until you give it a version.
* No work was done on the testing backlog, the matchday or the balance.
* New in the repository: `test-retraining-ui.js` (the 29th suite) and this report.

## 11. Closing the milestone (28 November 2026)

**What was done after your approval.** One thing in the game: the selector between the three ways of showing a second position was removed, with options B and C, so that Option A is the only presentation in every build. Nothing else in the approved implementation was touched. The engine is byte for byte the engine of the approved slice 3b build.

**How I know nothing else moved.** A build with a release name was recorded at every stop of the audit journey before and after the removal: **no differences in 378 stops.** So what a player would see in a release is exactly what you approved.

| Check, on the final build (`index.html` md5 `611419420f1b1ce23701b83c70bea231`, labelled 1.8.0-training5) | Result |
|---|---|
| The 29 test suites | All pass. The screens test now holds the game to one presentation and to no trace of the selector. |
| The screens against the approved slice 3b build | No differences in 378 stops. |
| The screens against the candidate, with the 1.8.0 rules switch | 374 of 378 identical; the four are the Help sentence about age, as before. |
| Match frames, player pictures, ground tiles (1.7.1 rules switch); the approved football | 198, 61,248 and 1,717 identical to the pixel; all 36 matches identical in every event and position. |
| Layout at five sizes | Every stop passes at every size. The one item to look at in section 8 was option B, which is gone. |
| Keyboard; viewport; the match screen's boxes | All pass (4,003 and 4,166 controls reached by keyboard). |
| Saves, both ways, against the candidate, 1.7.0 and 1.6.0 | Six runs, no failures. |
| Soak; the hair audit; the converter's test; speed | All pass (59 frames a second). |
| The three balance benches | Not run again: the engine has not changed by a byte since they reproduced their records on the approved build. |

**Recorded for later, not started:** whether the game should place a retrained player in his learned position when that makes a stronger eleven. `BALANCE-BACKLOG.md`, item 2, with what would have to be shown before any change.

**Where the milestone is kept.** On `milestone-2-training` only, as build `1.8.0-training5`. Not merged, not deployed, not tagged, and no part of the 1.8.0 candidate.

