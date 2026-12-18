# Stage Q, Q-b5e: the approved gameplay and balance changes, checkpoint report

**APPROVED AND CLOSED BY JOHN, 18 December 2026, 17:06** (`MATCHDAY-STAGE-Q-B5E-APPROVAL.md`), at checkpoint `edd06fc`. Corrected at his request (section 6): the Fallen giant's restricted weeks fell from 23.8 to 0.2, not by half. **Before that: 18 December 2026. CHECKPOINT: completed, awaiting John's review and approval.** Built as approved on 18 December 2026 at 11:22
(`MATCHDAY-STAGE-Q-B5E-DECISIONS.md`, word for word) and as planned (`MATCHDAY-STAGE-Q-B5E-PLAN.md`). Build `1.8.0-matchday-qb5e`;
tested code `f5f84e3`; everything on `milestone-4-matchday`. Nothing merged, deployed or tagged; the substitution rules stay off in
the customer build. Q-b5f has not been started.

## 1. In short

* **All five rules are built as you approved them**, each behind its own switch and each in its own commit: the scout search
  (UI13 with Q33), the 400-entry ledger (UI17), ground safety (UI18), staff wages at the highest grade of the week (UI21 with
  Q32), the time-weighted youth coach (Option A of Y1), and two starting youth players (UI22, an option of game creation).
* **With the rules off, the game is the Q-b5d game exactly.** Five whole games (every kind of start, one to three managers, three
  seasons, with staff changes, searches and safety work) are identical to the Q-b5d engine in every field. The engine safeguard
  lists every Q-b5e change to the engine and nothing else.
* **The two exploits are closed.** The Excellent scout hired, used and dropped in a week now pays the week's £1,780 in Division 4,
  not £660. An Excellent youth coach for the final week only now gives the intake of no youth coach, not the full benefit.
* **Full regression:** 84 suites, 81 passed; only the three known exceptions, with all limits unchanged.
* **Balance:** the only clear differences are the ones the rules are for: much cheaper safety, far less crowd trouble, fewer
  fines and restricted weeks, a healthier Fallen giant, and the youth players' wages and places. League points, goals and the
  whole league's points are within what chance alone produces.
* **One finding while building changes your worked examples slightly (section 5.2):** a coach employed at any point in a week is
  paid for that week, so a dismissal counts from the next week. Excellent dismissed in week 39 gives 2.79 rather than 2.71; still
  +11 and the extra prospect.
* **Your question on the £80 for no youth coach** is answered in section 8: it is a side effect of the shared staff wage table,
  not a deliberate academy cost.

## 2. What was built, rule by rule

| Rule | Switch | Commit | What it does |
|---|---|---|---|
| UI13 with Q33, scout search | `CFG.QB5E.SEARCH` | `8e8644e` | Useless 5, Average 10, Good 20, Excellent every match at 40 a page. A Useless scout's five are fixed for the week (worked out from the game, season, week, club and player), so the same search, or one that leaves the same players fitting, gives the same five, after a reload too. No random number of the game's is drawn. The stored report keeps at most 40 names, so later pages go when the scout is downgraded. |
| UI17, the ledger | `CFG.QB5E.LEDGER` | `9d08f60` | 400 movements kept instead of 200. An older game whose record had reached 200 is marked once when first loaded, so its statement keeps saying earlier weeks are not on record, and why. |
| UI18, ground safety | `CFG.QB5E.SAFETY` | `ae4a974` | 15p a seat a point (from 40p), £5,000 least and rounding to £500 kept; starting safety 60 + 25 x prestige / 64, plus or minus 8 (the same random number drawn as before); Fallen giant 50. Existing games keep their safety and pay the new price. |
| UI21 with Q32, staff wages | `CFG.QB5E.STAFF_WEEK` | `1126f11` | Each role paid once a week at the highest grade employed during it. The Staff screen shows this week's committed wage and the ongoing wage, with your sentence. The forecast counts the committed wage for the week in hand. |
| UI21 with Q32, youth coach | `CFG.QB5E.YOUTH_COACH` | `a21194b` | The intake goes by the season's average grade, each week at the grade paid for: potential round(4 x G), an extra prospect at 1.5 or more. The record resets after the intake. Older games: the weeks already played are counted once, at the grade employed when first loaded. The record belongs to the club. |
| UI22, starting youth players | option `startYouth` of a new game | `c1f1b7c` | Two youth players at each human manager's club, made by the intake's own maker after every kind of start has set up its clubs (in Relegation scrap at the club taken over). The Youth screen says "Next intake: the end of this season." |

