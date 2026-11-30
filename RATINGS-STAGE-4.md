# Milestone 3, Stage 4: the scout report screen

## Checkpoint report

30 November 2026. **Work has stopped here for your review on your Galaxy.** Branch `milestone-3-ratings`, build label `1.8.0-scouting2`. Live 1.7.0, `main`, the 1.8.0 candidate at `6baa8d0` and the training milestone at `37e642f` are all untouched. Nothing is merged, deployed or tagged.

Your nine decisions of this morning are recorded at the head of `RATINGS-STAGE-3.md`.

> **John's decisions on this report (30 November 2026, 12:19). Stage 4 is approved, and Milestone 3 is formally closed.** "I think we've achieved what we set out to do with this milestone: meaningful player ratings, more detailed match reports and a useful opposition scouting system, without unnecessarily complicating the management experience."
>
> 1. **The scouting screens: approved as implemented.** "The one-page presentation works well, and I like how the information increases according to the scout's grade." Reached from the next fixture on Home: "the right approach". No further layout changes.
> 2. **The last five results stay with an Average scout.** "Although these are public results, I think it's reasonable that employing a better scout provides a conveniently compiled picture of the opposition's recent form." It also keeps the progression between grades. No change.
> 3. **European scouting: approved as implemented,** with no forecast of mentality or tactical approach. "I would rather have an honest report than an inaccurate prediction." The strength comparisons and general playing style are sufficient.
> 4. **The six presentation alternatives of section 8: none required.** In particular no second way in from the Squad screen. "I'd rather keep the interface simple and avoid unnecessary duplication."
> 5. **Milestone 3 is complete,** with Stages 1, 2, 3 and 4 approved. The final approved build and its commit to be clearly identified and preserved as an unambiguous checkpoint before the next phase. "Please don't reopen the approved mechanics or screens unless we identify a genuine defect."
> 6. **The next phase is the matchday experience,** and it is not to be started. He will provide a brief; his current thinking came with this message as a Word document. He wants to review the proposed scope, technical dependencies and development stages first, and to keep the same approach: small, independently testable stages, playable previews, clear checkpoints and explicit approval before proceeding.
> 7. **Production remains unchanged.** Live 1.7.0 untouched; `main` unchanged; the 1.8.0 candidate frozen at `6baa8d0`; the training milestone at `37e642f`; Milestone 3 preserved at its final approved checkpoint on `milestone-3-ratings`; no merges into `main`, public deployments or release tags without his explicit approval. "Please treat this as approval to close and document Milestone 3, not approval to release it."
>
> **The final approved checkpoint of Milestone 3.**
> 
> * **Branch:** `milestone-3-ratings`. It stays where it is. The next phase gets a branch of its own, made from it.
> * **The build John approved:** label `1.8.0-scouting2`, as built at commit `5a20711` (the one he reviewed on his Galaxy on 30 November 2026). `index.html` has md5 `9ab7d369ffeef5a339963abfeceb59f7`, `engine.js` `cff65a7554ed60b6972577fdbe4e17b1`, `ui.html` `0a79042c3723da0decd8d333b948fa81`.
> * **The closing commit:** the tip of the branch, which carries this note. It changes documents only: every game file, test and tool is byte for byte what it was at `5a20711`.
> * **Not to be reopened** unless a genuine defect is found: the approved mechanics (ratings, shots, assists, the two corrections, the scouting rules and grades) and the approved screens (match reports, season statistics, the scout report).
> * **Approved, not released.** Closing the milestone is not approval to release it. Nothing is merged to `main`, deployed or tagged.

## The outcome

**The scout report is built, playable and tested.** On the Home screen, under the next fixture, there is a **Scout report** button. It opens one page about the club you play next. There is nothing to do each week: the report is always there, and the scout you employ decides how much is in it.

What you asked for, and what was done:

