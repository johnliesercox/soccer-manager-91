# Stage Q, Q-b5e: consolidated implementation plan and the time-weighted youth coach proposal

**17 December 2026, late evening. For John's agreement. Nothing in this note is built.** It answers his message of 22:21
(`MATCHDAY-STAGE-Q-B5D-APPROVAL.md`, sections 5, 6 and 8). The game is still build `1.8.0-matchday-qb5d`; the engine file and the
save format are as he approved them at Q-b5d. The worked youth coach cases come from `tools/qb5e-proposal/youth-coach.js`, which
runs the engine's own youth intake from a scratch copy and changes nothing in the game.

## 1. In short

* **Every requirement in his message is confirmed as he wrote it.** Section 3 restates each item with how it will be built and
  tested. Four things found while planning change how an item is built, not what it does (section 4).
* **One decision is needed: the youth coach calculation (section 5).** Recommended: the intake goes by the **average grade of
  youth coach over the whole season**, each week counting at the grade paid for it. Potential rises by 4 points for each grade of
  that average, rounded to a whole point; the extra prospect comes when the average is 1.5 or more (nearer Good than Average).
  A youth coach kept unchanged all season gives exactly today's intake. One hired for the final week only gives the intake of no
  youth coach. One dismissed four weeks before the summer keeps 11 of the 12 points and the extra prospect (today he loses both).
* **Switches.** Each new rule has its own switch, on in the customer build, the development build and the rules-on preview. With
  them off the game is the game of Q-b5d, and the established fingerprints are compared that way at every commit. The two starting
  youth players stay an option of game creation, which the New game screen turns on.
* **Estimate: 2.5 working days confirmed**, with one risk named in section 9 that could add up to half a day. I will say at once
  if it does.

## 2. What is not changed

The match engine, the save format's shape, the graphical matchday, the text match, the approved screens (other than the lines
named in section 7), the scouting restrictions on what each grade may see, youth wages, development and promotion, the annual
intake, the youth team limit of ten, computer clubs (no youth teams, no ground ageing, no staff changes), and every regression and
performance limit. No Mixpanel event is added.

## 3. Each item, as agreed

### 3.1 UI13 with Q33: scout search

**As agreed:** Useless 5, Average 10, Good 20 (as today); Excellent every matching player, 40 to a page. The repeated search
loophole closed; the existing restrictions kept; trivial changes to a brief must not get round the limits; no game random number
used.

**Today:** only the Useless scout's list is drawn by chance. He shuffles the players who fit and keeps five, so asking again gives
new names (ten searches of one brief gave 47 different players), and every shuffle draws on the game's own random numbers, so a
search changes the results of later matches. The other grades already give the same list for the same brief: the best by skill.

**Planned:**
* The Useless scout's five are the five who fit the brief with the lowest "noticed this week" number: a number for each player
  worked out from the game's id, the season, the week, the searching club and the player, with no random number of the game's
  drawn. The same brief in the same week gives the same five, after a reload too; a new week gives a new five.
* **Trivial changes.** A change that leaves the same players fitting (Any skill to 30+ when none of the five is below 30, for
  example) gives the same five. A genuinely different brief (another position, another age band) gives the five he would find for
  that brief, which is how every grade works today. What a list shows is a player's club, skill, age and value, which the
  "browse a club" page already shows for every club in the league at any grade; potential stays hidden from a Useless scout. So a
  manager who sweeps through many briefs learns nothing that is otherwise hidden.
* **Excellent:** every player who fits (his reach is unchanged: the whole league and Europe), in today's order, 40 to a page, with
  Previous and Next (44 points high) and the line "Showing 41 to 80 of 123, page 2 of 4".
* **Kept as today:** the stored report that lets a Good scout see potential keeps at most the first 40 names (section 4.2).

**Tested:** ten searches of one brief give one list at every grade; the same after a save and reload; a new list the next week;
the Useless five always fit the brief; a search draws no random number (the game identical week by week with and without
searches); an Excellent search lists every player who fits exactly once across its pages; Average and Good return exactly what
they return today; the For sale list is untouched.

### 3.2 UI17: the ledger from 200 to 400 entries

**As agreed:** 400 entries; the Summary, Forecast and Statement layouts kept; older saves show only the history actually available,
nothing reconstructed.

**Planned:** the engine keeps the latest 400 movements of each club with a human manager. The statement's own copy of the limit
(`LEDGER_CAP` in `ui.html`) is read from the engine instead, so the two cannot part. A game saved when the limit was 200 and whose
ledger had already reached it is marked as having lost its earlier history when it is first loaded (section 4.1), so its statement
still says that earlier weeks are not on record and marks its oldest week as partial. It then simply keeps more from that point
on.

