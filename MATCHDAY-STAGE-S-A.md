# Milestone 4, Stage S, checkpoint S-a: the match engine underneath

Prepared 7 December 2026 for John's review. **S-a is built and stops here: S-b (the computer managers and the balance) is not started and needs his approval.** No screens have changed, and in the game the substitution rules stay switched off: they are built and tested, and come into play when the screens, the week in two steps and the saved game are ready (S-c). Nothing is merged, deployed or tagged. The work is on `milestone-4-matchday`, after the C2 closeout. The plan is `MATCHDAY-STAGE-S-PLAN.md`, with John's decisions and clarifications of 7 December at 17:22 in its section 0.

## 1. In short

* **The rules-off fingerprints came first.** Before the engine was touched, three games (one, two and four managers) were played for three whole seasons from fixed seeds, and the saved game was hashed after every one of the 126 weeks (`tools/reference/subs-off-fingerprint.json`, from commit `be9d9eb`). With the rules off, every week of all three games is identical after S-a (`test-subs-off.js`).
* **With the rules on, a match is played minute by minute,** in a first half, a second half and extra time, each from numbers of its own drawn from the match's key, so the first half is complete and kept before anything is decided at half-time, and a half-time decision cannot reach back into it.
* **Two named substitutes, two changes in the whole match** (extra time included); nobody returns; a man sent off is never replaced; planned changes at a minute or on a condition, injury cover, keeper cover, and half-time changes of men, formation and match plan.
* **Fatigue, injuries and knocks during the match; red cards weaken the side** for the rest of it.
* **The records** (appearances and substitute appearances, minutes, fitness spent by minutes, goals, assists, cards, injuries, ratings over 20 minutes, individual and team clean sheets, shoot-out takers) all follow each man's own time on the pitch, and a test checks every event of 7,230 matches against it.
* **The neutral engine** (the rules on with every mechanism off) agrees with today's engine on goals, results, cards and injuries within three standard errors.

## 2. The fingerprints, before anything else

`tools/subs-off-fingerprint.js` plays three games from fixed seeds for three seasons each, engine only: one manager (seed 1991), two managers (seed 2027) and four managers (seed 77). After every week it hashes the game as the game saves it. The reference was written from the engine at `be9d9eb`, before any Stage S line. It is deterministic (run twice, identical) and takes about six seconds.

With the rules off after S-a: **all 127 hashes of each game identical** (final hashes `7d7ed717`, `59be9306`, `8bd85b71`). A new game carries nothing new when the rules are off. The existing suites also pass (section 7).

How the old path is kept: `playMatch` is not changed. The week now calls `playMatchAny`, which calls `playMatch` unless the rules are on for that game. The few shared pieces the new match needs take an extra argument that the old path never passes (a man's match fatigue in `teamStrength`), or a branch on the new record (`m.S`) in the statistics, set pieces and shoot-out.

## 3. How a match is played with the rules on

**Switches.** `CFG.SUBS.on` (off in the game at S-a) and, in a game, `state.subs = { from, salt }`: the season the rules apply from, and a secret value drawn once for the game. A new game gets `from: 1` when the rules are on; the upgrade of existing saves at their next season comes with the saved game at S-c.

**Luck.** Every number a match uses is a hash of its key (the game's salt, the season, the week, the two clubs, the competition, the leg), the kind of draw, the minute and the side or player. So a minute meets the same luck whatever was decided before it: the same second half with and without a substitution differs only where the change alters the odds (the basis for the "with and without" explanations of S-b), and no match depends on the order the week plays them in.

**Each minute, in this order** (plan, section 0.3):

1. **Goals,** from each side's chance in that minute (its strength now, its day's luck); both sides' goals in the order of their time within the minute; the scorer by today's rule, from the men on the pitch.
2. **Cards,** at today's rates spread over each man's minutes on the pitch; a second booking or a red takes him off.
3. **Knocks and injuries;** an injured man leaves.
4. **Substitutions:** injury and keeper cover first, then planned changes whose minute or condition has come, judged on the state after steps 1 to 3. A man brought on in minute *m* plays from minute *m*+1.
5. **Fatigue** builds for every man on the pitch; strengths are worked out again every five minutes and after any change.

**The late equaliser** of today's engine is looked at once, after everything in the 90th minute, on the score as it then stands; if it applies, the goal comes in stoppage time ("90") by a man on the pitch then (not one sent off, injured or brought on in that minute). Extra time follows from the new score.

**Extra time** (in a knockout tie still level, and in a European second leg level on aggregate and away goals) is played minute by minute at today's rate (0.3 of the match's over the 30 minutes), with any planned change still to come; then the shoot-out's winner by today's toss.

**Substitutions.**

