# The Stage Q-c measuring tools (index)

Written at the Q-c4 tidy-up (22 December 2026) so that the tools made for the performance stage can be found and run again in Q-d
without reading three reports. Every tool says at its head what it measures and how to run it; this page only lists them. All of
them refuse every host but 127.0.0.1, run in a fresh browser profile of their own with usage events and the leaderboard off, and
change no game file. None of them is part of the regression except the two suites at the end.

## The controlled benchmark (Q-c1, kept unchanged in method)

| Tool | What it does |
|---|---|
| `qc-fixture.js` | Makes the fixed set of matches once, from the reference build, so that every build compared builds the same matches |
| `qc-bench.js` | The controlled benchmark: builds alternating every round, machine calibration recorded, parts `node`, `page`, `phone`, `subs`, `menu`; writes `qc-bench.md` and `qc-bench.json` |
| `qc-node.js` | The engine side: cold, warm and settled setup on the fixed set; `--stopwatch` is the regression's own setup stopwatch |
| `qc-page.js` | The customer page at the Galaxy's size: start-up, Pre-match, Watch cold and warm to the first picture, Text, Instant, Money, memory over 20 matches |
| `qc-scene-profile.js` | Where a match's setup time goes, under the V8 profiler |
| `qc-frame-profile.js` | What the page does in its longest frames while a match is watched (Q-c1) |
| `qc-page-fixture.js` | Diagnosis: the fixed set built inside the page, to compare with Node |

## Added in Q-c2 and Q-c3

| Tool | What it does |
|---|---|
| `qc-fingerprint.js` | The strict scene fingerprint of the 72 scenes of the fixed set, every quarter second; record with `--json`, compare with `--compare` |
| `qc-deopt.js` | Counts the engine's deoptimisations over 24 builds (Q-c2) |
| `qc-node-carry.js` | The second half's preparation as the match view makes it (from the first half's carry-over) |
| `qc-prematch.js` | Pre-match and the wait: Play to Pre-match, tap to first picture, tap to moving play (the still opening), the taps that must not be delayed, and anything scheduled while the Pre-match screen is up |
| `qc-after-first.js` | Diagnosis: the longest frames in the ten seconds after the first picture |
| `qc3-pauses.js` | Every long frame of a watched match, put in its place (preparation, planned cut, play) and explained (drawing, pictures and canvases made, memory clean-up); `--halves` for the rules-on preview |
| `qc-device-bench.js` | Makes a bench copy for John's Galaxy from a development file or the rules-on preview (fenced store, nothing sent; records tap to first picture and to moving play, and whether a background worker starts from the file) |
| `qc-device-bench-check.js` | Runs a bench copy in full in the stand-in browser with a saved game put there first, and checks it leaves it untouched and sends nothing |
| `frame-reference.js` | Whole-frame checksums (48 frames, phone and desktop, every camera); from Q-d run three times as a matter of course (John, 22 December 2026) |

## Suites in the regression

| Suite | What it guards |
|---|---|
| `test-qc2-carry.js` | Every second half built from the carry-over is identical to the one built from the kick-off; prints how many used the carry-over and how many fell back, and why |
| `test-qc3-atlas.js` | Every player picture has the same pixels in its cell of a shared page as on a canvas of its own and draws the same pixels at every scale the view uses; a picture given up is dead and never drawn as a held-over picture |

## Records

`tools/reference/qc1-*`, `tools/reference/qc2/`, `tools/reference/qc3/` and, for the closeout, `tools/reference/qc4/`.
