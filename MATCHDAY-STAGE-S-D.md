# Milestone 4, Stage S, checkpoint S-d: the match viewer, the reports and the final regression

**John approved the Stage S functionality and S-d on 9 December 2026 at 09:06** (his message is at the end): commit `cc32e91` and build `1.8.0-matchday3q` are preserved as the S-d checkpoint, with the S-c references kept alongside the S-d ones. Before closing Stage S he asked about the half-time reload point; the answer and a contained correction (build `1.8.0-matchday3r`) are in `MATCHDAY-STAGE-S-D-RELOAD.md`. The hold at the start of each half is deferred to Stage Q, as are his interface proposals.

Prepared 8 December 2026 for John's review, answering his message of 20:37 (recorded in his words at the end of `MATCHDAY-STAGE-S-C.md`). **S-d is built and stops here.** Stage D and Stage Q are not started. The substitution rules stay switched off in the game; they are on only in the separate preview file. Nothing is merged, deployed or tagged.

* **Build:** `1.8.0-matchday3q`, on `milestone-4-matchday`, in the commit that adds this report.
* **Preview:** `soccer-manager-91-subs-preview.html`, made by `PREVIEW=subs python3 build.py`. A file to open from disk, not deployed and not committed (section 8).
* **Preserved checkpoints:** S-c closed `3c8668e` (`1.8.0-matchday3p`); S-b closed `5517b6a` (`1.8.0-matchday3o`); the original S-b `39c103a` (`1.8.0-matchday3n`); S-a `d1ad24f`; the C2 visual checkpoint `b53c081` (`1.8.0-matchday3l`).
* **The final Stage S report,** covering S-a to S-d, is `MATCHDAY-STAGE-S-FINAL-REPORT.md`.

## 1. In short

* **Half-time now starts with the first half.** When the week stops at half-time, the manager sees his match and three choices:
  * **Watch the first half** (about forty seconds of highlights, skippable at any time), which ends on "Half-time team talk";
  * **Straight to the team talk;**
  * **Keep the team,** still one tap, as you asked at S-c.
* **The first half is built from the first-half record alone.** Nothing of the second half exists when it is drawn, and it is the same first half whatever anyone then decides. The whole match shows exactly that first half afterwards, event for event (section 3).
* **After the team talk, matchday offers "Watch the second half"** from the restart, with the half-time changes announced as the teams come out ("SUBSTITUTION AT HALF-TIME"). "Watch the whole match" and "Instant result" are there too.
* **Substitutions and injuries are drawn where the record puts them:**
  * play stops; the man coming off walks to the bench; the substitute runs on from it and goes straight into his position;
  * an injured man goes down, play is held, then he is replaced or, with no change left, walks off;
  * the camera follows the substitute onto the pitch and stays with the man down;
  * the commentary, the log and a two-line badge say who came on for whom and why.
* **Nobody acts off the pitch.** A man taken off, injured or sent off never touches the ball again and leaves the pitch; a substitute is never on before his moment. Every goal and card of the record is by a man on the pitch at that moment (section 6).
* **A change of shape at half-time is drawn in the second half** (every one checked).
* **Extra time and shoot-outs work with substitutes:** every kick is taken by a man on the pitch at the end, as the laws require.
* **Reports and statistics:**
  * the match report keeps the starting elevens in the ratings, marks who went off and when, and adds a Substitutes card: each change with its minute, reason and the substitute's rating, the men not used, and the team clean sheet;
  * a man under 20 minutes shows "not rated", as decision 5 set;
  * season statistics show starts and substitute appearances as "23 (4)";
  * the player page reads "27 apps (4 as substitute, 1,850 minutes)", and its clean sheets are labelled as his own (60 minutes or more, nothing conceded while on), apart from the team's.
