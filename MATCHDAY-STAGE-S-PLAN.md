# Stage S: planned and half-time substitutions, with fatigue and injuries during the match

## The detailed implementation plan, for John's review

Prepared 7 December 2026, at John's request of 16:00 that day (his message is recorded in his words at the end of `MATCHDAY-STAGE-C2D.md`). It builds on the feasibility study, `SUBSTITUTIONS-FEASIBILITY.md`, which John reviewed with Stage B, and on a fresh reading of the engine (`engine.js`: `playMatch`, `matchModel`, `matchStats`, `shootOut`, `playEuroWeek`, `advanceWeek`) and of the week's flow in `ui.html` and `src/matchday/matchday-ui.js`.

**This is a plan only. No substitution work has been done, and none will be until John has reviewed and approved it.** Nothing is merged, deployed or tagged.

---

## The plan in short

1. **One switch, two worlds.** Everything new sits behind one engine switch and one marker in the saved game. With the rules off, the engine runs the code it runs today, untouched, and gives the same results number for number; the existing fingerprints prove it, and a new one covering whole seasons is added before any rule is written. With the rules on, every difference from today comes from a named cause, and a development tool shows which.
2. **The match is played in parts.** With the rules on, a match is settled in three parts (first half, second half, extra time) and then the shoot-out. Inside each part the engine plays minute by minute, so that a man who tires, an injury at the 30th minute, a red card or a substitution changes what follows from that minute on. Each part draws its luck from numbers of its own, so the first half is complete, saved and unchangeable before anyone decides anything at half-time.
3. **Two substitutes, the 1990/91 rules, in every competition.** Two named substitutes; both may be used; a man who comes off does not go back on. The same in the league, both cups and the European ties, as John decided.
4. **Fatigue and injuries during the match.** Players tire through a match, by how fit they started, their position and their side's pressing; a tired man plays below himself. Injuries happen at a minute, and an injured man leaves the field. The weekly economy of fitness and injuries stays as it is for a man who plays the full match.
5. **Planned substitutions (S1) and the half-time review (S2).** Before the match a manager can name his two substitutes and set up to two planned changes (at a minute, or when a condition is met, plus who covers an injury). At half-time he sees his players' fitness, first-half ratings, knocks and bookings, and either keeps his team or makes his changes (and, if John agrees, changes his formation or match plan). The engine applies all of it in the same way whether the match is watched or not.
6. **Computer managers decide from what has happened.** Their half-time and planned decisions are made from a view of the match that holds only the past. The second half's numbers do not exist until every decision for that round is final, so a computer manager cannot know the future, and a test proves it.
7. **The week in two steps.** The engine settles every first half of the round, the game saves, each human manager reviews his own half-time in private, then the engine settles the second halves and only then pays the money and writes the statistics, once. A week saved at half-time resumes at half-time, with the first half exactly as it was.
8. **Existing saves get the rules at the start of their next season; new games from the outset.** The save format moves to 5, upgraded automatically on loading, with a copy of the old save kept.
9. **Four checkpoints, S-a to S-d,** each with acceptance criteria, its own tests and a stop for John's review; a playable preview at S-c and S-d.

There are ten decisions for John in section 13. Each has a recommendation, so that a quick "as recommended" is enough to start.

---

## 1. Scope

### 1.1 In Stage S (as John set out, 7 December 2026, 16:00)

* S1 and S2 together. S3 (interactive substitutions during play) stays deferred.
* Two substitutes, with the same rules in all competitions, including European ties.
* Fatigue during matches, affecting performance.
* Injuries during matches, reflected in the manager's decisions (planned injury cover, the half-time review, and the computer managers' choices).
* A half-time review: fitness, match rating, injury concerns and bookings.
* Substitutions at half-time, or keep the team.
* Existing saves: from the start of their next season. New games: from the outset.
* The match viewer and the match report show the substitutions and injuries, simply (section 9).

### 1.2 Not in Stage S

* S3, stopping a match at any minute to make a change.
* A stop before extra time to make changes (that would be S3 in all but name). Planned changes may still take effect in extra time if a substitute is left (decision 4).
* New Blender animations beyond what the substitution moment strictly needs. The recommendation (decision 9) is to reuse the library as it is.
* Any change to the visuals approved in C2. Stage Q is where general polish goes.

---

## 2. Switches, and the promise about the established engine

