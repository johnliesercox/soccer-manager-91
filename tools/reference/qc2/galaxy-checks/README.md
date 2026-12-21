# Q-c2 Galaxy bench copies: the checks (19 December 2026)

Each copy was run in full by `tools/qc-device-bench-check.js` in the stand-in browser, with a saved game and slot put there first.

| Copy | Ran | Finished | Saved game and slot unchanged | Keys outside its own | Requests beyond the file | Page errors | Background worker |
|---|---|---|---|---|---|---|---|
| sm91-qc2-bench-1-reference-qb5f.html | 94 s | yes | yes | none | 0 | 0 | started, answered in 103 ms |
| sm91-qc2-bench-2-qc2.html | 91 s | yes | yes | none | 0 | 0 | started, answered in 149 ms |
| sm91-qc2-bench-3-reference-qb5f-halves.html | 149 s | yes | yes | none | 0 | 0 | started, answered in 110 ms |
| sm91-qc2-bench-4-qc2-halves.html | 145 s | yes | yes | none | 0 | 0 | started, answered in 108 ms |

Made with `tools/qc-device-bench.js` from the development file (customer rules) and the rules-on preview of the reference
(`7a8fd38`) and of Q-c2 (`00dea67`, the game code tested at `dc69b03`).

## 21 December 2026: two copies for an optional targeted run after step 4 was withdrawn

Made with the bench as updated on 21 December (it now also records the time from the tap to moving playback) and checked the same
way: both finished in the stand-in browser, left the saved game and slot unchanged, wrote nothing outside their own keys, sent
nothing, had no page errors, and found the background worker.

| Copy | Ran | Background worker |
|---|---|---|
| sm91-qc2b-bench-5-reference-qb5f.html (reference `7a8fd38`, customer rules) | 93 s | started |
| sm91-qc2b-bench-6-qc2-final.html (Q-c2 final `126d6c5`, `1.8.0-matchday-qc2b`, customer rules) | 88 s | started, answered in 136 ms |