The Q-b5d compatibility setting: a page opened with `?rules=qb5d` plays every rule off and makes no starting youth players. The
older test settings `?rules=1.7` and `?rules=1.8` now do the same, since these rules came after them.

## 3. Your nine acceptance checks

| Check | Result |
|---|---|
| The staff wage and repeated search exploits closed | Staff: £1,780 charged, not £660 (and £660 with the switch off, so the check would notice). Search: ten searches of each of six briefs at each grade give one list, in three games; the same after a reload; a new five the next week. |
| Ground safety economics as agreed | 200 new games: every club's start is exactly the new rule plus the variation it had before. Medians D1 82, D2 75, D3 69, D4 63 (Division 4 from 52 to 74). Every Fallen giant at 50. Prices as planned (7,200 seats: +10 £11,000, +25 £27,000). With the same safety, 30 weeks with crowd trouble and fines are identical with the rule on and off. |
| Forecast and statement accurate under the new rules | With a change of scout in the middle of every week, the forecast's balance for the end of the week equals the game's to the pound in every clean week. The Q-b5b suite now runs twice, under the customer rules and under the Q-b5d rules: 254 checks pass, including reconciliation in every week of two seasons. The statement reconciles at 400 entries over three seasons. |
| Existing saves work | A game played under the Q-b5d rules and loaded now: safety unchanged; ledger marked if full; staff charged exactly as before; youth record filled once; no youth players added. Loading again changes nothing more. `save-compat` (saves from 1.4.0 onwards) passes. |
| New game creation across all starting scenarios | Five kinds of start, one to eight managers: exactly two youth players at each human club, none at computer clubs. Starting safety and the Fallen giant as above. |
| Hot-seat privacy and function | Each manager's staff note, youth record and starting youth players belong to his own club. One manager's Staff screen shows nothing of another's. |
| Save and reload cannot bypass the restrictions | The staff note, the youth record, the ledger mark and the "noticed this week" order are all in the saved game or worked out from it. Each is tested across a reload in the middle of a week. |
| Viewing options give identical outcomes | The Q-b5d suite (watched, text, text skipped, instant over fourteen weeks) runs under the customer rules, with the starting youth players, and passes. |
| No unrelated balance changes | Section 6. |

## 4. Expected changes, genuine regressions and different random numbers

The first full regression with the rules on (`61c1600`) had 19 suites fail beyond the three known exceptions. Each was looked at:

**A. Suites that hold the engine to older engines or to references recorded before Q-b5e (14 suites).** test-equivalence,
test-extra-time-goals, test-free-agent-counters, test-setpieces, test-subs-migrate, test-tactics, test-training,
test-retraining, test-match-records, test-history, test-incidents, test-subs-on, test-subs-off, test-subs-reload. These already
switch off earlier approved changes, such as the tactics, for the same reason. They now run with the Q-b5e rules off as well,
documented in each. That this is safe is proved separately: off, the engine is the Q-b5d engine in every field.

**B. The engine safeguard (test-presentation-only).** It gains a Q-b5e layer, as for Stages S, D and Q before. All 21 Q-b5e
changes to the engine are listed; taken out again, they leave the Q-b5d engine to the letter.

