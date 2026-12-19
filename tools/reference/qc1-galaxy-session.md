# Q-c1 Galaxy session, 19 December 2026 (John's Galaxy S23 Ultra, Chrome 159, 8 cores, 384x692 at 3.75)

Transcribed from John's screenshots. The bench copies are those of commit `717eb07` (reference `1.8.0-matchday-qb5f`), opened from
Files in Chrome. Battery 55 to 59% (not shown charging). "Copy the results" fell back to selecting the text (Chrome does not give a
page opened from Files the clipboard), so the results came as screenshots.

The first attempt (09:20) was in the Claude app's own file viewer: both copies stopped after the calibration (83.7 and 77.7 ms),
having measured, changed and sent nothing. Not counted.

## Run 1: copy 1, customer rules (09:52)

* calibration 89 ms (best of three); heap reported 98 MB throughout (Chrome on Android reports it in coarse steps)
* Play to the Pre-match screen 29 ms; Back to club 33 ms; the game and the store unchanged by it: yes
* COLD the match: tap to first picture **1,102 ms** = the week played 42, capture 1, timeline 55, scene 818, view 0, first frame 142 (scenes built 1)
* a minute of play: 58.8 frames a second, typical 16.7 ms, slowest 5% 16.7, slowest 1% 16.8, worst 417.2 ms; slower than 30 a second 6 of 3,531 frames (0.2%)
* after the match: Skip 83, Full time 23, Continue 33, the week's close 37 ms
* WARM the next match: tap to first picture **838 ms** = the week played 28, capture 1, timeline 34, scene 658, view 0, first frame 85 (scenes built 1)
* Text to the first line 100 ms; Instant result 51 ms; Play to the Pre-match screen (median of five) 30 ms
* screens (median): bar squad 33, transfers 34, table 34, club 34, home 33; Money forecast 33, statement 33, summary 33; season's statistics 33; Saves screen 44; save to a named slot 80; load it back 71 ms
* viewer setup (median, warm): rules off, whole match 549 ms; rules on, first half 187 ms; rules on, whole match for the second half 478 ms; a week in the engine, rules off 6 ms

## Run 2: copy 2, rules-on preview, the halves (09:55)

* calibration 83.9 ms; heap reported 117 MB throughout
* Play to the Pre-match screen 29 ms; Back to club 34 ms; the game and the store unchanged by it: yes
* COLD first half: tap to first picture **764 ms** = the week played 89, capture 2, timeline 36, scene 482, view 0, first frame 116 (scenes built 1)
* a minute of play: 58.7 frames a second, typical 16.7 ms, slowest 5% 16.8, slowest 1% 16.8, worst 383.8 ms; slower than 30 a second 7 of 3,523 frames (0.2%)
* Keep the team to the second half's choices 157 ms
* second half: tap to first picture **1,101 ms** = the week played 0, capture 2, timeline 45, scene 938, view 0, first frame 83 (scenes built 1)
* a minute of play: 58.1 frames a second, typical 16.7 ms, slowest 5% 16.7, slowest 1% 16.8, worst **884 ms**; slower than 30 a second 6 of 3,487 frames (0.2%)
* screens (median): bar squad 34, transfers 33, table 33, club 34, home 33; Money forecast 33, statement 34, summary 33; season's statistics 34; Saves screen 44; save to a named slot 67; load it back 66 ms
* viewer setup (median, warm): rules off, whole match 578 ms; rules on, first half 219 ms; rules on, whole match for the second half 435 ms; a week in the engine, rules off 6 ms

## Runs 3 to 6

Waiting.
