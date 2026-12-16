# Stage Q, Q-b5: John's consolidated interface list, as received

**Received 16 December 2026, 12:29, as an attached text. Kept here word for word.**

**It arrived cut short.** It says there are 23 numbered items. The text stops part of the way through UI22 (the last words are "the first intake doesn't arrive until the end of the season."), and UI23 and anything after it are not in it. John has been asked for the rest; this file is to be replaced with the whole text when it comes. The review of the 22 items that did arrive is `MATCHDAY-STAGE-Q-B5-SCOPE.md`.

Everything below this line is John's, unaltered.

---

# Q-b5 – Consolidated Interface Review, Scope and Timeline

I've now completed my initial screen-by-screen review of the management interfaces and matchday screens, working through the feedback with ChatGPT.

Overall, I'm very happy with the Premium Dark design and the direction we've taken. The game has come a long way, and I don't believe we need another fundamental redesign. Most of the remaining work involves improving navigation, presentation, accessibility of information and the overall managerial experience.

There are, however, several areas where I believe improvements will make a significant difference to the enjoyment of the game, particularly for someone playing it for the first time.

I've consolidated everything into 23 numbered items below.

At this stage, I would like us to review the requirements, agree the scope, identify technical dependencies and establish realistic timelines before implementation begins.

---

# 1. Overall Design Philosophy

One of the main things that has become apparent during my review is that some areas of the game provide too much guidance about how the manager should play, while other areas don't provide enough information to make informed decisions.

I want to move towards the following principle:

**Give the manager the information they need to make decisions, but don't tell them which decisions to make.**

Part of the enjoyment of a football management game is experimenting, making mistakes, discovering what works and experiencing the consequences of those decisions.

For example:

- Managers should be able to understand their club's financial position and forecast profitability.
- Managers should be able to assess their stadium capacity and attendances.
- Managers should experiment with ticket prices themselves.
- Managers should decide when to expand their stadium.
- Managers should work out how to build a successful squad.
- Better scouts should provide meaningful advantages through additional information.

We should retain factual information, forecasts, explanations of game mechanics and important risk warnings, but remove unnecessary prescriptive advice.

The Premium Dark design remains approved. Please retain the existing visual identity, colours, typography and layouts wherever they already work well.

---

# 2. Startup, Main Menu and Club Home

## UI01 – Remove the old startup screen

When launching the game, the old blue startup screen appears briefly before the new Premium Dark main menu loads.

Please remove this so that the initial experience is consistent with the new design.

If a loading screen is technically necessary, use a dark, appropriately branded loading screen without introducing an artificial delay.

## UI02 – Main Menu footer

Remove the following text from the bottom of the main menu:

“Version 1.8.0-matchday-qb4c. A tribute to the 1991 Amiga original. Real club names belong to their clubs. Sends anonymous usage counts; see How to play.”

The version information, acknowledgement, disclaimer and relevant usage/privacy information should remain accessible through an appropriate How to Play or About the Game section.

I'm happy with the rest of the main menu, including the logo, tagline, buttons and overall layout.

## UI03 – Club Home update notification

Remove the version update notification and associated “See what's new” button from the Club Home screen.

What's New is already accessible from the opening menu and doesn't need to be repeated here.

The This Week section should focus on information relevant to managing the football club.

## UI04 – Development build section

Remove the entire Development Build section from the customer-facing game.

However, please retain the development and testing functionality in a separate development-only build, as we will still need these tools for Q-c, Q-d and potentially future development.

We should now begin separating the customer-facing experience from our internal development environment.

---

# 3. Fixtures, Results and Scouting

## UI05 – Fixtures screen

Remove the following explanatory text from the bottom of the Fixtures screen:

“* after extra time or penalties. N is a neutral ground.”

Where relevant, use clear contextual indicators such as AET, Pens or Neutral so that the information remains understandable without requiring a permanent explanatory footer.

I'm happy with the remainder of this screen.

## UI06 – Results screen attendances

Please add match attendances to the Results screen.

I would like to be able to compare attendances across clubs and divisions, particularly when assessing other clubs or considering future managerial job opportunities.

Attendances should be:

- Based on actual recorded match attendances.
- Displayed consistently with comma separators.
- Positioned neatly on the right-hand side where possible.
- Available across divisions and competitions where the underlying information exists.

