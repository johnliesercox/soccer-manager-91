# Stage Q, Q-b5c: proposed layout for the pre-match comparison (UI09) and Back to club (UI10) (17 December 2026)

**Nothing is built. This is a layout for your decision, as you asked.** The game is unchanged: build `1.8.0-matchday-qb5b`, code as at commit `3da3fef`.

* **The proposal:** Play the match on Home opens a new Pre-match screen. It shows the comparison, a short digest of your scout's report and your own team. Nothing is played until you choose how to follow the match. Back to club leaves it with nothing done.
* **The pictures** are in `Q-b5c proposed pre-match layout.html`: fifteen pictures at phone width, from real games.
* **Every figure in them is real,** read from the game by the engine's own functions. Your figures are the ones already on your Squad screen.
* **On a phone 700 points high the whole comparison, the three match options and Back to club are on the screen on arrival,** before anything is scrolled.
* **The engine file would not be changed,** and nothing new would be saved.
* **I need two decisions from you** (section 6). Nothing is built until you have agreed the layout.

---

## 1. Your instruction

Your message of 17 December 2026, 10:34, is kept word for word in `MATCHDAY-STAGE-Q-B5B-APPROVAL.md`. The words this answers:

> As previously agreed, I would like to see the proposed pre-match layout at phone size before implementation begins.

> Please also ensure the comparison reflects my current team selection, formation and tactics.

> Entering and leaving the pre-match screen must not advance the week, simulate the match, consume game random numbers, process financial transactions or otherwise alter the game.

> I'm happy for the pre-match layout to show where all three options will eventually sit, but there is no need to bring forward the implementation of the text-based viewer.

## 2. The new step (UI10)

**Today** the week is played and saved the moment you press Play the match. The Matchday screen comes after that, so the result already exists and there is nothing to go back to.

**Proposed:**

| Kind of game | On Home | On Pre-match | What plays the week |
|---|---|---|---|
| One manager | Play the match | Watch, Text, Instant; Back to club | Pressing Watch, Text or Instant |
| Hot-seat | Play the match (today: Ready for kick-off) | Ready for kick-off; Back to club | The last manager pressing Ready for kick-off, as now |
| Rules-on preview, one manager | Play the match | Watch the first half, Straight to the team talk, Keep the team; Back to club | Pressing one of the three |

* **The number of taps is the same as now** in a one-manager game: Play the match, then Instant result (or Watch).
* **Back to club** returns to Home. The menu stays on the screen too, so Squad is one tap away. When you come back, the comparison has followed your changes.
* **Entering and leaving writes nothing.** The screen only reads the game. Section 5 has the check.
* **A week with no match** is as now: Home's button plays the week and there is no Pre-match screen.
* **Two matches in a week:** both comparisons are on the one screen. The choice is for the first match; the European tie is then offered on the Matchday screen as it is today.
* **Hot-seat:** each manager sees only their own Pre-match screen, on their own turn. Each still chooses how to follow their match when the phone comes back to them, as now.

## 3. The screen (UI09)

Three cards, in this order.

**Team comparison.** Your side in amber, theirs in blue, a pair of bars and two figures for each of Overall, Defence, Midfield and Attack.

| Your scout | Their figures shown |
|---|---|
| Useless | None |
| Average | Overall |
| Good | Overall, defence, midfield, attack |
| Excellent | The same figures as Good |
| Any grade, against another human manager | None, ever |

* **Your own four figures are always shown.** Defence, midfield and attack are the Squad screen's figures for the eleven and formation you have picked. A European tie uses your European eleven.
* **Their figures are for the eleven they would field today.** This is the same eleven the scout's report already compares with yours in words.
* **Overall** is the engine's own single figure for an eleven: the three lines together, midfield counting for 40% and attack and defence for 30% each. The report's "stronger, level, weaker" is already worked from it.
* **One scale for every bar, 0 to 100, starting at zero.** At the start of a game Division 4 sides run from about 28 to 51 and Division 1 sides from about 62 to 87; the highest figure found at the start of a game is 96 (a club abroad), and 97 for the strongest English side in a five-man defence. A figure above 100 would fill its bar and still be shown as a number.
* **Where a figure is not shown, the screen says why** in one line, in the words the game already uses for such things ("they depend on your scout's grade (yours is Average)").

**From your scout.** A digest of the existing report, limited to what your scout's grade already allows. It adds nothing new and leaves the full report a button away.

| Line | From |
|---|---|
| Known for | Any grade (replaced by Their style from Good) |
| Missing | Average |
| Their style; the passing they will use against you | Good |
| Mentality on the day; In form | Excellent |

**Your team.** What Home shows today, carried onto this screen: Selected, Match plan, the Goal replays switch, and in the rules-on preview the substitutes with the stand-in line and the planned changes. If fewer than eleven fit players are picked, it says so here before kick-off (today a brief message after you press Play).

## 4. Your requirements, one by one

| You asked for | In the layout |
|---|---|
| My own team's defence, midfield and attack | Always shown, with an overall figure |
| Opposition strength by scout grade: Useless none; Average overall with an equivalent for my team; Good the three lines; Excellent the same with that grade's extra intelligence | As the table in section 3. The rule of who may see what stays the engine's own: a figure appears exactly where the report already gives the words |
| Amber for my team, blue for the opposition | Yes, bars and figures |
| Consistent scales | One fixed scale, 0 to 100, from zero, on every bar of every screen |
| Existing tactical intelligence where the scout allows | The digest card; nothing beyond the existing report |
| Privacy between human managers | No figures, tactics or comparison for another manager's side at any grade |
| Reflects my selection, formation and tactics | Selection and formation move the bars. Tactics: decision 1 below |
| Entering and leaving alters nothing | The screen only reads. Checked for the reading (section 5); the build's own suite would hold it for the screen |
| All three match options, the text match not brought forward | The row at the foot. Text takes the middle place at Q-b5d; until then the row has two buttons |
| Rules-on preview, preferred substitutes and stand-ins, hot-seat safeguards kept | Sections 5 and 6 of the page. The team talk, the stand-in rule and the hand-over between managers are as they are now |

