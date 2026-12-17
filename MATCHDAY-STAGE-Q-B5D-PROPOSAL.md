# Stage Q, Q-b5d: the proposed text match (UI14), for your decision (17 December 2026)

**Status: a proposal. Nothing of Q-b5d is built.** The game is build `1.8.0-matchday-qb5c`, as you approved it at 15:57.

The pictures are in `Q-b5d proposed text match.html`. They are drawn into the real game at phone width, from real games. Every line of commentary in them is the watched match's own, and each moment is placed by the proposed timing.

* **What it is.** A third way to follow a match, in the middle of the choices wherever they are offered. The week is played exactly as now. The text match then tells the match the game played, from the same events the watched match is drawn from, with a running clock, the score, and short pauses at the moments that matter.
* **How long.** Measured on 1,308 real matches: an ordinary match takes 48 seconds (median), 57 seconds or less in nine matches out of ten, and never more than 58. None goes over 60. Extra time takes about 67 seconds in all; with a shoot-out, about 80.
* **The stated durations are out of date.** Watching a whole match now takes about two minutes, not "about a minute and a half". The first half in the rules-on preview takes about 50 seconds, not "about forty seconds". New wording is proposed in section 7.
* **Five decisions for you** are in section 9.

---

## 1. Your instruction

Your message of 17 December 2026, 15:57, is kept word for word in `MATCHDAY-STAGE-Q-B5C-APPROVAL.md`.

> As previously agreed, I would like to see the proposed interface at phone size before implementation begins.

> Please provide the proposed layouts, playback timing and navigation approach before building the text viewer.

> The text viewer must not generate fictional match incidents or independently simulate a different match.

> There is no need to change the actual graphical matchday pace or replay behaviour to match the wording.

## 2. What the text match is built from

**The earlier text viewer cannot be reused.** It was a five-second clock with a list of events, removed at version 1.2.0 in November, and its code is not in the repository's history (as reported at the Q-b5 scope review).

**What it reuses instead.** Almost everything already exists in the watched match:

* **The match's events.** The same two steps that make every watched match (`Matchday.capture` reads the match record; `Matchday.withTimeline` plans the football from it). These take about 50 ms, with no pictures built.
* **The commentary's own words.** Every line uses the event's own text, the words the watched match already shows.
* **The rest of the matchday screens:** the scoreboard's way of counting goals (a goal the referee checks counts at his decision), the shoot-out's tally, Skip, the result screen, and the half-time screens of the rules-on preview.

**What is new.** One screen, a small timing of its own (section 6), and the new button wherever the choices are offered (section 3). No engine code is changed.

## 3. Where you choose it

| Where | Today | Proposed |
|---|---|---|
| Pre-match screen, one manager | Watch the match, Instant result | Watch the match, **Text match**, Instant result (picture 1) |
| Pre-match screen, rules-on preview | Watch the first half, Straight to the team talk, Keep the team | Two rows of two: Watch the first half and **Text the first half**; Straight to the team talk and Keep the team (picture 6) |
| Matchday screen: the second match of a week, and every match in hot-seat | Watch the match, Instant result | Watch the match, **Text match**, Instant result (pictures 4 and 5) |
| Matchday screen after the half-time team talk (rules-on) | Watch the second half, Watch the whole match, Instant result | Watch the second half, **Text match: the second half**, Watch the whole match, Instant result (picture 6) |

**Each case you asked about:**

* **A week with two matches.** The choice on the Pre-match screen is for the first match. The European tie is then offered on the Matchday screen as now, with the text match among its choices.
* **Hot-seat.** Nothing changes in the flow. Each manager says Ready for kick-off, the week is played when the last one does, and each then chooses how to follow his own match when the phone comes round. When the two managers meet, each follows the same match in his own turn. Nobody else's result is shown before everyone has had their turn, as now.
* **The rules-on preview.** Text the first half does what Watch the first half does: the first halves are played, yours is told up to half-time (about 20 seconds), and Half-time team talk goes to the same team talk. After it, the second half can be followed as text from the restart, with the changes made at half-time.
* **Extra time and a shoot-out.** Told in full: extra time at the same pace, and the shoot-out kick by kick, with the same tally the watched match draws. It never says who has won until the last kick (picture 3).

The choice is carried into the week exactly as Watch and Instant are now. So the same protections against a repeated tap, and against a choice left over from another week or manager, apply to it unchanged.

## 4. The screen

The pictures show the screen at four moments of one match (picture 2).

