# Milestone 4, Stage B: final report (penalties, free kicks and penalty shoot-outs)

Prepared 5 December 2026 at the B4 checkpoint and completed at the Stage B closeout the same day. **Stage B is closed:** John approved B4 at 21:00 and asked for one change first (the pacing of a long sudden death), now made, with the regression passing. The full record, with John's decisions in his own words, is `MATCHDAY-STAGE-B.md`. Everything is on `milestone-4-matchday`; nothing is merged into main, deployed or tagged.

## 1. Where Stage B stands

| Checkpoint | What it holds | State |
|---|---|---|
| B1 | The official match records: which goals were penalties or direct free kicks, penalties and free kicks not scored, the shoot-out kick by kick | Approved complete by John, 5 December 2026 (commit `cd095fd`) |
| B2 | Fouls and direct free kicks in the match viewer, the goalkeeper's low and waist-height parries, the wall, the wider phone camera | Approved complete by John, 5 December 2026, 17:13 (commit `0f864b0`) |
| B3 | Penalties in the match viewer; closed with the full-length dive and the ball carried in the hands | Sequences approved 5 December 2026, 18:43 (commit `7c4a6b2`); the two animations built at this checkpoint, so B3 is closed as John directed |
| B4 | The penalty shoot-out in the match viewer, and this report | Approved by John, 5 December 2026, 21:00 (commit `8a3a37d`, kept as the B4 checkpoint) |
| Closeout | A long sudden death paced to take less time to watch; this report completed | Built 5 December 2026; a commit of its own. Stage B closed |

What a player of the game now sees: a foul anywhere on the pitch is drawn where the record puts it; a foul in the area is always a penalty, played from the foul to what came of the kick; a direct free kick that matters is played with its wall, its wait and its kick; and a tie settled on penalties goes on to the shoot-out itself, kick by kick, to the winners round their hero. All of it is the record's: the viewer adds only how it looks.

## 2. The original requirements, confirmed

John's message of 4 December 2026, 18:42, section by section, with where each is shown.

**2. Match records and engine integrity.**
* Existing results, scorers, goal times, cards and injuries unchanged; the engine's run of luck unchanged; watched and unwatched matches identical: proved at B1 by playing whole games on both engines (`test-setpieces.js`, `test-equivalence.js`), and the engine untouched since (`test-presentation-only.js`).
* Penalty and direct free-kick goals identified in the report, with no assist: B1 (`test-match-records.js`). Assists, ratings and statistics measured: no change at all (B1, "Changes to assists").
* Missed and saved penalties within the recorded shots; the viewer never shows more shots than the record: B1, and checked at B2 and B3 (`tools/freekick-check.js`, `tools/penalty-check.js`: no errors).
* No player in an event after being sent off; events in the order of the official incidents: B1, and in the viewer at every checkpoint (`test-highlights.js`, `test-phase25.js`).
* Rules switches, save compatibility and old matches: unchanged; no records invented for older saves (B1; `test-save-safeguard.js`; the save format is 4).

**3. Fouls and set-piece consistency.** Every foul is drawn at its place with its players, the referee's decision, any card and the restart (B2). A foul in the area is always followed by its penalty, and nothing else is played between (B3, John's Galaxy observation resolved: `test-penalties.js`). A direct free kick at goal is always from outside the area.

**4. Frequency and variety.** As measured at B1 and kept: 8.1% of goals from penalties, 2.9% from direct free kicks, 19.4% of penalties not scored, benchmarked against published figures (`MATCHDAY-STAGE-B.md`, "How often, measured"). In the viewer, run-ups, strikes, waits, walls and the goalkeeper's dives vary from kick to kick.

**5. Penalty shoot-outs.** The record holds the takers, the order, every kick's outcome, the early finish when the result is decided, sudden death, the winner and the score, without changing the engine's winner (B1). The viewer shows exactly that, under the laws of 1991 (B4). Shoot-out kicks are never goals or shots of the match, nor counted in assists, ratings or a player's season.

