# Milestone 4, Stage Q: the detailed plan (quality assurance, visual polish, optimisation and acceptance)

Prepared 11 December 2026 for John's review, answering his message of 11 December 2026, 09:29 (recorded in his words at the end of this plan). **Approved by John on 11 December 2026, 11:27, with his clarifications (his message is recorded in his words at the end, after the first), and Q-a only authorised.** Where his clarifications differ from the plan below, his words decide; the plan's text is kept as it was approved. Q-a is at its checkpoint (`MATCHDAY-STAGE-Q-A.md`), continued after his review of 11 December 2026, 17:00 (`MATCHDAY-STAGE-Q-A2.md`; his message is recorded at the end of that report); Q13 was adopted on 11 December 2026, 22:21; **Q-a closed on 12 December 2026 at `c4c0a94`, build `1.8.0-qa3`**, once John had verified Q8 on his Galaxy (section 11 of that report). **Q-b1 only is authorised** (his message of 11 December 2026, 22:21, recorded at the end of `MATCHDAY-STAGE-Q-A2.md`; its measures and his revised targets of 12 December 2026 in `MATCHDAY-STAGE-Q-B1-MEASURES.md`). **Q-b1 is at its checkpoint** (12 December 2026, build `1.8.0-matchday-qb1`, `MATCHDAY-STAGE-Q-B1.md`), waiting for John's technical and visual acceptance; Q-b2 is not authorised until he is satisfied. Stage D is closed (`MATCHDAY-STAGE-D-REPORT.md`, section 12). The functional feature freeze is in force from the Stage D closeout.

* **Starting point:** Stage D's closing commit and build (see `MATCHDAY-STAGE-D-REPORT.md`, section 12), on `milestone-4-matchday`.
* **Backlogs:** the technical backlog (Q1 to Q12) and John's visual and interface backlog (V01 to V19) are both in `STAGE-Q-BACKLOG.md`, cross-referenced so that no item is investigated twice. The suites' own known issues stay in `TESTING-BACKLOG.md`.
* **Production controls, unchanged:** everything on `milestone-4-matchday`; production, `main` and every earlier milestone branch untouched; nothing merged, deployed or tagged without John's explicit approval; the substitution rules off in the standard game and on only in the separate development preview; S3 deferred; no video recordings.

## 1. The order and the checkpoints

John's revised order (11 December): reliability first, then the visual and interface changes, then optimisation of the finished result, then acceptance. Optimising before the pictures are final would mean doing it twice, because the visual work may change the graphics, the animation behaviour, the camera, the highlight selection and how the scenes are built.