**Storage, measured on a played game:** a movement takes about 51 characters in the saved game, so 200 more add about 10 KB per
manager to a saved game of about 800 KB (about 1.3%); in a hot-seat game of eight managers about 80 KB. Saves are compressed; the
compressed figure, and a check that eight named saves of an eight-manager game still fit, will be measured on the build. In a quiet
season 200 movements cover about 44 weeks; 400 about two seasons.

**Tested:** over three seasons with transfers, loans and building, the statement reconciles to the pound at 400 entries (each
week's close is the previous close plus its movement, the last close is the balance); a save from Q-b5d with a full ledger of 200
shows exactly the weeks it holds and says earlier ones are not on record; a save with fewer than 200 shows its whole history as
complete; the size added is reported.

### 3.3 UI18: ground safety

**As agreed:** safety work at 15p a seat a safety point (from 40p); starting safety 60 + 25 x prestige / 64, with the existing
plus or minus 8; Fallen giant starts at 50. Kept: deterioration of 0.25 a week, crowd trouble, fines, board confidence, capacity
restrictions, the Fallen giant's ground and upkeep. The new price applies to existing games without changing their safety. No
wider change.

**Planned:** two figures and one line of the Fallen giant's set-up. The existing minimum charge of £5,000 for a job and the rounding
to £500 are kept (at 15p the minimum never applies to the +10 and +25 jobs on the Ground screen, since the smallest ground in the
game holds 4,000).

| Ground | +10 now | +10 at 15p | +25 now | +25 at 15p |
|---|---:|---:|---:|---:|
| 4,000 (smallest) | £16,000 | £6,000 | £40,000 | £15,000 |
| 7,200 (Division 4 median) | £29,000 | £11,000 | £72,000 | £27,000 |
| 33,300 (Division 1 median) | £133,000 | £50,000 | £333,000 | £125,000 |
| 43,300 (Liverpool as Fallen giant) | £173,000 | £65,000 | £433,000 | £162,500 |

**Tested:** starting safety counted over 200 new games for each division follows the agreed rule; every Fallen giant starts at 50
with its ground and upkeep as today; sample grounds priced as above; an existing save loads with every club's safety unchanged and
is charged the new price; with the same safety, deterioration, crowd trouble, fines, confidence and the restriction give exactly
what they give today (the same code, compared with the switch off).

### 3.4 UI21 with Q32: staff wages

**As agreed:** for each role, the highest grade employed during the week sets that week's wage; changes free at any time; the
Staff screen says the wage committed for this week and the ongoing weekly wage; no double charging; nothing retrospective on
existing saves; the forecast and statement correct.

**Planned:** for each club with a human manager the game notes, role by role, the highest grade employed since the week was last
settled. Hiring raises the note; dismissing changes only the ongoing wage. When the week is settled it is charged at the noted
grades, once, and the note starts again from the staff then employed. Changes made in the summer count towards week 1. The note
is part of the saved game, so a reload, closing the game or passing the phone keeps it. An older save gets its note on loading,
set to the staff it has, so its next week is charged exactly as today. A manager who changes club starts a note at the new club
from its staff. Coach and physio: their work is done at the settlement by the grade then employed, so the rule only makes sure
nobody pays less than the grade he had.

The forecast counts this week's committed wage for the week in hand and the ongoing wage for the weeks after; the full-season
operating forecast stays "a full season on the club's current structure" at the ongoing wage. The statement needs nothing new: it
shows what was charged.

**Tested:** the exploit run again in Division 4: an Excellent scout hired, his report and a search read, then made Useless before
the week is played, is charged the week's £1,780, not £660. Hire and keep: charged once. Dismiss and rehire in one week: charged
once, at the higher grade. Staff never changed: the same wages as today, week by week over three seasons. A save and reload in
the middle of a week keeps the note. Forecast: after a change in the middle of the week, its figure for this week and the next
equal what the game then charges, to the pound. Hot-seat: each manager's note is his own club's, and one manager's Staff screen
shows nothing of another's.

### 3.5 UI21 with Q32: the youth coach

The decision is in section 5. Nothing of it is built until he has agreed it.

### 3.6 UI22: two starting youth players

**As agreed:** two youth team players from Season 1, Week 1 at each human manager's starting club; made by the existing intake;
realistic ages, skills and potential; youth wages, capacity, development, promotion and the annual intake kept; nothing added to
existing saves; no computer academies; ordinary prospects, not first-team answers.

**Planned:** at game creation, after each kind of start has set up its clubs, the intake's own player maker makes two for each
human manager's club, for its academy (grade 1) and youth coach (none) as they stand, at that club's division. One is a
goalkeeper if the club has fewer than two (the intake's own rule). In Relegation scrap they are at the club taken over at
Christmas. They are paid £40 a week each from the first week. The Youth screen gains "Next intake: the end of this season" whether
or not the team is empty. An option of game creation, on from the New game screen; without it a game is made exactly as today.

Measured earlier for a Division 4 club (the Q-b5 scope review, section 3.8): skill 15 to 33 (mean 23), ages 16 to 18, 10 to 20
points of room to grow (mean 15), where a Division 4 first team averages about 33.

**Tested:** a new game of each of the five kinds of start, with one to eight managers, has exactly two youth players at each human
manager's club and none at any computer club; their ages, skill and potential lie inside the intake's range (counted over 200 new
games); a save made before this loads with its youth team as it was; the first summer intake still arrives and the limit of ten
holds; a game made without the option is today's game.

## 4. Found while planning

**4.1 The statement would read an older save as complete.** It decides whether earlier weeks are missing by whether the ledger is
shorter than the limit. Raising the limit to 400 would make a save that had already lost its earlier weeks (200 entries) look
complete, which is the history-invention John ruled out. Hence the mark made when such a save is first loaded (3.2).

**4.2 Paging could hand a Good scout more than today.** A Good scout sees the potential of the players in his latest search. If an
Excellent search stored every name it found (hundreds) and the manager then dropped to a Good scout, he would see the potential of
all of them at the Good wage. So the stored report keeps the first 40 names, as today; the pages are only what is shown.

**4.3 A Useless scout's search moves later results in the standard game as well.** The shuffle draws on the shared random numbers,
so the matches after a search are not the matches there would have been. The fix stops that (3.1). It means games in which a
Useless scout searches play differently from today from the first search on; games without such a search are unchanged.

**4.4 A youth coach of "None" is paid.** The None button costs £80 a week in Division 4 (the lowest staff rate). That is how the
game is today and is not changed; it appears in the wages of the cases below.

## 5. The time-weighted youth coach: recommended calculation

**What the youth coach does today.** Two things, read once, from the youth coach employed when the season ends:
* **Number:** a Good or Excellent youth coach adds one prospect to the intake (academy grade 1 gives one, grade 4 gives four).
* **Potential:** every prospect's room to grow is 8 to 18 points at random, plus 4 for each grade of youth coach (Average 4, Good
  8, Excellent 12), plus 2 for each academy grade. Skill is not affected by the youth coach.

He also speeds the weekly development of the players already in the youth team. That is decided each week by the coach employed
that week, which is paid for that week, so it is already proportionate and is not changed.

**Recommended.**
* **The season's youth coaching, G:** the average, over the weeks settled this season, of the grade charged for each week (0 none,
  1 Average, 2 Good, 3 Excellent). Under the approved wage rule a week counts at the highest grade employed in it, so each week
  counts at exactly the grade paid for.