* **With the rules off, every match is drawn exactly as at S-c,** every quarter second of 16 scenes, and the rules-off engine fingerprints are unchanged.
* **With the rules on, the game is exactly S-c's** in every week of two seasons of three games, apart from the match records, which change on purpose (section 5).
* **Regression:** section 7. **Performance:** section 9. One finding to decide on: a short hold on the phone at the start of each half's viewing (section 9.3).

## 2. What was built

### 2.1 The match a half at a time (plan section 9)

* **The first half at half-time** is built by `Matchday.captureFirstHalf` from the half-time view the engine gives (`subsWeekView`). That view holds the first-half record only. The engine now also keeps, at half-time, what the picture needs of the first half: possession, the plans, the bench, each man's place minute by minute, and the first half's shots, assists and set pieces (section 5).
* **The second half** is built from the full record (`Matchday.captureSubs`): its own events from 45:00, its own shots and set pieces, the half-time changes and shape, and its own random seed.
* **The two are stitched** into one match for "Watch the second half" and "Watch the whole match", with the second half's events after the first's.
* **Changing the view, saving, loading or reopening the page** builds nothing new from the record and plays nothing again. The first half watched again after a reload is the same, event for event (checked in the browser).

### 2.2 The screens

* **The first-half screen** (new, before the team talk): the two clubs and the three choices above. When two human managers meet, it says so, they watch once together, and each then has his team talk alone behind his own pass screen, as at S-c.
* **Watching the first half** ends on "Half-time team talk", which opens the S-c half-time screen unchanged (with the players above the first-half events on the phone, as you asked).
* **Matchday** offers:
  * "Watch the second half" (from the restart) when the first half was offered at half-time;
  * "Watch the whole match";
  * "Instant result".

### 2.3 Substitutions and injuries in the picture