| Checkpoint | What it is for | Main items | Relative complexity | John's input |
|---|---|---|---|---|
| **Q-a** | Technical reliability | Q8 (release-blocking); the intermittent `test-subs-ui.js`; Q1 established as picture or record; a triage of every backlog for anything that touches results, statistics, money, saves or progression; a reliable technical and performance baseline | Medium | Approval of the triage, and of the baseline conditions |
| **Q-b1** | Football movement and natural player behaviour | V01 facing, V02 sliding with the ball, V03 the man on the ball standing idle, players returning to their places after every kind of stoppage, V14 (the football part: men standing still because of the sequence). **Status, 12 December 2026:** first checkpoint `b363312` (`MATCHDAY-STAGE-Q-B1.md`) reviewed by John at 18:18; second iteration built (`MATCHDAY-STAGE-Q-B1-2.md`: the shielding loop, the longer-stride prototype, coming to a stand, the camera gestures) and approved visually by John on 13 December. **13 December 2026:** the closeout (`MATCHDAY-STAGE-Q-B1-CLOSEOUT.md`, build `1.8.0-matchday-qb1c`): the full set of longer strides he approved, the superseded pictures archived, the revised stationary-possession definition applied; waiting for his short final visual check of the stride set. **13 December 2026, 15:32:** John formally closed Q-b1 at commit `557a20d`, build `1.8.0-matchday-qb1c`, subject to that check; every earlier checkpoint and the archived artwork kept; Q17 and the other performance observations kept for Q-c | High | Visual approval (preview and pictures) |
| **Q-b2** | Highlight selection and connected passages of football | V04, V05, V06, V07, V10 (the commentary and message side), the connected sequences of section 6, Q2 / V11 (the corner from near halfway). **13 December 2026:** John's brief adds Q1, Q18, Q19 and the viewing time with goal replays; the detailed proposal is `MATCHDAY-STAGE-Q-B2-PROPOSAL.md`. **13 December 2026, 15:32:** approved with his decisions, as one phase with one integrated checkpoint (`MATCHDAY-STAGE-Q-B2-BRIEF.md`). **The integrated checkpoint is built** (`MATCHDAY-STAGE-Q-B2.md`, commit `1fd2643`, build `1.8.0-matchday-qb2`): the corrections, the pace, the selection and all six passages, with the pace options and a Q-b2 switch on the Development card; **13 December 2026, 23:27:** John's decisions (pace 1.7; the dull-match floor left; the booking notice kept; Q23 for Q-c): **Q-b2 closed** at `1fd2643` (`MATCHDAY-STAGE-Q-B2-CLOSEOUT.md`) | High | Done |
| **Q-b3** | Spectacular moments | V08: measurements first (one club's season), then proposed frequencies for approval, then tuning; their place in the highlights. **14 December 2026:** measured over 448 club seasons and approved by John (option B; every spectacular attempt shown; a second overhead kick allowed): `MATCHDAY-STAGE-Q-B3-MEASURES.md`. **The checkpoint is built** (`MATCHDAY-STAGE-Q-B3.md`, commit `5bab9b8`, build `1.8.0-matchday-qb3`), behind its own switch; by his approval the work runs straight on into Q-b4 and both previews are reviewed together. **14 December 2026, 16:56: closed by John** (option B at the current frequencies; every one shown; a second overhead kick allowed): `MATCHDAY-STAGE-Q-B3-B4-CLOSEOUT.md` | Medium | **Approval of the frequencies before any tuning** (given, 14 December); visual approval |
| **Q-b4** | Camera and artwork | V10 (a short deliberate cut to the linesman's raised flag), V19 / Q12 (substitutions on a phone), V12 / Q9 (unflagged offsides), V13 / Q10 (flag pole), V18 / Q11 (approach B and the stadium artwork: an assessment, not an instruction). **14 December 2026: the checkpoint is built** (`MATCHDAY-STAGE-Q-B4.md`, commit `d95ee6e`, build `1.8.0-matchday-qb4`), behind its own switch: V10 and V19 / Q12 built (the camera's short cuts; a man taken off drawn as he leaves), V12 / Q9 measured and corrected in timing, V13 / Q10 reviewed and V18 / Q11 assessed with nothing changed, and the phone landscape exceptions assessed and still open. With Q-b3, for John's review. **14 December 2026, 16:56: closed by John** (`MATCHDAY-STAGE-Q-B3-B4-CLOSEOUT.md`): the cuts kept at their timings; the pace made 2.0 in place of 1.7 (the closing build, `1.8.0-matchday-qb4b`); V13 into the artwork review with all 35 flag rows; V18 parked; what is left of V12 and the landscape exceptions for the final sweep; Q29 with the substitution rules' work. **The artwork review** (`ARTWORK-REVIEW-STAGE-Q.md`) is brought forward by him "so we can finish the graphics first" and waits for his decision on its scope | Medium | Visual approval; a decision on V18, and on V13, on what is left of V12, and on Q29 |
| **Q-b5** | Management screens and interface | V15 half-time, V16 matchday, V17 the management screens: John's specific changes, when he provides them. **16 December 2026: his list arrived (23 items; `MATCHDAY-STAGE-Q-B5-BRIEF.md`), was answered in `MATCHDAY-STAGE-Q-B5-SCOPE.md`, and he agreed the scope the same day (`MATCHDAY-STAGE-Q-B5-DECISIONS.md`): five build checkpoints (Q-b5a to Q-b5e) and a closeout (Q-b5f), twelve working days. Q-b5a is completed as he asked and waits for his visual review and approval: build `1.8.0-matchday-qb5a2`, code as at commit `1befb25`, note `MATCHDAY-STAGE-Q-B5A-CLOSEOUT.md` (the checkpoint he reviewed first: `MATCHDAY-STAGE-Q-B5A.md`). Q-b5a was formally approved and closed by him on 16 December 2026 at 22:04 (`MATCHDAY-STAGE-Q-B5A-APPROVAL.md`). Q-b5b (the Money views, UI16 and UI17) was formally approved and closed by him on 17 December 2026 at 10:34 (`MATCHDAY-STAGE-Q-B5B-APPROVAL.md`); Q-b5c is next, the layout first.** | Depends on John's list | **John's screen changes**, then visual approval |
| **Q-c** | Performance optimisation | Setup towards 300 ms (250 stretch); not rebuilding the first half; scene preparation and caching; memory and clean-up pauses; freezes (V14, the performance part); phone frame pacing; artwork memory; menus and the week | High | Approval of the final performance acceptance criteria |
| **Q-d** | Final acceptance and release-candidate testing | Long careers, every competition, hot-seat, saving, loading and migration, offline, real devices, the release-equivalent test build, the final regression. **Added by John, 17 December 2026, 11:27:** his own comprehensive sweep of the text throughout the game, towards the end of Q-d and before Milestone 5 (`MATCHDAY-STAGE-Q-B5C-DECISIONS.md`, section 7) | Medium (long) | John's own playtesting; his final text review; final acceptance |

**The road from here (John, 14 December 2026, 16:56; in his words in `MATCHDAY-STAGE-Q-B3-B4-CLOSEOUT.md`, section 1):** finish the graphics (the closeout, then the artwork review); Q-b5, interface polish, on the specific changes he will provide before the scope is agreed; Q-c, performance, towards 300 ms match setup with 250 ms the stretch target, prioritising visible freezes, phone performance, scene preparation and caching, and avoiding unnecessary first-half rebuilding, with the Galaxy S23 Ultra the primary real-device reference; Q-d, the final sweep (the remaining offside and landscape cases) and release-candidate testing (long careers, season transitions, competitions, hot-seat, saves and reloads, offline play, the rules-on build); then Milestones 5 and 6 after acceptance.

**John, 15 December 2026, 09:35:** the closeout is accepted and the linesman's flag is done now, sample first (`ARTWORK-FLAG-SAMPLE.md`). "Once the flag work is checked and closed, we'll move to Q-b5 with my list of changes for half-time, matchday flow and the management screens. Then it's Q-c for performance, with setup towards 300 ms and 250 ms as the stretch target, followed by Q-d for the final visual sweep and release-candidate testing. Commercial release preparation and launch come after acceptance." Q-c starts with a real-device baseline on the Galaxy S23 Ultra; Q-d's sweep takes the striped shirt, the smallest-size boots, the main stand figures, the remaining offside cases and the final-sweep camera cases (the landscape exceptions, the landscape goalpost framing, and the portrait goalpost figure measured afresh).

**John, 15 December 2026, 11:41:** the pole chosen and the flag replaced the same day (build `1.8.0-matchday-qb4c`, `ARTWORK-FLAG-CLOSEOUT.md`). "Keep this on `milestone-4-matchday`. Once the flag work is checked and closed, we'll move to Q-b5 interface polish with my list of changes. Q-c performance and Q-d final acceptance follow in that order." "The fresh portrait goalpost measurement can stay with the Q-d final sweep as planned."

**John, 15 December 2026, 14:21: the artwork review is closed and the flag correction approved (`1.8.0-matchday-qb4c`, `39797fd`). Q-b5 is next.** "I will provide my consolidated list of interface and management screen changes separately. I'd like us to review those requirements together before beginning implementation. Please don't start any speculative interface changes in the meantime." The remaining order: Q-b5 (management screens and interface polish), Q-c (performance optimisation), Q-d (final acceptance and release-candidate testing), Milestone 5 (commercial release preparation), Milestone 6 (marketing and commercial launch). "The functional feature freeze remains in force."

**18 December 2026, 19:01: Q-b5f is formally approved and closed by John, and with it Q-b5 as a whole** (checkpoint `8217528`, build `1.8.0-matchday-qb5f`, tested code `7a8fd38`; `MATCHDAY-STAGE-Q-C-DECISIONS.md`, word for word). He approved the Q-c plan and all five decisions with clarifications, and authorised Q-c1 only (baseline and profiling). No optimisation work until the first Galaxy session and the final acceptance criteria have been reviewed.

**18 December 2026, evening: Q-b5f (documentation and the Q-b5 closeout) was complete and waits for John's review and approval** (`MATCHDAY-STAGE-Q-B5F.md`): build `1.8.0-matchday-qb5f`, tested code `7a8fd38`. All 24 Q-b5 requirements are approved and closed, with Q14, Q32, Q33 and Q34. Full regression 85 suites, 82 passed, only the three known exceptions (setup 840 ms in the run). The proposed Q-c plan is `MATCHDAY-STAGE-Q-C-PLAN.md`; no optimisation work until John agrees it.

**18 December 2026, 17:06: Q-b5e is formally approved and closed by John** at checkpoint `edd06fc`, build `1.8.0-matchday-qb5e`, tested code `f5f84e3` (`MATCHDAY-STAGE-Q-B5E-APPROVAL.md`, word for word). Next is Q-b5f (documentation and the Q-b5 closeout), with a proposed Q-c plan alongside it; no optimisation work until he has agreed that plan. New items Q38 (the £80 for no youth coach and the Useless heading, a minor decision for Q-d) and Q39 (the release configuration tested as a whole in Q-d).

**18 December 2026, afternoon: Q-b5e was built and waits for John's review and approval** (`MATCHDAY-STAGE-Q-B5E.md`): CHECKPOINT commit to follow this line, tested code `f5f84e3`, build `1.8.0-matchday-qb5e`. Full regression 84 suites, 81 passed, only the three known exceptions (setup 812 ms in the run; 623 and 652 ms alone, the Q-b5d build 625 and 644 back to back). Q-b5f is not to start until Q-b5e is approved.

**18 December 2026, 11:22: John approved the Q-b5e plan and Option A of Y1, and authorised building Q-b5e** (`MATCHDAY-STAGE-Q-B5E-DECISIONS.md`, word for word), in the order of section 6 of the plan, with separate work-in-progress commits. Q-b5f is not to start until Q-b5e has been reviewed and formally approved.

**17 December 2026, late evening: the consolidated Q-b5e plan and the time-weighted youth coach proposal are with John (`MATCHDAY-STAGE-Q-B5E-PLAN.md`).** Nothing of Q-b5e is built until he has agreed the plan and decision Y1 (the youth coach: recommended, the whole-season average grade, each week at the grade paid for; worked cases in `tools/reference/qb5e-youth-coach-cases.txt`). Estimate 2.5 working days confirmed, with one named risk of up to half a day.

**17 December 2026, 22:21: Q-b5d is formally approved and closed by John** at checkpoint `23c13df`, build `1.8.0-matchday-qb5d`, tested code `16bd3c2` (`MATCHDAY-STAGE-Q-B5D-APPROVAL.md`). "No further work on UI14 is required at this stage." Next is Q-b5e (the approved gameplay and balance changes): he asks first for a consolidated implementation plan and the time-weighted youth coach proposal, and nothing of Q-b5e is built until he has agreed them. The roadmap is unchanged; he is happy with 2.5 working days for Q-b5e, subject to confirmation.

**17 December 2026, late evening: Q-b5d was built and waited for John's visual review and approval (`MATCHDAY-STAGE-Q-B5D.md`; build `1.8.0-matchday-qb5d`, tested code at commit `16bd3c2`).** He decided all five questions as Option A at 18:51 (`MATCHDAY-STAGE-Q-B5D-DECISIONS.md`). Full regression: 80 suites before Q-b5d and the two new ones: 82 suites, 79 passed; the three known exceptions and nothing else, limits unchanged (`tools/reference/qb5d-regression.txt`). Built within the two days planned for Q-b5d; the estimate for Q-b5 is unchanged.

**17 December 2026, evening: the proposed text match (Q-b5d, UI14) was with John (`MATCHDAY-STAGE-Q-B5D-PROPOSAL.md`).** Nothing is built until he has agreed it and answered its five decisions. Within the two days planned for Q-b5d; the estimate for Q-b5 is unchanged.

**17 December 2026, 15:57: Q-b5c is formally approved and closed by John** at checkpoint `19f87cf` with the report correction `b108283`, build `1.8.0-matchday-qb5c`, tested code `5f65e19` (`MATCHDAY-STAGE-Q-B5C-APPROVAL.md`). "Please move on to Q-b5d": UI14, the text match, with its layouts, playback timing and navigation seen by him at phone size first. A formal review of the Mixpanel integration is added to Milestone 5. The roadmap is unchanged, and he is "happy with our progress against the existing timeline."

**17 December 2026, afternoon: Q-b5c was built and waited for John's visual review and approval (`MATCHDAY-STAGE-Q-B5C.md`; build `1.8.0-matchday-qb5c`, tested code at commit `5f65e19`).** Scouting balance measured: all six limits hold. Full regression: 80 suites, 77 passed; the three known exceptions and nothing else, with their limits unchanged (`tools/reference/qb5c-regression.txt`). Built in one day of the two planned for Q-b5c; the estimate for Q-b5 is unchanged. Q-b5d waits for his approval.

**17 December 2026, 11:27: John approved the pre-match layout and authorised the building of Q-b5c (`MATCHDAY-STAGE-Q-B5C-DECISIONS.md`); both decisions Option A; "I'm happy with the existing two-working-day estimate."** Added to the road by him: his own final review of the text throughout the game, towards the end of Q-d, as a separate acceptance check (his roadmap now gives Q-d as final acceptance including his final text review).

**17 December 2026, midday: the proposed layout of the pre-match screen (Q-b5c) was with John (`MATCHDAY-STAGE-Q-B5C-PROPOSAL.md`).** Nothing is built until he has agreed it and answered its two decisions. Within the two days planned for Q-b5c; the estimate for Q-b5 is unchanged.

**17 December 2026, 10:34: Q-b5b is formally approved and closed by John** at checkpoint commit `c759ef6`, build `1.8.0-matchday-qb5b`, tested code `3da3fef` (`MATCHDAY-STAGE-Q-B5B-APPROVAL.md`). "Please move on to Q-b5c": UI09 and UI10, with "the proposed pre-match layout at phone size before implementation begins". The roadmap is unchanged, and he is "happy with the progress against our existing timeline".

**17 December 2026, morning: Q-b5b was built and waited for John's visual review and approval (`MATCHDAY-STAGE-Q-B5B.md`; build `1.8.0-matchday-qb5b`, tested code at commit `3da3fef`).** He approved the layouts at 08:34 (`MATCHDAY-STAGE-Q-B5B-DECISIONS.md`). Full regression: 78 suites, 75 passed, the three known exceptions and nothing else. Within the two days planned for Q-b5b; the estimate for Q-b5 is unchanged. Q-b5c is not started.

**16 December 2026, night: the layouts of Q-b5b (the forecast, UI16, and the weekly statement, UI17) were with John for his decision (`MATCHDAY-STAGE-Q-B5B-PROPOSAL.md`). Nothing of Q-b5b is built until he has agreed them.** Within the two days planned for Q-b5b; the estimate for Q-b5 is unchanged.

**16 December 2026, 22:04: Q-b5a is formally approved and closed by John** at checkpoint commit `c71d1ee`, build `1.8.0-matchday-qb5a2`, tested code `1befb25` (`MATCHDAY-STAGE-Q-B5A-APPROVAL.md`). "Please move on to Q-b5b": UI16 and UI17, "both proposed layouts at phone size before implementation begins". The roadmap and the estimate are unchanged (twelve working days for Q-b5, and the half day for Home crowds).

**16 December 2026, late evening: Q-b5a was completed as John asked and waited for his visual review and formal approval (`MATCHDAY-STAGE-Q-B5A-CLOSEOUT.md`; build `1.8.0-matchday-qb5a2`, code as at commit `1befb25`).** On the checkpoint he reviewed at 18:32 (`MATCHDAY-STAGE-Q-B5A-DECISIONS.md`) he asked for five things before closing it, all now done: UI08, the Home crowds view (UI24, half a day added to the estimate with his agreement), Q34, two lines of the Scout tab, and a final regression with its prerequisites prepared automatically (`tools/run-regression.sh`). He settled the ground safety figures for Q-b5e (15p; 60 + 25 x prestige / 64, plus or minus 8; the Fallen giant at 50) and asked that work be pushed in small steps marked as work in progress. Q-b5b (UI16 and UI17) starts when he has approved and closed Q-b5a, with the two layouts at phone size first. **Earlier that evening:** Q-b5a was built and with John for review (`MATCHDAY-STAGE-Q-B5A.md`; build `1.8.0-matchday-qb5a`, commit `a8c6b09`). He agreed the scope at 13:42 (`MATCHDAY-STAGE-Q-B5-DECISIONS.md`): Q-b5a interface cleanup, information and navigation; Q-b5b financial management; Q-b5c pre-match comparison and navigation; Q-b5d the text-based match viewer; Q-b5e the approved gameplay and balance adjustments; Q-b5f documentation, final regression and closeout. The development build was separated first, as its own commit with its own regression (`284019c`, `f3e9ca5`). Waiting for him: his review of the build, a yes on the scout report picture (UI08), whether he wants the Home crowds view, and the ground safety figures (UI18) on the balance run in the note. **Earlier the same day:** John's Q-b5 list arrived and was answered; nothing was built at that point. The whole list (23 items; it came at 13:11, a first copy at 12:29 having been cut short at UI22) is `MATCHDAY-STAGE-Q-B5-BRIEF.md`. The response, on the seven questions he asks of each item, with the findings, the decisions needed, the dependencies, the estimates and a plan that follows his work packages A to E (five build checkpoints and a closeout, twelve working days), is `MATCHDAY-STAGE-Q-B5-SCOPE.md`. No item is started until he has agreed the scope, the timeline and the checkpoints. For Q-c he asks that the controlled benchmark on his Galaxy S23 Ultra be repeated with several alternating runs at the beginning and at the end of the stage, and that the final performance acceptance criteria be agreed during it.

Each checkpoint stops for John's review with a playable preview (the standard game, and the substitution preview where it matters), a report, a full regression from a fresh copy, the performance comparison of section 9, and its project copy. Each Q-b checkpoint has its own development switch (as Stage D had `d`, `db` and `dc`), so that with it off the pictures are exactly the previous checkpoint's and "nothing else moved" can be proved.

Why five Q-b checkpoints rather than one: movement (Q-b1) changes what every later check sees, so it goes first; highlights and passages (Q-b2) are the largest single piece and decide what is on screen; spectacular moments (Q-b3) need an approval step in the middle (measure, propose, then tune); camera and artwork (Q-b4) are best judged once the passages are settled, because the camera follows what the passages put on screen; the management screens (Q-b5) are independent of the match picture and wait for John's list, so they can move earlier or run beside Q-b3 or Q-b4 if John prefers.

## 2. What is essential, what is desirable, what is optional

| Class | Items |
|---|---|
| **Essential for release** (must be done before commercial release) | Q8; any backlog item the Q-a triage finds affects results, statistics, money, saves or progression (including Q1 if its record proves wrong); the intermittent test understood and made reliable; the performance acceptance criteria met on real devices (Q-c, Q-d); saved-game integrity and migration; offline; hot-seat; the Q-d acceptance criteria |
| **Desirable visual improvements** (the core of Q-b) | V01 to V07, V10, V14, Q2 / V11, the connected passages, the return to places after every stoppage, the V08 frequencies John approves, V19, V15 to V17 as John specifies |
| **Optional refinements** (done if they prove cheap and safe, otherwise left) | V12 / Q9 (unless it turns out to be a genuine inconsistency the viewer notices), V13 / Q10, V18 / Q11 (approach B), the framing of offsides in open play beyond V10, Q4 (the penalty probe), the remaining items of `MATCHDAY-BACKLOG.md` and `ARTWORK-BACKLOG.md` |

## 3. Q-a: technical reliability

### 3.1 Q8: the viewer must rebuild a match from its own historical player information (release-blocking)

**What is known** (`STAGE-Q-BACKLOG.md`, Q8): with the substitution rules on, the viewer looks the match's players up in the game's current list of players; a man released at the season's end is no longer in it, so a match of the last week cannot be drawn afterwards. The match record and the saved game are correct; it is the viewer only. With the rules off it cannot happen, because the viewer then takes the men from the match itself.

**Proposed cure.** The viewer takes everything it needs about each man (name, number, position, appearance, the skills the pictures use) from the match's own historical record, written when the match is played, and falls back to the current list only for matches saved before the record carried it. Concretely: find exactly which fields capture reads from `state.players` with the rules on; make sure the match record (or the half-time snapshot) already holds them, or add them to the record at the moment the match is played (a presentation snapshot, no effect on the engine's numbers, saved-game format kept); read them from there. A saved game made before the change must still show its old matches (the fallback), and if a released man is missing from an old save's matches, the viewer must still draw the match with what the record has, never fail.

