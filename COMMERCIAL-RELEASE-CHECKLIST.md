# Soccer Manager '91: commercial release checklist

Started 4 December 2026 at John's request, at the close of Milestone 4, Stage R. A list of things to settle before any commercial release, kept so that nothing agreed along the way is lost. It is not a plan to release and authorises nothing: no merge into main, deployment or tag happens without John's explicit approval.

I am not a lawyer. Where an item is a legal question, this file records what was read and what is still to be confirmed, not advice.

## 1. Artwork

| # | Item | State | Where it is recorded |
|---|---|---|---|
| 1.1 | Players, goalkeepers and the referee are drawn from the Blender D2 library alone | Decided by John, 4 December 2026: "For our eventual commercial release, my preference is to include only the Blender player library rather than unnecessarily carrying two complete sets of player artwork." Development builds are Blender only from that day | `BLENDER-LIBRARY.md`; `MATCHDAY-STAGE-R-FINAL-REPORT.md` |
| 1.2 | The painted player library (Option E) is not in the release | It stays in the repository as a historical reference and a recoverable fallback (`ISO_STYLES=E python3 build.py`), not in the build | `ARTWORK-MANIFEST.md`, section 11 |
| 1.3 | The player artwork depends on no AI image model | True since Stage R: our own figure, scripts and renders | `ARTWORK-MANIFEST.md`, section 11 |
| 1.4 | **Environmental artwork made with Floyo (the stadium, stands, crowd, advertising boards): Floyo's own terms for commercial use of outputs** | **Open. John is best placed to confirm.** Floyo publishes a guide to licensing for commercial work and a list of models marked for commercial use; each model in the manifest should be looked up there as a second check | `ARTWORK-MANIFEST.md`, section 8, point 2, and sections 9 and 10 |
| 1.5 | The licence of every model, adapter and node used for artwork that ships | Read and recorded for everything in the game today (Apache 2.0 for the models behind the scenery). To be read again at release, since terms change | `ARTWORK-MANIFEST.md`, sections 2, 9 and 10 |
| 1.6 | No club names, badges, kit designs, sponsors or real brands in any artwork or prompt | The rule every picture follows; the advertising boards were replaced with invented ones on 2 December 2026 | `ARTWORK-MANIFEST.md`, sections 1 and 9 |
| 1.7 | The artwork production manifest is complete and current | Maintained at every stage, by John's standing decision | `ARTWORK-MANIFEST.md` |

## 2. Store and disclosure

| # | Item | State |
|---|---|---|
| 2.1 | **What a store asks a developer to declare about AI-made art** | **Open. To be checked at the time of a submission.** As I understand it Steam asks for a description when a game is submitted; that needs confirming then. The manifest is written so that the answer can be taken from it: which pictures an image model had a hand in (scenery), and which it did not (every player picture) |
| 2.2 | Use of an AI assistant in writing the game's code | To be considered with 2.1 if a store asks |

## 3. The game itself