**6. Goalkeeper ball contact.** The five parries John asked about were explained at B1 (a measurement error, corrected) and the low and waist-height parries made at B2. Every catch and parry is now within its limit, the full-length dives included (`tools/ball-audit.js`).

**7. The matchday experience.** Natural movement and positions, run-ups and strikes, ball flight, walls forming, jumping and reacting, goalkeeper anticipation, the referee's signals and the players' reactions, the camera, the crowd and celebrations, tension before the kicks that matter, and variety: each is described where it was built (B2, B3, B4 in `MATCHDAY-STAGE-B.md`).

**8. Artwork and performance.** Every new picture is from the locked Blender D2 model (lock `58a929fcc820`), through the agreed workflow, with its contact audit. No painted equivalents were made. Mobile performance, memory and the picture cache were measured at every checkpoint (section 5).

**Production controls.** Live 1.7.0, `main` (`cde3c8f`), the frozen 1.8.0 candidate (`6baa8d0`) and the earlier milestone branches (`37e642f`, `747543d`) are untouched. Stage R (`42addc7`) and the B2 checkpoint (`0f864b0`) are in the branch's history.

## 3. The new reusable animations

All are from the locked model, in the eight directions and the game's three sizes, and are chosen by the game from what is happening, not by the kind of set piece.

| Animation | Pictures | Made at | Used for now | Can also serve |
|---|---|---|---|---|
| `lowdive`: the low parry, diving to the ground | 1 | B2 | Saves of a low ball, in open play and set pieces | Any low save |
| `parrymid`: the parry at waist height | 1 | B2 | Saves of a ball at the waist | Any such save |
| `place`: down on one knee to place the ball | 1 | B2 | Free kicks and penalties | Corners, any restart placed by hand |
| `ready`: standing ready, weight forward | 1 | B2 | The free-kick and penalty taker waiting; the goalkeeper on his line | Any wait before a kick |
| `wall`, `wallup`: standing in the wall; its crouch and its jump | 1 + 2 | B2 | Free kicks | Any wall |
| `fulldive`: the full-length dive (approved by John, 21:00) (take-off, rising, full length, landing, gathering himself) | 5 | B3 closeout | Saves of a ball wide of the goalkeeper and between 0.5 m and 2.5 m up from a shot inside 25 m, whatever the set piece; a penalty that beats him the way he went | Free kicks and spectacular open-play saves, as John asked |
| `pickup`: bending to pick the ball up (approved, 21:00) | 1 | B3 closeout | The penalty and shoot-out taker | Free kicks, corners, throw-ins |
| `carry`, `carrywalk`: holding the ball at the chest, standing and walking (approved, 21:00) | 1 + 8 | B3 closeout | The penalty and shoot-out taker carrying it to the spot | Free kicks, corners, throw-ins |

**How to reuse them.** The skeletons are written once in `src/matchday/iso-moves.js` and rendered by the steps in `BLENDER-LIBRARY.md`. Whether a save is a full-length dive is decided in `src/matchday/interactions.js` from where the ball goes, how high and from how far it was struck; `src/matchday/iso-moves.js` then shows each picture of the dive at its moment before and after the contact. Any save the timeline describes uses the right picture without further work. For carrying, a scene says who carries the ball, from when to when and where it goes down (`handCarries` in `src/matchday/scene.js`); the ball is then drawn in his hands and he uses the carrying pictures. Nothing more is needed to use them at a corner or a throw-in.

The library is now 684 rows, 16,416 pictures in the three sizes, 3.47 MB of sheets (2.84 MB when Stage R closed).

## 4. Remaining limitations