| You asked | Done |
|---|---|
| Apply Option B | Done. The line-by-line comparison now comes with a Good scout. Measured again: +0.20, **+0.59**, **+0.71**, **+0.71** points a season for Useless, Average, Good and Excellent. Those are the figures you accepted. All six limits are still met. Nothing in the tactics system was touched. |
| Last five results, simple, with the competition, genuine, nothing invented | Done. Five letters, oldest first, each with its competition under it. Kept from real completed matches only. An older saved game shows none and says why. |
| Premium Dark, compact, for a phone | Done. One page, one card for each grade of scout. Pictures at 360 and 384 wide are with this report. |
| From the next fixture on Home, no weekly task | Done. One tap. Back returns to Home. |
| Make clear what depends on your eleven, and update when it changes | Done. Six lines carry a "your XI" mark. The page says which formation they were worked out against. It is read afresh every time it is opened, so it always matches the team picked at that moment. |
| Protect another human manager in hot-seat | Done. Of his club the page shows only what is public, and says so in words. Nothing on it moves whatever he does. |
| Cup and European opponents where the engine supports it | Done. Cup ties are reported like league matches. A week with a European tie has a second button for that opponent. See decision 2 below: a European report compares the sides but does not forecast the day. |
| Record the 1.18 retraining figure as an accepted variation | Done, in `tools/retraining-balance.js`. Targets and values unchanged. The long benchmark was not rerun, as you said. |
| Keep the free-agent correction as it is | Kept. Nothing changed. |

**Testing.** All 36 test suites pass and the full regression chain is clean: tactics, training and retraining balance, ratings and match reports, the two corrections, saved games from seven older builds in both directions, hot-seat privacy, phone and desktop layout, keyboard access and offline use. The matchday pictures are pixel for pixel what they were. One older comparison needed a correction I missed first time; it is disclosed in section 11.

**Decisions for you** are in section 9. The two that matter most:

1. **Where the last five results sit.** I put them with an Average scout, as the original proposal had them. Your Option B list did not place them. They could equally sit with a Useless scout, since results are public. It is one number to change.
2. **A European report does not forecast.** A European tie is played after that week's league or cup match, which can cost either side a player. I measured it: a forecast of their mentality made beforehand would have been wrong in 20 of 232 ties. A report must never be wrong, so for a European opponent the page compares the two sides and gives their style, and where the forecast would be it says "Not forecast" and why.

---

## 1. What the page shows

One page, top to bottom. Each card is headed with the grade of scout that provides it, so it is plain what a better scout would add.

**Heading.** The opponent, the competition and where it is played, and your scout's grade. For example: "Charlton Athletic. League, Division 2, at home. Your scout: Excellent."

**What anyone can see** (every scout, Useless included)

* League: their place in the table, with played, won, drawn, lost, goals and points.
* Last week: their result, the competition and whether it was home or away.
* Top scorer, with his goals.
* Known for: the one thing they are known for, as the fixture card has said since 1.8.0.

**Form and strength** (Average scout)

* Last five results of the season.
* Missing: who is injured or suspended from their strongest eleven, and for how long.
* Their eleven beside yours as a whole: weaker, level or stronger. *Marked "your XI".*

**Lines and style** (Good scout)

* Defence, midfield and attack, each beside the same line of yours. *Marked "your XI".*
* Their style: passing, pressing and shooting.
* Against you: the passing they will use against your formation, and why if it is not their usual way. *Marked "your XI".*

**On the day** (Excellent scout)

* Mentality: defensive, balanced or attacking, as you are picked now. *Marked "your XI".*
* In form: up to three of their players with their average rating over their last matches.

**At the foot,** one line saying what the next grade of scout would add. An Excellent scout's page has no such line.

The words are the ones the game already uses: the same names for mentality, passing, pressing and shooting as the match plan on the Squad screen.

## 2. Option B, measured again

The engine now gives the line-by-line comparison to a Good scout (`CFG.SCOUTING.GRADE.lines: 2`). The same measurement as Stage 3 was run again on the game as it now is: 14,400 league matches worked out exactly, then 240 whole seasons played for each kind of manager.

| Scout | Worth over a manager with no scout, points a season | Played through whole seasons |
|---|---|---|
| Useless | +0.20 | +0.23 |
| Average | +0.59 | +0.63 |
| Good | +0.71 | +0.76 |
| Excellent | +0.71 | +0.80 |
| Everything known (the ceiling) | +0.95 | |

Each step up: +0.20, +0.39, +0.12, nothing. So an Average scout is still where most of the value arrives, and a Good scout is now worth a little more than an Average one, which is what Option B was for.

**Your limits, all met:**

