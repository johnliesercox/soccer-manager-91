# Stage Q, Q-d5: the text catalogue

**25 December 2026.** For John's review. File: **`sm91-text-catalogue.xlsx`** (kept in the repository at `docs/`). Taken from build
`1.8.0-matchday-qd4`, commit `04c31a4`. **No wording has been changed, and none will be until you return your amendments.**

## 1. What is in it

**2,558 pieces of text in 17 sections.** Of these, 2,162 are the customer game's wording, 244 are names (clubs, competitions, sponsors) and 152
belong to the substitutions preview, which are there for information only.

Each row has what you asked for: a reference (such as `MNY-028`), the screen, the context, the existing wording, a blank yellow cell for yours, and
notes on what the game fills in. I added two columns: examples from the running game where I have them (553 rows), and where the text sits in
the code, which is for me.

Three tabs come first:
* **Read me:** how to use it, and a count of your amendments by section.
* **Points to consider:** 19 points for your decision (section 3).
* **Terms:** how often each football and game term is used, so that you can settle on one.

## 2. How to use it

1. Write only in the yellow cells. Blank means keep. DELETE means take it out.
2. Keep the {curly brackets} you need. The game fills them in.
3. In [square / brackets] the game shows one of the choices.
4. The notes say where the same words appear elsewhere. Add "everywhere" if you want them all changed.
5. Send back the file or a Google Sheets copy, with the references as they are.

**A suggested order,** if you want to split it: Points to consider and Terms first, because they may settle many rows at once. Then How to play,
Matchday screens, Match commentary, and the rest. You can return it in parts if that suits you better.

## 3. The points I noticed

None has been acted on.

* **Recorded earlier:** Q48 ("bottom of Division 4" is not always true, `HOM-159` and `NWS-088`); the youth coach's "None" (Q38); all the recovery
  screens together (Q49 and Q55).
* **The 1991 setting:** "xG" is a modern term. Three sponsors share names with real companies or brands, as far as I know: Britannia Building Society,
  Sovereign Cigarettes and Imperial Tobacco Co. The others have not been checked. This may be a question for Milestone 5 as much as for wording.
* **Advice to managers:** eight lines could be read as telling the manager what to do, such as "Sort the finances out." (`NWS-013`). So could the
  match plan's lines on what suits which opponent, though those are part of the tactics you approved.
* **Consistency:** ten sets of terms that vary, such as XI and eleven, or keeper and goalkeeper.
* **Rarely shown:** 345 lines that I did not meet while collecting examples, and a joke fixture ("Sleigh Bogey v nobody, abandoned") that
  appears in the results in about one week in 173.

## 4. How I know it is complete

* It was read from the game's code by a tool, not collected by hand, so rare messages are included.
* I then compared it with 12,390 texts taken from the screens while the tests played the game, both builds. The words that matched no row
  were looked at one by one. They were labels run together with their values, dates, names used by the tests, tools of the development
  build, and text of the old version 1.7.0.
* **Not in it:** the first names and surnames players are made from, and the development tools.
* The tools are in `tools/text-catalogue`, and will be used again to show that every amendment has gone in and nothing else has changed.

## 5. What happens next

When your amendments come back I will first list anything unclear, anything that does not fit its space, and any change that would affect more
rows than you may expect. **Changing the game's wording needs your word to start,** and so does Q-d6.
