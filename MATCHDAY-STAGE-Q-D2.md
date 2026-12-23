# Stage Q, Q-d2: saves, migration, storage and offline gameplay (checkpoint report, 23 December 2026)

**For John's review and approval.** Q-d2 as he authorised it on 23 December 2026 at 12:08 (`MATCHDAY-STAGE-Q-D1-APPROVAL.md`).
Build `1.8.0-matchday-qd2`. Q-d3 does not start until he has reviewed and approved this checkpoint.

## 1. In short

* **Existing careers move over safely.** Every save tried from the live 1.7.0 and from the approved earlier builds opened with every
  value intact, and played on.
* **An interrupted week never damages a game.** Refreshing, closing, freezing or killing the browser left the week either not played
  or played once, never anything between.
* **Offline play works** in full, and an update that fails half way leaves the old version working.
* **Q45 and Q44 are corrected and tested**, as approved.
* **Two class A findings**, reported to him at once and not fixed: a double tap can delete a career (Q50), and the same game open in
  two windows can overwrite newer progress (Q51).
* **Six class B findings** (Q52 to Q57), each with a proposed correction. All eight together are estimated at 0.85 day.
* **The Q49 recovery proposal** is a separate document, `MATCHDAY-STAGE-Q-Q49-PROPOSAL.md`, for his separate decision: 0.4 day.
* **Final regression:** 90 suites, 87 passed, only the three accepted exceptions. The scene fingerprint is identical. The whole-frame
  checksums showed an intermittent difference in 2 of 48 frames, which approved earlier builds show too (section 12).
* **The allowance does not cover everything.** 0.85 and 0.4 make 1.25 days, against about 1.05 left, before Q23 in Q-d3. Section 8
  asks him to decide.

**A correction to the Q-d1 report** (`MATCHDAY-STAGE-Q-D1.md`). On bids, it said that "a second tap is ignored". That is true only when
there is no other bid below. When there is, the second tap accepts the next one (Q52). No player or money is
duplicated; it is a second, proper sale that the player did not mean to make.

## 2. The two approved corrections

**Q45, a bid for a player who is no longer there.** The player must still exist, belong to the selling club and be in its squad.
Otherwise the answer is "Offer gone.", the bid is removed, and nothing else changes. Tested for released players, players already sold,
repeated attempts and valid bids. Legitimate transfers are identical to before.

**Q44, youth teams left at computer clubs.** They now grow a year older at each season's end and leave at the existing maximum age.
There is no development and no intake, and normal work resumes under a human manager. Existing saves follow the rule from their next
season's end; nothing is changed retrospectively.

* At the first season's end, the whole game is identical to the approved Q-d1 engine except those youth players.
* No random number is drawn, so nothing else is disturbed at that moment.
* In later seasons, a career in which a manager has left a club does differ. Players who have left stop costing that club wages, and
  that filters through its money. 14 of the 74 comparison careers are otherwise identical; the rest differ for this reason.
* In the 50-season career, no aged youth players are left at computer clubs, where there were 52.

`test-qd2.js` has 81 checks. Four checks in `test-qd1.js`, which compared whole games with the engine before Q42, were changed because
Q44 alters them by approval: on both engines the youth team left behind is now let go at the move, and everything else must still be
identical to the last character. The reason is written in the test.

## 3. What was tested

| John's requirement | What was done | Result |
|---|---|---|
| Migration from 1.7.0 at the same address | The real 1.7.0 files, then this build's, at one address in the browser, with the update arriving as it would for a customer. The five starts, two, four and eight managers, two season ends, eight named saves and a game in progress | Every value kept |
| Migration from approved earlier builds | The same for eleven more: 1.7.1, the first 1.8.0 candidate, Milestone 3, Stages R, S and D, Q-a, Q-b4, Q-b5e, Q-c2, Q-d1 | Every value kept |
| More saves than a browser can try | 1,336 saves from 144 games by nine earlier engines, taken at eleven kinds of moment, each played on (112,224 weeks in all) | Every value kept; money reconciled 271,412 times |
| Named saves | Save, load, delete, a ninth save | Correct |
| Export and import | One and eight managers, to a fresh browser and back | Identical |
| Largest games and real storage limits | Section 6 | Nine of the largest fit in Chromium |
| Failed saves and recovery | A full store, storage switched off | Said in words, nothing already saved lost |
| Interrupted gameplay | Section 4 | No damage, nothing repeated |
| Offline and version updates | Section 7 | Correct, with one finding (Q56) |
| Customer and preview saves apart | Both at one address | Neither touches the other's, byte for byte |
| Committed results and money preserved | In all of the above | Preserved |
| Large and long careers | Eight managers in season 26 | Correct |

