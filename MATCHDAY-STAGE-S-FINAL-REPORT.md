# Milestone 4, Stage S: final report (substitutions, injuries and the half-time team talk)

Prepared 8 December 2026 at the end of checkpoint S-d, for John's review. It brings together the four checkpoints of Stage S, authorised by John on 7 December 2026 (the plan, `MATCHDAY-STAGE-S-PLAN.md`) and reviewed one by one. Each checkpoint's own report has the detail.

**Stage S is formally approved and complete (John, 9 December 2026, 14:43): closed at commit `20a40d6`, build `1.8.0-matchday3r`.** `cc32e91` / `1.8.0-matchday3q` is kept as the original S-d checkpoint. John approved the functionality and S-d at 09:06 and the reload correction at 14:43. Before that: S-a, S-b and S-c approved and closed; S-d built for review (`MATCHDAY-STAGE-S-D.md`, build `1.8.0-matchday3q`). The substitution rules are switched off in the game and on only in the separate preview file. Nothing is merged, deployed or tagged. Stage D and Stage Q are not started.

## 1. What Stage S adds

* **A match played minute by minute** when the rules are on (S-a): two named substitutes and two changes in the match, extra time included; fatigue during the match; injuries and knocks during it; a side reduced to ten weaker for the rest of the match; planned changes at a minute or on a condition; injury and keeper cover; half-time changes of men, shape and match plan. Every number a match uses comes from that match's own key, so a decision cannot reach back into what has been played.
* **Computer managers who use the same tools** from the same information as a human, never the match ratings or anything still to come (S-b).
* **The balance settled** (S-b closeout): no late equaliser, match fatigue at 0.15. Goals 3.8% below today's, draws 22.5%, injuries level, sensible decisions worth +0.039 points a match against none.
* **The week in two steps** (S-c): every first half, the half-time decisions, then the second halves and everything after them, once. Saved games in format 5 at any point of the week; earlier saves upgraded with the rules from their next season, a checked copy kept first.
* **The screens** (S-c): the Substitutes card on the Squad screen, the half-time team talk with "Keep the team" in one tap, hot-seat behind pass screens with nothing of one manager's plans shown to another.
* **The match viewer, the reports and the statistics** (S-d): the first half watched before the team talk, the second half with the decisions in it, substitutions and injuries drawn and announced at their minute, nobody acting off the pitch, shape changes drawn, shoot-outs taken by the men on the pitch; the match report's substitutes, "not rated" under 20 minutes, starts and substitute appearances "23 (4)", individual clean sheets apart from the team's.

## 2. John's decisions (plan section 0.1, 7 December 2026, 17:22, and later)

1. Red cards weaken a side: yes.
2. Tactical changes at half-time: yes, shape and the match plan.
3. The half-time setting: every half-time by default, "Keep the team" in one tap, or only when needed, or never.
4. Planned changes may happen in extra time; no stop before extra time.
5. 20 minutes for a rating; 60 minutes without conceding while on for an individual clean sheet, apart from team clean sheets; every other statistic counts for any time on the pitch.
6. to 10. The computer managers' rules, the balance bands, the late equaliser (removed) and match fatigue (0.15), shared viewing with private decisions in multiplayer: as recorded in the plan and the S-b closeout.

## 3. What did not change

* **With the rules off the game is today's,** proven at every checkpoint: the three rules-off engine fingerprints (three games, three seasons, every week), the match records, and at S-d every match drawn exactly as at S-c, every quarter second.
* **The presentation only reflects the engine.** Nothing in the viewer decides a result; the presentation-only safeguard lists every engine change Stage S made outside its own blocks (30) and checks that taking them out leaves the old engine to the letter.

## 4. Tests

Stage S added `test-subs-off`, `test-subs-engine`, `test-subs-ai`, `test-subs-on`, `test-subs-save`, `test-subs-migrate`, `test-subs-ui` and `test-subs-viewer`, with the fingerprint tools and references in `tools/` and `tools/reference/`. Every change to an existing test is recorded in the checkpoint report that made it, with its reason. The full regression at S-d: 58 of 59 suites pass, the one failure being the known desktop camera exception for Stage D (`MATCHDAY-STAGE-S-D.md`, section 7).

## 5. Performance

* **Tests added after S-d:** `test-subs-reload.js` (the reload correction); the two preview suites build the preview themselves. The regression references: the rules-off engine fingerprints, the rules-on S-c and S-d references (`tools/reference/subs-on-fingerprint-3p.json` and `subs-on-fingerprint.json`, with `subs-on-fingerprint-3p-norecords.json`), and the rules-off scene reference from S-c (`scene-subs-off-3p.json`).
* **Engine:** a week with the rules on takes about 95 to 115 ms on the test machine (rules off 8 to 14 ms); a week with a European round about 160 to 180 ms.
* **Saved game:** about 150 KB packed at half-time.
* **Viewer:** the first half sets up in about 0.24 s on the test machine, the whole match for the second half in about 0.5 s (rules off, the same run: 0.42 s).
* **Phone stand-in:** frame pacing within the limit in both halves (0.1% to 0.6% of frames slower than 30 a second). A short hold at the start of each half's viewing is open for John's decision (`MATCHDAY-STAGE-S-D.md`, section 9.3).

## 6. Outstanding, and what switching the rules on would need

* **Open:** the hold at the start of a half (deferred to Stage Q by John on 9 December); the desktop camera exception (Stage D); the `test-phase25.js` stopwatch (Stage Q, Q5); one intermittent UI check to watch (testing backlog).
* **The reload point (Q7): resolved.** Explained and corrected after S-d (`MATCHDAY-STAGE-S-D-RELOAD.md`, build `1.8.0-matchday3r`), approved by John on 9 December at 14:43. A game with the rules on keeps its own random numbers, so saving and reloading changes no crowd, money, cup draw or later weekly event when the decisions are the same (`test-subs-reload.js`). The accepted limitation: a different action moves the later luck on.
* **Switching the rules on in the game** is not authorised and is not done. It would need John's approval, then: `CFG.SUBS.on` set in the game, the preview's own save keys and switches retired, a release build and its notes, and the usual merge, deploy and tag steps, each with his approval.
