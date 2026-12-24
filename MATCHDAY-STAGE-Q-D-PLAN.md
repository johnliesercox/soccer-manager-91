# Stage Q, Q-d: final acceptance and release-candidate testing (proposed plan, 22 December 2026)

**For agreement with John before any Q-d work starts.** Prepared alongside the Q-c4 closeout, as he asked on 22 December 2026 at
10:40 (`MATCHDAY-STAGE-Q-C3-APPROVAL.md`, section 10). Nothing in this plan has been started.

## 1. In short

* **What Q-d is:** a genuine final acceptance stage. It tests the game as customers will get it, finds genuine defects, finishes the
  items already agreed for Q-d, and ends with a release candidate that John accepts or does not. **No new functionality and no
  speculative improvements.**
* **Six checkpoints** (section 4), each ending in a report for his review, as every stage so far:
  Q-d1 the release game over long careers; Q-d2 saves, migration and offline play; Q-d3 the matchday; Q-d4 layouts and the rules-on
  preview; Q-d5 his text review and the youth coach decision; Q-d6 the release candidate.
* **Estimated development effort: 6 working days**, plus a separate allowance of up to **1.5 days for fixing defects** that Q-d finds,
  used only on his approval of each fix. If the defects need more than that, I say so before going further.
* **John's part:** about 7 to 9 hours over the stage: three play sessions on his Galaxy, a visual review of the matchday sweep, his
  text review (the largest part), and the decisions listed in section 8.
* **What the game being accepted is:** the standard customer build with every approved Q-b5e rule on and the substitution rules
  off (section 2). The rules-on preview is tested separately and stays a preview.

## 2. What is being accepted