1. **A long sudden death** is shorter to watch since the closeout, by cutting more of each taker's preparation from the thirteenth kick, but still long when it goes on: a 20-kick shoot-out takes 4.7 minutes at 1x, the longest measured (32 kicks) 6.5 minutes. 2x, 4x and Skip work, and Skip always ends on the right score and winner.
2. **Free kicks on a phone held on its side:** the wider camera keeps the taker, the wall, the goalkeeper and both posts all in view for 75% of the wait (the stage is about 200 pixels high). On an upright phone, 98% overall, 90 to 92% for kicks from 26 m and further. Penalties: 100% upright, 100% on its side with the wider camera.
3. **Known contact exceptions,** unchanged since B2: two headers, one block by a man still running (drawn in his stride), one pass at 0.76 m, in 68,000 contacts (`MATCHDAY-BACKLOG.md`, 3e).
4. **A first-time shot struck before the pass has arrived,** rare and cosmetic, and **clearances drawn with the wind-up picture** for a tenth of a second (`MATCHDAY-BACKLOG.md`, 3e).
5. **A taker who has far to go** carries the ball to the spot at a run, using the walking-with-the-ball pictures played faster.
6. **The painted style** (the fallback) has none of Stage B's new pictures: it draws the ball at the feet and a kneel for the pick-up. John decided no painted equivalents were needed.
7. **The library audit** notes two expected findings for the new pictures (the gloves hidden behind the ball when carrying it seen from behind; the shorts hidden at full length seen end on). They are how the model looks from those directions, not faults.
8. **Indirect free kicks, corners and throw-ins** are drawn as before Stage B. The carrying and placing pictures are ready for them when they are taken up.

## 5. Safeguards and measurements at the close

| Safeguard | At the close of Stage B |
|---|---|
| Official match records | The engine unchanged since B1, which changed no existing figure (`test-presentation-only.js`, `test-setpieces.js`). Penalties, free kicks and shoot-outs checked against the record: no errors (`tools/penalty-check.js` 800 matches, `tools/freekick-check.js` 80, `tools/shootout-check.js` 61 shoot-outs) |
| Tactical presentation | Identical to B3 and within its thresholds: the shooting styles 22.6 points apart (18 required), passing and pressing as before, every goal the same as in the plain match (`tools/highlight-style.js --worlds 5`) |
| Ball contact | 68,026 contacts in 80 matches: the same four known exceptions as at B2; every catch and parry within its limit, 54 full-length dives among them (`tools/ball-audit.js`, both styles) |
| Blender D2 | Every picture from lock `58a929fcc820`; the library audit's baseline recorded; no player picture from the painted library in the default build |
| Mobile performance | The Galaxy stand-in, slowed six times: 0.1% to 0.3% of frames slower than 30 a second at B4 and at the closeout, as at B3 (the gate is 1%); no slow frame in a whole shoot-out, a 20-kick one included |
| Memory | The player sheets' copies 15.8 MB (13.6 MB at B3); pictures kept ready 21.7 MB, unchanged; 40 to 73 MB in use while a set piece or shoot-out plays |
| Offline use | The default build plays, saves and continues from the file with the network off (`verify-build.js`) |
| Save compatibility | Format 4; a game saved by the painted build continues unaltered (`verify-build.js`, `test-save-safeguard.js`) |

## 6. Regression for the whole of Stage B

All 45 suites pass, run from a clean copy of the branch installed with `npm ci`, at the B4 checkpoint and again at the closeout (5 December 2026, night). Stage B added four: `test-setpieces.js` (B1, whole games on both engines), `test-freekicks.js` (B2), `test-penalties.js` (B3) and `test-shootout.js` (B4 and the close of B3). Each change to an existing suite is listed with its reason at its checkpoint in `MATCHDAY-STAGE-B.md`. The measuring tools added are `tools/setpiece-balance.js`, `tools/freekick-check.js`, `tools/freekick-camera.js`, `tools/penalty-check.js`, `tools/penalty-camera.js` and `tools/shootout-check.js`, with their outputs in `tools/reference/`.

## 7. What comes next

* **Stage S, the substitutions feasibility study:** `SUBSTITUTIONS-FEASIBILITY.md`, for John's review. No substitution work is authorised.
* **Stage C1** does not begin until John has reviewed the study and the next steps are agreed.
* Nothing is merged into main, deployed or tagged without John's explicit approval.