**In the browser, 8.8 million saved values were compared across the twelve builds; in the engine, 95.6 million.** None had changed.
Loading adds blank defaults for things the old version did not have. The incomplete-history mark is added only where the old record of
money movements had reached its old limit (603 clubs) and not where it was complete (2,674).

**His migration criteria:** the stored saves were byte for byte unchanged after the update, until each was opened. Opening one named
save changed no other. Loading a save twice, or saving and loading it again, gave the same game, so nothing is migrated twice.

**The checks can fail.** Deliberate faults in a scratch copy (a balance £1 out, a player in a second squad, a lost honour) were all
caught, after I corrected the tool: at first it listed a changed value without counting it as a failure. The real runs had none.

## 4. Interruptions

| What was done | Result |
|---|---|
| The store examined after every single write of a week: an ordinary week, a season's last week, both again with three managers | The week itself is one write. The game is the week before or the week after, whole |
| 60 refreshes and closes, up to 174 milliseconds after the tap, half of them in a season's last week | 5 found the week not played, 55 played. None found anything else. All played on |
| The browser killed outright, 12 times | Always a whole game. See below |
| The page frozen during a watched match, then thawed | The match can be finished; the saved game is unchanged |
| The page dropped during a watched match, and opened again | The week stands, once. The match is not offered again; its report is under Results |
| Five taps at once, and five in quick succession: Instant result, the last week, Continue, Ready, Take a loan | Exactly what one tap does |
| Half-time in the rules-on preview | Covered by the existing suites, which save and reload at every half-time |

**Killing the browser can lose the last few seconds.** Chromium writes to the disk a little after the game has saved. When it was
killed within 1.5 seconds, the last two weeks, played just before, were lost. After 6 seconds, nothing was. The game cannot control this. It never
leaves a damaged save. It does mean that a week shown to the player could, if the phone dies at that moment, be played again.

**The reload criterion (plan, section 5.5)** is met on all four parts for games as they are stored. Finding Q53 concerns choices that
have not been stored yet.

## 5. Findings

Nothing below has been changed. "Live" says whether 1.7.0 does the same.

### Class A

| # | What happens | Live? | Proposed correction |
|---|---|---|---|
| **Q50** | **A double tap answers its own "Really?" question.** The question appears under the same finger. Second taps from 40 to 400 milliseconds after the first went through every time. **Abandon this game** deletes the game in progress. **Delete** removes a named save. **Resign** gives up the job. Release and Let him go also go through | Delete and Resign: yes. Abandon: no | The second tap counts only if it comes at least 0.6 seconds after the question appears |
| **Q51** | **The same game open in two windows** (the home-screen app and an old browser tab, say). The older one saves over the newer without a word. One window played to week 12; the other, at week 9, played one week, and the stored game was then week 10 | Yes | Before saving, the game checks whether another window has saved since. If so it does not save, and asks the player to reload and carry on from the newer game |

I first reported Q50 to him as Abandon only. Delete was found afterwards.

### Class B