**Acceptance.** `tools/q8-repro.js` (kept exactly as it is) draws the Arsenal v Manchester City match after the season has turned, with all its players; a new suite proves that every match of a season's last week, with the rules on and off, can be drawn after the season has turned, after a save and a reload, and from a save made before the change; the engine fingerprints and the match records do not move; the save format stays at its version (or a migration is proved).

### 3.2 The intermittent `test-subs-ui.js`

**What is known.** At D-c it failed in the full run and then passed 12 times in 16 alone, while D-b passed 9 times in 9 in the same sitting. Two failing checks were seen: line 71 (the half-time list of men to take off read before the screen had drawn it) and line 75 ("and the result says so", read 200 ms after the tap). The harness waits a fixed time after each tap (40 ms unless told otherwise).

**How it will be investigated** (John: establish the cause; do not weaken the test or simply lengthen its waits):

1. Make it repeatable: run it many times on the D-b and Stage D closing builds alternately, with a fixed seed, logging the screen and the time at each step, to measure the two failure rates properly (16 runs is too few to be sure D-c is worse).
2. For each failure, record what was on the screen, how long the screen took to appear after the tap, and whether it appeared at all. That separates three causes: the test looking too early (the screen arrives, just later than the fixed wait), a genuine slowness (the screen takes noticeably longer than it should, which a player would feel), or a navigation problem (the wrong screen, or none).
3. If it is a genuine slowness or a navigation problem, find and fix it in the game (with D-c's additions to the matchday screen the first suspects: the replay switch under Watch, and the replay map built with the time map).
4. Change the test to wait for the expected screen state (the element or text it needs) with a ceiling well beyond normal, and to fail with a clear message if that state never comes. The checks themselves stay exactly as strict.

**Acceptance.** The cause is written down with evidence; at least 50 consecutive passes on the closing build; the same treatment applied to any other fixed-delay read in the UI suites that the investigation shows to be fragile (the viewport and soak audits' open entries in `TESTING-BACKLOG.md` included, given a fixed match).

### 3.3 Q1 / V09: picture or record?

John: establish whether Q1 is purely visual; if the scoring record is wrong it belongs in Q-a.

**What is known.** The engine's record decides every goal, and the scoreboard, the report, the league table and the statistics all read that record. Q1 was reported on 7 December, before goals disallowed existed (D-a, 9 December), so it is not the disallowed-goal case (that is V10). The likeliest picture causes are a shot recorded as wide or saved whose drawn path ends inside the goal or in the side netting, or a save drawn behind the line.

**How it will be established.**

1. **The record against itself:** for a large sample (several seasons, rules on and off), every goal in the match record against the scorers, the result, the league table, the players' statistics and the money that follows from them. Any mismatch is a record defect and is fixed in Q-a.
2. **The picture against the record:** every shot that is not a goal is followed frame by frame: does the drawn ball cross the goal line between the posts and under the bar, or end inside the net or the side netting? Every goal must, and every non-goal must not. The cases found are classified (path, save, side netting, deflection) and kept with their match and second.
3. Ask John for any match he remembers it in (seed, week, minute), if he has one.

**Outcome.** If the record is right, Q1 is a picture defect and is cured in Q-b2 (with the passages work, which draws the same shots). If the record is wrong anywhere, it is cured in Q-a.

### 3.4 A triage of every backlog for anything that could affect real outcomes

John: identify whether any other outstanding issue could affect results, statistics, finances, saved games or progression. A first reading of every backlog (to be confirmed with evidence in Q-a):

| Item | Preliminary reading |
|---|---|
| Q1 / V09 | Believed picture only; to be proved (section 3.3) |
| Q2 / V11 (a corner conceded from near halfway) | Corners are not in the engine's record (they are drawn by the viewer between the recorded moments), so believed picture only; to be confirmed, including set-piece goals from corners |
| Q7 (reload) | Resolved at Stage S (`test-subs-reload.js`) |
| Q8 | Viewer only; the record and saves are correct; still release-blocking |
| Q9 / V12 | Picture only (the record's offsides are separate from open play's drawn positions) |
| `BALANCE-BACKLOG.md` 1 (a manager's club develops its players faster than a computer club) | Does affect results and progression, but it is the game's existing design, measured and kept by John's decision of 27 November; a change would rebalance the league, which the feature freeze excludes. Recommended: leave it for after release unless John decides otherwise |
| `BALANCE-BACKLOG.md` 2 (placing a retrained player in his learned position) | Affects results through team selection; existing design, kept by John on 28 November. Same recommendation |
| `MATCHDAY-BACKLOG.md`, `ARTWORK-BACKLOG.md` | Pictures only, as recorded |
| `TESTING-BACKLOG.md` | Tests only, apart from whatever 3.2 finds |

Q-a also runs the existing integrity suites deliberately (match records, presentation only, saves, reload, migration) and adds a long check: several careers of ten seasons with the rules on and off, saved and reloaded at random points, with the state, records and money compared against the same careers never saved.

### 3.5 A reliable technical and performance baseline

The performance figures of Stages S and D moved between runs on the test machine by more than the changes being measured (D-c's halves probe: 2232 to 2808 ms tap to first frame for the first half). Q-a fixes the conditions so that Q-b's monitoring and Q-c's optimisation can be trusted:

* **Fixed matches and seeds** for every probe; the same builds measured alternately in one sitting (the Stage D closing build always among them as the reference); at least five runs each, with the median and the spread reported, never a single run.
* **A quiet machine:** probes run alone, never beside the regression; the machine's own speed recorded at the start of each sitting with a fixed calibration task, so that a slow sitting can be recognised.
* **The measures:** viewer setup (whole match, first half, second half), tap to first frame, slow frames on the simulated phone, the largest single frame, memory at fixed points, the camera's planning, week processing with the rules on and off, saving and loading, menu responsiveness, viewing time.
* **Real devices:** a short, repeatable protocol John can run on the Galaxy (and any other phone or desktop he has), with a page in the build that reports the same figures on screen, so that Q-c and Q-d can use real-device numbers. Proposed in Q-a, used in Q-c and Q-d.

The thresholds are not changed: the 400 ms setup line and the phone's 1% slow-frame line stay as they are and stay open exceptions until they genuinely pass on the agreed conditions.

**Q-a acceptance:** Q8 cured; the intermittent test's cause established and the test reliable; Q1's nature proved; the triage confirmed with evidence and anything found affecting real outcomes fixed; the baseline documented and reproducible; a full regression from a fresh copy.

## 4. Q-b1: football movement and natural player behaviour

| Item | What John sees | Proposed approach | Acceptance |
|---|---|---|---|
| V01 | Players moving but facing the wrong way | Measure first: for every man in a sample, the angle between where he faces and where he is going, by speed and by action (running, jogging, backing off, jockeying, turning). Some backward or sideways movement is right (a defender backing off faces the ball); the cases that are wrong (running forward while facing back, a sudden flip of facing) are listed and cured in the facing and turning rules and the choice of animation | A defined measure of "wrong facing" agreed with John, with its count before and after, and pictures |
| V02 | A man carrying the ball slides rather than runs | Measure foot slide: the speed the drawn stride implies against the speed the man actually moves, with the ball and without; find where they part (likely carrying at speeds between the jog and run sheets, or a turn while dribbling) and match the stride to the speed | Slide over a tolerance in fewer than an agreed share of carrying frames; pictures |
| V03 | The man on the ball stands still while a team-mate runs into position | Find these moments (a man in possession, still, for more than a second, in open play) and give him what a player does: shield, turn, take a touch towards space, look up; the receiver's run is timed so the pass is played when he arrives, not after a wait | The count of idle moments on the ball, before and after; pictures |
| Return to places | Players after every kind of stoppage, not only consultations and confrontations (D-c) | Extend D-c's return to free kicks, throw-ins, goal kicks, corners, injuries, substitutions, offsides and goals disallowed: men jog back towards their places, arriving by the restart where there is time, without moving the restart, and never moving the taker, anyone in the first moves after it, or anyone substituted, injured or sent off | `tools/walk-back.js` extended to every stoppage: sprints back and men still running at the restart, before and after |
| V14 (football part) | The game seems to hesitate | Separate the two kinds: frames where the picture itself stalls (performance, for Q-c) and moments where everyone is still because of the sequence (a wait for a restart, a man waiting for the ball). The second kind is cured here with V03 and the return to places | Both counted separately; the football kind reduced |

Movement is first because everything later is checked against it. The approved movement safeguards (`test-movement.js` section 6) and every C1 and C2 movement and contact test keep running unchanged.

## 5. Q-b2: highlight selection and connected passages of football

### 5.1 How highlights are chosen today

The engine writes the match record; the viewer builds a timeline from it (the recorded moments, with the play between them drawn to connect them, linked by a `chanceId` where several moments belong to one chance), and `playback.js` chooses what is shown at highlight speed:

* **Windows that must be shown:** every goal (24 s before to 11 s after), every card (7 s before to 4 s after), every substitution and injury, every goal disallowed, consultation, confrontation and off-the-ball offence, every penalty, and every direct free kick that ends in a goal, save, post or bar.
* **Then the best chances,** up to a number that falls as goals rise: each chance (the moments sharing a `chanceId`, with a corner joined to what it leads to) scores by its most dramatic moment (post or bar 10, cleared off the line 9, a parry 8, a header 7, a volley 6, a catch or sliding tackle 5, an interception, tackle, shot wide or over, long throw or offside trap about 3, an offside 2), with a penalty for repeating a kind and for being close to a window already shown.
* **Everything else** fast-forwards.

### 5.2 Why some highlights are dull (V04, V05, V06, V07)

From the rules above, without new measurement yet:

* **Every card brings its own window,** so every routine booking near halfway is shown with the foul before it (V05). The card itself must stay visible (it is official and appears in the report), but it need not open an eleven-second highlight.
* **Offsides and interceptions qualify as chances on their own** (score 2 to 3.5), so on a quiet match they fill the programme with moments that lead nowhere (V06).
* **Windows are cut around single moments with fixed leads,** so a highlight can start in the middle of nothing and end before anything comes of it, and the moments that belong together in football (a foul and the free kick it gives, a throw-in and the cross from it, a parry and the rebound) are joined only for corners (V07).
* **Variety is rewarded by kind of moment,** which pushes the picker towards showing one of each animation rather than the best passages (V07, John's observation).

### 5.3 The proposed approach: passages, not moments

A contained change inside the existing timeline and picker, using the existing animations and the recorded events, with no new official event:

1. **Join moments into passages.** Extend the existing corner rule to the other links football has: a foul and the free kick it gives; a throw-in and the attack it starts; a save or block and the rebound or clearance; a turnover and the counter-attack that follows within a few seconds; an offside or goal disallowed and the attack that made it. A passage starts where the attack really starts (the ball won, the restart taken) and ends when it is over (a goal, a save held, the ball out, possession lost).
2. **Score passages, not moments.** A passage scores by its best moment, with credit for building towards it (a through ball, a cross, a run beaten) and a little for its length up to a limit; repeating a kind costs less than now, so the best passages win even if they are alike.
3. **Routine incidents stay but stop opening windows of their own.** A routine booking (no free kick in a dangerous place, no confrontation, not a second booking) is shown briefly: the card, the name and the log line, inside the fast-forward or as a short card moment, not an eleven-second window with its foul. A foul that leads to something (a free kick in range, a red card, a penalty) opens the passage it belongs to. An offside on its own is shown only when it is worth seeing: a man through on goal, a trap that catches several men, or a goal disallowed (V06).
4. **Draw the play between the recorded moments so that it leads into them.** For the passages John lists: a dribble towards the box ending in the foul, the free kick, then its recorded outcome; a throw-in, a cross, then the recorded header or volley; a midfielder winning the ball and the counter-attack to the recorded shot; a man beating his defender before the recorded cross; a parry and the recorded rebound or clearance; a striker breaking the line, scoring, and the goal disallowed. The recorded moments and their outcomes never change; only the drawn play between them and the choice of what to show.
5. **The commentary follows the passage:** a line that names how it began ("Won back in midfield...", "From the throw...") where the passage has a clear start.
6. **V10, the commentary and message side:** a goal disallowed for offside says so before any doubt can arise (the flag, the whistle, the NO GOAL message and the commentary together; the camera's part is in Q-b4).
7. **Q2 / V11:** where the drawn play puts a corner out from near halfway, correct the drawn path of the ball (who touched it last and where) so the corner follows from what is drawn.

**What must hold** (as through Stage D): every passage consistent with the authoritative record; no goal, shot, assist, card, injury or other official event added; every official moment still shown or still in the record as now; replays, held goals and every Stage D rule unchanged.

**Measures before and after:** the share of highlight time that leads to a shot, a goal, a card that matters or an official incident; routine bookings opening a full window; offsides shown and which kind; the length of highlights; viewing time; a sample of highlights John watches side by side (before and after) in the preview.

**Cost and risk:** this is the largest piece of Q-b, because the drawn play between moments is built by the same code that keeps every movement, contact and set-piece test passing. It is contained by building it behind its own switch, keeping the record and the official moments untouched, and measuring the timeline's setup time as it grows (passages may add drawn play; any rise beyond a few per cent is reported before going on).

## 6. Q-b3: spectacular moments (V08)

**What exists.** C2c and C2d made the spectacular finishes deliberately rare: a header met low within 13 m from a cross or pass becomes a diving header 17% of the time; a volley within 16 m from a ball across the man is met overhead 20% of the time (a bicycle kick when it comes from his goal side), and a recorded goal from such a volley 35% of that; a shot through on goal that goes in, over, wide or onto the bar is chipped 22% of the time; and at most two spectacular moments a match, one of them an overhead kick (John, 7 December). In the highlights, a header scores 7 and a volley 6, with no extra priority for a bicycle kick, overhead kick or diving header.

**What will be measured first, and presented before any tuning:**

* For **one club over a full season** (league and cups), repeated for several clubs and seeds so that a typical season and the spread are both visible, and also over a large sample for the averages: bicycle kicks, overhead kicks, diving headers, volleys, chips and the other spectacular finishes; for each, attempts, goals, saves, misses and blocks; and how many were actually **shown** in the highlights the manager watched.
* How many suitable opportunities are currently drawn as ordinary shots or headers (the ball's height, angle and distance qualified, but the share or the match cap said no), and how many spectacular attempts were not shown because the picker preferred something else.

**What will then be proposed** (for John's approval, not done before): new shares and caps where the football justifies them (for example, a higher share for a ball that genuinely arrives at the right height and angle, and a cap that allows a second overhead kick in a match), and extra priority in the picker for spectacular attempts whatever their outcome, with the season figures they would give. The record's shots, goals, scorers and outcomes never change: only how a recorded attempt is struck and whether it is shown.

## 7. Q-b4: camera and artwork

| Item | Proposed approach | Acceptance |
|---|---|---|
| V10 (camera) | John's idea: a short, deliberate cut to the linesman with his flag clearly raised when a goal is disallowed for offside, rather than widening the view to hold him and the scorer. A cut of one to two seconds after the ball goes in, framed on the linesman and the flag, then back to the referee and the free kick; consistent with the held-goal and replay rules (the score never moves) | Every disallowed goal shows the raised flag clearly, at every size; John's visual approval |
| V19 / Q12 | Substitutions on a phone: the same idea, a short cut to the man going off as he leaves, then to the substitute at the halfway line, with the board and names; no wide zoom-out. Offsides in open play keep the man and the ball unless the offside is a highlight in its own right (then the flag) | Both men clearly identified at the phone sizes; no zoom-out |
| V12 / Q9 | Measure the man's position at the moment the ball is played, not when he receives it; only the first is an offence. Cases genuinely offside when played and not given are corrected in the drawn positions or timing, never in the record | The count of genuine cases, before and after |
| V13 / Q10 | The flag pole at the two smaller sizes: thicken or redraw the pole in the Blender sheets (artwork, locked model unchanged) | No missing pole in the 25 known pictures |
| V18 / Q11 | An assessment only: how much ground would need painting round the near right corner for approach B to show no backdrop, and what it would cost in artwork, memory and setup time; a decision for John. No artwork is made without his approval | A short written assessment with pictures |

The camera's existing checks (99.5% at every size), the camera options and every Stage D camera rule stay as they are.

## 8. Q-b5: management screens and interface

V15 (half-time), V16 (matchday, viewing options, navigation and transitions) and V17 (squads, tactics, tables, transfers, finances and statistics). John has specific changes in mind and will give them as this checkpoint approaches. The plan for it: a short written list of each agreed change with a mock-up where useful, approved before building; the screens built behind their own switch where possible; every UI suite kept, changed only where a screen genuinely changes, each change justified. No new management systems (the feature freeze).

## 9. Performance monitoring and regression safeguards through every checkpoint

* **Every checkpoint:** a full regression from a fresh copy of the final code and final tests (installed packages, both pages built), never single reruns in its place.
* **Integrity, every checkpoint:** the engine fingerprints (rules on and off) and the match records unchanged; `test-presentation-only.js`, `test-match-records.js`, the save and reload suites; the first half immutable; scene fingerprints with the checkpoint's switch off equal to the previous checkpoint's.
* **Performance, every checkpoint** (John: no significant problem introduced on the assumption Q-c will fix it): the baseline measures of section 3.5 against the Stage D closing build and the previous checkpoint, in the agreed conditions. Any change that costs more than about 5% of setup time, raises slow frames on the simulated phone, or adds memory is reported **before** going further, with its cost and the alternatives.
* **Football, every checkpoint:** the approved movement safeguards, the C1 and C2 movement and contact tests, the camera checks, the replay and Stage D tests.
* **Thresholds:** none relaxed. The 400 ms and phone 1% exceptions stay explicitly open until they pass on the agreed conditions; the intermittent test stays in the testing backlog until Q-a has established its cause and made it reliable. Nothing is described as resolved because it passed on a run.

## 10. Q-c: performance optimisation (after Q-b is approved)

**Targets:** viewer setup towards 300 ms, 250 ms as a stretch, on the agreed benchmark; the 400 ms and phone 1% lines unchanged. **Final acceptance criteria are proposed at the start of Q-c**, from the finished game's baseline (for example: setup median and slowest tenth on the reference machine; tap to first frame for each half on the simulated phone and on the Galaxy; slow frames under 1% on both; no single frame over an agreed length outside a cut; memory ceilings; week processing and saving times).

**The work, in the order expected to pay most:**

1. Not rebuilding the first half when only the second is watched (the largest known cost, S-d).
2. Scene preparation and caching: build ahead while the matchday screen is shown, keep finished work for the half-time and full-time screens, and reuse the camera's plans.
3. Fewer allocations and shorter clean-up pauses in the scene and the timeline (the hold at the start of the first half and after the second-half restart, S-d).
4. Freezes and noticeable delays (V14's performance part), found with the largest-frame measure.
5. Phone frame pacing.
6. Artwork memory (the Blender sheets at three sizes).
7. Match setup, menus and the week (the rules-on week, saving and loading).
8. Real-device measurements throughout.

Each change is measured alone and must not cost football intelligence, picture quality, animation integrity, gameplay or saved-game integrity: the scene fingerprints prove the pictures are unchanged where they should be.

## 11. Q-d: final acceptance and release-candidate testing

**Proposed acceptance criteria** (to be confirmed with John at the start of Q-d):

* **Long careers:** at least three careers of twenty seasons each (rules on and off) without an error, a stuck state or an impossible value (money, ages, skills, squads, contracts); league balance within the ranges the balance work set.
* **Every competition:** league, cups and every European competition played through over several seasons, with extra time, penalties and the season's turn, and every match viewable afterwards (Q8).
* **Hot-seat:** two to four managers over several seasons, saving and loading between turns.
* **Saving, loading and migration:** saves from 1.7.0 and every 1.8.0 build carry on; saves at every point (including half-time) load and continue exactly; no viewer setting in a save.
* **Offline:** the installed game starts and plays a season with no connection; the service worker updates cleanly from the previous version.
* **Devices:** the agreed performance criteria met on John's Galaxy and on a desktop, and on the simulated phone.
* **The release-equivalent configuration:** a separate test build with every approved feature on, including the substitution rules, put through the same criteria, without changing the standard game or production settings (which change only on John's approval).
* **John's own playtesting,** with a short form for what he finds; every release-blocking item resolved; a final full regression on the release candidate.

## 12. Dependencies

* Q-a before everything: Q8 and the baseline are needed by every later checkpoint; the test's reliability by every regression.
* Q-b1 before Q-b2: passages are drawn with the movement rules.
* Q-b2 before Q-b3's highlight priority (the picker is reworked in Q-b2); Q-b3's measurement can start during Q-b2.
* Q-b2 before Q-b4's V10 and V19 cuts (the camera follows what the passages show).
* Q-b5 is independent of the match picture and can move to fit John's list.
* Q-c after all of Q-b is approved. Q-d after Q-c.

## 13. Where John's input or approval is needed

1. This plan (nothing starts before).
2. Q-a: the triage's findings and the benchmark conditions; anything found that affects real outcomes.
3. Q-b1: the agreed measure of "wrong facing"; visual approval.
4. Q-b2: the passage proposal (before building), the treatment of routine bookings, which offsides deserve a highlight; visual approval of before-and-after highlights.
5. Q-b3: the measured frequencies and the proposed new ones (before tuning).
6. Q-b4: the linesman and substitution cuts (visual); a decision on V18.
7. Q-b5: John's screen changes, then visual approval.
8. Q-c: the final performance acceptance criteria.
9. Q-d: the acceptance criteria, his playtesting and final acceptance.

## 14. The order of work, once approved

1. Q-a (stops for review).
2. Q-b1, Q-b2, Q-b3, Q-b4, Q-b5 (each stops for review; Q-b5 when John's list is ready).
3. Q-c (stops for review).
4. Q-d (stops for final acceptance).
5. Then Milestone 5 (commercial release preparation) and Milestone 6 (marketing and launch).

## John's message of 11 December 2026, 09:29 (D-c approved; Stage D to close; the Stage Q plan), in his words

> Thanks for completing D-c and providing the checkpoint report, final Stage D report and updated backlog.
>
> I'm happy with the overall functionality delivered during Stage D and the completion of our previously agreed matchday development scope.
>
> We're now at the point where I want to introduce our functional feature freeze and concentrate on improving the quality of the existing game before commercial release.
>
> ### 1. D-c: Decisions and approval
>
> I'm happy to approve D-c, subject to the following small closeout correction.
>
> **Duplicate fade**
>
> Please remove the additional fade introduced at D-c, retaining the existing fade between highlights.
>
> There is no benefit in duplicating it.
>
> Please implement this as a separate closeout commit, preserve `dcfd264` as the original D-c checkpoint and rerun the relevant match screen, playback, replay and regression tests.
>
> **Camera**
>
> I'm happy to retain the adopted camera approach A.
>
> The desktop camera exception is now resolved without relaxing the original threshold, and the decisive moments of shots remain visible.
>
> Please retain approach B as an option for the Stage Q artwork and camera review, rather than implementing additional stadium artwork now.
>
> **Goal replays**
>
> I'm happy with the current replay duration, functionality and controls.
>
> Please retain replays enabled by default for now, with the existing ability to skip or disable them.
>
> I'm also happy with the placement of the replay switch on mobile.
>
> We will review the overall viewing duration, replay settings and highlight quality together during Stage Q.
>
> **Offside and substitution framing**
>
> Please retain these issues in the Stage Q backlog.
>
> Rather than necessarily widening the camera to include everyone, I'd like to consider whether a short, deliberate camera cut to the relevant participant would provide a clearer and more engaging experience.
>
> In particular, when a goal is disallowed for offside, briefly showing the linesman with his flag clearly raised may be more effective than attempting to include both him and the attacking player in the same picture.
>
> **Movement and D-b closeout**
>
> I'm satisfied with the adopted movement safeguards, the second yellow card presentation, the appeal consultations and the timing of goals confirmed following a consultation.
>
> Please retain the existing safeguards and official match-record integrity.
>
> ### 2. Stage D: Formal closeout
>
> Following the duplicate fade correction and successful verification, please formally close Stage D.
>
> Please preserve all previous checkpoints and record the exact closing commit and build reference.
>
> Please update the roadmap, handover documentation, README, final Stage D report and relevant backlogs.
>
> Please also refresh the project copies of the Stage D plan, D-b report and testing backlog so that they correspond with the repository versions.
>
> The mobile performance exception, setup-time exception and intermittent UI test must remain explicitly documented.
>
> I don't want any of those issues described as resolved simply because they have passed on previous runs.
>
> ### 3. Stage Q: Revised implementation order
>
> I've been playing the game and collecting observations that I want addressed during our final visual and interface review.
>
> I've also reconsidered the order in which we should approach optimisation.
>
> Some of the visual changes may affect graphics, animation behaviour, camera logic, highlight selection or scene construction.
>
> It therefore makes more sense to optimise after we have finalised those changes.
>
> I'd like Stage Q divided into four checkpoints:
>
> **Q-a: Technical reliability**
>
> - Resolve release-blocking technical defects.
> - Investigate and correct the historical match viewer failure, Q8.
> - Investigate intermittent regression failures.
> - Establish a reliable technical and performance baseline.
> - Verify that the underlying game state, match records and saved games remain correct.
>
> **Q-b: Visual and interface polish**
>
> - Address the consolidated visual backlog below.
> - Improve football movement, natural player behaviour and highlight quality.
> - Improve how individual football actions are connected.
> - Review the frequency and presentation of spectacular football moments.
> - Review the stadium, artwork and camera where necessary.
> - Implement the management screen and interface changes that we subsequently agree.
>
> **Q-c: Performance optimisation**
>
> - Optimise the completed visual and functional implementation.
> - Improve animation setup times, mobile performance and frame pacing.
> - Reduce memory consumption and unnecessary work.
> - Investigate caching, loading delays and occasional freezing.
> - Improve half-time transitions, saved-game responsiveness and menu performance.
>
> **Q-d: Final acceptance and release-candidate testing**
>
> - Extended career and multi-season playtesting.
> - Multiple competitions and season transitions.
> - Hot-seat multiplayer.
> - Saved-game integrity and migration.
> - Offline functionality.
> - Testing on actual mobile and desktop devices.
> - Final regression and commercial release-candidate acceptance.
>
> Please prepare a detailed implementation plan based on this revised order.
>
> ### 4. Q-a: Technical reliability requirements
>
> Q8 remains a release-blocking issue.
>
> The match viewer must be capable of reconstructing a match from its own historical player information rather than relying on players still being present in the current game database.
>
> Please retain and use the exact reproduction script.
>
> I'd also like the intermittent `test-subs-ui.js` failure properly investigated during Q-a.
>
> The fact that D-c passed 12 of 16 reruns, compared with D-b passing 9 of 9, warrants further investigation.
>
> Please establish whether this is simply a test reading the screen too early or whether there is an actual rendering, responsiveness or navigation problem.
>
> I would prefer the test to wait for the expected screen state rather than relying on an arbitrary fixed delay.
>
> Please do not weaken the test or simply increase its waiting time without establishing the underlying cause.
>
> Please also identify whether any other outstanding issues could affect actual results, statistics, finances, saved games or progression.
>
> In particular, establish whether Q1 is purely a visual inconsistency. If the underlying scoring record is wrong, it belongs in Q-a rather than Q-b.
>
> ### 5. Q-b: My visual and interface backlog
>
> I've identified the following issues whilst playing the game. Please incorporate these into a dedicated visual and interface backlog, retaining the reference numbers.
>
> **Player movement and football intelligence**
>
> - **V01:** Sometimes players are moving but facing the wrong direction. Review facing, turning and animation selection.
> - **V02:** Players still occasionally slide across the screen when carrying the ball rather than running naturally.
> - **V03:** Sometimes a player in possession stops doing anything whilst another player runs into position to receive the ball. This does not look natural. Review the player's movement, shielding, turning and interaction with his teammates.
>
> **Highlight quality and football sequences**
>
> - **V04:** Sometimes a match highlight doesn't show anything particularly interesting. Review how highlights are selected and prioritised.
> - **V05:** It appears that too many routine fouls are shown, even when they occur near the halfway line and don't lead to anything meaningful. Routine fouls should not automatically warrant a highlight.
> - **V06:** Some offside clips show nothing entertaining. I'd prefer to see meaningful attacking situations, players through on goal, disallowed goals or genuinely interesting offside traps.
> - **V07:** It sometimes feels as though we're trying to showcase all our animations individually rather than connecting them into realistic passages of football.
> - **V08:** Spectacular moments such as bicycle kicks, overhead kicks, volleys and diving headers don't appear often enough during normal play.
>
> **Goals, officiating and football authenticity**
>
> - **V09:** Sometimes it appears that a player scores a goal but no goal is awarded. This is the existing Q1 issue.
> - **V10:** Sometimes a player scores what appears to be a goal, but I don't immediately realise it has been disallowed for offside. Consider clearer camera framing of the linesman and his raised flag, alongside the referee, commentary and NO GOAL message.
> - **V11:** Sometimes a player concedes a corner from near his own halfway line. This is the existing Q2 issue.
> - **V12:** Investigate the potential unflagged offsides in open play, Q9. Distinguish between the player's position when the ball is played and when he receives it.
> - **V13:** Review the linesman's flagpole visibility at smaller picture sizes, Q10.
>
> **Performance and visual continuity**
>
> - **V14:** Sometimes the game appears to freeze or hesitate slightly. Please distinguish between performance-related freezes and players appearing stationary because of the underlying football sequence. Cross-reference this with Q-c.
>
> **Management screens and interface**
>
> - **V15:** Review the half-time management interface.
> - **V16:** Review the matchday interface, viewing options, navigation and transitions.
> - **V17:** Review the overall management screens, including squads, tactics, tables, transfers, finances and statistics.
>
> I have specific screen changes in mind and will provide these as we approach the relevant Q-b checkpoint.
>
> **Additional camera and artwork items from D-c**
>
> - **V18:** Investigate whether extending the stadium artwork would allow us to adopt camera approach B without exposing the dark backdrop, Q11. This is an option to assess, not an instruction to create new artwork.
> - **V19:** Improve the presentation of substitutions on mobile where practical, so the player coming off and the substitute entering the pitch are clearly identifiable without unnecessary wide zoom-outs, Q12.
>
> Please retain the existing technical backlog and cross-reference overlapping items rather than duplicating investigations.
>
> ### 6. Q-b: Connecting football actions into realistic sequences
>
> This is one of the most important improvements I'd like us to investigate.
>
> We've spent considerable time developing individual animations and football actions. However, the game occasionally feels as though it is presenting those individual actions in isolation.
>
> I'd like to see more complete passages of football.
>
> For example:
>
> - A player dribbles towards the penalty area, is fouled, and the resulting direct free kick produces a goal, save, shot against the wall or another appropriate outcome.
> - A throw-in leads to a cross, followed by a header or volley.
> - A midfielder wins the ball, starts a counterattack and plays a forward through on goal.
> - A player beats his defender, delivers a cross and creates a diving header.
> - A goalkeeper parries a shot, followed by a rebound or defensive clearance.
> - A striker breaks through the defensive line, scores and the goal is subsequently disallowed for offside.
>
> I want the football to feel like a connected sequence of events rather than a collection of separate animations.
>
> Please also review players returning to their positions following all types of stoppages, not just consultations and confrontations.
>
> I'd prefer to achieve this by making better use of our existing animation library and recorded football events rather than developing a substantial number of new animations.
>
> Please investigate the architecture of our current highlight selection and sequence construction, identify what can be improved within the existing implementation and propose a contained approach.
>
> All sequences must remain consistent with the authoritative match record.
>
> There must be no additional goals, shots, assists, cards, injuries or other official events introduced simply to make the pictures more entertaining.
>
> ### 7. Q-b: Spectacular football moments
>
> I appreciate that we deliberately made some football techniques rare during Stage C2.
>
> However, having played the game more extensively, I think some of these techniques are now too infrequent.
>
> I don't want bicycle kicks, volleys or diving headers flooding every match.
>
> Equally, I don't want to play an entire season and see only one bicycle kick or three diving headers.
>
> Please measure the frequency of:
>
> - Bicycle kicks.
> - Overhead kicks.
> - Diving headers.
> - Volleys.
> - Other existing spectacular finishes.
>
> Please distinguish between attempts, goals, saves, misses and the number of these incidents actually shown in highlights.
>
> I'd particularly like the measurements to reflect the experience of managing one club over a full season, rather than relying exclusively on aggregate statistics from thousands of matches.
>
> Please investigate whether suitable opportunities are currently being presented using ordinary shooting or heading animations and whether spectacular attempts are receiving sufficient priority in the highlight selection process.
>
> A spectacular attempt doesn't have to result in a goal to be entertaining.
>
> I would be happy to consider increasing the frequency of these techniques where the football circumstances genuinely justify them.
>
> Please present the existing measurements and proposed frequency adjustments for approval before tuning them.
>
> I don't want to alter the underlying match outcomes or artificially manufacture additional goals.
>
> ### 8. Q-b: Scope and performance safeguards
>
> Although dedicated optimisation will follow visual polish, please continue measuring performance throughout Q-b.
>
> I don't want us to introduce a significant performance problem on the assumption that it will automatically be resolved later.
>
> Where a proposed visual improvement carries a substantial technical or performance cost, please identify that before proceeding.
>
> I would also like Q-b broken into manageable review checkpoints, potentially separating:
>
> - Football movement and natural player behaviour.
> - Highlight selection and connected football sequences.
> - Spectacular moments and frequency adjustments.
> - Camera and artwork.
> - Management screens and interface polish.
>
> Please propose the most appropriate structure based on the implementation complexity.
>
> This remains a feature freeze. The aim is to improve the existing football and management experience, not introduce new management systems or reopen the established match engine.
>
> ### 9. Q-c: Optimisation
>
> Once Q-b is complete and the visuals and interface are approved, I'd like us to undertake a proper optimisation exercise.
>
> Our provisional target remains animation setup times towards 300 ms, with 250 ms as a stretch target.
>
> Please establish comparable benchmark conditions and propose the final performance acceptance criteria based on the completed game.
>
> The existing 400 ms and mobile 1% slow-frame thresholds remain unchanged.
>
> I'd like the optimisation work to include:
>
> - Avoiding unnecessary reconstruction of the first half when only the second half is watched.
> - Investigating scene preparation and caching.
> - Reducing unnecessary memory allocation and clean-up pauses.
> - Eliminating freezing and noticeable delays.
> - Improving mobile frame pacing.
> - Reviewing artwork memory consumption.
> - Improving match setup, menu responsiveness and week processing.
> - Measuring performance on actual devices as well as simulated phones.
>
> Performance improvements must not come at the expense of football intelligence, graphical quality, animation integrity, gameplay functionality or saved-game integrity.
>
> ### 10. Q-d: Final acceptance
>
> Once technical reliability, visual polish and optimisation are complete, I'd like to undertake a final, extensive playtesting exercise.
>
> Please propose acceptance criteria covering long careers, multiple seasons, every competition, hot-seat multiplayer, saving and loading, offline functionality, migration from earlier versions and actual device performance.
>
> Please include testing of a release-equivalent configuration with all approved functionality, including substitutions, enabled in a separate test build.
>
> The standard game and production settings must not be changed without my approval.
>
> All release-blocking issues must be resolved before commercial release.
>
> ### 11. Stage Q: Plan only
>
> Please complete the approved D-c fade correction, formally close Stage D and prepare the detailed Stage Q implementation plan.
>
> I'd like the plan to include:
>
> - Proposed checkpoints and their scope.
> - The complete technical and visual backlogs.
> - Dependencies between the different areas.
> - Proposed solutions and acceptance criteria.
> - Areas requiring my input or visual approval.
> - Performance monitoring and regression safeguards.
> - Relative implementation complexity.
>
> Please distinguish between essential release requirements, desirable visual improvements and optional refinements.
>
> **No Stage Q implementation is authorised until I've reviewed and approved the plan.**
>
> ### 12. Remaining roadmap and production controls
>
> Our agreed remaining development order is:
>
> 1. Formally close Stage D.
> 2. Q-a: Technical reliability.
> 3. Q-b: Visual and interface polish.
> 4. Q-c: Performance optimisation.
> 5. Q-d: Final acceptance and release-candidate testing.
> 6. Milestone 5: Commercial release preparation.
> 7. Milestone 6: Marketing and commercial launch.
>
> The functional feature freeze begins following the formal Stage D closeout.
>
> S3 remains deferred.
>
> The substitution rules remain switched off in the standard game and enabled in the separate development preview.
>
> Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> There is no need to produce video recordings.
>
> Please complete the D-c closeout and prepare the detailed Stage Q plan for my review.

## John's message of 11 December 2026, 11:27 (Stage D accepted; the plan approved with clarifications; Q-a authorised), in his words

> Thanks for completing the Stage D closeout and preparing the detailed Stage Q implementation plan.
>
> I'm satisfied with the removal of the duplicate fade, the regression results and the updated documentation.
>
> I formally accept Stage D as complete at commit `7099096`, build `1.8.0-matchday4c1`.
>
> The functional feature freeze is now in force.
>
> I've reviewed the Stage Q plan and the consolidated technical, visual and interface backlogs.
>
> **I approve the Stage Q plan, subject to the following clarifications, and authorise Q-a to begin.**
>
> ### 1. Stage Q structure: Approved
>
> I'm happy with the revised implementation order:
>
> - Q-a: Technical reliability.
> - Q-b: Visual and interface polish.
> - Q-c: Performance optimisation.
> - Q-d: Final acceptance and release-candidate testing.
>
> I'm also happy with the five proposed Q-b checkpoints:
>
> - Q-b1: Football movement and natural player behaviour.
> - Q-b2: Highlight selection and connected passages of football.
> - Q-b3: Spectacular moments.
> - Q-b4: Camera and artwork.
> - Q-b5: Management screens and interface.
>
> Please retain separate review and approval checkpoints.
>
> I agree that the management screen work can be moved within Q-b if appropriate, depending on when I provide my specific requirements.
>
> Please retain all V01–V19 references and the corresponding technical backlog references.
>
> ### 2. Routine bookings: Approved
>
> I'm happy for routine bookings to be shown briefly rather than opening a full eleven-second highlight.
>
> I'd suggest approximately two to four seconds as a starting point, provided the manager can clearly identify the player receiving the booking.
>
> Please retain the card animation, player name, appropriate commentary and match log entry.
>
> The information must remain clear because bookings may influence subsequent substitutions and tactical decisions.
>
> Routine fouls without a booking should not normally warrant a highlight unless they form part of a meaningful passage of football.
>
> Please retain the full presentation of penalties, dismissals, second yellows, significant confrontations and dangerous free kicks.
>
> ### 3. Highlight selection and connected passages
>
> I'm happy with the proposed direction of scoring complete passages of football rather than individual animations.
>
> This is one of the most important parts of our visual improvement work.
>
> However, I would challenge giving a passage additional credit simply because it lasts longer.
>
> A quick counterattack involving three passes can be much more entertaining than a prolonged attack involving ten.
>
> I'd prefer the selection criteria to reward:
>
> - Meaningful progression of play.
> - Anticipation and attacking danger.
> - Good football actions within the sequence.
> - The quality and significance of the eventual outcome.
> - The importance of the moment within the match.
>
> Please retain sufficient variety without allowing the selection system to prioritise showcasing different animations over entertaining football.
>
> I also don't want to force a minimum number of optional highlights into every match.
>
> A quiet 0–0 draw should be allowed to have fewer highlights than an entertaining 3–2 match.
>
> I'd like us to review the overall viewing duration, including goal replays, alongside the new highlight selection system during Q-b2.
>
> The objective is to make the time spent watching the football worthwhile, rather than simply making matches longer or shorter.
>
> Please retain the proposed approval step before implementing Q-b2.
>
> ### 4. Q-b3: Spectacular moments
>
> I'm happy with the proposed measurement-first approach.
>
> Please measure the experience of managing individual clubs over complete seasons, including league and cup matches.
>
> Alongside the averages, I'd like to see:
>
> - The variation between clubs and seasons.
> - The number of seasons where particular techniques never appear.
> - Attempts, goals, saves, misses and blocks.
> - How many attempts actually appear in the highlights.
> - The opportunities that qualified for spectacular techniques but were presented as ordinary shots or headers.
> - The effect of the existing per-match caps.
>
> Please distinguish between the frequency of spectacular attempts and spectacular goals.
>
> I'm comfortable considering higher frequencies where the football circumstances genuinely justify them.
>
> Please present the measurements and proposed adjustments for my approval before making any changes.
>
> No underlying match outcomes or official statistics should change.
>
> ### 5. Q-a: Historical match viewer correction
>
> Please proceed with the proposed Q8 correction.
>
> The viewer should obtain the necessary historical player information from the match itself, rather than depending on those players still being present in the current player database.
>
> Please retain the exact reproduction script and test matches that contain players who have subsequently been released, transferred, retrained or retired.
>
> I'd also like the investigation to consider changes in player attributes, positions and shirt numbers after the match was played.
>
> Historical matches should reflect the relevant players and their information at the time of the match.
>
> Please pay particular attention to:
>
> - Compatibility with existing saved games.
> - Historical matches where some of the necessary information is no longer available.
> - Additional saved-game storage requirements over long careers.
> - Browser storage limits and our existing save safeguards.
> - First-half integrity and half-time reloads.
>
> Please use the smallest reliable amount of additional historical information required.
>
> Where older saves do not contain all the historical details, please explain the fallback behaviour and its limitations. The viewer must never fail simply because a player is no longer in the current database.
>
> Q8 remains release-blocking until it has been resolved and verified.
>
> ### 6. Q-a: Intermittent tests and technical reliability
>
> I'm happy with the proposed investigation into `test-subs-ui.js`.
>
> Please establish the actual cause rather than simply extending fixed waiting times.
>
> I approve the proposed acceptance criterion of at least 50 consecutive successful runs after the correction, with the original functional assertions retained.
>
> Please also test that the new waiting mechanism still fails appropriately if the expected screen never appears or displays incorrect information.
>
> Where a genuine interface or navigation defect is discovered, please correct the underlying issue.
>
> Please complete the technical triage of all existing backlogs.
>
> For Q1 / V09, I want to establish whether the apparent goals not awarded are caused by the match record or by the presentation.
>
> If the record is incorrect, please resolve it during Q-a.
>
> If it is purely a visual defect, I'm happy for the correction to take place during Q-b2.
>
> However, I consider Q1 an essential release requirement regardless of which part of the game causes it. A player must be able to trust what is shown on the pitch.
>
> Please distinguish between legitimate disallowed goals, shots hitting the side netting, saves, the ball passing behind the goal and the ball fully crossing the goal line between the posts and beneath the crossbar.
>
> ### 7. Balance backlog: Deferred
>
> I agree with your recommendation to defer both existing balance items:
>
> - Human-managed clubs developing players faster than computer-managed clubs.
> - The automatic placement of players in their retrained positions.
>
> Please retain both in the post-release balance backlog, together with the existing measurements and decisions.
>
> There is no need to reopen the gameplay balance or introduce further management functionality at this stage.
>
> If our final acceptance testing identifies a genuinely serious gameplay problem associated with either item, we can reconsider it separately.
>
> ### 8. Performance baseline
>
> I'm happy with the proposed benchmark conditions.
>
> Please establish a reliable baseline during Q-a, including:
>
> - Fixed matches and seeds.
> - Alternating measurements of the same builds under comparable conditions.
> - At least five runs for each comparison.
> - Median measurements and the variation between runs.
> - Machine calibration.
> - Setup times for whole matches and both halves.
> - Tap-to-first-picture times.
> - Frame pacing and the longest individual frame delays.
> - Memory usage.
> - Week processing.
> - Saving, loading and menu responsiveness.
>
> I'd also like to establish a baseline on my actual Galaxy during Q-a, using the proposed repeatable device testing protocol.
>
> This will allow us to compare the completed game against the current experience when we undertake optimisation during Q-c.
>
> Please retain the existing 400 ms setup threshold and 1% mobile slow-frame threshold.
>
> Our provisional optimisation target remains towards 300 ms, with 250 ms as a stretch target.
>
> I'm happy to agree the final detailed performance acceptance criteria at the start of Q-c, once the visual and interface changes are complete.
>
> No dedicated optimisation is authorised during Q-a or Q-b unless a specific technical defect requires it.
>
> ### 9. Regression and integrity safeguards
>
> Please preserve all previous checkpoints and regression references.
>
> The existing match engine, gameplay balance, official results, statistics, finances and saved-game integrity must remain unchanged, except for any specifically identified and approved defect correction.
>
> Where additional historical information is stored as part of Q8, please distinguish the intentional new data from the existing game state when comparing fingerprints.
>
> Please also distinguish between the existing rules-off engine and the rules-on engine when testing deterministic save and reload behaviour.
>
> We must not inadvertently change legacy behaviour to satisfy a safeguard introduced specifically for the new engine.
>
> Please retain:
>
> - Immutable first-half records.
> - Player eligibility and contact safeguards.
> - The existing movement regression thresholds.
> - Replay integrity.
> - Camera safeguards.
> - Watched, skipped and unwatched match equivalence.
> - All existing save and migration safeguards.
>
> I noticed the plan refers to the 99.5% camera threshold at every screen size. Please retain and explicitly document the existing phone landscape exceptions rather than inadvertently treating them as resolved.
>
> They should be assessed during Q-b4.
>
> Please continue measuring performance throughout Q-b and report substantial costs before proceeding with further visual changes.
>
> ### 10. Q-d: Final acceptance
>
> I'm happy with the proposed final acceptance scope, including the twenty-season career simulations and testing across all competitions.
>
> Please ensure the final acceptance exercise includes actual gameplay and real-device testing, not just successful automated simulations.
>
> I'd also like us to retain maximum supported hot-seat multiplayer testing, long playing sessions and saved-game storage stress tests.
>
> Please retain the separate release-equivalent test build with all approved functionality enabled, including substitutions.
>
> The standard game and production configuration must remain unchanged until explicitly approved.
>
> We can agree the final acceptance criteria in more detail when we reach Q-d.
>
> ### 11. Q-a: Authorised to begin
>
> Please proceed with Q-a only.
>
> At the checkpoint, please provide:
>
> - The Q8 correction and its verification.
> - The intermittent UI test investigation and results.
> - The Q1 picture-versus-record investigation.
> - The completed backlog triage.
> - Any additional defects identified.
> - The repeatable technical and performance baseline.
> - The real-device testing protocol.
> - Full regression results.
> - The exact checkpoint commit and build reference.
>
> Please stop at the Q-a checkpoint for my review before beginning Q-b1.
>
> ### 12. Production controls
>
> Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.
>
> Nothing is to be merged into main, deployed or tagged without my explicit approval.
>
> The substitution rules remain switched off in the standard game and enabled in the separate development preview.
>
> S3 remains deferred.
>
> There is no need to produce video recordings.
>
> Please proceed with Q-a.