* **Potential:** each prospect gets round(4 x G) points instead of 4 x the grade at the end of the season. Its other parts (the
  8 to 18 and the academy's 2 a grade) are unchanged.
* **Number:** one extra prospect when G is 1.5 or more, that is when the season's average is nearer Good than Average.
* After the intake the season's record starts again.

**Why this one.** It is one number, worked out the same way as the wage, and shown to the manager. It rewards weeks of employment,
not the timing of a hire. A youth coach kept unchanged all season gives exactly today's intake, to the random number (G is then
his grade, and the intake draws the same numbers), so nothing changes for anyone not exploiting the timing. It needs one small
record per club and no new random number.

**The cases.** Academy grade 1, Division 4. Measured on the engine's own intake, 4,000 intakes a line; "room" is the average points
of potential above skill. Wages are the youth coach's for the season at Division 4 rates.

| Case | Weeks | G | Proposed | Today |
|---|---|---:|---|---|
| 1. No youth coach | none all season | 0.00 | 1 prospect, room 15 | 1 prospect, room 15 (wages £3,360) |
| 2. Excellent all season | Excellent 1 to 42 | 3.00 | 2 prospects, room 27 | the same (wages £50,400) |
| 3. Upgrade halfway | Average 1 to 21, Excellent 22 to 42 | 2.00 | 2 prospects, room 23 | 2 prospects, room 27 (wages £30,450) |
| 3. Upgrade halfway from none | none 1 to 21, Excellent 22 to 42 | 1.50 | 2 prospects, room 21 | 2 prospects, room 27 (wages £26,880) |
| 4. Excellent dismissed shortly before the intake | Excellent 1 to 38, none 39 to 42 | 2.71 | 2 prospects, room 26 | 1 prospect, room 15 (wages £45,920) |
| 4. His earlier example: one week without | Excellent all season but week 30 | 2.93 | 2 prospects, room 27 | the same (wages £49,280) |
| 5. Excellent for the final week only | none 1 to 41, Excellent 42 | 0.07 | 1 prospect, room 15 | 2 prospects, room 27 (wages £4,480) |
| 6. Several changes | none 1 to 10, Good 11 to 25, Excellent 26 to 30, Average 31 to 42 | 1.36 | 1 prospect, room 20 | 1 prospect, room 19 (wages £18,800) |
| 6. Several changes, with one for a moment | Good 1 to 5, Excellent 6 (hired and dismissed within the week: paid, so counted), Good 7 to 12, Excellent 13 to 34, Good 35 to 42 | 2.55 | 2 prospects, room 25 | 2 prospects, room 23 (wages £39,000) |

