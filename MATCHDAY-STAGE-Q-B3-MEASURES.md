# Stage Q, Q-b3: spectacular moments. The measurements, and what John approved (14 December 2026)

Measured on the Q-b2 build (commit `1fd2643`, build `1.8.0-matchday-qb2`) before anything was changed, as the plan and John's instructions of 11 December require ("Please present the measurements and proposed adjustments for my approval before making any changes"). Nothing in this document is built yet. The tool is `tools/qb3-spectacular.js`; its outputs are `tools/reference/qb3-*.txt`.

## 1. How it was measured

* **One club's season, as its manager has it.** A whole season of a world is played (42 weeks: 960 league matches, 126 cup ties, 119 European ties), every match is built as the viewer builds it, and for each of the 64 league clubs every match of its own is counted: league and cups, about 34 matches, attempts by either side, since the manager watches both.
* **448 club seasons:** five worlds with substitution rules off (4242, 1717, 2468, 9090, 3131: 320 club seasons, 6,025 matches) and two with rules on (4242, 1717: 128 club seasons, 2,410 matches). Worlds 9090 and 3131 were used for nothing else in this stage.
* **A finish** is how a recorded attempt is struck. The attempt, its taker, its time and its outcome are the record's. **An opportunity** is an attempt whose circumstances allow the finish, whether or not it was drawn so. **Shown** means inside a highlight the match screen would play.
* The tool repeats the game's own conditions and is checked against the game: of 2,149 finishes drawn in the five rules-off worlds, two are not an opportunity by the tool's reading. Both are shots the goalkeeper tips round a post: his part of the picture is decided after the finish and re-draws the shot's line, and the tool reads the line as it ends up.

## 2. What a manager sees in a season today

**Rules off, 320 club seasons, about 34 matches each:**

| In one club's season | Attempts, on average | Middle season | Lowest to highest | A tenth of seasons have at most / at least | Seasons with none | Seasons with one or none | Shown | Goals | Seasons with no such goal |
|---|---|---|---|---|---|---|---|---|---|
| Diving headers | 3.6 | 4 | 0 to 10 | 1 / 6 | 3% | 15% | 3.6 | 1.7 | 17% |
| Overhead kicks | 1.0 | 1 | 0 to 4 | 0 / 2 | 34% | 72% | 1.0 | 0.1 | 88% |
| Bicycle kicks | 0.5 | 0 | 0 to 3 | 0 / 1 | 57% | 94% | 0.5 | under 0.05 | 98% |
| Overhead and bicycle kicks together | 1.5 | 1 | 0 to 5 | 0 / 3 | 19% | 56% | 1.5 | 0.1 | 86% |
| Chips over the keeper | 7.1 | 7 | 1 to 19 | 4 / 11 | 0% | 1% | 3.8 | 3.4 | 3% |
| Ordinary volleys | 23.0 | 23 | 10 to 42 | 16 / 30 | 0% | 0% | 20.9 | 5.1 | 1% |
| The goalkeeper's spectacular saves | 10.1 | 10 | 3 to 20 | | 0% | | 9.9 | | |

This is what John described on 11 December: "I don't want to play an entire season and see only one bicycle kick or three diving headers." The middle season has four diving headers and one overhead or bicycle kick; more than half of all seasons have no bicycle kick; one season in five has neither an overhead nor a bicycle kick.

(The overhead kick and the bicycle kick share one picture, as John accepted at C2c: a bicycle kick is the one where the ball comes from the goal side. Together they are what the manager sees.)

**Rules on, 128 club seasons:** diving headers 2.9, overhead and bicycle kicks together 1.2 (none in 30% of seasons), chips 6.0 (3.6 shown), ordinary volleys 19.1, spectacular saves 6.9. The shares are the same; the rules-on engine records about a fifth fewer headed and volleyed attempts.

**Variation between worlds** (rules off, the season averages of each of the five): diving headers 3.2 to 3.9; overhead and bicycle kicks 1.2 to 1.8; seasons with no overhead or bicycle kick 12 to 27%.

## 3. Attempts and goals, and what is shown

Every match of the five rules-off seasons (6,025):

| | Attempts | One in | Goals | Saved | Missed | Woodwork | Blocked | Shown | Of those not goals, shown |
|---|---|---|---|---|---|---|---|---|---|
| Diving headers | 635 | 9.5 matches | 293 | 78 | 184 | 53 | 27 | 99% | 337 of 342 |
| Overhead kicks | 185 | 33 matches | 23 | 40 | 83 | 17 | 22 | 97% | 157 of 162 |
| Bicycle kicks | 85 | 71 matches | 3 | 19 | 46 | 12 | 5 | 99% | 81 of 82 |
| Chips over the keeper | 1,244 | 4.8 matches | 598 | 0 | 596 | 50 | 0 | 54% | 74 of 646 (11%) |
| Ordinary volleys | 4,059 | 1.5 matches | 920 | 698 | 1,577 | 417 | 447 | 91% | 2,764 of 3,139 |

