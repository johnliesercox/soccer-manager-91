# Stage Q, Q-d2 closeout: the corrections Q49 to Q57 (23 December 2026)

**For John's review and formal closure of Q-d2.** The corrections he approved on 23 December 2026 at 17:09
(`MATCHDAY-STAGE-Q-D2-REVIEW.md`). The testing itself was reported in `MATCHDAY-STAGE-Q-D2.md`. **Q-d3 has not been started.**

* **Build:** `1.8.0-matchday-qd2b`
* **Tested commit:** `5f06468` (what follows it is documents and one test tool)

## 1. In short

* **All eight corrections (Q50 to Q57) and both Q49 repairs are done**, and tested through the actual screens.
* **Healthy saves are left alone.** 1,336 saves from nine earlier builds were examined by the new checks. None was wrongly called
  damaged, and every value in them was kept.
* **The Q49 fault is real in the live game.** An ordinary eight-manager career, played for the migration tests by my test runner on
  1.7.0's own engine, had put two managers at one club by itself. The new build noticed, asked, and put it right. So this repair will be used.
* **Final regression:** 92 suites, 89 passed. Only the three accepted exceptions failed, with their limits unchanged. Scenes and frames
  are identical.
* **Effort:** within the approved 1.25 days. **0.30 day of the defect allowance is left** (section 9).
* **Galaxy session 1** is ready with the corrected build (section 8).

**Three things he should know** (section 7): the Hall of fame is now written just after the game instead of just before; a going back
to 1.7.0 has one new point to plan for in Milestone 5; and very old browsers have a weaker form of the two-window protection.

## 2. The eight corrections

### Q50, "Really?" answered by a double tap

* The question now turns red, says "Really ...? Tap again" (Resign, on its small button, says "Really resign?"), and is answered only
  by a tap at least 0.6 seconds after it appears. A tap that comes sooner starts the wait again.
* It covers Abandon, Resign, Retire, Release, Let him go, Delete, and the new question on Start a new game.
* **Tested with real taps:** double taps 30 to 550 milliseconds apart, and twelve quick taps in a row, on each of the seven. None went
  through. Two deliberate taps did it every time.
* The question goes after four seconds, when anything else is tapped, or when the screen changes. It is never left armed.
* The tap is judged by when the finger touched. On a phone too busy to answer for a second and a half, a double tap still did nothing.

### Q51, the game open in two windows

* Before every save, the game checks whether another window has stored something since. **Checking and saving are one step that no other
  window can come between.**
* **Two windows saving in the same millisecond:** 60 times with the main protection and 60 with the reserve one. One save was kept every
  time, and the other window was always told. **As a control, the same without the protection let both windows save in 150 of 150
  attempts**, so the test does prove something.
* The older window stops, says what has happened and which game is the latest, and offers to load it. It can export its own game first.
  Nothing else can be done there until that is answered.
* Covered: tabs, separate windows, a window put to sleep and come back to, a window still running the live 1.7.0, Abandon, loading a
  file, named saves made in both at once, and a season's last week played in both at once (one season's end, one Hall of fame entry).
* If the other window removed the game, this one is asked whether to keep its own. It does not put it back by itself.
* The home-screen game and a browser tab share the same storage, so they are covered in the same way. I could test this only as two
  separate windows, not with an installed game.

### Q52, a double tap that takes the next thing as well

* For 0.6 seconds after something is committed, another commitment is not taken. Menus, tabs and picking the team never wait.
* **All 251 buttons were tapped twice again.** Before, 27 of them did something more on the second tap. Now nine do. None
  signs, sells or releases anyone, and none spends money. Eight are the same button used twice: ticking a player on and off, starting
  and stopping his extra coaching, stepping a ticket price, retyping a name. The ninth is a small one left: a double tap on **List
  him** also makes him the priority player, whose button moves under the finger. It is one tap to undo, so I have left it.
* In the same sweep, **every one of the 69 buttons that change the game stored its change.** Before, 27 did not.

### Q53, choices saved when they are made

