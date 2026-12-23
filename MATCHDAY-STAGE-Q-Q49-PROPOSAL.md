# Stage Q, Q49: repairing saved games already harmed by Q42 (proposal, 23 December 2026)

**For John's separate decision.** He asked for the proposal and the assessment only (`MATCHDAY-STAGE-Q-D1-APPROVAL.md`, 23 December
2026, 12:08). **Nothing here is in the game.** No saved game has been changed.

## 1. In short

* **Two managers at one club can be put right safely**, with their agreement, using the step the game already has for a manager
  changing club. I tried it outside the game on 120 harmed games. Left alone, all 120 went on entering some of the club's money
  twice. After the move, none did, every career record was kept, and all 120 played on for three seasons without an error.
* **A player in two squads can be put right by removing the stale entry**, where his ownership record is clear. I tried it on 30
  harmed games. Left alone, 16 of the 30 stopped at a season's end in this run (12 in the Q-d1 run). After the repair, none did.
  I still know of no way a customer can reach this state through the screens.
* **Anything unclear is left alone.** The player is told, and the game is not altered.
* **Confirmed estimate: 0.4 day.** That is 0.3 for two managers at one club and 0.1 for the player in two squads. My earlier
  figure was about 0.25, so this is more than I told him. The difference is the screens and the tests of an interrupted repair.
* **Three decisions for him are in section 9.**

## 2. When it runs

The game looks for the damage each time a saved game is opened: the game in progress on Continue, a named save on Load, and a game
from a file. Looking only reads. If nothing is found, the game opens exactly as today and not one character of it is different.

| What is found | What happens |
|---|---|
| Nothing | The game opens as today |
| Two or more managers at one club | Section 3 |
| A player listed in a squad that does not own him, ownership clear | Section 4 |
| One club offered to two managers | Nothing. The corrected build already handles it: the first to accept has it, the other is offered another club |
| Anything else, or anything unclear | Section 5: explained, not repaired |

If a game has both kinds of damage, the squad entries are put right first, then the managers.

## 3. Two managers at one club

**How they are identified.** Two or more managers who are still playing have the same club in the saved game. There is nothing to
interpret: it is one field for each manager.

**What the players see.** A screen before the week begins, addressed to everyone, since they share the phone:

> **Two managers, one club**
> A fault in an earlier version of the game put Ann and Bob both in charge of Walsall. It has been corrected, but this saved game
> still has it. While it lasts, some of the club's money is counted twice.
>
> One of you can stay at Walsall and the other can take a new club. You decide who. Nothing changes until you both agree.
>
> [Ann stays, Bob takes a new club]  [Bob stays, Ann takes a new club]  [Not now]

**How they decide who stays.** They choose. The game makes no suggestion and picks nobody.

**How the other receives a new club.** Through the offer the game already makes to a manager without a club: the lowest club in
Division 4 with no human manager and not already offered to anybody. He is not sacked and his record does not say so.

> **Bob: a new club**
> Rochdale would like you as their manager. Division 4, 15th. Bank balance £41,000.
> Your career record comes with you. Walsall stays as it is, with Ann in charge.
>
> [Accept]  [Go back]

* **Accept** is the agreement. Only then is anything changed.
* **Go back** and **Not now** change nothing. The game can be played as it is, and the question is asked again next time it is opened.
* With three managers at one club, the same is done once for each who leaves.

**What is kept.**

| | What happens |
|---|---|
| Both career records | Kept in full: points, trophies, titles, clubs. Only the leaver's current club changes. Checked in all 120 trial games |
| Walsall's bank balance and its record of money movements | Not touched. Past double payments are neither taken back nor repaid |
| Player contracts, the youth team, building work, staff | They belong to the club and stay with it |
| The staying manager's sponsor, season tickets, loan, bids and transfer list | Kept |
| The leaver's sponsor and season ticket arrangement at Walsall | Ends, as whenever a manager changes club. The money already received stays at Walsall. He chooses a sponsor at his new club at the next pre-season |
| The leaver's bank loan | **Decision 2.** The game's existing rule is that a manager's loan is cleared when he changes club |

**How future double income is prevented.** The doubling happens because the game settles sponsors, season tickets and some fines once
for each manager at the club. With one manager there is only one of each. In the trial, 120 of 120 games had double entries over the
next three seasons when left alone, and 0 of 120 after the move.