* **Priority in the highlights is not what keeps diving headers and overhead kicks rare.** They are shown 97 to 99% of the time, goal or not, because they are close-range chances. What keeps them rare is how often they are drawn.
* **Chips are different.** A chip that scores is shown as every goal is; a chip that misses is shown one time in nine. About seven happen in a season and under four are seen.
* **A mistake of mine in Q-b2, found here.** The Q-b2 choice of highlights was meant to give a small extra worth to a special finish. The code gives it to a chip and a bicycle kick, and looks for the diving header under a name it does not have, and not for the overhead kick at all. Measured, it cost almost nothing (the figures above), but it was not what I described. It is corrected with the tuning below.

## 4. Opportunities, and the limits

Rules off, 6,025 matches:

| | Opportunities | In a club's season | Drawn so | Drawn as an ordinary header, volley or shot | Turned down by the share | By the limit of two moments a match | By the limit of one overhead kick a match |
|---|---|---|---|---|---|---|---|
| A diving header: a header within 13 m from a cross or a pass | 3,652 | 20.7 | 635 (17%) | 3,017 | 3,002 | 15 | |
| An overhead or bicycle kick: a volley within 16 m, the ball coming across the man | 1,745 | 9.9 | 270 (15%) | 1,475 | 1,429 | 8 | 38 |
| A chip: through on goal, 11 to 20 m out, the keeper off his line | 5,621 | 31.9 | 1,244 (22%) | 4,377 | 4,377 | (not limited) | |

* **There are plenty of suitable opportunities drawn as ordinary headers and volleys:** about 21 a season for a diving header and 10 for an overhead kick. The share (the dice) turns nearly all of them down.
* **The limits do almost nothing.** Together they turn away 61 of 5,397 opportunities, about 1 in 100. A match reaches the limit of two in 8% of matches, mostly through the goalkeeper's saves, which share it. With the limit at three (tried in three worlds) the keeper makes 3 to 5% more spectacular saves and nothing else changes.
* **How many a match has today:** none of these finishes in 86% of matches, one in 13%, two in 1%.
* **With substitution rules on, the limits are kept for each half separately,** because a match with a half-time decision is built a half at a time. So a rules-on match can have three or four spectacular moments: 0.5% of them do today. That is not what "at most two a match" says, and it is corrected with the tuning below.

## 5. What John approved (14 December 2026)

I put the measurements and three choices of frequency to him, with the season figures each would give. His answers:

| I asked | John's answer |
|---|---|
| Which frequencies: A (about 6 diving headers and 3 overhead or bicycle kicks a season), B (about 8, and 4 to 5), or as they are | "B: about 8 and 4 to 5" |
| Should every diving header, overhead kick, bicycle kick and chip be shown, whatever came of it | "Yes, always show them" |
| The two limits: keep both, allow a second overhead kick in a match, or allow three moments a match | "Allow a second overhead kick" |
| May I run straight on into Q-b4 after the tuning and bring both previews together | "Yes, run on into Q-b4" |

**Option B, as measured before his choice** (three worlds with rules off, 192 club seasons, with the shares replaced in memory and one overhead kick a match still the limit):

| In one club's season | Today | Option B |
|---|---|---|
| Diving headers: attempts | 3.6 | 7.9 (middle season 8; 2 to 18; a tenth of seasons 5 or fewer, a tenth 11 or more) |
| Diving headers: goals | 1.7 | 3.5 |
| Overhead and bicycle kicks: attempts | 1.5 | 4.4 (middle season 4; 0 to 12; a tenth 2 or fewer, a tenth 7 or more) |
| Seasons with no overhead or bicycle kick | 19% | 1% |
| Overhead and bicycle kicks: goals | 0.1 | 0.6 |
| Seasons with no such goal | 86% | 52% |
| The goalkeeper's spectacular saves | 10.1 | 9.0 (the finishes come first in the limit of two) |
| Matches with one of these finishes | 13% | 26% |
| Matches with two | 1% | 5% |

With rules on (one world): 6.8 diving headers and 3.6 overhead or bicycle kicks a season.

## 6. What is to be built, on that approval

All of it behind one development switch (`MD.STYLE.qb3`); with it off the build is the Q-b2 build exactly, held by a fingerprint taken before any change (`tools/reference/qb2-programme-fingerprint.json`).

1. **The shares:** of headers within 13 m from a cross or a pass, 40% are met diving (17% today). Of volleys within 16 m with the ball coming across the man, 50% are met overhead (20%), and for one the record makes a goal, 60% of that (35%).
2. **The limits:** two spectacular moments a match, as now. Two of them may be overhead or bicycle kicks (one today). With substitution rules on, the limits hold for the match and not for each half.
3. **The highlights:** every diving header, overhead kick, bicycle kick and chip is shown, whatever came of it. The naming mistake of section 3 is corrected.
4. **Nothing else.** The chip's share (22%) and the conditions for each finish are as they are. No attempt, goal, scorer, save or statistic changes: the record is the same with the switch on and off, and a permanent test will hold that, the approved frequencies within a band, the limits in every match with rules off and on, and every spectacular attempt in a highlight.

The frequencies will be measured again on the build and reported beside these, since a second overhead kick in a match was not part of the figures above.