**7. Existing saves and managers changing clubs.**
* **A save from before Q-b5e** has no record. When it is first loaded, the weeks already settled that season are counted at the
  grade of youth coach employed at that moment, which is what today's rule assumes in any case. Nothing is charged. From then on
  each week counts as it is paid. Opened in week 30 with an Excellent youth coach who stays: G 3.00, the intake of today. Opened in
  week 30 with none, Excellent hired for the last two weeks: G 0.14, 1 prospect, room 16 (today 2 and 27).
* **A manager who changes club** takes over that club's record for the season; the record belongs to the club's academy, not the
  manager. A computer club has no youth coach, so its weeks count as none. Moving in week 25 and hiring Excellent at once: G 1.29,
  1 prospect, room 20. Relegation scrap (the club is taken over in week 20) with Excellent hired at once: G 1.64, 2 prospects,
  room 22. From the next season he has the full benefit of whoever he employs.
* **The club he leaves** passes to the computer, which keeps no youth team, as today.
* **Hot-seat:** each club keeps its own record; nothing about one manager's youth coach is shown to another.

**Alternatives considered and not recommended.**
* **The second half of the season only:** half the weeks to pay for. An Excellent youth coach for weeks 22 to 42 would give the
  full benefit for less than half the wages, which keeps part of the exploit.