Please ensure the layout remains suitable for mobile devices.

If historical attendance information isn't available, please establish what is possible rather than generating replacement figures.

## UI07 – Clickable results

Please make my own club's results clickable so that I can open the corresponding match report directly from the Results screen, as I can from the Fixtures screen.

Retain the existing amber highlighting of my club's results.

Returning from the match report should take me back to the same Results screen and selected division or competition.

## UI08 – Scout Report presentation

Rather than separating the Scout Report into sections labelled Average, Good and Excellent, I would prefer one consolidated report containing the information available to the manager based on the quality of their employed scout.

The scout's grade can be displayed once at the top.

A better scout should provide more detailed information, while a poor scout should naturally provide a more limited report.

The existing public information, form and strength, lines and style, and on-the-day intelligence can remain where the manager is entitled to see them.

For lower-quality scouts, a brief explanation of what upgrading the scout would unlock is acceptable, provided it doesn't reveal the hidden information itself.

This is primarily a presentation change. Please retain the existing scouting calculations, information restrictions and benefits associated with different scout grades.

---

# 4. Matchday Experience

## UI09 – Pre-match team comparison

Before committing to the match, I would like to see a clearer comparison between my team and the opposition.

This should include:

- Defence strength.
- Midfield strength.
- Attack strength.

I would like these displayed numerically and visually using compact comparison bars, with my team in amber and the opposition in blue.

Both teams should use a consistent comparison scale.

The information available about the opposition must depend on the quality of my scout. A useless scout may reveal no opposition strength figures at all.

Where the scout is sufficiently good, we could also include concise tactical intelligence, such as:

- Opposition playing style.
- Pressing and mentality.
- Important missing players.
- Particularly in-form players.

This shouldn't duplicate the entire Scout Report.

The intention is to give the manager useful information immediately before the match, allowing them to make informed tactical decisions.

The information should refresh if the manager changes their team selection, formation or tactics.

## UI10 – Back to Club from Matchday

There needs to be a clear opportunity to return to the club management screens before committing to playing the match.

For example, having reviewed the opposition's strengths, I may want to change my formation, starting XI, tactics or planned substitutions.

Please add a Back to Club option before the irreversible match commitment point.

Entering and leaving the pre-match screen must not:

- Advance the week.
- Simulate matches.
- Process financial transactions.
- Change random events or match outcomes.
- Affect the integrity of the save.

Please verify this for both rules-on and standard paths, including hot-seat games.

Retain the existing Watch Match, Instant Result and replay functionality.

## UI14 – Restore the text-based match viewer

I would like to bring back the option to experience a match through a traditional text-based match viewer.

There should effectively be three ways to experience a match:

1. Watch the graphical match.
2. Watch the text-based match.
3. Receive an instant result.

Although I really like the graphical match experience, there will be times when I want to progress through a season more quickly while still experiencing the match as it unfolds.

The text-based match should include a progressing match clock and relevant events such as goals, chances, saves, bookings, injuries and substitutions.

Ideally, the complete text-based playback should take no more than around 60 seconds, excluding time spent making managerial decisions.

Please retain the ability to skip to the result and make appropriate half-time decisions when substitutions are enabled.

If the previous text-based match viewer can be reused or adapted, that would be preferable to building an entirely new system.

All three methods must use the same authoritative match engine and underlying outcomes. We must not introduce differences between graphical, text-based, skipped and instant matches.

---

# 5. Player Tables, Transfer Market and League Tables

## UI11 – Skill and potential presentation

I would like a consistent approach to displaying player skill and potential throughout the game.

My preferred format is:

**SK / POT**

**38 ▲15**

In this example, the player's current skill is 38, and their identified potential skill increase is 15.

The upward triangle and potential increase should be orange, consistent with the existing colour scheme.

Please include a compact visible explanation:

“▲ Potential skill increase”

This should not imply that the player is guaranteed to achieve their potential.

Apply the same approach wherever appropriate, including:

- Squad.
- Transfer Market.
- Free Transfers.
- Scout search results.
- Other comparable player tables.

Please ensure this is understandable on mobile without relying on hover tooltips and that existing scouting restrictions are preserved.

## UI12 – Custom transfer budget

The current transfer market price filters are too restrictive.