* S1, a better scout is never worth less than a worse one: met.
* S2, there is an advantage in using it: met (+0.59 to +0.71).
* S3, it is not decisive: met (+0.71 against a limit of 1.5).
* S4, no single step is disproportionate: met (largest step +0.39 against a limit of 1.0).
* S5, no kind of club gains too much: met (top clubs +0.42, middle +1.10, bottom +0.56, limit 2.0 each).
* S6, it still holds when seasons are really played: met.

The run is kept as `tools/reference/scouting-balance-stage-4.txt`. The Stage 3 run, with the comparison at an Average scout, is kept beside it.

**It is not a recommendation engine.** Nothing on the page names a plan, and a test reads every report of a season for words of advice and finds none. In the measurement the best answer to a report was one of 25 different plans depending on the opponent.

## 3. The last five results

* **What is shown.** Five boxes, oldest on the left, each with W, D or L and the competition under it: Lge, LC, FA or Eur. Under them one line: "Oldest first. All in the league. This season only." or, when competitions are mixed, a key such as "Lge: league, LC: League Cup".
* **Where it comes from.** As each week's matches are settled the game writes one letter pair for each club that played: the result and the competition. It keeps the last five and starts again each season. A match level at the end and settled on penalties is recorded as a draw.
* **Genuine only.** A test follows every club through a whole season, 5,248 readings, and each is that club's own last five completed matches in order.
* **Old saved games.** A game saved before this build has no such record and none is invented. Its report says "None on record yet. Their matches so far were played before results were kept. They are recorded from this week on." From the next week it shows the results really played since, and says the earlier ones came before the record.
* **Size.** About 2,000 characters as text for every club in the game together, about 850 characters in a packed saved game: half of one per cent. The heaviest case the records bench tracks, nine saves of an eight-manager game in its tenth season, is 2.43 million characters against 2.42 million at Stage 3 and the 2.6 million we treat as the limit. Written into a real browser, nine heavy saves came to 2.41 million.
* **Format.** Still save format 4. The record is one small field at the top of the saved game. Under both rules switches it is not kept at all.

## 4. What depends on your eleven

Six lines depend on the team you have picked: their eleven as a whole beside yours, the three line comparisons, the passing they will use against you, and their mentality.

* Each carries a small **your XI** mark. The comparison lines read as a sentence: "Weaker than your XI".
* Above the cards one line explains it: "your XI marks what is worked out against your eleven as picked now, in 4-4-2. Change your team or formation and those lines change with it."
* Nothing is stored. The page asks the engine every time it is drawn, so it cannot go stale.

Proved through the screens: a manager changes to 4-5-1 on the Squad screen and reopens the report. The page now names 4-5-1, and the passing line changes from "Short passing. Their usual way." to "Direct passing. Your formation has more men in midfield than theirs, and they will go over the top." Picking his weakest eleven moves the comparisons. Through all of that the eight lines that do not depend on him (table, last week, top scorer, known for, results, missing, style, form) do not change by a character.

## 5. Cup ties and Europe

* **League Cup and FA Cup ties** are the manager's next fixture in a cup week, so the same button reports on them. A final says "at a neutral ground" and the forecast is for neutral ground.
* **A European tie** falls in the same week as a league or cup match. The Home screen then has two buttons: "Scout report" for the league or cup opponent and "Scout report: Napoli" for the European one. The European report is compared against your European eleven and formation, which are separate from your league ones. Changing one does not move the other report; a test proves it both ways.
* **No forecast for Europe,** for the reason given in the outcome. Their style of passing, pressing and shooting is still shown, and a test over more than 20 European ties confirms the pressing and shooting shown are what they then play.
* **A club abroad** plays only its European ties in this game. It has no league table, so the page says "Plays abroad", and it leaves out "Last week" and "Top scorer" when there is nothing to say.

No new mechanic was added for any of this. The engine already knew the fixtures and the elevens.

## 6. Hot-seat

Of a club with a human manager the page shows, at every grade of scout:

* its place in the table, last week's result, its top scorer;
* "Managed by Sam. No telling how they will play";
* from an Average scout, its last five results and who is injured or suspended from the strongest eleven of its squad;
* from an Excellent scout, its players in form.

