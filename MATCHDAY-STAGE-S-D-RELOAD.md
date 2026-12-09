# Stage S: the half-time reload point (Q7), explained and corrected

**Approved by John on 9 December 2026 at 14:43** (his message at the end of `MATCHDAY-STAGE-D-PLAN.md`): Stage S is formally closed at commit `20a40d6`, build `1.8.0-matchday3r`, with `cc32e91` kept as the original S-d checkpoint; Q7 is resolved. He accepts the remaining limitation (a different action can move the later luck on) and wants no separate streams for each kind of event.

Prepared 9 December 2026 for John, answering section 3 of his message of 09:06 (in his words at the end). **It turned out to be a contained correction, so I have made it** as a separate commit on top of the S-d checkpoint, which stays preserved at `cc32e91` / `1.8.0-matchday3q`. The new build is `1.8.0-matchday3r`. It affects only games with the substitution rules on; the game as it stands today (rules off) is untouched. Stage S is not closed: that is for John.

## 1. In short

* **The football was never affected.** Every match's second half (and first half) comes from that match's own numbers, kept in the game. A reload could not change a score, a scorer, a card, an injury, a substitution or a rating.
* **What could change was everything drawn from the game's general random numbers after half-time:** the crowds at that round's matches (and so the gate money), the next cup draw, training, transfers and the week's other events.
* **They were not decided before the save.** The game's general random numbers were never kept in a saved game. The page drew them afresh (the browser's own random numbers), so they were only decided when the week finished. Reloading did not alter something already settled; it gave the second step new numbers.
* **Nothing was ever counted twice or missed.** The save tests already proved that a game saved and loaded at any point comes out the same as one played straight through when the numbers are the same, field by field.
* **Corrected:** a game with the rules on now keeps its own random numbers in the saved game. Saved and loaded at half-time, at a European half-time or before Play, in the same page or a new one, it goes on exactly as it would have done: the same crowds, money, draws and events. A game played straight through is unchanged, week for week.

## 2. John's questions

**Which events and financial figures can change?** (before the correction, after a half-time reload, with the same decisions)

* the crowd at every match of the round, which is decided when the match finishes; so the home clubs' gate receipts, and the gate records and averages on the Finances screen;
* the draw for the next round of a cup played that week;
* the week's events that follow the matches: training gains and training knocks, transfer bids from computer clubs and their prices, a player becoming unsettled, contract renewals and expiries, sponsorship and television money, ground bills, job offers; at the end of a season also retirements, youth players and the computer clubs' business;
* through those, the following weeks too (a player who improves in training plays better next week).

Measured on the S-d build, saving at half-time and finishing the week in a new page, against the same week without saving, over 44 weeks of a two-manager game: the results and scorers differed in **0** weeks; crowds and money in **42**; training, injuries or transfers in **29**; the news in **25**; the cup draw in **10** (every week that had one).

**Were they already determined before the game was saved?** No. None of them is drawn before half-time, and the random numbers they would use were not part of the saved game, so they were not determined at all until the week finished.

**Does reloading change subsequent random numbers?** Before the correction, yes in effect: a loaded game took whatever numbers the page gave it, so the rest of the week (and so the rest of the game) went a different way. Now, no: the game's place in its own random numbers is saved with it, so the same numbers come next however often it is saved and loaded.

**Can identical decisions give different results, finances, transfers or events simply because of a save and reload?** Results: no, before or after. Finances, transfers and other weekly events: yes before the correction; no now. One honest limit: "identical decisions" means every action that draws on the game's luck, including bids, contract offers and scout searches. A manager who, after reloading, makes a bid he had not made before will move the numbers on, and the week's luck after it will differ. That is how the game's luck has always worked between weeks; giving each kind of event its own separate numbers would remove even that, but it is a bigger change, and I do not recommend it now.