**C. Approved rules or different random numbers, in suites that run under the customer rules (3 suites).**
* **test-qb5b, two overdraft scenarios:**
  * The Skint club with a loan, on a different run of luck, is called in by the bank after week 30, not week 28. That is later
    than the conservative forecast said, which is the right direction.
  * The Fallen giant now starts at safety 50, is spared the fines and the restriction, and its forecast correctly says the limit
    is not expected to be reached.
  * Both are now checked against the forecast under the customer rules, and exactly as before under the Q-b5d rules.
* **test-qb5c:** its comparison with the previous build now runs under the Q-b5d rules, which is what the previous build plays.
* **test-tactics-ui:** the engine now reads three test settings from the address, not two; the page asks the engine whether to
  make the starting youth players.

Where a suite was switched to the Q-b5d rules, the important checks also run under the customer rules elsewhere:
* test-qb5b runs both ways;
* test-qb5d (all four viewing options) runs under the customer rules;
* test-qb5e and test-qb5e-ui hold each rule;
* the page suites (Squad, Market, saves, navigation and the rest) all run on the customer build.

**Genuine regressions: none found.**

**Different random numbers, explained:**
* The new starting safety changes when the game draws for crowd trouble. Two youth players train on the game's numbers every
  week. So from the first such moment a game unfolds differently, though no rule of play has changed.
* The training bench's quick run then missed one target by two points under the customer rules: the defenders' own group +8%
  against a quick target of +10%, which the Q-b5d rules met at exactly +10%.
* With four times the worlds, both rule sets meet every target (+20% and +19%). The quick miss was sampling, not a change to
  training (`tools/reference/qb5e-training-bench-customer.txt` and `-qb5d.txt`).

**Timing in the first regression:** setup 771 ms and test-style 28.2 ms against 25. Timed alone afterwards, test-style was
17.9 ms. Q-b5e changes no matchday code; see section 7 for the final regression's figures.

## 5. The time-weighted youth coach

### 5.1 In the game

Played as real seasons, 40 a case, Division 4, academy grade 1 (`tools/reference/qb5e-youth-coach-game.txt`):

| Case | G | Rule gives | Measured: prospects, average room | Youth coach wages |
|---|---:|---|---|---:|
| No youth coach | 0.00 | +0, no extra | 1.00, 14.6 | £3,360 |
| Excellent all season | 3.00 | +12, extra | 2.00, 26.4 | £50,400 |
| Average, Excellent from week 22 | 2.00 | +8, extra | 2.00, 22.4 | £30,450 |
| None, Excellent from week 22 | 1.50 | +6, extra | 2.00, 20.4 | £26,880 |
| Excellent, dismissed in week 39 | 2.79 | +11, extra | 2.00, 25.4 | £47,040 |
| Excellent, dismissed in week 36 | 2.57 | +10, extra | 2.00, 24.4 | £43,680 |
| One settled week without him (out in week 30, back in week 32) | 2.93 | +12, extra | 2.00, 26.4 | £49,280 |
| Excellent for the final week only | 0.07 | +0, no extra | 1.00, 14.6 | £4,480 |
| None, Good from 11, Excellent from 26, Average from 31 | 1.40 | +6, no extra | 1.00, 20.6 | £19,750 |
| Good, Excellent 13 to 34, with Excellent for a moment in week 6 | 2.57 | +10, extra | 2.00, 24.4 | £39,600 |

The engine suite also finds each case's points of potential exactly: over 14 seasons each, every prospect's room is the 8 to 18
draw plus the rule's figure plus the academy's.
* A youth coach unchanged all season gives the identical intake with the rule on and off, at every grade.
* An older game is filled once; loading it again, or hiring and loading again, never fills it again.
* A change of club takes over that club's record.

### 5.2 A finding: the week of a dismissal is paid, so it counts

