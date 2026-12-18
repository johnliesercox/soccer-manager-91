# Stage Q, Q-b5f: documentation and the Q-b5 closeout, checkpoint report

**APPROVED AND CLOSED BY JOHN, 18 December 2026, 19:01, at checkpoint `8217528`; Q-b5 closed as a whole (`MATCHDAY-STAGE-Q-C-DECISIONS.md`).** Before that: **18 December 2026, evening. CHECKPOINT: completed, awaiting John's review and approval.** As he asked on 18 December 2026 at 17:06
(`MATCHDAY-STAGE-Q-B5E-APPROVAL.md`, section 9). Build `1.8.0-matchday-qb5f`; tested code `7a8fd38`; everything on
`milestone-4-matchday`. Nothing merged, deployed or tagged; the substitution rules stay off in the customer build. The proposed
Q-c plan is a separate note (`MATCHDAY-STAGE-Q-C-PLAN.md`); no optimisation work has started.

## 1. In short

* **All 24 agreed Q-b5 requirements are complete,** each approved and closed by you at its checkpoint (section 3), with the
  related fixes Q14, Q32, Q33 and Q34. Nothing of Q-b5 is left open. What is carried forward belongs to Q-c, Q-d or Milestone 5,
  as you placed it (section 4).
* **How to play, What's new and About** now describe the finished game, explaining how it works without telling the manager what
  to do (section 2). This was not a wording review; that is your sweep in Q-d.
* **Full regression:** 85 suites, 82 passed; only the three known exceptions, with all limits unchanged.

## 2. The documentation

**How to play:**
* **The week:** leads to the Pre-match screen.
* **A new section on the Pre-match screen:**
  * what each scout grade shows of the opposition;
  * that Back to club plays nothing;
  * the three ways to follow a match, with the durations the game states, and that all three give exactly the same result;
  * the Goal replays switch;
  * hot-seat privacy.
* **Money:**
  * the three views;
  * the forecast called conservative, not a guaranteed minimum;
  * the bank's eight weeks in a row;
  * the statement reconciling to the pound;
  * 400 movements kept, and nothing filled in where the record no longer reaches.
* **The market:** the scout's search by grade (5, 10, 20, and every match at 40 a page), the same names all week.
* **Staff:** each week paid at the highest grade in each role.
* **Youth:**
  * one to four prospects by academy grade;
  * two youth players at the start of a new game;
  * the youth coach counted over the whole season, with the 1.5 line and about 4 points a grade.
* **Ground safety, in the engine's own figures:**
  * it falls a quarter of a point a week;
  * crowd trouble, fines and an unhappy board below 45;
  * capacity restricted below 25.