* **The board:** "Text match" and the competition; the two clubs, with yours in amber, and the score; the minute and the half; and a thin bar for the match's ninety minutes. The bar has a mark at half-time and a mark at each goal as it is scored: amber for yours, grey for theirs.
* **The commentary:** newest line first, so the latest is always next to the score. Goals stand out with the score after them. A booking has a yellow card, a sending-off a red one, and a disallowed goal says NO GOAL. Whistles (kick-off, half-time, full time) are centred lines. Routine offsides and smaller chances are dimmed. While the clock is paused on a big moment, the board says "Paused for the moment".
* **At the foot:** Pause, 2x, and Skip to result. At the end there is one button: Full time, or Half-time team talk at half-time in the rules-on preview. Either goes to the screen that follows a watched match today.
* **Sound:** none is proposed. If you would like the whistles and the crowd's roar at a goal, they can follow the existing Sound setting.
* **Accessibility:** a screen reader hears each new line as it appears. Nothing on the screen moves except the text, so reduced motion needs no change.

## 5. What it tells

A match has 29 lines (median; 95% of matches have 50 or fewer, the most 80). Measured on 1,308 matches, a match has on average:

| Kind | A match | Where it comes from |
|---|---|---|
| Goals | 2.8 | The match record |
| Bookings and sendings-off | 2.7 | The match record, with the foul that caused them where the plan has one |
| Offsides | 5.5 | The match record (dimmed lines) |
| Disallowed goals, penalty appeals, the referee consulting his linesman, confrontations | 0.6 | The match record |
| Injuries and substitutions | where they happen | The match record |
| Penalties given | 0.3 | The record's set pieces |
| Saves | 3.6 | The planned football (see below) |
| Other chances: wide, blocked, off the woodwork | 9.1 | The planned football (see below) |
| Kick-off and the whistles | 5 | The match record |
| Shoot-out kicks | in the matches that have one | The record's shoot-out, kick by kick |

**Where the chances come from, plainly.** The match record keeps the goals, cards, injuries, substitutions, offsides and the shoot-out, each with its minute. For chances it keeps how many shots each player had and how many were on target, but not when. The watched match's football is planned from the record, and its chances are drawn from those counts. In 1,308 matches, no player was given more shots, or more on target, than the record says he had.

The text match tells those same planned chances, at the minutes the watched match has them, in the watched match's words. It plans nothing of its own and draws no random number. Show a match as text and then watch it, and every chance in the text is in the watched match's plan at the same minute.

One difference to be clear about: the watched match fast-forwards between its highlights. Of the chances the text match would tell, the watched match shows 43% in its highlights and passes the rest during its fast-forwards. Decision 1 is whether the text match tells them all or only the ones the watched match shows.

## 6. The playback timing

**The rule:**

* The clock runs at a steady 0.30 real seconds a match minute, so the ninety minutes take 27 seconds.
* It stops briefly on the moments that matter:

  | Moment | Pause |
  |---|---|
  | A goal | 2.6 s |
  | A goal disallowed, a sending-off | 2.2 s |
  | A penalty given | 1.4 s |
  | Half-time, full time and the other whistles | 1.2 s |
  | An injury | 0.9 s |
  | A booking, a substitution, a penalty appeal | 0.7 s |
  | A save | 0.6 s |
  | A confrontation | 0.6 s |
  | Kick-off | 0.5 s |
  | Another chance | 0.4 s |
  | An offside | no pause |

* The final whistle stays on the screen for 2 seconds before Full time.
* **A crowded match** is fitted inside 58 seconds. First the clock runs faster, down to 0.24 seconds a minute. Then the pauses shorten towards their least: a goal's pause never goes below 2.0 seconds.
* **Extra time** runs at the same pace and may add up to 14 seconds.
* **A shoot-out** is told kick by kick, 1.2 seconds a kick, and 2.2 seconds on the result.

**Measured on 1,308 real matches** (four games of two seasons: every match that went to extra time, and one in nine of the rest):

| | Matches | Median | 90% | Longest |
|---|---|---|---|---|
| Ordinary match | 1,028 | 48.3 s | 57.0 s | 58.0 s (Scunthorpe United 6-2 Gillingham) |
| After extra time | 142 | 67.0 s | | 72.0 s |
| With a shoot-out | 138 | 80.3 s | | 105.4 s (a long sudden death) |
| The rules-on first half on its own | 49 | 21.4 s | | 29.3 s |

No ordinary match goes over 60 seconds. The page shows, for the match in picture 2, when each line appears: 46.6 seconds in all, of which the clock is 27 seconds.

**Timing for Q-c.** The text match will get its own measure there, from the tap to the first line, beside the five timings you asked to keep apart.

## 7. The viewing durations you asked me to check

**What the game says today.** "Watching takes about a minute and a half" on the Pre-match screen and the Matchday screen, and "about forty seconds" for the first half in the rules-on preview.

**What it is now, at 1x.** Worked out from the playback's own time map for 1,028 ordinary matches:

| | Median | Shortest 10% / longest 10% |
|---|---|---|
| The whole match, goal replays on (as the game starts) | 129 s | 79 s / 184 s |
| The whole match, goal replays off | 113 s | 74 s / 155 s |
| The first half, rules-on preview, replays on | 53 s | 25 s / 95 s |
| The first half, replays off | 48 s | |

**The check in a real browser.** Two matches were watched whole in a real browser and timed by the wall clock: 127.3 and 122.2 seconds, against 126.6 and 121.5 from the time map. The difference is under 1%. (`tools/reference/qb5d-watch-clock.txt`.)

**Proposed wording.** The wording follows the measurement; the pace and the replays are not changed.

* **Watch the match:** "About two minutes. Skip to the result at any time."
* **Watch the first half:** "About a minute."
* **Text match:** "About 50 seconds."
* **Text the first half:** "About 20 seconds."
* **Text match: the second half:** "About 25 seconds."

The line under Your team on the Pre-match screen, which you kept for now, would read: "Watching takes about two minutes, a little less with goal replays off; the text match about 50 seconds. Skip to the result at any time."

## 8. Outcomes the same, whichever way the match is followed

* **Nothing new is played.** The week is played before the text match opens, by the same tap, exactly as for Watch and Instant. The text match reads what the watched match reads. It saves nothing, and draws no random number.
* **How it will be shown.**
  * The equivalence suite gains the text match: one match followed all three ways, and skipped, gives the same record, statistics, money and saved game.
  * The comparison of the previous build with the new one (the three games of Q-b5c, with the text match among the choices) is held to the same fingerprints.
  * A season of one club's matches is told as text, including extra time and a shoot-out, and every one is checked against its record: the score at every goal, the scorers, the cards and the winner.
  * Every ordinary match measured is held to 60 seconds or under.
  * Hot-seat, the rules-on half-time, Skip, repeated taps, a screen reader, the old look, and the layout at 360, 375, 384 and 412 points are all checked.
* **Usage counts:** no new event. Watch and Instant each send one today; the text match will send none until the Milestone 5 review (Q37), where it is a candidate.

## 9. Decisions for you

| # | Question | Options | My recommendation |
|---|---|---|---|
| D1 | Which chances the text match tells | **A:** every chance of the planned match, about 13 a match, each one within the record's counts. **B:** only the chances the watched match shows in its highlights, about 6 a match; an ordinary match then takes about 45 seconds (median 45.2, measured) | **A.** With no picture, the words must carry the match, and every chance is the planned match's own. B makes the text and the watched match tell exactly the same chances, if you prefer that |
| D2 | The order of the lines | **A:** newest first, as in the pictures. **B:** newest at the foot, as the watched match's log | **A.** The latest line stays next to the score without scrolling |
| D3 | The controls | **A:** Pause, 2x, Skip to result. **B:** Pause, Skip to result | **A.** 2x tells an ordinary match in about 25 seconds, for a hurried season that still wants the story |
| D4 | Extra time and shoot-outs | **A:** told in full, as proposed: about 67 seconds with extra time, about 80 with a shoot-out. **B:** extra time faster and the shoot-out in one line, so that every match fits about 60 seconds | **A.** Both are rare, and a shoot-out told kick by kick is the drama of the tie |
| D5 | The stated durations | **A:** the wording of section 7. **B:** other wording you prefer | **A**, so that each option gives the manager a fair idea of how long it takes |

Unless you say otherwise, routine offsides stay in, as dimmed lines with no pause, because the watched match's commentary tells every one of them.

## 10. Estimate and risks

**Estimate:** the two working days planned for Q-b5d. The proposal took part of today.

**Weakest points:**

* The rules-on half-time path, extra time and the shoot-out, and two human managers in one match. Each needs its own check.
* The Pre-match screen's bar in the rules-on preview grows to two rows. On a phone 384 by 700 the whole comparison and every button are still on the screen on arrival (picture 6).
* The harness and the suites that press the choices gain the new button. No existing check changes its meaning.

## 11. Files

* `Q-b5d proposed text match.html`: the pictures and the timing of one match.
* `tools/qb5d-proposal/text.js`: the proposed lines and timing (if you approve them, they move into the game as they are).
* `tools/qb5d-proposal/measure.js`: the measurements. The record is `tools/reference/qb5d-measure.txt` and `.json`.
* `tools/qb5d-proposal/watch-clock.js`: the real-browser timing. The record is `tools/reference/qb5d-watch-clock.txt`.
* `tools/qb5d-proposal/layouts.js`, `pictures.js` and `page.py`: the pictures. The fit record is `tools/reference/qb5d-proposal-fit.txt`.

None of these is part of the game.