Under the staff wage rule you approved, a coach employed at any point in a week is paid for that week. That includes the week
he is dismissed, so in the record that week counts at his grade, and a dismissal counts from the following week. The plan's
worked cases treated a dismissal as taking effect in the week it was made. Effects:
* **Dismissed in week 39:** G 2.79 rather than 2.71; still +11 and the extra prospect.
* **Several changes case:** G 1.40 and +6 rather than 1.36 and +5; still no extra prospect.
* **One week without him:** to have one settled week without a coach, he must be dismissed in week 30 and rehired in week 32
  (G 2.93, as in the plan). Dismissed and rehired within a single week, he is paid for both weeks and nothing is lost.
* **The final week only:** unchanged, the exploit is closed.

This is the same rule for every role, and the Staff screen shows it as it happens ("This week, committed").

### 5.3 On the screens

* **Youth screen:** "Youth coaching this season: 2.36 of 3, over 30 weeks". The figure is cut to two places and never rounded
  up, so 1.4976 shows 1.49 and cannot suggest the 1.5 has been reached.
* **Factual sentence:** under that line the screen says how the intake works. The Staff screen says it in brief. Neither advises
  whom to hire.

## 6. Balance comparison

`tools/qb5e-balance.js`: the same 40 games for each start, 3 seasons, one automated manager (picks the team each week, keeps
safety at 50 or more when he can afford it, changes nothing else).
* **Columns:** each rule set is compared with the Q-b5d rules on the same seeds. "Chance" is the same games under the Q-b5d rules
  with another run of luck: the size of difference random numbers alone produce.
* **Full tables:** `tools/reference/qb5e-balance.txt`.

| Over 3 seasons | Classic, Division 4: Q-b5d / customer rules | Fallen giant: Q-b5d / customer rules | Skint: Q-b5d / customer rules |
|---|---|---|---|
| League points a season | 42.8 / 42.7 (chance -0.4) | 42.0 / 44.1 (chance +0.5; at 120 games 43.2 / 44.0) | 42.9 / 43.3 (chance +0.4) |
| Starting safety | 51.7 / 64.6 | 40 / 50 | 51.7 / 64.6 |
| Spent on safety | £107,025 / £25,000 | £240,275 / £124,875 | £0 / £1,088 |
| Crowd trouble incidents | 0 / 0 | 2.3 / 0.3 | 2.9 / 0.5 |
| Fines | £0 / £0 | £23,650 / £2,613 | £19,013 / £2,738 |
| Weeks with capacity restricted | 0 / 0 | 23.8 / 0.2 | 29.9 / 1.3 |
| Safety at the end | 55 / 55 | 18 / 40 | 13 / 32 |
| Balance at the end | £260,990 / £371,329 | -£390,969 / -£210,812 | -£420,957 / -£396,233 |
| Share of games with a sacking | 0.00 / 0.03 | 0.78 / 0.55 | 1.00 / 0.97 |
| Youth wages paid | £882 / £10,458 | £1,680 / £9,702 | £1,932 / £10,836 |
| Former youth players in the first team at the end | 0.5 / 2.5 | 0.9 / 3.0 | 0.9 / 2.8 |
| Whole league: points a club | 40.82 / 40.79 | 40.84 / 40.80 | 40.83 / 40.76 |

What it shows:
* **Safety:** much cheaper to keep, and far less crowd trouble at clubs that start low or cannot pay.
* **Neglect still matters:** a Skint club that never pays for safety still falls from 64.6 to about 32 over three seasons, and
  has trouble and restrictions starting by the third. So keeping safety up is still a real decision.
* **The Fallen giant** is the club most helped: its weeks with capacity restricted fall from 23.8 to 0.2 over three seasons, and fewer of its games end in a sacking (78% to 55%). That is
  the 50 you chose.
* **The starting youth players** cost about £9,000 over three seasons. In this run, with a manager who never buys, they are
  promoted to make up the numbers when the squad runs short.
* **Unexpected at first:** with 40 games, the Fallen giant's points looked about 2 a season higher with the starting youth
  players. Run again with 120 games, it is +0.6, inside the chance column (`tools/reference/qb5e-balance-giant-120.txt`). That
  is chance, not a rule.