**The release configuration** is the standard build exactly as a customer would get it: the customer rules approved at Q-b5e (staff
week, scout search, youth coach time-weighting, safety, the ledger, the two starting youth players as a creation option), the Q-b5
screens, the Q-c performance work, the 2.0x matchday pace, and the substitution rules **off**. The compatibility suites that run
under older rules stay in the regression as safeguards, but they do not count as acceptance of the release configuration (John, 18
December 2026: "Passing the old fingerprints is an important safeguard, but should not replace functional testing of the intended
release configuration."). Q-d's own tests run the release configuration unless they say otherwise.

**The rules-on preview** (`PREVIEW=subs`) is tested on its own, as a preview, in Q-d4. Nothing in Q-d switches the substitution rules
on in the standard or production build.

## 3. How Q-d handles what it finds

Every finding is written down with how it was found, how often, and whether it predates Stage Q. It then goes in one of three
classes:

| Class | What it means | What happens |
|---|---|---|
| **A. Release-blocking** | A wrong result or record, money that does not reconcile, a lost, damaged or unloadable save, a crash or a game that cannot go on, a privacy fault, or usage events sent from a test or development build | Reported at once with a proposed fix. The fix is made only when John approves it, and comes with its own test |
| **B. Visible defect** | Something a player would notice in normal play: a picture that contradicts the record, text that is wrong, a screen that does not fit | Reported with a proposed fix and, for anything visual, before-and-after pictures. Fixed only on his approval. A visual correction is presented separately, as the standing rule requires, and is the only reason a frame checksum may change |
| **C. Minor** | Measurable but not noticeable in normal play (for example Q25's three desktop frames, Q34's 360-point case) | Recorded with the measurement and left as it is, unless John asks otherwise. This is the rule he has applied to Q25, Q30 and Q34 |

Fixes come out of the 1.5-day allowance. A finding that would need new functionality, or a change to an approved mechanic, is
reported and not acted on.

## 4. The checkpoints

| Checkpoint | What it covers | Effort | John's part |
|---|---|---|---|
| **Q-d1** The release game over long careers | Extended careers and season transitions; every kind of start; every competition; single-player and the largest hot-seat games; financial accuracy; historical records; long-career memory and storage; the `test-contracts.js` correction (Q36) | 1.5 days | Review the report. Optionally play on into a second season on his Galaxy from a saved long career (section 7) |
| **Q-d2** Saves, migration and offline | Named save slots; export and import; saves from the live 1.7.0 game and from earlier 1.8.0 builds; storage limits and the failed-save warning; offline play | 1 day | Galaxy session 1 (about an hour): export, import, slots, offline play with the phone in flight mode |
| **Q-d3** The matchday | Match viewing equivalence; final graphical checks (frame checksums three times, scene fingerprints); the visual sweep (artwork, camera, offside and the other observations kept for it); performance in normal play | 1.25 days | Galaxy session 2 (about an hour): normal matchdays in both orientations, noting anything that looks or feels wrong. Then the visual review of the sweep pack (about an hour) |
| **Q-d4** Layouts, and the rules-on preview | Every screen in portrait and landscape at phone, tablet and desktop sizes; the rules-on preview tested on its own, with its review notes. Added by John on 22 December 2026: the first-time customer journey | 1.25 days (1 day before the added coverage; corrected 24 December 2026) | Galaxy session 3 (about 45 minutes): the screens in both orientations, and a few matches of the preview |
| **Q-d5** His text review, and the youth coach | A complete catalogue of the game's text for his review; the youth coach decision (Q38) built as he decides; his text corrections made | 0.75 day, plus his corrections | The text review (about 3 to 4 hours); the Q38 decision |
| **Q-d6** The release candidate | Every approved Q-d fix in; final full regression; integrity checks; the release-candidate build and report | 0.5 day | Final acceptance, or not |
| | **Development total** | **6 days** | **About 7 to 9 hours** |
| | **Defect allowance** (only on his approval of each fix) | **up to 1.5 days** | Approving each fix |

The checkpoints are in an order that finds the most serious kinds of fault first (results, money and saves before pictures and
words), and puts his text review after the screens are final, as he asked (`MATCHDAY-STAGE-Q-B5C-DECISIONS.md`, section 7: towards
the end of Q-d, once the game is substantially complete). Q-d1 and Q-d2 can be reviewed together if he prefers one report.

## 5. Each area: approach and acceptance criteria

### 5.1 Extended careers and season transitions (Q-d1)

**Approach.** A career runner that plays the release game week by week through its own game code, with the managers' decisions made
by a fixed, seeded set of choices (selection, training, transfers, contract renewals, staff, ground and prices, job offers accepted
or refused), so that every career can be played again exactly. It checks the game's state after every week and at every season's
end. It reuses the checks the existing suites already make (`test-regression.js`, `test-history.js`, `test-qb5e.js` and the save
suites) rather than writing new rules for what is correct.

**Careers:**
* every kind of start (Classic, Skint, Relegation scrap, Fallen giant, Big job), each with one manager and with the most managers it
  allows (eight for Classic and Skint, four for the other three), three seeds each: 30 careers of 10 seasons;
* two careers of 25 seasons (one single-player, one with eight managers), for long-term drift and storage;
* every career once with and once without the two starting youth players.

**Acceptance criteria**, every week of every career:
* no error, no hang, and the game can always go on (a sacked manager handled as the game intends);
* every club can field a side; no player belongs to two clubs or none; no manager can see or act on another manager's club;
* league tables add up (points, goals for against goals against, games played), promotion and relegation move the right number of
  clubs, every cup ends with one winner, European places follow the rules, and the fixture list is complete each season;
* players age once a season, contracts run down and expire as they should, retirements and youth intakes happen once a season and
  within their limits (ten at most in a youth team);
* season transitions: the new season starts with the right divisions, fixtures, finances and records, also for a manager who changed
  club during the season.

**Not a criterion, but reported:** the balance of the game over long careers against the Q-b5e balance measurements, which are kept
for comparison. A change in balance is a finding for John, not a pass or fail.

### 5.2 All starting scenarios and competitions (Q-d1)

Covered by the careers above: all five starts, the four divisions, both cups and Europe, extra time and shoot-outs. Each season's
report lists how many of each it played, so that a competition that never came up is seen, not assumed. **Criterion:** every
competition is reached and completed in the sample, by human and by computer clubs.

### 5.3 The full customer release configuration (Q-d1 to Q-d4)

Section 2. **Criterion:** every Q-d test names the configuration it ran; every Q-b5e rule is on in the release-configuration runs
(checked in the build, not assumed); the substitution rules are off in the standard build.

### 5.4 Single-player and maximum hot-seat games (Q-d1, Q-d2)

The careers above include every start at its largest number of managers. On the Galaxy, one eight-manager Classic game is created,
played through a few weeks with the phone passed round (in practice one person playing all eight), saved, closed and loaded again.
**Criteria:** each manager sees only his own club's private information; the week advances only when every manager has finished;
each manager's choices touch only his own club; the largest game saves, loads and plays on a real phone at an acceptable pace.

### 5.5 Saved games, named slots, export and import (Q-d2)

**Approach.** In the test browser on 127.0.0.1: the active game and all eight named slots filled from the long careers (including an
eight-manager 25-season game), saved, overwritten, deleted, loaded and loaded again; every saved game exported to a file and imported
back; files that are damaged, cut short, from another game, or not a save at all, offered to the import. On the Galaxy (session 1):
export, import and slots by hand.

**Acceptance criteria:**
* (restated 23 December 2026, at John's request: `MATCHDAY-STAGE-Q-D1-REVIEW.md`, section 5; four separate things)
  1. **the saved state is preserved completely:** every field of the game comes back, and a game loaded and saved again is the same;
  2. **equivalent continuation:** the saved and the unsaved copy, given the same random numbers and decisions, play on identically;
  3. **the customer build's behaviour, unchanged:** its random numbers are not kept in the save, so what has not yet been played may
     fall differently after a reload. That is by design and not a failure;
  4. **the rules-on preview, separately:** it keeps its random numbers in the save, so it plays on identically without help;
  * and throughout, **reloading never alters anything already committed**: results, transactions, injuries, records or other events,
    including after a save at half-time or in mid-week;
* the active game and all eight slots fit in the browser's storage with the largest game, measured, with the margin stated;
* when storage is full or switched off, the existing failed-save warning appears and nothing already saved is lost
  (`test-save-safeguard.js`, run again on the largest games);
* an imported file gives exactly the game that was exported; a bad file is refused with a clear message and changes nothing.

### 5.6 Existing save compatibility and migration (Q-d2)

**Approach.** Saves are made in the live 1.7.0 build (built from `main` into a site outside the repo, never deployed) by playing it
in the test browser: new games of each start, mid-season and at a season's end, single-player and hot-seat, in the active game and in
named slots. The release build is then opened **on the same test origin**, so it finds them exactly where a customer's would be. The
same for saves made by the approved 1.8.0 checkpoints and by the rules-on preview's own keys.

**Acceptance criteria:**
* every old save loads, keeps everything it had, and plays on; nothing is lost from any slot;
* the Q-b5e migration safeguards work as approved: the staff week, the youth record (filled once), safety and the ledger, with an
  older save's incomplete financial history marked as such (John, 18 December 2026: "Please retain the existing-save migration
  safeguards and the identification of incomplete financial history");
* loading an old save twice, or saving and loading it again, never applies a migration twice;
* the rules-on preview's saves stay apart from the standard game's.

**A limit, stated plainly:** the live game stores its saves on its own web address, which a test copy on a phone cannot reach, and
1.7.0 has no export. Migration on a real phone can therefore only be checked once the release build is served from a web address,
which needs a deployment that is not authorised. Section 8 asks how John wants this covered.

### 5.7 Offline gameplay (Q-d2)

**Approach.** In the test browser on 127.0.0.1 with the release build served as it would be (the service worker and manifest
included): open once online, then cut the network and reload; play weeks, watch, read and skip matches, save and load, export.
Also the update path: a newer build served while a game is in progress. On the Galaxy (session 1): the test copy opened, then the
phone put in flight mode for a few weeks of play.

**Acceptance criteria:** the whole game plays offline with nothing missing (pictures, artwork and screens); nothing waits on
the network; the leaderboard and usage events fail quietly and nothing is queued to send later from a test copy; a new version is
announced and never loses or changes a game in progress.

### 5.8 Match viewing equivalence (Q-d3)

**Approach.** The Q-b5d four-way check (watched, text match, text skipped, instant result) repeated on the release configuration
over a much larger sample: whole weeks of the long careers, including cup ties to extra time and shoot-outs, European matches, weeks
with staff changes, searches and injuries, and half-time saves reloaded.

**Acceptance criteria:** every way of seeing a match leaves exactly the same game behind (results, scorers, cards, injuries, money,
records, the player ratings and the reports); the match viewer's picture never contradicts the record (the goal-line, corner,
offside and contact suites run on the release configuration).

### 5.9 Financial accuracy and historical records (Q-d1)

**Acceptance criteria**, every week of every career:
* the bank balance equals the opening balance plus every ledger movement, to the penny;
* the statement's totals equal its lines; the forecast and the statement agree on what has been committed (the Q-b5b reconciliation
  checks, run with the release rules);