**Could any financial or statistical processing be duplicated or omitted?** No. `test-subs-save.js` plays whole seasons three ways (straight through; saved and loaded at every half-time, every decision and every full time; and with every second step failing part way and being run again from the save) and requires the same game every week, balances, statistics, records and news included. The new `test-subs-reload.js` does the same across pages, to the last field. A gate, a prize, a wage bill or a statistic counted twice or missed would show at once.

## 3. The correction

* **What changed:** with the substitution rules on, a game has its own random numbers, and the generator's state (one number) is kept in the game (`state.subs.rng`). It carries on the very sequence the page's numbers would have given, so a game played straight through is unchanged: the rules-on fingerprints of three games over two seasons are identical every week (the kept number itself left out of the comparison). With the rules off nothing changes: same code path, same numbers, and the rules-off safeguards pass.
* **Games without the number:** a game upgraded from an earlier save, or a preview game saved before this build, gets one from its own name and where it stands, without drawing on its luck. An upgraded game uses it only from the season the rules start in, so the rest of its current season plays exactly as before (as `test-subs-migrate.js` requires).
* **Size:** about 30 lines in the engine (listed in the Stage S safeguard: 33 listed changes outside the two Stage S blocks, 30 at S-d); no screen changes; the saved game grows by a few bytes.

**Tests:**

* **New, `test-subs-reload.js`** (7 checks): a season and a half of a two-manager game, saved at every half-time and finished in a new page, the same as without saving, to the last field (64 of 64 weeks, 14 with a European round, a season end); the same for saves at a European half-time (4 of 4) and before Play (64 of 64); the same save loaded in two new pages gives the same week twice; crowds still vary from match to match (633 different crowds); a bid made after loading gets the same answer, bid after bid; and a game played straight through is unchanged (`test-subs-on.js` against the S-d references).
* **Changed, `tools/subs-on-fingerprint.js`:** it leaves out the kept number (how the numbers are kept, not what they produce), so the S-d references still apply. **`tools/reference/stage-s-engine-edits.json`** written again (33 changes).
* **Changed, `test-subs-ui.js` and `test-subs-viewer.js`:** they now build the preview afresh before they start (under a second), so an old preview left in a copy of the repository can no longer give misleading failures, as John asked (section 5 of his message). My regression run does the same before every run.
* **Full regression** (60 suites, from a clean copy with the game and the preview built first): 58 pass. The two failures are the known exceptions: `test-camera.js` (the desktop camera, Stage D) and the `test-phase25.js` stopwatch (463 ms against 400 in that run; run alternately on the same machine, this build 405 ms and the C2 checkpoint `b53c081` 418 to 434 ms, so it is the machine, not this change; Stage Q, Q5). One suite, `test-subs-migrate.js`, failed in that run and showed a real mistake in my first version: an upgraded game switched to its own numbers part way through its last week before the rules start. Corrected (the choice is now settled when a game is handed to the engine, never part way through a week), and every Stage S suite and safeguard rerun in the clean copy afterwards: all pass.

## 4. Decided

John approved the correction (9 December 2026, 14:43). Stage S closed at `20a40d6` / `1.8.0-matchday3r`; `cc32e91` kept as the S-d checkpoint; Q7 resolved.

---

## John's message of 9 December 2026, 09:06, section 3, in his words

> There is one outstanding point I'd like to clarify before formally closing Stage S.
>
> The final report mentions that crowd, money and later weekly events can differ following a half-time reload.
>
> I appreciate that we previously agreed to record this in Stage Q, but I'd like to establish the precise nature of the issue.
>
> Please clarify:
>
> - Which events and financial figures can change.
> - Whether these events were already determined before the game was saved.
> - Whether reloading changes subsequent random numbers used by the game.
> - Whether identical managerial decisions can produce different results, finances, transfers or other weekly events simply because the game was saved and reloaded.
> - Whether any financial or statistical processing could be duplicated or omitted.
>
> If this is a relatively contained correction, I'd prefer to resolve it before formally closing Stage S.
>
> If it requires a more substantial change, please explain the implications so we can make an informed decision about whether to retain it as a release-blocking item in Stage Q.
>
> I don't want to reopen the wider Stage S scope.
