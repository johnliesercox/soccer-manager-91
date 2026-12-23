# Stage Q, Q-d1 closeout: Q42 corrected (23 December 2026)

**For John's review and the formal closure of Q-d1.** Asked for on 23 December 2026 at 09:46 (`MATCHDAY-STAGE-Q-D1-REVIEW.md`).
Q-d2 has not started.

## 1. In short

* **Q42 is corrected.** Two human managers can no longer run one club. All 31 hot-seat careers were run again with their original
  seeds: 12 failed before, none does now.
* **Nothing else changed.** All 41 single-player careers, and all 19 hot-seat careers that never met the defect, are identical to
  before in every figure recorded.
* **Final build:** `1.8.0-matchday-qd1b`, tested commit `20ab39d`.
* **Regression:** 85 of 88 suites pass, with only the three accepted exceptions and their limits unchanged. One suite had to be run on its
  own to finish (section 8). Every matchday picture checked is identical to the reference.
* **Affected saves:** a shared club or a double offer can be found from the save. The corrected build handles double offers safely.
  A shared club needs a recovery proposal, for Q-d2 (section 5). Nothing in a customer's save is changed.
* **I overstated one part of Q42 yesterday.** I said a player could be sold twice. The engine allows it if called directly, but the
  screens prevent it, in 1.7.0 as well, so a customer could not have done it.
* **Q44 and Q45:** each has a small correction proposed, about 0.1 day (section 6). Neither has been made.

## 2. The correction

| Safeguard | What the game does now |
|---|---|
| Managers sacked together get different clubs | Each is offered the lowest computer club in Division 4, as before, passing over any club already offered to another manager, whichever week that offer was made |
| Taking an offer checks the club | If another manager has got there first, a sacked manager is told "Gillingham have appointed someone else. Scarborough will take you." and sees the new club before deciding. A job offer is withdrawn with the game's existing words |
| One job is never offered to two | The game picks the club exactly as before, and picks again only if another manager already holds an offer from it. If there is no other club, no offer is made |
| Last guard | The one function through which every change of club passes refuses a club that has another human manager |

An offer held by a manager who has left the game no longer counts.

**One change along the way.** My first version took already offered clubs off the list before the game picked one. That altered two
careers that had never met the defect. The version kept picks first and only looks again on a clash, so unaffected games stay exactly
as they were.

## 3. Results

**The careers** (`tools/reference/qd1/q42/`):

| | Before | After |
|---|---|---|
| Hot-seat careers with two managers at one club | 12 of 31 | **0 of 31** |
| Hot-seat careers without the clash, identical to before | | 19 of 19 |
| Single-player careers, identical to before | | 41 of 41 |
| Failed checks, all 72 careers | 12 careers | **none** |

The runner's check for two managers at one club stays permanently. It now also checks, every week, that no club is on offer to two
managers and that no club with a human manager is on offer to another.

**The long careers without the starting youth players** were added, since both of yesterday's had them: one single-player and one with
eight managers, 25 seasons each. Every check passed. They cost under half a minute.

**Player ownership and money:** in every career, every week, each player belonged to one club and one list, and each human club's
balance matched its statement to the pound. All five sets are included.

**Your list of tests** (`test-qd1.js`, part 7, 74 new checks, 143 in all; the last, the job taken before the sacking offer, was added after the regression and passes):

| Asked for | Covered by |
|---|---|
| Two, four and eight managers sacked together; during a season; at a season's end | All six combinations, each offered the lowest clubs in order |
| Job offers and sacking offers for the same club | Both orders of arrival, and offers made in different weeks |
| An offer no longer available | Both kinds, in the engine and on the screens |
| Saving and reloading with offers outstanding | All six combinations, and a game saved by the engine before the correction |
| Repeated acceptance | In the engine, and two quick taps on the screen |
| Ownership; no duplicated transfers or receipts | Twelve weeks of play after each of the six, selling players |
| Single-player equivalence | Three games of two seasons, with a change of club, the whole saved game identical to the engine before. One hot-seat game likewise |

Where a check looks for the defect, the engine before the correction is put through the same case and shows it. Seven deliberate
faults were also tried: six were caught at once. The seventh, an offer held by a manager who has left, showed one check was too
weak; it was made explicit and now catches it.

## 4. The points on Q36, the plan and the report

* **Q36:** `test-contracts.js` now verifies the completed weeks by the game's own calendar: a whole season of 42, one for every Play.
* **Reloading:** section 5.5 of the Q-d plan is restated as your four separate points, with the rule that reloading never alters
  anything already committed. Q-d2 is tested against it.
* **736 and 664:** there were two checks at a season's end. The first, that a loaded game is preserved, was made at all 736. The second,
  playing on two weeks from both copies, needs a next season, so it was made at every season end but the last of each of the 72
  careers: 736 less 72 is 664.