* **Advice removed:** two pieces of advice in those sections ("a good week for hard training", "Build a stand only when the
  Ground tab says you're turning people away") are replaced with facts.

**What's new:** version 1.8.0, the version in hand, now names everything since the live 1.7.0. That covers:
* the three ways to follow a match and the Pre-match screen;
* the rebuilt match;
* the Money views;
* training focus and the second position;
* match and scout reports;
* the scout's search, staff wages, youth and ground safety;
* the smaller changes.

The existing tactics notes are kept word for word.

**About:** the words you approved at Q-b5a are kept, with one line on what the game contains.

**Checks:** a new suite, `test-qb5f.js` (27 checks), holds the documentation to the engine's own figures. It also checks that
the new paragraphs contain no advice, and that under the Q-b5d setting How to play describes those rules instead.

## 3. The 24 Q-b5 requirements

| Item | What | Checkpoint | Approved and closed |
|---|---|---|---|
| UI01 | Old startup screen removed | Q-b5a | 16 December, 22:04, at `c71d1ee` |
| UI02 | Main menu footer (About under How to play) | Q-b5a | 16 December, 22:04 |
| UI03 | Club Home update notice removed | Q-b5a | 16 December, 22:04 |
| UI04 | Development tools in a development build only | Q-b5a | 16 December, 22:04 |
| UI05 | Fixtures screen | Q-b5a | 16 December, 22:04 |
| UI06 | Attendances on Results | Q-b5a | 16 December, 22:04 |
| UI07 | Clickable results | Q-b5a | 16 December, 22:04 |
| UI08 | One consolidated scout report | Q-b5a | 16 December, 22:04 |
| UI09 | Pre-match team comparison | Q-b5c | 17 December, 15:57, at `19f87cf` |
| UI10 | Back to club from the Pre-match screen | Q-b5c | 17 December, 15:57 |
| UI11 | Skill and potential shown as 38 ▲15 | Q-b5a | 16 December, 22:04 |
| UI12 | Custom transfer budget for the scout | Q-b5a | 16 December, 22:04 |
| UI13 | Scout search by grade, Excellent paged (with Q33) | Q-b5e | 18 December, 17:06, at `edd06fc` |
| UI14 | The text match | Q-b5d | 17 December, 22:21, at `23c13df` |
| UI15 | Clickable players from the league statistics | Q-b5a | 16 December, 22:04 |
| UI16 | Financial forecast | Q-b5b | 17 December, 10:34, at `c759ef6` |
| UI17 | Weekly statement; the ledger to 400 entries | Q-b5b; Q-b5e | 17 December, 10:34; 18 December, 17:06 |
| UI18 | Ground safety starting levels and costs | Q-b5e | 18 December, 17:06 |
| UI19 | Ticket pricing advice removed | Q-b5a | 16 December, 22:04 |
| UI20 | Stadium expansion advice removed | Q-b5a | 16 December, 22:04 |
| UI21 | Staff wages and the time-weighted youth coach (with Q32) | Q-b5e | 18 December, 17:06 |
| UI22 | Two starting youth players | Q-b5e | 18 December, 17:06 |
| UI23 | Penalties and free kicks card removed from the match report | Q-b5a | 16 December, 22:04 |
| UI24 | Home crowds beside the league table | Q-b5a | 16 December, 22:04 |

**Related fixes, all closed:**
* **Q14:** a report's position read safely without new stored data (Q-b5a).
* **Q32:** the staff wage exploit (Q-b5e).
* **Q33:** the repeated scout search (Q-b5e).
* **Q34:** the For Sale table's Buy button at 380 to 400 points (Q-b5a). The remaining 360-point observation was left for Q-d at
  your decision.

**Also completed in Q-b5:**
* the wording changes you asked for: the scout lines, the advice removed and the viewing durations;
* the automated regression runner with its prerequisites;
* the safeguards that stop development builds and test tools sending usage events.

**Confirmation: every agreed Q-b5 requirement has been completed and approved.** The full record of each is in
`STAGE-Q-BACKLOG.md`.

## 4. Carried forward, as you placed each

| Item | Stage |
|---|---|
| Q35: the separate Q-c timings, including the text match's first line | Q-c (in the plan) |
| Setup time and the three known exceptions (setup, Q25 paint-ahead, Q30 camera) | Q-c (in the plan) |
| Q36: `test-contracts.js` to cover its intended weeks | Before final acceptance |
| Q38: the £80 for no youth coach and the Useless heading | Q-d, a minor decision |
| Q39: the release configuration tested as a whole, with long careers, export and import, save migration and the largest hot-seat game on real phones | Q-d |
| Your text and wording sweep | Q-d |
| The artwork, camera, offside and mobile presentation observations | Their agreed review stages (the Q-d visual sweep) |
| Q37: the Mixpanel review | Milestone 5 |

## 5. Full regression

Run by `tools/run-regression.sh` on the tested code `7a8fd38`, with all seven prerequisites prepared and checked automatically
and nothing else running: **85 suites, 82 passed** (`tools/reference/qb5f-regression.txt`; one more suite than at Q-b5e,
`test-qb5f.js`). Nothing failed outside the three known exceptions, whose limits are unchanged:
* Q25 paint-ahead: 1 and 2 of 2,950 frames.
* Q30 camera: 153 frames against 150.
* Match setup: 840 ms against 400, in this run.

Q-b5f changes no matchday code, so the setup figure reflects the machine on the day, as the back-to-back comparison at Q-b5e
showed. It is kept with the others for Q-c, where the plan fixes the conditions. test-style 19.8 ms against its 25 ms limit.

## 6. Deliverables

* Customer build, development build, rules-on preview (`1.8.0-matchday-qb5f`).
* This report and the proposed Q-c plan (`MATCHDAY-STAGE-Q-C-PLAN.md`).
* Regression record: `tools/reference/qb5f-regression.txt`.

## 7. Next

Q-c, once you have approved Q-b5f and agreed the Q-c plan.
