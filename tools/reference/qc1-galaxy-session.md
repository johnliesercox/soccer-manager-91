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

## Run 3: copy 1, customer rules (10:00)

* calibration 76.6 ms; heap reported 69 MB throughout
* Play to the Pre-match screen 29 ms; Back to club 33 ms; unchanged: yes
* COLD the match: tap to first picture **1,117 ms** = the week played 39, capture 1, timeline 58, scene 860, view 0, first frame 111 (scenes built 1)
* a minute of play: 59.1 frames a second, typical 16.7, slowest 5% 16.7, slowest 1% 16.8, worst 433.6 ms; slower than 30 a second 5 of 3,546 (0.1%)
* after the match: Skip 88, Full time 19, Continue 37, the week's close 31 ms
* WARM the next match: tap to first picture **866 ms** = the week played 29, capture 1, timeline 38, scene 688, view 0, first frame 76 (scenes built 1)
* Text to the first line 100 ms; Instant result 51 ms; Play to the Pre-match screen (median of five) 29 ms
* screens (median): bar squad 33, transfers 33, table 34, club 34, home 33; Money forecast 33, statement 33, summary 33; season's statistics 33; Saves screen 47; save to a named slot 65; load it back 68 ms
* viewer setup (median, warm): rules off, whole match 552 ms; rules on, first half 294 ms; whole match for the second half 639 ms; a week in the engine, rules off 8 ms

## Run 4: copy 2, the halves (10:02)

* calibration 88.4 ms; heap reported 125 MB throughout
* Play to the Pre-match screen 26 ms; Back to club 34 ms; unchanged: yes
* COLD first half: tap to first picture **785 ms** = the week played 111, capture 2, timeline 41, scene 484, view 0, first frame 104 (scenes built 1)
* a minute of play: 59 frames a second, typical 16.7, slowest 5% 16.7, slowest 1% 16.8, worst 333.6 ms; slower than 30 a second 4 of 3,538 (0.1%)
* Keep the team to the second half's choices 157 ms
* second half: tap to first picture **1,096 ms** = the week played 0, capture 4, timeline 45, scene 936, view 0, first frame 78 (scenes built 1)
* a minute of play: 58.2 frames a second, typical 16.7, slowest 5% 16.7, slowest 1% 16.8, worst **749.5 ms**; slower than 30 a second 6 of 3,495 (0.2%)
* screens (median): bar squad 47, transfers 83, table 34, club 33, home 33; Money forecast 34, statement 33, summary 33; season's statistics 34; Saves screen 43; save to a named slot 73; load it back 60 ms
* viewer setup (median, warm): rules off, whole match 588 ms; rules on, first half 323 ms; whole match for the second half 617 ms; a week in the engine, rules off 9 ms

## Run 5: copy 1, customer rules (10:05)

* calibration 76.6 ms; heap reported 133 MB throughout
* Play to the Pre-match screen 24 ms; Back to club 32 ms; unchanged: yes
* COLD the match: tap to first picture **1,083 ms** = the week played 45, capture 1, timeline 57, scene 809, view 1, first frame 129 (scenes built 1)
* a minute of play: 59.2 frames a second, typical 16.7, slowest 5% 16.7, slowest 1% 16.8, worst 417 ms; slower than 30 a second 5 of 3,552 (0.1%)
* after the match: Skip 77, Full time 25, Continue 34, the week's close 33 ms
* WARM the next match: tap to first picture **1,018 ms** = the week played 29, capture 1, timeline 34, scene 799, view 0, first frame 123 (scenes built 1)
* Text to the first line 83 ms; Instant result 86 ms; Play to the Pre-match screen (median of five) 33 ms
* screens (median): bar squad 84, transfers 34, table 34, club 34, home 34; Money forecast 33, statement 33, summary 34; season's statistics 33; Saves screen 42; save to a named slot 65; load it back 68 ms
* viewer setup (median, warm): rules off, whole match 498 ms; rules on, first half 271 ms; whole match for the second half 616 ms; a week in the engine, rules off 9 ms

## Run 6: copy 2, the halves (10:07)

* calibration 83.9 ms; heap reported 125 MB throughout
* Play to the Pre-match screen 31 ms; Back to club 35 ms; unchanged: yes
* COLD first half: tap to first picture **785 ms** = the week played 104, capture 2, timeline 40, scene 485, view 1, first frame 110 (scenes built 1)
* a minute of play: 58.8 frames a second, typical 16.7, slowest 5% 16.7, slowest 1% 16.8, worst 350.2 ms; slower than 30 a second 6 of 3,530 (0.2%)
* Keep the team to the second half's choices 155 ms
* second half: tap to first picture **1,083 ms** = the week played 0, capture 5, timeline 62, scene 905, view 0, first frame 77 (scenes built 1)
* a minute of play: 58 frames a second, typical 16.7, slowest 5% 16.7, slowest 1% 16.8, worst **1,033.7 ms**; slower than 30 a second 6 of 3,480 (0.2%)
* screens (median): bar squad 74, transfers 33, table 84, club 33, home 33; Money forecast 33, statement 34, summary 33; season's statistics 33; Saves screen 42; save to a named slot 68; load it back 66 ms
* viewer setup (median, warm): rules off, whole match 597 ms; rules on, first half 283 ms; whole match for the second half 611 ms; a week in the engine, rules off 10 ms

## The session's baseline (median of the three runs of each copy)

| Measure | Runs | Median |
|---|---|---|
| Watch to first picture, first match after opening (COLD) | 1,102; 1,117; 1,083 | **1,102 ms** (scene 818, first frame 129) |
| Watch to first picture, the next match (WARM) | 838; 866; 1,018 | **866 ms** (scene 688) |
| Rules on: first half, COLD | 764; 785; 785 | **785 ms** (scene 484) |
| Rules on: second half | 1,101; 1,096; 1,083 | **1,096 ms** (scene 936) |
| Worst frame in the minute: the match; first half; second half | 417, 434, 417; 384, 334, 350; 884, 750, 1,034 | 417; 350; **884 ms** |
| Slower than 30 a second | 0.1% to 0.2% in every run | 0.2% at most |
| Play to Pre-match; Back to club; unchanged | 24 to 31; 32 to 35; yes in all six | |
| Text to first line; Instant result | 100, 100, 83; 51, 51, 86 | 100; 51 ms |
| After the match: Skip; Full time; Continue; the week's close | 83, 88, 77; 23, 19, 25; 33, 37, 34; 37, 31, 33 | 83; 23; 34; 33 ms |
| Keep the team to the second half's choices | 157, 157, 155 | 157 ms |
| Bottom bar and Money views | 33 to 34 in most; 47 to 84 now and then | under 100 ms in every run |
| Saves; save to a slot; load it back | 42 to 47; 65 to 80; 60 to 71 | |
| Calibration | 89, 83.9, 76.6, 88.4, 76.6, 83.9 | 83.9 ms |

The viewer setup figures at the end of each run (whole match 498 to 597 ms) are measured after the matches watched, not first as
at Q-a, so they are not comparable with Q-a's 273 ms. The heap that Chrome reports on Android does not move within a run, so it is
not used.