* **A stoppage** holds the ball. It comes late in its own minute, after that minute's goals and cards, as the engine orders things (goals, cards, injuries, then changes; a man brought on in minute *m* plays from *m*+1). The last change of a stop is always inside its minute, so the clock and the commentary agree.
* **A change:** the man coming off walks towards the bench near the halfway line; the substitute comes on beside it two seconds later and takes the place the record gives him.
* **An injury:** the man goes down (the library's pose), play is held for about twenty seconds, then the replacement comes on, or he walks off if no change is left.
* **The camera** frames the substitute and the man going off during a change, and the man down during an injury (`tools/subs-camera.js`):

  | | Substitute in view | Man going off in view | Man down in view |
  |---|---|---|---|
  | Phone 360x640 | 99% | 40% | 100% |
  | Landscape phone | 91% | 30% | 100% |
  | Desktop | 93% | 80% | 100% |

  The substitute comes first, so on a phone the man going off is often walking out of the picture. That seemed the right order for "follow a substitute into the action".
* **The commentary:** "Substitution for Millwall: Gerry Smith comes on for Simon Lomax, who is injured." The log: "78' Substitution (Millwall): Gerry Smith on for Simon Lomax, injured", or "HT ..." for a half-time change. The badge: "SUBSTITUTION / 14 G. Smith on, 4 S. Lomax off", on two lines so it fits a phone.
* **Shirt numbers:** each man his own, starters as before, substitutes after the starters.

### 2.4 Reports and statistics

* **The stored report** now keeps, for a match with substitutions, the changes, the injuries, the benches and the length of the match. Reports of matches without substitutions are unchanged.
* **The match report** (pictures in section 8): starters in the ratings grid; "off 63'", "injured, off 16'" or "off at half-time" under a man's name; "not rated" under 20 minutes; the Substitutes card.
* **Season statistics, the scorers table and the player page** as in section 1.

## 3. The first half, from the first-half record alone

`test-subs-viewer.js`, part 1, over three weeks of a game played in two copies (one where the human manager makes changes and changes shape at half-time, one where he keeps his team):

* The first half is the same whatever the managers decide at half-time (32 of 32 matches in the first week, the two copies against each other).
* The first half shown at half-time is the first half the whole match shows afterwards, event for event, in both copies (192 of 192: 96 matches in each).
* The first half holds nothing after half-time: its goals are the first half's, in every match.

## 4. Decisions I took that you may want to change

1. **"Keep the team" on the first-half screen.** Without it, keeping the team would have taken two taps (skip, then keep). The taps a week are therefore unchanged from S-c: +1 for one manager, +2 a manager in hot-seat.
2. **The second half builds the whole match** (both halves), so that one presentation serves "Watch the second half" and "Watch the whole match" and the two can never disagree. It costs setup time (section 9); building the second half alone is possible but is a deeper change to the scene, so I have not done it.
3. **The stoppage comes late in its minute** (section 2.3). The alternative, early in the minute, would let a man score after he had been substituted in the same minute.
4. **The camera puts the substitute first** (section 2.3).

## 5. Deliberate changes to the records, and nothing else

To keep the first half fixed once it is watched, the first half's shots, assists and set pieces are now settled at half-time, from that half's own record, and the second half's are settled after full time from the rest of the match. The two are then put together. Before, they were drawn once over the whole match after full time, so a half-time decision could have changed a first-half shot already shown.

* **The game itself is unchanged.** With the records left out (the stored reports and each player's season record), every week of two seasons of the three fingerprint games is exactly S-c's (`subs-on-fingerprint-3p-norecords.json`, written by S-c's engine; checked in `test-subs-on.js`).
* **The records move very little.** Over the same two seasons:

  | | Goals | Rated appearances | Clean sheets | Assists | Shots | On target |
  |---|---|---|---|---|---|---|
  | One manager, S-c / S-d | 2,679 / 2,679 | 23,514 / 23,514 | 3,211 / 3,211 | 1,927 / 1,963 | 25,498 / 25,384 | 8,803 / 8,807 |
  | Two managers | 2,740 / 2,740 | 23,876 / 23,876 | 3,028 / 3,028 | 1,983 / 2,003 | 26,255 / 25,945 | 9,179 / 9,037 |
  | Four managers | 2,816 / 2,816 | 23,114 / 23,114 | 2,778 / 2,778 | 2,050 / 2,051 | 26,107 / 25,868 | 9,128 / 9,000 |

* **The rules off are untouched:** the engine's rules-off path is the same code, and its fingerprints and the match records test pass unchanged.

## 6. Tests

**New: `test-subs-viewer.js`, 25 checks:**

1. the first half from the first-half record alone (section 3);
2. 174 substitutions and 54 injuries, each at its minute in the record, and as many as the record has;
3. nobody acts off the pitch: every goal and card by a man on the pitch at that moment; a man not on never has the ball (16 matches, 43,000 moments); a man taken off, injured or sent off leaves the pitch, and a substitute is not on before his time;
4. shirt numbers;
5. a change of shape at half-time drawn in the second half (8 of 8);
6. 11 matches to extra time, 6 to penalties: drawn to the end, every kick by a man on the pitch at the end;
7. with the rules off, drawn exactly as at S-c (`tools/reference/scene-subs-off-3p.json`, written from `3c8668e`);
8. in the browser (the preview): the first half before the team talk; changing the view changes nothing; reopening the page at half-time plays nothing again and shows the same first half; a change at half-time; the second half from the restart with the change announced; the substitute on the pitch and the man he replaced off it; full time; no page errors.

**Changes to existing tests** (each needed by an S-d change, and nothing else in them altered):

* **`test-subs-ui.js`:** half-time now opens on the first-half screen, so the checks go through it (to the team talk, or Keep the team in one tap); matchday now offers watching a match with substitutions, which the S-c check said would come with S-d; the reopened half-time is the first-half screen, word for word as before closing; and one check is added, that two managers who meet are offered the first half once. 42 checks.
* **`test-subs-on.js`:** the rules-on reference is written again, because the records change (section 5). S-c's reference is kept (`subs-on-fingerprint-3p.json`), and a new check proves that with the records left out every week is still exactly S-c's.
* **`tools/reference/stage-s-engine-edits.json`** (used by `test-presentation-only.js`) is written again by `tools/stage-s-edits.py`: 30 listed changes to the engine outside the two Stage S blocks, 25 at S-c. The five new ones are in the match statistics (the half-time split, and set pieces in a part of the match), `statRows` and the stored report.

**Stage S suites at S-d:** `test-subs-off`, `test-subs-engine`, `test-subs-ai`, `test-subs-save`, `test-subs-migrate`, `test-match-records` and `test-presentation-only` pass unchanged (apart from the edits list above).

**One intermittent result to note:** in one of four runs of `test-subs-ui.js`, the check that the full-time result names the half-time change failed; the next three runs passed and I could not make it fail again. The screen itself was right when I looked. I have added it to the testing backlog to watch.

## 7. Regression

**58 of 59 suites pass** on the S-d build, from a clean copy of the repository with the pinned test tools (`test-subs-viewer.js` is the 59th).

* **The one failure is the known exception:** `test-camera.js`, the desktop camera (the ball in view in at least 99.5% of frames at 1920x1080), scheduled for Stage D.
* **`test-phase25.js` passed this run** (369 ms a match against its unchanged threshold). It stays an outstanding performance exception (Stage Q, Q5), because it has failed on other runs.
* **Every Stage S suite passes:** `test-subs-off`, `test-subs-engine`, `test-subs-ai`, `test-subs-on`, `test-subs-save`, `test-subs-migrate`, `test-subs-ui` (42 checks) and `test-subs-viewer` (25 checks).
* **One thing I put right in the run itself:** the clean copy still held the S-c preview file, which is not committed, so `test-subs-ui` and `test-subs-viewer` first failed against the old preview. With the current preview they pass. I have added a note to the testing backlog: the two suites use whatever preview file is present, so a stale one gives false failures.

## 8. The playable preview

`soccer-manager-91-subs-preview.html`, attached with this report. Open it from disk. Its saved games are kept apart from the game's, and it sends nothing anywhere. Pre-match to full time:

1. Start a new game, or load a game exported from the real one (it keeps a copy, and the rules start from its next season).
2. On the Squad screen, the Substitutes card: your two substitutes, up to two planned changes, injury cover, and when to be asked at half-time.
3. Play. At half-time: Watch the first half, go straight to the team talk, or Keep the team.
4. The team talk: make changes, change shape or plan, or keep the team.
5. Matchday: Watch the second half (from the restart), Watch the whole match, or Instant result.
6. After the match: the full-time screen, the match report's Substitutes card, Season statistics, a player's page.

Pictures from a known game, on a 360-pixel phone and a 1280-pixel desktop, are sent with this report and not committed (made by `tools/subs-shots.js`): the first-half screen, watching it, the team talk with a change, matchday, the second-half restart, a change in play, full time, the report and the season statistics. Nothing is wider than the screen on any of them.

## 9. Performance

### 9.1 Setting up the viewer (plan section 9: against the C2d figures)

`tools/subs-viewer-perf.js`, 24 matches, this machine, in one run:

| | Median | Slowest tenth |
|---|---|---|
| Rules off, the whole match (C2d measured 382 to 396 ms) | 417 ms | 534 ms |
| Rules on, the first half at half-time | 235 ms | 399 ms |
| Rules on, the whole match, for the second half | 509 ms | 567 ms |

The rules-off figure in the same run is the fair comparison: the whole rules-on match takes about a fifth longer, because it builds two timelines.

### 9.2 The phone stand-in

`tools/subs-phone-probe.js`: John's Galaxy size, the processor slowed six times (the setting that matched his phone's own measurements), the game's measuring screen over each half. Four runs:

* **Frame pacing is within the limit in every run:** 0.1% to 0.6% of frames slower than 30 a second (the limit is 1%), 50 to 57 frames a second.
* **From the tap to the first picture:** first half 1.7 to 2.7 s, second half 2.5 to 4.2 s.
* **Memory:** 74 to 105 MB of script memory, back down after each half.

### 9.3 A finding: a hold at the start of each half

On the stand-in, the first picture of a half can hold for a moment before play moves: about a second in the first half, and up to two seconds just after the second-half restart. A normal match from kick-off holds for 0.2 s. The profile points to the browser's memory clean-up after building the whole match, and to player pictures being made on the first frames. It does not take the frame pacing over its limit, so by your instruction I have not optimised it. It is in Stage Q (Q6) with two ways to remove it: build only the second half for "Watch the second half", or build it in the background while matchday is on screen. **If you would rather it were fixed before S-d closes, say so and I will do it within S-d.**

### 9.4 The engine

`tools/subs-perf.js`, one season, S-d against S-c in the same sitting:

| | One manager | Two | Four |
|---|---|---|---|
| A week with the rules on, S-c | 82 ms | 86 ms | 86 ms |
| A week with the rules on, S-d | 114 ms | 102 ms | 94 ms |
| A week with a European round, S-c / S-d | 136 / 181 ms | 130 / 177 ms | 109 / 158 ms |
| Saved game at half-time, packed, S-c / S-d | 135 / 141 KB | 138 / 145 KB | 146 / 153 KB |

The extra time is step 1 settling the first half's statistics and keeping each man's place minute by minute. Rules off: unchanged (14, 10 and 8 ms).

## 10. Outstanding

* **Exceptions, unchanged:** the desktop camera (Stage D); the `test-phase25.js` stopwatch, threshold unchanged (Stage Q, Q5).
* **The hold at the start of a half** (section 9.3), for your decision.
* **The reload point** (crowd, money and later weekly events can differ after a half-time reload): Stage Q, Q7, as you asked.
* **The intermittent UI check** (section 6): on the testing backlog.
* **Not in S-d:** the stop before extra time (S3) was outside the plan, as agreed at S-a.

**Stage D and Stage Q are not started.** I have stopped at the S-d checkpoint for your review.

---

## John's message of 9 December 2026, 09:06 (Stage S approved; S-d preserved; the reload point; Stage D plan requested), in his words

> Thanks for completing S-d and providing the final Stage S report.
>
> I've played several games now, and the substitutions and half-time tactical changes work nicely.
>
> It genuinely feels like I can influence the outcome of the game, which was exactly what I wanted to achieve from Stage S.
>
> There are some screen changes and interface improvements I would propose, but I'm deliberately leaving those until our final visual and quality assurance sweep in Stage Q.
>
> I'm happy with the underlying match engine, the substitution rules and the gameplay functionality.
>
> ### 1. Stage S functionality: Approved
>
> I'm happy to approve the functionality delivered during Stage S, including:
>
> - Planned substitutions.
> - Half-time substitutions and tactical changes.
> - Match fatigue, injuries and knocks.
> - The consequences of red cards.
> - Computer managers' decisions.
> - The first-half and second-half viewing options.
> - Substitution and injury presentation.
> - Match reports and player statistics.
> - The agreed rules across domestic and European competitions.
>
> I'm also happy with the current gameplay balance, including the removal of the artificial late equaliser and the match fatigue setting of 0.15.
>
> There is no need for further gameplay balancing or expansion of the substitution functionality at this stage.
>
> Please preserve commit `cc32e91` and build `1.8.0-matchday3q` as our S-d checkpoint.
>
> ### 2. First-half records and statistics: Approved
>
> I'm comfortable with the deliberate changes to the generation of shots, assists and set pieces.
>
> I agree that the first-half record must be complete and immutable before the manager makes any half-time decisions.
>
> The relatively small changes in season shot and assist totals are acceptable, provided the statistics remain internally consistent and are correctly attributed to the players involved.
>
> Please retain the original S-c references alongside the new S-d references.
>
> ### 3. Saved-game reload issue
>
> There is one outstanding point I'd like to clarify before formally closing Stage S.
>
> The final report mentions that crowd, money and later weekly events can differ following a half-time reload.
>
> I appreciate that we previously agreed to record this in Stage Q, but I'd like to establish the precise nature of the issue.
>
> Please clarify:
>
> - Which events and financial figures can change.
> - Whether these events were already determined before the game was saved.
> - Whether reloading changes subsequent random numbers used by the game.
> - Whether identical managerial decisions can produce different results, finances, transfers or other weekly events simply because the game was saved and reloaded.
> - Whether any financial or statistical processing could be duplicated or omitted.
>
> If this is a relatively contained correction, I'd prefer to resolve it before formally closing Stage S.
>
> If it requires a more substantial change, please explain the implications so we can make an informed decision about whether to retain it as a release-blocking item in Stage Q.
>
> I don't want to reopen the wider Stage S scope.
>
> ### 4. Performance and the delay when watching each half
>
> I'm comfortable deferring the short hold at the start of each half until Stage Q.
>
> Please retain this in the optimisation backlog, together with the increased animation setup times.
>
> I'd particularly like us to investigate whether we can avoid unnecessarily rebuilding the first half when the manager chooses to watch only the second half.
>
> Preparing or caching completed work may also offer opportunities to improve responsiveness.
>
> We can determine the most appropriate approach during Stage Q.
>
> Please retain all existing performance thresholds.
>
> There is no dedicated optimisation work authorised at this stage.
>
> ### 5. Interface and visual improvements
>
> I have identified some potential screen changes whilst playing the game.
>
> However, I don't want to interrupt our remaining functional development to address these.
>
> Please retain the current interface and visual implementation.
>
> We will review the management screens, half-time interface, matchday flow, visual inconsistencies and overall user experience together during Stage Q.
>
> Please also retain the intermittent UI test issue in the testing backlog.
>
> Where practical, ensure the regression process builds the correct preview automatically so that an older preview file cannot produce misleading test failures.
>
> ### 6. Stage D: Detailed implementation plan
>
> Once we've clarified the saved-game reload issue, I'm keen to formally close Stage S and move on to Stage D.
>
> Please prepare the detailed Stage D implementation plan for my review, following our previously agreed scope.
>
> This should include:
>
> - Offside decisions and offside traps.
> - Assistant referees and flag animations.
> - Disallowed goals.
> - Traditional referee and assistant referee consultations.
> - Appropriate player reactions and confrontations.
> - Goal replays.
> - Camera improvements, including the outstanding desktop camera exception.
> - Improvements to matchday drama and the presentation of significant incidents.
>
> Please retain the traditional 1991 football experience. There is no requirement for modern VAR functionality.
>
> I'd like these incidents to arise naturally and at appropriate frequencies, rather than introducing unnecessary interruptions or controversy into every match.
>
> Please distinguish between functionality that needs to be completed during Stage D and visual defects or refinements that belong in Stage Q.
>
> As with our previous stages, please propose manageable checkpoints, clear acceptance criteria and developer-only review options where appropriate.
>
> There is no need to produce video recordings.
>
> ### 7. Remaining roadmap and production controls
>
> Our agreed remaining development order is:
>
> 1. Formally close Stage S.
> 2. Stage D: Matchday drama and camera improvements.
> 3. Stage Q: Quality assurance, optimisation and final polish.
> 4. Milestone 5: Commercial release preparation.
> 5. Milestone 6: Marketing and commercial launch.
>
> Stage Q remains a functional feature freeze. Its purpose is to improve, optimise and correct the completed game rather than introduce new functionality.
>
> S3 remains deferred.
>
> The substitution rules should remain switched off in the standard game and available only in the separate development preview.
>
> Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> Please clarify the saved-game reload issue and prepare the Stage D implementation plan.
>
> I'm very happy with how the substitutions and half-time tactical changes are working in practice. It feels like we're getting close to completing the intended functionality of the game.