* Team, formation, match plan, training, focus, priority player and rejected bids are stored as they are made. Each was changed, the
  page refreshed, and the choice was there.
* **No noticeable delay:** from tap to picture was 14 milliseconds, and 60 on the phone stand-in slowed six times.
* If a choice cannot be stored, the existing warning appears, and it goes when saving works again.

### Q54 and Q59, damaged and newer saves

* The game now tells apart: no saved game, a damaged one, one from a newer version, and a damaged list of saves. It says which.
* **Damaged data is never written over.** It is put out of the way first, whole, and can be exported or deleted from Saved games. If
  there is no room for that, it stays where it is and the new game says that it is not being saved.
* A damaged list is made again from the saves themselves. All eight came back, with their names where these could be read, and none was
  touched.
* **Q59:** a stored save that had dropped off the list goes back on it, and an entry with nothing behind it comes off. The player is
  told once.

### Q55, files checked before anything is touched

* A file is now examined on a copy. **21 kinds of bad file** were refused in words, with the stored games, the game in hand, its random
  numbers and its player numbers exactly as they were. The file that overwrote 199 players before now overwrites none.
* A file harmed by Q42 is recognised and goes to the repair. One that is unclear is refused.

### Q56, a poor network

* With a whole offline copy on the phone, the game now opens when the server answers with an error (0.7 seconds), drops half way (0.9)
  or never answers (4.5).
* A page that arrives late is put away for next time. It does not reload or interrupt a game. A page cut short never replaces the copy.
* Updates behave as before.

### Q57, a new game over one in progress

* The New game screen says which game would be replaced, and offers to save or export it first. Starting then asks twice.
* If saving it first fails, it says so, and the career is still the game in progress.
* With no game in progress, the screen is as it was and one tap starts.

## 3. Q49, the repairs

Tested in the browser, through the screens, on games made by the faulty engine. No customer's game was used.

**Two or more managers at one club**

| | Result |
|---|---|
| From the game in progress, a named save and a file; either manager staying | Put right, all six ways |
| Three managers at one club; two clubs with two each; eight managers with three at one club and two at another | Put right. Each leaver has a club of his own |
| Both careers, the club's money and its past, players, youth team, staff and ground | As they were |
| The staying manager's sponsor, season tickets, loan and players for sale | Kept |
| The leaver's loan | Cleared, and his offer says so before he accepts |
| A sacking on anyone's record | None |
| Three seasons played on after each | No money entered twice, every week's money adds up |
| Privacy | The first screen shows nobody's money. The phone is passed before each offer |
| Not now | Nothing changes. He can export, keep a copy or go back. The game cannot be played on until it is settled |

**A player in two squads.** Only the wrong entry goes. If he had been picked, he is left out, and that manager is told to look at his
team. Not now leaves everything as it is, and the game can be played on, as proposed.

**Not clear.** Five kinds were tried. Each is explained and none is repaired. If two managers also share a club, neither part is
repaired and the game cannot be played on.

**The safeguards**

| His requirement | Result |
|---|---|
| Original kept and verified first; none of the eight displaced | Kept as an extra named save, read back and compared. The eight are untouched, byte for byte |
| The original file or named save untouched | Yes |
| No repair without a backup | No room: nothing is repaired, nothing changes |
| Validated on an isolated copy | Compared with the original, then played to the end of the next season unseen. Not one of the page's random numbers was used |
| Interrupted or failed | The page was opened again on the store as it stood after every write. Each time the game was whole: either as it was and asked about again, or put right |
| Not repeated | Opened again, it is not asked again |
| Another window | The repair stops and the other window's game is untouched, even in the middle of the checking |
| Never a part repair | Both kinds in one game are stored together or not at all |

**The wording** of these screens is ready for his Q-d5 review.

## 4. Unaffected saves

| | Result |
|---|---|
| 1,336 saves from 144 games by nine earlier engines | None wrongly called damaged. All 95.6 million values kept. Every one played on, 112,224 weeks in all, and 271,437 weekly balances added up |
| Saves the old engines had already harmed (two managers at one club) | 9, all recognised |
| Twelve earlier builds updated at the same address in the browser, 1.7.0 included | 110 checks, none failed. 8.7 million values compared, none changed. The stored saves are byte for byte as they were |
| Games put right on the way, through the screens | 2, both from the old engines' own play |

