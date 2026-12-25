# Stage Q, Q-d4: technical closeout

**25 December 2026.** Build **`1.8.0-matchday-qd4`**, tested commit **`04c31a4`**. The five corrections John approved
(`MATCHDAY-STAGE-Q-D4-APPROVAL.md`) are done and every closing check has passed. On the condition he set, the technical part of Q-d4 is closed.
**His visual review, Galaxy sessions 1, 2 and 3 and his text review stay outstanding.**

## 1. The five corrections

| | Before | Now |
|---|---|---|
| **Q67** room for Pre-match on a phone on its side, at six sizes | 26 to 105 points; the comparison not seen on arrival | **At least 142 points; the comparison and both clubs seen on arrival** |
| **Q67** the match's second row of buttons, at the same sizes | Partly or wholly under the bottom bar | **All ten controls clear** |
| **Q65** title and "Div, season, week" touching, in 210 cases | 84 | **0** |
| **Q68** a card before its foul, as played, in 1,940 matches | 15 | **0** |
| **Q61** "List him" pressed twice, 12 men | 5 also made the priority player | **0** |
| **Q69** the hidden error after leaving a match | Seen | **None** |

**Q67.** Styles for a phone held sideways, in the standard game and the preview, for one manager and several. The match picture is exactly the size it
was, and the camera is untouched. Upright phones, tablets and desktops are unchanged: 72 screens compared, identical to the last pixel.
* **One difference from the picture you approved.** There, the match clock sat beside the score. On smaller phones a long line, such as
  "Second half · Christopher Wotherspoon", would have run into the away side's name. So the clock stays under the score, and both lines are
  slimmer. The room gained is the same.
* The preview's four choices and "Back to club" are in one row as well.
* Held sideways, "Nothing has been played yet." is not shown for one manager; a screen reader still speaks it. "Nothing is played until every manager
  is ready." is kept.

**Q65.** Checked at seven sizes, from 320 points to 412 and sideways, with balances from -£45,678,901 to £123,456,789, up to season 25. Every
figure is shown in full. The balance is slightly smaller on phones under 384 points, so your Galaxy is not affected. Very narrow phones (under 351)
also have a slightly smaller title.

**Q68.** The card waits until a second after its foul, or three seconds when players square up first. Its minute, its man and the record are
untouched. I also moved cards, on copies of 1,906 matches, into the first and last minutes of each half and of extra time, with the rules off
and on. None came before its foul, after the whistle of its half, or outside its minute.

**Q61.** The priority button now waits 0.6 second after a sale, as other buttons already did. Nothing else waits: four men dropped 0.03 second apart
were all dropped, five tabs in a row all opened, and the priority button works at once when nothing was sold.

**Q69, your three questions.** With the artwork held back for good, so that every wait ran its full length:
* **It cannot start the match you left.** Nothing started behind the player.
* **It cannot alter another game.** One loaded in its place was unchanged afterwards.
* **It cannot interfere with a new match.** One opened 2.7 seconds later kept its own wait, and started once.

## 2. The closing checks

| Check | Result |
|---|---|
| Full regression on `04c31a4` | **98 suites, 95 passed at the first run.** The three others are the accepted exceptions (`test-ahead`, `test-camera`, the setup stopwatch in `test-phase25`), limits unchanged |
| The 72 approved scenes | **Identical** |
| The 48 approved frames | **Identical, pixel for pixel** |
| References replaced | **None** |
| Results, statistics, cards, money and careers against the previous build | 5,465 matches in five worlds, rules off and on: **careers and records identical**. 35 matches are drawn differently, each one where the card had been on top of its foul or before it |
| The engine | Not one line changed |
| Layouts, both builds, ten sizes | Nothing slides sideways, is lost or overlaps. (Long club names are shortened with dots beside the match score on the narrowest phones, as before) |
| Following a match five ways in the preview, hot-seat included | The same game every week |

**An earlier full regression, and what it found.** I ran one before this, on `fae9703`. It had two failures beyond the exceptions, and I looked into
both before going on:
* **`test-style.js`: my own omission.** This test holds match timelines to those of version 1.7.1 with all later corrections switched off, and
  my card correction had not been put behind that switch. It now is. The test was not changed. In play the two versions are identical.
* **`test-qd3-figures.js`: a test that was too strict.** It wanted the larger player artwork to first appear at a cut. The game had taken it up
  properly at a cut, but the camera chose the wide view, so the larger size was first seen a little later. The game was right. **I changed
  this test's expectation**, with the reason written in it: a cut must have come since the artwork was read. I then put the original fault back
  on a copy, and the test caught it.

The game was changed after that first run, so the whole regression was repeated. The figures above are from the second run only.

**New permanent tests:** `test-qd4-cards.js` (18 checks) and `test-qd4-fixes.js` (30). The previous build fails both. The temporary allowance for Q65
in `test-qd4.js` has been removed.

## 3. Decisions recorded

* **Q66:** the smaller buttons are kept, as an accepted exception. **The 44-point target stands and is not reported as met.** You will judge them on
  your Galaxy.
* **Q70:** kept as an observation. Your three conditions hold: every manager gets his turn; the hand-over screen comes between managers; and
  no week was committed twice in any of the reload tests.
* **Q71** and the other substitution observations stay on the preview's list. The rules are off in the customer game.

## 4. Galaxy copies

**Yes, one customer copy can serve sessions 1, 2 and 3.** `sm91-galaxy-test-3.html` is this build. Both your sample careers open in it, and the
Southampton tie still goes to its shoot-out. Session 3 also uses `sm91-galaxy-preview-3.html`, for its part on the rules-on
preview. `MATCHDAY-STAGE-Q-D4-GALAXY.md` has the instructions and says what to read differently in the other two. You can delete the earlier
copies. The visual review pack is still valid, because the match graphics are unchanged.

## 5. Allowance and what is next

* The defect allowance is 2.30 days, and is used in full.
* **Q-d5:** the text catalogue is prepared (`MATCHDAY-STAGE-Q-D5.md`) and waits for your wording.
* **Q-d6** (the release candidate) and any change of wording wait for you.