* wages, staff, transfers, gate receipts, season tickets, sponsors, prize money, ground work and safety each reconcile with what
  caused them;
* season history, club records, top scorers, honours and the Hall of Fame record each season once and correctly, including across a
  change of club and a sacking; nothing recorded is changed later.

### 5.10 The rules-on preview, tested separately (Q-d4)

**Approach.** The preview built as it is, its own suites (`test-subs-*.js`) run on it, a set of shorter careers (two kinds of start,
one and four managers, 5 seasons), its viewing equivalence, and the items in the rules-on review notes measured again: Q29 the missing
whistle, the dugout side, Q26, Q28, the spectacular moments, the cut lengths at a substitution, and Q6 (engine time a season).

**Acceptance criteria:** the same as the release game for correctness, money and saves; the preview's saves never mix with the
standard game's; each review note's measurement reported. **No change to the substitution rules is proposed by this plan**; any fix
to a review note is a finding for John's decision, as it has been.

### 5.11 Outstanding artwork and camera observations (Q-d3)

These are all recorded already; Q-d measures each again on the release build and puts it in front of John, rather than reopening
work. The rule for each is his own: revisit only if noticeable in normal gameplay.

| Item | What Q-d does |
|---|---|
| The striped shirt, the smallest-size boots, the main stand figures (`ARTWORK-BACKLOG.md`) | Stills and short clips at the sizes they appear; his decision |
| The linesman's flag at the smaller sizes (Q10) | Only if it shows in normal play |
| Phone landscape camera figures: the ball in view, the man on the ball in view, the goalpost framing | Measured again at the game's pace |
| The portrait goalpost figure, 360-point phone, both sides on Work it in | **Measured afresh first**, as he asked on 15 December |
| Q30 camera pan cap (153 frames against 150) | Measured and shown; **no change to the camera's speed, framing or pace** (his decision of 22 December) |
| Q25 paint-ahead on large desktop screens (3 of 2,950 frames) | Measured and watched; no change unless visible |
| Q9, the remaining offside pictures (169 in 256 matches) | Clips showing where the receiver was when the pass was played, for his look, as he planned |
| Q12, the offside and substitution framing on phones | With the landscape cases |
| Q20, Q22, Q24 (celebrations after a miss, sprint starts, the referee left behind) | Kept for his eye; clips if he wants them |
| Q34, the 360-point For sale table | Only if noticeable |
| Q23, the free kick after a sending-off | **See section 8, decision 2** |
| Q4, the penalty sequence's share of slow frames | Measured in the normal-play performance check (5.15) |