## 5. Checked against the game

`tools/qb5c-proposal/figures.js` (read only; its output is kept in `tools/reference/qb5c-proposal-figures.txt`):

* **Figures and the report's words never point opposite ways.** Four clubs, one from each division, a season each, 138 fixtures with an Excellent scout. Where the report says level, the whole figures sometimes differ by a point or two (17 of 138 overall, 62 of 414 lines); that is the report's band of 3 to 4%, not a disagreement.
* **A club with a human manager:** no figure at any of the four grades.
* **Your plan's lines** are the match's own arithmetic, for all nine plans of mentality and pressing.
* **Reading changes nothing.** The game is the same text before and after ten readings, and the week then played is the same week as in a game never read. Checked in the standard game and with the substitution rules on.

`tools/qb5c-proposal/pictures.js`, in a real browser (`tools/reference/qb5c-proposal-fit.txt`):

* **Every proposed screen fits** at 360, 375, 384 and 412 points: 52 of 52, including the two longest club names in the game meeting each other and figures of three digits. The measurement was shown to catch three faults put in on purpose before it was trusted.

## 6. Decisions I need from you

**1. Your match plan in the comparison (section 3 of the page).** Mentality and pressing move your lines in the match itself; passing and shooting do not.

* **A, recommended:** the bars compare the two elevens like for like, and one line beneath says where your plan puts your lines in the match ("With Attacking, High press in your match plan, your lines play at defence 34, midfield 48, attack 48 in the match"). It appears only when the plan moves something.
* **B:** the amber bars themselves include the plan. Your figures then differ from the Squad screen's, and your side with its plan is set against theirs without one, because only an Excellent scout knows their mentality.

**2. The rules-on preview (section 6 of the page).** In that build the first choice after kick-off is about the first half.

* **A, recommended:** the three choices that follow Play the match today (Watch the first half, Straight to the team talk, Keep the team) sit in the row at the foot. Same number of taps; everything after them as now.
* **B:** a single Kick off button, then today's screen with those three choices. One more tap; nothing else moved.

**Settled as follows unless you say otherwise:**

* Whole numbers, as on the Squad screen.
* The Scout report itself is not changed. It keeps its words; the figures are on Pre-match.
* Home's button reads Play the match in a hot-seat game as well, so that Ready for kick-off is not on two buttons in a row.
* The Goal replays switch moves here from the Matchday screen, and stays there for a second match.

## 7. Two things you should know

* **Figures say more than the three words do.** What that is worth to a manager over a season is not measured yet. As agreed, the scouting balance is measured again against your six limits before the checkpoint closes, with a manager who reads the figures. If a limit were passed I would bring it to you before closing.
* **The staff wage gap (Q32) applies to this screen as it does to the report.** Until Q-b5e, an Excellent scout can still be hired for the look and dismissed before the week is played.

## 8. If you approve: what is built and how it is tested

* **Changed:** `ui.html` (the screen and Home's button), `src/matchday/matchday-ui.js` (the chosen way of following the first match is carried into matchday), `sw.js` (the build becomes `1.8.0-matchday-qb5c`).
* **Not changed:** the engine file, the save format, the Scout report, the team talk, the match viewer, and the Matchday screen where it still appears (a second match in the week, and a hot-seat game).
* **A new suite:** your figures equal the Squad screen's; theirs by grade, and never for a human manager; the screen follows a change of eleven, formation or plan; entering and leaving ten times leaves the saved game the same text, the week not advanced, no money moved and no random number drawn, in the standard game, the rules-on preview and for each manager of a hot-seat game; closing the game on the screen and opening it again returns to Home with nothing played; the week played from Pre-match is the same week the present build plays from the same game.
* **A layout suite** in a real browser at 360 to 412 points.
* **Existing suites:** about thirty test and tool files press Play to play a week. Each needs the one extra step, written down in the file. No acceptance limit changes.
* **The full regression** through the runner, with all prerequisites.

## 9. The pictures

`Q-b5c proposed pre-match layout.html`, made again by `tools/qb5c-proposal/` (`pictures.js`, then `page.py`; not part of the game).

| Section | Game | Set for the picture |
|---|---|---|
| 1 | Blackpool, week 13, away to Darlington | An Excellent scout |
| 2 | The same week | The scout's grade, four ways |
| 3 | The same week | An Excellent scout; the plan Attacking, High press |
| 4 | Arsenal, week 5: Manchester City (H), then Ajax (A) | An Excellent scout |
| 5 | Two managers: Blackpool and Hartlepool United, weeks 13 and 18 | An Excellent scout in the second picture |
| 6 | Rules-on preview: Blackpool, week 20, home to Doncaster Rovers | Two substitutes named in week 1; a Good scout |
| 7 | First picture: the week of section 2. Second picture: Wolverhampton Wanderers away to Brighton & Hove Albion, week 6 | First: a Good scout. Second: an Excellent scout; a full plan |

Nothing else was decided in any of these games; each eleven was picked by the game's own selector.

## 10. Estimate

Unchanged. Q-b5c stays at the two days in the plan, this proposal included.