### 2.1 The switch

* `CFG.SUBS.on`: the engine switch, on in the development build once S-a is built, the same way the earlier stages' switches (`CFG.RECORDS`, `CFG.TACTICS`, `STYLE.c2d` and so on) work.
* `state.subs = { from: <season> }`: the marker in a saved game, saying from which season the rules apply. A new game gets `from: 1`. An existing save gets `from: <its next season>` when it is upgraded (section 7.4).
* The rules apply to a match only when both are true: `CFG.SUBS.on`, and the season is at or after `state.subs.from`. Otherwise the match goes through today's `playMatch`, line for line.

### 2.2 With the rules off: the engine as it is

The old code path is kept, not rewritten. `playMatch` stays as it is and is still what runs with the rules off; the new match is a separate function (section 3). Proof, before any rule is written (S-a, first commit):

* The existing suites that fix results to seeds (`test-equivalence.js`, `test-regression.js`, `test-record.js`, `test-match-records.js` and the others) pass unchanged.
* A new fingerprint, `tools/reference/subs-off-fingerprint.json`: three whole seasons from fixed seeds, with the hash of the saved game after every week. It is written from today's build and must stay identical at every Stage S commit with the rules off.
* The C2d presentation fingerprints (`tools/c1-off-fingerprint.js` against `c2d-off-fingerprint.json` and `c2c-off-fingerprint.json`) stay identical, since the viewer must draw a rules-off match as it does today.

### 2.3 With the rules on: every change explained

With the rules on, results will differ from today's: that is the point of the stage. The promise is that every difference has a named cause. Section 11 sets out how this is shown.

---

## 3. The match engine

### 3.1 How a match is played with the rules on

The pre-match part is today's: `matchModel` gives each side's strength, plan and home advantage, and the day's luck for each side (today one draw of `rNorm` each) is drawn once, at kick-off, for the whole match.

Then the match is played minute by minute, in parts:

| Part | Minutes | What happens in each minute |
|---|---|---|
| First half | 1 to 45 | Goals for each side are drawn from that minute's share of the side's expected goals; cards, knocks and injuries are drawn; every player's condition falls a little; planned changes due that minute are made. |
| Half-time | | The first half is complete and saved. Human managers review; computer managers decide (section 6). |
| Second half | 46 to 90 | As the first half, from the side's strength as it now is (who is on, how tired, how many men). The late equaliser rule of today is applied at the end, as now. |
| Extra time | 91 to 120 | For a knockout tie still level: as now, at 0.3 of the match's rate, from the strength at the 90th minute, with any planned change still to come. |
| Shoot-out | | As today (B4), with the men on the pitch at the end (section 8.3). |

Why this keeps faith with today's engine: the number of goals in a match is today one Poisson draw on the match's expected goals. A Poisson draw split into 90 minutes and added up is, in distribution, exactly the same Poisson draw. So if nobody tires, nobody is hurt and nobody is changed, the minute-by-minute match scores the same way, on average and in spread, as today's. Each new mechanism then moves things from there, and only that mechanism (section 11).

Goal minutes today are spread evenly across the 90. In football more goals come in the second half. The plan keeps today's even spread as the neutral starting point, and lets fatigue produce whatever second-half lean it produces; the measured split is reported at S-b for John to judge, rather than being set by hand.

### 3.2 Where the luck comes from

Today the whole game draws from one shared sequence of random numbers (`rand`), which in a real game is not seeded at all, and a match spends a different amount of it depending on its own events. With the rules on, each match instead has numbers of its own:

* A key for the match: the game's id, the season, the week, the two clubs, the competition and the leg, plus a secret value drawn once for each saved game and kept in it (so that results cannot be worked out in advance, but a saved game is reproducible).
* From that key, one stream for the pre-match draws, one for the first half, one for the second half and one for extra time. The shoot-out keeps its own source, as it has since B1.
* Within a half, each minute and each kind of draw (goals, cards, knocks, injuries) uses its own fixed numbers. So the second half with a substitution and the second half without one meet the same luck minute by minute, and differ only where the substitution changes the odds. This is what lets a development tool replay a second half both ways and show what the change did (section 11.3).

### 3.3 How the first half stays unchanged

Three guarantees, each tested:

1. **By construction.** The first half is drawn only from the state before kick-off and the first-half stream. Nothing decided at half-time can reach it.
2. **By storage.** When the first half is settled, its record (score, scorers, cards, knocks, injuries, conditions at 45 minutes, the first-half ratings, the planned changes already made) is written into the saved game. The second half reads it; nothing ever recomputes it. A game loaded at half-time therefore has the same first half, whatever happens to the code's random numbers.
3. **By test.** For many matches: settle the first half, then settle the second half under several different half-time decisions; the first-half record must be identical byte for byte every time, and the viewer's first half must be the same picture.

### 3.4 Fatigue during the match

* Each player starts with his fitness as today and has a **condition** during the match, which falls minute by minute.
* How fast it falls: a base rate, more for midfielders, a little more for forwards than defenders, very little for a goalkeeper; more under a high press and less under a low one (today's pressing effect on fitness, `PRESS_FIT_HI` and `PRESS_FIT_LO`, moves into the match); faster still for a man who started below 70.
* What it does: his worth in the side uses his condition where it uses fitness today (`effSkill` already takes `0.8 + 0.2 × fitness/100`), so a man who has fallen from 90 to 70 plays about 4% below himself. The side's strength is recalculated each minute from the men on the pitch.
* After the match, his fitness falls by what he spent. A man who plays the full 90 loses what he loses today (7, adjusted for pressing), so the weekly fitness economy and training are unchanged for him; a man who came on for the last half hour loses a third of it; an unused substitute loses nothing.
* The feasibility study measured the order of size: a side tired to 90% of itself over the last half hour, with two fresh forwards brought on at an hour, gains about **+0.049** points a match. The figures are tuned at S-b and reported, not set by hand to a target.

### 3.5 Injuries during the match

* Today an injury is drawn after the match for each starter (`INJURY_BASE`, doubled under 70 fitness, scaled by the physio) and has no minute.
* With the rules on, the same chance is spread over the minutes he plays, with the doubling applied by his condition at that minute rather than his fitness before the match. A man who plays the full match has the same chance over the match as today; a substitute who plays 20 minutes has two-ninths of it. The length of an injury is drawn as today.
* **Knocks:** a new, milder event. A knock does not take a man off; it raises his chance of an injury for the rest of the match and is shown at half-time as an injury concern. This gives the half-time review something real to weigh. Knocks are tuned so that the total number of injuries per match stays as it is today.
* **When a man is injured,** he leaves the field at that minute. If his side has a substitute left, the injury cover rule brings one on (section 5.3). If not, the side plays on with ten. The injury and its minute go into the record and the match report.

### 3.6 Cards

* Cards are drawn at today's rates, now at a minute within each man's time on the pitch: a substitute can be booked after he comes on; a man who has gone off cannot be booked afterwards.
* A man sent off leaves the field and cannot be replaced. Today a red card changes nothing in the score. Whether a side reduced to ten should be weaker for the minutes that remain is decision 1 (recommended: yes, using the side's strength with ten men, as the engine already values a side short of a man).
* `reconcileRecord` stays for the rules-off path. With the rules on it is not needed: the minute-by-minute match cannot produce a goal after a dismissal or a second booking before a first.

### 3.7 Substitutions themselves

* A substitute comes on in the position of the man he replaces unless the change says otherwise; his worth there is today's `slotWorth` (a forward in midfield is worth 0.85 of himself, and so on, and a learned position counts as it does today).
* A side's formation follows from who is where. A change that moves the shape (a forward for a defender) changes the units the strength table counts, which is how today's `teamStrength` already values formations.
* Each side may make two changes in the whole match, including extra time, and a man who comes off does not return.

---

## 4. The bench

* Each manager names two substitutes from his first-team squad, on the Squad screen, beside the eleven. A default pair is picked for him if he does not: the best available men not in the eleven, choosing one who can cover defence and one who can cover attack, and a substitute goalkeeper only if the manager asks for one.
* A suspended or injured man cannot be named. The bench is named for each match: for a week with a domestic match and a European tie, the European bench sits with the European eleven (`euroSel`) as it does today.
* Computer clubs name their bench the same way as the default pair.
* **If the keeper is hurt and no substitute keeper is named,** an outfield player goes in goal, worth 0.45 of himself there, as today's selection already allows when a side is short. Decision 8 asks John to confirm this 1990/91 practice.

---

## 5. Planned substitutions (S1)

### 5.1 What a manager can plan

On the Squad screen, with the match plan, a small "Substitutes" card:

* The two named substitutes.
* **Up to two planned changes,** each "bring on [substitute] for [player]", with a **when**:
  * at a minute (any minute from 1 to 89; recommended choices in the screen are 60, 70 and 80, with "other" for any minute);
  * and, optionally, only **if** a condition holds at that minute: we are winning / drawing / losing; or [player]'s condition has fallen below a level (75, 65 or 55); or [player] has been booked.
  * A conditional change with no minute ("as soon as [player] is booked", "as soon as his condition falls below 65") fires at the first minute the condition is met, from the 46th minute (so that a first-half booking does not cost a man his place by surprise unless the manager sets "from the 1st minute").
* **Injury cover:** who comes on if a man in each line (goalkeeper, defence, midfield, attack) is injured. The default is "the substitute who fits his position best". A manager can also say "keep my substitutes for planned changes and play on with ten until half-time", for whoever wants it.

### 5.2 How the engine applies them

* At each minute, after that minute's events, the engine checks the planned changes in order. A change is made if its minute has come (and its condition holds, if it has one), the substitute is still on the bench, the man to come off is still on the pitch, and the side has a change left.
* A change that can no longer be made (the man to come off is already off, injured or sent off, or both changes are used) lapses, and the record notes that it lapsed, so the manager can see why.
* An injury takes priority: injury cover uses a change at once if one is left.

### 5.3 Watched and unwatched matches

The planned changes are applied by the engine when the half is settled, never by the viewer. The viewer only draws what the record says. So a match watched, a match shown instantly and a match nobody watches (computer against computer) all play out the same way, and a test settles the same matches both ways and compares the records.

### 5.4 At half-time

Planned changes for the second half can be changed or cancelled at the half-time review (section 6.1), and new ones set. A change already made stays made.

---

## 6. The half-time review (S2), and the computer managers

### 6.1 The human manager's half-time screen

Shown after the first half, whether he watched it, chose an instant result, or skipped. It is a decision, not a viewing.

* **The score and the first half:** goals with scorers and minutes, cards, injuries and changes already made.
* **His eleven,** one line each: position, condition now (a bar and a number), first-half rating, a mark for a booking (with "one more and he is off"), a mark for a knock ("an injury concern: more likely to be injured in the second half"), and a mark for a man playing out of position.
* **His bench:** the two substitutes, their positions and fitness, and how many changes are left.
* **His planned changes** for the second half, which he can keep, change or cancel.
* **Tactical changes:** if John agrees (decision 2), the formation and the four match plan controls, as on the Squad screen today.
* **What he can see of the opponent:** the score, the opponent's goals, cards, injuries and changes already made, and the opponent's named substitutes (team sheets were public in 1990). Not the opponent's fitness, plans or planned changes (decision 6).
* **Two buttons:** "Keep the team" (one tap, the default) and "Make changes", which opens the substitution choices.

A setting (decision 3) lets a manager choose: review at every half-time (recommended default), only when something needs attention (an injury, a knock, a booking or a tired man), or never (his planned changes stand).

### 6.2 First-half ratings

The ratings of milestone 3 (`rateMatch`) are worked out from the whole match. For the half-time screen the same method is applied to the first half's own record (its goals, expected goals so far, cards, knocks), and the screen says these are first-half ratings. The full-time ratings stay the method of milestone 3, applied to each man's minutes on the pitch (section 8.2).

### 6.3 Computer managers: sensible, and with no knowledge of the future

**What they decide from.** At half-time, and at each minute for their planned changes, a computer manager is given a view built from the record so far: the score, the minute, his men's conditions, knocks, bookings, injuries, positions and the bench. The view holds nothing about what comes next. It is the same information a human manager sees about his own side.

**Why they cannot see the future, structurally.** The numbers the second half is drawn from are created only after every decision for that round is final. There is nothing to peek at.

**Tested.** For many matches: record the computer managers' half-time decisions; settle the second half under ten different second-half streams; the decisions must be identical every time, and they must also be identical when the first half is replayed with the second-half code changed.

**How they decide (the rules, to be tuned at S-b):**

* An injury or a knock: replace like for like if a fit substitute fits the position.
* A man whose condition is low (below about 65), with a fresher substitute who fits: replace him, more readily after the hour.
* A booked defender or midfielder in a side that presses: sometimes replaced to avoid a red card.
* Losing in the second half: an attacking change (a forward for a defender or midfielder), more likely the later it is and the more the side is behind; drawing late in a cup tie: sometimes the same.
* Winning in the last 20 minutes: sometimes a defensive change.
* One change kept in hand until about the 70th minute, for injuries, unless both are needed earlier.
* A little variety between clubs (each club's manager leans slightly more cautious or more adventurous, drawn once and kept), so that not every computer side behaves the same way.

**Sensible, measured.** At S-b the report gives, over many seasons: how many changes computer sides make a match (decision 7 sets the range John wants), when, why, and what they were worth.

---

## 7. The week in two steps, saved games and migration

### 7.1 The week

Today `advanceWeek` plays the whole week at once, then everything after it is presentation. With the rules on:

1. **Every manager ends his turn,** as today. Each has named his eleven, bench and planned changes.
2. **Step 1: the first halves.** The engine settles the first half of every match in the round (all four divisions, or the cup round), applying planned changes and injury cover in the first half. Computer managers make their half-time decisions. The game saves.
3. **Half-time.** Each human manager with a match, in turn, behind the pass screen: watches or skips his first half, then his half-time review. Each manager's decisions are saved as he confirms them.
4. **Step 2: the second halves.** When every human manager has confirmed, the engine settles every second half, extra time and shoot-out, and only then does everything that today follows the matches: gates and prize money, recovery, injuries counting down, suspensions served, the statistics, ratings and records (`matchStats`), form, morale, training, transfers, the news. The game saves.
5. **Full time.** Each manager watches or skips his second half and sees the full-time screens, as today.

**A week with two rounds.** In weeks 5, 8, 13, 17, 21, 25, 29 and 33 a club may play a domestic match and a European tie. Today the domestic matches are played first and the European ones after, with fitness and injuries carried from one to the other. With the rules on, the domestic round goes through steps 1 to 4 (the money and records waiting to the end of the week), then the European round goes through its own two steps, then the week is closed once. A manager with both matches has two half-time reviews that week.

### 7.2 Hot-seat privacy, especially two human teams in the same match

* **Before the match:** each manager's bench and planned changes are set in his own turn, behind the pass screen, and are never shown on another manager's screens. The other manager learns of a planned change only when it happens in the match.
* **The first half** holds nothing private, so when two human managers meet, it can be watched once by both (decision 10 has the alternative of each watching in turn). Nothing in the first half's picture or commentary refers to anyone's plans.
* **Half-time:** each manager reviews in turn, behind his own pass screen ("Pass to [manager] for his half-time team talk"). His screen shows only what section 6.1 allows him to see of the opponent. His decisions are sealed when he confirms, and the second manager's screen does not show whether, or how, the first has changed anything.
* **The second half** shows both sides' changes as they happen ("63: Smith replaces Jones"), as on a real ground.
* **Saved and resumed at half-time:** the save holds each manager's sealed decisions; loading it goes back to the pass screen of the first manager who has not confirmed, never to anyone's half-time screen directly.
* **Tested:** a hot-seat test drives two human managers in one match and checks that manager B's screens, at every step before the second half, contain none of manager A's bench order, planned changes or half-time decisions (and the reverse).

### 7.3 Partial matches and weeks saved and resumed

* **What the save holds at half-time:** `state.weekStep = { season, week, round, step: 'half' }`, and for each match of the round its first-half record, the computer managers' decisions, and each human manager's decisions (pending or confirmed).
* **Resuming:** loading a save at half-time takes the game to the half-time flow for the managers who have not confirmed. The first halves are read from the save, never redrawn.
* **No duplicate processing of results, finances or statistics:**
  * Step 1 changes nothing that lasts beyond the round: no money, no statistic, no record, no fitness or injury count, no ban served. It only writes the first-half records into `state.weekStep`.
  * Step 2 does all of it, once, and marks the round done in the same change (`state.weekStep.step = 'done'`, then cleared when the week moves on). Running step 2 again on a round already done does nothing.
  * Step 2 works on the game in memory and the game is saved only when the whole step has finished, as today after `advanceWeek`. A crash in the middle leaves the save at half-time, from which step 2 runs once.
  * Tested by: playing a season straight through; playing the same season saving and reloading at every half-time (and at every full time); and the same with a simulated failure in the middle of step 2. The three must agree on every result, balance, statistic, record and news item.
* Named save slots, autosave and the export to a file all carry the half-time state. A save made at half-time and loaded into a build without Stage S is refused by the version check that exists today ("saved by a newer version").

### 7.4 Migration to save format 5

* The format goes from 4 to 5. `migrate` upgrades a format-4 save when it is loaded: it adds `state.subs = { from: <next season> }`, empty benches and planned changes, minutes and substitute appearances set to zero in the season statistics, and nothing else. No result, balance or record already in the save changes.
* **The rules start at the next season.** A format-4 save loaded in mid-season plays out the rest of that season with the rules off, exactly as it would have. At the end of the season, the new season starts with the rules on, and the game says so once, in the news ("From this season, two substitutes may be named for every match").
* **The old save is kept.** Before the first format-5 save is written over a format-4 one, a copy of the format-4 save is kept as a named slot ("Before substitutions, season N week W"), so it can never be lost.
* **New games** start with `state.subs = { from: 1 }`.
* **Tested:** saves from 1.7.0 (live), from 1.8.0 and from each milestone branch load, play to the end of their season identically to the build they came from, and then play on with the rules on.

---

## 8. Statistics and records

### 8.1 What is kept for each match

* **Appearances:** a start or a substitute appearance, kept apart. Shown as "23 (4)" in the football way: 23 starts, 4 substitute appearances. An unused substitute has no appearance.
* **Minutes:** for every man who played.
* **Fitness:** each man's condition at full time, and what he spent (section 3.4).
* **Goals and assists:** only to a man on the pitch at that minute. The assist method of milestone 3 picks only among team-mates on the pitch at the minute of the goal.
* **Cards:** at a minute within his time on the pitch.
* **Injuries and knocks:** with their minutes; injuries also go into the news as today.
* **Substitutions:** who for whom, at what minute, and why (planned, at half-time, injury cover), plus planned changes that lapsed.

### 8.2 Ratings

* A man's rating uses the method of milestone 3, applied to his minutes: the side's play while he was on, his own goals, assists and cards.
* A substitute who played fewer than a minimum number of minutes gets no rating ("too short to rate"), so that ten good minutes cannot top the season's averages. Decision 5 asks for the minimum (recommended 20 minutes).
* Man of the match may be a substitute.

### 8.3 Shoot-out eligibility

The men on the pitch at the end of extra time take the kicks, as the laws require: a man who came off cannot take one, a man sent off cannot, a substitute who came on can. The shoot-out of B4 (`shootOut`) already takes "the eleven less any man sent off"; it will take "the men on the pitch at the end". A test checks every shoot-out over many seasons.

### 8.4 Season records and other screens

* Season statistics, the player screen, club records, the hall of fame and the career totals count substitute appearances as appearances, as football records do, and show starts and substitute appearances apart where there is room.
* Clean sheets: credited to a goalkeeper or defender who played at least 60 minutes and conceded nothing while he was on (decision 5 also covers this).
* Suspensions: a man banned cannot be named on the bench; a ban is served by any match his club plays without him on the pitch, as today. An unused substitute does not serve a ban (he could not be named if banned).
* Match reports show the bench and the substitutions ("Smith 63 for Jones").

---

## 9. The match viewer and the match report

Kept as small as it can be, and presentation only, as everything in Milestone 4:

* **Built a half at a time.** The viewer builds the first half from the first-half record, and the second half after step 2. The feasibility study measured about 0.26 s a half on a desktop; John asked for the setup time to be monitored into this, so each checkpoint reports it against the C2d figures (382 to 396 ms for a whole match on the test machine).
* **A substitution:** a short stoppage; the man coming off walks to the halfway line, the substitute runs on; the commentary says it; the scoreboard notes it. With the existing Blender walk and run (decision 9).
* **An injury:** the man goes down, the play stops, he is helped or walks off, using poses the library already has (down, getting up, walking).
* **At half-time,** the changes made in the dressing room are simply there when the teams come out, as on television.
* **The full-time and match report screens** list the substitutions, injuries and minutes.

---

## 10. Gameplay balance

Measured at S-b, over many seasons from fixed seeds, rules off against rules on with the computer managers' rules, and reported to John before S-c:

| Measure | Why |
|---|---|
| Goals a match, home wins, draws, away wins | The heart of the game's balance; should stay close to today unless a change is deliberate and explained |
| Goals by half, and by quarter of an hour | What fatigue does to when goals come |
| Upsets by the gap in strength | Substitutions and fatigue should not flatten the difference between good and poor sides |
| Who wins the league, by squad strength and depth | Depth of squad should matter a little more than today, not a lot |
| Injuries a club a season, and weeks lost | Should stay at today's level |
| Fitness through a season | The weekly economy should be unchanged for regular starters |
| Changes a match by computer sides, when and why | Sensible, within the range of decision 7 |
| What a good planned change and a good half-time change are worth (points a match) | The feasibility study's figures (+0.012 like for like today; +0.125 replacing an injured man; +0.049 for fresh legs) are the reference |
| A human manager who never uses substitutes | Must not be badly punished: a manager who ignores the feature should be little worse off |

**Acceptance bands** (proposed, for John to confirm at S-b): goals a match and the home, draw, away split within 2% of rules off; injuries a club a season within 5%; everything else reported and explained. If a figure falls outside, the cause is found and explained before anything is tuned; thresholds are not moved to fit the feature.

---

## 11. Deliberate changes and unintended regressions

### 11.1 With the rules off

As section 2.2: today's code path, today's results, proven by the existing suites and three fingerprints (the season-long one new). Any Stage S commit that changes a rules-off result is a regression, whatever the reason, and is not committed.

### 11.2 With the rules on, a neutral setting

The new match engine has a neutral setting in which fatigue, knocks, injuries during the match, red cards weakening a side and substitutions are all turned off. In that setting it cannot give today's numbers (its luck comes from different streams), but it must give today's **distribution**: goals, results, scorers by position, cards, injuries over many seasons, within statistical tolerance. That shows the minute-by-minute engine itself changes nothing.

### 11.3 With the rules on, each cause on its own

Then each mechanism is turned on alone, and the change it makes is measured and reported: fatigue alone; injuries during the match alone; red cards alone (if decision 1 is yes); the computer managers' substitutions alone; and all together. Because each match's luck is fixed minute by minute (section 3.2), a development tool (`tools/subs-explain.js`) can replay any match with and without each mechanism and say what changed and why ("the 78th minute goal came from the substitute forward; without the change the side's chance in that minute was 0.031 instead of 0.036 and no goal was drawn"). The S-b and S-d reports use it on a sample of matches, and John can run it on any match.

### 11.4 What counts as unintended

Anything that changes with the rules on and is not traced to one of the listed mechanisms: for example the first half changing after a half-time decision, a goal by a man not on the pitch, a substitute in two places, money credited twice, or a statistic out of step with the record. Each of these has a check in the tests (section 12).

---

## 12. Implementation checkpoints

Each checkpoint stops for John's review, with a report in the project, and nothing goes further without his approval. Nothing is merged, deployed or tagged.

### S-a. The engine underneath (no screens)

* The rules-off fingerprint, written first, from today's build.
* `CFG.SUBS`, the save marker, the bench (default pairs for every club), the minute-by-minute match in three parts with its own luck, fatigue, knocks, injuries and cards at a minute, the first half stored, the records of section 8, shoot-out eligibility.
* Planned changes and injury cover in the engine, driven by tests (no screen yet).
* **Acceptance:** all existing suites pass with the rules off; the three fingerprints are identical; the neutral setting matches today's distribution; every record is consistent (no goal, assist or card by a man off the pitch; minutes add up; at most two changes; nobody returns); the first half is identical under any half-time decision.
* **Tests:** `test-subs-off.js` (the fingerprint), `test-subs-engine.js` (the records and the first half), `test-subs-shootout.js`.

### S-b. The computer managers and the balance

* The computer managers' bench, planned changes and half-time decisions, from the past only.
* The balance measures of section 10 and the explanations of section 11.3, tuned and reported.
* **Acceptance:** the no-knowledge-of-the-future test passes; the computer sides' changes fall in the range John sets (decision 7); the balance bands hold, or each departure is explained for John's decision.
* **Tests:** `test-subs-ai.js`, `test-subs-balance.js` (a shorter, fixed version of the measurement, as a regression check).

### S-c. The week in two steps, the screens and the saved game

* The week in two steps, rounds and weeks with two rounds, the half-time state in the save, resuming, the guards against duplicate processing, format 5 and the upgrade at the next season with the old save kept.
* The Squad screen's bench and Substitutes card; the half-time review; the hot-seat pass screens; the half-time setting.
* **A playable preview** (a development build, not deployed) so John can play a season with substitutions, in hot-seat too.
* **Acceptance:** the save tests of section 7.3 agree to the penny and the statistic; the upgrade tests of section 7.4 pass for saves from 1.7.0, 1.8.0 and the milestone branches; the hot-seat privacy test passes; every screen works on the phone and the desktop (the existing viewport and navigation suites, extended).
* **Tests:** `test-subs-save.js`, `test-subs-migrate.js`, `test-subs-hotseat.js`, `test-subs-ui.js`, and the existing UI suites.

### S-d. The match viewer, the reports, and the final report

* The viewer built a half at a time; the substitution and injury moments; commentary and scoreboard; the full-time and match report screens; season statistics with starts and substitute appearances.
* Performance: setup time per half, frame rate on the phone probe, memory, against the C2d figures, as John asked.
* **A second playable preview,** and the final Stage S report.
* **Acceptance:** the viewer draws every substitution and injury where the record puts them; a rules-off match is drawn exactly as today (the C2 fingerprints); the phone stays under the existing limits; all suites pass.
* **Tests:** `test-subs-viewer.js`, plus the existing viewer suites.

### Throughout

* Every commit on `milestone-4-matchday`, files added by name, `git ls-remote` before each push, the frozen branches and preserved commits (including `b53c081`, the completed C2 visual checkpoint) untouched.
* Defects found in passing that affect results, statistics, saves or progression are investigated when found, as John asked; minor visual ones go to the Stage Q backlog (`STAGE-Q-BACKLOG.md`).

---

## 13. Decisions for John

Each has a recommendation; "as recommended" answers all ten.

1. **Red cards:** should a side reduced to ten be weaker for the minutes that remain? *Recommended: yes,* valued as the engine already values a side short of a man. (Today a red card does not affect the score.)
2. **Tactical changes at half-time:** formation and the four match plan controls, as well as substitutions? *Recommended: yes;* the engine already models both, and "any tactical changes" was in John's list.
3. **The half-time review setting:** review every half-time, only when something needs attention, or never. *Recommended: every half-time by default, with "Keep the team" as the one-tap answer, and the setting to choose otherwise.*
4. **Planned changes in extra time:** may a planned change take effect in extra time if a substitute is left? *Recommended: yes,* but no stop before extra time (that belongs with S3).
5. **Ratings and clean sheets for substitutes:** the minimum minutes for a rating, and for a clean sheet. *Recommended: 20 minutes for a rating; 60 minutes, with nothing conceded while he was on, for a clean sheet.*
6. **What a manager sees of the opponent at half-time:** *Recommended: the score and the events of the first half, the opponent's injuries, bookings and changes made, and his named substitutes; not his fitness, plans or planned changes.*
7. **How often computer sides make changes:** a range for the S-b report to meet. *Recommended: on average between one and one and a half changes a side a match, most made after the hour, with some matches using none.* John may prefer it set from his own memory of the time.
8. **No substitute goalkeeper named:** if the keeper is hurt, an outfield player goes in goal (worth 0.45 of himself there). *Recommended: yes,* as in 1990/91, with the bench free for any two players.
9. **Pictures of substitutions and injuries:** reuse the Blender library as it is (walk, run, down, getting up). *Recommended: yes;* any new animation only if John asks for it.
10. **Two human managers in the same match:** watch the first half once together, then each reviews half-time privately. *Recommended: yes;* the alternative is each watching the first half in turn behind his own pass screen, which takes longer and hides nothing more.

---

## 14. Risks

* **The week in two steps is the largest change to the game's flow since hot-seat.** It touches the turn order, the save, and every screen after the matches. Mitigation: S-c is its own checkpoint, with the save tests run on whole seasons and the playable preview for John.
* **Balance.** Fatigue and injuries during matches change who wins a little. Mitigation: the neutral setting, each cause measured on its own, and the bands at S-b before any screen is built.
* **Phone performance at half-time.** Building the second half while the half-time screen is up: about a second on the Galaxy by estimate. Mitigation: measured at S-d against the existing limits; the half-time screen gives the time naturally.
* **Old saves.** Mitigation: rules off until the next season, the old save kept as a slot, and the upgrade tested on saves from every released and milestone build.