* Two named substitutes (`autoBench` names them when nobody does: the best left to cover defence and midfield, and the best to cover midfield and attack).
* Planned changes: "bring on X for Y" at a minute from 1 to 120, optionally only if winning, drawing or losing, if Y is booked, or if Y's condition is below a level; one with a condition and no minute is looked at from the 46th. A change that cannot be made lapses and says why ("the condition was not met at 60", "he was injured", "no extra time", "no substitutions left").
* Injury cover: by default the substitute who fits the injured man's position best; a manager can name one for each line, or "none".
* Keepers: an injured keeper is replaced by a substitute keeper if one is named, otherwise a substitute comes on and the outfield man best in goal goes in. A keeper sent off is never replaced: a named substitute keeper may come on for an outfield man (a forward first), so the side stays one short; otherwise an outfield man goes in goal.
* At half-time a side may make its changes, change its formation and its match plan, and change its planned second-half changes. None of this touches the club's own formation or plan for later matches (tested).

**Fatigue** (plan, section 0.2). Match fatigue starts at nothing and builds by the minute: by position (a midfielder most, the keeper least), more under a high press, more for a man who started below 90 fitness. A man's worth is multiplied by 1 minus 0.11 times his fatigue, so a midfielder at 90 under a balanced plan plays at about nine-tenths of himself over the last quarter of an hour. His shown condition is his fitness less 30 at fatigue 1. **Weekly fitness is unchanged:** a man who plays the full match loses what he loses today (7, with today's pressing adjustment), one who played part of it loses that share.

**Injuries and knocks.** Today's chance for a whole match is spread over the minutes a man plays. With the mechanism on, a knock raises his chance threefold for the rest of the match and shows at half-time as an injury concern, and fatigue raises it too; the overall level is held at today's by one measured factor (0.735), so injuries a match stay where they were (section 5).

## 4. The records

* **Every man who played** is in the match's line-up for the records, with his minutes on and off (`m.S.spans`).
* **Appearances:** every appearance counts; substitute appearances are kept apart (`p.subApps`), and minutes (`p.mins`), both reset with the season's other counters. With the rules off neither exists.
* **Fitness spent** in proportion to minutes; **injuries** with their minute and length; **goals, assists, cards and set pieces** only to a man on the pitch at that minute (the man who gave a free kick or penalty away is the man booked for it, in the minute of the kick or the one before, as today).
* **Ratings** over each man's own minutes: the side's chances while he was on against what they were worth, what it conceded while he was on, the result in proportion to his share of the match, his goals, assists and cards. No rating under 20 minutes; every other statistic counts for any time on the pitch. Man of the match may be a substitute.
* **Clean sheets:** an individual one for a keeper or defender who played 60 minutes and conceded nothing while on; the team's kept apart (`m.stats.tcs`).
* **The shoot-out** takes the men on the pitch at the end of extra time: a man substituted off or sent off cannot kick; a substitute on the pitch can.
* **The first-half ratings and the half-time view** (`subsHalfTimeView`): a manager's own men with their condition, first-half rating, booking, knock and position, his bench and changes left, his planned changes; of the other side only what is public (goals, cards, injuries, changes made, the named substitutes).

## 5. Measured

`tools/subs-balance.js`, 10 games of two seasons each (22,000 matches a setting), the same seeds for every setting. The full measurement (200 seasons, tolerances fixed beforehand) is S-b's; this is the check that S-a's engine is sound.

| Setting | Goals a match | Home / draw / away | Yellow, red cards a match | Injuries a match | Injuries a club a season | Changes a match |
|---|---|---|---|---|---|---|
| Rules off (today) | 2.763 | 47.5% / 25.7% / 26.8% | 2.421, 0.161 | 0.580 | 9.92 | 0 |
| Neutral engine | 2.776 | 47.4% / 25.9% / 26.7% | 2.443, 0.165 | 0.579 | 9.89 | 0 |
| Fatigue only | 2.718 | 47.1% / 26.1% / 26.8% | 2.431, 0.164 | 0.572 | 9.78 | 0 |
| Injuries and knocks only | 2.764 | 47.7% / 26.0% / 26.4% | 2.399, 0.166 | 0.583 | 9.95 | 0 |
| Red cards only | 2.787 | 47.6% / 25.9% / 26.5% | 2.432, 0.164 | 0.577 | 9.86 | 0 |
| All together | 2.727 | 47.1% / 26.0% / 26.8% | 2.439, 0.162 | 0.584 | 9.99 | 0.56 |

**The neutral engine against today's,** within three standard errors on every measure fixed for it: goals a match (0.8), home wins (0.2), draws (0.3), away wins (0.1), yellow cards (1.6), red cards (1.1), injuries (0.2).

**What each mechanism does, so far:**

* **Fatigue** takes about 2% off goals (2.776 to 2.718). The reason: keepers tire least, and a side's defence counts its keeper, so defences hold up slightly better than attacks late on. S-b will report it by quarter of an hour and by position, as John asked.
* **Injuries and knocks** on their own: injuries a match stay at today's level by the measured factor; without it they would have risen by about a third (0.79 a match), because knocks and tiredness add risk. The factor moves the risk towards tired men without raising the total.
* **Red cards** weakening the side: no change in goals measurable at this size (they are rare, and late on average).
* **All together:** goals 1.3% below today's, results within half a point of a percent, injuries level. The 0.56 changes a match are all injury cover: S-a has no computer decisions yet (S-b).

