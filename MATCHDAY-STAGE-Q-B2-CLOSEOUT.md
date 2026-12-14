# Stage Q, Q-b2 closeout, and the road from here (13 and 14 December 2026)

Q-b2 is closed at its checkpoint: commit `1fd2643`, build `1.8.0-matchday-qb2` (`MATCHDAY-STAGE-Q-B2.md`). No code, test or built file was changed for the closeout. This note records John's decisions in his words, the one measurement the checkpoint report left for the closeout, and what follows.

## 1. John's message of 13 December 2026, 23:27, in his words

> 1. Pace: 1.7 looked the best visually
> 2. Leave it
> 3. ok
> 4. leave for Q-c, but please leave on the backlog
>
> I want to commercially release soon, please proceed and move us towards that quicker

The four numbers answer the four decisions of the checkpoint report (section 11):

| | The decision asked | John's answer | What it does |
|---|---|---|---|
| 1 | The pace: Existing, 2.0, 1.7 or 1.5 | "1.7 looked the best visually" | 1.7 is the game's pace. It is already what the build plays. The other pace buttons stay on the Development card for comparison, in development builds only |
| 2 | The floor in a dull match (Q27) | "Leave it" | Nothing is shown to fill a dull match. Q27 is closed as decided |
| 3 | The booking notice at 1.7 s | "ok" | Kept |
| 4 | Q23, the free kick after a sending-off | "leave for Q-c, but please leave on the backlog" | Q23 stays on the backlog, for Q-c |

## 2. The road from here: the questions I asked, and his answers

"Please proceed and move us towards that quicker" could have meant cutting the plan, so I asked (13 December, 23:29, after his "Ask now!"). His answers:

| I asked | John's answer |
|---|---|
| How much of the remaining visual polish before release: the essentials in one checkpoint, the plan's three checkpoints, or none | "As planned, three checkpoints" |
| The interface and screen changes he has in mind | "Let's finish the graphics first, the interface stuff can come later" |
| The performance bar for release: the existing lines, the plan's 300 ms, or his own judgement on the Galaxy | "300 ms as planned" |
| Start planning Milestone 5 (commercial release preparation) now, alongside Stage Q | "Not yet" |

So the plan stands as it was: nothing is cut. What changes is the waiting. On 14 December he approved running straight on from Q-b3 into Q-b4 and bringing him both previews together (`MATCHDAY-STAGE-Q-B3-MEASURES.md`, section 5). When the interface checkpoint (Q-b5) comes is his to say; "later" is recorded as after the graphics, and nothing more is read into it.

## 3. The measurement left for the closeout: stationary possession over whole matches

The checkpoint report said (section 2.4) that the offside free kick's wait was most of what remained of unnatural stationary possession, and that I would measure it rather than claim it. Measured with the Q-b1 closeout's own script and samples (`tools/qb1-stationary-whole.js`; 12 whole matches a sample, every picture; the output is `tools/reference/qb2-stationary-whole-matches.txt`).

**Unnatural stationary possession, a match.** Each cell: before Q-b1 → the Q-b1 closeout → now.

| | Seed 4242 | Seed 1717 | Seed 2468 (independent) | Seed 4242, rules on |
|---|---|---|---|---|
| Original definition (the offside free kick's wait counted) | 39.3 → 4.9 → **1.0** (97.5% fewer) | 44.6 → 6.4 → **1.6** (96.4% fewer) | 40.9 → 5.7 → **1.0** (97.6% fewer) | 46.7 → 6.5 → **2.4** (94.9% fewer) |
| Revised definition (that wait is a stoppage) | 35.5 → 1.2 → **1.0** | 39.8 → 1.6 → **1.6** | 36.3 → 1.1 → **1.0** | 41.8 → 1.7 → **2.4** |
| The offside waits themselves | 3.8 → 3.8 → **0.0** | 4.8 → 4.8 → **0.0** | 4.6 → 4.6 → **0.0** | 4.8 → 4.8 → **0.0** |

* **The 90% target is now met on the original definition too,** on every sample (94.9 to 97.6% fewer; it was 85.6 to 87.4% at the Q-b1 closeout). The offside wait no longer exists as a stationary possession: the ball is placed and taken.
* **With substitution rules on, the rest rose from 1.7 to 2.4 a match** (20 to 29 in the 12 matches). The rise is a man receiving the ball and standing a second or more before he plays it (2 to 7 in the 12 matches). With rules off there is no rise. It is small, it is in the rules-on preview only, and I have not looked for its cause yet; it is recorded on the backlog as Q28 and will be looked at with the Q-b closing measures.

## 4. Where things stand

* Q-b2: closed at `1fd2643`. Every earlier checkpoint is kept.
* Q-b3: measured, and the frequencies approved by John on 14 December (`MATCHDAY-STAGE-Q-B3-MEASURES.md`). Tuning begins after this note is committed, behind its own switch.
* Q-b4: follows straight on, behind its own switch.
* Nothing is merged into main, deployed or tagged. The frozen branches and tags are unchanged.