| # | What happens | Live? | Proposed correction |
|---|---|---|---|
| **Q52** | **A double tap takes the next thing as well**, because the list moves up under the finger. **Buy** signs a second player, **Accept** sells a second, **Reject** turns down a second bid. Choosing season tickets can choose a sponsor too. Safety work on the ground is paid for twice | Yes | The same guard as Q50: for 0.6 seconds after a button that commits something, another such tap is ignored |
| **Q53** | **Choices on the Squad screen are not saved when made**: the team, formation, match plan, training and priority player; also a rejected bid. They are saved with the next thing that saves, such as playing the week. If the phone drops the page before that, they are lost. No result or money is affected | Yes (those it has) | Save after each of them, as every other button does |
| **Q54** | **A damaged game in progress is not mentioned.** Continue is simply missing, and starting a new game then overwrites it. A damaged named save says "That save is empty", and a damaged list says "No saved games yet" while the saves are still there. A game in progress from a newer version is opened without the check that named saves and files get. Nothing in Q-d2 made the game damage a save itself | Yes | Say what has happened, keep the damaged data under another name, offer it as a file, rebuild the list from the saves, and add the version check |
| **Q55** | **A file altered by hand can do harm.** Some are accepted and replace the game in progress though they cannot be played. One kind is refused, but leaves the open game giving new players numbers already in use: 190 players or more were overwritten. An ordinary export that is damaged or cut short is always caught, so a customer would need a deliberately altered file. That is why I call it B | Not tested: 1.7.0 has no import | Check the whole of a file before touching the open game |
| **Q56** | **A poor network can stop the game opening**, even with a full offline copy on the phone. If the server answers with an error, drops half way, or never answers, the game does not open. With no network at all, it does. No save is harmed | Not run on 1.7.0, which has the same code for this | Use the offline copy when the answer is an error, is incomplete, or takes more than about 4 seconds |
| **Q57** | **Start a new game replaces the game in progress without saying so.** The Saved games screen does say this about loading | Yes | One line on the New game screen when there is a game in progress, and a button to save it first |

### Class C, recorded

| # | What happens |
|---|---|
| **Q58** | When the game updates, it removes the offline copies of any other site at the same web address, and another site there could remove the game's. It matters only while the game shares an address with other projects. For Milestone 5 |
| **Q59** | An interruption in the instant between the two writes of a named save can leave a stored save that is not listed, or a listed save that is empty. The other saves are not affected. In a season's last week, the Hall of fame is written just before the game, so an interruption between them leaves it a season ahead until the week is played again; it is then corrected, not duplicated |
| **Q60** | Two of the 48 reference frames differ in about one run in four, in this build and in approved earlier ones (section 12). For Q-d3 |

## 6. Storage

| | |
|---|---|
| Largest game measured here (eight managers, season 26) | 372 KB |
| Nine of the largest (eight named and one in progress) | 3.35 million characters |
| What Chromium allows | 5.24 million characters |
| Room left | 1.89 million, about five more of the largest |

* **When the store is full**, the screen says the game is not being saved, the last stored game stays whole, a new named save is
  refused in words, and no older save is given up. After named saves are deleted to make room, saving resumes and the warning goes.
* **Safari may allow about half as much.** I have no Safari here, so I used a stand-in that refuses past 2.6 million characters. Six
  of the largest named saves fit beside the game in progress, and the seventh is refused in words with nothing lost. All eight
  ordinary ones fit. This needs a real iPhone or iPad before launch.

## 7. Offline play and updates

* After one visit, the game opens with no network. A week at once, a match watched, a match as text, saving, loading, exporting and
  refreshing all work.
* An update that breaks off half way: nothing is announced, the open game plays on, and the old version still opens offline.
* An update that succeeds: the bar appears over the open game, the player carries on until he taps it, and the game then continues
  exactly where it was. Tested from 1.7.0 and from Q-c2.
* **Going back to 1.7.0 works** for the two games tried: one saved by this build opens in 1.7.0 with every value, plays on, and comes
  back. This is for the Milestone 5 rollback proposal, not a complete test of it.

## 8. Estimates and decisions

| | Days |
|---|---|
| Q50 and Q52 together (one guard) | 0.15 |
| Q51 two windows | 0.15 |
| Q53 save the Squad choices | 0.10 |
| Q54 damaged games | 0.15 |
| Q55 check files first | 0.10 |
| Q56 poor network | 0.15 |
| Q57 the New game warning | 0.05 |
| **All eight findings** | **0.85** |
| Q49, both repairs (separate decision) | 0.40 |
| **Everything** | **1.25** |
| Allowance left | about 1.05 |