* **The first check is now stricter.** It had compared a game loaded once with the same game loaded twice, not with the original. It
  now compares every saved field with the original. At all 786 season ends (the 736 and the 50 added in section 3) nothing was lost or
  changed. Loading adds only blank defaults for the 64 overseas clubs, such as "no youth team".

## 5. Games already affected

Three kinds of harmed game were made with the engine before the correction, loaded into the corrected build and played on for up to
three seasons (`tools/qd1-affected-saves.js`, which changes nothing).

| In the save | Can it be found? | What the corrected build does |
|---|---|---|
| **One club offered to two managers** | Yes, exactly | Safe already. The first to accept gets it; the second is offered another club |
| **Two managers at one club** | Yes, exactly | Loads and plays on with no error, and ends when either leaves. Until then the club is paid season tickets twice and has two sponsors, one from each manager, and a crowd trouble fine can be charged twice |
| **A player in two squads** | Yes, exactly | **Can stop the game.** When he retires or leaves the game at a season's end, the other club still lists him and the week cannot be played. The engine before the correction stops in the same way: 12 of 30 such games within two seasons, on both |

The third should not exist in a customer's save, for the reason in section 1; no route to it was found through the screens. It is
worth detecting all the same, because the effect would be so severe.

**Can they be recovered safely?** I believe so, but it needs your agreement first. For the Q-d2 assessment I suggest considering:
* **A shared club:** tell both managers, and let one choose to take another club through the game's existing offer. No one is moved
  automatically, and money already paid stays.
* **A player in two squads:** his own record names his true club, so only the stale entry in the other squad would go. No player and
  no money would be touched.

No recovery has been built. I estimate about a quarter of a day if you want both, which I would confirm in Q-d2.

## 6. Q44 and Q45, assessed

**Q44, youth teams left behind.** I left three clubs with 8 to 10 youth players and came back six seasons later:
* every player was there at the same age and skill, and could be promoted normally;
* they aged and developed again from the next season, and the oldest left as usual;
* the club paid their ordinary youth wages (£40 a week each) throughout, so no money is wrong;
* nothing failed.

The unintended effect is a small advantage: prospects wait, frozen, for a manager who returns. **Proposed:** at a season's end, youth
players at a club with no human manager also grow a year older, and leave at the usual age. No development, no intake and no computer
youth system. About **0.1 day** with its tests. A frozen youth team in an existing save would simply begin to age. It is harmless to
leave as it is.

**Q45, bids for departed players.** Yes, one check settles it: when a bid is accepted, the player must exist, belong to the club and be
in its squad, or the bid is dropped with the existing "Offer gone." I tried it outside the repository: all 63 careers of the main, long
and stress sets were identical. About **0.1 day** with its tests. **I recommend this one:** it is tiny, and it closes the engine's only
known way to the twice sold player that can stop a game.

## 7. One small thing for your text review

**Q48:** the Sacked screen says the club offered is "bottom of Division 4". If a lower club has a human manager, or has been offered to
another, it is the next one up. This could already happen in hot-seat; it is a little more likely now. Not changed; kept for Q-d5.

## 8. Regression and integrity

**Full regression** of `20ab39d` (10:12 to 11:36, nothing else heavy running; `tools/reference/qd1/q42/regression.txt`): 88 suites. In
the run itself 84 passed. The four that did not:
* **the three accepted exceptions,** limits unchanged: Q25 on large desktop screens (3 of 2,950 frames), Q30 (153 frames against 150)
  and the setup stopwatch (443 ms against 400);
* **`test-qb5b.js`,** stopped by the machine for lack of memory while another suite ran beside it, as in one of yesterday's runs. It is
  not a failed check. Run alone on the same commit it passed all 254 checks, three times out of three.

**So 85 of 88 suites pass on this commit, but not all in one run.** The suite itself needs about 4.9 GB of the test machine's 8. From now
on the regression runner gives it the machine to itself. That change is to the runner only, and its first full use will be the next
regression.

**Pictures:** the scene fingerprint is identical in all 72 scenes, and the whole-frame checksums in all 48 frames, three runs of three.

All earlier reference builds, regression records and fault checks are kept.

## 9. What remains

| | Planned development | Defect allowance |
|---|---|---|
| Before Q42 | 5 days | 1.5 days |
| Q42 | | 0.25 day used |
| **Remaining** | **5 days** | **1.25 days** |
| If you approve Q45 | | 0.1 day |
| If you approve Q44 | | 0.1 day |

**Decisions for you:** the Q42 correction and the formal closure of Q-d1; Q45; Q44; and whether Q-d2 should bring you a recovery
proposal for affected saves.