For example, if I have £250,000 available to spend, the existing £150,000 and £500,000 options don't allow me to search accurately within my budget.

I would suggest the following:

- Any price.
- Up to £150,000.
- Up to £500,000.
- Custom.

Selecting Custom should allow me to enter my own maximum transfer budget.

Please apply this to the relevant transfer market and scout search functionality while retaining the existing filters.

## UI13 – Transfer market pagination

When searching for players, the game may return something like 123 matches but only display the best 40.

I would like the ability to view the remaining results.

A simple pagination system would be sufficient, for example:

“Showing 1–40 of 123 — Page 1 of 4”

With Previous and Next buttons.

However, please first confirm whether the 40-player limit is simply a presentation restriction or an intentional limitation associated with scout quality.

If it's an intentional gameplay restriction, we should discuss the best solution before changing it.

I don't want to inadvertently remove an existing benefit of employing a better scout.

## UI15 – Clickable players from league statistics

When viewing the league's top scorers, I would like to be able to click on a player, inspect their available information and potentially make a transfer offer.

For example, if a striker in another Division 4 team is scoring regularly, I may want to investigate signing them.

Where available, please reuse the existing player information screen and transfer offer functionality.

If a player information screen isn't available in this context, a simple profile containing their club, position, age, available skill and potential information, statistics and known value would be sufficient.

Existing scouting restrictions and transfer eligibility rules must still apply.

Returning from the player screen should take me back to the same league statistics screen.

I'm not looking to introduce a significant new player profile system at this stage.

---

# 6. Club Finances

These are particularly important improvements because I have experienced situations where I've been sacked for running out of money without having sufficient financial information to anticipate the problem.

The financial challenge should come from managing the club successfully, rather than not having access to the information needed to manage it.

## UI16 – Forecast annual operating profit or loss

The Money screen currently provides an estimated annual turnover, but this doesn't tell me whether the club is operating profitably.

I would like to see:

- Estimated annual turnover.
- Estimated annual operating costs.
- Estimated annual operating profit or loss.

For example, from one of my screenshots:

| Item | Weekly cost |
|---|---:|
| Player wages | £19,790 |
| Staff wages | £2,130 |
| Ground upkeep | £2,598 |
| Total | £24,518 |

If these costs were incurred for all 42 weeks of the season, that would represent annual operating costs of £1,029,756.

Against an estimated annual turnover of £647,000, that would indicate an annual operating loss of £382,756.

Obviously, this is an illustrative calculation. Please establish how the existing finance engine calculates income, costs and the applicable periods before deciding on the final formula.

The figures should update when I make decisions affecting the club's finances, such as signing or selling players, changing staff or upgrading facilities.

Please also ensure that we distinguish between recurring operating performance and one-off cash movements, such as:

- Player purchases and sales.
- Capital expenditure.
- Loan proceeds and principal repayments.

Debt servicing should also be considered when assessing whether the club has sufficient cash to operate sustainably.

I don't expect the forecast to be perfectly accurate because future sporting performance and attendances are uncertain. However, it should give me a meaningful indication of whether my current financial structure is sustainable.

This is a financial information improvement, not a request to change the underlying finance engine.

## UI17 – Weekly financial statements

I would like the Recent Transactions section to operate more like a bank statement.

At the moment, it can be difficult to understand how the club's cash position has changed from week to week.

My preferred approach is to show each week's net movement alongside the closing cash balance.

For example:

| Week | Net movement | Closing balance |
|---|---:|---:|
| Opening | — | £20,000 |
| Week 1 | +£341,193 | £361,193 |
| Week 2 | -£2,630 | £358,563 |
| Week 3 | +£25,165 | £383,728 |
| Week 4 | -£23,108 | £360,620 |
| Week 5 – Current | -£314,000 | £46,620 |

These figures are based on one of my previous screenshots.

I should then be able to expand an individual week to see the underlying transactions.

For example:

**Week 4**

- Player wages: -£18,740
- Staff wages: -£2,130
- Ground upkeep: -£2,598
- Interest: +£360
- Net movement: -£23,108

This would make it much easier to understand how the club is performing financially and identify when things are starting to go wrong.

Please ensure:

- The opening and closing balances reconcile exactly.
- The current incomplete week is clearly identified.
- Individual transactions remain accessible.
- Positive and negative movements are clearly distinguishable.
- The screen remains readable on mobile.
- Historical transactions are not invented if the necessary information isn't available.

Please investigate the existing transaction history and any save-size or migration implications before implementing this.

---

# 7. Ground and Stadium Management

## UI18 – Starting safety levels and improvement costs

When starting with a new club, the ground safety level is almost always poor.

I would prefer a typical starting point of around 60–65, which gradually deteriorates over time and requires the manager to invest in maintaining it.

The other issue is that safety improvements currently appear extremely expensive, particularly for a small Division 4 club.

In one example:

| Improvement | Cost |
|---|---:|
| +10 safety | £173,000 |
| +25 safety | £433,000 |
| +1,000 capacity | £120,000 |

It feels wrong that adding 10 safety points costs considerably more than increasing stadium capacity by 1,000.

I would like safety improvements to be more financially manageable, particularly for smaller clubs.

However, I recognise that this is a gameplay and economic balancing issue rather than simply an interface amendment.

Before making changes, please investigate:

- Current starting safety levels across clubs and divisions.
- The rate of safety deterioration.
- The calculation of safety improvement costs.
- How safety affects crowd trouble and fines.
- The financial impact on smaller clubs.
- How AI-controlled clubs manage safety.

My preference is for clubs to start in a generally manageable position, while retaining variation between clubs and the need for ongoing investment.

I don't want safety to become irrelevant or too easy to maintain.

Please propose revised figures and demonstrate the financial implications before we agree the final approach.

Existing saves should not have their safety values retrospectively reset without discussion.

## UI19 – Remove ticket pricing advice

Please remove the following text:

“Around the Division 4 going rate of £5. Fine where it is. Dearer tickets thin the crowd, cheaper ones fill it; the trick is a price that just fills the ground on a normal week.”

The enjoyment comes from experimenting with different ticket prices and discovering what works for your club.

I don't want the game to effectively tell me the optimal approach.

Retain factual information, such as current ticket prices, estimated attendances and gate receipts where available.

Please also review whether the suggested price shortcut is necessary. I haven't specifically decided whether that should remain, so we can discuss it as part of the scope review.

No change to the underlying ticket pricing model is requested.

## UI20 – Remove stadium expansion advice

Please remove the following text:

“Average fill 21% of capacity. Support is drifting down toward the 3,420 a club of your standing draws in Division 4. Plenty of room, even for the big games. Spend on players, not concrete.”

Also remove the standalone “Last 2: 8400, 9650” text.

Again, I want to decide for myself whether to spend money on players or stadium improvements.

Please retain useful factual information, including:

- Stadium capacity.
- Ground upkeep costs.
- Current support levels.
- Estimated attendances for big games.
- Recent crowd summaries.
- Sold-out match information.
- Occupancy graphics.
- Safety warnings.

An occupancy percentage displayed neutrally on the existing occupancy bar would be fine.

The game should provide the information needed to make the decision without making the decision for me.

---

# 8. Staff

## UI21 – Staff changes and potential wage exploit

I believe there may be an exploit in the current staff system.

For example, I may be able to:

1. Upgrade my scout to Excellent.
2. Use the scout to obtain a detailed player or opposition report.
3. Downgrade the scout to Useless before the weekly wages are charged.
4. Repeat the process the following week.

If this is possible, there is little financial incentive to retain an excellent scout permanently.

My initial suggestion is to restrict staff changes to once per week, per staff role.

However, please first establish whether this exploit actually exists and how the existing system handles staff wages and benefits.

We should investigate the following roles individually:

- Coach.
- Physio.
- Scout.
- Youth coach.

If a restriction is necessary, the interface should clearly communicate when a member of staff can next be changed.

We also need to ensure that the wages charged correspond appropriately to the benefits received during the week.

Please consider whether save/reload behaviour or hot-seat games could bypass any restrictions.

The solution should prevent exploitation without unnecessarily penalising legitimate staff changes or charging the manager twice.

Please report your findings and proposed solution before implementing any changes.

---

# 9. Youth Academy

## UI22 – Starting youth team players

I really enjoy the Youth Academy feature, particularly the ability to promote youth team players into the first-team squad and develop them over time.

However, when starting a new game, the youth team is empty and the first intake doesn't arrive until the end of the season.