Each estimate includes its regression tests and a short report. Some existing tests tap faster than 0.6 seconds, and adjusting them
is included in the first line.

**Decisions for John:**

1. **Q50 to Q57.** I recommend approving all eight. Q50 and Q51 must be settled before release under his rule for class A. If he wants
   fewer, Q55 is the one I would leave, since it needs a deliberately altered file.
2. **The allowance.** I recommend raising it by half a day, to about 1.55. That covers all of this with Q49, and leaves about 0.3 for
   Q23 and anything found in Q-d3 to Q-d5. Without it, I would do the eight findings (0.85) and move Q49 to Milestone 5.
3. **When.** I recommend doing them before Q-d3 starts, so the matchday checks run on the corrected game. They would come to him as a
   short closeout, as Q42 did.
4. **Q49:** the three decisions in its own document.

## 9. Not tested, and limits

* **No real phone.** Everything ran in Chromium at a phone's size. Galaxy session 1 is John's. Real-device migration from the live
  game remains a mandatory Milestone 5 requirement.
* **No Safari and no Firefox.** They cannot be installed here.
* **Export was not tried in the live game**, because 1.7.0 does not have it. See section 10.

## 10. For Milestone 5

* **If the commercial release has a different web address, browser saves will not carry over**, and 1.7.0 cannot export them. Players
  would need a way to take their games out of the old address first. This needs a decision early in Milestone 5.
* The Safari storage limit, on a real device.
* Q58, the shared address.
* The rollback evidence in section 7.

These are now in `COMMERCIAL-RELEASE-CHECKLIST.md`.

## 11. Galaxy session 1

The instructions and form are in `MATCHDAY-STAGE-Q-D2-GALAXY.md`, with a test copy and a sample eight-manager career. The copy keeps
its own storage, sends nothing, and was checked not to see or change a real career stored at the same address. Approving Q-d2 need not
wait for the session unless he prefers it to.

## 12. Final regression

Run by itself on commit `e64ef23`, with the updated runner.

* **90 suites, 87 passed.** Only the three accepted exceptions failed, with their limits unchanged: Q25 (3 of 2,950 frames), Q30 (153
  frames against 150) and the setup stopwatch (478 milliseconds against 400; 443 last time).
* **`test-qb5b.js` now passes inside the full run** (254 checks), on its own as he approved.
* **Scene fingerprint:** identical in all 72 scenes.
* **Whole-frame checksums: not three out of three.** The first run matched all 48 frames. In the next two, the same 2 of 48 differed
  (a desktop close view, at the restart of each half). I did not accept that as chance, and ran it again on this build and on two
  approved ones:

| Build | Runs | All 48 identical | The same 2 frames different |
|---|---|---|---|
| Q-c2 (approved, before Q-c3) | 16 | 12 | 4 |
| Q-d1 (approved) | 12 | 9 | 3 |
| Q-d2 (this one) | 9 | 7 | 2 |

So it is **not caused by Q-d2**. It is an intermittent difference that was already there before Q-c3, and which I reported once then. I
have not found the cause or looked at how visible it is. It is recorded as Q60. His decision of 22 December was
that this difference is investigated before acceptance if it recurs (plan, section 5.15). It has, so it will be investigated in the
graphical checks of Q-d3. No drawing code has changed since Q-d1.

## 13. New tests and tools

* `test-qd2.js` (Q44 and Q45) and `test-qd2-browser.js` (90 checks of migration, interruption, files, storage and offline play) join
  the regression, which is now 90 suites.
* Tools, not part of the game: `qd2-migrate`, `qd2-browser-migrate`, `qd2-interrupt`, `qd2-buttons`, `qd2-files`, `qd2-storage`,
  `qd2-q49-trial`, `qd2-galaxy-copy`, `qd2-galaxy-check`.