Looking at a save before it is opened takes at most 47 milliseconds here, and leaves it, the random numbers and the player numbers
untouched.

## 5. Interruptions, failed saves and windows

| Suite, in the final regression | Checks | Failed |
|---|---|---|
| `test-qd2-fixes.js`: taps 23, windows 24, choices 13, damaged saves 33, files 2 (21 files), new game 8 | 103 | 0 |
| `test-qd2-recover.js`: the Q49 repairs through the screens | 104 | 0 |
| `test-qd2-browser.js`: update from 1.7.0, interruptions, files, rollback, storage off, offline, poor network | 119 | 0 |
| `test-qd2.js`: Q44 and Q45 | 81 | 0 |

Run besides, on the same build: a full store in Chromium (nine of the largest games fit; when full, it says so and loses nothing),
the smaller limit that stands in for Safari, and the preview beside the customer game. No failures.

## 6. The final regression

Run by itself on commit `5f06468`.

* **92 suites, 89 passed.** Q25 (3 of 2,950 frames), Q30 (153 against 150) and the setup stopwatch (421 milliseconds against 400).
  `test-qb5b.js` passed (254 checks).
* **Scene fingerprint:** identical in all 72 scenes. **Whole frames:** all 48 identical in six runs of six. That does not settle Q60,
  which shows itself only now and then.
* **The setup stopwatch** read 565 in an earlier run today, so I compared this build with the approved Q-d1 build in turn, three times
  each: 428 on average against 430. My changes have not slowed it.
* **Two existing tests changed**, each with its reason written in it. `test-save-safeguard.js` expected the old words for a damaged and
  an empty file. `test-navigation.js` looked for two functions that are now one, and is stricter than before.
* **The game's own test tools are not held back** by the 0.6 seconds, because their clicks are not a finger's. The new tests use real
  taps.

## 7. What he should know

1. **The Hall of fame is written just after the game, not just before.** He was happy for the old order to stay (Q59). I had to change
   it for Q51: otherwise a window that lost to another would leave a season in the Hall of fame that was never kept. An interruption
   between the two now leaves the Hall of fame a season behind, not ahead, until the next season's end puts it right. Nothing is
   entered twice. The observation and its test are kept.
2. **Going back to 1.7.0 (Milestone 5).** 1.7.0 allows eight saves in the list, and its next named save drops everything beyond eight.
   A list with a "Before repair" extra has nine, so one more of the oldest would go. This is now in the checklist for the rollback
   proposal.
3. **Very old browsers.** The full two-window protection needs a feature that current browsers have. Without it, a simpler check is
   used, which works except when two windows save in the same instant.
4. **An older window still running 1.7.0** knows nothing of all this and can still save over a newer game. The new build notices
   afterwards, but cannot prevent it.

## 8. Galaxy session 1

`MATCHDAY-STAGE-Q-D2-GALAXY.md`, for the corrected build, with a new test copy. It has a five-minute part on the double taps, and
still takes about an hour. The eight-manager sample is unchanged; it opens in the corrected build and is healthy. The copy again keeps
its own storage and was checked not to see or change a real career at the same address.

## 9. Effort and allowance

| | Days |
|---|---|
| Defect allowance, as increased on 23 December | 2.00 |
| Used before these corrections | 0.45 |
| Q50 to Q57 | 0.85 |
| Q49 | 0.40 |
| **Left** | **0.30** |
| Planned work left: Q-d3 1.25, Q-d4 1, Q-d5 0.75, Q-d6 0.5 | 3.50 |

Q23 (Q-d3) and anything new come out of the 0.30. If they need more, I will say so before starting.

## 10. For his decision

1. **Formal closure of Q-d2** at this build.
2. **Permission to start Q-d3**, which includes Q60 (the two reference frames) and Q23.

The Galaxy session can come before or after either, as he prefers.
