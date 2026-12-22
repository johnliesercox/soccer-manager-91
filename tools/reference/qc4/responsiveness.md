# Q-c benchmark, 2026-12-22T10:42 to 2026-12-22T11:35 (UTC)

Builds: ref = /home/claude/qc-sites/ref; qc2b = /home/claude/qc-sites/qc2b; qc3 = /home/claude/soccer-manager-91. 3 rounds, alternating. Parts: page, subs, menu. Times in ms unless named.

| Measure | ref: median (slowest tenth; low to high) | qc2b: median (slowest tenth; low to high) | qc3: median (slowest tenth; low to high) | qc2b against ref | qc3 against ref |
|---|---|---|---|---|---|
| page: start-up to the title | 1064.6 (1139.3; 1063.2 to 1139.3) | 1150.4 (1493.4; 1003.1 to 1493.4) | 1111.3 (2002.3; 1070.4 to 2002.3) | +8.1% | +4.4% |
| page: art ready | 3401.5 (3448.5; 3325.1 to 3448.5) | 3367.3 (3748.9; 3275.2 to 3748.9) | 3342.2 (4296.9; 3318.4 to 4296.9) | -1% | -1.7% |
| page: Play to Pre-match (median) | 17.7 (19.1; 17.2 to 19.1) | 18.1 (21.1; 17.7 to 21.1) | 19.4 (19.9; 19.3 to 19.9) | +2.3% | +9.6% |
| page: Back to club | 17.8 (27.1; 16.6 to 27.1) | 21.8 (32.1; 18.5 to 32.1) | 19.5 (20.2; 12 to 20.2) | +22.5% | +9.6% |
| page: Pre-match changes nothing (1 = yes) | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 0% | 0% |
| page: Text to first line | 95.3 (113.9; 86.1 to 113.9) | 117 (130.3; 116.2 to 130.3) | 96.9 (97.7; 92.5 to 97.7) | +22.8% | +1.7% |
| page: Instant result | 63.8 (81.1; 63.8 to 81.1) | 61.5 (63.8; 48 to 63.8) | 63.8 (64.1; 48.2 to 64.1) | -3.6% | 0% |
| page: Money summary | 31 (31.1; 30.1 to 31.1) | 30.6 (31; 30.5 to 31) | 30.5 (30.7; 27.2 to 30.7) | -1.3% | -1.6% |
| page: Money forecast | 31.1 (31.2; 31 to 31.2) | 30.7 (31.3; 29.5 to 31.3) | 30.8 (30.9; 30.5 to 30.9) | -1.3% | -1% |
| page: Money statement | 31.2 (31.3; 30.9 to 31.3) | 31.1 (31.7; 31 to 31.7) | 31.2 (32.5; 31 to 32.5) | -0.3% | 0% |
| page: after match, Skip | 125.3 (126; 114.7 to 126) | 108.5 (126.7; 100.6 to 126.7) | 109.3 (121.1; 108.7 to 121.1) | -13.4% | -12.8% |
| page: after match, Full time | 28.1 (28.7; 27.3 to 28.7) | 36.5 (36.8; 29.6 to 36.8) | 28.6 (31.5; 24.3 to 31.5) | +29.9% | +1.8% |
| page: after match, Continue | 30.3 (31.1; 24.9 to 31.1) | 29.7 (30.6; 29.2 to 30.6) | 30.2 (30.9; 21.2 to 30.9) | -2% | -0.3% |
| page: after match, the week's close | 31 (31; 30.6 to 31) | 30.9 (32.1; 29.4 to 32.1) | 31.2 (31.2; 31.1 to 31.2) | -0.3% | +0.6% |
| page: after match, worst frame | 100 (100.1; 100 to 100.1) | 100 (116.7; 83.3 to 116.7) | 99.9 (116.8; 83.3 to 116.8) | 0% | -0.1% |
| memory: start-up heap MB | 5 (5; 4.9 to 5) | 4.9 (4.9; 4.9 to 4.9) | 4.9 (5; 4.9 to 5) | -2% | -2% |
| memory: after first match built MB (no clean-up forced from Q-c2) | 20.3 (20.5; 19.5 to 20.5) | 19.6 (19.8; 17.7 to 19.8) | 20 (24.2; 19.3 to 24.2) | -3.4% | -1.5% |
| memory: peak in first match MB | 28.4 (29.4; 28.1 to 29.4) | 26.2 (27.4; 25.6 to 27.4) | 28 (29.5; 27.4 to 29.5) | -7.7% | -1.4% |
| memory: after 20 matches MB | 14.3 (14.3; 14.2 to 14.3) | 14.2 (14.2; 14.2 to 14.2) | 14.3 (14.3; 14.3 to 14.3) | -0.7% | 0% |
| memory: trend last 10, KB a match | 19 (20; 19 to 20) | 19 (19; 19 to 19) | 19 (19; 16 to 19) | 0% | 0% |
| memory: pictures held after 20 matches | 921 (922; 916 to 922) | 928 (931; 926 to 931) | 922 (934; 916 to 934) | +0.8% | +0.1% |
| memory: picture MB after 20 matches | 6.3 (6.3; 6.3 to 6.3) | 6.4 (6.4; 6.4 to 6.4) | 7.3 (7.3; 7.2 to 7.3) | +1.6% | +15.9% |
| memory: elements after 20 matches | 2389 (2390; 2384 to 2390) | 2396 (2399; 2394 to 2399) | 1522 (1523; 1522 to 1523) | +0.3% | -36.3% |
| page: requests beyond 127.0.0.1 | 0 (0; 0 to 0) | 0 (0; 0 to 0) | 0 (0; 0 to 0) | - | - |
| page: scene, matches 11 to 20 at full speed (median) | 808 (971; 742 to 971) | 520 (554; 440 to 554) | 539 (606; 520 to 606) | -35.6% | -33.3% |
| watch cold: tapToFirstPicture | 2002.5 (2106.2; 1862.6 to 2106.2) | 1878.1 (2247.3; 1673.9 to 2247.3) | 2052.4 (2075; 1453.1 to 2075) | -6.2% | +2.5% |
| watch cold: weekPlayedUntilScreen | 54.6 (58.6; 47.8 to 58.6) | 57.5 (57.7; 53.7 to 57.7) | 49.4 (62.4; 46.6 to 62.4) | +5.3% | -9.5% |
| watch cold: timeline | 73.9 (80.6; 56.9 to 80.6) | 80.7 (93.7; 75.9 to 93.7) | 76.2 (81.8; 69.9 to 81.8) | +9.2% | +3.1% |
| watch cold: scene | 1608.8 (1748.6; 1570.7 to 1748.6) | 1538 (1858.3; 1292.3 to 1858.3) | 1681.7 (1705.3; 1170.4 to 1705.3) | -4.4% | +4.5% |
| watch cold: firstFrame | 188.7 (197.2; 128.4 to 197.2) | 194.6 (201.7; 126.1 to 201.7) | 175.3 (192.1; 114.2 to 192.1) | +3.1% | -7.1% |
| watch cold: scenesBuilt | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 0% | 0% |
| watch cold: worstFrameNext10s | 16.8 (33.4; 16.8 to 33.4) | 33.3 (33.3; 33.2 to 33.3) | 33.3 (33.3; 16.8 to 33.3) | +98.2% | +98.2% |
| watch cold: peakHeapMB | 28.4 (29.4; 28.1 to 29.4) | 26.2 (27.4; 25.6 to 27.4) | 28 (29.5; 27.4 to 29.5) | -7.7% | -1.4% |
| watch cold: longest frame before first picture | 2233.2 (2333.2; 1983.3 to 2333.2) | 2099.9 (2483.3; 2050 to 2483.3) | 2183.2 (2200; 1650 to 2200) | -6% | -2.2% |
| watch warm: tapToFirstPicture | 1811.8 (1852.1; 1453.3 to 1852.1) | 1795 (2109.1; 1030.7 to 2109.1) | 1332.4 (1541; 1323.5 to 1541) | -0.9% | -26.5% |
| watch warm: weekPlayedUntilScreen | 31.3 (38; 27.3 to 38) | 42.3 (56.4; 36.6 to 56.4) | 36.5 (45.9; 30.3 to 45.9) | +35.1% | +16.6% |
| watch warm: timeline | 44.4 (61.1; 26.6 to 61.1) | 43.3 (59.4; 40.7 to 59.4) | 40.1 (44.2; 31.8 to 44.2) | -2.5% | -9.7% |
| watch warm: scene | 1496.6 (1587.7; 1259.1 to 1587.7) | 1553.6 (1867.9; 857.6 to 1867.9) | 1125.8 (1364.3; 1118.8 to 1364.3) | +3.8% | -24.8% |
| watch warm: firstFrame | 107.6 (266.1; 52.7 to 266.1) | 84 (120.9; 51.7 to 120.9) | 81.9 (90; 65.6 to 90) | -21.9% | -23.9% |
| watch warm: scenesBuilt | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 1 (1; 1 to 1) | 0% | 0% |
| watch warm: worstFrameNext10s | 33.4 (83.3; 16.8 to 83.3) | 100 (150; 33.4 to 150) | 33.3 (33.3; 16.8 to 33.3) | +199.4% | -0.3% |
| watch warm: peakHeapMB | 39.3 (40.5; 30.9 to 40.5) | 37.8 (39.9; 32.5 to 39.9) | 32.8 (39; 31.7 to 39) | -3.8% | -16.5% |
| watch warm: longest frame before first picture | 1899.9 (1983.2; 1516.6 to 1983.2) | 1999.9 (2166.6; 1150 to 2166.6) | 1350 (1566.7; 1333.3 to 1566.7) | +5.3% | -28.9% |
| preview stand-in: tap to first picture, first half | 4012 (4013; 3429 to 4013) | 3344 (3830; 2775 to 3830) | 3501 (3880; 3039 to 3880) | -16.7% | -12.7% |
| preview stand-in: tap to first picture, second half | 5600 (6367; 5087 to 6367) | 3578 (3628; 3532 to 3628) | 3523 (4229; 3327 to 4229) | -36.1% | -37.1% |
| preview stand-in: worst frame, first half | 750 (866.6; 466.6 to 866.6) | 783.3 (4933.2; 749.9 to 4933.2) | 116.7 (4983.2; 83.3 to 4983.2) | +4.4% | -84.4% |
| preview stand-in: worst frame, second half | 6099.8 (7199.8; 1049.9 to 7199.8) | 5233.1 (5283.1; 5083.2 to 5283.1) | 4633.2 (5616.4; 3899.9 to 5616.4) | -14.2% | -24% |
| preview stand-in: slower than 30 a second %, first half | 2 (3.1; 1.5 to 3.1) | 1.4 (3.8; 1.4 to 3.8) | 1 (1.1; 0.5 to 1.1) | -30% | -50% |
| preview stand-in: slower than 30 a second %, second half | 1.7 (1.7; 1.4 to 1.7) | 1.6 (1.7; 0.9 to 1.7) | 0.7 (1.2; 0.4 to 1.2) | -5.9% | -58.8% |
| preview stand-in: heap at the end MB | 117.4 (127.1; 113.2 to 127.1) | 120.9 (122.5; 115.9 to 122.5) | 130 (132.6; 116 to 132.6) | +3% | +10.7% |
| half-time, desktop: Play to half-time | 115 (118; 97 to 118) | 106 (118; 103 to 118) | 101 (127; 100 to 127) | -7.8% | -12.2% |
| half-time, desktop: Keep the team to matchday | 101 (112; 98 to 112) | 97 (106; 79 to 106) | 88 (112; 87 to 112) | -4% | -12.9% |
| half-time, phone 4x: Play to half-time | 520 (589; 515 to 589) | 477 (486; 429 to 486) | 488 (543; 484 to 543) | -8.3% | -6.2% |
| half-time, phone 4x: Keep the team to matchday | 452 (532; 432 to 532) | 466 (495; 377 to 495) | 430 (476; 407 to 476) | +3.1% | -4.9% |
| menu stand-in: bar: squad | 119.3 (121; 88.4 to 121) | 108.3 (109.7; 63.1 to 109.7) | 113.5 (122.8; 83.9 to 122.8) | -9.2% | -4.9% |
| menu stand-in: bar: transfers | 68.7 (84.7; 65.1 to 84.7) | 62.9 (81.6; 42.8 to 81.6) | 66.1 (71.7; 47.1 to 71.7) | -8.4% | -3.8% |
| menu stand-in: bar: table | 94.5 (106.3; 87.7 to 106.3) | 72.6 (101.7; 61.6 to 101.7) | 94.2 (97.8; 65.1 to 97.8) | -23.2% | -0.3% |
| menu stand-in: bar: club | 67.4 (72.6; 61.4 to 72.6) | 60.9 (76.4; 48.8 to 76.4) | 60 (84.1; 40.3 to 84.1) | -9.6% | -11% |
| menu stand-in: bar: home | 61.1 (72.1; 55.3 to 72.1) | 67.1 (67.8; 39.7 to 67.8) | 50.4 (64.3; 44 to 64.3) | +9.8% | -17.5% |
| menu stand-in: the season's statistics | 90.6 (91; 90.2 to 91) | 62.8 (86.5; 62.5 to 86.5) | 62.4 (65.3; 55.4 to 65.3) | -30.7% | -31.1% |
| menu stand-in: Saves screen | 80.1 (94.2; 79.9 to 94.2) | 75.9 (85.8; 65.9 to 85.8) | 80.5 (86.5; 58.3 to 86.5) | -5.2% | +0.5% |
| menu stand-in: save to a named slot | 344.2 (354.7; 315.8 to 354.7) | 276 (299.1; 233.6 to 299.1) | 314.7 (379.4; 223.3 to 379.4) | -19.8% | -8.6% |
| menu stand-in: load it back | 339.8 (353.7; 337 to 353.7) | 313.3 (376.5; 288.6 to 376.5) | 356.8 (389.7; 254.8 to 389.7) | -7.8% | +5% |
| menu stand-in: Play to the Pre-match screen | 119 (119.9; 97.4 to 119.9) | 115.6 (166; 101.5 to 166) | 79.5 (129.4; 71.2 to 129.4) | -2.9% | -33.2% |
| menu stand-in: Play to the matchday screen | 555.2 (595.7; 539.2 to 595.7) | 557.1 (689.5; 469.9 to 689.5) | 491.4 (533.9; 393.3 to 533.9) | +0.3% | -11.5% |
| machine load before | 1.24 (1.5; 1.15 to 1.5) | 1.28 (1.29; 1.24 to 1.29) | 1.16 (1.53; 1.01 to 1.53) | +3.2% | -6.5% |