It never shows how his eleven compares with yours, his style, his passing or his mentality, and it carries no "your XI" mark. At the foot it says: "Scarborough have a manager of their own. His team, his tactics and how his eleven compares with yours are never reported, whatever your scout's grade."

Proved: he changes all four parts of his plan, his formation and his eleven, and the first manager's page is the same to the last character. The other manager's report on the first is closed in the same way. A computer club is still reported in full to the same manager.

## 7. Smaller things I chose, so that you know

1. **Last week's result now says the competition and the ground.** The engine's report gained two small facts for that line, so that a cup final is not described as a home match.
2. **"Known for" stays on the Home card** exactly as before, with the button under it.
3. **A week with no match has no button.** A club knocked out of a cup has nobody to scout that week.
4. **The page is narrow on a desktop,** one centred column like the match report.
5. **How to play has a new section, "Scout reports",** saying what each grade gives, that a report is never wrong, that it does not choose for you, and the hot-seat and European rules.
6. **The Stage 3 report said scouting "keeps nothing in the saved game".** That is now superseded by your decision: it keeps the one small record of results and nothing else.

## 8. Presentation alternatives, not built

You asked me to bring these to you and not choose them myself. None is built. Each is small.

| | Alternative | For | Against |
|---|---|---|---|
| A | A second way into the report from the Squad screen, beside the match plan | That is where the team is picked, so pick, look, adjust would be one screen apart | Changes a screen you approved in the tactics milestone; you asked for Home |
| B | Players named in the report open their own pages | Useful if you fancy bidding for their top scorer | More to tap by accident on a phone; the page is for reading |
| C | A line on the Staff screen saying what each grade of scout reports | Helps when deciding whether to pay for a better scout | The report already says what the next grade adds; Help says the rest |
| D | Tabs or folding sections in place of one page | Shorter first view | An Excellent scout's whole report is about two phone screens; folding hides what you came for |
| E | Greyed-out cards for the grades you do not have | Shows the whole ladder at once | Longer page of things you cannot read; the one line at the foot does the job |
| F | The last five letters on the Home fixture card as well | Form at a glance without opening the report | It would give an Average scout's information to everyone, or need its own rule |

## 9. Decisions for you

1. **The screen:** approve it as it is, or tell me what to change after trying it on your Galaxy.
2. **The last five results:** leave them with an Average scout, or give them to every scout as public information.
3. **Europe:** accept that a European report compares and describes but does not forecast.
4. **The alternatives in section 8:** any you want, or none.
5. **Whether the milestone is complete.** If the screen and the testing satisfy you, Player Ratings, Match Reports and Opposition Scouting are all built. Nothing further is started and nothing moves towards production without your word.

## 10. Testing and regression

Every safeguard you listed, and what holds it.

| Safeguard | Check | Result |
|---|---|---|
| Tactics balance | `tools/tactics-balance.js`, full run | Every target met |
| Training and retraining balance | `test-training.js`, `test-retraining.js` with its quick bench; long benches not rerun, by your instruction | Pass. The 1.18 figure is recorded as accepted |
| Ratings, shots, assists, match reports | `tools/records-balance.js`, `test-match-records.js` (124 checks), `test-match-reports-ui.js` | Every line in range; pass |
| Extra-time goals correction | `test-extra-time-goals.js` | Pass |
| Free agents' counters correction | `test-free-agent-counters.js` (30 checks) | Pass |
| Scouting rules | `test-scouting.js` (37 checks) | Pass |
| Scouting screen | `test-scouting-ui.js` (57 checks) | Pass |
| Scouting balance | `tools/scouting-balance.js`, full run | Every line inside its limit |
| Save format 4 and compatibility | Saved games carried both ways between this build and seven older ones: Stage 3, Stage 2, Stage 1, the training milestone, the 1.8.0 candidate, 1.7.0 and 1.6.0 | All 14 directions pass |
| Save capacity | Nine of the heaviest saves written into a real browser | 2.41 million characters, under the 2.6 million limit |
| Export and import, and the refused-save warning | `tools/save-failure-probe.js` (26 checks), `test-save-safeguard.js` | Pass |
| Hot-seat privacy and manager separation | `test-scouting.js`, `test-scouting-ui.js`, and the hot-seat journey of the screen comparison | Pass |
| Every other screen unchanged | 394 screen stops compared with Stage 3, like for like | No differences, apart from the 44 added to on purpose with nothing lost at any (Home gains the button, Help gains its section) and the 4 new report screens |
| The rules switches | Under `?rules=1.8` the saved games at the end of all three journeys are identical, to the character, to the frozen candidate's. No button, no report, no record of results under either switch | Pass |
| Phone and desktop layout | Layout audit at every stop and size; viewport audit | Nothing wider than the screen, off it, cut short or too small |
| Keyboard | Every control at every stop reached by Tab, named, with a focus ring and in view | Pass (4,242 and 4,405 controls visited) |
| Offline | Service worker updates from the Stage 3 label to this one; soak audit | Pass |
| Matchday renderer and artwork | 198 match frames, 61,248 player pictures and 1,717 ground tiles compared pixel for pixel; 36 reference matches event for event | All identical. No matchday file was edited |
| Official results | The engine decides every result. A game in which every report is read every week is, in every field, the game in which none is | Pass |
| Phone speed | Frame-rate probe | Pass |

