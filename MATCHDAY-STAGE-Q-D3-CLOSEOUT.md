# Stage Q, Q-d3: technical closeout

**24 December 2026.** Build **`1.8.0-matchday-qd3`**, tested commit **`fd03f89`**. The three corrections John approved
(`MATCHDAY-STAGE-Q-D3-APPROVAL.md`) are done. The development part of Q-d3 is closed on the conditions he set. **His visual review and both
Galaxy sessions stay outstanding acceptance requirements.**

## 1. The three corrections

| | Before | Now |
|---|---|---|
| **Q23** ball carried more than 5 m from its place, in 10,400 matches | 50 | **0** |
| **Q23** ball visibly jumps in the highlights, same matches | 23 | **0** |
| **Q62** old figures when Watch is pressed as soon as possible, and when a phone is turned | up to 2 s here, 11.5 s on a slowed device | **none, in any case tried** |
| **Q63** red card shown before extra time began | 3 matches found | **0** |

**Q23.** The man with the ball stays with it and the next nearest goes to protest. If the ball had just gone to a man in the incident, his
nearest team-mate has it instead, and the commentary names the man who is seen with it. An official event, or a shot, is never altered.

**Q63.** A card is placed in the period its minute belongs to. The man is there for everything until then, and goes off after his goal.

**Q62.** The match starts when the players' pictures for both camera distances have been read.

### Q62: when the artwork is not ready after six seconds

I held the artwork back on purpose to test each case. The game never hangs.

| What has been read at six seconds | What happens |
|---|---|
| **Both distances** (the ordinary case) | The match starts at once. The message is not shown, and nothing is added to the wait |
| **One of the two** | The match starts, in the approved figures, at the distance that is ready. The other is taken up at a later cut, never in the middle of a passage |
| **Neither** | The match starts with the old generated figures. The first artwork to arrive replaces them while the match plays on |
| **It never arrives** | The match can still be watched or skipped to full time, and the result is recorded as usual |

**So the old figures can now appear only when neither distance is ready within six seconds.** On the device slowed four times, both were
ready in time in every case. Leaving the match while it prepares is safe too: nothing starts afterwards.

A phone turned during a match goes on in the approved figures at the size it has, and changes size at a cut.

**A fault in my own first version, found by the new test:** when the slower artwork arrived late, the size could change in the middle of a
passage. It now waits for a cut.

## 2. Nothing in the record has changed

* **704 matches compared with the previous build:** every match record identical, and the careers they belong to identical to the last
  character. Nine matches are drawn differently, and each has an incident of this kind or a red card in extra time.
* **The engine has not been touched.** All three corrections are in the match graphics only.
* **Viewing equivalence is preserved.** The same 12 careers, 118 weeks and 139 matches, five ways each: identical after every week.

## 3. Integrity references

Exactly the references John approved have been replaced, and no others differ:

* **1 of 72 scenes:** `s1-w31-37-35-league` (Q23).
* **5 of 48 frames:** the close desktop camera at 0, 1.5, 2.25, 4 and 2697.5 seconds (Q60, Q62).

The frame tool now waits for the artwork, and three runs in a row were identical. The originals and the reason for each replacement are kept
in `tools/reference/qd3/REFERENCES.md`.

## 4. Permanent tests

* **`test-qd3-red-cards.js`** (Q23, Q63): the 13 matches in which the faults were found, and 816 ordinary ones. Ten checks; the previous
  build fails seven of them.
* **`test-qd3-figures.js`** (Q62): in a browser, upright, sideways and desktop, with every case in the table above. 21 checks; the previous
  build fails ten.

## 5. Full regression

**95 suites on commit `fd03f89`, alone on the machine: 90 passed at the first run.** Three failures are the accepted exceptions. The other two
were the tests, not the game. Both now pass in full, so the result is **92 of 95, with only the three accepted exceptions.**

| Suite | Result |
|---|---|
| `test-ahead.js` (Q25) | 3 of 2,950 frames, as accepted |
| `test-camera.js` (Q30) | 153 frames against 150, as accepted |
| `test-phase25.js` (setup stopwatch) | 715 ms against 400. See below |
| `test-qd2-browser.js` | Looked for the letters "qd2" in the version, in two places. It now reads the build's own version. Rerun: 119 of 119 |
| `test-subs-viewer.js` | Checked the first half three seconds after Watch. The match now waits for its artwork first, as approved, so the test waits for the clock. Rerun: 26 of 26 |

The game's files are the same for the reruns as for the full run. What each test checks is unchanged, and the reason is written in each.

**The stopwatch.** 715 ms is well above this afternoon's 491, so I timed three builds by turns on the same evening: the approved Q-c3 build
read 496 to 570 ms, the build before this one 533 to 624, and this one 549 and 558. The machine was slower; the build is not.

**Start-up and playback** on the slowed phone: tap to moving play 8.6 s, against 9.3 s for the previous build a minute earlier. No freezes.

## 6. For your testing

* **Visual review pack:** updated. Items 1 to 3 now show before and after and need no decision.
* **Galaxy session 2:** a new test copy with the corrections, and the instructions amended. The Southampton sample is the same file.
* **Galaxy session 1:** still outstanding. The new copy can be used for it as well, so you need only one test copy on the phone.

## 7. Backlog and effort

* **Closed:** Q23, Q60, Q62, Q63.
* **Recorded, no action:** Q64, and the one remaining Hall of Fame interruption case (Q59).
* **Waiting for your visual review:** Q9, Q10, Q12, Q20, Q22, Q24, the striped shirt, the boots, the main stand, the sideways camera.
* **Defect allowance:** used in full. Nothing is left.
* **Planned work left:** Q-d4 1.25 days, Q-d5 0.75 day plus your wording, Q-d6 0.50 day.