**Acceptance criterion:** each item is measured on the release build and either accepted by John as it is or fixed on his approval
as a class B defect. Nothing in this list is fixed without his decision.

### 5.12 Portrait and landscape layouts (Q-d4)

**Approach.** Every screen and every state that changes its layout (the management screens, half-time, the matchday flow, the text
match, Money, saves, How to play, What's new, the hot-seat hand-over) measured in a browser at phone sizes (360 by 640, 360 by 800,
412 by 915, and the same turned to landscape), a tablet and a desktop, with the existing measuring tools (`table-fit.js`,
`money-fit.js`, `prematch-fit.js`, `textmatch-fit.js`, `viewport-audit.js`) extended to the screens they do not yet cover. Then the
Galaxy session 3 by hand.

**Acceptance criteria:** nothing cut off or overlapping; no sideways scrolling except where a table is meant to slide; buttons at
least 44 points; the text readable at every size; turning the phone mid-screen or mid-match loses nothing.

### 5.13 The correction to `test-contracts.js` (Q36, in Q-d1)

The suite stops at the week's results screen, so its loop plays one week where it is written for several. It is corrected to play
the intended number of weeks; the change and its reason are written in the suite itself. **Criterion:** it covers every week it
says it does, and passes. If, once it does, it finds a fault in contracts, that is a finding (section 3), not a reason to change the
test.