One small change to the existing step is needed: when a manager leaves, it takes the club's players off the transfer list. Here the
other manager is staying, so his listed players must stay listed.

## 4. A player in two squads

**What is removed.** Each player has one ownership record, naming his club. If the club it names has him in its squad exactly once,
that is his club. Any other squad entry for him is stale and is removed. The player, his ownership record, contract, statistics and
history are not changed, and no money moves.

> **A squad list put right**
> A fault in an earlier version left Kevin Hill listed at two clubs. He belongs to Rochdale, and has been taken off Walsall's list.
> Nothing else has changed. A copy of the game as it was is in Saved games.

This is asked first, like the other: **[Put it right] [Not now]**. If he was in the affected manager's chosen team, the team needs
picking again, and the message says so.

**When ownership is unclear, nothing is done.** These are the cases:

| Case | Why it is unclear | What the game does |
|---|---|---|
| His record names a club that does not list him | Either could be wrong | Section 5 |
| His record says he has no club, but a squad lists him | He may have been released, or not | Section 5 |
| His record names no real club, or the record is missing | Nothing to go by | Section 5 |
| He is in one club's first squad and its youth team at once | The club is clear, the squad is not | Section 5 |
| He is entered twice in the same squad of the club that owns him | The owner and the squad are both clear | The second entry is removed |

## 5. Saved games that need further investigation

If anything found cannot be determined reliably, the game does not attempt any repair, not even of the parts that are clear.

> **This saved game has a problem we cannot put right for certain**
> So nothing has been changed. You can play on, but the game may stop at the end of a season. We suggest you export it to a file
> first, so that it can be looked at.
>
> [Export to a file]  [Play on]  [Back to the title]

## 6. Safeguards

| John's requirement | How it is met |
|---|---|
| Preserve the original save first | A copy named "Before repair, season N week W" is stored, read back and compared before anything else. This is the mechanism already built and tested for the substitution rules. It is an extra save, so none of the eight is pushed out |
| If the copy cannot be kept | Nothing is repaired. The player is told to export the game or delete a named save first |
| Detection without altering unaffected saves | It only reads. The test is that every unaffected save opens byte for byte as it does today |
| Clear notification and approval | The screens above. Nothing happens without a tap on the button that says what will happen |
| Validation that the repaired game can continue | The repair is made on a copy in memory. It must then show none of the damage, differ from the original only in the fields named here, and play a trial copy to the end of the next season without an error. The trial copy is thrown away |
| Safe if it fails | If any check fails, the repaired copy is discarded, the original stays, and section 5's message is shown |
| Safe if interrupted | The repaired game replaces the old one in a single write. Q-d2 showed that the browser's store is always wholly before or wholly after a write. The copy is still there in either case |
| Not repeated | After a repair there is nothing left to find. The saved game also carries a note of what was done and when, so a second attempt on the same damage is refused |
| Active games, named saves, files | All three go through the same step when opened. The named save or file itself is not changed: only the opened game is |

## 7. Testing

* 1,336 saves from nine earlier builds, unaffected ones unchanged to the last character.
* Harmed games made by the old engine: two, three and eight managers; two and three at one club; four points in a season; with and
  without loans, building work and pre-season choices waiting.
* Every ambiguous case in section 4 left exactly as it was.
* The repair stopped after every write, a full store, a refused copy, Not now, and opening the game again.
* Active game, named save and file, in the browser, through the screens.
* Three seasons played on after each repair, with the money reconciled every week.

## 8. What the trial did not cover

It used the engine only. The screens do not exist yet, so nothing has been tried through them. It covered two managers at one club
(in games of two, three and eight managers), not three at one club.

The trial is `tools/qd2-q49-trial.js`. It is not part of the game.

## 9. Decisions for John

1. **Go ahead with both repairs, or only the first?** I recommend both. The second has no known route for a customer, but it is the
   one that can stop a game, and it is cheap once the first is built.
2. **The leaver's bank loan.** I recommend keeping the game's existing rule, that it is cleared when a manager changes club. That is
   what happens today on every move. The alternative is to pass it to the manager who stays if he has none, which is a new rule for
   this one case. In the trial both managers could owe £20,000 each, so there is no clean answer if both have a loan.
3. **When.** I recommend within Q-d, so that the release candidate contains it. It does not fit the remaining allowance alongside the
   other findings of Q-d2 (`MATCHDAY-STAGE-Q-D2.md`, section 8). The alternative is Milestone 5, with the migration recovery work.
