# Milestone 4, Stage S, checkpoint S-a: the match engine underneath

**S-a is COMPLETE: formally approved by John on 7 December 2026 at 20:40, with points to address in S-b.** **The completed S-a checkpoint is commit `d1ad24f`** (the fingerprints first at `a15c4fe`, then the engine at `d1ad24f`). The page committed at `d1ad24f` is still build `1.8.0-matchday3m`, made at `d33e8c0`: S-a changed `engine.js` behind a switch that is off and did not rebuild the page, so the page's inlined engine is the one from before Stage S (with the rules off the two play identically: `test-subs-off.js`). The next build, at S-b, inlines the Stage S engine under a new label. His message is recorded in his words at the end of this report. S-b is approved to begin; S-c needs his approval.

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

---

## John's message of 7 December 2026, 20:40 (S-a approved complete; S-b approved to begin), in his words

Thanks for completing the C2 closeout and the S-a checkpoint.

I've reviewed the updated Stage S plan, Stage Q backlog and S-a report.

I'm particularly pleased that the rules-off fingerprints were established before changing the engine and that the existing results and saved-game fingerprints remain identical with the new rules disabled.

**I formally approve S-a as complete, with the following points to be addressed during S-b.**

Please record and preserve the exact completed S-a commit and build reference as our checkpoint.

### 1. C2 closeout: Approved

I'm happy with the goalkeeper dive correction and the adoption of the new save-variety regression test.

Please retain the existing 1.7 m distance from the goalkeeper.

I don't want to increase the frequency of full-length dives simply because we have an impressive animation available.

However, given the substantial reduction in full-length dives, please confirm that all the save-variety measurements were recalculated from the corrected build and provide the revised distribution of the nine save categories.

Please ensure the measurement reflects the actual animation drawn rather than an intermediate classification.

There is no need to reopen the graphics scope. Any further visual concerns can be considered during Stage Q.

### 2. Late equaliser rule

I'm comfortable provisionally accepting the late equaliser occurring in stoppage time at 90 minutes.

However, I'm increasingly questioning whether we still need this rule now that we have a minute-by-minute match engine.

My concern is that it could create an artificially high frequency of last-minute equalisers or undermine legitimate managerial decisions made to protect a lead.

During S-b, please measure:

- How frequently the rule is triggered.
- How many draws result from it.
- The distribution of goals by minute, particularly the 90th minute.
- The effect of running the new engine with and without this rule.
- Whether substitutions, defensive tactical changes and the remaining strength of each team influence its outcome.

I'd like your recommendation on whether the rule remains necessary within the new engine.

Please don't remove or alter it permanently until we've reviewed the findings.

### 3. Extra-time goals: Approved

I'm happy for extra-time goals to count even when the tie remains level and subsequently goes to penalties.

A goal that has genuinely been scored should not disappear from the match record because both teams scored during extra time.

Please ensure the match result, aggregate score, applicable competition rules, player statistics, commentary and subsequent penalty shoot-out all remain consistent.

### 4. Fatigue, fitness and substitutions

I'm happy with the separation of immediate match fatigue from longer-term fitness.

During S-b, please complete the agreed fatigue study, including:

- Differences between playing positions.
- High, balanced and low pressing.
- Different starting fitness levels.
- Fatigue accumulated during each half and extra time.
- The impact of fresh substitutes.
- Injury and knock probabilities.
- Weekly fitness, recovery and training balance over multiple seasons.

I'd particularly like to understand the trade-off between retaining a superior but tired player and introducing a fresher but less talented substitute.

The freshest player should not automatically be the best option.

Please also verify the fatigue and playing-time accounting at the exact minute of substitutions, injuries and dismissals, so that outgoing and incoming players receive the correct allocation.

I noticed that team strength is recalculated every five minutes and after changes, rather than every minute as originally proposed.

I'm comfortable with this if the difference is negligible, but please confirm that it doesn't create unintended delays in the effects of fatigue or managerial decisions.

### 5. Red cards

I'm happy with red cards weakening a team for the remainder of the match.

However, the impact on the overall number of goals doesn't necessarily tell us whether the dismissal meaningfully affects the team concerned.

Please measure the effect on the affected team's expected goals, likelihood of winning and expected points, depending on when the dismissal occurs.

Representative comparisons at approximately 15, 45 and 75 minutes would be useful.

I'd also like to understand how effectively a manager can mitigate the disadvantage by reorganising his team at half-time.

### 6. Computer managers: Approved

I'm comfortable with computer managers initially making decisions from the score, fitness, fatigue, injuries, knocks, bookings, positions, player ability and the available bench, rather than directly reading match ratings.

However, I want computer managers to make intelligent tactical decisions as well as straightforward fitness and injury-related substitutions.

I'd particularly like to see:

- Attacking changes when trailing.
- Defensive changes when protecting a lead.
- Formation and match-plan adjustments at half-time.
- Sensible responses to dismissals.
- Appropriate replacement of tired, injured or booked players.
- Occasionally retaining unused substitutes rather than making unnecessary changes.

Our agreed starting point remains an average of one to 1.5 substitutions per team per match, with most occurring after the hour.

This is a balance reference, not a quota.

Computer managers must only use information available at the time of their decisions, and equivalent human and computer decisions must receive equivalent treatment from the engine.

### 7. Gameplay balance

The initial S-a figures look encouraging.

Please proceed with the full S-b balance investigation using our previously agreed samples and statistical tolerances.

In particular, please investigate the increase in the proportion of goals scored by forwards in the neutral engine, from 45.9% to 46.5%.

I'd like to establish whether this is statistical variation or a genuine difference in the new engine's scorer selection.

Please don't adjust the figures simply to make the new engine match the old one.

I'd like the balance report to distinguish clearly between the effects of:

- The new minute-by-minute engine itself.
- Fatigue.
- Injuries and knocks.
- Red cards.
- Planned substitutions.
- Half-time substitutions.
- Half-time tactical changes.
- The late equaliser rule.
- All mechanisms operating together.

Please include comparisons of sensible managerial decisions against taking no action, so we can establish whether the new functionality adds meaningful depth without making substitutions excessively powerful.

### 8. Performance and regression safeguards

I noticed that a season now takes approximately 2.3 seconds to simulate with the new rules enabled, compared with 0.6 seconds with the rules disabled.

I'm comfortable with this for the time being, but please continue monitoring engine processing times as we introduce computer management decisions and the two-step week.

Please record this in the Stage Q performance backlog.

There is no need for a separate optimisation exercise now unless performance becomes a genuine obstacle.

Please retain the rules-off fingerprints, established regression safeguards and existing desktop camera exception for Stage D.

Any changes to existing tests must be justified and documented rather than simply made to accommodate the new implementation.

### 9. S-b: Approved to begin

Please proceed with S-b, covering computer managers and gameplay balance, including the investigations outlined above.

The substitution rules should remain switched off in the playable game until the screens, saved-game migration and two-step week are ready during S-c.

Please provide the full balance report, relevant measurements, recommended adjustments and regression results.

**Please stop at the S-b checkpoint for my review before beginning S-c.**

There is no S3, Stage D or Stage Q implementation authorised at this stage.

Our agreed development order remains:

1. Complete Stage S.
2. Stage D.
3. Stage Q: Quality assurance, optimisation and final polish.
4. Milestone 5: Commercial release preparation.
5. Milestone 6: Marketing and commercial launch.

Everything remains on `milestone-4-matchday`, with production and all previous milestone checkpoints untouched.

Nothing is to be merged into main, deployed or tagged without my explicit approval.

Please proceed with S-b.