### 5.14 The youth coach terminology and minimum wage (Q38, in Q-d5)

**The finding:** a youth coach of "None" is charged £80 a week, and the Staff screen heads that choice "Useless". Both come from the
one wage table the four staff roles share.

**For John's decision** (section 8, decision 3), with no change to the wage calculation until he decides:
* **Option 1, one name:** call the lowest grade "Useless" everywhere, as the other roles do, and keep its £80. Wording only.
* **Option 2, a real "no youth coach":** "None" costs nothing, and is called "None" everywhere; the other roles keep their
  lowest grade as it is. A small change to the youth coach's wage only. The youth intake already treats this grade as no coach, so
  the football is not affected; what changes is £80 a week for a manager who has no youth coach.

Either is built, tested on new and existing saves, and shown before and after. **Criterion:** the Staff screen, the wage and the
statement say the same thing.

### 5.15 Final graphical matchday and performance checks (Q-d3, Q-d6)

**Integrity:** the strict scene fingerprint (72 scenes) and the whole-frame checksums, **run three times as a matter of course**;
identical to the approved Q-c3 build unless a visual correction has been separately approved. If the earlier one-off difference
recurs consistently, or shows a genuine graphical defect, it is investigated before acceptance (his decision of 22 December).

**Performance in normal play** (no new targets; the agreed criteria and the Q-c4 accepted exceptions stand): on the test machine,
long sessions of normal play measured for freezes, slow frames, memory over a long career (no growth beyond the Q-c criteria), and
the screens' responsiveness late in a long career; on the Galaxy, his sessions. **Criterion:** no noticeable freeze or slowdown in
normal play; nothing worse than the Q-c4 closing measurements beyond the noise. A noticeable problem gets one targeted measurement,
as he asked, and is a finding, not the start of another optimisation round.

### 5.16 John's comprehensive text review (Q-d5)

**What I prepare:** one document holding every piece of text a customer can see, grouped as he listed (screen headings and labels,
explanatory text, scouting, match commentary and reports, financial explanations and warnings, buttons, How to play, What's new and
the other customer information), each line with where it appears. Text that is made up from parts (commentary, news, the scout's
lines, reports) is shown with every form it takes and real examples. Terms used in more than one place are listed together, so that
inconsistent terminology is easy to see. The Q38 wording is included.

**What he does:** marks his changes in that document. **What I do:** make them, check every changed screen still fits (5.12), and
show him the result. **Criterion:** every change he asked for is in the game, and nothing else is changed. Text changes alter no
result and no fingerprint (checked).

## 6. Q-d6: the release candidate

**The release candidate** is the standard build with every approved Q-d fix, its version named as John chooses, still on
`milestone-4-matchday` (no merge, deployment or release tag; those belong to Milestone 5 and need his separate authorisation).