* **The extra prospect at an average of 2 (today's line of Good) instead of 1.5:** stricter, but a Good youth coach kept all
  season except one week at Average (G 1.98) would lose the extra prospect, the sort of cliff John asked to avoid.
* **A chance of an extra prospect in proportion to G:** smoother, but it draws a random number and makes the reward luck.

**On the screens (worded at the checkpoint, shown at phone size).** The Youth screen gains a line "Youth coaching this season:
2.4 of 3, over 30 weeks" and a factual sentence: "The summer intake goes by the youth coach over the whole season, each week at
the grade paid for. An average of 1.5 or more adds a prospect; each grade of the average adds about 4 points to how far every
prospect can go." The youth coach's lines on the Staff screen say the same in brief. No advice on whom to hire.

**Tested (once agreed):** each case above run as a real season in the game gives the G and the intake shown; a youth coach kept
unchanged gives the identical intake with the rule on and off; the last-week exploit is closed; the record survives a save and
reload; an older save's first load fills the record as described; a change of club takes over the club's record.

## 6. Keeping the changes apart, and the switches

**Commits, each pushed as work in progress, each with its own tests:**
1. The switches and the test switch, with nothing yet behind them; the established fingerprints shown unchanged.
2. UI13 with Q33 (search).
3. UI17 (ledger).
4. UI18 (safety).
5. UI21 staff wages, with the Staff screen and the forecast.
6. UI21 youth coach, only after John agrees section 5.
7. UI22 (starting youth players), with the Youth screen line.
8. Cross-checks, the balance comparison, the full regression, pictures and the checkpoint report.

**Switches.** One per rule (search, ledger, safety, staff wage, youth coach), on in all three builds; the starting youth players
are an option of game creation. As with the existing `?rules=1.7` and `?rules=1.8` test switches, a page opened with
`?rules=qb5d` plays the rules as approved at Q-b5d, with all five off and no starting youth players. With the switches off the game
writes none of the new fields.

**The established fingerprints.** The suites that compare whole games with a recorded reference (the rules-off and rules-on
season fingerprints and the reload checks among them) run with the Q-b5e rules off and must match exactly. That is a change to
those suites, made only to name the rules they were recorded under, and documented in each. Then, with each rule on alone:
* **Ledger, staff wage, youth coach, search:** with the action each one depends on absent (no staff change, no search, and the new
  fields left out of the comparison), the game is identical week by week to the game with the rule off. This shows each rule does
  nothing but what it is for.
* **Starting safety and the starting youth players** change a game by design (a higher start means fewer crowd-trouble draws; two
  youth players train on the game's numbers every week). For these, a balance comparison of many seasons with and without, by
  division: points, goals, money, sackings, crowd trouble, fines and weeks restricted. Differences are expected only in the safety
  and youth lines and what follows from them.

**Expected changes against regressions.** At the checkpoint every existing suite whose result changes with the rules on is listed
with its reason, and is not counted as passing until the reason is shown. Anything not explained by an approved rule is treated as
a regression.

## 7. John's nine checks, and where each is answered

| His check | How |
|---|---|
| The staff wage and repeated search exploits closed | 3.4 and 3.1, each exploit run again |
| Safety economics as agreed | 3.3 |
| Forecast and statement accurate under the new rules | 3.2, 3.4; the Q-b5b reconciliation checks rerun with the rules on |
| Existing saves work | saves from 1.7.0, from Q-b5c and Q-b5d, and from the rules-on preview: staff note, youth record, safety, ledger, youth team, each as described |
| New games across all starting scenarios | five kinds of start with one to eight managers (3.6, 3.3) |
| Hot-seat privacy and function | each rule played in a two and a four-manager game |
| Save and reload cannot bypass | staff note, search, youth record and ledger mark all in the saved game, each tested across a reload in mid-week |
| Viewing options identical | the Q-b5d four-way check (watched, text, text skipped, instant) repeated with the rules on, in weeks with staff changes and searches |
| No unrelated balance changes | section 6 |

The full regression runs with every prerequisite and nothing else on the machine; all thresholds unchanged.

**Deliverables at the checkpoint:** customer build, development build, rules-on preview, before-and-after pictures of the changed
screens (Staff, Youth, scout search at each grade, Ground prices, Statement of an older save), the youth coach cases from the
game, the balance comparison, the list of expected changes, the full regression and the checkpoint report.

## 8. Screen wording, in short

* **Scout, Useless:** "Your scout is useless: he covers your own division and comes back with five names of his own choosing. Ask
  again this week and you get the same five."
* **Scout, Excellent:** "Your scout covers the whole league and Europe and brings back every match, forty to a page, with potential
  for every one of them." Then "Showing 1 to 40 of 123, page 1 of 4", with Previous and Next.
* **Staff:** "This week: £1,780, committed. Anyone employed at any point in a week is paid for that week." and "From next week:
  £830 a week, for the staff employed now." The "Paid weekly, no notice needed" line stays.
* **Youth:** as in section 5, and "Next intake: the end of this season."
* **Statement of an older save:** the existing "Earlier weeks are no longer on record", with the number of movements kept stated
  correctly for that save.
* How to play and What's new are updated at Q-b5f, as agreed.

## 9. Estimate

**2.5 working days, as he has it.** Switches and fingerprints 0.25; search 0.5; ledger 0.25; safety 0.25; staff wages with the
Staff screen and forecast 0.5; youth coach 0.25; starting youth players 0.25; checks, balance comparison, regression and report
0.25, run alongside the building.

**The risk:** many existing suites start seeded games through the New game screen, and some rely on what happens in particular
weeks of those games (the Q-b5d suite's League Cup tie on penalties in week 3, for example). With two youth players training from
the first week, those games unfold differently. Each such suite will be pointed at `?rules=qb5d`, as a documented change, and its
check repeated with the new rules where it matters. If more suites need this than I expect, it could add up to half a day; I will
say so as soon as I know.

## 10. Decision needed

**Y1. The youth coach.** Option A (recommended): the whole-season average grade as in section 5 (potential 4 x G rounded; an extra
prospect at 1.5 or more). Option B: the same, with the extra prospect at 2 or more. Or another calculation of his choosing.

Once he has agreed Y1 and this plan, Q-b5e is built in the order of section 6. Until then nothing of it is built.