**Deliberate differences with the rules on** (none with the rules off):

* The late equaliser comes in stoppage time at the 90th minute, so the last quarter of an hour holds 17.7% of goals, where today's spreads it over the match.
* A goal in extra time that leaves the tie level still counts. Today, when both sides score the same number in extra time, those goals are dropped and the tie goes to penalties as though none were scored; minute by minute, a goal scored cannot be taken back.
* A man sent off cannot score afterwards, and goals are shared among the men on the pitch at the time (today the record moves the goal's minute instead).

**One to watch at S-b:** the share of goals by forwards is 0.6 points higher in the neutral engine than today's (46.5% against 45.9%), about three standard errors at this size. I have not found a cause in the rules, which are the same; S-b's larger sample will say whether it is real.

## 6. What S-a does not do yet

* **Computer managers** make no planned or half-time changes yet; only injury and keeper cover (S-b).
* **No screens:** naming substitutes, planning changes, the half-time review and the hot-seat pass screens (S-c).
* **The week in two steps and the saved game** (format 5, the upgrade at the next season, saves at half-time): S-c. At S-a a match with the rules on is played start to finish inside the week, and the first half's record is kept on the match.
* **The match viewer** builds a match with the rules on without failing, but does not yet show the substitutions or injuries, and builds the whole match at once (S-d).
* **Speed:** a season with the rules on takes about 2.3 seconds in the engine on the test machine, against about 0.6 with them off. Fine for now; to be looked at again with the two-step week.

## 7. Tests and regression

New suites:

* `test-subs-off.js`: the three whole-season fingerprints; the switch exists and is off; a new game carries nothing new with the rules off.
* `test-subs-engine.js` (22 checks): over 7,230 matches with the rules on, every goal, card, injury, assist and set piece within its man's time on the pitch, at most two changes, nobody returns, the sent off never replaced, one keeper at the end, the men left adding up; the late equaliser at 90 by a man on the pitch; every shoot-out kick by a man on the pitch at the end; ratings only over 20 minutes; the first half identical, record, statistics and ratings, under three different half-time decisions in six matches, while the second half's chances do change; half-time changes not carried to later matches; planned changes at a minute, on a condition (made or lapsing, with the reason), in extra time and lapsing when there is none; equal treatment of the same decisions whichever way they reach the engine; the half-time view's contents and what it hides; a keeper sent off; and a European match starting from the domestic match's state in the same week (fitness spent, nobody injured in it playing).

Full regression: see section 8.

## 8. Regression

All 53 suites (the 51 of the C2 closeout and the two new ones), from a clean copy installed with `npm ci`, with the rules off in the game as S-a leaves them:

* **52 pass.**
* `test-camera.js`: the known 1920 desktop exception (99.3%), accepted by John for Stage D. Unchanged.
* **Two safeguards that hold the engine's source text were extended, not loosened,** because Stage S is the first stage approved to change the engine since B1:
  * `test-presentation-only.js` held `engine.js` to "the Milestone 3 engine with B1's record and nothing else". It now holds it, to the letter, to the engine before Stage S plus Stage S's listed changes (`tools/reference/stage-s-engine-edits.json`: the settings block, the functions block and 19 listed lines), and that earlier engine, kept byte for byte as `legacy/engine.pre-stage-s.js`, is still held to Milestone 3 plus B1. A Stage S change not on the list fails it.
  * `test-match-records.js` allows the new match's two lines that write what the record needs (the same two `playMatch` has). Its rule is unchanged: the record draws nothing from the game's own luck and nothing in the engine reads it to decide anything.
  * With those two changes both pass. Each was failing on the first run only because the engine had changed, as intended; the first run is in the log, and the reruns after the change pass.
* `test-phase25.js` passed this time (its stopwatch moves with the machine; section 10.6 of `MATCHDAY-STAGE-C2D.md`).

## 9. For John

* **One principle carried into S-b:** since milestone 3, nothing in the engine reads the match record (ratings and statistics) to decide anything. The first-half ratings are worked out for the half-time screen. I propose that the computer managers decide from what the record is made of (the score, condition, knocks, injuries, bookings, positions) and not from the ratings themselves, so the principle holds; a human manager is of course free to look at them.

* **S-b, when approved:** the computer managers' planned and half-time decisions from the past only (with the no-knowledge-of-the-future test), and the full balance measurement: 200 seasons, the tolerances of section 0.6, each mechanism on its own and together, and the fatigue study (position, pressing, starting fitness, minutes, fresh substitutes).
* **Two things to confirm,** both consequences of playing a match minute by minute: the late equaliser in stoppage time at 90, and extra-time goals counting when the tie is still level afterwards.