**Exit criteria for Q-d (what "accepted" means):**
1. Every area of section 5 has met its criteria, or the shortfall is explicitly accepted by John and recorded as accepted.
2. No class A finding open. Every class B finding fixed or explicitly accepted by him. Class C findings recorded.
3. The full regression passes with all limits unchanged; the only failures are the accepted exceptions recorded at Q-c4 (the setup
   stopwatch, Q25 on large desktop screens, Q30) and any he accepts in Q-d.
4. Frame checksums and fingerprints identical to the approved build, apart from separately approved visual corrections.
5. No usage event or other request leaves any development build or test tool.
6. His text review done and its changes in.
7. Q36 and Q38 closed.
8. His final acceptance, recorded word for word.

Then Milestone 5 (commercial release preparation, including the Mixpanel review, Q37).

## 7. What I ask of John, in one place

| When | What | About |
|---|---|---|
| Before Q-d starts | Agree this plan and the decisions in section 8 | 30 minutes |
| Q-d1 | Review the report. Optional: load a 25-season saved career on the Galaxy and play on | 30 to 60 minutes |
| Q-d2 | Galaxy session 1: slots, export and import, an eight-manager game, offline play in flight mode | About 1 hour |
| Q-d3 | Galaxy session 2: normal matchdays in both orientations. Then the visual sweep pack | About 2 hours |
| Q-d4 | Galaxy session 3: the screens in both orientations; a few preview matches | About 45 minutes |
| Q-d5 | The text review; the Q38 decision if not already made | 3 to 4 hours |
| Q-d6 | Final acceptance | 30 minutes |

Each Galaxy session uses a test copy made the way the bench copies were: the customer build as one file, opened from the Files app in
Chrome, with usage events and the leaderboard off, and kept in its own storage so it never touches his real saves. Each comes with
step-by-step instructions and a short form for what he notices.

## 8. Decisions needed from John

1. **This plan:** the six checkpoints, the effort (6 days plus up to 1.5 for fixes), and the classes of section 3.
2. **Q23, the free kick after a sending-off taken by a man who is not there** (about one match in sixty, predates Q-b2). He placed
   it in Q-c ("leave for Q-c, but please leave on the backlog", 13 December 2026). **Q-c was performance work and did not address
   it**, which I should have raised when the Q-c plan was written. It is a picture fault, so I propose it moves to the Q-d visual
   sweep, measured and shown to him like the other items, with any correction separately presented. Or it can be left recorded.
3. **Q38:** Option 1 (one name, "Useless", £80 kept) or Option 2 (a real "None" at no cost). He can decide now or at Q-d5.
4. **Migration on a real phone** (5.6): (a) accept the test-browser migration checks for Q-d and do the real-phone check at Milestone 5
   on the release build's web address before launch; or (b) authorise a private, separate test address for the release build (not
   the live game, no merge to main). I recommend (a): it needs no new authorisation, and the test browser runs the same code on the
   same kind of storage.
5. **A cheaper phone** (his earlier wish for real lower-specification devices in Q-c or Q-d "where practical"): if he or someone he
   knows has an older or cheaper Android phone or an iPhone, one session on it in Q-d3 would be the most useful extra evidence. If
   not, the six-times-slowed stand-in remains the proxy, as agreed.
6. **The long-career lengths:** 10 seasons for the 30 careers and 25 for the two long ones, as proposed, or longer if he expects
   customers to play longer.

## 9. Risks to the estimate

* **Defects.** The 1.5-day allowance assumes a handful of findings, mostly small. A finding that needs more is reported with its
  estimate before any work on it.
* **His text review.** The time to make his changes depends on how many there are; most text changes are quick, but anything that
  changes a screen's layout needs its fit checked again.
* **Hot-seat and long careers on a real phone** are the largest unknown: if a 25-season eight-manager save is slow to load or close to
  the storage limit on the Galaxy, that is a finding for his decision, not an optimisation round.