## 11. What I changed in older tests and tools, and why

Each is disclosed so that nothing has been quietly relaxed.

1. **Older whole-game comparisons leave the new record out, by name and by place.** Comparisons that hold today's game against an older engine field for field now skip the one new field, `form`, at the top of the saved game, and nothing else: in `test-equivalence.js`, `test-match-records.js`, `test-retraining.js` (two), `test-tactics.js`, `test-training.js`, `test-extra-time-goals.js` (two), `test-free-agent-counters.js` and the fingerprint in `tools/ui-parity.js`, with one more found later (item 6). A field called `form` anywhere else is still compared. Every other difference is still caught.
2. **`test-scouting.js` was brought up to your decisions.** Its list of what each grade gives is now Option B. Its check that scouting "adds no field to a saved game" now checks that it adds exactly this one record and that with scouting off the game is otherwise the same game in every field. It gained the results and Europe sections. 25 checks became 37.
3. **The screen-parity journey gained two stops,** the scout report in a one-manager game and in a hot-seat game. So that the comparison was like for like, the Stage 3 build and the frozen candidate were recorded again with the same journey.
4. **Under `?rules=1.8` How to play differs from the frozen candidate in the same four places as at Stage 3,** from wording corrected in the training and ratings milestones. Nothing new.
5. **Not rerun:** the long training and retraining benchmarks, by your instruction. The quick retraining bench inside `test-retraining.js` still runs with the suites.
6. **One comparison I missed, found by the chain and corrected.** `test-match-records.js` has a second whole-game comparison, used when the match records are switched off, that I had not updated in item 1. It failed in the full run for that reason alone. It now leaves out the same one field by name and place, and the suite passes: 124 checks.
7. **No timing-sensitive check needed a second run this time.**

## 12. Where it is and how to check it

* **To play:** open `soccer-manager-91.html` from the files sent with this report. It runs offline. Start a game, and the Scout report button is under the next fixture on Home. To see more of the report, go to Club, Staff and hire a better scout.
* **To see Europe:** a new game starts in the Fourth Division, so Europe is some seasons away. Pictures 7 to 9 show a European week.
* **To see hot-seat:** start a two-manager game. Both clubs start in the Fourth Division, so they meet in the league in the first season, and each manager's report on the other is then the closed one. Picture 11 shows it.
* **Pictures:** twelve at each of 360 and 384 wide, made by `tools/scout-shots.js`: Home with the button; a league opponent at each of the four grades; the same report after changing to 4-5-1; Home in a European week; a European tie with an Excellent and with a Good scout; a League Cup tie; another manager's club; and a game saved before results were kept.
* **Code:** the engine's report is `scoutReport` in `engine.js`, with `noteForm` and `clubForm` for the results and `scoutEuroFixture` for Europe. The screen is `oppo` in `ui.html`.
* **Tests:** `node test-scouting.js` (the rules, 37 checks) and `node test-scouting-ui.js` (the screen, 57 checks).
* **Measurement:** `node tools/scouting-balance.js --worlds 240 --seasons 2 --play 240`.
* **Branch:** `milestone-3-ratings` only. Nothing else has moved.