| # | Item | State |
|---|---|---|
| 3.1 | Names in the game. It uses real club names (Blackpool and Hartlepool United, for example), and it is a remake of a game published in 1991 | Raised here for John to consider; not something Stage R looked at. Whether either needs clearing for a commercial release is a question for whoever advises on it |
| 3.2 | Saved games from every released version still load | Held by the regression suites at each stage; to be confirmed on the release build |
| 3.3 | The game runs offline as a single file | Held at each stage; to be confirmed on the release build |
| 3.4 | Phone performance and memory within limits | Measured at each stage; to be confirmed on the release build |
| 3.5 | Tool licences: Blender (GPL, a tool: pictures made with it are their maker's), the test tools (not shipped) | Recorded in `ARTWORK-MANIFEST.md`, section 2 |
| 3.6 | **Real-device migration of existing saves from the live game: a mandatory pre-launch requirement** (John, 22 December 2026, 17:04, `MATCHDAY-STAGE-Q-C4-APPROVAL.md`, section 5) | Not started. Q-d2 tested migration in the test browser on the same origin (Option A), with every value kept (`MATCHDAY-STAGE-Q-D2.md`, section 3); the check on a real phone, from the live game's own web address, is done in Milestone 5 before launch. "Please ensure the migration verification is completed before exposing existing customers' saves to any irreversible changes." |
| 3.7 | **A migration recovery and rollback proposal, before commercial deployment** (same message, section 5): preservation of existing saved careers; active games and named save slots; failed or interrupted migration; prevention of repeated migration; recovery from an unsuccessful deployment, including compatibility with saves already migrated | Not started; for Milestone 5, for John's approval before any deployment |
| 3.8 | Broader real-device and browser compatibility testing (another older or lower-specification phone where available) | John is checking whether another phone is available for Q-d; otherwise kept for commercial preparation (same message, section 6) |
| 3.9 | **The web address of the commercial release** (Q-d2, 23 December 2026, `MATCHDAY-STAGE-Q-D2.md`, section 10). Browser saves belong to an address. If the release has a different one, existing careers will not carry over, and the live 1.7.0 cannot export them | For John's decision early in Milestone 5, before 3.6 and 3.7 |
| 3.10 | **The storage limit in Safari** (same report, section 6): nine of the largest games fit in Chromium; under a limit of half the size, six of the largest named saves fit beside the game in progress, and the next is refused in words | To be checked on a real iPhone or iPad, with 3.8 |
| 3.11 | **Other projects at the same web address** (Q58): an update of the game removes their offline copies, and they could remove its own | With 3.9 |
| 3.12 | **Rollback evidence** (same report, section 7): two games saved by 1.8.0 opened in 1.7.0 with every value, played on and came back | An input to 3.7, not a complete test |
| 3.13 | **Rollback and the extra saves** (Q-d2 closeout, `MATCHDAY-STAGE-Q-D2-CLOSEOUT.md`, section 7): 1.8.0 can list more than eight saves ("Before repair" copies are extras). The next named save made in 1.7.0 keeps only the newest eight and removes the rest | An input to 3.7: the rollback proposal must say what happens to them |
| 3.14 | **John's mandatory list for commercial migration** (23 December 2026, 17:09, `MATCHDAY-STAGE-Q-D2-REVIEW.md`, section 8): real-device migration; careers kept if the address changes; a way out of 1.7.0 if needed; recovery and rollback; migrated saves and rollback; Safari on a real device; broader mobile browsers; offline cache isolation (3.11); the Mixpanel validation | Mandatory, Milestone 5; the address and the transfer strategy early in it |
| 3.15 | **A safe transition from 1.7.0** (John, 24 December 2026, `MATCHDAY-STAGE-Q-D2-APPROVAL.md`): how windows still running 1.7.0 are identified or retired, and how the risk of one overwriting newer progress is minimised. "A warning alone should not be assumed sufficient without assessing the practical customer experience." | Mandatory, Milestone 5, with 3.7 and 3.9 |
| 3.16 | **The supported browser requirements** (same message), including browsers too old for the full protection of a game open in two windows (Q51) | Mandatory, Milestone 5 |
| 3.17 | **The installed home-screen game open beside a browser tab, on a real device** (same message; Q51) | Not yet tested; with 3.6 and 3.8 |
| 3.18 | **Rollback must keep every named save and recovery backup** (same message): "rather than allowing the older eight-save limit to discard a career" | A requirement on 3.7; the evidence is 3.13 |
| 3.19 | **iPhone: the home-screen game has its own, empty storage,** so a career begun in Safari is not seen there; and Safari can delete a site's data after seven days of use without a visit | Raised 25 December 2026 in the Milestone 5 plan; with 3.10 and 3.16 |
| 3.20 | **GitHub Pages:** not allowed for an online business, a soft limit of 100 GB a month, and on the free plan only from a public repository | Raised 25 December 2026; with 3.9 |
| 3.21 | **Usage counts, read in the code:** those made offline are lost; an older save can send one twice; a week is counted just before it is stored | Raised 25 December 2026; for the review in 3.14 (Q37) |

The proposed plan for Milestone 5 (25 December 2026) is with John for his review. It is kept in the project, not in this public repository.

## 4. How this file is kept

An item is added when a stage raises something a release would need settled, and marked done only with a date and where the evidence is. Nothing here is closed by assumption.
