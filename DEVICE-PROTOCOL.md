# Soccer Manager '91: the real-device measuring protocol

Written at Stage Q, Q-a (11 December 2026), at John's instruction of that morning: "a baseline on my actual Galaxy, using the repeatable device protocol". The same steps are to be used at every later measurement (Q-b, Q-c and the release candidate at Q-d), so that each figure can be set beside the last.

## What is measured, and with what

A **bench copy** of a build: the game exactly as built, with a measuring script added (`tools/device-bench.js`). Nothing in the game itself is changed, and nothing of the bench is in the game that is published.

* **It cannot touch any game of yours.** Everything the bench copy writes to the phone's storage goes under its own keys (they begin `sm91-qa-bench:`), so it starts from an empty store and never reads, changes or removes a game or a saved slot. Its writes are real, so saving costs on the phone what it really costs. Proven in a stand-in browser: a saved game and a slot put there first were exactly as before after the bench had run.
* **It sends nothing.** The leaderboard and analytics are off inside its store, and any request beyond the file itself is refused (none was made in the stand-in runs).
* **It runs the same thing every time.** Fixed seeds throughout, the page's random numbers fixed, and the same steps in the same order.

The steps, unattended once started (about three to five minutes):

1. **Calibration:** a fixed piece of plain JavaScript, best of three. It says how fast the phone was at that moment (warm, charging, battery saver), the same measure as `tools/qa-baseline-node.js` on the test machine.
2. **Viewer setup in the page:** the whole match with the substitution rules off (6 matches), and with the rules on the first half at half-time and the whole match for the second half (6 each). Medians.
3. **A week in the engine:** rules off (6 weeks) and rules on, both steps (4 weeks). Medians.
4. **The management side:** a fixed game played to week 10, then the bottom bar (Squad, Market, Table, Club, Home, three rounds), the season's statistics, the Saves screen, saving to a named slot and loading it back, and Play to the next screen. Each from the tap to the second frame after the new screen is drawn (so on a 60 Hz screen nothing reads under about 33 ms). Medians.
5. **Watching:** tap to first picture, then the game's own measuring screen (the one under What's new) over sixty seconds of play: frames a second, the typical, slowest 5% and slowest 1% frame, the worst frame, frames slower than 30 a second, and memory where Chrome reports it.
   * In the standard game: that week's match.
   * In the substitution preview: the first half at half-time, Keep the team, then the second half, each measured the same way.

## The protocol, step by step

**Before.** Phone charged above 50% or on the charger (the same each time, and say which), battery saver off, other apps closed, brightness as normal, screen timeout set long enough (five minutes or more) or the screen kept awake. Wi-Fi does not matter: the bench uses no network. Leave the phone to cool for a few minutes if it has been in use.

**Files.** For each measurement Claude sends the bench copies by name, for example:

* `sm91-device-bench-D-7099096.html`: the Stage D closing build (the reference)
* `sm91-device-bench-Qa.html`: the build being measured
* and, when half-time is in question, the substitution preview of each: `sm91-device-bench-D-7099096-subs.html`, `sm91-device-bench-Qa-subs.html`

Save them to the phone and open them from the Files app in Chrome, as with earlier previews.

**Order.** Alternate the builds: reference, new, reference, new, reference, new (three of each is enough on the phone; the test machine does five of each). Close the tab between runs and wait about a minute. For each run: open the file, wait until the title screen is up, tap **Run the bench**, put the phone down flat and leave it until the last line says **done**. Then tap **Copy the results** and paste the block into the chat. Each block begins with the build, the time, the screen size and the phone's own description of itself, so the runs can be told apart.

**If a run says STOPPED,** paste it anyway: the line says what it was waiting for.

**What Claude does with them.** Medians and spread for each build, the difference between the builds, and each run's calibration beside it, so a run on a hot or busy phone is seen for what it is. The phone figures are then set beside the test machine's for the same builds (`tools/qa-baseline.js`), and recorded in the checkpoint report and in `STAGE-Q-BACKLOG.md`.

## The test machine's side of the same baseline