* **Nothing else moves:** league points, goals and the whole league's points do not move beyond chance.

## 7. Full regression

Run by `tools/run-regression.sh` on the tested code `f5f84e3`, with all seven prerequisites prepared and checked automatically
and nothing else running: **84 suites, 81 passed** (`tools/reference/qb5e-regression.txt`). Nothing failed outside the three known
exceptions, whose limits are unchanged:
* Q25 paint-ahead: 1 and 2 of 2,950 frames.
* Q30 camera: 153 frames against 150.
* Match setup: 812 ms against 400.

The setup figure was higher than at Q-b5d (430 ms), so I timed it alone afterwards, back to back on the same machine:
* this build: 623 and 652 ms;
* the Q-b5d build: 625 and 644 ms.

The two builds are the same; the machine is slower today. Q-b5e changes no matchday code. Every measurement is kept for the
controlled comparison in Q-c.

New suites in it:
* test-qb5e.js: 494 checks, the engine, every rule, part 0 the switched-off proof.
* test-qb5e-ui.js: 55 checks, the screens.

test-style 21.4 ms against its 25 ms limit (28.2 in the first, slower run; 17.9 alone).

## 8. Your question: the £80 a week for no youth coach

It is a consequence of the existing staff wage calculation, not a deliberate academy cost:
* **How the wage is worked out:** every role, the youth coach included, uses one wage table: £80, £250, £600, £1,200 a week in
  Division 4, scaled by division. The lowest entry is "Useless" for the coach, physio and scout. For the youth coach the same
  lowest entry is labelled "None" ("None. The youth team look after themselves.") but still charged at £80. It has been this way
  since 1.4.0.
* **Not changed:** as you said, no change is made to it now.
* **Related, for your text review in Q-d:** on the Staff screen the youth coach's heading says "Youth coach: Useless" while its
  button and description say None.

## 9. Storage and save compatibility

| Game | Saved game (JSON) | As stored (compressed) |
|---|---|---|
| One manager, 3 seasons, 200 to 400 movements | +10.0 KB (1.2%) | +1.3 KB (0.8%) |
| Eight managers, 3 seasons | +79.3 KB (6.9%) | +8.6 KB (3.4%) |

**In Chromium, the largest game:** an eight-manager game after three seasons, with 400 movements each.
* The game in progress and eight named saves were all kept: 2.24 million characters in storage.
* At least 2.5 million more characters were still accepted.
* The newest save read back identical. (`tools/reference/qb5e-save-size.txt`)

**Fields added to a saved game, written only while their rule is on:**
* `state.qb5e`: the one-time changes made;
* `club.ledgerCut`: an older record that lost movements;
* `club.staffPaid`: only in a week with a staff change;
* `club.youthRec`: the season's youth coaching, two numbers per club.

The save format version is unchanged; older saves load as before.

## 10. Deliverables

* Customer build, development build, rules-on preview (`1.8.0-matchday-qb5e`).
* `Q-b5e completed - before and after.html`: Staff, Youth, the scout search at Useless and Excellent with its pages, Ground, and
  the statement of an older save, before and after, at phone size.
* Youth coach results: `tools/reference/qb5e-youth-coach-game.txt`.
* Balance comparison: `tools/reference/qb5e-balance.txt` and `qb5e-balance-giant-120.txt`.
* Storage: `tools/reference/qb5e-save-size.txt`.
* Regression records: `tools/reference/qb5e-regression-first.txt` and `qb5e-regression.txt`.

## 11. Time and what is next

**Time:** within the 2.5 working days, including the half day for the existing suites.

**Next:**
* Q-b5f (documentation and the Q-b5 closeout), once you have reviewed and formally approved Q-b5e. How to Play and What's New
  will then describe the text match, the Pre-match screen and these rule changes.
* The correction to `test-contracts.js` remains before final acceptance.
* The Mixpanel review stays in Milestone 5.
