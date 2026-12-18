# Q-c benchmark, 2026-12-18T19:45 to 2026-12-18T21:19 (UTC)

Builds: ref = /home/claude/qc-sites/ref; ref-again = /home/claude/qc-sites/ref. 5 rounds, alternating. Parts: node, page, phone, subs, menu. Times in ms unless named.

| Measure | ref: median (slowest tenth; low to high) | ref-again: median (slowest tenth; low to high) | ref-again against ref |
|---|---|---|---|
| stopwatch (test-phase25 method) | 653.9 (741.6; 605.1 to 741.6) | 643.8 (736.7; 619.8 to 736.7) | -1.5% |
| calib | 78.1 (128.5; 76.9 to 128.5) | 83.2 (136.8; 77.6 to 136.8) | +6.5% |
| setup cold: first match, total | 1538.9 (1883.9; 1473.1 to 1883.9) | 1792.8 (1807.5; 1441.7 to 1807.5) | +16.5% |
| setup cold: first match, scene | 1473.2 (1794.2; 1407.9 to 1794.2) | 1698.1 (1731.9; 1376.5 to 1731.9) | +15.3% |
| setup: 40 matches, first pass mean | 706 (777.2; 667.7 to 777.2) | 701.4 (793.3; 668.3 to 793.3) | -0.7% |
| setup warm: median | 548.6 (623.3; 528 to 623.3) | 584.6 (728; 535.1 to 728) | +6.6% |
| setup warm: slowest tenth | 745.1 (806.5; 725.4 to 806.5) | 752.6 (943.5; 731.7 to 943.5) | +1% |
| setup warm: timeline median | 23.3 (24.6; 20.6 to 24.6) | 26.1 (30.7; 22.3 to 30.7) | +12% |
| setup warm: scene median | 523.9 (600.4; 508.7 to 600.4) | 562 (708.6; 508.4 to 708.6) | +7.3% |
| setup warm: red card | 556.2 (625.6; 537.2 to 625.6) | 614.2 (728; 535.4 to 728) | +10.4% |
| setup warm: penalty in play | 548.4 (615.1; 519.1 to 615.1) | 588.7 (752.1; 529.3 to 752.1) | +7.3% |
| setup warm: shoot-out | 767.4 (875.2; 746.7 to 875.2) | 795.6 (916; 752.5 to 916) | +3.7% |
| setup warm: extra time | 732.5 (806; 700.3 to 806) | 737.7 (954.7; 720.8 to 954.7) | +0.7% |
| setup warm: six goals or more | 548.9 (589; 546.7 to 589) | 616.8 (871.3; 547.3 to 871.3) | +12.4% |
| rules on: first half median | 296.5 (411.1; 290 to 411.1) | 330 (370.6; 289 to 370.6) | +11.3% |
| rules on: first half slowest tenth | 338.6 (509.4; 307.4 to 509.4) | 378.5 (442; 306.1 to 442) | +11.8% |
| rules on: whole match for the second half median | 652 (850.3; 629.8 to 850.3) | 688.2 (719.3; 625.8 to 719.3) | +5.6% |
| rules on: whole for second half slowest tenth | 746.3 (1023.3; 657.9 to 1023.3) | 773 (879.7; 676.8 to 879.7) | +3.6% |
| calib (second) | 77.1 (82.6; 75.5 to 82.6) | 77.6 (79.1; 76.2 to 79.1) | +0.6% |
| engine: weekOff | 14.5 (16.2; 13.1 to 16.2) | 16.3 (23.1; 14.4 to 23.1) | +12.4% |
| engine: weekOn | 156.4 (170.6; 135.1 to 170.6) | 151.1 (208; 130.3 to 208) | -3.4% |
| engine: saveBefore | 16.6 (19; 15.7 to 19) | 16.5 (19.6; 16.1 to 19.6) | -0.6% |
| engine: loadBefore | 6.1 (6.8; 5.7 to 6.8) | 5.8 (8.9; 5.7 to 8.9) | -4.9% |
| engine: saveHalf | 24.9 (30.6; 24.7 to 30.6) | 26.9 (29.5; 25 to 29.5) | +8% |
| engine: loadHalf | 9.8 (9.9; 9.1 to 9.9) | 9.7 (14.1; 9.4 to 14.1) | -1% |
| engine: sizeBeforeKb | 680 (680; 680 to 680) | 680 (680; 680 to 680) | 0% |
| engine: sizeHalfKb | 1094 (1094; 1094 to 1094) | 1094 (1094; 1094 to 1094) | 0% |
| engine: sizeBeforePackedKb | 104 (104; 104 to 104) | 104 (104; 104 to 104) | 0% |
| engine: sizeHalfPackedKb | 156 (156; 156 to 156) | 156 (156; 156 to 156) | 0% |
| page: start-up to the title | 983.3 (1069; 951.5 to 1069) | 990.4 (1112.9; 935.5 to 1112.9) | +0.7% |
| page: art ready | 3224.2 (3381.1; 3125.2 to 3381.1) | 3219.7 (3400.6; 3182.8 to 3400.6) | -0.1% |
| page: Play to Pre-match (median) | 21 (22.3; 19.5 to 22.3) | 17.4 (19.1; 13.1 to 19.1) | -17.1% |
| page: Back to club | 23.4 (26.8; 19.5 to 26.8) | 26.5 (28.7; 18 to 28.7) | +13.2% |
| page: Pre-match changes nothing (1 = yes) | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 0% |
| page: Text to first line | 113 (147.6; 97.8 to 147.6) | 109.7 (131.6; 98.1 to 131.6) | -2.9% |
| page: Instant result | 64.3 (76.5; 61 to 76.5) | 63.8 (64.6; 47.8 to 64.6) | -0.8% |
| page: Money summary | 31.6 (31.7; 31 to 31.7) | 31.5 (31.9; 31.3 to 31.9) | -0.3% |
| page: Money forecast | 31 (31.9; 29.5 to 31.9) | 31.3 (31.7; 31 to 31.7) | +1% |
| page: Money statement | 31.4 (31.8; 31.4 to 31.8) | 31.5 (31.7; 31.2 to 31.7) | +0.3% |
| page: after match, Skip | 108.8 (118.5; 88.2 to 118.5) | 118.8 (159.7; 91.6 to 159.7) | +9.2% |
| page: after match, Full time | 20.8 (28.6; 16 to 28.6) | 25.9 (28.9; 15.8 to 28.9) | +24.5% |
| page: after match, Continue | 30.7 (31.8; 26.3 to 31.8) | 31.1 (31.4; 29.9 to 31.4) | +1.3% |
| page: after match, the week's close | 30.8 (31.6; 30 to 31.6) | 31.2 (31.6; 30.9 to 31.6) | +1.3% |
| page: after match, worst frame | 100 (100; 66.6 to 100) | 100 (150; 83.3 to 150) | 0% |
| memory: start-up heap MB | 4.9 (4.9; 4.9 to 4.9) | 4.9 (5; 4.9 to 5) | 0% |
| memory: after first match built MB | 15.5 (15.8; 15.5 to 15.8) | 15.6 (15.9; 15.5 to 15.9) | +0.6% |
| memory: peak in first match MB | 29.3 (31.4; 22.8 to 31.4) | 25 (30; 22.3 to 30) | -14.7% |
| memory: after 20 matches MB | 13.9 (13.9; 13.9 to 13.9) | 13.9 (13.9; 13.9 to 13.9) | 0% |
| memory: trend last 10, KB a match | 17 (23; 14 to 23) | 20 (23; 17 to 23) | +17.6% |
| memory: pictures held after 20 matches | 912 (918; 908 to 918) | 913 (917; 907 to 917) | +0.1% |
| memory: picture MB after 20 matches | 6.6 (6.7; 6.6 to 6.7) | 6.6 (6.7; 6.6 to 6.7) | 0% |
| memory: elements after 20 matches | 2121 (2127; 2117 to 2127) | 2122 (2126; 2116 to 2126) | 0% |
| page: requests beyond 127.0.0.1 | 0 (0; 0 to 0) | 0 (0; 0 to 0) | - |
| page: scene, matches 11 to 20 at full speed (median) | 1320 (1504; 1125 to 1504) | 1252 (1583; 1160 to 1583) | -5.2% |
| watch cold: tapToFirstPicture | 1921.6 (2234.2; 1806.8 to 2234.2) | 1928.7 (2335.3; 1636.5 to 2335.3) | +0.4% |
| watch cold: weekPlayedUntilScreen | 45.6 (48.3; 44.1 to 48.3) | 46.7 (60.5; 44.6 to 60.5) | +2.4% |
| watch cold: timeline | 68.8 (86.1; 58.2 to 86.1) | 62.9 (83.1; 61.1 to 83.1) | -8.6% |
| watch cold: scene | 1595.8 (1925.9; 1452.4 to 1925.9) | 1576.6 (1999.2; 1296.9 to 1999.2) | -1.2% |
| watch cold: firstFrame | 163 (202.1; 127.6 to 202.1) | 171.6 (179.1; 121 to 179.1) | +5.3% |
| watch cold: scenesBuilt | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 0% |
| watch cold: worstFrameNext10s | 16.8 (33.3; 16.8 to 33.3) | 16.8 (33.3; 16.8 to 33.3) | 0% |
| watch cold: peakHeapMB | 29.3 (31.4; 22.8 to 31.4) | 25 (30; 22.3 to 30) | -14.7% |
| watch cold: longest frame before first picture | 2066.6 (2499.9; 1916.6 to 2499.9) | 2150 (2600; 1816.6 to 2600) | +4% |
| watch warm: tapToFirstPicture | 1617.3 (1777.3; 1600.2 to 1777.3) | 1788.5 (2239.8; 1493.1 to 2239.8) | +10.6% |
| watch warm: weekPlayedUntilScreen | 34.6 (42; 31.3 to 42) | 34 (46; 33.1 to 46) | -1.7% |
| watch warm: timeline | 35.2 (40.1; 33 to 40.1) | 38.9 (51.1; 37 to 51.1) | +10.5% |
| watch warm: scene | 1435 (1582.7; 1417.7 to 1582.7) | 1580.7 (2008.4; 1333.5 to 2008.4) | +10.2% |
| watch warm: firstFrame | 85.1 (95; 49.4 to 95) | 98.2 (147.7; 55.6 to 147.7) | +15.4% |
| watch warm: scenesBuilt | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 0% |
| watch warm: worstFrameNext10s | 16.8 (33.3; 16.8 to 33.3) | 16.8 (16.8; 16.8 to 16.8) | 0% |
| watch warm: peakHeapMB | 34.6 (42.2; 34 to 42.2) | 34.9 (42.4; 33.4 to 42.4) | +0.9% |
| watch warm: longest frame before first picture | 1683.2 (1866.6; 1666.6 to 1866.6) | 1883.3 (2216.6; 1666.6 to 2216.6) | +11.9% |
| stand-in: frames a second | 55.7 (57.6; 51.1 to 57.6) | 57.5 (58.2; 54 to 58.2) | +3.2% |
| stand-in: slowest 1% ms | 33.4 (50; 33.3 to 50) | 33.4 (33.4; 16.8 to 33.4) | 0% |
| stand-in: worst frame ms | 483.4 (516.7; 450 to 516.7) | 450 (616.7; 383.3 to 616.7) | -6.9% |
| stand-in: share slower than 30 a second % | 0.47 (1.66; 0.37 to 1.66) | 0.38 (0.71; 0.35 to 0.71) | -19.1% |
| stand-in: frames over 250 ms | 3 (4; 2 to 4) | 2 (3; 1 to 3) | -33.3% |
| preview stand-in: tap to first picture, first half | 3148 (3157; 2537 to 3157) | 2633 (2864; 2371 to 2864) | -16.4% |
| preview stand-in: tap to first picture, second half | 5233 (5948; 5111 to 5948) | 4603 (4734; 4306 to 4734) | -12% |
| preview stand-in: worst frame, first half | 4516.4 (4733.2; 766.6 to 4733.2) | 3899.9 (4149.8; 500 to 4149.8) | -13.7% |
| preview stand-in: worst frame, second half | 7133.1 (7399.7; 6099.8 to 7399.7) | 5383.2 (5599.8; 1366.6 to 5599.8) | -24.5% |
| preview stand-in: slower than 30 a second %, first half | 0.3 (0.8; 0.3 to 0.8) | 0.4 (0.4; 0.2 to 0.4) | +33.3% |
| preview stand-in: slower than 30 a second %, second half | 0.2 (0.4; 0.2 to 0.4) | 0.3 (0.3; 0.2 to 0.3) | +50% |
| preview stand-in: heap at the end MB | 115 (123.8; 109.4 to 123.8) | 123.7 (126.1; 105.1 to 126.1) | +7.6% |
| half-time, desktop: Play to half-time | 99 (126; 90 to 126) | 103 (104; 93 to 104) | +4% |
| half-time, desktop: Keep the team to matchday | 99 (106; 97 to 106) | 97 (99; 92 to 99) | -2% |
| half-time, phone 4x: Play to half-time | 396 (423; 372 to 423) | 377 (441; 358 to 441) | -4.8% |
| half-time, phone 4x: Keep the team to matchday | 380 (413; 370 to 413) | 385 (411; 361 to 411) | +1.3% |
| menu stand-in: bar: squad | 67.5 (91.1; 63.3 to 91.1) | 63.4 (89.1; 58.9 to 89.1) | -6.1% |
| menu stand-in: bar: transfers | 42.2 (64.7; 39.5 to 64.7) | 43.2 (61.3; 35.2 to 61.3) | +2.4% |
| menu stand-in: bar: table | 53.6 (71.4; 45.4 to 71.4) | 76.2 (82.6; 53 to 82.6) | +42.2% |
| menu stand-in: bar: club | 39.9 (51.1; 38.1 to 51.1) | 38.6 (61; 28.7 to 61) | -3.3% |
| menu stand-in: bar: home | 37.1 (49.4; 32 to 49.4) | 34.8 (44.1; 31.8 to 44.1) | -6.2% |
| menu stand-in: the season's statistics | 52.9 (76.4; 47.7 to 76.4) | 58 (77.5; 44.9 to 77.5) | +9.6% |
| menu stand-in: Saves screen | 47.6 (57.2; 42.2 to 57.2) | 64.3 (73.6; 45.2 to 73.6) | +35.1% |
| menu stand-in: save to a named slot | 240.5 (341.7; 201.9 to 341.7) | 232.4 (322.9; 219.4 to 322.9) | -3.4% |
| menu stand-in: load it back | 251.5 (297.6; 234.1 to 297.6) | 286.8 (395.4; 240.6 to 395.4) | +14% |
| menu stand-in: Play to the Pre-match screen | 50.6 (90; 47.9 to 90) | 67 (89.5; 57.4 to 89.5) | +32.4% |
| menu stand-in: Play to the matchday screen | 358 (397; 336.3 to 397) | 435.6 (466.8; 348.2 to 466.8) | +21.7% |
| machine load before | 1.3 (1.86; 0.7 to 1.86) | 1.24 (1.73; 0.95 to 1.73) | -4.6% |