`node tools/qa-baseline.js <reference site> <new site> --runs 5 --labels D,Qa --out report.json` (each site a built directory: `python3 build.py`, `PREVIEW=subs python3 build.py`, then `python3 build.py`). Five rounds, the two builds in alternating order, each measure in its own process: the engine side (`tools/qa-baseline-node.js`), the phone stand-in (`tools/phone-probe.js`, `tools/subs-phone-probe.js`, `tools/menu-probe.js`, John's Galaxy S23 Ultra's size with the processor slowed six times, the setting that matched his phone's own figures on 17 November). Nothing else should run on the machine meanwhile.

## Results so far

* **11 December 2026, the initial real-device baseline** (John's Galaxy S23 Ultra; three single runs: Stage D substitution preview, Q-a substitution preview, Q-a standard game; viewports 384x692, 384x748 and 384x692; calibration 76.1, 80.1 and 94.9 ms): recorded in full in `MATCHDAY-STAGE-Q-A.md`, section 7. About 60 frames a second, 0.1% of frames slower than 30 a second, whole-match setup 273 to 358 ms, tap to first picture 0.42 to 0.73 s, worst single frame 283 to 534 ms. Single runs: no conclusions about differences between builds.
* The stand-in compared with the phone, run for run: `MATCHDAY-STAGE-Q-A2.md`, section 2.

## The three measuring environments (John, 11 December 2026, 22:21)

| Environment | What it is for | What it is not |
|---|---|---|
| **John's Galaxy S23 Ultra, by this protocol** | **The primary real-device reference.** Measured at the start of Q-c and again after it, with an alternating set each time. | |
| **The unslowed stand-in** (the test machine's browser at the Galaxy's size, processor not slowed) | Quick development comparisons: an approximate, conservative proxy for the Galaxy (its calibration matches the phone's; it reads somewhat slower on setup and pauses). | A substitute for measuring on the phone. |
| **The six-times-slowed stand-in** | Constrained-performance stress testing: relative performance and bottlenecks with a processor about six times slower than the Galaxy's. | **A lower-specification phone.** A slowed processor does not reproduce a cheaper phone's graphics hardware, memory or browser behaviour. Actual lower-specification devices are to be measured in Q-c or Q-d where practical. |

Every existing threshold, the optimisation scope and the provisional targets stay as they are.

## The thresholds that stay

From John, 11 December 2026: the 400 ms setup limit (`test-phase25.js`) and the phone stand-in's 1% of frames slower than 30 a second stay as they are; the setup targets are 300 ms, with 250 ms as a stretch. The final performance criteria are to be agreed at the start of Q-c.

## The Q-c sessions (from Q-c1, 18 December 2026)

John's decision C4 (18 December 2026, 19:01): three Galaxy sessions in Q-c (the end of Q-c1, after Q-c2, the end of Q-c), each of three alternating runs, with straightforward instructions, clearly labelled builds, no manual measurements, safeguards against touching saves or Mixpanel, and consistent phone conditions.

* **The bench copy for Q-c** is made by `tools/qc-device-bench.js` (the Q-a bench, `tools/device-bench.js`, stays as it is so that its figures remain comparable). It uses exactly the same fenced store and refusal of requests as the Q-a bench, and adds the measures of the Q-c plan: the first picture of the FIRST match after the copy is opened (cold) and of the next week's match (warm), each split into its parts; Play to the Pre-match screen and Back to club, with a check that this changes nothing; Skip, Full time, Continue and the week's close; Text to the first line; Instant result; the three Money views; then the screens, the viewer setup and the week as the Q-a bench measured them, so they can still be set beside the Q-a figures.
* **Before a copy is sent,** `tools/qc-device-bench-check.js` runs it in the stand-in browser with a saved game and a slot put there first, and proves that it finishes, leaves them byte for byte as they were, writes no other key and sends nothing.
* **Files** are numbered in the order to run them, with the build in the name, for example `sm91-qc-bench-1-reference-qb5f.html` and `sm91-qc-bench-2-reference-qb5f-halves.html` at Q-c1 (the second is the rules-on preview, for the two halves). From Q-c2 there are four: the reference and the new build, each with its halves copy.
* **Open each copy in Chrome,** from the Files app, never in the Claude app's own file viewer: that viewer is a sandboxed view with no storage, so the fence cannot be set up (19 December 2026: both copies stopped at once there, having measured, changed and sent nothing). The Q-c copies now refuse plainly in such a viewer, and note when they look like an app's viewer rather than Chrome.
* **Order:** 1, 2, 1, 2, 1, 2 at Q-c1 (only the reference exists then); from Q-c2, reference, new, reference, new, reference, new for each kind. Close the tab between runs and wait about a minute. Phone conditions as above, the same at every session: on the charger or above 50% (say which), battery saver off, other apps closed, screen kept awake.
* **The test machine's side** is `tools/qc-bench.js` (five rounds or more, the builds alternating), run alone.
